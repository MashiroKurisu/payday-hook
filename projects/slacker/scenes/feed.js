'use strict';
const game=document.getElementById('office'), skyline=document.getElementById('sky'),
  pane=game.getContext('2d'), environment=document.createElement('canvas'),
  live=document.getElementById('live');
const W=384;
let H=740, g=Shift.create(), tickTime=0, last=0, page='game', manual=null, press=0, reveal=0;
let weekScore=0;
let muted=false, records=[0,0,0,0,0], noMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
  muted=localStorage.getItem('slacker-mute')==='y';
  const stored=JSON.parse(localStorage.getItem('slacker-best'));
  if(Array.isArray(stored)&&stored.length===5&&stored.every(v=>Number.isFinite(v)))records=stored;
}catch{}
const fx={};
for(const id of ['slack','work','spotted','warn','win','lose']){
  const a=fx[id]=new Audio('sounds/'+id+'.mp3');a.preload='auto';a.volume=.46;
}
function play(id){
  if(muted)return;
  const a=fx[id];
  a.currentTime=0;a.play().catch(()=>{});
}
function freshBackdrop(){
  const ratio=Math.max(innerHeight/475,innerWidth/1300);
  skyline.width=Math.ceil(innerWidth/ratio);skyline.height=Math.ceil(innerHeight/ratio);
  ctx=skyline.getContext('2d');cityscape(skyline.width,skyline.height,g.day);
  environment.width=game.width;environment.height=game.height;
  ctx=environment.getContext('2d');ctx.scale(game.width/W,game.width/W);
  skyField(W,185,g.day);officeRoom(H,g.day);
  ctx=pane;
}
function fit(){
  const main=game.parentElement,style=getComputedStyle(main);
  const wide=main.clientWidth/main.clientHeight>.72;
  const available=main.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-(wide?34:0);
  H=wide?692:Math.min(864,Math.max(676,Math.round(available*W/main.clientWidth)));
  const unit=Math.min(main.clientWidth/W,available/H);
  game.style.width=unit*W+'px';game.style.height=unit*H+'px';
  const dpr=Math.max(1.5,Math.min(4,Math.ceil(unit*devicePixelRatio*2)/2));
  game.width=dpr*W;game.height=dpr*H;
  pane.scale(dpr,dpr);pane.imageSmoothingEnabled=false;
  freshBackdrop();draw();
}
function title(){
  const name='别让老板发现我摸鱼';
  at(192,32,()=>{
    ctx.transform(1,-.014,-.08,1,0,0);
    for(const [dy,col,size] of [[5,ink,8],[4,'#b25a31',3],[0,ink,5],[0,null,1]]){
      for(let i=0;i<name.length;i++){
        const y=dy+Math.abs(i-4)*.7;
        const color=col||(i>=7?sun:milk);
        text(name[i],(i-4)*32,y,i>=7?34:31,color,size,'center',col||color);
      }
    }
  });
  for(const s of [-1,1]){
    star(192+s*165,34,6,sun);star(192+s*151,17,3,milk);
    rect(192+s*176,18,3,3,'#ffe6b9');
  }
}
function meter(x,y,w,h,value,color,parts){
  rect(x,y,w,h,'#110f29');
  const width=Math.floor((w-4)*Math.max(0,Math.min(1,value)));
  rect(x+2,y+2,w-4,h-4,'#48456a');
  if(width){
    rect(x+2,y+2,width,h-4,color);
    rect(x+2,y+2,width,2,'#fffffe9c');
  }
  for(let i=1;i<parts;i++)rect(x+2+(w-4)*i/parts,y+1,2,h-2,'#17162f');
}
const tenth=n=>(Math.floor((n+1e-7)*10)/10).toFixed(1);
function hud(){
  const d=Shift.days[g.day];
  title();
  windowFrame(11,64,362,62);
  card(22,76,45,37,milk,ink,2);rect(24,78,41,9,'#f35d4c');
  rect(30,74,4,7,milk);rect(54,74,4,7,milk);
  text(d.name,44,100,14,ink);
  clockIcon(88,95);
  number(Math.ceil(g.time)+'s',106,96,23,g.time<=5?'#ff7059':milk,'left');
  rect(155,77,2,35,'#464666');
  fish(182,88,1.55);text('摸鱼',204,88,13,'#e2e2ff',0,'left');
  number(tenth(g.score),273,88,18,mint,'right');number('/'+d.goal+'s',309,89,14,milk,'right');
  meter(169,102,139,11,g.score/d.goal,mint,d.goal);
  button(318,73,46,45,'#616591','#9ea0c7','#3c385f');
  rect(333,85,5,17,milk);rect(344,85,5,17,milk);
}
function statusBar(watch,warn){
  const y=H-133;
  rect(0,y,W,133,'#191831');rect(0,y+3,W,130,'#343355');rect(0,y+3,W,2,'#68698e');
  rect(0,y+53,W,2,ink);rect(0,y+55,W,2,'#5b577e');
  const danger=watch&&g.mode==='slack';
  eye(31,y+30,watch);text('怀疑值',56,y+31,15,milk,0,'left');
  const high=g.risk>=60;
  meter(114,y+21,202,18,g.risk/100,high?'#ff5a5b':'#ffb141',10);
  number(Math.ceil(g.risk)+'%',369,y+31,16,high?'#ff9080':milk,'right');
  const sy=y+66;
  for(let x of [12,315])button(x,sy,57,56,'#595f8c','#9c9fcb','#323157');
  handbook(40,sy+25);stereo(343,sy+24,muted);
  const work=g.mode==='work';
  const label=!g.playing&&!g.result?'开始摸鱼':work?'继续摸鱼':'切回工作';
  const off=press>0?3:0;
  const colors=work?['#ffc03e','#ffed95','#c36a29']:warn||danger?['#ff7651','#ffba78','#b03946']:['#59e9c6','#bdfff0','#248783'];
  button(76,sy+off,232,56-off,...colors);
  const dy=sy+25+off;
  if(work)fish(134,dy);else keys(134,dy);
  text(label,214,dy+1,23,ink,.6,'center',ink);
  if(!g.playing&&!g.result)star(293,sy+6,6,milk);
}
function talk(watch,warn,b){
  const working=g.mode==='work',seen=watch&&!working;
  let msg=Shift.days[g.day].tip,col=milk;
  if(g.playing||g.result){
    if(watch){
      msg=seen?'糟了，被盯上了！':g.bosses.length>1?'怎么还有一个？！':'老板在看，稳住…';
      col=seen?'#ff8974':'#ffd089';
    }else if(warn){
      msg=warn.spot==='door'?'有脚步声！':warn.spot==='window'?'窗边有动静！':'桌下有人！';
      col='#ffe780';
    }else if(g.score>=Shift.days[g.day].goal){
      msg=working?'达标，等下班！':'再贪一秒就收手！';col='#9cf9cf';
    }else if(!working){
      msg=['嘿嘿，带薪摸鱼～','再来一把！','老板还没来吧？','这局能赢！'][Math.floor(tickTime/2)%4];col='#a4fbea';
    }else msg='安全，摸会儿鱼？';
  }else if(g.day===0)msg='今天摸够 10 秒！';
  const py=b-279;
  const x=14;
  card(x,py,177,38,col);
  for(let i=0;i<10;i++){
    rect(x+77+i,py+37+i,16-i,2,ink);
    rect(x+81+i,py+34+i,10-i,1,col);
  }
  text(msg,x+88,py+20,15,ink);
}
function draw(){
  ctx=pane;
  ctx.drawImage(environment,0,0,W,H);
  const {b}=roomMetrics(H);
  const watch=g.bosses.some(o=>o.phase==='watch'),warn=g.bosses.find(o=>o.phase==='warn');
  const slack=g.mode==='slack',danger=watch&&slack;
  const t=noMotion?1.7:tickTime;
  dial(205,182,t);
  for(const o of g.bosses)if(o.spot!=='desk')patrolArt(o,t,H);
  worktop(b);monitor(b,t,slack);worker(b,t,slack,watch||warn);stationery(b,t);
  talk(watch,warn,b);
  hud();
  for(const o of g.bosses){
    if(o.spot==='desk')patrolArt(o,t,H);
    if(o.phase==='watch'&&slack){
      const [x,y]=bossSpot(o,H);
      poly([x,y,56,b-126,157,b-113],'#ff342833');
    }
    marker(o,t,H);
  }
  if(danger){
    rect(0,128,384,b-128,grad(128,b,'#ff232242','#ff1c1c03','#ff232228'));
    const color='#ff4e43';
    for(const x of [0,379])rect(x,128,5,b-128,color);
    rect(0,127,384,4,color);rect(0,b-5,384,5,color);
  }
  statusBar(watch,warn);
  if(page==='guide'&&manual)manual.draw();
  else if(page==='pause'||page==='result')summary();
}
function summary(){
  const p=page==='pause',win=g.result==='win',caught=g.result==='caught',fri=g.day===4;
  const d=Shift.days[g.day];
  rect(0,0,W,H,'#12112dbf');
  const y=Math.round(H*.5)-177;
  windowFrame(31,y,322,354);
  const tag=p?'茶水间休息':win?(fri?'周末快乐！':'准点下班！'):caught?'被老板逮到了！':'今天太敬业了！';
  const flavor=p?d.tip:win?fri?'五天带薪摸鱼，打卡成功！':'明天继续，别太显眼。':caught?'“这么好玩？给我也来一局。”':'一不留神，当上了优秀员工。';
  text(d.name+'  /  '+(p?'暂停中':'打卡单'),192,y+33,14,'#c8c9ed');
  text(tag,192,y+74,27,win?mint:p?milk:'#ffaf6c',4);
  text(flavor,192,y+112,15,milk);
  for(let x=57;x<329;x+=9)rect(x,y+138,5,2,'#58577a');
  text('摸鱼时长',63,y+169,15,'#d4d3f6',0,'left');
  number(tenth(g.score)+' / '+d.goal+'s',319,y+168,20,mint,'right');
  const payday=win&&fri;
  text(p?'距离下班':payday?'本周摸鱼合计':'当日最佳',63,y+201,15,'#d4d3f6',0,'left');
  number((p?Math.ceil(g.time):tenth(payday?weekScore:records[g.day]))+'s',319,y+201,20,sun,'right');
  for(let j=0;j<5;j++){
    const active=j===g.day;
    cut(63+j*53,y+230,45,25,active?sun:j<g.day?'#5ee2ba':'#47476c',3);
    text(Shift.days[j].name,86+j*53,y+243,13,j<=g.day?ink:'#c4c3e3');
  }
  button(78,y+277,228,55,'#ffc344','#ffef9c','#cb6827');
  text(p?'继续上班':win?(fri?'再战一周':'下一天 · '+Shift.days[g.day+1].name):'重试'+d.name,192,y+302,20,ink);
}
function showGuide(){
  if(manual){page='guide';return}
  page='loading';
  const file=document.createElement('script');
  file.src='scenes/detail.js';
  file.onload=()=>{page='guide'};
  file.onerror=()=>{page='pause';live.textContent='手册加载失败'};
  document.head.append(file);
}
function action(x,y){
  if(reveal>0||page==='loading')return;
  if(page==='result'||page==='pause'){
    if(Math.abs(x-192)>120||Math.abs(y-H/2-127)>34)return;
    if(page==='result'){
      const day=g.result==='win'?(g.day+1)%5:g.day;
      if(day===0)weekScore=0;
      g=Shift.create(day);freshBackdrop();tickTime=0;
    }
    page='game';last=0;return;
  }
  if(page==='guide'){
    if(manual.hit(x,y)){page='game';last=0}
    return;
  }
  if(y>H-78&&x<74){showGuide();return}
  if(y>H-78&&x>310){
    muted=!muted;try{localStorage.setItem('slacker-mute',muted?'y':'n')}catch{}
    if(muted)Object.values(fx).forEach(a=>a.pause());
    else play('slack');
    return;
  }
  if(y>56&&y<134&&x>312){page='pause';return}
  if(g.result)return;
  Shift.toggle(g);press=.10;
  play(g.mode==='slack'&&g.bosses.some(o=>o.phase==='watch')?'spotted':g.mode);
  live.textContent=g.mode==='slack'?'正在摸鱼':'正在工作';
}
let down=null;
game.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  game.setPointerCapture(e.pointerId);
  down={x:e.clientX,y:e.clientY,t:e.timeStamp};
});
game.addEventListener('pointermove',e=>{
  if(down&&e.isPrimary&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>12)down=null;
});
game.addEventListener('pointercancel',()=>{down=null});
game.addEventListener('pointerup',e=>{
  if(!down||!e.isPrimary)return;
  const p=down;down=null;
  if(e.timeStamp-p.t>500||Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)return;
  const r=game.getBoundingClientRect();
  action((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height);
});
addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!['Space','Enter','KeyP','Escape','KeyI','KeyM'].includes(e.code))return;
  e.preventDefault();
  if(page==='result'&&!['Enter','Space'].includes(e.code))return;
  if(page==='guide'){action(192,H/2+174);return}
  if(page==='pause'||page==='result'){action(192,H/2+127);return}
  if(e.code==='KeyP'||e.code==='Escape')action(340,92);
  else if(e.code==='KeyI')action(40,H-40);
  else if(e.code==='KeyM')action(340,H-40);
  else action(192,H-40);
});
document.addEventListener('visibilitychange',()=>{
  down=null;last=0;
  if(document.hidden&&page==='game'&&g.playing)page='pause';
});
function update(delta){
  if(page!=='game')return;
  if(g.result){
    reveal-=delta;
    if(reveal<=0)page='result';
    return;
  }
  const old=g.bosses,was=g.risk;
  tickTime+=delta;press-=delta;Shift.step(g,delta);
  const incoming=g.bosses.find(b=>b.phase==='warn'&&!old.some(o=>o.id===b.id));
  if(incoming){play('warn');live.textContent='有动静，老板快来了'}
  if(g.risk>was&&!old.some(o=>o.phase==='watch'&&g.mode==='slack'))play('spotted');
  if(g.result){
    const ok=g.result==='win';
    if(ok){
      weekScore+=g.score;
      records[g.day]=Math.max(records[g.day],g.score);
      try{localStorage.setItem('slacker-best',JSON.stringify(records))}catch{}
    }
    live.textContent=ok?'准点下班':g.result==='caught'?'被发现了':'摸鱼时间不足';
    reveal=g.result==='caught'?.62:.32;
    play(ok?'win':'lose');
  }
}
function frame(now){
  const dt=last?Math.max(0,Math.min(.1,(now-last)*.001)):0;last=now;
  update(dt);draw();requestAnimationFrame(frame);
}
addEventListener('resize',fit);fit();
if(location.hash==='#detail')showGuide();
requestAnimationFrame(frame);
