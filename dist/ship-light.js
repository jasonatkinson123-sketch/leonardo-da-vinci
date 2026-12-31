import * as T from './vendor/three.module.js';

// A single linear texture projected onto the decks in metres. Channels hold
// independent ambient occlusion, lamplight and sun masks. Built once from actual
// furniture footprints and apertures, so there are no per-frame shadow passes.
export function cabinLight(mats, textures) {
  const canvas=document.createElement('canvas'), scale=7;
  canvas.width=7*32*scale;canvas.height=232*scale;
  const q=canvas.getContext('2d');
  q.fillStyle='#f00';q.fillRect(0,0,canvas.width,canvas.height);
  const light=new T.CanvasTexture(canvas);
  light.flipY=false;
  textures.push(light);
  const timer={value:0}, night={value:0}, sun={value:1};
  function onDeck(x,y,z) {
    const deck=Math.round((y-4.4)/3.6);
    q.setTransform(scale,0,0,scale,(x+16+32*deck)*scale,(z+116)*scale);
  }
  function pool(x,y,z,w,d,amt=.7,warm=false) {
    onDeck(x,y,z);q.scale(w,d);
    const g=q.createRadialGradient(0,0,0,0,0,1);
    if(!g)return;
    const col=warm?'0,255,0':'0,255,255';
    g.addColorStop(0,'rgba('+col+','+amt+')');g.addColorStop(.42,'rgba('+col+','+amt*.72+')');g.addColorStop(1,'rgba('+col+',0)');
    q.fillStyle=g;q.globalCompositeOperation=warm?'lighter':'multiply';q.fillRect(-1,-1,2,2);
  }
  function windowLight(x,y,z,w) {
    if(y<7||w<.8)return;
    onDeck(x,y,z);q.scale(-Math.sign(x),1);
    q.transform(1,.32,0,1,0,0);q.globalCompositeOperation='lighter';
    // Warm afternoon sunlight through each starboard window. Cool bounce to port.
    const g=q.createLinearGradient(0,0,5,0);
    if(!g)return;
    const k=x<0?.18:1;
    for(const [n,v] of [[0,0],[.14,0],[.18,.95],[.73,.85],[.93,0]])g.addColorStop(n,'rgba(0,0,255,'+k*v+')');
    q.fillStyle=g;q.fillRect(0,-w/2+.16,5,w-.32);
  }
  // The round spot tracks the opening in Cabin 353. It projects inward as
  // a long ellipse across the carpet rather than a rectangular window beam.
  onDeck(9.42,4.4,-55.32);
  q.transform(1,-.16,0,1,0,0);q.scale(1.35,.52);
  const portBeam=q.createRadialGradient(0,0,0,0,0,1);
  if(portBeam){
    portBeam.addColorStop(0,'rgba(0,0,255,.98)');
    portBeam.addColorStop(.71,'rgba(0,0,255,.84)');
    portBeam.addColorStop(1,'rgba(0,0,255,0)');
    q.fillStyle=portBeam;q.globalCompositeOperation='lighter';q.fillRect(-1,-1,2,2);
  }
  function finish(colliders) {
    // Contact at bulkheads, counter edges and loose chairs.
    for(const c of colliders) {
      const w=c.x2-c.x1,d=c.z2-c.z1;
      if(Math.min(w,d)>.31 || Math.max(w,d)<.85 || c.stairRail)continue;
      onDeck((c.x1+c.x2)/2,c.y1,(c.z1+c.z2)/2);
      q.globalCompositeOperation='multiply';q.fillStyle='rgba(0,255,255,.16)';
      for(let pad=.05;pad<.52;pad+=.12)q.fillRect(-w/2-pad,-d/2-pad,w+pad*2,d+pad*2);
    }
    light.needsUpdate=true;
  }
  for(const key of ['rubber','teak','marble','carpet','carpetWine','carpetOlive','parquet']) {
    const mat=mats[key],original=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=> 'ship-lightmap-3';
    mat.onBeforeCompile=function(sh){
      original.call(this,sh);
      Object.assign(sh.uniforms,{deckShade:{value:light},seaTime:timer,evening:night,beam:sun});
      sh.vertexShader='varying vec3 deckPos;\n'+sh.vertexShader.replace('craftP=modelMatrix*craftP;', 'craftP=modelMatrix*craftP; deckPos=craftP.xyz;');
      sh.fragmentShader='varying vec3 deckPos; uniform sampler2D deckShade; uniform float evening, beam, seaTime;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        float deckNumber=floor((deckPos.y-4.4)/3.6+.5);
        float h=deckPos.y-(4.4+3.6*deckNumber);
        if(abs(h)<.12){
          vec2 deckUv=vec2((deckPos.x+16.+deckNumber*32.)/224., (deckPos.z+116.)/232.);
          vec3 mask=texture2D(deckShade,deckUv).rgb;
          float ripple=sin(deckPos.x*3.+seaTime*.75)*sin(deckPos.z*5.+seaTime*.5);
          float sunPatch=mask.b*beam*(1.+.13*ripple);
          if(mask.b>.02){
            vec2 d=deckPos.xz;
            float lightVein=sin(8.1*d.x+1.6*ripple+seaTime*.8)+sin(6.5*d.y+.32*d.x-seaTime*.66);
            float edge=1.-smoothstep(.04,.28,abs(lightVein));
            outgoingLight+=vec3(.064,.098,.104)*edge*sunPatch;
          }
          float underRoof=(1.-smoothstep(9.4,11.8,abs(deckPos.x)))*step(deckNumber,5.)*
            (1.-smoothstep(0.,.8,deckPos.z-mix(100.,mix(78.,mix(41.,30.,step(5.,deckNumber)),step(4.,deckNumber)),step(3.,deckNumber))));
          outgoingLight*=1.-underRoof*.26;
          outgoingLight+=diffuseColor.rgb*(vec3(.55,.36,.16)*sunPatch+vec3(.28,.17,.073)*mask.g*(.52+1.2*evening));
          outgoingLight*=mix(vec3(.19,.14,.12),vec3(1.),mask.r);
        }
        #include <opaque_fragment>`);
    };
  }
  // Imitate the long reflections of pale ceiling panels in polished fittings.
  for(const key of ['brass','silver','porcelain','crystal']) {
    const mat=mats[key];mat.customProgramCacheKey=()=> 'ship-lustre';
    mat.onBeforeCompile=sh=>{
      sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 ray=reflect(-normalize(vViewPosition),normal);
        float band=1.-smoothstep(.035,.36,abs(ray.y-.35));
        float fres=1.-max(dot(normalize(vViewPosition),normal),0.);
        outgoingLight+=mix(vec3(1.),diffuseColor.rgb,.8)*(.027+.15*metalnessFactor+.24*band*band+.31*fres*fres);
        #include <opaque_fragment>`);
    };
  }
  // Cabin lights come on individually in the evening. The apparent glow is
  // applied only to glass and portholes; no new point lights are required.
  for(const mat of [mats.glass,mats.porthole]){
    mat.customProgramCacheKey=()=> 'ship-cabin-lights-1';
    mat.onBeforeCompile=sh=>{
      sh.uniforms.evening=night;
      sh.vertexShader='varying float cabinLamp; uniform float evening;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 center=instanceMatrix[3].xyz;
        float circuit=fract(sin(dot(center.xz,vec2(8.42,2.136)))*341.44);
        float isCabin=step(center.y,6.)+step(16.5,center.y)*step(center.y,21.)*step(center.z,32.);
        cabinLamp=isCabin*smoothstep(.12+.94*circuit,.32+.94*circuit,evening);
      `);
      sh.fragmentShader='varying float cabinLamp;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight+=vec3(.66,.335,.106)*cabinLamp;
        #include <opaque_fragment>`);
    };
  }
  // Each petal flexes outward about its attached base. Time is shared with
  // the drapes and the pages on the tables, with local phase at each vase.
  for(const mat of [mats.petalCream,mats.petalPeach,mats.petalRose]){
    mat.customProgramCacheKey=()=> 'sea-flowers-1';
    mat.onBeforeCompile=sh=>{
      sh.uniforms.seaTime=timer;
      sh.vertexShader='uniform float seaTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        if(position.y>0.1 && instanceMatrix[1].y<.001){
          float petalBreeze=sin(1.32*seaTime+instanceMatrix[3].z*.76+instanceMatrix[3].x);
          transformed.z+=.052*petalBreeze*position.y*position.y;
        }
      `);
    };
  }
  // Separate the hanging tablecloth from static bed and chair linen.
  mats.tablecloth=mats.linen.clone();
  mats.tablecloth.customProgramCacheKey=()=> 'tablecloth-1';
  mats.tablecloth.onBeforeCompile=function(sh){
    mats.linen.onBeforeCompile.call(this,sh);
    sh.uniforms.seaTime=timer;
    sh.vertexShader='uniform float seaTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float hem=smoothstep(0.,.31,-position.y);
      float flutter=sin(instanceMatrix[3].z*1.4+position.x*5.+seaTime*.78);
      transformed.xz*=1.+hem*flutter*.014;
      transformed.y+=hem*.008*sin(seaTime*1.19+position.z*6.1);
    `);
  };
  mats.pool.customProgramCacheKey=()=> 'ship-water-v2';
  mats.pool.onBeforeCompile=sh=>{
    sh.uniforms.seaTime=timer;sh.uniforms.evening=night;
    sh.vertexShader='varying vec2 basinUv;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      basinUv=(instanceMatrix*vec4(transformed,1.)).xz;`);
    sh.fragmentShader='varying vec2 basinUv; uniform float seaTime, evening;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uv = basinUv*5.;
      float a=sin(uv.x*1.2+sin(uv.y+seaTime*.6)+seaTime*.66);
      float b=sin(uv.y*1.6+a+sin(uv.x*1.23-seaTime*.75));
      float line=1.-smoothstep(.02,.33,abs(a+b));
      float glint=smoothstep(1.8,2.,a+b);
      outgoingLight=mix(outgoingLight,vec3(.02,.36,.405),.29+.07*b);
      outgoingLight+=vec3(.16,.29,.28)*line*line*(.6+.3*b)+vec3(.86,.9,.92)*glint;
      outgoingLight*=1.-evening*.54;
      #include <opaque_fragment>`);
  };
  // A restrained light bounce on low ceilings beside the exterior glazing.
  mats.cream.customProgramCacheKey=()=> 'ceiling-glow-v1';
  mats.cream.onBeforeCompile=sh=>{
    sh.uniforms.seaTime=timer;sh.uniforms.evening=night;
    sh.vertexShader='varying vec3 ceilingPos;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      ceilingPos=(transpose(mat3(viewMatrix))*mvPosition.xyz)+cameraPosition;`);
    sh.fragmentShader='varying vec3 ceilingPos; uniform float seaTime,evening;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      float h=ceilingPos.y-4.12;
      if(abs(h-3.6*floor(h/3.6+.5))<.01){
        vec2 v=ceilingPos.xz;
        float motion=sin(v.y*2.+seaTime*.76+sin(v.x*3.-seaTime*.51));
        float flare=.5+.5*sin(v.y*4.+motion*2.+v.x*1.75);
        float power=smoothstep(3.,10.,abs(v.x))*(1.-evening);
        outgoingLight+=vec3(.10,.18,.20)*power*(.76+.22*flare*flare)+vec3(.21,.12,.06)*(.53+.5*evening);
      }
      #include <opaque_fragment>`);
  };
  function update(t,dusk,beam) {
    timer.value=t;night.value=dusk;sun.value=beam;
    mats.porthole.emissiveIntensity=.04+dusk*.06;
    mats.glow.emissiveIntensity=.74+dusk*.68;
    mats.tablecloth.emissiveIntensity=.06+dusk*.23;
  }
  return {pool,windowLight,finish,update,timer};
}
