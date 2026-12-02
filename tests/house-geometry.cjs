const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const course=path.join(__dirname,'../course'),ctx=vm.createContext({});
vm.runInContext(['lessons.js','fan.js','teller.js','house.js','paper.js'].map(f=>fs.readFileSync(path.join(course,f),'utf8')).join('\n'),ctx);
const {m,art}=vm.runInContext('({m:houseLesson,art:houseArt})',ctx);
const plain=x=>JSON.parse(JSON.stringify(x));
const bounds=points=>[Math.min(...points.map(p=>p[0])),Math.max(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[1]))];
const area=p=>Math.abs(p.reduce((a,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-y*u;},0))/2;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
const states=art.states(m);
for(const faces of states)close(faces.reduce((sum,f)=>sum+area(f.p),0),4);
assert.deepEqual(bounds(states[3].flatMap(f=>f.p)),[-1,1,-.5,.5]);
assert.deepEqual(bounds(states[7].flatMap(f=>f.p)),[-.5,.5,-.5,.5]);
const before=states[4],after=states[5];
before.forEach((f,i)=>{
 const turned=after[after.length-1-i];assert.equal(f.face,!turned.face);
 f.p.forEach(([x,y],j)=>{close(-x,turned.p[j][0]);close(y,turned.p[j][1]);});
});
assert.deepEqual(plain(art.roof(-1)),[[0,0],[-.5,-.5],[-1,0]]);
assert.deepEqual(plain(art.roof(1)),[[0,0],[.5,-.5],[1,0]]);
assert.deepEqual(bounds(art.wall),[-.5,.5,0,.5]);
assert.deepEqual(bounds(art.frontRoof),[-1,1,-.5,0]);
for(const i of [7,8]){
 const phases=[0,.25,.5,.75,1].map(t=>art.draw(m,i,t,{arrows:!t}));
 assert.equal(phases[1],phases[2]);assert.equal(phases[2],phases[3]);
 assert.equal(new Set(phases).size,3);
 assert.match(phases[2],/circle[^>]+r="7"/);
 assert(phases[2].includes('data-wall-target="'+(i===7?-1:1)+'"'));
 assert.doesNotMatch(phases[4],/circle[^>]+r="7"/);
}
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
for(const sign of [-1,1]){
 const [x,y]=[sign*.23,-.27];
 const covering=states[7].filter(f=>{
   const [lo,hi,top,bottom]=bounds(f.p);return lo<x&&x<hi&&top<y&&y<bottom;
 });
 assert.deepEqual(plain(covering.map(f=>f.face)),[false,true,false,true]);
 const upper=covering.at(-1),lower=covering.at(-2);
 assert.equal(!upper.face,lower.face,'Two facing pocket surfaces agree');
 assert.equal(upper.face,true);assert.equal(lower.face,false);
 const {tip,ridge,outside,inside}=art.openPocket(sign);
 close(dist(tip,ridge),.5);
 for(const side of [outside,inside]){close(dist(ridge,side),.5);close(dist(tip,side),Math.SQRT1_2);}
 assert.deepEqual(plain(tip),[sign*.5,-.5,0]);
 const step=sign<0?7:8;
 const open=art.draw(m,step,.5,{}),flat=art.draw(m,step,1,{});
 assert.match(open,new RegExp('data-surface="pocket-interior"><path[^>]+fill="'+m.light+'"'));
 assert.match(flat,new RegExp('data-surface="squashed-interior"><polygon[^>]+fill="'+m.light+'"'));
}
const roofCount=t=>Array.from(t.matchAll(/data-surface="squashed-interior"/g)).length;
assert.equal(roofCount(art.draw(m,7,1)),1);assert.equal(roofCount(art.draw(m,8,0)),1);
assert.equal(roofCount(art.draw(m,8,1)),2);assert.equal(roofCount(art.draw(m,9,0)),2);
const front=art.draw(m,9,1);
assert.equal(roofCount(front),0);assert.equal((front.match(new RegExp('fill="'+m.color+'"','g'))||[]).length,2);
assert(!front.includes('fill="'+m.light+'"'));
for(let i=0;i<10;i++)for(let f=0;f<=40;f++)assert.doesNotMatch(art.draw(m,i,f/40,{arrows:!f}),/NaN|undefined|Infinity/);
console.log('House verified: 410 frames, physical area through the gate folds, turnover order, mirror-image eaves, exact wall footprint and three discrete squash poses.');
