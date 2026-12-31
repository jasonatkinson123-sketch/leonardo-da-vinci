// Small colour-mesh builder. One compact geometry per moving object; transform
// the points only once at construction rather than adding thousands of nodes.
import * as T from './vendor/three.module.js';
export const tau=2*Math.PI;
export function seeded(seed) {
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
export class Forms {
  constructor(){
    this.positions=[]; this.colors=[]; this.swatches=new Map();
  }
  tri(c,a,b,d){
    let color=this.swatches.get(c);
    if(!color){color=new T.Color(c);this.swatches.set(c,color);}
    this.positions.push(a[0],a[1],a[2],b[0],b[1],b[2],d[0],d[1],d[2]);
    const {r,g,b:blue}=color;
    this.colors.push(r,g,blue,r,g,blue,r,g,blue);
  }
  quad(c,a,b,d,e){this.tri(c,a,b,d);this.tri(c,a,d,e);}
  band(c,a,b){
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length;
      this.quad(typeof c==='function'?c(j):c,a[j],b[j],b[k],a[k]);
    }
  }
  // Each station describes the axis coordinate, the two radii and optional
  // centre offsets. Use custom sections for waterlines and drapery profiles.
  loft(c,rows,n=12,axis='y',shape=null,cap=true){
    let prev;
    for(let j=0;j<rows.length;j++){
      const [h,w,d,u=0,v=0]=rows[j],ring=[];
      for(let i=0;i<n;i++){
        const theta=tau*i/n;
        const [a,b]=shape?shape(theta,j,i):[Math.cos(theta),Math.sin(theta)];
        const x=w*a+u,z=d*b+v;
        ring.push(axis==='y'?[x,h,z]:axis==='z'?[x,z,h]:[h,z,x]);
      }
      if(prev)this.band(i=>typeof c==='function'?c(j-1,i):c,prev,ring);
      if(cap&&(j===0||j===rows.length-1)){
        const mid=axis==='y'?[u,h,v]:axis==='z'?[u,v,h]:[h,v,u];
        for(let i=0;i<n;i++)this.tri(typeof c==='function'?c(j?j-1:j,i):c,mid,ring[i],ring[(i+1)%n]);
      }
      prev=ring;
    }
  }
  box(c,x,y,z,w,h,d,angle=0){
    const co=Math.cos(angle),si=Math.sin(angle);
    const bottom=[],top=[];
    for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]) {
      const px=x+(co*w*i+si*d*j)*.5,pz=z+(co*d*j-si*w*i)*.5;
      bottom.push([px,y-h*.5,pz]); top.push([px,y+h*.5,pz]);
    }
    this.band(c,bottom,top);this.quad(c,...top);this.quad(c,...bottom);
  }
  ball(c,x,y,z,w,h,d,n=10,m=6) {
    const rows=[];
    for(let j=0;j<=m;j++){
      const a=j*Math.PI/m;rows.push([y-h*Math.cos(a),w*Math.sin(a),d*Math.sin(a),x,z]);
    }
    this.loft(c,rows,n,'y',null,false);
  }
  rod(c,a,b,r,end=r,sides=6){
    const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const u=new T.Vector3().crossVectors(dir,Math.abs(dir.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
    const v=new T.Vector3().crossVectors(dir,u);
    const start=[],finish=[];
    for(let i=0;i<sides;i++){
      const t=tau*i/sides;
      const d=[u.x*Math.cos(t)+v.x*Math.sin(t),u.y*Math.cos(t)+v.y*Math.sin(t),u.z*Math.cos(t)+v.z*Math.sin(t)];
      start.push(a.map((e,j)=>e+d[j]*r));finish.push(b.map((e,j)=>e+d[j]*end));
    }
    this.band(c,start,finish);
    for(let i=0;i<sides;i++){
      this.tri(c,a,start[i],start[(i+1)%sides]);
      if(end)this.tri(c,b,finish[i],finish[(i+1)%sides]);
    }
  }
  mesh(name,material=null){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    geom.computeVertexNormals();geom.computeBoundingSphere();
    const mesh=new T.Mesh(geom,material||new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
    mesh.name=name;return mesh;
  }
}
export function luminous(){
  return new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
}
