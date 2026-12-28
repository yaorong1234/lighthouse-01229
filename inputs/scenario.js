/* Source data for the exhibit. Each group repeats rows of [x, vx] pairs.
   The pod crosses after the second drone of each four-drone formation. */
(function (root) {
  const phases=[
    {first:1,interval:90,count:14,vy:2.45,drift:0.32},
    {first:1261,interval:72,count:15,vy:2.95,drift:0.64},
    {first:2341,interval:54,count:18,vy:3.50,drift:0.90}
  ];
  const lanes=[360,180,540,300,108,612,240,460,360,560,160,430,296,104,520,376,640,240];
  const waves=[];
  phases.forEach(({first,interval,count,vy,drift},phase)=>{
    for (let i=0;i<count;i++) {
      const tick=first+i*interval;
      const x=lanes[(i+phase*5)%lanes.length];
      const vx=i%4===0?0:((i%2)?drift:-drift);
      waves.push({tick,kind:'drone',x,y:-26,vx,vy});
      if (i%4===1) {
        const right=(Math.floor(i/4)+phase)%2===0;
        waves.push({tick:tick+24,kind:'pod',x:right?35:685,y:100,
          vx:right?2.15:-2.15,vy:2.7});
      }
    }
  });
  root.Scenario={phases,waves,goal:1500};
})(globalThis);
