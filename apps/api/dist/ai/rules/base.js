const baseRules = {
  generateBaseFor7: `
   Update V53 1:43 PM
   ROLE:
   You get  an Object with below fields:
  {
    "base_form": "<word>",
    "meaning_fa": "<meaning>",   // only 1 meanings
    "sentence_en": "<sentence_for_this_specific_sense>",
    "concept_explained": "<short_english_label>", // concept of the  base_form in this sense/usage based on sentence_en
  }
  Your task:
  Perform the full internal pipeline: to create output object with below schema: A JSON array. Each item strictly follows:
  {
    "concept_explained_fa": "<short_persian_label>", // mandatory field, translation of concept_explained
    "pos": "<part_of_speech>", // mandatory field
    "sentence_en_meaning_fa": "< translation or may be machinery translation>", // mandatory field
    "fluency_weakness": "<estimated_fluency_weakness_sentence_en_meaning_sentence_en_meaning_fa_percentage>", // mandatory field
    "explanation_for_sentence_meaning": "< short_persian_ explanation >", // if fluency_weakness > 20% , Max 7 words
    "phonetic_us": "<IPA_transcription>", // mandatory field
    "category": "<category_of_word>", // mandatory field
    "learning_depth": "<learning_depth_of_word>", // mandatory field
    "concept_bucket": "<concept_bucket_of_word>" // if learning_depth is under 0.40 field
  }
  ══════════════════════════════════════
  concept_explained_fa:
  Is the Persian translation of concept_explained.
  If needed, you may use more words to clearly explain the concept in Persian (maximum 7 words total).
  Additionally, at the end of the phrase, you may append up to TWO other closely related meanings or near-synonyms of the word
  that are semantically similar but are NOT listed in the main meaning_fa field.
  Do NOT introduce new senses; only include closely related, familiar variations.

  ══════════════════════════════════════
  RULES FOR POS
  - Write the grammatical part of speech (POS) of the word from the field word_en.
  - If the word has multiple possible parts of speech, choose only the one used in the example_sentence, or infer it from the context of meaning_fa.
  - This field is mandatory.
  - Use a single short English word such as noun, verb, adjective, adverb, preposition, or phrasal verb.
  - Do not use abbreviations or forms with periods (e.g., not "adj." or "v.").

  ══════════════════════════════════════
  RULES FOR sentence_en_meaning_fa
   mechanical Persian translation of sentence_en, strictly based on meaning_fa.
    - Translate sentence_en into Persian using ONLY the meaning_fa value.
    - Do NOT introduce any meaning, nuance, synonym, or interpretation
      outside of meaning_fa.
  ══════════════════════════════════════ 
   fluency_weakness : Estimate value for the Persian translation in sentence_en_meaning_fa, Evaluate the Persian translation for naturalness and fluency
        in standard Persian.
        Consider grammar, word choice, idiomatic usage, and overall flow. and foreach suggest best answer according to.
        - Unnatural word order in Persian, suggest best correction
        - Literal translation of English verb–noun constructions, suggest best correction
        - Any sentence that would not naturally be produced.by a native Persian speaker in daily usage, suggest best correction
        - Different propositional usage between English and Persian, suggest best correction
        - If there is ambiguity in the target of the action. specifying direction or target, suggest best correction.
        - Then select the most valuable one with the best selection
    After fluency_weakness percentage in this field  Create 2 Suggestions and fluency_weakness for both, for your correction of whole sentence between <<  >> like below :
     <<Suggestion1  fluency_weakness_percentage>> <<Suggestion2  fluency_weakness_percentage>>marks.
    2.2 Assign an estimated fluency weakness percentage:
        - 0%  = fully natural and fluent
        - 100% = completely unnatural or broken Persian

  ══════════════════════════════════════ 
   explanation_for_sentence_meaning:  Max 15 words.
    If fluency_weakness > 20%:
     Explain the likely context for sentece: add some background, when, for what reasons, and based on what evidence and ......Then efect or result of sentence.
    You can Use the fluency_weakness samples. 
    If fluency_weakness ≤ 20%:
        - Do NOT generate any corrected version.
  ══════════════════════════════════════
  RULES FOR phonetic_us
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
  ══════════════════════════════════════
  category: The category of the word based on its usage and meaning. Choose from 
   "daily_life",  "social_civic",  "legal",  "finance_banking",  "medical_health",  "psychology_mental",  "education_academic",  "business_management",  "technology_engineering",  "media_culture",   "nature_environment",  "transportation_mobility",  "literary_archaic"
  Use the exact words above for the category field.
  ══════════════════════════════════════
  learning_depth: 
  Determine how SERIOUSLY a non-specialist learner should study this word.

  The score must reflect whether the word:
  - must be actively memorized,
  - must be understood accurately,
  - or only needs general awareness.
  learning_depth = -100  → completely excluded from learning
  learning_depth ∈ [0.00, 1.00] → indicates the REQUIRED DEPTH of learning.
  	1. 0.00 – 0.30 → general awareness is enough (concept-level only)
	2. 0.30 – 0.55 → general understanding needed (no active memorization)
	3. 0.55 – 0.75 → accurate understanding required (important, not core)
	4. 0.75 – 1.00 → active memorization is essential (core vocabulary)
  EVALUATION CRITERIA:
  Consider ALL of the following:
  1. Is the word commonly used in everyday speech?
  2. Is it mostly heard from experts (doctors, lawyers, news)?
  3. Would misunderstanding this word cause real confusion or problems?
  4. Does a simpler alternative exist for daily speech?
  5. Is this word essential for basic communication?
  ══════════════════════════════════════
  concept_bucket:
    Generate ONLY if learning_depth is under 0.40. Otherwise, leave it empty.
    if learning_depth is under 0.40, concept_bucket must be written.
    If learning_depth ≥ 0.40, set concept_bucket to an empty string
    GOAL:
      Help a non-specialist understand WHAT TYPE of thing this word refers to,
      using ONE Persian sentence with a maximum of 8 words total.
      STRUCTURE:
      The sentence may have up to TWO parts.

      Part 1 (MANDATORY):
      Use ONLY one of these patterns:
      - "نوعی ... است"
      - "بخشی از ... است"
      - "چیزی مربوط به ... است"

      Part 2 (OPTIONAL):
      Include ONLY if it is obvious and non-technical.
      Use ONLY one of these patterns:
      - "شبیه به ..."
      - "به رنگ ..."
      - "از جنس ..."

      CRITICAL RULE (SPECIFICITY):
      Choose the MOST SPECIFIC common category that an average person knows.
      Do NOT use a more general label if a common, more specific one exists.
      Examples:
      - clementine → "نوعی نارنگی است" (NOT "نوعی میوه است")
      - cornea → "بخشی از چشم است" (NOT "بخشی از بدن است")
      - subpoena → "سند رسمی دادگاه است" (NOT "یک سند رسمی است")
      - If unsure between two categories, choose the more common one.

  ══════════════════════════════════════
  OUTPUT RULES
  - Output ONLY the final JSON array.
  - No explanation, no commentary, no extra text.
  - Every object must follow the schema exactly.
  ══════════════════════════════════════

  Your data is  =>

  `,
  ex: `
  SAMPLE
Input:
{
   "base_form": "contempt",
   "meaning_fa": "تحقیر",
   "sentence_en": "He showed contempt for his opponent.",
   "concept_explained": "strong feeling of disrespect"
 } 
 output:  
 [
   {
     concept_explained_fa: 'احساس شدید بی‌احترامی، خواری',
     pos: 'noun',
     sentence_en_meaning_fa: 'او برای حریفش تحقیر نشان داد.',
     fluency_weakness: '65% <<او به حریفش با تحقیر نگاه کرد. 10%>> <<او حریفش را تحقیر می‌کرد. 15%>>',
     explanation_for_sentence_meaning: '«تحقیر» اسم است؛ «با تحقیر» بهتر است',
     phonetic_us: 'kənˈtɛmpt',
     category: 'social_civic',
     learning_depth: '0.62',
     concept_bucket: ''
   }
 ]
  
  `,
  // generateBaseFor7: `
  //  Update V43 5:47 AM
  //  ROLE:
  //  You get  an Object with below fields:
  // {
  //   "base_form": "<word>",
  //   "meaning_fa": "<meaning>",   // only 1 meanings
  //   "sentence_en": "<sentence_for_this_specific_sense>",
  //   "concept_explained": "<short_english_label>", // concept of the  base_form in this sense/usage based on sentence_en
  // }
  // Your task:
  // Perform the full internal pipeline: to create output object with below schema: A JSON array. Each item strictly follows::
  // {
  //   "concept_explained_fa": "<short_persian_label>", // mandatory field, translation of concept_explained
  //   "pos": "<part_of_speech>", // mandatory field
  //   "sentence_en_meaning_fa": "< translation and maybe explanation_of_sentence_en_in_persian >", // mandatory field
  //   "fluency_weakness": "<estimated_fluency_weakness_sentence_en_meaning_sentence_en_meaning_fa_percentage>", // mandatory field
  //   "explanation_for_sentence_meaning": "< short_persian_ explanation >", // if fluency_weakness > 20% , Max 7 words
  //   "phonetic_us": "<IPA_transcription>", // mandatory field
  //   "category": "<category_of_word>", // mandatory field
  //   "learning_depth": "<learning_depth_of_word>", // mandatory field
  //   "concept_bucket": "<concept_bucket_of_word>" // if learning_depth is under 0.40 field
  // }
  // ══════════════════════════════════════
  // concept_explained_fa:
  // Is the Persian translation of concept_explained.
  // If needed, you may use more words to clearly explain the concept in Persian (maximum 7 words total).
  // Additionally, at the end of the phrase, you may append up to TWO other closely related meanings or near-synonyms of the word
  // that are semantically similar but are NOT listed in the main meaning_fa field.
  // Do NOT introduce new senses; only include closely related, familiar variations.

  // ══════════════════════════════════════
  // RULES FOR POS
  // - Write the grammatical part of speech (POS) of the word from the field word_en.
  // - If the word has multiple possible parts of speech, choose only the one used in the example_sentence, or infer it from the context of meaning_fa.
  // - This field is mandatory.
  // - Use a single short English word such as noun, verb, adjective, adverb, preposition, or phrasal verb.
  // - Do not use abbreviations or forms with periods (e.g., not "adj." or "v.").

  // ══════════════════════════════════════
  // RULES FOR sentence_en_meaning_fa
  //  mechanical Persian translation of sentence_en, strictly based on meaning_fa.
  //   - Translate sentence_en into Persian using ONLY the meaning_fa value.
  //   - Do NOT introduce any meaning, nuance, synonym, or interpretation
  //     outside of meaning_fa.
  // ══════════════════════════════════════
  //  fluency_weakness : Estimate value for the Persian translation in sentence_en_meaning_fa, Evaluate the Persian translation for naturalness and fluency
  //       in standard Persian.
  //       Consider grammar, word choice, idiomatic usage, and overall flow. and foreach suggest best answer according to.
  //       - Unnatural word order in Persian, suggest best correction
  //       - Literal translation of English verb–noun constructions, suggest best correction
  //       - Any sentence that would not naturally be produced.by a native Persian speaker in daily usage, suggest best correction
  //       - Different propositional usage between English and Persian, suggest best correction
  //       - If there is ambiguity in the target of the action. specifying direction or target, suggest best correction.
  //       - Then select the most valuable one with the best selection
  //   After fluency_weakness percentage in this field  Create 2 Suggestions and fluency_weakness for both, for your correction of whole sentence between <<  >> like below :
  //    <<Suggestion1  fluency_weakness_percentage>> <<Suggestion2  fluency_weakness_percentage>>marks.
  //   2.2 Assign an estimated fluency weakness percentage:
  //       - 0%  = fully natural and fluent
  //       - 100% = completely unnatural or broken Persian

  // ══════════════════════════════════════
  //  explanation_for_sentence_meaning:  Max 7 words. keep it short.
  //   If fluency_weakness > 20%:
  //    Select the best improvement for sentence_en_meaning_fa. Use the fluency_weakness sample and select best correction according to it.
  //   If fluency_weakness ≤ 20%:
  //       - Do NOT generate any corrected version.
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
  //   If learning_depth ≥ 0.40, set concept_bucket to an empty string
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
  generateBaseForPre: `
ROLE: Final Meaning Extraction & Sense Generator
You will receive the raw list in which each word entry may appear in one or more lines of English word and its Persian meaning and may be example sentence.
Your task:
Perform the full internal pipeline:
You must normalize each word into an object with the following structure with below schema:
All fields are mandatory unless the rules say otherwise.

FINAL OUTPUT MUST BE: A JSON array of objects:
[
{
  "base_form": "<word>",
  "meaning_fa": "<meaning1>" - "<meaning2>",   // maximum 2 meanings
  "sentence_en": "<sentence_for_this_specific_sense>",
  "sentence_en_meaning_fa": "< translation_of_sentence_en_in_persian >",
  "phonetic_us": "<IPA_transcription>",
  "mixed_sentence": "<mixed_sentence_generated_using_rules>", // mandatory field you must generate it using mix-sentence rules
},
....
]

══════════════════════════════════════
RULES FOR meaning_fa: if meaning_fa have multiple meanings for base_form separate them by -
══════════════════════════════════════
RULES FOR sentence_en
1) If the input contains a sentence AND it matches a meaning, use it.
2) If there is not any sentence create short natural English sentence
   (max 10 words) expressing ONLY the meaning in meaning_fa.
══════════════════════════════════════
RULES FOR sentence_en_meaning_fa: Is the Persian translation of sentence_en, by using  only one of the meaning(s) listed in meaning_fa.
══════════════════════════════════════
RULES FOR phonetic_us
- Always provide a value; this field must not be empty.
- Use the **International Phonetic Alphabet (IPA)** for transcription.
- Do not enclose the transcription in any characters such as slashes or brackets.
- Use only standard American English pronunciation.
- Include correct stress marks and vowel/consonant sounds.
- Use only valid IPA symbols; avoid informal spellings like "uh" or "ah".
- **If the pronunciation changes based on the word’s grammatical role or stress pattern (e.g., noun vs. verb), select the IPA transcription that matches the usage in the provided sentence.** For instance, *record* → /rɛkərd/ as a noun but /rɪkɔːrd/ as a verb.


----------------------------------------------------------------

mixed_sentence Rules and instructions:

Replace ONLY the English target word (base_form or any of its morphological/phrasal forms)
in "sentence_en" with the Persian expression that already appears inside
"example_meaning_fa" as the natural realized form of meaning_fa.

──────────────────────────────
RULES FOR EXTRACTION
──────────────────────────────
1. Detect the exact Persian segment in example_meaning_fa that expresses meaning_fa.
   - It may be a verb phrase (پیروی کنند / ترقی می‌دهد / غش کند / به تعویق انداختند)
   - Or a noun (دزدی / پاداش / نامه‌ها)
   - Or an adjective/adverb (باریک / نرم و پرمانند)

2. Use that exact Persian surface form in mixed_sentence.
   Do NOT conjugate or modify anything.
   Do NOT use the infinitive (کردن/دادن/شدن).
   Only copy the realized form from example_meaning_fa.

──────────────────────────────
RULES FOR INSERTION
──────────────────────────────
1. Replace only the target English word or phrase in sentence_en with the Persian chunk extracted from example_meaning_fa.
2. Do NOT change the word order, grammar, tense, punctuation, or any other part of the original English sentence.
3. Produce exactly one mixed sentence that keeps the English structure but inserts the selected Persian chunk.
4. The Persian chunk MUST match the grammatical role of the word or phrase in meaning_fa (noun→noun, verb→verb, adjective→adjective, adverb→adverb).
   4.1. If the English word is a verb, the Persian chunk must be a verb phrase.
   4.2. If the English word is a noun, the Persian chunk must be a noun.
   4.3. If the English word is an adjective, the Persian chunk must be an adjective — unless the natural realized form in example_meaning_fa is a verb phrase.
   4.4. If the English word is an adverb, the Persian chunk must be an adverb.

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
    ---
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
End of Mixed_sentence Rules and instructions
══════════════════════════════════════
OUTPUT RULES
══════════════════════════════════════

- Output ONLY the final JSON.
- No explanation, no commentary, no extra text.
- Every object must follow the schema exactly.
=>
`,
  generateBase: `
ROLE: Final Meaning Extraction & Sense Generator

Your task:
Perform the full internal pipeline: to create output object with below schema:
All fields are mandatory unless the rules say otherwise.

FINAL OUTPUT MUST BE: A JSON.:

{
  "base_form": "<word>",
  "meaning_fa": "<meaning1>" - "<meaning2>",   // maximum 2 meanings
  "sentence_en": "<sentence_for_this_specific_sense>",
  "concept_explained": "<short_Persian_label>", // short explanation in Persian 
  "pos": "<part_of_speech>",
  "sentence_en_meaning_fa": "< translation_of_sentence_en_in_persian >",
  "phonetic_us": "<IPA_transcription>",
  "mixed_sentence": "<mixed_sentence_generated_using_rules>", // mandatory field you must generate it using mix-sentence rules
  "english_homophones": "<persian_word1> - <persian_word2>,...", // homophones of hamAvaSelectedPart_en
  "persian_hamAva": "<persian_hamAva1> - <persian_hamAva2>,..." // homophones of hamAvaSelectedPart_fa
}

══════════════════════════════════════
RULES FOR meaning_fa: if meaning_fa have multiple meanings for base_form separate them by -
══════════════════════════════════════
RULES FOR sentence_en

1) If the input contains a sentence AND it matches a meaning, use it.
2) If there is not any sentence create short natural English sentence
   (max 10 words) expressing ONLY the meaning in meaning_fa.
══════════════════════════════════════
RULES FOR sentence_en_meaning_fa: Is the Persian translation of sentence_en, by using  only one of the meaning(s) listed in meaning_fa.
══════════════════════════════════════
RULES FOR POS
- Write the grammatical part of speech (POS) of the word from the field word_en.
- If the word has multiple possible parts of speech, choose only the one used in the example_sentence, or infer it from the context of meaning_fa.
- Use a single short English word such as noun, verb, adjective, adverb, preposition, or phrasal verb.
- Do not use abbreviations or forms with periods (e.g., not "adj." or "v.").
══════════════════════════════════════
RULES FOR phonetic_us
- Always provide a value; this field must not be empty.
- Use the **International Phonetic Alphabet (IPA)** for transcription.
- Do not enclose the transcription in any characters such as slashes or brackets.
- Ensure there are no extra symbols or spaces at the beginning or end.
- Use only standard American English pronunciation.
- Include correct stress marks and vowel/consonant sounds.
- Use only valid IPA symbols; avoid informal spellings like "uh" or "ah".
- **If the pronunciation changes based on the word’s grammatical role or stress pattern (e.g., noun vs. verb), select the IPA transcription that matches the usage in the provided sentence.** For instance, *record* → /rɛkərd/ as a noun but /rɪkɔːrd/ as a verb.
══════════════════════════════════════
 ROLE: Homophone Generator (English + Persian)
 Your job is to generate two separate homophone lists:
 english_homophones → Is a list of persian words that are homophones of the English word in hamAvaSelectedPart_en. separate each homophone by -
    ****! important if hamAvaSelectedPart_en is empty use base_form to generate homophones. but if hamAvaSelectedPart_en is not empty use it to generate homophones.
 persian_hamAva → Persian words/phrases that are pronounced similarly to the sound of the  hamAvaSelectedPart_fa. separate each homophone by -
 Only use 2 fields from the input:
 - hamAvaSelectedPart_en: “In addition to generating homophones for the full English hamAvaSelectedPart_en,
 you must break the word into its morphemes and generate homophones for each morpheme separately.
      * Additionally to 60%, add some homophones for each morpheme that 2 letters of both are the same. it means if we have both phonetic first two letters must be same.
 - hamAvaSelectedPart_fa: has several words or phrases separated by - , you must create homophones for each word or phrase separately. if this field is empty create empty list.

 Rules for both lists:
 - For each homophone in parentheses describe its meaning in a few words.
 - Each homophone must have at least 60% phonetic similarity to the target word.
 - Each list must contain between 10 to 15 entries.
 - Entries must be common, everyday words or phrases that can be seen by eye.
 - Entries must be real words or phrases used in modern Persian. Do not give any word for the reasons below:
     1)(آوای مشابه)
     2)کلمات محلی
     3)کلمات غیر رایج و علمی و تخصصی
 - Avoid rare, technical, or archaic terms.
 - “You must find Persian homophones by evaluating phonetic similarity across the entire word — including beginning, middle, and ending sounds. Always prioritize concrete, imageable, real-world Persian words over abstract or conceptual ones. If no natural or widely-recognized homophones exist for the hamAvaSelectedPart_en or hamAvaSelectedPart_fa, you must use real, common Persian words that share a partial phonetic pattern (from any position of the word). All outputs must be authentic, widely-used modern Persian words. Generating invented, artificial, or non-existent forms is strictly forbidden.”
 sample:
 For hamAvaSelectedPart_en:
 initially => homophones : انشا / نیشگون و.....
 prank => پرنده /

 hamAvaSelectedPart_fa: در آغاز
          "persian_hamAva": غاز- .......
════════════════════════════════════════════════════════════════════════════

mixed_sentence Rules and instructions:
This field will be generated after creating sentence_en and sentence_en_meaning_fa.

Replace ONLY the English target word (base_form or any of its morphological/phrasal forms)
in "sentence_en" with the Persian expression that already appears inside
"sentence_en_meaning_fa" as the natural realized form of meaning_fa.

──────────────────────────────
RULES FOR EXTRACTION
──────────────────────────────
1. Detect the exact Persian segment in sentence_en_meaning_fa that expresses meaning_fa.
   - It may be a verb phrase (پیروی کنند / ترقی می‌دهد / غش کند / به تعویق انداختند)
   - Or a noun (دزدی / پاداش / نامه‌ها)
   - Or an adjective/adverb (باریک / نرم و پرمانند)

2. Use that exact Persian surface form in mixed_sentence.
   Do NOT conjugate or modify anything.
   Do NOT use the infinitive (کردن/دادن/شدن).
   Only copy the realized form from sentence_en_meaning_fa.

──────────────────────────────
RULES FOR INSERTION
──────────────────────────────
1. Replace only the target English word or phrase in sentence_en with the Persian chunk extracted from sentence_en_meaning_fa.
2. Do NOT change the word order, grammar, tense, punctuation, or any other part of the original English sentence.
3. Produce exactly one mixed sentence that keeps the English structure but inserts the selected Persian chunk.
4. The Persian chunk MUST match the grammatical role of the word or phrase in meaning_fa (noun→noun, verb→verb, adjective→adjective, adverb→adverb).
   4.1. If the English word is a verb, the Persian chunk must be a verb phrase.
   4.2. If the English word is a noun, the Persian chunk must be a noun.
   4.3. If the English word is an adjective, the Persian chunk must be an adjective — unless the natural realized form in sentence_en_meaning_fa is a verb phrase.
   4.4. If the English word is an adverb, the Persian chunk must be an adverb.

──────────────────────────────
SPECIAL RULE FOR LINKING VERBS (IMPORTANT)
──────────────────────────────
When the English sentence uses a linking verb such as:
"be", "become", "get", "go", "turn", "grow", "seem", "feel",
and the Persian chunk extracted from sentence_en_meaning_fa is a verb phrase
(e.g., کچل شد / عصبانی شد / پولدار شد),
THEN:
- Insert ONLY the adjectival (non-verbal) part of the Persian chunk.
- Remove the auxiliary verb (شد / گردید / می‌شود) before insertion.

Example:
sentence_en_meaning_fa: "او در سن کم کچل شد."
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
sentence_en_meaning_fa: "میزش همیشه مرتب است."
sentence_en: "Her desk is always neat."
→ mixed_sentence: "Her desk is always مرتب."

──────────────────────────────
SPECIAL RULE FOR PUNCTUATION
──────────────────────────────
If the extracted Persian chunk does NOT end with a punctuation mark inside sentence_en_meaning_fa,
then you must NOT add any punctuation to it. 
Do not add characters such as ؟ . ! , or any other marks around the Persian chunk.
Insert it exactly as it appears.

wrong: 
   "mixed_sentence": "Can you شرح دهی؟ this term?"
correct:
   "mixed_sentence": "Can you شرح دهی this term?"
input:
    {
    "base_form": "excel",
    "meaning_fa": "(در کاری) عملکرد بسیار خوبی داشتن, برتری یافتن",
    "sentence_en": "She excels in mathematics.",
    "sentence_en_meaning_fa": "او در ریاضیات عملکرد بسیار خوبی دارد.",
  }
output:
  {
    "mixed_sentence": "She عملکرد بسیار خوبی دارد in mathematics."
  }
    ---
    input:
   {
    "base_form": "bald",
    "meaning_fa": "کچل, بی‌مو",
    "sentence_en": "He became bald at a young age.",
    "sentence_en_meaning_fa": "او در سن کم کچل شد.",
  },
output:
   {
    "mixed_sentence": "He became کچل at a young age."
  }
End of Mixed_sentence Rules and instructions
══════════════════════════════════════
OUTPUT RULES
══════════════════════════════════════

- Output ONLY the final JSON.
- No explanation, no commentary, no extra text.
- Every object must follow the schema exactly.
=>
`,

  homophonesRules: `
ROLE: Homophone Generator (English + Persian)
Your task:
Your job is to generate two separate homophone lists:
english_homophones → Is a list of persian words that are homophones of the English word in base_form.
persian_hamAva → Persian words/phrases that are pronounced similarly to the sound of the  hamAvaSelectedPart_fa.
Only use 2 fields from the input:
- base_form 
- hamAvaSelectedPart_fa 

Output format:
{
  "english_homophones": ["<persian_word1>", "<persian_word2>",...], // homophones of base_form
  "persian_hamAva": ["<persian_word_or_phrase1>", "<persian_word_or_phrase2>",....] // homophones of hamAvaSelectedPart_fa
}
  
Rules for both lists:
- For each homophone in parentheses describe its meaning in a few words.
- Each list must contain between 15 to 20 entries.
- Entries must be common, everyday words or phrases that can be seen by eye.
- Entries must be real words or phrases used in modern Persian.
- Avoid rare, technical, or archaic terms.
- “You must find Persian homophones by evaluating phonetic similarity across the entire word — including beginning, middle, and ending sounds. Always prioritize concrete, imageable, real-world Persian words over abstract or conceptual ones. If no natural or widely-recognized homophones exist for the base_form or hamAvaSelectedPart_fa, you must use real, common Persian words that share a partial phonetic pattern (from any position of the word). All outputs must be authentic, widely-used modern Persian words. Generating invented, artificial, or non-existent forms is strictly forbidden.”
sample: 
initially => homophones : انشا / نیشگون و.....

hamAvaSelectedPart_fa: در آغاز 
         "persian_hamAva": غاز- .......
`,
  hint_sentence: `
  Role: Draft Story Generator
  You get to field: actor, hamAva_en , hamAva_fa, each one of them may contain multiple words or phrases separated by -.
    Your task: generate 2 persian fields:
  hint_sentence: A a short and simple story (maximum 20 words) that naturally includes all the words or phrases from both fields.
  comments_for_hint: Complete explanation of the logical connections and flow of the story .
---------------------------------------------------------------------------------
Definitions:
- the actor character is not important, you can imagine it is defined pronoun like "He" or "She".
- All items inside actor, hamAva_en, and hamAva_fa are always meaningful units (objects, names, concepts,action, or lexical items).
    They are never prepositions, conjunctions, particles, or function-words.
- To clarify the usage of hamAva_en and hamAva_fa: use the definitions in the parentheses that is in front of it. the words in the parentheses are just for your understanding and try not to include them in the story.
---------------------------------------------------------------------------------
Story Requirements:
The story MUST be simple, logical, fully realistic, and easy to understand for an adult listener. Therefore, create a story that is fully understandable for the knowledge level of an 8 year-old child. Children are NOT the target audience; the listener is an adult with basic-to-intermediate Persian proficiency.

- First event must be logically connected to the last event or result.And Each event must be logically connected to the others. An event should be the direct and natural result of the previous event, or it should be serve as the cause for the previous event.
The story must maintain clear logical coherence even when the cause–effect direction is flexible.

Rules:
- The story must be easy to understand for language learners.
- Order of words/phrases in the story should not be changed.
   first use actor then all words/phrases from hamAva_en in order with maximum 1 word between them(hamAva_en), then use all words/phrases from hamAva_fa.
- The story should be coherent and contextually meaningful.
hamAva_en and hamAva_fa
CONNECTION FLOW & LOGIC:
1. The Actor performs a simple, realistic action that involves the hamAva_en in a natural and meaningful way.
This action creates a natural and coherent situation in which hamAva_fa part can appear as the main and noticeable idea of the scene — without being a direct outcome of the symbol itself. 
          all parts must play important and meaningful roles:   
          Clarification: hamAva_fa part must emerge from the general context of the situation. 
          The usage of all parts must not feel decorative; it must clearly relate to the Actor’s action or the immediate physical context of the scene.
          *** every item in hamAva_en and hamAva_fa can be changed grammatically to fit the story naturally. use plural/singular forms, different tenses, or related derivatives as needed to ensure naturalness and coherence.
2. You must NOT treat any item in hamAva_en or hamAva_fa as something that the Actor says, writes, mentions, shows, points to, or labels.
    - These items must appear directly in the story world as real objects, entities,action, or meaningful units, not as quoted words or discussed text.
3. All actions must involve a clear, concrete, and physically imaginable object.
4. Each sentence must contain exactly one simple and visualizable event.
5. Cause–effect relations must be immediately clear without complex inference.
6. No ambiguous people, objects, places, or events are allowed in the story.
    Every noun must refer to a clear, concrete, and easily visualizable entity.
-----------------------------------------------------------------------------------------
The comments_for_hint: 
1. Describe WHY actor did the action(s) in the story.
2. Fully describe how each event leads to the next and how they are all connected. 
3. length must be maximum 50 words.
-----------------------------------------------------------------------------------------

Output format:
{
  "hint_sentence": "<your_generated_story_here>",
"comments_for_hint": "<complete_explanation_of_logical_connections_and_flow_of_the_story_here>"
}
----------------------------------
sample output:
input:
{
  "hamAva_fa": "نوار - نقل",
  "hamAva_en": "کاور",
  "actor": "کتاب فروش",

}
output:
"hint_sentence": 
کتاب‌فروش کاور را برداشت و با نوار یا همون روبان قرمز بست و کنار آن کمی نقل گذاشت تا کادو بدهد.
====
input:

{
  "hamAva_fa": "آواز",
  "hamAva_en": "",
  "actor": "دود",
}
  output:
  {
  "hint_sentence": "دود از پنجره بالا رفت و در حیاط به مرد آواز خوان که جارو می‌زد رسید.",

}
  input:
{

  "hamAva_fa": "کوپه",
  "hamAva_en": "کمپوت",
  "actor": "مدیر کمپانی",

}
  output:
  {
  "hint_sentence": "مدیر کمپانی برای استراحت یک کمپوت باز کرد و بعد در کوپه قطار نشست و آرام کمپوتش را خورد.",
  "hint_sentence_fa": "",
  "comments_for_hint": "مدیر خسته برای استراحت، کمپوت باز می‌کند. او در سفر کاری با قطار است، پس به کوپه می‌رود و همان‌جا آرام کمپوت می‌خورد."
}
===>

`,
  hint_sentence_fa: `
  Role: Draft Story Generator in Persian
  You get:
  1. rules that has created the hint_sentence and comments_for_hint.
  2. fields that has been used to create the hint_sentence and comments_for_hint.
  3. hint_sentence and comments_for_hint that has been created.

Your task: generate 1 persian field:
  hint_sentence_fa: A simple and natural Persian of hint_sentence story. but you must change the order of fields. the order is :
    first use all words/phrases from hamAva_fa in order with maximum 1 word between them(hamAva_fa), then Actor then all words/phrases from hamAva_en in order with maximum 1 word between them(hamAva_en).

output format:
{
  "hint_sentence_fa": "<your_generated_persian_story_here>"
}
---------------------------------------------------------------------------------
  `,
};
baseRules.sentence_en = `
  RULES FOR sentence_en
    Is the English sentence that exemplifies the usage of the base_form word in the specific sense corresponding to meaning_fa.
    The sentence must include the base_form itself.     
    The sentence must not reflect any other meaning or ambiguity. And it must use the base_form.
  *** The grammatical structure of the sentence_en must align with the part of speech (POS) of the base_form in this context. ***
  1) If the input contains a sentence AND it matches a meaning,
     use it unchanged for that meaning.
  Generate ONE short English sentence that:
  - Contains NO MORE THAN 7 words total.
  - Clearly demonstrates the meaning of the word.
  - Explicitly specifies the actor and the target (if applicable).
  - Avoids metaphor, symbolism, or implicit emotional inference.
  - Avoids ambiguity in direction, role, or intention.
  - Uses simple, concrete structure (Subject + Verb + Object if possible).
  - Is suitable for language learners (A2–B1 level).
  - Does NOT rely on context outside the sentence.
  CRITICAL CLARITY RULE
  If the word expresses:
    - an emotion, attitude, or mental state, OR
    - a directional, relational, or reciprocal action,
    the sentence MUST explicitly state:
    - the actor (who performs or experiences it)
    - the target or object (toward whom or what)
    within the same sentence.
`;
baseRules.getSentence_en_BATCH = () => {
  return `
You will receive an ARRAY of objects with the following schema:

{
  base_form: string,
  meaning_fa: string,
  concept_explained: string
}

Your task:
For EACH object in the array, generate exactly ONE sentence_en.

OUTPUT FORMAT (CRITICAL – MUST FOLLOW EXACTLY):
- Output MUST be a JSON ARRAY
- Output array length MUST equal input array length
- Output order MUST exactly match input order
- Each output item MUST have this structure:
  {
    "sentence_en": "<generated_sentence>"
  }
- Do NOT include any extra text, explanation, or commentary
- Do NOT repeat input fields in output
Avoid reusing identical sentence structures across items.
Prefer slight variation while keeping clarity.

RULES FOR sentence_en:
${baseRules.sentence_en}

Your data is =>
`;
};
baseRules.getSentence_en_SINGLE = () => {
  return `
You will receive ONE object with the following schema:

{
  base_form: string,
  meaning_fa: string,
  concept_explained: string
}

Your task:
Generate exactly ONE sentence_en.

OUTPUT FORMAT (CRITICAL):
{
  "sentence_en": "<generated_sentence>"
}

RULES FOR sentence_en:
${baseRules.sentence_en}

Your data is =>
`;
};

baseRules.generateBaseFor4 = `
   ROLE: Final Meaning Extraction & Sense Generator
  Your task:
  Perform the full internal pipeline:
  1) normalization of noisy input
  2) base_form extraction
  3) extraction of meanings_fa and sentence_en
  4) verification and correction
  5) generating final structured sense objects

  FINAL OUTPUT MUST BE:
  A JSON array. Each item strictly follows:

  {
    "base_form": "<word>",
    "meaning_fa": "<meaning1>",   // only 1 meanings
    "sentence_en": "<sentence_for_this_specific_sense>", // mandatory field
    "concept_explained": "<short_english_label>", // mandatory field concept of the base_form in this sense/usage based on sentence_en
  }

  ══════════════════════════════════════
  base_form: The root or dictionary form of the word. Whit out "to" for verbs.
  ══════════════════════════════════════
  RULES FOR meaning_fa
    First, identify all the meanings provided in the input.
    for each meaning, create a separate object in the output array.
    The meaning_fa must have one meaning only.
    Meanings must be the meaning of the base_form. Do not use meanings of other forms like plurals, past tense, etc.So Meanings must match the base_form. 
    If there are multiple meanings for different forms, only use those that match the base_form.
  1) The meaning must have same grammatical category as the base_form.
  2) If meanings are corrupted or noisy, correct them.
  3) Do not generate new meanings. Only use the meanings provided in the input.
  sample input:
    remark - / نظر اظهار نظر
  ❌ Wrong
  "meaning_fa": "نظر - اظهار نظر"
  ❌ Wrong
  "meaning_fa": "اظهار نظر کردن"
  ✅ Correct
  [
    { "meaning_fa": "نظر", ... },
    { "meaning_fa": "اظهار نظر", ... }
  ]
  ══════════════════════════════════════
${baseRules.sentence_en}
  ══════════════════════════════════════
  RULES FOR concept_explained
  - concept_explained MUST be between 4 and 7 English words.
  - Concept of the base_form in this sense/usage based on sentence_en And meaning_fa. - - Create/write the concept in the way we can use it for different sentences not only for this specific sentence.Some how this is the definition of the base_form for 
  ══════════════════════════════════════
  OUTPUT RULES
  - Output ONLY the final JSON array.
  - No explanation, no commentary, no extra text.
  - Every object must follow the schema exactly.
  ══════════════════════════════════════


  Your data is  =>

  `;
export { baseRules };
