import {
  mix,series,index,permutation,ticket,rank,suit,dealScopa,startScopa,moves,
  bestMove,roundScopa,scoreScopa,slide,target,launch,discPoints
} from './diversions-logic.js';

const games={tombola,scopa,shuffle,crossword,ricordi,cinema};
const prefix='leonardo-da-vinci.diversions.v1.';
const memory=new Map();
function save(id,value) {
  const json=JSON.stringify(value);
  memory.set(id,json);
  try{localStorage.setItem(prefix+id,json);}catch{}
}
function load(id) {
  try{return JSON.parse(memory.get(id)??localStorage.getItem(prefix+id))||{};}
  catch{return {};}
}
export function resetDiversions() {
  for(const id of Object.keys(games)) {
    memory.delete(id);
    try{localStorage.removeItem(prefix+id);}catch{}
  }
}

function el(tag,cls='',text) {
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!==undefined)node.textContent=text;
  return node;
}
function group(cls,...children) {
  const div=el('div',cls);
  div.append(...children);
  return div;
}
const copy=text=>el('p','dv-copy',text);
const title=text=>el('h3','dv-title',text);
const line=text=>el('div','dv-line',text);
const label=(node,text)=>{node.setAttribute('aria-label',text);return node;};
const press=(node,value)=>{node.setAttribute('aria-pressed',String(value));return node;};
function button(text,handler,cls='',key='') {
  const b=el('button','dv-btn '+cls,text);
  b.type='button';
  b.addEventListener('click',event=>{
    // A tap on Safari can otherwise leave focus behind a replaced control.
    if(b.isConnected&&document.activeElement!==b)b.focus({preventScroll:true});
    handler(event);
  });
  if(key)b.dataset.dvKey=key;
  return b;
}
function graphic(markup,cls='') {
  const part=el('span',cls);
  part.setAttribute('aria-hidden','true');
  part.innerHTML=markup;
  return part;
}
function info(name,...children) {
  const d=el('details','dv-info');
  d.append(el('summary','',name),...children);
  return d;
}

// Each activity owns just its supplied container. Keep a persistent live
// region for results and restore keyboard focus after replacing controls.
export function mountDiversion(root,id,api) {
  if(!Object.hasOwn(games,id))throw new Error('Unknown diversion');
  const t=(en,it)=>api.it?it:en;
  const live=el('div','dv-live');
  live.setAttribute('role','status');
  live.setAttribute('aria-atomic','true');
  const body=group('dv-body');
  const panel=group('dv dv-'+id,live,body);
  panel.lang=t('en','it');
  root.replaceChildren(panel);
  let active=true;
  // A spontaneous game in the lounge never checks off a crossing stop.
  const slot=api.free?'walk.'+id:id;
  let record=load(slot);
  let cleanup;
  const ctx={
    body,panel,t,
    get previous(){return record.data;},
    get active(){return active&&panel.parentNode===root;},
    sound:kind=>api.sound?.(kind),
    save(data) {record={data,done:record.done===true};save(slot,record);},
    show(content,message='',fallback='') {
      if(!ctx.active)return;
      const old=document.activeElement;
      const inside=body.contains(old);
      const key=inside&&old.dataset.dvKey;
      const expanded=[...body.querySelectorAll('details[open]')].map(d=>d.firstChild.textContent);
      body.replaceChildren(content);
      for(const d of body.querySelectorAll('details'))if(expanded.includes(d.firstChild.textContent))d.open=true;
      live.textContent=message;
      if(inside) {
        const keys=[...body.querySelectorAll('[data-dv-key]')];
        const preferred=k=>k&&keys.find(el=>el.dataset.dvKey===k);
        const next=preferred(key)||preferred(fallback)||body.querySelector('button');
        if(next) {
          next.focus({preventScroll:true});
          const r=next.getBoundingClientRect();
          const edge=root.closest('section')?.getBoundingClientRect();
          const heading=root.previousElementSibling?.getBoundingClientRect();
          const top=Math.max(edge?.top??0,heading?.bottom??0);
          if(r.bottom>(edge?.bottom??window.innerHeight)||r.top<top)next.scrollIntoView?.({block:'nearest'});
        }
      }
    },
    result(en,it,again,againText=t('Play again','Ricomincia')) {
      if(!record.done) {
        record.done=true;
        save(slot,record);
        api.note?.(en,it);
        if(id!=='cinema')ctx.sound('bell');
      }
      const next=button(api.free?t('Return to the ship','Torna alla nave'):t('Continue','Continua'),()=>api.finish(),'dv-primary','continue');
      const replay=button(againText,()=>{
        record={};
        again();
      },'','replay');
      return group('dv-result',copy(t(en,it)),group('dv-row',next,replay));
    }
  };
  cleanup=games[id](ctx);
  return ()=>{active=false;cleanup?.();};
}

function tombola({t,previous,show,save,sound,result}) {
  const valid=data=>permutation(data?.deck,90)&&index(data.count,91)
    &&Array.isArray(data.rows)&&data.rows.length===3
    &&data.rows.every(row=>Array.isArray(row)&&row.length===5
      &&row.every(n=>Number.isInteger(n)&&index(n-1,90))
      &&new Set(row.map(n=>Math.min(8,Math.floor(n/10)))).size===5)
    &&new Set(data.rows.flat()).size===15&&typeof data.pending==='boolean'
    &&(!data.pending||data.rows.flat().includes(data.deck[data.count-1]+1));
  function fresh() {return {deck:mix(series(90)),rows:ticket(),count:0,pending:false};}
  let s=valid(previous)?previous:fresh();
  const names=['','', 'Ambo','Terno','Quaterna','Cinquina'];
  const all=()=>s.rows.flat();
  const current=()=>s.deck[s.count-1]+1;
  const called=()=>s.deck.slice(0,s.count).map(n=>n+1);
  const marked=()=>called().filter(n=>all().includes(n)&&!(s.pending&&n===current()));
  function draw(quick) {
    if(s.pending||s.count===90)return;
    const before=s.count;
    do{s.count++;s.pending=all().includes(current());}
    while(quick&&!s.pending&&s.count<90);
    sound('cup');
    render(s.count-before-1);
  }
  function mark(n) {
    if(!s.pending||current()!==n)return;
    s.pending=false;
    sound('stamp');
    render();
  }
  function render(skipped=0) {
    save(s);
    const hits=marked(),num=current();
    const tip=!s.count?t('Draw a ball to begin. Cover all 15 numbers for Tombola.','Estrai il primo numero. Copri tutti e 15 i numeri per fare tombola.')
      :s.pending?t('Cover '+num+' on your ticket.','Copri il '+num+' sulla cartella.')
      :!hits.includes(num)?t('No match this time. Draw again.','Non c’è sulla cartella. Estrai ancora.')
      :(()=>{
        const count=s.rows.find(r=>r.includes(num)).filter(n=>hits.includes(n)).length;
        return hits.length===15?t('Tombola! A full ticket.','Tombola! Cartella piena.'):
          count<2?t('Marked '+num+'.','Hai coperto il '+num+'.'):
          names[count]+t('! '+count+' in one row.','! '+count+' sulla stessa riga.');
      })();
    const head=group('dv-call',el('div','dv-ball',s.count?num:'✦'),
      group('dv-call-text',line(t('Draw ','Estrazione ')+s.count+' / 90'),title(tip)));
    if(skipped)head.append(copy(t('Other numbers passed by','Numeri saltati')+' · '+skipped));
    const panel=group('dv-stack',head);
    const grid=group('dv-ticket');
    for(const row of s.rows) {
      for(let col=0;col<9;col++) {
        const n=row.find(n=>Math.min(8,Math.floor(n/10))===col);
        if(!n) {grid.append(el('span','dv-blank'));continue;}
        if(n===num&&s.pending) {
          grid.append(label(button(n,()=>mark(n),'dv-space dv-hit','hit'),t('Cover ','Copri il ')+n));
        } else {
          const space=el('span','dv-space'+(hits.includes(n)?' dv-covered':''),n);
          if(hits.includes(n))space.append(el('span','dv-live',t(' covered',' coperto')));
          grid.append(space);
        }
      }
    }
    const counts=s.rows.map(row=>row.filter(n=>hits.includes(n)).length);
    const record=group('dv-row dv-rows',...counts.map((n,i)=>el('span','',t('Row ','Riga ')+(i+1)+' · '+(names[n]||n))));
    const ticket=group('dv-paper dv-sheet',line(t('My ticket','La mia cartella')+'   ·   '+hits.length+' / 15'),grid,record);
    panel.append(ticket);
    if(hits.length===15)panel.append(result('I covered every number. Tombola!','Ho coperto tutti i numeri. Tombola!',()=>{s=fresh();render();}));
    else if(s.pending)panel.append(button(t('Cover ','Copri il ')+num,()=>mark(num),'dv-primary','mark'));
    else panel.append(group('dv-row',
      button(t('Draw a ball','Estrai un numero'),()=>draw(false),'dv-primary','draw'),
      button(t('Draw to next match','Fino al prossimo sulla cartella'),()=>draw(true),'','quick')));
    panel.append(info(t('How to play','Come si gioca'),copy(t(
      'Draw one ball at a time, or skip ahead to the next number on your ticket. Tap the gold square or the Cover button. Each row celebrates two, three, four or five matches. A full ticket wins.',
      'Estrai un numero alla volta oppure vai al prossimo numero sulla cartella. Tocca la casella dorata o il tasto Copri. Su ogni riga puoi fare ambo, terno, quaterna e cinquina. Con la cartella piena fai tombola.'))));
    if(s.count)panel.append(info(t('Balls drawn','Numeri estratti')+' · '+s.count,copy(called().reverse().join(' · '))));
    show(panel,(s.count?num+'. ':'')+tip+' '+hits.length+' / 15',s.pending?'mark':'draw');
  }
  render();
}

const suitArt=[
  '<circle cx="20" cy="20" r="18" fill="#edb946" stroke="#865122" stroke-width="2"/><circle cx="20" cy="20" r="14" stroke="#865122" stroke-width="2" stroke-dasharray="1.5 3" fill="none"/><path d="m20 8 3 8 8-3-4 7 4 7-8-3-3 8-3-8-8 3 4-7-4-7 8 3Z" fill="#913923"/><circle cx="20" cy="20" r="4" fill="#ffe3a1"/>',
  '<path d="M17 17C-6 15 4 3 11 10M23 17C46 15 36 3 29 10" fill="none" stroke="#a67328" stroke-width="3"/><path d="M8 6H32Q30 19 22 22V31L31 35H9L18 31V22Q10 19 8 6Z" fill="#ae422e" stroke="#6e3320" stroke-width="1.5"/><path d="M10 10H30M13 16H27M16 27H24" stroke="#f5bc46" stroke-width="3"/>',
  '<path d="M7 29 30 4 38 2 35 10 12 32Z" fill="#8bc4c9" stroke="#174658" stroke-width="2"/><path d="m12 28 22-22" stroke="#174658" stroke-width="2"/><path d="m11 29-6 6" stroke="#863725" stroke-width="6"/><path d="m4 22 14 14" stroke="#b47c21" stroke-width="5"/><circle cx="5" cy="35" r="3" fill="#e6b64b"/>',
  '<path d="m9 3 22 28-6 5L2 9Z" fill="#217264" stroke="#193e32" stroke-width="2"/><path d="m13 13 13-9 5-1-1 6-12 11M25 25l-9 8-7 2 2-6 10-8" fill="#41794b" stroke="#193e32" stroke-width="2"/><path d="M8 16 17 9M20 31l9-7" stroke="#dfb348" stroke-width="4"/><circle cx="31" cy="34" r="5" fill="#ac4433"/>'
];

function scopa({t,previous,show,save,sound,result}) {
  const suits=t(['coins','cups','swords','clubs'],['denari','coppe','spade','bastoni']);
  const name=c=>rank(c)+t(' of ',' di ')+suits[suit(c)];
  const pile=cards=>cards.map(name).join(' + ');
  let data,state,selected=null,hinted=false;
  function begin(saved) {
    if(!permutation(saved?.deck,40)||!Array.isArray(saved.play)||saved.play.length>18)
      saved={deck:dealScopa(),play:[]};
    data={deck:saved.deck,play:[]};
    state=startScopa(saved.deck);
    for(const moveIndex of saved.play) {
      const legal=moves(state,0);
      if(!index(moveIndex,legal.length))break;
      roundScopa(state,legal[moveIndex]);
      data.play.push(moveIndex);
    }
    selected=null;
    hinted=false;
    render();
  }
  function play(move,i) {
    roundScopa(state,move);
    data.play.push(i);
    sound(state.log[0].sweep?'bell':'paper');
    selected=null;
    hinted=false;
    render();
  }
  function cardFace(c,hand=false,lit=false) {
    const card=hand?button('',()=>{
      selected=selected===c?null:c;
      hinted=false;
      sound('paper');
      render();
    },'dv-card','hand-'+c):el('span','dv-card');
    if(hand){press(card,selected===c);label(card,name(c));}
    if(lit)card.classList.add('dv-lit');
    const image=graphic('<svg viewBox="0 0 40 40">'+suitArt[suit(c)]+'</svg>','dv-suit');
    card.append(group('dv-front',el('b','',rank(c)),image),el('span','dv-suit-name',suits[suit(c)]));
    return card;
  }
  const player=t(['You','Ship'],['Tu','Nave']);
  function logText(m,i) {
    const described=m.take.length?name(m.card)+' → '+pile(m.take):name(m.card)+t(' left on table',' sul tavolo');
    return player[i]+' · '+described+(m.sweep?' · Scopa!':'');
  }
  function scores() {
    const {raw,points,total}=scoreScopa(state);
    const headings=t(['Cards','Coins','Settebello','Primiera','Sweeps','Points'],['Carte','Denari','Settebello','Primiera','Scope','Punti']);
    const table=el('table','dv-score');
    const head=el('tr');
    head.append(el('th','',t('Hand','Mano')),...player.map(p=>el('th','',p)));
    table.append(head);
    headings.forEach((name,i)=>{
      const row=el('tr');
      row.append(el('th','',name));
      for(let p=0;p<2;p++) {
        const cell=el('td','',i===5?total[p]:raw[p][i]);
        if(points[p][i])cell.append(el('strong','dv-award',' +'+points[p][i]));
        row.append(cell);
      }
      table.append(row);
    });
    const box=group('dv-paper',title(total[0]===total[1]?t('A draw','Parità'):total[0]>total[1]?t('You win!','Hai vinto!'):t('The ship wins','Vince la nave')),table);
    if(state.leftovers)box.append(copy((state.last?t('Remaining cards to the ship','Carte rimaste alla nave'):t('Remaining cards to you','Carte rimaste a te'))+' · '+state.leftovers));
    const pair=total.join(' – ');
    return [box,result('My hand of Scopa ended '+pair+'.','La mia mano di scopa è finita '+pair+'.',()=>begin())];
  }
  function render() {
    save(data);
    const count=data.play.length;
    const panel=group('dv-stack');
    const log=state.log.map(logText);
    const legal=moves(state,0);
    let cue='';
    if(!legal.length)panel.append(...scores());
    else {
      const options=legal.filter(m=>m.card===selected);
      const suggestion=hinted&&bestMove(legal);
      const focus=options.length?options[0]:null;
      const lit=suggestion||focus;
      const board=group('dv-cards',...state.table.map(c=>cardFace(c,false,lit&&lit.take.includes(c))));
      const hand=group('dv-cards',...state.hands[0].map(c=>cardFace(c,true)));
      if(!state.table.length)board.append(copy(t('An empty table. Lead with any card.','Tavolo vuoto. Gioca la carta che vuoi.')));
      cue=!focus?t('Pick one of your cards to see its move.','Scegli una delle tue carte per vedere la mossa.')
        :!focus.take.length?t('No capture. This card stays on the table.','Nessuna presa. La carta resta sul tavolo.')
        :options.length>1?t('Choose one capture.','Scegli una presa.')
        :focus.take.length===state.table.length?t('Clear the table for a scopa!','Sgombera il tavolo e fai scopa!')
        :focus.take.length===1?t('Take the highlighted card.','Prendi la carta evidenziata.'):
          t('Take the highlighted cards.','Prendi le carte evidenziate.');
      const desk=group('dv-felt',line(t('Table','Tavolo')+'  ·  '+t('Turn ','Turno ')+(count+1)+' / 18'),board,
        line(t('Your hand','Le tue carte')),hand);
      panel.append(desk,copy(cue));
      if(options.length) {
        for(const m of options) {
          const choice=m.take.length?t('Take ','Prendi ')+pile(m.take):t('Leave ','Lascia ')+name(m.card);
          const recommended=suggestion===m?t('Suggested · ','Consiglio · '):'';
          panel.append(button(recommended+choice,()=>play(m,legal.indexOf(m)),m===lit?'dv-primary':'','play-'+legal.indexOf(m)));
        }
      }
      if(!hinted)panel.append(button(t('Suggest a card','Suggerisci una carta'),()=>{
        selected=bestMove(legal).card;
        hinted=true;
        render();
      },'','suggest'));
      panel.append(group('dv-row',...player.map((who,p)=>group('dv-record',line(who),
        copy(t('Cards ','Carte ')+state.piles[p].length+' · '+t('Sweeps ','Scope ')+state.sweeps[p])))));
    }
    if(log.length)panel.append(group('dv-log',...log.map(copy)));
    panel.append(info(t('How to play and score','Gioco e punteggio'),
      copy(t('One 40-card hand against the ship. Play a card to take its equal. If there is no equal, take cards that add up to it. If neither is possible, leave your card. The ship plays after you.','Una mano di 40 carte contro la nave. Gioca una carta per prenderne una di pari valore. Se non c’è, prendi quelle che sommate danno quel valore. Altrimenti lascia la tua carta. Poi gioca la nave.')),
      copy(t('A sweep earns one point, except on the very last play. The last capturer takes the remaining cards. Most cards, most coins, the seven of coins and the best primiera are each worth a point. Ties earn no point.','Ogni scopa vale un punto, tranne all’ultima giocata. Le carte rimaste vanno a chi ha fatto l’ultima presa. Un punto ciascuno per più carte, più denari, settebello e primiera. A parità non si assegna il punto.')),
      copy(t('The primiera uses your best card in each of the four suits. Sevens count 21, sixes 18, aces 16, fives 15, fours 14, threes 13, twos 12. The court cards (8, 9, 10) each count 10.','Per la primiera conta la carta migliore di ognuno dei quattro semi. Il 7 vale 21, il 6 vale 18, l’asso 16, il 5 vale 15, il 4 vale 14, il 3 vale 13, il 2 vale 12. Le figure (8, 9, 10) valgono 10 ciascuna.'))
    ));
    show(panel,(selected===null?log.join('. '):name(selected))+' '+cue,legal.length?'hand-'+state.hands[0][0]:'continue');
  }
  begin(previous);
}


function shuffle(ctx) {
  const {t,previous,show,save,sound,result}=ctx;
  const lanes=t(['Far left','Left','Centre','Right','Far right'],['Tutta a sinistra','Sinistra','Centro','Destra','Tutta a destra']);
  const power=t(['Very soft','Soft','Medium','Firm','Very firm'],['Leggerissima','Leggera','Media','Forte','Fortissima']);
  const validLane=v=>Number.isInteger(v)&&index(v+2,5);
  let lane=validLane(previous?.lane)?previous.lane:0;
  let force=index(previous?.force,5)?previous.force:3;
  let best=Number.isInteger(previous?.best)&&index(previous.best+40,81)?previous.best:null;
  let shots=[],discs=[],frame=null;
  if(Array.isArray(previous?.shots)) {
    for(const shot of previous.shots.slice(0,4)) {
      if(!Array.isArray(shot)||!validLane(shot[0])||!index(shot[1],5))break;
      shots.push(shot);
      discs=slide(discs,...shot).at(-1);
    }
  }
  const store=()=>save({lane,force,best,shots});
  const points=()=>discs.reduce((sum,disc)=>sum+discPoints(disc),0);
  const transform=d=>'translate('+d.x+' '+d.y+')';
  const disc=(d,i)=>`<g class="dv-disc" transform="${transform(d)}">
    <circle cy="2" r="11" fill="#08151e" opacity=".35"/>
    <circle r="10" fill="#ffe7a8" stroke="#421c1b" stroke-width="1.5"/>
    <circle r="8.5" fill="#a83924"/>
    <text text-anchor="middle" font-size="14" y="5" fill="white" font-weight="700">${i+1}</text>
  </g>`;
  function court(pos) {
    const preview=pos?`<path d="M${launch.x} ${launch.y}L${pos.x} ${pos.y}" stroke="#ffe0a5" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 7" fill="none"/>
      <circle cx="${pos.x}" cy="${pos.y}" r="10" fill="#ffd86f" fill-opacity=".5" stroke="#fff6cf" stroke-width="2"/>`:'';
    return graphic(`<svg viewBox="0 0 360 354" xmlns="http://www.w3.org/2000/svg">
      <g fill="#05272c" opacity=".2"><path d="M0 0h360v16H0ZM0 338h360v16H0Z"/></g>
      <g stroke="#fffde5" stroke-width="2" stroke-linejoin="round">
        <path d="M37 253H323V297H37Z" fill="#7c382a"/>
        <path d="M180 16L323 253H37Z" fill="#1b5755"/>
        <path d="M119.1 117H240.9M78 185H282M180 117V253" fill="none"/>
        <path d="M19 24V295M341 24V295M37 313H323" opacity=".53"/>
      </g>
      <g font-family="Georgia,serif" font-size="26" text-anchor="middle" fill="#ffffe4">
        <text x="180" y="83">10</text>
        <text x="141" y="159">8</text><text x="219" y="159">8</text>
        <text x="121" y="227">7</text><text x="239" y="227">7</text>
        <text x="180" y="284">−10</text>
      </g>
      <g class="dv-path">${preview}</g>
      ${discs.map(disc).join('') + (pos?disc(launch,shots.length):'')}
    </svg>`,'dv-court');
  }
  function shoot(board) {
    if(frame!==null||shots.length>=4)return;
    const frames=slide(discs,lane,force);
    const nodes=board.querySelectorAll('.dv-disc');
    shots.push([lane,force]);
    discs=frames.at(-1);
    if(shots.length===4&&(best===null||points()>best))best=points();
    store();
    sound('key');
    if(!globalThis.requestAnimationFrame||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      render();return;
    }
    board.querySelector('.dv-path').setAttribute('visibility','hidden');
    let start;
    const update=time=>{
      if(!ctx.active||!ctx.panel.isConnected)return;
      start??=time;
      const i=Math.min(frames.length-1,Math.floor((time-start)/8));
      nodes.forEach((node,j)=>node.setAttribute('transform',transform(frames[i][j])));
      if(i<frames.length-1)frame=requestAnimationFrame(update);
      else {frame=null;render();}
    };
    frame=requestAnimationFrame(update);
  }
  function controls(labelText,values,labels,chosen,select,key) {
    const strip=group('dv-strip');
    values.forEach((value,i)=>{
      const opt=button(value,()=>{
        if(frame===null) {select(i);render();}
      },'',key+i);
      strip.append(press(label(opt,labels[i]),chosen===i));
    });
    return group('dv-control',line(labelText+' · '+labels[chosen]),strip);
  }
  function render() {
    store();
    const remaining=4-shots.length;
    const pos=remaining?target(lane,force):null;
    const board=court(pos);
    const headline=t('Score ','Punti ')+points()+'  ·  '+(remaining?t('Disc ','Disco ')+(shots.length+1)+' / 4':t('Best ','Record ')+best);
    const card=group('dv-stack',line(headline),board);
    let spoken=headline;
    if(remaining) {
      const aim=controls(t('Aim','Mira'),['⇐','←','●','→','⇒'],lanes,lane+2,i=>lane=i-2,'lane');
      const strength=controls(t('Strength','Forza'),[1,2,3,4,5],power,force,i=>force=i,'strength');
      const expected=t('If the path is clear','Se la pista è libera')+' · '+discPoints(pos);
      card.append(group('dv-aim',aim,strength),button(t('Slide disc','Lancia il disco')+' '+(shots.length+1),()=>shoot(board),'dv-primary','slide'),line(expected));
      spoken+=' · '+lanes[lane+2]+' · '+power[force]+' · '+expected;
    } else {
      const n=points();
      card.append(result('My four discs scored '+n+' on deck.','Sul ponte ho fatto '+n+' punti con quattro dischi.',()=>{
        discs=[];shots=[];lane=0;force=3;render();
      }));
    }
    if(discs.length) {
      const values=discs.map((disc,i)=>t('Disc ','Disco ')+(i+1)+' · '+discPoints(disc));
      card.append(group('dv-row dv-breakdown',...values.map(v=>el('span','',v))));
      spoken+='. '+values.join('. ');
    }
    card.append(info(t('Four discs on deck','Quattro dischi sul ponte'),copy(t(
      'Choose a direction and strength, then slide. Aim for the gold circle. Discs can knock one another out. A disc touching a line scores zero. Avoid the red strip. Only the final positions count.',
      'Scegli la direzione e la forza, poi lancia. Mira al cerchio dorato. Un disco può spostarne un altro. Se tocca una linea, vale zero. Evita la fascia rossa. Contano solo le posizioni finali.'))));
    show(card,spoken,remaining?'slide':'continue');
  }
  render();
  return ()=>{if(frame!==null)cancelAnimationFrame(frame);};
}


// Two across, three down. Shared square numbers keep the printed clues and
// the spoken prompts in sync, including words completed at a crossing.
function crossword({body,t,previous,show,save,sound,result}) {
  const puzzles=[
    [t('At sea','In mare'),
      ['PORTO',t('A harbour where ships tie up.','Vi attraccano le navi.')],
      ['AMORE',t('Love, in Italian.','Lo si dichiara con un «ti amo».')],
      ['PRUA',t('The bow, at the front of a ship.','La parte anteriore della nave.')],
      ['REMO',t('A single oar to row a boat.','Lo impugna chi voga.')],
      ['ONDE',t('Waves that rock the boat.','Fanno dondolare la barca.')]],
    [t('At the table','A tavola'),
      ['PASTA',t('Spaghetti and tagliatelle are both kinds of this.','Ne sono esempi spaghetti e tagliatelle.')],
      ['ANETO',t('Dill, a feathery herb served with fish.','Erba aromatica dalle foglie sottili, usata con il salmone.')],
      ['PERA',t('Fruit traditionally paired with cheese. A pear.','Frutto che si sposa con il formaggio, al singolare.')],
      ['SALE',t('A pinch of it makes the soup less bland.','Ne basta un pizzico nella minestra insipida.')],
      ['ARCO',t('A curved opening, like those in Bologna’s porticoes.','La curva che unisce due colonne del portico.')]],
    [t('A country walk','In campagna'),
      ['MONTE',t('Higher than a hill.','È più alto di una collina.')],
      ['AMICA',t('A friend you might call “cara”.','Una compagna a cui confidi un segreto.')],
      ['MELA',t('Fruit you might bake in an apple pie.','Può essere renetta o golden.')],
      ['NOCI',t('Walnuts. Crack their shells for a snack.','Si rompono per mangiarne i gherigli.')],
      ['ERBA',t('The green grass beneath a picnic blanket.','È verde sotto la coperta da picnic.')]]
  ];
  const numbering=[1,4,1,2,3];
  const cells=[series(5),series(5).map(i=>i+15),...[0,2,4].map(k=>[k,k+5,k+10,k+15])];
  const numbers={0:1,2:2,4:3,15:4};
  const ids=series(5);
  let page,words,filled,active,slots,focusCell;
  const known=i=>cells[i].every(s=>filled.includes(s));
  const order=()=>ids.map(i=>(i+active+1)%5);
  const next=()=>order().find(i=>!known(i));
  const desc=i=>numbering[i]+(i<2?t(' across',' orizzontale'):t(' down',' verticale'));
  const cursor=()=>cells[active].includes(focusCell)&&!filled.includes(focusCell)?focusCell:
    cells[active].find(s=>!filled.includes(s));
  const letters=()=>[...new Set(words[active][0]+'EIOLNR')].slice(0,5).sort();
  function begin(data) {
    page=index(data?.page,3)?data.page:0;
    words=puzzles[page].slice(1);
    slots={};
    cells.forEach((list,i)=>list.forEach((s,j)=>slots[s]=words[i][0][j]));
    filled=Array.isArray(data?.filled)?Object.keys(slots).map(Number).filter(n=>data.filled.includes(n)):[];
    active=index(data?.active,5)?data.active:0;
    if(known(active))active=next()??active;
    focusCell=cells[active].includes(data?.focusCell)?data.focusCell:null;
    render();
  }
  function type(letter) {
    const square=cursor();
    if(square===undefined)return;
    if(slots[square]!==letter) {
      render(t('Try another letter.','Prova un’altra lettera.'));
      return;
    }
    filled.push(square);
    filled.sort((a,b)=>a-b);
    focusCell=null;
    const done=known(active);
    const message=done?'✓ '+words[active][0]:letter;
    sound(done?'stamp':'key');
    if(done)active=next()??active;
    render(message);
  }
  function choose(i) {
    if(!known(i))active=i;
    focusCell=null;
    render();
  }
  function pick(square) {
    const choices=order().filter(j=>cells[j].includes(square)&&!known(j));
    if(!choices.length)return;
    if(!choices.includes(active)||cursor()===square||filled.includes(square))active=choices[0];
    focusCell=filled.includes(square)?null:square;
    render();
  }
  function render(message='') {
    save({filled,page,active,focusCell});
    const total=ids.filter(known).length;
    const full=total===5;
    const head=puzzles[page][0]+'  ·  '+total+' / 5';
    const grid=group('dv-grid');
    const pos=cursor();
    for(const square of series(20)) {
      if(!slots[square]) {grid.append(el('span','dv-black'));continue;}
      const owners=ids.filter(i=>cells[i].includes(square));
      const used=filled.includes(square);
      const caption=owners.map(desc).join(', ')+' · '+(used?slots[square]:t('blank','vuota'));
      const cell=owners.every(known)?el('span','dv-square dv-solved'):
        label(button('',()=>pick(square),'dv-square','sq'+square),caption);
      if(cells[active].includes(square)&&!full)cell.classList.add('dv-word');
      if(pos===square)cell.classList.add('dv-current');
      if(numbers[square])cell.append(el('small','',numbers[square]));
      if(used)cell.append(el('b','',slots[square]));
      grid.append(cell);
    }
    const card=group('dv-stack',group('dv-paper dv-puzzle',line(head),grid));
    let spoken=message+' ';
    if(full) {
      card.append(result('I filled in five Italian words, including '+words[0][0].toLowerCase()+'.',
        'Ho completato il cruciverba con cinque parole, tra cui «'+words[0][0].toLowerCase()+'».',
        ()=>begin({page:(page+1)%3}),t('Next puzzle','Altro schema')));
    } else {
      const [word,hint]=words[active];
      const clue=desc(active)+' · '+word.length+t(' letters',' lettere');
      const bank=letters();
      const controls=group('dv-strip',...bank.map(letter=>button(letter,()=>type(letter),'dv-letter','let'+letter)));
      const status=message&&message.length>1?message:t('Choose a letter for the gold square.','Scegli la lettera per la casella dorata.');
      card.append(group('dv-clue',line(clue),title(hint)),controls,copy(status),
        group('dv-row',button(t('Help me','Un aiuto'),()=>type(slots[pos]),'','hint'),
          button(t('Next clue','Altra parola'),()=>choose(next()),'','next')));
      spoken+=clue+'. '+hint+' '+t('Letter ','Lettera ')+(cells[active].indexOf(pos)+1);
    }
    const list=words.map(([word,clue],i)=>known(i)?copy('✓ '+desc(i)+' · '+word+' — '+clue):
      button(desc(i)+' · '+clue,()=>choose(i),'dv-definition','clue'+i));
    card.append(info(t('All clues','Tutte le definizioni'),...list));
    show(card,spoken,full?'continue':'let'+letters()[0]);
  }
  const keys=event=>{
    if(event.ctrlKey||event.altKey||event.metaKey||!/^[a-z]$/i.test(event.key)||cursor()===undefined)return;
    event.preventDefault();event.stopPropagation();
    if(!event.repeat)type(event.key.toUpperCase());
  };
  body.addEventListener('keydown',keys);
  begin(previous);
  return ()=>body.removeEventListener('keydown',keys);
}


function cards(t) {
  return [
    ['Bologna',t('Two brick towers rise above a street lined with porticoes.','Due torri di mattoni si alzano sopra una strada di portici.'),
      t('The Asinelli and Garisenda towers stand side by side in Bologna.','L’Asinelli e la Garisenda sono le Due Torri di Bologna.')],
    [t('Venice','Venezia'),t('A gondola floats beside striped poles and a white arched bridge.','Una gondola, pali a strisce e un grande ponte bianco ad arco.'),
      t('The Rialto Bridge crosses the Grand Canal.','Il ponte di Rialto attraversa il Canal Grande.')],
    [t('Florence','Firenze'),t('A red dome and a marble bell tower rise above the tiled roofs.','Una cupola rossa e un campanile di marmo sopra i tetti di tegole.'),
      t('Brunelleschi’s dome crowns the cathedral of Santa Maria del Fiore.','La cupola di Brunelleschi corona la cattedrale di Santa Maria del Fiore.')],
    [t('Rome','Roma'),t('Tier upon tier of ancient stone arches between umbrella pines.','Ordini di archi di pietra antica tra i pini a ombrello.'),
      t('The arches belong to the Colosseum in Rome.','Sono le arcate del Colosseo a Roma.')],
    [t('Naples','Napoli'),t('A volcano overlooks a blue bay dotted with white sails.','Un vulcano domina un golfo azzurro punteggiato di vele bianche.'),
      t('Mount Vesuvius rises over the Bay of Naples.','Il Vesuvio si affaccia sul golfo di Napoli.')],
    [t('Genoa','Genova'),t('A liner by the cranes and pastel houses on the hills of Liguria.','Un transatlantico tra le gru, case color pastello sulle colline liguri.'),
      t('Genoa is the Ligurian port where our voyage began.','Genova è il porto ligure da cui è partito il nostro viaggio.')],
    [t('Risotto','Risotto'),t('Golden rice on white porcelain.','Riso dorato su porcellana bianca.'),
      t('A few threads of saffron finish this golden risotto.','Qualche filo di zafferano completa il risotto dorato.')],
    ['Fusilli',t('Pasta spirals coated in ragù.','Spirali di pasta condite con il ragù.'),
      t('The spirals of fusilli hold the sauce in their folds.','Le spirali dei fusilli trattengono il ragù.')],
    [t('Chocolate pie','Torta al cioccolato'),t('A dark, smooth filling in pastry with a little cream.','Una crema scura in un guscio di pasta, con un ciuffo di panna.'),
      t('A little cream sits on the chocolate filling.','Un ciuffo di panna sulla crema di cioccolato.')],
    [t('Torta Margherita','Torta Margherita'),t('A slice of golden cake dusted with sugar.','Una fetta di torta dorata con zucchero a velo.'),
      t('This light sponge cake is served with a dusting of sugar.','Questa torta soffice si serve con una spolverata di zucchero a velo.')]
  ];
}

function illustration(i,description) {
  const city=i<6;
  const frame=label(group('dv-print'+(city?'':' dv-food')),description);
  frame.setAttribute('role','img');
  const picture=el('img','dv-picture');
  picture.alt='';
  picture.src=new URL(city?'./assets/italia.webp':'./assets/capri.webp',import.meta.url).href;
  picture.draggable=false;
  picture.style.left=-(i%(city?3:2))*100+'%';
  picture.style.top=(city?i>=3:i>=8)?'-100%':'0';
  const columns=city?3:2;
  picture.style.transformOrigin=((i%columns+.5)*100/columns)+'% '+((city?i>=3:i>=8)?'75%':'25%');
  const fallback=copy(description);
  fallback.hidden=true;
  picture.addEventListener('error',()=>{fallback.hidden=false;picture.hidden=true;});
  frame.append(picture,fallback);
  return frame;
}

function ricordi({t,previous,show,save,sound,result}) {
  const entries=cards(t);
  function fresh(first=false) {
    const order=first?[0,6,1,2,7,3,4,8,5,9]:mix(series(entries.length));
    const choices=order.map(i=>{
      const others=series(entries.length).filter(j=>j!==i&&(i<6)===(j<6));
      return mix([i,...mix(others).slice(0,2)]);
    });
    return {order,choices,page:0,attempts:[]};
  }
  function valid(s) {
    return permutation(s?.order,10)&&index(s.page,10)&&Array.isArray(s.choices)&&s.choices.length===10
      &&s.choices.every((list,i)=>Array.isArray(list)&&list.length===3&&list.includes(s.order[i])
        &&list.every(n=>index(n,10))&&new Set(list).size===3)
      &&Array.isArray(s.attempts)&&s.attempts.every(i=>s.choices[s.page].includes(i));
  }
  let s=valid(previous)?previous:fresh(true);
  function answer(i) {
    if(s.attempts.includes(i))return;
    s.attempts.push(i);
    sound(i===s.order[s.page]?'stamp':'paper');
    render();
  }
  function render() {
    save(s);
    const i=s.order[s.page],found=s.attempts.includes(i);
    const [name,description,note]=entries[i];
    const progress=t('Picture ','Immagine ')+(s.page+1)+' / 10';
    const question=i<6?t('Which city is this?','Che città è?'):t('Which dish is this?','Che piatto è?');
    const hint=s.attempts.length?t('Another look · ','Un indizio · ')+description:'';
    const page=group('dv-stack',line(progress),group('dv-photo',illustration(i,description)));
    if(found) {
      page.append(group('dv-answer',title('✓ '+name),copy(note)));
      if(s.page===9)page.append(result('I found six Italian cities and four dishes.','Ho riconosciuto sei città italiane e quattro piatti.',()=>{
        s=fresh();render();
      }));
      else page.append(button(t('Next picture','Prossima immagine'),()=>{
        s.page++;s.attempts=[];sound('paper');render();
      },'dv-primary','next'));
    } else {
      const actions=group('dv-row dv-options');
      s.choices[s.page].forEach(n=>{
        const choice=entries[n][0];
        if(s.attempts.includes(n))actions.append(el('span','dv-tried',choice));
        else actions.append(button(choice,()=>answer(n),'','answer'+n));
      });
      page.append(title(question),actions);
      if(hint)page.append(copy(hint));
    }
    const spoken=found?name+'. '+note:question+' '+(hint||description);
    show(page,progress+'. '+spoken,found?(s.page===9?'continue':'next'):'answer'+s.choices[s.page].find(n=>!s.attempts.includes(n)));
  }
  render();
}

// A silent, six-shot picture essay. There is no clock unless the visitor
// starts the projector. Manual advance, pause and exit all cancel its timer.
function cinema(ctx) {
  const {t,previous,show,save,result}=ctx;
  const reel=cards(t).slice(0,6);
  const script=[
    t('I counted the arches on the way home. I always lost my place at the window with the red flowers.',
      'Sulla strada di casa contavo i portici. Perdevo sempre il conto alla finestra coi fiori rossi.'),
    t('At Rialto I stopped counting. A single gondola had turned one bridge into a hundred trembling lines.',
      'A Rialto ho smesso di contare. Bastava una gondola per disfare il ponte in cento righe tremanti.'),
    t('From the hill I could cover the dome with my thumb. Then the bells began, and the whole valley rang.',
      'Dalla collina riuscivo a coprire la cupola con il pollice. Poi le campane hanno riempito la valle.'),
    t('Under the pines I opened my notebook. The arches I drew looked just like the ones on my street.',
      'Sotto i pini ho aperto il taccuino. Gli archi che disegnavo somigliavano a quelli della mia strada.'),
    t('In Naples a pink petal fell between the pages. I closed the book very gently.',
      'A Napoli un petalo rosa è caduto fra le pagine. Ho chiuso il taccuino piano piano.'),
    t('By nightfall I was aboard. When I opened the book at sea, a little of Italy fell into my hand.',
      'Al calar della sera ero a bordo. In mare ho riaperto il taccuino e mi è caduto in mano un pezzetto d’Italia.')
  ];
  let scene=index(previous?.scene,7)?previous.scene:0;
  let running=false,timer=null;
  const stop=()=>{clearTimeout(timer);timer=null;running=false;};
  function visit(i) {stop();scene=i;render();}
  function play() {
    if(running) {stop();render();return;}
    running=true;
    render();
  }
  function render() {
    if(!ctx.active)return;
    save({scene});
    const heading=t('A petal between the pages','Un petalo fra le pagine');
    const page=group('dv-stack');
    if(scene===6) {
      stop();
      page.append(group('dv-the-end',el('span','dv-floret','✣'),title('Fine'),copy(heading)),
        result('I saw “A petal between the pages”.','Ho visto «Un petalo fra le pagine».',()=>visit(0),t('Watch again','Rivedi il film')),
        button(t('Back to Genoa','Torna a Genova'),()=>visit(5),'','back'));
      show(page,t('The end','Fine'),'continue');
      return;
    }
    const [city,alt]=reel[scene];
    const frame=group('dv-frame'+(running?' dv-playing':''),illustration(scene,alt));
    const caption=group('dv-subtitles',line(city+'  ·  '+(scene+1)+' / 6'),copy(script[scene]));
    const controls=group('dv-row dv-reel');
    if(scene>0)controls.append(button(t('Previous','Indietro'),()=>visit(scene-1),'','back'));
    controls.append(button(scene<5?t('Next','Avanti'):t('The end','Fine'),()=>visit(scene+1),'dv-primary','next'));
    const projector=button(running?t('Pause','Pausa'):t('Play automatically','Proiezione automatica'),play,'','projector');
    page.append(title(heading),frame,caption,controls,projector);
    show(page,city+'. '+script[scene],'next');
    if(running)timer=setTimeout(()=>{if(ctx.active&&ctx.panel.isConnected){scene++;render();}},12500);
  }
  render();
  return stop;
}

