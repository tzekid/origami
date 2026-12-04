// Exercise the real GPU pipeline at phone size. A diagnostic pass identifies
// the visible base/wall and side; compare it to rays against an open 2×2×1 box.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium, webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const source = ['paper-gl.js','box-inspect-sheet.js','box-inspect.js'].map(file =>
  fs.readFileSync(path.join(__dirname,'../course',file),'utf8')).join('\n');
const width=318, height=266;
const cameras=[
  ['inside',28,52],['rim',42,20],['underside',28,-55],['top',0,85],
  ['bottom',0,-85],['back',165,15],['side',-105,-8],['level',90,0],['zoom',28,52,1.65]
];
const dot = (a,b) => a.reduce((sum,n,i)=>sum+n*b[i],0);

function cameraAxes(yaw,pitch){
  const rad=Math.PI/180, s=Math.sin(yaw*rad), c=Math.cos(yaw*rad);
  const h=Math.sin(pitch*rad),v=Math.cos(pitch*rad);
  return {right:[c,-s,0],up:[-s*h,-c*h,v],eye:[s*v,c*v,h]};
}
function rayHit(x,y,axes,zoom){
  const scale=Math.min(width/3.23,height/3.35)*zoom;
  const u=(x+.5-width/2)/scale,v=(height/2-y-.5)/scale;
  const start=[0,0,.5].map((n,i)=>n+u*axes.right[i]+v*axes.up[i]+4*axes.eye[i]);
  let best=null;
  for(const [axis,plane,normal] of [[0,-1,1],[0,1,-1],[1,-1,1],[1,1,-1],[2,0,1]]){
    if(Math.abs(axes.eye[axis])<1e-8)continue;
    const t=(start[axis]-plane)/axes.eye[axis],p=start.map((n,i)=>n-t*axes.eye[i]);
    if(t<0||p.some((n,i)=>i!==axis && (i===2?n<0||n>1:Math.abs(n)>1)))continue;
    const margin=Math.min(...p.map((n,i)=>i===axis?2:i===2?Math.min(n,1-n):1-Math.abs(n)));
    if(!best||t<best.t)best={axis,inner:normal*axes.eye[axis]>0,t,margin};
  }
  return best;
}
async function run(browser,name){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  await page.setContent('<style>*{margin:0}canvas{display:block;width:100vw;height:100vh;background:#f6f3eb}</style><canvas></canvas>');
  await page.addScriptTag({content:source});
  await page.evaluate(()=>{
    const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl',{preserveDrawingBuffer:true,antialias:false,depth:true});
    const shaderSource=gl.shaderSource.bind(gl);
    gl.shaderSource=(shader,src)=>{
      if(gl.getShaderParameter(shader,gl.SHADER_TYPE)===gl.FRAGMENT_SHADER){
        src=src.replace('void main()', 'uniform float diagnose; void shade()')+
          '\nvoid main(){shade();if(diagnose>0.){float face=abs(surfaceNormal.x)>.5?1.:abs(surfaceNormal.y)>.5?2.:3.;gl_FragColor=vec4(face/4.,inBox,0.,1.);}}';
      }
      shaderSource(shader,src);
    };
    const renderer=boxModel.mount(canvas);
    if(!renderer||gl.getParameter(gl.DEPTH_BITS)<16)throw Error('Missing GPU depth buffer');
    window.testDraw=(pose,diagnose)=>{
      gl.uniform1f(gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM),'diagnose'),diagnose?1:0);
      renderer.draw(pose);
      const data=new Uint8Array(canvas.width*canvas.height*4);
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
      if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL draw/read failed');
      return data;
    };
    window.releaseBox=()=>renderer.destroy();
  });
  for(const [label,yaw,pitch,zoom=1] of cameras){
    const axes=cameraAxes(yaw,pitch);
    const result=await page.evaluate(({yaw,pitch,zoom})=>{
      const canvas=document.querySelector('canvas');
      const data=testDraw({yaw,pitch,zoom},true),samples=[];
      let margin=1e6;
      for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
        const i=4*((canvas.height-1-y)*canvas.width+x);
        if(data[i+3])margin=Math.min(margin,x,y,canvas.width-1-x,canvas.height-1-y);
        if(x%5===2&&y%5===2)samples.push(Array.from(data.slice(i,i+2)));
      }
      return {margin,samples};
    },{yaw,pitch,zoom});
    if(zoom===1)assert.ok(result.margin>=6,label+' fitted margin '+result.margin);
    let read=0,baseInside=0,baseOutside=0;
    for(let y=2,i=0;y<height;y+=5)for(let x=2;x<width;x+=5,i++){
      const expected=rayHit(x,y,axes,zoom);if(!expected||expected.margin<.045)continue;
      const [axis,inner]=result.samples[i];
      assert.equal(Math.round(axis*4/255)-1,expected.axis,label+' nearest plane');
      assert.equal(inner>127,expected.inner,label+' material side');
      if(expected.axis===2){if(expected.inner)baseInside++;else baseOutside++;}
      read++;
    }
    assert.ok(read>150);
    if(label==='top'||label==='inside')assert.ok(baseInside>40);
    if(label==='bottom'||label==='underside')assert.ok(baseOutside>100 && !baseInside);
    console.log(name,label,read,'ray matches;',baseInside,'inside floor,',baseOutside,'underside;',result.margin,'px margin.');
    const floorSamples = [];
    if(label==='top'||label==='bottom'){
      // In each quarter the exposed original edge is diagonal on the floor.
      // From below the material is continuous at that same world point.
      const fit=Math.min(width/3.23,height/3.35);
      for(const sx of [-1,1])for(const sy of [-1,1]){
        floorSamples.push([.45,.32].map(y=>{
          const p=[sx*.45,sy*y,-.5];
          return [Math.floor(width/2+fit*dot(p,axes.right)),Math.floor(height/2-fit*dot(p,axes.up))];
        }));
      }
    }
    const contrasts=await page.evaluate(({yaw,pitch,zoom,floorSamples})=>{
      const pixels=testDraw({yaw,pitch,zoom},false);
      const canvas=document.querySelector('canvas');
      const green=([x,y])=>pixels[4*((canvas.height-1-y)*canvas.width+x)+1];
      return floorSamples.map(([edge,adjacent])=>green(adjacent)-green(edge));
    },{yaw,pitch,zoom,floorSamples});
    if(label==='top')assert.ok(contrasts.every(c=>c>=12),'Four floor joins must have visible ink: '+contrasts);
    if(label==='bottom')assert.ok(contrasts.every(c=>Math.abs(c)<=2),'False diagonal edge on underside: '+contrasts);
    if(process.env.ORIGAMI_INSPECT_PREVIEWS)await page.screenshot({path:path.join(process.env.ORIGAMI_INSPECT_PREVIEWS,name+'-'+label+'.png')});
  }
  await page.evaluate(()=>releaseBox());
}
(async()=>{
  for(const [engine,name,opts] of [[chromium,'Chromium',process.env.ORIGAMI_CHROME?{executablePath:process.env.ORIGAMI_CHROME}:{channel:'chrome'}],[webkit,'WebKit',{}]]){
    const browser=await engine.launch(opts);try{await run(browser,name);}finally{await browser.close();}
  }
})().catch(err=>{console.error(err);process.exit(1);});
