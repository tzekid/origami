const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium,webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const file = pathToFileURL(path.resolve(process.env.ORIGAMI_OUTPUT || path.join(__dirname,'../dist/Origami'),'Your first folds.html')).href;
const label = 'Compare turning over and rotating';
const step = (hosted,id,n)=>hosted?new URL(`/lessons/${id}/steps/${n}`,base).href:`${file}#lesson/${id}/${n}`;
const state = p=>p.evaluate(()=>localStorage.getItem('paper-folds.v1'));
async function predict(p){
  // The standalone hash changes before its renderer replaces the previous
  // guide. Wait for the new section to receive focus before opening its key.
  if(p.url().includes('#guide/turns/'))await p.waitForFunction(()=>document.activeElement?.id==='turns');
  const comparison=p.locator('.turn-guide');
  assert.equal(await comparison.locator('.turn-pair svg').count(),4);
  assert.match(await comparison.innerText(),/tail pointing to your right/);
  assert.match(await comparison.innerText(),/quarter turn clockwise/);
  const key=comparison.locator('details'),answer=key.locator('p');
  assert.equal(await answer.isVisible(),false);
  await key.locator('summary').focus();await p.keyboard.press('Enter');
  assert(await answer.isVisible());assert.match(await answer.innerText(),/beak is still on top.*toward you/);
  await key.locator('summary').click();assert.equal(await answer.isVisible(),false);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}
async function check(browser,hosted,js){
  const ctx=await browser.newContext({javaScriptEnabled:js,viewport:{width:320,height:640},reducedMotion:'reduce'});
  try{
    const p=await ctx.newPage();
    for(const n of [4,9]){
      const source=step(hosted,'swan',n);
      if(!hosted&&!js){
        const article='#book-step-swan-'+n;await p.goto(file+article);
        await p.locator(article).getByRole('link',{name:label}).click();await p.waitForURL(file+'#book-turn-from-'+n);
        await predict(p);await p.getByRole('link',{name:'Return to swan step '+n,exact:true}).click();await p.waitForURL(file+article);
        continue;
      }
      await p.goto(source);if(js)await p.waitForFunction(n=>JSON.parse(localStorage.getItem('paper-folds.v1')).where.swan===n,n);
      const before=await state(p);
      if(n===4 && js){
        await p.getByRole('button',{name:'Mid-fold',exact:true}).click();
        const width=await p.locator('#drawing svg polygon').evaluateAll(faces=>{
          const xs=faces.flatMap(face=>[...face.points].map(point=>point.x));return Math.max(...xs)-Math.min(...xs);
        });
        assert(width>30 && width<70,'the halfway kite should be tilted with a visible width');
        assert.match(await p.locator('#diagram-caption').innerText(),/Hold the flaps together.*nearest you/);
      }
      const entry=p.getByRole('link',{name:label,exact:true});assert((await entry.boundingBox()).height>=44);
      await entry.focus();await p.keyboard.press('Enter');
      await p.waitForURL(hosted?new URL(`/guide?from=swan.${n}#turns`,base).href:`${file}#guide/turns/swan.${n}`);
      await p.getByRole('heading',{name:'Turn over or rotate?',exact:true}).waitFor();await predict(p);assert.equal(await state(p),before);
      if(js&&n===4){await p.addScriptTag({path:process.env.ORIGAMI_AXE || require.resolve('axe-core/axe.min.js')});
        const problems=await p.evaluate(async()=>(await axe.run('.turn-guide',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>v.id));assert.deepEqual(problems,[]);}
      await p.reload();await p.getByRole('link',{name:'Return to my fold',exact:true}).click();await p.waitForURL(source);assert.equal(await state(p),before);
    }
    if(!hosted&&!js)return;
    await p.goto(step(hosted,'cup',4));const saved=await state(p);await p.locator('.guide-link').click();
    await p.locator('.guide-jumps').getByRole('link',{name:'Moves',exact:true}).click();await p.getByRole('link',{name:label,exact:true}).click();
    await predict(p);await p.getByRole('link',{name:'Return to my fold',exact:true}).click();await p.waitForURL(step(hosted,'cup',4));assert.equal(await state(p),saved);
    const example=hosted?new URL('/lessons/swan/steps/4?ref=moves&from=cup.4',base).href:file+'#example/moves/swan/4/cup.4';
    await p.goto(example);assert.equal(await p.getByRole('link',{name:label,exact:true}).count(),0);
    await p.getByRole('link',{name:'Return to my fold',exact:true}).click();await p.waitForURL(step(hosted,'cup',4));assert.equal(await state(p),saved);
  }finally{await ctx.close();}
}
(async()=>{for(const [name,engine] of [['Chrome',chromium],['WebKit',webkit]]){
  const b=await engine.launch(name==='Chrome'?{executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
  try{for(const hosted of [true,false])for(const js of [true,false])await check(b,hosted,js);console.log(name+' passed swan comparisons, halfway width, hidden prediction, unrelated fold and script-free returns.');}finally{await b.close();}
}})().catch(error=>{console.error(error);process.exitCode=1;});
