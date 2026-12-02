const houseArt=(()=>{
  // The working square after the two pairs of gate folds is 1 unit across.
  // The squash leaves the half-unit lower wall fixed. A flattened eave is
  // a half-unit-high triangle with a one-unit horizontal base.
  const sourceSquare=[[-1,-1],[1,-1],[1,1],[-1,1]];
  function flip(faces,t,yaw=0){
    const a=t*Math.PI,c=Math.cos(a),s=Math.sin(a),back=Math.cos(a-yaw)<0;
    const out=faces.map(f=>({...f,face:back?!f.face:f.face,p:f.p.map(([x,y])=>[x*c,y,x*s])}));
    return back?out.reverse():out;
  }
  let frames;
  function states(model){
    if(frames)return frames;
    frames=[[{p:sourceSquare,face:false,tags:[]}]];
    for(const step of model.steps.slice(0,7)){
      const old=frames.at(-1),next=step.flip?flip(old,1):step.reopen?old:foldFaces(old,step,1).faces;
      frames.push(next.map(f=>({...f,p:f.p.map(([x,y])=>[x,y])})));
    }
    return frames;
  }
  const rectangle=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  const roof=(sign)=>[[0,0],[sign*.5,-.5],[sign,0]];
  const frontRoof=[[-1,0],[-.5,-.5],[.5,-.5],[1,0]];
  const wall=rectangle(-.5,0,.5,.5);
  function paint(poly,view,color,stroke='#59463C',weight=1.2){
    return shape(poly.map(p=>project(p,view)),color,stroke,weight);
  }
  function edge(a,b,v,attrs){return line2(project(a,v),project(b,v),attrs);}
  function arrow(start,end,curve){
    const path='M '+start.join(' ')+' Q '+curve.join(' ')+' '+end.join(' ');
    const dx=end[0]-curve[0],dy=end[1]-curve[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
    const base=[end[0]-ux*9,end[1]-uy*9];
    return '<path d="'+path+'" stroke="white" fill="none" stroke-width="5"/><path d="'+path+'" stroke="#2B4240" fill="none" stroke-width="2.4"/>'+shape([end,[base[0]-uy*4,base[1]+ux*4],[base[0]+uy*4,base[1]-ux*4]],'#2B4240','white',.8);
  }
  function openPocket(sign){
    const outer=sign*.5;
    // The ridge goes 0.4 units along the paper and 0.3 up. Its full
    // length is 0.5. Each mouth edge is perpendicular to it:
    // (±0.4, 0.18, -0.24), also length 0.5.
    return {tip:[outer,-.5,0],ridge:[outer,-.1,.3],
      outside:[outer+sign*.4,.08,.06],inside:[outer-sign*.4,.08,.06]};
  }
  function roofSide(m,v,sign,pose){
    const outer=sign*.5;
    if(pose==='flat'){
      // Squashing turns the free top layer over and exposes the adjoining
      // lower pocket face. Both of these original material sides are light.
      return '<g data-surface="squashed-interior">'+paint(roof(sign),v,m.light)+edge([outer,-.5],[outer,0],v,'stroke="#8B755E" stroke-width="1" stroke-dasharray="2 2"')+'</g>';
    }
    if(pose==='closed')return paint(rectangle(Math.min(outer,0),-.5,Math.max(outer,0),0),v,m.color);
    const {tip,ridge,outside,inside}=openPocket(sign);
    const p0=project(outside,v),p1=project(ridge,v),p2=project(inside,v);
    let s=paint([tip,outside,ridge],v,m.color)+paint([tip,ridge,inside],v,mix(m.color,'#FFF1D8',.22));
    s+=edge(tip,ridge,v,'stroke="#5B453B" stroke-width="1.8"');
    // Separate the two folded exterior slopes from the recessed light
    // interior visible at the near mouth. The rim bows around the fingertip.
    const bend=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2-1.6];
    const lipPath='M '+p0.join(' ')+' Q '+bend(p0,p1).join(' ')+' '+p1.join(' ')+' Q '+bend(p1,p2).join(' ')+' '+p2.join(' ');
    s+='<g data-surface="pocket-interior"><path d="'+lipPath+' Q '+[p1[0],Math.max(p0[1],p2[1])-1].join(' ')+' '+p0.join(' ')+' Z" fill="'+m.light+'" stroke="#59463C" stroke-width="1.3"/>';
    const shade=[p1[0],p1[1]+6];
    s+='<path d="'+lipPath+' Q '+shade.join(' ')+' '+p0.join(' ')+' Z" fill="'+m.color+'" opacity=".32"/></g>';
    const held=project([sign*.31,.26,0],v);
    for(const [color,width] of [['white',4.2],['#315650',2]])s+='<circle cx="'+held[0]+'" cy="'+held[1]+'" r="7" stroke="'+color+'" stroke-width="'+width+'" fill="none"/>';
    const fraction=.67;
    const raised=project([outer,-.5+.4*fraction,.3*fraction],v);
    const yLand=-.5+.5*fraction;
    const landing=project([outer,yLand,0],v);
    s+='<g data-wall-target="'+sign+'">'+edge([outer,yLand],[outer,.25],v,'stroke="white" stroke-width="5"')+
       edge([outer,yLand],[outer,.25],v,'stroke="#294E4B" stroke-width="2.4" stroke-dasharray="3 2"')+
       edge([outer-.055,yLand],[outer+.055,yLand],v,'stroke="#294E4B" stroke-width="2.4"')+'</g>';
    s+=arrow(raised,landing,[raised[0]+sign*9,(raised[1]+landing[1])/2]);
    return s;
  }
  function working(m,v,left,right){
    let s=paint(rectangle(-.5,-.5,.5,.5),v,m.color);
    for(const sign of [-1,1]){
      s+=paint(rectangle(Math.min(0,sign*.5),0,Math.max(0,sign*.5),.5),v,m.color);
      s+=roofSide(m,v,sign,sign<0?left:right);
    }
    return s;
  }
  function turnMark(v,extent){
    const a=project([extent,0],v),b=project([-extent,0],v);
    return arrow(a,b,[160,38]);
  }
  function draw(model,i,t,opts={}){
    const st=model.steps[i],flat=states(model);
    const v={cx:160,cy:110,s:i===0?78:i<7?89:104,tilt:0,yaw:0};
    let svg='';
    if(i<7){
      const k=st.reopen?(t<=.5?2*t:2*(1-t)):t;
      v.yaw=st.flip?.42*Math.sin(Math.PI*t):0;v.tilt=.18*Math.sin(Math.PI*k);
      const old=flat[i],r=st.flip?{faces:flip(old,k,v.yaw)}:foldFaces(old,st,k);
      svg=(k===0?old:r.faces).map((f,n)=>sheet(f,model,v,n)).join('');
      if((i===0&&t===1)||(i===1&&t===0))svg+=edge([-1,0],[1,0],v,'stroke="#73695F" stroke-dasharray="2 3"');
      if((i===3&&t===1)||(i===4&&(t===0||t===1))||(i===5&&t===0))svg+=edge([0,-.5],[0,.5],v,'stroke="#73695F" stroke-dasharray="2 3"');
      if(opts.arrows&&t===0){
        if(st.flip)svg+=turnMark(v,1);
        else{
          // These gate-fold moving bounds are rectangles. Their stacked
          // layers cover the same region; hatch the visible silhouette once.
          const parts=old.map(f=>splitFor(f,st).moving).filter(Boolean);
          const corners=parts.flatMap(f=>f.p);
          const x=corners.map(p=>p[0]),y=corners.map(p=>p[1]);
          const region={p:rectangle(Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y))};
          const stripes=hatchLayer(region,v);
          svg+=stripes.replaceAll('stroke="#293D3C" stroke-width="1" opacity=".56"','stroke="white" stroke-width="2.6" opacity=".78"')+stripes;
          const horizontal=st.from[0]===st.to[0],ax=(st.from[0]+st.to[0])/2,ay=(st.from[1]+st.to[1])/2;
          const crease=horizontal?[[Math.min(...x),ay],[Math.max(...x),ay]]:[[ax,Math.min(...y)],[ax,Math.max(...y)]];
          svg+=annot(v,st,[crease]);
        }
      }
    }else if(st.squash){
      const sign=st.squash==='left'?-1:1,pose=t===0?'closed':t===1?'flat':'open';
      if(pose==='open'){v.yaw=.09;v.tilt=.50;v.cy=117;}
      svg=working(model,v,sign<0?pose:'flat',sign>0?pose:'closed');
      if(pose==='closed'&&opts.arrows){
        const a=project([sign*.23,.26],v),b=project([sign*.28,-.09],v);
        svg+=edge([sign*.45,0],[sign*.06,0],v,'stroke="white" stroke-width="4"')+edge([sign*.45,0],[sign*.06,0],v,'stroke="#34544D" stroke-width="2"');
        svg+=arrow(a,b,[a[0]-sign*7,a[1]-18]);
      }
    }else{
      // The completed squash is flat, so a whole-model turnover is rigid.
      const ang=t*Math.PI,yaw=.4*Math.sin(ang),c=Math.cos(ang),s=Math.sin(ang);
      const baseView={...v,tilt:.15*Math.sin(ang),yaw};
      if(Math.cos(ang-yaw)>=0){
        // Apply the 3D turn to the projection of the closed working-face artwork.
        const k=c*Math.cos(yaw)+s*Math.sin(yaw);
        const skew=-(s*Math.cos(yaw)-c*Math.sin(yaw))*Math.sin(baseView.tilt);
        svg='<g transform="translate(160 110) matrix('+k+' '+skew+' 0 '+Math.cos(baseView.tilt)+' 0 0) translate(-160 -110)">'+working(model,v,'flat','flat')+'</g>';
      }else{
        const turn=p=>p.map(([x,y])=>[x*c,y,x*s]);
        svg=paint(turn(wall),baseView,model.color)+paint(turn(frontRoof),baseView,model.color);
        svg+=edge(turn([[0,0]])[0],turn([[0,.5]])[0],baseView,'stroke="#86624D" stroke-dasharray="2 3"');
      }
      if(t===0&&opts.arrows)svg+=turnMark(v,1);
    }
    const bounds=st.squash?'40 37 240 153':'0 0 320 228';
    return '<svg viewBox="'+bounds+'" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+svg+'</svg>';
  }
  return {draw,states,roof,wall,frontRoof,openPocket};
})();
