import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,createTraveller,move} from '../travel.mjs';
import {parks} from '../district.mjs';
import {prepareGarden,inGarden,plantings} from '../garden.mjs';

const map=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
prepareGarden(map,parks[1]);
const world=createWorld(map.buildings,map.bounds,map.layers);
const grove=plantings(map,world);

test('the glasshouse has a high roof and the tea houses use low single-storey silhouettes',()=>{
  assert.ok(world.ground(1084,387)>12);
  for(const [x,z] of [[707,510],[595,480],[746,638],[690,380]]){
    const y=world.ground(x,z);
    assert.ok(y>4&&y<9,`${x},${z} height ${y}`);
  }
  assert.equal(world.ground(1154,414,.9,0),0,'open Okido gate');
  assert.ok(world.overhead(1154,414,.9,0)>3.6);
  assert.equal(world.ground(1154,414,.9,6),4.7,'landing on the roof of the gate');
});
test('planting keeps all trunks inside the garden, on land and clear of buildings',()=>{
  assert.ok(grove.length>650);
  for(const [x,z] of grove){
    assert.ok(inGarden(x,z,parks[1]));
    for(const [water,...islands] of map.ponds)
      if(inGarden(x,z,water))assert.ok(islands.some(r=>inGarden(x,z,r)),`tree in water at ${x},${z}`);
    assert.equal(world.ground(x,z,.6),0);
  }
  assert.ok(grove.some(([x,z,h])=>h>30&&x>800&&x<940&&z>420&&z<560));
});
test('the formal garden has four avenues and an open rose garden axis',()=>{
  const rows=new Map();
  for(const [x,z,,,kind] of grove)if(kind==='plane'){
    const v=Math.round((z-728)*Math.cos(.744)-(x-1160)*Math.sin(.744));
    rows.set(v,(rows.get(v)??0)+1);
  }
  assert.deepEqual([...rows.values()],[35,35,35,35]);
  assert.ok([...rows.keys()].every(v=>Math.abs(v)>30));
});
test('the first bicycle ride through the blossom walk reaches the garden letter',()=>{
  const p=createTraveller(620,370,Math.atan2(30,-20));
  for(let i=0;i<700&&p.distance<36;i++){
    move(world,p,{go:true},1/120);
    assert.ok(!grove.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<3));
  }
  assert.ok(Math.hypot(p.x-650,p.z-390)<1);
});
test('beckoning paths across water have low timber decks with space between their railings',()=>{
  const bridges=map.garden.paths.filter(p=>p[6]);
  assert.ok(bridges.length>=5);
  for(const [x,z,c,s,len,w] of bridges){
    const a=x+c*len/2,b=z+s*len/2;
    assert.equal(world.ground(a,b,1.08),0);
    for(const side of [-1,1])assert.ok(world.ground(a-side*s*w/2,b+side*c*w/2,.12)>1);
  }
});
