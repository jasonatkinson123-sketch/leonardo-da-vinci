import {FACT_SOURCES} from './facts-data.js';
import {passengerNews} from './passenger-news.js';
import {liner, aperitivo, espresso, stateroom, chart, dial} from './passenger-art.js';

// Keep the optional experiences separate from the existing questions and walk.
const KEY = 'leonardo-da-vinci.passenger.v1';
const lengths = [1,3,1,3,3,1,2,2];
const views = ['foyer','dining','bar','reading','cabin','portofino','binoculars','pool'];
const inRange = (x,end) => Number.isInteger(x) && x >= 0 && x <= end;
function restore(data={}) {
  const state = {
    completed:lengths.map((_,i)=>data?.completed?.[i]===true),
    page:lengths.map((end,i)=>inRange(data?.page?.[i],end)?data.page[i]:0),
    message:typeof data?.message==='string'?data.message.slice(0,320):'',
    ticket:data?.ticket===true, towel:data?.towel===true
  };
  for (const [key,last] of Object.entries({dish:1,sweet:1,drink:1,news:7,card:2,packed:1,coffee:1,photo:2,order:2,chair:1})) {
    state[key]=inRange(data?.[key],last)?data[key]:null;
  }
  // A truncated save should always reopen on an actionable page.
  if (!state.ticket) state.page[0]=0;
  if (state.dish===null) state.page[1]=0;
  if (state.page[1]===3 && state.sweet===null) state.page[1]=2;
  if (state.drink===null) state.page[2]=0;
  if (state.card===null && state.page[3]>1) state.page[3]=1;
  if (state.packed===null && state.page[4]===3) state.page[4]=2;
  if (state.coffee===null) state.page[5]=0;
  if (state.chair===null) state.page[7]=0;
  if (!state.towel && state.page[7]===2) state.page[7]=1;
  return state;
}

function el(tag,cls='',text) {
  const node=document.createElement(tag);
  if (cls) node.className=cls;
  if (text!==undefined) node.textContent=text;
  return node;
}
function art(markup,cls='') {
  const box=el('div','pa-art '+cls);
  box.setAttribute('aria-hidden','true');
  box.innerHTML=markup;
  return box;
}
function picture(index,cls='') {
  return el('span','pa-print pa-picture-'+index+' '+cls);
}
function plate(index) {
  return el('span','pa-dish pa-dish-'+index);
}
function action(label,callback,cls='') {
  const b=el('button','pa-btn '+cls,label);
  b.type='button';
  b.addEventListener('click',callback);
  return b;
}
function link(label,id,url) {
  const a=el('a','pa-link',label+' ↗');
  a.href=url??FACT_SOURCES[id].url;
  a.target='_blank'; a.rel='noopener noreferrer';
  return a;
}
function ticket(stamped,t) {
  const slip=el('div','pa-slip');
  const info=el('div','pa-info');
  info.append(el('span','pa-caption','T/N  ·  Italia'),el('strong','pa-liner','Leonardo da Vinci'),art(liner()));
  const stub=el('div','pa-stub');
  stub.append(el('span','',t('Cabin','Cabina')),el('strong','','353'),el('span','',t('Upper Deck','Ponte Superiore')));
  slip.append(info,stub);
  if (stamped) slip.append(el('span','pa-stamp','IMBARCO'));
  return slip;
}

export function createActivities({italian=false,play=()=>{},look=()=>{},onChange=()=>{}}={}) {
  const t=(en,it)=>italian?it:en;
  let s=restore(),writable=true,messageDraft=null;
  try {
    const data=JSON.parse(globalThis.localStorage.getItem(KEY));
    if (data?.v===1) s=restore(data);
    else if(data?.v)writable=false;
  } catch { /* Storage may be disabled, or a previous record corrupt. */ }
  function save() {
    if(!writable)return;
    try {globalThis.localStorage.setItem(KEY,JSON.stringify({v:1,...s}));}
    catch {writable=false;}
  }
  const sound=id=>{try{play(id);}catch{/* Optional sound must never block the next screen. */}};
  const dishes=[t('Risotto Ambrosiana','Risotto all’Ambrosiana'),t('Fusilli Bolognaise','Fusilli alla bolognese'),t('Chocolate pie','Torta al cioccolato'),t('Margaret cake','Torta Margherita')];
  const drinks=[t('Sparkling orange','Aranciata frizzante'),t('Lemon soda','Limonata frizzante')];
  const coffees=['Espresso',t('Caffè macchiato','Macchiato')];
  const mementos=[t('Embroidered handkerchief','Fazzoletto ricamato'),t('Fountain pen','Penna stilografica')];
  const orders=[t('Slow ahead','Avanti adagio'),t('Half ahead','Avanti mezza'),t('Full ahead','Avanti tutta')];
  const seats=[t('By the pool','Vicino alla piscina'),t('Facing the wake','Verso la scia')];
  const pictures=[t('The foyer','Il vestibolo'),'Ristorante Capri',t('The wake','La scia')];
  const places=[t('Purser’s desk','Ufficio del commissario'),'Ristorante Capri','Grande Bar',t('Writing room','Sala di scrittura'),t('Cabin 353','Cabina 353'),'Veranda Portofino',t('The bridge','Ponte di comando'),'Lido'];
  const lookLabels=italian?['Guarda il vestibolo','Siediti al finestrino','Guarda il bar','Siediti alla scrivania','Guarda la cabina','Siediti in veranda','Usa il binocolo','Siediti a bordo piscina']:['See the foyer','Sit by the window','Look around the bar','Sit at the desk','See the cabin','Sit on the veranda','Use the binoculars','Sit by the pool'];
  const alternative=t('Choose again','Scegli di nuovo');
  const note=()=>s.message.trim() || (s.dish===1
    ?t('I ordered the fusilli. When I read “Bolognaise” on the English menu I thought of Bologna, and then of you.','Ho scelto i fusilli. Leggendo «Bolognaise» sul menù in inglese ho pensato a Bologna e poi a te.')
    :s.dish===0?t('I had risotto by the window. By the time I finished, the sun had crossed the whole tablecloth.','Ho mangiato il risotto vicino al finestrino. Quando ho finito, il sole aveva attraversato tutta la tovaglia.')
    :t('The horizon is a fine blue line today. I wish you could sit here beside me and see it.','Oggi l’orizzonte è una sottile linea azzurra. Vorrei tanto che fossi qui accanto a me per vederla.'));
  const signature=t('With love from the Atlantic','Un abbraccio dall’Atlantico');
  function postcard(){
    const wrap=el('div','pa-card');
    wrap.append(picture(s.card),el('div','pa-rule',pictures[s.card]+'  ·  Leonardo da Vinci'),
      el('div','pa-letter pa-say',note()),el('div','pa-sign pa-say',signature));
    return wrap;
  }
  const news=passengerNews(t);
  function mount(container,index,done) {
    if(!inRange(index,7))return;
    const root=el('section','pa');root.dataset.noTranslate='';
    container.append(root);
    function draw(changed=false) {
      const page=s.page[index],final=page===lengths[index];
      const sheet=el('div','pa-paper');
      const title=el('h3','pa-title'); title.tabIndex=-1;
      sheet.append(el('div','pa-caption',places[index]),title);
      const add=(...nodes)=>sheet.append(...nodes);
      const copy=str=>add(el('p','pa-text pa-say',str));
      const fine=str=>add(el('p','pa-fine',str));
      function go(to,patch={},fx='paper'){
        if(sheet.parentNode!==root)return;
        Object.assign(s,patch); s.page[index]=to; save();
        onChange();sound(fx);draw(true);
      }
      const primary=(label,to,patch,fx)=>add(action(label,()=>go(to,patch,fx),'pa-main pa-say'));
      function options(labels,key,to,fx) {
        const group=el('div','pa-options');
        labels.forEach((label,i)=>{
          const b=action(label,()=>go(to,{[key]:i},fx),'pa-say');
          if(s[key]===i)b.setAttribute('aria-pressed','true');
          group.append(b);
        });
        add(group);
      }
      const again=(to=0,label=alternative)=>add(action(label,()=>go(to),'pa-again'));
      switch(index) {
        case 0:
          title.textContent=page?t('Welcome aboard','Benvenuti a bordo'):t('Your passage ticket','Il tuo biglietto di viaggio');
          add(ticket(page===1,t));
          if(page===0){
            copy(t('A cream ticket waits beside the brass stamp.','Accanto al timbro d’ottone c’è un biglietto color avorio.'));
            primary(t('Stamp my ticket','Timbra il biglietto'),1,{ticket:true},'stamp');
          } else {
            copy(t('Cabin 353 on Upper Deck is yours. Look for that number when you unpack.','La cabina 353 sul Ponte Superiore è tua. Ricorda il numero quando andrai a disfare la valigia.'));
          }
          break;
        case 1:{
          const sweet=page>=2;
          title.textContent=[t('What would you like?','Che cosa gradisci?'),dishes[s.dish],t('And for dessert?','E per dolce?'),dishes[2+s.sweet]][page];
          if(page===0||page===2){
            copy(t('From the first-class luncheon menu of 1 July 1963.','Dal menù di prima classe del 1° luglio 1963.'));
            const group=el('div','pa-food');
            for(const i of [0,1]){
              const d=i+(sweet?2:0);
              const b=action('',()=>go(page+1,sweet?{sweet:i}:{dish:i,sweet:null},'cup'),'pa-order pa-say');
              b.append(plate(d),el('span','pa-dish-name',dishes[d]));
              group.append(b);
            }
            add(group);
            if(sweet)again(0,t('Back to first courses','Torna ai primi'));
            else add(link(t('See the historic menu','Vedi il menù storico'),'nypl-july-1963-a'));
          } else {
            const served=el('div','pa-served');
            served.append(plate(sweet?2+s.sweet:s.dish)); add(served);
            if(sweet){
              copy(t('Your lunch menu is in your album.','Il menù del tuo pranzo è nell’album.'));
              again(0,t('Choose another lunch','Cambia il pranzo'));
            }else{
              if(s.dish===1)copy(t('In Bologna, which pasta would you serve with ragù?','A Bologna, con che pasta serviresti il ragù?'));
              else copy(t('A spoonful of golden rice, a little sunshine and an ocean view.','Un cucchiaio di riso dorato, un raggio di sole e il mare oltre il vetro.'));
              primary(t('See the desserts','Guarda i dolci'),2);
              again();
            }
          }
          break;
        }
        case 2:
          title.textContent=page?drinks[s.drink]:t('An aperitivo on ice','Un aperitivo con ghiaccio');
          add(art(aperitivo(page?s.drink:null)));
          if(!page) {
            copy(t('Choose a citrus drink to pour over the ice.','Scegli una bibita agli agrumi da versare sul ghiaccio.'));
            options(drinks,'drink',1,'glass');
          } else {
            copy(s.drink===0?t('A curl of orange peel and a last splash of soda. Salute!','Un ricciolo di scorza d’arancia e un ultimo spruzzo di soda. Salute!'):t('The bubbles catch the light as a slice of lemon settles on the rim.','Le bollicine brillano alla luce e una fetta di limone si posa sul bordo.'));
            again();
          }
          break;
        case 3:{
          const day=s.news??0;
          if(page===0){
            title.textContent=t('The shipboard paper','Il giornale di bordo');
            const print=el('div','pa-news');
            print.append(el('div','pa-newsline',t('From the archives','Dagli archivi')+'  ·  '+(day+1)+' / '+news.length),el('strong','pa-say',news[day].title),el('p','pa-say',news[day].body));
            add(print);
            const paging=el('div','pa-options');
            paging.append(action(t('Previous','Indietro'),()=>go(0,{news:(day+news.length-1)%news.length}),'pa-page'),
              action(t('Next story','Avanti'),()=>go(0,{news:(day+1)%news.length}),'pa-page'));
            add(paging);
            primary(t('Write a postcard','Scrivi una cartolina'),1);
            fine(t('Stories assembled for your voyage.','Storie raccolte per il tuo viaggio.'));
            add(link(news[day].label,null,news[day].url));
          }else if(page===1){
            title.textContent=t('Choose a view for your card','Scegli una cartolina');
            const group=el('div','pa-photos');
            pictures.forEach((label,i)=>{
              const b=action('',()=>go(2,{card:i}),'pa-photo pa-say');
              b.append(picture(i),el('span','',label));group.append(b);
            });
            add(group);again(0,t('Read the paper','Leggi il giornale'));
          }else if(page===2){
            title.textContent=t('A few words for home','Due righe a casa');
            const writing=el('label','pa-writing');
            const text=el('textarea');
            text.maxLength=320;text.rows=4;
            text.value=messageDraft??note();
            text.addEventListener('input',()=>{messageDraft=text.value;s.message=text.value.trim();save();});
            writing.append(el('span','pa-say',t('Keep these words or write your own.','Puoi tenere queste parole o scrivere un tuo messaggio.')),text);
            add(writing);
            fine(t('For your album on this device. Nothing is sent.','Per il tuo album su questo dispositivo. Non verrà spedita.'));
            primary(t('Keep my postcard','Conserva la cartolina'),3,{card:s.card},'stamp');
            again(1,t('Change the picture','Cambia immagine'));
          }else{
            title.textContent=t('Your postcard','La tua cartolina');
            add(postcard());
            again(2,t('Edit my postcard','Modifica la cartolina'));
          }
          break;
        }
        case 4:
          title.textContent=[t('A turn of the key','Un giro di chiave'),t('Your suitcase','La tua valigia'),t('What will you take on deck?','Che cosa porti sul ponte?'),mementos[s.packed]][page];
          add(art(stateroom(page)));
          if(page===0)primary(t('Unlock the cabin','Apri la cabina'),1,{},'key');
          if(page===1)primary(t('Open my suitcase','Apri la valigia'),2,{},'key');
          if(page===2)options(mementos,'packed',3,'cloth');
          if(page===3){
            copy(s.packed?t('The blue ink is just the colour of the sea beyond the glass.','L’inchiostro blu ha proprio il colore del mare oltre il vetro.'):t('One tiny red carnation, embroidered in the corner by hand.','Un piccolo garofano rosso ricamato a mano in un angolo.'));
            again(2);
          }
          break;
        case 5:{
          title.textContent=page?coffees[s.coffee]:t('Coffee on the veranda','Un caffè in veranda');
          if(!page){
            add(art(espresso(false)));options(coffees,'coffee',1,'cup');
          }else{
            const gallery=s.photo??0;
            const photos=['Veranda Portofino',pictures[0],pictures[1]];
            if(!gallery)add(art(espresso(s.coffee===1)));
            else add(picture(gallery-1));
            copy(t('While the coffee cools, take a look at the ship through a photographer’s eyes.','Mentre il caffè si raffredda, guarda la nave con gli occhi di un fotografo.'));
            add(link(t('Historic photo','Foto storica')+' · '+photos[gallery],['portofinoDesign','foyerPhoto','capriPhoto'][gallery]));
            fine(t('Illustration above. The link opens the Genoa museum archive.','Qui sopra vedi un’illustrazione. Il collegamento apre l’archivio dei Musei di Genova.'));
            add(action(t('Next view','Prossima veduta')+' · '+photos[(gallery+1)%3],()=>go(1,{photo:(gallery+1)%3}),'pa-again'));
            again(0,t('Change my coffee','Cambia caffè'));
          }
          break;
        }
        case 6:
          if(page<2){
            title.textContent=t('A point on the Atlantic','Un punto nell’Atlantico');
            add(art(chart(page===1)));
            if(!page){
              copy(t('Place the ship on this imaginary line of passage.','Segna la posizione della nave lungo questa rotta immaginaria.'));
              primary(t('Mark our position','Segna la posizione'),1,{},'stamp');
            }else{
              copy(t('The bow points west. The dotted line ahead leads toward America.','La prua è rivolta a ovest. La linea tratteggiata porta verso l’America.'));
              primary(t('Try the engine telegraph','Prova il telegrafo di macchina'),2);
            }
          }else{
            title.textContent=t('Engine telegraph','Telegrafo di macchina');
            add(art(dial(s.order,italian)));
            if(s.order===null)copy(t('Send a practice order to the engine room.','Invia un ordine di prova alla sala macchine.'));
            else copy(t('Order acknowledged','Ordine ricevuto')+' · '+orders[s.order]);
            options(orders,'order',2,'bell');
            again(1,t('See the chart','Rivedi la carta'));
          }
          break;
        case 7:{
          title.textContent=page===0?t('Choose a deck chair','Scegli una sdraio'):seats[s.chair];
          const view=picture(2,'pa-chairs');
          if(page) view.append(el('span','pa-towel '+(s.chair?'pa-starboard':'pa-port')+(page===2?' pa-unfolded':'')));
          add(view);
          if(!page)options(seats,'chair',1,'cloth');
          if(page===1)primary(t('Unfold my towel','Stendi il telo'),2,{towel:true},'cloth');
          if(page===2){
            copy(t('The chair is yours. Watch the water as long as you like.','La sdraio è tua. Puoi guardare il mare per tutto il tempo che vuoi.'));
            again(0,t('Change chairs','Cambia sdraio'));
          }
          break;
        }
      }
      const controls=el('div','pa-tools');
      const byWake=index===7&&s.chair===1&&page>0;
      const finish=action(final?t('Read the story','Leggi la storia'):t('Skip to the story','Vai subito alla storia'),()=>{
        if(sheet.parentNode!==root||s.completed[index])return;
        s.completed[index]=true; save();onChange();done();
      },final?'pa-main pa-say':'pa-skip');
      const glance=action(byWake?t('Watch the wake','Guarda la scia'):lookLabels[index],()=>{
        save();onChange();look(byWake?'wake':views[index]);
      },'pa-look');
      if(!writable)fine(t('Changes last while this page stays open.','Le modifiche resteranno solo finché la pagina rimane aperta.'));
      controls.append(glance,finish);
      root.replaceChildren(sheet,controls);
      if(changed){
        title.focus({preventScroll:true});
        root.scrollIntoView?.({block:'nearest'});
        if (root.getBoundingClientRect().height>(root.closest('#panel')?.clientHeight||window.innerHeight))sheet.scrollIntoView?.({block:'start'});
      }
    }
    draw();
  }

  function album(container,completed=true) {
    const book=el('section','pa pa-book');book.dataset.noTranslate='';
    const sheet=el('div','pa-paper');
    sheet.append(el('div','pa-caption','Leonardo da Vinci'),el('div','pa-title',t('My day at sea','La mia giornata in mare')));
    if(s.ticket)sheet.append(ticket(true,t));
    if(s.dish!==null){
      const menu=el('div','pa-food');
      for(const choice of [s.dish,s.sweet===null?null:2+s.sweet]){
        if(choice===null)continue;
        const course=el('div','pa-course');course.append(plate(choice),el('span','pa-say',dishes[choice]));
        menu.append(course);
      }
      sheet.append(el('div','pa-rule','Ristorante Capri'),menu);
    }
    const log=el('dl','pa-log');
    for(const [index,key,values] of [[2,'drink',drinks],[4,'packed',mementos],[5,'coffee',coffees],[6,'order',orders],[7,'chair',seats]]){
      if(s[key]!==null)log.append(el('dt','pa-say',places[index]),el('dd','pa-say',values[s[key]]));
    }
    if(log.children.length)sheet.append(log);
    if (s.card!==null)sheet.append(postcard());
    else if(completed)sheet.append(picture(2));
    else if(!s.ticket&&s.dish===null&&!log.children.length)return;
    if(completed){
      sheet.append(el('div','pa-bonvoyage pa-say','Grazie per aver viaggiato con noi.'));
      if(!italian)sheet.append(el('div','pa-translation pa-say','Thank you for sailing with us.'));
    }
    book.append(sheet);
    if(typeof window.print==='function')book.append(action(t('Print this page','Stampa questa pagina'),()=>window.print(),'pa-print-btn'));
    container.append(book);
  }
  return {mount,album,hasDone:index=>s.completed[index]===true,
    replay(index){if(!inRange(index,7))return;s.completed[index]=false;s.page[index]=0;save();},
    reset(){s=restore(); messageDraft=null;save();}
  };
}
