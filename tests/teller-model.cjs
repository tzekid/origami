// Compares the actual WebGL model with world-space ray intersections at phone size.
// ORIGAMI_PLAYWRIGHT may point to a separate installation. The page makes no requests.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const source = ['paper-gl.js', 'teller-model.js'].map(file =>
  fs.readFileSync(path.join(__dirname, '../course', file), 'utf8')).join('\n');
const model = vm.runInNewContext(source + '\n;tellerModel');
const paper = model.makePaper();
const faces = paper.concat(model.entryGuide(paper));
const sub = (a,b) => a.map((v,k) => v-b[k]);
const dot = (a,b) => a.reduce((sum,v,k) => sum + v*b[k],0);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const offset = (a,dir,t) => a.map((v,k) => v+dir[k]*t);
const close = (a,b) => assert(Math.abs(a-b)<1e-8, `${a} vs ${b}`);

function intersect(origin, direction, points) {
  const [a,b,c] = points, ab = sub(b,a), ac = sub(c,a);
  const p = cross(direction,ac), det = dot(ab,p);
  if (Math.abs(det)<1e-9) return null;
  const from = sub(origin,a), u = dot(from,p)/det;
  if (u < -1e-9 || u > 1+1e-9) return null;
  const q = cross(from,ab), v = dot(direction,q)/det;
  if (v < -1e-9 || u+v > 1+1e-9) return null;
  const t = dot(ac,q)/det;
  return t > 1e-8 ? {t, edge:Math.min(u,v,1-u-v)} : null;
}

// All backing and flap panels are isometric right triangles. A flood-fill
// across whole shared edges must reach all four pockets from the first one.
assert.equal(paper.length,16);
for (const {points:[a,b,c]} of paper) {
  close(Math.hypot(...sub(a,b)),1);
  close(Math.hypot(...sub(b,c)),1);
  close(Math.hypot(...sub(a,c)),Math.SQRT2);
}
const reached = new Set([paper[0]]);
for (const visited of reached) {
  for (const f of paper) {
    if (f.points.filter(p => visited.points.includes(p)).length>=2) reached.add(f);
  }
}
assert.equal(reached.size,paper.length,'A pocket detached from the paper');

for (const sx of [-1,1]) for (const sy of [-1,1]) {
  const pocket = paper.filter(f => f.sx===sx && f.sy===sy);
  const [center,,tip] = pocket[0].points, free = pocket[2].points[0];
  const mouth = offset(center,sub(free,center),.5), axis = sub(tip,mouth);
  const across = sub(free,center);
  assert(Math.hypot(...across)>.8,'Free edge did not open');
  // A fingertip approaching from outside travels through clear space straight
  // to the closed point. Halfway along this path both separate layers remain.
  const approach = offset(mouth,axis,-.2);
  const hits = pocket.map(f => intersect(approach,axis,f.points)).filter(Boolean);
  assert(hits.length>0);
  close(Math.min(...hits.map(h => h.t)),1.2);
  for (const depth of [.15,.5,.8]) {
    const inside = offset(mouth,axis,depth);
    for (const [direction,kind] of [[across,1],[across.map(v => -v),0]]) {
      const wall = pocket.map(f => ({f,hit:intersect(inside,direction,f.points)})).filter(r => r.hit);
      assert(wall.length>0 && wall.every(r => r.f.kind===kind));
      close(Math.min(...wall.map(r => r.hit.t)),.5*(1-depth));
    }
  }
}

const width=320, height=252;
const cameras = [
  ['fitted',0,48,1], ['under lip',140,42,1], ['right',90,16,1],
  ['rear',180,48,1], ['rear low',165,9,1], ['left',-90,25,1],
  ['reverse',12,-86,1], ['square-on reverse',0,-90,1], ['from below',-127,-46,1], ['magnified',82,35,1.65]
];

async function browserRun(page) {
  await page.setContent('<canvas style="width:320px;height:252px"></canvas>');
  await page.addScriptTag({content:source});
  return page.evaluate(cameras => {
    const canvas = document.querySelector('canvas');
    const gl = canvas.getContext('webgl',{antialias:false,depth:true,preserveDrawingBuffer:true});
    if (!gl) throw Error('A WebGL depth buffer is required for this test');
    // Keep the production vertex program, depth state and shading. When the
    // test enables the diagnostic uniform, write each submitted face's ID.
    let diagnostic=false;
    const shaderSource=gl.shaderSource.bind(gl);
    gl.shaderSource=(shader,src) => {
      if (gl.getShaderParameter(shader,gl.SHADER_TYPE)===gl.FRAGMENT_SHADER) {
        src=src.replace('void main()', 'uniform float faceId; void shadePaper()');
        src+='\nvoid main(){shadePaper(); if(faceId>0.) gl_FragColor=vec4(faceId/255.,0.,0.,1.);}';
      }
      shaderSource(shader,src);
    };
    const draw=gl.drawArrays.bind(gl);
    gl.drawArrays=(mode,first,count) => {
      const program=gl.getParameter(gl.CURRENT_PROGRAM), id=gl.getUniformLocation(program,'faceId');
      if (!diagnostic) { gl.uniform1f(id,0); draw(mode,first,count); return; }
      for (let i=0;i<count/3;i++) {
        gl.uniform1f(id,i+1); draw(mode,first+3*i,3);
      }
    };
    const renderer=tellerModel.mount(canvas);
    const pixels=() => {
      const data=new Uint8Array(canvas.width*canvas.height*4);
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
      return data;
    };
    const result=[];
    for (const [name,yaw,pitch,zoom] of cameras) {
      diagnostic=true; renderer.draw({yaw,pitch,zoom});
      const ids=pixels();
      const samples=[], stride=name==='under lip'?1:4;
      for(let y=1;y<canvas.height;y+=stride)for(let x=1;x<canvas.width;x+=stride) {
        samples.push(ids[4*(x+canvas.width*(canvas.height-1-y))]);
      }
      const ink=[],reverseLight=[];
      let margin=canvas.height;
      for(let pixel=0;pixel<ids.length/4;pixel++)if(ids[4*pixel]) {
        const y=Math.floor(pixel/canvas.width), x=pixel%canvas.width;
        margin=Math.min(margin, x, canvas.width-1-x, y, canvas.height-1-y);
      }
      if (name==='fitted' || name==='under lip') {
        diagnostic=false; renderer.draw({yaw,pitch,zoom});
        const shaded=pixels();
        for(let i=0;i<ids.length;i+=4)if(ids[i]&&shaded[i]<47&&shaded[i+1]<76&&shaded[i+2]<76) {
          const pixel=i/4; ink.push([pixel%canvas.width, canvas.height-1-Math.floor(pixel/canvas.width),ids[i]]);
        }
      }
      if(name==='square-on reverse') {
        diagnostic=false; renderer.draw({yaw,pitch,zoom});
        const shaded=pixels();
        for(let i=0;i<shaded.length;i+=4)reverseLight.push(shaded[i+1]);
      }
      result.push({name,samples,ink,margin,reverseLight});
    }
    const depth=gl.getParameter(gl.DEPTH_BITS), error=gl.getError();
    renderer.destroy();
    return {depth,error,result};
  },cameras);
}

function checkRendered(report, engine) {
  assert(report.depth>=16); assert.equal(report.error,0);
  for (const [i,[name,yaw,pitch,zoom]] of cameras.entries()) {
    const scene=report.result[i], rad=Math.PI/180;
    const s=Math.sin(yaw*rad), c=Math.cos(yaw*rad), h=Math.sin(pitch*rad), v=Math.cos(pitch*rad);
    const right=[c,-s,0], up=[-s*h,-c*h,v], eye=[s*v,c*v,h], direction=eye.map(n => -n);
    const scale=Math.min(width/2.18,height/2.51)*zoom, target=[0,0,-.30];
    let compared=0, overlaps=0, guide=0, flapOverGuide=0, index=0, reverseFlaps=0;
    const stride=name==='under lip'?1:4;
    for (let y=1;y<height;y+=stride) for (let x=1;x<width;x+=stride) {
      const id=scene.samples[index++];
      const plane=offset(offset(target,right,(x+.5-width/2)/scale),up,(height/2-y-.5)/scale);
      const origin=offset(plane,eye,5);
      const hits=[];
      for (const [j,face] of faces.entries()) {
        const hit=intersect(origin,direction,face.points);
        if(hit) hits.push({...hit,id:j+1,face});
      }
      hits.sort((a,b) => a.t-b.t);
      if(!hits.length) { assert.equal(id,0,`${name} stray coverage at ${x},${y}`); continue; }
      const first=hits[0];
      // A boundary can fall on a different pixel-center side after raster
      // rounding. Exclude only the narrow edge or coincident shared seam.
      if(first.edge<.004 || (hits[1] && hits[1].t-first.t<.0002)) continue;
      assert.equal(id,first.id,`${engine} ${name} face mismatch at ${x},${y}`);
      compared++;
      if(hits.some(r => r.face.kind<2 && r.face.sy!==first.face.sy)) overlaps++;
      if(first.face.kind===2) guide++;
      if(first.face.kind===1 && hits.some(r => r.face.kind===2)) flapOverGuide++;
      if(first.face.kind!==0) reverseFlaps++;
    }
    assert(compared>350);
    if(['right','rear','rear low','left'].includes(name)) assert(overlaps>3,`${name} never challenged far-pocket occlusion`);
    if(['fitted','under lip','reverse'].includes(name))assert(scene.margin>=7,`${name} clipped at phone size`);
    if(name==='under lip') {
      assert(guide>=7,'Entry guide invisible'); assert(flapOverGuide>=1,'Flap failed to hide the deeper part of the guide');
    }
    if(name==='reverse') {
      assert.equal(guide,0,'Entry marker showed through the reverse face');
      assert(reverseFlaps/compared<.035,'A pocket covered too much of the slightly oblique triangle side');
    }
    if(name==='square-on reverse') {
      assert.equal(reverseFlaps,0,'A flap showed through the backing');
      const lightAt=point=>{
        const local=sub(point,target);
        const x=Math.floor(width/2+scale*dot(local,right)), y=Math.floor(height/2-scale*dot(local,up));
        return scene.reverseLight[(height-1-y)*width+x];
      };
      for(const f of paper.filter(face=>face.kind===0)) {
        const [center,side,tip]=f.points, seam=offset(center,sub(tip,center),.55);
        const neighbor=offset(seam,sub(side,center),.10);
        assert(lightAt(neighbor)-lightAt(seam)>15,'Reverse loose edges must distinguish the four triangular flaps');
      }
    }
    // Read the actual ink from all six printed dots. Each must occupy several
    // phone pixels on the expected flap, including the two far pockets.
    if(name==='fitted' || name==='under lip')for(const [k,f] of faces.entries()) {
      if(f.kind!==1 || f.uv[1][1]!==1)continue;
      if(name==='under lip' && !(f.sx===1 && f.sy===-1))continue;
      for(const [u,v] of f.count===1 ? [[.13,.25]] : [[.08,.215],[.18,.31]]) {
        const [a,b,c]=f.points, point=offset(offset(a,sub(b,a),v-u),sub(c,a),u);
        const p=sub(point,target);
        const x=width/2+scale*dot(p,right), y=height/2-scale*dot(p,up);
        const pixels=scene.ink.filter(([px,py,id]) => id===k+1 && Math.hypot(px+.5-x,py+.5-y)<5);
        assert(pixels.length>=5,`Printed dot hidden at fitted view on ${f.sx},${f.sy}`);
      }
    }
    console.log(`${engine} ${name}: ${compared} nearest-surface samples matched, ${overlaps} cross-pocket overlaps, ${guide} exposed guide and ${flapOverGuide} hidden behind a flap.`);
  }
}

(async()=>{
  const {chromium,webkit}=require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
  for (const [engine,name,opts] of [[chromium,'Chromium',process.env.ORIGAMI_CHROME ? {executablePath:process.env.ORIGAMI_CHROME} : {channel:'chrome'}],[webkit,'WebKit',{}]]) {
    const browser=await engine.launch(opts);
    try {
      const page=await browser.newPage({deviceScaleFactor:1});
      checkRendered(await browserRun(page),name);
    } finally { await browser.close(); }
  }
})().catch(err=>{console.error(err);process.exit(1);});
