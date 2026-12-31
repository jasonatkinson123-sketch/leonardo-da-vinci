// Only deliberate touches and games use these little object sounds.
// Start fresh so a saved preference for old footsteps never turns them on.
const key='leonardo-sound-details-v2';
export function onboardAudio(ship){
  const music=document.getElementById('danceMusic'),fx=document.getElementById('shipEffects');
  let pref;
  try{pref=JSON.parse(localStorage.getItem(key))}catch{}
  music.checked=pref?.music!==false;
  fx.checked=pref?.fx===true;
  const save=()=>{
    try{localStorage.setItem(key,JSON.stringify({music:music.checked,fx:fx.checked}))}catch{}
  };
  fx.addEventListener('change',save);music.addEventListener('change',save);
  const c=()=>ship.context;
  function envelope(source,level,time,length,attack=.004){
    const gain=c().createGain(),g=gain.gain;
    g.setValueAtTime(0,time);g.linearRampToValueAtTime(level,time+attack);
    g.exponentialRampToValueAtTime(.00001,time+length);
    source.connect(gain);gain.connect(ship.master);
  }
  function ring(hz,level,when,len,end=hz){
    const src=c().createOscillator();src.frequency.setValueAtTime(hz,when);src.frequency.exponentialRampToValueAtTime(end,when+len);
    envelope(src,level,when,len);src.start(when);src.stop(when+len+.015);
  }
  let air;
  function noise(freq,q=1){
    const ctx=c(),src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    if(!air){air=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const data=air.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}
    src.buffer=air;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;src.connect(filter);
    return {filter,src};
  }
  function brush(freq,level,when,len,attack=.003){
    const {src,filter}=noise(freq);envelope(filter,level,when,len,attack);
    src.start(when,Math.random());src.stop(when+len+.01);
  }
  function play(name){
    if(!fx.checked||ship.muted||!ship.master||c().state!=='running')return;
    const t=c().currentTime;
    if(name==='stamp'){brush(680,.68,t,.13);ring(182,.19,t,.15,67);brush(1420,.3,t+.12,.12);}
    else if(name==='cloth'||name==='paper'){brush(name==='paper'?3600:1100,.12,t,.46,.07);brush(1700,.09,t+.15,.32,.045);}
    else if(name==='key'){[0,.07,.18].forEach((d,i)=>{brush(2700,.22,t+d,.08);ring(1640+i*630,.024,t+d,.19)});ring(262,.085,t+.18,.16,80);}
    else if(name==='bell'){[520,1084,1387,2350].forEach((f,i)=>ring(f,.076/(i+1),t,3.9-i*.58));brush(840,.08,t,.14);}
    else if(name==='cup'||name==='glass'){
      const f=name==='cup'?1250:1680;
      [0,.14].forEach((d,i)=>{ring(f*(1-.015*i),.036,t+d,.43);ring(2.25*f,.012,t+d,.25);brush(1220,.15,t+d,.06)});
    }
  }
  return {play};
}
