import * as T from './vendor/three.module.js';
import {drawDori} from './shinjuku-dori.mjs';
import {drawYoyogi} from './yoyogi.mjs';
import {drawGarden,inGarden} from './garden.mjs';
import {drawEast} from './east-station.mjs';
import {drawWest} from './west.mjs';
import * as northSide from './north.mjs';
import {drawOuter} from './outer.mjs';
import {drawGuard} from './oguard.mjs';
import {makeLand,drawCrossing} from './crossing-art.mjs';
import {terrainAt,toLocal} from './crossing.mjs';
import {drawSouth} from './south-art.mjs';
import {streetDetail} from './street-detail.mjs?v=3';
import {parks,entrances,gatePose,taxis} from './district.mjs?v=3';

const pi=Math.PI;
const vec=(...p)=>new T.Vector3(...p);
const color=c=>new T.Color(c);
let seed=731;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const pick=a=>a[Math.floor(random()*a.length)];
const canvas=(w,h)=>{
  const element=document.createElement('canvas');
  element.width=w; element.height=h;
  return element.getContext('2d');
};
function texture(ctx) {
  const tex=new T.CanvasTexture(ctx.canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function path(g,points) {
  g.beginPath(); g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2) g.lineTo(points[i],points[i+1]);
}

// Bake the thousands of road and track sections into one map. The station's
// paving, road paint, curbs and signs get their own close-up geometry.
function ground(scene,map) {
  const size=3456;
  const g=canvas(4096,4096);
  g.scale(4096/size,4096/size);g.translate(size/2,size/2);
  g.fillStyle='#d2c6b2';g.fillRect(-size/2,-size/2,size,size);
  g.lineCap='round'; g.lineJoin='round';
  for(const park of parks) {
    path(g,park);g.fillStyle='#8dcd72';g.fill();
  }
  for(const [x,z,a,b] of [[-1019,-22,39,20]]) {
    g.beginPath();g.ellipse(x,z,a,b,-.4,0,pi*2);
    g.strokeStyle='#ffeca6';g.lineWidth=6; g.stroke();g.fillStyle='#43cacc';g.fill();
  }
  for(const lake of map.ponds) {
    g.beginPath();
    for(const ring of lake) {
      g.moveTo(ring[0],ring[1]);
      for(let j=2;j<ring.length;j+=2)g.lineTo(ring[j],ring[j+1]);
      g.closePath();
    }
    g.strokeStyle='#e2d196';g.lineWidth=3.4;g.stroke();
    g.fillStyle='#43babe';g.fill('evenodd');
  }
  function stroke(line,width,c) {
    path(g,line); g.lineWidth=width;g.strokeStyle=c;g.stroke();
  }
  for(const r of map.rails) stroke(r,5,'#a28e84');
  for(const r of map.rails) {
    g.setLineDash([.6,1.4]);stroke(r,3.65,'#6e6464');g.setLineDash([]);
    stroke(r,2.3,'#f7dbb0');stroke(r,1.2,'#6d6571');
  }
  const roads=map.roads.slice().sort((a,b)=>a[0]-b[0]);
  const lane=w=>w>12?w*.70:w*.82;
  for(const [w,r] of roads) if(w>5) stroke(r,w+2,'#f5e2c0');
  for(const [w,r] of roads) stroke(r,lane(w)+1.7,'#c1b9ab');
  for(const [w,r] of roads) stroke(r,lane(w)+.96,'#fff7de');
  for(const [w,r] of roads) stroke(r,lane(w),w>5?'#637c8b':'#95a3a5');
  // Crisp road paint stays at street level even when viewed from a wheel.
  // One indexed mesh holds the lines for the entire district.
  const points=[],rgb=[],idx=[];
  const white=color(0xfff8df),gold=color(0xffb438);
  for(const [w,r] of roads) if(w>=9) {
    let distance=0;
    for(let j=2;j<r.length;j+=2) {
      const x=r[j-2],z=r[j-1],dx=r[j]-x,dz=r[j+1]-z;
      const len=Math.hypot(dx,dz);
      if(len<.02) continue;
      const [u,v]=toLocal(x+dx/2,z+dz/2);
      // This section has dedicated paint on the bridge. Avoid overlapping
      // lane guides at a distance, where the depth buffer loses precision.
      if(u>=-64&&u<=66&&Math.abs(v)<13)continue;
      if(Math.abs(v)>18&&terrainAt(x+dx/2,z+dz/2)<0)continue;
      const c=dx/len,s=dz/len;
      function line(start,end,offset,width,ink) {
        const n=points.length/3;
        for(const [i,k] of [[start,-1],[start,1],[end,1],[end,-1]]) {
          const a=offset+width*k*.5;
          points.push(x+i*c-s*a,.023,z+i*s+c*a);
          rgb.push(ink.r,ink.g,ink.b);
        }
        idx.push(n,n+1,n+2,n,n+2,n+3);
      }
      if(w>=12) line(0,len,0,.19,gold);
      if(len>8) {
        for(const side of [-1,1]) {
          line(.62,len-.62,side*(lane(w)*.5-.68),.16,white);
          if(w>19) for(let n=-(distance%9);n<len;n+=9) {
            if(n+4.1>0) line(Math.max(n,0),Math.min(n+4.1,len),side*lane(w)*.255,.22,white);
          }
        }
      }
      distance+=len;
    }
  }
  const paint=new T.BufferGeometry();
  paint.setAttribute('position',new T.Float32BufferAttribute(points,3));
  paint.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  paint.setIndex(idx);
  const markings=new T.Mesh(paint,new T.MeshBasicMaterial({
    vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }));
  scene.add(markings);
  g.globalAlpha=.17;
  g.fillStyle='#273759';
  for(const [h,r,name] of map.buildings) {
    if(name==='fixture'||name==='cocoon') continue;
    g.save();g.translate(-Math.min(17,h*.31),-Math.min(10,h*.17));
    path(g,r);g.fill();g.restore();
  }
  g.globalAlpha=1;
  const mat=new T.MeshLambertMaterial({map:texture(g)});
  makeLand(scene,map,mat,size);
}

// The facade atlas repeats only architecture. Names are drawn once on
// the street-facing side of a mapped commercial building in street-detail.
const styles=[
 ['#eee4d5','#487a90'], ['#c7b7a9','#506976'], ['#eee8d3','#486477'],
 ['#ab6952','#384e5e'], ['#d3d2c6','#568593'], ['#9cb4bf','#356383'],
 ['#315879','#388caa'], ['#d8d7d3','#637982'], ['#b38e7c','#494e5d'],
 ['#9fa3a5','#43505b'], ['#eed7ae','#446874'], ['#d4dbdb','#416573'],
 ['#e9e7da','#496478'], ['#989298','#3b647e'], ['#876957','#293f51']
];
const strips=styles.length+1, floor=64;
function facades() {
  const c=canvas(384,strips*floor*8);
  styles.forEach(([wall,glass],index)=>{
    c.save();
    c.translate(0,(strips-index-1)*floor*8);
    const office=[5,6,11,13].includes(index),home=[1,3,7,8,12].includes(index);
    const rect=(clr,x,y,w,h)=>{c.fillStyle=clr;c.fillRect(x,y,w,h);};
    rect(wall,0,0,384,512);
    for(let i=0;i<(office?8:7);i++) {
      const y=i*64;
      rect('#000a272f',0,y+3,384,5);
      rect('#fff8db',0,y,384,2);
      const count=office?8:4, step=384/count;
      for(let j=0;j<count;j++) {
        const x=j*step+(office?2:11),w=step-(office?4:22),h=office?50:38;
        const Y=y+(office?8:12);
        rect('#ffffffbb',x-2,Y-2,w+4,h+6);
        rect('#224760',x-1,Y-1,w+2,h+2);
        const light=random();
        const darken=(i*19+j*31+index*7)%13;
        rect(light<.044?'#ffdd86':glass,x,Y,w,h);
        rect(darken<6?'#13305534':darken>9?'#89c7cf55':'#94b9d418',x,Y,w,h);
        if(darken<3){
          rect('#e9ecde9e',x,Y,w,9+darken*6);
          for(let k=3;k<9+darken*6;k+=3)rect('#859ba386',x,Y+k,w,1);
        }
        if(office&&index===6)rect('#163a55',x-2,Y-8,5,64);
        rect('#acf8ff33',x,Y+h*.47,w,h*.53);
        rect('#153b581f',x,Y,w,8);
        rect('#ffffff8a',x,Y,2,h);
        if(!office) rect(wall,x+w*.5,Y,3,h);
        if((i+j)%4===0){
          path(c,[x+w*.57,Y,x+w*.81,Y,x+w*.35,Y+h,x+w*.11,Y+h]);c.fillStyle='#ffffff42';c.fill();
        }
      }
      if(home && index!==12) {
        rect('#385773',0,y+46,384,3);
        for(let j=0;j<384;j+=13) rect('#42576d',j,y+48,2,13);
        rect('#ffefcb',0,y+59,384,5);
      }
    }
    if(!office) {
      rect(wall,0,448,384,64);
      if(home) {
        for(const x of [12,75,228,294]){
          rect('#55616b',x,463,54,32);
          rect(glass,x+2,465,50,28);
          rect('#c1c3be',x+26,465,2,29);
        }
        rect('#473e36',138,458,59,54);rect(glass,144,462,44,24);
        rect('#c4ab8b',143,490,6,14);
        rect('#877566',127,455,78,5);rect('#514b43',0,506,384,6);
      } else {
        rect('#273645',0,450,384,62);
        for(let j=0;j<9;j++) {
          const x=j*43;
          rect(j%3?glass:'#273949',x+2,458,39,49);
          rect('#bdd8dc',x+2,459,39,3);
          if(index===9||index===2)for(let k=0;k<6;k++)rect('#6d757d',x+3,468+k*6,37,2);
          else {
            rect('#334353',x+2,476,39,2);
            rect('#c9ae86',x+4,490,16,14);rect('#6f584f',x+22,493,12,11);
          }
        }
        rect(wall,0,448,384,5);rect('#293743',0,453,384,3);
      }
    }
    c.restore();
  });
  c.fillStyle='#ffffff'; c.fillRect(0,0,384,512);
  // Expansion joints on roof membranes. Reserve borders against bleed.
  for(let j=0;j<512;j+=32) {
    c.fillStyle='#d4d9d8';c.fillRect(0,j,384,1.6);
    for(let i=0;i<384;i+=48)c.fillRect(i+(j%64?24:0),j,1.35,32);
  }
  const tex=texture(c);tex.wrapS=T.RepeatWrapping;
  return new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide});
}

function skyline(scene,map,detail) {
  const material=facades(),chunks=new Map();
  const white=color(0xffffff);
  const roofInset=.01;
  const outskirts=backdrop(scene,new T.MeshLambertMaterial({color:0xb4c9b4}));
  for(const [h,r,name,usage,levels] of [...map.buildings,...outskirts]) {
    if(name==='cocoon'||name==='fixture'||name==='south'||name==='outer'||name==='east'||name==='westCustom'||name==='yoyogiCustom') continue;
    const key=Math.floor(r[0]/260)*64+Math.floor(r[1]/260);
    if(!chunks.has(key)) chunks.set(key,{points:[],uv:[],rgb:[],idx:[]});
    const {points,uv,rgb,idx}=chunks.get(key);
    const style=name?.startsWith('都庁')||name?.includes('東京都庁')?5:name==='時計台'?1:
      usage===411?pick([1,7,8,12,12]):usage===412?pick([1,3,7,8]):
      usage===401||h>50?pick([5,6,11,13,0,9]):usage===403?pick([2,3,7,8,14]):
      usage===431||usage===461?pick([9,11,12]):pick([0,2,4,5,6,9,10,11,13,14]);
    const bottom=Math.min(0,...Array.from({length:r.length/2},(_,j)=>terrainAt(r[j*2],r[j*2+1])));
    const floors=levels>0 && h/levels>=2.05 && h/levels<=6.5?levels:Math.max(1,Math.round((h-bottom)/3.84));
    const roof=color(pick([0xf0e3c7,0xbdcacc,0x87b5b9,0xb7b8ae,0xc8c7bc]));
    let north=Infinity,south=-Infinity;
    for(let i=1;i<r.length;i+=2){north=Math.min(north,r[i]);south=Math.max(south,r[i]);}
    const tint=white.clone().multiplyScalar(.78+random()*.22);
    const foot=tint.clone().multiply(color(0xc9cfd4));
    const shape=[];
    let cx=0,cz=0,longest=0,edge;
    function vertex(x,y,z,u,v,t) {
      points.push(x,y,z);uv.push(u,v);rgb.push(t.r,t.g,t.b);
    }
    for(let i=0;i<r.length;i+=2) {
      const k=(i+2)%r.length;
      const x=r[i],z=r[i+1],X=r[k],Z=r[k+1];
      const len=Math.hypot(X-x,Z-z);
      const u=Math.max(.25,Math.round(len/13*4)*.25);
      cx+=x*2/r.length;cz+=z*2/r.length;
      shape.push(new T.Vector2(x,z));
      if(len>longest){longest=len;edge=[(X+x)/2,(Z+z)/2,Math.atan2(z-Z,X-x)];}
      for(let j=0;j<floors;) {
        const first=j===0?0:1, n=Math.min(floors-j,8-first);
        const a=(style+(first+.02)/8)/strips,b=(style+(first+n-.02)/8)/strips;
        const start=points.length/3;
        const y=bottom+(h-bottom)*j/floors,Y=bottom+(h-bottom)*(j+n)/floors;
        vertex(x,y,z,0,a,j===0?foot:tint);vertex(X,y,Z,u,a,j===0?foot:tint);
        vertex(X,Y,Z,u,b,tint);vertex(x,Y,z,0,b,tint);
        idx.push(start,start+1,start+2,start,start+2,start+3);
        j+=n;
      }
    }
    const base=points.length/3;
    for(const p of shape){
      const across=(p.y-north)/Math.max(1,south-north);
      vertex(p.x,h,p.y,p.x/20,(strips-roofInset-across*(1-2*roofInset))/strips,roof);
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(shape,[])) idx.push(base+a,base+c,base+b);
    // The LED corner has its own slim roof cap.
    if(h>9 && longest>10 && !(r[0]===27.7&&r[1]===-268.8)) detail(cx,cz,h,edge,longest,name);
  }
  const meshes=[];
  for(const {points,uv,rgb,idx} of chunks.values()) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,material);
    mesh.receiveShadow=true;
    scene.add(mesh);meshes.push(mesh);
  }
  return meshes;
}

// Instances share geometry and materials by city block. Nearby street props
// can fade out sooner than the skyline without touching the collision map.
function scenery(scene,world) {
  const box=new T.BoxGeometry(),leaf=new T.DodecahedronGeometry(1),batches=new Map();
  const mat=new T.MeshLambertMaterial(),paint=new T.Object3D();
  const labels=[],sheets=new Map();
  function instance(geo,x,y,z,w,h,d,c,a=0,tilt=0) {
    const key=geo.id+'_'+Math.floor(x/280)+'_'+Math.floor(z/280);
    if(!batches.has(key)) batches.set(key,{geo,items:[]});
    paint.position.set(x,y,z);paint.scale.set(w,h,d);
    paint.rotation.set(0,a,tilt,'YXZ');
    paint.updateMatrix();
    batches.get(key).items.push([paint.matrix.clone(),color(c)]);
  }
  const block=(...p)=>instance(box,...p);
  const puff=(...p)=>instance(leaf,...p);
  function label(x,y,z,w,h,a,title,bg,ink='#fffdeb',type='normal') {
    const key=[title,bg,type,ink,h>w].join();
    if(!sheets.has(key)) {
      const tall=h>w;
      const wide=type==='station'?1024:Math.min(1024,Math.max(384,Math.ceil(w*68)));
      const g=canvas(tall?128:wide,tall?512:Math.round(wide*h/w));
      const W=g.canvas.width,H=g.canvas.height;
      g.fillStyle=bg;g.fillRect(0,0,W,H);
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
      const text=(t,x,y,f,m,k=ink)=>{
        g.fillStyle=k;g.font='900 '+f+'px "Yu Gothic", Meiryo, sans-serif';
        g.fillText(t,x,y,m);
      };
      if(type==='station') {
        g.fillStyle='#019657';g.fillRect(0,H*.89,W,H*.11);
        text('JR',116,H*.48,H*.66,188,'#00884a');
        text('新 宿 駅',499,H*.344,H*.54,526);
        text('Shinjuku Station',498,H*.734,H*.217,556);
        g.fillStyle='#ffcb39';g.fillRect(794,H*.125,204,H*.66);
        text(title,896,H*.365,H*.31,180);
        text(title==='南口'?'South Exit':'East Exit',896,H*.64,H*.15,182);
      } else if(type==='arch') {
        g.strokeStyle='#ffdf6e'; g.lineWidth=10;g.strokeRect(10,10,W-20,H-20);
        text(title,W/2,H*.515,H*.67,W*.93);
      } else if(tall) {
        for(let i=0;i<title.length;i++) text(title[i],64,H*(i+.53)/title.length,96,105);
      } else text(title,W/2,H*.52,H*.7,W*.93);
      sheets.set(key,new T.MeshBasicMaterial({map:texture(g)}));
    }
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),sheets.get(key));
    sign.position.set(x,y,z);sign.rotation.y=a; scene.add(sign);labels.push(sign);
  }
  function local(x0,z0,a) {
    const c=Math.cos(a),s=Math.sin(a);
    const pos=(x,y,z)=>[x0+x*c+z*s,y,z0-x*s+z*c];
    return {
      pos,
      slab:(x,y,z,w,h,d,col)=>block(...pos(x,y,z),w,h,d,col,a),
      sign:(x,y,z,w,h,...rest)=>label(...pos(x,y,z),w,h,a,...rest)
    };
  }
  function tree(x,z,h,pink=false,inPlanter=false) {
    if(!inPlanter&&world.ground(x,z,.57)) return;
    const k=h/6;
    block(x,h*.33,z,.31*k,h*.66,.33*k,0x855744,.47);
    const base=pink?0xff9eaa:pick([0x399e65,0x12936f,0x40ad77]);
    puff(x,h*.69,z,k*1.93,k*1.93,k*1.83,base,random()*6);
    puff(x+k*.29,h*.86,z-k*.16,k*1.63,k*1.75,k*1.56,pink?0xffc1ca:pick([0x9ad451,0x65c556,0x92cf54]),.34);
    puff(x-k*1.18,h*.665,z+k*.535,k*1.21,k*1.28,k*1.31,pink?0xffafbc:0x6fc454);
  }
  function lamp(x,z,a) {
    const {slab}=local(x,z,a);
    slab(0,3.39,0,.16,6.78,.16,0x325470);
    slab(0,.6,0,.32,1.2,.32,0x346376);
    slab(0,6.71,.65,.23,.21,1.64,0x33586b);
    slab(0,6.58,1.3,.48,.195,1.16,0xffefae);
    slab(.52,4.6,0,.87,1.84,.075,pick([0xef493b,0x009fae,0xffb421]));
    slab(.52,4.82,0,.5,.34,.092,0xfff4d9);
  }
  function detail(x,z,h,edge,len,name) {
    if(name==='都庁展望室'||name==='時計台') return;
    if(random()<.52 && Math.abs(x)<1500 && Math.abs(z)<1470 && world.ground(x,z)===h) {
      const w=Math.min(5,len*.21);
      block(x,h+.71,z,w,1.48,w*.79,0xc8c9be,.19);
      block(x,h+1.5,z,w*1.08,.12,w*.84,0xf9efda,.19);
      if(len>23) {
        const roof=local(x,z,edge[2]);
        for(let i=-1;i<=1;i++) {
          const [ax,,az]=roof.pos(i*2,0,4.8);
          if(world.ground(ax,az)!==h) continue;
          roof.slab(i*2,h+.41,4.8,1.55,.83,1.79,0xb8c6be);
          roof.slab(i*2,h+.844,4.8,1.16,.088,1.14,0x47616b);
        }
        if(h>80)roof.slab(0,h+4.8,0,.21,8,.21,0x6a7c84);
      }
    }
  }
  function bake() {
    const pieces=[];
    for(const {geo,items} of batches.values()){
      const part=new T.InstancedMesh(geo,mat,items.length);
      items.forEach(([matrix,c],i)=>{part.setMatrixAt(i,matrix);part.setColorAt(i,c);});
      part.computeBoundingSphere();
      part.receiveShadow=true;scene.add(part);pieces.push(part);
    }
    batches.clear();
    return {pieces,labels};
  }
  return {block,puff,label,tree,lamp,detail,local,bake};
}

function station(props) {
  const {local,tree,lamp,block}=props;
  for(const south of [true]) {
    const frame=entrances[south?0:1],a=frame[2];
    const {slab,sign,pos}=local(...frame);
    // Glass doors, steel ribs, ticket gate, lit soffit and a wide eave.
    slab(0,6,.245,117,12,.66,0x1d6682);
    for(let i=-14;i<=14;i++) {
      const x=i*4;
      slab(x,2.65,.618,3.82,5.22,.13,i%3?0x328e9d:0x28657c);
      slab(x,2.14,.733,3.74,.17,.12,0xa7eee4);
      slab(x,3.83,.73,3.92,.14,.13,0xffefd0);
      slab(x,1.09,.727,3.83,.14,.13,0x06a877);
      slab(x,2.54,.739,3.69,.046,.12,0x90d9da);
      slab(x,2.36,.75,.13,4.68,.13,0xfff0d8);
      slab(x,8.5,.609,3.85,4.98,.15,i%2?0x67b5ca:0x58aabe);
      slab(x-2,6,.72,.16,11.9,.31,0xfff4dc);
      if(i%2===0) {
        slab(x,2.65,3.84,.5,5.31,.63,0xefe9dc);
        slab(x,1.1,3.84,.58,2.2,.71,0x567889);
      }
    }
    for(const y of [6.67,10.8,11.94]) slab(0,y,.73,117,.24,.24,0xfff7dc);
    slab(0,5.4,2.59,118,.47,5.4,0x194c63);
    slab(0,5.69,2.63,118,.215,5.5,0xfff2d3);
    slab(0,5.37,5.31,118,.21,.12,0x1fbc83);
    for(let j=-5;j<=5;j++) slab(j*10,5.118,2.91,7,.12,.39,0xffe38b);
    slab(0,7.916,4.57,23.56,4.23,.82,0x184c5e);
    sign(0,7.926,5.01,23,3.94,south?'南口':'東口','#fffdef','#16344a','station');
    sign(-34,8.59,.943,17.5,3.42,'L U M I N E','#fff9e9','#145774');
    sign(34,8.59,.943,15,3.4,'新宿   SHINJUKU','#146582');
    for(const j of [-50,-38,-26,26,38,50]) {
      const [x,,z]=pos(j,0,7.48);
      tree(x,z,5.5,Math.abs(j)===38,true);
      slab(j,.3,7.48,3,.6,1.54,0xf9e6c4);
      slab(j,.65,7.48,2.77,.34,1.37,0x66c45a);
    }
    slab(0,.008,4.96,118,.01,9.8,0xf6d6ad);
    slab(0,.017,6.15,116,.008,.51,0xf5ad23);
    for(let x=-58;x<58;x+=2) slab(x,.017,4.94,.027,.008,9.8,0xcfad96);
    for(let z=1;z<10;z+=2) slab(0,.018,z,117,.009,.035,0xccad95);
    for(const j of [-44,-15,15,44]){
      const [x,,z]=pos(j,0,9.36);
      lamp(x,z,a);
    }
    if(!south) continue;

    for(const j of [-33,44]) {
      for(let i=0;i<20;i++) slab(j,.038,11.86+i*1.146,5.25,.022,.614,0xfff9ec);
      for(const dir of [-1,1]){
        const t=dir>0?9.64:35.81;
        const x=j-dir*3.2;
        slab(x,3.44,t,.17,6.88,.18,0x315869);
        slab(x,6.1,t+dir*2,.186,.175,4.2,0x315869);
        slab(x,5.96,t+dir*4,.54,.78,2.15,0x193f51);
        for(let i=-1;i<=1;i++)
          props.puff(...pos(x,5.96,t+dir*(4+i*.64)),.346,.235,.235,
            i===1?0x03ea91:0x326372);
      }
    }
    // Skylights and roof seams break up the wide terminal seen from flight.
    for(let j=-14;j<=14;j++) slab(j*4,20.715,-29,.065,.018,56,0xd3bfa3);
    for(let j=1;j<10;j++) slab(0,20.714,-j*6,116,.018,.065,0xd3bfa3);
    for(const j of [-47,-32,-17,-2,13,28,43]) {
      slab(j,20.998,-44,9,.62,12,0xeee6ce);
      slab(j,21.34,-44,8.4,.12,11.4,0x498da5);
      for(let x=-3;x<=3;x+=2)slab(j+x,21.422,-44,.17,.08,11.5,0xaed8d3);
    }
    const post=-9;
    slab(post,.555,7.36,.39,1.11,.43,0x71302a);
    slab(post,1.23,7.36,1.045,1.07,.72,0xf73825);
    sign(post,1.23,7.74,.84,.86,'〒','#f73825');
    for(let i=-13;i<=13;i++) {
      const [x,,z]=pos(i*4,0,35.88);
      if(i%3===0) tree(x,z,6);
      else block(x,.4,z,.15,.8,.15,0x28536d);
    }
  }
  const gate=local(...northSide.ichibangai);
  for(const s of [-1,1]){
    gate.slab(s*3.28,3.69,0,.46,7.38,.62,0xb3c5c6);
    gate.slab(s*3.28,1.04,0,.74,2.08,.89,0x3d4c5d);
    for(const side of [-1,1])gate.slab(s*3.28+side*.16,4.31,.33,.078,4.87,.071,0xff2525);
  }
  gate.slab(0,6.25,0,8.21,1.39,.69,0xbd1d39);
  gate.sign(0,6.25,.36,8.13,1.27,'歌舞伎町一番街','#fffbea','#c21327');
  for(const r of [1,1.12])for(let i=0;i<52;i++){
    const a=i*pi/26,x=4.65*r*Math.cos(a),y=1.18*r*Math.sin(a);
    const dx=4.65*r*Math.cos(a+pi/26)-x,dy=1.18*r*Math.sin(a+pi/26)-y;
    props.block(...gate.pos(x+dx/2,6.25+y+dy/2,.46),Math.hypot(dx,dy)+.024,.105,.123,
      0xff2125,northSide.ichibangai[2],Math.atan2(dy,dx));
  }
}

function towers(scene,props) {
  const {local,block,puff}=props;
  // Curved curtain wall and the crossing white ribbons of the Cocoon Tower.
  const ring=t=>Math.sqrt(1-(t-.43)**2*2.57);
  const pt=(a,t,k=1)=>vec(-323+23.4*ring(t)*Math.cos(a)*k,t*173,-152+20*ring(t)*Math.sin(a)*k);
  const points=[],rgb=[];
  function quad(a,b,c,d,tint) {
    const col=color(tint);
    for(const p of [a,b,c,a,c,d]) {points.push(p.x,p.y,p.z);rgb.push(col.r,col.g,col.b);}
  }
  for(let i=0;i<48;i++) {
    const t=i/48,u=(i+1)/48;
    for(let j=0;j<36;j++) {
      const a=j*pi/18,b=(j+1)*pi/18;
      quad(pt(a,t),pt(b,t),pt(b,u),pt(a,u),i%2?0x2b6e93:0x4697b3);
      quad(pt(a,t,1.004),pt(b,t,1.004),pt(b,t+.003,1.004),pt(a,t+.003,1.004),0x18344c);
    }
    for(let j=0;j<11;j++) for(const dir of [-1,1]) {
      const a=2*pi*j/11+dir*t*3.64,b=2*pi*j/11+dir*u*3.64;
      quad(pt(a,t,1.012),pt(a+.065,t,1.012),pt(b+.065,u,1.012),pt(b,u,1.012),0xfff2d3);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})));
  puff(-323,172,-152,10,1,8.5,0xefeee4);
  puff(-286,8,-155,18,27,21,0xf7ecd8);
  for(const side of [-1,1]) {
    const x=-795+side*6,z=77+side*32;
    const city=local(x,z,.19);
    for(const dir of [-1,1]) {
      for(let j=-2;j<=2;j++) {
        city.slab(dir*20,182,j*5,1.74,68,1.7,0xf0ded2);
        city.slab(j*5,182,dir*20,1.74,68,1.7,0xf0ded2);
      }
      city.slab(dir*12,227,0,1.32,6,1.32,0xf0ded2);
    }
  }
  for(const a of [.19,.19+pi,.19+pi/2,.19-pi/2]) {
    const clock=local(237,644,a);
    clock.slab(0,152.5,13.51,13,13,.74,0x26506d);
    puff(...clock.pos(0,152.5,13.88),6.28,6.28,.9,0xffe8a5,a);
    block(...clock.pos(.58,153.79,14.87),.58,3.6,.34,0x273c54,a,-.445);
    block(...clock.pos(-1.6,153.52,14.87),.58,4.45,.34,0x273c54,a,1.0);
  }
  for(let j=0;j<4;j++) block(237,209+j*9,644,2.3,4.32,2.3,0xed4735);
  puff(237,241,644,1.53,1.53,1.53,0xff5340);
}

function avenues(map,props,world) {
  for(const [w,r] of map.roads) {
    if(w<15) continue;
    for(let j=2;j<r.length;j+=2) {
      const x=r[j-2],z=r[j-1],dx=r[j]-x,dz=r[j+1]-z;
      const len=Math.hypot(dx,dz),a=Math.atan2(-dz,dx);
      if(len<18) continue;
      for(let i=10;i<len-6;i+=14+random()*6) for(const side of [-1,1]) {
        const X=x+dx*i/len+side*Math.sin(a)*w*.41;
        const Z=z+dz*i/len+side*Math.cos(a)*w*.41;
        if(X>-1120&&X< -920&&Z> -200&&Z<193 || X> -213&&X< -99&&Z> -195&&Z< -8 ||
          X>0&&X<167&&Z> -290&&Z< -57)continue;
        if(world.ground(X,Z,1)||Math.abs(X)<83&&Z>75&&Z<150||terrainAt(X,Z)<0||
           X>996&&X<1029&&Z>994&&Z<1056||X>-154&&X<36&&Z>-408&&Z< -354) continue;
        if(random()<.22) props.lamp(X,Z,a+(side>0?pi:0));
        else props.tree(X,Z,4.55+random()*3.58,random()<.12);
      }
    }
  }

}


// A hand-painted station forecourt, with a taxi rank and vending machines.
function streetLife({local,puff,block}) {
  const {slab,sign,pos}=local(...entrances[0]);
  for(const [n,c] of taxis) {
    slab(n,.62,33,4.75,.73,1.87,c);
    slab(n+.11,1.21,33,2.95,.71,1.75,0x184053);
    slab(n+.11,1.61,33,2.88,.14,1.82,c);
    slab(n+.11,1.82,33,.69,.26,.31,0xfff4be);
    for(const k of [-1,1]){
      slab(n+.07,1.23,33+.88*k,.12,.72,.04,c);
      slab(n,1.02,33+.934*k,4.64,.124,.028,0xf9eed1);
      for(const m of [-1,1]) {
        slab(n+2.377*m,.65,33+.62*k,.073,.23,.42,m===1?0xffedb9:0xed4321);
        puff(...pos(n+1.47*m,.395,33+.92*k),.43,.421,.16,0x163245,.1967);
        puff(...pos(n+1.47*m,.395,33+1.03*k),.232,.23,.075,0xa3bac8,.1967);
      }
    }
  }
  for(const n of [-29,30]){
    slab(n,1.24,6,1.61,2.48,.94,0xe43324);
    slab(n,1.74,6.49,1.39,1,.06,0xfff7d5);
    slab(n,.42,6.49,1.12,.28,.06,0x243d51);
    for(let i=-2;i<=2;i++)for(const y of [1.56,2])
      slab(n+i*.264,y,6.527,.154,.315,.06,pick([0xe65b33,0x0095a7,0xf4ad1b,0x084671]));
  }
  for(const j of [-54,-21,21,54]){
    slab(j,.52,7.32,3.3,.17,.87,0xad6135);
    slab(j,.9,6.956,3.3,.48,.13,0xd47f43);
    for(const x of [-1.42,1.42])slab(j+x,.27,7.32,.18,.55,.62,0x294356);
  }
  for(const x of [-43,32]){
    slab(x,3.44,8.65,.16,6.88,.19,0x213b4b);
    slab(x,6.81,8.65,6.77,1.71,.26,0xfff4dc);
    sign(x,6.81,8.802,6.62,1.57,x<0?'← 都庁   甲州街道':'新宿御苑 →','#1763a2');
  }
  const gate=local(86.3,-372.5,-.296);
  for(let i=-10;i<=10;i++) gate.slab(0,.028,i*1.23,4.5,.028,.63,0xfffae9);

}

function backdrop(scene,material) {
  // Outside the surveyed area, only a distant silhouette is visible.
  const blocks=[];
  for(let i=0;i<2300;i++) {
    const x=random()*5100-2600,z=random()*4930-2520;
    if(x>-1630&&x<1610&&z>-1700&&z<1580) continue;
    const w=18+random()*47,d=17+random()*42;
    blocks.push([10+random()**2*48,[x,z,x,z+d,x+w,z+d,x+w,z]]);
  }
  const skirt=new T.Mesh(new T.PlaneGeometry(6200,6200).rotateX(-pi/2),material);
  skirt.position.y=-18;scene.add(skirt);
  return blocks;
}

export function makeCity(scene,map,world) {
  const streets={...map,roads:map.roads.filter(([,r])=>!inGarden(r[0],r[1],parks[1])||!inGarden(r.at(-2),r.at(-1),parks[1]))};
  ground(scene,streets);
  const props=scenery(scene,world);
  const chunks=skyline(scene,map,props.detail);
  station(props);drawSouth(scene,props);towers(scene,props);avenues(streets,props,world);
  streetLife(props);
  drawOuter(scene,props,map,world);
  drawCrossing(scene,props);
  const train=drawGuard(scene,props);
  drawEast(scene,props,map,world);
  drawWest(scene,props,map,world);
  northSide.drawNorth(scene,props,map,world);
  drawDori(scene,props,map,world);
  drawGarden(scene,props,map,world);
  drawYoyogi(scene,props,map,world);
  streetDetail(scene,props,streets,world);
  const {pieces,labels}=props.bake();
  const sky=new T.Mesh(new T.SphereGeometry(2450,32,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 ray;
      void main(){
        float f=smoothstep(-.04,.68,normalize(ray).y);
        gl_FragColor=vec4(mix(vec3(.64,.92,.94),vec3(.047,.54,.94),sqrt(f)),1.);
        #include <colorspace_fragment>
      }`
  }));
  scene.add(sky);
  scene.fog=new T.FogExp2(0xcceff6,.00225);
  const cloud=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshBasicMaterial({color:0xfffcf1,fog:false}),96);
  const m=new T.Object3D();
  for(let i=0;i<24;i++) {
    const a=i*pi/12,H=416+random()*260;
    for(let j=0;j<4;j++) {
      m.position.set(1440*Math.cos(a)+55*j,H+(j%2)*23,1440*Math.sin(a)+42*j);
      m.scale.set(125,34+random()*44,105);m.updateMatrix();cloud.setMatrixAt(i*4+j,m.matrix);
    }
  }
  scene.add(cloud);
  const sun=new T.DirectionalLight(0xffefcf,2.21);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-11,right:11,bottom:-11,top:11,near:.5,far:122});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.02;
  scene.add(sun,sun.target,new T.HemisphereLight(0xfffcf1,0xd9e8f7,1.94));
  const fill=new T.DirectionalLight(0xdafaff,.58);
  fill.position.set(-4,2,-1);scene.add(fill);
  return (p,camera,time)=>{
    train(time);
    sky.position.copy(camera.position);
    sun.position.set(p.x+28,p.y+49,p.z+22);
    sun.target.position.set(p.x,p.y,p.z);
    const high=Math.min(1,p.y/130);
    scene.fog.density=.00272-.00147*high;
    for(const batch of [chunks,pieces]) {
      for(const part of batch) {
        const sphere=part.boundingSphere||part.geometry.boundingSphere;
        const d2=camera.position.distanceToSquared(sphere.center);
        part.visible=d2<(sphere.radius+840+high*780)**2;
        if(part.isInstancedMesh) part.castShadow=d2<(sphere.radius+60)**2&&p.y<28;
      }
    }
    for(const sign of labels) sign.visible=camera.position.distanceToSquared(sign.position)<400**2;
  };
}
