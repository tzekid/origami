// Every coordinate is on the same square, point-up on the table.
const L = [-1, 0], R = [1, 0], T = [0, -1], B = [0, 1], O = [0, 0];
const rim = 2 - Math.SQRT2, side = Math.SQRT2 - 1;
const lessons = [
  {id:'dog', title:'Puppy face', skill:'Match corners', color:'#CE8054', light:'#FFF1D9',
   intro:'Fold a pair of floppy ears. Small differences give each face its own expression.',
   prep:'Turn a square like a diamond. Put the white side up if the sides are different. The point nearest you will become the chin.',
   goal:'Two ears hang down beside a face with a short, flat chin. Add eyes and a nose with a pencil if you like.',
   proof:'Hold the face by the chin. Both ears hang down and the chin has a short, flat edge.',
   steps:[
    {name:'Make a downward triangle', action:'Bring the far point to the point nearest you. Match the tips, then press the fold from the middle out to both ends.', check:'The long, closed edge is farthest from you. The two loose tips point toward you.', fix:'If the tips point away from you, turn the whole triangle on the table until they face you.', from:T,to:B, first:true},
    {name:'Fold the left ear',action:'Take the whole left corner, both layers together. Swing it down past the sloping edge so its point hangs beside the face. Press when you like its angle.',check:'One ear hangs toward you on the left. The right corner still points out.',fix:'If the ear covers the middle of the face, lift just that ear and move its point farther left.',from:L,to:[-.72,.58]},
    {name:'Give it a second ear',action:'Bring the whole right corner down. Aim its point about as far down as the left ear. A little difference is fine.',check:'The two ear tips sit on either side of the longer middle point.',fix:'Leave the first ear alone. Reopen the right ear and line its tip up with the first before you press.',from:R,to:[.72,.58]},
    {name:'Shorten the chin',action:'Lift the face slightly. Bend both layers of the long bottom point away from you, behind the face. Flatten the new short edge.',check:'The lowest point in the middle is now a short, straight chin.',fix:'If a triangle shows on the front of the chin, unfold it and bend it to the back.',from:B,to:[0,.56],behind:true}
   ]},
  {id:'cup', title:'Paper cup',skill:'Separate a layer',color:'#3D938B',light:'#EDF7E4',
   intro:'Turn overlapping flaps into a little cup that can hold a folded scrap.',
   prep:'Use a square, white side up if it has one. Set one point toward you. Keep a small dry paper scrap nearby for the final check.',
   goal:'A cup with a wide mouth and a narrow, closed bottom. Use it for something dry.',
   proof:'Drop a scrap into the main opening. Hold the cup upright for five seconds. The scrap stays inside.',
   steps:[
    {name:'Make an upward triangle',action:'Bring the point nearest you to the far point. Match the tips and smooth the crease.',check:'The closed edge is nearest you. Two loose points sit together at the top.',fix:'Feel along the long edge. If it opens, turn the paper until the closed edge is nearest you.',from:B,to:T,first:true},
    {name:'Cross the left corner',action:'Take both layers of the lower-left corner to the right sloping edge. Slide the tip until the upper edge of the flap runs parallel to the long edge nearest you. Then press.',check:'The flap has a level upper edge, like a small shelf.',fix:'If the shelf tilts, lift the left flap and slide its tip up or down the right edge before creasing again.',from:L,to:[side,-rim]},
    {name:'Meet the other end',action:'Bring both layers of the lower-right corner across. Touch its tip to the left end of the level shelf.',check:'The flaps overlap. Their upper edges sit at the same height.',fix:'Find the left end of the first flap’s level edge with a fingertip. Bring the right corner to that fingertip.',from:R,to:[-side,-rim]},
    {name:'Lower only the front tip',action:'Rub the two top tips apart. Bring the one facing you down over the shelf. Leave the other tip pointing up.',check:'One loose tip still stands above the rim. One triangular flap lies on the front.',fix:'If both tips came down, raise them together. Slip a fingertip between their edges and lower just the front one.',from:T,to:[0,1-2*rim],only:'front',depthStudy:'cup-tip'},
    {name:'Fold the back tip away',action:'Find the rear tip standing behind the lowered front flap. Lift the model slightly, bend that tip away from you over the back edge, and flatten the crease.',check:'Feel one triangular flap on each outside face. The top edge is straight.',fix:'At the start, if both tips stand up, both are stacked on the front, or the front tip stands instead of the rear one, bring both tips upright. Rub them apart. Fold only the tip facing you onto the front and leave the rear tip upright. If you just bent the rear tip forward, lift only that tip and fold it behind. One flap on each outside face means this fold is complete.',from:T,to:[0,1-2*rim],only:'back',behind:true},
    {name:'Open the main pocket',action:'At the middle of the top rim, slip a finger between the front and back walls. Gently press the side corners toward one another to open the mouth.',check:'Your finger reaches the deep middle space. Try the dry scrap.',fix:'A shallow pocket sits under an outside flap. Withdraw your finger and try the gap between the two full walls at the rim.',open:true}
   ]},
  {id:'mark',title:'Corner bookmark',skill:'Tuck into a pocket',color:'#8580C3',light:'#F8F0DE',
   intro:'Make a pocket that slips over a page corner and holds your place.',
   prep:'Place a square white side up, with a point toward you. A book or a second sheet gives you a page corner to try at the end.',
   goal:'A flat square with one pocket that slides over the corner of a page.',
   proof:'Slip a page corner fully into the wide opening. Close and reopen the book. The bookmark stays on the corner.',
   steps:[
    {name:'Make the base triangle',action:'Bring the near point to the far point. Match the tips and flatten the fold. Keep the long closed edge nearest you.',check:'Two loose tips point away from you. The base is closed.',fix:'If the long edge is far away, turn the whole triangle so the long edge is near you.',from:B,to:T,first:true},
    {name:'Make the pocket flap',action:'Take only the front tip at the top down to the middle of the long edge. Keep the rear tip upright. Press the fold.',check:'A small triangle points toward you on the front. One point still sticks up behind it.',fix:'If there is no tall point behind the flap, unfold and separate the two top tips.',from:T,to:O,only:'front',tag:'pocket'},
    {name:'Lift the left wing',action:'Bring the whole left corner to the tall point at the top. Match the two tips before pressing.',check:'The left side is folded in. The right corner still sticks out.',fix:'If the little pocket flap moves, put it back against the base. Lift only the left corner.',from:L,to:T,tag:'left'},
    {name:'Lift the right wing',action:'Fold the whole right corner up to the same tall point. The two wings meet along the middle.',check:'You have a diamond. Two folded wings lie side by side on the front.',fix:'If the wings cross, reopen the last wing and match its inner edge to the middle seam.',from:R,to:T,tag:'right'},
    {name:'Tuck the left tip inside',action:'Steady the lower half. Bend the left wing’s top half toward you. Lift the pocket lip, slide the tip underneath toward the bottom point, then flatten.',check:'The upper-left wing tip is hidden. The right wing still reaches the top.',fix:'If the tip sits on the outside, lift it back out. Slip a finger behind the pocket lip, then feed the tip into that same gap.',from:T,to:O,only:'left',tuck:true},
    {name:'Tuck the right tip inside',action:'Bend the right wing’s loose tip down and feed it through the same pocket opening. Smooth both sides.',check:'Both tucked tips are inside. The upper half has one exposed back layer.',fix:'If the pocket pulls apart, return just the right wing to the top. Ease its tip under the lip again without unfolding the left side.',from:T,to:O,only:'right',tuck:true}
   ]}
];

const fanLesson = {
  id: 'fan', title: 'Pleated hand fan', skill: 'Alternate ridges and valleys',
  color: '#A25A72', light: '#FFE7CD',
  intro: 'Fold a stack of equal strips, then turn the creases into a fan you can open and close.',
  prep: 'Use a square of ordinary paper, about 15 cm across. Lay an edge nearest you. Either side can face up. Keep the same edge nearest you through the whole lesson.',
  goal: 'Eight pleated panels spread at one end while your fingers hold the other end together.',
  proof: 'Pinch the near end. Close and reopen the far end twice. The seven creases keep their zigzag order. Wave the open fan gently toward your cheek to feel the air.',
  steps: [
    {name:'Fold the square in half', action:'Bring the right edge to the left edge. Match both pairs of corners. Press the fold from the middle out and leave it folded.', check:'You have a tall rectangle. The long closed edge is on the right.', fix:'If your rectangle is wider than it is tall, open it and bring the right edge straight across to the left.', beforeLabel:'Right half moves'},
    {name:'Halve the folded stack', action:'Hold the left edge still. Bring the closed right edge across to it, taking both layers together. Press the new fold and leave the stack closed.', check:'The tall strip is now one quarter of the square’s width. Its long edges match.', fix:'If a flap sticks out, reopen only the last fold. Hold both layers together at the right edge as you fold.', beforeLabel:'Both layers move'},
    {name:'Halve it once more', action:'Bring the right edge of the whole stack to its left edge again. Match the edges, then press through the stack along its full length.', check:'You have a narrow upright strip, with eight layers stacked together.', fix:'If the layers slide, align the near corners first. Hold them still while you match the far corners.', beforeLabel:'Whole stack folds'},
    {name:'Open the square', action:'Undo the last fold, then the one before it, then the first fold. Keep the same edge nearest you. Smooth the paper enough to see the creases.', check:'Seven lines run from the near edge to the far edge. Trace across the near edge and count eight equal strips.', fix:'If just one line is faint, match the neighboring lines on either side of it, press the missing crease, then reopen. At an outer strip, use the paper edge as one of those lines.', beforeLabel:'Unfold three times', captions:['Open the folds in reverse order.','Open the folds in reverse order.','Eight strips are separated by seven creases.']},
    {name:'Make four ridges', action:'Count from the left. Lift creases 1, 3, 5 and 7 into ridges. Let the others dip. Some precreases will bend back the other way. Press along the folds as you draw the sides together.', check:'Look straight at the near edge. The eight strips go up, down, up, down, making four peaks with three low creases between them.', fix:'If two neighboring creases both rise, lay that part open. Lift only the odd-numbered creases, counting from the left. Let the crease between them dip.', beforeLabel:'Lift alternate creases', captions:['Long dashes with dots mark ridges. Short dashes mark valleys. The line below shows the near edge.','The lower drawing shows the near edge seen end-on.','Count four peaks in the lower drawing of the near edge.']},
    {name:'Pinch and spread', action:'Gather the near ends of all eight strips into one hand. Hold about a thumb’s width of paper there. Use your free hand to ease the far ends apart until the fan opens comfortably.', check:'The near end stays narrow in your hand. The free ends spread and the folds still run all the way to your grip.', fix:'If the whole sheet opens flat, close the pleats again. Pinch every layer at the near end before easing the far end apart.', beforeLabel:'Grip the near end', captions:['Grip the near end at the short line.','Keep the near end pinched. The opening is shown schematically.','The example shows the spread schematically. Hold the narrow end at the short line.']}
  ]
};


lessons.push(fanLesson);

const tellerLesson = (() => {
  const corner=(name,action,check,fix,from)=>({name,action,check,fix,from,to:[0,0],beforeLabel:'Move the striped corner'});
  const crease=(name,action,check,fix,from,to)=>({name,action,check,fix,from,to,reopen:true,beforeLabel:'Fold, then unfold',captions:['Fold, press, then open.','The paper folds closed, then opens again.','The paper lies flat with a new crease.']});
  const flip=(name,action,check,fix,grip)=>({name,action,check,fix,flip:true,beforeLabel:'Turn the whole model',captions:['Lift the '+grip+' and turn the whole model.','Turn the whole model as one piece.','The reverse face is now uppermost.']});
  return {id:'teller',title:'Fortune teller',skill:'Turn over a layered model',color:'#518F8B',light:'#F7E5CB',
    intro:'Fold two sets of four corners, then open a pocket for each thumb and index finger.',
    prep:'Use a thin square about 15–20 cm wide. Set one straight edge toward you, with the lighter face up if the sides differ. The near edge stays near you when you turn the model over.',
    goal:'Four fingertip pockets move together. You can switch which way the middle opens.',
    proof:'Face the four square flaps toward you with any edge nearest you. Slide your thumbs under the near pair and your index fingers under the far pair. Start with your fingertips together. Open one way, bring the tips together, then open the other way. Each finger keeps its own pocket.',
    steps:[
      crease('Mark the middle from side to side','Bring the right edge to the left edge. Match the corners, press, then open the square.','One crease runs from the middle of the far edge to the middle of the near edge.','If the two edges missed each other, open the fold and match the corners before pressing again.',[1,0],[-1,0]),
      crease('Cross the first crease','Bring the far edge to the near edge. Press, then open the square again.','The two creases cross at the center. Feel the crossing with a fingertip.','If you only find one crease, open the square and fold across the first crease.',[0,-1],[0,1]),
      corner('Bring in the far left corner','Fold the far left corner to the crossing. Leave it there.','One triangular flap covers the far left part of the square.','Trace both creases back to their crossing. The loose tip belongs exactly there.',[-1,-1]),
      corner('Bring in the far right corner','Bring the far right corner to the same crossing. Keep the first corner in place.','The two tips meet. The flap edges touch along the far half of the center crease.','Lift the last flap if it overlaps the first. Line up its tip again.',[1,-1]),
      corner('Bring in the near right corner','Fold the near right corner to the same center point.','Three loose tips meet at the center. The near left corner still sticks out.','If another flap lifts, hold its tip at the crossing while folding the near right corner.',[1,1]),
      corner('Finish the first four corners','Bring the near left corner to the center.','Four triangular flaps meet in a diamond with points toward you, away, left and right.','If one tip hides the others, reopen that flap and bring only its point to the center.',[-1,1]),
      flip('Turn the whole diamond over','Hold the flaps against the paper. Lift the right point, turn the whole model over like a page and lay it down. Keep the near point toward you.','The four loose tips are against the table. The face nearest your eyes has no loose tip in the middle.','If the four flaps still face you, turn the whole model over. If a flap fell open, put its point back in the center first.','right point'),
      corner('Bring the far point to the center','Take all the layers at the far point to the middle of the diamond.','One triangular flap lies on this face. The near, left and right points still stick out.','If an old flap opens, put it back underneath. Lift the full thickness at the far point.',[0,-1]),
      corner('Bring in the right point','Fold the whole right point to meet the far tip at the center.','Two new points meet on this face.','Check that the right tip reaches the center without sliding across the first flap.',[1,0]),
      corner('Bring in the near point','Bring every layer at the point nearest you to the same center.','Only the left point still sticks out.','Run a finger under the near point before moving it so you take every layer.',[0,1]),
      corner('Finish the second four corners','Bring the whole left point in. Match its tip to the other three.','The model is a smaller square with a straight edge nearest you. Four triangular flaps meet in the center.','If the outside looks uneven, adjust only the last flap before pressing.',[-1,0]),
      crease('Loosen the first hinge','Bring the far edge of the small square to the near edge with the triangles inside. Press the fold, then open it.','The far and near halves can close like a book. The four triangular flaps still face you.','If one flap comes up on its own, hold it against the square and move the whole half.',[0,-.5],[0,.5]),
      crease('Loosen the crossing hinge','Bring the right edge of the small square to the left edge. Press and open again.','The whole model now bends in either direction across its middle.','If it bends easily only one way, open it flat and crease it in the other direction.',[.5,0],[-.5,0]),
      flip('Find the square pocket flaps','Keep the near edge toward you and turn the whole square over like a page again. Find the four small square flaps.','Four square panels meet at the center, one in each quarter. Each has a loose inner corner.','If you see four triangular points, turn the square over. The finger pockets are on the square-panel side.','right edge'),
      {name:'Fit your four fingertips',action:'Lift each square’s loose inner corner. Slide one fingertip underneath toward the outer corner. Put thumbs in the near pair and index fingers in the far pair. Bring your fingertips together to lift the puppet.',check:'Each fingertip has its own pocket. Bring the tips together, then ease your hands apart. Close again and separate thumbs from index fingers.',fix:'Slip your fingers out and lay the folded square flat if needed. If four triangles face you, turn the whole model over. Find four square flaps with loose inner corners. If the squares already face you and a finger slips, keep that face up. Lift that square’s loose inner corner and slide the fingertip underneath toward its outer corner.',pockets:true,beforeLabel:'Enter from the center',captions:['Slide under each square flap, starting at the center.','Square-flap side. The inset shows where your fingertip goes.','Square-flap side. The inset shows where your fingertip goes.']}
    ]};
})();

lessons.push(tellerLesson);

const houseLesson={
 id:'house',title:'Flat house',skill:'Open and squash a pocket',color:'#A96442',light:'#F8E5C5',
 intro:'Open two little pockets into a roof. The first eave gives you a guide for the second.',
 prep:'Place a square with one straight edge nearest you. Start lighter side up if the sides differ. The roof and wall shapes work with single-color paper too.',
 goal:'A flat house with a short, level roof ridge. The eaves stick out equally beyond the walls.',
 proof:'Lay the house flat. Trace up each outside wall until your finger reaches the eave projecting over the bare table. Both eaves should reach about one wall panel beyond the wall, at the same height.',
 steps:[
 {name:'Mark the horizontal middle',action:'Bring the far edge to the near edge. Match the corners, press, then open the square.',check:'A crease goes across the middle from left to right.',fix:'If your crease runs toward you, turn the square a quarter turn.',from:[0,-1],to:[0,1],reopen:true,beforeLabel:'Fold, then open'},
 {name:'Bring the far edge in',action:'Bring the far edge to the middle crease. Match it along its length, press, and leave the flap down.',check:'The loose edge of the flap lies on the middle crease. The near half of the square is still open.',fix:'If an edge passes the middle crease, lift the flap and line its edge up with the crease.',from:[0,-1],to:[0,0]},
 {name:'Meet it with the near edge',action:'Fold the near edge up to touch the first flap’s loose edge. Keep both flaps flat.',check:'You have a wide rectangle. Two loose edges meet in a horizontal seam.',fix:'If they overlap, lift the near flap and bring its edge just to the other edge.',from:[0,1],to:[0,0]},
 {name:'Mark a line down the middle',action:'Bring the right end of the rectangle to the left end like closing a book. Press and reopen it.',check:'The new crease crosses the horizontal seam at its middle.',fix:'If one narrow flap came loose while you folded, put it back and take the whole right end.',from:[1,0],to:[-1,0],reopen:true,beforeLabel:'Fold, then open'},
 {name:'Turn the rectangle over',action:'Hold the narrow flaps closed. Lift the right end and turn the whole rectangle over. Keep the near edge nearest you.',check:'The horizontal meeting edges are against the table. The vertical middle crease is still there.',fix:'If the two loose flaps face you, turn the rectangle over again.',flip:true,beforeLabel:'Turn the whole rectangle'},
 {name:'Fold the left side in',action:'Bring the whole left edge to the vertical center crease. Press both layers together.',check:'The new flap has two small panels, one above the other. The right end still sticks out.',fix:'If just one thin flap moved, unfold it and lift the full left edge.',from:[-1,0],to:[0,0]},
 {name:'Fold the right side in',action:'Bring the whole right edge to meet the left flap at the center.',check:'Four small squares face you. A short horizontal lip crosses each side halfway down.',fix:'If the door edges cross, lift the last flap and bring it only to the middle.',from:[1,0],to:[0,0]},
 {name:'Open the left roof pocket',action:'Hold the lower-left wall flat. Slide a fingertip up the wall until it catches the horizontal lip. Slip underneath toward the closed far corner. Spread the pocket left and press its ridge down over the wall edge.',check:'A triangular eave reaches left. Its bottom edge is level with the lip on the untouched right side.',fix:'If the whole door swings open, put its inner edge back in the middle. Hold the lower panel still and enter only the upper pocket. Reopen a crooked pocket before pressing it flat again.',squash:'left',depthStudy:'roof-pocket',beforeLabel:'Enter the left pocket',captions:['Slip in at the horizontal lip, above the left wall.','Angled schematic. Hold the lower left wall flat. Lower the ridge onto its outer edge.','One level eave projects to the left. The right pocket is still closed.']},
 {name:'Match the right eave',action:'Keep the first eave flat. Hold the lower-right wall. Open the upper-right pocket at its horizontal lip, spread it right and press its ridge down over the right wall edge.',check:'The two eaves reach equally far on either side. Their bottom edges form one straight line.',fix:'If one eave tilts, lift just that pocket back into a tent. Align the raised ridge with the wall edge, then flatten it.',squash:'right',depthStudy:'roof-pocket',beforeLabel:'Enter the right pocket',captions:['Enter the right lip. The finished left eave stays flat.','Angled schematic. Hold the lower right wall flat. Lower the ridge onto its outer edge.','Compare the height of both eaves across the middle.']},
 {name:'Show the front of the house',action:'Hold the roof and wall together. Turn the whole flat model over from right to left to see the front of the house.',check:'A wide roof with a short flat ridge sits above a rectangular wall. No pocket is standing open.',fix:'If one side of the roof lifts, turn back to the pocket side, press that eave flat, and turn the model over again.',flip:true,beforeLabel:'Turn the house over'}
 ]};
lessons.push(houseLesson);

function diagramCaption(step,phase){
 return step.captions?.[phase===0?0:phase===1?2:1]||'';
}

function middlePoseLabel(step){
 return step.middleLabel || (step.squash?'Open pocket':'');
}

function catalogMeta(model){
 return model.steps.length+' steps'+(model.catalogPaper?' · '+model.catalogPaper:'');
}
