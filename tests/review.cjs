const { chromium,webkit }=require(process.env.ORIGAMI_PLAYWRIGHT||'playwright');
const fs=require('fs'),path=require('path'), {pathToFileURL}=require('url'), assert=require('node:assert/strict');
const hosted=process.argv.includes('--hosted');
const root=path.resolve(__dirname,'..'),out=process.env.ORIGAMI_OUTPUT||path.join(root,'dist','Origami'),artifact=path.join(out,'Your first folds.html'),url=hosted?((process.env.ORIGAMI_URL||'http://127.0.0.1:8747').replace(/\/$/,'')+'/'):pathToFileURL(artifact).href;
const axe=process.env.ORIGAMI_AXE||require.resolve('axe-core/axe.min.js');
const itinerary=[['dog','Puppy face',4],['cup','Paper cup',6],['mark','Corner bookmark',6],['fan','Pleated hand fan',6],['teller','Fortune teller',15],['house','Flat house',10],['swan','Kite-base swan',12],['box','Masu box',12]];
async function shot(page,name){await page.screenshot({path:path.join(__dirname,(hosted?'roc-':'')+name+'.png'),animations:'disabled'});}
async function run(engine,name){
 const browser=await engine.launch(name==='chromium'?{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}: {headless:true});
 const context=await browser.newContext({viewport:{width:1280,height:850}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
 await page.goto('file://'+artifact);await page.getByRole('heading',{name:'Your first folds'}).waitFor();
 await page.getByRole('link',{name:'Start puppy face'}).click();await page.getByRole('link',{name:'Begin folding'}).click();await page.getByRole('heading',{name:'Make a downward triangle'}).waitFor();
 if(!hosted)await page.evaluate(()=>localStorage.removeItem('paper-folds.v1'));
 await page.goto(url);await page.evaluate(()=>document.fonts.ready);await shot(page,name+'-home');
 const issues=[];
 async function audit(label){await page.addScriptTag({path:axe});const result=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));for(const v of result.violations)issues.push({label,id:v.id,targets:v.nodes.map(n=>n.target)});}
 await audit('home');await page.getByRole('link',{name:'Paper guide'}).click();await page.getByRole('heading',{name:'Paper guide',exact:true}).waitFor();await audit('guide');await page.getByRole('link',{name:'Choose a lesson'}).click();
 await page.setViewportSize({width:390,height:780});await shot(page,name+'-phone-home');
 for(const [id,title,count] of itinerary){
  await page.locator('.course.'+id).click();
  await page.getByRole('heading',{name:title,exact:true}).waitFor();await page.getByRole('link',{name:'Begin folding'}).click();
  for(let n=1;n<=count;n++){
   await page.getByText('Step '+n+' of '+count,{exact:true}).waitFor();
   await page.getByRole('button',{name:'After',exact:true}).click();await page.getByText('Result',{exact:true}).waitFor();
   await page.getByRole('button',{name:'Before',exact:true}).click();
   await page.getByText('Help with this fold',{exact:true}).click();assert(await page.locator('.help[open] p').first().isVisible());
   if(n===2){
    await page.getByRole('link',{name:'All lessons'}).click();await page.reload();await page.getByRole('link',{name:'Resume '+title.toLowerCase(),exact:true}).click();await page.getByText('Step 2 of '+count,{exact:true}).waitFor();
   }
   if(n===3 && id==='dog'){
    await page.getByRole('button',{name:'Play fold',exact:true}).click();await page.getByRole('button',{name:'Pause',exact:true}).click();await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Replay',exact:true}).waitFor();await page.getByRole('button',{name:'Replay',exact:true}).click();await page.getByRole('button',{name:'After',exact:true}).click();
    await page.getByText('Steps',{exact:true}).click();await page.getByRole('link',{name:'2. Fold the left ear'}).click();await page.getByRole('link',{name:'Next step'}).click();
   }
   if(n===4 && id==='cup'){
    await shot(page,name+'-phone-player');await page.getByRole('button',{name:'Guided 3D'}).click();
    await page.locator('[data-study-camera="1"]').click();
    await page.getByText('Adjust the fold',{exact:true}).click();
    const before=await page.locator('[data-study-art]').innerHTML();
    await page.locator('#fold-depth').fill('77');assert.notEqual(await page.locator('[data-study-art]').innerHTML(),before);
    await audit('cup 3D');await shot(page,name+'-depth');
    await page.getByRole('button',{name:'Diagram',exact:true}).click();
   }
   if((id==='fan'&&n===5)||(id==='teller'&&n===15)){
     await audit(id);await page.getByRole('button',{name:'Play fold',exact:true}).click();
     await page.getByRole('button',{name:'Replay',exact:true}).waitFor();await shot(page,name+'-'+id);
   }
   if(id==='house'&&(n===8||n===9)){
     const open=page.getByRole('button',{name:'Open pocket',exact:true});await open.click();
     assert.equal(await open.getAttribute('aria-pressed'),'true');
     assert.equal(await page.locator('#play').count(),0);
     await page.locator('#diagram-caption').getByText(/Angled schematic/).waitFor();
     await page.getByRole('button',{name:'After',exact:true}).click();
     await open.click();await page.getByRole('button',{name:'Before',exact:true}).click();
   }
   if(id==='box'){
     assert.equal(await page.locator('#play').count(),0);
     const middle=page.locator('button[data-view=".5"]');
     if([8,9,11,12].includes(n)){
       await middle.click();assert.equal(await middle.getAttribute('aria-pressed'),'true');
       assert.equal(await page.locator('#view-label').innerText(),await middle.innerText());
       await audit('box middle '+n);
     }else assert.equal(await middle.count(),0);
   }
   if(id==='swan' && (n===8 || n===11 || n===12)){
     const closeup=page.locator('.swan-closeup'),summary=closeup.locator('summary');
     const saved=await page.evaluate(()=>localStorage.getItem('paper-folds.v1'));
     await summary.focus();await page.keyboard.press('Enter');
     assert(await closeup.locator('figure').isVisible());
     if(n!==11)assert.equal(await closeup.locator('svg text').allTextContents().then(labels=>labels.join(' ')),'Before After');
     else assert.match(await closeup.locator('figcaption').innerText(),/body|neck/i);
     assert((await summary.boundingBox()).height>=44);
     // A visible disclosure can still sit underneath the fixed phone footer.
     await page.waitForFunction(()=>{
       const detail=document.querySelector('.swan-closeup').getBoundingClientRect();
       const nav=document.querySelector('.step-nav').getBoundingClientRect();
       return detail.top>=-1 && detail.bottom<=nav.top+1;
     });
     await audit('swan detail '+n);
     await summary.press('Enter');assert(!await closeup.locator('figure').isVisible());
     assert.equal(await page.evaluate(()=>localStorage.getItem('paper-folds.v1')),saved);
   }
   if(n===5 && id==='mark'){
     await page.evaluate(()=>window.scrollTo(0,0));
     const inset=await page.locator('.inline-pocket').boundingBox(), nav=await page.locator('.step-nav').boundingBox();
     assert(inset.y+inset.height<=nav.y,'The full pocket illustration fits above the phone navigation');await shot(page,name+'-bookmark');await audit('tuck');}
   await page.getByRole('link',{name:n===count?'Check finished model':'Next step',exact:true}).click();
  }
  if(id==='teller'){
    await page.getByRole('button',{name:'Explore in 3D'}).click();
    await page.getByRole('button',{name:'Under a flap'}).click();
    await audit('fortune teller pocket viewer');
    await page.getByRole('button',{name:'Done'}).click();
  }
  await page.getByRole('button',{name:'Mark complete'}).click();await page.getByText('Lesson complete',{exact:true}).waitFor();
  await page.getByRole('link',{name:'All lessons',exact:true}).click();
 }
 await page.reload();await page.getByText('8 of 8 complete',{exact:true}).waitFor();
 await page.locator('.course.mark').click();await page.getByRole('link',{name:'Begin folding'}).waitFor();
 await page.setViewportSize({width:1280,height:850});
 await page.goto(url);
 for(const [id,title,count] of itinerary){
   await page.locator('.course.'+id).click();await page.getByRole('link',{name:'Begin folding'}).click();
   for(let n=1;n<count;n++)await page.getByRole('link',{name:'Next step',exact:true}).click();
   await page.getByRole('link',{name:'Check finished model'}).click();await page.getByText('Lesson complete',{exact:true}).waitFor();
   await page.getByRole('link',{name:'All lessons',exact:true}).click();
 }

 // Revisiting a finished model keeps the completion mark and the active fold.
 await page.locator('.course.cup').click();
 await page.getByRole('link',{name:'Begin folding'}).click();
 await page.getByRole('link',{name:'Next step'}).click();
 await page.getByRole('link',{name:'All lessons'}).click();await page.reload();
 await page.getByText('8 of 8 complete',{exact:true}).waitFor();
 const replay=page.getByRole('link',{name:'Resume paper cup',exact:true});
 assert.equal(await replay.getAttribute('href'),await page.locator('.course.cup').getAttribute('href'));
 await replay.click();await page.getByText('Step 2 of 6',{exact:true}).waitFor();
 await page.setViewportSize({width:320,height:568});await page.goto(url+(hosted?'lessons/cup/steps/4':'#lesson/cup/4'));await audit('small screen');
 await page.waitForLoadState('load');await page.evaluate(()=>document.fonts.ready);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Mid-fold',exact:true}).click();await page.getByText('Mid-fold',{exact:true}).first().waitFor();
 await page.getByRole('button',{name:'After',exact:true}).click();await page.getByText('Result',{exact:true}).waitFor();
 for(const [id,n] of [['fan',5],['teller',15]]){
   await page.goto(url+(hosted?'lessons/'+id+'/steps/'+n:'#lesson/'+id+'/'+n));
   const caption=page.locator('#diagram-caption');assert(await caption.isVisible());assert(await caption.evaluate(c=>parseFloat(getComputedStyle(c).fontSize)>=13));
   const start=await page.locator('#drawing').innerHTML();await page.getByRole('button',{name:'Mid-fold',exact:true}).click();
   const halfway=await page.locator('#drawing').innerHTML();assert.notEqual(halfway,start);
   await page.getByRole('button',{name:'After',exact:true}).click();assert.notEqual(await page.locator('#drawing').innerHTML(),halfway);
 }
 for(const n of [8,9]){
   await page.goto(url+(hosted?'lessons/house/steps/'+n:'#lesson/house/'+n));
   for(const name of ['Open pocket','After','Before']){
     const button=page.getByRole('button',{name,exact:true});
     await button.focus();await page.keyboard.press('Enter');
     assert.equal(await button.getAttribute('aria-pressed'),'true');
   }
 }
 if(name==='chromium'){
  await page.setViewportSize({width:1280,height:850});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(url+(hosted?'lessons/cup/steps/4':'#lesson/cup/4'));await shot(page,'desktop-player');
  const pdf=await context.newPage();await pdf.goto('file://'+path.join(__dirname,'../build/booklet.html'));await pdf.evaluate(()=>document.fonts.ready);await pdf.pdf({path:path.join(out,'Fold-along booklet.pdf'),printBackground:true,preferCSSPageSize:true});await pdf.close();
 }

 await page.setViewportSize({width:320,height:640});
 await page.goto(url+(hosted?'lessons/teller/steps/1':'#lesson/teller/1'));
 const menu=page.locator('.step-menu');
 await menu.locator('summary').click();
 const list=menu.locator('.step-items');
 assert.equal(await list.locator('a').count(),16);
 assert(await list.evaluate(e=>e.scrollHeight>e.clientHeight && e.getBoundingClientRect().bottom<=innerHeight));
 const last=list.locator('a').last();await last.focus();assert(await list.evaluate(e=>e.scrollTop>0));
 await page.keyboard.press('Escape');
 assert.equal(await menu.getAttribute('open'),null);
 assert(await menu.locator('summary').evaluate(e=>e===document.activeElement));
 await menu.locator('summary').click();await list.locator('a').last().click();
 await page.getByText('Step 15 of 15',{exact:true}).waitFor();
 await page.waitForLoadState('load');await page.evaluate(()=>document.fonts.ready);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const nojs=await browser.newContext({javaScriptEnabled:false});const plain=await nojs.newPage();await plain.goto(url);if(hosted){
   await plain.getByRole('link',{name:/Start Puppy face/i}).click();
   for(const [id,title,count] of itinerary){
     assert.equal(await plain.locator('h1').innerText(),title);
     await plain.getByRole('link',{name:'Begin folding'}).click();
     for(let n=1;n<=count;n++){
       await plain.getByText('Step '+n+' of '+count,{exact:true}).waitFor();
       const pictures=plain.locator('.drawing img,.still-after img');
       const visibleFrames=await pictures.evaluateAll(async images=>{
         await Promise.all(images.map(image=>image.decode()));
         return images.filter(image=>image.complete && image.naturalWidth>0).length;
       });
       assert(visibleFrames>=2,title+' step '+n+' needs a readable start and result');
       if(n<count)await plain.getByRole('link',{name:'Next step',exact:true}).click();
     }
     await plain.getByRole('link',{name:'Check finished model'}).click();
     await plain.getByRole('link',{name:id===itinerary.at(-1)[0]?'Back to lessons':'Next lesson',exact:true}).click();
   }
 }else assert.equal(await plain.locator('.static-book article').count(),71);await nojs.close();
 console.log(name,JSON.stringify({errors,issues}));assert.equal(errors.length,0);assert.equal(issues.length,0);
 }finally{await browser.close();}
}
(async()=>{for(const [eng,name] of [[chromium,'chromium'],[webkit,'webkit']])await run(eng,name);})().catch(e=>{console.error(e);process.exit(1)});
