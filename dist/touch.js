import * as T from './vendor/three.module.js';
import {italian} from './locale.js';
import {mountDiversion} from './diversions.js?v=touch1';
import {serveTable} from './table-service.js';
import {playThing,node,button} from './playthings.js';
import {playTennis} from './tennis.js';
import {insideCabin} from './cabin.js?v=deck1';

const $=id=>document.getElementById(id),L=(en,it)=>italian?it:en;
const names={
  lift:['Ride the lift','Prendi l’ascensore'],swim:['Jump in','Tuffati'],light:['Switch the lamp','Accendi o spegni la lampada'],
  poolTrip:['Swim in the pool','Un tuffo in piscina'],
  window:['Look out to sea','Guarda il mare'],seat:['Sit down','Siediti'],deckchair:['Recline','Mettiti sulla sdraio'],bed:['Sit on the bed','Siediti sul letto'],
  menu:['Pick up the menu','Prendi il menù'],flowers:['Arrange the flowers','Sistema i fiori'],
  pond:['Race the ducks','Gara di paperelle'],ticket:['Stamp a ticket','Timbra un biglietto'],
  paper:['Read the newspaper','Sfoglia il giornale'],dressup:['Dress Captain Gino','Vesti il comandante Gino'],
  optics:['Use binoculars','Guarda col binocolo'],wheel:['Turn the wheel','Gira il timone'],
  chart:['Plot the crossing','Traccia la rotta'],telegraph:['Engine telegraph','Telegrafo di macchina'],
  piano:['Choose a tune','Scegli un brano'],drink:['Mix a drink','Prepara una bibita'],
  coffee:['Make an espresso','Prepara il caffè'],suite:['Open cabin 353','Apri la cabina 353'],
  tombola:['Tombola','Tombola'],scopa:['Scopa','Scopa'],shuffle:['Shuffleboard','Shuffleboard'],
  crossword:['Crossword','Cruciverba'],ricordi:['Italian memories','Ricordi italiani'],
  cinema:['Watch the film','Guarda il film'],tennis:['Deck tennis','Tennis sul ponte'],
  markers:['Show touch points','Mostra cosa toccare'],hide:['Hide touch points','Nascondi i punti'],
  index:['Touch & play','Tocca e gioca'],games:['Games to play','Giochi di bordo'],
  activity:['Play a game','Gioca subito'],greetings:['Say hello','Saluta'],
  desk:['Write a letter','Scrivi una lettera'],album:['Bologna album','Album di Bologna'],
  radio:['Radio on or off','Accendi o spegni la radio'],lamp:['Switch the light','Accendi o spegni la luce'],
  luggage:['Open or close suitcase','Apri o chiudi la valigia'],wardrobe:['Change the dress','Cambia l’abito'],
  porthole:['Draw the curtains','Apri o chiudi le tende'],vanity:['Try perfume','Prova un profumo']
};
const gameIds=['tombola','shuffle','scopa','tennis','crossword','ricordi','cinema'];
const cabinIds=['luggage','album','radio','desk','lamp','porthole','wardrobe','vanity'];
const diningRooms=['dining','cabindining','touristdining'];
const text=k=>L(...names[k]);
const tagName=o=>text(['deckchair','bed'].includes(o.type)?o.type:o.kind);
const shortlist={
  cards:['tombola','scopa'],firstbar:['drink','tombola','scopa'],cabinbar:['drink','tombola'],
  theater:['cinema'],ballroom:['piano'],cabinsaloon:['piano','scopa'],touristsaloon:['tombola','piano'],
  bridge:['wheel','telegraph','optics','chart'],foyer:['ticket'],sports:['tennis','shuffle'],
  library:['paper','crossword','ticket'],pool:['pond','shuffle','dressup'],touristpool:['pond','paper'],
  cabinpool:['pond','dressup'],promenade:['paper','dressup'],'promenade-port':['paper','dressup'],
  veranda:['flowers','coffee'],portofino:['coffee','flowers'],touristveranda:['coffee','flowers'],
  lounge:['coffee','flowers','paper'],cabins:['dressup','ticket'],boatcabins:['dressup','ticket'],
  lidocabins:['dressup','ticket']
};
const icons={
  lift:'M4 4h20v20H4ZM14 4v20M6 12l3-4 3 4M16 16l3 4 3-4M9 9v10M19 9v10',
  swim:'M3 18q3 3 6 0t6 0 6 0 5 0M3 23q3 3 6 0t6 0 6 0 5 0M7 16l6-5-6-4 5-4m2 9 4 4M22 11a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  suite:'M6 24V4l12-2v24ZM18 5h5v19h-5m-4-10h-1',
  lamp:'M5 15 9 4h10l4 11ZM14 15v9M9 24h10m1-9v4',
  seat:'M5 17v-3q0-3 3-3v-5h12v5q3 0 3 3v3H5Zm3 1v5m12-5v5M8 11h12',
  menu:'M14 8Q9 4 3 6v16q6-2 11 2 5-4 11-2V6q-6-2-11 2v16M7 10h3m8 0h3M7 14h3m8 0h3',
  cup:'M4 12h15v3q0 7-7 7h-1q-7 0-7-7Zm15 1q7-1 5 3t-6 2M3 25h20M9 9Q6 6 9 3m5 6q-3-3 0-6',
  tombola:'M3 6h22v16H3ZM3 14h22M10 6v16M18 6v16M6 10h1m7 8h1m6-8h1',
  shuffle:'M5 23 14 4l9 19ZM9 15h10m-12 4h14M20 11l5-7M25 18a2 2 0 1 0 0-4 2 2 0 1 0 0 4',
  scopa:'M13 9h11v16H13ZM10 19l-4 1L2 5l11-3 1 4M16 17l2.5-4 2.5 4-2.5 4Z',
  tennis:'M16 3a7 8 40 1 0 6 12c6-6 2-14-6-12ZM10 13v5h5M10 18l-7 7m1 0 4-4M23 20a2.5 2.5 0 1 0 .01 5A2.5 2.5 0 0 0 23 20',
  crossword:'M3 3h22v22H3ZM10 3v22M18 3v22M3 10h22M3 18h22M3 3l7 7M3 10l7-7m8 15 7 7m-7 0 7-7',
  ricordi:'M4 4h20v20H4ZM4 19l6-7 5 5 3-3 6 6M17 8a1.8 1.8 0 1 0 .01 3.6A1.8 1.8 0 0 0 17 8',
  dressup:'M3 14c-4-6 4-10 11-10s15 4 11 10l-2 6H5ZM5 20q2 8 9 2 7 6 9-2M4 15h20M14 7v5m-3-2q3 5 6 0',
  ticket:'M3 6h22v6a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6ZM10 7v2m0 4v2m0 4v2M14 12h7m-7 4h4',
  pond:'M3 13q5 4 11 0c-7-13 10-14 9-5l3 2-4 2c6 14-20 14-19 1ZM19 7h.4M8 17q5 4 8 0M3 25h22',
  drink:'M3 8h22L14 19ZM9 13h10M14 19v6M8 25h12M14 12 20 3h5',
  flowers:'M14 16C4 18 1 9 8 8C6 1 15 1 15 7C22 0 28 10 21 12Q24 19 14 16ZM14 11a2 2 0 1 0 .1 0M14 16v10M14 24q-1-5-9-5 1 6 9 5ZM14 24q1-5 9-5-1 6-9 5Z',
  wheel:'M5 14a9 9 0 1 0 18 0 9 9 0 1 0-18 0ZM14 2v24M2 14h24M6 6l16 16M22 6 6 22M11 14a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  chart:'M3 5l7-2 8 3 7-2v19l-7 2-8-3-7 2ZM10 3v19M18 6v19M6 18q5-10 9-5l6-5',
  telegraph:'M4 21a12 12 0 0 1 20-13L14 18ZM4 21h20M14 18l7-14m-2 0q2-3 4 0t-4 0M8 11l2 2m3-6 1 3',
  markers:'M14 2v5m0 14v5M2 14h5m14 0h5M4 14a10 10 0 1 1 20 0a10 10 0 1 1-20 0m8 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  piano:'M10 20V7l12-3v13M10 20q0 5-6 4t0-5l6-2m12 0q0 5-6 4t0-5l6-2',
  play:'M7 4l17 10L7 24Z',
  sun:'M7 14a7 7 0 1 1 14 0a7 7 0 1 1-14 0M14 2v2m0 20v2M2 14h2m20 0h2M5 5l2 2m14 14 2 2M5 23l2-2M21 7l2-2'
};
function glyph(id){
  const key=id==='coffee'?'cup':['paper','menu','album'].includes(id)?'menu':id==='cinema'?'play':id;
  const g=node('span','touch-glyph');
  g.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 28"><path d="'+(icons[key==='light'?'lamp':key]||icons.sun)+'"/></svg>';return g;
}
function tile(id,fn,caption=text(id)){
  const b=button('',fn,'touch-tile');b.dataset.toy=id;b.append(glyph(id),node('span','',caption));return b;
}
const at=new T.Vector3(),hit=new T.Vector3(),ray=new T.Raycaster(),wall=new T.Box3();
function blocked(ship,camera,target,distance){
  // Ignore table legs and the back of the selected chair. A bulkhead,
  // stair enclosure or another cabin still blocks the tap.
  for(const c of ship.colliders){
    if(c.y2-c.y1<1.45||c.y2<camera.position.y-.7||c.y1>camera.position.y+.3)continue;
    if(target.x>=c.x1-.05&&target.x<=c.x2+.05&&target.z>=c.z1-.05&&target.z<=c.z2+.05)continue;
    wall.min.set(c.x1,c.y1,c.z1);wall.max.set(c.x2,c.y2,c.z2);
    if(ray.ray.intersectBox(wall,hit)&&camera.position.distanceTo(hit)<distance-.07)return true;
  }
  return false;
}
export function touchDeck({aboard,ship,camera,player,zone,suite,visitSuite,views,openPanel,closePanel,radio,foley,redraw,company,greet}){
  let dispose=null,hints=false,previous='',inDining=null,active=false,markers=[],lastTick=0;
  const panel=$('touchPanel'),tags=$('touchPoints'),objects=ship.objects;
  const live=['swim','shuffle','tombola','lift','wheel'];
  const spots=objects.filter(o=>live.includes(o.kind));
  let nearby=null;
  const nameOf=id=>ship.zones.find(z=>z.id===id)?.name;
  const cabinTargets=ship.cabinObjects.map(a=>({...a,kind:a.id,small:true}));
  const view=(x,y)=>ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},camera);
  const dist=o=>camera.position.distanceTo(at.set(o.x,o.y,o.z));
  function lineOfSight(o){
    const d=dist(o);
    ray.ray.origin.copy(camera.position);ray.ray.direction.copy(at).sub(camera.position).normalize();
    return !blocked(ship,camera,o,d);
  }
  const near=o=>Math.abs(o.y-camera.position.y)<2.12&&dist(o)<(o.kind==='cinema'?18:o.kind==='tennis'||o.kind==='swim'?13:8.5);
  function hitTest(x,y){
    view(x,y);
    let best,depth=Infinity;
    for(const o of objects){
      if(!near(o))continue;
      const padding=Math.min(.22,.015+dist(o)*11/innerHeight);
      wall.copy(o.box).expandByScalar(padding);
      if(!ray.ray.intersectBox(wall,hit))continue;
      const d=hit.distanceTo(camera.position);
      const bonus=o.small||o.w<.67?.26:o.kind==='menu'?.09:0;
      if(d-bonus>depth||blocked(ship,camera,o,d))continue;
      depth=d-bonus;best=o;
    }
    return best;
  }
  function close(){
    dispose?.();dispose=null;
    if(panel.childElementCount)panel.replaceChildren();
    delete $('overlay').dataset.touch;
  }
  function head(id,kicker,title){
    openPanel('touch');
    $('overlay').dataset.touch=id;
    $('panelTitle').textContent=title||text(id);
    $('panelKicker').textContent=kicker||text('index');
    $('panel').scrollTop=0;
  }
  function hideTags(){
    hints=false;tags.hidden=true;tags.replaceChildren();markers=[];previous='';
  }
  function showTags(){
    hideTags();hints=true;tags.hidden=false;lastTick=0;
    if(!$('overlay').hidden)closePanel();refresh(true);redraw();
  }
  function open(id,item,guest){
    if(id==='markers'){showTags();return}
    if(id==='hide'){hideTags();closePanel();refresh(true);return}
    if(id==='greetings'){greet(item.person);return}
    if(id==='window'){views.sit(item,zone()?.id);return}
    if(id==='suite'){visitSuite();return}
    if(cabinIds.includes(id)){
      if(insideCabin(player)&&suite.act(id)){if(!$('overlay').hidden)closePanel();return}
      suite.show(id);return;
    }
    if(active&&live.includes(id)){
      aboard.launch(id,item);return;
    }
    if(item&&['light','piano','telegraph'].includes(id)){
      if(!$('overlay').hidden)closePanel();
      aboard.immediate(item);redraw();return;
    }
    if(id==='seat'&&item){
      const room=zone()?.id;
      views.sit(item,room);
      $('seatMenu').hidden=!diningRooms.includes(room)&&room!=='theater'&&room!=='cards';
      $('seatMenu').textContent=text(room==='theater'?'cinema':room==='cards'?'tombola':'menu');
      $('seatMenu').onclick=()=>open(room==='theater'?'cinema':room==='cards'?'tombola':'menu',diningRooms.includes(room)?{room}:undefined);
      return;
    }
    if(id==='optics'){views.enter('binoculars');return}
    if(id==='index'){directory();return}
    if(id==='games'){directory(true);return}
    if(id==='menu'){
      const room=item?.room||inDining||'dining';
      head(id,L('At the table','A tavola'),nameOf(room));
      serveTable(panel,room,{guest});
    }else if(gameIds.includes(id)){
      head(id,text('games'));
      if(id==='tennis')dispose=playTennis(panel);
      else dispose=mountDiversion(panel,id,{it:italian,free:true,sound:foley.play,finish:closePanel});
    }else{
      head(id);
      playThing(panel,id,item,{ship,radio,foley,redraw,open});
    }
    const back=button(L('Choose something else','Scegli qualcos’altro'),()=>directory(!active),'more-toys');
    panel.append(back);
  }
  function directory(gamesOnly=false){
    const current=zone(),room=current?.id,here=insideCabin(player);
    const title=here?L('Cabin 353','Cabina 353'):current?.name;
    head('index',gamesOnly?'Leonardo da Vinci':text('index'),gamesOnly?text('games'):title||text('index'));
    function sections(list){
      const grid=node('div','touch-list');
      for(const [id,item] of list)grid.append(tile(id,()=>open(id,item),item?.type?tagName(item):text(id==='swim'&&!item?'poolTrip':id)));
      panel.append(grid);
    }
    if(!gamesOnly){
      panel.append(node('p','touch-intro',L('Tap an object on the ship, or choose one here.','Tocca un oggetto sulla nave oppure sceglilo qui.')));
      const local=new Map();
      if(nearby)local.set(nearby.kind,nearby);
      if(diningRooms.includes(room))local.set('menu',{room});
      if(here)for(const id of ['dressup',...cabinIds])local.set(id,null);
      else for(const id of shortlist[room]||[])local.set(id,null);
      const person=company.companions().find(o=>near(o)&&lineOfSight(o));
      if(person)local.set('greetings',person);
      const around=objects.filter(o=>near(o)&&lineOfSight(o)).sort((a,b)=>dist(a)-dist(b));
      for(const o of around){
        if(local.size>=10&&o.kind!=='seat')continue;
        if(local.get(o.kind)||o.kind==='seat'&&company.occupied(o.eye[0],o.floor,o.eye[2]))continue;
        if(o.kind==='menu'&&!diningRooms.includes(room)&&!o.board)continue;
        local.set(o.kind,o);
      }
      for(const id of ['swim','lift','suite'])if(!local.has(id)&&!(id==='suite'&&here))local.set(id,null);
      local.set(hints?'hide':'markers',null);
      sections([...local]);
      panel.append(node('h3','touch-sub',text('games')));
    }
    sections(gameIds.map(k=>[k]));
    panel.append(node('h3','touch-sub',L('Little things to try','Piccole sorprese')));
    sections(['dressup','ticket','pond','coffee','drink','flowers','piano','paper','wheel','chart','telegraph'].filter(id=>active||id!=='piano').map(k=>[k]));
    panel.append(node('h3','touch-sub',L('Restaurant menus','Menù dei ristoranti')));
    const list=node('div','touch-list');
    for(const room of diningRooms)list.append(tile('menu',()=>open('menu',{room}),nameOf(room)));
    panel.append(list);
  }
  function refresh(force=false){
    if(!active)return;
    const room=zone()?.id;
    inDining=diningRooms.includes(room)?room:null;
    // A single large action by the pool or lift makes a precise tap optional.
    // A wall, a different level or a distant court never offers a shortcut.
    let closest=Infinity;
    nearby=null;
    for(const o of spots){
      if(!near(o))continue;
      const d=dist(o),water=o.kind==='swim',lift=o.kind==='lift';
      if(d>=(water?11:lift?5.4:o.kind==='shuffle'?6.3:4.6)||d>=closest)continue;
      if(water&&room!==o.room||lift&&Math.abs(o.floor-player.y)>.3)continue;
      if(!lineOfSight(o))continue;
      nearby=o;closest=d;
    }
    const key=room+'-'+hints+'-'+nearby?.kind;
    if(!force&&previous===key)return;
    previous=key;
    $('touchText').textContent=text(hints?'hide':'index');
    $('hereButton').hidden=!nearby||!!inDining;
    if(nearby)$('hereButton').textContent=text(nearby.kind);
    $('tableButton').hidden=!inDining;
    $('tableButton').textContent=L('Menu','Menù');
  }
  // Opt-in, camera-tracked labels. Never fill the view with duplicate chairs.
  function update(t){
    refresh();
    if(!hints||!active||t-lastTick<.045||!$('overlay').hidden)return;
    lastTick=t;
    const visible=[],used=new Set(),limit=innerWidth<600?4:6;
    const list=insideCabin(player)?[...cabinTargets,...objects]:[...company.companions(),...objects];
    const ordered=list.filter(near).sort((a,b)=>dist(a)-dist(b));
    for(const o of ordered){
      if(used.has(o.kind)||o.kind==='seat'&&company.occupied(o.eye[0],o.floor,o.eye[2]))continue;
      at.set(o.x,o.y,o.z).project(camera);
      if(Math.abs(at.x)>.96||at.z<0||at.z>1)continue;
      const x=Math.max(75,Math.min(innerWidth-75,(at.x+1)*innerWidth/2)),y=(1-at.y)*innerHeight/2;
      if(y<Math.min(132,innerHeight*.27)||y>innerHeight-78||visible.some(m=>Math.abs(x-m.x)<145&&Math.abs(y-m.y)<48)||!lineOfSight(o))continue;
      used.add(o.kind);visible.push({o,x,y});
      if(visible.length===limit)break;
    }
    for(let i=0;i<limit;i++){
      const v=visible[i];let b=markers[i];
      if(!v){if(b)b.hidden=true;continue}
      if(!b){
        b=button('',()=>open(b.item.kind,b.item),'point-label');
        markers.push(b);tags.append(b);
      }
      if(b.item!==v.o){b.item=v.o;b.textContent=tagName(v.o)}
      b.hidden=false;b.style.left=Math.round(v.x)+'px';b.style.top=Math.round(v.y)+'px';
    }
  }
  $('touchButton').onclick=()=>open(hints?'hide':'index');
  function quick(){
    if(!nearby||!active||aboard.active)return false;
    open(nearby.kind,nearby);return true;
  }
  $('hereButton').onclick=quick;
  $('tableButton').onclick=()=>open('menu');
  $('chooseGame').textContent=text('activity');$('chooseGame').onclick=()=>directory(true);
  $('guideTouch').textContent=text('index');$('guideTouch').onclick=()=>directory();
  return {open,close,refresh,update,hitTest,quick,
    setActive(state){active=state;nearby=null;hideTags();$('touchTools').hidden=!state;refresh(true)},
    pick(x,y){
      const o=hitTest(x,y);if(!o)return false;
      open(o.kind,o);return true;
    }};
}

