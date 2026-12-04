const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium,webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const file = pathToFileURL(path.resolve(process.env.ORIGAMI_OUTPUT || path.join(__dirname,'../dist/Origami'),'Your first folds.html')).href;
const cases = [
  {id:'cup',source:5,target:4,sourceName:'Fold the back tip away',targetName:'Lower only the front tip',words:[/both tips stand up/,/stacked on the front/,/Rub them apart/,/Fold only the tip facing you/,/rear tip upright/,/only that tip/,/each outside face/],sourcePage:4,targetPage:3},
  {id:'teller',source:15,target:14,sourceName:'Fit your four fingertips',targetName:'Find the square pocket flaps',words:[/folded square flat/,/four triangles face you, turn the whole model over/,/four square flaps with loose inner corners/,/finger slips, keep that face up/],sourcePage:8,targetPage:7}
];
const stepURL=(hosted,id,n)=>hosted?new URL('/lessons/'+id+'/steps/'+n,base).href:file+'#lesson/'+id+'/'+n;

async function check(browser,hosted,js){
  const context=await browser.newContext({javaScriptEnabled:js,viewport:{width:320,height:640},reducedMotion:'reduce'});
  try{
    // Observe writes before the hosted/deferred or standalone player starts.
    // Comparing the final snapshot alone would miss a redundant repair write.
    if(js)await context.addInitScript(()=>{
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(name,value){
        if(name==='paper-folds.v1' && (document.documentElement?.dataset.page==='example'||location.hash.startsWith('#example/'))){
          set.call(sessionStorage,'test-repair-write','yes');
        }
        return set.call(this,name,value);
      };
    });
    const p=await context.newPage();
    const state=()=>p.evaluate(()=>localStorage.getItem('paper-folds.v1'));
    if(js){
      await p.goto(hosted?new URL('/lessons/dog/finish',base).href:file+'#lesson/dog/5');
      await p.getByRole('button',{name:'Mark complete'}).click();await p.getByText('Lesson complete',{exact:true}).waitFor();
    }
    for(const c of cases){
      const source=stepURL(hosted,c.id,c.source),example=hosted?
        new URL('/lessons/'+c.id+'/steps/'+c.target+'?ref=fixes&from='+c.id+'.'+c.source,base).href:
        file+'#example/fixes/'+c.id+'/'+c.target+'/'+c.id+'.'+c.source;
      await p.goto(source);await p.getByRole('heading',{name:c.sourceName,exact:true}).waitFor();
      if(js)await p.waitForFunction(({id,n})=>JSON.parse(localStorage.getItem('paper-folds.v1'))?.where[id]===n,{id:c.id,n:c.source});
      const saved=await state();
      await p.getByText('Help with this fold',{exact:true}).click();
      const help=p.locator('details.help');
      for(const words of c.words)assert.match(await help.innerText(),words);
      const earlier=help.getByRole('link',{name:'Recheck step '+c.target+' · '+c.targetName,exact:true});
      assert.equal(await earlier.evaluate(a=>a.href),example);assert((await earlier.boundingBox()).height>=44);
      await earlier.focus();await p.keyboard.press('Enter');await p.waitForURL(example);
      await p.getByRole('heading',{name:c.targetName,exact:true}).waitFor();
      if(js){await p.getByRole('button',{name:'After',exact:true}).click();assert.equal(await state(),saved);}
      await p.reload();assert.equal(await state(),saved);
      if(js)assert.equal(await p.evaluate(()=>sessionStorage.getItem('test-repair-write')),null);
      const back=p.getByRole('link',{name:'Return to my fold',exact:true});
      assert.equal(await back.evaluate(a=>a.href),source);await back.click();await p.waitForURL(source);
      await p.getByRole('heading',{name:c.sourceName,exact:true}).waitFor();assert.equal(await state(),saved);
    }
  }finally{await context.close();}
}
async function plainReadingAndPrint(browser){
  const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:640}});
  try{for(const c of cases){
    const source='#book-step-'+c.id+'-'+c.source,target='#book-step-'+c.id+'-'+c.target;
    await p.goto(file+source);const original=p.locator(source),earlier=p.locator(target);
    await original.getByRole('link',{name:'Recheck step '+c.target+' · '+c.targetName,exact:true}).click();await p.waitForURL(file+target);
    await earlier.getByRole('link',{name:'Continue to step '+c.source+' · '+c.sourceName,exact:true}).click();await p.waitForURL(file+source);
    const packet=new URL('/lessons/'+c.id+'/print?via=prep',base).href;
    await p.goto(packet);await original.getByRole('link',{name:'Recheck step '+c.target+' on page '+c.targetPage,exact:true}).click();await p.waitForURL(packet+target);
    await earlier.getByRole('link',{name:'Continue to step '+c.source+' on page '+c.sourcePage,exact:true}).click();await p.waitForURL(packet+source);
  }}finally{await p.close();}
}
(async()=>{
 for(const [name,engine] of [['Chrome',chromium],['WebKit',webkit]]){
   const b=await engine.launch(name==='Chrome'?{executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
   try{await check(b,true,true);await check(b,true,false);await check(b,false,true);await plainReadingAndPrint(b);console.log(name+' passed cup and teller symptom repairs, exact read-only return and both static/print anchors.');}
   finally{await b.close();}
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
