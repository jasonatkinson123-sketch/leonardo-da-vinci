import * as T from './vendor/three.module.js';

const mix=T.MathUtils.lerp, clamp=T.MathUtils.clamp;
const ease=t=>t*t*(3-2*t);
const deckNames=[['Upper','Superiore'],['Foyer','Vestiboli'],['Promenade','Passeggiata'],['Boat','Lance'],['Lido','Lido'],['Sun','Sole'],['Belvedere','Belvedere']];

function carInterior(root){
  const car=new T.Group();car.name='Ascensore';root.add(car);
  const cube=new T.BoxGeometry(1,1,1);
  const material=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const gold=material(0xe0b764),brass=material(0xab783c),wood=material(0x6d3524),mahogany=material(0x482424);
  const ivory=material(0xffebba),blue=material(0x133c41);
  function rect(mat,x,y,z,w,h,d,parent=car){
    const a=new T.Mesh(cube,mat);
    a.position.set(x,y,z);a.scale.set(w,h,d);
    a.layers.enable(1);parent.add(a);return a;
  }
  rect(wood,0,1.31,1.434,1.8,2.62,.024);
  rect(mahogany,0,2.56,.73,1.8,.04,1.44);
  rect(brass,0,2.53,.73,1.25,.04,.92);
  rect(ivory,0,2.501,.73,1.18,.03,.84);
  rect(blue,0,.072,.73,1.8,.038,1.42);
  for(const side of [-1,1]){
    rect(wood,.866*side,1.3,.73,.08,2.52,1.42);
    for(const z of [.18,.39,.6,.81,1.02,1.23,1.4])rect(mahogany,.823*side,1.3,z,.015,2.46,.015);
    for(const y of [.26,1.02,2.31]){
      rect(brass,.813*side,y,.75,.028,.058,1.4);
      rect(gold,.796*side,y+.016,.75,.014,.016,1.4);
    }
    for(const y of [.35,1.6,2.17]){
      rect(mahogany,side*.814,y,.74,.019,.018,1.32);
    }
    rect(mahogany,.713*side,1.28,.117,.188,2.46,.036);
    rect(brass,.629*side,1.28,.139,.019,2.42,.023);
    rect(gold,.612*side,.095,.73,.018,.005,1.38);
  }
  // Inside doors travel with the car. Their narrow brass mouldings serve
  // as fixed points of reference during the ride.
  const gates=[];
  for(const s of [-1,1])for(let j=0;j<2;j++){
    const part=new T.Group();part.position.z=.117-j*.035;car.add(part);
    rect(mahogany,0,1.29,0,.323,2.49,.02,part);
    rect(gold,0,1.31,.014,.297,2.25,.013,part);
    rect(wood,0,1.31,.024,.281,2.23,.009,part);
    rect(brass,0,1.32,.031,.019,1.85,.008,part);
    gates.push([s,j,part]);
  }
  const paper=document.createElement('canvas');
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;
  const panel=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,toneMapped:false}));
  panel.rotation.y=Math.PI;panel.position.set(0,1.47,1.364);panel.layers.enable(1);car.add(panel);
  const frame=rect(gold,0,1.47,1.4,1,.99,.06);
  const needle=new T.Group();car.add(needle);
  rect(gold,0,.061,0,.009,.124,.012,needle);
  rect(ivory,0,0,0,.029,.029,.015,needle);
  function layout(w,h){
    panel.scale.set(w,h,1);frame.scale.set(w+.047,h+.047,.06);
    needle.position.set(0,1.47+h/2-.228,1.342);
  }
  car.visible=false;
  return {car,panel,paper,map,needle,layout,
    slide(v){for(const [s,j,part] of gates)part.position.x=s*(.16+j*.319+v*(.628-j*.315))}};
}

export function createLift({ship,player,camera,finish,bar,L,reduced}){
  const car=carInterior(ship.root);
  const floorButtons=document.getElementById('liftButtons');
  const status=document.createElement('span');status.setAttribute('role','status');
  const leave=document.createElement('button');leave.type='button';
  const stops=ship.objects.filter(o=>o.kind==='lift');
  const initial=new T.Vector3(),projected=new T.Vector3();
  const ray=new T.Raycaster(),aim=new T.Vector2();
  let projectedAspect=null,source,goal,phase='',time,ride,buttons=[],width,height,cols,rows,faceFov,originalFov,originalMask,initialYaw,initialPitch,narrow,shown=-1;
  const name=i=>L(...deckNames[i]);
  const indicator=i=>L('Deck ','Ponte ')+(i+1)+' · '+name(i);
  const message=s=>{if(s!==status.textContent)status.textContent=s};
  const pose=(yaw,pitch,fov)=>{
    camera.rotation.set(pitch,yaw,0,'YXZ');
    if(Math.abs(camera.fov-fov)>.001){camera.fov=fov;camera.updateProjectionMatrix()}
  };
  function sign(current){
    const q=car.paper.getContext('2d'),w=car.paper.width,h=car.paper.height;
    q.fillStyle='#11363c';q.fillRect(0,0,w,h);
    q.strokeStyle='#b89753';q.lineWidth=4;q.strokeRect(13,13,w-26,h-26);
    q.textAlign='center';q.textBaseline='middle';
    const total=source.levels.length;
    for(let i=0;i<total;i++){
      const a=-1.12+2.24*i/(total-1);
      q.fillStyle=i===current?'#fff7cc':'#b9ac82';
      q.font='bold 42px Georgia';q.fillText(i+1,w/2+177*Math.sin(a),228-177*Math.cos(a));
    }
    for(const [text,side] of [['ITALIA',-1],['NAVIGAZIONE',1]]){
      q.fillStyle='#e5cc94';q.font='600 31px Georgia';q.fillText(text,w/2+side*(w/4+90),173,w/2-270);
    }
    const hint=goal?indicator(current):L('Choose your deck','Scegli il ponte');
    q.font='bold 53px Georgia';q.fillStyle='#ffe8b3';q.fillText(hint,w/2,301,w-70);
    buttons.forEach(({x,y,bw,bh,index:i})=>{
      const hot=i===current,selected=i===goal?.index;
      const g=q.createLinearGradient(0,y,0,y+bh);
      g.addColorStop(0,hot?'#fff9bc':'#ffefcf');g.addColorStop(1,hot?'#edb54e':'#d7b882');
      q.fillStyle='#072226';q.fillRect(x,y+8,bw,bh);
      q.fillStyle=g;q.fillRect(x,y,bw,bh);
      q.strokeStyle='#946438';q.lineWidth=3;q.strokeRect(x+6,y+6,bw-12,bh-12);
      const r=Math.min(55,bh*.34);
      q.beginPath();q.arc(x+bh*.48,y+bh/2,r,0,2*Math.PI);
      q.fillStyle=selected?'#aa3f24':'#153e43';q.fill();q.stroke();
      q.fillStyle='#fff4c8';q.font='bold '+Math.floor(r*1.44)+'px Georgia';
      q.fillText(i+1,x+bh*.48,y+bh*.51);
      q.fillStyle='#12363b';q.font='bold '+Math.round(Math.min(64,bh*.445))+'px Georgia';
      q.fillText(name(i),x+bw/2+bh*.4,y+bh*.52,bw-bh-23);
    });
    car.map.needsUpdate=true;
  }
  const columns=()=>camera.aspect<.89?1:innerHeight<=465&&camera.aspect>=1.38?3:2;
  function buildPanel(){
    narrow=camera.aspect<.89;
    cols=columns();rows=Math.ceil(source.levels.length/cols);
    width=narrow?.89:1.45;
    height=narrow?.39+.19*rows:.415+(cols===3?.228:.202)*rows;
    car.layout(width,height);
    const w=car.paper.width=Math.round(width*1000),h=car.paper.height=Math.round(height*1000);
    buttons=[];floorButtons.replaceChildren();
    const slot=(w-64)/cols,line=(h-392)/rows;
    for(let i=source.levels.length-1;i>=0;i--){
      const k=source.levels.length-i-1;
      const b=document.createElement('button');b.type='button';
      b.setAttribute('aria-label',indicator(i));b.dataset.deck=source.levels[i];
      if(i===source.index)b.setAttribute('aria-current','location');
      b.onclick=()=>select(i);floorButtons.append(b);
      buttons.push({b,index:i,x:42+k%cols*slot,y:356+Math.floor(k/cols)*line,bw:slot-20,bh:line-21});
    }
    sign(shown<0?source.index:shown);
  }
  function fitPanel(){
    if(cols!==columns())buildPanel();
    const margin=Math.min(.24,Math.max(72,bar.offsetHeight+21)/innerHeight);
    const span=Math.max(width*1.16/camera.aspect,height/(1-margin-.075));
    faceFov=2*Math.atan(span/(2*(1.364-.407)))*180/Math.PI;
    return 1.47-span*(margin-.075)/2;
  }
  function project(){
    camera.updateMatrixWorld();car.panel.updateWorldMatrix(true,false);
    const w=car.paper.width,h=car.paper.height;
    const point=(x,y)=>projected.set(x/w-.5,.5-y/h,0).applyMatrix4(car.panel.matrixWorld).project(camera);
    for(const {b,x,y,bw,bh} of buttons){
      let pt=point(x-5,y-9);
      const left=(1+pt.x)*50,top=(1-pt.y)*50;
      pt=point(x+bw+5,y+bh+9);
      b.style.cssText='left:'+left+'%;top:'+top+'%;width:'+((pt.x+1)*50-left)+'%;height:'+((1-pt.y)*50-top)+'%';
    }
  }
  function start(item){
    projectedAspect=null;source=item;goal=null;time=0;shown=-1;phase='board';
    originalFov=camera.fov;originalMask=camera.layers.mask;
    initial.copy(camera.position);initialYaw=camera.rotation.y;initialPitch=camera.rotation.x;
    car.car.visible=true;car.car.position.set(item.x,item.floor,item.z);car.slide(0);
    buildPanel();
    bar.replaceChildren(status,leave);leave.textContent=L('Step out','Esci');
    leave.onclick=()=>goal?arrive():finish();
    message(L('Stepping in','Entriamo')+' · '+name(item.index));
    update(0);
  }
  function select(index){
    if(phase!=='choose'||!Number.isInteger(index)||index<0||index>=source.levels.length)return;
    goal=stops.find(o=>o.bank===source.bank&&o.x===source.x&&o.index===index);
    floorButtons.hidden=true;time=0;phase='ride';
    ride=reduced?.38:Math.abs(goal.index-source.index)*.53+1.44;
    if(index===source.index)ride=reduced?.12:1.1;
    leave.textContent=L('Skip ride','Salta la corsa');
    message((index>source.index?'▲ ':index<source.index?'▼ ':'')+indicator(index));
    sign(source.index);
    document.getElementById('world').focus({preventScroll:true});
  }
  function arrive(){
    finish({x:goal.x,y:goal.floor,z:goal.z-1.05,yaw:0,pitch:-.065,caption:indicator(goal.index)});
  }
  function update(dt){
    time+=dt;
    const eye=fitPanel();
    if(phase==='board'||phase==='choose'){
      const t=phase==='choose'?1:Math.min(1,time/(reduced?.15:2.32));
      const approach=ease(clamp(t/.31,0,1)),enter=ease(clamp((t-.4)/.5,0,1));
      camera.position.set(mix(initial.x,source.x,approach),mix(initial.y,source.floor+1.64,approach),mix(initial.z,source.z-1.12,approach));
      camera.position.y=mix(camera.position.y,source.floor+eye,enter);
      camera.position.z=mix(camera.position.z,source.z+.407,enter);
      const yaw=Math.PI+Math.atan2(Math.sin(initialYaw-Math.PI),Math.cos(initialYaw-Math.PI))*(1-approach);
      pose(yaw,initialPitch*(1-approach),mix(originalFov,faceFov,enter));
      const gap=ease(clamp((t-.15)*3.5,0,1))-ease(clamp((t-.79)/.21,0,1));
      source.slide(gap);car.slide(gap);
      if(t===1){
        if(phase==='board'){
          phase='choose';message(indicator(source.index));floorButtons.hidden=false;camera.layers.set(1);
        }
        const size=[innerWidth,innerHeight,faceFov,eye].join('/');
        if(size!==projectedAspect){project();projectedAspect=size}
      }
    }else if(phase==='ride'){
      // With both sets of doors shut only the moving cabin is visible.
      // Exclude the fixed slabs while traversing their elevations.
      camera.layers.set(1);
      const t=clamp(time/ride,0,1),travel=ease(t);
      const level=mix(source.index,goal.index,travel);
      const floor=mix(source.floor,goal.floor,travel);
      car.car.position.y=floor;camera.position.set(goal.x,floor+eye,goal.z+.407);
      pose(Math.PI,0,faceFov);
      if(shown!==Math.round(level)){shown=Math.round(level);sign(shown)}
      if(t===1){phase='depart';time=0;camera.layers.mask=originalMask}
    }else{
      const t=clamp(time/(reduced?.18:2.62),0,1);
      const turn=ease(clamp(t/.52,0,1)),out=ease(clamp((t-.63)/.37,0,1));
      const gap=ease(clamp((t-.42)/.27,0,1));
      camera.position.set(goal.x,goal.floor+mix(eye,1.68,turn),goal.z+mix(.407,.96,turn)-2.01*out);
      pose(Math.PI*(1-turn),-.065*turn,mix(faceFov,originalFov,turn));
      goal.slide(gap);car.slide(gap);
      if(t===1){arrive();return}
    }
    const here=(car.car.position.y-source.floor)/3.6+source.index;
    car.needle.rotation.z=-1.12+here*2.24/(source.levels.length-1);
  }
  function stop(){
    source.slide(0);goal?.slide(0);car.car.visible=false;
    floorButtons.hidden=true;floorButtons.replaceChildren();buttons=[];
    camera.layers.mask=originalMask;camera.fov=originalFov;camera.updateProjectionMatrix();
    phase='';
  }
  function tap(x,y){
    if(phase!=='choose')return;
    aim.set(2*x/innerWidth-1,1-2*y/innerHeight);ray.setFromCamera(aim,camera);
    const uv=ray.intersectObject(car.panel)[0]?.uv;if(!uv)return;
    const px=uv.x*car.paper.width,py=(1-uv.y)*car.paper.height;
    const found=buttons.find(b=>px>=b.x&&px<=b.x+b.bw&&py>=b.y&&py<=b.y+b.bh);
    if(found)select(found.index);
  }
  return {start,update,stop,tap,key(code){if(/^(Digit|Numpad)[1-7]$/.test(code))select(Number(code.slice(-1))-1)}};
}
