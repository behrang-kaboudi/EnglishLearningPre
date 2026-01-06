const { express } = require("./mainRout");
const config = require("config");
const { Router } = require("express");
const hub = require("./hub");
const Prompt = require("../models/word-prompts/prompt");
const router = Router();
//pages
router.get("/add-prompt", (req, res) => {
  res.render(config.get("template") + "/page/word-prompts/add-prompt", {
    title: "add-prompt",
  });
});
router.io = {};
router.ioF = async function (data, ack, userData) {
  if (!data) return;
  await router.io[data.signal](data.data, ack, userData);
};

router.io.addPrompt = async (data, ack, userData) => {
  let ans = await Prompt.insertNewPrompt(data);
  ack && ack(ans);
};
router.io.getPromptTitles = async (data, ack, userData) => {
  let ans = await Prompt.find(
    {},
    { field_name: 1, description: 1, category: 1 }
  );
  ack && ack(ans);
};
router.io.getPrompt = async (data, ack, userData) => {
  let ans = await Prompt.findOne({ _id: data._id });
  ack && ack(ans);
};
module.exports = { path: "/word-prompts", router };
