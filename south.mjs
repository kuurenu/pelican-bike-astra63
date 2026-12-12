// Local x runs along Koshu Kaido. The origin and rotation follow the
// north-west corner and long north face of the PLATEAU terminal footprint.
export const southFrame=[-27.5,156.9,.2];
const [ox,oz,a]=southFrame,c=Math.cos(a),s=Math.sin(a);
function world(u,v) {return [ox+u*c+v*s,oz-u*s+v*c];}
const [x,z]=world(50,114);
export const southStop={name:'新宿駅 新南口',x,z,yaw:.024};

// Overall tower height and stacked program from JR East's station section.
// The pedestrian concourse and Koshu Kaido share level zero in the game.
// Each record is centre x, centre z, width, depth, roof elevation.
export const terminal=[54,46,108,92,12.6];
export const market=[149,36,60,72,20.5];
export const tower=[148,36,46,58,168.2];
export const hall=[98,44,20,82,31];
export const garden=[85,46,6,70,22];
export const bayCanopies=[
  [6,46,12,92,18.9],[50,5,76,10,18.9],[50,86,76,12,18.9],
  [43,49,9,46,18.9],[82,46,12,68,18.9]
];
// Plaza furniture leaves both walkways and a wheelchair-width route to the gate.
export const beds=[[9,100,11,3],[26,100,14,3],[82,100,13,3],[99,100,9,3],
  [24,112,16,3],[85,113,5,5],[-12,39,5,22],[-12,68,5,14]];
// Centre, size and elevation of the long covered sections over the tracks.
export const platforms=[[75.8,166,9.1,94,6.8],[94.72,151.5,5.39,65,6],[107.6,138,3.1,56,5.6]];
export const coaches=[[19,17,12,2.8],[25,73,12,2.8],[68,25,2.8,12],[54,53,2.8,12]];
export const treads=Array.from({length:5},(_,i)=>{
  const d=i===4?4.6:.64;
  return [69,111+.64*i+d/2,18,d,(i+1)*.18];
});

export function prepareSouth(map) {
  // The source mesh treats the entire bus station, garden and office tower
  // as one high roof. Split it into volumes and keep neighboring buildings.
  if(map.buildings.some(b=>b[2]==='south')) return map;
  // Distinguish these four specific small survey polygons from surrounding
  // offices. Keep the canopy above the shopping arcade open at its base.
  const covers=[[126.3,124.6,7.7],[84.7,255.7,6],[74.7,257.6,6.8],[102.6,242.6,5.6]];
  map.buildings=map.buildings.filter(([h,r,name])=>name!=='新宿ミライナタワー'&&
    name!=='ミライナ'&&!covers.some(([x,z,y])=>x===r[0]&&z===r[1]&&y===h));
  function add([u,v,w,d,h],name='south') {
    const l=u-w/2,r=u+w/2,t=v-d/2,b=v+d/2;
    map.buildings.push([h,[...world(l,t),...world(l,b),...world(r,b),...world(r,t)],name]);
  }
  for(const part of [terminal,market,tower,hall,garden,...bayCanopies,...platforms]) add(part);
  for(const tread of treads) add(tread,'fixture');
  for(const bed of beds) add([...bed,.72],'fixture');
  for(const bus of coaches) add([...bus,terminal[4]+3.66],'fixture');
  return map;
}
