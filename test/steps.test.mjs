import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,createTraveller,move,selectMode} from '../travel.mjs';

// Travel north, measuring the near and far edges in metres from the start.
function platform(h,near,far) {
  return [h,[-20,-near,20,-near,20,-far,-20,-far]];
}

function route(mode,blocks,y=0) {
  const world=createWorld(blocks,[-30,-100,30,25]);
  const p=createTraveller(0,0,0);
  p.y=y;
  selectMode(p,mode);
  function advance(seconds,input={go:true}) {
    for(let i=0;i<Math.round(seconds*120);i++) move(world,p,input,1/120);
  }
  return {p,advance};
}

for(const [mode,limit] of [['walk',.45],['bike',.32]]) {
  test(mode+' climbs a curb smoothly up to the limit but stops at a higher wall',()=>{
    for(const h of [limit-.001,limit]) {
      const {p,advance}=route(mode,[platform(h,4,7),platform(h+limit+.001,7,90)]);
      let intermediate=false;
      for(let i=0;i<360;i++) {
        advance(1/120);
        if(p.y>0&&p.y<h) intermediate=true;
      }
      assert.ok(p.z < -4 && p.z > -7,'cross the curb before the wall');
      assert.ok(intermediate,'ease into the step rather than teleporting');
      assert.equal(p.y,h);
      assert.equal(p.speed,0);
    }
  });

  test(mode+' continues up and down a staircase at speed',()=>{
    const stairs=Array.from({length:6},(_,i)=>platform((i+1)*.2,19+i*.5,32-i*.5));
    const {p,advance}=route(mode,stairs);
    let peak=0;
    for(let i=0;i<1200 && p.z>-36;i++) {
      advance(1/120);
      peak=Math.max(peak,p.y);
      assert.equal(p.blocked,false);
      assert.ok(!p.falling,'short steps should feel grounded');
    }
    assert.ok(p.z<=-36);
    assert.ok(Math.abs(peak-1.2)<.001);
    assert.equal(p.y,0);
  });

  test(mode+' leaves a roof under gravity, lands on a lower terrace and keeps moving',()=>{
    const {p,advance}=route(mode,[platform(16,-20,2),platform(4,2,90)],16);
    advance(1.3);
    assert.ok(p.z < -3 && p.y>4 && p.y<16);
    assert.ok(p.falling && p.verticalSpeed<0 && p.speed>3);
    const z=p.z,vy=p.verticalSpeed;
    advance(.13,{go:true,turn:1});
    assert.ok(p.z<z && p.x>0 && p.verticalSpeed<vy);
    advance(1.8);
    assert.equal(p.y,4);
    assert.equal(p.verticalSpeed,0);
    assert.ok(!p.falling && p.mode===mode && p.speed>3);
  });
}

test('the rider can take off during a drop without inheriting downward speed',()=>{
  const {p,advance}=route('bike',[platform(65,-20,2)],65);
  advance(1.8);
  assert.ok(p.falling && p.y<65 && p.y>0);
  const y=p.y;
  selectMode(p,'fly');
  advance(.3,{});
  assert.ok(!p.falling && p.y>y && p.mode==='fly');
});

test('a 45 cm step down stays smooth even when the adjacent elevations round differently',()=>{
  const {p,advance}=route('walk',[platform(.8,-5,2),platform(.35,2,12)],.8);
  for(let i=0;i<180;i++) {
    advance(1/120);
    assert.ok(!p.falling);
  }
  assert.equal(p.y,.35);
});

test('dropping beside taller walls never clips through a wall or skips the next roof',()=>{
  // Vary the drop and the landing height independently, including ground level.
  for(const h of [0,.1,5.4,80]) for(const drop of [.6,2,31,214]) {
    const blocks=[platform(h+drop,-20,2),platform(315,8,40)];
    if(h) blocks.push(platform(h,2,8));
    const {p,advance}=route('bike',blocks,h+drop);
    for(let i=0;i<1200;i++) {
      advance(1/120);
      assert.ok(p.y>=h && p.y<=h+drop && p.z>-8);
    }
    assert.ok(p.z<-5 && p.blocked);
    assert.equal(p.y,h);
    assert.equal(p.speed,0);
  }
});

test('turning upward just before touchdown cannot send a descending flyer below a roof',()=>{
  const {p,advance}=route('fly',[platform(12,-2,20)],12.03);
  p.verticalSpeed=-10;
  advance(1/120,{vertical:1});
  assert.ok(p.y>=12);
  advance(.4,{vertical:1});
  assert.ok(p.y>12 && p.mode==='fly');
});
