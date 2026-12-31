// One language per page load keeps the ship, stories and archive in sync.
// Only display text is localised. Story, stop and saved-progress IDs stay put.
import {FACTS, FACT_SOURCES, MENUS} from './facts-data.js';
import {translateArchive,translateStops} from './italian-archive.js';
import {translateUI} from './italian-ui.js?v=touch1';

const LANGUAGE_KEY='leonardo-language';
function language(){
  try{
    const code=new URL(location.href).searchParams.get('lang');
    if(code==='it'||code==='en')return code;
  }catch{}
  try{return localStorage.getItem(LANGUAGE_KEY);}catch{return 'en';}
}
export const italian=language()==='it';
export function switchLanguage(){
  const target=italian?'en':'it', url=new URL(location.href);
  let saved=false;
  try{localStorage.setItem(LANGUAGE_KEY,target);saved=localStorage.getItem(LANGUAGE_KEY)===target;}catch{}
  if(!saved || url.searchParams.has('lang'))url.searchParams.set('lang',target);
  if(url.href===location.href)location.reload();
  else location.replace(url.href);
}
if(italian)translateArchive(FACTS,FACT_SOURCES,MENUS);
export const t=value=>italian&&typeof value==='string'?translateUI(value):value;
export const localizedStops=stops=>italian?translateStops(stops):stops;
export function localizedShip(ship){
  if(italian)for(const v of [...ship.zones,...ship.destinations]){
    for(const key of ['deck','name','subtitle','description'])if(v[key])v[key]=t(v[key]);
  }
  return ship;
}

let installed=false;
export function initLocale(){
  if(installed||!italian||typeof document==='undefined')return;
  installed=true;
  document.documentElement.lang='it';
  const attrs=['aria-label','title','placeholder'];
  const exclude='script,style,textarea,.pa-letter,[translate="no"],[data-no-translate],[contenteditable="true"]';
  const apply=node=>{
    if(node.nodeType===3){
      const prev=node.data,next=t(prev);
      if(next!==prev)node.data=next;
    }else if(node.nodeType===1){
      if(node.matches(exclude))return;
      for(const attr of attrs){
        const prev=node.getAttribute(attr);
        if(!prev)continue;
        const next=t(prev);if(next!==prev)node.setAttribute(attr,next);
      }
      for(const child of node.childNodes)apply(child);
    }
  };
  apply(document.body);
  const description=document.querySelector('meta[name="description"]');
  if(description)description.content=t(description.content);
  // Only text and accessibility labels need observing. Never observe scene,
  // style or class changes. Writes are conditional and translations idempotent.
  if(typeof MutationObserver==='undefined')return;
  const observer=new MutationObserver(records=>{
    for(const record of records){
      const element=record.target.nodeType===1?record.target:record.target.parentElement;
      if(!element?.isConnected||element.closest(exclude))continue;
      if(record.type==='childList'){
        for(const child of record.addedNodes)if(child.isConnected)apply(child);
      }else apply(record.target);
    }
  });
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});
}
