'use strict';
const note=document.getElementById('notice'), alley=document.getElementById('alley');
const setNote=msg=>{note.textContent=msg};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const background=document.createElement('canvas');
const fx={};
let ready=false,book=null,scene='game',round=Stew.create(),elapsed=0,anim=null,last=0,down=null;
let silent=false,records=[0,0,0],ripple=null,guideOrigin='game';
try{
  silent=localStorage.getItem('stew-silent')==='1';
  const best=JSON.parse(localStorage.getItem('stew-records'));
  if(Array.isArray(best)&&best.length===3&&best.every(x=>Number.isFinite(x)))records=best;
}catch{}
function play(name){
  if(silent)return;
  const audio=fx[name];audio.currentTime=0;audio.play().catch(()=>{});
}
function warmup(){
  for(const key of ['coin','tap','splash','slip']){
    const a=fx[key]=new Audio(asset('sounds/'+key+'.mp3'));a.preload='auto';a.volume=.65;
  }
  const jobs=['street','pot','food','boss'].map(id=>new Promise((resolve,reject)=>{
    const img=art[id]=new Image();
    img.onload=resolve;img.onerror=()=>reject(new Error(id));img.src=asset('art/'+id+'.png');
    if(id==='street')alley.src=img.src;
  }));
  return Promise.all(jobs);
}
function drawStreet(){
  const m=layout(),img=art.street;
  // Keep the shop sign and the vendor's face in scale on different phone shapes.
  c.drawImage(img,0,0,1024,352,0,0,W,m.sign+1);
  c.drawImage(img,0,352,1024,411,0,m.sign,W,m.desk-m.sign+1);
  c.drawImage(img,0,763,1024,773,0,m.desk,W,H-m.desk);
  c.fillStyle=shade(0,m.desk,0,H,'#29120f05','#27160e1a','#190e1377');
  c.fillRect(0,m.desk,W,H-m.desk);
}
function setup(){
  const main=canvas.parentElement,style=getComputedStyle(main);
  const w=main.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  const h=main.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
  H=Math.round(clamp(h*W/w,1300,1668));
  const zoom=Math.min(w/W,h/H);
  canvas.style.width=zoom*W+'px';canvas.style.height=zoom*H+'px';
  const ratio=clamp(zoom*devicePixelRatio,1,2.3);
  canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
  pen.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  pen.lineJoin='round';pen.lineCap='round';pen.imageSmoothingQuality='high';
  background.width=canvas.width;background.height=canvas.height;
  c=background.getContext('2d');c.setTransform(pen.getTransform());c.imageSmoothingQuality='high';
  if(ready)drawStreet();
  c=pen;paint();
}
function reply(){
  const prev=round.picks[round.picks.length-1];
  if(!prev||anim&&anim.t<.26)return [
    [0,'一文钱一筷子','夹多了算您的！'],
    [0,'您又来啦？','粉条亮了能带俩！'],
    [0,'今儿个开大火','可得看准喽！']
  ][round.level];
  const type=round.items[prev.id].type;
  if(prev.jackpot)return [3,'锅！我的锅！','给我留个摊儿！'];
  if(prev.slip)return [1,'哎哟，滑了！','浮高点再夹嘛！'];
  if(prev.drop)return [0,'可惜喽！','粉条没亮就断了。'];
  if(prev.grams>=300)return [3,'嚯！您这筷子','是来进货的吧！'];
  if(prev.got.length>1)return [2,'这一筷子…','咋还连着一个？'];
  if(type==='ginger')return [1,'瞧这块老姜！','暖胃，多好！'];
  if(type==='bone')return [1,'甭管有没有肉','这也算一筷子！'];
  if(prev.grams<100)return [1,'您这口味','还挺清淡！'];
  if(round.grams>=round.market.goal)return [3,'您吃好就走吧','我得收摊了！'];
  if(prev.grams>=180)return [2,'好嘛！','就剩这点荤的了！'];
  return [0,'好眼力啊！','汤里还有宝贝呢。'];
}
function hawker(p){
  const [face,a,b]=reply();
  const size=Math.min(459,p.desk-p.sign+46);
  const bob=still?0:Math.sin(elapsed*2.24)*3;
  const y=p.desk+39+bob;
  const jump=anim&&!still&&face>=2?Math.sin(PI*clamp((anim.t-.26)/.32))*19:0;
  bossFace(face,486,y-jump,size);
  const talkY=p.sign+(p.desk-p.sign)*.49;
  layer(184,talkY,()=>{
    const cloud='M-148 13 Q-174 -52 -91 -76 Q-30 -99 74 -84 Q180 -68 147 14 L183 49 L129 40 Q91 88 -21 83 Q-136 82 -148 13Z';
    layer(4,8,()=>path(cloud,'#31151198'));
    path(cloud,'#fff4d3',ink,6);
    text(a,-2,-26,39,face===3?red:ink,'center',null,0,'brush',259);
    text(b,1,26,34,face<2?red:ink,'center',null,0,'brush',256);
  },-.064);
  if(face===3){
    layer(634,p.sign+74,()=>text('!!',0,0,91,'#ffdb4f','center',ink,10,'number'),.23);
  }
}
function scoreBoard(p){
  const y=p.hud;
  const settling=anim&&anim.t<1.13;
  const amount=round.grams-(settling?anim.event.grams:0);
  const goal=round.market.goal;
  layer(CX,y,()=>{
    paper(-258,-78,516,150);
    line(-44,-47,-44,43,'#a37243',2);
    text('剩余铜板',-150,-31,30,tea);
    for(let i=0;i<3;i++)coin(-210+i*60,17,25.7,i>=round.coins);
    text(round.market.name,102,-33,32,red);
    text(amount+'',86,15,53,amount>=goal?red:ink,'right',null,0,'number');
    text('/ '+goal+' 克',96,20,28,tea,'left',null,0,'plain');
    rect(-14,42,230,7,3,'#d7a965');
    if(amount)rect(-14,42,230*Math.min(1,amount/goal),7,3,'#ba3516');
  });
  circleButton(62,y,true,silent);
  circleButton(688,y,false,false);
  if(settling&&anim.t<.46){
    const f=anim.t/.46;
    layer(0,0,()=>{
      c.globalAlpha=1-f;
      coin(165+round.coins*60+f*186,y+17-200*f,26+9*f);
    });
  }
}
function receipt(){
  const v=Stew.verdict(round),p=H/2,final=round.level===2&&v.win;
  c.fillStyle='#130c0aca';c.fillRect(0,0,W,H);
  layer(CX,p,()=>{
    paper(-308,-391,616,807);
    bossFace(v.win?3:1,0,-372,197);
    text('北平  ·  '+round.market.name,0,-329,31,tea);
    text(v.title,0,-259,59,red,'center',null,0,'brush',484);
    line(-244,-206,244,-206,'#a56a3b',3);
    for(let i=0;i<3;i++){
      const event=round.picks[i],y=i*82-151;
      if(!event){
        text('锅都没了，铜板省下了',0,y,28,tea);break;
      }
      const main=round.items[event.id];
      food(main.type,-203,y,62);
      const detail=event.jackpot?'连锅端':event.slip?'滑回锅里':event.got.map(f=>Stew.foods[f.type][0]).join(' + ');
      text(detail,-148,y+1,31,ink,'left',null,0,'brush',265);
      text(event.grams+' 克',230,y,30,tea,'right',null,0,'plain');
    }
    line(-244,70,244,70,'#a56a3b',3);
    text('这一顿',-225,130,36,ink,'left');
    text(round.grams+' 克',204,131,54,red,'right');
    const detail=final?'三摊全胜，京城第一神筷！':v.win?'本摊最佳  '+records[round.level]+' 克':'再夹 '+(round.market.goal-round.grams)+' 克就够了';
    text(detail,0,208,31,tea);
    button(v.win?(final?'再逛一圈':'去'+Stew.markets[v.next].name):'重开这一锅',0,312,390);
  });
}
function paint(){
  c=pen;
  if(!ready){
    c.fillStyle='#291815';c.fillRect(0,0,W,H);
    text('掌柜的，开锅喽…',CX,H/2,51,gold);return;
  }
  c.drawImage(background,0,0,W,H);
  const p=layout();
  hawker(p);simmer(round,p,elapsed,anim);pickup(round,p,elapsed,anim);
  if(ripple){
    const q=ripple.age/.35;
    layer(0,0,()=>{c.globalAlpha=1-q;oval(ripple.x,ripple.y,25+41*q,9+21*q,null,'#ffefad',4)});
  }
  scoreBoard(p);
  if(scene==='result')receipt();
  if(scene==='guide')book.draw();
  if(scene==='pause'){
    c.fillStyle='#110505b8';c.fillRect(0,0,W,H);
    button('接着吃',CX,H/2);
  }
}
function mealOver(){
  scene='result';const v=Stew.verdict(round);
  records[round.level]=Math.max(records[round.level],round.grams);
  try{localStorage.setItem('stew-records',JSON.stringify(records))}catch{}
  setNote(v.title+'，共 '+round.grams+' 克');
}
function choose(id){
  if(scene!=='game'||anim||!ready)return;
  const event=Stew.grab(round,id,elapsed);if(!event)return;
  anim={event,t:0};play('tap');
  setNote((event.slip?'滑回了锅里':event.got.map(i=>Stew.foods[i.type][0]).join('、')+'，'+event.grams+' 克')+'。还剩 '+round.coins+' 文');
}
function guide(){
  guideOrigin=scene;
  if(book){scene='guide';return}
  scene='loading';
  const file=document.createElement('script');
  file.src='scenes/detail.js';
  file.onload=()=>{scene='guide'};
  file.onerror=()=>{scene=guideOrigin;setNote('规矩加载失败')};
  document.head.append(file);
}
function action(x,y){
  if(!ready||scene==='loading')return;
  const p=layout();
  if(scene==='pause'){
    if(Math.abs(x-CX)<=196&&Math.abs(y-H/2)<=53)scene='game';
    return;
  }
  if(scene==='guide'){
    if(book.hit(x,y)){scene=guideOrigin;last=0}
    return;
  }
  if(scene==='result'){
    if(Math.abs(x-CX)<204&&Math.abs(y-H/2-312)<55){
      round=Stew.create(Stew.verdict(round).next);anim=null;elapsed=0;scene='game';play('coin');
      setNote(round.market.name+'，目标 '+round.market.goal+' 克');
    }
    return;
  }
  if(Math.abs(p.hud-y)<=60){
    if(x<=117){
      silent=!silent;
      if(silent)Object.values(fx).forEach(a=>a.pause());else play('coin');
      try{localStorage.setItem('stew-silent',silent?'1':'0')}catch{}
    }else if(x>=633)guide();
    return;
  }
  if(anim)return;
  const id=validSeat(round,x,y,elapsed,p);
  if(id>=0)choose(id);
  else if(Math.hypot((x-CX)/p.rx,(y-p.mid)/p.ry)<1)ripple={x,y,age:0};
}
function frame(now){
  const dt=last?clamp((now-last)*.001,0,.08):0;last=now;
  if(scene==='game'){
    if(ripple){ripple.age+=dt;if(ripple.age>.35)ripple=null}
    if(anim){
      const t=anim.t;anim.t+=dt;
      if(t<.16&&anim.t>=.16)play(anim.event.slip?'slip':'splash');
      if(t<.45&&anim.t>=.45&&anim.event.drop)play('slip');
      if(t<1.1&&anim.t>=1.1&&anim.event.grams>0)play('coin');
      if(anim.t>1.39){
        anim=null;
        if(round.done)mealOver();
      }
    }else elapsed+=dt;
    paint();
  }else if(scene!==previousScene)paint();
  previousScene=scene;
  requestAnimationFrame(frame);
}
let previousScene='';
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  canvas.setPointerCapture(e.pointerId);
  down={x:e.clientX,y:e.clientY,t:e.timeStamp,scene};
});
canvas.addEventListener('pointermove',e=>{
  if(down&&e.isPrimary&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>11)down=null;
});
canvas.addEventListener('pointercancel',()=>{down=null});
canvas.addEventListener('pointerup',e=>{
  if(!down||!e.isPrimary)return;
  const a=down;down=null;
  if(a.scene!==scene||e.timeStamp-a.t>460||Math.hypot(e.clientX-a.x,e.clientY-a.y)>11)return;
  const rect=canvas.getBoundingClientRect();
  action((e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height);
});
addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!ready)return;
  if(scene==='guide'&&['Escape','Enter','KeyH'].includes(e.code))action(CX,H/2+352);
  else if(scene==='result'&&e.code==='Enter')action(CX,H/2+312);
  else if(scene==='pause'&&['Enter','KeyP','Escape'].includes(e.code))action(CX,H/2);
  else if(scene==='game'){
    if(/^[1-7]$/.test(e.key))choose(+e.key-1);
    if(e.code==='KeyH')guide();
    if(e.code==='KeyM')action(60,layout().hud);
    if(e.code==='KeyP'||e.code==='Escape')scene='pause';
  }
});
document.addEventListener('visibilitychange',()=>{
  down=null;last=0;
  if(document.hidden&&scene==='game'&&(anim||round.picks.length>0))scene='pause';
});
addEventListener('resize',setup);
setup();
warmup().then(()=>{
  ready=true;setup();
  if(location.hash==='#detail')guide();
  requestAnimationFrame(frame);
}).catch(e=>{setNote('加载失败');text('未能开锅，请重新打开',CX,H/2+93,32,rice);console.error(e)});
