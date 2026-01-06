import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";
import fs from "fs";
const key = "AIzaSyAPc8Pn8UOuRkiSrbfEb0Ie-vDcK9sxnLs";
const modelName = "gemini-2.5-flash";
let cacheFilePath =
  "/Users/seyedbehrangkaboudi/Downloads/Projects/EnglishLearning/apps/api/src/ai/model_runner/caches.json";

const ai = new GoogleGenAI({ apiKey: key });
function normalizeRules(rules) {
  return rules
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trim()) // مهم‌ترین بخش
    .filter((line) => line.length > 0)
    .join("\n");
}

async function getCacheUsage(cacheNameInServer) {
  let serverCaches = await ai.caches.list();
  //   console.log(`[gemini.js:2888888888]`, serverCaches);
  let cache = serverCaches.pageInternal.find(
    (c) => c.name === cacheNameInServer
  );

  if (!cache) return null;

  return {
    accessCount: cache.usageMetadata?.accessCount ?? 0,
    lastAccess: cache.usageMetadata?.lastAccessTime ?? null,
    created: cache.usageMetadata?.createTime ?? null,
  };
}

async function getCacheName(displayName, rules) {
  if (!fs.existsSync(cacheFilePath)) {
    fs.writeFileSync(cacheFilePath, JSON.stringify([], null, 2));
  }
  let jasonCache = fs.readFileSync(cacheFilePath, "utf-8");
  let caches = JSON.parse(jasonCache);
  let cacheIndex = -1;
  for (let i = 0; i < caches.length; i++) {
    if (caches[i].displayName === displayName) {
      cacheIndex = i;
      break;
    }
  }
  if (cacheIndex >= 0) {
    // console.log("Cache already exists:", cacheNameInServer);

    let available = await getCacheUsage(caches[cacheIndex].cacheNameInServer);
    if (available) {
      return caches[cacheIndex].cacheNameInServer;
    }
  }
  let obj = {
    // id: name,
    // displayName: name,
    model: modelName,
    ttlSeconds: 86400,
    config: { systemInstruction: rules },
  };

  const cache = await ai.caches.create(obj);
  if (cacheIndex >= 0) {
    caches[cacheIndex].cacheNameInServer = cache.name;
  } else {
    caches.push({
      displayName: displayName,
      cacheNameInServer: cache.name,
    });
  }

  fs.writeFileSync(cacheFilePath, JSON.stringify(caches, null, 2));
  //   console.log("Created new cache:", cache.name);
  return cache.name;
}

export async function geminiAIChatCache({
  itemString,
  systemPrompt,
  cacheName,
}) {
  const cacheNameInServer = await getCacheName(cacheName, systemPrompt);

  const result = await ai.models.generateContent({
    model: modelName,
    contents: [
      {
        role: "user",
        parts: [{ text: itemString }],
      },
    ],
    config: {
      cachedContent: cacheNameInServer,
    },
  });

  //TODO: comment
  // console.log(`[gemini.js:87]`, cacheNameInServer);

  console.log(`[gemini.js:95]`, result.usageMetadata);
  return result.text;
  //   return response.text;
}

export async function geminiAIChat() {
  const response = await ai.models.generateContent({
    model: modelName,
    contents: "Explain how AI works in a few words",
  });
  console.log(response.text);
}

// geminiAIChat();

// const response = await ai.models.generateContent({
//   model: modelName,
//   contents: "Please summarize this transcript",
//   config: { cachedContent: cache.name },
// });
