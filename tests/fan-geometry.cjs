const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const course=path.join(__dirname,'../course');
const source=['lessons.js','fan.js','teller.js','paper.js'].map(f=>fs.readFileSync(path.join(course,f),'utf8')).join('\n');
const {lesson,art}=vm.runInNewContext(source+";({lesson:fanLesson,art:fanArt})");
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' differs from '+b);
function faceArea(face){
  // Every face is a rectangle extruded the eight-unit width of the sheet.
  const ends=face.p.filter(p=>Math.abs(p[1]+4)<1e-8);
  assert.equal(ends.length,2);
  return 8*Math.hypot(ends[1][0]-ends[0][0],(ends[1][2]||0)-(ends[0][2]||0));
}
for(let i=0;i<lesson.steps.length;i++){
  for(let f=0;f<=120;f++){
    const t=f/120;
    if(i<3){
      const faces=art.packet(i,t).result.faces;
      close(faces.reduce((sum,face)=>sum+faceArea(face),0),64);
    }else if(i===4){
      const section=art.pleats(t);
      for(let n=1;n<9;n++){
        close(Math.hypot(section[n][0]-section[n-1][0],section[n][1]-section[n-1][1]),1);
        assert.ok(section[n][1]>-1e-8);
      }
    }
    const svg=art.draw(lesson,i,t,{arrows:!f});
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
    assert.ok(svg.startsWith('<svg')&&svg.endsWith('</svg>'));
  }
}
for(let i=0;i<3;i++){
  const xs=art.packet(i,1).result.faces.flatMap(f=>f.p.map(p=>p[0]));
  close(Math.max(...xs)-Math.min(...xs),4/(2**i));
}
const flat=art.pleats(0), zig=art.pleats(1);
flat.forEach(([x,z],i)=>{close(x,i); close(z,0);});
zig.forEach(([x,z],i)=>{close(x,i/2);close(z,i%2?Math.sin(Math.PI/3):0);});
assert.match(lesson.steps[4].captions[0],/ridges.*valleys/);
assert.match(lesson.steps[5].captions[2],/schematically/);
assert.doesNotMatch(art.draw(lesson,5,1,{hero:true}),/<text/);
const polygons=svg=>Array.from(svg.matchAll(/<polygon points="([^"]+)"/g),m=>m[1].split(' ').map(p=>p.split(',').map(Number)));
for(let fold=0;fold<3;fold++){
 const start=art.draw(lesson,fold,0,{arrows:true});
 assert.match(start,/stroke="white" stroke-width="5"/);
 assert.match(start,/<circle[^>]*fill="white"/);
 assert.match(start,/stroke="white" stroke-width="2.8"/);
 const settled=art.packet(fold,1).result.faces;
 assert.equal(settled.length,2**(fold+1));assert.equal(settled.at(-1).face,true);
 for(const t of [0,.25,.5,.75,1]){
  const stationary=polygons(art.draw(lesson,fold,t,{}))[0];
  const held=stationary.filter(([x])=>x===104).map(p=>p[1]).sort((a,b)=>a-b);
  assert.deepEqual(held,[30.29,185.71]);
 }
}
const checkPhysicalStack=vm.runInNewContext(source+`;(()=>{
 let panels=Array.from({length:8},(_,i)=>({p:[[i,-4],[i+1,-4],[i+1,4],[i,4]],face:false,tags:[i]}));
 return [4,2,1].map(axis=>{
  panels=foldFaces(panels,{from:[axis*2,0],to:[0,0]},1).faces.map(f=>({...f,p:f.p.map(([x,y])=>[x,y])}));
  return panels.filter(f=>Math.min(...f.p.map(p=>p[0]))<.3&&Math.max(...f.p.map(p=>p[0]))>.3).map(f=>f.tags[0]);
 });
})()`);
assert.deepEqual(JSON.parse(JSON.stringify(checkPhysicalStack)),[[0,7],[0,7,4,3],[0,7,4,3,2,5,6,1]]);
const notation=art.draw(lesson,4,0,{arrows:true});
assert.equal((notation.match(/stroke-dasharray="9 3 2 3 2 3"/g)||[]).length,4);
assert.equal((notation.match(/stroke-dasharray="5 4"/g)||[]).length,3);
console.log('Passed 726 frame checks, fixed packet anchors, stack endpoints, haloed arrows, and seven alternating crease marks.');
