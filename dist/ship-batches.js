import * as T from './vendor/three.module.js';

// A corridor carpet can extend under a whole stair vestibule, and that
// vestibule can extend into several cabins. All finishes use the same top
// elevation. Cut each overlap once, before instancing, to prevent depth
// fighting. Never alter the deck, its stair openings or walkable floors.
function trimFinishes(batches,mats) {
  const finishes=[];
  // roomFloor produces axis-aligned boxes 25 mm thick. Leave stairs
  // and any other use of the same material alone.
  for(const batch of batches.values()){
    if(batch.geo.type!=='BoxGeometry'||(batch.mat!==mats.rubber&&batch.mat!==mats.carpet))continue;
    batch.matrices=batch.matrices.filter(matrix=>{
      const a=matrix.elements;
      if(Math.abs(a[5]-.025)>1e-6 || a[1]||a[2]||a[4]||a[6]||a[8]||a[9])return true;
      const x1=a[12]-a[0]/2,x2=x1+a[0],z1=a[14]-a[10]/2,z2=z1+a[10];
      // Room carpet takes precedence over rubber, then runner carpet.
      const priority=batch.mat===mats.rubber?1:(x1<0&&x2>0?2:0);
      finishes.push({priority,batch,matrix,y:a[13],x1,x2,z1,z2});
      return false;
    });
  }
  finishes.sort((a,b)=>a.priority-b.priority);
  for(let i=0;i<finishes.length;i++){
    const slab=finishes[i];
    let pieces=[slab];
    for(let j=0;j<i&&pieces.length;j++){
      const mask=finishes[j];
      if(Math.abs(mask.y-slab.y)>.0001 || mask.x1>=slab.x2 || mask.x2<=slab.x1 ||
         mask.z1>=slab.z2 || mask.z2<=slab.z1)continue;
      const next=[];
      for(const r of pieces){
        const x1=Math.max(mask.x1,r.x1),x2=Math.min(mask.x2,r.x2);
        const z1=Math.max(mask.z1,r.z1),z2=Math.min(mask.z2,r.z2);
        if(x1>=x2 || z1>=z2){next.push(r);continue}
        if(x1>r.x1)next.push({...r,x2:x1});
        if(x2<r.x2)next.push({...r,x1:x2});
        if(z1>r.z1)next.push({x1,x2,z1:r.z1,z2:z1});
        if(z2<r.z2)next.push({x1,x2,z1:z2,z2:r.z2});
      }
      pieces=next;
    }
    for(const {x1,x2,z1,z2} of pieces){
      if(x2-x1<1e-5 || z2-z1<1e-5)continue;
      const m=slab.matrix.clone();
      m.elements[0]=x2-x1;m.elements[10]=z2-z1;
      m.setPosition((x1+x2)/2,slab.y,(z1+z2)/2);
      slab.batch.matrices.push(m);
    }
  }
}

// Derive one continuous sight line per staircase from the two sloping
// flights. Include both landings and the surrounding railings.
function stairwells(stairs) {
  const cores=new Map();
  for(const s of stairs){
    let core=cores.get(s.z1);
    if(!core){
      core={x1:s.x1,x2:s.x2,z1:s.z1-3.7,z2:s.z2+3,y1:Infinity,y2:-Infinity};
      cores.set(s.z1,core);
    }
    core.x1=Math.min(core.x1,s.x1-.65);core.x2=Math.max(core.x2,s.x2+.65);
    core.y1=Math.min(core.y1,s.y1-.2,s.y2-.2);core.y2=Math.max(core.y2,s.y1+3.25,s.y2+3.25);
  }
  return [...cores.values()];
}

// The original grouped every identical part across the entire vessel. A cabin
// could submit the entire ship to the GPU. Keep that low draw-call count but
// pack just the local instances into each draw, when crossing a metre cell.
export function fitOut(root,batches,mats,stairs=[]) {
  trimFinishes(batches,mats);
  const cores=stairwells(stairs);
  const detailBand=2.35,margin=1; // metres, including travel between culls
  const OUTSIDE=1,STAIR=2;
  const displayed=[], panels=[], bounds=new T.Box3();
  for(const child of root.children) {
    if(child.geometry?.type==='PlaneGeometry') panels.push(child);
  }
  for(const {geo,mat,matrices} of batches.values()){
    if(!geo.boundingBox)geo.computeBoundingBox();
    const mesh=new T.InstancedMesh(geo,mat,matrices.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const extents=new Float32Array(8*matrices.length);
    const shell=(mat===mats.white || mat===mats.glass || mat===mats.porthole);
    for(let i=0;i<matrices.length;i++){
      const m=matrices[i];
      mesh.setMatrixAt(i,m);bounds.copy(geo.boundingBox).applyMatrix4(m);
      const lo=bounds.min,hi=bounds.max;
      const span=Math.max(hi.x-lo.x,hi.y-lo.y,hi.z-lo.z);
      const x=(lo.x+hi.x)*.5, y=(lo.y+hi.y)*.5, z=(lo.z+hi.z)*.5;
      const outside= Math.abs(x)>9.8 || z< -70 || y>=25 || (z>42 && y>=18) || (z>76 && y>=15) || (z>97 && y>=11);
      const major=shell || span>2.5 || (outside&&span>.75&&mat!==mats.drape);
      const well=cores.some(c=>lo.x<c.x2&&hi.x>c.x1&&lo.z<c.z2&&hi.z>c.z1&&y>=c.y1&&y<=c.y2);
      const radius=.5*Math.hypot(hi.x-lo.x,hi.y-lo.y,hi.z-lo.z);
      extents.set([x,y,z,(hi.y-lo.y)*.5,span*.51,major?2:span>.42?1:0,(outside?OUTSIDE:0)|(well?STAIR:0),radius],8*i);
    }
    // The original conservative sphere includes every potential subset.
    mesh.computeBoundingSphere();
    mesh.castShadow=false;mesh.receiveShadow=true;root.add(mesh);
    displayed.push({mesh,extents,fringe:[],source:mesh.instanceMatrix.array.slice(),order:new Int32Array(matrices.length).fill(-1)});
  }
  batches.clear();
  // Ease only the smallest non-structural fittings into view. This avoids
  // alpha sorting, screen-door noise, duplicate draws and changes to any
  // material shader. Between culls only the thin outer band needs updating.
  const detailEye=new T.Vector3();
  function soften(eye,end){
    for(const {mesh,source,extents:e,fringe} of displayed){
      const attribute=mesh.instanceMatrix,dst=attribute.array;
      let first=Infinity,last=0;
      for(let j=0;j<fringe.length;j+=3){
        const i=fringe[j],target=fringe[j+1],from=i*2;
        const d=Math.max(Math.abs(e[i]-eye.x),Math.abs(e[i+2]-eye.z))-e[i+4];
        // Never leave a singular matrix for a normal transform.
        const scale=1-.995*T.MathUtils.smoothstep(d,end-detailBand,end);
        if(scale===fringe[j+2])continue;
        fringe[j+2]=scale;
        for(let k=0;k<12;k++)dst[target+k]=source[from+k]*scale;
        first=Math.min(first,target); last=target+12;
      }
      if(last){
        const pending=attribute.updateRanges[0];
        if(pending){
          last=Math.max(last,pending.start+pending.count);
          first=Math.min(first,pending.start);
          attribute.clearUpdateRanges();
        }
        attribute.addUpdateRange(first,last-first);attribute.needsUpdate=true;
      }
    }
    detailEye.copy(eye);
  }
  const previous=new T.Vector3(1e4,0,0);
  const across=new T.Vector3(),up=new T.Vector3(),ahead=new T.Vector3(),lastQ=new T.Quaternion();
  let lastLow=false,lastAspect=0,lastFov=0;
  return function cull(camera, low=false){
    if(!camera)return;
    const eye=camera.position,end=low?7.8:14.5;
    if(lastLow===low && camera.aspect===lastAspect && camera.fov===lastFov && Math.abs(camera.quaternion.dot(lastQ))>.9995 && Math.abs(previous.y-eye.y)<.26 && previous.distanceToSquared(eye)<.96){
      if(eye.distanceToSquared(detailEye)>.0001)soften(eye,end);
      return;
    }
    lastLow=low;previous.copy(eye);
    lastAspect=camera.aspect;lastFov=camera.fov;
    lastQ.copy(camera.quaternion);
    across.set(1,0,0).applyQuaternion(lastQ);
    up.set(0,1,0).applyQuaternion(lastQ);
    ahead.set(0,0,-1).applyQuaternion(lastQ);
    // Expand the field by five degrees and the bounds by 1.2m so packed
    // instances don't blink out between updates, even on narrow phone screens.
    const v=Math.tan(T.MathUtils.degToRad(lastFov*.5+5));
    const h=Math.tan(Math.min(1.54,Math.atan(Math.tan(T.MathUtils.degToRad(lastFov*.5))*lastAspect)+.09));
    const vh=Math.hypot(v,1),hh=Math.hypot(h,1);
    const x=eye.x,y=eye.y,z=eye.z;
    const panorama=Math.abs(x)>15||y>29;
    const in353=x>1.9&&x<11&&y<7.77&&y>4.39&&Math.abs(z+56)<4.5;
    const outside=panorama||Math.abs(x)>9.8||y>24.5||(y>18&&z>39)||(y>15&&z>75)||z< -72||z>95;
    const landing=cores.some(c=>x>c.x1-1&&x<c.x2+1&&z>c.z1-4&&z<c.z2+3&&y>c.y1&&y<c.y2+1);
    for(const panel of panels)panel.visible=Math.abs(panel.position.y-y)<(landing?7.8:4.8)&&Math.abs(panel.position.z-z)<(low?26:35)&&!panorama;
    for(const {mesh,source,extents:e,order,fringe} of displayed) {
      fringe.length=0;
      let count=0,changed=false;
      const dst=mesh.instanceMatrix.array;
      for(let i=0;i<e.length;i+=8) {
        // Exterior decorative ports must not hang in the view through 353.
        if(in353&&e[i]>12.8&&e[i+1]<8&&e[i+1]>4)continue;
        const level=e[i+5],significant=level===2;
        const dy=Math.abs(e[i+1]-y)-e[i+3],dz=Math.abs(e[i+2]-z)-e[i+4];
        const silhouette=outside && significant && ((e[i+6]&OUTSIDE)||e[i+7]>2.5);
        if(!silhouette) {
          if(panorama)continue;
          const dx=Math.abs(e[i]-x)-e[i+4];
          // A descending eye can see two decks through the opening long
          // before it gets close to the next floor. Retain the core as
          // one unit and keep the adjacent rooms ready at both landings.
          const shaft=(e[i+6]&STAIR)&&dz<21;
          const connecting=landing&&dz<(significant?18:10)&&dx<11;
          if(!shaft && dy>(connecting?6.15:significant?3.6:2.72))continue;
          const cutoff=significant?(low?58:95):level?(low?18:29):end+margin;
          if(!shaft&&!connecting&&(dz>cutoff || dx>cutoff))continue;
        }
        const a=e[i]-x,b=e[i+1]-y,c=e[i+2]-z,r=e[i+7]+1.2;
        const depth=a*ahead.x+b*ahead.y+c*ahead.z;
        if(depth < -r || Math.abs(a*across.x+b*across.y+c*across.z)>depth*h+r*hh ||
           Math.abs(a*up.x+b*up.y+c*up.z)>depth*v+r*vh)continue;
        const offset=i*2;
        if(order[count]!==offset) {
          dst.set(source.subarray(offset,offset+16),count*16);
          order[count]=offset;changed=true;
        }
        if(level===0 && !(e[i+6]&STAIR) && Math.max(Math.abs(a),Math.abs(c))-e[i+4]>end-detailBand-margin){
          fringe.push(i,count*16,1);
          // Refresh from the unscaled source on the next packing pass.
          order[count]=-1;
        }
        count++;
      }
      if(count>mesh.count)changed=true;
      mesh.visible=count>0;mesh.count=count;
      if(changed){mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,count*16);mesh.instanceMatrix.needsUpdate=true;}
    }
    soften(eye,end);
  };
}
