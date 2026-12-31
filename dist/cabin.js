import {italian as it} from './locale.js';
import {memories,stations} from './ship-radio.js?v=touch1';
import {walks} from './stroll.js';
import * as T from './vendor/three.module.js';
const L=(e,i)=>it?i:e;
const $=id=>document.getElementById(id);
const el=(tag,css,txt)=>{const n=document.createElement(tag);n.className=css;if(txt!==undefined)n.textContent=txt;return n};
function button(label,fn,cls=''){
  const b=el('button','cv-action '+cls,label);b.type='button';b.onclick=fn;return b;
}
function selectRow(items,current,fn){
  const row=el('div','cv-options');
  items.forEach((name,i)=>{
    const b=button(name,()=>fn(i));b.setAttribute('aria-pressed',i===current);row.append(b);
  });
  return row
}
// On a tall phone take a step back so both the lamp and the case fit on
// screen. Read the orientation at entry, never while someone is walking.
const upright=()=>globalThis.innerWidth<globalThis.innerHeight;
export const cabinStart={
  get x(){return upright()?3.1:4.7},y:4.4,
  get z(){return upright()?-52.42:-53.92},
  get yaw(){return upright()?-.808:-1.033},pitch:-.074
};
export const insideCabin=({x,y,z})=>Math.abs(y-4.4)<.42&&x>2.08&&x<10.81&&z>-60.42&&z<-51.58;
const labels={
 suite:['My cabin','La mia cabina'],stroll:['Take me for a walk','Accompagnami'],
 radio:['The radio','La radio'],album:['Sunday in Bologna','Domenica a Bologna'],
 desk:['Writing desk','Scrivania'],lamp:['Bedside lamp','Lampada'],
 porthole:['The porthole','L’oblò'],luggage:['Suitcase','Valigia'],
 wardrobe:['Wardrobe','Guardaroba'],vanity:['Dressing table','Toeletta']
};
const title=k=>L(...labels[k]);
const viewpoints={
  suite:[4.70,5.96,-53.92,8.22,5.69,-56.02],
  lamp:[5.5,5.98,-55.63],radio:[8.81,5.76,-55.61],
  desk:[4.20,5.97,-57.23],vanity:[7.21,5.91,-53.86],
  luggage:[5.81,6.1,-54.94],wardrobe:[9.7,5.67,-55.23],
  porthole:[9.8,6.07,-55.45],album:[8.94,6.02,-57.29]
};
const keep='leo-stateroom-353-v1';
export function cabin({ship,camera,radio,foley,openPanel,redraw,startStroll,announce=()=>{}}){
  const root=$('suitePanel'),panel=$('panel'),screen=$('overlay');
  let page='',slide=0,hasStore=true,guest={};
  try{const v=JSON.parse(localStorage.getItem(keep));if(v&&typeof v==='object'&&!Array.isArray(v))guest=v}catch{hasStore=false}
  const save=()=>{try{localStorage.setItem(keep,JSON.stringify(guest));hasStore=true}catch{hasStore=false}};
  if(![0,1,2].includes(guest.outfit))guest.outfit=0;
  if(![0,1,2].includes(guest.perfume))guest.perfume=0;
  if(Number.isInteger(guest.slide)&&memories[guest.slide])slide=guest.slide;
  ship.setLuggageName(guest.name||'');ship.setCabinLamp(guest.light!==false);ship.setOutfit(guest.outfit);ship.setPerfume(guest.perfume);
  const byId=Object.fromEntries(ship.cabinObjects.map(a=>[a.id,a]));
  const outfits=[L('Sea green','Verde mare'),L('Coral','Corallo'),L('Ivory','Avorio')];
  const perfumes=[L('Rose','Rosa'),L('Bergamot','Bergamotto'),L('Sea breeze','Brezza marina')];
  let radioOn;
  function toggleLamp(){
    guest.light=guest.light===false;
    ship.setCabinLamp(guest.light);save();foley.play('key');redraw();
  }
  function select(id,i){
    if(id==='wardrobe'){
      guest.outfit=i;ship.setOutfit(i);foley.play('cloth');
    }else{
      guest.perfume=i;ship.setPerfume(i);foley.play('glass');
    }
    save();redraw();
  }
  // Direct touches keep the eye where the player left it. My cabin remains
  // the home for the complete tuner, name tag, swatches and close-ups.
  function act(id,bottle){
    switch(id){
      case 'lamp':
        byId.lamp.pull();toggleLamp();
        announce(guest.light?L('Lamp on','Luce accesa'):L('Lamp off','Luce spenta'));
        return true;
      case 'luggage':
        announce(byId.luggage.toggle()?L('Who packed a seagull?','Chi ha messo un gabbiano in valigia?'):L('All packed!','Valigia pronta!'));
        break;
      case 'porthole':
        announce(byId.porthole.toggle()?L('Curtains closed','Tende chiuse'):L('Hello, Atlantic!','Ciao, Atlantico!'));
        break;
      case 'wardrobe':
        select(id,(guest.outfit+1)%3);
        announce(outfits[guest.outfit]);
        break;
      case 'vanity':
        select(id,bottle??(guest.perfume+1)%3);
        byId.vanity.spritz(guest.perfume);
        announce(perfumes[guest.perfume]);
        break;
      case 'radio':
        if(radio.station>=0){
          radio.stop();announce(L('Radio off','Radio spenta'));
        }else{
          radio.tune(0).then(ok=>{
            if(!ok&&radio.station===0&&radio.status)announce(radio.status);
          });
          announce(radio.status||'Radio Musica');
        }
        break;
      default:return false;
    }
    redraw();return true;
  }
  const short=(text)=>el('p','cv-sub',text);
  const change=(id,fx='paper')=>{foley.play(fx);render(id)};
  function overview(){
    const choices=el('div','cv-grid');
    for(const id of ['album','radio','desk','lamp','porthole','luggage','wardrobe','vanity']){
      const b=button(title(id),()=>change(id,id==='radio'?'key':'paper'),'cv-'+id);
      b.dataset.cabin=id;choices.append(b)
    }
    root.append(choices,short(L('Choose an object for a closer look. While walking, tap the lamp, curtains or suitcase to try them.','Scegli un oggetto per vederlo da vicino. Mentre passeggi, prova a toccare la lampada, le tende o la valigia.')));
  }
  function record(){
    const controls=el('div','cv-tuner'),line=el('div','cv-scale');
    line.setAttribute('aria-hidden','true');
    for(const n of ['55','70','90','120','160'])line.append(el('span','',n));
    controls.append(el('div','cv-make','RADIO  ·  ITALIA'),line);
    const keys=el('div','cv-stations');
    const display=el('div','cv-playing');display.setAttribute('aria-live','polite');
    const power=button('',()=>radio.stop(),'cv-switch');
    const bar=el('div','cv-options');
    const move=(offset)=>radio.tune(radio.station,radio.index+offset);
    bar.append(button(L('Previous','Precedente'),()=>move(-1)),button(L('Replay','Riascolta'),()=>move(0)),button(L('Next','Seguente'),()=>move(1)));
    for(const [i,[name,en,ita]] of stations.entries()){
      const b=button('',()=>{foley.play('key');radio.tune(i)});
      b.append(el('strong','',name),el('span','',L(en,ita)));keys.append(b)
    }
    controls.append(keys,power);
    root.append(controls,display,bar,short(L('Music follows you on your walk. Bologna and Bordo also offer stories to read.','La musica ti accompagna durante la passeggiata. Su Bologna e Bordo trovi anche storie da leggere.')));
    const update=()=>{
      if(page!=='radio')return;
      const n=radio.station,on=n>=0;
      line.style.setProperty('--needle',on?[10,34,62,88][n]+'%':'2%');
      [...keys.children].forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
      power.hidden=!on;power.textContent=L('Switch off','Spegni la radio');
      bar.hidden=!on;bar.firstChild.hidden=bar.lastChild.hidden=radio.count<2;
      display.replaceChildren(el('strong','',on?radio.name:L('Select a station','Scegli una stazione')));
      if(radio.transcript)display.append(el('p','',radio.transcript));
      if(radio.status)display.append(short(radio.status));
    };
    radio.subscribe(update);update()
  }
  function album(){
    const book=el('div','cv-book'),plate=el('div','cv-plate'),copy=el('div','cv-story');
    const number=el('div','cv-no'),heading=el('h3',''),story=el('p','');
    copy.setAttribute('aria-live','polite');plate.setAttribute('role','img');
    const show=(step)=>{
      if(step){foley.play('paper');slide=(slide+step+memories.length)%memories.length;guest.slide=slide;save()}
      const [en,ita,bodyEn,bodyIt]=memories[slide];
      plate.style.backgroundPosition=(slide%3*50)+'% '+(slide>2?100:0)+'%';
      plate.setAttribute('aria-label',L(en,ita));number.textContent='BOLOGNA   ·   0'+(slide+1)+'  /  06';
      heading.textContent=L(en,ita);story.textContent=L(bodyEn,bodyIt);
    };
    const bar=el('div','cv-options');
    bar.append(button(L('← Previous','← Indietro'),()=>show(-1)),button(L('Next →','Avanti →'),()=>show(1)));
    copy.append(number,heading,story);book.append(plate,copy);
    root.append(book,bar,short(L('Illustrated scenes and imagined memories.','Scene illustrate e ricordi di fantasia.')));show(0)
  }
  function desk(){
    const paper=el('div','cv-paper');
    const writing=el('textarea',''),status=short('');
    writing.value=typeof guest.letter==='string'?guest.letter:'';
    writing.rows=6;writing.maxLength=1800;writing.placeholder=L('Dear …','Carissima …');
    writing.setAttribute('aria-label',L('My letter','La mia lettera'));
    const report=()=>status.textContent=hasStore?L('Your letter stays in this browser.','La lettera rimane in questo browser.'):L('Keep this page open or download your letter.','Lascia aperta la pagina o scarica la lettera.');
    writing.oninput=()=>{guest.letter=writing.value;save();report()};
    paper.append(el('small','','ITALIA  ·  GENOVA — NEW YORK'),el('em','','Leonardo da Vinci'),writing);
    const download=button(L('Download letter','Scarica la lettera'),()=>{
      const link=el('a','');link.download='Cabina-353.txt';
      link.href=URL.createObjectURL(new Blob(['Leonardo da Vinci    ·    Cabina 353\nGenova — New York\n\n',writing.value],{type:'text/plain;charset=utf-8'}));
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    });
    root.append(paper,download,status);report()
  }
  function objects(id){
    if(id==='lamp'){
      const b=button('',()=>{toggleLamp();update()});
      function update(){b.textContent=guest.light===false?L('Turn the lamp on','Accendi la lampada'):L('Turn the lamp off','Spegni la lampada');b.setAttribute('aria-pressed',guest.light!==false)}
      update();root.append(b,short(L('The switch is beside the bed.','L’interruttore è accanto al letto.')));
    }else if(id==='luggage'){
      byId.luggage.set(false,true);
      const tag=el('div','cv-tag'),name=el('input','');
      name.type='text';name.maxLength=40;name.autocomplete='off';name.placeholder=L('Your name','Il tuo nome');
      name.setAttribute('aria-label',L('Name on the tag','Nome sulla targhetta'));
      name.value=typeof guest.name==='string'?guest.name:'';
      name.oninput=()=>{guest.name=name.value;ship.setLuggageName(guest.name);save();redraw()};
      tag.append(el('small','','GENOVA     •     NEW YORK'),el('strong','','BOLOGNA'),name,el('small','','LEONARDO DA VINCI    /    353'));
      root.append(tag,short(L('Personalize your luggage tag. It stays in this browser.','Scrivi il tuo nome sulla targhetta. Resta in questo browser.')));
    }else if(id==='porthole'){
      byId.porthole.set(false,true);
      root.append(short(L('A round window on the Atlantic. Watch the light play across the water.','Una finestra rotonda sull’Atlantico. Guarda i riflessi della luce sulle onde.')));
    }else{
      const dress=id==='wardrobe',key=dress?'outfit':'perfume';
      const items=dress?outfits:perfumes;
      const row=selectRow(items,guest[key],i=>{
        select(id,i);
        [...row.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      });
      [...row.children].forEach((b,i)=>b.style.setProperty('--swatch',(dress?['#478e85','#c85e49','#f6e2bc']:['#d58996','#e0a94b','#59acb5'])[i]));
      row.classList.add('cv-swatches');
      root.append(short(dress?L('Choose the color of your evening dress.','Scegli il colore del tuo abito da sera.'):L('Choose a bottle on the dressing table.','Scegli un profumo sulla toeletta.')),row);
    }
  }
  function routes(){
    root.append(short(L('Choose a route and let the ship come to you. You can pause or take over at any point.','Scegli un itinerario e goditi la vista. Puoi fermarti o riprendere a camminare in ogni momento.')));
    const list=el('div','cv-routes');
    walks.forEach((walk,i)=>{
      const b=button('',()=>startStroll(walk),'cv-route');
      const caption=el('span','');caption.append(el('strong','',L(...walk.title)),el('small','',L(...walk.description)));
      b.append(el('em','','0'+(i+1)),caption,el('span','cv-duration',Math.max(1,Math.round(walk.duration/60))+' min'));list.append(b);
    });
    root.append(list)
  }
  function render(id){
    radio.subscribe(()=>{});page=id;
    screen.dataset.suite=id;
    const home=id==='suite'||id==='stroll';
    $('panelTitle').textContent=title(id);
    $('panelKicker').textContent=id==='stroll'?L('Automatic walks','Passeggiate automatiche'):id==='suite'?'LEONARDO DA VINCI  ·  353':L('Cabin 353','Cabina 353');
    $('resume').textContent=id==='stroll'?L('Walk on my own','Cammino da me'):L('Walk in the cabin','Passeggia in cabina');
    root.replaceChildren();
    if(!home)root.append(button(L('← My cabin','← La mia cabina'),()=>change('suite'),'cv-back'));
    if(id==='suite')overview();else if(id==='stroll')routes();else if(id==='radio')record();else if(id==='album')album();else if(id==='desk')desk();else objects(id);
    panel.scrollTop=0;$('closePanel').focus({preventScroll:true});redraw()
  }
  function close(){
    radio.subscribe(()=>{});page='';delete screen.dataset.suite;
  }
  function show(id='suite'){openPanel('suite');render(id)}
  function draw(){
    if(radioOn!==(radio.station>=0)){
      radioOn=radio.station>=0;byId.radio.power(radioOn);
    }
    if(!viewpoints[page])return false;
    const [x,y,z,...point]=viewpoints[page];
    const target=point.length?new T.Vector3(...point):ship.cabinObjects.find(a=>a.id===page);
    const dx=target.x-x,dy=target.y-y,dz=target.z-z;
    const side=(innerWidth>850&&innerWidth/innerHeight>1.15)||
      (innerWidth>innerHeight&&innerHeight<=540);
    const shift=side?Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect*Math.min(.42,460/innerWidth)):0;
    const lift=side?0:.32;
    camera.position.set(x,y,z);camera.rotation.set(Math.atan2(dy,Math.hypot(dx,dz))-lift,Math.atan2(-dx,-dz)-shift,0,'YXZ');return true;
  }
  const ray=new T.Raycaster(),hit=new T.Vector3(),p=new T.Vector3();
  function target(x,y){
    ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
    let best='',score=Infinity,solid='',depth=Infinity,bottle;
    for(const a of ship.cabinObjects){
      if(a.cover){
        const result=ray.intersectObject(a.cover,false)[0];
        if(result&&result.distance<depth){depth=result.distance;solid=a.id}
      }
      for(const bounds of a.bounds||[]){
        if(bounds.isEmpty()||!ray.ray.intersectBox(bounds,hit))continue;
        const distance=hit.distanceTo(camera.position);
        if(distance>=depth)continue;
        solid=a.id;depth=distance;
        if(a.id==='vanity')bottle=T.MathUtils.clamp(Math.round((7.609-hit.x)/.269),0,2);
      }
      p.set(a.x,a.y,a.z);
      const d=camera.position.distanceTo(p);
      p.project(camera);if(p.z<=-1||p.z>=1)continue;
      const distance=Math.hypot((p.x+1)*innerWidth/2-x,(1-p.y)*innerHeight/2-y);
      const radius=Math.min(110,Math.max(38,innerHeight*.23/d));
      if(distance<radius&&distance<score){best=a.id;score=distance}
    }
    const id=score<10?best:solid||best;
    return id?{id,bottle}:null;
  }
  function pick(x,y){
    const found=target(x,y);
    if(!found)return false;
    if(!act(found.id,found.bottle))show(found.id);
    return true;
  }
  return {show,close,draw,pick,act,target,get visible(){return !!page},get atWindow(){return page==='porthole'}};
}
