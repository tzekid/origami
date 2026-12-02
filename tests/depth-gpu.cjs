// Optional real-GPU test: ORIGAMI_CHROME=/path/to/Chrome node tests/depth-gpu.cjs
// Install Playwright's Chromium and WebKit or set ORIGAMI_PLAYWRIGHT. Use
// --json to print per-frame counts and winning face IDs on this device.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {chromium,webkit}=require(process.env.ORIGAMI_PLAYWRIGHT||'playwright');
function productionFrames(){
 const dir=path.join(__dirname,'../course');
 const source=['lessons','fan','teller','house','paper','depth-scenes'].map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n');
 const {lessons,foldDepth}=vm.runInNewContext(source+'\n;({lessons,foldDepth})');
 const frames=[];
 for(const m of lessons)for(const [index] of m.steps.entries()){
  if(!foldDepth.available(m,index))continue;
  for(const camera of [0,1])for(const t of m.id==='cup'?[0,.15,.25,.5,.75,1]:[0,.5,1]){
   const pose=t===0?0:t===1?2:1,scene=foldDepth.scene(m,index,{camera,pose,bend:t});
   frames.push({id:m.id,index,camera,t,view:scene.view,faces:scene.faces.map(f=>({name:f.id,material:f.material,points:f.points}))});
  }
 }
 return JSON.parse(JSON.stringify(frames));
}
function runDiagnostic({frames,rankBias}){
 const canvas=document.createElement('canvas');canvas.width=340;canvas.height=228;
 const W=canvas.width,H=canvas.height;
 const gl=canvas.getContext('webgl',{antialias:false,depth:true,alpha:false,preserveDrawingBuffer:true});
 if(!gl)throw Error('WebGL unavailable');
 const vs='attribute vec3 p;uniform vec3 U,V,D;uniform vec2 center;uniform float scale,rank,rankBias;void main(){float x=center.x+scale*dot(p,U);float y=center.y+scale*dot(p,V);gl_Position=vec4(2.*x/340.-1.,1.-2.*y/228.,-.38*dot(p,D)-rank*rankBias,1.);}';
 const fs='precision mediump float;uniform float id;void main(){gl_FragColor=vec4(id/255.,0.,0.,1.);}';
 function shader(kind,src){const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 const a=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
 const uni=Object.fromEntries(['U','V','D','center','scale','rank','rankBias','id'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,1);gl.viewport(0,0,W,H);
 const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),rows=[];
 function edgeDist(p,q,x,y){
  const dx=q[0]-p[0],dy=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(x-p[0]-dx*t,y-p[1]-dy*t);
 }
 function depthAt(p,q,r,x,y){
  const den=(q[1]-r[1])*(p[0]-r[0])+(r[0]-q[0])*(p[1]-r[1]);
  if(Math.abs(den)<1e-9)return null;
  const a=((q[1]-r[1])*(x-r[0])+(r[0]-q[0])*(y-r[1]))/den;
  const b=((r[1]-p[1])*(x-r[0])+(p[0]-r[0])*(y-r[1]))/den,c=1-a-b;
  return Math.min(a,b,c)>=-1e-8?a*p[2]+b*q[2]+c*r[2]:null;
 }
 for(const frame of frames){
  const v=frame.view,ca=Math.cos(v.yaw),sa=Math.sin(v.yaw),ct=Math.cos(v.tilt),st=Math.sin(v.tilt);
  const u=[ca,0,sa],w=[sa*st,ct,-ca*st],d=[-sa*ct,st,ca*ct];
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3fv(uni.U,u);gl.uniform3fv(uni.V,w);gl.uniform3fv(uni.D,d);gl.uniform2f(uni.center,v.cx,v.cy);gl.uniform1f(uni.scale,v.s);gl.uniform1f(uni.rankBias,rankBias);
  const polygons=[];
  for(const [n,f] of frame.faces.entries()){
   gl.uniform1f(uni.id,n+1);gl.uniform1f(uni.rank,n);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(f.points.flat()),gl.DYNAMIC_DRAW);
   gl.drawArrays(gl.TRIANGLE_FAN,0,f.points.length);
   polygons.push(f.points.map(p=>[v.cx+v.s*dot(p,u),v.cy+v.s*dot(p,w),dot(p,d)]));
  }
  gl.finish();const bytes=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
  let interior=0,edgeExcluded=0,rankTies=0,uncoveredMismatch=0,gpuVsPainter=0,gpuVsRay=0,nonTieWrong=0,tieWrong=0,wrongOutsideTieSet=0,wrongMaterial=0;
  const wins={};
  for(let iy=0;iy<H;iy+=2)for(let ix=0;ix<W;ix+=2){
    const x=ix+.5,y=iy+.5,gpu=bytes[4*((H-1-iy)*W+ix)];
    const depths=[];
    for(const [n,poly] of polygons.entries()){
      for(let j=1;j+1<poly.length;j++){const z=depthAt(poly[0],poly[j],poly[j+1],x,y);if(z!==null){depths.push([n+1,z]);break;}}
    }
    if(!depths.length&&!gpu)continue;
    if(polygons.some(poly=>poly.some((p,i)=>edgeDist(p,poly[(i+1)%poly.length],x,y)<=1.5))){edgeExcluded++;continue;}
    if(!depths.length){uncoveredMismatch++;continue;}
    interior++;
    const max=Math.max(...depths.map(pair=>pair[1]));
    const ties=depths.filter(pair=>Math.abs(pair[1]-max)<1e-7).map(p=>p[0]);
    if(ties.length>1)rankTies++;
    // Use the identical sub-depth-pixel tie ordering as the shader. All six
    // guided views look from above the table; later stack rank is nearer.
    const expected=depths.reduce((best,p)=>p[1]+(p[0]-1)*rankBias/.38>=best[1]+(best[0]-1)*rankBias/.38?p:best)[0];
    if(gpu!==depths.at(-1)[0]){
      gpuVsPainter++;
      if(ties.length>1)tieWrong++;else nonTieWrong++;
      if(!ties.includes(gpu))wrongOutsideTieSet++;
      if(gpu&&frame.faces[gpu-1].material!==frame.faces[depths.at(-1)[0]-1].material)wrongMaterial++;
    }
    if(gpu!==expected)gpuVsRay++;
    const key=gpu?frame.faces[gpu-1].name:'background';wins[key]=(wins[key]||0)+1;
  }
  rows.push({id:frame.id,index:frame.index,t:frame.t,camera:frame.camera,interior,edgeExcluded,rankTies,gpuVsPainter,gpuVsRay,uncoveredMismatch,nonTieWrong,tieWrong,wrongOutsideTieSet,wrongMaterial,wins});
 }
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 return {rankBias,depthBits:gl.getParameter(gl.DEPTH_BITS),renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),glError:gl.getError(),width:W,height:H,rows};
}

(async()=>{
 const frames=productionFrames();assert(frames.length>0);
 const report={};
 for(const [name,engine,opts] of [
  ['chromium',chromium,process.env.ORIGAMI_CHROME?{executablePath:process.env.ORIGAMI_CHROME}:{channel:'chrome'}],
  ['webkit',webkit,{}]
 ]){
  const browser=await engine.launch(opts);
  try{
   const page=await browser.newPage({viewport:{width:375,height:720},deviceScaleFactor:2});
   report[name]=[];
   for(const rankBias of [.000001,.000015,.00012]){
    const r=await page.evaluate(runDiagnostic,{frames,rankBias});
    assert(r.depthBits>=16 && r.glError===0,'A genuine readable depth buffer is required');
    const sums=Object.fromEntries(['interior','edgeExcluded','rankTies','gpuVsPainter','gpuVsRay','nonTieWrong','tieWrong','wrongOutsideTieSet','wrongMaterial','uncoveredMismatch'].map(k=>[k,r.rows.reduce((n,row)=>n+row[k],0)]));
    if(!process.argv.includes('--json'))console.log(name+' '+r.depthBits+'-bit depth; rank bias '+rankBias+'; '+r.rows.length+' views: '+JSON.stringify(sums));
    assert(sums.interior>0);
    assert.equal(sums.uncoveredMismatch,0,'GPU covered a non-boundary background sample');
    assert.equal(sums.nonTieWrong,0,'A physically nearer face disagrees with painter order');
    // The weak bias is a diagnostic: hardware can legitimately choose the
    // wrong coincident ply at this precision. Require the calibrated ranks
    // to select the authored exposed material, including coplanar sheets.
    if(rankBias>=.000015){
     assert.equal(sums.gpuVsPainter,0,'Ranked GPU face differs from SVG order');
     assert.equal(sums.gpuVsRay,0,'Ranked GPU face differs from depth ray');
    }
    report[name].push(r);
   }
  }finally{await browser.close();}
 }
 if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
})().catch(err=>{console.error(err);process.exit(1);});
