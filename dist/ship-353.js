import * as T from './vendor/three.module.js';

// A passenger's imagined belongings. The ship, booklet and letter on display
// are original scenery. All fixed pieces join the ordinary local ship batches.
export function furnish353({root,m,I,box,rod,texture,light,vase,geometries,colliders,y,z}) {
  const pi=Math.PI,tau=2*pi;
  const objects=[];
  const anchor=(id,x,dy,dz)=>objects.push({id,x,y:y+dy,z:z+dz});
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
  anchor('luggage',7.4,1.104,.608);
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
  I('glowPlane',tag,7.088,y+1.133,z+.598,.387,.171,1,-pi/2,0,-pi/2+.06);
  // Travel stickers on the original leather suitcase.
  I('glowPlane',bologna,7.69,y+1.131,z+.727,.127,.096,1,-pi/2,0,-.32);
  for(const dx of [-.434,.434])for(const d of [.354,.859]){
    curved(m.brass,7.4+dx,1.11,d,.058,.042,.083);
  }

  // A real aperture onto the same ocean as the decks. This interior liner
  // hides the square cut in the wall. The outer hull stays solid from outside.
  const portY=1.67,portZ=.55;
  anchor('porthole',10.61,portY,portZ);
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
  // Hanging fabric and gathered contrasting edges, held clear of the opening.
  tube(m.brass,10.48,2.845,portZ-1.27,10.48,2.845,portZ+1.27,.026);
  for(const side of [-1,1]){
    const d=portZ+side*.938;
    bead(m.brass,10.48,2.845,portZ+side*1.29,.061,.061,.061);
    for(let j=-3;j<=3;j++)column(m.brass,10.48,2.817,d+j*.088,.023,.061);
    I('drape',m.drape,10.466,y+1.667,z+d,.576,2.293,1.28,0,-pi/2);
    I('drape',m.drapeBlue,10.35,y+1.654,z+d+.13*side,.389,2.29,1.43,0,-pi/2);
    curved(m.brass,10.321,1.329,d+.128*side,.161,.074,.445);
    tube(m.brass,10.236,1.318,d,10.235,1.129,d+.078*side,.011);
    bead(m.ochre,10.235,1.104,d+.078*side,.028,.053,.028);
  }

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
  anchor('lamp',6.12,1.36,-.82);
  const lamp=new T.PointLight(0xffba6d,1.06,3.67,1.7);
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
  tube(m.brass,6.269,1.26,-.791,6.269,1.094,-.791,.004);
  bead(m.brass,6.269,1.088,-.791,.012,.022,.012);
  function setLamp(on){
    lamp.intensity=on?1.06:0;
    shade.emissiveIntensity=on?1.02:0;
    shade.color.setHex(on?0xffebc8:0xae9878);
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
  anchor('radio',rx,1.07,-.665);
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
  anchor('wardrobe',10.07,1.31,2.76);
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
  anchor('vanity',7.34,1.33,3.96);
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
  vase(8.12,y+.914,z+3.918);
  for(const h of [.967,1.064])curved(m.linen,6.647,h,3.978,.467,.095,.36);
  column(m.brass,6.666,1.119,3.933,.104,.022);
  column(m.coral,6.666,1.144,3.933,.098,.034);

  function update(camera){
    const eye=camera?.position;
    surround.visible=!eye||(eye.x<11.35&&eye.y<8&&Math.abs(eye.z-z)<12);
  }
  return {objects,setLamp,setOutfit,setPerfume,setLuggageName,update};
}
