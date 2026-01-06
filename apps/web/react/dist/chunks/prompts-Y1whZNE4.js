const e={baseForm:{base_form:"abide",meaning_fa:"پیروی کردن",sentence_en:"You must abide by the law."},baseStructure:{_id:"6908bad8da2351efa293640e",base_form:"abide",phonetic_us:"əˈbaɪd",meaning_fa:"پیروی کردن",keyWords:{symbol:"اِبْلیسْ",meaning:"نماد شر و وسوسه (devil)"},sentence_en:"You must abide by the law.",__v:0}};e.baseForms=[e.baseForm];e.inCompleatWords=[e.baseStructure];e.unFinishedStructures=[e.unFinishedStructure];const n={GenerateWordBase:`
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
${JSON.stringify(e.baseForm,null,2)}

------------------------------------------------------------------------------------------------------------------------
Use the following vocabulary list:
`,GetUnfinishedWords:`
You are given an array in the following format:
${JSON.stringify(e.inCompleatWords,null,2)}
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
`,FindPreviousMeaningsId:`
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
`},t={mainRules:` 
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
  `,phonetic_us:`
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
`,keyWords:"",meaning_fa:`
- Provide the natural Persian meanings of the English word (base_form).
- The meanings must match the sense used in the example sentence (example_sentence).
- Meanings must sound natural and familiar to native Persian speakers, not literal word-for-word translations.
- If the word has multiple meanings, include only those that fit the example sentence in more than 90% of possible uses.
- If two meanings fit this rule, list both, separated by a single comma.
- Never include more than two meanings (only one comma allowed).
- If no example sentence is provided, use the most common and natural meaning(s) that can replace the word correctly in 90% of real contexts.
`,example_meaning_fa:`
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

`,other_meanings_en:`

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


`,word_note:`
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
`,common_error:`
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
`,mixed_sentence:`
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
`,mixed_sentence_fa:`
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
`,hint_sentence:`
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

`,anki_link_id:`
A connection code between Anki cards and the database (dependency code).
It should be a random number based on the current time, ensuring it is always unique.
Format: unix_timestamp + three random digits (e.g., 1735108200_527).
`};export{n as p,t as r};
