const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const dir=path.join(__dirname,'../course'),ctx=vm.createContext({});
vm.runInContext(['lessons.js','fan.js','teller.js','house.js','paper.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n'),ctx);
const {lessons,scenes,foldFaces,diagram}=vm.runInContext('({lessons,scenes,foldFaces,diagram})',ctx);
const area=poly=>Math.abs(poly.reduce((a,p,i)=>{const q=poly[(i+1)%poly.length];return a+p[0]*q[1]-p[1]*q[0]},0)/2);
const has=(f,p)=>f.p.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6);
let checks=0;
for(const m of lessons.filter(m=>scenes[m.id])){
 const all=scenes[m.id];assert.equal(all.length,m.steps.length+1);
 for(const [i,s] of m.steps.entries()){
  assert.ok(Math.abs(all[i+1].reduce((acc,f)=>acc+area(f.p),0)-2)<1e-7,'Material area at '+m.id+i);
  if(!s.open){
   const {faces,lines}=foldFaces(all[i],s,1);
   assert.ok(lines.length>0,'Crease goes through a real face');
   assert.ok(faces.some(f=>has(f,s.to)),'Endpoint');
   const mid=foldFaces(all[i],s,.5).faces;
   assert.ok(mid.some(f=>f.p.some(p=>Math.abs(p[2]||0)>.08)),'Moving layer lifts');
   if(s.only)assert.ok(all[i].some(f=>!f.tags.includes(s.only)),'Fixed layer');
   const stationaryArea=mid.filter(f=>f.p.every(p=>Math.abs(p[2]||0)<1e-7)).reduce((a,f)=>a+area(f.p),0);
   assert.ok(stationaryArea>0,'There is anchored paper');
   checks++;
  }
  for(const t of [0,.25,.5,.75,1])assert.doesNotMatch(diagram(m,i,t,{arrows:t===0}),/NaN|undefined/);
 }
}
assert.ok(scenes.cup[4].some(f=>f.tags.includes('back')&&has(f,[0,-1])));
assert.ok(!scenes.cup[4].some(f=>f.tags.includes('front')&&has(f,[0,-1])));
assert.ok(!scenes.cup[5].some(f=>has(f,[0,-1])));
for(const [idx,tag] of [[5,'left'],[6,'right']]){
 const after=scenes.mark[idx], lip=after.findIndex(f=>f.tags.includes('pocket'));
 assert.ok(after.slice(0,lip).some(f=>f.tags.includes(tag)&&has(f,[0,0])),'Inserted tip under pocket lip');
}
require('./fan-geometry.cjs');
require('./teller-geometry.cjs');
console.log(checks+' crease operations checked, plus opening, area and layer-order checks for the puppy, cup and bookmark.');
require('./house-geometry.cjs');
require('./swan-geometry.cjs');
