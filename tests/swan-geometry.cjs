const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Run the same script sources the hosted, print and standalone players share.
const context = vm.createContext({});
for (const name of ['lessons','paper','swan-lesson','swan']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','course',name+'.js'),'utf8'),context);
}
const {art,model} = vm.runInContext('({art:swanArt,model:swanLesson})',context);
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8, `${a} should equal ${b}`);
const same = (a,b) => a.forEach((v,i)=>near(v,b[i]));
function area(faces) {
  return faces.reduce((sum,face) => sum + Math.abs(face.p.reduce((twice,p,i) => {
    const q=face.p[(i+1)%face.p.length];
    return twice + p[0]*q[1]-p[1]*q[0];
  },0)/2),0);
}
function bounds(faces) {
  const points=faces.flatMap(f=>f.p);
  return [Math.min(...points.map(p=>p[0])),Math.max(...points.map(p=>p[0])),
    Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[1]))];
}
function hasPoint(faces,x,y) {
  return faces.some(face=>face.p.some(p=>Math.hypot(p[0]-x,p[1]-y)<1e-8));
}
const frames=art.planarFrames();
const wide=2-Math.SQRT2;
const slope=Math.tan(Math.PI/16);
const narrow=2*slope/(1+slope);
for (const faces of frames) near(area(faces),2);
for (const [index,width] of [[3,wide],[4,wide],[6,narrow]]) {
  same(bounds(frames[index]),[-width,width,-1,1]);
  assert.ok(hasPoint(frames[index],width,width-1));
  assert.ok(hasPoint(frames[index],-width,width-1));
}
// After folding the neck, both tips coincide at the tail. Only the neck's
// upper quarter folds back. Its point lands halfway from the tail to the root.
assert.ok(hasPoint(frames[7].filter(f=>f.tags.includes('neck')),0,-1));
assert.ok(hasPoint(frames[7].filter(f=>!f.tags.includes('neck')),0,-1));
assert.ok(hasPoint(frames[8].filter(f=>f.tags.includes('beak')),0,-.5));
assert.ok(hasPoint(frames[8].filter(f=>!f.tags.includes('neck')),0,-1));
assert.ok(hasPoint(frames[9],-1,0));
assert.ok(hasPoint(frames[9].filter(f=>f.tags.includes('beak')),-.5,0));
same(bounds(frames[10]),[-1,0,0,narrow]);
const closed=art.sidePose(0,0);
same(bounds(closed.faces),bounds(frames[10]));
same(closed.headTip,[-.5,0]);
// Check the side-profile handoff throughout the outline as well as at the
// extremities. A half-sheet profile must cover exactly the visible material.
function inside(poly,x,y) {
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
    const p=poly[i],q=poly[j];
    if((p[1]>y)!==(q[1]>y)&&x < (q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0]) hit=!hit;
  }
  return hit;
}
function visible(faces,x,y) {
  const face=faces.findLast(f=>inside(f.p,x,y));
  return face && [face.face,face.tags.includes('neck'),face.tags.includes('beak')];
}
for(let x=-.994;x<0;x+=.011) for(let y=.003;y<narrow;y+=.009) {
  assert.deepEqual(visible(frames[10],x,y),visible(closed.faces,x,y));
}
// The two swivels preserve visible half-sheet area and the held pivots. A
// folded tip can move without dragging the neck or changing the body's tail.
for(let i=0;i<=10;i++) {
  const neck=art.sidePose(i/10,0), beak=art.sidePose(1,i/10);
  near(area(neck.faces),1);
  near(area(beak.faces),1);
  same(neck.root,[0,slope]);
  same(neck.tail,[-1,0]);
  same(beak.headRoot,art.sidePose(1,0).headRoot);
  assert.ok(hasPoint(neck.faces,...neck.root));
  assert.ok(hasPoint(beak.faces,...beak.headRoot));
}
// Read the actual projected hold ring, including its white keyline. A learner
// holding the marked patch must never catch any of the moving neck or beak.
for(let sample=0;sample<=100;sample++) {
  const t=sample/100, svg=art.draw(model,10,t),pose=art.sidePose(t,0);
  const ring=svg.match(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/);
  const [cx,cy,r]=ring.slice(1).map(Number);
  const projected=[...svg.matchAll(/<polygon points="([^"]+)"/g)].map((m,i)=>({
    p:m[1].split(' ').map(pt=>pt.split(',').map(Number)), source:pose.faces[i]
  }));
  const held=projected.findLast(f=>inside(f.p,cx,cy));
  assert.ok(held && !held.source.tags.includes('neck'),'ring center identifies stationary body paper');
  for(let n=0;n<24;n++) {
    const angle=Math.PI*n/12, radius=r+5;
    const x=cx+radius*Math.cos(angle),y=cy+radius*Math.sin(angle);
    assert.equal(projected.findLast(f=>inside(f.p,x,y)),held,'the ring and its clearance fit on one exposed stationary face');
  }
  // The held face is genuinely in the left half, away from the right-hand root.
  const atTail=held.source.p.some(p=>p[0]<-.66);
  assert.ok(atTail && !held.source.tags.includes('beak'));
}
const dangling=art.sidePose(1,0);
assert.ok(dangling.headTip[1]>dangling.headRoot[1]+.2 && dangling.headTip[0]>dangling.headRoot[0],
  'outside beak tip hangs down and slightly right before step 12');
assert.ok(hasPoint(frames[8].filter(f=>f.tags.includes('beak')),0,-.75),
  'the beak crease is one quarter of the tip-to-root distance down from the tip');
const finished=art.sidePose(1,1);
assert.ok(finished.headRoot[1] < -.5, 'neck rises above the body');
assert.ok(finished.headTip[0] > finished.headRoot[0]+.2, 'beak projects to the right');
assert.ok(Math.abs(finished.headTip[1]-finished.headRoot[1]) < .05, 'beak is close to horizontal');
for(let i=0;i<model.steps.length;i++) for(const phase of [0,.25,.5,.75,1]) {
  const svg=art.draw(model,i,phase,{arrows:true});
  assert.match(svg,/^<svg/);
  assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
}
// A loose edge that lands on the spine covers part of the old crease. Its
// visible endpoint must stay put when the learner advances to the next step.
function exposedCrease(svg) {
  const match=svg.match(/<path d="M ([^"]+) L ([^"]+)" stroke="#435D5A" stroke-dasharray="3 3"/);
  assert.ok(match,'a visible center crease is present');
  return match.slice(1).map(pair=>pair.split(' ').map(Number));
}
for(let idx=0;idx<=5;idx++) {
  const end=exposedCrease(art.draw(model,idx,1));
  const next=exposedCrease(art.draw(model,idx+1,0));
  same(end[0],next[0]); same(end[1],next[1]);
}
for(const svg of [art.draw(model,11,0,{arrows:true}),art.detail(model,11)]) {
  assert.doesNotMatch(svg,/<circle/,'a hold ring must not obscure the thin beak');
  const arc=svg.match(/<path d="M ([-.\d]+) ([-.\d]+) Q ([-.\d]+) ([-.\d]+) ([-.\d]+) ([-.\d]+)" stroke="#334B50"/);
  assert.ok(arc,'the beak starts along a guided path');
  const [x,y,cx,cy,ex,ey]=arc.slice(1).map(Number);
  assert.ok(ex>x && ey<y && ex-cx>Math.abs(ey-cy),'arrowhead points predominantly right along the arc');
}
// Read the actual ink from each close-up. Ignore strokes hidden by paper
// painted later, then look each visible sample up in the physical layer stack.
for(let i=0;i<model.steps.length;i++) {
  const detail=art.detail(model,i);
  if(i===10) {
    assert.match(detail,/longer inside lines are the body/);
    const strokes=[...detail.matchAll(/<polyline points="([^"]+)"/g)].map(m=>m[1].split(' ').map(pair=>pair.split(',').map(Number)));
    const length=([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const lengthRatio=length(strokes[1])/length(strokes[0]);
    // Independently read the material cross-section from the closed faces.
    const across=faces=>Math.max(...faces.flatMap(f=>f.p.flatMap((p,j)=>{
      const q=f.p[(j+1)%f.p.length];
      if((p[0]<-.38)===(q[0]<-.38))return [];
      return [p[1]+(q[1]-p[1])*(-.38-p[0])/(q[0]-p[0])];
    })));
    const expected=across(closed.faces.filter(f=>f.tags.includes('neck')))/across(closed.faces.filter(f=>!f.tags.includes('neck')));
    assert.ok(Math.abs(lengthRatio-expected)<.001,'the partly opened neck and body match the actual cross-section widths');
    continue;
  }
  if(i!==7 && i!==11) { assert.equal(detail,''); continue; }
  assert.match(detail,/<figcaption>/);
  const cells=[...detail.matchAll(/<svg x="[^"]+"[^>]+>(.*?)<\/svg>/g)];
  assert.equal(cells.length,2);
  for(const [phase,cell] of cells.entries()) {
    const scale=i===7?240:383;
    const center=i===7?[0,-.75]:[.202,-.446];
    const material=i===7?frames[7+phase]:art.sidePose(1,phase).faces;
    const commands=[...cell[1].matchAll(/<polygon points="([^"]+)"[^>]*>|<path d="M ([^ ]+) ([^ ]+) L ([^ ]+) ([^ ]+)" stroke="#293D3C"[^>]*>/g)].map(m=>m[1]
      ?{polygon:m[1].split(' ').map(pt=>pt.split(',').map(Number))}
      :{a:[+m[2],+m[3]],b:[+m[4],+m[5]]});
    let visibleInk=0;
    for(const [j,c] of commands.entries()) {
      if(!c.a)continue;
      for(const f of [.18,.47,.76]) {
        const x=c.a[0]+f*(c.b[0]-c.a[0]),y=c.a[1]+f*(c.b[1]-c.a[1]);
        if(x<0||x>152||y<0||y>140)continue;
        if(commands.slice(j+1).some(l=>l.polygon&&inside(l.polygon,x,y)))continue;
        visibleInk++;
        const px=(x-76)/scale+center[0],py=(y-70)/scale+center[1];
        const top=visible(material,px,py);
        assert.ok(top,'visible stripe lies on paper');
        assert.ok(i===7&&phase===0 ? top[1]&&py<=-.75+1e-5 : top[2],
          'visible stripe lies on the beak, without marking the tail or long neck');
      }
    }
    assert.ok(visibleInk>=5, 'the close-up shows several visible stripes');
    const marks=i===7?[[0,-1],[0,-.75],[0,-.5]]:[art.sidePose(1,phase).headRoot,art.sidePose(1,phase).headTip];
    for(const [x,y] of marks){
      assert.ok(Math.abs((x-center[0])*scale)<74 && Math.abs((y-center[1])*scale)<68,
        'the held point and both ends of the moving tip fit inside the detail');
    }
  }
}
console.log('Swan geometry passed: kite angles, full paper area, moving layers, outline and visible layer continuity, neck and beak pivots, all 12 player frames, and both close-ups with visible layer and fit checks.');
