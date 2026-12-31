import * as T from './vendor/three.module.js';
import {Forms,tau,seeded,luminous} from './crossing-forms.js';

const seaGlass=0x789ca5,pale=0xebe8d7,navy=0x273742,red=0xb4472c,copper=0xd49a4f;
const {sin,cos}=Math;
function spindrift(seed,count=36) {
  const f=new Forms(),rnd=seeded(seed);
  for(let j=0;j<count;j++){
    const a=rnd()*tau,r=.36+rnd()*.55,x=cos(a)*r,y=(1.06-r)*(.5+rnd()),z=sin(a)*r,w=.012+rnd()*.045;
    f.tri(j%3?0xe3f4ed:0xa2dfed,[x-w,y,z],[x+w,y,z],[x*1.06,y+.072,z+w]);
  }
  return f.mesh('Water spray',luminous());
}
function dolphin() {
  const f=new Forms(),grey=0x536f7c,slate=0x304b5c,ivory=0xd1e0db;
  // Longitudinal stations from the rostrum to the narrow caudal peduncle.
  f.loft((j,i)=>i<7?slate:i<9||i>12?seaGlass:ivory,[
    [-1.29,.012,.012,0,-.017],[-1.26,.073,.042,0,-.016],[-1.08,.112,.063,0,-.018],
    [-1.03,.139,.106,0,.018],[-.94,.18,.171,0,.046],[-.8,.207,.221,0,.044],
    [-.42,.249,.257,0,.027],[-.19,.251,.251,0,.008],[.17,.204,.202,0,-.01],
    [.52,.12,.147,0,-.021],[.91,.06,.096,0,-.045],[1.08,.053,.057,0,-.059],[1.22,.04,.032,0,-.049]
  ],14,'z');
  f.loft(grey,[[.12,.078,.235,0,.038],[.25,.049,.166,0,.059],[.377,.031,.096,0,.107],[.51,.01,.014,0,.248]],8);
  for(const side of [-1,1]){
    f.loft(grey,[[.12*side,.155,.056,-.568,-.081],[.268*side,.128,.038,-.468,-.15],[.48*side,.083,.023,-.295,-.214],[.56*side,.008,.006,-.162,-.244]],8,'x');
    f.loft(slate,[[0,.115,.041,1.16,-.051],[.15*side,.163,.044,1.205,-.067],[.32*side,.138,.034,1.27,-.09],[.414*side,.07,.021,1.354,-.085],[.47*side,.007,.008,1.426,-.071]],8,'x');
    f.ball(0x121f29,side*.198,.039,-.87,.019,.021,.025,7,4);
    f.rod(0x263844,[.066*side,-.017,-1.254],[.18*side,-.033,-.894],.007,.006,4);
  }
  const mesh=f.mesh('Dolphin · common grey');
  // Flex the tail about a horizontal axis.
  const bend={value:0};
  mesh.material.onBeforeCompile=sh=>{
    sh.uniforms.tailAngle=bend;
    sh.vertexShader='uniform float tailAngle;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float flex=smoothstep(.08,1.46,position.z);
      transformed.y+=sin(tailAngle-position.z*1.48)*flex*.29;
    `);
  };
  mesh.userData.bend=bend;
  return mesh;
}
function bird(){
  const bird=new T.Group(),f=new Forms();bird.name='Herring gull';
  f.loft((_,i)=>i>0&&i<4?0xb7bec0:0xffffff,[[-.282,.042,.041,0,.045],[-.116,.117,.121,0,0],[.075,.1,.101],[.253,.032,.034,0,.026]],8,'z');
  f.ball(0xf5f4eb,0,.096,-.212,.088,.091,.1,8,5);
  f.rod(0xefb540,[0,.088,-.269],[0,.068,-.422],.034,.009);
  for(const s of [-1,1])f.ball(0x253643,s*.077,.112,-.249,.011,.012,.011,6,3);
  for(let i=-3;i<=3;i++)f.tri(0xfffff4,[0,.036,.117],[i*.041-.026,.003,.4-.005*i*i],[i*.041+.026,.003,.4-.005*i*i]);
  bird.add(f.mesh('Gull · body'));
  for(const s of [-1,1]){
    const inner=new Forms(),tip=new Forms();
    inner.loft((j,i)=>i<3?0xdae0e3:0xfcfaf2,[[0,.133,.053,-.005,0],[.23,.142,.04,-.025,.074],[.382,.096,.024,-.043,.068]],6,'x');
    tip.loft((j,i)=>j>0?0x243041:i<3?0xa6b0b5:0xfef9eb,[[0,.096,.024],[.20,.074,.018,.054,-.033],[.44,.007,.003,.22,-.066]],6,'x');
    for(let i=0;i<6;i++){
      const x=.185+.036*i;
      tip.tri(i>3?0x313a41:0x839198,[x-.142,-.014,.012],[x-.021,-.05,.183+i*.008],[x+.045,-.054,.18+i*.008]);
    }
    tip.tri(0xffffff,[.322,-.039,.112],[.427,-.06,.19],[.361,-.047,.159]);
    const base=inner.mesh('Gull · upper wing'),end=tip.mesh('Gull · long primaries');
    base.scale.x=s;base.position.y=.051;end.position.set(.382,.068,-.043);base.add(end);bird.add(base);
  }
  return bird;
}

function foam(){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
  const q=canvas.getContext('2d'),rnd=seeded(351);
  q.fillStyle='#deeee8';
  for(let i=0;i<1700;i++){
    const a=rnd()*tau,r=56+56*rnd(),x=128+cos(a)*r,y=128+sin(a)*r;
    q.globalAlpha=(1-Math.abs(r-84)/29)*.86;
    q.beginPath();q.arc(x,y,rnd()*4+.6,0,tau);q.fill();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  m.rotation.x=-Math.PI/2;
  return m;
}
// The surrounding swells are opaque. Show the pod just below the surface
// with rippling, refracted silhouettes projected onto the water in one batch.
function underwater(pod){
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
  const poses=new T.InstancedBufferAttribute(new Float32Array(20),4);
  poses.setUsage(T.DynamicDrawUsage);g.setAttribute('pose',poses);
  const u={clock:{value:0},night:{value:0}};
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:u,
    vertexShader:`
      attribute vec4 pose;
      varying vec2 p;
      varying float height;
      void main(){
        vec2 base=position.xy*vec2(2.68,4.65);
        p=base; height=pose.y;
        float c=cos(pose.w),s=sin(pose.w);
        vec2 xz=pose.xz+mat2(c,-s,-s,-c)*base;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(xz.x,.222,xz.y,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      varying float height;
      uniform float clock,night;
      void main(){
        vec2 q=p+vec2(.042*sin(p.y*14.+clock*4.),.052*sin(p.x*23.+clock*2.));
        float body=length((q-vec2(.0,.29))*vec2(3.7,1.06));
        float fin=length(vec2(q.x*1.68,(q.y-.28+.61*abs(q.x))*10.));
        float fluke=length(vec2(q.x*2.08,(q.y+1.22+.37*abs(q.x))*6.));
        float shade=1.-smoothstep(.55,1.47,min(body,min(fin,fluke)));
        float halo=1.-smoothstep(.15,1.4,length(q*vec2(1.2,.58)));
        float strength=.26*halo+.43*shade*(1.-smoothstep(-.7,.69,height));
        gl_FragColor=vec4(.0018,.026,.043,strength*(1.-.79*night));
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;
  mesh.name='Dolphins through the swells';pod.add(mesh);
  return (t,night,low,life)=>{
    g.instanceCount=low?4:5;
    u.clock.value=t;u.night.value=night;
    life.forEach(({body},i)=>poses.setXYZW(i,body.position.x,body.position.y,body.position.z,body.rotation.y));
    poses.needsUpdate=true;
  };
}
export function marineLife(root){
  const pod=new T.Group(),flock=new T.Group(),life=[],gulls=[],ring=foam();
  pod.name='Bow riders';flock.name='Gulls over the wake';root.add(pod,flock);
  for(let j=0;j<5;j++){
    const body=dolphin(),wave=ring.clone(),spray=spindrift(j+1);
    wave.material=ring.material.clone();
    body.scale.setScalar([1.24,.94,1.10,1.16,.83][j]);
    life.push({body,wave,spray});pod.add(body,wave,spray);
  }
  const lead=bird(),shallow=underwater(pod);
  for(let i=0;i<7;i++){const gull=i?lead.clone():lead;flock.add(gull);gulls.push(gull);}
  function update(time,focus,low,progress,watch,night) {
    const arrival=progress!==null,forward=!focus&&watch.bow>=0;
    const onWatch=focus==='dolphins',watchBirds=focus==='gulls';
    const timing=time%183;
    pod.visible=onWatch||forward||(!arrival&&timing<65);
    // Approach from astern, fall back along the beam when the pod departs.
    if(pod.visible){
      const passAlong=onWatch||forward?0:(Math.max(0,13-timing)**2+Math.max(0,timing-52)**2)*1.62;
      life.forEach(({body,wave,spray},i)=>{
        const active=!low||i<4;
        if(!active){body.visible=wave.visible=spray.visible=false;return}
        const period=3.04;
        const course=tau*(watch.bow/57-.03);
        const a=(time/period+[0,.088,.376,.627,.826][i]+.022*(1+sin(.24*time+i)))%1;
        const step=sin(tau*a);
        // On a free walk they cross ahead of the bow, then ride the
        // starboard wave. The dedicated lookout retains its close-up pod.
        const lane=forward?6.72-12.71*cos(course):18.1;
        const x=lane+i*1.87+.99*sin(time*.68+.9*i);
        const sweep=forward? -34.3+29.61*T.MathUtils.smoothstep(lane,9.5,18.9):0;
        const z=-101.2+sweep+passAlong+2.3*sin(.71*time+2*i)+(i%2)*2.33;
        const y=step*(1.35+i*.06)-.17;
        body.position.set(x,y,z);
        body.rotation.set(.51*cos(a*tau),-.14*cos(time*.68+.9*i)-(forward?.28*sin(course):0),.105*sin(time*1.3+i),'YXZ');
        body.userData.bend.value=4.75*time+3*i;
        body.visible=y> -1.08;
        const impact=(a+.485)%1,age=impact*period;
        const t=age/1.39;
        wave.visible=t<1;
        if(wave.visible){
          wave.position.set(x,.218,z+.48+age*5.3);
          wave.scale.set(.66+t*3.18,.92+t*7.78,1);wave.material.opacity=.82*(1-t)*(1-.69*night);
        }
        const exiting=a<.14;
        spray.visible=age<.64||exiting;
        if(spray.visible){
          const b=exiting?a/.14:age/.64;
          spray.material.color.setScalar(1-.72*night);
          spray.position.set(x,.14,z+(exiting?-.46:.61)+b*2.13);
          spray.scale.set(.3+b*1.3,(exiting?1.15:2.3)*sin(b*Math.PI),.5+b*1.3);
        }
      });
      shallow(time,night,low,life);
    }
    flock.visible=watchBirds||arrival||time%143<105;
    if(flock.visible)gulls.forEach((g,i)=>{
      g.visible=!low||i<4;if(!g.visible)return;
      const a=time*(.23+i*.006)+i*2.35;
      const drift=watchBirds||arrival?0:Math.max(0,time%143-86)**2*.66;
      g.position.set(sin(a)*(2.12+1.21*i),28.86+1.16*sin(a*1.45+i)+.27*i,39.2+i*3.43+drift+1.42*cos(a*.9+i));
      g.rotation.set(.07*sin(a*1.45+i),-.37*cos(a),-.21*sin(a),'YXZ');
      if(arrival&&!watchBirds&&i<4){
        const turn=.09*time+.31*i;
        const radius=83+i*9;
        const west=Math.max(0,1-Math.abs(progress-.52)*5.8);
        g.position.set(radius*sin(turn)-west*93,30+2.7*sin(turn*3+i)+i*.9,-176+31*cos(turn)+i*2.7);
        g.rotation.set(.086*sin(turn),-Math.atan2(radius*cos(turn),31*sin(turn)),-.24,'YXZ');
      }
      const phase=time*(8.8+i*.25)+i;
      const wing=sin(phase)*Math.max(0,sin(time*1.7+i))* .57;
      for(const s of [-1,1]) {
        const w=g.children[s===-1?1:2];
        w.rotation.z=s*(.04+wing);
        w.children[0].rotation.z=-.1+Math.min(0,wing)*.6;
      }
    });
    
  }
  return {update};
}
// The ships are representative types, not named historic vessels. X is the
// longitudinal axis on the models. The positive end is the bow.
function waterlines(f,length,beam,freeboard,color){
  const L=length/2, w=beam/2, h=freeboard;
  f.loft((k,i)=>[red,0xc86546,color,color,pale][k],[
    [-3,.935*L,.88*w,-.018*L],[-.25,.976*L,.972*w,-.011*L],
    [.34,.985*L,.984*w,-.01*L],[.79*h,.998*L,w],[.964*h,L,w],[h,L,w]
  ],36,'y',a=>{
    const c=cos(a),s=sin(a);return [Math.sign(c)*Math.pow(Math.abs(c),.83),s*(1.15-.35*c*c-.49*Math.max(0,c)**3)];
  });
}
// Slow, wind-sheared boiler exhaust. All wisps for one stack share a draw.
function exhaust(x,y,scale){
  const p=[],seed=[];
  for(let i=0;i<17;i++){
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[1,1],[-1,1],[-1,-1]]){
      p.push(u,v,0);seed.push(i/17);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('offset',new T.Float32BufferAttribute(seed,1));
  const mat=new T.ShaderMaterial({
    uniforms:{clock:{value:0},size:{value:scale}},
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute float offset;
      varying vec2 coords;
      varying float alpha;
      uniform float clock,size;
      void main(){
        float a=fract(offset+.119*clock);
        float rise=sqrt(a)*11.+a*3.3*sin(offset*34.);
        vec3 c=vec3(-a*69.,rise,a*7.*cos(offset*9.));
        vec4 mv=modelViewMatrix*vec4(c*size,1.);
        mv.xy+=position.xy*size*(1.83+12.*a);
        gl_Position=projectionMatrix*mv;
        coords=position.xy;
        alpha=(1.-smoothstep(.0,1.,a))*.25*(1.-smoothstep(680.,1850.,-mv.z));
      }`,
    fragmentShader:`
      varying vec2 coords;
      varying float alpha;
      void main(){
        float a=1.-smoothstep(.0,1.,dot(coords,coords));
        gl_FragColor=vec4(.106,.116,.123,a*alpha);
        #include <colorspace_fragment>
      }`
  });
  const cloud=new T.Mesh(g,mat);cloud.name='Steam in the wind';
  cloud.position.set(x-.63,y,0);
  g.boundingSphere=new T.Sphere(new T.Vector3(-29*scale,5*scale,0),58*scale);
  return cloud;
}
// The vessel moves along its local +X axis. Feather two lines of bow
// spray into an animated propeller wash at the stern.
export function trailingWash(L,beam){
  const g=new T.PlaneGeometry(L*1.9,beam*3.86);
  const u={clock:{value:0},night:{value:0}};
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:u,
    vertexShader:`
      varying vec2 p;
      void main(){
        p=vec2(uv.x*1.9-1.4,(uv.y-.5)*3.86);
        vec4 world=modelMatrix*vec4(position,1.);
        world.y=.234;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float night,clock;
      float random(vec2 a){return fract(sin(dot(a,vec2(73.85,32.24)))*7613.119);}
      void main(){
        float aft=max(.0,-p.x-.45);
        float clear=smoothstep(-1.38,-.6,p.x);
        float foam=random(floor(vec2(p.x*146.+clock*14.,p.y*34.)));
        float side=abs(p.y)-.36*sin(3.14159*clamp((.52-p.x)*1.9,.0,.5))-.62*(.5-p.x);
        float lip=1.-smoothstep(.02,.17+.18*foam,abs(side));
        float white=1.-smoothstep(.03,.31+.75*aft,abs(p.y)+.08*foam);
        float pull=lip*.65+white*smoothstep(.0,.09,aft);
        float a=clear*pull*(.22+foam*.49);
        gl_FragColor=vec4(mix(vec3(.71,.87,.84),vec3(.048,.112,.151),night),a);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(g,m);mesh.name='Propeller wash';mesh.rotation.x=-Math.PI/2;
  mesh.position.x=-L*.45;
  return mesh;
}
function ensign(f,flags,x,y,size){
  f.rod(copper,[x,y,0],[x,y+4*size,0],.075*size);
  const high=y+4*size;
  for(let j=0;j<3;j++){
    const a=x-j*1.02*size,b=a-1.02*size;
    flags.quad([0x30745b,0xf9f3df,0xc84738][j],[a,high,0],[b,high,0],[b,high-size*1.8,0],[a,high-size*1.8,0]);
  }
}
function flyingColors(flags){
  const m=flags.mesh('House pennants');
  const phase={value:0};
  m.material.onBeforeCompile=shader=>{
    shader.uniforms.flutter=phase;
    shader.vertexShader='uniform float flutter;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.z+=.27*sin(position.x*2.4+flutter)+.095*sin(position.x*4.72+position.y+flutter*1.8);
      transformed.y+=.10*cos(position.x*2.+flutter);
    `);
  };
  m.userData.flutter=phase;
  return m;
}
export function driveVessel(group,t,night=0){
  const plume=group.getObjectByName('Steam in the wind');
  if(plume)plume.material.uniforms.clock.value=t;
  const wake=group.getObjectByName('Propeller wash');
  if(wake){wake.material.uniforms.clock.value=t;wake.material.uniforms.night.value=night}
  const flag=group.getObjectByName('House pennants');if(flag)flag.userData.flutter.value=t*6;
  const windows=group.getObjectByName('Promenade lights');
  if(windows){windows.visible=night>.02;windows.material.opacity=.91*night}
}
function traffic(kind) {
  const liner=kind==='liner',tug=kind==='tug';
  const f=new Forms(),lamps=new Forms(),windows=new Forms(),flags=new Forms(),group=new T.Group();
  const w=liner?22:tug?6.5:17.5,h=liner?10:tug?2.4:7,L=liner?172:tug?25:128;
  waterlines(f,L,w,h,liner?0x263649:tug?0x1d3037:0x504743);
  const strut=(c,a,b,r=.16)=>f.rod(c,a,b,r,r,4);
  function block(x,y,d,len,height,width,tint=pale){
    f.box(tint,x,y+height*.5,d,len,height,width);
    f.box(0xd1ccbc,x,y+height+.074,d,len+.49,.15,width+.35);
    for(const s of [-1,1]){
      if(!liner||y>17)f.box(navy,x,y+height*.65,d+s*(width*.5+.045),len*.953,height*.35,.1);
      for(let k=0;k<len/2-1;k++){
        const px=x-len*.5+1.7+k*2;
        if(!liner||y>17)f.box(tint,px,y+height*.65,d+s*(width*.5+.108),.266,height*.45,.12);
        else {
          f.box(navy,px,y+height*.633,d+s*(width*.5+.046),.77,.81,.08);
          const x=px,z=d+s*(width*.5+.11),yy=y+height*.633;
          if(k%7!==4)windows.quad(k%4===1?0xffd28c:0xffe8ad,[x-.38,yy-.39,z],[x-.38,yy+.39,z],[x+.38,yy+.39,z],[x+.38,yy-.39,z]);
        }
      }
      lamps.box(0xffdf94,x+len*.5-.23,y+height*.74,d+s*(width*.5+.19),.26,.29,.23);
    }
  }
  function stack(x,base,height,width,color) {
    const rr=width*.5;
    f.loft((k,i)=>[color,pale,color,0x1b292d][k],[[0,0],[.63,-.3],[.68,-.33],[.84,-.4],[1,-.65]].map(([hh,off])=>[base+hh*height,rr*1.42,rr,x+off]),16);
  }
  function derrick(x,y,height) {
    f.rod(copper,[x,y,0],[x,y+height,0],.35,.21);
    const reach=height*.76;
    for(const s of [-1,1]){
      const tip=[x+s*reach,y+height*.51,s*1.35];
      strut(copper,[x,y+2,s],tip,.217);
      strut(0x434444,[x,y+height-2,0],tip,.057);
      strut(0x454644,[x,y+height-2,0],[x+s*reach,y,s*4],.056);
    }
    strut(copper,[x,y+height-2,-4],[x,y+height-2,4]);
    lamps.ball(0xffedab,x,y+height,0,.25,.27,.25,5,3);
  }
  if(tug){
    block(1,h,0,12,2.56,5.5,0xb5522a);block(3.3,h+2.7,0,5.28,2.4,4.82,0xf5e7ce);stack(-3,h+2.7,4.17,2,red);
    f.rod(navy,[3,7.54,0],[3,11.62,0],.081);
    strut(navy,[3,10,-1.82],[3,10,1.82],.081);
    for(let i=0;i<5;i++)for(const s of [-1,1])f.ball(0x13222a,-7+i*3.5,1.57,s*3.18,.65,.72,.48,6,4);
    for(const s of [-1,1]){
      strut(pale,[-7,3.25,2.93*s],[8,3.25,2.93*s],.063);
      for(let i=0;i<7;i++)strut(pale,[i*2.5-7,2.4,2.93*s],[i*2.5-7,3.25,2.93*s],.066);
      f.rod(navy,[7.6,2.42,s*.75],[7.6,3.24,s*.75],.23);
      lamps.box(s>0?0xff7753:0x52c492,4.5,7.58,s*2.21,.32,.27,.32);
    }
    lamps.ball(0xffe1ac,3,11.65,0,.19,.23,.19,6,3);
    f.box(0x2b373b,-7.91,2.69,0,1.75,.66,1.6);
    f.rod(navy,[-7.91,2.78,0],[-7.91,3.51,0],.53,.59,10);
  } else if(liner) {
    for(const s of [-1,1]){
      for(let k=0;k<43;k++){
        const x=-61+2.86*k;
        const z=(1.-.485*(Math.abs(x)/85)**2)*12.91;
        f.box(0x1b2229,x,6.125,z*s,.74,.78,.72);
      }
    }
    block(-2,h,0,114,3.38,17.9);block(1,h+3.46,0,99,3.61,17.22);block(6,h+7.1,0,74,3.48,14.89);
    block(31,h+10.71,0,17,3.09,16.57);
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const x=-37+i*10.5;
      f.ball(0xefb464,x,h+8.16,s*9.3,4.37,.99,1.414,8,4);
      for(const dx of [-2.7,2.7])strut(pale,[x+dx,h+6.64,s*7.5],[x+dx,h+9.87,s*9.4],.177);
    }
    stack(-11,h+10.71,11.78,7.38,0xaa402e);
    f.rod(pale,[18,20,0],[15,38,0],.385,.17);f.rod(pale,[-43,17,0],[-45,33,0],.342,.14);
    for(const s of [-1,1]){
      strut(0x5c5950,[15,37,0],[59,h,s*4],.065);
      strut(0x5c5950,[-45,32,0],[-70,h,s*4],.065);
    }
    strut(pale,[-45,32,0],[15,37,0],.067);
    lamps.ball(0xffffb8,15,38,0,.45,.45,.45);
    const deckLights=windows.mesh('Promenade lights',luminous());
    deckLights.material.transparent=true;deckLights.material.depthWrite=false;
    group.add(deckLights);
    ensign(f,flags,-79.1,h,1.56);
    for(const sign of [-1,1]){
      // Stepped afterdecks, bridge wings and paired cowled ventilators.
      f.box(pale,32,21.77,sign*8.86,6,.86,2.45);
      f.box(0xd9c8ad,-54,13.77,sign*7.74,10,.31,1.24);
      for(const x of [-23,-1,10]){
        strut(pale,[x,20.65,sign*4.21],[x,23.14,sign*4.21],.52);
        f.ball(pale,x,23.16,sign*4.21,.75,.77,.75,8,4);
        f.rod(red,[x+.52,23.19,sign*4.21],[x+.67,23.19,sign*4.21],.53,.51,8);
      }
      for(let k=0;k<12;k++){
        const x=-34+k*5.3;
        f.box(navy,x,18.63,sign*7.57,3.83,.86,.11);
      }
      strut(pale,[-36,21.61,sign*7.28],[39,21.61,sign*7.28],.074);
      for(let k=0;k<25;k++){
        const x=-36+k*3.1;
        strut(pale,[x,20.51,sign*7.28],[x,21.66,sign*7.28],.063);
      }
    }
    for(let i=0;i<8;i++){
      const y=35.87-i*1.42,x=15.38+i*.22;
      flags.tri([red,copper,0x344973,pale][i%4],[x,y,0],[x,y-1.29,0],[x-2.8,y-.54,0]);
    }
    f.rod(pale,[15,35,-5],[15,35,5],.139);
    f.rod(pale,[72,h,0],[72,h+6.8,0],.11,.07);
    lamps.ball(0xffedca,72,h+6.8,0,.21,.21,.21);
    group.add(flyingColors(flags));
  } else {
    block(-32,h,0,21,3.49,13.3);block(-29,h+3.62,0,16.2,3.39,14.6);block(-26,h+7.22,0,9.6,3.1,16.2);
    stack(-38,h+3.56,12.23,4.13,0xde8738);
    for(const x of [-9,25])derrick(x,h,19.44);
    for(const x of [-50,6,41])block(x,h,0,12.51,.86,9.86,0x975331);
    strut(0x393944,[-9,h+18,0],[25,h+18,0],.066);
    strut(pale,[56,h,0],[56,h+11,0]);
    f.box(0xc25b38,55,h+10.5,0,2.07,1,.085);
  }
  group.add(f.mesh('Riveted hull and superstructure'),lamps.mesh('Running lights',luminous()));
  group.add(trailingWash(L,w));
  group.add(tug?exhaust(-3,9.27,.31):liner?exhaust(-11,32.49,1.04):exhaust(-38,22.79,.77));
  group.name=liner?'Passing passenger liner':tug?'Steam tug':'Break-bulk freighter';
  return group;
}
export function makeTug() {return traffic('tug')}
export function seaTraffic(root){
  const liner=traffic('liner'),merchant=traffic('cargo');
  root.add(liner,merchant);
  const ships=[liner,merchant];
  function update(t,focus,arrival,views,aspect=1.65,encounter={},night=0) {
    const watch=focus==='ships';
    // Keep both sets of funnels in the finder on tall phone displays.
    const distance=watch?Math.min(3.25,Math.max(1,1.33/aspect)):1;
    ships.forEach((v,i)=>{
      v.visible=!arrival||watch;if(!v.visible)return;
      const elapsed=(t+i*198)%514;
      // Successive passages begin out near the horizon and run through
      // the beam. Never reset from deep astern straight into the finder.
      const seen=((encounter.pass+84)%188)-84;
      const passing=!watch&&!i&&encounter.pass>=0;
      let cross=watch?(i?88:-94)+(i?-1:1)*20*sin(t*.086):T.MathUtils.lerp(-4600,4600,elapsed/514);
      if(passing)cross=-105+seen*14.8;
      const beam=passing?encounter.side*(228+1.8*seen+.034*seen*seen):distance*(i?-290:-438);
      v.position.set(beam,.032+.074*sin(.88*t+i),cross-28);
      driveVessel(v,t+30*i,night);
      v.rotation.set(.006*cos(.72*t),watch&&i?1.36:passing?-1.57+.12*encounter.side:-1.41,.006*sin(.59*t+i));
    });
    if(watch){
      views.ships.aim[2]=-15;
    }
  }
  return {update};
}
