// Physical walks on the passenger decks. Coordinates are in metres at the
// feet, as in main.js. Negative Z is the bow. Yaw and pitch below are written
// in degrees and converted to the camera's continuous YXZ angles on output.
const rad=Math.PI/180;
const mix=(a,b,t)=>a+(b-a)*t;
const along=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Find the first point whose parameter is at least the requested value.
function bracket(track,t) {
  let lo=1,hi=track.length-1;
  while(lo<hi) {
    const mid=(lo+hi)>>1;
    if(track[mid].t<t)lo=mid+1;
    else hi=mid;
  }
  return lo;
}

// A quadratic fillet at each change of course gives us a path tangent to
// both straight approaches. Keep narrow doorways and stairs on their exact
// centre lines. Each leg gets its own arc-length table and speed profile.
function path(points,speed,height) {
  const samples=[];
  let length=0;
  function add([x,z]) {
    const y=height(x,z),prev=samples.at(-1);
    if(prev)length+=Math.hypot(x-prev.x,z-prev.z,y-prev.y);
    samples.push({x,y,z,t:length});
  }
  add(points[0]);
  const stations=[0];
  for(let i=1;i<points.length-1;i++) {
    const a=points[i-1],b=points[i],c=points[i+1];
    const incoming=distance(a,b),outgoing=distance(b,c);
    const trim=Math.min(b[4]??2.4,incoming*.49,outgoing*.49);
    if(trim===0) {
      add(b);
      stations.push(length);
      continue;
    }
    const from=along(b,a,trim/incoming),to=along(b,c,trim/outgoing);
    add(from);
    for(let j=1;j<=48;j++) {
      const t=j/48;
      add(along(along(from,b,t),along(b,to,t),t));
      if(j===24)stations.push(length);
    }
  }
  add(points.at(-1));
  stations.push(length);
  // Integrate a smoothstep velocity ramp at each end. Speed is constant
  // through most of the leg, with no camera bob or stops at ordinary corners.
  const ramp=Math.min(2,length/speed);
  const duration=length/speed+ramp;
  const ease=t=>{
    const u=t/ramp;
    return speed*ramp*u*u*u*(1-u*.5);
  };
  const travelled=t=>t<ramp?ease(t):t>duration-ramp?length-ease(duration-t):speed*(t-ramp*.5);
  const timeAt=s=>{
    if(s<=0)return 0;
    if(s>=length)return duration;
    let a=0,b=duration;
    for(let i=0;i<30;i++) {
      const m=(a+b)/2;
      if(travelled(m)<s)a=m;
      else b=m;
    }
    return (a+b)/2;
  };
  const at=t=>{
    const d=travelled(t);
    const i=bracket(samples,d),a=samples[i-1],b=samples[i];
    const u=(d-a.t)/(b.t-a.t);
    const x=mix(a.x,b.x,u),z=mix(a.z,b.z,u);
    return {x,y:height(x,z),z};
  };
  return {at,duration,times:stations.map(timeAt)};
}

// Shape-preserving cubic interpolation lets the gaze lead a bend or linger
// on a detail. It comes to rest smoothly at each reversal without overshoot.
function gaze(keys,field) {
  const slopes=keys.slice(1).map((k,i)=>(k[field]-keys[i][field])/(k.t-keys[i].t));
  const tangents=keys.map((k,i)=>{
    const a=slopes[i-1],b=slopes[i];
    return a*b>0?2*a*b/(a+b):0;
  });
  return t=>{
    const i=bracket(keys,t),a=keys[i-1],b=keys[i],dt=b.t-a.t;
    const u=(t-a.t)/dt,v=1-u;
    return rad*(mix(a[field],b[field],u*u*(3-2*u))+
      dt*u*v*(v*tangents[i-1]-u*tangents[i]));
  };
}

const routes=new Map();
function plan(id,title,description,[x,y,z,yaw,pitch],directions) {
  let position={x,y,z},time=0;
  const legs=[],keys=[{t:0,yaw,pitch}];
  function key(t,heading,elevation) {
    const last=keys.at(-1);
    const delta=(heading-last.yaw)%360;
    keys.push({t,yaw:last.yaw+(delta>180?delta-360:delta< -180?delta+360:delta),pitch:elevation});
  }
  function pause(seconds,heading=keys.at(-1).yaw,elevation=keys.at(-1).pitch) {
    const here=position;
    legs.push({start:time,t:time+seconds,at:()=>here});
    time+=seconds;
    key(time,heading,elevation);
  }
  function walk(speed,points,height) {
    const start=position;
    const segment=path([[start.x,start.z],...points],speed,height||(()=>start.y));
    legs.push({start:time,t:time+segment.duration,at:segment.at});
    points.forEach((p,i)=>{
      if(p[2]!=null)key(time+segment.times[i+1],p[2],p[3]);
    });
    time+=segment.duration;
    position=segment.at(segment.duration);
  }
  directions(walk,pause);
  const heading=gaze(keys,'yaw'),elevation=gaze(keys,'pitch');
  const pose=t=>{
    const leg=t<=legs[0].t?legs[0]:legs[bracket(legs,t)];
    return {...leg.at(t-leg.start),yaw:heading(t),pitch:elevation(t)};
  };
  routes.set(id,{pose,duration:time});
  return {id,title,description,start:pose(0),duration:time};
}

// Waypoints have the form [x, z, yaw, pitch, optional corner trim].
// A waypoint without an angle shapes the path without changing the gaze.
const bow=plan('bow',
  ['From the piano to the bow','Dal pianoforte alla prua'],
  ['Cross the ballroom, follow the windows of the promenade and watch the Atlantic open up ahead.',
   'Attraversa la sala delle feste, segui le vetrate della passeggiata e guarda l’Atlantico aprirsi davanti a te.'],
  [-4.1,11.6,-43.4,139,-12],
  (walk,pause)=>{
    // A moment beside the grand piano, then out across the parquet.
    pause(2.8);
    pause(8.3,20,4);
    walk(.79,[
      [-2.05,-46.45,-39,2],
      [1.45,-47.48,-74,-3],
      [5.7,-47.63,-94,-6],
      [8.55,-47.65,-82,-4],
      [11.22,-47.65,-52,-4,1.95],
      [11.22,-51.5,-17,-4],
      [11.26,-56.9,-24,-4],
      [11.46,-59.3,-52,-4]
    ]);
    // The glazing ends here, opening onto the starboard rail.
    pause(3.5,-96,-6);
    pause(5.3,-106,-8);
    pause(6.7,-14,-4);
    walk(.89,[
      [11.42,-65.4,3,-3],
      [11.51,-71.8,-23,-5],
      [11.06,-77.8,-12,-3],
      [9.84,-81.85,16,-6,3.2],
      [6.4,-85.7,38,-6],
      [3.16,-89.65,26,-5],
      [1.55,-93.65,6,-4],
      [1.3,-96.55,-7,-7]
    ]);
    // Glance over the windlass, then follow the narrowing teak foredeck.
    pause(3.6,-52,-10);
    pause(3.7,-67,-5);
    pause(5.3,2,-4);
    walk(.81,[
      [.45,-100.6,10,-6],
      [-.32,-105.25,22,-5],
      [-.38,-108.8,12,-6],
      [0,-111.95,-3,-8]
    ]);
    pause(4.3,-13,-13);
    pause(8.6,64,-5);
    pause(5.3,72,-3);
    pause(8.1,0,-4);
    pause(6);
  });

// The two flights rise by 1.8 m each, with a broad turning landing behind
// the rails. These match the ramp floors of the ship's forward stair core.
const stairHeight=(x,z)=>{
  const rise=Math.max(0,Math.min(1,(z+34)/8))*1.8;
  return x<0?4.4+rise:8-rise;
};
const cabin=plan('cabin',
  ['From cabin 353 to Capri','Dalla cabina 353 al Capri'],
  ['Leave the cabin, climb the Golden Staircase and stop by the flowers on a dining table.',
   'Esci dalla cabina, sali la Scala d’Oro e fermati ad ammirare i fiori su una tavola del ristorante.'],
  [5.03,4.4,-54.56,-84,-8],
  (walk,pause)=>{
    // The valise on the bed and the writing desk on the way out.
    pause(3.5,-53,-13);
    pause(2.2);
    pause(5.6,17,-13);
    pause(2.1);
    pause(4.8,82,-6);
    walk(.8,[
      [4.26,-55.92,91,-6],
      [2.2,-56,103,-3],
      [-.1,-56,136,-3,2],
      [-.1,-53,176,-3],
      [-.23,-48.5,193,-5],
      [-.18,-44.7,206,-6],
      [-.52,-41.4,175,-4],
      [-1.88,-37.15,164,-1],
      [-2.05,-34.72,180,-8]
    ]);
    // Ease off before the first tread. Turn the head before the feet at
    // both corners of the landing so the second flight comes into view.
    pause(1.7,180,-6);
    walk(.6,[
      [-2.05,-34,180,-4,0],
      [-2.05,-29.6,180,4],
      [-2.05,-26,207,-3,0],
      [-2.05,-24.57,239,-9,1.25],
      [.05,-24.57,275,-8],
      [2.05,-24.57,322,-5,1.25],
      [2.05,-26,352,2,0],
      [2.05,-30.1,360,3],
      [2.05,-34,359,-2,0],
      [2.05,-35.6,366,-4]
    ],stairHeight);
    pause(2.3);
    pause(6.2,87,2);
    walk(.78,[
      [-1.74,-35.94,97,2],
      [-5.93,-35.62,106,-3],
      [-8.37,-34.78,137,-4],
      [-8.52,-31.49,126,-4]
    ]);
    pause(3.4,89,-4);
    pause(5.1);
    pause(6.3,172,-5);
    walk(.72,[
      [-8.02,-26.58,186,-6],
      [-7.72,-22.63,180,-13]
    ]);
    // A glimpse of the purser's ledger and flowers on the polished wood.
    pause(3.3,184,-17);
    pause(6.4,269,1);
    walk(.79,[
      [-4.54,-22.17,258,3],
      [-1.3,-21.53,229,2],
      [-.03,-20.26,199,-3],
      [0,-17.31,180,-4],
      [.04,-14.01,160,-8],
      [-.63,-10.49,123,-8],
      [-3.11,-10.33,92,-6],
      [-5.35,-10.33,68,-9],
      [-7.32,-10.53,42,-10]
    ]);
    pause(4.8,95,-4);
    pause(5.5,108,-3);
    pause(8.8,201,-8);
    pause(2.3);
    walk(.58,[
      [-7.95,-9.15,206,-10],
      [-7.97,-7.35,228,-12]
    ]);
    pause(3.6,259,-14);
    pause(5.2,262,-12);
  });

const stern=plan('stern',
  ['The veranda and the wake','La veranda e la scia'],
  ['Stroll past the sea windows and the bar, then follow the pool terrace to the stern rail.',
   'Passeggia lungo le vetrate e passa davanti al bar. Dalla terrazza della piscina raggiungi la poppa.'],
  [2.68,11.6,37.1,105,-5],
  (walk,pause)=>{
    walk(.79,[
      [-.31,40.86,113,2],
      [-3.7,42.56,85,1],
      [-7.77,42.69,83,-6],
      [-11.13,42.65,125,-4,2.25],
      [-11.25,47.67,173,-3],
      [-11.22,52.8,189,-5],
      [-11.27,57.11,150,-4],
      [-11.44,60.53,121,-5]
    ]);
    pause(3.2,88,-8);
    pause(5.3,76,-6);
    pause(7.5,174,-4);
    walk(.82,[
      [-11.18,65.63,176,-3],
      [-11.17,69.85,202,-6],
      [-11.17,73.37,235,-6,1.38],
      [-9.59,73.45,264,-7],
      [-8.22,73.9,282,-8],
      [-6.34,73.93,309,-10],
      [-4.53,73.76,337,-9]
    ]);
    pause(4.6,395,-10);
    pause(2.9);
    pause(8.2,277,-4);
    walk(.8,[
      [-2.67,73.71,253,-4],
      [-.09,73.69,210,-3,2.18],
      [0,76.68,181,-4],
      [.24,82.2,187,-3],
      [.57,86.91,206,-6],
      [1.55,89.31,225,-8]
    ]);
    pause(4.3,247,-8);
    pause(3.1);
    pause(5.8,172,-4);
    walk(.83,[
      [.45,94.22,166,-5],
      [.02,97.78,178,-3],
      [.26,100.1,191,-8]
    ]);
    // The clear strip between the pool coping and the striped deck chairs
    // is only just over a metre wide. Stay centred until past the last seat.
    pause(4.1,169,-8);
    pause(3.8,196,-6);
    walk(.69,[
      [1.78,100.72,225,-8],
      [3.27,101.53,211,-9,.85],
      [3.28,103.18,178,-8],
      [3.28,106.38,156,-9],
      [3.28,108.77,164,-7],
      [3.27,110.68,127,-6,.65],
      [2.09,110.86,111,-6,.4],
      [1.11,111.77,124,-6],
      [.05,112.07,137,-6]
    ]);
    pause(6.3,180,-10);
    pause(6.9,185,-16);
    pause(9.5,247,-5);
    pause(6.3,251,-4);
    pause(8.4,180,-6);
    pause(7.3);
  });

export const walks=[bow,cabin,stern];
export function createStroll(walk) {
  const route=routes.get(walk?.id);
  if(!route)throw new RangeError('Unknown walk');
  const {pose,duration}=route;
  let elapsed=0;
  return {
    duration,
    step(dt) {
      if(Number.isFinite(dt)&&dt>0)elapsed=Math.min(duration,elapsed+dt);
      return {...pose(elapsed),elapsed,progress:elapsed/duration,done:elapsed===duration};
    }
  };
}

