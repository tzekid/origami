// Only the completed fortune teller uses this pocket-map study.
const tellerInspection={
  triggerLabel:'Explore in 3D', title:'Fortune teller pockets', canvasLabel:'Rotate the fortune teller',
  views:[
    {id:'pockets',label:'Pockets',pose:{yaw:0,pitch:48,zoom:1}},
    {id:'lip',label:'Under a flap',pose:{yaw:140,pitch:42,zoom:1}},
    {id:'reverse',label:'Reverse side',pose:{yaw:12,pitch:-86,zoom:1}}
  ],
  pitch:[-90,76],key:'<p id="orbit-fingers" class="orbit-fingers"><span class="orbit-key">On-screen key</span> <span><i aria-hidden="true">●</i><span class="sr-only">One dot, </span>Thumbs</span><span><i aria-hidden="true">●●</i><span class="sr-only">Two dots, </span>Index fingers</span></p>',keyId:'orbit-fingers',
  mount:canvas=>tellerModel.mount(canvas),
  still(){const model=lessons.find(m=>m.id==='teller');return tellerArt.draw(model,model.steps.length-1,1);},
  stillCue:'3D is unavailable. The map and side view show how to slip a fingertip under each loose flap. Use the near pair for your thumbs.',
  stillStatus:'3D unavailable. Showing the pocket diagram.',
  describe(camera){
    const angle=Math.abs(camera.yaw);
    const side=angle<46?'thumb side':angle>134?'index-finger side':camera.yaw>0?'right edge':'left edge';
    const reverse=camera.pitch<-40, low=camera.pitch<24;
    const atLip=Math.abs(camera.yaw-140)<.01 && Math.abs(camera.pitch-42)<.01;
    const words=reverse?'Four triangular tips meet at the center. The finger pockets are on the other side.':
      atLip?'Follow the arrow under the front two-dot flap. Slide an index fingertip into that gap.':
      camera.pitch<0?'From below, the outer paper hides the openings. Tilt higher to see the loose flaps.':
      low?'Look between the loose rim and the lighter paper beneath it. The pocket opens toward the center.':
      angle<46?'Thumbs go under the two near flaps. Index fingers go under the far pair.':
      angle>134?'The index pockets are now nearest. The thumb pockets are behind them.':
      'From this side, look for the gap under each loose flap. The dots turn with the paper.';
    return {orientation:(reverse?'Reverse face, ':'Pocket face, ')+side,words};
  }
};
