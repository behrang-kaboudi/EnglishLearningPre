// src/services/runLocalModel.js

import fs from "fs";
import { spawn, exec } from "child_process";
import util from "util";

const execPromise = util.promisify(exec);

const basePath =
  "/Users/seyedbehrangkaboudi/Downloads/Projects/AIModel/MLX/gemma-3-12b-it-mlx-q8";
const adaptersPath =
  "/Users/seyedbehrangkaboudi/Downloads/Projects/AIModel/MLX/adapters/";
const pythonPath =
  "/Users/seyedbehrangkaboudi/Downloads/Projects/AIModel/MLX/venv/bin/python";

const SERVER_PORT = 8085; // پورت متفاوت برای جلوگیری از تداخل
const TIMEOUT_MS = 10 * 60 * 1000; // ۱۰ دقیقه

// متغیرهای وضعیت (فقط برای مدیریت در طول عمر همین پروسه نود)
// نکته: وقتی نود ریست شود، اینها null می‌شوند، اما سرور واقعی ممکن است هنوز باز باشد.
let shutdownTimer = null;

/**
 * ذخیره‌سازی پرامپت طولانی در فایل (اختیاری، برای دیباگ)
 */
function savePromptToFile(text) {
  const dir = "src/prompts/final";
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const path = `${dir}/prompt_${Date.now()}.txt`;
  fs.writeFileSync(path, text, "utf8");
  return path;
}

/**
 * بررسی اینکه آیا سرور روی پورت فعال است یا خیر
 */
async function isServerRunning() {
  try {
    const res = await fetch(`http://127.0.0.1:${SERVER_PORT}/v1/models`);
    return res.ok;
  } catch (e) {
    return false;
  }
}

/**
 * بستن اجباری سرور (فقط زمانی که می‌خواهیم واقعاً ریست کنیم، مثلاً تغییر آداپتور)
 */
async function forceKillServer() {
  console.log(
    `[${new Date().toLocaleTimeString()}] [MLX] Force killing existing server on port ${SERVER_PORT}...`
  );
  try {
    await execPromise(`lsof -t -i:${SERVER_PORT} | xargs kill -9`);
  } catch (e) {
    // اگر نبود، مهم نیست
  }
}
forceKillServer();
/**
 * راه‌اندازی سرور پایتون (فقط اگر روشن نباشد)
 */
async function ensureServerRunning(adapters) {
  // ۱. ابتدا چک کن آیا سرور همین الان زنده است؟
  const running = await isServerRunning();

  if (running) {
    // اگر سرور زنده است، باید چک کنیم آیا آداپتورهایش همان چیزی است که می‌خواهیم؟
    // متاسفانه راه ساده‌ای برای پرسیدن آداپتور فعال از سرور MLX نیست.
    // فرض را بر این می‌گذاریم که اگر سرور باز است، با همان کانفیگ قبلی است.
    // مگر اینکه بخواهید سخت‌گیرانه عمل کنید و همیشه اگر آداپتور دارید ریست کنید.
    // فعلاً برای پایداری: اگر سرور هست، به آن دست نزن.
    console.log(
      `[${new Date().toLocaleTimeString()}] [MLX] Server is ALREADY RUNNING. Skipping startup.`
    );
    return;
  }

  // ۲. اگر سرور نبود، استارت بزن
  const startTime = Date.now();
  console.log(
    `[${new Date().toLocaleTimeString()}] [MLX] Starting NEW Server...`
  );

  const args = [
    "-m",
    "mlx_lm.server",
    "--model",
    basePath,
    "--port",
    SERVER_PORT.toString(),
    "--log-level",
    "INFO",
  ];

  if (Array.isArray(adapters)) {
    adapters.forEach((adapter) => {
      args.push("--adapter-path", adaptersPath + adapter);
    });
  } else if (typeof adapters === "string" && adapters.trim() !== "") {
    args.push("--adapter-path", adaptersPath + adapters);
  }

  // استفاده از detached: true تا سرور مستقل از نود باشد
  const child = spawn(pythonPath, args, {
    detached: true,
    stdio: "ignore", // لاگ‌های سرور را در نود نمی‌بینیم (برای استقلال کامل)
  });

  child.unref(); // اجازه بده نود بسته شود بدون اینکه منتظر این بچه بماند

  // انتظار برای بالا آمدن
  await waitForServerReady();
  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(
    `[${new Date().toLocaleTimeString()}] [MLX] Server is READY. (Startup time: ${duration}s)`
  );
}

/**
 * بررسی آماده بودن سرور
 */
async function waitForServerReady() {
  let retries = 0;
  while (retries < 60) {
    if (await isServerRunning()) return;
    await new Promise((r) => setTimeout(r, 1000));
    retries++;
  }
  throw new Error("MLX Server failed to start in time.");
}

/**
 * مدیریت تایمر خاموشی خودکار (اختیاری)
 * نکته: چون سرور detached است، نود نمی‌تواند به راحتی آن را خاموش کند مگر با دستور kill سیستم‌عاملی.
 * اگر می‌خواهید سرور ۱۰ دقیقه بعد از آخرین درخواست خاموش شود، باید منطق پیچیده‌تری داشته باشیم.
 * در حالت detached، معمولاً سرور را "همیشه روشن" فرض می‌کنیم تا زمانی که دستی بسته شود یا اسکریپت پایتون خودش تایم‌اوت داشته باشد.
 * اما چون mlx_lm.server تایم‌اوت داخلی ندارد، فعلاً تایمر را غیرفعال می‌کنیم تا پایداری حفظ شود.
 * اگر خاموشی خودکار حیاتی است، باید یک سرویس جداگانه برای مانیتورینگ بنویسیم.
 * فعلاً: سرور باز می‌ماند تا زمانی که کامپیوتر خاموش شود یا دستی kill کنید.
 */

/**
 * تابع اصلی اجرای مدل
 */
export async function runLocalModel(finalPromptString, adapters) {
  return;
  savePromptToFile(finalPromptString);
  // ۱. اطمینان از روشن بودن سرور
  // اگر آداپتور عوض شده باشد، اینجا باید منطق ریست را اضافه کنید.
  // فعلاً فرض بر این است که آداپتور ثابت است.
  await ensureServerRunning(adapters);

  // ۲. ارسال درخواست
  console.log(`[${new Date().toLocaleTimeString()}] [MLX] Sending Prompt...`);
  const startTime = Date.now();

  try {
    const response = await fetch(
      `http://127.0.0.1:${SERVER_PORT}/v1/chat/completions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: finalPromptString }],
          temperature: 0.4,
          // max_tokens: 200,
          stream: false,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Server error: ${response.statusText}`);
    }

    const data = await response.json();
    const output = data.choices[0].message.content;

    const duration = Date.now() - startTime;
    console.log(
      `[${new Date().toLocaleTimeString()}] [MLX] Response Received. (Duration: ${duration}ms)`
    );

    return output.trim();
  } catch (error) {
    console.error("Error calling MLX Server:", error);
    throw error;
  }
}

async function sampleUsage() {
  const prompt = "What is the capital of France?";
  // const adapters = ["my_adapter_1"]; // نام آداپتور خود را اینجا بنویسید
  const adapters = []; // فعلاً بدون آداپتور تست می‌کنیم

  try {
    console.log("Running local model with prompt:", prompt);
    const result = await runLocalModel(prompt, adapters);
    console.log("Model output:", result);
  } catch (error) {
    console.error("Failed to run local model:", error);
  }
}

// Demo of cache prefix/suffix using axios (commented out to avoid top-level await)
// async function runCacheDemo() {
//   // Cache prefix
//   await axios.post('http://localhost:8000/v1/cache/prefix', {
//     messages: [
//       { role: 'system', content: 'You are a helpful assistant.' },
//       { role: 'user', content: 'What is the capital of France?' }
//     ]
//   });
//   // Generate suffix
//   const response = await axios.post('http://localhost:8000/v1/cache/suffix', {
//     messages: [
//       { role: 'assistant', content: 'The capital of France is' }
//     ]
//   });
//   console.log(response.data.completion);
// }
// runCacheDemo();
