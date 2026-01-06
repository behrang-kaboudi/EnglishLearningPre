// Word model
const defaultUpdateTime = "0000000001";
const { first } = require("@tiptap/core");
const mongoose = require("mongoose");
const objectOfSchema = {
  base_form: { type: String, required: true }, // فرم پایه لغت
  base_form_update_time: { type: String, default: defaultUpdateTime }, // زمان به‌روزرسانی فرم پایه
  phonetic_us: { type: String }, // فونوتیک آمریکایی
  phonetic_us_update_time: { type: String, default: defaultUpdateTime }, // زمان به‌روزرسانی فونوتیک
  meaning_fa: { type: String, required: true },
  meaning_fa_IPA: { type: String, required: true },
  pos: { type: String }, //F
  concept_explained: { type: String }, // توضیح مفهوم
  concept_explained_update_time: { type: String, default: defaultUpdateTime }, // زمان به‌روزرسانی توضیح مفهوم
  concept_explained_fa: { type: String }, // توضیح مفهوم به فارسی
  concept_explained_fa_update_time: {
    type: String,
    default: defaultUpdateTime,
  }, // زمان به‌روزرسانی توضیح مفهوم به فارسی
  concept_bucket: { type: String }, // سطل مفهوم
  concept_bucket_update_time: { type: String, default: defaultUpdateTime }, // زمان به‌روزرسانی سطل مفهوم
  sentence_en: { type: String, required: true },
  sentence_en_update_time: { type: String, default: defaultUpdateTime }, // زمان به‌روزرسانی جمله انگلیسی
  example_meaning_fa: { type: String }, // ترجمه مفهومی
  example_meaning_fa_update_time: {
    type: String,
    default: defaultUpdateTime,
  }, // زمان به‌روزرسانی ترجمه مفهومی
  fluency_weakness: { type: String }, // درصد ضعف روانی
  explanation_for_sentence_meaning: { type: String }, // توضیح برای جمله انگلیسی
  explanation_for_sentence_meaning_update_time: {
    type: String,
    default: defaultUpdateTime,
  }, // زمان به‌روزرسانی توضیح برای جمله انگلیسی
  best_translates: { type: String }, // بهترین ترجمه‌ها
  learning_depth: { type: Number }, // عمق یادگیری
  mixed_sentence: { type: String }, // جمله ترکیبی
  mixed_sentence_update_time: { type: String, default: defaultUpdateTime }, // زمان
  // به‌روزرسانی جمله ترکیبی
  category: { type: String }, // دسته‌بندی
  typeOfWordInDb: { type: String, default: "temp" }, // نوع کلمه در دیتابیس (base, temp, advanced)
  hint_sentence: { type: String }, // جمله راهنما
  hint_sentence_update_time: { type: String, default: defaultUpdateTime }, // زمان به‌روزرسانی جمله راهنما
  hint_sentence_fa: { type: String }, // جمله راهنما
  hint_sentence_fa_update_time: { type: String, default: defaultUpdateTime }, // زمان به‌روزرسانی جمله راهنما
  // فیلد زیر باید باشد که کلمات هم معنی راحت تر و بهتر استخراج شوند

  // اونهایی که نمیخواد و داینامیک ایجاد میشن برای گذاشتن در انکی
  keyWords: { type: String }, // کلیدواژه‌ها
  first_letter_en_hint: { type: String }, // اولین حرف
  first_letter_fa_hint: { type: String }, // اولین حرف
  // actor: { type: String }, // بازیگر
  hint_to_select: { type: String }, // راهنمای انتخاب
  meaning_visual: { type: String }, //F

  other_meanings_en: { type: String }, // سایر معانی انگلیسی
  mixed_sentence_fa: { type: String }, // جمله ترکیبی لغت
  // آینده چون خیلی از فیلد ها خالی میباشدند و با جی پی تی
  // word_note: { type: String }, // توضیحات لغت
  // common_error: { type: String }, // خطای رایج
};

const wordSchema = new mongoose.Schema(objectOfSchema);
const recordLimit = 30;
wordSchema.statics.findByWordForBase = async function (word) {
  const doc = await this.findOne({ base_form: word })
    .select("_id meaning_fa sentence_en")
    .lean();
  return doc;
};

wordSchema.statics.insertNewBaseMeaning = async function (
  base_form,
  phonetic_us,
  meaning_fa,
  sentence_en
) {
  const existing = await this.findOne({ base_form, phonetic_us, meaning_fa });
  if (existing) {
    console.log(`⚠️ واژه "${base_form}" از قبل وجود دارد.`);
    return existing; // سند موجود را برگردان
  }

  const doc = await this.create({
    base_form,
    phonetic_us,
    meaning_fa,
    sentence_en,
  });

  console.log(`✅ واژه "${base_form}" با موفقیت اضافه شد.`);
  return doc;
};
wordSchema.statics.findByFields = async function (fieldsArray) {
  const projection = {};
  fieldsArray.forEach((field) => {
    projection[field] = 1;
  });

  const words = await this.find({})
    .select(projection)
    .limit(recordLimit)
    .lean();

  return words;
};
// 🔍 استخراج تمام معانی ناقص (example_meaning_fa خالی)
wordSchema.statics.findUnFinishedMeaningsPart1 = async function () {
  const words = await this.find({
    example_meaning_fa: { $in: [null, ""] },
  })
    .limit(1)
    // .select(
    //   "_id base_form meanings._id meanings.meaning_fa meanings._id meanings.sentence_en"
    // )
    .lean();

  return words;
};
wordSchema.statics.findUnFinishedMeaningsPart2 = async function () {
  const words = await this.find({
    $or: [{ hint_sentence: { $exists: false } }, { hint_sentence: "" }],
  })
    .limit(30)
    .select("_id  meaning_fa phonetic_us")
    .lean();
  return words;
};

wordSchema.statics.updateAllParts = async function (Obj) {
  const word = await Word.findById(Obj._id);

  if (!word) throw new Error("Word not found with: " + JSON.stringify(Obj));

  for (const key in Obj) {
    if (!Obj.hasOwnProperty(key)) continue;

    const oldVal = word[key];
    const newVal = Obj[key];

    // skip null/undefined/empty
    const isEmpty = (v) =>
      v == null || (typeof v === "string" && v.trim() === "");

    if (!isEmpty(oldVal) && !isEmpty(newVal)) {
      if (String(oldVal) !== String(newVal)) {
        console.log(`[word.js:117]`, word, Obj);
        throw new Error(
          `Field "${key}" mismatch: existing "${oldVal}", new "${newVal}"`
        );
      }
    }
  }
  assignNonEmpty(word, Obj);
  await word.save();
};
wordSchema.statics.updateFieldByTime = async function (id, field, value) {
  const update = {};
  let timeField = field + "_update_time";
  update[field] = value;
  update[timeField] = Date.now().toString();
  const word = await Word.findByIdAndUpdate(id, update, { new: true });
  return word;
};
wordSchema.statics.updateFieldsWithTimeBy_id = async function (word) {
  const update = setObjectForCreateOrUpdate(word);
  const wordUpdated = await Word.updateOne({ _id: word._id }, update);
  return wordUpdated;
};
wordSchema.statics.createWithTime = async function (word) {
  const newWord = setObjectForCreateOrUpdate(word);
  const newDbWord = await Word.create(newWord);
  return newDbWord;
};
function setObjectForCreateOrUpdate(word) {
  const update = {};
  Object.entries(word).forEach(([field, value]) => {
    if (field === "_id") return;
    update[field] = value;
    let timeField = field + "_update_time";
    if (Object.hasOwn(objectOfSchema, timeField)) {
      update[timeField] = Date.now().toString();
    }
  });
  return update;
}
function assignNonEmpty(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (v === "" || v === null || v === undefined) continue;
    if (typeof v === "object" && !Array.isArray(v) && target[k]) {
      assignNonEmpty(target[k], v);
    } else {
      target[k] = v;
    }
  }
}

const Word = mongoose.model("Word", wordSchema);
module.exports = Word;
async function unset() {
  const fieldsToUnset = {
    // base_form_update_time: ""
    // phonetic_us_update_time:""
    // meaning_fa: { type: String, required: true },
    // pos: { type: String }, //F
    // concept_explained: { type: String }, // توضیح مفهوم
    // concept_explained_update_time:""
    // concept_explained_fa: { type: String }, // توضیح مفهوم به فارسی
    // concept_explained_fa_update_time: ""
    // concept_bucket: { type: String }, // سطل مفهوم
    // concept_bucket_update_time: "",
    // sentence_en: "",
    // sentence_en_update_time: ""
    // example_meaning_fa: "",
    // example_meaning_fa_update_time: "",
    // learning_depth: { type: Number }, // عمق یادگیری
    // mixed_sentence: { type: String }, // جمله ترکیبی
    // category: { type: String }, // دسته‌بندی
    // typeOfWordInDb: "temp",
    // hint_sentence: ""
    // hint_sentence_update_time: "",
    // hint_sentence_fa: ""
    // hint_sentence_fa_update_time: ""
    // hint_sentence_outputs: ""
    // hint_sentence_outputs_fa: ""
    // actor:"",
    // anki_link_id: "",
    // common_error: "",
    // concept_explained: "",
    // hint_to_select: "",
    // keyWords: "",
    // mixed_sentence: "",
    // mixed_sentence_fa: "",
    // other_meanings_en: "",
    // pos: "",
    // word_note: "",
    // meaning_visual: "",
    // hint_sentence: "",
    // hint_sentence_outputs: "",
    // hint_sentence_fa: "",
    // meaning_fa_arrayStr: "",
  };

  // 🔹 پاک کردن تمام این فیلدها از تمام اسناد
  const result = await Word.updateMany({}, { $set: fieldsToUnset });

  console.log(`${result.modifiedCount} سند به‌روزرسانی شد`);
}
// unset();
