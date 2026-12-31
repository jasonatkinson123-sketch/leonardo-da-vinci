// All effects share the ship's master fader, suspend and mute state.
// The salon track is loaded only when requested.
import {italian} from './locale.js';
const el=id=>document.getElementById(id);
const key='leonardo-sound-details-v1';
const pref=(()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}})();
export function onboardAudio(ship){
  const music=el('danceMusic'),pa=el('shipAnnouncements'),fx=el('shipEffects');
  let wind=null, playing=null, loading=false, inRoom=false, ready=false, distance=0, sinceBell=0, lastCall=-1, announcing=null;
  let radioActive=false;
  const calls=[
    'Signore e signori, benvenuti a bordo della Leonardo da Vinci. Vi auguriamo una piacevole traversata.',
    'Buon pomeriggio. Sul ponte di poppa si può ammirare il mare in tutta tranquillità.',
    'Tra poco il sole tramonterà sull’Atlantico. Vi invitiamo a godervi lo spettacolo dal ponte lido.',
    'La giornata volge al termine. Il comandante e tutto l’equipaggio vi augurano una buona notte.'
  ];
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
  function step(meters,zone){
    distance+=meters;
    if(distance<.88)return;distance=0;
    if(!fx.checked||!ship.master||ship.muted||c().state!=='running')return;
    const deck=['deck','pool'].includes(zone?.sound),rubber=['foyer','dining','cabindining','chapel','touristdining'].includes(zone?.id);
    const now=c().currentTime;
    brush(deck?750:rubber?460:280,deck?.136:.092,now,.13);brush(deck?1790:980,.035,now+.065,.18,.028);
    ring(deck?143:96,.028,now,.118,68);
  }
  function cancel(){if(announcing){announcing=null;window.speechSynthesis?.cancel()}}
  function call(i){
    if(!window.speechSynthesis||ship.muted||ship.volume===0||document.hidden||window.speechSynthesis.speaking)return;
    const u=new SpeechSynthesisUtterance(calls[i]);u.lang='it-IT';u.rate=.91;u.volume=Math.min(.75,ship.volume);
    lastCall=i;announcing=u;
    u.onend=u.onerror=()=>{if(announcing===u)announcing=null};
    window.speechSynthesis.speak(u);
  }
  function mix(){
    if(playing)playing.gain.gain.setTargetAtTime(music.checked&&inRoom&&!radioActive?.65:0,c().currentTime,.6);
  }
  async function load(){
    if(!music.checked||!ship.master||loading||playing)return;
    loading=true;
    try{
      const res=await fetch(new URL('./assets/salone.mp3',import.meta.url));
      if(!res.ok)throw Error();
      const ctx=c(),buffer=await ctx.decodeAudioData(await res.arrayBuffer());
      const src=ctx.createBufferSource(),gain=ctx.createGain();src.loop=true;src.buffer=buffer;gain.gain.value=0;
      src.connect(gain);gain.connect(ship.master);src.start();playing={src,gain};mix();
    }catch{music.checked=false;el('danceNote').textContent=italian?'Brano non disponibile. Riprova.':'Recording unavailable. Try again.'}
    finally{loading=false}
  }
  music.checked=pref.music===true;fx.checked=pref.fx!==false;pa.checked=pref.pa===true;
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){pa.checked=false;pa.closest('div').hidden=true}
  function changed(){
    try{localStorage.setItem(key,JSON.stringify({music:music.checked,pa:pa.checked,fx:fx.checked}))}catch{}
    if(!fx.checked&&wind)wind.gain.setTargetAtTime(0,c().currentTime,.16);
    if(!pa.checked)cancel();if(music.checked)load();mix();
  }
  for(const i of [fx,music,pa])i.onchange=changed;
  el('mute').addEventListener('change',()=>{if(el('mute').checked)cancel()});
  pa.addEventListener('change',()=>{if(pa.checked)call(0)});
  function update(dt,zone,phase,silent){
    if(!ship.master)return;
    if(!ready){ready=true;const {src,filter}=noise(390,.68);src.loop=true;wind=c().createGain();wind.gain.value=0;filter.connect(wind);wind.connect(ship.master);src.start()}
    const isHall=['ballroom','cabinsaloon','touristsaloon','firstbar','cabinbar'].includes(zone?.id);
    if(inRoom!==isHall){inRoom=isHall;mix();if(isHall)load()}
    const outer=zone?.sound==='deck'||zone?.sound==='pool';
    wind.gain.setTargetAtTime(fx.checked&&outer?.055+.018*Math.sin(c().currentTime*.53):0,c().currentTime,1);
    if(silent||document.hidden||ship.muted)return;
    sinceBell+=dt;
    if(sinceBell>165&&outer){play('bell');sinceBell=0}
    const num=phase<.24?0:phase<.44?1:phase<.67?2:3;
    if(!radioActive&&pa.checked&&num!==lastCall&&c().currentTime>2)call(num);
  }
  addEventListener('blur',cancel);addEventListener('pagehide',cancel);
  return {play,step,update,cancel,radio(active){radioActive=active;mix()}};
}
