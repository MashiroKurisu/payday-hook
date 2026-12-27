'use strict';
// One three-coin browser playthrough. The clock is stepped only for reproducible surfacing.
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),reports=path.join(root,'reports');
fs.mkdirSync(reports,{recursive:true});
const file=pathToFileURL(path.join(root,'瞪眼食·一筷子吃穷老板.html')).href;
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  const errors=[];
  try{
    const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1});
    const p=await ctx.newPage();
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    await p.addInitScript(()=>{
      window.requestAnimationFrame=cb=>{window.frameCallback=cb;return 1};
      // Fix the menu on the first pot only, then let the broth and next pot vary.
      const random=Math.random;
      let n=0;Math.random=()=>n++<9?.48:random();
    });
    const shot=name=>p.screenshot({path:path.join(reports,'stew-'+name+'.png')});
    const advance=async seconds=>p.evaluate(seconds=>{
      window.time=window.time||500;
      for(let i=0;i<=Math.ceil(seconds*20);i++)window.frameCallback(window.time+=50);
    },seconds);
    await p.goto(file);await p.waitForFunction(()=>typeof window.frameCallback==='function',null,{polling:50,timeout:7000});
    const tap=async where=>{
      const [x,y]=await p.evaluate(where=>{
        const p=layout(),r=canvas.getBoundingClientRect();
        let [x,y]=({guide:[687,p.hud],exit:[375,H/2+352],next:[375,H/2+312]})[where]||[];
        if(!x){
          const item=round.items.find(m=>!m.gone&&m.type===where);
          elapsed=(Math.PI*2.5-item.phase)/item.rate;
          const pos=atSeat(item,elapsed,p);x=pos.x;y=pos.cy;
          paint();
        }
        return [r.left+x*r.width/W,r.top+y*r.height/H];
      },where);
      await p.touchscreen.tap(x,y);
    };
    await advance(.4);await shot('open');
    await tap('noodle');await advance(.63);await shot('lift');await advance(.85);
    assert.equal(await p.evaluate(()=>round.coins),2);
    await tap('guide');await advance(.1);await shot('guide');
    assert.equal(await p.evaluate(()=>scene),'guide');
    await tap('exit');await advance(.1);
    assert.equal(await p.evaluate(()=>round.coins),2);
    await tap('hock');await advance(1.5);await tap('gut');await advance(1.5);
    assert.equal(await p.evaluate(()=>scene==='result'&&Stew.verdict(round).win),true);
    await shot('bill');
    await tap('next');await advance(.1);
    assert.equal(await p.evaluate(()=>round.level===1&&round.coins===3),true);
    await p.setViewportSize({width:1240,height:866});await p.evaluate(()=>setup());await shot('wide');
    await p.setViewportSize({width:375,height:655});await p.evaluate(()=>setup());await shot('small');
    assert.deepEqual(errors,[]);
    console.log('Browser round passed. One play, lift, return, bill, next stall.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
