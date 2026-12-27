'use strict';
// Pixel drawing tools. Geometry is snapped before the high-DPI transform.
let ctx;
const ink='#1b1833',milk='#fff6d9',sun='#ffcf45',mint='#65f6ce',red='#ff684a';
function rect(x,y,w,h,col){
  ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function block(x,y,w,h,col,edge=ink,t=2){
  rect(x-t,y-t,w+2*t,h+2*t,edge);rect(x,y,w,h,col);
}
function cut(x,y,w,h,col,k=4){
  rect(x+k,y,w-2*k,h,col);rect(x,y+k,w,h-2*k,col);
}
function card(x,y,w,h,body,edge=ink,s=3){
  cut(x,y,w,h,edge,s*2);cut(x+s,y+s,w-2*s,h-2*s,body,s);
}
function stroke(x,y,u,v,color,width=2){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
  for(let i=0;i<=steps;i++)
    rect(x+(u-x)*i/steps-width/2,y+(v-y)*i/steps-width/2,width,width,color);
}
function circle(x,y,r,col){
  r=Math.round(r);
  for(let j=-r;j<=r;j++){
    let dx=Math.round(Math.sqrt((r+.25)**2-j*j));rect(x-dx,y+j,dx*2+1,1,col);
  }
}
function poly(points,col){
  ctx.fillStyle=col; ctx.beginPath();ctx.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);
  ctx.closePath();ctx.fill();
}
function star(x,y,r,col=milk){
  rect(x-r,y-1,2*r,2,col);rect(x-1,y-r,2,2*r,col);
  rect(x-2,y-2,4,4,col);
}
function rng(seed){
  return ()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
}
function grad(y,bottom,...colors){
  let g=ctx.createLinearGradient(0,y,0,bottom);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function glow(x,y,r,col){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  rect(x-r,y-r,2*r,2*r,g);
}
function at(x,y,fn,sx=1,sy=sx){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(sx,sy);fn();ctx.restore();
}
function clip(x,y,w,h,fn){
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();fn();ctx.restore();
}
function font(size,latin=false){
  return '900 '+size+'px '+(latin?'"Arial Black",Arial,':'')+'"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
}
function text(str,x,y,size,col=milk,border=0,align='center',edge=ink,latin=false){
  ctx.save();ctx.font=font(size,latin);ctx.fillStyle=col;ctx.textBaseline='middle';
  ctx.textAlign=align;ctx.lineJoin='round';ctx.lineCap='round';
  if(border){ctx.lineWidth=border;ctx.strokeStyle=edge;ctx.strokeText(str,x,y)}
  ctx.fillText(str,x,y);ctx.restore();
}
function number(str,x,y,size,col=milk,align='center'){text(str,x,y,size,col,0,align,ink,true)}
function sprite(pattern,palette,x,y,k){
  pattern.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const col=palette[row[i]];
      if(col){
        const u=Math.round(x+i*k),v=Math.round(y+j*k);
        rect(u,v,Math.round(x+(i+1)*k)-u,Math.round(y+(j+1)*k)-v,col);
      }
    }
  });
}
// A blue tang is the employee's alter ego.
function fish(x,y,k=2){
  sprite([
    '       ####      ',
    '      #aaac#     ',
    '    ###aaaa###   ',
    '## #cbbbbaaaac#  ',
    '#a##bbabbaaawwa# ',
    '#baabbaaawwa#wc# ',
    ' #ccbaaawwww#ww##',
    '#baabbbwwwwwwwc# ',
    '#c##ccbbwwwccc#  ',
    '##  ##ccccc###   ',
    '      #ab##      ',
    '      ###        '
  ],{'#':ink,a:'#56e9ee',b:'#369ddc',c:'#3261b0',w:milk},x-8*k,y-6*k,k);
}
function keys(x,y){
  block(x-15,y-9,31,18,'#96b7d1');
  rect(x-15,y-9,31,3,'#f4f8ff');
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)rect(x-13+4.7*i,y-5+j*4,3,3,'#364262');
  rect(x-8,y+4,17,3,'#424566');
}
function clockIcon(x,y){
  circle(x,y,12,ink);circle(x,y,10,'#f29d48');circle(x,y,8,milk);
  rect(x-1,y-6,2,7,ink);rect(x,y,5,2,ink);rect(x-1,y-1,3,3,red);
}
function eye(x,y,alert){
  const col=alert?'#ffab64':milk;
  cut(x-14,y-9,28,18,ink,4);cut(x-11,y-7,22,14,col,3);
  circle(x,y,5,ink);rect(x-2,y-3,3,3,milk);
  if(alert)for(const s of [-1,1])stroke(x+s*3,y-6,x+s*14,y-12,ink,4);
}
function stereo(x,y,muted){
  rect(x-14,y-5,8,10,milk);
  for(let i=0;i<8;i++)rect(x-8+i,y-5-i,1,10+2*i,milk);
  if(muted){stroke(x+4,y-5,x+13,y+5,red,3);stroke(x+4,y+5,x+13,y-5,red,3);return}
  for(let i of [0,6]){
    rect(x+6+i,y-3-i/2,3,6+i,milk);
    for(let s of [-1,1])stroke(x+6+i,y+s*(3+i/2),x+3+i,y+s*(6+i/2),milk,3);
  }
}
function monitorIcon(x,y){
  card(x-14,y-12,29,21,'#5b80aa',milk,2);
  rect(x-3,y+9,6,3,milk);rect(x-9,y+11,18,3,milk);
  rect(x-8,y-6,11,2,mint);rect(x-8,y-1,16,2,milk);
}
function handbook(x,y){
  block(x-13,y-13,26,26,'#ef9641');rect(x-12,y-12,23,22,milk);
  rect(x-14,y-13,5,26,'#5ec3d9');rect(x-5,y-7,14,3,'#7582a1');rect(x-5,y-1,10,3,'#7582a1');
  rect(x+1,y+6,6,10,red);rect(x+4,y+14,2,2,'#5a517a');
}
function button(x,y,w,h,face,lit,shade){
  card(x,y,w,h,shade,ink,3);
  cut(x+3,y+3,w-6,h-12,face,4);rect(x+7,y+3,w-14,3,lit);
  rect(x+4,y+7,3,h-22,lit);
  rect(x+w-7,y+8,3,h-22,shade);
}
function windowFrame(x,y,w,h){
  card(x,y,w,h,'#4d5279');
  cut(x+6,y+6,w-12,h-12,'#22213e',3);
  rect(x+8,y+3,w-16,2,'#9597bd');
}
