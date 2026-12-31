import * as T from './vendor/three.module.js';

// Alternating turns. Each puck remains in play, so the next player can bump
// their own puck into a scoring zone or nudge an opponent out.
const R=.16, launch=1.56, friction=3.95;
const clamp=T.MathUtils.clamp;
const tint=[0xe34d36,0xfac437];

function makeEquipment(){
  const group=new T.Group();
  group.name='Shuffleboard · dischi e stecca';
  const mesh=(parent,geo,mat,x,y,z)=>{
    const obj=new T.Mesh(geo,mat);
    obj.position.set(x,y,z);parent.add(obj);return obj;
  };
  const plain=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const body=new T.CylinderGeometry(R*.97,R,.068,32);
  const edge=new T.CylinderGeometry(R+.006,R+.011,.015,32);
  const mark=[new T.CircleGeometry(.055,24),new T.RingGeometry(.044,.075,24)];
  const lacquer=tint.map(c=>new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.4}));
  const dark=plain(0x182b30),white=plain(0xfffeed);
  const discs=Array.from({length:6},(_,i)=>{
    const side=i%2;
    const node=mesh(group,body,lacquer[side],0,.048,launch);
    mesh(node,edge,dark,0,-.035,0);
    mesh(node,mark[side],side?dark:white,0,.035,0).rotation.x=-Math.PI/2;
    return {node,side,pos:new T.Vector2(),vel:new T.Vector2()};
  });
  const cue=new T.Group();group.add(cue);
  const wood=new T.MeshLambertMaterial({color:0xbb7740,emissive:0x3f2210});
  mesh(cue,new T.CylinderGeometry(.031,.023,1.65,12),wood,0,.21,1.04).rotation.x=1.36;
  mesh(cue,new T.BoxGeometry(.31,.044,.043),wood,0,.045,.243);
  for(const dx of [-.133,.133])mesh(cue,new T.BoxGeometry(.052,.058,.152),dark,dx,.045,.168);
  const aim=new T.Group();group.add(aim);
  const path=new T.InstancedMesh(new T.CircleGeometry(.019,10),white,12);
  const target=mesh(aim,new T.RingGeometry(.221,.255,48),white,0,.008,0);
  target.rotation.x=-Math.PI/2;aim.add(path);
  path.frustumCulled=false;
  const markAt=new T.Matrix4();
  function point(at){
    const x=at.x,z=at.y-launch;
    const heading=Math.atan2(-x,-z);
    cue.rotation.y=heading;
    target.position.set(x,.008,at.y);
    for(let i=0;i<path.count;i++){
      const t=(i+1)/(path.count+1);
      markAt.makeRotationX(-Math.PI/2).setPosition(t*x,.006,launch+t*z);
      path.setMatrixAt(i,markAt);
    }
    path.instanceMatrix.needsUpdate=true;
  }
  return {discs,point,aim,cue,group};
}

// Integrate dry friction with short substeps to avoid tunnelling on slower
// phones. Only the component normal to the contact transfers between pucks.
const normal=new T.Vector2();
function advance(discs,last,dt){
  for(let i=0;i<=last;i++){
    const {pos,vel}=discs[i],speed=vel.length();
    if(speed>0){
      const t=Math.min(dt,speed/friction);
      pos.addScaledVector(vel,t*(1-friction*t/(2*speed)));
      vel.multiplyScalar(Math.max(0,1-friction*dt/speed));
    }
    for(let j=0;j<i;j++){
      const other=discs[j];
      normal.subVectors(pos,other.pos);
      const d=normal.length();
      if(d>=R*2||d===0)continue;
      normal.divideScalar(d);
      pos.addScaledVector(normal,R-d/2);
      other.pos.addScaledVector(normal,d/2-R);
      const closing=other.vel.dot(normal)-vel.dot(normal);
      if(closing>0){
        vel.addScaledVector(normal,.91*closing);
        other.vel.addScaledVector(normal,-.91*closing);
      }
    }
    if(Math.abs(pos.x)>1.18){pos.x=Math.sign(pos.x)*1.18;vel.x*=-.2}
    if(pos.y < -3.43){pos.y=-3.43;vel.y*=-.2}
  }
}

export function createShuffle({ship,camera,bar,finish,L,reduced}){
  let item,kit,turn,sent,entry,time,oldFov,match=0;
  const point=new T.Vector2(),aimed=new T.Vector2(),origin=new T.Vector3(),opening=new T.Quaternion();
  const look=new T.Quaternion().setFromEuler(new T.Euler(-1.071,0,0,'YXZ'));
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0)),p=new T.Vector3();
  const names=[L('Red','Rosso'),L('Gold','Oro')];
  const scores=[0,0];
  const score=document.createElement('div'),tip=document.createElement('span');
  score.className='sd-score';score.setAttribute('role','status');
  const labels=names.map(()=>document.createElement('span'));
  score.append(...labels,tip);
  const slide=document.createElement('button'),leave=document.createElement('button');
  slide.type=leave.type='button';slide.className='primary';slide.dataset.slide='';
  leave.textContent=L('Leave','Esci');leave.onclick=()=>finish();
  const unit=7.2/1024;
  function tally(){
    scores.fill(0);
    const {tip,ten,eight,base,half}=item.court;
    for(let i=0;i<turn;i++){
      const {pos,side}=kit.discs[i],u=Math.abs(pos.x)/unit,v=pos.y/unit+512;
      if(v>=tip&&v<=base&&u<=half*(v-tip)/(base-tip))scores[side]+=v<=ten?10:v<=eight?8:7;
    }
  }
  function announce(){
    const done=turn===kit.discs.length;
    for(const [i,label] of labels.entries()){
      label.textContent=names[i]+' '+scores[i];
      label.className='sd-team'+(i===1?' sd-gold':'')+(!done&&turn%2===i?' sd-current':'');
    }
    if(done){
      tip.textContent=scores[0]===scores[1]?L('A tie!','Pari!'):scores[0]>scores[1]?L('Red wins!','Vince il rosso!'):L('Gold wins!','Vince l’oro!');
    }else tip.textContent=(turn+1)+'/6 · '+L('Tap a number','Tocca un numero');
    slide.textContent=done?L('Play again','Ancora'):L('Slide','Tira');
    slide.setAttribute('aria-disabled','false');
  }
  function prepare(){
    sent=false;
    time=0;
    tally();announce();
    if(turn===kit.discs.length)return;
    const d=kit.discs[turn];
    d.pos.set(0,launch);d.node.position.set(0,.048,launch);d.node.visible=true;
    // Suggested shots put the whole game within reach of a single button.
    const spots=[[0,175],[44,324],[-44,324],[0,175],[72,499],[-72,499]];
    const [x,v]=spots[(turn+match)%spots.length];
    aimed.set(x*unit,(v-512)*unit);
    kit.cue.visible=kit.aim.visible=true;
    kit.cue.position.set(0,0,launch);
    kit.point(aimed);
  }
  function reset(){
    turn=0;
    for(const d of kit.discs){d.node.visible=false;d.vel.set(0,0)}
    prepare();
  }
  function frame(dt){
    entry=Math.min(1,entry+dt*2);
    const blend=T.MathUtils.smoothstep(entry,0,1);
    // Keep both the chalk lines and the launch disc in view above the bar.
    // Stay below the high panorama cutoff on Belvedere.
    const fov=clamp(Math.max(84,T.MathUtils.radToDeg(2*Math.atan(.399/camera.aspect))),84,106);
    const next=T.MathUtils.lerp(oldFov,fov,blend);
    if(next!==camera.fov){camera.fov=next;camera.updateProjectionMatrix()}
    camera.position.copy(item.board.position);camera.position.y+=2.8;camera.position.z+=1.91;
    camera.position.lerp(origin,1-blend);
    camera.rotation.order='YXZ';camera.quaternion.copy(opening).slerp(look,blend);
    camera.updateMatrixWorld();
  }
  function start(target){
    if(!kit){kit=makeEquipment();ship.root.add(kit.group)}
    item=target;match=0;
    oldFov=camera.fov;origin.copy(camera.position);opening.copy(camera.quaternion);
    entry=reduced||origin.distanceTo(item.board.position)>8?1:0;
    item.rack.visible=false;
    kit.group.position.copy(item.board.position);kit.group.visible=true;
    plane.constant=-item.board.position.y;
    reset();frame(0);
    bar.replaceChildren(score,slide,leave);
  }
  function shoot(){
    if(!item||sent||turn===kit.discs.length)return;
    const d=kit.discs[turn];
    d.vel.subVectors(aimed,d.pos);
    // The selected point is the unobstructed stopping position, v²=2ad.
    d.vel.setLength(Math.sqrt(2*friction*d.vel.length()));
    sent=true;time=0;
    kit.aim.visible=false;
    slide.setAttribute('aria-disabled','true');
    if(reduced)move(3);
  }
  function move(dt){
    time+=dt;
    const {discs,cue}=kit;
    // Pull back, follow through just behind the puck, then withdraw the cue.
    const stroke=time-.18;
    cue.position.z=launch+(stroke<0?.19*Math.sin(Math.PI*time/.18):
      -.18*(1-Math.exp(-15*stroke))+13*Math.max(0,stroke-.13)**2);
    if(time<.18)return;
    cue.visible=time<.67;
    let remaining=Math.min(dt,time-.18);
    while(remaining>1e-6){
      const h=Math.min(.008,remaining);advance(discs,turn,h);remaining-=h;
    }
    let moving=false;
    for(let i=0;i<=turn;i++){
      const {pos,node,vel}=discs[i];
      node.position.set(pos.x,.048,pos.y);
      moving ||= vel.lengthSq()>1e-7;
    }
    if(!moving){cue.visible=false;turn++;prepare()}
  }
  function update(dt,input={}){
    if(!item)return;
    frame(dt);
    if(sent)move(dt);
    else if(input.strafe||input.forward)adjust((input.strafe||0)*dt*1.18,-(input.forward||0)*dt*1.75);
  }
  function adjust(dx,dz){
    if(!item||sent||turn>=kit.discs.length)return;
    aimed.set(clamp(aimed.x+dx,-1.14,1.14),clamp(aimed.y+dz,-3.03,.49));
    kit.point(aimed);
  }
  function tap(x,y){
    if(!item||sent||turn>=kit.discs.length||entry<1)return;
    ray.setFromCamera(point.set(2*x/innerWidth-1,1-2*y/innerHeight),camera);
    if(!ray.ray.intersectPlane(plane,p))return;
    p.sub(item.board.position);
    if(Math.abs(p.x)>1.5||Math.abs(p.z)>3.75)return;
    if(p.z<1){
      // Help a fingertip on a small display find the narrow apex.
      const z=clamp(p.z,-2.68,.49);
      const limit=(z/unit+512-item.court.tip)*item.court.half*unit/(item.court.base-item.court.tip);
      const x=Math.abs(p.x)<limit+.17?clamp(p.x,-limit*.95,limit*.95):clamp(p.x,-1.14,1.14);
      aimed.set(x,z);kit.point(aimed);
    }
    shoot();
  }
  function play(){
    if(!item)return;
    if(turn===kit.discs.length){match++;reset()}else shoot();
  }
  slide.onclick=play;
  function key(code){
    if(code==='Enter'||code==='Space'){play();return true}
    const step={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[code];
    if(step){adjust(...step);return true}
    return false;
  }
  function stop(){
    if(!item)return;
    item.rack.visible=true;item=null;kit.group.visible=false;
    camera.fov=oldFov;camera.updateProjectionMatrix();
    bar.replaceChildren();
  }
  return {start,update,tap,drag:(dx,dy)=>adjust(dx*3.4,dy*5.4),key,stop};
}
