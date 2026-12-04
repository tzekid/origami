const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const file = pathToFileURL(path.resolve(__dirname, '../dist/Origami/Your first folds.html')).href;

async function verify(browser, hosted) {
  const ctx=await browser.newContext();
  try {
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
    await reader.reload();
    await reader.waitForLoadState('load');
    assert.deepEqual(await saved(reader),latest);
    // On the single-file player, this link has the already displayed hash.
    await reader.getByText('Steps',{exact:true}).click();
    await reader.getByRole('link',{name:/^4\./}).click();
    await reader.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1'))?.where.cup===4);
    if(await reader.locator('.step-menu').getAttribute('open')!==null){
      await reader.getByText('Steps',{exact:true}).click();
    }
    // Choosing an earlier fold is a deliberate action, and should replace the bookmark.
    await reader.getByText('Steps',{exact:true}).click();
    await reader.getByRole('link',{name:/^3\./}).click();
    await reader.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1'))?.where.cup===3);
  } finally {await ctx.close();}
}
(async()=>{
  for(const [name,engine,options] of [['Chrome',chromium,{channel:'chrome',ignoreDefaultArgs:['--disable-back-forward-cache']}],['WebKit',webkit,{}]]){
    const browser=await engine.launch(options);
    try {for(const hosted of [true,false])await verify(browser,hosted);}
    finally {await browser.close();}
    console.log(name+' kept the newer bookmark through history restoration and recorded an explicit fold choice in both editions.');
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
