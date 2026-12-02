const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const course=path.join(__dirname,'../course');
const source=['lessons.js','fan.js','teller.js','paper.js'].map(f=>fs.readFileSync(path.join(course,f),'utf8')).join('\n');
const {m,art}=vm.runInNewContext(source+";({m:tellerLesson,art:tellerArt})");
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' and '+b+' differ');
const area=p=>Math.abs(p.reduce((a,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-y*u;},0))/2;
const states=art.states();
for(const faces of states)close(faces.reduce((sum,f)=>sum+area(f.p),0),4);
function inside([x,y],p){
 let sign;
 for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],d=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
   if(Math.abs(d)<1e-10)continue;
   if(sign&&Math.sign(d)!==sign)return false;
   sign=Math.sign(d);
 }return true;
}
const sample=[.19,.28];
for(const [state,count] of [[0,1],[6,2],[7,2],[11,4],[14,4]]){
 const layers=states[state].filter(f=>inside(sample,f.p));
 assert.equal(layers.length,count);
}
function turnedAboutY(before,after){
 assert.equal(before.length,after.length);
 before.forEach((face,i)=>{
  const back=after[after.length-1-i];assert.equal(face.face,!back.face);
  face.p.forEach(([x,y],j)=>{close(-x,back.p[j][0]);close(y,back.p[j][1]);});
 });
}
turnedAboutY(states[6],states[7]);turnedAboutY(states[13],states[14]);
for(let i=0;i<m.steps.length;i++)for(let f=0;f<=40;f++){
 const t=f/40;
 assert.doesNotMatch(art.draw(m,i,t,{arrows:!f}),/NaN|undefined|Infinity/);
}
const polygons=svg=>Array.from(svg.matchAll(/<polygon points="([^"]+)"/g),m=>m[1].split(' ').map(p=>p.split(',').map(Number)));
for(const step of [6,13]){
 assert.match(art.draw(m,step,0,{arrows:true}),/data-turnover="right-to-left"/);
 const mid=polygons(art.draw(m,step,.5,{})).flat();
 const xs=mid.map(p=>p[0]);
 assert.ok(Math.max(...xs)-Math.min(...xs)>55,'Visible oblique flip at the reduced motion midpoint');
}
let fixed;
for(let f=0;f<=120;f++){
 const svg=art.draw(m,14,f/120,{}), mouths=Array.from(svg.matchAll(/<g data-pocket="([^"]+)">([\s\S]*?)<\/g>/g));
 assert.equal(new Set(mouths.map(g=>g[1])).size,4);
 const seams=mouths.map(g=>polygons(g[2])[2].slice(0,3));
 if(!f)fixed=seams;else assert.deepEqual(seams,fixed);
 if(f>0)for(const g of mouths){
  const [base,mouth,flap]=polygons(g[2]);assert.ok(area(mouth)>0);
  assert.ok(area(flap)>0);close(area(mouth)+area(flap),area(base));
 }
 assert.match(svg,/data-cutaway="one-pocket"/);
 if(f>3)assert.match(svg,/stroke-dasharray="5 3"/);
}
console.log('Passed real layer flips, area, layer counts, 615 drawn frames, visible mid-flips and four independently opening pockets with fixed outer seams.');
