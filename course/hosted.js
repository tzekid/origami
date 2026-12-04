function enhanceServer(recordPosition){
 const body=document.documentElement.dataset;
 current=lessons.find(m=>m.id===body.model)||null;currentPage=body.page==='example'?'step':body.page;currentIndex=Number(body.position)-1;
 document.body.classList.toggle('at-step',currentPage==='step');
 if(recordPosition && current && (body.page==='step'||body.page==='finish'))recordFold(current,Number(body.position));
 if(currentPage==='finish'&&saved.done.includes(current.id)){
   const next=lessons[lessons.indexOf(current)+1];
   const finishLinks=document.querySelector('.finish-buttons');
   finishLinks.innerHTML='<p class="complete-label">'+icon('check')+'Lesson complete</p><a class="primary"'+(next?' aria-describedby="next-model"':'')+' href="'+(next?catalogLink(next):'/')+'">'+(next?'Next lesson':'Back to lessons')+icon('forward')+'</a><a class="back" href="'+modelPath(current,current.steps.length)+'">Revisit the last fold</a>';
 }else if(currentPage==='step'){
   if(motion.matches)drawPhase(0);
 }
 refreshPath();
 document.documentElement.classList.add('enhanced');
}
function refreshCompletion(){enhanceServer(true);}
const navigationType=performance.getEntriesByType('navigation')[0]?.type;
// Back, Forward and reload redisplay a page. An explicit step link chooses the bookmark.
enhanceServer(navigationType!=='back_forward' && navigationType!=='reload');
if(currentPage==='step' && document.referrer && new URL(document.referrer).origin===location.origin){
 document.querySelector('main h1')?.focus({preventScroll:true});
}
window.addEventListener('pageshow',e=>{
   if(!e.persisted)return;
   saved=readProgress()||saved;
   enhanceServer(false);
 });

