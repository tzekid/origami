function drawPhase(value){
 phase=Math.max(0,Math.min(1,value));
 const draw=document.querySelector('#drawing');if(!draw)return;
 draw.innerHTML=diagram(current,currentIndex,phase,{arrows:phase===0});
 const caption=document.querySelector('#diagram-caption');
 if(caption){
   const words=diagramCaption(current.steps[currentIndex],phase);
   if(caption.textContent!==words)caption.textContent=words;
 }
 const viewLabel=document.querySelector('#view-label');
 const label=phase===0?(current.steps[currentIndex].beforeLabel||(current.steps[currentIndex].open?'Closed cup':'Stripes move')):phase===1?'Result':current.steps[currentIndex].squash?'Open pocket':playing?'In motion':'Mid-fold';
 if(viewLabel.textContent!==label)viewLabel.textContent=label;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.view)===phase)));
 const play=document.querySelector('#play');
 if(!play)return;
 const playLabel=motion.matches?'Mid-fold':playing?'Pause':phase===1?'Replay':phase>0?'Continue':'Play fold';
 if(play.textContent!==playLabel)play.innerHTML=icon(motion.matches?'angle':playing?'pause':'play')+'<span>'+playLabel+'</span>';
}
function renderDepth(){
 const stage=document.querySelector('#depth-drawing');if(!stage)return;
 const control=document.querySelector('#fold-depth'),percent=Number(control.value);
 const detail=percent===0?'Both tips are aligned.':percent===100?'Front tip lies down over the rim. The rear tip still points up.':percent<50?'Front tip lifts away. The rear tip stays upright.':'Front tip moves down to the rim. The rear tip stays upright.';
 document.querySelector('#depth-value').value=percent+'%';
 control.setAttribute('aria-valuetext',percent+' percent. '+detail);
 stage.innerHTML=diagram(current,currentIndex,percent/100,{inspect:document.querySelector('#camera').value});
}
function motionPreference(){
 if(currentPage==='step'){stop();drawPhase(phase);}
}
motion.addEventListener('change',motionPreference);
document.addEventListener('click',e=>{
 if(e.target.closest('.skip')){e.preventDefault();app.querySelector('main h1')?.focus();return;}
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='complete' && current){
   if(!saved.done.includes(current.id))saved.done.push(current.id);
   persist(); refreshCompletion();document.querySelector('.finish-buttons a.primary')?.focus();return;
 }
 if(b.hasAttribute('data-view')){stop();drawPhase(Number(b.dataset.view));return;}
 if(b.id==='play'){
   if(playing){stop();drawPhase(phase);return;}
   if(motion.matches){stop();drawPhase(.5);return;}
   if(phase===1)phase=0;
   const start=performance.now()-phase*2200;playing=true;
   function tick(t){const tnorm=Math.min(1,(t-start)/2200);if(tnorm>=1)playing=false;drawPhase(tnorm);if(playing)frame=requestAnimationFrame(tick);}
   frame=requestAnimationFrame(tick);
 }
});
document.addEventListener('input',e=>{if(e.target.id==='fold-depth')renderDepth();});
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();drawPhase(phase);}});

document.addEventListener('change',e=>{if(e.target.id!=='camera')return;
 renderDepth();
 document.querySelector('#camera-status').textContent=e.target.value==='side'?'Side view. The rear tip stays upright.':'Angled view. The front tip moves independently.';});
document.addEventListener('toggle',e=>{
 const panel=e.target;
 if(!panel.matches?.('details.help[open]'))return;
 const nav=document.querySelector('.step-nav');
 if(!nav||getComputedStyle(nav).position!=='sticky')return;
 const box=panel.getBoundingClientRect(),clearance=nav.getBoundingClientRect().top-10;
 const offset=Math.min(box.bottom-clearance,box.top-10);
 if(offset>0)window.scrollBy({top:offset,behavior:'instant'});
},true);

document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 const menu=document.querySelector('.step-menu[open]');
 if(menu){menu.open=false;menu.querySelector('summary').focus();event.preventDefault();}
});

// Fragment links keep native keyboard behavior. File routes also handle a
// second tap on the active section, which does not emit a hashchange.
document.addEventListener('click',event=>{
 const jump=event.target.closest('.guide-jumps a');
 if(!jump)return;
 document.documentElement.classList.toggle('guide-pointer',event.detail>0);
 if(!hosted&&jump.hash===location.hash){
  const heading=document.getElementById(jump.hash.split('/')[1]);
  if(heading){event.preventDefault();heading.focus({preventScroll:true});heading.scrollIntoView();}
 }
});
document.addEventListener('keydown',()=>document.documentElement.classList.remove('guide-pointer'));
