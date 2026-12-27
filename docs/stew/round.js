'use strict';
// All amounts are edible grams. The pot itself never adds to the bill.
const Stew = (() => {
  const foods = {
    pork:    ['红烧肉', 185],
    hock:    ['酱肘子', 285],
    ball:    ['大肉丸', 120],
    gut:     ['卤肥肠', 155],
    tofu:    ['冻豆腐', 75],
    ginger:  ['老姜', 15],
    cabbage: ['白菜帮', 55],
    noodle:  ['宽粉', 65],
    bone:    ['光骨头', 0]
  };
  const markets = [
    {name:'天桥早市',goal:400,speed:1,peak:.65},
    {name:'前门午市',goal:600,speed:1.24,peak:.74},
    {name:'鼓楼夜市',goal:750,speed:1.52,peak:.81}
  ];
  // Seven positions form a hexagon around a centre. Only neighbouring
  // ingredients can share a strand, so two strands never cross.
  const edges=[[0,1],[1,4],[4,6],[6,5],[5,2],[2,0],[0,3],[1,3],[2,3],[3,4],[3,5],[3,6]];
  const pick=(a,rng)=>a[Math.floor(rng()*a.length)];
  function create(level=0,rng=Math.random){
    const market=markets[level];
    const pair=pick(edges,rng);
    const other=pick(edges.filter(e=>e.every(k=>!pair.includes(k))),rng);
    const rest=[0,1,2,3,4,5,6].filter(i=>!pair.includes(i)&&!other.includes(i));
    const special=rng()<.07;
    const types=[];
    const twins=rng()<.5?['gut','pork']:['noodle','hock'];
    [types[pair[0]],types[pair[1]]]=twins;
    types[other[0]]=pick(['cabbage','noodle','gut'],rng);
    types[other[1]]='ball';
    const extra=['hock',pick(['pork','tofu','cabbage'],rng),pick(['bone','ginger'],rng)];
    for(const i of rest)types[i]=extra.splice(Math.floor(rng()*extra.length),1)[0];
    const items=types.map((type,id)=>({
      type,id,phase:rng()*Math.PI*2,rate:(1.65+rng()*.65)*market.speed,
      partner:-1,gone:false,jackpot:false
    }));
    for(const [a,b] of [pair,other]){
      items[a].partner=b;items[b].partner=a;
      items[b].phase=items[a].phase;items[b].rate=items[a].rate;
    }
    if(special)items[other[0]].jackpot=true;
    return {level,market,items,coins:3,grams:0,picks:[],done:false};
  }
  const height=(item,time)=>.5+.5*Math.sin(item.phase+item.rate*time);
  const weight=item=>foods[item.type][1];
  function grab(round,id,time){
    const main=round.items[id];
    if(round.done||!main||main.gone)return null;
    const h=height(main,time);
    const mate=round.items[main.partner];
    const linked=mate&&!mate.gone;
    const jackpot=main.jackpot&&h>=.94&&linked;
    const got=jackpot ? round.items.filter(i=>!i.gone) :
      h<.21 ? [] : linked&&h>=round.market.peak ? [main,mate] : [main];
    const grams=got.reduce((s,i)=>s+weight(i),0);
    const slip=got.length===0;
    const drop=linked&&got.length===1;
    const event={id,h,got,grams,slip,drop,jackpot:!!jackpot};
    for(const i of got)i.gone=true;
    round.grams+=grams;
    round.coins--;
    round.picks.push(event);
    round.done=round.coins===0||!!jackpot;
    return event;
  }
  function verdict(round){
    const win=round.grams>=round.market.goal;
    const title=round.picks.some(e=>e.jackpot)?'连锅端了！':
      round.grams>=900?'掌柜的收摊了！':win?(round.level===2?'京城第一神筷':'这顿吃回本了！'):
      round.grams<100?'您来涮筷子呢？':'还差一口！';
    return {win,title,next:win?(round.level+1)%markets.length:round.level};
  }
  return {foods,markets,create,height,weight,grab,verdict};
})();
if(typeof module!=='undefined')module.exports=Stew;
