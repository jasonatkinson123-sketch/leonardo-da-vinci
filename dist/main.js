import {createAboard} from './aboard.js';
import {touchDeck} from './touch.js?v=deck1';
import {createCompany,shipHour} from './company.js?v=touch1';
import {installEncounters} from './on-deck.js?v=touch1';
let company,encounters,touch,aboard;
import {cabin,insideCabin,cabinStart} from './cabin.js?v=deck1';
import {createRadio} from './ship-radio.js?v=touch1';
import {createStroll} from './stroll.js';
import {installClock,phaseAt,clockText} from './ocean-clock.js?v=company1';
import {createCrossingSea} from './crossing-sea.js?v=touch1';
import {createCrossing} from './crossing.js?v=touch1';
import {italian,t,switchLanguage,initLocale,localizedShip} from './locale.js';
import {createViews} from './views.js?v=touch1';
import {onboardAudio} from './onboard-audio.js?v=touch1';
import * as THREE from './vendor/three.module.js';
import { buildShip } from './ship.js?v=deck1';
import { createEnvironment } from './environment.js?v=touch1';
import { ShipAudio } from './audio.js?v=touch1';
import { createStories, MENUS } from './stories.js?v=walk1';
import { createJourney, JOURNEY_STOPS } from './journey-ui.js?v=touch1';
import { normalizeWalkSave } from './settings.js';

let suite,radio,stroll=null,strollPaused=false;
initLocale();
const L=(en,it)=>italian?it:en;
const $ = id => document.getElementById(id);
const clamp = THREE.MathUtils.clamp;
const STORAGE = 'leonardo-voyage-v1';
const QUIZ_STORAGE = 'leonardo-quiz-location-v1';
const coarse = matchMedia('(pointer:coarse)').matches;
let crossing,crossingSea,clock,inPort=false,mode='walk';
let views,foley,software=false,followSun=true;
let renderer, scene, camera, ship, sea, audio, stories, journey;
let started = false, overlayOpen = false, ready = false, elapsed = 0, last = performance.now();
let saveTimer = 0, toastTimer = 0, hudTimer = 0, frameCounter = 0;
let lastZone = null, hiddenControls = false, pendingTeleport = false;
let lastSound = 'deck', lastRender = 0;
let drawFence=null,nextIdleFrame=0,audioRequest=0;
let titleNeedsRender = true;
let autoScale=1,renderAverage=0,renderSamples=0,lastQualityChange=0;
let phase = .09, minutes = 24, timeRunning = true, volume = .55, muted = false, walkSpeed = 2.6, quality = 'auto';
let yaw = 0, pitch = 0;
let saved=null, quizSaved=null;
const player = new THREE.Vector3(12,11.6,-30);
const velocity = new THREE.Vector2();
const keys = new Set();
const stick = {x:0,y:0};
let look = null, activeStick = null, previousFocus = null;
const error = message => { $('error').hidden=false; $('errorMessage').textContent=message; };
window.addEventListener('error', e => { if(!ready) error('The scene could not finish loading. '+(e.message||'Please reload in a browser with WebGL support.')); });
window.addEventListener('unhandledrejection', e => { console.error(e.reason); if(!ready) error('The scene could not finish loading. Please reload to try again.'); });

function loadPosition(key){
  try{return normalizeWalkSave(JSON.parse(localStorage.getItem(key)))}catch{return null}
}
saved=loadPosition(STORAGE);
quizSaved=loadPosition(QUIZ_STORAGE);

function announce(message) {
  $('toast').textContent=message; $('toast').classList.add('visible');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),4500);
}

function lightName(value=phase) {
  if(clock?.hour!=null)return clockText(clock.hour)+' · '+(inPort?'New York':L('Ship time','Ora di bordo'));
  if(value<.27)return 'Atlantic afternoon';
  if(value<.47)return 'Golden afternoon';
  if(value<.66)return 'Sunset at sea';
  if(value<.84)return 'The blue hour';
  return 'Moonlit Atlantic';
}

function save() {
  if(!started || pendingTeleport||crossing?.active||inPort)return;
  clock?.save();
  const state={version:1,layoutVersion:ship.layoutVersion??1,position:player.toArray(),yaw,pitch,phase,minutes,timeRunning,volume,muted,walkSpeed,quality};
  if(mode==='quiz')quizSaved=state;else saved=state;
  try {localStorage.setItem(mode==='quiz'?QUIZ_STORAGE:STORAGE,JSON.stringify(state));}catch{}
}

function floorValue(f,x,z) {
  if(Number.isFinite(f.y))return f.y;
  const amount=f.axis==='x'?(x-f.x1)/(f.x2-f.x1):(z-f.z1)/(f.z2-f.z1);
  return THREE.MathUtils.lerp(f.y1,f.y2,clamp(amount,0,1));
}

function groundAt(x,z,referenceY,stepLimit=.39) {
  let best=-Infinity;
  for(const f of ship.floors){
    if(x<f.x1-.015||x>f.x2+.015||z<f.z1-.015||z>f.z2+.015)continue;
    const y=floorValue(f,x,z);
    if(y<=referenceY+stepLimit && y>=referenceY-.85 && y>best)best=y;
  }
  return best;
}

function collides(x,z,y) {
  const radius=.255;
  for(const b of ship.colliders){
    if(y+1.67<=b.y1+.025 || y+.08>=b.y2)continue;
    const nearestX=clamp(x,b.x1,b.x2),nearestZ=clamp(z,b.z1,b.z2);
    if((x-nearestX)**2+(z-nearestZ)**2<radius*radius)return true;
  }
  return false;
}

function attemptMove(dx,dz) {
  // Small axis-separated steps allow natural sliding along furniture and rails.
  let y=groundAt(player.x+dx,player.z,player.y);
  if(Number.isFinite(y) && !collides(player.x+dx,player.z,y)){player.x+=dx;player.y=y;}
  y=groundAt(player.x,player.z+dz,player.y);
  if(Number.isFinite(y) && !collides(player.x,player.z+dz,y)){player.z+=dz;player.y=y;}
}

function findZone() {
  let result=null,smallest=Infinity;
  for(const z of ship.zones){
    if(Math.abs(player.y-z.y)>.95 || player.x<z.x1||player.x>z.x2||player.z<z.z1||player.z>z.z2)continue;
    const area=(z.x2-z.x1)*(z.z2-z.z1);
    if(area<smallest){result=z;smallest=area;}
  }
  return result;
}

function refreshLocation() {
  const zone=findZone();
  const inCabin=insideCabin(player);
  if(zone?.id!==lastZone?.id || !lastZone||inCabin!==$('place').classList.contains('in-cabin')){
    $('place').classList.toggle('in-cabin',inCabin);
    $('deckLabel').textContent=zone?.deck||'Between the decks';
    $('roomLabel').textContent=zone?.name||'Aboard Leonardo da Vinci';
    $('roomDescription').textContent=zone?.subtitle||'Take the passage at your own pace';
    for(const b of document.querySelectorAll('.destination'))b.classList.toggle('current',b.dataset.id===zone?.id);
    if(inCabin){$('roomLabel').textContent=L('Cabin 353','Cabina 353');$('roomDescription').textContent=L('Your stateroom','La tua cabina')}
    lastZone=zone;
  }
}

function updateAudio(dt) {
  if(!audio||!started)return;
  crossing?.rain(crossingSea?.rain||0);
  const zone=(views?.zone&&ship.zones.find(z=>z.id===views.zone))||findZone();

  const hour=shipHour(clock.hour,phase);
  radio?.update(zone,mode==='walk'||mode==='quiz',company.density>0&&hour>=20.75&&hour<23.95);
  const sound=zone?.sound||lastSound;
  lastSound=sound;
  audio.update(dt,{sound,outside:sound==='deck'?1:sound==='pool'?.92:sound==='lounge'?.13:sound==='cabin'?.07:0});
}

function audioStatus(){
  $('audioStatus').textContent=audio.status==='unavailable'?'Sound could not load. Try turning Quiet mode on and off to retry.':audio.status==='partial'?'Some ambience could not load. Available sounds will continue.':'Ocean waves and Italian music.';
}

// A slow first frame can delay both audio downloads. Retry once while the
// player is still aboard, without overriding a mute or a return to the title.
async function startAmbience(){
  const request=++audioRequest;
  try{
    await audio.start();
    if(request===audioRequest&&audio.context&&audio.status==='unavailable'&&!audio.muted&&
       !document.hidden&&(started||crossing?.active))await audio.start();
  }catch{audio.status='unavailable'}
  if(request===audioRequest)audioStatus();
}

// With CPU rendering the browser may queue several expensive frames ahead
// of the next tap. Poll a single outstanding draw without blocking input.
function canDraw(now,urgent){
  if(!software)return true;
  if(drawFence){
    const gl=renderer.getContext();
    if(gl.clientWaitSync(drawFence,0,0)===gl.TIMEOUT_EXPIRED)return false;
    gl.deleteSync(drawFence);drawFence=null;
    // Give very slow software rasterizers room to service taps between
    // frames. Real camera input and new scenes bypass this idle throttle.
    nextIdleFrame=now+Math.min(800,Math.max(0,now-lastRender-180));
  }
  return urgent||now>=nextIdleFrame;
}
function drawScene(){
  applySize();
  renderer.render(scene,camera);
  lastRender=performance.now();titleNeedsRender=false;
  if(software){
    const gl=renderer.getContext();
    if(gl.fenceSync&&gl.clientWaitSync&&gl.deleteSync){
      drawFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      gl.flush();
    }
  }
}

let smoothFloor=null,sizeDirty=true;
function choosePixelRatio(){sizeDirty=true;titleNeedsRender=true}
function applySize() {
  if(!sizeDirty)return;
  sizeDirty=false;
  const dpr=window.devicePixelRatio||1;
  renderer.setPixelRatio(software&&quality!=='high'?Math.min(.8,(quality==='low'?460:640)/Math.max(1,innerWidth,innerHeight)):quality==='low'?Math.min(dpr,.8):quality==='high'?Math.min(dpr,1.65):Math.min(dpr,1.15*autoScale));
  renderer.setSize(innerWidth,innerHeight,false);
  titleNeedsRender=true;
}

function resize(){if(!camera||!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();choosePixelRatio();titleNeedsRender=true;}

function clearMovement(){keys.clear();stick.x=stick.y=0;velocity.set(0,0);look=null;activeStick=null;$('stick').style.transform='';}

function closePanel(){
  encounters?.close();touch?.close();
  suite?.close();
  $('hud').inert=false;$('welcome').inert=false;$('world').inert=false;
  titleNeedsRender=true;
  $('overlay').hidden=true;overlayOpen=false;clearMovement();
  journey?.setVisible(false);
  const returnTo=previousFocus?.isConnected&&previousFocus.offsetParent!==null&&!previousFocus.closest('.suspended')?previousFocus:$('world');
  returnTo.focus({preventScroll:true});
  save();
}

function openPanel(which='settings',factId=null){
  encounters?.close();touch?.close();
  endStroll();suite?.close();views?.stop();
  if(!overlayOpen)previousFocus=document.activeElement;
  $('hud').inert=true;$('welcome').inert=true;$('world').inert=true;
  if(document.pointerLockElement)document.exitPointerLock();
  clearMovement();overlayOpen=true;$('overlay').hidden=false;
  for(const id of ['settings','guide','stories','journey','about','suite','company','touch'])$(id+'Panel').hidden=id!==which;
  $('panel').classList.toggle('stories-open',which==='stories');
  $('panel').classList.toggle('journey-open',which==='journey');
  $('panelTitle').textContent=which==='settings'?'Time & sound':which==='guide'?'Around the ship':which==='stories'?'Stories & menus':which==='journey'?'My voyage':'Leonardo da Vinci';
  $('panelKicker').textContent=which==='about'?'A peaceful passage':which==='stories'?'From the ship’s archive':which==='journey'?'Eight keepsakes from the sea':'Your voyage';
  $('panelHome').hidden=which!=='journey';
  $('resume').textContent=which==='journey'?L('Show the deck','Mostra il ponte'):started?'Back to the sea':'Return';
  $('panel').scrollTop=0;$('closePanel').focus({preventScroll:true});syncSettings();
  if(which==='stories')stories.open(factId);
  journey?.setVisible(which==='journey');
}

function syncSettings(){
  stories?.syncSettings();
  $('radioStop').hidden=!(radio?.station>=0);
  $('timeSlider').value=Math.round(phase*1000);$('timeOutput').textContent=lightName();
  $('volume').value=Math.round(volume*100);$('volumeOutput').textContent=Math.round(volume*100)+'%';
  $('timeRunning').checked=timeRunning;$('journeyLength').value=minutes;clock?.update();
  $('mute').checked=muted;$('quality').value=quality;$('walkSpeed').value=walkSpeed;
  for(const b of document.querySelectorAll('[data-phase]'))b.classList.toggle('active',Math.abs(Number(b.dataset.phase)-phase)<.12);
}

function updateLightLabel(){
  $('lightLabel').textContent=lightName();$('flowLabel').textContent=phase>=1?'The night lingers':timeRunning?'The light moves slowly':'A moment held';
  document.querySelector('.sun-dot').style.background=phase>.75?'#c8d8ef':phase>.43?'#f5b28b':'#efc887';
  if(overlayOpen && !$('settingsPanel').hidden && document.activeElement!==$('timeSlider')){$('timeSlider').value=Math.round(phase*1000);$('timeOutput').textContent=lightName();}
}

function moveTo(destination,fade=true,after=null){
  if(pendingTeleport||!destination)return;
  aboard?.cancelEase();
  views?.stop();
  fade=fade&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  pendingTeleport=true;clearMovement();
  if(fade)$('fade').classList.add('on');
  setTimeout(()=>{
    player.set(destination.x,destination.y,destination.z);smoothFloor=player.y;yaw=destination.yaw??0;pitch=destination.pitch??0;
    camera.position.copy(player);camera.position.y+=1.68;camera.rotation.set(pitch,yaw,0,'YXZ');
    refreshLocation();closePanel();
    setTimeout(()=>{$('fade').classList.remove('on');pendingTeleport=false;save();after?.();},fade?100:0);
  },fade?270:0);
}

function defaultDestination(){return (typeof ship.defaultStart==='object'?ship.defaultStart:ship.destinations.find(d=>d.id===ship.defaultStart))||ship.destinations.find(d=>d.id==='start')||ship.destinations.find(d=>/promenade/i.test(d.id+' '+d.name))||ship.destinations[0];}

function showChoices(activities=false,focus=true){
  $('modeChoice').hidden=activities;
  $('activityChoice').hidden=!activities;
  $('welcome').classList.toggle('choosing-activity',activities);
  $('welcome').setAttribute('aria-labelledby',activities?'activityTitle':'title');
  $('welcome').scrollTop=0;
  if(focus)$(activities?'tr-open':'begin').focus({preventScroll:true});
}

function goHome(){
  if(pendingTeleport)return;
  if(document.pointerLockElement)document.exitPointerLock();
  if(overlayOpen)closePanel();
  touch.setActive(false);endStroll();radio.stop();radio.update(null,false);views.stop();clearMovement();
  save();journey.pause();journey.flush();stories.clearCard();
  started=false;inPort=false;titleNeedsRender=true;
  $('hud').hidden=true;$('welcome').hidden=false;
  audioRequest++;audio.suspend?.();setControlVisibility(false);showChoices();
}

function begin(next='walk',restore=true){
  if(!ready||pendingTeleport)return;
  // Pick the location slot before any audio callback, teleport or autosave.
  mode=next;
  inPort=mode==='port';
  const quiz=mode==='quiz';
  if(!quiz)journey.pause();
  const location=restore?(quiz?quizSaved:saved):null;
  clock.selectMode(mode);
  timeRunning=location?.timeRunning??true;
  minutes=location?.minutes??24;
  if(quiz&&!restore)clock.clear();
  if(inPort)timeRunning=false;
  $('journeyButton').hidden=!quiz;
  $('suiteButton').hidden=$('strollButton').hidden=$('specialPlaces').hidden=mode!=='walk';
  $('tr-onboard').hidden=$('tr-port-exit').hidden=!inPort;
  $('walkOptions').hidden=$('restartWalk').hidden=mode!=='walk';
  $('hud').inert=false;
  const destination=defaultDestination();
  player.set(destination.x,destination.y,destination.z);yaw=destination.yaw??-.65;pitch=destination.pitch??-.02;
  if(location?.position&&location.layoutVersion===(ship.layoutVersion??1)){
    const [x,ref,z]=location.position,y=groundAt(x,z,ref);
    if(Number.isFinite(y)&&!collides(x,z,y)){player.set(x,y,z);yaw=location.yaw;pitch=location.pitch;}
  }
  phase=inPort ? .14 : clock.hour!==null ? phaseAt(clock.hour) : (location?.phase??.09);
  $('welcome').hidden=true;$('hud').hidden=false;started=true;overlayOpen=false;
  smoothFloor=player.y;touch.setActive(mode==='walk');
  setControlVisibility(false);clearMovement();refreshLocation();syncSettings();updateLightLabel();
  $('world').focus({preventScroll:true});
  audio.setVolume(volume);audio.setMuted(muted);
  startAmbience();
  $('toast').classList.remove('visible');$('atRest').hidden=true;
  titleNeedsRender=true;save();
}

function setControlVisibility(hidden){hiddenControls=hidden;document.body.classList.toggle('clean',hidden);$('showControls').hidden=!hidden;$('hideControlsButton').textContent=hidden?'Show controls':'Hide controls';}

function makeGuide(){
  const list=$('destinationList');list.replaceChildren();
  const decks=new Map();
  for(const d of ship.destinations){const name=d.deck||'Aboard';if(!decks.has(name))decks.set(name,[]);decks.get(name).push(d);}
  for(const [name,destinations] of [...decks.entries()].sort((a,b)=>b[1][0].y-a[1][0].y)){
    const heading=document.createElement('div');heading.className='deck-group-title';heading.textContent=name;
    const tag=document.createElement('small');tag.textContent=destinations.length+' places';heading.append(tag);list.append(heading);
    for(const d of destinations){const b=document.createElement('button');b.className='destination';b.dataset.id=d.id;const strong=document.createElement('strong');strong.textContent=d.name;const small=document.createElement('small');small.textContent=d.description||'Go here and explore at your own pace';b.append(strong,small);b.addEventListener('click',()=>moveTo(d));list.append(b);}
  }
  $('deckMap').innerHTML='<svg viewBox="0 0 480 180" role="img" aria-label="Schematic deck order, from Belvedere above to Upper below. Three pools step down toward the stern."><path d="M24 133 66 162H421L459 131Z" fill="#09232c" stroke="#ceb98b" stroke-width="1.2"/><path d="M162 47H287V64H322V81H353V98H394V115H437V132H458M162 47V64H132V81H103V98H78V115H49V132H25" fill="none" stroke="#b2cac7" stroke-width="1.2"/><path d="M227 47V24H253L261 47" fill="#dbc8a0"/><path d="M157 64V20M147 32h20M59 132H432M79 115H415M105 98H382M133 81H342M163 64H314M72 147H430" fill="none" stroke="#839e9d" stroke-width="1"/><path d="M325 78h24M364 95h24M405 112h24" stroke="#83ced2" stroke-width="4" stroke-linecap="round"/><text x="24" y="32" font-size="12" fill="#d7c599" font-family="system-ui">BOW</text><text x="402" y="32" font-size="12" fill="#d7c599" font-family="system-ui">STERN</text><text x="301" y="51" font-size="11" fill="#b7d1cf" font-family="system-ui">Pool terraces aft</text></svg><p class="map-caption">Belvedere · Sun · Lido · Boat · Promenade · Foyer · Upper</p>';
}

function endStroll(){
  if(!stroll)return;
  stroll=null;strollPaused=false;
  document.body.classList.remove('strolling');
  $('strollControls').hidden=true;clearMovement();save();
  $('world').focus({preventScroll:true});
}
function pauseStroll(){
  strollPaused=!strollPaused;
  $('strollPause').textContent=strollPaused?L('Resume','Riprendi'):L('Pause','Pausa');
  $('strollPause').setAttribute('aria-pressed',strollPaused);
}
function startStroll(walk){
  if(mode!=='walk'||pendingTeleport)return;
  stories.clearCard();setControlVisibility(false);
  moveTo(walk.start,true,()=>{
    stroll=createStroll(walk);strollPaused=true;pauseStroll();
    $('strollName').textContent=L(...walk.title);
    $('strollControls').hidden=false;
    document.body.classList.add('strolling');
    $('world').focus({preventScroll:true});last=performance.now();
  })
}
function takeStep(dt,zone){
  if(strollPaused)return;
  const pos=stroll.step(Math.min(dt,.33));

  player.set(pos.x,pos.y,pos.z);yaw=pos.yaw;pitch=pos.pitch;
  if(pos.done)endStroll();
}
function visitSuite(){
  if(mode!=='walk'||pendingTeleport)return;
  if(insideCabin(player))suite.show();
  else moveTo(cabinStart,true,()=>announce(L('Tap the lamp, curtains or suitcase. My cabin opens more options.','Tocca la lampada, le tende o la valigia. Per altre opzioni tocca Cabina 353.')));
}
function wireControls(){
  $('suiteButton').textContent=L('My cabin','Cabina 353');
  $('strollButton').textContent=$('guideStroll').textContent=L('Take me for a walk','Accompagnami');
  $('guideSuite').textContent=L('My cabin · 353','La mia cabina · 353');
  $('suiteButton').onclick=$('guideSuite').onclick=visitSuite;
  $('strollButton').onclick=$('guideStroll').onclick=()=>suite.show('stroll');
  $('strollEnd').textContent=L('Take over','Cammino da me');
  $('strollEnd').onclick=endStroll;$('strollPause').onclick=pauseStroll;
  $('radioStop').textContent=L('Turn off the cabin radio','Spegni la radio della cabina');
  $('radioStop').onclick=()=>{radio.stop();$('radioStop').hidden=true};

  for(const b of document.querySelectorAll('.language')){
    b.textContent=italian?'English':'Italiano';b.lang=italian?'en':'it';
    b.onclick=()=>{save();journey.flush();switchLanguage()};
  }
  $('fxText').textContent=L('Object & game sounds','Suoni di oggetti e giochi');
  $('danceText').textContent=L('Italian music in the public rooms','Musica italiana nelle sale');
  $('danceNote').textContent=L('The sea stays with you on deck. Music drifts in as you enter the lounges and restaurants.','Sul ponte senti il mare. Nei saloni e al ristorante ti accoglie la musica.');
  $('takeMeDancing').textContent=L('Visit the ballroom','Visita il salone delle feste');
  $('takeMeDancing').onclick=()=>moveTo(ship.destinations.find(d=>d.id==='ballroom'));
  $('heritageTab').textContent=L('Then & now','Ieri e oggi');
  document.addEventListener('keydown',e=>{
    if(crossing?.active||!views.active||(e.code==='KeyJ'&&mode!=='quiz'))return;
    if(['Escape','KeyJ','KeyM','KeyN','KeyP'].includes(e.code)){
      const esc=e.code==='Escape';views.stop(esc);if(esc){e.preventDefault();e.stopImmediatePropagation()}
    }
  },true);
  $('walkCue').textContent=L('Drag to walk','Trascina per camminare');
  $('orientationNote').hidden=!coarse;
  $('walkTitle').textContent=L('Walk the ship','Passeggia sulla nave');
  $('walkHint').textContent=L('Explore freely. Tap objects as you go.','Esplora in libertà. Tocca gli oggetti.');
  $('activitiesTitle').textContent=$('activityTitle').textContent=L('Activities & games','Attività e giochi');
  $('activitiesHint').textContent=L('Tombola, quiz and guided crossing','Tombola, quiz e traversata guidata');
  $('goHome').title=$('panelHome').title=L('Main menu','Menu principale');
  $('backHome').textContent='← '+L('Main menu','Menu principale');
  $('panelHome').textContent='Menu';
  $('restartWalk').textContent=L('Return to the starting point','Torna al punto di partenza');
  $('seatHintsLabel').textContent=L('Suggest nearby seats and views','Suggerisci posti e panorami vicini');
  $('tr-onboard').textContent=L('Return to sea','Torna in mare');
  $('begin').onclick=()=>begin();
  $('showActivities').onclick=()=>showChoices(true);
  $('backHome').onclick=()=>showChoices();
  $('returnWelcome').onclick=$('panelHome').onclick=$('goHome').onclick=goHome;
  $('restartWalk').onclick=()=>moveTo(defaultDestination());
  try{$('seatHints').checked=localStorage.getItem('leo-seat-hints')==='on'}catch{}
  $('seatHints').onchange=()=>{try{localStorage.setItem('leo-seat-hints',$('seatHints').checked?'on':'off')}catch{}};
  $('aboutWelcome').addEventListener('click',()=>openPanel('about'));
  $('guideButton').addEventListener('click',()=>openPanel('guide'));
  $('storiesButton').addEventListener('click',()=>openPanel('stories'));
  $('settingsButton').addEventListener('click',()=>openPanel('settings'));
  $('closePanel').addEventListener('click',closePanel);$('resume').addEventListener('click',closePanel);
  $('overlay').addEventListener('click',e=>{if(e.target===$('overlay'))closePanel();});
  $('timeSlider').addEventListener('input',e=>{followSun=false;phase=Number(e.target.value)/1000;titleNeedsRender=true;syncSettings();updateLightLabel();});
  for(const b of document.querySelectorAll('[data-phase]'))b.addEventListener('click',()=>{followSun=false;phase=Number(b.dataset.phase);titleNeedsRender=true;syncSettings();updateLightLabel();save();});
  $('timeRunning').addEventListener('change',e=>{followSun=false;timeRunning=e.target.checked;updateLightLabel();save();});
  $('journeyLength').addEventListener('change',e=>{followSun=false;minutes=Number(e.target.value);save();});
  $('volume').addEventListener('input',e=>{volume=Number(e.target.value)/100;audio.setVolume(volume);$('volumeOutput').textContent=Math.round(volume*100)+'%';if(started)audio.start().then(audioStatus).catch(audioStatus);});
  $('mute').addEventListener('change',e=>{muted=e.target.checked;audio.setMuted(muted);if(started&&!muted)audio.start().then(audioStatus).catch(audioStatus);save();});
  $('quality').addEventListener('change',e=>{quality=e.target.value;autoScale=1;renderSamples=0;renderAverage=0;choosePixelRatio();save();});
  $('walkSpeed').addEventListener('change',e=>{walkSpeed=Number(e.target.value);save();});
  $('fullscreenButton').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else announce('Use landscape orientation for the widest view on this device.');}catch{announce('Full screen is unavailable here. Landscape orientation gives a wider view.');}});
  $('hideControlsButton').addEventListener('click',()=>{setControlVisibility(!hiddenControls);closePanel();});
  $('showControls').addEventListener('click',()=>setControlVisibility(false));
  document.addEventListener('keydown',e=>{
    if(crossing?.active){crossing.keydown(e);return}
    if(aboard.active){
      if(e.code==='Escape'){e.preventDefault();aboard.finish();return}
      if(e.code==='Tab'||(e.target.closest('button')&&['Space','Enter'].includes(e.code)))return;
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      if(aboard.kind==='swim'&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code)){
        keys.add(e.code);
      }else if(!e.repeat||e.code.startsWith('Arrow'))aboard.key(e.code);
      e.preventDefault();return;
    }
    if(stroll){
      if(e.code==='Escape'){e.preventDefault();endStroll();return}
      if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)pauseStroll();return}
      if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyH','KeyF'].includes(e.code))endStroll()
    }
    if(e.key==='Tab'&&overlayOpen){const focusable=[...$('panel').querySelectorAll('button,a,input,select,textarea,summary')].filter(el=>el.offsetParent!==null);const first=focusable[0],lastItem=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();lastItem?.focus();}else if(!e.shiftKey&&document.activeElement===lastItem){e.preventDefault();first?.focus();}return;}
    if(e.code==='Escape'){if(overlayOpen)closePanel();else if(!started&&!$('activityChoice').hidden)showChoices();else if(started&&!document.pointerLockElement)openPanel();return;}
    if(!started||overlayOpen||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
    if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code)&&!e.target.closest('button,a,summary,[role="button"]')){e.preventDefault();keys.add(e.code);}
    if(e.repeat)return;
    if(e.code==='Enter'&&e.target===$('world')&&mode==='walk'&&!views.active&&!stroll&&!hiddenControls&&!pendingTeleport){
      e.preventDefault();interact(innerWidth/2,innerHeight/2,true);return;
    }
    if(e.code==='Space'&&e.target===$('world')&&mode==='walk'&&!views.active&&!pendingTeleport&&!hiddenControls&&touch.quick()){
      e.preventDefault();return;
    }
    if(e.code==='KeyE'&&mode==='walk'&&!views.active&&!pendingTeleport){e.preventDefault();touch.open('index');return}
    if(e.code==='KeyM'){e.preventDefault();openPanel('guide');}
    if(e.code==='KeyN'){e.preventDefault();openPanel('stories');}
    if(e.code==='KeyJ'&&mode==='quiz'){e.preventDefault();journey.open();}
    if(e.code==='KeyP'){e.preventDefault();openPanel('settings');}
    if(e.code==='KeyH')setControlVisibility(!hiddenControls);
    if(e.code==='KeyF'){
      e.preventDefault();
      if(document.pointerLockElement)document.exitPointerLock();
      else try{const p=$('world').requestPointerLock?.();p?.catch?.(()=>announce('Drag the scene to look around.'));}catch{announce('Drag the scene to look around.');}
    }
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  document.addEventListener('focusin',e=>{if(e.target.closest('button,a,input,select,textarea,summary'))clearMovement();});
  document.addEventListener('pointerlockchange',()=>{look=null;keys.clear();});
  document.addEventListener('pointerlockerror',()=>announce('Drag the scene to look around.'));
  function interact(x,y,keyboard=false){
    if(aboard.active){aboard.tap(x,y);return}
    if(insideCabin(player)&&suite.pick(x,y))return;
    const person=company.pick(x,y,keyboard);
    if(person){encounters.meet(person,x);return}
    if(!touch.pick(x,y)&&keyboard)touch.open('index');
  }
  const canvas=$('world');
  canvas.addEventListener('pointerdown',e=>{if(!started||overlayOpen||(e.pointerType!=='touch'&&e.button!==0)||(look&&look.id!==e.pointerId))return;if(stroll)endStroll();canvas.focus({preventScroll:true});if(!document.pointerLockElement){look={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};try{canvas.setPointerCapture(e.pointerId);}catch{}}if(audio)audio.resume?.();});
  canvas.addEventListener('pointermove',e=>{
    if(!started||overlayOpen)return;
    let dx=0,dy=0;
    if(document.pointerLockElement===canvas){dx=e.movementX;dy=e.movementY;}
    else if(look&&e.pointerId===look.id){dx=e.clientX-look.x;dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;}
    else {
      if(mode==='walk'&&!aboard.active&&e.pointerType==='mouse'&&!views.active&&!pendingTeleport&&!hiddenControls){
        if(!canvas.lastHover||e.timeStamp-canvas.lastHover>80){
          canvas.lastHover=e.timeStamp;
          const target=(insideCabin(player)&&suite.target(e.clientX,e.clientY))||touch.hitTest(e.clientX,e.clientY)||company.pick(e.clientX,e.clientY);
          canvas.style.cursor=target?'pointer':'';
        }
      }
      return;
    }
    if(look&&Math.hypot(e.clientX-look.x0,e.clientY-look.y0)>11)look.dragged=true;
    const sensitivity=e.pointerType==='touch'?.0040:.0027;
    if(aboard.active){aboard.drag(dx*sensitivity,dy*sensitivity);return}
    if(views.active){views.drag(dx*sensitivity,dy*sensitivity);return}
    yaw-=dx*sensitivity;pitch=clamp(pitch-dy*sensitivity,-1.25,1.25);
  });
  const releaseLook=e=>{
    if(look?.id!==e.pointerId)return;
    const tap=e.type==='pointerup'&&!look.dragged&&Math.hypot(look.x0-e.clientX,look.y0-e.clientY)<12;
    look=null;
    if(!tap||(views.active&&!views.inSeat)||overlayOpen||hiddenControls||pendingTeleport)return;
    if(mode==='walk'){interact(e.clientX,e.clientY);return}
    if(!journey.getState().active)return;
    const target=JOURNEY_STOPS[journey.getState().stopIndex].anchor;
    const p=new THREE.Vector3(target.x,target.y+1.1,target.z).project(camera);
    if(p.z<1&&p.z>-1&&Math.abs((p.x+1)*innerWidth/2-e.clientX)<Math.max(48,innerHeight*.14)&&Math.abs((1-p.y)*innerHeight/2-e.clientY)<innerHeight*.27)journey.collectIfNear();
  };
  canvas.addEventListener('pointerup',releaseLook);canvas.addEventListener('pointercancel',releaseLook);canvas.addEventListener('lostpointercapture',releaseLook);canvas.addEventListener('contextmenu',e=>e.preventDefault());
  const joystick=$('joystick');
  const updateStick=e=>{const r=joystick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.36),y=(e.clientY-r.top-r.height/2)/(r.height*.36);const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}stick.x=x;stick.y=y;$('stick').style.transform=`translate(${x*31}px,${y*31}px)`;};
  joystick.addEventListener('pointerdown',e=>{e.preventDefault();if(overlayOpen||!started||activeStick!==null)return;$('walkCue').hidden=true;activeStick=e.pointerId;try{joystick.setPointerCapture(e.pointerId);}catch{}updateStick(e);audio?.resume?.();});
  joystick.addEventListener('pointermove',e=>{if(e.pointerId===activeStick){e.preventDefault();updateStick(e);}});
  const releaseStick=e=>{if(e.pointerId===activeStick){activeStick=null;stick.x=stick.y=0;$('stick').style.transform='';}};
  joystick.addEventListener('pointerup',releaseStick);joystick.addEventListener('pointercancel',releaseStick);joystick.addEventListener('lostpointercapture',releaseStick);
  addEventListener('blur',()=>{clearMovement();save();journey.flush();audio?.suspend?.();});
  addEventListener('focus',()=>{last=performance.now();if(started||crossing?.active)audio?.resume?.();});
  addEventListener('resize',resize);
  addEventListener('pagehide',()=>{save();journey.flush();});
  document.addEventListener('visibilitychange',()=>{clearMovement();last=performance.now();if(document.hidden){save();journey.flush();audio?.suspend?.();}else if(started||crossing?.active)audio?.resume?.();});
}

function frame(now){
  requestAnimationFrame(frame);
  const wallDt=clamp((now-last)/1000,0,2),dt=Math.min(wallDt,.10);last=now;
  if(document.hidden)return;
  if(!started&&!crossing?.active)return;
  elapsed+=wallDt;
  if(crossing.active){
    crossing.step(wallDt);
    const low=quality==='low'||quality==='auto'&&(software||autoScale<.75);
    const interval=1000/(software?3:low?20:30);
    if((titleNeedsRender||(crossing.moving&&now-lastRender>=interval))&&canDraw(now,titleNeedsRender)){
      const opts=crossing.before(elapsed);
      sea.update(elapsed,opts.phase,camera,low);
      crossingSea.update({dt:titleNeedsRender&&!crossing.moving?0:Math.min(.3,(now-lastRender)/1000),elapsed,camera,low,...opts});
      crossing.aim();ship.update?.(dt,elapsed,sea.night,camera,low);
      company.update(elapsed,shipHour(opts.clock,opts.phase),low,true);
      drawScene();
    }
    hudTimer+=wallDt;
    if(hudTimer>.22){
      const outdoors=crossing.outside;
      audio.update(hudTimer,{sound:outdoors?'deck':'cabin',outside:outdoors?1:.1});
      crossing.rain(crossingSea.rain);hudTimer=0;
    }
    return;
  }
  const currentZone=findZone();
  if(stroll&&!pendingTeleport&&!overlayOpen)takeStep(wallDt,currentZone);
  journey?.update(wallDt,{zone:currentZone,player,running:started&&!pendingTeleport&&(!overlayOpen||!$('journeyPanel').hidden),paused:overlayOpen||pendingTeleport,hidden:hiddenControls});
  stories?.update(wallDt,{zone:currentZone,player,running:mode==='walk'&&!aboard.active&&!stroll&&!views.active&&!overlayOpen&&!pendingTeleport&&!hiddenControls});
  if(started && timeRunning && !pendingTeleport&&!overlayOpen)phase=clock.hour!==null?clock.advance(wallDt,minutes):Math.min(1,phase+(views.ending ? .45*wallDt/82 : .91*wallDt/(minutes*60)));
  views.endCard(phase);
  if(aboard.active){
    const strafe=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stick.x;
    const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-stick.y;
    const speed=Math.max(1,Math.hypot(forward,strafe));
    aboard.update(dt,{forward:forward/speed,strafe:strafe/speed});
  }else if(started && !stroll && !views.active && !overlayOpen && !pendingTeleport){
    let strafe=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stick.x;
    let forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-stick.y;
    const length=Math.hypot(strafe,forward);if(length>1){strafe/=length;forward/=length;}
    const speed=walkSpeed*(keys.has('ShiftLeft')||keys.has('ShiftRight')?1.45:1);
    const smooth=1-Math.exp(-12*dt);velocity.x=THREE.MathUtils.lerp(velocity.x,strafe*speed,smooth);velocity.y=THREE.MathUtils.lerp(velocity.y,forward*speed,smooth);
    const dx=(Math.cos(yaw)*velocity.x-Math.sin(yaw)*velocity.y)*dt;
    const dz=(-Math.sin(yaw)*velocity.x-Math.cos(yaw)*velocity.y)*dt;
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));

    for(let i=0;i<steps;i++)attemptMove(dx/steps,dz/steps);

  }
  // Keep physics at the floor while letting the eye ease over short changes
  // at the start and end of a flight. Deck jumps always switch directly.
  if(smoothFloor==null||Math.abs(smoothFloor-player.y)>.64)smoothFloor=player.y;
  else smoothFloor+=(player.y-smoothFloor)*(1-Math.exp(-14*dt));
  if(Math.abs(player.y-smoothFloor)<.001)smoothFloor=player.y;
  const low=quality==='low'||quality==='auto'&&(software||autoScale<.75);
  // Keep headless and CPU-only graphics from queueing many expensive
  // frames. Camera motion still requests the next available frame.
  const cpuMotion=(stroll&&!strollPaused)||keys.size||look||stick.x||stick.y||velocity.lengthSq()>.001;
  const renderInterval=1000/(quality==='high'?40:software?(cpuMotion?10:3):low?24:30);
  if(!pendingTeleport&&(((!overlayOpen||suite.atWindow)&&now-lastRender>=renderInterval)||titleNeedsRender)&&canDraw(now,titleNeedsRender||cpuMotion)){
    if(!aboard.active&&!suite.draw()&&!views.draw()){
      camera.position.set(player.x,smoothFloor+1.68,player.z);camera.rotation.set(pitch,yaw,0,'YXZ');
      aboard.easeOut(Math.min(.24,(now-lastRender)/1000));
    }
    sea.update(elapsed,phase,camera,low);
    crossingSea.update({dt:overlayOpen&&!suite.atWindow?0:Math.min(.3,(now-lastRender)/1000),elapsed,phase,camera,low,clock:clock.hour,weather:clock.weather,arrival:inPort?1:null,focus:null});
    ship.update?.(dt,elapsed,sea.night,camera,low);
    company.update(elapsed,shipHour(clock.hour,phase),low,!!stroll||views.active);
    if(mode==='walk'&&!aboard.active&&!views.active&&!stroll&&!overlayOpen)touch.update(elapsed);
    const before=performance.now();drawScene();
    if(!overlayOpen&&quality==='auto'){
      const cost=Math.max(lastRender-before,wallDt*1000);renderAverage=renderSamples?renderAverage*.94+cost*.06:cost;renderSamples++;
      if(renderSamples>18&&renderAverage>54&&now-lastQualityChange>3800&&autoScale>.55){autoScale=Math.max(.55,autoScale*.83);lastQualityChange=now;renderAverage=0;renderSamples=0;choosePixelRatio();}
    }
  }
  hudTimer+=dt;saveTimer+=dt;frameCounter++;
  if(hudTimer>.2){views.nearby(currentZone,mode==='walk'&&!aboard.active&&!stroll&&$('seatHints').checked&&!hiddenControls&&!pendingTeleport&&!overlayOpen);refreshLocation();updateLightLabel();updateAudio(hudTimer);hudTimer=0;}
  if(saveTimer>5){save();saveTimer=0;}
  // Passive diagnostics for checking the delivered scene; no test controls exposed.
  if(frameCounter%30===0)window.__voyage={ready,started,position:player.toArray(),yaw,pitch,phase,zone:findZone()?.id||null,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,collisionCount:ship.colliders.length,floorCount:ship.floors.length,destinations:ship.destinations.map(d=>({id:d.id,x:d.x,y:d.y,z:d.z})),audioStatus:audio.status,viewport:[innerWidth,innerHeight]};
}

async function init(){
  renderer=new THREE.WebGLRenderer({canvas:$('world'),antialias:!coarse&&saved?.quality!=='low',alpha:false,powerPreference:'high-performance'});
  const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
  software=!!(info&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
  renderer.shadowMap.enabled=false;
  scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xaec8cd,.00017);
  camera=new THREE.PerspectiveCamera(coarse?67:64,innerWidth/innerHeight,.12,7500);camera.rotation.order='YXZ';
  if(saved){volume=saved.volume;muted=saved.muted;minutes=saved.minutes;timeRunning=saved.timeRunning;walkSpeed=saved.walkSpeed;quality=saved.quality;}
  choosePixelRatio();
  const boardSelections={dining:'luncheon-1963-07-01',cabindining:'luncheon-1960-09-03',touristdining:'gala-1961-07-07'};
  const menuBoards={};
  for(const [room,id]of Object.entries(boardSelections)){const m=MENUS.find(menu=>menu.id===id);if(m)menuBoards[room]={heading:'MENU D’ARCHIVIO',subheading:m.meal.toUpperCase(),lines:m.dishes.slice(0,4).map(d=>typeof d==='string'?d:d.name),footer:m.dateLabel+' · '+(m.passengerClass===t('First class')?L('FIRST CLASS','PRIMA CLASSE'):L('CLASS UNCONFIRMED','CLASSE NON ACCERTATA')),menuId:m.id};}
  sea=createEnvironment(scene,renderer);ship=localizedShip(buildShip(scene,{menuBoards,journeyStops:JOURNEY_STOPS}));audio=new ShipAudio();
  foley=onboardAudio(audio);
  radio=createRadio(audio,foley);
  suite=cabin({ship,camera,radio,foley,announce,openPanel,redraw:()=>{titleNeedsRender=true},startStroll});
  views=createViews({camera,clearMovement,closePanel,redraw:()=>{titleNeedsRender=true},
    travel:(id,after)=>moveTo(ship.destinations.find(d=>d.id===id),true,after),
    returnJourney:()=>journey.open(),resetLight:(run,restart=true)=>{if(run&&restart){clock.clear();phase=.55;}timeRunning=run;titleNeedsRender=true;updateLightLabel();save()}});
  const travelToRoom=id=>moveTo(ship.destinations.find(d=>d.id===id));
  stories=createStories({travelToRoom,openNotebook:id=>openPanel('stories',id),focusWorld:()=>$('world').focus({preventScroll:true})});stories.setSignposts(ship.signposts);
  journey=createJourney({play:foley.play,look:key=>views.enter(key,true),compose:views.compose,openPanel,closePanel,beginWalk:restore=>begin('quiz',restore),resumeWalk:()=>begin(),goToStop:stop=>{const d=ship.destinations.find(d=>d.id===stop.destinationId);if(!d)return;if(followSun&&timeRunning&&minutes===24)phase=Math.max(phase,[.09,.13,.18,.235,.30,.39,.46,.53][JOURNEY_STOPS.indexOf(stop)]);setControlVisibility(false);const dx=stop.anchor.x-d.x,dz=stop.anchor.z-d.z;moveTo({...d,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(stop.anchor.y+1.1-(d.y+1.68),Math.max(.5,Math.hypot(dx,dz)))});},onStateChange:(state,event)=>{if(event?.type==='reset'&&followSun&&timeRunning){phase=.09;titleNeedsRender=true}for(const s of JOURNEY_STOPS)ship.updateArtifact?.(s.id,state.collectedIds.includes(s.id));ship.setJourneyActive?.(state.active,JOURNEY_STOPS[state.stopIndex]?.id);},watchSunset:()=>views.enter('wake',false,true)});
  if(!ship.floors?.length || !ship.destinations?.length)throw new Error('The walkable deck could not be prepared.');
  // Older releases used the same save for a stroll and the eight-stop quiz.
  if(!quizSaved&&saved&&journey.getState().started){
    quizSaved=saved;
    try{localStorage.setItem(QUIZ_STORAGE,JSON.stringify(quizSaved))}catch{}
  }
  journey.pause();
  const d=defaultDestination();player.set(d.x,d.y,d.z);yaw=d.yaw??0;
  crossingSea=createCrossingSea(scene);
  clock=installClock((v,run)=>{
    if(Number.isFinite(v)){phase=v;timeRunning=run;followSun=false}
    titleNeedsRender=true;syncSettings();updateLightLabel();save()
  });
  crossing=createCrossing({scene,camera,ocean:crossingSea,audio,foley,redraw:()=>titleNeedsRender=true,
    enter:()=>{
      if(document.pointerLockElement)document.exitPointerLock();
      if(overlayOpen)closePanel();
      views.stop();clearMovement();journey.flush();
      $('hud').inert=$('welcome').inert=$('world').inert=true;
      audio.setVolume(volume);audio.setMuted(muted);startAmbience();
  titleNeedsRender=true;
    },
    leave:()=>{
      $('hud').inert=$('welcome').inert=$('world').inert=false;
      audio.setMuted(muted);if(!started){audio.suspend();showChoices()}
      clearMovement();refreshLocation();titleNeedsRender=true;
    },
    toPort:()=>{
      begin('port',false);
      moveTo(ship.destinations.find(d=>d.id==='bow'));
    }});
  const portExit=document.createElement('button');
  portExit.hidden=true;portExit.textContent=L('Leave New York Harbor','Lascia il porto di New York');
  portExit.id='tr-port-exit';$('guideOptions').before(portExit);
  $('tr-onboard').onclick=()=>{if(inPort)begin()};
  portExit.onclick=()=>{closePanel();$('tr-onboard').click()};
  company=createCompany(scene,camera,ship);
  aboard=createAboard({ship,camera,player,radio,L,announce,moveTo,
    prepare(){
      if(overlayOpen)closePanel();
      if(document.pointerLockElement)document.exitPointerLock();
      endStroll();views.stop();clearMovement();stories.clearCard();setControlVisibility(false);
      $('world').style.cursor='';$('toast').classList.remove('visible');titleNeedsRender=true;
    },
    restore(at){
      if(at){
        player.set(at.x,at.y,at.z);smoothFloor=at.y;yaw=at.yaw;pitch=at.pitch;
        camera.position.set(at.x,at.y+1.68,at.z);camera.rotation.set(pitch,yaw,0,'YXZ');
        if(at.caption)announce(at.caption);
      }
      clearMovement();refreshLocation();touch.refresh(true);titleNeedsRender=true;
      $('world').focus({preventScroll:true});save();
    }
  });
  touch=touchDeck({company,aboard,greet:p=>encounters.meet(p),camera,ship,player,zone:findZone,openPanel,closePanel,views,suite,visitSuite,foley,radio,redraw:()=>titleNeedsRender=true});
  encounters=installEncounters({company,openPanel,radio,foley,audio,order:guest=>touch.open('menu',{room:'dining'},guest),redraw:()=>{titleNeedsRender=true},
    visit:(hour,spot)=>{
      if(pendingTeleport||!spot)return;
      if(!started){closePanel();begin('walk',true)}
      clock.set(hour);
      moveTo(spot,true,()=>{company.reset(elapsed);titleNeedsRender=true});
    }});
  makeGuide();wireControls();ready=true;
  $('chooseGame').disabled=$('begin').disabled=$('showActivities').disabled=false;journey.ready();
  refreshLocation();syncSettings();requestAnimationFrame(frame);
}
init().catch(e=>{console.error(e);error('The ship could not finish loading. '+e.message+' Try an up-to-date browser with WebGL enabled.');});
