import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createWorld,createTraveller,move,selectMode} from '../travel.mjs';
import {prepareSouth} from '../south.mjs';
const map=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
prepareSouth(map);
const mod=new URL('../yoyogi.mjs',import.meta.url);
if(existsSync(mod))(await import(mod)).prepareYoyogi(map);
const w=createWorld(map.buildings,map.bounds,map.layers);
test('the Times Square upper glass floor is set back from the shopping facade',()=>{
  assert.ok(w.ground(130,307)>50&&w.ground(130,307)<65);
  assert.ok(w.ground(151,307)>68);
  assert.equal(w.ground(12,307,1.2),0);
  assert.equal(w.ground(175,466),46.9);
});
test('Yoyogi station west eaves give clearance to the bike and the crossing is accessible',()=>{
  assert.equal(w.ground(130,800,.3,0),0);
  const y=w.overhead(130,800,.3,0);
  assert.ok(y>3.7&&y<6);
  assert.equal(w.ground(103,823,1.1),0);
  assert.ok(w.ground(140,793)>7);
  assert.equal(w.ground(154,619,1),0);
});
test('East Deck crosses the existing rail shelters leaving space for the rider underneath',()=>{
  assert.equal(w.ground(83,316,.3,8),6.8);
  assert.ok(w.overhead(83,316,.3,8)>10.4);
  assert.ok(w.ground(83,316,.3)>11);
  assert.equal(w.ground(64,320,.3,0),0);
});
for(const mode of ['bike','walk'])test('cross from Southern Terrace, then turn south down the ramp by '+mode,()=>{
  const p=createTraveller(8,329,Math.PI/2-.167);
  selectMode(p,mode);
  function go(d){
    for(let i=0;i<3900&&p.distance<d;i++)move(w,p,{go:true},1/120);
    assert.ok(p.distance>=d,JSON.stringify(p));
    assert.equal(p.mode,mode);
    assert.equal(p.falling,false);
  }
  go(115);
  assert.ok(p.y>11);
  p.yaw+=Math.PI/2;
  go(169);
  assert.equal(p.y,0);
});
test('east arch occupies the strip beside the railway and keeps the street and rails clear',()=>{
  assert.ok(w.ground(207,763,.2)>5);
  assert.equal(w.ground(217,763,1.2),0);
  assert.equal(w.ground(198,763,1.2),0);
  assert.equal(w.ground(91,698,1.2),0);
});
