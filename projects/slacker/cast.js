'use strict';
function monitor(b,t,slacking){
  at(192,b-193,()=>{
    const navy='#20223c';
    cut(33,126,91,9,'#72394670');
    block(63,99,30,28,'#5e627e');rect(68,100,9,24,'#9fa2af');
    block(38,123,81,6,'#686781');rect(40,123,75,2,'#bfc1c8');
    card(0,0,156,108,'#4d526f');
    rect(6,3,144,3,'#9591a5');rect(3,7,3,91,'#b3a6ab');
    block(10,11,136,81,navy,ink,2);
    rect(119,98,12,3,ink);rect(134,98,6,3,mint);
    if(slacking){
      clip(10,11,136,81,()=>{
        rect(10,11,136,81,grad(11,90,'#2476d2','#1cbeca','#baffe4'));
        const up=Math.sin(t*3);
        for(let j=0;j<5;j++){
          let x=160-((t*17+75*j)%197);
          cut(x,28+j%3*13,32,7,'#f0fff799',2);rect(x+6,25+j%3*13,16,4,'#f0fff799');
        }
        for(let j=0;j<3;j++){
          const x=156-((t*37+90*j)%270),y=j%2===0?64:77;
          block(x,y,17,43,'#32b581','#1f5268');block(x-3,y-5,23,8,'#86db71','#1f5268');
          rect(x+3,y+4,3,36,'#8be866');rect(x+1,y-4,3,6,'#e5ff83');
          circle(x+7,y-18,6,'#c26434');circle(x+7,y-19,5,sun);rect(x+6,y-22,2,6,milk);
        }
        rect(10,85,136,7,'#2d947f');rect(10,85,136,2,'#c2ff87');
        fish(50+up*3,51+up*8,1.55);
        for(let i=0;i<3;i++)rect(18+i*5,48+up*7-i,3,3,milk);
        for(let j=0;j<3;j++){
          const x=17+j*12;rect(x,17,8,4,'#ef5573');rect(x+2,21,4,2,'#e84c6f');rect(x+1,16,2,2,milk);
        }
      });
    }else{
      rect(10,11,136,81,'#b7d5e9');rect(10,11,136,12,'#306679');
      for(let i=0;i<3;i++)rect(15+i*7,15,4,4,['#ff7163',sun,mint][i]);
      rect(47,15,48,3,'#74a9af');rect(132,15,8,2,'#b0eacf');
      rect(14,27,74,60,'#edf1e7');rect(14,27,74,8,'#52b294');
      for(let j=0;j<5;j++)rect(14+18*j,35,1,52,'#91b5c5');
      for(let j=0;j<6;j++){
        rect(14,35+j*9,74,1,'#91b5c5');
        for(let i=0;i<4;i++){
          rect(18+18*i,39+j*9,5+(i+j*7)%8,2,(i+j)%5?'#7491af':'#f29469');
        }
      }
      block(16+18*(Math.floor(t*.42)%3),36+9*(Math.floor(t*1.3)%5),14,6,'#a8f1ce','#289b77',1);
      rect(93,27,48,60,'#eff6ee');rect(97,31,25,4,'#82a4c3');
      for(let i=0;i<5;i++){
        let h=[12,21,17,34,28][i];
        rect(97+i*8,78-h,6,h,['#8d83d1','#3bb7b2','#ffba5e','#43b492','#f08167'][i]);
      }
      rect(96,79,41,2,'#90a3bc');
    }
    // blue sticky note on the monitor bezel
    block(9,88,22,20,'#ffd357','#49304b',1);rect(9,88,22,4,'#e89740');
    rect(12,96,14,2,'#ba713d');rect(12,101,9,2,'#ba713d');
  });
}
function worker(b,t,slack,fright){
  // Character's hands and chair are anchored independently of the head.
  const ty=Math.floor(t*6)%2;
  at(107,b,()=>{
    card(-82,-180,116,136,'#3a4465');cut(-74,-174,99,115,'#5c6991',7);
    cut(-76,-169,14,114,'#8890a9',4);rect(-80,-79,82,11,'#333c59');
    card(-54,-131,108,101,'#a2b2d1');
    cut(-42,-125,88,88,'#fff6d8',6);
    rect(-35,-77,7,37,'#d6d7d3');
    for(let s of [-1,1]){
      for(let i=0;i<11;i++){
        rect(8+s*(i+2),-106-i,8,5,'#8191b4');
      }
    }
    block(5,-91,13,12,'#cc4451');block(6,-76,11,38,'#db4350');
    rect(8,-88,8,5,'#ff8b67');rect(9,-73,3,29,'#ff725e');
    // keyboard and mouse
    cut(30,-43,149,22,'#973b4180',5);
    card(32,-56,126,32,'#585473');
    rect(36,-53,118,21,'#c1bed0');rect(40,-33,108,3,'#9894b0');
    for(let i=0;i<13;i++)for(let j=0;j<3;j++){
      const y=-51+j*6;
      rect(39+i*9,y,7,5,'#595879');rect(39+i*9,y,7,3,(!slack&&i===7+ty&&j===1)?mint:'#f7eace');
    }
    rect(75,-36,34,4,'#fff1c9');
    card(168,-56,35,30,'#57668a');card(175,-57,20,26,'#f6d1a1',ink,2);
    rect(184,-55,2,8,ink);
    // head
    const scared=fright&&slack;
    const move=slack?Math.round(Math.sin(t*5)*2)-3:Math.round(Math.sin(t*3));
    at(slack?-6:1,-157+move+(scared?-5:0),()=>{
      card(-55,-45,119,104,'#e78c67',ink,5);
      cut(-47,-41,106,92,'#ffc68d',11);rect(-42,42,83,10,'#ffbc83');
      rect(-40,51,83,3,'#e98761');
      card(-62,3,24,30,'#f99869');rect(-54,12,10,5,'#ae4e50');rect(-50,15,5,8,'#ae4e50');
      // spiky bangs and cowlick
      const hair='#29213d',shine='#514063';
      cut(-59,-54,123,52,ink,10);cut(-55,-49,116,42,hair,8);
      rect(-46,-61,91,12,ink);rect(-40,-56,79,11,hair);
      rect(-26,-67,31,11,ink);rect(-19,-71,17,7,ink);rect(-30,-63,26,6,hair);
      rect(10,-69,15,12,ink);rect(20,-73,16,7,ink);rect(29,-71,10,6,ink);
      rect(-68,-38,18,12,ink);rect(-65,-44,15,7,ink);rect(-64,-22,14,9,ink);
      rect(60,-37,10,15,ink);rect(67,-29,8,7,ink);rect(-54,-18,19,26,ink);rect(-48,5,8,13,ink);
      rect(-41,-44,49,7,shine);rect(-26,-49,30,6,shine);rect(-37,-44,11,4,'#775872');
      rect(-48,-38,16,6,shine);rect(17,-44,16,5,shine);rect(34,-40,13,6,shine);
      for(let [x,w,h] of [[-34,12,16],[-18,12,10],[9,12,12],[31,9,8],[53,8,15]]){
        rect(x,-15,w,h,ink);rect(x+2,-17,w-5,h-6,hair);
      }
      rect(-40,-24,13,7,'#362b48');
      const blink=t%3.3<.12;
      for(let x of [-30,18]){
        rect(x,22,36,9,'#dc866b');
        card(x-4,-2,45,31,scared?'#fffbe2':'#fff3ce',ink,3);
        if(blink||slack&&!scared){
          const y=blink?14:10;
          rect(x+10,y,20,4,ink);
          if(!blink){rect(x+13,y-3,14,4,ink);rect(x+9,y+2,4,5,ink);rect(x+27,y+2,4,5,ink)}
        }else{
          rect(x+1,1,35,scared?1:8,'#f3af7c');
          if(!scared)rect(x,8,38,3,ink);
          rect(x+(scared?16:23),scared?7:10,scared?8:7,scared?12:13,ink);
          rect(x+4,3,7,3,'#fff');
        }
        rect(x+3,32,20,4,'#f88666');rect(x+6,36,11,2,'#ff9973');
      }
      rect(9,6,7,6,ink);rect(-44,7,12,5,ink);
      if(scared){cut(4,33,17,14,'#602941',4);rect(8,41,10,4,red)}
      else if(slack){rect(3,35,20,6,ink);rect(6,39,14,5,'#c74143');rect(9,41,8,3,'#ff8e70');rect(3,33,20,3,milk)}
      else {rect(6,38,17,4,ink);rect(11,43,10,2,'#d78769')}
      if(!slack||scared){
        const v=-21+Math.floor(t*17%12);
        cut(-66,v,12,17,'#225578',4);rect(-62,v-4,4,5,'#82f6ff');
        cut(-64,v+3,8,12,'#48d6f7',2);rect(-63,v+7,3,5,milk);
      }
    });
    if(!slack){
      // typing
      for(let s=0;s<2;s++){
        let yy=-62+(s===ty?0:4);
        const x=s?45:-42;
        card(x,yy-15,s?33:81,32,'#c4cce0');
        rect(x+4,yy-10,s?23:67,12,milk);
        rect(x+(s?17:61),yy-11,4,24,'#99a6c7');
        card(x+(s?23:69),yy-6,32,23,'#f59e71');
        cut(x+(s?26:72),yy-3,24,12,'#ffcb8d',3);
        for(let i=0;i<3;i++)rect(x+(s?34:80)+6*i,yy+7,2,6,'#b66254');
      }
    }else{
      // stolen handheld console
      card(-51,-86,29,45,'#c4cce0');card(48,-86,25,45,'#c4cce0');
      at(8,-70+(ty*2),()=>{
        card(-49,-21,98,48,'#382e52');cut(-45,-17,90,36,'#384367');
        cut(-45,-17,19,39,'#ff6949');cut(26,-17,19,39,'#43cddd');
        rect(-19,-14,38,32,'#272740');fish(1,0,1.4);
        for(const s of [-1,1]){
          card(s*45-12,-6,24,31,'#ffb779');
          rect(s*42-7,-8,14,10,'#ffcc91');rect(s*44-7,15,14,3,'#d87954');
        }
      });
    }
  });
}
function boss(t,watch,color='#3f4863',twin=false){
  // Bald crown, severe eyebrows, pinstripe suit. Origin is the centre of the face.
  card(-42,25,84,65,color);rect(-13,30,26,41,milk);rect(-5,38,10,26,'#c23545');
  for(const s of [-1,1]){
    stroke(s*30,33,s*9,66,'#7081a2',6);rect(s*31-4,0,12,17,ink);rect(s*31-1,3,6,10,'#e58e60');
  }
  card(-34,-31,68,69,'#cd6749',ink,4);cut(-30,-28,60,59,watch?'#ffac75':'#ffca8d',8);
  rect(-23,-33,46,7,ink);rect(-21,-30,42,7,'#ffca8d');rect(-15,-25,12,4,'#fff0b8');
  rect(-19,-21,6,3,'#fff0b8');
  rect(-2,-39,4,8,ink);rect(2,-42,9,5,ink);rect(10,-40,5,5,ink);
  for(const s of [-1,1]){
    const x=s*15;
    rect(s*30-6,-20,12,21,ink);rect(s*32-6,-13,10,10,'#4a3e50');
    cut(x-12,-5,24,15,milk,3);
    rect(x-3+(watch?Math.round(3*Math.sin(t*9)):3),-2,6,10,ink);
    stroke(s*4,-4,s*25,watch?-13:-9,ink,5);
    rect(s*10-7,14,15,7,ink);
    if(twin)block(x-10,-4,20,13,'#554666',ink,2);
    if(twin)stroke(x-6,6,x+2,-3,'#adabce',3);
  }
  if(twin)rect(-5,-3,10,4,ink);
  rect(-6,11,12,6,'#ec925a');rect(-13,24,26,3,'#763730');
  if(watch){rect(14,-24,3,9,'#bd3536');rect(11,-21,9,3,'#bd3536')}
}
function bossSpot(o,h){
  const {b,wall,glass}=roomMetrics(h);
  return o.spot==='door'?[307,wall-78]:o.spot==='window'?[87,glass-44]:[316,b-51];
}
function patrolArt(o,t,h){
  const {wall,glass,b,doorTop}=roomMetrics(h);
  const [x,y]=bossSpot(o,h);
  const active=o.phase==='watch', f=o.phase==='leave'?1-o.progress:active?1:o.progress;
  if(o.spot==='door'){
    clip(267,doorTop+5,95,wall-doorTop-6,()=>{
      const w=Math.ceil(93*f);
      rect(267,doorTop+5,w,wall-doorTop,'#241b3c');
      rect(267+w-4,doorTop+5,5,wall-doorTop,'#e18854');
      clip(267,doorTop+6,w-4,wall-doorTop-6,()=>{
        at(x+39*(1-f),y+Math.sin(t*6)*2,()=>boss(t,active,'#3f4863',o.twin),.94);
      });
    });
  }else if(o.spot==='window'){
    clip(14,175,137,glass-175,()=>{
      at(x,y+92*(1-f),()=>boss(t,active,'#774977',o.twin),.94);
    });
    if(active)for(const dx of [-32,25])card(x+dx-9,glass-9,20,15,'#ffbf84',ink,2);
  }else{
    at(x+115*(1-f),y,()=>{
      ctx.rotate(-.24);boss(t,active,'#33585d',o.twin)
    });
  }
}
function marker(o,t,h){
  const [x,y]=bossSpot(o,h),active=o.phase==='watch';
  if(o.phase==='leave')return;
  at(x+(o.spot==='door'?-50:48),Math.max(170,y-34)+Math.sin(t*12)*2,()=>{
    const col=active?'#ff5252':sun;
    glow(0,0,32,active?'#ff3416a1':'#fff991a3');circle(0,0,17,ink);circle(0,0,14,col);
    if(active)eye(0,0,false);
    else{rect(-3,-10,6,13,ink);rect(-3,6,6,5,ink)}
  });
}
