import * as T from './vendor/three.module.js';
import {createLift} from './ascensore.js';
import {createSwim} from './swim.js';
import {createShuffle} from './shuffle-deck.js';
import {createTombola} from './tombola-deck.js';

const $=id=>document.getElementById(id);
const ease=t=>T.MathUtils.smoothstep(t,0,1);
const clamp=T.MathUtils.clamp;

// At the bridge keep the sea visible above the wheel. The captain can
// move the instrument itself or use the large buttons on a small screen.
function helm({ship,camera,bar,finish,L,reduced}){
  const home=new T.Vector3(),aim=new T.Vector3(),from=new T.Quaternion(),upright=new T.Quaternion();
  let clock,hub,value,readout;
  function steer(v){
    value=clamp(v,-135,135);
    const side=value<0?L('Port','Sinistra'):L('Starboard','Dritta');
    readout.textContent=Math.abs(value)<1?L('Steady','Al centro'):side+' '+Math.round(Math.abs(value))+'°';
  }
  function start(item){
    clock=0;hub=item.hub;home.copy(camera.position);from.copy(camera.quaternion);
    aim.set(item.x,item.y+.38,item.z+1.41);
    upright.setFromEuler(new T.Euler(-.165,0,0,'YXZ'));
    function button(label,fn){
      const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bar.append(b);return b;
    }
    button('↶ '+L('Left','Sinistra'),()=>steer(value-30));
    readout=button('',()=>steer(0));readout.title=L('Centre the wheel','Raddrizza il timone');
    button(L('Right','Destra')+' ↷',()=>steer(value+30));
    button(L('Step back','Indietro'),()=>finish());
    steer(-hub.rotation.z*180/Math.PI);
  }
  function update(dt){
    clock+=dt;const k=reduced?1:ease(clock/1.06);
    camera.position.lerpVectors(home,aim,k);camera.quaternion.slerpQuaternions(from,upright,k);
    const target=-value*Math.PI/180;
    hub.rotation.z=reduced?target:T.MathUtils.damp(hub.rotation.z,target,9,dt);
  }
  return {start,update,drag(dx){steer(value+dx*130)},tap(x){steer(Math.abs(x/innerWidth-.5)<.07?0:value+Math.sign(x/innerWidth-.5)*35)},
    key(c){if(c==='ArrowLeft'||c==='ArrowRight')steer(value+(c==='ArrowLeft'?-15:15));else if(c==='Space')steer(0)},
    stop(){hub.rotation.z=-value*Math.PI/180}};
}

export function createAboard({ship,camera,player,L,announce,radio,prepare,restore,moveTo}){
  const bar=$('actionBar'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current=null,kind='',fov,settling=0,returnSeconds=0;
  const savedEye=new T.Vector3(),savedRotation=new T.Quaternion();
  const exitEye=new T.Vector3(),exitRotation=new T.Quaternion();
  const factories={swim:createSwim,shuffle:createShuffle,lift:createLift,tombola:createTombola,wheel:helm};
  const controllers={};
  const context={ship,camera,player,bar,finish,L,reduced};
  const objects=ship.objects;
  function destination(item){
    if(item.kind==='lift')return {x:item.x,y:item.floor,z:item.z-1.1,yaw:Math.PI,pitch:-.05};
    if(item.kind==='swim')return ship.destinations.find(d=>d.id===item.room);
    if(item.kind==='shuffle')return {x:item.x,y:item.y-.075,z:item.z+4.55,yaw:0,pitch:-.53};
    if(item.kind==='wheel')return {x:0,y:ship.decks.sun,z:-62.2,yaw:0,pitch:-.13};
    return {x:6.9,y:ship.decks.promenade,z:22.95,yaw:0,pitch:-.51};
  }
  function start(item){
    prepare();
    kind=item.kind;
    document.body.classList.add('aboard','aboard-'+kind);
    bar.hidden=false;bar.replaceChildren();fov=camera.fov;
    savedEye.copy(camera.position);savedRotation.copy(camera.quaternion);
    current=controllers[kind]??=factories[kind](context);
    current.start(item);
    $('world').focus({preventScroll:true});
  }
  function finish(arrival){
    if(!current)return;
    exitEye.copy(camera.position);exitRotation.copy(camera.quaternion);
    current.stop();current=null;
    camera.fov=fov;camera.updateProjectionMatrix();
    bar.hidden=true;bar.replaceChildren();
    document.body.classList.remove('aboard','aboard-'+kind);
    // Temporary seated/playing poses never replace a saved walking point.
    // The lift commits a new one only once the doors have opened.
    settling=arrival||kind==='lift'||reduced?0:1;
    returnSeconds=clamp(exitEye.distanceTo(savedEye)/5,.72,2.2);
    if(!arrival&&!settling){camera.position.copy(savedEye);camera.quaternion.copy(savedRotation)}
    kind='';restore(arrival);
  }
  function easeOut(dt){
    if(!settling)return;
    settling=Math.max(0,settling-dt/returnSeconds);
    const k=ease(settling);
    camera.position.lerp(exitEye,k);camera.quaternion.slerp(exitRotation,k);
    camera.position.y+=.32*Math.sin(k*Math.PI);
  }
  function best(id){
    const options=objects.filter(o=>o.kind===id);
    if(id==='lift'){
      const bank=options.filter(o=>o.bank==='forward'&&o.x>0);
      return bank.sort((a,b)=>Math.abs(a.floor-player.y)-Math.abs(b.floor-player.y))[0];
    }
    if(id==='swim')return options.find(o=>Math.abs(o.y-player.y)<1&&Math.abs(o.z-player.z)<14)||options.find(o=>o.room==='pool');
    if(id==='shuffle')return options.find(o=>Math.abs(o.y-player.y)<.5)||options[0];
    return options[0];
  }
  function launch(id,item){
    if(current)return;
    const target=item?.kind===id?item:best(id);
    if(!target)return;
    const at=destination(target);
    const distance=Math.hypot(player.x-target.x,player.z-target.z);
    const walkUp=id==='lift'?distance<3&&player.z<target.z-.15&&Math.abs(player.x-target.x)<1.82:
      distance<({wheel:4.8,swim:11,shuffle:7.4,tombola:3.45})[id];
    settling=0;
    if(walkUp&&Math.abs(player.y-at.y)<.23)start(target);
    else{prepare();moveTo(at,true,()=>start(target))}
  }
  function immediate(item){
    if(item.kind==='light'){
      item.on=!item.on;item.tug=.45;
      announce(item.on?L('Lamp on','Luce accesa'):L('Lamp off','Luce spenta'));
    }
    if(item.kind==='telegraph'){
      const index=((item.order??1)+1)%3;
      for(const s of objects)if(s.kind==='telegraph'){s.order=index;s.pointer.rotation.z=(1-index)*.84}
      announce([L('Slow ahead','Avanti adagio'),L('Half speed','Mezza forza'),L('Full ahead!','Avanti tutta!')][index]);
    }
    if(item.kind==='piano'){
      if(radio.station===0&&radio.index===2){radio.stop();announce(L('Piano at rest','Pianoforte in pausa'));return}
      const next=radio.station===0?radio.index+1:0;
      radio.tune(0,next);
      announce(['Salone','Valzer sul mare','Un giro di foxtrot'][next]);
    }
  }
  return {get active(){return !!current},get kind(){return kind},launch,immediate,finish,easeOut,
    update:(dt,input)=>current?.update(dt,input),drag:(x,y)=>current?.drag?.(x,y),tap:(x,y)=>current?.tap?.(x,y),
    key:code=>current?.key?.(code),cancelEase(){settling=0}};
}
