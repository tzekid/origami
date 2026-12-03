function renderRoute({focus=true}={}){
 stop();const hash=location.hash.slice(1),[part,id,n]=hash.split('/');
 const bits=hash.split('/'),isRef=part==='example'&&['fixes','moves'].includes(id);
 const m=lessons.find(x=>x.id===(isRef?n:id));current=null;currentIndex=-1;phase=0;
 if(part==='lesson' && m && /^\d+$/.test(n||'') && +n<=m.steps.length+1){
   const num=+n;current=m;currentIndex=num-1;currentPage=num===0?'prep':num===m.steps.length+1?'finish':'step';
   saved.where[m.id]=num;saved.last=m.id;persist();
   app.innerHTML=num===0?prep(m):num===m.steps.length+1?finish(m):studio(m,num);
 }else if(isRef&&m&&/^[1-9]\d*$/.test(bits[3]||'')&&Number(bits[3])<=m.steps.length){
   const num=Number(bits[3]);current=m;currentIndex=num-1;currentPage='step';
   app.innerHTML=studio(m,num,{section:id,origin:foldOrigin(bits[4])});
 }else {currentPage=part==='guide'?'guide':'home';app.innerHTML=part==='guide'?guide(foldOrigin(n)):home();}
 document.title=(current?current.title+(currentPage==='step'?' · Step '+(currentIndex+1):''):currentPage==='guide'?'Paper guide':'Your first folds')+' | Origami';
 document.body.classList.toggle('at-step',currentPage==='step');
 if(focus){window.scrollTo(0,0);app.querySelector('h1')?.focus({preventScroll:true});}
 if(part==='guide'&&Object.hasOwn(sectionTitles,id)){
   const section=document.getElementById(id);section.focus({preventScroll:true});section.scrollIntoView();
 }
 if(currentPage==='step'&&motion.matches)drawPhase(0);
 if(currentPage==='finish'&&current.id==='teller')installTellerViewer();
 const main=app.querySelector('main');if(main)main.id='content';
}

function refreshCompletion(){renderRoute({focus:false});}
window.addEventListener('hashchange',()=>renderRoute());
renderRoute({focus:false});
