// The two worked examples reuse the exact poses from the swan lesson.
const turnQuestion='Imagine the folded beak facing up and the broad tail pointing to your right. Slide the whole model a quarter turn clockwise on the table. Which face is up now, and where does the tail point?';
const turnAnswer='The beak is still on top. The tail has turned from your right toward you. If the beak went underneath, you turned the paper over.';
const turnLinkLabel='Compare turning over and rotating';
function turnComparisonLink(model,position,edition){
 if(!model.steps[position-1].compareTurn)return '';
 const origin=model.id+'.'+position;
 const href=edition==='book'?'#book-turn-from-'+position:edition==='native'?'/guide?from='+origin+'#turns':guideHash({key:origin},'turns');
 return guideLink(href,turnLinkLabel,edition==='book'?'book-guide-link':'turn-link');
}
function turnGuide(mode){
 const swan=lessons.find(m=>m.id==='swan');
 function pair(step,title,action,check){
   const poses=['Before','After'].map((label,phase)=>'<div>'+diagram(swan,step-1,phase,{arrows:phase===0})+'<span>'+label+'</span></div>').join('');
   return '<div class="turn-example"><h4>'+title+'</h4><p>'+action+'</p><figure><div class="turn-pair">'+poses+'</div><figcaption>'+check+'</figcaption></figure></div>';
 }
 const id=mode==='book'?'book-turns':'turns';
 const returns=mode==='book'?[4,9].map(n=>'<a class="turn-origin-return" id="book-turn-from-'+n+'" href="#book-step-swan-'+n+'">Return to swan step '+n+'</a>').join(''):'';
 return '<section class="turn-guide">'+returns+'<h3 id="'+id+'" tabindex="-1">Turn over or rotate?</h3>'+
   pair(4,'Turn over · Swan step 4','Start with the long point nearest you and two loose flap edges on top. Hold the flaps against the paper. Lift the right side over the left like turning a page.','The long point still faces you. Feel the smooth face on top. The loose flap edges now touch the table.')+
   pair(9,'Rotate on the table · Swan step 9','Start with the tail pointing away and the folded beak on top. Slide the model around on the table a quarter turn counterclockwise.','The tail now points left and the neck root is on the right. The beak stays on top, with its loose tip pointing right.')+
   '<h4>Predict a different turn</h4><p>'+turnQuestion+'</p><details class="turn-key-screen"><summary>Check my prediction</summary><p>'+turnAnswer+'</p></details><p class="turn-key-print"><b>Check your prediction.</b> '+turnAnswer+'</p></section>';
}
