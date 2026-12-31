import * as T from './vendor/three.module.js';
import {makeFigure} from './figures.js';
import {kit} from './passenger-kit.js';
import {places,positionAt} from './passenger-places.js';

// A party travels together. A change of density never splits up a family
// or leaves one dancer turning around an absent partner.
const extra=new Set(['watch','port','cocktail-service','capri-1','capri-4','waltz-2','waltz-3',
  'lido-service','portofino','stern-watcher','cabin-barman','rounds','arrival']);
const skins=[0xe5a679,0xcc8259,0xf0b28e,0xd4926e,0x985435,0x6f402e,0xc88961,0xefa77d,0xe6b096];
const hair=[0x31231c,0x211e20,0x824529,0x4b3022,0x1c1919,0xa55a30,0xe6b366,0x632e21];
const cotton=[0x276f83,0xf2d9ab,0xab412f,0x7cbfba,0xffae4d,0x366497,0xe8ebdc,0xd18a5b];
const frocks=[0x15635e,0xb6373a,0x439aae,0xe2963b,0xac4859,0x705a8f,0xe46c50,0x388979,0xfbdf9e];
const accents=[0x9f3034,0xf4c653,0x0c465b,0xfad99d,0xfbf1d2,0x1a826c];
const wool=[0x213047,0x705449,0x304c53,0x454254,0x836448,0x344053];
const ink=0x192239,cream=0xfff3d8;
function dress(rec,id,room,evening){
  const {female:f,child,senior,role,id:key}=rec;
  const n=id*13+5,staff=role!=='passenger',dance=rec.action==='waltz';
  const formal=evening||dance||role==='musician';
  const bathing=rec.action==='recline'||key==='lido-child';
  const smart=formal||['firstbar','dining','foyer'].includes(room)||key==='morning-walk-a';
  const outfit=staff&&role!=='musician'?'uniform':bathing?'swim':child?'casual':
    f?formal?'gown':'dress':smart?'suit':'casual';
  let cloth=f?frocks[n%9]:smart?wool[n%6]:cotton[n%8],bottoms=n%2?0xefe3c4:ink,accent=accents[n%6];
  let hat='none',glasses='none',prop=rec.prop;
  if(staff){
    cloth=role==='musician'?(f?0x864567:ink):key==='welcome'?0x173f62:cream;
    bottoms=ink;accent=role==='waiter'?0x932d30:0xc68d44;
    if(role==='officer')hat='officer';
    if(role==='bartender')prop='shaker';
    if(room==='cabins'||key==='lido-service')prop='towel';
  }else if(dance){
    const i=Number(rec.pair.at(-1))-1;
    cloth=f?[0xe2584c,0x43a799,0xe5ad47][i]:i===1?cream:0x1c2435;
    bottoms=ink;accent=f?cream:0x792639;
  }else if(bathing){
    hat=f?'scarf':child?'none':'straw';glasses=child?'none':'sun';
    cloth=key==='lido-sun'?0x116979:0xb64432;accent=cream;
    if(child)prop='ball';
  }else if(key==='window-reader'){
    glasses='reading';cloth=0xc5533d;accent=cream;
  }else if(room==='dining'){
    bottoms=ink;
    prop=['cup','menu','glass',null,'cup',null,'newspaper','glass'][key.charCodeAt(6)-97];
    if(evening&&prop==='newspaper')prop='menu';
    if(senior)glasses='reading';
  }else if(key==='morning-walk-a'){hat='fedora';cloth=0xba926e;bottoms=0x594a41}
  else if(key==='morning-walk-b'){hat='straw';cloth=0x40727d;accent=0xeac275}
  else if(key==='lido-mother'||key==='lido-friend'){hat=key==='lido-mother'?'straw':'scarf';glasses='sun'}
  else if(rec.pair==='arrival'&&!child)hat=f?'scarf':'fedora';
  if(key==='welcome'){prop=null;accent=0xf4ca63}
  const height=child?1.19+id%3*.065:(f?1.65:1.77)+(n%7-3)*.018-(senior?.034:0);
  return {...rec,id,room,key,prop,cloth,bottoms,accent,hat,glasses,outfit,height,
    skin:skins[(n+Math.floor(id/3))%skins.length],hair:senior?(id%2?0xc5b9ab:0x776f66):hair[(id*3)%8]};
}
export function shipHour(hour,phase){
  if(hour!=null)return hour;
  // Inverse of the original afternoon-to-midnight lighting ramp.
  const h=[12,14,16,18,19,20,21,22.5,24],p=[.015,.085,.245,.452,.545,.634,.782,.934,1];
  for(let i=1;i<h.length;i++)if(phase<=p[i])return h[i-1]+(h[i]-h[i-1])*Math.max(0,(phase-p[i-1])/(p[i]-p[i-1]));
  return 24;
}
export function onDuty(room,rec,h,density){
  const k=rec.pair||rec.id;
  if(!density||density===1&&extra.has(k))return false;
  switch(room){
    case 'promenade':return k==='welcome'||k==='watch'||(h>=6&&h<(k==='morning-walk'?20:22));
    case 'pool':case 'touristpool':case 'cabinpool':return h>=8&&h<(k==='lido-rail'?19.5:18);
    case 'dining':return (h>=6.5&&h<10)||(h>=11.75&&h<15.1)||(h>=18.5&&h<21.75)||k==='capri-service'&&h>=6&&h<22;
    case 'ballroom':return h>=20.75&&h<23.95||h>=16&&h<17.5&&rec.id==='pianist';
    case 'firstbar':case 'cabinbar':return h>=((rec.role==='bartender')?9:15.5)&&h<23.95;
    case 'stars':return h>=20||h<5.5;
    case 'foyer':return k==='purser'||(h>=7&&h<(k==='arrival'?16:21));
    default:return h>=6&&h<21;
  }
}
function contactShadow(){
  const c=document.createElement('canvas');c.width=c.height=64;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,31);
  g.addColorStop(0,'rgba(25,13,10,.52)');g.addColorStop(.5,'rgba(30,18,15,.27)');g.addColorStop(1,'rgba(30,18,15,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  const shade=new T.Mesh(new T.PlaneGeometry(.95,.74),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
  shade.rotation.x=-Math.PI/2;shade.position.y=.049;return shade;
}
const storage='leonardo-company-v1';
export function createCompany(scene,camera,ship){
  let level=1,anchor=0;
  try{const n=localStorage.getItem(storage);if(['0','1','2'].includes(n))level=+n}catch{}
  const group=new T.Group();group.name='Vita a bordo';scene.add(group);
  const cast=[],shadow=contactShadow(),seen=[];
  const frustum=new T.Frustum(),clip=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1.26);
  for(const [room,members] of Object.entries(places)){
    for(const rec of members)cast.push({rec,room,index:cast.length+1,racks:[],current:null});
  }
  function make(entry,suit){
    const p=dress(entry.rec,entry.index,entry.room,!!suit);
    const rig=makeFigure(p),equip=kit(rig,p);
    rig.root.name=p.key;
    if(p.action!=='recline')rig.root.add(shadow.clone());
    group.add(rig.root);
    return entry.racks[suit]={rig,equip,p};
  }
  // Keep opaque rendering except in narrow approach/exit bands. Mutating
  // shared cloth or skin materials would fade the entire company together.
  function soften(person,alpha){
    if(alpha>=.999){
      if(person.fading){for(const a of person.parts)a.mesh.material=a.solid;person.fading=false}
      return;
    }
    if(!person.parts){
      const blends=new Map();person.parts=[];
      person.rig.root.traverse(mesh=>{
        if(!mesh.isMesh)return;
        const solid=mesh.material;
        if(!blends.has(solid)){
          const fade=solid.clone();
          fade.transparent=true;fade.forceSinglePass=true;blends.set(solid,fade);
        }
        person.parts.push({mesh,solid,fade:blends.get(solid)});
      });
    }
    person.fading=true;
    for(const a of person.parts){a.fade.opacity=alpha*a.solid.opacity;a.mesh.material=a.fade}
  }
  function update(elapsed,h,low,strolling=false){
    group.visible=!!level;
    for(const e of seen)e.current.rig.root.visible=false;
    seen.length=0;
    if(!level)return;
    const time=Math.max(0,elapsed-anchor),cam=camera.position;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const e of cast){
      const {room,rec}=e;
      const rise=Math.abs(cam.y-rec.y-1.4);
      if(rise>2.86||!onDuty(room,rec,h,level))continue;
      const pos=positionAt(rec,time),dx=cam.x-pos.x,dz=cam.z-pos.z,d=Math.hypot(dx,dz);
      const near=strolling?1.18:.65,far=low?26:34;
      if(d<near||d>far)continue;
      sphere.center.set(pos.x,pos.y+.95,pos.z);
      if(!frustum.intersectsSphere(sphere))continue;
      const suit=+(room==='dining'&&h>=18.5);
      const {p,rig:r,equip}=e.current=e.racks[suit]||make(e,suit);
      const ease=T.MathUtils.smoothstep;
      const opacity=ease(d,near,near+.55)*ease(far-d,0,4)*ease(2.86-rise,0,1);
      soften(e.current,opacity);
      r.root.visible=true;r.root.position.set(pos.x,pos.y,pos.z);r.root.rotation.y=pos.yaw;
      const a=rec.action==='walk'&&!pos.walking?'stand':rec.action;
      const phase=a==='waltz'?rec.phase+(rec.leader?0:Math.PI):e.index*2.31;
      r.pose(a,time,phase,rec.speed||.94);
      const angle=Math.atan2(dx,dz)-pos.yaw,front=Math.cos(angle);
      const notice=(a==='stand'||a==='talk'||a==='walk')&&d<6&&front>.24?
        T.MathUtils.smoothstep(6-d,0,2.7)*T.MathUtils.smoothstep(front,.24,.63):0;
      r.head.rotation.y=T.MathUtils.lerp(r.head.rotation.y,.72*Math.sin(angle),notice);
      if(room==='stars')r.head.rotation.x-=.31;
      const friendly=rec.prop==='wave'||p.child||rec.role==='officer';
      const wave=friendly?notice*T.MathUtils.smoothstep(Math.cos(.81*time),.32,.93):0;
      equip(time,wave);
      if(rec.prop==='wave')r.head.rotation.x+=.08*notice*Math.sin(2.1*time);
      seen.push(e);
    }
  }
  // A forgiving touch target around the visible body. Railings and chair
  // backs are low enough to talk across. Bulkheads and doors block a tap.
  const ray=new T.Raycaster(),box=new T.Box3(),point=new T.Vector3();
  function pick(x,y,keyboard=false){
    if(!level)return;
    ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
    let best=Infinity,result;
    for(const {current:{p,rig}} of seen){
      const pos=rig.root.position,d=pos.distanceTo(camera.position);
      if(d>8)continue;
      const height=p.action==='recline'?1.02:p.action==='seated'?p.seat+.89:p.height;
      const radius=.29+Math.min(.15,d*18/innerHeight)+(keyboard?.36:0);
      box.min.set(pos.x-radius,pos.y+.14,pos.z-radius);
      box.max.set(pos.x+radius,pos.y+height+.09,pos.z+radius);
      if(!ray.ray.intersectBox(box,point))continue;
      const distance=point.distanceTo(camera.position);
      if(distance>=best)continue;
      if(ship.colliders.some(b=>{
        if(b.y2<pos.y+1.38||b.y1>pos.y+1.62)return false;
        box.min.set(b.x1,b.y1,b.z1);box.max.set(b.x2,b.y2,b.z2);
        return ray.ray.intersectBox(box,point)&&point.distanceTo(camera.position)<distance-.06;
      }))continue;
      best=distance;result=p;
    }
    return result;
  }
  function occupied(x,y,z){
    return !!level&&seen.some(e=>{
      const r=e.current.rig.root.position;
      return Math.abs(r.y-y)<.5&&Math.hypot(x-r.x,z-r.z)<.68;
    });
  }
  function companions(){
    return seen.map(({current:{p,rig}})=>{
      const {x,y,z}=rig.root.position;
      return {kind:'greetings',person:p,x,y:y+(p.seat?p.seat+.58:p.height*.78),z};
    });
  }
  return {update,pick,occupied,companions,reset(t){anchor=t},get density(){return level},
    set density(n){if([0,1,2].includes(n)){level=n;try{localStorage.setItem(storage,String(n))}catch{}}}};
}

