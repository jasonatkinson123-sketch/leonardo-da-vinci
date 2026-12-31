import * as T from './vendor/three.module.js';

// Small objects have a single set of vertex colours and a movable local origin.
// They are carried in torso space so that a tray stays level while the legs move.
const clay=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x201915});
const box=new T.BoxGeometry(),round=new T.SphereGeometry(1,10,7),down=new T.Vector3(0,-1,0);
const brass=0xe6bb69,ivory=0xfff2cf,black=0x201f23,silver=0xc0ccd0,oak=0x9b4928;
const cloth=0xd0e7df,red=0xb53b32,sea=0x0b5361;
const cache=new Map();
function equipment(key){
  if(cache.has(key))return new T.Mesh(cache.get(key),clay);
  const vertices=[],colors=[],normals=[],indices=[];
  function add(g,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const start=vertices.length/3,c=new T.Color(color),m=new T.Matrix4();
    m.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d));
    const n=new T.Matrix3().getNormalMatrix(m),a=new T.Vector3(),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      a.fromBufferAttribute(p,i).applyMatrix4(m);vertices.push(a.x,a.y,a.z);
      a.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(n).normalize();normals.push(a.x,a.y,a.z);colors.push(c.r,c.g,c.b);
    }
    if(g.index)for(const i of g.index.array)indices.push(start+i);
    else for(let i=0;i<p.count;i++)indices.push(start+i);
  }
  const B=(...a)=>add(box,...a),S=(...a)=>add(round,...a);
  const C=(c,x,y,z,r,h,b=r,rx=0,rz=0)=>add(new T.CylinderGeometry(r,b,h,14),c,x,y,z,1,1,1,rx,0,rz);
  const R=(c,x,y,z,r,thick,rx=0)=>add(new T.TorusGeometry(r,thick,5,18),c,x,y,z,1,1,1,rx);
  function cup(x,y,z){
    C(ivory,x,y,z,.065,.012,.048);C(ivory,x,y+.034,z,.039,.056,.03);
    C(0x512914,x,y+.063,z,.033,.002);R(ivory,x+.043,y+.037,z,.016,.005);
    R(brass,x,y+.054,z,.038,.002,Math.PI/2);
  }
  switch(key){
    case 'book':case 'paper':case 'newspaper':case 'menu':
      for(const k of [-1,1]){
        B(key==='book'?sea:ivory,k*.086,0,0,.175,.018,.22,0,0,.14*k);
        B(ivory,k*.085,.012,0,.164,.012,.207,0,0,.14*k);
        B(k<0?red:sea,k*.089,.023,-.064,.125,.002,.031,0,0,.14*k);
        for(let j=0;j<9;j++)B(0x86684a,k*.09,.023,-.025+.013*j,.124-(j%3)*.01,.002,.003,0,0,.14*k);
      }break;
    case 'tray':
      C(silver,0,0,0,.206,.017,.194);R(brass,0,.008,0,.201,.008,Math.PI/2);
      cup(-.098,.017,-.044);cup(.06,.017,.073);
      C(silver,.083,.086,-.075,.038,.137,.042);C(brass,.16-.077,.156,-.075,.039,.013,.042);
      C(black,.083,.167,-.075,.015,.014);C(silver,.031,.114,-.075,.011,.082,.02,0,.56);
      R(silver,.132,.09,-.075,.034,.009);
      break;
    case 'cup':case 'coffee':cup(0,0,0);break;
    case 'glass':
      C(ivory,0,0,0,.038,.012);C(silver,0,.044,0,.005,.089);
      C(0xfad497,0,.123,0,.035,.088,.012);R(ivory,0,.166,0,.034,.003,Math.PI/2);break;
    case 'binoculars':
      B(black,0,0,0,.091,.045,.05);
      for(const k of [-1,1]){
        C(black,k*.046,0,0,.04,.109,.027,Math.PI/2);
        C(brass,k*.046,0,.046,.041,.01,.041,Math.PI/2);
        C(sea,k*.046,0,.056,.034,.004,.034,Math.PI/2);
      }break;
    case 'camera':
      B(black,0,0,0,.155,.092,.064);B(silver,0,.043,0,.157,.021,.068);
      B(silver,-.012,.06,0,.054,.021,.052);C(brass,.055,.06,0,.011,.014);
      C(silver,0,0,.057,.04,.056,.04,Math.PI/2);C(black,0,0,.088,.036,.012,.036,Math.PI/2);
      C(0x24435a,0,0,.096,.024,.007,.027,Math.PI/2);S(ivory,.009,.009,.1,.006,.006,.003);break;
    case 'towel':
      for(let i=0;i<3;i++){
        B(i===1?cloth:ivory,0,i*.052,0,.339,.052,.208);
        B(sea,0,i*.052,.106,.341,.012,.004);
      }break;
    case 'case':case 'suitcase':case 'bag':
      B(0x713820,0,-.19,0,.17,.28,.44);R(oak,0,-.045,0,.055,.012);
      for(const k of [-1,1])B(brass,0,-.19,k*.135,.18,.285,.016);
      B(ivory,-.088,-.156,.034,.004,.074,.108,.21);
      break;
    case 'ball':S(0xef6147,0,0,0,.145,.145,.145);C(ivory,0,0,0,.146,.053);break;
    case 'trumpet':
      C(brass,0,0,.18,.012,.365,.012,Math.PI/2);
      C(brass,0,0,.41,.072,.122,.013,Math.PI/2);
      C(0x81421a,0,0,.472,.065,.002,.064,Math.PI/2);
      R(brass,0,0,.473,.07,.004);
      C(brass,0,-.066,.205,.011,.264,.011,Math.PI/2);
      for(let j=0;j<3;j++){
        C(brass,0,-.03,.139+j*.028,.011,.142);
        C(ivory,0,.043,.139+j*.028,.008,.006);
      }
      for(const z of [.081,.327])C(brass,0,-.033,z,.011,.072);
      break;
    case 'accordion':
      B(black,0,0,0,.446,.304,.164);
      for(let j=-7;j<=7;j++)B(j%2?0x94412a:brass,j*.017,0,0,.009,.304,.172);
      for(const k of [-1,1])B(red,k*.19,0,0,.119,.303,.182);
      for(let i=0;i<15;i++){
        B(ivory,-.19,-.136+i*.019,.094,.091,.017,.01);
        if(i%3)B(black,-.167,-.126+i*.019,.105,.045,.009,.012);
        S(ivory,.188,-.125+i*.018,.092,.006,.006,.006);
      }break;
    case 'bass':case 'violin':{
      const small=key==='violin',scale=small?.386:1;
      S(oak,0,-.07,0,.277,.295,.13);S(oak,0,.25,0,.223,.235,.122);
      S(0xb5642f,0,.073,.012,.19,.32,.11);
      for(const k of [-1,1])S(black,k*.122,.056,.118,.011,.084,.006,0,0,k*.18);
      B(black,0,.57,.062,.068,1.03,.083);B(oak,0,1.103,.052,.092,.155,.082);
      B(ivory,0,-.058,.15,.125,.071,.018);
      for(let j=0;j<4;j++){
        B(silver,(j-1.5)*.015,.432,.161,.003,1.36,.003);
        C(black,(j%2?1:-1)*.057,1.034+j*.036,.051,.017,.061,.017,0,Math.PI/2);
      }
      if(!small)C(silver,0,-.47,0,.009,.24);
      for(let j=0;j<vertices.length;j++)vertices[j]*=scale;
      break}
    case 'bow':B(oak,0,0,0,.69,.011,.011);B(ivory,0,.015,0,.686,.006,.006);B(black,-.289,.006,0,.079,.022,.012);break;
    case 'drink':case 'shaker':
      C(silver,0,0,0,.048,.172,.037);C(silver,0,.106,0,.024,.045,.049);C(brass,0,.139,0,.022,.021);break;
    case 'cigarette':
      C(ivory,0,0,.047,.0038,.094,.0038,Math.PI/2);C(0xe27c38,0,0,.096,.004,.006,.004,Math.PI/2);break;
  }
  const geo=new T.BufferGeometry();
  for(const [key,data] of [['position',vertices],['normal',normals],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
  geo.setIndex(indices);cache.set(key,geo);return new T.Mesh(geo,clay)
}
// Analytic two-link reach. Wrist, elbow and shoulder are all in chest space.
const goal=new T.Vector3(),pole=new T.Vector3(),elbow=new T.Vector3(),v=new T.Vector3(),inverse=new T.Quaternion();
function reach(r,left,x,y,z,out=.6){
  const arm=left?r.leftArm:r.rightArm,fore=left?r.leftForearm:r.rightForearm;
  goal.set(x,y,z).sub(arm.position);
  const dist=Math.max(.05,Math.min(.617,goal.length())),a=.304,b=.316;
  goal.normalize();pole.set((left?1:-1)*out,-1,-.22);pole.addScaledVector(goal,-pole.dot(goal)).normalize();
  const u=(dist*dist+a*a-b*b)/(2*dist);
  elbow.copy(goal).multiplyScalar(u).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-u*u)));
  arm.quaternion.setFromUnitVectors(down,v.copy(elbow).normalize());
  v.copy(goal).multiplyScalar(dist).sub(elbow).normalize();
  fore.quaternion.setFromUnitVectors(down,v.applyQuaternion(inverse.copy(arm.quaternion).invert()));
}
export function kit(r,p){
  const key=p.prop;
  const m=key?equipment(key):null;
  if(m&&m.geometry.getAttribute('position').count)r.chest.add(m);
  const bow=key==='violin'?equipment('bow'):null;
  if(bow)r.chest.add(bow);
  const hold=(x,y,z)=>{reach(r,true,x,y,z);reach(r,false,-x,y,z)};
  return function animate(t,wave=0){
    const beat=Math.sin(4.45*t+p.id),drift=Math.sin(t*.94+p.id*1.77);
    if(p.action==='waltz'){
      const k=p.leader?1:-1;
      // Both partners aim at the same moving point beside their orbit.
      // Undo body sway and height variation before solving the arm reach.
      v.set(.47*k,1.235+.021*Math.sin(4.45*t),.293).divideScalar(r.root.scale.x)
        .sub(r.hips.position).sub(r.chest.position)
        .applyQuaternion(inverse.copy(r.chest.quaternion).invert());
      reach(r,k>0,v.x,v.y,v.z,.92);
      reach(r,k<0,-.193*k,p.leader?.144:.339,.566,1.7);return;
    }
    switch(key){
      case 'newspaper':case 'menu':case 'book':case 'paper':
        m.position.set(0,.046,.334);m.rotation.x=-.75+.035*drift;
        hold(.169,.03,.324);r.head.rotation.x+=.25;break;
      case 'tray':case 'towel':
        m.position.set(.032,.085,.344);reach(r,true,.166,.048,.36);reach(r,false,-.113,.046,.335);break;
      case 'glass':case 'cup':case 'coffee':{
        const lift=key==='glass'?0:Math.max(0,Math.sin(.73*t+p.id))**5;
        const y=.06+.387*lift,z=.32-.116*lift;
        m.position.set(-.127+.116*lift,y,z);m.rotation.x=-lift*.24;
        reach(r,false,m.position.x-.05,y+.021,z);break}
      case 'case':case 'suitcase':case 'bag':
        m.position.set(-.304,-.197,.044+.059*drift);reach(r,false,-.297,-.19,m.position.z);break;
      case 'binoculars':case 'camera':{
        const y=.247+.266*Math.max(0,drift)**2;
        m.position.set(0,y,.196);hold(.089,y,.197);break}
      case 'ball':{
        // A short two-handed toss on the Lido, with a soft catch.
        const u=p.key==='lido-child'?(t+.8)%4.8-.2:3,dt=u-.37;
        const flight=Math.max(0,.37*.37-dt*dt)*4.905/r.root.scale.y;
        const scoop=.09*(Math.exp(-u*u*120)+Math.exp(-((u-.74)**2)*120));
        m.position.set(0,.041+flight+scoop,.303);
        m.rotation.z=Math.max(0,Math.min(u,.74))*8.49;
        hold(.136,.04+scoop+.084*Math.min(flight,1),.288);
        r.head.rotation.x-=.34*flight;
        break;
      }
      case 'trumpet':
        m.position.set(0,.494,.108);m.rotation.x=.14+.045*drift;
        reach(r,true,.039,.435,.255);reach(r,false,-.023,.511+.004*beat,.273);break;
      case 'accordion':
        m.position.set(0,.177,.24);m.scale.x=1+.104*drift;
        hold(.237*m.scale.x,.166,.322);break;
      case 'bass':
        m.position.set(.137,-.469,.319);m.rotation.y=-.32;
        reach(r,true,.165,.309+.071*drift,.426);reach(r,false,.04,-.146+.03*beat,.415);break;
      case 'violin':
        m.position.set(.087,.419,.184);m.rotation.set(1.47,0,-.62);
        bow.position.set(-.033+.121*beat,.503,.277);bow.rotation.set(0,-.51,.16);
        reach(r,false,bow.position.x-.225,.46,.169);
        reach(r,true,.267,.393,.412);break;
      case 'piano':
        reach(r,true,.16+.05*drift,.368+.012*beat,.585);
        reach(r,false,-.13+.061*drift,.368-.009*beat,.585);break;
      case 'drink':case 'shaker':m.position.set(0,.183+.051*beat,.307);m.rotation.z=.25*beat;hold(.076,m.position.y,.307);break;
      case 'cigarette':m.position.set(-.138,.122,.249);reach(r,false,-.14,.123,.23);break;
    }
    if(wave>0&&!key&&p.action!=='recline'){
      const q=r.rightArm.quaternion.clone(),f=r.rightForearm.quaternion.clone();
      reach(r,false,-.362+.082*Math.sin(t*6),.571,.24,1.65);
      r.rightArm.quaternion.slerp(q,1-wave);r.rightForearm.quaternion.slerp(f,1-wave);
    }
  }
}
