import * as T from './vendor/three.module.js';

export const guardStop={name:'新宿大ガード西',x:-106.5,z:-376.8,yaw:1.555};

// GSI road centre line (-82,-380.9) to (-45.3,-382.5) and a JR line
// (-64.2,-421) to (-49.1,-338.5) form an oblique crossing. Use a shared
// affine frame to keep the train, skew steelwork, collider and road aligned.
const road=-.0435,rail=.183,span=19.8,width=18.95,level=7.35,depth=1.58;
const end=116,grade=level/(end-span);
const at=(u,v)=>[-57+u+rail*v,-382+v+road*u];
const height=v=>Math.min(level,Math.max(0,(end-Math.abs(v))*grade));
const xyz=(u,h,v)=>{const [x,z]=at(u,v);return new T.Vector3(x,h,z);};
const rect=(l,r,a,b)=>[...at(l,a),...at(l,b),...at(r,b),...at(r,a)];
const piers=[-17.6,-6.3,6.3,17.6];
const cuts=[-end,-span,span,end];

export function prepareGuard(map) {
  const layers=map.layers??=[];
  for(let i=0;i<3;i++) {
    const a=cuts[i],b=cuts[i+1];
    const slopeZ=(height(b)-height(a))/(b-a)/(1-road*rail);
    layers.push({ring:rect(-width,width,a,b),y:height(a),depth,
      slopeZ,slopeX:-road*slopeZ,terrain:i!==1});
  }
  for(const u of piers) for(const v of [-12.4,12.4])
    map.buildings.push([level-.5,rect(u-1.03,u+1.03,v-.52,v+.52),'fixture']);
  return map;
}

// The original commuter cars now follow the same raised profile as the
// collision surfaces. Pitch each car to the heights at its two bogies.
export function guardTrains(scene) {
  const parts=[];
  function panel(x,y,z,w,h,d,col) {
    parts.push({x,y,z,w,h,d,col:new T.Color(col)});
  }
  panel(0,1.92,0,2.89,3.13,18.96,0xebece2);
  panel(0,.47,0,2.48,.88,18.6,0x305169);
  panel(0,1.45,0,2.96,.46,19.04,0x7cc138);
  panel(0,3.03,0,2.96,.22,19.04,0x7cc138);
  for(let i=-1;i<=1;i++) panel(0,3.58,i*5,1.88,.29,3.64,0x95aab3);
  for(const side of [-1,1]) {
    panel(0,2.43,side*9.49,2.67,1.56,.17,0x153b54);
    for(const i of [-1,1])panel(i,.99,side*9.49,.34,.27,.17,0xffe594);
    for(let i=-4;i<=4;i++) {
      if(i%3===0) panel(1.453*side,1.87,i*2,.06,2.62,1.92,0xb6cdd1);
      panel(1.473*side,2.32,i*2,.08,1.03,1.67,0x244c62);
      panel(1.526*side,2.32,i*2,.056,1.03,.079,0xbecfcf);
    }
  }

  const cars=5;
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),2*cars*parts.length);
  mesh.frustumCulled=false;
  const car=new T.Object3D(),piece=new T.Object3D(),mat=new T.Matrix4();
  const panels=parts.map(({x,y,z,w,h,d,col},i)=>{
    piece.position.set(x,y,z);piece.scale.set(w,h,d);piece.updateMatrix();
    const orange=col.getHex()===0x7cc138;
    for(let j=0;j<cars*2;j++)mesh.setColorAt(j*parts.length+i,
      j>=cars&&orange?new T.Color(0xe98728):col);
    return piece.matrix.clone();
  });
  scene.add(mesh);
  const scale=Math.hypot(1,rail);
  return time=>{
    for(let n=0;n<2;n++) {
      const middle=112*Math.sin(time*.152+n*2.18);
      for(let i=0;i<cars;i++) {
        const v=middle+(i-2)*19.57/scale;
        const a=height(v-7),b=height(v+7);
        car.position.copy(xyz(n?15:-15,Math.max((a+b)*.5,height(v)-.115)+.19,v));
        car.rotation.set(-Math.atan2(b-a,14*scale),Math.atan(rail),0,'YXZ');
        car.updateMatrix();
        const start=(n*cars+i)*parts.length;
        panels.forEach((m,j)=>mesh.setMatrixAt(start+j,mat.multiplyMatrices(car.matrix,m)));
      }
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
}


// Build skew boxes in one static mesh. Across a slice, both edges carry
// exactly the same rail elevation, even though they differ in world Z.
function steelwork(scene) {
  const positions=[],rgb=[];
  const green=0x4b925d,edge=0x9ec099,dark=0x193f39,slate=0x4a5659;
  function block(u1,u2,v1,v2,y1,y2,H,ink) {
    const q=[xyz(u1,y1,v1),xyz(u1,y2,v2),xyz(u2,y2,v2),xyz(u2,y1,v1)];
    q.push(...q.map(a=>a.clone().add(new T.Vector3(0,H,0))));
    const color=new T.Color(ink);
    for(const [a,b,c,d] of [[4,5,6,7],[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]) {
      for(const i of [a,b,c,a,c,d]){
        positions.push(q[i].x,q[i].y,q[i].z);
        rgb.push(color.r,color.g,color.b);
      }
    }
  }
  const slab=(u,v,w,d,y,h,ink)=>block(u-w/2,u+w/2,v-d/2,v+d/2,y,y,h,ink);
  const ways=[-154,...cuts,154];
  for(let i=0;i<ways.length-1;i++){
    const a=ways[i],b=ways[i+1],h=height(a),k=height(b);
    const strip=(u,w,y,d,ink)=>block(u-w/2,u+w/2,a,b,h+y,k+y,d,ink);
    if(a>=-end&&b<=end){
      strip(0,width*2,-depth,depth,slate);
      if(a!==-span)strip(0,width*2-.03,-level,level-.06,0x897f6f);
      for(const side of [-1,1]) {
        strip(side*width,.33,-1.58,1.98,green);
        for(const y of [-1.5,-.16,.34])strip(side*width,.56,y,.14,edge);
        strip(side*width,.13,.99,.096,edge);
      }
    }
    for(const u of [-15,-9,-3,3,9,15]){
      strip(u,3.81,.012,.045,0x735f50);
      for(const side of [-1,1])strip(u+side*.69,.139,.095,.115,0xbecacc);
      strip(u,.056,6.03,.074,0x32444b);
      strip(u,.054,6.95,.06,0x323941);
    }
  }
  // Rail ties, edge stiffeners, upper guardrails and overhead contact wires.
  for(let v=-153;v<=153;v+=1.43){
    for(const u of [-15,-9,-3,3,9,15])slab(u,v,2.67,.21,height(v)+.06,.062,0x3e3e3a);
  }
  for(let v=-114;v<=114;v+=2.12) for(const side of [-1,1]){
    slab(side*(width+.18),v,.23,.15,height(v)-1.51,1.97,green);
    slab(side*width,v,.12,.13,height(v)+.3,.77,edge);
  }
  for(const v of [-148,-117,-85,-52,-19,18,51,84,117,148]){
    const y=height(v);
    for(const s of [-1,1])slab(s*18.71,v,.27,.33,y,8.56,slate);
    for(const h of [7.69,8.31])slab(0,v,38.4,.227,y+h,.2,slate);
    for(let u=-18;u<=18;u+=1.5)slab(u,v,.09,.114,y+7.79,.6,slate);
    for(const u of [-15,-9,-3,3,9,15])slab(u,v,.073,.095,y+6.04,1.77,dark);
  }

  // Flanking abutments and two rows of piers separate sidewalks from lanes.
  for(const v of [-span,span]){
    slab(0,v,38.12,.49,0,level-.24,0x897e72);
    for(let u=-18;u<=18;u+=3){
      slab(u,v,.29,.79,0,level-.22,0xb1b3a6);
      slab(u,v,2.65,.55,.65,2.27,u%2?0x398276:0x4e718a);
    }
  }
  for(const v of [-12.4,12.4]){
    slab(0,v,37.82,1.48,5.33,.56,0x67706a);
    for(const u of piers){
      slab(u,v,2.07,1.04,.03,5.44,0xc5c3ae);
      slab(u,v,2.3,1.24,.014,1.46,0x448169);
      slab(u,v,2.44,1.41,4.61,.65,0xc2c6b8);
    }
  }
  for(let u=-17;u<18;u+=2.1)slab(u,0,.38,39.55,5.59,.32,dark);
  for(let u=-15;u<=15;u+=6)for(const v of [-16.3,-6,6,16.3])
    slab(u,v,.38,2.99,5.443,.12,0xffe9ac);
  // An under-bridge shadow darkens the asphalt without darkening the train.
  slab(0,0,38.1,23.8,.034,.011,0x2c3b4c);
  for(const j of [-1,1]){
    slab(0,j*15.73,38.1,7.47,.034,.011,0x928b85);
    slab(0,j*12,38.1,.41,.044,.022,0xd7ccaf);
    slab(0,j*15.2,38.1,.49,.044,.022,0xbf8536);
  }
  slab(0,0,37,.18,.049,.044,0xf6b448);
  for(let u=-15;u<=15;u+=8)for(const j of [-1,1])slab(u,6*j,4.12,.18,.049,.027,0xfff7e2);
  for(let v=-10.5;v<11.6;v+=1.14)slab(-33,v,5.1,.59,.05,.026,0xfffbe4);

  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
  mesh.receiveShadow=true;scene.add(mesh);
}


function intersection(props) {
  const {label,block,puff}=props;
  const avenue=-Math.atan(road),railFacing=Math.atan(rail)+Math.PI/2;
  const sign=(u,v,y,w,h,a,...rest)=>{
    const [x,z]=at(u,v);
    label(x,y,z,w,h,a,...rest);
  };
  for(const side of [-1,1]){
    const face=railFacing+(side<0?Math.PI:0);
    sign(side*19.31,0,6.64,9.1,.96,face,'新 宿 大 ガ ー ド','#295039','#f9f4d8');
    for(const z of [-12.4,12.4]){
      const p=xyz(side*18.66,0,z);
      for(let i=0;i<8;i++) {
        const r=i*.39+1.52;
        block(p.x,r,p.z,1.28,.39,.43,0xedbc34,face);
        block(p.x+side*.23,r,p.z-side*.04,1.33,.185,.08,0x24353b,face,.3);
      }
    }
    const lane=side;
    const [x,z]=at(34*side,13.8*lane);
    block(x,3.86,z,.21,7.72,.21,0x465056);
    block(x,6.1,z-2.86*lane,.25,.19,6.02,0x344755);
    block(x,5.99,z-5.52*lane,.54,.78,2.4,0x18343f);
    for(let l=-1;l<=1;l++) puff(x,5.99,z-5.52*lane+l*.72,.36,.26,.26,l===side?0x18ee99:0x516267);
    block(x,7.13,z-1.51*lane,.23,1.06,5.14,0xecf0e1);
    label(x+side*.13,7.13,z-1.51*lane,5.12,1.04,side*Math.PI/2,
      side<0?'新宿大ガード西':'新宿大ガード東','#fffef4','#145790');
  }
  const corner=props.local(...at(-24,16.1),avenue+Math.PI);
  corner.slab(0,4.32,0,.26,8.66,.26,0x485563);
  corner.slab(0,7.14,0,5.35,2.26,.33,0xf1f4ef);
  corner.sign(0,7.14,.2,5.22,2.13,'新宿駅西口 ↑','#1767ac');
}

export function drawGuard(scene,props) {
  steelwork(scene);
  intersection(props);
  return guardTrains(scene);
}
