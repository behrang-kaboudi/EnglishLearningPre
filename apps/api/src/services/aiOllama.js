// async function getAIAnswer({
//   model = "gemma3:12b",
//   prompt = "Hi",
//   callback = () => {},
//   stream = false,
// } = {}) {
//   const res = await fetch("http://localhost:11434/api/generate", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     // body: JSON.stringify({
//     //   model: model,
//     //   prompt: prompt,
//     //   stream: true,
//     // }),
//     body: JSON.stringify({
//       model: model,
//       prompt: prompt,
//       stream: stream,
//       options: {
//         temperature: 0.0,
//         // top_p: 0.9,
//         // top_k: 40,
//         // min_p: 0.05,
//         // num_predict: 256,
//         // num_ctx: 8192,
//         // repeat_penalty: 1.1,
//         // repeat_last_n: 64,
//         // seed: 1234,
//         // stop: ["END", "</s>"],
//         // mirostat: 0,
//         // mirostat_eta: 0.1,
//         // mirostat_tau: 5.0,
//         // tfs_z: 1.0,
//         // typical_p: 0.9,
//         // presence_penalty: 0.0,
//         // frequency_penalty: 0.0,
//         // penalize_newlines: false,
//       },
//       // raw: true,
//       keep_alive: "20m",
//       // format: "json",
//       // system: "You are a helpful assistant.",
//       // template: "",
//       // context: [],
//       // messages: [],
//       // images: [],
//       // suffix: "",
//       // tools: [],
//     }),
//   });
//   if (!stream) {
//     const text = await res.text();
//     const wrapper = JSON.parse(text);
//     return wrapper.response;
//   }
//   const reader = res.body.getReader();
//   const decoder = new TextDecoder("utf-8");

//   let buffer = "";
//   let finalText = "";

//   while (true) {
//     const { value, done } = await reader.read();
//     if (done) break;

//     buffer += decoder.decode(value, { stream: true });

//     const lines = buffer.split("\n");
//     buffer = lines.pop(); // آخرین خط ناقص را نگه می‌داریم

//     for (const line of lines) {
//       if (!line.trim()) continue;
//       try {
//         const chunk = JSON.parse(line);
//         if (chunk.response) {
//           finalText += chunk.response;
//           // process.stdout.write(chunk.response); // نمایش لحظه‌ای
//           callback(chunk.response);
//         }
//       } catch (err) {
//         // خط نیمه‌کاره بود → اشکالی ندارد
//       }
//     }
//   }

//   // console.log("\n\nFULL TEXT:\n", finalText);

//   return finalText;
// }
async function getAIAnswer({
  model = "gemma3:12b",

  prompt = "Hi",
  callback = () => {},
  stream = false,
} = {}) {
  const res = await fetch("http://localhost:1234/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      // model: model,
      messages: [{ role: "user", content: prompt }],
      stream: false,
      options: {
        // temperature: 0.,
        // top_p: 0.9,
        // top_k: 40,
        // min_p: 0.05,
        // num_predict: 256,
        // num_ctx: 8192,
        // repeat_penalty: 1.1,
        // repeat_last_n: 64,
        // seed: 1234,
        // stop: ["END", "</s>"],
        // mirostat: 0,
        // mirostat_eta: 0.1,
        // mirostat_tau: 5.0,
        // tfs_z: 1.0,
        // typical_p: 0.9,
        // presence_penalty: 0.0,
        // frequency_penalty: 0.0,
        // penalize_newlines: false,
      },
      // raw: true,
      // keep_alive: "20m",
      // format: "json",
      // system: "You are a helpful assistant.",
      // template: "",
      // context: [],
      // images: [],
      // suffix: "",
      // tools: [],
    }),
  });
  const data = await res.json();
  // console.log(`[aiOllama.js:136]`, data);
  return data.choices[0].message.content;
}

function extractJSONFromText(arrayText) {
  let text = arrayText.replace("```json", "");
  text = text.replace("```", "");
  return JSON.parse(text.trim());
}

// getAIAnswer();
module.exports = { getAIAnswer, extractJSONFromText };
