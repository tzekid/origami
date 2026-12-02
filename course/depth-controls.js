function setStudyChoice(host,group,choice){
 for(const button of host.querySelectorAll('[data-study-'+group+']')){
   button.setAttribute('aria-pressed',String(button.getAttribute('data-study-'+group)===String(choice)));
 }
}
function updateStudy(host,announce){
 const meta=foldDepth.meta(current,currentIndex);
 const pose=Number(host.dataset.pose),camera=Number(host.dataset.camera);
 const fine=host.querySelector('#fold-depth');
 const bend=host.dataset.bend===undefined?undefined:Number(host.dataset.bend);
 host.querySelector('[data-study-art]').innerHTML=foldDepth.draw(current,currentIndex,{pose,camera,bend});
 const selected=meta.poses[pose];
 let cue=camera===1 && selected.alternateCue?selected.alternateCue:selected.cue;
 if(bend!==undefined)cue='The moving tip follows the arc around the rim. The rear tip stays upright.';
 host.querySelector('[data-study-cue]').textContent=cue;
 setStudyChoice(host,'pose',bend===undefined?pose:-1);
 setStudyChoice(host,'camera',camera);
 if(fine){
   const percent=Math.round((bend??[0,.5,1][pose])*100);
   fine.value=String(percent);host.querySelector('output').value=percent+'%';
   const tactile=percent===0?'Tips aligned.':percent===100?'Front tip down. Rear tip still up.':'Only the front flap moves. The rear tip stays up.';
   fine.setAttribute('aria-valuetext',percent+' percent. '+tactile);
 }
 if(announce){
   const stage=bend===undefined?selected.label:'Front flap '+Math.round(bend*100)+' percent';
   host.querySelector('[data-study-status]').textContent=meta.cameras[camera].label+'. '+stage+'. '+cue;
 }
}
function toggleStudy(host,enabled){
 const board=host.closest('.board');
 board.toggleAttribute('data-show-depth',enabled);
 host.querySelector('.study-live').hidden=!enabled;
 setStudyChoice(host,'mode',enabled?'depth':'diagram');
 if(enabled){
   // Pausing preserves the fold the learner was comparing in the diagram.
   if(playing){stop();drawPhase(phase);}
   updateStudy(host,true);
 }
}
document.addEventListener('click',event=>{
 const button=event.target.closest('button');
 const host=button?.closest('[data-study-host]');
 if(!host)return;
 const choice=button.dataset;
 if(choice.studyMode!==undefined){toggleStudy(host,choice.studyMode==='depth');return;}
 if(choice.studyPose!==undefined){
   host.dataset.pose=choice.studyPose;
   delete host.dataset.bend;
 }else if(choice.studyCamera!==undefined){
   host.dataset.camera=choice.studyCamera;
 }else return;
 updateStudy(host,true);
});
document.addEventListener('input',event=>{
 if(event.target.id!=='fold-depth')return;
 const host=event.target.closest('[data-study-host]');
 if(!host)return;
 const bend=Number(event.target.value)/100;
 host.dataset.pose=String(bend===0?0:bend===1?2:1);
 if(bend===0||bend===.5||bend===1)delete host.dataset.bend;
 else host.dataset.bend=String(bend);
 updateStudy(host,false);
});
