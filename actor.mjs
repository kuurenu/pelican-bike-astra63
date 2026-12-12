import * as THREE from './vendor/three.module.js';

const PI = Math.PI, TAU = PI * 2;
const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const UP = V(0,1,0);
const clamp = (n,a=0,b=1) => Math.max(a,Math.min(b,n));
const mix = (a,b,k) => a+(b-a)*k;
const damp = (a,b,k,dt) => mix(a,b,1-Math.exp(-k*dt));
const mod = (a,b) => ((a%b)+b)%b;
const INK=0x16364b, CREAM=0xfff1ce, WHITE=0xfffdf7;
const RED=0xf34c40, GOLD=0xffc33b, TEAL=0x008e9e;
const ORANGE=0xff8b27, STEEL=0xbad9dc, TIRE=0x172a39;


const surfaceMaterial=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
const materials=new Map();
function material(c) {
  if(c && c.isMaterial) return c;
  if(!materials.has(c)) materials.set(c,new THREE.MeshLambertMaterial({color:c}));
  return materials.get(c);
}
function group(parent,p=V()) {
  const g=new THREE.Group();
  g.position.copy(p);
  parent.add(g);
  return g;
}
function solid(parent,geo,c,p=V()) {
  const m=new THREE.Mesh(geo,material(c));
  m.position.copy(p);
  m.castShadow=true;
  m.receiveShadow=true;
  parent.add(m);
  return m;
}
const eggGeometry=new THREE.SphereGeometry(1,22,15);
const cubeGeometry=new THREE.BoxGeometry(1,1,1);

function oval(parent,c,p,w,h,d) {
  const m=solid(parent,eggGeometry,c,p);
  m.scale.set(w,h,d);
  return m;
}
function box(parent,c,p,w,h,d) {
  const m=solid(parent,cubeGeometry,c,p);
  m.scale.set(w,h,d);
  return m;
}
function rounded(parent,c,p,w,h,d,r=.04) {
  const s=new THREE.Shape();
  const x=w/2,y=h/2;
  r=Math.min(r,x*.94,y*.94);
  s.moveTo(-x+r,-y);
  s.lineTo(x-r,-y);
  s.quadraticCurveTo(x,-y,x,-y+r);
  s.lineTo(x,y-r);
  s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);
  s.quadraticCurveTo(-x,y,-x,y-r);
  s.lineTo(-x,-y+r);
  s.quadraticCurveTo(-x,-y,-x+r,-y);
  const geo=new THREE.ExtrudeGeometry(s,{
    depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,
    bevelSegments:2,curveSegments:5
  });
  geo.translate(0,0,-d/2);
  return solid(parent,geo,c,p);
}
function span(m,a,b,ovalScale=false) {
  const delta=b.clone().sub(a);
  const d=delta.length();
  m.position.copy(a).lerp(b,.5);
  m.scale.y=d*(ovalScale ? .5 : 1);
  if(d>.00001) m.quaternion.setFromUnitVectors(UP,delta.multiplyScalar(1/d));
  return m;
}
function rod(parent,c,a,b,r,r2=r,sides=10) {
  const m=solid(parent,new THREE.CylinderGeometry(r2,r,1,sides),c);
  return span(m,a,b);
}
function feather(parent,c,a,b,w,d=w) {
  return span(oval(parent,c,V(),w,1,d),a,b,true);
}
function ringX(parent,c,p,r,t) {
  const m=solid(parent,new THREE.TorusGeometry(r,t,8,48),c,p);
  m.rotation.y=PI/2;
  return m;
}
function curved(parent,c,ps,r) {
  const curve=new THREE.CatmullRomCurve3(ps);
  return solid(parent,new THREE.TubeGeometry(curve,Math.max(16,ps.length*3),r,8,false),c);
}

// Merge the static direct children of a model while keeping animated groups
// separate. This particularly helps the dozens of individual wheel spokes.
function combine(g) {
  const parts=g.children.filter(m=>m.isMesh && m.material.isMeshLambertMaterial);
  if(parts.length<2) return;
  const p=[],n=[],c=[],idx=[];
  const v=V(),normalMatrix=new THREE.Matrix3();
  for(const m of parts) {
    m.updateMatrix();
    normalMatrix.getNormalMatrix(m.matrix);
    const geo=m.geometry;
    const pos=geo.getAttribute('position');
    const nor=geo.getAttribute('normal');
    const col=geo.getAttribute('color');
    const start=p.length/3;
    const base=m.material.color;
    for(let i=0;i<pos.count;i++) {
      v.fromBufferAttribute(pos,i).applyMatrix4(m.matrix);
      p.push(v.x,v.y,v.z);
      if(nor) v.fromBufferAttribute(nor,i).applyMatrix3(normalMatrix).normalize();
      else v.set(0,1,0);
      n.push(v.x,v.y,v.z);
      if(col) c.push(col.getX(i)*base.r,col.getY(i)*base.g,col.getZ(i)*base.b);
      else c.push(base.r,base.g,base.b);
    }
    if(geo.index) {
      for(let i=0;i<geo.index.count;i++) idx.push(start+geo.index.getX(i));
    } else {
      for(let i=0;i<pos.count;i++) idx.push(start+i);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  geo.setIndex(idx);
  g.remove(...parts);
  solid(g,geo,surfaceMaterial);
}


export function createActor(scene) {
const contactCanvas=document.createElement('canvas');
contactCanvas.width=contactCanvas.height=128;
const sc=contactCanvas.getContext('2d');
const gradient=sc.createRadialGradient(64,64,0,64,64,64);
gradient.addColorStop(0,'rgba(255,255,255,1)');
gradient.addColorStop(.5,'rgba(255,255,255,.57)');
gradient.addColorStop(1,'rgba(255,255,255,0)');
sc.fillStyle=gradient;
sc.fillRect(0,0,128,128);
const softTexture=new THREE.CanvasTexture(contactCanvas);

function contact(parent,p,w,d,opacity=.32,color=0x502f36) {
  const m=new THREE.Mesh(
    new THREE.PlaneGeometry(w,d).rotateX(-PI/2),
    new THREE.MeshBasicMaterial({
      map:softTexture,color,transparent:true,opacity,
      depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
    })
  );
  m.position.copy(p);
  parent.add(m);
  return m;
}

const cycle=group(scene);
const bank=group(cycle);
const frameModel=group(bank);
const WY=.485,WZ=.825,CY=.55,CZ=.065,CRANK=.291;

contact(cycle,V(0,.018,0),1.48,3.13,.24);
contact(cycle,V(0,.024,WZ),.54,1.2,.45);
contact(cycle,V(0,.024,-WZ),.54,1.2,.45);

function wheel(parent,p) {
  const w=group(parent,p);
  ringX(w,TIRE,V(),.425,.060);
  for(const side of [-1,1]) {
    ringX(w,0xffedca,V(side*.046,0,0),.393,.020);
    ringX(w,0x87b9c1,V(side*.022,0,0),.358,.016);
  }
  ringX(w,0x296579,V(),.351,.014);
  rod(w,STEEL,V(-.111,0,0),V(.111,0,0),.066);
  for(const side of [-1,1]) {
    rod(w,TEAL,V(side*.080,0,0),V(side*.117,0,0),.075);
    oval(w,GOLD,V(side*.122,0,0),.021,.045,.045);
  }
  for(let i=0;i<16;i++) {
    const a=i*TAU/16;
    const side=(i%2)*2-1;
    rod(w,0xc6dadd,V(side*.061,.045*Math.sin(a+.6),.045*Math.cos(a+.6)),
      V(0,.35*Math.sin(a),.35*Math.cos(a)),.0075,.0075,5);
    if(i===2||i===10) {
      const r=box(w,0xffac31,V(0,.298*Math.sin(a),.298*Math.cos(a)),.052,.031,.105);
      r.rotation.x=-a;
    }
  }
  combine(w);
  return w;
}

const rearWheel=wheel(bank,V(0,WY,WZ));
const frontFork=group(bank,V(0,WY,-WZ));
const frontWheel=wheel(frontFork,V());

const B=V(0,CY,CZ);
const seatJoint=V(0,1.225,.284);
const headTop=V(0,1.24,-.643);
const headBottom=V(0,.975,-.713);

rod(frameModel,TEAL,B,seatJoint,.067,.059);
rod(frameModel,TEAL,B,headBottom,.078,.072);
rod(frameModel,TEAL,seatJoint,headTop,.056,.055);
rod(frameModel,0x0caab1,headBottom,headTop,.077);
rod(frameModel,CREAM,V(0,1.10,-.682),V(0,1.19,-.657),.080);
rod(frameModel,CREAM,B.clone().lerp(headBottom,.52),B.clone().lerp(headBottom,.67),.080);
rod(frameModel,RED,B.clone().lerp(headBottom,.49),B.clone().lerp(headBottom,.525),.081);

for(const side of [-1,1]) {
  const hub=V(side*.104,WY,WZ);
  rod(frameModel,TEAL,hub,V(side*.067,CY,CZ),.032);
  rod(frameModel,TEAL,hub,V(side*.042,1.21,.284),.030);
  rod(frameModel,0x477987,V(side*.119,WY,WZ),V(side*.14,1.045,.97),.018);
  rod(frameModel,0x477987,V(side*.137,1.045,1.13),V(side*.137,1.045,.47),.023);
}
rod(frameModel,INK,V(-.14,1.045,1.13),V(.14,1.045,1.13),.025);
rod(frameModel,INK,V(-.14,1.045,.47),V(.14,1.045,.47),.025);
rounded(frameModel,0xbc2e35,V(0,1.064,1.14),.204,.105,.044,.024);
box(frameModel,0xff7c57,V(0,1.071,1.17),.155,.046,.018);

const guardPoints=[];
for(let i=0;i<=12;i++) {
  const a=mix(-.99,1.27,i/12);
  guardPoints.push(V(0,WY+.519*Math.cos(a),WZ+.519*Math.sin(a)));
}
curved(frameModel,0x087a8a,guardPoints,.031);

rod(frameModel,STEEL,seatJoint,V(0,1.38,.316),.046);
oval(frameModel,0xb47848,V(0,1.372,.295),.226,.084,.291);
oval(frameModel,0x253749,V(0,1.405,.294),.23,.084,.29);
oval(frameModel,0x253749,V(0,1.389,.133),.13,.064,.21);
rod(frameModel,INK,V(-.20,CY,CZ),V(.20,CY,CZ),.083);

// Rear sprocket and the two runs of the chain.
ringX(frameModel,0x405461,V(.147,WY,WZ),.089,.017);
rod(frameModel,0x344555,V(.172,CY+.193,CZ),V(.147,WY+.086,WZ),.014);
rod(frameModel,0x344555,V(.172,CY-.194,CZ),V(.147,WY-.086,WZ),.014);
combine(frameModel);

// Steering fork, handlebars, brass bell and headlamp.
for(const side of [-1,1]) {
  curved(frontFork,0x06a1aa,[
    V(side*.105,0,0),V(side*.104,.23,.027),
    V(side*.076,.395,.093),V(0,.51,.133)
  ],.035);
}
rod(frontFork,STEEL,V(0,.72,.183),V(0,.988,.224),.043);
rod(frontFork,INK,V(0,.981,.22),V(0,1.055,.108),.050);
curved(frontFork,STEEL,[
  V(-.56,1.061,.364),V(-.485,1.078,.21),V(-.32,1.071,.115),
  V(0,1.055,.107),V(.32,1.071,.115),V(.485,1.078,.21),V(.56,1.061,.364)
],.032);
for(const side of [-1,1]) {
  rod(frontFork,INK,V(side*.493,1.075,.217),V(side*.565,1.06,.394),.055);
  oval(frontFork,0xf2af3f,V(side*.565,1.06,.394),.052,.055,.036);
  rod(frontFork,0x476370,V(side*.454,1.042,.21),V(side*.547,.968,.292),.017);
}
rod(frontFork,INK,V(0,.85,.193),V(0,.846,.014),.025);
oval(frontFork,0x1b5267,V(0,.864,-.016),.123,.122,.112);
oval(frontFork,0xffedac,V(0,.865,-.114),.10,.10,.035);
rod(frontFork,INK,V(.328,1.075,.151),V(.328,1.162,.151),.026);
oval(frontFork,GOLD,V(.328,1.167,.151),.102,.07,.097);
oval(frontFork,0xffeb92,V(.341,1.213,.134),.047,.026,.051);
combine(frontFork);

const drive=group(bank,V(0,CY,CZ));
ringX(drive,INK,V(.174,0,0),.195,.022);
ringX(drive,STEEL,V(.19,0,0),.16,.014);
for(let i=0;i<5;i++) {
  const a=i*TAU/5;
  rod(drive,0x486576,V(.18,0,0),V(.18,.187*Math.cos(a),.187*Math.sin(a)),.019);
}
for(const side of [-1,1]) {
  rod(drive,0x2d485c,V(side*.205,0,0),V(side*.245,side*CRANK,0),.034,.027);
  rod(drive,STEEL,V(side*.243,side*CRANK,0),V(side*.365,side*CRANK,0),.027);
}
combine(drive);

const pelican=group(bank);
const legs=[];
for(const side of [-1,1]) {
  const upper=rod(bank,0xf19a28,V(),V(0,1,0),.092,.073);
  const pant=oval(bank,0xfff9eb,V(),.139,1,.146);
  const knee=oval(bank,0xf4a032,V(),.093,.098,.093);
  const shin=rod(bank,0xf39825,V(),V(0,1,0),.071,.057);
  const ankle=oval(bank,0xffb62d,V(),.076,.083,.074);
  const foot=group(bank);

  const pedal=group(foot);
  box(pedal,0x193b4d,V(),.259,.051,.120);
  box(pedal,0xffcb49,V(side*.135,.002,.003),.015,.032,.10);
  oval(foot,0xffa126,V(0,.097,.047),.099,.083,.134);
  oval(foot,0xffb42c,V(0,.072,-.055),.148,.060,.179);

  // A broad, unmistakably webbed orange foot.
  for(let j=-1;j<=1;j++) {
    const toe=oval(foot,0xffb931,V(j*.101,.069,-.163+Math.abs(j)*.025),
      .061,.052,.126-Math.abs(j)*.016);
    toe.rotation.y=-j*.25;
  }
  combine(foot);
  legs.push({side,pedal,upper,pant,knee,shin,ankle,foot});
}

// Round white torso, neck and tail plumage.
oval(pelican,0xfff9ee,V(0,1.926,.214),.525,.569,.679);
oval(pelican,WHITE,V(0,2.119,.012),.445,.495,.46);
oval(pelican,WHITE,V(0,2.373,-.121),.345,.482,.352);
oval(pelican,WHITE,V(0,2.652,-.182),.292,.489,.302);
for(let j=-2;j<=2;j++) {
  feather(pelican,j===0 ? WHITE : 0xeeeede,
    V(j*.069,1.718,.56),V(j*.159,1.731-Math.abs(j)*.055,1.156-Math.abs(j)*.065),
    .10,.087);
}

const folded=group(pelican);
// Folded wings reach forward to their respective handlebar grips.
for(const side of [-1,1]) {
  feather(folded,0xdce0db,V(side*.365,2.178,.401),
    V(side*.514,1.795,-.127),.214,.260);
  feather(folded,WHITE,V(side*.369,2.256,.335),
    V(side*.554,1.715,-.283),.202,.225);

  for(let j=0;j<3;j++) {
    feather(folded,j===0 ? 0x29485b : 0x19394e,
      V(side*(.455+j*.036),1.958-j*.036,-.024+j*.049),
      V(side*(.47+j*.041),1.54+j*.018,-.539+j*.043),
      .101,.107);
  }
  feather(folded,0xfff9ed,V(side*.48,2.081,.215),
    V(side*.603,1.792,-.259),.123,.159);
  oval(folded,0x1c3c51,V(side*.546,1.566,-.496),.102,.088,.113);
}

combine(folded);
// Small postal satchel and shoulder straps.
for(const side of [-1,1]) {
  curved(pelican,0x92512f,[
    V(side*.249,2.245,.743),V(side*.301,2.357,.51),
    V(side*.278,2.414,.25),V(side*.292,2.321,-.055)
  ],.046);
}
const bag=group(pelican,V(0,1.939,.836));
bag.rotation.x=-.14;
rounded(bag,0x11435b,V(),.69,.503,.235,.095);
rounded(bag,0x138b96,V(0,.095,.135),.684,.272,.052,.066);
rounded(bag,0x1b687c,V(0,-.122,.124),.624,.159,.028,.034);
rounded(bag,0xffefd0,V(0,.044,.174),.372,.229,.027,.021);
rod(bag,0xc57f47,V(-.175,.134,.194),V(0,.013,.202),.012);
rod(bag,0xc57f47,V(.175,.134,.194),V(0,.013,.202),.012);
oval(bag,RED,V(0,.012,.207),.044,.044,.015);
for(const side of [-1,1]) {
  rounded(bag,0xc98542,V(side*.251,-.062,.166),.073,.20,.029,.014);
  box(bag,GOLD,V(side*.251,-.091,.191),.092,.073,.016);
}
combine(bag);

// Bright courier scarf.
oval(pelican,0xe33d38,V(0,2.403,-.123),.365,.101,.359);
oval(pelican,0xff5947,V(0,2.456,-.138),.354,.082,.342);
oval(pelican,RED,V(-.172,2.423,.189),.136,.124,.117);
combine(pelican);

function makeScarfTail(length,width,startY,offset) {
  const n=14;
  const geo=new THREE.BufferGeometry();
  const positions=new Float32Array((n+1)*2*3);
  const colors=[],indices=[];
  for(let i=0;i<=n;i++) {
    const color=new THREE.Color(i===n-2 ? 0xffdb86 : i%2 ? 0xf64337 : 0xff5a43);
    for(let j=0;j<2;j++) colors.push(color.r,color.g,color.b);
    if(i<n) {
      const a=i*2;
      indices.push(a,a+2,a+1,a+1,a+2,a+3);
    }
  }
  geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  const m=solid(pelican,geo,surfaceMaterial);
  m.frustumCulled=false;
  return (time,speed)=>{
    const pos=geo.getAttribute('position');
    for(let i=0;i<=n;i++) {
      const t=i/n;
      const wave=Math.sin(t*7.1-time*(4.2+speed*5)+offset);
      const x=-.181-(.25+offset*.15)*t+.068*t*wave;
      const z=.196+length*t*(.91+speed*.24);
      const y=startY+t*(-.106+speed*.22)+.073*t*wave;
      const w=width*(1-.35*t);
      pos.setXYZ(2*i,x-w*.24,y-w*.5,z+.017);
      pos.setXYZ(2*i+1,x+w*.24,y+w*.5,z-.017);
    }
    pos.needsUpdate=true;
    geo.computeVertexNormals();
  };
}
const scarfTails=[
  makeScarfTail(1.18,.19,2.457,0),
  makeScarfTail(.83,.15,2.37,1)
];

// Head and swept-back crown feathers.
const head=group(pelican,V(0,2.965,-.204));
oval(head,WHITE,V(),.486,.486,.511);
oval(head,0xfffaed,V(0,-.135,-.082),.461,.371,.429);
feather(head,WHITE,V(-.12,.29,.08),V(-.12,.56,.511),.079,.122);
feather(head,WHITE,V(.035,.325,.035),V(.028,.525,.609),.101,.128);
feather(head,0xfff6e8,V(.155,.245,.095),V(.15,.426,.487),.081,.118);

// A lofted cross-section produces a long flat upper mandible, a bulging
// pelican pouch, a dark smile line, and a small downward hook at the tip.
function bill(parent,sections,topColor,bottomColor) {
  const geo=new THREE.BufferGeometry(),pos=[],cols=[],indices=[];
  const sides=24;
  for(let i=0;i<sections.length;i++) {
    const [z,y,rx,ry]=sections[i];
    for(let j=0;j<sides;j++) {
      const a=j*TAU/sides;
      pos.push(Math.cos(a)*rx,y+Math.sin(a)*ry,z);
      const c=new THREE.Color(bottomColor).lerp(
        new THREE.Color(topColor),.5+.5*Math.sin(a)
      );
      cols.push(c.r,c.g,c.b);
      if(i<sections.length-1) {
        const a0=i*sides+j,a1=i*sides+(j+1)%sides;
        indices.push(a0,a0+sides,a1+sides,a0,a1+sides,a1);
      }
    }
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return solid(parent,geo,surfaceMaterial);
}
bill(head,[
  [-.105,-.164,.009,.009],
  [-.216,-.218,.302,.152],
  [-.363,-.289,.359,.221],
  [-.575,-.352,.357,.265],
  [-.822,-.373,.317,.266],
  [-1.056,-.336,.267,.213],
  [-1.290,-.273,.198,.135],
  [-1.482,-.212,.103,.064],
  [-1.565,-.171,.008,.008]
],0xffb632,0xed622d);

bill(head,[
  [-.170,-.055,.022,.008],
  [-.257,-.056,.336,.023],
  [-.409,-.071,.371,.023],
  [-.637,-.087,.354,.023],
  [-.896,-.104,.310,.022],
  [-1.163,-.126,.242,.021],
  [-1.405,-.144,.154,.019],
  [-1.539,-.158,.048,.013]
],0x803c2c,0x843726);

bill(head,[
  [-.118,-.033,.009,.009],
  [-.236,.004,.294,.073],
  [-.367,.017,.362,.092],
  [-.625,.005,.354,.093],
  [-.903,-.008,.309,.090],
  [-1.174,-.035,.242,.085],
  [-1.406,-.071,.152,.073],
  [-1.532,-.116,.088,.061],
  [-1.584,-.184,.040,.053],
  [-1.598,-.222,.005,.006]
],0xffdf59,0xff9b28);

for(const side of [-1,1]) {
  const nostril=oval(head,0x9f5428,V(side*.222,.069,-.582),.026,.015,.071);
  nostril.rotation.y=side*.24;
  oval(head,0xffb781,V(side*.435,-.103,-.125),.033,.075,.107);
}
combine(head);

const eyes=[];
for(const side of [-1,1]) {
  const eye=group(head,V(side*.362,.106,-.226));
  eye.rotation.y=side*2.125;
  oval(eye,0xffbc41,V(),.153,.18,.063);
  oval(eye,0xfffcf3,V(0,.004,.038),.136,.16,.064);
  oval(eye,0x122d40,V(0,.003,.093),.105,.133,.066);
  oval(eye,0xffffff,V(-.034,.052,.152),.033,.037,.015);
  oval(eye,0xbddfe7,V(.034,-.045,.153),.014,.014,.009);
  combine(eye);
  eyes.push(eye);
}

// ---------------------------------------------------------------------------
const letterTemplate=new THREE.Group();
rounded(letterTemplate,0xe48b29,V(),1.13,.78,.12,.11);
rounded(letterTemplate,0xffcf4a,V(0,.013,.057),1.045,.70,.063,.075);
rounded(letterTemplate,0xfff0b1,V(0,.014,.102),.943,.586,.026,.054);
for(const side of [-1,1]) {
  rod(letterTemplate,0xd99035,V(side*.437,.253,.131),V(0,-.074,.137),.027);
  rod(letterTemplate,0xeab150,V(side*.437,-.245,.129),V(side*.144,.009,.134),.019);
}
oval(letterTemplate,0xe84838,V(0,-.066,.145),.133,.133,.032);
oval(letterTemplate,0xff8a62,V(-.025,-.028,.175),.053,.034,.012);
for(const side of [-1,1]) {
  for(let j=0;j<2;j++) {
    feather(letterTemplate,0xfff6da,V(side*.47,.032-j*.088,0),
      V(side*(.83-j*.103),.18-j*.19,.01),.071,.046);
  }
}
combine(letterTemplate);


let bellMotion=0;
// Tiny synthesized sounds. No audio file downloads or autoplay.
let audio=null;
function unlockAudio() {
  try {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio) return;
    if(!audio) audio=new Audio();
    if(audio.state==='suspended') audio.resume().catch(()=>{});
  } catch (_) {}
}
function tone(hz,duration,volume=.045,delay=0,type='sine',end=hz) {
  if(!audio||audio.state!=='running') return;
  const atTime=audio.currentTime+delay;
  const osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(hz,atTime);
  osc.frequency.exponentialRampToValueAtTime(end,atTime+duration);
  gain.gain.setValueAtTime(.0001,atTime);
  gain.gain.exponentialRampToValueAtTime(volume,atTime+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,atTime+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(atTime);
  osc.stop(atTime+duration+.02);
}
function ringBell() {
  bellMotion=1;
  for(const delay of [0,.14]) {
    tone(1175,.62,.050,delay);
    tone(1760,.42,.019,delay);
    tone(2360,.32,.009,delay);
  }
}

// The same torso, scarf and head travel in all three poses. Shoulders and
// wrists rotate independently so the primaries trail the downstroke.
const wings=[];
for (const side of [-1,1]) {
  const rest=group(pelican,V(side*.41,2.16,.12));
  oval(rest,0xfff9ec,V(side*.068,-.22,.16),.19,.39,.55);
  for(let i=0;i<4;i++) feather(rest,i===3?INK:0xedece1,
    V(side*.102,-.047*i,.08),V(side*.132,-.3-.101*i,.83-i*.09),.127,.11);
  combine(rest);
  const shoulder=group(bank), wrist=group(shoulder,V(side*1.13,0,0));
  oval(shoulder,0xfff7e5,V(side*.51,0,.05),.78,.171,.48);
  oval(wrist,WHITE,V(side*.37,0,.03),.73,.115,.35);
  for(let i=0;i<7;i++) {
    const x=side*(i*.154+.07);
    feather(shoulder,i%2===0?WHITE:0xece9db,V(x,.054,.02),V(x+side*.21,-.04,.77-i*.025),.178,.10);
    feather(wrist,i<2?0x335369:INK,V(side*(.27+i*.071),-.025,-.19+.051*i),
      V(side*(1.54-.13*i),-.045,.087+i*.118),.135,.069);
  }
  for(let i=0;i<5;i++) feather(wrist,i%2?0xf5f2e5:WHITE,V(side*.25,.02,-.22+.095*i),
    V(side*(1.15-i*.118),.029,-.042+i*.121),.177,.09);
  combine(shoulder); combine(wrist);
  wings.push({side,rest,shoulder,wrist});
}

let lean=0;
function update(r,elapsed,dt,hero) {
  const air=r.mode==='fly',bike=r.mode==='bike',walk=r.mode==='walk';
  const velocity=clamp(Math.abs(r.speed)/(air?37:walk?4.2:15));
  const crank=r.distance/(bike?1.13:.26);
  const intro=air?0:1-clamp(velocity*4);
  const stroke=elapsed*(5.2)+.18*Math.sin(elapsed*1.5);
  const bob=Math.sin(elapsed*2.45)*.013+(walk?.074*Math.cos(crank*2)*velocity:
    air?.091*Math.cos(stroke):.021*Math.cos(crank*2)*velocity);
  cycle.position.set(r.x,r.y+.008,r.z);
  cycle.rotation.y=-r.yaw;
  for(const m of [frameModel,rearWheel,frontFork,drive,folded]) m.visible=bike;
  for(const m of cycle.children) if(m!==bank) m.visible=!r.falling&&(bike||(walk&&m.position.z===0));
  bank.rotation.x=damp(bank.rotation.x,r.falling?Math.min(.24,-r.verticalSpeed*.012):r.grade,18,dt);
  lean=damp(lean,r.steer*(air?.44:bike?.18:.074)*clamp(velocity*1.55),7.6,dt);
  bank.rotation.z=-lean+(walk?.072:.014)*Math.sin(crank)*velocity;
  rearWheel.rotation.x=frontWheel.rotation.x=-r.distance/.485;
  drive.rotation.x=-crank;
  frontFork.rotation.y=-r.steer*.165;
  pelican.rotation.x=air?-.86+r.verticalSpeed*.008:-velocity*(walk?.089:.018);
  pelican.rotation.z=.014*Math.sin(crank)*velocity;
  const center=V(0,1.93,.21).applyQuaternion(pelican.quaternion);
  pelican.position.set(0,(air?1.06:walk?1.066:1.93)+bob,air?0:walk?.02:.21).sub(center);
  for (const {rest,shoulder,wrist,side} of wings) {
    rest.visible=walk;
    rest.rotation.x=side*Math.sin(crank)*velocity*.32;
    shoulder.visible=air;
    shoulder.position.set(side*.318,1.21+bob,-.13);
    shoulder.rotation.z=side*(.16+(.53-.26*velocity)*Math.sin(stroke));
    wrist.rotation.z=side*(-.14+.42*Math.sin(stroke-.93));
  }
  for(const leg of legs) {
    const side=leg.side,step=side*Math.sin(crank);
    leg.pedal.visible=bike;
    const py=air?.68+bob:walk?.015+Math.max(0,side*Math.cos(crank))*.23*velocity:CY+side*CRANK*Math.cos(crank);
    const pz=air?.91:walk?-step*.365*velocity:CZ-CRANK*step;
    const x=side*(bike?.318:.23);
    leg.foot.position.set(x,py,pz);
    leg.foot.rotation.x=air?1.3:.077*step*(walk?velocity:1);
    const hip=air?V(x,.95+bob,.27):walk?V(x,.83+bob,.1):V(side*.293,1.606+bob,.226);
    const ankle=V(x,py+.132,pz+.082);
    const dy=ankle.y-hip.y,dz=ankle.z-hip.z;
    const d=Math.max(.001,Math.hypot(dy,dz));
    const length=bike?.678:.425;
    const offset=Math.sqrt(Math.max(0,length*length-d*d*.25));
    const knee=V(side*(bike?.38:.255),
      (hip.y+ankle.y)*.5-dz/d*offset,
      (hip.z+ankle.z)*.5+dy/d*offset);
    span(leg.upper,hip,knee);
    span(leg.pant,hip.clone().add(V(0,.115,0)),hip.clone().lerp(knee,.76),true);
    span(leg.shin,knee,ankle);
    leg.knee.position.copy(knee);
    leg.ankle.position.copy(ankle);
  }
  const look=-.195-.53*intro-.13*Math.sin(elapsed*.84)
    -.24*r.steer-.13*Math.sin(elapsed*.31)*velocity;
  head.rotation.order='YXZ';
  head.rotation.y=mix(look,.91+.095*Math.sin(elapsed*1.2),hero);
  head.rotation.x=(air?.82-r.verticalSpeed*.005:0)-.034+.055*Math.sin(elapsed*1.92)
    +.025*Math.cos(crank*2)*velocity+.16*bellMotion;
  head.rotation.z=.073*intro+.045*Math.sin(elapsed*1.53)+lean*.28;
  head.position.y=2.965+.015*Math.sin(elapsed*2.45+.56);
  const blinkPhase=mod(elapsed+1.58,4.31);
  const blink=blinkPhase<.16 ? Math.max(.045,1-Math.sin(PI*blinkPhase/.16)) : 1;
  for(const eye of eyes) eye.scale.y=blink;
  scarfTails.forEach(update=>update(elapsed,velocity));

  bellMotion=Math.max(0,bellMotion-dt*3.7);
}
function chime() {
  tone(784,.27,.044);
  tone(1046,.42,.04,.075);
  tone(1568,.42,.036,.15);
}
return {cycle,letterTemplate,update,unlockAudio,ringBell,chime};
}
