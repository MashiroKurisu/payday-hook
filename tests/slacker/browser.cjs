'use strict';
// Browser smoke test for the exported file. Playwright is only needed for QA.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../..');
const url=pathToFileURL(path.join(root,'别让老板发现我摸鱼.html')).href;
fs.mkdirSync(path.join(root,'reports'),{recursive:true});

(async()=>{
  const br=await chromium.launch({channel:'chrome',headless:true});
  const errors=[];
  try{
    const p=await br.newPage({viewport:{width:390,height:844},hasTouch:true});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    // Drive the production update loop with a fixed frame interval between taps.
    await p.addInitScript(()=>{window.requestAnimationFrame=()=>1});
    const shot=async name=>{
      await p.evaluate(()=>draw());
      await p.screenshot({path:path.join(root,'reports','slack-'+name+'.png')});
    };
    const tap=async where=>{
      const [x,y]=await p.evaluate(where=>{
        const r=game.getBoundingClientRect();
        const [x,y]={main:[192,H-40],next:[192,H/2+127],back:[192,H/2+174],
          help:[40,H-40],pause:[340,92],mute:[340,H-40]}[where];
        return [r.x+x*r.width/W,r.y+y*r.height/H];
      },where);
      await p.touchscreen.tap(x,y);
    };
    const state=()=>p.evaluate(()=>[page,g.day,g.playing,g.mode,g.result]);
    await p.goto(url);
    await shot('first');
    assert.equal(await p.evaluate(()=>manual),null);
    await tap('main');
    await p.evaluate(()=>update(.5));
    await shot('slack');
    await tap('pause');
    assert.equal((await state())[0],'pause');
    await p.evaluate(()=>update(1));
    await tap('next');
    await tap('help');
    await shot('guide');
    assert.equal((await state())[0],'guide');
    await p.evaluate(()=>update(1));
    await tap('back');
    assert.equal(await p.evaluate(()=>g.score),.5);
    await tap('mute');
    assert(await p.evaluate(()=>muted));
    await p.evaluate(()=>{while(!g.result && g.risk<15)update(1/60)});
    await shot('boss');
    await p.evaluate(()=>{update(5);update(1)});
    assert.equal((await state())[4],'caught');
    await shot('caught');
    const old=await p.evaluate(()=>g.plan);
    await tap('next');
    assert.notDeepEqual(await p.evaluate(()=>g.plan),old);
    await p.keyboard.press('Space');
    await p.keyboard.press('Space');
    await p.evaluate(()=>{update(30);update(1)});
    assert.equal((await state())[4],'short');
    await tap('next');
    let total=0;
    for(let day=0;day<5;day++){
      assert.deepEqual(await state(),['game',day,false,'work',null]);
      await tap('main');
      assert.equal((await state())[3],'slack');
      const untilBreak=()=>p.evaluate(()=>{
        let pending=window.pending||0;
        for(let i=0;i<2000&&!g.result;i++){
          update(1/60);
          const hide=g.bosses.some(b=>b.phase!=='leave');
          pending=((g.mode==='slack')===hide)?pending+1:0;
          if(pending>=18&&!g.result){action(192,H-40);pending=0}
          const seen=g.bosses.filter(b=>b.phase==='watch');
          const desired=g.day===4?seen.length===2:g.day===3?seen.some(b=>b.spot==='desk'):
            g.day===2?seen.some(b=>b.spot==='window'):g.bosses.some(b=>b.phase==='warn'&&b.progress>.45);
          if(desired&&window.lastShot!==g.day){
            window.lastShot=g.day;window.pending=pending;return 'patrol';
          }
        }
        window.pending=0;
        update(1);draw();return g.result;
      });
      assert.equal(await untilBreak(),'patrol');
      await shot('day'+day);
      assert.equal(await untilBreak(),'win');
      const report=await p.evaluate(()=>[g.day,g.score,weekScore,g.risk]);
      total+=report[1];
      assert.equal(report[2],total);
      assert.equal(report[3],0);
      console.log('Shift won',report);
      if(day===4)await shot('week');
      await tap('next');
    }
    assert.deepEqual(await state(),['game',0,false,'work',null]);
    assert.equal(await p.evaluate(()=>weekScore),0);
    await p.goto(url+'#detail');await p.reload();
    assert.equal((await state())[0],'guide');
    await tap('back');
    assert(await p.evaluate(()=>muted&&records.every(v=>v>0)));
    await tap('mute');
    for(const [width,height,label] of [[1320,836,'wide'],[375,660,'small']]){
      await p.setViewportSize({width,height});
      await p.evaluate(()=>fit());
      await shot(label);
    }
    assert.deepEqual(errors,[]);
    assert(await p.evaluate(()=>Object.values(fx).every(a=>a.readyState>=2&&!a.error)));
    console.log('OK: five days, reset, retry, catch, short, pause, guide, mute, records and offline sounds');
  }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
