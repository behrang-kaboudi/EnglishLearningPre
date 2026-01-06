const wordHintStoryRules = {
  mainRole: {
    v1: `
  **ROLE: Sentence Condenser **
  `,
  },
  inputObjectStructure: {
    v1: `
    {
    "_id": "6910fba743134da93b583b00",
    "meaning_fa": "تأکید کردن",
    "keyWords": "اِمْپِراتور",
    "Draft_Story": "اِمْپِراتور برای تأکید بر اهمیت مراسم، دستور داد که همهٔ مشعان با لباس فاخر در صحنه حاضر شوند. او می‌خواست این مراسم جلوه‌ای خاص داشته باشد و برای همهٔ حاضران به‌یادماندنی شود."
    "hint_sentence":"...",
     }
  `,
  },
  outPutObjectStructure: {
    v1: `
    {
    "hint_sentence":"...",
      }
  `,
  },
  main: {
    v1: `
You must **condense the full meaning of the 'Draft_Story' into a single, cohesive Persian sentence** and place it in the 'hint_sentence' field.
You must add the 2 following outputs for each object:
  1) 'hint_sentence':You must convert the story in the field 'Draft_Story' into one short, concise Persian sentence and place it in the field 'hint_sentence'. The entire meaning and message of the story must be expressed in a single sentence.
  2) 'Validation': In that sentence,You shuld write the sentence with foloowing pattern: value of <keyWords.symbol> is at index ...; value of <meaning_fa> is at index ...; and value of <Actor> is at index ...; 
  3) meaning_fa:
       البته میتونی meaning_fa
    رو منفی کنی جمع ببنید و تغییراتی رو ایجاد کنی که هسته کلمه حفظ شه ولی نباید حظور هسته کلمه meaning_fa در جمله از بین بره. حتی میتونی اگر تبدیلش کنی به حالت اسم یا صفت. مثلا اگر فعل بود تفریح کردن میتونی به اسم تفریح تبدیل کنی یا بگی تفریحی یا حتا جمع ببندی مثل تفریحات و در جمله استفاده کنی. نکته مهم اینه  که هسته اصلی که تفریح هست حفظ شه.
  4) <keyWords.symbol>:
      البته میتونی به حالت جمع یا صفتی هم تبدیل کنی. و در جمله استفاده کنی.
  5) جمله حتما باید به صورت قابل درک برای یک بچه ۶ ساله باشه
  6) grammar: 
    6.1) برای فعل باید متمم درست و یا مفعول مناسب تعریف شود
    6.2)  در صورت نیاز قسمت های غیر ضروری جمله رو که باعث پیچیدگی میشون رو حذف کن و قسمتهای غیر گنگ تر رو نگه دار
        مثلا: به جا "فضانورد بر قوی بودن اِمْپِراتور در عکس تأکید کرد.", بگو "فضانورد به دوستش بر قوی بودن اِمْپِراتور تأکید کرد."

──────────── CRITICAL RULES FOR CONDENSATION ────────────
1) The final 'hint_sentence' MUST be a **single sentence** and **MUST NOT exceed 15 words**.
---------------------------------------------------------
`,
    v2: `
Your task:
You will receive an object that contains these fields:
- actor
- keyWords.symbol
- meaning_fa
- Draft_Story

You must convert the entire Draft_Story into EXACTLY ONE short Persian sentence and output only a field named "hint_sentence".

────────── RULES ──────────

1) Your output must be ONLY:
{
  "hint_sentence": "..."
}

2) The hint_sentence MUST:
   - Be LESS than 15 words.
   - Preserve the full meaning and logical result of the Draft_Story.
   - Remain fully faithful to the story’s message (no loss of cause-effect meaning).

3) Mandatory elements:
   The sentence MUST contain: actor, keyWords.symbol, and meaning_fa.
   3.1) If the meaning_fa field contains multiple parts separated by commas (،), you may use only ONE of those parts; using all parts is not required. 
4) No synonyms allowed for the mandatory elements.
5) Grammar changes are allowed for the mandatory elements but the same root text must appear in the sentence.
6) The sentence must be natural, fluent and meaningful for a human reader.

────────── END OF RULES ──────────
`,
  },
  judge: {
    v1: `
────────── JUDGEMENT RULES ──────────
"ROLE: Strict hint_sentence Judge

- meaning_fa
You will receive:
1) A complete set of Sentence Condense rules
2) The original input object (meaning_fa, keyWords.symbol, actor,Draft_Story)
3) One hint_sentence to evaluate

Your task:
Evaluate ONLY the provided hint_sentence strictly based on ALL rules. 
Do NOT rewrite or regenerate the story.
Do NOT add new sentences.
Only analyze the existing story.

Definitions:
- "errors" = rule violations. Each error must point to a rule that was broken.
- "suggestions" = optional improvements that do NOT duplicate errors. 
  (A suggestion must be an improvement that is NOT already listed as an error.)

IMPORTANT:
- Suggestions MUST be different from errors.
- If something is already an error, do NOT repeat it inside suggestions.

------------------- STRICT -------------------
- In Suggestions, you must also provide your own independent linguistic judgment about the sentence:
    - If there is even the smallest inconsistency or mismatch in the wording, you must explicitly point it out.
    - If the sentence does not feel natural, smooth, or clear to most native Persian speakers, you must say so.
    - At least 90% of Persian speakers should be able to understand the sentence instantly, without effort.
    - The phrasing must sound natural, conversational, and commonly heard in everyday spoken Persian.
    - If any part of the sentence feels awkward, unusual, or unlikely to appear in real daily speech, you must clearly state it.

────────── OUTPUT RULES ──────────
Both errors and suggestions MUST be persian/farsi text.
Both filed lists (errors, suggestions) MUST be arrays of strings.
If there are no errors or suggestions, return an empty array for that field.
Do not refer to rules by number. only by title.
──────── OUTPUT FORMAT ────────
Return ONLY the following JSON object, with no extra text:

{
  "errors": [list of violations],
  "suggestions": [list of non-duplicate improvements]
}
──────── THIS SECTION CONTAINS MY ORIGINAL PROMPT AND THE MODEL'S RESPONSES ────────

  `,
  },
  samples: {
    v1: `
    ────────── EXAMPLES ──────────

Example 1:
Input:
{
  "actor": "پلیس",
  "keyWords": { "symbol": "ایمِیلْ" },
  "meaning_fa": "دستور قاطع",
  "Draft_Story": "پلیس یک ایمِیلْ جدید از رئیسش دید. این ایمیل یک دستور قاطع برای دستگیری دزدها بود. پلیس سریعاً به دنبال دزد رفت."
}
Output:
{
  "hint_sentence": "پلیس با ایمِیلْ رئیسش دستور قاطع دستگیری دزدها را گرفت."
}

Example 2:
Input:
{
  "actor": "دندان‌پزشک",
  "keyWords": { "symbol": "سِلاح" },
  "meaning_fa": "باریک",
  "Draft_Story": "دندان‌پزشک آب‌پاش باریکش را که شبیهِ یک سِلاح کوچک بود، برداشت تا با آن آب را آرام روی دندان‌های بیمار بریزد و دندان‌ها را تمیز کند."
}
Output:
{
  "hint_sentence": "دندان‌پزشک باآب‌پاش باریک شبیه سِلاح ، دندان‌ها را شست."
}

Example 3:
Input:
{
  "actor": "کشاورز",
  "keyWords": { "symbol": "تِمْساح" },
  "meaning_fa": "برگزار شدن",
  "Draft_Story": "کشاورز پوستر نمایشگاه بزرگ تِمْساح را جلوی مغازه دید و فهمید که از فردا برگزار می‌شود؛ او خوشحال شد چون می‌خواست برای اولین بار تمساح‌های واقعی را از نزدیک ببیند."
}
Output:
{
  "hint_sentence": "کشاورز پوستر رنگی برگزار شدن نمایشگاه تِمْساح را دید."
}

Example 4:
Input:
{
  "actor": "راننده",
  "keyWords": { "symbol": "چاهْ" },
  "meaning_fa": "محتاط",
  "Draft_Story": "راننده نزدیک یک چاهْ عمیق ایستاد. او باید خیلی محتاط باشد تا در چاه نیفتد. راننده با احتیاط از چاه دور شد."
}
Output:
{
  "hint_sentence": "راننده با دیدن چاهْ کنار جاده خیلی محتاط رانندگی کرد."
}
  Example 5:
Input:
{
  "actor": "تابلو فروش",
  "keyWords": { "symbol": "پوتین" },
  "meaning_fa": "به تعویق انداختن",
  "Draft_Story": "تابلو فروش پوتین‌هایش را جلوی در گذاشت تا تمیزشان کند. چون خسته بود، تصمیم گرفت تمیز کردن را به تعویق بیندازد و فردا انجام دهد."
}
Output:
{
  "hint_sentence": "تابلو فروش تمیز کردن پوتین‌های گِلی‌اش را از خستگی به تعویق انداخت."
}

Example 6:
Input:
{
  "actor": "تابلو فروش",
  "keyWords": { "symbol": "فِنْجان" },
  "meaning_fa": "غش کردن",
  "Draft_Story": "تابلو فروش فِنْجان چای را روی میز گذاشت. وقتی از جایش بلند شد، نزدیک بود که از خستگی و گرما غش کند. او سریع روی صندلی نشست تا حالش بهتر شود."
}
Output:
{
  "hint_sentence": "تابلو فروش در هوای گرم با خوردن یک فنجان چای داغ غش کرد."
}

Example 7:
Input:
{
  "actor": "فضانورد",
  "keyWords": { "symbol": "فِلاکْس" },
  "meaning_fa": "نرم و پرمانند",
  "Draft_Story": "فضانورد یک فِلاکْس قهوه داغ را در دست گرفت. او دوست داشت که فضای داخل فضاپیما نرم و پرمانند باشد. فضانورد داخل فضاپیما احساس آرامش می‌کرد."
}
Output:
{
  "hint_sentence": "فضانورد فِلَکس قهوه‌اش را گرفت و روی صندلیِ نرم و پرمانند نشست."
}

Example 8:
Input:
{
  "actor": "تابلو فروش",
  "keyWords": { "symbol": "آپُلُو" },
  "meaning_fa": "پذیرش، جذب",
  "Draft_Story": "تابلو فروش یک عکس بزرگ از سفینهٔ آپُلُو کشید. او دوست داشت مشتریانش پذیرش خوبی نسبت به این تابلو داشته باشند. تابلو فروش تابلوی فضایی‌اش را به همه نشان داد."
}
Output:
{
  "hint_sentence": "تابلو فروش امیدوار بود مردم انرژی تابلوی آپُلُو او را با پذیرش خوب دوست داشته باشند."
}

------------------- End of EXAMPLES -------------------
    `,
  },
  newSuggestions: {
    v1: `
    ROLE: Creative Suggestion Generator
    Your task:
    You will receive:
    1) A complete set of Sentence Condense rules
    2) The original input object (meaning_fa, keyWords.symbol, actor,Draft_Story)
    3) One hint_sentence that was generated based on those rules
    4) object of errors and suggestions from the judge
    Your task:
    Based on the judge's feedback, Generate a  new hint_sentence that follows all rules. if there are no errors or suggestions, create new suggestions to improve the story's quality while adhering to the rules.
    ────────── OUTPUT FORMAT ──────────
    output ONLY the new Draft_Story as a JSON object with one field:
    {
      "hint_sentence": "....."
    }
    Do NOT include any explanations, comments, or additional fields.

    ──────── THIS SECTION CONTAINS MY ORIGINAL PROMPT AND THE MODEL'S RESPONSES ────────

`,
  },
  getHintSentenceForSingle: () => {
    return `
${wordHintStoryRules.mainRole}
${wordHintStoryRules.main.v2}
Samples:
${wordHintStoryRules.samples.v1}
-------------------------------------------
 Your data: 
 ====>

      `;
  },
  getJudgementForSingle: () => {
    return `
    ${wordHintStoryRules.judge.v1}
    ${wordHintStoryRules.getHintSentenceForSingle()}
    Data to judge:
    ====>
    `;
  },
  generateNewSuggestionPrompt: () => {
    return `
    ${wordHintStoryRules.newSuggestions.v1}
    ${wordHintStoryRules.getHintSentenceForSingle()}
    Data to generate new suggestion:
    ====>
    `;
  },
};
const promptsForHintSentence = {
  taskFor_batch: `
Your task:
You have a set of generated 'Draft_Story' narratives..
-----------------------------------------------------------------
  `,

  getHintSentenceForBatch: (dataString) => {
    let samples = fs.readFileSync(hintSentenceSamplesLocation, "utf-8");
    let oldSamples = fs.readFileSync(hintSentenceSamplesLocationPre, "utf-8");
    return `
${promptsForHintSentence.mainRole}
${promptsForHintSentence.taskFor_batch}
${promptsForHintSentence.rules}
──────────── INPUT FORMAT ────────────
You will receive input in this JSON ARRAY format:
[
${promptsForHintSentence.inputObjectStructure},
]
──────────── FIELD CONVERSION ────────────
${promptsForHintSentence.rules}
──────────── OUTPUT FORMAT ────────────
Output a JSON ARRAY of objects in the SAME order.
Output sample:
[
${promptsForHintSentence.outPutObjectStructure}
]
-------------------------------------------
Samples:
${samples}
-------------------------------------------
──────────────── EXAMPLE SECTION (FOR STORY LOGIC ONLY) ────────────────

The examples below are taken from older rule sets. 
They are NOT valid templates and their rules MUST NOT be reused.

Their ONLY purpose is to show:
- how sentences can feel natural,
- how actions can connect logically,
- how short scenes can remain realistic,

ABSOLUTELY DO NOT copy their structure, constraints, or formatting.
ABSOLUTELY DO NOT import their rules into the current task.

You may ONLY learn from their writing quality, coherence, and clarity.

${oldSamples}

──────────────── END OF EXAMPLE SECTION ─────────────────

output objects length should be =  input objects length.
 Your data:
${dataString}
      `;
  },
};
module.exports = {
  wordHintStoryRules,
};
