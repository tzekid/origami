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
 if(motion.matches)play.setAttribute('aria-pressed',String(phase===.5));
 else play.removeAttribute('aria-pressed');
 const playLabel=motion.matches?'Mid-fold':playing?'Pause':phase===1?'Replay':phase>0?'Continue':'Play fold';
 if(play.textContent!==playLabel)play.innerHTML=icon(motion.matches?'angle':playing?'pause':'play')+'<span>'+playLabel+'</span>';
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
 // The diagram's own live phase label takes over after a mode return.
 if(b.hasAttribute('data-view')||b.id==='play'){
   const status=b.closest('.board')?.querySelector('[data-study-status]');
   if(status?.textContent)status.textContent='';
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
window.addEventListener('pagehide',stop);
// Read the latest bookmark without navigating or redrawing an active fold.
window.addEventListener('storage',e=>{if(e.key===key || e.key===null)refreshPath(true);});
window.addEventListener('focus',()=>refreshPath(true));
// Some reloaded local files share storage but receive no notification. Refresh
// an actual resume destination before keyboard, touch or pointer navigation.
function refreshPathLink(event){
 if(event.target.closest?.('.intro a.primary,.course-list a.course,a.begin-fold,.finish-buttons a[aria-describedby="next-model"]'))refreshPath(true);
}
document.addEventListener('focusin',refreshPathLink);
document.addEventListener('pointerdown',refreshPathLink);
document.addEventListener('click',refreshPathLink,true);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)refreshPath(true);
 else if(playing){stop();drawPhase(phase);}
});

document.addEventListener('toggle',e=>{
 const panel=e.target;
 if(!panel.matches?.('details.help[open],details.study-fine[open],details.swan-closeup[open]'))return;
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
