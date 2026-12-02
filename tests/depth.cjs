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
 await page.getByRole('button',{name:'After',exact:true}).click();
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
   const slider=host.getByRole('slider');
   await slider.fill('35');const partial=await art.innerHTML();
   await slider.focus();await page.keyboard.press('ArrowRight');
   assert.notEqual(await art.innerHTML(),partial);assert.match(await slider.getAttribute('aria-valuetext'),/36 percent/);
   await host.locator('[data-study-camera="0"]').click();
   assert.match(await host.locator('[role=status]').innerText(),/Front flap 36 percent/);
 }else assert.equal(await host.getByRole('slider').count(),0);
 await diagram.click();
 assert(await page.locator('#drawing').isVisible());assert(!await host.locator('.study-live').isVisible());
 assert.equal(await page.getByRole('button',{name:'After',exact:true}).getAttribute('aria-pressed'),'true');
 assert.equal(await storage(page),before,'Looking around must not write progress.');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Unexpected horizontal scroll.');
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
