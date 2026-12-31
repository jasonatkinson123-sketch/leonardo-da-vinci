import * as THREE from './vendor/three.module.js';

// The sky and sea share a light palette, so the water carries the changing sky.
// Everything here is original procedural scenery.  The ship remains motionless
// in world space; the slow wake and wave travel supply the sense of passage.
const skyVertex = `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = clip.xyww;
  }
`;

const noiseGLSL = `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise21(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
               mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);
  }
  float fbm(vec2 p) {
    float f = 0.0;
    f += 0.55 * noise21(p); p = p*2.03+vec2(7.1,1.3);
    f += 0.27 * noise21(p); p = p*2.01+vec2(3.1,4.2);
    f += 0.13 * noise21(p); p = p*2.02+vec2(1.7,9.2);
    f += 0.05 * noise21(p);
    return f;
  }
`;

const skyFragment = `
  uniform float uTime;
  uniform float uNight;
  uniform float uSunset;
  uniform bool uGentle;
  uniform float uRain,uBreak,uPort,uCityZ;
  uniform float uSunVisible;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uCloud;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform vec3 uMoonDir;
  varying vec3 vDirection;
  ${noiseGLSL}
  void main() {
    vec3 d = normalize(vDirection);
    float h = max(0.0,d.y);
    vec3 sky = mix(uHorizon,uMid,smoothstep(0.0,0.35,h));
    sky = mix(sky,uTop,smoothstep(0.17,0.98,h));

    float sunDot = max(0.0,dot(d,uSunDir));
    float broadGlow = pow(sunDot,7.0) * uSunset;
    sky += vec3(0.30,0.055,0.012)*broadGlow*exp(-h*3.5)*(1.0-uNight);
    sky += uSunColor * pow(sunDot,44.0) * 0.13*uSunVisible;
    sky += uSunColor * pow(sunDot,280.0) * 0.20*uSunVisible;
    float horizonSun=uSunset*(1.-smoothstep(.02,.45,uSunDir.y));
    float sun = smoothstep(0.99979-.00028*horizonSun,0.99988-.00025*horizonSun,sunDot) * uSunVisible;
    sky+=vec3(.21,.082,.023)*pow(sunDot,95.)*uSunVisible;
    sky = mix(sky,mix(vec3(1.,.95,.79),vec3(1.,.81,.44),horizonSun),sun);

    // A low band of backlit cirrus. Moving slowly below the high cloud
    // layer lets the solar disc colour the edges as it meets the horizon.
    if(!uGentle && uSunset>.01 && h>.003 && h<.29) {
      vec2 q=d.xz/(h+.36);
      q=vec2(q.x*.82,q.y*.57)+vec2(.0031*uTime,.0);
      float strands=noise21(q*2.4);
      float high=noise21(q*vec2(3.4,4.7)+vec2(14.2,5.));
      float height=h+.072*strands;
      float streaks=noise21(vec2(q.x*2.4+high,height*61.));
      float rim=smoothstep(.42,.73,.44*strands+.56*streaks);
      float band=smoothstep(.003,.044,h)*(1.-smoothstep(.18,.29,h));
      vec3 veil=mix(uMid*.64,uCloud,high);
      veil+=uSunColor*pow(sunDot,9.)*(.24+.66*rim);
      sky=mix(sky,veil,uSunset*band*rim*.64*(1.-uRain)*(1.-sun*.88));
    }

    // A few long, gauzy clouds; nothing crosses the horizon like a land mass.
    float cloudBand = smoothstep(0.03,0.13,d.y) * (1.0-smoothstep(0.55,0.86,d.y));
    if (cloudBand > 0.001) {
      vec2 cloudP = d.xz / max(0.10,d.y+0.16);
      cloudP = cloudP*vec2(0.52,1.60) + vec2(uTime*0.0015,0.0);
      float cloudN = uGentle ? .36+noise21(cloudP*2.0)*.49 : fbm(cloudP*2.0 + vec2(8.8,1.4));
      float thin = smoothstep(0.57,0.76,cloudN);
      float cloud = thin * cloudBand * (0.52-0.30*uNight);
      vec3 cloudColor = uCloud + uSunColor*pow(sunDot,7.0)*0.10*(1.0-uNight);
      sky = mix(sky,cloudColor,cloud);
    }

    // A textured moon, with a restrained halo rather than a glowing orb.
    float moonDot = dot(d,uMoonDir);
    float moonEdge = smoothstep(0.99968,0.99975,moonDot);
    sky += vec3(0.13,0.19,0.29)*pow(max(0.0,moonDot),150.0)*uNight*0.23;
    sky += vec3(.095,.116,.154)*pow(max(.0,moonDot),1080.)*uNight;
    if (moonEdge > 0.0 && uNight > 0.001) {
      vec3 moonRight = normalize(cross(uMoonDir,vec3(0.0,1.0,0.0)));
      vec3 moonUp = cross(moonRight,uMoonDir);
      vec2 moonUV = vec2(dot(d,moonRight),dot(d,moonUp))*48.0;
      float maria = fbm(moonUV*5.0+vec2(3.7,1.9));
      float moonTone = mix(0.58,0.96,smoothstep(0.25,0.74,maria));
      sky = mix(sky,vec3(0.76,0.85,1.0)*moonTone,moonEdge*uNight);
    }
    // A drifting ceiling, streaks of virga and shafts in a cloud break.
    if ((uRain+uBreak)>.002 && d.y>0.) {
      vec2 flow=d.xz/max(.12,d.y+.135);
      vec2 wind=vec2(uTime*.016,-uTime*.02);
      float mass=uGentle?noise21(flow+wind):fbm(flow*1.65+wind);
      float edge=smoothstep(.31,.78,mass);
      float low=smoothstep(.0,.15,h);
      vec3 lead=mix(uMid*.49,uHorizon*.91,edge);
      float curtain=noise21(d.xz*16.+d.y*vec2(.71,-1.6)+.15*wind);
      sky=mix(sky,lead,low*.88*uRain);
      sky=mix(sky,uHorizon*.86,
        uRain*(1.-smoothstep(.0,.25,h))*smoothstep(.33,.78,curtain)*.74);
      if (uBreak>.001) {
        float cover=smoothstep(.36,.64,mass)*low;
        float silver=4.*cover*(1.-cover);
        vec3 cloud=mix(uMid*.74,uCloud,edge*.68);
        sky=mix(sky,cloud,uBreak*.83*cover);
        float shaft=noise21(normalize(d.xz+vec2(.0001))*49.+wind*.3);
        float scatter=pow(sunDot,6.)*(.38+shaft)*exp(-h*2.);
        sky+=uBreak*uSunColor*uSunVisible*(silver*.16+scatter*.37);
      }
    }
    if (d.y < 0.0) sky = mix(uHorizon*0.78,uHorizon,smoothstep(-0.08,0.0,d.y));
    gl_FragColor = vec4(max(sky,vec3(0.0)),1.0);
    #include <colorspace_fragment>
  }
`;

const waterVertex = `
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    vec3 p = position;
    p.y += sin(p.x*0.034+p.z*0.021-uTime*0.48)*0.15;
    p.y += sin(p.x*0.067-p.z*0.048+uTime*0.38)*0.055;
    vWorld = (modelMatrix*vec4(p,1.0)).xyz;
    gl_Position = projectionMatrix*viewMatrix*vec4(vWorld,1.0);
  }
`;

const waterFragment = `
  uniform float uTime;
  uniform float uNight;
  uniform float uSunset;
  uniform bool uGentle;
  uniform float uRain,uBreak,uPort,uCityZ;
  uniform float uSunVisible;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform vec3 uMoonDir;
  varying vec3 vWorld;
  ${noiseGLSL}
  vec3 reflectedSky(vec3 r) {
    float h=max(0.0,r.y);
    vec3 c=mix(uHorizon,uMid,smoothstep(0.0,0.35,h));
    return mix(c,uTop,smoothstep(0.17,0.98,h));
  }
  void main() {
    vec2 p=vWorld.xz;
    vec3 V=normalize(cameraPosition-vWorld);
    float distanceToEye=length(cameraPosition-vWorld);
    float detailFade=1.0-smoothstep(280.0,1800.0,distanceToEye);
    // Four gentle crossing swell trains and smaller capillary ripples.
    float nx=cos(p.x*0.034+p.y*0.021-uTime*0.48)*0.006;
    float nz=cos(p.x*0.034+p.y*0.021-uTime*0.48)*0.004;
    nx+=cos(p.x*0.22-p.y*0.16+uTime*0.70)*0.018;
    nz-=cos(p.x*0.22-p.y*0.16+uTime*0.70)*0.014;
    if (!uGentle && detailFade > 0.001) {
      nx+=cos(p.x*0.72+p.y*0.49-uTime*1.15)*0.026*detailFade;
      nz+=cos(p.x*0.72+p.y*0.49-uTime*1.15)*0.018*detailFade;
      nx+=sin(p.x*1.39-p.y*1.13+uTime*1.4)*0.014*detailFade;
      nz+=cos(p.x*1.02+p.y*1.63-uTime*1.6)*0.012*detailFade;
      float rough=noise21(p*1.9+vec2(0.0,uTime*0.7));
      nx+=(rough-0.5)*0.020*detailFade;
      nz+=(noise21(p*1.6-vec2(uTime*0.3,0.0))-0.5)*0.020*detailFade;
    }
    if(uRain>.001 && detailFade>.0){
      vec2 r=p*2.73+vec2(.5,-1.)*uTime;
      nx+=(noise21(r)-.5)*.094*uRain*detailFade;
      nz+=(noise21(r.yx)-.5)*.094*uRain*detailFade;
    }
    vec3 N=normalize(vec3(-nx,1.0,-nz));
    vec3 R=reflect(-V,N);
    float fresnel=0.04+0.96*pow(1.0-max(0.0,dot(V,N)),4.5);
    vec3 depth=mix(vec3(0.003,0.086,0.166),vec3(0.0016,0.0075,0.023),uNight);
    depth*=0.89+0.11*sin(p.x*0.018+p.y*0.024-uTime*0.3);
    vec3 water=mix(depth,reflectedSky(R)*0.86,0.23+fresnel*0.66);

    float gold=.0,moonbeam=.0;
    if (uSunVisible > 0.001) {
      vec3 sunHalf=normalize(V+uSunDir);
      float sunSparkle=pow(max(0.0,dot(N,sunHalf)),700.0);
      float sunRibbon=pow(max(0.0,dot(R,uSunDir)),140.0);
      float track=pow(max(dot(normalize(R.xz),normalize(uSunDir.xz)),0.0),65.);
      float shimmer=smoothstep(.55,.82,noise21(p*vec2(.38,.73)+uTime*.65));
      gold=track*uSunVisible*detailFade;
      float facets=uGentle?shimmer:shimmer*noise21(vec2(p.x*1.18,p.y*2.32-uTime*1.55));
      float sparkle=pow(max(.0,shimmer),4.)*facets;
      water+=uSunColor*((sunSparkle*1.35+sunRibbon*.22)*uSunVisible+
        gold*(shimmer*(.24+uSunset*.76)+sparkle*(.82+1.4*uSunset)));
    }
    if (uNight > 0.001) {
      vec3 moonHalf=normalize(V+uMoonDir);
      float moonSparkle=pow(max(0.0,dot(N,moonHalf)),950.0);
      float track=pow(max(dot(normalize(R.xz),normalize(uMoonDir.xz)),0.),103.);
      float glint=smoothstep(.46,.83,noise21(p*vec2(.34,.69)+uTime*.57));
      moonbeam=track*uNight*detailFade*(1.-uRain*.8);
      water+=vec3(.32,.47,.73)*(moonSparkle*uNight*(1.-uRain*.8)+moonbeam*glint*(.23+.48*glint*glint));
    }

    if (uRain>.001) {
      water=mix(water,water*vec3(.62,.71,.72)+uHorizon*.065,uRain);
      if (!uGentle && distanceToEye<110.) {
        vec2 cell=p*2.2;
        float delay=hash21(floor(cell));
        float age=fract(delay+uTime*3.8);
        float radius=length(fract(cell)-.5);
        float impact=1.-smoothstep(.01,.069,abs(radius-age*.45));
        water+=uHorizon*(uRain*.37*impact*step(.72,delay)*(1.-age)*(1.-smoothstep(35.,110.,distanceToEye)));
      }
    }
    if (uPort>.0) {
      // A broken dark reflection under the Battery, pricked with quay lights.
      float dist=abs(uCityZ-p.y);
      vec2 jitter=vec2(nx,nz)*distanceToEye;
      float face=(p.x-124.+jitter.x)*.012;
      float column=noise21(vec2(face,.3));
      float pier=(1.-smoothstep(540.,865.,abs(p.x-124.)))*
        (1.-smoothstep(82.,129.+column*387.,dist+5.*jitter.y));
      float ripples=noise21(vec2(face*2.,p.y*.45-uTime*.22));
      water=mix(water,water*vec3(.56,.65,.61),.34+.66*pier);
      water+=vec3(1.,.56,.18)*smoothstep(.65,.88,ripples)*pier*(.042+.58*uNight);
      float berth=1.-smoothstep(34.,86.,dist);
      float lights=smoothstep(.58,.87,noise21(vec2(face*2.51,p.y*.083+uTime*.35)));
      water+=vec3(.89,.49,.18)*lights*berth*(.043+.32*uNight);
    }

    // Water curls up each side of the bow. The paired propeller streams
    // separate astern, then spread into a single, broken ribbon of foam.
    float wake=0.0;
    float underway=1.-uPort*smoothstep(-975.,-652.,uCityZ);
    if(abs(p.x)<34. && p.y> -119. && p.y< -64. && underway>.01) {
      float station=p.y+117.;
      float crest=abs(p.x)-station*(.66-.004*station);
      float foam=noise21(vec2(p.x*.98,(p.y-uTime*7.7)*.65));
      float front=1.-smoothstep(.45,2.62+foam*2.17,abs(crest-.94*foam));
      float sweep=smoothstep(.0,7.,station)*(1.-smoothstep(28.,53.,station));
      wake+=sweep*front*(.35+.64*foam);
    }
    if (abs(p.x)<150. && p.y> -100. && p.y<900. && underway>.01) {
      float aft=max(0.0,p.y-104.0);
      float wakeExtent=smoothstep(104.0,130.0,p.y)*(1.0-smoothstep(380.0,900.0,p.y));
      float wakeWidth=10.0+aft*0.095;
      float deltaEdge=(abs(p.x)-wakeWidth)/(2.1+aft*0.011);
      float deltaSide=(abs(p.x)-14.4)/1.9;
      float edge=exp(-deltaEdge*deltaEdge);
      float sideWake=exp(-deltaSide*deltaSide)*smoothstep(-100.0,-75.0,p.y)*(1.0-smoothstep(93.0,126.0,p.y));
      float path=1.-smoothstep(.52,1.17,abs(p.x)/wakeWidth);
      if (wakeExtent*(edge+path)+sideWake > 0.001) {
        vec2 foam=vec2(p.x*.32,(p.y-uTime*5.6)*.21);
        float wakeNoise=uGentle?noise21(foam):fbm(foam);
        float ribbons=.55+.45*sin(p.x*1.7+sin(foam.y*1.3)+wakeNoise*4.);
        wake+=path*wakeExtent*(.115+.58*smoothstep(.28,.79,wakeNoise)*ribbons);

        wake+=edge*wakeExtent*smoothstep(0.23,0.72,wakeNoise)*0.64;
        wake+=sideWake*smoothstep(0.52,0.82,wakeNoise)*0.44;
      }
      if(aft>3. && aft<413.){
        float width=2.5+.042*aft;
        float port=abs(p.x)-3.45-.022*aft;
        float turn=noise21(vec2(p.x*.44,(aft-uTime*8.4)*.13));
        float churn=1.-smoothstep(.42,width,abs(port+(turn-.5)*width));
        float fade=smoothstep(3.,12.,aft)*(1.-smoothstep(105.,410.,aft));
        float jet=churn*fade*(.11+.54*turn);
        wake+=jet;
        if(!uGentle) {
          float kelvin=abs(p.x)-9.-.187*aft;
          float comb=.5+.5*sin(kelvin*2.34+.31*sin(aft*.8)+turn*1.2);
          float envelope=1.-smoothstep(1.23,9.+.028*aft,abs(kelvin));
          wake+=comb*comb*envelope*fade*smoothstep(.15,.85,turn)*.34;
          float salt=noise21(vec2(p.x*3.17,(p.y-uTime*8.7)*1.24));
          water+=vec3(.035,.174,.21)*uNight*jet*smoothstep(.31,.82,salt)*underway;
        }
      }
    }
    vec3 froth=mix(vec3(.69,.91,.91),vec3(.044,.129,.193),uNight);
    froth+=vec3(.14,.24,.35)*moonbeam+gold*vec3(.74,.43,.16);
    water=mix(water,froth,min(.93,wake*underway));

    float haze=1.0-exp(-distanceToEye*0.00035);
    water=mix(water,uHorizon*0.81,haze*0.72);
    gl_FragColor=vec4(max(water,vec3(0.0)),1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const starVertex=`
  attribute float aSize;
  attribute float aTwinkle;
  uniform float uTime;
  uniform float uNight;
  varying float vAlpha;
  varying vec3 vColor;
  void main(){
    vColor=color;
    vAlpha=uNight*(0.74+0.26*sin(uTime*0.18+aTwinkle));
    vec4 mv=modelViewMatrix*vec4(position,1.0);
    gl_Position=projectionMatrix*mv;
    gl_Position.z=gl_Position.w*0.99999;
    gl_PointSize=aSize;
  }
`;
const starFragment=`
  varying float vAlpha;
  varying vec3 vColor;
  void main(){
    float r=length(gl_PointCoord-vec2(0.5))*2.0;
    float a=(1.0-smoothstep(0.0,1.0,r))*vAlpha;
    gl_FragColor=vec4(vColor,a);
    #include <colorspace_fragment>
  }
`;

const palettes=[
  {p:0.00,top:'#105d9b',mid:'#61add4',horizon:'#b8dce9',cloud:'#ecf0e9',sun:'#fff5d6'},
  {p:0.28,top:'#255e97',mid:'#86b7d7',horizon:'#f3d7ad',cloud:'#f3e8d5',sun:'#ffde9c'},
  {p:0.47,top:'#415584',mid:'#b39bb4',horizon:'#f1ac70',cloud:'#eab4a0',sun:'#ffc373'},
  {p:0.57,top:'#393d6d',mid:'#ae6c90',horizon:'#ee8c56',cloud:'#d88e9b',sun:'#ffac58'},
  {p:0.67,top:'#222d55',mid:'#66577c',horizon:'#b57582',cloud:'#9b6c88',sun:'#e89069'},
  {p:0.79,top:'#0c1936',mid:'#23365a',horizon:'#566983',cloud:'#354967',sun:'#93accb'},
  {p:1.00,top:'#050c20',mid:'#132843',horizon:'#344b65',cloud:'#263b57',sun:'#a6c6ef'}
].map(p=>({...p,top:new THREE.Color(p.top),mid:new THREE.Color(p.mid),horizon:new THREE.Color(p.horizon),cloud:new THREE.Color(p.cloud),sun:new THREE.Color(p.sun)}));

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};

export function createEnvironment(scene,renderer) {
  const uniforms={
    uRain:{value:0},uBreak:{value:0},uPort:{value:0},uCityZ:{value:-2000},
    uGentle:{value:false},uTime:{value:0},uNight:{value:0},uSunset:{value:0},uSunVisible:{value:1},
    uTop:{value:new THREE.Color()},uMid:{value:new THREE.Color()},uHorizon:{value:new THREE.Color()},
    uCloud:{value:new THREE.Color()},uSunColor:{value:new THREE.Color()},
    uSunDir:{value:new THREE.Vector3(0.70,0.65,-0.29).normalize()},
    uMoonDir:{value:new THREE.Vector3(-0.43,0.49,-0.76).normalize()}
  };
  // Draw opaque ship surfaces first. Their depth rejects sky/ocean fragments
  // behind cabin walls instead of shading a complete ocean view underneath them.
  const skyMaterial=new THREE.ShaderMaterial({uniforms,vertexShader:skyVertex,fragmentShader:skyFragment,side:THREE.BackSide,depthWrite:false,depthTest:true,depthFunc:THREE.LessEqualDepth,toneMapped:false});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,48,28),skyMaterial);
  sky.name='Atlantic sky';sky.renderOrder=1000;sky.frustumCulled=false;
  scene.add(sky);

  const waterMaterial=new THREE.ShaderMaterial({uniforms,vertexShader:waterVertex,fragmentShader:waterFragment,side:THREE.FrontSide,toneMapped:true});
  const waterGeometry=new THREE.PlaneGeometry(12000,12000,64,64);
  waterGeometry.rotateX(-Math.PI/2);
  const water=new THREE.Mesh(waterGeometry,waterMaterial);
  water.name='Atlantic Ocean';water.frustumCulled=false;water.renderOrder=900;
  scene.add(water);

  let seed=5819;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const count=1350,positions=new Float32Array(count*3),colors=new Float32Array(count*3),sizes=new Float32Array(count),twinkles=new Float32Array(count);
  for(let i=0;i<count;i++){
    const y=0.055+rnd()*0.94,az=rnd()*Math.PI*2,r=Math.sqrt(1-y*y),s=2800;
    positions.set([Math.cos(az)*r*s,y*s,Math.sin(az)*r*s],i*3);
    const warmth=rnd();colors.set(warmth>0.90?[1,0.81,0.62]:warmth<0.20?[0.60,0.75,1]:[0.87,0.91,1],i*3);
    sizes[i]=rnd()>0.975?3.2:1.0+rnd()*1.35;twinkles[i]=rnd()*Math.PI*2;
  }
  const starGeometry=new THREE.BufferGeometry();
  starGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  starGeometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  starGeometry.setAttribute('aSize',new THREE.BufferAttribute(sizes,1));
  starGeometry.setAttribute('aTwinkle',new THREE.BufferAttribute(twinkles,1));
  const starMaterial=new THREE.ShaderMaterial({uniforms:{uTime:uniforms.uTime,uNight:uniforms.uNight},vertexShader:starVertex,fragmentShader:starFragment,vertexColors:true,transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,toneMapped:false});
  const stars=new THREE.Points(starGeometry,starMaterial);stars.frustumCulled=false;stars.renderOrder=-900;stars.name='Stars over the Atlantic';scene.add(stars);

  const sunLight=new THREE.DirectionalLight(0xfff3e2,2.4);
  sunLight.name='Afternoon sunlight';sunLight.position.set(140,170,-55);sunLight.castShadow=false;scene.add(sunLight);scene.add(sunLight.target);
  const moonLight=new THREE.DirectionalLight(0xb7cbe5,0);moonLight.name='Moonlight';scene.add(moonLight);scene.add(moonLight.target);
  const hemiLight=new THREE.HemisphereLight(0xcedde6,0x7d7a70,1.35);hemiLight.name='Sea and sky fill';scene.add(hemiLight);
  // A very soft neutral fill keeps passages readable before their lamps warm up.
  const ambient=new THREE.AmbientLight(0xdce2e8,0.25);ambient.name='Reflected ambient light';scene.add(ambient);
  const daySun=new THREE.Color(0xfff3e2),lateSun=new THREE.Color(0xffce9e);
  const dayFill=new THREE.Color(0xcedde6),nightFill=new THREE.Color(0xa2b3c8);
  const dayGround=new THREE.Color(0x7d7a70),nightGround=new THREE.Color(0x4e5968);
  scene.fog=new THREE.FogExp2(0xc2dbe0,0.00017);

  const env={sunLight,hemiLight,moonLight,ambientLight:ambient,night:0,sky,water,stars,
    update(elapsed,phase,camera,low=false){
      uniforms.uGentle.value=low;
      phase=clamp(phase);uniforms.uTime.value=elapsed;
      let j=0;while(j<palettes.length-2&&phase>palettes[j+1].p)j++;
      const a=palettes[j],b=palettes[j+1],t=smooth(a.p,b.p,phase);
      for(const [name,key] of [['uTop','top'],['uMid','mid'],['uHorizon','horizon'],['uCloud','cloud'],['uSunColor','sun']])uniforms[name].value.copy(a[key]).lerp(b[key],t);
      env.night=smooth(0.56,0.91,phase);uniforms.uNight.value=env.night;
      stars.visible=env.night>0.001;
      uniforms.uSunset.value=smooth(0.18,0.48,phase)*(1-smooth(0.65,0.82,phase));
      // The sun crosses the actual horizon near 62% of the voyage's light cycle.
      const altitude=THREE.MathUtils.lerp(0.88,-0.53,phase);
      const azimuth=THREE.MathUtils.lerp(-0.32,1.43,smooth(.08,.59,phase));
      uniforms.uSunDir.value.set(Math.cos(altitude)*Math.cos(azimuth),Math.sin(altitude),Math.cos(altitude)*Math.sin(azimuth));
      uniforms.uSunVisible.value=1-smooth(0.60,0.66,phase);
      const moonAlt=THREE.MathUtils.lerp(0.12,0.53,smooth(0.6,1.0,phase));
      uniforms.uMoonDir.value.set(-0.48*Math.cos(moonAlt),Math.sin(moonAlt),-0.877*Math.cos(moonAlt)).normalize();
      sunLight.position.copy(uniforms.uSunDir.value).multiplyScalar(200);
      sunLight.color.copy(daySun).lerp(lateSun,smooth(0.18,0.58,phase));
      sunLight.intensity=(2.4-1.28*smooth(0.18,0.58,phase))*uniforms.uSunVisible.value;
      moonLight.position.copy(uniforms.uMoonDir.value).multiplyScalar(180);
      moonLight.intensity=env.night*0.95;
      // Warm sun and room lamps supply colour; neutral fill preserves fabrics
      // and ivory walls, with enough reflected light to navigate after dusk.
      hemiLight.color.copy(dayFill).lerp(nightFill,env.night).lerp(uniforms.uMid.value,0.10*(1-env.night));
      hemiLight.groundColor.copy(dayGround).lerp(nightGround,env.night);
      hemiLight.intensity=THREE.MathUtils.lerp(1.35,0.60,env.night)*(1-0.07*uniforms.uSunset.value);
      ambient.intensity=THREE.MathUtils.lerp(0.25,0.29,env.night);
      if(scene.fog){scene.fog.color.copy(uniforms.uHorizon.value);scene.fog.density=THREE.MathUtils.lerp(0.00017,0.00022,env.night);}
      if(camera){sky.position.copy(camera.position);stars.position.copy(camera.position);}
    },
    dispose(){
      for(const obj of [sky,water,stars,sunLight,sunLight.target,moonLight,moonLight.target,hemiLight,ambient])scene.remove(obj);
      sky.geometry.dispose();skyMaterial.dispose();waterGeometry.dispose();waterMaterial.dispose();starGeometry.dispose();starMaterial.dispose();
    }
  };
  env.update(0,0,null);
  return env;
}
