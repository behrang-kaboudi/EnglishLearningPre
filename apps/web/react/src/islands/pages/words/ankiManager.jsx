import { useState } from "react";
import {
  structures,
  samples,
  prompts,
  rules,
  getUnfinishedWordsPrompt,
} from "./prompts.js";
import chats from "./chats.js";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import GPTSession from "../../libs/gptSession.js";

function createSession(fieldsArray, lastPart = "") {
  const session = new GPTSession("gpt-5");
  let header = `You are an expert English language assistant helping to create structured data for an English learning application. Your task is to generate a JSON object containing detailed information about the given English word and its Persian meaning. Ensure that the output strictly adheres to the specified structure without any additional commentary or explanation. Rules: The JSON object must include all fields as shown in the example structure. Ensure that the output is valid JSON format. field's rules: main= ${rules.mainRules}.`;
  for (let i = 0; i < fieldsArray.length; i++) {
    header += `\n- ${fieldsArray[i]} = ${rules[fieldsArray[i]]}`;
  }

  session.addSystem(header);
  let samples = ` your sample data to learn from:`;
  for (let i = 0; i < fieldsArray.length; i++) {
    if (samples[fieldsArray[i]]) {
      samples += `\n- ${fieldsArray[i]} = ${samples[fieldsArray[i]]}`;
    }
  }
  session.addUser(samples);
  for (let i = 0; i < fieldsArray.length; i++) {
    let arr = fieldsArray[i] || [];
    console.log(`[addMain.jsx:34]`, arr, chats[fieldsArray[i]]);
    if (chats[fieldsArray[i]]) {
      session.pushBatch(chats[fieldsArray[i]]);
    }
  }
  session.addUser(lastPart);
  return session;
}
export default function AnkiManager({ who = "hi" }) {
  const [text, setText] = useState("");
  const [text2, setText2] = useState("");
  const [clicked, setClicked] = useState(0);

  const generateWordBasePrompt = (e) => {
    let filledArray = ["base_form", "meaning_fa", "sentence_en"];
    let textToCopy = prompts.GenerateWordBase + "\n" + text;
    let session = createSession(filledArray, textToCopy);
    setText(session.formatPromptForChatGPT());

    // setText((pre) => prompts.GenerateWordBase + "\n" + pre);
  };
  const copyToClipboard = (e) => {
    navigator.clipboard.writeText(text);
  };
  const getOtherMeanings = (e) => {
    let data = JSON.parse(text);
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "getOtherMeanings",
          data,
        },
        (data2) => {
          let filledArray = ["base_form", "meaning_fa", "sentence_en"];
          let textToCopy =
            prompts.FindPreviousMeaningsId +
            "\n main input: \n" +
            text +
            "\n database words: \n" +
            JSON.stringify(data2) +
            `
            بدون استثنا  تمام متن های فارسی با اعراب گذاری درست باشد و اعراب گذاری انجام شود
زیرا نرم افزار های تبدیل متن به صوتر دچار مشکل میشوند و پس فارسی نوشتار نرمال انجام نده همه حرف ها اعراب گذاری داشته باشند تمام کلمات و جملات اعراب  کامل داشته باشند.
که در نرم افزار های تبدیل متن به گفتار دچار مشکل نشم. وقتی انجام نمیشه دچار مشکل میشم.
حتی ساکن روی  حروف رو هم بزار . حتی اگر لازم شد ببین ایپا چجوری نوشته شده اعراب گذاری از روی آن انجام شود. اگر تمام خروجی اعراب گذاری نشده باشد کاملا نا معتبر است.
و جواب هیچ ارزشی ندارد.
            `;
          let session = createSession(filledArray, textToCopy);
          setText(session.formatPromptForChatGPT());
        }
      );
    };
    testReq();
  };

  const resetHints = (e) => {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "resetHints",
          data: {},
        },
        (data) => {
          let txt = JSON.stringify(data, null, 2);
          setText2(txt);
        }
      );
    };
    testReq();
  };
  const putInAnki = (e) => {
    let data = JSON.parse(text);
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "putInAnki",
          data,
        },
        (data) => {
          setText2(data);
        }
      );
    };
    testReq();
  };
  const changeDecks = (e) => {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "changeDecks",
          data: {},
        },
        (data) => {
          // setText2(data);
        }
      );
    };
    testReq();
  };

  const getUniqueIds = (e) => {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "getUniqueIds",
          data: {},
        },
        (data) => {
          setText(data);
        }
      );
    };
    testReq();
  };
  const getAllIds = (e) => {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "getAllIds",
          data: {},
        },
        (data) => {
          setText(data);
        }
      );
    };
    testReq();
  };

  return (
    <div style={{ padding: "1rem" }}>
      <Stack spacing={2}>
        <div style={{ display: "flex", gap: "1rem" }}>
          <div style={{ width: "50%" }}>
            <TextField
              multiline
              minRows={18}
              maxRows={18}
              fullWidth
              placeholder="اینجا متن یا داده را وارد کنید..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              sx={{
                fontSize: "1.2rem",
                background: "#f9f9fc",
                borderRadius: "16px",
                boxShadow: "0 2px 8px 0 #e0e0e0",
                "& .MuiInputBase-root": {
                  maxHeight: "400px",
                  overflow: "auto",
                  p: 2,
                  pt: 5,
                  border: "1px solid #b3b3b3",
                  borderRadius: "16px",
                  background: "#fff",
                },
              }}
            />
            <Stack spacing={2}>
              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={generateWordBasePrompt}
                >
                  Prompt: Words To Get BaseData From AI
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={getOtherMeanings}
                >
                  Prompt: Get Word's Other Meaning
                </Button>
              </Stack>
              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  color="success"
                  onClick={copyToClipboard}
                >
                  Copy to Clipboard
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  onClick={() => {
                    navigator.clipboard.readText().then((clipText) => {
                      setText(clipText);
                    });
                  }}
                >
                  Past
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  onClick={getUniqueIds}
                >
                  get Unique Ids
                </Button>
                <Button variant="contained" color="success" onClick={getAllIds}>
                  get ALLLLLLLLL Ids
                </Button>
              </Stack>
            </Stack>
          </div>
          <div style={{ width: "50%" }}>
            {" "}
            <TextField
              multiline
              minRows={18}
              maxRows={18}
              fullWidth
              label=""
              value={text2}
              onChange={(e) => setText2(e.target.value)}
              sx={{
                fontSize: "1.2rem",
                "& .MuiInputBase-root": {
                  maxHeight: "400px",
                  overflow: "auto",
                  p: 2,
                  pt: 5,
                  border: "1px solid #ccc",
                },
              }}
            />
            <Stack spacing={2}>
              <Stack direction="row" spacing={2}>
                {/* <Button
                  variant="contained"
                  color="primary"
                  onClick={generateWordBasePrompt}
                >
                  Prompt: Words To Get BaseData From AI
                </Button> */}
                {/* <Button
                  variant="contained"
                  color="secondary"
                  onClick={resetHints}
                >
                  Re Arrange Hints
                </Button> */}

                <Button variant="contained" color="info" onClick={putInAnki}>
                  Put In Anki
                </Button>
                <Button variant="contained" color="info" onClick={changeDecks}>
                  Change Decks
                </Button>
              </Stack>
              <Stack direction="row" spacing={2}></Stack>
            </Stack>
          </div>
        </div>
      </Stack>
    </div>
  );
}
