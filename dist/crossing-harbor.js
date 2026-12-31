// An impression of Upper New York Bay at the beginning of the 1960s.
// Long sailing distances are compressed to keep the approach in one shot.
import * as T from './vendor/three.module.js';
import {Forms,tau,seeded,luminous} from './crossing-forms.js';
import {bayRoutes} from './crossing-bay.js';
import {makeTug,driveVessel} from './crossing-life.js';

const {cos,sin}=Math;
const square=a=>[Math.SQRT2*cos(a+Math.PI/4),Math.SQRT2*sin(a+Math.PI/4)];
const patina=0x568b78,light=0x8cb49a,shade=0x366e64,deep=0x284e4b;
const stone=0xb7aa95,cream=0xd5cbbb,granite=0x918576;
function grove(f,rnd,x,z,y,s){
  const c=[0x47624a,0x667951,0x566e46,0x77824d][Math.floor(rnd()*4)];
  f.box(0x574a38,x,y+2*s,z,s,4*s,s);
  f.ball(c,x,y+s*5.1,z,3.35*s,3.65*s,3.32*s,6,4);
}
function liberty(){
  const base=new Forms(),f=new Forms(),glow=new Forms(),rnd=seeded(6844);
  const g=new T.Group();g.name='Liberty Island • Fort Wood';
  base.loft((j)=>[0x736f60,0xa2a090,0x718050][j],[
    [-2,80,109,-22,-24],[2,80,109,-22,-24],[2.6,80,109,-22,-24],[2.75,79,108,-22,-24]
  ],23);
  base.box(0xb9a98b,-4,2.84,56,12,.25,53);
  base.box(0x746759,-9,2.25,90,7,1,29);
  for(let i=0;i<7;i++)for(const s of [-1,1])base.box(0x685843,-9+s*3.42,1.74,77+4.4*i,.55,4,.54);
  for(let i=0;i<95;i++){
    const a=rnd()*tau,r=.66+rnd()*.24,x=-22+cos(a)*80*r,z=-24+sin(a)*109*r;
    if(x*x+z*z<49*49||z>0&&x>-18)continue;
    grove(base,rnd,x,z,2.81,.74+rnd()*.95);
  }
  const fort=(a,j,i)=>[cos(a)*(i%2?.719:1),sin(a)*(i%2?.719:1)];
  base.loft(j=>[granite,stone,cream,0x868064][j],[[2.5,45,45],[4,45,45],[9.8,43,43],[10.28,43,43],[10.33,42,42]],22,'y',fort);
  base.loft(j=>[granite,stone,cream,stone,granite,stone,stone,cream,0x756856,cream,stone,cream,granite,stone][j],
    [[10.3,19,19],[12,19,19],[14,17,17],[14.9,17,17],[16,14.6,14.6],[17.8,14.6,14.6],[19,13,13],[29,10.7,10.7],[30,11.1,11.1],[36.1,10.45,10.45],[37.8,11.65,11.65],[39,11.65,11.65],[39.8,11.92,11.92],[40.2,8.62,8.62],[46.75,8.1,8.1]],4,'y',square);
  base.box(cream,0,46.8,0,17.4,.64,17.4);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    function facade(c,u,r,y,w,h,d){base.box(c,u*cos(a)+r*sin(a),y,r*cos(a)-u*sin(a),w,h,d,a);}
    for(let j=-4;j<=4;j++)facade(cream,j*2.48,10.92,33.07,.76,6.12,.79);
    for(let j=-4;j<=4;j++)facade(0x726b5c,j*1.6,8.45,43.89,.72,1.76,.4);
    for(let j=-3;j<=3;j++)facade(0x8b8572,j*3.13,12.22,22.88,.46,2.7,.45);
    for(const h of [20,23,26])facade(cream,0,12.95-(h-19)*.23,h,25.92-(h-19)*.46,.18,.37);
  }
  // A lifted heel, off-centre hip and falling ridges break up the robe.
  f.ball(shade,-2.73,47.67,3.7,1.74,.85,2.3);
  f.ball(patina,2.12,48.2,3.18,1.59,1.26,1.8);
  const pleat=(a,j,i)=>{
    const w=1+.065*cos(13*a+j*.37)+.042*sin(9*a-j*.17);
    return [w*cos(a),w*sin(a)];
  };
  f.loft((j,i)=>[patina,patina,shade,patina,light,patina][i%6],[
    [47.26,7.75,6.58,-.2,-.8],[48,7.3,6.34,-.47,-.96],[51,6.82,6.16,-.25,-.7],
    [55.53,6.26,5.19,.22,-.02],[61,5.61,4.58,.51,.24],[65,4.65,3.89,.12,.32],
    [67,4.81,3.66,-.43,.25],[70.7,5.72,3.92,-.64,.38],[72.88,5.39,3.06,-.66,.23],
    [74.47,2.32,2.11,-.41,.12]
  ],54,'y',pleat);
  for(let i=0;i<6;i++){
    const v=i*.93;
    const p=[[-5.5,71.5-v,.97],[-3.8,70.2-v,3.14],[-.33,68.4-v,4.05],[2.67,66.1-v,3.34],[5.5,64.85-v,1.67]];
    for(let j=1;j<p.length;j++)f.rod(i%3?patina:light,p[j-1],p[j],.41,.39,5);
  }
  for(let i=0;i<7;i++){
    const x=-5.8+i*1.59;
    const z=5.76*Math.sqrt(Math.max(0,1-x*x/44));
    f.rod(i%2?shade:light,[x,48,z-.56],[x*.68+.54,60+i*.38,z*.73],.38,.23,5);
  }
  // Left arm supports a tablet, its top edge tilted out from the body.
  f.loft(shade,[[52,1.1,1.41,5.28,0],[58,1.44,2.12,5.44,.43],[64,2.1,2.92,5.88,.98],[67,2.41,3.08,5.37,1.78],[71.9,1.61,2.01,4.16,1.03]],18,'y',pleat);
  f.rod(light,[5.21,64.3,2.45],[7.05,66.43,4.3],1.23,1.02);
  const tab=[ [1.59,63.62,4.6],[6,62.14,5.01],[8.2,69.32,4.14],[3.8,70.79,3.72] ];
  const tabBack=tab.map(([x,y,z])=>[x,y,z-.7]);
  f.quad(shade,...tab);f.band(light,tab,tabBack);f.quad(patina,...tabBack);
  f.rod(light,tab[2],tab[3],.19);
  for(let i=0;i<4;i++)f.rod(light,[7.32,65.67+i*.31,4.23],[6.16,65.72+i*.31,5],.19);
  // Raised arm emerges from a heavy sleeve at the shoulder.
  f.loft(patina,[[64,1.01,1.1,-5.22,-.44],[67.7,1.98,2.52,-5.28,-.27],[71.74,2.8,3.16,-5.28,.16],[74.46,2.38,2.19,-5.38,.44],[75.3,2.1,2.1,-5.64,.56]],20,'y',pleat);
  f.loft(light,[[74.62,1.82,1.63,-5.64,.56],[78.13,1.43,1.39,-6.29,1],[79.69,1.32,1.24,-6.39,1.28],[81.42,1.49,1.35,-6.36,1.8],[85.1,.92,1.02,-6.62,2.45]],12);
  f.ball(patina,-6.73,85.67,2.68,1.26,1.61,1.32);
  const tx=-6.42,tz=3.33;
  f.loft((j)=>[deep,patina,shade,patina,shade,light,deep][j],
    [[83.64,.79],[84.12,.78],[86.76,.54],[87.25,1.26],[88.2,1.67],[88.32,2.03],[88.57,2.04],[89.23,1.25]].map(([h,r])=>[h,r,r,tx,tz]),16);
  for(let i=0;i<4;i++)f.rod(light,[-7.52,85+i*.41,3.32],[-6.4,85+i*.41,4.06],.24);
  for(let i=0;i<16;i++){
    const a=i*tau/16,x=tx+1.93*cos(a),z=tz+1.93*sin(a);
    f.rod(shade,[x,88.47,z],[x,89.22,z],.068,.068,4);
    f.rod(patina,[x,89.22,z],[tx+1.93*cos(a+tau/16),89.22,tz+1.93*sin(a+tau/16)],.076,.076,4);
  }
  glow.loft(j=>[0xc77922,0xffbc56,0xffcd71,0xffeebc][j],
    [[89.17,1.18,1.1,tx,tz],[90.37,1.54,1.42,tx,tz],[91.29,1.11,1.12,tx-.48,tz],[92.4,.57,.61,tx-.99,tz],[93.07,.02,.03,tx-.71,tz]],12);
  // Hair, brow, high diadem, and seven long copper rays.
  f.rod(shade,[-.33,73.29,.13],[0,76.64,.47],1.97,1.35);
  f.ball(shade,0,77.5,-.38,2.65,2.95,2.36,12,7);
  f.loft(light,[[74.87,.65,.83,0,1.13],[75.87,1.65,1.59,0,.83],[77.64,2.06,1.82,0,.72],[79.82,1.81,1.67,0,.7]],12);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)f.ball(patina,s*(1.86+.11*i),78.4-i*.77,1.02-i*.29,.79,1.01,1.18,8,4);
    f.rod(deep,[s*.37,77.56,2.42],[s*1.33,77.66,2.14],.146,.081);
    f.rod(patina,[s*.24,77.93,2.58],[s*1.54,78.17,2.1],.21,.11);
  }
  f.rod(patina,[0,76.68,2.76],[0,78.03,2.32],.34,.19);
  f.rod(shade,[-.53,76.09,2.34],[.53,76.09,2.34],.098);
  f.loft(j=>[patina,deep,light,patina][j],[[78.84,2.61,2.61],[79.21,2.78,2.78],[80.14,2.77,2.77],[80.45,2.94,2.94],[81.39,.37,.37]],22);
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    f.rod(light,[cos(a)*2.78,79.15,sin(a)*2.78],[cos(a)*2.78,80.15,sin(a)*2.78],.116,.116,4);
  }
  for(let i=-3;i<=3;i++){
    const a=i*.46;
    f.rod(patina,[sin(a)*2.42,79.61+cos(a)*.88,.12],[sin(a)*7.21,78.68+cos(a)*6.24,-1.24],.56,.017,5);
  }
  g.add(base.mesh('Eleven-point fort and granite pedestal'),f.mesh('Liberty Enlightening the World'),glow.mesh('Torch',luminous()));
  g.children[1].material.emissive.setHex(0x214339);
  g.rotation.y=.85;
  return g;
}

// Resolve individual windows only where the image can hold them. At distance
// the same pattern softens to a façade tint and a few illuminated floors.
function offices(night){
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  m.onBeforeCompile=shader=>{
    shader.uniforms.portNight=night;
    shader.vertexShader='varying vec3 vBlock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vBlock=position;`);
    shader.fragmentShader='uniform float portNight; varying vec3 vBlock;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 axis=abs(cross(dFdx(vBlock),dFdy(vBlock)));
      float wall=1.-step(max(axis.x,axis.z),axis.y);
      vec2 pane=vec2(vBlock.x+vBlock.z,vBlock.y)/vec2(2.84,3.98);
      vec2 width=max(vec2(.02),fwidth(pane));
      vec2 lintel=abs(fract(pane)-.5);
      vec2 frame=1.-smoothstep(vec2(.29,.27)-width*.46,vec2(.29,.27)+width*.46,lintel);
      float resolve=1.-smoothstep(.42,1.35,max(width.x,width.y));
      float light=fract(sin(dot(floor(pane),vec2(2.525,5.17)))*197.63);
      float pattern=mix(.28,frame.x*frame.y,resolve);
      vec3 glass=outgoingLight*.31+vec3(.031,.058,.073)*(1.-portNight);
      float lit=mix(.11,.04+.86*step(.71,light),resolve);
      glass+=vec3(1.,.61,.25)*lit*(.05+.88*portNight);
      outgoingLight=mix(outgoingLight,glass,wall*pattern);
      #include <opaque_fragment>`);
  };
  return m;
}
function skyline(night){
  const block=new Forms(),detail=new Forms(),shore=new Forms(),lamps=new Forms(),g=new T.Group(),rnd=seeded(4288);
  g.name='Lower Manhattan • Battery and financial district';
  const towers=[0xb4aaa0,0xb6b2a7,0xd6c5aa,0xab9078,0x898482,0xbab1a7,0xd3cbb9,0x88726a,0xae8d7d,0xc3b6a3];
  const choose=()=>towers[Math.floor(rnd()*towers.length)];
  function tower(x,z,w,d,segments,color,roof=false,antenna=0){
    let base=2,ww=w,dd=d;
    for(const [top,ratio] of segments){
      ww=ratio*w;dd=ratio*d;
      block.box(color,x,(top+base)*.5,z,ww,top-base,dd);
      detail.box(0x776f69,x,top-.94,z,ww+1.17,1.34,dd+1.17);
      detail.box(color,x,top,z,ww+1.74,1.23,dd+1.74);
      if(segments.length>3&&top>85){
        const count=Math.floor(ww/5);
        for(let j=0;j<=count;j++){
          detail.box(j===0||j===count?cream:color,x+(j/count-.5)*(ww-1.24),.5*(top+base),z+dd*.5+.51,1.22,top-base+1.1,1.46);
        }
        for(const sign of [-1,1]){
          detail.box(color,x+sign*(ww*.5-.56),top+1.13,z+dd*.5,2.23,3.08,2.52);
        }
      }
      base=top;
    }
    if(roof){
      detail.loft(j=>[0x557e76,0x628b81,0x65867c][j],[
        [base,ww*.52,dd*.52,x,z],[base+4,ww*.47,dd*.47,x,z],[base+roof*.77,ww*.19,dd*.19,x,z],[base+roof,ww*.1,dd*.1,x,z]
      ],4,'y',square);
      base+=roof;
    }else detail.box(0x746e69,x+ww*.12,base+2,z,ww*.28,5,dd*.43);
    if(antenna){
      detail.rod(cream,[x,base,z],[x,base+antenna*.42,z],2.5,1.42);
      detail.rod(0x888785,[x,base+antenna*.39,z],[x,base+antenna,z],.94,.33);
      lamps.ball(0xff855b,x,base+antenna,z,.94,.92,.94,5,3);
    }
  }
  for(let j=0;j<12;j++)for(let i=-9;i<=10;i++){
    const x=i*60+14*rnd(),z=-j*67-126-rnd()*5;
    if(j<2&&Math.abs(x)>229 || j<4&&Math.abs(x)>392)continue;
    if(j>=2&&j<7&&x>-253&&x<289)continue;
    const w=37+18*rnd(),d=38+rnd()*19,h=19+rnd()*(j<2?91:159);
    tower(x,z,w,d,h>64?[[h*.56,1],[h*.84,.89],[h,.72]]:[[h,1]],choose());
  }
  // Step-backs and pinnacles dominate this waterfront before the tall twins.
  for(let j=0;j<4;j++)for(let i=-4;i<=4;i++){
    const x=i*60,z=-j*68-272;
    if(j===0&&[-3,0,3].includes(i)||j===1&&[-1,2].includes(i)||j===2&&[-3,1,4].includes(i)||j===3&&i===0)continue;
    const h=52+rnd()*100;
    tower(x,z,51,55,[[h*.63,1],[h,.77]],choose());
  }
  // 40 Wall, 70 Pine, 20 Exchange and the white slab of One Chase Manhattan.
  tower(-60,-340,61,61,[[85,1],[127,.92],[183,.74],[212,.65],[238,.56]],0xc0a185,40,7);
  tower(122,-340,60,62,[[74,1],[111,.88],[176,.72],[201,.64],[223,.57],[235,.48],[247,.32],[252,.22]],0xdec8aa,false,38);
  tower(0,-272,61,60,[[88,1],[129,.94],[167,.76],[208,.57],[221,.49]],0xd5c5b5);
  tower(-181,-272,60,61,[[89,1],[110,.83],[151,.71],[171,.6]],0xb89d89,18);
  tower(180,-272,59,59,[[73,1],[102,.91],[132,.82],[161,.61]],0xdfcdb4);
  tower(-178,-408,54,54,[[132,1],[178,.74],[201,.56]],0xb4ac9b);
  tower(55,-408,51,53,[[110,1],[161,.71],[194,.55]],0xccb18d);
  tower(240,-408,53,51,[[130,1],[170,.68],[183,.52]],0xe0cdaf);
  tower(0,-476,84,41,[[245,1]],0xc8ccc9);
  for(let i=-6;i<=6;i++)detail.box(0xe6dece,6.45*i,124,-455,1.82,241,2.5);
  // A distant mast peeks through the midtown haze.
  tower(-617,-1752,114,85,[[93,1],[163,.85],[269,.63],[307,.55],[332,.44],[350,.29],[363,.2]],0xc7bcab,false,77);
  for(let i=0;i<19;i++)tower(-1030+56*i,-1542,45,42,[[139+rnd()*151,1]],choose());
  const shoreRing=[[-785,-2050],[-774,-578],[-610,-359],[-435,-197],[-328,-65],[-170,-5],[-31,8],[108,-6],[261,-53],[455,-184],[687,-247],[835,-1650]];
  shore.band(0x675e54,shoreRing.map(([x,z])=>[x,-2,z]),shoreRing.map(([x,z])=>[x,3,z]));
  shoreRing.forEach(([x,z],i)=>{
    const [xx,zz]=shoreRing[(i+1)%shoreRing.length];
    shore.tri(i>2&&i<9?0x65724b:granite,[x,3,z],[xx,3,zz],[0,3,-612]);
    if(i<9){
      const n=Math.floor(Math.hypot(xx-x,zz-z)/28);
      for(let j=0;j<n;j++){
        const a=x+(xx-x)*j/n,b=z+(zz-z)*j/n;
        shore.box(0x413b35,a,5.64,b,.46,5.7,.46);
        lamps.ball(0xffd388,a,8.75,b,.78,.78,.78,5,3);
      }
    }
  });
  for(let i=0;i<118;i++){
    const x=rnd()*513-261;
    grove(shore,rnd,x,-11-rnd()*57-x*x*.00082,3,.79+rnd()*1.21);
  }
  // Castle Clinton and a line of timber finger piers.
  shore.loft(j=>[0x8e654c,0x674633][j],[[3,33,29,-93,-32],[10,33,29,-93,-32],[11.3,33.3,29.3,-93,-32]],20);
  for(const s of [-1,1])for(let j=0;j<6;j++){
    const x=s*(302+68*j),z=-85-j*49;
    shore.box(0x453f39,x,1.23,z,45,4,126);
    shore.box(0xbdac91,x,9,z-11,33,12,81);
    shore.box(0x78675b,x,15,z-11,35,2,85);
    for(let i=-2;i<3;i++)shore.box(0x524b44,x+i*6,8,z+30,4.8,7,1.3);
  }
  g.add(block.mesh('Setbacks and office windows',offices(night)),detail.mesh('Cornices, masts and copper roofs'),shore.mesh('The Battery'),lamps.mesh('Quay lamps',luminous()));
  return g;
}
function coast(night){
  const f=new Forms(),rnd=seeded(27);
  for(const s of [-1,1]){
    const x=s*(s>0?1420:1230);
    f.box(0x6b735b,x+s*660,4,-1500,1320,11,7600);
    for(let j=0;j<72;j++){
      const z=-3520+j*74;
      const xx=x+s*rnd()*291;
      f.box(j%3?0x806f61:0x756d64,xx,10,z,90,21+rnd()*19,63);
      const h=rnd()*84+33;
      f.box(j%2?0xa39280:0x978b81,x+s*(384+rnd()*212),h*.5,z,66,h,64);
      if(j%5===0){
        f.rod(0x855943,[xx,13,z],[xx,67,z],4.36,3.5);
        f.rod(cream,[xx,63,z],[xx,68,z],3.84);
        f.rod(0x645849,[x,4,z],[x,46,z],4.2,3);
        f.rod(0x645849,[x+16*s,36,z],[x-s*44,61,z],2.1,1.55);
        f.rod(0x645849,[x,46,z],[x-s*44,61,z],.46);
      }
    }
  }
  return f.mesh('Brooklyn and New Jersey wharves',offices(night));
}
export function createHarbor(root){
  const group=new T.Group(),night={value:0},city=skyline(night),island=liberty(),shore=coast(night);
  group.name='Upper New York Bay';root.add(group);
  const boats=[makeTug(),makeTug(),makeTug()],routes=bayRoutes(group);
  group.add(city,island,shore,...boats);
  function update(progress,t,views,low,level){
    const p=Math.min(1,Math.max(0,progress));
    city.position.set(124,0,-2000+1350*p);
    island.position.set(-209,0,-820+916*p);
    shore.position.z=1100*p;
    night.value=level;
    routes(p,t,city.position.z,low,level);
    // The camera movement is tied to the journey position. Pausing a
    // panorama or using reduced motion freezes the sweep exactly.
    const reveal=T.MathUtils.smoothstep(p,0,.32);
    views.harbor.eye[0]=6.7-12.4*reveal;
    views.harbor.aim[0]=-24-107*reveal;
    views.harbor.aim[2]=city.position.z*.73;
    views.liberty.aim[2]=island.position.z;
    views.liberty.aim[1]=46.75+3.1*T.MathUtils.smoothstep(p,.33,.68);
    const skylineSweep=T.MathUtils.smoothstep(p,.677,1);
    views.skyline.eye[0]=-6+12*skylineSweep;
    views.skyline.aim[0]=32+92*skylineSweep;
    views.skyline.aim[2]=city.position.z-265;
    boats.forEach((b,i)=>{
      b.visible=!low||i<2;
      driveVessel(b,t+3*i,level);
      const turn=.036*t;
      if(i===2){
        b.position.set(225+84*sin(turn),.18*sin(.96*t+i),city.position.z+285+36*cos(turn));
        b.rotation.set(.013*sin(t*1.4+i),Math.atan2(36*sin(turn),84*cos(turn)),.014*cos(t*1.1+i));
      }else{
        const x=i?109+21*cos(.07*t):-71+10*sin(.081*t);
        const z=i?-659+p*492:-351+p*424;
        b.position.set(x,.18*sin(.96*t+i),z+11*cos(.057*t+i));
        b.rotation.set(.013*sin(t*1.4+i),i?-1.67-.36*sin(.07*t):-1.36+.15*cos(.081*t),.014*cos(t*1.1+i));
      }
    });
    return city.position.z;
  }
  return {group,update};
}
