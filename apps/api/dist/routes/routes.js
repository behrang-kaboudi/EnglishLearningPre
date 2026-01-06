const list = [
  //   require('./webhook'),
  require("./mainRout"),
  require("./sabet"),
  require("./tool"),
  require("./static"),
  require("./user"),
  require("./admin"),
  require("./words"),
  require("./word-prompts"),
  require("./ipa"),
  // legacy routes that depended on removed models have been dropped
];

if (process.env.NODE_ENV !== "production") {
  list.push(require("./test"));
}
// app.get('/livegames/', (req, res) => {
//   res.render(config.get('template') + '/page/game/games/liveGames', {
//
//   });
// });
// فقط برای dev هشدار بده
//todo study why
// try {
//   require('./_dev-check').warnIfUnregistered(list);
// } catch {}
module.exports = list;
