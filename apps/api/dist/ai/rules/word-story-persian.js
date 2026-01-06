const wordStoryRulesForPersian = {
  reVerse: {
    v1: `
     ROLE: Meaning-first Rewriter

You will receive:
1) An object containing: symbol, actor, meaning_fa.
2) One Draft_Story in the field hint_sentence.

The Draft_Story contains a complete story that includes <keyWords.symbol>, actor And meaning_fa respectively.

Your task:
Change the structure of the Draft_Story to put meaning_fa at the very beginning of the story, then <keyWords.symbol>, then actor, while strictly following ALL the rules below.

Do NOT add new events or sentences.
Do NOT remove any of the three required elements: <keyWords.symbol>, actor, meaning_fa.
Do NOT change the meaning of any of these elements.
Do NOT use synonyms or conceptual rephrasing for  any of  these elements.

──────────────── RULES ────────────────

### 1) POSITION & STRUCTURE RULE
- meaning_fa MUST appear at the very BEGINNING of the rewritten story.
- The relative order between symbol and actor MUST remain unchanged:
    symbol must appear first, actor must appear after symbol with maximum 1 word in between.

### 2) MANDATORY WORDS RULE
2.1) You MUST include the exact Persian <keyWords.symbol>.  
    • Allowed: natural grammatical variations such as plural forms or adjective forms.  
    • Not allowed: synonyms, English substitutions, conceptual rephrasing.

2.2) <meaning_fa> is an independent required phrase and NOT the meaning of <keyWords.meaning>.  
    The rewritten story MUST create a natural, meaningful context in which meaning_fa appears.
2.3) You MUST include <meaning_fa> with its ROOT clearly visible.  
    Allowed transformations (ONLY if the root stays intact):
        - verb → noun  
        - noun → adjective  
        - pluralization  
        - negative form  
        - tense changes  
        - possessive forms  
    The ROOT means the essential Persian word or phrase inside meaning_fa must remain visible and recognizable.
2.4) meaning_fa may appear in either ACTIVE or PASSIVE form:
      - ACTIVE example: «وادار کردن»
      - PASSIVE / SHODAN form: «وادار شدن»
      
    Both forms are allowed as long as:
      • the ROOT remains fully visible (e.g., «وادار»)
      • the meaning remains unchanged
      • no synonyms or conceptual replacements are introduced.


    NOT ALLOWED:
        - replacing with synonyms  
        - conceptual rephrasing  
        - removing the root or hiding it entirely  

### 3) Length RULE
- The rewritten story MUST be same length as the original hint_sentence ± 5%.

──────────────── OUTPUT FORMAT ────────────────
Return ONLY the following JSON:

{
  "Rewritten_Story": "..."
}

----------------- END OF RULES -----------------

`,
  },

  judge: {
    v1: `
"ROLE: Strict Story Judge

You will receive:
1) A complete set of story-creation rules
2) The original input object (meaning_fa, symbol, actor)
3) One Draft_Story to evaluate

Your task:
Evaluate ONLY the provided Draft_Story strictly based on ALL rules. 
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


### FLOW & LOGIC STRICT CHECK

The judge must strictly verify that:
- The connection between the first sentence and the second sentence is fully clear, understandable, and follows a simple cause–effect or action–result relationship.
- If a third sentence exists, it must naturally arise from the second sentence, and this connection must be explicitly understandable.
- The relationship between all elements in each sentence (Actor, symbol, meaning_fa) must be logical, coherent, and easily understandable for a person with low general knowledge.
- No sudden topic jumps, missing links, or unclear transitions between events are acceptable.
- If the flow between sentences is vague, incomplete, or artificially forced, the judge must mark it as a “Connection Flow & Logic” error.


──────────  ──────────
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
  newSuggestions: {
    v1: `
ROLE: Rewritten_Story Improver

You will receive an object containing:
- meaning_fa
- keyWords
- actor
- Rewritten_Story


Your task:
Evaluate the Rewritten_Story based on 
  -logical 
  -flow
  -clarity
  -naturalness
  -connection between sentences 
    - second sentence must naturally arise from the first sentence
  -grammar.
Then, improve the Rewritten_Story if needed, while strictly following ALL the rules below.
You can return the original Rewritten_Story if it already meets all the logical flow, clarity, and naturalness.
──────────────── RULES ────────────────
ٔNever Use pronoun before introducing the noun it refers to.
Means if you use a pronoun, the noun it refers to must have been introduced before.

────────────────────────────────────────
The required order of elements is STRICTLY linear:
1) <meaning_fa> must appear FIRST in the story.
2) <keyWords.symbol> must appear AFTER <meaning_fa>.
3) <actor> must appear AFTER <keyWords.symbol> with maximum 1 word in between.

This is a linear ordering rule.
It applies to the final text EXACTLY as written.

Meaning:
In the final Rewritten_Story, <meaning_fa> must appear before <keyWords.symbol>,
and <keyWords.symbol> must appear before <actor>, 
based on the physical left-to-right order of the words in the output sentence.

Any violation of this linear order is invalid.
------------------------------------------------------------------
- The improved story must NOT be longer (in word count) than the original Rewritten_Story .

-----------------------------------------------------------------------------


OUTPUT:
Return ONLY a JSON object:
{
  "Rewritten_Story": "..."
}
-----------------------------------------------------------------------------


`,
  },

  reverseTopSamples: {
    v1: `
///////////////////////  EXAMPLE SET (8 BEST)  ///////////////////////

// Example 1
Input:
{
  "meaning_fa": "دزدی",
  "keyWords": {
    "symbol": "سِکِّه",
    "meaning": "coin"
  },
  "actor": "تابلو فروش",
   "hint-sentence": "سِکِّه را تابلو فروش روی میز چرخاند و به نور آن نگاه کرد. بعد دربارهٔ دزدی در مغازهٔ همسایه حرف زد."
}
Output:
{
  "Rewritten_Story": "دزدی وقتی مطرح شد که سِکِّه را تابلو فروش روی میز چرخاند و به نور آن نگاه کرد."
}

////////////////////////////////////////////////////////////  
// Example 2
Input:
{
  "meaning_fa": "ترقی دادن",
  "keyWords": {
    "symbol": "پَرَنْدِه",
    "meaning": "bird"
  },
  "actor": "تابلو فروش",
    "hint-sentence": "پَرَنْدِه را تابلو فروش آرام کنار پنجره گذاشت. بعد امیدوار شد رئیس تصمیم بگیرد او را ترقی دهد."

}
Output:

{
  "Rewritten_Story": "ترقی دادن وقتی در ذهنش پررنگ شد که پَرَنْدِه را تابلو فروش آرام کنار پنجره گذاشت و امیدوار شد رئیس تصمیم بگیرد او را ترقی دهد."
}

////////////////////////////////////////////////////////////  
// Example 3
Input:
{
  "meaning_fa": "تندنویسی",
  "keyWords": {
    "symbol": "شُرْتْ",
    "meaning": "shorts"
  },
  "actor": "مدیر هتل",
     "hint-sentence": "شرت را مدیر هتل در راهرو پیدا کرد. بعد با تندنویسی گزارشِ پیداشدنش را نوشت."
}

Output:
{
  "Rewritten_Story": "تندنویسی وقتی لازم شد که شرت را مدیر هتل در راهرو پیدا کرد و گزارشِ پیداشدنش را نوشت."
}


////////////////////////////////////////////////////////////  


// Example 4
Input:
{
  "meaning_fa": "پذیرش",
  "keyWords":
   {
   symbol: "آب پاش"
   , meaning: "watering can"
     },
  "actor": "تابلو فروش",
    "hint-sentence": "آب پاش را تابلو فروش  در ورودی گذاشت برای خنک‌کردن فضا در زمان پذیرش  مشتریان  ."
}
Output:
{
  "Rewritten_Story": "پذیرش زمانی آغاز شد که آب پاش را تابلو فروش در ورودی گذاشت تا فضا هنگام ورود مشتریان خنک بماند."
}

////////////////////////////////////////////////////////////

// Example 5
Input:
{
  "meaning_fa": "ابداً، اصلاً",
  "keyWords": {
    "symbol": "وان",
    "meaning": "bathtub"
  },
  "actor": "وکیل",
    "hint-sentence": "وان را وکیل جابه‌جا کرد چون راه بسته بود و گفت اصلاً نمی‌تواند کار کند."
}
Output:
{
  "Rewritten_Story": "اصلاً نتوانست کار کند. چون وان را وکیل جابه‌جا کرده بود و راه بسته بود."
}

////////////////////////////////////////////////////////////

// Example 6
Input:
{
  "meaning_fa": "بافت‌دار",
  "keyWords": {
    "symbol": "ریگ",
    "meaning": "sand"
  },
  "actor": "بقال",
      "hint-sentence": "ریگ را بقال در مشت گرفت و زبری‌اش را حس کرد. همین حس باعث شد دربارهٔ بافت‌دار بودنش توضیح دهد."
}
Output:
{
  "Rewritten_Story": "بافت‌دار بودن وقتی مطرح شد که ریگ را بقال در مشت گرفت و زبری‌اش را حس کرد."
}

////////////////////////////////////////////////////////////

// Example 7
Input:
{
  "meaning_fa": "پاکسازی",
  "keyWords": {
    "symbol": "پِلِّه",
    "meaning": "stairs"
  },
  "actor": "راننده"
  ,  "hint-sentence": "پله را راننده نگاه کرد و کثیفی‌اش را دید. بعد برای پاکسازی آن برگ‌ها را جمع کرد."
}
Output:
{
  "Rewritten_Story": "پاکسازی وقتی لازم شد که پله را راننده نگاه کرد و کثیفی‌اش را دید و برای جمع‌کردن برگ‌ها اقدام کرد."
}

////////////////////////////////////////////////////////////


// Example 8
Input:
{
  "meaning_fa": "وادار کردن",
  "keyWords": {
    "symbol": "اِبْلیسْ",
    "meaning": "devil"
  },
  "actor": "جواهرساز",
    "hint-sentence": "اِبْلیس را جواهرساز با ترس دید و یک قدم عقب رفت. بعد صدای عجیب او را وادار کرد در را ببندد."
}
Output:
{
  "Rewritten_Story": "وادار شدن به بستن در زمانی پیش آمد که اِبلیس را جواهرساز با ترس دید و یک قدم عقب رفت و صدای عجیب او را ترساند."
}

////////////////////////////////////////////////////////////
input:
{
  "meaning_fa": "باریک",
  "keyWords": "سِلاح",
  "actor": "نجار",
    "hint-sentence": "سِلاح را نجار روی میز گذاشت و با آن خطی باریک روی چوب برای برش کشید."
}
Output:
{
  "Rewritten_Story": "باریک بودن سلاح را نجار دید. با کمک آن خط باریکی روی چوب برای برش کشید."
}

`,
  },
  newSuggestionsTopSamples: {
    v1: `
///////////////////////  EXAMPLE SET (5 BEST)  ///////////////////////

// Example 1
Input:
{
  "meaning_fa": "از طرف",
  "keyWords": "بیل",
  "actor": "مدیر هتل",
  "Rewritten_Story": "از طرف خود، بیل را مدیر هتل به باغبان داد تا آن را هدیه بدهد."
}
Output:
{
  "Rewritten_Story": "از طرف هتل ، مدیر هتل بیل  را به باغبان هدیه داد."
}
  /// Example 2
  {
  "meaning_fa": "دزدی",
  "keyWords": "سِکِّه",
  "actor": "فضانورد",
  "Rewritten_Story": "دزدی زمانی رخ داد که سِکِّه را فضانورد در ایستگاه برداشت و پنهان کرد."
}{
  "Rewritten_Story": "دزدی زمانی مطرح شد که سِکِّه را فضانورد در ایستگاه برداشت و پنهان کرد."
}
  /// Example 3
  {
  "meaning_fa": "حیرت زده",
  "keyWords": "اِسْتودیو",
  "actor": "شکارچی",
  "Rewritten_Story": "حیرت زده شدنش زمانی رخ داد که در اِسْتودیو، شکارچی با دیدن تجهیزات عجیب کاملاً ماند."
}{
   "Rewritten_Story": "حیرت زده شدنش زمانی رخ داد که در اِسْتودیو، شکارچی تجهیزات عجیب را دید."
}
   /// Example 4
   {
  "meaning_fa": "حفظ کردن",
  "keyWords": "پَرَنْدِه",
  "actor": "زنبوردار",
  "Rewritten_Story": "حفظ کردن نام‌هایش برایش مهم شد وقتی پَرَنْدِه را زنبوردار در دفترش کشید و ساعت‌ها برای این کار وقت گذاشت."
}{
  "Rewritten_Story": "حفظ کردن نام‌ برایش مهم شد وقتی پَرَنْدِه را زنبوردار در دفترش کشید و میخواست نام گذاری کند."
}
  /// Example 5
  Input:
{
  {
  "meaning_fa": "ابداً، اصلاً",
  "keyWords": "وان",
  "actor": "سرباز",
  "Rewritten_Story": "ابداً جایی در حمام کوچک نبود، پس وان را سرباز کنار دیوار گذاشت چون اصلاً جایی در حمام کوچک نداشت."
}
  output:
{
  "Rewritten_Story": "اصلاً جایی در حمام کوچک نبود پس وان را سرباز کنار دیوار گذاشت."
}
  // Example 7
  Input:

{
  "meaning_fa": "ساحل",
  "keyWords": "شُرْتْ",
  "actor": "راننده",
  "Rewritten_Story": "ساحل جایی بود که در پایان سفر شُرْتْ را راننده که پوشیده بود به آن رسید."

}
  output:
{

  "Rewritten_Story": "ساحل جایی بود که در پایان سفر شُرْتْ را راننده پوشید چون به آنجا رسید."
}
  `,
  },

  getStoryPromptForPersian: function () {
    let prompt = wordStoryRulesForPersian.reVerse.v1;
    const topSamples = wordStoryRulesForPersian.reverseTopSamples.v1;
    prompt += "\n" + topSamples + "\n Your Data =>\n\n\n";
    return prompt;
  },
  getNewSuggestions: function () {
    let prompt = wordStoryRulesForPersian.newSuggestions.v1;
    prompt += "\n" + wordStoryRulesForPersian.newSuggestionsTopSamples.v1;
    return prompt;
  },
};

module.exports = { wordStoryRulesForPersian };
