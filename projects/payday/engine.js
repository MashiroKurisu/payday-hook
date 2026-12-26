'use strict';
// Design width 360, origin at the winch. All speeds are in design units/s.
const pivot=242, base=39;
const stages=[
  {name:'房租保卫战',goal:3000,seconds:30,hooks:Infinity,swing:1.83,tip:'这月房租靠你了！',win:'房租有着落了！'},
  {name:'还清账单',goal:3800,seconds:28,hooks:11,swing:2.03,tip:'临时需求会乱跑！',win:'账单一笔勾销！',moving:['file']},
  {name:'奶茶自由',goal:4200,seconds:26,hooks:10,swing:2.16,tip:'咖啡后首笔加500',win:'今天全组我请！',raise:true,moving:['pie','cash']},
  {name:'离职基金',goal:4500,seconds:24,hooks:9,swing:2.28,tip:'快！年终奖要跑！',win:'离职信已发送！',moving:['bonus','pie','file']},
  {name:'提前退休',goal:5000,seconds:22,hooks:8,swing:2.42,tip:'只剩八钩，稳住！',win:'五关全通，退休啦！',moving:['file','cash','bonus','pie'],raise:true}
];
const loot={
  envelope:['工资袋',500,220,'工资到账，速查！'],
  cash:['项目奖金',1000,165,'今天不白干！'],
  bonus:['年终奖',1888,124,'财务终于批了！'],
  pie:['老板的大饼',0,128,'饼挺大，钱呢？'],
  coffee:['冰美式',0,340,'提神！回收加速'],
  clock:['带薪摸鱼',0,300,'多摸鱼 5 秒！'],
  file:['临时需求',-300,190,'又要改一版？']
};
const layout=[
  ['envelope',49,0.13,18,-.19],['coffee',143,.22,16,.15],['pie',235,.15,22,.19],
  ['cash',315,.25,22,-.18],['file',94,.38,18,.16],['envelope',201,.39,18,.14],
  ['clock',280,.51,17,.16],['cash',41,.61,22,-.23],['pie',145,.62,21,-.1],
  ['file',323,.76,18,-.18],['bonus',224,.82,28,-.09],['envelope',92,.87,18,.24]
];
// A slot is only an anchor. Shuffle the contents and offset the actual centres.
// Reserve space at the shortest viewport, including both objects' travel.
function shuffledBoard(previous,stage,random){
  const slots=layout.slice();
  let best, cost=Infinity;
  for(let trial=0;trial<120;trial++){
    for(let i=slots.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [slots[i],slots[j]]=[slots[j],slots[i]];
    }
    if(slots.findIndex(s=>s[0]==='bonus')<(stage.hooks<=10?7:4))continue;
    if(stage.hooks<=10&&slots.slice(0,3).some(s=>s[0]==='cash'))continue;
    if(!slots.slice(0,4).some(s=>loot[s[0]][1]>0))continue;
    const n=slots.reduce((v,[type],i)=>v+Number(type===previous[i]),0);
    if(n<cost){best=slots.slice();cost=n}
    if(!n)break;
  }
  const items=(best||layout).map(([type,,,r],i)=>{
    const [,x,f]=layout[i];
    return {type,x,f,r,tilt:random()*.48-.24,phase:random()*Math.PI*2,travel:0};
  });
  for(const o of items){
    let winner=-Infinity,choice;
    const limit=stage.moving?.includes(o.type)?24:0;
    for(let i=0;i<24;i++){
      const x=i===0?o.x:Math.max(39,Math.min(321,o.x+random()*40-20));
      const f=i===0?o.f:Math.max(.105,Math.min(.88,o.f+random()*.12-.06));
      let room=Math.min(x-35,325-x);
      for(const p of items)if(p!==o){
        const dy=(p.f-f)*257;
        const separation=o.r+p.r+11;
        if(Math.abs(dy)<separation)
          room=Math.min(room,Math.abs(x-p.x)-p.travel-Math.sqrt(separation**2-dy**2));
      }
      if(room<0)continue;
      const travel=Math.min(limit,room);
      const rank=travel+random()*4;
      if(rank>winner){winner=rank;choice={x,f,travel}}
    }
    Object.assign(o,choice);o.home=o.x;
  }
  return items;
}
function newRound(best=0,level=0,previous=null,random=Math.random){
  const stage=stages[level];
  const items=previous||level?shuffledBoard(previous||[],stage,random):
    layout.map(([type,x,f,r,tilt])=>({type,x,f,r,tilt}));
  return {mode:'aim',started:false,elapsed:0,time:stage.seconds,hooks:stage.hooks,extra:0,score:0,best,angle:-.7,phase:-.65,len:base,
    level,stage,board:items.map(o=>o.type),caught:null,items,
    speedUp:0,pies:0,count:0,notice:stage.tip,say:3,flash:0,fx:[],money:0};
}
function nextRound(g,random=Math.random){
  const level=g.score>=g.stage.goal?(g.level+1)%stages.length:g.level;
  return newRound(g.best,level,g.board,random);
}
function locate(g,height){
  for(const o of g.items) o.y=pivot+46+o.f*(height-pivot-119);
}
function launch(g){
  if(g.mode!=='aim'||g.hooks<=0) return;
  g.mode='out';g.started=true;g.say=0;g.hooks--;
  return 'launch';
}
function tip(g){
  return [180+Math.sin(g.angle)*g.len,pivot+Math.cos(g.angle)*g.len];
}
function collect(g){
  const item=g.caught;
  g.say=1.55;
  g.mode='aim';g.len=base;
  if(!item){g.notice='空气也算绩效吗？';return 'miss'}
  const k=item.type, [,price,,msg]=loot[k];
  const value=price>0?price+g.extra:price;
  g.notice=msg;g.count++;g.caught=null;
  if(price>0&&g.extra){g.notice='加薪 500 到账！';g.extra=0}
  if(k==='clock'){
    g.time+=5;
    if(Number.isFinite(g.hooks)){g.hooks+=2;g.notice='+5 秒，补 2 钩！'}
  }
  if(k==='coffee'){
    g.speedUp=g.level===0?8:5;
    if(g.stage.raise){g.extra=500;g.notice='下笔收入加 500！'}
  }
  if(k==='pie')g.pies++;
  g.money=value;g.flash=1.1;
  g.score=Math.max(0,g.score+value);
  for(let i=0;i<14;i++){
    g.fx.push({x:180,y:pivot,vx:(Math.random()-.5)*170,vy:-Math.random()*110,life:.4+Math.random()*.4});
  }
  return value>0?'pay':k==='coffee'||k==='clock'?'perk':'miss';
}
function finishRound(g){
  g.mode='end';g.best=Math.max(g.best,g.score);
  return g.score>=g.stage.goal?'win':'miss';
}
function tick(g,dt,h){
  if(g.mode==='end')return;
  g.elapsed+=dt;
  for(const o of g.items)if(o.travel)o.x=o.home+o.travel*Math.sin(o.phase+g.elapsed*(2.1+g.level*.35));
  g.flash=Math.max(0,g.flash-dt);
  for(const s of g.fx){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=370*dt}
  g.fx=g.fx.filter(s=>s.life>0);
  if(g.started){
    g.say-=dt;g.time=Math.max(0,g.time-dt);g.speedUp=Math.max(0,g.speedUp-dt);
    if(!g.speedUp)g.extra=0;
  }
  let sound;
  if(g.mode==='aim'){
    g.phase+=dt*g.stage.swing;g.angle=1.19*Math.sin(g.phase);
  }else if(g.mode==='out'){
    g.len+=dt*424;
    const [x,y]=tip(g);
    const i=g.items.findIndex(o=>Math.hypot(o.x-x,o.y-y)<o.r+6);
    if(i>=0){
      g.caught=g.items.splice(i,1)[0];g.mode='back';sound='grab';
    }else if(x<8||x>352||y>h-69)g.mode='back';
  }else{
    g.len-=(g.caught?loot[g.caught.type][2]:460)*dt*(g.speedUp>0?1.9:1);
    if(g.len<=base)sound=collect(g);
  }
  // The final hook always finishes. A clock on that hook can save the round.
  if(g.mode==='aim'&&(!g.time||!g.hooks||!g.items.length)){
    sound=finishRound(g);
  }
  return sound;
}
if(typeof module!=='undefined')module.exports={newRound,nextRound,tip,tick,locate,launch,stages,layout,loot};
