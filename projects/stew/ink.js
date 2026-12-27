'use strict';
function asset(path){return path}
const ink='#291214', rice='#fff1cc', gold='#ffd367', red='#b22d19', tea='#653521';
const canvas=document.getElementById('market'), pen=canvas.getContext('2d');
const W=750, CX=W/2, PI=Math.PI, TAU=PI*2;
let H=1340, c=pen;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,p)=>a+(b-a)*p;
function smooth(p){p=clamp(p);return p*p*(3-2*p)}
function layer(x,y,fn,theta=0,zoom=1){
  c.save();c.translate(x,y);if(theta)c.rotate(theta);if(zoom!==1)c.scale(zoom,zoom);fn();c.restore();
}
function path(d,fill,border,width=3){
  const p=typeof d==='string'?new Path2D(d):d;
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke(p)}
  return p;
}
function oval(x,y,a,b,fill,border,width=3,r=0){
  const p=new Path2D();p.ellipse(x,y,a,b,r,0,TAU);
  return path(p,fill,border,width);
}
function dot(x,y,r,fill,border,w){return oval(x,y,r,r,fill,border,w)}
function line(x1,y1,x2,y2,col,w=3){
  const p=new Path2D();p.moveTo(x1,y1);p.lineTo(x2,y2);path(p,null,col,w);
}
function rect(x,y,w,h,r,fill,border,width){
  const p=new Path2D();p.roundRect(x,y,w,h,r);return path(p,fill,border,width);
}
function shade(x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
}
function text(str,x,y,sz,col=ink,align='center',stroke=null,w=4,font='brush',max=700){
  c.textAlign=align;c.textBaseline='middle';
  const family=font==='brush'?'"STKaiti","KaiTi","Kaiti SC","FangSong",serif':font==='number'?'Georgia,serif':'"Microsoft YaHei","PingFang SC",sans-serif';
  c.font='bold '+sz+'px '+family;
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.strokeText(str,x,y,max)}
  c.fillStyle=col;c.fillText(str,x,y,max);
}
function rand(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function coin(x,y,r,spent=false){
  layer(x,y,()=>{
    dot(1,4,30,'#592818',ink,3);
    dot(0,0,30,spent?'#6c3e27':shade(-8,-29,13,30,'#fff09e','#e69a25','#f9c641'),ink,3);
    dot(0,0,24,spent?'#46291f':'#e69622',spent?'#361d15':'#ac510f',2);
    if(!spent){
      path('M-24 -5Q-20 -24 2 -25M10 23Q22 17 24 4',null,'#ffffbd',3);
      for(let j=0;j<4;j++)layer(0,0,()=>{
        line(-5,-17,5,-17,'#99461b',2.6);line(0,-20,0,-13,'#99461b',2);line(-4,-13,5,-13,'#99461b',1.7);
      },j*PI/2);
    }
    rect(-8,-8,16,16,1,'#502915',spent?'#321b14':'#ffdc6e',3);
    line(-7,-6,6,-6,ink,3);
  },-.15,r/30);
}
// Torn rice paper with printed borders. The same stock is used for the rule sheet and the bill.
function paper(x,y,w,h){
  const rng=rand(1908),p=new Path2D();
  p.moveTo(x,y);
  for(let i=1;i<36;i++)p.lineTo(x+i*w/36,y+rng()*4);
  p.lineTo(x+w,y);p.lineTo(x+w-2,y+h);
  for(let i=35;i>=0;i--)p.lineTo(x+i*w/36,y+h-rng()*4);
  p.closePath();
  layer(3,9,()=>path(p,'#1b080c92',ink,4));
  path(p,shade(x,y,x+14,y+h,'#efc87d','#ffeec5','#fff0ce','#f6d28b'),ink,5);
  rect(x+13,y+13,w-26,h-26,2,null,'#9e542e',2.5);
  rect(x+18,y+18,w-36,h-36,2,null,'#b77143',1.5);
  for(let i=0;i<180;i++){
    const u=x+9+rng()*(w-20),v=y+8+rng()*(h-16);
    line(u,v,u+3+rng()*4,v-1,'#6f351513',1+rng());
  }
}
function seal(str,x,y,r=33){
  layer(x,y,()=>{
    rect(-r,-r,2*r,2*r,7,'#b33019','#7b200f',3);
    rect(-r+4,-r+4,2*r-8,2*r-8,4,null,'#ffdb95',2);
    text(str,0,2,r*1.48,'#fff0bf');
  },-.15);
}
function button(str,x,y,w=370){
  layer(x,y,()=>{
    const a=w/2;
    rect(-a,-39,w,84,13,'#6e1e11',ink,6);
    rect(-a,-44,w,78,13,shade(0,-42,0,34,'#ee5524','#b3220d'),'#381713',4);
    rect(-a+7,-37,w-14,63,8,null,'#ffd383',2);
    for(const s of [-1,1])layer(s*(a-24),-5,()=>rect(-6,-6,12,12,1,'#ffce67'),PI/4);
    text(str,0,-3,39,'#ffedb4','center','#6e1d12',4,'brush',w-78);
  });
}
function circleButton(x,y,isSound,quiet){
  layer(x,y,()=>{
    dot(0,4,38,'#461e12',ink,4);
    dot(0,0,38,'#271b19','#ffce78',3);
    dot(0,0,32,null,'#b97946',1.6);
    if(isSound){
      path('M-21 -7L-13 -7L-2 -17L-2 17L-13 7L-21 7Z',rice,rice,2);
      path(quiet?'M7 -8L20 8M20 -8L7 8':'M6 -8Q15 0 6 8M13 -15Q29 0 13 15',null,rice,4);
    }else text('规矩',0,1,28,rice);
  });
}
