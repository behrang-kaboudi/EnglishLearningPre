const { express } = require("./mainRout");
const config = require("config");
const { Router } = require("express");
const hub = require("./hub");
const Test = require("../models/test/test");
const router = Router();
//pages
router.get("/test/", (req, res) => {
  res.render(config.get("template") + "/page/test/test");
});
router.io = {};
router.ioF = async function (data, ack, userData) {
  console.log("text message from ", data);
  if (!data) return;
  await router.io[data.signal](data.data, ack, userData);
};

router.io.test = async (data, ack, userData) => {
  // if (!userData || !userData.userName) return;
  //todo if allow
  console.log("text message from ", userData?.userName, ": ", data);
  let ans = await Test.findOrCreateByUserName("Behrang");
  console.log("Test record: ", ans);
  //  hub
  //    .in(userData.socket.id)
  //    .emit("chats", { root: "chat-" + data.id, data: chats });
  // ack();
};
module.exports = { path: "/test", router };
