import {italian} from './locale.js';
import {espresso,aperitivo,dial,chart,liner} from './passenger-art.js';
import {passengerNews} from './passenger-news.js';

const L=(en,it)=>italian?it:en;
export const node=(tag,cls,text)=>{
  const a=document.createElement(tag);a.className=cls||'';if(text)a.textContent=text;return a;
};
export function button(label,run,cls='toy-action'){
  const b=node('button',cls,label);b.type='button';b.onclick=run;return b;
}
const svg=(inner,bg='#b9d9d3')=>'<svg viewBox="0 0 400 214" aria-hidden="true"><rect width="400" height="214" fill="'+bg+'"/>'+inner+'</svg>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const wave='<path fill="#217986" d="M0 122q25 9 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0v92H0Z"/><path stroke="#9bcdd0" stroke-width="3" d="M12 145h65m15 40h73m54-29h110m-13 27h55m-200-48h43"/>';
function gull(hat,glasses,extra){
  const hats=[
    '<path fill="#fffaeb" stroke="#163c49" stroke-width="3" d="M-61-13Q-109-55-31-66L33-64Q91-64 64-16Z"/><path fill="#132c40" d="M-62-19h126v17H-61Z M-42-2Q22 22 75-1Q37-17-42-2"/><circle cy="-31" r="14" fill="#c98832"/><path d="M-9-32Q0-17 9-32M0-22v-16m-6 5h12" fill="none" stroke="#fff6d0" stroke-width="2"/>',
    '<ellipse cy="-12" rx="93" ry="14" fill="#b47633"/><path fill="#efbe6c" d="M-53-12Q-47-62-34-63Q0-73 38-60L51-12Z"/><path stroke-width="13" stroke="#924530" d="M-48-25Q0-18 47-25"/><path fill="#f8ce82" d="M-95-17Q3 4 94-15Q76 6-91-5Z"/>',
    '<path fill="#ae3324" d="M-55-3Q-81-59-20-56Q43-81 59-7Q2-21-55-3"/><circle cx="25" cy="-62" r="13" fill="#f2ba51"/><path stroke="#f7e6ad" stroke-width="6" d="M-63-21Q-17-37 54-24"/>',''];
  const glassesArt=[
    '<path fill="#17384a" stroke="#af7130" stroke-width="4" d="M-64 2L-2 13Q-18 64-55 31ZM63 2L3 13Q22 63 56 30Z"/><path stroke="#ffe2aa" stroke-width="2" d="M-48 12l10 11M26 16l9 8"/>',
    '<g stroke="#b84f38" stroke-width="6" fill="none"><circle cx="-27" cy="18" r="20"/><circle cx="27" cy="18" r="20"/><path d="M-9 15H9"/></g>',''];
  const moustache='<path d="M1 36C-34 22-35 66-67 34Q-55 72 1 46Q63 72 69 31C44 67 37 21 1 36" fill="#47251d"/>';
  return svg('<circle cx="75" cy="50" r="29" fill="#f8cf80"/>'+wave+
    '<path d="M0 163H400" stroke="#fff6dc" stroke-width="7"/><path d="M0 155H400" stroke="#74412e" stroke-width="6"/>'+
    '<g transform="translate(201 86)"><path fill="#fffbef" stroke="#4f5e5c" stroke-width="2" d="M-89 147Q-78 109-41 76C-119-53 90-52 48 59Q39 74 57 96Q86 99 96 147Z"/>'+
    '<path d="M-64 98l50 17 80-20 13 42H-76Z" fill="#154765"/><path d="M-55 110l45 16 70-19" fill="none" stroke="#e7f1dd" stroke-width="5"/>'+
    '<path fill="#bc3c31" d="M-42 83l41 9 48-15-9 18-31 8 17 17-20-3-9-15-27 19 5-18-23-7Z"/>'+
    '<circle cx="-26" cy="18" r="6" fill="#142f40"/><circle cx="26" cy="18" r="6" fill="#142f40"/>'+
    '<path fill="#e7932d" stroke="#9f5523" stroke-width="2" d="M-13 38Q0 23 15 38L42 52Q37 66 4 61L-12 52Z"/><path d="M-7 52L35 56" stroke="#a65528" stroke-width="2"/>'+
    hats[hat]+glassesArt[glasses]+(extra?moustache:'')+'</g>');
}
function wheelArt(){
  return svg('<circle cx="331" cy="55" r="32" fill="#f3c774"/>'+wave+
   '<g transform="translate(200 109)"><g class="turn-wheel">'+repeat(8,i=>'<g transform="rotate('+45*i+')"><path d="M0 0V-98" stroke="#69351e" stroke-width="10" stroke-linecap="round"/><path d="M0-11V-96" stroke="#d59b50" stroke-width="3"/><path d="M-6-81H6" stroke="#efbe58" stroke-width="6"/></g>')+
   '<circle r="69" stroke="#5c341e" stroke-width="19" fill="none"/><circle r="69" stroke="#ca8644" stroke-width="12" fill="none"/><circle r="71" stroke="#f9dc91" stroke-width="2" fill="none"/>'+
   '<path d="M0-63L-8-80H8Z" fill="#9c271c"/><circle r="22" fill="#eabb67" stroke="#794522" stroke-width="4"/><circle r="12" fill="#163f46"/><path d="M0-8V8m-5-11H5m-8 5q8 10 16 0" stroke="#fbdda4" fill="none" stroke-width="2"/></g></g>');
}
function flowerArt(chosen){
  const palette=['#a53432','#fff4c9','#f09150','#da6485','#f7b83b'];
  const buds=[[113,77],[158,42],[202,67],[245,40],[288,83]];
  const stems=buds.map(([x,y],i)=>'<path stroke="#3d6b46" stroke-width="4" d="M200 159L'+x+' '+y+'"/>').join('');
  const blooms=buds.map(([x,y],i)=>'<g transform="translate('+x+' '+y+')">'+repeat(8,n=>'<ellipse rx="9" ry="16" cy="-12" transform="rotate('+n*45+')" fill="'+palette[chosen[i]]+'" stroke="#753821" stroke-opacity=".19"/>')+'<circle r="9" fill="#d39b32"/></g>').join('');
  return svg('<path fill="#75422e" d="M0 158H400v56H0Z"/><ellipse cx="198" cy="184" rx="91" ry="13" fill="#522e25"/>'+stems+'<path d="M178 124Q115 121 133 104Q170 94 178 124M207 122Q230 78 254 111Q251 132 207 122" fill="#538259"/>'+blooms+
   '<path fill="#f8efdc" d="M167 111Q180 127 160 145Q147 174 175 191H225Q255 171 240 145Q220 124 233 111Z"/><path d="M166 114H234M176 187H224" stroke="#b8863d" stroke-width="6"/><path d="M160 153q20 22 40 0t40 0" fill="none" stroke="#155977" stroke-width="7"/>');
}

function duck(x,y,c){
  return '<g class="toy-duck" style="transform:translate('+x+'px,'+y+'px)"><path fill="'+c+'" stroke="#af6a2e" stroke-width="2" d="M-24 1Q-7 6 3-4A13 13 0 1 1 19 0Q30 17-2 16Q-21 17-24 1Z"/><path d="M21-8l11 4-12 5" fill="#d25e23"/><circle cx="13" cy="-12" r="2" fill="#253945"/><path d="M-13 6q9 12 18 0" stroke="#b7772e" stroke-width="2" fill="none"/></g>';
}
export function playThing(root,id,item,{ship,radio,foley,redraw,open}){
  const board=node('div','toy-stage'),stage=node('div','toy-picture'),actions=node('div','toy-actions'),caption=node('p','toy-caption');
  caption.setAttribute('aria-live','polite');
  board.append(stage,caption,actions);root.append(board);
  const say=s=>{caption.textContent=s};
  const show=s=>{stage.innerHTML=s};
  const act=(label,fn,fx='key')=>{
    const b=button(label,()=>{foley.play(fx);fn(b)});actions.append(b);return b;
  };
  const turn=(label,dir,update)=>act(label,()=>update(dir));
  const range=(label,min,max,v,change)=>{
    const s=node('input','toy-slider');s.type='range';s.min=min;s.max=max;s.value=v;
    s.setAttribute('aria-label',label);s.oninput=()=>change(+s.value);caption.before(s);return s;
  };
  const rig=kind=>ship.objects.filter(o=>o.kind===kind);
  const art=()=>{stage.classList.remove('play-once');void stage.offsetWidth;stage.classList.add('play-once')};
  const tap=(label,fn)=>{
    stage.tabIndex=0;stage.setAttribute('role','button');stage.setAttribute('aria-label',label);
    stage.onclick=fn;stage.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fn()}};
  };
  if(id==='wheel'){
    show(wheelArt());
    const wheel=rig('wheel')[0].hub;
    let angle=Math.round(-wheel.rotation.z*180/Math.PI);
    const steer=a=>{
      angle=Math.max(-130,Math.min(130,Math.round(a)));
      wheel.rotation.z=-angle*Math.PI/180;redraw();
      stage.querySelector('.turn-wheel').style.transform='rotate('+angle+'deg)';
      slider.value=angle;say(angle===0?L('Steady as she goes.','Avanti così, rotta stabile.'):
        (angle<0?L('To port','A sinistra'):L('To starboard','A dritta'))+' · '+Math.abs(angle)+'°');
    };
    const slider=range(L('Turn the wheel','Gira il timone'),-130,130,angle,steer);
    steer(angle);stage.style.touchAction='none';
    function drag(e){
      const b=stage.getBoundingClientRect();
      steer(Math.atan2(e.clientX-b.left-b.width*.5,b.top+b.height*.51-e.clientY)*180/Math.PI);
    }
    stage.onpointerdown=e=>{stage.setPointerCapture?.(e.pointerId);drag(e)};
    stage.onpointermove=e=>{if(stage.hasPointerCapture?.(e.pointerId))drag(e)};
    turn(L('Left','Sinistra'),-30,d=>steer(angle+d));
    act(L('Straight','Al centro'),()=>steer(0));
    turn(L('Right','Destra'),30,d=>steer(angle+d));
  }else if(id==='telegraph'){
    const labels=[L('Slow','Adagio'),L('Half speed','Mezza forza'),L('Full ahead','Avanti tutta')];
    const stations=rig('telegraph');
    let n=stations[0].order??1;
    function select(i){
      n=i;show(dial(i,italian));say([L('Easy now. The coffee is coming.','Piano, sta arrivando il caffè.'),L('Half speed. Plenty of time for lunch.','Mezza forza. C’è tempo per il pranzo.'),L('Full ahead! Hold on to your hat!','Avanti tutta! Tieniti il cappello!')][i]);
      for(const s of stations){s.pointer.rotation.z=(1-n)*.84;s.order=n}
      Array.from(actions.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));redraw();
    }
    labels.forEach((l,i)=>act(l,()=>select(i)));select(n);
    tap(L('Move the lever','Muovi la leva'),()=>select((n+1)%3));
  }else if(id==='chart'){
    const names=['Genova','Napoli','Gibilterra','Atlantico','New York'];
    const move=i=>{
      const t=i/100,x=(1-t)**2*333+2*(1-t)*t*166+t*t*28,y=(1-t)**2*50+2*(1-t)*t*13+t*t*113;
      show(chart(false).replace('</svg>','<g transform="translate('+x+' '+y+')"><path d="M-15-3h30l-7 9H-9Z" fill="#153453"/><path d="M-9-9h15v6H-9Z" fill="#fef5da"/><path d="M-4-16h6v7h-6Z" fill="#ab4226"/></g></svg>'));
      say('Genova  ·  '+L('Across the Atlantic','Traversata atlantica')+'  ·  New York   '+i+'%');
    };
    const slider=range(L('Move the little ship','Sposta la nave'),0,100,0,move);move(0);
    for(const n of [0,50,100])act(names[n===0?0:n===50?3:4],()=>{slider.value=n;move(n)});
  }else if(id==='dressup'){
    let h=0,g=2,m=false;
    const paint=()=>{show(gull(h,g,m));say(m?L('Captain Gino has borrowed your moustache.','Il comandante Gino ti ha rubato i baffi!'):L('What should Captain Gino wear today?','Che cosa si mette oggi il comandante Gino?'))};
    act(L('Change hat','Cambia cappello'),()=>{h=(h+1)%4;paint()});
    act(L('Glasses','Occhiali'),()=>{g=(g+1)%3;paint()});
    act(L('Moustache','Baffi'),()=>{m=!m;paint()});
    tap(L('Surprise me','Fammi una sorpresa'),()=>{h=(h+1)%4;g=(g+1)%3;m=!m;paint()});paint();
  }else if(id==='flowers'){
    const buds=[0,1,3,2,0];let i=0;
    const paint=()=>{show(flowerArt(buds));say(L('Tap the flowers to change their colours.','Tocca i fiori per cambiare i colori.'))};
    const change=ev=>{
      const b=stage.getBoundingClientRect();
      const idx=ev?.clientX?Math.max(0,Math.min(4,Math.round(((ev.clientX-b.left)*400/b.width-113)/44))):i++%5;
      buds[idx]=(buds[idx]+1)%5;paint();
    };
    act(L('Change a flower','Cambia un fiore'),()=>change(),'cloth');
    act(L('A new bouquet','Un altro mazzo'),()=>{buds.forEach((_,k)=>buds[k]=Math.floor(Math.random()*5));paint();art()},'cloth');
    tap(L('Arrange flowers','Componi il mazzo'),change);paint();
  }else if(id==='pond'){
    let a=0,b=0;
    const paint=()=>{
      if(!stage.children.length)show(svg('<path d="M0 0H400V214H0Z" fill="#589fab"/><path stroke="#eae4af" stroke-dasharray="11 6" stroke-width="3" d="M0 109H400M348 15V195"/>'+repeat(7,i=>'<path d="M0 '+(23+28*i)+'q25-9 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="#f0ffff" opacity=".28"/>')+duck(45,65,'#ffce53')+duck(45,157,'#fff5d2')));
      const ducks=stage.querySelectorAll('.toy-duck');
      ducks[0].style.transform='translate('+(45+a)+'px,65px)';ducks[1].style.transform='translate('+(45+b)+'px,157px)';
      say(a===300?L('Yellow wins by a beak!','Vince la gialla per un becco!'):b===300?L('White wins by a beak!','Vince la bianca per un becco!'):L('One duck each. Take turns making waves.','Una paperella a testa. Fate le onde a turno.'));
    };
    const push=n=>{
      if(Math.max(a,b)>=300)return;
      const d=34+Math.floor(Math.random()*47);
      if(!n)a=Math.min(300,a+d);else b=Math.min(300,b+d);paint()
    };
    act(L('Yellow duck','Papera gialla'),()=>push(0),'cloth');act(L('White duck','Papera bianca'),()=>push(1),'cloth');
    act(L('Start over','Via da capo'),()=>{a=b=0;paint()});
    tap(L('Make a wave','Fai un’onda'),ev=>{const r=stage.getBoundingClientRect();push(ev?+(ev.clientY>r.top+r.height/2):+(a>b))});paint();
  }else if(id==='paper'){
    const pages=passengerNews(L);let n=0;
    const leaf=d=>{n=(n+d+pages.length)%pages.length;const article=pages[n];
      const page=node('article','toy-paper');page.append(node('strong','', 'Giornale di bordo'),node('h3','',article.title),node('p','',article.body),node('small','',article.label));
      stage.replaceChildren(page);say((n+1)+' / '+pages.length);art()};
    turn(L('Previous','Indietro'),-1,leaf);turn(L('Turn the page','Gira pagina'),1,leaf);leaf(0);
  }else if(id==='ticket'){
    const paper=node('div','toy-paper ticket-slip');
    const ports=['GENOVA','NAPOLI','NEW YORK'];const stamps=node('div','stamps');
    paper.append(node('strong','','Italia • Navigazione'),node('h3','','Leonardo da Vinci'),node('p','','GENOVA    —    NEW YORK'),stamps);
    stage.append(paper);
    function punch(i){
      const stamp=node('span','',ports[i]);stamp.style.transform='rotate('+[-12,7,-6][i]+'deg)';
      stamps.children[i].replaceChildren(stamp);say(L('Stamped in ','Timbro di ')+ports[i]+'.');
    }
    for(let i=0;i<3;i++){stamps.append(node('div'));act(ports[i],()=>punch(i),'stamp')}
    tap(L('Stamp the ticket','Timbra il biglietto'),()=>punch([...stamps.children].filter(c=>c.childElementCount).length%3));
    say(L('Pick a port to stamp your souvenir ticket.','Scegli un porto per timbrare il biglietto ricordo.'));
  }else if(id==='piano'){
    const keys=node('div','toy-keys');
    const songs=['Salone','Valzer sul mare','Un giro di foxtrot','L’ultima luce'];
    function play(n){
      const src=n===3?3:0;
      radio.tune(src,n===3?0:n).then(()=>{if(caption.isConnected)say(radio.status||radio.name||songs[n])});
      for(const [i,k] of [...keys.children].entries())k.classList.toggle('down',i===n||i===n+4);
      say(songs[n]);
    }
    stage.append(keys);
    for(let i=0;i<8;i++)keys.append(button(songs[i%4],()=>play(i%4),'toy-key'));
    keys.querySelectorAll('button').forEach(k=>{k.setAttribute('aria-label',k.textContent);k.textContent=''});
    songs.forEach((name,n)=>act(name,()=>play(n),''));
    act(L('Stop','Ferma'),()=>{radio.stop();keys.querySelectorAll('button').forEach(k=>k.classList.remove('down'));say(L('Music stopped.','Musica interrotta.'))},'');
    say(L('Touch a key to choose a recording from the ship’s radio.','Tocca un tasto per scegliere un brano della radio di bordo.'));
  }else if(id==='coffee'||id==='drink'){
    const coffee=id==='coffee';let milk=0,sugar=0,lemon=0;
    function pour(){
      show(coffee?espresso(milk):aperitivo(lemon));art();
      say(coffee?(milk?L('A splash of milk','Un goccio di latte'):'Espresso')+(sugar?'  ·  '+sugar+L(' sugars',' zollette'):''):(lemon?L('Lemon soda','Limonata'):L('Orange soda','Aranciata')));
      if(coffee&&sugar){
        stage.querySelector('svg').insertAdjacentHTML('beforeend',repeat(sugar,i=>'<rect x="'+(65+i*13)+'" y="118" width="11" height="11" fill="#fff" stroke="#b98a55" transform="rotate(-6 110 122)"/>'));
      }
    }
    if(coffee){
      act(L('Milk','Latte'),()=>{milk=!milk;pour()},'cup');
      act(L('Sugar','Zucchero'),()=>{sugar=(sugar+1)%6;pour();if(sugar===5)say(L('Five sugars? That’s dessert!','Cinque zollette? Questo è già il dolce!'))},'cup')
    }else{
      act(L('Orange','Arancia'),()=>{lemon=0;pour()},'glass');
      act(L('Lemon','Limone'),()=>{lemon=1;pour()},'glass');
    }
    const sip=()=>{stage.classList.toggle('sip');say(stage.classList.contains('sip')?(coffee?'Ah… che buon caffè!':'Salute!'):L('One more?','Ancora?'))};
    act(L('Take a sip','Un sorso'),sip,'cup');tap(L('Pick up the cup','Prendi la tazza'),sip);pour();
  }
}

