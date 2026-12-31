// Location-driven reading cards. This module is independent of the renderer.
export function readingSeconds(fact, extraTime=false) {
  const words=[fact.title,fact.body,fact.context].filter(Boolean).join(' ').trim().split(/\s+/).length;
  return Math.min(32,Math.max(15,6+words/2.8))*(extraTime?1.5:1);
}

export class DiscoveryEngine {
  constructor(facts,{seen=[],enabled=true,extraTime=false,onShow=()=>{},onHide=()=>{},onSeen=()=>{}}={}) {
    this.facts=facts;
    this.seen=new Set(seen.filter(id=>facts.some(f=>f.id===id)));
    this.enabled=enabled;this.extraTime=extraTime;
    this.onShow=onShow;this.onHide=onHide;this.onSeen=onSeen;
    this.clock=0;this.nextAt=5.5;this.zoneId=null;this.zoneSince=0;
    this.active=null;this.pinned=false;this.readingPause=false;
  }
  eligible(zoneId) {
    return this.facts.filter(f=>f.zones.includes(zoneId)||f.zones.includes('*'));
  }
  tick(dt,{zoneId,paused=false,preferredMenuId=null}={}) {
    if(paused||!this.enabled)return;
    this.clock+=Math.min(Math.max(dt,0),1);
    if(zoneId!==this.zoneId){this.zoneId=zoneId;this.zoneSince=this.clock;}
    if(this.active){
      if(this.active.phase==='reading'&&(this.pinned||this.readingPause))return;
      this.active.remaining-=Math.min(Math.max(dt,0),1);
      if(this.active.remaining<=0){
        if(this.active.phase==='reading'){
          this.active.phase='fading';this.active.remaining=1.1;this.onHide(this.active.fact,false);
        }else{this.active=null;this.nextAt=this.clock+6;this.onHide(null,true);}
      }
      return;
    }
    if(!zoneId||this.clock<this.nextAt||this.clock-this.zoneSince<1.2)return;
    const candidates=this.eligible(zoneId).filter(f=>!this.seen.has(f.id));
    // A physical menu board can stand just outside the restaurant's zone.
    // Only an explicit proximity selection may cross the normal zone filter.
    const preferred=preferredMenuId&&this.facts.find(f=>f.menuId===preferredMenuId&&!this.seen.has(f.id));
    const fact=preferred||candidates.find(f=>!f.zones.includes('*'))||candidates[0];
    if(!fact)return;
    const total=readingSeconds(fact,this.extraTime);
    this.active={fact,total,remaining:total,phase:'reading'};this.pinned=false;this.readingPause=false;
    this.seen.add(fact.id);this.onShow(fact);this.onSeen(fact.id);
  }
  dismiss() {
    if(!this.active)return;
    this.pinned=false;this.readingPause=false;this.active.phase='fading';this.active.remaining=1.1;
    this.onHide(this.active.fact,false);
  }
  setEnabled(value){
    this.enabled=!!value;
    if(!this.enabled){this.active=null;this.pinned=false;this.onHide(null,true);}
    else this.nextAt=this.clock+3;
  }
  togglePin(){if(this.active?.phase==='reading')this.pinned=!this.pinned;return this.pinned;}
  reset(){this.seen.clear();this.active=null;this.pinned=false;this.nextAt=this.clock+4;this.onHide(null,true);}
}
