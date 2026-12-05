const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const file = pathToFileURL(path.resolve(__dirname, '../dist/Origami/Your first folds.html')).href;

function countWrites(ctx){
  return ctx.addInitScript(()=>{
    window.progressWrites=0;
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==='paper-folds.v1')window.progressWrites++;
      return write.call(this,key,value);
    };
  });
}

async function verify(browser, hosted) {
  const ctx=await browser.newContext();
  try {
    await countWrites(ctx);
    const reader=await ctx.newPage(), folder=await ctx.newPage();
    const step=n=>hosted?new URL('/lessons/cup/steps/'+n,base).href:file+'#lesson/cup/'+n;
    const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('paper-folds.v1')));
    await reader.goto(step(4));
    await reader.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1'))?.where.cup===4);
    await reader.locator('.guide-link').click();
    await reader.getByRole('heading',{name:'Paper guide',exact:true}).waitFor();
    await folder.goto(step(5));
    await folder.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1'))?.where.cup===5);
    const latest=await saved(folder);
    await reader.bringToFront();
    await reader.evaluate(()=>setTimeout(()=>history.back(),0));
    await reader.waitForURL(step(4),{waitUntil:'commit',timeout:15000});
    await reader.getByRole('heading',{name:'Lower only the front tip'}).waitFor();
    if(hosted) await reader.locator('html.enhanced').waitFor({state:'attached'});
    assert.deepEqual(await saved(reader),latest);
    await reader.goForward({waitUntil:'commit'});
    await reader.getByRole('heading',{name:'Paper guide',exact:true}).waitFor();
    assert.deepEqual(await saved(reader),latest);
    await reader.goBack({waitUntil:'commit'});
    await reader.getByRole('heading',{name:'Lower only the front tip'}).waitFor();
    assert.deepEqual(await saved(reader),latest);
    await reader.reload();
    await reader.waitForLoadState('load');
    assert.deepEqual(await saved(reader),latest);
    // Passive history preserved the newer bookmark. An explicit selection now changes it once.
    const writes=await reader.evaluate(()=>{window.menuDocument=document;return window.progressWrites;});
    await reader.getByText('Steps',{exact:true}).click();
    await reader.getByRole('link',{name:/^4\./}).click();
    await reader.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1'))?.where.cup===4);
    await reader.waitForFunction(()=>!document.querySelector('.step-menu').open && document.activeElement===document.querySelector('main h1'));
    assert(await reader.evaluate(()=>window.menuDocument===document),'Selecting the displayed fold replaced the document');
    assert.equal(await reader.evaluate(()=>window.progressWrites),writes+1);
    const selected=await saved(reader);
    assert.deepEqual(selected,{...latest,last:'cup',where:{...latest.where,cup:4}});
    // Choosing an earlier fold is a deliberate action, and should replace the bookmark.
    await reader.getByText('Steps',{exact:true}).click();
    await reader.getByRole('link',{name:/^3\./}).click();
    await reader.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1'))?.where.cup===3);
  } finally {await ctx.close();}
}
async function verifyMenu(browser,hosted) {
  const ctx=await browser.newContext({hasTouch:true,viewport:{width:320,height:640},reducedMotion:'reduce'});
  try {
    await countWrites(ctx);
    const page=await ctx.newPage();
    await page.goto(hosted?base.href:file+'#home');
    await page.evaluate(()=>localStorage.setItem('paper-folds.v1',JSON.stringify({where:{cup:5,dog:3},last:'cup',done:['dog']})));
    for(const [model,step,pose] of [['house',9,'Open pocket'],['house',9,'Guided 3D'],['cup',4,'After']]){
      await page.goto(hosted?new URL('/lessons/'+model+'/steps/'+step,base).href:file+'#lesson/'+model+'/'+step);
      await page.getByRole('button',{name:pose,exact:true}).click();
      if(pose==='Guided 3D'){
        await page.locator('[data-study-camera="1"]').click();
        await page.locator('[data-study-pose="2"]').click();
      }
      const help=page.locator('details.help');
      if(!await help.evaluate(el=>el.open))await help.locator('summary').click();
      await page.evaluate(()=>{window.menuDocument=document;window.menuMain=document.querySelector('main');});
      const checkpoint=()=>page.evaluate(()=>({
        url:location.href,length:history.length,entry:history.state,bookmark:localStorage.getItem('paper-folds.v1'),
        writes:window.progressWrites,drawing:document.querySelector('#drawing').innerHTML,
        help:document.querySelector('.help').open,depth:!document.querySelector('.study-live').hidden,
        camera:document.querySelector('[data-study-camera="1"]').getAttribute('aria-pressed'),
        stage:document.querySelector('[data-study-pose="2"]').getAttribute('aria-pressed'),
        originalDocument:window.menuDocument===document,originalMain:window.menuMain===document.querySelector('main')
      }));
      const before=await checkpoint();
      assert(before.help);
      if(pose==='Guided 3D')assert(before.depth && before.camera==='true' && before.stage==='true');
      const menu=page.locator('.step-menu'),summary=menu.locator('summary'),choice=menu.locator('[aria-current="step"]');
      await summary.click();
      if(model==='house')await choice.tap();
      else {await choice.focus();await page.keyboard.press('Enter');}
      assert.equal(await menu.evaluate(el=>el.open),false);
      assert(await page.locator('main h1').evaluate(el=>el===document.activeElement));
      assert.deepEqual(await checkpoint(),before);
      await summary.focus();await page.keyboard.press('Enter');await page.keyboard.press('Escape');
      assert.equal(await menu.evaluate(el=>el.open),false);
      assert(await summary.evaluate(el=>el===document.activeElement));
    }
  } finally {await ctx.close();}
}
(async()=>{
  for(const [name,engine,options] of [['Chrome',chromium,{channel:'chrome',ignoreDefaultArgs:['--disable-back-forward-cache']}],['WebKit',webkit,{}]]){
    const browser=await engine.launch(options);
    try {for(const hosted of [true,false]){await verify(browser,hosted);await verifyMenu(browser,hosted);}}
    finally {await browser.close();}
    console.log(name+' kept the newer bookmark through history restoration and recorded an explicit fold choice in both editions.');
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
