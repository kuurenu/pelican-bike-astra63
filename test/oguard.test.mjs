import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTraveller,createWorld,move,selectMode} from '../travel.mjs';

import {prepareGuard,guardStop} from '../oguard.mjs';

function station() {
  const map=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
  map.layers=[{ring:[-20,0,-15,0,-15,10,-20,10],y:6.5}];
  prepareGuard(map);
  return {w:createWorld(map.buildings,map.bounds,map.layers),stop:guardStop};
}

test('the railway above Yasukuni-dori has distinct overhead, road, and track elevations',()=>{
  const {w}=station();
  assert.ok(w.ground(-57,-382)>6&&w.ground(-57,-382)<9);
  assert.ok(w.overhead(-57,-382,0,0)>4.6&&w.overhead(-57,-382,0,0)<7);
  assert.equal(w.ground(-57,-382,0,0),0);
  assert.equal(w.ground(-76,-327,1.2),0,'allow the nearby letter');
  assert.equal(w.ground(-17,5),6.5,'keep other overpasses');
  assert.equal(w.overhead(-119,-377),Infinity);
});

for(const mode of ['walk','bike']) {
  test(mode+' can pass through the real O-guard along the avenue from both ends',()=>{
    const {w,stop}=station();
    assert.ok(stop&&stop.x< -100&&stop.x>-150&&stop.z<-370&&stop.z>-390);
    const p=createTraveller(stop.x,stop.z,stop.yaw);
    selectMode(p,mode);
    for(const direction of [1,-1]) {
      let covered=0;
      for(let i=0;i<4100&&(direction>0?p.x<-8:p.x>stop.x+.5);i++) {
        move(w,p,{go:true},1/120);
        assert.equal(p.y,0);
        assert.ok(!p.blocked&&!p.falling);
        if(w.overhead(p.x,p.z,0,p.y)<10)covered++;
      }
      assert.ok(covered>200);
      assert.ok(direction>0?p.x>=-8:p.x<=stop.x+.5);
      p.yaw+=Math.PI;
    }
  });

  test(mode+' can climb the approach, traverse the track deck and leave down the other bank',()=>{
    const {w}=station();
    const p=createTraveller(-79.5,-505,2.9606);
    selectMode(p,mode);
    let high=0;
    for(let i=0;i<7600&&p.z<-257;i++) {
      move(w,p,{go:true},1/120);
      high=Math.max(high,p.y);
      assert.ok(!p.blocked&&!p.falling);
    }
    assert.ok(high>=7 && p.z>=-257);
    assert.ok(p.y<.01);
  });
}

test('animated trains stay above the roadway while crossing the common deck',async()=>{
  const {Scene,Vector3,Matrix4}=await import('../vendor/three.module.js');
  const {guardTrains}=await import('../oguard.mjs');
  assert.ok(guardTrains,'the original north train must use the new bridge');
  const scene=new Scene(),update=guardTrains(scene);
  const matrix=new Matrix4(),p=new Vector3();
  let crossings=0,approaches=0;
  for(let t=0;t<32;t+=.5) {
    update(t);
    for(const mesh of scene.children)for(let i=0;i<mesh.count;i++) {
      mesh.getMatrixAt(i,matrix);
      p.setFromMatrixPosition(matrix);
      if(p.z>-397 && p.z<-367){
        assert.ok(p.y>7.35 && p.y<12,'the train should clear the deck and remain on the rails');
        crossings++;
      }
      if(p.z<-512&&p.y<4) approaches++;
    }
  }
  assert.ok(crossings>100&&approaches>100,'trains need to cross the bridge and return to grade');
});
