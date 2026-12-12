import * as T from './vendor/three.module.js';

// North is the East Exit facing Shinjuku-dori. The taxi rank and silver
// sculpture are on the much longer east wall, by the Central East Exit.
const pi=Math.PI;
const north=[45.75,-176.9,pi+Math.atan2(3.6,35.7)];
const east=[69.8,-119.45,pi/2+Math.atan2(12.4,118.5)];
const taxis=[-14,-5.6,2.72,11.4];
const artwork=[92,-98,.103];
const lion=[66,-199,-2.44];
const stair=[38,-197,north[2]];
const planters=[[-31,10.5,11],[-16.6,10.5,13],[5.7,10.5,12],[25,10.5,13],[42,10.5,11],
  [-33,30,7],[-20,30,11],[-5,30,11],[17,29,13],[40,28,10]];
const screens=[[86.65,-136.75,3.1],[82.72,-176.16,3.6]];
const profile=[27.9,-175.1,51.6,-57.2,76,-60.2,63.6,-178.7];
function rectangle([x,z,a],u,v,w,d){
  const c=Math.cos(a),s=Math.sin(a);
  return [[-1,-1],[-1,1],[1,1],[1,-1]].flatMap(([i,j])=>{
    const dx=u+i*w/2,dz=v+j*d/2;
    return [x+c*dx+s*dz,z-s*dx+c*dz];
  });
}
const circle=(x,z,r)=>Array.from({length:24},(_,j)=>[x+Math.cos(j*pi/12)*r,z+Math.sin(j*pi/12)*r]).flat();
export function prepareEast(map){
  if(map.buildings.some(b=>b[2]==='east'))return map;
  const covered=[[81.2,-135.4],[77,-177.4],[78.9,-194.7]];
  for(const b of map.buildings)if(b[1][0]===profile[0]&&b[1][1]===profile[1])b[2]='east';
  // Resolve the three small surveyed outlines as sequential plaza furniture
  // instead of opaque towers with shop windows on all four sides.
  map.buildings=map.buildings.filter(([,r])=>!covered.some(([x,z])=>r[0]===x&&r[1]===z));
  const solid=(frame,u,v,w,d,h)=>map.buildings.push([h,rectangle(frame,u,v,w,d),'fixture']);
  const deck=(frame,u,v,w,d,y,depth)=>(map.layers??=[]).push({ring:rectangle(frame,u,v,w,d),y,depth,kind:'eastCanopy'});
  deck(north,-1,1.46,32,3.1,5.24,.66);
  deck(east,8.8,2.28,52,4.6,5.88,.82);
  solid(north,-1.6,.2,32,.42,4.56);
  for(const u of [-15.6,-9.2,4.6,9.8,14.2])solid(north,u,2.6,.52,.53,4.6);
  solid(stair,0,0,8.7,10.7,3.47);
  solid(lion,0,0,4.4,1.65,2.86);
  solid(lion,0,-2.27,7.64,2.85,2.21);
  for(const [x,z,h] of screens)solid([x,z,.108],0,0,11.35,h>3.3?3.52:1.52,h);
  for(const n of taxis)solid(east,n,8.25,4.74,1.89,1.82);
  for(const [u,v,w] of planters)solid(east,u,v,w,1.03,.76);
  map.buildings.push([.9,circle(...artwork.slice(0,2),4.27),'fixture'],[7.98,circle(...artwork.slice(0,2),1.49),'fixture']);
  for(const [x,z] of [[75,-205],[83,-199],[22,-204],[71,-214]])solid([x,z,0],0,0,1.07,1.07,7.6);
  return map;
}
export function drawEast(scene,props) {
  shell(scene,props);
  northGate(scene,props);
  square(scene,props);
  taxiRank(props);
  artworkSquare(scene,props);
}

// The shop fronts use the two measured elevations, keeping the trapezoid of
// the original roof and all four skewed walls, including the rail side.
const ash=0xe6e5db,cool=0xabbfc8,shadow=0x31475a,glass=0x36617a,cream=0xfff3cb,metal=0x65727b;
function shell(scene,props) {
  const path=new T.Shape();
  path.moveTo(profile[0],-profile[1]);
  for(let i=2;i<profile.length;i+=2)path.lineTo(profile[i],-profile[i+1]);
  path.closePath();
  const geo=new T.ExtrudeGeometry(path,{depth:32,bevelEnabled:false});
  geo.rotateX(-pi/2);
  const building=new T.Mesh(geo,new T.MeshLambertMaterial({color:0xbac6c7}));
  building.receiveShadow=true;
  scene.add(building);
  for(let i=0;i<profile.length;i+=2){
    const j=(i+2)%8,x=profile[i],z=profile[i+1],dx=profile[j]-x,dz=profile[j+1]-z;
    const len=Math.hypot(dx,dz);
    const {slab}=props.local(x+dx/2,z+dz/2,Math.atan2(-dz,dx));
    slab(0,20.8,.09,len,21.83,.24,shadow);
    const bays=Math.ceil(len/3.7);
    for(let k=0;k<bays;k++){
      const u=((k+.5)/bays-.5)*len;
      for(let f=0;f<6;f++){
        const col=[0x455161,0x405265,0x274259,0x52677c,0xb9d2d5,0x7996ad][(f*f+k*7+Math.floor(k/3)+f)%6];
        slab(u,12+f*3.52,.235,len/bays-.16,3.16,.082,col);
      }
      slab(u+len/bays/2,21,.47,.082,21.73,.37,0x49555b);
    }
    for(let j=0;j<31;j++){
      const y=10.45+j*.7;
      slab(0,y,.46,len+.68,.244,.57,0x9aa3a7);
      slab(0,y+.103,.755,len+.69,.068,.045,0xe7e5dc);
    }
    slab(0,31.86,.38,len+1,.33,.83,cool);
    slab(0,9.12,.54,len+.85,2.14,1.17,ash);
    slab(0,7.91,.55,len+.85,.145,1.2,metal);
    slab(0,3.93,.07,len,7.86,.18,shadow);
    for(let j=0;j<bays;j++) {
      const u=((j+.5)/bays-.5)*len;
      slab(u,6.38,.21,len/bays-.11,2.81,.14,j%5===2?0xf8b563:glass);
      slab(u,2.12,.21,len/bays-.11,4.08,.13,j%3===2?0x365365:0x40728a);
      slab(u,6.38,.29,.045,2.86,.05,cool);
      slab(u,7.2,.292,len/bays*.7,.072,.034,cream);
      slab(u,2.19,.302,.116,4.29,.09,cool);
      slab(u,1.24,.314,len/bays,.05,.056,cool);
      slab(u+len/bays/2,4,.38,.26,8,.26,ash);
    }
    slab(0,4.51,.34,len+.18,.88,.46,ash);
  }
  const roof=props.local(...east);
  for(const u of [-46,-28,-10,8,26,44]){
    roof.slab(u,32.39,-15,16,.78,9,0x859295);
    roof.slab(u,32.87,-15,16.12,.26,9.1,ash);
    for(let k=-2;k<=2;k++){
      roof.slab(u+3*k,33.53,-15,2.3,1.15,3.2,cool);
      roof.slab(u+3*k,34.13,-15,1.95,.09,2.7,metal);
    }
  }
}

function picture(scene,frame,w,h,x,y,z,size,paint,flat=false) {
  const canvas=document.createElement('canvas');
  canvas.width=size;canvas.height=flat?size:Math.round(size*h/w);
  const g=canvas.getContext('2d');
  g.scale(canvas.width/1000,canvas.height/1000);
  paint(g);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
  const [a,b,r]=frame;
  mesh.rotation.set(flat?-pi/2:0,r,0,'YXZ');
  mesh.position.set(a+Math.cos(r)*x+Math.sin(r)*z,y,b-Math.sin(r)*x+Math.cos(r)*z);
  scene.add(mesh);
}

// An original rail travel poster for the north-facing changing billboard.
function poster(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();};
  rect(0,0,1000,1000,'#064268');
  disk(665,510,313,'#ffad43');
  disk(665,510,278,'#ff6546');
  for(let k=0;k<12;k++)rect(140+(k*517)%755,290+39*k,60+(k%5)*23,7,'#ffe5a8');
  for(let i=0;i<14;i++){
    const top=675+(i*53)%127;
    rect(i*74,top,77,380,i%3?'#123451':'#1c5d78');
    for(let j=0;j<4;j++)rect(i*74+23,top+17+j*28,18,10,'#ffe492');
  }
  g.fillStyle='#daefed';
  g.beginPath();g.moveTo(-20,550);g.quadraticCurveTo(273,391,686,438);
  g.bezierCurveTo(777,444,826,580,843,605);
  g.quadraticCurveTo(877,662,785,677);g.lineTo(-30,940);g.fill();
  g.fillStyle='#153d59';g.beginPath();g.moveTo(568,453);g.lineTo(717,463);
  g.quadraticCurveTo(743,463,790,554);g.lineTo(651,557);g.fill();
  rect(0,564,619,78,'#54ae52');rect(0,657,576,16,'#008362');
  for(let i=0;i<7;i++)rect(25+73*i,495,52,56,'#174592');
  disk(799,604,17,'#ffd341');disk(705,615,19,'#ffe478');
  g.fillStyle='#fff5de';g.font='900 128px Arial';g.fillText('SHINJUKU',48,153,904);
  g.font='900 56px sans-serif';g.fillText('新 宿 発 、 空 の 旅。',52,246,890);
  g.fillStyle='#fff8cf';g.font='700 44px Arial';g.fillText('PELICAN   /   EXPRESS',430,955,510);
}

function northGate(scene,props){
  const {slab,sign}=props.local(...north);
  slab(-1,4.91,1.46,32,.66,3.1,ash);
  for(const u of [-15.6,-9.2,4.6,9.8,14.2]){
    slab(u,2.3,2.6,.52,4.6,.53,ash);
    slab(u,.35,2.6,.55,.7,.56,metal);
    for(let j=0;j<5;j++)slab(u,.8+j*.75,2.6,.536,.018,.54,metal);
  }
  for(let j=-7;j<=6;j++)slab(j*2,4.55,1.74,.51,.08,.4,cream);
  // The station letters and screen sit across the louvres, above the glass.
  slab(-2.2,16.1,.87,13.36,15.9,.71,ash);
  slab(-2.2,17.23,1.25,11.7,12.05,.36,0x203344);
  picture(scene,north,11.31,11.66,-2.2,17.23,1.445,512,poster);
  sign(-2.2,9.38,1.25,11.5,2.26,'JR  新 宿 駅','#e9ede9','#008251');
  slab(-5.1,30.43,.96,21.3,3.18,.33,0x51647b);
  sign(-5.1,30.43,1.15,20.9,2.94,'LUMINE  EST','#51647b','#b0e1f3');
  for(const [x,w,txt,col] of [[-11,8.1,'STARBUCKS','#224544'],[-2,9.6,'Welcome to   LUMINE EST','#a56171'],[7,7.55,'L O W R Y S   F A R M','#343b4e']])
    sign(x,6.51,.7,w,1.85,txt,col);
  // Dark recessed entrances with bright transom, green destination board and
  // textured ticket machine surround.
  slab(-2.37,2.32,.55,11.74,4.61,.16,0x122f42);
  for(let j=-6;j<2;j++){
    const u=j*1.43+1.28;
    slab(u,1.76,.663,1.36,3.44,.048,j%3===1?glass:0x173749);
    slab(u+1.03,1.79,.71,.045,3.48,.059,cool);
    slab(u,3.22,.695,1.21,.045,.027,cream);
    slab(u,.57,.71,1.1,.04,.045,0x56ad87);
  }
  for(const u of [-8.33,-2.26,3.54])slab(u,2.11,.83,.31,4.2,.53,ash);
  sign(-2.39,4,1.16,9.64,.94,'JR   新宿駅    東改札   East Gate     JY   JC   JB','#155039');
  slab(-2.37,5.1,3.04,12.46,.99,.2,ash);
  sign(-2.37,5.1,3.157,12.24,.931,'新 宿 駅 東 口     SHINJUKU STATION    EAST EXIT','#f6f5ee','#1b594e');
  const box=-11.12;
  slab(box,2.18,.85,4.92,4.35,.55,ash);
  for(const j of [-1,1]){
    slab(box+j*.985,1.56,1.15,1.95,3.11,.13,0x435d68);
    slab(box+j*.985,1.24,1.23,1.91,.156,.03,cool);
    slab(box+j*.57,1.53,1.27,.065,.71,.083,cream);
  }
  slab(box,3.32,1.18,4.27,.25,.22,0x913433);
  sign(box,3.96,1.22,4.27,.81,'新宿駅東口交番','#344957');
  slab(box,4.43,1.25,.36,.14,.14,0xf9912b);
  sign(-8.56,3.35,1.53,.56,1.14,'交番','#0e6951');
  slab(6.51,1.64,.77,4.75,3.24,.61,0xf1ebcf);
  sign(6.52,2.82,1.11,4.6,.56,'周辺案内   AREA MAP','#164b7d');
  picture(scene,north,4.58,2.17,6.52,1.41,1.121,512,g=>{
    g.fillStyle='#f2e9d7';g.fillRect(0,0,1000,1000);
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
      g.fillStyle=['#aabcc9','#7eb57d','#e1bf91','#c7c9c6','#aeb6c9'][(i*3+j*7)%5];
      g.fillRect(225+i*155,j*172+13,130,140);
    }
    g.fillStyle='#315876';g.fillRect(0,0,214,1000);
    for(let i=0;i<16;i++){
      g.fillStyle=i%4?'#d5eaf1':'#94c6da';g.fillRect(25,i*60+17,150-(i%5)*16,22);
    }
    g.translate(530,450);g.rotate(-.2);g.fillStyle='#707886';g.fillRect(-26,-600,52,1300);
    g.fillStyle='#fff6ce';g.fillRect(-24,-600,6,1300);
    g.fillStyle='#e3472b';g.beginPath();g.arc(70,54,47,0,pi*2);g.fill();
  });
}


function square(scene,props) {
  const {slab,sign}=props.local(...north);
  picture(scene,north,56,38.9,-6,.012,19.45,1024,g=>{
    g.fillStyle='#858385';g.fillRect(0,0,1000,1000);
    const colors=['#9b999a','#a6a3a3','#99989a','#a4a3a2','#a7a6a9'];
    for(let row=0;row<216;row++)for(let j=-1;j<142;j++){
      g.fillStyle=colors[(row*row*3+j*j+row*j+271)%5];
      g.fillRect((j+(row%2)*.5)*7.1,row*4.65,6.83,4.38);
    }
  },true);
  for(let j=-6;j<=4;j++){
    slab(5*j,.018,19.45,.275,.009,38.84,0xe0dcd3);
    for(let k=1;k<=7;k++)slab(5*j+1,.026,k*5,5.1,.009,.28,0xe0dcd3);
  }
  for(let i=1;i<=7;i++)slab(-1,.034,i*.75,31,.012,.041,0x9a8e83);
  slab(-1,.018,3.52,31,.008,6.9,0xd6cfc3);
  slab(-4,.042,19,.37,.014,38,0xffc63a);
  slab(-12,.043,9,16.3,.018,.37,0xffc63a);
  slab(-4,.056,9,.81,.019,.81,0xffe481);
  const portal=props.local(...stair);
  portal.slab(0,3.21,0,8.78,.52,10.75,ash);
  portal.slab(0,2.98,0,8.67,.14,10.57,metal);
  portal.slab(0,.082,0,8.66,.102,10.4,shadow);
  portal.slab(0,1.29,-.15,8.11,2.6,.42,0x153854);
  for(const d of [-1,1]){
    portal.slab(4.16*d,1.59,0,.37,3.17,10.53,ash);
    portal.slab(4.36*d,1.66,0,.062,2.3,10.5,0x426b79);
    for(let j=-4;j<=4;j++)portal.slab(4.41*d,1.73,j,.13,2.6,.09,cool);
    portal.slab(0,2.86,d*3,6.23,.105,.31,cream);
    const p=props.local(stair[0],stair[1],north[2]+(d>0?0:pi));
    p.sign(0,3.75,5.15,6,.932,'LUMINE EST','#e8ece8','#0e658d');
    p.sign(0,3.18,5.396,7.6,.45,'↓  地下通路     LUMINE EST     JR 新宿駅','#ece9e4','#21465f');
    p.sign(-1.76,1.54,.43,3.37,2.48,'B1','#c85679');
    for(let j=0;j<7;j++)p.slab(1.46,.23-.015*j,1+j*.53,3.61,.072,.087,cool);
  }
  for(const [x,z] of [[75,-205],[83,-199],[22,-204],[71,-214]]){
    props.block(x,.32,z,6.5,.59,5.45,0xcbc9be,.12);
    props.block(x,.68,z,6.18,.18,5.25,0x59815b,.12);
    props.tree(x,z,9.65,false,true);
  }
  for(const [x,z,a] of [[67,-208,.15],[30,-187,.1],[68,-186,.1],[30,-216,.1]])props.lamp(x,z,a);
  // A small gilded lion, built from faceted solids, on a stone wedge.
  const l=props.local(...lion),gold=0xe0a439;
  l.slab(0,.45,-2.27,7.64,.9,2.85,0xd8dcd7);
  for(let j=0;j<8;j++)l.slab(0,.068+j*.119,-.834,7.66,.017,.02,cool);
  for(let j=0;j<21;j++){
    const x=(j-10)*.357;
    props.puff(...l.pos(x,1.36,-2.04),.74,.85+.24*Math.sin(5*j),.95,[0x396c4b,0x48895d,0x588648][j%3]);
    props.puff(...l.pos(x,1.73,-1.98),.54,.61+.235*Math.sin(3*j),.68,[0x487c43,0x70a44e,0x588e46][j%3]);
  }
  l.slab(-2.12,1.21,-.17,.44,2.42,.42,shadow);
  l.slab(-2.12,2.42,-.17,.5,.07,.5,metal);
  l.sign(-2.12,1.31,.055,.389,2,'社会福祉募金','#f8f1da','#a72c33');
  l.slab(0,.17,0,4.4,.34,1.65,0x828989);
  for(let i=0;i<27;i++)l.slab(0,.38+i*.091,-.2,3.42-i*.12,.094,.46,ash);
  for(let i=0;i<11;i++){
    const a=2*pi*i/11;
    props.puff(...l.pos(.41*Math.sin(a),1.62+.45*Math.cos(a),.14),.244,.28,.31,0xc98922,.15);
  }
  props.puff(...l.pos(0,1.67,.455),.44,.47,.42,gold);
  props.puff(...l.pos(0,1.55,.827),.26,.18,.16,0xffd768);
  props.puff(...l.pos(0,1.66,.974),.109,.062,.048,0x5e3d26);
  for(const d of [-1,1]){
    props.puff(...l.pos(d*.16,1.77,.85),.052,.04,.039,0x562e22);
    props.puff(...l.pos(d*.34,1.952,.44),.128,.144,.09,gold);
    l.slab(d*.25,.811,.36,.235,.8,.29,gold);
    props.puff(...l.pos(d*.25,.56,.53),.175,.119,.269,gold);
  }
  l.sign(0,.17,.841,1.86,.274,'み ら い お ん','#233041','#ffe3a0');
  // Short sections of railing along the taxi lane.
  const b=props.local(...east);
  for(const n of [-32,-13,9,31,45]){
    for(let i=-3;i<=3;i++){
      b.slab(n+i*1.9,.491,5.24,.084,.981,.084,metal);
      if(i<3){
        b.slab(n+(i+.5)*1.9,.942,5.24,1.91,.073,.068,cool);
        b.slab(n+(i+.5)*1.9,.451,5.24,1.91,.048,.046,metal);
      }
    }
  }
}

function taxiRank(props) {
  const {slab,sign,pos}=props.local(...east);
  slab(8.8,5.47,2.28,52,.82,4.6,ash);
  slab(8.8,5.84,4.56,52,.11,.18,cool);
  slab(8.8,.01,2.74,104,.018,5.3,0xd0c3b4);
  for(let j=-17;j<=34;j+=2.9)slab(j,5.041,3.5,.41,.053,.32,cream);
  for(let j=0;j<7;j++)slab(14.72,6.17+j*.266,.91,34,.113,.42,metal);
  sign(-11.6,9.21,1.15,12.72,1.865,'JR   新 宿 駅     Shinjuku Station','#f4efe2','#18764f');
  sign(-29,4.62,.68,10.8,1.14,'LUMINE EST','#efeae0','#005b95');
  sign(-6.7,4.18,.71,10.9,.92,'JR 新宿駅   中央東口   Central East Exit','#137248');
  sign(16.41,4.14,.62,5.45,1.28,'HATO BUS','#ffcf21','#923530');
  slab(3,.013,8.02,94,.014,5.22,0x5e7180);
  slab(3,.025,5.61,94,.011,.114,ash);
  slab(3,.026,10.13,94,.011,.114,ash);
  for(const j of [-8,8,24]){
    slab(j,2.13,4.51,.117,4.26,.117,metal);
    sign(j,3.89,4.59,1.14,.83,'TAXI','#f9f6df','#102a3c');
  }
  for(const n of taxis){
    slab(n,.68,8.25,4.74,.8,1.89,0x172e46);
    slab(n+.11,1.27,8.25,3.14,.61,1.75,0x61849a);
    slab(n+.11,1.62,8.25,3.26,.124,1.85,0x163144);
    slab(n,1.758,8.25,.76,.165,.34,0xffdb65);
    slab(n,1.08,8.25,4.63,.064,1.94,0xe3c188);
    for(const side of [-1,1]){
      for(const d of [-1,1]){
        props.puff(...pos(n+1.49*d,.415,8.25+.918*side),.414,.414,.165,0x142631,east[2]);
        props.puff(...pos(n+1.49*d,.415,8.25+1.04*side),.218,.218,.076,cool,east[2]);
        slab(n+2.38*side,.78,8.25+.65*d,.093,.209,.4,side>0?0xfe5a39:cream);
      }
      slab(n+.18,1.306,8.25+.88*side,.127,.58,.08,shadow);
    }
  }
  for(const [u,v,w] of planters){
    slab(u,.269,v,w,.55,1.03,cool);
    for(let j=0;j<w;j++){
      const x=u-w/2+j+.5;
      props.puff(...pos(x,.668,v),.76,.42,.59,j%3===0?0x91b444:0x337850);
      props.puff(...pos(x+.2,.948,v+.18),.19,.176,.18,j%2?0xffcb55:0xf69771);
    }
  }
  for(const [x,z,h] of screens){
    const f=props.local(x,z,.108),d=h>3.3?3.52:1.52;
    f.slab(0,h/2,0,11.35,h,d,0x3b5965);
    f.slab(0,h-.085,0,11.68,.196,d+.28,ash);
    for(let i=-10;i<=10;i++){
      f.slab(i*.53,(h-1)*.5,0,.068,h-1,d+.114,cool);
    }
    f.sign(0,h-.61,d/2+.035,9.37,.759,h>3.3?'↑ 新宿通り   Shinjuku-dori':'新宿駅    東口駅前広場','#234354');
    const back=props.local(x,z,pi+.108);
    back.slab(0,h/2,d/2+.048,11.35,h-.34,.058,0xb6b1aa);
    back.sign(0,h-.57,d/2+.079,10.8,.719,h>3.3?'JR   新宿駅東口  →':'中央東口   ↑   Central East Exit','#1b594e');
    for(let k=-5;k<=5;k++){
      back.slab(k,h*.37,d/2+.13,.936,h*.58,.142,0x687b86);
      for(let j=0;j<7;j++)back.slab(k,h*.13+.22*j,d/2+.249,.916,.058,.13,0x9aacae);
    }
  }
}


// Original pavement and metalwork, built around the circular gathering area.
// Curves are merged so even the openwork sculpture remains one draw call.
function artworkSquare(scene,props){
  const [x,z]=artwork;
  const plaza=props.local(...artwork);
  plaza.slab(-.38,.012,0,17.43,.026,52,0xc5baa7);
  picture(scene,artwork,16.74,30,-.27,.051,-14,768,g=>{
    g.fillStyle='#47575a';g.fillRect(0,0,1000,1000);
    for(let j=0;j<16;j++){
      g.save();g.translate((j*389)%1040,(j*631)%970);g.rotate(j*.478);
      g.fillStyle=['#656d77','#d05e61','#327a63','#8095ae','#d7b445','#8f6d94'][j%6];
      g.fillRect(-192,-125,430,330);g.restore();
    }
    for(let j=1;j<19;j++){
      g.save();g.translate((j*617)%1000,(j*443)%1000);g.scale(.78,.46);
      g.rotate(j*.42);g.lineWidth=3;g.strokeStyle='#ffefcf';
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-80,131,130,104,0,334);g.stroke();
      for(let n=0;n<6;n++){
        g.rotate(pi/3);
        g.fillStyle=n%2?'#fff1cf':'#ffcfa2';
        g.beginPath();g.ellipse(0,55,21,49,0,0,2*pi);g.fill();
      }
      g.beginPath();g.arc(0,0,19,0,2*pi);g.fillStyle='#df5e2d';g.fill();g.restore();
    }
  },true);
  const ring=(i,r)=>[x+Math.sin(i)*r,z+Math.cos(i)*r,i];
  for(let i=0;i<40;i++){
    const a=2*pi*i/40;
    const f=props.local(...ring(a,2.59));
    f.slab(0,.42,0,.68,.84,3.36,shadow);
    f.slab(0,.871,0,.696,.07,3.61,0x9fae9c);
    f.slab(0,.94,-.31,.58,.056,2.94,0x7ca148);
    if(!(i%2)){
      f.slab(0,.256,2.35,.095,.514,.095,cool);
      props.puff(...f.pos(0,.533,2.35),.37,.106,.37,ash);
    }
  }
  const vertices=[],colors=[],normal=[];
  function strand(curve,r,c){
    const tube=new T.TubeGeometry(new T.CatmullRomCurve3(curve.map(a=>new T.Vector3(...a))),24,r,6,false);
    const col=new T.Color(c);
    const {position:p,normal:n}=tube.attributes;
    for(const i of tube.index.array){
      vertices.push(p.getX(i),p.getY(i),p.getZ(i));
      colors.push(col.r,col.g,col.b);
      normal.push(n.getX(i),n.getY(i),n.getZ(i));
    }
    tube.dispose();
  }
  for(let k=0;k<7;k++){
    const points=[];
    for(let j=0;j<=16;j++){
      const a=k*.82+j*.367,r=.3+Math.sin(j*.19)*1.24;
      points.push([Math.cos(a)*r+.24*Math.sin(j*.44),.79+j*.402,Math.sin(a)*r]);
    }
    strand(points,k%2?.124:.067,k%2?0xdfe7e7:0x8797a7);
  }
  for(let k=0;k<21;k++) {
    const a=k*2.4,c=Math.cos(a),s=Math.sin(a),h=2.24+.215*k,d=1.67+Math.cos(k*.57);
    strand([[0,h-.57,0],[.8*c-.34*s,h+.21,.8*s+.34*c],[d*c,h+.85,d*s],
      [.9*c+.39*s,h-.14,.9*s-.39*c],[0,h-.57,0]],.089,[0x647b92,0xdfe7e7,0x91a6b7][k%3]);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,specular:0xe0fbff,shininess:25}));
  mesh.position.set(x,0,z);scene.add(mesh);
}
