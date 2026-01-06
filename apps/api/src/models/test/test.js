const { number } = require("joi");
const mongoose = require("mongoose");
const testSchema = new mongoose.Schema({
  userName: String,
  time: Number,
});

/**
 * پیدا کردن یا ساخت رکورد تست بر اساس userName
 * @param {string} userName
 * @returns {Promise<Test>} رکورد تست
 */
testSchema.statics.findOrCreateByUserName = async function (userName) {
  let record = await this.findOne({ userName });
  if (record) return record;
  record = await this.create({ userName, time: Date.now() });
  return record;
};
const Test = mongoose.model("Test", testSchema);
module.exports = Test;
