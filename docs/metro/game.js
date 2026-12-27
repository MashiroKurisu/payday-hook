'use strict';

const MetroGame = (() => {
  const verdicts = [
    ['站神本神', '一路站到腿都认识这条线了。'],
    ['一站之缘', '刚把包放下，就得站起来了。'],
    ['短暂靠岸', '至少有两站，腿是自由的。'],
    ['半程有座', '坐三站，站三站，主打一个均衡。'],
    ['通勤熟手', '今天的腿，少上了四站班。'],
    ['让鸽一座', '就差一点，鸽子都要站完全程了。'],
    ['全程有座', '鸽子盯了六站，愣是没等到空位。']
  ];
  function shuffled(source,random) {
    const arr=source.slice();
    for(let i=arr.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
    return arr;
  }
  function create(stations,random=Math.random,previous=null) {
    // Do not repeat the same riddle at a stop on two consecutive trips.
    const stops=stations.map(({name,rounds},i)=>{
      const choices=rounds.filter(r=>r!==previous?.stops[i].question);
      const intro=!previous && i===0;
      const question=intro?rounds[0]:choices[Math.floor(random()*choices.length)] || rounds[0];
      const seats=intro?[question[1],question[0],question[2]]:shuffled(question,random);
      return {name,question,seats,answer:seats.indexOf(question[0])};
    });
    return {stops,index:0,history:[],score:0,phase:'choose',elapsed:0};
  }
  const current=g=>g.stops[g.index];
  const last=g=>g.history[g.history.length-1];
  function choose(g,i) {
    if(g.phase!=='choose'||!Number.isInteger(i)||i<0||i>=3)return false;
    const stop=current(g),hit=i===stop.answer;
    g.history.push({i,hit,why:stop.seats[i][3],name:stop.name});
    if(hit)g.score++;
    g.phase='arrive';
    g.elapsed=0;
    return true;
  }
  function tick(g,ms){
    g.elapsed+=ms;
    if(g.phase==='arrive'&&g.elapsed>=860){
      g.phase='reveal';
      g.elapsed=0;
      return true;
    }
    return false;
  }
  function next(g){
    if(g.phase!=='reveal')return false;
    if(g.index===g.stops.length-1)g.phase='ticket';
    else {g.index++;g.phase='choose';}
    g.elapsed=0;
    return true;
  }
  return {create,current,last,choose,tick,next,verdict:g=>verdicts[g.score]};
})();
if(typeof module!=='undefined')module.exports=MetroGame;
