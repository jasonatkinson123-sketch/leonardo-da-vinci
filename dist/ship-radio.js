import {italian as it} from './locale.js';
const L=(en,ita)=>it?ita:en;
const $=id=>document.getElementById(id);
export const memories=[
 ['Piazza Maggiore','Piazza Maggiore','A clock strikes. Across the square a little boy counts the chimes. He loses count when a pigeon lands on his shoe.','Suona l’orologio. Dall’altra parte della piazza un bambino conta i rintocchi. Perde il conto quando un piccione gli si posa sulla scarpa.'],
 ['Under the porticoes','Sotto i portici','We could walk all the way to the station in the rain. Only the tips of our shoes got wet when we crossed the street.','Anche con la pioggia si arrivava a piedi fino alla stazione. Si bagnavano solo le punte delle scarpe, quando si attraversava la strada.'],
 ['Market morning','Al mercato','The fruit seller slips another apricot into my bag. “That one is for the walk home.” I eat it before the corner.','Il fruttivendolo mi infila un’altra albicocca nel sacchetto. «Questa è per la strada.» La mangio prima di girare l’angolo.'],
 ['The green bicycle','La bicicletta verde','I knew she was home when I saw the bicycle. The basket was always full. Bread, a newspaper, sometimes carnations.','Capivo che era tornata quando vedevo la bicicletta. Il cestino era sempre pieno. Il pane, il giornale, qualche volta i garofani.'],
 ['At the counter','Al banco','The barista sets down two cups without asking. Through the steam on the window I can see my sister hurrying across the street.','Il barista prepara due tazzine senza chiedere. Attraverso il vetro appannato vedo mia sorella che attraversa la strada di corsa.'],
 ['Sunday lunch','Il pranzo della domenica','The rolling pin reaches the edge of the table. A sheet of pasta so thin that the red checks of the cloth show through. From the hall someone calls, “Is there room for one more?”','Il mattarello arriva al bordo del tavolo. La sfoglia è così sottile che si vedono i quadretti rossi della tovaglia. Dall’ingresso qualcuno grida «C’è posto per un altro?»']
];
const bulletins=[
 ['From the bridge','Dalla plancia','Good morning from the bridge. The fresh air is lovely on the forward deck. Keep an eye on the water below the bow.','Buongiorno dalla plancia. Si sta bene all’aria fresca sul ponte di prua. Tenete d’occhio il mare sotto la prua.'],
 ['A table by the window','Un tavolo vicino al finestrino','Lunch is being served at the Capri. Our chef suggests the fresh pasta. The dining room is one deck below the promenade.','Il pranzo è servito al ristorante Capri. Lo chef consiglia la pasta fresca. La sala si trova un ponte sotto la passeggiata.'],
 ['Weather at sea','Bollettino del mare','A little rain may pass across the Atlantic this afternoon. For a sheltered view of the sea, take a seat in the veranda.','Nel pomeriggio è possibile qualche breve pioggia sull’Atlantico. Per guardare il mare al riparo, accomodatevi in veranda.'],
 ['Tonight on board','Questa sera a bordo','The orchestra invites you to the ballroom after dinner. We shall begin the evening with a waltz.','Dopo cena l’orchestra vi aspetta nel salone delle feste. Apriremo la serata con un valzer.'],
 ['Good night','Buona notte','A last good night from the captain and crew. Over the stern the wake shines like a silver ribbon.','Il comandante e l’equipaggio vi augurano la buona notte. A poppa la scia brilla come un nastro d’argento.']
];
export const stations=[
 ['Radio Musica','Dance orchestra','Orchestra da ballo'],
 ['Radio Bologna','Six Sunday stories','Sei racconti della domenica'],
 ['Radio Bordo','From the bridge','Voci di bordo'],
 ['Radio Notte','Solo piano','Pianoforte']
];
const music=[['Salone','salone'],['Valzer sul mare','valzer'],['Un giro di foxtrot','fox']];
const piano=['L’ultima luce','notte'];
export function createRadio(audio,foley){
  const cache=new Map();
  let station=-1,track=0,source,voice,fade,ticket=0,msg='',onChange=()=>{},lastRoom=null,ambient,ambientLevel,roomToken=0;
  const programmes=()=>[music,memories,bulletins,[piano]][station]||[];
  const airing=()=>programmes()[track];
  function silence(){
    ticket++;
    if(source){
      const t=audio.context.currentTime;
      fade.gain.setTargetAtTime(0,t,.05);source.onended=null;
      try{source.stop(t+.28)}catch{}
      source=null;
    }
    if(voice){voice=null;window.speechSynthesis?.cancel()}
  }
  function stop(){silence();station=-1;msg='';foley.radio(false);onChange()}
  function file(key){
    if(!cache.has(key)){
      const load=fetch(new URL('./assets/'+key+'.mp3',import.meta.url)).then(r=>{
        if(!r.ok)throw Error('Audio unavailable');
        return r.arrayBuffer()
      }).then(b=>audio.context.decodeAudioData(b)).catch(err=>{cache.delete(key);throw err});
      cache.set(key,load);
    }
    return cache.get(key);
  }
  function circuit(buffer,gain,muffled=false){
    const ctx=audio.context;
    const s=ctx.createBufferSource();s.buffer=buffer;
    const eq=ctx.createBiquadFilter();eq.type='lowpass';eq.frequency.value=muffled?1350:6100;
    const g=ctx.createGain();g.gain.value=0;g.gain.setTargetAtTime(gain,ctx.currentTime,.3);
    s.connect(eq);eq.connect(g);g.connect(audio.master);
    s.start();return [s,g];
  }
  function narration(copy,after){
    const system=window.speechSynthesis;
    if(!system||!window.SpeechSynthesisUtterance)return false;
    try{
      const u=new window.SpeechSynthesisUtterance(copy);
      const choice=system.getVoices?.().find(v=>/^it[-_]/i.test(v.lang));
      if(choice)u.voice=choice;
      u.lang='it-IT';u.rate=.89;u.volume=Math.min(1,audio.volume*1.28);
      u.onend=()=>{if(u===voice){voice=null;after()}};
      u.onerror=()=>{if(u===voice){voice=null;caption()}};
      voice=u;system.speak(u);return true;
    }catch{voice=null;return false}
  }
  function caption(){msg=L('Read along below. Italian speech is unavailable.','Puoi leggere qui sotto. Voce italiana non disponibile.');onChange()}
  async function tune(n,i=0){
    silence();foley.cancel();station=n;track=(i+programmes().length)%programmes().length;
    msg='';foley.radio(true);
    update(null,false);
    const serial=ticket,item=airing(),talk=n===1||n===2;
    onChange();
    if(audio.muted||audio.volume===0){msg=L('Turn up the sound in Time & sound.','Riattiva l’audio in Luce e suoni.');onChange();return}
    if(talk){
      const copy=(n===1?'Radio Bologna. ':'Radio di bordo. ')+item[1]+'. '+item[3];
      if(!narration(copy,()=>{if(serial===ticket){msg=L('End of broadcast','Fine trasmissione');onChange()}}))caption();
      return;
    }
    if(audio.context?.state==='suspended')audio.resume();
    try{
      if(!audio.master)throw Error();
      const buffer=await file(item[1]);if(ticket!==serial)return;
      [source,fade]=circuit(buffer,n===3?.86:.63);
      source.onended=()=>{if(ticket===serial)tune(n,i+1)};
    }catch{if(ticket===serial){msg=L('Recording unavailable. Select the station to retry.','Brano non disponibile. Scegli di nuovo la stazione.');onChange()}}
  }
  function update(zone,enabled,band=false,quiet=false){
    const inRoom=enabled&&station<0&&!audio.muted&&$('shipEffects').checked&&audio.master;
    const key=!inRoom?null:
      band&&zone?.id==='ballroom'&&!$('danceMusic').checked?'valzer':
      !quiet&&['dining','cabindining','touristdining','firstbar','cabinbar','foyer'].includes(zone?.id)?'sala':
      !$('danceMusic').checked&&['ballroom','cabinsaloon'].includes(zone?.id)?'notte':null;
    if(key===lastRoom)return;
    lastRoom=key;const serial=++roomToken;
    if(ambient){
      const t=audio.context.currentTime;
      ambientLevel.gain.setTargetAtTime(0,t,.35);ambient.stop(t+1.9);ambient=null;
    }
    if(!key)return;
    file(key).then(buf=>{
      if(serial!==roomToken)return;
      [ambient,ambientLevel]=circuit(buf,key==='sala'?.29:key==='valzer'?.54:.16,key!=='valzer');ambient.loop=true;
    }).catch(()=>{});
  }
  function listen(i){
    stop();foley.cancel();
    if(audio.muted||audio.volume===0)return false;
    return narration(memories[i][3],()=>{});
  }
  function interrupt(){if(voice)stop()}
  window.addEventListener('blur',interrupt);window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
  $('mute').addEventListener('change',()=>{if($('mute').checked)stop()});
  return {
    tune,listen,stop,update,interrupt,
    subscribe(fn){onChange=fn},
    get station(){return station},
    get index(){return track},
    get status(){return msg},
    get name(){const a=airing();return a?a.length===2?a[0]:L(a[0],a[1]):''},
    get transcript(){const a=airing();return a?.length===4?L(a[2],a[3]):''},
    get count(){return programmes().length}
  }
}
