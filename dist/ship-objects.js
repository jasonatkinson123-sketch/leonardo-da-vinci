import * as T from './vendor/three.module.js';

// Register touch volumes at construction time, before identical parts are
// instanced together. No extra raycasts against the thousands of hull pieces.
export function fitObjects({root,instance,box,cyl,mats:m,texture}){
  const items=[],pi=Math.PI;
  function add(kind,x,y,z,w,h,d,opts={}){
    const item={kind,x,y,z,w,h,d,...opts};
    item.box=new T.Box3(new T.Vector3(x-w/2,y-h/2,z-d/2),new T.Vector3(x+w/2,y+h/2,z+d/2));
    items.push(item);
    return item;
  }
  function seat(x,y,z,yaw,type){
    const [w,d,eye,pitch]={
      chair:[.78,.76,1.28,-.165],sofa:[2.31,1,1.25,-.12],bench:[2.1,.56,1.33,-.12],
      deckchair:[.88,2.03,1.04,-.055],stool:[.57,.57,1.53,-.21],bed:[1.68,2.44,1.48,-.15]
    }[type];
    const swap=Math.abs(Math.sin(yaw))>.6&&type!=='bed';
    const eyeZ=z-(type==='deckchair'?.49:0);
    return add('seat',x,y+.62,z,swap?d:w,1.14,swap?w:d,{type,yaw,pitch,eye:[x,y+eye,eyeZ],floor:y});
  }
  function dining(x,y,z){
    const room=y<6?'touristdining':z>20?'cabindining':'dining';
    add('menu',x,y+.78,z,2.26,.39,2.26,{room});
    add('coffee',x+.41,y+.941,z+.742,.25,.21,.25);
    add('menu',x-.439,y+.858,z+.7,.3,.12,.39,{room,small:true});
  }
  function cardTable(x,y,z){
    const numbers=z<24;
    const kind=numbers?'tombola':'scopa';
    add(kind,x,y+.73,z,1.55,.35,1.55);
    const print=texture(384,256,(q,w,h)=>{
      q.fillStyle='#faedcb';q.fillRect(0,0,w,h);q.fillStyle='#a03426';q.font='bold 36px Georgia';
      q.textAlign='center';q.fillText(numbers?'TOMBOLA':'SCOPA',w/2,49);
      if(numbers){
        q.font='bold 26px Georgia';q.strokeStyle='#a03426';q.lineWidth=2;
        for(let r=0;r<3;r++)for(let c=0;c<9;c++){
          const sx=12+40*c,sy=69+56*r;
          q.strokeRect(sx,sy,40,56);if((r+c)%2||c===4)q.fillText(c*10+r+2,sx+20,sy+38);
        }
      }else{
        for(let i=0;i<3;i++){q.save();q.translate(78+114*i,148);q.rotate((i-1)*.14);
          q.fillStyle='#fff';q.fillRect(-48,-71,96,142);q.lineWidth=4;q.strokeStyle='#15395a';q.strokeRect(-48,-71,96,142);
          for(let j=0;j<=i;j++){q.beginPath();q.fillStyle=i===1?'#216549':'#b74c2a';q.arc(0,(j-i/2)*38,16,0,pi*2);q.fill()}q.restore()}
      }
    });
    const pad=new T.Mesh(new T.PlaneGeometry(.81,.54),new T.MeshLambertMaterial({map:print}));
    pad.position.set(x,y+.74,z);pad.rotation.x=-pi/2;root.add(pad);
    for(let n=0;n<6;n++){
      const a=n*.29-2.25;
      if(numbers)cyl(n%2?m.coral:m.ochre,x+.553*Math.cos(a),y+.754,z+.546*Math.sin(a),.059,.031);
      else instance('box',n%2?m.linen:m.coral,x+.535,y+.75+n*.015,z,.144,.015,.235,0,.1*n,0);
    }
  }
  function shuffle(x,y,z){
    // The same painted coordinates drive the projected shots and scoring.
    const court={tip:48,ten:236,eight:410,base:588,half:171};
    const lane=texture(384,1024,(q,w,h)=>{
      const {tip,ten,eight,base,half}=court;
      const side=v=>half*(v-tip)/(base-tip);
      q.fillStyle='#285c57';q.fillRect(0,0,w,h);
      q.strokeStyle='#e9d0a3';q.lineWidth=4;q.strokeRect(7,7,w-14,h-14);
      q.strokeStyle='#fdf1cf';q.lineWidth=1.5;q.strokeRect(14,14,w-28,h-28);
      for(const [lo,hi,tone] of [[tip,ten,'#994831'],[ten,eight,'#397b72'],[eight,base,'#2e6966']]){
        q.beginPath();q.moveTo(192+side(lo),lo);q.lineTo(192+side(hi),hi);
        q.lineTo(192-side(hi),hi);q.lineTo(192-side(lo),lo);q.closePath();
        q.fillStyle=tone;q.fill();q.lineWidth=5;q.stroke();
      }
      q.fillStyle='#fff4d6';q.fillRect(189.5,ten,5,base-ten);
      q.textAlign='center';q.textBaseline='middle';
      q.font='bold 62px Georgia';q.fillText('10',192,175,79);
      q.font='bold 60px Georgia';
      for(const s of [-1,1]){
        q.fillText('8',192+s*44,324);q.fillText('7',192+s*72,499);
        for(let i=0;i<3;i++){
          const u=192+s*136,v=124+i*24;
          q.beginPath();q.moveTo(u-12,v);q.lineTo(u,v-12);q.lineTo(u+12,v);q.stroke();
        }
      }
      q.fillRect(16,633,352,4);q.fillRect(16,835,352,4);
      q.fillStyle='#e9d0a3';q.font='bold 32px Georgia';q.fillText('SHUFFLEBOARD',192,975);
    });
    const mat=new T.MeshLambertMaterial({map:lane,emissiveMap:lane,emissive:0xffffff,emissiveIntensity:.32});
    const board=new T.Mesh(new T.PlaneGeometry(2.7,7.2),mat);
    board.position.set(x,y+.052,z);board.rotation.x=-pi/2;root.add(board);
    const rack=new T.InstancedMesh(new T.CylinderGeometry(.16,.16,.064,24),new T.MeshLambertMaterial(),3);
    for(let i=0;i<3;i++){
      rack.setMatrixAt(i,new T.Matrix4().makeTranslation((i-1)*.46,.034,2.71));
      rack.setColorAt(i,new T.Color(i===1?0xd95937:0xffc347));
    }
    rack.position.copy(board.position);root.add(rack);
    add('shuffle',x,y+.075,z,2.73,.19,7.3,{board,court,rack});
  }
  function bridge(y){
    // Spokes and the telegraph pointers move with the player's controls.
    const hub=new T.Group(),brass=new T.MeshStandardMaterial({color:0xc69548,metalness:.35,roughness:.46});
    hub.position.set(0,y+1.3,-64.25);root.add(hub);
    const spoke=new T.CylinderGeometry(.024,.024,1.19,8);
    for(let i=0;i<4;i++){
      const s=new T.Mesh(spoke,brass);s.rotation.z=i*pi/4;hub.add(s);
    }
    add('wheel',0,y+1.3,-64.25,1.29,1.29,.24,{hub});
    for(const x of [-2,2]){
      const pointer=new T.Group();root.add(pointer);pointer.position.set(x,y+1.3,-63.84);
      const hand=new T.Mesh(new T.BoxGeometry(.029,.22,.02),new T.MeshLambertMaterial({color:0x852916}));
      hand.position.y=.1;pointer.add(hand);
      add('telegraph',x,y+1.3,-64,.68,.69,.42,{pointer});
    }
    add('chart',4.8,y+.89,-55.2,3.76,.22,2.4);
    for(const x of [-5.2,5.2])add('optics',x,y+1.06,-66.5,3.61,.59,1.19);
    for(const x of [-4.8,4.8])add('optics',x,y+1.91,-69,6.65,2.12,.14);
  }
  function finish(decks){
    const {promenade:p,lido:l,boat:b,foyer:f,sun:u,belvedere:t}=decks;
    // Looking out through a pane opens the glasses at that very window.
    for(const side of [-1,1])for(let z=-59.5;z<75;z+=3){
      if([-58,5,71].some(door=>Math.abs(door-z)<1.6))continue;
      add('window',side*12.5,p+1.78,z,.13,1.63,2.76,{eye:[side*11.78,p+1.65,z],yaw:-side*pi/2,pitch:-.041,optics:true});
    }
    bridge(u);shuffle(1.81,l,65.6);shuffle(-5.45,t,14);
    add('tennis',0,t+.53,-50,14.65,1.1,.13);
    add('cinema',0,p+1.86,-76.82,11.25,2.29,.28);
    add('piano',-6.8,p+.91,-40.1,2.32,.66,2.28);
    add('ticket',-7.7,f+1.04,-20.7,3.58,.66,1.13);
    add('pond',-5.5,l+.22,44.5,1.92,.19,2.91);
    for(const x of [-6.9,6.9]){
      add('drink',x,p+1.09,12,3.92,.92,1.08);
      add('drink',x,p+1.07,70.8,3.14,.78,1.21);
      for(const xx of [x-.95,x,x+.95])seat(xx,p,14.1,0,'stool');
    }
    for(const z of [21.3,26]){
      add('paper',-7.2,p+.82,z,2.29,.31,1.07);
      add('ticket',-6.935,p+.86,z+.089,.32,.14,.18);
      add('dressup',-6.55,p+.87,z+.116,.32,.25,.27);
      cardTable(6.9,p,z);
    }
    add('crossword',-9.13,p+1.32,23,.35,2.28,8.05);
    for(const [x,y,z] of [[5.5,b,69.3],[5.5,l,32.3],[-5.5,b,69.3],[5.5,p,-5.7]]){
      add('coffee',x+.331,y+.63,z-.137,.24,.21,.24);
      add('dressup',x-.269,y+.606,z+.156,.27,.16,.19);
      add('ticket',x-.265,y+.59,z-.212,.29,.13,.14);
    }
    for(const x of [-3.5,3.5])for(const z of [-103,-97])add('optics',x,p+.57,z,1.32,1.06,1.2);
  }
  return {items,add,seat,dining,finish};
}

