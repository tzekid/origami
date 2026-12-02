function enhanceServer(){
 const body=document.documentElement.dataset;
 current=lessons.find(m=>m.id===body.model)||null;currentPage=body.page;currentIndex=Number(body.position)-1;
 document.body.classList.toggle('at-step',currentPage==='step');
 if(current){saved.where[current.id]=Number(body.position);saved.last=current.id;persist();}
 if(currentPage==='home'){
   const remaining=lessons.filter(m=>!saved.done.includes(m.id));
   const resume=remaining.find(m=>m.id===saved.last&&Number(saved.where[m.id])>0)||remaining.find(m=>Number(saved.where[m.id])>0);
   const first=resume||remaining[0]||lessons[0],cta=document.querySelector('.intro .primary');
   cta.href=remaining.length?pageLink(first):modelPath(first,0);
   cta.innerHTML=(remaining.length?(resume?'Resume ':'Start ')+first.title.toLowerCase():'Fold again')+icon('forward');
   document.querySelector('.section-head span').textContent=saved.done.length+' of '+lessons.length+' complete';
   for(const model of lessons){
     const card=document.querySelector('.course.'+model.id);
     if(saved.done.includes(model.id)){card.querySelector('.lesson-no').textContent='Completed';}
     else if(Number(saved.where[model.id])>0){card.href=pageLink(model);card.querySelector('.lesson-no').textContent='In progress';}
   }
 }else if(currentPage==='finish'&&saved.done.includes(current.id)){
   const next=lessons[lessons.indexOf(current)+1];
   const finishLinks=document.querySelector('.finish-buttons');
   finishLinks.innerHTML='<p class="complete-label">'+icon('check')+'Lesson complete</p><a class="primary" href="'+(next?pageLink(next):'/')+'">'+(next?'Next lesson':'Back to lessons')+icon('forward')+'</a><a class="back" href="'+modelPath(current,current.steps.length)+'">Revisit the last fold</a>';
 }else if(currentPage==='step'){
   if(motion.matches)drawPhase(0);
   renderDepth();
 }
 document.documentElement.classList.add('enhanced');
}
function refreshCompletion(){enhanceServer();}
enhanceServer();
if(currentPage==='step' && document.referrer && new URL(document.referrer).origin===location.origin){
 document.querySelector('main h1')?.focus({preventScroll:true});
}
window.addEventListener('pageshow',e=>{
   if(!e.persisted)return;
   try{const stored=JSON.parse(localStorage.getItem(key));if(stored?.where&&Array.isArray(stored.done))saved=stored;}catch{}
   enhanceServer();
 });

