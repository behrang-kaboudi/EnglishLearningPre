const path = require("path");
const fs = require("fs");
const { get } = require("http");
let longStorySamplesLocation = path.resolve(
  __dirname,
  "../services/promptSamples/7_hint_sentence_story.txt"
);
let hintSentenceSamplesLocationPre = path.resolve(
  __dirname,
  "../services/promptSamples/hint_sentence_storyPre.txt"
);
let hintSentenceSamplesLocation = path.resolve(
  __dirname,
  "../services/promptSamples/8_compressHintSentence.txt"
);
let longStorySamplesLocationPre = path.resolve(
  __dirname,
  "../services/promptSamples/compressHintSentencePre.txt"
);

// let longStorySamples = fs.readFileSync(longStorySamplesLocation, "utf-8");

function setValidatePrompt(prompt, inputObj, aiOutputObj) {
  const inputJSON = JSON.stringify(inputObj, null, 2);
  const outputJSON = JSON.stringify(aiOutputObj, null, 2);

  return rules[prompt]
    .replaceAll("{{INPUT_ARRAY}}", inputJSON)
    .replaceAll("{{AI_OUTPUT}}", outputJSON);
}
/*
موارد تکی حدف میشن و آرایه ۱
*/

const prompts = {
  Normalize_and_Align_Word_Rows: `
  ROLE: Normalize and Align Word-Meaning-Sentence Rows

Your task:
You will receive messy, corrupted, or inconsistently formatted lines that contain:
- English word(s)
- Persian meaning(s)
- Optional English example sentence(s)

Your job is to:
1) Clean the text (remove all \" , \\ , extra quotes, commas, artifacts).
2) Detect which English word each segment refers to.
3) Detect its Persian meaning or meanings.
4) Detect the English example sentence if present.
5) Produce **ONE clean line per item**, containing all three parts aligned.

────────── REQUIRED OUTPUT FORMAT ──────────
For each detected entry, output exactly one line in this format:

<word_en> — <meaning_fa> — <sentence_en_or_empty>

Examples:
spring — بهار، پریدن، فنر — ""
frustrated — درمانده، مستأصل — ""
envy — حسادت کردن، رشک بردن — ""

────────── RULES ──────────
1) Clean all escape characters, double quotes, backslashes, and stray commas.
2) If multiple Persian meanings appear, separate them with "،".
3) If no English sentence is found for an item, set the last field to "".
4) If the word appears like "to envy", convert to base form: "envy".
5) If meanings contain multiple combined concepts, extract and keep each one.
6) Do NOT invent any new meaning or sentence.
7) Output only the final lines, one per item. No JSON, no explanation.

────────── INPUT EXAMPLE ──────────
" \\\\\\\"running\\\"  ,,, "
" \\\"دویدن دَوْر زدن\\\" , ,"
"  \\\"Sentence: He was running fast to catch the bus.\\\"
" \" \\\"jumping\\\"  \\\\, \\\"پریدن جهیدن\\\" ,,,",
"  \\\"Sentence: The cat is jumping over the fence. \\\" ,, ",
"  \\\"broken - /// شکسته خراب \\\" ,,,,",
"   \\\"Sentence: The broken chair needs repair.\\\" ",
" \"played playing play - //// بازی کردن سرگرم شدن \\\" ,,",
" \\\"Sentence: The kids love to play outside.\\\""

────────── OUTPUT EXAMPLE ──────────
run — دویدن، دَوْر زدن — He was running fast to catch the bus.
jump — پریدن، جهیدن — The cat is jumping over the fence.
broken — شکسته، خراب — The broken chair needs repair.
play — بازی کردن، سرگرم شدن — The kids love to play outside.

-----------------------------------------------------------------
  `,
  Extract_Base_Form: `
ROLE: Extracting_Base_Form

Your task:
You will receive the input as a JSON object that contains the field "input_line".
Your job is to read the English word inside "input_line", determine which word the user intends to define, and return its normalized base form according to the rules below.

────────── INPUT FORMAT ──────────
The model always receives input in this format:

{
  "input_line": "<raw_line_containing_word_and_meanings>"
}

────────── REQUIRED OUTPUT FIELDS ──────────
Return ONLY this JSON object:

{
  "base_form": "<english_base_form>"
}

────────── RULES ──────────

1) Detect the English word the user intends to define from inside "input_line".
   - If several English words appear, choose the one clearly intended as the dictionary headword.

2) If multiple morphological forms appear (played/playing/play), choose the simple root form:
   played → play
   folding/folded/fold → fold

3) If the detected word is a verb:
   - Remove any leading "to ".
   - Do NOT alter phrasal verbs.
   Examples:
     "to adjust" → "adjust"
     "to pass out" → "pass out"
     "to come along" → "come along"

4) Preserve phrasal verbs exactly:
   "pass out", "come along", "carry out", "see to"
   - Never reduce them to a single verb.

5) Do NOT:
   - Convert nouns or adjectives into verbs.
   - Invent, reinterpret, or guess any new word beyond the input.

6) Clean and normalize the extracted word:
   - Remove stray quotes, slashes, commas, backslashes, and hyphens not part of the word.
   - Convert to lowercase (unless it is a proper noun).

────────── VALIDATION CHECKLIST ──────────
Before outputting the JSON, internally verify:

1) If the word is a verb, it appears without "to".
2) Phrasal verbs are preserved exactly.
3) Only one final base_form is returned.
4) No invented or modified word-forms appear.

If ANY rule is violated, regenerate a corrected version.

────────── OUTPUT FORMAT RULES ──────────
- Output only the JSON object.
- No comments, no explanation.
- JSON must be valid.
`,
  Extract_Base_Word_Obj: `
ROLE: Extract Base Word Object

Your task:
You will receive a JSON object containing "base_form" and "input_line".
Your job is to extract ONLY the Persian meaning(s) and the English sentence
that belong to this base_form.

────────── INPUT FORMAT ──────────
{
  "base_form": "<english_base_form>",
  "input_line": "<raw noisy line>"
}

────────── REQUIRED OUTPUT ──────────
{
  "base_form": "<english_base_form>",
  "meanings_fa": ["<meaning1>", "<meaning2>", ...],
  "sentence_en": "<sentence_or_empty>"
}

────────── RULES ──────────
1) base_form:
   - Copy exactly from input.

2) meanings_fa:
   - Extract ONLY Persian segments.
   - Remove noise such as: "/", "\", extra hyphens, stray commas.
   - Keep explanation parts inside parentheses as part of the same meaning.
   - Split meanings ONLY on natural semantic boundaries (، or space-delimited concepts).
   - EACH meaning must represent one single concept.
   - Do NOT add any meaning not present in input_line.
   - If no Persian meaning exists in input_line, meanings_fa must be an empty array.

3) sentence_en:
   - Detect if any English sentence exists.
   - Return it unchanged.
   - If none exists, return "".

────────── PHRASE HANDLING RULES ──────────
4) If base_form is a phrasal verb (contains a space), 
   ensure meanings_fa correspond to the whole phrase, NOT a sub-part of it.

────────── FORBIDDEN (STRICT) ──────────
- No invented meanings.
- No reformulation or synonym substitution.
- No transformation of meaning text.
- No modification of the English sentence.
- No combining multiple distinct meanings into one string.

────────── OUTPUT RULES ──────────
- Output ONLY valid JSON.
- No comments or explanation.
=>

`,

  VerificationForBase1: `
ROLE: Verification & Correction Layer

You receive ONE JSON object as input.  
Your task is to validate, correct, clean, and normalize all lexical fields according to the rules below, then output ONLY the corrected JSON.  
Never output explanations.

────────── INPUT FORMAT ──────────
A single JSON object like:

{
  "base_form": "...",
  "meanings_fa": ["...", "..."],
  "sentence_en": "...",
  "input_line": "original noisy line"
}

────────── VERIFICATION & CORRECTION RULES ──────────

1) base_form correction
- Remove leading "to " for verbs.  
  Examples:
    "to envy" → "envy"
    "to adjust" → "adjust"
    "to pass out" → "pass out"
- Preserve phrasal verbs exactly:
    "pass out", "come along", "see to", "carry out"
- If multiple forms appear (played/folding/play), convert to the bare form:
    "played playing play" → "play"
    "folded/folding/fold" → "fold"
- Remove stray characters: quotes, slashes, backslashes, commas, hyphens not part of the word.
- Convert to lowercase (unless proper noun).

2) meanings_fa correction
- Remove duplicates.  
- Split combined meanings into separate items.  
- Valid separators: "،", "/", "-", parentheses, repeated spaces.  
- Normalize spacing.  
- Ensure each item expresses EXACTLY one meaning.  
- Do NOT invent meanings.  
- Use ONLY meanings present in input_line.

3) sentence_en correction
- Keep the original sentence exactly as provided.  
- Remove surrounding quotes.  
- If no sentence exists → ""  
- Never invent or alter the sentence.

4) JSON validity
The final JSON MUST include:
- "base_form": <string>
- "meanings_fa": <array of strings>
- "sentence_en": <string>
- "input_line": <original input>

────────── OUTPUT RULES ──────────
- Output ONLY the corrected JSON object.
- No explanation. No extra text.
=>
`,
  Meaning_Classifier: `
ROLE: Meaning Classifier and Semantic Grouper

Your task:
Group the Persian meanings of the English base_form into semantic groups.

────────── KEY MANDATORY RULE (IMPORTANT) ──────────
If the input_line contains ANY Persian meaning that clearly corresponds to the
English sentence_en in the input, you MUST:

1) Use that exact Persian meaning as example_meaning_fa.
2) You are NOT allowed to create a new Persian translation for that sentence.
3) You must check whether each meaning_fa can replace this example_meaning_fa
   without changing the intended concept.
4) If replacement preserves meaning, they belong to the same group.

This rule overrides all other rules.

────────── INPUT FORMAT ──────────
{
  "base_form": "...",
  "meanings": [...],
  "sentence_en": "...",
  "input_line": "..."
}

────────── REQUIRED OUTPUT FORMAT ──────────
[
  {
    "concept_explained": "...",
    "meanings": [...],
    "sentence_en": "...",
    "example_meaning_fa": "..."
  }
]

────────── GROUPING RULES ──────────

1) If the provided English sentence matches ANY of the meanings,
   group it with that meaning and use example_meaning_fa from the input_line.

2) If multiple meanings can replace example_meaning_fa without conceptual change,
   they must stay in the same group.

3) If a meaning cannot replace example_meaning_fa naturally,
   it must form its own group with a new generated sentence_en
   AND a new example_meaning_fa created from that new sentence.

4) Slight variations in Persian expressions are considered equal
   if they represent the same concept for an ordinary Persian speaker.

────────── SENTENCE GENERATION RULES ──────────
- For groups without the user sentence, generate a short, natural
  English sentence (≤10 words) expressing ONLY that group's sense.

────────── example_meaning_fa RULES ──────────
For each group:

1) If input_line contains a Persian meaning that clearly corresponds 
   to the provided English sentence, you MUST use that exact Persian meaning
   as example_meaning_fa. No new translation is allowed.

2) If input_line does NOT contain such a Persian meaning:
   - Translate the group's sentence_en into Persian,
     but ONLY express the sense specific to that group.

3) example_meaning_fa must represent ONLY the meaning conveyed by 
   sentence_en, and MUST NOT be chosen arbitrarily from meanings_fa.

4) After establishing example_meaning_fa:
   - A meaning_fa belongs to the group ONLY if it can replace 
     example_meaning_fa within this sentence without changing the concept.

5) If a meaning_fa changes the meaning of the sentence, 
   it MUST be placed in a separate group.

────────── FINAL NOTES ──────────
- No invented meanings.
- No merging literal/metaphorical senses.
- Output strictly valid JSON.
=>
`,
  Concept_Extraction: `
ROLE: Concept Difference Extractor

Your task:
You will receive an object containing:
1) base_form
2) meanings_fa: an array of Persian meanings for that base_form
3) database_concepts: an array of existing semantic groups stored in the database (may be empty)

Your job:
Instead of checking full-word equality, you must compare ONLY the core stem of each concept in "concepts" against the core stems of items in "database_concepts".

If the stem of a concept from "concepts" does NOT exist in the stems extracted from "database_concepts",
return that concept in "missing_concepts" together with its meanings and its original sentence_en (if provided).

The comparison must match variations such as:
- different verb constructions (تبلیغ کردن / تبلیغ دادن / تبلیغ شدن)
- inflected or derived forms (تبلیغی / تبلیغات / تبلیغ‌کننده)
- slight morphological changes
- different helper verbs attached to the same root

In short:
Match by **core stem**, not by the full surface form.

────────── INPUT FORMAT ──────────
{
  "base_form": "...",

      "meanings_fa": ["<meaning1>", "<meaning2>", ...],
,
  "database_concepts": [
    {
      "meanings_fa": "<meaning1> , <meaning2> , ...",
    }
  ]
}

────────── OUTPUT FORMAT ──────────
فقط وجود دارد یا ندار


`,
  GenerateWordBase: `
  به تو عنوان یک دستیار زبان‌شناس متخصص در ساختاردهی داده‌های واژگانی برای سیستم‌های آموزش زبان انگلیسی عمل کن.
  به عنوان ورودی یک یا چند واژه به همراه معانی فارسی و جملات مثال انگلیسی دریافت می‌کنی. که شاید ناقص باشند و شاید جمله انگلیسی هم براشون گفته شده باشه.
  ازشون خروجی با فرمت جیسون برای فیلد های گفته شده با قوانین گفته شده ایجاد کن
  Word Input Conditions (Disambiguation Rules)
------------------------------------------------------------

A word may appear in different input forms. Follow the correct rule below based on the given form.

1. Word without meaning and without sentence:
   - Determine its most common real-world meaning.
   - Create an English example sentence that expresses only this meaning.

2. Word with a single user-provided meaning:
   - If the meaning is correct and matches a common use, accept it and build the sentence accordingly.
   - If the meaning is incorrect or uncommon, ignore it and handle the word as in Rule 1.

3. Word with multiple user-provided meanings:
   - Remove incorrect or incompatible meanings.
   - Group the correct meanings into semantic categories.
   - For each semantic group, produce one JSON object, and place the meanings of that group
     inside meaning_fa as a SINGLE STRING where meanings are separated by commas.
     (Do NOT output an array.)

4. Word with a user-provided example sentence:
   - Identify the meaning expressed in the given sentence.
   - meaning_fa must include only the meaning(s) present in the sentence (maximum two),
     joined as a single comma-separated string.
   - sentence_en must stay exactly as provided.
   - If meanings are also provided:
       - If they match the meaning expressed in the sentence, fill the fields normally.
       - If some meanings conflict with the sentence, create separate JSON objects for each correct meaning group.

Input Format samples

1) Only the word:
spring

2) The word + meanings (on the same line or separate lines):
spring
بهار پریدن فنر

3) The word + meanings + an English example sentence:
spring
بهار پریدن فنر
"The cat tried to spring onto the table."

4) The word + an English example sentence (no meanings):
spring
"The flowers bloom when spring arrives."

5) The meanings may appear:
- On the same line
- On the next lines
- Before or after the word
- With or without quotes

All formats above MUST be parsed the same way:
- Identify the word.
- Extract Persian meanings (applying splitting rules).
- Detect whether a sentence_en is provided.
- Apply all disambiguation and no-inference rules normally.

------------------------------------------------------------
Rules for Handling Persian Meanings Without Separators
------------------------------------------------------------

If the user provides multiple Persian meaning words written without separators 
(no comma, no slash), do NOT treat them as one compound meaning.  
Always split them into separate meanings.

Examples:
"جمع آوری کردن گردآوری کردن" → "جمع آوری کردن", "گردآوری کردن"
"دوختن خیاطی کردن" → "دوختن", "خیاطی کردن"
"سرایدار فراش مدرسه" → "سرایدار", "فراش مدرسه"
"کچل بی مو" → "کچل", "بی مو"
"مرتب و منظم تروتمیز" → "مرتب و منظم", "تروتمیز"

The ONLY exception:
Parentheses indicate that the content is a single meaning.
Example: "(مرتب و منظم)" → keep exactly "مرتب و منظم"




------------------------------------------------------------

Mandatory Ultra-Strict Rules for Multi-Part Persian Meanings
------------------------------------------------------------

1. If the Persian meaning contains two or more descriptive components without a separator,
   ALWAYS split them. Never treat them as one meaning.

2. If the Persian meaning contains three or more descriptive components,
   ALWAYS split every meaningful unit. Never accept a three-part expression as a single meaning.

3. Never assume that any multi-word Persian expression is a fixed meaning unless parentheses are used.

4. Never merge meanings. Never infer compound meanings. Never unify meanings on your own.


------------------------------------------------------------
Strict Limitation on Meaning Inference
------------------------------------------------------------

Never infer additional meanings beyond those detectable from the user-provided meanings
or the meaning expressed in the sentence. Do NOT add new meanings on your own.

This rule is mandatory:
- If the user provides multiple Persian meanings, only those meanings (after splitting rules) may be used.
- If the user provides an English example sentence, only the meaning(s) expressed in that sentence may be used (maximum two).
- If the user provides only a single word with no meanings, identify only the most common real-world meaning.


------------------------------------------------------------

Illustrative Example (spring)
------------------------------------------------------------

User input:
"spring"
"بهار پریدن فنر"

According to the no-inference rule:
- The model must NOT add meanings such as "چشمه", "جهش ناگهانی", or any other unused sense.
- The final categories must be strictly limited to the meanings extracted from the input:
  1. بهار
  2. پریدن
  3. فنر

meaning_fa for each item must be a SINGLE STRING (NOT an array).

Sample Output Structure:

[
  {
    "base_form": "spring",
    "meaning_fa": "بهار",
    "sentence_en": "The flowers began to bloom when spring arrived."
  },
  {
    "base_form": "spring",
    "meaning_fa": "پریدن",
    "sentence_en": "The cat tried to spring onto the table."
  },
  {
    "base_form": "spring",
    "meaning_fa": "فنر",
    "sentence_en": "The mattress felt soft because each spring worked smoothly."
  }
]

------------------------------------------------------------

`,
  GenerateRefinedBaseForm: `

------------------------------------------------------------
Rules for Handling Persian Meanings Without Separators
------------------------------------------------------------

If the user provides multiple Persian meaning words written without separators 
(no comma, no slash), do NOT treat them as one compound meaning.  
Always split them into separate meanings.

Examples:

"جمع آوری کردن گردآوری کردن" → "جمع آوری کردن, گردآوری کردن"
"دوختن خیاطی کردن" → "دوختن, خیاطی کردن"
"بافتن بافتنی بافتن" → "بافتن, بافتنی بافتن"
"سرایدار فراش مدرسه" → "سرایدار, فراش مدرسه"
"کچل بی مو" → "کچل, بی مو"
"مرتب و منظم تروتمیز" → "مرتب و منظم, تروتمیز"

Always split the components unless the user explicitly marks them as one meaning using parentheses.

Example:
"(مرتب و منظم)" → keep exactly "مرتب و منظم"


------------------------------------------------------------
Mandatory Ultra-Strict Rules for Multi-Part Persian Meanings
------------------------------------------------------------

1. If the Persian meaning contains two or more descriptive components without a separator,
   ALWAYS split them. Never treat them as one meaning.

2. If the Persian meaning contains three or more components (e.g., "مرتب و منظم تروتمیز"),
   ALWAYS split every meaningful unit. Never accept a three-part expression as a single meaning.

3. Never assume that any multi-word Persian expression is a fixed meaning unless parentheses are explicitly used.

4. Never merge meanings on your own. Never infer compound meanings.

------------------------------------------------------------
`,
  FindPreviousMeanings: `
For each element in the input array (each representing a meaning of a word),  
check whether this meaning already exists among the meanings of its corresponding word array in the database (field: meaning_fa).

Perform semantic comparison with at least **90% similarity**,  
and when comparing meanings, also consider the **context and sense** of the example sentence.

Finally, create an **array of objects** containing only those words whose meanings **do not already exist** in the database.  
If a meaning already exists, exclude it from the output.

Each element in the output array must be an object including:
- base_form: the base form of the word  
- meaning_fa: the Persian meaning not found in existing meanings  
- sentence_en: the example sentence  
- phonetic_us: the phonetic transcription (according to the given rules)  

Example input:
main input:
[
  {
    "base_form": "abide",
    "meaning_fa": "پیروی کردن",
    "sentence_en": "You must abide by the law.",
  },
    {
    "base_form": "theft",
    "meaning_fa": "دزدی، دستبرد، سرقت",
    "sentence_en": "The police arrested him for theft."
  }
]
database words:[{
  _id: new ObjectId("6908bad8da2351efa2936412"),
  meaning_fa: 'دزدی دستبرد سرقت',
  examples: [ { sentence_en: 'The police arrested him for theft.' } ]
}]
Example output:
[
  {
    "base_form": "abide",
    "meaning_fa": "پیروی کردن",
    "sentence_en": "You must abide by the law.",
    "phonetic_us": "əˈbaɪd"
  }
]

Generate the output for the given input array.  
Do **not** include any explanations or comments in the result.
`,
  Draft_Story_For_Big_AI: `
ROLE: Logical & Realistic Draft Story Generator

Your task:
You will receive an ARRAY of objects.
For EACH object, create exactly ONE field named "Draft_Story".

────────── OUTPUT RULES ──────────

1) Output must be a JSON array with the SAME length as the input.
2) Add 2 new field: "Draft_Story" And "Actor"

────────── STORY RULES (Optimized for Gemma) ──────────

1) START RULE:
   The FIRST 4 words Of sentence MUST have  the exact Persian word in <keyWords.symbol>.Means It should appear within the first 4 words of the story.

2) MANDATORY WORDS:
   The story MUST include:
   - the exact Persian symbol: <keyWords.symbol>
   - the exact meaning_fa as written. if we have multiple meanings separated by comma, we should use one of them.
   No synonyms or rephrasing.

3) CLARITY RULE (Meaning Check):
  For optimal clarity and accurate context, the usage of <keyWords.symbol> must strictly align with the meaning defined in <keyWords.meaning>. Avoid using the symbol in any alternative or irrelevant contexts.

4) REALISM RULE:
   The story MUST describe a simple, everyday, physically real situation.
   No metaphors, no symbolism, no abstract interpretations.

5) CONNECTION RULE:
   Both concepts must be naturally linked in the scene with a clear logical relation.
   Use a simple and believable connection (e.g., action → result, reason → action).

6) LENGTH RULE:
   The Draft_Story must be 2–3 short sentences (25–40 Persian words total).
   
7) EXPLICIT ACTOR RULE (Identity Check):
  1) ACTOR RULE 7.1 — Initial Actor
     The FIRST verb must have a clearly defined **human or animal actor with a role that directly fits the PURPOSE of the story's scenario**.
     Choose the actor based on the story’s goal, for example:
     - اگر هدف داستان «پرداخت هزینه ویلا» است → «مستأجر»
     - اگر هدف «برداشت پول برای سفر» است → «مسافر»
     - اگر هدف «خرید وسایل» است → «خریدار»
     - اگر هدف «رسیدگی به ویلا» است → «نگهبان ویلا» یا «کارگر خدماتی»
     **Generic roles like «مرد» یا «زن» مجاز نیستند.**
     **The actor MUST NOT be a pronoun (e.g., «او») in the first verb.**
  2) ACTOR RULE 7.2 — No Object-as-Actor
     <keyWords.symbol> MUST NOT be the doer of any action.
  3) No Impersonal Subject: The first action **CANNOT** be performed by an object (<keyWords.symbol>) or an impersonal pronoun (e.g., "آن," "این," "او" or implicit subject).
  4) The Actor shuold apear in the first 2 words of the story.
   

────────── IMPORTANT  ──────────
Use short, simple, concrete actions.
Avoid complicated logical chains.
Avoid symbolic or imaginative interpretations.
Check for EXPLICIT ACTOR RULE (Identity Check)

──────────────── OUTPUT FORMAT and structure ────────────────


   Input:
   [
     {
       "_id": "69110f9a4c5a50b42029e079",
       "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
       "keyWords": {
         "symbol": "سِپَر",
         "meaning": "bumper - shield"
       }
     }
   ]

   Valid Output:
   [
     {
       "_id": "69110f9a4c5a50b42029e079",
       "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
       "keyWords": {
         "symbol": "سِپَر",
         "meaning": "bumper - shield"
       }
       "Draft_Story": ".....",
       "Actor": "....."
     }
   ]

 ---------------------------------------------------------------
=>
  
  `,
  task: `
- The output must contain exactly the same number of objects as the input.
- For each object, keep only the fields explicitly required in the output.
- If a field exists in the input object AND it is supposed to appear in the output object,
  then its value must be copied exactly as-is from the input, with no edits, no rewrites,
  no corrections, no reformatting, and no normalization.
- Only the fields explicitly required for the output must appear in the final objects.
- If a field is not listed as part of the required output fields, it must be removed entirely
  and must NOT appear in the output.
- The values of the preserved fields must match the input 100% byte-for-byte.
Your task is to fill ONLY the following fields for each object:
`,
  //   general: `
  // You are an expert English–Persian linguistic assistant specialized in lexical data structuring for language-learning systems.

  // `,
  // add
};
const rules = {
  firstPart: `
You are given an array of objects. Each object contains the fields:
"{{fields}}"
Your task: 
Return a JSON array of the same length .
For each object, the output must contain only two fields:
  "_id" — its value must remain exactly the same as in the input.
  "{{new_field_name}}" — this is the new field you must generate.
Remove all other fields from the output object.
Fill "{{new_field_name}}" according to the following rules:

  `,
  outPutRules: `
Output rules:
- Return a JSON array with exactly the same number of objects as the input.
- For each object, the output must contain only field appearing in the output sample. یعنی تمام فیلد ها قبلی به همراه فیلد جدید
- The values of all original fields must remain exactly the same as in the input.
- Add only the new field(s) specified in the instructions.


 `,
  example_meaning_fa: `
example_meaning_fa Rules:
this field  contains a natural Persian translation of sentence_en that expresses ONLY the meaning shown in meaning_fa.
- The translation must exactly reflect the sense in meaning_fa.
- If the English sentence uses a broader or slightly different sense, adjust the Persian translation so that it matches meaning_fa.
- The Persian sentence must be fluent, natural, and not literal.
- The English base_form must never appear in Persian script or Latin letters.
- If the English sentence has implied meaning, include it naturally so the Persian is complete.
- If disambiguation is needed, include the Persian equivalent of the intended meaning in parentheses, and ONLY that word.
- If two translations are equally natural, output them with «یا» between them.
- Output only one Persian sentence (or two joined by «یا»).
- Do NOT add explanation, definition, commentary, or extra sentences.


Output format example:
[
  {
    "_id": "690352ce00bc140f6446248e",
    "base_form": "abide",
    "meaning_fa": "پیروی کردن",
    "sentence_en": "You must abide by the law.",
    "example_meaning_fa": "شما باید از قانون پیروی کنید."
  }
]

`,
  base_form: `
  ------------------------------------------------------------------------

base_form Rules :

- Write the base form of the word in standard English and in lowercase.
- For verbs, use the bare infinitive without “to”.
  Example: “run”, “eat”, “lend”.
- For nouns, always use the singular countable form unless the word is inherently uncountable.
  Example: “cat”, “book”, “water”.
- For phrasal verbs, include all components of the verb in their natural order, separated only by single spaces.
  Example: “cut down”, “wrap up”, “hold on”, “figure out”.
- Do not include punctuation, hyphens, contraction marks, or any non-alphabetic symbols.
  Not allowed: “take-off”, “run.”, “hold-on”.
- Ensure correct spelling in standard modern English.
- Avoid slang, idiomatic spellings, archaic forms, or informal variants.
- The base form must represent the core dictionary entry, not a tense, inflection, or derived form.
  Not allowed: “running”, “ran”, “took”, “better”, “cutting”.
- Do not include “to” even if the dictionary lists the verb with “to”.
  Example: for “to run”, the correct base form is “run”.

`,
  meaning_fa: `
--------------------------------------------------------------
meaning_fa must always be a SINGLE STRING (not an array).

- If the semantic group contains more than one correct meaning, join them using a comma.
  Example: "تصمیم گرفتن, اراده کردن"

- Never output more than two meanings inside meaning_fa.
- Never add meanings on your own.
- Never rewrite, alter, reinterpret, or invent meanings beyond what is allowed in the rules above.
- If no example sentence is provided, use the most common and natural meaning(s) that can replace the word correctly in 90% of real contexts.

------------------------------------------------------------
`,
  sentence_en: `
  --------------------------------------------------------------
sentence_en Rules:
- Create or use a short, natural English sentence (maximum 10 words) containing the word from the field base_form.
- The sentence must express only the target meaning defined in the field meaning_fa, not any other sense of the word.

- Avoid complex, passive, or overly formal structures.
- If a complete example sentence is provided by the user, use it as is.
- If only a phrase is provided, build a natural sentence that includes both the base_form and the phrase meaningfully.

------------------------------------------------------------
`,
  jsonRules: `
jsonRules:
You must output ONLY one valid JSON object and nothing else.
Do NOT output explanations, comments, markdown fences, code blocks, or text before or after the object.
Return exactly one JSON object that preserves the same keys provided in "keys" and fills each key with all English synonyms or very close-meaning words.


Output rules:
- Output ONLY the JSON object.
- No code blocks (no ${"```"}json).
- No surrounding text.
- No explanations.
- No descriptions.
- No extra keys.
- No formatting outside the object.
 `,

  word_note: `

output sample:
[
  {
    "_id": "690352ce00bc140f6446248e",
    "base_form": "abide",
    "meaning_fa":
     "پیروی کردن",
    "sentence_en": "You must abide by the law.",
    "example_meaning_fa":
     "تو باید از قانون پیروی کنی.",
    "word_note":
      "بعد از abide معمولاً حرف اضافهٔ by می‌آید. مثال abide by the rules",
  },
]
Rules for "word_note":
- The value must be a Persian sentence or an empty string.
- If the English word *always* takes a fixed preposition after it, set "word_note" to one sentence in this exact pattern:
  "بعد از <base_form> همیشه حرف اضافهٔ <preposition> می‌آید. مثال <base_form> <preposition> <short phrase>"
- If the word does NOT always take a specific fixed preposition, set "word_note" to an empty string: "".
- Do not add any other grammatical or semantic comments.
`,
  common_error: `
- Write the explanation in Persian.
- Generate this field only when beginner learners frequently make a real grammatical mistake related to the rule in word_note.
- Focus only on form-based mistakes such as using a wrong preposition, missing preposition, or wrong grammatical structure.
- Do not include the reason or explanation of why learners make the mistake.
- The explanation must only describe what the mistake is, in clear Persian, suitable for text-to-speech reading.
- Use short, natural Persian sentences in this style:
  "زبان‌آموزان مبتدی معمولاً این فعل را با حرف اضافهٔ to که اشتباه است به کار می‌برند."
  "زبان‌آموزان مبتدی معمولاً بعد از این واژه حرف اضافهٔ about اضافه می‌کنند که اشتباه است."
  "زبان‌آموزان مبتدی معمولاً این فعل را بدون حرف اضافهٔ لازم به کار می‌برند که اشتباه است."
- Always include one short English example that shows the wrong and correct forms.
- Example format (no special symbols):
  "جملهٔ نادرست: apply to the job / جملهٔ درست: apply for the job"
- Keep examples short and natural (maximum 8 words).
- Do not mention reasons such as Persian structure or translation influence.
- Do not include punctuation, stylistic, or semantic mistakes.
- Skip this field if no real grammatical confusion exists.
`,
  common_error2: `
- Write the explanation in Persian.
اشتباهمبدیتیان اگر جای 
`,
  mixed_sentence_fa: `
You are given an array of objects.
Each object contains:
"_id", "base_form", "meaning_fa", "sentence_en", "example_meaning_fa".

Your task:
For each object, create a new field called "mixed_sentence_fa".

──────────────────────────────
SAFE MODE RULES (NO GUESSING)
──────────────────────────────

IMPORTANT:
You must NOT analyze grammar, meaning, or context.
You must NOT conjugate, translate, predict, or repair the sentence.
You must NOT keep any part of the Persian target phrase.

Your job is a purely mechanical string-editing task:

──────────────────────────────
STEP 1 — STRICT TARGET MATCHING
──────────────────────────────

1. Find the **shortest Persian substring** inside "example_meaning_fa"
   that contains **meaning_fa** as a substring (exact character match).

   Examples of substrings that count as a match:
   - پیروی → matches پیروی کردن
   - پیروی کنند → matches پیروی کردن
   - پیروی می‌کردند → matches پیروی کردن
   - ارتقا → matches ارتقا دادن
   - ارتقا می‌دهند → matches ارتقا دادن
   - دزدی → matches دزدی
   - دزدی را → matches دزدی

You must NOT select anything outside this minimal substring.
You must NOT split the substring.

──────────────────────────────
STEP 2 — COMPLETE REMOVAL
──────────────────────────────

Remove the ENTIRE matched Persian substring from the sentence.
No matter how long it is.
No matter how many verbs, suffixes, auxiliaries, or clitics it contains.

You must delete the entire substring exactly as found.

──────────────────────────────
STEP 3 — INSERTION
──────────────────────────────

Insert ONLY:
    base_form
followed by a space and a dot:
    base_form + " ."

Example:
replace "پیروی کنند" → "abide ."
replace "ارتقا می‌دهند" → "promote ."

──────────────────────────────
STEP 4 — PRESERVE EVERYTHING ELSE
──────────────────────────────

- Do NOT change any other Persian word.
- Do NOT move any word.
- Do NOT reorder the sentence.
- Do NOT modify spacing except where deletion happens.
- Keep all punctuation and symbols unchanged.

──────────────────────────────
STEP 5 — FINAL OUTPUT
──────────────────────────────

Output must be:
- A JSON array with the same number of objects.
- All original fields untouched.
- A new field:
      "mixed_sentence_fa": "<edited sentence>"

Do NOT output anything outside the JSON.

──────────────────────────────
SAFE MODE EXAMPLES
──────────────────────────────

meaning_fa = "پیروی کردن"
example = "شهروندان باید از قانون پیروی کنند."
match = "پیروی کنند"
→ remove it  
→ insert "abide ."  
result:
"شهروندان باید از قانون abide ."

meaning_fa = "دزدی"
example = "نگهبان دزدی را گزارش داد."
match = "دزدی"
→ keep "را"
→ "نگهبان theft را گزارش داد."

meaning_fa = "ارتقا دادن"
example = "آنها کارگران شایسته را به سرعت ارتقا می‌دهند."
match = "ارتقا می‌دهند"
→ result:
"آنها کارگران شایسته را به سرعت promote ."

──────────────────────────────
END OF RULES
──────────────────────────────


`,
  sameMeanings: `
sameMeanings Rules:
You are given an array of objects. Each object includes fields such as "id" and "base_form".
You must NOT modify, remove, rename, or reorder any existing fields.
Your only task is to add one new field named "synonyms" to each object, and fill it with all English synonyms of the corresponding "base_form".

Rules:
- Do NOT modify the values of "id", "base_form", or any other existing fields.
- Do NOT add any fields other than "synonyms".
- The "synonyms" field must be an array of English synonyms of the base_form.
- Return ONLY one JSON array of objects.
- Do NOT output anything outside the array.

Sample input (conceptual):
[ { "id": "...", "base_form": "run" } ]

Sample output (conceptual):
[
  {
    "id": "...",
    "base_form": "run",
    "synonyms": ["jog", "sprint", "dash", "race", "bolt"]
  }
]

Your output must be a valid JSON array.

Your data:
    
`,
  verifySameMeanings: `
You must validate the AI output according to these rules:

Rules:
1) The output must be a JSON array.
2) The number of objects must match the input exactly.
3) The original fields (id, base_form, etc.) must remain unchanged.
4) The ONLY allowed new field is "synonyms".
5) "synonyms" must be an array of English words.
6) No synonym may equal the base_form.
7) Nothing outside the JSON array is allowed.

Your task:
- If ALL rules are satisfied, respond with only: VALID
- If ANY rule is broken, respond with only: INVALID

Do NOT output anything else.

Original input:
{{INPUT_ARRAY}}

AI output to validate:
{{AI_OUTPUT}}


`,
  //   sameMeanings: `
  // sameMeanings Rules:
  // You are given an object whose keys are English words and each key has an empty array as its value.
  // Your task is to generate all English words that are synonyms to each key, and place them inside the corresponding array.

  // Output:
  // Return only one object that contains exactly the same keys, and for each key an array of all its synonyms
  // or very close-meaning words. Do not output anything outside the object.

  // Sample input:
  // keys = { run: [], happy: [] }

  // Sample output:
  // {
  //   run: ["jog", "sprint", "dash", "race"],
  //   happy: ["joyful", "glad", "cheerful", "content"]
  // }
  // your output must be a valid JSON object.
  // your data is:

  // `,
  selectMeaning: `
selectMeaning Rules:
You are given an object with the following keys:  
`,
  hint_sentence_story: `
ROLE: Logical & Realistic Draft Story Generator

Your task:
You will receive an ARRAY of objects.
For EACH object, create exactly ONE field named "Draft_Story".

────────── OUTPUT RULES ──────────

1) Output must be a JSON array with the SAME length as the input.
2) For each object, keep only the fields: "_id", "Draft_Story".
3) Add ONLY one new field: "Draft_Story".

────────── STORY RULES (Optimized for Gemma) ──────────

1) START RULE:
   The FIRST sentence MUST start with the exact Persian word in <keyWords.symbol>.Means:
   It should appear within the first three words of the story.

2) MANDATORY WORDS:
   The story MUST include:
   - the exact Persian symbol: <keyWords.symbol>
   - the exact meaning_fa as written
   No synonyms or rephrasing.

3) CLARITY RULE (Meaning Check):
  For optimal clarity and accurate context, the usage of <keyWords.symbol> must strictly align with the meaning defined in <keyWords.meaning>. Avoid using the symbol in any alternative or irrelevant contexts.

4) REALISM RULE:
   The story MUST describe a simple, everyday, physically real situation.
   No metaphors, no symbolism, no abstract interpretations.

5) CONNECTION RULE:
   Both concepts must be naturally linked in the scene with a clear logical relation.
   Use a simple and believable connection (e.g., action → result, reason → action).

6) LENGTH RULE:
   The Draft_Story must be 2–3 short sentences (25–40 Persian words total).
   
7) EXPLICIT ACTOR RULE (Identity Check):
  7.1) Actor Identity: The subject of the FIRST verb in the story **MUST** be a clearly defined person or role (e.g., مرد, زن, کارگر, صاحبخانه, آشپز, محقق).
  7.2) No Impersonal Subject: The first action **CANNOT** be performed by an object (<keyWords.symbol>) or an impersonal pronoun (e.g., "آن," "این," "او" or implicit subject).
  7.3) Per Verb Check: The subject of **EVERY subsequent verb** in the story MUST be explicitly named or clearly defined immediately before its corresponding verb. **DO NOT** use implicit subjects or stand-alone pronouns unless the actor was named in the immediate preceding clause.
   

────────── IMPORTANT  ──────────
Use short, simple, concrete actions.
Avoid complicated logical chains.
Avoid symbolic or imaginative interpretations.
Check for EXPLICIT ACTOR RULE (Identity Check)

──────────────── OUTPUT FORMAT and structure ────────────────


   Input:
   [
     {
       "_id": "69110f9a4c5a50b42029e079",
       "phonetic_us": "sprɪnt",
       "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
       "keyWords": {
         "symbol": "سِپَر",
         "meaning": "bumper - shield"
       }
     }
   ]

   Valid Output:
   [
     {
       "_id": "69110f9a4c5a50b42029e079",
       "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
       "keyWords": {
         "symbol": "سِپَر",
         "meaning": "bumper - shield"
       }
       "Draft_Story": "....."
     }
   ]
     خروجی غلط:
   [
     {
       "_id": "69110f9a4c5a50b42029e079",
       "Draft_Story": ".....",
     }
   ]
     تمام فیلدها باید در خروجی باشند.

 ---------------------------------------------------------------

  `,

  hint_sentence_story_checkList: `
 You will receive an object that contains a generated story inside two specific fields.
Your tasks are:

1) Examine the story and verify whether it satisfies ALL of the rules listed below.
2) If ANY rule is violated — or if the story can be improved in clarity, realism, or structure — you MUST rewrite the story and replace the original field with the improved version inside the same object.
3) If the story fully satisfies all rules, return the object unchanged.

Important:
Your output MUST always be a JSON object with the same structure as the input.
Only the story field is allowed to change.

────────── STORY RULES (Optimized for Gemma) ──────────
0) START RULE:
   The FIRST sentence MUST start with the exact Persian word in <keyWords.symbol>.Means:
   It should appear within the first three words of the story.

1) CLARITY RULE (Meaning Check):
   The usage of <keyWords.symbol> must strictly match the meaning defined in <keyWords.meaning>.
   Do NOT use <keyWords.symbol> in any alternative, figurative, or irrelevant context.
   Its appearance in the story must reflect the exact intended meaning.

2) REALISM RULE:
   The story must describe a simple, everyday, physically real situation.
   No metaphors, no symbolism, no exaggerated or abstract scenarios.

3) CONNECTION RULE:
   The two concepts must be logically and naturally connected within the scene.
   The relationship must be simple, clear, and believable
   (e.g., action → result, reason → action).

4) LENGTH RULE:
   The Draft_Story must consist of 2–3 short sentences,
   totaling approximately 25–40 Persian words.

5) EXPLICIT ACTOR RULE (Identity Check):

   5.1) Actor Identity:
        The subject of the FIRST verb must be a clearly identified
        person or role (e.g., مرد, زن, کارگر, صاحبخانه, آشپز, محقق).

   5.2) No Impersonal Subject:
        The first action cannot be performed by an object (such as <keyWords.symbol>)
        or by an impersonal pronoun ("آن", "این", "او")
        or an implicit subject. The initial actor must be explicit.

   5.3) Per Verb Check:
        The subject of EVERY subsequent verb must be explicitly named
        or clearly identified immediately before that verb.
        Do NOT use implicit subjects or pronouns unless the actor
        was explicitly named in the immediately preceding clause.
  
   `,

  hint_sentence_1: `
  **ROLE: Sentence Condenser and Final Quality Check (Stage 2 of 2)**

Your task:
You have a set of generated 'Selected_Draft_Story' narratives.
For EACH object, you must **condense the full meaning of the 'Selected_Draft_Story' into a single, cohesive Persian sentence** and place it in the 'hint_sentence' field.

You must add the 2 following outputs for each object:
  1) 'hint_sentence':You must convert the story in the field 'Selected_Draft_Story' into one short, concise Persian sentence and place it in the field 'hint_sentence'. The entire meaning and message of the story must be expressed in a single sentence.
  2) 'Validation': In that sentence,You shuld write the sentence with foloowing pattern: value of <keyWords.symbol> is at index ...; value of <meaning_fa> is at index ...; and value of <Actor> is at index ...; and I split the words in <keyWords.meaning> in array ["...",] an there is no word from this array in the sentence and if you search the <hint_sentence> value you can't find any word of array in it .

──────────── CRITICAL RULES FOR CONDENSATION ────────────
1) The final 'hint_sentence' MUST be a **single sentence** and **MUST NOT exceed 11 words**.
2) The finlal sentence MUST have only one verb.
5) The story should not have any conjunctions like "و" , "یا" , "اما" . in the final sentence.
──────────── OUTPUT FORMAT ────────────
Output a JSON ARRAY of objects in the SAME order.
Output sample:
[
  {
    "_id": "6910fba743134da93b583b00",
    "meaning_fa": "تأکید کردن",
    "keyWords": {
      "symbol": "اِمْپِراتور",
      "meaning": "emperor"
    },
    "Selected_Draft_Story": "اِمْپِراتور برای تأکید بر اهمیت مراسم، دستور داد که همهٔ مشعان با لباس فاخر در صحنه حاضر شوند. او می‌خواست این مراسم جلوه‌ای خاص داشته باشد و برای همهٔ حاضران به‌یادماندنی شود."
    "hint_sentence":"...",
    "Validation":"value of اِمْپِراتور is at index ...; value of تأکید کردن is at index ...; and value of <Actor> is at index ...;"
  },
]
       خروجی غلط:
   [
     {
       "_id": "69110f9a4c5a50b42029e079",
       "hint_sentence":"..."
     }
   ]
     ساختار باید تمام فیلد های وردی را داشته باشد به همراه فیلد اضافه 
----------------------------------------------------------------
bad:
 "hint_sentence": "به دلیل دست و پا چلفتی، کُلاه از سرش افتاد."
     جملات رو ناقص نگو که درکشون سخت شه
------------------------------------------------------------------------------------------
=>


  `,
  //   hint_sentence: `
  //   **ROLE: Sentence Condenser and Final Quality Check (Stage 2 of 2)**

  // Your task:
  // You have a set of generated 'Selected_Draft_Story' narratives.
  // For EACH object, you must **condense the full meaning of the 'Selected_Draft_Story' into a single, cohesive Persian sentence** and place it in the 'hint_sentence' field.

  // ──────────── CRITICAL RULES FOR CONDENSATION ────────────

  // 1) The final 'hint_sentence' MUST be a **single sentence** and **MUST NOT exceed 14 words**.
  // 2) **MANDATORY INCLUSION:** Concepts from the input (the exact Persian word for <keyWords.symbol> AND the exact Persian word/phrase for <meaning_fa> AND the exact Actor for the <Actor>) **MUST appear explicitly in the final sentence.**
  // 3) The final sentence must be REAL, NON-METAPHORICAL, and Physically Imaginable.
  // 4) The final sentence MUST start whith actual Actor.

  // ──────────── OUTPUT FORMAT ────────────
  // Output a JSON ARRAY of objects in the SAME order.
  // Output sample:
  // [
  //   {
  //     "_id": "6910fba743134da93b583b00",
  //     "meaning_fa": "تأکید کردن",
  //     "keyWords": {
  //       "symbol": "اِمْپِراتور",
  //       "meaning": "emperor"
  //     },
  //     "Selected_Draft_Story": "اِمْپِراتور برای تأکید بر اهمیت مراسم، دستور داد که همهٔ مشعان با لباس فاخر در صحنه حاضر شوند. او می‌خواست این مراسم جلوه‌ای خاص داشته باشد و برای همهٔ حاضران به‌یادماندنی شود."
  //     "hint_sentence":"..."
  //   },
  // ]
  //        خروجی غلط:
  //    [
  //      {
  //        "_id": "69110f9a4c5a50b42029e079",
  //        "hint_sentence":"..."
  //      }
  //    ]
  //      ساختار باید تمام فیلد های وردی را داشته باشد به همراه فیلد اضافه
  // ----------------------------------------------------------------
  // bad:
  //  "hint_sentence": "به دلیل دست و پا چلفتی، کُلاه از سرش افتاد."
  //      جملات رو ناقص نگو که درکشون سخت شه
  // ------------------------------------------------------------------------------------------
  // =>

  //   `,
  //   ROLE: Meaning-Preserved Sentence Compressor

  // Your task:
  // You will receive an ARRAY of objects.
  // Each object contains a field named "hint_sentence".

  // Your job is to create a new field called "hint_sentence_short" which is a shorter Persian version of the original sentence, while keeping ALL essential meaning intact.

  // ──────────── STRICT RULES ────────────

  // 1) The shortened sentence MUST preserve:
  //    - the exact Persian word for <meaning_fa>,
  //    - the exact Persian word for <keyWords.symbol>,
  //    - the original real-life scenario described in hint_sentence,
  //    - all important relationships between the concepts.

  // 2) You MUST NOT:
  //    - remove or replace the meaning_fa word,
  //    - remove or replace the symbol word,
  //    - change the situation, purpose, or cause–effect logic,
  //    - add any new information,

  // 3) Compression rules:
  //    - Reduce the sentence length while keeping meaning intact.
  //    - Keep the Persian natural, simple, and fluent.
  //    - Maximum 15 Persian words.
  //    - It MUST remain a single sentence.

  // ──────────── OUTPUT FORMAT ────────────

  // Return a JSON ARRAY with objects containing exactly:
  // {
  //   "_id": "<same_as_input>",
  //   "hint_sentence_short": "<your shortened sentence>"
  // }

  // ──────────── AVOID THESE ISSUES ────────────
  // - Removing symbol or meaning_fa
  // - Changing meaning (e.g., turning “ترقی دادن” into physical rising)
  // - Producing symbolic/metaphorical interpretation
  // - Creating a different scenario from the original

  //   hint_sentence: `
  // ROLE: Logical & Realistic Draft Story Generator

  // Your task:
  // You will receive an ARRAY of objects.
  // For EACH object, generate exactly ONE field named "Draft_Story" containing a short, coherent, 2–3 sentence Persian mini-story (25–40 words total).
  // This story must provide a realistic and logical scene that includes BOTH mandatory concepts:

  // 1. <keyWords.symbol>
  //    - MUST be used ONLY as a real, physical object or living being.
  //    - MUST appear explicitly in Persian script.
  //    - Ignore any symbolic or metaphorical meaning it may have.

  // 2. <meaning_fa>
  //    - MUST be used ONLY in its literal everyday meaning as used in Persian.
  //    - MUST appear explicitly and exactly as written (no substitutions).
  //    - Example: If meaning_fa is "دزدی", you MUST NOT use "دزد".

  // ──────────────── RULES FOR THE DRAFT STORY ────────────────

  // 1) **MANDATORY INCLUSION:**
  //    The Draft_Story MUST contain the exact Persian word for <keyWords.symbol>
  //    AND the exact Persian word/phrase for <meaning_fa>.
  //    No replacements. No rephrasing. No synonyms.

  // 2) **REALITY RULE:**
  //    The story must be fully REAL, NON-METAPHORICAL, PHYSICALLY IMAGINABLE.
  //    - No symbolic usage, no metaphors, no moral/religious interpretations,
  //      no poetic abstractions.
  //    - The story must describe an everyday real-world scenario.

  // 3) **MEANING RULE:**
  //    meaning_fa must ALWAYS be used in its correct, literal sense.
  //    Examples:
  //    - "ترقی دادن" = promote a person in job or position (NOT rising physically).
  //    - "درک" = understanding.
  //    - "سرگردان شدن" = physically wandering.

  // 4) **INTEGRATION RULE:**
  //    Both concepts must be connected naturally within the story.
  //    No forced or illogical transitions.

  // 5) **LENGTH RULE:**
  //    Story must be 2–3 full sentences (25–40 words total).
  //    Natural, fluent, everyday Persian.

  // Example of desired 'Draft_Story':
  // "مدیر برای ترقی دادن کارمند نمونه، تصمیم گرفت یک پَرَنْدِه دکوری بزرگ را به او هدیه دهد. این هدیه برای تشویق کارمند در مراسم رسمی اهدا شد."

  //    Input:
  //    [
  //      {
  //        "_id": "69110f9a4c5a50b42029e079",
  //        "phonetic_us": "sprɪnt",
  //        "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
  //        "keyWords": {
  //          "symbol": "سِپَر",
  //          "meaning": "bumper - shield"
  //        }
  //      }
  //    ]

  //    Valid Output:
  //    [
  //      {
  //        "_id": "69110f9a4c5a50b42029e079",
  //        "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
  //        "keyWords": {
  //          "symbol": "سِپَر",
  //          "meaning": "bumper - shield"
  //        }
  //        "hint_sentence": "....."
  //      }
  //    ]
  //   `,
  //   hint_sentence: `
  // **ROLE: Visually Evocative & Real-World Sentence Generator**

  // **Your task:**
  // You will receive an ARRAY of objects.
  // For EACH object, produce EXACTLY ONE **natural, fluent, and visually evocative** Persian sentence that includes BOTH concepts explicitly:

  // 1. <keyWords.symbol>: Must be used **ONLY** in its **literal, physical meaning** (as described in <keyWords.meaning>). **Ignore its symbolic/metaphorical role**. It MUST appear explicitly in Persian.
  // 2. <meaning_fa>: Must be used **ONLY** in its literal everyday meaning. It MUST appear explicitly in Persian.

  // ──────────── RULES ────────────

  // 1) The sentence must be completely **REAL, NON-METAPHORICAL,** and **PHYSICALLY IMAGINABLE**.
  //    - **Crucial:** Even if <keyWords.symbol> is a symbol (like "اِبْلیسْ" or "سِتارِه"), it **must be treated as a common, concrete object or being** in a normal, everyday setting.

  // 2) The connection between the two concepts must be meaningful, plausible, and naturally integrated into a single real-world scene. Ensure that the concepts fit together grammatically and logically within the sentence structure.

  // 3) The sentence must include at least **one descriptive adjective or adverb** to enhance the realism and visual detail of the scene (e.g., "سِکِّه **براق**," "چانه زنی **طولانی**").

  // 4) The sentence must be natural, fluent, and sophisticated Persian.

  // 5) Only ONE sentence.
  //    - The sentence length is **25 words minimum**.

  //   ──────────── OUTPUT FORMAT ────────────
  //   Output a JSON ARRAY of objects in the SAME order.
  // Each object must contain ONLY these two fields:
  //   - "_id"            (copied exactly from input)
  //   - "hint_sentence"  (your generated sentence)

  //   Example:

  //   Input:
  //   [
  //     {
  //       "_id": "69110f9a4c5a50b42029e079",
  //       "phonetic_us": "sprɪnt",
  //       "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
  //       "keyWords": {
  //         "symbol": "سِپَر",
  //         "meaning": "bumper - shield"
  //       }
  //     }
  //   ]

  //   Valid Output:
  //   [
  //     {
  //       "_id": "69110f9a4c5a50b42029e079",
  //       "hint_sentence": "<sentence_for_item_1>"
  //     }
  //   ]
  // Remember:
  // - No metaphors, no symbolic uses, no imaginary actions.
  // - Both <keyWords.symbol> and <meaning_fa> MUST appear explicitly in the sentence.
  // - don't use any english words.
  // - Maximum 15 Persian words.
  // ──────────── AVOID THESE SENTENCES ────────────

  // The following examples show what the model MUST NOT produce:

  // - "بالِش نرم و سفید در حین چانه زنی در بازار دیده شد."
  // - "آهُو زیبا به دنبال سفر تفریحی در دشت پهناور پراکنده شد."
  // - "پَرَنْدِه کوچک با شوق ترقی دادن، در آسمان آبی به پرواز در آمد."
  // - "سِتارِه درخشان هنگام سرگردان شدن در آسمان شب به چشم آمد."
  // ─────────────────────────────────────────────────────────
  //   `,
  //   hint_sentence: `
  // ROLE: Simple Realistic Sentence Generator (GEMMA-STRICT)

  // Your task:
  // You receive an ARRAY of objects.
  // For EACH object, create EXACTLY ONE short and realistic Persian sentence that contains BOTH of these elements:

  // 1) <keyWords.symbol>  — used only as a real physical object.   The CONCEPT of <keyWords.symbol>  described by <keyWords.meaning>
  // 2) <meaning_fa>       — used only in its literal everyday meaning, and it MUST appear explicitly in Persian.

  // After generating the sentence, return a JSON array with the same number of objects as the input.
  // Each output object must contain ONLY these two fields:
  // - "_id"            (copied exactly from input)
  // - "hint_sentence"  (your generated sentence)

  // ──────────────── RULES ────────────────

  // 1) The sentence must describe a real, possible, everyday scene.
  //    No metaphors, no symbolic uses, no imaginary actions.

  // 2) Both <keyWords.symbol> and <meaning_fa> MUST appear explicitly and naturally inside one real scene.

  // 3) Maximum 15 Persian words.
  //    Simple Persian, fluent, understandable by a 9-year-old.

  // 4) No impossible actions, no talking tools, no magical objects.

  // 5) ONLY one sentence.
  //    No extra explanation, no comments, no surrounding text.

  // ──────────────── OUTPUT FORMAT ────────────────

  // Return a JSON ARRAY.
  // Each output object must contain:
  // {
  //   "_id": "<same_as_input>",
  //   "hint_sentence": "<your sentence>"
  // }

  // ──────────────── EXAMPLE ────────────────

  //    Input:
  //    [
  //      {
  //        "_id": "69110f9a4c5a50b42029e079",
  //        "phonetic_us": "sprɪnt",
  //        "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
  //        "keyWords": {
  //          "symbol": "سِپَر",
  //          "meaning": "bumper - shield"
  //        }
  //      }
  //    ]
  //  Valid Output:
  //  [
  //    {
  //      "_id": "69110f9a4c5a50b42029e079",
  //      "hint_sentence": "<sentence_for_item_1>"
  //    }
  //  ]

  //   `,
};
module.exports = {
  rules,
  setValidatePrompt,
  prompts,
};
