// The finish page owns course progress. This viewer owns only the open camera.
function installTellerViewer(){
  const card=document.querySelector('main.teller .finish-sample');
  if(!card||card.querySelector('.orbit-open')||typeof HTMLDialogElement==='undefined')return;
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.className='orbit-open';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML='<span>'+icon('angle')+'Explore in 3D</span>';
  card.append(trigger);
  trigger.addEventListener('click',()=>openTellerViewer(trigger));
}

function openTellerViewer(trigger){
  if(document.querySelector('.pocket-dialog'))return;
  const startX=window.scrollX,startY=window.scrollY;
  const views={
    pockets:{yaw:0,pitch:48,zoom:1},
    lip:{yaw:140,pitch:42,zoom:1},
    reverse:{yaw:12,pitch:-86,zoom:1}
  };
  const bounds={yaw:[-180,180],pitch:[-90,76],zoom:[1,1.65]};
  const camera={...views.pockets};
  const actionButtons=(label,axis,decrease,increase,marks)=>'<div class="orbit-pair" role="group" aria-label="'+label+'"><span aria-hidden="true">'+label+'</span>'+
    [[-1,decrease,marks[0]],[1,increase,marks[1]]].map(([sign,name,mark])=>'<button type="button" aria-label="'+name+'" title="'+name+'" data-axis="'+axis+'" data-sign="'+sign+'">'+mark+'</button>').join('')+'</div>';
  const dialog=document.createElement('dialog');
  dialog.className='pocket-dialog';
  dialog.setAttribute('aria-labelledby','orbit-title');
  dialog.innerHTML='<section class="orbit-sheet"><header class="orbit-head"><h2 id="orbit-title">Fortune teller pockets</h2><button class="orbit-done" type="button">Done</button></header>'+
    '<div class="orbit-stage"><canvas tabindex="0" role="group" aria-label="Rotate the fortune teller" aria-describedby="orbit-instructions orbit-fingers orbit-pose"></canvas></div>'+
    '<div class="orbit-content"><p id="orbit-fingers" class="orbit-fingers"><span class="orbit-key">On-screen key</span> <span><i aria-hidden="true">●</i><span class="sr-only">One dot, </span>Thumbs</span><span><i aria-hidden="true">●●</i><span class="sr-only">Two dots, </span>Index fingers</span></p>'+
    '<p class="orbit-cue"></p><div class="orbit-presets" role="group" aria-label="Starting views"><button type="button" data-preset="pockets">Pockets</button><button type="button" data-preset="lip">Under a flap</button><button type="button" data-preset="reverse">Reverse side</button></div>'+
    '<div class="orbit-controls">'+actionButtons('Turn','yaw','Turn left','Turn right',['←','→'])+actionButtons('Tilt','pitch','Tilt lower','Tilt higher',['↓','↑'])+actionButtons('Zoom','zoom','Zoom out','Zoom in',['−','+'])+'</div>'+
    '<p id="orbit-instructions" class="orbit-instructions">Drag or use arrow keys to turn. Pinch or use + and − to zoom.</p>'+
    '<span id="orbit-pose" class="sr-only" role="status" aria-atomic="true"></span></div></section>';
  document.body.append(dialog);
  const canvas=dialog.querySelector('canvas'),stage=canvas.parentElement;
  const cue=dialog.querySelector('.orbit-cue'),status=dialog.querySelector('#orbit-pose');
  const done=dialog.querySelector('.orbit-done');
  const pointers=new Map();
  const events=new AbortController();
  const on=(node,type,listener,options={})=>node.addEventListener(type,listener,{...options,signal:events.signal});
  let renderer=null,observer=null,closed=false,startedOutside=false;
  document.documentElement.classList.add('orbit-modal-open');
  dialog.showModal();

  function close(){
    if(closed)return;
    closed=true;
    events.abort();
    observer?.disconnect();
    renderer?.destroy();
    if(dialog.open)dialog.close();
    dialog.remove();
    document.documentElement.classList.remove('orbit-modal-open');
    if(trigger.isConnected){
      trigger.focus({preventScroll:true});
      window.scrollTo({left:startX,top:startY,behavior:'instant'});
    }
  }
  on(done,'click',close);
  on(dialog,'cancel',event=>{event.preventDefault();close();});
  on(dialog,'close',close);
  // The dialog fills the viewport. Its uncovered area is a real tap target,
  // including in Safari where hit testing a native ::backdrop can retarget.
  on(dialog,'pointerdown',event=>{startedOutside=event.target===dialog;});
  on(dialog,'click',event=>{if(startedOutside&&event.target===dialog)close();});
  on(window,'pagehide',close);
  on(window,'hashchange',close);

  function showStill(){
    if(closed)return;
    observer?.disconnect();
    if(renderer){renderer.destroy();renderer=null;}
    pointers.clear();
    const model=lessons.find(m=>m.id==='teller');
    stage.innerHTML=tellerArt.draw(model,model.steps.length-1,1);
    dialog.classList.add('orbit-static');
    cue.textContent='3D is unavailable. The map and side view show how to slip a fingertip under each loose flap. Use the near pair for your thumbs.';
    status.textContent='3D unavailable. Showing the pocket diagram.';
    done.focus({preventScroll:true});
  }
  on(canvas,'webglcontextlost',event=>{event.preventDefault();showStill();});
  try{renderer=tellerModel.mount(canvas);}catch{renderer=null;}
  if(!renderer){showStill();return;}

  const clamp=(axis,value)=>Math.min(bounds[axis][1],Math.max(bounds[axis][0],value));
  const steps={yaw:30,pitch:15,zoom:.15};
  function render(announce){
    if(!renderer)return;
    renderer.draw(camera);
    const angle=Math.abs(camera.yaw);
    const side=angle<46?'thumb side':angle>134?'index-finger side':camera.yaw>0?'right edge':'left edge';
    const reverse=camera.pitch<-40, low=camera.pitch<24;
    const atLip=Math.abs(camera.yaw-views.lip.yaw)<.01 && Math.abs(camera.pitch-views.lip.pitch)<.01;
    const words=reverse?'Four triangular tips meet at the center. The finger pockets are on the other side.':
      atLip?'Follow the arrow under the front two-dot flap. Slide an index fingertip into that gap.':
      camera.pitch<0?'From below, the outer paper hides the openings. Tilt higher to see the loose flaps.':
      low?'Look between the loose rim and the lighter paper beneath it. The pocket opens toward the center.':
      angle<46?'Thumbs go under the two near flaps. Index fingers go under the far pair.':
      angle>134?'The index pockets are now nearest. The thumb pockets are behind them.':
      'From this side, look for the gap under each loose flap. The dots turn with the paper.';
    if(cue.textContent!==words)cue.textContent=words;
    for(const b of dialog.querySelectorAll('[data-preset]')){
      const v=views[b.dataset.preset];
      b.setAttribute('aria-pressed',String(Object.keys(v).every(k=>Math.abs(v[k]-camera[k])<.001)));
    }
    for(const b of dialog.querySelectorAll('[data-axis]')){
      const key=b.dataset.axis, sign=Number(b.dataset.sign);
      b.setAttribute('aria-disabled',String(Math.abs(camera[key]-bounds[key][sign<0?0:1])<.001));
    }
    if(announce)status.textContent=(reverse?'Reverse face, ':'Pocket face, ')+side+'. Turn '+Math.round(camera.yaw)+' degrees, tilt '+Math.round(camera.pitch)+' degrees. Zoom '+Math.round(camera.zoom*100)+' percent. '+words;
  }
  function change(axis,delta){
    camera[axis]=clamp(axis,camera[axis]+delta);
    render(true);
  }
  on(dialog,'click',event=>{
    const button=event.target.closest('button');
    if(button?.dataset.preset){
      Object.assign(camera,views[button.dataset.preset]);render(true);
    }else if(button?.dataset.axis && button.getAttribute('aria-disabled')!=='true'){
      change(button.dataset.axis,Number(button.dataset.sign)*steps[button.dataset.axis]);
    }
  });
  on(canvas,'keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const keys={ArrowLeft:['yaw',-30],ArrowRight:['yaw',30],ArrowUp:['pitch',15],ArrowDown:['pitch',-15],'+':['zoom',.15],'=':['zoom',.15],'-':['zoom',-.15]};
    if(event.key==='Home'){event.preventDefault();Object.assign(camera,views.pockets);render(true);return;}
    const action=keys[event.key];if(action){event.preventDefault();change(...action);}
  });
  function span(){
    const [a,b]=pointers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  on(canvas,'pointerdown',event=>{
    if(event.button!==0||pointers.size>=2)return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  });
  on(canvas,'pointermove',event=>{
    const previous=pointers.get(event.pointerId);
    if(!previous)return;
    const oldSpan=pointers.size===2?span():0;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(pointers.size===2){
      if(oldSpan>2)camera.zoom=clamp('zoom',camera.zoom*span()/oldSpan);
    }else{
      camera.yaw=clamp('yaw',camera.yaw-(event.clientX-previous.x)*.65);
      camera.pitch=clamp('pitch',camera.pitch+(event.clientY-previous.y)*.45);
    }
    render(false);
  });
  function release(event){
    if(pointers.delete(event.pointerId)&&!pointers.size)render(true);
  }
  on(canvas,'pointerup',release);on(canvas,'pointercancel',release);on(canvas,'lostpointercapture',release);
  on(canvas,'wheel',event=>{
    if(!event.deltaY||event.ctrlKey||event.metaKey)return;
    event.preventDefault();
    const units=event.deltaMode===1?16:event.deltaMode===2?canvas.clientHeight:1;
    camera.zoom=clamp('zoom',camera.zoom*Math.exp(-event.deltaY*units*.002));
    render(true);
  },{passive:false});
  observer=new ResizeObserver(()=>render(false));
  observer.observe(stage);
  render(true);
  canvas.focus({preventScroll:true});
}
