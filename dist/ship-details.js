import * as T from './vendor/three.module.js';

// Small, original fittings, made at passenger scale. Items sit on existing
// furniture or within the wall reveal so they don't change walkable clearances.
export function shipDetails({touch,m,I,box,cyl,rod,texture,root,light,vase,decks,geometries}) {
  const {foyer:f,promenade:p,boat:b,lido:l}=decks;
  const pi=Math.PI;
  const fabric=m.drape.onBeforeCompile;
  m.drape.customProgramCacheKey=()=> 'sea-linen';
  m.drape.onBeforeCompile=function(sh){
    fabric.call(this,sh);sh.uniforms.seaTime=light.timer;
    sh.vertexShader='uniform float seaTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float freeEdge=.5-position.y;
      float air=seaTime*.82+instanceMatrix[3].z+position.x*2.9;
      transformed.z+=freeEdge*(.056*sin(air)+.014*cos(2.*air+position.y*4.));
      transformed.x+=freeEdge*freeEdge*.046*sin(air*.72);
      transformed.y+=freeEdge*.009*sin(air*1.6);
    `);
  };
  const drapeTone=m.drape.clone();
  drapeTone.color.setHex(0x317777);drapeTone.emissive.setHex(0x112321);
  drapeTone.onBeforeCompile=m.drape.onBeforeCompile;
  drapeTone.customProgramCacheKey=m.drape.customProgramCacheKey;
  m.drapeBlue=drapeTone;
  geometries.bookPage=new T.PlaneGeometry(1,1,5,5);
  geometries.handleLoop=new T.TorusGeometry(1,.185,6,14);
  geometries.lens=new T.CircleGeometry(1,16);
  // A small collection of printed designs shared by all tables and writing desks.
  function print(w,h,draw){
    const map=texture(w,h,draw);
    return new T.MeshBasicMaterial({map,toneMapped:false});
  }
  const restaurantMenu=print(384,512,(q,w,h)=>{
    q.fillStyle='#f2e2bd';q.fillRect(0,0,w,h);
    q.strokeStyle='#b28c46';q.lineWidth=3;q.strokeRect(13,13,w-26,h-26);
    q.fillStyle='#376e52';
    for(const i of [-1,1]){q.beginPath();q.ellipse(130+i*38,106+i*21,45,12,i*.45,0,pi*2);q.fill();}
    q.fillStyle='#edaa18';q.beginPath();q.ellipse(125,157,35,30,-.5,0,pi*2);q.fill();
    q.fillStyle='#133e55';q.textAlign='center';q.font='italic 44px Georgia';q.fillText('Ristorante',192,237);
    q.font='italic 85px Georgia';q.fillText('Capri',192,324);
    q.font='21px Georgia';q.fillText('LEONARDO DA VINCI',192,404);
    q.strokeStyle='#437898';q.lineWidth=6;
    for(let i=435;i<480;i+=11){q.beginPath();q.moveTo(39,i);q.bezierCurveTo(139,i-25,239,i+25,345,i);q.stroke();}
  });
  const ticket=print(640,255,(q,w,h)=>{
    q.fillStyle='#f6e0ba';q.fillRect(0,0,w,h);q.strokeStyle='#a37031';q.lineWidth=3;
    q.strokeRect(11,10,w-22,h-20);q.fillStyle='#19414f';q.font='38px Georgia';q.fillText('LEONARDO DA VINCI',37,67);
    q.font='28px Georgia';q.fillText('BIGLIETTO DI PASSAGGIO',37,109);
    q.fillRect(37,124,w-77,2);q.font='italic 60px Georgia';q.fillText('Buon viaggio',37,202);
    q.fillStyle='#9f4024';q.font='56px Georgia';q.fillText('353',471,202);
  });
  const newspaper=print(512,640,(q,w,h)=>{
    q.fillStyle='#ede5cd';q.fillRect(0,0,w,h);q.fillStyle='#2b3433';q.font='bold 49px Georgia';q.textAlign='center';q.fillText('Giornale di bordo',256,72);
    q.fillRect(26,87,460,3);
    q.font='italic 22px Georgia';q.fillText('La vita sul mare',256,119);
    for(let c=0;c<3;c++)for(let y=145;y<617;y+=12)q.fillRect(25+158*c,y,145-(y%7===1?55:4),4);
    q.fillStyle='#80a39c';q.fillRect(25,143,300,175);q.fillStyle='#253a44';
    q.beginPath();q.moveTo(51,231);q.lineTo(274,231);q.lineTo(247,261);q.lineTo(75,261);q.fill();
    q.fillStyle='#f7eac8';q.fillRect(98,211,145,20);q.fillRect(164,187,26,24);
  });
  const poster=print(384,576,(q,w,h)=>{
    // An original Italian Line travel-print motif in five inks.
    function polygon(col,points){
      q.fillStyle=col;q.beginPath();q.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)q.lineTo(...points[i]);
      q.closePath();q.fill();
    }
    const navy='#112f47',cream='#f4e3bb',brick='#c84b2e',marine='#327e8c';
    q.fillStyle=cream;q.fillRect(0,0,w,h);
    q.fillStyle='#8ab8ba';q.fillRect(18,18,348,445);
    q.fillStyle=brick;q.beginPath();q.arc(120,133,73,0,pi*2);q.fill();
    polygon(navy,[[226,177],[341,74],[366,61],[366,284],[173,275]]);
    for(let j=0;j<11;j++){
      const x=150+j*19,y=251-(j%3)*13-j*11;
      q.fillStyle=[cream,brick,'#daa85a'][j%3];q.fillRect(x,y,18,147);
      q.fillStyle=navy;
      for(let k=0;k<4;k++)q.fillRect(x+6,y+8+16*k,5,8);
    }
    q.fillStyle=marine;q.fillRect(18,275,348,190);
    for(let k=0;k<7;k++)polygon(cream,[[25,287+24*k],[163+10*k,290+24*k],[65,296+24*k]]);
    polygon(navy,[[66,248],[135,308],[355,318],[312,384],[138,424]]);
    polygon(cream,[[77,221],[136,278],[313,304],[355,318],[135,308],[66,248]]);
    polygon(cream,[[111,206],[158,247],[296,283],[313,304],[136,278],[77,221]]);
    polygon(navy,[[111,206],[158,247],[287,281],[289,287],[156,255],[103,209]]);
    polygon(brick,[[164,162],[205,173],[205,261],[163,250]]);
    polygon(navy,[[164,162],[205,173],[205,185],[164,174]]);
    q.fillStyle=navy;q.fillRect(123,92,4,135);q.fillRect(106,129,44,3);
    q.fillStyle=navy;q.textAlign='center';q.font='italic 46px Georgia';q.fillText('Leonardo da Vinci',w*.5,518,339);
    q.font='16px Georgia';q.fillText('I T A L I A    •    M A R E',w*.5,551);
  });
  const paper=(mat,x,y,z,w,d,a=0)=>I(mat===restaurantMenu||mat===newspaper?'bookPage':'glowPlane',mat,x,y,z,w,d,1,-pi/2,0,-a);
  // A loose corner rises and settles. The anchored edges do not pass
  // through the menu board, saucer or writing desk.
  for(const mat of [restaurantMenu,newspaper]){
    mat.customProgramCacheKey=()=> 'page-curl-v1';
    mat.onBeforeCompile=sh=>{
      sh.uniforms.seaTime=light.timer;
      sh.vertexShader='uniform float seaTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float phase=seaTime*1.24+instanceMatrix[3].z*.74;
        float corner=smoothstep(.63,1.,uv.x)*smoothstep(.1,1.,uv.y);
        transformed.z+=corner*(.014+.009*sin(phase)+.004*sin(2.7*phase));
      `);
    };
  }
  // Two transparent curls on a single camera-facing quad. Depth-tested so
  // steam cannot pass through a floral arrangement, bottle or bulkhead.
  const vapour=new T.ShaderMaterial({
    uniforms:{steamTime:light.timer}, transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 steamUv;
      varying float offset;
      void main(){
        steamUv=uv;
        offset=instanceMatrix[3].x*.87+instanceMatrix[3].z;
        vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        c.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
        gl_Position=projectionMatrix*c;
      }`,
    fragmentShader:`
      uniform float steamTime;
      varying vec2 steamUv;
      varying float offset;
      void main(){
        float u=steamUv.x-.5,v=steamUv.y;
        float t=steamTime*1.73+offset;
        float phase=v*7.4-t;
        float drift=.08*sin(phase)+.047*cos(1.6*phase+t*.13)+v*.09;
        float width=.037+.086*v;
        float wisp=(u-drift-.059)/width;
        float second=(u-drift*.48+.091-.085*sin(phase*.7))/(width*.73);
        float alpha=(exp(-wisp*wisp)+.62*exp(-second*second))*.31;
        alpha*=smoothstep(0.,.135,v)*(1.-smoothstep(.2,1.,v))*(.75+.23*cos(phase*1.5));
        gl_FragColor=vec4(.97,.955,.89,alpha);
        #include <colorspace_fragment>
      }`
  });
  const coffee=new T.MeshStandardMaterial({color:0x512615,roughness:.18});
  function steam(x,h,z){
    I('glowPlane',vapour,x,h+.135,z,.221,.278,1);
  }
  function espresso(x,h,z){
    I('disc',m.porcelain,x,h+.008,z,.113,.016,.113);
    I('linenRim',m.aqua,x,h+.017,z,.102,.102,.102,-pi/2);
    I('disc',m.porcelain,x,h+.051,z,.05,.065,.05);
    I('disc',m.brass,x,h+.077,z,.051,.005,.051);
    I('disc',coffee,x,h+.084,z,.045,.004,.045);
    I('linenRim',m.ochre,x,h+.087,z,.043,.043,.043,-pi/2);
    I('handleLoop',m.porcelain,x+.052,h+.056,z,.023,.02,.023);
    rod(m.silver,[x-.061,h+.019,z+.077],[x+.061,h+.019,z+.08],.004);
    I('bud',m.silver,x+.056,h+.021,z+.08,.023,.005,.011);
    steam(x,h+.087,z);
  }
  function spectacles(x,h,z){
    for(const side of [-1,1]){
      I('handleLoop',m.leather,x+.045*side,h+.008,z,.039,.033,.018,-pi/2);
      I('lens',m.dark,x+.045*side,h+.007,z,.037,.033,.016,-pi/2);
      rod(m.brass,[x+.084*side,h+.011,z],[x-.037*side,h+.013,z-.024],.003);
      rod(m.leather,[x-.037*side,h+.013,z-.024],[x-.061*side,h+.017,z-.038],.004);
    }
    rod(m.brass,[x-.015,h+.009,z],[x+.015,h+.009,z],.003);
  }
  function sconce(x,y,z,a=0) {
    box(m.brass,x,y,z,.16,.74,.07);
    cyl(m.glow,x,y,z+a*.066,.074,.49);
    for(const k of [-1,1])cyl(m.brass,x,y+k*.26,z+a*.066,.085,.036);
  }
  function windowTrim(y,x,z,w) {
    if(w<.62)return;
    const s=Math.sign(x),u=x-.17*s;
    if(y===f && ((z> -18 && z<8)||(z>31 && z<53)||(z>70 && z<102)) && Math.abs(x)>10.45)return;
    const panel=y===f&&z> -45&&z< -42;
    if(!panel)light.windowLight(x,y,z,w);
    if(Math.abs(x)===12.5){
      box(m.rosewood,u,y+.68,z,.14,.055,w);
      box(m.walnut,u,y+2.97,z,.105,.12,w);
      box(m.brass,u,y+1.83,z-w*.5+.035,.06,2.3,.045);
      return;
    }
    box(m.walnut,u,y+.66,z,.14,.065,w);
    box(m.rosewood,u,y+2.98,z,.09,.13,w);
    const cabin=(y===b&&z<65)||(y===l&&z<28);
    const foyer=(y===f && z< -18 && z> -51);
    if(foyer) {
      // Rosewood pilasters and vertical brass inlays against the broad glazing.
      const cx=x-.168*s;
      box(m.rosewood,cx,y+1.65,z-w/2,.12,3.28,.54);
      for(const dz of [-.24,.24])box(m.brass,cx-s*.064,y+1.65,z-w/2+dz,.014,3.19,.018);
      box(m.rosewood,cx,y+.36,z,.12,.54,w-.02);
      box(m.rosewood,cx,y+1.68,z-w/2,.18,.5,.14);
      box(m.glow,cx-s*.092,y+1.68,z-w/2,.034,.46,.114);
      if(panel){
        // A single display bay backing each settee.
        box(m.rosewood,cx,y+1.8,z,.09,2.32,w);
        for(let k=-1;k<=1;k++)box(m.brass,cx-s*.05,y+1.8,z+k*.94,.015,2.27,.016);
        box(m.brass,cx-s*.072,y+1.825,z,.027,1.61,1.125);
        I('glowPlane',poster,cx-s*.088,y+1.825,z,1.076,1.562,1,0,-s*pi/2);
        return;
      }
    }
    if(y<21 && (cabin||foyer||y===f||z>=28||y===p)){
      const size=foyer?.21:cabin?.49:.29;
      for(const j of [-1,1]) {
        const zz=z+j*(w*.5-size*.5-(foyer?.26:.05));
        I('drape',m.drape,u-.046*s,y+1.82,zz,size,2.32,.72,0,-s*pi/2);
      }
    }
  }
  function salon(y,z1,z2,title,w){
    for(const [z,direction] of [[z1,1],[z2,-1]]) {
      const face=z+.123*direction;
      box(m.walnut,0,y+3.17,face,w*2-.32,.19,.06);
      box(m.brass,0,y+3.05,face,w*2-.32,.025,.062);
      for(const side of [-1,1]){
        const hw=w-1.54,cx=side*(1.5+hw/2);
        box(m.rosewood,cx,y+.108,face,hw,.17,.055);
        box(m.walnut,side*1.57,y+1.42,face,.11,2.79,.065);
        box(m.brass,side*1.635,y+1.41,face,.015,2.77,.064);
        for(let x=1.83;x<w-.2;x+=.88){
          box(m.walnut,side*x,y+1.6,face,.014,2.91,.015);
        }
        sconce(side*(w-.92),y+1.92,face+.04*direction,direction);
      }
      box(m.walnut,0,y+2.85,face,3.22,.10,.065);
    }
  }
  function foyer() {
    // Purser's counter with brass bands, ledger, green blotter and rubber stamp.
    const cz=-20.7;
    for(let i=0;i<33;i++)box(m.walnut,-9.38+i*.105,f+.535,cz-.51,.042,.89,.032);
    for(const h of [.1,.968])box(m.brass,-7.7,f+h,cz-.52,3.5,.045,.035);
    I('rounded',m.rosewood,-7.7,f+1.045,cz,3.6,.079,1.07);
    box(m.dark,-7.7,f+1.089,cz-.08,.86,.01,.58);
    paper(ticket,-7.6,f+1.096,cz-.205,.38,.152,pi-.1);
    box(m.brass,-7.77,f+1.115,cz+.046,.2,.036,.098);
    box(m.leather,-7.77,f+1.137,cz+.046,.156,.012,.074);
    cyl(m.brass,-7.77,f+1.188,cz+.046,.023,.09);
    I('bud',m.black,-7.77,f+1.25,cz+.046,.048,.059,.048);
    for(const x of [-8.5,-6.9])vase(x,f+1.086,cz);
    // Backlit timber reveals to the dining room.
    for(const side of [-1,1]){
      const x=side*5.83;
      box(m.rosewood,x,f+1.657,-18.121,8.58,3.29,.035);
      for(let i=0;i<9;i++)box(m.brass,side*(1.71+i*1.024),f+1.635,-18.147,.017,3.2,.013);
      box(m.brass,x,f+.22,-18.147,8.54,.06,.014);
      box(m.rosewood,x,f+3.07,-18.16,8.55,.12,.089);
      sconce(side*4.68,f+1.85,-18.2,-1);
      // Lamp and a compact recessed ship's shop in the chapel bulkhead.
      const mid=side*3.15;
      box(m.brass,mid,f+1.54,-50.87,2.42,1.71,.037);
      box(m.dark,mid,f+1.54,-50.845,2.37,1.66,.014);
      if(side===1)continue;
      for(const dy of [.87,1.48,2.19])box(m.ash,mid,f+dy,-50.76,2.36,.048,.17);
      for(const dx of [-1.14,1.14])box(m.brass,mid+dx,f+1.54,-50.76,.045,1.66,.17);
      for(let i=0;i<10;i++)box([m.coral,m.cream,m.ochre,m.aqua][i%4],mid-.93+i*.087,f+1.071,-50.759,.081,.35,.15);
      for(const dx of [.2,.47,.74]){
        cyl(m.porcelain,mid+dx,f+1.037,-50.77,.076,.29);
        cyl(m.brass,mid+dx,f+1.22,-50.77,.039,.08);
      }
      // Small model of the liner.
      I('rounded',m.hull,mid,f+1.6,-50.763,1.69,.19,.153);
      for(let k=0;k<3;k++)box(m.white,mid,f+1.73+k*.064,-50.762,1.38-k*.18,.067,.129);
      box(m.red,mid,f+1.974,-50.765,.19,.175,.11);
      box(m.black,mid,f+2.076,-50.765,.19,.04,.113);
      for(const dx of [-.56,.56])cyl(m.brass,mid+dx,f+1.954,-50.76,.008,.35);
      box(m.glass,mid,f+1.54,-50.644,2.26,1.61,.008);
    }
    // Coffer fillets follow the three existing architectural lights.
    for(const z of [-47,-40,-21]){
      for(let k=-6;k<=6;k++)box(m.brass,k*1.06,f+3.18,z,.019,.021,3.65);
      for(const d of [-1,1])box(m.brass,0,f+3.18,z+d*1.795,14.6,.021,.03);
      light.pool(0,f,z,9,4.6,.61,true);
    }
    for(const x of [-9.86,9.86]){
      box(m.rosewood,x,f+3.13,-34.5,.44,.36,32.6);
      box(m.brass,x,f+2.94,-34.5,.45,.028,32.6);
    }
  }

  function setting(x,y,z,a,withMenu) {
    // Camera-facing place setting. The cloth is 0.827 m above the deck.
    const c=Math.cos(a),s=Math.sin(a),h=y+.833;
    function piece(mat,xx,dy,zz,w,t,d,k='box'){
      I(k,mat,x+c*xx+s*zz,h+dy,z-s*xx+c*zz,w,t,d,0,a);
    }
    for(const side of [-1,1]){
      const X=side*.26;
      piece(m.silver,X,.007,.835,.024,.014,.17);
      if(side===1)piece(m.silver,X,.006,.69,.035,.012,.15);
      else {
        piece(m.silver,X,.01,.742,.035,.01,.056);
        for(let j=-1;j<=1;j++)piece(m.silver,X+.014*j,.011,.685,.007,.007,.069);
      }
    }
    const gx=x+c*.31+s*.50,gz=z-s*.31+c*.50;
    cyl(m.crystal,gx,h+.007,gz,.058,.012);
    cyl(m.silver,gx,h+.048,gz,.006,.078);
    I('flute',m.crystal,gx,h+.085,gz,1,1,1);
    I('linenRim',m.porcelain,gx,h+.203,gz,.051,.051,.051,-pi/2);
    cyl(m.crystal,gx,h+.147,gz,.058,.052);
    // Place one fresh espresso beside its saucer and a small loaf at the
    // opposite setting. The glass and the candle stay clear of the spoon.
    if(a===0){
      espresso(x+.41,h+.002,z+.742);
      I('disc',m.porcelain,x-.695,h+.008,z-.384,.141,.016,.141);
      for(const j of [-1,1]){
        I('sphere',m.ochre,x-.695+j*.042,h+.049,z-.391,.043,.042,.092,0,.21,0);
        for(const along of [-.032,.028]){
          const cx=x-.695+j*.042+along*.15;
          rod(m.linen,[cx-.019,h+.085,z-.39+along],[cx+.02,h+.085,z-.4+along],.003);
        }
      }
      I('disc',m.ochre,gx,h+.145,gz,.053,.056,.053);
    }
    if(withMenu) {
      const tx=x-.439*c+.7*s,tz=z+.439*s+.7*c;
      piece(m.cream,-.439,.006,.7,.231,.012,.329);
      paper(restaurantMenu,tx,h+.014,tz,.226,.324,a);
    }else {
      piece(m.linen,-.407,.018,.676,.16,.043,.25,'rounded');
      piece(m.aqua,-.407,.041,.711,.155,.003,.009);
    }
  }
  function cutGlass(x,h,z,color){
    cyl(m.brass,x,h+.008,z,.069,.016);
    cyl(m.silver,x,h+.062,z,.005,.12);
    I('flute',m.crystal,x,h+.121,z,1.3,1.2,1.3);
    cyl(color,x,h+.188,z,.069,.066);
    I('linenRim',m.porcelain,x,h+.263,z,.066,.066,.066,-pi/2);
    cyl(m.ochre,x+.055,h+.275,z,.042,.01,0,.52,pi/2);
  }
  function bar(){
    for(const x of [-6.9,6.9]){
      const z=12;
      for(let i=0;i<34;i++)box(m.rosewood,x-1.76+i*.106,p+.57,z+.42,.074,.965,.036);
      for(const h of [.083,1.03,1.14])box(m.brass,x,p+h,z+.449,3.7,.042,.054);
      for(const dx of [-1.63,1.63])rod(m.brass,[x+dx,p+.215,z+.36],[x+dx,p+.215,z+.69],.019);
      rod(m.brass,[x-1.64,p+.215,z+.69],[x+1.64,p+.215,z+.69],.026);
      for(let i=0;i<7;i++){
        const bx=x-1.47+i*.286;
        const h=.17+(i%3)*.045;
        cyl([m.green,m.leather,m.dark,m.porcelain][i%4],bx,p+1.16+h*.5,z-.317,.073,h);
        cyl(m.cream,bx,p+1.16+h*.55,z-.317,.074,.073);
        cyl(m.green,bx,p+1.16+h+.045,z-.317,.026,.103);
        cyl(m.brass,bx,p+1.16+h+.107,z-.317,.029,.032);
      }
      cutGlass(x,p+1.16,z+.247,m.red);
      for(let i=0;i<3;i++)cyl(m.silver,x+1.25+i*.18,p+1.254,z-.19,.075,.19);
    }
    for(const z of [21.3,26]){
      const x=-7.2;
      for(const dx of [-.96,.96])for(const dz of [-.37,.37])box(m.rosewood,x+dx,p+.37,z+dz,.074,.74,.074);
      box(m.dark,x,p+.815,z,1.11,.01,.787);
      paper(newspaper,x-.151,p+.822,z,.407,.546,-.144);
      paper(ticket,x+.265,p+.822,z+.089,.296,.133,.117);
      rod(m.brass,[x+.52,p+.837,z+.094],[x+.415,p+.837,z-.21],.013);
      deskLamp(x-.837,p+.81,z-.19);
      spectacles(x+.582,p+.818,z+.151);
      for(let j=0;j<3;j++)box([m.red,m.cream,m.aqua][j],x+.821,p+.846+j*.072,z,.326,.072,.457);
      light.pool(x,p,z,2.2,1.18,.76);
    }
  }
  function deskLamp(x,h,z){
    cyl(m.brass,x,h+.02,z,.13,.035);
    cyl(m.brass,x,h+.19,z,.015,.36);
    I('shade',m.glow,x,h+.41,z,.182,.207,.182);
    cyl(m.brass,x,h+.52,z,.118,.019);
  }
  function cabin(y,z,s,n,outer){
    const x=s*7.4;
    light.pool(x,y,z,1.68,2.08,.87);
    light.pool(s*3.9,y,z-2.7,1.46,.784,.86);
    if(n!==353){
      light.pool(s*(outer-.63),y,z+3,1.22,.943,.66);
      box(m.brass,s*(outer-.63),y+1.106,z+2.608,.021,2.13,.022);
      for(const dx of [-.093,.093])cyl(m.brass,s*(outer-.63)+dx,y+1.106,z+2.57,.022,.212);
    }
    // Rosewood headboard with fluted detail and two warm reading lamps.
    for(const dx of [-.63,.63]){
      box(m.brass,x+dx,y+1.236,z-1.16,.02,.775,.022);
      if(n!==353)box(m.rosewood,x+dx,y+1.427,z-1.098,.146,.065,.174);
      if(n!==353)cyl(m.glow,x+dx,y+1.529,z-1.049,.074,.169);
    }
    I('rounded',m.linen,x-.289,y+.907,z-.751,.677,.204,.369);
    I('rounded',m.linen,x+.405,y+.91,z-.77,.659,.207,.409);
    const deskX=s*3.9;
    deskLamp(deskX+s*.601,y+.76,z-2.76);
    if(n!==353)paper(ticket,deskX,y+.766,z-2.642,.368,.151,.06);
    // A walnut valise, with leather straps and brass catches, on selected beds.
    if(n===353)return;
    if(n%3===2){
      const h=y+.849,cz=z+.608;
      I('rounded',m.leather,x,h+.134,cz,.926,.278,.587);
      for(const dx of [-.293,.293]) {
        box(m.rosewood,x+dx,h+.136,cz,.067,.28,.592);
        box(m.brass,x+dx,h+.183,cz+.301,.061,.088,.017);
      }
      box(m.walnut,x,h+.183,cz,.919,.017,.599);
      for(const dx of [-.1,.1])rod(m.brass,[x+dx,h+.16,cz+.3],[x+dx,h+.16,cz+.383],.012);
      rod(m.rosewood,[x-.103,h+.16,cz+.382],[x+.103,h+.16,cz+.382],.016);
      paper(ticket,x-.042,h+.281,cz,.313,.124,.2);
    }else{
      for(const j of [0,1])I('rounded',m.linen,x,y+.891+.084*j,z+.63,.532,.08,.393);
    }

  }
  function promenade() {
    // Framed, slatted banquettes, brass heating grilles and ceiling coves.
    for(const s of [-1,1]){
      const x=s*11.27;
      for(let z=-56;z<=72;z+=6){
        box(m.ash,x,p+3.17,z,2.25,.174,.13);
        box(m.glow,x,p+3.078,z,.83,.026,.078);
        light.pool(x,p,z,1.77,3.66,.52,true);
      }
      for(let z=-55;z<70;z+=18){
        I('rounded',m.stripe,s*10.15,p+.572,z,.46,.11,2.02);
        for(let j=-3;j<=3;j++)box(m.walnut,s*9.87,p+.897,z+j*.277,.021,.506,.054);
        for(const d of [-1,1])box(m.brass,s*10.15,p+.565,z+d*1.004,.49,.042,.048);
        light.pool(s*10.15,p,z,.83,1.72,.81);
      }
    }
  }
  function loungeChair(x,y,z,towel=false){
    touch.seat(x,y,z,pi,'deckchair');
    touch.add(towel?'dressup':'paper',x,y+.63,z+.49,.64,.27,.53);
    const mat=m.stripe;
    I('rounded',mat,x,y+.434,z,.77,.119,1.65);
    I('rounded',mat,x,y+.842,z-.773,.77,.134,1.01,1.08,0,0);
    I('rounded',m.linen,x,y+1.103,z-.809,.682,.122,.248,1.08,0,0);
    for(const s of [-1,1]){
      const dx=x+s*.409;
      box(m.teak,dx,y+.391,z,.058,.079,1.817);
      box(m.walnut,dx,y+.599,z-.165,.065,.064,.927);
      rod(m.teak,[dx,y+.376,z-.551],[dx,y+1.301,z-1.058],.032);
      for(const d of [-1,1]){
        rod(m.rosewood,[dx,y+.021,z+d*.663],[dx,y+.389,z+d*.308],.035);
        rod(m.walnut,[dx,y+.365,z-.165+d*.35],[dx,y+.60,z-.165+d*.34],.023);
        cyl(m.brass,dx+s*.034,y+.39,z+d*.307,.032,.024,0,0,pi/2);
      }
    }
    if(towel){
      I('rounded',m.linen,x,y+.565,z+.521,.607,.148,.348);
      for(const off of [-.21,.21])box(m.aqua,x+off,y+.639,z+.521,.01,.004,.32);
    }
    light.pool(x,y,z,.93,1.69,.82);
  }
  function basin(y,z,width,length){
    for(const s of [-1,1]){
      for(const j of [0,1]) {
        const x=s*(width/2+.106),zz=z-length/2+.67+j*.574;
        rod(m.silver,[x-s*.56,y+.246,zz],[x-s*.56,y+.974,zz],.025);
        rod(m.silver,[x-s*.56,y+.974,zz],[x+s*.24,y+.974,zz],.025);
        rod(m.silver,[x+s*.24,y+.974,zz],[x+s*.24,y+.309,zz],.025);
      }
      box(m.pooltile,s*(width/2+.35),y+.34,z,.24,.026,length+.48);
      box(m.pooltile,0,y+.34,z+s*(length/2+.35),width+.92,.026,.24);
      light.pool(s*(width/2+.28),y,z,.55,length*.845,.67);
      light.pool(0,y,z+s*(length/2+.28),width*.84,.62,.67);
      let i=0;
      for(let zz=z-length/2;zz<=z+length/2;zz+=3.5){
        if(y===l&&s<0&&i===0){i++;continue;}
        const cx=s*(width/2+2.1),n=i++;
      loungeChair(cx,y,zz,n%2===0);
      if(n%2===0){
        // The rolled towel supports sunglasses, a book and a page marker.
        spectacles(cx+.123,y+.644,zz+.517);
        I('rounded',m.dark,cx-.173,y+.658,zz+.5,.195,.042,.279,0,.12);
        I('rounded',m.linen,cx-.173,y+.681,zz+.5,.187,.022,.271,0,.12);
        I('rounded',m.coral,cx-.173,y+.696,zz+.5,.195,.009,.279,0,.12);
        box(m.brass,cx-.173,y+.702,zz+.483,.101,.003,.034);
      }else{
        // A folded newspaper, with its upper corner catching the breeze.
        paper(newspaper,cx,y+.501,zz+.374,.388,.47,.114);
      }
      }
    }
  }
  function stern(){
    for(const x of [-1.4,1.4])loungeChair(x,l,71.6,true);
    for(const [y,z,w]of [[l,74,8],[b,99,7.9],[p,113,3]]) {
      for(let i=-Math.floor(w/2);i<=Math.floor(w/2);i++){
        const x=i*2;
        box(m.white,x,y+.36,z-.027,.48,.31,.038);
        I('rounded',m.brass,x,y+.36,z-.064,.351,.22,.044);
        I('rounded',m.glow,x,y+.36,z-.097,.315,.19,.059);
        for(const d of [-.057,0,.057]) box(m.brass,x,y+.36+d,z-.131,.32,.009,.01);
        light.pool(x,y,z-.1,1.41,2.41,.98,true);
      }
    }
  }
  function pennant(x,y,z){
    const map=texture(384,256,(q,w,h)=>{
      for(const [i,c]of ['#186b55','#fffbea','#ba302b'].entries()){
        q.fillStyle=c;q.fillRect(i*128,0,128,h);
      }
    });
    const flagMat=new T.MeshStandardMaterial({map,roughness:1, side:T.DoubleSide});
    flagMat.onBeforeCompile=sh=>{
      sh.uniforms.seaTime=light.timer;
      sh.vertexShader='uniform float seaTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        transformed.z+=uv.x*(.13*sin(uv.x*10.0-seaTime*2.5)+.038*sin(18.*uv.x-3.*seaTime+uv.y*2.));
        transformed.y+=uv.x*(.037*sin(7.*uv.x-seaTime*1.8)-.145);
      `);
    };
    const cloth=new T.PlaneGeometry(2.51,1.537,18,6);
    cloth.translate(1.255,0,0);
    const flag=new T.Mesh(cloth,flagMat);flag.position.set(x,y,z);flag.rotation.y=-1.78;
    root.add(flag);
  }
  function bridge(){
    const y=decks.sun;
    for(const x of [-2,2]){
      const face=print(256,256,(q,w,h)=>{
        q.fillStyle='#f4e5bf';q.fillRect(0,0,w,h);q.fillStyle='#172c38';q.textAlign='center';
        for(let i=0;i<25;i++){
          const a=(-.805+i*.067)*pi;
          q.save();q.translate(128,128);q.rotate(a);
          q.fillRect(-1,-111,2,i%6?12:23);q.restore();
        }
        q.font='bold 24px Georgia';q.fillText('AVANTI',128,86);
        q.fillStyle='#8e2c1e';q.fillText('INDIETRO',128,186);
      });
      const disc=new T.Mesh(new T.CircleGeometry(.249,32),face);disc.position.set(x,y+1.30,-63.855);root.add(disc);
    }
    for(const x of [-5.2,5.2]){
      for(let j=0;j<18;j++){
        const bx=x-1.52+j*.18;
        cyl(m.brass,bx,y+1.149,-66.109,.056,.033);
        cyl(j%3===0?m.green:j%5===0?m.red:m.cream,bx,y+1.179,-66.109,.043,.037);
      }
      light.pool(x,y,-66.5,3,1.18,.86);
    }
    light.pool(0,y,-64.66,1.35,1.1,.83);
    light.pool(4.8,y,-55.2,3.12,2.3,.77);
  }
  function stair(x,y,z,w){
    box(m.brass,x,y-.003,z,w,.012,.04);
    box(m.brass,x,y-.097,z,w,.016,.024);
  }
  function railPost(x,y,z){
    cyl(m.brass,x,y+.052,z,.079,.087);
  }
  function dress(){
    foyer();promenade();bar();stern();bridge();pennant(0,35.95,-71);
    for(const [x,y,z] of [[5.5,b,69.3],[5.5,l,32.3],[-5.5,b,69.3],[5.5,p,-5.7]]){
      cyl(m.porcelain,x+.331,y+.546,z-.137,.117,.014);
      cyl(m.porcelain,x+.331,y+.59,z-.137,.06,.078);
      cyl(m.leather,x+.331,y+.632,z-.137,.054,.008);
      I('handleLoop',m.porcelain,x+.395,y+.596,z-.137,.024,.021,.023);
      steam(x+.331,y+.637,z-.137);
      spectacles(x-.269,y+.546,z+.156);
      paper(ticket,x-.265,y+.543,z-.212,.245,.103,pi+.276);
    }
    // Small lighting pools in the foyer seating area and next to the bar.
    for(const s of [-1,1]){
      for(const z of [-46,-40,-24])light.pool(8.93*s,f,z,3.41,3.67,.76,true);
      light.pool(6.9*s,p,12,2.85,1.062,.84);
      light.pool(6.9*s,p,13,2.905,1.944,.72,true);
    }
  }
  return {windowTrim,salon,setting,cabin,basin,stair,dress,railPost};
}
