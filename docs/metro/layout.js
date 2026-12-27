'use strict';

const MetroLayout=(()=>{
  function rect(r,w,h){
    const l=r.left??r.x??0,t=r.top??r.y??0;
    return {l,t,r:r.right??(r.width==null?w:l+r.width),b:r.bottom??(r.height==null?h:t+r.height)};
  }
  // Fit a central vertical train bay inside host exclusions. The surroundings
  // are still drawn out to all four edges, including behind host controls.
  function frame(w,h,snapshot,insets,host){
    const area=rect(snapshot?.safeArea||{},w,h);
    const rails=(snapshot?.avoidAreas||[]).map(a=>rect(a.rect||a,w,h)).filter(a=>a.r>a.l&&a.b>a.t);
    let l=Math.max(insets.left,area.l),r=Math.min(w-insets.right,area.r);
    let top=Math.max(insets.top,area.t),bottom=Math.min(h-insets.bottom,area.b);
    if(host&&!snapshot){l=Math.max(l,.135*w);r=Math.min(r,.865*w);top=Math.max(top,.12*h);bottom=Math.min(bottom,.79*h);}
    for(const o of rails){
      if(o.b<=top||o.t>=bottom||o.r<=l||o.l>=r)continue;
      const axis=(l+r)/2;
      if(o.t<h*.2&&o.b<h*.3)top=Math.max(top,o.b+4);
      else if(o.b>h*.8&&o.t>h*.7)bottom=Math.min(bottom,o.t-4);
      else if(o.l>=axis)r=Math.min(r,o.l-4);
      else if(o.r<=axis)l=Math.max(l,o.r+4);
      else if(o.t-top>bottom-o.b)bottom=o.t-4;
      else top=o.b+4;
    }
    let cx=w/2;
    if(Math.min(cx-l,r-cx)<Math.min(w*.26,(bottom-top)*.2))cx=(r+l)/2;
    const scale=Math.max(.01,Math.min(Math.min(cx-l,r-cx)/360,(bottom-top)/1140));
    const height=Math.max(1140,Math.min(1690,(bottom-top)/scale));
    const originX=cx-360*scale,originY=(top+bottom-height*scale)/2;
    return {scale,originX,originY,height,left:-originX/scale,right:(w-originX)/scale,
      top:-originY/scale,bottom:(h-originY)/scale};
  }
  function layout(view,detail) {
    const h=view.height, f=Math.min(1.06,h/1480);
    const title=85*f,boardY=161*f,boardH=166*f;
    const footH= Math.min(268,167+(h-1140)*.235);
    const base=h-Math.max(36,h*.037)-footH;
    const picks=base-72, feet=picks-69;
    const size=Math.min(390,h*.286),head=feet-size,seat=feet-size*.339;
    const bubbles=head-103*f-9;
    const bench=seat-size*.348;
    const xs=[139,360,581];
    const box=(id,x,y,w,h)=>({id,x,y,w,h});
    return {...view,h,f,xs,title,boardY,boardH,detail,
      rail:boardY+boardH+12*f,windowY:boardY+boardH+119*f,
      seat,bench,feet,size,head,bubbles,picks,base,footH,
      mute:box('sound',649,title,98,96),
      route:box('route',595,boardY+boardH*.365,150,90),
      places:xs.map((x,i)=>box(i,x,(bubbles-56+picks+51)/2,211,picks+107-bubbles)),
      next:box('next',455,base+footH*.78,378,Math.max(88,footH*.37)),
      replay:box('replay',360,h*.841,420,105)};
  }
  const inside=(b,x,y)=>Math.abs(b.x-x)<=b.w/2&&Math.abs(b.y-y)<=b.h/2;
  return {frame,layout,inside};
})();
if(typeof module!=='undefined')module.exports=MetroLayout;
