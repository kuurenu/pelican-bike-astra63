import * as T from './vendor/three.module.js';
import {crossingFrame,piers,floorOutline,toWorld} from './crossing.mjs';

// The terrain cut, slopes, bridge and original outer pavements share UVs.
// The road deck has its own triangles and never closes off the lower street.
export function makeLand(scene,map,material,size) {
  const half=size/2,points=[],uv=[],idx=[];
  function section(outline,holes=[],height=()=>0) {
    const base=points.length/3;
    const groups=[outline,...holes].map(ring=>{
      const poly=[];
      for(let i=0;i<ring.length;i+=2) {
        const x=ring[i],z=ring[i+1];
        poly.push(new T.Vector2(x,z));points.push(x,height(x,z),z);
        uv.push(.5+x/size,.5-z/size);
      }
      return poly;
    });
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(groups[0],groups.slice(1)))idx.push(base+a,base+c,base+b);
  }
  section([-half,-half,-half,half,half,half,half,-half],[floorOutline]);
  for(const {ring,y,slopeX=0,slopeZ=0,kind} of map.layers) {
    if(kind==='grade'||kind==='koshu')section(ring,[],(x,z)=>y+(x-ring[0])*slopeX+(z-ring[1])*slopeZ);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);
  mesh.receiveShadow=true;scene.add(mesh);
}
export function drawCrossing(scene,props) {
  const frame=props.local(...crossingFrame),{slab,pos,sign}=frame;
  const angle=crossingFrame[2],steel=0x527080,ivory=0xf3eeda;
  const reverse=(u,v)=>props.local(...toWorld(u,v),angle+Math.PI);
  // The retaining wall turns south at NEWoMan, leaving an open street
  // between the mall and the shops on the other side of the viaduct.
  slab(-64.13,-3.76,-55,.28,7.52,148,0x929fa5);
  slab(-37,-3.76,19.16,54.2,7.55,.32,0x8b969d);
  slab(-10.11,-3.76,74,.22,7.52,110,0x6d7f89);
  for(let i=0;i<23;i++) slab(-9.965,-3.85,21.3+i*4.82,.12,7.16,.24,steel);
  // Cast girders, expansion joints and drainage lines.
  slab(26,-.3,0,180,.58,38,0x596779);
  for(let i=-6;i<=6;i++) {
    slab(26,-.855,i*3,180,.6,.26,0x536475);
    slab(26,-1.176,i*3,180,.088,.71,0x718393);
  }
  for(const u of piers) {
    slab(u,-1.26,0,1.67,.31,37.86,0x617680);
    for(const v of [-14,0,14]) {
      slab(u,-4.39,v,1.33,6.2,1.19,0xa99f88);
      slab(u,-1.71,v,1.77,.87,1.59,0xc3c6bd);
      slab(u,-7.15,v,1.56,.73,1.45,0x515e64);
      for(const side of [-1,1])slab(u+side*.685,-5.98,v,.06,2.86,.93,0xc99967);
    }
  }
  for(let i=-15;i<26;i++) {
    slab(i*3.35,-.75,0,.12,.3,37.8,steel);
    if(i%2===0)for(const v of [-15.4,-4.5,4.5,15.4]){
      slab(i*3.35,-1.27,v,1.84,.08,.46,0xffeec2);
    }
  }
  for(const side of [-1,1]){
    slab(26,-.35,side*18.88,180,.71,.26,0xb9c0bb);
    for(const [start,end] of (side<0?[[-29,108]]:[[-10,108]])) {
      for(const y of [.32,1.24])slab((start+end)/2,y,side*18.74,end-start,.112,.106,steel);
      slab((start+end)/2,.13,side*18.74,end-start,.26,.36,0xcacdc8);
      for(let i=start;i<end;i+=.39)slab(i,.74,side*18.74,.041,1.04,.054,steel);
      for(let i=start;i<end;i+=4.68)slab(i,.61,side*18.74,.134,1.24,.15,0x475b66);
    }
    for(const n of [-6,23,52,81])props.lamp(...toWorld(n,side*14.15),angle+(side===1?Math.PI:0));
    slab(22,.015,side*15.99,175,.024,5.87,0xb0b4af);
    slab(22,.032,side*15.92,175,.014,.39,0xf8be33);
    for(let i=-64;i<107;i+=1.54)slab(i,.032,side*16,.022,.01,5.63,0x898682);
  }
  for(const [i,side] of [[-22,1],[48,-1]]) {
    slab(i,3.85,13.17*side,.2,7.7,.2,steel);
    slab(i,7.26,side*10.2,.15,.18,6.36,steel);
    const front=props.local(...toWorld(i,side*9),angle+side*Math.PI/2);
    front.slab(0,6.58,0,6.54,2.16,.26,0xe6ecee);
    front.sign(0,6.58,.143,6.4,2.07,side===1?'20   ← 初台   甲州街道':'20   四谷   新宿御苑 →','#1a5e99');
  }
  // Give the station span its own smooth asphalt, lane guides and stop
  // markings, covering the low-resolution street texture below the deck.
  const paint=0xfff5d9;
  slab(1,.026,0,130,.013,26.1,0x596f7a);
  slab(1,.041,0,130,.009,.19,0xf2a42f);
  for(const side of [-1,1]){
    slab(1,.042,side*11.5,130,.01,.17,paint);
    slab(1,.043,side*12.89,130,.071,.25,0xe1d8c2);
    for(let u=-58;u<=63;u+=8.8){
      for(const line of [3.82,7.64])slab(u,.041,line*side,4.39,.011,.164,paint);
      slab(u,.047,12.36*side,.77,.021,.43,0x273f51);
      for(let j=-2;j<=2;j++)slab(u+.132*j,.062,12.36*side,.052,.015,.41,0x839298);
    }
    // Direction of travel is east on the north half of the roadway.
    for(const center of [-46,36])for(const lane of [1.91,5.73,9.55]){
      const u=center+side*4;
      slab(u,.048,lane*side,4.32,.014,.24,paint);
      for(const branch of [-1,1]){
        const xyz=pos(u-side*1.56,.049,lane*side+branch*.415);
        props.block(...xyz,1.61,.015,.24,paint,angle-.57*branch*side);
      }
    }
    for(let u=-54;u<=60;u+=5.4){
      slab(u,.053,side*.244,.225,.024,.11,0xffdb69);
    }
  }
  for(const u of [-32,12,55]) {
    slab(u,.04,0,.13,.011,25.8,0x263944);
    slab(u+.13,.04,0,.047,.011,25.8,0x819492);
  }
  // Paved square at the base of the stairs. Darker pavers below the deck.
  slab(-26.5,-7.499,-32,45,.018,26,0xcac4b9);
  for(let u=-48;u<=-5;u+=1.31)slab(u,-7.487,-32,.022,.008,25.9,0x999999);
  for(let v=-44;v<-19;v+=1.31)slab(-26.5,-7.487,v,44,.008,.018,0x949a9d);
  slab(-16.9,-7.472,-30.2,25,.018,.48,0xf5b837);
  slab(-9,-7.472,-23,.48,.018,14.6,0xf5b837);
  slab(-20.95,-7.488,0,42,.032,38,0x747a7e);
  slab(.565,-7.476,0,13.06,.047,38,0x404d59);
  slab(-5.79,-7.469,0,.25,.051,38,0xf1e8d3);
  slab(6.92,-7.469,0,.25,.051,38,0xf1e8d3);
  for(let j=-3;j<=3;j++) {
    slab(0,-7.435,j*5,.16,.044,2.66,0xffac40);
    slab(j*1.52,-7.45,-22,.81,.05,4.27,0xfff5d5);
  }
  // Connect the lower lane to Meiji-dori with a continuous asphalt ramp.
  // Paint follows the slope rather than hovering on the upper deck.
  for(const [a,b,h,k] of [[19,39,-7.5,-7.5],[39,129,-7.5,0]]) {
    const L=Math.hypot(b-a,k-h), slope=Math.atan2(k-h,b-a);
    function strip(u,w,y,c){
      props.block(...pos(u,(h+k)/2+y,(a+b)/2),L,.032,w,c,angle-Math.PI/2,slope);
    }
    strip(-1,9.6,.021,0x536777);
    strip(-5.6,.126,.044,ivory);strip(3.58,.126,.044,ivory);
    for(let v=a+4;v<b-2;v+=7){
      const y=h+(v-a)/(b-a)*(k-h)+.044;
      props.block(...pos(-.88,y,v),3.14,.031,.115,ivory,angle-Math.PI/2,slope);
    }
  }
  // The upper concourse and broad run of stone stairs share a sloping
  // travel plane so tires follow the gradient instead of bouncing.
  slab(-58.5,-3.75,-31,11,7.5,24,0xbcc1bf);
  for(let i=0;i<48;i++) {
    const h=7.5*(1-i/48),u=-52.75+i*.5;
    slab(u,-7.5+h*.5,-31,.503,h,24,i%2?0xa8a9a9:0xb7baba);
    slab(u+.224,-7.492+h,-31,.062,.018,23.8,ivory);
    for(const d of [-41.96,-38.76,-35.8,-27.3,-19.76]){
      if(i%4===0)slab(u,-7+h,d,.082,1.1,.082,steel);
    }
  }
  const slope=Math.atan2(-7.5,24);
  for(const d of [-41.96,-38.76,-35.8,-27.3,-19.76]){
    props.block(...pos(-41,-2.66,d),25.34,.114,.132,steel,angle,slope);
    if(d<-34)props.block(...pos(-41,-3.14,d),25.15,.85,.19,0x95c3c9,angle,slope);
  }
  slab(-41,.142,-19.15,24,.46,.43,0xcecbc1);
  for(let i=0;i<21;i++)slab(-52.5+1.13*i,.72,-19.15,.067,1.23,.074,steel);
  slab(-41,1.29,-19.15,24,.095,.13,steel);
  // The paired escalators tuck under a transparent-style glazed canopy.
  props.block(...pos(-41,.51,-38.86),27,.145,7.44,0x92bdc5,angle,slope);
  for(const d of [-42.39,-35.38]){
    props.block(...pos(-41,.52,d),27,.24,.153,ivory,angle,slope);
    for(let i=0;i<5;i++){
      const u=-52+i*5.5,h=-7.5*(u+53)/24;
      slab(u,h+2.08,d,.174,4.23,.174,0x68818b);
    }
  }
  for(let j=0;j<=13;j++)slab(-53+j*1.85,4.37-j*.5781,-38.86,.12,.13,7.35,ivory);
  for(const d of [-40.36,-37.28])props.block(...pos(-41,-3.579,d),25.15,.16,2.54,0x41525c,angle,slope);
  // Flags, the southeast gate and the timber-screen tourist centre.
  const facade=props.local(...toWorld(-54.5,-31),angle+Math.PI/2);
  const gateGreen=0x148556,ink=0x173d50;
  facade.slab(0,3.1,-9,22,6.2,.6,0x29546a);
  facade.slab(0,5.18,-3.5,24,.56,12,ivory);
  facade.slab(0,5.38,2.48,24,.34,.16,ink);
  facade.slab(0,5.05,2.48,24,.18,.16,gateGreen);
  for(let j=-10;j<=10;j+=2){
    facade.slab(j,2.28,-8.62,1.86,4.18,.18,j%4?0x42687b:0x365e6f);
    facade.slab(j-.95,2.3,-8.39,.116,4.6,.42,0xa1b9bd);
    facade.slab(j,1.28,-8.48,1.87,.12,.07,0x6995a2);
    facade.slab(j,4.83,-3.4,.096,.14,11.72,0xb9bba9);
  }
  for(const j of [-10,-6,6,10]){
    facade.slab(j,2.45,-1,.32,4.9,.32,0xc7ccc5);
    facade.slab(j,.43,-1,.38,.86,.38,ink);
    facade.slab(j,2.31,-1,.34,.36,.34,gateGreen);
  }
  for(const j of [-8,-5,-2,2,5,8])for(const d of [-5.6,-1.12])
    facade.slab(j,4.78,d,1.87,.13,.44,0xffe79f);
  facade.slab(0,4.11,-.24,14.12,1.65,.18,ink);
  facade.sign(0,4.11,-.138,13.87,1.55,'JR  新宿駅   東南口','#fffdf3','#00784b');
  facade.slab(0,3.21,-6.84,21.8,1.08,.24,ink);
  facade.sign(0,3.21,-6.71,10.7,.96,'東南改札   Southeast Gate','#16364b');
  facade.sign(-8.21,3.21,-6.71,5.35,.97,'← 甲州街道・南口','#ffcc43','#172c42');
  facade.sign(8.24,3.21,-6.71,4.61,.96,'きっぷ   Tickets','#00664c');
  facade.slab(0,2.59,-6.85,21.8,.15,.3,gateGreen);
  for(let j=-6;j<=6;j++){
    const x=j*1.31;
    facade.slab(x,.57,-6.9,.45,1.14,2.31,0x778e98);
    facade.slab(x,1.16,-6.9,.49,.12,2.36,ink);
    facade.slab(x,.61,-5.71,.43,.99,.084,0x1b3847);
    facade.slab(x,1.241,-5.97,.29,.04,.35,0x7ee6e2);
    facade.slab(x,.85,-5.651,.31,.205,.052,j%4?0x69ff8a:0xff785e);
    facade.slab(x,.32,-5.645,.32,.072,.057,gateGreen);
    if(j!==6)facade.slab(x+.656,.57,-6.55,.81,.64,.12,0x287168);
  }
  for(const j of [-9.42,9.42]){
    facade.slab(j,1.18,-7.16,2.53,2.36,1.37,0xabc0ba);
    facade.slab(j,2.21,-6.42,2.53,.21,.16,gateGreen);
    for(const d of [-.57,.57]){
      facade.slab(j+d,1.44,-6.42,1.02,.85,.14,ink);
      facade.slab(j+d,1.47,-6.34,.76,.54,.04,0x74cede);
      facade.slab(j+d,.94,-6.24,1.06,.12,.55,0x49686c);
    }
  }
  // Floor tiles and the tactile strip lead from the steps to the left turn.
  for(let k=-10;k<=10;k++)facade.slab(k,.007,-3.84,.024,.009,10.55,0x818b89);
  for(let k=-8;k<=1;k++)facade.slab(0,.008,k,21.97,.009,.024,0x818b89);
  facade.slab(-.5,.021,-2.94,.45,.02,8.71,0xeeb42a);
  facade.slab(-6.15,.024,-2.78,11.71,.019,.45,0xeeb42a);
  facade.slab(-.5,.042,-2.78,.79,.021,.79,0xffcf44);
  slab(-38,-2.45,-49.35,27,11.4,.86,0x276377);
  for(let i=-50;i<-25;i+=1.43)slab(i,-2.5,-48.85,.082,11.3,.1,0x9fafae);
  sign(-37,1.83,-48.72,18,2.65,'F  L  A  G  S','#263943');
  sign(-37,-3.23,-48.72,12,1.48,'SHINJUKU   FLAGS','#eff2e7','#19364a');
  slab(-52,-4.43,.5,22,6.14,35,0x7d736e);
  // A narrow passage leads past the tourist information desk.
  for(let j=-4;j<=4;j++) {
    slab(-41.22,-4.47,j*3.7,1.3,4.94,3.04,0x1f4d60);
    slab(-41.36,-3.05,j*3.7,1.68,.15,3.07,0xd6c39d);
    slab(-41.38,-4.52,j*3.7,1.62,4.94,.088,ivory);
  }
  slab(23,-4.92,3,14,5.1,20,0x204b57);
  for(const u of [15.84,30.14]) for(let j=-6;j<13;j++)slab(u,-4.98,j,.15,4.92,.096,0xce905a);
  const desk=reverse(-26,-18.86);
  desk.slab(0,-5.49,-4.96,19.8,4.02,9.63,0x305564);
  desk.slab(0,-3.64,0,20.3,.76,.71,0xfffeed);
  desk.sign(0,-3.62,.365,16.44,.66,'ⓘ   SHINJUKU  TOURIST  INFORMATION','#f9f5e9','#344753');
  desk.slab(0,-7.23,-.07,20,.45,.42,ivory);
  for(let i=-34;i<=34;i++){
    if(i<-23||i>20&&i<32)continue;
    props.block(...desk.pos(i*.28,-5.6,.077),.115,3.39,.16,0xd49c64,angle+Math.PI,i>3&&i<17?(i%2?.22:-.22):0);
  }
  desk.sign(-2.8,-5.38,.225,6.62,1.24,'新 宿 観 光 案 内 所','#147a81');
  desk.sign(7.56,-5.52,.29,1.96,.67,'OPEN','#d14138');
  for(const u of [-28,-4]){
    slab(u,-4.76,-40.1,.16,5.48,.16,0x596774);
    slab(u,-2,-40.1,.3,1.02,.3,0xfff4ce);
    slab(u,-7.07,-40.1,2.2,.8,1.78,0xc2a990);
    for(let j=-2;j<=2;j++)props.puff(...pos(u+j*.45,-6.49,-40.1),.55,.54,.56,j%2?0x6cbd67:0x388965);
  }
  const shop=props.local(...toWorld(-16.04,-14.1),angle+Math.PI/2);
  shop.slab(0,-3.65,0,9.59,.85,.41,ivory);
  shop.sign(0,-3.65,.224,8.9,.72,'ⓘ    観光案内所    INFORMATION','#fffae8','#193851');
  for(const j of [-4,-3,-2,-1,0,1,2,3,4])shop.slab(j,-5.77,0,.072,3.44,.16,0xd7a975);
  for(const j of [-25.6,-14.7]) {
    slab(j,-7.14,-24.4,.41,.72,.41,0x3a6374);
    slab(j,-6.99,-24.4,.444,.126,.444,ivory);
  }
  // Sunset-pink ornamental cherry tree at the crossing.
  slab(-20,-5.21,-42,.42,4.58,.42,0x6e4d40);
  for(let j=0;j<7;j++)props.puff(...pos(-20+1.49*Math.cos(j*2.5),-2.35+.57*Math.cos(j),-42+1.75*Math.sin(j*2.5)),1.86,1.55,1.61,j%2?0xf6aaba:0xffcbd3);
}
