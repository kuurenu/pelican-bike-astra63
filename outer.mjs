import * as T from './vendor/three.module.js';

const pi=Math.PI;
const tau=2*pi;
const stadium=[1272,1354,-.292],gym=[1088,1158,-.47];
const stations=[
  // First vertex of the survey block, centre, orientation, length, height, name and accent.
  [[-309.9,-1223.4],[-304.5,-1203.7,-1.08],100,8.4,'大久保駅','Ōkubo',0xffbc24],
  [[-16.6,-1287.3],[-24.35,-1224,1.491],127.8,10.7,'新大久保駅','Shin-Ōkubo',0x9cc942],
  [[882.9,971.4],[981,989.5,-.167],199,11.5,'千駄ケ谷駅','Sendagaya',0xffbc24]
];
function point([x,z,yaw],u,v) {
  const s=Math.sin(yaw),c=Math.cos(yaw);
  return [x+u*c+v*s,z-u*s+v*c];
}
const oval=(a,w,d)=>[w*Math.sin(a),-d*Math.cos(a)];
const count=80;
const angle=i=>tau*i/count;
const opening=i=>i<2||i>=count-2;

// The survey supplies roof outlines. Split the stadium into radial sections
// to leave the pitch open, with a playable concourse below the northern stand.
export function prepareOuter(map) {
  map.layers??=[];
  map.bounds[3]=1425;
  const replace=(x,z)=>{
    const k=map.buildings.findIndex(b=>b[1][0]===x&&b[1][1]===z);
    if(k<0)throw Error('Missing landmark footprint '+x+','+z);
    return k;
  };
  const stadiumId=replace(1397.2,1410.9);
  const gymId=replace(1112.2,1103.3);
  const at=(i,w,d)=>point(stadium,...oval(angle(i),w,d));
  const roofHeight=map.buildings[stadiumId][0];
  for(let i=0;i<count;i++){
    const ring=[...at(i,132,153),...at(i+1,132,153),...at(i+1,68,110),...at(i,68,110)];
    if(opening(i))map.layers.push({ring,y:roofHeight,depth:roofHeight-7});
    else if(i===2)map.buildings[stadiumId]=[roofHeight,ring,'outer'];
    else map.buildings.push([roofHeight,ring,'outer']);
  }
  for(let n=0;n<6;n++){
    const r=1-n/6,ring=[];
    for(let i=0;i<40;i++)ring.push(...point(gym,...oval(tau*i/40,61*r,58*r)));
    const block=[14+10*Math.sqrt(1-r*r),ring,'outer'];
    if(!n)map.buildings[gymId]=block;
    else map.buildings.push(block);
  }
  for(const [vertex,pose,,height,title] of stations){
    const id=replace(...vertex);
    if(title!=='新大久保駅'){
      map.buildings[id][2]='outer';
      continue;
    }
    function slab(start,end) {
      return [...point(pose,start,-2.6),...point(pose,start,2.6),
              ...point(pose,end,2.6),...point(pose,end,-2.6)];
    }
    map.buildings[id]=[height,slab(-63.9,17),'outer'];
    map.buildings.push([height,slab(35,63.9),'outer']);
    map.layers.push({ring:slab(17,35),y:height,depth:height-5});
  }
  return map;
}

// All curved parts of a landmark are one static, vertex-coloured draw call.
function shell(scene,frame) {
  const points=[],colors=[],indices=[];
  const tint=new T.Color();
  function quad(a,b,c,d,col){
    const n=points.length/3;
    tint.set(col);
    for(const p of [a,b,c,d]){
      points.push(...p);
      colors.push(tint.r,tint.g,tint.b);
    }
    indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  function band(start,end,col,skip=()=>false,N=count) {
    const edge=([w,d,y],i)=>frame.pos(w*Math.sin(i*tau/N),y,-d*Math.cos(i*tau/N));
    for(let i=0;i<N;i++)if(!skip(i))
      quad(edge(start,i),edge(start,i+1),edge(end,i+1),edge(end,i),typeof col==='function'?col(i):col);
  }
  function build(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.receiveShadow=true;scene.add(mesh);
  }
  return {quad,band,build};
}

function athletics(scene,frame) {
  // Paint the lane and field markings into a shared surface. No overlapping
  // geometry at centimetre offsets, which shimmers when seen from high up.
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=1536;
  const g=canvas.getContext('2d');
  g.scale(canvas.width/136,canvas.height/220);
  g.translate(68,110);
  g.fillStyle='#5caa5c';
  g.beginPath();g.ellipse(0,0,68,110,0,0,tau);g.fill();
  g.lineWidth=.164;g.strokeStyle='#fff8e5';
  for(let i=9;i>=0;i--){
    const r=36.1+i*1.22;
    g.beginPath();g.arc(0,42,r,0,pi);g.arc(0,-42,r,pi,tau);g.closePath();
    g.fillStyle=i?'#b94f40':'#489753';g.fill();g.stroke();
  }
  for(let j=0;j<14;j++){
    g.fillStyle=j%2?'#64b554':'#51a04c';g.fillRect(-34,-52.5+j*7.5,68,7.51);
  }
  const line=(x,y,u,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();};
  g.lineWidth=.23;
  g.strokeRect(-34,-52.5,68,105);
  line(-34,0,34,0);
  g.beginPath();g.arc(0,0,9.15,0,tau);g.stroke();
  for(const s of [-1,1]){
    line(s*36.1,42,s*47.08,42);
    g.strokeRect(-20.16,s*52.5,40.32,-s*16.5);
    g.strokeRect(-9.16,s*52.5,18.32,-s*5.5);
    g.beginPath();g.arc(0,41.5*s,9.15,-s*pi/2-.913,-s*pi/2+.913);g.stroke();
    g.fillStyle='#fff8e5';g.fillRect(-.22,s*41.5-.22,.44,.44);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const pitch=new T.Mesh(new T.PlaneGeometry(136,220).rotateX(-pi/2),
    new T.MeshLambertMaterial({map:texture,alphaTest:.52,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}));
  pitch.position.set(stadium[0],.014,stadium[1]);
  pitch.rotation.y=stadium[2];pitch.receiveShadow=true;
  scene.add(pitch);
  const {slab}=frame;
  for(const s of [-1,1]){
    slab(0,2.44,s*52.5,7.45,.13,.13,0xfffbe7);
    for(const k of [-1,1]){
      slab(k*3.66,1.22,s*52.5,.13,2.44,.13,0xfffbe7);
      slab(k*34,.84,s*52.5,.09,1.68,.09,0xfffbe7);
      slab(k*34+.28,1.52,s*52.5,.56,.35,.04,0xff6047);
    }
    for(let i=-6;i<=6;i++)slab(i*.6,1.04,s*54.36,.03,2.08,.03,0xfffbe7);
    for(let j=0;j<4;j++)slab(0,.53*j+.2,s*54.36,7.35,.03,.03,0xfffbe7);
  }
}

// Timber-slatted eaves, planted terraces and an open roof over the oval bowl.
function national(scene,{local,block,puff,label,tree}) {
  const frame=local(...stadium),mesh=shell(scene,frame);
  const {pos,slab}=frame,{band}=mesh;
  const timber=0xbc8551,ivory=0xe7dfc8,navy=0x294659;
  const portal=i=>opening(i);
  const edge=(w,d,y,i)=>pos(w*Math.sin(angle(i)),y,-d*Math.cos(angle(i)));
  band([68,110,.01],[133,154,.01],0x4ba45a);
  athletics(scene,frame);
  slab(0,.029,-132,20,.02,46,0x8f9ea0);
  for(const side of [-1,1])slab(side*9,.054,-133,.26,.014,44,0xf3b631);
  for(let j=0;j<6;j++){
    slab(0,6.69,-111-j*7,20.8,.39,.72,0x546977);
    for(const side of [-1,1])slab(side*6,6.42,-111-j*7,5.21,.16,.51,0xffeda7);
  }
  band([127,148,0],[127,148,7],0x355164,portal);
  band([67,109,0],[67,109,7],0x385363,portal);
  band([67,109,7],[128,149,7],ivory);
  for(const i of [-2,2]) {
    mesh.quad(edge(67,109,0,i),edge(127,148,0,i),edge(127,148,7,i),edge(67,109,7,i),0x496579);
  }
  band([126,147,7],[126,147,42],i=>i%2?0x233f4a:0x304f5f);
  for(let j=0;j<4;j++){
    const y=7.2+j*8.6;
    band([125,146,y+1],[132,153,y],timber);
    band([132,153,y],[132,153,y+1.2],0xe4cd9e);
    band([132,153,y+1.2],[125,146,y+1.8],0x896343);
    band([128,149,y+1.5],[128,149,y+2.5],0x427849);
    band([129,150,y+3.2],[129,150,y+3.44],ivory);
    for(let i=0;i<count;i++){
      const a=angle(i);
      puff(...pos(129*Math.sin(a),y+2.19,-150*Math.cos(a)),6.27,.88+.82*((i+j)%3)/2,1.49,
        [0x527f49,0x799c45,0x5a9256][(i*5+j)%3],stadium[2]-a);
    }
  }
  for(let i=0;i<count*2;i++){
    const a=angle(i/2),yaw=stadium[2]-a;
    if(Math.min(i,count*2-i)>=4)
      block(...edge(127,148,3.53,i/2),.81,7.06,1.33,ivory,yaw);
    block(...edge(126,147,24,i/2),.77,34,1.5,timber,yaw);
    block(...edge(128,149,39.2,i/2),.65,7.4,3.1,ivory,yaw);
  }
  // Interior seating terraces, stairs and galleries.
  const seats=[0xa5ac99,0x6f7963,0xd9d1c1,0x799c85,0x879182];
  for(let j=0;j<3;j++){
    for(let k=0;k<5;k++){
      const n=j*5+k;
      const row=[67+3.64*n,109+2.2*n,7+j*10+k*1.81];
      const next=[row[0]+3.64,row[1]+2.2,row[2]+1.81];
      band(row,next,i=>i%6===0?0xe4ddca:seats[(i*7+k*3+j)%5]);
      if(k===4)band(next,[next[0],next[1],next[2]+.98],ivory);
    }
  }
  band([121.6,142,36.98],[121.6,142,41.9],navy);
  band([122,142,40.8],[134,155,41.8],timber);
  band([134,155,41.8],[134,155,45.4],ivory);
  band([134,155,45.4],[110,135,47.9],0xe5eaee);
  band([110,135,47.9],[73,113,46.25],i=>i%3?0xf5f5ec:0xe6ebdf);
  band([73,113,46.25],[67,109,46],0x9ec7cc);
  band([67,109,46],[67,109,43.3],0xddd5bb);
  band([67,109,43.3],[122,142,41.8],i=>i%2?0xc79660:0xdcb887);
  const entryYaw=stadium[2]+pi;
  slab(0,9.2,-152.96,32,4.1,.93,navy);
  label(...pos(0,9.21,-153.46),30.8,3.8,entryYaw,'国立競技場   JAPAN NATIONAL STADIUM','#233e49');
  // Keep a broad, unobstructed riding line from the forecourt to the track.
  for(let j=-7;j<=7;j++)slab(3*j,.012,-165,2.95,.012,20,j%2?0xd1c8b8:0xe0d9cc);
  for(const i of [-1,1]){
    for(let j=0;j<3;j++){
      const u=i*(12+j*10),v=-162+j*2;
      slab(u,5,v,.17,10,.17,0x566567);
      slab(u+i*1.27,9.65,v,2.72,.1,.1,0x546577);
      slab(u+i*1.27,6.78,v,2.43,5.76,.11,j%2?0x127b7b:0x2b4359);
      slab(u+i*1.27,4.41,v,2.44,.43,.13,0xf2b644);
      for(let n=0;n<3;n++)slab(u+i*(.73+n*.53),6.75,v,.31,1.24+n*.7,.14,ivory);
      slab(u+.92*i,.36,v-2,5.7,.72,2.05,0xb2afa2);
      for(let n=-2;n<=2;n++)puff(...pos(u+.92*i+n,.93,v-2),.94,.61,1,0x6c9c45);
      if(j>0) {
        const [x,,z]=pos(u+4*i,0,v-2);
        tree(x,z,6.82,j===2);
      }
    }
    slab(21*i,3.5,-147.5,2.2,7,1.6,ivory);
    slab(21*i,4.24,-148.4,1.37,4.54,.38,0x196866);
    slab(0,33.5,131.6*i,25,9.8,.9,navy);
    label(...pos(0,33.5,131*i),24,8.7,stadium[2]+(i===1?pi:0),'TOKYO','#143d4d','#d3f3db');
  }
  mesh.build();
}

function gymnasium(scene,{local,block,label}) {
  const frame=local(...gym),mesh=shell(scene,frame);
  const {band}=mesh,{pos,slab}=frame;
  band([60,57,0],[60,57,12],i=>i%2?0x5895a5:0x236477);
  for(const y of [3.85,7.9,11.9]){
    band([60,57,y],[62,59,y],0xded5c2);
    band([62,59,y],[62,59,y+.51],0xfff3da);
  }
  for(let i=0;i<count;i++){
    const a=angle(i);
    block(...pos(Math.sin(a)*60,6,-Math.cos(a)*57),.66,12,1.1,0xe9e1ce,gym[2]-a);
  }
  // The high centre and broad radial seams distinguish the curved gym roof.
  const dome=(i,r)=>{
    const a=angle(i),y=14+10*Math.sqrt(1-r*r)+Math.sin(3*a)*r*(1-r)*5;
    return pos(Math.sin(a)*r*62,y,-Math.cos(a)*r*59);
  };
  for(let i=0;i<count;i++)for(let j=0;j<9;j++){
    const r=j/9,next=(j+1)/9;
    mesh.quad(dome(i,r),dome(i+1,r),dome(i+1,next),dome(i,next),i%4?0xc9d3d5:0x9aaebc);
  }
  band([62,59,12.4],[62,59,14],0xcedadb);
  slab(0,5.4,-57.23,23,3.27,2.38,0x153b58);
  label(...pos(0,5.4,-58.5),22,3.17,gym[2]+pi,'東京体育館  TOKYO METROPOLITAN GYMNASIUM','#153b58');
  mesh.build();
}

// Elevated local and rapid platforms. The Okubo-dori underpass is represented
// both in the geometry and by the same 18-metre opening in prepareOuter.
function station({local,label},[,pose,length,h,title,en,accent]) {
  const {pos,slab}=local(...pose);
  const viaduct=title==='新大久保駅',wide=title==='千駄ケ谷駅';
  const w=wide?6.25:5.21;
  const stone=0xb5b8ad,navy=0x264052,cream=0xfff5d8;
  const runs=viaduct?[[-length/2,17],[35,length/2]]:[[-length/2,length/2]];
  for(const [start,end] of runs){
    const centre=(start+end)/2,width=end-start;
    slab(centre,2.5,0,width,5,w-.14,0x3d6873);
    slab(centre,.46,0,width,.92,w,stone);
    slab(centre,3.9,0,width,.18,w,accent);
    for(let i=start+.21;i<end;i+=4)slab(i,2.5,0,.39,5,w+.19,stone);
  }
  // Deck, beams, tracks, safety lines, clerestory and platform canopy.
  slab(0,5.46,0,length,.92,w+1.3,stone);
  slab(0,5.34,0,length,.53,w+1.39,0x445665);
  for(const side of [-1,1]){
    slab(0,6.02,side*(w/2-.2),length,.13,.33,0xffc340);
    for(const dx of [.27,1.7])slab(0,6.02,side*dx,length,.2,.11,0x61605b);
    slab(0,h-.5,side*(w/2+.81),length,.7,.16,navy);
    slab(0,h-.47,side*(w/2+.9),length,.22,.11,accent);
  }
  slab(0,h-.21,0,length,.43,w+1.94,0xd9dcd2);
  for(let x=-length/2+2;x<length/2;x+=5.7) {
    slab(x,(6+h)/2,0,.23,h-6,.22,0x415161);
    slab(x,h-1,0,.17,.23,w+1.43,0x567386);
    slab(x,h+.06,0,.13,.12,w+1.91,0x9db1bc);
  }
  // A short commuter train with a green or yellow line band.
  const trainX=viaduct?22:wide?-8:-3;
  const trainCount=wide?6:4;
  for(let i=0;i<trainCount;i++) {
    const x=trainX+(i-(trainCount-1)*.5)*18.73;
    slab(x,7.54,.71,18.4,2.95,2.75,0xd6deda);
    slab(x,7.04,.71,18.44,.4,2.84,accent);
    slab(x,8.75,.71,18.44,.18,2.84,accent);
    for(let j=-4;j<=4;j++){
      if(j%3===0)slab(x+j*1.96,7.61,.71,1.87,2.58,2.91,0xb1bec6);
      slab(x+j*1.96,8.03,.71,1.63,1.08,2.95,0x1f475f);
      slab(x+j*1.96,8.03,.71,.07,1.08,2.98,0xbcd1d1);
    }
  }
  const entry=viaduct?26:wide?32:-23;
  for(const side of [-1,1]) {
    const yaw=pose[2]+(side<0?pi:0);
    slab(entry,5.95,(w/2+.88)*side,19,1.92,.44,cream);
    label(...pos(entry,6.07,(w/2+1.13)*side),18.7,1.45,yaw,'JR    '+title+'   '+en,'#fffdf2','#0e4b44');
    slab(entry,5.16,side*(w/2+1.13),18.86,.23,.082,accent);
    if(viaduct) {
      for(const j of [16.27,35.73]) {
        slab(j,2.52,side*w/2,.88,5,.51,0xfcc233);
        for(let i=0;i<6;i++)slab(j,.38+i*.78,side*w/2,.89,.35,.55,0x262d3b);
      }
      continue;
    }
    slab(entry,4.65,side*(w/2+1.1),21,.34,2.36,0x456677);
    slab(entry,4.79,side*(w/2+2.3),21,.18,.11,accent);
    for(let j=-2;j<=2;j++)slab(entry+4.7*j,2.3,side*(w/2+.03),.47,4.6,.61,cream);
    for(let j=-1;j<=1;j++){
      slab(entry+j*4.7,1.79,side*(w/2+.08),4.28,3.55,.24,0x194052);
      for(const d of [-1,1]){
        slab(entry+j*4.7+d,1.78,side*(w/2+.22),1.86,3.44,.14,0x3f8b9d);
        slab(entry+j*4.7+d,1.4,side*(w/2+.3),1.86,.14,.18,accent);
      }
    }
  }
}

export function drawOuter(scene,props,map,world) {
  national(scene,props);
  gymnasium(scene,props);
  for(const platform of stations)station(props,platform);
}
