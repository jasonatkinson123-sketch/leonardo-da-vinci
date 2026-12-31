import * as T from './vendor/three.module.js';

// The landing remains on its deck. Only the four sliding leaves and the
// call light move. The shared car is brought up behind the closed leaves.
export function installFittings({root,box,cyl,instance,m,texture,touch,colliders,geometries,lightWashMap}){
  const landings=[],lamps=[];
  const leafMat=new T.MeshBasicMaterial({map:texture(128,512,(q,w,h)=>{
    const g=q.createLinearGradient(0,0,w,0);
    for(const [v,c] of [[0,'#704726'],[.055,'#e1b070'],[.29,'#f4d596'],[.62,'#c4985e'],[.96,'#b78441'],[1,'#684020']])g.addColorStop(v,c);
    q.fillStyle=g;q.fillRect(0,0,w,h);
    q.strokeStyle='#976435';q.lineWidth=2;q.strokeRect(13,11,w-26,h-22);
    q.fillStyle='#163a41';q.fillRect(25,68,w-50,158);
    for(let j=-2;j<6;j++){
      q.strokeStyle='#d5ab66';q.beginPath();
      for(const s of [-1,1]){
        const v=68+j*40;q.moveTo(25,v);q.lineTo(w-25,v+s*48);
      }
      q.stroke();
    }
    q.fillStyle=g;q.fillRect(21,14,86,54);q.fillRect(21,226,86,50);
    q.lineWidth=5;q.strokeStyle='#926529';q.strokeRect(24,67,w-48,160);
    q.fillStyle='#fff0c3';q.fillRect(24,66,w-48,2);
  }),toneMapped:false});
  const plaque=new T.MeshBasicMaterial({map:texture(512,96,(q,w,h)=>{
    q.fillStyle='#103941';q.fillRect(0,0,w,h);q.strokeStyle='#caa26c';q.lineWidth=3;q.strokeRect(5,5,w-10,h-10);
    q.textAlign='center';q.font='bold 48px Georgia';q.fillStyle='#fff0c7';q.fillText('ASCENSORE',w/2,64);
  }),toneMapped:false});
  const leafGeo=new T.BoxGeometry(.332,2.38,.023),buttonGeo=new T.SphereGeometry(.064,10,6);
  const beacon=new T.MeshBasicMaterial({color:0xffd96c,toneMapped:false});
  function landing(core,x,y,index){
    const z=core.z+({forward:8.8,middle:8.37,aft:7.21})[core.id];
    const depth=1.52;
    colliders.push({x1:x-.97,x2:x+.97,y1:y,y2:y+3.1,z1:z-.04,z2:z+depth});
    for(const s of [-1,1]){
      box(m.rosewood,x+.936*s,y+1.55,z+.76,.068,3.1,depth);
      box(m.rosewood,x+.81*s,y+1.55,z+.012,.32,3.1,.064);
      box(m.brass,x+.652*s,y+1.25,z-.025,.028,2.47,.026);
      box(m.brass,x+.936*s,y+1.55,z-.025,.026,3.1,.026);
    }
    box(m.walnut,x,y+1.55,z+depth-.015,1.89,3.1,.03);
    box(m.rosewood,x,y+2.77,z,1.94,.66,.058);
    box(m.brass,x,y+2.453,z-.033,1.93,.036,.038);
    box(m.brass,x,y+.06,z,1.34,.044,.21);
    box(m.rosewood,x,y+3.076,z+.765,1.95,.05,1.53);
    box(m.brass,x-.801,y+1.27,z-.046,.2,.39,.035);
    instance('glowPlane',plaque,x,y+2.77,z-.045,1.57,.304,1,0,Math.PI);
    const group=new T.Group();root.add(group);
    group.position.set(x,y,z);
    const light=new T.Mesh(buttonGeo,beacon);group.add(light);light.position.set(-.801,1.27,-.064);
    const leaves=[];
    for(const side of [-1,1])for(let j=0;j<2;j++){
      const leaf=new T.Mesh(leafGeo,leafMat);group.add(leaf);
      leaf.position.set(side*(.165+j*.329),1.26,.034+j*.032);
      leaves.push([leaf,side,j]);
    }
    const o=touch.add('lift',x,y+1.5,z,1.96,3.02,.24,{
      floor:y,bank:core.id,index,levels:core.levels,group,
      slide(u){
        for(const [leaf,s,j] of leaves)leaf.position.x=s*(.165+j*.329+u*(.64-j*.318));
        light.scale.setScalar(1+u*.3);
      }
    });
    landings.push(o);
  }
  // Individual shades and pools of light respond without adding a dynamic
  // light to the shader for every fixture aboard.
  function lamp(x,y,z){
    const group=new T.Group();group.position.set(x,y,z);root.add(group);
    const shadeMat=new T.MeshStandardMaterial({color:0xffe4ad,emissive:0xffbc55,emissiveIntensity:.91,side:T.DoubleSide});
    const shade=new T.Mesh(geometries.shade,shadeMat);
    shade.position.y=1.5;shade.scale.set(.27,.37,.27);group.add(shade);
    const bulb=new T.Mesh(geometries.sphere,shadeMat);
    bulb.scale.setScalar(.1);bulb.position.y=1.46;group.add(bulb);
    const wash=new T.MeshBasicMaterial({map:lightWashMap,transparent:true,depthWrite:false,opacity:.62,blending:T.AdditiveBlending,toneMapped:false});
    const glow=new T.Mesh(geometries.glowPlane,wash);glow.scale.set(2.22,2.22,1);glow.position.y=.047;glow.rotation.x=-Math.PI/2;group.add(glow);
    const chain=new T.Mesh(geometries.cylinder,m.brass);chain.position.set(-Math.sign(x)*.162,1.21,0);
    chain.scale.set(.009,.35,.009);group.add(chain);
    const pull=new T.Mesh(geometries.sphere,m.brass);pull.scale.setScalar(.033);pull.position.set(chain.position.x,1.04,0);group.add(pull);
    const o=touch.add('light',x,y+1.28,z,.63,1.1,.63,{small:true,on:true,brightness:1,group,chain,pull,shadeMat,wash,tug:0});
    lamps.push(o);
  }
  function update(camera,dt){
    if(!camera)return;
    const eye=camera.position;
    for(const o of landings)o.group.visible=Math.abs(eye.y-o.y)<6.8&&Math.abs(eye.z-o.z)<65;
    for(const o of lamps){
      o.group.visible=Math.abs(eye.y-o.y)<5.5&&Math.abs(eye.z-o.z)<35;
      if(o.tug||o.brightness!==+o.on){
        const b=o.brightness=T.MathUtils.damp(o.brightness,+o.on,13,dt);
        if(Math.abs(b-(+o.on))<.002)o.brightness=+o.on;
        o.shadeMat.emissiveIntensity=b*.91;
        o.shadeMat.color.setRGB(.4+.6*b,.34+.45*b,.23+.17*b);
        o.wash.opacity=.62*b;
        o.tug=Math.max(0,o.tug-dt);
        const dy=Math.sin(o.tug*Math.PI/.45)*.143;
        o.chain.position.y=1.21-dy*.5;o.chain.scale.y=.35+dy;o.pull.position.y=1.04-dy;
      }
    }
  }
  return {landing,lamp,update};
}
