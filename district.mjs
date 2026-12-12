import {prepareOuter} from './outer.mjs';
import {prepareGuard,guardStop} from './oguard.mjs';
import {prepareCrossing,southeast,toWorld,toLocal} from './crossing.mjs';
import {prepareSouth,southStop} from './south.mjs';

// Local metres relative to the centre of the railway station.
const [lowerX,lowerZ]=toWorld(0,-25.5);
export const stops=[
  {name:'新宿駅 南口',x:41,z:113,yaw:-1.78},
  {name:'新宿駅 東口',x:90,z:-98,yaw:-.18},
  {name:'新宿駅 西口',x:-216,z:-65,yaw:-.72},
  {name:'歌舞伎町',x:86,z:-369,yaw:.30},
  {name:'東京都庁',x:-850,z:85,yaw:1.69},
  {name:'新宿御苑',x:620,z:370,yaw:.85},
  {name:'代々木',x:154,z:619,yaw:2.06},southStop,southeast,
  {name:'大久保駅',x:-332,z:-1234,yaw:2.66},
  {name:'新大久保駅',x:25,z:-1247,yaw:-1.52},
  {name:'初台駅',x:-1274,z:990,yaw:.922},
  {name:'千駄ケ谷駅',x:1000,z:1053,yaw:.24},
  {name:'国立競技場',x:1325,z:1178,yaw:-2.85},guardStop,
  {name:'甲州街道 高架下',x:lowerX,z:lowerZ,y:-7.5,yaw:Math.PI-.29}
];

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
  return name||(x< -210?'西新宿':z< -291?'新宿北側':x>210?'新宿三丁目':'新宿駅周辺');
}

// Keep station pins legible around the tightly grouped entrances. Leader
// lines on the full map join the labels to their exact arrival points.
export function pinFor(i,[west,north,east]) {
  const scale=1100/(east-west);
  const [dx,dz]=[[-43,12],[21,-31],[-26,-16],[9,-4],[-29,19],[31,-19],[-12,13],
    [23,29],[15,57],[-31,10],[28,-8],[-22,-18],[5,33],[-1,27],[-26,-12],[75,-8]][i]??[0,0];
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
  [443,324,524,206,788,124,1120,264,1120,980,492,980,381,529],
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
  for(const station of entrances) {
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
  return prepareCrossing(map);
}
