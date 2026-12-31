import * as T from './vendor/three.module.js';

// Modeling dimensions are millimetres. The neck socket is at (0,0,0),
// forward is +Z. A single indexed draw includes hair, features and millinery.
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const {sin,cos,PI,abs,pow}=Math;
const lerp=(a,b,f)=>a+(b-a)*f;
const clamp=x=>Math.max(0,Math.min(1,x));
const ink=new Map();
function paint(hex){
  if(!ink.has(hex))ink.set(hex,new T.Color(hex));
  return ink.get(hex);
}
function tint(base,other,k){return paint(base).clone().lerp(paint(other),k).getHex()}
function rowAt(rows,y){
  if(y<=rows[0][0])return rows[0];
  for(let i=1;i<rows.length;i++)if(y<=rows[i][0]){
    const a=rows[i-1],b=rows[i],t=(y-a[0])/(b[0]-a[0]);
    return [y,lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(a[3],b[3],t)];
  }
  return rows.at(-1);
}
function sculpt(){
  const xyz=[],colors=[],indices=[];
  function vertex(x,y,z,col,k=1){
    const c=paint(col);
    colors.push(c.r*k,c.g*k,c.b*k);xyz.push(x/1000,y/1000,z/1000);
    return xyz.length/3-1;
  }
  function triangle(a,b,c){indices.push(a,b,c)}
  function join(a,b,wrap=true){
    for(let i=0;i<a.length-(wrap?0:1);i++){
      const j=(i+1)%a.length;
      indices.push(a[i],a[j],b[i],b[i],a[j],b[j]);
    }
  }
  function rounds(n,levels,fn){
    let prev;
    for(let j=0;j<levels;j++){
      const row=[];
      for(let i=0;i<n;i++)row.push(vertex(...fn(i*2*PI/n,j,i)));
      if(j)join(prev,row);
      prev=row;
    }
    return prev;
  }
  // Short elliptical profiles can fold back to make rolled brims or collars.
  function profile(c,rows,n=14,z0=0,tilt=0){
    rounds(n,rows.length,(a,j)=>{
      const [y,rx,rz,shade=1,offset=z0]=rows[j],x=rx*sin(a);
      return [x,y+tilt*x,offset+rz*cos(a),c,shade];
    });
  }
  function oval(c,x,y,z,w,h,d,roll=0,n=7,m=4){
    const cr=cos(roll),sr=sin(roll);
    rounds(n,m+1,(a,i)=>{
      const b=PI*(i/m-.5),r=Math.max(.018,cos(b)),u=w*r*sin(a),v=h*sin(b);
      return [x+cr*u-sr*v,y+sr*u+cr*v,z+d*r*cos(a),c,.86+.14*i/m];
    });
  }
  // A tapered line built of two contours on a curved surface.
  function stroke(c,points){
    const lo=[],hi=[];
    for(const [x,y,z,h] of points){
      lo.push(vertex(x,y-h/2,z,c));hi.push(vertex(x,y+h/2,z,c));
    }
    join(lo,hi,false);
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);
    g.computeVertexNormals();g.computeBoundingSphere();return g;
  }
  return {vertex,triangle,join,rounds,profile,oval,stroke,finish,xyz};
}

export function portrait(person){
  const {female=false,senior=false,child=false,hat='none',glasses='none',
    skin=0xc78661,hair=0x38271e,accent=0x9e352c}=person;
  const id=Math.abs(person.id|0),style=(id*5+Math.floor(id/8)*3)%7;
  const {vertex,triangle,join,rounds,profile,oval,stroke,finish,xyz}=sculpt();
  const dark=0x281d1e,gold=0xc59647,cream=0xf4ecd5;
  const shadow=tint(skin,0x722d2b,.31),noseTip=tint(skin,0xd07a5e,.18);
  const brow=tint(hair,dark,senior?.52:.24),rim=tint(brow,0x613229,.18);
  const lip=tint(skin,female&&!child?0x9a1e29:0x762f29,female&&!child?.83:.53);
  const lipLine=tint(lip,0x470e13,.57);
  const jaw=(female?-5:0)+(child?2:0)+((id*7)%5-2)*1.7;
  const wide=child?5:((id*3)%7-3)*.86;
  const front=child?1:style%3-1;
  // Horizontal slices shape the chin, jaw hinge, cheekbone and forehead.
  const skull=[
    [3,12,80,51],[10,28+jaw*.4,94,23],[23,44+jaw,98+front,-11],
    [41,56+jaw,99+front,-46],[62,65+jaw*.6,99+front,-68],
    [83,72+wide,102,-80],[97,75+wide,104,-85],
    [114,74+wide,100,-87],[130,75+wide,104,-86],
    [153,76+wide,103,-81],[177,73+wide,97,-74],
    [196,65+wide,86,-64],[214,49,68,-47],[228,28,45,-24],[234,4,16,5]
  ];
  const contour=(x,y)=>{
    const [,w,f,b]=rowAt(skull,y);
    return (f+b)/2+(f-b)/2*pow(Math.max(0,1-(x/w)**2),.365);
  };
  const topScalp=rounds(20,skull.length,(a,j)=>{
    const [y,w,f,b]=skull[j],u=cos(a);
    const x=w*sin(a),z=(f+b)/2+(f-b)/2*Math.sign(u)*pow(abs(u),.73);
    const cheek=(j===5||j===6)&&u>.41&&abs(x)>29;
    return [x,y,z,cheek?tint(skin,0xd25f4c,female?.18:.095):skin,
      (.87+.13*Math.max(0,u))*(j<3?.76+j*.09:j===7?.9:1)];
  });
  for(let i=1;i<19;i++)triangle(topScalp[0],topScalp[i],topScalp[i+1]);
  for(const s of [-1,1]){
    const x=(74+wide)*s;
    oval(skin,x,95,2,11,26,13,-.12*s,7,5);
    oval(shadow,x+9*s,97,3,2,13,7,-.1*s,6,3);
    oval(shadow,x+5*s,97,11,5,15,4,-.11*s,5,3);
    if(female&&!child&&hat!=='scarf'){
      oval(gold,x,73,12,5,5,5,0,5,3);
      if(style!==1)oval(style===4?accent:cream,x,66,13,5,7,5,0,5,3);
    }
  }
  // Narrow, modeled bridge, tip, wings and the shaded underside of the nose.
  const nose=(child?-4:female?-1:2)+(senior?2:0)+(style%3);
  let last;
  for(const [y,w,d,col] of [[69,8,0,shadow],[73,15,8,shadow],[79,16,13+nose,noseTip],
      [86,12,17+nose,noseTip],[105,8,9+nose*.45,skin],[126,10,1,skin]]){
    const row=[-1,-.58,-.26,0,.26,.58,1].map(t=>{
      const x=w*t,wing=y===79||y===73?3*abs(t):0;
      return vertex(x,y+wing,contour(x,y)+d*(1-pow(abs(t),1.6))-2*abs(t),col);
    });
    if(last)join(last,row,false);
    last=row;
  }
  const eyeY=(child?109:114)+(id%3-1),eyeX=child?32:30+(id%5)*.44;
  const eyeW=child?17:15.4,eyeH=child?6.6:senior?4.05:5.35;
  const eyes=[];
  for(const s of [-1,1]){
    const base=eyeY+15+(female?2:0);
    const curve=(pts,y0,z0)=>pts.map(([d,h,w])=>{
      const x=s*(eyeX+d),y=y0+h;return [x,y,contour(x,y)+z0,w];
    }).sort((a,b)=>a[0]-b[0]);
    stroke(brow,curve([[-19,-1,3],[-10,1,5.6],[2,3,5.2],[10,3,4],[21,-2,.7]],base,1.7));
    if(senior){
      stroke(shadow,curve([[0,-2,.4],[8,-1,1.2],[16,2,.3]],eyeY-9,1.4));
      stroke(shadow,curve([[17,0,1],[25,3,.3]],eyeY,1.5));
    }
    if(glasses==='sun')continue;
    const start=xyz.length/3;
    const white=tint(cream,skin,.26),upper=[],lower=[];
    for(let i=0;i<=6;i++){
      const t=i/3-1,x=s*eyeX+t*eyeW,k=Math.max(.024,1-t*t);
      const y=eyeY+s*t*1.65,z=contour(x,y)+2;
      lower.push(vertex(x,y-k*eyeH*.73,z,white));
      upper.push(vertex(x,y+k*eyeH,z,white));
    }
    join(lower,upper,false);
    const pupilX=s*eyeX-s*.68,pupilZ=contour(pupilX,eyeY)+3.3;
    const iris=[0x563b2e,0x47312c,0x486869,0x654426,0x475a41][id%5];
    function disc(x,y,z,w,h,c){
      const origin=vertex(x,y,z,c),ring=[];
      for(let i=0;i<=8;i++){
        const t=2*PI*i/8,off=cos(t)*w;
        ring.push(vertex(x+off,y+sin(t)*h,z-s*.41*off,c));
      }
      for(let i=1;i<=8;i++)triangle(origin,ring[i-1],ring[i]);
    }
    disc(pupilX,eyeY+.5,pupilZ,eyeH*1.13,eyeH*.96,iris);
    disc(pupilX,eyeY+.5,pupilZ+.55,eyeH*.82,eyeH*.83,dark);
    disc(pupilX-1.3,eyeY+1.7,pupilZ+1.2,1.14,1.13,cream);
    stroke(rim,curve([[-eyeW,0,.55],[-7,eyeH*.83,2.3],[0,eyeH,2.65],
      [8,eyeH*.88,2.8],[eyeW,1.55,2],[eyeW+(female?5:2),2.8,.3]],eyeY,4.85));
    eyes.push([start,xyz.length/3,s]);
  }
  const mouth=child?48:46+(id%4),span=(female?23:24)+(style%3),smile=3+(id*3)%4;
  const top=[],edge=[],bottom=[],muzzle=[],chin=[];
  for(const f of [-1,-.72,-.37,-.19,0,.19,.37,.72,1]){
    const x=f*span,y=mouth+f*f*smile,k=1-f*f;
    const z=contour(x,y)+1.85;
    chin.push(vertex(x*1.22,y-8*k,contour(x*1.22,y-8*k)-2,skin));
    muzzle.push(vertex(x*1.22,y+8*k,contour(x*1.22,y+8*k)-2,skin));
    bottom.push(vertex(x,y-5*k,z,lip,1.1));edge.push(vertex(x,y,z+1.5*k,lip));
    top.push(vertex(x,y+(abs(f)===.19?5:3.3)*k,z,lip,.84));
  }
  join(chin,bottom,false);join(bottom,edge,false);
  join(edge,top,false);join(top,muzzle,false);
  stroke(lipLine,[-1,-.68,-.3,0,.3,.68,1].map(t=>{
    const x=t*span,y=mouth+t*t*smile;
    return [x,y,contour(x,y)+4,1.8-t*t*.8];
  }));
  if(!female&&!child&&(id%5===1||senior&&id%3===0)){
    for(const s of [-1,1])stroke(brow,[[0,61,5],[10,62,9],[19,60,9],[29,54,2]].map(([a,y,h])=>
      [s*a,y,contour(s*a,y)+3.5,h]).sort((a,b)=>a[0]-b[0]));
  }

  // Slices radiating from a scalloped hairline toward the crown. Alternate
  // tones on the ridges suggest the sheen of a combed wave.
  const swept=style%2?1:-1,cap=hat!=='none',wrap=hat==='scarf';
  const bob=female&&!cap&&(style===2||style===5||style===6);
  const bare=senior&&!female&&!cap&&id%3!==0;
  const puff=cap?3:female?style===3?24:13:6;
  const hairCol=wrap?accent:hair;
  const crown=rounds(20,8,(a,j,i)=>{
    const f=j/7,u=cos(a),v=sin(a);
    const temple=clamp((u-.12)/.4);
    const frontY=bare?226:female?175:180;
    let line=lerp(bob?43:73,123,clamp(u+1));
    line=lerp(line,frontY,temple)+9*sin(a*3+.4)*swept*temple;
    if(wrap)line=lerp(35,168,clamp(u+.43));
    if(j===0)line-=3;
    const y=lerp(line,234,Math.sin(f*PI/2));
    const [,w,fore,rear]=rowAt(skull,bob||wrap?Math.max(y,98):y);
    const r=pow(abs(u),.73)*Math.sign(u),k=(j===0?-1:1);
    const extra=(wrap?12:bob?10:5)+1.6*Math.sin(i*PI*.9+f*1.2);
    const expand=k*(extra*(1-f)+puff*f*(1-f)*1.8);
    return [(w+expand)*v+puff*.65*f*swept,y+puff*f,
      (fore+rear)*.5+((fore-rear)*.5+expand)*r,
      hairCol,(.73+.16*f+.19*(i%2))*(j===0?.65:1)];
  });
  for(let i=1;i<19;i++)triangle(crown[0],crown[i],crown[i+1]);
  if(!cap&&!bare){
    if(female){
      if(style===3||style===0){
        const h=style===3?198:126;
        oval(hair,0,h,style===3?-58:-88,54,style===3?57:42,47,0,10,6);
        oval(tint(hair,cream,.1),0,h-7,style===3?-89:-114,34,24,21,0,8,4);
      }
      if(style===4||style===1){
        for(const s of [-1,1])for(let i=0;i<3;i++)oval(hair,
          (74-i*6)*s,131+i*7,-26+i*32,18,24,26,s*.2,6,4);
      }
      if(bob)for(const s of [-1,1]){
        oval(hair,s*73,98,-13,23,60,46,s*.17,9,5);
        oval(hair,s*64,61,-29,24,24,42,-s*.2,6,4);
      }
      if(child&&style%2===0)for(const s of [-1,1]){
        oval(hair,78*s,101,-51,22,54,25,s*.38);
        oval(accent,76*s,136,-45,24,9,23,s*.38,6,3);
      }
    }
    if(style!==6){
      const sweep=female?15:10;
      oval(hair,14*swept,190,78,54,sweep+7,25,-.27*swept,10,5);
      oval(hair,-39*swept,180,69,32,sweep+2,23,.73*swept,8,4);
    }
  }
  if(wrap){
    oval(accent,0,38,-69,31,23,36,0,8,4);
    for(const s of [-1,1])oval(accent,s*26,5,-77,16,48,12,s*.44,6,3);
    for(const s of [-1,1])oval(accent,s*17,190,98,23,10,8,s*.28,7,4);
    oval(cream,0,188,102,8,8,5,.32,6,3);
  }else if(hat==='officer'){
    profile(0x182432,[[163,86,103],[168,87,103],[187,86,103]],18,8);
    profile(cream,[[182,84,99,.8],[204,107,123,.9,16],[220,107,120,1,15],
      [234,79,93],[246,2,2]],18,8);
    profile(gold,[[170,87,104],[176,87,104]],18,8);
    oval(0x14222a,0,164,92,86,7,63,0,12,4);
    oval(0x182432,0,195,130,19,18,10,0,8,4);
    oval(gold,0,195,138,9,11,4,0,6,3);
  }else if(hat==='sailor'){
    profile(cream,[[173,83,101,.82],[190,94,109],[215,96,110],[215,86,100],
      [235,64,78],[244,2,2]],16,7);
    profile(0x162f48,[[178,88,105],[188,93,109]],16,7);
  }else if(hat==='chef'){
    profile(cream,[[174,83,103,.85],[230,87,107],[244,100,115]],16,6);
    rounds(24,5,(a,j,i)=>{
      const radius=[82,111,119,93,3][j]-(i%2)*5;
      return [radius*sin(a),[225,243,286,303,310][j],radius*1.12*cos(a),cream,(i%2)?.86:1];
    });
  }else if(hat==='straw'||hat==='fedora'){
    const straw=hat==='straw',felt=straw?0xeac37c:(female?accent:0x8b694d),tilt=swept*(straw?.065:.035);
    const brim=straw?153:119;
    rounds(20,4,(a,j)=>{
      const r=[76,brim,brim,78][j],x=r*sin(a);
      const curl=j===1||j===2?(straw?sin(3*a+.5)*5:9*sin(a)**2-10*cos(a)):0;
      return [x,178+tilt*x+curl+(j>1?4:0),5+(r+15)*cos(a),felt,j<2?.75:1];
    });
    profile(felt,[[179,86,105],[210,86,103],[243,78,92],
      [254,68,80],[straw?259:244,15,20,.87],[straw?259:242,1,1]],16,6,tilt);
    profile(straw?accent:0x322923,[[183,88,107],[202,88,106]],16,6,tilt);
    if(straw)oval(accent,89*swept,201,-13,10,13,28,.4,6,3);
  }
  if(glasses==='sun'||glasses==='reading'){
    const sun=glasses==='sun',cat=sun&&female;
    const frame=sun?(id%3?0x342522:cream):0xb18554;
    for(const s of [-1,1]){
      // The frame hinges curve back toward the ear. Reading frames are open.
      const cy=eyeY+(sun?0:-3),cx=eyeX*s;
      const n=12;
      rounds(n,3,(a,j)=>{
        const u=cos(a),v=sin(a),w=sun?28:24,h=sun?20:16;
        const k=cat?clamp(s*u+.26)*clamp(v+.36):0;
        const dx=u*(j===0?w-(sun?4:2):w)+s*5*k;
        return [cx+dx,cy+v*(j===0?h-(sun?4:2):h)+k*6,
          113-s*dx*.36+(j===2?-4:0),frame,j===2?.75:1];
      });
      if(sun){
        rounds(n,2,(a,j)=>{
          const radius=j?1:.01,u=cos(a)*radius,v=sin(a)*radius;
          const dx=u*26;
          return [cx+dx,cy+v*19,111.5-s*dx*.36,0x23383b,.67+.36*v];
        });
        stroke(0x546561,[[-11,7],[3,10],[11,10]].map(([x,y])=>[cx+x,cy+y,112.3-s*x*.36,2]));
      }
      const side=[[s*(eyeX+(sun?27:23)),cy+5,103,6],[75*s,cy+7,68,5],
        [(82+wide)*s,120,2,4],[(81+wide)*s,106,-13,3]];
      stroke(frame,s>0?side:side.reverse());
    }
    stroke(frame,[[-11,eyeY+4,120,4],[0,eyeY+6,122,4],[11,eyeY+4,120,4]]);
  }

  const group=new T.Group(),geometry=finish(),mesh=new T.Mesh(geometry,material);
  group.name='Portrait';mesh.name='Portrait · '+id;
  group.add(mesh);
  // Collapse the eye paint toward the lid line without moving the brow.
  // Retain an intact eyelid at full closure and update only on a changed pose.
  const positions=geometry.attributes.position;
  if(eyes.length)positions.setUsage(T.DynamicDrawUsage);
  let lastBlink=0;
  group.userData.blink=value=>{
    const a=clamp(value);
    if(!eyes.length||lastBlink===a)return;
    lastBlink=a;
    for(const [from,to,s] of eyes){
      const lidStart=to-12;
      for(let i=from;i<to;i++){
        const line=(eyeY-1+s*(xyz[3*i]*1000-s*eyeX)*.085)/1000;
        const offset=i>=lidStart?((i-lidStart)%2?1:-1)*.00088:0;
        positions.array[i*3+1]=lerp(xyz[i*3+1],line+offset,a);
      }
    }
    positions.clearUpdateRanges();
    positions.addUpdateRange(eyes[0][0]*3,(eyes[1][1]-eyes[0][0])*3);
    positions.needsUpdate=true;
  };
  return group;
}
