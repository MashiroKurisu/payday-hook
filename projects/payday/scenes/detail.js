'use strict';
detail={
  draw(y){
    txt('打工人图鉴',180,y+33,22,gold);
    let row=y+80;
    for(const k of ['envelope','cash','bonus','coffee','clock','pie','file']){
      const [name,value]=loot[k];
      c.save();c.translate(67,row);c.scale(.71,.71);drawItem(k);c.restore();
      txt(name,99,row,15,light,0,'left');
      const effect={coffee:g.stage.raise?'加速5秒 首笔+500':g.level?'回收加速 5 秒':'回收加速 8 秒',clock:g.level?'补2钩 +5秒':'时间 +5 秒',pie:'¥0 · 还很重',file:'扣除 ¥300'}[k];
      txt(effect||'+¥'+value,304,row,14,value<0?'#ff8177':value?gold:'#95e6db',0,'right');
      row+=43;
    }
    panel(81,y+363,198,51,'#ffb238','#ffed91');txt('返回工位',180,y+389,18,ink);
  }
};
