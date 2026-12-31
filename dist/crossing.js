import {italian as it} from './locale.js';
import {mountLife} from './life.js';
import {mountDiversion,resetDiversions} from './diversions.js';
import {route,photoRecords,sourceFor,licenseFor,ccName} from './crossing-data.js';
import {createStage} from './crossing-stage.js';
import {crossingsAudio} from './crossing-sound.js?v=vita1';
import {clockText} from './ocean-clock.js';
import {passengerNews} from './passenger-news.js';

const $=id=>document.getElementById(id),L=(a,b)=>it?b:a;
const key='leonardo-crossing-v1';
const label=r=>it?r[4]:r[3],spot=id=>route.findIndex(r=>r[0]===id);
const num=i=>String(i+1).padStart(2,'0');
const chapterSets=[[0,6,'Morning at sea','Mattina in mare'],[6,12,'An afternoon on board','Pomeriggio a bordo'],[12,19,'From tea to midnight','Dal tè a mezzanotte'],[19,20,'The next morning','Il mattino dopo']];
const e=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
function btn(label,click,cls=''){
  const b=e('button','tr-button '+cls,label);b.type='button';b.onclick=click;return b;
}
function link(txt,url){
  const a=e('a','tr-link',txt+' ↗');a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a;
}
const h=text=>e('h3','tr-h',text),para=text=>e('p','tr-p',text),small=text=>e('p','tr-small',text);
function picture(id,alt){
  const img=e('img','tr-photo');img.alt=alt;img.src=new URL('./assets/'+id+'.webp',import.meta.url).href;return img;
}
const actions=(...buttons)=>{const b=e('div','tr-actions');b.append(...buttons);return b};
const pad=(i,n)=>((i%n)+n)%n;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const restore=()=>{
  let raw={};try{raw=JSON.parse(localStorage.getItem(key))||{}}catch{}
  const valid=k=>spot(k)>=0, notes={};
  for(const k of Object.keys(raw?.notes||{})){
    const entry=raw.notes[k];
    if(valid(k)&&Array.isArray(entry)&&entry.length===2&&entry.every(x=>typeof x==='string'))notes[k]=entry.map(x=>x.slice(0,400));
  }
  return {page:valid(raw.page)?raw.page:'dawn',started:raw.started===true,notes,
    seen:Array.isArray(raw.seen)?[...new Set(raw.seen.filter(valid))]:[],
    last:raw.last===true, large:raw.large===true, pin:Number.isInteger(raw.pin)&&raw.pin>=0&&raw.pin<=5?raw.pin:0,
    music:raw.music!==false,photo:Number.isInteger(raw.photo)?pad(raw.photo,photoRecords.length):0};
};
export function createCrossing({scene,camera,ocean,audio,foley,enter,leave,toPort,redraw}){
  const stage=createStage(scene,camera,ocean,redraw),score=crossingsAudio(audio,it),p=stage.p;
  const shell=$('tr-shell'),card=$('tr-box'),content=$('tr-body'),deck=$('tr-deck'),head=$('tr-title'),strip=$('tr-strip');
  const back=$('tr-back'),skip=$('tr-skip'),badge=$('tr-count');
  let s=restore(),writable=true,active=false,part='',mode='',dispose=null,tick=null,paused=false,scenicBack=null,origin;
  const cursor=()=>spot(s.page),row=()=>route[cursor()];
  function welcome(){
    const keep=s.started&&(!s.last||s.page!=='arrival');
    $('sailingStart').textContent=keep?L('Continue the crossing','Riprendi la traversata'):s.last?L('My Atlantic crossing','La mia traversata'):L('The Atlantic crossing','La traversata');
    $('sailingSub').textContent=keep?num(cursor())+' · '+label(row()):s.last?L('Open the album or visit again','Apri l’album o torna a bordo'):L('Guided day at sea · 45–60 min','Un giorno a bordo · 45–60 min');
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(s))}catch{writable=false}
    welcome();
  }
  function note(en,italian){s.notes[s.page]=[en,italian];save()}
  function sound(k){foley.play(k)}
  function center(){
    card.scrollTop=0;
    if(!card.hidden)head.focus({preventScroll:true});
  }
  function tidy(){
    if(typeof dispose==='function')dispose();
    dispose=tick=scenicBack=null;paused=false;
    score.stop();deck.replaceChildren();deck.hidden=true;
    $('tr-pin').hidden=true;strip.textContent='';
    content.replaceChildren();content.className='';p.arrival=null;p.weather='clear';p.lit=true;
    shell.classList.remove('tr-optics','tr-credits','tr-film','tr-night');
    skip.hidden=false;
    document.body.classList.remove('tr-print');redraw();
  }
  function cardAt(name,caption,loc='wake',hour=10){
    stage.show(loc,hour,true);mode='card';card.hidden=false;deck.hidden=true;
    head.textContent=name;badge.textContent=caption;center();
  }
  function titlebar(isMenu=false){
    $('tr-close').hidden=isMenu;
    back.textContent=isMenu?L('Main menu','Menu principale'):L('All stops','Tappe');
    back.onclick=isMenu?exit:menu;
    skip.textContent=L('Skip','Salta');
    skip.onclick=()=>advance(false);
    skip.hidden=isMenu;
  }
  function exit(){
    tidy();save();active=false;stage.off();shell.hidden=true;
    document.body.classList.remove('tr-active');leave();
    if(origin?.isConnected&&origin.getClientRects().length)origin.focus({preventScroll:true});
  }
  function launch(which='menu'){
    if(active)return;
    origin=document.activeElement;active=true;enter();mute(audio.muted);
    shell.hidden=false;document.body.classList.add('tr-active');
    sizeButton();save();
    if(which==='archive')go('archive');else if(which==='arrival')go('arrival');else menu();
  }
  function menu(){
    tidy();part='menu';titlebar(true);
    cardAt('La Traversata',L('Leonardo da Vinci  ·  Genova — New York','Leonardo da Vinci  ·  Genova — New York'),'wake',8);
    const banner=e('div','tr-banner');banner.append(picture('newyork',L('Illustration of New York Harbor','Illustrazione del porto di New York')));
    const prompt=e('div','tr-prompt'), atEnd=s.last&&s.page==='arrival';
    prompt.append(e('strong','',atEnd?L('Your arrival album','Il tuo album di viaggio'):s.started?label(row()):L('A day and a night at sea','Un giorno e una notte in mare')),
      btn(atEnd?L('Open my album','Apri l’album'):s.started?L('Continue with me','Riprendi con me'):L('Guide me','Accompagnami'),atEnd?album:()=>go(s.page),'tr-main'));
    banner.append(prompt);content.append(banner);
    content.append(para(L('Pick a stop or follow the whole crossing. Take as long as you like. You can leave any game and carry on.',
      'Scegli una tappa o lasciati guidare. Non c’è fretta. Puoi saltare qualsiasi gioco e proseguire.')));
    if(!writable)content.append(small(L('Saving is unavailable. Keep this page open.','Non è possibile salvare. Tieni aperta questa pagina.')));
    else if(s.started)content.append(small(L('Saved on this device','Salvato su questo dispositivo')+'  ·  '+s.seen.length+' / '+route.length));
    const quick=actions(btn(L('Go to New York','Vai a New York'),()=>go('arrival')),btn(L('My album','Il mio album'),album));
    content.append(quick);
    for(const [a,b,en,italian] of chapterSets){
      const section=e('div','tr-pg');
      const heading=e('h3','tr-section',L(en,italian));section.append(heading);
      for(const r of route.slice(a,b)){
        const btnRow=btn('',()=>go(r[0]),'tr-place');
        const done=s.seen.includes(r[0]);
        btnRow.append(e('span','tr-time',clockText(r[1])),e('span','',label(r)),e('span','',done?'✓':'›'));
        if(r[0]===s.page&&s.started)btnRow.setAttribute('aria-current','step');
        section.append(btnRow);
      }
      content.append(section);
    }
    content.append(small(L('The journey, letters, illustrations and dialogue are imagined. The archive identifies its historical photographs separately.',
      'Il viaggio, le lettere, le illustrazioni e i dialoghi sono di fantasia. Le foto d’epoca sono identificate nell’archivio.')));
    if(s.started)content.append(btn(L('Start this crossing again','Ricominciamo la traversata'),resetPrompt));
  }
  function resetPrompt(){
    tidy();part='reset';titlebar();skip.hidden=true;
    cardAt(L('Begin again?','Vuoi ricominciare?'),'La Traversata');
    content.append(para(L('This clears this crossing’s activities, album, family notes and letters on this device. The short voyage, quiz and walking preferences stay saved.',
      'Saranno cancellati giochi, album, ricordi di famiglia e lettere di questa traversata su questo dispositivo. Il viaggio breve, il quiz e le preferenze resteranno salvati.')),
      btn(L('Keep my crossing','Conserva la mia traversata'),menu,'tr-main'),
      btn(L('Clear these memories and restart','Cancella questi ricordi e ricomincia'),()=>{
        try{localStorage.removeItem(key);localStorage.removeItem('leonardo-da-vinci.life.v1')}catch{}
        resetDiversions();s=restore();sizeButton();go('dawn');
      }));
  }
  function mark(){if(!s.seen.includes(s.page))s.seen.push(s.page);save()}
  function advance(done=true){
    if(done)mark();
    if(cursor()===route.length-1){s.last=true;save();album();return}
    go(route[cursor()+1][0]);
  }
  const onwards=()=>btn(L('Continue','Continua'),()=>advance(),'tr-main');
  function go(id){
    if(spot(id)<0)return;
    tidy();s.page=id;s.started=true;part='stop';save();titlebar();
    const r=row();
    cardAt(label(r),num(cursor())+' / '+route.length+'    ·    '+clockText(r[1]),r[2],r[1]);
    const api={it,finish:()=>advance(),note,sound,look:key=>look(key),hour:h=>{p.hour=h;redraw()},
      lamp:on=>{p.lit=!!on;redraw()},speak:text=>{score.speak(text);return !!window.speechSynthesis&&!audio.muted&&audio.volume>0}};
    if(['cabin','breakfast','bologna','lunch','dinner'].includes(id))dispose=mountLife(content,id,api);
    else if(['tombola','scopa','shuffle','ricordi','cinema','crossword'].includes(id))dispose=mountDiversion(content,id,api);
    else if(id==='archive')archive();
    else if(id==='arrival')arrivalIntro();
    else if(id==='hunt')treasure();
    else if(id==='dance')ballroom();
    else if(id==='wildlife')wildlife();
    else if(id==='weather')weather();
    else moment(r);
    if(mode==='card')center();
  }
  function sceneView(key,title,body,buttons,hour,backFn){
    mode='scene';scenicBack=backFn;stage.show(key,hour??p.hour);
    card.hidden=true;deck.hidden=false;deck.replaceChildren();
    const text=e('div','tr-scene-copy');text.append(e('h3','',title));
    if(body)text.append(e('p','',body));
    deck.append(text,actions(...buttons));deck.querySelector('h3').tabIndex=-1;deck.querySelector('h3').focus({preventScroll:true});
    skip.hidden=true;strip.textContent=clockText(p.hour)+'  ·  '+num(cursor())+' / '+route.length;
    shell.classList.remove('tr-optics');
  }
  function zoom(){
    const button=btn(L('Binoculars','Binocolo'),()=>{
      p.zoom=!p.zoom;shell.classList.toggle('tr-optics',p.zoom);redraw();
      button.textContent=p.zoom?L('Wider view','Vista ampia'):L('Binoculars','Binocolo');
    });
    return button;
  }
  function look(key){
    const snapshot={...p},prior=card.scrollTop,focus=document.activeElement;
    const done=()=>{
      mode='card';scenicBack=null;Object.assign(p,snapshot);
      deck.hidden=true;card.hidden=false;skip.hidden=part!=='stop';strip.textContent='';
      shell.classList.remove('tr-optics');card.scrollTop=prior;focus?.focus({preventScroll:true});redraw()
    };
    if(['harbor','skyline','liberty'].includes(key))p.arrival=key==='harbor'?.22:key==='liberty'?.68:1;
    sceneView(key,label(row()),L('Drag to look around.','Trascina per guardarti intorno.'),[btn(L('Go back','Torna indietro'),done,'tr-main'),zoom()],p.arrival===null?p.hour:8,done);
  }
  function moment(r){
    let frozen=calm();
    const end=r[0]==='dawn'?7.5:r[0]==='sunset'?20.85:null;
    const pause=btn('',()=>{frozen=!frozen;sync()});
    function sync(){pause.textContent=frozen?L('Let the light change','Lascia scorrere il tempo'):L('Hold this light','Ferma la luce')}
    sync();
    const controls=[onwards(),zoom()];if(end)controls.push(pause);
    if(r[0]==='night')controls.push(btn(L('Go to bed','Torna in cabina'),()=>{stage.show('cabin',0);shell.classList.remove('tr-optics');deck.querySelector('p').textContent=L('Your cabin is quiet. Continue when you are ready for morning.','In cabina c’è silenzio. Continua quando vuoi passare al mattino.');}));
    sceneView(r[2],label(r),it?r[6]:r[5],controls,r[1],menu);
    tick=dt=>{if(!end||frozen)return;p.hour=Math.min(end,p.hour+dt*.024);strip.textContent=clockText(p.hour);if(p.hour===end)pause.hidden=true};
  }

  function wildlife(i=0){
    const choices=[['dolphins',L('Dolphins','Delfini'),L('Look down at the bow wave. Watch for the next pair to surface.','Guarda l’onda di prua. Vedrai spuntare un’altra coppia.')],
      ['gulls',L('Gulls','Gabbiani'),L('Follow the gulls as they turn over the water.','Segui i gabbiani che volteggiano sull’acqua.')],
      ['ships',L('Passing ships','Navi di passaggio'),L('Look for the funnels of the passenger liner and the cranes on the freighter.','Cerca i fumaioli del transatlantico e le gru del mercantile.')]];
    const [k,name,body]=choices[i];
    sceneView(k,name,body,[...choices.map((c,j)=>{
      const b=btn(c[1],()=>wildlife(j));b.setAttribute('aria-pressed',i===j);return b
    }),zoom(),btn(L('Continue','Continua'),()=>{
      note('On lookout · '+['Dolphins','Gulls','Passing ships'][i],'Avvistamenti · '+['Delfini','Gabbiani','Navi di passaggio'][i]);advance()
    },'tr-main')],9.5,menu)
  }
  function weather(){
    let t=0,manual=false;
    p.weather='rain';
    const change=k=>{
      p.weather=k;
      rain.textContent=k==='rain'?L('Let the sun through','Fai tornare il sole'):L('Hear the rain','Ascolta la pioggia');
      deck.querySelector('p').textContent=k==='rain'?L('A shower passes over the open water. Watch from the veranda.','Un acquazzone in mare aperto. Guardalo dalla veranda.'):L('Light breaks through the clouds.','La luce filtra tra le nuvole.');
      redraw();
    };
    const rain=btn('',()=>{manual=true;change(p.weather==='rain'?'clearing':'rain')});
    sceneView('promenade',label(row()),' ',[rain,btn(L('Look out to sea','Guarda il mare'),()=>stage.show('wake',14)),onwards()],14,menu);
    change('rain');tick=dt=>{t+=dt;if(!manual&&t>18){manual=true;change('clearing')}};
  }
  function archive(){
    const records=passengerNews(L);
    function browse(n){
      s.photo=pad(n,photoRecords.length);save();
      const rec=photoRecords[s.photo];
      content.replaceChildren();
      const description=it?rec[6]:rec[5];
      const box=e('div','tr-mount'),caption=e('p','tr-small',L('Historical photograph','Fotografia d’epoca')+'  ·  '+(s.photo+1)+' / '+photoRecords.length);
      const photo=picture('archive'+rec[0],description);
      const toggle=btn(L('Enlarge','Ingrandisci'),()=>{
        const big=shell.classList.toggle('tr-film');
        toggle.textContent=big?L('Reduce','Riduci'):L('Enlarge','Ingrandisci');center()
      });
      box.append(caption,h(description),photo);
      box.append(actions(btn('‹ '+L('Previous','Precedente'),()=>browse(s.photo-1)),toggle,
        btn(L('Next photo','Foto successiva')+' ›',()=>browse(s.photo+1),'tr-main')));
      box.append(para(it?rec[8]:rec[7]),btn(L('See a related 3D view','Confronta con il gioco in 3D'),()=>look(rec[4])),
        small(rec[2]+' · '+L('Resized for display','Dimensioni ridotte')),
        actions(link(L('Original photo','Foto originale'),sourceFor(rec)),link(ccName(rec),licenseFor(rec))));
      content.append(box,h(L('From the ship’s bulletin','Dal giornale di bordo')));
      for(const item of records){
        const details=e('details','tr-details');details.append(e('summary','',item.title),para(item.body),link(item.label,item.url));content.append(details);
      }
      content.append(h(L('The passenger plan','La pianta della nave')),
        link(L('Italian Line sailing advertisement · 1961','Opuscolo pubblicitario della Società Italia · 1961'),'https://digitalcommons.usm.maine.edu/oml-morse-collection-gallery/1752/'),
        link(L('Original deck plan · October 1959','Pianta originale · ottobre 1959'),'https://nautiques.net/products/leonardo-da-vinci-1960-pre-maiden-voyage-deck-plan-from-1959'),
        btn(L('Close the archive and continue','Chiudi l’archivio e continua'),()=>{
          note('An archival photograph · '+rec[5],'Una fotografia d’epoca · '+rec[6]);advance()
        },'tr-main'));
      center();
    }
    browse(s.photo);
  }
  function treasure(){
    const items=[
      ['foyer','⚓','anchor','ancora',.23,.36],
      ['reading','✒','pen','penna',.7,.42],
      ['dining','❀','flower','fiore',.37,.58],
      ['helm','✵','compass rose','rosa dei venti',.65,.26],
      ['pool','☀','sun','sole',.3,.45]];
    const pin=$('tr-pin');
    if(s.pin===items.length){
      pin.hidden=true;card.hidden=false;deck.hidden=true;mode='card';strip.textContent='';
      content.replaceChildren(h(L('Your five enamel brooches','Le tue cinque spille smaltate')));
      const tray=e('div','tr-medals');
      for(const [,symbol,en,italian] of items){
        const medal=e('span','tr-medal',symbol);medal.title=L(en,italian);tray.append(medal)
      }
      note('Five enamel brooches','Cinque spille smaltate');
      content.append(tray,para(L('The whole set is yours. Pick a favorite to keep in mind.','Hai trovato tutte le spille. Qual è la tua preferita?')),
        onwards(),btn(L('Hide them again','Nascondile di nuovo'),()=>{s.pin=0;save();treasure()}));
      center();return;
    }
    const [loc,symbol,en,italian,x,y]=items[s.pin];
    const hint=btn(L('Show me','Mostrami dov’è'),()=>{pin.classList.add('tr-found');pin.focus()});
    const name=L(en,italian);
    sceneView(loc,(s.pin+1)+' / 5  ·  '+name,L('Look for a little gold brooch. Touch it to keep it.','Cerca la spilla dorata e toccala per prenderla.'),
      [hint,btn(L('Leave the hunt','Esci dalla caccia'),()=>advance(false))],17,menu);
    pin.className='tr-medal';pin.textContent=symbol;pin.setAttribute('aria-label',L('Collect ','Raccogli la spilla · ')+name);
    pin.style.left=x*100+'%';pin.style.top=(innerHeight<520?y*.46+.12:y)+'%';pin.hidden=false;
    pin.onclick=()=>{sound('key');s.pin++;save();treasure()};
  }
  function ballroom(){
    const tracks=[['valzer',L('Slow waltz','Valzer lento')],['fox','Foxtrot'],['salone',L('Italian lounge','Salotto italiano')]];
    const status=e('p','tr-p',L('Choose a piece to hear in the ballroom.','Scegli un brano da ascoltare nel salone delle feste.'));
    status.setAttribute('role','status');
    const disc=e('div','tr-disc');disc.append(e('span','','Italia'));content.append(disc,h(L('Orchestra on board','Orchestra di bordo')),status);
    const buttons=tracks.map(([k,name],i)=>btn(name,async()=>{
      s.music=true;save();sound('paper');mute(false);
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
      status.textContent=name+' …';const ok=await score.tune(k);
      if(!status.isConnected||buttons[i].getAttribute('aria-pressed')!=='true')return;
      disc.classList.toggle('tr-spin',ok);
      status.textContent=ok?name:L('Audio is unavailable. You can still look around.','Audio non disponibile. Puoi comunque guardarti intorno.');
      if(ok)note('The ballroom · '+['Waltz','Foxtrot','Italian lounge'][i],'Il salone · '+['Valzer','Foxtrot','Salotto italiano'][i]);
    }));
    content.append(actions(...buttons),actions(btn(L('See the dance floor','Guarda la pista'),()=>look('ballroom')),
      btn(L('Stop music','Ferma la musica'),()=>{
        score.endTrack();disc.classList.remove('tr-spin');buttons.forEach(b=>b.setAttribute('aria-pressed',false));
        status.textContent=L('The room falls quiet.','Il salone torna silenzioso.');
      })),onwards());
  }

  function arrivalIntro(){
    skip.hidden=true;
    const bulletin=L('Good morning. In a little while we will enter the port of New York.','Signore e signori, buongiorno. Tra poco entreremo nel porto di New York.');
    const announce='Signore e signori, buongiorno. Tra poco entreremo nel porto di New York.';
    const ticket=e('div','tr-mount');
    ticket.append(small(L('Cabin 353  ·  From the bridge','Cabina 353  ·  Dalla plancia')),h(L('Land ahead','Terra in vista')),para('“'+bulletin+'”'));
    if(window.speechSynthesis)ticket.append(btn(L('Hear the Italian announcement','Ascolta l’annuncio'),()=>{mute(false);score.speak(announce,'it-IT')}));
    const tune=btn('',()=>{s.music=!s.music;save();tuneLabel()});
    function tuneLabel(){tune.textContent=s.music?L('Music on','Musica attiva'):L('Music off','Senza musica');tune.setAttribute('aria-pressed',s.music)}
    tuneLabel();
    content.append(ticket,para(L('Walk out on deck for the approach to New York. The view changes over about a minute. Pause anywhere.','Esci sul ponte e guarda la nave avvicinarsi a New York. La scena dura circa un minuto. Puoi fermarti quando vuoi.')),
      btn(L('Step out on deck','Esci sul ponte'),playArrival,'tr-main'),actions(tune,btn(L('Go straight to the harbor','Vai subito al porto'),()=>harbor(1))));
    content.append(small(L('An imagined arrival in the early 1960s. The distances and skyline are simplified.','Un arrivo immaginario nei primi anni Sessanta. Distanze e profilo della città sono semplificati.')));
    if($('shipAnnouncements').checked)score.speak(announce,'it-IT')
  }
  function collectArrival(){
    s.page='arrival';s.last=true;note('New York · Our first morning in port','New York · La prima mattina in porto');mark();
  }
  function playArrival(){
    score.cancel();if(s.music&&!audio.muted)score.tune('approach');
    let seconds=0,cut=-1,whistle=false;
    const pause=btn(L('Pause','Pausa'),()=>{
      paused=!paused;pause.textContent=paused?L('Resume','Riprendi'):L('Pause','Pausa');
      if(paused)score.endTrack();else if(s.music&&!audio.muted)score.tune('approach',seconds);
    });
    const next=btn(L('Next view','Vista successiva'),()=>{seconds=[20,42,62][cut]??62;paused=false;pause.textContent=L('Pause','Pausa');if(s.music&&!audio.muted&&seconds<62)score.tune('approach',seconds);roll(0)});
    const finale=btn(L('My arrival postcard','La mia cartolina'),()=>{collectArrival();album()},'tr-main');
    const views=[['harbor',L('Through the morning mist','Tra le nebbie del mattino')],['liberty',L('The Statue of Liberty','La Statua della Libertà')],['skyline',L('Manhattan comes into view','Appare Manhattan')]];
    function roll(dt){
      if(paused)return;
      seconds+=dt;
      if(seconds>=62){harbor(1);return}
      const i=seconds<20?0:seconds<42?1:2;
      if(i!==cut){
        cut=i;const [loc,text]=views[i];
        sceneView(loc,text,'',[pause,next,finale],7,()=>go('arrival'));
        if(!calm())deck.animate?.([{opacity:.15},{opacity:1}],{duration:680});
      }
      p.arrival=calm()?[.2,.65,.98][cut]:seconds/62;
      p.hour=6.5+seconds*.032;strip.textContent='New York  ·  '+clockText(p.hour);
      if(!whistle&&seconds>34){score.horn();whistle=true}
    }
    tick=roll;roll(0);
  }
  function harbor(fraction=1){
    tick=null;paused=false;score.stop();collectArrival();
    const panoramas=[['harbor',.24,L('Upper Bay','Baia di New York')],['liberty',.68,L('Liberty','La statua')],['skyline',1,'Manhattan']];
    const show=f=>{
      const place=panoramas.find(r=>r[1]===f)||panoramas[2];p.arrival=f;
      sceneView(place[0],place[2],L('Stay as long as you like. Drag to look around.','Resta quanto vuoi. Trascina per guardarti intorno.'),
        [...panoramas.filter(a=>a!==place).map(r=>btn(r[2],()=>show(r[1]))),zoom(),btn(L('My postcard','La mia cartolina'),album,'tr-main')],8.5,album);
    };
    show(fraction);
    const farewell='Ogni viaggio finisce, ma i ricordi restano.';
    const text=deck.querySelector('.tr-scene-copy p');
    text.textContent=it?farewell:farewell+'  ·  Every journey ends, but the memories remain.';
    text.classList.add('cv-farewell');
    const goodbye='Signore e signori, benvenuti a New York. Il comandante e l’equipaggio vi ringraziano per aver viaggiato con noi. '+farewell;
    if($('shipAnnouncements').checked)score.speak(goodbye,'it-IT');
    if(window.speechSynthesis)deck.querySelector('.tr-actions').append(btn(L('Hear the farewell','Ascolta il saluto'),()=>{mute(false);score.speak(goodbye,'it-IT')}));

  }
  function album(){
    tidy();part='album';titlebar();skip.hidden=true;
    document.body.classList.add('tr-print');
    cardAt(L('My crossing','La mia traversata'),'Genova  ·  New York',s.last?'skyline':'wake',8);
    if(s.last)p.arrival=1;
    const leaf=e('div','tr-mount tr-book');
    leaf.append(picture(s.last?'newyork':'sailing',s.last?'New York':'Leonardo da Vinci'),small(L('Illustrated postcard · Italian Line','Cartolina illustrata · Italia Navigazione')),
      h(s.last?L('Greetings from New York','Saluti da New York'):L('Greetings from the Atlantic','Saluti dall’Atlantico')),para(s.last?
        L('We saw the city rise out of the mist. I wanted you beside me at the rail.','Abbiamo visto la città spuntare dalla nebbia. Avrei voluto averti accanto alla ringhiera.'):
        L('The water goes on forever. Here are a few things I want to remember.','Il mare sembra infinito. Ecco le cose che voglio ricordare.')));
    for(const r of route){
      const k=r[0];if(!s.notes[k]&&!s.seen.includes(k))continue;
      const entry=e('div','tr-entry');
      entry.append(e('b','',clockText(r[1])),e('span','',s.notes[k]?.[it?1:0]||label(r)));leaf.append(entry);
    }
    leaf.append(e('p','tr-sign','A bordo della Leonardo da Vinci'));
    content.append(leaf);
    if(s.last)content.append(btn(L('Explore New York Harbor','Esplora il porto di New York'),()=>harbor(1),'tr-main'),
      btn(L('Walk on deck in port','Passeggia sul ponte in porto'),()=>{exit();toPort()}));
    else content.append(btn(L('Continue my day','Continua la giornata'),()=>go(s.page),'tr-main'));
    content.append(actions(btn(L('Print postcard & album','Stampa cartolina e album'),()=>window.print()),
      btn(s.last?L('Replay arrival','Rivedi l’arrivo'):L('Go to New York','Vai a New York'),()=>go('arrival'))),
      btn(L('Back to the itinerary','Torna alle tappe'),menu));
    if(s.last)content.append(btn(L('Take another crossing','Fai un’altra traversata'),resetPrompt));
    center();
  }
  function mute(value){
    audio.setMuted(value);if(value)score.cancel();
    $('tr-quiet').textContent=value?L('Sound off','Audio spento'):L('Sound on','Audio attivo');
    $('tr-quiet').setAttribute('aria-pressed',String(!value));
  }
  function sizeButton(){
    shell.classList.toggle('tr-large',s.large);
    $('tr-size').setAttribute('aria-pressed',String(s.large));
    $('tr-size').textContent=s.large?'A−':'A+';
    $('tr-size').setAttribute('aria-label',s.large?L('Standard text','Testo normale'):L('Larger text','Testo più grande'));
  }
  $('tr-quiet').onclick=()=>{mute(!audio.muted);audio.resume?.()};
  $('tr-size').onclick=()=>{s.large=!s.large;sizeButton();save()};
  $('tr-close').textContent='Menu';$('tr-close').title=L('Main menu','Menu principale');$('tr-close').onclick=exit;
  $('tr-open').onclick=()=>launch();$('tr-open').disabled=false;
  $('tr-album-link').onclick=()=>launch('archive');
  $('tr-album-link').textContent=L('Open the historical photo album','Apri l’album delle foto d’epoca');
  shell.setAttribute('aria-label','La Traversata');
  function keydown(event){
    if(!active)return;
    if(event.key==='Escape'){event.preventDefault();if(scenicBack)scenicBack();else if(part==='menu')exit();else menu();return}
    if(event.key==='Tab'){
      const all=[...shell.querySelectorAll('button,a,summary,input,textarea,select,[tabindex="0"]')].filter(el=>!el.disabled&&el.getClientRects().length);
      const start=all[0],last=all.at(-1);
      if(event.shiftKey&&(!all.includes(document.activeElement)||document.activeElement===start)){event.preventDefault();last?.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();start?.focus()}
    }
    if(mode==='scene'&&event.key.startsWith('Arrow')&&s.page!=='hunt'){
      stage.drag(({ArrowRight:1,ArrowLeft:-1}[event.key]||0)*.06,({ArrowDown:1,ArrowUp:-1}[event.key]||0)*.05);event.preventDefault();
    }
  }
  let drag;
  shell.addEventListener('pointerdown',event=>{
    if(mode!=='scene'||event.target.closest('button,#tr-top,#tr-deck')||s.page==='hunt')return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};shell.setPointerCapture?.(event.pointerId);
  });
  shell.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId||mode!=='scene')return;
    stage.drag((event.clientX-drag.x)*.003,(event.clientY-drag.y)*.003);
    drag.x=event.clientX;drag.y=event.clientY;
  });
  for(const k of ['lostpointercapture','pointercancel','pointerup'])shell.addEventListener(k,()=>{drag=null});
  welcome();
  return {launch,exit,keydown,get active(){return active},get moving(){return mode==='scene'&&!paused},
    get outside(){return ['wake','sunset','sunrise','moon','stern','skyline','dolphins','harbor','liberty','pool','ships','gulls'].includes(p.key)},
    step(dt){if(tick)tick(dt)},before:stage.before,aim:stage.aim,
    rain(density){score.shower(density*(p.key==='promenade'?.42:1))},
    stopSpeech:score.cancel};
}

