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
    {name:'Lower only the front tip',action:'Rub the two top tips apart. Bring the one facing you down over the shelf. Leave the other tip pointing up.',check:'One loose tip still stands above the rim. One triangular flap lies on the front.',fix:'If both tips came down, raise them together. Slip a fingertip between their edges and lower just the front one.',from:T,to:[0,1-2*rim],only:'front',inspect:true},
    {name:'Fold the back tip away',action:'Lift the model slightly and bend the remaining top point away from you, down over the back edge. Flatten the crease.',check:'Feel one triangular flap on each outside face. The top edge is straight.',fix:'If both flaps are on the same side, lift the last tip and fold it to the opposite side.',from:T,to:[0,1-2*rim],only:'back',behind:true},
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
    {name:'Tuck the left tip inside',action:'Steady the lower half with your other hand. Bend the left wing’s top half toward you. Lift the pocket lip from step 2, slip the wing tip underneath and slide it toward the bottom point. Flatten.',check:'The upper-left wing tip is hidden. The right wing still reaches the top.',fix:'If the tip sits on the outside, lift it back out. Slip a finger behind the pocket lip, then feed the tip into that same gap.',from:T,to:O,only:'left',tuck:true},
    {name:'Tuck the right tip inside',action:'Bend the right wing’s loose tip down and feed it through the same pocket opening. Smooth both sides.',check:'Both tucked tips are inside. The upper half has one exposed back layer.',fix:'If the pocket pulls apart, return just the right wing to the top. Ease its tip under the lip again without unfolding the left side.',from:T,to:O,only:'right',tuck:true}
   ]}
];
