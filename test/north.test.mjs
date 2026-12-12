import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createWorld,createTraveller,move,selectMode} from '../travel.mjs';

const data=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
const entry=new URL('../north.mjs',import.meta.url);
if(existsSync(entry)) (await import(entry)).prepareNorth(data);
const w=createWorld(data.buildings,data.bounds,data.layers);

test('the Kabukicho tower crown and its lower glass podium have separate roof levels',()=>{
  assert.ok(w.ground(14,-629)>=222&&w.ground(14,-629)<=226);
  assert.ok(w.ground(4,-603)>59&&w.ground(4,-603)<110);
});
test('Shinjuku Toho roof terrace is lower than the hotel above it',()=>{
  assert.ok(w.ground(125,-540)>24&&w.ground(125,-540)<51);
  assert.ok(w.ground(139,-584)>116);
});
test('the red Ichibangai arch is on the street west of Central Road and its top is solid',()=>{
  assert.ok(w.overhead(47.35,-406,.3,0)>4.8&&w.overhead(47.35,-406,.3,0)<6);
  assert.ok(w.ground(47.35,-406,0,0)===0);
  assert.ok(w.ground(50.5,-405.1,.05)>7);
});
for (const mode of ['walk','bike']) test(mode+' passes under the arch, down Central Road and through the Golden Gai alley',()=>{
  for(const [x,z,yaw,len] of [[42,-388,.289,82],[86,-369,.294,143],[346,-407,1.935,57]]){
    const p=createTraveller(x,z,yaw);
    selectMode(p,mode);
    for(let i=0;i<4800&&p.distance<len;i++) move(w,p,{go:true},1/120);
    assert.ok(p.distance>=len,JSON.stringify(p));
    assert.equal(p.y,0);
  }
});
test('known signs reserve the correct survey blocks for streets across the northern map',()=>{
  for(const [x,z] of [[113,-398],[42,-418],[218,-1205],[386,-1248],[266,-410],[96,-740],[-32,-488],[-298,-1295],[739,-716]]){
    const blocks=[...(data.handmade||[])];
    assert.ok(blocks.some(([,r])=>createWorld([[10,r]],data.bounds).ground(x,z,1.5)>0),x+','+z);
  }
});

test('all sign faces sample the atlas and the Yunikavision panels face Yasukuni-dori', async t=>{
  const {drawNorth}=await import(entry);
  const before=globalThis.document;
  t.after(()=>{ if(before)globalThis.document=before;else delete globalThis.document; });
  const ctx=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const scene={add(mesh){this.labels=mesh.geometry.attributes;}};
  const props={local:()=>({slab(){},pos:(x,y,z)=>[x,y,z]}),puff(){}};
  drawNorth(scene,props,data,w);
  const {uv,position}=scene.labels;
  assert.ok(uv.array.every(c=>c>=0&&c<=1),'text cropped at atlas edge');
  const wall=[];
  for(let i=0;i<position.count;i++){
    const [x,y,z]=[position.getX(i),position.getY(i),position.getZ(i)];
    if(x>20&&x<48&&z< -359&&z> -370&&Math.abs(y-18.4)<1)
      wall.push((z+362.9)-(x-33.85)*4.2/25.1);
  }
  assert.equal(wall.length,4);
  assert.ok(wall.every(d=>d<-.5&&d> -2),'panel must stay parallel to the street wall');
});

test('Higashi-shinjuku A3 entrance occupies the plaza east of the corner block, without closing the street',()=>{
  assert.ok(w.ground(674,-827,.1)>3.7);
  assert.equal(w.ground(674,-846,.2),0);
  assert.ok([...data.handmade].some(([,r])=>createWorld([[10,r]],data.bounds).ground(650,-828,.1)>0));
});

test('the Eastside Square gallery has space for the bicycle below it and a matching sloped approach',()=>{
  assert.ok(w.overhead(701,-810,.3,0)>4&&w.overhead(701,-810,.3,0)<5.1);
  assert.equal(w.ground(701,-810,1,0),0);
  assert.ok(w.ground(701,-810)>5);
  assert.ok(w.ground(711,-814)>7);
  assert.equal(w.ground(664,-793),0);
  assert.ok(w.ground(675.5,-793)>2.4&&w.ground(675.5,-793)<3);
  for(const mode of ['bike','walk']){
    const p=createTraveller(665,-793,Math.PI/2);
    selectMode(p,mode);
    for(let i=0;i<1300&&p.x<684;i++)move(w,p,{go:true},1/120);
    assert.ok(p.x>=684&&p.y>5,JSON.stringify(p));
  }
});
