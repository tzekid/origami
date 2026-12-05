let printTrigger;
function clearPrintLesson(){
 const screenStyle=document.querySelector('head style[data-course-print]');
 if(screenStyle){screenStyle.media='';delete screenStyle.dataset.coursePrint;}
 document.getElementById('print-lesson-pages')?.remove();
 document.getElementById('print-lesson-style')?.remove();
 if(printTrigger?.isConnected)printTrigger.focus({preventScroll:true});
 printTrigger=null;
}
function preparePrintLesson(){
 if(!current||document.getElementById('print-lesson-pages'))return;
 const pages=document.createElement('main');
 pages.id='print-lesson-pages';
 pages.hidden=true;
 pages.innerHTML=renderLessonPacket(current);
 const style=document.createElement('style');
 style.id='print-lesson-style';
 style.media='print';
 const screenStyle=document.querySelector('head style');
 const fontFace=screenStyle.sheet.cssRules[0].cssText;
 screenStyle.dataset.coursePrint='';
 screenStyle.media='screen';
 style.textContent=fontFace+lessonPacketStyle+' body > :not(#print-lesson-pages){display:none!important} #print-lesson-pages{display:block!important}';
 document.head.append(style);
 document.body.append(pages);
}
window.addEventListener('beforeprint',preparePrintLesson);
window.addEventListener('afterprint',clearPrintLesson);
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-print-lesson]');
 if(!button)return;
 printTrigger=button;
 preparePrintLesson();
 window.print();
});

function renderRoute({focus=true,confirm=false}={}){
 clearPrintLesson();
 stop();const hash=location.hash.slice(1),[part,id,n]=hash.split('/');
 const bits=hash.split('/'),isRef=part==='example'&&['fixes','moves'].includes(id);
 const m=lessons.find(x=>x.id===(isRef?n:id));current=null;currentIndex=-1;phase=0;
 if(part==='lesson' && m && /^\d+$/.test(n||'') && +n<=m.steps.length+1){
   const num=+n;current=m;currentIndex=num-1;currentPage=num===0?'prep':num===m.steps.length+1?'finish':'step';
   // A hash history entry keeps its original destination even if another tab advances.
   if(num>0 && (confirm || history.state?.paperFold!==hash)){
     recordFold(m,num);
     try{history.replaceState({...history.state,paperFold:hash},'');}catch{}
   }
   app.innerHTML=num===0?prep(m):num===m.steps.length+1?finish(m):studio(m,num);
 }else if(isRef&&m&&/^[1-9]\d*$/.test(bits[3]||'')&&Number(bits[3])<=m.steps.length){
   const num=Number(bits[3]);current=m;currentIndex=num-1;currentPage='step';
   app.innerHTML=studio(m,num,{section:id,origin:foldOrigin(bits[4])});
 }else {currentPage=part==='guide'?'guide':'home';app.innerHTML=part==='guide'?guide(foldOrigin(n)):home();}
 refreshPath();
 document.title=(current?current.title+(currentPage==='step'?' · Step '+(currentIndex+1):''):currentPage==='guide'?'Paper guide':'Your first folds')+' | Origami';
 document.body.classList.toggle('at-step',currentPage==='step');
 if(focus){window.scrollTo(0,0);app.querySelector('h1')?.focus({preventScroll:true});}
 if(part==='guide'&&(Object.hasOwn(sectionTitles,id)||id==='turns')){
   const section=document.getElementById(id);section.focus({preventScroll:true});section.scrollIntoView();
 }
 if(currentPage==='step'&&motion.matches)drawPhase(0);
 if(currentPage==='finish'&&current.id==='teller')installModelViewer(app.querySelector('.finish-sample'),tellerInspection);
 if(currentPage==='prep'&&current.id==='box')installModelViewer(app.querySelector('.prep-sample'),boxInspection);
 const main=app.querySelector('main');if(main)main.id='content';
}

function refreshCompletion(){renderRoute({focus:false,confirm:true});}
// The current numbered row selects the fold without navigating or rebuilding its diagram.
document.addEventListener('click',event=>{
 const choice=event.target.closest('.step-items a[aria-current="step"]');
 if(!choice || event.button!==0 || event.defaultPrevented ||
    event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
 event.preventDefault();
 choice.closest('details').open=false;
 app.querySelector('main h1').focus();
 // Another tab may have changed the bookmark since this fold was displayed.
 const latest=readProgress()||saved;
 const position=currentIndex+1;
 if(latest.last!==current.id || Number(latest.where[current.id])!==position)recordFold(current,position);
});
window.addEventListener('hashchange',()=>renderRoute());
window.addEventListener('pageshow',e=>{if(e.persisted)refreshPath();});
renderRoute({focus:false});
