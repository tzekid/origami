const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium,webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const file = pathToFileURL(path.resolve(process.env.ORIGAMI_OUTPUT || path.join(__dirname,'../dist/Origami'),'Your first folds.html')).href;
const url = (hosted,id,n,count) => hosted ? new URL('/lessons/'+id+(n===0?'':n>count?'/finish':'/steps/'+n),base).href : file+'#lesson/'+id+'/'+n;
const progress = p=>p.evaluate(()=>localStorage.getItem('paper-folds.v1'));
const explore = p=>p.getByRole('button',{name:'Inspect box in 3D',exact:true});
const modal = p=>p.getByRole('dialog',{name:'Masu box',exact:true});

async function check(browser,hosted){
  const context=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});
  try{
    const p=await context.newPage(),errors=[];
    p.on('pageerror',error=>errors.push(error.message));
    // Start partway through the real lesson. Inspecting its destination should
    // neither begin folding nor lose the exact fold that is already on the table.
    await p.goto(url(hosted,'box',8,12));
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1'))?.where.box===8);
    await p.getByText('Steps',{exact:true}).click();await p.getByRole('link',{name:'Prepare your paper'}).click();
    const trigger=explore(p),dialog=modal(p),resume=p.getByRole('link',{name:'Resume masu box'});
    await trigger.waitFor();await resume.waitFor();
    const initial=await progress(p),href=p.url(),resumeURL=await resume.getAttribute('href');
    const image=p.locator('.prep-sample > img,.prep-sample > svg');
    const still=await image.evaluate(el=>el.outerHTML);
    const card=await p.locator('.prep-sample').boundingBox(),hit=await trigger.boundingBox();
    assert(Math.abs(hit.width-card.width)<3 && Math.abs(hit.height-card.height)<3,'the whole illustrated card can be tapped');
    assert.equal(await trigger.evaluate(b=>b.closest('a')),null);
    const canv=dialog.locator('canvas'),status=dialog.getByRole('status');
    let fitted;
    for(const exit of ['Done','Escape','outside']){
      await trigger.scrollIntoViewIfNeeded();const scroll=await p.evaluate(()=>scrollY);
      await trigger.click({position:{x:18,y:35}});await canv.waitFor();
      assert(await canv.evaluate(c=>c===document.activeElement));
      assert.equal(await dialog.getByRole('button',{name:'Inside',exact:true}).getAttribute('aria-pressed'),'true');
      const pose=await status.textContent();assert.match(pose,/Turn 28 degrees, tilt 52 degrees\. Zoom 100 percent/);
      if(fitted)assert.equal(pose,fitted);else fitted=pose;
      await dialog.getByRole('button',{name:'Underside',exact:true}).click();assert.match(await status.textContent(),/Underside view/);
      await canv.focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('+');
      assert.match(await status.textContent(),/Turn 58 degrees, tilt -55 degrees\. Zoom 115 percent/);
      assert.equal(await dialog.getByRole('button',{name:'Underside',exact:true}).getAttribute('aria-pressed'),'false');
      await p.keyboard.press('Home');assert.equal(await status.textContent(),fitted);
      await dialog.getByRole('button',{name:'Rim',exact:true}).click();assert.match(await status.textContent(),/Rim view/);
      assert.equal(await dialog.locator('.orbit-fingers').count(),0,'no fortune-teller finger key on the box');
      assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      for(const b of await dialog.getByRole('button').all()){const r=await b.boundingBox();assert(r.width>=43.9 && r.height>=43.9);}
      if(exit==='Done')await dialog.getByRole('button',{name:'Done'}).click();
      if(exit==='Escape')await p.keyboard.press('Escape');
      if(exit==='outside'){const sheet=await dialog.locator('.orbit-sheet').boundingBox();await p.mouse.click(Math.max(1,sheet.x/2),sheet.y+sheet.height/2);}
      assert.equal(await p.locator('dialog[open]').count(),0);
      assert(await trigger.evaluate(b=>b===document.activeElement));assert.equal(p.url(),href);
      assert(Math.abs(await p.evaluate(()=>scrollY)-scroll)<=1);assert.equal(await progress(p),initial);
      assert.equal(await image.evaluate(el=>el.outerHTML),still);assert.equal(await resume.getAttribute('href'),resumeURL);
    }
    await trigger.click();await p.emulateMedia({media:'print'});assert.equal(await dialog.isVisible(),false);
    await p.emulateMedia({media:'screen'});await dialog.getByRole('button',{name:'Done'}).click();
    await resume.click();await p.getByRole('heading',{name:'Start the far corners'}).waitFor();
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
}

async function scopeAndFallback(browser,hosted){
  const context=await browser.newContext({viewport:{width:375,height:720}});
  try{
    const p=await context.newPage(),assets=[];
    p.on('request',req=>{if(/-orbit\.js$/.test(req.url()))assets.push(new URL(req.url()).pathname);});
    for(const [id,n,max] of [['box',13,12],['box',8,12],['teller',0,15],['dog',0,4]]){
      await p.goto(url(hosted,id,n,max));assert.equal(await p.locator('.orbit-open').count(),0);
    }
    assert.deepEqual(assets,[]);
    await p.goto(url(hosted,'teller',16,15));await p.getByRole('button',{name:'Explore in 3D',exact:true}).waitFor();
    assert.deepEqual(assets,hosted?['/assets/teller-orbit.js']:[]);
    await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.includes('webgl')?null:get.call(this,type,...args);};});
    await p.goto(url(hosted,'box',0,12));await p.reload();await explore(p).waitFor();
    assert.deepEqual([...new Set(assets)],hosted?['/assets/teller-orbit.js','/assets/box-orbit.js']:[]);
    const saved=await progress(p);await explore(p).click();const d=modal(p);
    await d.locator('.orbit-stage > svg').waitFor({state:'attached'});assert.match(await d.locator('.orbit-cue').textContent(),/two wrapped end tips/i);
    assert.equal(await d.getByRole('button').count(),1);await d.getByRole('button',{name:'Done'}).click();assert.equal(await progress(p),saved);
  }finally{await context.close();}
}
async function touchAndLoss(browser){
  const context=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  try{
    const p=await context.newPage();await p.goto(url(true,'box',0,12));
    const open=explore(p);await open.waitFor();const before=await progress(p);assert.equal(before,null);
    const session=await context.newCDPSession(p);
    const touch=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id}))});
    const card=await open.boundingBox(),x=card.x+card.width/2,y=card.y+card.height*.70;
    await touch('touchStart',[[x,y,1]]);
    for(let i=1;i<=5;i++)await touch('touchMove',[[x,y-i*22,1]]);
    await touch('touchEnd',[]);await p.waitForFunction(()=>scrollY>0);assert.equal(await p.locator('dialog').count(),0);
    await open.tap();const d=modal(p),canvas=d.locator('canvas');await canvas.waitFor();
    const r=await canvas.boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2;
    await touch('touchStart',[[cx,cy,1]]);await touch('touchMove',[[cx+46,cy-16,1]]);await touch('touchEnd',[]);
    assert.doesNotMatch(await d.getByRole('status').textContent(),/Turn 28 degrees/);
    await touch('touchStart',[[cx-30,cy,1],[cx+30,cy,2]]);
    await touch('touchMove',[[cx-42,cy,1],[cx+42,cy,2]]);await touch('touchEnd',[]);
    assert.doesNotMatch(await d.getByRole('status').textContent(),/Zoom 100 percent/);
    const lost=await canvas.evaluate(c=>{const ext=c.getContext('webgl')?.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true;});
    if(lost){
      await d.locator('.orbit-stage > svg').waitFor({state:'attached'});
      assert(await d.getByRole('button',{name:'Done'}).evaluate(el=>el===document.activeElement));
    }
    await d.getByRole('button',{name:'Done'}).tap();assert.equal(await progress(p),before);
    await open.tap();await d.getByRole('button',{name:'Inside',exact:true}).waitFor();
    assert.match(await d.getByRole('status').textContent(),/Turn 28 degrees, tilt 52 degrees. Zoom 100 percent/);
    await d.getByRole('button',{name:'Done'}).tap();
    await p.getByRole('link',{name:'Begin folding',exact:true}).tap();await p.getByRole('heading',{name:'Find the center'}).waitFor();
  }finally{await context.close();}
}
async function noJS(browser){
  const p=await browser.newPage({javaScriptEnabled:false});
  try{await p.goto(url(true,'box',0,12));assert(await p.locator('.prep-sample img').isVisible());assert.equal(await explore(p).count(),0);
    await p.getByRole('link',{name:'Begin folding'}).click();await p.getByRole('heading',{name:'Find the center'}).waitFor();
    await p.goto(file+'#book-lesson-box');assert.equal(await explore(p).count(),0);assert(await p.locator('#book-step-box-1 svg').first().isVisible());
  }finally{await p.close();}
}
(async()=>{
  for(const [name,engine] of [['Chrome',chromium],['WebKit',webkit]]){
    const browser=await engine.launch(name==='Chrome'?{executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
    try{for(const hosted of [true,false]){await check(browser,hosted);await scopeAndFallback(browser,hosted);}await noJS(browser);if(name==='Chrome')await touchAndLoss(browser);console.log(name+' passed box prep scope, camera presets, dismissal and fitted reopening, print/static fallback, resume and progress.');}
    finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
