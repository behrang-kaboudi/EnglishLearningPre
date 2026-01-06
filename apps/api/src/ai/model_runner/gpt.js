import OpenAI from "openai";
import fs from "fs";

const client = new OpenAI({
  apiKey:
    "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", // یا مستقیم رشتهٔ کلید؛ بهتره از env استفاده کنی
});
let logLocation = "apps/api/src/ai/model_runner/logs.txt";
import crypto from "crypto";

export function checkPrompt(prompt) {
  // const length = prompt.length;
  // const hash = crypto.createHash("md5").update(prompt).digest("hex");
  // console.log("Characters:", length);
  // console.log("MD5 Hash:", hash);
  // return { length, hash };
}

/**
 * generateStoryChat
 * @param {Object} params
 * @param {Object} params.item             // شیء دیتاست (همون رکورد)
 * @param {string} params.systemPrompt     // پرامپت مادر (قوانین + مثال‌ها)
 * @param {string} [params.cacheRetention] // مثلا "24h" یا null/undefined برای بدون کش
 * @param {string} [params.task]           // متن وظیفه برای role:user (اختیاری)
 */
export async function gptChat({
  itemString,
  systemPrompt,
  cacheRetention = "24h",
}) {
  //   console.log(`[gpt.js:22]`, item, systemPrompt, cacheRetention);
  //   console.log("systemPrompt TYPE:", typeof systemPrompt);
  let promptInfo = checkPrompt(systemPrompt);
  console.log(`[gpt.js:35] checkPrompt info prompting .......`, promptInfo);
  const resp = await client.chat.completions.create({
    model: "gpt-5.1",
    prompt_cache_retention: cacheRetention,
    // اگر cacheRetention داده شده باشد، پارامتر prompt_cache_retention ست می‌شود
    // ...(cacheRetention && { prompt_cache_retention: cacheRetention }),

    messages: [
      {
        role: "system",
        content: systemPrompt, // پرامپت مادر از ورودی
      },
      {
        role: "user",
        content: itemString,
      },
    ],
  });

  console.log("GPT usage:", resp.usage);
  //   fs.appendFileSync(
  //     logLocation,
  //     `\n\n[${new Date().toISOString()}] Usage: ${JSON.stringify(
  //       resp.usage
  //     )}\nResponse: ${JSON.stringify(resp.usage)}\n`
  //   );
  return resp.choices[0].message.content;
}
// مثال استفاده
// js
// Copy code
// const baseSystemPrompt = `
// ROLE: Logical & Realistic Draft Story Generator
// Your task:
// You will receive an object. generate exactly ONE field named "Draft_Story".
// ...
// `; // پرامپت مادر ثابتی که دوست داری کش شود

// const item = {
//   _id: "69110f9a4c5a50b42029e079",
//   meaning_fa: "دورهٔ کوتاه و فشردهٔ کار",
//   keyWords: { symbol: "سِپَر", meaning: "bumper - shield" },
//   actor: "تابلو فروش",
// };

// (async () => {
//   const story = await generateStoryChat({
//     item,
//     systemPrompt: baseSystemPrompt,
//     cacheRetention: "24h", // یا مثلا "1h" یا null برای بدون کش
//     task: "Generate Draft_Story for this item", // اختیاری
//   });

//   console.log(story);
// })();
