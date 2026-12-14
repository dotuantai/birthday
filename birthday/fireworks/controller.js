'use strict';

function setupFireworks({island,details,hud,getAudio,setNightTheme,getNight,clearParty}) {
  const byId=id=>document.getElementById(id);
  const defaults={colors:[],birthdayPatterns:[],...details.fireworks};
  const options={...defaults};
  const ui=byId('fwUI'), settings=byId('fwSettings'), hint=byId('fireworksHint');
  const world=byId('world'), glow=byId('fwGlow'), ring=byId('fwHold');
  const showBtn=byId('fireworksShow'), autoBtn=byId('fireworksAuto'), soundBtn=byId('fwSound');
  const message=byId('fwMessage'), typeSelect=byId('fwType');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const camera=island.cameraController;
  const sound=createFireworkAudio(getAudio,options);
  const engine=createBirthdayFireworks(byId('fwTrails'),byId('fwMain'),options,
    details.name,illuminate,sound.play);
  const types={
    Random:'Ngẫu nhiên',Crysanthemum:'Hoa cúc',Crackle:'Tia lửa',Crossette:'Phân nhánh',
    'Falling Leaves':'Lá rơi',Floral:'Chùm hoa',Ghost:'Đổi màu','Horse Tail':'Đuôi sao chổi',
    Palm:'Cây cọ',Ring:'Vòng tròn',Strobe:'Lấp lánh',Willow:'Liễu rủ',
    heart:'Trái tim',star:'Ngôi sao',crown:'Vương miện',butterfly:'Cánh bướm',
    cake:'Bánh sinh nhật',name:details.name,happyBirthday:'Happy Birthday'
  };
  for(const type of ['Random',...engine.types,...BirthdayPatterns.names]){
    typeSelect.add(new Option(types[type],type));
  }

  let active=false, before, hold, last, elapsed, nextAuto, show, glowPower=0;
  let finished=false, sequence=0;
  function illuminate(x,y,color){
    if(reduced.matches) return;
    if(options.islandLighting) island.flashFirework(color,x/innerWidth,options.brightness);
    if(options.skyLighting) {
      glow.style.background='radial-gradient(ellipse at '+x+'px '+y+'px,'+color+', transparent 63%)';
      glowPower=.45*options.brightness;
    }
  }

  function sync(){
    soundBtn.setAttribute('aria-pressed',String(options.soundEnabled));
    soundBtn.title=options.soundEnabled?'Tắt tiếng pháo hoa':'Bật tiếng pháo hoa';
    autoBtn.setAttribute('aria-pressed',String(options.autoPlay && !show && !finished));
    showBtn.querySelector('span').textContent=finished?'Xem lại':show?'Dừng diễn':'Trình diễn';
    showBtn.setAttribute('aria-pressed',String(!!show));
    byId('fwAudio').checked=options.soundEnabled;
    byId('fwAutoplay').checked=options.autoPlay;
    byId('fwExposure').checked=options.longExposure;
    byId('fwLight').value=options.brightness;
    byId('fwSize').value=options.shellSize;
    byId('fwQuality').value=options.quality;
    typeSelect.value=options.shellType;
    ui.classList.toggle('fw-finished',finished);
    message.hidden=!finished;
  }
  function setSound(enabled){
    options.soundEnabled=enabled;
    if(enabled) sound.unlock(); else sound.stop();
    sync();
  }
  function setAuto(value){
    show=null;
    finished=false;
    options.autoPlay=value;
    nextAuto=elapsed+150;
    hint.hidden=true;
    sync();
  }
  function cancel(){
    hold=null;
    ring.style.display='none';
  }
  function press(e){
    if(!active || settings.open) return;
    hold={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now()};
    ring.style.left=hold.x+'px';
    ring.style.top=hold.y+'px';
    hint.hidden=true;
    if(finished){finished=false;nextAuto=elapsed+1800;sync()}
  }
  function release(e){
    if(!hold || hold.id!==e.pointerId) return;
    const {x,y,time}=hold;
    cancel();
    if(Math.hypot(x-e.clientX,y-e.clientY)>6) return;
    const duration=performance.now()-time;
    const size=duration<500 ? options.shellSize : Math.min(4,options.shellSize+1.5);
    engine.launch(x,y,duration>=2000?'name':options.shellType,size,null,
      duration>=1000 && duration<2000);
  }

  function toggleShow(){
    hint.hidden=true;
    finished=false;
    engine.resize();
    ui.querySelectorAll('.fw-confetti').forEach(el=>el.remove());
    show=show ? null : birthdayFireworksShow(Math.max(5,Number(options.showDuration)||35),reduced.matches);
    nextAuto=elapsed+1000;
    sync();
  }
  function launchCue({x,y,type,size,tint}){
    engine.launch(innerWidth*x,innerHeight*y,type,size,tint);
  }

  function finish(){
    show=null;
    finished=true;
    message.textContent=options.finaleMessage;
    sync();
    if(reduced.matches) return;
    for(let i=0;i<56;i++){
      const piece=document.createElement('i');
      piece.className='fw-confetti';
      piece.style.cssText='left:'+Math.random()*100+'%;background:'+(options.colors[i%options.colors.length] || '#FFE2A3')+
        ';animation-delay:'+Math.random()*.8+'s;animation-duration:'+(2+Math.random()*2)+'s';
      piece.onanimationend=()=>piece.remove();
      ui.append(piece);
    }
  }

  function frame(now){
    if(!active || document.hidden || settings.open) {last=0;return}
    const delta=last ? Math.max(0,now-last) : 0;
    last=now;
    elapsed+=delta;
    if(elapsed>3200) hint.hidden=true;
    if(hold){
      const duration=now-hold.time;
      if(duration>220){
        ring.style.display='block';
        ring.style.setProperty('--charge',Math.min(1,duration/2000)*360+'deg');
        ring.classList.toggle('charged',duration>=2000);
      }
    }
    if(show){
      if(show(delta,launchCue)) finish();
    }else if(options.autoPlay && !finished && elapsed>=nextAuto){
      const pair=!reduced.matches && sequence++%4===2;
      const x=pair ? .24 : .18+Math.random()*.64;
      const y=.23+Math.random()*.2;
      launchCue({x,y,type:options.shellType,size:options.shellSize});
      if(pair) launchCue({x:1-x,y,type:options.shellType,size:options.shellSize});
      nextAuto=elapsed+(reduced.matches?3400:1000+Math.random()*1300);
    }
    if(glowPower>0) {
      glowPower=Math.max(0,glowPower-delta*.00085);
      glow.style.opacity=glowPower;
    }
    // Use the island's clock. Split slow frames to preserve particle physics.
    let remaining=Math.min(delta,120);
    while(remaining>0){
      const ms=Math.min(remaining,32);
      engine.step(ms);
      remaining-=ms;
    }
  }

  function onKey(e){
    if(settings.open) return;
    if(e.key==='Escape') {e.preventDefault();close()}
    if(e.target===byId('stage') && (e.key===' ' || e.key==='Enter')){
      e.preventDefault();
      if(!e.repeat) {
        hint.hidden=true;
        if(finished){finished=false;sync()}
        engine.launch(innerWidth*.5,innerHeight*.32,options.shellType);
      }
    }
  }
  function resize(){
    cancel();
    engine.resize();
  }
  function visibility(){
    last=0;
    cancel();
    if(document.hidden) sound.stop();
    else sound.unlock();
  }
  function open(){
    if(active || !defaults.enabled) return;
    active=true;
    before={night:getNight(),collapsed:hud.isCollapsed(),focus:document.activeElement};
    camera.saveState();
    clearParty();
    ui.hidden=false;
    hint.hidden=false;
    byId('hudPanel').inert=true;
    hud.setCollapsed(true);
    hud.hideAction();
    document.body.classList.add('fireworks-active');
    world.classList.add('fireworks-mode');
    setNightTheme(true);
    camera.focusOn('fireworks');
    island.setFireworks({frame,press,release,cancel});
    elapsed=last=sequence=0;
    show=null;
    finished=false;
    sound.unlock();
    toggleShow();
    byId('stage').focus({preventScroll:true});
    window.addEventListener('resize',resize);
    window.addEventListener('keydown',onKey);
    document.addEventListener('visibilitychange',visibility);
  }
  function close(){
    if(!active) return;
    active=false;
    window.removeEventListener('resize',resize);
    window.removeEventListener('keydown',onKey);
    document.removeEventListener('visibilitychange',visibility);
    if(settings.open) settings.close();
    cancel();
    show=null;
    island.setFireworks(null);
    engine.clear();
    // Release the high-DPI backing stores until the next visit.
    for (const canvas of [byId('fwMain'),byId('fwTrails')]) canvas.width=canvas.height=1;
    sound.stop();
    glowPower=0;
    glow.style.opacity=0;
    ui.querySelectorAll('.fw-confetti').forEach(el=>el.remove());
    ui.hidden=true;
    document.body.classList.remove('fireworks-active');
    world.classList.remove('fireworks-mode');
    byId('hudPanel').inert=false;
    hud.setCollapsed(before.collapsed);
    setNightTheme(before.night);
    camera.restoreState();
    before.focus?.focus({preventScroll:true});
  }
  byId('fireworksExit').onclick=close;
  showBtn.onclick=toggleShow;
  autoBtn.onclick=()=>setAuto(!!show || !options.autoPlay);
  soundBtn.onclick=()=>setSound(!options.soundEnabled);
  byId('fwOptions').onclick=()=>{
    cancel();
    last=0;
    settings.showModal();
  };
  byId('fwDone').onclick=()=>settings.close();
  settings.addEventListener('close',()=>{last=0});
  settings.onclick=e=>{
    const b=settings.getBoundingClientRect();
    if(e.target===settings && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) settings.close();
  };
  typeSelect.onchange=()=>{options.shellType=typeSelect.value};
  byId('fwSize').oninput=e=>{options.shellSize=+e.target.value};
  byId('fwLight').oninput=e=>{options.brightness=+e.target.value};
  byId('fwQuality').onchange=e=>{options.quality=e.target.value;resize()};
  byId('fwAudio').onchange=e=>setSound(e.target.checked);
  byId('fwAutoplay').onchange=e=>setAuto(e.target.checked);
  byId('fwExposure').onchange=e=>{options.longExposure=e.target.checked};
  byId('fwReset').onclick=()=>{
    Object.assign(options,defaults);
    setSound(options.soundEnabled);
    setAuto(options.autoPlay);
    resize();
  };
  return {open};
}
