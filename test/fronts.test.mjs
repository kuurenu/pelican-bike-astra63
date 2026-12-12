import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepare,stops} from '../district.mjs';
import {createWorld} from '../travel.mjs';
import * as streets from '../street-detail.mjs';
const survey=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
const map=prepare(structuredClone(survey));
const world=createWorld(map.buildings,map.bounds,map.layers);

test('building use and levels survive the import across residential and commercial districts',()=>{
  const home=survey.buildings.filter(b=>[411,412].includes(b[3]));
  assert.ok(home.length>10000,'ordinary houses and flats must be identifiable');
  assert.ok(survey.buildings.filter(b=>b[3]===402).length>1100);
  assert.ok(survey.buildings.every(b=>Number.isInteger(b[3])&&Number.isInteger(b[4])&&b[4]>=0));
  assert.ok(survey.buildings.every(b=>b[4]<=100),'an unknown number of floors must not imply a 9999-storey building');
  assert.ok(survey.buildings.some(b=>b[4]===0));
  assert.ok(home.every(b=>!b[5]?.length),'no commercial signs on houses');
});
test('a named business has one geographic location, never a repeating strip of advertisements',()=>{
  assert.equal(typeof streets.planFronts,'function');
  const plans=streets.planFronts(map,world),seen=new Set(),sectors=new Set();
  for(const {block,x,z,w,angle,shops} of plans){
    assert.ok(!map.handmade?.has(block));
    assert.ok(Number.isFinite(angle)&&Number.isFinite(w)&&w>0);
    assert.ok(![411,412,421,422,431].includes(block[3]));
    assert.ok(world.ground(x+Math.sin(angle),z+Math.cos(angle),.1)<1,'must face an open space');
    for(const [name,kind,gx,gz] of shops){
      assert.ok(name.trim()&&kind);
      assert.ok(!seen.has(name),name);seen.add(name);
      assert.ok(Math.hypot(x-gx,z-gz)<55,name);
      assert.ok(block[5].some(([s])=>s===name),'only assigned survey labels');
      sectors.add((gx>0?1:0)+(gz>0?2:0));
    }
  }
  assert.ok(seen.size>450,'extend beyond the main shopping streets');
  assert.equal(sectors.size,4);
});
test('one wall per venue, including arbitrarily long walls, reversed outlines, hidden sides and invalid labels',()=>{
  assert.equal(typeof streets.planFronts,'function');
  for(const d of [6,8,25,50,80,110]){
    for(const reversed of [false,true]){
      const ring=reversed?[0,0,d,0,d,10,0,10]:[0,0,0,10,d,10,d,0];
      const block=[15,ring,null,402,4,[['例の店','food',d/2,9],['','food',d/2,9],['遠くの店','food',9999,1]]];
      const buildings=[block,[30,[0,-2,0,-.1,d,-.1,d,-2]],[15,[0,20,0,25,d,25,d,20],null,412,4,[['住宅','food',0,22]]]];
      const p=streets.planFronts({buildings},createWorld(buildings,[-50,-50,160,160]));
      assert.deepEqual(p.flatMap(a=>a.shops.map(s=>s[0])),['例の店']);
      assert.ok(p.every(a=>a.z>0),'a facade behind another building is not a shop front');
    }
  }
});
test('the narrow end facing a street takes priority over a long back wall',()=>{
  for(const n of [6,9,14])for(const dir of [1,-1]){
    const buildings=[[21,[0,0,0,38,n,38,n,0],null,402,5,[['路面店','meal',2,5]]]];
    const roads=[[13,dir===1?[-100,-9,100,-9]:[100,-9,-100,-9]]];
    const [f]=streets.planFronts({buildings,roads},createWorld(buildings,[-100,-100,100,100]));
    assert.equal(f.z,0);
    assert.ok(Math.cos(f.angle)<-.99);
  }
});
test('Gyoen retains the connected lower ponds, islands and the separate Tamamo pond',()=>{
  assert.ok(map.ponds?.length);
  const lake=map.ponds.find(([ring])=>Math.min(...ring.filter((_,j)=>!(j%2)))<490&&Math.max(...ring.filter((_,j)=>!(j%2)))>980);
  assert.ok(lake?.length>1);
  assert.ok(map.ponds.some(([ring])=>ring.some((x,i)=>i%2===0&&x>1200)));
});
test('the sign facing the east plaza belongs to the corner and the closed Alta site stays unoccupied',()=>{
  assert.ok(map.handmade.has(map.buildings.find(b=>b[1][0]===27.7&&b[1][1]===-268.8)));
  assert.ok(world.ground(63,-267)<4);
  assert.ok(world.ground(118,-246)>35);
});
test('East exit jump arrives on the plaza north of the LUMINE EST building, not the central east side',()=>{
  const p=stops[1];
  assert.ok(p.z< -183&&p.z> -230&&p.x<98);
  assert.equal(world.ground(p.x,p.z,1.25),0);
});
