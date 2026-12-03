function setStudyChoice(host,group,choice){
 for(const button of host.querySelectorAll('[data-study-'+group+']')){
   button.setAttribute('aria-pressed',String(button.getAttribute('data-study-'+group)===String(choice)));
 }
}
function cupPositionCue(percent){
 if(percent===0)return 'Both tips aligned.';
 if(percent===100)return 'Front tip down. Rear tip still up.';
 if(percent<50)return 'Front flap lifting away at the rim crease. Rear tip stays up.';
 if(percent===50)return 'Front flap halfway over the rim crease. Rear tip stays up.';
 return 'Front flap lowering over the rim crease onto the front wall. Rear tip stays up.';
}
function updateStudy(host,announce){
 const meta=foldDepth.meta(current,currentIndex);
 const pose=Number(host.dataset.pose),camera=Number(host.dataset.camera);
 const fine=host.querySelector('#fold-depth');
 const bend=host.dataset.bend===undefined?undefined:Number(host.dataset.bend);
 host.querySelector('[data-study-art]').innerHTML=foldDepth.draw(current,currentIndex,{pose,camera,bend});
 const selected=meta.poses[pose];
 const percent=Math.round((bend??pose/2)*100);
 let cue=camera===1 && selected.alternateCue?selected.alternateCue:selected.cue;
 let stage=selected.label;
 if(bend!==undefined){
   stage='Front flap '+percent+' percent';
   cue=cupPositionCue(percent);
 }else if(fine){
   stage+=', '+percent+' percent';
 }
 host.querySelector('[data-study-cue]').textContent=bend===undefined?cue:stage+'. '+cue;
 setStudyChoice(host,'pose',bend===undefined?pose:-1);
 setStudyChoice(host,'camera',camera);
 if(fine){
   fine.value=String(percent);
   host.querySelector('[data-study-percent]').textContent=percent+'%';
   fine.setAttribute('aria-valuetext',percent+' percent. '+cupPositionCue(percent));
 }
 // The focused slider reports its own value. A separate live message for
 // every arrow key would compete with it; remove the previous command instead.
 const status=host.querySelector('[data-study-status]');
 const message=announce?meta.cameras[camera].label+'. '+stage+'. '+cue:'';
 if(status.textContent!==message)status.textContent=message;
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
 }else{
   const pose=phase===0?0:phase===1?2:1;
   const step=current.steps[currentIndex];
   const progress=Math.max(1,Math.min(99,Math.round(phase*100)));
   const position=phase===0?'Before':phase===1?'After':step.squash?'Open pocket':'Mid-fold, '+progress+' percent';
   const physical=pose===1 && step.depthStudy==='cup-tip'?cupPositionCue(progress):foldDepth.meta(current,currentIndex).poses[pose].cue;
   host.querySelector('[data-study-status]').textContent='Diagram. '+position+'. '+physical;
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
