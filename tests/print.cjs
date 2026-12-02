const {chromium}=require(process.env.ORIGAMI_PLAYWRIGHT||'playwright');
const path=require('path'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
 const p=await b.newPage();
 await p.goto(pathToFileURL(process.argv[2]||path.resolve(__dirname,'../build/booklet.html')).href);await p.evaluate(()=>document.fonts.ready);
 await p.pdf({path:process.argv[3]||path.resolve(__dirname,'../dist/Origami/Fold-along booklet.pdf'),printBackground:true,preferCSSPageSize:true});
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
