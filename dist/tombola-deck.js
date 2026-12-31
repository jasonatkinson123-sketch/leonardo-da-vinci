import * as T from './vendor/three.module.js';
import {mix,ticket} from './diversions-logic.js';

const tau=Math.PI*2;
const {smoothstep,lerp}=T.MathUtils;
const names=['','','Ambo','Terno','Quaterna','Cinquina'];
const cream='#fff3d4',navy='#143747',ochre='#f6c25b',brick='#9a3725';
const col=n=>Math.min(8,Math.floor(n/10));

// The texture and the real counters use a common ruler of 1,200 px per metre.
// North is the far edge of the table. The old paper stays under the ticket.
const width=1296,height=756,unit=1200;
const cell=(row,n)=>({x:(col(n)-4)*136/unit,z:(row*146-38)/unit});
const call={x:511/unit,z:-260/unit};
function paper(w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return {ctx:canvas.getContext('2d'),map};
}
function text(g,s,x,y,size,color,font='Georgia'){
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+size+'px '+font;g.fillText(s,x,y);
}
function stamp(g,x,y,r,color){
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill();
}
function ticketFace(sheet,rows,turn,current,prize){
  const g=sheet.ctx;
  const rect=(x,y,w,h,fill)=>{g.fillStyle=fill;g.fillRect(x,y,w,h)};
  rect(0,0,width,height,navy);
  rect(8,8,width-16,height-16,ochre);
  rect(12,12,width-24,height-24,cream);
  rect(21,21,width-42,192,turn===15?brick:navy);
  // A tiny two-funnel liner on the letterhead.
  rect(72,117,193,14,cream);rect(94,93,137,16,cream);
  for(const x of [112,175]){
    rect(x,58,33,31,'#e56440');rect(x,53,33,9,ochre);
    for(const dx of [0,18,36])stamp(g,x+dx,101,4,navy);
  }
  g.fillStyle=cream;g.beginPath();g.moveTo(41,138);g.lineTo(286,138);
  g.lineTo(244,170);g.lineTo(73,170);g.fill();
  text(g,turn===15?'TOMBOLA!':prize||'TOMBOLA',605,99,91,cream);
  text(g,'L E O N A R D O   D A   V I N C I',605,171,26,ochre,'sans-serif');
  text(g,turn+' / 15',951,119,56,ochre,'sans-serif');
  stamp(g,1159,118,83,ochre);stamp(g,1159,118,77,brick);
  text(g,turn===15?'★':current,1159,119,86,cream,'sans-serif');
  rect(32,262,1232,448,brick);
  for(const [r,row] of rows.entries())for(let c=0;c<9;c++){
    const n=row.find(v=>col(v)===c),x=104+c*136,y=340+r*146;
    rect(x-66,y-71,132,142,n?(n===current?ochre:cream):'#efd8b1');
    if(!n){
      stamp(g,x,y,14,'#d9b78a');stamp(g,x,y,9,'#efd8b1');continue;
    }
    if(n===current){
      g.lineWidth=7;g.strokeStyle=brick;g.strokeRect(x-59,y-64,118,128);
    }
    text(g,n,x,y+4,82,n===current?'#70211b':navy,'sans-serif');
  }
  sheet.map.needsUpdate=true;
}
function counter(n){
  const {map,ctx}=paper(192,192);
  stamp(ctx,96,96,96,brick);stamp(ctx,96,96,88,ochre);stamp(ctx,96,96,82,brick);
  text(ctx,n,96,100,101,cream,'sans-serif');
  const token=new T.Group();
  token.name='Gettone '+n;
  const wood=new T.Mesh(new T.CylinderGeometry(.052,.053,.015,32),
    new T.MeshLambertMaterial({color:0xaa3826}));
  token.add(wood);
  const face=new T.Mesh(new T.CircleGeometry(.052,32),
    new T.MeshBasicMaterial({map,toneMapped:false}));
  face.rotation.x=-Math.PI/2;face.position.y=.008;
  token.add(face);
  return token;
}

export function createTombola({ship,camera,bar,finish,L,reduced}){
  const eye=new T.Vector3(),oldRotation=new T.Quaternion(),aim=new T.Vector3();
  const view=new T.Vector3(),hit=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0));
  const ray=new T.Raycaster();
  const sheet=paper(width,height);
  let table,chips,button,order,rows,turn,pending,markTime,highlight,prize,oldFov,elapsed;
  function release(obj){
    obj.removeFromParent();
    obj.traverse(mesh=>{
      if(mesh.isMesh){
        if(mesh.material.map!==sheet.map)mesh.material.map?.dispose();
        mesh.material.dispose();mesh.geometry.dispose();
      }
    });
  }
  function next(){
    pending=order[turn];
    ticketFace(sheet,rows,turn,pending,prize);
    if(turn===15){
      button.textContent=L('Tombola! Play again','Tombola! Ancora');
    }else{
      button.textContent=L('Cover ','Copri il ')+pending+' · '+turn+'/15';
      const dest=cell(rows.findIndex(r=>r.includes(pending)),pending);
      highlight.position.set(dest.x,.003,dest.z);
    }
    highlight.visible=turn<15;markTime=-1;
  }
  function deal(){
    if(chips)release(chips);
    chips=new T.Group();table.add(chips);
    rows=ticket();
    // Skip non-matches as in the quick draw. The ticket always has 15
    // distinct numbers, with five in each row and no need to race a clock.
    order=mix(rows.flat());
    turn=0;prize='';next();
  }
  function start(item){
    if(table)stop();
    const {x,y,z}=item;
    oldFov=camera.fov;eye.copy(camera.position);oldRotation.copy(camera.quaternion);
    table=new T.Group();table.name='Tombola a bordo';ship.root.add(table);
    table.position.set(x,y+.021,z+.024);
    plane.constant=-table.position.y;
    const card=new T.Mesh(new T.PlaneGeometry(width/unit,height/unit),
      new T.MeshBasicMaterial({map:sheet.map,toneMapped:false}));
    card.rotation.x=-Math.PI/2;table.add(card);
    const edge=new T.Mesh(new T.BoxGeometry(width/unit,.012,height/unit),
      new T.MeshLambertMaterial({color:0x865337}));
    edge.position.y=-.0065;table.add(edge);
    highlight=new T.Mesh(new T.RingGeometry(.052,.058,36),
      new T.MeshBasicMaterial({color:0xfffae1,toneMapped:false}));
    highlight.rotation.x=-Math.PI/2;table.add(highlight);
    button=document.createElement('button');
    const out=document.createElement('button');
    button.type=out.type='button';button.className='primary';
    button.setAttribute('aria-live','polite');
    button.onclick=mark;
    out.textContent=L('Leave table','Alzati');out.onclick=()=>finish();
    bar.replaceChildren(button,out);
    elapsed=0;deal();update(0);
  }
  function land(){
    const chip=chips.children[turn],n=pending;
    chip.position.set(chip.userData.x,.008,chip.userData.z);
    chip.rotation.set(0,0,0);chip.scale.setScalar(1);
    turn++;
    const row=rows.find(r=>r.includes(n));
    const count=row.filter(num=>order.indexOf(num)<turn).length;
    prize=names[count]?names[count].toUpperCase()+'!':'';
    next();
  }
  function mark(){
    if(!table||markTime>=0)return;
    if(turn===15){deal();return}
    const chip=counter(pending);
    const row=rows.findIndex(r=>r.includes(pending));
    chip.userData=cell(row,pending);
    chips.add(chip);
    markTime=0;highlight.visible=false;
    if(reduced)land();
    else moveChip(0);
  }
  function moveChip(dt){
    markTime+=dt;
    const t=Math.min(1,markTime/.52),u=smoothstep(t,0,1),lift=4*t*(1-t);
    const chip=chips.children[turn],dest=chip.userData;
    chip.position.set(lerp(call.x,dest.x,u),.008+.144*lift,lerp(call.z,dest.z,u));
    chip.rotation.set(lift*.39,lift*.52,0);
    chip.scale.setScalar(1.16-.16*t);
    if(t===1)land();
  }
  function update(dt){
    if(!table)return;
    elapsed+=dt;
    // Back away for portrait screens, with the eye kept below the ceiling.
    // Aim slightly nearer the player to leave room for the two buttons.
    const aspect=camera.aspect;
    const distance=Math.max(.75,Math.min(1.9,.142+1/aspect));
    const t=reduced?1:smoothstep(elapsed,0,.74);
    const fov=lerp(oldFov,Math.max(64,Math.atan(.594/((distance-.16)*aspect))*360/Math.PI),t);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    aim.copy(table.position);aim.z+=aspect>1.65?.123:.063;
    view.set(0,.911*distance,.412*distance).add(aim);
    camera.position.copy(view);
    camera.lookAt(aim);
    if(t<1){
      // Lean in from the actual seat or walking position. The room stays
      // visible around the ticket throughout the transition.
      camera.position.lerp(eye,1-t);
      camera.position.y+=.16*Math.sin(Math.PI*t);
      camera.quaternion.slerp(oldRotation,1-t);
    }
    highlight.scale.setScalar(reduced?1:1+.052*Math.sin(5*elapsed));
    if(markTime>=0)moveChip(dt);
    if(turn===15&&!reduced){
      chips.children.forEach((chip,i)=>{
        chip.position.y=.008+.019*Math.max(0,Math.sin(3.4*elapsed-i*.43))**6;
      });
    }
  }
  function tap(x,y){
    if(!table||markTime>=0||turn===15)return;
    camera.updateMatrixWorld();
    ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera);
    if(!ray.ray.intersectPlane(plane,hit))return;
    hit.sub(table.position);
    const dest=highlight.position;
    if((Math.abs(hit.x-dest.x)<.078&&Math.abs(hit.z-dest.z)<.082)||
       Math.hypot(hit.x-call.x,hit.z-call.z)<.094)mark();
  }
  function stop(){
    if(!table)return;
    release(table);sheet.map.dispose();
    table=chips=button=highlight=null;
    camera.position.copy(eye);camera.quaternion.copy(oldRotation);
    camera.fov=oldFov;camera.updateProjectionMatrix();
    bar.replaceChildren();
  }
  function key(code){
    if(code!=='Space'&&code!=='Enter')return false;
    mark();return true;
  }
  return {start,update,tap,key,stop};
}
