// Orthographic scenes use the lesson coordinates: x runs across the table,
// y toward the learner, and z above the paper. All landmarks share the camera.
const foldDepth = (() => {
  const size={w:340,h:228};
  const xy=p=>p.map(([x,y,z=0])=>[x,y,z]);
  const face=(id,points,material,color)=>({id,points:xy(points),material,color});
  const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
  const at=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function available(model,index){
    const kind=model?.steps?.[index]?.depthStudy;
    return kind==='cup-tip'||kind==='roof-pocket';
  }
  function meta(m,i){
    if(!available(m,i))return null;
    if(m.steps[i].depthStudy==='cup-tip')return {
      title:'Separate the two tips',
      poses:[
        {label:'Aligned',cue:'The tips touch. Rub their edges apart while holding the lower wall.',alternateCue:'Hold the cup below the rim crease. Separate the front tip from the rear tip before folding.'},
        {label:'Separated',cue:'Hold the lower wall and lift only the front tip. The rear tip stays up.',alternateCue:'Keep the rear tip upright. Fold only the front tip over the rim crease toward the lower wall.'},
        {label:'Landed',cue:'Feel for one flap on the front and one tip still pointing up.',alternateCue:'Feel the front flap folded over the rim crease. The rear tip still points up.'}
      ],cameras:[{label:'See the tips'},{label:'See the hinge'}]
    };
    const side=m.steps[i].squash;
    return {
      title:'Open the '+side+' roof pocket',
      poses:[
        {label:'Closed',cue:'Hold the lower '+side+' wall. Slide upward until you catch the horizontal lip.'},
        {label:'Open pocket',cue:'Hold the lower '+side+' wall flat. Slip a fingertip under the horizontal lip of the upper pocket.',alternateCue:'Hold the lower '+side+' wall flat. Press the raised ridge onto the outer '+side+' edge of that wall.'},
        {label:'Flat roof',cue:side==='left'?'The left eave projects beyond the wall. Its lower edge lines up with the right lip.':'Trace both eaves. They reach the same height while the lower walls stay flat.'}
      ],cameras:[{label:'Look inside'},{label:'Check the ridge'}]
    };
  }
  function cupScene(m,i,pose,camera,bend){
    const t=Number.isFinite(bend)?clamp(bend,0,1):pose/2,step=m.steps[i];
    const axis=(step.from[1]+step.to[1])/2,tipOffset=step.from[1]-axis,angle=Math.PI*t;
    const front=[0,axis+tipOffset*Math.cos(angle),-tipOffset*Math.sin(angle)];
    const rimLeft=[-side,-rim,0],rimRight=[side,-rim,0];
    const v={s:185,cx:168,cy:198,yaw:camera===0?.38:1.14,tilt:.32};
    const normalTowardCamera=Math.sin(angle)*Math.sin(v.tilt)+Math.cos(angle)*Math.cos(v.tilt)*Math.cos(v.yaw)>0;
    const result=foldFaces(scenes[m.id][i],step,t);
    const faces=result.faces.map((f,n)=>{
      const lifted=f.p.some(p=>Math.abs(p[2]||0)>1e-8);
      // foldFaces' material flags are relative to the overhead camera.
      // An oblique camera may see the reverse before the overhead camera does.
      const showColor=lifted&&(Math.cos(angle)>=0)!==normalTowardCamera?!f.face:f.face;
      const material=showColor?'color':'light',base=showColor?m.color:m.light;
      const color=lifted?mix(base,normalTowardCamera?'#F9F6DB':'#374A40',.09):mix(base,n%2?'#FFFDED':'#35483E',.055);
      return face('ply-'+n,f.p,material,color);
    });
    return {kind:'cup',pose,t,camera,view:v,faces,front,rear:[...step.from,0],land:[...step.to,0],hold:[.09,-.05,0],hinge:[rimLeft,rimRight]};
  }
  function houseScene(m,i,pose,camera){
    const sign=m.steps[i].squash==='left'?-1:1,outer=sign*.5;
    const v={s:132,cx:170,cy:113,yaw:sign*(camera===0?.025:-.38),tilt:camera===0?.65:.48};
    const faces=[];
    const put=(id,p,material,tint)=>faces.push(face(id,p,material,tint||(material==='light'?m.light:m.color)));
    // Fixed panels meet edge to edge, so the table remains visible below the
    // overhangs. The left eave remains flattened throughout the right step.
    for(const s of [-1,1]){
      const x=houseArt.wall[s<0?0:1][0],active=s===sign,flat=active?pose===2:sign===1&&s===-1;
      put('wall-'+s,rect(Math.min(0,x),houseArt.wall[0][1],Math.max(0,x),houseArt.wall[2][1]),'color');
      put('backing-'+s,rect(Math.min(0,x),-.5,Math.max(0,x),0),'color');
      if(flat)put('eave-'+s,houseArt.roof(s),'light');
    }
    const base=houseArt.openPocket(sign),{tip,ridge}=base;
    const h=Math.hypot(...ridge.map((v,k)=>v-tip[k]));
    const rise=ridge[2],run=ridge[1]-tip[1],floorRidge=[outer,tip[1]+h,0];
    // Fold the source roof sides about their existing ridge until the second
    // leaf closes against the anchored wall edge. The two leaves meet along
    // both diagonal seams; their four near edges form a real open mouth.
    // Equal distances to tip, ridge and floorRidge give y=h from the apex,
    // z=h(h-run)/rise, and the remaining symmetric horizontal offset.
    const z=h*(h-run)/rise,span=Math.sqrt(h*h-z*z);
    const outside=[outer+sign*span,0,z],inside=[outer-sign*span,0,z];
    const pocket={tip,ridge,outside,inside,floorRidge};
    if(pose===1){
      const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
      const sub=(a,b)=>a.map((v,k)=>v-b[k]),dot=(a,b)=>a.reduce((s,n,k)=>s+n*b[k],0);
      const center=tip.map((_,k)=>(tip[k]+ridge[k]+floorRidge[k]+outside[k]+inside[k])/5);
      const cameraDirection=[-Math.sin(v.yaw)*Math.cos(v.tilt),Math.sin(v.tilt),Math.cos(v.yaw)*Math.cos(v.tilt)];
      const panels=[];
      for(const [name,crest] of [['slope',ridge],['floor',floorRidge]])for(const [sideName,end] of [['outer',outside],['inner',inside]]){
        let normal=cross(sub(crest,tip),sub(end,tip));
        if(dot(normal,sub(tip,center))<0)normal=normal.map(x=>-x);
        const facing=dot(normal,cameraDirection)>0,material=facing?'color':'light';
        const baseColor=facing?m.color:m.light;
        const tint=mix(baseColor,sideName==='outer'?'#415447':'#FFF9DA',name==='floor'?.14:.09);
        panels.push({facing,facet:face(sideName+'-'+name,[tip,end,crest],material,tint)});
      }
      // A ray enters and exits a convex pocket at most once. With the mouth
      // left open, draw its far, interior-facing facets first, then the near
      // exterior facets. There is no face painted across the aperture.
      panels.sort((a,b)=>Number(a.facing)-Number(b.facing));
      faces.push(...panels.map(p=>p.facet));
    }
    const fraction=.67;
    return {kind:'house',pose,camera,sign,view:v,faces,pocket,hold:[sign*.31,.25,0],
      lip:[[sign*.49,0,0],[sign*.035,0,0]],raised:at(tip,ridge,fraction),
      under:[outer,-.5+.4*fraction,0],land:[outer,-.5+.5*fraction,0],
      wallLine:[[outer,-.5+.5*fraction,0],[outer,.26,0]],tip,eave:[sign,0,0]};
  }
  function scene(m,i,opts={}){
    if(!available(m,i))return null;
    const pose=Number.isInteger(opts.pose)?clamp(opts.pose,0,2):1;
    const camera=opts.camera===1?1:0;
    return m.steps[i].depthStudy==='cup-tip'?cupScene(m,i,pose,camera,opts.bend):houseScene(m,i,pose,camera);
  }
  const format=p=>p.map(n=>n.toFixed(2)).join(' ');
  function line(a,b,stroke,width,dash=''){
    return '<path d="M '+format(a)+' L '+format(b)+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  }
  function stroke(a,b,color='#284D46',width=1.7,dash=''){
    return line(a,b,'#FBFBF5',width+2)+line(a,b,color,width,dash);
  }
  function circle(p,r,fill,edge,width){
    return '<circle cx="'+p[0].toFixed(2)+'" cy="'+p[1].toFixed(2)+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+width+'"/>';
  }
  // These short labels have fixed gutters. Leaders attach to the nearest
  // side of the text box, independently of LTR text alignment.
  const labelWidths={'Both tips':71,'Rear tip':61,'Front tip':67,'Tip landed':86,
    Landing:67,'Rim crease':88,Hold:41,'Pocket lip':76,Eave:44,Opening:73,Ridge:48};
  function label(p,words,x,y,align,marker){
    const w=labelWidths[words]+6,h=22,left=align==='start'?x-3:x+3-w,top=y-16;
    const cx=left+w/2,cy=top+h/2,dx=p[0]-cx,dy=p[1]-cy;
    const ray=Math.min((w/2+2)/Math.max(.001,Math.abs(dx)),(h/2+2)/Math.max(.001,Math.abs(dy)));
    const join=[cx+dx*ray,cy+dy*ray];
    const distance=Math.hypot(p[0]-join[0],p[1]-join[1])||1;
    const inset=marker==='ring'?6.8:marker==='target'?4.8:3.8;
    const end=p.map((n,k)=>n-(n-join[k])*Math.min(1,inset/distance));
    const mark=marker==='ring'?circle(p,5.1,'none','#FAFAF2',3.3)+circle(p,5.1,'none','#214F4A',1.8):
      marker==='target'?circle(p,4,'#FAFAEF','#284D46',1.8):circle(p,3.3,'#284D46','#FAFAEF',1.7);
    return {
      leader:'<g data-leader="'+words+'">'+stroke(join,end,'#496558',1.05)+'</g>',
      mark,
      text:'<g data-caption="'+words+'"><rect x="'+left+'" y="'+top+'" width="'+w+'" height="'+h+'" rx="3" fill="#EDF0E8"/>'+
        '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="#294237" font-family="system-ui,sans-serif" font-size="16" font-weight="650">'+words+'</text></g>'
    };
  }
  function ink(base,labels){
    return base+labels.map(l=>l.leader).join('')+labels.map(l=>l.mark).join('')+labels.map(l=>l.text).join('');
  }
  function cupInk(s){
    const pr=p=>project(p,s.view),front=pr(s.front),rear=pr(s.rear),land=pr(s.land);
    // Co-located semantic landmarks receive one label, including while
    // scrubbing close to an endpoint on a narrow phone.
    const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<10,labels=[];
    const base=stroke(pr(s.hinge[0]),pr(s.hinge[1]),'#31564D',1.15,'4 3');
    if(near(front,rear))labels.push(label(rear,'Both tips',12,32,'start','ring'));
    else{
      labels.push(label(rear,'Rear tip',12,32,'start'));
      if(!near(front,land))labels.push(label(front,'Front tip',328,77,'end'));
    }
    labels.push(label(land,near(front,land)?'Tip landed':'Landing',328,159,'end','target'));
    if(s.camera===1)labels.push(label(pr(at(s.hinge[0],s.hinge[1],.18)),'Rim crease',12,110,'start'));
    labels.push(label(pr(s.hold),'Hold',12,212,'start','ring'));
    return ink(base,labels);
  }
  function houseInk(s){
    const pr=p=>project(p,s.view),left=s.sign<0;
    const x=left?12:328,align=left?'start':'end',opposite=left?328:12,other=left?'end':'start';
    const labels=[label(pr(s.hold),'Hold',x,204,align,'ring')];
    if(s.pose===0){
      labels.push(label(pr(at(...s.lip,.5)),'Pocket lip',opposite,43,other));
      return ink(stroke(pr(s.lip[0]),pr(s.lip[1]),'#34564C',2),labels);
    }
    if(s.pose===2){
      labels.push(label(pr(s.eave),'Eave',x,39,align));
      return ink(stroke(pr([s.sign*.5,-.5,0]),pr([s.sign*.5,0,0]),'#796C57',1,'3 3'),labels);
    }
    if(s.camera===0){
      labels.push(label(pr(at(s.pocket.ridge,s.pocket.floorRidge,.50)),'Opening',x,43,align));
      return ink(stroke(pr(s.pocket.tip),pr(s.pocket.ridge),'#554C3D',1.25),labels);
    }
    const rise=pr(s.raised),land=pr(s.land),under=pr(s.under);
    const base=stroke(pr(s.wallLine[0]),pr(s.wallLine[1]),'#355D52',1.8,'3 3')+
      stroke(rise,under,'#536757',1,'2 2');
    labels.push(label(rise,'Ridge',x,30,align),label(land,'Landing',x,143,align,'target'));
    return ink(base,labels);
  }
  function draw(m,i,opts){
    const s=scene(m,i,opts);if(!s)return '';
    const faces=s.faces.map(f=>'<polygon data-face="'+f.id+'" data-side="'+f.material+'" points="'+pointText(f.points.map(p=>project(p,s.view)))+'" fill="'+f.color+'" stroke="#40574E" stroke-width="1.25" stroke-linejoin="round"/>').join('');
    return '<svg viewBox="0 0 '+size.w+' '+size.h+'" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+faces+(s.kind==='cup'?cupInk(s):houseInk(s))+'</svg>';
  }
  return {available,meta,draw,scene};
})();
