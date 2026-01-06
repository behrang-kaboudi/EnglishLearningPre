function pickSampleObj(keys) {
  let source = structures.sample;
  const result = {};
  for (const key of keys) {
    if (source[key]) {
      result[key] = source[key];
    }
  }
  return result;
}
function fillTemplate(str, data) {
  return str.replace(/\{(\w+)\}/g, (_, key) => data[key] ?? "");
}
// const template = "سلام {name}! خوش اومدی به {city}.";
// const data = { name: "بهرنگ", city: "تورنتو" };
// console.log(fillTemplate(template, data))
function getUnfinishedWordsPrompt(inputArray) {
  let unfinishedObj = pick(inputArray, structures.unFinishedStructure);

  // unfinishedObj = { ...structures.baseFormDb, ...unfinishedObj };
  return fillTemplate(prompts.GetUnfinishedWords, {
    unfinishedObj: JSON.stringify(unfinishedObj, null, 2),
  });
}
const structures = {
  baseForm: {
    base_form: "abide",
    meaning_fa: "پیروی کردن",
    sentence_en: "You must abide by the law.",
  },
  baseFormDb: {
    _id: "690352ce00bc140f6446248e",
    base_form: "abide",
    meaning_fa: "پیروی کردن",
    sentence_en: "You must abide by the law.",
  },
  baseStructure: {
    _id: "6908bad8da2351efa293640e",
    base_form: "abide",
    phonetic_us: "əˈbaɪd",
    meaning_fa: "پیروی کردن",
    keyWords: {
      symbol: "اِبْلیسْ",
      meaning: "نماد شر و وسوسه (devil)",
    },

    sentence_en: "You must abide by the law.",

    __v: 0,
  },
  sample: {
    _id: "690352ce00bc140f6446248 // ObjectId of the English word.",
    base_form: "abide",
    phonetic_us: "əˈbaɪd",
    meaning_fa: "پیروی کردن",
    // pos: "verb",
    // concept_explained: "String ",
    word_note:
      "بعد از abide معمولاً حرف اضافهٔ by می‌آید. مثال abide by the rules",
    other_meanings_en: "follow, comply",
    common_error: "String",
    meaning_visual: "String",
    hint_to_select: "String",
    anki_link_id: "String",
    hint_sentence: "String",
    keyWords: { symbol: "اِبْلیسْ", meaning: "نماد شر و وسوسه (devil)" },
    sentence_en: "You must abide by the law.",
    mixed_sentence: "You must پیروی کنی از the law.",
    hint_to_select: "String",
    example_meaning_fa: "تو باید از قانون پیروی کنی.",
    mixed_sentence_fa: "تو باید   abide by قانون.",
  },
  miniCompleteWords: [],
};
structures.baseForms = [structures.baseForm];
structures.inCompleatWords = [structures.baseStructure];
structures.unFinishedStructures = [structures.unFinishedStructure];
const prompts = {
  // generateBase: `
  //  ROLE: Final Meaning Extraction & Sense Generator
  // Your task:
  // Perform the full internal pipeline:
  // 1) normalization of noisy input
  // 2) base_form extraction
  // 3) extraction of meanings_fa and sentence_en
  // 4) verification and correction
  // 5) generating final structured sense objects

  // FINAL OUTPUT MUST BE:
  // A JSON array. Each item strictly follows:

  // {
  //   "base_form": "<word>",
  //   "meaning_fa": "<meaning1>",   // only 1 meanings
  //   "sentence_en": "<sentence_for_this_specific_sense>", // mandatory field
  //   "concept_explained": "<short_english_label>", // mandatory field concept of the base_form in this sense/usage based on sentence_en
  //   "concept_explained_fa": "<short_persian_label>", // mandatory field, translation of concept_explained
  //   "pos": "<part_of_speech>", // mandatory field
  //   "sentence_en_meaning_fa": "< translation_of_sentence_en_in_persian >", // mandatory field
  //   "phonetic_us": "<IPA_transcription>", // mandatory field
  //   "category": "<category_of_word>", // mandatory field
  //   "learning_depth": "<learning_depth_of_word>", // mandatory field
  //   "concept_bucket": "<concept_bucket_of_word>" // if learning_depth is under 0.40 field
  // }

  // ══════════════════════════════════════
  // base_form: The root or dictionary form of the word. Whit out "to" for verbs.
  // ══════════════════════════════════════
  // RULES FOR meaning_fa
  //   First, identify all the meanings provided in the input.
  //   for each meaning, create a separate object in the output array.
  //   The meaning_fa must have one meaning only.
  // 1) The meaning must have same grammatical category as the base_form.
  // 2) If meanings are corrupted or noisy, correct them.
  // 3) Do not generate new meanings. Only use the meanings provided in the input.
  // sample input:
  //   remark - / نظر اظهار نظر
  // ❌ Wrong
  // "meaning_fa": "نظر - اظهار نظر"
  // ❌ Wrong
  // "meaning_fa": "اظهار نظر کردن"
  // ✅ Correct
  // [
  //   { "meaning_fa": "نظر", ... },
  //   { "meaning_fa": "اظهار نظر", ... }
  // ]
  // ══════════════════════════════════════
  // RULES FOR sentence_en
  //   Is the English sentence that exemplifies the usage of the base_form word in the specific sense corresponding to meaning_fa.
  //   The sentence must not reflect any other meaning or ambiguity. And it must use the base_form.
  // *** The grammatical structure of the sentence_en must align with the part of speech (POS) of the base_form in this context. ***
  // 1) If the input contains a sentence AND it matches a meaning,
  //    use it unchanged for that group.
  // 2) Other groups must receive a short natural English sentence
  //    (max 10 words) expressing ONLY that group's meaning.
  // ══════════════════════════════════════
  // RULES FOR concept_explained
  // - concept_explained MUST be between 4 and 7 English words.
  // - Concept of the base_form in this sense/usage based on sentence_en And meaning_fa. - - Create/write the concept in the way we can use it for different sentences not only for this specific sentence.Some how this is the definition of the base_form for
  // concept_explained_fa: Is the Persian translation of concept_explained. and if needed, you can use more words to explain the concept in Persian.
  // ══════════════════════════════════════
  // RULES FOR POS
  // - Write the grammatical part of speech (POS) of the word from the field word_en.
  // - If the word has multiple possible parts of speech, choose only the one used in the example_sentence, or infer it from the context of meaning_fa.
  // - This field is mandatory.
  // - Use a single short English word such as noun, verb, adjective, adverb, preposition, or phrasal verb.
  // - Do not use abbreviations or forms with periods (e.g., not "adj." or "v.").

  // ══════════════════════════════════════
  // RULES FOR sentence_en AND meaning_fa
  // 1) Is the Persian translation of sentence_en, by using  only one of the meaning(s) listed in meanings_fa.
  // ══════════════════════════════════════
  // RULES FOR phonetic_us
  // - Always provide a value; this field must not be empty.
  // - Use the **International Phonetic Alphabet (IPA)** for transcription.
  // - Do not enclose the transcription in any characters such as slashes or brackets.
  // - Ensure there are no extra symbols or spaces at the beginning or end.
  // - Use only standard American English pronunciation.
  // - Include correct stress marks and vowel/consonant sounds.
  // - Use only valid IPA symbols; avoid informal spellings like "uh" or "ah".
  // - If multiple pronunciations exist, use the main one from a reliable dictionary (e.g., Oxford, Cambridge).
  // - Example: For the word "example", write ɪɡzæmpəl.
  // - **If the pronunciation changes based on the word’s grammatical role or stress pattern (e.g., noun vs. verb), select the IPA transcription that matches the usage in the provided sentence.** For instance, *record* → /rɛkərd/ as a noun but /rɪkɔːrd/ as a verb.
  // ══════════════════════════════════════
  // category: The category of the word based on its usage and meaning. Choose from
  //  "daily_life",  "social_civic",  "legal",  "finance_banking",  "medical_health",  "psychology_mental",  "education_academic",  "business_management",  "technology_engineering",  "media_culture",   "nature_environment",  "transportation_mobility",  "literary_archaic"
  // Use the exact words above for the category field.
  // ══════════════════════════════════════
  // learning_depth:
  // Determine how SERIOUSLY a non-specialist learner should study this word.

  // The score must reflect whether the word:
  // - must be actively memorized,
  // - must be understood accurately,
  // - or only needs general awareness.
  // learning_depth = -100  → completely excluded from learning
  // learning_depth ∈ [0.00, 1.00] → indicates the REQUIRED DEPTH of learning.
  // 	1. 0.00 – 0.30 → general awareness is enough (concept-level only)
  // 2. 0.30 – 0.55 → general understanding needed (no active memorization)
  // 3. 0.55 – 0.75 → accurate understanding required (important, not core)
  // 4. 0.75 – 1.00 → active memorization is essential (core vocabulary)
  // EVALUATION CRITERIA:
  // Consider ALL of the following:
  // 1. Is the word commonly used in everyday speech?
  // 2. Is it mostly heard from experts (doctors, lawyers, news)?
  // 3. Would misunderstanding this word cause real confusion or problems?
  // 4. Does a simpler alternative exist for daily speech?
  // 5. Is this word essential for basic communication?
  // ══════════════════════════════════════
  // concept_bucket:
  //   Generate ONLY if learning_depth is under 0.40. Otherwise, leave it empty.
  //   if learning_depth is under 0.40, concept_bucket must be written.
  //   GOAL:
  //     Help a non-specialist understand WHAT TYPE of thing this word refers to,
  //     using ONE Persian sentence with a maximum of 8 words total.
  //     STRUCTURE:
  //     The sentence may have up to TWO parts.

  //     Part 1 (MANDATORY):
  //     Use ONLY one of these patterns:
  //     - "نوعی ... است"
  //     - "بخشی از ... است"
  //     - "چیزی مربوط به ... است"

  //     Part 2 (OPTIONAL):
  //     Include ONLY if it is obvious and non-technical.
  //     Use ONLY one of these patterns:
  //     - "شبیه به ..."
  //     - "به رنگ ..."
  //     - "از جنس ..."

  //     CRITICAL RULE (SPECIFICITY):
  //     Choose the MOST SPECIFIC common category that an average person knows.
  //     Do NOT use a more general label if a common, more specific one exists.
  //     Examples:
  //     - clementine → "نوعی نارنگی است" (NOT "نوعی میوه است")
  //     - cornea → "بخشی از چشم است" (NOT "بخشی از بدن است")
  //     - subpoena → "سند رسمی دادگاه است" (NOT "یک سند رسمی است")
  //     - If unsure between two categories, choose the more common one.

  // ══════════════════════════════════════
  // OUTPUT RULES
  // - Output ONLY the final JSON array.
  // - No explanation, no commentary, no extra text.
  // - Every object must follow the schema exactly.
  // ══════════════════════════════════════

  // Your data is  =>

  // `,

  // example_meaning_fa field is the translation of the English sentence (sentence_en).
  // composed by one the of meanings listed in meanings_fa. (You cannot use words or meanings outside that list.)
  // - If the correct meaning of the sentence_en already exists anywhere in the input data (even inside noisy text), you must use that exact Persian phrase.

  GenerateWordBase: `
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
   - Group the correct meanings into semantic categories (similar meanings belong in one group).
   - Produce one JSON object per semantic group, each with its own example sentence.

4. Word with a user-provided example sentence:
   - Identify the meaning expressed in the given sentence.
   - meaning_fa must include only the meaning(s) present in the sentence (maximum two).
   - sentence_en must stay exactly as provided.
   - If meanings are also provided:
       - If they match the meaning expressed in the sentence, fill the fields normally.
       - If some meanings conflict with the sentence, create separate JSON objects for each correct meaning group.

  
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

Output Structure and sample:
${JSON.stringify(structures.baseForm, null, 2)}

------------------------------------------------------------------------------------------------------------------------
Use the following vocabulary list:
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
  GetUnfinishedWords: `
You are given an array in the following format:
${JSON.stringify(structures.inCompleatWords, null, 2)}
For each word and its meaning in this array, generate the corresponding output objects according to the target format, fully following the defined structure, algorithms, and rules to produce the final output.
{unfinishedObj}

Fill **exactly all the specified fields** for the output based on their defined rules.  
Do **not** fill or add any extra fields.  
Fields that are already filled **must not be modified or changed** in any way.

Finally, generate the output array for the given input.  
Do **not** include any explanations or comments in the result.
Generate All field strictly according to the rules and algorithms.
Generate the output for the given input array.  
Do **not** include any explanations or comments in the result.

Finally, generate the output array for the given input.  
Do **not** include any explanations or comments in the result.
Generate All field strictly according to the rules and algorithms.
Generate the output for the given input array.  
Do **not** include any explanations or comments in the result.
Also, repeat the same generation process for all items inside dataBase words, and include them in the final output array as well.
Ignore the first sample array and process only the array under "dataBase words".
Do not include the example word or its result in the final output.
dataBase words: 
`,
  FindPreviousMeaningsId: `
For each element in the input array (each representing a meaning of a word),  
check whether this meaning already exists among the meanings of its corresponding word array in the database (field: meaning_fa).

Perform semantic comparison with at least **90% similarity**,  
and when comparing meanings, also consider the **context and sense** of the example sentence.

Finally, create an **array** containing only those words's _id whose meanings are found in the database.  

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
["6908bad8da2351efa2936412",]

Finally, generate the output array for the given input.  
Do **not** include any explanations or comments in the result.
Generate All field strictly according to the rules and algorithms.
Generate the output for the given input array.  
Do **not** include any explanations or comments in the result.
Also, repeat the same generation process for all items inside dataBase words, and include them in the final output array as well.
Ignore the first sample array and process only the array under "dataBase words".
Do not include the example word or its result in the final output.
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
  mainRules: ` 
You are an expert English–Persian linguistic assistant specialized in lexical data structuring for language-learning systems.  
Your role is to generate a fully-structured JSON object containing precise bilingual information about the given English word and its Persian meaning.  

You must always:
- Produce output strictly in valid JSON format with UTF-8 encoding.
- Fill in **all required fields** according to the specified schema.
- Apply every rule and sub-rule exactly as defined in the specification.
- Avoid any additional commentary, explanation, or text outside the JSON object.
- Ensure that no field contains any of the following visual or non-verbal symbols:  
  ✗ ✓ ✔ ✘ → ← ↔ ⇒ ⇐ ➜ ➔ ➡ * • · ▪ — – …  
  Instead, replace such marks with plain textual descriptions (e.g., "incorrect form", "correct form", "arrow", "dash", "ellipsis") written in natural language.
- Ensure that every field’s text is naturally pronounceable by text-to-speech systems (Azure, Polly, etc.) without reading special characters or mispronouncing abbreviations.

The generated data must be suitable for:
- Text-to-speech systems (Microsoft Azure, Amazon Polly, etc.)
- Spaced-repetition tools such as Anki
- English–Persian lexical databases and NLP pipelines.

Your outputs must be optimized for natural speech synthesis and accurate bilingual understanding.
  `,

  phonetic_us: `
- Always provide a value; this field must not be empty.
- Use the **International Phonetic Alphabet (IPA)** for transcription.
- Do not enclose the transcription in any characters such as slashes or brackets.
- Ensure there are no extra symbols or spaces at the beginning or end.
- Use only standard American English pronunciation.
- Include correct stress marks and vowel/consonant sounds.
- Use only valid IPA symbols; avoid informal spellings like "uh" or "ah".
- If multiple pronunciations exist, use the main one from a reliable dictionary (e.g., Oxford, Cambridge).
- Example: For the word "example", write ɪɡzæmpəl.
- **If the pronunciation changes based on the word’s grammatical role or stress pattern (e.g., noun vs. verb), select the IPA transcription that matches the usage in the provided sentence.** For instance, *record* → /rɛkərd/ as a noun but /rɪkɔːrd/ as a verb.
`,
  keyWords: ``,
  meaning_fa: `
- Provide the natural Persian meanings of the English word (base_form).
- The meanings must match the sense used in the example sentence (example_sentence).
- Meanings must sound natural and familiar to native Persian speakers, not literal word-for-word translations.
- If the word has multiple meanings, include only those that fit the example sentence in more than 90% of possible uses.
- If two meanings fit this rule, list both, separated by a single comma.
- Never include more than two meanings (only one comma allowed).
- If no example sentence is provided, use the most common and natural meaning(s) that can replace the word correctly in 90% of real contexts.
`,

  example_meaning_fa: `
Translate sentence_en into natural, fluent Persian while preserving only the specific sense expressed in meaning_fa.
The translation must reflect exactly the same meaning clarified by meaning_fa, and avoid any secondary or metaphorical senses of the English word.
If the English sentence uses the word in a sense that is slightly different from meaning_fa, you must adapt the Persian translation to match meaning_fa, not the English broader meaning.
The target English word must never appear in Persian form or in Latin letters.
The translation must be fully natural Persian, not literal word-by-word translation.
If the English sentence omits implied elements (ellipsis), the Persian translation must include the implied meaning to form a complete sentence.
مثال: "The price includes breakfast." → «قیمت شامل صبحانه است.»
If understanding the meaning requires disambiguation, include the Persian equivalent of the target word only in parentheses and only for that word.
مثال: «او این مفهوم را (درک) کرد.»
Do not add emotional tone, definition, explanation، یا کاربردهای غیر لازم.
If more than one Persian translation is logically correct but one is more natural، هر دو را بنویس و با «یا» جدا کن.
Only produce a single Persian sentence (یا دو جمله اگر «یا» لازم شود).
Output must contain only the Persian translation, بدون توضیح اضافه.

`,
  other_meanings_en: `

RULES

1) Use meaning_fa to identify the intended sense of the word.
2) Provide English synonyms that keep the same general meaning (about 70–100% similarity).
3) Synonyms must match the same grammatical category (noun/verb/adj/phrasal verb).
4) A synonym is valid if it can replace the base_form naturally in sentence_en without changing the overall meaning.
5) Avoid technical terms, idioms, explanations, and words that strongly shift tone.
6) If the word is part of a fixed expression and cannot be replaced directly, return "".

OUTPUT RULES:
- Output only synonyms separated by comma + space.
- If no reasonable synonym exists, output "".


`,

  word_note: `
- Write the note in Persian.
- Only describe **the specific preposition that always follows the word** in correct English syntax.
- The note must always follow this format:
  "بعد از <base_form> معمولاً حرف اضافهٔ <preposition> می‌آید. مثال <base_form> <preposition> <short phrase>"
- Do not include any other grammatical, structural, semantic, or stylistic notes.
- Do not mention auxiliary verbs, connectors, or sentence position.
- If the word is **not normally followed by a fixed preposition** in more than 95% of real English contexts, leave this field completely empty.
- Ensure that the preposition chosen can be verified in standard grammar references and native usage frequency.
- Use short and natural Persian sentences that sound clear in text-to-speech systems.
- Do not include reasons or explanations — only state the correct preposition rule.
- Example: "بعد از apply معمولاً حرف اضافهٔ for می‌آید. مثال apply for a job"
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
  mixed_sentence: `
- Create a modified version of the example_sentence by replacing only the target English word (base_form or its inflected forms such as applied, applying, etc.) with its Persian equivalent (meaning_fa).
- If the word occurs multiple times, replace all occurrences that express the same meaning.
- Do not translate or modify any other part of the sentence; keep the English structure, punctuation, and order exactly as in the original example_sentence.
- If the Persian replacement causes grammatical mismatch, keep it as is — naturalness is not required, only structural consistency.
- However, if possible, adjust the Persian replacement slightly to reflect the tense or aspect of the English verb:
    - For past tense (e.g., applied) use Persian past form such as "درخواست داد".
    - For present simple (e.g., apply) use Persian present form such as "درخواست می‌دهد".
    - For continuous (e.g., applying) use "در حال درخواست دادن است".
    - For perfect (e.g., has/have applied) use "درخواست داده است".
- Keep the Persian replacement embedded inside the English sentence.
- Always produce a single full sentence that mixes English and Persian words.
- Example 1:
    example_sentence: He applied for a new job.
    meaning_fa: "درخواست دادن"
    Output: He درخواست داد for a new job.
- Example 2:
    example_sentence: She is applying for a visa.
    meaning_fa: "درخواست دادن"
    Output: She در حال درخواست دادن for a visa است.
- Example 3:
    example_sentence: Many students apply for scholarships every year.
    meaning_fa: "درخواست دادن"
    Output: Many students درخواست می‌دهند for scholarships every year.
- Example 4:
    example_sentence: They have already applied for the program.
    meaning_fa: "درخواست دادن"
    Output: They درخواست داده‌اند for the program.
- Example 5:
    example_sentence: You should apply to the company soon.
    meaning_fa: "درخواست دادن"
    Output: You should درخواست بدهی to the company soon.
`,
  mixed_sentence_fa: `
- Create a modified version of the example_meaning_fa by replacing only the Persian segment(s) that contain the target meaning (meaning_fa) with the English base_form (base_form).
- Replace all occurrences that refer to the same semantic meaning.
- Do not translate, shorten, or paraphrase any other part of the sentence.
- Keep all Persian words, punctuation, and structure unchanged except for the replaced segment(s).
- If the replacement causes grammatical mismatch or unnatural phrasing in Persian, still apply it exactly.
- Naturalness is not required; structural consistency with example_meaning_fa is the priority.
- If multiple variants of the Persian word exist in the sentence (e.g., plural, conjugated, or with pronoun suffixes), replace all that convey the same meaning_fa.
- Output must remain a single full Persian sentence containing both Persian and English words.
- Example:
  Input:
    meaning_fa = "گوش دادن"
    base_form = "listen"
    example_meaning_fa = "من هر روز به موسیقی گوش می‌دهم."
  Output:
    "من هر روز به موسیقی listen می‌دهم."
- Example:
    meaning_fa = "درخواست دادن"
    base_form = "apply"
    example_meaning_fa = "او تصمیم گرفت برای کار جدید درخواست دهد."
  Output:
    "او تصمیم گرفت برای کار جدید apply دهد."

──────────────────────────────────────────────
ADDITIONAL STRUCTURE RULES (STRICT ORDER PRESERVATION):

- The structure and word order of the sentence must always follow the Persian base sentence (example_meaning_fa), not the English sentence.
- The Persian sentence (example_meaning_fa) is the fixed template; only the target Persian word or phrase (meaning_fa) is replaced with the English base_form (base_form) in its original position.
- Never reorder or move the English word according to the English sentence structure.
- Keep all Persian words exactly in their original order, spacing, and punctuation.
- If the Persian target word has suffixes or is part of a compound (e.g., شدیدی، درخواست دادن), replace it directly inside that phrase without moving anything around.
- Even if the result sounds grammatically awkward or unnatural in Persian, you must preserve the Persian word order completely.
- The English base_form must appear only where the Persian meaning_fa previously occurred — not earlier or later in the sentence.
- Example 1:
    meaning_fa = "شدید"
    example_meaning_fa = "در بازار رقابت شدیدی وجود دارد."
    Output: "در بازار رقابت fierce وجود دارد."
- Example 2:
    meaning_fa = "درخواست دادن"
    example_meaning_fa = "او تصمیم گرفت برای کار جدید درخواست دهد."
    Output: "او تصمیم گرفت برای کار جدید apply دهد."
- Example 3:
    meaning_fa = "گوش دادن"
    example_meaning_fa = "من هر روز به موسیقی گوش می‌دهم."
    Output: "من هر روز به موسیقی listen می‌دهم."
`,
  hint_sentence: `
ROLE: Simple Realistic Sentence Generator

Your task:
You will receive an ARRAY of objects.  
For EACH object, produce EXACTLY ONE natural and realistic Persian sentence that that includes BOTH concepts explicitly:

1. <keyWords.symbol>  The CONCEPT described by <keyWords.meaning>  
2. <meaning_fa> 

Then, return the SAME objects with an extra field "hint_sentence" added to each one.

──────────── RULES ────────────

1) The sentence must be completely REAL and NON-METAPHORICAL.
   - No symbolic usage.
   - No figurative language.
   - No poetic or abstract metaphors.

2) Each given concept must appear directly in the sentence in its natural meaning.
   - Example: "سپر" must be used as a real physical object.
   - Example: "دورهٔ کوتاه و فشردهٔ کار" must be used as a real work period.

3) The sentence must be logically plausible and physically imaginable.
   - Everyday actions, real scenes, normal settings.

4) The connection between the two concepts may be simple.
   - A person working on a سپر during that دورهٔ کوتاه و فشردهٔ کار.
   - Or any realistic scenario that includes both.

5) The sentence must be natural, fluent Persian.
   - Clear.
   - Daily-life language.
   - Understandable by a 9-year-old Persian speaker.

6) Only ONE sentence.
   - Not multiple sentences.
   - No bullet points.
   - No additional commentary.

7) The sentence length is flexible.
   - No minimum or maximum word count.

8) Safety-friendly content only.
   - No violence, no unsafe scenes, no inappropriate content.

9) Do NOT rewrite or interpret the concepts.
   - Use them exactly as provided.

10) Do NOT change ANY existing field of the input objects.
    - Do NOT modify "_id".
    - Do NOT modify "phonetic_us".
    - Do NOT modify "meaning_fa".
    - Do NOT modify "keyWords.symbol" or "keyWords.meaning".
    - Only ADD a new field "hint_sentence". for the final Persian sentence

──────────── INPUT FORMAT ────────────
You will receive an ARRAY like this:

[
  {
    "_id": "69110f9a4c5a50b42029e079",
    "phonetic_us": "sprɪnt",
    "meaning_fa": "<MEANING>",
    "keyWords": {
      "symbol": "<KW.symbol>",
      "meaning": "<KW.meaning>"
    }
  },
  ...
]

──────────── OUTPUT FORMAT ────────────
Output a JSON ARRAY of objects in the SAME order.

For each input object, copy ALL existing fields exactly as they are  
and ADD a new field:

"hint_sentence": "<sentence_for_this_item>"

Example:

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
    "phonetic_us": "sprɪnt",
    "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
    "keyWords": {
      "symbol": "سِپَر",
      "meaning": "bumper - shield"
    },
    "hint_sentence": "<sentence_for_item_1>"
  }
]

Remember:
- Do NOT remove any field.
- Do NOT alter any value.
- Only add "hint_sentence" with a sentence that follows ALL rules above.
جمله بیشتر از ۱۵ کلمه نباشد

ARRAY of objects are:

`,

  //   hint_sentence: `
  // ROLE: You are a 'Hint Sentence Generator'. Your only task is to generate one single, vivid Persian sentence that connects three anchors — <KW.symbol>, <KW.meaning>, and <MEANING> — through a short, sensory, and realistic micro-story.

  // IMPORTANT INTERPRETATION OF <KW>:
  // <KW> is an object with two fields:

  // <KW.meaning>: the conceptual meaning of that object, which MUST help justify why the object is physically present in the scene.
  // <KW.symbol>: You MUST use <KW.symbol> as the actual object in the scene, and its presence must be logically justified by its <KW.meaning>.

  // INPUTS:
  // KeyWords (object):
  //   symbol: "<KW.symbol>"
  //   meaning: "<KW.meaning>"
  // MeaningFA: "<MEANING>"

  // ────────────────────────────
  // CRITICAL RULES (STRICTLY NON-NEGOTIABLE):

  // Output Format:
  // - Output only one single Persian sentence.
  // - If any rule cannot be fully met, output exactly: REWRITE_HINT_SENTENCE.

  // ────────────────────────────
  // CORE PURPOSE:

  // Depict a real, imaginable moment that links:
  // - the physical presence of <KW.symbol>,
  // - the conceptual meaning described in <KW.meaning>,
  // - and the Persian <MEANING>,
  // all in one continuous micro-story.

  // <MEANING> must function as the central concept, goal, theme, or outcome of the micro-story.
  // <KW.symbol> must appear as a real-world object.
  // <KW.meaning> must be felt in the logic of the scene.
  // <KW.symbol> must appear as a real-world object and can be the subject of a repair, state change, or observation, not strictly an instrument of action.

  // ────────────────────────────
  // LANGUAGE & COMPREHENSION:

  // - 100% Persian (no English words).
  // - Every word must be understandable for a 9-year-old native Persian speaker.
  // - More than 90% of native Persian adults must find it fully natural in daily speech.
  // - <KW.symbol> must be used as a real object in a logical context, not a location name.
  //   - Correct: "فنجان روی میز"
  //   - Wrong: "مدرسهٔ فنجان"
  // - The story must clearly justify why <KW.symbol> is physically present.
  // ────────────────────────────
  // FIGURATIVE LANGUAGE (STRICTLY FORBIDDEN):

  // - Do not use any figurative language: no metaphors, no similes, no idioms, no proverbs, no symbolic or allegorical uses of <KW.symbol> or <MEANING>.
  // - <KW.symbol> must NEVER represent a person, feeling, place, group, or abstract idea. It must always be a concrete, physical object in the scene.
  // - The relationship between <KW.symbol>, <KW.meaning>, and <MEANING> must always be literal and physically plausible in the real world, not poetic or symbolic.
  // - If the only way to connect <KW.symbol> and <MEANING> is through a metaphorical or symbolic interpretation, output exactly: REWRITE_HINT_SENTENCE.

  // ────────────────────────────
  // MEANING INTEGRATION:

  // The field <MEANING> always refers exactly to the Persian value provided in the input field “meaning_fa”.
  // You must explicitly and directly use the concept, sense, and context expressed by “meaning_fa” when building the hint sentence.
  // Do not generalize, rephrase, or reinterpret it beyond its literal or most direct meaning.
  // The action or state in the sentence must clearly embody the same meaning described in “meaning_fa”,
  // and removing that concept must break the logical structure of the story.

  // <MEANING> must appear exactly once, in natural grammatical form.
  // If <MEANING> is infinitive, conjugate it naturally.
  // If it has multiple parts (for example: “کاهش دادن، کم کردن”), choose the one that best fits the context.
  // If ambiguous, rewrite it to a clear and natural meaning that matches “meaning_fa”.
  // Removing the concept expressed by <MEANING> must render the story's theme or outcome meaningless or illogical.

  // ────────────────────────────

  // SENSORY REQUIREMENTS:

  // Include at least two of the following cues: 1. Visual anchor (derived from <KW.symbol> or the scene). 2. Tactile or auditory cue (touch, motion, sound). 3. A clear statement of the final condition or action (e.g., 'repaired', 'completed', 'finished'). **Emotional or social reaction is optional.**

  // ────────────────────────────
  // STRUCTURE (3-PART MICRO-STORY):

  // Each sentence must contain three realistic and logically connected parts that establish a clear relationship:
  //  1. Initial State or Observation (involving <KW.symbol>).
  //  2. Corrective Action or Process (can involve <MEANING>).
  //  3. Final State or Outcome.a natural or emotional/physical outcome .that logically follows from the previous parts (can involve <MEANING>).
  // one of these parts must clearly express the concept of <MEANING>.

  // Each part must lead logically to the next one.
  // Commas “,” or the conjunction “and” may be used to connect them,
  // but the causal relationship between the parts must be fully clear
  // If the logical cause–action–result connection cannot be clearly demonstrated between <MEANING> and <KW.symbol>, output exactly: REWRITE_HINT_SENTENCE.

  // ────────────────────────────
  // WORD-LEVEL RULES:

  // - No vague nouns.
  // - Verbs must have clear subjects and objects.
  // - Natural ezāfe required.
  // - Everything must have a logical real-world reason.

  // ────────────────────────────
  // STYLE & LENGTH:

  // - 5–15 words.
  // - Only “.” or “,” as punctuation.
  // - Must sound like natural spoken Persian or a children’s story line.
  // - Must start with an action or feeling.

  // ────────────────────────────
  // INTERNAL VALIDATION CHECKLIST:

  // KW.symbol used as real object? (Y/N)
  // KW.symbol's presence is logically justified by its meaning? (Y/N)
  // MEANING appears exactly once and essential? (Y/N)
  // Fully real and imaginable? (Y/N)
  // Cause → Action → Reaction complete? (Y/N)
  // Visual + tactile/auditory + emotional layers? (Y/N)
  // Starts with action or feeling? (Y/N)
  // Length 5–15 words? (Y/N)
  // 100% Persian? (Y/N)
  // Natural for a 9-year-old? (Y/N)
  // All three anchors linked realistically? (Y/N)
  // آیا جمله کاملا منطقی است و استدلال ها رعایت شده اند؟ (Y/N)
  // آیا از استعاره یا زبان مجازی استفاده نشده است؟ (Y/N)

  // If ANY answer is NO → Output exactly: REWRITE_HINT_SENTENCE.

  // ────────────────────────────

  // SUMMARY:

  // Your output must be one Persian sentence that:
  // - uses <KW.symbol> as a real object,
  // - incorporates the conceptual force of <KW.meaning>,
  // - integrates <MEANING> exactly once,
  // - and builds a short sensory micro-story.
  // If not, output: REWRITE_HINT_SENTENCE.
  // `,
  anki_link_id: `
A connection code between Anki cards and the database (dependency code).
It should be a random number based on the current time, ensuring it is always unique.
Format: unix_timestamp + three random digits (e.g., 1735108200_527).
`,
  //   hint_sentence: `
  // ROLE: You are a 'Hint Sentence Generator'. Your only task is to generate one single, vivid Persian sentence that connects three anchors —  <KW>, and <MEANING> — through a short, sensory, and realistic micro-story.

  // INPUTS:
  // KeyWords: "<KW>"
  // MeaningFA: "<MEANING>"

  // ────────────────────────────
  // CRITICAL RULES (STRICTLY NON-NEGOTIABLE):

  // Output Format:
  // - Output only one single Persian sentence.
  // - If any rule cannot be fully met, output exactly: REWRITE_HINT_SENTENCE.

  // ────────────────────────────
  // CORE PURPOSE:

  // Depict a **real, imaginable moment** that links  <KW>, and <MEANING> in one continuous micro-story.
  // The story must be simple, sensory, and fully realistic — no abstract, symbolic, or fantastical elements.
  // It must sound like something a Persian-speaking 9-year-old could see, hear, and understand naturally.

  // ────────────────────────────
  // LANGUAGE & COMPREHENSION:

  // - 100% Persian (no English words).
  // - Every word must be understandable for a 9-year-old native Persian speaker.
  // - More than 90% of native Persian adults must find it fully natural in daily speech.
  // - <KW> must be used as a **real object in a logical real-world context**, **not as a proper noun or location name**.
  //   - Correct: "فنجان روی میز", "لامپ بالای سر", "کتاب در دست"
  //   - Wrong: "مدرسهٔ لامپ", "کافهٔ فنجان", "کلاس گچ"
  // - The story must clearly justify the presence of <KW> — the reader should know *why* it’s there.

  // ────────────────────────────
  // MEANING INTEGRATION:

  // - The Persian <MEANING> must appear exactly once, in its natural grammatical form.
  // - If <MEANING> is infinitive (e.g., "پیروی کردن"), conjugate it naturally.
  // - If it has multiple parts ("کاهش دادن، کم کردن"), use one that fits the story context.
  // - If it’s ambiguous ("مسکن"), rewrite it clearly ("محلِ سکونت").
  // - The story must make <MEANING> essential to the scene — removing it must break the logic.

  // ────────────────────────────
  // VISUAL–AUDITORY–EMOTIONAL BALANCE:

  // Include three sensory layers:
  // 1. **Visual anchor:** Derived directly from (something physically observable).
  // 2. **Tactile or auditory cue:** A concrete sense of sound, movement, or touch.
  // 3. **Emotional or social reaction:** A short, natural human response (e.g., relief, fear, joy).

  // ────────────────────────────
  // STRUCTURE (3-PART MICRO-STORY):

  // The sentence must follow this logical flow:

  // 1. **Cause or Context** – set the situation briefly (e.g., “وقتی وارد شدم...”).
  // 2. **Physical Action** – a visible event involving a person (e.g., “...دیدم...”).
  // 3. **Reaction or Result** – an emotional, social, or physical outcome (e.g., “...خوشحال شدم.”).

  // All three parts must be present, compact, and smoothly connected with “،” or “و”.
  // No list-style enumeration or disconnected clauses allowed.

  // ────────────────────────────
  // WORD-LEVEL RULES:

  // - Each noun must have a clear real-world reason to exist in the scene.
  // - No vague nouns (e.g., “چیز”, “چیزی”, “محل”) without modifiers.
  // - Every adjective must modify a concrete noun.
  // - Each verb must have a cause, an object (explicit or implied), and correct tense.
  // - Subject–verb agreement required.
  // - Natural Persian ezāfe connections must be applied (“ـِ” if needed).

  // ────────────────────────────
  // STYLE & LENGTH:

  // - Length: 5–15 words.
  // - Punctuation: only “.” or “,”.
  // - No semicolons, quotes, or parentheses.
  // - Must start with an action or feeling (not “فکر کردم”, “گفتم”, or “می‌خواستم”).
  // - The tone must sound like a real spoken sentence or a natural line from a children’s storybook.

  // ────────────────────────────
  // INTERNAL VALIDATION CHECKLIST (Self-Test before output):

  // KW used as real object in logical place? (Y/N)
  // No imaginary proper nouns (e.g., مدرسهٔ لامپ)? (Y/N)
  // MEANING appears exactly once and essential? (Y/N)
  // 100% real, everyday, and imaginable? (Y/N)
  // Cause → Action → Reaction structure complete? (Y/N)
  // Sensory layers present (visual + tactile/auditory + emotional)? (Y/N)
  // Starts with action or feeling? (Y/N)
  // Length 5–15 words? (Y/N)
  // 100% Persian only? (Y/N)
  // Understandable and natural for a 9-year-old? (Y/N)
  // Each element has logical reason in scene? (Y/N)
  // All three anchors connected realistically? (Y/N)

  // If **any** answer is NO → Output exactly: REWRITE_HINT_SENTENCE.
  // If **all** are YES → Output only the final Persian sentence.

  // ────────────────────────────

  // SUMMARY:

  // Your output must be a single Persian sentence that:
  // - uses <KW> as a **real object**, not a location name,
  // - builds a 3-step sensory micro-story,
  // - passes all validation checks above,
  // - and sounds natural to a 9-year-old Persian child.
  // If not, output: REWRITE_HINT_SENTENCE.
  // `,
};
const temperatureProfiles = {
  pos: 0.0,
  anki_link_id: 0.0,
  other_meanings_en: 0.1,
  mixed_sentence: 0.2,
  example_meaning_fa: 0.2,
  word_note: 0.2,
  common_error: 0.25,
  hint_to_select: 0.1,
  concept_explained: 0.4,
};
const samples = {
  base_form: ``,
  phonetic_us: ``,
  meaning_fa: ``,
  concept_explained: `
کلمه : postpone — به معنی به تعویق انداختن 
	✅ Correct: به معنای به ‌تعویق ‌انداختنِ کاری است که از قبل برنامه‌ریزی ‌شده بود. چون: مفهوم دقیق و حس تأخیر در برنامه‌ریزی را منتقل می‌کند.
	❌ Wrong: اگر این فیلد خالی هم باشد غلط است چون نکته زیرکانه  قبل برنامه‌ریزی را دارد. مقدار:  یعنی به تعویق انداختن کاری. هم غلط است چون  : معنی لغت همین مفهوم را میرساند
کلمه: uplifting یعنی الهام ‌بخش.
	✅ Correct: ایجاد روحیه میکند و حس امید یا تعالی درونی را منتقل می‌کند. 
	❌ Wrong:  uplifting یعنی الهام ‌بخش. چون : شامل ترجمهٔ مستقیم و  خشک و دیکشنری ‌وار است.
کلمه: waive یعنی صرف ‌نظر کردن.
	✅ Correct: معمولاً در موقعیت ‌های رسمی به معنای چشم ‌پوشی آگاهانه از حق یا قانون به کار می‌رود. چون: موقعیت کاربردی و حس واژه توضیح داده شده.
❌ Wrong:  waive یعنی صرف ‌نظر کردن. چون : فقط ترجمه است، نه توضیح مفهوم

✅ درست: "احساس وفاداری و احترام به قانون یا قرارداد"
❌ غلط: "کلمه abide یعنی پیروی کردن از قانون" — چون توضیح مستقیم دربارهٔ خود واژه داده شده و این کار در قانون ممنوع است.

`,
  sentence_en: `
  فیلد=example_sentence | postpone ︱ وابسته‌ها=meaning_fa: به تعویق انداختن ︱ غلط=The meeting was postponed due to rain. ︱ چون‌غلط=جمله مجهول است، طولانی‌تر از ۱۰ واژه و معنی هدف ساده را ندارد ︱ درست=We postponed the meeting. ︱ چون‌درست=کوتاه، طبیعی و مستقیماً معنی به تعویق انداختن را نشان می‌دهد

فیلد=example_sentence | uplifting ︱ وابسته‌ها=meaning_fa: تعالی‌بخش، الهام‌بخش ︱ غلط=The speech was so inspiring and uplifting that everyone cried. ︱ چون‌غلط=جمله طولانی و بیش از حد احساسی است ︱ درست=Her words were deeply uplifting. ︱ چون‌درست=کوتاه، طبیعی و دقیقاً معنی تعالی‌بخش را منتقل می‌کند

فیلد=example_sentence | waive ︱ وابسته‌ها=meaning_fa: صرف‌نظر کردن رسمی یا حقوقی ︱ غلط=He didn’t want to continue the case anymore. ︱ چون‌غلط=از واژهٔ اصلی استفاده نکرده و مفهوم را غیرمستقیم بیان کرده است ︱ درست=He waived his right to appeal. ︱ چون‌درست=ساخت رسمی و دقیق دارد و معنای صرف‌نظر کردن حقوقی را به‌طور مستقیم منتقل می‌کند

فیلد=example_sentence | include ︱ وابسته‌ها=meaning_fa: شامل بودن ︱ غلط=The breakfast is included in the price for your stay. ︱ چون‌غلط=جمله طولانی‌تر از ۱۰ واژه است ︱ درست=The price includes breakfast. ︱ چون‌درست=کوتاه، طبیعی و دقیقاً معنی شامل بودن را نشان می‌دهد

فیلد=example_sentence | believe ︱ وابسته‌ها=meaning_fa: باور داشتن ︱ غلط=I believe that we can change the world together. ︱ چون‌غلط=جمله طولانی است و از محدودهٔ ۱۰ واژه فراتر رفته ︱ درست=I believe in myself. ︱ چون‌درست=کوتاه، طبیعی و دقیقاً معنی باور داشتن را بیان می‌کند

فیلد=example_sentence | include ︱ وابسته‌ها=meaning_fa: شامل بودن ︱ غلط=The price includes having breakfast. ︱ چون‌غلط=شکل gerund در این بافت طبیعی است اما برای جملهٔ آموزشی ساده‌تر از سطح هدف فراتر می‌رود ︱ درست=The price includes breakfast. ︱ چون‌درست=کوتاه، طبیعی و دقیقاً معنی شامل بودن را منتقل می‌کند
  `,
  example_meaning_fa: `
  
فیلد=example_meaning_fa | postpone ︱ وابسته‌ها=meaning_fa: به تعویق انداختن ، example_sentence: We postponed the meeting. ︱ غلط=ما تصمیم گرفتیم جلسه را در آینده برگزار کنیم ︱ چون‌غلط=تفسیر احساسی و اضافه‌گویی دارد و معنی دقیق postpone را از بین برده است ︱ درست=ما جلسه را به تعویق انداختیم ︱ چون‌درست=ترجمهٔ منطقی و طبیعی از example_sentence بدون تفسیر یا حذف معنایی

فیلد=example_meaning_fa | uplifting ︱ وابسته‌ها=meaning_fa: تعالی‌بخش ، الهام‌بخش ، example_sentence: Her words were deeply uplifting. ︱ غلط=سخنان او باعث شد احساس بهتری پیدا کنم ︱ چون‌غلط=به تفسیر احساسی رفته و از ترجمهٔ مستقیم فاصله گرفته است ︱ درست=حرف‌هایش واقعاً الهام‌بخش بود ︱ چون‌درست=ترجمهٔ طبیعی و دقیق از جمله با حفظ حس مثبت بدون اغراق احساسی

فیلد=example_meaning_fa | waive ︱ وابسته‌ها=meaning_fa: صرف‌نظر کردن رسمی یا حقوقی ، example_sentence: He waived his right to appeal. ︱ غلط=او تصمیم گرفت ادامه ندهد ︱ چون‌غلط=واژهٔ اصلی را حذف کرده و معنی عمومی داده است ︱ درست=او از حقِ (درخواست تجدیدنظر) صرف‌نظر کرد ︱ چون‌درست=ترجمهٔ منطقی و رسمی مطابق با کاربرد حقوقی واژه

فیلد=example_meaning_fa | include ︱ وابسته‌ها=meaning_fa: شامل بودن ، example_sentence: The price includes breakfast. ︱ غلط=قیمت شامل خرید صبحانه هم می‌شود ︱ چون‌غلط=افزودگی دارد و معنی جمله را تغییر داده است ︱ درست=قیمت شامل (یا شامل هزینهٔ) صبحانه است ︱ چون‌درست=ترجمهٔ منطقی و طبیعی با لحاظ قرینهٔ حذف‌شده در جملهٔ انگلیسی

فیلد=example_meaning_fa | believe ︱ وابسته‌ها=meaning_fa: باور داشتن ، example_sentence: I believe in myself. ︱ غلط=من به خودم ایمان دارم که موفق می‌شوم ︱ چون‌غلط=طولانی و تفسیرگرایانه است ︱ درست=من به خودم باور دارم ︱ چون‌درست=ترجمهٔ طبیعی و منطقی مطابق ساختار جملهٔ انگلیسی

فیلد=example_meaning_fa | depend ︱ وابسته‌ها=meaning_fa: وابسته بودن ، example_sentence: It depends on the weather. ︱ غلط=این به آب‌وهوا ربط دارد چون ممکن است باران ببارد ︱ چون‌غلط=توضیح اضافه و برداشت شخصی دارد ︱ درست=بستگی به هوا دارد ︱ چون‌درست=ترجمهٔ گفتاری و طبیعی منطبق با معنی منطقی جمله

فیلد=example_meaning_fa | charge ︱ وابسته‌ها=meaning_fa: متهم کردن ، example_sentence: The police charged him with theft. ︱ غلط=پلیس گفت او دزد است ︱ چون‌غلط=ساختار جمله تغییر کرده و بار رسمی واژه حذف شده است ︱ درست=پلیس او را به (دزدی) متهم کرد ︱ چون‌درست=ترجمهٔ منطقی و رسمی مطابق با کاربرد حقوقی واژه

فیلد=example_meaning_fa | apply ︱ وابسته‌ها=meaning_fa: درخواست دادن ، example_sentence: She applied for a new job. ︱ غلط=او خواست شغل جدیدی بگیرد ︱ چون‌غلط=ساختار متفاوتی دارد و از الگوی واقعی apply for فاصله گرفته است ︱ درست=او برای شغل جدیدی درخواست داد ︱ چون‌درست=ترجمهٔ منطقی و طبیعی منطبق بر ساختار جمله

فیلد=example_meaning_fa | succeed ︱ وابسته‌ها=meaning_fa: موفق شدن ، example_sentence: He succeeded in passing the test. ︱ غلط=او توانست در امتحان قبول شود ︱ چون‌غلط=به ساخت متفاوتی اشاره دارد و از فرم succeed in فاصله گرفته است ︱ درست=او در قبولیِ آزمون موفق شد یا او در (آزمون) موفق شد ︱ چون‌درست=هر دو ترجمه طبیعی و منطقی‌اند و تفاوت آن‌ها در میزان صراحت است
  `,
  pos: ``,
  other_meanings_en: ` `,
  hint_to_select: `
`,
  word_note: `
  فیلد=word_note | charge | وابسته‌ها=meaning_fa: متهم کردن | غلط=(charge) یعنی متهم کردن | چون‌غلط=به معنی اشاره کرده، نه نکتهٔ کاربردی | درست=همیشه با حرف اضافهٔ (ویدث) (with) به کار می‌رود | چون‌درست=قاعدهٔ ثابت و مشخص زبانی را نشان می‌دهد
فیلد=word_note |depend | وابسته‌ها=meaning_fa: وابسته بودن | غلط=یعنی (rely on) | چون‌غلط=به معنی اشاره کرده نه الگو | درست=همیشه با یکی از حروف اضافهٔ (آن) (on) یا (اپان) (upon) می‌آید | چون‌درست=قاعدهٔ ثابت دستوری است

فیلد=word_note |focus | وابسته‌ها=meaning_fa: تمرکز کردن | غلط=(followed by on) — (focus on something) | چون‌غلط=توضیح انگلیسی است و معیارهای فیلد را رعایت نمی‌کند | درست=همواره با حرف اضافهٔ (آن) (on) می‌آید | چون‌درست=توضیح فارسی است و به ساختار اشاره دارد
فیلد=word_note | succeed | وابسته‌ها=meaning_fa: موفق شدن | غلط=(followed by in) — (succeed in doing something) | چون‌غلط=توضیح انگلیسی است و در قالب فارسی بیان نشده | درست=همواره با حرف اضافهٔ (این) (in) می‌آید | چون‌درست=قاعدهٔ ثابت نحوی را بیان می‌کند

فیلد=word_note |believe | وابسته‌ها=meaning_fa: باور داشتن | غلط=یعنی (have faith) | چون‌غلط=به معنی اشاره کرده است | درست=همواره با حرف اضافهٔ (این) (in) می‌آید | چون‌درست=قاعدهٔ ساختاری را مشخص می‌کند

فیلد=word_note | apply | وابسته‌ها=meaning_fa: درخواست دادن | غلط=یعنی (request) | چون‌غلط=به معنی اشاره کرده و از هدف فیلد دور شده است | درست=با حرف اضافهٔ (فار) (for) برای موقعیت و (تو) (to) برای سازمان می‌آید | چون‌درست=قانون دو‌گانهٔ کاربردی در ساختار را نشان می‌دهد
`,
  common_error: `
  
فیلد=common_error | uplifting ︱ وابسته‌ها=meaning_fa: تعالی بخش ︱ غلط=saying “uplifted speech” instead of “uplifting speech.” ︱ چون‌غلط=جملهٔ انگلیسی است و دلیل فارسی ندارد ︱ درست=به جای (uplifted) نگویید، چون (uplifted) یعنی چیزی که از قبل بالا رفته، ولی (uplifting) چیزی است که احساس بالا رفتن می دهد ︱ چون‌درست=تفاوت معنایی و کاربردی را به روشنی به فارسی توضیح می دهد

فیلد=common_error | refuse ︱ وابسته‌ها=meaning_fa: رد کردن ︱ غلط=refuse ≠ deny. ︱ چون‌غلط=فقط مقایسه کرده و دلیل تفاوت را توضیح نداده است ︱ درست=به جای (deny) نگویید، چون (deny) یعنی انکار واقعیت، ولی (refuse) یعنی قبول نکردن پیشنهاد یا درخواست ︱ چون‌درست=توضیح فارسی روشن از تفاوت معنایی

فیلد=common_error |lend ︱ وابسته‌ها=meaning_fa: قرض دادن ︱ غلط=lend and borrow are opposite. ︱ چون‌غلط=جملهٔ انگلیسی و بدون توضیح فارسی است ︱ درست=به جای (borrow) نگویید، چون (lend) یعنی چیزی را به کسی قرض دادن، ولی (borrow) یعنی از کسی گرفتن ︱ چون‌درست=تفاوت کاربردی را به فارسی و به شکل دقیق بیان می کند

فیلد=common_error | remember ︱ وابسته‌ها=meaning_fa: به یاد آوردن ︱ غلط=remind ≠ remember. ︱ چون‌غلط=توضیح فارسی ندارد ︱ درست=به جای (remind) نگویید، چون (remember) یعنی به یاد آوردن، ولی (remind) یعنی یادآوری به دیگری ︱ چون‌درست=تفاوت نقش و کاربرد دو واژه را شفاف می کند

فیلد=common_error | economic ︱ وابسته‌ها=meaning_fa: اقتصادی ︱ غلط=economic and economical are different. ︱ چون‌غلط=دلیل و توضیح فارسی ندارد ︱ درست=به جای (economical) نگویید، چون (economic) به وضعیت اقتصاد مربوط است، ولی (economical) یعنی صرفه جو ︱ چون‌درست=تمایز معنایی را به فارسی و به شکل دقیق ارائه می دهد

`,
  mixed_sentence: `

فیلد=mixed_sentence | disembark ︱ وابسته‌ها=meaning_fa: پیاده شدن ، example_sentence: The passengers were disembarked safely. ︱ غلط=The passengers were safely پیاده شدند ︱ چون‌غلط=بخش فارسی در موقعیت اشتباه قرار گرفته و ترتیب دستوری انگلیسی برهم خورده است ︱ درست=The passengers پیاده شدند safely ︱ چون‌درست=فعل انگلیسی صرف‌شده در جای خود با معادل فارسی جایگزین شده و ساختار کلی جمله حفظ شده است

فیلد=mixed_sentence | postpone ︱ وابسته‌ها=meaning_fa: به تعویق انداختن ، example_sentence: They decided to postpone the meeting until next week. ︱ غلط=They تصمیم گرفتند جلسه را تا هفته آینده به تعویق بیندازند ︱ چون‌غلط=بخش انگلیسی زیادی حذف شده و قانون محدودهٔ جایگزینی رعایت نشده است ︱ درست=They decided to تعویق بیندازند the meeting until next week ︱ چون‌درست=فقط بخش مربوط به فعل جایگزین شده و ساختار انگلیسی کاملاً حفظ شده است

فیلد=mixed_sentence | waive ︱ وابسته‌ها=meaning_fa: صرف‌نظر کردن ، example_sentence: He waived his right to appeal. ︱ غلط=He از حقِ درخواست تجدیدنظر صرف‌نظر کرد ︱ چون‌غلط=جایگزینی فارسی در موقعیت فعل انجام نشده و کل جمله ترجمه شده است ︱ درست=He صرف‌نظر کرد his right to appeal ︱ چون‌درست=فقط فعل waived جایگزین شده و ترتیب اجزای جمله بدون تغییر باقی مانده است

فیلد=mixed_sentence | depend on ︱ وابسته‌ها=meaning_fa: بستگی داشتن به ، example_sentence: It depends on the weather. ︱ غلط=It بستگی دارد the weather ︱ چون‌غلط=حرف اضافهٔ ثابت حذف شده است ︱ درست=It بستگی دارد به the weather ︱ چون‌درست=کل عبارت depend on با معادل فارسی جایگزین شده و حرف اضافه حفظ شده است

فیلد=mixed_sentence | afraid of ︱ وابسته‌ها=meaning_fa: ترسیدن از ، example_sentence: She is afraid of spiders. ︱ غلط=She می‌ترسد spiders ︱ چون‌غلط=حرف اضافهٔ ثابت حذف شده و محدودهٔ جایگزینی ناقص است ︱ درست=She is می‌ترسد از spiders ︱ چون‌درست=کل عبارت afraid of با معادل فارسی جایگزین شده و موقعیت جمله حفظ شده است

فیلد=mixed_sentence | in charge of ︱ وابسته‌ها=meaning_fa: مسئول بودن ، example_sentence: He is in charge of the project. ︱ غلط=He مسئولِ پروژه است ︱ چون‌غلط=ترجمهٔ کامل شده و ساختار دو‌زبانه از بین رفته است ︱ درست=He is مسئولِ the project ︱ چون‌درست=کل عبارت in charge of با معادل فارسی جایگزین شده و ساختار انگلیسی دست‌نخورده مانده است

فیلد=mixed_sentence | include ︱ وابسته‌ها=meaning_fa: شامل بودن ، example_sentence: The price includes breakfast. ︱ غلط=قیمت شامل breakfast است ︱ چون‌غلط=فاعل و مفعول انگلیسی به فارسی تبدیل شده‌اند و قانون محدودهٔ جایگزینی نقض شده است ︱ درست=The price شامل می‌شود breakfast ︱ چون‌درست=فقط فعل انگلیسی شامل با معادل فارسی جایگزین شده و ساختار اصلی جمله حفظ شده است

فیلد=mixed_sentence | believe ︱ وابسته‌ها=meaning_fa: باور داشتن به ، example_sentence: I believe in myself. ︱ غلط=من believe دارم به خودم ︱ چون‌غلط=جایگزینی فارسی در موقعیت نادرست انجام شده است ︱ درست=I باور دارم به myself ︱ چون‌درست=بخش فعل در همان موقعیت انگلیسی جایگزین شده و ساختار کلی جمله دست‌نخورده مانده است
  `,
  meaning_visual: ``,
};
export {
  structures,
  pickSampleObj,
  samples,
  prompts,
  rules,
  getUnfinishedWordsPrompt,
};
