const tellerArt = (()=>{
  const base=()=>[{p:[[-1,-1],[1,-1],[1,1],[-1,1]],face:false,tags:[]}];
  const clean=faces=>faces.map(f=>({...f,p:f.p.map(([x,y])=>[x,y])}));
  function flipFaces(faces,t,yaw=0){
    const ang=Math.PI*t,c=Math.cos(ang),s=Math.sin(ang);
    const reversed=Math.cos(ang-yaw)<0;
    const out=faces.map(f=>({...f,face:reversed?!f.face:f.face,p:f.p.map(([x,y])=>[x*c,y,x*s])}));
    return reversed?out.reverse():out;
  }
  let frames;
  function states(){
    if(frames)return frames;
    frames=[base()];
    for(const step of lessons.find(m=>m.id==='teller').steps){
      const f=frames.at(-1);
      const next=step.flip?flipFaces(f,1):step.reopen||step.pockets?f:foldFaces(f,step,1).faces;
      frames.push(clean(next));
    }
    return frames;
  }
  // Pocket entry map. The outside corner and both adjoining seams stay
  // fixed. Only the free lip lifts. Each quadrant is drawn independently so
  // no other pocket can hide its mouth as it opens.
  function pocketMap(t,hero){
    const origin=[160,hero?113:77], half=hero?83:58;
    let drawing='';
    for(const dx of [-1,1])for(const dy of [-1,1]){
      const at=(x,y)=>[origin[0]+dx*x*half,origin[1]+dy*y*half];
      const center=at(0,0),x=at(1,0),y=at(0,1),corner=at(1,1);
      const lip=at(.49*t,.49*t);
      drawing+='<g data-pocket="'+dx+','+dy+'">';
      drawing+=shape([center,x,corner,y],'#F4DFC3','#3A5756',1.25);
      drawing+=shape([x,lip,y,center],'#3D6663','#3A5756',1.1);
      drawing+=shape([x,corner,y,lip],dx*dy>0?'#99C7B4':'#80B5AB','#355451',1.5);
      if(!hero){
        const a=at(.06,.06),b=at(.6,.6);
        for(const [color,width] of [['white',4.5],['#243D3B',2]]){
          drawing+=line2(a,b,'stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="4 3"');
        }
        drawing+=shape([b,at(.43,.52),at(.52,.43)],'#243D3B','white',.8);
      }
      drawing+='</g>';
    }
    if(!hero){
      const mouth=[104+16*t,198-37*t],bottom=[104,199],closed=[251,189];
      drawing+='<g data-cutaway="one-pocket">';
      drawing+=shape([mouth,closed,bottom],'#F2E0C8','none',0);
      drawing+=line2(bottom,closed,'stroke="#735F51" stroke-width="3.3"');
      drawing+=line2(mouth,closed,'stroke="#355F58" stroke-width="4"');
      if(t>.02){
        const start=[71,200-14*t], end=[195,194-7*t];
        drawing+=line2(start,end,'stroke="white" stroke-width="5"');
        drawing+=line2(start,end,'stroke="#293B42" stroke-width="2.6" stroke-dasharray="5 3"');
        drawing+=shape([end,[end[0]-10,end[1]-4],[end[0]-9,end[1]+4]],'#293B42','white',.8);
      }
      drawing+='</g>';
    }
    return drawing;
  }
  function draw(model,i,t,opts={}){
    t=Math.min(1,Math.max(0,t));
    const step=model.steps[i], sheetFaces=states()[i];
    const scale=i<=6?77:i<=10?92:153;
    const view={cx:160,cy:108,s:scale,tilt:t>0&&t<1?.22:0,yaw:step.flip?.42*Math.sin(Math.PI*t):0};
    let drawing='';
    if(step.pockets){
      drawing=pocketMap(t,opts.hero);
    }else{
      const k=step.reopen?(t<=.5?2*t:2*(1-t)):t;
      const result=step.flip?{faces:flipFaces(sheetFaces,k,view.yaw),lines:[]}:foldFaces(sheetFaces,step,k);
      const faces=k===0?sheetFaces:result.faces;
      drawing=faces.map((f,n)=>sheet(f,model,view,n)).join('');
      if(i<6&&(t===0||t===1)){
        const segments=[];
        if(i>0||t===1)segments.push([[0,-1],[0,1]]);
        if(i>1||(i===1&&t===1))segments.push([[-1,0],[1,0]]);
        for(const [a,b] of segments)drawing+=line2(project(a,view),project(b,view),'stroke="#677E78" stroke-width="1" stroke-dasharray="2 3"');
      }
      if((i===6&&t===1)||(i===7&&t===0)){
        for(const [a,b] of [[[0,-1],[0,1]],[[-1,0],[1,0]]])drawing+=line2(project(a,view),project(b,view),'stroke="#677E78" stroke-width="1" stroke-dasharray="2 3"');
      }
      if((i===11&&t===1)||(i===12&&(t===0||t===1))){
        drawing+=line2(project([-.5,0],view),project([.5,0],view),'stroke="#677E78" stroke-width="1" stroke-dasharray="2 3"');
        if(i===12&&t===1)drawing+=line2(project([0,-.5],view),project([0,.5],view),'stroke="#677E78" stroke-width="1" stroke-dasharray="2 3"');
      }
      if(opts.arrows&&t===0&&step.flip){
        const spread=i===6?73:67;
        const x=160+spread,end=160-spread;
        const curve='M '+x+' 107 C '+(x+16)+' 57 112 40 '+end+' 102';
        drawing+='<g data-turnover="right-to-left"><path d="'+curve+'" fill="none" stroke="white" stroke-width="6"/><path d="'+curve+'" fill="none" stroke="#30434A" stroke-width="2.8"/>';
        drawing+=shape([[end,103],[end-1,89],[end+9,94]],'#30434A','white',1);
        drawing+='<circle cx="'+x+'" cy="107" r="3.5" fill="#30434A" stroke="white" stroke-width="1.5"/></g>';
      }
      if(opts.arrows&&t===0&&!step.flip){
        const seen=new Set();
        for(const f of sheetFaces){
          const part=splitFor(f,step).moving;
          if(!part)continue;
          const key=part.p.map(p=>p.slice(0,2).map(c=>c.toFixed(5)).join(',')).sort().join(';');
          if(!seen.has(key)){seen.add(key);drawing+=hatchLayer(part,view);}
        }
        drawing+=annot(view,step,result.lines);
      }
    }
    return '<svg viewBox="0 0 320 228" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+drawing+'</svg>';
  }
  return {draw,states};
})();
