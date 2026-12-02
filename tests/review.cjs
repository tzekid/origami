const { chromium,webkit }=require(process.env.ORIGAMI_PLAYWRIGHT||'playwright');
const fs=require('fs'),path=require('path'), {pathToFileURL}=require('url'), assert=require('node:assert/strict');
const hosted=process.argv.includes('--hosted');
const root=path.resolve(__dirname,'..'),out=process.env.ORIGAMI_OUTPUT||path.join(root,'dist','Origami'),artifact=path.join(out,'Your first folds.html'),url=hosted?((process.env.ORIGAMI_URL||'http://127.0.0.1:8747').replace(/\/$/,'')+'/'):pathToFileURL(artifact).href;
const axe=process.env.ORIGAMI_AXE||require.resolve('axe-core/axe.min.js');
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
 for(const [id,title,count] of [['dog','Puppy face',4],['cup','Paper cup',6],['mark','Corner bookmark',6]]){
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
    await shot(page,name+'-phone-player');await page.getByText('Inspect the layers in 3D',{exact:true}).click();
    await page.locator('#camera').selectOption('side');const before=await page.locator('#depth-drawing').innerHTML();await page.locator('#fold-depth').fill('77');assert.notEqual(await page.locator('#depth-drawing').innerHTML(),before);
    await audit('cup 3D');await shot(page,name+'-depth');
   }
   if(n===5 && id==='mark'){await shot(page,name+'-bookmark');await audit('tuck');}
   await page.getByRole('link',{name:n===count?'Check finished model':'Next step',exact:true}).click();
  }
  await page.getByRole('button',{name:'Mark complete'}).click();await page.getByText('Lesson complete',{exact:true}).waitFor();
  await page.getByRole('link',{name:'All lessons',exact:true}).click();
 }
 await page.reload();await page.getByText('3 of 3 complete',{exact:true}).waitFor();
 await page.setViewportSize({width:320,height:568});await page.goto(url+(hosted?'lessons/cup/steps/4':'#lesson/cup/4'));await audit('small screen');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Mid-fold',exact:true}).click();await page.getByText('Mid-fold',{exact:true}).first().waitFor();
 await page.getByRole('button',{name:'After',exact:true}).click();await page.getByText('Result',{exact:true}).waitFor();
 if(name==='chromium'){
  await page.setViewportSize({width:1280,height:850});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(url+(hosted?'lessons/cup/steps/4':'#lesson/cup/4'));await shot(page,'desktop-player');
  const pdf=await context.newPage();await pdf.goto('file://'+path.join(__dirname,'../build/booklet.html'));await pdf.evaluate(()=>document.fonts.ready);await pdf.pdf({path:path.join(out,'Fold-along booklet.pdf'),printBackground:true,preferCSSPageSize:true});await pdf.close();
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});const plain=await nojs.newPage();await plain.goto(url);if(hosted){
   await plain.getByRole('link',{name:/Start Puppy face/i}).click();
   await plain.getByRole('link',{name:'Begin folding'}).click();
   assert.equal(await plain.locator('h1').innerText(),'Make a downward triangle');
   assert(await plain.locator('.still-after img').isVisible());
   for(let n=1;n<4;n++)await plain.getByRole('link',{name:'Next step',exact:true}).click();
   await plain.getByRole('link',{name:'Check finished model'}).click();
   await plain.getByRole('link',{name:'Next lesson'}).click();
   assert.equal(await plain.locator('h1').innerText(),'Paper cup');
 }else assert.equal(await plain.locator('.static-book article').count(),16);await nojs.close();
 console.log(name,JSON.stringify({errors,issues}));assert.equal(errors.length,0);assert.equal(issues.length,0);
 }finally{await browser.close();}
}
(async()=>{for(const [eng,name] of [[chromium,'chromium'],[webkit,'webkit']])await run(eng,name);})().catch(e=>{console.error(e);process.exit(1)});
