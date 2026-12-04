const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const {chromium}=require(process.env.ORIGAMI_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),dir=process.env.ORIGAMI_SOURCE||path.join(root,'course'),url=process.env.ORIGAMI_URL||'http://127.0.0.1:8747';
const ctx=vm.createContext({});vm.runInContext(['lessons.js','swan-lesson.js','box-lesson.js','fan.js','teller.js','house.js','paper.js','swan.js','box.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n'),ctx);
const {lessons,diagram}=vm.runInContext('({lessons,diagram})',ctx);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
 const context=await b.newContext({javaScriptEnabled:false}),p=await context.newPage();
 for(const m of lessons){
  await p.goto(url+'/lessons/'+m.id);assert.equal(await p.locator('h1').innerText(),m.title);
  for(const [i,s] of m.steps.entries()){
    await p.goto(url+'/lessons/'+m.id+'/steps/'+(i+1));
    assert.equal(await p.locator('h1').innerText(),s.name);
    assert.equal(await p.locator('.action').innerText(),s.action);
    assert.equal(await p.locator('.checkpoint p').innerText(),s.check);
    assert.equal(await p.locator('.help p').first().textContent(),s.fix);
    const middle=s.squash?'open':s.middleLabel?'middle':null;
    if(middle){
      const stills=p.locator('.drawing img,.still-after img');
      assert.deepEqual(await stills.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src').split('-').at(-1))),['before.svg',middle+'.svg','after.svg']);
      assert((await p.locator('.still-after').first().innerText()).includes(s.captions[1]));
    }
    for(const [suffix,phase] of (middle?[['before',0],[middle,.5],['after',1]]:[['before',0],['after',1]])){
      const r=await p.request.get(url+'/assets/'+m.id+'-'+(i+1)+'-'+suffix+'.svg');
      assert.equal(await r.text(),diagram(m,i,phase,{arrows:phase===0}));
    }
  }
  await p.goto(url+'/lessons/'+m.id+'/finish');assert((await p.locator('main').innerText()).includes(m.proof));
 }
 for(const target of ['/lessons/bird','/lessons/dog/steps/0','/lessons/cup/steps/99','/lessons/mark/steps/foo']){
   assert.equal((await p.goto(url+target)).status(),404);await p.getByRole('link',{name:'All lessons'}).click();assert.equal(await p.locator('h1').innerText(),'Your first folds');
 }
 const rejected=await p.request.post(url+'/lessons/cup');assert.equal(rejected.status(),405);assert.match(rejected.headers().allow,/GET/);
 await p.goto(url+'/connect');assert.equal(await p.locator('h1').innerText(),'Open on your phone');
 await p.locator('svg').screenshot({path:path.join(__dirname,'qr.png')});const phone=await p.locator('p a').first().getAttribute('href');assert.equal(new URL(phone).port,new URL(url).port);
 const doc=await p.request.get(url+'/assets/booklet.pdf');assert.equal(doc.headers()['content-type'],'application/pdf');assert.equal((await doc.body()).subarray(0,4).toString(),'%PDF');
 const c=await b.newContext(),pg=await c.newPage();await pg.goto(url+'/lessons/cup/steps/3');
 await pg.keyboard.press('Tab');assert.equal(await pg.evaluate(()=>document.activeElement.textContent),'Skip to lesson content');
 await pg.keyboard.press('Enter');assert.equal(await pg.evaluate(()=>document.activeElement.tagName),'H1');
 await pg.getByRole('link',{name:'Next step'}).focus();await pg.keyboard.press('Enter');await pg.waitForURL('**/steps/4');assert.equal(await pg.evaluate(()=>document.activeElement.tagName),'H1');
 await pg.getByRole('button',{name:'Guided 3D'}).click();await pg.getByText('Adjust the fold',{exact:true}).click();const slider=pg.getByRole('slider');await slider.focus();await pg.keyboard.press('ArrowRight');assert.match(await slider.getAttribute('aria-valuetext'),/rear tip/i);
 await pg.goBack();assert.equal(await pg.locator('h1').innerText(),'Meet the other end');
 // A returning five-model learner should see the newly released lesson first.
 const upgrade=await b.newContext();
 await upgrade.addInitScript(()=>{
   if(!localStorage.getItem('paper-folds.v1'))localStorage.setItem('paper-folds.v1',JSON.stringify({
     done:['dog','cup','mark','fan','teller'],where:{dog:5,cup:7,mark:7,fan:7,teller:16},last:'teller'
   }));
 });
 const returning=await upgrade.newPage();await returning.goto(url);
 await returning.getByText('5 of 8 complete',{exact:true}).waitFor();
 assert.equal(new URL(await returning.locator('.intro .primary').getAttribute('href'),url).pathname,'/lessons/house');
 await returning.locator('.intro .primary').click();await returning.getByRole('link',{name:'Begin folding'}).click();
 assert.equal(new URL(returning.url()).pathname,'/lessons/house/steps/1');
 // The original six finished models keep their marks and order after upgrading.
 await returning.evaluate(()=>localStorage.setItem('paper-folds.v1',JSON.stringify({
  done:['dog','cup','mark','fan','teller','house'],where:{dog:5,cup:7,mark:7,fan:7,teller:16,house:11},last:'house'
 })));
 await returning.goto(url);await returning.getByText('6 of 8 complete',{exact:true}).waitFor();
 assert.equal(new URL(await returning.locator('.intro .primary').getAttribute('href'),url).pathname,'/lessons/swan');
 await returning.locator('.intro .primary').click();await returning.getByRole('link',{name:'Begin folding'}).click();
 assert.equal(await returning.evaluate(()=>JSON.parse(localStorage.getItem('paper-folds.v1')).done.length),6);
 // A re-fold that was already in progress takes precedence over a new model.
 await returning.evaluate(()=>{
  const key='paper-folds.v1',saved=JSON.parse(localStorage.getItem(key));
  saved.where.house=8;saved.last='house';delete saved.where.swan;
  localStorage.setItem(key,JSON.stringify(saved));
 });
 await returning.goto(url);await returning.getByRole('link',{name:'Resume flat house'}).click();
 assert.equal(returning.url(),url+'/lessons/house/steps/8');
 // A complete seven-model history should promote the new box without a reset.
 await returning.evaluate(()=>{
   localStorage.setItem('paper-folds.v1',JSON.stringify({done:['dog','cup','mark','fan','teller','house','swan'],where:{dog:5,cup:7,mark:7,fan:7,teller:16,house:11,swan:13},last:'swan'}));
 });
 await returning.goto(url);await returning.getByText('7 of 8 complete',{exact:true}).waitFor();
 await returning.getByRole('link',{name:'Start masu box',exact:true}).click();
 await returning.getByRole('link',{name:'Begin folding'}).click();await returning.getByRole('heading',{name:'Find the center'}).waitFor();
 await returning.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1')).where.box===1);
 assert.equal(await returning.evaluate(()=>JSON.parse(localStorage.getItem('paper-folds.v1')).done.length),7);
 await upgrade.close();
 const blocked=await b.newContext();await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled','SecurityError')}}));
 const privatePage=await blocked.newPage();await privatePage.goto(url+'/lessons/cup/steps/3');await privatePage.getByRole('link',{name:'Next step'}).click();assert.equal(await privatePage.locator('h1').innerText(),'Lower only the front tip');
 console.log('Passed: 71 native pre-JS steps, before/after SVG parity, eight completion proofs, 404/405, QR and booklet endpoints, keyboard focus, 3D keyboard cues, browser Back and unavailable storage.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
