'use strict';
// No second input or animation loop. The Feed session stays on the same serving.
book={
  draw(){
    c.fillStyle='#1f0f09bf';c.fillRect(0,0,W,H);
    layer(CX,H/2,()=>{
      paper(-319,-446,638,892);
      text('瞪眼食的规矩',0,-363,55,red);
      line(-250,-310,250,-310,'#a36a43',3);
      const rules=[
        ['一文钱一筷子','每锅三文，夹够目标分量就过关。'],
        ['盯着肉下筷','轻点食材，浮得越高越稳。沉太深会滑！'],
        ['顺藤摸瓜','粉条闪光时夹一头，另一头也跟着来。'],
        ['瞅准那截铁链','金光一闪，抓住机会连锅端！']
      ];
      rules.forEach(([name,desc],i)=>{
        const y=-244+i*114;
        seal('壹贰叁肆'[i],-223,y+20,33);
        text(name,-164,y,34,ink,'left');
        text(desc,-164,y+47,25,tea,'left',null,0,'plain',430);
      });
      line(-250,197,250,197,'#a36a43',2);
      for(const [j,id] of ['hock','pork','ball','bone'].entries()){
        const x=-195+j*129;
        food(id,x-31,254,55);text(Stew.foods[id][1]+'克',x+30,258,22,tea,'center',null,0,'plain');
      }
      button('回锅边',0,352);
    });
  },
  hit(x,y){return Math.abs(x-CX)<200&&Math.abs(y-H/2-352)<56}
};
