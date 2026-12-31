import {italian} from './locale.js';
import {MENUS} from './facts-data.js';

const L=(en,it)=>italian?it:en;
const rooms={
  dining:'luncheon-1963-07-01',
  cabindining:'luncheon-1960-09-03',
  touristdining:'gala-1961-07-07'
};
// The order follows the six selections in each archive record.
// Illustrations, diners' choices and comments belong to the fictional voyage.
const plates={
  dining:[
    ['rice','Teresa','I like risotto that moves like a little wave. This one has the whole Atlantic to help it.','Il risotto mi piace all’onda. Qui ha tutto l’Atlantico che gli dà una mano.'],
    ['fusilli','Bianca','Six spirals got on my fork. Only two made it to my mouth!','Sei fusilli sulla forchetta. In bocca ne sono arrivati due!'],
    ['pepperpot','Enzo','A little pepper, I said. My nose just sounded the ship’s whistle!','Avevo detto poco pepe. Ho appena starnutito come la sirena della nave!'],
    ['peppers','Nino','The red one is mine. The yellow one is yours. Shall we go halves on both?','Il rosso è mio, il giallo è tuo. Facciamo a metà di tutti e due?'],
    ['margherita','Sandra','I only asked for a thin slice. Then I asked for another thin slice.','Ne ho chiesto una fettina sottile. Poi ne ho chiesto un’altra, sempre sottile.'],
    ['chocolate','Giulia','I saved you the last bite. It took tremendous willpower.','Ti ho lasciato l’ultimo boccone. Che fatica resistere!']
  ],
  cabindining:[
    ['egg','Adriana','The soup is full of little clouds. Look, there’s a rabbit!','Che nuvolette nella minestra! Guarda, quella è un coniglio!'],
    ['saffron','Gino','My grandson thinks I’ve ordered a plate of gold.','Mio nipote crede che abbia ordinato un piatto d’oro.'],
    ['omelette','Rosa','I can flip an omelette with one hand. Catching it is another matter.','La giro con una mano sola. Il guaio è riprenderla.'],
    ['lemon','Piero','I practised my sour face and then the pie was sweet!','Ho fatto le prove per la smorfia da limone. E invece la torta è dolce!'],
    ['tarts','Lina','The waiter brought three. One for me, one for you and one to argue over.','Il cameriere ne ha portate tre. Una a me, una a te e una da litigare.'],
    ['strawberry','Beppe','My tongue is pink. Is yours?','Ho la lingua tutta rosa. Fammi vedere la tua!']
  ],
  touristdining:[
    ['shrimp','Rita','They’re curled up like tiny question marks. What are they asking?','Sembrano tanti punti interrogativi. Chissà che cosa chiedono!'],
    ['vichyssoise','Silvio','I was halfway through blowing on it when I remembered it was cold.','Stavo ancora soffiando sul cucchiaio quando mi sono ricordato che era fredda.'],
    ['lobster','Nella','What a fine name for a dish. Shall we put on our best manners?','Con un nome così elegante ci vorranno le buone maniere!'],
    ['punch','Italo','A toast to whoever has to wash all these glasses!','Un brindisi a chi dovrà lavare tutti questi bicchieri!'],
    ['amicizia','Luciana','If the cake is called Friendship, surely it comes with two forks.','Se la torta si chiama Amicizia, ci vogliono due forchette!'],
    ['sherbet','Dino','I’m eating it slowly. Last time my eyebrows froze.','Vado piano. L’altra volta mi si sono gelate le sopracciglia.']
  ]
};
const capriGuests={a:[4,'Sandra'],b:[1,'Pietro'],c:[0,'Ernesto'],d:[1,'Bianca'],e:[0,'Teresa'],f:[2,'Enzo'],g:[3,'Nino'],h:[5,'Giulia']};
const el=(tag,cls='',text='')=>{
  const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;
};
function button(cls,text,action){
  const b=el('button','ts-button '+cls,text);
  b.type='button';b.addEventListener('click',action);return b;
}

// The small drawings use the same printed palette as the menu. Shapes have
// separate plate and food layers, so a bite only removes food.
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(t,body)=>'<g transform="'+t+'">'+body+'</g>';
const path=(d,c,s='none',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const sprig=group('rotate(-35)',path('M0 3Q-19 -2 -11 -17Q-1 -16 0 0Q-3 -18 16 -17Q15 -3 0 1','#32754c')+
  path('M0 5V0L-8 -12M0 1L12 -14','none','#a1be68',1.8));
const citrus=group('rotate(17)',dot(0,0,20,'#d49937')+dot(0,0,18,'#fff8cb')+range(8,i=>group('rotate('+45*i+')',path('M0 0L-5 -14Q0 -17 5 -14Z','#f4c958'))));
const cherry=dot(1,2,8,'#9d3929')+dot(-1,0,7,'#d74636')+dot(-3,-3,2,'#f79d6a');
function scatter(count,r,fn){
  return range(count,i=>{
    const a=2.39996*i,d=r*Math.sqrt((i+.5)/count);
    return group('translate('+Math.round(Math.sin(a)*d)+' '+Math.round(Math.cos(a)*d)+') rotate('+(i*101%360)+')',fn(i));
  });
}
function rice(gold){
  return dot(0,3,68,'#9e5926')+dot(0,0,68,gold?'#dd9326':'#e5b357')+
    scatter(152,65,i=>path('M-7 0Q0 -5 7 0Q2 5 -7 0',i%3?'#ffdfa1':gold?'#f9b62c':'#fff1bf'))+
    scatter(17,58,i=>dot(0,0,1+i%2,'#6f6e26'));
}
function meal(key){
  switch(key){
    case 'saffron':case 'rice':return rice(key==='saffron')+sprig;
    case 'fusilli':return dot(0,1,66,'#aa4129')+
      scatter(28,57,i=>path('M-13 -3Q-2 -10 -6 1T3 1T13 2','none','#8e3524',10)+
      path('M-13 -5Q-2 -12 -6 -1T3 -1T13 0','none',i%3?'#f3a145':'#ec6c32',8)+
      path('M-13 -7Q-2 -14 -6 -3T3 -3T13 -2','none','#ffe39b',2))+
      scatter(53,56,i=>dot(0,0,1+i%2,'#fff4ba'))+sprig;
    case 'pepperpot':return dot(0,0,68,'#a4482a')+dot(1,2,66,'#cf6835')+
      scatter(36,57,i=>path('M-7 -2L1 -5L7 4L-5 5Z',['#f3bc6c','#6f7f35','#ab3325','#814324'][i%4]))+sprig;
    case 'egg':return dot(0,0,68,'#d9912a')+dot(0,1,66,'#e7b354')+
      scatter(41,58,i=>path('M-8 -4q5 7 9 1t6 7q-7 -4 -12 0Z',i%3?'#fff3c3':'#ffe283'))+
      scatter(24,60,()=>dot(0,0,1.7,'#466037'));
    case 'vichyssoise':return dot(0,0,68,'#b39956')+dot(1,1,66,'#f2e1ab')+
      path('M1 -5Q0 14 -14 6T0 -22T35 15T-28 28Q-66 0 -26 -39','none','#fff6d6',6)+
      scatter(23,55,()=>path('M-4 -1H4V1H-4Z','#53773b'))+sprig;
    case 'peppers':return range(7,i=>group('rotate('+51*i+')',
      path('M-3 -11C-32 -37 -21 -69 -4 -70C13 -78 33 -51 7 -13Z',i%2?'#f8ae24':'#c74926','#933821',2)+
      path('M10 -28Q22 -66 -3 -63','none',i%2?'#ffe991':'#ffab6d',5)+
      path('M-5 -53l-4 11M-11 -51l-1 7','none','#74321e',2)))+sprig;
    case 'omelette':return group('rotate(-21)',
      path('M-72 -25 Q-4 -32 68 -22Q64 64 -5 61Q-73 59 -72 -25','#aa5a24')+
      path('M-72 -28Q-10 -37 69 -29Q70 52 -3 53Q-69 54 -72 -28','#f6b13e')+
      path('M-69 -24Q-16 -33 66 -25','none','#ffeaa2',5)+
      group('translate(0 7) scale(1 .53)',scatter(43,56,i=>dot(0,0,i%3+1.5,i%3?'#bc6b25':'#627634')))+
      group('translate(26 -43)',cherry)+group('translate(42 -46)',cherry)+group('translate(21 -31)',sprig));
    case 'tarts':return range(3,i=>group('rotate('+120*i+') translate(0 -41)',
      dot(1,3,32,'#ae5e26')+range(15,j=>group('rotate('+24*j+')',dot(0,25,7,'#e2a14b')))+
      dot(0,0,23,'#fce4a3')+group('translate(-6 6)',cherry)+group('translate(8 0)',cherry)+sprig));
    case 'sherbet':case 'strawberry':{
      const pink=key==='strawberry';
      return range(3,i=>group('rotate('+120*i+') translate(0 -32)',
        dot(1,3,37,pink?'#b4374d':'#be9437')+dot(0,-1,36,pink?'#ee8690':'#ffdf79')+
        path('M-25 -6Q-17 -29 8 -25','none',pink?'#ffc0ae':'#fff4bf',6)+
        scatter(17,30,()=>dot(0,0,1.4,pink?'#cd4153':'#efad3e'))))+
        group('translate(-26 -10)',pink?cherry:citrus)+sprig;
    }
    case 'shrimp':return dot(0,0,45,'#a53328')+dot(-1,-3,43,'#e87852')+
      range(7,i=>group('rotate('+51*i+') translate(0 -54)',
      path('M-12 10C-37 -16 2 -35 15 -11Q20 -1 11 8L16 16L2 15Q14 -7 4 -9Q-12 -12 -12 10','#fa9972','#c34c38',2)+
      path('M-20 -6L-11 -3M-11 -18L-6 -10M1 -19V-11M12 -15L8 -9','none','#fff1c3',4)))+citrus;
    case 'lobster':return rice(false)+range(5,i=>group('rotate('+72*i+') translate(0 -37)',
      dot(0,1,23,'#ab412b')+dot(0,0,21,'#ec7952')+dot(-1,0,16,'#ffdbb6')+
      path('M-13 -4Q-7 13 10 9','none','#fff5d2',4)))+sprig;
    case 'punch':return dot(0,0,72,'#adc1bf')+dot(0,0,68,'#f7ffff')+dot(0,0,65,'#da8a48')+
      dot(0,0,61,'#efb461')+scatter(27,58,i=>dot(0,0,i%3+1,'#fff8cf'))+
      group('translate(30 -38)',citrus)+group('translate(-25 9)',cherry)+sprig;
    default:{
      const [crust,base,icing]={
        chocolate:['#612c20','#a04d32','#723223'],margherita:['#b26c2c','#ebaf5a','#f2d58c'],
        amicizia:['#b56d4b','#e39382','#ffede0'],lemon:['#aa6028','#e8af3e','#ffdf6e']
      }[key];
      const wedge='M-55 -52Q0 -84 55 -52L0 57Z';
      return group('rotate(24)',group('translate(0 14)',path(wedge,crust))+
        group('translate(0 8)',path(wedge,base))+path(wedge,icing,crust,2)+
        range(6,i=>group('translate('+(i*15-37.5)+' '+(-54+Math.abs(i-2.5)**2)+')',
          dot(0,2,8,'#e0b47b')+dot(-1,-1,8,'#fff7dc')))+
        group('translate(0 -21) scale(.64 .92)',scatter(36,35,()=>dot(0,0,1.5,key==='chocolate'?'#eda67b':'#fffde9')))+
        group('translate(0 -21)',key==='lemon'?citrus:cherry+sprig));
    }
  }
}


const spooned=new Set(['vichyssoise','pepperpot','egg','rice','saffron','strawberry','sherbet']);
const soups=new Set(['vichyssoise','pepperpot','egg']);
const liner=path('M-35 -4H32L22 7H-22ZM-19 -6V-14H19V-6ZM-6 -16L-8 -24H1L4 -16Z','#215262')+
  path('M-34 12q7 -4 14 0t14 0t14 0t14 0t14 0M-27 18q7 -4 14 0t14 0t14 0t14 0','none','#39788a',2);
function serveIllustration(key,taken){
  const bite=taken>0&&taken<3,liquid=soups.has(key),drink=key==='punch';
  const dish=meal(key);
  // Paint the exposed porcelain directly. Fragment-only SVG mask URLs
  // may point to a different page when hosted under a <base> element.
  const holes=!bite||liquid||drink?'':path('M-70 34A78 78 0 0 0 70 34Q48 14 31 18Q11 3 -6 14Q-25 5 -47 19Z','#fffcf3')+
    (taken===2?group('rotate(124)',path('M-70 34A78 78 0 0 0 70 34Q48 17 31 18Q7 -12 -6 4Q-25 -3 -47 19Z','#fffcf3')):'');
  const empty=group('translate(0 4)',liner)+
    (liquid||drink?'':range(10,i=>dot(Math.sin(i*17)*57,32+Math.cos(i*5)*14,i%3+1,'#c78b45')));
  const rim=dot(0,0,108,'#c19c5e')+dot(0,0,106,'#fffefa')+dot(0,0,99,'#29576b')+
    dot(0,0,95,'#e7b85c')+dot(0,0,93,'#fffdf5')+
    range(48,i=>group('rotate('+(7.5*i)+')',dot(0,88,1.3,'#a37439')))+
    dot(0,0,83,'#d3c9af')+dot(0,2,81,'#fffcf3');
  const angle=spooned.has(key)?-29:-34;
  const silver=spooned.has(key)?
    path('M-3 -27C-24 -32 -19 -73 0 -74C19 -73 24 -32 3 -27Z','#ced3ce','#f7fbef',1.8)+
    path('M-6 -37Q-16 -54 -3 -65','none','#899a97',3):
    path('M-12 -77V-40Q-12 -27 0 -27T12 -40V-77M-4 -77V-36M4 -77V-36','none','#a7b7b7',4);
  const cutlery=drink?'':group('translate(112 56) rotate('+angle+')',
    path('M0 -29L0 61','none','#839798',10)+path('M1 -31V60','none','#f6f2de',6)+silver);
  return '<svg class="ts-art" aria-hidden="true" viewBox="-138 -119 283 238" xmlns="http://www.w3.org/2000/svg">'+
    (drink?dot(0,0,87,'#e3bb72')+dot(0,0,84,'#f7eedc'):rim)+
    (taken===3?empty:(liquid?group('scale('+(1-.2*taken)+')',dish):dish)+holes)+
    '<g class="ts-cutlery">'+cutlery+'</g></svg>';
}

export function serveTable(root,roomId,options={}){
  const menu=MENUS.find(m=>m.id===rooms[roomId]);
  if(!menu)throw new RangeError('Unknown restaurant');
  const dishes=menu.dishes,cast=plates[roomId];
  const visit=roomId==='dining'&&/^capri-[a-h]$/.test(options.guest)?capriGuests[options.guest.at(-1)]:null;
  let chosen=visit?visit[0]:0,taken=0,guest=visit?visit[1]:cast[chosen][1];
  const book=el('section','ts-book');
  book.dataset.noTranslate='';book.lang=italian?'it':'en';book.dataset.menuId=menu.id;
  const leaves=el('div','ts-leaves'),card=el('div','ts-card'),place=el('div','ts-place');
  const label=el('div','ts-brand','Italia   ·   Leonardo da Vinci');
  const name=el('h3','ts-title',menu.meal);
  const date=el('div','ts-date',menu.dateLabel);
  const guide=el('p','ts-guide',L('Choose a dish to see it served.','Scegli un piatto per vederlo a tavola.'));
  const flip=button('ts-fold',L('What are they eating?','Che cosa mangiano?'),()=>choose(chosen));
  const list=el('div','ts-list');
  const rows=dishes.map((dish,i)=>{
    const row=button('ts-dish','',()=>choose(i));
    row.dataset.dish=i;
    const index=el('span','ts-index',String(i+1).padStart(2,'0'));
    index.setAttribute('aria-hidden','true');
    row.append(index,el('span','',dish.name));list.append(row);return row;
  });
  card.append(label,name,date,guide,list,flip);
  const back=button('ts-back',L('‹ Menu','‹ Menù'),()=>{
    book.dataset.leaf='menu';rows[chosen].focus({preventScroll:true});top();
  });
  const tableName=el('div','ts-name'),heading=el('h4','ts-course');heading.tabIndex=-1;
  const service=el('div','ts-service');
  const picture=button('ts-plate','',()=>taste(false));
  const line=el('p','ts-line');line.setAttribute('role','status');line.setAttribute('aria-atomic','true');
  const bite=button('ts-bite','',()=>taste(false));
  const share=button('ts-share','',()=>taste(true));
  const next=button('ts-next',L('Next table ›','Altro tavolo ›'),()=>choose((chosen+1)%dishes.length));
  const buttons=el('div','ts-controls');buttons.append(bite,share);
  service.append(picture);
  const inline=el('div','ts-turn');inline.append(back,next);
  place.append(inline,tableName,heading,service,line,buttons);
  leaves.append(card,place);
  const history=el('details','ts-source');
  const summary=el('summary','',L('About this menu','La storia del menù'));
  const origin=el('p','',menu.note);
  const legend=el('p','ts-credit',L('Selections from a surviving menu. The plates and table talk are imagined.','Piatti da un menù d’epoca. Illustrazioni e conversazioni sono di fantasia.'));
  history.append(summary,origin);
  book.append(leaves,legend,history);
  root.replaceChildren(book);
  function top(){
    const panel=book.closest('#panel');if(panel)panel.scrollTop=0;
  }
  function choose(i){
    chosen=i;guest=cast[i][1];taken=0;
    draw();book.dataset.leaf='plate';heading.focus({preventScroll:true});top();
  }
  function taste(sharing){
    if(taken===3){taken=0;draw();return}
    ++taken;draw(sharing);
  }
  function draw(sharing=false){
    const [key,,en,it]=cast[chosen],dish=dishes[chosen],toast=key==='punch',finished=taken===3;
    const caption=L(guest+'’s choice','La scelta di '+guest);
    tableName.textContent=caption;heading.textContent=dish.name;
    rows.forEach((b,i)=>b.setAttribute('aria-pressed',String(chosen===i)));
    // Only predefined geometric paths go into the SVG. All menu text and
    // passenger names are placed through textContent.
    picture.innerHTML=serveIllustration(key,taken);
    picture.classList.toggle('ts-taste',taken>0);
    picture.classList.toggle('ts-toast',toast);
    bite.textContent=finished?L('More, please','Ancora, grazie'):toast?L('Raise the glass','Alza il calice'):
      spooned.has(key)?L('Try a spoonful','Un cucchiaio'):L('Take a bite','Un boccone');
    picture.setAttribute('aria-label',dish.name+' · '+bite.textContent);
    share.textContent=toast?L('Toast together','Brindiamo'):L('Share a bite','Dividiamo');
    if(finished&&document.activeElement===share)bite.focus({preventScroll:true});
    share.hidden=finished;
    const remarks=toast?
      [L('To the captain!','Al comandante!'),L('To the cooks!','Ai cuochi!'),L('And to the two of us!','E a noi due!')]:
      [L('One for me…','Un boccone a me…'),L('I left the best bit for last.','Il boccone più buono l’ho tenuto per ultimo.'),
       L('Who ate it all? Even the ship on the plate looks surprised!','Chi si è mangiato tutto? È rispuntata perfino la nave!')];
    const reply=taken===3?L('Grazie! Shall we try another?','Grazie! Assaggiamo qualcos’altro?'):L(en,it);
    line.textContent=taken===0?dish.description:sharing?guest+'  «'+reply+'»':remarks[taken-1];
  }
  book.dataset.leaf=visit?'plate':'menu';
  draw();
}

