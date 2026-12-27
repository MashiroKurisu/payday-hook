'use strict';
const atlas={pork:[38,36,372,380,144],hock:[424,40,395,372,166],ball:[841,44,380,365,131],
  gut:[37,430,350,381,142],tofu:[430,438,372,371,122],ginger:[839,434,399,371,118],
  cabbage:[34,830,381,394,142],noodle:[422,838,390,389,130],bone:[837,832,388,392,142]};
const art={};
const seats=[[-.345,-.565],[.345,-.565],[-.661,0],[0,0],[.661,0],[-.345,.563],[.345,.563]];
function layout(){
  const extra=H-1320, sign=227+extra*.10, desk=550+extra*.445;
  const top=desk-15, bottom=H-181-extra*.09, height=bottom-top;
  const panW=762+extra*.05;
  return {desk,sign,top,bottom,height,panW,mid:top+height*.462,rx:panW*.411,ry:height*.379,
    hud:(bottom+H)*.5};
}
function food(type,x,y,size,angle=0){
  const [u,v,w,h]=atlas[type];
  layer(x,y,()=>c.drawImage(art.food,u,v,w,h,-size/2,-size*h/w/2,size,size*h/w),angle);
}
function bossFace(frame,x,y,size){
  const row=Math.floor(frame/2),col=frame%2;
  c.drawImage(art.boss,627*col+1,row*627+4,625,619,x-size/2,y-size,size,size);
}
function atSeat(item,t,p){
  const h=Stew.height(item,t),[u,v]=seats[item.id],s=t*item.rate;
  const x=CX+p.rx*u+Math.sin(s*.8+item.id*3)*12;
  const y=p.mid+p.ry*v+7*Math.cos(s+item.id)+11;
  const size=atlas[item.type][4]*(.90+.105*h)*Math.min(1.14,p.ry/237);
  const rise=(h-.39)*size*.46;
  return {item,x,y,cy:y-rise,h,size,angle:.12*Math.sin(s+item.id*3)};
}
function validSeat(round,x,y,t,p){
  // The nearest centre wins at the edges. Each target includes an 88 by 88 square.
  let id=-1,closest=Infinity;
  for(const item of round.items){
    if(item.gone)continue;
    const pt=atSeat(item,t,p);
    const d=Math.hypot(pt.x-x,(pt.cy*.64+pt.y*.36)-y);
    if(d<=Math.max(68,pt.size*.54)&&d<closest){id=item.id;closest=d}
  }
  return id;
}
function glint(x,y,r,col='#fff6c8'){
  layer(x,y,()=>path('M0 -13 Q1 -1 11 0 Q1 1 0 13 Q-1 1 -11 0 Q-1 -1 0 -13',col),.22,r/12);
}
function dish(pt,round,t){
  const {item,x,y,cy,h,size,angle}=pt;
  const ready=h>=round.market.peak;
  const low=h<.21;
  const edge=y+size*(.03+h*.25);
  const r=size*(.42+h*.04);
  oval(x,edge-6,r*1.08,r*.27,'#5b0d03a6');
  c.save();
  c.beginPath();c.moveTo(x-size,y-size);c.lineTo(x-size,edge);
  c.bezierCurveTo(x-r*.7,edge-9,x-r*.45,edge+13,x,edge+8);
  c.quadraticCurveTo(x+r*.7,edge-1,x+size,edge);
  c.lineTo(x+size,y-size);c.closePath();c.clip();
  c.globalAlpha=low?.73:.97;
  food(item.type,x,cy,size,angle);
  c.restore();
  const rip=new Path2D();rip.ellipse(x,edge-8,r,15,.015,.20,PI-.08);
  path(rip,null,'#7c2104',7);path(rip,null,ready?'#ffda63':'#ed7823',4);
  oval(x+r*.4,edge+5,9,1.8,'#fff0b8',null,0,-.06);
  oval(x-r*.62,edge+1,5,2,'#fcd471');
  if(ready&&item.type!=='bone'&&item.type!=='ginger'){
    glint(x+size*.29,cy-size*.32,9+3*Math.sin(6*t));
  }
  if(item.jackpot&&item.partner>=0&&!round.items[item.partner].gone){
    for(let j=0;j<3;j++)oval(x-29+j*11,edge+6,10,5,null,ink,4,j%2?.76:-.37);
    if(h>=.94)glint(x-19,edge+9,19);
  }
}
function noodleLink(a,b,ready,time){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  layer(a.x,a.y,()=>{
    const amp=12+4*Math.sin(time*4);
    c.globalAlpha=ready?1:.64;
    const p=new Path2D();
    p.moveTo(0,0);p.bezierCurveTo(.31*d,-4,d*.39,amp*2,d*.49,2);
    p.bezierCurveTo(.6*d,-amp*2,d*.69,4,d,0);
    path(p,null,'#702500',17);path(p,null,ready?'#ffbd36':'#e37316',12);
    layer(0,-2,()=>path(p,null,ready?'#fff6af':'#ffc15a',3));
    if(ready){glint(d*.52,-3,17);glint(d*.43,13,8)}
  },Math.atan2(dy,dx));
}
function broth(p,t){
  const {mid,rx,ry}=p;
  const rng=rand(758);
  c.save();
  c.beginPath();c.ellipse(CX,mid,rx,ry,0,0,TAU);c.clip();
  for(let j=0;j<67;j++){
    const theta=TAU*rng(),r=Math.sqrt(rng());
    const f=(t*(.4+rng()*.59)+rng())%1;
    const x=CX+rx*r*Math.cos(theta)+Math.sin(t*2+j)*4,y=mid+ry*r*Math.sin(theta)-f*10;
    const size=1+(2+rng()*10)*Math.sin(f*PI*.72);
    if(f<.83){
      oval(x,y,size,size*.69,'#ffa23d40','#ffb649ae',1.8);
      oval(x-size*.33,y-size*.38,size*.33,size*.15,'#fff2b0e6',null,1,-.34);
    }else oval(x,y,size*(f+.42),size*.36,null,'#ffcb7e86',1.4);
  }
  for(let j=0;j<25;j++){
    const theta=TAU*rng()+.02*t,r=.42+rng()*.55;
    const x=CX+rx*r*Math.cos(theta),y=mid+ry*r*Math.sin(theta);
    layer(x,y,()=>{
      rect(-6,-4,13,8,2,'#73971b','#65471a',1.6);
      line(-4,-2,4,-2,'#ccdb6e',2);
    },j+t*.19);
  }
  c.restore();
}
function vapour(p,t){
  for(let j=0;j<7;j++){
    const f=(t*.42+j*.157)%1;
    const x=CX+(j-3)*85+19*Math.sin(j+f*5),y=p.mid-p.ry*(.55+.15*Math.cos(j))-f*180;
    layer(x,y,()=>{
      c.globalAlpha=.21*Math.sin(f*PI);
      const a=18*Math.sin(f*6+j);
      const q=new Path2D();q.moveTo(0,0);q.bezierCurveTo(8,-34,a+40,-49,a,-93);
      q.bezierCurveTo(a-16,-115,a-14,-144,9,-170);
      q.bezierCurveTo(a+5,-117,a+28,-97,a+32,-73);
      q.bezierCurveTo(a+42,-37,0,-18,0,0);
      path(q,shade(0,0,0,-170,'#fff1ce77','#fff5d8','#fff6df00'));
    },Math.sin(j*3)*.24);
  }
}
function sticks(x,y,aperture,angle=.73){
  layer(x,y,()=>{
    const len=635;
    for(const s of [-1,1]){
      layer(0,s*aperture,()=>{
        path('M-1 -5L635 -14L635 14L-1 5Q-10 0 -1 -5Z',shade(0,-9,0,8,'#ffdfa0','#d0873e','#8c3519'),ink,4.5);
        line(3,-2,len,-7,'#ffdb87',2);
        const ring=shade(0,-10,0,12,'#eb6338','#96250b','#561415');
        rect(187,-9,445,19,3,ring,ink,3);
        for(const n of [193,202,223,227,356,361,377])line(n,-8,n,8,'#fdb636',3);
        line(233,-5,353,-5,'#fe9364',2);
      },s*(.083-aperture*.0012));
    }
  },angle);
}
function simmer(round,p,t,anim){
  const hook=anim&&anim.event.jackpot;
  const lift=hook?smooth((anim.t-.33)/.58)*120:0;
  oval(CX,p.bottom-96,p.rx-21,85,'#23100bb0');
  layer(CX,p.mid-lift,()=>{
    c.translate(-CX,-p.mid);
    c.drawImage(art.pot,(W-p.panW)/2,p.top,p.panW,p.height);
    broth(p,t);
    const pts=round.items.map(i=>atSeat(i,t,p));
    const shown=pt=>{
      if(anim&&anim.t>=.16&&anim.t<.62&&anim.event.drop&&round.items[anim.event.id].partner===pt.item.id)return false;
      return !pt.item.gone||hook||(anim&&anim.t<.16&&anim.event.got.includes(pt.item));
    };
    for(const pt of pts){
      if(!shown(pt))continue;
      const b=pts[pt.item.partner];
      if(b&&shown(b)&&pt.item.id<b.item.id)noodleLink(pt,b,pt.h>=round.market.peak,t);
    }
    for(const pt of pts)if(shown(pt)&&!(anim&&anim.event.slip&&pt.item.id===anim.event.id&&anim.t>.18&&anim.t<.72))dish(pt,round,t);
    vapour(p,t);
  },hook?-.066*lift/120:0);
}
function pickup(round,p,t,anim){
  const idleX=605,idleY=p.mid+p.ry*.62;
  if(!anim){sticks(idleX+5*Math.sin(t*1.8),idleY+7*Math.cos(t*1.6),24,.81);return}
  const {t:age,event:e}=anim;
  const item=round.items[e.id],pt=atSeat(item,t,p);
  const end=smooth((age-1.01)/.25);
  const close=smooth(age/.16),lift=smooth((age-.16)/.33);
  const x=lerp(lerp(idleX,pt.x,close),CX,lift),y=lerp(lerp(idleY,pt.cy,close),p.mid-94,lift);
  const two=e.got.length>1,fall=smooth((age-.30)/.32);
  const a=e.slip?16*fall:24;
  const hooked=e.jackpot;
  if(age>.14&&age<.58){
    for(let j=0;j<12;j++){
      const f=(age-.14)/.44,dx=(j-5.5)*18*f;
      const dy=-(j%3*34+86)*f*(1-f)*4+28*f;
      dot(pt.x+dx,pt.y+dy,6*(1-f)+1,'#ffbd42','#9c2b09',2);
    }
  }
  if(!hooked&&age>=.16&&end<1){
    const s=lerp(pt.size,174,lift)*(1-.69*end);
    const fx=lerp(x,476,end),fy=lerp(y,p.hud,end);
    c.save();c.globalAlpha=1-smooth((end-.55)/.45);
    const mate=round.items[item.partner];
    if(mate&&(two||e.drop)){
      const from=atSeat(mate,t,p);
      const otherX=lerp(from.x,x-28+14*Math.sin(age*7),lift*(e.drop?1-fall:1));
      const otherY=lerp(from.cy,y+151,lift*(e.drop?1-fall:1));
      if(!e.drop||fall<1){
        if(two||fall<.45)noodleLink({x:fx,y:fy},{x:lerp(otherX,228,end),y:lerp(otherY,p.hud,end)},true,t);
        food(mate.type,lerp(otherX,476,end),lerp(otherY,p.hud,end),s*.88,.25*Math.sin(age*7));
      }
    }
    if(!e.slip)food(item.type,fx,fy,s,-.12*lift);
    else if(age<.70)food(item.type,lerp(x,pt.x,fall),lerp(y,pt.y,fall),pt.size*(1-.62*fall),fall*1.5);
    c.restore();
  }
  const back=e.slip?smooth((age-.58)/.64):end;
  sticks(lerp(x,idleX,back),lerp(y,idleY,back),lerp(32,(e.slip?3+a:31),close),.80);
  if(age>.30){
    const title=hooked?'连锅端！':e.slip?'手滑了！':two?'一筷双响！':Stew.foods[item.type][0];
    const k=smooth((age-.30)/.17);
    layer(CX,p.mid-p.ry*.90-20*k,()=>{
      c.globalAlpha=1-end;
      text(title,0,-54,54,rice,'center',ink,12);
      if(!e.slip)text('+'+e.grams+' 克',0,8,59,'#ffda4b','center',ink,12);
    },-.08,.71+.29*k);
  }
}
