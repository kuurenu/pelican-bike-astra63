import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,createTraveller,move,selectMode,viewPose} from '../travel.mjs';

const rectangle=(w,n,e,s)=>[w,n,e,n,e,s,w,s];
const bounds=[-100,-100,100,100];
const cutting=[
  {ring:rectangle(-12,-25,12,25),terrain:true,y:-7.5},
  {ring:rectangle(-12,25,12,55),terrain:true,y:-7.5,slopeZ:.25},
  {ring:rectangle(-12,-55,12,-25),terrain:true,y:0,slopeZ:-.25}
];
const deck={ring:rectangle(-36,-12,36,12),y:0,depth:1.25};
const junction=createWorld([],bounds,[...cutting,deck]);
const tick=(p,input={go:true},world=junction)=>move(world,p,input,1/120);

test('upper and lower road surfaces at a single point remain distinct',()=>{
  assert.equal(junction.ground(0,0),0);
  assert.equal(junction.ground(0,0,0,0),0);
  assert.equal(junction.ground(0,0,0,-.01),-7.5);
  assert.equal(junction.ground(0,40),-3.75);
  assert.equal(junction.ground(0,-25),-7.5);
  assert.equal(junction.overhead(0,0,0,-7.5),-1.25);
  assert.equal(junction.overhead(0,0,0,0),Infinity);
  assert.equal(junction.overhead(0,13),Infinity);
  const w=createWorld([[27,rectangle(-3,-3,3,3)]],bounds,[...cutting,deck]);
  assert.equal(w.ground(0,0,0,-7.5),27,'solid foundations intersect both roads');
});

for(const mode of ['walk','bike']) {
  test(mode+' crosses the bridge, then uses both ramps without rising through the bridge',()=>{
    const top=createTraveller(-34,0,Math.PI/2);
    selectMode(top,mode);
    for(let i=0;i<2200&&top.x<34;i++){
      tick(top);
      assert.equal(top.y,0);
    }
    assert.ok(top.x>=34);
    const p=createTraveller(0,60,0);
    selectMode(p,mode);
    let below=0;
    for(let i=0;i<3600&&p.z>-60;i++){
      tick(p);
      if(Math.abs(p.z)<12) {
        assert.equal(p.y,-7.5);
        below++;
      }
      assert.ok(!p.blocked&&!p.falling && p.y>=-7.5 && p.y<=0);
    }
    assert.ok(below>100 && p.z<=-60);
    assert.equal(p.y,0);
  });
}

test('leaving the upper deck under gravity lands on the sunken road',()=>{
  const p=createTraveller(0,10,Math.PI);
  selectMode(p,'walk');
  for(let i=0;i<160;i++) tick(p);
  assert.ok(p.falling && p.y<0 && p.y>-7.5);
  for(let i=0;i<160;i++) tick(p,{});
  assert.equal(p.y,-7.5);
  assert.equal(p.mode,'walk');
  assert.ok(!p.falling);
});

test('a steep stair run joins the upper deck and the lower road in both directions',()=>{
  const w=createWorld([],bounds,[
    {ring:rectangle(-12,-25,12,40),terrain:true,y:-7.5},
    {ring:rectangle(-4,12,4,24),terrain:true,y:0,slopeZ:-.625},
    deck
  ]);
  for(const mode of ['walk','bike']) for(const descending of [true,false]) {
    const p=createTraveller(0,descending?7:30,descending?Math.PI:0);
    p.y=descending?0:-7.5;
    selectMode(p,mode);
    for(let i=0;i<800 && (descending?p.z<30:p.z>7);i++) {
      tick(p,{go:true},w);
      assert.ok(!p.falling&&!p.blocked);
      const slope=Math.min(0,Math.max(-7.5,(12-p.z)*.625));
      assert.ok(Math.abs(p.y-slope)<.2,'stay close to the stair treads');
    }
    assert.ok(descending?p.z>=30:p.z<=7);
    assert.equal(p.y,descending?-7.5:0);
  }
});

test('fixtures below grade project above the lower road without blocking the higher level',()=>{
  const w=createWorld([[-5,rectangle(-2,-2,2,2)]],bounds,[...cutting,deck]);
  assert.equal(w.ground(0,0,0,-7.5),-5);
  assert.equal(w.ground(0,0,0,0),0);
});

test('bicycle grade follows the wheelbase direction, including across a slope',()=>{
  const p=createTraveller(0,40,0);
  p.y=-3.75;
  tick(p,{});
  assert.ok(Math.abs(p.grade-Math.atan(-.25))<1e-6);
  p.yaw=Math.PI/2;
  tick(p,{});
  assert.ok(Math.abs(p.grade)<1e-6);
  p.yaw=Math.PI;
  tick(p,{});
  assert.ok(Math.abs(p.grade-Math.atan(.25))<1e-6);
  selectMode(p,'fly');
  tick(p,{});
  assert.equal(p.grade,0);
});

test('takeoff on the lip of a deck cannot drop a rider through its surface',()=>{
  const w=createWorld([],bounds,[{ring:rectangle(-4,-4,4,4),y:.28,depth:.2}]);
  const p=createTraveller(0,4.3,0);
  p.speed=15;
  tick(p,{go:true},w);
  assert.ok(p.z<4.2 && p.y>0);
  selectMode(p,'fly');
  tick(p,{vertical:1},w);
  assert.ok(p.y>=.28);
});

test('a low opening admits a pedestrian but stops the taller bicycle before its head clips',()=>{
  const w=createWorld([],bounds,[{ring:deck.ring,y:4,depth:1}]);
  const p=createTraveller(0,18,0);
  for(let i=0;i<200;i++) tick(p,{go:true},w);
  assert.ok(p.z>12 && p.blocked);
  selectMode(p,'walk');
  for(let i=0;i<400;i++) tick(p,{go:true},w);
  assert.ok(p.z<2 && p.z>-4);
  selectMode(p,'bike');
  tick(p,{},w);
  assert.equal(p.mode,'walk','no mounting inside the low deck');
});

test('takeoff stops at the underside, can land underneath, and still works in the open',()=>{
  const p=createTraveller(0,0,0);
  p.y=-7.5;
  selectMode(p,'fly');
  for(let i=0;i<250;i++){
    tick(p,{vertical:1});
    assert.ok(p.y+2.7<=-1.25);
  }
  assert.ok(p.y>-5.5 && p.mode==='fly' && p.verticalSpeed===0);
  selectMode(p,'bike');
  for(let i=0;i<120;i++) tick(p,{});
  assert.equal(p.y,-7.5);
  assert.equal(p.mode,'bike');
  p.z=-18;
  selectMode(p,'fly');
  for(let i=0;i<120;i++) tick(p,{vertical:1});
  assert.ok(p.y>0);
});

test('a raised overpass has a rideable sloping deck, overhead clearance follows its slope',()=>{
  const ramp={ring:rectangle(0,-10,20,10),y:0,slopeX:.25};
  const span={ring:rectangle(20,-10,37,10),y:5};
  const w=createWorld([],bounds,[ramp,span]);
  assert.equal(w.ground(16,0),4);
  assert.equal(w.ground(16,0,0,0),0);
  assert.equal(w.overhead(16,0,0,0),3);
  const p=createTraveller(-2,0,Math.PI/2);
  for(let i=0;i<360;i++) tick(p,{go:true},w);
  assert.ok(p.x>22 && p.x<37);
  assert.equal(p.y,5);
});

test('all views see the lower road and the camera arm cannot pass through a deck',()=>{
  // Even the furthest zoom of the chase camera must be inside this tunnel.
  const tunnel=createWorld([],bounds,[...cutting,{...deck,ring:rectangle(-36,-23,36,23)}]);
  const p=createTraveller(0,0,0);
  p.y=-7.5;
  for(const mode of ['walk','bike','fly']) {
    selectMode(p,mode);
    for(const view of ['first','third','chase','free']) {
      for(const pitch of [-1.1,.35,1.2]){
        const v=viewPose(tunnel,p,view,{yaw:0,distance:9,pitch});
        assert.ok(v.y>-7.5 && v.y<-1.25,mode+' '+view+' '+pitch);
        if(view!=='first' && pitch===.35) assert.ok(v.z>3,'avoid clipping into the rider');
      }
    }
  }
});
