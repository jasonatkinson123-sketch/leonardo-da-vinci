import {fitObjects} from './ship-objects.js';
import * as THREE from './vendor/three.module.js';
import {furnish353} from './ship-353.js';
import {cabinLight} from './ship-light.js?v=touch1';
import {fitOut} from './ship-batches.js?v=touch1';
import {shipDetails} from './ship-details.js?v=touch1';
import {createShipMaterials,createDetailGeometries} from './materials.js?v=touch1';

/* Passenger-deck arrangement revised from the October 1959 Italian Line brochure.
   Original room order and deck assignments inform a simplified walkable model.
   Distances are metres. Bow is -Z. Decks connect by gently graded stairs. */
export function buildShip(scene, {menuBoards={},journeyStops=[]}={}) {
  const root = new THREE.Group(); root.name='Leonardo da Vinci'; scene.add(root);
  const colliders=[],floors=[],zones=[],destinations=[],lamps=[],stairs=[],navigationPoints=[],signposts=[];
  const batches=new Map(), tmp=new THREE.Object3D(), textures=[];
  const decks={upper:4.4,foyer:8,promenade:11.6,boat:15.2,lido:18.8,sun:22.4,belvedere:26};
  const geometries={box:new THREE.BoxGeometry(1,1,1), cylinder:new THREE.CylinderGeometry(1,1,1,6),twig:new THREE.CylinderGeometry(1,1,1,4),mediumCylinder:new THREE.CylinderGeometry(1,1,1,16), sphere:new THREE.SphereGeometry(1,12,8), disc:new THREE.CylinderGeometry(1,1,1,24),glowPlane:new THREE.PlaneGeometry(1,1)};
  Object.assign(geometries,createDetailGeometries());
  function texture(w,h,draw,sx=1,sy=1){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');draw(q,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(sx,sy);t.anisotropy=4;textures.push(t);return t;}
  let seed=9812;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const palette=createShipMaterials(),mats=palette.mats; textures.push(...palette.textures);
  const light=cabinLight(mats,textures);
  let cabin353;
  const touch=fitObjects({root,instance,box,cyl,mats,texture});
  const details=shipDetails({touch,m:mats,I:instance,box,cyl,rod,texture,root,light,vase,decks,geometries});
  function instance(kind,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){const k=kind+':'+mat.uuid;let b=batches.get(k);if(!b){b={geo:geometries[kind],mat,matrices:[]};batches.set(k,b);}tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();b.matrices.push(tmp.matrix.clone());}
  function box(mat,x,y,z,w,h,d,solid=false){instance('box',mat,x,y,z,w,h,d);if(solid)colliders.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,y1:y-h/2,y2:y+h/2});}
  function cyl(mat,x,y,z,r,h,rx=0,ry=0,rz=0){const porcelain=mat===mats.white&&r>.15&&h<.04;instance(r>.58||porcelain?'disc':r>.18?'mediumCylinder':'cylinder',porcelain?mats.porcelain:mat,x,y,z,r,h,r,rx,ry,rz);if(porcelain)instance('linenRim',mats.aqua,x,y+h/2+.003,z,r*.95,r*.95,r*.95,-Math.PI/2);}
  function rod(mat,a,b,r=.025){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p);tmp.position.copy(p.add(q).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(r,d.length(),r);tmp.updateMatrix();const kind=r<=.01?'twig':'cylinder',k=kind+':'+mat.uuid;let bt=batches.get(k);if(!bt){bt={geo:geometries[kind],mat,matrices:[]};batches.set(k,bt);}bt.matrices.push(tmp.matrix.clone());}
  function rectFloor(x1,x2,z1,z2,y){if(x2>x1&&z2>z1)floors.push({x1,x2,z1,z2,y});}
  function rectWithoutHoles(x1,x2,z1,z2,y,holes=[]){let rs=[{x1,x2,z1,z2}];for(const h of holes){const next=[];for(const r of rs){if(h.x2<=r.x1||h.x1>=r.x2||h.z2<=r.z1||h.z1>=r.z2){next.push(r);continue;}const a=Math.max(r.x1,h.x1),b=Math.min(r.x2,h.x2),c=Math.max(r.z1,h.z1),d=Math.min(r.z2,h.z2);next.push({x1:r.x1,x2:a,z1:r.z1,z2:r.z2},{x1:b,x2:r.x2,z1:r.z1,z2:r.z2},{x1:a,x2:b,z1:r.z1,z2:c},{x1:a,x2:b,z1:d,z2:r.z2});}rs=next;}for(const r of rs)rectFloor(r.x1,r.x2,r.z1,r.z2,y);}
  function deck(y,points,holes=[]){const sh=new THREE.Shape();points.forEach((p,i)=>i?sh.lineTo(p[0],-p[1]):sh.moveTo(p[0],-p[1]));sh.closePath();for(const h of holes){const a=new THREE.Path();a.moveTo(h.x1,-h.z1);a.lineTo(h.x2,-h.z1);a.lineTo(h.x2,-h.z2);a.lineTo(h.x1,-h.z2);a.closePath();sh.holes.push(a);}const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){uv.setXY(i,uv.getX(i)*.2,uv.getY(i)*.2);}const m=new THREE.Mesh(g,mats.teak);m.position.y=y;m.receiveShadow=true;root.add(m);
    // Bottom face keeps rooms furnished with a continuous cream ceiling.
    const c=new THREE.Mesh(g,mats.cream);c.position.y=y-.28;c.rotation.z=Math.PI;c.scale.x=-1;root.add(c);
    const half=points.filter(p=>p[0]>0).sort((a,b)=>a[1]-b[1]);for(let i=0;i<half.length-1;i++){const a=half[i],b=half[i+1],n=Math.ceil((b[1]-a[1])/((y===decks.promenade&&a[1]>=100)?.5:3));for(let j=0;j<n;j++){let za=THREE.MathUtils.lerp(a[1],b[1],j/n),zb=THREE.MathUtils.lerp(a[1],b[1],(j+1)/n),wa=THREE.MathUtils.lerp(a[0],b[0],j/n),wb=THREE.MathUtils.lerp(a[0],b[0],(j+1)/n);rectWithoutHoles(-Math.min(wa,wb)+.15,Math.min(wa,wb)-.15,za,zb,y,holes);}}
    for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];rod(mats.white,[a[0],y-.12,a[1]],[b[0],y-.12,b[1]],.16);}return m;
  }
  function outline(zs){return [...zs.map(([z,w])=>[w,z]),...zs.slice().reverse().map(([z,w])=>[-w,z])];}
  function rail(y,points){for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/2.4);for(let j=0;j<=n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;cyl(mats.white,x,y+.52,z,.035,1.04);if(y>=11.6&&(z>35||z< -67))details.railPost(x,y,z);}for(const yy of [.36,.72,1.04])rod(yy===1.04?mats.walnut:mats.white,[a[0],y+yy,a[1]],[b[0],y+yy,b[1]],yy===1.04?.055:.022);for(let j=0;j<n;j++){const t=(j+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;colliders.push({x1:x-Math.abs(b[0]-a[0])/n/2-.1,x2:x+Math.abs(b[0]-a[0])/n/2+.1,z1:z-Math.abs(b[1]-a[1])/n/2-.1,z2:z+Math.abs(b[1]-a[1])/n/2+.1,y1:y,y2:y+1.1});}}}
  function label(text,x,y,z,width=2.6,height=.42,rot=0,dark=false){const c=document.createElement('canvas');const res=width<1?.375:.75;c.width=1024*res;c.height=192*res;const q=c.getContext('2d');q.scale(res,res);q.fillStyle=dark?'#153438':'#e9dfc2';q.fillRect(0,0,1024,192);q.strokeStyle='#b39a63';q.lineWidth=6;q.strokeRect(12,12,1000,168);q.fillStyle=dark?'#e9d7a5':'#33423d';q.font='500 64px Georgia';q.textAlign='center';q.textBaseline='middle';q.fillText(text,512,100,960);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:t,side:THREE.FrontSide}));m.position.set(x,y,z);m.rotation.y=rot;root.add(m);return m;}
  function wallZ(y,z,x1,x2,mat=mats.walnut,door=true,h=3.3){if(door){box(mat,(x1-1.5)/2,y+h/2,z,-1.5-x1,h,.2,true);box(mat,(x2+1.5)/2,y+h/2,z,x2-1.5,h,.2,true);box(mat,0,y+3.05,z,3,.5,.2);}else box(mat,(x1+x2)/2,y+h/2,z,x2-x1,h,.2,true);}
  function windowWall(y,x,z1,z2,doorZ=null,inside=mats.ash){const sign=Math.sign(x);for(let z=z1;z<z2-.01;z+=3){const end=Math.min(z+3,z2),zz=(z+end)/2,w=end-z;if(doorZ!==null&&(Array.isArray(doorZ)?doorZ:[doorZ]).some(d=>Math.abs(zz-d)<2.9)){box(mats.white,x,y+3.15,zz,.25,.3,w);continue;}details.windowTrim(y,x,zz,w);box(mats.white,x,y+.32,zz,.25,.64,w,true);box(mats.white,x,y+3.12,zz,.25,.4,w);box(inside,x-sign*.14,y+.34,zz,.035,.65,w-.05);box(mats.glass,x,y+1.82,zz,.035,2.33,w-.16);box(mats.white,x,y+1.8,z,.2,2.7,.09);colliders.push({x1:x-.13,x2:x+.13,z1:z,z2:end,y1:y,y2:y+3.2});rod(mats.brass,[x-sign*.17,y+.7,z],[x-sign*.17,y+.7,end],.025);}}
  function roomFloor(y,x1,x2,z1,z2,mat=mats.carpet,holes=[]){let rs=[{x1,x2,z1,z2}];for(const h of holes){const ns=[];for(const r of rs){if(h.x2<=r.x1||h.x1>=r.x2||h.z2<=r.z1||h.z1>=r.z2){ns.push(r);continue;}const a=Math.max(r.x1,h.x1),b=Math.min(r.x2,h.x2),c=Math.max(r.z1,h.z1),d=Math.min(r.z2,h.z2);ns.push({x1:r.x1,x2:a,z1:r.z1,z2:r.z2},{x1:b,x2:r.x2,z1:r.z1,z2:r.z2},{x1:a,x2:b,z1:r.z1,z2:c},{x1:a,x2:b,z1:d,z2:r.z2});}rs=ns;}for(const r of rs)if(r.x2>r.x1&&r.z2>r.z1)box(mat,(r.x1+r.x2)/2,y+.015,(r.z1+r.z2)/2,r.x2-r.x1,.025,r.z2-r.z1);}
  function zone(id,name,subtitle,deck,y,x1,x2,z1,z2,sound='lounge'){zones.push({id,name,subtitle,deck,y,x1,x2,z1,z2,sound});}
  function destination(id,name,deck,x,y,z,yaw,description){destinations.push({id,name,deck,x,y,z,yaw,description});}
  function oriented(kind,mat,at,to,sx,sy,sz){const direction=new THREE.Vector3(to[0]-at[0],to[1]-at[1],to[2]-at[2]);tmp.position.set(...at);tmp.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());tmp.scale.set(sx,sy,sz);tmp.updateMatrix();const k=kind+':'+mat.uuid;let batch=batches.get(k);if(!batch){batch={geo:geometries[kind],mat,matrices:[]};batches.set(k,batch);}batch.matrices.push(tmp.matrix.clone());}
  const lightWashMap=texture(128,128,(q,w,h)=>{const g=q.createRadialGradient?.(w/2,h/2,2,w/2,h/2,w/2);if(g?.addColorStop){g.addColorStop(0,'rgba(255,213,142,.6)');g.addColorStop(.36,'rgba(255,203,123,.22)');g.addColorStop(1,'rgba(255,193,110,0)');q.fillStyle=g;}else q.fillStyle='rgba(255,213,142,.2)';q.fillRect(0,0,w,h);});
  const lightWash=new THREE.MeshBasicMaterial({map:lightWashMap,transparent:true,opacity:.06,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  function lamp(x,y,z,type='ceiling'){
    light.pool(x,y,z,type==='ceiling'?3.35:1.8,type==='ceiling'?3.35:1.8,.89,true);if(type==='ceiling'){
      cyl(mats.brass,x,y+3.12,z,.15,.055);cyl(mats.brass,x,y+2.98,z,.023,.3);cyl(mats.glow,x,y+2.82,z,.32,.13);cyl(mats.brass,x,y+2.9,z,.37,.035);cyl(mats.brass,x,y+2.74,z,.30,.024);
      instance('glowPlane',lightWash,x,y+.041,z,2.8,2.8,1,-Math.PI/2);
    }else{
      cyl(mats.brass,x,y+.79,z,.02,1.58);cyl(mats.rosewood,x,y+.045,z,.26,.08);cyl(mats.brass,x,y+.09,z,.2,.025);
      instance('shade',mats.linen,x,y+1.5,z,.27,.37,.27);cyl(mats.glow,x,y+1.49,z,.11,.22);cyl(mats.brass,x,y+1.31,z,.27,.025);cyl(mats.brass,x,y+1.69,z,.17,.025);
      instance('glowPlane',lightWash,x,y+.041,z,1.6,1.6,1,-Math.PI/2);
    }
  }
  function sofa(x,y,z,mat=mats.aqua,rot=0){touch.seat(x,y,z,rot,'sofa');const c=Math.cos(rot),s=Math.sin(rot),part=(kind,px,py,pz,w,h,d,ma)=>{instance(kind,ma,x+px*c+pz*s,y+py,z-px*s+pz*c,w,h,d,0,rot,0);};
    part('rounded',0,.3,0,2.25,.17,.82,mats.walnut);
    for(const xx of[-.52,.52]){part('rounded',xx,.44,-.015,1.02,.25,.76,mat);part('rounded',xx,.83,.3,1.02,.68,.22,mat);}
    part('rounded',-1.08,.63,0,.18,.52,.92,mat);part('rounded',1.08,.63,0,.18,.52,.92,mat);
    for(const a of[-.85,.85])for(const b of[-.27,.27])part('box',a,.14,b,.06,.28,.06,mats.walnut);
    for(const xx of[-.52,.52])part('box',xx,.58,-.37,.89,.013,.014,mats.linen);
    const hw=rot%Math.PI===0?1.2:.55,hd=rot%Math.PI===0?.55:1.2;light.pool(x,y,z,hw*1.54,hd*1.62,.91);colliders.push({x1:x-hw,x2:x+hw,z1:z-hd,z2:z+hd,y1:y,y2:y+1.2});
  }
  function chair(x,y,z,mat=mats.aqua,rot=0,solid=true){touch.seat(x,y,z,rot,'chair');const c=Math.cos(rot),s=Math.sin(rot),p=(kind,a,b,d,w,h,l,m,rx=0)=>instance(kind,m,x+a*c+d*s,y+b,z-a*s+d*c,w,h,l,rx,rot,0);
    p('rounded',0,.42,0,.72,.12,.69,mats.walnut);p('rounded',0,.49,-.015,.68,.19,.65,mat);p('rounded',0,.85,.27,.74,.65,.14,mats.walnut,-.06);p('rounded',0,.86,.22,.67,.58,.13,mat,-.06);
    for(const a of[-.28,.28])for(const b of[-.24,.24]){const ax=x+a*c+b*s,az=z-a*s+b*c,baseX=x+a*1.13*c+b*1.08*s,baseZ=z-a*1.13*s+b*1.08*c;rod(mats.walnut,[baseX,y+.025,baseZ],[ax,y+.43,az],.028);}
    light.pool(x,y,z,.688,.669,.86);if(solid)colliders.push({x1:x-.4,x2:x+.4,z1:z-.4,z2:z+.4,y1:y,y2:y+1.1});
  }
  function table(x,y,z,r=.8,h=.68,cloth=false){
    if(cloth)touch.dining(x,y,z);
    else if(!(x===6.9&&y===decks.promenade&&z>20&&z<27))touch.add('coffee',x,y+h,z,r*2,.24,r*2);
    cyl(mats.brass,x,y+h/2,z,.047,h);cyl(mats.walnut,x,y+.045,z,.35,.065);cyl(mats.brass,x,y+.084,z,.29,.018);cyl(cloth?mats.linen:mats.ash,x,y+h,z,r,.055);
    if(cloth)instance('cloth',mats.tablecloth,x,y+h+.034,z,r,1,r);else{cyl(mats.brass,x,y+h-.012,z,r*1.01,.016);cyl(mats.ash,x,y+h+.018,z,r*.99,.025);}
    light.pool(x,y,z,r*1.48,r*1.48,.75);light.pool(x,y,z,.571,.571,.87);colliders.push({x1:x-r,x2:x+r,z1:z-r,z2:z+r,y1:y,y2:y+h+.08});
  }
  function vase(x,y,z){
    touch.add('flowers',x,y+.33,z,.39,.58,.39);
    cyl(mats.porcelain,x,y+.12,z,.08,.23);cyl(mats.brass,x,y+.23,z,.078,.017);cyl(mats.porcelain,x,y+.038,z,.092,.07);
    for(let k=0;k<7;k++){const a=k*2.399,r=.055+(k%3)*.048,bx=x+Math.cos(a)*r,bz=z+Math.sin(a)*r,by=y+.41+(k%3)*.06;
      rod(mats.leaf,[x,y+.18,z],[bx,by,bz],.0045);
      const color=[mats.petalCream,mats.petalRose,mats.petalPeach][k%3];
      for(let j=0;j<7;j++){const ang=j*Math.PI*2/7+k*.17;instance('petal',color,bx+Math.sin(ang)*.014,by,bz+Math.cos(ang)*.014,.17,.145,.16,-Math.PI/2,0,ang);}
      instance('bud',mats.pollen,bx,by+.018,bz,.028,.018,.028);
      if(k<5){const ly=y+.28+(k%2)*.04;oriented('leaf',mats.leafLight,[x,ly,z],[x+Math.cos(a)*.17,ly+.07,z+Math.sin(a)*.17],.19,.21,.16);}
    }
  }
  function palm(x,y,z,scale=.8){
    cyl(mats.porcelain,x,y+.17*scale,z,.21*scale,.34*scale);cyl(mats.brass,x,y+.33*scale,z,.215*scale,.025*scale);cyl(mats.dark,x,y+.34*scale,z,.18*scale,.015);
    for(let trunk=0;trunk<3;trunk++){const a=trunk*2.1;rod(mats.walnut,[x+Math.cos(a)*.06*scale,y+.3*scale,z+Math.sin(a)*.06*scale],[x+Math.cos(a)*.075*scale,y+1.1*scale,z+Math.sin(a)*.075*scale],.014*scale);}
    for(let j=0;j<10;j++){const angle=j*2.399,dx=Math.cos(angle),dz=Math.sin(angle),len=(.62+(j%3)*.08)*scale;let previous=[x,y+1.1*scale,z];
      for(let i=1;i<=9;i++){const t=i/9,px=x+dx*len*t,pz=z+dz*len*t,py=y+(1.1+.34*Math.sin(t*Math.PI)-.28*t)*scale;rod(mats.leaf,previous,[px,py,pz],.0055*scale);previous=[px,py,pz];
        if(i>1)for(const side of[-1,1]){const leafLength=(.19*(1-t)+.075)*scale;const tx=px-dz*side*leafLength+dx*.06*scale,tz=pz+dx*side*leafLength+dz*.06*scale,ty=py-.05*scale;oriented('leaf',j%3?mats.leaf:mats.leafLight,[px,py,pz],[tx,ty,tz],leafLength*.75,leafLength*1.3,leafLength*.55);}
      }
    }
  }
  function planter(x,y,z){palm(x,y,z,1.0);colliders.push({x1:x-.32,x2:x+.32,z1:z-.32,z2:z+.32,y1:y,y2:y+.8});}
  function art(x,y,z,w=3,h=1.5,rot=0,mural=false){touch.add('ricordi',x,y,z,w,h,.14);const tx=texture(768,384,(q,W,H)=>{q.fillStyle='#cab67f';q.fillRect(0,0,W,H);q.fillStyle='#345c60';q.beginPath();q.moveTo(0,H);q.bezierCurveTo(W*.25,0,W*.4,H*.2,W*.6,H);q.fill();q.fillStyle='#ad6246';q.fillRect(W*.51,H*.1,W*.12,H*.7);q.strokeStyle='#ebe1bb';q.lineWidth=15;q.beginPath();q.moveTo(W*.1,H*.3);q.lineTo(W*.8,H*.2);q.lineTo(W*.9,H*.7);q.stroke();q.fillStyle='#2a3b39';q.beginPath();q.arc(W*.35,H*.4,H*.2,0,Math.PI*2);q.fill();});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.16,roughness:.9,side:THREE.DoubleSide}));mesh.position.set(x,y,z);mesh.rotation.y=rot;root.add(mesh);
    instance('box',mats.brass,x-Math.sin(rot)*.03,y,z-Math.cos(rot)*.03,w+.12,h+.12,.05,0,rot,0);
    if(mural && typeof Image!=='undefined'){
      const img=new Image();
      img.onload=()=>{tx.image.getContext('2d').drawImage(img,0,0,768,384);tx.needsUpdate=true;};
      img.src=new URL('./assets/riviera.webp',import.meta.url).href;
    }
  }
  // October 1959 passenger-plan topology. Elevations, room widths and the
  // navigable stair flights remain practical approximations, not measured plans.
  const stairSpecs=[
    {id:'forward',x:-3.6,z:-34,levels:['upper','foyer','promenade','boat','lido','sun','belvedere'],title:"SCALA D'ORO"},
    {id:'middle',x:-3.6,z:15,levels:['upper','foyer','promenade','boat','lido','sun'],title:'SCALA CENTRALE'},
    {id:'aft',x:-3.6,z:56,levels:['upper','foyer','promenade','boat'],title:'SCALA DI POPPA'},
  ];
  const deckNames={upper:'Upper Deck',foyer:'Foyer Deck',promenade:'Promenade Deck',boat:'Boat Deck',lido:'Lido Deck',sun:'Sun Deck',belvedere:'Belvedere Deck'};
  const openings={};for(const name of Object.keys(decks))openings[name]=[];
  for(const c of stairSpecs)for(const level of c.levels)openings[level].push({x1:c.x-.16,x2:c.x+7.36,z1:c.z-.12,z2:c.z+10.72});
  const holesAt=y=>openings[Object.keys(decks).find(k=>Math.abs(decks[k]-y)<.01)]||[];
  const originalRoomFloor=roomFloor;
  function finishFloor(y,x1,x2,z1,z2,mat=mats.carpet){originalRoomFloor(y,x1,x2,z1,z2,mat,holesAt(y));}
  function waypoint(id,x,y,z){navigationPoints.push({id,x,y,z});}
  function landing(x1,x2,z1,z2,y,mat=mats.rubber){box(mat,(x1+x2)/2,y-.05,(z1+z2)/2,x2-x1,.12,z2-z1);rectFloor(x1,x2,z1,z2,y);}
  function flight(id,x1,x2,z1,z2,y1,y2,labelText){
    const n=12,w=x2-x1,dy=(y2-y1)/n,len=z2-z1;
    for(let i=0;i<n;i++){const y=Math.max(y1+dy*i,y1+dy*(i+1)),z=z1+len*(i+.5)/n;box(mats.rubber,(x1+x2)/2,y-.055,z,w,.11,len/n+.015);if(id.startsWith('forward'))details.stair((x1+x2)/2,y,z1+len*(dy>0?i:i+1)/n,w);box(mats.rosewood,(x1+x2)/2,y-Math.abs(dy)/2-.04,z1+len*(dy>0?i:i+1)/n,w,Math.abs(dy),.05);}
    floors.push({x1,x2,z1,z2,y1,y2,axis:'z'});
    for(const x of[x1+.06,x2-.06]){rod(mats.brass,[x,y1+1.02,z1],[x,y2+1.02,z2],.035);for(let i=0;i<=n;i+=2){const t=i/n,yy=y1+(y2-y1)*t;cyl(mats.brass,x,yy+.49,z1+len*t,.021,.98);}colliders.push({x1:x-.06,x2:x+.06,z1,z2,y1:Math.min(y1,y2),y2:Math.max(y1,y2)+1.1,stairRail:true});}
    const lowerLanding={x:(x1+x2)/2,y:Math.min(y1,y2),z:y1<y2?z1-.28:z2+.28};
    const upperLanding={x:(x1+x2)/2,y:Math.max(y1,y2),z:y1<y2?z2+.28:z1-.28};
    stairs.push({id,x1,x2,z1,z2,y1,y2,axis:'z',lowerLanding,upperLanding});
    if(labelText)label(labelText,(x1+x2)/2,y1+2.45,z1-.16,w,.33,Math.PI);
  }
  function stairCore(c){
    for(let i=0;i<c.levels.length;i++){const level=c.levels[i],y=decks[level];landing(c.x-.16,c.x+7.36,c.z-3.1,c.z+.02,y);waypoint(c.id+'-'+level,c.x+3.6,y,c.z-1.5);label(c.title,0,y+2.65,c.z-3.2,3.8,.38,Math.PI);if(i===c.levels.length-1)continue;const next=decks[c.levels[i+1]],mid=(y+next)/2;
      flight(c.id+'-'+level+'-a',c.x,c.x+3.1,c.z,c.z+8,y,mid,null);
      landing(c.x,c.x+7.2,c.z+8,c.z+10.6,mid);
      flight(c.id+'-'+level+'-b',c.x+4.1,c.x+7.2,c.z,c.z+8,next,mid,null);
      // Half-landing rear rail, gold balustrades and closed lift doors at the core side.
      rod(mats.brass,[c.x,mid+1.03,c.z+10.5],[c.x+7.2,mid+1.03,c.z+10.5],.035);
      box(mats.brass,c.x+3.6,mid+.5,c.z+10.5,7.2,1,.04,true);
      for(const xx of[-5.4,5.4]){box(mats.rosewood,xx,y+1.55,c.z+9,2,3.1,.2,true);box(mats.brass,xx,y+1.35,c.z+8.87,1.4,2.55,.035);box(mats.dark,xx,y+1.35,c.z+8.84,.025,2.5,.02);label('ASCENSORE',xx,y+2.87,c.z+8.79,1.7,.26);}
    }
  }
  function partitionX(y,x,z1,z2,doorZ=null,mat=mats.rosewood){const h=3.3;if(doorZ===null){box(mat,x,y+h/2,(z1+z2)/2,.16,h,z2-z1,true);return;}if(doorZ-1>z1)box(mat,x,y+h/2,(z1+doorZ-1)/2,.16,h,doorZ-1-z1,true);if(doorZ+1<z2)box(mat,x,y+h/2,(z2+doorZ+1)/2,.16,h,z2-doorZ-1,true);box(mat,x,y+3.0,doorZ,.16,.6,2);}
  function roomShell(y,z1,z2,title,mat=mats.carpet,doors=[(z1+z2)/2],w=9.65){
    details.salon(y,z1,z2,title,w);for(const s of[-1,1]){windowWall(y,s*w,z1,z2,doors,mats.ash);for(const dz of doors)label(title,s*(w+.17),y+2.65,dz,Math.min(5.0,z2-z1-1),.43,s>0?Math.PI/2:-Math.PI/2);}
    wallZ(y,z1,-w,w,mats.ash,true);wallZ(y,z2,-w,w,mats.ash,true);const floorMat=mat===mats.carpet?(title.includes('FESTE')||title.includes('TEATRO')?mats.carpetWine:title.includes('CABINA')?mats.carpetOlive:mats.carpet):mat;finishFloor(y,-w+.16,w-.16,z1+.12,z2-.12,floorMat);
    for(const xx of[-w+.23,w-.23])box(mats.brass,xx,y+.043,(z1+z2)/2,.035,.012,z2-z1-.3);for(const zz of[z1+.26,z2-.26])box(mats.brass,0,y+.043,zz,w*2-.46,.012,.035);
    for(const side of[-1,1])for(const zz of[z1+3,z2-3]){const xx=side*(w-.18);box(mats.brass,xx,y+1.9,zz,.08,.63,.25);box(mats.glow,xx-side*.055,y+1.92,zz,.07,.43,.17);}
    for(let z=z1+3.5;z<z2-2;z+=7)for(const x of[-5,5])lamp(x,y,z);
  }
  function loungeFurniture(y,z1,z2,color=mats.aqua,w=9.6){for(let z=z1+4.3;z<z2-2.5;z+=8)for(const s of[-1,1]){sofa(s*5.5,y,z-1.4,color,Math.PI);chair(s*4.3,y,z+1.1,mats.ochre,0);chair(s*6.8,y,z+1.1,mats.coral,0);table(s*5.5,y,z,.56,.5);vase(s*5.5,y+.54,z);lamp(s*(w-.8),y,z-1,'standing');}}
  function ballroom(y,z1,z2,color=mats.coral){for(const z of [z1+2,z2-2])box(mats.brass,0,y+.052,z,8.04,.016,.053);
    for(const x of [-4,4])box(mats.brass,x,y+.052,(z1+z2)/2,.053,.016,z2-z1-4);
    box(mats.parquet,0,y+.037,(z1+z2)/2,8,.016,z2-z1-4);
    for(let zz=z1+5;zz<z2-3;zz+=7.25){
      cyl(mats.brass,0,y+3.02,zz,.047,.46);
      for(let a=0;a<6;a++){
        const x=Math.cos(a*Math.PI/3),dz=Math.sin(a*Math.PI/3);
        rod(mats.brass,[0,y+2.86,zz],[x,y+2.71,zz+dz],.021);
        instance('bud',mats.glow,x,y+2.643,zz+dz,.133,.133,.133);
      }
      light.pool(0,y,zz,5,4,.95,true);
    }for(let z=z1+1;z<z2;z+=2.4){box(mats.rosewood,0,y+3.25,z,18.7,.07,.06);for(const x of[-7,-3.5,0,3.5,7])box(mats.rosewood,x,y+3.23,z,.055,.07,2.4);}for(let z=z1+4;z<z2-2;z+=7)for(const s of[-1,1]){sofa(s*7.4,y,z,color,s>0?Math.PI/2:-Math.PI/2);table(s*5.8,y,z,.5,.51);}art(-5.4,y+1.9,z2-.18,5.3,1.65,Math.PI);}
  function dining(y,z1,z2,wide=true){for(let z=z1+4.2;z<z2-2.5;z+=7)for(const s of[-1,1]){const x=s*5.1;table(x,y,z,1.13,.79,true);for(let i=0;i<4;i++){const a=i*Math.PI/2;chair(x+Math.sin(a)*1.62,y,z+Math.cos(a)*1.62,i%2?mats.aqua:mats.ochre,a);cyl(mats.white,x+Math.sin(a)*.73,y+.835,z+Math.cos(a)*.73,.21,.025);details.setting(x,y,z,a,i===0);}vase(x,y+.84,z);}for(const x of[-7.6,7.6]){box(mats.rosewood,x,y+.5,z2-1.3,2.5,1,1,true);box(mats.marble,x,y+1.025,z2-1.3,2.55,.05,1.04);palm(x,y+1.06,z2-1.3,.82);}}
  function bench(x,y,z,rot=0){touch.seat(x,y,z,rot,'bench');light.pool(x,y,z,rot===0?1.52:.72,rot===0?.72:1.52,.8);instance('box',mats.ash,x,y+.47,z,2.1,.1,.5,0,rot,0);instance('box',mats.ash,x+Math.sin(rot)*.23,y+.85,z+Math.cos(rot)*.23,2.1,.56,.07,0,rot,0);for(const s of[-.8,.8])instance('box',mats.white,x+Math.cos(rot)*s,y+.23,z-Math.sin(rot)*s,.06,.46,.45,0,rot,0);}
  function bedCabin(y,z,side,number,deep=9.5){
    touch.seat(side*7.4,y,z,side*Math.PI/2,'bed');
    if(number!==353){
      touch.add('ticket',side*3.9,y+.8,z-2.7,1.74,.45,.77);
      touch.add('dressup',side*(deep-.63),y+1.12,z+3.0,1.15,2.24,.75);
    }else{
      touch.add('dressup',7.34,y+1.92,z+4.13,1.35,1.27,.24);
    }
    details.cabin(y,z,side,number,deep);const x=side*5.9,outer=deep,inner=2.05,z1=z-4.45,z2=z+4.45;box(mats.cream,side*(outer+inner)/2,y+1.62,z1,outer-inner,3.24,.14,true);box(mats.cream,side*(outer+inner)/2,y+1.62,z2,outer-inner,3.24,.14,true);partitionX(y,side*inner,z1,z2,z,mats.rosewood);finishFloor(y,side<0?-outer:-(-inner),side<0?-inner:outer,z1+.08,z2-.08,mats.carpet);
    box(mats.walnut,side*7.4,y+.32,z,1.6,.64,2.35,true);box(mats.linen,side*7.4,y+.68,z,1.56,.18,2.3);box(mats.aqua,side*7.4,y+.81,z+.62,1.58,.07,.7);box(mats.rosewood,side*7.4,y+.86,z-1.23,1.7,1.7,.1);box(mats.ash,side*3.9,y+.38,z-2.7,1.7,.76,.66,true);chair(side*4.1,y,z-1.6,mats.coral,0);if(number===353){
      cabin353=furnish353({root,m:mats,I:instance,box,rod,texture,light,vase,geometries,colliders,y,z});
    }else box(mats.rosewood,side*(outer-.63),y+1.12,z+3.0,1.15,2.24,.75,true);
    lamp(side*4.8,y,z);label(String(number),side*(inner-.1),y+2.25,z+.94,.85,.23,side<0?Math.PI/2:-Math.PI/2);waypoint('cabin-'+number,side*4.8,y,z);}
  function cabinRows(y,zs,base,deep=9.5){for(const s of[-1,1])for(let i=0;i<zs.length;i++)bedCabin(y,zs[i],s,base+(s<0?0:50)+i,deep);finishFloor(y,-1.9,1.9,Math.min(...zs)-4.45,Math.max(...zs)+4.45,mats.carpet);}
  function pool(y,z,width,length,id,name,deckName){
    box(mats.pooltile,0,y+.1,z,width+.6,.2,length+.6,true);box(mats.pool,0,y+.225,z,width,.035,length);
    for(const x of[-width/2-.35,width/2+.35])box(mats.linen,x,y+.24,z,.32,.18,length+.95);
    for(const zz of[z-length/2-.35,z+length/2+.35])box(mats.linen,0,y+.24,zz,width+1.0,.18,.32);
    touch.add('pond',0,y+.216,z,width,.19,length);
    details.basin(y,z,width,length);
    const viewingZ=z-length/2-2.3;destination(id,name,deckName,0,y,viewingZ,Math.PI,'Open water, deck chairs, and an uninterrupted ocean horizon.');waypoint(id+'-aft',0,y,z+length/2+1.4);
  }
  // Hull dimensions are a 232 m × 28 m working envelope, with an approximate
  // interpolated shape; no shipyard lines drawing has been traced.
  const hullStations=[[-116,.12],[-110,4.4],[-100,8.8],[-85,12],[-65,13.7],[-20,14],[35,14],[75,13.1],[95,10.7],[109,5.3],[116,.35]];
  {const vs=[],ix=[],levels=[[-5,.28],[-2,.72],[.2,.92],[4,1],[8,1]];for(const [y,s]of levels)for(const side of[1,-1])for(const [z,w]of side===1?hullStations:hullStations.slice().reverse())vs.push(w*s*side,y,z*(y<0?.965:1));const n=hullStations.length*2;for(let j=0;j<levels.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+i,d=(j+1)*n+(i+1)%n;ix.push(a,c,b,b,c,d);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();mats.hull.side=THREE.DoubleSide;root.add(new THREE.Mesh(g,mats.hull));}
  function hullWidth(z){for(let i=0;i<hullStations.length-1;i++){const a=hullStations[i],b=hullStations[i+1];if(z>=a[0]&&z<=b[0])return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]);}return .2;}
  for(let i=0;i<hullStations.length-1;i++){const a=hullStations[i],b=hullStations[i+1];for(const s of[-1,1]){rod(mats.white,[a[1]*s,7.65,a[0]],[b[1]*s,7.65,b[0]],.065);rod(mats.boot,[a[1]*.92*s,.15,a[0]],[b[1]*.92*s,.15,b[0]],.18);}}
  for(let z=-95;z<104;z+=3.4)for(const s of[-1,1]){cyl(mats.brass,s*(hullWidth(z)+.016),5.8,z,.19,.045,0,0,Math.PI/2);cyl(mats.porthole,s*(hullWidth(z)+.045),5.8,z,.155,.05,0,0,Math.PI/2);}
  const outlines={
    upper:outline([[-108,5.9],[-96,10.2],[-72,13.1],[65,13.3],[90,11.1],[104,6.8],[110,3.4]]),
    foyer:outline([[-110,4.2],[-98,9.4],[-75,13.1],[65,13.3],[90,11.1],[104,6.8],[112,3.0]]),
    promenade:outline([[-113,2.1],[-104,7.1],[-87,11.7],[-72,13.1],[65,13.3],[90,11.1],[104,6.8],[113,3.0]]),
    boat:outline([[-75,10.5],[-65,12.6],[70,12.6],[88,10.6],[99,7.9]]),
    lido:outline([[-72,9.7],[-62,12.3],[49,12.3],[66,10.8],[74,8.0]]),
    sun:outline([[-72,8.8],[-63,10.2],[25,10.2],[39,8.4]]),
    belvedere:outline([[-65,8.0],[-58,8.9],[25,8.9],[34,7.7]]),
  };
  for(const name of Object.keys(decks)){deck(decks[name],outlines[name],openings[name]);rail(decks[name],outlines[name]);}
  for(const c of stairSpecs)stairCore(c);
  // Upper Deck: accommodation, service passages, and tourist dining aft.
  const low=decks.upper;
  for(const s of[-1,1]){
    if(s<0)box(mats.cream,s*10.9,low+1.65,-20,.2,3.3,160,true);
    else{
      // Keep the original collision surface across the glazed portlight.
      for(const [za,zb]of[[-100,-56.14],[-54.76,60]])box(mats.cream,10.9,low+1.65,(za+zb)/2,.2,3.3,zb-za);
      colliders.push({x1:10.8,x2:11,z1:-100,z2:60,y1:low,y2:low+3.3});
    }
    for(let z=-91;z<58;z+=6){if(s===1&&z===-55)continue;cyl(mats.brass,s*10.77,low+1.75,z,.3,.07,0,0,Math.PI/2);cyl(mats.porthole,s*10.71,low+1.75,z,.24,.08,0,0,Math.PI/2);}}
  cabinRows(low,[-89,-78,-67,-56,-45,-13,-2,9,34,45],300,10.7);
  finishFloor(low,-10.7,10.7,-39,-20,mats.rubber);finishFloor(low,-10.7,10.7,13,28,mats.rubber);finishFloor(low,-10.7,10.7,50,70,mats.rubber);
  roomShell(low,70,102,'RISTORANTE · CLASSE TURISTICA',mats.rubber,[79,95],10.3);dining(low,70,102);
  zone('cabins','Upper Deck accommodation','Cabins and passages below the public rooms','Upper Deck',low,-10.8,10.8,-95,50,'cabin');
  zone('touristdining','Tourist dining room','The tourist restaurant occupies the aft Upper Deck','Upper Deck',low,-10.3,10.3,70,102);
  destination('cabin','Passenger stateroom','Upper Deck',4.8,low,-56,Math.PI/2,'A representative cabin within the documented accommodation deck.');
  destination('upper','Upper Deck passage','Upper Deck',0,low,-9,0,'Accommodation and linked stair cores.');
  destination('touristdining','Tourist dining room','Upper Deck',0,low,86,0,'The aft dining room, below the tourist public rooms.');
  // Foyer/Vestiboli Deck: restaurants and the rosewood-and-mustard entrance hall.
  const f=decks.foyer;
  for(const s of[-1,1])windowWall(f,s*10.6,-93,102,[-47,60,94],mats.rosewood);
  cabinRows(f,[-87,-76],140,10.3);
  finishFloor(f,-10.35,10.35,-69,-18,mats.rubber);
  // Chapel occupies the forward centreline, separate from the foyer.
  for(const x of[-4.6,4.6])partitionX(f,x,-67,-51,null,mats.rosewood);
  wallZ(f,-67,-4.6,4.6,mats.rosewood,false);wallZ(f,-51,-4.6,4.6,mats.rosewood,true);
  finishFloor(f,-4.45,4.45,-66.9,-51.1,mats.rubber);
  box(mats.cream,0,f+.55,-64.5,3.6,1.1,1.1,true);box(mats.brass,0,f+2.1,-66.8,.1,1.3,.04);box(mats.brass,0,f+2.32,-66.8,.66,.08,.04);
  for(const z of[-61,-58,-55])for(const x of[-2.7,2.7])bench(x,f,z);
  label('CAPPELLA',0,f+2.7,-50.87,3,.4);zone('chapel','Chapel','A quiet chapel forward of the first-class foyer','Foyer Deck',f,-4.6,4.6,-67,-51);destination('chapel','Chapel','Foyer Deck',0,f,-54,0,'The centreline chapel shown on the original passenger plan.');
  // Three broad illuminated ceiling recesses described in the contemporary report.
  for(const z of[-47,-40,-21]){box(mats.rosewood,0,f+3.26,z,15.2,.08,4.2);box(mats.glow,0,f+3.205,z,14.6,.035,3.65);for(const x of[-7.45,7.45])box(mats.brass,x,f+3.18,z,.045,.03,3.8);}
  sofa(7.3,f,-45,mats.ochre,Math.PI/2);sofa(-7.3,f,-45,mats.coral,-Math.PI/2);box(mats.rosewood,-7.7,f+.52,-20.7,3.5,1.04,1.0,true);label('INFORMAZIONI',-7.7,f+1.85,-18.23,2.5,.34,Math.PI);label('LEONARDO DA VINCI',0,f+2.6,-18.14,5.5,.5,Math.PI);light.pool(-7.7,f,-20.7,2.67,1.02,.92);
  roomShell(f,-18,8,'RISTORANTE CAPRI',mats.rubber,[-9,1],10.3);dining(f,-18,8);art(5.85,f+1.82,-17.818,5.28,1.76,0,true);art(-6,f+1.85,7.83,5.2,1.6,Math.PI);
  // Service/galley block between the two class restaurants; passages remain open.
  finishFloor(f,-10.3,10.3,8,31,mats.rubber);
  for(const x of[-7.2,7.2]){partitionX(f,x,8,31,null,mats.cream);for(const z of[12,20,28])box(mats.silver,x+(x<0?-1.3:1.3),f+.47,z,1.65,.94,3.8,true);}label('CUCINE',-8.5,f+2.55,8.1,1.8,.4);label('CUCINE',8.5,f+2.55,8.1,1.8,.4);
  roomShell(f,31,53,'RISTORANTE · CLASSE CABINA',mats.rubber,[39,47],10.3);dining(f,31,53);
  finishFloor(f,-10.3,10.3,53,70,mats.rubber);
  roomShell(f,70,102,'SALONE · CLASSE TURISTICA',mats.carpet,[78,96],10.3);ballroom(f,70,102,mats.aqua);
  zone('foyer','First-class foyer','Rosewood, mustard flooring, and the Golden Staircase','Foyer Deck',f,-10.6,10.6,-51,-18);
  zone('dining','Ristorante Capri','First-class dining on the deck below the promenade','Foyer Deck',f,-10.3,10.3,-18,8);
  zone('cabindining','Cabin-class dining room','A separate restaurant aft of the central service spaces','Foyer Deck',f,-10.3,10.3,31,53);
  zone('touristsaloon','Tourist ballroom and lounge','The aft public saloon above the tourist restaurant','Foyer Deck',f,-10.3,10.3,70,102);
  destination('foyer','Golden Staircase & foyer','Foyer Deck',0,f,-43,Math.PI,'The first-class entrance hall and connected principal stair core.');
  destination('dining','Ristorante Capri','Foyer Deck',0,f,-5,0,'First-class dining one deck below the Promenade.');
  destination('cabindining','Cabin-class dining room','Foyer Deck',0,f,42,0,'Aft of the service and galley spaces.');
  destination('touristsaloon','Tourist ballroom & lounge','Foyer Deck',0,f,87,0,'The aft tourist public room.');
  // Promenade/Passeggiata Deck: room sequence read from the 1959 plan.
  const p=decks.promenade;
  roomShell(p,-77,-61,'CINEMA · TEATRO',mats.carpet,[-64],9.65);
  box(mats.rosewood,0,p+.18,-74.5,13.4,.36,3.8,true);box(mats.linen,0,p+1.85,-76.82,11,2.2,.05);for(const x of[-6.9,6.9])box(mats.coral,x,p+1.7,-76.7,.65,3.3,.28);
  for(const z of[-71.3,-68.7,-66.1])for(const x of[-7.4,-5.7,-4.0,4.0,5.7,7.4])chair(x,p,z,mats.coral,0);
  roomShell(p,-61,-36,'SALA DELLE FESTE · PRIMA CLASSE',mats.carpet,[-50],9.65);ballroom(p,-61,-36);
  // Silent grand piano; no borrowed score or music.
  box(mats.black,-6.8,p+.74,-40.1,2.2,.18,2.1,true);box(mats.black,-6.8,p+.94,-39.4,2.2,.22,1);box(mats.linen,-6.8,p+.82,-41.05,1.8,.08,.25);for(let i=0;i<23;i++)box(mats.black,-7.62+i*.075,p+.88,-40.98,.028,.07,.12);for(const x of[-7.7,-5.9])for(const z of[-40.8,-39.2])cyl(mats.black,x,p+.35,z,.045,.7);box(mats.black,-6.8,p+.42,-42,1.1,.14,.42,true);
  roomShell(p,-36,-18,"SCALA D'ORO",mats.rubber,[-27],9.65);
  roomShell(p,-18,10,'SALONE SOGGIORNO · PRIMA CLASSE',mats.carpet,[-5],9.65);loungeFurniture(p,-18,10);art(-5.3,p+1.85,9.85,5,1.6,Math.PI);
  roomShell(p,10,29,'LETTURA · CARTE · GRANDE BAR',mats.carpet,[13,24],9.65);
  // Small cocktail areas flank the central route; writing and cards sit beside the middle core.
  for(const s of[-1,1])partitionX(p,s*4.4,17.8,29,26,mats.ash);
  for(const x of[-6.9,6.9]){box(mats.ash,x,p+.55,12,3.7,1.1,.82,true);box(mats.marble,x,p+1.12,12,3.85,.08,.97);for(const xx of[x-.95,x,x+.95]){cyl(mats.brass,xx,p+.4,14.1,.04,.8);cyl(mats.aqua,xx,p+.83,14.1,.28,.11);}for(const zz of[12,15])cyl(mats.glow,x,p+3.15,zz,.25,.05);}
  label('GRANDE BAR',-6.9,p+2.6,10.15,3.8,.38);label('SALA LETTURA E SCRITTURA',-6.9,p+2.6,28.86,4.9,.35,Math.PI);label('SALA DA GIOCO',6.9,p+2.6,28.86,3.7,.36,Math.PI);
  for(const z of[21.3,26]){box(mats.ash,-7.2,p+.76,z,2.3,.1,1.0,true);chair(-7.2,p,z+1.0,mats.leather,0);table(6.9,p,z,.75,.7);chair(5.7,p,z,mats.ochre,-Math.PI/2);chair(8.1,p,z,mats.aqua,Math.PI/2);}
  for(const h of[.4,.9,1.4,1.9]){box(mats.rosewood,-9.3,p+h,23,.18,.08,8);for(let i=0;i<18;i++)box([mats.coral,mats.dark,mats.ochre][i%3],-9.15,p+h+.19,19.3+i*.42,.22,.32,.26);}
  roomShell(p,29,53,'SALA FESTE E SOGGIORNO · CABINA',mats.carpet,[40],9.65);ballroom(p,29,53,mats.ochre);
  roomShell(p,53,75,'GRANDE BAR · CLASSE CABINA',mats.carpet,[61,72],9.65);
  // The documented cabin-class counter has horizontal timber ribs, blue leather,
  // and a pale ash egg-crate ceiling. Exact joinery remains representative.
  for(const s of[-1,1]){for(let i=0;i<13;i++){const a=-.7+i*1.4/12,x=s*7.2+Math.sin(a)*1.5,z=70+Math.cos(a)*1.2;instance('box',mats.rosewood,x,p+.55,z,.27,1.1,.7,0,-a,0);instance('box',mats.marble,x,p+1.12,z,.32,.08,.92,0,-a,0);for(const h of[.22,.4,.58,.76,.94])instance('box',mats.ash,x,p+h,z+.36,.29,.035,.035,0,-a,0);}colliders.push({x1:s<0?-8.8:5.6,x2:s<0?-5.6:8.8,z1:70.3,z2:71.8,y1:p,y2:p+1.2});for(const xx of[s*6.5,s*7.8]){cyl(mats.brass,xx,p+.4,72.8,.04,.8);cyl(mats.aqua,xx,p+.83,72.8,.29,.12);}}
  for(let z=54;z<75;z+=1.5){box(mats.ash,0,p+3.25,z,19.2,.08,.06);for(let x=-9;x<=9;x+=1.5)box(mats.ash,x,p+3.23,z,.06,.08,1.5);}
  for(const x of[-7,7]){chair(x,p,55.5,mats.aqua,0);table(x,p,57.1,.5,.5);}
  roomShell(p,75,83,'VESTIBOLO · LIDO TURISTICO',mats.rubber,[79],9.65);
  roomShell(p,83,98,'VERANDA PISCINA · CLASSE TURISTICA',mats.marble,[89,95],9.45);loungeFurniture(p,83,98,mats.aqua,9.45);
  // Glass-enclosed side promenades, with openings at their ends and midship.
  for(const s of[-1,1]){windowWall(p,s*12.5,-61,75,[-58,5,71],mats.cream);for(let z=-55;z<70;z+=18)bench(s*10.15,p,z,s>0?-Math.PI/2:Math.PI/2);}
  zone('promenade','Enclosed ocean promenade','A sheltered passage beside the Atlantic','Promenade Deck',p,9.8,12.4,-61,75,'lounge');
  zone('promenade-port','Enclosed ocean promenade','A sheltered passage beside the Atlantic','Promenade Deck',p,-12.4,-9.8,-61,75,'lounge');
  pool(p,106.2,4.4,7.4,'touristpool','Tourist pool terrace','Promenade Deck');
  zone('theater','Cinema and theater','The auditorium at the forward end of the public deck','Promenade Deck',p,-9.65,9.65,-77,-61);
  zone('ballroom','First-class ballroom','A separate ballroom ahead of the main stair core','Promenade Deck',p,-9.65,9.65,-61,-36);
  zone('goldenstair','Golden Staircase','The principal stair and lift group','Promenade Deck',p,-9.65,9.65,-36,-18);
  zone('lounge','First-class lounge','The lounge aft of the main stair core','Promenade Deck',p,-9.65,9.65,-18,10);
  zone('firstbar','First-class cocktail lounge','Pale ash and flush glass lighting','Promenade Deck',p,-9.65,9.65,10,17.8);
  zone('library','Reading and writing room','A small room beside the middle stair core','Promenade Deck',p,-9.65,-4.4,17.8,29);
  zone('cards','Card room','Quiet tables beside the central core','Promenade Deck',p,4.4,9.65,17.8,29);
  zone('cabinsaloon','Cabin-class ballroom and lounge','The combined saloon shown aft of the first-class rooms','Promenade Deck',p,-9.65,9.65,29,53);
  zone('cabinbar','Cabin-class cocktail lounge','Blue upholstery and a ribbed timber bar','Promenade Deck',p,-9.65,9.65,53,75);
  zone('touristveranda','Tourist pool veranda','The sheltered room ahead of the lowest pool terrace','Promenade Deck',p,-9.45,9.45,83,98);
  zone('touristpool','Tourist pool terrace','The lowest and furthest-aft of the three pools','Promenade Deck',p,-11.5,11.5,98,114,'pool');
  destination('promenade','Enclosed ocean promenade','Promenade Deck',11.2,p,-46,-.4,'The long glazed passage beside the first-class public rooms.');
  destination('theater','Cinema & theater','Promenade Deck',0,p,-64,0,'The forward auditorium is separate from the ballroom.');
  destination('ballroom','First-class ballroom','Promenade Deck',0,p,-48,0,'Forward of the main stair and lift core.');
  destination('lounge','First-class lounge','Promenade Deck',0,p,-5,0,'Quiet seating aft of the Golden Staircase.');
  destination('firstbar','First-class cocktail lounge','Promenade Deck',0,p,13,Math.PI/2,'The small Grande Bar beside the first-class lounge.');
  destination('library','Reading & writing room','Promenade Deck',-5.6,p,27.2,0,'The reading room adjoining the midship core.');
  destination('cards','Card room','Promenade Deck',5,p,27.2,0,'The companion room beside the central core.');
  destination('cabinsaloon','Cabin-class ballroom & lounge','Promenade Deck',0,p,42,0,'The larger combined saloon farther aft.');
  destination('cabinbar','Cabin-class cocktail lounge','Promenade Deck',0,p,73,0,'A second Grande Bar with a ribbed curved counter.');
  destination('touristveranda','Tourist pool veranda','Promenade Deck',0,p,91,Math.PI,'The veranda leading to the aft tourist lido.');
  // Boat/Lance Deck: mostly cabins, with the Portofino veranda and second pool aft.
  const b=decks.boat;
  for(const s of[-1,1])windowWall(b,s*9.9,-69,64,[-64,-29,12,59],mats.ash);
  cabinRows(b,[-62,-51,-41,-13,-2,9,34,45],60,9.65);
  for(const [z1,z2]of[[-38,-20],[13,29],[50,65]])finishFloor(b,-9.7,9.7,z1,z2,mats.rubber);
  wallZ(b,-69,-9.9,9.9,mats.ash,true);
  roomShell(b,65,78,'VERANDA PORTOFINO',mats.marble,[72],9.9);loungeFurniture(b,65,78,mats.coral,9.9);
  pool(b,87,6.6,10.6,'cabinpool','Cabin-class pool terrace','Boat Deck');
  zone('boatcabins','Boat Deck cabins','Accommodation with open passages along the ship’s sides','Boat Deck',b,-9.9,9.9,-69,65,'cabin');
  zone('portofino','Veranda Portofino','The cabin-class pool veranda on Boat Deck','Boat Deck',b,-9.9,9.9,65,78);
  zone('cabinpool','Cabin-class pool terrace','The middle terrace, aft of the upper Lido deck','Boat Deck',b,-12,12,78,100,'pool');
  destination('boats','Open Boat Deck promenade','Boat Deck',11.1,b,-13,0,'Cabins line this deck; the lifeboats hang alongside Lido above.');
  destination('portofino','Veranda Portofino','Boat Deck',0,b,73.5,Math.PI,'The sheltered cabin-class veranda beside its pool terrace.');
  // Lido Deck: first-class cabins, pool veranda, and uppermost pool terrace.
  const l=decks.lido;
  for(const s of[-1,1])windowWall(l,s*9.9,-68,28,[-63,-29,11,25],mats.ash);
  cabinRows(l,[-61,-50,-40,-13,-2,9],10,9.65);
  for(const [z1,z2]of[[-38,-20],[13,28]])finishFloor(l,-9.7,9.7,z1,z2,mats.rubber);
  wallZ(l,-68,-9.9,9.9,mats.ash,true);
  roomShell(l,28,41,'VERANDA PISCINA · PRIMA CLASSE',mats.marble,[35],9.9);loungeFurniture(l,28,41,mats.ochre,9.9);
  pool(l,51.7,7.2,12.0,'pool','First-class pool terrace','Lido Deck');
  // Small children's basin shown beside the first-class adult pool.
  box(mats.pooltile,-5.5,l+.1,44.5,2.0,.2,3.0,true);box(mats.pool,-5.5,l+.22,44.5,1.6,.035,2.6);
  zone('lidocabins','First-class accommodation','Cabins and quiet passages on Lido Deck','Lido Deck',l,-9.9,9.9,-68,28,'cabin');
  zone('veranda','First-class pool veranda','The sheltered room ahead of the upper pool terrace','Lido Deck',l,-9.9,9.9,28,41);
  zone('pool','First-class pool terrace','The highest of the three stepped aft lidos','Lido Deck',l,-12.5,12.5,41,75,'pool');
  destination('veranda','First-class pool veranda','Lido Deck',0,l,35,Math.PI,'Cabins forward, open-air pool terrace aft.');
  // Eight boats per side alongside Lido: seven long boats and a smaller forward craft.
  const boatPositions=[-58,-43,-28,-13,2,17,32,47];
  for(const s of[-1,1])for(let i=0;i<boatPositions.length;i++){const z=boatPositions[i],x=s*11.3,y=l+2.65,sz=i===0?.67:1;const sh=new THREE.Shape();sh.moveTo(-1.0,-3.4*sz);sh.quadraticCurveTo(-1.28,0,-1,3.4*sz);sh.quadraticCurveTo(0,4.6*sz,1,3.4*sz);sh.quadraticCurveTo(1.28,0,1,-3.4*sz);sh.quadraticCurveTo(0,-4.6*sz,-1,-3.4*sz);const g=new THREE.ExtrudeGeometry(sh,{depth:.56,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.15,bevelThickness:.18});g.rotateX(-Math.PI/2);const mesh=new THREE.Mesh(g,mats.white);mesh.position.set(x,y,z);root.add(mesh);box(mats.ash,x,y+.59,z,1.3,.06,6.6*sz);for(let zz=-2.4*sz;zz<=2.4*sz;zz+=1.2*sz)box(mats.cream,x,y+.72,z+zz,1.8,.07,.18);for(const zz of[-2.7*sz,2.7*sz]){rod(mats.white,[s*10.1,l+.05,z+zz],[s*10.1,l+4.0,z+zz],.1);rod(mats.white,[s*10.1,l+4,z+zz],[s*11.3,l+4.2,z+zz],.09);rod(mats.silver,[s*11.3,l+4.1,z+zz],[s*11.3,y+.68,z+zz],.016);}}
  // Sun Deck: forward bridge and officers' rooms, with aft views over first-class Lido.
  const u=decks.sun;
  for(const sign of[-1,1]){windowWall(u,sign*8.1,-69,-48,[-51],mats.cream);label('PONTE DI COMANDO',sign*8.27,u+2.65,-51,4.5,.43,sign>0?Math.PI/2:-Math.PI/2);}
  wallZ(u,-48,-8.1,8.1,mats.cream,true);finishFloor(u,-7.95,7.95,-68.9,-48.1,mats.rosewood);for(const x of[-4.8,4.8])lamp(x,u,-57);
  box(mats.white,0,u+3.3,-58.5,16.4,.22,21.2);
  for(const x of[-5.2,5.2]){box(mats.dark,x,u+.52,-66.5,3.5,1.04,1.0,true);instance('box',mats.black,x,u+1.1,-66.5,3.6,.08,1.1,.17,0,0);for(const dx of[-1,0,1]){cyl(mats.brass,x+dx,u+1.18,-66.5,.19,.03,.17,0,0);cyl(mats.linen,x+dx,u+1.2,-66.5,.16,.025,.17,0,0);rod(mats.black,[x+dx,u+1.22,-66.5],[x+dx+.1,u+1.23,-66.54],.009);}}
  // Clear forward bridge glazing, with a centre door to the foredeck.
  for(const x of[-4.8,4.8]){box(mats.glass,x,u+1.9,-69,6.6,2.15,.025);box(mats.white,x,u+.45,-69,6.6,.9,.1,true);box(mats.white,x,u+3.12,-69,6.6,.3,.15);for(const dx of[-3.3,-1.1,1.1,3.3])box(mats.white,x+dx,u+1.9,-69,.07,2.7,.12);colliders.push({x1:x-3.3,x2:x+3.3,z1:-69.08,z2:-68.92,y1:u,y2:u+3.2});}
  box(mats.rosewood,0,u+.56,-64.7,.65,1.12,.7,true);const wheel=new THREE.Mesh(new THREE.TorusGeometry(.48,.035,8,32),mats.ash);wheel.position.set(0,u+1.3,-64.25);root.add(wheel);cyl(mats.brass,0,u+1.3,-64.24,.11,.1,Math.PI/2);
  for(const x of[-2,2]){cyl(mats.brass,x,u+.63,-64.0,.1,1.25);cyl(mats.brass,x,u+1.3,-64,.29,.16,Math.PI/2);cyl(mats.linen,x,u+1.3,-63.9,.25,.025,Math.PI/2);}
  box(mats.ash,4.8,u+.84,-55.2,3.8,.16,2.4,true);for(const x of[3.2,6.4])for(const z of[-56.1,-54.3])box(mats.rosewood,x,u+.4,z,.1,.8,.1);box(mats.linen,4.8,u+.94,-55.2,3.4,.025,1.9);for(let z=-55.9;z<-54.5;z+=.28)box(mats.aqua,4.8,u+.959,z,3.0,.007,.009);
  for(const s of[-1,1])windowWall(u,s*8.8,-48,30,[-41,-22,12,27],mats.cream);
  cabinRows(u,[-42,-13,-2],500,8.6);finishFloor(u,-8.6,8.6,-38,-20,mats.rubber);finishFloor(u,-8.6,8.6,13,30,mats.rubber);wallZ(u,30,-8.8,8.8,mats.cream,true);
  zone('bridge','Navigation bridge','The forward bridge on Sun Deck','Sun Deck',u,-8.1,8.1,-69,-48,'machinery');
  zone('officers','Sun Deck passages','Officers’ rooms and the upper stair cores','Sun Deck',u,-8.8,8.8,-48,30,'cabin');
  destination('bridge','Navigation bridge','Sun Deck',0,u,-58.5,0,'Forward sea views from the wheel and engine telegraphs.');
  destination('sun','Sun Deck terrace','Sun Deck',0,u,35,Math.PI,'An open terrace overlooking the upper Lido.');
  // Belvedere is a separate sports deck above Sun, with a small forward tennis area.
  const top=decks.belvedere;
  const courtX=7,courtZ1=-61,courtZ2=-39;box(mats.green,0,top+.017,(courtZ1+courtZ2)/2,courtX*2,.025,courtZ2-courtZ1);
  for(const x of[-courtX,-courtX+1.2,courtX-1.2,courtX])box(mats.linen,x,top+.038,(courtZ1+courtZ2)/2,.045,.012,courtZ2-courtZ1);
  for(const z of[courtZ1,courtZ1+5.5,(courtZ1+courtZ2)/2,courtZ2-5.5,courtZ2])box(mats.linen,0,top+.038,z,courtX*2,.012,.045);
  box(mats.linen,0,top+.038,-50,.045,.012,11);
  for(const x of[-7.4,7.4])cyl(mats.white,x,top+.5,-50,.035,1.0);
  for(let x=-7.3;x<=7.3;x+=.28)rod(mats.cream,[x,top+.15,-50],[x,top+.95,-50],.009);for(let h=.15;h<=.95;h+=.16)rod(mats.cream,[-7.3,top+h,-50],[7.3,top+h,-50],.009);
  colliders.push({x1:-7.4,x2:7.4,z1:-50.04,z2:-49.96,y1:top,y2:top+1.05});
  label('BELVEDERE · SPAZIO PER GIOCHI',0,top+.9,31.9,4.9,.4,Math.PI);
  for(const x of[-6.5,6.5])bench(x,top,28,0);
  // Single funnel and casing aft of the principal upper core; shape is approximate.
  const funnel=new THREE.Group();funnel.position.set(0,top,-5);root.add(funnel);
  function funnelSection(y,h,mat,scale=1){const g=new THREE.CylinderGeometry(1,1,h,32);g.scale(3.1*scale,1,7.4*scale);const m=new THREE.Mesh(g,mat);m.position.y=y+h/2;funnel.add(m);}
  funnelSection(0,6.4,mats.white);funnelSection(6.4,.3,mats.green);funnelSection(6.7,.26,mats.white);funnelSection(6.96,.8,mats.red);funnelSection(7.76,1.35,mats.black,.98);colliders.push({x1:-3.25,x2:3.25,z1:-12.6,z2:2.6,y1:top,y2:top+9.2});for(const x of[-1.5,0,1.5])box(mats.black,x,top+9.18,-5,1,.4,3.2);
  zone('sports','Belvedere sports deck','The uppermost games terrace and forward tennis area','Belvedere Deck',top,-9,9,-66,35,'deck');
  destination('belvedere','Belvedere sports deck','Belvedere Deck',5,top,-39,-Math.PI/2,'A separate upper deck for games, above Sun Deck.');
  destination('belvedereaft','Belvedere aft terrace','Belvedere Deck',0,top,27,Math.PI,'Open air behind the single funnel.');
  waypoint('tennis-forward',0,top,-58);
  // Mast, rigging, and forecastle equipment. No moving people or artificial activity.
  cyl(mats.white,0,u+7.7,-71,.12,15.4);rod(mats.white,[-4.8,u+10,-71],[4.8,u+10,-71],.07);rod(mats.silver,[0,u+15.2,-71],[-7.7,u+3.3,-64],.009);rod(mats.silver,[0,u+15.2,-71],[7.7,u+3.3,-64],.009);
  for(const z of[-103,-97])for(const x of[-3.5,3.5]){box(mats.dark,x,p+.3,z,1.3,.6,1.1,true);cyl(mats.brass,x,p+.65,z,.28,.5);rod(mats.black,[x,p+.12,z],[x*.5,p+.12,-108],.055);}
  for(const s of[-1,1])for(const z of[-89,98]){cyl(mats.dark,s*7.0,p+.3,z,.23,.6);cyl(mats.dark,s*7.0+1,p+.3,z,.23,.6);box(mats.dark,s*7.0+.5,p+.1,z,1.6,.16,.55);}
  destination('bow','Forward open deck','Promenade Deck',0,p,-94,0,'The open foredeck ahead of the auditorium.');
  destination('stern','Aft ocean rail','Promenade Deck',0,p,112.0,Math.PI,'The stern beyond the tourist pool terrace.');
  for(const [name,y]of Object.entries(decks)){const bounds=outlines[name];const zs=bounds.map(v=>v[1]);zone(name+'-outside',deckNames[name],name==='upper'?'Accommodation deck passages':'The quiet Atlantic beyond the ship',deckNames[name],y,-14,14,Math.min(...zs)-1,Math.max(...zs)+1,name==='upper'?'cabin':'deck');}
  // New bilingual wayfinding for the walk, designed in a restrained period style.
  // These are readable interpretive signs, not claimed facsimiles of original signs.
  function signText(q,text,x,y,size,maxWidth,color='#f0e4c6',family='Arial',weight='400',align='left'){
    const value=String(text??'');let px=size;q.textAlign=align;q.textBaseline='middle';
    for(let i=0;i<10;i++){q.font=`${weight} ${px}px ${family}`;const m=q.measureText?.(value);const measured=Number.isFinite(m?.width)?m.width:value.length*px*.55;if(measured<=maxWidth)break;px*=.9;}
    q.fillStyle=color;q.fillText(value,x,y,maxWidth);
  }
  function signArrow(q,x,y,type,color='#d3b77c'){
    const v=type==='fore'?[0,-1]:type==='aft'?[0,1]:type==='left'?[-1,0]:[1,0];
    const ex=x+v[0]*28,ey=y+v[1]*28,bx=x-v[0]*28,by=y-v[1]*28;q.strokeStyle=color;q.lineWidth=7;q.lineCap='round';q.lineJoin='round';q.beginPath();q.moveTo(bx,by);q.lineTo(ex,ey);q.moveTo(ex-v[0]*20-v[1]*17,ey-v[1]*20+v[0]*17);q.lineTo(ex,ey);q.lineTo(ex-v[0]*20+v[1]*17,ey-v[1]*20-v[0]*17);q.stroke();
  }
  function signBorder(q,w,h,paper=false){q.fillStyle=paper?'#eee4cc':'#14343c';q.fillRect(0,0,w,h);q.strokeStyle=paper?'#9d8154':'#c2a36b';q.lineWidth=6;q.strokeRect(20,20,w-40,h-40);q.lineWidth=1.5;q.strokeRect(33,33,w-66,h-66);}
  function worldPlaque(spec,draw){
    const canvas=document.createElement('canvas');canvas.width=spec.pixelWidth||1200;canvas.height=spec.pixelHeight||900;const q=canvas.getContext('2d');draw(q,canvas.width,canvas.height);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;textures.push(tex);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(spec.width,spec.height),new THREE.MeshBasicMaterial({map:tex,side:THREE.FrontSide,toneMapped:false}));mesh.position.set(spec.x,spec.y+spec.centerY,spec.z);mesh.rotation.y=spec.rotation||0;mesh.name='Wayfinding · '+spec.title;root.add(mesh);
    const nx=Math.sin(spec.rotation||0),nz=Math.cos(spec.rotation||0);
    instance('box',mats.brass,spec.x-nx*.025,spec.y+spec.centerY,spec.z-nz*.025,spec.width+.055,spec.height+.055,.035,0,spec.rotation||0,0);
    if(spec.standing){const reverse=new THREE.Mesh(mesh.geometry,mesh.material);reverse.position.set(spec.x-nx*.05,spec.y+spec.centerY,spec.z-nz*.05);reverse.rotation.y=(spec.rotation||0)+Math.PI;reverse.name='Wayfinding reverse · '+spec.title;root.add(reverse);}
    if(spec.standing){for(const dx of[-spec.width*.34,spec.width*.34]){const px=spec.x+Math.cos(spec.rotation||0)*dx,pz=spec.z-Math.sin(spec.rotation||0)*dx;cyl(mats.brass,px,spec.y+.59,pz,.022,1.18);cyl(mats.rosewood,px,spec.y+.025,pz,.16,.05);}}
    const d=spec.viewDistance||1.8;
    signposts.push({id:spec.id,kind:spec.kind,x:spec.x+nx*d,y:spec.y,z:spec.z+nz*d,title:spec.title,deckId:spec.deckId,roomId:spec.roomId||null,menuId:spec.menuId||null,facing:[-nx,-nz],triggerRadius:spec.kind==='menu'?2.8:2.5,board:{x:spec.x,y:spec.y+spec.centerY,z:spec.z},normal:[nx,nz]});
  }
  const deckItalian={upper:'PONTE SUPERIORE',foyer:'PONTE VESTIBOLI',promenade:'PONTE PASSEGGIATA',boat:'PONTE LANCE',lido:'PONTE LIDO',sun:'PONTE DEL SOLE',belvedere:'PONTE BELVEDERE'};
  const mainDirectory={
    upper:{room:'cabins',fore:['Cabine passeggeri','Passenger cabins'],aft:['Ristorante classe turistica','Tourist dining room']},
    foyer:{room:'foyer',fore:['Cappella · Vestibolo','Chapel · First-class foyer'],aft:['Ristorante Capri · Ristoranti','Capri · Cabin and tourist rooms']},
    promenade:{room:'goldenstair',fore:['Sala delle feste · Teatro','First-class ballroom · Theater'],aft:['Saloni · Piscina turistica','Lounges · Tourist pool']},
    boat:{room:'boatcabins',fore:['Cabine passeggeri','Passenger cabins'],aft:['Veranda Portofino · Piscina','Portofino veranda · Cabin-class pool']},
    lido:{room:'lidocabins',fore:['Cabine di prima classe','First-class cabins'],aft:['Veranda · Piscina prima classe','Veranda · First-class pool']},
    sun:{room:'officers',fore:['Ponte di comando','Navigation bridge'],aft:['Terrazza di poppa','Aft sun terrace']},
    belvedere:{room:'sports',fore:['Tennis · Spazio per giochi','Tennis · Games deck'],aft:['Passeggiata di poppa','Open aft terrace']},
  };
  const levelOrder=Object.keys(decks);
  function directoryPlaque(level,c,labelItalian,englishTitle,rows){
    worldPlaque({id:`directory-${c.id}-${level}`,kind:'directory',x:c.id==='aft'?5.0:6.6,y:decks[level],z:c.z-1.72,centerY:1.82,width:2.15,height:1.61,standing:true,rotation:0,viewDistance:1.8,title:englishTitle,deckId:level,roomId:mainDirectory[level].room},(q,w,h)=>{
      signBorder(q,w,h);signText(q,'LEONARDO DA VINCI',w/2,83,31,w-120,'#ceb579','Georgia','400','center');signText(q,deckItalian[level],w/2,159,70,w-120,'#f5ead0','Georgia','400','center');signText(q,deckNames[level],w/2,219,39,w-150,'#c8d1ca','Arial','400','center');
      q.strokeStyle='#b59b67';q.lineWidth=2;q.beginPath();q.moveTo(70,260);q.lineTo(w-70,260);q.stroke();
      rows.forEach((r,i)=>{const top=292+i*126;signArrow(q,105,top+45,r.direction);signText(q,r.label,171,top,30,w-230,'#d1b97e','Arial','600');signText(q,r.it,171,top+43,48,w-235,'#f4e9cf','Georgia');signText(q,r.en,171,top+85,34,w-235,'#c9d4cf');});
      signText(q,labelItalian+'  ·  '+englishTitle,w/2,h-49,27,w-130,'#c8ad76','Arial','400','center');
    });
  }
  for(let i=0;i<levelOrder.length;i++){const level=levelOrder[i],data=mainDirectory[level];const rows=[{label:'PRUA · BOW',direction:'fore',it:data.fore[0],en:data.fore[1]},{label:'POPPA · AFT',direction:'aft',it:data.aft[0],en:data.aft[1]}];
    if(i<levelOrder.length-1)rows.push({label:'SU · UPSTAIRS',direction:'left',it:deckItalian[levelOrder[i+1]],en:deckNames[levelOrder[i+1]]});
    if(i>0)rows.push({label:'GIÙ · DOWNSTAIRS',direction:'left',it:deckItalian[levelOrder[i-1]],en:deckNames[levelOrder[i-1]]});
    directoryPlaque(level,stairSpecs[0],"SCALA D'ORO",'Golden Staircase',rows);
  }
  const aftDirections={
    upper:{fore:['Cabine passeggeri','Passenger cabins'],aft:['Ristorante classe turistica','Tourist dining room'],up:'foyer'},
    foyer:{fore:['Ristorante classe cabina','Cabin-class dining room'],aft:['Salone classe turistica','Tourist ballroom and lounge'],up:'promenade',down:'upper'},
    promenade:{fore:['Sala feste e soggiorno','Cabin-class ballroom and lounge'],aft:['Grande Bar · Piscina turistica','Cabin cocktail lounge · Tourist pool'],up:'boat',down:'foyer'},
  };
  for(const [level,d]of Object.entries(aftDirections)){const rows=[{label:'PRUA · BOW',direction:'fore',it:d.fore[0],en:d.fore[1]},{label:'POPPA · AFT',direction:'aft',it:d.aft[0],en:d.aft[1]}];if(d.up)rows.push({label:'SU · UPSTAIRS',direction:'left',it:deckItalian[d.up],en:deckNames[d.up]});if(d.down)rows.push({label:'GIÙ · DOWNSTAIRS',direction:'left',it:deckItalian[d.down],en:deckNames[d.down]});directoryPlaque(level,stairSpecs[2],'SCALA DI POPPA','Aft staircase',rows);}
  function roomPlaque(spec){worldPlaque({...spec,kind:'room',centerY:1.7,width:spec.width||2.4,height:.88,pixelHeight:440,viewDistance:spec.viewDistance||1.5,rotation:0},(q,w,h)=>{signBorder(q,w,h);signText(q,'LEONARDO DA VINCI',w/2,68,29,w-100,'#cdb279','Georgia','400','center');signText(q,spec.italian,w/2,169,78,w-100,'#f6e9cb','Georgia','400','center');signText(q,spec.title,w/2,258,51,w-110,'#d4dfd9','Arial','400','center');if(spec.detail)signText(q,spec.detail,w/2,355,31,w-110,'#cdb279','Arial','400','center');});}
  const roomSigns=[
    {id:'sign-theater',deckId:'promenade',roomId:'theater',x:3.4,y:p,z:-60.84,italian:'CINEMA E TEATRO',title:'Cinema and theater'},
    {id:'sign-ballroom',deckId:'promenade',roomId:'ballroom',x:3.4,y:p,z:-35.84,italian:'SALA DELLE FESTE',title:'First-class ballroom',detail:'PRIMA CLASSE · FIRST CLASS'},
    {id:'sign-lounge',deckId:'promenade',roomId:'lounge',x:3.4,y:p,z:-17.84,italian:'SALONE SOGGIORNO',title:'First-class lounge'},
    {id:'sign-cabinsaloon',deckId:'promenade',roomId:'cabinsaloon',x:3.4,y:p,z:29.16,italian:'SALA FESTE E SOGGIORNO',title:'Cabin-class ballroom and lounge',width:2.9},
    {id:'sign-reading-cards',deckId:'promenade',roomId:'library',x:-6.9,y:p,z:29.17,italian:'LETTURA E CARTE',title:'Reading and card rooms',detail:'PRUA · FORWARD'},
    {id:'sign-portofino',deckId:'boat',roomId:'portofino',x:5.1,y:b,z:65.16,italian:'VERANDA PORTOFINO',title:'Portofino pool veranda',detail:'CLASSE CABINA · CABIN CLASS',width:2.8},
    {id:'sign-first-pool',deckId:'lido',roomId:'pool',x:3.8,y:l,z:41.16,italian:'PISCINA',title:'First-class pool terrace',detail:'LIDO PRIMA CLASSE'},
    {id:'sign-cabin-pool',deckId:'boat',roomId:'cabinpool',x:3.8,y:b,z:78.16,italian:'PISCINA',title:'Cabin-class pool terrace',detail:'LIDO CLASSE CABINA'},
    {id:'sign-tourist-pool',deckId:'promenade',roomId:'touristpool',x:3.5,y:p,z:98.16,italian:'PISCINA',title:'Tourist pool terrace',detail:'LIDO CLASSE TURISTICA'},
    {id:'sign-bridge',deckId:'sun',roomId:'bridge',x:3.4,y:u,z:-47.84,italian:'PONTE DI COMANDO',title:'Navigation bridge',viewDistance:1.0,width:2.7},
    {id:'sign-chapel',deckId:'foyer',roomId:'chapel',x:2.9,y:f,z:-50.84,italian:'CAPPELLA',title:'Chapel'},
  ];for(const spec of roomSigns)roomPlaque(spec);
  const restaurantBoards=[
    {id:'dining',deckId:'foyer',roomId:'dining',y:f,z:-18.17,venue:'Ristorante Capri',className:'Prima classe · First class'},
    {id:'cabindining',deckId:'foyer',roomId:'cabindining',y:f,z:30.83,venue:'Ristorante',className:'Classe cabina · Cabin class'},
    {id:'touristdining',deckId:'upper',roomId:'touristdining',y:low,z:69.83,venue:'Ristorante',className:'Classe turistica · Tourist class'},
  ];
  for(const spec of restaurantBoards){const supplied=menuBoards?.[spec.id];const content=supplied&&typeof supplied==='object'?supplied:{};const lines=Array.isArray(content.lines)?content.lines.slice(0,6).map(String):[];
    touch.add('menu',3.1,spec.y+1.53,spec.z,1.29,1.68,.12,{room:spec.roomId,board:true});
    worldPlaque({id:'menu-'+spec.id,kind:'menu',menuId:content.menuId||spec.id,roomId:spec.roomId,deckId:spec.deckId,x:3.1,y:spec.y,z:spec.z,centerY:1.53,width:1.25,height:1.62,pixelWidth:1200,pixelHeight:1600,rotation:Math.PI,viewDistance:1.8,title:spec.venue+' menu'},(q,w,h)=>{
      signBorder(q,w,h,true);const ink='#34413b',gold='#8d7048';signText(q,'LEONARDO DA VINCI',w/2,111,43,w-140,gold,'Georgia','400','center');signText(q,spec.venue,w/2,251,83,w-150,ink,'Georgia','400','center');signText(q,spec.className,w/2,333,42,w-150,gold,'Arial','400','center');
      signText(q,content.heading||'MENU',w/2,464,104,w-160,ink,'Georgia','400','center');if(content.subheading)signText(q,content.subheading,w/2,556,49,w-170,ink,'Georgia','400','center');
      q.strokeStyle='#a58a5d';q.lineWidth=2;q.beginPath();q.moveTo(170,621);q.lineTo(w-170,621);q.stroke();
      lines.forEach((line,i)=>signText(q,line,w/2,718+i*117,61,w-178,ink,'Georgia','400','center'));
      if(content.footer)signText(q,content.footer,w/2,1498,34,w-145,gold,'Arial','400','center');
    });
  }

  // Designed keepsakes for the optional gentle voyage. They are deliberately
  // distinct from the ship's historical furnishings and never obstruct walking.
  const journeyArtifacts=[];
  let journeyActive=false,currentJourneyId=null;
  function makeKeepsake(stop){
    if(!stop?.id||!stop.anchor||![stop.anchor.x,stop.anchor.y,stop.anchor.z].every(Number.isFinite))return;
    const anchor={...stop.anchor},group=new THREE.Group();group.name='Voyage keepsake · '+stop.id;group.position.set(anchor.x,anchor.y,anchor.z);group.visible=false;root.add(group);
    const arrival=destinations.filter(d=>Math.abs(d.y-anchor.y)<.1).sort((a,b)=>Math.hypot(a.x-anchor.x,a.z-anchor.z)-Math.hypot(b.x-anchor.x,b.z-anchor.z))[0];
    if(arrival)group.rotation.y=Math.atan2(arrival.x-anchor.x,arrival.z-anchor.z);
    const materials=[];
    const clone=m=>{const c=m.clone();c.transparent=true;c.opacity=1;materials.push(c);return c;};
    const gold=clone(mats.brass),wooden=clone(mats.rosewood),paper=clone(mats.porcelain);
    function mesh(geometry,material,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);group.add(m);return m;}
    mesh(geometries.disc,wooden,0,.045,0,.31,.09,.31);mesh(geometries.disc,gold,0,.1,0,.28,.018,.28);mesh(geometries.cylinder,gold,0,.46,0,.026,.72,.026);mesh(geometries.disc,gold,0,.83,0,.29,.035,.29);mesh(geometries.disc,paper,0,.855,0,.255,.018,.255);
    const haloMat=new THREE.MeshBasicMaterial({map:lightWashMap,color:0xffdf9d,transparent:true,opacity:.2,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});materials.push(haloMat);mesh(geometries.glowPlane,haloMat,0,.045,0,.95,.95,1,-Math.PI/2);
    function cardTexture(kind){return texture(768,512,(q,w,h)=>{q.fillStyle=kind==='program'?'#1a4248':'#eee3c8';q.fillRect(0,0,w,h);q.strokeStyle='#b6965e';q.lineWidth=8;q.strokeRect(17,17,w-34,h-34);q.fillStyle=kind==='program'?'#eee0bb':'#374d48';q.textAlign='center';q.font='46px Georgia';q.fillText('LEONARDO DA VINCI',w/2,83,w-70);
        if(kind==='postcard'){q.fillStyle='#81a7ad';q.fillRect(45,128,w-90,275);q.fillStyle='#24464d';q.beginPath();q.moveTo(115,295);q.lineTo(615,295);q.lineTo(554,353);q.lineTo(183,353);q.closePath();q.fill();q.fillStyle='#f2ead6';q.fillRect(200,242,360,52);q.fillRect(260,210,225,33);q.fillStyle='#bd8e54';q.fillRect(380,174,44,38);q.strokeStyle='#e6e9d9';q.lineWidth=3;for(let yy=366;yy<395;yy+=13){q.beginPath();q.moveTo(80,yy);q.lineTo(670,yy);q.stroke();}q.fillStyle='#374d48';q.font='italic 39px Georgia';q.fillText('Un ricordo del mare',w/2,461,w-75);
        }else{q.font='80px Georgia';q.fillText(kind==='ticket'?'PASSAGGIO':kind==='menu'?'MENÙ':kind==='program'?'SALONE':'RICORDO',w/2,266,w-90);q.strokeStyle='#b6965e';q.lineWidth=2;q.beginPath();q.moveTo(140,324);q.lineTo(w-140,324);q.stroke();q.font='38px Georgia';q.fillText('Un ricordo del viaggio',w/2,415,w-90);}
      });}
    function displayCard(kind,width=.54,height=.37){const surface=new THREE.MeshBasicMaterial({map:cardTexture(kind),transparent:true,opacity:1,toneMapped:false});materials.push(surface);mesh(geometries.rounded,paper,0,1.10,0,width,height,.035,0,0,0);mesh(new THREE.PlaneGeometry(width*.94,height*.92),surface,0,1.10,.021);}
    const raw=String(stop.artifactType||'postcard');let type=raw;
    if(raw.includes('ticket'))type='ticket';else if(raw.includes('menu'))type='menu';else if(raw.includes('compass'))type='compass';else if(raw.includes('key'))type='key';else if(raw.includes('program')||raw.includes('design'))type='program';else if(raw.includes('pennant')||raw.includes('flag'))type='pennant';else if(raw.includes('postcard')||raw==='newspaper')type='postcard';
    if(type==='key'){
      mesh(new THREE.TorusGeometry(.09,.018,6,24),gold,-.065,1.21,.02);mesh(geometries.cylinder,gold,-.065,1.045,.02,.017,.22,.017);mesh(geometries.rounded,gold,-.025,.955,.02,.1,.035,.035);mesh(geometries.rounded,gold,-.012,.993,.02,.12,.027,.035);
      const tagMat=new THREE.MeshBasicMaterial({map:cardTexture('keepsake'),transparent:true,opacity:1,toneMapped:false});materials.push(tagMat);mesh(new THREE.PlaneGeometry(.2,.16),tagMat,.14,1.13,.03);
    }else if(type==='compass'){
      const tx=texture(512,512,(q,w,h)=>{q.fillStyle='#f0e6cc';q.fillRect(0,0,w,h);q.strokeStyle='#8f784b';q.lineWidth=6;q.beginPath();q.arc(256,256,214,0,Math.PI*2);q.stroke();q.fillStyle='#384b48';q.textAlign='center';q.font='57px Georgia';q.fillText('N',256,96);q.fillText('S',256,458);q.fillText('W',77,276);q.fillText('E',435,276);q.fillStyle='#aa6151';q.beginPath();q.moveTo(256,122);q.lineTo(229,277);q.lineTo(279,277);q.closePath();q.fill();q.fillStyle='#486361';q.beginPath();q.moveTo(256,390);q.lineTo(229,243);q.lineTo(279,243);q.closePath();q.fill();q.fillStyle='#b49b64';q.beginPath();q.arc(256,256,18,0,Math.PI*2);q.fill();});
      const face=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:1,toneMapped:false});materials.push(face);mesh(geometries.disc,gold,0,1.10,.0,.22,.055,.22,Math.PI/2);mesh(new THREE.CircleGeometry(.202,32),face,0,1.10,.031);
    }else if(type==='pennant'){
      mesh(geometries.cylinder,gold,-.2,1.12,0,.013,.54,.013);mesh(geometries.bud,gold,-.2,1.4,0,.025,.025,.025);
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.18,1.35,.02,-.18,1.02,.02,.33,1.19,.02],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,0,0,1,.5],2));g.computeVertexNormals();const tx=texture(512,256,(q,w,h)=>{q.fillStyle='#315e50';q.fillRect(0,0,w/3,h);q.fillStyle='#f0e8d5';q.fillRect(w/3,0,w/3,h);q.fillStyle='#ae5748';q.fillRect(2*w/3,0,w/3,h);});const flag=new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide,roughness:1,transparent:true,opacity:1});materials.push(flag);mesh(g,flag,0,0,0);
    }else displayCard(type==='menu'?'menu':type==='ticket'?'ticket':type==='program'?'program':'postcard',type==='menu'?.40:.56,type==='menu'?.52:.37);
    const record={id:stop.id,group,mesh:group,anchor,artifactType:raw,materials,collected:false,opacity:1,baseOpacities:materials.map(m=>m.opacity)};journeyArtifacts.push(record);
  }
  for(const stop of journeyStops)makeKeepsake(stop);
  function setJourneyActive(active,currentStopId=null){journeyActive=!!active;currentJourneyId=currentStopId;for(const a of journeyArtifacts){a.group.visible=journeyActive&&a.id===currentJourneyId&&!a.collected;if(a.group.visible){a.opacity=1;a.materials.forEach((m,i)=>m.opacity=a.baseOpacities[i]);}}}
  function updateArtifact(id,collected){const a=journeyArtifacts.find(v=>v.id===id);if(!a)return false;a.collected=!!collected;if(!a.collected&&journeyActive&&a.id===currentJourneyId){a.opacity=1;a.materials.forEach((m,i)=>m.opacity=a.baseOpacities[i]);a.group.visible=true;}return true;}
  function updateKeepsakes(dt){for(const a of journeyArtifacts){if(!a.group.visible||!a.collected)continue;a.opacity=Math.max(0,a.opacity-Math.max(0,dt)*2.6);a.materials.forEach((m,i)=>m.opacity=a.baseOpacities[i]*a.opacity);if(a.opacity===0)a.group.visible=false;}}

  for(const [x,y,z]of[[0,p+2.4,-48],[0,p+2.4,-5],[0,f+2.4,-6],[0,f+2.4,42]]){const light=new THREE.PointLight(0xffd6a0,3.2,23,1.6);light.position.set(x,y,z);root.add(light);lamps.push({light,material:mats.glow,baseIntensity:3.2});}
  details.dress();
  touch.finish(decks);
  light.finish(colliders);
  const cull=fitOut(root,batches,mats,stairs);
  const keyLight=scene.getObjectByName('Afternoon sunlight');
  function update(dt,elapsed,night=0,camera,low=false){
    cull(camera,low);
    updateKeepsakes(dt);
    cabin353.update(camera);
    light.update(elapsed,night,keyLight?Math.min(1,keyLight.intensity*.68):1-night);
    lightWash.opacity=.035+night*.075;
    for(const it of lamps)it.light.intensity=2.1+night*2.8;
    mats.pool.color.setHSL(.49,.43,.36+Math.sin(elapsed*.45)*.012);
    for(const k of ['cream','white','ash','walnut','rosewood','rubber','carpet','carpetWine','carpetOlive','linen','aqua','coral','ochre'])mats[k].emissiveIntensity=.06+night*.23;
  }
  const defaultStart=destinations.find(d=>d.id==='promenade');
  return {root,objects:touch.items,cabinObjects:cabin353.objects,setCabinLamp:cabin353.setLamp,setOutfit:cabin353.setOutfit,setPerfume:cabin353.setPerfume,setLuggageName:cabin353.setLuggageName,colliders,floors,zones,destinations,lamps,decks,update,stairs,navigationPoints,signposts,journeyArtifacts,updateArtifact,setJourneyActive,defaultStart,layoutVersion:2};
}
