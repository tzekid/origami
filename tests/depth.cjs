const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.ORIGAMI_OUTPUT || path.join(root, 'dist/Origami');
const base = (process.env.ORIGAMI_URL || 'http://127.0.0.1:8747').replace(/\/$/, '');
const file = pathToFileURL(path.join(output, 'Your first folds.html')).href;
const snapshots = process.env.ORIGAMI_SCREENSHOTS;
const targets = [['cup',4], ['house',8], ['house',9]];
const nativePath = (m,n) => '/lessons/'+m+'/steps/'+n;
const pageURL = (hosted,m,n) => hosted ? base+nativePath(m,n) : file+'#lesson/'+m+'/'+n;
const storage = page => page.evaluate(()=>localStorage.getItem('paper-folds.v1'));

async function inspect(page,hosted,id,n,width,engine) {
 await page.goto(pageURL(hosted,id,n));
 await page.evaluate(()=>document.fonts.ready);
 const host=page.locator('[data-study-host]'), diagram=page.getByRole('button',{name:'Diagram',exact:true});
 const depth=page.getByRole('button',{name:'Guided 3D',exact:true});
 assert.equal(await diagram.getAttribute('aria-pressed'),'true');
 const phaseLabel=page.locator('#view-label');
 assert(await phaseLabel.isVisible());
 const labelBox=await phaseLabel.boundingBox(), modeBox=await host.locator('.study-mode').boundingBox();
 assert(labelBox.width>10 && labelBox.height>10 && labelBox.x+labelBox.width<=modeBox.x,'2D movement legend must be legible beside the switch');
 const before=await storage(page);
 if(id==='house'){
   await page.getByRole('button',{name:'Open pocket',exact:true}).click();
   const distances=await page.locator('#drawing svg').evaluate(svg=>{
     const mark=svg.querySelector('[data-wall-target]');
     const ridge=svg.querySelector('path[stroke="#5B453B"]');
     const arrow=mark.nextElementSibling;
     const tip=ridge.getPointAtLength(ridge.getTotalLength()),start=arrow.getPointAtLength(0);
     const end=arrow.getPointAtLength(arrow.getTotalLength()),corner=mark.firstElementChild.getPointAtLength(0);
     return [Math.hypot(start.x-tip.x,start.y-tip.y),Math.hypot(end.x-corner.x,end.y-corner.y)];
   });
   assert(distances.every(d=>d<.01),'The arrow must run from the free ridge tip to the marked wall corner.');
 }
 const startingPhase=id==='cup' && width===320?'Mid-fold':id==='house' && n===9?'Open pocket':'After';
 const phaseControl=page.getByRole('button',{name:startingPhase,exact:true});
 await phaseControl.click();
 assert.equal(await phaseControl.getAttribute('aria-pressed'),'true');
 const startingDrawing=await page.locator('#drawing').innerHTML();
 const status=host.getByRole('status');
 await depth.focus();await page.keyboard.press('Enter');
 assert(await host.locator('.study-live').isVisible());
 assert(!await phaseLabel.isVisible());
 const cueBox=await host.locator('[data-study-cue]').boundingBox();
 assert(cueBox.y+cueBox.height<=700,'The current physical action is visible on the phone');
 assert(!await page.locator('#drawing').isVisible());
 const art=host.locator('[data-study-art]');
 const variants=new Set();
 for(const camera of [0,1]){
  const view=host.locator('[data-study-camera="'+camera+'"]');
  await view.click();assert.equal(await view.getAttribute('aria-pressed'),'true');
  for(const pose of [0,1,2]){
    const choice=host.locator('[data-study-pose="'+pose+'"]');
    await choice.click();assert.equal(await choice.getAttribute('aria-pressed'),'true');
    assert((await host.locator('[data-study-cue]').innerText()).length>20);
    const svg=art.locator('svg');
    assert.equal(await svg.count(),1);
    const markup=await svg.innerHTML();assert.doesNotMatch(markup,/NaN|undefined|Infinity/);variants.add(markup);
    for(const button of [view,choice,depth]){
      const box=await button.boundingBox();
      assert(box.width>=43.9 && box.height>=43.9,'Study targets must fit a fingertip.');
    }
    if(snapshots && hosted && engine==='webkit' && width===320 && pose===1){
      await page.screenshot({path:path.join(snapshots,id+'-'+n+'-camera-'+camera+'.png'),fullPage:true});
    }
  }
 }
 assert.equal(variants.size,6,'Six camera/pose combinations must render independently.');
 if(id==='cup'){
   await host.getByText('Adjust the fold',{exact:true}).click();
   const slider=host.getByRole('slider',{name:'Front flap',exact:true});
   assert.equal(await host.getByRole('status').count(),1);
   await slider.fill('51');
   assert.match(await slider.getAttribute('aria-valuetext'),/51 percent.*lowering.*Rear tip/);
   await slider.fill('35');const partial=await art.innerHTML();
   await slider.focus();await page.keyboard.press('ArrowRight');
   assert.notEqual(await art.innerHTML(),partial);assert.match(await slider.getAttribute('aria-valuetext'),/36 percent/);
   assert.match(await slider.getAttribute('aria-valuetext'),/lifting away/);
   assert.equal(await status.textContent(),'','A native value change must clear the old preset announcement');
   await host.getByText('Adjust the fold',{exact:true}).click();
   assert.match(await host.locator('[data-study-cue]').innerText(),/Front flap 36 percent.*lifting away.*rim crease.*rear tip/i);
   await host.locator('[data-study-camera="0"]').click();
   assert.match(await host.locator('[role=status]').innerText(),/Front flap 36 percent/);
 }else assert.equal(await host.getByRole('slider').count(),0);
 await diagram.click();
 assert(await page.locator('#drawing').isVisible());assert(!await host.locator('.study-live').isVisible());
 assert.equal(await phaseControl.getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#drawing').innerHTML(),startingDrawing);
 const restored=await status.textContent();
 assert(restored.startsWith('Diagram. '+startingPhase));
 if(startingPhase==='Mid-fold')assert.match(restored,/50 percent.*rear tip/i);
 if(id==='house')assert.match(restored,n===8?/left eave/i:/lower right wall/i);
 await depth.click();
 if(id==='cup'){
   assert.match(await status.textContent(),/See the tips.*Front flap 36 percent/);
 }else{
   assert.match(await status.textContent(),/Check the ridge.*Flat roof/);
 }
 await diagram.click();
 await page.getByRole('button',{name:'Before',exact:true}).click();
 assert.equal(await status.textContent(),'','The old restoration message must leave when the learner changes the diagram');
 assert.equal(await storage(page),before,'Looking around must not write progress.');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Unexpected horizontal scroll.');
}
async function checkPausedReturn(browser,hosted){
 const context=await browser.newContext({reducedMotion:'no-preference'});
 try{
  const page=await context.newPage();
  await page.goto(pageURL(hosted,'cup',4));
  await page.getByRole('button',{name:'Play fold'}).waitFor();
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  const button=name=>page.getByRole('button',{name,exact:true});
  async function activate(control){await control.focus();await page.keyboard.press('Enter');}
  for(const [elapsed,bounds,movement] of [[550,[24,26],/lifting away/],[1650,[74,76],/lowering/]]){
   await activate(button('Before'));
   await activate(button('Play fold'));
   await page.clock.runFor(elapsed);
   await activate(button('Pause'));
   const drawing=await page.locator('#drawing').innerHTML();
   await activate(button('Guided 3D'));
   await activate(button('Diagram'));
   const report=await page.locator('[data-study-status]').innerText();
   const percent=Number(report.match(/Mid-fold, (\d+) percent/)?.[1]);
   assert(percent>=bounds[0] && percent<=bounds[1],report);
   assert.match(report,movement);
   assert.equal(await page.locator('#drawing').innerHTML(),drawing);
  }
 }finally{await context.close();}
}
async function verify(engine,name) {
 const browser=await engine.launch(name==='chromium'?{executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
 try {
  for(const hosted of [true,false]){
   for(const width of [320,390]){
    const c=await browser.newContext({viewport:{width,height:700},reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    for(const [id,n] of targets)await inspect(p,hosted,id,n,width,name);
    await p.goto(pageURL(hosted,'dog',2));assert.equal(await p.getByRole('button',{name:'Guided 3D'}).count(),0);
    const saved=await storage(p);
    await p.locator('.guide-link').click();
    await p.getByRole('link',{name:/^Both cup tips came down/}).click();
    await p.getByRole('button',{name:'Guided 3D'}).click();await p.locator('[data-study-camera="1"]').click();
    assert.equal(await storage(p),saved);await p.getByRole('link',{name:'Return to my fold'}).click();
    await p.getByRole('heading',{name:'Fold the left ear'}).waitFor();assert.equal(await storage(p),saved);
    assert.deepEqual(errors,[]);await c.close();
   }
  }
  for(const hosted of [true,false])await checkPausedReturn(browser,hosted);
  const c=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:640}}),p=await c.newPage();
  for(const [id,n] of targets){
   await p.goto(pageURL(true,id,n));
   const strip=p.locator('.study-stills');await strip.locator('summary').click();
   assert.equal(await strip.locator('li img').count(),4);
   assert.equal(await strip.locator('img[src$="-depth-1-side.svg"]').count(),1);
   await p.waitForFunction(()=>[...document.querySelectorAll('.study-stills img')].every(i=>i.complete&&i.naturalWidth>0));
   assert(await p.locator('.still-after').last().isVisible());
  }
  await p.goto(file);assert.equal(await p.locator('.static-book .study-stills').count(),3);
  assert.equal(await p.locator('.study-stills li svg').count(),12);await c.close();
  console.log(name+': all guided stages, cameras, touch sizes, slider, diagram restore, read-only repair and no-script stills passed.');
 }finally{await browser.close();}
}
if(snapshots)fs.mkdirSync(snapshots,{recursive:true});
(async()=>{await verify(chromium,'chromium');await verify(webkit,'webkit');})().catch(err=>{console.error(err);process.exit(1)});
