const hosted=document.documentElement.hasAttribute('data-server');
const key='paper-folds.v1';
function readProgress(){
 try {
   const value=JSON.parse(localStorage.getItem(key));
   if(!value || !value.where || typeof value.where!=='object' || Array.isArray(value.where) || !Array.isArray(value.done))return null;
   return {where:value.where,done:[...new Set(value.done)].filter(id=>lessons.some(m=>m.id===id)),last:value.last};
 }catch{return null;}
}
let saved=readProgress()||{where:{},done:[],last:''};
const app=document.querySelector('#app'), motion=matchMedia('(prefers-reduced-motion: reduce)');
let frame=0, playing=false, phase=0, current=null, currentIndex=-1, currentPage='';
const icon=(id)=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const artwork=(m)=>diagram(m,m.steps.length-1,1,{hero:true});
const modelPath=(m,n)=>hosted?('/lessons/'+m.id+(n===0?'':n>m.steps.length?'/finish':'/steps/'+n)):('#lesson/'+m.id+'/'+n);
function persist(){
 const old=readProgress();
 if(old){
   const id=saved.last;
   saved.where={...old.where,[id]:saved.where[id]};
   saved.done=[...new Set([...old.done,...saved.done])];
 }
 try{localStorage.setItem(key,JSON.stringify(saved));}catch{}
}
function recordFold(model,position){
 // Looking at the paper setup must not replace the fold already on the table.
 if(position===0)return;
 saved.where[model.id]=position;
 saved.last=model.id;
 persist();
}
function stop(){cancelAnimationFrame(frame);playing=false;}
function resumablePosition(model){
 const raw=saved.where[model.id];
 if(typeof raw!=='number' && typeof raw!=='string')return 0;
 const n=Number(raw);
 if(!Number.isInteger(n) || n<1 || n>model.steps.length+1)return 0;
 if(n===model.steps.length+1 && saved.done.includes(model.id))return 0;
 return n;
}
function positionText(model){
 const n=resumablePosition(model);
 if(!n)return '';
 if(n>model.steps.length)return 'Finished model · Try it';
 return 'Step '+n+' of '+model.steps.length+' · '+model.steps[n-1].name;
}
function catalogLink(model){return modelPath(model,resumablePosition(model));}
function catalogAction(){
 const recent=lessons.find(m=>m.id===saved.last);
 const resume=recent&&resumablePosition(recent)?recent:lessons.find(m=>!saved.done.includes(m.id)&&resumablePosition(m));
 if(resume)return {href:catalogLink(resume),label:'Resume '+resume.title.toLowerCase(),detail:positionText(resume)};
 const first=lessons.find(m=>!saved.done.includes(m.id));
 return {href:modelPath(first||lessons[0],0),label:first?'Start '+first.title.toLowerCase():'Fold again',detail:''};
}
function setPositionNote(element,text){
 if(element.textContent!==text)element.textContent=text;
 element.hidden=!text;
}
function refreshPath(changedOnly=false){
 const handoff=currentPage==='finish' && document.querySelector('.finish-buttons a[aria-describedby="next-model"]');
 if(!handoff && currentPage!=='home' && currentPage!=='prep')return;
 const latest=readProgress();
 if(changedOnly && (!latest || JSON.stringify(latest)===JSON.stringify(saved)))return;
 saved=latest||saved;
 if(handoff){
   const next=lessons[lessons.indexOf(current)+1];
   handoff.href=catalogLink(next);
   setPositionNote(document.querySelector('#next-model .next-position'),positionText(next));
 }else if(currentPage==='home')updateCatalog();
 else updatePreparation(current);
}
function updateCatalog(){
 const action=catalogAction(),cta=document.querySelector('.intro .primary');
 cta.href=action.href;
 if(cta.firstChild.nodeValue!==action.label)cta.firstChild.nodeValue=action.label;
 setPositionNote(document.getElementById('catalog-position'),action.detail);
 document.querySelector('.section-head span').textContent=saved.done.length+' of '+lessons.length+' complete';
 lessons.forEach((model,index)=>{
   const card=document.querySelector('.course.'+model.id);
   const detail=positionText(model),done=saved.done.includes(model.id);
   card.href=catalogLink(model);
   const status=done?'Completed':detail?'In progress':'Lesson '+(index+1);
   const label=card.querySelector('.lesson-no');
   if(label.textContent!==status)label.innerHTML=(done?icon('check'):'')+status;
   setPositionNote(card.querySelector('.saved-position'),detail);
 });
}
function updatePreparation(model){
 const pos=resumablePosition(model),resume=pos>1;
 const begin=document.querySelector('.begin-fold');
 begin.href=modelPath(model,resume?pos:1);
 const label=resume?'Resume '+model.title.toLowerCase():'Begin folding';
 const text=begin.querySelector('span').firstChild;
 if(text.nodeValue!==label)text.nodeValue=label;
 setPositionNote(document.getElementById('prep-position'),positionText(model));
 const restart=document.querySelector('.restart-fold');
 restart.hidden=false;
 restart.classList.toggle('restart-redundant',!resume);
}
