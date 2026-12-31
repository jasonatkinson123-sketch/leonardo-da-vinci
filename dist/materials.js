import * as THREE from './vendor/three.module.js';

// Shared, deliberately restrained material maps. The projected UVs are in metres:
// a small chair and a large wall no longer stretch the same grain over their width.
export function createShipMaterials() {
  const textures=[];let state=824016;
  const random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
  function canvasMap(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
  function grain(base,light,dark){return canvasMap(512,1024,(q,w,h)=>{q.fillStyle=base;q.fillRect(0,0,w,h);for(let i=0;i<230;i++){
      const x=random()*w, wave=Math.sin(x*.08)*12;
      q.strokeStyle=random()>.48?light:dark;q.lineWidth=1+random()*10;q.globalAlpha=.56;
      q.beginPath();q.moveTo(x,-5);q.bezierCurveTo(x+wave,h*.46,x-wave*.6,h*.64,x,h+5);q.stroke();
    }
    q.globalAlpha=1;
    for(let i=0;i<1800;i++){const x=random()*w;q.strokeStyle=random()>.48?light:dark;q.lineWidth=.3+random()*1.5;q.beginPath();q.moveTo(x,-5);q.bezierCurveTo(x+Math.sin(x*.07)*8,h*.3,x-Math.sin(x*.11)*6,h*.7,x,h+5);q.stroke();}for(let i=0;i<42;i++){const x=random()*w;q.strokeStyle=dark;q.lineWidth=.45;q.beginPath();q.moveTo(x,0);q.bezierCurveTo(x+14,h*.27,x-9,h*.67,x,h);q.stroke();}});}
  const rose=grain('#99583a','rgba(239,164,99,.19)','rgba(41,10,8,.20)');
  const walnut=grain('#987651','rgba(226,189,131,.11)','rgba(52,31,19,.13)');
  const ash=grain('#cfb98f','rgba(251,231,185,.16)','rgba(109,78,43,.09)');
  const teak=canvasMap(512,1024,(q,w,h)=>{q.fillStyle='#be8a55';q.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){q.fillStyle=`rgba(${random()>.5?'237,211,161':'94,62,34'},${.07+random()*.08})`;q.fillRect(x,0,63,h);q.fillStyle='#574735';q.fillRect(x,0,1.6,h);for(let i=0;i<110;i++){q.strokeStyle='rgba(87,55,28,.09)';q.lineWidth=.45;q.beginPath();const xx=x+random()*62;q.moveTo(xx,0);q.bezierCurveTo(xx+3,350,xx-2,720,xx,1024);q.stroke();}const offset=(x/64%4)*256;for(let y=offset;y<h;y+=512){q.fillStyle='#68543b';q.fillRect(x,y,64,1.3);for(const xx of[x+7,x+55]){q.fillStyle='#7b6548';q.beginPath();q.arc(xx,y+5,1.4,0,Math.PI*2);q.fill();}}}});
  const wool=canvasMap(256,256,(q,w,h)=>{q.fillStyle='#d9d7c9';q.fillRect(0,0,w,h);for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){q.fillStyle=(x+y)%6?'rgba(255,255,241,.23)':'rgba(62,61,49,.12)';q.fillRect(x+(y%2),y,1.2,2.3);}for(let i=0;i<2000;i++){q.fillStyle=random()>.5?'rgba(255,255,255,.13)':'rgba(39,37,30,.09)';q.fillRect(random()*w,random()*h,1,1);}});
  const linen=canvasMap(256,256,(q,w,h)=>{q.fillStyle='#eee9d7';q.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){q.fillStyle='rgba(157,141,108,.14)';q.fillRect(i,0,1,h);q.fillRect(0,i,w,1);}for(let y=0;y<h;y+=8){q.fillStyle='rgba(255,255,253,.24)';q.fillRect(0,y,w,2);}});
  function carpet(base,thread,accent){return canvasMap(512,512,(q,w,h)=>{q.fillStyle=base;q.fillRect(0,0,w,h);for(let i=0;i<9500;i++){q.fillStyle=random()>.5?'rgba(238,227,193,.06)':'rgba(0,15,21,.10)';q.fillRect(random()*w,random()*h,1.4,1.4);}q.strokeStyle=thread;q.lineWidth=2;for(const x of[-128,128,384,640])for(const y of[-128,128,384,640]){q.beginPath();q.moveTo(x,y-118);q.lineTo(x+118,y);q.lineTo(x,y+118);q.lineTo(x-118,y);q.closePath();q.stroke();q.strokeStyle=accent;q.beginPath();q.moveTo(x-28,y);q.lineTo(x,y-28);q.lineTo(x+28,y);q.lineTo(x,y+28);q.closePath();q.stroke();q.strokeStyle=thread;}});}
  const seaCarpet=carpet('#375f60','#829083','#ada27d');
  const wineCarpet=carpet('#6e5048','#987862','#c4a77b');
  const oliveCarpet=carpet('#626853','#96967a','#c6ad77');
  const rubber=canvasMap(512,512,(q,w,h)=>{q.fillStyle='#caa362';q.fillRect(0,0,w,h);for(let i=0;i<12000;i++){q.fillStyle=random()>.5?'rgba(239,225,174,.09)':'rgba(73,65,45,.09)';q.fillRect(random()*w,random()*h,.7,.7);}q.strokeStyle='rgba(92,80,53,.12)';q.lineWidth=1;q.strokeRect(0,0,w,h);});
  const terrazzo=canvasMap(512,512,(q,w,h)=>{q.fillStyle='#d9d2bf';q.fillRect(0,0,w,h);const colors=['#c5c3b3','#e7dfc8','#a9b2aa','#bcb49f','#ddd4be','#afb8b2'];for(let i=0;i<2400;i++){const x=random()*w,y=random()*h,r=.6+random()*2.9;q.fillStyle=colors[i%colors.length];q.beginPath();q.moveTo(x-r,y);q.lineTo(x+r*.8,y-r*.8);q.lineTo(x+r,y+r*.65);q.lineTo(x-r*.3,y+r);q.closePath();q.fill();}});
  const tile=canvasMap(256,256,(q,w,h)=>{q.fillStyle='#d8e0d7';q.fillRect(0,0,w,h);for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=32){q.fillStyle=['#9ec7c0','#aacec7','#bbd6ca','#a7c9bf'][(x/32+y/32)%4];q.fillRect(x+1.2,y+1.2,29.6,29.6);q.fillStyle='rgba(255,255,240,.14)';q.fillRect(x+2,y+2,28,1.2);}});
  const parquet=canvasMap(512,512,(q,w,h)=>{
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      q.save();q.translate(64+128*i,64+128*j);if((i+j)%2)q.rotate(Math.PI/2);
      q.fillStyle='#654427';q.fillRect(-64,-64,128,128);
      for(let k=0;k<5;k++){
        q.fillStyle=['#b77a4a','#b98152','#c48f5e','#c48855','#ba8053'][Math.floor(random()*5)];
        const y=-64+k*25.6;q.fillRect(-63.5,y+.45,127,24.7);
        for(let n=0;n<20;n++){
          q.fillStyle=random()>.5?'rgba(234,182,106,.19)':'rgba(76,36,14,.16)';
          q.fillRect(-63+random()*45,y+random()*24,32+random()*48,random()+.35);
        }
      }
      q.restore();
    }
  });
  const stripe=canvasMap(256,256,(q,w,h)=>{
    q.fillStyle='#f0e7ce';q.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      q.fillStyle='#21767b';q.fillRect(i*64,0,30,h);q.fillRect(i*64+34,0,3,h);
    }
    q.fillStyle='rgba(21,41,28,.12)';
    for(let y=0;y<h;y+=4)q.fillRect(0,y,w,1);
  });
  function projected(mat,density=1){
    mat.userData.worldScale=density;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.craftDensity={value:density};
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vCraftUv;\nuniform float craftDensity;');
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 craftP=vec4(transformed,1.0);
        vec3 craftN=normal;
        #ifdef USE_INSTANCING
          craftP=instanceMatrix*craftP;
          craftN=mat3(instanceMatrix)*craftN;
        #endif
        craftP=modelMatrix*craftP;
        craftN=abs(normalize(mat3(modelMatrix)*craftN));
        if(craftN.y>=craftN.x && craftN.y>=craftN.z) vCraftUv=craftP.xz*craftDensity;
        else if(craftN.x>craftN.z) vCraftUv=craftP.zy*craftDensity;
        else vCraftUv=craftP.xy*craftDensity;
      `);
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vCraftUv;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
        vec4 sampledDiffuseColor=texture2D(map,vCraftUv);
        diffuseColor*=sampledDiffuseColor;
      #endif`);
    };
    mat.customProgramCacheKey=()=>`ship-metre-map-v1`;
    return mat;
  }
  function material(options,map=null,density=1){const m=new THREE.MeshStandardMaterial(options);if(map){m.map=map;projected(m,density);}return m;}
  const mats={
    hull:material({color:0x142830,roughness:.52,metalness:.16}),boot:material({color:0x6f4239,roughness:.8}),
    white:material({color:0xeae8de,roughness:.65,emissive:0x292923,emissiveIntensity:.06}),
    cream:material({color:0xeee9dc,roughness:.84,emissive:0x2a2822,emissiveIntensity:.06}),
    rosewood:material({color:0xffffff,roughness:.45,emissive:0x24170f,emissiveIntensity:.06},rose,.9),
    walnut:material({color:0xffffff,roughness:.54,emissive:0x251b11,emissiveIntensity:.06},walnut,1.1),
    ash:material({color:0xffffff,roughness:.58,emissive:0x29251c,emissiveIntensity:.06},ash,.85),
    teak:material({color:0xffffff,roughness:.86},teak,.86),
    parquet:material({color:0xffffff,roughness:.41,emissive:0x2b150b,emissiveIntensity:.07},parquet,.64),
    stripe:material({color:0xffffff,roughness:.9},stripe,1.42),
    crystal:material({color:0xb3d3d8,roughness:.1,transparent:true,opacity:.49,depthWrite:false}),
    drape:material({color:0xffe9c4,side:THREE.DoubleSide,roughness:.94,emissive:0x52361f,emissiveIntensity:.4},linen,5),
    rubber:material({color:0xffffff,roughness:.88,emissive:0x272318,emissiveIntensity:.06},rubber,.72),
    brass:material({color:0xe0ad61,metalness:.52,roughness:.32}),dark:material({color:0x19353a,roughness:.74}),silver:material({color:0xc4d2d2,metalness:.52,roughness:.31}),
    aqua:material({color:0x489995,roughness:.95,emissive:0x152a27,emissiveIntensity:.06},wool,5.5),
    coral:material({color:0xe57656,roughness:.96,emissive:0x2a1b15,emissiveIntensity:.06},wool,5.5),
    ochre:material({color:0xe0b569,roughness:.95,emissive:0x28251b,emissiveIntensity:.06},wool,5.5),
    leather:material({color:0x715741,roughness:.62},wool,7),
    carpet:material({color:0xffffff,roughness:1,emissive:0x142322,emissiveIntensity:.06},seaCarpet,.64),
    carpetWine:material({color:0xffffff,roughness:1,emissive:0x211915,emissiveIntensity:.06},wineCarpet,.64),
    carpetOlive:material({color:0xffffff,roughness:1,emissive:0x1e2119,emissiveIntensity:.06},oliveCarpet,.64),
    marble:material({color:0xffffff,roughness:.32,metalness:.03,emissive:0x27261f,emissiveIntensity:.06},terrazzo,1.6),
    linen:material({color:0xffffff,roughness:.96,emissive:0x29281f,emissiveIntensity:.06},linen,5),
    porcelain:material({color:0xf1eee2,roughness:.22,metalness:.03}),
    black:material({color:0x111b1d,roughness:.45}),red:material({color:0xb2342c,roughness:.7}),green:material({color:0x335e43,roughness:.8}),
    glow:material({color:0xffedc7,emissive:0xffd79c,emissiveIntensity:.85,roughness:.8}),
    glass:material({color:0xa3c0bd,transparent:true,opacity:.12,roughness:.16,metalness:.08,depthWrite:false,side:THREE.DoubleSide}),
    porthole:material({color:0x256373,emissive:0xffad5c,emissiveIntensity:.03,roughness:.2,metalness:.3}),
    pool:material({color:0x599f9f,roughness:.15,metalness:.2,transparent:true,opacity:.83}),
    pooltile:material({color:0xffffff,roughness:.35},tile,1.65),
    leaf:material({color:0x366847,roughness:.78,side:THREE.DoubleSide}),leafLight:material({color:0x557a48,roughness:.85,side:THREE.DoubleSide}),
    petalCream:material({color:0xf2e7c7,roughness:.91,side:THREE.DoubleSide}),petalRose:material({color:0xe74938,roughness:.92,side:THREE.DoubleSide}),petalPeach:material({color:0xff907a,roughness:.9,side:THREE.DoubleSide}),pollen:material({color:0xae9359,roughness:1}),
  };
  return {mats,textures};
}

export function createDetailGeometries(){
  const rounded=new THREE.BoxGeometry(1,1,1,3,3,3),p=rounded.attributes.position,n=rounded.attributes.normal,inner=.38,r=.12,v=new THREE.Vector3(),q=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);for(const axis of ['x','y','z'])if(Math.abs(v[axis])<.49)v[axis]=Math.sign(v[axis])*inner;q.set(Math.max(-inner,Math.min(inner,v.x)),Math.max(-inner,Math.min(inner,v.y)),Math.max(-inner,Math.min(inner,v.z)));const normal=v.clone().sub(q).normalize();v.copy(q).addScaledVector(normal,r);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z);}rounded.computeBoundingSphere();
  function petalGeometry(curve=.10){const ps=[0,0,0,-.16,.22,curve*.4,-.25,.62,curve,.0,1,curve*.45,.25,.62,curve,.16,.22,curve*.4,0,.48,0];const ix=[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ix);g.computeVertexNormals();return g;}
  const clothPositions=[],clothUV=[],clothIndices=[],segments=40,rings=[[0,0],[.64,.003],[1,.002],[1.04,-.34]];
  rings.forEach(([radius,y],j)=>{for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,fold=j===3?Math.sin(a*10)*.035:0;clothPositions.push(Math.cos(a)*(radius+fold),y+(j===3?Math.cos(a*10)*.012:0),Math.sin(a)*(radius+fold));clothUV.push((Math.cos(a)*radius+1)/2,(Math.sin(a)*radius+1)/2);}});
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){const a=j*(segments+1)+i,b=a+1,c=a+segments+1,d=c+1;clothIndices.push(a,b,c,b,d,c);}const cloth=new THREE.BufferGeometry();cloth.setAttribute('position',new THREE.Float32BufferAttribute(clothPositions,3));cloth.setAttribute('uv',new THREE.Float32BufferAttribute(clothUV,2));cloth.setIndex(clothIndices);cloth.computeVertexNormals();
  const drape=new THREE.PlaneGeometry(1,1,12,4);
  const cp=drape.attributes.position;
  for(let i=0;i<cp.count;i++){
    const x=cp.getX(i),y=cp.getY(i);
    cp.setXYZ(i,x*(1.-.16*y),y,.075*Math.cos(x*6*Math.PI));
  }
  drape.computeVertexNormals();
  const flute=new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.047,.012),new THREE.Vector2(.065,.041),new THREE.Vector2(.05,.118)],12);
  const linenRim=new THREE.RingGeometry(.96,1,36);
  return {rounded,drape,flute,linenRim,petal:petalGeometry(.10),leaf:petalGeometry(.18),bud:new THREE.SphereGeometry(1,8,4),shade:new THREE.CylinderGeometry(.62,1,1,16,1,true),cloth,rim:new THREE.RingGeometry(.87,1,24)};
}
