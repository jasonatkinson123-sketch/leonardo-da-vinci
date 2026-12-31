import {italian} from './locale.js';

const palette=[[0,1],[4.5,.94],[5.5,.72],[6,.6],[7,.49],[9,.22],[12,.015],[14,.085],[16,.245],[18,.452],[19,.545],[20,.634],[21,.782],[22.5,.934],[24,1]];
export function phaseAt(h){
  const i=palette.findIndex(e=>e[0]>h);
  if(i<1)return 1;
  const [a,x]=palette[i-1],[b,y]=palette[i];
  return x+(y-x)*(h-a)/(b-a);
}
export function clockText(h){
  const mins=(Math.round(60*h)%1440+1440)%1440;
  return [Math.floor(mins/60),mins%60].map(n=>String(n).padStart(2,'0')).join(':');
}
export function installClock(refresh){
  const L=(en,it)=>italian?it:en,$=id=>document.getElementById(id);
  const keys={walk:'leo-clock-v2',quiz:'leo-quiz-clock-v1'};
  // The harbor is temporary. It must never clear the stroll's time or sky.
  let mode='walk',weather='auto',hour=null;
  const memory={};
  function selectMode(next){
    mode=next;
    let saved=memory[mode];
    if(!saved&&keys[mode])try{saved=JSON.parse(localStorage.getItem(keys[mode]))}catch{}
    weather=['clear','rain','clearing','auto'].includes(saved?.weather)?saved.weather:'auto';
    hour=Number.isFinite(saved?.hour)&&saved.hour>=0&&saved.hour<24?saved.hour:null;
    sel.value=weather;
    update();
  }
  function save(){
    if(!keys[mode])return;
    memory[mode]={weather,hour};
    try{localStorage.setItem(keys[mode],JSON.stringify(memory[mode]));}catch{}
  }
  const root=$('oceanClock'), output=document.createElement('output');
  const make=(tag,label)=>{const c=document.createElement(tag);c.textContent=label;root.append(c);return c};
  let title=make('label',L('Time on board','Ora di bordo'));title.htmlFor='clockHour';title.append(output);
  const slider=make('input','');Object.assign(slider,{type:'range',id:'clockHour',min:0,max:1439,step:1});
  const list=make('div','');list.className='ocean-times';
  const hold=make('button','');
  const choose=make('label',L('Weather at sea','Il tempo in mare'));choose.htmlFor='skyMode';
  const sel=make('select','');sel.id='skyMode';
  for(const [k,label] of [['auto',L('Changing skies','Cielo variabile')],['clear',L('Clear sky','Sereno')],['rain',L('Gentle rain','Pioggia leggera')],['clearing',L('After the shower','Dopo la pioggia')]]){
    const o=document.createElement('option');o.value=k;o.textContent=label;sel.append(o);
  }
  sel.value=weather;sel.onchange=()=>{weather=sel.value;refresh();save()};
  const duration=document.querySelector('label[for=journeyLength]'),durationHint=$('journeyLength').parentElement.nextElementSibling;
  function update(){
    duration.textContent=hour===null?L('Afternoon to night','Dal pomeriggio alla notte'):L('Full day duration','Durata del giorno intero');
    durationHint.textContent=hour===null?L('Night lingers until you choose another time.','La notte continua finché non scegli un altro orario.'):L('The clock can stay still or repeat the full day. The original daylight buttons above restore the shorter cycle.','Puoi fermare l’orologio o far scorrere le 24 ore. I tre pulsanti in alto ripristinano il ciclo breve.');
    const h=hour??14;
    slider.value=Math.floor(h*60);output.textContent=hour===null?L('Original light cycle','Luce originale'):clockText(h);
    slider.setAttribute('aria-valuetext',clockText(h));
    hold.hidden=hour===null;hold.textContent=$('timeRunning').checked?L('Hold this time','Ferma il tempo'):L('Run the 24-hour cycle','Scorri le 24 ore');
  }
  function set(v){hour=v;refresh(phaseAt(v),false);update();save()}
  for(const [h,c] of [[6,L('Dawn','Alba')],[9,L('Morning','Mattino')],[12,L('Noon','Mezzogiorno')],[16,L('Tea time','Pomeriggio')],[19,L('Sunset','Tramonto')],[21,L('Blue hour','Ora blu')],[0,L('Midnight','Mezzanotte')]]){
    const b=document.createElement('button');b.textContent=c;b.onclick=()=>set(h);list.append(b)
  }
  slider.oninput=()=>set(Number(slider.value)/60);
  hold.onclick=()=>{refresh(phaseAt(hour),!$('timeRunning').checked);update()};
  function clear(){hour=null;save();update()}
  $('timeSlider').addEventListener('input',clear);
  for(const b of document.querySelectorAll('[data-phase]'))b.addEventListener('click',clear);
  $('timeRunning').addEventListener('change',update);
  selectMode('walk');
  return {set,selectMode,get hour(){return hour},get weather(){return weather},update,clear,save,
    advance(seconds,minutes){hour=(hour+seconds*24/(60*minutes))%24;return phaseAt(hour)}};
}

