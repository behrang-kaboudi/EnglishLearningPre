const path = require("path");
const fs = require("fs");
const config = require("config");
const Words = require("../../models/words/word.js");
const { wordStoryRules } = require("../../ai/rules/word-story.js");
const { emit } = require("../hub.js");
const { gptChat } = require("../../ai/model_runner/gpt.js");
const { baseRules } = require("../../ai/rules/base.js");
const { mixSentencesRules } = require("../../ai/rules/mix-sentence.js");
const { ankiRequest } = require("../../services/ankiConnect.js");
const { textToMP3_MetavoiceFA } = require("../../services/pollyTTS.js");
const { getAIAnswer, extractJSONFromText } = require("../../services/aiOllama");

// TODO: create const for prompts becasue it is used in many versions
const folderPath = path.resolve("public/audio/add1");
const persianFields = [
  "base_form",
  // "pos",
  "hint_to_select",
  "sentence_en",
  "meaning_fa",
  "meaning_visual",
  "example_meaning_fa",
  // "concept_explained",
  "keyWords",
  "mixed_sentence",
  "hint_sentence",
];
module.exports = function (router) {
  router.get("/addBase/", async (req, res) => {
    res.render(config.get("template") + "/page/words/addBase");
  });

  router.io.promptForFirst4Fields = async (data, ack, userData) => {
    ack({
      content: baseRules.generateBaseFor4,
    });
  };

  router.io.insertBase = async (data, ack, userData) => {
    let msg = data.data;
    let newWordsCount = await insertBase(msg);
    ack({
      content:
        "Input count: " + msg.length + ", New words added: " + newWordsCount,
    });
  };
};
async function insertBaseAnki1Word(word) {
  let basObj = getObjectFromFields(word);
  let ankiNote = createNoteForAnki(basObj);
  const result = await ankiRequest("addNote", { note: ankiNote });
  await handleTextToSpeech(basObj);
  await uploadMp3ToAnki(basObj);
}
// Insert Base
async function insertBase(words) {
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    let word = words[i];
    let added = await insertBase1Word(word);
    if (added) count++;
  }
  return count;
}
async function insertBase1Word(word) {
  let objToPut = trimAllFields(word);
  let hasWord = await ifDbHasWordBaseMeaning(objToPut);
  if (hasWord) return false;
  let dbWord = {
    base_form: objToPut.base_form,
    meaning_fa: objToPut.meaning_fa,
    sentence_en: objToPut.sentence_en,
    // pos: objToPut.pos,
    concept_explained: objToPut.concept_explained,
    // phonetic_us: objToPut.phonetic_us,
    // example_meaning_fa: objToPut.sentence_en_meaning_fa,
    // concept_explained_fa: objToPut.concept_explained_fa,
    typeOfWordInDb: "temp",
  };
  await Words.createWithTime(dbWord);
  return true;
}

////
async function promptForSameMeaning() {
  let wordInDb = await Words.findOne({
    meaning_fa_arrayStr: { $in: [null, ""] },
  }).lean();
  while (wordInDb) {
    let prompt = `
    یه شی بهت میدم شامل متن عبارت انگلیسی در فیلد 
    base_form و معانی فارسی در فیلد 
    meaning_fa
    معانی فارسی مقدار فیلد 
    base_form
   ممکنه شامل چندین معنی باشه  . تمام معانی رو جدا کن و در عناصر یک آرایه قرار بده و آرایه رو برگدرون
    تو باید معانی فارسی رو به صورت یه آرایه رشته‌ای درست برگردونی.
    هیچ توضیح اضافه‌ای نده.
    فرمت خروجی باید به صورت زیر باشه:
        خروجی:{
      "meaning_fa_arrayStr": ["معنی اول", "معنی دوم", "معنی سوم"]
      }
      -----------------------------------------------------------------
  = > دیتای تو برای ایجاد خروجی
  {
      "base_form": "${wordInDb.base_form}",
      "meaning_fa": "${wordInDb.meaning_fa}"
    }

    `;
    let ans = await getAIAnswer({ prompt: prompt.toString() });
    let jsonExtracted = extractJSONFromText(ans);
    await Words.updateOne(
      { _id: wordInDb._id },
      {
        meaning_fa_arrayStr: JSON.stringify(jsonExtracted.meaning_fa_arrayStr),
        meaning_fa_arrayStr_update_time: Date.now().toString(),
      }
    );
    wordInDb = await Words.findOne({
      meaning_fa_arrayStr: { $in: [null, ""] },
    }).lean();
  }
}
////// Helper Functions //////
function trimAllFields(word) {
  let objToPut = {};
  Object.entries(word).forEach(([key, value]) => {
    objToPut[key] = value.trim();
  });
  return objToPut;
}
async function ifDbHasWordBaseMeaning(word) {
  let wordsInDb = await Words.find({
    base_form: word.base_form.trim(),
  })
    .select(" meaning_fa")
    .lean();
  if (wordsInDb && wordsInDb.length > 0) {
    for (let i = 0; i < wordsInDb.length; i++) {
      let w = wordsInDb[i];
      if (normalize(w.meaning_fa) === normalize(word.meaning_fa)) {
        return true;
      }
    }
  }
  return false;
}
function normalize(st) {
  let s = st;
  s
    // حذف فاصله، نیم‌فاصله و کنترل‌های متنی
    .replace(/[\s\u200c\u200d\u200e\u200f]/g, "")
    // حذف اعراب و حرکات عربی
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    // یکسان‌سازی حروف عربی ↔ فارسی
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/إ|أ|ٱ/g, "ا")
    .replace(/ئ/g, "ی")
    .replace(/[إأٱآ]/g, "ا")
    // حذف کشیدگی
    .replace(/ـ/g, "")
    // نادیده گرفتن تفاوت حروف بزرگ و کوچک (برای ورودی‌های لاتین)
    .toLowerCase();
  return s;
}
////// Fields Functions ////
// setSentence_enS();
async function setSentence_enS() {
  const BATCH_SIZE = 20;
  const CONCURRENCY = 10;
  const safetyLimit = 3000;
  // const BATCH_SIZE = 2;
  // const CONCURRENCY = 2;
  // const safetyLimit = 0;
  let safety = 0;
  let skip = 0;
  try {
    while (true) {
      // 5 batch را یکجا می‌گیریم
      const batches = [];

      for (let i = 0; i < CONCURRENCY; i++) {
        const batch = await getManyWordForSentence_en(skip, BATCH_SIZE);
        skip += BATCH_SIZE;
        if (!batch || batch.length === 0) break;
        batches.push(batch);
      }

      if (batches.length === 0) break;

      // اجرای موازی ۵ batch
      await Promise.all(
        batches.map(async (batch) => {
          const itemsForGPT = batch.map((w) => w.data);

          const gptResults = await generateSentence_en_BATCH(itemsForGPT);

          // اعمال روی DB
          for (let i = 0; i < batch.length; i++) {
            await Words.updateFieldsWithTimeBy_id({
              _id: batch[i]._id,
              sentence_en: gptResults[i].sentence_en,
            });
            // console.log(
            //   `[add‌‌Base.js:208]`,
            //   batch[i],
            //   gptResults[i].sentence_en
            // );
          }

          safety += batch.length;
        })
      );

      if (safety >= safetyLimit) break;
    }
  } catch (err) {
    console.error("[setSentence_enS ERROR]", err);
  }
  async function generateSentence_en_BATCH(itemsArray) {
    let prompt = baseRules.getSentence_en_BATCH();
    prompt = prompt
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+$/gm, "")
      .trim();

    const itemString = JSON.stringify(itemsArray, null, 2);

    const gptAns = await gptChat({
      itemString,
      systemPrompt: prompt,
    });

    const gptObjs = extractJSONFromText(gptAns);

    if (!Array.isArray(gptObjs)) {
      throw new Error("GPT output is not an array");
    }

    if (gptObjs.length !== itemsArray.length) {
      throw new Error("GPT batch size mismatch");
    }

    return gptObjs;
  }
  async function getManyWordForSentence_en(skip, limit = 20) {
    const count = await Words.countDocuments({
      $or: [
        { sentence_en: null },
        { sentence_en: "" },
        { sentence_en: { $exists: false } },
      ],
    });
    console.log(
      `[add‌‌Base.js:259] Remaining words without sentence_en:`,
      count
    );
    const dbWords = await Words.find({
      $or: [
        { sentence_en: null },
        { sentence_en: "" },
        { sentence_en: { $exists: false } },
      ],
    })
      .limit(limit)
      .skip(skip)
      .lean();

    if (!dbWords || dbWords.length === 0) return null;

    return dbWords.map((w) => ({
      _id: w._id,
      data: {
        base_form: w.base_form,
        meaning_fa: w.meaning_fa,
        concept_explained: w.concept_explained,
      },
    }));
  }
}
