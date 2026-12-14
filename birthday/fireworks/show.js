'use strict';

// All cues use one clock, in seconds on the 35-second score. Coordinates
// are normalized at launch so a phone can be rotated mid-show.
function birthdayFireworksShow(duration, reduced) {
  const cues = [];
  function add(at, x, y, type, size=2, tint) {
    cues.push({at:at/35*duration, x,y,type,size,tint});
  }
  if (reduced) {
    ['Ring','Floral','star','heart','happyBirthday','name','Willow'].forEach((type,i)=>{
      add(i*5,.5,.31,type,1);
    });
  } else {
    for (const side of [-1,1]) {
      add(0,.5+side*.22,.35,'Crysanthemum',2,'#ffbf36');
      add(3,.5+side*.29,.32,'Floral',1);
      add(9,.5+side*.25,.23,'Willow',2);
      add(12,.5+side*.205,.31,'heart',1,'#ff4778');
      add(15,.5+side*.28,.3,'star',1,'#ffbf36');
    }
    add(4.2,.5,.24,'Ring',3,'#ff4778');
    for(let i=0;i<5;i++) add(6+i*.43,.14+.18*i,.34-.13*Math.sin(i*Math.PI/4),'Crossette',1);
    add(15.9,.5,.24,'crown',2,'#ffbf36');
    add(17.4,.5,.3,'happyBirthday',3,'#ffbf36');
    add(21.4,.5,.3,'name',3,'#ff4778');
    add(24.9,.5,.31,'heart',4,'#ff4778');
    add(25.2,.5,.31,'name',1,'#ffffff');
    const finale=['Palm','Ghost','Ring','Crackle','Floral','Horse Tail','Strobe','Crysanthemum'];
    for(let i=0;i<16;i++) add(28.2+i*.235,.13+(i*5%11)*.074,.20+Math.random()*.23,finale[i%8],1+i%3);
    for(let i=0;i<5;i++) add(32.2+i*.25,.12+i*.19,.23,'Falling Leaves',1);
  }
  cues.sort((a,b)=>a.at-b.at);
  let elapsed=0, index=0;
  return function tick(ms, launch) {
    elapsed+=ms/1000;
    while(index<cues.length && cues[index].at<=elapsed) launch(cues[index++]);
    return elapsed>=duration;
  };
}
