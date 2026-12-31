import * as T from './vendor/three.module.js';
import {Forms,luminous,tau} from './crossing-forms.js';
import {trailingWash,driveVessel} from './crossing-life.js';

const iron=0x343c41,green=0x58756f,cream=0xe7d9b9,granite=0xab9173,rock=0x817365;
const {sin,cos}=Math;

// A side-on glimpse past the eastern end of the Battery. The paired Gothic
// openings are cut into both masonry towers, with stays and a suspended deck.
function eastRiver(){
  const f=new Forms(),lamps=new Forms(),group=new T.Group();
  group.name='East River • Brooklyn Bridge';
  const cable=(a,b,r=.48,c=iron)=>f.rod(c,a,b,r,r,4);
  for(const x of [-244,244]){
    f.box(rock,x,3,0,27,10,58);
    f.box(granite,x,21,0,23,27,52);
    f.box(rock,x,34,0,23,3,53);
    for(const z of [-21,0,21]){
      f.box(granite,x,57,z,18,49,8.3);
      f.box(rock,x,79,z,20,1.7,9.2);
      f.box(cream,x,83,z,18,1.21,8.9);
    }
    for(const sign of [-1,1]){
      const z=sign*10.5;
      for(const side of [-1,1]){
        const l=z+side*6.6;
        f.quad(granite,[x-8.97,58,l],[x-8.97,73,z],[x-8.97,79,z],[x-8.97,79,l]);
        f.quad(granite,[x+8.97,58,l],[x+8.97,73,z],[x+8.97,79,z],[x+8.97,79,l]);
        f.quad(rock,[x-9,58,l],[x-9,73,z],[x+9,73,z],[x+9,58,l]);
      }
    }
    f.box(granite,x,80.9,0,18,3.8,47);
    f.box(cream,x,83.2,0,19,1.34,48);
    f.box(granite,x,85,0,14,3.21,19);
    f.rod(iron,[x,86,0],[x,99,0],.3);
    f.box(0xb64b35,x+4.1,96.5,0,8.11,4.6,.32);
    f.box(0x3e5464,x+1.8,97.6,.2,3.6,2.3,.35);
    for(let s=-1;s<=1;s+=2){
      for(let k=1;k<=7;k++)cable([x,81,18],[x+s*k*24,38,18],.26);
    }
  }
  f.box(0x5d5751,0,36.7,0,1010,4,36);
  for(const z of [-17,17]){
    f.box(0x987b56,0,39.17,z,1010,1.87,2.26);
    for(let i=-40;i<40;i++){
      const curve=j=>[12.2*j,43+39*(j/20-Math.round(j/40)*2)**2,z];
      const a=curve(i),b=curve(i+1);
      cable(a,b,.78,0x65594d);
      cable(a,[a[0],38,z],.25);
      if(i%5===0)lamps.box(0xffdea4,a[0],41,z,1.6,1.34,1.4);
    }
  }
  group.add(f.mesh('Granite towers and cable spans'),lamps.mesh('Bridge lamps',luminous()));
  return group;
}

// A municipal double-ended ferry. Open galleries run between the matching
// pilothouses, allowing the ferry to reverse at its slip without turning.
function ferry(){
  const f=new Forms(),lights=new Forms(),boat=new T.Group();
  const orange=0xe48734,deck=0xe9b362;
  boat.name='Staten Island • double-ended ferry';
  const waterline=a=>[Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),.58),Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.55)];
  f.loft(j=>[iron,0x1c282f,orange,iron][j],[[-2,42,7.2],[.85,44.7,9.03],[2.86,45,9.44],[3.69,45,9.45],[4.16,45.42,9.58]],28,'y',waterline);
  f.box(orange,0,5.81,0,63,3.46,14.3);
  for(const y of [7.6,11.1]){
    f.box(deck,0,y,0,68,.62,17.54);
    f.box(iron,0,y-.38,0,66,.23,16.77);
    for(const s of [-1,1]){
      const z=8.44*s;
      f.box(orange,0,y-2.59,z,64,1.18,.29);
      f.box(iron,0,y-1.91,z,64,.15,.24);
      for(let j=-11;j<=11;j++){
        f.box(deck,2.82*j,y-1.29,z,.22,2.41,.23);
        f.box(iron,2.82*j,y-1.35,z*.859,2.36,1.41,.27);
      }
    }
  }
  f.box(orange,0,9.07,0,43,3.4,10.2);
  for(const s of [-1,1]){
    const x=s*26;
    f.box(orange,x,12.84,0,9,3.32,9.82);
    f.box(iron,x,13.45,0,9.17,1.38,10.05);
    f.box(deck,x,14.58,0,10.2,.48,10.5);
    for(let i=-2;i<=2;i++)f.box(orange,x+i*1.95,13.45,0,.22,1.7,10.2);
    f.rod(iron,[x,14.69,0],[x,20.53,0],.124);
    f.rod(iron,[x,18.37,-2.35],[x,18.37,2.35],.096);
    lights.ball(0xffdb9f,x,20.63,0,.25,.24,.25,5,3);
    f.loft(j=>[orange,cream,iron][j],[[11.1,2.19,1.92,9*s],[15.69,2.19,1.92,9*s],[16.37,2.19,1.92,9*s],[17.38,2.19,1.92,9*s]],10);
    for(let k=-2;k<=2;k++)f.ball(cream,k*7.8,11.93,s*6.95,3.5,.76,1.29,8,4);
  }
  boat.add(f.mesh('Ferry galleries and wheelhouses'),lights.mesh('Mast lamps',luminous()),trailingWash(90,16.5));
  return boat;
}
function buoy(red){
  const f=new Forms(),lamp=new Forms(),g=new T.Group(),c=red?0xe34929:0x1d8466;
  g.name='Channel buoy';
  f.loft(j=>[iron,c,c,iron][j],[[-.52,1.32,1.32],[.15,1.34,1.34],[.63,1.34,1.34],[1.11,.84,.84],[1.26,.84,.84]],12);
  for(let i=0;i<4;i++){
    const a=i*tau/4;
    f.rod(c,[cos(a)*.79,1.25,sin(a)*.79],[cos(a)*.36,3.59,sin(a)*.36],.087);
    f.rod(c,[cos(a)*.79,1.25,sin(a)*.79],[cos(a+tau/4)*.36,3.59,sin(a+tau/4)*.36],.053);
  }
  f.loft(c,[[3.37,.53,.53],[3.63,.53,.53],[4.26,red?.23:.53,red?.23:.53]],9);
  lamp.ball(red?0xff6536:0x66fcbc,0,4.39,0,.26,.25,.26,6,3);
  const bulb=lamp.mesh('Beacon',luminous());
  g.add(f.mesh('Fairway marker'),bulb);
  return g;
}
export function bayRoutes(group){
  const ferryboat=ferry(),edge=eastRiver();
  const marks=[buoy(false),buoy(true),buoy(false),buoy(true)];
  group.add(ferryboat,edge,...marks);
  return function update(p,t,cityZ,low,night){
    edge.position.set(1085,0,cityZ-274);
    edge.rotation.y=-.3;
    // The ferry crosses the fairway farther north than the escort tugs.
    const arc=.014*t;
    ferryboat.position.set(96+428*sin(arc),.106*sin(t*1.46),cityZ+155+42*cos(arc));
    ferryboat.rotation.set(.009*cos(t),cos(arc)>0?.045:Math.PI-.045,.005*sin(t*1.21));
    driveVessel(ferryboat,t,night);
    marks.forEach((g,i)=>{
      const side=i%2?1:-1;
      const z=-590+i*112+p*531;
      g.position.set(side*(42+11*i),.22*sin(t*1.32+i),z);
      g.rotation.set(.09*sin(t*1.6+i),i,.085*cos(t*1.9+i));
      g.children[1].visible=(t+.45*i)%4.3<.91;
      g.visible=!low||z<155;
    });
  };
}
