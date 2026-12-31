// Personal, local passenger keepsakes. The letters, radio programmes and day
// in the cabin are original fiction. The dining room cites the menus by date.
import { MENUS } from './facts-data.js';
const KEY='leonardo-da-vinci.life.v1';
const skip=4;
const bounded=(n,max,otherwise=0)=>Number.isInteger(n)&&n>=0&&n<=max?n:otherwise;
const text=v=>typeof v==='string'?v.slice(0,560):'';
const pick=(items,n,max)=>bounded(items?.[n],max,-1);
function restore(){
  let raw={},writable=true;
  try{
    const stored=JSON.parse(globalThis.localStorage.getItem(KEY));
    if(stored?.version===1)raw=stored;
    else if(stored?.version)writable=false;
  }catch(error){writable=error instanceof SyntaxError;}
  const meal=id=>({
    courses:courses[id].map(([,items],i)=>{
      const n=pick(raw[id]?.courses,i,skip);
      return n===skip||n<items.length?n:-1;
    }),
    step:bounded(raw[id]?.step,5),
    started:raw[id]?.started===true, served:raw[id]?.served===true,
    candle:raw[id]?.candle===true
  });
  const state={
    version:1,bag:raw.bag===true,unpacked:raw.unpacked===true,wear:bounded(raw.wear,1,-1),
    lamp:raw.lamp===true,curtain:raw.curtain!==false,tuning:bounded(raw.tuning,2),
    cabin:bounded(raw.cabin,5,-1),breakfast:[1,1,1].map((m,i)=>pick(raw.breakfast,i,m)),
    tray:raw.tray===true,post:bounded(raw.post,5),correspondence:bounded(raw.correspondence,5),
    opened:raw.opened===true,picture:bounded(raw.picture,5,-1),reply:text(raw.reply),
    recollection:text(raw.recollection),greeting:bounded(raw.greeting,2,-1),
    lunch:meal('lunch'),dinner:meal('dinner')
  };
  if(!state.bag)state.unpacked=false;
  if(!state.unpacked)state.wear=-1;
  if(state.breakfast.includes(-1))state.tray=false;
  if(state.correspondence===5&&state.greeting<0&&!state.reply.trim()&&!state.recollection.trim())state.correspondence=4;
  for(const m of [state.lunch,state.dinner]){
    if(m.courses.every(n=>n===skip))m.courses[4]=-1;
    const pending=m.courses.indexOf(-1);
    if(pending>=0&&m.step>pending){m.step=pending;m.served=false;}
    if(m.step===5||m.courses[m.step]<0||m.courses[m.step]===skip)m.served=false;
  }
  return {state,writable};
}

const stations=[
 [
  ['Morning market','Il mercato del mattino'],
  ['Good morning from the ship’s radio. A postcard arrives from Bologna. Under the porticoes, the stallholders are weighing the first cherries of the day. The greengrocer folds a twist of brown paper and slips in two more for the walk home.','Buongiorno dalla radio di bordo. Ci arriva una cartolina da Bologna. Sotto i portici si pesano le prime ciliegie della giornata. L’ortolano chiude il cartoccio di carta paglia, poi ne infila altre due per la strada.']
 ],
 [
  ['From the kitchen','La voce della cucina'],
  ['Today in our little kitchen, a listener asks how to tell when a sheet of pasta is thin enough. My aunt held it up to the window. “When you can see the geraniums,” she would say, “you can put down the rolling pin.”','Oggi in cucina una signora ci chiede come capire quando la sfoglia è abbastanza sottile. Mia zia la sollevava davanti alla finestra. «Quando vedi i gerani», diceva, «puoi mettere giù il matterello».']
 ],
 [
  ['A letter at dusk','Una lettera al tramonto'],
  ['Good evening to those out on deck and those already in their cabins. A passenger writes, “I tied a blue ribbon around the letters I brought from home. This evening the sea was just that shade of blue.” Good night from the Atlantic.','Buonasera a chi è sul ponte e a chi è già in cabina. Ci scrive una passeggera. «Ho legato con un nastro azzurro le lettere che ho portato da casa. Stasera il mare era proprio di quell’azzurro». Buonanotte dall’Atlantico.']
 ]
];
const cities=[
 ['Bologna','Bologna','1958','We walked all the way to Piazza Maggiore in the rain. Under the porticoes, you carried your good shoes in a paper bag. We still got to the dance before the band.','Siamo arrivate fino a Piazza Maggiore sotto la pioggia. Sotto i portici tenevi le scarpe buone in un sacchetto di carta. Al ballo siamo arrivate prima dell’orchestra.'],
 ['Venice','Venezia','1959','The vaporetto pulled away as the clock struck six. A boy kept waving a white handkerchief from the landing. From the boat it looked like a little sail.','Il vaporetto è partito alle sei in punto. Sul pontile un ragazzo continuava a salutare con un fazzoletto bianco. Dal battello sembrava una piccola vela.'],
 ['Florence','Firenze','1957','I bought a marbled notebook by the Arno. The first page has the address of our little hotel, the second a recipe for the beans we had there.','Ho comprato un quaderno di carta marmorizzata vicino all’Arno. Sulla prima pagina c’è l’indirizzo della nostra pensione, sulla seconda la ricetta dei fagioli che ci hanno servito.'],
 ['Rome','Roma','1960','There was only one photograph left on the roll. We saved it for the last evening and used it on the whole family sitting on the steps, eating ice cream.','Nel rullino era rimasta una sola posa. L’abbiamo tenuta per l’ultima sera e abbiamo fotografato tutta la famiglia sui gradini, con il gelato in mano.'],
 ['Naples','Napoli','1959','Down at the waterfront, the tailor had put a radio in the window. Someone turned up the volume and half the street stopped to listen to the final minutes of the match.','Sul lungomare il sarto aveva messo una radio alla finestra. Qualcuno ha alzato il volume e mezza strada si è fermata ad ascoltare gli ultimi minuti della partita.'],
 ['Genoa','Genova','1960','From the train we caught sight of the sea between two buildings. We ran from one window to the next, trying to guess which funnel was ours.','Dal treno abbiamo intravisto il mare fra due palazzi. Correvamo da un finestrino all’altro cercando di indovinare quale fosse il fumaiolo della nostra nave.']
];
const letter=[
 ['My dear,','Carissima,'],
 ['On Sunday we took our usual walk to Piazza Maggiore. At the corner I stopped and waited. You know how you always fell behind to look at the hats in the window. For a moment I forgot you were at sea.','Domenica abbiamo fatto il solito giro fino a Piazza Maggiore. All’angolo mi sono fermata ad aspettarti. Ti ricordi che restavi sempre indietro a guardare i cappelli in vetrina? Per un attimo mi ero dimenticata che eri in mezzo al mare.'],
 ['At lunch we squeezed in two more chairs. I put the soup tureen on the table and everyone counted the tortellini, just as we used to. Nobody ever counted the second helpings.','A pranzo abbiamo stretto un po’ le sedie per farci stare altre due persone. Ho messo in tavola la zuppiera e tutti hanno contato i tortellini, proprio come facevamo noi. Al secondo giro però non li contava mai nessuno.'],
 ['When you write, tell me what you can see from your window. I can picture you just there, a cup of coffee in your hand.','Quando mi scrivi, raccontami cosa si vede dal tuo finestrino. Ti immagino proprio lì, con la tazzina di caffè in mano.'],
 ['A hug from Bologna,\nAda','Un abbraccio da Bologna,\nAda']
];
const replies=[
 ['From my window I can see a line of silver where the sea meets the sky. I wish you could sit here beside me.','Dal finestrino vedo un filo d’argento dove il mare incontra il cielo. Vorrei tanto averti qui accanto.'],
 ['They serve the soup in beautiful bowls here. I would give quite a lot for a second helping from your tureen.','Qui servono la minestra in certe scodelle bellissime. Però cosa darei per fare il bis dalla tua zuppiera!'],
 ['When I get home we’ll go and look at those hats again. This time you must promise to try one on.','Quando torno andiamo a rivedere quei cappelli. Stavolta mi devi promettere che ne proverai uno.']
];
const drinks=[['Espresso','Espresso'],['Cappuccino','Cappuccino']];
const breakfast=[
 [['What would you like to drink?','Che cosa vuoi bere?'],drinks],
 [['From the bread basket','Dal cestino del pane'],[['Bread and apricot jam','Pane e confettura di albicocche'],['Warm cornetto','Cornetto caldo']]],
 [['Something alongside','Per accompagnare'],[['Fresh fruit','Frutta fresca'],['Soft-boiled egg','Uovo alla coque']]]
];

// Menus are the existing source-linked transcriptions. A tuple selects one
// dish from the dated document, even when several menus inform one meal.
const byId=id=>MENUS.find(m=>m.id===id);
const gala=byId('gala-1961-07-07'),farewell=byId('farewell-1961-11-15');
const july1=byId('luncheon-1963-07-01'),july2=byId('luncheon-1963-07-02');
const menuOrder=[gala,farewell,july1,july2];
const dates=[['7 July 1961','7 luglio 1961'],['15 November 1961','15 novembre 1961'],['1 July 1963','1° luglio 1963'],['2 July 1963','2 luglio 1963']];
function archival(menu,index,english,italiano,detail,descrizione){
  return {title:[english,italiano],detail:[detail,descrizione],date:dates[menuOrder.indexOf(menu)],source:menu?.sourceId,index};
}
const coffee=[
 {title:['Italian coffee','Caffè italiano'],detail:['A tiny cup and a glass of water to finish.','Una tazzina e un bicchiere d’acqua per finire.']},
 {title:['American coffee','Caffè americano'],detail:['There’s time to linger over a long cup by the window.','C’è tempo per sorseggiare un caffè lungo vicino al finestrino.']}
];
const courses={
 lunch:[
  [['To begin','Per cominciare'],[
    archival(july1,2,'Philadelphia Pepper Pot','Philadelphia Pepper Pot','This American soup shared the page with Italian regional dishes.','Questa zuppa americana compariva sul menù accanto alle specialità regionali italiane.'),
    archival(july2,2,'Mozzarella in carrozza','Mozzarella in carrozza','Cut through the crisp bread while the cheese is still soft.','Taglia il pane croccante finché la mozzarella è ancora filante.')]],
  [['Pasta or rice','Pasta o riso'],[
    archival(july1,0,'Risotto Ambrosiana','Risotto all’ambrosiana','Sunlight from the window catches the edge of the spoon.','La luce del finestrino si riflette sul bordo del cucchiaio.'),
    archival(july1,1,'Fusilli Amatriciana','Fusilli all’amatriciana','The menu offered several different sauces for the same little spirals.','Per queste piccole spirali il menù proponeva diversi condimenti.'),
    // An additional sauce transcribed in the original Capri activity.
    {title:['Fusilli Bolognaise','Fusilli alla bolognese'],date:dates[2],source:july1.sourceId,art:1,detail:['Reading “Bolognaise” brings back the smell of Ada’s ragù. Which pasta did your family serve it with?','Leggi «Bolognaise» e ti torna in mente il profumo del ragù di Ada. A casa tua, con quale pasta si serviva?']},
    archival(july2,0,'Cannelloni alla Sorrentina','Cannelloni alla sorrentina','The menu describes mozzarella, veal, pork and tomato tucked inside the pasta.','Sul menù si leggono gli ingredienti del ripieno. Mozzarella, vitello, maiale e pomodoro.')]],
  [['From the kitchen','Dalla cucina'],[
    archival(july2,1,'Neapolitan beef rolls','Braciole alla napoletana','The recipe on the menu calls for raisins, nuts, aromatics and Parmesan.','Per il ripieno il menù indica uvetta, frutta a guscio, aromi e parmigiano.'),
    archival(july1,3,'Peppers Piedmontese','Peperoni alla piemontese','A lighter choice from the vegetable dishes on the menu.','Un piatto più leggero dalla lista dei contorni.')]],
  [['Dessert','Il dolce'],[
    archival(july1,4,'Margaret cake','Torta Margherita','This is the cake the chef chose for the suggested meal.','È la torta scelta dallo chef per il pranzo consigliato.'),
    archival(july1,5,'Chocolate pie','Torta al cioccolato','A small slice to go with the last of the afternoon light.','Una fettina da gustare alla luce del pomeriggio.'),
    archival(july2,3,'Apple pie','Torta di mele','Does the scent bring back a kitchen you remember?','Il profumo ti fa tornare in mente una cucina che conosci?')]],
  [['Coffee by the window','Caffè al finestrino'],coffee]
 ],
 dinner:[
  [['An evening starter','Per iniziare la serata'],[
    archival(gala,0,'Shrimp cocktail','Cocktail di gamberetti','A seafood starter from a gala dinner aboard the ship.','Un antipasto di mare dalla cena di gala della nave.'),
    archival(gala,1,'Cold Vichyssoise','Vichyssoise fredda','The cold soup arrives in a bowl with a chilled rim.','La zuppa arriva in una tazza dal bordo fresco.')]],
  [['The soup tureen','La zuppiera'],[
    archival(farewell,0,'Tortellini in capon broth','Tortellini in brodo di cappone','Ada’s family counted the tortellini on their first helping. What would happen at your table?','A casa di Ada si contavano i tortellini alla prima porzione. E a casa tua?')]],
  [['The main course','Il secondo'],[
    archival(farewell,1,'Fillet of sole, Caprice','Filetto di sogliola Caprice','The menu preserves the name. The recipe for the sauce remains a mystery.','Sul menù è rimasto il nome. La ricetta della salsa è un piccolo mistero.'),
    archival(gala,2,'Lobster medallions','Medaglioni d’aragosta','Served with rice on the gala menu, which calls the preparation “Kentucky style”.','Il menù di gala li indica «alla Kentucky» e li accompagna con il riso.'),
    archival(farewell,2,'Lamb chops, Marie Antoinette','Costolette d’agnello alla Maria Antonietta','A dish named for a queen at the farewell dinner.','Per la cena di commiato, un piatto con il nome di una regina.')]],
  [['Something sweet','Qualcosa di dolce'],[
    archival(farewell,4,'Baked Alaska','Baked Alaska','A warm coat of meringue around a heart of ice cream.','La meringa calda nasconde un cuore di gelato.'),
    archival(farewell,5,'Cassata Palermitana','Cassata palermitana','A little piece of Sicily on the Atlantic.','Un angolo di Sicilia in mezzo all’Atlantico.'),
    archival(gala,5,'Lemon sherbet','Sorbetto al limone','A spoonful of lemon ice from the gala dinner.','Un cucchiaino di sorbetto dalla cena di gala.')]],
  [['After dinner','Dopo cena'],coffee]
 ]
};

const el=(tag,cls='',content)=>{
 const n=document.createElement(tag);if(cls)n.className=cls;
 if(content!==undefined)n.textContent=content;
 return n;
};
const departments=[
 ['Suitcase','Valigia'],['Wardrobe','Armadio'],['Radio','Radio'],
 ['Bedside lamp','Lampada'],['Porthole','Oblò'],['Room service','Colazione']
];
const outfit=[['Silk scarf','Foulard di seta'],['Wool cardigan','Golfino di lana']];
const cityName=(i,lang)=>cities[i]?.[lang]||'Bologna';
export function mountLife(root,id,api){
 const it=api.it?1:0, L=(en,italian)=>it?italian:en, read=tuple=>tuple[it];
 const {state:s,writable}=restore();
 if(id==='cabin'||id==='breakfast')api.lamp?.(s.lamp);
 let canSave=writable,disposed=false,spoken=false,body,heading;
 const shell=el('section','ldvl');
 shell.dataset.noTranslate='';shell.lang=it?'it':'en';
 root.replaceChildren(shell);
 const save=()=>{
   if(!canSave)return;
   try{globalThis.localStorage.setItem(KEY,JSON.stringify(s));}catch{canSave=false;}
 };
 const stop=()=>{if(spoken){spoken=false;api.speak?.('');}};
 const sound=kind=>{try{if(kind)api.sound?.(kind);}catch{/* Sound is optional. */}};
 const go=(patch={},fx='paper')=>{
   if(disposed)return;
   stop();Object.assign(s,patch);save();sound(fx);draw(true);
 };
 const btn=(label,action,style='')=>{
   const b=el('button','ldvl-btn '+style,label);b.type='button';
   b.addEventListener('click',()=>{if(!disposed&&shell.contains(b))action();});
   return b;
 };
 const group=(...buttons)=>{const g=el('div','ldvl-row');g.append(...buttons);return g;};
 const append=(...nodes)=>body.append(...nodes);
 const main=(label,action)=>btn(label,action,'ldvl-primary');
 const para=(copy,style='')=>append(el('p','ldvl-copy '+style,copy));
 const caption=copy=>para(copy,'ldvl-small');
 function page(kicker,title,style=''){
   body=el('div','ldvl-page '+style);
   heading=el('h3','ldvl-heading',title);heading.tabIndex=-1;
   append(el('div','ldvl-kicker',kicker),heading);
 }
 function pic(set,n,style=''){
   const p=el('span','ldvl-photo ldvl-'+set+' '+style);
   p.setAttribute('aria-hidden','true');
   const cols=set==='capri'?2:3;
   p.style.setProperty('--ldvl-image-x',((n%cols)/(cols-1)*100)+'%');
   p.style.setProperty('--ldvl-image-y',n<cols?'0%':'100%');
   return p;
 }
 function scene(set,n,style=''){append(pic(set,n,'ldvl-scene '+style));}
 function tiles(set,names,onSelect){
   const g=el('div','ldvl-tiles');
   names.forEach((entry,i)=>{
     const button=btn('',()=>onSelect(i),'ldvl-tile');
     button.append(pic(set,i),el('span','ldvl-tile-name',read(entry)));
     g.append(button);
   });
   append(g);
 }
 function choices(entries,index,choose){
   const g=group();
   entries.forEach((v,i)=>{
     const b=btn(read(v),()=>choose(i));
     b.setAttribute('aria-pressed',String(index===i));g.append(b);
   });
   append(g);
 }
 const view=(key,label)=>btn(label,()=>{save();stop();api.look?.(key);});
 function speak(text){
   if(!api.speak)return;
   const status=el('span','ldvl-live');
   status.setAttribute('role','status');
   const play=btn(L('Listen','Ascolta'),()=>{
     stop();spoken=true;
     const ok=api.speak(text);
     if(ok===false){
       spoken=false;
       status.textContent=L('You can read the words here. Audio is unavailable.','Puoi leggere qui il testo. L’audio non è disponibile.');
     }
   });
   const cancel=btn(L('Stop voice','Ferma la voce'),()=>{stop();});
   append(group(play,cancel),status);
 }
 function finish(en,italian){
   if(disposed)return;
   save();stop();
   api.note?.(en,italian);
   api.finish();
 }
 function input(label,key,hint){
   const l=el('label','ldvl-field',label);
   const box=el('textarea','ldvl-entry');
   box.rows=4;box.maxLength=560;box.placeholder=hint;box.value=s[key];
   box.autocomplete='off';box.spellcheck=false;
   box.addEventListener('input',()=>{s[key]=box.value.slice(0,560);save();});
   l.append(box);append(l);
 }
 const backCabin=()=>btn(L('Back to cabin','Torna in cabina'),()=>go({cabin:-1}),'ldvl-back');
 const exitCabin=()=>{
   const item=s.wear<0?null:outfit[s.wear];
   const details=item|| (s.unpacked?['Suitcase unpacked','Valigia disfatta']:s.lamp?['Reading by lamplight','Lettura alla luce della lampada']:['A quiet moment','Un momento di quiete']);
   s.cabin=-1;
   finish('Cabin 353 · '+details[0],'Cabina 353 · '+details[1]);
 };
 const cabinRoom=L('Cabin 353','Cabina 353');
 function cabin(){
   const i=s.cabin;
   if(i===5)return morning();
   if(i===-1){
     page(L('Upper Deck','Ponte Superiore'),cabinRoom,'ldvl-room'+(s.lamp?' ldvl-lit':''));
     para(s.unpacked?L('Your case is tucked away. There’s a little time before you go out on deck.','La valigia è a posto. Hai ancora un po’ di tempo prima di uscire sul ponte.'):L('The steward has left your case beside the bed. Where shall we start?','Lo steward ha lasciato la valigia accanto al letto. Da dove cominciamo?'));
     tiles('cabina',departments,n=>go({cabin:n},n===0||n===1?'key':'paper'));
     const details=[];
     if(s.unpacked)details.push(L('Suitcase unpacked','Valigia disfatta'));
     if(s.wear!==-1)details.push(read(outfit[s.wear]));
     if(s.lamp)details.push(L('Reading light on','Lampada accesa'));
     if(!s.curtain)details.push(L('Curtain closed','Tenda chiusa'));
     if(s.tray)details.push(L('Breakfast served','Colazione servita'));
     if(details.length)caption(details.join(' · '));
     append(group(view('cabin',L('Look around in 3D','Guarda la cabina in 3D')),main(L('End my visit','Concludi la visita'),exitCabin)));
     return;
   }
   page(cabinRoom,read(departments[i]),s.lamp?'ldvl-lit':'');
   if(i===2)return radio();
   if(i===4){
     const window=el('div','ldvl-port'+(s.curtain?'':' ldvl-shut'));
     window.setAttribute('role','img');
     window.setAttribute('aria-label',s.curtain?L('White clouds above the blue Atlantic','Nuvole bianche sull’azzurro dell’Atlantico'):L('Drawn curtain','Tenda chiusa'));
     window.append(pic('cabina',4,'ldvl-port-art'));
     append(window);
     para(s.curtain?L('A circle of sea and a strip of sky. Follow the light along the horizon.','Un cerchio di mare e una striscia di cielo. Segui la luce lungo l’orizzonte.'):L('Behind the curtain the steady wash of the sea goes on.','Dietro la tenda continua lo sciabordio del mare.'));
     append(main(s.curtain?L('Draw the curtain','Chiudi la tenda'):L('Open the curtain','Apri la tenda'),()=>go({curtain:!s.curtain})));
     if(s.curtain)append(view('promenade',L('Sit by a promenade window','Siediti alla finestra della passeggiata')));
   }else if(i===3){
     scene('cabina',3,s.lamp?'ldvl-warm':'ldvl-dim');
     para(s.lamp?L('A slip of folded paper marks a page in the little book.','Un foglietto ripiegato segna la pagina del libriccino.'):L('There’s a book on the bedside table. Turn on the lamp to read a passage.','Sul comodino c’è un libro. Accendi la lampada per leggerne un brano.'));
     if(s.lamp){
       const lines=L('“When the lights went out in the cabins opposite mine, I could see the stars again. For once I left my watch in the drawer.”','«Quando si spensero le luci delle cabine di fronte alla mia, tornai a vedere le stelle. Per una volta lasciai l’orologio nel cassetto.»');
       para(lines,'ldvl-letter');caption(L('A fictional passenger’s notebook','Dal taccuino immaginario di una passeggera'));
       speak(lines);
     }
     append(main(s.lamp?L('Switch off the lamp','Spegni la lampada'):L('Switch on the lamp','Accendi la lampada'),()=>{api.lamp?.(!s.lamp);go({lamp:!s.lamp},'key');}));
   }else if(i===0){
     scene('cabina',0);
     if(!s.bag){
       para(L('A small brass latch holds the leather case shut. A label on the handle still says Bologna.','Una chiusura d’ottone tiene chiusa la valigia di cuoio. Sull’etichetta del manico si legge ancora Bologna.'));
       append(main(L('Open the suitcase','Apri la valigia'),()=>go({bag:true},'key')));
     }else if(!s.unpacked){
       para(L('Under the silk scarf and wool cardigan is a lace handkerchief. A little note is pinned to it.','Sotto il foulard di seta e il golfino di lana c’è un fazzoletto di pizzo. Uno spillo tiene fermo un biglietto.'));
       para(L('“The buttons are in the side pocket. And remember to write. Ada”','«I bottoni sono nella tasca laterale. Ricordati di scrivere. Ada»'),'ldvl-letter');
       append(main(L('Put the clothes away','Riponi i vestiti nell’armadio'),()=>go({unpacked:true,cabin:1})));
     }else{
       para(L('The scarf and cardigan are in the wardrobe. You leave Ada’s note tucked into the lid.','Il foulard e il golfino sono nell’armadio. Lasci il biglietto di Ada nella tasca del coperchio.'));
       append(main(L('Open the wardrobe','Apri l’armadio'),()=>go({cabin:1},'key')));
     }
   }else{
     scene('cabina',1);
     if(!s.unpacked){
       para(L('Two dresses sway on their wooden hangers. Your scarf and cardigan are still in the suitcase.','Due abiti dondolano sulle grucce di legno. Il foulard e il golfino sono ancora in valigia.'));
       append(main(L('Go to the suitcase','Vai alla valigia'),()=>go({cabin:0})));
     }else{
       para(L('What would you like to wear out on deck?','Che cosa vuoi indossare per uscire sul ponte?'));
       choices(outfit,s.wear,x=>go({wear:x}));
       if(s.wear>=0)para(s.wear===0?L('You tie the scarf loosely at the neck, the way Ada showed you.','Annodi il foulard morbido al collo, come ti ha insegnato Ada.'):L('In the pocket you find the spare button, wrapped in tissue.','In tasca ritrovi il bottone di ricambio, avvolto nella carta velina.'),'ldvl-letter');
     }
   }
   append(group(backCabin(),view('cabin',L('Look around in 3D','Guarda la cabina in 3D'))));
 }
 function radio(){
   const n=s.tuning,station=stations[n];
   const scene=pic('cabina',2,'ldvl-scene');
   const scale=el('div','ldvl-tuner');
   scale.setAttribute('aria-hidden','true');
   scale.style.setProperty('--station',n);
   for(const label of ['I','II','III'])scale.append(el('span','',label));
   append(scene,scale);
   caption(L('Choose one of three imaginary programmes.','Scegli fra tre trasmissioni di fantasia.'));
   const g=group();for(const [k,title] of [[0,['Market','Mercato']],[1,['Kitchen','Cucina']],[2,['Evening','Sera']]]){
     const b=btn(read(title),()=>go({tuning:k},'key'));b.setAttribute('aria-pressed',String(k===n));g.append(b);
   }
   append(g,el('h4','ldvl-subhead',read(station[0])));
   speak(read(station[1]));
   para(read(station[1]),'ldvl-letter');append(backCabin());
 }
 function morning(){
   const inside=id==='cabin';
   page(cabinRoom,L('Breakfast in bed','Colazione a letto'));
   const complete=!s.breakfast.includes(-1);
   const summary=lang=>breakfast.map((x,i)=>x[1][s.breakfast[i]]?.[lang]).filter(Boolean);
   scene('cabina',5);
   if(!s.tray){
     caption(L('Room service · An imagined breakfast','Servizio in cabina · Una colazione immaginata'));
     breakfast.forEach(([label,options],i)=>{
       append(el('h4','ldvl-subhead',read(label)));
       choices(options,s.breakfast[i],n=>{
         s.breakfast[i]=n;save();
         for(const [j,b] of [...rows[i].children].entries())b.setAttribute('aria-pressed',String(j===n));
         sound('paper');update();
       });
     });
     const rows=body.querySelectorAll('.ldvl-row');
     const send=main(L('Ring for breakfast','Chiama il servizio in cabina'),()=>{
       if(s.breakfast.includes(-1))return;
       api.hour?.(8);go({tray:true,curtain:true},'bell');
     });
     const reminder=el('p','ldvl-copy ldvl-small');
     reminder.setAttribute('role','status');
     function update(){
       const left=s.breakfast.filter(n=>n<0).length;
       send.disabled=left!==0;
       reminder.textContent=left?L('Choose one item from each pair.','Scegli una voce per ogni coppia.'):L('Your tray is ready to order.','Puoi ordinare la colazione.');
     }
     update();append(reminder,send);
     if(!complete)append(btn(L('Choose the house breakfast','Scegli la colazione della casa'),()=>go({breakfast:[0,0,0]})));
   }else{
     para(L('A soft knock at the door. Your tray has arrived.','Un colpetto alla porta. È arrivato il vassoio.'));
     const list=el('ul','ldvl-list');for(const dish of summary(it))list.append(el('li','',dish));append(list);
     append(group(view('cabin',L('Look around the cabin','Guarda la cabina')),btn(L('Change my order','Modifica la colazione'),()=>go({tray:false}))));
     if(!inside)append(main(L('Keep my breakfast card','Conserva la mia ordinazione'),()=>finish('Cabin breakfast · '+summary(0).join(', '),'Colazione in cabina · '+summary(1).join(', '))));
   }
   if(inside)append(backCabin());
 }
 function bologna(){
   const open=n=>go({correspondence:n});
   const index=()=>btn(L('My writing desk','Il mio scrittoio'),()=>open(0));
   const pictures=()=>btn(L('Browse the album','Sfoglia l’album'),()=>open(2));
   const desk=L('Ship’s mail · Writing room','Posta di bordo · Sala di scrittura');
   if(s.correspondence===0){
     page(desk,L('A letter from Bologna','Una lettera da Bologna'),'ldvl-mail');
     scene('italia',0,'ldvl-postcard');
     para(L('A letter in Ada’s handwriting lies between the pages of your album. The envelope still smells faintly of lavender.','Fra le pagine dell’album c’è una lettera scritta da Ada. La busta profuma ancora un po’ di lavanda.'));
     append(main(s.opened?L('Read the letter again','Rileggi la lettera'):L('Open Ada’s letter','Apri la lettera di Ada'),()=>go({correspondence:1,opened:true})));
     append(pictures());
     if(s.picture!==-1)append(btn(L('My postcard','La mia cartolina'),()=>open((s.greeting>=0||s.reply.trim()||s.recollection.trim())?5:4)));
     caption(L('A fictional family album set in Italy in the 1950s and 1960s.','Un album di famiglia immaginario nell’Italia degli anni Cinquanta e Sessanta.'));
     return;
   }
   if(s.correspondence===1){
     page(L('Bologna · Sunday','Bologna · Domenica'),L('From Ada','Da Ada'),'ldvl-mail');
     const full=letter.map(read).join('\n\n');
     speak(full);para(full,'ldvl-letter');
     append(main(L('Choose a postcard in reply','Scegli una cartolina per rispondere'),()=>open(2)),index());
     return;
   }
   if(s.correspondence===2){
     page(L('Family album · 1957–1960','Album di famiglia · 1957–1960'),L('Six Italian postcards','Sei cartoline dall’Italia'));
     para(L('Turn a card over to read the memory on the back.','Gira una cartolina per leggere il ricordo sul retro.'));
     tiles('italia',cities,n=>go({post:n,correspondence:3}));
     caption(L('Imagined memories and illustrations.','Ricordi e illustrazioni di fantasia.'));
     append(index());
     return;
   }
   if(s.correspondence===3){
     const c=cities[s.post];
     page(L('Family album','Album di famiglia')+' · '+c[2],read(c),'ldvl-mail');
     scene('italia',s.post,'ldvl-postcard');para(c[3+it],'ldvl-letter');
     append(main(L('Write to Ada on this card','Scrivi ad Ada su questa cartolina'),()=>go({picture:s.post,correspondence:4})));
     append(group(pictures(),btn(L('Next card','Cartolina successiva'),()=>go({post:(s.post+1)%cities.length}))));
     append(index());return;
   }
   if(s.picture<0)s.picture=s.post;
   const c=cities[s.picture];
   if(s.correspondence===4){
     page(read(c)+' · '+c[2],L('Dear Ada,','Cara Ada,'),'ldvl-mail');
     para(L('Choose a line or write a few words of your own.','Scegli una frase oppure scrivi qualche parola di tuo pugno.'));
     const options=el('div','ldvl-replies');
     const preview=main(L('Turn the card over','Gira la cartolina'),()=>open(5));
     const update=()=>{
       for(const [i,b] of [...options.children].entries())b.setAttribute('aria-pressed',String(s.greeting===i));
       preview.disabled=s.greeting<0&&!s.reply.trim()&&!s.recollection.trim();
     };
     replies.forEach((r,i)=>options.append(btn(read(r),()=>{
       s.greeting=s.greeting===i?-1:i;save();update();sound('paper');
     })));
     append(options);
     caption(L('Writing is optional. Your draft stays in this browser. Nothing is mailed.','Puoi scrivere se vuoi. La bozza rimane nel browser e non viene spedita.'));
     input(L('A thought from the ship','Un pensiero dalla nave'),'reply',L('Through my porthole…','Dal mio oblò…'));
     input(L('A meal I remember','Un pranzo che ricordo'),'recollection',L('Who was at the table? What was cooking?','Chi c’era a tavola? Che cosa c’era sul fuoco?'));
     body.addEventListener('input',update);
     update();append(preview,pictures(),index());return;
   }
   page(L('To Ada · Bologna','Ad Ada · Bologna'),read(c),'ldvl-mail');
   scene('italia',s.picture,'ldvl-postcard');
   const copy=[L('Dear Ada,','Cara Ada,'),s.greeting>-1?read(replies[s.greeting]):'',s.reply.trim(),s.recollection.trim()].filter(Boolean);
   para(copy.join('\n\n'),'ldvl-letter');
   append(main(L('Stamp and keep my card','Timbra e conserva la cartolina'),()=>{
     sound('stamp');
     finish('Postcard to Ada · '+cityName(s.picture,0),'Cartolina ad Ada · '+cityName(s.picture,1));
   }));
   append(group(btn(L('Edit my card','Modifica la cartolina'),()=>open(4)),index()));
   if(canSave)caption(L('Kept locally in this browser. Nothing is mailed.','La cartolina rimane in questo browser. Non viene spedita.'));
 }
 function restaurant(){
   const dinner=id==='dinner',m=s[id],menu=courses[id],k=m.step;
   const room=dinner?L('Dinner aboard','Cena a bordo'):L('Lunch at Capri','Pranzo al Capri');
   const revisit=view('dining',L('See the dining room in 3D','Visita la sala da pranzo in 3D'));
   const light=()=>btn(m.candle?L('Blow out the candles','Spegni le candele'):L('Light the candles','Accendi le candele'),()=>{
     m.candle=!m.candle;go({},'key');
   });
   const source=dinner?L('Dishes from the dinners of 7 July and 15 November 1961. Passenger class unconfirmed.','Piatti dalle cene del 7 luglio e del 15 novembre 1961. Classe di viaggio non accertata.'):L('Dishes from the first-class lunches of 1 and 2 July 1963.','Piatti dai pranzi di prima classe del 1° e 2 luglio 1963.');
   const serve=(all=false)=>{
     api.hour?.(dinner?20.5:12.5);
     m.started=true;m.candle=dinner;
     if(all){m.courses=[0,0,0,0,0];m.step=5;m.served=false;}
     go({},'bell');
   };
   const step=n=>{m.step=n;m.served=false;go();};
   if(!m.started){
     page('T/n Leonardo da Vinci',room);
     if(dinner)scene('tavola',5,'ldvl-dark-table');
     else scene('capri',1);
     para(dinner?L('The steward draws out your chair. On the starched linen, two candles wait to be lit.','Lo steward scosta la sedia. Sulla tovaglia inamidata, due candele aspettano di essere accese.'):L('The lunch gong has sounded. A steward places the folded menu beside your glass.','È suonato il gong del pranzo. Uno steward posa il menù piegato accanto al bicchiere.'));
     append(main(dinner?L('Light the candles and dine','Accendi le candele e inizia la cena'):L('Choose my courses','Scegli le portate'),()=>serve()));
     append(btn(L('Let the chef choose','Lascia scegliere allo chef'),()=>serve(true)));
     caption(source+' '+L('An imagined service with illustrative art.','Servizio e illustrazioni di fantasia.'));
     append(revisit);return;
   }
   const dish=i=>menu[i]?.[1][m.courses[i]];
   const warm=m.candle?'ldvl-lit':'';
   if(k<5){
     const [title,items]=menu[k],item=m.served&&dish(k);
     page(room+' · '+(k+1)+' / 5',item?read(item.title):read(title),warm);
     if(item){
       const idx=item.art??(item.date===dates[2]?({0:0,4:3,5:2})[item.index]:undefined);
       if(idx!==undefined)scene('capri',idx);
       else if(k===4)scene('tavola',4);
       else if(dinner)scene('tavola',5,m.candle?'ldvl-warm':'ldvl-dark-table');
       else scene('tavola',k);
       para(read(item.detail),'ldvl-letter');
       caption((item.date?L('Menu of ','Menù del ')+read(item.date):L('Coffee service inspired by the July 1963 lunch menu','Caffè ispirato al menù del pranzo di luglio 1963'))+' · '+L('Illustration','Illustrazione'));
       append(main(k===4?L('See my menu','Rivedi il mio menù'):L('Next course','Prossima portata'),()=>step(k+1)));
       append(btn(L('Choose again','Scegli di nuovo'),()=>step(k)));
     }else{
       if(dinner&&k===0)scene('tavola',5,m.candle?'ldvl-warm':'ldvl-dark-table');
       else scene('tavola',k);
       caption(L('Illustration · Choose from the menu below','Illustrazione · Scegli dal menù qui sotto'));
       const order=el('div','ldvl-orders');
       items.forEach((d,n)=>{
         const b=btn(read(d.title),()=>{m.courses[k]=n;m.served=true;go({},'cup');});
         if(d.date)b.append(el('span','ldvl-date',read(d.date)));
         if(d.source)b.dataset.source=d.source;
         if(m.courses[k]===n)b.setAttribute('aria-pressed','true');
         order.append(b);
       });
       append(order);
       if(k<4||m.courses.slice(0,k).some(n=>n!==skip))append(btn(L('Skip this course','Salta la portata'),()=>{m.courses[k]=skip;step(k+1);},'ldvl-back'));
       if(k>0)append(btn(L('Previous course','Portata precedente'),()=>step(k-1),'ldvl-back'));
     }
     append(dinner?group(light(),revisit):revisit);return;
   }
   page(room,L('My table menu','Il mio menù'),warm);
   const order=el('ol','ldvl-list ldvl-receipt');
   const names=[[],[]];
   menu.forEach(([title],i)=>{
     const item=dish(i),line=el('li');
     if(item)names.forEach((list,j)=>list.push(item.title[j]));
     const b=btn(item?read(item.title):L('Add · ','Aggiungi · ')+read(title),()=>step(i));
     if(item?.date)b.append(el('span','ldvl-date',read(item.date)));
     line.append(b);order.append(line);
   });
   append(order);caption(L('Select any line to change it.','Seleziona una riga per cambiarla.'));
   append(main(L('Keep my menu','Conserva il mio menù'),()=>{
     const short=list=>[list[0],list.length>1?list.at(-1):null].filter(Boolean).join(' · ');
     sound('stamp');
     finish((dinner?'Dinner':'Lunch')+' · '+short(names[0]),(dinner?'Cena':'Pranzo')+' · '+short(names[1]));
   }));
   append(group(revisit,btn(L('Order a new meal','Ordina un altro pasto'),()=>{
     m.started=m.served=m.candle=false;m.courses.fill(-1);step(0);
   })));
   caption(source+' '+L('Coffee is inspired by the July 1963 lunch menu. The service is fictional.','Il caffè si ispira al pranzo di luglio 1963. Il servizio è di fantasia.'));
 }
 function draw(changed){
   switch(id){
     case 'cabin':cabin();break;
     case 'breakfast':morning();break;
     case 'bologna':bologna();break;
     case 'lunch':case 'dinner':restaurant();break;
     default:throw new TypeError('Unknown activity');
   }
   if(!canSave)caption(L('Browser storage is unavailable. Changes here are temporary.','Il salvataggio nel browser non è disponibile. Le modifiche sono temporanee.'));
   shell.replaceChildren(body);
   if(changed){
     heading.focus({preventScroll:true});
     body.scrollIntoView?.({block:'start',behavior:'instant'});
   }
 }
 if(id==='cabin')api.lamp?.(s.lamp);
 draw(false);
 return ()=>{disposed=true;stop();};
}
