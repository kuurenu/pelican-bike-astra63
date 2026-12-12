import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {viewPose,createTraveller} from '../travel.mjs';

async function controls() {
  const source=new URL('../controls.mjs',import.meta.url);
  assert.ok(existsSync(source),'FPS and binding controls missing');
  return import(source);
}
test('keys are unique, remapping exchanges keys and leaves escape and arrow keys reserved',async()=>{
  const {readConfig,assign,actionFor}=await controls();
  const base=readConfig(null);
  assert.equal(actionFor(base,'KeyT'),'mouse');
  const c=assign(base,'mouse','KeyF');
  assert.equal(actionFor(c,'KeyF'),'mouse');
  assert.equal(actionFor(c,'KeyT'),'fly');
  assert.equal(actionFor(c,'ArrowUp'),'go');
  assert.equal(actionFor(base,'KeyF'),'fly');
  for(const k of ['Escape','ArrowUp','ControlLeft','Tab','','Space','KeyAA']) assert.deepEqual(assign(c,'mouse',k),c);
  assert.deepEqual(assign(c,'__proto__','KeyY'),c);
});
test('saved settings round trip without collisions after arbitrary key swaps',async()=>{
  const {readConfig,assign,actionFor}=await controls();
  let c=readConfig(null);
  const names=Object.keys(c.keys);
  let seed=4172;
  const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<700;i++){
    const a=names[Math.floor(next()*names.length)];
    const k=next()<.75?'Key'+String.fromCharCode(65+Math.floor(next()*26)):'Digit'+Math.floor(next()*10);
    c=assign(c,a,k);
    assert.equal(actionFor(c,k),a);
    assert.equal(new Set(Object.values(c.keys)).size,names.length);
    assert.deepEqual(readConfig(JSON.stringify(c)),c);
  }
});
test('damaged settings reset safely and sensitivity stays between 25 and 250 percent',async()=>{
  const {readConfig}=await controls();
  const base=readConfig(null);
  for(const raw of ['','{','null','42','[]','{"keys":{"mouse":"Tab"}}',JSON.stringify({...base,keys:{...base.keys,mouse:'KeyW'}})]) assert.deepEqual(readConfig(raw),base);
  for(const n of [24,25,26,249,250,251]) {
    assert.equal(readConfig(JSON.stringify({...base,sensitivity:n})).sensitivity,Math.min(250,Math.max(25,n)));
  }
});
const world={ground:()=>0};
test('moving right and up looks right and up in every view and free orbit leaves direction of travel alone',async()=>{
  const {look}=await controls();
  for(const view of ['first','third','chase','free']) {
    const p=createTraveller(0,0,0);
    const orbit={yaw:0,pitch:.3,distance:10,followYaw:0};
    const before=viewPose(world,p,view,orbit);
    const angle=v=>Math.atan2(v.tx-v.x,v.z-v.tz);
    const tilt=v=>Math.atan2(v.ty-v.y,Math.hypot(v.tx-v.x,v.tz-v.z));
    look(p,orbit,view,42,-46,100);
    const after=viewPose(world,p,view,orbit);
    assert.ok(angle(after)>angle(before),view+' right');
    assert.ok(tilt(after)>tilt(before),view+' up');
    assert.equal(p.yaw===0,view==='free');
    look(p,orbit,view,0,-1e5,100);
    const sky=viewPose(world,p,view,orbit);
    assert.ok(tilt(sky)>.45 && tilt(sky)<Math.PI/2 && sky.y>0,view+' up from street');
    look(p,orbit,view,0,1e5,100);
    const street=viewPose(world,p,view,orbit);
    assert.ok(tilt(street)<-.55 && tilt(street)>-Math.PI/2 && street.y>0,view+' down');
  }
});
test('mouse sensitivity scales relative deltas and opposite motions cancel',async()=>{
  const {look}=await controls();
  const p=createTraveller(0,0,0),orbit={};
  look(p,orbit,'first',30,-20,50);
  const a=p.yaw;
  look(p,orbit,'first',-15,10,100);
  assert.ok(a>0);
  assert.ok(Math.abs(p.yaw)<1e-8 && Math.abs(orbit.look+.08)<1e-8);
});
