// Word model

const mongoose = require("mongoose");
const exampleSchema = new mongoose.Schema({
  sentence_en: { type: String, required: true },
  example_meaning_fa: { type: String }, // ترجمه مفهومی
  mixed_sentence: { type: String }, // جمله ترکیبی
  // meaning_fa_literal: { type: String }, // ترجمه کلمه‌به‌کلمه
});
const homophone_sentencesSchema = new mongoose.Schema({
  sentence: { type: String, required: true },
  reason: { type: String },
});
const meaningSchema = new mongoose.Schema({
  meaning_fa: { type: String, required: true },
  // meaning_visual: { type: String }, // نماد تصویری فیزیکی
  // meaning_visual_homophone: { type: String }, // نماد تصویری هم آوا
  concept_explained: { type: String }, // توضیح مفهوم
  word_note: { type: String }, // توضیحات لغت
  common_error: { type: String }, // خطای رایج
  other_meanings_en: { type: String }, // سایر معانی انگلیسی
  hint_to_select: { type: String }, // راهنمای انتخاب
  examples: [exampleSchema], // آرایه‌ای از مثال‌ها
  wrong_homophone_sentences: [homophone_sentencesSchema], // آرایه اشیا جملات هم آوای غلط
  correct_homophone_sentences: [homophone_sentencesSchema], // آرایه اشیا جملات هم آوای درست
  anki_link_id: { type: String }, // لینک شناسه انکی
});
const keySchema = new mongoose.Schema({
  keyword: { type: String, required: true }, // عبارت هم‌آوا به فارسی
  reason: { type: String },
});
const homophoneSchema = new mongoose.Schema({
  word_part: { type: String, required: true }, // 🔹 قسمت انگلیسی که هم‌آوا بر اساس آن ساخته شده
  // phonetic_part: { type: String }, // (اختیاری) تلفظ دقیق آن بخش، مثل /baɪd/ در آینده افزوده میشود
  correct_keywords: [keySchema],
  wrong_keywords: [keySchema],
});
const wordSchema = new mongoose.Schema({
  base_form: { type: String, required: true, unique: true }, // فرم پایه لغت
  phonetic_us: { type: String }, // فونوتیک آمریکایی
  homophones: [homophoneSchema], // آرایه‌ای از اشیای هم‌آوا
  meanings: [meaningSchema], // آرایه‌ای از معانی
});

wordSchema.statics.findByWordForBase = async function (word) {
  const doc = await this.findOne({ base_form: word })
    .select(
      "_id meanings._id meanings.meaning_fa meanings.examples.sentence_en"
    )
    .lean();

  return doc;
};
wordSchema.statics.insertNewBaseWord = async function (base_form, phonetic_us) {
  // 1️⃣ چک کردن وجود لغت
  const existing = await this.findOne({ base_form });
  if (existing) {
    console.log(`⚠️ واژه "${base_form}" از قبل وجود دارد.`);
    return existing; // سند موجود را برگردان
  }

  // 2️⃣ ایجاد واژه جدید
  const doc = await this.create({
    base_form,
    phonetic_us,
    meanings: [],
    homophones: [],
  });

  console.log(`✅ واژه "${base_form}" با موفقیت اضافه شد.`);
  return doc;
};

wordSchema.statics.insertNewBaseMeaning = async function (
  wordId,
  meaning,
  sentence_en
) {
  // 1️⃣ ابتدا سند را پیدا کن
  const word = await this.findById(wordId);
  if (!word) throw new Error("❌ کلمه با این ID پیدا نشد.");

  // 2️⃣ بررسی تکراری بودن معنی
  const isDuplicate = word.meanings.some(
    (m) => m.meaning_fa.trim() === meaning.trim()
  );
  if (isDuplicate) {
    console.log(`⚠️ معنی "${meaning}" از قبل وجود دارد، افزوده نشد.`);
    return word; // برگرداندن سند بدون تغییر
  }

  // 3️⃣ افزودن معنی جدید با مثال
  word.meanings.push({
    meaning_fa: meaning,
    examples: [{ sentence_en }],
  });

  // 4️⃣ ذخیرهٔ تغییرات
  await word.save();

  console.log(`✅ معنی "${meaning}" اضافه شد.`);
  return word;
};
// 🔍 استخراج تمام معانی ناقص (example_meaning_fa خالی)
wordSchema.statics.findUnFinishedMeanings = async function () {
  // فیلتر معانی‌ای که در examples دارای example_meaning_fa خالی هستند
  // const words = await this.find({
  //   "meanings.examples.example_meaning_fa": { $in: [null, ""] },
  // })
  //   .select(
  //     "_id base_form meanings._id meanings.meaning_fa meanings.examples._id meanings.examples.sentence_en"
  //   )
  //   .lean();
  // console.log(`[word.js:114]`, words);

  const results = await Word.aggregate([
    { $unwind: "$meanings" },
    {
      $match: {
        "meanings.meaning_fa": { $regex: text, $options: "i" },
        "meanings.examples.example_meaning_fa": { $in: [null, ""] },
      },
    },
    {
      $project: {
        _id: 0,
        base_form: 1,
        meaning_fa: "$meanings.meaning_fa",
        examples: "$meanings.examples",
      },
    },
  ]);
  console.log(`[word.js:114]`, results);
  return results;
};
wordSchema.statics.findBy3 = async function (
  enId,
  base_form,
  meaningId,
  meaning_fa,
  sentence_enId,
  sentence_en
) {
  const word = await this.findOne({
    _id: enId,
    base_form,
    "meanings._id": meaningId,
    "meanings.meaning_fa": meaning_fa,
    "meanings.examples._id": sentence_enId,
    "meanings.examples.sentence_en": sentence_en,
  });
  return word;
};
const Word = mongoose.model("Word", wordSchema);
module.exports = Word;
let obj = {
  Word: {
    _id: "ObjectId",
    base_form: "String",
    phonetic_us: "String",
    homophones: [
      {
        word_part: "String",
        correct_keywords: [
          {
            keyword: "String",
            reason: "String",
          },
        ],
        wrong_keywords: [
          {
            keyword: "String",
            reason: "String",
          },
        ],
      },
    ],
    meanings: [
      {
        meaning_fa: "String",
        meaning_visual: "String",
        meaning_visual_homophone: "String",
        concept_explained: "String",
        word_note: "String",
        common_error: "String",
        other_meanings_en: "String",
        hint_to_select: "String",
        mixed_sentence: "String",
        examples: [
          {
            sentence_en: "String",
            example_meaning_fa: "String",
          },
        ],
        wrong_homophone_sentences: [
          {
            sentence: "String",
            reason: "String",
          },
        ],
        correct_homophone_sentences: [
          {
            sentence: "String",
            reason: "String",
          },
        ],
      },
    ],
  },
};
