/* Two canvas layers. Redraw the detailed, seeded sky only on resize. */
(function (root) {
  "use strict";
  const sky=document.querySelector('#sky'), arena=document.querySelector('#arena');
  const a=arena.getContext('2d'), bg=sky.getContext('2d');
  const art={};
  for (const type of ['player','pod','drone']) {
    const img=new Image();
    img.src='../inputs/'+type+'.svg';
    art[type]=img;
  }
  const circle=(c,x,y,r,col)=>{
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=col; c.fill();
  };
  function halo(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    circle(c,x,y,r,g);
  }
  function poly(c,points,col) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.closePath(); c.fillStyle=col; c.fill();
  }
  function drawSky(w,h) {
    let seed=1229;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const c=bg, g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#040e22');g.addColorStop(.55,'#0b2843');g.addColorStop(1,'#020b1a');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    const m=Math.min(w,h);
    for (let i=0;i<110;i++) {
      const x=w*rand(),y=h*(.89-.74*x/w+(rand()-.5)*.38);
      halo(c,x,y,m*(.05+rand()*.25),i%3?'#147ca814':'#82528e14');
    }
    for (let i=0;i<Math.max(540,w*h/690);i++) {
      const x=w*rand(),y=h*rand(),r=.25+Math.pow(rand(),6)*1.2;
      if(r>1.36) {
        halo(c,x,y,10,'#72dfff64');
        c.fillStyle='#c2ffff7f';c.fillRect(x-4,y-.3,8,.6);c.fillRect(x-.3,y-4,.6,8);
      }
      circle(c,x,y,r,'rgba(196,237,255,'+(.2+rand()*.7)+')');
    }
    // Crescent with layered atmospheric bands and backlit orbital rings.
    const px=w*.865, py=h*.252, r=m*.162;
    c.save(); c.translate(px,py); c.rotate(-.33);
    halo(c,0,0,r*1.65,'#41e8ff75');
    function rings(start) {
      for (let i=0;i<28;i++) {
        c.beginPath();c.ellipse(0,0,r*(1.39+i*.031),r*(.27+i*.006),0,start,start+Math.PI);
        c.strokeStyle='rgba(151,230,255,'+(i===5?.56:rand()*.22)+')';
        c.lineWidth=i===5?1.8:.8;c.stroke();
      }
    }
    rings(Math.PI);
    const planet=c.createRadialGradient(-.74*r,-.8*r,0,0,0,r*1.17);
    ['#baefe6','#4aaab6','#186388','#103655','#091e37'].forEach((s,i)=>planet.addColorStop(i/4,s));
    circle(c,0,0,r,planet);
    c.save();c.clip();
    for(let i=0;i<43;i++){
      const y=(rand()*2-1)*r;
      c.fillStyle=i%3?'#051d3912':'#9eeae516';
      c.fillRect(-r,y,2*r,.3+rand()*r*.065);
    }
    circle(c,r*.30,r*.43,r*.996,'#04152c69');
    c.restore();
    c.beginPath();c.arc(0,0,r,2.84,5.53);c.lineWidth=2;c.strokeStyle='#8de4eaae';c.stroke();
    rings(0);c.restore();
    // Navigation beacon on a faceted rock shelf.
    c.save();c.translate(w*.114,h*.68);c.scale(m/720,m/720);
    function rock(x,y,size) {
      c.save();c.translate(x,y);c.scale(size,size);
      const pts=[[-105,-2],[-61,-28],[20,-34],[92,-17],[113,5],[51,51],[15,103],[-41,80],[-74,36]];
      const shades=['#25516a','#35697c','#42788a','#153d57','#102b47','#09223e','#06172d','#0e2c47','#19374e'];
      pts.forEach((p,i)=>poly(c,[p,pts[(i+1)%pts.length],[0,3]],shades[i]));
      c.restore();
    }
    rock(-27,13,1);rock(97,58,.2);rock(-80,132,.12);rock(35,168,.08);
    const beam=c.createLinearGradient(0,-137,345,-210);
    beam.addColorStop(0,'#ffd381ca');beam.addColorStop(.24,'#ffd28745');beam.addColorStop(1,'#ffd38700');
    poly(c,[[0,-138],[360,-318],[360,-172],[0,-127]],beam);
    poly(c,[[-34,-12],[-16,-119],[15,-119],[33,-12]],'#80a7aa');
    poly(c,[[0,-14],[0,-120],[15,-119],[33,-12]],'#1c455d');
    for (const y of [-51,-94]) {
      const w1=33+(y+12)*.16;
      poly(c,[[-w1,y],[w1,y],[w1-3,y-16],[3-w1,y-16]],'#bb5541');
    }
    c.fillStyle='#102740';c.fillRect(-28,-121,56,9);c.fillRect(-33,-16,66,7);
    c.fillRect(-6,-186,4,37);c.fillRect(-19,-148,38,27);
    poly(c,[[-25,-147],[0,-167],[25,-147]],'#ff884e');
    c.fillStyle='#ffdf89';c.fillRect(-14,-143,28,20);
    c.fillStyle='#fff8c7';c.fillRect(0,-143,9,20);
    halo(c,0,-132,63,'#ffae47c9');halo(c,0,-132,24,'#fff3b9ed');
    c.restore();
    const shade=c.createLinearGradient(0,h*.72,0,h);
    shade.addColorStop(0,'#06102500');shade.addColorStop(1,'#020b19e0');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    if (w<600) {c.fillStyle='#020b1f3d';c.fillRect(0,0,w,h);}
  }
  function resize() {
    const w=sky.clientWidth,h=sky.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
    sky.width=Math.round(w*ratio);sky.height=Math.round(h*ratio);
    bg.setTransform(ratio,0,0,ratio,0,0);drawSky(w,h);
    const top=document.querySelector("header").getBoundingClientRect().bottom+4;
    const space=document.querySelector("footer").getBoundingClientRect().top-top-4;
    const height=Math.min(space,w*1.25),width=height*.8;
    document.querySelector('#flight').dataset.layout=w*.96-width>=260?'sides':space-height>=98?'above':'none';
    const style=document.querySelector('#game').style;
    style.setProperty('--w',width+'px');style.setProperty('--h',height+'px');
    style.setProperty('--top',(top+(space-height)*.5)+'px');
    arena.width=Math.round(width*ratio);arena.height=Math.round(height*ratio);
    a.setTransform(arena.width/720,0,0,arena.height/900,0,0);
  }
  function sprite(type,x,y,w,h,angle=0) {
    const img=art[type];
    if (!img.naturalWidth) return;
    a.save(); a.translate(x,y);a.rotate(angle);
    a.drawImage(img,-w/2,-h/2,w,h);a.restore();
  }
  function targeting(s) {
    const u=Beacon.sight(s);
    const danger=u?.kind==='pod';
    const ink=danger?'#ffe498':'#77fff2';
    a.save();
    a.strokeStyle=ink;
    a.globalAlpha=danger?.94:.46;
    a.lineWidth=danger?3:1.6;
    a.setLineDash(danger?[12,10]:[5,16]);
    a.beginPath();a.moveTo(s.x,775);a.lineTo(s.x,0);a.stroke();
    a.setLineDash([]);a.globalAlpha=1;
    if(u){
      a.lineWidth=4;
      for(let i=0;i<4;i++){
        a.beginPath();a.arc(u.x,u.y,46,i*Math.PI/2+.48,i*Math.PI/2+1.08);a.stroke();
      }
    }
    a.restore();
    return danger;
  }
  function warnings(s,danger){
    // Keep warnings clear of both the barrel and the predicted flight path.
    a.save();a.font='bold 23px sans-serif';a.textAlign='center';
    const x=s.x+(s.x<=360?112:-112);
    function label(y,text,ink){
      a.fillStyle='#261f1a';a.fillRect(x-52,y,104,36);
      a.strokeStyle=ink;a.lineWidth=2;a.strokeRect(x-52,y,104,36);
      a.fillStyle=ink;a.fillText(text,x,y+26);
    }
    if(danger)label(780,'Ⅱ 让行','#ffe498');
    if(s.locked)label(824,'⚠ 过热','#ffd09b');
    a.restore();
  }
  function heatGauge(s){
    a.save();
    const x=Math.max(49,Math.min(s.x,671));
    a.lineWidth=6;
    for(let j=0;j<10;j++){
      a.beginPath();
      const angle=.18*Math.PI+j*.064*Math.PI;
      a.arc(x,815,52,angle,angle+.049*Math.PI);
      a.strokeStyle=j*10>=s.heat?'#43627d':s.locked?'#ff794c':j>=7?'#ffca75':'#62f8df';
      a.stroke();
    }
    a.restore();
  }
  function draw(s,mode) {
    const t=s.tick;
    a.clearRect(0,0,720,900);
    // Shift from cool night through violet to dawn as waves advance.
    const waves=Scenario.phases;
    const mix=first=>Math.max(0,Math.min(1,(t-first)/150));
    sky.style.filter='hue-rotate('+ (36*mix(waves[1].first)-67*mix(waves[2].first))+'deg)';
    a.fillStyle='#04132844';a.fillRect(0,0,720,900);
    for (let i=0;i<90;i++){
      a.fillStyle=i%4?'#b5f2ff44':'#8cd6ee80';
      a.fillRect((i*173)%719,(i*137+t*(1+i%4)*.47)%900,1.5,2+i%4);
    }
    for (let i=0;i<900;i+=36) {
      a.fillStyle=i%144===0?'#77e9ef88':'#579cae77';
      const width=i%144===0?13:6;
      a.fillRect(0,i,width,2);a.fillRect(720-width,i,width,2);
    }
    if (mode==='ready') {
      sprite('drone',132,102,90,80,-.28);
      sprite('drone',340,80,61,54,.18);
      sprite('pod',568,111,72,72,.2);
      sprite('drone',599,696,71,63,.28);
      sprite('drone',113,708,53,47,-.15);
    }
    const danger=mode==='running' && targeting(s);
    for (const u of s.units) {
      const pod=u.kind==='pod';
      halo(a,u.x,u.y,54,pod?'#37f1a440':'#ff663c4f');
      if (pod) {
        a.fillStyle='#99ffd9';
        for(let i=1;i<5;i++) circle(a,u.x-i*3*u.vx,u.y-i*3*u.vy,3-i*.5,'#80ffcb99');
      }
      sprite(u.kind,u.x,u.y,pod?60:72,pod?60:64,pod?0:u.vx*.2);
    }
    for (const b of s.bullets) {
      halo(a,b.x,b.y,18,'#5aeaffbf');
      a.fillStyle='#043547';a.fillRect(b.x-7,b.y-7,14,36);
      a.fillStyle='#59ebff';a.fillRect(b.x-5,b.y-5,10,32);
      a.fillStyle='#fff';a.fillRect(b.x-4,b.y-5,8,22);
    }
    halo(a,s.x,841,67,s.locked?'#ff743577':'#11e2ed69');
    for(const dx of [-12,12]){
      poly(a,[[s.x+dx-4,837],[s.x+dx+4,837],[s.x+dx,859+Math.sin(t*.65)*8]],'#62eeff');
    }
    sprite('player',s.x,815,76,84);
    if(mode==='running')heatGauge(s);
    for (const f of s.fx) {
      const bad=f.kind==='pod', k=f.age/30;
      a.globalAlpha=1-k;
      for (let n=0;n<14;n++) {
        const q=n*2.4, d=(20+75*k)*(1+n%3*.23);
        circle(a,f.x+Math.cos(q)*d,f.y+Math.sin(q)*d,3*(1-k)+1,n%2?'#fff4aa':'#ff7645');
      }
      a.fillStyle=bad?'#ff927e':'#ffe396';a.font='bold 31px monospace';a.textAlign='center';
      a.fillText(bad?'−150':'+100',Math.max(50,Math.min(670,f.x)),Math.max(32,f.y-45*k));
      a.globalAlpha=1;
    }
    if(mode==='running')warnings(s,danger);
    if(mode==='paused'||mode==='end'){a.fillStyle='#031024b8';a.fillRect(0,0,720,900);}
  }
  root.View={draw,resize,ready:Promise.all(Object.values(art).map(x=>x.decode()))};
})(globalThis);
