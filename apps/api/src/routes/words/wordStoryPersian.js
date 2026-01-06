const Words = require("../../models/words/word");
const {
  wordStoryRulesForPersian,
} = require("../../ai/rules/word-story-persian.js");
const { emit } = require("../hub");
const { gptChat } = require("../../ai/model_runner/gpt");
const {
  geminiAIChat,
  geminiAIChatCache,
} = require("../../ai/model_runner/gemini");

module.exports = function (router) {
  router.io.createStoryPersian = async (data, ack, userData) => {
    const BATCH_SIZE = 10;
    const safetyLimit = 3000;
    let safety = 0;
    ack({ content: "" });

    try {
      while (true) {
        let batch = await getManyWordForStory_Fa(BATCH_SIZE);
        if (!batch || batch.length === 0) break;
        // مرحله 2: اجرای هم‌زمان فقط همین batch
        const results = await Promise.all(
          batch.map(async (w) => {
            return await generateStoryChatPersian(w);
          })
        );

        // مرحله 3: استفاده از نتایج
        results.forEach((res, index) => {
          console.log(`[wordStory] Completed item in batch index: ${index}`);
        });

        safety += batch.length;
        if (safety > safetyLimit) break; // جلوگیری از حلقه بی‌نهایت

        console.log(`[wordStory] Total processed so far: ${safety}`);
      }

      ack({ status: "done", processed: safety });
    } catch (err) {
      console.error("[createStory ERROR]", err);
      ack({ status: "error", error: err.message });
    }
  };
};
async function generateStoryChatPersian(word) {
  let mainPrompt = wordStoryRulesForPersian.getStoryPromptForPersian();
  let item = JSON.stringify(word.data, null, 2);
  // let outPutObjForHistory = JSON.parse(item);
  // emit("wordLogs", { content: mainPrompt + item });

  mainPrompt = mainPrompt
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
  let gptAns = await gptChat({
    itemString: item,
    systemPrompt: mainPrompt,
  });
  gptAns = gptAns.replace("```json", "").replace("```", "").trim();
  // console.log(`[wordStoryPersian.js:75]`, newObjForRevise, word.data);
  let gptAnsObj = JSON.parse(gptAns);
  // outPutObjForHistory.gptAns1 = gptAnsObj;
  // let revisePrompt = wordStoryRulesForPersian.getNewSuggestions();
  // revisePrompt = revisePrompt
  //   .replace(/\r\n/g, "\n")
  //   .replace(/[ \t]+$/gm, "")
  //   .trim();
  // let newObjForRevise = {
  //   meaning_fa: word.data.meaning_fa,
  //   keyWords: word.data.keyWords,
  //   actor: word.data.actor,
  //   Rewritten_Story: gptAnsObj.Rewritten_Story,
  // };

  // let newObjForReviseStr = JSON.stringify(newObjForRevise, null, 2);

  // let gptAnsRevisedStr = await gptChat({
  //   itemString: newObjForReviseStr,
  //   systemPrompt: revisePrompt,
  // });
  // let ansRevisedObj = JSON.parse(gptAnsRevisedStr);
  // outPutObjForHistory.gptAns2 = ansRevisedObj;
  await Words.updateFieldByTime(
    word._id,
    "hint_sentence_fa",
    gptAnsObj.Rewritten_Story
  );
  // let dbWord = await Words.updateOne(
  //   { _id: word._id },
  //   {
  //     $set: {
  //       hint_sentence_outputs_fa: JSON.stringify(outPutObjForHistory, null, 2),
  //     },
  //   }
  // );

  // emit("wordLogs", {
  //   content: item + gptAns + revisePrompt + gptAnsRevisedStr,
  // });
  emit("wordLogs", {
    content: gptAns,
  });
  // console.log(`[wordStory.js:292]`, gptAns, word, dbWord);

  return word;
}

async function getManyWordForStory_Fa(limit = 5) {
  let dbWords = await Words.find({
    // draft_story_outputs: { $in: [null, ""] },
    hint_sentence_fa: { $in: [null, ""] },
    hint_sentence: { $nin: [null, ""] },
  })
    .limit(limit)
    .select("_id meaning_fa keyWords actor hint_sentence")
    .lean();
  if (!dbWords || dbWords.length === 0) return null;
  let wArray = [];
  for (let i = 0; i < dbWords.length; i++) {
    let w = {
      _id: dbWords[i]._id.toString(),
      //   base_form: dbWords[i].base_form,
      data: {
        meaning_fa: dbWords[i].meaning_fa,
        keyWords: dbWords[i].keyWords,
        actor: dbWords[i].actor,
        hint_sentence: dbWords[i].hint_sentence,
      },
    };
    wArray.push(w);
  }
  return wArray;
}

function generateJudgePrompt() {
  let prompt = wordStoryRulesForPersian.getStoryPrompt();
  prompt = judgeRule + "\n " + prompt + "\n";
  return prompt;
}
function generateNewSuggestionPrompt() {
  let prompt = wordStoryRulesForPersian.getStoryPrompt();
  prompt = newSuggestion + "\n " + prompt + "\n";
  return prompt;
}
