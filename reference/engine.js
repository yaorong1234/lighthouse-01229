/* LIGHTHOUSE-01229. World coordinates in pixels, one tick = 1/60 second. */
(function (root) {
  "use strict";
  const limit = 3600;
  const start = (waves = []) => ({
    tick:0, x:360, heat:0, locked:false, cooldown:0, score:0,
    kills:0, hits:0, saved:0, missed:0, shots:0, done:false,
    bullets:[], units:[], fx:[], waves, cursor:0
  });

  // First contact in [0,1] for two translating discs in relative coordinates.
  function contact(x,y,dx,dy,r) {
    const c=x*x+y*y-r*r;
    if (c<=0) return 0;
    const a=dx*dx+dy*dy, b=x*dx+y*dy;
    if (!a || b>=0) return Infinity;
    // Test the nearest point on the finite segment before solving for entry.
    // Squared distances near tangency can differ by a few rounding units.
    const closest=Math.min(1,-b/a);
    const nx=x+closest*dx,ny=y+closest*dy;
    const d2=nx*nx+ny*ny, r2=r*r;
    if (d2-r2>16*Number.EPSILON*Math.max(r2,d2)) return Infinity;
    const disc=Math.max(0,b*b-a*c);
    return Math.min(1,c/(-b+Math.sqrt(disc)));
  }
  const sweep=(...params)=>Number.isFinite(contact(...params));
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

  function steer(u) {
    if (u.x+u.vx>690 || u.x+u.vx<30) u.vx=-u.vx;
  }

  // Predict the first impact of one shot against visible objects only.
  // Use the same steering and swept contact rules as the actual projectile.
  function sight(s) {
    let target=null, first=Infinity;
    for (const current of s.units) {
      const u={...current};
      for(let i=0,y=782;i<first && y>=-4 && y>=u.y-4-u.r;i++,y-=16){
        steer(u);
        const t=contact(s.x-u.x,y-u.y,-u.vx,-16-u.vy,4+u.r);
        if(i+t<first){first=i+t;target=current;break;}
        u.x+=u.vx;u.y+=u.vy;
      }
    }
    return target;
  }

  function step(s,keys={}) {
    if (s.done) return;
    s.tick++;
    s.fx=s.fx.filter(f=>++f.age<30);
    s.x=clamp(s.x+6*(Number(!!keys.right)-Number(!!keys.left)),36,684);
    if (s.cooldown>0) s.cooldown--;
    if (s.locked || !keys.fire) {
      s.heat=Math.max(0,s.heat-1);
      if (s.heat<=30) s.locked=false;
    } else if (s.cooldown===0) {
      s.bullets.push({x:s.x,y:782});
      s.shots++;
      s.cooldown=8;
      s.heat=Math.min(100,s.heat+20);
      if (s.heat===100) s.locked=true;
    }
    while (s.cursor<s.waves.length && s.waves[s.cursor].tick===s.tick) {
      const w=s.waves[s.cursor++];
      s.units.push({...w,r:w.kind==='pod'?26:24});
    }
    for (const u of s.units) steer(u);
    const events=[];
    for (const b of s.bullets) {
      for (const u of s.units) {
        const t=contact(b.x-u.x,b.y-u.y,-u.vx,-16-u.vy,4+u.r);
        if (t!==Infinity) events.push({b,u,t});
      }
    }
    // Process impacts in time order. Stable sort resolves exact ties by spawn order.
    events.sort((a,b)=>a.t-b.t);
    for (const {b,u,t} of events) {
      if (b.dead || u.dead) continue;
      b.dead=u.dead=true;
      if (u.kind==='pod') { s.hits++; s.score-=150; }
      else { s.kills++; s.score+=100; }
      s.fx.push({x:u.x+u.vx*t,y:u.y+u.vy*t,kind:u.kind,age:0});
    }
    s.bullets=s.bullets.filter(b=>!b.dead && (b.y-=16)>=-4);
    s.units=s.units.filter(u=>{
      if (u.dead) return false;
      u.x+=u.vx; u.y+=u.vy;
      if (u.y<=890) return true;
      if (u.kind==='pod') s.saved++; else s.missed++;
      return false;
    });
    s.done=s.tick===limit;
  }
  root.Beacon={start,step,sweep,sight,limit};
})(globalThis);
