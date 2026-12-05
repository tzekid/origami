// Canonical examples in the authored course. Images use existing still frames.
const foldReference={
 moves:[
  {title:'Match corners',clue:'Pin the two tips together. Slide your other finger from the middle of the fold toward each end.',id:'dog',n:1,art:'before'},
  {title:'Separate one layer',clue:'Rub the paired tips apart until your fingertip catches the gap. Lift just the tip facing you.',id:'cup',n:4,art:'before'},
  {title:'Fold behind',clue:'Lift the paper off the table and bend the tip away. Feel for the flap on the back.',id:'cup',n:5,art:'before'},
  {title:'Tuck a tip inside',clue:'Lift the pocket lip with a fingertip. Feed the loose tip into the same gap.',id:'mark',n:5,art:'before'},
  {title:'Alternate ridges and valleys',clue:'Run a finger across the near edge. The folds alternate up and down under your finger.',id:'fan',n:5,art:'before'},
  {title:'Open and squash a pocket',clue:'Hold the lower wall flat. Sweep upward to catch the lip of the pocket above it.',id:'house',n:8,art:'open'},
  {title:'Make a kite base',clue:'Hold the narrow point still. Lay each long sloping edge along the center crease. The two edges meet for their whole length.',id:'swan',n:3,art:'after'},
  {title:'Lift and set an outside fold',clue:'Hold the broad part. Let the sides loosen so the folded point on the outside can swing. Pinch its new slant after setting the angle.',id:'swan',n:11,art:'after'},
  {title:'Lock an end wall',clue:'Hold the floor still. Wrap the flap over the rim and down the inside until its tip lies on the floor.',id:'box',n:9,art:'middle'}
 ],
 fixes:[
  {title:'Both cup tips came down on the front',clue:'Bring both tips upright. Rub them apart and lower only the front one. Feel for one tip still standing behind it.',id:'cup',n:4,revisitFrom:5,bookRepair:true},
  {title:'The fan opens flat in one spot',clue:'Spread that part open. Lift the odd-numbered crease and let its neighbor dip. Feel for a zigzag along the edge.',id:'fan',n:5},
  {title:'The whole side of the house opened',clue:'Close the door to the middle. Pin its lower half with your thumb and slide a fingertip up to the horizontal lip.',id:'house',n:8},
  {title:'The bookmark tip is on the outside',clue:'Lift the loose tip out of the way. Find the gap behind the lip first, then feed the tip beneath it.',id:'mark',n:5},
  {title:'The puppy’s chin shows a flap',clue:'Open the chin. Bend both layers behind the face and feel along the new straight edge.',id:'dog',n:4},
  {title:'I see triangles where my fingers should go',clue:'Turn the whole fortune teller over. Feel for four square flaps with loose inner corners.',id:'teller',n:14,revisitFrom:15,bookRepair:true},
  {title:'The whole swan lifts with the neck',clue:'Hold the left half of the body and leave the right-hand fold loose. Raise the narrow neck, then pinch the new slant where it meets the body.',id:'swan',n:11},
  {title:'The neck is caught inside the body',clue:'Reopen the body fold. Bring the two plain faces together so the narrow neck stays on the outside.',id:'swan',n:10,revisitFrom:11},
  {title:'The beak is trapped or points toward the tail',clue:'With the tail left, swing an exposed beak right. If the tip is buried, reopen the body and fold it on top of the neck.',id:'swan',n:8,revisitFrom:12},
  {title:'A box corner sticks outside',clue:'Open the end flap again. Fold both corners toward each other on the inside of that wall, then wrap the flap over them.',id:'box',n:8}
 ]
};
const sectionTitles={fixes:'Quick fixes',moves:'Moves',symbols:'Symbols',paper:'Paper'};
function foldOrigin(key){
 const match=/^([a-z]+)\.(0|[1-9]\d*)$/.exec(key||'');
 if(!match)return null;
 const model=lessons.find(m=>m.id===match[1]),n=Number(match[2]);
 return model&&n<=model.steps.length+1?{id:model.id,n,key:model.id+'.'+n}:null;
}
function guideHash(origin,section=''){
 return '#guide'+(section||origin?'/'+(section||'top'):'')+(origin?'/'+origin.key:'');
}
function escapeGuideText(value){
 return value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
// On iOS an explicitly named link with decorative descendants exposes its
// entire hit area to accessibility, including the space around the text.
function guideLink(href,label,classes='',iconMarkup=''){
 const words=escapeGuideText(label);
 return '<a'+(classes?' class="'+classes+'"':'')+' href="'+escapeGuideText(href)+'" aria-label="'+words+'">'+iconMarkup+'<span aria-hidden="true">'+words+'</span></a>';
}
function recheckTargets(model,position,wholeBook=false){
 const targets=model.steps[position-1]?.recheckSteps;
 if(targets)return targets.map(n=>({n,title:''}));
 return foldReference.fixes.filter(e=>e.id===model.id&&e.revisitFrom===position&&(!wholeBook||e.bookRepair));
}
function earlierFoldLink(model,position,edition){
 const origin=model.id+'.'+position;
 return recheckTargets(model,position).map(entry=>{
   const label='Recheck step '+entry.n+' · '+model.steps[entry.n-1].name;
   if(edition==='book')return guideLink('#book-step-'+model.id+'-'+entry.n,label,'book-guide-link');
   const href=edition==='native'?'/lessons/'+model.id+'/steps/'+entry.n+'?ref=fixes&from='+origin:
     '#example/fixes/'+model.id+'/'+entry.n+'/'+origin;
   return guideLink(href,label,'more-fixes revisit-fold');
 }).join('');
}
// A sequential reader may also arrive here directly. Name the next fold
// without assuming a history entry or suggesting that it was already visited.
function readingOnwardStep(model,position){
 return foldReference.fixes.find(e=>e.bookRepair&&e.id===model.id&&e.n===position)?.revisitFrom;
}
function readingOnwardLink(model,position){
 const n=readingOnwardStep(model,position);
 if(!n)return '';
 return guideLink('#book-step-'+model.id+'-'+n,'Continue to step '+n+' · '+model.steps[n-1].name,'book-guide-link');
}
function guideEntries(section,mode,origin){
 return foldReference[section].map(e=>{
  const model=lessons.find(m=>m.id===e.id);
  let link;
  if(mode==='native')link='/lessons/'+e.id+'/steps/'+e.n+'?ref='+section+'{{ example_suffix }}';
  else if(mode==='book')link='#book-step-'+e.id+'-'+e.n;
  else link='#example/'+section+'/'+e.id+'/'+e.n+(origin?'/'+origin.key:'');
  let art='';
  if(e.art&&mode!=='book'){
    const graphic=mode==='native'?'<img alt="" src="/assets/'+e.id+'-'+e.n+'-'+e.art+'.svg">':diagram(model,e.n-1,e.art==='after'?1:e.art==='before'?0:.5,{arrows:e.art==='before'});
    art='<span class="move-art" aria-hidden="true">'+graphic+'</span>';
  }
  const target=model.title+' · Step '+e.n;
  const fullName=escapeGuideText(e.title+'. '+e.clue+' '+target);
  return '<li><a class="lookup-row" href="'+escapeGuideText(link)+'" aria-label="'+fullName+'">'+art+'<span aria-hidden="true"><strong>'+escapeGuideText(e.title)+'</strong> <span class="lookup-clue">'+escapeGuideText(e.clue)+'</span> <span class="lookup-step">'+escapeGuideText(target)+'</span></span></a></li>';
 }).join('');
}
function referenceGuide(mode,origin){
 const id=key=>mode==='book'?'book-'+key:key;
 const jump=key=>mode==='file'?guideHash(origin,key):'#'+id(key);
 const home=mode==='native'?'/':'#home';
 const arrow='<svg class="icon" aria-hidden="true"><use href="#i-back"></use></svg>';
 const returnHref=mode==='native'?'{{ return_url }}':origin?'#lesson/'+origin.id+'/'+origin.n:'';
 const returnLabel=mode==='native'?'{{ return_label }}':origin?.n===0?'Return to preparation':'Return to my fold';
 const back=returnHref?guideLink(returnHref,returnLabel,'back return-fold',arrow):'';
 const heading=(key,title)=>'<h2 id="'+id(key)+'" tabindex="-1">'+title+'</h2>';
 const sections=Object.keys(sectionTitles).map(key=>guideLink(jump(key),sectionTitles[key])).join('');
 const paperOrigins=mode==='book'?lessons.map(m=>'<a id="book-paper-from-'+m.id+'" class="paper-origin-return" href="#book-lesson-'+m.id+'">Return to '+m.title+' preparation</a>').join(''):'';
 return '<main id="'+(mode==='book'?'book-guide':'content')+'" class="guide wrap reference-guide">'+'<h1 tabindex="-1">Paper guide</h1><nav class="guide-jumps" aria-label="Paper guide sections">'+sections+'</nav>'+
 (mode==='book'?'<p>Use your browser’s Back button to return to the fold you left.</p>':'')+
 '<section>'+heading('fixes','Quick fixes')+'<ul class="lookup-list">'+guideEntries('fixes',mode,origin)+'</ul></section>'+
 '<section>'+heading('moves','Moves')+guideLink(jump('turns'),turnLinkLabel,'turn-link')+'<ul class="lookup-list">'+guideEntries('moves',mode,origin)+'</ul>'+turnGuide(mode)+'</section>'+
 '<section>'+heading('symbols','Symbols')+guideLegend()+'<p>Keep the top of the drawing facing away from you. “Front” is the paper layer facing you.</p></section>'+
 '<section>'+paperOrigins+heading('paper','Paper')+'<p>If you already have square paper, go straight to your lesson. Its preparation tells you which face to start with.</p>'+squarePaperGuide()+'<h3>Use the player</h3><p>Compare Before and After at your own pace. Use Open pocket on the house to see the middle pose. Each step includes a check and help for a missed fold.</p></section>'+
 (mode==='book'?'':'<a class="primary" href="'+home+'">Choose a lesson</a>')+(back?(mode==='native'?'{{?has_origin}}<div class="guide-return">'+back+'</div>{{/has_origin}}':'<div class="guide-return">'+back+'</div>'):'')+'</main>';
}
