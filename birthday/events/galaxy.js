'use strict';

function setupGalaxy(details, showPhoto, island) {
  const el = id => document.getElementById(id);
  const dialog = el('galaxy'), orbit = el('orbit'), sky = el('cosmos');
  const cakeCanvas = el('asciiCake'), replayCake = el('replayCake'), islandBack = el('islandBack');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const step = Math.PI*2/details.photos.length;
  const finish = el('constellation'), back = el('orbitBack'), tools = el('orbitTools');
  const caption = el('memoryCaption'), message = el('cosmicMessage');
  const {clamp,smoothstep} = THREE.MathUtils;
  let stars, frame, last, pauseUntil, pointer, endStart;
  let cakeStarted=false, cakeStart=0, cakeScene=null, cakeRenderer=null, cakeWidth=0, cakeHeight=0;
  let angle=0, target=0, speed=0, pitch=0, active=-1, idle=0, time=0;
  let radius, height, width;

  const cards = details.photos.map(({file,caption},index) => {
    const button = document.createElement('button');
    const img = new Image();
    img.src = 'birthday/photos/'+file;
    img.alt = caption;
    img.draggable = false;
    button.append(img);
    button.className = 'memory';
    button.onclick = event => {
      if (event.detail && pointer?.moved) return;
      pause();
      showPhoto(index);
    };
    orbit.appendChild(button);
    return button;
  });
  function resize() {
    if (!dialog.open) return;
    width = dialog.clientWidth;
    height = dialog.clientHeight;
    radius = Math.min(width*.353,height*.54);
    stars.resize(width,height);
  }
  function pause() {
    pauseUntil = performance.now()+6500;
    idle = 0;
    speed = 0;
  }
  function rotate(direction) {
    pause();
    target = (Math.round(target/step)+direction)*step;
  }
  el('orbitNext').onclick = () => rotate(-1);
  el('orbitPrev').onclick = () => rotate(1);
  dialog.addEventListener('keydown',e => {
    if (endStart !== null) return;
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();
      rotate(e.key==='ArrowLeft' ? 1 : -1);
    }
  });
  orbit.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    pause();
    pointer = {id:e.pointerId,x:e.clientX,y:e.clientY,when:e.timeStamp,moved:false,down:true};
    e.target.setPointerCapture(e.pointerId);
  };
  orbit.onpointermove = e => {
    if (!pointer?.down || e.pointerId!==pointer.id) return;
    const dx = e.clientX-pointer.x, dy = e.clientY-pointer.y;
    if (!pointer.moved && Math.hypot(dx,dy)<5) return;
    pointer.moved = true;
    const delta = dx/Math.max(radius,120);
    target += delta;
    speed = clamp(delta*1000/Math.max(12,e.timeStamp-pointer.when),-3,3);
    pitch = clamp(pitch+dy/height,-.42,.42);
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.when = e.timeStamp;
  };
  orbit.onpointerup = orbit.onpointercancel = e => {
    if (pointer?.id!==e.pointerId) return;
    pointer.down = false;
    pauseUntil = performance.now()+6500;
    if (pointer.moved) {
      if (e.timeStamp-pointer.when>120 || reduce.matches) speed = 0;
      target = Math.round((target+speed*.15)/step)*step;
    }
  };
  orbit.onwheel = e => {
    e.preventDefault();
    pause();
    target -= clamp(e.deltaY || e.deltaX,-130,130)*.0028;
  };
  function displayPhotos(show) {
    orbit.hidden = tools.hidden = finish.hidden = !show;
    back.hidden = show;
    replayCake.hidden = islandBack.hidden = true;
    dialog.classList.toggle('finale',!show);
    dialog.classList.remove('cake-finale');
    pointer = null;
    cakeStarted = false;
    cakeWidth = 0;
    cakeHeight = 0;
    cakeCanvas.getContext('2d').setTransform(1,0,0,1,0,0);
    cakeCanvas.getContext('2d').clearRect(0,0,cakeCanvas.width,cakeCanvas.height);
    endStart = show ? null : performance.now();
    message.textContent = show ? '' : 'Happy Birthday, '+details.name+'!';
  }
  finish.onclick = () => {
    displayPhotos(false);
  };
  back.onclick = () => {
    displayPhotos(true);
    pause();
    finish.focus({preventScroll:true});
  };
  replayCake.onclick = () => {
    displayPhotos(false);
  };
  islandBack.onclick = () => dialog.close();

  function paint(now) {
    if (!dialog.open) return;
    frame = requestAnimationFrame(paint);
    const dt = clamp((now-last)/1000,0,.09);
    last = now;
    if (el('album').open) return;
    if (!reduce.matches) time += dt;
    if (endStart===null) {
      if (!reduce.matches && !pointer?.down && now>pauseUntil && !orbit.matches(':focus-within')) {
        target -= dt*.208;
        idle += dt;
        if (idle>31) displayPhotos(false);
      }
      angle += (target-angle)*(reduce.matches ? 1 : 1-Math.exp(-dt*(pointer?.down ? 20 : 9)));
      const index = ((Math.round(-angle/step)%cards.length)+cards.length)%cards.length;
      if (active!==index) {
        active = index;
        caption.textContent = details.photos[index].caption;
      }
      cards.forEach((card,i) => {
        const a = angle+i*step, z = Math.cos(a);
        const perspective = 1/(1-.16*z);
        const x = radius*Math.sin(a)*perspective;
        const lift = width<height*.78 ? .177 : .151;
        const y = (height*(lift+pitch*.065)*z-radius*.065*Math.sin(a))*perspective;
        const scale = (.88+.17*z)*perspective;
        card.style.transform = 'translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+scale+') rotate('+(-Math.sin(a)*7)+'deg)';
        card.style.zIndex = String(Math.round(100+z*90));
        card.style.filter = 'brightness('+(1+Math.min(0,z)*.23)+')';
      });
    }
    const elapsed = endStart===null ? 0 : (now-endStart)/1000;
    const smoother = (x,a,b) => {
      const t = clamp((x-a)/(b-a),0,1);
      return t*t*t*(t*(t*6-15)+10);
    };
    const textProgress = reduce.matches ? Number(endStart!==null) : smoothstep(elapsed,0,2.1);
    const liftProgress = reduce.matches ? Number(endStart!==null) : smoother(elapsed,3.1,4.9);
    const cakeStartTime = 4.3;
    const cakeFade = reduce.matches ? Number(endStart!==null) : smoothstep(elapsed,cakeStartTime,cakeStartTime+.8);
    stars.render(time,angle,pitch,textProgress,liftProgress,cakeFade);

    if (endStart!==null && (elapsed>=cakeStartTime || reduce.matches)) {
      if (!cakeStarted) {
        cakeStarted=true;
        cakeStart=now;
        cakeWidth=0;
        cakeHeight=0;
        cakeScene=AsciiCake.buildScene();
        cakeRenderer=new AsciiCake.AsciiCakeRenderer(cakeCanvas,{cols:100,rows:84,cw:9,ch:14,fontPx:15,showHint:false});
        dialog.classList.add('cake-finale');
        replayCake.hidden=false;
        islandBack.hidden=false;
      }
      const cw = cakeCanvas.clientWidth || width, ch = cakeCanvas.clientHeight || height;
      if (cakeWidth!==cw || cakeHeight!==ch) {
        cakeWidth=cw; cakeHeight=ch;
        cakeRenderer.resize(cw,ch);
      }
      const cakeTime=reduce.matches ? AsciiCake.T_MSG+4 : Math.max(0,(now-cakeStart)/1000);
      const frame=AsciiCake.stepFrame(cakeScene,cakeTime,100,84,9/14,'');
      cakeRenderer.render(frame,cakeTime);
    } else if (endStart!==null) {
      if (cakeStarted) cakeStarted=false;
      replayCake.hidden=true;
      islandBack.hidden=true;
    }
  }

  function openGalaxy() {
    if (!stars) stars = createCosmos(sky,details.name);
    angle = target = pitch = idle = time = 0;
    active = -1;
    displayPhotos(true);
    document.body.classList.add('inGalaxy');
    dialog.showModal();
    resize();
    island.takeOff();
    last = performance.now();
    pauseUntil = last+1200;
    paint(last);
  }

  window.addEventListener('resize',resize);
  dialog.addEventListener('close',() => {
    cancelAnimationFrame(frame);
    document.body.classList.remove('inGalaxy');
  });

  return {open:openGalaxy};
}

// Particles share one draw call. They move from the spiral arms into the
// sampled letter shapes before the ASCII cake appears.
function createCosmos(canvas,name) {
  const T = THREE;
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:false});
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.1,10);
  camera.position.z = 1;
  const geometry = new T.BufferGeometry();
  const count = 16500, tau = 2*Math.PI;
  const xyz = [], seeds = [];
  const glyph = new T.BufferAttribute(new Float32Array(count*3),3);
  const glyphTop = new T.BufferAttribute(new Float32Array(count*3),3);
  for (let i=0;i<count;i++) {
    const arm = i%3*tau/3;
    const r = Math.pow(Math.random(),1.38)*1.25;
    const a = arm+r*5.8+(Math.random()+Math.random()-1)*.92;
    const spread = (Math.random()+Math.random()-1)*(.1+r*.093);
    xyz.push(r*Math.sin(a)+spread, (Math.random()+Math.random()-1)*(.045+.065*r),r*Math.cos(a)+spread);
    seeds.push(Math.random());
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('glyph',glyph);
  geometry.setAttribute('glyphTop',glyphTop);
  geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
  const uniforms = {
    size:{value:new T.Vector2()},clock:{value:0},spin:{value:0},pitch:{value:0},
    lettering:{value:0},lift:{value:0},cakeFade:{value:0},dpr:{value:1}
  };
  const material = new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 glyph, glyphTop;
      attribute float seed;
      uniform vec2 size;
      uniform float clock,spin,pitch,lettering,lift,cakeFade,dpr;
      varying vec3 tint;
      varying float brightness;
      void main(){
        float m = min(size.x, size.y);
        float shimmer = .75 + .25*sin(seed*987. + clock*(1.+seed*3.));
        float diameter;
        vec2 pos;
        if(seed < .105){
          vec2 fixedStar = fract(vec2(seed*13264.,seed*87868.));
          pos = (fixedStar-.5)*size + vec2(5.*sin(spin+seed*743.), 9.*pitch);
          diameter = 1.5+pow(fract(seed*6472.),5.)*8.;
          tint = vec3(.7,.77,1.);
          brightness = shimmer*.87*mix(1.,.55,cakeFade);
        } else {
          float a = spin+clock*.035;
          vec2 orbit = mat2(cos(a),-sin(a),sin(a),cos(a))*position.xz;
          float radius = min(size.x*.61, size.y*.85);
          float depth = 1./(1.-orbit.y*.23);
          vec2 disc = vec2(orbit.x,position.y-orbit.y*(.33+pitch*.22)+.14*orbit.x)*depth*radius;
          float f = smoothstep(0.,1.,clamp(lettering*1.32-seed*.32,0.,1.));
          vec2 offset = vec2(cos(seed*984.),sin(seed*984.))*m*.17*sin(f*3.14159);
          vec2 wordPos = mix(glyph.xy,glyphTop.xy,lift);
          float wordRow = mix(glyph.z,glyphTop.z,lift);
          pos = mix(disc,wordPos,f)+offset;
          vec3 nebula = mix(vec3(.45,.45,1.),vec3(1.,.36,.73),sin(seed*648.)*.5+.5);
          nebula = mix(vec3(1.,.75,.5),nebula,smoothstep(.0,.31,length(orbit)));
          vec3 word = mix(vec3(1.,.82,.48),vec3(1.,.27,.56),wordRow);
          tint = mix(nebula,word,f);
          float shrink = mix(1.,mix(1.,size.x<size.y ? .56 : .72,lift),f);
          diameter = mix((1.6+6.*pow(seed,6.))*depth,2.+seed*2.2,f)*clamp(m/620.,.76,1.65)*shrink;
          brightness = shimmer*mix(.63,.92,f);
        }
        float center = size.x<size.y ? .065 : .105;
        pos.y += size.y*mix(center,.035,lettering);
        gl_Position = vec4(2.*pos/size,0.,1.);
        gl_PointSize = diameter*dpr;
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float brightness;
      void main(){
        vec2 p = gl_PointCoord-.5;
        float d = dot(p,p);
        gl_FragColor = vec4(tint,(exp(-d*29.)+.22*exp(-d*10.))*brightness);
      }`
  });
  const cloud = new T.Points(geometry,material);
  cloud.frustumCulled = false;
  scene.add(cloud);
  function setText(width,height) {
    const tall = width<height*.86;
    const stamp = document.createElement('canvas');
    stamp.width = 1200;
    stamp.height = tall ? 980 : 532;
    const ctx = stamp.getContext('2d',{willReadFrequently:true});
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = tall ? ['Happy','Birthday,',name+'!'] : ['Happy Birthday,',name+'!'];
    const spacing = stamp.height/lines.length;
    lines.forEach((line,i) => {
      ctx.font = ((i===lines.length-1 ? .96 : .8)*spacing)+'px coiny, nunito, sans-serif';
      ctx.fillText(line,stamp.width/2,spacing*(i+.53),1140);
    });
    const pixels = ctx.getImageData(0,0,stamp.width,stamp.height).data;
    const ink = [];
    for(let i=3;i<pixels.length;i+=4) if(pixels[i]>128) ink.push(i>>2);
    const scale = Math.min(width*.92/stamp.width,height*.64/stamp.height);
    for(let i=0;i<count;i++){
      const pixel = ink[Math.floor(Math.random()*ink.length)];
      const y = Math.floor(pixel/stamp.width);
      glyph.setXYZ(i,(pixel%stamp.width-stamp.width/2)*scale,(stamp.height/2-y)*scale,Number(y>stamp.height-spacing));
    }
    glyph.needsUpdate = true;

    // Single-line compact layout for the lifted header above the ASCII cake
    const topStamp = document.createElement('canvas');
    topStamp.width = 1800;
    topStamp.height = 320;
    const tctx = topStamp.getContext('2d',{willReadFrequently:true});
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    tctx.font = '210px coiny, nunito, sans-serif';
    const prefix = 'Happy Birthday, ';
    const full = prefix + name + '!';
    const fullW = tctx.measureText(full).width;
    const prefixW = tctx.measureText(prefix).width;
    const fit = Math.min(1, 1700 / Math.max(fullW, 1));
    const splitX = topStamp.width / 2 - (fullW * fit) / 2 + prefixW * fit;
    tctx.fillText(full, topStamp.width / 2, topStamp.height * .52, 1700);
    const tPixels = tctx.getImageData(0,0,topStamp.width,topStamp.height).data;
    const tInk = [];
    for(let i=3;i<tPixels.length;i+=4) if(tPixels[i]>128) tInk.push(i>>2);
    const topScale = tall
      ? Math.min((width*.86)/topStamp.width, (height*.11)/topStamp.height)
      : Math.min((width*.68)/topStamp.width, (height*.13)/topStamp.height);
    const topLiftY = height * (tall ? .345 : .35);
    for(let i=0;i<count;i++){
      const pixel = tInk[Math.floor(Math.random()*tInk.length)];
      const x = pixel % topStamp.width;
      const y = Math.floor(pixel / topStamp.width);
      glyphTop.setXYZ(i, (x - topStamp.width/2)*topScale, (topStamp.height/2 - y)*topScale + topLiftY, Number(x > splitX));
    }
    glyphTop.needsUpdate = true;
  }
  function resize(w,h) {
    const ratio = Math.min(devicePixelRatio,2,Math.sqrt(3200000/(w*h)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
    uniforms.dpr.value = ratio;
    uniforms.size.value.set(w,h);
    setText(w,h);
  }
  return {resize,render(time,angle,pitch,text,lift=0,cakeFade=0){
    uniforms.clock.value = time;
    uniforms.spin.value = -angle;
    uniforms.pitch.value = pitch;
    uniforms.lettering.value = text;
    uniforms.lift.value = lift;
    uniforms.cakeFade.value = cakeFade;
    renderer.render(scene,camera);
  }};
}
