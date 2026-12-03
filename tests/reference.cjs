const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,webkit}=require(process.env.ORIGAMI_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..');
const file=pathToFileURL(path.join(root,'dist/Origami/Your first folds.html')).href;
const native=(process.env.ORIGAMI_URL||'http://127.0.0.1:8747').replace(/\/$/,'');
const examples=[
 ['Both cup tips came down','cup',4,'Lower only the front tip'],
 ['The fan opens flat in one spot','fan',5,'Make four ridges'],
 ['The whole side of the house opened','house',8,'Open the left roof pocket'],
 ['The whole swan lifts with the neck','swan',11,'Raise the neck']
];
const href=(hosted,id,n)=>hosted?native+'/lessons/'+id+'/steps/'+n:file+'#lesson/'+id+'/'+n;
async function progress(page){
 // Roc renders the heading before the deferred player records the new step.
 await page.waitForLoadState('load');
 return page.evaluate(()=>JSON.parse(localStorage.getItem('paper-folds.v1')));
}
const gallery=p=>p.locator('.guide-jumps');
async function namedLinks(p,selector){
 const links=p.locator(selector);
 await links.first().waitFor({state:'attached'});
 await p.waitForLoadState('load');
 await p.evaluate(()=>document.fonts.ready);
 for(const link of await links.all()){
  const data=await link.evaluate(a=>({
   label:a.getAttribute('aria-label'), href:a.getAttribute('href'),
   hidden:Array.from(a.children).every(child=>child.getAttribute('aria-hidden')==='true'),
   textNodes:Array.from(a.childNodes).filter(node=>node.nodeType===3&&node.textContent.trim()).length,
   height:a.getBoundingClientRect().height, width:a.getBoundingClientRect().width
  }));
  assert(data.href&&data.label&&data.hidden&&data.textNodes===0);
  assert(data.height>=44&&data.width>=44,data.label+' measures '+data.width+' × '+data.height);
  assert(await p.getByRole('link',{name:data.label,exact:true}).count()>0);
 }
}
async function guideNames(p){
 await namedLinks(p,'.guide-jumps a,.lookup-row,.guide-return a');
 const rows=p.locator('.lookup-row');assert.equal(await rows.count(),17);
 assert.match(await p.locator('.legend-row').filter({hasText:'Hold ring'}).first().innerText(),/keep this part still/);
 for(const row of await rows.all()){
  const title=await row.locator('strong').innerText(),clue=await row.locator('.lookup-clue').innerText();
  const destination=await row.locator('.lookup-step').innerText();
  assert.equal(await row.getAttribute('aria-label'),title+'. '+clue+' '+destination);
 }
}
async function journeys(browser,hosted,width){
 const context=await browser.newContext({viewport:{width,height:720},reducedMotion:'reduce'}),p=await context.newPage();
 try{
  // Create genuine partially folded examples before seeking assistance.
  for(const [,id,n] of examples)await p.goto(href(hosted,id,n-1));
  await p.goto(href(hosted,'dog',2));
  for(let mode=0;mode<2;mode++){
   if(mode){
    await p.getByRole('link',{name:'Next step',exact:true}).click();
    await p.getByRole('link',{name:'Next step',exact:true}).click();
    await p.getByRole('link',{name:'Check finished model'}).click();
    await p.getByRole('button',{name:'Mark complete'}).click();
    await p.getByRole('link',{name:'All lessons',exact:true}).click();
    await p.locator('.course.dog').click();await p.getByRole('link',{name:'Begin folding'}).click();
    await p.getByRole('link',{name:'Next step',exact:true}).click();
   }
   await p.getByRole('heading',{name:'Fold the left ear',exact:true}).waitFor();
   const before=await progress(p);
   assert.equal(before.where.dog,2);assert.equal(before.done.includes('dog'),Boolean(mode));
   for(const [symptom,id,n,heading] of examples){
    if(id==='fan'){
      await p.getByText('Help with this fold',{exact:true}).click();
      await p.getByRole('link',{name:'More quick fixes'}).click();
    }else await p.locator('.guide-link').click();
    if(mode===0&&id==='cup'){
     await guideNames(p);await namedLinks(p,'.guide-link');
     const sizes=await p.locator('.guide-jumps a,.lookup-row').evaluateAll(as=>as.map(a=>a.getBoundingClientRect()));
     assert(sizes.every(r=>r.height>=44&&r.width>=44));
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await gallery(p).getByRole('link',{name:'Quick fixes'}).click();
    await p.getByRole('link',{name:new RegExp(symptom)}).click();
    await p.getByRole('heading',{name:heading,exact:true}).waitFor();
    if(mode===0&&id==='cup')await namedLinks(p,'.guide-link,.player-head .back,.step-nav a');
    assert.deepEqual(await progress(p),before);
    await p.reload();assert.deepEqual(await progress(p),before);
    if(id==='house'){
      await p.getByText('Help with this fold',{exact:true}).click();
      await namedLinks(p,'.more-fixes');
      const more=p.getByRole('link',{name:'More quick fixes'});
      assert((await more.boundingBox()).height>=44);
      await more.click();
    }else await p.getByRole('link',{name:'Quick fixes',exact:true}).click();
    await p.getByRole('heading',{name:'Quick fixes'}).waitFor();
    await p.getByRole('link',{name:'Return to my fold'}).click();
    await p.getByRole('heading',{name:'Fold the left ear'}).waitFor();assert.deepEqual(await progress(p),before);
   }
  }
  await p.locator('.guide-link').click();
  await gallery(p).getByRole('link',{name:'Moves'}).click();
  const link=p.getByRole('link',{name:/^Tuck a tip inside/});await link.focus();await p.keyboard.press('Enter');
  await p.getByRole('heading',{name:'Tuck the left tip inside'}).waitFor();
  await p.getByRole('link',{name:'Return to my fold'}).click();await p.getByRole('heading',{name:'Fold the left ear'}).waitFor();
 }finally{await context.close();}
}
async function revisitSwanFold(browser,hosted){
 const context=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});
 try{
  const p=await context.newPage();
  for(const [n,earlier] of [[11,10],[12,8]]){
   await p.goto(href(hosted,'swan',n));const saved=await progress(p);
   await p.getByText('Help with this fold',{exact:true}).click();
   await p.getByRole('link',{name:new RegExp('^Recheck step '+earlier+' ·')}).click();
   await p.getByText('Step '+earlier+' of 12',{exact:true}).waitFor();assert.deepEqual(await progress(p),saved);
   await p.getByRole('link',{name:'Return to my fold'}).click();
   await p.getByText('Step '+n+' of 12',{exact:true}).waitFor();assert.deepEqual(await progress(p),saved);
  }
 }finally{await context.close();}
}
async function sectionFocus(browser,hosted){
 const ctx=await browser.newContext({hasTouch:true,viewport:{width:320,height:640}}),p=await ctx.newPage();
 try{
  await p.goto(hosted?native+'/guide':file+'#guide');
  const moves=gallery(p).getByRole('link',{name:'Moves'});
  for(let i=0;i<2;i++){
   await p.evaluate(()=>window.scrollTo(0,0));
   await moves.tap();
   await p.waitForFunction(()=>document.activeElement.id==='moves'&&document.getElementById('moves').getBoundingClientRect().top<30);
   assert.equal(await p.locator('#moves').evaluate(h=>getComputedStyle(h).outlineStyle),'none');
  }
  await p.evaluate(()=>window.scrollTo(0,0));
  const symbols=gallery(p).getByRole('link',{name:'Symbols'});
  await symbols.focus();await p.keyboard.press('Enter');
  await p.waitForFunction(()=>document.activeElement.id==='symbols');
  assert.notEqual(await p.locator('#symbols').evaluate(h=>getComputedStyle(h).outlineStyle),'none');
 }finally{await ctx.close();}
}
async function queryLinks(page){
 const cup='/lessons/cup/steps/4',teller='/lessons/teller/steps/1';
 const cases=[
  ['/guide','guide',null],
  ['/guide?from=cup.4','guide',cup],
  ['/guide?from=cup%2E4','guide',cup],
  ['/guide?%66rom=cup.4','guide',cup],
  ['/guide?from=teller.1&from=cup.4','guide',teller],
  ['/guide?from=','guide',null],
  ['/guide?from=&from=cup.4','guide',null],
  ['/guide?from=%ZZ','guide',null],
  [cup+'?ref=fixes','example',null],
  [cup+'?ref=fix%65s','example',null],
  [cup+'?ref=','step',null],
  [cup+'?ref=%ZZ','step',null],
  [cup+'?ref=unknown&ref=fixes','step',null],
  [cup+'?%72ef=fix%65s&%66rom=cup%2E4','example',cup],
 ];
 for(const [target,kind,back] of cases){
  const response=await page.goto(native+target);
  assert.equal(response.status(),200,target);
  assert.equal(await page.locator('html').getAttribute('data-page'),kind,target);
  const link=page.getByRole('link',{name:'Return to my fold',exact:true});
  if(back===null)assert.equal(await link.count(),0,target);
  else assert.equal(await link.getAttribute('href'),back,target);
 }
 await page.goto(native+'/guide?%66rom=cup%2E4');
 const example=page.getByRole('link',{name:/^The whole side of the house opened/});
 assert.equal(await example.getAttribute('href'),'/lessons/house/steps/8?ref=fixes&from=cup.4');
 await example.click();
 await page.getByRole('link',{name:'Return to my fold'}).click();
 await page.getByRole('heading',{name:'Lower only the front tip'}).waitFor();
 assert.equal(page.url(),native+cup);
}
async function withoutJS(browser){
 const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:640}}),p=await ctx.newPage();
 try{
  await queryLinks(p);
  for(const [n,earlier] of [[11,10],[12,8]]){
   await p.goto(href(true,'swan',n));await p.getByText('Help with this fold',{exact:true}).click();
   await p.getByRole('link',{name:new RegExp('^Recheck step '+earlier+' ·')}).click();
   await p.getByRole('link',{name:'Return to my fold'}).click();assert.equal(p.url(),href(true,'swan',n));
  }
  await p.goto(href(true,'dog',2));await p.locator('.guide-link').click();await guideNames(p);
  await p.getByRole('link',{name:/^The whole side of the house opened/}).click();
  await p.getByRole('heading',{name:'Open the left roof pocket'}).waitFor();
  await p.getByRole('link',{name:'Return to my fold'}).click();assert.equal(p.url(),href(true,'dog',2));
  await p.goto(native+'/guide?from=missing.999');
  assert.equal(await p.getByRole('link',{name:'Return to my fold'}).count(),0);
  await p.goto(file+'#book-step-dog-2');await guideNames(p);
  await p.locator('#book-step-dog-2').getByRole('link',{name:'More quick fixes'}).click();
  await p.getByRole('link',{name:/^Both cup tips came down/}).click();
  assert.equal(new URL(p.url()).hash,'#book-step-cup-4');
  await p.goBack();assert.equal(new URL(p.url()).hash,'#book-fixes');
  await p.goBack();assert.equal(new URL(p.url()).hash,'#book-step-dog-2');
 }finally{await ctx.close();}
}
(async()=>{
 for(const [name,engine,options] of [['chromium',chromium,{executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}],['webkit',webkit,{}]]){
  const b=await engine.launch(options);
  try{
   for(const hosted of [true,false]){await journeys(b,hosted,hosted?320:375);await revisitSwanFold(b,hosted);}
   await withoutJS(b);await sectionFocus(b,true);await sectionFocus(b,false);
   console.log(name+' passed four repairs in both editions from active and completed-model refolds, keyboard movement lookup, encoded guide and example links, canonical no-JS return and offline anchor history.');
  }finally{await b.close();}
 }
})().catch(err=>{console.error(err);process.exit(1)});
