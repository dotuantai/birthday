'use strict';

const get = id => document.getElementById(id);
const details = window.birthday;
const icons = {
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  reset:'<path d="M3 10a9 9 0 1 1 1.5 7M3 4v6h6"/>',
  drag:'<path d="m4 9-3 3 3 3m16-6 3 3-3 3M6 14v-3a2 2 0 0 1 2 2V6a1.3 1.3 0 1 1 2.6 0v5-7a1.35 1.35 0 0 1 2.7 0v7-5a1.25 1.25 0 0 1 2.5 0v6-3a1.2 1.2 0 0 1 2.4 0v6a6 6 0 0 1-12 0z" stroke-width="1.6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>', left:'<path d="m15 5-7 7 7 7"/>',
  right:'<path d="m9 5 7 7-7 7"/>', plus:'<path d="M5 12h14M12 5v14"/>', minus:'<path d="M5 12h14"/>'
};
document.querySelectorAll('[data-icon]').forEach(el=>{
  el.outerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[el.dataset.icon]+'</svg>';
});
const greeting='Happy Birthday,';
const title=greeting+' '+details.name+'!';
document.title=title;
get('headline').setAttribute('aria-label',title);
const headline=get('headline');
const nameLine=document.createElement('b');
const letters=Array.from(title.normalize('NFC'));
const spans=letters.map((letter,i)=>{
  const span=document.createElement('span');
  span.textContent=letter;
  span.setAttribute('aria-hidden','true');
  if(i>greeting.length) span.className='name';
  (i<=greeting.length ? headline : nameLine).append(span);
  return span;
});
headline.append(nameLine);
function fitTitle(){
  const split=getComputedStyle(nameLine).display==='block';
  spans[greeting.length].style.display=split?'none':'inline-block';
  spans.forEach((span,i)=>{
    let u=i/(letters.length-1);
    if(split) u=i<greeting.length ? i/(greeting.length-1) : (i-greeting.length-1)/Math.max(1,letters.length-greeting.length-2);
    const arc=(u-.5)*2;
    span.style.transform='translateY('+(arc*arc*.18)+'em) rotate('+(arc*6)+'deg)';
  });
  const panel=get('hudPanel');
  const expanded=panel && !panel.classList.contains('collapsed');
  const sidePanel=expanded && innerWidth>750;
  const available=sidePanel ? panel.getBoundingClientRect().left : innerWidth;
  headline.style.scale=Math.min(1, available*(split ? .91 : .88)/headline.offsetWidth);
  headline.style.translate=sidePanel ? (available-innerWidth)/2+'px 0' : '';
  get('world').classList.toggle('hud-open-mobile',innerWidth<=750 && expanded);
}
document.fonts.ready.then(fitTitle);
window.addEventListener('resize',fitTitle);
get('letterTitle').textContent='Gửi '+details.name+' yêu quý';
for(const line of details.letter){
  const p=document.createElement('p');
  p.textContent=line.replaceAll('{name}',details.name); get('message').append(p);
}
document.querySelector('.signature').textContent=details.signature;
for(let i=0;i<86;i++){
  const star=document.createElement('span');
  star.textContent=i%3===0?'✦':'•';
  star.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*92+'%;font-size:'+(Math.random()*18+6)+'px;animation-delay:-'+Math.random()*4+'s';
  get('stars').append(star);
}

let photoIndex=0;
function showPhoto(index) {
  const count=details.photos.length;
  photoIndex=(index+count)%count;
  const item=details.photos[photoIndex];
  get('photo').src='birthday/photos/'+item.file;
  get('photo').alt=get('caption').textContent=item.caption;
  get('position').textContent=(photoIndex+1)+' / '+count;
  if(!get('album').open) get('album').showModal();
}
get('prev').onclick=()=>showPhoto(photoIndex-1);
get('next').onclick=()=>showPhoto(photoIndex+1);
get('album').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft') showPhoto(photoIndex-1);
  if(e.key==='ArrowRight') showPhoto(photoIndex+1);
});
let startX;
get('photo').onpointerdown=e=>{startX=e.clientX; e.target.setPointerCapture(e.pointerId);};
get('photo').onpointerup=e=>{
  if(Math.abs(startX-e.clientX)>42) showPhoto(photoIndex+Math.sign(startX-e.clientX));
};
for(const dialog of document.querySelectorAll('dialog:not(#fwSettings)')){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const rect=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)) dialog.close();
  };
  dialog.addEventListener('close',()=>{
    island.cameraController.restoreState();
  });
}

let lit=true, nightMode=false, noticeTimer;
function showNotice(text){
  const notice=get('notice');
  clearTimeout(noticeTimer);
  notice.textContent=text;
  notice.classList.toggle('show',Boolean(text));
  if(text) noticeTimer=setTimeout(()=>notice.classList.remove('show'),3900);
}
function setNightTheme(next){
  nightMode=next;
  island.setNight(nightMode);
  get('world').classList.toggle('night',nightMode);
  hud.setNight(nightMode);
}
function toggleCandles(){
  lit=!lit;
  island.setLit(lit);
  setNightTheme(!lit);
  celebration.clear();
  showNotice(lit ? '' : 'Chúc mừng sinh nhật '+details.name+'!');
  if(island.cameraController.activeId==='cake' && island.cameraController.mode!==CAMERA_MODE.TRANSITION){
    hud.setAction(island.cameraTargets.cake,lit);
  }
  if(!lit && !matchMedia('(prefers-reduced-motion: reduce)').matches) celebration.start();
}

function triggerEvent(action){
  if(action==='cake'){ toggleCandles(); return; }
  if(action==='fireworks'){fireworksCtrl.open();return;}
  island.cameraController.saveState();
  if(action==='delivery') island.delivery.open();
  else if(action==='galaxy') galaxyCtrl.open();
  else if(action==='balloons') balloonsCtrl.open();
  else if(action==='bouquet') bouquetCtrl.open();
  else if(action==='letter') get('letter').showModal();
  else if(action==='album') showPhoto(0);
  else if(action.startsWith('photo-')) showPhoto(Number(action.slice(6)));
}
function toggleFullscreen(){
  if(document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}

let hud;
const celebration=createCelebration(get('confetti'),get('candleSparks'));
const music=createMusicPlayer(
  playing=>hud.setMusicPlaying(playing),
  (muted,volume)=>hud.setMuted(muted,volume)
);
const island=createIsland(get('stage'),triggerEvent,{
  onModeChange(mode,activeId,settled,cfg){
    if(!hud) return;
    hud.setActive(activeId);
    get('world').classList.toggle('focusing',activeId!=='overview');
    if(mode===CAMERA_MODE.TRANSITION || activeId==='overview'){
      hud.hideAction();
    } else if(settled){
      hud.setAction(cfg,lit);
    }
  }
});
hud=setupControlPanel({
  onFocus:id=>island.cameraController.focusOn(id),
  onAction:triggerEvent,
  onToggleTheme:()=>setNightTheme(!nightMode),
  onToggleFullscreen:toggleFullscreen,
  onToggleMusic:music.toggleMusic,
  onVolumeChange:music.setMusicVolume,
  onToggleMute:music.toggleMusicMute,
  onPanelLayout(topInset){
    island.cameraController.setPanelInset(topInset);
    fitTitle();
  }
});
const bouquetCtrl=setupBouquet(island,details);
const balloonsCtrl=setupBalloons(details);
const galaxyCtrl=setupGalaxy(details,showPhoto,island);
const fireworksCtrl=setupFireworks({
  island,details,hud,getAudio:music.getAudio,setNightTheme,getNight:()=>nightMode,
  clearParty(){
    celebration.clear();
    showNotice('');
  }
});
get('plus').onclick=()=>island.changeZoom(1.16);
get('minus').onclick=()=>island.changeZoom(1/1.16);
