const Words = require("../../models/words/word");
const { wordHintStoryRules } = require("../../ai/rules/word-hint-story");
const { gptChat } = require("../../ai/model_runner/gpt");
const { geminiAIChatCache } = require("../../ai/model_runner/gemini");
const { emit } = require("../hub");
async function getManyWordForHintStory(limit = 5) {
  let dbWords = await Words.find({
    hint_sentence: { $in: [null, ""] },
    draft_story_outputs: { $nin: [null, ""] },
  })
    .limit(limit)
    .select("draft_story_outputs")
    .lean();
  if (!dbWords || dbWords.length === 0) return null;
  let wArray = [];
  for (let i = 0; i < dbWords.length; i++) {
    let w = JSON.parse(dbWords[i].draft_story_outputs);
    let wordToSend = {
      _id: dbWords[i]._id,
      base_form: w.base_form,
      data: {
        meaning_fa: w.data.meaning_fa,
        keyWords: { symbol: w.data.keyWords.symbol },
        actor: w.data.actor,
        Draft_Story: w.newSuggestions.gpt.Draft_Story,
      },
    };
    wArray.push(wordToSend);
  }
  return wArray;
}
async function generateHintStoryChat(word) {
  let mainPrompt = wordHintStoryRules.getHintSentenceForSingle();
  let item = JSON.stringify(word.data, null, 2);
  mainPrompt = mainPrompt
    .replaceAll(/\r\n/g, "\n")
    .replaceAll(/[ \t]+$/gm, "")
    .trim();
  let gptAns = await gptChat({
    itemString: item,
    systemPrompt: mainPrompt,
  });
  gptAns = gptAns.replaceAll("```json", "").replaceAll("```", "").trim();

  let judgePrompt = wordHintStoryRules.getJudgementForSingle();
  let geminiPrompt = item + "\n " + gptAns + "\n ";
  let geminiJudge = await geminiAIChatCache({
    itemString: geminiPrompt,
    systemPrompt: judgePrompt,
    cacheName: "judgePromptForHintSentence",
  });

  geminiJudge = geminiJudge
    .replaceAll("```json", "")
    .replaceAll("```", "")
    .trim();

  let newSuggestionPrompt = wordHintStoryRules.generateNewSuggestionPrompt();
  newSuggestionPrompt = newSuggestionPrompt
    .replaceAll(/\r\n/g, "\n")
    .replaceAll(/[ \t]+$/gm, "")
    .trim();
  let gptItem = `${item} ${gptAns} The judgement is:  ${geminiJudge}`;
  let gptNewSuggestion = await gptChat({
    itemString: gptItem,
    systemPrompt: newSuggestionPrompt,
  });
  gptNewSuggestion = gptNewSuggestion
    .replaceAll("```json", "")
    .replaceAll("```", "")
    .trim();
  //   console.log(`[hintStoryFuncs.js:36]`, gptAns, geminiJudge, gptNewSuggestion);
  //   return;
  word.firstAnswers = { gpt: safeParse("gptAns", gptAns, word._id) };
  word.judgement = { gemini: safeParse("geminiJudge", geminiJudge, word._id) };
  word.newSuggestions = {
    gpt: safeParse("gptNewSuggestion", gptNewSuggestion, word._id),
  };

  let aggregatedText = JSON.stringify(word, null, 2);
  await Words.updateOne(
    { _id: word._id },
    {
      hint_sentence_outputs: aggregatedText,
      hint_sentence: word.newSuggestions.gpt.hint_sentence,
    }
  );
  console.log(`[wordStory.js:87]aggregated complete`, word._id);
  return word;
}
function safeParse(label, jsonString, wordId) {
  try {
    return JSON.parse(jsonString);
  } catch (err) {
    console.error(
      `[wordStory.js] JSON parse error in ${label} for word ${wordId}`,
      jsonString,
      err
    );
    throw err;
  }
}

module.exports = {
  getManyWordForHintStory,
  generateHintStoryChat,
};
