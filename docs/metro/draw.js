'use strict';

const MetroDraw=(()=>{
  const ink='#172c42', milk='#fff9e4',gold='#ffca2b', teal='#007c7c';
  const font='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  const tau=Math.PI*2;
  const riders=[[101,32,493,590],[713,43,404,576],[58,673,530,559],[704,667,469,565]];
  const people=[[151,0,272,512],[647,0,264,512],[1098,0,314,512],
    [145,512,298,512],[616,512,310,512],[1117,512,289,512]];
  function path(c,fill,stroke,lw){
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
  }
  function rect(c,x,y,w,h,r,fill,stroke,lw=4){
    c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);path(c,fill,stroke,lw);
  }
  function oval(c,x,y,w,h,fill,stroke,lw=4){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);path(c,fill,stroke,lw);
  }
  function line(c,x,y,u,v,color,lw=4){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);path(c,null,color,lw);
  }
  function poly(c,points,fill,stroke,lw=4){
    c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();path(c,fill,stroke,lw);
  }
  function text(c,t,x,y,size,color=ink,weight=900,outline,width=3){
    c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+size+'px '+font;
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.strokeText(t,x,y);}
    c.fillStyle=color;c.fillText(t,x,y);
  }
  function star(c,x,y,r,col){
    const p=[];for(let j=0;j<8;j++){
      const a=j*Math.PI/4,d=j%2?r*.31:r;
      p.push([x+Math.cos(a)*d*.83,y+Math.sin(a)*d]);
    }
    poly(c,p,col);
  }
  function heart(c,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    c.beginPath();c.moveTo(0,18);
    c.bezierCurveTo(-37,-4,-13,-27,0,-12);c.bezierCurveTo(13,-27,37,-4,0,18);
    path(c,'#ff5963','#ffcab0',2.3);oval(c,-10,-8,4.2,3,'#fff7dd');c.restore();
  }
  function train(c,x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);
    for(const s of [-1,1])line(c,12*s,15,19*s,25,ink,5);
    rect(c,0,-3,41,41,9,ink);
    rect(c,0,-6,32,14,3,'#aef7ee');
    line(c,-6,-18,6,-18,milk,3);
    for(const s of [-1,1])oval(c,s*11,9,3.6,3.6,gold);
    c.restore();
  }
  function sprite(c,image,coords,x,bottom,h){
    const w=h*coords[2]/coords[3];
    c.drawImage(image,...coords,x-w/2,bottom-h,w,h);
  }
  function title(c,v,state){
    const y=v.title, f=Math.min(1,v.f+.07);
    c.save();c.translate(316,y);c.rotate(-.028);c.scale(f,f);
    const chars=[...'地铁最后一个座位'];
    const paint=(border,thickness,dy,fill)=>{
      for(let i=0;i<chars.length;i++){
        const accent=i>=2&&i<=5;
        const x=(i-3.5)*66;
        const size=accent?69:65;
        text(c,chars[i],x,dy+(accent?-2:0),size,fill?(accent?'#ffcd33':'#fffdf1'):border,
          1000,border,thickness);
      }
    };
    paint('#fff4da',20,3);paint(ink,14,7);paint(ink,13,-1);paint(ink,7,-1,true);
    c.restore();
    const x=v.mute.x,my=y+(state.pressed==='sound'?5:0),on=!state.muted;
    oval(c,x,my+4,38,38,ink,ink,4);
    oval(c,x,my,38,38,state.hover==='sound'?gold:milk,ink,5);
    poly(c,[[x-20,my-8],[x-11,my-8],[x+1,my-18],[x+1,my+18],[x-11,my+8],[x-20,my+8]],ink,ink,3);
    if(on)for(const radius of [12,21]){
      c.beginPath();c.arc(x,my,radius,-.7,.7);path(c,null,ink,4.5);
    }
    else {
      line(c,x+10,my-7,x+22,my+7,'#dd4335',5);line(c,x+10,my+7,x+22,my-7,'#dd4335',5);
    }
  }
  function sign(c,v,g,state,label){
    title(c,v,state);
    const f=v.f, y=v.boardY, h=v.boardH, cy=y+h/2;
    const isEnd=g.phase==='ticket',out=g.phase==='reveal'||isEnd;
    const row=y+h*.35;
    rect(c,360,cy+7,659,h,26,'#683c29a3');
    rect(c,360,cy,660,h,26,'#fff8e0',ink,5);
    rect(c,360,cy,642,h-16,19,'#173248',ink,3);
    line(c,68,y+15,652,y+15,'#3e5866',2.5);
    const info=isEnd?'行程结束':out?'已到站':'下一站';
    rect(c,91,row,62,60*f,15,'#ffcb43');
    train(c,91,row,.98*f);
    if(!isEnd){
      text(c,info,183,row+1,28,'#bce2e7',800);
      text(c,MetroGame.current(g).name,312,row,44,gold,1000,gold,1.6);
    }else text(c,info,251,row+1,41,gold);
    line(c,400,row-20,400,row+20,'#4d707e',3);
    heart(c,440,row,1);
    text(c,String(g.score),481,row+1,38,milk);
    const down=state.pressed==='route'?4:0;
    const fixed=state.host&&v.detail;
    if(!fixed)rect(c,593,row+down,134,55*f+6,14,state.hover==='route'?'#ffde71':'#e3f5ea');
    text(c,label,fixed?593:582,row+down+1,27,fixed?milk:ink);
    if(!fixed){
      const d=v.detail?-1:1;
      line(c,628,row-4*d+down,636,row+4*d+down,ink,4);
      line(c,636,row+4*d+down,644,row-4*d+down,ink,4);
    }
    const ry=y+h*(v.detail?.625:.757);
    const start=v.detail?111:79,step=v.detail?99.6:91;
    line(c,start,ry,start+5*step,ry,'#587585',9);
    line(c,start,ry,start+g.index*step,ry,'#7ce8cf',8);
    for(let i=0;i<g.stops.length;i++){
      const x=start+i*step,visited=g.history[i],focus=g.index===i;
      if(focus&&!out)oval(c,x,ry,15,15,'#12304b',gold,4);
      const col=visited?(visited.hit?'#63eab2':'#ff907d'):focus?gold:'#b7cfd2';
      oval(c,x,ry,visited?12:8,visited?12:8,col);
      if(visited){
        if(visited.hit){line(c,x-6,ry,x-1,ry+5,ink,3.5);line(c,x-1,ry+5,x+6,ry-5,ink,3.5);}
        else{line(c,x-4,ry-4,x+4,ry+4,ink,3);line(c,x-4,ry+4,x+4,ry-4,ink,3);}
      }
    }
    if(!v.detail)text(c,(g.index+1)+' / 6 站',606,ry+1,25,'#fff9e6');
  }
  function stationNames(c,v,g){
    g.stops.forEach((s,i)=>text(c,s.name,111+i*99.6,v.boardY+v.boardH*.834,
      22.5,i===g.index?gold:'#d2e7e9',800));
  }

  function backdrop(c,v,state){
    const floor=v.feet-29,ceiling=Math.min(0,v.top),end=Math.max(v.h,v.bottom);
    const slices=[[0,ceiling],[246,v.rail],[400,v.windowY],[808,v.bench],
      [1006,v.seat],[1180,floor],[1536,end]];
    const l=Math.floor(v.left/720),r=Math.ceil(v.right/720);
    for(let i=l;i<r;i++){
      const img=i%2===0?state.images.carriage:state.images.doors;
      for(let j=1;j<slices.length;j++){
        const [a,ay]=slices[j-1],[b,by]=slices[j];
        c.drawImage(img,0,a,1024,b-a,i*720-.5,ay-.5,721,by-ay+1);
      }
      if(i!==l){
        line(c,i*720,v.rail+17,i*720,floor,'#334051',12);
        line(c,i*720,v.rail+17,i*720,floor,'#cdba9d',8);
        line(c,i*720-2,v.rail+17,i*720-2,floor,'#fffadf',3);
      }
    }
  }
  // Foreground passing the window is independent of the stationary train interior.
  function outside(c,v,g,t){
    if(!t||g.phase!=='choose')return;
    const y=v.windowY+8,bottom=v.bench-20;
    c.save();
    c.beginPath();c.roundRect(45,y,630,bottom-y,34);c.clip();
    const x=852-(t*418)%1610;
    if(x>0&&x<770){
      line(c,x,y,x,bottom,'#25526a4d',23);
      line(c,x+7,y,x+7,bottom,'#c5edec88',6);
      line(c,x,y+85,x+60,y,'#446c8055',12);
    }
    for(let i=0;i<6;i++){
      const px=805-((t*580+i*152)%912);
      line(c,px,bottom-29,px,bottom,'#1b657885',6);
    }
    line(c,45,bottom-31,675,bottom-31,'#306b8688',6);
    c.restore();
  }
  function bubble(c,x,y,w,h,fill){
    rect(c,x,y+6,w,h,24,'#17374b5c');
    rect(c,x,y,w,h,24,fill,ink,4.5);
    const by=y+h/2;
    line(c,x-16,by,x+12,by,fill,5.5);
    c.beginPath();c.moveTo(x-17,by);c.quadraticCurveTo(x-16,by+9,x-22,by+23);
    c.quadraticCurveTo(x+2,by+16,x+13,by);path(c,fill,ink,4.5);
  }
  function hint(c,v,item,i,t,state){
    const x=v.xs[i], y=v.bubbles+Math.sin(t*1.6+i*2)*3;
    const focus=state.hover===i||state.pressed===i;
    const h=Math.min(117,116*v.f+8);
    bubble(c,x,y,205,h,focus?'#fff0a6':'#fffef3');
    text(c,item[1],x,y-h*.183,28,'#466176',700);
    text(c,item[2],x,y+h*.174,32,ink,900,ink,.7);
  }
  function chip(c,x,y,w,h,fill,edge,depth){
    rect(c,x,y+depth,w,h,25,edge,ink,5);
    rect(c,x,y,w,h,25,fill,ink,5);
    line(c,x-w/2+26,y-h/2+6,x+w/2-26,y-h/2+6,'#ffffffa8',4);
  }
  function spot(c,v,i,state){
    const pressed=state.pressed===i,over=state.hover===i;
    const x=v.xs[i],y=v.picks+(pressed?7:over?-5:0);
    chip(c,x,y,185,75,over?'#ffec83':'#ffcf36','#e8811b',pressed?2:8);
    oval(c,x-53,y,23,23,ink);
    text(c,'ABC'[i],x-53,y+1,29,milk);
    text(c,'站这里',x+26,y+1,32,ink,900,ink,1);
  }
  function smallBalloon(c,v,x,y,word,color){
    const h=63;
    rect(c,x,y+5,176,h,28,ink);
    rect(c,x,y,176,h,28,color,ink,4);
    text(c,word,x,y+1,29,ink,900);
  }

  function puff(c,x,y,t){
    for(let j=0;j<13;j++){
      const a=tau*j/13;
      const radius=10+Math.sin(t*Math.PI)*(31+j%4*6);
      oval(c,x+(18+94*t)*Math.cos(a),y+(44+134*t)*Math.sin(a),radius,radius,'#ffffedeb');
    }
  }
  function confetti(c,v,t){
    if(t>1.8)return;
    for(let i=0;i<55;i++){
      const p=t*.7-(i%9)*.041;
      if(p<0||p>1.05)continue;
      const x=360+Math.sin(i*14)*p*560;
      const y=v.feet-120-(480+290*Math.cos(i*7))*p*3.6+2240*p*p;
      c.save();c.translate(x,y);c.rotate(p*6+i);
      rect(c,0,0,9,22,2,['#fff7da','#ffb014','#0bc3a9','#ff6c51'][i%4]);c.restore();
    }
  }
  function reaction(c,x,head,seat,item,t,i){
    // Clue motifs follow the action described, never the correct seat index.
    const clue=item[1]+item[2], k=(t*.65+item[0]*.31+i*.21)%1;
    if(/睡|醒|别叫/.test(clue)){
      for(let j=0;j<2;j++){
        const p=(k+.5*j)%1;
        c.save();c.globalAlpha=Math.sin(p*Math.PI);
        text(c,'z',x-62-28*p,head+65-84*p,22+p*18,'#215483',900,'#ffffea',5);c.restore();
      }
    }else if(/对表|来电|闹铃|提醒|电话|催我|开场|叮嘱/.test(clue)){
      const radius=16+12*k;
      c.save();c.globalAlpha=1-k;
      for(const r of [radius,radius+9]){
        c.beginPath();c.arc(x+64,head+34,r,-1.4,-.1);path(c,null,ink,7);path(c,null,gold,3.5);
      }
      c.restore();
    }else if(/包|袋|票|手机|导航|书/.test(clue)){
      const dx=x+(item[0]===1?-49:34), y=seat-(seat-head)*.245;
      const p=Math.sin(k*Math.PI)**5;
      star(c,dx,y,p*20,'#ffbb0e');star(c,dx,y,p*14,milk);
      star(c,dx+13,y-18,p*7,milk);
    }else if(/窗外|望|瞧|见|看站|园门|哪边/.test(clue)){
      const y=head+18;
      c.save();c.globalAlpha=Math.sin(k*Math.PI)**3;
      for(const dy of [-12,7,24])line(c,x+68,y+dy*.54,x+91,y+dy,milk,6);
      c.restore();
    }
  }
  function occupants(c,v,g,state,t){
    const stop=MetroGame.current(g),out=MetroGame.last(g);
    const arriving=g.phase==='arrive', reveal=g.phase==='reveal';
    const chosen=g.phase==='choose'?null:out.i;
    const depart=arriving&&g.elapsed>523;
    const empty=depart||reveal;
    stop.seats.forEach((person,i)=>{
      const x=v.xs[i],taken=empty&&i===stop.answer;
      if(g.phase==='choose')hint(c,v,person,i,t,state);
      if(arriving||reveal){
        if(reveal&&taken){
          smallBalloon(c,v,x,v.bubbles+70,out.hit?'坐稳啦！':'咕，谢了！',out.hit?'#8cffcc':gold);
        }else if(!taken&&i===chosen){
          smallBalloon(c,v,x,v.bubbles+38,arriving?'等开门…':'还没到呢',arriving?gold:'#ffb29e');
        }else if(!taken)hint(c,v,person,i,t,state);
      }
      if(!taken){
        const h=Math.min(v.size,224*512/people[person[0]][2]);
        const lift=state.pressed===i?-4:0;
        oval(c,x,v.seat+h*.339-2,80,12,'#11374149');
        oval(c,x,v.seat+3,82,16,'#105e725d');
        sprite(c,state.images.passengers,people[person[0]],x+Math.sin(t*1.95+i)*2,
          v.seat+h*.339+lift+Math.sin(t*2.25+person[0])*2,h);
        if(g.phase==='choose'&&!state.reduced)reaction(c,x,v.seat-h*.661,v.seat,person,t,i);
      }else{
        oval(c,x,v.seat+6,82,16,'#11596060');
        if(reveal){
          const h=Math.min(254,v.size*.733);
          const dy=state.reduced?0:-Math.abs(Math.sin(g.elapsed/128))*Math.max(0,1-g.elapsed/700)*21;
          const drift=state.reduced?0:Math.max(0,1-g.elapsed/310)**2;
          sprite(c,state.images.riders,riders[out.hit?1:3],x+(out.hit?0:drift*(x>360?-248:248)),
            v.seat+h*.185+dy+drift*(out.hit?128:-170),h);
          for(let j=0;j<4;j++){
            star(c,x+(j%2?1:-1)*(83+(j>1?4:0)),v.seat-(j>1?51:192)+j*6,
              13+Math.sin(t*4+j)*4,j%2?'#ffcf23':'#fffacc');
          }
        }
      }
      if(arriving&&stop.answer===i&&g.elapsed>400&&!state.reduced)
        puff(c,x,v.seat-71,(g.elapsed-400)/460);
      if(g.phase==='choose')spot(c,v,i,state);
      else if(chosen===i||reveal&&i===stop.answer){
        smallBalloon(c,v,x,v.picks,reveal&&out.hit?'你的座位':
          i!==chosen?'这位下车':'你站在这',i===chosen?gold:'#b3f6dc');
      }
    });
    if(arriving&&!state.reduced){
      const p=Math.min(1,g.elapsed/460);
      const x=122+(v.xs[chosen]-122)*(1-(1-p)**3);
      const start=v.base+v.footH*.48+Math.min(v.footH*1.02,231)*.5;
      const y=start+(v.feet+24-start)*p-22*Math.abs(Math.sin(p*3*Math.PI));
      oval(c,x,y+3,64,11,'#18384850');
      sprite(c,state.images.riders,riders[0],x,y,Math.min(v.footH*1.02,231)-40*p);
    }
    if(reveal&&out.hit&&!state.reduced)confetti(c,v,g.elapsed/1000);
  }
  function goButton(c,b,label,state){
    const down=state.pressed===b.id;
    const y=b.y+(down?6:0),h=Math.min(b.h-7,86);
    chip(c,b.x,y,b.w-6,h,state.hover===b.id?'#ffeb7a':'#ffcb33','#e8871f',down?1:7);
    text(c,label,b.x-15,y+1,34,ink,900,ink,.9);
    const ax=b.x+label.length*17+20;
    line(c,ax-4,y-10,ax+6,y,ink,6);line(c,ax+6,y,ax-4,y+10,ink,6);
  }
  function prompt(c,v,g,state,t){
    const out=MetroGame.last(g),result=g.phase==='reveal',travel=g.phase==='arrive';
    const x=454,cy=v.base+v.footH*.48;
    const hero=result?(out.hit?1:2):0;
    const size=Math.min(v.footH*1.02,hero===2?214:231);
    const hx=122,hy=cy+size*.5;
    if(!travel||state.reduced){
      oval(c,hx,hy-3,size*.39,12,'#1e383345');
      sprite(c,state.images.riders,riders[hero],hx,hy+Math.sin(3*t)*2,size);
    }else{
      train(c,hx,cy,1.6);
      for(let j=0;j<3;j++)line(c,hx-47,cy-18+j*18,hx-69-j*6,cy-18+j*18,ink,5);
    }
    if(!result){
      const h=Math.min(159,v.footH*.75);
      rect(c,x,cy+7,435,h,31,'#1f435771');
      rect(c,x,cy,435,h,31,'#fff9e7',ink,5);
      poly(c,[[x-213,cy-27],[x-247,cy-9],[x-213,cy+8]],'#fff9e7',ink,5);
      line(c,x-213,cy-25,x-213,cy+6,'#fff9e7',9);
      if(travel){
        text(c,'到站了！',x,cy-21,43,teal,900,teal,1.2);
        text(c,'我在 '+ 'ABC'[out.i] +' 号位等着呢',x,cy+32,29,ink);
      }else{
        text(c,'谁要下车？',x+5,cy-h*.147,46,ink,900,ink,1.9);
        text(c,'猜对了，我就能坐一站',x,cy+h*.218,29,teal,800);
      }
    }else{
      const top=v.base+v.footH*.23;
      const tag=out.hit?'抢到座啦！':'ABC'[MetroGame.current(g).answer]+' 下车，鸽子抢先了！';
      const space=Math.min(119,v.footH*.58);
      rect(c,x,top+4,461,space,23,ink);
      rect(c,x,top,461,space,23,milk,ink,4);
      text(c,tag,x,top-space*.18,33,out.hit?teal:'#bd4231',900);
      text(c,out.why,x,top+space*.19,28,ink,800);
      goButton(c,v.next,g.index===5?'查看通勤票':'下一站',state);
    }
  }
  function ticket(c,v,g,state,t){
    const y=v.rail+33,w=596,left=360-w/2;
    const h=v.h*.735-y, bottom=y+h;
    const good=g.score>=3;
    const [rank,quote]=MetroGame.verdict(g);
    const color=good?'#007b78':'#ba442b';
    c.save();
    rect(c,360,y+h*.5+11,w,h,30,'#203d54a9');
    rect(c,360,y+h*.5,w,h,30,'#fff8df',ink,6);
    rect(c,360,y+h*.5,w-26,h-26,20,null,'#e2c69c',3);
    text(c,'早 高 峰  ·  通 勤 票',360,y+h*.09,30,teal);
    const s=Math.min(h*.315,235);
    sprite(c,state.images.riders,riders[good?1:2],360,y+h*.43,s);
    for(const m of [-1,1]){
      star(c,360+139*m,y+h*.235,20,gold);star(c,360+115*m,y+h*.335,12,teal);
    }
    text(c,rank,360,y+h*.505,53,color,900,color,1.7);
    text(c,'坐了 '+g.score+' 站    ·    站了 '+(6-g.score)+' 站',360,y+h*.61,36,ink);
    text(c,quote,360,y+h*.701,26,ink,700);
    c.setLineDash([10,10]);line(c,left+23,y+h*.779,left+w-23,y+h*.779,'#bc996e',3);c.setLineDash([]);
    g.history.forEach((a,i)=>{
      const x=133+i*91;
      oval(c,x,bottom-h*.144,18,18,a.hit?'#0b9a83':'#dd644a');
      if(a.hit){line(c,x-8,bottom-h*.144,x-1,bottom-h*.144+7,milk,4);line(c,x-1,bottom-h*.144+7,x+8,bottom-h*.144-6,milk,4);}
      else{for(const d of [-1,1])line(c,x-6,bottom-h*.144-6*d,x+6,bottom-h*.144+6*d,milk,4);}
      text(c,a.name,x,bottom-h*.073,23,ink);
    });
    const px=v.replay.y+88;
    goButton(c,v.replay,'再来一趟',state);
    text(c,'最佳纪录   '+state.best+' / 6 站',360,px,30,ink,900,milk,7);
    if(good&&!state.reduced)confetti(c,v,g.elapsed/1000);
    c.restore();
  }
  function car(c,v,g,state){
    c.lineCap='round';c.lineJoin='round';
    const t=state.reduced?0:state.clock/1000;
    backdrop(c,v,state);outside(c,v,g,t);
    if(g.phase==='ticket')ticket(c,v,g,state,t);
    else{occupants(c,v,g,state,t);prompt(c,v,g,state,t);}
  }
  return {car,sign,stationNames};
})();
