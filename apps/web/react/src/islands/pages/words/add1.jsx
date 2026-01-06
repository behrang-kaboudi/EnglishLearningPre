import { useState, useEffect, useMemo, useRef } from "react";
import { add1Styles } from "./add1/styles.js";

import Grid from "@mui/material/Grid";

import { prompts } from "./prompts.js";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";

export default function AddWordMain({ who = "hi" }) {
  const [text, setText] = useState("");
  const [meanings, setMeanings] = useState("");
  const [mainWord, setMainWord] = useState("");
  const [concept, setConcept] = useState("");
  const [pos, setPos] = useState("");
  const [phonetic, setPhonetic] = useState("");
  const [sentence, setSentence] = useState("");
  const [sentenceMeaning, setSentenceMeaning] = useState("");
  const [mixedSentence, setMixedSentence] = useState("");
  const [hamAvaSelectedPart, setHamAvaSelectedPart] = useState("");
  const [hamAvaSelectedPart_en, setHamAvaSelectedPart_en] = useState("");
  const [hamAva, setHamAva] = useState("");
  const [hamAva_en, setHamAva_en] = useState("");
  const [actor, setActor] = useState("");
  const [hintSentence, setHintSentence] = useState("");
  const [hintSentenceFa, setHintSentenceFa] = useState("");
  const [comments, setComments] = useState("");
  const [hamAvaSamples_en, setHamAvaSamples_en] = useState("");
  const [hamAvaSamples_fa, setHamAvaSamples_fa] = useState("");
  const hookObj = {
    meanings_fa: { value: meanings, setValue: setMeanings },
    mainWord: { value: mainWord, setValue: setMainWord },
    concept_fa: { value: concept, setValue: setConcept },
    pos: { value: pos, setValue: setPos },
    phonetic: { value: phonetic, setValue: setPhonetic },

    sentence: { value: sentence, setValue: setSentence },
    sentenceMeaning_fa: {
      value: sentenceMeaning,
      setValue: setSentenceMeaning,
    },
    hamAva_fa: { value: hamAva, setValue: setHamAva },
    hamAvaSelectedPart_fa: {
      value: hamAvaSelectedPart,
      setValue: setHamAvaSelectedPart,
    },
    hamAvaSelectedPart_en: {
      value: hamAvaSelectedPart_en,
      setValue: setHamAvaSelectedPart_en,
    },
    hamAva_en: { value: hamAva_en, setValue: setHamAva_en },
    actor: { value: actor, setValue: setActor },
    mixedSentence: { value: mixedSentence, setValue: setMixedSentence },
    hintSentence_en_fa: { value: hintSentence, setValue: setHintSentence },
    hintSentence_fa_fa: { value: hintSentenceFa, setValue: setHintSentenceFa },
  };
  const textFieldRef = useRef(null);

  const generateWordBasePrompt = (e) => {
    let textToCopy = prompts.GenerateBase + "\n" + text;
    setText(textToCopy);
  };
  const insertBase = (e) => {
    let data = getObjectFromFields();
    socket.emit(
      "words",
      {
        signal: "insertBaseWordAdd1",
        data,
      },
      (data) => {
        // setText(data.content);
        if (data.status === "ok") {
          clearFields();
        }
      }
    );
  };
  function doAction(actionName) {
    let data = getObjectFromFields();
    socket.emit(
      "words",
      {
        signal: actionName,
        data,
      },
      (data) => {
        console.log(`[addMain.jsx:182]`, data);
        setText(data.content);
        setJson(data.gptAns);
      }
    );
  }
  function createActionButton(actionName, buttonLabel, color = "primary") {
    return (
      <Button
        variant="contained"
        color={color}
        sx={{ borderRadius: 2 }}
        onClick={() => doAction(actionName)}
      >
        {buttonLabel}
      </Button>
    );
  }
  function getObjectFromFields() {
    let jsonObj = {
      concept_explained: concept,
      base_form: mainWord,
      meanings_fa: meanings,
      pos: pos,
      phonetic_us: phonetic,
      sentence_en: sentence,
      sentence_en_meaning_fa: sentenceMeaning,
      mixed_sentence: mixedSentence,
      hamAva_fa: hamAva,
      hamAvaSelectedPart_fa: hamAvaSelectedPart,
      hamAvaSelectedPart_en: hamAvaSelectedPart_en,
      hamAva_en: hamAva_en,
      actor: actor,
      hint_sentence: hintSentence,
      hint_sentence_fa: hintSentenceFa,
      comments_for_hint: comments,
    };
    return jsonObj;
  }
  function copyJsonToClipboard() {
    let jsonObj = getObjectFromFields();
    let jsonString = JSON.stringify(jsonObj, null, 2);
    navigator.clipboard.writeText(jsonString);
  }
  function setJasonFromClipboard() {
    navigator.clipboard.readText().then((clipText) => {
      const clean = clipText.replace("```json", "").replace("```", "").trim();
      const obj = JSON.parse(clean);
      setJson(obj);
    });
  }
  function setJson(jsonObj) {
    const setters = {
      concept_explained: setConcept,
      base_form: setMainWord,
      meanings_fa: setMeanings,
      pos: setPos,
      phonetic_us: setPhonetic,
      hamAva_fa: setHamAva,
      hamAvaSelectedPart_fa: setHamAvaSelectedPart,
      hamAvaSelectedPart_en: setHamAvaSelectedPart_en,
      hamAva_en: setHamAva_en,
      sentence_en: setSentence,
      sentence_en_meaning_fa: setSentenceMeaning,
      mixed_sentence: setMixedSentence,
      hint_sentence: setHintSentence,
      hint_sentence_fa: setHintSentenceFa,
      actor: setActor,
      comments_for_hint: setComments,
      english_homophones: setHamAvaSamples_en,
      persian_hamAva: setHamAvaSamples_fa,
    };
    for (const key in setters) {
      if (jsonObj[key] !== undefined && jsonObj[key] !== "") {
        setters[key](jsonObj[key]);
      }
    }
  }
  function clearFields() {
    setConcept("");
    setMainWord("");
    setMeanings("");
    setPos("");
    setPhonetic("");
    setSentence("");
    setSentenceMeaning("");
    setMixedSentence("");
    setHamAva("");
    setHamAvaSelectedPart("");
    setHamAva_en("");
    setActor("");
    setHintSentence("");
    setHintSentenceFa("");
    setComments("");
    setHamAvaSamples_en("");
    setHamAvaSamples_fa("");
    setHamAvaSelectedPart_en("");
  }
  function createPart(name, width = "100%") {
    let inputStyle = { width: "100%", fontSize: "1.2rem", marginTop: "8px" };
    if (name.includes("fa")) inputStyle.direction = "rtl";
    return (
      <div style={{ width }}>
        <span style={{ fontWeight: "bold" }}>{name}:</span>
        <input
          type="text"
          value={hookObj[name].value}
          onChange={(e) => hookObj[name].setValue(e.target.value)}
          style={inputStyle}
        />
      </div>
    );
  }

  return (
    <div style={add1Styles.mainDiv}>
      <Stack spacing={3}>
        <div style={{ display: "flex", gap: "1rem" }}>
          <div style={{ ...add1Styles.objEditPart, height: "1000px" }}>
            <div style={{ display: "flex", gap: "1rem" }}>
              {createPart("mainWord")}
              {createPart("meanings_fa")}
              {createPart("hamAvaSelectedPart_en")}
              {createPart("hamAvaSelectedPart_fa")}
            </div>
            <hr />
            <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
              {createPart("phonetic", "40%")}
              {createPart("pos", "20%")}
              {createPart("concept_fa")}
            </div>
            <hr />
            <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
              {createPart("sentence")}
              {createPart("sentenceMeaning_fa")}
            </div>
            <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
              {createPart("mixedSentence")}
            </div>
            <hr />
            <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
              {createPart("hamAva_fa")}
              {createPart("hamAva_en")}
              {createPart("actor")}
            </div>
            {createPart("hintSentence_en_fa")}
            {/* {createPart("hintSentence_fa_fa")} */}
            <div style={{ width: "100%", marginTop: "1rem" }}>
              <span style={{ fontWeight: "bold" }}>Comments:</span>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={3}
                style={{ width: "100%", fontSize: "1.2rem", direction: "rtl" }}
              ></textarea>
            </div>
            <div style={{ width: "100%", marginTop: "1rem" }}>
              <span style={{ fontWeight: "bold" }}>HamAva_en_Samples:</span>
              <textarea
                value={hamAvaSamples_en}
                onChange={(e) => setHamAvaSamples_en(e.target.value)}
                rows={3}
                style={{ width: "100%", fontSize: "1.2rem", direction: "rtl" }}
              ></textarea>
            </div>
            <div style={{ width: "100%", marginTop: "1rem" }}>
              <span style={{ fontWeight: "bold" }}>HamAva_fa_Samples:</span>
              <textarea
                value={hamAvaSamples_fa}
                onChange={(e) => setHamAvaSamples_fa(e.target.value)}
                rows={3}
                style={{ width: "100%", fontSize: "1.2rem", direction: "rtl" }}
              ></textarea>
            </div>
          </div>
          <div style={{ width: "100%" }}>
            <div
              style={{
                direction: "rtl",
                fontSize: "1.4rem",
                lineHeight: "1.5rem",
              }}
            >
              <h4>راهنما:</h4>
              <ul>
                <li>
                  قسمت اول نوشتن لغت معنی و انتخاب قسمت برای هم آوا سازی است .
                  معانی با خط تیره از هم جدا شوندو همینطور قسمتهای هم آوا- اگر
                  جمله با معنی هم داشته باشیم نوشته شود
                </li>
                <li>
                  برای قسمت های هم آوا حتی انگلیسی ها هم اگر نیاز هست جدا شوند
                  با خط تیره و نوشته شوند. اگر برای فیلد ها چیزی نوشته نشود از
                  خود فیلد های اصلی استفاده میشود
                </li>
              </ul>
              <h5>زدن دگمه پرامپت پایه</h5>
              <ul>
                <li>
                  اگر هم آوا های انگلیسی خوب نبود فنوتیک رو به چند قسمت تقسیم
                  کنیم و قرار بدیم. و دوباره دگمه را بزنیم
                </li>
                <li style={{ color: "red" }}>
                  برای اکتور اگر شی است به انسان نسبت بدیم مثلا صاحب سگ یا مدیر
                  کمپانی.
                </li>
                <li>
                  برای اکتور اگر کل کلمه انگلیس هم آواه میده مثل اگر پرنک باشه
                  میشه پرنده نام اون رو بزاریم در غیر این صورت با دو حرف اول سعی
                  کنیم یه شغل یا شخصیت یا حیوان ایجاد کنیم.
                </li>
                <li>
                  هم آوای انگلیسی میتونه خالی باشه اگر اکتور پوشش دهنده کل هست.
                  برای فارسی ها هم چند کلمه میشه گذاشت
                </li>
                <li>
                  برای هم آوا ها حتما اگر داستان از فعل اشتباه استفاده کرده بود
                  داخل پرانتز مفهوم نوششته شود. در نهایت ویرایش داستان توسط
                  خودمان انجام شود
                </li>
              </ul>
            </div>
            <textarea
              ref={textFieldRef}
              style={{ ...add1Styles.objEditPart, height: "200px" }}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <Grid container columns={3} columnSpacing={2} rowSpacing={3}>
              <Grid size={1}>
                <Stack spacing={2}>
                  {createActionButton(
                    "getBasePromptForAdd1",
                    "Get Base Prompt"
                  )}
                  {/* {createActionButton(
                    "getMixSentencesPromptAdd1",
                    "Get Mix Sentences Prompt"
                  )}
                  {createActionButton(
                    "getHamAvaPromptAdd1",
                    "Get HamAva Prompt"
                  )} */}
                  {createActionButton(
                    "getHintSentencePromptAdd1",
                    "Get Hint Sentence Prompt"
                  )}

                  <Button
                    variant="contained"
                    color="secondary"
                    sx={{ borderRadius: 2 }}
                    onClick={insertBase}
                  >
                    Insert Base
                  </Button>
                </Stack>
              </Grid>

              <Grid size={1}>
                <Stack spacing={2}>
                  <Stack spacing={2}>
                    <Button
                      variant="contained"
                      color="success"
                      sx={{ borderRadius: 2 }}
                      onClick={() => {
                        navigator.clipboard.writeText(text);
                      }}
                    >
                      Copy Prompt to Clipboard
                    </Button>
                    <Button
                      variant="contained"
                      color="default"
                      sx={{ borderRadius: 2 }}
                      onClick={clearFields}
                    >
                      Clear Fields
                    </Button>
                    {/* <Button
                      variant="contained"
                      color="success"
                      sx={{ borderRadius: 2 }}
                      onClick={() => {
                        navigator.clipboard.readText().then((clipText) => {
                          setText(clipText);
                        });
                      }}
                    >
                      Paste
                    </Button> */}
                    {/* {createActionButton(
                      "getUnfinishedWords",
                      "Get Unfinished Words"
                    )}
                    {createActionButton("generateAudio", "Generate Audio")}
                    {} */}
                  </Stack>
                </Stack>
              </Grid>
              <Grid size={1}>
                <Stack spacing={2} sx={{ marginTop: "1rem" }}>
                  <Stack spacing={2}>
                    <Button
                      variant="contained"
                      color="success"
                      sx={{ borderRadius: 2 }}
                      onClick={setJasonFromClipboard}
                    >
                      Paste JSON
                    </Button>
                    <Button
                      variant="contained"
                      color="success"
                      sx={{ borderRadius: 2 }}
                      onClick={copyJsonToClipboard}
                    >
                      Copy Json To Clipboard
                    </Button>
                  </Stack>
                </Stack>
              </Grid>
            </Grid>
          </div>
        </div>
      </Stack>
    </div>
  );
}
