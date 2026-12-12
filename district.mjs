import {prepareDori} from './shinjuku-dori.mjs';
import {prepareYoyogi} from './yoyogi.mjs';
import {prepareGarden,inGarden} from './garden.mjs';
import {prepareEast} from './east-station.mjs';
import {prepareWest} from './west.mjs';
import {prepareNorth} from './north.mjs';
import {prepareOuter} from './outer.mjs';
import {prepareGuard,guardStop} from './oguard.mjs';
import {prepareCrossing,southeast,toWorld,toLocal} from './crossing.mjs';
import {prepareSouth,southStop} from './south.mjs';

// Local metres relative to the centre of the railway station.
const [lowerX,lowerZ]=toWorld(0,-25.5);
export const stops=[
  {name:'新宿駅 南口',x:41,z:113,yaw:-1.78},
  {name:'新宿駅 東口',x:57,z:-207,yaw:-2.94,shot:[-3.23,.093,9.93,1.11,1.4]},
  {name:'新宿駅 西口',x:-211,z:-116,yaw:1.19,pitch:.035},
  {name:'歌舞伎町',x:42,z:-388,yaw:.289,shot:[-.089,.065,9.5,.78,1.24]},
  {name:'東京都庁',x:-901,z:83,yaw:1.51,shot:[1.19,.061,12,1.18,2.18]},
  {name:'新宿御苑',x:620,z:370,yaw:2.159},
  {name:'代々木',x:103,z:823,yaw:.89,pitch:.012},southStop,southeast,
  {name:'大久保駅',x:-332,z:-1234,yaw:2.66},
  {name:'新大久保駅',x:25,z:-1247,yaw:-1.52},
  {name:'初台駅',x:-1274,z:990,yaw:.18,pitch:.01},
  {name:'千駄ケ谷駅',x:1000,z:1053,yaw:.24},
  {name:'国立競技場',x:1325,z:1178,yaw:-2.85},guardStop,
  {name:'甲州街道 高架下',x:lowerX,z:lowerZ,y:-7.5,yaw:Math.PI-.29},
  {name:'東口駅前ビジョン',x:44,z:-234,yaw:-.36,shot:[-.86,.113,10,1.2,1.4]},
  {name:'新宿通り',x:174,z:-198,yaw:2.06,shot:[1.82,.14,10,1.33,1.28]},
  {name:'新宿三丁目',x:268,z:-134,yaw:2.08,shot:[1.94,.084,10,-1.54,1.42]},
  {name:'新宿駅 中央東口',x:90,z:-121,yaw:3.03,shot:[2.58,.133,9.6,1.22,1.27]},
  {name:'セントラルロード',x:86,z:-369,yaw:.29,shot:[-.008,.06,9.55,1.01,1.62]},
  {name:'ゴールデン街',x:340,z:-409,yaw:1.935,shot:[2.52,.08,8.9,-1.36,1.26]},
  {name:'高島屋',x:6,z:329,yaw:1.4038,shot:[1.35,.07,9,0,.71]},
  {name:'東新宿駅',x:671,z:-844,yaw:2.99,shot:[2.42,.074,9,1.34,1.22]}
];

// Only explicit map numbers may select a starting position.
export function linkedStop(hash){
  if(typeof hash!=='string'||!/^#spot=[1-9][0-9]?$/.test(hash))return 0;
  const n=Number(hash.slice(6));
  return n<=stops.length?n-1:0;
}

// Use the actual level at the bridge. Distance to an entrance alone would
// label the highway and even a flight above it as the underpass.
export function locationAt(x,z,y) {
  const [u,v]=toLocal(x,z);
  if(u>=-64&&u<=116&&Math.abs(v)<=19)return y<=-1.35?'甲州街道 高架下':'甲州街道';
  let name='',best=235;
  for(const stop of stops) {
    if(stop.x===lowerX&&stop.z===lowerZ&&y>=0)continue;
    const distance=Math.hypot(stop.x-x,stop.z-z);
    if(distance<best){name=stop.name;best=distance;}
  }
  if(best<50)return name;
  if(inGarden(x,z,parks[1]))return '新宿御苑';
  if(inGarden(x,z,parks[0]))return '新宿中央公園';
  if(name)return name;
  if(z>490)return x>310?'千駄ヶ谷':x< -965?'初台周辺':'代々木';
  if(x< -210)return '西新宿';
  if(z< -935)return '大久保';
  if(z< -350)return x>520?'東新宿':x>=0?'歌舞伎町':'新宿北側';
  if(x>615)return '新宿御苑周辺';
  return x>210?'新宿三丁目':'新宿駅周辺';
}

// Keep station pins legible around the tightly grouped entrances. Leader
// lines on the full map join the labels to their exact arrival points.
export function pinFor(i,[west,north,east]) {
  const scale=1100/(east-west);
  const [dx,dz]=[[-43,12],[25,-13],[-26,-16],[24,-13],[-29,19],[31,-19],[-12,13],
    [23,29],[15,57],[-31,10],[28,-8],[-22,-18],[5,33],[-1,27],[-26,-12],[75,-8],
    [-60,-16],[45,-11],[59,0],[0,16],[68,-38],[48,4],[92,36],[-3,-19]][i]??[0,0];
  return [(stops[i].x-west)*scale+dx,(stops[i].z-north)*scale+dz];
}

export const letters=[
  [17,118,0],[-86,153,0],[112,103,0],[88,-114,0],[92,-394,0],[-216,-65,0],
  [-533,-98,0],[-850,85,0],[650,390,0],[154,619,0],[0,0,45],[-794,76,180]
];

export const entrances=[[18.5,94.1,.1967],[69.8,-119.45,1.675]];
export const gatePose=[92.55,-392.46,-.296];
export const taxis=[[-17,0xecb62d],[-24,0x0b646b],[-10,0xf5eee0]];

export const parks=[
  [-1190,-164,-966,-234,-882,161,-1050,189],
  [380,349,440,269,515,218,612,201,676,161,741,190,888,237,1102,297,1208,298,1211,454,1263,521,1274,608,1265,655,1318,754,1317,812,1303,863,1244,903,1170,924,1086,941,826,946,754,903,680,836,631,786,533,756,433,678,346,593,354,476],
  [-1264,-336,-1190,-402,-1180,-333,-1240,-289]
];

// Where a survey block joins a podium and a much taller tower, keep the
// surveyed base and use smaller upper terraces for both drawing and collision.
function terrace(x,z,w,d,a=.19,cut=0) {
  const points=[],c=Math.cos(a),s=Math.sin(a);
  const u=w/2,v=d/2;
  for(const [i,j] of [[-u,-v+cut],[-u,v-cut],[-u+cut,v],[u-cut,v],[u,v-cut],[u,-v+cut],[u-cut,-v],[-u+cut,-v]]) {
    if(points.length && points.at(-2)===x+i*c+j*s && points.at(-1)===z-i*s+j*c) continue;
    points.push(x+i*c+j*s,z-i*s+j*c);
  }
  if(!cut) points.length=8;
  return points;
}

export function prepare(map) {
  const blocks=map.buildings;
  const podium=(name,h)=>{
    const b=blocks.find(row=>row[2]===name);
    const height=b[0]; b[0]=h; return height;
  };
  const hall=podium('東京都庁第一本庁舎',148);
  for(const side of [-1,1]) {
    const x=-795+side*6,z=77+side*32;
    blocks.push([hall-10,terrace(x,z,40,40,.19,7),'都庁展望室']);
    blocks.push([hall,terrace(x,z,33,33,.19,6),'都庁展望室']);
  }
  const clock=podium('ＮＴＴドコモ代々木ビル',145);
  for(const [h,w] of [[161,27],[176,22],[194,17],[204,12],[clock,2]]) {
    blocks.push([h,terrace(237,644,w,w,.19,w*.14),'時計台']);
  }
  const cocoon=podium('モード学園コクーンタワー',8);
  // Meridians of the curved glass tower, approximated in short levels.
  for(let i=1;i<=18;i++) {
    const t=i/18,r=Math.sqrt(1-(t-.43)**2*2.57);
    const ring=[];
    for(let j=0;j<20;j++) {
      const a=-j*Math.PI/10;
      ring.push(-323+23.4*r*Math.cos(a),-152+20*r*Math.sin(a));
    }
    blocks.push([cocoon*t,ring,'cocoon']);
  }
  // Keep the station furniture in the same local frames as the artwork.
  function prop([x,z,a],u,v,w,d,h) {
    const c=Math.cos(a),s=Math.sin(a);
    blocks.push([h,terrace(x+c*u+s*v,z-s*u+c*v,w,d,a),'fixture']);
  }
  for(const station of [entrances[0]]) {
    prop(station,0,.48,117,1.16,12);
    for(let j=-14;j<=14;j+=2) prop(station,j*4,3.84,.55,.68,5.8);
    for(const j of [-50,-38,-26,26,38,50]) prop(station,j,7.48,3,1.54,5.5);
  }
  for(const [x] of taxis) prop(entrances[0],x,33,4.78,1.91,1.68);
  for(const j of [-29,30]) prop(entrances[0],j,6,1.61,1,2.48);
  for(const j of [-3.28,3.28]) prop(gatePose,j,0,.74,.89,7.6);
  prepareOuter(map);
  prepareGuard(map);
  prepareSouth(map);
  prepareCrossing(map);
  prepareEast(map);
  prepareWest(map);
  prepareNorth(map);
  prepareGarden(map,parks[1]);
  prepareYoyogi(map);
  prepareDori(map);
  return map;
}
