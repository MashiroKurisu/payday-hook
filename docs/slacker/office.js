'use strict';
// The city and the office only redraw at resize or on day change.
function buildings(w,h,random,depth){
  const colors=['#a16589','#644a83','#403768','#26294f','#171d3b'];
  const base=colors[depth],dark=depth>2, ww=w>500?1:.58;
  for(let x=-12;x<w;){
    const v=Math.floor((27+random()*52+depth*5)*ww);
    const y=Math.floor((.36+.112*depth+random()*.21)*h);
    rect(x,y,v,h-y,base);
    rect(x+v-6,y,6,h-y,'#27204442');
    if(random()<.6){
      rect(x+4,y-6,v*.58,7,base);rect(x+8,y-19,2,14,base);
      rect(x+8,y-20,2,2,'#ff9a83');
    }
    if(depth<3)rect(x,y,v-2,1,'#f58988');
    const type=random();
    let dx=ww<1?5:9,dy=ww<1?7:11;
    for(let j=y+6;j<h;j+=dy){
      if(type>.78){
        rect(x+4,j,v-12,3,random()>.24?'#31244460':'#fba67d69');
      }else for(let i=x+4;i<x+v-7;i+=dx){
        const p=random();
        rect(i,j,dx*.54,dy*.46,p>.75?(dark?'#ffd0908c':'#ffcf97b3'):p>.55?'#fd867740':'#13193c33');
      }
    }
    x+=v+Math.floor(random()*5);
  }
}
function skyField(w,h,day,seed=44){
  const r=rng(seed);
  const colors=[
    ['#222762','#7859a1','#ec8091','#ffa275'],
    ['#1c3266','#4579aa','#ad95b3','#ffba87'],
    ['#41346d','#ac548e','#ff9664','#ffdf8a'],
    ['#202657','#434592','#bc82bd','#fbb392'],
    ['#26254c','#693f90','#ff668e','#ffb37e']
  ][day];
  rect(0,0,w,h,grad(0,h*.72,...colors));
  for(let i=0;i<w*.45;i++){
    let x=r()*w,y=r()*h*.42;
    if(i%18===0)star(x,y,2+r()*2,'#ffeac298');else rect(x,y,1,1,'#ffeddec9');
  }
  for(let i=0;i<w/26;i++){
    let x=r()*w,y=(r()*.36+.08)*h,dx=r()*47+25;
    const col=r()>.5?'#ffddbd30':'#ffb1a63b';
    rect(x,y,dx,4,col);rect(x+12,y-4,dx*.6,4,col);rect(x+16,y-6,dx*.24,2,col);rect(x-7,y+7,dx*.8,1,col);
  }
}
function cityscape(w,h,day){
  const r=rng(53123);
  skyField(w,h,day);
  const x=w*.796,y=h*.22;
  glow(x,y,67,'#fff3b84d');circle(x,y,19,'#fff2bb');
  rect(x-31,y+9,42,2,'#edacc0');rect(x+7,y+13,31,2,'#edacc0');
  for(let i=0;i<5;i++)buildings(w,h,r,i);
  // Radio towers, lines, a rooftop rail and a cat surveying the city.
  const pole=Math.round(w*.085);
  rect(pole,h*.32,6,h,'#20203e');
  for(let line=0;line<3;line++){
    const v=h*.36+line*13;
    rect(pole-14,v,35,3,'#20203e');
    for(let j=0;j<w*.4;j++){
      const f=(j-pole)/(.35*w);
      const off=(line===1?78:56)*f*(1-f);
      rect(j,v+off,1,2,'#292243');
    }
  }
  rect(0,h*.92,w,h*.08,'#10142e');
  rect(0,h*.832,w,4,'#141932');rect(0,h*.832,w,1,'#6c4c71');
  for(let i=0;i<w;i+=59)rect(i,h*.832,4,h*.11,'#13172e');
  at(w*.18,h*.832,()=>{
    let k='#10142c';
    cut(-10,-17,20,18,k,4);cut(-9,-30,18,17,k,3);rect(-9,-34,4,6,k);rect(5,-34,4,6,k);
    rect(-5,-24,2,2,sun);rect(3,-24,2,2,sun);
    for(let i=0;i<19;i++)rect(6+i,-3+i*.7+3*Math.sin(i*.26),4,4,k);
  });
  rect(0,0,w,h,grad(0,h,'#11133236','#23143830','#0f103269'));
}
function palm(x,y,k=1){
  at(x,y,()=>{
    for(const s of [-1,1]){
      for(let a=0;a<4;a++){
        const t=-25-8*a+(s>0?4:0),len=18-a*2;
        stroke(0,-15,s*len,t-9,'#254059',2);
        for(let j=0;j<len;j+=2){
          const h=3+6*Math.sin(Math.PI*j/len);
          const yy=t-j*(.35+a*.25);
          rect(s*j-2,yy-2,6,h+4,'#173244');
          rect(s*j-1,yy,4,h,['#268765','#32a675','#52ca80','#70d870'][a]);
          rect(s*j-1,yy,3,2,'#99ef8d');
        }
      }
    }
    block(-12,-19,24,18,'#a04747');block(-15,-23,30,6,'#ffa462');
    rect(-9,-15,14,13,'#ed764f');rect(-7,-15,4,11,'#ff9757');rect(-13,-22,19,2,'#ffdd91');
  },k);
}
function books(x,y,n){
  const colors=['#47c6b5','#be5673','#ffb54d','#546fa5'];
  for(let i=0;i<n;i++){
    const dx=x+i%2*3-i%3*2,v=y-8*(i+1);
    block(dx,v,34,6,colors[i%4],ink,1);rect(dx+4,v+1,27,4,'#ffedcd');rect(dx+6,v+3,25,1,'#c99889');
  }
}
function dial(x,y,t){
  circle(x,y,23,'#865866');circle(x,y-3,23,'#43344f');
  circle(x,y-3,20,'#f8c686');circle(x,y-4,18,'#fff2c5');
  for(let a=0;a<12;a++){
    let f=a*Math.PI/6;rect(x+Math.cos(f)*15-1,y-5+Math.sin(f)*15,2,2,'#5f3d58')
  }
  stroke(x,y-4,x-1,y-15,ink,3);stroke(x,y-4,x+6,y+4,ink,3);
  stroke(x,y-4,x+Math.sin(t*.5)*14,y-4-Math.cos(t*.5)*14,'#ed584a',1);
  circle(x,y-4,2,'#c1463d');
}
function roomMetrics(h){
  const b=h-133,wall=b-246;
  return {b,wall,doorTop:Math.max(162,wall-204),glass:wall-42};
}
function officeRoom(h,day){
  const {b,wall,doorTop,glass}=roomMetrics(h),r=rng(358);
  // wall and sunlit wooden flooring
  rect(0,129,384,b-128,grad(128,wall,'#bf7d66','#f8c784','#eda16a'));
  for(let x=-13;x<384;x+=35)rect(x,140,2,wall-140,'#ad584322');
  for(let j=0;j<160;j++)rect(r()*384,144+r()*(wall-144),r()*4+1,2,'#e281632a');
  rect(0,wall-33,384,40,'#a0615c');rect(0,wall-31,384,4,'#eb9865');
  rect(0,wall-7,384,7,'#74445a');
  rect(0,wall,384,100,'#a75850');
  for(let i=0;i<6;i++){
    rect(0,wall+2+i*15,384,2,'#7d4152');
    rect(0,wall+4+i*15,384,1,'#d07954');
  }
  for(let j=-4;j<=4;j++)stroke(190+j*47,wall,190+j*67,wall+80,'#803f52');
  // tall left-hand window, skyline, blind cord and golden sunset
  const wy=152,wh=glass-wy;
  block(7,wy-5,151,wh+9,'#934856','#542e45',3);
  rect(11,wy,143,wh,'#4a4159');
  clip(14,wy,137,wh,()=>{
    at(14,wy,()=>{
      skyField(137,wh,day,39);glow(92,wh*.36,42,'#ffe391b0');
      circle(92,wh*.36,15,'#ffeb9c');
      for(let i=0;i<3;i++)buildings(137,wh,r,i);
      poly([0,wh*.8,57,0,75,0,14,wh],'#ffefce32');poly([18,wh,81,0,88,0,25,wh],'#fff9ee26');
    })
  });
  for(const x of [49,113]){rect(x,wy,5,wh,'#664055');rect(x,wy,1,wh,'#f2986c')}
  for(let i=0;i<3;i++){
    rect(6,wy+9*i,154,7,'#6e4253');rect(6,wy+9*i,154,4,'#b76152');rect(6,wy+9*i,154,1,'#ee9d62');
  }
  rect(144,163,1,44,'#ffe19e');block(142,204,5,8,'#ffe19e','#56344e',1);
  block(3,glass,161,8,'#e4995d','#693345');
  rect(4,glass,159,2,'#ffe69b');
  // wall lamp trim
  rect(0,126,384,14,'#5c384e');rect(0,138,384,3,'#ad5e55');
  rect(0,131,384,4,'#935258');
  for(const x of [32,247]){
    block(x,135,98,6,'#ffe696','#6a364c');rect(x+5,136,87,3,'#ffffcf');
  }
  const dx=261;
  block(dx-4,doorTop-5,116,wall-doorTop+9,'#9a504c','#542f47',3);
  rect(dx,doorTop,108,wall-doorTop,'#773648');
  rect(dx-3,doorTop-4,114,3,'#f1a367');
  rect(dx+5,doorTop+4,98,wall-doorTop-4,'#4b2e45');
  rect(dx+8,doorTop+7,92,wall-doorTop-9,'#ad5d43');
  block(dx+17,doorTop+14,73,26,'#68404c','#52283a',2);
  rect(dx+18,doorTop+15,70,1,'#bd7460');
  text('经理室',dx+53,doorTop+28,14,'#ffedac');
  const doorH=wall-doorTop;
  const paneHeight=Math.min(doorH*.32,doorH-92);
  block(dx+16,doorTop+49,76,paneHeight,'#786683','#6c3740',3);
  rect(dx+18,doorTop+51,72,paneHeight*.62,'#9a8495');
  for(let x=dx+21;x<dx+90;x+=8)rect(x,doorTop+51,2,paneHeight-4,'#d7ac9e68');
  if(doorH>153){
    block(dx+15,wall-47,76,35,'#af5d42','#8e413c',3);rect(dx+15,wall-12,76,2,'#de8350');
  }
  const handleY=Math.max(wall-61,doorTop+paneHeight+59);
  block(dx+13,handleY,7,14,'#b66633','#532f36');
  block(dx+12,handleY,18,5,'#ffbb53','#592f3d');rect(dx+13,handleY,15,2,'#fff399');
  if(doorTop>=204){
    // Old split AC above the manager's door.
    at(312,160,()=>{
      card(-55,0,112,34,'#e7cfac','#6b4350',2);
      rect(-52,3,106,14,'#ffecc8');rect(-52,17,106,2,'#ceaa95');
      rect(23,6,24,8,'#574057');rect(40,8,4,4,mint);
      rect(-43,23,87,8,'#654755');rect(-44,26,89,2,'#9d7370');
      for(let i=-34;i<43;i+=15)rect(i,23,2,8,'#c6927b');
    });
  }
  // water cooler, poster, shadow
  if(wall>339){
    block(175,212,61,Math.min(64,wall-290),'#ffe3a0','#8e4d4c');
    rect(177,214,57,5,'#d84945');text('奋斗',205,234,19,'#c23535');
    if(wall>356){
      rect(181,250,49,2,'#d4824f');rect(186,255,39,2,'#d4824f');
      rect(187,262,12,6,'#db7958');rect(201,258,12,10,'#c45c44');rect(215,254,12,14,'#cf4d38');
    }
  }
  at(221,wall-1,()=>{
    cut(-22,-3,51,7,'#72364766');
    card(-16,-87,33,35,'#3294b2','#523850',3);
    cut(-12,-84,23,15,'#85dbe2',3);rect(-10,-80,4,17,'#d2ffff');
    rect(-11,-60,21,5,'#25577a');block(-18,-53,37,54,'#c3c0b5','#50354a');rect(-16,-51,24,50,'#ffe9b4');
    block(-12,-46,25,24,'#755261','#8c615f');
    rect(-9,-45,6,7,red);rect(3,-45,6,7,'#70dadf');
    rect(-10,-11,20,2,'#99706a');rect(-10,-7,20,2,'#99706a');
  },wall<329?.76:1);
  // distant coworker stations silhouette
  block(-10,wall-28,149,56,'#7d545d','#462e47');
  rect(0,wall-26,129,13,'#bf7354');rect(0,wall-26,133,3,'#f4a757');
  for(const x of [6,70]){
    rect(x,wall-10,58,27,'#995a50');rect(x+20,wall-7,16,4,'#603752');
  }
  books(87,wall-30,2);palm(33,wall-30,.92);
  rect(0,wall+26,384,14,'#633748');
  rect(0,wall+28,384,5,'#ec9151');rect(0,wall+28,384,2,'#ffce79');
  rect(0,wall+38,384,56,'#555379');
  for(let x=0;x<384;x+=4)rect(x,wall+39,1,56,'#77749340');
  rect(0,wall+40,384,2,'#79718f');
  for(const [x,col] of [[7,'#ffc349'],[34,'#e67c8a'],[337,'#ffda6d']]){
    block(x,wall+46,22,22,col,'#393356',1);rect(x,wall+46,22,4,'#ab5a4c73');
    rect(x+3,wall+54,15,2,'#95565c');rect(x+3,wall+59,11,2,'#95565c');
  }
}
function worktop(b){
  rect(0,b-88,384,92,'#532942');
  rect(0,b-85,384,76,grad(b-86,b-7,'#ce7658','#ffaf69','#ec8550'));
  for(let j=0;j<4;j++){
    rect(0,b-77+j*20,384,1,'#93404764');rect(0,b-76+j*20,384,1,'#ffd383ab');
  }
  for(let j=0;j<40;j++)rect(j*13%379,b-13-j*43%70,j%5*10+10,1,'#8f37403a');
  rect(0,b-12,384,3,'#ffca79');rect(0,b-8,384,5,'#985053');
  rect(0,b-3,384,3,'#48283d');
}
function stationery(b,t){
  at(335,b-16,()=>{
    cut(-29,-6,57,9,'#83384777');
    block(7,-30,16,17,'#f2ac73');block(11,-26,8,8,'#ee9257');
    card(-19,-38,35,36,'#c66e4e');rect(-16,-35,23,28,'#fdf0b9');rect(-15,-32,28,3,'#7d463a');
    rect(-14,-31,3,20,'#fff8df');rect(-7,-23,14,12,'#ff6d4f');rect(-4,-12,8,4,'#ff6d4f');
    rect(-2,-23,4,2,milk);
    for(let j=0;j<3;j++){
      const u=(t*9+j*7)%21;
      rect(-11+7*j+Math.sin(u*.45)*1.6,-41-u,3,5,'#ffebcfaa');
    }
  });
  books(6,b-16,5);palm(364,b-84,.98);
}
