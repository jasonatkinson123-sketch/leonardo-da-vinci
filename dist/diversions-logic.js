// Pure rules. In-progress rounds are saved as the initial deal and the player's
// moves so the opposing ship, scores and animation can always be reconstructed.
export function mix(values) {
  const a=values.slice();
  for(let end=a.length-1; end>0; --end) {
    const i=Math.floor(Math.random()*(end+1));
    [a[end],a[i]]=[a[i],a[end]];
  }
  return a;
}
export const series=n=>Array.from({length:n},(_,i)=>i);
export const index=(n,size)=>Number.isInteger(n)&&n>=0&&n<size;
export const permutation=(values,size)=>Array.isArray(values)&&values.length===size&&new Set(values).size===size&&values.every(v=>index(v,size));

// Five occupied spaces per row, at least one in each column. Ticket columns
// cover 1–9, 10–19 ... 80–90. Numbers ascend from top to bottom.
export function ticket() {
  const grid=[[],[],[]];
  const slots=mix(series(9));
  grid.forEach((row,i)=>{
    const forced=slots.slice(3*i,3*i+3);
    row.push(...forced,...mix(slots.filter(x=>!forced.includes(x))).slice(0,2));
    row.sort((a,b)=>a-b);
  });
  // Keep the column masks separate. A number drawn for an earlier column
  // could itself look like a column index.
  const filled=grid.map(()=>[]);
  for(let col=0;col<9;col++) {
    const rows=grid.map((row,i)=>row.includes(col)?i:-1).filter(i=>i!==-1);
    const start=col===0?1:10*col;
    const numbers=mix(series(col===0?9:col===8?11:10)).slice(0,rows.length).sort((a,b)=>a-b);
    rows.forEach((r,i)=>filled[r].push(start+numbers[i]));
  }
  return filled;
}

export const suit=card=>Math.floor(card/10);
export const rank=card=>card%10+1;
const prime=[0,16,12,13,14,15,18,21,10,10,10];
export function dealScopa() {
  let deck;
  do { deck=mix(series(40)); }
  while(deck.slice(0,4).filter(c=>rank(c)===10).length>=3);
  return deck;
}
// In Scopa a single equal card takes precedence over every sum. When there
// are multiple ways to capture, give the player every legal choice.
export function captures(table,card) {
  const r=rank(card);
  const same=table.filter(c=>rank(c)===r).map(c=>[c]);
  if(same.length)return same;
  const options=[];
  function collect(start,left,cards) {
    if(left===0) {options.push(cards);return;}
    for(let i=start;i<table.length;i++) {
      const c=table[i];
      if(rank(c)<=left)collect(i+1,left-rank(c),[...cards,c]);
    }
  }
  collect(0,r,[]);
  return options.length?options:[[]];
}
function dealHand(s) {
  s.hands=[s.deck.splice(0,3),s.deck.splice(0,3)];
}
export function startScopa(deck) {
  const s={deck:deck.slice(),piles:[[],[]],sweeps:[0,0],last:null,log:[]};
  s.table=s.deck.splice(0,4);
  dealHand(s);
  return s;
}
export function moves(s,player) {
  const options=[];
  for(const card of s.hands[player]) {
    for(const take of captures(s.table,card)) {
      const sweep=take.length>0&&take.length===s.table.length;
      const weight=c=>Number(c===6)*140+Number(suit(c)===0)*7+prime[rank(c)]-10;
      const value=take.length? (sweep?100:0)+[...take,card].reduce((a,c)=>a+4+weight(c),0) : -weight(card);
      options.push({card,take,value});
    }
  }
  return options;
}
export const bestMove=options=>options.reduce((best,m)=>m.value>best.value?m:best);
function playCard(s,player,move) {
  const {card,take}=move;
  const hand=s.hands[player];
  hand.splice(hand.indexOf(card),1);
  const final=!s.deck.length&&!s.hands[0].length&&!s.hands[1].length;
  if(take.length) {
    s.table=s.table.filter(c=>!take.includes(c));
    s.last=player;
    s.piles[player].push(card,...take);
  } else s.table.push(card);
  const sweep=!s.table.length&&!final;
  if(sweep)s.sweeps[player]++;
  s.log.push({card,take,sweep});
  if(final) {
    s.piles[s.last].push(...s.table);
    s.leftovers=s.table.length;
    s.table=[];
  }
}
export function roundScopa(s,move) {
  s.log=[];
  playCard(s,0,move);
  playCard(s,1,bestMove(moves(s,1)));
  if(!s.hands[0].length&&s.deck.length)dealHand(s);
}
export function scoreScopa(s) {
  const raw=s.piles.map((pile,p)=>{
    const best=[0,0,0,0];
    for(const card of pile)best[suit(card)]=Math.max(best[suit(card)],prime[rank(card)]);
    const primiera=best.includes(0)?0:best.reduce((a,b)=>a+b);
    return [pile.length,pile.filter(c=>suit(c)===0).length,Number(pile.includes(6)),primiera,s.sweeps[p]];
  });
  const points=raw.map((line,p)=>line.map((value,i)=>i===4?value:Number(value>raw[1-p][i])));
  return {raw,points,total:points.map(line=>line.reduce((a,b)=>a+b))};
}

// A four-disc practice end, viewed from the player's side. Positions are in
// painted board units. Discs touching a line do not earn that area's score.
const R=10, center=180, apex=16, base=253, half=143, speedLoss=.052;
const rise=(base-apex)/half;
const distanceToEdge=(x,y)=>(y-apex-Math.abs(x-center)*rise)/Math.hypot(1,rise);
export function discPoints({x,y}) {
  if(y>base+R+1&&y<297-R-1&&Math.abs(x-center)<half-R-1)return -10;
  if(distanceToEdge(x,y)<=R+1)return 0;
  if(y<117-R-1)return 10;
  if(Math.abs(x-center)<=R+1)return 0;
  if(y>117+R+1&&y<185-R-1)return 8;
  if(y>185+R+1&&y<base-R-1)return 7;
  return 0;
}
export const launch={x:center,y:334};
export const target=(lane,power)=>({x:center+lane*46,y:[276,219,151,87,27][power]});
// Equal masses exchange normal velocity on contact. Constant deceleration
// on the deck gives a predictable, reproducible range on a clear path.
export function slide(discs,lane,power) {
  const goal=target(lane,power);
  const dx=goal.x-launch.x,dy=goal.y-launch.y;
  const distance=Math.hypot(dx,dy), speed=Math.sqrt(2*distance*speedLoss);
  const bodies=discs.map(({x,y})=>({x,y,vx:0,vy:0}));
  bodies.push({...launch,vx:speed*dx/distance,vy:speed*dy/distance});
  const frames=[];
  const snapshot=()=>frames.push(bodies.map(({x,y})=>({x,y})));
  snapshot();
  for(let n=0;n<360;n++) {
    for(const b of bodies) {
      const v=Math.hypot(b.vx,b.vy);
      if(!v)continue;
      const next=Math.max(0,v-speedLoss);
      const step=(v+next)/(2*v)*Math.min(1,v/speedLoss);
      b.x+=b.vx*step;
      b.y+=b.vy*step;
      b.vx*=next/v;
      b.vy*=next/v;
    }
    for(let i=0;i<bodies.length;i++)for(let j=0;j<i;j++) {
      const a=bodies[i],b=bodies[j];
      const dist=Math.hypot(a.x-b.x,a.y-b.y);
      if(dist>=R*2||dist===0)continue;
      const nx=(a.x-b.x)/dist,ny=(a.y-b.y)/dist;
      const overlap=(R*2-dist)/2;
      a.x+=overlap*nx;a.y+=overlap*ny;
      b.x-=overlap*nx;b.y-=overlap*ny;
      const approach=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
      if(approach>0) {
        const impulse=approach*.96;
        a.vx+=impulse*nx;a.vy+=impulse*ny;
        b.vx-=impulse*nx;b.vy-=impulse*ny;
      }
    }
    snapshot();
    if(!bodies.some(b=>b.vx||b.vy))break;
  }
  return frames;
}

