// Music is fetched locally on demand. All three recordings and the whistle
// share the original game master gain. Browsers without audio still get captions.
export function crossingsAudio(ship,it){
  let source,level,current='',voice,token=0,rain,triggered=0;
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
  function cancel(){if(voice){window.speechSynthesis?.cancel();voice=null}}
  function speak(text,lang=it?'it-IT':'en-US'){
    cancel();if(!text||ship.muted||!window.speechSynthesis||!window.SpeechSynthesisUtterance||document.hidden)return;
    try{
      const u=new window.SpeechSynthesisUtterance(text);u.lang=lang;u.rate=.91;u.volume=Math.min(1,ship.volume*1.32);
      u.onend=u.onerror=()=>{if(voice===u)voice=null};
      voice=u;window.speechSynthesis.speak(u);
    }catch{voice=null}
  }
  function horn(ratio=1,delay=0,scale=1){
    if(!available()||ship.muted||!document.getElementById('shipEffects').checked)return;
    const ctx=cx(),t=ctx.currentTime+delay;
    if(!delay&&triggered&&t-triggered<2)return;triggered=t;
    const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=620;f.connect(ship.master);
    for(const [hz,amp] of [[100,.083],[101.2,.044],[200,.029],[299,.016],[402,.009],[496,.004]]){
      const freq=hz*ratio,gain=amp*scale;
      const osc=ctx.createOscillator(),b=ctx.createGain();
      osc.frequency.setValueAtTime(freq*.968,t);osc.frequency.exponentialRampToValueAtTime(freq,t+.2);
      osc.frequency.exponentialRampToValueAtTime(freq*.98,t+2.08);
      b.gain.setValueAtTime(0,t);b.gain.linearRampToValueAtTime(gain,t+.28);b.gain.setTargetAtTime(.00001,t+1.62,.23);
      osc.connect(b);b.connect(f);osc.start(t);osc.stop(t+3.42);
    }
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
  const stop=()=>{cancel();endTrack();shower(0)};
  window.addEventListener('blur',cancel);window.addEventListener('pagehide',stop);
  return {stop,tune,speak,cancel,horn,shower,endTrack,get track(){return current}};
}

