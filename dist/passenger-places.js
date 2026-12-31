// Coordinates in metres on the ship, with +Z towards the stern.
// Y is the deck under the feet, even when a seat supports the hips.
const F=8, P=11.6, B=15.2, L=18.8, PI=Math.PI;
function at(id,x,y,z,yaw,options={}){
  return {id,x,y,z,yaw,action:'stand',role:'passenger',female:false,...options};
}
function seat(id,x,y,z,yaw,seatHeight,options={}){
  return at(id,x,y,z,yaw,{action:'seated',seat:seatHeight,seatHeight,...options});
}
function diner(id,x,z,quarter,options){
  // Match the four radial chairs at each of Capri's round tables.
  const a=quarter*PI/2;
  return seat(id,x+1.62*Math.sin(a),F,z+1.62*Math.cos(a),a+PI,.585,options);
}
function lounger(id,x,y,z,options){
  // Only alternating chairs have an open footrest. Leave the towel stacks alone.
  return seat(id,x,y,z,0,.49,{action:'recline',...options});
}
function walk(id,x,y,z,endZ,speed,offset,options){
  return at(id,x,y,z,0,{action:'walk',endZ,speed,offset,...options});
}
function waltz(pair,x,z,phase,rate,options={}){
  const orbit={pair,phase,rate,action:'waltz',...options};
  return [at(pair+'-lead',x,P,z,phase,{...orbit,leader:true}),
          at(pair+'-follow',x,P,z,phase+PI,{...orbit,leader:false,female:true})];
}

export const places={
  promenade:[
    at('welcome',12.03,P,-49.68,-.28,{role:'steward',female:true,prop:'wave'}),
    seat('window-reader',10.15,P,-54.82,PI/2,.627,{female:true,prop:'book'}),
    walk('morning-walk-a',10.97,P,-34.9,-7.55,.74,32.2,{pair:'morning-walk',senior:true}),
    walk('morning-walk-b',11.76,P,-34.9,-7.55,.74,32.2,{pair:'morning-walk',senior:true,female:true}),
    walk('watch',-11.27,P,-41,-12,.95,17,{role:'steward'}),
    at('horizon',-11.91,P,10.55,-1.36,{prop:'binoculars',pair:'port'}),
    at('horizon-friend',-11.9,P,11.55,-2.51,{action:'talk',pair:'port',female:true})
  ],
  foyer:[
    at('purser',-7.78,F,-19.75,PI,{role:'officer'}),
    walk('cocktail-service',4.64,F,-47.3,-37.85,.79,1.9,{role:'waiter',prop:'tray'}),
    seat('arrival-mother',-7.3,F,-44.48,PI/2,.565,{female:true,pair:'arrival'}),
    at('arrival-father',-5.83,F,-45.47,-.61,{prop:'case',pair:'arrival'}),
    at('arrival-child',-5.85,F,-44.25,-2.37,{child:true,female:true,prop:'ball',pair:'arrival'})
  ],
  dining:[
    diner('capri-a',-5.1,-13.8,1,{female:true,pair:'capri-1'}),
    diner('capri-b',-5.1,-13.8,3,{pair:'capri-1'}),
    diner('capri-c',5.1,-13.8,0,{senior:true,pair:'capri-2'}),
    diner('capri-d',5.1,-13.8,3,{female:true,pair:'capri-2'}),
    diner('capri-e',-5.1,-6.8,1,{senior:true,female:true,pair:'capri-3'}),
    diner('capri-f',-5.1,-6.8,2,{senior:true,pair:'capri-3'}),
    diner('capri-g',5.1,-6.8,1,{pair:'capri-4'}),
    diner('capri-h',5.1,-6.8,2,{female:true,pair:'capri-4'}),
    walk('capri-service',1.88,F,-15.5,-6.65,.81,6.2,{role:'waiter',prop:'tray'})
  ],
  ballroom:[
    seat('pianist',-6.49,P,-41.844,0,.49,{role:'musician',prop:'piano'}),
    at('bassist',-6.85,P,-38.4,2.22,{role:'musician',prop:'bass'}),
    at('trumpeter',-4.58,P,-40.94,2.06,{role:'musician',prop:'trumpet'}),
    at('violinist',-3.97,P,-39.48,2.55,{role:'musician',prop:'violin',female:true}),
    // The two front pairs travel to the same beat. Their offset prevents
    // contact when both cross the narrow end of the parquet.
    ...waltz('waltz-1',1.62,-52.56,.73,.88),
    ...waltz('waltz-2',-.29,-51.14,1.17,.88,{senior:true}),
    ...waltz('waltz-3',1.81,-43.11,5.12,.93)
  ],
  pool:[
    lounger('lido-sun',-5.7,L,49.2,{female:true}),
    at('lido-mother',-7.28,L,43.62,.61,{female:true,action:'talk',pair:'family'}),
    at('lido-child',-7.04,L,44.57,2.31,{child:true,pair:'family'}),
    at('lido-photo',10.56,L,60.19,1.36,{prop:'camera',pair:'lido-rail'}),
    at('lido-friend',10.46,L,61.12,2.8,{female:true,action:'talk',pair:'lido-rail'}),
    walk('lido-service',7.69,L,46.55,58.42,.86,6.8,{role:'steward'})
  ],
  cabinpool:[
    lounger('portofino-sun',5.4,B,85.2,{senior:true}),
    at('portofino-rail',-9.63,B,87.75,-1.19,{female:true,pair:'portofino'}),
    at('portofino-rail-friend',-9.57,B,88.75,-2.77,{action:'talk',pair:'portofino'})
  ],
  touristpool:[
    lounger('stern-sun',-4.3,P,106,{female:true}),
    at('stern-watcher',-6.54,P,101.62,-1.02,{senior:true,prop:'binoculars'})
  ],
  firstbar:[
    at('barman',6.85,P,11.06,.04,{role:'bartender'}),
    seat('aperitif',-7.85,P,14.1,2.29,.885,{pair:'aperitifs',female:true,prop:'glass'}),
    seat('aperitif-friend',-6.9,P,14.1,-2.16,.885,{pair:'aperitifs'})
  ],
  cabinbar:[at('cabin-barman',-7.2,P,69.93,.19,{role:'bartender'})],
  boats:[walk('rounds',11.42,B,-40,-18.66,.93,27,{role:'officer'})],
  cabins:[at('cabin-steward',-1.28,4.4,-57.78,.61,{role:'steward',prop:'towel'})],
  stars:[
    at('stargazer',8.02,26,19.27,1.1,{pair:'stars'}),
    at('stargazer-friend',7.89,26,20.29,1.55,{pair:'stars',female:true})
  ]
};

// Evaluate from elapsed time so partners stay together across frame skips,
// changes in crowd density and time spent away from the room.
export function positionAt(person,seconds){
  let {x,y,z,yaw}=person, walking=false, speed=0;
  if(person.action==='walk'){
    const distance=person.endZ-z, ramp=.52, turn=1.9;
    const travel=distance/person.speed+ramp, leg=travel+turn;
    const cycle=(seconds+person.offset)%(2*leg), reverse=cycle>=leg;
    const t=cycle%leg, a=Math.min(t,travel-t);
    // Integrate linear acceleration at the ends, stopping before each turn.
    speed=person.speed*Math.max(0,Math.min(1,a/ramp));
    const edge=.5*speed*Math.max(0,a);
    const along=t<ramp?edge:t>travel-ramp?distance-edge:(t-ramp/2)*person.speed;
    z+=reverse?distance-along:along;
    const u=Math.min(1,Math.max(0,(t-travel-.25)/(turn-.5)));
    yaw=(+reverse+u*u*(3-2*u))*PI;
    walking=speed>.01;
  }else if(person.action==='waltz'){
    const beat=seconds*person.rate;
    const path=person.phase+beat*.42;
    yaw+=beat+.11*Math.sin(beat*2);
    x+=.91*Math.sin(path)-.31*Math.sin(yaw);
    z+=1.44*Math.cos(path)-.31*Math.cos(yaw);
  }
  return {x,y,z,yaw,walking,speed};
}

// Programme arrivals are ordinary walkable positions. Keep the normal 1.68 m
// eye height and use the camera's YXZ convention (forward along local -Z).
function vista(x,y,z,lookX,lookZ,pitch){
  return {x,y,z,yaw:Math.atan2(x-lookX,z-lookZ),pitch};
}
export const vistas={
  7: vista(11.12,P,-5.72,11.39,-11.1,-.146),
  10:vista(-4.29,L,42.19,-7.10,44.13,-.18),
  13:vista(-7.71,F,-4.65,-4.95,-6.97,-.166),
  15:vista(-4.72,L,51.71,-5.67,49.16,-.287),
  17:vista(-5.23,P,11.03,-7.38,14.1,-.122),
  20:vista(.06,F,-7.03,1.87,-13.66,-.134),
  22:vista(1.85,P,-56.11,.46,-49.17,-.097),
  0: vista(4.33,26,18.12,7.96,19.83,-.018)
};
