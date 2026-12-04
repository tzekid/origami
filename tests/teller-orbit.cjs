const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,webkit}=require(process.env.ORIGAMI_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..');
const base=(process.env.ORIGAMI_URL||'http://127.0.0.1:8747').replace(/\/$/,'');
const file=pathToFileURL(path.join(root,'dist/Origami/Your first folds.html')).href;
const finish=(hosted,model)=>hosted?base+'/lessons/'+model+'/finish':file+'#lesson/'+model+'/'+(model==='teller'?16:5);
const progress=p=>p.evaluate(()=>localStorage.getItem('paper-folds.v1'));

// A keyboard focus ring can differ after Escape. Compare the paper rendering
// separately from focus, which the journey checks on both open and close.
const drawingPixels=canvas=>canvas.screenshot({style:'.orbit-stage canvas:focus {outline: none !important}'});

async function inspect(browser,hosted,width){
  const ctx=await browser.newContext({viewport:{width,height:width===320?568:800},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.goto(finish(hosted,'dog'));
    assert.equal(await p.getByRole('button',{name:'Explore in 3D'}).count(),0);
    await p.goto(finish(hosted,'teller'));
    const open=p.getByRole('button',{name:'Explore in 3D',exact:true});
    await open.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    const saved=await progress(p),url=p.url();
    const card=p.locator('.finish-sample');
    const cardBox=await card.boundingBox(),openBox=await open.boundingBox();
    assert(Math.abs(cardBox.width-openBox.width)<3 && Math.abs(cardBox.height-openBox.height)<3,'The whole picture must open the view');
    const flat=card.locator(':scope > img,:scope > svg');
    const original=await flat.evaluate(el=>[el.outerHTML,getComputedStyle(el).transform,el.clientWidth,el.clientHeight]);
    await p.evaluate(()=>window.scrollTo(0,70));
    const scroll=await p.evaluate(()=>scrollY);
    const dialog=p.getByRole('dialog',{name:'Fortune teller pockets'});
    const canvas=dialog.locator('canvas'),status=dialog.getByRole('status');
    let fitted;
    for(const exit of ['Done','Escape','outside']){
      // Click the illustration away from its small visible label.
      await open.click({position:{x:18,y:Math.min(openBox.height-16,88)}});
      await dialog.waitFor();
      assert.equal(await dialog.getByRole('button',{name:'Pockets',exact:true}).getAttribute('aria-pressed'),'true');
      assert.match(await status.textContent(),/thumb side.*Zoom 100 percent/i);
      assert(await canvas.evaluate(c=>c===document.activeElement));
      const first=await drawingPixels(canvas);
      if(fitted)assert(fitted.equals(first),'Reopening must restore the fitted drawing');else fitted=first;
      await p.keyboard.press('ArrowRight');await p.keyboard.press('+');
      assert.match(await status.textContent(),/Turn 30 degrees.*Zoom 115 percent/);
      assert(!first.equals(await drawingPixels(canvas)),'The drawn paper must change with the camera');
      await dialog.getByRole('button',{name:'Under a flap'}).click();
      assert.match(await dialog.locator('.orbit-cue').textContent(),/under.*flap/i);
      const lip=await drawingPixels(canvas);
      await dialog.getByRole('button',{name:'Reverse side'}).click();
      assert(!lip.equals(await drawingPixels(canvas)));
      assert.match(await dialog.locator('.orbit-cue').textContent(),/triang/i);
      for(const button of await dialog.getByRole('button').all()){
        const r=await button.boundingBox();
        assert(r.width>=43.9 && r.height>=43.9,'Dialog target too small: '+await button.textContent());
      }
      assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Modal should fit phone width');
      if(exit==='Done')await dialog.getByRole('button',{name:'Done'}).click();
      if(exit==='Escape')await p.keyboard.press('Escape');
      if(exit==='outside'){
        const r=await dialog.locator('.orbit-sheet').boundingBox();
        await p.mouse.click(Math.max(1,r.x/2),r.y+r.height/2);
      }
      assert.equal(await p.locator('dialog[open]').count(),0);
      assert.equal(await p.evaluate(()=>document.activeElement.className),'orbit-open');
      assert(Math.abs(await p.evaluate(()=>scrollY)-scroll)<=1,'Closing moved the original page');
      assert.equal(p.url(),url);assert.equal(await progress(p),saved);
    }
    await open.evaluate(e=>e.blur());
    assert.deepEqual(await flat.evaluate(el=>[el.outerHTML,getComputedStyle(el).transform,el.clientWidth,el.clientHeight]),original,'Restore the original flat paper at its original size');
    await open.click();await canvas.focus();await p.keyboard.press('Home');
    for(let i=0;i<9;i++)await p.keyboard.press('ArrowRight');
    for(let i=0;i<9;i++)await p.keyboard.press('+');
    assert.match(await status.textContent(),/Turn 180 degrees.*Zoom 165 percent/);
    const box=await canvas.boundingBox();
    await p.mouse.move(box.x+box.width*.3,box.y+box.height*.65);
    await p.mouse.down();await p.mouse.move(box.x+box.width*.65,box.y+box.height*.45,{steps:5});await p.mouse.up();
    assert.doesNotMatch(await status.textContent(),/Turn 180 degrees/);
    await p.keyboard.press('Escape');
    await p.getByRole('button',{name:'Mark complete'}).click();
    await p.getByRole('link',{name:'Next lesson',exact:true}).waitFor();
    const done=await progress(p);
    await open.click();await dialog.getByRole('button',{name:'Done'}).click();
    assert.equal(await progress(p),done);
    await open.click();
    const lost=await canvas.evaluate(c=>{
      const extension=c.getContext('webgl')?.getExtension('WEBGL_lose_context');
      if(!extension)return false;
      extension.loseContext();return true;
    });
    if(lost){
      await dialog.locator('[data-cutaway]').waitFor({state:'attached'});
      assert.equal(await dialog.getByRole('button').count(),1);
      assert(await dialog.getByRole('button',{name:'Done'}).evaluate(b=>b===document.activeElement));
    }
    await dialog.getByRole('button',{name:'Done'}).click();
    assert.equal(await progress(p),done);
    assert.deepEqual(errors,[]);
  }finally{await ctx.close();}
}

async function pinchAndScroll(browser){
  const ctx=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true}),page=await ctx.newPage();
  try{
    await page.goto(finish(true,'teller'));
    const open=page.getByRole('button',{name:'Explore in 3D'});await open.waitFor();
    const client=await ctx.newCDPSession(page);
    const touch=(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id}))});
    const card=await open.boundingBox(),x=card.x+card.width/2,y=card.y+card.height*.7;
    await touch('touchStart',[[x,y,1]]);
    for(let i=1;i<=5;i++)await touch('touchMove',[[x,y-i*22,1]]);
    await touch('touchEnd',[]);await page.waitForFunction(()=>scrollY>0);
    assert.equal(await page.locator('dialog').count(),0);
    await open.tap();
    const dialog=page.getByRole('dialog'),canvas=dialog.locator('canvas'),r=await canvas.boundingBox();
    const cx=r.x+r.width/2,cy=r.y+r.height/2;
    await touch('touchStart',[[cx-35,cy,1],[cx+35,cy,2]]);
    for(let i=1;i<=4;i++)await touch('touchMove',[[cx-35-i*4,cy,1],[cx+35+i*4,cy,2]]);
    await touch('touchEnd',[]);
    const status=await dialog.getByRole('status').textContent();
    assert.match(status,/Turn 0 degrees/);assert.doesNotMatch(status,/Zoom 100 percent/);
    await dialog.getByRole('button',{name:'Done'}).tap();
  }finally{await ctx.close();}
}

async function fallbacks(browser,hosted){
  const ctx=await browser.newContext(),p=await ctx.newPage();
  try{
    await p.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(name,...args){
        return name.startsWith('webgl')?null:original.call(this,name,...args);
      };
    });
    await p.goto(finish(hosted,'teller'));
    await p.getByRole('button',{name:'Explore in 3D'}).click();
    const dialog=p.getByRole('dialog');
    assert.equal(await dialog.locator('[data-cutaway]').count(),1);
    assert.match(await dialog.locator('.orbit-cue').innerText(),/3D is unavailable/);
    assert.equal(await dialog.getByRole('button').count(),1);
    await dialog.getByRole('button',{name:'Done'}).click();
  }finally{await ctx.close();}
}

(async()=>{for(const [name,engine,opts] of [['chromium',chromium,{channel:'chrome'}],['webkit',webkit,{}]]){
 const browser=await engine.launch(opts);try{
   for(const hosted of [true,false]){
     for(const w of [320,960])await inspect(browser,hosted,w);
     await fallbacks(browser,hosted);
   }
   if(name==='chromium')await pinchAndScroll(browser);
   const ctx=await browser.newContext({javaScriptEnabled:false}),p=await ctx.newPage();
   await p.goto(finish(true,'teller'));assert(await p.locator('.finish-sample img').isVisible());
   assert.equal(await p.getByRole('button',{name:'Explore in 3D'}).count(),0);
   assert.match(await p.locator('.prep-layout').innerText(),/thumbs under the near pair/);
   await p.goto(file);assert.equal(await p.locator('.static-book article').count(),71);await ctx.close();
   console.log(name+' finished-card viewer passed normal exits, camera reset, state, keyboard, fallback and static flow.');
 }finally{await browser.close();}
}})().catch(e=>{console.error(e);process.exit(1);});
