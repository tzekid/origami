const hosted=document.documentElement.hasAttribute('data-server');
const key='paper-folds.v1';
let saved={where:{},done:[],last:''};
try {
 const v=JSON.parse(localStorage.getItem(key));
 if(v && typeof v.where==='object' && v.where && Array.isArray(v.done)){
   saved={where:v.where,done:v.done.filter(id=>lessons.some(m=>m.id===id)),last:v.last};
 }
}catch{}
const app=document.querySelector('#app'), motion=matchMedia('(prefers-reduced-motion: reduce)');
let frame=0, playing=false, phase=0, current=null, currentIndex=-1, currentPage='';
const icon=(id)=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const artwork=(m)=>diagram(m,m.steps.length-1,1,{hero:true});
const modelPath=(m,n)=>hosted?('/lessons/'+m.id+(n===0?'':n>m.steps.length?'/finish':'/steps/'+n)):('#lesson/'+m.id+'/'+n);
function persist(){
 try{
   const old=JSON.parse(localStorage.getItem(key));
   if(old && typeof old.where==='object' && old.where && Array.isArray(old.done)){
      const id=saved.last, position=saved.where[id];
      saved.where={...old.where,[id]:position};
      saved.done=[...new Set([...old.done,...saved.done])].filter(k=>lessons.some(m=>m.id===k));
   }
   localStorage.setItem(key,JSON.stringify(saved));
 }catch{}
}
function stop(){cancelAnimationFrame(frame);playing=false;}
function pageLink(m){
 const pos=Number(saved.where[m.id]);
 return modelPath(m,Number.isInteger(pos)&&pos>=0&&pos<=m.steps.length+1?pos:0);
}
