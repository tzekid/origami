const fanArt = (() => {
  const panelCount=8, peakAngle=Math.PI/3, edge='#52424A';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const indices=Array.from({length:panelCount+1},(_,i)=>i);
  // Units are panel widths. A cross section extruded eight units is the square.
  function pleats(phase){
    let x=0,z=0;
    return [[0,0],...indices.slice(1).map(i=>{
      const pair=Math.floor((i-1)/2);
      const a=peakAngle*clamp(4*phase-pair)*(i%2?1:-1);
      x+=Math.cos(a);z+=Math.sin(a);return [x,z];
    })];
  }
  const packetView={cx:104,cy:108,s:20,tilt:.24,yaw:0};
  const folds=[4,2,1].map(axis=>({from:[2*axis,0],to:[0,0]}));
  let packets;
  function packet(fold,t){
    if(!packets){
      packets=[[{p:[[0,-4],[8,-4],[8,4],[0,4]],face:false,tags:[]}]];
      for(const move of folds){
        const flat=foldFaces(packets.at(-1),move,1).faces.map(f=>({...f,p:f.p.map(([x,y])=>[x,y])}));
        packets.push(flat);
      }
    }
    const before=packets[fold];
    return {before,result:foldFaces(before,folds[fold],t)};
  }
  function drawPacket(model,index,t,arrows){
    const undone=Math.min(2,Math.floor(t*3));
    const fold=index===3?2-undone:index;
    const k=index===3?1-(t*3-undone):t;
    const {before,result}=packet(fold,k), view=packetView;
    // Fixed faces keep their order. The moving packet turns over as one piece
    // and lands on top in reverse order, including at the exactly flat endpoint.
    const faces=k===0?before:result.faces;
    let svg=faces.map((f,n)=>sheet(f,model,view,n)).join('');
    if(index<3&&t===0&&arrows){
      const axis=4/(2**index);
      const moving={p:[[axis,-4],[2*axis,-4],[2*axis,4],[axis,4]]};
      const stripes=hatchLayer(moving,view);
      svg+=stripes.replaceAll('stroke="#293D3C" stroke-width="1" opacity=".56"','stroke="white" stroke-width="2.8" opacity=".78"')+stripes;
      svg+=annot(view,folds[index],[[[axis,-4],[axis,4]]]);
    }
    if(index===3&&t===1){
      for(let x=1;x<8;x++)svg+=line2(project([x,-4],view),project([x,4],view),'stroke="#82676B" stroke-width="1.1" stroke-dasharray="2 3"');
    }
    return svg;
  }
  function draw(model,index,phase,opts={}){
    const t=clamp(phase), hero=Boolean(opts.hero);
    if(index<4)return '<svg viewBox="0 0 320 228" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+drawPacket(model,index,t,opts.arrows)+'</svg>';
    const points=pleats(index===4?t:1);
    const mid=(Math.min(...points.map(p=>p[0]))+Math.max(...points.map(p=>p[0])))/2;
    const spread=index===5?t:0;
    // The final pose is a schematic: the gripped paper flexes, so the two ends
    // have different widths. The preceding sections preserve each panel's length.
    function project([x,z],far){
      const offset=x-mid, width=far?1+.48*spread:1-.88*spread;
      return [160+offset*21*width, (far?18:181)-z*8+(far?0:Math.abs(offset)*spread*3)];
    }
    const coords=a=>a.map(v=>v.toFixed(2)).join(',');
    const line=(a,b,attrs='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" '+attrs+'/>';
    let svg='';
    const stride=1;
    const panels=[];
    for(let i=0;i<8;i+=stride){
      const a=points[i],b=points[i+stride];
      const tone=i%2?'#E4A6A5':'#F9D7BB';
      panels.push({z:(a[1]+b[1])/2, body:'<polygon points="'+[project(a,true),project(b,true),project(b,false),project(a,false)].map(coords).join(' ')+'" fill="'+tone+'" stroke="'+edge+'" stroke-width="1.25" stroke-linejoin="round"/>'});
    }
    panels.sort((a,b)=>a.z-b.z).forEach(p=>{svg+=p.body;});
    if(index===4 && t===0){
      const left=project(points[0],true),right=project(points[8],false);
      svg='<rect x="'+left[0]+'" y="'+left[1]+'" width="'+(right[0]-left[0])+'" height="'+(right[1]-left[1])+'" fill="'+model.light+'" stroke="'+edge+'"/>';
      for(let i=1;i<8;i++){
        const a=project(points[i],true),b=project(points[i],false),mountain=i%2===1;
        svg+=line(a,b,'stroke="white" stroke-width="3.3"')+line(a,b,'stroke="'+edge+'" stroke-width="1.8" stroke-dasharray="'+(mountain?'9 3 2 3 2 3':'5 4')+'"');
        const x=b[0],y=b[1]+6,sign=mountain?-1:1;
        svg+='<path d="M '+(x-4)+' '+y+' l 4 '+(4*sign)+' 4 '+(-4*sign)+'" fill="none" stroke="'+edge+'" stroke-width="1.8"/>';
      }
    }
    if(index===4){
      const profile=points.map(([x,z])=>[160+(x-mid)*21,192-z*14]);
      svg+='<polyline points="'+profile.map(coords).join(' ')+'" fill="none" stroke="'+edge+'" stroke-width="3"/>';
    }else if(index===5 && !hero){
      svg+=line([160,184],[160,201],'stroke="'+edge+'" stroke-width="1.5"');
    }
    return '<svg viewBox="0 0 320 228" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+svg+'</svg>';
  }
  return {pleats,packet,draw};
})();
