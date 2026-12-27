'use strict';

const MetroApp=(()=>{
  const host=typeof dy!=='undefined'&&typeof dy.onLifecycleChange==='function';
  const signalReady=host&&dy.deferFeedReady?dy.deferFeedReady():null;
  const canvas=document.getElementById('metro'),ctx=canvas.getContext('2d',{alpha:false});
  const message=document.getElementById('notice'),edges=document.getElementById('edges');
  const scenes={},pending={},images={},effects={};
  const gameState={host,images,clock:0,best:0,muted:false,hover:null,pressed:null,
    reduced:typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches};
  let game=MetroGame.create(MetroClues),view,snapshot=null,active='feed',scene=null;
  let loaded=false,ready=false,paused=false,previous=0,request=0,stroke=null,lastTap=-1000;
  const storeKey='metro-seat-local-v1';
  const asset=path=>path;
  function save(){
    if(host)return;
    try{localStorage.setItem(storeKey,JSON.stringify({best:gameState.best,muted:gameState.muted}));}
    catch(e){console.warn('本局记录仅保留在内存中',e.message);}
  }
  if(!host){
    try{
      const saved=JSON.parse(localStorage.getItem(storeKey)||'{}');
      if(Number.isInteger(saved.best)&&saved.best>=0&&saved.best<=6)gameState.best=saved.best;
      gameState.muted=saved.muted===true;
    }catch(e){console.warn('无法读取本地纪录',e.message);}
  }
  function play(name){
    if(gameState.muted||paused||!effects[name])return;
    const audio=effects[name];
    try{
      audio.currentTime=0;
      const played=audio.play();
      if(played&&played.catch)played.catch(e=>{if(e.name!=='AbortError')console.warn(name,e.message);});
    }catch(e){console.warn('音效未播放',name,e.message);}
  }
  function silence(){for(const a of Object.values(effects))a.pause();}
  function mount(name,api){scenes[name]=api;}
  function loadScene(name){
    if(scenes[name])return Promise.resolve();
    if(!pending[name])pending[name]=new Promise((resolve,reject)=>{
      const file=document.createElement('script');
      file.onload=()=>scenes[name]?resolve():reject(Error('场景未注册'));
      file.onerror=()=>reject(Error('无法读取场景 '+name));
      file.src='scenes/'+name+'.js';
      document.head.append(file);
    });
    return pending[name];
  }
  function cancel(){stroke=null;gameState.pressed=null;gameState.hover=null;}
  function resize(){
    if(!scene)return;
    cancel();
    const r=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
    const css=getComputedStyle(edges);
    const insets={left:parseFloat(css.paddingLeft)||0,right:parseFloat(css.paddingRight)||0,
      top:parseFloat(css.paddingTop)||0,bottom:parseFloat(css.paddingBottom)||0};
    const w=Math.max(1,r.width),h=Math.max(1,r.height);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const frame=MetroLayout.frame(w,h,snapshot,insets,host);
    view=scene.layout(frame);
    view.dx=canvas.width/w;view.dy=canvas.height/h;
    if(loaded)paint();
  }
  function paint(){
    if(!scene||!view||!loaded||paused)return;
    ctx.setTransform(view.dx*view.scale,0,0,view.dy*view.scale,view.dx*view.originX,view.dy*view.originY);
    scene.render(ctx,view,game,gameState);
    if(!ready){
      ready=true;
      announce();
      if(signalReady)signalReady();
    }
  }
  function describe(){
    const stop=MetroGame.current(game),out=MetroGame.last(game);
    if(game.phase==='choose')return stop.seats.map((a,i)=>(i+1)+'号 '+a[1]+'，'+a[2]).join('。');
    if(game.phase==='arrive')return '已选'+(out.i+1)+'号，列车进站';
    if(game.phase==='ticket')return '通勤票 '+MetroGame.verdict(game)[0]+'，坐了'+game.score+'站。再来一趟';
    return (out.hit?'坐到了！':'没抢到！')+(stop.answer+1)+'号下车。'+out.why+
      (game.index===5?' 查看通勤票':' 下一站');
  }
  function announce(){
    message.textContent=(active==='feed'?'车厢':'线路图')+' · '+MetroGame.current(game).name+
      ' · 第'+(game.index+1)+'站 · '+game.score+'颗心 · '+describe();
  }
  function fail(e){
    console.error(e);
    if(!ready){
      canvas.style.display='none';
      message.style.cssText='position:static;width:auto;height:auto;margin:20% 8%;color:#183047;font:700 20px sans-serif';
      message.textContent='车厢素材加载失败，请重新打开完整的离线文件。';
    }
  }
  async function changeScene(name){
    active=name==='detail'?'detail':'feed';
    const wanted=active;
    cancel();
    await loadScene(wanted);
    if(wanted!==active)return;
    scene=scenes[wanted];
    if(host&&dy.refreshSafeArea)dy.refreshSafeArea();
    resize();
    announce();
  }
  function enterDetail(){
    if(host)dy.enterDetail();
    else location.hash='detail';
  }
  function returnFeed(){
    if(!host)location.hash='feed';
  }
  function playButtons(v,g){
    const buttons=[v.mute];
    if(g.phase==='choose')buttons.push(...v.places);
    if(g.phase==='reveal')buttons.push(v.next);
    if(g.phase==='ticket')buttons.push(v.replay);
    return buttons;
  }
  function activate(id){
    if(!ready||paused||!scene||!scene.buttons(view,game).some(b=>b.id===id))return;
    const now=performance.now();
    if(now-lastTap<280)return;
    lastTap=now;
    if(id==='sound'){
      gameState.muted=!gameState.muted;save();
      if(gameState.muted)silence();else play('select');
    }else if(id==='route'){
      play('select');scene.onRoute();
    }else if(id==='replay'){
      game=MetroGame.create(MetroClues,Math.random,game);play('train');
    }else if(id==='next'){
      MetroGame.next(game);
      play(game.phase==='ticket'?'seat':'train');
    }else if(MetroGame.choose(game,id)){
      play('select');
    }
    cancel();announce();paint();
  }
  function hit(e){
    if(!ready||!view||!scene||paused)return null;
    const rect=canvas.getBoundingClientRect();
    const x=((e.clientX-rect.left)*canvas.width/rect.width/view.dx-view.originX)/view.scale;
    const y=((e.clientY-rect.top)*canvas.height/rect.height/view.dy-view.originY)/view.scale;
    return scene.buttons(view,game).find(b=>MetroLayout.inside(b,x,y))?.id??null;
  }
  function moved(e){
    return !stroke||Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)>10;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||stroke){cancel();return;}
    const id=hit(e);
    if(id===null)return;
    stroke={id,which:e.pointerId,t:performance.now(),x:e.clientX,y:e.clientY};
    gameState.pressed=id;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(stroke&&moved(e))cancel();
    if(e.pointerType==='mouse'){
      gameState.hover=hit(e);canvas.style.cursor=gameState.hover===null?'default':'pointer';
    }
  });
  canvas.addEventListener('pointerup',e=>{
    const valid=stroke&&e.isPrimary&&stroke.which===e.pointerId&&!moved(e)&&performance.now()-stroke.t<420;
    const id=valid?hit(e):null;
    const same=id!==null&&id===stroke?.id;
    cancel();if(same)activate(id);
  });
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  canvas.addEventListener('pointerleave',()=>{gameState.hover=null;});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  if(!host)window.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    const map={'1':0,'2':1,'3':2,m:'sound',r:'route',Enter:game.phase==='ticket'?'replay':'next'};
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if(Object.hasOwn(map,key)){e.preventDefault();activate(map[key]);}
  });
  function animate(now){
    if(paused)return;
    request=requestAnimationFrame(animate);
    if(!scene||!loaded)return;
    if(previous&&now-previous<30)return;
    const dt=previous?Math.min(90,now-previous):0;
    previous=now;
    gameState.clock+=dt;
    const before=game.elapsed;
    if(game.phase==='arrive'&&before<210&&before+dt>=210)play('train');
    if(MetroGame.tick(game,dt)){
      play(MetroGame.last(game).hit?'seat':'miss');
      if(game.history.length===game.stops.length){
        gameState.best=Math.max(gameState.best,game.score);save();
      }
      announce();
    }
    paint();
  }
  function setPaused(value){
    if(paused===value)return;
    paused=value;
    if(paused){cancelAnimationFrame(request);silence();cancel();}
    else{previous=0;request=requestAnimationFrame(animate);}
  }
  function lifecycle(state){
    if(state.type==='hide')setPaused(true);
    else if(state.type==='show')setPaused(false);
    else changeScene(state.scene).catch(fail);
  }
  const fromHash=()=>changeScene(location.hash==='#detail'?'detail':'feed').catch(fail);
  function start(){
    window.addEventListener('resize',resize);
    if(host){
      if(dy.watchSafeArea)dy.watchSafeArea(s=>{snapshot=s;resize();});
      dy.onLifecycleChange(lifecycle);
    }else{
      window.addEventListener('hashchange',fromHash);
      document.addEventListener('visibilitychange',()=>setPaused(document.hidden));
      fromHash();
    }
    for(const name of ['select','miss','seat','train']){
      const audio=new Audio();
      audio.preload='auto';audio.volume=name==='miss'?.27:.46;
      audio.src=asset('sounds/'+name+'.mp3');effects[name]=audio;
    }
    Promise.all(['carriage','passengers','riders','doors'].map(name=>new Promise((resolve,reject)=>{
      const img=new Image();images[name]=img;
      img.onload=resolve;img.onerror=()=>reject(Error('缺少图片 '+name));
      img.src=asset('art/'+name+'.png');
    }))).then(()=>{loaded=true;paint();}).catch(fail);
    if(!paused)request=requestAnimationFrame(animate);
  }
  return {host,mount,start,playButtons,enterDetail,returnFeed};
})();
MetroApp.start();
