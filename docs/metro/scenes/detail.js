'use strict';
MetroApp.mount('detail',{
  layout:view=>MetroLayout.layout(view,true),
  render(ctx,view,game,state) {
    MetroDraw.car(ctx,view,game,state);
    MetroDraw.sign(ctx,view,game,state,state.host?'全程':'收起');
    MetroDraw.stationNames(ctx,view,game);
  },
  buttons(view,game) {
    const active=MetroApp.playButtons(view,game);
    return MetroApp.host?active:[view.route,...active];
  },
  onRoute(){ MetroApp.returnFeed(); }
});
