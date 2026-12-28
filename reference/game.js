(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const step=1000/60;
  const activeCodes=new Set(),keys=new Set(),touches=new Map(),buttons=[...document.querySelectorAll('[data-key]')];
  let s=Beacon.start(Scenario.waves),mode='ready',last=null,lag=0;
  const mobile=()=>matchMedia('(pointer:coarse),(max-width:590px)').matches;
  const tutorial=()=>mobile()?'按住方向键横移，另一指开火，松开散热':'← → 或 A D 横移　空格射击　松开散热';
  const held=k=>keys.has(k)||Array.from(touches.values()).includes(k);
  const input=()=>({left:held('left'),right:held('right'),fire:held('fire')});
  const mark=()=>buttons.forEach(b=>b.classList.toggle('held',held(b.dataset.key)));
  function clear(){
    activeCodes.clear();keys.clear();touches.clear();mark();last=null;lag=0;
  }
  let loaded=false,runningLast=false;
  function hud(){
    const playing=mode==='running';
    if(playing!==runningLast){
      $('flight').hidden=!playing;
      runningLast=playing;
    }
    $('rescued').textContent=s.saved;
    $('target').textContent=s.score>=Scenario.goal?'目标达成':'目标 '+Scenario.goal;
    const seconds=Math.ceil((Beacon.limit-s.tick)/60);
    $('timer').textContent=seconds===60?'01:00':'00:'+String(seconds).padStart(2,'0');
    $('timer').classList.toggle('urgent',seconds<=10);
    $('points').textContent=(s.score<0?'−':'')+String(Math.abs(s.score)).padStart(4,'0');
    $('phase').textContent='第 '+Scenario.phases.filter(w=>w.first<=Math.max(1,s.tick)).length+' 波 / 3';
    $('heat').classList.toggle('hot',s.locked);
    $('heatLabel').textContent=(s.locked?'⚠ 过热 ':'炮温 ')+s.heat+'%'+(s.heat===0?' · 就绪':'');
    $('bar').style.width=s.heat+'%';
  }
  function paint(){View.draw(s,mode);hud();}
  function change(next){
    clear();
    mode=next;
    const paused=mode==='paused',end=mode==='end';
    $('panel').hidden=mode==='running';
    $('pause').disabled=mode==='ready'||end;
    $('pause').textContent=paused?'▶':'Ⅱ';
    $('pause').setAttribute('aria-label',paused?'继续':'暂停');
    $('pause').title=paused?'继续 P':'暂停 P';
    buttons.forEach(b=>b.disabled=mode!=='running');
    if(paused||end){
      $('tag').textContent=paused?'PAUSE  /  计时已冻结':'N° 01229  /  航道报告';
      $('title').textContent=paused?'值守暂停':(s.score>=Scenario.goal?'值守成功':'再接再厉');
      $('caption').textContent='得分 '+s.score+'　目标 '+Scenario.goal;
      $('guide').hidden=true;
      $('summary').textContent='拦截 '+s.kills+' 架　漏过 '+s.missed+' 架\n救生舱通过 '+s.saved+' 艘　误击 '+s.hits+' 艘';
      $('launch').textContent=paused?'继续值守':'再来一局';
      $('hint').textContent=paused?tutorial():'每架 +100　误击 −150　点射可防过热';
      $('live').textContent=$('title').textContent+'，'+$('caption').textContent;
    } else if(mode==='ready'){
      $('hint').textContent=tutorial();
    } else $('live').textContent='值守中';
    paint();
  }
  function begin(){
    if(!loaded)return;
    s=Beacon.start(Scenario.waves);
    change('running');
  }
  function toggle(){
    if(mode==='running')change('paused');
    else if(mode==='paused')change('running');
  }
  $('launch').onclick=()=>mode==='paused'?toggle():begin();
  $('restart').onclick=begin;
  $('pause').onclick=toggle;
  const map={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'fire'};
  // Different keys for the same direction must release independently.
  function keyboard(){
    keys.clear();for(const k of activeCodes)keys.add(map[k]);mark();
  }
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='KeyR'||e.code==='KeyP'||e.code==='Escape'){
      e.preventDefault();
      if(e.repeat)return;
      if(e.code==='KeyR')begin();else toggle();
    } else if(e.code==='Enter'&&mode!=='running'&&document.activeElement===document.body){
      e.preventDefault();if(!e.repeat)$('launch').click();
    } else if(map[e.code]&&mode==='running'){
      e.preventDefault();
      if(e.repeat)return;
      activeCodes.add(e.code);keyboard();
    }
  });
  window.addEventListener('keyup',e=>{if(activeCodes.delete(e.code))keyboard();});
  buttons.forEach(b=>{
    b.addEventListener('pointerdown',e=>{
      if(mode!=='running'||e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,b.dataset.key);mark();
    });
    const release=e=>{touches.delete(e.pointerId);mark();};
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,release);
  });
  function freeze(){if(mode==='running')change('paused');}
  window.addEventListener('blur',freeze);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze();});
  window.addEventListener('pagehide',freeze);
  function resize(){
    if(!loaded)return;
    View.resize();paint();
    if(mode==='ready'||mode==='paused')$('hint').textContent=tutorial();
  }
  window.addEventListener('resize',resize);
  function frame(now){
    if(mode==='running'){
      if(last!==null && now-last>1250){
        freeze();requestAnimationFrame(frame);return;
      }
      if(last!==null)lag+=Math.max(0,now-last);
      last=now;
      const action=input();
      while(lag+1e-7>=step&&!s.done){
        lag-=step;Beacon.step(s,action);
      }
      if(s.done)change('end');else paint();
    }
    requestAnimationFrame(frame);
  }
  // Read-only observations for exhibit diagnostics and browser acceptance tests.
  window.readBeacon=()=>({mode,tick:s.tick,score:s.score,heat:s.heat,locked:s.locked,
    saved:s.saved,hits:s.hits,kills:s.kills,missed:s.missed,sight:Beacon.sight(s)?.kind||null,
    x:s.x,shots:s.shots,bullets:s.bullets.length,units:s.units.length,...input()});
  View.ready.then(()=>{
    loaded=true;resize();change('ready');
    $('launch').disabled=$('restart').disabled=false;
    requestAnimationFrame(frame);
  })
    .catch(()=>{$('caption').textContent='图形资源加载失败，请保留 inputs 目录并刷新';$('launch').disabled=true;});
})();
