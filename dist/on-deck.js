import {italian} from './locale.js';
import {vistas} from './passenger-places.js';
import {memories} from './ship-radio.js';

const L=(en,it)=>italian?it:en,$=id=>document.getElementById(id);
const moments=[
  [7,'Morning promenade','Passeggiata del mattino'],
  [10,'By the Lido pool','In piscina al Lido'],
  [13,'Lunch at the Capri','Pranzo al Capri'],
  [15,'A rest in the sun','Riposo al sole'],
  [17,'The aperitivo','L’aperitivo al bar'],
  [20,'The dinner service','Cena al ristorante'],
  [22,'Waltz in the ballroom','Valzer nel salone'],
  [0,'Under the stars','Sotto le stelle']
];
// Pen marks in the margin of the ship's printed daily programme.
const motifs={
  7:'M3 20h26M5 24h22M8 20a8 8 0 0 1 16 0M16 4v4M5 9l3 3M27 9l-3 3',
  10:'M10 20V7a3 3 0 0 0-6 0m16 13V7a3 3 0 0 0-6 0m-4 4h10m-10 5h10M3 21q3 3 6 0t6 0t6 0t6 0M3 26q3 3 6 0t6 0t6 0t6 0',
  13:'M3 14h20v3a9 8 0 0 1-9 8h-2a9 8 0 0 1-9-8zM23 16q8-1 6 3t-7 2M3 28h21M9 10c3-3-3-4 0-7m6 7c3-3-3-4 0-7',
  15:'M3 16a13 11 0 0 1 26 0zm13-11v-2M10 16q0-8 6-11q6 3 6 11m-6 0v12M4 28h24M5 6l2 2m20-2-2 2',
  17:'M3 6h26L16 19ZM16 19v8m-7 0h14M8 11h16M22 3l-6 10',
  20:'M2 23h28M4 23a12 13 0 0 1 24 0M16 10V6m-3 0h6M5 27h22M9 18q1-3 4-4',
  22:'M11 23V8l15-4v16M11 12l15-4M11 23a4 3-25 1 1-8 3a4 3-25 1 1 8-3M26 20a4 3-25 1 1-8 3a4 3-25 1 1 8-3',
  0:'M15 4a12 12 0 1 0 12 17A13 13 0 0 1 15 4ZM24 3v10m-5-5h10'
};
function illustration(hour){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 32 32');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',motifs[hour]);svg.append(path);return svg;
}
// Fictional passengers. Each greeting can be read without a speech engine.
const greetings={
  welcome:['Elena','Benvenuti a bordo! Venga, da qui si vede il mare fino all’orizzonte.','Welcome aboard! Come over here. You can see clear to the horizon.'],
  'window-reader':['Ada','Sa che da quando siamo partiti sono sempre alla stessa pagina? Continuo a guardare il mare.','I’ve been on this page since we sailed. I keep looking out at the sea.'],
  'morning-walk-a':['Carlo','Il primo giro è per la salute. Il secondo è per meritarsi la brioche.','The first lap is for my health. The second earns me a pastry.'],
  'morning-walk-b':['Lidia','A Bologna si passeggia sotto i portici. Qui abbiamo il mare accanto.','In Bologna we walk under the porticoes. Here the sea walks beside us.'],
  watch:['Dario','Il mare oggi ci tratta bene.','The sea is being kind to us today.'],
  horizon:['Guido','Ha visto quel guizzo? Proprio lì, dove finisce la schiuma.','Did you see that flash? Just there, where the foam ends.'],
  'horizon-friend':['Marta','Lui cerca i delfini. Io guardo le nuvole.','He’s looking for dolphins. I watch the clouds.'],
  purser:['Vittorio','Ha già scritto a casa? Se vuole, le tengo da parte un francobollo.','Have you written home yet? I can save you a stamp.'],
  'cocktail-service':['Renato','Un caffè? Ho appena scaldato le tazzine.','Coffee? I’ve just warmed the cups.'],
  'arrival-mother':['Rina','Siamo saliti con tre valigie. La piccola ha voluto portare anche il pallone.','We boarded with three cases. The little one insisted on bringing a ball as well.'],
  'arrival-father':['Bruno','Dentro ci sono sei camicie e le fotografie di tutta la famiglia.','Six shirts in here, and photographs of the entire family.'],
  'arrival-child':['Nina','Si vede già l’America?','Can you see America yet?'],
  'capri-a':['Sandra','Mi tengo un posticino per il dolce.','I’m saving a little room for dessert.'],
  'capri-b':['Pietro','Da che parte si comincia con tutte queste posate?','Where do you begin with all this silverware?'],
  'capri-c':['Ernesto','Alla salute di chi ci aspetta a New York!','To the people waiting for us in New York!'],
  'capri-d':['Bianca','Ci siamo conosciuti a questo tavolo, alla prima colazione.','We met at this very table over breakfast.'],
  'capri-e':['Teresa','Di Bologna anche lei? La domenica, a casa nostra, si tirava la sfoglia.','Are you from Bologna too? On Sundays at home we rolled out pasta by hand.'],
  'capri-f':['Enzo','Teresa dice che qui si mangia bene. Da lei è un gran complimento.','Teresa says the food is good here. Coming from her, that’s quite a compliment.'],
  'capri-g':['Nino','Per la prima volta da anni ho letto il giornale fino all’ultima pagina.','For the first time in years I’ve read the paper to the last page.'],
  'capri-h':['Giulia','Mi piace il piccolo tintinnio dei bicchieri quando la nave si muove.','I like the little clink the glasses make when the ship moves.'],
  'capri-service':['Franco','Gradisce un espresso? Lo porto subito.','An espresso, madam? I’ll bring it right over.'],
  pianist:['Arturo','Al primo valzer la pista è vuota. Al secondo non c’è più posto.','The floor is empty for the first waltz. By the second there’s no room left.'],
  bassist:['Aldo','Sotto il contrabbasso sento il ritmo delle macchine.','Under the bass I can feel the rhythm of the engines.'],
  trumpeter:['Tullio','Stasera suono piano. C’è chi vuole parlare mentre balla.','I’m playing softly tonight. Some people like to talk while they dance.'],
  violinist:['Cecilia','Il mio archetto viaggia sempre con me, anche a tavola.','My bow comes everywhere with me, even to dinner.'],
  'waltz-1-lead':['Sandro','Il primo ballo del nostro viaggio di nozze!','The first dance of our honeymoon!'],
  'waltz-1-follow':['Lucia','Abbiamo provato in cucina, spostando il tavolo.','We moved the kitchen table out of the way to practise.'],
  'waltz-2-lead':['Emilio','Dopo trent’anni è ancora lei a guidare.','After thirty years she still leads.'],
  'waltz-2-follow':['Alba','Non gli ho mai detto che contavo i passi.','I never told him I count the steps.'],
  'waltz-3-lead':['Giorgio','Se perdiamo il passo, diamo la colpa alle onde.','If we miss a step, we blame the waves.'],
  'waltz-3-follow':['Livia','Ancora un giro, poi andiamo a prendere una boccata d’aria.','One more turn, then we’ll go out for some air.'],
  'lido-sun':['Irene','Se mi addormento, mi svegli per il gelato.','If I fall asleep, wake me for ice cream.'],
  'lido-mother':['Paola','Ha già fatto amicizia con mezzo ponte.','He’s already made friends with half the deck.'],
  'lido-child':['Marco','Secondo me questa è una piscina dentro una piscina gigante!','I think this is a pool inside one enormous pool!'],
  'lido-photo':['Mario','Un sorriso! Mi è rimasta una sola foto sul rullino.','Smile! I have one picture left on the roll.'],
  'lido-friend':['Vera','Dice sempre «l’ultima foto» e poi tira fuori un altro rullino.','He always says “last picture” and then pulls out another roll.'],
  'lido-service':['Luigi','Le porto un asciugamano pulito?','Shall I bring you a fresh towel?'],
  'portofino-sun':['Ettore','Mi piace sentire le voci da lontano, a occhi chiusi.','I like to close my eyes and hear the distant voices.'],
  'portofino-rail':['Clara','Guardi quanti azzurri diversi ci sono oggi.','Look at all those different shades of blue today.'],
  'portofino-rail-friend':['Sergio','Clara vorrebbe dipingere il mare. Dice che non sta mai fermo.','Clara wants to paint the sea. She says it won’t sit still.'],
  'stern-sun':['Marina','A poppa il rumore della scia mi fa da ninna nanna.','Back here the sound of the wake sings me to sleep.'],
  'stern-watcher':['Corrado','A volte un uccellino ci segue per ore.','Sometimes a little bird follows us for hours.'],
  barman:['Gino','Il solito caffè al banco?','Your usual coffee at the counter?'],
  aperitif:['Diana','Un brindisi al nostro primo tramonto in mare!','A toast to our first sunset at sea!'],
  'aperitif-friend':['Ruggero','A quest’ora mio padre chiude bottega e viene al bar.','At this hour my father closes the shop and comes to the café.'],
  'cabin-barman':['Cesare','Il caffè è pronto. Lo prende amaro?','Coffee’s ready. Do you take it black?'],
  rounds:['Angelo','Di qui si sente il cambio del vento prima che dalle altre parti.','You can feel the wind change here before you feel it anywhere else.'],
  'cabin-steward':['Pino','Asciugamani puliti e una coperta in più, per la notte.','Fresh towels and an extra blanket for the night.'],
  stargazer:['Remo','Spegniamo la luce un momento. Vedrà quante stelle.','Let’s turn the light off for a moment. You’ll see so many stars.'],
  'stargazer-friend':['Stella','Mi piace pensare che a casa vedano lo stesso cielo.','I like to think that back home they see the same sky.']
};
const fragments={welcome:0,'morning-walk-b':1,'window-reader':2,'arrival-mother':3,'aperitif-friend':4,'capri-e':5};
const roles={passenger:['Passenger','Passeggero'],steward:['Cabin service','Servizio di bordo'],waiter:['Waiter','Cameriere'],officer:['Officer','Ufficiale'],musician:['Dance orchestra','Orchestra di bordo'],bartender:['Bar service','Servizio bar']};
function node(tag,text,cls){
  const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;
}
function button(label,action,cls){
  const b=node('button',label,cls);b.type='button';b.onclick=action;return b;
}
export function installEncounters({company,openPanel,visit,audio,foley,radio,redraw}){
  const panel=$('companyPanel'),prefs=[$('passengerCount'),$('peopleSetting')];
  const title=L('Today’s programme','Programma di oggi');
  const countLabel=L('Passengers and crew','Passeggeri ed equipaggio');
  const intro=L('Tap a person nearby to say hello, or just walk on.','Tocca una persona vicina per salutarla, oppure continua la passeggiata.');
  let voice=null;
  $('oceanWelcome').textContent=L('The Atlantic at your own pace.','L’Atlantico, con calma.');
  $('oceanAbout').textContent=L('Choose an empty ship or share the voyage with a cast of fictional passengers and crew.','Puoi viaggiare in solitudine o in compagnia di passeggeri e membri dell’equipaggio immaginari.');
  $('peopleLabel').textContent=countLabel;$('peopleHint').textContent=intro;
  $('dailyProgramme').textContent=title;$('guideCompany').textContent=L('Life aboard · ','Vita a bordo · ')+title;
  $('dailyProgramme').disabled=false;
  $('dailyProgramme').onclick=$('guideCompany').onclick=programme;
  function setup(select){
    select.disabled=false;select.setAttribute('aria-label',countLabel);
    for(const [i,pair] of [['Quiet ship','Tranquillo'],['Passengers','Passeggeri'],['Life aboard','Vita a bordo']].entries()){
      const o=node('option',L(...pair));o.value=String(i);select.append(o)
    }
    select.value=String(company.density);
    select.onchange=()=>{
      company.density=Number(select.value);
      for(const other of prefs)other.value=select.value;
      if(select.id==='programmeDensity')explain();
      redraw();
    }
  }
  prefs.forEach(setup);
  function explain(){
    $('programmeInfo').textContent=company.density?intro:L('The decks are empty. Choose Passengers or Life aboard to see people.','La nave è vuota. Scegli Passeggeri o Vita a bordo per vedere le persone.');
  }
  function show(kicker,label){
    openPanel('company');panel.replaceChildren();
    $('panelKicker').textContent=kicker;$('panelTitle').textContent=label;
  }
  function programme(){
    show(L('Italian Line · Life aboard','Italia · Vita a bordo'),title);
    $('overlay').dataset.company='programme';
    const note=node('p',L('Choose a time and place to visit. The clock will stay there until you change it in Time & sound.','Scegli dove e quando andare. L’orologio resterà fermo finché non lo riavvii in Luce e suoni.'),'programmeNote');
    const list=node('div',null,'programmeList');
    for(const [hour,en,it] of moments){
      const b=button('',()=>visit(hour,vistas[hour]),'moment');
      b.dataset.hour=String(hour);
      const time=node('span',String(hour).padStart(2,'0')+':00','programmeTime');
      b.append(illustration(hour),time,node('span',L(en,it),'momentName'));list.append(b);
    }
    const line=node('div',null,'programmeLevel'),select=node('select'),info=node('p');
    select.id='programmeDensity';setup(select);info.id='programmeInfo';
    line.append(select,info);panel.append(line,list,note);explain();
  }
  function silence(){
    if(voice){voice=null;window.speechSynthesis?.cancel()}
  }
  function listen(copy,status){
    silence();
    const synth=window.speechSynthesis;
    const fallback=()=>{status.textContent=L('Italian speech is unavailable on this device.','La voce italiana non è disponibile su questo dispositivo.')};
    if(audio.muted||!audio.volume){status.textContent=L('Turn up the sound in Time & sound.','Riattiva l’audio in Luce e suoni.');return}
    if(!synth||!window.SpeechSynthesisUtterance){fallback();return}
    try{
      radio.interrupt();foley.cancel();
      const utter=new window.SpeechSynthesisUtterance(copy);
      utter.lang='it-IT';utter.rate=.87;utter.volume=Math.min(1,audio.volume*1.35);
      const v=synth.getVoices().find(v=>/^it[-_]/i.test(v.lang));if(v)utter.voice=v;
      utter.onend=()=>{if(voice===utter)voice=null};
      utter.onerror=()=>{if(voice===utter){voice=null;fallback()}};
      voice=utter;synth.speak(voice);
    }catch{fallback()}
  }
  function meet(p,x=innerWidth/2){
    const [name,it,en]=greetings[p.key];
    const role=p.key==='welcome'?L('Ship’s hostess','Assistente di bordo'):p.role==='passenger'&&p.female?L('Passenger','Passeggera'):L(...roles[p.role]);
    show(role,name);
    $('overlay').dataset.company=x<innerWidth/2?'right':'left';
    const card=node('div',null,'encounter'),line=node('blockquote'),translation=node('p'),options=node('div',null,'encounterOptions'),status=node('p');
    line.lang='it';translation.hidden=italian;status.setAttribute('role','status');
    function say(original,sub){
      silence();status.textContent='';line.textContent='«'+original+'»';translation.textContent=sub;
      options.replaceChildren(button(L('Listen in Italian','Ascolta'),()=>listen(original,status),'hearGreeting'));
    }
    say(it,en);
    card.append(line,translation);panel.append(card,options,status);
    const index=fragments[p.key];
    if(index!==undefined){
      options.append(button(L('Tell me about Bologna','Mi racconta di Bologna?'),()=>{
        const m=memories[index],plate=node('div',null,'cv-plate');
        plate.style.backgroundPosition=(index%3)*50+'% '+(index<3?0:100)+'%';
        plate.setAttribute('role','img');plate.setAttribute('aria-label',L(m[0],m[1]));
        card.prepend(plate);say(m[3],m[2]);options.firstChild.focus();
      },'reply'));
    }else if(['waiter','bartender'].includes(p.role)){
      options.append(button(L('An espresso, please','Un espresso, grazie'),()=>{
        foley.play('cup');
        say('Ecco il caffè. Lo zucchero è qui, se ne vuole.','Here’s your coffee. The sugar is right here, if you’d like some.');
        card.prepend(node('div',null,'espresso'));options.firstChild.focus();
      },'reply'));
    }
  }
  window.addEventListener('pagehide',silence);window.addEventListener('blur',silence);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
  return {meet,close(){silence();delete $('overlay').dataset.company}};
}

