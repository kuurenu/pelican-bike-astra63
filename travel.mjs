const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const approach = (x, target, delta) => x + clamp(target - x, -delta, delta);
const cell = 32;
const key = (x, z) => Math.floor(x / cell) * 4096 + Math.floor(z / cell);
export const ceiling = 320;
const radius = 1.08;
// Feet and wheels follow the surface directly underneath. Using the full
// obstacle radius at a ramp joint would turn a steep grade into a high curb.
const contact = .2;
const headroom = {walk:2.75,bike:3.6,fly:2.75};
// Allow for floating-point roundoff when subtracting two surveyed elevations.
const footStep = .45 + 1e-6, bikeStep = .32 + 1e-6;

// Local metres, +X east and -Z north. Index the footprints once, including a
// margin for the bird, so even a camera probe needs only a single cell.
export function createWorld(buildings, bounds, layers=[]) {
  const solids=new Map(), roads=new Map();
  function index(cells,block) {
    const {ring}=block;
    let left=Infinity, top=Infinity, right=-Infinity, bottom=-Infinity;
    for (let i=0; i<ring.length; i+=2) {
      left=Math.min(left,ring[i]); right=Math.max(right,ring[i]);
      top=Math.min(top,ring[i+1]); bottom=Math.max(bottom,ring[i+1]);
    }
    Object.assign(block,{left,top,right,bottom});
    for (let col=Math.floor((left-2)/cell); col<=Math.floor((right+2)/cell); col++) {
      for (let row=Math.floor((top-2)/cell); row<=Math.floor((bottom+2)/cell); row++) {
        const id=col*4096+row;
        if (!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(block);
      }
    }
  }
  for(const [height,ring] of buildings) index(solids,{height,ring});
  for(const {ring,y,depth=1,slopeX=0,slopeZ=0,terrain=false} of layers) {
    const plane=(x,z)=>y+slopeX*(x-ring[0])+slopeZ*(z-ring[1]);
    let min=y,max=y;
    for(let i=2;i<ring.length;i+=2) {
      const h=plane(ring[i],ring[i+1]);
      min=Math.min(min,h);max=Math.max(max,h);
    }
    index(roads,{ring,depth,terrain,heightAt:(x,z)=>clamp(plane(x,z),min,max)});
  }
  function contains({ring,left,top,right,bottom},x,z,margin) {
    if (x<left-margin || x>right+margin || z<top-margin || z>bottom+margin) return false;
    let inside=false;
    for (let i=0,j=ring.length-2; i<ring.length; j=i,i+=2) {
      const ax=ring[j],az=ring[j+1],bx=ring[i],bz=ring[i+1];
      const dx=bx-ax,dz=bz-az;
      if ((az>z)!==(bz>z) && x<ax+dx*(z-az)/dz) inside=!inside;
      if (margin>0) {
        const k=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
        if ((ax+dx*k-x)**2+(az+dz*k-z)**2<margin*margin) return true;
      }
    }
    return inside;
  }
  // Terrain replaces street level. Decks support a rider only above their
  // surface, while the foundations of buildings block every lower level.
  function ground(x,z,margin=0,atHeight=Infinity,deckMargin=margin) {
    const id=key(x,z);
    let y=0,deck=-Infinity;
    const layers=roads.get(id);
    if (layers) for (const layer of layers) {
      if(!contains(layer,x,z,layer.terrain?1e-6:Math.max(deckMargin,1e-6))) continue;
      const h=layer.heightAt(x,z);
      if(layer.terrain) y=h;
      else if(h<=atHeight && h>deck) deck=h;
    }
    y=Math.max(y,deck);
    const nearby=solids.get(id);
    if (nearby) for(const block of nearby) {
      if (block.height>y && contains(block,x,z,margin)) y=block.height;
    }
    return y;
  }
  function overhead(x,z,margin=0,atHeight=-Infinity) {
    let y=Infinity;
    const layers=roads.get(key(x,z));
    if(layers) for(const layer of layers) {
      if(layer.terrain||!contains(layer,x,z,Math.max(margin,1e-6))) continue;
      const h=layer.heightAt(x,z);
      if(h>atHeight) y=Math.min(y,h-layer.depth);
    }
    return y;
  }
  return {bounds,ground,overhead};
}

export function createTraveller(x,z,yaw) {
  return {x,z,y:0,yaw,speed:0,mode:'bike',groundMode:'bike',landing:false,falling:false,
    targetHeight:0,verticalSpeed:0,distance:0,steer:0,grade:0,blocked:false};
}

export function selectMode(p,mode) {
  if (mode==='fly') {
    p.mode='fly';
    p.landing=false;
    p.falling=false;
    p.grade=0;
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
  // Keep a rider on the same level through a crossing. Test the slab above
  // that level before changing pose or rising, including under a low ramp.
  // Probe just above the feet so taking off partway through an eased step
  // still sees the deck we are stepping onto as a floor, never as a roof.
  const level=p.y+footStep;
  const surface=world.ground(p.x,p.z,radius,level,contact);
  const roof=world.overhead?.(p.x,p.z,contact,level)??Infinity;
  if (p.mode==='bike' && Math.max(surface,p.y)+headroom.bike>roof) selectMode(p,'walk');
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
    const maxY=Math.min(ceiling,roof-headroom.fly);
    p.y=clamp(p.y+p.verticalSpeed*dt,surface,maxY);
    if (p.y===maxY && p.verticalSpeed>0) p.verticalSpeed=0;
    if (p.y===surface && p.verticalSpeed<0) p.verticalSpeed=0;
    if (p.y<=surface+.01 && desired<=0) {
      p.y=surface;
      p.verticalSpeed=0;
      p.mode=p.groundMode=surface+headroom[p.groundMode]<=roof?p.groundMode:'walk';
      p.landing=false;
      p.speed=clamp(p.speed,0,p.mode==='walk'?4.2:15);
    }
  }
  const dx=Math.sin(p.yaw)*p.speed*dt, dz=-Math.cos(p.yaw)*p.speed*dt;
  const [west,north,east,south]=world.bounds;
  const nextX=clamp(p.x+dx,west,east), nextZ=clamp(p.z+dz,north,south);
  const oldX=p.x,oldZ=p.z;
  // Compare adjacent treads, independent of how far the rendered body has
  // eased up the previous step. Airborne riders cannot climb vertical walls.
  const step=p.mode==='walk'?footStep:bikeStep;
  const limit=p.mode==='fly'||p.falling?p.y:surface+step;
  let floor=surface;
  function clear(x,z) {
    const h=world.ground(x,z,radius,limit,contact);
    if(h>limit) return false;
    const above=world.overhead?.(x,z,contact,limit)??Infinity;
    if(Math.max(h,p.y)+headroom[p.mode]>above+1e-6) return false;
    floor=h;
    return true;
  }
  if (dx && clear(nextX,p.z)) p.x=nextX;
  if (dz && clear(p.x,nextZ)) p.z=nextZ;
  if (p.mode!=='fly') {
    if (p.falling || p.y-floor>footStep) {
      // Preserve horizontal momentum and steering, including on the last
      // tick of a fall. Clamp the descent to the surface under the new pose.
      p.verticalSpeed=Math.max(-32,p.verticalSpeed-20*dt);
      p.y=Math.max(floor,p.y+p.verticalSpeed*dt);
      p.falling=p.y>floor;
      if (!p.falling) p.verticalSpeed=0;
    } else {
      p.y=approach(p.y,floor,(2.8+.68*Math.abs(p.speed))*dt);
    }
  }
  // Measure bicycle pitch from both tire contacts, rejecting walls and
  // ledges that would make one of the tires jump to an unrelated surface.
  p.grade=0;
  if (p.mode==='bike'&&!p.falling) {
    const half=.825, x=half*Math.sin(p.yaw), z=-half*Math.cos(p.yaw);
    const front=world.ground(p.x+x,p.z+z,0,p.y+half);
    const rear=world.ground(p.x-x,p.z-z,0,p.y+half);
    if(Math.abs(front-p.y)<=half && Math.abs(rear-p.y)<=half)
      p.grade=Math.atan2(front-rear,2*half);
  }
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
  const pitch=orbit.pitch??(chase?(air?.51:.37):(air?.32:.22));
  const distance=free?orbit.distance:chase?(air?17:12):(air?9.6:7.6);
  const ahead=free?0:chase?3.3:1.05;
  const tx=p.x+Math.sin(p.yaw)*ahead, tz=p.z-Math.cos(p.yaw)*ahead;
  const pivot=eye-(air?.52:1);
  const x=p.x-Math.sin(yaw)*Math.cos(pitch)*distance;
  const desired=pivot+Math.sin(pitch)*distance;
  const base=air||p.falling?Math.min(0,world.ground(p.x,p.z,0,p.y)):p.y;
  const y=Math.max(base+.45,desired);
  // Tilt above the skyline without putting the camera under the pavement.
  const ty=pivot+(y-desired);
  const z=p.z+Math.cos(yaw)*Math.cos(pitch)*distance;
  // Pull the camera up to the near side of intervening buildings.
  for (let d=.32; d<distance+.3; d+=.32) {
    const t=Math.min(1,d/distance);
    const px=p.x+(x-p.x)*t,pz=p.z+(z-p.z)*t,py=pivot+(y-pivot)*t;
    // Leave clearance on both sides of even a thin bridge slab.
    if (world.ground(px,pz,.28,py)>=py-.2 || world.overhead?.(px,pz,.28,py)<=py+.2) {
      const k=Math.max(0,(d-.48)/distance);
      return {x:p.x+(x-p.x)*k,y:pivot+(y-pivot)*k,z:p.z+(z-p.z)*k,tx,ty:pivot+(ty-pivot)*k,tz};
    }
  }
  return {x,y,z,tx,ty,tz};
}
