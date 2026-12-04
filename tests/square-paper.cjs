const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium,webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const file = pathToFileURL(path.resolve(process.env.ORIGAMI_OUTPUT || path.join(__dirname,'../dist/Origami'),'Your first folds.html')).href;
const label = 'Make a square from printer paper';
const title = 'Make a square from A4 or US Letter paper';

// Read the actual points of the moving edge, diagonal hinge and exposed strip.
// A fold across that hinge must put every point of the top edge on the right.
async function geometry(p){
  const drawings=await p.locator('.square-paper-picture svg').evaluateAll(svgs=>{
    const first=svgs[0],rect=first.querySelector('rect');
    const point=c=>[+c.getAttribute('cx'),+c.getAttribute('cy')];
    return {
      width:+rect.getAttribute('width'),height:+rect.getAttribute('height'),
      dots:[...first.querySelectorAll('circle')].map(point),
      hinge:first.querySelector('[stroke-dasharray]').getAttribute('d').match(/-?[\d.]+/g).map(Number),
      folds:[...svgs[1].querySelectorAll('[data-sheet]')].map(group=>({name:group.dataset.sheet,
        polygons:[...group.querySelectorAll('polygon')].map(poly=>[...poly.points].map(p=>[p.x,p.y]))}))
    };
  });
  const near=(a,b)=>assert(Math.abs(a-b)<.0001,`${a} should equal ${b}`);
  const {width:w,height:h,dots:[[x,y],[tx,ty]],hinge:[ax,ay,bx,by]}=drawings;
  near(tx,x+w);near(ty,y+w);assert(ty<y+h);
  near(ax,x+w);near(ay,y);near(bx,x);near(by,y+w);
  const dx=bx-ax,dy=by-ay,den=dx*dx+dy*dy;
  for(const t of [0,.25,.5,.75,1]){
    const px=x+t*w,k=((px-ax)*dx+(y-ay)*dy)/den;
    near(2*(ax+k*dx)-px,tx);near(2*(ay+k*dy)-y,y+(1-t)*w);
  }
  for(const [i,[name,short,long]] of [['A4',210,297],['US Letter',8.5,11]].entries()){
    const {polygons:[strip,triangle]}=drawings.folds[i];assert.equal(drawings.folds[i].name,name);
    const scale=(strip[1][0]-strip[0][0])/short;
    near((strip[2][1]-strip[1][1])/scale,long-short);
    near((triangle[1][1]-triangle[0][1])/scale,short);
    near((triangle[1][0]-triangle[2][0])/scale,short);
    near(triangle[1][1],strip[1][1]);near(triangle[2][1],strip[0][1]);
  }
}
async function run(browser,hosted,js){
  const context=await browser.newContext({javaScriptEnabled:js,viewport:{width:320,height:640},reducedMotion:'reduce'});
  try{
    const p=await context.newPage();
    const link=name=>p.getByRole('link',{name,exact:true}).first();
    const state=()=>p.evaluate(()=>localStorage.getItem('paper-folds.v1'));
    if(!hosted&&!js){
      for(const [id,model] of [['cup','Paper cup'],['swan','Kite-base swan']]){
        const chapter='#book-lesson-'+id;await p.goto(file+chapter);
        await p.locator(chapter).getByRole('link',{name:label}).click();await p.waitForURL(file+'#book-paper-from-'+id);
        assert.equal(await p.locator('.paper-origin-return:visible').count(),1);
        await p.getByRole('heading',{name:title}).waitFor();await geometry(p);
        await link('Return to '+model+' preparation').click();await p.waitForURL(file+chapter);
      }
      return;
    }
    const route=(id,n)=>hosted?new URL('/lessons/'+id+(n?'/steps/'+n:''),base).href:file+'#lesson/'+id+'/'+n;
    if(js){
      await p.goto(route('mark',3));await p.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1')).where.mark===3);
    }
    const saved=await state().catch(()=>null);
    const prep=route('cup',0);await p.goto(prep);
    await link('Begin folding').waitFor();const entry=link(label);
    await entry.focus();await p.keyboard.press('Enter');
    const guide=hosted?new URL('/guide?from=cup.0#paper',base).href:file+'#guide/paper/cup.0';
    await p.waitForURL(guide);await p.getByRole('heading',{name:title}).waitFor();
    const section=p.locator('.square-paper-guide');
    assert.equal(await section.getByRole('listitem').count(),3);
    assert.equal(await section.getByRole('figure').count(),3);
    assert.match(await section.innerText(),/whole short top edge lies along the right edge/);
    assert.match(await section.innerText(),/only one layer thick/);
    assert.match(await section.innerText(),/both pairs of edges.*no overhang/);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await geometry(p);assert.equal(await state(),saved);
    if(js){
      await p.addScriptTag({path:process.env.ORIGAMI_AXE || require.resolve('axe-core/axe.min.js')});
      const issues=await p.evaluate(async()=>(await axe.run('.square-paper-guide',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>v.id));
      assert.deepEqual(issues,[]);
    }
    await p.reload();await link('Return to preparation').click();await p.waitForURL(prep);
    assert.equal(await state(),saved);await link('Begin folding').click();await p.getByRole('heading',{name:'Make an upward triangle'}).waitFor();
    await p.goto(route('cup',4));if(js)await p.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-folds.v1')).where.cup===4);
    const active=await state();await p.locator('.guide-link').click();
    await p.locator('.guide-jumps').getByRole('link',{name:'Paper',exact:true}).click();await p.getByRole('heading',{name:title}).waitFor();
    await link('Return to my fold').click();await p.waitForURL(route('cup',4));assert.equal(await state(),active);
  }finally{await context.close();}
}
(async()=>{for(const [name,engine] of [['Chrome',chromium],['WebKit',webkit]]){
  const browser=await engine.launch(name==='Chrome'?{executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
  try{for(const js of [true,false])for(const hosted of [true,false])await run(browser,hosted,js);console.log(name+' passed original A4/Letter geometry, keyboard, accessibility, ready-square start, saved context and standalone chapter returns.');}
  finally{await browser.close();}
}})().catch(error=>{console.error(error);process.exitCode=1;});
