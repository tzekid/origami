// With the top-right corner fixed, folding the top edge onto the right edge
// reflects the top-left corner to (width,width). Only y > width is excess.
const printerPaperNote='Printer paper? Hold the top-right corner. Fold the whole short top edge onto the right edge. Crease where the strip meets the triangle’s lower edge. Open the sheet flat and remove the strip along that line.';
const printerPaperGuideLabel='Make a square from printer paper';

function squarePaperGuide(){
 const ink='#29463f',paper='#ecf2e8',flap='#bcd5c7',strip='#f4dfbb';
 const path=(d,attrs='')=>'<path d="'+d+'" fill="none" stroke="'+ink+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" '+attrs+'/>';
 const polygon=(points,fill)=>'<polygon points="'+points+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="1.7" stroke-linejoin="round"/>';
 const dot=(x,y,open)=>'<circle cx="'+x+'" cy="'+y+'" r="4" stroke="'+ink+'" stroke-width="1.6" fill="'+(open?'white':ink)+'"/>';
 const label=(x,y,words,align='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+ink+'" font-family="Arial,sans-serif" font-size="15">'+words+'</text>';
 const svg=(height,drawing)=>'<svg viewBox="0 0 320 '+height+'" width="320" height="'+height+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+drawing+'</svg>';
 const picture=(art,caption)=>'<figure class="square-paper-picture">'+art+'<figcaption>'+caption+'</figcaption></figure>';
 const x=18,y=12,w=100,h=w*297/210;
 // Each stripe ends at the diagonal hinge, inside the moving triangle.
 const stripes=[-72,-44,-16,12,40,68].map(offset=>{
   const startX=x+Math.max(0,-offset),startY=y+Math.max(0,offset);
   return path(`M${startX} ${startY}L${x+(w-offset)/2} ${y+(w+offset)/2}`,'style="stroke:#769387;stroke-width:1.3"');
 }).join('');
 const start=svg(166,
   '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+paper+'" stroke="'+ink+'" stroke-width="1.7"/>'+
   stripes+path('M18 12H118V112','style="stroke-width:3"')+path('M118 12L18 112','stroke-dasharray="5 4"')+
   path('M23 17 Q32 84 111 108 M104 100L111 108 100 109')+dot(18,12,false)+dot(118,112,true)+
   path('M123 12h19')+label(148,18,'Hold this corner')+
   path('M123 112h19')+label(148,108,'Top-left tip')+label(148,127,'lands here'));
 function folded(width,height,name,left){
   const w=90,h=w*height/width,top=9,right=left+w,edge=top+w,bottom=top+h;
   return '<g data-sheet="'+name+'">'+polygon(`${left},${edge} ${right},${edge} ${right},${bottom} ${left},${bottom}`,strip)+
     polygon(`${right},${top} ${right},${edge} ${left},${edge}`,flap)+
     path(`M${left} ${edge}H${right}`,'style="stroke-width:3"')+
     label(left+w/2,edge+18,'Strip','middle')+label(left+w/2,163,name,'middle')+'</g>';
 }
 const compare=svg(173,folded(210,297,'A4',36)+folded(8.5,11,'US Letter',194));
 const square=svg(157,
   polygon('22,10 115,10 115,103 22,103',paper)+path('M115 10L22 103','style="stroke-width:1"')+
   polygon('22,110 115,110 115,148.5 22,148.5',strip)+label(52,37,'Keep','middle')+label(68.5,136,'Strip','middle')+
   polygon('183,18 273,108 183,108',flap)+path('M186 29v76h75','style="stroke-width:1"')+
   path('M202 130L183 108 M185 117L183 108 192 112')+label(226,145,'Loose corners meet','middle'));
 return '<div class="square-paper-guide"><h3>Make a square from A4 or US Letter paper</h3>'+
   '<p>A4 makes a 21 cm square. US Letter makes an 8½ inch square. Start with one short edge at the top and the long sides running down the table.</p>'+
   '<ol class="square-paper-stages"><li><h4>Match the top edge to the right edge</h4>'+
   '<p>Hold the top-right corner still. Swing the top-left corner down until the whole short top edge lies along the right edge. The moving tip lands partway down that side. Run a finger down the two aligned edges. If a gap opens, ease the fold open and try again. Press the diagonal only when the edges meet all along.</p>'+
   picture(start,'The striped flap folds over the diagonal running from the held corner to the left side. The two aligned edges lie on the right.')+'</li>'+
   '<li><h4>Mark the strip below the triangle</h4><p>Keep the triangle folded. Feel along its straight lower edge. Below it, the paper is only one layer thick. Fold that strip back along the straight edge, press across, then bend it the other way to sharpen the mark.</p>'+
   picture(compare,'The trim crease runs straight across the full width of the sheet. A4 leaves an 8.7 cm strip. US Letter leaves a narrower 2½ inch strip.')+'</li>'+
   '<li><h4>Remove the strip and check the square</h4><p>Open the sheet flat. Cut along the straight crease across the sheet, or tear slowly along it with both thumbs close to the tear. Set the strip aside. The diagonal crease stays in the large piece.</p>'+
   picture(square,'Bring the top-right corner to the bottom-left without pressing another crease. The loose corners and both pairs of edges should line up with no overhang. Open the square to begin your lesson.')+'</li></ol></div>';
}
