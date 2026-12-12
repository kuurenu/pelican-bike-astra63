// PLATEAU local metres, Y up. A roof outline is sometimes the union of a
// podium and its office tower. Keep those as separate rideable elevations.
import * as T from './vendor/three.module.js';

const pi=Math.PI,blue=0x21465b,ivory=0xebe6d5,metal=0x536977;
const bays=[[-159.7,-155.1],[-159.7,-165],[-161.7,-175.8],[-155,-186.5]];
const coaches=[[-172,-158.9],[-146,-160.8],[-160,-169.6],[-152,-181.2],[-177,-179.4]];
const waterfall=[-988,12,.197];
const point=([x,z,a=0],u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
function box([x,z,w,d,h,a=0]) {
  const q=(s,t)=>point([x,z,a],s*w/2,t*d/2);
  return [h,[...q(-1,-1),...q(-1,1),...q(1,1),...q(1,-1)],'westCustom'];
}
const towers=[
  // x,z, width, depth, eaves, yaw, window, spandrel, bay spacing, storeys.
  [-246,-50,44,63,125.8,.08,0x38647a,0xb8b29e,4,23],
  [-597,-190,58.8,44.9,207.1,.199,0x16374b,0x283f51,4,54],
  [-456.7,-168,64,43,193.8,.139,0x344957,0xb77759,3.14,54],
  [-550,5,30,82,169,.198,0x27475c,0xe6e5dd,3.15,47],
  [-539,69,63,27,126,.198,0x365068,0xd6d4c4,3.2,35],
  [-1209,840,54,60,228,.65,0x315274,0xedf3ec,3,52],
  [-902,488,38.7,38.7,170,.196,0x34475c,0x8096af,9.67,39],
  [-882,523,38.7,38.7,194,.196,0x34475c,0x8096af,9.67,45],
  [-862,558,38.7,38.7,218,.196,0x34475c,0x8096af,9.67,51]
];
const terrace=[-715,-135,89,138,23,.199];
const triangle=[-754,-142,-699,-165,-690,-103];
const islets=[[-188,-205,8.5],[-138,-200,4.6]];
const concourse=[-122,-155,67,4.8,5.96,-1.765];
const staging=[-99.8,-149,-1.769];
const hallFrame=[-795,77,.188-pi/2];
const promenade=[...point(hallFrame,0,34.5),110,37,6.9,hallFrame[2]];
const colonnade=[-52,-42,-28,-15,15,28,42,52];
const hallApproach=[[-80,0,6.9],[55,6.9,0]];
const hatsudai=[-1269,958,14,5.1,4.8,.65];
export function prepareWest(map) {
  if(map.west)return map;
  const list=map.buildings;
  const handmade=map.handmade??=new Set();
  const byFirst=new Map(list.map(b=>[b[1][0]+','+b[1][1],b]));
  const claim=b=>{if(b)handmade.add(b);return b;};
  const find=(x,z)=>claim(byFirst.get(x+','+z));
  const named=name=>claim(list.find(b=>b[2]===name));
  const add=b=>list.push(claim(b));
  const remove=new Set();
  map.layers??=[];
  const shelter=(q,depth)=>{
    const [y,ring]=box(q);
    map.layers.push({kind:'westShelter',ring,y,depth});
  };
  for(const n of ['新宿住友ビル','新宿三井ビル','新宿センタービル','新宿パークタワー'])remove.add(named(n));
  for(const [x,z] of [[-186.7,-154],[-187.6,-164],[-188.4,-173],[-189.1,-183.1]])remove.add(find(x,z));
  named('京王プラザホテル')[0]=17;
  find(-83.1,49.5)[0]=9.3;
  find(-1207.3,895.5)[0]=27;
  find(-97.6,26.8);
  find(-187.1,-284.1);
  find(-230.3,15.9);
  find(-207.4,18.1);
  find(-357.3,11.5);
  find(-360.1,-247.2);
  find(-440.2,-57.4);
  find(-457.6,-280.7);
  find(-1320.4,940.1);
  find(-1322.4,742.8);
  remove.add(find(-156.8,-58.7));
  remove.add(find(-208.8,28.7));
  remove.add(find(-207.5,14.4));
  shelter([-154.6,-43.8,2.56,30,4.5,.109],.32);
  named('新宿エルタワー');
  named('損保ジャパン本社ビル');
  named('新宿アイランドタワー');
  const shop=find(-947.8,-129.8);
  remove.add(shop);
  for(const [x,z] of bays)shelter([x,z,54,2.65,4.65,.073],.44);
  for(const [x,z] of coaches)add(box([x,z,10.6,2.5,3.23,.073]));
  for(const [x,z,r] of islets)add(box([x,z,r*1.54,r*1.54,4]));
  for(const t of towers)add(box(t));
  for(const [x,z,,,h,a] of towers.slice(-3)) {
    for(let k=1;k<=4;k++)add(box([x,z,39-k*7,39-k*7,h+k*4,a]));
  }
  add(box(terrace));
  add([207,triangle,'westCustom']);
  add(box([-988,12,4,38,5.6,.197]));
  add(box([-935,-101,13,60,9.25,.197]));
  add(box(concourse));
  add(box([...point(staging,0,-9),101.5,19,12.35,staging[2]]));
  named('東京都庁第一本庁舎');
  find(-817.7,76.3);
  shelter(promenade,.9);
  for(const x of colonnade)add(box([...point(hallFrame,x,48),1.37,7.68,6,hallFrame[2]]));
  for(const [u,y,h] of hallApproach){
    const [,,a]=hallFrame;
    const [,ring]=box([...point(hallFrame,u+12.5,49),25,8,6.9,a]);
    map.layers.push({kind:'hallApproach',ring,y,depth:.32,
      slopeX:(h-y)*Math.cos(a)/25,slopeZ:-(h-y)*Math.sin(a)/25});
  }
  add(box(hatsudai));
  map.buildings=list.filter(b=>!remove.has(b));
  map.west=true;
  return map;
}

export function drawWest(scene,props,map) {
  westForecourt(props);
  highRises(scene,props);
  metropolitanHall(props);
  centralPark(props);
  opera(props);
}

// Wall panels sit just ahead of the surveyed edge, so the roof and the
// surrounding setbacks stay put. +Z points out of each shop.
function streetGlass({slab},width,count,tint=0x366277) {
  const w=width/count;
  slab(0,2.65,.18,width,5.3,.38,blue);
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*w;
    slab(x,2.49,.422,w-.12,4.84,.09,i%4?tint:0x264858);
    slab(x,3.87,.512,w-.12,.12,.095,ivory);
    slab(x,1.33,.503,w-.12,.092,.08,0x87c7ce);
    slab(x-w*.5,2.59,.46,.142,5.16,.16,ivory);
    if(i%3===1) {
      slab(x,1.95,.52,.11,3.86,.08,metal);
      for(const k of [-1,1])slab(x+.23*k,1.57,.59,.071,.86,.075,0xf4d38c);
    }
  }
  slab(0,5.06,1.68,width+.4,.35,3.8,metal);
  slab(0,4.86,3.04,width,.06,.25,0xffe89b);
}
function westForecourt(props) {
  // West and angled northern elevations of Keio's long shopfront.
  for(const [x,z,a,w,count] of [[-139.2,40.3,-1.458,193,51],[-128.05,-74.0,-2.697,39.7,11]]){
    const f=props.local(x,z,a),{slab,sign}=f;
    slab(0,21,.29,w,31.45,.79,0x5c7681);
    for(let i=0;i<6;i++){
      slab(0,11.26+4.29*i,.786,w,.99,.51,ivory);
      slab(0,14.91+4.29*i,.698,w,.184,.22,0x405560);
    }
    for(let j=0;j<=count;j++){
      const u=w*(j/count-.5);
      slab(u,22.26,.771,.245,26.3,.22,0xc0c2b3);
      if(w>50)for(let k=0;k<3;k++)slab(u+(k-1)*1.1,21.4,.94,.29,26.5,.22,0xd4d0c1);
    }
    slab(0,35.99,.71,w,1.3,.72,ivory);
    streetGlass(f,w,count*2);
    const n=w>50?17:5;
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5);
      slab(u,7.61,.94,w/n-.38,4.72,.68,0x184889);
      if(j%4===1)sign(u,7.64,1.306,6.9,1.96,'Keio','#164989');
      else slab(u,7.4,1.293,1.1,.24,.065,0xcab993);
      slab(u,4.86,3.58,w/n-.09,.69,.23,0x1b4776);
    }
    if(w>50){
      for(const u of [-84,-21,36,81]){
        slab(u,3.12,3.05,.42,6.24,.53,ivory);
        slab(u,.45,3.05,.59,.9,.69,metal);
      }
      sign(-59,4.76,3.716,14,1.27,'京王百貨店　新宿店','#194276');
      sign(-81,4.76,3.716,15.4,1.44,'京王線　新宿駅　西口  ↓','#1d4282');
      slab(-74,41,-3.6,29,8.9,8.7,ivory);
      sign(-74,41,.78,27.8,7.86,'Keio   京王百貨店','#fff5e8','#165394');
      for(let i=0;i<37;i++)props.puff(...f.pos(i*5-91,37.75,-2),2.59,1.41,1.75,i%2?0x708a45:0x407849);
    } else {
      for(const u of [-12,14]){
        slab(u,21.8,1.14,2.15,21.5,.59,0x006897);
        sign(u,21.82,1.448,2.04,20.65,u<0?'京王百貨店':'新宿店','#006897','#fffdeb','tall');
      }
    }
  }
  const shelter=props.local(-154.6,-43.8,.109);
  shelter.slab(0,4.34,0,2.56,.32,30,ivory);
  for(const k of [-13,-6,2,12]){
    shelter.slab(.64,2.11,k,.146,4.22,.146,metal);
    shelter.slab(.64,4.08,k,1.97,.18,.16,blue);
  }
  // Separate the station's service lane from the bus loop and its walkways.
  const curb=props.local(-185,-56,.102);
  curb.slab(0,.035,0,24,.061,77,0xc7c4b8);
  curb.slab(0,.072,0,.47,.02,76,0xe0ad38);
  for(let j=-9;j<=9;j++)curb.slab(0,.071,j*4,24,.01,.039,0x989382);
  for(const side of [-1,1]){
    curb.slab(11.94*side,.086,0,.34,.13,77,0x9ba6a8);
    for(let j=-8;j<=8;j++) {
      if(Math.abs(j)<3)continue;
      curb.slab(11.61*side,.5,j*4,.167,1,.17,metal);
      curb.slab(11.61*side,.95,j*4,.19,.098,.19,0xffd957);
    }
    for(const j of [-28,-12,16,30]) {
      curb.slab(side*9.7,.4,j,3.2,.81,6.9,ivory);
      for(const t of [-2,0,2])props.puff(...curb.pos(side*9.7,1.2,j+t),1.6,.84,1.6,0x478355);
    }
  }
  const busLane=props.local(-158,-174,.073);
  busLane.slab(0,.023,0,72,.041,46,0x525f68);
  for(let i=-18;i<=18;i+=10){
    busLane.slab(-28,.054,i,.26,.025,5.8,ivory);
    busLane.slab(28,.054,i,.28,.025,5.8,ivory);
  }
  for(let j=-15;j<=15;j++)busLane.slab(-48,.036,1.168*j,5.8,.018,.62,0xf8f3df);
  const terminal=props.local(concourse[0],concourse[1],concourse[5]);
  terminal.slab(0,2.98,0,67,5.96,4.8,blue);
  streetGlass(terminal,67,27);
  terminal.slab(0,5.31,2.62,69,1.35,3.1,ivory);
  terminal.sign(3,5.29,4.19,23,1.32,'JR   新宿駅   西口    West Exit','#fffbed','#087146');
  terminal.sign(-18,5.29,4.19,12,1.32,'小田急線   ↓','#205484');
  for(const j of [-26,-13,0,13,26])terminal.slab(j,2.39,3.84,.26,4.78,.34,metal);
  // The old Odakyu hulk has been dismantled. A low working deck, hoarding,
  // blue sheeting and two luffing cranes mark the changing station site.
  const work=props.local(...staging);
  for(let j=-14;j<=14;j++){
    const u=j*3.5;
    work.slab(u,5,.41,3.47,10,.91,0xe4e2d7);
    work.slab(u,5.05,.91,3.49,.45,.11,0x349cca);
    work.slab(u,11,-9,3.48,2.7,19,j%3?0x3579b1:0x4798c9);
  }
  work.sign(2,6.7,1.05,30,2.7,'新宿駅西口地区開発計画','#12527b');
  work.sign(4,3,1.04,24,2.1,'← 小田急線    JR線　新宿駅西口','#fff9e6','#10495e');
  for(const [x,z,a,h] of [[-88,-106,.48,57],[-77,-175,-.9,43]]){
    const {slab,pos}=props.local(x,z,a);
    for(let i=0;i<10;i++)slab(0,10+(i+.5)*(h-10)/10,0,1.94,(h-10)/10,1.94,i%2?0xe45332:ivory);
    slab(-3,h,0,12.8,2.1,3.4,0xca5634);
    slab(-8,h+1.1,0,3.9,3.44,4.21,0x74716b);
    for(let i=0;i<11;i++)props.block(...pos(1.79+i*3.58,h+1.13+i*2.24,0),4.25,1.42,1.49,i%2?ivory:0xe15c34,a,.56);
    slab(38.85,h+12.4,0,.12,23.2,.12,metal);
    slab(38.85,h+.8,0,.91,.97,.88,0xf1b635);
  }
  for(const [i,[x,z]] of bays.entries()){
    const {slab,sign}=props.local(x,z,.073);
    slab(0,4.43,0,54,.44,2.65,0x759399);
    slab(0,4.52,1.32,54,.26,.124,ivory);
    slab(0,.058,0,54,.116,2.95,0xc0c1b3);
    slab(0,.121,.99,53,.03,.38,0xf8b841);
    for(let j=-25;j<=25;j+=10){
      slab(j,2.17,-.87,.18,4.34,.18,metal);
      slab(j,4.09,0,.14,.19,2.4,metal);
      slab(j,4.671,0,.052,.061,2.55,0x414c56);
    }
    sign(-21,3.64,.97,8.23,.97,['京王バス','関東バス','都営バス','小田急バス'][i],'#1c5162');
  }
  for(const [i,[x,z]] of coaches.entries()){
    const f=props.local(x,z,.073),{slab}=f;
    slab(0,1.76,0,10.6,2.87,2.5,0xe9e8d9);
    slab(0,2.18,0,10.62,1.36,2.53,blue);
    slab(0,1.14,0,10.63,.48,2.54,[0x2e72aa,0xe5452f,0x399867,0xee8622,0x2374b8][i]);
    slab(0,3.23,0,4.92,.34,1.74,0xf6f6eb);
    for(let j=-4;j<=4;j+=1.33)slab(j,2.18,0,.13,1.38,2.57,0x0d3545);
    for(const side of [-1,1])for(const d of [-1,1]){
      props.puff(...f.pos(3.39*d,.46,side*1.2),.53,.539,.193,0x243a47);
      slab(d*5.326,.78,side*.86,.081,.22,.4,0xffcd63);
    }
  }
  // The circular vents at the north end of the former rotary.
  for(const [x,z,r] of islets)for(let i=0;i<32;i++){
    const a=i*pi/16,f=props.local(x+Math.sin(a)*r,z+Math.cos(a)*r,a);
    f.slab(0,2,0,r*.204,4,.64,r>5?0x958979:0x487147);
    f.slab(0,4.05,0,r*.21,.24,.96,ivory);
    f.slab(0,.84,-r*.52,r*.24,.15,r,0x193648);
  }
  const halc=props.local(-159.6,-234.79,-.187);
  halc.slab(0,18,.3,61,30,.79,0xb6b5a9);
  for(let j=-15;j<=15;j++){
    halc.slab(j*1.95,23,.72,1.234,16,.14,blue);
    halc.slab(j*1.95,23,.89,.042,16,.25,ivory);
  }
  streetGlass(halc,61,20);
  halc.slab(0,8,.91,61,4.9,.29,0x1d3987);
  halc.sign(-6,8,1.07,29,3.44,'小田急百貨店','#1d3987');
  halc.sign(17,8,1.07,13,3.5,'HALC','#1d3987');
  halc.sign(10,15,.973,33,5.42,'ビックカメラ','#bf2b34');
  halc.sign(-24,22,1.03,4.62,20.56,'西口ハルク','#173369','#ffffff','tall');
  for(const [x,z,a,w,title,sub] of [[-224.9,41,1.649,46,'ヨドバシカメラ','新宿西口本店'],[-179.65,36.4,1.693,38.7,'ヨドバシカメラ','携帯スマートフォン館'],[-330.4,10,.057,53,'新宿郵便局','SHINJUKU POST OFFICE']]){
    const f=props.local(x,z,a),post=w===53;
    streetGlass(f,w,Math.floor(w/2.4));
    f.slab(0,10,.51,w,9.6,.72,post?0xede5d5:0x2b3645);
    f.sign(0,11.92,.9,w*.89,4.68,title,post?'#fff0db':'#232f3d',post?'#d13931':'#ffe9da');
    f.sign(0,7.17,.898,w*.92,3.48,sub,'#bb3428');
    if(!post){
      f.slab(-w*.42,18.6,.65,3.42,14,2.63,0x161e2f);
      f.sign(-w*.42,18.6,2,3.27,13.9,'ヨドバシ','#db3626','#ffffff','tall');
      for(let j=-8;j<=8;j++)props.puff(...f.pos(j*w/18,14.6,.98),.145,.14,.12,0xffdf77);
    }
  }
}

function highRises(scene,props){
  for(const [i,[x,z,w,d,h,a,glass,skin,step,floors]] of towers.entries()){
    const {slab,pos}=props.local(x,z,a);
    slab(0,h/2,0,w,h,d,glass);
    const thick=i===1?.34:i===0?.47:1.11;
    for(let j=1;j<=floors;j++){
      const y=j*(h-1)/floors;
      slab(0,y,0,w+.21,thick,d+.24,skin);
      if(i===2&&j%13===0)slab(0,y,0,w+.4,2.91,d+.4,skin);
    }
    for(const side of [-1,1]){
      const count=Math.round(w/step),n=Math.round(d/step);
      for(let j=0;j<=count;j++)
        slab(w*(j/count-.5),h*.505,side*d*.5,j===0||j===count?1.09:i===0?.203:.44,h*.981,.61,skin);
      for(let j=0;j<=n;j++)
        slab(side*w*.5,h*.503,d*(j/n-.5),.54,h*.989,i===2?.67:.45,skin);
      if(i===1) {
        for(let k=0;k<6;k++)for(const dir of [-1,1]){
          props.block(...pos(side*(w/2+.34),h*(k+.5)/6,0),
            Math.hypot(d,h/6),1.14,.8,0x243241,a+pi/2,dir*Math.atan(h/6/d));
        }
      }
      if(i===5){
        slab(side*(w/2-2),h/2+2,0,4.1,h+4,d+.34,skin);
        slab(0,h,side*(d/2-.4),w-5,12,1.72,skin);
        for(let j=-7;j<=7;j++)slab(j*2.68,h-5,side*(d/2+.58),1.34,9.2,.88,glass);
      }
      if(i>=6) {
        slab(side*15,h/2,0,9,h,26,0x657891);
        slab(0,h/2,side*15,26,h,9,0x657891);
        for(const t of [-1,1]){
          slab(side*19.49,h/2,t*9.15,.68,h,1.77,0xbec6cb);
          slab(t*9.15,h/2,side*19.49,1.77,h,.68,0xbec6cb);
        }
      }
    }
    slab(0,h-.36,0,w+.5,.74,d+.5,skin);
    if(i>=6){
      for(let k=0;k<20;k++)slab(0,h+.4+k*.8,0,36-k*1.78,.82,36-k*1.78,k%4?0x54728c:0xb7c7c4);
      if(i===8)slab(0,h+17,0,.74,13,.74,metal);
    } else {
      for(const dir of [-1,1]){
        slab(dir*9,h+1.18,0,14,2.36,10,0x9da5ac);
        for(let j=-2;j<=2;j++)slab(dir*9+j*2.46,h+2.4,0,1.89,.19,8.91,metal);
      }
    }
  }
  const glass=props.local(-715,-135,.199);
  glass.slab(0,11.5,0,89,23,138,0x5c919f);
  for(let j=-17;j<=17;j++){
    glass.slab(j*2.55,23,0,.14,.2,138,0xc4d4d8);
    glass.slab(j*2.55,10.5,0,.18,21,138.24,ivory);
  }
  for(let j=-27;j<=27;j++){
    glass.slab(0,23,j*2.51,89,.23,.13,0xacd1d8);
    glass.slab(0,11,j*2.51,89.27,22,.14,ivory);
  }
  glass.sign(0,10,69.17,25,3.06,'新宿住友ビル　三角広場','#2e5767');
  // Triangular tower with a ribboned atrium at its foot.
  const shape=new T.Shape();
  for(let j=0;j<6;j+=2){
    const x=triangle[j],z=triangle[j+1],u=triangle[(j+2)%6],v=triangle[(j+3)%6];
    shape[j?'lineTo':'moveTo'](x,-z);
    const f=props.local((x+u)*.5,(z+v)*.5,Math.atan2(z-v,u-x));
    const width=Math.hypot(u-x,v-z);
    for(let k=0;k<47;k++)f.slab(0,24+k*3.86,0,width,1.4,.51,0xdddacf);
    for(let k=0;k<25;k++)f.slab((k-12)*width/25,114,.03,width/57,181,.51,ivory);
    f.slab(0,207,0,width,1.14,.78,ivory);
    f.slab(0,210,6,width*.35,6,8,0xe2dfd4);
  }
  const geometry=new T.ExtrudeGeometry(shape,{depth:184,bevelEnabled:false}).rotateX(-pi/2).translate(0,23,0);
  scene.add(new T.Mesh(geometry,new T.MeshLambertMaterial({color:0x617986})));
  for(const [x,z,a,text,w,h] of [
    [-223.5,-53,1.651,'明治安田新宿ビル',26,9],
    [-592,-167,.199,'新宿三井ビルディング',26,9],
    [-453,-146,.139,'新宿センタービル',24,8],
    [-540,1,1.77,'KEIO PLAZA HOTEL',24,10],
    [-845,552,1.767,'新宿パークタワー',23,8],
    [-272,-197,.07,'新宿エルタワー',26,11],
    [-354,-262,1.25,'SOMPO美術館',17,6],
    [-457,-45,.07,'工学院大学',15,9],
    [-448,-302,1.22,'新宿野村ビル',17,10],
    [-646,-318,1.087,'新宿アイランドタワー',21,7],
    [-389,-246,-.345,'損保ジャパン',18,11],
  ]){
    const f=props.local(x,z,a);
    f.slab(0,h,0,w+.43,2.4,1.05,blue);
    f.sign(0,h,.55,w,2.17,text,'#234252');
    f.slab(0,4.71,1.4,w+.5,.39,4.08,ivory);
  }
}

function centralPark(props){
  const f=props.local(...waterfall),a=waterfall[2]+pi/2;
  const stream=props.local(-988,12,a);
  f.slab(0,2.78,0,4,5.61,38,0x6b695d);
  f.slab(9,.066,0,15,.132,38,0x53bcca);
  f.slab(17,.22,0,.93,.44,39.2,0xbda78d);
  f.slab(35,.04,0,35,.08,62,0xe4d4b8);
  for(let j=-24;j<=24;j++) {
    const k=j*.76;
    stream.slab(k,2.74,2.04,.77,5.06,.51,j%5?0x68c6d9:0x47a0b6);
    stream.slab(k,3.82,2.34,.41,2.84,.068,j%2?0xc6f7f6:0x8ad9f2);
    props.puff(...stream.pos(k,.37,2.64),.89,.34+Math.abs(Math.sin(j*.79))*.3,.83,0xe0f6ef);
  }
  for(const side of [-1,1]) {
    f.slab(8,.27,side*19,17,.54,1.27,0xb09176);
    for(let k=0;k<5;k++) {
      f.slab(22+6*k,.38,side*25,4.8,.76,1.04,0x896443);
      f.slab(22+6*k,.42,side*28,5.7,.84,2.73,ivory);
      for(let j=0;j<3;j++)props.puff(...f.pos(20+6*k+2*j,1.49,side*28),1.5,.9,1.5,0x689546);
    }
  }
  const terrace=props.local(-935,-101,.197);
  terrace.slab(0,4.5,0,13,9,60,blue);
  for(const h of [4.3,9])terrace.slab(0,h,0,16,.5,61,0xba8556);
  for(let j=-29;j<=29;j+=2)terrace.slab(0,4.31,j,13.37,8.62,.132,0xab794a);
  const lawn=props.local(-941.61,-99.6,.197-pi/2);
  lawn.sign(0,4.35,1.53,18,1.48,'SHUKNOVA','#584a37');
  lawn.sign(-19,3,1.52,13,1.3,'STARBUCKS','#225544');
  const en=props.local(-921,3,a);
  en.slab(0,1.25,0,11,2.5,.57,0x826b4a);
  en.sign(0,1.25,.3,10.88,2.41,'新宿中央公園','#335741');
  for(let i=0;i<170;i++){
    const x=-1114+((i*811)%176),z=-168+((i*691)%340);
    if((x> -1005&&x< -909&&z> -43&&z<61)||(x> -1046&&x< -937&&z< -46))continue;
    props.tree(x,z,5.1+(i*67%8),i%12===0);
  }
}

function opera(props){
  const station=props.local(hatsudai[0],hatsudai[1],hatsudai[5]);
  station.slab(0,2.4,0,14,4.8,5.1,blue);
  for(let k=-6;k<=6;k++){
    station.slab(k,1.66,2.57,.94,3.16,.062,k%3?0x295b71:0x1f485c);
    station.slab(k-.48,1.66,2.62,.085,3.2,.16,ivory);
  }
  station.slab(0,3.05,2.64,14,.14,.08,0xa62764);
  station.slab(0,2.9,2.64,14,.14,.08,0x3078a4);
  station.slab(0,4.56,1.27,15,.31,7.99,ivory);
  station.slab(0,.04,3.5,32,.08,12.1,0xc3beb0);
  station.slab(0,.09,6.13,32,.031,.42,0xeeb43c);
  station.sign(0,1.86,2.72,9.8,.82,'東京オペラシティ　新国立劇場','#333f5b');
  station.slab(0,4.54,0,13,.41,6.92,ivory);
  station.sign(0,3.66,2.57,11.7,1.18,'KO 02　初台駅　Hatsudai','#fcf9ec','#16577f');
  const lobby=props.local(-1254.95,931.75,.65);
  for(let j=-11;j<=11;j++){
    lobby.slab(j*4,22,.49,3.96,42,.99,0xe3e8df);
    lobby.slab(j*4,10,.99,3.81,18,.27,0x294b61);
    lobby.slab(j*4,17,1.17,.27,32,.45,0xc7cec2);
    lobby.slab(j*4,28,.99,2.3,4.8,.27,0x5e809a);
  }
  for(const h of [6,11,16,22,35,41])lobby.slab(0,h,1.29,92,.42,.63,0xa9b4ac);
  lobby.slab(-19,22.6,1.17,27,6.7,1,0x293c57);
  lobby.sign(-19,22.6,1.71,26.1,5.8,'新国立劇場','#293c57');
  lobby.sign(13,10,1.36,28,4.62,'東京オペラシティ','#264864');
  lobby.slab(0,5.7,3.8,89,.49,7.3,ivory);
  for(let j=-9;j<=9;j++){
    lobby.slab(j*4.58,2.78,6,.32,5.5,.36,0xa2afaa);
    lobby.slab(j*4.58,5.415,4,.18,.16,5,0xfff0bf);
  }
  const op=props.local(-1183.3,877.2,.65);
  op.slab(0,12.46,.44,59,24.92,1.46,ivory);
  streetGlass(op,56,21);
  op.sign(0,14,1.23,43,4.49,'TOKYO OPERA CITY','#eeeae2','#234957');
  const gallery=props.local(-1239.2,811.95,.65);
  for(let k=-16;k<=16;k++){
    const v=k*5.32;
    for(let i=0;i<11;i++){
      const t=(i-5)*pi/11.8;
      props.block(...gallery.pos(-37+5.9*Math.sin(t),29.86+5.9*Math.cos(t),v),
        1.69,.22,5.31,0x7ca7b2,.65,-t);
      props.block(...gallery.pos(-37+6.12*Math.sin(t),29.86+6.12*Math.cos(t),v),
        1.77,.3,.44,ivory,.65,-t);
    }
  }
}

// White Pearl cladding, darker granite and linked window grids. The middle
// recess differs on the two elevations, as does the western garden level.
function metropolitanHall(props){
  const warm=0xe0dac9, brown=0x93877c, light=0xf0e8d6, shade=0x736d68;
  const f=props.local(...hallFrame);
  const {slab,pos,sign}=f;
  for(const side of [1,-1]){
    const t=side===1?f:props.local(hallFrame[0],hallFrame[1],hallFrame[2]+pi);
    for(const [x,v,w] of [[-31.5*side,side>0?24.15:23.52,18.94],[32.84*side,side>0?24.14:23.69,20.48],[0,side>0?17.76:17.16,30.68],[-18.76*side,16.64,6.68],[18.8*side,16.41,6.55]]){
      const n=w>24?12:w>8?8:3;
      t.slab(x,74,v,w,148,.4,0x385160);
      for(let j=0;j<=n;j++){
        const u=x+w*(j/n-.5);
        t.slab(u,81.4,v+.36,j%4?.56:1.05,133.2,.59,j%2?brown:warm);
        if(j%4===0)t.slab(u,81.4,v+.74,.18,133.2,.25,light);
      }
      for(let k=0;k<33;k++){
        const y=15.45+4*k;
        t.slab(x,y,v+.27,w,k%4===0?1.32:.89,.68,k%2?brown:warm);
        t.slab(x,y-1,v+.26,w,.22,.48,light);
        if(k%4===0)t.slab(x,y+.94,v+.38,w,.27,.84,brown);
      }
      t.slab(x,10.98,v+.48,w,8.29,.94,warm);
      if(w>8){
        for(let j=0;j<n;j++)t.slab(x+w*((j+.5)/n-.5),11.3,v+.96,1.21,5.61,.14,0x506676);
        t.slab(x,12,v+1.09,w,.38,.15,light);
      }
      for(let j=0;j<=n;j+=2)t.slab(x+w*(j/n-.5),4.66,v+.89,1.21,9.32,.85,warm);
      if(w>10&&w<22)for(const k of [-1,1])t.slab(x+k*(w/2-.12),74,v-3.48,.42,148,7.83,warm);
    }
  }
  // Western stone porch around the small existing central projection.
  slab(.44,14.1,22.58,11.65,26.72,.72,warm);
  for(let j=0;j<10;j++)slab(.44,7.4+2.14*j,23,11.61,.078,.22,brown);
  slab(.44,2.67,23.05,9.85,5.32,.23,0x314455);
  for(let j=-3;j<=3;j++)slab(.44+j*1.34,2.63,23.21,.093,5.27,.11,metal);
  slab(.44,3.01,23.21,9.86,.16,.12,ivory);
  slab(.44,5.27,25.81,10.51,.56,5.86,shade);
  sign(.44,5.27,28.76,8.9,.95,'第一本庁舎   1F','#333f46');
  for(const x of [-11,-6,7,12]){
    slab(x,.063,38.88,.21,.039,28.16,ivory);
    for(let j=0;j<4;j++)slab(x,5.93,30+j*6,.37,.073,2.49,0xffedbb);
  }
  for(const k of [-1,1]){
    slab(k*5.21+.44,14.1,20,1.64,26.72,6.86,light);
    slab(k*4.26+.44,14.2,23.11,.37,25.4,.65,shade);
  }
  for(let j=-3;j<=3;j++)slab(.44+1.06*j,20.75,23.09,.77,10.54,.23,blue);
  slab(.44,9.85,23.36,8.14,5.9,.74,0x194357);
  for(let j=-3;j<=3;j++)slab(.44+1.09*j,9.81,23.72,.11,5.86,.16,ivory);
  slab(.44,11.53,23.94,8.2,.21,.32,light);
  slab(.44,13,24,13.32,.69,5.96,shade);
  sign(.44,14.66,23.95,18.98,2.78,'東京都庁　第一本庁舎','#353d44','#fff0cd');
  sign(.44,12.94,27,13.07,.96,'TOKYO METROPOLITAN GOVERNMENT','#353d44');
  slab(0,6.45,34.5,110,.9,37,0xd1c8b5);
  for(let i=-27;i<=27;i++)slab(i*2,6.91,34.5,.05,.018,37,brown);
  for(let i=0;i<18;i++)slab(0,6.91,17.5+i*2,110,.017,.06,brown);
  for(const x of colonnade){
    slab(x,3,48,1.37,6,7.68,warm);
    slab(x,7.29,43.73,8.43,.83,2.7,warm);
    slab(x,7.88,43.73,8.23,.87,2.46,0x527c46);
    slab(x,9.46,43.73,.46,5.19,.45,0x774e34);
    props.puff(...pos(x,12.48,43.73),3.96,3.68,3.89,0x397053);
    props.puff(...pos(x+1.5,13.6,43.73),2.59,3.32,3.11,0x609546);
  }
  slab(0,7.34,52.85,110,.87,.27,warm);
  slab(0,6.3,53.12,110,.47,.18,brown);
  for(const [u,y,h] of hallApproach){
    props.block(...pos(u+12.5,3.29,49),Math.hypot(25,6.9),.315,8,0xd1c8b5,hallFrame[2],Math.atan2(h-y,25));
  }
  for(const x of [-22,22]){
    slab(x,3.8,53.08,.22,7.6,.22,metal);
    sign(x,4.61,53.27,8.82,1.68,'都庁第一本庁舎   P','#195284');
  }
}
