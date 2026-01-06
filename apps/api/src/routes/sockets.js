// src/sockets/index.js
// const attachAuth = require('./auth');
const { router: userRout } = require("./user");
const { router: adminRout } = require("./admin");
const { router: testRout } = require("./test");
const { router: words } = require("./words");
const { router: ipaRouter } = require("./ipa");
const { router: wordPromptsRouter } = require("./word-prompts");
const { setUserObjFromCookies } = require("./middlewares/setReqUser");
let ioRouts = new Map();
ioRouts.set("test", testRout);
ioRouts.set("words", words);
ioRouts.set("ipa", ipaRouter);
ioRouts.set("word-prompts", wordPromptsRouter);
module.exports = function registerSocketHandlers(io) {
  io.use(attachAuth);
  io.on("connection", (socket) => {
    for (let [r, rout] of ioRouts) {
      socket.on(r, async function (data, ack) {
        await rout.ioF(data, ack, socket.data.user);
      });
    }

    socket.on("search", function (q, ack) {
      userRout.io.getUsersFromDbWhithPublicData(q).then((answers) => {
        ack && ack(answers);
      });
    });

    socket.on("userPubData", function (u, ack) {
      userRout.io.getUserPublicData(u).then((answers) => {
        ack && ack(answers);
      });
    });

    // staticPages
    socket.on("creatStaticPage", async function (data, ack) {
      let ans = await adminRout.io.creatStaticPage(data);
      ack && ack(data);
    });

    socket.on("editStaticPage", async function (data, ack) {
      let ans = await adminRout.io.editStaticPage(data);
      ack && ack(data);
    });
    socket.on("joinRoom", function (room, ack) {
      socket.join(room);
      if (ack) ack();
    });

    socket.on("leaveRoom", function (data, ack) {
      let roomName = roomNameMaker(data);
      socket.leave(roomName);
    });
  });
};
function attachAuth(socket, next) {
  const cookies = socket.handshake?.headers?.cookie || "";
  const u = setUserObjFromCookies(cookies);
  socket.data.user = u ? { ...u, login: true } : { login: false };

  if (socket.data.user.login) {
    socket.join(`user-${socket.data.user.userName}`);
  }
  next();
}
function roomNameMaker(obj) {
  let name = JSON.stringify(obj);
  return name;
}
