// Local geometry, in metres. The rose garden uses the long southeast
// centreline surveyed between the four parallel paths. See garden-sources.md.
const pi=Math.PI,angle=-.744;
const rose=[1160,728,angle];
const gates=[[642,214,-2.56,'新宿門'],[1154,414,2.69,'大木戸門'],[1126,888,-.11,'千駄ヶ谷門']];
// centre, orientation, width, depth, height, name, first vertex of the
// corresponding survey footprint(s) subsumed by the custom building.
const houses=[
  [594,482,.113,22,12,6.5,'楽羽亭',[605.9]],
  [706.4,511,.137,10.5,10,5.8,'翔天亭',[710.8]],
  [746,637,-3.027,20,13,8.35,'旧御凉亭',[753.7]],
  [691,384,-1.723,30,12,7.25,'レストランゆりのき',[688.9]],
  [822,558,.75,22,11,6.3,'中央休憩所',[824.7]],
  [1152,471,.04,36,11,7.9,'新宿御苑ミュージアム',[1142.6]],
  [974,716,-.838,27,12,6,'スターバックス',[967.5]],
  [953,358,-.26,25,14,7.5,'旧洋館御休所',[958.8]],
  [1093,386,-.179,71,32,17.4,'大温室',[1071.3,1128.1]]
];
export function inGarden(x,z,ring){
  let inside=false;
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
    if((ring[i+1]>z)!==(ring[j+1]>z)&&x<ring[i]+(z-ring[i+1])*(ring[j]-ring[i])/(ring[j+1]-ring[i+1]))inside=!inside;
  }
  return inside;
}
function xy([x,z,a],u,v){
  return [x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
}
function box(frame,u,v,w,d){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>xy(frame,u+i*w/2,v+j*d/2));
}
function inPond(map,x,z){
  return map.ponds.some(([bank,...holes])=>inGarden(x,z,bank)&&!holes.some(h=>inGarden(x,z,h)));
}
export function prepareGarden(map,ring){
  if(map.garden)return;
  const footprints=houses.flatMap(h=>h[7]);
  map.buildings=map.buildings.filter(([,r])=>!(r[1]>320&&r[1]<720&&footprints.includes(r[0])));
  for(const frame of houses)
    map.buildings.push([frame[5],box(frame,0,0,frame[3],frame[4]),'fixture']);
  for(const gate of gates){
    for(const u of [-6,6])map.buildings.push([4.1,box(gate,u,0,4.8,4.3),'fixture']);
    (map.layers??=[]).push({ring:box(gate,0,0,18,5),y:4.7,depth:.6,kind:'gardenGate'});
  }
  const paths=[];
  for(const [w,r] of map.roads){
    if(!inGarden(r[0],r[1],ring)||!inGarden(r.at(-2),r.at(-1),ring))continue;
    for(let i=2;i<r.length;i+=2){
      const x=r[i-2],z=r[i-1],dx=r[i]-x,dz=r[i+1]-z;
      const length=Math.hypot(dx,dz);
      const bridge=length>5&&inPond(map,x+dx/2,z+dz/2);
      if(bridge){
        const frame=[x+dx/2,z+dz/2,Math.atan2(-dz,dx)];
        for(const side of [-1,1])map.buildings.push([1.07,box(frame,0,side*w/2,length,.16),'fixture']);
      }
      if(length>0)paths.push([x,z,dx/length,dz/length,length,Math.min(w,7),bridge]);
    }
  }
  map.garden={ring,paths};
}
function near(x,z,[a,b,c,s,len,w]){
  const distance=Math.min(len,Math.max(0,(x-a)*c+(z-b)*s));
  return (x-a-distance*c)**2+(z-b-distance*s)**2<(w/2+1.55)**2;
}
// A repeatable spread without changing the random sequence in other districts.
// Paths are tested as segments, so even the curved footways stay clear.
export function plantings(map,world){
  const {ring,paths}=map.garden;
  let seed=1989;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const grove=[];
  function plant(x,z,h,pink,kind){
    if(inGarden(x,z,ring)&&!inPond(map,x,z)&&!world.ground(x,z,1.35))grove.push([x,z,h,pink,kind]);
  }
  for(const v of [-58,-40,40,58])for(let i=0;i<35;i++)
    plant(...xy(rose,4+i*4.04,v),10+random()*2,false,'plane');
  plant(913,489,32,false,'tulip');
  // The bicycle transfer point lies across the lawn from the restaurant.
  const walk=[620,370,-Math.atan2(20,30)];
  for(const side of [-1,1])for(let u=-16;u<56;u+=8.7)
    plant(...xy(walk,u,side*(6.1+random()*1.6)),8+random()*3,true,'blossom');
  const formal=box(rose,72,0,169,142),approach=box(walk,17,0,102,30);
  for(let z0=215;z0<965;z0+=14)for(let x0=384;x0<1312;x0+=14){
    const x=x0+random()*12,z=z0+random()*12;
    if(!inGarden(x,z,ring)||inGarden(x,z,formal)||inGarden(x,z,approach))continue;
    // Open vista between the central lawn and the first rose beds.
    const u=(x-883)*.76+(z-512)*.65,v=(z-512)*.76-(x-883)*.65;
    if((u/281)**2+(v/116)**2<1||((x-758)/76)**2+((z-353)/86)**2<1)continue;
    if(paths.some(r=>near(x,z,r)))continue;
    const pink=random()<((z>735||x<720&&z>430)?.39:.08);
    plant(x,z,pink?7+random()*5:8+random()*11,pink,'grove');
  }
  return grove;
}

const dark=0x31474c,timber=0x956240,sill=0xfceacc;
function glasshouse(props,frame){
  const {slab,pos,sign}=props.local(...frame);
  const [,,a,w,d,h]=frame;
  // A continuous bowed envelope. Each span is shared by a glazed panel and
  // its transverse steel frame. The end gables close beneath the same curve.
  const height=t=>h-11*(Math.abs(t)/16)**2;
  slab(0,.64,0,w,1.3,d,0xb4c7be);
  for(const side of [-1,1]){
    slab(0,3.82,side*d/2,w,5.17,.16,0x4c909b);
    for(let u=-35;u<=35;u+=2.5)slab(u,3.78,side*16.13,.105,5.18,.11,0xe1f2f2);
    slab(0,4.41,side*16.13,w,.12,.12,0xf0fff9);
  }
  for(let v=-16;v<16;v+=2){
    const y=height(v),y1=height(v+2),mid=(y+y1)/2;
    const length=Math.hypot(2,y1-y),tilt=Math.atan2(y1-y,2);
    const roof=(u,rise,width,depth,col)=>props.block(...pos(u,mid+rise,v+1),length+.035,depth,width,col,a-pi/2,tilt);
    for(const s of [-1,1]){
      slab(s*35.45,mid*.5,v+1,.12,mid,2,0x7fc1ce);
      slab(s*35.57,y*.5,v,.17,y,.12,0xdde5de);
    }
    roof(0,0,w,.14,v<0?0x79bbcd:0x92d8e2);
    for(let u=-35;u<=35;u+=2.5)roof(u,.125,.108,.142,0xe7f4ed);
    slab(0,y+.08,v,w,.16,.146,0xebf8ed);
  }
  slab(25,3.55,17.65,11.45,.51,4,0xe0f0e8);
  for(const u of [20,30])slab(u,1.72,19.28,.33,3.47,.33,dark);
  sign(25,4.48,16.32,9.6,1.46,'大 温 室   GREENHOUSE','#2a6864');
}
function pavilion(props,frame){
  const {slab,sign,pos}=props.local(...frame);
  const [,,a,w,d,h,title]=frame;
  const taiwan=title==='旧御凉亭',villa=title==='旧洋館御休所';
  const roof=taiwan?0xb45435:villa?0x237674:0x475a5f;
  const wood=taiwan?0x247564:villa?0xf3eed9:timber;
  const wall=h*.649;
  slab(0,wall/2,0,w,wall,d,taiwan?0x405857:0x336273);
  slab(0,.28,0,w+.52,.6,d+.5,0xbab7a3);
  for(const side of [-1,1]){
    slab(0,wall-.34,side*d/2,w,.67,.36,wood);
    slab(0,wall*.68,side*d/2,w,.12,.35,sill);
    const bays=Math.ceil(w/2);
    for(let j=0;j<=bays;j++){
      const u=w*(j/bays-.5);
      slab(u,wall/2,side*(d/2+.18),.18,wall,.24,wood);
      if(j<bays)slab(u+w/bays/2,wall*.76,side*(d/2+.03),w/bays-.24,wall*.132,.105,j%3?0x91c4bb:0xfdf1c3);
      if(taiwan)slab(u,.89,side*(d/2+.91),.21,1.76,.24,wood);
    }
    if(taiwan)slab(0,1.46,side*(d/2+.91),w+.1,.22,.24,wood);
    slab(side*w/2,wall*.5,0,.33,wall,d*.82,villa?sill:wood);
  }
  slab(0,wall,0,w+3.1,.32,d+3.1,wood);
  const tiers=16;
  for(let i=0;i<tiers;i++){
    const t=i/tiers,dy=(h-wall)/tiers;
    slab(0,wall+(i+.5)*dy,0,w+3.5-t*d*.86,dy+.01,(d+3.5)*(1-t),i%4===1&&taiwan?0xd4764b:roof);
  }
  slab(0,h,0,w+5-d*.86,.33,.65,wood);
  if(taiwan)for(const i of [-1,1])for(const j of [-1,1]){
    props.block(...pos(i*(w+2.8)/2,wall+.46,j*(d+3)/2),2.4,.45,.55,0xc06042,a,.55*i);
    props.puff(...pos(i*(w+4.6)/2,wall+1.1,j*(d+3)/2),.23,.45,.23,0xd7894a);
  }
  sign(0,wall-.45,d/2+.22,Math.min(w*.69,title.length*.83+1),.87,title,taiwan?'#245f55':'#5e3d2c');
}
function gatehouse(props,frame){
  const {slab,sign}=props.local(...frame);
  for(const u of [-6,6]){
    slab(u,2,0,4.8,4,4.3,timber);
    slab(u,2.09,0,4.85,1.87,4.36,0x4c7578);
    for(const t of [-2,-1,0,1,2])slab(u+t,2,0,.08,4,4.42,sill);
  }
  for(let i=0;i<5;i++)slab(0,4.16+i*.12,0,18.6-i*.26,.14,5.72-i*.72,0x36584e);
  sign(0,4.38,2.89,8.4,1.18,'新 宿 御 苑   '+frame[3],'#295448');
}
function roses(props){
  const {slab,pos}=props.local(...rose);
  const palette=[0xe33259,0xff8c68,0xf5be34,0xfef7ec,0xef6288,0xf24e47];
  for(const s of [-1,1]){
    for(const v of [5,17]){
      for(let i=0;i<6;i++){
        const u=11+i*19,col=palette[(i+(v===5?0:3))%6];
        slab(u,.13,v*s,16,.26,5.7,0x437637);
        slab(u,.38,v*s,15,.52,4.8,0x6baf3f);
        for(let j=0;j<10;j++)for(let k=-1;k<=1;k++){
          props.puff(...pos(u-6.8+j*1.5,.73,s*v+k*1.45),.82,.47,.77,col,j*.7);
          props.puff(...pos(u-7+j*1.5,.99,s*v+k*1.45),.28,.26,.23,i%2?0xffedc7:0xfbb1bc);
        }
      }
    }
    for(let u=11;u<140;u+=19){
      slab(u,.51,s*32,3.45,.16,.66,timber);
      slab(u,.94,s*32.29,3.45,.46,.13,timber);
      for(const j of [-1,1])slab(u+j,.27,s*32,.17,.54,.58,dark);
    }
  }
}

export function drawGarden(scene,props,map,world){
  for(const [x,z,c,s,len,w,bridge] of map.garden.paths){
    const a=x+c*len/2,b=z+s*len/2;
    if(!inGarden(a,b,map.garden.ring))continue;
    const {slab}=props.local(a,b,Math.atan2(-s,c));
    slab(0,-.031,0,len+.85,.109,w,bridge?0x76503c:0xeed5a4);
    if(bridge){
      const n=Math.ceil(len/.44),posts=Math.ceil(len/2);
      for(let j=0;j<n;j++)slab(((j+.5)/n-.5)*len,.05,0,len/n-.02,.081,w,j%3?0xc69467:0xd9a575);
      for(const side of [-1,1]){
        for(const h of [.53,1.02])slab(0,h,w/2*side,len,.12,.17,timber);
        for(let j=0;j<=posts;j++)slab((j/posts-.5)*len,.58,w/2*side,.23,1.18,.23,dark);
      }
    }
  }
  for(const f of houses)if(f[6]==='大温室')glasshouse(props,f);else pavilion(props,f);
  for(const f of gates)gatehouse(props,f);
  roses(props);
  for(const [x,z,h,pink,kind] of plantings(map,world)){
    if(kind==='plane'){
      props.block(x,2.8,z,.54,5.6,.54,0x90836a,.5);
      for(const s of [-1,1]){
        props.block(x+s*.87,5.27,z,.35,3.1,.35,0x988669,0,-s*.61);
        props.puff(x+s*1.25,h*.71,z,2.27,h*.27,2.62,s<0?0x58a246:0x86c347,angle);
      }
    }else{
      props.tree(x,z,h,pink);
      if(kind==='blossom'){
        for(const i of [-1,1]){
          props.block(x+i*.93,h*.43,z,.25,2.92,.27,timber,.29,-i*.82);
          props.puff(x+i*1.87,h*.58,z-i*.65,1.99,1.59,1.54,i>0?0xffd1d8:0xffafc2,.73);
        }
      }else if(x>461&&x<826&&z>489&&z<661){
        props.puff(x+.75,.41,z-.29,1.84,.83,1.44,0x519543,.46);
        props.puff(x-.91,.42,z+.46,1.39,1.1,1.14,0x76af44,.34);
      }
    }
  }
  const walk=props.local(620,370,-Math.atan2(20,30));
  walk.slab(4,-.03,0,91,.098,5.55,0xedd19c);
  for(let i=0;i<205;i++){
    const u=i*.283-11,v=Math.sin(i*16.75)*4.75;
    props.block(...walk.pos(u,.033,v),.046+i%5*.013,.014,.082,i%2?0xffb9c3:0xffede7,i);
  }
  for(const u of [14,30,50])for(const s of [-1,1]){
    walk.slab(u,.5,s*4.17,2.9,.16,.6,timber);
    walk.slab(u,.89,s*4.41,2.9,.51,.15,timber);
    for(const i of [-1,1])walk.slab(u+i,.27,s*4.17,.17,.55,.54,dark);
  }
  const entrance=props.local(622.77,377.61,Math.atan2(-30,-20));
  for(const u of [-2.01,2.01])entrance.slab(u,1,0,.15,2,.2,timber);
  entrance.slab(0,1.57,0,4.4,1.47,.18,0x3e4d3c);
  entrance.sign(0,1.83,.11,4.25,.73,'新 宿 御 苑','#324e42','#fffad8');
  entrance.sign(0,1.15,.11,4.25,.55,'← 大温室      日本庭園 →','#324e42','#fffad8');
}
