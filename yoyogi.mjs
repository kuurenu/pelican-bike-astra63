// East Deck and the west sides of the two station buildings. Local +Z
// points out of the storefront. Angles follow the long PLATEAU edges.
const a=.167,pi=Math.PI;
const mall=[128.05,300.25,a-pi/2];
const south=[167.35,473.5,a-pi/2];
const station=[131.8,798.35,-.899];
const east=[207,763,1.776];
const deck=[8,329,a],H=11.5,W=8;
const paper=0xfff9eb,sand=0xcbb69e,gray=0x516974,glass=0x27526c,ink=0x183544;
function pt([x,z,b],u,v) {
  return [x+Math.cos(b)*u+Math.sin(b)*v,z-Math.sin(b)*u+Math.cos(b)*v];
}
function ring(f,u,v,w,d) {
  return [[-1,-1],[-1,1],[1,1],[1,-1]].flatMap(([x,z])=>pt(f,u+x*w/2,v+z*d/2));
}
const legs=[[deck,46,0,H],[[...pt(deck,46,0),a],73,H,H],[[...pt(deck,115,4),a-pi/2],46,H,0]];
export function prepareYoyogi(map){
  if(map.yoyogi)return map;
  const handmade=map.handmade??=new Set();
  const claim=(x,z)=>{
    const b=map.buildings.find(([,r])=>r[0]===x&&r[1]===z);
    if(b)handmade.add(b);
    return b;
  };
  function add(h,r){
    const b=[h,r,'yoyogiCustom'];
    map.buildings.push(b);handmade.add(b);
  }
  claim(146,394.1)[0]=59.5;
  add(68.6,ring(mall,0,-24,169,23));
  for(const k of [[186.8,456.6],[146.4,777.8],[135.7,780.6],[-13.3,351.1],[11.2,465.5],[154.8,858.3],[96.6,816.8]])claim(...k);
  add(5.28,ring(east,0,0,12.3,5.7));
  for(const [w,h] of [[9.6,5.88],[6,6.25]])add(h,ring(east,0,0,w,5.7));
  for(const k of [[121.2,676.6],[66.6,692.1]])claim(...k);
  map.layers??=[];
  map.layers.push({kind:'stationEaves',ring:ring(station,0,2.06,21,4.2),y:8.46,depth:4.29});
  for(const [f,len,base,top] of legs){
    const grade=(top-base)/len;
    map.layers.push({kind:'eastDeck',ring:ring(f,len/2,0,len,W),y:base,depth:.74,
      slopeX:grade*Math.cos(f[2]),slopeZ:-grade*Math.sin(f[2])});
  }
  map.yoyogi=true;
  return map;
}

export function drawYoyogi(scene,props){
  eastDeck(props);
  timesSquare(props);
  yoyogiStation(props);
  terrace(props);
}

function eastDeck(props){
  for(const [i,[f,len,base,top]] of legs.entries()){
    const t=props.local(...f),theta=Math.atan2(top-base,len),sloped=len/Math.cos(theta);
    const beam=(u,y,v,w,h,d,c)=>props.block(...t.pos(u,base+(top-base)*u/len+y,v),w,h,d,c,f[2],theta);
    beam(len/2,-.37,0,sloped,.73,W,0xd3b69a);
    for(const v of [-3.89,3.89]){
      const span=i===1&&v>0?len-8:len;
      beam(span/2,-.38,v,span/Math.cos(theta),.88,.27,gray);
      for(let j=.42;j<span;j+=3.15)beam(j,.547,v,.13,1.21,.14,gray);
      for(const h of [.27,.54,.81,1.1])beam(span/2,h,v,span/Math.cos(theta),.094,.094,h>1?paper:gray);
    }
    for(let j=2;j<len;j+=2)beam(j,.004,0,.061,.019,7.62,0xae9f92);
    for(const v of [-1,1])beam(len/2,.009,v*3.47,sloped,.022,.19,paper);
    if(i===1)for(const u of [8,65]){
      t.slab(u,5.48,0,1.25,10.86,4.46,0xa6a9a7);
      t.slab(u,10.2,0,1.25,1,7,gray);
    }
  }
  const end=props.local(...pt(deck,119,0),a-pi/2);
  end.slab(0,H+.65,0,8,1.29,.15,gray);
  end.sign(0,H+1,.1,7.5,1.2,'南館   ニトリ    →','#174950');
  const t=props.local(...pt(deck,2,0),a-pi/2);
  t.slab(4.98,1.58,0,.19,3.16,.19,gray);
  t.sign(4.98,3.2,.11,5.55,1.18,'イーストデッキ   ↑   高島屋','#2c4756');
}

function lobby(t,u,v,w,n){
  t.slab(u,2.42,v,w,4.84,.32,ink);
  for(let i=0;i<n;i++){
    const x=u+w*((i+.5)/n-.5);
    t.slab(x,2.4,v+.19,w/n-.12,4.75,.095,i%3===1?0x4b8594:glass);
    t.slab(x,1.36,v+.27,w/n-.12,.12,.08,0x89cbca);
    if(i%2)t.slab(x-w/n*.4,1.66,v+.33,.097,1.42,.08,paper);
  }
  t.slab(u,3.34,v+.34,w,.088,.1,paper);
}
function timesSquare(props){
  const f=props.local(...mall);
  // The 191 m front consists of two pale lattices, separated by a glazed
  // atrium with dark recessed strips on either side.
  for(const k of [-1,1]){
    const m=k*62;
    f.slab(m,29.73,.22,66,59.46,.63,0xe7dfcd);
    f.slab(m,29.75,.61,65.78,58,.25,0xf7f5e9);
    for(let j=0;j<12;j++){
      f.slab(m,6.2+j*4.27,.869,66,.95,.44,0xb7a58c);
      f.slab(m,7.45+j*4.27,.835,66,.15,.39,0xb6b6b5);
    }
    f.slab(m,55.79,.838,66,3.71,.24,glass);
    for(let j=-7;j<=7;j++){
      f.slab(m+j*4.64,31.55,1.18,1.07,55.95,.68,sand);
      f.slab(m+j*4.64+.39,31.55,1.54,.24,55.95,.12,0xfaf7e5);
      f.slab(m+j*4.64+2.24,29.72,.939,.15,47,.16,0xc6bda8);
    }
    f.slab(m,59.12,1,67,1.06,1.45,paper);
    lobby(f,m,.41,65,23);
    for(let j=-2;j<=2;j++)f.slab(m+j*11.95,4.119,1.76,10.8,.95,2.18,0xb43543);
    f.slab(k*25.45,29.75,.3,7.29,59.4,.79,ink);
    for(let j=0;j<37;j++)f.slab(k*25.45,1+j*1.56,.81,7.31,.14,.34,gray);
  }
  f.slab(0,29.75,.48,43.94,59.5,1.48,0x507888);
  for(let j=-16;j<=16;j++)f.slab(1.348*j,31,1.31,.11,56,.31,j%4?0x91acae:paper);
  for(let j=1;j<34;j++)f.slab(0,j*1.73,1.44,44,j%3?.13:.42,.25,0xb6ced0);
  lobby(f,0,1.37,43.8,16);
  f.slab(0,4.94,2.74,45,.54,4.75,gray);
  f.slab(0,5.28,4.17,43,.24,1.87,paper);
  f.sign(-73,38.38,1.78,34.5,5.31,'Takashimaya','#fff5e5','#be1e42');
  for(const [x,top,bot] of [[-52.9,'ユニ','クロ'],[-47.09,'UNI','QLO']]){
    f.sign(x,39.74,1.78,5.44,2.72,top,'#d52330');
    f.sign(x,37.02,1.78,5.44,2.72,bot,'#d52330');
  }
  f.sign(-36.9,38.38,1.78,11.3,4.58,'nojima','#f4f5fa','#2848ab');
  f.sign(0,41.16,1.74,28,5,'TIMES SQUARE','#42637a');
  f.sign(0,6.44,1.74,22,1.96,'新宿髙島屋   正面入口','#972c3b');
  f.sign(66,38.38,1.78,19.4,5.01,'HANDS','#f3fff1','#16633e');
  const upper=props.local(...pt(mall,0,-12.5),mall[2]);
  upper.slab(0,64.05,-11.5,169,9.1,23,0x80a9b4);
  for(const k of [1,-1]){
    for(let j=-40;j<=40;j++)upper.slab(j*2.1,64.05,k===1?.09:-23.09,.18,9.12,.21,0xe0edec);
    for(let j=0;j<4;j++)upper.slab(0,59.76+2.9*j,k===1?.15:-23.15,169,.28,.22,gray);
  }
  const n=props.local(...south);
  n.slab(0,23.4,.31,53.7,46.76,.86,0xe4d9c6);
  for(let j=1;j<8;j++)n.slab(0,2.46+5.46*j,.82,53.7,2.4,.39,glass);
  for(let j=-5;j<=5;j++)n.slab(j*5.2,23.4,1,.84,46.76,.49,sand);
  lobby(n,0,1,53.7,18);
  n.sign(-9,18.85,1.38,22.4,8.8,'ニトリ','#00887d');
  n.sign(0,8,1.38,39.45,3.1,'紀伊國屋サザンシアター TAKASHIMAYA','#194171');
}
function yoyogiStation(props){
  const f=props.local(...station);
  f.slab(0,6.315,2.06,21,4.29,4.2,paper);
  f.slab(0,4.18,2.06,21,.129,4.31,gray);
  for(let j=-20;j<=20;j++)f.slab(j*.507,6.37,4.193,.09,4.13,.091,0xdddccd);
  for(let j=-3;j<=3;j++)f.slab(j*3.04,4.086,2.43,1.66,.039,.19,0xffec94);
  for(const j of [-9.95,-5.19,5.19,9.95]){
    f.slab(j,2.1,3.66,.45,4.2,.41,paper);
    f.slab(j,.65,3.66,.51,1.3,.47,gray);
  }
  f.slab(0,1.99,.18,20.6,3.98,.39,ink);
  for(let j=-3;j<=3;j++){
    f.slab(j*1.33,.53,1.52,.36,1.06,1.95,0x9faeb1);
    f.slab(j*1.33,1.05,1.52,.39,.19,2,0x3c5c5e);
    f.slab(j*1.33,.76,2.51,.29,.23,.044,0x71e55e);
  }
  f.sign(2.6,6.85,4.295,1.85,1.42,'JR','#fffdf3','#249340');
  f.sign(6.23,6.87,4.295,5.14,1.42,'代々木駅','#fffdf3','#283238');
  f.sign(6.23,5.68,4.295,5.14,.79,'Yoyogi Station','#fffdf3','#283238');
  f.sign(0,3.38,1.85,7,.88,'西口   West Exit','#182e39');
  f.sign(-7.3,3.36,1.97,5,.79,'E26 大江戸線  ↓','#952251');
  f.sign(7.37,3.34,1.31,4.13,.91,'きっぷ　Tickets','#19794c');
  for(const j of [6.2,7.62,9.04]){
    f.slab(j,1.14,.87,1.31,2.27,.82,gray);
    f.slab(j,1.52,1.29,1.04,.75,.044,0xb8c9c6);
    f.slab(j,1,1.29,.69,.14,.055,ink);
    f.slab(j,2.18,1.29,1.31,.26,.066,0x60b546);
  }
  // A much smaller curved platform-side doorway on the east, and a
  // recessed northern entrance across from the shops on the west road.
  const arch=props.local(...east);
  arch.slab(0,2.61,0,12.3,5.22,5.7,0xc9c6bd);
  for(let k=-7;k<=7;k++){
    const theta=k*.049;
    props.block(...arch.pos(16.8*Math.sin(theta),6.42-16.8*(1-Math.cos(theta)),.41),.853,.23,6.77,0x708788,east[2],-theta);
    arch.slab(16.8*Math.sin(theta),5.11,0,.82,2.5-33.6*(1-Math.cos(theta)),5.71,paper);
  }
  arch.slab(0,1.9,2.88,10.85,3.78,.13,ink);
  for(let j=-2;j<=2;j++)arch.slab(1.59*j,.48,3.03,.43,.95,1.29,gray);
  arch.sign(0,4.69,2.96,10.07,1.27,'JR  代々木駅   東口','#fcfaf3','#277649');
  const north=props.local(102.9,698.4,-1.38);
  north.slab(0,2.17,.21,16.7,4.34,.59,ink);
  north.slab(0,4.35,1.15,17.26,.41,2.55,gray);
  north.sign(0,4.44,2.45,15.56,1.33,'JR  代々木駅   北口','#fcfaf3','#277649');
  for(let j=-4;j<=4;j++)north.slab(1.58*j,.49,.76,.41,.99,1.14,gray);
  const burger=props.local(80.15,700.6,1.743);
  lobby(burger,0,.39,13.1,6);
  burger.sign(0,5.92,.68,13.19,2.47,'マクドナルド','#b32924','#fff2b4');
  const corner=props.local(119.5,781.3,-1.06);
  lobby(corner,0,.17,16.51,8);
  for(const [y,title,bg] of [[5.26,'とんかつ 代々木庵','#964730'],[8.22,'肉たらし','#394256'],[11.09,'喰しん坊 つちや','#ad753c']]){
    corner.sign(0,y,.96,14.9,2.13,title,bg);
    corner.slab(0,y-1.15,1.22,15.45,.19,1.31,paper);
  }
  corner.sign(6,15.67,1,2.09,7.2,'代々木庵','#fff1d3','#9b392f','tall');
  const drug=props.local(161.25,842.55,2.32);
  drug.sign(0,4.65,.51,11.93,1.87,'ココカラファイン','#1765ae');
  const bank=props.local(100.4,801.05,1.814);
  bank.sign(0,4.72,.61,13.85,2.04,'ファミリーマート','#147f63');
  bank.sign(0,8.07,.61,13.85,1.8,'三菱ＵＦＪ銀行','#be2b2b');
  for(const [x,z,b,len,width] of [[118,818,-.85,19,4.3],[111,815,.184,12,4.52],[108,789,.184,11,3.98],[115,831,.19,11,4],[98,829,-1.239,9,4.08]]){
    const t=props.local(x,z,b);
    for(let i=.4;i<len;i+=1.22)t.slab(i-len/2,.046,0,.57,.031,width,paper);
  }
  for(const [x,z,b] of [[131,811,-.79],[104,836,2.2],[122,831,3.05]]){
    const t=props.local(x,z,b);
    t.slab(0,2.96,0,.15,5.92,.15,gray);
    t.slab(1.73,5.69,0,3.53,.135,.141,gray);
    t.slab(3,5.27,0,1.5,.56,.28,ink);
    for(let k=0;k<3;k++)props.puff(...t.pos(2.54+.46*k,5.27,.17),.18,.18,.09,k===0?0x2bdec3:gray);
    t.sign(1.43,4.87,.17,2.35,.72,'代々木駅前','#215e95');
  }
}
function terrace(props){
  const jr=props.local(-16.55,334,1.758);
  lobby(jr,0,.27,34.6,15);
  jr.slab(0,5.3,1,34.7,.55,4,0x668386);
  jr.sign(0,7.24,.61,20,2.1,'JR 東日本   本社','#fffced','#277649');
  const hotel=props.local(10.5,421.15,1.792);
  lobby(hotel,0,.35,69,29);
  hotel.slab(0,5.27,1,69,.33,4.6,paper);
  hotel.sign(0,7.15,.71,25,2.61,'SHAKE SHACK','#223b33');
  hotel.sign(23,7.14,.71,18,2.35,'小田急サザンタワー','#174765');
  const p=props.local(1.2,335,.237);
  p.slab(0,.028,0,21,.041,145,0xccbba5);
  for(let i=-14;i<=14;i++)p.slab(0,.061,i*5,21,.022,.25,paper);
  for(const v of [-9.4,9.4])for(let j=-6;j<=6;j++){
    if(Math.abs(j)<3)continue;
    p.slab(v,.39,j*10,1.25,.81,6.76,0xad9272);
    for(let k=-1;k<=1;k++)props.puff(...p.pos(v,1.36,j*10+2*k),1.17,1.58,1.14,0x568346);
  }
}
