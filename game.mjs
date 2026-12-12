import {readConfig,actionFor,assign,label,look,actions} from './controls.mjs';
import * as T from './vendor/three.module.js';
import {createWorld,createTraveller,move,selectMode,viewPose,ceiling} from './travel.mjs?v=2';
import {prepare,stops,letters,parks,pinFor,locationAt,linkedStop} from './district.mjs?v=3';
import {createActor} from './actor.mjs?v=2';
import {makeCity} from './city.mjs?v=3';

const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const modes=all('[data-mode]');
const cameras=all('#choices button');
const views=cameras.map(b=>b.dataset.view);
const mini=$('#mini'), atlas=$('#atlas'), ride=$('#ride');
const cameraButton=$('#camera');
const info=$('#help'),mapPanel=$('#map');

function drawMap(map) {
  const [l,t,r,b]=map.bounds;
  const off=document.createElement('canvas');
  off.width=(r-l); off.height=(b-t);
  const pen=off.getContext('2d');
  pen.translate(-l,-t);
  pen.fillStyle='#cddbd5';pen.fillRect(l,t,r-l,b-t);
  pen.lineJoin='round';pen.lineCap='round';
  function path(ring) {
    pen.beginPath();pen.moveTo(ring[0],ring[1]);
    for(let i=2;i<ring.length;i+=2) pen.lineTo(ring[i],ring[i+1]);
  }
  for(const ring of parks) {path(ring);pen.fillStyle='#79bd79';pen.fill();}
  for(const lake of map.ponds) {
    pen.beginPath();
    for(const ring of lake) {
      pen.moveTo(ring[0],ring[1]);
      for(let j=2;j<ring.length;j+=2)pen.lineTo(ring[j],ring[j+1]);
      pen.closePath();
    }
    pen.fillStyle='#4aafc0';pen.fill('evenodd');
  }
  for(const ring of map.rails) {path(ring);pen.lineWidth=3;pen.strokeStyle='#917871';pen.stroke();}
  for(const [w,ring] of map.roads) {
    path(ring);pen.lineWidth=Math.max(w*.85,2);pen.strokeStyle=w>18?'#ffedab':'#fffdf0';pen.stroke();
  }
  for(const [height,ring] of map.buildings) {
    path(ring);pen.fillStyle=height>65?'#5487a3':'#8eb3bb';pen.fill();
  }
  const text=(g,s,x,y,c,size)=>{
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='900 '+size+'px Arial';g.fillText(s,x,y);
  };
  return function draw(target,p,mail) {
    const full=target===atlas;
    const ctx=target.getContext('2d');
    const scale=target.width/(full?r-l:p.mode==='fly'?570:268);
    const x0=full?-l*scale:target.width/2-p.x*scale;
    const z0=full?-t*scale:target.height/2-p.z*scale;
    ctx.fillStyle='#92b7c4';ctx.fillRect(0,0,target.width,target.height);
    ctx.drawImage(off,l*scale+x0,t*scale+z0,(r-l)*scale+1,(b-t)*scale+1);
    const places=full&&$('#destinations').getAttribute('aria-pressed')==='true';
    if(places) stops.forEach(({x,z},i)=>{
      const [a,d]=pinFor(i,map.bounds);
      ctx.beginPath();ctx.moveTo(x*scale+x0,z*scale+z0);ctx.lineTo(a,d);
      ctx.strokeStyle='#12354d';ctx.lineWidth=4;ctx.stroke();
      ctx.beginPath();ctx.arc(a,d,22,0,7);ctx.fillStyle='#0b6076';ctx.fill();
      ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();
      text(ctx,i+1,a,d+1,'#fff',28);
    });
    if(!places) for(const {x,z,y,model} of mail) if(model.visible) {
      const a=x*scale+x0,d=z*scale+z0-(full?30:0);
      ctx.save();ctx.translate(a,d);
      if(y>0){
        ctx.beginPath();ctx.arc(0,0,20,0,7);ctx.lineWidth=5;ctx.strokeStyle='#167bdc';ctx.stroke();
        if(full) {
          ctx.fillStyle='#155b91';ctx.fillRect(-38,-58,76,31);
          text(ctx,y+'m',0,-42,'#fff',22);
        }
      }
      ctx.lineWidth=2.7;ctx.fillStyle='#ffcf40';ctx.strokeStyle='#7c401f';
      ctx.fillRect(-13,-9,26,18);ctx.strokeRect(-13,-9,26,18);
      ctx.beginPath();ctx.moveTo(-13,-9);ctx.lineTo(0,3);ctx.lineTo(13,-9);ctx.stroke();ctx.restore();
    }
    ctx.save();ctx.translate(p.x*scale+x0,p.z*scale+z0);
    ctx.rotate(p.yaw);
    if(places)ctx.scale(.65,.65);
    ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(-15,14);ctx.lineTo(0,8);ctx.lineTo(15,14);
    ctx.closePath();ctx.lineWidth=8;ctx.strokeStyle='#fffbed';ctx.stroke();
    ctx.lineWidth=4;ctx.strokeStyle='#172f48';ctx.stroke();ctx.fillStyle='#ff5043';ctx.fill();
    ctx.restore();
    text(ctx,'N',target.width/2,25,'#11344d',27);
  };
}

async function start() {
  const data=await fetch('./shinjuku.json?v=3');
  if(!data.ok) throw Error('地図を読み込めませんでした');
  const map=prepare(await data.json());
  const renderer=new T.WebGLRenderer({canvas:ride,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.075,3000);
  const world=createWorld(map.buildings,map.bounds,map.layers);
  const actor=createActor(scene);
  const updateCity=makeCity(scene,map,world);
  const draw=drawMap(map);
  const mail=letters.map(([x,z,y])=>{
    const model=actor.letterTemplate.clone();
    model.scale.setScalar(y>0?3:1.35);
    scene.add(model);return {x,z,y,model};
  });

  let driving=false;
  let arrival, p, view='third',orbit,hero=1,count=0,elapsed=0,buffer=0,noticeEnd=0,prevMode;
  const keys=new Set(),touches=new Map();
  const flyText=$('[data-mode="fly"] span');
  const settingsKey='pelican-post.shinjuku.keys.v1';
  let config=readConfig(null), listening=null;
  try {config=readConfig(localStorage.getItem(settingsKey));} catch {}
  const caption=a=>label(config.keys[a]);
  const instruction='項目を選び、英字か数字を押すと変更できます。同じキーは入れ替わります。';
  function refresh() {
    for(const el of all('[data-keycap]')) el.textContent=caption(el.dataset.keycap);
    for(const el of all('[data-command]')) el.textContent=el.dataset.command.split(' ').map(caption).join('  ');
    for(const el of all('[data-bind]')){
      const active=el.dataset.bind===listening;
      el.textContent=active?'…':caption(el.dataset.bind);
      el.parentElement.classList.toggle('awaiting',active);
    }
    $('#motion').textContent=['go','left','brake','right'].map(caption).join('')+' / 矢印で移動';
    $('#hint').textContent=p?.mode==='fly'?caption('up')+' 上昇・'+caption('down')+' 下降':locked()?caption('mouse')+' カーソルに戻す':'クリックで視点操作';
    $('#sensitivity').value=config.sensitivity;
    $('#ratio').textContent=config.sensitivity+'%';
  }
  function save(message) {
    refresh();
    try {localStorage.setItem(settingsKey,JSON.stringify(config));}
    catch {message='このブラウザでは保存できないため、今回のみ有効です。';}
    $('#bindMessage').textContent=message;
  }
  function tab(settings) {
    listening=null;
    $('#bindings').hidden=!settings;
    $('#directions').hidden=settings;
    $('#manual').setAttribute('aria-pressed',!settings);
    $('#config').setAttribute('aria-pressed',settings);
    $('#bindMessage').textContent=instruction;
    refresh();
  }
  for(const [name,[title]] of Object.entries(actions)) {
    const b=document.createElement('button'),k=document.createElement('kbd');
    k.dataset.bind=name;
    b.append(title,k);
    b.onclick=()=>{
      listening=listening===name?null:name;
      $('#bindMessage').textContent=listening?title+' のキーを入力してください。Esc でキャンセル。':instruction;
      refresh();
    };
    $('#bindGrid').appendChild(b);
  }
  $('#config').onclick=()=>tab(true);
  $('#manual').onclick=()=>tab(false);
  $('#sensitivity').oninput=e=>{
    config.sensitivity=Number(e.target.value);listening=null;
    save('マウス感度を保存しました。');
  };
  $('#defaults').onclick=()=>{listening=null;config=readConfig(null);save('初期設定に戻しました。');};
  function bind(code) {
    if(code==='Escape') {
      listening=null;refresh();$('#bindMessage').textContent=instruction;return;
    }
    const other=actionFor(config,code),name=listening;
    const next=assign(config,name,code);
    if(next===config){$('#bindMessage').textContent='A～Z または 0～9 で指定してください。Esc でキャンセル。';return;}
    config=next;listening=null;
    save(actions[name][0]+' を '+label(code)+' に変更しました。'+(other&&other!==name?actions[other][0]+' は '+caption(other)+' です。':''));
  }
  const locked=()=>document.pointerLockElement===ride;
  let requested=false,dragOnly=!ride.requestPointerLock;
  function mouseMessage() {
    const active=locked();
    document.body.dataset.mouse=active?'on':'off';
    if(p?.mode!=='fly')$('#hint').textContent=active?caption('mouse')+' カーソルに戻す':dragOnly?'ドラッグで見回す':'クリックで視点操作';
    $('#mouseText').textContent=active?'カーソルに戻す':dragOnly?'ドラッグで視点操作':'視点操作を開始';
  }
  function unlock() {
    requested=false;
    if(locked()) {release();document.exitPointerLock();}
  }
  function failed() {
    if(!requested||locked()) return;
    requested=false;dragOnly=true;
    mouseMessage();notify('視点を固定できません。ドラッグで見回せます。');
  }
  function toggleMouse() {
    if(locked()||requested){unlock();return;}
    requested=true;
    try {ride.requestPointerLock()?.catch(failed);}
    catch {failed();}
  }
  tab(false);mouseMessage();
  document.addEventListener('pointerlockerror',failed);
  document.addEventListener('pointerlockchange',()=>{
    if(locked()&&(!requested||info.open||mapPanel.open)){unlock();return;}
    requested=false;
    mouseMessage();
    if(locked()){
      dragOnly=false;hero=0;closeMenu();ride.focus({preventScroll:true});
      notify(caption('mouse')+' / Esc でカーソルに戻す',1.65);
    } else {
      if(!info.open&&!mapPanel.open)notify('カーソル操作',1);
    }
  });
  document.addEventListener('mousemove',e=>{
    if(locked()&&!info.open&&!mapPanel.open) look(p,orbit,view,e.movementX,e.movementY,config.sensitivity);
  });
  function resize() {
    const w=ride.clientWidth,h=ride.clientHeight;
    camera.aspect=w/h;camera.fov=camera.aspect<.84?71:57;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2200000/(w*h))));
    renderer.setSize(w,h,false);
  }
  resize();window.addEventListener('resize',resize);
  function notify(s,duration=2) {
    $('#notice').textContent=s;
    noticeEnd=elapsed+duration;
  }
  function changeView(v) {
    view=v; document.body.dataset.view=v;
    orbit.yaw=p.yaw-.29;orbit.look=undefined;orbit.pitch=undefined; orbit.followYaw=p.yaw;
    if(v==='free'){orbit.pitch=p.mode==='fly'?.35:.237;orbit.distance=p.mode==='fly'?11:8;}
    cameraButton.querySelector('span').textContent=cameras[views.indexOf(v)].firstChild.textContent.trim();
    for(const b of cameras) b.setAttribute('aria-checked',b.dataset.view===view);
    closeMenu();hero=0;
  }
  function modeDisplay() {
    document.body.dataset.mode=p.mode;
    for(const b of modes) b.setAttribute('aria-pressed',b.dataset.mode===p.mode);
    flyText.textContent=p.mode==='fly'?p.landing?'着地中':'着地':'飛行';
    refresh();
    $('[data-key="KeyS"]').textContent=p.mode==='walk'?'下がる':'止まる';
    prevMode=p.mode;
  }
  function choose(m) {
    if(m==='fly' && p.mode==='fly' && !p.landing) m=p.groundMode;
    selectMode(p,m);
    if(p.landing) notify(m==='walk'?'着地して歩く':'着地して自転車に乗る');
    else if(m==='fly') notify('離陸！  上昇・下降で高さを調整');
    hero=0;modeDisplay();
  }
  function release() {
    keys.clear();touches.clear();
    for(const b of all('.pad button')) b.classList.remove('active');
  }
  function jump(i,reset=false) {
    release();
    const stop=stops[i];
    p=createTraveller(stop.x,stop.z,stop.yaw);driving=false;
    p.y=stop.y??world.ground(stop.x,stop.z,1.08);
    orbit={};buffer=0;
    changeView('third');orbit.pitch=stop.pitch;arrival=stop.shot;
    hero=(i===0||arrival)&&!locked()?1:0;
    modeDisplay();
    if(reset){
      count=0;$('#count').textContent=count;
      for(const box of mail) box.model.visible=true;
    }
    notify(i?stop.name:'',1.4);
    if(mapPanel.open) mapPanel.close();
  }
  function closeMenu(){
    $('#choices').hidden=true;cameraButton.setAttribute('aria-expanded','false');
  }
  function popup(panel) {
    unlock();closeMenu();release();
    if(panel===info)tab(false);
    if(panel.open) return panel.close();
    if(panel===mapPanel) layer(true);
    panel.showModal();
  }
  jump(linkedStop(location.hash),true);
  window.addEventListener('hashchange',()=>{
    if(info.open)info.close();
    jump(linkedStop(location.hash));
  });

  for(const b of modes) b.onclick=()=>choose(b.dataset.mode);
  for(const b of cameras) b.onclick=()=>changeView(b.dataset.view);
  cameraButton.onclick=()=>{
    const menu=$('#choices');menu.hidden=!menu.hidden;
    cameraButton.setAttribute('aria-expanded',!menu.hidden);
  };
  function layer(showPlaces){
    $('#destinations').setAttribute('aria-pressed',showPlaces);
    $('#envelopes').setAttribute('aria-pressed',!showPlaces);
    atlas.style.cursor=showPlaces?'pointer':'default';
    $('#map small').textContent=showPlaces?'赤い矢印は現在地です。番号を選んで移動できます。':'黄色い封筒は残りの手紙。青い輪は空の手紙で、数字は高さです。';
    draw(atlas,p,mail);
  }
  $('#destinations').onclick=()=>layer(true);
  $('#envelopes').onclick=()=>layer(false);
  atlas.onclick=e=>{
    if($('#destinations').getAttribute('aria-pressed')!=='true')return;
    const x=(e.offsetX/atlas.clientWidth)*atlas.width;
    const z=(e.offsetY/atlas.clientHeight)*atlas.height;
    const i=stops.findIndex((stop,index)=>{
      const [a,d]=pinFor(index,map.bounds);return Math.hypot(a-x,d-z)<26;
    });
    if(i>=0)jump(i);
  };
  $('#openHelp').onclick=()=>popup(info);
  $('#radar').onclick=$('#where').onclick=()=>popup(mapPanel);
  $('#reset').onclick=()=>jump(0,true);
  $('#restart').onclick=()=>{info.close();jump(0,true);};
  for(const b of all('.close')) b.onclick=()=>b.closest('dialog').close();
  for(const [i,stop] of stops.entries()){
    const b=document.createElement('button');
    const number=document.createElement('b');number.textContent=i+1;
    b.append(number,stop.name);b.onclick=()=>jump(i);$('#stops').appendChild(b);
  }
  function suspend() {release();unlock();dragging.clear();}
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  document.addEventListener('pointerdown',e=>{
    actor.unlockAudio();
    if(!e.target.closest('#choices,#camera')) closeMenu();
  });
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.code,a=actionFor(config,k);
    if(mapPanel.open||info.open) {
      if(info.open&&listening) {
        e.preventDefault();if(!e.repeat)bind(k);
      } else if(!e.repeat&&((a==='map'&&mapPanel.open)||(a==='help'&&info.open))) {
        (mapPanel.open?mapPanel:info).close();
      }
      return;
    }
    if(a||k==='Space') e.preventDefault();
    if(e.repeat)return;
    actor.unlockAudio();
    keys.add(k);
    if(a==='reset') jump(0,true);
    if(a==='map') popup(mapPanel);
    if(a==='help') popup(info);
    if(k==='Escape') {closeMenu();unlock();}
    if(a==='mouse') toggleMouse();
    if(['walk','bike','fly'].includes(a)) choose(a);
    if(a==='camera') changeView(views[(views.indexOf(view)+1)%views.length]);
    if(views.includes(a)) changeView(a);
    if(k==='Space'&&p.mode!=='fly') actor.ringBell();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  const pad={KeyA:'left',KeyD:'right',KeyW:'go',KeyS:'brake',KeyE:'up',KeyQ:'down'};
  for(const b of all('.pad button')) {
    b.onpointerdown=e=>{
      e.preventDefault();actor.unlockAudio();b.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,pad[b.dataset.key]);b.classList.add('active');
    };
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
      touches.delete(e.pointerId);b.classList.remove('active');
    };
  }
  const dragging=new Map();
  ride.onpointerdown=e=>{
    if(e.pointerType==='mouse'&&!dragOnly) {
      if(e.button===0&&!locked()&&!requested) toggleMouse();
      return;
    }
    if(locked())return;
    ride.setPointerCapture(e.pointerId);dragging.set(e.pointerId,[e.clientX,e.clientY]);
  };
  ride.onlostpointercapture=ride.onpointerup=ride.onpointercancel=e=>dragging.delete(e.pointerId);
  ride.onpointermove=e=>{
    if(locked()||!dragging.has(e.pointerId)) return;
    const [x,y]=dragging.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
    dragging.set(e.pointerId,[e.clientX,e.clientY]);
    hero=0;
    if(dragging.size>1) {
      if(view!=='free') changeView('free');
      const [a,b]=[...dragging.entries()].find(([id])=>id!==e.pointerId)[1];
      orbit.distance=clamp(orbit.distance*Math.hypot(x-a,y-b)/Math.max(1,Math.hypot(e.clientX-a,e.clientY-b)),3.5,66);
    } else look(p,orbit,view,dx,dy,config.sensitivity);
  };
  ride.addEventListener('wheel',e=>{
    e.preventDefault();
    if(view!=='free') changeView('free');
    orbit.distance=clamp(orbit.distance*Math.exp(e.deltaY*.00125),3.5,66);
  },{passive:false});

  let last=performance.now(),lastMap=-1,warning=0;
  function frame(now) {
    const dt=clamp((now-last)*.001,0,.115);last=now;
    if(!document.hidden&&!info.open&&!mapPanel.open) {
      elapsed+=dt;
      const held=new Set([...touches.values()]);
      for(const code of keys) held.add(actionFor(config,code));
      const input={
        go:held.has('go'),brake:held.has('brake'),
        turn:+held.has('right')-held.has('left'),
        vertical:+(held.has('up')||keys.has('Space'))-held.has('down')
      };
      if(input.go||input.turn||input.brake)driving=true;
      if(driving)hero=Math.max(0,hero-dt*.88);
      if(hero===0)driving=false;
      buffer+=dt;
      const wasLanding=p.landing;
      while(buffer>=1/120) {
        move(world,p,input,1/120);
        buffer-=1/120;
      }
      if(p.mode!==prevMode||wasLanding!==p.landing) {modeDisplay();notify(p.mode==='fly'?'':p.y>1?'屋上に着地':'着地しました',1.25);}
      if(input.go&&p.blocked&&elapsed>warning) {
        const [l,t,r,b]=map.bounds;
        const edge=p.x<=l+.1||p.x>=r-.1||p.z<=t+.1||p.z>=b-.1;
        notify(edge?'街の端です。向きを変えよう':p.mode==='fly'?'上昇してビルを越えよう':'方向転換するか、飛んでみよう');
        warning=elapsed+5;
      }
      if(p.y>=ceiling&&input.vertical>0)notify('最高高度 320 m',1);
      if(elapsed>noticeEnd && $('#notice').textContent) notify('');
      orbit.followYaw+=Math.atan2(Math.sin(p.yaw-orbit.followYaw),Math.cos(p.yaw-orbit.followYaw))*(1-Math.exp(-4.5*dt));
      const pose=viewPose(world,p,view,orbit);
      // Ease from the arrival view into the regular riding camera on input.
      if(hero>0&&!locked()) {
        const amount=hero*hero*(3-2*hero);
        const portrait=camera.aspect<.84;
        const [yaw,pitch,distance,right,up]=arrival??[p.yaw+1.04,.129,7.1,0,0];
        const eye=viewPose(world,p,'free',{yaw,pitch,distance:portrait?distance*1.22:distance});
        for(const k of ['x','y','z','tx','ty','tz']) pose[k]+=(eye[k]-pose[k])*amount;
        if(arrival){
          const shift=amount*right*(portrait?1.93:1);
          pose.tx+=Math.cos(yaw)*shift;pose.tz+=Math.sin(yaw)*shift;
          pose.ty+=amount*up;
        }else{
          pose.tx-=amount*(portrait?.67:1.8);pose.ty+=amount*(portrait?.065:.47);
        }
      }
      camera.position.set(pose.x,pose.y,pose.z);
      camera.lookAt(pose.tx,pose.ty,pose.tz);
      actor.cycle.visible=view!=='first'&&Math.hypot(p.x-pose.x,p.z-pose.z,p.y+1.4-pose.y)>1.23;
      actor.update(p,elapsed,dt,hero);
      updateCity(p,camera,elapsed);
      for(const {x,z,y,model} of mail) {
        if(!model.visible) continue;
        model.position.set(x,y+1.55+Math.sin(elapsed*2.2+x)*.22,z);
        model.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
        model.rotation.z=Math.sin(elapsed*1.9)*.07;
        if(Math.hypot(p.x-x,p.z-z,p.y-y)<(y>0?7:3.05)){
          model.visible=false;
          $('#count').textContent=++count;
          actor.chime();
          notify(count===mail.length?'全12通を回収！  配達ありがとう！':'手紙を回収！　'+count+' / '+mail.length,2.2);
        }
      }
      if(elapsed-lastMap>1/20) {
        lastMap=elapsed;draw(mini,p,mail);
        $('#location').textContent=locationAt(p.x,p.z,p.y);
        $('#speed').textContent=Math.round(Math.abs(p.speed)*3.6);
        $('#alt').textContent=p.y<-.1?p.y.toFixed(1):Math.round(p.y);
      }
      renderer.render(scene,camera);
      if(!document.body.dataset.ready){
        document.body.dataset.ready='yes';$('#loading').hidden=true;
      }
    }
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}
start().catch(error=>{
  console.error(error);
  document.body.dataset.ready='error';
  $('#loading span').textContent='読み込めませんでした。WebGL 2 対応ブラウザで再読み込みしてください。';
});
