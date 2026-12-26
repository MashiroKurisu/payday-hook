'use strict';
const ink='#21162f', light='#fff3d3', gold='#ffcf42', orange='#ea7429';
let c;
function box(x,y,w,h,col){
  c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function outline(x,y,w,h,col,b=ink,t=2){
  box(x-t,y-t,w+t*2,h+t*2,b);box(x,y,w,h,col);
}
function cut(x,y,w,h,col,k=3){
  box(x+k,y,w-2*k,h,col);box(x,y+k,w,h-2*k,col);
}
function pixelLine(x,y,u,v,col,size=1){
  const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
  for(let i=0;i<=n;i++)box(x+(u-x)*i/n-size/2,y+(v-y)*i/n-size/2,size,size,col);
}
function disc(x,y,r,col){
  for(let i=-r;i<=r;i++){
    const a=Math.round(Math.sqrt(r*r-i*i));box(x-a,y+i,a*2+1,1,col);
  }
}
function shine(x,y,k,col=light){
  box(x-k,y,2*k+1,1,col);box(x,y-k,1,2*k+1,col);box(x-1,y-1,3,3,col)
}
function randomizer(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
function gradient(y,end,colors){
  const g=c.createLinearGradient(0,y,0,end);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
const skies=[
  ['#6556a1','#ed8192','#ffbf74','#ffe69a'],
  ['#32468e','#9766b5','#e98bbd','#ffb777'],
  ['#175774','#39abbd','#ffcfae','#fff2b9'],
  ['#171739','#314681','#99639c','#f49877'],
  ['#603770','#f47e64','#ffd369','#fff3c1']
];
function skyline(w,y,height,dark,level=0){
  const rand=randomizer(836);
  box(0,y,w,height,gradient(y,y+height,dark?['#1b1839','#4b376b','#a65d81','#f58d74']:skies[level]));
  for(let i=0;i<w/3;i++){
    const x=rand()*w,v=y+rand()*height*.68;
    if(i%17===0)shine(x,v,2,'#fff2c48c');else box(x,v,1,1,'#ffe6c49a');
  }
  for(let i=0;i<w/24;i++){
    const x=rand()*w,v=y+height*(.32+rand()*.42),p=rand()*48+12;
    box(x,v,p,3,'#ffcea944');box(x+p*.25,v-4,p*.56,5,'#ffcea933');box(x+9,v+5,p*.63,1,'#fff0be66');
  }
  if(!dark)disc(288,y+height*.59,24,'#ffef9f');
  for(let j=0;j<3;j++){
    for(let x=-5;x<w;){
      const width=Math.floor((16+28*rand())*(dark?1.6:1));
      const top=Math.floor(y+height*(.49+j*.135+rand()*.22));
      const col=(dark?['#683e68','#412f59','#251f46']:['#c37488','#865683','#504374'])[j];
      box(x,top,width,y+height-top,col);box(x+5,top-5,width/2,6,col);
      if(rand()<.46){box(x+8,top-18,2,15,col);box(x+8,top-19,2,2,'#ffaf80')}
      for(let dx=4;dx<width-4;dx+=7)for(let v=top+5;v<y+height;v+=9){
        if(rand()<.48)box(x+dx,v,4,5,rand()>.45?'#ffc88099':'#f1a28855');
      }
      x+=width+2;
    }
  }
}
function city(w,h){
  skyline(w,0,h*.76,true);
  const r=randomizer(34);
  for(let x=0;x<w;){
    let y=h*(.59+r()*.22),width=50+r()*65;
    box(x,y,width,h-y,'#191832');box(x+8,y-7,30,8,'#191832');
    for(let i=x+7;i<x+width-8;i+=11)for(let b=y+9;b<h;b+=14)
      box(i,b,6,7,r()>.8?'#eb996a80':'#342e52');
    x+=width-2;
  }
  box(0,0,w,h,gradient(0,h,['#1a123023','#21153666','#100f25bf']));
}
function plant(x,y){
  box(x-1,y-29,3,28,'#17303a');
  for(let i=0;i<6;i++){
    const s=i%2?-1:1,v=y-12-i*4;
    for(let j=0;j<7;j++){
      box(x+s*(j*2)-2,v-j,5,Math.min(7,10-j),ink);
      box(x+s*(j*2)-1,v-j+1,3,Math.min(4,8-j),i%3?'#3aaf85':'#80d978');
    }
  }
  outline(x-8,y-10,16,10,'#a54847');outline(x-10,y-13,20,4,'#f7864c');box(x-5,y-7,4,6,'#f47547');
}
function office(level){
  skyline(360,0,225,false,level);
  for(const x of [0,78,265,351]){
    box(x,0,9,216,'#412d52');box(x+1,0,2,216,'#916086');box(x+8,0,1,216,'#ffcb86');
  }
  box(0,180,360,6,'#583550');box(0,180,360,1,'#ffda94');
  box(0,209,360,14,'#563457');box(0,210,360,3,'#bc7071');
  plant(26,219);
  // Desktop workstation, cables and sticky notes
  outline(79,195,10,23,'#40344c');
  outline(65,213,40,4,'#68546c');
  cut(48,155,76,49,ink);cut(51,158,70,43,'#594a6e');cut(54,161,64,34,'#292944');
  box(53,159,64,1,'#a38a9f');
  for(let j=0;j<6;j++){
    box(59,166+j*4,4,2,'#9e85cf');
    box(66+j%2*6,166+j*4,12+(j*17)%24,2,['#79e3c2','#ffb473','#f77b86'][j%3]);
  }
  box(91,198,4,1,'#7ffbd8');outline(105,185,13,14,'#ffdf65','#593653',1);
  box(107,189,9,1,'#b96c38');box(107,192,6,1,'#b96c38');
  for(let i=0;i<4;i++){
    const x=268+i%2*5,y=211-i*8;
    outline(x,y,44-i*2,6,['#9b618e','#3688a3','#e76a57','#d8a04a'][i]);
    box(x+6,y+1,32-i*2,4,'#fff0cb');box(x+2,y,2,6,ink);
  }
  plant(339,219);
  // office desk and metal crossbeam
  box(0,219,360,28,ink);box(0,221,360,5,'#f3a45e');box(0,221,360,2,'#ffdf84');
  box(0,227,360,7,'#ad5143');box(0,234,360,9,'#553344');
  for(let x=2;x<360;x+=18){
    box(x,229,10,1,'#7d3e40');box(x+5,232,6,1,'#da7450');
    for(let i=0;i<6;i++)box(x+5-i,236+i,8,1,'#ef9f3f');
  }
  for(const x of [3,71,143,203,279,343]){
    outline(x,233,12,10,'#70627b');box(x+2,234,8,2,'#ac96a5');box(x+4,237,4,4,ink);
  }
  // mug
  outline(234,204,10,10,'#88404d');outline(221,201,16,16,'#ff774b');
  box(222,202,14,2,'#fbd48b');box(223,205,3,9,'#ffab66');box(229,208,5,4,light);
}
function mine(h){
  const r=randomizer(458);
  box(0,242,360,h-242,gradient(242,h,['#452e49','#392645','#271d39','#18182e']));
  for(let i=0;i<300;i++){
    const x=r()*360,y=247+r()*(h-246);
    cut(x,y,r()*23+6,r()*9+4,r()>.5?'#20193242':'#9d59861c',2);
    box(x-3,y+9,2,2,'#c2819b35');
  }
  for(let i=0;i<27;i++){
    const x=r()*360,y=252+r()*(h-258);
    for(let n=0;n<3;n++)box(x+r()*10,y+r()*7,2,2,'#160e2c70');
  }
  for(let s=0;s<2;s++){
    c.save();if(s){c.translate(360,0);c.scale(-1,1)}
    for(let v=250;v<h;v+=21){
      const w=8+Math.floor(r()*13);
      cut(-6,v,w+9,27,'#1b152d');cut(-6,v+2,w+6,21,'#523457');box(0,v+4,w-4,3,'#714366');
      box(w-6,v+11,4,5,'#3a294b');
    }
    for(let x=0;x<174;x+=18){
      const d=r()*13;
      cut(x,239,22,17+d,'#23192e');cut(x+2,239,18,13+d,'#754052');box(x+4,248,7,3,'#975363');
    }
    for(let v=326+s*84;v<h-50;v+=183){
      for(let j=0;j<3;j++){
        c.save();c.translate(7,v);c.rotate(.25+j*.65);
        const len=13+(j===1?8:0);
        outline(-3,-len,7,len,'#6544b0');box(-2,-len,3,len-5,'#be83fa');box(-1,-len-2,3,3,'#fee3ff');c.restore()
      }
    }
    c.restore()
  }
}
function worker(t,mode,smile){
  c.save();c.translate(180,219);
  cut(-30,-57,60,55,ink);cut(-27,-55,54,53,'#63456b');
  const pull=mode==='back', bob=smile?-3:pull?Math.round(2*Math.sin(t*21)):Math.round(Math.sin(t*3));
  cut(-20,-25,40,25,ink);cut(-17,-23,34,23,'#dae8f2');
  box(-13,-21,24,16,light);box(-4,-20,8,5,'#b53140');box(-3,-14,6,13,'#ed5050');
  for(let i of [-1,1]){
    cut(i*20-7,-15,14,16,ink);box(i*20-5,-13,10,11,'#bdd1e3');
    outline(i*14-6,-8,12,7,'#ffb17a');box(i*14-3,-7,8,3,'#ffe2a5');
  }
  c.translate(0,bob);
  for(let i of [-1,1]){cut(i*24-6,-44,12,15,ink);cut(i*24-4,-42,8,11,'#ec9a6f',2)}
  cut(-26,-67,52,48,ink,7);cut(-23,-64,46,42,'#e9906b',6);cut(-22,-61,44,36,'#ffcc91',5);
  // tousled hair
  cut(-28,-71,56,23,ink,5);box(-21,-75,40,9,ink);box(-11,-79,17,6,ink);
  box(4,-82,9,5,ink);box(10,-79,6,7,ink);box(-32,-64,11,6,ink);
  box(-26,-51,6,11,ink);box(21,-54,6,13,ink);box(-16,-51,10,7,ink);box(-9,-54,8,6,ink);box(7,-52,8,5,ink);
  box(-19,-68,32,4,'#493451');box(-22,-64,11,4,'#493451');box(16,-65,6,4,'#493451');box(-17,-68,7,2,'#745166');
  for(const x of [-19,3]){
    box(x,-34,15,4,'#d58669');
    outline(x,-44,15,10,'#fff3cd');box(x+1,-44,13,3,'#efad7e');
    if(smile||pull||t%4<.13){box(x+4,-40,7,2,ink);box(x+6,-42,3,2,ink)}
    else box(x+6,-41,4,6,ink);
    box(x+1,-31,6,2,'#fb845e');
  }
  box(-4,-42,7,2,ink);
  if(smile){box(-5,-31,10,5,ink);box(-3,-28,6,2,'#fa695b')}
  else if(pull)outline(-5,-31,10,4,light,ink,1);
  else box(-4,-29,8,2,ink);
  c.restore();
  const dy=169+Math.round((t*9)%16);
  cut(206,dy,7,9,'#295676',2);box(208,dy-2,3,9,'#63ecfa');box(208,dy+3,2,3,light);
}
function panel(x,y,w,h,fill='#302944',edge='#796387',shadow='#161326'){
  cut(x,y,w,h,shadow,5);cut(x+2,y+2,w-4,h-4,edge,4);
  cut(x+3,y+4,w-6,h-7,fill,3);
}
function coin(x,y,r=10){
  disc(x,y,r+2,ink);disc(x,y,r,'#e77c18');disc(x,y-1,r-1,gold);
  disc(x,y-1,r-3,'#e98925');disc(x+1,y,r-4,'#ffbd24');
  box(x-1,y-r/2,3,r,'#fff6a0');box(x-r+3,y-r+2,r/2,2,'#ffffbf');
}
function drawItem(k){
  switch(k){
  case 'envelope':
    outline(-18,-12,36,24,'#ea852d');box(-17,-11,34,20,'#ffcb52');
    for(let i=0;i<=14;i++)box(-17+i,-11+i*.8,34-2*i,3,'#ffed98');
    for(let s of [-1,1]){
      pixelLine(0,2,s*17,10,'#cd6a24',2);pixelLine(0,2,s*17,-10,'#ab4720',2)
    }
    disc(0,2,6,'#a83330');disc(0,1,5,'#ff5941');box(-2,-2,4,2,'#ffb468');break;
  case 'cash':
    for(let i=2;i>=0;i--){
      const x=-21+i*2,y=-14+i*5;
      outline(x,y,39,20,'#29836d');box(x+1,y+1,37,16,'#7ee19a');box(x+2,y+2,35,13,'#289869');
      for(const a of [x+6,x+32])disc(a,y+8,2,'#91ed9d');
      disc(x+19,y+8,6,'#99f69f');box(x+1,y+17,37,2,'#a1ed9d');
      box(x+14,y,10,20,orange);box(x+15,y,8,17,'#ffe381');box(x+16,y,2,17,'#fffbc4');
    }break;
  case 'bonus':
    cut(-23,-26,46,54,ink);cut(-20,-23,40,48,'#b72739');box(-19,-22,35,44,'#f34239');
    box(-18,-21,3,40,'#ff8352');box(15,-19,2,38,'#da3034');
    for(let i=0;i<7;i++)box(-19+i*2,-17+i,37-i*4,3,'#ffaf27');
    disc(0,0,13,'#942235');disc(0,-1,12,'#ffb91c');disc(0,-2,9,'#ffde52');
    pixelLine(-5,-7,0,-2,'#af3e1e',2);pixelLine(5,-7,0,-2,'#af3e1e',2);box(-1,-3,2,9,'#af3e1e');
    box(-5,-2,10,2,'#af3e1e');box(-5,2,10,2,'#af3e1e');
    box(-12,16,24,2,'#ffbd52');box(-7,20,14,1,'#ffbd52');break;
  case 'pie':
    disc(0,1,22,ink);disc(0,1,20,'#a54a27');disc(0,-2,19,'#f59830');disc(0,-3,16,'#ffce62');
    for(let i=0;i<14;i++){
      const x=Math.round(Math.sin(i*2.4)*(4+i*.83)),y=Math.round(Math.cos(i*2.4)*(4+i*.83))-3;
      box(x-2,y-1,4,3,i%4?'#df792b':'#fff3a9');
    }break;
  case 'coffee':
    outline(-10,-13,20,25,'#773932');outline(-8,10,16,5,'#af5740');
    box(-9,-10,4,21,'#d47746');box(-8,12,16,3,'#fbb773');
    outline(-10,-6,20,13,'#54cdb8');disc(0,0,5,'#fff0bd');box(-1,-3,3,6,'#2e8976');
    outline(-13,-15,26,5,'#c1d9ea');outline(-10,-18,20,4,light);
    box(4,-25,4,8,ink);box(6,-25,2,7,'#e95861');break;
  case 'file':
    for(let i=2;i>=0;i--){
      outline(-14+i*3,-17+i*2,25,29,'#b5b4ce');box(-14+i*3,-17+i*2,22,27,'#fbede5');
    }
    box(-11,-12,15,2,'#777692');box(-11,-7,11,2,'#777692');box(-11,-2,15,2,'#777692');
    disc(9,10,11,ink);disc(9,10,9,'#fc4d54');box(8,4,3,7,light);box(8,13,3,3,light);break;
  case 'clock':
    for(let s of [-1,1]){disc(s*11,-11,7,ink);disc(s*11,-11,5,'#ff5770');box(s*10-2,12,5,6,ink)}
    disc(0,0,17,ink);disc(0,0,15,'#47cbea');disc(0,0,12,'#3668a9');disc(0,0,10,light);
    box(-1,-8,3,10,ink);box(0,-1,7,3,ink);disc(0,0,2,'#f45241');break;
  }
}
function hook(g){
  const [x,y]=tip(g);
  if(g.mode==='aim'){
    const dx=Math.sin(g.angle),dy=Math.cos(g.angle);
    for(let d=18;d<=88;d+=10){
      const xx=x+dx*d, yy=y+dy*d;
      if(g.items.some(o=>Math.hypot(o.x-xx,o.y-yy)<o.r+6))break;
      box(xx-1,yy-1,3,3,'rgba(255,221,129,'+(1-d/110)+')');
    }
  }
  pixelLine(180,pivot,x,y,ink,5);pixelLine(180,pivot,x,y,'#92a1b8',2);
  c.save();c.translate(x,y);c.rotate(-g.angle);
  for(let s of [-1,1]){
    const d=g.caught?6:11;
    for(const [size,color] of [[8,ink],[4,'#e88823'],[2,'#ffe490']]){
      pixelLine(0,-13,s*12,-6,color,size);pixelLine(s*12,-6,s*(d+3),4,color,size);
      pixelLine(s*(d+3),4,s*(d-2),9,color,size);
    }
  }
  outline(-6,-20,12,10,'#f6b52e');box(-5,-19,10,3,'#fff698');box(-4,-14,8,2,'#a85320');
  c.restore();disc(180,pivot,11,ink);disc(180,pivot,8,'#777592');disc(180,pivot,5,'#353449');box(178,pivot-2,4,4,gold);
}
