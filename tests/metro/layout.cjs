'use strict';
// Geometry tests for illustrative insets, without emulating a host bridge.
const {frame,layout}=require('../../projects/metro/layout.js');
const assert=require('node:assert/strict');
const zero={top:0,left:0,bottom:0,right:0};
let n=0;
for(const [w,h,insets,snapshot] of [
  [320,568,zero],[375,667,zero],[390,844,{...zero,top:51,bottom:32}],[393,852,zero],
  [414,896,zero,{safeArea:{top:100,bottom:796,left:0,right:414},avoidAreas:[{x:352,y:290,width:62,height:420}]}],
  [360,780,zero,{safeArea:{x:0,y:90,width:360,height:640},avoidAreas:[{x:240,y:90,width:118,height:55},{x:0,y:652,width:360,height:105}]}],
  [412,915,zero,{safeArea:{top:82,bottom:790,left:8,right:404},avoidAreas:[{left:0,top:310,right:53,bottom:620}]}],
  [1366,768,zero],[768,1024,zero],[844,390,zero]
]){
 const f=frame(w,h,snapshot,insets,!!snapshot);
 for(const detail of [false,true]){
   const v=layout(f,detail);
   for(const b of [v.mute,v.route,v.next,v.replay,...v.places]){
     assert(b.w>=88&&b.h>=88);
     const x=f.originX+(b.x-b.w/2)*f.scale, y=f.originY+(b.y-b.h/2)*f.scale;
     const r=x+b.w*f.scale,bottom=y+b.h*f.scale;
     const a=snapshot?.safeArea;
     assert(x>=(a?.left??insets.left)&&y>=(a?.top??a?.y??insets.top));
     assert(r<=(a?.right??w-insets.right)&&bottom<=(a?.bottom??h-insets.bottom));
     for(const o of snapshot?.avoidAreas||[]){
       const ox=o.x??o.left,oy=o.y??o.top;
       assert(r<=ox||x>=(o.right??ox+o.width)||bottom<=oy||y>=(o.bottom??oy+o.height));
     }
     n++;
   }
   assert(v.mute.y+v.mute.h/2<v.route.y-v.route.h/2);
   assert(v.route.y+v.route.h/2<v.bubbles-60);
   assert(v.head>v.bubbles+76);
 }
}
console.log(n+' hit rectangles passed.');
