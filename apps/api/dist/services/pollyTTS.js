import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";
import * as sdk from "microsoft-cognitiveservices-speech-sdk";
import fs from "fs";
import axios from "axios";
import ffmpeg from "fluent-ffmpeg";
import path from "path";

import OpenAI from "openai";

const client = new OpenAI({
  apiKey:
    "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", // یا مستقیم رشتهٔ کلید؛ بهتره از env استفاده کنی
});
const region = "eastus"; // region خودت
const key =
  "8VEIcdWIG7qCrkcDPASIt9a5oOlP8t10zpAbwKPxzyWfPVx60VBwJQQJ99BLACYeBjFXJ3w3AAAYACOGBkVp"; //
const tempLocation = path.join("public", "audio", "temp");
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// --- تقسیم متن ---
function splitTextForSSml(text) {
  const voices = {
    fa: "fa-IR-FaridNeural",
    en: "en-US-GuyNeural",
  };
  const segments =
    text.match(
      /(?:[\u0600-\u06FF\u200C‌،؛.!؟…\u2026]+(?:\s+[\u0600-\u06FF\u200C‌،؛.!؟…\u2026]+)*)|(?:[a-zA-Z0-9.,'":;!?…\u2026-]+(?:\s+[a-zA-Z0-9.,'":;!?…\u2026-]+)*)/g
    ) || [];

  const cleaned = [];
  segments.map((s) => s.trim()).filter(Boolean);
  for (const seg of segments.map((s) => s.trim()).filter(Boolean)) {
    // اگر فقط علائم بود، بچسبان به قبلی
    if (/^[.,!?؟؛:؛،…\u2026]+$/.test(seg) && cleaned.length) {
      cleaned[cleaned.length - 1] += seg;
      continue;
    }

    // اگر شامل حرف یا عدد است
    if (/[\u0600-\u06FFa-zA-Z0-9]/.test(seg)) {
      const last = cleaned[cleaned.length - 1];

      // بررسی اینکه آیا هر دو فارسی هستند
      const bothPersian =
        last &&
        /^[\u0600-\u06FF\s‌،؛.!؟…\u2026]+$/.test(last) &&
        /^[\u0600-\u06FF\s‌،؛.!؟…\u2026]+$/.test(seg);

      // بررسی اینکه آیا هر دو انگلیسی هستند
      const bothEnglish =
        last &&
        /^[a-zA-Z0-9\s.,'":;!?…\u2026-]+$/.test(last) &&
        /^[a-zA-Z0-9\s.,'":;!?…\u2026-]+$/.test(seg);

      // اگر هر دو فارسی یا هر دو انگلیسی → بچسبان
      if (bothPersian || bothEnglish) {
        cleaned[cleaned.length - 1] = last + " " + seg;
      } else {
        cleaned.push(seg);
      }
    }
  }
  return cleaned;
}
function createSegment(parts) {
  let segments = [];
  for (const part of parts) {
    let obj = {};
    const isEnglish = /[a-zA-Z]/.test(part);
    obj.lang = isEnglish ? "en" : "fa";
    obj.part = part;
    segments.push(obj);
  }
  return segments;
}

function createSSMLSegment(parts) {
  let ssml = `<speak xmlns="http://www.w3.org/2001/10/synthesis" version="1.0" xml:lang="fa-IR">`;
  for (const part of parts) {
    const isEnglish = /[a-zA-Z]/.test(part);
    const voice = isEnglish ? "en-US-GuyNeural" : "fa-IR-faridNeural";
    ssml += ` 
    <voice name="${voice}">
        <prosody rate="${isEnglish ? 0.9 : 0.95}">
        ${part.trim()}
        </prosody>
    </voice>
    `;
    let clean = part.trim();
  }
  ssml += "</speak>";
  return ssml;
  //   `
  //   <voice name="fa-IR-DilaraNeural">
  //     <prosody rate="0.95">
  //       یادگیرندگان اغلب آن را مانند حرف ربط به کار می‌برند.
  //     </prosody>
  //   </voice>
  //   <voice name="en-US-GuyNeural">
  //     <prosody rate="0.9">
  //       ✗ He was late therefore he missed the bus → ✓ He was late; therefore, he missed the bus.
  //     </prosody>
  //   </voice>
  // `;
}
// export async function textToMP3_MetavoiceFA(
//   text,
//   outputPath = "output-fa.mp3",
//   language = "both"
// ) {
//   if (language === "both") {
//     return await textToMP3_MetaVoiceFA_Bilingual(text, outputPath);
//   }
//   // پیکربندی سرویس گفتار آژور برای فارسی
//   const speechConfig = sdk.SpeechConfig.fromSubscription(key, region);
//   //   speechConfig.speechSynthesisLanguage = "fa-IR";
//   //   speechConfig.speechSynthesisVoiceName = "fa-IR-DilaraNeural"; // صدای معتبر فارسی در آژور
//   speechConfig.speechSynthesisOutputFormat =
//     sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

//   const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outputPath);
//   const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);
//   let parts = splitTextForSSml(text);
//   let ssml = createSSMLSegment(parts);
//   //   console.log(`[pollyTTS.js:432]`, ssml);
//   await delay(20);
//   return new Promise((resolve, reject) => {
//     synthesizer.speakSsmlAsync(
//       ssml,
//       (result) => {
//         if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
//           synthesizer.close();
//           resolve(outputPath);
//         } else {
//           synthesizer.close();
//           reject(new Error(result.errorDetails));
//         }
//       },
//       (error) => {
//         synthesizer.close();
//         reject(error);
//       }
//     );
//   });
// }
export async function textToMP3_MetavoiceFA(text, outputPath, language = "fa") {
  if (language === "both") {
    return await textToMP3_MetaVoiceFA_Bilingual(text, outputPath);
  }

  const speechConfig = sdk.SpeechConfig.fromSubscription(key, region);
  speechConfig.speechSynthesisOutputFormat =
    sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

  const parts = splitTextForSSml(text);
  const ssml = createSSMLSegment(parts);

  return new Promise((resolve, reject) => {
    const synthesizer = new sdk.SpeechSynthesizer(speechConfig);
    const audioChunks = [];
    let finished = false;

    const timer = setTimeout(() => {
      if (!finished) {
        finished = true;
        synthesizer.close();
        reject(new Error("Azure TTS timeout"));
      }
    }, 1500);

    synthesizer.synthesizing = (_s, e) => {
      if (e?.result?.audioData) {
        audioChunks.push(Buffer.from(e.result.audioData));
      }
    };

    synthesizer.speakSsmlAsync(
      ssml,
      (result) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        synthesizer.close();

        if (result.reason !== sdk.ResultReason.SynthesizingAudioCompleted) {
          return reject(new Error(result.errorDetails || "Azure TTS failed"));
        }

        const buffer = Buffer.concat(audioChunks);
        if (!buffer.length) {
          return reject(new Error("Empty audio buffer"));
        }

        fs.writeFileSync(outputPath, buffer);
        resolve(outputPath);
      },
      (err) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        synthesizer.close();
        reject(err);
      }
    );
  });
}

async function textToMP3_MetaVoiceFA_Bilingual(text, outputPath) {
  // این تابع متن دو زبانه را به درستی مدیریت می‌کند
  // تقسیم متن به بخش‌های فارسی و انگلیسی
  let parts = splitTextForSSml(text);
  // let segments = createSegment(parts);
  let newText = " . " + parts.join(" --- ");
  newText = newText.replaceAll("*", " ").trim();
  console.log(`[pollyTTS.js:154]`, newText);
  return await ttsPersian(newText, outputPath);
}
async function ttsPersian(text, outputPath) {
  try {
    const response = await client.audio.speech.create({
      // یکی از مدل‌های TTS:
      // "gpt-4o-mini-tts" یا "tts-1" یا "tts-1-hd"
      model: "gpt-4o-mini-tts",
      // model: "tts-1-hd",

      voice: "nova", // فعلاً همهٔ صداها برای انگلیسی بهینه‌اند، ولی روی فارسی هم جواب می‌دهند
      format: "mp3", // فرمت خروجی: mp3, wav, flac, ...
      input: text, // متن فارسی
    });

    // بدنهٔ باینری را به فایل صوتی تبدیل می‌کنیم
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(outputPath, buffer);

    console.log(`فایل ${outputPath} ساخته شد.`);
    return true;
  } catch (err) {
    console.error("خطا در TTS:", err);
  }
}
let testText = `یادگیرندگان اغلب آن را مانند حرف ربط به کار می‌برند، درحالی‌که معمولاً بین دو جملهٔ مستقل و با ویرگول می‌آید. ✗ *He was late therefore he missed the bus* → ✓ *He was late; therefore, he missed the bus*`;
testText = `یادگیرندگان اغلب واژهٔ **“however”** را مانند حرف ربط و همچنین برخی **حروف اضافه** مانند **“despite”** یا **“in spite of”** را اشتباه به‌جای هم به کار می‌برند، درحالی‌که هرکدام نقش متفاوتی دارند:
در انگلیسی رسمی، **“however”** بین دو جملهٔ مستقل و معمولاً با نقطه‌ویرگول و ویرگول می‌آید،
اما **“despite”** و **“in spite of”** پیش از اسم یا اسم‌مصدر (gerund) می‌آیند.

✗ *He was tired however he went to work despite of the rain*
→ ✓ *He was tired; however, he went to work despite the rain.*
`;
// console.log(`[pollyTTS.js:65]`, textToMP3_MetavoiceFA(testText));
// --- تابع اصلی ---
export async function generateSpeechFromMixedText(
  text,
  outputFile = "combined.mp3"
) {
  await delay(20);
  const synthesize = async (ssml, fileAddress, retryCount = 0) => {
    const url = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
    try {
      const res = await axios.post(url, ssml, {
        headers: {
          "Ocp-Apim-Subscription-Key": key,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-24khz-160kbitrate-mono-mp3",
        },
        responseType: "arraybuffer",
        timeout: 15000,
      });
      fs.writeFileSync(fileAddress, res.data);
      console.log(`✅ Saved file from API ${fileAddress}`);
    } catch (err) {
      const status = err.response?.status;
      if (status === 429 && retryCount < 5) {
        const wait = 6000 * (retryCount + 1); // backoff
        console.warn(`[API] ⚠️ 429 received. Retrying in ${wait} ms...`);
        await delay(wait);
        return synthesize(ssml, fileAddress, retryCount + 1);
      } else if (status >= 500 && retryCount < 3) {
        console.warn(`[API] ⚠️ Server error ${status}. Retrying...`);
        await delay(20);
        return synthesize(ssml, fileAddress, retryCount + 1);
      } else {
        console.error(`[API] ❌ Speech synth failed: ${status || err.message}`);
        throw err;
      }
    }
  };

  const parts = splitTextToSsmlSegments(text);
  //   console.log(`[pollyTTS.js:173]`, parts);
  //   return true;

  if (parts.length === 0) {
    console.error("❌ No valid text segments found");
    return;
  }

  const audioFiles = [];

  if (!fs.existsSync(tempLocation))
    fs.mkdirSync(tempLocation, { recursive: true });
  async function runSynthesizeSafe(ssml, filePath) {
    try {
      await synthesize(ssml, filePath);
      console.log("✅ synthesize finished successfully:", filePath);
      return true; // یعنی عملیات با موفقیت انجام شد
    } catch (err) {
      console.error("❌ synthesize failed:", filePath, err.message);
      return false; // یعنی عملیات شکست خورد
    }
  }
  await delay(60);
  // به‌جای ارسال هم‌زمان، ترتیبی انجام بده (تا throttling رخ ندهد)
  let time = Date.now();
  for (let i = 0; i < parts.length; i++) {
    const fileName = time + `part_${i + 1}.mp3`;
    const filePath = path.join(tempLocation, fileName);

    const success = await runSynthesizeSafe(parts[i].ssml, filePath);
    if (!success) {
      //حذف فایلهای ناقص در صورت وجود

      // تابع مقدار فالسی برگداند، یعنی شکست خورد
      console.error(`❌ Skipping part due to synthesis failure: ${fileName}`);
      return false;
    }

    await delay(50); // فاصله بین درخواست‌ها برای اطمینان از عدم 429

    const stats = fs.statSync(filePath);
    await delay(50);
    if (stats.size > 200) {
      audioFiles.push(filePath);
    } else {
      //حذف فایلهای ناقص در صورت وجود

      // تابع مقدار فالسی برگداند، یعنی شکست خورد
      console.error(`❌ Skipping part due to synthesis failure: ${fileName}`);
      return false;
    }
  }

  if (audioFiles.length === 0) {
    console.error("❌ No valid audio files to merge.");
    return false;
  }
  let trimmedFiles = [];
  await delay(50);
  try {
    trimmedFiles = await trimSilenceForParts(audioFiles);
    console.log(`[pollyTTS.js:257]`, trimmedFiles);
  } catch (err) {
    console.error("❌ Error during silence trimming:", err);
    return false;
  }

  const mainLocation = path.join("public", "audio", outputFile);
  await delay(50);

  try {
    const success = await new Promise((resolve) => {
      const cmd = ffmpeg();

      // اضافه کردن ورودی‌ها
      trimmedFiles.forEach((f) => cmd.input(f));

      // ایجاد فیلتر concat پویا
      const concatInputs = trimmedFiles.map((_, i) => `[${i}:a]`).join("");
      const filter = `${concatInputs}concat=n=${trimmedFiles.length}:v=0:a=1[a]`;

      cmd
        .complexFilter([filter])
        .outputOptions([
          "-map [a]", // خروجی صدای نهایی
          "-acodec libmp3lame", // کدک مطمئن
          "-ar 44100", // نرخ نمونه‌برداری ثابت
          "-ac 2", // استریو
          "-b:a 192k", // بیت‌ریت مناسب
        ])
        .on("end", () => {
          console.log(`🎧 Final file created: ${mainLocation}`);
          resolve(true);
        })
        .on("error", (err) => {
          console.error("❌ 268 FFmpeg merge error:", err);
          resolve(false);
        })
        .save(mainLocation);
    });

    return success;
  } catch (err) {
    console.error("❌ 276 FFmpeg merge error :", err);
    return false;
  }
}
// const text = `You must پِی‌رَوی کَردَن by the law.
// `;
// generateSpeechFromMixedText(text, "combined_output.mp3");
const polly = new PollyClient({
  region: "us-east-1",
  credentials: {
    accessKeyId: "AKIAYXWBNUU55FLHOG47", // process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: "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", // process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export async function textToMP3(text, outputPath = "output.mp3") {
  const params = {
    OutputFormat: "mp3",
    Text: text,
    VoiceId: "Joanna",
    Engine: "neural",
    LanguageCode: "en-US",
  };

  const command = new SynthesizeSpeechCommand(params);
  const response = await polly.send(command);
  fs.writeFileSync(
    outputPath,
    Buffer.from(await response.AudioStream.transformToByteArray())
  );
  return outputPath;
}
// export async function textToMP3_MetavoiceFA(
//   text,
//   outputPath = "output-fa.mp3"
// ) {
//   if (!text || text.trim() === "") {
//     throw new Error("Text must not be empty or null.");
//   }

//   // دریافت کلید و ناحیه از متغیرهای محیطی
//   const speechKey =
//     "CAHtsTGHcjUrGn5lpupRvGOwU4WsPweR6askCzaziRECdxqjBG0RJQQJ99BJACYeBjFXJ3w3AAAYACOG3CGY"; // process.env.AZURE_SPEECH_KEY;
//   const speechRegion = "eastus"; //process.env.AZURE_SPEECH_REGION;

//   if (!speechKey || !speechRegion) {
//     throw new Error("Azure Speech credentials are missing.");
//   }

//   // پیکربندی سرویس گفتار آژور برای فارسی
//   const speechConfig = sdk.SpeechConfig.fromSubscription(
//     speechKey,
//     speechRegion
//   );
//   speechConfig.speechSynthesisLanguage = "fa-IR";
//   speechConfig.speechSynthesisVoiceName = "fa-IR-DilaraNeural"; // صدای معتبر فارسی در آژور
//   speechConfig.speechSynthesisOutputFormat =
//     sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

//   const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outputPath);
//   const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

//   return new Promise((resolve, reject) => {
//     synthesizer.speakTextAsync(
//       text,
//       (result) => {
//         if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
//           synthesizer.close();
//           resolve(outputPath);
//         } else {
//           synthesizer.close();
//           reject(new Error(result.errorDetails));
//         }
//       },
//       (error) => {
//         synthesizer.close();
//         reject(error);
//       }
//     );
//   });
// }

// textToMP3_MetavoiceFA(testText, "testOutput-fa.mp3");
