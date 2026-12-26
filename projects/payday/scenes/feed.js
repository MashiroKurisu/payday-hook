'use strict';
const game=document.querySelector('#game'),bg=document.querySelector('#city'),ctx=game.getContext('2d');
const layer=document.createElement('canvas');
let H=720,scale=1,g=newRound(),panelMode='',muted=false,detail=null,pressed='',timer=0;
try{g.best=Number(localStorage.getItem('payday-best'))||0;muted=localStorage.getItem('payday-mute')==='1'}catch{}
const sounds={};
for(const id of ['launch','pay','miss','grab','perk','win']){
  sounds[id]=new Audio('sounds/'+id+'.mp3');sounds[id].volume=.45;
}
function play(id){
  if(!id||muted)return;
  const a=sounds[id];a.currentTime=0;a.play().catch(()=>{});
}
function resize(){
  const frame=game.parentElement;
  const h=frame.clientHeight-parseFloat(getComputedStyle(frame).paddingTop)-parseFloat(getComputedStyle(frame).paddingBottom);
  H=Math.round(Math.min(850,Math.max(618,h*360/frame.clientWidth)));
  const unit=Math.min(frame.clientWidth/360,h/H);
  game.style.width=unit*360+'px';game.style.height=unit*H+'px';
  scale=Math.min(5,Math.max(2,Math.ceil(unit*devicePixelRatio)));
  game.width=360*scale;game.height=H*scale;
  ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
  const q=Math.max(innerHeight/430,innerWidth/1300);
  bg.width=Math.ceil(innerWidth/q);bg.height=Math.ceil(innerHeight/q);
  c=bg.getContext('2d');city(bg.width,bg.height);
  layer.width=360;layer.height=H;c=layer.getContext('2d');mine(H);office(g.level);c=ctx;
  locate(g,H);
}
function txt(str,x,y,size,color=light,stroke=0,align='center',family='Microsoft YaHei',line=ink){
  c.save();c.fillStyle=color;c.font='900 '+size+'px "'+family+'",sans-serif';c.textAlign=align;
  c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=line;c.lineWidth=stroke;
  if(stroke)c.strokeText(str,x,y);
  c.fillText(str,x,y);c.restore();
}
function title(){
  c.save();c.translate(180,35);c.transform(1,0,-.08,1,0,0);
  for(const [dy,col,b] of [[4,'#9b4423',7],[1,light,6],[0,light,0]]){
    for(let i=0;i<6;i++){
      const x=(i-2.5)*34,y=(i-.5*5)**2*.5;
      txt('打工人捞金记'[i],x,y+dy,33,dy?col:i<3?'#fff9df':gold,b,'center','Microsoft YaHei');
    }
  }
  c.restore();
  for(const s of [-1,1]){
    coin(180+s*127,36,10);shine(180+s*143,25,4);shine(180+s*116,18,3,'#ffe278');
  }
}
function hud(){
  title();
  panel(12,68,209,54);coin(33,89);
  txt('¥'+g.score,51,90,21,gold,0,'left','Arial');
  const passed=g.score>=g.stage.goal;
  if(passed&&g.mode==='aim'){
    cut(119,76,94,25,'#89efbe');
    txt('提前下班 ▶',166,89,13,ink);
  }else txt((passed?'达标！':'目标 ')+ '¥'+g.stage.goal,207,90,12,passed?'#9df8c6':light,0,'right');
  outline(26,105,181,7,'#17172e');
  let w=Math.round(181*Math.min(1,g.score/g.stage.goal));
  if(w){box(26,105,w,7,gold);box(26,105,w,2,'#fff690')}
  panel(226,68,72,54);
  const color=g.time<6?'#ff6b68':light;
  txt(Math.ceil(g.time)+'s',262,89,21,color,0,'center','Arial');
  txt(g.level?'剩 '+g.hooks+' 钩':'倒计时',262,108,11,g.hooks<=2?'#ff9075':'#e1c8de');
  panel(303,68,45,54,'#564978','#ae8ab0');
  for(const x of [318,329]){box(x,86,6,21,ink);box(x,85,6,19,light)}
  cut(13,126,125,23,ink);
  txt((g.level+1)+' / '+stages.length,36,138,13,gold,0,'center','Arial');
  box(57,131,1,13,'#867593');
  txt(g.stage.name,97,138,12);
}
function drawLoot(o,x=o.x,y=o.y){
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(o.tilt);
  if(o.type==='bonus'){
    const r=48+Math.sin(g.elapsed*3)*4;
    const glow=c.createRadialGradient(0,0,5,0,0,r);
    glow.addColorStop(0,'#ff7735a6');glow.addColorStop(1,'#ef562600');
    box(-54,-54,108,108,glow);
    for(let i=0;i<5;i++)shine(Math.cos(i*2.51)*32,Math.sin(i*2.51)*32,Math.round(3+2*Math.sin(i+g.elapsed*4)),gold);
  }
  drawItem(o.type);c.restore();
}
function controls(){
  const y=H-59,dy=pressed==='hook'?3:0;
  panel(85,y+dy,190,51,'#d06521','#ffb333');
  cut(89,y+4+dy,182,37,'#ffb52c');box(95,y+4+dy,170,3,'#ffec89');
  box(94,y+9+dy,4,5,'#fff095');box(98,y+9+dy,6,2,'#fff095');
  const label=g.mode==='out'?'出钩中':g.mode==='back'?'回收中':g.hooks===1?'最后一钩':'出  钩';
  txt(label,180,y+24+dy,22,'#502442');
  for(const s of [-1,1]){
    const x=180+s*62;
    pixelLine(x,y+17+dy,x-s*6,y+23+dy,'#ae4d1c',3);
    pixelLine(x-s*6,y+23+dy,x,y+29+dy,'#ae4d1c',3);
  }
  for(const x of [17,292])panel(x,y,51,50,'#50436d','#9989bf');
  outline(29,y+11,26,23,'#fff3cd');box(42,y+11,2,23,'#b58c7a');box(31,y+13,9,18,'#ffd56b');
  for(let i=0;i<3;i++)box(46,y+15+i*5,7,2,'#986857');
  box(39,y+25,5,12,'#db4951');
  box(304,y+21,7,10,light);
  for(let i=0;i<8;i++)box(310+i,y+21-i,1,10+i*2,light);
  for(let s of [-1,1]){
    if(muted)pixelLine(323,y+26+s*5,333,y+26-s*5,'#ff8275',3);
    else{
      pixelLine(322,y+26+s*5,325,y+26+s*2,light,2);
      pixelLine(328,y+26+s*9,332,y+26+s*4,light,2);box(331,y+22,2,8,light);box(324,y+24,2,4,light);
    }
  }
}
function render(){
  c.drawImage(layer,0,0);
  hud();worker(g.elapsed,g.mode,g.flash>0&&g.money>0);
  if(g.say>0){
    cut(218,134,132,39,ink,5);cut(220,136,128,35,light,4);
    for(let i=0;i<10;i++){box(231-i,171+i,12-i,2,ink);box(232-i,169+i,10-i,2,light)}
    txt(g.notice,284,154,13,ink);
  }
  for(let i=0;i<3;i++)box(224+i*5,195-((g.elapsed*9+i*5)%13),2,5,'#fff8d883');
  for(const o of g.items)drawLoot(o);
  hook(g);
  if(g.caught){
    const [x,y]=tip(g);drawLoot(g.caught,x+Math.sin(g.angle)*8,y+Math.cos(g.angle)*8)
  }
  if(g.speedUp>0)txt((g.extra?'加速 · 首笔+500 ':'咖啡加速 ')+Math.ceil(g.speedUp)+'s',75,270,12,'#8effeb',4);
  for(const f of g.fx)shine(f.x,f.y,2,g.money>0?gold:'#91ede8');
  if(g.flash>0)txt(g.money>0?'+¥'+g.money:g.money<0?'−¥300':g.notice,180,267+24*(1-g.flash),19,g.money<0?'#ff7a79':gold,5);
  controls();
  if(panelMode||g.mode==='end')overlay();
}
function overlay(){
  box(0,0,360,H,'#120e2acc');
  const end=g.mode==='end',book=panelMode==='book',y=Math.round(H/2)-(book?215:151);
  panel(25,y,310,book?430:302,'#322b4b','#b39bce');
  if(book&&detail){detail.draw(y);return}
  const passed=g.score>=g.stage.goal,final=g.level===stages.length-1;
  const next=passed?(final?'再战五关':'下一关 · '+stages[g.level+1].name):'再来一局';
  txt('第 '+(g.level+1)+' 关　'+g.stage.name,180,y+23,13,'#c3b6db');
  txt(end?(passed?g.stage.win:'还差 ¥'+(g.stage.goal-g.score)):'带薪休息中',180,y+53,23,gold);
  if(end){
    txt('¥ '+g.score,180,y+96,35,light,0,'center','Arial');
    txt('本次称号 · '+(passed&&final?'财富自由':g.score>=4500?'反向资本家':passed?'摸鱼大师':g.pies>=2?'吃饼专家':'勤奋打工人'),180,y+139,16,'#9aeacb');
    txt(!passed&&!g.hooks?'钩数用尽 · 闹钟可补 2 钩':'捞到 '+g.count+' 件　吃饼 '+g.pies+' 次',180,y+174,14);
    txt('历史最佳  ¥'+g.best,180,y+202,13,'#c3b6db');
  }else{
    txt(g.stage.seconds+' 秒'+(g.level?' · '+g.stage.hooks+' 钩':'')+' 内攒够 ¥'+g.stage.goal,180,y+95,17);
    txt(g.level?'时间或钩数耗尽即结算':'瞄准工资袋和奖金，单击出钩',180,y+136,14,'#b4e8ee');
    txt(g.level?'闹钟补 2 钩，额外加 5 秒':'回收越重越慢，别被大饼拖住',180,y+163,14,'#b4e8ee');
    txt(g.level===0?'最后一钩也算钱':g.stage.tip,180,y+191,14,gold);
  }
  panel(81,y+227,198,52,'#ffb238','#ffed91');txt(end?next:'继续上班',180,y+253,18,ink);
}
function book(){
  if(detail){panelMode='book';return}
  panelMode='loading';
  const el=document.createElement('script');el.src='scenes/detail.js';
  el.onload=()=>{if(panelMode==='loading')panelMode='book'};
  el.onerror=()=>{panelMode='';g.say=2;g.notice='图鉴加载失败'};
  document.head.append(el);
}
function action(x,y){
  if(panelMode==='loading')return;
  if(panelMode||g.mode==='end'){
    const center=H/2+(panelMode==='book'?174:102);
    if(Math.abs(x-180)>115||Math.abs(y-center)>27)return;
    if(g.mode==='end'){
      g=nextRound(g);
      resize();
    }
    panelMode='';return;
  }
  if(y>=H-67&&x<81){book();return}
  if(y>=H-67&&x>279){
    muted=!muted;try{localStorage.setItem('payday-mute',muted?'1':'0')}catch{}
    play('perk');return
  }
  if(y<130&&x>300){panelMode='pause';return}
  if(g.mode==='aim'&&g.score>=g.stage.goal&&x>=113&&x<=220&&y>=68&&y<=122){
    play(finishRound(g));saveBest();return;
  }
  if(g.mode==='aim'){pressed='hook';timer=.13;play(launch(g))}
}
let pointer=null;
game.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  game.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY,e.timeStamp];
});
game.addEventListener('pointermove',e=>{
  if(pointer&&e.isPrimary&&Math.hypot(pointer[0]-e.clientX,pointer[1]-e.clientY)>12)pointer=null;
});
game.addEventListener('pointercancel',()=>pointer=null);
game.addEventListener('pointerup',e=>{
  if(!pointer||!e.isPrimary)return;
  const [x,y,t]=pointer;pointer=null;
  if(Math.hypot(x-e.clientX,y-e.clientY)>12||e.timeStamp-t>500)return;
  const b=game.getBoundingClientRect();action((e.clientX-b.left)*360/b.width,(e.clientY-b.top)*H/b.height);
});
window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  if(!['Space','KeyP','Escape','KeyM','KeyI','Enter'].includes(e.code))return;
  e.preventDefault();
  if(panelMode||g.mode==='end'){action(180,H/2+(panelMode==='book'?174:102));return}
  if(e.code==='KeyI')book();
  else if(e.code==='KeyM')action(322,H-32);
  else if(['KeyP','Escape'].includes(e.code))panelMode='pause';
  else action(180,H-32);
});
let last=0;
document.addEventListener('visibilitychange',()=>{
  last=0;pointer=null;
  if(document.hidden&&g.started&&!panelMode&&g.mode!=='end')panelMode='pause';
});
function saveBest(){
  try{localStorage.setItem('payday-best',g.best)}catch{}
}
function frame(now){
  let dt=last?Math.min(.2,(now-last)/1000):0;last=now;
  if(!panelMode&&g.mode!=='end'){
    if((timer-=dt)<0)pressed='';
    while(dt>0){
      const step=Math.min(.008,dt);dt-=step;play(tick(g,step,H));
      if(g.mode==='end'){saveBest();break}
    }
  }
  render();requestAnimationFrame(frame);
}
window.addEventListener('resize',resize);resize();
if(location.hash==='#detail')book();
requestAnimationFrame(frame);
