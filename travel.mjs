const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const approach = (x, target, delta) => x + clamp(target - x, -delta, delta);
const cell = 32;
const key = (x, z) => Math.floor(x / cell) * 4096 + Math.floor(z / cell);
export const ceiling = 320;
const radius = 1.08;

// Local metres, +X east and -Z north. Index the footprints once, including a
// margin for the bird, so even a camera probe needs only a single cell.
export function createWorld(buildings, bounds) {
  const cells = new Map();
  for (const [height, ring] of buildings) {
    let left=Infinity, top=Infinity, right=-Infinity, bottom=-Infinity;
    for (let i=0; i<ring.length; i+=2) {
      left=Math.min(left,ring[i]); right=Math.max(right,ring[i]);
      top=Math.min(top,ring[i+1]); bottom=Math.max(bottom,ring[i+1]);
    }
    const block={height,ring,left,top,right,bottom};
    for (let col=Math.floor((left-2)/cell); col<=Math.floor((right+2)/cell); col++) {
      for (let row=Math.floor((top-2)/cell); row<=Math.floor((bottom+2)/cell); row++) {
        const id=col*4096+row;
        if (!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(block);
      }
    }
  }
  function ground(x,z,margin=0) {
    let y=0;
    const nearby=cells.get(key(x,z));
    if (!nearby) return y;
    for (const {ring,left,top,right,bottom,height} of nearby) {
      if (height<=y || x<left-margin || x>right+margin || z<top-margin || z>bottom+margin) continue;
      let inside=false;
      for (let i=0,j=ring.length-2; i<ring.length; j=i,i+=2) {
        const ax=ring[j],az=ring[j+1],bx=ring[i],bz=ring[i+1];
        const dx=bx-ax,dz=bz-az;
        if ((az>z)!==(bz>z) && x<ax+dx*(z-az)/dz) inside=!inside;
        if (margin>0) {
          const k=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
          if ((ax+dx*k-x)**2+(az+dz*k-z)**2<margin*margin) {
            inside=true;
            break;
          }
        }
      }
      if (inside) y=height;
    }
    return y;
  }
  return {bounds,ground};
}

export function createTraveller(x,z,yaw) {
  return {x,z,y:0,yaw,speed:0,mode:'bike',groundMode:'bike',landing:false,
    targetHeight:0,verticalSpeed:0,distance:0,steer:0,blocked:false};
}

export function selectMode(p,mode) {
  if (mode==='fly') {
    p.mode='fly';
    p.landing=false;
    p.targetHeight=Math.min(ceiling,p.y+23);
    p.verticalSpeed=0;
    return;
  }
  if (mode!=='walk' && mode!=='bike') return;
  p.groundMode=mode;
  if (p.mode==='fly') {
    p.landing=true;
    return;
  }
  p.mode=mode;
  p.speed=clamp(p.speed,0,mode==='walk'?4.2:14);
}

// Called at 120 Hz. At maximum speed each horizontal step is < 32 cm.
export function move(world,p,input,dt) {
  const flying=p.mode==='fly',walking=p.mode==='walk';
  const turn=clamp(input.turn||0,-1,1);
  const vertical=clamp(input.vertical||0,-1,1);
  const top=flying?37:walking?4.2:15;
  const steerRate=flying?1.45:walking?2.65:2.1-.65*Math.abs(p.speed)/top;
  p.steer+=(turn-p.steer)*(1-Math.exp(-13*dt));
  p.yaw+=p.steer*steerRate*dt;
  const target=input.brake?(walking?-2.8:0):input.go?top:0;
  const acceleration=flying?22:walking?14:6.8;
  const deceleration=flying?15:walking?16:3.6;
  p.speed=approach(p.speed,target,dt*(input.brake?acceleration*2.5:input.go?acceleration:deceleration));
  if (flying) {
    if (vertical) {
      p.landing=false;
      p.targetHeight=null;
    }
    const desired=vertical?vertical*24:p.landing?-24:
      p.targetHeight===null?0:clamp((p.targetHeight-p.y)*3,-24,24);
    p.verticalSpeed=approach(p.verticalSpeed,desired,56*dt);
    p.y=clamp(p.y+p.verticalSpeed*dt,0,ceiling);
    const floor=world.ground(p.x,p.z,radius);
    if (p.y<=floor+.01 && desired<=0) {
      p.y=floor;
      p.verticalSpeed=0;
      p.mode=p.groundMode;
      p.landing=false;
      p.speed=clamp(p.speed,0,p.mode==='walk'?4.2:15);
    }
    if (p.y===ceiling) p.verticalSpeed=0;
  }
  const dx=Math.sin(p.yaw)*p.speed*dt, dz=-Math.cos(p.yaw)*p.speed*dt;
  const [west,north,east,south]=world.bounds;
  const nextX=clamp(p.x+dx,west,east), nextZ=clamp(p.z+dz,north,south);
  const oldX=p.x,oldZ=p.z;
  // Sliding along walls keeps narrow streets navigable. A landed bird can
  // leave a roof by flying, never by walking on air.
  function clear(x,z) {
    const h=world.ground(x,z,radius);
    return p.mode==='fly'? h<=p.y : h===p.y;
  }
  if (dx && clear(nextX,p.z)) p.x=nextX;
  if (dz && clear(p.x,nextZ)) p.z=nextZ;
  const travelled=Math.hypot(p.x-oldX,p.z-oldZ);
  p.distance+=travelled*Math.sign(p.speed);
  p.blocked=travelled<Math.abs(p.speed)*dt*.18 && Math.abs(p.speed)>.01;
  if (p.blocked) p.speed=0;
}

export function viewPose(world,p,view,orbit) {
  const air=p.mode==='fly';
  const eye=p.y+(p.mode==='bike'?2.86:air?1.54:2.03);
  if (view==='first') {
    const pitch=orbit.look??(air?-.29:-.08);
    return {x:p.x,y:eye,z:p.z,tx:p.x+Math.sin(p.yaw),ty:eye+Math.tan(pitch),tz:p.z-Math.cos(p.yaw)};
  }
  const free=view==='free',chase=view==='chase';
  const yaw=free?orbit.yaw:chase?(orbit.followYaw??p.yaw):p.yaw-.29;
  const pitch=free?orbit.pitch:chase?(air?.51:.37):(air?.32:.22);
  const distance=free?orbit.distance:chase?(air?17:12):(air?9.6:7.6);
  const ahead=free?0:chase?3.3:1.05;
  const tx=p.x+Math.sin(p.yaw)*ahead, tz=p.z-Math.cos(p.yaw)*ahead;
  const ty=eye-(air?.52:1);
  const x=p.x-Math.sin(yaw)*Math.cos(pitch)*distance;
  const y=Math.max(air?.45:p.y+.45,ty+Math.sin(pitch)*distance);
  const z=p.z+Math.cos(yaw)*Math.cos(pitch)*distance;
  // Pull the camera up to the near side of intervening buildings.
  for (let d=.32; d<distance+.3; d+=.32) {
    const t=Math.min(1,d/distance);
    if (world.ground(p.x+(x-p.x)*t,p.z+(z-p.z)*t,.28)>=ty+(y-ty)*t) {
      const k=Math.max(0,(d-.48)/distance);
      return {x:p.x+(x-p.x)*k,y:ty+(y-ty)*k,z:p.z+(z-p.z)*k,tx,ty,tz};
    }
  }
  return {x,y,z,tx,ty,tz};
}
