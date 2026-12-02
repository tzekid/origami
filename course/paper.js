// A fold cuts planar faces along a perpendicular bisector. Each moving piece
// rotates about that crease. Faces retain their material side and layer history.
function splitFor(face, step) {
  const [x,y]=step.from, [u,v]=step.to;
  const len=Math.hypot(u-x,v-y), nx=(u-x)/len, ny=(v-y)/len;
  const mx=(x+u)/2, my=(y+v)/2;
  const distance=([a,b])=>(a-mx)*nx+(b-my)*ny;
  function clip(sign) {
    const pts=[];
    face.p.forEach((a,index)=>{
      const b=face.p[(index+1)%face.p.length], da=distance(a)*sign, db=distance(b)*sign;
      if(da>=-1e-8) pts.push(a);
      if(da*db < -1e-15) {
        const t=da/(da-db); pts.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
      }
    });
    let twiceArea=0;
    for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];twiceArea+=a[0]*b[1]-a[1]*b[0];}
    return Math.abs(twiceArea)>1e-8 ? {...face,p:pts} : null;
  }
  return {fixed:clip(1), moving:clip(-1), nx,ny,distance};
}
function foldFaces(faces,step,phase) {
  const still=[], moving=[], lines=[];
  for(const f of faces){
    if(step.only && !f.tags.includes(step.only)){still.push(f);continue;}
    const {fixed,moving:piece,nx,ny,distance}=splitFor(f,step);
    if(fixed)still.push({...fixed,tags:step.first?['back']:fixed.tags});
    if(!piece)continue;
    if(fixed){
      const onLine=piece.p.filter(p=>Math.abs(distance(p))<1e-7);
      if(onLine.length>=2)lines.push([onLine[0],onLine[onLine.length-1]]);
    }
    const angle=phase*Math.PI, c=Math.cos(angle), s=Math.sin(angle)*(step.behind?-1:1);
    const coords=piece.p.map(p=>{
      const d=distance(p);
      return [p[0]+nx*d*(c-1),p[1]+ny*d*(c-1),-d*s];
    });
    // The paper bends while a tip enters the pocket. Show a schematic insertion
    // and keep the unbent stationary wing on the outside at the endpoint.
    const tags=step.first?['front']:[...f.tags];
    if(step.tag)tags.push(step.tag);
    moving.push({...piece,p:coords,face:c<0?!f.face:f.face,tags});
  }
  const order=phase>.5?[...moving].reverse():moving;
  if(step.tuck && phase>.80){
    const at=still.findIndex(f=>f.tags.includes('pocket'));
    still.splice(at<0?0:at,0,...order);
    return {faces:still,lines};
  }
  return {faces:step.behind?[...order,...still]:[...still,...order],lines};
}
const square=()=>[{p:[L,T,R,B],face:false,tags:[]}];
function statesFor(m){
  const states=[square()];
  for(const s of m.steps){
    const prev=states[states.length-1];
    states.push(s.open?prev:foldFaces(prev,s,1).faces.map(f=>({...f,p:f.p.map(p=>p.slice(0,2))})));
  }
  return states;
}
const scenes=Object.fromEntries(lessons.filter(m=>m.id!=='fan'&&m.id!=='teller'&&m.id!=='house').map(m=>[m.id,statesFor(m)]));
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function mix(a,b,k){return 'rgb('+rgb(a).map((v,i)=>Math.round(v*(1-k)+rgb(b)[i]*k)).join(',')+')';}
function pointText(points){return points.map(p=>p.map(n=>n.toFixed(2)).join(',')).join(' ');}
function shape(points,fill,stroke,sw=1){return '<polygon points="'+pointText(points)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round"/>';}
function project(p,view){
 const x=p[0],y=p[1],z=p[2]||0;
 const rot=view.yaw||0,tilt=view.tilt||0;
 const a=Math.cos(rot),b=Math.sin(rot),xx=x*a+z*b,zz=z*a-x*b;
 return [view.cx+view.s*xx,view.cy+view.s*(y*Math.cos(tilt)-zz*Math.sin(tilt))];
}
function sheet(layer,m,view,i){
 const pts=layer.p.map(p=>project(p,view));
 let base=layer.face?m.color:m.light;
 const fill=mix(base,i%2?'#FDF9EB':'#293F43',i%2?.085:.046);
 return shape(pts,fill,mix(base,'#29353D',layer.face?.50:.63),view.stroke||1.1);
}
function line2(a,b,style=''){
 return '<path d="M '+a.join(' ')+' L '+b.join(' ')+'" '+style+'/>';
}
function hatchLayer(f,view){
 const pts=f.p.map(p=>project(p,view)), offsets=pts.map(([x,y])=>x+.70*y), paths=[];
 const min=Math.ceil(Math.min(...offsets)/8)*8, max=Math.max(...offsets);
 for(let k=min;k<max;k+=8){
   const hits=[];
   for(let i=0;i<pts.length;i++){
     const j=(i+1)%pts.length,da=offsets[i]-k,db=offsets[j]-k;
     if((da<0)===(db<0))continue;
     const t=da/(da-db);
     hits.push([pts[i][0]+t*(pts[j][0]-pts[i][0]),pts[i][1]+t*(pts[j][1]-pts[i][1])]);
   }
   if(hits.length>=2)paths.push(line2(hits[0],hits[1],'stroke="#293D3C" stroke-width="1" opacity=".56"'));
 }
 return paths.join('');
}
function depthLabel(word,anchor,x,y,align){
 const end=[x+(align==='end'?3:-3),y-4];
 return line2(anchor,end,'fill="none" stroke="#344944" stroke-width="1.1"')+
  '<circle cx="'+anchor[0]+'" cy="'+anchor[1]+'" r="2" fill="#344944"/>'+
  '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#263B35" stroke="#EBEEE9" stroke-width="3.2" paint-order="stroke">'+word+'</text>';
}
function annot(v,step,lines) {
 const out=[], pen='#283B42';
 for(const [a,b] of lines){if(Math.hypot(a[0]-b[0],a[1]-b[1])<.005)continue;
   out.push(line2(project(a,v),project(b,v),'fill="none" stroke="white" stroke-width="3.4"'));
   out.push(line2(project(a,v),project(b,v),'fill="none" stroke="'+pen+'" stroke-width="1.65" stroke-dasharray="'+(step.behind?'9 3 2 3 2 3':'5 4')+'"'));
 }
 const a=project(step.from,v),b=project(step.to,v);
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
 const bend=Math.min(30,d*.28)*(step.tuck && step.only==="left"?-1:1);
 const mid=[(a[0]+b[0])/2+dy/d*bend,(a[1]+b[1])/2-dx/d*bend];
 const ux=(b[0]-mid[0])/Math.hypot(b[0]-mid[0],b[1]-mid[1]),uy=(b[1]-mid[1])/Math.hypot(b[0]-mid[0],b[1]-mid[1]);
 const tip=[b[0]-ux*5,b[1]-uy*5],edge=[tip[0]-ux*8,tip[1]-uy*8];
 const curve='M '+a.join(' ')+' Q '+mid.join(' ')+' '+tip.join(' ');
 out.push('<path d="'+curve+'" fill="none" stroke="white" stroke-width="5"/><path d="'+curve+'" fill="none" stroke="'+pen+'" stroke-width="2.3"'+(step.behind?' stroke-dasharray="4 2"':'')+'/>');
 out.push(shape([tip,[edge[0]+uy*3.8,edge[1]-ux*3.8],[edge[0]-uy*3.8,edge[1]+ux*3.8]],pen,pen));
 out.push('<circle cx="'+a[0]+'" cy="'+a[1]+'" r="3.7" fill="'+pen+'" stroke="white" stroke-width="1.5"/><circle cx="'+b[0]+'" cy="'+b[1]+'" r="3.5" fill="white" stroke="'+pen+'" stroke-width="1.7"/>');
 return out.join('');
}
function cupOpen(k,m){
 // Same rim and base proportions as the planar cup. Front and back separate
 // about the closed bottom; model coordinates have a small drawn perspective.
 const top=181-204*rim+5*k,left=160-204*side+12*k,right=320-left,deep=k*18;
 const neck=204*side*side;const bottom=181;
 const cap='M '+left+' '+top+' Q 160 '+(top-2*deep)+' '+right+' '+top+' Q 160 '+(top+2*deep)+' '+left+' '+top+' Z';
 const body='M '+left+' '+top+' Q 160 '+(top+2*deep)+' '+right+' '+top+' L '+(160+neck)+' '+bottom+' L '+(160-neck)+' '+bottom+' Z';
 const rimY=top+deep;
 let out='<path d="'+cap+'" fill="'+mix(m.color,'#17383C',.5)+'" stroke="#345C59" stroke-width="1.5"/><path d="'+body+'" fill="'+m.color+'" stroke="#345C59" stroke-width="1.5"/>';
 out+='<path d="M '+left+' '+top+' Q 160 '+(top+deep*2)+' '+right+' '+top+' L 160 '+(rimY+204*side-12*k)+' Z" fill="'+m.light+'" stroke="#4C706B" stroke-width="1.1"/>';
 out+=line2([160+neck,bottom],[left+15,top+18],'stroke="#326F6C" opacity=".7"');
 return out;
}
function diagram(m,index,phase,opts={}){
 if(m.id==='house')return houseArt.draw(m,index,phase,opts);
 if(m.id==='fan')return fanArt.draw(m,index,phase,opts);
 if(m.id==='teller')return tellerArt.draw(m,index,phase,opts);
 const st=m.steps[index], frames=scenes[m.id], isHero=!!opts.hero;
 let view={s:94,cx:160,cy:113,tilt:0,yaw:0};
 if(index>0){
   view.s=m.id==='cup'&&index>2?138:m.id==='mark'&&index>2?148:113;
   view.cy=m.id==='dog'?63:170;
   if(m.id==='mark'&&index>2)view.cy=186;
 }
 if(opts.inspect) {view.s=172;view.cx=146;view.cy=194;view.tilt=.25;view.yaw=opts.inspect==='side'?1.03:.42;}
 if(!opts.inspect && phase>0 && phase<1){view.tilt=.20;}
 let drawing='';
 if(st.open){
   if(!phase) drawing=frames[index].map((f,i)=>sheet(f,m,{s:204,cx:160,cy:181},i)).join('');
   else drawing=cupOpen(phase,m);
 }else{
   const result=foldFaces(frames[index],st,phase);
   const faces=phase===0?frames[index]:result.faces;
   drawing=faces.map((f,i)=>sheet(f,m,view,i)).join('');
   if(opts.arrows && !phase){
     const seen=new Set();
     for(const f of frames[index]){
       if(st.only&&!f.tags.includes(st.only))continue;
       const piece=splitFor(f,st).moving;
       if(!piece)continue;
       const h=hatchLayer(piece,view);
       if(!seen.has(h)){drawing+=h;seen.add(h);}
     }
     drawing+=annot(view,st,result.lines);
   }
   if(opts.inspect){
     const axis=(st.from[1]+st.to[1])/2, d=st.from[1]-axis, theta=phase*Math.PI;
     const front=project([0,axis+d*Math.cos(theta),-d*Math.sin(theta)],view);
     drawing+=depthLabel('Rear tip',project(T,view),73,39,'end');
     drawing+=depthLabel('Front tip',front,245,98,'start');
   }
   if(isHero && m.id==='dog'){
     for(const x of [-.29,.29]){const [cx,cy]=project([x,.28],view);drawing+='<circle cx="'+cx+'" cy="'+cy+'" r="3.4" fill="#422E2C"/>';}
     drawing+=shape([[-.09,.52],[.09,.52],[0,.62]].map(p=>project(p,view)),'#422E2C','#422E2C');
   }
 }
 const bounds=opts.inspect||isHero||st.open?'0 0 320 228':
   index>2 && m.id==='cup'?'79 14 162 177':index>2 && m.id==='mark'?'56 24 208 182':'0 0 320 228';
 return '<svg viewBox="'+bounds+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+drawing+'</svg>';
}
