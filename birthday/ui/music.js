'use strict';

function createMusicPlayer(onPlaying, onVolume){
  // A small music box arrangement, synthesized locally after the first click.
  let audio, song, gainNode, playing=false, muted=false, volume=.85;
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
  let melody, songOffset=0, songStarted=0;
  function getAudio(){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context) return null;
    if(!audio){
      audio=new Context();
      gainNode=audio.createGain();
      gainNode.gain.value=muted ? 0 : volume;
      gainNode.connect(audio.destination);
    }
    if(audio.state==='suspended') audio.resume().catch(()=>{});
    return {audio,master:gainNode};
  }

  function toggleMusic(){
    if(!getAudio()) return;
    if(playing){
      songOffset=(audio.currentTime-songStarted)%melody.duration;
      song.stop();
      song.disconnect();
    } else {
      melody ||= createSong();
      song=audio.createBufferSource();
      song.buffer=melody;
      song.loop=true;
      song.connect(gainNode);
      songStarted=audio.currentTime-songOffset;
      song.start(0,songOffset);
    }
    playing=!playing;
    onPlaying(playing);
  }
  function setMusicVolume(val){
    volume=val;
    if(val>0 && muted) muted=false;
    syncVolume();
  }
  function toggleMusicMute(){
    muted=!muted;
    syncVolume();
  }

  function syncVolume(){
    if(gainNode) gainNode.gain.value=muted ? 0 : volume;
    onVolume(muted,volume);
  }
  return {getAudio,toggleMusic,setMusicVolume,toggleMusicMute};
}
