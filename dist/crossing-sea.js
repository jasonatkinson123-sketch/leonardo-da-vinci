import * as T from './vendor/three.module.js';
import {seeded} from './crossing-forms.js';
import {marineLife,seaTraffic} from './crossing-life.js?v=vita1';
import {createHarbor} from './crossing-harbor.js?v=vita1';
import {momentsAtSea} from './crossing-moments.js';

const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
const mist=new T.Color(0x96aab0),storm=new T.Color(0x3f5262),dusk=new T.Color(0xf9d3a7);

// Each pair of vertices is one drop. The rain field is fixed to the vessel,
// excluding the enclosed decks; looking out from a window still shows the rain.
function shower(root){
  const geo=new T.BufferGeometry(),rnd=seeded(5842),count=6900;
  const points=new Float32Array(count*6),tip=new Float32Array(count*2);
  for(let i=0;i<count;i++){
    const p=[rnd()*72,rnd()*58,rnd()*72];
    points.set(p,i*6);points.set(p,i*6+3);tip[i*2+1]=1;
  }
  geo.setAttribute('position',new T.BufferAttribute(points,3));
  geo.setAttribute('tip',new T.BufferAttribute(tip,1));
  const mat=new T.ShaderMaterial({
    depthWrite:false,transparent:true,toneMapped:false,
    uniforms:{time:{value:0},intensity:{value:0},night:{value:0}},
    vertexShader:`
      uniform float time,intensity;
      attribute float tip;
      varying float alpha;
      void main(){
        float speed=12.+fract(position.x*13.45)*5.;
        vec3 p=position+vec3(-1.85,-speed,4.7)*time;
        p.xz=mod(p.xz-cameraPosition.xz+36.,72.)-36.+cameraPosition.xz;
        p.y=mod(p.y,58.)-.62;
        float roof=0.;
        if(abs(p.x)<13.3&&abs(p.z)<114.)roof=11.66;
        if(abs(p.x)<12.8&&p.z> -76.&&p.z<99.)roof=15.31;
        if(abs(p.x)<12.4&&p.z> -72.&&p.z<75.)roof=18.92;
        if(abs(p.x)<10.3&&p.z> -72.&&p.z<39.)roof=22.55;
        if(abs(p.x)<9.1&&p.z> -69.&&p.z<34.)roof=26.1;
        float dist=length(p-cameraPosition);
        alpha=intensity*smoothstep(roof,roof+.7,p.y)*smoothstep(.65,3.,dist)*(1.-smoothstep(21.,36.,dist));
        alpha*=mix(.46,.04,tip);
        p+=tip*vec3(.052,speed*.025,-.15);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying float alpha;
      uniform float night;
      void main(){
        gl_FragColor=vec4(mix(vec3(.73,.86,.96),vec3(.18,.28,.41),night),alpha);
        #include <colorspace_fragment>
      }`
  });
  const rain=new T.LineSegments(geo,mat);rain.frustumCulled=false;rain.name='Wind-blown rain';rain.visible=false;
  root.add(rain);
  return (t,intensity,level,low)=>{
    rain.visible=intensity>.006;
    if(!rain.visible)return;
    geo.setDrawRange(0,low?count:count*2);
    mat.uniforms.time.value=t;mat.uniforms.intensity.value=intensity;mat.uniforms.night.value=level;
  };
}
function weatherAt(t,mode){
  if(mode==='rain')return [1,0];
  if(mode==='clearing')return [0,1];
  if(mode!=='auto')return [0,0];
  // Long clear spells make room for a shower, then a break in the cloud.
  const a=t%410;
  return [ease(151,186,a)*(1-ease(217,246,a)),ease(216,251,a)*(1-ease(288,353,a))];
}

export function createCrossingSea(scene){
  const root=new T.Group();root.name='Crossing • Atlantic and New York';scene.add(root);
  const life=marineLife(root),traffic=seaTraffic(root),rain=shower(root),moments=momentsAtSea(root);
  const uniforms=scene.getObjectByName('Atlantic sky')?.material.uniforms;
  const sun=scene.getObjectByName('Afternoon sunlight'),moon=scene.getObjectByName('Moonlight');
  const stars=scene.getObjectByName('Stars over the Atlantic'),fill=scene.getObjectByName('Sea and sky fill');
  const views={
    sunset:{eye:[0,24.15,-73],aim:[15.65,27.8,-172]},
    moon:{eye:[-3.4,24.15,-73],aim:[-44.8,44.6,-148.7]},
    sunrise:{eye:[0,13.28,111],aim:[38.27,16.68,203.39]},
    dolphins:{eye:[10.68,13.59,-94],aim:[21,.4,-100]},
    gulls:{eye:[0,28.23,31.05],aim:[0,29.55,45]},
    ships:{eye:[-12.88,16.93,-15],aim:[-350,12,-23]},
    harbor:{eye:[0,24.15,-73],aim:[-112,38,-1460]},
    liberty:{eye:[-10.7,24,-72],aim:[-209,47,-224]},
    skyline:{eye:[2.5,24.1,-73],aim:[124,92,-915]}
  };
  let port,downpour=0,breaks=0,lastWeather=null;
  // Call directly after environment.update. Its pristine palette and light
  // intensities are used as the starting point every frame.
  function update({dt=.016,elapsed=0,phase=0,camera,low=false,weather='clear',arrival=null,clock=null,focus=null}={}){
    const approaching=Number.isFinite(arrival);
    const night=uniforms?.uNight.value??ease(.56,.91,phase);
    let cityZ=-2000;
    if(approaching){
      if(!port)port=createHarbor(root);
      cityZ=port.update(arrival,elapsed,views,low,night);
    }
    if(port)port.group.visible=approaching;
    const [wet,after]=weatherAt(elapsed,weather);
    const blend=lastWeather===null||dt<=0?1:1-Math.exp(-Math.min(.3,dt)*3.25);
    downpour+=(wet-downpour)*blend;breaks+=(after-breaks)*blend;
    if(Math.abs(wet-downpour)<.001)downpour=wet;
    if(Math.abs(after-breaks)<.001)breaks=after;
    lastWeather=weather;
    rain(elapsed,downpour,night,low);
    const progress=approaching?T.MathUtils.clamp(arrival,0,1):null;
    const watch=moments.update(dt,elapsed,camera,focus,low,night,downpour,breaks,progress,uniforms);
    life.update(elapsed,focus,low,progress,watch,night);
    traffic.update(elapsed,focus,approaching,views,camera?.aspect,watch,night);
    if(!uniforms)return;
    const u=uniforms;
    if(u.uRain){
      u.uRain.value=downpour;u.uBreak.value=breaks;
      u.uPort.value=approaching?1:0;u.uCityZ.value=cityZ;
    }
    if(Number.isFinite(clock)){
      // This westbound ship sees sunrise astern and sunset over the bow.
      const a=(clock-12)*Math.PI/16;
      const horizontal=Math.hypot(u.uSunDir.value.x,u.uSunDir.value.z);
      u.uSunDir.value.x=horizontal*Math.cos(a);
      u.uSunDir.value.z=-horizontal*Math.sin(a);
      if(sun)sun.position.copy(u.uSunDir.value).multiplyScalar(200);
      if(clock<12){
        u.uHorizon.value.lerp(dusk,.18*ease(.08,.54,phase)*(1-night));
        u.uMid.value.lerp(mist,.08*(1-night));
      }
    }
    if(downpour>0||breaks>0){
      const day=1-night;
      u.uHorizon.value.lerp(mist,.88*downpour*day).multiplyScalar(1-downpour*(.19+.2*night));
      u.uMid.value.lerp(storm,.79*downpour*day).multiplyScalar(1-.32*night*downpour);
      u.uTop.value.lerp(storm,.94*downpour*day).multiplyScalar(1-.38*downpour);
      u.uCloud.value.lerp(mist,.55*downpour*day);
      u.uSunVisible.value*=1-.982*downpour;
      u.uSunset.value*=1-.94*downpour;
      if(sun)sun.intensity*=1-.84*downpour+.07*breaks;
      if(moon)moon.intensity*=1-.63*downpour;
      if(fill)fill.color.lerp(mist,.46*downpour);
      if(stars&&downpour>.3)stars.visible=false;
    }
    if(scene.fog){
      scene.fog.color.copy(u.uHorizon.value);
      if(approaching)scene.fog.density=.00064-.00024*ease(.0,.38,progress)+.000045*progress;
      scene.fog.density+=downpour*(approaching?.000245:.00147)+breaks*.000064;
    }
  }
  function dispose(){
    root.removeFromParent();
    const resources=new Set();
    root.traverse(o=>{
      if(o.geometry)resources.add(o.geometry);
      if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
    });
    for(const resource of resources)resource.dispose();
    if(uniforms?.uRain){uniforms.uRain.value=0;uniforms.uBreak.value=0;uniforms.uPort.value=0;}
  }
  return {views,update,dispose,events:moments.events,get rain(){return downpour}};
}
