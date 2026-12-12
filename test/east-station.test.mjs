import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createWorld,createTraveller,selectMode,move} from '../travel.mjs';

const moduleUrl=new URL('../east-station.mjs',import.meta.url);
async function station(){
  const data=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
  if(existsSync(moduleUrl)){
    const {prepareEast}=await import(moduleUrl);
    prepareEast(data);
  }
  return createWorld(data.buildings,data.bounds,data.layers);
}

test('east station has a usable apron beneath the north exit overhang',async()=>{
  const w=await station();
  assert.equal(w.ground(49,-180,1.08,0),0);
  assert.ok(w.overhead(49,-180,1,0)>3.6&&w.overhead(49,-180,1,0)<6);
  assert.ok(w.ground(49,-184,.2,0)===0&&w.overhead(49,-184,.2,0)===Infinity);
  assert.ok(w.ground(49,-173,.1,0)>=32);
});
test('the lion and the silver floral landmark occupy separate plazas without covering the letter',async()=>{
  const w=await station();
  assert.ok(w.ground(66,-199,.4,0)>1.5);
  assert.ok(w.ground(67.5,-197.3,.4,0)>.7,'stone planter behind the lion');
  assert.ok(w.ground(92,-98,.4,0)>6);
  assert.equal(w.ground(88,-114,1.25,0),0);
  assert.equal(w.ground(104,-127.5,1.1,0),0);
});
for(const mode of ['walk','bike']){
  test(mode+' from Shinjuku-dori reaches the northern entrance between the stairs and the lion',async()=>{
    const w=await station();
    const p=createTraveller(57,-207,-2.94);
    selectMode(p,mode);
    for(let n=0;n<1500&&p.distance<26;n++)move(w,p,{go:true},1/120);
    assert.ok(p.distance>=26&&p.y===0&&!p.blocked,JSON.stringify(p));
    p.yaw=Math.PI; // Face the doors squarely, otherwise the rider slides along the wall.
    for(let n=0;n<350;n++)move(w,p,{go:true},1/120);
    assert.ok(p.blocked&&p.z<=-177,'stop at the front doors');
  });
}
test('taxi rank occupies the east face while a pedestrian path remains open beside it',async()=>{
  const w=await station();
  assert.ok(w.ground(77.5,-123,1,0)>1);
  for(let z=-142;z<=-89;z++){
    const x=63.6+(z+178.7)*12.4/118.5+3.2;
    assert.equal(w.ground(x,z,1.08,0),0);
    assert.ok(w.overhead(x,z,1.08,0)>=3.6);
  }
});
