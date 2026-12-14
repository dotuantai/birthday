'use strict';

const BirthdayPatterns = (() => {
  // Vector outlines share a 400 x 340 design grid. Rasterize on demand so
  // Vietnamese names use the site's actual font and retain their accents.
  const paths = {
    heart: 'M200 310 C150 270 25 183 25 100 C25 10 151 -5 200 90 C249 -5 375 10 375 100 C375 183 250 270 200 310Z',
    star: 'M200 12 L247 120 369 130 276 211 304 324 200 262 96 324 124 211 31 130 153 120Z',
    crown: 'M54 248 L18 75 123 155 200 35 277 155 382 75 346 248Z M56 276 H344 M78 304 H322',
    butterfly: 'M200 184 C0 -166 -10 166 108 188 C0 258 120 400 200 196 C280 400 400 258 292 188 C410 166 400 -166 200 184 M200 174 Q190 80 147 74 M200 174 Q210 80 253 74 M200 162 V255',
    cake: 'M44 302 V227 H356 V302 Z M82 225 V155 H318 V225 M120 155 V94 H280 V155 M158 94 V55 M200 94 V55 M242 94 V55 M158 35 Q139 34 158 10 Q177 34 158 35 M200 35 Q181 34 200 10 Q219 34 200 35 M242 35 Q223 34 242 10 Q261 34 242 35 M45 246 Q70 290 97 246 Q123 290 149 246 Q175 290 201 246 Q227 290 253 246 Q279 290 305 246 Q331 290 355 246 M92 184 H308 M135 120 H265'
  };
  const names = [...Object.keys(paths), 'name','happyBirthday'];
  const cache = new Map();
  function sample(type, name) {
    const text = type === 'name' ? name : type === 'happyBirthday' ? 'Happy Birthday' : '';
    const key=type+'|'+text;
    if (cache.has(key)) return cache.get(key);
    const c=document.createElement('canvas'), ctx=c.getContext('2d',{willReadFrequently:true});
    if (text) {
      const font='140px coiny, nunito, sans-serif';
      ctx.font=font;
      c.width=Math.min(1800,Math.ceil(ctx.measureText(text).width)+24);
      c.height=228;
      ctx.font=font;
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText(text,c.width/2,126,c.width-16);
    } else {
      c.width=400; c.height=340;
      ctx.lineWidth=8; ctx.lineJoin=ctx.lineCap='round';
      ctx.stroke(new Path2D(paths[type]));
    }
    const data=ctx.getImageData(0,0,c.width,c.height).data;
    const ink=[];
    let left=c.width,right=0,top=c.height,bottom=0;
    for(let y=0;y<c.height;y+=2) for(let x=0;x<c.width;x+=2) {
      if(data[(y*c.width+x)*4+3]<112) continue;
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
      ink.push({x,y});
    }
    const result={ink, w:right-left+1,h:bottom-top+1,cx:(left+right)/2,cy:(top+bottom)/2};
    cache.set(key,result);
    return result;
  }

  function create(f,w,h,name,quality,reduce) {
    const mask=sample(f.type,name);
    const text=f.type==='name'||f.type==='happyBirthday';
    const maxWidth = f.type==='name' ? (f.size===1 ? .42 : .72) : text ? .89 : .76;
    const maxHeight = f.type==='name' && f.size===1 ? .115 : text ? .215 : .41;
    const scale=Math.min(w*maxWidth/mask.w,h*maxHeight/mask.h,
      (text ? 1100 : 220+f.size*56)/mask.w);
    const points=[];
    const stride=Math.max(1,mask.ink.length/((text?2300:550)*(.6+quality*.22)));
    for(let i=0;i<mask.ink.length;i+=stride){
      const p=mask.ink[Math.min(mask.ink.length-1,Math.floor(i+Math.random()*stride))];
      points.push({x:(p.x-mask.cx)*scale,y:(p.y-mask.cy)*scale,seed:Math.random()});
    }
    return {group:f.group,x:f.x,y:f.y,color:f.color,age:0,life:text?3200:2450,points,reduce};
  }

  function draw(ctx,f,ms) {
    f.age+=ms;
    const t=f.age/f.life;
    if(t>=1) return false;
    const spread=f.reduce?1:1-Math.pow(1-Math.min(1,t*3.3),3);
    const fall=f.reduce?0:Math.max(0,t-.65)**2;
    ctx.save();
    ctx.translate(f.x,f.y);
    ctx.globalCompositeOperation='lighter';
    ctx.fillStyle=f.color;
    for(const p of f.points){
      const x=p.x*spread+fall*(p.seed-.5)*160, y=p.y*spread+fall*(320+650*p.seed);
      const alpha=Math.min(1,(1-t)*4)*(f.reduce ? .93 : .84+.16*Math.sin(p.seed*36+t*22));
      ctx.globalAlpha=alpha*.13;
      ctx.fillRect(x-3.6,y-3.6,7.2,7.2);
      ctx.globalAlpha=alpha;
      ctx.fillRect(x-1.45,y-1.45,2.9,2.9);
    }
    ctx.restore();
    return true;
  }
  return {names,create,draw};
})();
