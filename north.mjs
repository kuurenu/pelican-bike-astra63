import * as T from './vendor/three.module.js';

// The GSI centre lines run from (41,-385) towards (69,-479) at
// Ichibangai, and from (86,-372) to (130,-518) on Central Road.
export const ichibangai=[47.35,-406,-.289];
const central=[92.55,-392.46,-.296];
const golden=[346,-407,-.364];
const east=[674,-827,-2.99];
const tower=[14,-629,-.29], cinema=[135,-569,-.293];
const light=0xfff3d8,dark=0x163148,steel=0x54677a,red=0xd72f37;
const pi=Math.PI;
const gallery=Array.from({length:20},(_,i)=>{
  const a=(i+.5)*pi/20;
  return [684+17*Math.sin(a),-810-17*Math.cos(a),-a];
});
const beds=[[686,-815,3.24],[677,-805,3],[693,-805,2.51],[709,-793,4.8],
  [698,-779,4.6],[681,-782,3],[671,-817,2.58],[717,-808,2.8],[720,-781,3.9],[710,-828,2.1]];
const lobby=[711,-814,-.14];

// Approximate centre of a photographed wall, its outward bearing (degrees),
// and the businesses on the ground floor and above it. Snap to the nearest
// survey edge on the correct side, rather than placing free-floating signs.
const fronts=[
  [39,-410,-15,'DOUTOR',0x262125,'すずや',0x6d321a],
  [32,-412,-14,'TAITO STATION',0xc82938,'GAME',0x102048],
  [56.5,-405,-16,'7-ELEVEN',0x117451,'本 陣',0x9f2f28],
  [64,-403,-16,'すしまみれ',0x242742,'てっぱんベイビー',0xbf4c2e],
  [79,-399,-16,'東京ヤキトリ本舗',0x983220,'黄金の豚',0x292433],
  [112,-389,-15,'ドン・キホーテ',0xecce32,'新宿歌舞伎町店',0x203880],
  [106,-400,-107,'Don Quijote',0x163b87],
  [126,-385,-15,'北の家族',0x273e53],
  [151,-378,-16,'銀だこハイボール横丁',0xb32a31],
  [159,-376,-15,'HIDE OUT',0x322345],
  [176,-372,-20,'大戸屋',0x165879,'赤から',0xb52a2a],
  [193,-367,-17,'HUB',0x1d3933],
  [93,-430,74,'鳥貴族',0xf7c629],
  [99,-448,73,'カラオケ歌広場',0xd52647],
  [102,-461,74,'マツモトキヨシ',0xffd334,'一 蘭',0xac172b],
  [119,-443,-107,'Booth',0x274da1,'ネットカフェ',0x3852ab],
  [110,-490,74,'叙々苑',0x202a34],
  [84,-480,-18,'カラオケの鉄人',0x24376b],
  [51,-515,-17,'カラオケ館',0x24579a],
  [86,-557,74,'GiGO',0x1782bd,'まねきねこ',0xe9502d],
  [17,-577,164,'東京ミステリーサーカス',0x2c292a],
  [-16,-563,-84,'カラオケ館 西武新宿駅前',0x2754b6],
  [-5,-506,-77,'エスパス日拓',0xaa1f31],
  [65,-615,-16,'APA HOTEL',0x1f2733],
  [94,-711,-4,'東京都立大久保病院',0x227785],
  [103,-660,12,'歌舞伎町交番',0x28527f],
  [47,-843,2,'ハローワーク新宿',0x09627b],
  [352,-711,-10,'新宿バッティングセンター',0x247348],
  [306,-856,80,'APA 東新宿',0xdf631a],
  [232,-927,-9,'ドン・キホーテ 新宿店',0xf6d420],
  [284,-910,7,'韓国広場',0xd12a2f,'한국광장',0x223971],
  [-297,-1287,-6,'牛角',0x292025,'やるき茶屋',0xa12e24],
  [-285,-1283,-4,'ペッパーランチ',0xfbcd45],
  [-186,-1276,-3,'ドン・キホーテ 新大久保駅前',0x254894],
  [-142,-1271,-6,'カラオケ館 新大久保',0x2373b9],
  [-93,-1266,-5,'東京風月堂',0x59403a,'ビッグエコー',0xd52039],
  [-81,-1265,-5,'GiGO 新大久保',0x0075b2],
  [-58,-1263,-5,'マツモトキヨシ',0xffd32e],
  [-64,-1246,172,'エスパス日拓 新大久保',0xd32437],
  [-40,-1242,175,'山野楽器',0x183057],
  [44,-1259,-52,'PARIS MIKI',0x213349],
  [43,-1237,175,'ジョンノ',0x832333,'네네치킨',0xcf411f],
  [61,-1233,175,'韓流ホットク',0xc7582d,'カイサルカフェ',0x372726],
  [70,-1232,175,'ジョンノ屋台村',0xa5302b],
  [86,-1230,175,'韓流ランド',0x562443,'MONNAN GAMJA',0xd03243],
  [218,-1217,175,'ソウル市場',0xd22e3e,'서울시장',0x236595],
  [386,-1228,-9,'新大久保 韓国横丁',0xb7332d,'한국요코초',0x30477e],
  [672,-736,-106,'SHINJUKU EASTSIDE SQUARE',0x273f4d],
  [648,-828,-98,'マクドナルド',0xb12624],
  [646,-819,-98,'キッチンオリジン',0xe87c2d],
  [784,-560,-52,'新宿文化センター',0x344951],
  [256,-383,-20,'新 宿 区 役 所',0x175058]
];

function at([x,z,a],u,v){
  return [x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
}
function rectangle(frame,u,v,w,d){
  return [[-1,-1],[-1,1],[1,1],[1,-1]].flatMap(([i,j])=>at(frame,u+i*w/2,v+j*d/2));
}
function resolveFronts(map){
  const out=[];
  for(const [x,z,angle,...names] of fronts){
    const direction=angle*pi/180;
    let best=4.5,candidate;
    for(const row of map.buildings){
      const [h,r,tag]=row;
      if(tag==='fixture'||tag==='outer'||h<4||Math.abs(x-r[0])>125||Math.abs(z-r[1])>125)continue;
      for(let i=0;i<r.length;i+=2){
        const j=(i+2)%r.length,dx=r[j]-r[i],dz=r[j+1]-r[i+1];
        const w=Math.hypot(dx,dz),a=Math.atan2(-dz,dx);
        if(w<3.7||Math.cos(direction-a)<.943)continue;
        const cx=r[i]+dx/2,cz=r[i+1]+dz/2;
        const d=Math.hypot(cx-x,cz-z);
        if(d<best){best=d;candidate={frame:[cx,cz,a],w,h,row,names};}
      }
    }
    if(candidate){
      out.push(candidate);
      map.handmade.add(candidate.row);
    }
  }
  return out;
}
export function prepareNorth(map){
  if(map.northFronts)return map;
  map.handmade??=new Set();
  map.layers??=[];
  function solid(f,u,v,w,d,h){
    const row=[h,rectangle(f,u,v,w,d),'fixture'];
    map.buildings.push(row);
    map.handmade.add(row);
  }
  function separate(x,z){
    const id=map.buildings.findIndex(([,r])=>r[0]===x&&r[1]===z);
    if(id>=0)map.buildings.splice(id,1);
  }
  separate(-10.2,-636.5);
  separate(155,-548.6);
  solid(tower,0,0,43,67,90);
  solid(tower,0,-3,34,46,224.9);
  solid(cinema,0,0,50,72,38.2);
  solid(cinema,0,-9,44,44,130.25);
  solid(east,0,0,8.5,4.4,4.25);
  solid(lobby,0,0,11,14,9.3);
  for(const [i,f] of gallery.entries()){
    map.layers.push({kind:'eastside',ring:rectangle(f,0,0,3.1,5.2),y:5.45,depth:.86});
    if(i%6===1)solid(f,0,0,.61,.61,4.62);
  }
  map.layers.push({kind:'eastside',ring:rectangle([681,-827,0],0,0,6.2,5.2),y:5.45,depth:.86});
  map.layers.push({kind:'eastside',ring:rectangle([675.5,-793,0],0,0,17,5.1),y:0,slopeX:5.45/17,depth:.34});
  for(const [x,z,r] of beds){
    solid([x,z,0],0,0,r*1.55,r*1.55,.51);
    solid([x,z,0],0,0,.49,.49,5);
  }
  for(const side of [-1,1])solid(ichibangai,3.28*side,0,.74,.89,7.6);
  map.layers.push({kind:'ichibangai',ring:rectangle(ichibangai,0,0,8.45,.69),y:7.05,depth:1.59});
  map.northFronts=resolveFronts(map);
  for(const b of map.buildings){
    const [,r]=b;
    if(r[0]===-33&&r[1]===-427.8||r[0]===27.3&&r[1]===-336)map.handmade.add(b);
  }
  return map;
}

// All storefront type fits into one atlas. It is drawn locally with ordinary
// type, not imagery or logos fetched from a third-party service.
function signPainter(scene){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  const pos=[],uv=[],ix=[],sheets=new Map();
  function sign(frame,x,y,z,w,h,name,bg,ink=light){
    const key=[name,bg,ink,h>w].join('/');
    if(!sheets.has(key)){
      const i=sheets.size, X=i%6*340,Y=Math.floor(i/6)*80;
      const tall=h>w;
      ctx.save();ctx.translate(X,Y);ctx.scale(340/406,1);
      ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(0,0,406,80);
      ctx.fillStyle='#'+ink.toString(16).padStart(6,'0');
      ctx.font='900 54px "Yu Gothic",Meiryo,sans-serif';
      if(tall){
        for(let j=0;j<name.length;j++){
          ctx.save();ctx.translate((j+.5)*406/name.length,40);ctx.rotate(-pi/2);
          ctx.fillText(name[j],0,0,76);ctx.restore();
        }
      }else if(name==='A3'){
        ctx.translate(203,42);ctx.scale(4.3,1);ctx.fillText(name,0,0,84);
      }else ctx.fillText(name,203,42,385);
      ctx.restore();
      sheets.set(key,[X,Y]);
    }
    const [X,Y]=sheets.get(key),n=pos.length/3;
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const [a,b]=at(frame,x+u*w/2,z);
      pos.push(a,y+v*h/2,b);
      uv.push((X+170+(h>w?-v:u)*167)/2048,1-(Y+40+(h>w?-u:-v)*37)/2048);
    }
    ix.push(n,n+1,n+2,n,n+2,n+3);
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(ix);
    const map=new T.CanvasTexture(canvas);
    map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
    scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({map})));
  }
  return {sign,finish};
}

function shopping(props,map,sign){
  for(const {frame,w:width,h,names} of map.northFronts){
    const [title,bg,upper,upperBg]=names;
    const w=Math.min(35,width-.09),{slab,pos}=props.local(...frame);
    const ink=(bg>>16)>=230&&((bg>>8)&255)>165?dark:light;
    const civic=h>50||title.includes('区 役')||title==='新宿文化センター';
    const height=Math.min(h*.95,civic?6:4.9),H=Math.min(1.49,height*.3);
    const storey=height-H;
    slab(0,height/2,.092,w,height,.18,dark);
    const bays=Math.max(3,Math.round(w/1.62)),step=w/bays;
    for(let k=0;k<bays;k++){
      const x=(k+.5)*step-w/2;
      slab(x,storey/2,.194,step-.11,storey-.24,.04,k%3?0x367287:0x214959);
      slab(x,storey*.79,.231,step-.12,.11,.08,0xf5d683);
      if(k===Math.floor(bays/2)){
        slab(x,1.26,.24,.085,2.52,.1,steel);
        for(const side of [-1,1])slab(x+.16*side,1.1,.296,.062,.62,.09,light);
      }else if(!civic){
        slab(x,.49,.235,step-.12,.78,.06,bg);
        slab(x,1.33,.235,step-.12,.08,.06,light);
        for(let j=0;j<3;j++)slab(x+(j-1)*step*.28,1.52,.23,step*.21,.31,.04,
          [0xffc54c,0xce795b,0xfaf0cc][(k+j)%3]);
      }
    }
    slab(0,storey+H/2,.23,w,H,.32,bg);
    sign(frame,0,storey+H/2,.403,Math.min(w-.1,title.length*1.5),H-.06,title,bg,ink);
    slab(0,height+.08,.31,w,.16,.67,light);
    slab(0,storey,.5,w,.175,1,bg);
    if(title==='7-ELEVEN')for(const [i,col] of [0xf48a22,0xda3635,0x198c66].entries())
      slab(0,storey+.09-i*.108,1.013,w,.11,.06,col);
    if(upper&&h>8){
      const k=Math.min(2.29,h-height-.3);
      slab(0,height+k/2+.25,.106,w,k,.21,upperBg);
      sign(frame,0,height+k/2+.25,.22,w-.13,k-.11,upper,upperBg);
    }
    if(civic)continue;
    if(title==='ドン・キホーテ'||title==='Don Quijote'){
      slab(0,12.05,.14,w,8.8,.23,0x0c2d56);
      slab(0,11.83,.274,w-.24,6.75,.17,0xfed639);
      sign(frame,0,12.83,.38,w-.7,2.46,'驚安の殿堂',0xfed639,red);
      sign(frame,0,10.38,.38,w-.57,2.25,title,0xfed639,dark);
      slab(0,16.31,.44,w,.22,.75,red);
      for(let j=-5;j<=5;j++)slab(j*w/11,8.13,.43,.21,.23,.31,light);
    }
    if(h<11.2)continue;
    // Projection over the pavement is high enough for the cyclist's head.
    const len=Math.min(h-height-.58,Math.max(5,title.length*1.48),14);
    const x=w/2-.41,y=len/2+height+.35;
    const [X,,Z]=pos(x,y,1.05);
    slab(x,y,1.05,.31,len,1.76,dark);
    for(const side of [-1,1]){
      const f=[X,Z,frame[2]+side*pi/2];
      sign(f,0,y,.167,1.63,len-.13,title,bg,ink);
      slab(x,y+len*side*.39,.48,.18,.11,.84,steel);
    }
    slab(x,y,1.94,.22,len,.05,light);
  }
}

// The raised glass shaft sits on a wider mid-rise wrapped in white fins.
// A second row of curved crests follows the roofline above the hotel.
function drawTower(props,sign){
  const {slab}=props.local(...tower);
  slab(0,45,0,43,90,67,0x23546d);
  slab(0,157.45,-3,34,134.9,46,0x427790);
  for(const [u,v,w,d,base,roof] of [[0,0,43,67,0,90],[0,-3,34,46,90,224.9]]){
    for(let j=0;j<4;j++){
      const a=tower[2]+j*pi/2,width=j%2?d:w;
      const f=[...at(tower,u,v),a];
      const {slab}=props.local(...f);
      const edge=(j%2?w:d)/2;
      const bottom=base||22;
      for(let i=bottom+1;i<roof-1;i+=4){
        slab(0,i,edge+.075,width,.27,.14,0x86afc2);
        slab(0,i+.41,edge+.082,width,.47,.13,0x2a5162);
      }
      const count=Math.round(width/2);
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,x=(t-.5)*width;
        const tip=3+9*(.5+.5*Math.cos(t*4*pi))**2;
        slab(x,(bottom+roof-tip)/2,edge+.18,.21,roof-tip-bottom,.32,0xb2d6de);
        slab(x,roof-tip/2,edge+.25,.64,tip,.44,0xe0efeb);
        slab(x+.35,roof-tip/4,edge+.29,.37,tip*.48,.47,0xbdd8df);
        if(i%2===0)slab(x,roof-2,edge+.26,.32,6+.7*Math.cos(i),.56,light);
      }
      if(base>0)continue;
      slab(0,11,edge+.07,width,22,.15,0xb18b73);
      for(let x=-width/2+2.65;x<width/2-1;x+=5.3){
        slab(x,8.42,edge+.18,4.1,16.84,.19,0x1a4255);
        for(let i=-4;i<=4;i++)slab(x+i*.44,16.84,edge+.19,.46,3.7*Math.sqrt(1-(i/4)**2)+.09,.2,0x1a4255);
        slab(x,7.86,edge+.34,4.2,.33,.37,0x9f8f7b);
        slab(x,8.37,edge+.28,.15,16,.14,0xa09b88);
      }
      if(j<2){
        slab(0,13,edge+.37,27,11,.41,dark);
        sign(f,0,20.2,edge+.22,30,2.35,'TOKYU   KABUKICHO   TOWER',0xb18b73,dark);
        for(let i=-16;i<=16;i++){
          const h=2+5*(.5+.5*Math.sin(i*.8))**2;
          slab(i*.76,9.3+h*.5,edge+.6,.49,h,.13,
            [0xef8255,0xffd254,0x4ddacc,0x5291fc,0xa28fee][Math.abs(i)%5]);
        }
      }
    }
  }
}

function drawCinema(props,sign){
  const {slab}=props.local(...cinema);
  slab(0,19.1,0,50,38.2,72,0x9ca9ad);
  slab(0,84.225,-9,44,92.05,44,0x203245);
  for(let j=0;j<4;j++){
    const f=[cinema[0],cinema[1],cinema[2]+j*pi/2];
    const wall=props.local(...f);
    const edge=j%2?25:36, width=j%2?72:50;
    for(let y=10;y<38;y+=.69)wall.slab(0,y,edge+.08,width,.18,.16,0xc5d3d1);
    for(let u=-width/2+1.5;u<width/2;u+=3){
      wall.slab(u,4.88,edge+.165,2.85,9.75,.25,0x245d76);
      for(const y of [2.8,5,8])wall.slab(u,y,edge+.31,2.98,.16,.08,light);
    }
    const face=props.local(...at(cinema,0,-9),f[2]);
    for(let y=42;y<130;y+=4.05){
      face.slab(0,y,22.01,44,.27,.17,0x3c4955);
      face.slab(6.95,y+.42,22.13,24.8,2.96,.23,0xe1e1d9);
      face.slab(6.95,y+1.25,22.24,24.8,.19,.12,0xa6b3b9);
    }
    face.slab(6.95,40.4,22.23,25,3.63,.19,dark);
    sign([...at(cinema,0,-9),f[2]],6.95,40.4,22.34,23.9,2.92,'HOTEL  GRACERY',dark);
  }
  slab(0,4.64,36.9,49.8,1.24,2.43,dark);
  sign(cinema,0,4.64,38.13,19,1.17,'TOHO   CINEMAS   新宿',dark);
  slab(11,27.5,36.43,9.4,9.4,.77,dark);
  sign(cinema,11,30.14,36.84,7.7,2.2,'TOHO',dark);
  sign(cinema,11,27.78,36.84,7.7,1.92,'CINEMAS',dark);
  sign(cinema,11,25.01,36.84,7.7,2.4,'IMAX',dark,0x69e4ff);
  slab(-10.4,23.36,36.64,20.4,28,1.15,0x20253b);
  // Original poster with a painted sunset and a pelican-wing silhouette.
  const pal=[0x363072,0x6f528d,0xb06986,0xefa068,0xfbc767];
  for(let i=0;i<5;i++)slab(-10.4,34.72-i*4.05,37.28,19.3,4.09,.12,pal[i]);
  const [x,y,z]=props.local(...cinema).pos(-8,21.9,37.42);
  props.puff(x,y,z,4.1,4.1,.17,light,cinema[2]);
  for(const k of [-1,1])for(let i=0;i<9;i++)
    slab(-11+k*.79*i,23+Math.sin(i*.29)*2.67,37.69,1.22,.64,.13,dark);
  sign(cinema,-10.4,13.38,37.32,19.1,4,'空 の 郵 便 屋',0x20253b,0xffd77d);
}


// A3. Keep the patterned lower court on the city's riding plane, with
// the curving terrace raised around it and a continuous approach at left.
function eastsideSquare({local,puff},sign){
  const stone=0xe9e2d5,glass=0x48768a,rail=0x4e6169;
  const paving=local(697.5,-798,-.133);
  paving.slab(0,.013,0,56,.022,68,0xbeb8ae);
  for(let i=-13;i<=13;i++)paving.slab(i*2,.026,0,.041,.006,68,0x908c84);
  for(let i=-16;i<=16;i++)paving.slab(0,.026,i*2,56,.006,.041,0x908c84);
  for(let i=-5;i<=5;i++)for(let j=-6;j<=6;j++){
    const x=685+i*2.54,z=-810+j*2.54;
    if(Math.hypot(x-685,z+810)>15.7)continue;
    const f=local(x,z,pi/4),col=[0x888e93,0xd1ceca,0x797d88,0xaea49b,0xd3cec0,0xa27465];
    f.slab(0,.032,0,1.78,.007,1.78,col[(i*7+j*5+77)%6]);
  }
  const {slab}=local(...east);
  for(const side of [-1,1]){
    slab(4.1*side,2.31,0,.39,4.62,4.72,0x121e2b);
    slab(4.25*side,1.9,0,.19,3.68,3.84,glass);
    slab(2.48*side,1.4,2.35,1.31,2.8,.1,0x274b61);
    slab(.86*side,1.4,2.35,1.64,2.8,.09,0x1d384e);
    slab(.86*side,1.12,2.416,1.64,.13,.05,light);
    slab(2*side,4,2.91,3.34,.08,.21,light);
  }
  slab(0,4.5,0,8.68,.41,4.72,0x121e2b);
  slab(3.48,2.21,2.51,1.04,.92,.26,0xf5ce34);
  sign(east,3.48,2.21,2.65,1,.85,'A3',0xf5ce34,dark);
  const marker=[682,-832,-2.73],m=local(...marker);
  m.slab(0,2.12,0,2.06,4.24,.42,stone);
  for(let i=0;i<4;i++)m.slab(0,.26+i*.23,.22,2,.23,.06,[dark,0x185c99,0x42a6ae,0x719c50][i]);
  sign(marker,0,3.65,.23,2,.53,'SHINJUKU',stone,dark);
  sign(marker,0,3.13,.23,2,.51,'EASTSIDE',stone,dark);
  sign(marker,0,1.69,.23,2,.53,'東新宿駅 →',stone,dark);
  local(681,-827,0).slab(0,5.02,0,6.2,.86,5.2,stone);
  for(const [i,frame] of gallery.entries()){
    const p=local(...frame);
    p.slab(0,5.02,0,3.1,.86,5.2,stone);
    p.slab(0,5.45,0,3.1,.03,5.06,0xb9b4ab);
    if(i%6===1){
      p.slab(0,2.31,0,.61,4.62,.61,stone);
      for(let j=0;j<5;j++)p.slab(0,3.8+j*.17,0,.72+j*j*.142,.19,.72+j*j*.15,stone);
    }
    for(const side of [-1,1]){
      const w=side>0?2.29:3.08;
      for(const y of [5.52,6.46])p.slab(0,y,side*2.45,w,.085,.085,rail);
      for(let k=-3;k<=3;k++)p.slab(k*w/7,5.99,side*2.45,.04,.93,.04,rail);
    }
  }
  for(let j=0;j<34;j++){
    const p=local(667.25+j*.5,-793,0),h=(j+.5)*5.45/34;
    p.slab(0,h/2,0,.502,h,5.1,stone);
    for(const side of [-1,1]){
      p.slab(0,h+.48,side*2.44,.055,.96,.06,rail);
      p.slab(0,h+.94,side*2.44,.53,.17,.11,rail);
    }
  }
  for(const [i,[x,z,r]] of beds.entries()){
    const b=local(x,z,0),h=6+r;
    b.slab(0,h*.31,0,.42,h*.62,.46,0x704e3c);
    for(let j=0;j<14;j++){
      const a=j*pi/7;
      local(x+r*Math.sin(a),z+r*Math.cos(a),a).slab(0,.28,0,r*.51,.52,.66,stone);
      puff(...b.pos(.69*r*Math.sin(a),.71,.69*r*Math.cos(a)),r*.34,.6,r*.34,
        [0x437448,0x287056,0x70a64d][j%3]);
    }
    for(let j=0;j<4;j++)puff(...b.pos(1.44*Math.sin(j*2),h*.68+j*.63,1.32*Math.cos(j*2)),
      2.33,2.42,2.23,[0x327a54,0x55a74e,0x70b553,0xa0cc48][(j+i)%4]);
  }
  const g=local(...lobby);
  g.slab(0,4.65,0,11,9.3,14,0x213c51);
  for(let j=0;j<4;j++){
    const f=[lobby[0],lobby[1],lobby[2]+j*pi/2],p=local(...f);
    const d=j%2?5.5:7,w=j%2?14:11;
    for(let i=0;i<7;i++){
      p.slab((i-3)*w/7,4.55,d+.05,w/7-.088,8.9,.11,i%3?glass:0x315b71);
      p.slab((i-3)*w/7,2.08,d+.13,w/7-.1,3.8,.12,dark);
    }
    for(const y of [4.14,8.92])p.slab(0,y,d+.26,w+.94,.55,.64,stone);
    if(j>1)sign(f,0,5.44,d+.19,w-.5,1.42,'SHINJUKU  EASTSIDE  SQUARE',dark);
  }
}

function northRoads(props,sign,world){
  const {local,puff}=props;
  for(const [frame,length,width] of [[central,128,12],[ichibangai,78,7.2],[golden,56,3.3]]){
    const lane=local(...frame);
    const angle=frame===golden?0:pi/2;
    const paving=frame===golden?0x887d72:frame===ichibangai?0xb9a29a:0x898997;
    const walk=local(...frame.slice(0,2),frame[2]+angle);
    walk.slab(length/2,.018,0,length,.021,width,paving);
    for(let t=0;t<length;t+=1.41)walk.slab(t,.031,0,.027,.004,width,0x6d6e76);
    for(const side of [-1,1]){
      walk.slab(length/2,.033,side*(width*.5-.29),length,.009,.1,0xf0d6a8);
      if(frame===golden)continue;
      walk.slab(length/2,.03,side*(width*.5-.58),length,.012,.12,0x5b6672);
      for(let t=0;t<length-5;t+=15.44){
        const d=frame===central?3.28:3.16;
        const u=t===0?d:(width*.5-.36);
        if(t===0&&frame===ichibangai)continue;
        lane.slab(u*side,3.57,-t,.17,7.14,.17,steel);
        lane.slab(u*side,.62,-t,.31,1.24,.31,dark);
        lane.slab((u-.57)*side,6.91,-t,1.34,.21,.21,steel);
        for(const y of [6.26,5.46]){
          puff(...lane.pos((u-.93)*side,y,-t),.31,.45,.31,
            frame===central?0xfff2bd:y>6?red:0xffbd45);
          lane.slab((u-.93)*side,y+.47,-t,.42,.11,.42,dark);
        }
        if(frame===central&&t===0){
          lane.slab(u*side,3.88,-t,3.18,.71,.22,dark);
          sign(frame,u*side,3.88,.12,3.08,.63,side>0?'CENTRAL ROAD':'歌舞伎町中央通り',light,dark);
        }
      }
    }
  }
  // The actual alley sign has a white field, red type, green and red stripes,
  // old globe lamps and a bundle of service cables above eye level.
  const gate=[...at(golden,1.7,0),golden[2]-pi/2];
  const p=local(...gate);
  for(const dir of [-1,1]){
    p.slab(2.04*dir,2.97,0,.11,5.94,.11,0x6b6352);
    p.slab(1.66*dir,5.96,0,.92,.095,.1,0x6b6352);
    puff(...p.pos(1.24*dir,5.56,0),.235,.27,.235,light);
    p.slab(1.24*dir,5.82,0,.16,.13,.16,0x5f5d54);
  }
  p.slab(0,4.85,0,4.2,.96,.17,0xa18552);
  p.slab(0,4.85,.087,4.12,.78,.018,light);
  sign(gate,0,4.85,.1,3.31,.78,'新宿ゴールデン街',light,red);
  for(let i=-1;i<=1;i++)for(const side of [-1,1])
    p.slab(side*1.83,4.85+i*.105,.117,.41,.053,.028,i?0x257157:red);
  const alley=local(...golden);
  const palette=[0x5c443a,0x364255,0x703f2c,0x843e34,0x5b5d52,0xc0af89,0x476064];
  for(const side of [-1,1]){
    for(let k=0;k<3;k++)alley.slab(28.55,6.04+k*.13,side*(1.11+.16*k),53.7,.035,.041,0x202435);
    for(const u of [1.7,19.9,37.4,55.4]){
      alley.slab(u,5.63,side*2.04,.09,1.68,.09,steel);
      for(let k=0;k<3;k++)alley.slab(u,6.04+k*.13,side*1.58,.08,.063,1.14,steel);
    }
    for(let i=0;i<15;i++){
      const u=i*3.69+1.95;
      const frame=[...at(golden,u,side*2.3),golden[2]+(side>0?pi:0)];
      const f=local(...frame),c=palette[(i+(side>0?3:0))%palette.length];
      const [bx,bz]=at(golden,u,side*3.3);
      if(world.ground(bx,bz,.6)<2)continue;
      f.slab(0,2.8,0,3.62,5.6,.29,c);
      f.slab(.54,1.21,.19,1.23,2.42,.18,0x233544);
      f.slab(.54,1.54,.3,.85,.82,.05,i%2?0xfed681:0x548593);
      f.slab(-.98,1.57,.19,1.39,1.27,.15,0x233648);
      for(let j=-1;j<=1;j++)f.slab(-.98+.413*j,1.57,.29,.33,1.1,.09,0xfed592);
      f.slab(0,2.49,.39,3.51,.14,.96,0x372a25);
      f.slab(0,4.27,.16,2.72,1.6,.15,0x2b414b);
      for(let j=-3;j<=3;j++)f.slab(j*.4,4.25,.245,.047,1.71,.12,0xba967e);
      f.slab(-1.36,3.12,.61,.18,.87,.98,i%2?0xdf5f36:0xe6beb3);
      puff(...f.pos(1.31,2.06,.47),.19,.4,.19,i%3?0xd64838:0xf1cb79);
    }
  }
  const station=[-25.6,-428.8,.16],s=local(...station);
  s.slab(0,37.2,.17,14.8,74.4,.51,0x633c36);
  for(let k=0;k<7;k++)s.slab(k*2-6,47,.54,.97,54,.27,0x483c3c);
  s.slab(0,5.4,.51,14.6,10.8,.4,0x9b9993);
  s.slab(0,1.9,.74,12.6,3.8,.26,0x233341);
  sign(station,0,4.98,.74,12.5,1.7,'西武新宿駅',light,0x244589);
  sign(station,0,12.95,.75,12.1,3.71,'PePe',0x225a9a);
  sign(station,0,19,.75,12.1,2.3,'新宿プリンスホテル',0x643432);
  const hotel=local(-22.7,-508.9,1.783);
  hotel.slab(0,37.32,.21,90,74.63,.57,0x844538);
  for(let j=-22;j<=22;j++){
    hotel.slab(2*j,45,.55,1.37,56,.22,0x2f4553);
    hotel.slab(2*j+.92,45,.78,.35,56,.61,0xa35944);
  }
  for(let j=0;j<18;j++)hotel.slab(0,17+3.2*j,.73,90,1.06,.16,0x6e3934);
  // Street-level information panels along Okubo-dori.
  for(const [x,z,a,t] of [[22,-1252,1.495,'新大久保駅前'],[-296,-1282,1.5,'大久保駅北口'],[321,-1226,1.49,'大久保通り']]){
    const frame=[x,z,a],f=local(...frame);
    f.slab(0,2.93,0,.16,5.86,.16,steel);
    f.slab(1.41,5.57,0,3,.97,.22,steel);
    sign(frame,1.41,5.57,.126,2.94,.81,t,light,0x165199);
  }
  for(let i=-4;i<=4;i++)local(27,-1247,-.08).slab(0,.042,i*1.07,4.73,.012,.52,light);
  const e=local(...east);
  e.slab(0,2.04,0,8.5,4.08,4.4,0x324950);
  e.slab(0,4.15,.38,9,.23,5.65,steel);
  for(let i=-2;i<=2;i++)e.slab(i*1.58,1.4,2.24,1.45,2.8,.2,0x5993a2);
  sign(east,0,3.46,2.24,7.94,1.14,'A3  東新宿駅  Higashi-shinjuku',0x233950);
  for(const [i,c] of [[-1,0xc42261],[1,0x9e6242]])e.slab(i*1.98,2.93,2.28,3.96,.11,.1,c);
  // Follow the faceted street wall at Alpen Tokyo.
  const vision=[33.85,-362.89,2.976],v=local(...vision);
  const sides=[[17.45,-364.1,-2.912],[11.35,-361.9,-2.618],[5.25,-356.1,-2.278], [.4,-348.05,-1.846]];
  for(const [i,f] of [vision,...sides].entries()){
    const w=[25.42,7.94,5.21,11.86,7.4][i],s=local(...f);
    s.slab(0,16,.12,w,32,.25,0x283547);
    for(let x=1.2;x<w;x+=2.5){
      s.slab(x-w/2,7,.27,2.29,13.9,.22,0x3c7189);
      s.slab(x-w/2,2,.41,2.29,4,.12,0x1d4054);
    }
    for(const y of [4.4,9,13.8,28.81])s.slab(0,y,.41,w,.22,.32,light);
    s.slab(0,15.38,.41,w,1.7,.32,0x184e87);
    if(i===1||i===2||i===4)continue;
    for(const x of i===0?[-6.2,6.2]:[0]){
      const phase=i===3?1:x<0?0:2;
      const col=[0xcc4146,0x137594,0xd78644][phase];
      s.slab(x,23.69,.48,11.62,6.62,.47,col);
      for(let j=-5;j<=5;j++)s.slab(x+j,23.14+.78*Math.cos(j+phase),.76,.55,3.56,.22,light);
    }
  }
  sign(vision,0,18.4,.59,24.4,1.92,'YUNIKA   VISION',0x283547);
  for(const [f,width] of [[vision,18],[sides[2],11]]){
    local(...f).slab(0,6,.6,width,3.01,.56,0x132f4f);
    sign(f,0,6,.9,width-.21,2.86,'Alpen  TOKYO',0x132f4f);
  }
}

export function drawNorth(scene,props,map,world){
  const {sign,finish}=signPainter(scene);
  shopping(props,map,sign);
  drawTower(props,sign);
  drawCinema(props,sign);
  northRoads(props,sign,world);
  eastsideSquare(props,sign);
  finish();
}
