import * as T from './vendor/three.module.js';
import {createWorld,createTraveller,move,selectMode,viewPose,ceiling} from './travel.mjs';
import {prepare,stops,letters,parks} from './district.mjs';
import {createActor} from './actor.mjs';
import {makeCity} from './city.mjs';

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
    if(full) stops.forEach(({x,z},i)=>{
      const a=x*scale+x0+(i===0?22:0),d=z*scale+z0+(i===0?36:0);
      ctx.beginPath();ctx.arc(a,d,22,0,7);ctx.fillStyle='#0b6076';ctx.fill();
      ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();
      text(ctx,i+1,a,d+1,'#fff',28);
    });
    for(const {x,z,y,model} of mail) if(model.visible) {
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
    ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(-15,14);ctx.lineTo(0,8);ctx.lineTo(15,14);
    ctx.closePath();ctx.lineWidth=8;ctx.strokeStyle='#fffbed';ctx.stroke();
    ctx.lineWidth=4;ctx.strokeStyle='#172f48';ctx.stroke();ctx.fillStyle='#ff5043';ctx.fill();
    ctx.restore();
    text(ctx,'N',target.width/2,25,'#11344d',27);
  };
}

async function start() {
  const data=await fetch('./shinjuku.json');
  if(!data.ok) throw Error('地図を読み込めませんでした');
  const map=prepare(await data.json());
  const renderer=new T.WebGLRenderer({canvas:ride,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.075,3000);
  const world=createWorld(map.buildings,map.bounds);
  const actor=createActor(scene);
  const updateCity=makeCity(scene,map,world);
  const draw=drawMap(map);
  const mail=letters.map(([x,z,y])=>{
    const model=actor.letterTemplate.clone();
    model.scale.setScalar(y>0?3:1.35);
    scene.add(model);return {x,z,y,model};
  });

  let driving=false;
  let p, view='third',orbit,hero=1,count=0,elapsed=0,buffer=0,noticeEnd=0,prevMode;
  const keys=new Set(),touches=new Map();
  const flyText=$('[data-mode="fly"] span');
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
    orbit.yaw=p.yaw-.29;orbit.look=undefined; orbit.followYaw=p.yaw;
    if(v==='free'){orbit.pitch=p.mode==='fly'?.35:.237;orbit.distance=p.mode==='fly'?11:8;}
    cameraButton.querySelector('span').textContent=cameras[views.indexOf(v)].firstChild.textContent.trim();
    for(const b of cameras) b.setAttribute('aria-checked',b.dataset.view===view);
    closeMenu();hero=0;
  }
  function modeDisplay() {
    document.body.dataset.mode=p.mode;
    for(const b of modes) b.setAttribute('aria-pressed',b.dataset.mode===p.mode);
    flyText.textContent=p.mode==='fly'?p.landing?'着地中':'着地':'飛行';
    $('#hint').textContent=p.mode==='fly'?'E 上昇・Q 下降':'ドラッグで見回す';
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
    orbit={};buffer=0;
    changeView('third');hero=i===0?1:0;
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
    closeMenu();release();
    if(panel.open) return panel.close();
    if(panel===mapPanel) draw(atlas,p,mail);
    panel.showModal();
  }
  jump(0,true);

  for(const b of modes) b.onclick=()=>choose(b.dataset.mode);
  for(const b of cameras) b.onclick=()=>changeView(b.dataset.view);
  cameraButton.onclick=()=>{
    const menu=$('#choices');menu.hidden=!menu.hidden;
    cameraButton.setAttribute('aria-expanded',!menu.hidden);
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
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  document.addEventListener('pointerdown',e=>{
    actor.unlockAudio();
    if(!e.target.closest('#choices,#camera')) closeMenu();
  });
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.code;
    if(mapPanel.open||info.open) {
      if((k==='KeyM'&&mapPanel.open)||(k==='KeyH'&&info.open)) (mapPanel.open?mapPanel:info).close();
      return;
    }
    if(k.startsWith('Arrow')||k==='Space') e.preventDefault();
    if(e.repeat)return;
    actor.unlockAudio();
    keys.add(k);
    if(k==='KeyR') jump(0,true);
    if(k==='KeyM') popup(mapPanel);
    if(k==='KeyH') popup(info);
    if(k==='Escape') closeMenu();
    if(k==='KeyF') choose('fly');
    if(k==='KeyZ') choose('walk');
    if(k==='KeyX') choose('bike');
    if(k==='KeyC') changeView(views[(views.indexOf(view)+1)%views.length]);
    if(/^Digit[1-4]$/.test(k)) changeView(views[Number(k[5])-1]);
    if(k==='Space'&&p.mode!=='fly') actor.ringBell();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  for(const b of all('.pad button')) {
    b.onpointerdown=e=>{
      e.preventDefault();actor.unlockAudio();b.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,b.dataset.key);b.classList.add('active');
    };
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
      touches.delete(e.pointerId);b.classList.remove('active');
    };
  }

  const dragging=new Map();
  ride.onpointerdown=e=>{
    ride.setPointerCapture(e.pointerId);dragging.set(e.pointerId,[e.clientX,e.clientY]);
  };
  ride.onlostpointercapture=ride.onpointerup=ride.onpointercancel=e=>dragging.delete(e.pointerId);
  ride.onpointermove=e=>{
    if(!dragging.has(e.pointerId)) return;
    const [x,y]=dragging.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
    dragging.set(e.pointerId,[e.clientX,e.clientY]);
    if(view==='first'&&dragging.size===1) {
      p.yaw+=dx*.005;orbit.look=clamp((orbit.look??-.08)-dy*.004,-1.22,1.18);
      return;
    }
    if(view!=='free') changeView('free');
    if(dragging.size>1) {
      const [a,b]=[...dragging.entries()].find(([id])=>id!==e.pointerId)[1];
      orbit.distance=clamp(orbit.distance*Math.hypot(x-a,y-b)/Math.max(1,Math.hypot(e.clientX-a,e.clientY-b)),3.5,66);
    } else {
      orbit.yaw-=dx*.006;
      orbit.pitch=clamp(orbit.pitch+dy*.005,-.85,1.49);
    }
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
      const held=new Set([...keys,...touches.values()]);
      const on=(...codes)=>codes.some(k=>held.has(k));
      const input={
        go:on('KeyW','ArrowUp'),brake:on('KeyS','ArrowDown'),
        turn:+on('KeyD','ArrowRight')-on('KeyA','ArrowLeft'),
        vertical:+on('KeyE','Space')-on('KeyQ','ShiftLeft','ShiftRight')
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
      if(p.mode!==prevMode||wasLanding!==p.landing) {modeDisplay();notify(p.mode==='fly'?'':p.y>0?'屋上に着地':'着地しました',1.25);}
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
      // At the south exit, frame the station and a three-quarter view of
      // the rider. Ease into the riding camera as soon as the player moves.
      if(hero>0) {
        const amount=hero*hero*(3-2*hero);
        const portrait=camera.aspect<.84;
        const eye=viewPose(world,p,'free',{yaw:p.yaw+1.04,pitch:.129,distance:portrait?8.65:7.1});
        for(const k of ['x','y','z','tx','ty','tz']) pose[k]+=(eye[k]-pose[k])*amount;
        pose.tx-=amount*(portrait?.67:1.8);pose.ty+=amount*(portrait?.065:.47);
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
        const dist=s=>Math.hypot(p.x-s.x,p.z-s.z);
        const here=stops.reduce((a,b)=>dist(a)<dist(b)?a:b);
        $('#location').textContent=dist(here)<235?here.name:p.x<-210?'西新宿':p.z<-291?'新宿北側':p.x>210?'新宿三丁目':'新宿駅周辺';
        $('#speed').textContent=Math.round(Math.abs(p.speed)*3.6);
        $('#alt').textContent=Math.round(p.y);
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
