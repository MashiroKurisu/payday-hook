const assert=require('node:assert/strict');
const {locate,launch,newRound,nextRound,stages,tick}=require('../../projects/payday/engine.js');
const dt=1/240;
function wait(g,h,predicate){
  for(let i=0;i<12000;i++){
    if(predicate())return;
    tick(g,dt,h);
  }
  throw Error('Timeout: '+JSON.stringify(g));
}
function collectItem(g,h,k){
  const target=g.items.find(o=>o.type===k);
  const a=Math.atan2(target.x-180,target.y-242);
  wait(g,h,()=>Math.abs(g.angle-a)<.01);
  assert.equal(launch(g),'launch');
  assert.equal(launch(g),undefined);
  wait(g,h,()=>g.mode==='back');
  assert.equal(g.caught?.type,k);
  wait(g,h,()=>g.mode==='end'||g.mode==='aim');
}
for(const h of [618,640,720,779,850]){
  const g=newRound();
  locate(g,h);
  for(let i=0;i<12000;i++)tick(g,dt,h);
  assert.equal(g.time,30);
  collectItem(g,h,'envelope');
  assert.equal(g.score,500);
  collectItem(g,h,'envelope');
  collectItem(g,h,'bonus');
  assert.equal(g.score,2888);
  collectItem(g,h,'cash');
  assert(g.score>=g.stage.goal);
  wait(g,h,()=>g.mode==='end');
  assert.equal(g.best,3888);
  for(const type of ['pie','clock','coffee','file','envelope']){
    const b=newRound();
    b.items=[{type,x:180,y:350,r:15},{type:'cash',x:45,y:420,r:20}];
    b.score=600;b.angle=0;b.time=.05;
    collectItem(b,h,type);
    assert.equal(b.score,{pie:600,clock:600,coffee:600,file:300,envelope:1100}[type]);
    assert.equal(b.mode,type==='clock'?'aim':'end');
    if(type==='coffee')assert(b.speedUp>7);
  }
  console.log('Passed at height',h)
}
let seed=123;
const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const start=newRound();
let prev=start;
for(let i=0;i<2500;i++){
  const pass=i%2===1;
  prev.score=prev.stage.goal-(pass?0:1);
  const round=nextRound(prev,random);
  assert.equal(round.level,(prev.level+Number(pass))%stages.length);
  assert.equal(round.score,0);
  assert.equal(round.time,round.stage.seconds);
  assert.equal(round.hooks,round.stage.hooks);
  assert.equal(round.started,false);
  assert.deepEqual(round.board.slice().sort(),start.board.slice().sort());
  assert(round.board.filter((type,j)=>prev.board[j]!==type).length>=8);
  locate(round,618);
  for(const [j,o] of round.items.entries()){
    assert(o.x-o.travel>=35&&o.x+o.travel<=325);
    assert(o.y-o.r>280&&o.y+o.r<551);
    assert(Math.atan2(Math.abs(o.x-180)+o.travel,o.y-242)<1.19);
    for(const p of round.items.slice(j+1)){
      const dx=Math.max(0,Math.abs(o.x-p.x)-o.travel-p.travel);
      assert(Math.hypot(dx,o.y-p.y)>o.r+p.r+8);
    }
  }
  if(round.stage.moving)assert(round.items.some(o=>o.travel>5));
  prev=round;
}
for(const level of [0,1,2,3,4]){
  const r=newRound(0,level,start.board,random);
  r.items=['coffee','cash','cash'].map((type,i)=>({type,x:180,y:350+i*50,r:20}));
  r.angle=0;
  collectItem(r,720,'coffee');
  collectItem(r,720,'cash');
  assert.equal(r.score,[2,4].includes(level)?1500:1000);
  collectItem(r,720,'cash');
  assert.equal(r.score,[2,4].includes(level)?2500:2000);
  if(level){
    const b=newRound(0,level,start.board,random);
    b.hooks=1;b.angle=0;
    b.items=['clock','cash','file','pie'].map((type,i)=>({type,x:180,y:350+i*50,r:20}));
    collectItem(b,720,'clock');
    assert.equal(b.hooks,2);assert.equal(b.mode,'aim');
    collectItem(b,720,'cash');
    collectItem(b,720,'file');
    assert.equal(b.mode,'end');assert.equal(b.score,700);assert.equal(b.hooks,0);
  }
}
console.log('2500 shuffled boards, retries, progression, final reset and level perks passed');

// Pick a target by simulating each near-future shot. Never write to the score
// or clock, and let the live round handle every collision and payout.
function tryStage(round,h){
  locate(round,h);
  const step=1/144;
  while(round.mode!=='end'&&round.score<round.stage.goal){
    let choice=0,top=-Infinity;
    const sweep=structuredClone(round);
    for(let delay=0;delay<2*Math.PI/round.stage.swing;delay+=1/30){
      if(sweep.mode==='end')break;
      const shot=structuredClone(sweep);
      launch(shot);
      let duration=delay;
      while(shot.mode==='out'||shot.mode==='back'){
        tick(shot,step,h);duration+=step;
      }
      const benefit=shot.score-round.score+(shot.speedUp>round.speedUp?1100:0)
        +(shot.time>round.time?950:0)+(shot.count>round.count?90:0);
      // When no paying target is visible, clear a blocking item instead of
      // aiming at empty space indefinitely to avoid a deduction.
      const rank=shot.count===round.count?-Infinity:benefit/(.1+duration);
      if(rank>top){top=rank;choice=delay}
      tick(sweep,1/30,h);
    }
    for(let t=0;t<choice-1e-8;t+=1/30)tick(round,1/30,h);
    launch(round);
    while(round.mode==='out'||round.mode==='back')tick(round,step,h);
  }
  assert(round.score>=round.stage.goal,'Missed target at level '+(round.level+1));
  const result=round.score+' ('+round.time.toFixed(1)+'s left)';
  wait(round,h,()=>round.mode==='end');
  return result;
}
for(const h of [618,779,850]){
  let round=newRound();
  const results=[];
  for(let level=0;level<stages.length;level++){
    assert.equal(round.level,level);
    results.push(tryStage(round,h));
    round=nextRound(round,random);
  }
  console.log(h,results.join(' / '));
}
