'use strict';
// Loaded only on demand. The same shift resumes after returning.
manual={
  draw(){
    const y=Math.round(H/2)-212;
    rect(0,0,W,H,'#101027d4');windowFrame(24,y,336,424);
    text('摸鱼手册',192,y+39,24,sun);
    text('熬到下班，摸够目标秒数才算过关',192,y+73,15,milk);
    const notes=[
      ['单击切换','工作和摸鱼，一按就能换。'],
      ['注意动静','黄叹号是预警，还能得分。'],
      ['老板在看','红眼时摸鱼会涨怀疑，不计时长。'],
      ['装作很忙','没人盯着时，工作能降低怀疑。']
    ];
    for(let j=0;j<4;j++){
      const v=y+113+j*57;
      if(j===0)fish(62,v+8);
      if(j===1){circle(62,v+8,14,sun);text('!',62,v+9,22,ink)}
      if(j===2){circle(62,v+8,17,red);eye(62,v+8,false)}
      if(j===3)monitorIcon(62,v+8);
      text(notes[j][0],95,v,15,j===2?'#ff956d':mint,0,'left');
      text(notes[j][1],95,v+22,13,'#e1e4fb',0,'left');
    }
    text('怀疑值到 100% 就会被抓！',192,y+344,15,'#ffa46e');
    button(82,y+361,220,50,'#ffc344','#ffef9c','#cb6827');
    text('返回工位',192,y+384,18,ink);
  },
  hit(x,y){return Math.abs(x-192)<118&&Math.abs(y-H/2-174)<32}
};
