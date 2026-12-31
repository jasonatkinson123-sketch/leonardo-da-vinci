import * as T from './vendor/three.module.js';

// The original grouped every identical part across the entire vessel. A cabin
// could submit the entire ship to the GPU. Keep that low draw-call count but
// pack just the local instances into each draw, when crossing a metre cell.
export function fitOut(root,batches,mats) {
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
      const radius=.5*Math.hypot(hi.x-lo.x,hi.y-lo.y,hi.z-lo.z);
      extents.set([x,y,z,(hi.y-lo.y)*.5,span*.51,major?2:span>.42?1:0,outside?1:0,radius],8*i);
    }
    // The original conservative sphere includes every potential subset.
    mesh.computeBoundingSphere();
    mesh.castShadow=false;mesh.receiveShadow=true;root.add(mesh);
    displayed.push({mesh,extents,source:mesh.instanceMatrix.array.slice(),order:new Int32Array(matrices.length).fill(-1)});
  }
  batches.clear();
  const previous=new T.Vector3(1e4,0,0);
  const across=new T.Vector3(),up=new T.Vector3(),ahead=new T.Vector3(),lastQ=new T.Quaternion();
  let lastLow=false,lastAspect=0,lastFov=0;
  return function cull(camera, low=false){
    if(!camera)return;
    const eye=camera.position;
    if(lastLow===low && camera.aspect===lastAspect && camera.fov===lastFov && Math.abs(camera.quaternion.dot(lastQ))>.9995 && Math.abs(previous.y-eye.y)<.26 && previous.distanceToSquared(eye)<.96)return;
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
    for(const panel of panels)panel.visible=Math.abs(panel.position.y-y)<4.8&&Math.abs(panel.position.z-z)<(low?21:35)&&!panorama;
    for(const {mesh,source,extents:e,order} of displayed) {
      let count=0,changed=false;
      const dst=mesh.instanceMatrix.array;
      for(let i=0;i<e.length;i+=8) {
        // Exterior decorative ports must not hang in the view through 353.
        if(in353&&e[i]>12.8&&e[i+1]<8&&e[i+1]>4)continue;
        const level=e[i+5],significant=level===2;
        const dy=Math.abs(e[i+1]-y)-e[i+3],dz=Math.abs(e[i+2]-z)-e[i+4];
        const silhouette=outside && significant && (e[i+6]||e[i+7]>2.5);
        if(!silhouette) {
          if(panorama || dy>(significant?3.16:2.56))continue;
          const cutoff=significant?(low?58:95):level?(low?18:29):(low?8:15);
          if(dz>cutoff || Math.abs(e[i]-x)-e[i+4]>cutoff)continue;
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
        count++;
      }
      if(count>mesh.count)changed=true;
      mesh.visible=count>0;mesh.count=count;
      if(changed){mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,count*16);mesh.instanceMatrix.needsUpdate=true;}
    }
  };
}
