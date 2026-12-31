// Music for the guided crossing and optional rain share the ship's master volume.
export function crossingsAudio(ship){
  let source,level,current='',token=0,rain;
  const buffers=new Map(),cx=()=>ship.context;
  const available=()=>cx()&&ship.master;
  function endTrack(){
    token++;current='';
    if(!source)return;
    const t=cx().currentTime;
    level.gain.setTargetAtTime(0,t,.09);
    try{source.stop(t+.42)}catch{}
    source=null;
  }
  async function tune(key,offset=0){
    endTrack();if(!available()||!key)return false;
    const t=token;
    try{
      const ctx=cx();
      if(ctx.state==='suspended'&&!document.hidden)await ctx.resume();
      if(!buffers.has(key)){
        const file=await fetch(new URL('./assets/'+key+'.mp3',import.meta.url));
        if(!file.ok)throw Error('unavailable');
        buffers.set(key,await ctx.decodeAudioData(await file.arrayBuffer()));
      }
      if(t!==token||document.hidden)return false;
      source=ctx.createBufferSource();source.buffer=buffers.get(key);source.loop=key!=='approach';
      level=ctx.createGain();level.gain.value=0;level.gain.setTargetAtTime(key==='approach'?.82:.74,ctx.currentTime,.65);
      source.connect(level);level.connect(ship.master);current=key;source.start(0,offset%source.buffer.duration);
      return true;
    }catch{current='';return false}
  }
  function shower(intensity){
    if(!available())return;
    if(!document.getElementById('shipEffects').checked)intensity=0;
    const ctx=cx();
    if(!rain&&intensity>0){
      const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),v=b.getChannelData(0);
      for(let i=0;i<v.length;i++)v[i]=(Math.random()*2-1)*(.88+.12*Math.cos(6.283*i/v.length));
      const src=ctx.createBufferSource();src.buffer=b;src.loop=true;
      let hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=1350;
      rain=ctx.createGain();rain.gain.value=0;src.connect(hp);hp.connect(rain);rain.connect(ship.master);src.start();
    }
    if(rain)rain.gain.setTargetAtTime(.052*intensity,ctx.currentTime,.32);
  }
  const stop=()=>{endTrack();shower(0)};
  window.addEventListener('pagehide',stop);
  return {stop,tune,shower,endTrack,get track(){return current}};
}

