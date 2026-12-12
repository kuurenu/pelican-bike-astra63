// East plaza, Shinjuku-dori and the side streets. Each row is keyed to a
// PLATEAU outline's first point. Edge numbers follow that outline, so e.g.
// the splayed corner of Isetan keeps its own normals, windows and cornice.
const fronts=[
  [27.7,-268.8,[0],'クロス新宿ビジョン','screen'],
  [24,-268.9,[3],'BLUE ELEPHANT','glass'],
  [26,-297.8,[1],'ドクターフット','blue'],
  [9.7,-304.4,[2],'塚田農場','wood'],
  [46.8,-274,[1,2],'新宿屋台苑','stalls'],
  [48,-259.6,[3,0],'','scaffold'],
  [59.6,-281.2,[2],'','site'],
  [91.2,-276.7,[2,3],'三井住友銀行','bank'],
  [143.7,-252,[6,5,7],'みずほ銀行','blue'],
  [113.1,-177.9,[2],'新宿広小路郵便局','post'],
  [123.5,-130.2,[4],'SUBWAY','green','スイーツパラダイス'],
  [112.6,-121.9,[0],'かに料理 然','wood'],
  [162.5,-112.2,[1,4],'ZARA','black','かに道楽'],
  [121.7,-72.5,[4],'和真メガネ','blue'],
  [99.9,-49.3,[0],'MIRRAZA','glass'],
  [122.2,14.9,[6],'ドン・キホーテ','yellow'],
  [86.3,3.9,[6,7],'Flags','black',"OSHMAN'S"],
  [126.8,-202.9,[11,0],'新宿高野','fruit','TAKANO'],
  [154.4,-193.3,[3],'新宿中村屋','wood','COACH'],
  [162.1,-217.3,[3,0],'ABC-MART','yellow'],
  [161.8,-234.5,[2],'KENTO’S','black','ちばチャン'],
  [176.9,-207.5,[0],'','site'],
  [198.6,-168.7,[4],'眼鏡市場','white'],
  [196.5,-150.4,[2],'SKECHERS','black'],
  [215,-228.8,[4,2],'ココカラファイン','white'],
  [260.4,-238.3,[5],'新宿東口献血ルーム','white'],
  [253.4,-196,[2],'星乃珈琲店','wood','木曽路'],
  [247.8,-169.6,[0],'AOKI','blue'],
  [229.9,-245.3,[1],'紀伊國屋書店','books','紀伊國屋ホール'],
  [182.6,-116.9,[2,9,1],'ビックカメラ','bic'],
  [305.1,-166.4,[4],'そっくり館キサラ','black','なんぼや'],
  [306.7,-256.7,[3,7],'新宿ピカデリー','white','SHINJUKU PICCADILLY'],
  [311.2,-259.8,[1],'伊勢丹会館','wood'],
  [397.4,-220.3,[4,2],'ISETAN MEN’S','black'],
  [435.7,-186.5,[12,11,10,9,8,7,6,5,4,3,2,15,0,1,13,14],'ISETAN','deco'],
  [361.2,-76.9,[0,1],'新宿マルイ 本館','marui','Apple 新宿'],
  [442.4,-230.1,[4],'かに道楽 新宿本店','wood'],
  [466.4,-137.9,[1],'H&M','white'],
  [472.5,-204.6,[0],'シネマート新宿','black'],
  [469.6,4,[7,8],'新宿マルイ アネックス','marui','新宿バルト9'],
  [512.3,-275.2,[1],'新宿マルイ メン','marui'],
  [508.5,54.8,[6,7],'世界堂','green'],
  [170.5,-69.7,[1],'和真 新宿本館','blue'],
  [138.1,-42.7,[3],'和真 レディース','white']
];
export function prepareDori(map){
  map.dori=[];
  const buildings=new Map(map.buildings.map(b=>[b[1][0]+','+b[1][1],b]));
  for(const [x,z,edges,title,style,tenant] of fronts){
    const block=buildings.get(x+','+z);
    if(!block)continue;
    if(style==='screen')block[0]=18.4;
    if(style==='site'){block[0]=2.85;block[2]='fixture';}
    (map.handmade??=new Set()).add(block);
    map.dori.push({block,edges,title,style,tenant});
  }
}
export function face([h,r],i){
  const j=i*2,k=(j+2)%r.length,dx=r[k]-r[j],dz=r[k+1]-r[j+1];
  return {x:r[j]+dx/2,z:r[j+1]+dz/2,yaw:Math.atan2(-dz,dx),w:Math.hypot(dx,dz),h};
}

const cream=0xfff6dc,iron=0x334250,brass=0xe4ad55,stone=0xe5d8b7,ink=0x192d3a,glass=0x316877,red=0xd62738;
const finishes={
  black:[0x29333d,0x192631,'#252930','#fff3db'], white:[0xfffaed,0xbec4c6,'#fff7e6','#c92d36'],
  green:[0xe2dec9,0x4c7565,'#00794d','#fff4aa'], yellow:[0x384251,0x182434,'#ffdf18','#b21e19'],
  blue:[0xc4d1ce,0x698496,'#102e78','#fff8eb'], wood:[0xb69b82,0x705042,'#632d26','#fff1be'],
  fruit:[0xe2d3b6,0x62334a,'#72253a','#fcda8c'], books:[0xc9bfa7,0x706960,'#134333','#ffde98'],
  glass:[0x99b7ba,0x485867,'#e9e9da','#212833'], bank:[0x929892,0x3c464d,'#174b40','#ffffff'],
  bic:[0xf6f4e7,0xdadfdd,'#fffbed','#d00e29'], post:[0xd6ddd9,0x797574,'#e8351a','#fffef3'],
  marui:[0xf7efe4,0xd4d6cb,'#fef8e6','#202737']
};
function display(props,f,u,y,w,h,colour){
  f.slab(u,y,.225,w,h,.09,colour);
  f.slab(u,y+h*.45,.34,w,.086,.26,brass);
  f.slab(u,y-h*.44,.34,w,.175,.26,cream);
  // Window mannequins with contrasting jumpers and brass pedestals.
  for(const d of [-1,1]){
    const i=u+w*d*.212;
    f.slab(i,y-.55,.359,.093,.89,.135,brass);
    f.slab(i,y+.06,.375,.53,.8,.26,d===1?0xf69760:0x5eb4ac);
    props.puff(...f.pos(i,y+.68,.39),.209,.247,.208,cream);
  }
}
function deco(props,f,w,h,edge) {
  const corner=edge===11;
  const n=Math.max(1,Math.round(w/4.33)),d=w/n;
  f.slab(0,h/2,.045,w,h,.095,stone);
  f.slab(0,2.78,.12,w,5.52,.08,ink);
  for(let k=0;k<n;k++){
    const u=-w*.5+(k+.5)*d;
    if(w>3){
      if(k%4===1)display(props,f,u,2.42,d-.47,4.22,0x47747e);
      else f.slab(u,2.44,.21,d-.35,4.49,.1,k%4?glass:0x214252);
      // Grouped vertical steel sashes, recessed spandrels, limestone piers.
      f.slab(u,17.27,.135,d*.77,21.71,.1,0x385057);
      for(const shift of [-.253,0,.253])f.slab(u+d*shift,17.4,.21,d*.21,21.12,.085,0x52717b);
      for(let j=1;j<=5;j++)f.slab(u,6.3+3.69*j,.29,d*.785,1.17,.116,0x403f3a);
      if(k%4===0){
        const pos=u-d*.46;
        f.slab(pos,18.42,.45,.19,21.76,.41,cream);
        f.slab(pos,30.18,.376,.91,2.9,.67,0xdbcaa5);
        f.slab(pos,31.18,.475,.536,1.65,.58,cream);
        f.slab(pos,4.11,.574,.33,2.42,.4,brass);
        f.slab(pos,4.29,.753,.214,1.69,.3,0xfff0b3);
      }
      if(k%5===3&&[2,10,12].includes(edge)){
        f.slab(u,13.3,.66,2.28,11.75,.098,k%2?0x9f3043:0x214f49);
        f.slab(u,19.28,.57,2.5,.141,.33,brass);
        for(let j=0;j<5;j++)props.puff(...f.pos(u+Math.cos(j*2.8)*.51,9.32+j*1.62,.76),.39,.6,.081,j%2?0xefd98d:0xf9d2b3,f.yaw);
      }
    }
    f.slab(u-d*.47,15.85,.34,Math.min(.39,d*.18),30.9,.27,0xf4e4c4);
    f.slab(u-d*.47,29.1,.44,Math.min(.69,d*.38),.94,.23,0xc5ad86);
  }
  for(const [y,a,c] of [[5.15,.19,brass],[5.52,.51,iron],[6.16,.3,cream],[28.53,.41,cream],[30.91,.34,brass]])
    f.slab(0,y,.48,w,a,.62,c);
  if(corner||edge===12||edge===2){
    const width=corner?w:Math.min(15,w);
    f.slab(0,5.2,1.03,width,.42,2.06,iron);
    f.sign(0,5.8,1.14,Math.min(width,8.3),1.35,'I S E T A N','#272d2e','#ffdfa0');
    if(corner){
      props.puff(...f.pos(0,29.34,.82),1.67,1.67,.27,0xaa1927,f.yaw);
      f.sign(0,29.34,1.113,2.04,2.04,'伊','#aa1927','#fff2df');
    } else {
      f.slab(0,h+1.63,-.8,19.71,3.5,1.14,stone);
      f.sign(0,h+1.63,-.21,19.6,3.42,'I S E T A N','#ece0bf','#363736');
    }
  }
}
function shop(props,f,style,title,tenant,primary){
  const {w,h}=f,[wall,rib,bg,fg]=finishes[style];
  const bays=Math.max(1,Math.round(w/(style==='books'?3.6:4.52))),d=w/bays;
  const floors=Math.max(2,Math.round((h-5)/4.23));
  f.slab(0,h/2,.035,w,h,.08,wall);
  f.slab(0,2.51,.109,w,4.98,.09,ink);
  if(!['bic','marui','books'].includes(style)){
    f.slab(0,(h+5)/2,.104,w-.18,h-6,.085,style==='glass'?0x518295:0x315261);
    for(let i=1;i<floors;i++){
      const y=5+i*(h-5)/floors;
      f.slab(0,y,.197,w,style==='glass'?.21:1.28,.135,wall);
      f.slab(0,y+.52,.271,w,.11,.19,rib);
    }
  } else if(style==='books'){
    for(let i=2;i<floors;i++)f.slab(0,3.74+i*3.88,.136,w,1.57,.08,ink);
  } else {
    for(let i=0;i<2*floors;i++)f.slab(0,6+i*(h-6)/(2*floors),.118,w,.052,.092,rib);
    if(style==='marui')f.slab(-w*.22,h*.51,.159,w*.22,h*.924,.191,glass);
  }
  for(let j=0;j<bays;j++){
    const u=d*(j+.5)-w/2;
    f.slab(u,2.12,.183,d-.17,4.06,.046,j%3?glass:0x132d39);
    f.slab(u,2.12,.24,.11,4.15,.13,rib);
    if(j%3&&['marui','black','white','bic'].includes(style)&&!['そっくり館キサラ','KENTO’S','シネマート新宿','新宿ピカデリー'].includes(title)){
      display(props,f,u,2.04,d-.41,3.43,j%2?0x477280:0x294650);
    }else if(j%3){
      for(let i=-1;i<=1;i++){
        f.slab(u+i*d*.27,1.95,.249,.15,3.83,.109,rib);
        f.slab(u+i*d*.27,2.95,.268,d*.211,.32,.153,style==='wood'||style==='books'?brass:cream);
        f.slab(u+i*d*.27,1.26,.241,d*.196,.751,.086,i?wall:iron);
      }
    }
    const bw=style==='books'?.6:style==='bic'?.05:.19;
    f.slab(u-d*.5+bw*.5,h/2,.238,bw,h,.23,rib);
    if(style==='books'){
      const dye=['#b14431','#304b70','#edb431','#226355'][j%4];
      f.sign(u,15.3,.395,d*.76,16.9,['文芸書','人文書','専門書','洋書'][j%4],dye,'#fffdfa');
    }
  }
  f.slab(0,4.38,.57,w,.3,1.22,rib);
  f.slab(0,4.27,1.13,w,.1,.17,cream);
  f.slab(0,h-.37,.23,w,.46,.451,wall);
  if(!primary)return;
  const width=Math.min(w*.96,24),tall=Math.min(width*.27,2.22);
  f.slab(0,5.58,.343,w,2.27,.31,rib);
  f.sign(0,5.58,.509,width,tall,title,bg,fg);
  const banner=(u,y,width,h,t,bg,fg)=>{
    f.slab(u,y,.437,width+.19,h+.18,.32,iron);
    f.sign(u,y,.61,width,h,t,bg,fg);
  };
  if(style==='bank'){
    banner(0,h-2.1,w*.93,3.2,'SMBC   三井住友銀行',bg,fg);
    f.slab(w*.195,8.14,.701,w*.6,15.91,.21,0xe9c276);
    for(let j=0;j<24;j++)f.slab(w*(.48-j*.0247),8.11,.84,.13,15.94,.13,0xa46435);
    banner(-w*.302,12.08,w*.367,6.45,'TOKYO','#1195ad','#faf2d3');
    f.sign(w*.188,11.43,.937,w*.48,2.13,'G U C C I','#dab477','#292129');
    f.slab(w*.193,3.29,.914,w*.55,6.48,.134,0x1e2b2e);
    for(const d of [-1,1])f.slab(w*.193+d*w*.17,3.03,1,w*.13,5.76,.13,0xffe0b8);
  } else if(style==='bic'){
    banner(w*.064,h*.796,w*.54,5.44,title,bg,fg);
    for(const [k,t] of ['UNI','QLO'].entries())f.sign(-.334*w,h*.79+2.25-k*4.49,.47,9.02,4.52,t,'#e61927','#fffefd');
    for(let j=0;j<6;j++){
      const u=(j-2.5)*w*.153;
      f.slab(u,12.93,.25,w*.135,9.77,.185,[0x1b565d,0xffe6ac,0x943839,0x3c6887,0xe9ba52,0x20858a][j]);
      const col=j%2?0xd4322b:cream;
      f.slab(u,12.74,.5,4.21,5.24,.27,col);
      for(const s of [-1,1])props.block(...f.pos(u+s*2.42,14.11,.46),1.47,2.49,.32,col,f.yaw,s*.45);
      props.puff(...f.pos(u,15.39,.5),.87,.64,.28,iron,f.yaw);
    }
  } else if(style==='marui'){
    banner(w*.301,h-5.05,10,5.76,'OIOI',bg,fg);
  } else if(style==='books'){
    banner(0,h-2.47,w*.94,3.7,title,'#e2dac4','#232a26');
  } else if(style==='yellow'){
    banner(0,h-3.21,w*.97,4.1,title,bg,fg);
    if(title.startsWith('ドン'))banner(-w*.283,14.11,3.08,11.45,'驚安の殿堂',bg,'#161925');
  } else if(title==='みずほ銀行'){
    banner(0,h-3.33,w*.98,5.53,'MIZUHO',bg,fg);
    banner(-w*.322,25.9,4.46,28.6,title,bg,fg);
    banner(w*.16,12.1,w*.58,10.52,'au','#ed6630','#ffffff');
  } else if(style==='post'){
    banner(w*.38,13.1,2.83,12.1,'〒郵便局',bg,fg);
  } else if(!tenant && style!=='glass'){
    const mark={'新宿広小路郵便局':'〒','ZARA':'かに道楽','かに料理 然':'然','和真メガネ':'WASHIN','世界堂':'画材・文具','ドクターフット':'足つぼ','伊勢丹会館':'伊勢丹会館','かに道楽 新宿本店':'かに料理','シネマート新宿':'CINEMART'}[title];
    if(mark&&mark!==tenant&&mark!==title)banner(0,h-2.67,w*.96,Math.min(w*.38,4.74),mark,bg,fg);
    else if(w>5)f.slab(w*.36,h*.51,.465,Math.min(w*.2,3.35),Math.min(h*.48,14.4),.19,rib);
  }
  if(tenant){
    const high=tenant==='新宿バルト9';
    banner(.195*w,high?h-9:9.58,Math.min(w*.525,16),high?5.73:3.72,tenant,
      tenant==='スイーツパラダイス'?'#ea5467':'#28313c','#fffbe8');
  }
  if(title==='ZARA'||title.startsWith('かに道楽')){
    const u=-w*.21,y=13.47;
    props.puff(...f.pos(u,y,.93),1.46,1.08,.68,0xff7434,f.yaw);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)props.block(...f.pos(u+s*(1.69+j*.11),y-.94+j*.55,.971),2.42,.206,.26,red,f.yaw,s*(j-1.5)*.25);
      props.puff(...f.pos(u+s*1.76,y+1.621,.93),.6,.86,.46,0xe73619,f.yaw,-s*.38);
    }
  }
}
function screen(props){
  // Bent LED ribbon around the corner. The postal bird and the mail
  // poking out of the frame are native 3-D props, visible from either road.
  const a=1.166,corner=props.local(27.7,-268.8,a);
  const point=(u,v)=>corner.pos(u,0,v);
  const curve=[point(16,.29),point(1.63,.29)];
  for(let i=1;i<=10;i++){
    const t=i*Math.PI/20;
    curve.push(point(1.63-1.92*Math.sin(t),-1.63+1.92*Math.cos(t)));
  }
  curve.push(point(-.29,-6.61));
  for(let i=1;i<curve.length;i++){
    const [x,,z]=curve[i-1],[x1,,z1]=curve[i];
    const w=Math.hypot(x-x1,z-z1)+.036;
    const f=props.local((x+x1)/2,(z+z1)/2,Math.atan2(z1-z,x-x1));
    f.slab(0,9.2,.12,w,18.4,.49,0x162b38);
    f.slab(0,13.58,.38,w,8.95,.155,0x1487bc);
    f.slab(0,16.42,.431,w,3.13,.072,0x0c699f);
    f.slab(0,10,.435,w,1.89,.072,0x40c4d6);
    f.slab(0,4.23,.38,w,7.68,.145,0x366174);
    f.slab(0,4.23,.458,w,.48,.14,ink);
    for(let j=-w/2+.21;j<w/2;j+=1.38)f.slab(j,4.1,.48,.071,8.2,.12,iron);
    for(const y of [8.9,18.26])f.slab(0,y,.469,w,.16,.18,cream);
  }
  corner.slab(5.11,7.44,.908,6.58,1.28,.165,ink);
  corner.sign(5.11,7.44,1.012,6.47,1.16,'BLUE ELEPHANT','#19282e','#fdf5d9');
  corner.slab(8.49,18.37,-.3,15.16,.166,2.58,iron);
  corner.sign(11.4,14.37,.974,8.63,1.52,'SHINJUKU','#1487bc','#fcf5dd');
  for(let j=0;j<3;j++)props.puff(...corner.pos(8.2+j*1.14,11.67+(j===1?.5:0),.84),1.05,.61,.304,cream,a);
  const f=props.local(28.61,-268.86,.45);
  const oval=(u,y,d,w,h,b,c,s=0)=>props.puff(...f.pos(u,y,d),w,h,b,c,.45,s);
  oval(-.61,11.34,1,2.76,2.01,1.9,0xfff6d5);
  oval(-2,11.38,1.84,1.14,1.63,1.34,0x25455d,-.38);
  oval(-.03,13.84,1.37,2.1,2.23,2.13,0xfffcee);
  oval(-.11,15.56,1.27,2.11,.683,2.15,0xda2838);
  oval(.6,15.47,2.98,1.87,.18,1.66,0xb11e36);
  oval(-.11,16.13,1.25,.32,.24,.32,red);
  oval(.88,12.73,3.08,1.82,1.12,2.07,0xff9441);
  oval(1.27,13.26,3.48,2.25,.43,2.136,0xffce33,.049);
  for(const side of [-1,1]){
    oval(.3+side*.826,14.28,3.18,.277,.4,.23,0x122334);
    oval(.24+side*.826,14.41,3.4,.073,.092,.06,0xfffbee);
    props.block(...f.pos(-2.69+.545*side,10.851,3.37),1.4,.094,.092,0xd23736,.45,side*.53);
  }
  f.slab(-2.69,10.57,3.261,2.27,1.39,.176,cream);
}
function stalls(props,f,side){
  const {w}=f;
  f.slab(0,3.6,.086,w,7.2,.19,0x432526);
  f.slab(0,1.6,.215,w,3.16,.09,0x633b2c);
  f.slab(0,3.31,.39,w,.34,.73,0x332534);
  if(!side){
    f.sign(0,5.14,.218,w*.899,3.06,'屋台苑','#b72819','#ffefbf');
    f.slab(0,1.11,.318,w,.39,.23,brass);
    return;
  }
  const span=w/4;
  f.sign(0,6.14,.216,w*.78,1.82,'新宿屋台苑','#391d1e','#fff2bb');
  for(const [i,t] of ['貝道','布袋','辛麺','新宿苑'].entries()){
    const mid=(i-1.5)*span;
    f.slab(mid,.884,.416,span-.28,.17,.65,0xf5b654);
    f.slab(mid-span/2,1.52,.327,.157,3.04,.32,0x282730);
    f.sign(mid,4.28,.25,span-.19,1.13,t,['#24526e','#922a14','#131e27','#273b33'][i],'#fff8da');
    for(let j=-1;j<=1;j++){
      const u=mid+.914*j;
      f.slab(u,1.17,.282,.41,.45,.137,0xffc462);
      props.puff(...f.pos(u,2.74,.748),.303,.401,.298,j?0xff5929:0xffd777);
      f.slab(u,3.11,.77,.3,.134,.3,iron);
      f.slab(u,.32,.934,.175,.64,.175,iron);
      f.slab(u,.64,.934,.47,.088,.47,0xa43125);
    }
  }
}
function scaffolding(f){
  f.slab(0,8.4,.069,f.w,16.8,.18,0xb8c9cb);
  for(let j=-2;j<=2;j++)f.slab(j*f.w*.24,8.54,.19,.096,17.03,.115,iron);
  for(let j=1;j<=8;j++)f.slab(0,j*2.09,.214,f.w,.098,.117,iron);
  f.slab(0,1.35,.3,f.w,2.7,.17,cream);
  f.slab(0,2.5,.4,f.w,.23,.063,0x1c8869);
  for(let j=-1;j<=1;j++)f.slab(j*1.25,1.23,.46,.94,1.64,.061,j?0x376891:0xecc468);
}
function plaza(props){
  // The platform fans out between the JR exit and the crossing.
  const pad=props.local(55,-222,-.261);
  pad.slab(0,.004,0,73,.007,20,0xb6ada5);
  for(let i=-9;i<=9;i++)pad.slab(i*4,.012,0,.102,.006,20,stone);
  for(let i=-2;i<=2;i++)pad.slab(0,.012,i*4,73,.006,.102,stone);
  pad.slab(0,.022,-9.91,73,.034,.22,cream);
  pad.slab(-15.5,.022,0,.347,.019,19.76,0xf3bc32);
  pad.slab(0,.021,-5.28,73,.015,.347,0xf3bc32);
  for(const d of [-1,1]){
    for(let i=0;i<7;i++){
      const u=-15.2+d*(5.6+i*2.15);
      pad.slab(u,.494,-9.74,.133,.99,.133,iron);
      pad.slab(u,.798,-9.74,.155,.13,.155,cream);
      if(i<6)for(const y of [.4,.97])pad.slab(u+d*1.075,y,-9.74,2.16,.086,.089,iron);
    }
  }
  for(const u of [-33,13,21]){
    pad.slab(u,.34,-7.86,7,.69,2.36,0x867565);
    pad.slab(u,.704,-7.86,7.09,.092,2.47,stone);
    for(let j=-4;j<=4;j++)props.puff(...pad.pos(u+j*.63,.923,-7.86),.857,.52,.877,j%2?0x386c56:0x59864a);
  }
}
function blade(props,f,label,bg,ink){
  const {w,h,yaw}=f;
  const size=Math.min(14,h*.46),u=-w*.5+.64,y=Math.min(h-size/2-1.2,9+size/2);
  f.slab(u,y,1.32,.39,size+.31,2.12,0x1b3446);
  for(const dir of [-1,1]){
    const [x,,z]=f.pos(u+dir*.211,0,1.32);
    props.local(x,z,yaw+dir*Math.PI/2).sign(0,y,0,2.034,size,label,bg,ink);
    f.slab(u,y+dir*(size/2-.36),.55,.305,.16,.95,iron);
  }
}
const blades={
  '紀伊國屋書店':['紀伊國屋書店','#14493e','#fffbe6'],
  '新宿東口献血ルーム':['献血ルーム','#df2b42','#fff7e3'],
  '眼鏡市場':['眼鏡市場','#f9f6e8','#292e36'],
  'ココカラファイン':['くすり','#ef6031','#fffaeb'],
  '星乃珈琲店':['星乃珈琲店','#43241e','#ffebbb'],
  'AOKI':['紳士服','#102a75','#fffbe6'],
  '世界堂':['世界堂','#146450','#ffd33d'],
  '新宿ピカデリー':['映画館','#233545','#fffbe6'],
  '新宿中村屋':['新宿中村屋','#793524','#ffe6bd']
};
function works(props,block){
  const {local}=props;
  for(let i=0;i<block[1].length/2;i++){
    const {x,z,w,yaw}=face(block,i),f=local(x,z,yaw);
    f.slab(0,1.41,0,w,2.82,.23,0xebefdf);
    f.slab(0,2.66,.106,w,.293,.088,0x668883);
    for(let j=1;j<w;j+=1.24)f.slab(j-w/2,1.31,.117,.052,2.62,.032,0xc4c8bb);
    if(i===2&&block[1][0]===59.6)f.sign(0,1.68,.152,7.56,1.15,'新宿通り   Shinjuku-dori →','#156f6b','#fff5da');
  }
  if(block[1][0]!==59.6){
    const lot=local(191,-226,-.49);
    lot.slab(0,.088,0,8.72,.17,33,0x969b96);
    for(let i=0;i<3;i++){
      lot.slab(0,3.99,i*6-4,7.7,7.92,.235,iron);
      for(let j=0;j<5;j++)lot.slab(j*1.6-3.2,3.93,i*6-3.86,1.4,7.4,.15,0xd1dad6);
    }
    return;
  }
  const yard=local(71,-278,-.25);
  for(const s of [-1,1]){
    yard.slab(s*4.1,7.3,0,.66,14.6,.66,iron);
    yard.slab(s*4.1,14.11,0,1.47,.95,1.37,0xe89140);
  }
  for(let i=0;i<6;i++)yard.slab(0,1.15+i*2.18,0,9,.23,.38,iron);
}
export function drawDori(scene,props,map,world){
  plaza(props);
  for(const {block,edges,style,title,tenant} of map.dori){
    if(style==='site'){works(props,block);continue;}
    if(style==='screen'){screen(props);continue;}
    if(title==='BLUE ELEPHANT')continue;
    for(const i of edges){
      const p=face(block,i),f={...p,...props.local(p.x,p.z,p.yaw)};
      if(style==='stalls')stalls(props,f,i===1);
      else if(style==='scaffold')scaffolding(f);
      else if(style==='deco')deco(props,f,p.w,p.h,i);
      else shop(props,f,style,title,tenant,i===edges[0]);
      if(i===edges[0]&&blades[title])blade(props,f,...blades[title]);
    }
  }
  const line=0xfffbea;
  for(const [x,z,yaw] of [[38.7,-248,-.262],[100,-231.6,-.29],[154,-207.4,-.488],[275,-140.2,-.5],[311,-120,-.51]]){
    const f=props.local(x,z,yaw);
    for(let i=-9;i<=9;i++)f.slab(0,.044,i*1.075,5.73,.014,.58,line);
    for(const s of [-1,1]){
      f.slab(-s*4.86,.04,s*5.08,.44,.016,9.24,line);
      const [u,,v]=f.pos(3.72*s,0,s*11.5);
      if(world.ground(u,v,.36))continue;
      const lamp=props.local(u,v,yaw+s*Math.PI/2);
      lamp.slab(0,3.01,0,.18,6.02,.18,iron);
      lamp.slab(0,5.68,0,2.43,.87,.4,ink);
      for(let j=-1;j<=1;j++)props.puff(...lamp.pos(.75*j,5.68,.225),.264,.264,.116,[0x58ebaa,0x7c7947,0x873038][j+1],yaw+s*Math.PI/2);
    }
  }
  const strip=props.local(138.5,-215.3,-.495);
  for(let k=0;k<12;k++)for(const side of [-1,1]){
    const [x,,z]=strip.pos(6+k*20,0,side*12.52);
    if(world.ground(x,z,.32))continue;
    const f=props.local(x,z,-.495);
    f.slab(0,3.51,0,.184,7.02,.184,iron);
    f.slab(0,.56,0,.393,1.12,.39,iron);
    f.slab(0,6.26,0,2.92,.145,.209,iron);
    for(const s of [-1,1]){
      f.slab(s*1.28,6.72,0,.517,.91,.491,cream);
      f.slab(s*1.28,7.24,0,.672,.157,.613,iron);
    }
    f.slab(.49,4.76,0,.832,2.114,.084,k%2?0x9f3236:0x13615e);
    props.puff(...f.pos(.49,4.86,0),.27,.27,.089,brass,-.495);
  }
}
