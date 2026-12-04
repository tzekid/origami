const {chromium}=require(process.env.ORIGAMI_PLAYWRIGHT||'playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

async function main(){
 const input=path.resolve(process.argv[2]||path.join(__dirname,'../build/booklet.html'));
 const booklet=process.argv[3]||path.join(__dirname,'../dist/Origami/Fold-along booklet.pdf');
 const packetDir=process.argv[4];
 const browser=await chromium.launch({executablePath:process.env.ORIGAMI_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
   const page=await browser.newPage();
   async function render(source,destination,tagged){
     await page.goto(pathToFileURL(source).href);
     await page.evaluate(()=>document.fonts.ready);
     const designedPages=await page.locator('body > section').count();
     const pdf=await page.pdf({path:destination,printBackground:true,preferCSSPageSize:true,tagged});
     const printedPages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
     if(printedPages!==designedPages)throw Error(path.basename(destination)+': expected '+designedPages+' pages, produced '+printedPages);
   }
   await render(input,booklet,false);
   if(packetDir){
     await fs.mkdir(packetDir,{recursive:true});
     const ids=await page.locator('[data-model]').evaluateAll(sheets=>sheets.map(sheet=>sheet.dataset.model));
     if(!ids.length)throw Error('The printable booklet contains no lessons.');
     for(const id of ids){
       const name='lesson-'+id;
       await render(path.join(path.dirname(input),'lesson-packets',name+'.html'),path.join(packetDir,name+'.pdf'),true);
     }
   }
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exit(1);});
