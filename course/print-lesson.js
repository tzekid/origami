// The booklet, hosted PDFs and standalone print view use the same paper geometry and pagination.
function packetDiagramRole(step,pose){
 const middle=step.depthStudy==='cup-tip'
   ? 'Hold the lower wall still. The front tip folds over the rim crease and lands on that wall. The rear tip stays upright.'
   : pose?.alternateCue||pose?.cue;
 const frames=[diagramCaption(step,0),middle||(step.middleLabel?diagramCaption(step,.5):''),diagramCaption(step,1)].filter(Boolean);
 // For steps with no separate diagram information, the action and physical check
 // already describe the fold. Preserve only the visible labels in reading order.
 return frames.length?' role="img" aria-label="'+escapeGuideText(frames.join(' '))+'"':' role="presentation"';
}
function printedStep(m,s,i,includeStudyStills=false,packet=false,recheck=''){
 const heading=packet?'h2':'h3';
 const f=diagram(m,i,0,{arrows:true}),r=diagram(m,i,1);
 const spatial=foldDepth.available(m,i);
 const printedPose=!includeStudyStills&&spatial?foldDepth.meta(m,i).poses[1]:null;
 const middle=printedPose
   ? '<div class="middle-frame">'+foldDepth.draw(m,i,{pose:1,camera:0})+'<small>'+printedPose.label+' · angled view</small><p class="diagram-caption">'+printedPose.cue+'</p></div>'
   : middlePoseLabel(s)?'<div class="middle-frame">'+diagram(m,i,.5)+'<small>'+middlePoseLabel(s)+'</small><p class="diagram-caption">'+diagramCaption(s,.5)+'</p></div>':'';
 let detail=s.outsideCaption?boxOutsideFigure(s):m.id==='swan'?swanArt.detail(m,i):'';
 if(packet&&detail){
   // The entire close-up has a visible explanatory caption. Give its drawing
   // no separate stop and keep that caption available as ordinary text.
   detail=detail.replace('<figure class="swan-detail">','<figure class="swan-detail" role="presentation">');
 }
 const example=detail||(spatial&&includeStudyStills?depthStills(m,i,true):s.tuck?'<aside><div>'+pocketDiagram()+'</div><span>Side view. The dashed tip goes into the pocket.</span></aside>':'');
 return '<article id="book-step-'+m.id+'-'+(i+1)+'"><'+heading+'>'+ (i+1)+'. '+s.name+'</'+heading+'><figure'+(packet?packetDiagramRole(s,printedPose):'')+'><div>'+f+'<small>'+(s.beforeLabel||(s.open?'Closed cup':s.behind?'Fold behind':s.tuck?'Tuck inside':'Fold path'))+'</small>'+(s.captions?'<p class="diagram-caption">'+diagramCaption(s,0)+'</p>':'')+'</div>'+middle+'<div>'+r+'<small>After</small>'+(s.captions?'<p class="diagram-caption">'+diagramCaption(s,1)+'</p>':'')+'</div></figure><p>'+s.action+'</p><p><b>Check.</b> '+s.check+'</p><p><b>If you get stuck.</b> '+s.fix+'</p>'+(includeStudyStills?earlierFoldLink(m,i+1,'book')+readingOnwardLink(m,i+1)+turnComparisonLink(m,i+1,'book'):recheck)+example+'</article>';
}
const keyMark=pathData=>'<svg aria-hidden="true" viewBox="0 0 42 13" width="42" height="13">'+pathData+'</svg>';
const packetKey='<section class="packet-key"><h2>Read the drawings</h2><ul>'+
 '<li>'+keyMark('<circle cx="4" cy="6.5" r="3"/><path d="M10 6.5H30m-4-3 4 3-4 3" fill="none" stroke="currentColor"/><circle cx="38" cy="6.5" r="3" fill="none" stroke="currentColor"/>')+'Move the solid dot to the open dot.</li>'+
 '<li>'+keyMark('<path d="M2 7H40" stroke="currentColor" stroke-width="2" stroke-dasharray="5 3"/>')+'Short dashes: fold toward you.</li>'+
 '<li>'+keyMark('<path d="M2 7H40" stroke="currentColor" stroke-width="2" stroke-dasharray="9 3 2 3 2 3"/>')+'Long dash, two dots: fold behind.</li>'+
 '<li>'+keyMark('<path d="M5 11 13 3m-2 8 8-8m-2 8 8-8m-2 8 8-8" stroke="currentColor" stroke-width="1.5"/>')+'Stripes mark the moving paper.</li>'+
 '<li>'+keyMark('<circle cx="21" cy="6.5" r="4.3" fill="none" stroke="currentColor" stroke-width="1.8"/>')+'A ring on its own means hold still.</li>'+
 '<li>'+keyMark('<path d="M2 10 Q17 1 36 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 2"/><path d="M31 2l6 4-7 2" fill="none" stroke="currentColor" stroke-width="1.6"/>')+'A broken arrow takes the flap behind.</li>'+
 '</ul></section>';
function lessonPageGroups(m){
 const fullPage=i=>m.steps[i]?.middleLabel||foldDepth.available(m,i)||(m.id==='swan' && (i===7||i===10||i===11));
 const groups=[];
 for(let i=0;i<m.steps.length;){
   const count=fullPage(i)||fullPage(i+1)?1:2;
   groups.push({start:i,count});
   i+=count;
 }
 return groups;
}
function printedRechecks(model,position,groups,priorPages,wholeBook){
 function link(n,action,title=''){
   const page=priorPages+groups.findIndex(({start,count})=>n>start&&n<=start+count)+1;
   return '<p class="packet-recheck">'+(title?'<b>'+title+'.</b> ':'')+'<a href="#book-step-'+model.id+'-'+n+'">'+action+' step '+n+' on page '+page+'</a>.</p>';
 }
 let comparison='';
 if(model.steps[position-1].compareTurn){
   const other=position===4?9:4;
   comparison=link(other,'Compare with');
   if(position===9){
     const page=priorPages+groups.findIndex(({start,count})=>other>start&&other<=start+count)+1;
     comparison='<p class="turn-question"><a href="#book-step-swan-4">Compare step 4, p. '+page+'</a>. <b>Predict.</b> Imagine the beak up and tail right. Rotate it in your head ¼ turn clockwise. Which face is up? Where is the tail? <a href="#swan-turn-answer">Check p. '+(priorPages+groups.length)+'</a>.</p>';
   }
 }
 const previous=recheckTargets(model,position,wholeBook).map(fix=>link(fix.n,'Recheck',fix.title)).join('');
 const onward=readingOnwardStep(model,position);
 return comparison+previous+(onward?link(onward,'Continue to'):'');
}
function printLessonSheet(m,group,index,total,packet,series,groups,priorPages=0){
 const {start,count}=group;
 const first=index===0;
 const prep=first?'<p class="prep">'+m.prep+'</p>':'';
 const steps=m.steps.slice(start,start+count).map((s,offset)=>{
   const i=start+offset;
   const rechecks=printedRechecks(m,i+1,groups,priorPages,!packet);
   return printedStep(m,s,i,false,packet,rechecks);
 }).join('');
 const finishText=packet?'<p>'+m.goal+'</p><p><b>Try it.</b> '+m.proof+'</p>':'<b>Try it.</b> '+m.proof;
 const answer=m.id==='swan'?'<div id="swan-turn-answer"><details class="turn-key-screen"><summary>Check my prediction</summary><p>'+turnAnswer+'</p></details><p class="turn-key-print"><b>Prediction check.</b> '+turnAnswer+'</p></div>':'';
 const proof=start+count>=m.steps.length?'<footer>'+finishText+'</footer>'+answer:'';
 if(packet){
   const title=first?'<h1>'+m.title+'</h1>':'<div class="model-title">'+m.title+'</div>';
   const pageLabel='Page '+(index+1)+' of '+total;
   return '<section class="sheet packet"><div class="series"><span>'+m.skill+'</span><span>'+pageLabel+'</span></div>'+title+prep+(first?'<p class="square-paper">Printer paper? Fold the short top edge flush to the right edge. Crease where the exposed bottom strip meets the triangle. Open flat and remove only that strip.</p>'+packetKey:'')+steps+proof+'</section>';
 }
 return '<section class="sheet" '+(first?'id="print-'+m.id+'" data-model="'+m.id+'"':'')+'><div class="series">'+series+'</div><h2>'+m.title+'</h2>'+prep+steps+proof+'</section>';
}
function renderLessonPacket(model){
 const groups=lessonPageGroups(model);
 return groups.map((group,index)=>printLessonSheet(model,group,index,groups.length,true,'',groups)).join('');
}
const printStyle='.turn-key-print{display:none}@media print{.turn-key-screen{display:none!important}.turn-key-print{display:block}}@page{size:A4;margin:14mm 16mm}*{box-sizing:border-box}body{margin:0;color:#243839;font:12pt/1.35 Arial,sans-serif}.cover,.sheet{break-after:page}.sheet:last-child{break-after:auto}h1,h2,h3{font-family:Bricolage,Arial,sans-serif;line-height:1.02}h1{font-size:47pt;margin:23pt 0 10pt}h2{font-size:24pt;margin:6pt 0}h3{font-size:16pt;margin:5pt 0}p{margin:4pt 0}.prep{margin-bottom:9pt}.series,small{font-weight:bold;color:#42665a}.cover-art{display:flex;background:#e8ede6;margin:20pt 0;padding:30pt 0}.cover-art svg{flex:1;min-width:0}.cover h2{font-size:18pt;margin-top:18pt}.sheet article{border-top:1px solid #adbbb3;margin-top:9pt;padding-top:7pt;break-inside:avoid}figure{margin:7pt 0;display:flex;background:#eff1eb;padding:3pt;border-radius:6pt}figure>div{flex:1;min-width:0;text-align:center}figure>div>svg,figure>svg{display:block;width:100%;height:108pt}.sheet figure:has(.middle-frame){display:grid;gap:3pt}.sheet figure:has(.middle-frame)>div{display:grid;grid-template-columns:52% 1fr;grid-template-rows:1fr 1fr;column-gap:6pt;align-items:end;text-align:left;border-bottom:1px solid #d5dad3}.sheet figure:has(.middle-frame)>div:last-child{border:0}.sheet figure:has(.middle-frame) svg{grid-row:1/3;height:90pt}.sheet figure:has(.middle-frame) .diagram-caption{align-self:start;padding:0}small{font-size:8pt}.diagram-caption{font:10pt/1.2 Arial,sans-serif;padding:0 4pt}aside{display:flex;align-items:center;gap:9pt;margin:3pt 0}aside div{width:98pt}aside svg{width:98pt;height:40pt}aside span{font-size:9pt}footer{border-left:3pt solid #3f6659;padding:6pt 10pt;background:#e8eee8;margin-top:8pt}a{color:#1c514b}.print-reference h1{font-size:30pt;margin:8pt 0}.print-columns{display:grid;grid-template-columns:1fr 1fr;gap:18pt}.print-columns h2{font-size:19pt}.print-columns h3{font-size:12pt;margin:2pt 0}.print-columns section>div{border-top:1px solid #afbdb5;padding:2pt 0;font:10pt/1.2 Arial,sans-serif}.print-columns p,.print-columns a{font-size:10pt;line-height:1.22}.print-columns p{margin:1pt 0}';
const detailPrintStyle='.sheet figure:is(.swan-detail,.box-detail){display:block;padding:7pt}.sheet figure:is(.swan-detail,.box-detail)>svg{height:122pt}:is(.swan-detail,.box-detail) figcaption{font-size:10pt;line-height:1.35}';
const packetStyle=`
 .packet .series{display:flex;justify-content:space-between;font-size:10pt}
 .packet h1,.packet .model-title{font:700 24pt/1.05 Bricolage,Arial,sans-serif;margin:5pt 0}
 .packet article h2{font-size:16pt;margin:5pt 0}
 .packet-key{border-block:1px solid #adbbb3;padding:4pt 0;margin:6pt 0}
 .packet-key+article{border-top:0;margin-top:0;padding-top:0}
 .packet-key h2{font:700 11pt Arial,sans-serif;margin:0}
 .packet-key ul{display:grid;grid-template-columns:1fr 1fr;gap:2pt 5pt;padding:0;margin:3pt 0;list-style:none}
 .packet:has(.packet-key,footer):has(article+article) figure>div>svg{height:92pt}
 .packet small,.packet aside span{font-size:10pt}
 .sheet.packet figure .middle-frame>svg{height:160pt}
 @media print{
   .sheet.packet article:has(.box-detail) .middle-frame>svg{height:122pt}
   .sheet figure.box-detail{display:grid;grid-template-columns:52% 1fr;gap:7pt;align-items:center}
   .sheet figure.box-detail>svg{height:106pt}
 }

 .packet aside div,.packet aside svg{width:218pt}
 .packet aside svg{height:60pt}
 .packet footer{break-inside:avoid}
 .packet footer p{margin:0}
 .packet footer p+p{margin-top:3pt}
 .packet-key li{display:flex;align-items:center;gap:4pt;font-size:10pt}
 .packet-key svg{width:26pt;flex-shrink:0}
 .packet .prep{margin-bottom:4pt}
 .square-paper{font-size:11pt}
 @media print{
   .packet:has(.square-paper):has(article+article) .packet-key{margin-block:3pt;padding-block:2pt}
   .packet:has(.square-paper) article+article{margin-top:5pt;padding-top:5pt}
 }
`;
const lessonPacketStyle=printStyle+detailPrintStyle+packetStyle;
