function renderRoute({focus=true}={}){
 stop();const hash=location.hash.slice(1),[part,id,n]=hash.split('/');
 const m=lessons.find(x=>x.id===id);current=null;currentIndex=-1;phase=0;
 if(part==='lesson' && m && /^\d+$/.test(n||'') && +n<=m.steps.length+1){
   const num=+n;current=m;currentIndex=num-1;currentPage=num===0?'prep':num===m.steps.length+1?'finish':'step';
   saved.where[m.id]=num;saved.last=m.id;persist();
   app.innerHTML=num===0?prep(m):num===m.steps.length+1?finish(m):studio(m,num);
 }else {currentPage=hash==='guide'?'guide':'home';app.innerHTML=hash==='guide'?guide():home();}
 document.title=(current?current.title+(currentPage==='step'?' · Step '+(currentIndex+1):''):currentPage==='guide'?'Paper guide':'Your first folds')+' | Origami';
 document.body.classList.toggle('at-step',currentPage==='step');
 if(focus){window.scrollTo(0,0);app.querySelector('h1')?.focus({preventScroll:true});}
 renderDepth();
 if(currentPage==='step'&&motion.matches)drawPhase(0);
 const main=app.querySelector('main');if(main)main.id='content';
}

function refreshCompletion(){renderRoute({focus:false});}
window.addEventListener('hashchange',()=>renderRoute());
renderRoute({focus:false});
