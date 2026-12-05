const swanArt = (() => {
  // The starting diamond has diagonals of length 2. A long edge is aligned
  // with the spine by halving the angle between them, twice on each side.
  const narrowSlope = Math.tan(Math.PI / 16);
  const shoulder = 2 - Math.SQRT2;
  const narrowLanding = 1 - Math.hypot(shoulder, 2 - shoulder);
  const folds = [
    {from: [-1, 0], to: [1, 0], reopen: true},
    {from: [-1, 0], to: [0, 1 - Math.SQRT2]},
    {from: [1, 0], to: [0, 1 - Math.SQRT2]},
    {flip: true},
    {from: [-shoulder, shoulder - 1], to: [0, narrowLanding]},
    {from: [shoulder, shoulder - 1], to: [0, narrowLanding]},
    {from: [0, 1], to: [0,-1], tag: 'neck'},
    {from: [0,-1], to: [0,-.5], only: 'neck', tag: 'beak'},
    {turn: true},
    {from: [-.64,-.22], to: [-.64,.22], behind: true}
  ];
  const colorInk = '#334B50';
  const rad = degrees => degrees * Math.PI / 180;
  const lerp = (a,b,t) => a + (b-a)*t;
  const interpolate = (a,b,t) => a.map((n,i) => lerp(n,b[i],t));
  const flat = faces => faces.map(face => ({...face, p: face.p.map(([x,y])=>[x,y])}));
  const paper = [{p: [[0,-1],[1,0],[0,1],[-1,0]], face: false, tags: []}];
  function mapFaces(faces, transform) {
    return faces.map(face => ({...face, p: face.p.map(transform)}));
  }
  function quarterTurn([x,y], t) {
    const angle = -Math.PI * t / 2;
    return [x*Math.cos(angle) - y*Math.sin(angle), x*Math.sin(angle) + y*Math.cos(angle)];
  }
  function planarFold(faces, move, t) {
    if (move.turn) return mapFaces(faces, point => quarterTurn(point,t));
    if (move.flip) {
      // Start the lift gently so the half-time still shows a tilted sheet.
      const angle = Math.PI*t*t*(2-t);
      const flipped = mapFaces(faces, ([x,y])=>[x*Math.cos(angle),y,x*Math.sin(angle)]);
      return Math.cos(angle)>=0 ? flipped : flipped.reverse().map(f=>({...f, face: !f.face}));
    }
    if (move.reopen) t = 1-Math.abs(2*t-1);
    if (t===0) return faces;
    return foldFaces(faces,move,t).faces;
  }
  let frames;
  function planarFrames() {
    if (!frames) {
      frames = [paper];
      for (const move of folds) frames.push(flat(planarFold(frames.at(-1),move,1)));
    }
    return frames;
  }
  // A side profile of one closed body half. The neck and beak each swivel
  // about the point where the first transverse crease meets the paper edge.
  // At a new angle, the hinge across the paper bisects the incoming and
  // outgoing directions. Reflecting across it preserves the paper dimensions
  // and lets the outline of the stationary wing remain visible at every angle.
  function hinge(pivot, angle) {
    const normal = [Math.sin(angle), -Math.cos(angle)];
    return {from: pivot.map((v,i)=>v+.35*normal[i]), to:pivot.map((v,i)=>v-.35*normal[i])};
  }
  function reflect(point, crease) {
    const [a,b]=[crease.from,crease.to];
    const d=[b[0]-a[0],b[1]-a[1]], length=Math.hypot(...d);
    const n=d.map(v=>v/length), mid=interpolate(a,b,.5);
    const along=(point[0]-mid[0])*n[0]+(point[1]-mid[1])*n[1];
    return [point[0]-2*n[0]*along,point[1]-2*n[1]*along];
  }
  const root = [0,narrowSlope];
  const headRoot = [.75,narrowSlope*.25];
  let visibleHalf;
  function sidePose(neck, beak) {
    if (!visibleHalf) {
      const unfolded = mapFaces(planarFrames()[6], p=>quarterTurn(p,1));
      visibleHalf = unfolded.map(face=>splitFor(face,folds[9]).fixed).filter(Boolean);
    }
    const neckHinge = hinge(root,rad(90+43*neck));
    const beakHinge = hinge(headRoot,rad(90+39*beak));
    const onNeck = p => reflect(p,neckHinge);
    const onBeak = p => onNeck(reflect(p,beakHinge));
    const neckFaces = foldFaces(visibleHalf,{...neckHinge,tag:'neck'},1).faces;
    const faces = foldFaces(neckFaces,{
      from:onNeck(beakHinge.from),to:onNeck(beakHinge.to),only:'neck',tag:'beak'
    },1).faces;
    return {faces,root,headRoot:onNeck(headRoot),headTip:onBeak([1,0]),tail:[-1,0]};
  }
  const cameras = [
    ...Array(7).fill([0,0,90]), [0,-.5,155], [0,-.5,155], [-.5,0,170],
    [-.5,.1,178], [-.4,-.23,177], [-.35,-.23,173]
  ];
  function camera(index,t) {
    const c=interpolate(cameras[index],cameras[index+1],t);
    if(index===8) [c[0],c[1]]=quarterTurn([0,-.5],t);
    // Tilt the camera only during planar folds to show the lifting paper.
    return {cx:160-c[0]*c[2],cy:113-c[1]*c[2],s:c[2],tilt:index<10&&index!==8?.23*Math.sin(Math.PI*t):0};
  }
  function paint(f,model,view) {
    return shape(f.p.map(p=>project(p,view)), f.face ? model.color : model.light, colorInk,1.3);
  }
  // Paint stripes with their own face. Paper painted above it hides both the
  // face and its stripes, including where the folded beak covers the neck.
  function markedFaces(faces,model,view,select) {
    return faces.map(face=>{
      const marked=select(face);
      return paint(face,model,view)+(marked?hatchLayer(marked,view):'');
    }).join('');
  }
  function crease(a,b,view) {
    const path=(style)=>line2(project(a,view),project(b,view),style);
    return path('stroke="white" stroke-width="3"')+path('stroke="#435D5A" stroke-dasharray="3 3" stroke-width="1.3"');
  }
  function hold(point,view) {
    const [x,y]=project(point,view);
    return '<circle cx="'+x+'" cy="'+y+'" r="5" fill="none" stroke="white" stroke-width="4"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="none" stroke="'+colorInk+'" stroke-width="1.8"/>';
  }
  function turnArrow(start,control,end,size=9) {
    const dx=end[0]-control[0],dy=end[1]-control[1],l=Math.hypot(dx,dy),u=dx/l,v=dy/l;
    const d='M '+start.join(' ')+' Q '+control.join(' ')+' '+end.join(' ');
    return '<path d="'+d+'" stroke="white" stroke-width="5" fill="none"/><path d="'+d+'" stroke="'+colorInk+'" stroke-width="2.3" fill="none"/>'+
      shape([end,[end[0]-u*size+v*size*.44,end[1]-v*size-u*size*.44],[end[0]-u*size-v*size*.44,end[1]-v*size+u*size*.44]],colorInk,colorInk);
  }
  function headGuide(pose,view,arrow) {
    // The thin tab stays clear. The leader approaches the pinch from outside
    // the neck; neither an arrowhead nor a hold marker covers the paper.
    const [x,y]=project(pose.headRoot,view);
    const guide=(style)=>line2([x-21,y],[x-3,y],style);
    let svg=guide('stroke="white" stroke-width="4"')+guide('stroke="'+colorInk+'" stroke-width="1.7"');
    if(arrow) {
      // Follow the first third of the actual beak swing. At the end of the
      // full swing the tangent points up even though the beak points right.
      const a=project(pose.headTip,view),m=project(sidePose(1,.17).headTip,view),b=project(sidePose(1,.34).headTip,view);
      const control=m.map((v,i)=>2*v-(a[i]+b[i])/2);
      svg+=turnArrow(a,control,b,Math.min(8,view.s*.032));
    }
    return svg;
  }
  function diagramArt(model,index,t,opts) {
    const view=camera(index,t);
    if(index>=10) {
      const pose = index===10 ? sidePose(t,0) : sidePose(1,t);
      let svg=pose.faces.map(f=>paint(f,model,view)).join('');
      if(opts.hero) return svg;
      const bodyGrip = [-.70,.16]; // Exposed tail-side paper, clear of the folded neck.
      if(t===0 && opts.arrows) {
        const tag=index===10?'neck':'beak';
        svg=markedFaces(pose.faces,model,view,f=>f.tags.includes(tag)?f:null);
        if(index===11) return svg+headGuide(pose,view,true);
        const start=project(pose.headRoot,view);
        const end=project(sidePose(1,0).headRoot,view);
        // The destination may be outside the close starting view. Use a short
        // directional arc at the moving tip; the After still gives the angle.
        const travel=Math.hypot(end[0]-start[0],end[1]-start[1]);
        const limit=Math.min(1,55/travel);
        const stop=interpolate(start,end,limit);
        const bend=[start[0]-3,stop[1]];
        svg+=turnArrow(start,bend,stop);
      }
      return svg+(index===10?hold(bodyGrip,view):headGuide(pose,view,false));
    }
    const move=folds[index], before=planarFrames()[index];
    const faces=planarFold(before,move,t);
    let svg=t===0 && opts.arrows && move.from
      ? markedFaces(faces,model,view,f=>move.only&&!f.tags.includes(move.only)?null:splitFor(f,move).moving)
      : faces.map(f=>paint(f,model,view)).join('');
    if ((index===0&&t===1)||(index>=1&&index<=6)) {
      // Draw only the exposed portion of the center crease above the tips.
      // On the reverse face (step 4 onward) the full crease is visible until
      // the new folds arrive from the edges.
      let end=1;
      if(index===1&&t===1||index===2||index===3&&t<.5) end=1-Math.SQRT2;
      if(index===4&&t===1||index===5||index===6) end=narrowLanding;
      if(index===6&&t>0) end=-1;
      if(index!==3||t===0||t===1) svg+=crease([0,-1],[0,end],view);
    }
    if(t===0 && opts.arrows) {
      if(move.turn) {
        const a=project([.15,-.94],view), b=project([-.99,-.1],view);
        svg+=turnArrow(a,[b[0],a[1]-8],b);
      } else if(move.flip) {
        const a=project([.46,-.43],view),b=project([-.45,-.43],view);
        svg+=turnArrow(a,[160,a[1]-41],b);
      } else {
        const lines=foldFaces(before,move,0).lines;
        // Adjacent faces may divide a single crease into short segments.
        // Annotate its two outer endpoints so the whole hinge is visible.
        const direction=[move.from[1]-move.to[1], move.to[0]-move.from[0]];
        const along=p=>p[0]*direction[0]+p[1]*direction[1];
        const points=lines.flat().sort((a,b)=>along(a)-along(b));
        svg+=annot(view,move,points.length?[[points[0],points.at(-1)]]:[]);
      }
    }
    return svg;
  }
  function draw(model,index,phase,opts={}) {
    return '<svg viewBox="0 0 320 228" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+diagramArt(model,index,phase,opts)+'</svg>';
  }
  function bodySection(model) {
    // Cut across x=-.38, between the root and folded beak. The outside
    // neck layer crosses the same spine as the longer body panels. Lengths
    // are the actual half-widths here after the second pair of kite folds.
    const cutX=-.38;
    const bodyWidth=narrowSlope*(1-cutX), neckWidth=narrowSlope*(1+cutX);
    const spread=rad(20), scale=95/bodyWidth;
    const side=(sign,length,top)=>[159+sign*scale*length*Math.sin(spread),top+scale*length*Math.cos(spread)];
    const left=side(-1,bodyWidth,18),right=side(1,bodyWidth,18);
    const neckLeft=side(-1,neckWidth,12),neckRight=side(1,neckWidth,12);
    function outline(points,ink,width) {
      return '<polyline points="'+pointText(points)+'" fill="none" stroke="'+ink+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    function legend(text,x,y,to) {
      const align=x<159?'end':'start';
      const offset=x<159?5:-5;
      return line2([x+offset,y-4],to,'stroke="'+colorInk+'" stroke-width="1.3"')+
        '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" font-family="system-ui,sans-serif" font-size="14" fill="'+colorInk+'">'+text+'</text>';
    }
    const walls=[left,[159,18],right],neck=[neckLeft,[159,12],neckRight];
    const drawing=outline(walls,colorInk,4)+outline(neck,colorInk,6)+outline(neck,model.color,3)+
      legend('Body',90,89,side(-1,bodyWidth*.73,18))+legend('Folded neck',216,46,neckRight);
    return '<figure class="swan-detail"><svg viewBox="0 0 318 120" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+drawing+'</svg><figcaption><strong>How far do the body halves open?</strong> This cross-section shows a small gap at the bottom. The longer inside lines are the body. The shorter outer layer is the folded neck. Hold the body toward the tail and lift both sides of the neck together.</figcaption></figure>';
  }
  function detail(model,index) {
    if(index===10) return bodySection(model);
    if(index!==7 && index!==11) return '';
    const folding=index===7;
    const title=folding?'Which tip folds back?':'Where does the beak open?';
    const note=folding
      ? 'The two tips start together. Stripes show the narrow top flap. After folding, its tip points down while the wider tail still points up behind it.'
      : 'The short line points to the bend. Hold the middle of the long neck below it. The arrow shows the start of the swing. Only the striped beak turns to the right.';
    const center=folding?[0,-.75]:[.202,-.446];
    const scale=folding?240:383;
    const view={cx:76-center[0]*scale,cy:70-center[1]*scale,s:scale};
    const cells=[0,1].map((phase,i)=>{
      const pose=folding?null:sidePose(1,phase);
      const faces=folding?planarFrames()[7+phase]:pose.faces;
      const select=(!folding||phase===1)?f=>f.tags.includes('beak')?f:null
        :f=>f.tags.includes('neck')?splitFor(f,folds[7]).moving:null;
      let body=markedFaces(faces,model,view,select);
      if(folding && phase===0) body+=crease([-narrowSlope/4,-.75],[narrowSlope/4,-.75],view);
      if(!folding) body+=headGuide(pose,view,phase===0);
      const x=2+i*162;
      return '<svg x="'+x+'" y="2" width="152" height="140" viewBox="0 0 152 140" overflow="hidden"><rect width="152" height="140" rx="5" fill="#F2F1E8"/>'+body+'</svg>'+
        '<text x="'+(x+76)+'" y="160" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="'+colorInk+'">'+(i?'After':'Before')+'</text>';
    });
    return '<figure class="swan-detail"><svg viewBox="0 0 318 169" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+cells.join('')+'</svg><figcaption><strong>'+title+'</strong> '+note+'</figcaption></figure>';
  }
  return {draw,detail,planarFrames,sidePose};
})();
