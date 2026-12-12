// Koshu Kaido at the southeast exit. The road deck is our zero datum.
// Dimensions follow the GSI centre lines. The difference in elevation and
// stair run are approximations for the game, not a survey.
export const crossingFrame=[148,84,.29];
const [X,Z,A]=crossingFrame,c=Math.cos(A),s=Math.sin(A);
export const toWorld=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
export const toLocal=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
const polygon=points=>points.flatMap(([u,v])=>toWorld(u,v));
const rect=(l,t,r,b)=>polygon([[l,t],[l,b],[r,b],[r,t]]);
const [x,z]=toWorld(-10.5,-38.5);
export const southeast={name:'新宿駅 東南口',x,z,y:-7.5,yaw:-2.33};
export const floorOutline=polygon([[-64,-129],[-64,19],[-10,19],[-10,129],[116,129],[116,-129]]);
export const piers=[-39,-12,12,33,56,80];
export const stairHeight=7.5,stairRun=24;

// Partition the sloping approaches where they meet. Use the same small set
// of planes for the travel surface, the asphalt and the paving.
const planes=[
  ()=>-7.5,(u,v)=>(-129-v)*.1,(u,v)=>(v-129)/12,(u,v)=>(u-116)*.125
];
export function terrainAt(x,z) {
  const [u,v]=toLocal(x,z);
  if(u< -64||u>116||v< -129||v>129||u< -10&&v>19)return 0;
  return Math.min(0,Math.max(...planes.map(fn=>fn(u,v))));
}
function clip(points,test) {
  const out=[];
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length],h=test(...a),k=test(...b);
    if(h>=0)out.push(a);
    if(h*k<0)out.push(a.map((v,j)=>v+(b[j]-v)*h/(h-k)));
  }
  return out;
}
function terrain(points,height,kind='grade') {
  const du=height(1,0)-height(0,0),dv=height(0,1)-height(0,0);
  return {kind,terrain:true,ring:polygon(points),y:height(...points[0]),slopeX:c*du+s*dv,slopeZ:-s*du+c*dv};
}
export function prepareCrossing(map) {
  const layers=map.layers??=[];
  // Replace the solid outline that surrounds the station's escalators.
  const oldStairs=[[105.7,53],[91,62.5],[110.1,74.8]];
  map.buildings=map.buildings.filter(([,r])=>!oldStairs.some(([x,z])=>r[0]===x&&r[1]===z));
  for(const shape of [[[-64,-129],[-64,19],[116,19],[116,-129]],[[-10,19],[-10,129],[116,129],[116,19]]]) {
    for(const fn of planes){
      let poly=shape;
      for(const other of planes)if(other!==fn)poly=clip(poly,(u,v)=>fn(u,v)-other(u,v));
      if(poly.length>2)layers.push(terrain(poly,fn));
    }
  }
  layers.push({kind:'koshu',ring:rect(-64,-19,116,19),y:0,depth:1.35});
  layers.push(terrain([[-64,-43],[-64,-19],[-53,-19],[-53,-43]],()=>0,'landing'));
  layers.push(terrain([[-53,-43],[-53,-19],[-29,-19],[-29,-43]],u=>-(u+53)*stairHeight/stairRun,'stairs'));
  function solid(u,v,w,d,y) {
    map.buildings.push([y,rect(u-w/2,v-d/2,u+w/2,v+d/2),'fixture']);
  }
  for(const u of piers)for(const v of [-14,0,14])solid(u,v,1.33,1.19,-1.35);
  // Keep the turn to the bridge open between the canopy and fare gates.
  layers.push({kind:'southeastCanopy',ring:rect(-64,-43,-52,-19),y:5.46,depth:.56});
  solid(-63.5,-31,.6,22,6.2);
  solid(-61.4,-31,2.36,21.6,1.22);
  for(const v of [-41,-37,-25,-21])solid(-55.5,v,.32,.32,4.9);
  solid(-26,-14,19.8,9.55,-3.46);
  solid(-52,.5,22,35,-1.35);
  solid(23,3,14,20,-2.4);
  return map;
}
