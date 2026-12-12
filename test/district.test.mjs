import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWorld,createTraveller,move,selectMode} from '../travel.mjs';
import {prepare,stops} from '../district.mjs';

test('the location distinguishes the top of Koshu Kaido from the street underneath it',async()=>{
  const {locationAt}=await import('../district.mjs');
  assert.equal(typeof locationAt,'function');
  for(const s of stops)assert.equal(locationAt(s.x,s.z,s.y??0),s.name);
  for(const u of [-12,0,12,23]) {
    const [x,z]=xz(u,7);
    assert.equal(locationAt(x,z,-7.5),'甲州街道 高架下');
    assert.equal(locationAt(x,z,-1.35),'甲州街道 高架下');
    assert.equal(locationAt(x,z,0),'甲州街道');
    assert.equal(locationAt(x,z,45),'甲州街道');
  }
  const {x,z}=stops.at(-1);
  assert.notEqual(locationAt(x,z,60),'甲州街道 高架下');
  assert.equal(locationAt(-1100,-980,0),'西新宿');
});

const map=prepare(JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url))));
const world=createWorld(map.buildings,map.bounds,map.layers);
const [left,top,right,bottom]=map.bounds;
// Local coordinates along and across Koshu Kaido, map origin near the tourist centre.
const xz=(u,v)=>[148+Math.cos(.29)*u+Math.sin(.29)*v,84-Math.sin(.29)*u+Math.cos(.29)*v];
test('the full area extends past Okubo and across Shinjuku Gyoen to Sendagaya',()=>{
  assert.ok(left<=-1300&&top<=-1300&&right>=1320&&bottom>=1250);
  assert.ok(map.buildings.length>19500);
  for(const name of ['大久保駅','新大久保駅','千駄ケ谷駅','新宿駅 新南口','新宿駅 東南口','国立競技場']) {
    const stop=stops.find(s=>s.name===name);
    assert.ok(stop,name);
    assert.ok(left<=stop.x&&stop.x<right&&top<=stop.z&&stop.z<bottom);
    assert.equal(world.ground(stop.x,stop.z,1.1,stop.y??Infinity),stop.y??0,name);
  }
});
test('a continuous road passes beneath the Koshu Kaido deck',()=>{
  for(let i=-28;i<=33;i++){
    const [x,z]=xz(0,i);
    const h=world.ground(x,z,1.08,-6);
    assert.ok(h< -6,[i,h].join(' '));
    if(Math.abs(i)<16){
      assert.equal(world.ground(x,z,1),0);
      const roof=world.overhead(x,z,1,-6);
      assert.ok(roof>h+4 && roof<-.5);
    }
  }
  for(let i=-100;i<=128;i++) assert.equal(world.ground(...xz(i,0),1),0);
});
for(const mode of ['walk','bike']){
  test(mode+' crosses under the highway from the plaza and takes the upper road separately',()=>{
    for(const [u,v,y,yaw,dist] of [[0,-31,-7.5,Math.PI-.29,68],[-76,0,0,Math.PI/2-.29,164]]) {
      const p=createTraveller(...xz(u,v),yaw);
      selectMode(p,mode);p.y=y;
      for(let i=0;i<120*55&&p.distance<dist;i++) move(world,p,{go:true},1/120);
      assert.ok(p.distance>=dist,JSON.stringify(p));
      if(y) assert.ok(p.y< -6);
      else assert.equal(p.y,0);
    }
  });
  test(mode+' goes up and down the wide southeast staircase',()=>{
    for(const goingDown of [false,true]){
      const p=createTraveller(...xz(goingDown?-56:-21,-31),goingDown?Math.PI/2-.29:-Math.PI/2-.29);
      selectMode(p,mode);p.y=goingDown?0:-7.5;
      for(let i=0;i<120*15&&p.distance<34;i++) move(world,p,{go:true},1/120);
      assert.ok(p.distance>=34,JSON.stringify(p));
      assert.ok(Math.abs(p.y-(goingDown?-7.5:0))<.1,JSON.stringify(p));
    }
  });
}

test('the southeast stair landing has a solid gate line, a canopy, and an open left turn to the bridge',()=>{
  for(const v of [-34,-30,-26]){
    assert.ok(world.ground(...xz(-63.5,v),0,.4)>5);
    assert.ok(world.ground(...xz(-61.4,v),1.08,.4)>.45);
    const top=world.ground(...xz(-57.5,v),0);
    assert.ok(top>5&&top<6);
    const overhead=world.overhead(...xz(-57.5,v),.2,0);
    assert.ok(overhead>4.7&&overhead<5.1);
  }
  for(const mode of ['walk','bike']){
    const p=createTraveller(...xz(-57.5,-32),Math.PI-.29);
    selectMode(p,mode);
    for(let i=0;i<1200&&p.distance<29;i++)move(world,p,{go:true},1/120);
    assert.ok(p.distance>=29&&!p.falling&&!p.blocked&&p.y===0,mode);
  }
});

test('map jumps land at the correct altitude and all destination pins can be selected',async()=>{
  const maps=await import('../district.mjs');
  assert.equal(typeof maps.pinFor,'function');
  assert.ok(stops.some(s=>s.name==='甲州街道 高架下'));
  const used=[];
  for(let i=0;i<stops.length;i++){
    const {x,z,y=0,name}=stops[i];
    const [a,b]=maps.pinFor(i,map.bounds);
    assert.equal(world.ground(x,z,1.08,y+.05),y,name);
    assert.ok(a>24 && b>24 && a<1076 && b<1101,name);
    assert.ok(used.every(([u,v])=>Math.hypot(a-u,b-v)>49),name);
    used.push([a,b]);
  }
});
