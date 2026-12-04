const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium,webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const file = pathToFileURL(path.resolve(process.env.ORIGAMI_OUTPUT || path.join(__dirname,'../dist/Origami'),'Your first folds.html')).href;
const seven = {done:['dog','cup','mark','fan','teller','house','swan'],where:{dog:5,cup:7,mark:7,fan:7,teller:16,house:11,swan:13},last:'swan'};
const middle = {8:'Corners in',9:'At the rim',11:'Corners in',12:'Over the rim'};
const repairs = {8:[6],9:[8],11:[7],12:[11,9]};

async function journey(browser,hosted) {
  const context=await browser.newContext({viewport:{width:320,height:640},reducedMotion:'reduce'});
  try {
    await context.addInitScript(saved=>{if(!localStorage.getItem('paper-folds.v1'))localStorage.setItem('paper-folds.v1',JSON.stringify(saved));},seven);
    const p=await context.newPage();
    const link=name=>p.getByRole('link',{name,exact:true});
    const button=name=>p.getByRole('button',{name,exact:true});
    const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('paper-folds.v1')));
    await p.goto(hosted?base.href:file+'#home');await p.getByText('7 of 8 complete',{exact:true}).waitFor();
    await link('Start masu box').click();await p.getByRole('heading',{name:'Masu box',exact:true}).waitFor();
    const original=await state();assert.deepEqual(original,seven);
    await link('Begin folding').click();
    for(let n=1;n<=12;n++){
      await p.getByText('Step '+n+' of 12',{exact:true}).waitFor();
      await p.waitForFunction(n=>JSON.parse(localStorage.getItem('paper-folds.v1')).where.box===n,n);
      assert.equal(await p.locator('#play').count(),0,'no playback for authored stills');
      const start=await p.locator('#drawing').innerHTML();
      if(middle[n]){
        const tab=button(middle[n]);await tab.focus();await p.keyboard.press('Enter');
        assert.equal(await tab.getAttribute('aria-pressed'),'true');
        assert.equal(await p.locator('#view-label').innerText(),middle[n]);
        assert((await p.locator('#diagram-caption').innerText()).length>15);
        assert.notEqual(await p.locator('#drawing').innerHTML(),start);
      }else assert.equal(await p.locator('button[data-view=".5"]').count(),0);
      await button('After').click();assert.equal(await button('After').getAttribute('aria-pressed'),'true');
      assert.notEqual(await p.locator('#drawing').innerHTML(),start);
      if(n===8){
        const outside=p.locator('.box-closeup');const toggle=outside.locator('summary');
        const before=await state();
        await toggle.focus();await p.keyboard.press('Enter');
        assert(await outside.locator('svg').isVisible());
        assert.match(await outside.locator('figcaption').innerText(),/outside|right wall/i);
        assert.equal(await button('After').getAttribute('aria-pressed'),'true');
        assert.deepEqual(await state(),before);
        await toggle.click();
      }
      if(repairs[n]){
        for(const target of repairs[n]){
          await p.getByText('Help with this fold',{exact:true}).click();
          await p.getByRole('link',{name:new RegExp('^Recheck step '+target+' ·')}).click();
          await p.getByText('Step '+target+' of 12',{exact:true}).waitFor();
          assert.equal((await state()).where.box,n,'reading a repair preserves the folded step');
          await link('Return to my fold').click();await p.getByText('Step '+n+' of 12',{exact:true}).waitFor();
        }
      }
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await link(n===12?'Check finished model':'Next step').click();
    }
    await p.getByRole('heading',{name:'Try it'}).waitFor();assert.match(await p.locator('main').innerText(),/dry scraps/);
    await button('Mark complete').click();await p.getByText('Lesson complete',{exact:true}).waitFor();
    await link('Back to lessons').click();await p.getByText('8 of 8 complete',{exact:true}).waitFor();
    const finished=await state();assert.deepEqual(finished.done,[...seven.done,'box']);
    assert.deepEqual(finished.where,{...seven.where,box:13});
  }finally{await context.close();}
}

async function withoutJS(browser) {
  const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:640}});
  try{
    await p.goto(new URL('/lessons/box/steps/8',base).href);
    await p.locator('.box-closeup summary').click();assert(await p.locator('.box-closeup svg').isVisible());
    await p.goto(new URL('/lessons/box/steps/12',base).href);
    const imgs=p.locator('.drawing img,.still-after img');
    assert.deepEqual(await imgs.evaluateAll(nodes=>nodes.map(img=>img.getAttribute('src').split('-').at(-1))),['before.svg','middle.svg','after.svg']);
    assert.match(await p.locator('.still-after').first().innerText(),/Over the rim/);
    await p.getByText('Help with this fold',{exact:true}).click();
    await p.getByRole('link',{name:/^Recheck step 9 ·/}).click();
    await p.getByRole('link',{name:'Return to my fold'}).click();await p.waitForURL(new URL('/lessons/box/steps/12',base).href);
    await p.goto(file+'#book-step-box-12');const article=p.locator('#book-step-box-12');
    assert.equal(await article.locator('figure svg').count(),3);
    await article.getByRole('link',{name:/^Recheck step 11 ·/}).click();await p.waitForURL(file+'#book-step-box-11');
  }finally{await p.close();}
}
(async()=>{
 for(const [name,engine] of [['Chrome',chromium],['WebKit',webkit]]){
   const b=await engine.launch(name==='Chrome'?{executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
   try{await journey(b,true);await journey(b,false);await withoutJS(b);console.log(name+' passed box promotion, all twelve hosted/offline steps, intermediate poses and all five repair returns.');}
   finally{await b.close();}
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
