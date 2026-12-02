const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../course');
const src=['lessons','fan','teller','house','paper','depth-scenes'].map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n');
const {lessons,foldDepth:art,project}=vm.runInNewContext(src+'\n;({lessons,foldDepth,project})');
const cup=lessons.find(m=>m.id==='cup'),house=lessons.find(m=>m.id==='house');
const close=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}`);
const dist=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
const vec=(p,v)=>{
 const [x,y,z=0]=p;
 return [...project(p,v),y*Math.sin(v.tilt)+(z*Math.cos(v.yaw)-x*Math.sin(v.yaw))*Math.cos(v.tilt)];
};
function depthAt(p,q,r,x,y){
 const den=(q[1]-r[1])*(p[0]-r[0])+(r[0]-q[0])*(p[1]-r[1]);
 if(Math.abs(den)<1e-8)return null;
 const a=((q[1]-r[1])*(x-r[0])+(r[0]-q[0])*(y-r[1]))/den;
 const b=((r[1]-p[1])*(x-r[0])+(p[0]-r[0])*(y-r[1]))/den,c=1-a-b;
 return a>1e-6&&b>1e-6&&c>1e-6?a*p[2]+b*q[2]+c*r[2]:null;
}
function compare(s){
 const faces=s.faces.map(f=>({...f,pp:f.points.map(p=>vec(p,s.view))}));
 let wrong=0,covered=0;const visible={};
 for(let y=.43;y<228;y+=2)for(let x=.37;x<340;x+=2){
  let top=null,last=null,best=-Infinity;
  for(const f of faces)for(let i=1;i<f.pp.length-1;i++){
   const z=depthAt(f.pp[0],f.pp[i],f.pp[i+1],x,y);
   if(z===null)continue;last=f;
   if(z>=best-1e-7){best=z;top=f;}
  }
  if(!last)continue;covered++;
  visible[top.id]=(visible[top.id]||0)+1;
  if(top.id!==last.id)wrong++;
 }
 return {covered,wrong,visible};
}
const phoneScale=.80; // Slightly smaller than the measured 320px WebKit stage.
function minAltitude(points){
 const [a,b,c]=points;
 const twiceArea=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]));
 return twiceArea/Math.max(dist(a,b),dist(b,c),dist(c,a));
}
function segmentHits(a,b,r){
 let lo=0,hi=1;
 for(const [k,min,max] of [[0,r.x,r.x+r.w],[1,r.y,r.y+r.h]]){
  const d=b[k]-a[k];
  if(Math.abs(d)<1e-8){if(a[k]<min||a[k]>max)return false;continue;}
  let u=(min-a[k])/d,v=(max-a[k])/d;if(u>v)[u,v]=[v,u];
  lo=Math.max(lo,u);hi=Math.min(hi,v);if(lo>hi)return false;
 }
 return true;
}
function checkLabels(svg){
 const boxes=Array.from(svg.matchAll(/<g data-caption="([^"]+)"><rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g),m=>({name:m[1],x:+m[2],y:+m[3],w:+m[4],h:+m[5]}));
 const leaders=Array.from(svg.matchAll(/<g data-leader="([^"]+)"><path d="M ([^ ]+) ([^ ]+) L ([^ ]+) ([^"]+)"/g),m=>({name:m[1],a:[+m[2],+m[3]],b:[+m[4],+m[5]]}));
 assert(boxes.length>=2&&leaders.length===boxes.length);
 assert(svg.lastIndexOf('data-leader=')<svg.indexOf('data-caption='));
 for(const [i,r] of boxes.entries()){
  assert(r.x>=0&&r.y>=0&&r.x+r.w<=340&&r.y+r.h<=228,'Label stays inside the study');
  for(const q of boxes.slice(i+1))assert(r.x+r.w<=q.x||q.x+q.w<=r.x||r.y+r.h<=q.y||q.y+q.h<=r.y,'Label boxes remain separate');
  for(const lead of leaders)assert(!segmentHits(lead.a,lead.b,r),lead.name+' leader crosses '+r.name);
 }
}
const summary=[];
for(const m of lessons)for(const [i,step] of m.steps.entries())assert.equal(art.available(m,i),m.id==='cup'&&i===3||m.id==='house'&&(i===7||i===8));
for(const [m,i] of [[cup,3],[house,7],[house,8]]){
 const meta=art.meta(m,i);assert.equal(meta.poses.length,3);assert.equal(meta.cameras.length,2);
 for(let camera=0;camera<2;camera++){
  const steps=m===cup?[0,.15,.25,.5,.75,1]:[0,.5,1];
  for(const t of steps){
   const pose=t===0?0:t===1?2:1,opts={pose,camera,bend:t};
   const s=art.scene(m,i,opts),svg=art.draw(m,i,opts);
   assert.doesNotMatch(svg,/NaN|undefined|Infinity/);checkLabels(svg);
   for(const f of s.faces)for(const p of f.points){const [x,y]=project(p,s.view);assert(x>=0&&x<=340&&y>=0&&y<=228);}
   if(m===cup){
    const hinge=[0,s.hinge[0][1],0];close(dist(s.front,hinge),dist(s.rear,hinge));
    assert.deepEqual(Array.from(s.rear),[0,-1,0]);
    if(t===0)close(dist(s.front,s.rear),0);
    if(t===1)close(dist(s.front,s.land),0);
   }else{
    assert.equal(art.draw(m,i,{pose,camera,bend:0}),art.draw(m,i,{pose,camera,bend:1}));
    const {tip,ridge,outside,inside,floorRidge}=s.pocket;
    close(dist(tip,ridge),.5);close(dist(outside,ridge),.5);close(dist(inside,ridge),.5);
    close(dist(tip,floorRidge),.5);close(floorRidge[2],0);
    for(const edge of [outside,inside]){close(dist(edge,floorRidge),.5);close(dist(edge,tip),Math.SQRT1_2);}
    close(s.hold[2],0);close(s.land[0],s.sign*.5);close(s.land[2],0);
    if(i===8)assert.equal(s.faces.find(f=>f.id==='eave--1').material,'light');
    if(pose===2)assert.equal(s.faces.find(f=>f.id==='eave-'+s.sign).material,'light');
   }
   const result=compare(s);
   if(m===house&&pose===1){
     if(camera===0){
       for(const face of s.faces.filter(f=>f.id.endsWith('-slope'))){
         assert.equal(face.material,'color','Both exterior roof planes are visible');
         assert(minAltitude(face.points.map(p=>project(p,s.view)))*phoneScale>=10,'Each roof slope has visible thickness at phone width');
       }
     }
     assert(result.visible['inner-floor']>0&&result.visible['outer-floor']>0,'Recessed pocket floor is visible');
     assert(s.faces.some(f=>f.id.endsWith('-floor')&&f.material==='light'),'Pocket retains its light interior');
     assert(result.visible['wall-'+s.sign]>0,'Held wall is visible');
   }
   if(m===cup){
     const projectedDist=(a,b)=>{const u=project(a,s.view),v=project(b,s.view);return Math.hypot(u[0]-v[0],u[1]-v[1]);};
     assert(projectedDist(s.hold,s.land)*phoneScale>20,'Hold and landing stay visually distinct at phone width');
     if(t===.15)assert(projectedDist(s.front,s.rear)>10,'First separation remains visible');
     if(t===.5&&camera===1){assert(projectedDist(s.front,s.rear)>80);assert(svg.includes('Rim crease'));}
     if(t===0)assert(svg.includes('Both tips'));
     if(t===1)assert(svg.includes('Tip landed'));
   }
   assert(svg.includes('font-size="16"'));
   summary.push({id:m.id,i,pose,t,camera,...result});
  }
 }
}
for(const camera of [0,1])for(let f=0;f<=100;f++)checkLabels(art.draw(cup,3,{camera,pose:1,bend:f/100}));
for(const cam of [0,1]){
 const left=art.scene(house,7,{pose:1,camera:cam}),right=art.scene(house,8,{pose:1,camera:cam});
 for(const key of ['tip','ridge','outside','inside']){
  const a=project(left.pocket[key],left.view),b=project(right.pocket[key],right.view);
  close(a[0]+b[0],340);close(a[1],b[1]);
 }
}
if(process.argv.includes('--report'))console.log(JSON.stringify(summary));
// A transparent depth oracle, with equality resolved by the authored ply
// order, independently checks every sampled projected interior.
const bad=summary.filter(r=>r.wrong);
assert.deepEqual(bad.map(r=>[r.id,r.i,r.camera,r.t,r.yaw,r.tilt,r.wrong]),[]);
console.log('Verified geometric landmarks, all keyframes, mirror registration and '+summary.length+' camera/pose/depth comparisons ('+summary.reduce((n,r)=>n+r.covered,0)+' covered samples).');
