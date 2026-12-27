'use strict';
const Shift = (() => {
  const days = [
    {name:'周一', duration:22, goal:10, tip:'门口有动静，赶紧工作', checks:3, warning:1.4, watch:1.92, grace:1.35},
    {name:'周二', duration:24, goal:11, tip:'老板会突然折返', checks:4, warning:1.16, watch:1.79, grace:1.08},
    {name:'周三', duration:25, goal:12, tip:'小心窗外的眼睛', checks:5, warning:1.00, watch:1.47, grace:.93},
    {name:'周四', duration:26, goal:13, tip:'桌边也要盯紧了', checks:6, warning:.89, watch:1.20, grace:.79},
    {name:'周五', duration:28, goal:14, tip:'两边都走了再摸鱼', checks:6, warning:.80, watch:1.27, grace:.68}
  ];
  const leave = .45;
  const spots = ['door','window','desk'];
  // Vary each shift but budget a minimum amount of safe time for every seed.
  function patrol(day, random) {
    const {checks, duration, warning, watch} = days[day];
    const entrances = Math.min(3, Math.max(1, day));
    const pick = n => Math.floor(random()*n);
    const fake = day ? 1 + pick(checks-2) : -1;
    const waves = [];
    let place = entrances-1, remaining = duration;
    const unseen = new Set(Array.from({length:entrances},(_,i)=>i));
    for(let i=0;i<checks;i++){
      if(i && i!==fake && entrances>1) place=(place+1+pick(entrances-1))%entrances;
      if(i===checks-1 && unseen.size) place=unseen.values().next().value;
      unseen.delete(place);
      const warn=i===fake ? warning*.76 : warning;
      const span=watch+(random()-.5)*.38;
      const extra=day===4 && i!==fake && (i===0 || i===checks-1) ? .55+random()*.2 : 0;
      const gap=i===fake ? .10 : i===0 ? 1.65 : .65;
      remaining-=warn+span+extra+leave+gap;
      waves.push({place,warn,span,extra,gap});
    }
    // Keep overall pressure consistent while varying the duration of individual checks.
    const offset=waves.reduce((sum,w)=>sum+w.span-watch,0)/checks;
    const weights=waves.map((_,i)=>i===fake ? 0 : .4+random());
    const unit=remaining/(weights.reduce((a,b)=>a+b)+.55);
    const plan=[];
    let t=0;
    waves.forEach(({gap,place,warn,span,extra},i)=>{
      t+=gap+unit*weights[i];
      function insert(index,start){
        const look=start+warn, end=look+span-offset;
        plan.push({id:plan.length, spot:spots[index], twin:start!==t, start,look,end,gone:end+leave});
      }
      insert(place,t);
      if(extra)insert((place+1+pick(2))%3,t+extra);
      t=plan[plan.length-1].gone;
    });
    return plan;
  }
  function create(day=0,random=Math.random){
    const level=days[day];
    return {day,playing:false,mode:'work',time:level.duration,score:0,risk:0,result:null,
      bosses:[],plan:patrol(day,random)};
  }
  function toggle(g){
    if(g.result)return;
    g.playing=true;
    g.mode=g.mode==='work'?'slack':'work';
  }
  function show(g,t){
    g.bosses=[];
    for(const {id,spot,twin,start,look,end,gone} of g.plan){
      if(t<start || t>=gone)continue;
      const [phase,a,b]=t<look?['warn',start,look]:t<end?['watch',look,end]:['leave',end,gone];
      g.bosses.push({id,spot,twin,phase,progress:(t-a)/(b-a)});
    }
  }
  function step(g,dt){
    if(!g.playing || g.result || !(dt>0))return;
    const level=days[g.day];
    let t=level.duration-g.time;
    const until=Math.min(t+dt,level.duration);
    // Split exactly at gaze boundaries. Overlapping watchers count as a single exposure.
    while(t<until){
      let next=until, watching=false;
      for(const p of g.plan){
        if(t<p.look)next=Math.min(next,p.look);
        else if(t<p.end){watching=true;next=Math.min(next,p.end)}
      }
      const span=next-t;
      if(watching && g.mode==='slack'){
        const left=(100-g.risk)*level.grace/100;
        if(span>=left-1e-9){
          g.risk=100;g.result='caught';g.playing=false;
          g.time=level.duration-t-left;
          show(g,Math.max(t,t+left-1e-8));
          return;
        }
        g.risk+=100*span/level.grace;
      }else if(!watching){
        if(g.mode==='slack')g.score+=span;
        else g.risk=Math.max(0,g.risk-10*span);
      }
      t=next;
    }
    g.time=level.duration-until;
    show(g,until);
    if(g.time<1e-9){
      g.time=0;g.playing=false;
      g.result=g.score+1e-9>=level.goal?'win':'short';
    }
  }
  return {days,create,toggle,step};
})();
if(typeof module!=='undefined')module.exports=Shift;
