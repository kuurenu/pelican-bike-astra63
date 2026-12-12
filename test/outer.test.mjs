import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWorld,createTraveller,move} from '../travel.mjs';
import {prepareOuter} from '../outer.mjs';

const map=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
const existing={ring:[0,0,0,3,3,3,3,0],y:7,depth:1};
map.layers=[existing];
prepareOuter(map);
const world=createWorld(map.buildings,map.bounds,map.layers);

test('National Stadium is hollow with a solid roof around the open playing field',()=>{
  assert.equal(world.ground(1272,1354,1),0);
  assert.equal(world.ground(1272,1310,1),0);
  for(const x of [1168,1376])assert.ok(world.ground(x,1354)>40);
  assert.ok(world.ground(1088,1158)>18,'the separate Tokyo gymnasium keeps its dome');
  assert.equal(world.overhead(2,2,0,0),6,'other elevated decks remain in the world');
});

test('walk and cycle into the playing field through the northern portal',()=>{
  for(const mode of ['walk','bike']){
    const p=createTraveller(1320,1195,-Math.PI+.292);
    p.mode=mode;
    for(let i=0;i<(mode==='walk'?34:11)*120;i++)move(world,p,{go:true},1/120);
    assert.ok(p.z>1320,'blocked stadium entry '+mode+' '+p.x+','+p.z);
    assert.equal(p.y,0);
  }
});

test('Okubo-dori crosses under the Shin-Okubo platforms with bicycle headroom',()=>{
  const p=createTraveller(25,-1247,-1.52);
  assert.ok(world.ground(-22,-1249)>8);
  assert.ok(world.overhead(-22,-1249,1,0)>4);
  assert.ok(world.overhead(-22,-1249,1,0)<9);
  for(let i=0;i<120*6;i++)move(world,p,{go:true},1/120);
  assert.ok(p.x < -42,'drive through the full underpass');
  assert.equal(p.y,0);
  for(const [x,z] of [[-332,-1234],[1000,1053],[-1274,990],[1328,1159]]) {
    assert.equal(world.ground(x,z,1.5),0,'street spawn '+x+','+z);
  }
});
