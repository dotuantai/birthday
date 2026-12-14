'use strict';

// Synthesize the lift, low boom and delayed crackles locally on the music bus.
function createFireworkAudio(getAudio, options) {
  let context, bus, noise, lastSpark=-1;
  const voices=new Set();
  function unlock() {
    if(!options.soundEnabled) return;
    const shared=getAudio();
    if(!shared || bus) return;
    context=shared.audio;
    bus=context.createGain();
    bus.gain.value=options.soundVolume;
    bus.connect(shared.master);
    if(!noise) {
      noise=context.createBuffer(1,Math.ceil(context.sampleRate*1.4),context.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    }
  }
  function stop() {
    for(const voice of voices) voice.stop();
    voices.clear();
    bus?.disconnect();
    bus=null;
    lastSpark=-1;
  }
  function play(kind,level=1){
    if(!bus || !options.soundEnabled || voices.size>=20) return;
    const now=context.currentTime;
    const lift=kind==='lift', small=!lift && kind!=='burst';
    if(small && now-lastSpark<.085) return;
    if(small) lastSpark=now;
    function voice(freq,end,gain,length,filtered){
      const source=filtered ? context.createBufferSource() : context.createOscillator();
      const out=context.createGain();
      let tone=source;
      if(filtered){
        source.buffer=noise;
        tone=context.createBiquadFilter();
        tone.type='lowpass';
        source.connect(tone);
      }
      tone.frequency.setValueAtTime(freq,now);
      tone.frequency.exponentialRampToValueAtTime(end,now+length);
      out.gain.setValueAtTime(0,now);
      out.gain.linearRampToValueAtTime(gain*level,now+.012);
      out.gain.exponentialRampToValueAtTime(.0001,now+length);
      tone.connect(out);
      out.connect(bus);
      voices.add(source);
      source.onended=()=>{voices.delete(source);out.disconnect()};
      source.start(now);
      source.stop(now+length);
    }
    if(lift){
      voice(530,1450,.036,.65,false);
      voice(3800,700,.075,.5,true);
    }else if(small) voice(4200,700,.135,.16,true);
    else{
      voice(102,35,.25,.84,false);
      voice(3800,90,.52,1.28,true);
    }
  }
  return {unlock,play,stop};
}
