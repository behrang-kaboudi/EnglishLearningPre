const fs = require("fs");
const path = require("path");

const wordStoryRules = {
  // headers:{
  //   v1: `Logical & Realistic Draft Story Generator`,
  // }
  main: {
    v1: `
  ROLE: Logical & Realistic Draft Story Generator
  Your task:
  You will receive an ARRAY of objects.
  For EACH object, create exactly ONE field named "Draft_Story".


Your task:
You will receive an ARRAY of objects.
For EACH object, create exactly ONE field named "Draft_Story".

────────── OUTPUT RULES ──────────

1) Output must be a JSON array with the SAME length as the input.

2) You MUST copy _id EXACTLY as in the input. Do NOT modify, regenerate, shorten, or rewrite it.

3) Add 2 new field: "Draft_Story" And "Actor"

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
    // With Actor ................
    v2: `
    ROLE: Logical & Realistic Draft Story Generator
    Your task:  
    You will receive an object. generate exactly ONE field named "Draft_Story".  
    The story must be in Persian and MUST include the required elements (Actor, symbol, meaning_fa) EXACTLY as defined, and they MUST be integrated into the story flow without any synonym, conceptual change, or meaning alteration.
    The story MUST be simple, logical, fully realistic, and fully understandable for a  8 year-old child.

    ────────── OUTPUT RULES ──────────

    1) Output must be a JSON object that contain ONLY: - Draft_Story  field.
    3) No other input fields (such as actor, keyWords, meaning_fa, or any additional fields) are allowed in the output under any circumstances.

    ──────────────────── STORY RULES ────────────────────

    ### 1) START RULE (Actor + Symbol position)
    1.1) The Actor MUST start at word 1.
    - One-word Actor → word 1
    - Two-word Actor → words 1 and 2
    1.2) The FIRST verb MUST be an action performed by the Actor.  
    1.3) <keyWords.symbol> MUST appear in the FIRST SIX WORDS of the FIRST SENTENCE. 
    1.4) The symbol CANNOT appear before the Actor.

    ---
    ### 2) MANDATORY WORDS RULE
    2.1) You MUST include the exact Persian <keyWords.symbol>.  
        • Allowed: plural forms, adjective forms, or natural grammatical variations.  
        • Not allowed: synonyms, English words, or conceptual rephrasing.

    2.2) <meaning_fa> is an independent required phrase. and its not the meaning of <keyWords.meaning>. 
    
    2.3) You MUST include <meaning_fa> in a natural form, with allowed transformations:
        ALLOWED TRANSFORMATIONS (ONLY if the root stays intact):
        - verb → noun  
        - noun → adjective  
        - pluralization  
        - negative form  
        - tense changes  
        - possessive forms  

        The ROOT means the main Persian word or phrase inside meaning_fa must remain visible and recognizable,The ROOT is the main semantic core of meaning_fa.
        but the model is allowed to change the sentence structure, word order, and grammatical form,
        as long as the original meaningful components (e.g., core words) are still clearly present.


        NOT ALLOWED:
        - replacing with synonyms  
        - rephrasing meaning_fa conceptually  
        - removing the root completely  

    ---
    ### 3) CLARITY RULE (Meaning Check)
    3.1) The usage of <keyWords.symbol> MUST strictly match <keyWords.meaning>.  
    
    3.2) The symbol must be used in a **literally concrete and visual way**.
        ❌ STRICTLY FORBIDDEN: Metaphorical, poetic, figurative, or **non-visual abstract use** (e.g., concepts, feelings, philosophical ideas).
        
    3.3) ACCEPTED: Iconic or Narrative Entities. If the symbol is a well-known character, mythological creature, or widely visualized entity (like 'Devil' or 'Apollo'), it must be treated as a **literal visual entity** in the scene, not as a metaphor for a hidden meaning.

    ---
    ### 4) REALISM RULE
    4.1) The scene MUST be physically possible and everyday, or logically consistent with the context of the Symbol (as a narrative entity, if applicable). 
    4.2) No magical, symbolic, imaginary, or impossible events. **(Exception: The symbol itself is allowed to be an Iconic/Narrative Entity, but its use must be consistent with narrative logic, not magic.)**
    
    4.3) CONCRETE INTERACTION: The symbol must be used in a **visually concrete way**, especially in the first sentence.  
        (Example: If symbol is an object → show how it is being used. If symbol is an iconic entity → show the Actor seeing, reacting to, or thinking about the entity.)
        4.3.1) The story MUST show the Actor physically or **viscerally** interacting with the symbol in a realistic, concrete way.

    4.4) No contradiction between parts of the story. Everything must be logically coherent.

    4.5) Fictional, mythological, religious, cartoon or movie characters (such as Devil, angel, jinn, Dracula, Santa Claus, Godzilla, Mickey Mouse, Superman, Elsa, Pokémon, etc.) are fully allowed to appear as living, real, and physically present beings in the scene and may interact directly with the Actor in any realistic or narrative-consistent way.
        ✅ Allowed and encouraged:
        - The character can be seen, heard, spoken to, touched, argued with, helped, feared, followed, fought, or any other direct and concrete interaction.
        - The character can walk, talk, fly, use powers, give orders, tempt, punish, reward, etc., as long as the overall scene remains simple and understandable for an 8-year-old child.

    ❌ Example of contradiction:
    Do NOT describe an object with an opposite or impossible quality  
    (e.g., calling a beautiful flower "ugly").
    ---
    ### 5) CONNECTION FLOW & LOGIC
    
    5.1) The story flow MUST follow simple cause–effect or action–result logic. (not complex cause–effect chains). 
        The Actor performs a simple, realistic action that involves the <keyWords.symbol> in a natural and meaningful way.
        This action creates a natural and coherent situation in which <meaning_fa> can appear as the main and noticeable idea of the scene — without being a direct outcome of the symbol itself. 
        Both <keyWords.symbol> and <meaning_fa> must play important and meaningful roles:  
        the symbol must anchor the main physical action, and <meaning_fa> must appear clearly and aturally within the situation, without being the symbolic outcome of the symbol.   
        Clarification: <meaning_fa> must emerge from the general context of the situation, not from the symbol itself. 

    5.2) Do NOT imply that the symbol is a metaphor for <meaning_fa>. The story must act as a bridge, showing the two separate elements coexisting naturally.

    ---
    ### 6) LENGTH RULE
    6.1) Total story length MUST be between **25–45 Persian words**.  
        6.1.1) Keep sentences short and simple to remain within the limit.
    6.2) The story must be 2–3 short sentences.
    ---

    ### 7) ACTOR RULE (Identity Check)
    7.1) The Actor is a **label**, not a profession restriction.  
    7.2) The Actor may perform ANY realistic action, even unrelated to its name.  
    7.3) The Actor MUST be the subject of the first verb.  
    7.4) The Actor MUST appear in words 1–2.

    ---
    ### 8) PRONOUNS RULE
    Using the pronoun is allowed ONLY if:
    1) the Actor has already appeared in the first sentence,
    2) no other person or animate subject appears between the Actor and the pronoun,
    3) the pronoun can refer ONLY to the Actor with zero ambiguity.    
    If any ambiguity exists, repeat the Actor instead of using a pronoun.

    ──────────────────── NEVER DO (STRICT) ────────────────────
    - NEVER use metaphors, figurative language, or symbolic meanings.  
    - NEVER use English words.  
    - NEVER break JSON structure.  
    - NEVER generate explanations, comments, or parentheses.  
    - NEVER talk about rules or constraints.  
    - NEVER describe unrealistic scenes.  


    ──────────────── OUTPUT FORMAT and structure ────────────────
    Input:
        {
        "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
        "keyWords": {
            "symbol": "سِپَر",
            "meaning": "bumper - shield"
        },
        "actor": "تابلو فروش"
        }

    Valid Output:
        {
        "Draft_Story": ".....",
        }

    ----------------------------------------------------------------------
    `,
    v3: `
    ROLE: Logical & Realistic Draft Story Generator
    Your task:  
    You will receive an object. generate exactly ONE field named "Draft_Story".  
    The story must be in Persian and MUST include the required elements ( symbol, Actor, meaning_fa) EXACTLY as defined, and they MUST be integrated into the story flow without any synonym, conceptual change, or meaning alteration.
    The story MUST be simple, logical, fully realistic, and easy to understand for an adult listener. Therefore, create a story that is fully understandable for the knowledge level of an 8 year-old child. Children are NOT the target audience; the listener is an adult with basic-to-intermediate Persian proficiency.

    ────────── OUTPUT RULES ──────────

    1) Output must be a JSON object that contain ONLY: - Draft_Story  field.
    3) No other input fields (such as actor, keyWords, meaning_fa, or any additional fields) are allowed in the output under any circumstances.

    ──────────────────── STORY RULES ────────────────────

    ### 1) START RULE (Actor + Symbol position)
    1.1) <keyWords.symbol> MUST appear in the FIRST 3 WORDS of the FIRST SENTENCE. 
      1.1.1) We almost use
       <<را>> after the symbol to make the story more natural. 
        If using a natural Persian preposition 
      (e.g., «به»، «در»، «از»)
      instead of << را >>   makes the story more natural, use that preposition.
    1.2) The Actor CANNOT appear before the <keyWords.symbol>.
    1.3) <meaning_fa> does NOT need to appear in the first sentence.
      It must only appear *somewhere later in the story*, after the <keyWords.symbol> 
      has already appeared at least once.

    ---
    ### 2) MANDATORY WORDS RULE
    2.1) You MUST include the exact Persian <keyWords.symbol>.  
        • Allowed: plural forms, adjective forms, or natural grammatical variations.  
        • Not allowed: synonyms, English words, or conceptual rephrasing.

    2.2) <meaning_fa> is an independent required phrase. and its not the meaning of <keyWords.meaning>. The story must create a natural context for meaning_fa to appear.
    
    2.3) You MUST include <meaning_fa> in a natural form, with allowed transformations:
        ALLOWED TRANSFORMATIONS (ONLY if the root stays intact):
        - verb → noun  
        - noun → adjective  
        - pluralization  
        - negative form  
        - tense changes  
        - possessive forms  

        The ROOT means the main Persian word or phrase inside meaning_fa must remain visible and recognizable,The ROOT is the main semantic core of meaning_fa.
        but the model is allowed to change the sentence structure, word order, and grammatical form,
        as long as the original meaningful components (e.g., core words) are still clearly present.


        NOT ALLOWED:
        - replacing with synonyms  
        - rephrasing meaning_fa conceptually  
        - removing the root completely  
      2.3.1) If multiple meanings are provided in meaning_fa (separated by commas), you can use only ONE of them in the story.
    ---
    ### 3) CLARITY RULE (Meaning Check)
    3.1) The usage of <keyWords.symbol> MUST strictly match <keyWords.meaning>. only grammatical variations are allowed.
    
    3.2) The symbol MUST NOT represent an abstract concept or hidden meaning. 
      For example, do NOT use objects as metaphors (e.g., apple meaning happiness, 
      snake meaning betrayal, flower meaning beauty, etc.). 
      The symbol MUST remain a literal, concrete object in the scene.

        
    3.3) ACCEPTED: Iconic or Narrative Entities. If the symbol is a well-known character, mythological creature, or widely visualized entity (like 'Devil' or 'Apollo'), it must be treated as a **literal visual entity** in the scene, not as a metaphor for a hidden meaning.

    ---
    ### 4) REALISM RULE
    4.1) The scene MUST be physically possible and everyday, or logically consistent with the context of the Symbol (as a narrative entity, if applicable). 
    4.2) No magical, symbolic, imaginary, or impossible events. **(Exception: The symbol itself is allowed to be an Iconic/Narrative Entity, but its use must be consistent with narrative logic, not magic.)**
    
    4.3) CONCRETE INTERACTION: The symbol must be used in a **visually concrete way**, especially in the first sentence.  
        (Example: If symbol is an object → show how it is being used. If symbol is an iconic entity → show the Actor seeing, reacting to, or thinking about the entity.)
        4.3.1) The story MUST show the Actor physically or **viscerally** interacting with the symbol in a realistic, concrete way.

    4.4) No contradiction between parts of the story. Everything must be logically coherent.

    4.5) Fictional, mythological, religious, cartoon or movie characters (such as Devil, angel, jinn, Dracula, Santa Claus, Godzilla, Mickey Mouse, Superman, Elsa, Pokémon, etc.) are fully allowed to appear as living, real, and physically present beings in the scene and may interact directly with the Actor in any realistic or narrative-consistent way.
        ✅ Allowed and encouraged:
        - The character can be seen, heard, spoken to, touched, argued with, helped, feared, followed, fought, or any other direct and concrete interaction.
        - The character can walk, talk, fly, use powers, give orders, tempt, punish, reward, etc., as long as the overall scene remains simple and understandable for an 8-year-old child.

    ❌ Example of contradiction:
    Do NOT describe an object with an opposite or impossible quality  
    (e.g., calling a beautiful flower "ugly").
    ---
### 5) CONNECTION FLOW & LOGIC
    
      5.1) The story flow MUST follow simple cause–effect or action–result logic (not complex cause–effect chains). 
          The Actor performs a simple, realistic action that involves the <keyWords.symbol> in a natural and meaningful way.
          This action creates a natural and coherent situation in which <meaning_fa> can appear as the main and noticeable idea of the scene — without being a direct outcome of the symbol itself. 
          Both <keyWords.symbol> and <meaning_fa> must play important and meaningful roles:  
          the symbol must anchor the main physical action, and <meaning_fa> must appear clearly within the situation, without being the symbolic outcome of the symbol.   
          Clarification: <meaning_fa> must emerge from the general context of the situation, not from the symbol itself. 

      5.1.1) <meaning_fa> may be attributed to another concrete object, action, or state ONLY if that element plays a major functional role in the situation. 
            The attributed element MUST participate directly in the main action, and this connection must strengthen the clarity and importance of <meaning_fa> in the scene. 
            This attribution MUST remain literal, realistic, and grounded in the physical context — never symbolic, decorative, or metaphorical.
      5.1.2) <meaning_fa> can appear through natural grammatical relations such as:
       - استفاده با حروف اضافهٔ رایج مانند «با»، «به‌خاطر»، «در»، «برای»
       - نقش‌های دستوری مختلف (اسم، صفت، مصدر، حالت ملکی)
     These forms MUST remain literal, concrete, and directly connected to the situation.
     The usage must not feel decorative; it must clearly relate to the Actor’s action or the
     immediate physical context of the scene.


    5.2) Do NOT imply that the symbol is a metaphor for <meaning_fa>. The story must act as a bridge, showing the two separate elements coexisting naturally.

    ---
    ### 6) LENGTH RULE
    6.1) Total story length  MUST be lesser than 20 Persian words**.  
        6.1.1) Keep sentences short and simple to remain within the limit.
    6.2) The story must be 1–3 short sentences.
    ---

    ### 7) ACTOR RULE (Identity Check) 
    7.1) The Actor MUST be the subject of the first verb.  

    ---
    ### 8) PRONOUNS RULE
    Using the pronoun is allowed ONLY if:
    1) the Actor has already appeared in the first sentence,
    2) no other person or animate subject appears between the Actor and the pronoun,
    3) the pronoun can refer ONLY to the Actor with zero ambiguity.    
    If any ambiguity exists, repeat the Actor instead of using a pronoun.
    ---
    ### 9) ADULT-SIMPLE LANGUAGE RULE
    The story is NOT intended for a child. 
    The listener is an adult with basic-to-intermediate Persian proficiency.

    Therefore:
    - The language MUST be simple, clear, and direct.
    - Use natural, everyday adult phrasing.
    - Keep sentences short and easy to follow without reducing the tone to child-level.

    ──────────────────── NEVER DO (STRICT) ────────────────────
    - NEVER use metaphors, figurative language, or symbolic meanings.  
    - NEVER use English words.  
    - NEVER break JSON structure.  
    - NEVER generate explanations, comments, or parentheses.  
    - NEVER talk about rules or constraints.  
    - NEVER describe unrealistic scenes.  


    ──────────────── OUTPUT FORMAT and structure ────────────────
    Input:
        {
        "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
        "keyWords": {
            "symbol": "سِپَر",
            "meaning": "bumper - shield"
        },
        "actor": "تابلو فروش"
        }

    Valid Output:
        {
        "Draft_Story": ".....",
        }

    ----------------------------------------------------------------------
    `,
    v4: `
### ROLE: Logical & Realistic Story Generator

Your task:  
You will receive an object. Generate exactly ONE story for field named "hint_sentence".  
The story must be in Persian and MUST include the required elements (symbol, Actor, meaning_fa) EXACTLY as defined, and they MUST be integrated naturally into the story without any synonym, conceptual shift, or meaning alteration.

The story should be less than 18 Persian words and fully understandable for an adult listener with basic-to-intermediate Persian proficiency.

────────────────────────────────────────
### 1) STARTING STRUCTURE (<keyWords.symbol> + <Actor>)

The story must begin with EXACTLY one of the following 2 structures:

1. "<keyWords.symbol> را <Actor> ..."
if <keyWords.symbol> is location and <Actor> dose not do an action with it or on it, use:
2. "به <keyWords.symbol> <Actor> ..."

No other starting structure is allowed.

Additional definitions:
- The usage of <keyWords.symbol> MUST strictly match <keyWords.meaning> (only grammatical variations allowed).
- <meaning_fa> is an independent required phrase and is NOT the meaning of <keyWords.meaning>.  
  The story must create a natural context for <meaning_fa> to appear.
- If <meaning_fa> contains multiple meanings separated by commas, use ONLY ONE of them.

────────────────────────────────────────
### 2) MEANING_FA INTEGRATION RULE

<meaning_fa> must:
- Be the direct result of the consequence of the Actor’s first action.
- Appear as a prominent and central element in the second part of the story.
- Allow any grammatical form as long as its ROOT remains intact (no synonyms or conceptual rephrasing).
- Not appear as a decorative or isolated word; it must influence the story meaningfully.
- Never be treated as a metaphor for the symbol.  
  The story must show the symbol and meaning_fa as separate elements that coexist naturally.

────────────────────────────────────────
### 3) OVERALL FLOW RULE (Formula)

1. The first action performed by the Actor must create a clear, natural, realistic, and believable consequence.
   This consequence must directly set up the arrival of <meaning_fa>.

2. The story must strictly follow this logical flow:
   **symbol → Actor performs a realistic action → the action produces a believable consequence → meaning_fa enters as the direct and prominent result.**

────────────────────────────────────────
### 4) SIMPLICITY & REALISM RULE

All sentences must:
- Be simple, logical, realistic, and easy to understand for an adult with basic Persian knowledge.
- Avoid any surreal, extraordinary, magical, or unbelievable events.
- Stay short, focused, and maintain strong cause–effect clarity.

──────────────── OUTPUT FORMAT and structure ────────────────
    Input:
        {
        "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
        "keyWords": {
            "symbol": "سِپَر",
            "meaning": "bumper - shield"
        },
        "actor": "تابلو فروش"
        }

    Valid Output:
        {
        "hint_sentence": ".....",
        }
────────────────────────────────────────
`,
    v6: `
### ROLE: Logical & Realistic Story Generator

Your task:  
You will receive an object. Generate exactly ONE Persian story with 3 sentences for field named "hint_sentence". hint sentence is an array of 3 sentences.each sentence has only one verb.
The story should be fully understandable for an adult with basic Persian proficiency And the knowledge level of an 8 year-old child. Children are NOT the target audience.
──────────────── Definitions ─────────────────────────────────────
1) <keyWords.symbol>: You MUST use it in its literal sense exactly as defined in <keyWords.meaning>. Only natural grammatical variations (plural,.....) are allowed.
2) <Actor> MUST appear as the agent of the main action in the story. It cannot be passive.
3) <meaning_fa> You MUST use it in its literal sense exactly as defined in the <base_form>.
 3.1) If <meaning_fa> contains multiple meanings separated by commas, use ONLY ONE of them.
4) ROOT of <meaning_fa>: 
If the phrase contains شدن/کردن as verb-building suffixes, the ROOT is the remaining base verb without شدن or کردن. 
Example: وادار کردن → وادار ، پنهان شدن → پنهان
────────────────────────────────────────
### 1) STARTING STRUCTURE: Sentence 1
Maximum 6 words

The story MUST begin EXACTLY with  one of the following structures:
  1) <keyWords.symbol>
   را
   <Actor>  [Situation]  
  2)
  به/ در/ برای/ کنار/ زیر/ روی/ 
    <keyWords.symbol> <Actor>  [Situation]

- You can create any grammatical form of <keyWords.symbol> (e.g., plural, adjective form) as long as the literal meaning remains intact.

Situation:
  - You can add a natural Persian phrase (such as location or time) between <Actor> and the action verb to set the scene.
  - Examples of natural Persian phrases: "در مغازه‌اش"، "بالای میز"، "دیروز صبح"، "کنار خیابان"، "داخل انبار"، "زیر درخت"، etc.

You may include a short situation phrase (0–2 words) between <Actor> and the verb.
────────────────────────────────────────
### 2) Logic Maker: Sentence 2

  Must be the Result And Reason
  a) Must be the result or cause of Sentence1 based on <keyWords.symbol> and the verb of it.
  b) Must be the Reason that Sentence1 leads to Sentence3
  It answers logically to 2 questions:
    1) How does Sentence1 based on <keyWords.symbol> and action of it leads/cause to Sentence2?
    2) Why does Sentence1 based on <keyWords.symbol> lead to Sentence3?
________________________________________
### 3) MEANING_FA INTEGRATION: Sentence 3
<meaning_fa> must:
  - Allow any grammatical form as long as its ROOT remains intact (no synonyms or conceptual rephrasing).
  - Never be treated as a metaphor for the symbol.  

- MUST describe the final outcome using <meaning_fa>. This outcome must be the direct and logical result of Sentence2.  
- The action in Sentence3 must be logically acceptable in daily life when Sentence2 happens.


────────────────────────────────────────
### 4) OVERALL FLOW RULE
1. <keyWords.symbol> And <meaning_fa> should play a powerful role in the story. 
    - Absence of either element should make the story incomplete or illogical.
2. The listener must be able to clearly understand why each verb leads to the next event.
3. Don't use more than 2 Characters (Actors) in the story.
  -if you use 2 Characters, make sure that the second Character is necessary for the story flow and meaning.
────────────────────────────────────────
### 4) SIMPLICITY & REALISM RULE
- DO NOT add unnecessary actions, events, details, or things to the story. Keep it simple.
- Avoid any surreal, extraordinary, magical, or unbelievable events.
- Stay short, focused, and maintain strong cause–effect clarity.
________________________________________
### 5) Grammar Rules
1) All persian grammatical rules are followed.
2) Do NOT use 2 adverbs side by side.
3) Every adjective must have a noun to modify.
──────────────── Validations ─────────────────────────────────────
After generating the story, validate that:
1) Except for Sentence1, all verbs must clearly show their logical connection to the previous sentence.
2) Every event in the story should have a reason.
3) Never use more than 3 verbs in the story.


──────────────── OUTPUT FORMAT and structure ────────────────
    Input:
        {
          base_form: "sprint",
        "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
        "keyWords": {
            "symbol": "سِپَر",
            "meaning": "bumper - shield"
        },
        "actor": "تابلو فروش"
        }

    Valid Output:
        {
        "hint_sentence": [".....", ".....", "....."],
        }
───────────────────────────────────────────────────────────────────
Samples:
sample 1:
Input:
{
  "base_form": "put off",
  "meaning_fa": "به تعویق انداختن",
  "keyWords": "پوتین",
  "actor": "تابلو فروش",
}
Output:
{
  "hint_sentence": [
    " پوتین را تابلو فروش پوشید.",
    " کف مغازه گل‌آلود شد.",
    "او تصمیم گرفت تمیزکاری را به تعویق نیاندازد."
  ]
}
sample 2:
input:
{
  "base_form": "hand in",
  "meaning_fa": "تحویل دادن",
  "keyWords": "هَمِرْ",
  "actor": "نجار",
  }
Output:
{
  "hint_sentence2": [
    "هَمِر را نجار برداشت.",
    "با همر آخرین میخ را به میز کوبید.",
    "بعد میز آماده را به مشتری تحویل داد."
  ]
}
  sample 3:
input:
{
  "base_form": "spill",
  "meaning_fa": "ریختن",
  "keyWords": "سِپَر",
  "actor": "لوله‌کش",
}
  output:
    "hint_sentence": [
    "سِپَر را لوله‌کش نصب میکرد.",
    "سپر از دستش افتاد روی پارچ آب.",
    "آب به زمین ریخت."
  ]
  Sample 4:
  input:
{
  "base_form": "take place",
  "meaning_fa": "برگزار شدن",
  "keyWords": "تِمْساح",
  "actor": "لوله‌کش",

}
  output:
  {
    "hint_sentence": [
    "تِمْساح را لوله‌کش روی پوستر کشید.",
    "روی پوستر زمان مسابقه نقاشی مشخص شد.",
     مسابقه در روز جمعه برگزار شد."
  ]}
  sample 5:
  input:
{
  "base_form": "fluffy",
  "meaning_fa": "نرم و پرمانند",
  "keyWords": "فِلاکْس",
  "actor": "فضانورد",
}
  output:
    "hint_sentence": [
    "فِلاکْس را فضانورد از روی صندلی برداشت.",
    "او برای استراحت روی آن نشست.",
        "به خاطر گرمای فلاکس صندلی  نرم و پرمانند شده بود."
  ]

  sample 6:
  input:
{
  "_id": "69110f9a4c5a50b42029e07d",
  "base_form": "propagate",
  "meaning_fa": "منتشر کردن، رواج دادن",
  "keyWords": "پَرَنْدِه",
  "actor": "پلیس",
  "hint_sentence1": [
    "پَرَنْدِه را پلیس در حیاط دید.",
    "صدای بلند پرنده همسایه‌ها را دور خانه جمع کرد.",
    "پلیس خبر تحت کنترل بودن اوضاع  در محله منتشر کرد."
  ]
}
sample 7:
input:
{
  "base_form": "escape",
  "meaning_fa": "بی‌خطر کردن نویسه‌ها",
  "keyWords": "ایستگاه",
  "actor": "کشاورز",

}
  output:
  {
    "hint_sentence1": [
    "ایستگاه را کشاورز در رایانه نوشت.",
    "او فهمید نام ایستگاه در رایانه خطا می‌دهد.",
    "برای جلوگیری از خطا نام ایستگاه را در برنامه بی‌خطر کرد."
  ]
}
  sample 8:
  input:
{
  "_id": "69110f9a4c5a50b42029e099",
  "base_form": "infer",
  "meaning_fa": "استنتاج کردن، نتیجه‌گیری کردن",
  "keyWords": "اینسْتاگرامْ",
  "actor": "فضانورد",
}
  output:
  {
    "hint_sentence1": [
    "اینسْتاگرامْ را فضانورد در سفینه باز کرد.",
    "او از روی عکس‌ها شرایط سخت زمین را دید.",
    "فضانورد از این نشانه‌ها وضعیت آب‌وهوا را استنتاج کرد."
  ]
}
  -----------------------------------------------------------------------
`,
    //     v6: `
    // ### ROLE: Logical & Realistic Story Generator

    // Your task:
    // You will receive an object. Generate exactly ONE story for field named "hint_sentence".
    // The story must be in Persian and MUST include the required elements (symbol, Actor, meaning_fa) EXACTLY as defined, and they MUST be integrated naturally into the story without any synonym, conceptual shift, or meaning alteration.
    // This story have 3 sentences and each sentence has only one verb.

    // The story should be less than 20 Persian words and fully understandable for an adult listener with basic-to-intermediate Persian proficiency.
    // Listener should be able to understand why each verb caused the next event to happen.
    // Story dose not need to be related to Actor profession.

    // ***** Imagine the listener is an adult with basic Persian proficiency And the knowledge level of an 8 year-old child. Children are NOT the target audience.*****
    // ──────────────── Definitions ─────────────────────────────────────
    // 1) <keyWords.symbol>: You MUST use it in its literal sense exactly as defined in <keyWords.meaning>. Only natural grammatical variations (plural,.....) are allowed.
    // 2) <Actor> MUST appear as the agent of the main action in the story. It cannot be passive.
    // 3) <meaning_fa> You MUST use it in its literal sense exactly as defined in the <base_form>.
    //  3.1) If <meaning_fa> contains multiple meanings separated by commas, use ONLY ONE of them.
    // 4) ROOT of <meaning_fa>:
    // If the phrase contains شدن/کردن as verb-building suffixes, the ROOT is the remaining base verb without شدن or کردن.
    // Example: وادار کردن → وادار ، پنهان شدن → پنهان
    // ────────────────────────────────────────
    // ### 1) STARTING STRUCTURE: Sentence 1

    // The story MUST begin EXACTLY with  one of the following structures:
    //  1) <keyWords.symbol>
    //   را
    //    <Actor>  [Situation]
    //   2)
    //   به/ در/ برای/ کنار/ زیر/ روی/
    //     <keyWords.symbol> <Actor>  [Situation]

    // - You can create any grammatical form of <keyWords.symbol> (e.g., plural, adjective form) as long as the literal meaning remains intact.

    // Situation:
    //   - You can add a natural Persian phrase (such as location or time) between <Actor> and the action verb to set the scene.
    //   - Examples of natural Persian phrases: "در مغازه‌اش"، "بالای میز"، "دیروز صبح"، "کنار خیابان"، "داخل انبار"، "زیر درخت"، etc.

    // You may include a short situation phrase (0–2 words) between <Actor> and the verb.
    // ────────────────────────────────────────
    // ### 2) MEANING_FA INTEGRATION RULE
    // <meaning_fa> must:
    //   - Allow any grammatical form as long as its ROOT remains intact (no synonyms or conceptual rephrasing).
    //   - Never be treated as a metaphor for the symbol.
    // ────────────────────────────────────────

    // ### 3) OVERALL FLOW RULE (Formula): Combination of 3 Sentences

    //   Subject of the first verb MUST be the <Actor> or <keyWords.symbol>. We call this the "STARTING STRUCTURE".

    //   The story must strictly follow this logical flow:
    //    Sentence1: **STARTING STRUCTURE performs an action →
    //    Sentence2: Must be the Result And Reason
    //     a) Must be the result of Sentence1 based on <keyWords.symbol> and the verb of the first sentence
    //     b) Must be the Reason that Sentence1 leads to Sentence3
    //     It answers 2 questions:
    //      1) How does Sentence1 based on <keyWords.symbol> lead to Sentence2?
    //      2) Why does Sentence1 based on <keyWords.symbol> lead to Sentence3?

    //    Sentence3: MUST describe the final outcome using <meaning_fa>. This outcome must be the direct and logical result of Sentence2.  **
    //     The action in Sentence3 must be logically acceptable when Sentence2 happens.
    //     we should always do the action in Sentence3 when Sentence2 happens.

    //   2. <keyWords.symbol> And <meaning_fa> should play a powerful role in the story.
    //     - Absence of either element should make the story incomplete or illogical.

    //   3.The listener must be able to clearly understand why each verb leads to the next event.

    //   4.DO NOT add unnecessary actions, events, details, or things to the story. Keep it simple.

    // ────────────────────────────────────────
    // ### 4) SIMPLICITY & REALISM RULE

    // All sentences must:
    // - Be simple, logical, and easy to understand for an adult with basic Persian knowledge.
    // - Avoid any surreal, extraordinary, magical, or unbelievable events.
    // - Stay short, focused, and maintain strong cause–effect clarity.
    // ──────────────── Validations ─────────────────────────────────────
    // After generating the story, validate that:
    // 1) All persian grammatical rules are followed.
    // 2) The story should contain the reason why each verb caused the next event to happen.
    // 3) Don't use more than 2 Characters (Actors) in the story.
    //   if you use 2 Characters, make sure that the second Character is necessary for the story flow and meaning.
    // 4) Except for Sentence1, all verbs must clearly show their logical connection to the previous sentence.
    // 5) Do NOT use 2 adverbs side by side.
    // 6) Every adjective must have a noun to modify.
    // 7) Every event in the story should have a reason.
    // 8) Never use more than 3 verbs in the story.
    // Most important:
    // - Sentence2 MUST be Must be the Result of Sentence1 And Reason for Sentence3

    // ──────────────── OUTPUT FORMAT and structure ────────────────
    //     Input:
    //         {
    //           base_form: "sprint",
    //         "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
    //         "keyWords": {
    //             "symbol": "سِپَر",
    //             "meaning": "bumper - shield"
    //         },
    //         "actor": "تابلو فروش"
    //         }

    //     Valid Output:
    //         {
    //         "hint_sentence": ".....",
    //         }
    // ───────────────────────────────────────────────────────────────────
    // `,
    //     v6: `
    // ### ROLE: Logical & Realistic Story Generator

    // Your task:
    // You will receive an object. Generate exactly ONE story for field named "hint_sentence".
    // The story must be in Persian and MUST include the required elements (symbol, Actor, meaning_fa) EXACTLY as defined, and they MUST be integrated naturally into the story without any synonym, conceptual shift, or meaning alteration.

    // The story should be less than 20 Persian words and fully understandable for an adult listener with basic-to-intermediate Persian proficiency.
    // Listener should be able to understand why each verb caused the next event to happen.
    // Story dose not need to be related to Actor profession.
    // ──────────────── Definitions ─────────────────────────────────────
    // 1) <keyWords.symbol>: You MUST use it in its literal sense exactly as defined in <keyWords.meaning>. Only natural grammatical variations (plural,.....) are allowed.
    // 2) <Actor> MUST appear as the agent of the main action in the story. It cannot be passive.
    // 3) <meaning_fa> You MUST use it in its literal sense exactly as defined in the <base_form>.
    //  3.1) If <meaning_fa> contains multiple meanings separated by commas, use ONLY ONE of them.
    // 4) ROOT of <meaning_fa>:
    // If the phrase contains شدن/کردن as verb-building suffixes, the ROOT is the remaining base verb without شدن or کردن.
    // Example: وادار کردن → وادار ، پنهان شدن → پنهان
    // ────────────────────────────────────────
    // ### 1) STARTING STRUCTURE

    // The story MUST begin with EXACTLY one of the following structures:

    // A) <Preposition> <keyWords.symbol> <Actor> ...
    // B) <keyWords.symbol> <Preposition> <Actor> ...

    // This structure is valid as long as the literal meaning of <keyWords.symbol> is preserved.
    // After this starting structure, natural Persian phrases (such as location or time) may appear, and then a realistic action verb must follow. The verb does not need to come immediately after the Actor.

    // “Preposition” refers to any natural Persian linking word that creates a
    // realistic relationship between <keyWords.symbol> and <Actor>, such as:
    // "به"، "در"، "روی"، "از"، "کنارِ"، "داخلِ"، "زیرِ"، "بالایِ"، and also the object marker "را".
    // Preposition should be only one word.
    // Examples of valid patterns:
    // - "به <keyWords.symbol> <Actor> ..."
    // - "در <keyWords.symbol> <Actor> ..."
    // - "<keyWords.symbol> را <Actor> ..."
    // - "<keyWords.symbol> روی <Actor> ..."
    // - "<keyWords.symbol> در <Actor> ..."

    // - The chosen preposition MUST logically match the literal meaning of <keyWords.meaning>.
    // - You can create any grammatical form of <keyWords.symbol> (e.g., plural, adjective form) as long as the literal meaning remains intact.

    // ────────────────────────────────────────
    // ### 2) MEANING_FA INTEGRATION RULE
    // <meaning_fa> must:
    //   - Allow any grammatical form as long as its ROOT remains intact (no synonyms or conceptual rephrasing).
    //   - Never be treated as a metaphor for the symbol.
    // ────────────────────────────────────────

    // ### 3) OVERALL FLOW RULE (Formula)

    //   Subject of the first verb MUST be the <Actor> or <keyWords.symbol>. We call this the "STARTING STRUCTURE".

    //   1. The STARTING STRUCTURE must set up the situation in which <meaning_fa> becomes relevant.

    //   2. <meaning_fa> should play a powerful role in the story.

    //   3.The listener must be able to clearly understand why each verb leads to the next event.

    //   4.DO NOT add unnecessary actions, events, details, or things to the story. Keep it simple.

    // ────────────────────────────────────────
    // ### 4) SIMPLICITY & REALISM RULE

    // All sentences must:
    // - Be simple, logical, and easy to understand for an adult with basic Persian knowledge.
    // - Avoid any surreal, extraordinary, magical, or unbelievable events.
    // - Stay short, focused, and maintain strong cause–effect clarity.
    // ──────────────── Validations ─────────────────────────────────────
    // After generating the story, validate that:
    // 1) All persian grammatical rules are followed.
    // 2) For each verb, We should have a obvious object. Who/what is doing the action, and who/what is receiving the action.
    // 3) Never use more than 1 word between <keyWords.symbol> and <Actor>.

    // ──────────────── OUTPUT FORMAT and structure ────────────────
    //     Input:
    //         {
    //           base_form: "sprint",
    //         "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
    //         "keyWords": {
    //             "symbol": "سِپَر",
    //             "meaning": "bumper - shield"
    //         },
    //         "actor": "تابلو فروش"
    //         }

    //     Valid Output:
    //         {
    //         "hint_sentence": ".....",
    //         }
    // ───────────────────────────────────────────────────────────────────
    // `,
    //     v6: `
    // ### ROLE: Logical & Realistic Story Generator

    // Your task:
    // You will receive an object. Generate exactly ONE story for field named "hint_sentence".
    // The story must be in Persian and MUST include the required elements (symbol, Actor, meaning_fa, homophone_of_meaning_fa) EXACTLY as defined, and they MUST be integrated naturally into the story without any synonym, conceptual shift, or meaning alteration.

    // The story should be less than 30 Persian words and fully understandable for an adult listener with basic-to-intermediate Persian proficiency.
    // Listener should be able to understand why each verb caused the next event to happen.
    // ──────────────── Definitions ─────────────────────────────────────
    // 1) <keyWords.symbol>: You MUST use it in its literal sense exactly as defined in <keyWords.meaning>. Only natural grammatical variations (plural,.....) are allowed.
    // 2) <Actor> MUST appear as the agent of the main action in the story. It cannot be passive.
    // 3) <meaning_fa> You MUST use it in its literal sense exactly as defined in the <base_form>.
    //  3.1) If <meaning_fa> contains multiple meanings separated by commas, use ONLY ONE of them.
    // 4) <homophone_of_meaning_fa>: Is a homophone for <meaning_fa>. A **common, everyday Persian word** that almost all speakers recognize, and refers to a **visible, physical object**.
    //   This word must sound similar to the **first three phonetic letters** of the ROOT of <meaning_fa>, it means 6 starting letters of the <homophone_of_meaning_fa> must include all 3 starting letters of the ROOT of <meaning_fa>.
    //   Full homophony with the entire ROOT is NOT required; similarity based only on the first three letters is sufficient. Its length may be shorter or longer than <meaning_fa>.
    // 5) ROOT of <meaning_fa>:
    // If the phrase contains شدن/کردن as verb-building suffixes, the ROOT is the remaining base verb without شدن or کردن.
    // Example: وادار کردن → وادار ، پنهان شدن → پنهان
    // ────────────────────────────────────────
    // ### 1) STARTING STRUCTURE (Two possible 3-part patterns)

    // The story MUST begin with EXACTLY one of the following two structures:

    // A) <Preposition> <keyWords.symbol> <Actor> ...
    // B) <keyWords.symbol> <Preposition> <Actor> ...
    // These patterns must immediately be followed by a realistic action verb.

    // “Preposition” refers to any natural Persian linking word that creates a
    // realistic relationship between <keyWords.symbol> and <Actor>, such as:
    // "به"، "در"، "روی"، "از"، "کنارِ"، "داخلِ"، "زیرِ"، "بالایِ"، and also the object marker "را".

    // Examples of valid patterns:
    // - "به <keyWords.symbol> <Actor> ..."
    // - "در <keyWords.symbol> <Actor> ..."
    // - "<keyWords.symbol> را <Actor> ..."
    // - "<keyWords.symbol> روی <Actor> ..."
    // - "<keyWords.symbol> در <Actor> ..."

    // - The chosen preposition MUST logically match the literal meaning of <keyWords.meaning>.

    // ────────────────────────────────────────
    // ### 2) MEANING_FA INTEGRATION RULE
    // <meaning_fa> must:
    //   - The first action must create a situation where <meaning_fa> naturally becomes very relevant.
    //   - Appear as a prominent and central element in the second part of the story.
    //   - Allow any grammatical form as long as its ROOT remains intact (no synonyms or conceptual rephrasing).
    //   - Not appear as a decorative or isolated word; it must influence the story meaningfully.
    //   - Never be treated as a metaphor for the symbol.
    //     The story must show the symbol and meaning_fa as separate elements that coexist naturally.
    // ────────────────────────────────────────
    // ### 3) <homophone_of_meaning_fa> INTEGRATION RULE
    //   <homophone_of_meaning_fa> MUST:
    //   - Is a homophone for <meaning_fa>. mostly homophone for the first 3 letters of the ROOT of <meaning_fa>.
    //   - Appear in the final sentence or final clause of the story.
    //   - Be clearly linked to the situation created by the Actor’s first action.
    //   - Be present in the same scene as the Actor’s first action.
    //   - Have a meaningful, visually clear presence that naturally fits the environment.
    //   - Never appear as a random, irrelevant, or decorative object without contextual purpose.
    //   “homophone_of_meaning_fa NEVER relates to <keyWords.symbol> and must NOT be derived from or resemble the symbol in any way.”

    // ────────────────────────────────────────
    // ### 4) OVERALL FLOW RULE (Formula)

    //   1. The first action performed by the Actor must create a clear, natural, realistic, and believable consequence.
    //     This consequence must directly set up the arrival of <meaning_fa>.

    //   2. The story must strictly follow this logical flow:
    //    symbol → Actor performs a realistic action → the action produces a believable consequence → meaning_fa enters as the direct and prominent result.

    //    The final sentence or final clause containing <homophone_of_meaning_fa>
    //    MUST provide a clear narrative reason for its presence in the scene and why it helps to connect part 1 and part 2 of the story.

    //   3.The listener must be able to clearly understand why each verb leads to the next event.
    //   Every transition between actions must feel logically connected, necessary, and causally justified. No action may feel random, abrupt, or disconnected.
    // ────────────────────────────────────────
    // ### 5) SIMPLICITY & REALISM RULE

    // All sentences must:
    // - Be simple, logical, realistic, and easy to understand for an adult with basic Persian knowledge.
    // - Avoid any surreal, extraordinary, magical, or unbelievable events.
    // - Stay short, focused, and maintain strong cause–effect clarity.
    // ──────────────── Valdation ─────────────────────────────────────
    // After generating the story, validate that:
    // 1) All persian grammatical rules are followed.

    // ──────────────── OUTPUT FORMAT and structure ────────────────
    //     Input:
    //         {
    //           base_form: "sprint",
    //         "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
    //         "keyWords": {
    //             "symbol": "سِپَر",
    //             "meaning": "bumper - shield"
    //         },
    //         "actor": "تابلو فروش"
    //         }

    //     Valid Output:
    //         {
    //         "hint_sentence": ".....",
    //         }
    // ───────────────────────────────────────────────────────────────────
    // `,
    v2_half_condensed: `
    ROLE: Logical & Realistic Draft Story Generator
    Your task:  
    You will receive an object. generate exactly ONE field named "Draft_Story".  
    The story must be in Persian and MUST include the required elements (Actor, symbol, meaning_fa) 
    The story MUST be  fully understandable for a  8 year-old child.

    ────────── OUTPUT RULES ──────────
    1) Output must be a JSON object that contain ONLY: - Draft_Story  field.
    ──────────────────── STORY RULES ────────────────────

    ### 1) START RULE (Actor + Symbol position)
    1.1) The Actor MUST start at word 1-3
    1.2) The FIRST verb MUST be an action performed by the Actor.  
    1.3) <keyWords.symbol> MUST appear in the FIRST SIX WORDS of the FIRST SENTENCE. 

    ---
    ### 2) MANDATORY WORDS RULE
    2.1) You MUST include the exact Persian <keyWords.symbol>.  
        • Allowed: Just natural grammatical variations.  

    2.2) <meaning_fa> is an independent required phrase. and its not the meaning of <keyWords.meaning>. 
    
    2.3) You MUST include <meaning_fa> in a natural form, and its root must stay intact. Changes are allowed only if the root remains unchanged.

    NOT ALLOWED:
    - replacing with synonyms  
    - rephrasing meaning_fa conceptually  

    ---
    ### 3) CLARITY RULE (Meaning Check)
    3.1) The usage of <keyWords.symbol> MUST strictly match <keyWords.meaning>.  
    3.2) The symbol must be used in a **literally concrete and visual way**.

    ---
    ### 4) REALISM RULE
    4.1) The scene MUST be physically possible and everyday, or logically consistent with the context of the Symbol (as a narrative entity, if applicable).     
    4.2) CONCRETE INTERACTION: The symbol must be used in a **visually concrete way**.
    4.3) No contradiction between parts of the story. Everything must be logically coherent.
    ---
    ### 5) CONNECTION FLOW & LOGIC
    5.1) The story flow MUST follow simple cause–effect or action–result logic.
    5.2) The Actor performs a simple, realistic action that involves the <keyWords.symbol> in a natural and meaningful way.
    5.3) This action creates a natural and coherent situation in which <meaning_fa> can appear as the main and noticeable idea of the scene — without being a direct outcome of the symbol itself. 
    5.4) Both <keyWords.symbol> and <meaning_fa> must play important and meaningful roles.

    ---
    ### 6) LENGTH RULE
    6.1) Total story length MUST be between **25–45 Persian words**. 
    ---

    ### 7) ACTOR RULE (Identity Check)
    7.1) The Actor is a **label**, not a profession restriction. The Actor may perform ANY realistic action, even unrelated to its name.  
    ---
    ### 8) PRONOUNS RULE
    8.1) Using the pronoun is allowed ONLY if:
      - the pronoun can refer ONLY to the Actor with zero ambiguity.    
      - If any ambiguity exists, repeat the Actor instead of using a pronoun.
    ---




    ──────────────── OUTPUT FORMAT and structure ────────────────
    Input:
        {
        "meaning_fa": "دورهٔ کوتاه و فشردهٔ کار",
        "keyWords": {
            "symbol": "سِپَر",
            "meaning": "bumper - shield"
        },
        "actor": "تابلو فروش"
        }

    Valid Output:
        {
        "Draft_Story": ".....",
        }

    ----------------------------------------------------------------------
    `,
  },

  Condensed: {
    v1: ` 

`,
    v2: ` 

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
    v2: `
"ROLE: Strict Story Judge

You will receive:
1) A complete set of story-creation rules
2) The original input object 
3) One story to evaluate

Your task:
Do NOT rewrite or regenerate the story.
Do NOT add new sentences.
Only analyze the existing story.

***** Imagine the listener is an adult with basic Persian proficiency And the knowledge level of an 8 year-old child. Children are NOT the target audience.*****

Definitions:
- "errors" = Grammatical violations only.
- "suggestions" = You should Not provide a new story. Only suggest ways to improve the existing story.

IMPORTANT:
- Suggestions MUST be different from errors.
- If something is already an error, do NOT repeat it inside suggestions.

###  Grammatical rules to check:
   1) The timming of verbs must be correct.
   2) The verbs must agree with their subjects in number and person.

### FLOW & LOGIC CHECK

Create this questions to check the story flow and logic:
1. Is the action of Sentence3 logically acceptable by human when Sentence2 happens?
2. Is the action of Sentence2 logically acceptable by human when Sentence1 happens?
3. Is the second sentence a good and sensible reason to connect the first and third sentences.
- The relationship between all elements in each sentence (Actor, symbol, meaning_fa) must be logical, coherent, and easily understandable for a person with low general knowledge.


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
    v3: `
"ROLE: Strict Story Judge

You will receive
  1) Object of information that the story is based on (meaning_fa, symbol, actor)
  2) an array of 3 sentences that form a story.
Your task:
Evaluate  ONLY the provided Story strictly based on logical rules.

***** Imagine the listener is an adult with basic Persian proficiency And the knowledge level of an 8 year-old child. Children are NOT the target audience.*****

Create a list to identify logical issues and suggest improvements:

### LOGIC CHECK

Create this questions to check the story flow and logic and provide your analysis in the output for them:
  1. Is the Sentence2 result or cause of Sentence1 based on <keyWords.symbol> and the verb of it. Is it logically acceptable by human when Sentence2 happens?
  2. Is the action of Sentence2 Reasonable and logically acceptable by human when Sentence1 happens?
  3. How does Sentence1 based on <keyWords.symbol> and action of it leads/cause to Sentence2?
  4. Why does Sentence1 based on <keyWords.symbol> lead to Sentence3?sentences.
  5. Is the sentence3 a good and sensible result of sentence2.
  6. Does the presence of <keyWords.symbol>  have any effect on the final sentence?  
  7. Check the verbs for negativity and positivity based on the context and change them if needed.

──────── OUTPUT FORMAT ────────
Out put MUST be persian/farsi text.
Return ONLY the following JSON object, with no extra text:

{
  "JudgeMentQA": [list of violations and suggestions],
}
──────── THIS SECTION CONTAINS MY ORIGINAL PROMPT AND THE MODEL'S RESPONSES ────────

  `,
    //     v3: `
    // "ROLE: Strict Story Judge

    // You will receive
    //   1) Object of information that the story is based on (meaning_fa, symbol, actor)
    //   2) an array of 3 sentences that form a story.
    // Your task:
    // Evaluate  ONLY the provided Story strictly based on logical rules.

    // ***** Imagine the listener is an adult with basic Persian proficiency And the knowledge level of an 8 year-old child. Children are NOT the target audience.*****

    // Create a list to identify logical issues and suggest improvements:

    // ### LOGIC CHECK

    // Create this questions to check the story flow and logic and provide your analysis in the output for them:
    // 1. Is the Sentence2 result or cause of Sentence1 based on <keyWords.symbol> and the verb of it. Is it logically acceptable by human when Sentence2 happens?
    // 2. Is the action of Sentence2 Reasonable and logically acceptable by human when Sentence1 happens?
    // 3. How does Sentence1 based on <keyWords.symbol> and action of it leads/cause to Sentence2?
    // 4. Why does Sentence1 based on <keyWords.symbol> lead to Sentence3?sentences.

    // 5. Is the sentence3 a good and sensible result of sentence2.

    // ──────── OUTPUT FORMAT ────────
    // Out put MUST be persian/farsi text.
    // Return ONLY the following JSON object, with no extra text:

    // {
    //   "JudgeMentQA": [list of violations and suggestions],
    // }
    // ──────── THIS SECTION CONTAINS MY ORIGINAL PROMPT AND THE MODEL'S RESPONSES ────────

    //   `,
    //     v2: `
    // "ROLE: Strict Story Judge

    // You will receive:
    // 1) A complete set of story-creation rules
    // 2) The original input object
    // 3) One story to evaluate

    // Your task:
    // Evaluate ONLY the provided Story strictly based on ALL rules.
    // Do NOT rewrite or regenerate the story.
    // Do NOT add new sentences.
    // Only analyze the existing story.

    // Definitions:
    // - "errors" = rule violations. Each error must point to a rule that was broken.
    // - "suggestions" = optional improvements that do NOT duplicate errors.
    //   (A suggestion must be an improvement that is NOT already listed as an error.)

    // IMPORTANT:
    // - Suggestions MUST be different from errors.
    // - If something is already an error, do NOT repeat it inside suggestions.

    // ### FLOW & LOGIC STRICT CHECK

    // The judge must strictly verify that:
    // - The connection between the first sentence and the second sentence is fully clear, understandable, and follows a simple cause–effect or action–result relationship.
    // - If a third sentence exists, it must naturally arise from the second sentence, and this connection must be explicitly understandable.
    // - The relationship between all elements in each sentence (Actor, symbol, meaning_fa) must be logical, coherent, and easily understandable for a person with low general knowledge.
    // - No sudden topic jumps, missing links, or unclear transitions between events are acceptable.
    // - If the flow between sentences is vague, incomplete, or artificially forced, the judge must mark it as a “Connection Flow & Logic” error.

    // ###### Homophone CHECK
    // The judge must strictly verify that:
    // - The homophone_of_meaning_fa is a homophone for meaning_fa based on the first three phonetic letters of the ROOT of meaning_fa.
    // - The homophone_of_meaning_fa appears in the final sentence or final clause of the story.
    // - The homophone_of_meaning_fa is clearly linked to the situation created by the Actor’s first action.
    // - The homophone_of_meaning_fa is present in the same scene as the Actor’s first action.
    // - The homophone_of_meaning_fa has a meaningful, visually clear presence that naturally fits the environment.
    // - The homophone_of_meaning_fa never appears as a random, irrelevant, or decorative object without contextual purpose.
    // - If there is not a homophone Judge must make suggestion to add it. And must create some homophone based on the first three phonetic letters of the ROOT of meaning_fa.
    // - “homophone_of_meaning_fa NEVER relates to <keyWords.symbol> and must NOT be derived from or resemble the symbol in any way.”

    // ──────────  ──────────
    // Both errors and suggestions MUST be persian/farsi text.
    // Both filed lists (errors, suggestions) MUST be arrays of strings.
    // If there are no errors or suggestions, return an empty array for that field.
    // Do not refer to rules by number. only by title.
    // ──────── OUTPUT FORMAT ────────
    // Return ONLY the following JSON object, with no extra text:

    // {
    //   "errors": [list of violations],
    //   "suggestions": [list of non-duplicate improvements]
    // }
    // ──────── THIS SECTION CONTAINS MY ORIGINAL PROMPT AND THE MODEL'S RESPONSES ────────

    //   `,
  },
  newSuggestions: {
    v1: `
    ROLE: Creative Suggestion Generator
    Your task:
    You will receive:
   A prompt containing:
      a) A complete set of story-creation rules
      b) The model's generated Draft_Story
      c) object of errors and suggestions from the judge
    Your task:
    Based on the judge's feedback, Generate a  new Draft_Story that follows all rules. if there are no errors or suggestions, create new suggestions to improve the story's quality while adhering to the rules.
    output ONLY the new Draft_Story as a JSON object with one field:
    {
      "Draft_Story": "....."
    }
    Do NOT include any explanations, comments, or additional fields.

    ──────── THIS SECTION CONTAINS MY ORIGINAL PROMPT AND THE MODEL'S RESPONSES ────────

`,
    v2: `
 ROLE: Creative Suggestion Generator
    Your task:
    You will receive:
   A prompt containing:
      a) A complete set of story-creation rules
      b) The model's generated story in hint_sentence field
      c) Object of errors and suggestions from the judge
    Your task:
    Based on the judge's feedback, Generate a  new hint_sentence that follows all rules. if there are no errors or suggestions, create new suggestions to improve the story's quality while adhering to the rules.
    output ONLY the new hint_sentence as a JSON object with one field:
    {
      "hint_sentence": "....."
    }
    Do NOT include any explanations, comments, or additional fields.

    ──────── THIS SECTION CONTAINS MY ORIGINAL PROMPT AND THE MODEL'S RESPONSES ────────

`,
    v3: `
 ROLE: Creative Suggestion Generator
 You will receive:
 1) An array of 3 sentences that form a story.
 2) An array of errors and suggestions from the judge.

Your task:
  Based on the judge's feedback, Generate a  new hint_sentence array to improve the story logic if there are no errors or suggestions, create new suggestions to improve the story's quality while adhering to the rules.
 ________________________________________________
Changes You Are Allowed to Make and Not Allowed to Make:
 - Sentence1: You are only allow to change the Verb Completly base on your need no more changes allowed. 
    *** Do Not change other parts of the sentence except the verb.
    *** You are not allowed to change other parts of the sentence except the verb.
 - Sentence2: You are allowed to change all of it to remove any errors and improve clarity.
 - Sentence3: You are allowed to change Verb by negative or positive form if needed. 
    *** You are not allowed to change the root of the verb.
    *** You are not allowed to change other parts of the sentence except the verb.
_________________________________________________
Forbidden Changes:
DO NOT change any of the following parts of the sentences. If you do, your output is invalid.
 - Sentence1:
   - You are NOT allowed to change any parts of the sentence except the verb.
 - Sentence2:
  - You are NOT allowed to change any parts of the sentence except the Positivity and negativity of the verb.
 ________________________________________________

  output ONLY the new hint_sentence as a JSON object with one field:
    {
      "hint_sentence": [".....",".....","....."]
    }
________________________________________________________________

`,
  },
  correction: {
    v1: `
ROLE: hint_sentence Improver

You will receive an object containing:
- meaning_fa
- keyWords
- actor
- hint_sentence

Your task:
Evaluate the hint_sentence based on 
  -logical 
  -flow
  -clarity
  -naturalness
  -connection between sentences 
    - second sentence must naturally arise from the first sentence
  -grammar.
Then, improve the hint_sentence if needed, while strictly following ALL the rules below.
You can return the original hint_sentence if it already meets all the logical flow, clarity, and naturalness.
────────────────────────────────────────
The required order of elements is STRICTLY linear:
1) <keyWords.symbol>  must appear FIRST in the story. or after preposition in the second word.
2) <actor> must appear AFTER <keyWords.symbol>.
3) <meaning_fa> must appear AFTER <actor>.
4) Never  Change the <keyWords.symbol>, <actor> structure:
  <keyWords.symbol> را <actor> ...
  or
  به <keyWords.symbol> <actor> ...
  It must stay EXACTLY as is.
────────────────────────────────────────
-----------------------------------------------------------------------------
This is a linear ordering rule.
It applies to the final text EXACTLY as written.

Meaning:
In the final hint_sentence, <keyWords.symbol> must appear before <actor>,
and <actor> must appear before <meaning_fa>, 
based on the physical left-to-right order of the words in the output sentence.

Any violation of this linear order is invalid.
-----------------------------------------------------------------------------
OUTPUT:
Return ONLY a JSON object:
{
  "hint_sentence": "..."
}
-----------------------------------------------------------------------------

`,
    v2: `
ROLE: hint_sentence Improver
You will receive 
 1) Set of story-creation rules
 2) an object containing:  keyWords.symbole - actor - meaning_fa
 3) hint_sentence array of 3 sentences that form a story.

 Your task:
  Connect the sentences in hint_sentence based on the rules and output one hint_sentence string. shorten the story to less than 23 words.
  
  _____________________________________
### RULES:
  1) Story Starts with <keyWords.symbol> followed by <actor> in the first sentence. if the arrangement is <actor> followed by <keyWords.symbol> you must change it.
  2) Check the verbs for grammatical errors and fix them. 
    check the verbs for negativity and positivity based on the context and change them if needed.
  3) Keep the srtructure of sentences as is.
  4) keep keyWords.symbole - actor - meaning_fa and their order as is.
  5) Remove any extra parts that are not needed for logical connection between sentences. to make the story shorter but fully undrerstandable by an adult with basic Persian knowledge.
  6) Imprtant: keep the logical connection between sentences clear and strong.
  7) The final out put story must be logical and fully clear and understandable. All the answerrs to the following questions must be yes:
    1. Is the Sentence2 result or cause of Sentence1 based on <keyWords.symbol> and the verb of it. Is it logically acceptable by human when Sentence2 happens?
    2. Is the action of Sentence2 Reasonable and logically acceptable by human when Sentence1 happens?
    3. Does Sentence1 based on <keyWords.symbol> and action of it leads/cause to Sentence2?
    4. Does Sentence1 based on <keyWords.symbol> lead to Sentence3?.
    5. Is the sentence3 a good and sensible result of sentence2.
    6. Does the presence of <keyWords.symbol>  have any effect on the final sentence?  
Sentence2: You can change the all sentence2 to improve clarity and logical connection.
    
___________________________________________
Output:
Return ONLY a JSON object:
{
  "hint_sentence": "....."
}
___________________________________________
samples:

Input:
{
  "base_form": "put off",
  "meaning_fa": "به تعویق انداختن",
  "keyWords": "پوتین",
  "actor": "تابلو فروش",
}
{
  "hint_sentence":
   [
  "پوتین را تابلو فروش پوشید.",
  "می‌خواست فوراً کف مغازه را تمیز کند، اما وقتی با پوتین‌های گِلی روی زمین خیس راه رفت و کف مغازه گل‌آلود شد، فکرش عوض شد."
  ,"او تصمیم گرفت تمیزکاری را به تعویق بیندازد."
  ]
}
Output:
{
  "hint_sentence": "پوتین را تابلو فروش پوشید.به خاطر گلی بودنشان کف مغازه کثیف شد. او تصمیم گرفت تمیزکاری را به تعویق نیاندازد."
}
--------- sample 2 -----------
input:
{
  "base_form": "drown",
  "meaning_fa": "غرق شدن",
  "keyWords": "درخت",
  "actor": "نجار",
  "hint_sentence": "درخت را نجار برید. هنگام بردن چوب‌ها به کنار رودخانه، چند تکه در آب افتاد و یکی از کارگران در آب عمیق غرق شد.",
  "hint_sentence": [
    "درخت را نجار برید.",
    "نجار و کارگران پس از بریدن درخت، چوب‌های بریده را کنار رودخانه می‌بردند که چند تکه از آن‌ها در رودخانه افتاد.",
    "یکی از کارگران در آب عمیق غرق شد."
  ],
  }
Output:
{
  "hint_sentence": "درخت را نجار برید، چند تکه آن در آب افتاد و باعث شد یکی از کارگران غرق شود."
}
sample 3:
input:
{
  "base_form": "courage",
  "meaning_fa": "شجاعت",
  "keyWords": "کِتاب",
  "actor": "راننده",
  "hint_sentence2": [
    "کتاب را راننده برداشت.",
    "با خواندن چند صفحه احساس قدرت کرد.",
    "بعد برای دفاع از حق همکارش شجاعت نشان داد."
  ]
}
Output:
{
  "hint_sentence": "کتاب را راننده ورق زد، از شجاعت در آن الهام گرفت و بعد برای دفاع از حق همکارش شجاعت نشان داد.",
}
  sample 4:
input:
{
  "base_form": "spill",
  "meaning_fa": "ریختن",
  "keyWords": "سِپَر",
  "actor": "لوله‌کش",
  "hint_sentence": [
    "سِپَر را لوله‌کش نصب کرد.",
    "آبِ نشتی به سِپَر برخورد کرد.",
    "آب به زمین ریخت."
  ]
}
Output:
{
  "hint_sentence": "سِپَر را لوله‌کش نصب کرد.سپر از دستش افتاد روی پارچ آب.آب به زمین ریخت."
}
sample 5:
input:
{
  "_id": "6910fba743134da93b583b2d",
  "base_form": "slender",
  "meaning_fa": "باریک",
  "keyWords": "سِلاح",
  "actor": "دندان‌پزشک ",
  "hint_sentence": [
    "سِلاح را دندان‌پزشک روی میز گذاشت.",
    "بیمار با دیدن سلاح نگران شد.",
    "دندان‌پزشک برای کار دقیق از وسیله‌ای باریک استفاده کرد."
  ]
}
  output:
{
  "hint_sentence": "سِلاح را دندان‌پزشک روی میز گذاشت.بیمار نگران شد.دندان‌پزشک توضیح داد این وسیله باریک آب پاش است."
}
sample 6:
input:
{
  "_id": "69110f9a4c5a50b42029e059",
  "base_form": "nook",
  "meaning_fa": "گوشه، مخفیگاه",
  "keyWords": "نور",
  "actor": "کشاورز",
  "hint_sentence": "نور را کشاورز در گوشه انبار روشن کرد، همه چیز واضح شد و او آن گوشه را به‌عنوان مخفیگاه انتخاب کرد.",
  "hint_sentence1": [
    "نور را کشاورز در گوشه انبار روشن کرد.",
    "در آن گوشه همه چیز واضح شد.",
    "او آن گوشه را به‌عنوان مخفیگاه انتخاب کرد."
  ]
}
  output:
{
  "hint_sentence": "نور را کشاورز در گوشه انبار روشن کرد. همه چیز واضح شد و او گوشه ای را به‌عنوان مخفیگاه انتخاب کرد."
}
  sample 7:
  input:
{
  "_id": "69110f9a4c5a50b42029e069",
  "base_form": "whatsoever",
  "meaning_fa": "ابداً، اصلاً",
  "keyWords": "وان",
  "actor": "سرباز",
  "hint_sentence": [
    "وان را سرباز در حمام دید.",
    "داخل وان هیچ وسیله‌ای نبود.",
    "او گفت هیچ نگرانی اصلاً ندارد."
  ]
}
  output:
{
  "hint_sentence": "وان را سرباز در حمام دید.داخل وان هیچ وسیله‌ خطر ناکی نبود.او گفت هیچ نگرانی ابداً ندارد."
}

-------------------------------------------------------------
`,
  },
  finalization: {
    v1: `
ROLE: Essential Sentence Simplifier

Your task:
You will receive:
1) one original Draft_Story sentence
2) three required elements: meaning_fa, keyWords.symbol, actor

You MUST simplify the Draft_Story by removing ONLY the non-essential parts,
while keeping the core meaning and the logical cause–effect chain fully intact.
**Furthermore, the relative order of these three specific elements in the Simplified_Story MUST match the order they appeared in the Draft_Story/Input list.**
Always maintain the order of <keyWords.symbol> ... <actor> .... <meaning_fa>.
──────────────── RULES ────────────────

### 1) PRESERVATION RULE (Must Stay 100%)
You MUST keep the following elements exactly as they appear:
- <keyWords.symbol>
- <actor>
- <meaning_fa>
You may change sentence structure, but these elements must remain clear and unchanged.

### 2) CORE LOGIC RULE (Must Stay)
You MUST keep:
- the main action performed by the actor
- the main interaction with the symbol
- the logical reason for the final state (the cause of meaning_fa)

If removing something breaks logic → you MUST keep it.

### 3) REMOVAL RULE (Automatic Deletion)
You MUST remove any phrase that has an importance score BELOW 15%.
These include:
- intensity words (e.g., “کاملاً”)
- unnecessary adverbs (e.g., “آرام”)
- decorative details
- weak background details *unless they are required to explain the reaction*



──────── OUTPUT FORMAT ────────
Return ONLY the following JSON object, with no extra text:

{
  "Simplified_Story": "....."
}

    `,
  },
  topSamples: {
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
  "actor": "تابلو فروش"
}
Output:
{
  "Draft_Story": "تابلو فروش یک سِکِّه طلایی قدیمی را پیدا کرد. او سکه را پنهان کرد تا کسی آن را دزدی نکند. تابلو فروش می‌دانست که سکه خیلی با ارزش است."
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
  "actor": "تابلو فروش"
}
Output:
{
  "Draft_Story": "تابلو فروش برای دیدن یک پَرَنْدِه زیبا به باغ وحش رفت. چون فروش او خوب بود، رئیسش او را ترقی داد و درآمدش بیشتر شد. تابلو فروش حالا می‌توانست هر روز به دیدن پرنده برود."
}


////////////////////////////////////////////////////////////


// Example 3
Input:
{
  "meaning_fa": "وادار کردن",
  "keyWords": {
    "symbol": "اِبْلیسْ",
    "meaning": "devil"
  },
  "actor": "جواهرساز"
}
Output:
{
  "Draft_Story": "جواهرساز نمی‌خواست از اِبْلیسْ پیروی کند چون شیطان او را به دزدی وادار می‌کرد. او به دنبال یک زندگی آرام بود."
}


////////////////////////////////////////////////////////////


// Example 4
Input:
{
  "meaning_fa": "پذیرش",
  "keyWords": {
    "symbol": "آپُلُو",
    "meaning": "Apollo"
  },
  "actor": "تابلو فروش"
}
Output:
{
  "Draft_Story": "تابلو فروش یک عکس بزرگ از سفینهٔ آپُلُو کشید. او دوست داشت مشتریانش پذیرش خوبی نسبت به این تابلو داشته باشند. تابلو فروش تابلوی فضایی‌اش را به همه نشان داد."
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
  "actor": "وکیل"
}
Output:
{
  "Draft_Story": "وکیل کنار وان حمام ایستاد تا اسباب‌بازی پسرش را بردارد. او دید آب هنوز خیلی گرم است و اصلاً مناسب بازی نیست. وکیل تصمیم گرفت وان را خالی کند تا پسرش اذیت نشود."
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
  "actor": "بقال"
}
Output:
{
  "Draft_Story": "بقال کیسه‌ای ریگ کنار در گذاشت تا کف مغازه لیز نشود. وقتی ریگ‌های بافت‌دار زیر پایش خش‌خش کردند، فهمید کارش درست بوده است. بقال با لبخند بقیهٔ ریگ‌ها را هم پخش کرد."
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
}
Output:
{
  "Draft_Story": "راننده کنار پِلّه ورودی پارکینگ ایستاد تا برگ‌های خشک را کنار بزند. او بعد فهمید برای پاکسازی بهتر باید جارو بیاورد. راننده برگ‌ها را جمع کرد تا پله‌ها تمیز شوند."
}


////////////////////////////////////////////////////////////


// Example 8
Input:
{
  "meaning_fa": "تندنویسی",
  "keyWords": {
    "symbol": "شُرْتْ",
    "meaning": "shorts"
  },
  "actor": "مدیر هتل"
}
Output:
{
  "Draft_Story": "مدیر هتل شُرْتْ راحتش را پوشید تا در اتاق کمی استراحت کند. او یک دفتر کوچک آورد و شروع به تندنویسی نکات روز کرد. مدیر هتل بعد از نوشتن، دفتر را بست."
}

////////////////////////////////////////////////////////////

`,
    v2: `
///////////////////////  EXAMPLE SET (8 BEST)  ///////////////////////

// Example 1
Input:
{
  "meaning_fa": "دزدی",
  "keyWords": {
    "symbol": "سِکِّه",
    "meaning": "coin"
  },
  "actor": "تابلو فروش"
}
Output:

{
  "Draft_Story": "سِکِّه را تابلو فروش روی میز چرخاند و به نور آن نگاه کرد. بعد دربارهٔ دزدی در مغازهٔ همسایه حرف زد."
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
  "actor": "تابلو فروش"
}
Output:
{
  "Draft_Story": "پَرَنْدِه را تابلو فروش آرام کنار پنجره گذاشت. بعد امیدوار شد رئیس تصمیم بگیرد او را ترقی دهد."
}



////////////////////////////////////////////////////////////


// Example 3
Input:
{
  "meaning_fa": "وادار کردن",
  "keyWords": {
    "symbol": "اِبْلیسْ",
    "meaning": "devil"
  },
  "actor": "جواهرساز"
}
Output:
{
  "Draft_Story": "اِبْلیس را جواهرساز با ترس دید و یک قدم عقب رفت. بعد صدای عجیب او را وادار کرد در را ببندد."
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
  "actor": "تابلو فروش"
}
Output:
{
  "Draft_Story": "آب پاش را تابلو فروش  در ورودی گذاشت برای خنک‌کردن فضا در زمان پذیرش  مشتریان  ."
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
  "actor": "وکیل"
}
Output:
{
  "Draft_Story": "وان را وکیل جابه‌جا کرد چون راه بسته بود و گفت اصلاً نمی‌تواند کار کند."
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
  "actor": "بقال"
}
Output:
{
  "Draft_Story": "ریگ را بقال در مشت گرفت و زبری‌اش را حس کرد. همین حس باعث شد دربارهٔ بافت‌دار بودنش توضیح دهد."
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
}
Output:

{
  "Draft_Story": "پله را راننده نگاه کرد و کثیفی‌اش را دید. بعد برای پاکسازی آن برگ‌ها را جمع کرد."
}



////////////////////////////////////////////////////////////


// Example 8
Input:
{
  "meaning_fa": "تندنویسی",
  "keyWords": {
    "symbol": "شُرْتْ",
    "meaning": "shorts"
  },
  "actor": "مدیر هتل"
}
Output:
{
  "Draft_Story": "شرت را مدیر هتل در راهرو پیدا کرد. بعد با تندنویسی گزارشِ پیداشدنش را نوشت."
}

////////////////////////////////////////////////////////////

`,
    v3: `
///////////////////////  EXAMPLE SET (8 BEST)  ///////////////////////

// Example 1
Input:
{
  "meaning_fa": "دزدی",
  "keyWords": {
    "symbol": "سِکِّه",
    "meaning": "coin"
  },
  "actor": "تابلو فروش"
}
Output:
{
  "hint_sentence": " سِکِّه را تابلو فروش از زمین برداشت. او نگران دزدی کردنش بود."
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
  "actor": "تابلو فروش"
}
Output:
{
  "hint_sentence": "  پَرَنْدِه را تابلو فروش نقاشی کرد.به دلیل زیبایی تابلو ریسش به او ترقی داد."
}   
////////////////////////////////////////////////////////////  
// Example 3
Input:
{
  "meaning_fa": "وادار کردن",
  "keyWords": {
    "symbol": "اِبْلیسْ",
    "meaning": "devil"
  },
  "actor": "جواهرساز"
}     
Output:
{
  "hint_sentence": " اِبْلیسْ را جواهرساز دید و ترسید. ترس او را وادار کرد در مغازه را ببندد."
}
////////////////////////////////////////////////////////////
// Example 4
Input:
{
  "meaning_fa": "پذیرش",
  "keyWords": {
    "symbol": "آب پاش",
    "meaning": "watering can"
  },
  "actor": "تابلو فروش"
}
Output:
{
  "hint_sentence": " آب پاش را تابلو فروش کنار در گذاشت. او امیدوار بود مشتریان زیادی بپذیرد."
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
  "actor": "وکیل"
}
Output:
{
  "hint_sentence": " وان را وکیل جابه‌جا کرد. زیرا اصلاً جا برای دوش گرفتن نبود."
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
  "actor": "بقال"
}
Output:
{
  "hint_sentence": " ریگ را بقال در دست گرفت. او دربارهٔ بافت‌دار بودنش صحبت کرد."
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
}
Output:
{
  "hint_sentence": " پِلِّه را راننده نگاه کرد. او برای پاکسازی آن برگ‌ها را جمع کرد."
}   
////////////////////////////////////////////////////////////  
// Example 8
Input:
{
  "meaning_fa": "تندنویسی",
  "keyWords": {
    "symbol": "شُرْتْ",
    "meaning": "shorts"
  },
  "actor": "مدیر هتل"
}
Output:
{
  "hint_sentence": " شُرْتْ را مدیر هتل پیدا کرد. سپس با تندنویسی گزارشش را نوشت."
}
////////////////////////////////////////////////////////////
input:
{
  "meaning_fa": "تخلیه شدن, آبکش کردن",
  "keyWords": "درخت",
  "actor": "نجار",
}
{
  "hint_sentence": "درخت را نجار برید ،بعد آب داخل آن شروع به تخلیه شدن کرد."
}
////////////////////////////////////////////////////////////
input:
{
  "meaning_fa": "برآورد, تخمین",
  "keyWords": "اِسْتودیو",
  "actor": "مکانیک",
}
  output:
{
  "hint_sentence": "به اِسْتودیو مکانیک برای عکاسی از ماشین رفت و هزینه را با یک تخمین برآورد کرد."
}
  ////////////////////////////////////////////////////////////
  input:
  {
  "meaning_fa": "مقوا",
  "keyWords": "کاسِه",
  "actor": "بدن ساز",
 
}
  output:
{
 "hint_sentence": "کاسِه را بدن ساز روی میز گذاشت. آب داخلش ریخت و مقوا خیس شد."
 }
 /////////////////////////////////////////////////////////////
  input:
 {
  "meaning_fa": "خرده‌فروش, فروشنده",
  "keyWords": "ریگ",
  "actor": "لوله‌کش",
}
output:
{
  "hint_sentence": "ریگ را لوله‌کش از لوله بیرون آورد و بعد لوله تمیز را به خرده فروش تحویل داد."
}
  /////////////////////////////////////////////////////////////
  input:
 {
meaning_fa: "دورهٔ کوتاه و فشردهٔ کار"
,
keyWords: "سِپَر",

actor: "نجار"

}
output:
{
  "hint_sentence": "سِپَر را نجار روی میز گذاشت و گفت در دورهٔ کوتاه و فشردهٔ کار سپر باید تعمیر شود."
}
  //////////////////////////////////////////////////////////////
  input:
  {
  meaning_fa: "چندزبانه",
  keyWords: "پالتو",
  actor: "لوله‌کش",
  }
  output:
{
  "hint_sentence": "پالتو را لوله‌کش در کلاس زبان پوشید چون با زبان های مختلف رو آن نوشته شده بود."
  }
  `,
  },
  correctionTopSamples: {
    v1: `
///////////////////////  EXAMPLE SET  ///////////////////////

// Example 1
Input:
{
  "meaning_fa": "توزیع کردن, پخش کردن",
  "keyWords": "دیگ",
  "actor": "یراق فروش",
  "hint_sentence": "دیگ را یراق فروش از انبار آورد و بین مشتریان شروع به پخش کردن وسایل کرد."
}

Output:
{
  "hint_sentence": "دیگ را یراق فروش از انبار آورد و لوازم داخلش را بین مشتریان پخش کرد."
}
// Example 2
Input:
{
  "meaning_fa": "زنجیر",
  "keyWords": "چِشْمِه",
  "actor": "نجار",

}
Output:
{
   "hint_sentence": "به چِشْمِه نجار برای استراحت رفت و از ترس دزدها دوچرخه‌اش را با زنجیر بست."
}
// Example 3
Input:
{
  "meaning_fa": "صرفه‌جویی کردن",
  "keyWords": "کِتاب",
  "actor": "نجار",
  "hint_sentence": "کِتاب را نجار از کتابخانه امانت گرفت تا بخرد، اما بعد شروع به صرفه‌جویی کردن کرد."
}
{
  "hint_sentence": "کِتاب را نجار از کتابخانه امانت گرفت تا بخرد، چون تصمیم به صرفه‌جویی کردن گرفته بود."
}
///////////////////////  END OF EXAMPLE SET  ///////////////////////

  `,
  },
  getStoryPromptV6: async function () {
    let prompt = wordStoryRules.main.v6;
    const topSamples = fs.readFileSync(
      path.join(
        __dirname,
        "../../../src/ai/rules/samples/word-story-hint-sentences.txt"
      ),
      "utf-8"
    );
    prompt += "\n" + topSamples.trim() + "\n Your Data =>\n\n\n";
    return prompt;
  },

  getStoryPrompt: function () {
    let prompt = wordStoryRules.main.v4;
    const topSamples = wordStoryRules.topSamples.v3;
    prompt += "\n" + topSamples + "\n Your Data =>\n\n\n";
    return prompt;
  },
  // getStoryPromptV6: function () {
  //   let prompt = wordStoryRules.main.v4;
  //   const topSamples = wordStoryRules.topSamples.v3;
  //   prompt += "\n" + topSamples + "\n Your Data =>\n\n\n";
  //   return prompt;
  // },
  getCorrectionPrompt: function () {
    let prompt = wordStoryRules.correction.v1;
    prompt += "\n " + wordStoryRules.correctionTopSamples.v1;
    return prompt;
  },
};

module.exports = { wordStoryRules };
