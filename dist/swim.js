import * as T from './vendor/three.module.js';

const pi=Math.PI, {clamp,lerp,smoothstep}=T.MathUtils;
const shortTurn=a=>Math.atan2(Math.sin(a),Math.cos(a));

// Keep the water line and the figures in pool coordinates. The swimmer's
// position is independent of the last safe walking position on the deck.
function poolToys(root){
  // Each printed stripe belongs to a whole triangle, including the polar caps.
  function paint(geometry,pattern){
    const g=geometry.toNonIndexed(),uv=g.attributes.uv;
    geometry.dispose();
    const rgb=new Float32Array(uv.count*3),color=new T.Color();
    for(let i=0;i<uv.count;i+=3){
      const u=(uv.getX(i)+uv.getX(i+1)+uv.getX(i+2))/3;
      const v=(uv.getY(i)+uv.getY(i+1)+uv.getY(i+2))/3;
      color.set(pattern(u,v));
      for(let j=0;j<3;j++)color.toArray(rgb,(i+j)*3);
    }
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    return g;
  }
  const ivory=0xfff4da,red=0xd53a29,blue=0x163957,gold=0xffaf24,ink=0x142134;
  const stripe=[red,ivory,gold,ivory,0x1c86ad,ivory,0x11ab94,ivory];
  const vinyl=new T.MeshPhongMaterial({vertexColors:true,shininess:39,specular:0x555555,emissive:0x090907});
  const ball=new T.Mesh(paint(new T.SphereGeometry(.224,40,24),(u,v)=>
    v<.08||v>.92?ivory:stripe[Math.floor(u*8)]),vinyl);
  ball.name='Pallone da spiaggia';
  root.add(ball);
  const sailor=new T.Group();
  sailor.name='Il comandante Gino';
  root.add(sailor);
  const ring=new T.Mesh(paint(new T.TorusGeometry(.278,.077,12,48),u=>
    Math.floor(12*u)%3===1?ivory:red),vinyl);
  ring.rotation.x=-pi/2;
  ring.position.y=.061;
  sailor.add(ring);
  const head=new T.Group();
  sailor.add(head);
  const sphere=new T.SphereGeometry(1,16,12),plastic=new T.MeshPhongMaterial({shininess:17,emissive:0x090907});
  const pose=new T.Object3D(),color=new T.Color();
  function parts(list){
    const group=new T.InstancedMesh(sphere,plastic,list.length);
    list.forEach(([t,x,y,z,rx,ry,rz,roll=0],i)=>{
      pose.position.set(x,y,z);pose.rotation.z=roll;pose.scale.set(rx,ry,rz);
      pose.updateMatrix();group.setMatrixAt(i,pose.matrix);group.setColorAt(i,color.set(t));
    });
    head.add(group);return group;
  }
  // White cap with its dark peak, red neckerchief and two little cuffed wings.
  parts([
    [ivory,0,.19,0,.218,.219,.203],[blue,0,.223,.004,.225,.059,.21],
    [red,0,.302,.008,.184,.047,.182],[red,0,.267,.197,.047,.047,.034],
    [red,.043,.208,.212,.027,.063,.016,.63],
    [ivory,0,.452,.023,.202,.2,.186],
    [ink,-.085,.46,.19,.022,.031,.019],[ink,.085,.46,.19,.022,.031,.019],
    [gold,0,.398,.22,.107,.042,.099],[0xc65e23,0,.382,.221,.097,.021,.097],
    [gold,0,.369,.22,.091,.019,.091],
    [ivory,0,.629,.005,.255,.105,.202],[blue,0,.588,.019,.234,.059,.207],
    [blue,0,.557,.171,.183,.017,.126],[gold,0,.623,.215,.039,.041,.012],
    [ivory,0,.625,.227,.005,.024,.004],[ivory,0,.612,.227,.019,.006,.004]
  ]);
  const shades=parts([
    [ink,-.09,.459,.202,.086,.056,.023,.14],[ink,.09,.459,.202,.086,.056,.023,-.14],
    [blue,0,.474,.225,.037,.009,.01],
    [0x9ad6db,-.114,.463,.226,.006,.029,.003,.7],[0x9ad6db,.07,.464,.226,.006,.029,.003,.7]
  ]);
  const whiskers=parts([
    [0x492419,-.067,.397,.321,.079,.028,.018,.19],[0x492419,.067,.397,.321,.079,.028,.018,-.19],
    [0x492419,-.146,.403,.31,.04,.013,.015,-.58],[0x492419,.146,.403,.31,.04,.013,.015,.58]
  ]);
  const feather=new T.MeshPhongMaterial({color:0xfaf2df});
  const wings=[-1,1].map(s=>{
    const pivot=new T.Group();
    pivot.position.set(s*.17,.267,0);head.add(pivot);
    const wing=new T.Mesh(sphere,feather);
    wing.position.x=s*.117;wing.scale.set(.156,.052,.088);
    pivot.add(wing);return pivot;
  });
  function animate(t,yaw,n,flap){
    sailor.rotation.set(0,yaw,.052*Math.sin(1.9*t),'YXZ');
    sailor.position.y=.012*Math.sin(2.4*t);
    head.position.y=flap*.11;
    head.rotation.x=flap*.17;
    wings.forEach((w,i)=>w.rotation.z=(2*i-1)*(-.36+.15*Math.cos(t*2)+flap*1.28));
    shades.visible=n>=2;whiskers.visible=n>=4;
  }
  return {ball,sailor,animate};
}

// The existing water already has animated caustics. These rings sit just
// above it and are clipped to the pool, even by the ladder and at corners.
function splashes(root,w,d,reduced){
  const rings=Array.from({length:8},()=>new T.Vector4(0,0,-10,0));
  const uniforms={age:{value:0},rings:{value:rings},halfSize:{value:new T.Vector2(w/2,d/2)}};
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      varying vec2 poolXY;
      void main(){
        poolXY=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 poolXY;
      uniform vec4 rings[8];
      uniform float age;
      uniform vec2 halfSize;
      void main(){
        float alpha=0.;
        for(int i=0;i<8;i++){
          vec4 pulse=rings[i];
          float t=age-pulse.z;
          if(t<1.8){
            float wave=length(poolXY-pulse.xy)-.08-1.05*t;
            float band=1.-smoothstep(.006,.051,abs(wave));
            band+=.56*(1.-smoothstep(.004,.034,abs(wave+.145)));
            alpha+=pulse.w*band*(1.-smoothstep(.09,1.8,t));
          }
        }
        vec2 edge=halfSize-abs(poolXY);
        gl_FragColor=vec4(.62,.97,1.,min(.78,alpha)*smoothstep(.0,.09,min(edge.x,edge.y)));
        #include <colorspace_fragment>
      }`
  });
  const sheet=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-pi/2),mat);
  sheet.renderOrder=6;sheet.position.y=.013;root.add(sheet);
  const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial({color:0xc7f9ff,transparent:true,opacity:.79,depthWrite:false}),48);
  spray.renderOrder=7;spray.frustumCulled=false;spray.count=0;root.add(spray);
  const pose=new T.Object3D(),drops=[];
  let pulse=0,clock=0;
  function splash(x,z,strength=1){
    rings[pulse++%rings.length].set(x,z,clock,strength);
    if(reduced||strength<.4)return;
    const count=Math.floor(29*strength);
    for(let i=0;i<count;i++){
      const a=2*pi*i/count+.07*Math.sin(11*i),speed=.57+1.61*(i%5)/5;
      drops.push({x,z,vx:speed*Math.cos(a),vz:speed*Math.sin(a),
        vy:(1.8+2.2*((i*3)%11)/11)*strength,size:.012+.004*(i%4),start:clock});
    }
  }
  function update(dt){
    clock+=dt;uniforms.age.value=clock;
    let count=0;
    for(let i=drops.length-1;i>=0;i--){
      const a=drops[i],t=clock-a.start;
      const x=a.x+a.vx*t,z=a.z+a.vz*t,y=.024+t*(a.vy-4.905*t);
      if(y<0||Math.abs(x)>w/2||Math.abs(z)>d/2){drops.splice(i,1);continue}
      if(count>=48)continue;
      pose.scale.set(a.size,a.size*1.75,a.size);
      pose.position.set(x,y,z);pose.updateMatrix();
      spray.setMatrixAt(count++,pose.matrix);
    }
    if(count)spray.instanceMatrix.needsUpdate=true;
    spray.count=count;
  }
  return {splash,update};
}

export function createSwim({ship,camera,player,bar,finish,L,reduced}){
  const eye=new T.Vector3(),entry=new T.Vector3(),takeoff=new T.Vector3(),startPose=new T.Quaternion();
  const pos=new T.Vector3(),velocity=new T.Vector3(),floatAt=new T.Vector3(),ray=new T.Raycaster();
  const point=new T.Vector3(),target=new T.Vector3(),waterline=new T.Plane(new T.Vector3(0,1,0));
  let group,toys,water,width,depth,time,runUp,yaw,pitch,entryYaw,oldYaw,oldPitch;
  let passButton,passes,flight,travelled,following,landed,queued;
  function passLabel(){
    passButton.textContent=L('Pass to Gino','Palla a Gino')+(passes?' · '+passes:'');
  }
  function pass(){
    if(!group||flight>=0)return;
    if(!landed){queued=true;return}
    flight=0;following=true;
    water.splash(toys.ball.position.x,toys.ball.position.z,.34);
  }
  function start(item){
    if(group)stop();
    const {x,y,z,w,d}=item;
    group=new T.Group();group.name='Un tuffo in piscina';
    group.position.set(x,y+.0265,z);ship.root.add(group);
    width=w*.5;depth=d*.5;
    waterline.constant=-group.position.y;
    toys=poolToys(group);
    water=splashes(group,w,d,reduced);
    time=passes=travelled=0;flight=-1;
    landed=following=queued=false;velocity.set(0,0,0);
    eye.copy(camera.position);startPose.copy(camera.quaternion);
    oldYaw=camera.rotation.y;oldPitch=camera.rotation.x;
    pos.copy(player).sub(group.position);pos.y=0;
    // Choose the rim closest to the approach. Stay clear of the paired
    // handrails at the forward corners of each pool.
    const side=Math.abs(pos.x)/width>Math.abs(pos.z)/depth;
    const startX=clamp(pos.x,-width+.98,width-.98);
    const startZ=clamp(pos.z,-depth+1.86,depth-.84);
    if(side)takeoff.set(Math.sign(pos.x)*(width+.54),1.59,startZ);
    else takeoff.set(startX,1.59,(Math.sign(pos.z)||-1)*(depth+.54));
    entry.set(takeoff.x,0,takeoff.z);
    entry.multiplyScalar(1-Math.min(2.15,entry.length()*.65)/entry.length());
    entry.x=clamp(entry.x,-width+.89,width-.89);
    entry.z=clamp(entry.z,-depth+.7,depth-.7);
    pos.copy(entry);
    const forward=target.copy(entry).normalize().negate();
    entryYaw=Math.atan2(-forward.x,-forward.z);
    yaw=entryYaw;pitch=-.065;
    const bird=toys.sailor.position;
    bird.copy(forward).multiplyScalar(clamp(3.55-entry.length(),.12,1.14));
    takeoff.add(group.position);
    runUp=clamp(eye.distanceTo(takeoff)/4,.32,1.28);
    passButton=document.createElement('button');
    const out=document.createElement('button');
    passButton.type=out.type='button';
    passButton.className='primary';passButton.setAttribute('aria-live','polite');
    passButton.onclick=pass;passLabel();
    out.textContent=L('Climb out','Esci');out.onclick=()=>finish();
    bar.replaceChildren(passButton,out);
    update(0);
  }
  function swim(dt,forward,strafe){
    const cs=Math.cos(yaw),sn=Math.sin(yaw),gain=1-Math.exp(-5.5*dt);
    velocity.x=lerp(velocity.x,(cs*strafe-sn*forward)*1.62,gain);
    velocity.z=lerp(velocity.z,(-sn*strafe-cs*forward)*1.62,gain);
    const lastX=pos.x,lastZ=pos.z;
    pos.addScaledVector(velocity,dt);
    const bird=toys.sailor.position,dx=pos.x-bird.x,dz=pos.z-bird.z;
    const range=Math.hypot(dx,dz);
    if(range<1.36){
      pos.x=bird.x+1.36*dx/range;
      pos.z=bird.z+1.36*dz/range;
    }
    pos.z=clamp(pos.z,-depth+.47,depth-.47);
    const limit=width-(pos.z< -depth+1.62?.88:.48);
    pos.x=clamp(pos.x,-limit,limit);
    travelled+=Math.hypot(lastX-pos.x,lastZ-pos.z);
    if(travelled>.45){
      water.splash(pos.x,pos.z,.32);travelled=0;
    }
  }
  function update(dt,{forward=0,strafe=0}={}){
    if(!group)return;
    time+=dt;
    const elapsed=time-runUp, leap=.84;
    const {sailor,ball}=toys,bird=sailor.position;
    if(!landed&&(reduced||elapsed>=leap)){
      landed=true;
      water.splash(entry.x,entry.z,1.1);
      if(queued)pass();
    }
    if(landed)swim(dt,forward,strafe);
    const dx=bird.x-pos.x,dz=bird.z-pos.z,range=Math.hypot(dx,dz);
    const aim=Math.atan2(-dx,-dz);
    floatAt.copy(pos).lerp(bird,Math.min(1.28/range,.46));
    floatAt.y=.171+.02*Math.cos(2.9*time);
    const leg=clamp(.53+range*.047,.64,.85);
    const delay=reduced?0:.38;
    let flap=0;
    if(flight>=0){
      const prev=flight;
      flight+=dt;
      const peak=delay+leg;
      if(prev<peak&&flight>=peak){
        passes++;passLabel();
        water.splash(bird.x,bird.z,.44);
      }
      flap=Math.max(0,1-Math.abs(flight-peak)/.34);
      const k=clamp(1-Math.abs(flight-peak)/leg,0,1);
      ball.position.copy(floatAt).lerp(bird,k);
      // A parabolic lob to the peak of the cap, then a header back to you.
      ball.position.y=lerp(floatAt.y,1.064,k)+4.905*leg*leg*k*(1-k);
      ball.rotation.z+=dt*4.6;
      if(following){
        const gain=reduced?1:1-Math.exp(-8*dt);
        yaw+=shortTurn(aim-yaw)*gain;
        pitch=lerp(pitch,reduced?.045:-.065+k*(range<2.25?.53:.26),gain);
      }
      if(flight>=peak+leg){
        flight=-1;
        water.splash(floatAt.x,floatAt.z,.81);
        if(following)pitch=-.065;
      }
    }else{
      ball.position.copy(floatAt);
      ball.rotation.z+=dt*.16;
    }
    ball.rotation.x=.87+.15*Math.sin(time*1.7);
    // Camera looks along local -Z. The captain looks along his own +Z.
    toys.animate(time,aim,passes,flap);
    water.update(dt);

    if(!landed){
      const u=clamp(elapsed/leap,0,1);
      const look=smoothstep(time,0,runUp+leap*.52);
      if(elapsed<0)camera.position.copy(eye).lerp(takeoff,smoothstep(time,0,runUp));
      else{
        camera.position.copy(takeoff).lerp(point.copy(entry).add(group.position),u);
        camera.position.y+=.225*u+4.905*leap*leap*u*(1-u);
      }
      camera.rotation.set(lerp(oldPitch,-.25,look)+.185*u,oldYaw+shortTurn(entryYaw-oldYaw)*look,0,'YXZ');
    }else{
      const age=Math.max(0,elapsed-leap);
      const bob=reduced?0:.024*Math.sin(time*2.26)+.013*Math.sin(time*4)*velocity.length();
      camera.position.copy(pos).add(group.position);
      camera.position.y+=.42+bob-(reduced?0:.195*Math.cos(age*8)*Math.exp(-age*5));
      camera.rotation.set(pitch,yaw,0,'YXZ');
    }
  }
  function drag(dx,dy){
    if(!landed)return;
    following=false;
    yaw-=dx;pitch=clamp(pitch-dy,-1.19,1.16);
  }
  function tap(x,y){
    if(!group||!landed)return;
    camera.updateMatrixWorld();
    const near=(p,h,radius)=>{
      point.copy(p).add(group.position);point.y+=h;
      const pixels=radius*innerHeight/(2*camera.position.distanceTo(point)*Math.tan(camera.fov*pi/360));
      point.project(camera);
      return point.z>0&&point.z<1&&Math.hypot((1+point.x)*innerWidth*.5-x,(1-point.y)*innerHeight*.5-y)<Math.max(42,pixels);
    };
    if(near(toys.ball.position,0,.31)||near(toys.sailor.position,.38,.57)){pass();return}
    ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera);
    if(ray.ray.intersectPlane(waterline,point)){
      point.sub(group.position);
      if(Math.abs(point.x)<width&&Math.abs(point.z)<depth)water.splash(point.x,point.z,.8);
    }
  }
  function stop(){
    if(!group)return;
    camera.position.copy(eye);camera.quaternion.copy(startPose);
    group.removeFromParent();
    const resources=new Set();
    group.traverse(obj=>{
      if(obj.isInstancedMesh)resources.add(obj);
      if(obj.isMesh){resources.add(obj.material);resources.add(obj.geometry)}
    });
    resources.forEach(resource=>resource.dispose());
    bar.replaceChildren();
    group=toys=water=passButton=null;
    landed=false;
  }
  function key(code){
    if(code!=='Space')return false;
    pass();return true;
  }
  return {start,update,drag,tap,stop,key};
}
