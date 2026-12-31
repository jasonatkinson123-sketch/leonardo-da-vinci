import { createActivities } from './activities.js';
import { italian } from './locale.js';
import { JourneyEngine } from './journey-engine.js';
import { JOURNEY_STOPS } from './journey-data.js';
import { FACT_SOURCES } from './facts-data.js';

const $=id=>document.getElementById(id);
const element=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const icons={
  ticket:'<path d="M7 15h50v12a6 6 0 0 0 0 12v10H7V39a6 6 0 0 0 0-12z"/><path d="M20 16v32M29 27h19M29 36h13"/>',
  menu:'<path d="M13 8h38v48H13zM20 17h24M21 26h22M21 34h22M24 45h16"/>',
  program:'<path d="M12 9h40v46H12zM20 42h24M20 48h17"/><path d="m21 33 11-17 12 17z"/>',
  postcard:'<path d="M5 14h54v36H5zM34 21v22M41 24h11M41 31h11M41 38h8M10 41l10-13 10 13z"/><circle cx="25" cy="23" r="3"/>',
  key:'<circle cx="21" cy="21" r="12"/><circle cx="21" cy="21" r="4"/><path d="m30 30 24 24m-7-7 6-6m-13-1 6-6"/>',
  compass:'<circle cx="32" cy="34" r="23"/><circle cx="32" cy="7" r="4"/><path d="m42 21-7 17-14 9 8-17zM32 14v5M32 49v5M11 34h6M47 34h6"/>',
  pennant:'<path d="M16 58V6l39 13-39 13M8 58h19M24 16v9"/>',
  flower:'<path d="M32 32v25M32 46 17 38M32 51l15-10"/><circle cx="32" cy="24" r="5"/><circle cx="32" cy="13" r="7"/><circle cx="43" cy="22" r="7"/><circle cx="39" cy="34" r="7"/><circle cx="25" cy="34" r="7"/><circle cx="21" cy="22" r="7"/>'
};
function keepsake(stop,large=false){const e=element('div','keepsake-icon'+(large?' large':''));e.setAttribute('aria-hidden','true');e.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(icons[stop.artifactType]||icons.postcard)+'</svg>';return e;}

export function createJourney({openPanel,closePanel,beginWalk,resumeWalk,goToStop,onStateChange,watchSunset,play,look,compose,onSpeechChange=()=>{}}){
  const engine=new JourneyEngine();let state=engine.getState(),near=false,view='visit',lastHud='',visible=false,speaking=false,larger=false,focusKey='',resetPending=false,speechToken=0;
  try{larger=localStorage.getItem('leonardo-large-reading')==='true';}catch{}
  const activities=createActivities({italian,play,look,onChange:stopSpeech});
  const content=$('journeyContent'),feedback=$('journeyFeedback');
  const button=(text,action,primary=false)=>{const b=element('button',primary?'primary journey-primary':'journey-secondary',text);b.addEventListener('click',action);return b;};
  const text=p=>content.append(element('p','journey-copy',p));
  function stop(){return JOURNEY_STOPS[state.stopIndex];}
  function title(label){const h=element('h3','journey-heading',label);h.tabIndex=-1;content.append(h);return h;}
  function sources(ids){const box=element('details','journey-sources');box.append(element('summary',null,'Historical sources'));for(const id of [...new Set(ids||[])]){const s=FACT_SOURCES[id];if(!s)continue;const a=element('a',null,s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';box.append(a);}content.append(box);}
  function stopSpeech(){speechToken++;if(speaking&&'speechSynthesis'in window)window.speechSynthesis.cancel();speaking=false;$('journeyReadAloud').textContent='Read to me';onSpeechChange(false);}
  function speak(){
    if(speaking){stopSpeech();return;}
    if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window))return;
    const spoken=[...content.querySelectorAll('h3,.pa-say,.journey-copy,.journey-question,.quiz-choice,.answer-title,.answer-explanation')].filter(e=>!e.closest('details:not([open])')).map(e=>e.textContent).concat(feedback.textContent?[feedback.textContent]:[]).join('. ');
    if(!spoken)return;
    const token=++speechToken;const utterance=new SpeechSynthesisUtterance(spoken);utterance.lang=italian?'it-IT':'en-US';utterance.rate=.9;utterance.volume=1;
    const done=()=>{if(token!==speechToken)return;speaking=false;$('journeyReadAloud').textContent='Read to me';onSpeechChange(false);};
    utterance.onend=done;utterance.onerror=()=>{if(token!==speechToken)return;done();feedback.textContent='Reading aloud is unavailable here. You can read everything on this card.';};
    speaking=true;onSpeechChange(true);$('journeyReadAloud').textContent='Stop reading';window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);
  }
  function open(which='visit'){view=which;resetPending=false;openPanel('journey');}
  function travel(){if(!state.active){state.started?engine.resume():engine.start();}stopSpeech();goToStop(stop());}
  function collect(){if(!near){travel();return;}const result=engine.collect(stop().id);if(result.ok){view='visit';openPanel('journey');}}
  function renderAlbum(){
    title(state.completed?'Your voyage album is complete':'Your keepsake album');
    text(state.completed?'Eight places, eight keepsakes, and a little more of the ship’s story. Stay beside the ocean for as long as you like.':`${state.collectedIds.length} of ${JOURNEY_STOPS.length} keepsakes collected. Each one remembers a place aboard the ship.`);
    if(state.completed)content.append(button(italian?'Il tramonto a poppa':'Watch the sunset from the stern',()=>{closePanel();watchSunset();},true));
    activities.album(content,state.completed);
    const grid=element('div','keepsake-grid');for(const s of JOURNEY_STOPS){const found=state.collectedIds.includes(s.id),card=element('div','keepsake-card'+(found?' collected':''));card.append(keepsake(s),element('strong',null,s.souvenir.name),element('span',null,found?'Collected':'To discover'));grid.append(card);}content.append(grid);
    if(state.completed){content.append(button('Stay by the sea',closePanel));
      if(resetPending){text('Begin a fresh voyage? Your walking and sound preferences will stay as they are.');content.append(button('Yes, begin a new voyage',()=>{activities.reset();engine.reset();engine.start();view='visit';resetPending=false;render(true);},true),button('Keep my album',()=>{resetPending=false;render(true);}));}
      else content.append(button('Begin a new voyage',()=>{resetPending=true;render();}));
    }else content.append(button('Back to my visit',()=>{view='visit';render(true);},true));
  }
  function renderIntro(){
    title('A little voyage of discovery');
    text('Visit eight beautiful places, collect a keepsake in each, and enjoy two short questions at every stop. Allow about 20 minutes, or take longer.');
    const steps=element('ol','journey-how');for(const t of ['Choose “Take me there” to reach each place. You can also walk yourself.','Use the large Collect button when your keepsake is nearby.','Read the short story, then choose an answer. Hints are always available.'])steps.append(element('li',null,t));content.append(steps);
    text(engine.storageStatus==='ready'?'Everything waits for you. You can leave and continue another time.':'Everything waits for you. Keep this page open to continue your voyage.');
    content.append(button(state.started?'Continue my voyage':'Begin my voyage',()=>{state.started?engine.resume():engine.start();view='visit';render(true);},true));
  }
  function render(forceFocus=false){
    if(!visible)return;
    stopSpeech();content.replaceChildren();feedback.textContent='';
    document.body.classList.toggle('large-reading',larger);$('journeyLargeText').setAttribute('aria-pressed',String(larger));$('journeyLargeText').textContent=larger?'Standard text':'Larger text';
    $('journeyPause').hidden=!state.active;$('journeyPause').parentElement.hidden=state.completed;
    const s=stop();const badge=element('p','journey-step',state.completed?'A memory of the Atlantic':`Place ${state.stopIndex+1} of ${JOURNEY_STOPS.length} · ${state.collectedIds.length} ${state.collectedIds.length===1?'keepsake':'keepsakes'} collected`);content.append(badge);
    const inActivity=state.active && view==='visit' && state.stage==='read'&&!activities.hasDone(state.stopIndex);
    const reading=state.active&&view==='visit'&&['read','question','answer','stopComplete'].includes(state.stage);
    $('overlay').classList.toggle('with-scene',reading);
    $('panel').classList.toggle('passenger',inActivity||view==='album'||state.completed);
    compose(reading?state.stopIndex:null);
    if(view==='album'||state.completed)renderAlbum();
    else if(!state.active)renderIntro();
    else if(state.stage==='visit'||state.stage==='collect'){
      content.append(keepsake(s,true));title(s.title);text(s.lookFor);
      if(state.stopIndex===0&&state.stage==='visit')text('At each place, collect a keepsake and enjoy two short questions. Everything waits for you.');
      if(state.stage==='collect'&&near){text('Your keepsake is close by. Use the button below to add it to your album.');content.append(button('Collect '+s.souvenir.name.replace(/^A[n]? /i,'').replace(/^An /i,''),collect,true));}
      else{content.append(button('Take me there',travel,true));text('Or close this card and explore your way there. The signs and deck guide can help.');}
    }else if(inActivity){
      const page=element('div','activity-page');page.dataset.noTranslate='';
      content.append(page);
      activities.mount(page,state.stopIndex,()=>{render(true);});
    }else if(state.stage==='read'){
      content.append(keepsake(s,true));title(s.reading?.title||s.title);
      const paragraphs=s.reading?.paragraphs?.length?s.reading.paragraphs:[s.reading?.body||s.intro];for(const p of paragraphs)text(p);
      if(s.reading?.context)content.append(element('p','journey-context',s.reading.context));
      content.append(button('Try the two questions',()=>engine.beginQuestions(s.id),true));
      content.append(button(italian?'Ripeti l’attività':'Play the activity again',()=>{activities.replay(state.stopIndex);render(true);}));
      sources(s.sourceIds);
    }else if(state.stage==='question'){
      const q=engine.getCurrentQuestion();title(s.title);content.append(element('p','question-count',`Question ${state.questionIndex+1} of ${s.questions.length}`));const prompt=element('p','journey-question',q.prompt);prompt.id='journeyQuestion';content.append(prompt,feedback);
      const choices=element('div','quiz-choices');choices.setAttribute('role','group');choices.setAttribute('aria-labelledby','journeyQuestion');
      for(const option of q.choices){const b=button(option.text,()=>engine.answer(q.id,option.id));b.className='quiz-choice';b.dataset.choiceId=option.id;if(state.lastAnswer?.correct===false&&state.lastAnswer.choiceId===option.id){b.classList.add('considered');b.append(element('span','choice-note','Try another choice'));}choices.append(b);}content.append(choices);
      const help=element('div','quiz-help');help.append(button('A little hint',()=>{engine.showHint(q.id);feedback.textContent=q.hint;feedback.scrollIntoView({block:'nearest'});}),button('Show me the answer',()=>engine.showAnswer(q.id)));content.append(help);
      const clue=element('details','journey-clue');clue.append(element('summary',null,'Read the clue again'),element('p','journey-copy',s.reading?.body||s.intro));content.append(clue);
      if(state.lastAnswer?.correct===false)feedback.textContent='Have another look. '+q.hint;
    }else if(state.stage==='answer'){
      const q=engine.getCurrentQuestion(),a=state.lastAnswer,correct=q.choices.find(c=>c.id===q.correctId);
      title(a?.correct===true?'That’s right.':'Here is the answer.');content.append(element('p','answer-title',correct.text),element('p','answer-explanation',q.explanation));
      content.append(button(state.questionIndex+1<s.questions.length?'Next question':'Finish this visit',()=>engine.continueAfterAnswer(q.id),true));
    }else if(state.stage==='stopComplete'){
      content.append(keepsake(s,true));title('A memory for your album');text(`${s.souvenir.name} is yours to keep. You have visited ${state.stopIndex+1} of ${JOURNEY_STOPS.length} places.`);
      content.append(button(state.stopIndex===JOURNEY_STOPS.length-1?'Open my completed album':'Next place',()=>engine.nextStop(s.id),true),button('Look around a little longer',closePanel));
    }
    if(reading&&!inActivity&&[0,1,7].includes(state.stopIndex)&&['read','question'].includes(state.stage)){
      const scene=element('div','paper-scene');scene.dataset.pic=String(state.stopIndex);scene.setAttribute('aria-hidden','true');
      badge.after(scene);
    }
    if(feedback.parentElement!==content)content.append(feedback);
    const key=[view,state.active,state.stage,state.stopIndex,state.questionIndex,resetPending].join(':');
    if(forceFocus||key!==focusKey){focusKey=key;$('panel').scrollTop=0;requestAnimationFrame(()=>{if(!visible)return;if(resetPending){content.querySelectorAll('button')[content.querySelectorAll('button').length-1]?.focus();$('panel').scrollTop=$('panel').scrollHeight;return}content.querySelector('h3')?.focus({preventScroll:true});if(state.stage==='question'&&matchMedia('(max-height:600px) and (orientation:landscape)').matches)content.querySelector('.question-count')?.scrollIntoView({block:'start'});});}
  }
  function updateWelcome(){
    const saved=engine.storageStatus==='ready';
    $('quizTitle').textContent=state.completed?(italian?'Il mio album di ricordi':'My keepsake album'):state.started?(italian?'Riprendi il quiz':'Continue the quiz'):(italian?'Il quiz dei ricordi':'Keepsake quiz');
    $('quizHint').textContent=state.completed?(italian?'Sfoglia l’album o ricomincia':'View your album or play again'):(italian?'Otto tappe · 20 minuti':'Eight stops · 20 minutes');
    $('journeyWelcomeStatus').textContent=state.completed?'Your eight keepsakes are waiting in your album.':state.started?`${saved?'Your place is saved':'Current visit'} · Visit ${state.stopIndex+1} of ${JOURNEY_STOPS.length}`:'';
    $('welcome-help').textContent=saved?'Take your time. Your place is saved.':'Take your time. Keep this page open to continue your voyage.';
    $('journeyPause').textContent=italian?'Sospendi il quiz e passeggia':'Pause quiz and walk freely';
    $('journeyPause').parentElement.querySelector('p').textContent=saved?'Your place is saved. Come back whenever you like.':'Saving is unavailable in this browser. Progress stays while this page is open.';
  }
  function hud(){
    const show=state.active&&!state.completed;
    $('journeyHud').hidden=!show;
    document.body.classList.toggle('journey-active',show);
    if(!show)return;
    const s=stop(),key=[s.id,state.stage,near,state.collectedIds.length].join(':');if(key===lastHud)return;lastHud=key;
    $('journeyHudCount').textContent=`Place ${state.stopIndex+1} of ${JOURNEY_STOPS.length}`;$('journeyHudTitle').textContent=s.title;
    const collecting=state.stage==='collect'&&near,travelling=state.stage==='visit'||(state.stage==='collect'&&!near);
    $('journeyHudCopy').textContent=collecting?s.souvenir.name+' is nearby.':travelling?s.lookFor:'Your story and questions are ready. Take your time.';
    $('journeyHudAction').textContent=collecting?'Collect my keepsake':travelling?'Take me there':'Continue this visit';
  }
  engine.subscribe((snapshot,event)=>{state=snapshot;onStateChange?.(snapshot,event);updateWelcome();hud();if(event?.type==='hint')return;if(event?.type==='answer-retry'&&visible&&view==='visit'){
    const q=engine.getCurrentQuestion(),chosen=[...content.querySelectorAll('.quiz-choice')].find(b=>b.dataset.choiceId===state.lastAnswer?.choiceId);if(chosen){chosen.classList.add('considered');if(!chosen.querySelector('.choice-note'))chosen.append(element('span','choice-note','Try another choice'));}feedback.textContent='Have another look. '+q.hint;feedback.scrollIntoView({block:'nearest'});return;
  }render();});
  $('journeyHudAction').addEventListener('click',()=>{if(state.stage==='collect'&&near)collect();else if(state.stage==='visit'||state.stage==='collect')travel();else open();});
  $('journeyAlbumButton').addEventListener('click',()=>open('album'));
  $('journeyPause').addEventListener('click',()=>{engine.pause();closePanel();resumeWalk();});
  $('journeyReadAloud').hidden=!('speechSynthesis'in window&&'SpeechSynthesisUtterance'in window);$('journeyReadAloud').addEventListener('click',speak);
  $('journeyLargeText').addEventListener('click',()=>{larger=!larger;try{localStorage.setItem('leonardo-large-reading',String(larger));}catch{}render();});
  $('startJourney').addEventListener('click',()=>{beginWalk(state.started);if(!state.completed)state.started?engine.resume():engine.start();open();});
  $('journeyButton').addEventListener('click',()=>open());
  return {engine,open,collectIfNear(){if(state.active&&near&&state.stage==='collect'){collect();return true}return false},update(dt,{zone,player,running,paused=false,hidden=false}){
    const wasNear=near;if(running&&state.active){engine.tick(dt);const s=stop();near=!!player&&Math.abs(player.y-s.anchor.y)<1.2&&Math.hypot(player.x-s.anchor.x,player.z-s.anchor.z)<=4.5;if(state.stage==='visit'&&s.zoneIds.includes(zone?.id))engine.visit(zone.id);}else near=false;
    if(wasNear!==near&&visible&&view==='visit'&&state.stage==='collect')render(true);hud();$('journeyHud').classList.toggle('suspended',paused||hidden);
  },setVisible(value){visible=value;if(value){render(true);}else{stopSpeech();compose(null);$('overlay').classList.remove('with-scene');focusKey='';}},pause(){engine.pause();},getState:()=>state,stopSpeech,flush(){engine.flush?.();},ready(){updateWelcome();$('startJourney').disabled=false;}};
}

export {JOURNEY_STOPS};
