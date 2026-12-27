'use strict';
MetroApp.mount('feed',{
  layout:view=>MetroLayout.layout(view,false),
  render(ctx,view,game,state) {
    MetroDraw.car(ctx,view,game,state);
    MetroDraw.sign(ctx,view,game,state,'线路图');
  },
  buttons(view,game) {
    return [view.route,...MetroApp.playButtons(view,game)];
  },
  onRoute(){ MetroApp.enterDetail(); }
});
