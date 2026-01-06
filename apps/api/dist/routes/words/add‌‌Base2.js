const path = require("path");
const fs = require("fs");
const config = require("config");
const Words = require("../../models/words/word.js");
const { wordStoryRules } = require("../../ai/rules/word-story.js");
const { emit } = require("../hub.js");
const { gptChat } = require("../../ai/model_runner/gpt.js");
const { baseRules } = require("../../ai/rules/base.js");
const { mixSentencesRules } = require("../../ai/rules/mix-sentence.js");
const {
  sentence_meaning_rules,
} = require("../../ai/rules/sentence_meaning.js");
const {
  first2IpaSet,
  getIpaThingFirstLetter,
} = require("../../models/words/ipa");
const {
  getAIAnswer,
  extractJSONFromText,
} = require("../../services/aiOllama.js");
const { count } = require("console");
const c = require("config");
const { getKeyWord } = require("../../models/words/ipa/convertors");

module.exports = function (router) {
  router.io.addBase2 = async (data, ack, userData) => {
    addBase2(data, ack, userData);
    ack({
      content: "Starting to add base2 words in background...",
    });
  };
  router.io.getIpaPromptAndData = async (data, ack, userData) => {
    let words = await getManyWordForMeaningIpa(100);
    if (!words || words.length === 0) {
      ack({
        content: "No words found needing meaning_fa_IPA.",
      });
      return;
    }
    let prompt = await getPromptForMeaningIpa();
    prompt +=
      `
    input count: ${words.length}  outPut count: ${words.length} 
    Yor Data =>
    ` + JSON.stringify(words, null, 2);
    // prompt +=
    //   `
    // input count: ${words.length}  outPut count: ${words.length} create output in 100 batches in each response. and for each batch, say the batch number like: Batch 1 of 10.
    // Yor Data =>
    // ` + JSON.stringify(words, null, 2);

    ack({
      content: prompt,
    });
  };
  router.io.putIpaDataInDatabase = async (data, ack, userData) => {
    let msg = data.data;
    words = JSON.parse(msg);
    let count = 0;
    for (let i = 0; i < words.length; i++) {
      let dbW = words[i];
      let inDbW = await Words.findOne({
        _id: dbW._id,
        meaning_fa: dbW.meaning_fa,
      }).lean();
      if (!inDbW) continue;
      let updated = await Words.updateFieldsWithTimeBy_id(dbW);
      count++;
    }

    ack({
      content: `${count} words updated successfully. from total ${words.length}`,
    });
  };
  router.io.get_sentenceMeaningPromptData = async (data, ack, userData) => {
    ack({
      content: await get_sentenceMeaningPromptData(),
    });
  };
  router.io.put_sentenceMeaningPromptData = async (data, ack, userData) => {
    let msg = data.data;
    let count = await putInDB(msg);
    ack({
      report: `${count.count} words updated successfully. from total ${count.wordsLength}`,
      // content: await get_sentenceMeaningPromptData(),
    });
  };
  router.io.auto_sentenceMeaningPromptData = async (data, ack, userData) => {
    const BATCH_SIZE = 1;
    while (true) {
      // 1. ساختن درخواست‌ها با skip متفاوت
      const tasks = Array.from({ length: BATCH_SIZE }, (_, i) =>
        get_sentenceMeaningPromptData(1, i)
      );
      const promptResults = await Promise.all(tasks);
      const validResults = promptResults.filter(
        (p) => p.words && p.words.length > 0
      );
      if (validResults.length === 0) {
        ack({ report: "No more words needing example_meaning_fa." });
        return;
      }
      const gptTasks = validResults.map((promptData) =>
        gptChat({
          itemString: JSON.stringify(promptData.words, null, 2),
          systemPrompt: promptData.prompt,
        })
      );
      const gptAnswers = await Promise.all(gptTasks);

      const dbTasks = gptAnswers.map((ans) => putInDB(ans));
      const dbResults = await Promise.all(dbTasks);
      const totalUpdated = dbResults.reduce(
        (sum, r) => sum + (r.count || 0),
        0
      );
      ack({
        report: `${totalUpdated} words updated successfully (batch size: ${BATCH_SIZE}). remaining words may is `,
      });
      //  console.log("[auto_sentenceMeaningPromptData] batch done");
    }
  };
};
async function addBase2(data, ack, userData) {
  const BATCH_SIZE = 10;
  const safetyLimit = 3000;
  let safety = 0;

  try {
    while (true) {
      let batch = await getManyWordForBase2(BATCH_SIZE);
      if (!batch || batch.length === 0) break;
      const results = await Promise.all(
        batch.map(async (w) => {
          return await generateBase2(w);
        })
      );
      // مرحله 3: استفاده از نتایج
      // results.forEach((res, index) => {
      //   console.log(`[wordStory] Completed item in batch index: ${index}`);
      // });
      safety += batch.length;
      if (safety > safetyLimit) break; // جلوگیری از حلقه بی‌نهایت
    }

    ack({ status: "done", processed: safety });
  } catch (err) {
    console.error("[createStory ERROR]", err);
    ack({ status: "error", error: err.message });
  }
}
async function getManyWordForBase2(limit = 5) {
  let dbWords = await Words.find({
    // draft_story_outputs: { $in: [null, ""] },
    typeOfWordInDb: "temp",
  })
    .limit(limit)
    .lean();
  if (!dbWords || dbWords.length === 0) return null;
  let wArray = [];
  for (let i = 0; i < dbWords.length; i++) {
    let w = {
      _id: dbWords[i]._id,
      data: {
        base_form: dbWords[i].base_form,
        meaning_fa: dbWords[i].meaning_fa,
        sentence_en: dbWords[i].sentence_en,
        concept_explained: dbWords[i].concept_explained,
      },
    };
    wArray.push(w);
  }
  return wArray;
}
async function generateBase2(word) {
  let prompt = baseRules.generateBaseFor7;
  prompt = prompt
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
  let item = JSON.stringify(word.data, null, 2);
  /********** */
  let gptAns = await gptChat({
    itemString: item,
    systemPrompt: prompt,
  });
  let gptObj = extractJSONFromText(gptAns);
  console.log(`[generateBase2] gptObj:`, item, gptObj);
  let dbW = {
    _id: word._id,
    concept_explained_fa: gptObj[0].concept_explained_fa,
    pos: gptObj[0].pos,
    example_meaning_fa: gptObj[0].sentence_en_meaning_fa,
    explanation_for_sentence_meaning:
      gptObj[0].explanation_for_sentence_meaning,
    fluency_weakness_criteria:
      gptObj[0].explanation_for_sentence_meaning +
      "\n " +
      gptObj[0].fluency_weakness_criteria +
      "\n" +
      gptObj[0].explanation_for_sentence_meaning,
    fluency_weakness: gptObj[0].fluency_weakness,
    phonetic_us: gptObj[0].phonetic_us,
    category: gptObj[0].category,
    learning_depth: gptObj[0].learning_depth,
    concept_bucket: gptObj[0].concept_bucket,
    typeOfWordInDb: "base",
  };

  let updated = await Words.updateFieldsWithTimeBy_id(dbW);
  return updated;
}

async function getManyWordForField(
  nullField,
  selectedFields,
  limit,
  phase = 0
) {
  const count = await Words.countDocuments({
    $or: [
      { [nullField]: null },
      { [nullField]: "" },
      { [nullField]: { $exists: false } },
    ],
  });
  console.log(`[add‌‌Base.js:259] Remaining words without [nullField]:`, count);
  if (count === 0) return null;
  let dbWords = await Words.find({
    $or: [
      { [nullField]: null },
      { [nullField]: "" },
      { [nullField]: { $exists: false } },
    ],
  })
    .skip(phase * limit)
    .limit(limit)
    .select(selectedFields)
    .lean();

  return { dbWords, count };
}
async function getPromptForMeaningIpa() {
  let prompt = `
Take an array of objects, each containing an "_id" and a Persian word or phrase.
For each item, output an array of objects with the same "_id" and same meaning_fa and its standard Persian IPA transcription (Tehrani-neutral) wrapped in / /, with no explanation. Use accurate phonemic mapping and vowel length (æ e o / iː uː ɑː), based on pronunciation, not spelling.

Input format:
[
  { "_id": "<id>", "meaning_fa": "<persian_word_or_phrase>" }
]

Output format:
[
  { "_id": "<id>", "meaning_fa": "<persian_word_or_phrase>", "meaning_fa_IPA": "<IPA>" }
]
  `;
  return prompt;
}
async function putInDB(dataString) {
  words = JSON.parse(dataString);
  console.log(`[add‌‌Base2.js:215]`, words);
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    let dbW = words[i];
    let inDbW = await Words.findOne({
      _id: dbW._id,
      base_form: dbW.base_form,
    }).lean();
    if (!inDbW) continue;
    let updated = await Words.updateFieldsWithTimeBy_id(dbW);
    count++;
  }
  return { count, wordsLength: words.length };
}
async function get_sentenceMeaningPromptData(limit, phase = 0) {
  let { dbWords, count } = await getManyWordForField(
    "example_meaning_fa",
    "_id base_form meaning_fa sentence_en",
    limit,
    phase
  );

  if (!dbWords || dbWords.length === 0) {
    return { words: null, prompt: null, count: 0 };
  }
  let prompt = sentence_meaning_rules.getBatch();
  prompt = prompt + "\n Your Data => \n";
  prompt = prompt
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
  return {
    words: dbWords,
    prompt,
    count,
  };
}
async function setFirstLetter() {
  let dbWords = await Words.find({
    $or: [
      { ["first_letter_en_hint"]: null },
      { ["first_letter_en_hint"]: "" },
      { ["first_letter_en_hint"]: { $exists: false } },
    ],
  })
    .select("_id base_form meaning_fa phonetic_us meaning_fa_IPA")
    .lean();
  for (let i = 0; i < dbWords.length; i++) {
    let w = dbWords[i];
    console.log(`[add‌‌Base2.js:310]`, w);
    let first_en = getIpaThingFirstLetter(w.phonetic_us).word.num;
    let first_fa = getIpaThingFirstLetter(w.meaning_fa_IPA).word.num;
    console.log(
      `[add‌‌Base2.js:310]`,
      w,
      getIpaThingFirstLetter(w.phonetic_us).word,
      getIpaThingFirstLetter(w.meaning_fa_IPA),
      first_en,
      first_fa
    );
    let updated = await Words.updateFieldsWithTimeBy_id({
      _id: w._id,
      first_letter_en_hint: first_en,
      first_letter_fa_hint: first_fa,
    });
    // break;
  }
}
// setFirstLetter();
function parseScoredTexts(input) {
  const matches = [...input.matchAll(/<<\s*([^>]+?)\s*>>/g)];

  const result = {
    score: null,
    items: [],
  };

  if (matches.length === 0) return result;

  matches.forEach((m, index) => {
    const value = m[1].trim();

    // اگر فقط درصد بود
    const onlyPercent = value.match(/^(\d+)\s*%$/);
    if (onlyPercent) {
      if (index === 0 && result.score === null) {
        result.score = Number(onlyPercent[1]);
      }
      return;
    }

    // درصد + متن
    const percentText = value.match(/^(\d+)\s*%\s*(.+)$/);
    if (percentText) {
      result.items.push({
        score: Number(percentText[1]),
        text: percentText[2],
      });
    }
  });
  return result;
}
function pickMostDivergentText(data, minDiff = 20) {
  if (!data || typeof data.score !== "number" || !Array.isArray(data.items)) {
    return null;
  }

  const baseScore = data.score;

  let bestItem = null;
  let maxDiff = -Infinity;

  for (const item of data.items) {
    if (typeof item.score !== "number") continue;

    const diff = baseScore - item.score;

    if (item.score < baseScore && diff > minDiff && diff > maxDiff) {
      maxDiff = diff;
      bestItem = item;
    }
  }

  return bestItem ? bestItem.text : null;
}

async function bestTranslate() {
  let dbWords = await Words.find({
    $or: [
      { ["best_translate"]: null },
      { ["best_translate"]: "" },
      { ["best_translate"]: { $exists: false } },
    ],
  })
    .select(
      "_id sentence_en fluency_weakness example_meaning_fa explanation_for_sentence_meaning"
    )
    .lean();
  let count = 0;
  for (let i = 0; i < dbWords.length; i++) {
    let w = dbWords[i];
    let parsed = parseScoredTexts(w.fluency_weakness);
    let best = pickMostDivergentText(parsed, 20);
    if (!best) continue;
    count++;
    let updated = await Words.updateFieldsWithTimeBy_id({
      _id: w._id,
      best_translate: best,
    });
  }
  console.log(`[add‌‌Base2.js:418]`, count);
}
// bestTranslate();

async function getManyWordFor(min, max) {
  let dbWords = await Words.find({
    learning_depth: { $gte: min, $lte: max },
  }).lean();
  console.log(`[add‌‌Base2.js:333]`, min, dbWords.length, dbWords[0]._id);
  return dbWords;
}
getManyWordFor(0.7, 100);
getManyWordFor(0.55, 0.7);
getManyWordFor(0.0, 0.55);
async function setKeyWords() {
  let dbWords = await Words.find({})
    .select("_id phonetic_us  meaning_fa_IPA")
    // .limit(10)
    .lean();
  for (let i = 0; i < dbWords.length; i++) {
    let w = dbWords[i];
    let key_en = getKeyWord(w.phonetic_us);
    let key_fa = getKeyWord(w.meaning_fa_IPA);
    // console.log(`[add‌‌Base2.js:432]`, w, key_en, key_fa);
    // console.log(`[add‌‌Base2.js:433]`, w);
  }
}
setKeyWords();
