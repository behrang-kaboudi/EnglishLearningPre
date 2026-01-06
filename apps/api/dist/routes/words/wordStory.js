const fs = require("fs");
const path = require("path");
const config = require("config");
const Words = require("../../models/words/word");

const { getAIAnswer } = require("../../services/aiOllama");
const {
  prompts,
  promptsForHintSentence,
  promptsForHintSentencesStoryWithActor,
} = require("../../services/prompts");
const { wordStoryRules } = require("../../ai/rules/word-story");
const { emit } = require("../hub");
const { runLocalModel } = require("../../ai/model_runner/runLocalModel");
const { gptChat } = require("../../ai/model_runner/gpt");
const {
  geminiAIChat,
  geminiAIChatCache,
} = require("../../ai/model_runner/gemini");

// TODO: create const for prompts becasue it is used in many versions
const mainRule = wordStoryRules.main.v2;
const topSamples = wordStoryRules.topSamples.v1;
const judgeRule = wordStoryRules.judge.v1;
const newSuggestion = wordStoryRules.newSuggestions.v1;

module.exports = function (router) {
  router.get("/wordStory/", async (req, res) => {
    res.render(config.get("template") + "/page/words/wordStory");
  });
  router.io.createStory = async (data, ack, userData) => {
    const BATCH_SIZE = 10;
    const safetyLimit = 3000;
    let safety = 0;

    try {
      while (true) {
        // مرحله 1: ساختن یک batch شامل 5 مورد
        let batch = await getManyWordForStory(BATCH_SIZE);

        // اگر batch خالی بود → همه چیز تمام شده
        if (!batch || batch.length === 0) break;

        // مرحله 2: اجرای هم‌زمان فقط همین batch
        const results = await Promise.all(
          batch.map(async (w) => {
            return await generateStoryChat(w);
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
  router.io.storyVersion6 = async (data, ack, userData) => {
    const BATCH_SIZE = 10;
    const safetyLimit = 3000;
    let safety = 0;

    try {
      while (true) {
        // مرحله 1: ساختن یک batch شامل 5 مورد
        let batch = await getManyWordForStory(BATCH_SIZE);

        // اگر batch خالی بود → همه چیز تمام شده
        if (!batch || batch.length === 0) break;

        // مرحله 2: اجرای هم‌زمان فقط همین batch
        const results = await Promise.all(
          batch.map(async (w) => {
            return await generateStoryChatV6(w);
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
  router.io.getSampleData = async (data, ack, userData) => {
    let samples = [
      {
        _id: "ldfsjorsjjhars;z",
        base_form: "sprint",
        meaning_fa: "دورهٔ کوتاه و فشردهٔ کار",
        keyWords: {
          symbol: "سِپَر",
          actor: "یک دوندهٔ حرفه‌ای",
        },
        actor: "یک دوندهٔ حرفه‌ای",
        hint_sentence:
          "یک دوندهٔ حرفه‌ای با دیدن سپر در مسیرش، سرعتش را افزایش داد تا از موانع عبور کند و به موقع به خط پایان برسد و دورهٔ کوتاه و فشردهٔ کار خود را کامل کند.",
      },
      {
        _id: "asdkjfhaskjdfh",
        base_form: "glide",
        meaning_fa: "سر خوردن آرام و یکنواخت",
        keyWords: {
          symbol: "بال پرنده",
          actor: "یک خلبان ماهر",
        },
        actor: "یک خلبان ماهر",
        hint_sentence:
          "یک خلبان ماهر با دیدن بال پرنده در آسمان، هواپیمایش را به آرامی هدایت کرد تا سر خوردن آرام و یکنواختی را تجربه کند.",
      },
    ];

    ack({ type: "hint", data: samples });
  };
  router.io.updateHintSentenceFileAndDB = async (data, ack, userData) => {
    let word = data.data;
    console.log(`[wordStory.js:142]`, word);
    let sampleObj = {
      base_form: word.base_form,
      meaning_fa: word.meaning_fa,
      keyWords: word.keyWords,
      actor: word.actor,
    };
    let hint = word.hint_sentence;
    // if (
    //   word.hint_sentence_corrected &&
    //   word.hint_sentence_corrected.trim() !== ""
    // ) {
    //   hint = word.hint_sentence_corrected;

    //   let pat = path.join(
    //     __dirname,
    //     "../../../src/ai/rules/samples/word-story-hint-sentences.txt"
    //   );
    //   fs.appendFileSync(
    //     pat,
    //     JSON.stringify(sampleObj, null, 2) +
    //       "\n" +
    //       JSON.stringify({ hint_sentence: hint }, null, 2) +
    //       "\n ------------------------------------------------------------\n"
    //   );
    // }
    let find = await Words.findOne({ _id: word._id });
    if (find) {
      let up = await Words.updateFieldByTime(word._id, "hint_sentence", hint);
      //   console.log(`[wordStory.jsx:61]`, up);
    }
    ack({ status: "received" });
  };

  //   router.io.createHintStory = async (data, ack, userData) => {
  //     const BATCH_SIZE = 10;
  //     const safetyLimit = 3000;
  //     let safety = 0;

  //     try {
  //       while (true) {
  //         // مرحله 1: ساختن یک batch شامل 5 مورد
  //         let batch = await getManyWordForHintStory(BATCH_SIZE);
  //         // اگر batch خالی بود → همه چیز تمام شده
  //         if (!batch || batch.length === 0) break;
  //         emit("wordLogs", {
  //           content: `[wordStory] Starting new batch of size: ${batch.length} `,
  //         });

  //         // مرحله 2: اجرای هم‌زمان فقط همین batch
  //         const results = await Promise.all(
  //           batch.map(async (w) => {
  //             return await generateHintStoryChat(w);
  //           })
  //         );

  //         // مرحله 3: استفاده از نتایج
  //         results.forEach((res, index) => {
  //           console.log(`[wordStory] Completed item in batch index: ${index}`);
  //         });

  //         safety += batch.length;
  //         if (safety > safetyLimit) break; // جلوگیری از حلقه بی‌نهایت

  //         console.log(`[wordStory] Total processed so far: ${safety}`);
  //       }

  //       ack({ status: "done", processed: safety });
  //     } catch (err) {
  //       console.error("[createStory ERROR]", err);
  //       ack({ status: "error", error: err.message });
  //     }
  //   };
};
function createObjFromAnswer(gptAns) {
  gptAns = gptAns.replace("```json", "").replace("```", "").trim();
  let gptAnsObj = JSON.parse(gptAns);
  return gptAnsObj;
}
function sanitizeString(str) {
  return str
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
}
async function generateStoryChat(word) {
  let mainPrompt = wordStoryRules.getStoryPrompt();
  let item = JSON.stringify(word.data, null, 2);
  let outPutObjForHistory = JSON.parse(item);
  mainPrompt = mainPrompt
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
  let gptAns = await gptChat({
    itemString: item,
    systemPrompt: mainPrompt,
  });
  gptAns = gptAns.replace("```json", "").replace("```", "").trim();
  let gptAnsObj = JSON.parse(gptAns);
  outPutObjForHistory.gptAns1 = gptAnsObj;
  word.data.hint_sentence = gptAnsObj.hint_sentence;
  item = JSON.stringify(word.data, null, 2);
  let correctnessPrompt = wordStoryRules.getCorrectionPrompt();
  correctnessPrompt = correctnessPrompt
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
  let gptCorrection = await gptChat({
    itemString: item,
    systemPrompt: correctnessPrompt,
  });
  //   let gptNewSuggestionObj = JSON.parse(gptAns);
  emit("wordLogs", {
    content: item + "\n" + gptCorrection,
  });
  let gptCorrectionObj = JSON.parse(gptCorrection);
  outPutObjForHistory.gptAns2 = gptCorrectionObj;
  await Words.updateFieldByTime(
    word._id,
    "hint_sentence",
    gptCorrectionObj.hint_sentence
  );

  await Words.updateOne(
    { _id: word._id },
    { hint_sentence_outputs: JSON.stringify(outPutObjForHistory, null, 2) }
  );
  //   console.log(
  //     `[wordStory.js:195]`,
  //     item,
  //     gptAns,
  //     gptCorrection
  //   );

  return word;
}
async function V6Prompts() {
  let main = await wordStoryRules.getStoryPromptV6();
  main = sanitizeString(main);
  let judge = wordStoryRules.judge.v3; //+ "\n " //+ main + "\n";
  judge = sanitizeString(judge);
  let newSuggestion = wordStoryRules.newSuggestions.v3; //+ "\n " + main + "\n";
  let correction = wordStoryRules.correction.v2;
  return { main, judge, newSuggestion, correction };
}
async function generateStoryChatV6(word) {
  let prompts = await V6Prompts();
  let item = JSON.stringify(word.data, null, 2);
  /********** */
  let gptAns = await gptChat({
    itemString: item,
    systemPrompt: prompts.main,
  });
  // let gptJudge1 = await gptChat({
  //   itemString: item + "\n Story: \n" + gptAns,
  //   systemPrompt: prompts.judge,
  // });
  // let gptNewSuggestion1 = await gptChat({
  //   itemString: gptAns + " The judgement is:  " + gptJudge1,
  //   systemPrompt: prompts.newSuggestion,
  // });
  let gptCorrection = await gptChat({
    itemString: item + "\n Suggested Story: \n" + gptAns,
    systemPrompt: prompts.correction,
  });
  //   emit("wordLogs", {
  //     content:
  //       gptAns +
  //       "\n Judgment 1: \n" +
  //       gptJudge1 +
  //       "\n New Suggestion 1: \n" +
  //       gptNewSuggestion1 +
  //       "\n Correction: \n" +
  //       gptCorrection,
  //   });
  //   let gptJudge2 = await gptChat({
  //     itemString: item + "\n " + gptNewSuggestion1 + "\n ",
  //     systemPrompt: prompts.judge,
  //   });
  //   let gptNewSuggestion2 = await gptChat({
  //     itemString: gptNewSuggestion1 + " The judgement is:  " + gptJudge2,
  //     systemPrompt: prompts.newSuggestion,
  //   });
  /********** */
  //   let gptAns = await runLocalModel(prompts.main + "\n " + item);
  //   console.log(`[wordStory.js:306]`, gptAns);
  //   let gptJudge1 = await runLocalModel(
  //     prompts.judge + "\n " + item + "\n " + gptAns + "\n "
  //   );
  //   console.log(`[wordStory.js:310]`, gptJudge1);
  //   let gptNewSuggestion1 = await runLocalModel(
  //     prompts.newSuggestion +
  //       "\n " +
  //       item +
  //       gptAns +
  //       " The judgement is:  " +
  //       gptJudge1
  //   );
  //   console.log(`[wordStory.js:319]`, gptNewSuggestion1);
  //   let gptJudge2 = await runLocalModel(
  //     prompts.judge + "\n " + item + "\n " + gptNewSuggestion1 + "\n "
  //   );
  //   console.log(`[wordStory.js:324]`, gptJudge2);
  //   let gptNewSuggestion2 = await runLocalModel(
  //     prompts.newSuggestion +
  //       prompts.newSuggestion +
  //       "\n " +
  //       item +
  //       " " +
  //       gptAns +
  //       " The judgement is:  " +
  //       gptJudge2
  //   );
  //   console.log(`[wordStory.js:333]`, gptNewSuggestion2);
  /********** */
  let gptAnsObj = createObjFromAnswer(gptAns);
  //   let gptJudgeObj1 = createObjFromAnswer(gptJudge1);
  // let gptNewSuggestionObj1 = createObjFromAnswer(gptNewSuggestion1);
  let gptCorrectionObj = createObjFromAnswer(gptCorrection);

  //   let gptJudgeObj2 = createObjFromAnswer(gptJudge2);

  let outPutObj = {
    _id: word._id,
    base_form: word.data.base_form,
    meaning_fa: word.data.meaning_fa,
    keyWords: word.data.keyWords,
    actor: word.data.actor,
    hint_sentence: gptCorrectionObj.hint_sentence,
    hint_sentence1: gptAnsObj.hint_sentence,
    // hint_sentence_judgement1: gptJudge1,
    // hint_sentence2: gptAnsObj.hint_sentence,
    // hint_sentence_judgement2: gptJudge2,
  };
  emit("wordLogs", {
    content: JSON.stringify(outPutObj, null, 2),
  });
  //   emit("wordLogs", {
  //     content: item + "\n" + gptCorrection,
  //   });
  //   let gptCorrectionObj = JSON.parse(gptCorrection);
  //   outPutObjForHistory.gptAns2 = gptCorrectionObj;
  //   await Words.updateFieldByTime(
  //     word._id,
  //     "hint_sentence",
  //     word.data.hint_sentence
  //   );

  //   await Words.updateOne(
  //     { _id: word._id },
  //     { hint_sentence_outputs: JSON.stringify(outPutObjForHistory, null, 2) }
  //   );
  //   console.log(
  //     `[wordStory.js:195]`,
  //     item,
  //     gptAns,
  //     gptCorrection
  //   );
  await Words.updateFieldByTime(
    word._id,
    "hint_sentence",
    outPutObj.hint_sentence
  );
  return word;
}
// async function generateStoryChat(word) {
//   let mainPrompt = wordStoryRules.getStoryPrompt();
//   let item = JSON.stringify(word.data, null, 2);
//   mainPrompt = mainPrompt
//     .replace(/\r\n/g, "\n")
//     .replace(/[ \t]+$/gm, "")
//     .trim();
//   let gptAns = await gptChat({
//     itemString: item,
//     systemPrompt: mainPrompt,
//   });
//   emit("wordLogs", { content: mainPrompt + item });
//   gptAns = gptAns.replace("```json", "").replace("```", "").trim();
//   let judgePrompt = generateJudgePrompt();
//   let geminiPrompt = item + "\n " + gptAns + "\n ";
//   let geminiJudge = await geminiAIChatCache({
//     itemString: geminiPrompt,
//     systemPrompt: judgePrompt,
//     cacheName: "judgePrompt",
//   });
//   emit("wordLogs", { content: geminiPrompt + judgePrompt });
//   geminiJudge = geminiJudge.replace("```json", "").replace("```", "").trim();

//   let newSuggestionPrompt = generateNewSuggestionPrompt();
//   newSuggestionPrompt = newSuggestionPrompt
//     .replace(/\r\n/g, "\n")
//     .replace(/[ \t]+$/gm, "")
//     .trim();
//   let gptItem = `${item} ${gptAns} The judgement is:  ${geminiJudge}`;
//   let gptNewSuggestion = await gptChat({
//     itemString: gptItem,
//     systemPrompt: newSuggestionPrompt,
//   });
//   gptNewSuggestion = gptNewSuggestion
//     .replace("```json", "")
//     .replace("```", "")
//     .trim();
//   emit("wordLogs", { content: newSuggestionPrompt + gptNewSuggestion });
//   gptNewSuggestionObj = JSON.parse(gptNewSuggestion);
//   // w.
//   await Words.updateOne(
//     { _id: word._id },
//     { hint_sentence: gptNewSuggestionObj.Draft_Story }
//   );
//   console.log(
//     `[wordStory.js:195]`,
//     gptAns,
//     geminiJudge,
//     gptNewSuggestion,
//     word
//   );

//   return word;
// }

async function getManyWordForStory(limit = 5) {
  let dbWords = await Words.find({
    // draft_story_outputs: { $in: [null, ""] },
    hint_sentence: { $in: [null, ""] },
  })
    .limit(limit)
    .select("_id base_form meaning_fa keyWords actor ")
    .lean();
  if (!dbWords || dbWords.length === 0) return null;
  let wArray = [];
  for (let i = 0; i < dbWords.length; i++) {
    // let ipa = first2IpaSet(dbWords[i].phonetic_us);
    let w = {
      _id: dbWords[i]._id,

      data: {
        base_form: dbWords[i].base_form,
        meaning_fa: dbWords[i].meaning_fa,
        keyWords: dbWords[i].keyWords,
        actor: dbWords[i].actor,
      },
    };

    wArray.push(w);
  }
  return wArray;
}

function generateJudgePrompt() {
  let prompt = wordStoryRules.getStoryPrompt();
  prompt = judgeRule + "\n " + prompt + "\n";
  return prompt;
}
function generateNewSuggestionPrompt() {
  let prompt = wordStoryRules.getStoryPrompt();
  prompt = newSuggestion + "\n " + prompt + "\n";
  return prompt;
}
