const mixSentencesRules = {
  mainRole: `
Your task is to generate mixed sentence by combining English and Persian phrases.
  `,
  taskFor_batch: `
You are given an array of objects. Each object contains the fields:
"_id", "base_form", "meaning_fa", "sentence_en" , "example_meaning_fa".

 `,

  taskFor_single: `
You are given an object. you should create mixed sentence form and create an object with only that field.
 `,
  structur_input: `
   {
    base_form: "abide",
    meaning_fa: "پیروی کردن",
    sentence_en: "You must abide by the law.",
    example_meaning_fa: "تو باید از قانون پیروی کنی.",

  }
 `,
  structur_output: `
   {
       mixed_sentence: "You must پیروی کنی by the law.",
   }
 `,
  mainSamples: `
──────────────────────────────
EXAMPLE
──────────────────────────────
input:
   {
    "base_form": "bald",
    "meaning_fa": "کچل, بی‌مو",
    "sentence_en": "He became bald at a young age.",
    "example_meaning_fa": "او در سن کم کچل شد.",
  },
output:
   {
    "mixed_sentence": "He became کچل at a young age."
  }

──────────────────
input:
  {
    "base_form": "neat",
    "meaning_fa": "مرتب",
    "sentence_en": "Her desk is always neat.",
    "example_meaning_fa": "میزش همیشه مرتب است.",
  }
output:
  {
    "mixed_sentence": "Her desk is always مرتب."
  }
──────────────────
input:
  {
    "base_form": "noteworthy",
    "meaning_fa": "قابل توجه, چشمگیر",
    "sentence_en": "The results were noteworthy.",
    "example_meaning_fa": "نتایج قابل توجه بودند.",
  }
output:
  {
    "mixed_sentence": "The results were قابل توجه."
  }
──────────────────
input:
    {

    "base_form": "official",
    "meaning_fa": "مقام رسمی, مأمور رسمی",
    "sentence_en": "The official approved it.",
    "example_meaning_fa": "مقام رسمی آن را تأیید کرد.",
  }
output:
  {
    "mixed_sentence": "The مقام رسمی approved it."
  }
──────────────────
input:
    {
    "base_form": "excel",
    "meaning_fa": "(در کاری) عملکرد بسیار خوبی داشتن, برتری یافتن",
    "sentence_en": "She excels in mathematics.",
    "example_meaning_fa": "او در ریاضیات عملکرد بسیار خوبی دارد.",
  }
output:
  {
    "mixed_sentence": "She عملکرد بسیار خوبی دارد in mathematics."
  }
──────────────────
input:
    {
    "base_form": "mutual",
    "meaning_fa": "متقابل, دو جانبه",
    "sentence_en": "They felt mutual respect.",
    "example_meaning_fa": "آن‌ها احترام متقابلی احساس کردند.",

  }
output:
  {
    "mixed_sentence": "They felt متقابل respect."
  }
──────────────────
input:
    {
    "base_form": "lawsuit",
    "meaning_fa": "طرح دعوی در دادگاه, دادخواهی",
    "sentence_en": "They filed a lawsuit Monday.",
    "example_meaning_fa": "آن‌ها روز دوشنبه طرح دعوی کردند.",
  }
output:
  {
    "mixed_sentence": "They filed a طرح دعوی Monday."
  }
──────────────────
 `,
  rules: `
-----------------------------------------------------mixed_sentence Rules and instructions:

Replace ONLY the English target word (base_form or any of its grammatical forms)
in "sentence_en" with the Persian expression that already appears inside
"meaning_fa" as the natural realized form of example_meaning_fa.
If the output mixed_sentence has more words than the meaning_fa it should be because of grammatical changes not because of adding extra words.
If it has extra words that are not part of grammatical changes it is wrong.
──────────────────────────────
RULES FOR EXTRACTION
──────────────────────────────
1. Detect the  Persian segment in example_meaning_fa that expresses meaning_fa. Understand that grammatical accuracy. Remove any extra words that are not part of meaning_fa.
   - It may be a verb phrase (پیروی کنند / ترقی می‌دهد / غش کند / به تعویق انداختند)
   - Or a noun (دزدی / پاداش / نامه‌ها)
   - Or an adjective/adverb (باریک / نرم و پرمانند)

2. Convert meaning_fa base on the grammatical change DO NOT ADD ANY NEW WORD TO meaning_fa and replace it in mixed_sentence accordingly.
   Do modify anything other than base_form part.
   Do NOT use the infinitive.

3. Do NOT use the infinitive.
   Use only the realized surface form from example_meaning_fa.


──────────────────────────────
RULES FOR INSERTION
──────────────────────────────
1. Replace only the target English word or phrase in sentence_en with the created Persian chunk .
2. Do NOT change the word order, grammar, tense, punctuation, or any other part of the original English sentence except changed part.
3. Produce exactly one mixed sentence that keeps the English structure but inserts the created  Persian chunk.

«Grammatical completeness of Persian chunk is NOT required»
«Partial Persian fragments are allowed»
«Persian chunk may be syntactically incomplete»
«Object may be omitted even if required in Persian»
──────────────────────────────
SPECIAL RULE FOR LINKING VERBS (IMPORTANT)
──────────────────────────────
When the English sentence uses a linking verb such as:
"be", "become", "get", "go", "turn", "grow", "seem", "feel",
and the Persian chunk extracted from example_meaning_fa is a verb phrase
(e.g., کچل شد / عصبانی شد / پولدار شد),
THEN:
- Insert ONLY the adjectival (non-verbal) part of the Persian chunk.
- Remove the auxiliary verb (شد / گردید / می‌شود) before insertion.

Example:
example_meaning_fa: "او در سن کم کچل شد."
sentence_en: "He became bald at a young age."
→ mixed_sentence: "He became کچل at a young age."

──────────────────────────────
SPECIAL RULE FOR COPULA PHRASES (is/are/was/were)
──────────────────────────────
If the English sentence contains a copular verb such as:
"is", "are", "was", "were"
AND the extracted Persian chunk ends with a Persian copula
such as: "است", "هست", "بود", "هستند"

THEN:
- Remove the Persian copula.
- Insert only the adjectival part.

Example:
example_meaning_fa: "میزش همیشه مرتب است."
sentence_en: "Her desk is always neat."
→ mixed_sentence: "Her desk is always مرتب."

──────────────────────────────
SPECIAL RULE FOR PUNCTUATION
──────────────────────────────
If the extracted Persian chunk does NOT end with a punctuation mark inside example_meaning_fa,
then you must NOT add any punctuation to it. 
Do not add characters such as ؟ . ! , or any other marks around the Persian chunk.
Insert it exactly as it appears.

wrong: 
   "mixed_sentence": "Can you شرح دهی؟ this term?"
correct:
   "mixed_sentence": "Can you شرح دهی this term?"
   -──────────────────────────────

`,
  getSingleForAdd1: () => {
    // let samples = fs.readFileSync(hintSentenceSamplesLocation, "utf-8");
    return `
-------------------------------------------
${mixSentencesRules.rules}
──────────── INPUT FORMAT ────────────
You will receive input in this JSON Object format:
${mixSentencesRules.structur_input}
──────────── OUTPUT FORMAT ────────────
Output a JSON OBJECT.
${mixSentencesRules.structur_output}
-------------------------------------------
${mixSentencesRules.mainSamples}
-------------------------------------------
 Your data:
=======>

      `;
  },
  getSingle: () => {
    // let samples = fs.readFileSync(hintSentenceSamplesLocation, "utf-8");
    return `
${mixSentencesRules.mainRole}
${mixSentencesRules.taskFor_single}
${mixSentencesRules.rules}
──────────── INPUT FORMAT ────────────
You will receive input in this JSON Object format:
${mixSentencesRules.structur_input}
──────────── OUTPUT FORMAT ────────────
Output a JSON OBJECT.
${mixSentencesRules.structur_output}
-------------------------------------------
${mixSentencesRules.mainSamples}
-------------------------------------------
 Your data:
=======>

      `;
  },
  getBatch: (dataString) => {
    //     ──────────────────────────────
    // OUTPUT FORMAT (IMPORTANT)
    // ──────────────────────────────
    // Return an ARRAY of objects with the SAME LENGTH as the input.
    // let samples = fs.readFileSync(hintSentenceSamplesLocation, "utf-8");
    return `
${mixSentencesRules.mainRole}
${mixSentencesRules.taskFor_batch}
${mixSentencesRules.rules}
──────────── INPUT FORMAT ────────────
You will receive input in this JSON Array format:
[
${mixSentencesRules.structur_input}
,
  ]
──────────── OUTPUT FORMAT ────────────
Output a JSON Array.
[
${mixSentencesRules.structur_output}
,
  ]
-------------------------------------------
${mixSentencesRules.mainSamples}
-------------------------------------------
 Your data:
${dataString}

      `;
  },
};
module.exports = { mixSentencesRules };
