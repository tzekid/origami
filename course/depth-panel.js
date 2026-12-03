// The same scene produces the optional live viewer and the non-scripted study.
function depthStills(model,index,inline){
 const scene=foldDepth.meta(model,index);
 const frames=[[0,0],[1,0],[1,1],[2,0]];
 const views=frames.map(([stage,camera])=>{
   const pose=scene.poses[stage], alternate=camera===1;
   const title=stage===1?pose.label+' · '+scene.cameras[camera].label:pose.label;
   const caption=alternate?pose.alternateCue:pose.cue;
   const suffix=alternate?'1-side':String(stage);
   const image=inline?foldDepth.draw(model,index,{pose:stage,camera}):'<img alt="" loading="lazy" src="/assets/'+model.id+'-'+(index+1)+'-depth-'+suffix+'.svg">';
   return '<li>'+image+'<strong>'+title+'</strong><p>'+caption+'</p></li>';
 }).join('');
 return '<details class="study-stills"><summary>See four 3D stills</summary><ol>'+views+'</ol></details>';
}
function depthPanel(model,index,server){
 if(!foldDepth.available(model,index))return '';
 const scene=foldDepth.meta(model,index);
 const option=(group,choice,word,on)=>'<button type="button" data-study-'+group+'="'+choice+'" aria-pressed="'+on+'">'+word+'</button>';
 const poses=scene.poses.map((p,i)=>option('pose',i,p.label,i===1)).join('');
 const cameras=scene.cameras.map((c,i)=>option('camera',i,c.label,i===0)).join('');
 const scrub=model.steps[index].depthStudy==='cup-tip'?'<details class="study-fine"><summary>Adjust the fold</summary><div class="fold-range"><label for="fold-depth">Front flap</label><span data-study-percent aria-hidden="true">50%</span><span id="fold-range-guide" class="sr-only">Up to 50 percent, lift the front flap. Then lower it over the rim. Keep the rear tip up.</span><input id="fold-depth" aria-describedby="fold-range-guide" type="range" min="0" max="100" value="50"></div></details>':'';
 return '<div class="study-host" data-study-host data-pose="1" data-camera="0">'+
   '<div class="study-mode js-only" role="group" aria-label="Folding view">'+
   option('mode','diagram','Diagram',true)+option('mode','depth','Guided 3D',false)+'</div>'+
   '<section class="study-live" aria-label="'+scene.title+'" hidden>'+
   '<p class="study-cue" data-study-cue></p>'+
   '<div class="study-art" data-study-art></div>'+
   '<div class="study-poses" role="group" aria-label="Fold stage">'+poses+'</div>'+
   '<div class="study-camera"><span aria-hidden="true">View</span><div role="group" aria-label="Viewpoint">'+cameras+'</div></div>'+
   scrub+'</section><span class="sr-only" role="status" aria-atomic="true" data-study-status></span>'+
   (server?'<noscript>'+depthStills(model,index,false)+'</noscript>':'')+'</div>';
}
