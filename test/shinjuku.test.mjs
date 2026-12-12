import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';

const cityFile = new URL('../shinjuku.json', import.meta.url);
test('Shinjuku includes the station approaches, tracks and distinct surveyed towers', () => {
  assert.ok(existsSync(cityFile), 'missing local city data');
  const city = JSON.parse(readFileSync(cityFile));
  assert.ok(city.buildings.length > 1000);
  assert.ok(city.roads.length > 100 && city.rails.length > 0);
  const hall = city.buildings.find(b => b[2] === '東京都庁第一本庁舎');
  const tower = city.buildings.find(b => b[2] === 'ＮＴＴドコモ代々木ビル');
  assert.ok(hall[1][0] < -700 && hall[0] > 190);
  assert.ok(tower[1][1] > 400 && tower[0] > 130);
  for (const [h,ring] of city.buildings) {
    assert.ok(h>0 && h<350);
    assert.ok(ring.length >= 6 && ring.length%2 === 0 && ring.every(Number.isFinite));
    assert.ok(ring.every(x => Math.abs(x)<1800));
  }
});

async function simulation() {
  const moduleURL = new URL('../travel.mjs', import.meta.url);
  assert.ok(existsSync(moduleURL), 'missing free movement');
  const {createWorld,createTraveller,move,selectMode,viewPose} = await import(moduleURL);
  const world = createWorld([[12,[-5,-10,5,-10,5,-8,-5,-8]]],[-30,-30,30,30]);
  const player = createTraveller(0,0,0);
  function run(seconds, input={}) {
    for (let i=0; i<Math.round(seconds*120); i++) move(world,player,input,1/120);
  }
  return {world,player,run,selectMode,viewPose};
}

test('stationary, accelerate, brake, dismount, reverse and turn', async () => {
  const {player:p,run,selectMode} = await simulation();
  run(1);
  assert.equal(p.z,0);
  run(.9,{go:true});
  assert.ok(p.z < -1 && p.speed>3);
  run(1,{brake:true});
  assert.equal(p.speed,0);
  selectMode(p,'walk');
  const z=p.z;
  run(.8,{brake:true});
  assert.ok(p.z>z);
  run(1,{turn:1,go:true});
  assert.ok(p.x>0 && p.speed < 6);
  selectMode(p,'bike');
  assert.equal(p.mode,'bike');
});

test('building walls stop both ground modes and remain solid below the roof', async () => {
  for (const mode of ['walk','bike','fly']) {
    const {player:p,run,selectMode} = await simulation();
    selectMode(p,mode);
    if(mode==='fly') {p.y=11.99; p.targetHeight=11.99;}
    run(4,{go:true});
    assert.ok(p.z>-8 && p.z<-6,mode);
  }
});

test('fly over a roof, land, take off and switch back to a ground mode', async () => {
  const {player:p,run,selectMode} = await simulation();
  selectMode(p,'fly');
  run(2,{vertical:1});
  assert.ok(p.y>12);
  p.z=-9;
  selectMode(p,'walk');
  assert.equal(p.mode,'fly');
  run(6);
  assert.equal(p.mode,'walk');
  assert.equal(p.y,12);
  selectMode(p,'fly');
  run(2);
  run(1,{go:true});
  assert.ok(p.z<-10);
  selectMode(p,'bike');
  run(6);
  assert.equal(p.mode,'bike');
  assert.equal(p.y,0);
});

test('flight ceiling, map edges and landing remain bounded with varying input', async () => {
  const {player:p,run,selectMode} = await simulation();
  selectMode(p,'fly');
  run(30,{go:true,vertical:1});
  assert.ok(p.y>=250 && p.y<=400 && p.z>=-30 && p.z<-28);
  let seed=7341;
  const rand=() => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<350;i++) {
    if(i%20===0) selectMode(p,['bike','walk','fly'][i%3]);
    run(.25,{go:rand()>.2,turn:Math.sign(rand()-.5),vertical:rand()>.6?1:-1});
    assert.ok(Math.abs(p.x)<=30 && Math.abs(p.z)<=30 && p.y>=0 && p.y<=400);
    assert.ok(p.y>=12 || p.x<=-5 || p.x>=5 || p.z<=-10 || p.z>=-8);
  }
});

test('four camera poses, including drag and zoom, keep a safe eye position', async () => {
  const {player:p,viewPose,world} = await simulation();
  const orbit={yaw:1.4,pitch:.5,distance:12};
  const poses=['first','third','chase','free'].map(v => viewPose(world,p,v,orbit));
  assert.ok(Math.abs(poses[0].z)<2 && poses[0].y>1);
  assert.ok(poses[1].z>3 && poses[2].z>poses[1].z);
  assert.ok(Math.abs(poses[3].x)>5);
  const near=viewPose(world,p,'free',{...orbit,distance:4});
  assert.ok(Math.abs(near.x)<Math.abs(poses[3].x));
  p.yaw=Math.PI;
  assert.ok(viewPose(world,p,'chase',orbit).z>-8);
});

test('map jumps and letters are reachable, with a clear first stretch along Koshu Kaido', async () => {
  const {prepare,stops,letters}=await import('../district.mjs');
  const {createWorld,createTraveller,move}=await import('../travel.mjs');
  const map=prepare(JSON.parse(readFileSync(cityFile)));
  const w=createWorld(map.buildings,map.bounds);
  for(const {x,z,name} of stops) assert.equal(w.ground(x,z,1.25),0,name);
  for(const [x,z,y] of letters) assert.ok(w.ground(x,z,1.25)<=y,[x,z,y].join(','));
  const p=createTraveller(stops[0].x,stops[0].z,stops[0].yaw);
  for(let i=0;i<7*120;i++) move(w,p,{go:true},1/120);
  assert.ok(p.distance>80);
  assert.ok(w.ground(-794,76)<200);
  assert.ok(w.ground(-805,44)>200);
});

test('climbing and descending keep a stable height after the controls are released', async()=>{
  const {player:p,run,selectMode}=await simulation();
  selectMode(p,'fly');
  run(4,{vertical:1});
  for (const sign of [-1,1]) {
    run(1,{vertical:sign});
    const before=p.y;
    run(.4);
    const slowing=p.y;
    run(2);
    assert.ok(sign*(slowing-before)>0);
    assert.ok(Math.abs(p.y-slowing)<.5,'a hover should not spring back after braking');
    assert.ok(Math.abs(p.verticalSpeed)<.1);
  }
});

test('a low free camera can look up from below a flying bird, never from below a street',async()=>{
  const {player:p,world,viewPose,run,selectMode}=await simulation();
  const orbit={yaw:.58,pitch:-.6,distance:11};
  assert.ok(viewPose(world,p,'free',orbit).y>0);
  selectMode(p,'fly');run(3);
  const eye=viewPose(world,p,'free',orbit);
  assert.ok(eye.y < p.y-3);
});

test('station glass, parked taxis and the Kabukicho gate posts are solid but leave the road clear',async()=>{
  const {prepare}=await import('../district.mjs');
  const {createWorld}=await import('../travel.mjs');
  const map=prepare(JSON.parse(readFileSync(cityFile)));
  const w=createWorld(map.buildings,map.bounds);
  assert.ok(w.ground(18.65,94.8)>8);
  assert.ok(w.ground(15.2,128.4)>1);
  assert.equal(w.ground(92.55,-392.46,1.08),0);
  assert.ok(w.ground(95.68,-391.5)>6);
  assert.equal(w.ground(17,118,1.08),0);
});
