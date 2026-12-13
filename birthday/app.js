'use strict';

const get = id => document.getElementById(id);
const details = window.birthday;
const icons = {
  balloon:'<path fill="#8cdef3" stroke="#409ac9" d="M19 8c0 4.5-3.4 9-7 9s-7-4.5-7-9a7 7 0 0 1 14 0Z"/><path stroke="#fff" d="M8.5 7.5Q9 5.5 11 5"/><path stroke="#409ac9" d="m12 17-1.2 2h2.4L12 17c-1 3 3 3 1 6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  flower:'<path d="M12 6a3 3 0 1 0-5 3 3 3 0 1 0 1 5 3 3 0 1 0 5 1 3 3 0 1 0 4-4 3 3 0 1 0-5-5Z"/><circle cx="12" cy="10" r="2.5" fill="#ffcf67"/><path d="M13 15q0 5 4 7m-2-3q1-4 6-3-2 4-6 3Z" stroke="#49aa89" fill="#b6edc9"/>',
  reset:'<path d="M3 10a9 9 0 1 1 1.5 7M3 4v6h6"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  drag:'<path d="m4 9-3 3 3 3m16-6 3 3-3 3M6 14v-3a2 2 0 0 1 2 2V6a1.3 1.3 0 1 1 2.6 0v5-7a1.35 1.35 0 0 1 2.7 0v7-5a1.25 1.25 0 0 1 2.5 0v6-3a1.2 1.2 0 0 1 2.4 0v6a6 6 0 0 1-12 0z" stroke-width="1.6"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="4"/><path d="m3 7 9 6 9-6"/>',
  photo:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.6"/><path d="m4 18 4-4a2 2 0 0 1 3 0l1 1 4-5a2 2 0 0 1 3 0l2 2"/>',
  flame:'<path d="M12 22a8 8 0 0 1-7-12c.7 2 2.2 2.3 2.2 2.3C7 7 11.6 6 10.8 2c5 1.7 7.2 6.5 6.3 10 .9-.4 1.7-1 2-2.4A8 8 0 0 1 12 22Z"/><path fill="#fff" stroke="none" d="M12 21q-6-2-1-8l1 2 2-4q4 8-2 10Z"/>',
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
  const limit=innerWidth*(split ? .91 : .72);
  headline.style.scale=Math.min(1,limit/headline.offsetWidth);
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
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const rect=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)) dialog.close();
  };
}
get('letterBtn').onclick=()=>get('letter').showModal();
get('albumBtn').onclick=()=>showPhoto(0);

let partyFrame=0;
function celebrate(){
  const c=get('confetti'), ctx=c.getContext('2d');
  const sky=get('fireworks'), skyCtx=sky.getContext('2d');
  const ratio=Math.min(2,devicePixelRatio);
  c.width=innerWidth*ratio; c.height=innerHeight*ratio;
  sky.width=c.width; sky.height=c.height;
  skyCtx.scale(ratio,ratio);
  skyCtx.globalCompositeOperation='lighter';
  ctx.scale(ratio,ratio);
  const bursts=Array.from({length:7},(_,i)=>{
    const portrait=innerHeight>innerWidth;
    const heart=i%3!==2;
    const x=innerWidth*(i%2===0 ? .16 : .84);
    const y=innerHeight*(portrait ? (i%3===2 ? .73 : .29) : (.32+.15*(i%3)));
    const size=Math.min(innerHeight*.16,innerWidth*.124);
    const hue=[339,40,184,45,318,177,344][i];
    const sparks=Array.from({length:110},(_,j)=>{
      const a=j/110*Math.PI*2;
      let dx=Math.sin(a),dy=Math.cos(a);
      if(heart){
        dx=Math.sin(a)**3;
        dy=(-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a))/16;
      }
      const radius=size*(j%4===0?Math.random():.97+Math.random()*.065);
      return {dx:dx*radius,dy:dy*radius,delay:Math.random()*.08};
    });
    return {x,y,hue,sparks,start:.32+i*.81};
  });
  const pieces=Array.from({length:180},(_,i)=>({
    x:innerWidth*(i%2 ? .22 : .78), y:innerHeight*.78, angle:Math.random()*6,
    vx:(i%2?1:-1)*(Math.random()-.28)*innerWidth*.44,
    vy:-(.55+Math.random()*.72)*innerHeight,
    color:['#ff6e97','#fff8bd','#a2fff0','#ffe45a','#b389ff','#fffcf7'][i%6]
  }));
  const start=performance.now();
  function draw(now){
    const t=(now-start)/1000;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    skyCtx.clearRect(0,0,innerWidth,innerHeight);
    if(t>7.6) return;
    for(const burst of bursts){
      const elapsed=t-burst.start;
      if(elapsed<0||elapsed>2.2) continue;
      skyCtx.fillStyle='hsl('+burst.hue+' 100% 72%)';
      for(const p of burst.sparks){
        const age=elapsed-p.delay;
        if(age<0 || age>=2) continue;
        const dist=1-Math.exp(-4*age);
        const x=burst.x+p.dx*dist;
        const y=burst.y+p.dy*dist+age*age*13;
        skyCtx.globalAlpha=(1-age*.5)*(.74+.26*Math.cos(p.dx+age*17));
        skyCtx.beginPath();
        skyCtx.arc(x,y,1.8,0,Math.PI*2);
        skyCtx.fill();
        skyCtx.globalAlpha*=.22;
        skyCtx.beginPath();
        skyCtx.arc(x,y,4.7,0,Math.PI*2);
        skyCtx.fill();
      }
    }
    if(t<3) for(const p of pieces){
      ctx.save();
      ctx.translate(p.x+p.vx*t+15*Math.cos(5*t+p.angle),p.y+p.vy*t+innerHeight*t*t*.61);
      ctx.rotate(p.angle+t*6);
      ctx.fillStyle=p.color;
      ctx.fillRect(-4,-6,8*Math.cos(t*9+p.angle),12);
      ctx.restore();
    }
    partyFrame=requestAnimationFrame(draw);
  }
  partyFrame=requestAnimationFrame(draw);
}

// A small music box arrangement, synthesized locally after the first click.
let audio, song, playing=false;
function createSong(){
  const rate=audio.sampleRate, beat=.72;
  const buffer=audio.createBuffer(1,Math.ceil(beat*27*rate),rate);
  const samples=buffer.getChannelData(0);
  function note(midi,at,level){
    const start=Math.round(at*beat*rate);
    const omega=2*Math.PI*440*Math.pow(2,(midi-69)/12);
    const length=Math.min(samples.length-start,rate*2);
    for(let i=0;i<length;i++){
      const t=i/rate;
      const phase=t*omega;
      const wave=Math.sin(phase)+.26*Math.sin(phase*2.003)+.14*Math.cos(phase*3.98)*Math.exp(-t*6);
      samples[start+i]+=level*wave*Math.min(1,t*145)*Math.exp(-3*t);
    }
  }
  const tune=[
    [72,.75],[72,.25],[74,1],[72,1],[77,1],[76,2],
    [72,.75],[72,.25],[74,1],[72,1],[79,1],[77,2],
    [72,.75],[72,.25],[84,1],[81,1],[77,1],[76,1],[74,1],
    [82,.75],[82,.25],[81,1],[77,1],[79,1],[77,3]
  ];
  let at=0;
  for(const [pitch,length] of tune){note(pitch,at,.26);at+=length;}
  const chords=[[53,57,60],[48,52,55],[48,52,55],[53,57,60],[53,57,60],[46,50,53],[53,57,60],[53,57,60]];
  chords.forEach((chord,i)=>{
    chord.forEach((pitch,j)=>note(pitch,1+i*3+j,.139));
    note(chord[0]-12,1+i*3,.095);
  });
  return buffer;
}
get('music').onclick=async()=>{
  if(!audio){
    audio=new (window.AudioContext||window.webkitAudioContext)();
    song=audio.createBufferSource();
    song.buffer=createSong(); song.loop=true;
    song.connect(audio.destination); song.start();
  }
  playing=!playing;
  if(playing) await audio.resume(); else await audio.suspend();
  get('music').setAttribute('aria-pressed',String(playing));
  get('musicText').textContent=playing?'Tắt nhạc':'Bật nhạc';
};
let lit=true, noticeTimer;
function showNotice(text){
  const notice=get('notice');
  clearTimeout(noticeTimer);
  notice.textContent=text;
  notice.classList.toggle('show',Boolean(text));
  if(text) noticeTimer=setTimeout(()=>notice.classList.remove('show'),3900);
}
function toggleCandles(){
  lit=!lit;
  island.setLit(lit);
  get('world').classList.toggle('night',!lit);
  cancelAnimationFrame(partyFrame);
  for(const id of ['confetti','fireworks']){
    const canvas=get(id);
    canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
  }
  get('blow').querySelector('span').textContent=lit?'Thổi nến':'Thắp nến';
  showNotice(lit ? '' : 'Chúc mừng sinh nhật '+details.name+'!');
  if(!lit){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) celebrate();
  }
}

function selectObject(action){
  if(action==='delivery') get('rabbitBtn').click();
  if(action==='galaxy') get('galaxyBtn').click();
  if(action==='balloons') get('balloonsBtn').click();
  if(action==='bouquet') get('bouquetBtn').click();
  if(action==='cake') toggleCandles();
  if(action==='letter') get('letter').showModal();
  if(action==='album') showPhoto(0);
  if(action.startsWith('photo-')) showPhoto(Number(action.slice(6)));
}
if(!document.fullscreenEnabled) get('full').style.display='none';
get('full').onclick=()=>{
  if(document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
};
const island=createIsland(get('stage'),selectObject);
setupBouquet(island,details);
setupBalloons(details);
setupGalaxy(details,showPhoto,island);
get('reset').onclick=island.reset;
get('plus').onclick=()=>island.changeZoom(1.16);
get('minus').onclick=()=>island.changeZoom(1/1.16);
get('blow').onclick=toggleCandles;
