// Passenger silhouettes, cut on elliptical cross-sections. One draw per
// articulated part, including its tailoring, trim, fingers and footwear.
import * as T from './vendor/three.module.js';
import {portrait} from './portraits.js';

const pi=Math.PI,tau=2*pi,{sin,cos,abs,sqrt,atan2,acos}=Math;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const light=(c,f)=>new T.Color(c).multiplyScalar(f);
const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const ink=0x202536,ivory=0xfff3db,gold=0xd9aa5e,sole=0x271e25;
const lengths=[.426,.425];

function build(parent,x=0,y=0,z=0){
  const part=new T.Mesh(new T.BufferGeometry(),fabric);
  part.position.set(x,y,z);parent.add(part);
  const p=[],rgb=[],indices=[];
  const vertex=(x,y,z,c,f=1)=>{
    p.push(x,y,z);rgb.push(c.r*f,c.g*f,c.b*f);
    return p.length/3-1;
  };
  // From hem to collar, each ring's dimensions are half-widths. Rings
  // may be offset fore and aft to shape a lapel, sleeve, instep or heel.
  function cut(color,rings,N=8,cx=0,cz=0){
    const c=new T.Color(color),base=p.length/3;
    rings.forEach(([h,w,d,z=0,x=0,tone=1],i)=>{
      for(let j=0;j<N;j++){
        const a=tau*j/N,now=vertex(cx+x+w*sin(a),h,cz+z+d*cos(a),c,tone);
        const next=j<N-1?now+1:now-N+1;
        if(i)indices.push(now-N,next-N,now,next-N,next,now);
      }
    });
    const end=base+(rings.length-1)*N;
    for(let j=1;j<N-1;j++)indices.push(base,base+j+1,base+j,end,end+j,end+j+1);
    return base;
  }
  function patch(color,...points){
    const c=new T.Color(color),first=p.length/3;
    for(const v of points)vertex(...v,c);
    for(let i=2;i<points.length;i++)indices.push(first,first+i-1,first+i);
  }
  const bead=(color,x,y,z,w,h=w,d=w,n=5)=>cut(color,[
    [y-h,w*.36,d*.36,0,0,.72],[y,w,d],[y+h,w*.36,d*.36]
  ],n,x,z);
  function finish(){
    const g=part.geometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(indices);g.computeVertexNormals();
    return part;
  }
  return {part,cut,patch,bead,finish};
}

// The skirt follows both knees. In a seat it lies over the thighs, then
// falls over the front of the cushion. On foot the folds open with the stride.
function skirt(hips,color,full,accent){
  const count=24,cut=build(hips),hem=full?.78:.536;
  const base=[[.132,.147,.109],[.035,.188,.135],[-.09,.208,.153],
    [-.235,.224,.174],[-.383,.246,.185],[-hem+.047,full?.325:.26,full?.246:.192],
    [-hem+.018,full?.335:.267,full?.256:.201],[-hem,full?.34:.27,full?.26:.204]];
  const seat=[[.132,.147,.111,0,0],[.033,.195,.141,.017,.28],
    [.012,.204,.129,.127,1.47],[.004,.199,.118,.264,1.55],
    [.001,.194,.115,.365,1.4],[-.057,.191,.128,.431,.56],
    [full?-.338:-.176,.189,.118,.45,.03],[full?-.37:-.205,.188,.118,.45,0]];
  const rows=base.length;
  cut.cut(color,base.slice().reverse(),count);
  const mesh=cut.finish(),geo=mesh.geometry,pos=geo.attributes.position;
  // Omit the end caps to keep the hem open even in the batched geometry.
  geo.setIndex(Array.from(geo.index.array.subarray(0,(rows-1)*count*6)));
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,-.32,0),.88);
  pos.setUsage(T.DynamicDrawUsage);
  const hue=new T.Color(accent);
  for(let j=0;j<count;j++){
    const a=tau*j/count;
    if(full)geo.attributes.color.setXYZ(j,hue.r,hue.g,hue.b);
    for(let k=0;k<rows;k++){
      const c=geo.attributes.color,idx=j+k*count,m=.92+.08*cos(8*a);
      c.setXYZ(idx,c.getX(idx)*m,c.getY(idx)*m,c.getZ(idx)*m);
    }
  }
  let prev='';
  return (sitting,delta,bend,zStep,time,sway)=>{
    const key=sitting?'seat'+bend:sway?'move':'still';
    if(key===prev&&key!=='move')return;
    prev=key;
    for(let i=0;i<rows;i++){
      const [h,w,d,z=0,tilt=0]=sitting?seat[i]:base[i],t=i/(rows-1);
      for(let j=0;j<count;j++){
        const theta=tau*j/count,s=sin(theta),c=cos(theta);
        const ripple=1+t*.057*cos(8*theta+.33*sin(time)*sway);
        const X=w*s*ripple,D=d*c*ripple,idx=(rows-1-i)*count+j;
        if(sitting){
          const f=clamp(z/.426,0,1);
          pos.setXYZ(idx,X,h+D*sin(tilt)+bend*f,z+D*cos(tilt)+.16*bend*f);
        }else{
          const wave=clamp((.09-h)/.58,0,1);
          const spread=abs(delta)*.29*wave;
          const sideShift=wave*delta*clamp(s*1.4,-1,1)*.23;
          pos.setXYZ(idx,X+t*t*sway*sin(time)*.02,
            h+t*t*sway*(.013*sin(3*theta+time)+.018),
            zStep*wave+D+sideShift+c*spread);
        }
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
  };
}

export function makeFigure(person){
  const {id=0,child=false,female=false,skin=0xc78661,cloth=0x34516a,
    bottoms=ink,accent=0xb4463d,outfit='casual',role='passenger'}=person;
  const dress=outfit==='dress'||outfit==='gown',formal=outfit==='gown';
  const bathing=outfit==='swim',casual=outfit==='casual';
  const service=outfit==='uniform'||['officer','captain','waiter','steward','bartender'].includes(role);
  const nautical=role==='officer'||role==='captain',jacket=outfit==='suit'||service||role==='musician';
  const neckwear=service||role==='musician';
  const bare=!jacket&&(formal||bathing&&!child||dress&&id%2===0);
  const shortLeg=bathing||child&&casual;
  const shorts=bathing&&female?cloth:bottoms;
  const shoes=service?ink:dress&&id%2?light(accent,.51):casual&&id%2?0xe5d7b8:0x312a2b;
  const root=new T.Group(),scale=(person.height|| (child?1.28:female?1.66:1.76))/1.76;
  root.scale.setScalar(scale);
  const size=child?.94:female?.95:1;
  const waist=female&&!child?.138:child?.138:.156;
  const H=build(root,0,.936,0),hips=H.part;
  const C=build(hips,0,.14,0),chest=C.part;
  const S=new T.Group();S.position.set(0,.449,.01);chest.add(S);
  const head=portrait(person);S.add(head);
  if(child){head.scale.setScalar(1.115);head.position.y=-.013}
  C.cut(skin,[ [.344,.054,.051,0,0,.67],[.395,.044,.042,.006,0,.77],[.454,.043,.045,.009],[.505,.044,.042,.01] ],8);
  const chestShape=[
    [-.061,waist+.012,.107,-.002,0,.75],[-.004,waist,.1],
    [.078,waist+.002,.109,.002],[.19,.169*size,.123,.006],
    [.259,.185*size,.125,.008],[.322,.197*size,.111,.003],
    [.355,.181*size,.094],[.382,.119*size,.077],[.401,.061,.054,.004]
  ];
  const shoulder=bare?skin:cloth;
  if(bare){
    C.cut(shoulder,[[.27,.182*size,.103],[.321,.194*size,.105],[.355,.177*size,.088],[.382,.12,.07],[.4,.056,.045]],10);
    C.cut(cloth,[...chestShape.slice(0,5),[.303,.192*size,.122,.003],[.318,.19*size,.119]],12);
    for(const s of [-1,1]){
      // Wide straps rise over the cap of the shoulder.
      const a=.105*s,b=.146*s;
      C.patch(cloth,[a,.299,.107],[b,.299,.082],[b,.364,.047],[a,.384,.044]);
      C.patch(cloth,[a,.384,.044],[b,.364,.047],[b,.364,-.047],[a,.384,-.044]);
      C.patch(cloth,[a,.384,-.044],[b,.364,-.047],[b,.29,-.079],[a,.29,-.099]);
    }
  }else C.cut(cloth,chestShape,12);
  // Waist, waistband and jacket tail.
  H.cut(dress||jacket?cloth:shorts,[[-.068,.142,.102,0,0,.77],[-.012,.182*size,.127,-.011],[.066,.18*size,.125,-.009],[.15,waist+.003,.102]],10);
  if(jacket){
    C.cut(cloth,[[-.194,.199*size,.14,-.006],[-.116,.192*size,.139,-.006],[-.061,waist+.019,.112],[.028,waist+.005,.105]],12);
    const shirt=ivory,lapel=light(cloth,.69);
    for(const s of [-1,1]){
      // Fold the shirtfront along the bust. A single flat triangle would
      // disappear inside the jacket when seen from above the piano.
      C.patch(shirt,[0,.397,.064],[.077*s,.38,.069],[.06*s,.329,.113],[0,.329,.124]);
      C.patch(shirt,[0,.329,.124],[.06*s,.329,.113],[.045*s,.258,.133],[0,.258,.139]);
      C.patch(shirt,[0,.258,.139],[.045*s,.258,.133],[.021*s,.181,.133],[0,.181,.135]);
      C.patch(shirt,[0,.181,.135],[.021*s,.181,.133],[0,.105,.123]);
      C.patch(lapel,[.054*s,.274,.131],[.107*s,.293,.108],[.133*s,.288,.098],[.076*s,.185,.124],[.022*s,.18,.132]);
      C.patch(lapel,[.022*s,.18,.132],[.076*s,.185,.124],[0,.056,.119],[0,.104,.126]);
      C.patch(cloth,[.073*s,.385,.063],[.135*s,.349,.084],[.099*s,.308,.119],[.05*s,.28,.134]);
      C.patch(shirt,[.018*s,.373,.102],[.065*s,.393,.066],[.081*s,.337,.107],[.045*s,.296,.14]);
      if(neckwear){
        C.patch(nautical?ink:accent,[.001*s,.354,.123],[.063*s,.373,.119],[.059*s,.315,.141],[.001*s,.331,.137]);
        C.bead(nautical?gold:ivory,s*.051,.146,.122,.008);
        C.bead(nautical?gold:ivory,s*.051,.067,.106,.008);
        C.bead(nautical?gold:ivory,s*.051,-.025,.105,.008);
      }
      if(nautical){
        C.patch(ink,[.074*s,.4,-.034],[.176*s,.368,-.034],[.176*s,.368,.036],[.074*s,.4,.036]);
        for(let i=0;i<3;i++){
          const x=.121+i*.015,y=.392-i*.0048;
          C.patch(gold,[x*s,y,-.035],[(x+.008)*s,y-.003,-.035],[(x+.008)*s,y-.003,.036],[x*s,y,.036]);
        }
      }
    }
    if(!neckwear){
      C.patch(accent,[-.012,.341,.134],[0,.365,.114],[.012,.341,.134],[.026,.228,.149],[-.025,.228,.149]);
      C.patch(accent,[-.025,.228,.149],[.026,.228,.149],[0,.097,.132]);
      for(const h of [.055,-.045])C.bead(gold,0,h,.122,.008);
    }else C.bead(ink,0,.343,.134,.017,.021,.016);
    C.patch(jacket&&!service?accent:gold,[.095,.22,.12],[.104,.244,.123],[.123,.228,.108],[.148,.245,.093],[.149,.22,.086]);
  }else if(dress){
    C.cut(accent,[[-.006,waist+.016,.11],[.027,waist+.01,.108]],12);
    C.bead(gold,.022,.012,.112,.022,.014,.004);
    if(formal||id%2===0){
      for(let j=-5;j<=5;j++){
        const u=j/5;
        C.bead(ivory,.088*u,.324+.056*u*u,.121-.063*u*u,.009);
      }
      C.bead(accent,0,.308,.127,.01,.015,.009);
    }else for(const s of [-1,1]){
      C.patch(ivory,[0,.308,.134],[s*.108,.337,.101],[s*.062,.402,.044],[s*.009,.384,.086]);
    }
  }else if(!bathing||child){
    for(const s of [-1,1]){
      C.patch(ivory,[0,.319,.121],[s*.094,.319,.105],[s*.065,.4,.059],[s*.006,.387,.086]);
    }
    for(let i=0;i<3;i++)C.bead(ivory,0,.291-i*.034,.136,.006);
    if(id%3===0||child)for(let i=0;i<3;i++)C.cut(accent,[[.107+i*.043,.172*size,.132,.003],[.122+i*.043,.174*size,.133,.003]],10);
    H.cut(sole,[[.116,waist+.016,.119],[.142,waist+.014,.111]],10);
    H.bead(gold,0,.13,.116,.025,.016,.004);
  }
  H.finish();C.finish();
  const rig={root,hips,chest,head};
  const drape=dress?skirt(hips,cloth,formal,accent):null;
  const limbs=[];
  for(const side of [-1,1]){
    const prefix=side===1?'left':'right';
    const shoulderX=female?.182:.198;
    const A=build(chest,shoulderX*side,.355,0),B=build(A.part,0,-.304,0),D=build(B.part,0,-.259,0);
    const L=build(hips,.089*side,0,0),K=build(L.part,0,-lengths[0],0),F=build(K.part,0,-lengths[1],0);
    const upper=jacket?.063:bare?.047:.056;
    const sleeve=jacket?cloth:skin;
    if(!jacket)A.cut(skin,[[-.344,.024,.024],[-.299,.041,.042],[-.16,.049,.053,.006],[-.057,.055,.056],[.023,.044,.046],[.039,.022,.022]],7);
    if(!bare){
      A.cut(cloth,[
        jacket?[-.328,.048,.049]:[-.173,.059,.061],
        jacket?[-.269,.051,.054]:[-.147,.063,.065],
        [-.086,upper,.068],[-.015,upper,.061],[.027,.047,.052],[.047,.028,.031]
      ],8);
      if(!jacket)A.cut(accent,[[-.174,.06,.062],[-.157,.062,.064]],8);
    }
    B.cut(sleeve,jacket?
      [[-.243,.045,.045],[-.204,.044,.045],[-.084,.05,.053],[.002,.051,.051],[.024,.039,.039]]:
      [[-.278,.024,.023],[-.225,.027,.029],[-.091,.041,.043],[.004,.04,.042],[.023,.028,.025]],7);
    if(jacket){
      B.cut(ivory,[[-.264,.038,.039],[-.24,.043,.044]],7);
      if(nautical)for(let k=0;k<(role==='captain'?4:3);k++){
        const y=-.22+k*.021,r=.046+k*.001;
        B.cut(gold,[[y,r,r+.001],[y+.01,r,r+.001]],7);
      }
    }else if(!child&&side===1){
      B.cut(dress?gold:sole,[[-.235,.031,.032],[-.213,.032,.033]],7);
      if(!dress)B.bead(gold,.03,-.224,.003,.004,.015,.014);
    }
    // Rounded knuckles and a separate curled thumb read even at rail distance.
    const handColor=formal&&id%3===1?ivory:skin;
    D.cut(handColor,[[-.159,.009,.016,-.011,-.027*side,.77],[-.137,.016,.029,-.009,-.019*side],
      [-.098,.019,.036,-.001,-.005*side],[-.058,.023,.042,.003],[-.012,.023,.028],[.019,.024,.025]],6);
    D.cut(handColor,[[-.1,.009,.009,.043,-.029*side],[-.089,.012,.013,.045,-.021*side],[-.058,.016,.019,.035,-.012*side],[-.03,.012,.016,.016]],5);
    const legColor=dress||shortLeg?skin:bottoms;
    L.cut(dress?cloth:legColor,[
      [-.48,.037,.035],[-.427,dress?.057:.070,dress?.061:.072,.004],
      [-.341,dress?.062:.071,dress?.067:.076],[-.159,.083,.092,.001],[-.043,.091,.109,-.011],[.051,.083,.083,-.009]
    ],8);
    if(shortLeg){
      const end=child?-.344:-.231;
      L.cut(shorts,[[end,.09,.097],[end+.035,.089,.1],[-.065,.095,.12,-.009],[.042,.09,.107,-.011]],8);
      L.cut(accent,[[end,.092,.1],[end+.022,.091,.101]],8);
    }
    K.cut(legColor,dress||shortLeg?
      [[-.45,.03,.034],[-.365,.035,.038,-.009],[-.16,.056,.063,-.015],[-.049,.048,.054],[.009,.055,.055],[.04,.043,.04]]:
      [[-.442,.067,.084,.012],[-.409,.065,.073],[-.259,.064,.076,-.01],[-.111,.07,.08,-.009],[.023,.068,.072]],8);
    const pump=dress&&!child;
    // Shoe profile narrows at the heel, gives room over the instep and
    // comes back to a rounded toe. The bottom of the sole is y = -.085.
    F.cut(sole,[[-.085,.049,.128,.06],[-.068,.053,.132,.06]],8);
    F.cut(shoes,[[-.069,.053,.134,.06],[-.04,.052,.125,.059],
      [-.025,.046,.105,.042],[.004,.043,.063,.011],[pump?.009:.031,.04,.053,.001]],8);
    if(!pump&&casual&&!child){
      F.patch(ivory,[-.029,.002,.067],[.029,.002,.067],[.037,-.017,.125],[-.037,-.017,.125]);
    }
    const limb={side,arm:A.finish(),forearm:B.finish(),hand:D.finish(),leg:L.finish(),shin:K.finish(),foot:F.finish()};
    for(const key of ['arm','forearm','hand','leg','shin','foot'])rig[prefix+key[0].toUpperCase()+key.slice(1)]=limb[key];
    limbs.push(limb);
  }

  const blink=head.userData.blink;
  let lastBlink=0;
  const adultSeat=person.seat??person.seatHeight??.585;
  // Contact phase. Stance feet travel backward at exactly walking speed.
  // The cubic return matches that velocity at toe-off and at heel strike.
  function gait(l,u,stride){
    const a=.59,d=clamp((u-a)/(1-a),0,1),heel=sin(d*pi);
    const f=u<a?(a/2-u):(-a/2+a*d*d*(3-2*d)-(1-a)*d*(1-d)*(1-2*d));
    l.z=f*stride;
    l.angle=.32*heel*(1-1.8*d)+.23*heel*sin(d*tau);
    l.y=.085+.127*heel*heel+.164*Math.max(0,sin(l.angle));
  }
  const reach=.85;
  function plant(l){
    const y=hips.position.y-l.y,z=l.z,h=clamp(Math.hypot(y,z),.02,.851);
    const bend=acos(clamp((lengths[0]**2+h*h-lengths[1]**2)/(2*lengths[0]*h),-1,1));
    const pitch=-atan2(z,y)-bend;
    const knee=acos(clamp((h*h-lengths[0]**2-lengths[1]**2)/(2*lengths[0]*lengths[1]),-1,1));
    l.leg.rotation.x=pitch;l.shin.rotation.x=knee;l.foot.rotation.x=l.angle-pitch-knee;
  }
  rig.pose=(action='stand',time=0,phase=0,speed=.95)=>{
    const seated=action==='seated'||action==='sit',lay=action==='recline';
    const walking=action==='walk',dancing=action==='waltz',speaking=action==='talk';
    const age=person.senior&&!child,playing=seated&&person.prop==='piano';
    const period=clamp(1.14*scale**.45*(.95/Math.max(.25,speed))**.44,.68,1.45);
    const stride=Math.min(1.24,period*speed/scale);
    const cycle=time/period+phase/tau;
    const walk=cos(tau*(cycle+.03)),turn=sin(tau*cycle);
    const a=time*1.78+phase,breath=sin(a),glance=sin(a*.38)+.27*sin(a*1.43),dance=time*2.87+phase;
    const tonic=(id%3-1)*.015;
    const swing=walking?walk*.285:0;
    const lean=speaking?.048+.026*sin(a*2.38):age?.057:.012;
    const swivel=walking?.077*walk:dancing?.038*sin(dance):playing?.016*breath:.032*glance;
    const left=limbs[1],right=limbs[0];
    let bend=0;
    hips.position.set(0,.934,0);
    if(walking){
      hips.position.x=.022*turn;
      for(const l of limbs){
        const u=cycle+(l.side===1?0:.5);
        gait(l,u-Math.floor(u),stride);
        const highest=l.y+sqrt(Math.max(.01,reach*reach-l.z*l.z));
        hips.position.y=Math.min(hips.position.y,highest-.004);
      }
    }else if(seated||lay){
      hips.position.y=((person.seat??person.seatHeight)??(lay?.49:adultSeat))/scale+.097;
      hips.position.z=lay?-.38/scale:0;
      bend=lay?.01:-clamp(hips.position.y-.526,.028,.136);
    }else if(dancing){
      hips.position.y=.904+.021*cos(dance*2);
      hips.position.x=.048*sin(dance);
    }else{
      hips.position.x=.022*glance;
    }
    // Torso counter-rotation and head compensation keep the gaze level
    // and the shoulders supple as weight moves between the two feet.
    chest.position.y=.14+.003*breath;
    chest.rotation.set(lay?-.48:playing?.30+.009*breath:seated?.05+lean:lean+(walking?.045:0),swivel,
      playing?.009*glance:tonic+(walking?.018*turn:dancing?.024*sin(dance):-.012*glance),'YXZ');
    head.rotation.set((lay?.68:playing?.18:seated?.07:-lean*.5)+.024*breath+(speaking?.035*sin(3*a):0),
      (walking?.078:seated?.21:.18)*glance-swivel,dancing?.08:.025*sin(a*.7),'YXZ');
    if(blink){
      const n=time+id*.731,per=3.53+.11*(id%10);
      const m=Math.max(0,1-abs((n%per)-.086)/.086);
      if(m!==lastBlink){blink(m);lastBlink=m}
    }
    for(const l of limbs){
      const {side:s,arm,forearm,hand,leg,shin,foot}=l;
      const listener=s===((id%2)?1:-1);
      arm.rotation.set(-.04+s*swing,.025*s,s*(dress?.163:.12)+.016*breath,'ZXY');
      forearm.rotation.set(walking?-.27+.135*s*walk:-.136-.033*breath,-.066*s,-.026*s,'XYZ');
      hand.rotation.set(.026,.14*s,-.054*s);
      leg.rotation.set(0,0,0);
      shin.rotation.set(0,0,0);
      foot.rotation.set(0,.077*s,0);
      if(walking){
        plant(l);
      }else if(lay){
        leg.rotation.x=-1.69;shin.rotation.x=.26;foot.rotation.x=.23;
        arm.rotation.x=-.25;arm.rotation.z=.34*s;forearm.rotation.x=-1.16;forearm.rotation.y=-.26*s;
        arm.rotation.y=.16*s;
      }else if(seated){
        // Dangle the feet on the taller ship seats. On a lower stool a
        // little more knee extension keeps both soles above the deck.
        const lift=-Math.asin(clamp(-bend/lengths[0],-.3,.61));
        leg.rotation.x=-pi/2-lift;
        const clearance=hips.position.y+bend-.085;
        const shinSlope=acos(clamp(clearance/lengths[1],0,1))+(s>0?.16:-.09);
        const target=clearance>lengths[1]?-.12*s:-Math.max(0,shinSlope);
        shin.rotation.x=target-leg.rotation.x;foot.rotation.x=-target;
        arm.rotation.set(-.27,-.17*s,.17*s,'YXZ');
        forearm.rotation.set(-1.08-.05*sin(a),-.47*s,-.014*s,'YXZ');
        if(playing)hand.rotation.set(.16,0,-.12*s);
        else hand.rotation.set(.18,0,-.65*s);
      }else{
        const sway=dancing?sin(dance)*s:0;
        l.z=dancing?sway*.106:.032*s;
        l.angle=dancing?.085*Math.max(0,sway):0;
        l.y=.085+sin(l.angle)*.18;
        plant(l);
        leg.rotation.z=s*(dancing?.045+.043*cos(dance):.027)-.021*glance;
      }
      if(speaking&&listener){
        arm.rotation.set(-.28-.09*sin(a*1.37),-.25*s,.21*s,'YXZ');
        forearm.rotation.set(-1.23+.15*sin(a*2),-.24*s,-.08*s,'YXZ');
        hand.rotation.set(.13*sin(2.84*a),-.092*s,-.38*s);
      }
    }
    if(drape)drape(seated||lay,left.z-right.z,(lay?.01:bend),((left.z+right.z)*.5)||0,walking?cycle*tau:dance,walking?1:dancing?.79:0);
  };
  rig.pose(person.action||'stand',0,0);
  return rig;
}
