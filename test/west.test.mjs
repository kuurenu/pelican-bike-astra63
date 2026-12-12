import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createWorld,createTraveller,move,selectMode} from '../travel.mjs';
const m=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
const moduleURL=new URL('../west.mjs',import.meta.url);
async function world(){
  const map=structuredClone(m);
  if(existsSync(moduleURL))(await import(moduleURL)).prepareWest(map);
  return createWorld(map.buildings,map.bounds,map.layers);
}

test('West bus platforms are covered passageways rather than four solid buildings',async()=>{
  const w=await world();
  for(const z of [-155,-165,-175,-186]){
    assert.equal(w.ground(-159,z,.4,0),0);
    const y=w.overhead(-159,z,.4,0);
    assert.ok(y>3.6&&y<6);
    assert.ok(w.ground(-159,z,.4)>y);
  }
});
test('Keio shopping frontage has an open arcade and Hatsudai station is clear of the avenue',async()=>{
  const w=await world();
  assert.equal(w.ground(-155,-46,.27,0),0);
  assert.ok(w.overhead(-155,-46,.27,0)>3.6);
  assert.ok(w.overhead(-155,-46,.27,0)<5);
  assert.equal(w.ground(-1264,971,1.1),0);
  assert.ok(w.ground(-1269,958,1.1)>4);
});
test('the station lobby and worksite stop the player without blocking the footway',async()=>{
  const w=await world();
  assert.equal(w.ground(-129,-155,.4),0);
  assert.equal(w.ground(-122,-155,.4),5.96);
  assert.ok(w.ground(-99,-155,.4)>10);
});
test('the demolished department store does not block the sky over the work zone',async()=>{
  const w=await world();
  assert.ok(w.ground(-84,-133)<20);
  assert.ok(w.ground(-129,21)>30);
  assert.ok(w.ground(-244,-52)>100);
});
test('the Opera City concert hall has a low roof, distinct from the tall office tower',async()=>{
  const w=await world();
  assert.ok(w.ground(-1208,842)>210);
  assert.ok(w.ground(-1276,757)<60);
  assert.equal(w.ground(-1274,990,1.25),0);
});
test('the three Park Tower crowns descend to the north',async()=>{
  const w=await world();
  const [s,m,n]=[w.ground(-862,558),w.ground(-882,523),w.ground(-902,488)];
  assert.ok(n>150&&m>n+10&&s>m+10);
});
test('the west approach and the landing beside the park waterfall stay open',async()=>{
  const w=await world();
  assert.ok(w.ground(-988,12)>=5);
  assert.equal(w.ground(-953,8,1.1),0);
  for(const mode of ['walk','bike']){
    const p=createTraveller(-216,-65,1.82);
    selectMode(p,mode);
    for(let n=0;n<1800&&p.distance<44;n++)move(w,p,{go:true},1/120);
    assert.ok(p.distance>=44&&!p.falling&&p.y===0);
  }
});

test('the city hall garden deck is 6.9 m above street, clearing the pickup and bike route',async()=>{
  const w=await world();
  assert.equal(w.ground(-850,85,1.08),0);
  assert.equal(w.ground(-834.3,84.5,.23),6.9);
  assert.ok(w.overhead(-834.3,84.5,.23,0)>5.2);
  assert.equal(w.ground(-839.35,100.7,.25,0),6);
  assert.equal(w.ground(-839.35,100.7,.25,7),6.9);
  for(const mode of ['walk','bike']){
    const p=createTraveller(-858.83,7.52,Math.PI-.188);
    selectMode(p,mode);
    for(let n=0;n<3900&&p.distance<97;n++)move(w,p,{go:true},1/120);
    assert.ok(p.distance>96,JSON.stringify(p));
    assert.equal(p.y,6.9);
  }
});
