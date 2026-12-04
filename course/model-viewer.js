// Each card supplies the study. Only an open dialog owns camera state.
function installModelViewer(card,study){
  if(!card||card.querySelector('.orbit-open')||typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.className='orbit-open';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML='<span>'+icon('angle')+study.triggerLabel+'</span>';
  card.append(trigger);
  trigger.addEventListener('click',()=>openModelViewer(trigger,study));
}

function openModelViewer(trigger,study){
  if(document.querySelector('.pocket-dialog'))return;
  const startX=window.scrollX,startY=window.scrollY;
  const firstView=study.views[0].pose;
  const bounds={yaw:[-180,180],pitch:study.pitch,zoom:[1,1.65]};
  const camera={...firstView};
  const actionButtons=(label,axis,decrease,increase,marks)=>'<div class="orbit-pair" role="group" aria-label="'+label+'"><span aria-hidden="true">'+label+'</span>'+
    [[-1,decrease,marks[0]],[1,increase,marks[1]]].map(([sign,name,mark])=>'<button type="button" aria-label="'+name+'" title="'+name+'" data-axis="'+axis+'" data-sign="'+sign+'">'+mark+'</button>').join('')+'</div>';
  const dialog=document.createElement('dialog');
  dialog.className='pocket-dialog';
  dialog.setAttribute('aria-labelledby','orbit-title');
  dialog.innerHTML='<section class="orbit-sheet"><header class="orbit-head"><h2 id="orbit-title">'+study.title+'</h2><button class="orbit-done" type="button">Done</button></header>'+
    '<div class="orbit-stage"><canvas tabindex="0" role="group" aria-label="'+study.canvasLabel+'" aria-describedby="orbit-instructions '+(study.keyId?study.keyId+' ':'')+'orbit-pose"></canvas></div>'+
    '<div class="orbit-content">'+(study.key||'')+
    '<p class="orbit-cue"></p><div class="orbit-presets" role="group" aria-label="Starting views">'+study.views.map(view=>'<button type="button" data-preset="'+view.id+'">'+view.label+'</button>').join('')+'</div>'+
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
    stage.innerHTML=study.still();
    dialog.classList.add('orbit-static');
    cue.textContent=study.stillCue;
    status.textContent=study.stillStatus;
    done.focus({preventScroll:true});
  }
  on(canvas,'webglcontextlost',event=>{event.preventDefault();showStill();});
  try{renderer=study.mount(canvas);}catch{renderer=null;}
  if(!renderer){showStill();return;}

  const clamp=(axis,value)=>Math.min(bounds[axis][1],Math.max(bounds[axis][0],value));
  const steps={yaw:30,pitch:15,zoom:.15};
  function render(announce){
    if(!renderer)return;
    renderer.draw(camera);
    const {orientation,words}=study.describe(camera);
    if(cue.textContent!==words)cue.textContent=words;
    for(const [index,b] of dialog.querySelectorAll('[data-preset]').entries()){
      const v=study.views[index].pose;
      b.setAttribute('aria-pressed',String(Object.keys(v).every(k=>Math.abs(v[k]-camera[k])<.001)));
    }
    for(const b of dialog.querySelectorAll('[data-axis]')){
      const key=b.dataset.axis, sign=Number(b.dataset.sign);
      b.setAttribute('aria-disabled',String(Math.abs(camera[key]-bounds[key][sign<0?0:1])<.001));
    }
    if(announce)status.textContent=orientation+'. Turn '+Math.round(camera.yaw)+' degrees, tilt '+Math.round(camera.pitch)+' degrees. Zoom '+Math.round(camera.zoom*100)+' percent. '+words;
  }
  function change(axis,delta){
    camera[axis]=clamp(axis,camera[axis]+delta);
    render(true);
  }
  on(dialog,'click',event=>{
    const button=event.target.closest('button');
    if(button?.dataset.preset){
      Object.assign(camera,study.views.find(view=>view.id===button.dataset.preset).pose);render(true);
    }else if(button?.dataset.axis && button.getAttribute('aria-disabled')!=='true'){
      change(button.dataset.axis,Number(button.dataset.sign)*steps[button.dataset.axis]);
    }
  });
  on(canvas,'keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const keys={ArrowLeft:['yaw',-30],ArrowRight:['yaw',30],ArrowUp:['pitch',15],ArrowDown:['pitch',-15],'+':['zoom',.15],'=':['zoom',.15],'-':['zoom',-.15]};
    if(event.key==='Home'){event.preventDefault();Object.assign(camera,firstView);render(true);return;}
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
