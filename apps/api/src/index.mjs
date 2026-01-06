process.env.TemplateNumber = "25";
import "dotenv/config";
import { EventEmitter } from "events";
import { Status } from "./routes/test1.mjs";
console.log("Status1:", Status);
import * as server from "./routes/server/server.js";

process.setMaxListeners(2000);
EventEmitter.prototype._maxListeners = 100;

// اجرای سرور به سبک ES Module
try {
  await server.main();
} catch (err) {
  console.error("Fatal start error:", err);
  process.exit(1);
}

// برای لاگ بهترِ خطاهای ناگرفته — اختیاری
process.on("unhandledRejection", (err) => {
  console.error("unhandledRejection:", err);
});
process.on("uncaughtException", (err) => {
  console.error("uncaughtException:", err);
  process.exit(1);
});

import OpenAI from "openai";
import fs from "fs";

const client = new OpenAI({
  apiKey:
    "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", // یا مستقیم رشتهٔ کلید؛ بهتره از env استفاده کنی
});
// async function ttsCostTest() {
//   try {
//     // جمله پایه
//     const base = "Citizens must - پیروی کنند - every safety rule.";

//     // تکرار جمله برای رسیدن به ~1 cent
//     const repeatCount = 40; // هر بار ~2.5 ثانیه → مجموع ~100 ثانیه (~1.66 دقیقه)

//     const text = Array(repeatCount).fill(base).join(" ");

//     const response = await client.audio.speech.create({
//       model: "gpt-4o-mini-tts",
//       voice: "nova",
//       format: "mp3",
//       input: text,
//     });

//     const buffer = Buffer.from(await response.arrayBuffer());
//     fs.writeFileSync("tts_1cent_test.mp3", buffer);

//     console.log("فایل tts_1cent_test.mp3 ساخته شد. هزینه ~0.01$ است.");
//   } catch (err) {
//     console.error("خطا در TTS:", err);
//   }
// }
// ttsCostTest();

// async function ttsPersian() {
//   try {
//     const text = "Citizens must --- پیروی کنند - every safety rule.";

//     const response = await client.audio.speech.create({
//       // یکی از مدل‌های TTS:
//       // "gpt-4o-mini-tts" یا "tts-1" یا "tts-1-hd"
//       model: "gpt-4o-mini-tts",
//       // model: "tts-1-hd",

//       voice: "nova",   // فعلاً همهٔ صداها برای انگلیسی بهینه‌اند، ولی روی فارسی هم جواب می‌دهند
//       format: "mp3",    // فرمت خروجی: mp3, wav, flac, ...
//       input: text,      // متن فارسی
//     });

//     // بدنهٔ باینری را به فایل صوتی تبدیل می‌کنیم
//     const buffer = Buffer.from(await response.arrayBuffer());
//     fs.writeFileSync("output-fa1.mp3", buffer);

//     console.log("فایل output-fa.mp3 ساخته شد.");
//   } catch (err) {
//     console.error("خطا در TTS:", err);
//   }
// }

// ttsPersian();
