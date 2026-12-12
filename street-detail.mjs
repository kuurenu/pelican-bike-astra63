import * as T from './vendor/three.module.js';

// Rows of the building table contain a survey use code, floor count and
// optional [title, business class, local easting, local southing] records.
// Only a single street-facing wall gets the signs, even on very long blocks.
// Score the street that the facade actually looks onto. A deep, narrow
// lot often has its longest unobstructed wall along a rear service alley.
function frontageScore(roads){
  const bins=new Map(),bin=x=>Math.floor(x/42),key=(x,z)=>x*4096+z;
  for(const [width,r] of roads??[])for(let i=2;i<r.length;i+=2){
    const x=r[i-2],z=r[i-1],dx=r[i]-x,dz=r[i+1]-z,len=Math.hypot(dx,dz);
    if(len<.2)continue;
    const road={width,x,z,dx:dx/len,dz:dz/len,len};
    for(let j=bin(Math.min(x,x+dx)-32);j<=bin(Math.max(x,x+dx)+32);j++)
      for(let k=bin(Math.min(z,z+dz)-32);k<=bin(Math.max(z,z+dz)+32);k++){
        const id=key(j,k);
        if(!bins.has(id))bins.set(id,[]);
        bins.get(id).push(road);
      }
  }
  return (x,z,sx,sz,level)=>{
    let score=0;
    for(const r of bins.get(key(bin(x),bin(z)))??[]){
      const t=Math.min(r.len,Math.max(0,(x-r.x)*r.dx+(z-r.z)*r.dz));
      const vx=r.x+r.dx*t-x,vz=r.z+r.dz*t-z,d=Math.hypot(vx,vz);
      const forward=vx*sx+vz*sz;
      if(d>32||forward<1||forward<.69*d||Math.abs(r.dx*sx+r.dz*sz)>.72)continue;
      const gap=Math.max(0,d-r.width/2);
      if(gap>13||gap>5&&level(gap*.7)>1)continue;
      score=Math.max(score,(29+Math.min(24,r.width)-gap*1.78)*(forward/d));
    }
    return score;
  };
}
export function planFronts(map,world){
  const street=frontageScore(map.roads);
  const plans=[],titles=new Set();
  for(const block of map.buildings){
    const [height,r,name,usage,,places]=block;
    if(!places?.length||height<4||map.handmade?.has(block)||name==='east'||
       ![401,402,403,413].includes(usage))continue;
    let area=0;
    for(let j=0;j<r.length;j+=2){
      const k=(j+2)%r.length;
      area+=r[j]*r[k+1]-r[j+1]*r[k];
    }
    let best=0,wall;
    for(let j=0;j<r.length;j+=2){
      const k=(j+2)%r.length;
      const dx=r[k]-r[j],dz=r[k+1]-r[j+1],len=Math.hypot(dx,dz);
      if(len<3.4)continue;
      const angle=Math.atan2(-dz,dx)+(area>0?Math.PI:0);
      const sx=Math.sin(angle),sz=Math.cos(angle);
      const x=r[j]+dx/2,z=r[j+1]+dz/2;
      const level=d=>world.ground(x+sx*d,z+sz*d,.14);
      if(level(-.35)<height-.1 || Math.abs(level(1))>.5 || Math.abs(level(2.6))>.5)continue;
      const shops=places.filter(([s,k,gx,gz])=>typeof s==='string'&&s.trim()&&k&&!titles.has(s)&&
        Number.isFinite(gx)&&Number.isFinite(gz)&&Math.hypot(x-gx,z-gz)<55);
      if(shops.length===0)continue;
      const score=street(x,z,sx,sz,level)+Math.min(len,25)*.78+shops.length*3+(level(5)<1?6:0)+(level(9)<1?3:0);
      if(score>best){best=score;wall={x,z,w:Math.min(len,36),angle,block,shops};}
    }
    if(!wall)continue;
    const n=Math.min(wall.shops.length,Math.max(1,Math.floor(wall.w/5.6)));
    wall.shops=wall.shops.filter(([s])=>{
      if(titles.has(s))return false;
      titles.add(s);return true;
    }).slice(0,n);
    if(wall.shops.length)plans.push(wall);
  }
  return plans;
}

const palettes={
  meal:['#8e322b','#3b2c29','#af2527','#72392b','#c49350','#273953','#1f524f'],
  cafe:['#195444','#664a36','#f0e3cf','#523829','#2b4558','#986e51'],
  shop:['#417954','#edc641','#285a9b','#eeebd7','#0f6f76','#a22e24'],
  shop2:['#30445a','#eebc33','#d83a2c','#393232','#17659e'],
  wear:['#1f272c','#f9f4ed','#62666c','#855866','#755d52'],
  bank:['#234787','#086855','#902032'],hotel:['#3b3950','#41413a','#395456','#793635'],
  culture:['#9b2222','#17243a','#1c5242','#693155']
};
function colours(title,kind,id){
  const set=palettes[kind]||palettes.shop;
  const bg=/ローソン|LAWSON/i.test(title)?'#2276bd':/ファミリーマート|FamilyMart/i.test(title)?'#05875a':
    /セブン.?(イレブン)|7-Eleven/i.test(title)?'#087d61':/スターバックス|Starbucks/i.test(title)?'#174838':
    /ドトール|DOUTOR/i.test(title)?'#382d27':/マクドナルド|McDonald/i.test(title)?'#b62023':set[id%set.length];
  return [bg,parseInt(bg.slice(1,3),16)>204&&parseInt(bg.slice(3,5),16)>157?'#1f3247':'#fff6e6'];
}

// Pack independent shopfronts onto shared sheets. No scrolling UVs or
// repeating material is ever used for text. One mesh per district and sheet.
function fronts(scene,props,map,world) {
  const plans=planFronts(map,world);
  const W=256,H=128,cols=16,rows=16,per=cols*rows;
  for(let start=0;start<plans.length;){
    const canvas=document.createElement('canvas');
    canvas.width=W*cols;canvas.height=H*rows;
    const c=canvas.getContext('2d'),cells=new Map();
    let i=0;
    function panel(x,y,z,w,h,a,u,v,hh){
      const key=Math.floor(x/270)*64+Math.floor(z/270);
      if(!cells.has(key))cells.set(key,{points:[],uv:[],idx:[]});
      const {points,uv,idx}=cells.get(key),base=points.length/3;
      const dx=Math.cos(a)*w/2,dz=-Math.sin(a)*w/2;
      for(const [r,s] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        points.push(x+dx*r,y+h*s/2,z+dz*r);
        uv.push((u+(r<0?2:W-2))/canvas.width,1-(v+(s<0?hh-2:2))/canvas.height);
      }
      idx.push(base,base+1,base+2,base,base+2,base+3);
    }
    while(start<plans.length&&i+plans[start].shops.length<=per){
      const {x,z,w,angle,block,shops}=plans[start++];
      const {slab,pos}=props.local(x,z,angle);
      const span=Math.min(10.8,w/shops.length);
      for(const [j,[title,kind]] of shops.entries()){
        const id=Math.abs(Math.round(19*x+71*z+113*j));
        const [bg,ink]=colours(title,kind,id),paint=parseInt(bg.slice(1),16);
        const warm=kind==='meal'||kind==='cafe';
        const u=(i%cols)*W,v=Math.floor(i/cols)*H;i++;
        const mid=(j-(shops.length-1)/2)*span;
        const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(u+x,v+y,w,h);};
        rect(0,0,W,H,'#283a43');
        // Glass doors, shop windows, shelving, louvres and transoms.
        for(let k=0;k<6;k++){
          const px=4+k*42;
          rect(px,39,38,86,warm?'#805036':'#376578');
          rect(px+1,40,36,7,warm?'#fce1a0':'#a0c5cd');
          if(k===2||k===3){
            rect(px,57,38,2,ink);rect(px,84,38,6,bg);
            rect(px+(k===2?29:4),79,4,16,'#e7d9b2');rect(px,116,38,7,'#546574');
          } else if(kind==='wear'||kind==='hotel'){
            rect(px+3,50,31,65,k%2?'#577782':'#365262');
            rect(px+7,52,1,56,'#cedddf');rect(px+2,114,35,5,'#bba896');
          }else{
            for(let r=0;r<3;r++)for(let s=0;s<5;s++)
              rect(px+3+s*7,75+r*14,5,11,['#e2cb95','#97b8af','#b44834','#eba644','#f2e2c9'][(s+k+id*r)%5]);
            for(let r=0;r<3;r++)rect(px,87+r*14,38,2,'#483832');
          }
        }
        rect(0,0,W,37,bg);rect(0,34,W,2,ink);
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
        c.font=(kind==='hotel'||kind==='meal'&&id%3===1?'bold 24px "Yu Mincho",serif':'900 24px "Yu Gothic",Meiryo,sans-serif');
        c.fillText(title,u+128,v+19,239);
        if(warm&&id%2)for(let k=0;k<8;k++)rect(4+k*31,38,29,14,bg);
        const height=Math.min(4.58,block[0]-.38);
        panel(...pos(mid,height/2,.094),span-.06,height,angle,u,v,H);
        slab(mid,height,.164,span,.16,.46,0xecdfcd);
        slab(mid,height*.711,.314,span-.11,.11,.69,paint);
        slab(mid-span*.5+.062,height*.355,.121,.134,height*.71,.246,0x324556);
        if(warm&&id%3===0){
          slab(mid+span*.38,2.81,.64,.09,.6,.09,0x1c3242);
          props.puff(...pos(mid+span*.38,2.28,.64),.26,.43,.26,0xf45d39);
        }
        // Slim light boxes flank multi-tenant blocks, lettering runs along
        // the street on the fascia only, avoiding repeated tenant names.
        if(block[0]>10&&id%2===1){
          const side=mid+span*.5-.44;
          slab(side,6.55,.67,.26,3.94,1.21,0x26384a);
          for(let k=0;k<4;k++)slab(side,5.15+.94*k,.686,.31,.82,1.08,k%2?0xffedc9:paint);
          slab(side,6.54,1.297,.115,3.54,.083,0xffda8d);
        }
      }
    }
    const atlas=new T.CanvasTexture(canvas);
    atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
    const material=new T.MeshBasicMaterial({map:atlas});
    for(const {points,uv,idx} of cells.values()){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(idx);
      scene.add(new T.Mesh(geo,material));
    }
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
}

export function streetDetail(scene,props,map,world) {
  fronts(scene,props,map,world);
  crossings(props,map,world);
}
