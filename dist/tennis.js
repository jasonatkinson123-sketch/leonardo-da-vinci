import {italian} from './locale.js';

const L=(en,it)=>italian?it:en;
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
function racket(x,side,colour){
  return '<g transform="translate('+x+' 143) scale('+side+' 1)"><g data-racket>'+
    '<path d="M-26 36L-3 4" stroke="#613a26" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M-27 36L-7 9" stroke="#dfae65" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M-26 36L-12 17" stroke="'+colour+'" stroke-width="7" stroke-linecap="round"/>'+
    '<g transform="translate(2 -12) rotate(25)"><ellipse rx="18" ry="25" fill="#fff6d7" stroke="#713d1e" stroke-width="4"/>'+
    repeat(7,i=>{const u=(i-3)/4,y=u*25,a=18*Math.sqrt(1-u*u);return '<path d="M'+(-a)+' '+y+'H'+a+'" stroke="#95734b"/>'})+
    repeat(7,i=>{const u=(i-3)/4,x=u*18,a=25*Math.sqrt(1-u*u);return '<path d="M'+x+' '+(-a)+'V'+a+'" stroke="#95734b"/>'})+
    '<ellipse rx="18" ry="25" fill="none" stroke="'+colour+'" stroke-width="3"/></g></g></g>';
}
function court(){
  return '<svg viewBox="0 0 480 208" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="480" height="208" fill="#cbe6df"/><circle cx="383" cy="44" r="29" fill="#ffcf75"/>'+
    '<path d="M0 75H480V139H0Z" fill="#327f90"/><path d="M0 83h110m24 11h55m-96 4h26m227-13h99m-124-4h50m9 11h74" stroke="#b6e1cc" stroke-width="3"/>'+
    '<path d="M0 114H480V210H0Z" fill="#c08c60"/><path d="M0 95H480M0 108H480" stroke="#fff6dc" stroke-width="3"/>'+
    repeat(11,i=>'<path d="M'+(8+i*46)+' 90v25" stroke="#fff8df" stroke-width="4"/>')+
    '<path d="M0 90H480" stroke="#824628" stroke-width="5"/>'+
    '<path d="M69 122H411L508 208H-28Z" fill="#318071" stroke="#eee7c9" stroke-width="3"/>'+
    '<path d="M55 135H425M-6 189H486M167 123l-36 85m182-85l36 85m-199-45h180" fill="none" stroke="#e3e8ca" stroke-width="2"/>'+
    '<g stroke="#203f4b"><path d="M230 83L250 145V202L230 130Z" fill="#194052" fill-opacity=".48"/>'+
    repeat(6,i=>'<path d="M230 '+(88+i*7)+'l20 '+(62+i*2)+'"/>')+
    '<path d="M230 129V83L250 145V202" fill="none" stroke-width="5"/></g>'+
    '<path d="M230 83L250 145" stroke="#fff9da" stroke-width="4"/>'+
    '<g data-gull transform="translate(185 91)"><path d="M-11-6v6m8-6v6" stroke="#d77c1a" stroke-width="3"/>'+
    '<path d="M-34-22L-22-10Q-7 3 8-12L10-21Q8-34-3-26L-9-19Z" fill="#fffdef" stroke="#294756" stroke-width="1.6"/>'+
    '<path data-wing d="M-5-17Q-17-25-31-21Q-24-8-5-15Z" fill="#7896a5" stroke="#395462" stroke-width="1.7"/>'+
    '<path d="M9-21L20-18L9-15Z" fill="#e89923"/><circle cx="4" cy="-22" r="1.9" fill="#172f39"/></g>'+
    racket(62,1,'#194965')+racket(418,-1,'#b83925')+
    '<ellipse data-shadow cx="94" cy="171" rx="10" ry="3.3" fill="#103a3c" opacity=".5"/>'+
    '<g data-ball transform="translate(94 131)"><circle r="10.5" fill="#fff469" stroke="#38492b" stroke-width="2"/>'+
    '<path d="M-5-8q8 8 0 16M6-8q-8 8 0 16" fill="none" stroke="#fff" stroke-width="2"/></g></svg>';
}
const style=`
.bel-tennis{color:#173949;background:#fcf1d9;border-radius:7px;padding:clamp(10px,2vw,17px);font:500 1rem/1.35 system-ui;position:relative}
.bel-tennis svg{display:block;width:100%;height:auto;max-height:30dvh;background:#cbe6df;border-radius:5px}
.bel-tennis .bel-title{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px;font:600 1.19rem/1.18 Georgia,serif}
.bel-tennis output{font:700 1.15rem system-ui;white-space:nowrap;font-variant-numeric:tabular-nums}
.bel-tennis .bel-turn{display:flex;gap:8px;margin-top:10px}
.bel-tennis .bel-turn button,.bel-tennis .bel-return{width:100%;margin:0;flex:1;min-width:0;min-height:64px;line-height:1.24;font-weight:650;padding:8px;border-radius:7px;background:#194965;color:white;border:2px solid transparent;box-shadow:none;letter-spacing:normal;font-size:1.05rem;cursor:pointer;touch-action:manipulation}
.bel-tennis .bel-turn button+button{background:#a73722}
.bel-tennis .bel-turn button:disabled{color:#504a40;background:#eee2ca;border-color:#b5a383;opacity:1;cursor:default}
.bel-tennis .bel-turn button:focus-visible,.bel-tennis .bel-return:focus-visible{outline:3px solid #1a252d;outline-offset:2px}
.bel-tennis .bel-note{margin:10px 0 0;font:500 1.04rem/1.34 system-ui;color:#173949}
.bel-tennis .bel-lob{display:flex;gap:10px;align-items:center;min-height:45px;color:#173949;font-weight:600;cursor:pointer}
.bel-tennis .bel-lob input{width:24px;height:24px;margin:0;accent-color:#194965;appearance:auto}
.bel-tennis .bel-return{background:#19584e;min-height:52px;display:block;margin-top:12px}
.bel-tennis [hidden]{display:none!important}
@media(max-height:480px){.bel-tennis{display:grid;grid-template-columns:1fr 1fr;gap:6px 11px;align-items:center}.bel-tennis svg{grid-row:2/4}.bel-tennis .bel-title,.bel-tennis .bel-note{grid-column:1/-1;margin:0}.bel-tennis .bel-turn,.bel-tennis .bel-return{margin:0}.bel-tennis .bel-turn button{font-size:.97rem;padding:4px}}
`;

// A shared rally. There is no missed shot or timed action, even when the
// next player takes a long time to pick up the phone.
export function playTennis(root){
  const box=document.createElement('section');
  box.className='bel-tennis';box.dataset.noTranslate='';
  box.innerHTML='<style>'+style+'</style><div class="bel-title"><span>'+L('Ten shots together','Dieci colpi insieme')+'</span><output>0 / 10</output></div>'+
    court()+'<div class="bel-turn"><button type="button"></button><button type="button"></button></div>'+
    '<label class="bel-lob"><input type="checkbox">'+L('High lob','Pallonetto alto')+'</label>'+
    '<p class="bel-note" role="status"></p><button class="bel-return" type="button" hidden>'+L('Play again','Giochiamo ancora')+'</button>';
  root.replaceChildren(box);
  const one=q=>box.querySelector(q),ball=one('[data-ball]'),shadow=one('[data-shadow]'),gull=one('[data-gull]'),wing=one('[data-wing]');
  const score=one('output'),note=one('.bel-note'),lob=one('input'),again=one('.bel-return');
  const bats=[...box.querySelectorAll('[data-racket]')],buttons=[...box.querySelectorAll('.bel-turn button')];
  const calm=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const names=[L('Blue','Blu'),L('Red','Rosso')];
  let count=0,raf=0,active=true,busy=false;
  function position(x,y,spin=0){
    ball.setAttribute('transform','translate('+x+' '+y+') rotate('+spin+')');
    shadow.setAttribute('cx',x);shadow.setAttribute('rx',6+y/30);
  }
  function prompt(){
    const done=count===10;
    score.textContent=count+' / 10';
    buttons.forEach((b,i)=>{
      b.disabled=i!==count%2;
      b.textContent=names[i]+(b.disabled?'':count?L(' · Return',' · Rispondi'):L(' · Serve',' · Batti'));
    });
    one('.bel-turn').hidden=one('.bel-lob').hidden=done;
    again.hidden=!done;
    note.textContent=done?L('Ten in a row! The gull wants to join your team.','Dieci di fila! Il gabbiano vuole entrare in squadra.'):
      !count?L('Take turns tapping Blue and Red. The ball will wait for you.','Toccate a turno Blu e Rosso. La palla vi aspetta.'):
      count===5?L('A header from a seagull! Red plays next.','Colpo di testa del gabbiano! Tocca al Rosso.'):
      count%2?L('Red’s turn. Take your time.','Tocca al Rosso. Senza fretta.'):L('Blue’s turn. Take your time.','Tocca al Blu. Senza fretta.');
  }
  function serve(side){
    if(!active||busy||count===10||side!==count%2)return;
    busy=true;
    const high=lob.checked,header=count===4,sign=side?-1:1;
    const start=performance.now(),duration=header?1510:high?1240:940;
    const focus=document.activeElement===buttons[side];
    function frame(now){
      if(!active)return;
      const t=calm?1:Math.min(1,Math.max(0,(now-start)/duration));
      const x=240+sign*(t-.5)*292;
      // First bounce just inside the far baseline. The racket takes
      // the ball on the rise, ready to return it at the next tap.
      const u=Math.min(1,t/.77),v=Math.max(0,(t-.77)/.23);
      const apex=header?119:high?115:83;
      let y=131+30*u-4*apex*u*(1-u)-30*v-32*v*(1-v);
      if(header){
        const lift=Math.sin(t*Math.PI);
        const meet=131+30*(.5/.77)-4*apex*(.5/.77)*(1-.5/.77);
        const gy=91+(meet+38-91)*lift;
        gull.setAttribute('transform','translate('+(185+54*lift**2)+' '+gy+')');
        wing.setAttribute('transform','rotate('+(27*Math.sin(8*Math.PI*t))+ ' -7 -16)');
        if(t>.5&&t<.77){const k=(t-.5)/.27;y-=4*40*k*(1-k)}
      }
      position(x,y,sign*t*620);
      bats[side].setAttribute('transform','rotate('+(37*Math.sin(Math.PI*Math.min(t*4,1)))+')');
      if(t<1){raf=requestAnimationFrame(frame);return}
      count++;busy=false;raf=0;
      gull.setAttribute('transform','translate(185 91)');wing.removeAttribute('transform');
      prompt();
      if(focus)(count===10?again:buttons[count%2]).focus({preventScroll:true});
    }
    frame(start);
  }
  buttons.forEach((b,i)=>b.onclick=()=>serve(i));
  again.onclick=()=>{
    count=0;lob.checked=false;position(94,131);prompt();buttons[0].focus({preventScroll:true});
  };
  prompt();
  return ()=>{active=false;if(raf)cancelAnimationFrame(raf);box.remove()};
}
