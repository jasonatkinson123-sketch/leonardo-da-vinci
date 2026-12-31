import * as T from './vendor/three.module.js';

// A passenger's imagined belongings. The ship, booklet and letter on display
// are original scenery. All fixed pieces join the ordinary local ship batches.
export function furnish353({root,m,I,box,rod,texture,light,vase,geometries,colliders,y,z}) {
  const pi=Math.PI,tau=2*pi;
  const objects=[];
  function anchor(id,x,dy,dz){
    const a={id,x,y:y+dy,z:z+dz};
    objects.push(a);
    return a;
  }
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const moving=new T.Group();
  moving.name='Cabina 353 · oggetti';
  root.add(moving);
  function part(parent,geometry,mat,x,h,d,w,t,b){
    const mesh=new T.Mesh(geometry,mat);
    mesh.position.set(x,h,d);
    mesh.scale.set(w,t,b);
    parent.add(mesh);
    return mesh;
  }
  function hit(a,x,h,d,w,t,b){
    (a.bounds??=[]).push(new T.Box3().setFromCenterAndSize(new T.Vector3(x,y+h,z+d),new T.Vector3(w,t,b)));
  }
  // A reversible track keeps the current pose on a second tap, even halfway
  // through an opening. Reduced motion shows the destination immediately.
  function slide(a,seconds,pose){
    let fraction=0,target=0;
    function seek(value){
      fraction=value;
      pose(fraction*fraction*(3-2*fraction));
    }
    a.set=(open,snap=false)=>{
      target=Number(!!open);
      if(snap||reduced)seek(target);
    };
    a.toggle=()=>{a.set(!target);return !!target};
    seek(0);
    return dt=>{
      if(target!==fraction)seek(target?Math.min(1,fraction+dt/seconds):Math.max(0,fraction-dt/seconds));
    };
  }
  const panel=(mat,x,h,d,w,t,b,rot=0)=>I('box',mat,x,y+h,z+d,w,t,b,0,rot);
  const curved=(mat,x,h,d,w,t,b,rot=0)=>I('rounded',mat,x,y+h,z+d,w,t,b,0,rot);
  const column=(mat,x,h,d,r,t,rx=0,rz=0)=>I('disc',mat,x,y+h,z+d,r,t,r,rx,0,rz);
  const bead=(mat,x,h,d,w,t,b)=>I('sphere',mat,x,y+h,z+d,w,t,b);
  const tube=(mat,x,h,d,X,H,D,r)=>rod(mat,[x,y+h,z+d],[X,y+H,z+D],r);
  const framed=(mat,x,h,d,w,t,a=0)=>I('glowPlane',mat,x,y+h,z+d,w,t,1,0,a);
  const obstacle=(x,d,w,b,h)=>{
    colliders.push({x1:x-w*.5,x2:x+w*.5,z1:z+d-b*.5,z2:z+d+b*.5,y1:y,y2:y+h});
    light.pool(x,y,z+d,w*.94,b*1.09,.77);
  };
  function card(w,h,ink){
    const map=texture(w,h,ink);
    return new T.MeshBasicMaterial({map,toneMapped:false});
  }
  const bologna=card(640,480,(q,w,h)=>{
    q.fillStyle='#9dbfbf';q.fillRect(0,0,w,h);
    q.fillStyle='#c67647';q.fillRect(0,308,w,172);
    q.fillStyle='#eed59b';q.fillRect(0,348,w,132);
    q.fillStyle='#37484c';q.textAlign='center';q.font='64px Georgia';
    q.fillText('BOLOGNA',320,435);
    q.fillStyle='#9d5732';q.fillRect(234,127,58,187);q.fillRect(339,55,42,259);
    q.fillStyle='#6b3d2e';q.fillRect(229,119,65,12);q.fillRect(335,49,50,9);
    q.fillStyle='#fff1d9';q.fillRect(248,138,5,170);q.fillRect(350,67,5,239);
  });
  if(typeof Image!=='undefined'){
    const img=new Image();
    img.onload=()=>{
      const c=bologna.map.image,ctx=c.getContext('2d');
      ctx.drawImage(img,0,0,img.width/3,img.height/2,0,0,c.width,358);
      bologna.map.needsUpdate=true;
    };
    img.src=new URL('./assets/italia.webp',import.meta.url).href;
  }

  // Rosewood panelling, thin brass inlays and a stripe of woven blue at
  // the level of the bed. Quarter-round fillets catch the light at the joins.
  for(const [side,d] of [[1,-4.35],[-1,4.35]]){
    panel(m.walnut,6.36,.55,d,8.49,1.02,.05);
    panel(m.rosewood,6.36,1.07,d,8.49,.075,.095);
    panel(m.brass,6.36,1.116,d,8.49,.014,.096);
    panel(m.rosewood,6.36,3.12,d,8.49,.16,.17);
    panel(m.brass,6.36,3.024,d,8.49,.022,.172);
    for(let dx=2.17;dx<10.68;dx+=1.04){
      panel(m.rosewood,dx,.55,d+side*.032,.045,1.02,.036);
      panel(m.ash,dx,2.05,d,.035,1.84,.05);
    }
  }
  panel(m.ash,10.735,.55,0,.091,1.03,8.68);
  panel(m.walnut,10.715,1.05,0,.112,.074,8.68);
  panel(m.rosewood,10.709,3.11,0,.18,.158,8.68);
  panel(m.brass,10.683,3.012,0,.122,.015,8.68);
  for(const dx of [-.64,-.46,.46,.64])panel(m.brass,7.4+dx,1.1,-1.16,.015,1.12,.021);
  curved(m.ochre,7.4,1.231,-1.157,1.467,.726,.118);
  for(const dx of [-.56,-.28,0,.28,.56]){
    for(const h of [1.17,1.434])bead(m.brass,7.4+dx,h,-1.095,.019,.019,.011);
  }
  panel(m.rosewood,7.4,1.72,-1.23,1.76,.048,.134);
  panel(m.brass,7.4,1.748,-1.23,1.767,.016,.14);
  for(const d of [.32,.369,.88,.924])panel(m.linen,7.4,.846,d,1.569,.004,.018);
  for(const s of [-1,1]){
    curved(m.aqua,7.4+s*.791,.624,.62,.039,.411,.7);
    for(const d of [.32,.369,.88,.924])panel(m.linen,7.4+s*.809,.624,d,.004,.407,.018);
  }
  const luggage=anchor('luggage',7.4,1.104,.608);
  hit(luggage,7.4,.996,.608,.95,.31,.63);
  // The passenger's name is painted only into the local canvas texture.
  // No personal information is substituted into markup or scene URLs.
  const tag=card(512,224,()=>{});
  function setLuggageName(text){
    const c=tag.map.image,q=c.getContext('2d');
    q.fillStyle='#f5e7c2';q.fillRect(0,0,c.width,c.height);
    q.strokeStyle='#967948';q.lineWidth=6;q.strokeRect(8,8,496,208);
    q.fillStyle='#a6412c';q.textAlign='center';q.font='bold 32px Georgia';
    q.fillText('GENOVA    •    NEW YORK',256,52,448);
    q.fillStyle='#223e53';q.font='italic 58px Georgia';
    const label=typeof text==='string'?text.trim().slice(0,40):'';
    q.fillText(label||'Bologna',256,133,450);
    q.fillStyle='#794c30';q.font='26px Georgia';
    q.fillText('LEONARDO DA VINCI    /    353',256,190,452);
    tag.map.needsUpdate=true;
  }
  setLuggageName('');
  // Leather case with an actual hinge at the rear seam. The tag travels with
  // the lid. A little stowaway in a sailor cap pops up between the clothes.
  const cx=7.4,cz=.608;
  curved(m.leather,cx,.88,cz,.926,.066,.587);
  for(const s of [-1,1]){
    curved(m.leather,cx+s*.447,.951,cz,.032,.179,.58);
    curved(m.leather,cx,.951,cz+s*.278,.911,.179,.032);
    panel(m.rosewood,cx+s*.293,.943,cz,.064,.186,.594);
    panel(m.brass,cx+s*.293,1.012,cz+.301,.061,.061,.017);
    tube(m.brass,cx+s*.1,.986,cz+.3,cx+s*.1,.986,cz+.38,.012);
    curved(s<0?m.aqua:m.coral,cx+s*.29,.956,cz,.254,.104,.44);
    curved(m.linen,cx+s*.29,1.009,cz+.015,.241,.035,.292);
    panel(m.aqua,cx+s*.29,1.029,cz+.092,.22,.003,.033);
  }
  tube(m.rosewood,cx-.103,.986,cz+.38,cx+.103,.986,cz+.38,.016);
  const lid=new T.Group(),bird=new T.Group();
  lid.name='Valigia · coperchio';bird.name='Valigia · clandestino';
  moving.add(lid,bird);
  lid.position.set(cx,y+1.041,z+cz-.29);
  const cover=part(lid,geometries.rounded,m.leather,0,.042,.29,.925,.084,.587);
  luggage.cover=cover;
  const birdBounds=new T.Box3();
  luggage.bounds.push(birdBounds);
  part(lid,geometries.rounded,m.walnut,0,.005,.29,.924,.014,.592);
  part(lid,geometries.rounded,m.ochre,0,-.005,.29,.855,.012,.514);
  for(const s of [-1,1]){
    part(lid,geometries.box,m.rosewood,s*.293,.046,.29,.067,.086,.592);
    part(lid,geometries.box,m.brass,s*.293,.018,.591,.061,.038,.017);
    for(const d of [.042,.542])part(lid,geometries.rounded,m.brass,s*.43,.064,d,.058,.052,.083);
  }
  part(lid,geometries.glowPlane,tag,-.306,.094,.28,.371,.171,1).rotation.set(-pi/2,0,-pi/2+.06);
  part(lid,geometries.glowPlane,bologna,.28,.093,.415,.127,.096,1).rotation.set(-pi/2,0,-.32);
  part(lid,geometries.glowPlane,bologna,0,-.014,.272,.481,.361,1).rotation.x=pi/2;
  const down=new T.MeshStandardMaterial({color:0xfff6d6,roughness:.83});
  const beak=new T.MeshStandardMaterial({color:0xf2a32e,roughness:.68});
  part(bird,geometries.sphere,down,0,.087,0,.118,.143,.105);
  part(bird,geometries.sphere,down,0,.25,.014,.11,.102,.099);
  part(bird,geometries.sphere,m.dark,0,.167,.01,.117,.02,.111);
  part(bird,geometries.sphere,beak,0,.234,.113,.065,.027,.062);
  for(const s of [-1,1]){
    part(bird,geometries.sphere,m.black,s*.044,.275,.103,.012,.014,.012);
    part(bird,geometries.sphere,down,s*.115,.09,0,.038,.088,.058).rotation.z=s*.4;
  }
  part(bird,geometries.disc,m.dark,0,.329,.023,.087,.033,.087);
  part(bird,geometries.sphere,m.dark,0,.319,.071,.091,.013,.082);
  part(bird,geometries.sphere,m.white,0,.357,.018,.115,.047,.105);
  part(bird,geometries.sphere,m.brass,0,.347,.124,.017,.017,.009);
  const moveLid=slide(luggage,.72,p=>{
    lid.rotation.x=-p*1.68;
    const rise=T.MathUtils.smoothstep(p,.4,1);
    bird.visible=rise>0;
    bird.position.set(cx,y+.92+.08*rise,z+cz+.03);
    bird.scale.setScalar(.2+.8*rise);
    bird.rotation.set(0,-.76*rise,.13*Math.sin(rise*pi*2.5));
    if(bird.visible)birdBounds.setFromObject(bird);
    else birdBounds.makeEmpty();
  });

  // A real aperture onto the same ocean as the decks. This interior liner
  // hides the square cut in the wall. The outer hull stays solid from outside.
  const portY=1.67,portZ=.55;
  const port=anchor('porthole',10.61,portY,portZ);
  hit(port,10.46,portY,portZ,.38,2.3,2.54);
  const shape=new T.Shape();
  shape.moveTo(-.71,-portY);shape.lineTo(.71,-portY);shape.lineTo(.71,3.3-portY);
  shape.lineTo(-.71,3.3-portY);shape.closePath();
  const aperture=new T.Path();aperture.absarc(0,0,.436,0,tau,true);
  shape.holes.push(aperture);
  const surround=new T.Mesh(new T.ShapeGeometry(shape,32),m.cream);
  surround.position.set(10.795,y+portY,z+portZ);surround.rotation.y=-pi/2;
  root.add(surround);
  m.hull.customProgramCacheKey=()=> '353-window-v1';
  m.hull.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if(!gl_FrontFacing && cameraPosition.x>1.9 && cameraPosition.x<10.99 &&
         cameraPosition.y<7.77 && cameraPosition.y>4.39 &&
         abs(cameraPosition.z+56.)<4.5)discard;
    `);
  };
  geometries.portRing=new T.TorusGeometry(1,.072,8,56);
  geometries.portReveal=new T.CylinderGeometry(1,1,1,48,1,true);
  const reveal=m.brass.clone();reveal.side=T.DoubleSide;
  I('portReveal',reveal,10.71,y+portY,z+portZ,.443,.171,.443,0,0,pi/2);
  for(const [x,r,mat]of[[10.67,.54,m.rosewood],[10.635,.514,m.brass],[10.617,.443,m.brass],[10.649,.403,m.dark]]){
    I('portRing',mat,x,y+portY,z+portZ,r,r,r,0,pi/2);
  }
  for(let i=0;i<16;i++){
    const a=i/16*tau,dy=portY+.48*Math.cos(a),d=portZ+.48*Math.sin(a);
    column(m.brass,10.633,dy,d,.043,.061,0,pi/2);
    column(m.silver,10.595,dy,d,.013,.018,0,pi/2);
  }
  for(const side of [-1,1]){
    column(m.brass,10.58,portY,portZ+side*.508,.034,.213);
    for(const dh of [-.082,.082])panel(m.brass,10.61,portY+dh,portZ+side*.51,.12,.034,.138);
  }
  // The teal tiebacks stay fixed. The cream panels and their rings meet in
  // the middle of the portlight when pulled shut.
  tube(m.brass,10.48,2.845,portZ-1.27,10.48,2.845,portZ+1.27,.026);
  for(const side of [-1,1]){
    const d=portZ+side*.938;
    bead(m.brass,10.48,2.845,portZ+side*1.29,.061,.061,.061);
    I('drape',m.drapeBlue,10.35,y+1.654,z+d+.13*side,.389,2.29,1.43,0,-pi/2);
    curved(m.brass,10.321,1.329,d+.128*side,.161,.074,.445);
    tube(m.brass,10.236,1.318,d,10.235,1.129,d+.078*side,.011);
    bead(m.ochre,10.235,1.104,d+.078*side,.028,.053,.028);
  }
  const pleat=new T.InstancedMesh(geometries.drape,m.drape,2);
  const ringsOnRod=new T.InstancedMesh(geometries.disc,m.brass,14);
  pleat.name='Oblò · tende';
  moving.add(pleat,ringsOnRod);
  const temp=new T.Object3D();
  const drawCurtains=slide(port,.69,p=>{
    const width=.576+.787*p;
    for(let i=0;i<2;i++){
      const s=i*2-1,center=z+portZ+s*(1.226-width/2);
      temp.position.set(10.447+s*.012*p,y+1.667,center);
      temp.rotation.y=-pi/2;
      temp.scale.set(width,2.293,1.28-.68*p);temp.updateMatrix();
      pleat.setMatrixAt(i,temp.matrix);
      temp.rotation.y=0;
      temp.scale.set(.023,.061,.023);
      for(let j=-3;j<=3;j++){
        temp.position.set(10.48,y+2.817,center+j*.152*width);temp.updateMatrix();
        ringsOnRod.setMatrixAt(i*7+j+3,temp.matrix);
      }
    }
    for(const mesh of [pleat,ringsOnRod]){
      mesh.instanceMatrix.needsUpdate=true;
      mesh.computeBoundingSphere();
    }
  });

  // Bedside lockers with inset drawers, brass finger pulls and plinths.
  for(const x of [6.12,8.74]){
    obstacle(x,-.83,.72,.658,.87);
    curved(m.rosewood,x,.421,-.83,.716,.695,.621);
    curved(m.walnut,x,.802,-.83,.75,.087,.658);
    panel(m.brass,x,.777,-.83,.753,.014,.66);
    panel(m.walnut,x,.089,-.83,.629,.122,.56);
    for(const h of [.241,.444,.647]){
      curved(m.ash,x,h,-.513,.636,.187,.042);
      for(const dx of [-.082,.082])tube(m.brass,x+dx,h,-.484,x+dx,h,-.457,.009);
      tube(m.brass,x-.084,h,-.457,x+.084,h,-.457,.012);
    }
  }
  const bedside=anchor('lamp',6.12,1.36,-.82);
  hit(bedside,6.12,1.218,-.82,.544,.768,.544);
  const lamp=new T.PointLight(0xffba6d,2.72,4.6,1.7);
  lamp.name='Cabina 353 · lettura';
  lamp.position.set(6.12,y+1.286,z-.812);
  root.add(lamp);
  // One shade material shared by all pleats. Keep lamp registered even when
  // off, to avoid compiling a new lighting shader on each toggle.
  const shade=new T.MeshStandardMaterial({
    map:m.linen.map,color:0xffebc8,emissive:0xffbe70,roughness:.87,
    side:T.DoubleSide
  });
  const pleats=new T.CylinderGeometry(.154,.254,.322,72,1,true);
  const pt=pleats.attributes.position;
  for(let i=0;i<pt.count;i++){
    const scale=i%73%2===0?1.04:.96;
    pt.setX(i,pt.getX(i)*scale);pt.setZ(i,pt.getZ(i)*scale);
  }
  pleats.computeVertexNormals();
  geometries.bedsideShade=pleats;
  I('bedsideShade',shade,6.12,y+1.355,z-.82,1,1,1);
  column(m.brass,6.12,.857,-.82,.152,.023);
  column(m.rosewood,6.12,.879,-.82,.137,.025);
  column(m.brass,6.12,1.184,-.82,.018,.602);
  bead(m.brass,6.12,.981,-.82,.079,.103,.079);
  bead(m.brass,6.12,1.536,-.82,.032,.032,.032);
  for(const [h,r]of[[1.194,.251],[1.518,.153]]){
    I('linenRim',m.brass,6.12,y+h,z-.82,r,r,r,-pi/2);
  }
  const chain=part(moving,geometries.cylinder,m.brass,6.269,y+1.177,z-.791,.005,.166,.005);
  const pull=part(moving,geometries.sphere,m.brass,6.269,y+1.088,z-.791,.018,.027,.018);
  let switching=0;
  bedside.pull=()=>{if(!reduced)switching=.32};
  const glowMap=texture(96,96,q=>{
    const g=q.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'rgba(255,225,161,.48)');
    g.addColorStop(.32,'rgba(255,181,76,.22)');
    g.addColorStop(1,'rgba(255,155,45,0)');
    q.fillStyle=g;q.fillRect(0,0,96,96);
  });
  const glow=new T.Sprite(new T.SpriteMaterial({
    map:glowMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false
  }));
  glow.position.set(6.12,y+1.363,z-.82);glow.scale.setScalar(1.43);moving.add(glow);
  function setLamp(on){
    glow.visible=on;
    lamp.intensity=on?2.72:0;
    shade.emissiveIntensity=on?1.65:0;
    shade.color.setHex(on?0xffebc8:0x8a745a);
  }
  setLamp(true);

  // The dial is printed with three city names and a hairline tuning needle.
  const dial=card(512,92,(q,w,h)=>{
    q.fillStyle='#26342f';q.fillRect(0,0,w,h);
    q.fillStyle='#f8d98e';
    for(let i=0;i<=32;i++)q.fillRect(16+i*15,12,2,i%4===0?25:14);
    q.font='24px Georgia';q.fillText('MILANO',21,74);q.fillText('ROMA',216,74);q.fillText('GENOVA',392,74);
    q.fillStyle='#f27839';q.fillRect(267,1,5,90);
  });
  const rx=8.74,rd=-.819;
  const receiver=anchor('radio',rx,1.07,-.665);
  hit(receiver,rx,1.055,rd,.666,.388,.364);
  const pilot=new T.MeshBasicMaterial({color:0x633220});
  bead(pilot,rx+.267,1.157,rd+.158,.013,.013,.011);
  receiver.power=on=>{
    pilot.color.setHex(on?0xff9449:0x633220);
    dial.color.setHex(on?0xffefb6:0xafa9a6);
  };
  for(const dx of [-.191,.191])panel(m.rosewood,rx+dx,.874,rd,.091,.059,.18);
  curved(m.leather,rx,1.054,rd,.621,.332,.241);
  curved(m.porcelain,rx,1.054,rd+.044,.604,.321,.202);
  curved(m.walnut,rx,1.113,rd+.144,.558,.159,.019);
  for(let i=0;i<8;i++)curved(m.cream,rx,1.046+i*.0196,rd+.158,.533,.009,.016);
  panel(m.brass,rx,.964,rd+.154,.361,.076,.026);
  framed(dial,rx,.964,rd+.168,.344,.061);
  for(const dx of [-.227,.227]){
    column(m.brass,rx+dx,.965,rd+.165,.047,.048,pi/2);
    column(m.leather,rx+dx,.965,rd+.19,.034,.021,pi/2);
    panel(m.cream,rx+dx,.98,rd+.202,.004,.024,.004);
  }

  // An envelope, fountain pen and unfinished page on the original writing desk.
  anchor('desk',3.91,.791,-2.694);
  const letter=card(448,580,(q,w,h)=>{
    q.fillStyle='#f6efdc';q.fillRect(0,0,w,h);
    q.fillStyle='#a44932';q.textAlign='center';q.font='28px Georgia';
    q.fillText('T/n LEONARDO DA VINCI',w/2,58);
    q.fillRect(42,77,w-84,3);
    q.fillStyle='#354b61';q.textAlign='left';q.font='italic 34px Georgia';
    for(const [i,line]of ['Cara Ada,','oggi il mare ha il colore','del nostro vecchio','nastro azzurro.','Ti ricordi la domenica','in Piazza Maggiore?'].entries())q.fillText(line,42,145+57*i,w-84);
  });
  panel(m.dark,3.887,.763,-2.676,.775,.007,.511);
  I('glowPlane',letter,3.926,y+.771,z-2.67,.321,.413,1,-pi/2,0,-.088);
  I('glowPlane',bologna,3.56,y+.774,z-2.717,.261,.196,1,-pi/2,0,.177);
  tube(m.black,4.18,.784,-2.812,4.201,.784,-2.517,.009);
  tube(m.brass,4.178,.784,-2.847,4.18,.784,-2.812,.008);
  tube(m.brass,4.199,.784,-2.548,4.201,.784,-2.513,.011);
  for(const x of [3.118,4.686])panel(m.rosewood,x,.398,-2.37,.074,.69,.036);
  for(const x of [3.518,4.282]){
    panel(m.walnut,x,.64,-2.359,.706,.176,.052);
    bead(m.brass,x,.64,-2.309,.031,.031,.031);
  }
  // Framed keepsake over the desk, with a shadowed mat and two postcard clips.
  panel(m.rosewood,3.9,1.92,-4.285,1.785,1.403,.092);
  panel(m.brass,3.9,1.92,-4.232,1.733,1.349,.021);
  panel(m.linen,3.9,1.92,-4.211,1.699,1.313,.028);
  framed(bologna,3.9,1.926,-4.191,1.514,1.134);

  // A floor-standing bookcase and a bound album open on its sloping rest.
  anchor('album',10.22,1.16,-1.98);
  obstacle(10.363,-2.167,.664,1.551,1.41);
  panel(m.rosewood,10.65,.523,-2.167,.067,.963,1.54);
  for(const d of [-2.905,-1.431])panel(m.rosewood,10.36,.523,d,.639,.963,.073);
  for(const h of [.128,.557,.991]){
    panel(m.walnut,10.361,h,-2.167,.668,.067,1.565);
    panel(m.brass,10.022,h,-2.167,.009,.011,1.532);
  }
  for(const [offset,count,h]of [[-2.77,10,.162],[-2.52,13,.591]]){
    for(let i=0;i<count;i++){
      const d=offset+i*.083,height=.252+(i*7%11)*.01;
      curved([m.leather,m.dark,m.red,m.aqua,m.ochre][i%5],10.23,h+height*.5,d,.278,height,.078);
      for(const shift of [.04,height-.041])panel(m.brass,10.086,h+shift,d,.005,.008,.069);
    }
  }
  const spread=card(768,480,(q,w,h)=>{
    q.fillStyle='#e9dbb8';q.fillRect(0,0,w,h);
    q.fillStyle='#806642';q.fillRect(w/2-3,0,6,h);
    for(const x of [26,418]){
      q.fillStyle='#fffae9';q.fillRect(x,57,321,267);
      q.fillStyle='#88a9ac';q.fillRect(x+12,69,297,240);
      q.fillStyle='#8c563d';q.fillRect(x+84,121,32,183);q.fillRect(x+155,96,38,208);
      q.fillStyle='#9d895f';q.font='italic 42px Georgia';q.fillText(x===26?'Bologna, 1958':'Venezia, 1959',x+32,399);
    }
  });
  if(typeof Image!=='undefined'){
    const img=new Image();
    img.onload=()=>{
      const ctx=spread.map.image.getContext('2d');
      for(let i=0;i<2;i++)ctx.drawImage(img,i*img.width/3,0,img.width/3,img.height/2,38+i*392,69,297,240);
      spread.map.needsUpdate=true;
    };
    img.src=new URL('./assets/italia.webp',import.meta.url).href;
  }
  // Rotation about the page hinge keeps the lower edge resting on the shelf.
  const slope=.57;
  for(const [x,h,t,w,d,mat] of [[10.31,1.183,.032,.809,.52,m.leather],[10.286,1.221,.059,.789,.493,m.linen]]){
    I('rounded',mat,x,y+h,z-1.98,d,t,w,0,0,slope);
  }
  geometries.albumLeaf=new T.PlaneGeometry(.763,.473).rotateY(-pi/2).rotateZ(slope-pi/2);
  I('albumLeaf',spread,10.267,y+1.25,z-1.98,1,1,1);
  for(const d of [-2.162,-1.798])tube(m.brass,10.436,1.018,d,10.436,1.256,d,.016);
  vase(10.341,y+1.024,z-2.668);

  // A flared dress in the open side of the wardrobe. Elliptical sewn rings
  // give it pleats and a gathered waist, with an inset neck and cap sleeves.
  const wardrobe=anchor('wardrobe',10.07,1.31,2.76);
  hit(wardrobe,10.07,1.13,2.969,1.15,2.22,.8);
  obstacle(10.068,3,1.15,.75,2.24);
  panel(m.leather,10.068,1.113,3.36,1.15,2.217,.047);
  for(const x of [9.529,10.607])panel(m.rosewood,x,1.115,3,.073,2.224,.75);
  for(const h of [.094,2.212])panel(m.walnut,10.068,h,3,1.151,.102,.75);
  panel(m.brass,10.068,2.237,2.62,1.163,.016,.026);
  panel(m.walnut,9.677,1.133,2.611,.316,2.095,.067);
  panel(m.ash,9.677,1.125,2.572,.221,1.904,.018);
  column(m.brass,9.766,1.118,2.533,.018,.22);
  tube(m.brass,9.581,2.06,2.919,10.567,2.06,2.919,.016);
  const dx=10.182,dz=2.901;
  for(const side of [-1,1]){
    tube(m.walnut,dx,1.953,dz,dx+side*.221,1.842,dz,.018);
    tube(m.rosewood,dx+side*.221,1.842,dz,dx,1.84,dz,.011);
  }
  tube(m.brass,dx,1.956,dz,dx,2.069,dz,.011);
  const rings=[
    [.446,.32,.173,.026],[.56,.314,.159,.023],[.916,.263,.119,.017],
    [1.26,.167,.101,.008],[1.314,.143,.089,.006],[1.364,.142,.088,.006],
    [1.547,.178,.125,.007],[1.71,.208,.102,.004],[1.817,.252,.076,.005],
    [1.868,.193,.069,.004],[1.889,.102,.039,.004]
  ];
  const vertices=[],indices=[],steps=40;
  rings.forEach(([h,w,r,fold],j)=>{
    for(let i=0;i<steps;i++){
      const a=i*tau/steps,f=fold*Math.cos(10*a+h*.72);
      const vee=j===rings.length-1?.117*Math.max(0,-Math.cos(a))**4:0;
      vertices.push((w+f)*Math.sin(a),h-vee,(r+f)*Math.cos(a));
      if(j>0){
        const here=j*steps+i,there=j*steps+(i+1)%steps;
        indices.push(here-steps,there-steps,here,here,there-steps,there);
      }
    }
  });
  const dress=new T.BufferGeometry();
  dress.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  dress.setIndex(indices);dress.computeVertexNormals();geometries.dayDress=dress;
  const fabric=new T.MeshStandardMaterial({color:0x358987,roughness:.92,side:T.DoubleSide});
  I('dayDress',fabric,dx,y,z+dz,1,1,1);
  for(const s of [-1,1])I('sphere',fabric,dx+s*.232,y+1.763,z+dz,.065,.107,.078,0,0,s*.42);
  function setOutfit(index){
    const colors=[0x318b89,0xd9573b,0xffe8b9];
    if(Number.isInteger(index)&&colors[index]!==undefined)fabric.color.setHex(colors[index]);
  }
  I('disc',m.ochre,dx,y+1.338,z+dz,.158,.043,.109);
  panel(m.brass,dx,1.338,dz-.114,.063,.051,.019);
  for(let i=0;i<5;i++)bead(m.porcelain,dx,1.416+i*.062,dz-.125,.009,.009,.009);
  for(let i=0;i<3;i++)curved([m.aqua,m.linen,m.coral][i],10.166,.189+i*.083,2.968,.583,.081,.431);
  // Brass framed oval looking glass. Broad directional highlights model the
  // brushed edge and the portlight reflected in the silver backing.
  const vanity=anchor('vanity',7.34,1.15,3.862);
  hit(vanity,7.34,1.12,3.862,.922,.37,.362);
  obstacle(7.34,3.992,2.108,.642,.88);
  curved(m.rosewood,7.34,.807,3.992,2.108,.126,.65);
  curved(m.marble,7.34,.888,3.992,2.12,.051,.656);
  for(const x of [6.551,8.129]){
    panel(m.rosewood,x,.407,3.992,.456,.724,.628);
    for(const h of [.23,.569]){
      curved(m.walnut,x,h,3.674,.393,.313,.041);
      bead(m.brass,x,h,3.62,.027,.024,.021);
    }
    panel(m.brass,x,.094,3.671,.399,.017,.044);
    column(m.brass,x,1.692,4.204,.026,.642);
    column(m.glow,x,1.706,4.204,.063,.472);
    for(const h of [1.462,1.951])column(m.brass,x,h,4.204,.069,.032);
  }
  I('disc',m.rosewood,7.34,y+1.812,z+4.236,.703,.087,.942,pi/2);
  I('disc',m.brass,7.34,y+1.812,z+4.178,.663,.067,.891,pi/2);
  const silver=new T.MeshStandardMaterial({color:0xb1c2c4,metalness:.4,roughness:.18});
  silver.customProgramCacheKey=()=> 'cabin-etched-glass';
  silver.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 gleam=reflect(-normalize(vViewPosition),normal);
      float roll=gleam.x*.74+gleam.y*.36;
      float bevel=1.-smoothstep(.014,.079,abs(roll-.27));
      float lightStrip=1.-smoothstep(.054,.17,abs(roll-.14));
      vec3 backdrop=mix(vec3(.17,.11,.079),vec3(.34,.51,.54),smoothstep(-.57,.16,gleam.y));
      outgoingLight=outgoingLight*.34+backdrop*.76+vec3(.19,.235,.21)*lightStrip+vec3(.16,.18,.19)*bevel;
      #include <opaque_fragment>`);
  };
  I('disc',silver,7.34,y+1.812,z+4.134,.625,.039,.848,pi/2);
  I('portRing',m.brass,7.34,y+1.812,z+4.127,.646,.857,.436);

  // Mirrored tray, atomizer cord, faceted stoppers and engraved perfume labels.
  curved(m.brass,7.34,.936,3.887,.932,.039,.362);
  curved(m.silver,7.34,.959,3.887,.885,.012,.335);
  const highlights=[];
  for(const [i,x] of [7.609,7.34,7.071].entries()){
    const d=3.862,base=.981;
    const accent=new T.MeshStandardMaterial({color:0xc4914b,roughness:.37,emissive:0xffbc62,emissiveIntensity:0});
    highlights.push(accent);
    column(accent,x,.979,d,.115,.024);
    if(i===0){
      I('mediumCylinder',m.petalRose,x,y+1.08,z+d,.074,.184,.074);
      I('mediumCylinder',m.crystal,x,y+1.079,z+d,.081,.192,.081);
    }else if(i===1){
      bead(m.ochre,x,1.087,d,.092,.096,.092);
      bead(m.crystal,x,1.087,d,.099,.106,.099);
      tube(m.brass,x,1.236,d,x+.108,1.236,d,.007);
      tube(m.leather,x+.108,1.236,d,x+.109,1.151,d,.007);
      bead(m.coral,x+.109,1.132,d,.033,.052,.033);
    }else{
      curved(m.aqua,x,1.108,d,.124,.238,.103);
      curved(m.crystal,x,1.106,d,.145,.249,.124);
    }
    const top=[1.184,1.199,1.237][i];
    column(m.brass,x,top,d,.034,.041);
    if(i===0)bead(m.petalRose,x,top+.049,d,.056,.043,.045);
    if(i===2)curved(m.brass,x,top+.052,d,.072,.061,.056);
    panel(m.porcelain,x,base+.11,d-[.077,.096,.057][i],.081,.055,.008);
    panel(m.brass,x,base+.11,d-[.082,.101,.062][i],.046,.012,.005);
  }
  function setPerfume(index){highlights.forEach((a,i)=>{a.emissiveIntensity=i===index?1.13:0;});}
  const mist=new T.InstancedMesh(geometries.sphere,new T.MeshBasicMaterial({
    color:0xf8c799,transparent:true,opacity:.74,depthWrite:false
  }),24);
  mist.name='Toeletta · profumo';mist.visible=false;mist.frustumCulled=false;moving.add(mist);
  let age=1;
  vanity.spritz=i=>{
    if(reduced)return;
    age=0;
    mist.position.set(7.609-i*.269,y+1.274,z+3.815);
    mist.material.color.setHex([0xffb6b7,0xffd268,0x9befef][i]);
    mist.visible=true;
  };
  function updateMist(dt){
    if(age>=1)return;
    age=Math.min(1,age+dt);
    mist.material.opacity=.87*(1-age*age);mist.visible=age<1;
    for(let j=0;j<mist.count;j++){
      const a=j*2.4,r=(.04+.2*(j%11)/10)*age;
      temp.scale.setScalar((.006+.003*(j%4))*(1+.43*age));
      temp.position.set(Math.sin(a)*r,age*(.5+.22*Math.cos(a)),Math.cos(a)*r-.24*age);
      temp.updateMatrix();mist.setMatrixAt(j,temp.matrix);
    }
    mist.instanceMatrix.needsUpdate=true;
  }
  vase(8.12,y+.914,z+3.918);
  for(const h of [.967,1.064])curved(m.linen,6.647,h,3.978,.467,.095,.36);
  column(m.brass,6.666,1.119,3.933,.104,.022);
  column(m.coral,6.666,1.144,3.933,.098,.034);

  function update(camera,dt=1/30){
    const eye=camera?.position;
    surround.visible=!eye||(eye.x<11.35&&eye.y<8&&Math.abs(eye.z-z)<12);
    moving.visible=!eye||(eye.x>-3&&eye.x<11.35&&Math.abs(eye.y-y-1.68)<1.9&&Math.abs(eye.z-z)<10);
    if(!moving.visible)dt=1;
    moveLid(dt);drawCurtains(dt);updateMist(dt);
    if(switching>0){
      switching=Math.max(0,switching-dt);
      const delta=.08*Math.sin(pi*switching/.32);
      chain.scale.y=.166+delta;
      chain.position.y=y+1.177-delta/2;
      pull.position.y=y+1.088-delta;
    }
  }
  return {objects,setLamp,setOutfit,setPerfume,setLuggageName,update};
}
