'use strict';
// Browser edition regression. Opens file:// only, without a host bridge or a server.
// It cannot verify the Douyin host, its lifecycle or its safe area.
const path=require('node:path'), fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'), reports=path.join(root,'reports/metro');
const html=pathToFileURL(path.join(root,'地铁最后一个座位.html')).href;
const source=pathToFileURL(path.join(root,'projects/metro/index.html')).href;
const clues=require('../../projects/metro/clues.js');
fs.mkdirSync(reports,{recursive:true});
async function run(browser,dpr){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:dpr,offline:true});
  const p=await context.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url());});
  const shot=name=>p.screenshot({path:path.join(reports,dpr+'-'+name+'.png')});
  const read=()=>p.locator('#notice').innerText();
  const until=async str=>{await p.locator('#notice').filter({hasText:str}).waitFor({state:'attached',timeout:4500});};
  const tap=async(x,y)=>{await p.waitForTimeout(303);await p.touchscreen.tap(x,y);};
  await p.goto(html);
  await until('攥紧包带');
  await p.waitForTimeout(380);await shot('first');
  await p.mouse.move(75,473);await p.mouse.down();await p.mouse.move(225,490,{steps:7});await p.mouse.up();
  await p.mouse.move(320,420);await p.mouse.down();await p.waitForTimeout(550);await p.mouse.up();
  await tap(19,7);
  await until('攥紧包带');
  await tap(351,49);await tap(351,49);
  await tap(195,468);await p.touchscreen.tap(70,457);
  await until('坐到了');assert.match(await read(),/1颗心/);
  await p.waitForTimeout(500);await shot('seat');
  await tap(320,128);await until('线路图');await shot('map');
  await tap(320,128);await until('车厢');await until('坐到了');
  await tap(248,785);await until('钟楼');
  for(let i=1;i<6;i++){
    const desc=await read();
    assert.match(desc,new RegExp('第'+(i+1)+'站'));
    const row=clues[i].rounds.find(r=>desc.includes(r[0][1]+'，'+r[0][2]));
    assert(row,'missing clue in '+desc);
    const result=desc.match(new RegExp('([123])号 '+row[0][1]+'，'+row[0][2]));
    const col=(Number(result[1])-1+(i===1?1:0))%3;
    await tap([75,195,315][col],i%2?630:328);
    await until(i===1?'没抢到':'坐到了');
    if(i===1)await shot('miss');
    if(i===2){await p.setViewportSize({width:320,height:568});await shot('small-result');await p.setViewportSize({width:390,height:844});}
    await tap(245,783);
    await until(i===5?'再来一趟':'1号');
  }
  assert.match(await read(),/坐了5站/);await shot('ticket');
  await tap(196,710);await until('第1站');assert.match(await read(),/0颗心/);
  assert.doesNotMatch(await read(),/攥紧包带/);
  await p.setViewportSize({width:320,height:568});await shot('small');
  await p.setViewportSize({width:1366,height:768});await shot('desktop');
  await p.setViewportSize({width:390,height:844});
  await p.goto(source+'#detail');await until('线路图');await until('攥紧包带');
  await p.waitForTimeout(500);await shot('detail-cold');
  await tap(320,128);await until('车厢');await until('攥紧包带');
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('H5 offline '+dpr+'x passed: original files + single HTML, input, 6 stops, ticket, replay, map and return.');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const dpr of [1,2])await run(browser,dpr);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
