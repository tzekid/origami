// The preparation card shows the shape the learner is about to fold.
const boxInspection={
  triggerLabel:'Inspect box in 3D', title:'Masu box', canvasLabel:'Rotate the masu box',
  views:[
    {id:'inside',label:'Inside',pose:{yaw:28,pitch:52,zoom:1}},
    {id:'rim',label:'Rim',pose:{yaw:42,pitch:20,zoom:1}},
    {id:'underside',label:'Underside',pose:{yaw:28,pitch:-55,zoom:1}}
  ],
  pitch:[-85,85],
  mount:canvas=>boxModel.mount(canvas),
  still(){const model=lessons.find(m=>m.id==='box');return boxArt.draw(model,model.steps.length-1,1,{hero:true});},
  stillCue:'3D is unavailable. In this view from above, four walls surround the square floor. The two wrapped end tips meet in its center.',
  stillStatus:'3D unavailable. Showing the finished box from above.',
  describe({yaw,pitch}){
    if(pitch<-20)return {orientation:'Underside view',words:'The square base has faint crossing creases. The two wrapped end tips are inside the box.'};
    if(pitch<0)return {orientation:'Low side view',words:'The wall hides the inside. Tilt lower to see the base, or higher to look into the box.'};
    if(yaw===42 && pitch===20)return {orientation:'Rim view',words:'Look across the top edges of the four walls. The two nearest walls hide the floor from this angle.'};
    if(pitch<45)return {orientation:'Rim view',words:'Follow the rim around the four walls. Tilt higher to look for the tips on the floor.'};
    return {orientation:'Inside view',words:'Look between the four walls. The tips of the two end flaps meet in the center of the square floor.'};
  }
};
