// Use physical key positions. Arrow keys, Escape, Space and Shift remain
// available even when the configurable bindings have all been moved.
export const actions={
  go:['前進','KeyW'],brake:['ブレーキ・後退','KeyS'],left:['左旋回','KeyA'],right:['右旋回','KeyD'],
  up:['上昇','KeyE'],down:['下降','KeyQ'],walk:['徒歩','KeyZ'],bike:['自転車','KeyX'],
  fly:['離陸・着地','KeyF'],mouse:['視点操作・カーソル','KeyT'],camera:['視点切替','KeyC'],
  first:['一人称','Digit1'],third:['三人称','Digit2'],chase:['追尾','Digit3'],free:['自由カメラ','Digit4'],
  map:['地図','KeyM'],help:['遊び方','KeyH'],reset:['南口へ戻る','KeyR']
};
const fixed={ArrowUp:'go',ArrowDown:'brake',ArrowLeft:'left',ArrowRight:'right',ShiftLeft:'down',ShiftRight:'down'};
const defaults=Object.fromEntries(Object.entries(actions).map(([name,[,key]])=>[name,key]));
const valid=key=>typeof key==='string' && /^(Key[A-Z]|Digit[0-9])$/.test(key);
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const label=code=>code.replace(/^(Key|Digit)/,'');

export function readConfig(json) {
  const fallback={keys:{...defaults},sensitivity:100};
  let value;
  try {value=JSON.parse(json);} catch {return fallback;}
  if(!value?.keys || !Number.isFinite(value.sensitivity)) return fallback;
  const keys=Object.keys(defaults).map(k=>[k,value.keys[k]]);
  if(keys.some(([,key])=>!valid(key))||new Set(keys.map(([,v])=>v)).size!==keys.length) return fallback;
  return {keys:Object.fromEntries(keys),sensitivity:clamp(Math.round(value.sensitivity),25,250)};
}
export function actionFor(config,code) {
  return Object.hasOwn(fixed,code)?fixed[code]:Object.keys(config.keys).find(name=>config.keys[name]===code);
}
export function assign(config,name,code) {
  if(!Object.hasOwn(actions,name)||!valid(code))return config;
  const keys={...config.keys},other=actionFor(config,code);
  if(other) keys[other]=keys[name];
  keys[name]=code;
  return {...config,keys};
}

export function look(p,orbit,view,dx,dy,sensitivity) {
  if(!Number.isFinite(dx)||!Number.isFinite(dy))return;
  const yaw=dx*.005*sensitivity/100,tilt=dy*.004*sensitivity/100;
  const air=p.mode==='fly';
  if(view==='free') {
    orbit.yaw+=yaw;
    orbit.pitch=clamp(orbit.pitch+tilt,-1.1,1.48);
    return;
  }
  p.yaw+=yaw;
  if(view==='first') {
    orbit.look=clamp((orbit.look??(air?-.29:-.08))-tilt,-1.42,1.42);
  } else {
    const chase=view==='chase';
    if(chase) orbit.followYaw=(orbit.followYaw??p.yaw-yaw)+yaw;
    const base=chase?(air?.51:.37):(air?.32:.22);
    orbit.pitch=clamp((orbit.pitch??base)+tilt,-1.1,1.43);
  }
}
