import * as T from './vendor/three.module.js';
import {seeded,tau} from './crossing-forms.js';

const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);

// Three low concentric banks. The moving noise is evaluated only across the
// narrow horizon strips; the ship, islands and boats occlude them by depth.
function seaMist(root){
  const noise=new Uint8Array(64*64),rnd=seeded(76917);
  for(let i=0;i<noise.length;i++)noise[i]=rnd()*256;
  const map=new T.DataTexture(noise,64,64,T.RedFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const positions=[],uvs=[],n=48;
  for(const [radius,height] of [[432,63],[219,29],[957,121]]){
    for(let i=0;i<n;i++){
      for(const [j,v] of [[i,0],[i,1],[i+1,1],[i,0],[i+1,1],[i+1,0]]){
        const a=j*tau/n;
        positions.push(Math.cos(a)*radius,v*height-1.2,Math.sin(a)*radius);
        uvs.push(j/n,v);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  const u={grain:{value:map},time:{value:0},amount:{value:0},tint:{value:new T.Color()},shift:{value:0}};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,uniforms:u,
    vertexShader:`
      varying vec3 haze;
      uniform float shift;
      void main(){
        float scale=length(position.xz);
        haze=vec3(uv,scale*.00089);
        vec3 p=position;
        p.xz*=1.+.07*sin(shift+scale*.03);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      uniform float time,amount;
      uniform vec3 tint;
      varying vec3 haze;
      void main(){
        vec2 base=vec2(haze.x,haze.z)+vec2(.0014*time,haze.y*.03125);
        float a=texture2D(grain,base).r;
        float b=texture2D(grain,base*vec2(3.,2.)+vec2(time*-.002,a*.035)).r;
        float c=texture2D(grain,base*vec2(8.,5.)+vec2(b*.045,.003*time)).r;
        float h=.58*a+.29*b+.13*c;
        float bank=1.-smoothstep(.0,.26+h*.74,haze.y);
        float wisps=smoothstep(.08,.73,h-.32*haze.y);
        float strength=amount*bank*wisps*(.42+.37*haze.z);
        gl_FragColor=vec4(tint*(.93+.12*c),strength);
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  // The map is also exposed here for the scene's shared texture disposal.
  material.map=map;
  const mesh=new T.Mesh(g,material);
  mesh.name='Sea mist in banks';mesh.visible=false;mesh.renderOrder=-40;root.add(mesh);
  const pale=new T.Color(0xffeed7);
  return (time,low,level,sky,wet,clearing,progress)=>{
    const port=progress!==null;
    const dawn=(sky?.uSunset.value||0)*(1-level);
    const cloud=port?.37+.7*(1-ease(.015,.48,progress)):.27*dawn+.38*wet+.29*clearing;
    mesh.visible=cloud>.009;
    if(!mesh.visible)return;
    g.setDrawRange(0,6*n*(low?2:3));
    u.tint.value.copy(sky?.uHorizon.value||pale).lerp(pale,(1-level)*(.21+.16*dawn));
    u.amount.value=cloud;u.time.value=time;
    u.shift.value=port?progress*4:time*.025;
  };
}

// A meteor follows one fixed line in the night sky. Store its bearing at the
// instant it appears so it stays in place if the player turns away.
function shootingStar(root){
  const u={age:{value:0},strength:{value:0}};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:u,toneMapped:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 coord;
      uniform float age,strength;
      void main(){
        float head=.06+age*.90;
        float d=head-coord.x;
        float r=abs(coord.y-.5);
        float hot=exp(-120.*r*r-4800.*d*d);
        float trail=smoothstep(-.001,.01,d)*(1.-smoothstep(.0,.5,d));
        float core=exp(-270.*r*r);
        float halo=exp(-16.*r*r);
        float fade=smoothstep(.0,.1,age)*(1.-smoothstep(.68,1.,age))*strength;
        float a=max(hot,trail*(core+.18*halo))*fade*smoothstep(.0,.056,coord.x);
        gl_FragColor=vec4(mix(vec3(.37,.68,1.),vec3(1.,.94,.82),hot),a);
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),material);root.add(mesh);
  mesh.name='Shooting star';mesh.visible=false;
  let age=2;
  const forward=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(),worldUp=new T.Vector3(0,1,0);
  return (dt,camera,trigger,level)=>{
    if(trigger&&camera){
      age=0;
      const aspect=Math.min(1,camera.aspect||1),sign=trigger%2===1?1:-1;
      forward.set(0,0,-1).applyQuaternion(camera.quaternion);
      const altitude=T.MathUtils.clamp(Math.asin(forward.y)+.155,.17,1.35);
      forward.y=0;forward.normalize().multiplyScalar(Math.cos(altitude));forward.y=Math.sin(altitude);
      side.crossVectors(forward,worldUp).normalize();up.crossVectors(side,forward);
      mesh.position.copy(camera.position).addScaledVector(forward,1460).addScaledVector(side,sign*45*aspect);
      mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,up,forward.negate()));
      mesh.rotateZ(sign>0?-.37:Math.PI+.32);
      mesh.scale.set((.45+.55*aspect)*(trigger%3===0?625:511),19,1);
    }
    mesh.visible=age<1&&level>.01;
    if(mesh.visible){u.age.value=age;u.strength.value=level;}
    age+=dt/1.23;
  };
}

export function momentsAtSea(root){
  const mist=seaMist(root),meteor=shootingStar(root);
  const events={dolphins:0,liner:0,meteor:0,tug:0,bell:0};
  const dir=new T.Vector3();
  let bow=-1,lookout=-1,sky=-1,dock=-1,leg=null,first=null,lastFocus,side=-1;
  let nextMeteor=3.8;
  function update(dt,time,camera,focus,low,night,wet,after,arrival,palette){
    const p=arrival,port=p!==null;
    const {x=0,y=0,z=0}=camera?.position||{};
    dir.set(0,0,-1);if(camera?.quaternion)dir.applyQuaternion(camera.quaternion);
    const stroll=!focus&&!port;
    const onDeck=y>26||y>11.8&&(z< -78||z>98||Math.abs(x)>9.8)
      ||(y>15.5&&z>78)||(y>19&&z>41)||(y>22.6&&(z>30||z< -69));
    const atBow=focus==='dolphins'||stroll&&z< -81&&y>11.8;
    const seesLiner=focus==='ships'||stroll&&Math.abs(x)>8.3&&y>12.3&&Math.sign(x)*dir.x>.38;
    const seesSky=(focus==='moon'||!focus&&onDeck)&&night>.68&&wet<.3&&dir.y>-.21;
    // Timings in seconds spent in view. One-shot counters survive changes of
    // view; audio consumers can compare the current and previous readings.
    function passed(before,after,at,period=Infinity){
      return after>=at&&(before<at||Math.floor((before-at)/period)!==Math.floor((after-at)/period));
    }
    const step=Math.max(0,Math.min(.33,dt));
    const before=bow;
    bow=atBow?Math.max(0,bow)+step:-1;
    if(passed(before,bow,2.4,57))events.dolphins++;
    const last=lookout;
    lookout=seesLiner?Math.max(0,lookout)+step:-1;
    if(passed(last,lookout,4,188))events.liner++;
    if(lookout>=0&&(last<0||focus!==lastFocus)){
      const beam=focus==='ships'?-1:Math.sign(x);
      if(first===null||beam!==side||focus!==lastFocus||time-first>24)first=time;
      side=beam;
    }
    if(!seesSky){sky=-1;nextMeteor=3.8}
    else sky=Math.max(0,sky)+step;
    const streak=sky>=nextMeteor;
    if(streak){events.meteor++;nextMeteor+=38+(events.meteor*13)%21;}
    meteor(step,camera,streak?events.meteor:0,night*(1-wet));
    const watch=port&&!focus;
    const oldDock=dock;
    dock=watch?Math.max(0,dock)+step:-1;
    if(passed(oldDock,dock,3,69)||port&&leg!==null&&leg<.12&&p>=.12&&p<.24)events.tug++;
    if(passed(oldDock,dock,12,51)||port&&leg!==null&&leg<.52&&p>=.52&&p<.66)events.bell++;
    leg=p;lastFocus=focus;
    mist(time,low,night,palette,wet,after,p);
    return {bow,lookout,side,pass:first===null?-1:time-first};
  }
  return {update,events};
}
