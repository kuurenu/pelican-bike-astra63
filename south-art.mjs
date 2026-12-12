import * as T from './vendor/three.module.js';
import {southFrame,terminal,market,tower,hall,garden,bayCanopies,coaches,beds,treads,platforms} from './south.mjs';

const [ox,oz,angle]=southFrame;
const pi=Math.PI,stone=0xe6e4d9,silver=0xbfccd0,metal=0x415567,light=0xffedb9;
const dark=0x153744,glass=0x52828a,green=0x45865d,wood=0xb87a49;

// Hand-drawn glazing. The tall panes carry a cool sky gradient, rows of
// recessed ceilings, blinds and reflections of the lower city.
function glazing() {
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=2304;
  const g=canvas.getContext('2d');
  let state=827;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const gradient=g.createLinearGradient(0,0,0,2304);
  gradient.addColorStop(0,'#9fccd0');gradient.addColorStop(.52,'#639baf');
  gradient.addColorStop(1,'#284e63');rect(gradient,0,0,960,2304);
  for(let x=0;x<960;x+=96) {
    const y=1152+rand()*900;
    rect('#10294444',x,y,96,2304);
    for(let i=y;i<2304;i+=57)rect('#e9f9ff20',x,i,96,8);
  }
  for(let i=0;i<27;i++) {
    const y=i*2304/27;
    rect('#a8ced4',0,y,960,4);rect('#32556b',0,y+4,960,9);
    rect('#bbd9d979',0,y+13,960,7);rect('#273c4d',0,y+20,960,2);
    for(let j=0;j<30;j++) {
      const x=j*32;
      const film=['#b1dcdc21','#ffffff21','#2625371d','#effefc10','#45515429'];
      rect(film[Math.floor(rand()*film.length)],x,y+22,32,63);
      if(rand()<.16)rect('#cbebeb61',x,y+22,32,rand()*40+8);
      if(rand()>.61)rect(rand()<.1?'#ffe5a2':'#ddfbf59e',x+4,y+28,24,2);
      rect('#16334a',x,y,2.6,86);rect('#ddfcf9cc',x+2.6,y,1.4,86);
      rect('#29475e',x,y+79,32,5);
    }
  }
  const atlas=new T.CanvasTexture(canvas);
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  return new T.MeshLambertMaterial({map:atlas});
}

function miraina(scene,props,frame) {
  const {slab,sign,pos}=frame;
  const [x,z,w,d,top]=tower;
  const bottom=24,parapet=157;
  const skin=glazing();
  // Square-cornered curtain wall. The white verticals and open crown
  // catch the light even when the streets below are in shadow.
  slab(x,(parapet+bottom)/2,z,w-.16,parapet-bottom,d-.16,0x407085);
  for(let i=0;i<4;i++) {
    const a=i*pi/2,span=i%2?d:w,r=(i%2?w:d)/2;
    const [X,,Z]=pos(x+Math.sin(a)*r,0,z+Math.cos(a)*r);
    const side=props.local(X,Z,a+angle);
    const wall=new T.Mesh(new T.PlaneGeometry(span,parapet-bottom),skin);
    wall.position.set(X,(bottom+parapet)/2,Z);
    wall.rotation.y=a+angle;scene.add(wall);
    for(let j=-5;j<=5;j++) {
      const u=j*span/10;
      side.slab(u,90.5,.035,.112,133,.265,0xc6dce0);
      side.slab(u,162.6,0,.24,11.2,.37,0xd9e4e7);
      if(j<5)side.slab(u+span/20,162.64,-.65,span/10-.13,10.55,.16,0x7ca2af);
    }
    for(let j=0;j<=4;j++)side.slab(0,157.2+j*2.69,0,span+.38,.18,.34,0xf2eee4);
    for(const j of [-1,1]) {
      side.slab(j*(span*.5-1.36),91,.08,.36,134,.45,0x2e4a58);
      side.slab(j*(span*.5-1.02),91,.26,.2,134,.18,silver);
    }
    side.slab(0,22.2,-.6,span,4,1.4,0x223e49);
    for(let j=-4;j<=4;j++) {
      const [bx,y,bz]=side.pos(j*span/10,22.16,.03);
      props.block(bx,y,bz,.55,5.35,.46,silver,a+angle,(j%2?.84:-.84));
    }
  }
  slab(x,157,z,w+.51,1.1,d+.51,metal);
  slab(x,162,z,w-2,10,d-2,0x587d8c);
  slab(x,168,z,w,.4,d,0x7c929e);
  slab(x,168.24,z,32,.08,32,0x17847d);
  for(let i=0;i<44;i++){
    const a=i*pi/22;
    const p=pos(x+13.65*Math.sin(a),168.31,z+13.65*Math.cos(a));
    props.block(...p,2.04,.056,.38,0xffed73,a+angle);
  }
  for(const j of [-1,1]) {
    slab(x+4*j,168.33,z,1.95,.09,14,0xffec72);
    for(const k of [-1,1])props.puff(...pos(x+j*22,168.64,z+k*28),.39,.44,.39,0xff4b3d);
  }
  slab(x,168.33,z,7,.08,1.9,0xffec72);
}

function newoman(props,frame) {
  const {slab,sign,pos}=frame;
  const [u,v,w,d,h]=market;
  slab(u,h/2,v,w,h,d,0xa8b6b8);
  slab(u,22,v,w-3,3,d-4,dark);
  for(let i=0;i<4;i++){
    const a=i*pi/2,span=i%2?d:w,r=(i%2?w:d)/2;
    const [x,,z]=pos(u+Math.sin(a)*r,0,v+Math.cos(a)*r);
    const edge=props.local(x,z,a+angle);
    edge.slab(0,10,0,span-.6,19.5,.4,dark);
    for(let j=0;j<span/12;j++) {
      const t=-span/2+6+12*j;
      edge.slab(t-6,10,.33,.9,20,.88,stone);
      for(let k=-1;k<=1;k++) {
        edge.slab(t+k*3.75,11.65,.275,3.66,12,.2,k?0x618b96:0x81a6a9);
        edge.slab(t+k*3.75,2.54,.275,3.55,4.86,.21,0x335969);
        edge.slab(t+k*3.75,3.55,.411,2.45,.105,.18,light);
      }
      for(let k=0;k<2;k++) {
        const [bx,y,bz]=edge.pos(t+3*k-1.7,11.68,.44);
        props.block(bx,y,bz,.203,12.4,.19,0xdce2dd,angle+a,k?.255:-.255);
      }
    }
    edge.slab(0,19,.41,span,2.75,.72,stone);
    edge.slab(0,5,.65,span,.84,1.72,stone);
    edge.slab(0,4.62,1.21,span,.22,1.15,metal);
    edge.sign(0,19,.8,18,2.8,'NEWoMan','#344655','#fff9ec');
  }
  // Shallow canopy and corner shop windows facing the main avenue.
  slab(140,6.61,-5,34,.69,10,0xc9d7da);
  slab(140,6.99,-5,34,.12,10,stone);
  for(const x of [125,131,137,143,149,155]){
    slab(x,3.25,-9,.29,6.5,.29,metal);
    slab(x,6.23,-6,.88,.13,5,light);
  }
  for(let i=0;i<5;i++)slab(132+i*9,23.68,69,8,.54,3.22,green);
  const [x,,z]=pos(140,0,-10.1);
  props.label(x,6.71,z,19,1.23,angle+pi,'JR SHINJUKU MIRAINA TOWER','#223945');
  sign(149,3.5,72.91,25,1.75,'JR 新宿ミライナタワー','#2b4751');
}

function busDeck(props,frame) {
  const {slab,pos,sign}=frame;
  const level=terminal[4];
  slab(54,level-.19,46,108,.38,92,0x798489);
  // Perimeter boarding platforms, running lanes and a planted central island.
  for(const [x,z,w,d,h] of bayCanopies) {
    slab(x,h-.23,z,w,.46,d,stone);
    const row=w>d;
    for(let n=3;n<Math.max(w,d);n+=6) {
      const u=row?x-w/2+n:x,v=row?z:z-d/2+n;
      slab(u,(h+level)/2,v,.36,h-level,.36,silver);
      slab(u,h+.05,v,row?5.81:w-1,.12,row?d-1:5.81,(n%12===3&&x!==6)?0xa7b4b6:green);
      slab(u,h-.64,v,row?5.48:.26,.17,row?.26:5.48,light);
    }
    if(x===43||z===86) {
      slab(x,h+.14,z,w-.8,.24,d-.85,0x91b458);
      for(let i=0;i<12;i++)slab(x-(w-.8)/2+.55+(w-1.85)*i/11,h+.32,z,
        (w-1.6)/12,.17,d*.42,0x48788c);
    }
  }
  for(const x of [14,32,50,72])for(let z=13;z<=77;z+=6)slab(x,level+.024,z,.17,.024,3,0xfffcdf);
  for(let i=0;i<13;i++)slab(43,level+.12,31+i*2.1,15+Math.sin(i*.54)*1.5,.23,2.14,green);
  let id=0;
  for(const [u,v,w,d] of coaches){
    const [x,,z]=pos(u,0,v);
    const bus=props.local(x,z,angle+(w>d?0:pi/2));
    const color=[0xc5392b,0x1971ad,0xed932b,0x268868][id++];
    bus.slab(0,level+1.9,0,11.96,3.15,2.76,0xeeeae1);
    bus.slab(0,level+2.58,0,12.02,1.31,2.84,0x183749);
    bus.slab(0,level+1.43,0,12.05,.54,2.89,color);
    bus.slab(-.51,level+3.56,0,5.2,.22,1.91,0xc4cecf);
    for(const j of [-1,1]) {
      for(let k=0;k<7;k++)bus.slab(-5.46+k*1.76,level+2.58,1.43*j,.09,1.33,.06,silver);
      for(const k of [-1,1])props.puff(...bus.pos(k*3.71,level+.58,1.32*j),.595,.61,.25,0x182636,angle+(w>d?0:pi/2));
    }
  }

  // LUMINE 0 hall and the planted roof stepped back from its edge.
  for(const [x,z,w,d,h] of [hall,garden]) {
    slab(x,(h+level)*.5,z,w,h-level,d,0xc5cccb);
    slab(x,h+.04,z,w-.8,.09,d-.8,0x7fba5e);
    for(let j=0;j<8;j++){
      const at=z-d/2+5+(d-10)*j/7;
      slab(x,h+.12,at,w-1,.08,1,0xe2d4b6);
      for(const side of [-1,1])props.puff(...pos(x+side*(w/2-.9),h+.7,at),.89,1.13,1.55,green);
    }
  }
  for(let i=0;i<20;i++)slab(87.97,25,5+i*4,.16,3.33,1,metal);
  for(let i=0;i<18;i++)slab(108.01,25,7+i*4,.17,7.5,3.27,i%3===0?glass:0x6a8f93);
  for(let i=0;i<5;i++)slab(96+i*2.6,31.24,42,1.4,.4,24,i%2?0x3c9566:0x94b544);
  sign(98,25,85.035,14.4,3.52,'LUMINE 0','#51443c','#fffcf6');
  slab(97.97,28.61,3.03,19,4,.56,0xaa8360);
}

// A lit concourse seen between the gates, drawn at progressively closer
// depth planes. The openings are backdrops, not indoor routes.
function vestibule(scene,frame) {
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=416;
  const g=canvas.getContext('2d');
  const rect=(ink,x,y,w,h)=>{g.fillStyle=ink;g.fillRect(x,y,w,h);};
  const text=(s,x,y,f,c)=>{g.fillStyle=c;g.font='bold '+f+'px sans-serif';g.fillText(s,x,y);};
  rect('#5d4736',0,0,1536,416);
  rect('#c1b798',0,217,1536,207);
  for(let j=0;j<14;j++) {
    const sx=j*115;
    rect('#66523e',sx+6,137,103,100);
    rect('#9c9882',sx+8,172,93,66);
    rect('#162e3a',sx+8,192,88,44);
    rect('#e9cf8e',sx+8,179,88,17);
  }
  for(let i=0;i<26;i++){
    const t=i*59;
    g.beginPath();g.moveTo(t,416);g.lineTo(768+(t-768)*.2,244);
    g.strokeStyle='#8e8c77';g.lineWidth=2;g.stroke();
  }
  for(let k=0;k<5;k++) {
    const y=163-k*k*8;
    rect('#857358',0,y,1536,13);
    for(let i=0;i<11;i++) rect('#fff1ba',i*133+k*9,y+2,92,4+k);
  }
  for(const x of [37,278,563,921,1218,1453]){
    rect('#65625d',x,74,64,223);
    rect('#c6c2ad',x+6,76,40,218);
    rect('#615335',x-5,77,74,19);
    rect('#767069',x+6,238,40,57);
  }
  for(const x of [105,998]){
    rect('#112a36',x,113,432,90);
    rect('#ffdb53',x+4,117,422,29);
    text('↑   のりば    Platforms    1 – 16',x+18,139,24,'#193748');
    for(let i=0;i<3;i++){
      rect(['#68c455','#ff9f3f','#48b7d7'][i],x+12,151+i*16,18,10);
      for(let j=0;j<17;j++) rect(j%3?'#a9d1bb':'#fab668',x+43+j*21,151+i*16,12,9);
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const hall=new T.Mesh(new T.PlaneGeometry(15.98,4.47),new T.MeshBasicMaterial({map:texture}));
  hall.position.set(...frame.pos(53,2.27,92.63));
  hall.rotation.y=angle;scene.add(hall);
}

function trains({slab}) {
  // Short sections of visible sleepers immediately below the lookout.
  for(const x of [42,48,54,60,66,85]) {
    const start=x>66?119:120;
    slab(x,.035,start+39,3.4,.045,78,0x917f75);
    for(let j=0;j<59;j++)slab(x,.074,start+.4+j*1.32,2.71,.051,.33,0x604c46);
    for(const j of [-1,1])slab(x+j*.72,.117,start+39,.145,.102,78,0xa8abaf);
  }
  for(const [x,z,w,d,h] of platforms){
    slab(x,.48,z,w,.96,d,silver);
    slab(x,h-.20,z,w,.4,d,0x8a9eac);
    slab(x,h-.63,z,w-.35,.47,d,0x5b6e76);
    slab(x,h+.04,z,w*.25,.12,d-.4,0xc7cecb);
    for(const j of [-1,1]) {
      slab(x+j*(w*.5-.26),1,z,.27,.221,d,0xffc532);
      slab(x+j*w*.5,h-.37,z,.12,.32,d,0xf1f0e4);
    }
    for(let n=-d/2+2;n<d/2;n+=6) {
      slab(x,h*.5,z+n,.25,h,.28,metal);
      slab(x,h-1,z+n,w-.75,.28,.35,metal);
      slab(x,h-.93,z+n,w-.55,.21,.29,light);
    }
    slab(x,h*.43,z,w*.46,h*.67,d-3,0x94abaf);
    for(let n=-d/2+2;n<d/2;n+=5){
      slab(x,h*.46,z+n,w*.47,1.22,3.83,0x385965);
      slab(x,h*.31,z+n,w*.49,.31,4.88,x>95?0x8db750:0xed9b32);
    }
    slab(x,2.5,z-d/2+.8,w*.78,2.95,1,metal);
    slab(x,3,z-d/2+.18,w*.6,1,.32,0x183e4f);
    slab(x,2,z-d/2+.18,w*.6,.33,.32,x>95?0x9fcc56:0xf19543);
  }
}

function terminalWalls(props,frame) {
  const {slab,sign,pos}=frame;
  const [u,v,w,d,h]=terminal;
  slab(u,h/2,v,w-.5,h-.2,d-.5,0x173748);
  // Deep glazing, mullions and the suspended taxi floor over the doors.
  for(let side=0;side<4;side++){
    const a=side*pi/2,span=side%2?d:w,r=(side%2?w:d)/2;
    const [x,,z]=pos(u+Math.sin(a)*r,0,v+Math.cos(a)*r);
    const edge=props.local(x,z,a+angle);
    for(let i=0;i<span/2;i++){
      const b=-span/2+1+i*2;
      edge.slab(b,2.86,.04,1.91,5.56,.14,[0x365765,0x416474,0x3b6876][i%3]);
      edge.slab(b,1.64,.14,1.91,.107,.065,0xc8e4de);
      edge.slab(b,4.41,.14,1.9,.09,.08,light);
      edge.slab(b,9.05,.04,1.9,5.56,.37,[0x618c91,0x508384,0x689293][i%3]);
      edge.slab(b,8.2,.25,1.87,1.67,.12,0x254459);
      edge.slab(b,15.73,.05,1.88,5.64,.19,i%3===0?0x65959e:0x77a4a7);
      edge.slab(b-.93,12.16,.36,.12,13.48,.32,metal);
      if(i%4===0)edge.slab(b-.88,2.94,.45,.58,5.88,1.32,stone);
      if(i%5===0)edge.slab(b-.88,12.18,.38,.26,13.32,.42,0xdbe5de);
    }
    edge.slab(0,6.05,.65,span,.71,1.93,stone);
    edge.slab(0,5.69,1.55,span,.32,1.29,metal);
    edge.slab(0,12.23,.37,span,.52,.46,silver);
    edge.slab(0,18.62,.48,span+.93,.59,1.1,stone);
    if(side===2) {
      edge.sign(28,10,.76,24,3.14,'バスタ新宿','#325961');
      edge.sign(-31,10,.76,17.48,3.14,'NEWoMan','#325961');
      edge.sign(0,6.42,1.78,22,2.73,'JR　新宿駅   Shinjuku Station','#163d43');
      edge.sign(-.5,4.65,.33,12,.88,'甲州街道改札   Koshu-kaido Gate','#fff7e5','#102e3c');
      edge.sign(31.85,15.43,.53,24.8,2.51,'4F 高速バス　3F タクシー','#2a454b');
      for(let j=0;j<26;j++){
        const b=12.25+j*.49;
        edge.slab(b,6.36+j*.24,.51,.51,.23,.21,0x315462);
        edge.slab(b,7.57+j*.24,.52,.51,.135,.21,0xb6d2d0);
      }
    }
  }
  // Southern entrance. A lit timber soffit projects over the ticket gates.
  slab(53,5.08,94.1,48,.39,5.6,metal);
  for(let i=0;i<81;i++) {
    const x=29+i*.59;
    slab(x,4.851,94.1,.305,.16,5.4,i%2?0xdcab74:wood);
    if(i%4===0)slab(x,4.747,94.75,.154,.085,2.65,light);
  }
  for(const x of [31,43,62,74])slab(x,2.45,96,.46,4.9,.56,silver);
  for(let i=0;i<9;i++){
    const x=45.65+1.75*i;
    slab(x,.59,93.25,.39,1.18,1.84,metal);
    slab(x,1.176,93.25,.42,.19,1.88,0x24a767);
    slab(x,1.265,94,.32,.082,.29,0x9ddced);
    slab(x,1.29,94,.31,.05,.21,0x3372b4);
    slab(x,.89,94.18,.249,.2,.022,i%3===0?0xe65e42:0x62e87c);
  }
  slab(53,5.98,96.77,26,2.68,.38,0x1e3740);
  sign(42.16,6.07,97,3.67,2.23,'JR','#173b43','#41e889');
  sign(54.823,6.07,97,21.69,2.23,'新宿駅   Shinjuku Station','#173b43');
  slab(53,4.852,97.01,25.68,.176,.18,0x14bc6c);
  sign(53,3.76,94.74,15,.92,'新南改札  New South Gate','#fff3d6','#153649');
  sign(18,5.36,94.07,16,2.22,'NEWoMan','#55493d');
  sign(88,5.36,94.07,17.14,2.22,'NEWoMan','#55493d');
  sign(69,3.14,93.21,7.84,1.83,'きっぷ  Tickets','#12644e');
  sign(38,3.14,93.21,7.94,1.83,'i   ご案内','#11556b');
}

function promenade(props,frame) {
  const {slab,pos,sign}=frame;
  // Continuous paths connect both ends of the terminal to the plaza.
  for(const [x,z,w,d] of [[54,101,132,18],[64,114,60,8],[-7,46,14,92],[113.5,46,11,92],
    [78,-4,168,8],[7,166,13,114]]) {
    slab(x,-.021,z,w,.071,d,0xddd6c9);
    for(let i=1;i<w/2;i++)slab(x-w/2+i*2,.038,z,.039,.024,d,0xb7b1a7);
    for(let i=1;i<d/2;i++)slab(x,.038,z-d/2+i*2,w,.024,.039,0xb7b1a7);
  }
  slab(53,.051,103,117,.024,.5,0xf7b641);
  slab(53,.052,99,.61,.024,8,0xf7b641);
  slab(-4.96,.05,51,.56,.024,104,0xf7b641);
  slab(114,.05,51,.56,.024,104,0xf7b641);
  for(const [x,z,w,d] of beds) {
    slab(x,.37,z,w,.68,d,stone);
    slab(x,.718,z,w+.23,.127,d+.26,wood);
    slab(x,.91,z,w-.54,.34,d-.51,green);
    const long=w>d,n=Math.max(1,Math.floor(Math.max(w,d)/5));
    for(let i=0;i<n;i++) {
      const k=(i+.5)/n-.5;
      const [X,,Z]=pos(x+(long?k*w:0),0,z+(long?0:k*d));
      props.tree(X,Z,5.47+.53*((i+1)%2),false,true);
    }
  }
  for(const [x,z,w,d,h] of treads) {
    slab(x,h/2,z,w,h,d,0xc18b5e);
    slab(x,h-.032,z-d/2+.045,w,.073,.124,0xffdfa6);
    if(h>.8)for(let i=0;i<18;i++)slab(x-8.5+i,h,z,.026,.014,d,0x996540);
  }
  for(let i=0;i<24;i++) {
    const x=35+i*2.46,h=x>=60&&x<=78?.9:0;
    slab(x,h+.63,117.79,.09,1.26,.105,metal);
    slab(x+1.2,h+1.25,117.79,2.47,.125,.109,silver);
    slab(x+1.2,h+.48,117.79,2.47,.063,.09,silver);
  }
  for(const x of [32,91]){
    slab(x,1.4,108.68,.14,2.8,.17,metal);
    slab(x,2.3,108.68,4.9,1.19,.21,0x1c3a4a);
    sign(x,2.3,108.82,4.72,.93,x<50?'← サザンテラス':'高島屋 →','#1c3a4a');
  }
  for(let i=0;i<7;i++){
    const [x,,z]=pos(12.92,0,119+i*11.84);
    props.tree(x,z,6.2,i%3===0,true);
  }
}

export function drawSouth(scene,props) {
  const frame=props.local(...southFrame);
  miraina(scene,props,frame);
  newoman(props,frame);
  terminalWalls(props,frame);
  vestibule(scene,frame);
  trains(frame);
  busDeck(props,frame);
  promenade(props,frame);
}
