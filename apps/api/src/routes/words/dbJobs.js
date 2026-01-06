const path = require("path");
const { reArrange, ankiRequest } = require("../../services/ankiConnect");
const fs = require("fs");
const config = require("config");
const Words = require("../../models/words/word.js");
const { wordStoryRules } = require("../../ai/rules/word-story.js");
const { emit } = require("../hub.js");
const { gptChat } = require("../../ai/model_runner/gpt.js");
const { baseRules } = require("../../ai/rules/base.js");
const { mixSentencesRules } = require("../../ai/rules/mix-sentence.js");
const { ipaMap2 } = require("../../models/words/ipa/ipaKeyWords2.js");
const { analyzeHintUpdates } = require("./updateAnkiKeyWords.js");
const {
  sentence_meaning_rules,
} = require("../../ai/rules/sentence_meaning.js");
const {
  first2IpaSet,
  getIpaThingFirstLetter,
} = require("../../models/words/ipa.js");
const {
  getAIAnswer,
  extractJSONFromText,
} = require("../../services/aiOllama.js");
const { count } = require("console");
const { getKeyWord } = require("../../models/words/ipa/convertors.js");
const mongoose = require("mongoose");
const { connectToMongo } = require("../server/connect.js");

module.exports = function (router) {
  // router.io.addBase2 = async (data, ack, userData) => {
  //   addBase2(data, ack, userData);
  //   ack({
  //     content: "Starting to add base2 words in background...",
  //   });
  // };
};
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
async function setKeyWords() {
  const logPath = path.join(
    process.env.INIT_CWD || process.cwd(),
    "apps/api/logs/ipa-keyword-selections.ndjson"
  );
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  const logStream = fs.createWriteStream(logPath, { flags: "a" });

  if (mongoose.connection.readyState !== 1) {
    await connectToMongo();
  }

  let dbWords = await Words.find({})
    .select("_id phonetic_us  meaning_fa_IPA")
    // .limit(10)
    .lean();
  try {
    let count = dbWords.length;
    for (let i = 0; i < dbWords.length; i++) {
      let w = dbWords[i];
      // if (w.phonetic_us !== "aɪˈdɛn.t̬əˌfaɪ") continue;
      let key_en = getKeyWord(w.phonetic_us);
      let key_fa = getKeyWord(w.meaning_fa_IPA);
      console.log(
        `[dbJobs.js]`,
        w.phonetic_us,
        key_en.ipa,
        w.meaning_fa_IPA,
        key_fa.ipa,
        count
      );
      count--;
      await Words.updateFieldsWithTimeBy_id({
        _id: w._id,
        first_letter_en_hint: key_en.number,
        first_letter_fa_hint: key_fa.number,
      });
      // Keep log compact: only what we need for frequency analysis.
      // NDJSON (1 JSON per line) so we can stream/parse easily.
      // logStream.write(
      //   JSON.stringify({
      //     ts: Date.now(),
      //     type: "en",
      //     wordId: String(w._id),
      //     input: w.phonetic_us,
      //     selectedIpa: key_en?.ipa || null,
      //     selectedNumber: key_en?.number ?? null,
      //   }) + "\n"
      // );
      // logStream.write(
      //   JSON.stringify({
      //     ts: Date.now(),
      //     type: "fa",
      //     wordId: String(w._id),
      //     input: w.meaning_fa_IPA,
      //     selectedIpa: key_fa?.ipa || null,
      //     selectedNumber: key_fa?.number ?? null,
      //   }) + "\n"
      // );
    }
  } finally {
    logStream.end();
    console.log(`[dbJobs.js] wrote keyword selections to: ${logPath}`);
  }
}
// setKeyWords();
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
async function updateHint(name = "") {
  //fa or empty for en
  let fieldName =
    name === "fa" ? "first_letter_fa_hint" : "first_letter_en_hint";
  let updateTimeFieldName =
    name === "fa" ? "first_letter_fa_hint" : "first_letter_en_hint";

  const keysDir = path.resolve(__dirname, "../../../public/audio/keys");
  const keyFilesByNumber = new Map();
  try {
    const keyFiles = fs.readdirSync(keysDir);
    for (const file of keyFiles) {
      const prefix = String(file).split("_", 1)[0];
      if (!prefix) continue;
      if (!/^\d+$/.test(prefix)) continue;
      const num = Number(prefix);
      if (!Number.isFinite(num)) continue;
      if (keyFilesByNumber.has(num)) {
        console.warn(
          `[updateHint] Duplicate key audio prefix "${num}" in keys folder:`,
          keyFilesByNumber.get(num),
          file
        );
      }
      keyFilesByNumber.set(num, file);
    }
  } catch (err) {
    console.error(`[updateHint] Failed reading keys folder: ${keysDir}`, err);
  }

  const result = await ankiRequest("findNotes", {
    query: `note:"Meta-LEX-vR9"`,
  });
  // console.log(`[dbJobs.js:235]`, result);
  let notesInfo = await ankiRequest("notesInfo", { notes: result });
  for (let i = 0; i < notesInfo.length; i++) {
    const n = notesInfo[i];
    let id = n.fields.anki_link_id.value;
    let w = await Words.findOne({ _id: id }).select(` ${fieldName}`).lean();
    // console.log(`[words.js:236]`, w);
    const keyNumber = Number(w?.[fieldName]);
    const keyObj = ipaMap2.find((x) => x.number === keyNumber) || null;
    const keyFile = keyFilesByNumber.get(keyNumber) || "";
    let newValue = keyObj && keyFile ? `${keyObj.fa} [sound:${keyFile}]` : "";
    let stat = await ankiRequest("updateNoteFields", {
      note: {
        id: n.noteId,
        fields: {
          [fieldName]: newValue,
        },
      },
    });
    console.log(`[words.js:214]`, newValue);
    // if (!stat) return;
  }
  console.log(`[words.js:260] hint sentence updated for notes`);
  return result; // آرایهٔ Note IDها
}
// updateHint();
// updateHint("fa");
analyzeHintUpdates();
