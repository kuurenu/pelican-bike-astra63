import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as district from '../district.mjs';
import {prepare,stops} from '../district.mjs';
import {createWorld,createTraveller,viewPose} from '../travel.mjs';
import * as boulevard from '../shinjuku-dori.mjs';

const raw=JSON.parse(readFileSync(new URL('../shinjuku.json',import.meta.url)));
const map=prepare(raw);
const world=createWorld(map.buildings,map.bounds,map.layers);
test('area labels follow the full garden, central park and outer streets',()=>{
  for(const [x,z,name] of [[1150,715,'新宿御苑'],[1084,387,'新宿御苑'],[-1064,21,'新宿中央公園'],[360,1034,'千駄ヶ谷'],[49,602,'代々木'],[800,-546,'東新宿'],[215,-689,'歌舞伎町']])
    assert.equal(district.locationAt(x,z,0),name);
});
test('a shared stop link resolves exactly one valid map number or falls back to South Exit',()=>{
  assert.equal(typeof district.linkedStop,'function');
  for(let i=-10;i<stops.length+25;i++)
    assert.equal(district.linkedStop('#spot='+i),i>=1&&i<=stops.length?i-1:0);
  for(const s of ['','#spot=02','#spot=2&x=4','#spot=2.5','#spot=2/','#spot=NaN','#spot=2e1','#spot='+('9'.repeat(2048)),null,{},2]){
    assert.equal(district.linkedStop(s),0);
  }
});
test('the arrival camera puts the plaza highlights to the side of the bird and clears the nearby shops',()=>{
  for(const [index,x,z] of [[17,28.6,-268.9],[19,305,-139],[20,92,-98],[22,347,-406],[24,674,-827]]){
    const stop=stops[index-1];
    assert.ok(stop.shot,stop.name);
    const [yaw,pitch,distance]=stop.shot;
    const p=createTraveller(stop.x,stop.z,stop.yaw);
    const eye=viewPose(world,p,'free',{yaw,pitch,distance});
    const dist=Math.hypot(eye.x-p.x,eye.z-p.z);
    assert.ok(dist>5.4,stop.name+' has room for camera '+dist);
    const angle=Math.atan2(x-eye.x,eye.z-z)-yaw;
    const off=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)));
    assert.ok(off>.21&&off<.71,stop.name+' landmark offset '+off);
  }
});
test('the main shopping street has surveyed facades all the way past Isetan',()=>{
  const assignments=map.dori;
  for(const name of ['新宿高野','新宿中村屋','紀伊國屋書店','ビックカメラ','ISETAN','世界堂','新宿ピカデリー','Flags','新宿広小路郵便局','ZARA']) {
    const entry=assignments.find(o=>o.title===name);
    assert.ok(entry,name);
    assert.ok(map.handmade.has(entry.block));
    const {x,z,w,yaw}=boulevard.face(entry.block,entry.edges[0]);
    assert.ok(w>3&&Number.isFinite(yaw));
    assert.ok(world.ground(x-.45*Math.sin(yaw),z-.45*Math.cos(yaw),.01)>3,name);
    assert.ok(world.ground(x+1.1*Math.sin(yaw),z+1.1*Math.cos(yaw),.01)<1,name);
  }
});
test('the open corner stall, adjoining redevelopment and LED wall are separate facades',()=>{
  const out=[];
  const props={local(){return {slab(){},sign(...p){out.push(p[5]);},pos(){return [0,0,0];}}},block(){},puff(){},tree(){}};
  boulevard.drawDori(null,props,map,world);
  assert.equal(out.filter(s=>s==='新宿屋台苑').length,1);
  assert.ok(out.includes('貝道')&&out.includes('布袋')&&out.includes('辛麺'));
  assert.ok(out.includes('BLUE ELEPHANT'));
  const stall=map.dori.find(o=>o.title==='新宿屋台苑');
  assert.ok(stall.block[0]<9);
  assert.ok(world.ground(44,-234,1.25)===0);
  assert.ok(world.ground(29,-274,.1)>=18);
});
test('the former Marui Curren is clear beside the narrow Shinjuku-dori shops',()=>{
  assert.ok(world.ground(187,-220,.1)<4);
  for(const t of ['眼鏡市場','新宿東口献血ルーム','星乃珈琲店','AOKI','ココカラファイン']){
    const o=map.dori.find(o=>o.title===t);
    assert.ok(o,t);
    const {x,z,yaw}=boulevard.face(o.block,o.edges[0]);
    assert.ok(world.ground(x+1.23*Math.sin(yaw),z+1.23*Math.cos(yaw),.01)<1,t);
  }
});
test('the special signs never relocate to an unrelated plot when a footprint is absent',()=>{
  const small={buildings:[[13,[0,0,0,12,24,12,24,0]]]};
  boulevard.prepareDori(small);
  assert.equal(small.dori.length,0);
});
test('visitors can jump directly to both sides of the exit and to the shopping streets',()=>{
  for(const s of ['新宿駅 中央東口','東口駅前ビジョン','新宿通り','新宿三丁目','セントラルロード','ゴールデン街','高島屋','東新宿駅'])
    assert.ok(stops.some(p=>p.name===s),s);
});
