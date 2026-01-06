// filepath: utils/gptSession.js

/**
 * GPTSession: یک ساختار داخلی برای مدیریت پیام‌ها در قالب GPT API
 * فقط پیام‌ها را مدیریت می‌کند و هیچ ارتباطی با سرور ندارد.
 */

export default class GPTSession {
  constructor(model = "gpt-5") {
    this.model = model;

    this.messages = [];
  }

  // 🧱 افزودن پیام با نقش خاص
  addMessage(role, content) {
    if (!role || !content) throw new Error("role and content are required.");
    this.messages.push({ role, content });
  }

  // 🟦 تعریف پیام system (برای دستورالعمل‌های کلی)
  addSystem(content) {
    this.addMessage("system", content);
  }

  // 🟨 تعریف پیام user (برای ورودی کاربر)
  addUser(content) {
    this.addMessage("user", content);
  }

  // 🟩 تعریف پیام assistant (برای پاسخ قبلی مدل یا شبیه‌سازی پاسخ)
  addAssistant(content) {
    this.addMessage("assistant", content);
  }

  // 📦 دریافت آرایهٔ کامل پیام‌ها
  getMessages() {
    return this.messages;
  }

  // 🔄 ریست کردن تمام پیام‌ها
  reset() {
    this.messages = [];
  }

  // 🧠 افزودن چند پیام هم‌زمان (مثلاً از آرایه)
  pushBatch(batch = []) {
    if (!Array.isArray(batch)) throw new Error("Batch must be an array.");
    for (const msg of batch) {
      if (msg.role && msg.content) this.messages.push(msg);
    }
  }

  // 🔍 چاپ مرتب ساختار برای لاگ یا نمایش
  print() {
    console.log("📜 Current GPT Session:");
    this.messages.forEach((msg, i) => {
      console.log(`${i + 1}. [${msg.role}] → ${msg.content}`);
    });
  }

  // 📤 تولید بدنهٔ آماده برای ارسال (بدون ارسال واقعی)
  buildPayload(config = {}) {
    return {
      model: this.model,
      messages: this.messages,
      ...config,
    };
  }
  payloadStringify(config = {}) {
    return JSON.stringify(this.buildPayload(config), null, 2)
      .replace(/\\n/g, "\n")
      .replace(/\\"/g, '"');
  }
  formatPromptForChatGPT() {
    const ses = this.buildPayload();

    if (!ses.messages || !Array.isArray(ses.messages)) {
      throw new Error("❌ شیء ورودی باید شامل آرایه messages باشد.");
    }

    // 🧩 ۱. ادغام پیام‌های پشت سر هم با نقش یکسان (مثل دو user متوالی)
    const mergedMessages = [];
    for (const msg of ses.messages) {
      const last = mergedMessages[mergedMessages.length - 1];
      if (last && last.role === msg.role) {
        last.content += "\n\n" + msg.content; // خط خالی بین دو پیام مشابه
      } else {
        mergedMessages.push({ ...msg });
      }
    }

    // 🧹 ۲. پاک‌سازی escapeها و ساخت Markdown تمیز برای هر پیام
    const blocks = mergedMessages.map((msg) => {
      const roleTitle =
        msg.role.charAt(0).toUpperCase() + msg.role.slice(1).toLowerCase();

      // پاک‌سازی escapeها
      const cleanContent = msg.content
        .replace(/\\n/g, "\n") // تبدیل newline واقعی
        .replace(/\\"/g, '"') // اصلاح نقل‌قول‌ها
        .replace(/\\\\/g, "\\") // پاک‌سازی بک‌اسلش‌های اضافی
        .trim();

      return `**${roleTitle}:**\n\`\`\`\n${cleanContent}\n\`\`\``;
    });

    // ✍️ ۳. جدا کردن بلاک‌ها با دو Enter تمیز
    return blocks.join("\n\n");
  }
}
