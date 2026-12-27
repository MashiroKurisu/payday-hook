'use strict';
const assert=require('node:assert/strict');
const {days,create,toggle,step}=require('../../projects/slacker/engine.js');
function rng(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
const close=(a,b)=>assert(Math.abs(a-b)<1e-7, `${a} != ${b}`);

// React to visible indicators only. Never look ahead at the patrol schedule.
function respond(day,seed,dt,delay){
  const g=create(day,rng(seed));
  toggle(g);
  let pending=0,dual=false;
  for(let i=0;i<Math.ceil(days[day].duration/dt)+2 && !g.result;i++){
    step(g,dt);
    const hide=g.bosses.some(b=>b.phase!=='leave');
    const need=(g.mode==='slack')===hide;
    pending=need?pending+dt:0;
    if(pending>=delay){toggle(g);pending=0}
    if(g.bosses.filter(b=>b.phase==='watch').length===2)dual=true;
  }
  assert.equal(dual,day===4);
  assert.equal(g.result,'win',JSON.stringify({day,seed,dt,score:g.score}));
  assert.equal(g.risk,0);
  assert.equal(g.time,0);
  return g.score;
}
for(const [day,level] of days.entries()){
  const idle=create(day);
  step(idle,20);
  assert.equal(idle.mode,'work');
  assert.equal(idle.playing,false);
  assert.equal(idle.time,level.duration);
  toggle(idle);
  assert.equal(idle.mode,'slack');
  toggle(idle);
  step(idle,level.duration);
  assert.equal(idle.result,'short');
  assert.equal(idle.score,0);
  for(const dt of [1/120,1/30,.1]){
    const g=create(day,rng(91));
    toggle(g);
    for(let i=0;i<level.duration/dt && g.playing;i++)step(g,dt);
    assert.equal(g.result,'caught');
    assert.equal(g.risk,100);
    assert(g.bosses.some(b=>b.phase==='watch'));
    close(g.time,level.duration-g.plan[0].look-level.grace);
    close(g.score,g.plan[0].look);
    const before=structuredClone(g);
    toggle(g);step(g,1);
    assert.deepEqual(g,before);
  }
  const partial=create(day,rng(9));
  const first=partial.plan[0];
  toggle(partial);
  step(partial,first.look+level.grace*.5);
  close(partial.risk,50);
  toggle(partial);
  step(partial,.03);
  close(partial.risk,50);
  const end=Math.max(...partial.plan.filter(p=>p.start<first.end).map(p=>p.end));
  step(partial,end-level.duration+partial.time+.3);
  close(partial.risk,47);
  close(partial.score,first.look);
  let min=Infinity,max=0;
  for(let seed=0;seed<500;seed++){
    const sample=create(day,rng(seed));
    const plan=sample.plan;
    assert(plan[0].start>=1.65);
    assert(plan[plan.length-1].gone<level.duration);
    assert(plan.every(p=>p.look-p.start>.60));
    assert.equal(new Set(plan.map(p=>p.spot)).size,Math.min(3,Math.max(1,day)));
    if(day>0)assert(plan.some((p,i)=>i>0&&Math.abs(p.start-plan[i-1].gone-.10)<1e-7));
    assert.deepEqual(sample,create(day,rng(seed)));
    const score=respond(day,seed,[.1,1/30,1/60][seed%3],.30);
    min=Math.min(min,score);max=Math.max(max,score);
  }
  console.log(level.name,'500 playable shifts, 300 ms reactions:',min.toFixed(2),'-',max.toFixed(2),'target',level.goal);
}
