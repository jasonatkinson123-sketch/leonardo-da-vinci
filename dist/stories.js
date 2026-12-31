import { italian } from './locale.js';
import {FACTS,FACT_SOURCES,MENUS} from './facts-data.js';
import {DiscoveryEngine} from './discovery-engine.js';

const STORAGE='leonardo-stories-v1';
const $=id=>document.getElementById(id);
const el=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};

export function createStories({openNotebook,focusWorld,travelToRoom}) {
  let stored={};try{stored=JSON.parse(localStorage.getItem(STORAGE))||{};}catch{}
  const card=$('factCard');const touching=new Set();let hovered=false,focused=false,currentZone=null,signposts=[],progressTimer=0,filter='nearby',query='';
  const persist=()=>{try{localStorage.setItem(STORAGE,JSON.stringify({version:2,seen:[...engine.seen],enabled:engine.enabled,extraTime:engine.extraTime}));}catch{}};
  const engine=new DiscoveryEngine(FACTS,{seen:Array.isArray(stored.seen)?stored.seen:[],enabled:stored.version===2&&stored.enabled===true,extraTime:stored.extraTime!==false,
    onShow(fact){
      $('factCategory').textContent=fact.category||'Life aboard';
      $('factTitle').textContent=fact.title;$('factBody').textContent=fact.body;
      $('factLocation').textContent=fact.context||currentZone?.name||'Aboard Leonardo da Vinci';
      $('factPin').textContent='Keep open';$('factPin').setAttribute('aria-pressed','false');
      card.hidden=false;card.classList.add('visible');card.dataset.factId=fact.id;
      document.body.classList.add('fact-reading');
      $('factProgress').style.transform='scaleX(1)';
    },
    onHide(fact,finished){
      card.classList.remove('visible');
      if(finished){if(card.contains(document.activeElement))focusWorld();card.hidden=true;delete card.dataset.factId;document.body.classList.remove('fact-reading');hovered=false;focused=false;touching.clear();}
    },
    onSeen(){persist();updateCount();}
  });
  function updateCount(){
    $('storyCount').textContent=`${engine.seen.size} of ${FACTS.length} stories encountered`;
    $('storiesButton').title=`Ship stories & menus (N) · ${engine.seen.size} found`;
  }
  function setPause(){engine.readingPause=hovered||focused||touching.size>0;}
  card.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touching.add(e.pointerId);setPause();}});
  for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{touching.delete(e.pointerId);setPause();});
  card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hovered=true;setPause();}});
  card.addEventListener('pointerleave',()=>{hovered=false;setPause();});
  card.addEventListener('focusin',()=>{focused=true;setPause();});
  card.addEventListener('focusout',e=>{focused=card.contains(e.relatedTarget);setPause();});
  $('factDismiss').addEventListener('click',()=>{engine.dismiss();focusWorld();});
  $('factPin').addEventListener('click',()=>{const pinned=engine.togglePin();$('factPin').textContent=pinned?'Let it fade':'Keep open';$('factPin').setAttribute('aria-pressed',String(pinned));});
  $('factMore').addEventListener('click',()=>{if(engine.active)openNotebook(engine.active.fact.id);});
  $('factsEnabled').addEventListener('change',e=>{engine.setEnabled(e.target.checked);persist();});
  $('factReadingTime').addEventListener('change',e=>{engine.extraTime=e.target.value==='extra';persist();});
  $('factsAgain').addEventListener('click',()=>{engine.reset();persist();updateCount();$('factResetStatus').textContent=engine.enabled?'The cards will appear again as you explore.':(italian?'Attiva le schede per vederle durante la passeggiata.':'Turn on facts to see cards while walking.');});
  $('storySearch').addEventListener('input',e=>{query=e.target.value;renderNotebook();});
  for(const b of document.querySelectorAll('[data-story-filter]'))b.addEventListener('click',()=>{filter=b.dataset.storyFilter;renderNotebook();});
  function syncSettings(){
    $('factsEnabled').checked=engine.enabled;$('factReadingTime').value=engine.extraTime?'extra':'standard';
  }
  function addSources(parent,ids){
    const links=el('div','story-sources');
    for(const id of ids||[]){const s=FACT_SOURCES[id];if(!s)continue;const a=el('a',null,s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);if(s.archiveUrl){const original=el('a',null,'NYPL archive record');original.href=s.archiveUrl;original.target='_blank';original.rel='noopener noreferrer';links.append(original);}}
    if(links.childElementCount)parent.append(links);
  }
  function menuArticle(menu){
    const article=el('article','archive-menu');article.dataset.menuId=menu.id;
    article.append(el('p','story-kicker',menu.passengerClass||'Dining aboard'),el('h3',null,menu.title),el('p','menu-date',`${menu.meal} · ${menu.dateLabel}`));
    const list=el('ul','menu-dishes');
    for(const dish of menu.dishes){const row=el('li');row.append(el('strong',null,typeof dish==='string'?dish:dish.name));if(dish.description)row.append(el('span',null,dish.description));list.append(row);}
    article.append(list,el('p','menu-note',menu.note||'Selected dishes from this surviving menu; not the full bill of fare.'));
    addSources(article,[menu.sourceId]);return article;
  }
  function factArticle(fact){
    const article=el('article','archive-story');article.dataset.factId=fact.id;
    const kicker=el('p','story-kicker',`${fact.category||'Life aboard'}${engine.seen.has(fact.id)?' · Encountered':''}`);
    article.append(kicker,el('h3',null,fact.title),el('p',null,fact.body));
    if(fact.context)article.append(el('p','story-context',fact.context));
    addSources(article,fact.sourceIds);
    if(fact.menuId){const menu=MENUS.find(m=>m.id===fact.menuId);if(menu){const button=el('button','story-menu-link','Read this menu');button.addEventListener('click',()=>{filter='menus';query='';$('storySearch').value='';renderNotebook();const target=$('storyResults').querySelector(`[data-menu-id="${menu.id}"]`);target?.scrollIntoView({block:'start'});const heading=target?.querySelector('h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}});article.append(button);}}
    return article;
  }
  function renderNotebook(focusId=null){
    updateCount();
    for(const b of document.querySelectorAll('[data-story-filter]')){const selected=b.dataset.storyFilter===filter;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));}
    const result=$('storyResults');result.replaceChildren();
    const q=query.trim().toLocaleLowerCase();
    result.classList.toggle('heritage',filter==='heritage');
    if(filter==='heritage'){
      const L=(en,it)=>italian?it:en;
      $('storyIntro').textContent=L('Visit the room in the game, then compare it with a period photograph in the museum collection. The colour illustrations are new. Archive links open in a separate tab.','Visita la sala nel gioco e confrontala con una fotografia dell’epoca. Le illustrazioni a colori sono nuove. Le schede degli archivi si aprono in un’altra scheda.');
      const places=[
        ['foyer','foyerPhoto',0,L('Look up at the three ceiling lights, then down at the mustard floor. Which catches your eye first?','Guarda le tre luci sul soffitto, poi il pavimento color senape. Che cosa attira prima lo sguardo?')],
        ['dining','capriPhoto',1,L('Look at the spacing of the tables and the art on the walls. The Riviera mosaic in our dining room is a new design.','Osserva le distanze fra i tavoli e le opere alle pareti. Il mosaico della Riviera nel gioco è una nuova creazione.')],
        ['cabin','singleCabin',null,L('Compare the storage space and the little writing surface in our cabin with a period photograph of a single outside cabin.','Confronta gli armadi e lo scrittoio della nostra cabina con la foto di una singola esterna dell’epoca.')],
        ['portofino','portofinoClass',null,L('Follow the line from the sheltered seating to the open pool deck. How would you arrange the chairs?','Segui il percorso dai posti al coperto alla piscina all’aperto. Come disporresti le poltrone?')],
        ['ballroom','salonePhoto',null,L('Look across the dance floor and up into the ceiling lattice. The model leaves space to walk freely.','Osserva la pista da ballo e il reticolo sul soffitto. Nel modello c’è spazio per passeggiare liberamente.')],
        ['cabindining','tivoliPhoto',null,L('Compare the cabin-class restaurant with Capri. Notice how the seats are grouped at each table.','Confronta il ristorante di classe cabina con il Capri. Osserva la disposizione dei posti a tavola.')],
        ['promenade','plan1959',null,L('Trace a walk from the promenade to the three terraces on this early passenger plan, printed before the ship entered service.','Segui la passeggiata fino alle tre terrazze su questa pianta stampata prima dell’entrata in servizio.')],
      ];
      for(const [room,id,pic,caption] of places){
        const source=FACT_SOURCES[id];if(!source||q&&![caption,source.title,source.context].join(' ').toLocaleLowerCase().includes(q))continue;
        const box=el('article','archive-story');
        box.append(el('p','story-kicker',id==='plan1959'?L('Passenger plan','Pianta della nave'):L('Photo archive','Archivio fotografico')),el('h3',null,source.title));
        if(pic!==null){const art=el('div','paper-scene');art.dataset.pic=pic;box.append(art)}
        box.append(el('p',null,caption));
        const go=el('button',null,L('Visit aboard','Visita a bordo'));go.onclick=()=>travelToRoom(room);
        const original=el('a',null,L('Open the original record ↗','Apri la scheda originale ↗'));original.href=source.url;original.target='_blank';original.rel='noopener noreferrer';
        box.append(go,original);result.append(box);
      }
    }else if(filter==='menus'){
      $('storyIntro').textContent='Selected dishes from surviving ship menus. Dates and passenger classes are shown where the printed source establishes them.';
      for(const menu of MENUS.filter(m=>!q||JSON.stringify(m).toLocaleLowerCase().includes(q)))result.append(menuArticle(menu));
    }else{
      const nearby=engine.eligible(currentZone?.id).filter(f=>!f.zones.includes('*'));
      $('storyIntro').textContent=filter==='nearby'?(italian?'Storie a bordo · ':'Stories aboard · ')+(currentZone?.name||'Leonardo da Vinci'):filter==='found'?'The stories you have encountered, kept here to read at your own pace.':'Browse the ship’s history, rooms, engineering, and life aboard.';
      const facts=(filter==='nearby'?nearby:filter==='found'?FACTS.filter(f=>engine.seen.has(f.id)):FACTS).filter(f=>!q||[f.title,f.body,f.category,f.context].join(' ').toLocaleLowerCase().includes(q));
      for(const fact of facts)result.append(factArticle(fact));
    }
    if(!result.childElementCount)result.append(el('p','story-empty',query?'No matching stories. Try a room, dish, or another word.':filter==='found'?'Your discoveries will collect here as you explore.':'Try All stories or Menus to keep browsing.'));
    if(focusId){const target=[...result.querySelectorAll('[data-fact-id]')].find(n=>n.dataset.factId===focusId);target?.classList.add('story-highlight');requestAnimationFrame(()=>target?.scrollIntoView({block:'start'}));}
  }
  function update(dt,{zone,player,running}){
    currentZone=zone;card.classList.toggle('suspended',!running);
    setPause();
    let preferredMenuId=null;
    if(running&&player){const near=signposts.find(s=>s.kind==='menu'&&s.menuId&&Math.abs(player.y-s.y)<1&&Math.hypot(player.x-s.x,player.z-s.z)<(s.triggerRadius||4));preferredMenuId=near?.menuId||null;}
    engine.tick(dt,{zoneId:zone?.id,paused:!running,preferredMenuId});
    progressTimer+=dt;
    if(progressTimer>.15&&engine.active){progressTimer=0;const a=engine.active;$('factProgress').style.transform=`scaleX(${a.phase==='reading'?Math.max(0,a.remaining/a.total):0})`;$('factProgress').classList.toggle('held',engine.pinned||engine.readingPause);}
  }
  updateCount();syncSettings();
  function clearCard(){
    const enabled=engine.enabled;
    engine.setEnabled(false);
    if(enabled)engine.setEnabled(true);
  }
  return {update,syncSettings,clearCard,setSignposts:posts=>{signposts=posts||[];},open(focusId=null){filter=focusId?'all':'nearby';query='';$('storySearch').value='';renderNotebook(focusId);},engine};
}

export {FACTS,FACT_SOURCES,MENUS};
