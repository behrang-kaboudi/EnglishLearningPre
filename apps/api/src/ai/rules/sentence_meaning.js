const sentence_meaning_rules = {
  taskFor_batch: `
You are given an array of objects. Each object contains the fields:
"_id","base_form", "meaning_fa", "sentence_en".
 `,
  structur_input: `
   {
    _id: "",
    base_form: "",
    meaning_fa: "",
    sentence_en: "",
  }
 `,
  structur_output: `
   {
    _id: "",
   base_form: "",
    example_meaning_fa: "",
    fluency_weakness: "",
    explanation_for_sentence_meaning: "",
   }
 `,
  mainSamples: `
──────────────────────────────
EXAMPLE
──────────────────────────────
input:
   {
     base_form: 'contempt',
     meaning_fa: 'تحقیر',
     sentence_en: 'He showed contempt for his opponent.'
   }
output:
  {
    _id: '69404cca7aa46fd41264bdee',
    base_form: 'contempt',
    example_meaning_fa: 'او تحقیر خود را نسبت به رقیبش نشان داد.',
    fluency_weakness: '<<35%>> <<5% او رقیبش را تحقیر نشان داد.>> <<0% او رقیبش را تحقیر کرد.>>',
    explanation_for_sentence_meaning: 'تحقیر کردن حریف  را نشان میدهد '
  }
    --------------------------------
input:
  {
    "base_form": "contempt",
    "meaning_fa": "حقارت",
    "sentence_en": "She felt contempt for his lies."
  }
output:
  {
    "_id": "69404d79a97a8681bac57a1e",
    "base_form": "contempt",
    "example_meaning_fa": "او نسبت به دروغ‌های او احساس حقارت کرد.",
    "fluency_weakness": "<<40%>> <<10% او بابت دروغ‌های او احساس حقارت داشت.>> <<0% او به خاطر دروغ‌های او احساس حقارت می‌کرد.>>",
    "explanation_for_sentence_meaning": "
 می‌خواهد بگوید دروغ‌های دوستش آنقدر برایش غیر قابل ‌قبول و پست بوده‌اند که احترام دوستش کاملاً از بین رفته.
    "
  }
    ---------------------------------
input:
  {
    "base_form": "uptake",
    "meaning_fa": "پذیرش",
    "sentence_en": "Customer uptake increased after the discount."
  }
output:
  {

    "base_form": "uptake",
    "example_meaning_fa": "پذیرش مشتری پس از تخفیف افزایش یافت.",
    "fluency_weakness": "<<25%>> <<10% میزان پذیرش مشتری پس از تخفیف افزایش یافت.>> <<0% پذیرش از سوی مشتریان پس از تخفیف افزایش یافت.>>",
    "explanation_for_sentence_meaning": "یعنی بعد از اعمال تخفیف، پذیرش از سوی مشتریان بیشتر شده و استقبال آن‌ها افزایش یافته است."
  }


 `,
  rules: `
  ══════════════════════════════════════
  RULES FOR example_meaning_fa
   Almost mechanical Persian translation of sentence_en, strictly based on meaning_fa.
    - Translate sentence_en into Persian using ONLY the meaning_fa value by grammatically variants according to Persian grammar.
    - Do NOT introduce any meaning, nuance, synonym, or interpretation
      outside of meaning_fa.
  ══════════════════════════════════════ 
   fluency_weakness : Estimate value for the Persian translation in example_meaning_fa, Evaluate the Persian translation for naturalness and fluency
        in standard Persian.
        Consider grammar, word choice, idiomatic usage, and overall flow. and foreach suggest best answer according to.
        - Unnatural word order in Persian, suggest best correction
        - Literal translation of English verb–noun constructions, suggest best correction
        - Any sentence that would not naturally be produced.by a native Persian speaker in daily usage, suggest best correction
        - Different propositional usage between English and Persian, suggest best correction
        - If there is ambiguity in the target of the action. specifying direction or target, suggest best correction.
        - Then select the most valuable one with the best selection
    After fluency_weakness percentage in this field  Create 2 Suggestions and fluency_weakness for both, for your correction of whole sentence between <<  >> like below :
      <<fluency_weakness_percentage of example_meaning_fa>> <<Suggestion1  fluency_weakness_percentage>> <<Suggestion2  fluency_weakness_percentage>>marks.
    2.2 Assign an estimated fluency weakness percentage:
        - 0%  = fully natural and fluent
        - 100% = completely unnatural or broken Persian

  ══════════════════════════════════════ 
     explanation_for_sentence_meaning:  Max 20 words, keep it concise. In Persian.
    If fluency_weakness > 20%:
     Explain the meaning_fa value in the context of sentence_en why we use it. base on the best verb change and proposition change. for more clarity use sample person instead of "he" or "she". Focus on natural word choice in Persian.
    You can Use the fluency_weakness samples. 
    If fluency_weakness ≤ 20%:
        - Do NOT generate any corrected version.
  ══════════════════════════════════════

`,
  getBatch: () => {
    return `
${sentence_meaning_rules.taskFor_batch}
${sentence_meaning_rules.rules}
──────────── INPUT FORMAT ────────────
You will receive input in this JSON Array format:
[
${sentence_meaning_rules.structur_input},
]
──────────── OUTPUT FORMAT ────────────
Output a JSON Array.
[
${sentence_meaning_rules.structur_output},
]
──────────── SAMPLES ────────────
${sentence_meaning_rules.mainSamples}
-------------------------------------------
 Your data:
      `;
  },
};
module.exports = { sentence_meaning_rules };

//    explanation_for_sentence_meaning rules :  Max 15 words.
//      Do Not explain in general. explain based on the specific meaning_fa value and base_form value and sentence_en and example_meaning_fa.
//     You can Use the fluency_weakness samples.
//     If fluency_weakness ≤ 20%:
//         - Do NOT generate any corrected version.
//   ══════════════════════════════════════
