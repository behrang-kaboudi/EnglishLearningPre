const mongoose = require("mongoose");
const {
  default: prompts,
} = require("../../../../web/react/src/islands/pages/words/prompts");

const addPromptSchema = new mongoose.Schema({
  field_name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  order: { type: Number, default: 0 },
  prompt: [{ type: String }],
});
addPromptSchema.statics.findByFieldName = function (field_name) {
  return this.findOne({ field_name });
};
addPromptSchema.statics.insertNewPrompt = async function (obj) {
  //     field_name,
  //   description,
  //   category
  // 1️⃣ چک کردن وجود پرامپت

  const existing = await this.findOne({ field_name: obj.field_name });
  if (existing) {
    // 2️⃣ اگر پرامپت وجود داشت، آن را به‌روزرسانی کن
    // existing.title = title;
    // existing.category = category;
    return existing; //existing.save();
  }
  // 3️⃣ اگر پرامپت وجود نداشت، یک پرامپت جدید ایجاد کن
  const newPrompt = new this(obj);
  return newPrompt.save();
};
module.exports = mongoose.model("AddPrompt", addPromptSchema);
