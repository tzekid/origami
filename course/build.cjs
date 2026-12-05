const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=__dirname, course=path.resolve(process.env.ORIGAMI_OUTPUT||path.resolve(src,'../dist/Origami'));
fs.mkdirSync(course,{recursive:true});
const read=file=>fs.readFileSync(path.join(src,file),'utf8');
const viewer=read('paper-gl.js')+'\n'+read('model-viewer.js');
const tellerViewer=read('teller-model.js')+'\n'+read('teller-viewer.js');
const boxViewer=[read('box-inspect-sheet.js'),read('box-inspect.js'),read('box-viewer.js')].join('\n');
const baseLessons=read('lessons.js');
const data=baseLessons+'\n'+read('swan-lesson.js')+'\n'+read('box-lesson.js'),geo=['fan.js','teller.js','house.js','paper.js','swan.js','box.js','depth-scenes.js'].map(read).join('\n'),views=read('depth-panel.js')+'\n'+read('views.js'),ui=[read('state.js'),read('square-paper.js'),read('turn-guide.js'),read('reference.js'),views,read('print-lesson.js'),read('controls.js'),read('depth-controls.js'),viewer,tellerViewer,boxViewer,read('standalone.js')].join('\n').replace('__COVER__','data:image/webp;base64,'+fs.readFileSync(path.join(src,'cover.webp')).toString('base64'));
const env=vm.createContext({});vm.runInContext(data+'\n'+geo,env);
const {lessons,diagram,diagramCaption,foldDepth,swanArt,catalogMeta,middlePoseLabel}=vm.runInContext('({lessons,diagram,diagramCaption,foldDepth,swanArt,catalogMeta,middlePoseLabel})',env);
vm.runInContext(read('depth-panel.js'),env);
const {depthPanel,depthStills}=vm.runInContext('({depthPanel,depthStills})',env);
const font='@font-face{font-family:Bricolage;src:url(data:font/woff2;base64,'+fs.readFileSync(path.join(src,'heading-latin.woff2')).toString('base64')+') format("woff2");font-weight:200 800;font-style:normal;font-display:swap}';
const graphic={
 paper:'<path d="M2 6l12-3 7 4-6 14-4-8-9-7zM2 6l12 3 7-2M14 9l-3 4 4 8"/>',
 book:'<path d="M3 5c4-1 6-1 9 1 3-2 5-2 9-1v13c-4-1-6-1-9 1-3-2-5-2-9-1zM12 6v13"/>',
 forward:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',play:'<path d="m7 4 13 8-13 8z"/>',pause:'<path d="M8 5v14m8-14v14"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12M3 6h.1M3 12h.1M3 18h.1"/>',
 angle:'<path d="m3 8 9-5 9 5v9l-9 5-9-5zm0 0 9 5 9-5m-9 5v9"/>',
 undo:'<path d="M3 10h11c5 0 7 7 2 9M3 10l5-5m-5 5 5 5"/>'
};
const sprites='<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>'+Object.entries(graphic).map(([k,v])=>'<symbol id="i-'+k+'" viewBox="0 0 24 24">'+v+'</symbol>').join('')+'</defs></svg>';
const cutaway=views.slice(views.indexOf('function pocketDiagram()'),views.indexOf('function finish('));
vm.runInContext(cutaway,env);
const legend=views.slice(views.indexOf('function guideLegend('),views.indexOf('function prep('));
vm.runInContext(read('square-paper.js')+'\n'+read('turn-guide.js')+'\n'+read('reference.js')+'\n'+legend,env);
const {referenceGuide,foldReference,earlierFoldLink,turnComparisonLink,printerPaperNote,printerPaperGuideLabel}=vm.runInContext('({referenceGuide,foldReference,earlierFoldLink,turnComparisonLink,printerPaperNote,printerPaperGuideLabel})',env);
vm.runInContext(read('print-lesson.js'),env);
const {printedStep,lessonPageGroups,printLessonSheet,renderLessonPacket,lessonPacketStyle,bookletStyle}=vm.runInContext('({printedStep,lessonPageGroups,printLessonSheet,renderLessonPacket,lessonPacketStyle,bookletStyle:printStyle+detailPrintStyle})',env);
const staticBook='<main class="static-book" id="content"><h1>Your first folds</h1><p>For a four-step warm-up, fold the <a href="#book-lesson-dog">puppy face</a>. To make something you can use, try the <a href="#book-lesson-cup">paper cup</a> or <a href="#book-lesson-mark">corner bookmark</a>.</p><p>Work at your own pace. Keep the paper aligned with the drawing. When the picture has two dots, move the solid dot to the open one. A ring on its own marks where to hold the paper still. A broken travel arrow takes the flap behind the model. Check each result before you continue.</p><a class="book-guide-link" href="#book-fixes" aria-label="Paper guide and quick fixes"><span aria-hidden="true">Paper guide and quick fixes</span></a>'+referenceGuide('book').replace('<main ','<section ').replace('</main>','</section>').replace('<h1 tabindex="-1">Paper guide</h1>','<h2>Paper guide</h2>')+lessons.map(m=>'<section id="book-lesson-'+m.id+'"><h2>'+m.title+'</h2><p>'+m.prep+'</p><a class="book-guide-link" href="#book-paper-from-'+m.id+'">'+printerPaperGuideLabel+'</a>'+m.steps.map((s,i)=>(printedStep(m,s,i,true).replace('</article>','<a class="book-guide-link" href="#book-fixes" aria-label="More quick fixes"><span aria-hidden="true">More quick fixes</span></a></article>'))).join('')+'<p><b>Try it.</b> '+m.proof+'</p></section>').join('')+'</main>';
const header='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#faf9f5"><title>Your first folds | Origami</title>';
const credits='<!-- Original course text, geometry and diagrams. Bricolage Grotesque licence follows.\n'+read('font-license.txt').replaceAll('--','—')+'\n-->';
const standalone=header+'<style>'+font+read('layout.css')+'</style></head><body>'+credits+sprites+'<a href="#content" class="skip">Skip to lesson content</a><div id="app"></div><noscript>'+staticBook+'</noscript><script>'+data+'\n'+geo+'\n'+ui+'</script></body></html>';
fs.writeFileSync(path.join(course,'Your first folds.html'),standalone);
const pages=[];
const seriesWithPage=(series,page)=>series+'<span>Page '+page+'</span>';
const cover='<section class="cover"><div class="series">'+seriesWithPage('Origami · Beginner course',pages.length+1)+'</div><h1>Your first folds</h1><p>Make each model with one square of paper.</p><div class="cover-art">'+lessons.map(m=>diagram(m,m.steps.length-1,1,{hero:true})).join('')+'</div><h2>Set up your table</h2><p>Use a square about 15 cm across for most lessons. A thin 20 cm square makes the swan’s small beak easier to handle. Plain paper works. With two-sided paper start white side up. Keep the far edge of the drawing facing away from you.</p><p>'+printerPaperNote+'</p><h2>Read the drawings</h2><p>The starting dot is solid. Move it to the open dot. A ring on its own marks where to hold the paper still. Short dashes mark a fold toward you. Long dashes with two dots mark a fold behind. A broken travel arrow takes the flap behind the model. Stripes identify moving paper. Each fold has a result picture and a physical check.</p><h2>Choose a lesson</h2><p><a href="#print-guide">Quick fixes and moves</a> · p. 2</p>'+lessons.map((m,i)=>'<p><a href="#print-'+m.id+'">'+(i+1)+'. '+m.title+'</a> · '+m.skill+'</p>').join('')+'</section>';
pages.push(cover);
const printedPage=new Map();
const indexPage=pages.length;
pages.push('');
for(const [idx,m] of lessons.entries()){
 const groups=lessonPageGroups(m);
 const series='Lesson '+(idx+1)+' of '+lessons.length+' · '+m.skill;
 const priorPages=pages.length;
 for(const [index,group] of groups.entries()){
   const pageNumber=priorPages+index+1;
   for(let j=group.start;j<Math.min(group.start+group.count,m.steps.length);j++)printedPage.set(m.id+'.'+(j+1),pageNumber);
   pages.push(printLessonSheet(m,group,index,groups.length,false,seriesWithPage(series,pageNumber),groups,priorPages));
 }
}
const printColumn=(key,title)=>'<section><h2>'+title+'</h2>'+foldReference[key].map(e=>{
 const m=lessons.find(model=>model.id===e.id);
 return '<div><h3>'+e.title+'</h3><p>'+e.clue+'</p><a href="#book-step-'+e.id+'-'+e.n+'">'+m.title+' · Step '+e.n+' · p. '+printedPage.get(e.id+'.'+e.n)+'</a></div>';
}).join('')+'</section>';
pages[indexPage]='<section id="print-guide" class="sheet print-reference"><div class="series">'+seriesWithPage('Paper guide',indexPage+1)+'</div><h1>Find a fold</h1><div class="print-columns">'+printColumn('fixes','Quick fixes')+printColumn('moves','Moves')+'</div></section>';
const printFile=process.env.ORIGAMI_PRINT_HTML||path.resolve(src,'../build/booklet.html');
fs.mkdirSync(path.dirname(printFile),{recursive:true});
const printDocument=(head,css,body)=>head+'<style>'+font+css+'</style></head><body>'+body+'</body></html>';
fs.writeFileSync(printFile,printDocument(header,bookletStyle+'.series{display:flex;justify-content:space-between}',pages.join('')));
const packetDir=path.join(path.dirname(printFile),'lesson-packets');
fs.mkdirSync(packetDir,{recursive:true});
// Build the published course records and assets used by the Roc handlers.
const appDir=process.env.ORIGAMI_ROC_APP||path.resolve(src,'../roc/app'),pub=path.join(course,'support/public');
fs.mkdirSync(pub,{recursive:true});
const previewStyle=read('print-preview.css');
for(const model of lessons){
 const stem='lesson-'+model.id;
 const packetHeader=header.replace('<title>Your first folds | Origami</title>','<title>'+model.title+' | Origami</title>');
 const pages=renderLessonPacket(model);
 fs.writeFileSync(path.join(packetDir,stem+'.html'),printDocument(packetHeader,lessonPacketStyle,pages));
}
fs.writeFileSync(path.join(pub,'print-preview.css'),
 "@font-face{font-family:Bricolage;src:url('/assets/heading-latin.woff2') format('woff2');font-weight:200 800}"+
 lessonPacketStyle+previewStyle+'.print-tools [hidden]{display:none}');
fs.copyFileSync(path.join(src,'print-preview.js'),path.join(pub,'print-preview.js'));
fs.writeFileSync(path.join(pub,'first-folds.html'),standalone);
fs.writeFileSync(path.join(pub,'studio.css'),"@font-face{font-family:Bricolage;src:url('/assets/heading-latin.woff2') format('woff2');font-weight:200 800;font-display:swap}"+read('layout.css'));
fs.copyFileSync(path.join(src,'cover.webp'),path.join(pub,'cover.webp'));
fs.copyFileSync(path.join(src,'heading-latin.woff2'),path.join(pub,'heading-latin.woff2'));
const motionFields=['name','from','to','first','only','behind','tag','tuck','open','depthStudy','beforeLabel','middleLabel','flip','pockets','reopen','captions','squash'];
const motionModels=lessons.map(({id,title,color,light,stillsOnly,steps})=>({id,title,color,light,stillsOnly,steps:steps.map(step=>Object.fromEntries(motionFields.filter(k=>k in step).map(k=>[k,step[k]])))}));
const coordinates=baseLessons.slice(0,baseLessons.indexOf('const lessons ='))+'\n'+baseLessons.slice(baseLessons.indexOf('function diagramCaption('));
const interactive=[coordinates,'const lessons='+JSON.stringify(motionModels)+';',geo,read('state.js'),read('controls.js'),read('depth-controls.js'),read('hosted.js')].join('\n');
fs.writeFileSync(path.join(pub,'player.js'),interactive);
fs.writeFileSync(path.join(pub,'teller-orbit.js'),viewer+'\n'+tellerViewer+"\ninstallModelViewer(document.querySelector('main.teller .finish-sample'),tellerInspection);");
fs.writeFileSync(path.join(pub,'box-orbit.js'),viewer+'\n'+boxViewer+"\ninstallModelViewer(document.querySelector('main.box .prep-sample:not(.finish-sample)'),boxInspection);");
fs.writeFileSync(path.join(appDir,'chrome.html'),sprites+'<a href="#content" class="skip">Skip to lesson content</a>');
vm.runInContext("const hosted=true;const saved={where:{},done:[],last:''};"+read('state.js').slice(read('state.js').indexOf('const icon='))+views,env);
const printLinks=lessons.map(m=>'<li><a class="lesson-print" href="/lessons/'+m.id+'/print?via=guide{{ example_suffix }}">'+m.title+' · '+lessonPageGroups(m).length+' pages</a></li>').join('');
const downloads='<section class="offline-links" id="fold-offline"><h2>Fold offline</h2><details><summary>Print one lesson</summary><ul>'+printLinks+'</ul></details><p><a href="/assets/booklet.pdf" download="Fold-along booklet.pdf">Save the illustrated booklet (PDF)</a></p><p><a href="/assets/first-folds.html" download="Your first folds.html">Save the interactive desktop course (HTML)</a></p></section>';
const nativeGuide=referenceGuide('native').replace('</main>',downloads+'</main>');
const guideCtx='{{%\nCtx : { has_origin : Bool, return_url : Str, return_label : Str, example_suffix : Str }\n%}}\n';
fs.writeFileSync(path.join(appDir,'views','Guide.html'),guideCtx+nativeGuide+'\n');
const cr=JSON.stringify;
function rocVal(v){
 if(typeof v==='string')return cr(v).replaceAll('${','\\${');
 if(typeof v==='number')return String(v);
 if(typeof v==='boolean')return v?'Bool.True':'Bool.False';
 if(Array.isArray(v))return '[\n'+v.map(rocVal).join(',\n')+',\n]';
 return '{ '+Object.entries(v).map(([k,x])=>k+': '+rocVal(x)).join(',\n')+' }';
}
const records=lessons.map((m,idx)=>{
 fs.writeFileSync(path.join(pub,m.id+'.svg'),diagram(m,m.steps.length-1,1,{hero:true}));
 const next=lessons[idx+1];
 return {catalog_meta:catalogMeta(m),next_note:next?next.title+' · '+next.skill:'',print_body:renderLessonPacket(m),print_pages:String(lessonPageGroups(m).length),slug:m.id,next_slug:next?.id||'',title:m.title,order:String(idx+1),intro:m.intro,skill:m.skill,prep:m.prep,goal:m.goal,proof:m.proof,
 steps:m.steps.map((s,i)=>{
   const stem=m.id+'-'+(i+1);
   fs.writeFileSync(path.join(pub,stem+'-before.svg'),diagram(m,i,0,{arrows:true}));
   fs.writeFileSync(path.join(pub,stem+'-after.svg'),diagram(m,i,1));
   const midLabel=middlePoseLabel(s);
   const middle=midLabel?stem+(s.squash?'-open.svg':'-middle.svg'):'';
   if(middle)fs.writeFileSync(path.join(pub,middle),diagram(m,i,.5));
   const screen=vm.runInContext('studio(lessons['+idx+'],'+(i+1)+')',env);
   let aids=vm.runInContext('foldCloseup(lessons['+idx+'],'+i+')',env);
   if(foldDepth.available(m,i)){
     fs.writeFileSync(path.join(pub,stem+'-depth-1-side.svg'),foldDepth.draw(m,i,{pose:1,camera:1}));
     for(const pose of [0,1,2])fs.writeFileSync(path.join(pub,stem+'-depth-'+pose+'.svg'),foldDepth.draw(m,i,{pose,camera:0}));
   }
   if(s.tuck)aids=screen.match(/<div class="inline-pocket">[\s\S]*?<\/div>/)[0];
   return {number:i+1,name:s.name,action:s.action,check:s.check,recovery:s.fix,revisit:earlierFoldLink(m,i+1,'native'),turn_link:turnComparisonLink(m,i+1,'native'),before:'/assets/'+stem+'-before.svg',after:'/assets/'+stem+'-after.svg',middle:middle?'/assets/'+middle:'',middle_label:midLabel,middle_caption:middle?diagramCaption(s,.5):'',can_play:!m.stillsOnly&&!middle,before_caption:diagramCaption(s,0),after_caption:diagramCaption(s,1),board_label:s.beforeLabel||(s.open?'Closed cup':'Stripes move'),direction:s.behind?'Fold behind':s.tuck?'Tuck inside':'',aids,depth_study:depthPanel(m,i,true)};
 })};
});
const types='Course :: [].{\n\nFold : { number : U64, name : Str, action : Str, check : Str, recovery : Str, revisit : Str, turn_link : Str, before : Str, after : Str, middle : Str, middle_label : Str, middle_caption : Str, can_play : Bool, before_caption : Str, after_caption : Str, board_label : Str, direction : Str, aids : Str, depth_study : Str }\nModel : { catalog_meta : Str, next_note : Str, print_body : Str, print_pages : Str, next_slug : Str, slug : Str, title : Str, order : Str, intro : Str, skill : Str, prep : Str, goal : Str, proof : Str, steps : List(Fold) }\n\nmodels : List(Model)\nmodels = ';
fs.writeFileSync(path.join(appDir,'Course.roc'),types+rocVal(records)+'\n\nfirst_title : Str\nfirst_title = '+cr(lessons[0].title.toLowerCase())+'\n}\n');
