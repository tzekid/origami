const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=__dirname, course=path.resolve(process.env.ORIGAMI_OUTPUT||path.resolve(src,'../dist/Origami'));
fs.mkdirSync(course,{recursive:true});
const read=file=>fs.readFileSync(path.join(src,file),'utf8');
const tellerViewer=read('teller-model.js')+'\n'+read('teller-viewer.js');
const baseLessons=read('lessons.js');
const data=baseLessons+'\n'+read('swan-lesson.js'),geo=['fan.js','teller.js','house.js','paper.js','swan.js','depth-scenes.js'].map(read).join('\n'),views=read('depth-panel.js')+'\n'+read('views.js'),ui=[read('state.js'),read('reference.js'),views,read('controls.js'),read('depth-controls.js'),tellerViewer,read('standalone.js')].join('\n').replace('__COVER__','data:image/webp;base64,'+fs.readFileSync(path.join(src,'cover.webp')).toString('base64'));
const env=vm.createContext({});vm.runInContext(data+'\n'+geo,env);
const {lessons,diagram,diagramCaption,foldDepth,swanArt}=vm.runInContext('({lessons,diagram,diagramCaption,foldDepth,swanArt})',env);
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
const pocket=vm.runInContext(cutaway+';pocketDiagram()',env);
const legend=views.slice(views.indexOf('function guideLegend('),views.indexOf('function prep('));
vm.runInContext(read('reference.js')+'\n'+legend,env);
const {referenceGuide,foldReference,earlierFoldLink}=vm.runInContext('({referenceGuide,foldReference,earlierFoldLink})',env);
function step(m,s,i,includeStudyStills=false){
 const f=diagram(m,i,0,{arrows:true}),r=diagram(m,i,1);
 const spatial=foldDepth.available(m,i);
 const printedPose=!includeStudyStills&&spatial?foldDepth.meta(m,i).poses[1]:null;
 const middle=printedPose
   ? '<div class="middle-frame">'+foldDepth.draw(m,i,{pose:1,camera:0})+'<small>'+printedPose.label+' · angled view</small><p class="diagram-caption">'+printedPose.cue+'</p></div>'
   : s.squash?'<div class="middle-frame">'+diagram(m,i,.5)+'<small>Open pocket</small><p class="diagram-caption">'+diagramCaption(s,.5)+'</p></div>':'';
 const detail=m.id==='swan'?swanArt.detail(m,i):'';
 const example=detail||(spatial&&includeStudyStills?depthStills(m,i,true):s.tuck?'<aside><div>'+pocket+'</div><span>Side view. The dashed tip goes into the pocket.</span></aside>':'');
 return '<article id="book-step-'+m.id+'-'+(i+1)+'"><h3>'+ (i+1)+'. '+s.name+'</h3><figure><div>'+f+'<small>'+(s.beforeLabel||(s.open?'Closed cup':s.behind?'Fold behind':s.tuck?'Tuck inside':'Fold path'))+'</small>'+(s.captions?'<p class="diagram-caption">'+diagramCaption(s,0)+'</p>':'')+'</div>'+middle+'<div>'+r+'<small>After</small>'+(s.captions?'<p class="diagram-caption">'+diagramCaption(s,1)+'</p>':'')+'</div></figure><p>'+s.action+'</p><p><b>Check.</b> '+s.check+'</p><p><b>If you get stuck.</b> '+s.fix+'</p>'+(includeStudyStills?earlierFoldLink(m,i+1,'book'):'')+example+'</article>';
}
const staticBook='<main class="static-book" id="content"><h1>Your first folds</h1><p>Work at your own pace. Keep the paper aligned with the drawing. When the picture has two dots, move the solid dot to the open one. A ring on its own marks where to hold the paper still. A broken travel arrow takes the flap behind the model. Check each result before you continue.</p><a class="book-guide-link" href="#book-fixes" aria-label="Paper guide and quick fixes"><span aria-hidden="true">Paper guide and quick fixes</span></a>'+referenceGuide('book').replace('<main ','<section ').replace('</main>','</section>').replace('<h1 tabindex="-1">Paper guide</h1>','<h2>Paper guide</h2>')+lessons.map(m=>'<section><h2>'+m.title+'</h2><p>'+m.prep+'</p>'+m.steps.map((s,i)=>(step(m,s,i,true).replace('</article>','<a class="book-guide-link" href="#book-fixes" aria-label="More quick fixes"><span aria-hidden="true">More quick fixes</span></a></article>'))).join('')+'<p><b>Try it.</b> '+m.proof+'</p></section>').join('')+'</main>';
const header='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#faf9f5"><title>Your first folds | Origami</title>';
const credits='<!-- Original course text, geometry and diagrams. Bricolage Grotesque licence follows.\n'+read('font-license.txt').replaceAll('--','—')+'\n-->';
const standalone=header+'<style>'+font+read('layout.css')+'</style></head><body>'+credits+sprites+'<a href="#content" class="skip">Skip to lesson content</a><div id="app"></div><noscript>'+staticBook+'</noscript><script>'+data+'\n'+geo+'\n'+ui+'</script></body></html>';
fs.writeFileSync(path.join(course,'Your first folds.html'),standalone);
const pages=[];
const cover='<section class="cover"><div class="series">Origami · Beginner course</div><h1>Your first folds</h1><p>Make each model with one square of paper.</p><div class="cover-art">'+lessons.map(m=>diagram(m,m.steps.length-1,1,{hero:true})).join('')+'</div><h2>Set up your table</h2><p>Use a square about 15 cm across for most lessons. A thin 20 cm square makes the swan’s small beak easier to handle. Plain paper works. With two-sided paper start white side up. Keep the far edge of the drawing facing away from you.</p><h2>Read the drawings</h2><p>The starting dot is solid. Move it to the open dot. A ring on its own marks where to hold the paper still. Short dashes mark a fold toward you. Long dashes with two dots mark a fold behind. A broken travel arrow takes the flap behind the model. Stripes identify moving paper. Each fold has a result picture and a physical check.</p><h2>Choose a lesson</h2><p><a href="#print-guide">Quick fixes and moves</a> · p. 2</p>'+lessons.map((m,i)=>'<p><a href="#print-'+m.id+'">'+(i+1)+'. '+m.title+'</a> · '+m.skill+'</p>').join('')+'</section>';
pages.push(cover);
const printedPage=new Map();
const needsFullPage=(m,i)=>foldDepth.available(m,i)||(m.id==='swan' && (i===7||i===10||i===11));
const indexPage=pages.length;
pages.push('');

for(const [idx,m] of lessons.entries()){
 for(let i=0;i<m.steps.length;){
   const count=needsFullPage(m,i)||needsFullPage(m,i+1)?1:2;
   for(let j=0;j<count&&i+j<m.steps.length;j++)printedPage.set(m.id+'.'+(i+j+1),pages.length+1);
   pages.push('<section class="sheet" '+(i===0?'id="print-'+m.id+'"':'')+'><div class="series">Lesson '+(idx+1)+' of '+lessons.length+' · '+m.skill+'</div><h2>'+m.title+'</h2>'+(i===0?'<p class="prep">'+m.prep+'</p>':'')+m.steps.slice(i,i+count).map((s,j)=>step(m,s,i+j)).join('')+(i+count>=m.steps.length?'<footer><b>Try it.</b> '+m.proof+'</footer>':'')+ '</section>');
   i+=count;
 }
}
const printColumn=(key,title)=>'<section><h2>'+title+'</h2>'+foldReference[key].map(e=>{
 const m=lessons.find(model=>model.id===e.id);
 return '<div><h3>'+e.title+'</h3><p>'+e.clue+'</p><a href="#book-step-'+e.id+'-'+e.n+'">'+m.title+' · Step '+e.n+' · p. '+printedPage.get(e.id+'.'+e.n)+'</a></div>';
}).join('')+'</section>';
pages[indexPage]='<section id="print-guide" class="sheet print-reference"><div class="series">Paper guide</div><h1>Find a fold</h1><div class="print-columns">'+printColumn('fixes','Quick fixes')+printColumn('moves','Moves')+'</div></section>';
const printStyle='@page{size:A4;margin:14mm 16mm}*{box-sizing:border-box}body{margin:0;color:#243839;font:12pt/1.35 Arial,sans-serif}.cover,.sheet{break-after:page}.sheet:last-child{break-after:auto}h1,h2,h3{font-family:Bricolage,Arial,sans-serif;line-height:1.02}h1{font-size:47pt;margin:23pt 0 10pt}h2{font-size:24pt;margin:6pt 0}h3{font-size:16pt;margin:5pt 0}p{margin:4pt 0}.prep{margin-bottom:9pt}.series,small{font-weight:bold;color:#42665a}.cover-art{display:flex;background:#e8ede6;margin:20pt 0;padding:30pt 0}.cover-art svg{flex:1;min-width:0}.cover h2{font-size:18pt;margin-top:18pt}.sheet article{border-top:1px solid #adbbb3;margin-top:9pt;padding-top:7pt;break-inside:avoid}figure{margin:7pt 0;display:flex;background:#eff1eb;padding:3pt;border-radius:6pt}figure>div{flex:1;min-width:0;text-align:center}figure>div>svg,figure>svg{display:block;width:100%;height:108pt}.sheet figure:has(.middle-frame){display:grid;gap:3pt}.sheet figure:has(.middle-frame)>div{display:grid;grid-template-columns:52% 1fr;grid-template-rows:1fr 1fr;column-gap:6pt;align-items:end;text-align:left;border-bottom:1px solid #d5dad3}.sheet figure:has(.middle-frame)>div:last-child{border:0}.sheet figure:has(.middle-frame) svg{grid-row:1/3;height:90pt}.sheet figure:has(.middle-frame) .diagram-caption{align-self:start;padding:0}small{font-size:8pt}.diagram-caption{font:10pt/1.2 Arial,sans-serif;padding:0 4pt}aside{display:flex;align-items:center;gap:9pt;margin:3pt 0}aside div{width:98pt}aside svg{width:98pt;height:40pt}aside span{font-size:9pt}footer{border-left:3pt solid #3f6659;padding:6pt 10pt;background:#e8eee8;margin-top:8pt}a{color:#1c514b}.print-reference h1{font-size:30pt;margin:8pt 0}.print-columns{display:grid;grid-template-columns:1fr 1fr;gap:18pt}.print-columns h2{font-size:19pt}.print-columns h3{font-size:12pt;margin:2pt 0}.print-columns section>div{border-top:1px solid #afbdb5;padding:3pt 0}.print-columns p,.print-columns a{font-size:10pt;line-height:1.28}.print-columns p{margin:2pt 0}';
const detailPrintStyle='.sheet figure.swan-detail{display:block;padding:7pt}.sheet figure.swan-detail>svg{height:122pt}.swan-detail figcaption{font-size:10pt;line-height:1.35}';
const printFile=process.env.ORIGAMI_PRINT_HTML||path.resolve(src,'../build/booklet.html');
fs.mkdirSync(path.dirname(printFile),{recursive:true});
fs.writeFileSync(printFile,header+'<style>'+font+printStyle+detailPrintStyle+'</style></head><body>'+pages.join('')+'</body></html>');
// Build the published course records and assets used by the Roc handlers.
const appDir=process.env.ORIGAMI_ROC_APP||path.resolve(src,'../roc/app'),pub=path.join(course,'support/public');
fs.mkdirSync(pub,{recursive:true});
fs.writeFileSync(path.join(pub,'first-folds.html'),standalone);
fs.writeFileSync(path.join(pub,'studio.css'),"@font-face{font-family:Bricolage;src:url('/assets/heading-latin.woff2') format('woff2');font-weight:200 800;font-display:swap}"+read('layout.css'));
fs.copyFileSync(path.join(src,'cover.webp'),path.join(pub,'cover.webp'));
fs.copyFileSync(path.join(src,'heading-latin.woff2'),path.join(pub,'heading-latin.woff2'));
const motionFields=['from','to','first','only','behind','tag','tuck','open','depthStudy','beforeLabel','flip','pockets','reopen','captions','squash'];
const motionModels=lessons.map(({id,title,color,light,steps})=>({id,title,color,light,steps:steps.map(step=>Object.fromEntries(motionFields.filter(k=>k in step).map(k=>[k,step[k]])))}));
const coordinates=baseLessons.slice(0,baseLessons.indexOf('const lessons ='))+'\n'+baseLessons.slice(baseLessons.indexOf('function diagramCaption('));
const interactive=[coordinates,'const lessons='+JSON.stringify(motionModels)+';',geo,read('state.js'),read('controls.js'),read('depth-controls.js'),read('hosted.js')].join('\n');
fs.writeFileSync(path.join(pub,'player.js'),interactive);
fs.writeFileSync(path.join(pub,'teller-orbit.js'),tellerViewer+'\ninstallTellerViewer();');
fs.writeFileSync(path.join(appDir,'chrome.html'),sprites+'<a href="#content" class="skip">Skip to lesson content</a>');
vm.runInContext("const hosted=true;const saved={where:{},done:[],last:''};"+read('state.js').slice(read('state.js').indexOf('const icon='))+views,env);
const downloads='<section class="offline-links"><h2>Fold offline</h2><p><a href="/assets/booklet.pdf" download="Fold-along booklet.pdf">Save the illustrated booklet (PDF)</a></p><p><a href="/assets/first-folds.html" download="Your first folds.html">Save the interactive desktop course (HTML)</a></p></section>';
const nativeGuide=referenceGuide('native').replace('</main>',downloads+'</main>');
const guideCtx='{{%\nCtx : { has_origin : Bool, return_url : Str, example_suffix : Str }\n%}}\n';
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
 return {slug:m.id,next_slug:lessons[idx+1]?.id||'',title:m.title,order:String(idx+1),intro:m.intro,skill:m.skill,prep:m.prep,goal:m.goal,proof:m.proof,
 steps:m.steps.map((s,i)=>{
   const stem=m.id+'-'+(i+1);
   fs.writeFileSync(path.join(pub,stem+'-before.svg'),diagram(m,i,0,{arrows:true}));
   fs.writeFileSync(path.join(pub,stem+'-after.svg'),diagram(m,i,1));
   if(s.squash)fs.writeFileSync(path.join(pub,stem+'-open.svg'),diagram(m,i,.5));
   const screen=vm.runInContext('studio(lessons['+idx+'],'+(i+1)+')',env);
   let aids=m.id==='swan'?vm.runInContext('swanCloseup(lessons['+idx+'],'+i+')',env):'';
   if(foldDepth.available(m,i)){
     fs.writeFileSync(path.join(pub,stem+'-depth-1-side.svg'),foldDepth.draw(m,i,{pose:1,camera:1}));
     for(const pose of [0,1,2])fs.writeFileSync(path.join(pub,stem+'-depth-'+pose+'.svg'),foldDepth.draw(m,i,{pose,camera:0}));
   }
   if(s.tuck)aids=screen.match(/<div class="inline-pocket">[\s\S]*?<\/div>/)[0];
   return {number:i+1,name:s.name,action:s.action,check:s.check,recovery:s.fix,revisit:earlierFoldLink(m,i+1,'native'),before:'/assets/'+stem+'-before.svg',after:'/assets/'+stem+'-after.svg',middle:s.squash?'/assets/'+stem+'-open.svg':'',middle_caption:s.squash?diagramCaption(s,.5):'',before_caption:diagramCaption(s,0),after_caption:diagramCaption(s,1),board_label:s.beforeLabel||(s.open?'Closed cup':'Stripes move'),direction:s.behind?'Fold behind':s.tuck?'Tuck inside':'',aids,depth_study:depthPanel(m,i,true)};
 })};
});
const types='Course :: [].{\n\nFold : { number : U64, name : Str, action : Str, check : Str, recovery : Str, revisit : Str, before : Str, after : Str, middle : Str, middle_caption : Str, before_caption : Str, after_caption : Str, board_label : Str, direction : Str, aids : Str, depth_study : Str }\nModel : { next_slug : Str, slug : Str, title : Str, order : Str, intro : Str, skill : Str, prep : Str, goal : Str, proof : Str, steps : List(Fold) }\n\nmodels : List(Model)\nmodels = ';
fs.writeFileSync(path.join(appDir,'Course.roc'),types+rocVal(records)+'\n}\n');
