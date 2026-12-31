import * as T from './vendor/three.module.js';
import {views as indoor} from './views.js';
import {phaseAt} from './ocean-clock.js';
const angles={dolphins:45,gulls:36,ships:34,harbor:42,liberty:30,skyline:36,helm:58};
const extras={
  theater:[[0,13.31,-64],[0,13.4,-72]],
  ballroom:[[7.34,12.87,-43],[0,12.96,-49]],
  veranda:[[10.48,12.87,-37],[15,12.54,-40.5]]
};
const clamp=T.MathUtils.clamp;
export function createStage(scene,camera,ocean,render){
  const startFov=camera.fov;
  const stage=new T.Group();stage.visible=false;scene.add(stage);
  const candle=new T.Group();stage.add(candle);
  function piece(geometry,material,y){
    const m=new T.Mesh(geometry,material);m.position.y=y;candle.add(m);return m
  }
  const brass=new T.MeshStandardMaterial({color:0xbf863d,roughness:.33,metalness:.25});
  piece(new T.CylinderGeometry(.056,.078,.023,14),brass,.012);
  piece(new T.CylinderGeometry(.017,.033,.119,12),brass,.08);
  piece(new T.CylinderGeometry(.036,.027,.034,14),brass,.14);
  piece(new T.CylinderGeometry(.017,.019,.23,12),new T.MeshStandardMaterial({color:0xffebbd}),.259);
  const flame=piece(new T.SphereGeometry(.012,10,8),new T.MeshBasicMaterial({color:0xffdf89,toneMapped:false}),.4);
  flame.scale.y=2.15;
  candle.position.set(5.55,8.854,-6.85);
  // A fixed number of lights avoids shader recompilation between activity cards.
  const light=new T.PointLight(0xffb76d,0,3,1.35);
  scene.add(light);
  const p={key:'wake',hour:6,weather:'clear',arrival:null,zoom:false,angle:0,tilt:0,docked:false,lit:true};
  function show(key,h=p.hour,docked=false){
    Object.assign(p,{key,hour:h,angle:0,tilt:0,zoom:false,docked});render();
  }
  function aim(){
    const ext=ocean.views[p.key],fallback=extras[p.key]||indoor[p.key]||indoor.wake;
    const eye=ext?.eye||fallback[0],target=ext?.aim||fallback[1];
    const portrait=camera.aspect<1;
    const fov=((angles[p.key]||62)+(portrait?(ext?10:13):0))*(p.zoom?.58:1);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    const x=target[0]-eye[0],y=target[1]-eye[1],z=target[2]-eye[2];
    const off=(p.docked&&innerWidth>=1020&&camera.aspect>=1.15)?-Math.atan(Math.min(660,innerWidth*.46)/innerHeight*Math.tan(fov*Math.PI/360)):0;
    camera.position.set(...eye);
    camera.rotation.set(clamp(Math.atan2(y,Math.hypot(x,z))+p.tilt,-1.42,1.42),Math.atan2(-x,-z)+off+p.angle,0,'YXZ');
  }
  function before(now){
    const dinner=p.key==='dining'&&p.hour>=18,cabin=p.key==='cabin'&&p.lit;
    stage.visible=candle.visible=dinner;
    if(dinner){
      light.position.set(5.55,9.29,-6.85);light.intensity=.5+.05*Math.sin(now*6);
      flame.scale.y=2.2+.23*Math.sin(11*now)+.12*Math.sin(8*now);
    }else if(cabin){
      light.position.set(6.97,5.87,-56.61);light.intensity=1.46;
    }else light.intensity=0;
    aim();
    return {clock:p.hour,weather:p.weather,focus:p.key,arrival:p.arrival,phase:phaseAt(p.hour)}
  }
  function off(){
    stage.visible=false;light.intensity=0;p.arrival=null;
    camera.fov=startFov;camera.updateProjectionMatrix();
  }
  return {p,show,before,aim,off,drag(x,y){p.angle-=x*(p.zoom?.54:1);p.tilt=clamp(p.tilt-y*(p.zoom?.54:1),-1.13,1.13);render()}};
}

