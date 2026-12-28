'use strict';
const assert=require('node:assert/strict');
require('../inputs/scenario.js');
require('../reference/engine.js');
const {start,step,sweep,sight}=Beacon;
const path=require('../inputs/trajectory.json');
const advance=(s,n,keys={})=>{for(let i=0;i<n;i++)step(s,keys);};
const enemy=(x,y,kind='drone',vx=0,vy=0)=>({tick:1,x,y,vx,vy,kind});
const modes=[[0,0,0,0,true],[3,0,0,0,true],[4,0,0,0,false],[-20,0,40,0,true],
 [-20,3,40,0,true],[-20,3.01,40,0,false],[-20,0,10,0,false],
 [-20,-20,40,40,true],[4,0,-1,0,true],[3.01,0,1,0,false]];
for(const [x,y,dx,dy,hit] of modes) assert.equal(sweep(x,y,dx,dy,3),hit);
for(const [x,y,dx,dy,r,expected] of [
 [28,3,0,-18.45,28,true],[28.00001,3,0,-18.45,28,false],
 [28,18.45,0,-18.45,28,true],[28,18.46,0,-18.45,28,false],
 [0,46.45,0,-18.45,28,true],[0,46.45001,0,-18.45,28,false],
 [0,0,0,0,28,true],[28.00001,0,0,0,28,false]
])assert.equal(sweep(x,y,dx,dy,r),expected);
console.log('PASS contact: stationary, tangent, high speed, diagonal and endpoint');
{
 const s=start(path.waves);
 const events=[];
 for(let i=1;i<=path.duration;i++){
   const keys=Object.fromEntries(path.controls.map(([k,a,b])=>[k,i>=a&&i<=b])
     .filter(([,active])=>active));
   const old=s.score;
   step(s,keys);
   if(s.score!==old)events.push([i,s.score]);
 }
 assert.deepEqual(events,[[15,100],[45,200],[82,300],[105,150]]);
 assert.deepEqual([s.kills,s.hits,s.score,s.bullets.length,s.shots],[3,1,150,0,4]);
 console.log('PASS fixed trajectory, [tick,score]',JSON.stringify(events));
}
{
 const s=start([enemy(360,770),enemy(360,779,'pod')]);
 step(s,{fire:true});
 assert.deepEqual([s.units.length,s.bullets.length,s.score],[1,0,100]);
 const r=start([enemy(360,750),enemy(360,760,'pod')]);
 step(r,{fire:true});
 assert.deepEqual([r.hits,r.kills,r.score],[1,0,-150]);
 const q=start([enemy(360,775)]);
 q.bullets=[{x:360,y:780},{x:360,y:781}];step(q);
 assert.deepEqual([q.kills,q.score,q.bullets.length],[1,100,1]);
 console.log('PASS simultaneous and nearest impacts: one bullet, one target, one award');
}
{
 const s=start();
 advance(s,33,{fire:true,right:true});
 assert.deepEqual([s.shots,s.heat,s.locked,s.x],[5,100,true,558]);
 advance(s,69,{fire:true,right:true});
 assert.deepEqual([s.locked,s.heat,s.shots,s.x],[true,31,5,684]);
 step(s,{fire:true});assert.deepEqual([s.locked,s.heat,s.shots],[false,30,5]);
 step(s,{fire:true});assert.equal(s.shots,6);
 advance(s,120,{left:true});
 assert.deepEqual([s.shots,s.heat,s.x],[6,0,36]);
 advance(s,20,{left:true,right:true});assert.equal(s.x,36);
 console.log('PASS heat 100 -> 31 -> 30 -> ready, release, steering and clamps');
}
{
 const s=start(Scenario.waves);
 assert.equal(s.waves.length,60);
 assert(s.waves.every((w,i)=>Number.isInteger(w.tick)&&w.tick>0&&w.tick<=3600&&
   (!i||s.waves[i-1].tick<=w.tick)&&['drone','pod'].includes(w.kind)&&
   [w.x,w.y,w.vx,w.vy].every(Number.isFinite)));
 advance(s,3599);
 assert.equal(s.done,false);
 step(s);assert.deepEqual([s.tick,s.done,s.saved,s.missed,s.score,s.units.length],[3600,true,13,47,0,0]);
 const last=start([{...enemy(360,775),tick:3600},{...enemy(360,775),tick:3601}]);
 advance(last,3599);step(last,{fire:true});assert.equal(last.score,100);
 const frozen=JSON.stringify(last);advance(last,360,{fire:true,right:true});
 assert.equal(JSON.stringify(last),frozen);
 console.log('PASS all 60 objects; tick 3600 counts, subsequent ticks frozen');
}
{
 // Cross-check sight predictions against actual trajectories without future spawns.
 let hits=0;
 for(let n=0;n<170;n++){
   const s=start([enemy(365+n%83,80+3*n,n%2?'pod':'drone',-(n%6)*.6,2.5)]);
   step(s);const u=sight(s);
   step(s,{fire:true});advance(s,55);
   assert.equal(!!u,s.hits+s.kills===1);
   if(u)hits++;
 }
 assert(hits>0&&hits<170);
 console.log('PASS sight vs. 170 moving-object simulations');
}
{
 // Legal input only: horizontal movement, single shots when a clear intercept exists.
 const s=start(Scenario.waves);
 while(!s.done){
   const goal=s.units.filter(u=>u.kind==='drone'&&u.y<713).sort((x,y)=>y.y-x.y)[0];
   const dx=goal?goal.x-s.x:0;
   const shoot=sight(s)?.kind==='drone'&&s.bullets.length===0;
   step(s,{left:!shoot&&dx< -3,right:!shoot&&dx>3,fire:shoot});
 }
 assert(s.score>=Scenario.goal);
 assert.equal(s.kills+s.missed,47);assert.equal(s.saved+s.hits,13);
 console.log('PASS playable win using ordinary inputs:',s.score,'points,',s.hits,'friendly hits');
}
