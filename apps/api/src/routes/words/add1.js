const path = require("path");
const fs = require("fs");
const config = require("config");
const Words = require("../../models/words/word");
const { wordStoryRules } = require("../../ai/rules/word-story");
const { emit } = require("../hub");
const { gptChat } = require("../../ai/model_runner/gpt");
const { baseRules } = require("../../ai/rules/base");
const { mixSentencesRules } = require("../../ai/rules/mix-sentence");
const { ankiRequest } = require("../../services/ankiConnect");
const { textToMP3_MetavoiceFA } = require("../../services/pollyTTS.js");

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
  router.get("/add1/", async (req, res) => {
    res.render(config.get("template") + "/page/words/add1");
  });
  router.io.getBasePromptForAdd1 = async (data, ack, userData) => {
    let rule = baseRules.generateBase;
    rule = rule
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+$/gm, "")
      .trim();
    let word = data.data;
    let qObj = {
      base_form: word.base_form,
      meaning_fa: word.meanings_fa,
      hamAvaSelectedPart_fa: word.hamAvaSelectedPart_fa,
      hamAvaSelectedPart_en: word.hamAvaSelectedPart_en,
    };
    if (!qObj.hamAvaSelectedPart_en)
      qObj.hamAvaSelectedPart_en = word.base_form;
    if (!qObj.hamAvaSelectedPart_fa)
      qObj.hamAvaSelectedPart_fa = word.meanings_fa;
    let strObj = JSON.stringify(qObj, null, 2);
    let gptMix = await gptChat({
      itemString: strObj,
      systemPrompt: rule,
    });
    let gptObj = createObjFromAnswer(gptMix);
    ack({ content: rule, gptAns: gptObj });
  };
  router.io.insertBaseWordAdd1 = async (data, ack, userData) => {
    let word = data.data;
    await insertBaseWordAdd1(word);

    ack({ status: "ok" });
  };
  // router.io.getHamAvaPromptAdd1 = async (data, ack, userData) => {
  //   ack({ content: baseRules.homophonesRules });
  // };
  router.io.getHintSentencePromptAdd1 = async (data, ack, userData) => {
    let rule = baseRules.hint_sentence;
    rule = rule
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+$/gm, "")
      .trim();
    let word = data.data;
    let qObj = {
      actor: word.actor,
      hamAva_en: word.hamAva_en,
      hamAva_fa: word.hamAva_fa,
    };
    let strObj = JSON.stringify(qObj, null, 2);
    let gptMix = await gptChat({
      itemString: strObj,
      systemPrompt: rule,
    });
    let gptObj = createObjFromAnswer(gptMix);
    ack({ content: rule, gptAns: gptObj });
  };
};
async function insertBaseWordAdd1(word) {
  let basObj = getObjectFromFields(word);
  let ankiNote = createNoteForAnki(basObj);
  const result = await ankiRequest("addNote", { note: ankiNote });
  await handleTextToSpeech(basObj);
  await uploadMp3ToAnki(basObj);
  // console.log(`[add1.js:21]`, result);
}
function getObjectFromFields(word) {
  let basObj = {
    _id: stringToNumber(
      word.base_form + word.meaning_fa + word.sentence_en
    ).toString(),
    base_form: word.base_form || "", //F
    phonetic_us: word.phonetic_us || "", // تلفظ آمریکایی
    meaning_fa: word.meanings_fa || "", // معنی فارسی
    pos: word.pos || "", //F
    concept_explained: word.concept_explained || "", // توضیح مفهوم
    sentence_en: word.sentence_en || "",
    example_meaning_fa: word.sentence_en_meaning_fa || "",
    mixed_sentence: word.mixed_sentence || "",
    hint_sentence: word.hint_sentence || "", // جم
    keyWords: (word.actor || "") + "-" + (word.hamAva_en || ""), // کلیدواژه‌ها
    meaning_visual: word.hamAva_fa || "", //F
    hint_to_select: word.base_form
      ? "Second Letter is `" + word.base_form[1].toUpperCase() + "`"
      : "",
  };
  return basObj;
}
function createNoteForAnki(word) {
  const note = {
    deckName: "1WordsForNewStudy", // نام دک را مطابق تنظیماتت بگذار
    modelName: "Meta-LEX-vR9-New", // نام مدل در انکی
    fields: {
      time_id: word._id,
      base_form: word.base_form
        ? `${word.base_form} [sound:${word._id}_base_form.mp3]`
        : "",
      phonetic_us: word.phonetic_us || "",

      meaning_fa: word.meaning_fa
        ? `${word.meaning_fa} [sound:${word._id}_meaning_fa.mp3]`
        : "",

      sentence_en: word.sentence_en
        ? `${word.sentence_en} [sound:${word._id}_sentence_en.mp3]`
        : "",

      example_meaning_fa: word.example_meaning_fa
        ? `${word.example_meaning_fa} [sound:${word._id}_example_meaning_fa.mp3]`
        : "",

      mixed_sentence: word.mixed_sentence
        ? `${word.mixed_sentence} [sound:${word._id}_mixed_sentence.mp3]`
        : "",
      hint_to_select: word.hint_to_select
        ? `${word.hint_to_select} [sound:${word._id}_hint_to_select.mp3]`
        : "",
      concept_explained: word.concept_explained
        ? `${word.concept_explained} [sound:${word._id}_concept_explained.mp3]`
        : "",
      meaning_visual: word.meaning_visual
        ? `${word.meaning_visual} [sound:${word._id}_meaning_visual.mp3]`
        : "",

      hint_sentence: word.hint_sentence
        ? `${word.hint_sentence} [sound:${word._id}_hint_sentence.mp3]`
        : "",

      keyWords: word.keyWords
        ? `${word.keyWords} [sound:${word._id}_keyWords.mp3]`
        : "",
      pos: word.pos ? `${word.pos} [sound:${word._id}_pos.mp3]` : "",
    },

    options: {
      allowDuplicate: false,
    },
    // tags: ["auto-added"],
    // audio: [], // در صورت نیاز می‌توانی صوت اضافه کنی
  };
  return note;
}

async function handleTextToSpeech(word) {
  let id = word._id;
  try {
    for (const field of persianFields) {
      let filePath = path.join(folderPath, `${id}_${field}.mp3`);

      if (word[field]) {
        if (!word[field] || word[field].trim() === "") {
          continue;
        }
        if (field !== "mixed_sentence") {
          await textToMP3_MetavoiceFA(word[field], filePath, "fa");
        } else {
          await textToMP3_MetavoiceFA(word[field], filePath);
        }
        console.log(`[words.js:403]`, "finished Id ", field);
      }
    }
  } catch (err) {
    console.error("❌ Error in checkFilesByIds:", err);
    throw err;
  }
}
async function uploadMp3ToAnki(word) {
  let id = word._id;
  for (const field of persianFields) {
    let fileName = `${id}_${field}.mp3`;
    let filePath = path.join(folderPath, fileName);
    let ex = fs.existsSync(filePath);
    if (!ex) continue;
    const fileData = fs.readFileSync(filePath);
    const base64 = fileData.toString("base64");
    let result = await ankiRequest("storeMediaFile", {
      filename: fileName,
      data: base64,
    });
    console.log(`[add1.js:174] Uploaded to Anki:`, result);
  }
}
function stringToNumber(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0; // تبدیل به 32bit integer
  }
  return Math.abs(hash);
}
function createObjFromAnswer(gptAns) {
  gptAns = gptAns.replace("```json", "").replace("```", "").trim();
  let gptAnsObj = JSON.parse(gptAns);
  return gptAnsObj;
}
