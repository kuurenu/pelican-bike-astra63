import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWorld,createTraveller,selectMode,move} from '../travel.mjs';
import {prepareSouth,southStop} from '../south.mjs';

const raw=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
function station() {
  const map=prepareSouth(structuredClone(raw));
  return {world:createWorld(map.buildings,map.bounds),stop:southStop};
}

test('the Miraina tower reaches its roof above the separate bus deck',()=>{
  const {world}=station();
  const tower=world.ground(125.7,167.68);
  assert.ok(tower>165&&tower<172,'the office tower should reach about 170 m');
  const deck=world.ground(24.54,182.06);
  assert.ok(deck>8&&deck<25,'a much lower bus terminal over the tracks');
  assert.equal(world.ground(17,118,1.25),0,'Koshu Kaido stays clear');
  assert.equal(world.ground(110,122,1),0,'the street-level shopping arcade stays open');
  assert.equal(world.ground(41,70),20.7,'preserve the original south station');
});

test('a rider fits all the way round the terminal, reaching the New South Gate from either side',()=>{
  const {world,stop}=station();
  // Three lines through measured points on the west passage, south plaza and east passage.
  for(const [x,z,X,Z] of [[-32.03,149.66,-9.58,260.4],[-9.58,260.4,104.6,237.25],[104.6,237.25,82.15,126.5]]) {
    for(let i=0;i<=120;i++){
      const u=x+(X-x)*i/120,v=z+(Z-z)*i/120;
      assert.equal(world.ground(u,v,1.1),0,'obstructed promenade at '+u+','+v);
    }
  }
  assert.ok(stop && stop.x>12 && stop.x<70 && stop.z>245 && stop.z<270);
  assert.equal(world.ground(stop.x,stop.z,1.3),0,'spawn above ground');
});

test('the stepped public overlook rises in rideable increments and meets a level landing',()=>{
  const {world}=station();
  // From plaza to the terrace edge, following the north/south decking joints.
  let prev=world.ground(62.43,251.18);
  assert.equal(prev,0,'plaza at grade');
  for(let i=1;i<=38;i++){
    const h=world.ground(62.43+.039734*i,251.18+.196013*i);
    assert.ok(h>=prev&&h-prev<.25,'tread outside walkable range');
    prev=h;
  }
  assert.ok(prev>.65 && prev<1.35,'landing above plaza level');
});

test('walk and bike up and down the actual viewing steps without mounting flight',()=>{
  const {world}=station();
  for (const mode of ['walk','bike']) {
    const p=createTraveller(62.03,249.22,Math.PI-.2);
    selectMode(p,mode);
    for(const [distance,elevation] of [[8.5,.9],[17,0]]) {
      for(let i=0;i<480&&p.distance<distance;i++) {
        move(world,p,{go:true},1/120);
        assert.equal(p.mode,mode);
        assert.ok(!p.blocked&&!p.falling);
      }
      assert.ok(p.distance>=distance);
      assert.ok(Math.abs(p.y-elevation)<.01);
      p.yaw+=Math.PI;
    }
  }
});

test('rail canopy roofs south of the plaza leave an open lane at each side',()=>{
  const {world}=station();
  assert.ok(world.ground(74,278)>6);
  assert.equal(world.ground(57,278),0);
  assert.equal(world.ground(86,278),0);
  assert.ok(world.ground(92,278)>5);
  assert.equal(world.ground(112,278),0);
});

test('preparing a refreshed district twice does not duplicate its station geometry',()=>{
  const map=prepareSouth(structuredClone(raw));
  const count=map.buildings.length;
  prepareSouth(map);
  assert.equal(map.buildings.length,count);
});
