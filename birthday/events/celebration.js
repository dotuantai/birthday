'use strict';

// Candle celebration owns these canvases independently of the interactive show.
function createCelebration(c, sky){
  const ctx=c.getContext('2d'), skyCtx=sky.getContext('2d');
  let partyFrame=0;
  function celebrate(){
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

  function clear(){
    cancelAnimationFrame(partyFrame);
    ctx.clearRect(0,0,c.width,c.height);
    skyCtx.clearRect(0,0,sky.width,sky.height);
  }
  return {start:celebrate,clear};
}
