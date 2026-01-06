const { reArrange, ankiRequest } = require("../services/ankiConnect");
const crypto = require("crypto");
const config = require("config");
const Words = require("../models/words/word");
const {
  first2IpaSet,
  getIpaThingFirstLetter,
  findWordByNumGlobal,
  wordsBySound,
} = require("../models/words/ipa");
const { getAIAnswer, extractJSONFromText } = require("../services/aiOllama");
const { mixSentencesRules } = require("../ai/rules/mix-sentence");
const { setValidatePrompt } = require("../services/prompts");
const { Router } = require("express");
const { emit, to } = require("./hub");
const os = require("os");
const { ipaMap2 } = require("../models/words/ipa/ipaKeyWords2");
const {
  textToMP3,
  textToMP3_MetavoiceFA,
  generateSpeechFromMixedText,
} = require("../services/pollyTTS.js");
const fs = require("fs");
const path = require("path");

const { geminiAIChatCache } = require("../ai/model_runner/gemini");
const { all, get } = require("axios");
const { gptChat } = require("../ai/model_runner/gpt");

/**
 * ارسال درخواست به AnkiConnect با هندل کامل خطاها و retry محدود فقط برای خطاهای شبکه‌ای
 */

const router = Router();
router.io = {};
const wordStory = require("./words/wordStory");
const wordStoryPersian = require("./words/wordStoryPersian");
const add1 = require("./words/add1");

const addBase = require("./words/add‌‌Base");
const addBase2 = require("./words/add‌‌Base2");
const e = require("express");
wordStory(router);
wordStoryPersian(router);
add1(router);
addBase(router);
addBase2(router);
router.get("/ankiManager/", async (req, res) => {
  res.render(config.get("template") + "/page/words/ankiManager");
});

router.ioF = async function (data, ack, userData) {
  if (!data) return;
  console.log(`[words.js:47]`, data.signal);
  await router.io[data.signal](data, ack, userData);
};

router.io.updateHintToSelectForWords = async (data, ack, userData) => {
  // یک شی دریافت میکند با نام ویزگی  wordsToPutInDb
  while (true) {
    let word = await Words.findOne({
      hint_to_select: { $in: [null, ""] },
    }).lean();
    if (!word) break;
    word.hint_to_select =
      "Second Letter is `" + word.base_form[1].toUpperCase() + "`";
    await Words.updateOne(
      { _id: word._id },
      { hint_to_select: word.hint_to_select }
    );
  }
};

router.io.getMultipleMeaning = async function getMultipleMeaning(
  data,
  ack,
  userData
) {
  ack({ content: "Deleted count: " });
};

async function uploadMp3ToAnki() {
  const folderPath = path.resolve("public/audio/pre");
  const files = fs.readdirSync(folderPath);
  for (const file of files) {
    if (!file.endsWith(".mp3")) continue;
    const filePath = path.join(folderPath, file);
    const fileData = fs.readFileSync(filePath);
    const base64 = fileData.toString("base64");
    const result = await ankiRequest("storeMediaFile", {
      filename: file,
      data: base64,
    });
  }
}
// uploadMp3ToAnki();

async function updateActor() {
  let dbWords = await Words.find({
    // actor: { $in: [null, ""] },
  })
    // .limit(1)
    .select("phonetic_us")
    .lean();
  for (let i = 0; i < dbWords.length; i++) {
    let ipa = first2IpaSet(dbWords[i].phonetic_us);
    console.log(`[words.js:137]`, ipa);
    await Words.updateOne(
      { _id: dbWords[i]._id },
      { actor: ipa.actor, symbol: ipa.keyWords.symbol }
    );
  }
}
// updateActor();

////// Anki Related Functions
async function addNotesBatchToAnki(notesArray) {
  // همه‌ی نوت‌ها را به فرمت مورد انتظار AnkiConnect آماده می‌کنیم
  const notes = notesArray.map((item) => {
    let fieldObj = {
      //1
      anki_link_id: item._id.toString() || "",
      //2
      base_form: item.base_form
        ? `${item.base_form} [sound:${item._id}_base_form.mp3]`
        : "",
      //3
      phonetic_us: item.phonetic_us || "",
      //4
      pos: item.pos ? `${item.pos} [sound:${item._id}_pos.mp3]` : "",
      //5
      meaning_fa: item.meaning_fa
        ? `${item.meaning_fa} [sound:${item._id}_meaning_fa.mp3]`
        : "",
      //6
      concept_explained: item.concept_explained
        ? `${item.concept_explained} [sound:${item._id}_concept_explained.mp3]`
        : "",
      //7
      concept_explained_fa: item.concept_explained_fa
        ? `${item.concept_explained_fa} [sound:${item._id}_concept_explained_fa.mp3]`
        : "",
      //8
      sentence_en: item.sentence_en
        ? `${item.sentence_en} [sound:${item._id}_sentence_en.mp3]`
        : "",
      //9
      example_meaning_fa: item.example_meaning_fa
        ? `${item.example_meaning_fa} [sound:${item._id}_example_meaning_fa.mp3]`
        : "",
      //10
      explanation_for_sentence_meaning: item.explanation_for_sentence_meaning
        ? `${item.explanation_for_sentence_meaning}`
        : "",
      //11
      best_translate: item.best_translate ? `${item.best_translate}` : "",
      //12
      mixed_sentence: item.mixed_sentence
        ? `${item.mixed_sentence} [sound:${item._id}_mixed_sentence.mp3]`
        : "",
      //13 ???
      //14 ???
      //15
      hint_to_select_letters:
        item.base_form.length.toString() +
        `[sound:${(item.base_form.length * 100).toString()}.mp3]`,
      //16
      back_side_ok: item.learning_depth > 0.75 ? `1` : "",
    };
    let en = findWordByNumGlobal(item.first_letter_en_hint);
    fieldObj.first_letter_en_hint =
      en.fa + " " + " [sound:" + en.num + "_" + en.pinglish + ".mp3]";
    let fa = findWordByNumGlobal(item.first_letter_fa_hint);
    fieldObj.first_letter_fa_hint =
      fa.fa + " " + " [sound:" + fa.num + "_" + fa.pinglish + ".mp3]";

    return {
      deckName: "TempFor1WordsForNewStudy", // نام دک را مطابق تنظیماتت بگذار
      modelName: "Meta-LEX-vR9", // نام مدل در انکی
      fields: fieldObj,
      options: {
        allowDuplicate: false,
      },
      // tags: ["auto-added"],
      // audio: [], // در صورت نیاز می‌توانی صوت اضافه کنی
    };
  });

  try {
    const canAdd = await ankiRequest("canAddNotes", { notes });

    const filtered = notes.filter((n, i) => canAdd[i]);
    console.log(
      `[words.js:206] canAdd`,
      canAdd,
      notes,
      filtered.length,
      notes.length
    );

    const result = await ankiRequest("addNotes", { notes: filtered });
    // const result = await ankiRequest("addNotes", { notes });
    console.log("✅ تمام نوت‌ها ارسال شدند.");
    console.log(result); // آرایه‌ای از IDها یا null برای هر نوت
    return result;
  } catch (err) {
    console.error("❌ خطا در افزودن دسته‌ای نوت‌ها:", err.message);
  }
}
async function updateHintSentence(name = "") {
  //fa or empty for en
  let fieldName = name === "fa" ? "hint_sentence_fa" : "hint_sentence";
  let updateTimeFieldName =
    name === "fa"
      ? "hint_sentence_fa_update_time"
      : "hint_sentence_update_time";
  const result = await ankiRequest("findNotes", {
    query: `note:"Meta-LEX-vR9"`,
  });

  let notesInfo = await ankiRequest("notesInfo", { notes: result });
  for (let i = 0; i < notesInfo.length; i++) {
    const n = notesInfo[i];
    let id = n.fields.anki_link_id.value;
    let w = await Words.findOne({ _id: id })
      .select(` ${fieldName} ${updateTimeFieldName}  `)
      .lean();
    let updateTime = w[updateTimeFieldName]
      ? parseInt(w[updateTimeFieldName])
      : 1;
    // console.log(`[words.js:236]`, w);
    let newValue = w[fieldName]
      ? `${w[fieldName]} [sound:${id}__${fieldName}_${updateTime}.mp3]`
      : "";
    let stat = await ankiRequest("updateNoteFields", {
      note: {
        id: n.noteId,
        fields: {
          [fieldName]: newValue,
        },
      },
    });
    // console.log(`[words.js:214]`, stat);
    // if (!stat) return;
  }
  console.log(`[words.js:260] hint sentence updated for notes`);
  return result; // آرایهٔ Note IDها
}
// updateHintSentence();
// updateHintSentence("fa");
async function updateConcept(name = "") {
  //fa or empty for en
  let fieldName = name === "fa" ? "concept_explained_fa" : "concept_explained";
  const result = await ankiRequest("findNotes", {
    query: `note:"Meta-LEX-vR9"`,
  });

  let notesInfo = await ankiRequest("notesInfo", { notes: result });
  for (let i = 0; i < notesInfo.length; i++) {
    const n = notesInfo[i];
    let id = n.fields.anki_link_id.value;

    let w = await Words.findOne({ _id: id }).select(` ${fieldName} `).lean();
    if (!w || !w[fieldName] || w[fieldName].trim() === "") continue;
    // console.log(`[words.js:236]`, w);
    let newValue = w[fieldName]
      ? `${w[fieldName]} [sound:${id}_${fieldName}.mp3]`
      : "";
    let stat = await ankiRequest("updateNoteFields", {
      note: {
        id: n.noteId,
        fields: {
          [fieldName]: newValue,
        },
      },
    });
    // console.log(`[words.js:214]`, stat);
    // if (!stat) return;
  }
  console.log(`[words.js:260] hint sentence updated for notes`);
  return result; // آرایهٔ Note IDها
}
// updateConcept("fa");
async function updateConceptsInDb() {
  let correctnessPrompt = "";
  const BATCH_SIZE = 10;
  const safetyLimit = 3000;
  let safety = 0;
  try {
    while (true) {
      // مرحله 1: ساختن یک batch شامل 10 مورد
      let batch = await Words.find({
        concept_explained_fa: { $in: [null, ""] },
      })
        .limit(BATCH_SIZE)
        .select("base_form sentence_en meaning_fa")
        .lean();
      // اگر batch خالی بود → همه چیز تمام شده
      if (!batch || batch.length === 0) break;
      // مرحله 2: ساختن prompt برای batch
      let batchPrompt =
        "Create a JSON array of objects for concept_explained_fa field based on the following data. Each object should have 'concept_explained_fa' as a short Persian label (maximum 6 words) expressing the core meaning of the base_form in this specific sense/usage based on sentence_en and meaning_fa. write the concept in the way we can use it for different sentences not only for this spesefic sentence.Some how this is the difinition of the base_form \n\n";
      batch.forEach((w, index) => {
        batchPrompt += `Item ${index + 1}:\n${JSON.stringify(w, null, 2)}\n\n`;
      });
      batchPrompt +=
        'Output format:\n[\n  {\n    "concept_explained_fa": "<short_persian_label>"\n  },\n  ...\n]';

      // مرحله 3: فراخوانی AI برای کل batch
      let gptCorrection = await gptChat({
        itemString: batchPrompt,
        systemPrompt: correctnessPrompt,
      });
      let gptArray = extractJSONFromText(gptCorrection);
      if (!Array.isArray(gptArray) || gptArray.length !== batch.length) {
        console.error(
          "Invalid response from AI, expected array of length",
          batch.length
        );
        break;
      }

      // مرحله 4: به‌روزرسانی DB برای هر آیتم در batch
      for (let i = 0; i < batch.length; i++) {
        let w = batch[i];
        let concept = gptArray[i].concept_explained_fa;
        await Words.updateOne(
          { _id: w._id },
          { concept_explained_fa: concept }
        );
      }

      safety += batch.length;
      if (safety > safetyLimit) break; // جلوگیری از حلقه بی‌نهایت

      console.log(`[updateConceptsInDb] Total processed so far: ${safety}`);
    }

    console.log(`[updateConceptsInDb] Completed processing ${safety} items`);
  } catch (err) {
    console.error("[updateConceptsInDb ERROR]", err);
  }
}
// updateConceptsInDb();
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
router.io.putInAnki = async (data, ack, userData) => {
  let words = [];
  let msg = data.data;

  // await Words.findUnFinishedMeaningsPart1();
  for (let i = 0; i < msg.length; i++) {
    let w = await Words.findById(msg[i]).lean();
    if (true) {
      words.push(w);
    }
  }
  words = shuffleArray(words);
  let ans = await addNotesBatchToAnki(words);
  // let strAns = JSON.stringify(ans, null, 2);
  // console.log(`[words.js:65]`, strAns);
  // ack(strAns || { no: "no" });
};
router.io.getFields = async (data, ack, userData) => {
  let msg = data.data;
  let words = await Words.findByFields(msg);
  ack(words);
};

router.io.putInDb_example_meaning_fa = async (data, ack, userData) => {
  const filePath = "./tempFilesForWords/example_meaning_fa.json";
  const jsonText = fs.readFileSync(filePath, "utf8"); // متن خام فایل
  const obj = JSON.parse(jsonText);
  console.log(`[words.js:270]`, obj);
  for (let i = 0; i < obj.length; i++) {
    const w = obj[i];
    await Words.updateAllParts(w);
  }
  console.log(`[words.js:275] putInDb_example_meaning_fa completed`);
};
router.io.changeDecks = async (data, ack, userData) => {
  await reArrange();
  ack({});
};

/// mixed_sentence section
router.io.createMixedSentence = async (data, ack, userData) => {
  const BATCH_SIZE = 10;
  const safetyLimit = 3000;
  let safety = 0;

  try {
    while (true) {
      // مرحله 1: ساختن یک batch شامل 5 مورد
      let batch = await Words.find({
        mixed_sentence: { $in: [null, ""] },
      })
        // .skip(10)
        .limit(BATCH_SIZE)
        .select("_id base_form meaning_fa sentence_en example_meaning_fa")
        .lean();
      // اگر batch خالی بود → همه چیز تمام شده
      if (!batch || batch.length === 0) break;
      emit("wordLogs", {
        content: `[wordStory] Starting new batch of size: ${batch.length} `,
      });
      // مرحله 2: اجرای هم‌زمان فقط همین batch
      const results = await Promise.all(
        batch.map(async (w) => {
          return await generateMixSentenceChat(w);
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

    ack({ content: "Error occurred" });
  }
  async function generateMixSentenceChat(word) {
    let mixSentencePrompt = mixSentencesRules.getSingle();
    mixSentencePrompt = mixSentencePrompt
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+$/gm, "")
      .trim();
    let item = JSON.stringify(word, null, 2);
    let gptMix = await gptChat({
      itemString: item,
      systemPrompt: mixSentencePrompt,
    });
    let gptMixClean = gptMix
      .replaceAll("```json", "")
      .replaceAll("```", "")
      .trim();

    word.mixed_sentence = JSON.parse(gptMixClean).mixed_sentence;
    console.log(`[words.js:384]`, word);
    await Words.updateFieldsWithTimeBy_id({
      _id: word._id,
      mixed_sentence: word.mixed_sentence,
    });
    // let aggregatedText = JSON.stringify(word, null, 2);
    // await Words.updateOne(
    //   { _id: word._id },
    //   {
    //     mixed_sentence: word.mixed_sentence,
    //   }
    // );
    // console.log(`[wordStory.js:87]aggregated complete`, word._id);
    return word;
  }
};
router.io.getUniqueIds = async (data, ack, userData) => {
  let ans = await getUniqueIds();
  console.log(`[words.js:297]`, ans);
  ack(JSON.stringify(ans));
};
router.io.getAllIds = async (data, ack, userData) => {
  let ans = await Words.find({}, "_id").lean();
  ans = ans.map((item) => item._id.toString());
  console.log(`[words.js:297]`, ans);
  ack(JSON.stringify(ans));
};

router.io.generateAudio = async (data, ack, userData) => {
  // await handleTextToSpeech_WordsBySound();
  let ans = await handleTextToSpeech();
  ack({ done: true });
};
router.io.getUnfinishedWords = async (data, ack, userData) => {
  let words = await Words.find({
    $or: [
      { example_meaning_fa: { $in: [null, ""] } },
      { hint_sentence: { $in: [null, ""] } },
      { phonetic_us: { $in: [null, ""] } },
      { meaning_fa: { $in: [null, ""] } },
      { sentence_en: { $in: [null, ""] } },
      { mixed_sentence: { $in: [null, ""] } },
      { keyWords: { $in: [null, ""] } },
      { hint_to_select: { $in: [null, ""] } },
      { mixed_sentence: { $in: [null, ""] } },
    ],
  }).lean();
  ack(words);
};
///actions for Anki
router.io.resetHints = async (data, ack, userData) => {
  await reArrange();
  ack({});
};

/**
 * Generate the `hint_to_select` value according to Behrang's strict rules.
 * @param {string} word_en - the main English word (base_form)
 * @param {string|string[]} other_meanings_en - comma-separated or array of synonyms
 * @returns {string} hint_to_select
 */
function generateHintToSelect(word_en, other_meanings_en) {
  if (!word_en) return "";
  if (!other_meanings_en) return "";

  // Normalize inputs
  const target = word_en.toLowerCase().replace(/[^a-z]/g, "");
  const others = other_meanings_en.split(",");

  // Rule 1: if other_meanings_en is empty → return ""
  if (others.length === 0) return "";

  // Rule 2: if fewer than 3 → "except <words>"
  if (others.length < 3) {
    const list = others.join(", ");
    return `except: ${list}`;
  }

  // Rule 3: substring search
  const existsInOthers = (str) => others.some((o) => o.includes(str));

  // Try substrings of increasing length
  for (let len = 1; len <= target.length; len++) {
    const substrings = [];
    for (let i = 0; i <= target.length - len; i++) {
      const sub = target.slice(i, i + len);
      if (/^[a-z]+$/.test(sub) && !existsInOthers(sub)) {
        substrings.push(sub);
      }
    }
    // If found any substring in this length group, stop absolutely (do NOT go higher)
    if (substrings.length > 0) {
      const selected = substrings[substrings.length - 1]; // last valid substring
      const tts = selected.split("").join(" . ") + " .";
      return `it has: ${tts}`;
    }
  }

  // If no valid substring found
  return "";
}
async function handleTextToSpeech(wordIds = []) {
  const folderPath = path.resolve("public/audio/pre");
  try {
    // ۱) استخراج همه‌ی آیدی‌ها از مانگو
    let ids = wordIds;
    if (ids.length === 0) {
      const docs = await Words.find({}, "_id").lean();
      ids = docs.map((d) => d._id.toString());
    }
    const persianFields = [
      "base_form",
      "meaning_fa",
      "sentence_en",
      // "pos",
      // "hint_to_select_2",
      // "hint_to_select",

      // "meaning_visual",
      "example_meaning_fa",
      // "concept_explained",
      "concept_explained_fa",
      // "word_note",
      // "keyWords",
      // "common_error",
      "mixed_sentence",
      // "mixed_sentence_fa",
      // "hint_sentence",
      // "hint_sentence_fa",
    ];
    let generatedCount = ids.length;
    let counter = 0;
    for (const id of ids) {
      const doc = await Words.findOne({ _id: id }).lean();
      console.log(
        `[words.js:384]`,
        `******************************************************************************************************************************************************************************************************************************************************************remaining Items: `,
        generatedCount--
      );
      for (const field of persianFields) {
        let filePath = path.join(folderPath, `${id}_${field}.mp3`);
        if (field === "hint_sentence") {
          filePath = path.join(
            folderPath,
            `${id}__${field}_${doc["hint_sentence_update_time"]}.mp3`
          );
        }
        if (field === "hint_sentence_fa") {
          filePath = path.join(
            folderPath,
            `${id}__${field}_${doc["hint_sentence_fa_update_time"]}.mp3`
          );
        }
        let ex = fs.existsSync(filePath);

        if (!ex || wordIds.length > 0) {
          let result = false;
          if (field === "hint_to_select_2" && doc["base_form"].length > 4) {
            result = await textToMP3_MetavoiceFA(
              `It has: ${doc["base_form"].trim()[1].toUpperCase()}`,
              filePath
            );
            continue;
          }
          if (doc[field]) {
            if (!doc[field] || doc[field].trim() === "") {
              continue;
            }

            if (field !== "mixed_sentence") {
              result = await textToMP3_MetavoiceFA(doc[field], filePath, "fa");
            } else {
              result = await textToMP3_MetavoiceFA(
                doc[field],
                // `${id}_${field}.mp3`
                filePath
              );
            }
            if (!result) {
              return;
            }
            console.log(`[words.js:403]`, "finished Id ", field);
          }
        }
      } //
      counter++;
      // console.log(`[words.js:472]`, counter);
      // if (counter > 10) return;
    }
  } catch (err) {
    console.error("❌ Error in checkFilesByIds:", err);
    throw err;
  }
}

async function changeDecks(deckName) {
  const cardIdsFaToEn = await ankiRequest("findCards", {
    query:
      'note:"Meta-LEX-vR9" deck:"1WordsForNewStudy" -deck:"1WordsForNewStudy::*" card:"FaToEn"',
  });
  if (cardIdsFaToEn.length > 0) {
    // await ankiRequest("setDueDate", {
    //   cards: cardIdsFaToEn,
    //   // days: "4",
    // });
    await ankiRequest("changeDeck", {
      cards: cardIdsFaToEn,
      deck: "1WordsForNewStudy::FaToEn",
    });
  }
  // await ankiRequest("changeDeck", {
  //   cards: cardIdsEnToFA,
  //   deck: "1WordsForNewStudy::EnToFA",
  // });

  const cardIdsEnToFA = await ankiRequest("findCards", {
    query:
      'note:"Meta-LEX-vR9" deck:"1WordsForNewStudy" -deck:"1WordsForNewStudy::*" card:"EnToFA"',
  });
  if (cardIdsEnToFA.length > 0) {
    // await ankiRequest("setDueDate", {
    //   cards: cardIdsEnToFA,
    //   days: "2",
    // });
    await ankiRequest("changeDeck", {
      cards: cardIdsEnToFA,
      deck: "1WordsForNewStudy::EnToFA",
    });
  }
  const cardIdsHint = await ankiRequest("findCards", {
    query:
      'note:"Meta-LEX-vR9" deck:"1WordsForNewStudy" -deck:"1WordsForNewStudy::*" card:"Hint"',
  });
  if (cardIdsHint.length > 0) {
    await ankiRequest("changeDeck", {
      cards: cardIdsHint,
      deck: "1WordsForNewStudy::Hint",
    });
  }
  const cardIdsNotes = await ankiRequest("findCards", {
    query:
      'note:"Meta-LEX-vR9" deck:"1WordsForNewStudy" -deck:"1WordsForNewStudy::*" card:"Notes"',
  });
  if (cardIdsNotes.length > 0) {
    await ankiRequest("changeDeck", {
      cards: cardIdsNotes,
      deck: "1WordsForNewStudy::Notes",
    });
  }
  // const cardIdsNotes = await ankiRequest("findCards", {
  //   query:
  //     'note:"Meta-LEX-vR9" deck:"1WordsForNewStudy" -deck:"1WordsForNewStudy::*" card:"Notes"',
  // });
  console.log(`[words.js:270]`, cardIdsEnToFA);
}
async function getUniqueIds(deckName) {
  const uniqueBaseForms = await Words.aggregate([
    {
      $group: {
        _id: "$base_form",
        id: { $first: "$_id" },
      },
    },
    {
      $project: {
        _id: 0,
        base_form: "$_id",
        id: 1,
      },
    },
  ]);
  const uniqueIds = uniqueBaseForms.map((item) => item.id.toString());
  console.log(uniqueIds);
  return uniqueIds;
}

function copyFolderSyncNewer(srcDir, destDir) {
  console.log(`[words.js:1107] starting copy ................`);
  if (!fs.existsSync(destDir)) {
    console.log(
      `[words.js:1108]`,
      ` directory destDir isn't exist: ${destDir}`
    );
  }
  if (!fs.existsSync(srcDir)) {
    console.log(`[words.js:1108]`, ` directory srcDir isn't exist: ${srcDir}`);
  }

  // const destItems = fs.existsSync(destDir) ? fs.readdirSync(destDir) : [];
  // const destHintFilesByBase = new Map();

  // for (const destItem of destItems) {
  //   if (!destItem.includes("hint_sentence")) continue;

  //   const ext = path.extname(destItem);
  //   const base = path.basename(destItem, ext);
  //   const lastUnderscore = base.lastIndexOf("_");

  //   if (lastUnderscore === -1) continue;

  //   const baseWithoutTime = base.slice(0, lastUnderscore);
  //   const updateTime = base.slice(lastUnderscore + 1);

  //   if (!updateTime) continue;

  //   const list = destHintFilesByBase.get(baseWithoutTime) || [];
  //   list.push({ file: destItem, updateTime });
  //   destHintFilesByBase.set(baseWithoutTime, list);
  // }

  const items = fs.readdirSync(srcDir);
  let copiedCount = 0;
  for (const item of items) {
    const srcPath = path.join(srcDir, item);
    const destPath = path.join(destDir, item);
    const stat = fs.statSync(srcPath);
    // If folder → recurse
    if (stat.isDirectory()) {
      // copyFolderSyncNewer(srcPath, destPath);
      continue;
    }
    console.log(`[words.js:1136]`, item);
    // TODO

    // if (item.includes("hint_sentence") && destHintFilesByBase.size > 0) {
    //   const ext = path.extname(item);
    //   const base = path.basename(item, ext);
    //   const lastUnderscore = base.lastIndexOf("_");

    //   if (lastUnderscore !== -1) {
    //     const baseWithoutTime = base.slice(0, lastUnderscore);
    //     const currentUpdateTime = base.slice(lastUnderscore + 1);
    //     const existing = destHintFilesByBase.get(baseWithoutTime);

    //     if (existing && currentUpdateTime) {
    //       const remaining = [];

    //       for (const entry of existing) {
    //         if (entry.updateTime === currentUpdateTime) {
    //           remaining.push(entry);
    //           continue;
    //         }

    //         const outdatedPath = path.join(destDir, entry.file);
    //         try {
    //           fs.unlinkSync(outdatedPath);
    //         } catch (err) {
    //           console.error(
    //             "[words.js:copyFolderSyncNewer] Failed to delete outdated hint_sentence file:",
    //             outdatedPath,
    //             err.message
    //           );
    //         }
    //       }

    //       if (remaining.length > 0) {
    //         destHintFilesByBase.set(baseWithoutTime, remaining);
    //       } else {
    //         destHintFilesByBase.delete(baseWithoutTime);
    //       }
    //     }
    //   }
    // }

    // If file exists in dest → check date
    if (fs.existsSync(destPath)) {
      const destStat = fs.statSync(destPath);

      // Compare mtime (last modified time)
      const srcTime = new Date(stat.mtime).getTime();
      const destTime = new Date(destStat.mtime).getTime();

      if (srcTime <= destTime) {
        // Destination file is newer or same → skip
        continue;
      }
    }

    // Copy the file (overwrite allowed)
    fs.copyFileSync(srcPath, destPath);
    copiedCount++;
  }
  console.log(`[words.js:1140] Total files copied: ${copiedCount}`);
}
function copyBehrangMina() {
  // "~/Library/Application Support/Anki2/User 1/collection.media"
  const folderPath = path.resolve("public/audio/pre");
  const behrangDir = path.resolve(
    os.homedir(),
    "Library",
    "Application Support",
    "Anki2",
    "User 1",
    "collection.media"
  );
  const minaDir = path.resolve(
    os.homedir(),
    "Library",
    "Application Support",
    "Anki2",
    "Mina",
    "collection.media"
  );
  copyFolderSyncNewer(folderPath, behrangDir);
  copyFolderSyncNewer(folderPath, minaDir);
}
// ⭐ Example usage of copyFolderSyncNewer
// copyBehrangMina();

// getUniqueIds("");
async function renameHintSentenceAudioFiles() {
  const folderPath = path.resolve("public/audio");

  if (!fs.existsSync(folderPath)) {
    console.log(
      "[words.js:1148] public/audio directory does not exist:",
      folderPath
    );
    return;
  }

  const files = fs.readdirSync(folderPath);

  // Collect ids from existing hint_sentence mp3 filenames
  const ids = files
    .filter((file) => file.endsWith("_hint_sentence.mp3"))
    .map((file) => file.slice(0, -"_hint_sentence.mp3".length));

  if (ids.length === 0) {
    console.log("[words.js:1161] No hint_sentence mp3 files found to rename.");
    return;
  }

  const docs = await Words.find({ _id: { $in: ids } })
    .select("_id hint_sentence_update_time")
    .lean();

  const timeById = new Map(
    docs.map((doc) => [
      doc._id.toString(),
      doc.hint_sentence_update_time || "1",
    ])
  );

  let renamedCount = 0;

  for (const file of files) {
    if (!file.endsWith("_hint_sentence.mp3")) continue;

    const id = file.slice(0, -"_hint_sentence.mp3".length);
    const updateTime = timeById.get(id);
    if (!updateTime) continue;

    const newName = `${id}__hint_sentence_${updateTime}.mp3`;
    if (newName === file) continue;

    const oldPath = path.join(folderPath, file);
    const newPath = path.join(folderPath, newName);

    if (fs.existsSync(newPath)) {
      console.log(
        "[words.js:1184] Target file already exists, skipping:",
        newName
      );
      continue;
    }

    fs.renameSync(oldPath, newPath);
    renamedCount++;
  }

  console.log(
    "[words.js:1194] Total hint_sentence files renamed:",
    renamedCount
  );
}

// renameHintSentenceAudioFiles();
function withTimeout(promise, ms = 20000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("TTS timeout")), ms)
    ),
  ]);
}
function listFiles(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  return entries.filter((e) => e.isFile()).map((e) => e.name); // فقط نام فایل‌ها
  // .map((e) => path.join(dirPath, e.name)); // اگر مسیر کامل می‌خوای
}
async function handleTextToSpeech_WordsBySound(numberList = []) {
  const folderPath = path.resolve("public/audio/keys");
  let existingFiles = listFiles(folderPath);
  for (const item of ipaMap2) {
    let firstPart = `${item.number}_KeyWord`;

    let exists = existingFiles.find((f) => f.startsWith(firstPart));
    if (exists) {
      if (!numberList.includes(item.number)) {
        // console.log(`[words.js:928] ▶️ skip existing`, item.number, item.fa);
        continue;
      } else {
        fs.unlinkSync(path.join(folderPath, exists));
        console.log(
          `[words.js:932] ▶️ deleted existing for regeneration`,
          item.number,
          item.fa
        );
      }
    }
    const filePath = path.join(folderPath, `${firstPart}_${Date.now()}.mp3`);
    console.log(`[words.js:935] ▶️ start`, filePath);
    try {
      const result = await withTimeout(
        textToMP3_MetavoiceFA(item.fa.trim(), filePath, "fa"),
        2000
      );

      if (!result) {
        throw new Error("TTS returned falsy result");
      }

      // اطمینان از سالم بودن فایل
      const stat = fs.statSync(filePath);
      if (stat.size === 0) {
        throw new Error("0KB audio file");
      }

      console.log("✅ generated:", item.num, item.fa);
    } catch (err) {
      // پاک‌سازی فایل خراب
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      console.log("❌ TTS failed:", item.num, item.fa, "|", err.message);

      continue;
    }

    // جلوگیری از rate-limit
    await new Promise((r) => setTimeout(r, 300));
  }

  console.log("🏁 TTS batch finished");
}
// handleTextToSpeech_WordsBySound([
//   // 1600,
//   // 1700,
//   // 1100
// ]);
async function cut_WordsBySound() {
  const baseFolderPath = path.resolve("public/audio/pre");
  const destFolderPath = path.resolve("public/audio/keys");

  if (!fs.existsSync(baseFolderPath)) {
    console.log("[cut_WordsBySound] base folder missing:", baseFolderPath);
    return;
  }
  fs.mkdirSync(destFolderPath, { recursive: true });
  let movedCount = 0;
  for (const soundKey of Object.keys(wordsBySound)) {
    const list = wordsBySound[soundKey];
    for (const item of list) {
      const baseFilePath = path.join(
        baseFolderPath,
        `${item.num}_${item.pinglish}.mp3`
      );

      if (!fs.existsSync(baseFilePath)) {
        console.log("[cut_WordsBySound] source not found:", baseFilePath);
        continue;
      }

      const desObj = ipaMap2.find((obj) => obj.fa === item.fa);
      if (!desObj || !desObj.number) {
        console.log(
          "[cut_WordsBySound] missing ipaMap2 entry for:",
          item.fa,
          "| num:",
          item.num
        );
        continue;
      }

      const destFilePath = path.join(
        destFolderPath,
        `${desObj.number}_KeyWord_${Date.now()}.mp3`
      );

      if (fs.existsSync(destFilePath)) {
        fs.unlinkSync(destFilePath);
      }

      fs.renameSync(baseFilePath, destFilePath);
      movedCount++;
      console.log(
        "[cut_WordsBySound] moved:",
        `${item.num}_${item.pinglish}.mp3 -> ${desObj.number}_KeyWord.mp3`
      );
    }
  }

  console.log(`[cut_WordsBySound] completed. Total moved: ${movedCount}`);
}
// cut_WordsBySound();
module.exports = { path: "/words/", router };
