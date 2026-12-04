const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const file = pathToFileURL(path.resolve(process.env.ORIGAMI_OUTPUT || path.join(__dirname,'../dist/Origami'),'Your first folds.html')).href;
const key = 'paper-folds.v1';

async function run(browser, hosted) {
  const context = await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});
  const p = await context.newPage();
  const home = hosted ? base.href : file+'#home';
  const lesson = (id,n=0) => hosted ? new URL('/lessons/'+id+(n===0?'':n==='finish'?'/finish':'/steps/'+n),base).href : file+'#lesson/'+id+'/'+(n==='finish'?7:n);
  const state = () => p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const link = name => p.getByRole('link',{name,exact:true});
  async function ready(title) {
    await p.getByRole('heading',{name:title,exact:true}).waitFor();
    if(hosted) await p.locator('html.enhanced').waitFor({state:'attached'});
  }
  async function homeFromFold() {await link('All lessons').click();await ready('Your first folds');}
  async function prepareFromFold() {await p.getByText('Steps',{exact:true}).click();await link('Prepare your paper').click();await ready('Before you fold');}
  async function cue(control,expected) {
    const id=await control.getAttribute('aria-describedby');
    assert(id);
    const note=p.locator('#'+id);
    assert(await note.isVisible());assert.equal((await note.innerText()).replace(/\s+/g,' ').trim(),expected);
  }
  try {
    await p.goto(home);await ready('Your first folds');
    assert.match(await p.locator('.course.swan').innerText(),/12 steps · 20 cm square/);
    assert.match(await p.locator('.intro .lede').innerText(),/four-step warm-up.*paper cup or corner bookmark/s);
    await p.locator('.course.cup').click();await ready('Before you fold');
    assert.equal(await state(),null,'a fresh paper setup must not create progress');
    await link('Begin folding').click();
    for(let n=1;n<4;n++)await link('Next step').click();
    await ready('Lower only the front tip');
    const original=await state();assert.equal(original.where.cup,4);
    await prepareFromFold();
    assert.deepEqual(await state(),original);
    await cue(link('Resume paper cup'),'Step 4 of 6 · Lower only the front tip');
    assert.equal(await link('Start at step 1').evaluate(a=>a.href),lesson('cup',1));
    await p.reload();await ready('Before you fold');assert.deepEqual(await state(),original);
    await link('Resume paper cup').click();await ready('Lower only the front tip');
    await homeFromFold();
    await cue(link('Resume paper cup'),'Step 4 of 6 · Lower only the front tip');
    assert.match(await p.locator('.course.cup').innerText(),/Step 4 of 6 · Lower only the front tip/);
    await p.locator('.course.mark').click();await ready('Before you fold');
    await link('Begin folding').click();await link('Next step').click();await ready('Make the pocket flap');
    await homeFromFold();const bookmark=await state();
    await p.locator('.course.house').click();await ready('Before you fold');
    await p.locator('.guide-link').click();await link('Return to preparation').click();await ready('Before you fold');
    assert.deepEqual(await state(),bookmark,'looking at another model must not reorder the active folds');
    await homeFromFold();await cue(link('Resume corner bookmark'),'Step 2 of 6 · Make the pocket flap');
    await link('Resume corner bookmark').click();await ready('Make the pocket flap');
    await prepareFromFold();await link('Start at step 1').click();await ready('Make the base triangle');
    assert.equal((await state()).where.mark,1);assert.equal((await state()).where.cup,4);
    await p.goto(lesson('cup','finish'));await ready('Try it');
    await homeFromFold();await cue(link('Resume paper cup'),'Finished model · Try it');
    await link('Resume paper cup').click();await ready('Try it');await p.getByRole('button',{name:'Mark complete'}).click();
    await cue(link('Next lesson'),'Up next Corner bookmark · Tuck into a pocket Step 1 of 6 · Make the base triangle');
    assert.equal(await link('Next lesson').evaluate(a=>a.href),lesson('mark',1));
    await p.getByRole('link',{name:'Revisit the last fold'}).click();await prepareFromFold();
    assert((await state()).done.includes('cup'));
    await cue(link('Resume paper cup'),'Step 6 of 6 · Open the main pocket');
    await link('Start at step 1').click();await ready('Make an upward triangle');
    assert((await state()).done.includes('cup'));

    // An unparseable old value is replaced when a learner folds again. Merely
    // reading preparation leaves it alone until there is genuine progress to save.
    await p.evaluate(key=>localStorage.setItem(key,'{broken'),key);
    await p.goto(lesson('fan'));await p.reload();await ready('Before you fold');
    assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),'{broken');
    await link('Begin folding').click();await ready('Fold the square in half');
    assert.equal((await state()).where.fan,1);
    await p.evaluate(key=>localStorage.setItem(key,JSON.stringify({where:{cup:'4',dog:99},done:['dog'],last:'cup'})),key);
    await p.goto(home);await p.reload();await ready('Your first folds');
    await cue(link('Resume paper cup'),'Step 4 of 6 · Lower only the front tip');
    assert.equal(await p.locator('.course.dog').evaluate(a=>a.href),lesson('dog'));
  } finally {await context.close();}
}

async function twoTabs(browser, hosted) {
  const context=await browser.newContext({viewport:{width:375,height:720}});
  const folder=await context.newPage(), reader=await context.newPage();
  const home=hosted?base.href:file+'#home';
  const cup=n=>hosted?new URL('/lessons/cup'+(n?'/steps/'+n:''),base).href:file+'#lesson/cup/'+n;
  const link=(p,name)=>p.getByRole('link',{name,exact:true});
  const ready=(p,title)=>p.getByRole('heading',{name:title,exact:true}).waitFor();
  const state=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  async function expectResume(selector,n) {
    await reader.waitForFunction(({selector,href})=>document.querySelector(selector)?.href===href,{selector,href:cup(n)});
  }
  try {
    await folder.goto(cup(4));await ready(folder,'Lower only the front tip');
    await folder.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.where.cup===4,key);
    await reader.goto(home);await link(reader,'Resume paper cup').waitFor();
    await link(reader,'Resume paper cup').focus();
    await folder.bringToFront();await link(folder,'Next step').click();await ready(folder,'Fold the back tip away');
    await reader.bringToFront();await expectResume('.intro .primary',5);
    assert.equal(await reader.locator('#catalog-position').innerText(),'Step 5 of 6 · Fold the back tip away');
    assert.equal(await reader.locator('.intro .primary').evaluate(a=>document.activeElement===a),true);
    assert.equal(await reader.locator('.course.cup').evaluate(a=>a.href),cup(5));
    await link(reader,'Resume paper cup').click();await ready(reader,'Fold the back tip away');
    assert.equal((await state(folder)).where.cup,5);

    await link(folder,'Back').click();await ready(folder,'Lower only the front tip');
    await reader.getByText('Steps',{exact:true}).click();await link(reader,'Prepare your paper').click();
    await expectResume('.begin-fold',4);await reader.locator('.begin-fold').focus();
    await folder.bringToFront();await link(folder,'Next step').click();await ready(folder,'Fold the back tip away');
    await reader.bringToFront();await expectResume('.begin-fold',5);
    assert.equal(await reader.locator('#prep-position').innerText(),'Step 5 of 6 · Fold the back tip away');
    assert.equal(await reader.locator('.begin-fold').evaluate(a=>document.activeElement===a),true);
    await link(reader,'Resume paper cup').click();await ready(reader,'Fold the back tip away');
    assert.equal((await state(folder)).where.cup,5);

    await reader.getByText('Steps',{exact:true}).click();await link(reader,'Prepare your paper').click();
    await reader.locator('.restart-fold').focus();
    await link(folder,'Next step').click();await link(folder,'Check finished model').click();
    await folder.getByRole('button',{name:'Mark complete'}).click();await folder.getByText('Lesson complete',{exact:true}).waitFor();
    await expectResume('.begin-fold',1);
    assert.equal((await state(reader)).done.includes('cup'),true);
    assert.equal(await reader.locator('.restart-fold').evaluate(a=>document.activeElement===a),true);
    await reader.locator('.begin-fold').focus();assert.equal(await reader.locator('.restart-fold').isVisible(),false);

    await link(folder,'Revisit the last fold').click();await ready(folder,'Open the main pocket');
    await folder.getByRole('button',{name:'After',exact:true}).click();
    await expectResume('.begin-fold',6);await link(reader,'Start at step 1').click();await ready(reader,'Make an upward triangle');
    const restarted=await state(folder);assert.equal(restarted.where.cup,1);assert(restarted.done.includes('cup'));
    await ready(folder,'Open the main pocket');assert.equal(await folder.locator('#view-label').innerText(),'Result');

    // A suspended window may miss a storage notification. Keep using two real
    // tabs/writes, suppress that event and exercise the foreground/cache hooks.
    await link(reader,'All lessons').click();await expectResume('.intro .primary',1);
    await reader.evaluate(()=>window.addEventListener('storage',e=>e.stopImmediatePropagation(),true));
    await link(folder,'Back').click();await ready(folder,'Fold the back tip away');
    await reader.evaluate(()=>window.dispatchEvent(new Event('focus')));await expectResume('.intro .primary',5);
    await link(folder,'Back').click();await ready(folder,'Lower only the front tip');
    await reader.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    await expectResume('.intro .primary',4);

  } finally {await context.close();}
}

async function handoffTabs(browser,hosted) {
  const context=await browser.newContext();
  const reader=await context.newPage(),folder=await context.newPage();
  const finish=hosted?new URL('/lessons/cup/finish',base).href:file+'#lesson/cup/7';
  const mark=n=>hosted?new URL('/lessons/mark/steps/'+n,base).href:file+'#lesson/mark/'+n;
  const next=reader.getByRole('link',{name:'Next lesson',exact:true});
  const position=reader.locator('#next-model .next-position');
  try {
    await folder.goto(finish);
    await folder.getByRole('button',{name:'Mark complete'}).click();await folder.getByText('Lesson complete',{exact:true}).waitFor();
    await folder.goto(mark(3));await folder.getByRole('heading',{name:'Lift the left wing'}).waitFor();
    await reader.goto(finish);await next.waitFor();await next.focus();
    await folder.getByRole('link',{name:'Next step'}).click();await folder.getByRole('heading',{name:'Lift the right wing'}).waitFor();
    await reader.waitForFunction(href=>document.querySelector('.finish-buttons a.primary')?.href===href,mark(4));
    assert.equal(await position.innerText(),'Step 4 of 6 · Lift the right wing');
    assert.equal(await next.evaluate(a=>document.activeElement===a),true);
    assert.equal(await folder.evaluate(k=>JSON.parse(localStorage.getItem(k)).last,key),'mark');

    // Reproduce WebKit local files that stop receiving storage events after
    // reload. Real Enter must still follow the latest link, with the right cue.
    await reader.reload();await next.waitFor();await next.focus();
    await folder.getByRole('link',{name:'Next step'}).click();await folder.getByRole('heading',{name:'Tuck the left tip inside'}).waitFor();
    await reader.bringToFront();
    await reader.evaluate(()=>document.addEventListener('click',event=>{
      const a=event.target.closest('a'),note=document.getElementById(a.getAttribute('aria-describedby'));
      sessionStorage.setItem('tested-path',JSON.stringify({href:a.href,detail:note.querySelector('.next-position').textContent}));
    },{capture:true,once:true}));
    await next.press('Enter');await reader.getByRole('heading',{name:'Tuck the left tip inside'}).waitFor();
    assert.deepEqual(await reader.evaluate(()=>JSON.parse(sessionStorage.getItem('tested-path'))),{href:mark(5),detail:'Step 5 of 6 · Tuck the left tip inside'});
    assert.equal(await folder.evaluate(k=>JSON.parse(localStorage.getItem(k)).where.mark,key),5);
  } finally {await context.close();}
}

async function firstTouch(browser,hosted) {
  const mark=n=>hosted?new URL('/lessons/mark'+(n?'/steps/'+n:''),base).href:file+'#lesson/mark/'+n;
  const cup=(n)=>hosted?new URL('/lessons/cup/'+(n===7?'finish':'steps/'+n),base).href:file+'#lesson/cup/'+n;
  const cases=[
    {url:mark(0),selector:'.begin-fold',edge:false},
    {url:cup(7),selector:'.finish-buttons a.primary',edge:true},
    {url:hosted?base.href:file+'#home',selector:'.course.mark',edge:true}
  ];
  for(const entry of cases){
    const context=await browser.newContext({hasTouch:true,viewport:{width:375,height:720}});
    try{
      const reader=await context.newPage(),folder=await context.newPage();
      if(entry.url===cup(7)){
        await folder.goto(entry.url);await folder.getByRole('button',{name:'Mark complete'}).click();
        await folder.getByText('Lesson complete',{exact:true}).waitFor();
      }
      await reader.goto(entry.url);await reader.reload();
      const target=reader.locator(entry.selector);await target.waitFor();
      // A new cue on the preceding cup card can move the tapped bookmark row.
      if(entry.selector==='.course.mark')await folder.goto(cup(4));
      await folder.goto(mark(4));await folder.getByRole('heading',{name:'Lift the right wing'}).waitFor();
      await folder.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).where.mark===4,key);
      await reader.bringToFront();await target.scrollIntoViewIfNeeded();
      await reader.evaluate(selector=>{
        const trace=[];
        for(const type of ['pointerdown','pointerup'])window.addEventListener(type,event=>{
          const link=document.querySelector(selector);
          trace.push({type,top:link.getBoundingClientRect().top,hit:link.contains(event.target)});
          sessionStorage.setItem('first-touch',JSON.stringify(trace));
        },{capture:true,once:true});
      },entry.selector);
      const box=await target.boundingBox();
      // Use the physical coordinates seen before touching, never a locator
      // retry that could silently compensate for a button moving mid-gesture.
      await reader.touchscreen.tap(box.x+box.width/2,box.y+(entry.edge?2:box.height/2));
      await reader.waitForURL(mark(4),{timeout:5000});
      await reader.getByRole('heading',{name:'Lift the right wing'}).waitFor();
      const trace=await reader.evaluate(()=>JSON.parse(sessionStorage.getItem('first-touch')));
      assert.deepEqual(trace.map(e=>e.type),['pointerdown','pointerup']);
      assert(trace.every(e=>e.hit),entry.selector+' must keep the original touch');
      assert(Math.abs(trace[1].top-trace[0].top)<=1,entry.selector+' must remain still until release');
      assert.equal(await folder.evaluate(k=>JSON.parse(localStorage.getItem(k)).where.mark,key),4);
    }finally{await context.close();}
  }
}

async function noJS(browser) {
  const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}});
  try {
    await p.goto(base.href);assert.equal(await p.locator('.intro .primary').innerText(),'Start puppy face');
    assert.match(await p.locator('.course.swan').innerText(),/12 steps · 20 cm square/);
    assert.match(await p.locator('.intro .lede').innerText(),/four-step warm-up/);
    await p.locator('.course.cup').click();await p.getByRole('link',{name:'Begin folding'}).click();
    await p.getByRole('heading',{name:'Make an upward triangle'}).waitFor();
    await p.goto(new URL('/lessons/cup/finish',base).href);
    assert.match(await p.locator('#next-model').innerText(),/Corner bookmark · Tuck into a pocket/);
    await p.getByRole('link',{name:'Next lesson',exact:true}).click();await p.getByRole('heading',{name:'Corner bookmark',exact:true}).waitFor();
    await p.goto(file);await p.getByRole('link',{name:'paper cup',exact:true}).click();
    await p.waitForURL(file+'#book-lesson-cup');
  }finally{await p.close();}
}
(async()=>{
 for(const [name,engine] of [['Chrome',chromium],['WebKit',webkit]]){
   const browser=await engine.launch(name==='Chrome'?{executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
   try{await run(browser,true);await run(browser,false);await twoTabs(browser,true);await twoTabs(browser,false);await handoffTabs(browser,true);await handoffTabs(browser,false);await firstTouch(browser,true);await firstTouch(browser,false);await noJS(browser);console.log(name+' passed course choices, preview-safe exact resume, restart, completion, legacy storage, two-tab resume, first-touch stability and script-free routes.');}
   finally{await browser.close();}
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
