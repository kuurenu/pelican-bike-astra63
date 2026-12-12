import * as T from './vendor/three.module.js';

// Fictional tenants. Each has a ground-floor shop, a projecting sign and
// optional larger wall artwork. Keep them together on a single texture.
const shops=[
  ['らーめん 鳴海','中華そば','#b3242b','NARUMI'],
  ['青空カメラ','写真館','#005d8b','CAMERA'],
  ['純喫茶 灯','純喫茶','#723d2c','COFFEE'],
  ['薬のあおば','くすり','#007260','DRUG STORE'],
  ['新宿名画座','映画館','#2c2e51','CINEMA'],
  ['すし処 まつ','江戸前鮨','#193f64','SUSHI'],
  ['カラオケ 響','カラオケ','#de3654','KARAOKE'],
  ['街角ベーカリー','パン工房','#c87332','BAKERY'],
  ['中央書房','本と雑誌','#166f80','BOOKS'],
  ['新宿電機','新宿電機','#b52920','ELECTRIC'],
  ['大衆酒場 つばめ','焼き鳥','#7a2315','IZAKAYA'],
  ['深夜珈琲','珈琲店','#14343a','MIDNIGHT'],
  ['音楽百貨店','楽器店','#004981','RECORDS'],
  ['桜通り食堂','洋食屋','#b34c6f','RESTAURANT'],
  ['つばさ旅行社','旅の窓口','#2169bd','TRAVEL'],
  ['新宿花園屋','和菓子','#41734b','WAGASHI']
];
const shopUV=i=>[i%4*512,(i>>2)*256,512,256];
const signUV=i=>[i*128,1024,128,512];
const posterUV=i=>[i*512,1536,512,512];

function shopArt() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const g=canvas.getContext('2d');
  const cream='#fff5db',navy='#152c41',gold='#ffbb38';
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const dot=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  const text=(s,x,y,size,width,c=cream)=>{
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
    g.font='900 '+size+'px "Yu Gothic", Meiryo, sans-serif';
    g.fillText(s,x,y,width);
  };
  function tile([x,y,w,h],draw) {
    g.save();g.translate(x,y);
    g.beginPath();g.rect(0,0,w,h);g.clip();
    draw();
    g.restore();
  }
  shops.forEach(([title,name,bg,en],i)=>{
    tile(shopUV(i),()=>{
      const warm=[0,2,5,7,10,11,13,15].includes(i);
      const mullion=warm?'#61352b':'#c8d0c5';
      rect(0,0,512,256,navy);
      for(let j=0;j<6;j++) {
        const x=6+j*84;
        rect(x,71,76,176,warm?'#704b3b':'#1e566a');
        rect(x,73,76,19,warm?'#d99852':'#528799');
        rect(x+6,79,64,5,cream);
        if(j===2||j===3) {
          rect(x,110,76,7,cream);
          rect(x,149,76,12,bg);
          rect(x+(j===2?65:6),122,5,71,gold);
        } else {
          rect(x,166,76,74,warm?'#4b2924':'#1a3a4d');
          for(let k=0;k<3;k++){
            for(let m=0;m<7;m++){
              const c=[gold,'#d94131','#92b9a2',cream,'#ff835b'][(m*3+j+k)%5];
              rect(x+3+10*m,170+k*22,8,13,c);
            }
            rect(x,183+k*22,76,3,mullion);
          }
          if(j===1||j===5) {
            rect(x+12,104,52,53,cream);
            rect(x+16,108,44,11,bg);
            dot(x+38,134,12,gold);
            rect(x+16,150,44,3,navy);
          }
        }
        rect(x-6,68,6,187,mullion);
        if(warm) for(let k=0;k<4;k++)rect(x+k*20,93,2,147,'#44271ba6');
        else {
          g.fillStyle='#d8faff25';
          g.beginPath();g.moveTo(x+54,86);g.lineTo(x+75,86);
          g.lineTo(x+21,224);g.lineTo(x,224);g.fill();
        }
      }
      rect(0,0,512,66,bg);
      rect(0,5,512,2,cream);rect(0,58,512,3,cream);
      dot(46,32,20,cream);
      text(name[0],46,34,30,36,bg);
      text(title,230,34,42,292);
      text(en,442,35,16,108);
      if(warm&&i%2===0)for(let j=0;j<7;j++){
        rect(130+j*36,65,34,50,bg);
        rect(130+j*36,103,34,3,cream);
      }
      rect(0,70,512,17,'#16192d56');
      rect(0,245,512,11,mullion);
    });
    tile(signUV(i),()=>{
      rect(0,0,128,512,bg);rect(6,6,116,500,cream);rect(10,10,108,492,bg);
      dot(64,63,39,cream);text(title[0],64,65,55,66,bg);
      for(let j=0;j<name.length;j++)text(name[j],64,116+345*(j+.5)/name.length,81,95);
      text(en,64,479,19,98);
    });
  });
  // Large hand-lettered posters placed on a few particularly visible walls.
  for(let i=0;i<4;i++) tile(posterUV(i),()=>{
    const bg=['#174f89','#f7aa24','#a52932','#1a2944'][i];
    rect(0,0,512,512,bg);
    if(i===0) {
      dot(383,170,101,'#f55a43');
      for(let k=0;k<15;k++){
        const h=70+(k*127)%128;
        rect(k*36,355-h,34,h,'#123456');
        for(let j=0;j<4;j++)rect(k*36+5,368-h+j*14,23,4,gold);
      }
      rect(0,350,512,162,cream);
      text('東京散歩',256,413,90,455,navy);text('SHINJUKU   •   TOKYO',256,480,30,440,navy);
      text('旅 に 出 よ う',171,65,44,300);
    } else if(i===1) {
      for(const [x,y] of [[34,141],[424,78],[443,350],[94,414]]){
        dot(x,y,112,cream);dot(x,y,102,'#ff7938');
        for(let j=0;j<8;j++) {
          g.save();g.translate(x,y);g.rotate(j*Math.PI/4);
          rect(0,-2,100,4,cream);g.restore();
        }
      }
      g.save();g.translate(250,253);g.rotate(-.214);
      rect(-87,-201,174,402,'#fff9dc');rect(-80,-165,160,320,'#16746e');
      text('ゆず',0,-51,68,151);text('ソーダ',0,33,61,144);
      text('YUZU',0,110,27,145,gold);g.restore();
    } else if(i===2) {
      dot(256,211,207,cream);rect(0,4,512,234,bg);
      text('名物  中華そば',256,74,69,458);
      g.save();g.translate(256,238);g.scale(1,.36);
      dot(0,0,207,navy);dot(0,0,198,cream);dot(0,0,177,'#c45a28');
      for(let k=0;k<8;k++) dot(k*26-90,30,43,gold);
      dot(94,-25,57,cream);dot(94,-25,34,'#ff8a22');g.restore();
      text('新宿店',256,363,57,236,navy);text('SINCE 1964',256,461,29,360);
    } else {
      for(let j=0;j<15;j++)for(const n of [21,491]){
        dot(18+j*34,n,8,gold);dot(n,18+j*34,8,gold);
      }
      text('新宿',256,145,121,419);text('名画座',256,288,122,406,gold);
      text('NOW SHOWING',256,416,44,405);
    }
  });
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}

// A facade is a quad on a surveyed wall. Batch these by neighbourhood
// rather than issuing one draw call for every sign.
function fronts(scene,props,map,world) {
  const atlas=shopArt(),cells=new Map();
  const material=new T.MeshBasicMaterial({map:atlas});
  function panel(x,y,z,w,h,a,[u,v,du,dv]){
    const key=Math.floor(x/260)*64+Math.floor(z/260);
    if(!cells.has(key))cells.set(key,{points:[],uv:[],idx:[]});
    const {points,uv,idx}=cells.get(key),base=points.length/3;
    const dx=Math.cos(a)*w/2,dz=-Math.sin(a)*w/2;
    for(const [r,s] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      points.push(x+dx*r,y+h*s/2,z+dz*r);
      uv.push((u+(r<0?1:du-1))/2048,1-(v+(s<0?dv-1:1))/2048);
    }
    idx.push(base,base+1,base+2,base,base+2,base+3);
  }
  for(const [height,r,name] of map.buildings) {
    if(height<6.5 || name==='fixture'||name==='cocoon')continue;
    for(let j=0;j<r.length;j+=2){
      const next=(j+2)%r.length;
      const dx=r[next]-r[j],dz=r[next+1]-r[j+1];
      const w=Math.hypot(dx,dz);
      if(w<5.6 || w>87)continue;
      const x=r[j]+dx/2,z=r[j+1]+dz/2;
      const kabuki=x>35&&x<305&&z<-322&&z>-635;
      const east=x>106&&x<448&&z<0&&z>-357;
      const west=x<-145&&x>-474&&z<-3&&z>-325;
      if(!(east||kabuki||west))continue;
      const a=Math.atan2(-dz,dx),cs=dx/w,sn=-dz/w;
      const {pos,slab}=props.local(x,z,a);
      // Doors need to face a street, not a wall in the next plot.
      if(world.ground(x+sn*2.8,z+cs*2.8,.45)>1 ||
        world.ground(x+sn*.72,z+cs*.72,.16)>1 ||
        world.ground(x-sn*.35,z-cs*.35)<height-.1)continue;
      const seed=Math.abs(Math.round(319.4*x+477.1*z));
      const gate=kabuki&&x<131&&z>-449;
      const square=east&&x<143&&z>-276&&z<-109;
      if(!gate&&!square&&seed%10>=(west?3:6))continue;
      const tenants=Math.max(1,Math.round(w/10.6)),front=w/tenants;
      for(let k=0;k<tenants;k++) {
        const shop=(seed+k*7)%shops.length,mid=front*(k+.5)-w*.5;
        const [tx,,tz]=pos(mid,0,1.2);
        if(world.ground(tx,tz,.3)>1)continue;
        const col=parseInt(shops[shop][2].slice(1),16);
        panel(...pos(mid,2.46,.095),front-.045,4.9,a,shopUV(shop));
        slab(mid,4.97,.17,front,.18,.46,0xede5d7);
        slab(mid,3.54,.38,front-.1,.17,.95,col);
        slab(mid,3.45,.71,front-.14,.083,.23,0xffde94);
        slab(mid-front*.5+.075,1.79,.12,.17,3.58,.33,0x364858);
        if((gate||square)&&k===0) {
          for(const side of [-1,1]){
            const f=mid+side*(front*.5-.42);
            slab(f,3.19,.73,.06,.49,.06,0x303949);
            props.puff(...pos(f,2.72,.73),.25,.39,.25,side>0?0xff6031:0xffd36c);
            slab(f,2.35,.73,.21,.089,.21,0x4e2f24);
          }
        }
      }
      if(height<11)continue;
      if(gate||square||seed%3===0) {
        // Projecting lightboxes are visible from both directions down a street.
        const xSign=-w*.5+.71,ident=seed%16;
        const h=Math.min(height-5.35,kabuki?10:7.48);
        const y=5.15+h*.5;
        slab(xSign,y,1.04,.42,h+.18,1.86,0x32405a);
        for(const dir of [-1,1]){
          panel(...pos(xSign+.228*dir,y,1.04),1.76,h,a+dir*Math.PI/2,signUV(ident));
          slab(xSign,y+h*.35*dir,.25,.34,.21,.65,0x394853);
        }
        slab(xSign,y,1.975,.27,h,.045,0xffe899);
      }
      if((gate||square||seed%8===0)&&height>18&&w>7.7) {
        const poster=(x<100&&gate)?3:(x<131&&gate)?1:(seed>>3)%4;
        const width=Math.min(w*.73,16),h=Math.min(width*.79,height*.46);
        const y=height-h/2-1;
        slab(-w*.055,y,.26,width+.36,h+.37,.62,0x2b3846);
        panel(...pos(-w*.055,y,.599),width,h,a,posterUV(poster));
        slab(-w*.055,y+h*.5+.2,.38,width+.68,.21,1.03,0xd4d6c5);
      }
    }
  }
  for(const {points,uv,idx} of cells.values()){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    scene.add(new T.Mesh(geo,material));
  }
}

function signal(props,x,z,a) {
  const {pos,slab}=props.local(x,z,a);
  const metal=0x455664;
  slab(0,3.06,0,.17,6.12,.17,metal);
  slab(0,.54,0,.31,1.08,.31,metal);
  slab(1.5,5.53,0,3.02,.135,.17,metal);
  slab(3.12,5.55,0,2.02,.69,.53,0x2a4252);
  for(let j=-1;j<=1;j++) {
    props.puff(...pos(3.12+.63*j,5.54,.272),.23,.23,.094,j===-1?0x00eead:0x162d3b,a);
    slab(3.12+.63*j,5.85,.416,.52,.076,.44,metal);
  }
  slab(0,3.18,0,.53,1.04,.54,0x254054);
  for(const d of [-1,1])slab(.28*d,3.42,0,.019,.31,.28,0xf04735);
}

function crossings(props,map,world) {
  const {local}=props;
  const arms=new Map(),line=0xfff8e3;
  for(const [width,r] of map.roads) {
    if(width<15)continue;
    for(const [start,next] of [[0,2],[r.length-2,r.length-4]]){
      const x=r[start],z=r[start+1],dx=r[next]-x,dz=r[next+1]-z;
      if(x<-1050||x>830||z<-881||z>735||x>-190&&x<250&&z>-30&&z<480)continue;
      const key=x+','+z;
      if(!arms.has(key))arms.set(key,[]);
      arms.get(key).push({x,z,width,a:Math.atan2(-dz,dx),len:Math.hypot(dx,dz)});
    }
  }
  for(const junction of arms.values()) {
    if(junction.length<3)continue;
    for(const {x,z,width,a,len} of junction){
      if(len<36||width<18)continue;
      const edge=width*.35;
      const other=Math.max(...junction.map(r=>Math.abs(Math.sin(r.a-a))*r.width));
      if(other<13)continue;
      const d=other*.36+3.2;
      const {slab,pos}=local(x,z,a);
      for(let j=1.06-edge;j<edge-.33;j+=1.11)slab(d,.036,j,4.31,.009,.58,line);
      slab(d+4,.036,-edge/2,.38,.009,edge-.83,line);
      // A stop line and a forward arrow in the approaching lane.
      const lane=-edge*.53;
      slab(d+11,.036,lane,3.55,.01,.21,line);
      for(const k of [-1,1]){
        const [X,Y,Z]=pos(d+9.81,.036,lane+.426*k);
        props.block(X,Y,Z,1.6,.01,.22,line,a-k*.58);
      }
      const [X,,Z]=pos(d-2.54,0,-edge-.97);
      if(!world.ground(X,Z,.44))signal(props,X,Z,a-Math.PI/2);
    }
  }
  // East concourse and the crossing facing the bright Kabukicho gate.
  const east=local(103.6,-132.7,.085);
  for(let j=-4;j<=4;j++)east.slab(j*1.025,.037,0,.57,.009,3.44,line);
  for(const d of [-1,1]){
    const [ex,,ez]=east.pos(d*5.48,0,d*2.58);
    signal(props,ex,ez,.085+(d>0?Math.PI:0));
    const gate=local(86.3,-372.5,-.248);
    const [gx,,gz]=gate.pos(d*7.46,0,-d*13.62);
    signal(props,gx,gz,-.248-d*Math.PI/2);
  }
  const forecourt=local(69.8,-119.45,1.675);
  for (let i=0;i<21;i++) {
    forecourt.slab(i*5-50,.006,17.9,4.96,.01,15.92,i%2?0xdccfbc:0xe2d7c4);
    forecourt.slab(i*5-50,.014,21.54,4.94,.008,.47,0xffb031);
  }
  for(let i=-2;i<=2;i++)forecourt.slab(0,.013,18+i*3.16,105,.009,.057,0xb7abab);
  forecourt.slab(0,.024,13.95,.47,.008,15.1,0xffb031);
  for(let j=-9;j<=9;j++) {
    if(Math.abs(j-2)<2)continue;
    forecourt.slab(j*5,.408,25.61,.17,.81,.17,0x364453);
    forecourt.slab(j*5,.67,25.61,.183,.09,.183,0xf4e48b);
  }
  // The survey has two narrow, low blocks facing the East station exit.
  // Give them glass sides and wayfinding panels instead of shop windows.
  for(const [x,z,h,title] of [[86.65,-136.75,3.1,'新宿駅　東口広場'],[82.72,-176.16,3.6,'新宿駅　東口']]){
    const {slab,pos}=local(x,z,.108);
    slab(0,h/2,0,11.4,h,1.87,0x3f758a);
    slab(0,h-.47,0,11.47,.92,2.06,0x19354c);
    slab(0,h+.043,0,11.94,.17,2.57,0xe8e9df);
    for(const dir of [-1,1]){
      const angle=.108+(dir===1?0:Math.PI);
      props.label(...pos(0,h-.47,dir*1.06),7.14,.86,angle,title,'#19354c');
      slab(0,h-1.03,dir*.975,11.42,.14,.16,0x20a369);
      slab(0,.28,dir*.975,11.42,.56,.16,0xbabeba);
    }
    for(let j=-5;j<=5;j++)slab(j*1.116,(h-1)/2,0,.1,h-1,1.96,0xe4dfd5);
  }
  for(const j of [-34,-22,21,34]){
    const {slab,pos}=forecourt;
    slab(j,.305,12.67,4.86,.61,1.15,0xd2cbbb);
    slab(j,.622,12.67,4.52,.13,1.01,0x785437);
    for(let i=-2;i<=2;i++) {
      props.puff(...pos(j+i*.835,.85,12.67),.63,.42,.48,i%2?0x629746:0x8eb145);
      for(const d of [-1,1])props.puff(...pos(j+i*.839+d*.21,1.18,12.77+d*.08),
        .138,.124,.138,i%2?0xff9680:0xffce45);
    }
  }
}

export function streetDetail(scene,props,map,world) {
  fronts(scene,props,map,world);
  crossings(props,map,world);
}
