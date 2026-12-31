import {italian} from './locale.js';
import {JOURNEY_STOPS} from './journey-data.js';
const L=(en,it)=>italian?it:en;
const $=id=>document.getElementById(id);
// Close-ups use their own camera pose. No seat position can leak into a walk save.
export const views={
  foyer:[[-7,9.55,-22.28],[-7.63,9.08,-20.60],L('At the purser’s desk','Al banco informazioni')],
  dining:[[5.1,9.32,-5.38],[5.72,8.96,-6.88],L('Lunch at Capri','A pranzo al Capri')],
  bar:[[6.9,12.98,13.92],[6.84,12.82,12.03],L('At the Grande Bar','Al Grande Bar')],
  reading:[[-7.2,12.92,22.25],[-7.2,12.41,21.3],L('At the writing desk','Alla scrivania')],
  cabin:[[5.3,5.85,-55],[7.44,5.31,-55.9],L('Inside cabin 353','Nella cabina 353')],
  portofino:[[5.55,16.44,68.06],[6,15.99,69.44],L('Coffee at Portofino','Caffè in veranda')],
  binoculars:[[2.6,24.1,-66.8],[2.6,23,-170],L('Bridge binoculars','Binocolo sul ponte')],
  pool:[[5.7,19.91,49.04],[1.45,19.15,54.40],L('Beside the pool','A bordo piscina')],
  wake:[[0,13.16,112.08],[0,10.6,137],L('Watch the wake','Guarda la scia')],
  promenade:[[10.48,12.87,-37],[15,12.54,-40.5],L('Window bench','Sulla panca panoramica')],
  ballroom:[[7.34,12.87,-43],[0,12.96,-49],L('By the dance floor','Accanto alla pista')],
  helm:[[0,24.1,-63.19],[0,23.93,-67.5],L('At the helm','Al timone')],
  stern:[[1.4,20.39,72.81],[0,18.52,86],L('Over the three terraces','Le terrazze dall’alto')],
};
const stops=Object.keys(views).slice(0,8);
const zones={foyer:'foyer',dining:'dining',bar:'firstbar',reading:'library',cabin:'cabins',portofino:'portofino',binoculars:'bridge',pool:'pool',wake:'touristpool',promenade:'promenade',ballroom:'ballroom',helm:'bridge',stern:'pool'};
const pair={wake:'pool',pool:'wake',binoculars:'helm',helm:'binoculars'};
export function createViews({camera,clearMovement,closePanel,redraw,returnJourney,resetLight,travel}){
  let seat=null,view=null,composed=null,reopen=false,finale=false,held=false,angle=0,tilt=0,baseYaw=0,basePitch=0;
  const fov=camera.fov;
  const orientation=key=>{
    const [eye,aim]=views[key];
    const [x,y,z]=aim.map((v,i)=>v-eye[i]);
    baseYaw=Math.atan2(-x,-z);basePitch=Math.atan2(y,Math.hypot(x,z));angle=0;tilt=0;
  };
  function setFov(v){if(camera.fov!==v){camera.fov=v;camera.updateProjectionMatrix()}}
  function present(key){
    $('seatMenu').hidden=true;
    view=key;
    if(seat&&key==='seat'){
      baseYaw=seat.yaw;basePitch=seat.pitch;angle=tilt=0;
    }else orientation(key);
    redraw();
    document.body.classList.add('seated');
    document.body.classList.toggle('optics',key==='binoculars'||!!seat?.optics);
    $('seated').hidden=false;
    $('backFromSeat').textContent=reopen?L('Continue this visit','Continua la visita'):L('Stand up','Alzati');
    $('swapView').hidden=!pair[key];if(pair[key])$('swapView').textContent=views[pair[key]][2];
    $('linger').hidden=!['pool','wake','stern'].includes(key);
    $('linger').textContent=finale?(held?L('Resume sunset','Riprendi il tramonto'):L('Hold the light','Ferma la luce')):L('Watch the sunset','Guarda il tramonto');
    $('world').focus({preventScroll:true});
  }
  function enter(key,inside=false,finish=false){
    if(!views[key])return;
    if(!document.pointerLockElement)clearMovement();else document.exitPointerLock();
    if(!$('overlay').hidden)closePanel();
    reopen=inside;finale=finish;held=false;
    $('farewell').hidden=true;
    if(finish)resetLight(true);
    present(key);
  }
  function stop(back=false){
    if(!view)return;
    seat=null;$('seatMenu').hidden=true;view=null;finale=false;setFov(fov);clearMovement();
    document.body.classList.remove('seated','optics');
    $('seated').hidden=true;$('farewell').hidden=true;
    $('world').focus({preventScroll:true});redraw();
    if(back&&reopen)returnJourney();
  }
  function draw(){
    const key=view||composed;
    if(!key){setFov(fov);return false}
    setFov(view==='binoculars'||seat?.optics?19:camera.aspect<1?75:62);
    camera.position.set(...(key==='seat'?seat.eye:views[key][0]));
    const offset=composed&&!view&&camera.aspect>1.2&&innerWidth>=1000?-.31:0;
    camera.rotation.set(Math.max(-1.32,Math.min(1.32,basePitch+tilt)),baseYaw+angle+offset,0,'YXZ');return true;
  }
  function compose(i){
    const wanted=i===null?null:i===6?'helm':stops[i];
    if(wanted===composed)return;
    composed=wanted;if(composed)orientation(composed);redraw();
  }
  $('backFromSeat').onclick=()=>stop(true);
  $('swapView').onclick=()=>{if(pair[view])present(pair[view])};
  $('farewellEnglish').hidden=italian;
  $('linger').onclick=()=>{
    if(!finale){finale=true;held=false;resetLight(true);present('wake');return}
    held=!held;resetLight(!held,false);
    $('linger').textContent=held?L('Resume sunset','Riprendi il tramonto'):L('Hold the light','Ferma la luce');
  };
  $('seatTitle').textContent=L('Seats, views & binoculars','Posti a sedere, panorami e binocolo');
  for(const [key,[,,name]] of Object.entries(views)){
    const b=document.createElement('button');b.textContent=name;
    const id=JOURNEY_STOPS[stops.indexOf(key)]?.destinationId||({wake:'stern',stern:'pool',helm:'bridge'})[key]||key;
    b.onclick=()=>travel(id,()=>enter(key));$('seatList').append(b);
  }
  function nearby(zone,free){
    const key=Object.keys(zones).find(k=>zones[k]===zone?.id),b=$('atRest');
    b.hidden=!free||!key||!!view;
    if(!b.hidden&&b.dataset.place!==key){
      b.dataset.place=key;b.textContent=views[key][2];b.onclick=()=>enter(key);
    }
  }
  function sit(item,room){
    if(document.pointerLockElement)document.exitPointerLock();
    if(!$('overlay').hidden)closePanel();
    clearMovement();seat={...item,room};reopen=finale=held=false;
    $('farewell').hidden=true;
    present('seat');
    if(item.optics)$('backFromSeat').textContent=L('Lower binoculars','Abbassa il binocolo');
  }
  return {enter,stop,draw,compose,nearby,sit,
    get inSeat(){return view==='seat'},
    get active(){return !!view},get ending(){return finale},get zone(){return seat?.room||zones[view||composed]},
    endCard(phase){
      if(!finale)return;
      $('farewell').hidden=phase<.652||phase>.88;
      if(phase>=1){finale=false;held=false;$('linger').textContent=L('Watch again','Rivedi il tramonto')}
    },
    drag(dx,dy){const speed=(view==='binoculars'||seat?.optics)?.35:1;angle-=dx*speed;tilt=Math.max(-1.25,Math.min(1.25,tilt-dy*speed))},
  };
}
