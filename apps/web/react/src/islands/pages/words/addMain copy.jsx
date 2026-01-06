import { useState, useEffect, useMemo, useRef } from "react";
import {
  structures,
  pickSampleObj,
  samples,
  prompts,
  rules,
  getUnfinishedWordsPrompt,
} from "./prompts.js";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import chats from "./chats.js";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import GPTSession from "../../libs/gptSession.js";

export default function AddWordMain({ who = "hi" }) {
  const [text, setText] = useState("");
  const [clicked, setClicked] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState({
    example_meaning_fa: "true",
  });
  const getOtherMeanings = (e) => {
    let data = text;
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "generateWordBasePrompt",
          data,
        },
        (data2) => {
          // setText(JSON.stringify(data2, null, 2));
          setText(data2);
        }
      );
    };
    testReq();
  };

  const fillInsidefields = (e) => {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "fillInsidefields",
          data: null,
        },
        (data) => {}
      );
    };
    testReq();
  };

  function putInDb() {
    // let data = JSON.parse(text);
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "putInDb",
          data: {},
        },
        (data) => {
          // setText(JSON.stringify(data));
          console.log(`[addMain.jsx:125]`, data);
        }
      );
    };
    testReq();
  }
  function putInDbByField(item) {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "putInDbByField",
          data: item,
        },
        (data) => {
          // setText(JSON.stringify(data));
          console.log(`[addMain.jsx:125]`, data);
        }
      );
    };
    testReq();
  }

  function sendPrompt() {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "sendPrompt",
          data: text,
        },
        (data) => {
          console.log(`[addMain.jsx:125]`, data);
          setText((x) => x + JSON.stringify(data));
        }
      );
    };
    testReq();
  }

  function doAction(actionName) {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: actionName,
          data: null,
        },
        (data) => {
          console.log(`[addMain.jsx:182]`, data);
          setText(JSON.stringify(data, null, 2));
        }
      );
    };
    testReq();
  }

  return (
    <div
      style={{
        padding: "1rem",
        backgroundColor: "#f5f5f5",
        minHeight: "100vh",
      }}
    >
      <Paper elevation={3} style={{ padding: "2rem", marginBottom: "2rem" }}>
        <Stack spacing={3}>
          <div style={{ display: "flex", gap: "1rem" }}>
            <textarea
              ref={textFieldRef}
              rows={18}
              style={{
                width: "100%",
                fontSize: "1.2rem",
                padding: "16px",
                paddingTop: "40px",
                border: "1px solid #ccc",
                borderRadius: "8px",
                maxHeight: "400px",
                overflow: "auto",
                backgroundColor: "#fff",
                boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)",
              }}
              value={text}
              // onChange={}
            />
            <div
              // ref={}
              rows={18}
              style={{
                width: "100%",
                fontSize: "1.2rem",
                padding: "16px",
                paddingTop: "40px",
                border: "1px solid #ccc",
                borderRadius: "8px",
                maxHeight: "400px",
                overflow: "auto",
                backgroundColor: "#fff",
                boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)",
                direction: "rtl",
              }}
            >
              فاز ۱: 1. لغات خام پیست میشوند. و دگمه ایجاد پرامپت اصلاح لغات خام
              زده میشود. 2. خروجی پرامپت با ورژن ۴ یا هر ۵.۱ سریع داخل فایل کپی
              میشود تا مثلا هر ۲۰۰ تا رو تایید بگیرم که آیا درست است یا خیر کلی
              قرار دادن در دیتابیس اینسرت بیس در صورت درست بودن دستور ساخت داده
              میشود که ۱ تغییر نام و ۲ فیلد برای افزودن داریم که به بانک افزوده
              میشود
            </div>
          </div>
          <Grid container columns={4} columnSpacing={2} rowSpacing={2}>
            <Grid size={1}>
              <Stack spacing={1}>
                <Button
                  variant="contained"
                  color="primary"
                  sx={{ borderRadius: 2 }}
                  onClick={generateWordBasePrompt}
                >
                  1.1 Prompt For: Convert Words To Get BaseData From AI
                </Button>

                <Button
                  variant="contained"
                  color="secondary"
                  sx={{ borderRadius: 2 }}
                  onClick={insertBase}
                >
                  1.2 Insert Base
                </Button>
              </Stack>
            </Grid>
            <Grid size={1}>
              <Stack spacing={1}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  sx={{ borderRadius: 2 }}
                  onClick={() => doAction("generateMixSentence")}
                >
                  2.1 Prompt: to generate mix sentence
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  fullWidth
                  sx={{ borderRadius: 2 }}
                  onClick={() => doAction("putInDbMixSentence")}
                >
                  2.2 Put in db (mix_sentence)
                </Button>
              </Stack>
            </Grid>
            <Grid size={1}>
              <Grid container columns={1} columnSpacing={1} rowSpacing={2}>
                <Grid size={1}>
                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{ mb: 1, borderRadius: 2 }}
                    onClick={() =>
                      doAction("generatePromptForHintSentenceStory")
                    }
                  >
                    3.1 Prompt: to get hint sentence story
                  </Button>
                </Grid>
                <Grid size={1}>
                  <Button
                    variant="contained"
                    color="secondary"
                    fullWidth
                    sx={{ borderRadius: 2 }}
                    onClick={() =>
                      doAction("generatePromptForCompressHintSentence")
                    }
                  >
                    3.2 Prompt: to compress hint sentence
                  </Button>
                </Grid>
                <Grid size={1}>
                  <Button
                    variant="contained"
                    color="secondary"
                    fullWidth
                    sx={{ borderRadius: 2 }}
                    onClick={() => doAction("putInDb_hint_sentence")}
                  >
                    3.3 Put in db (hint_sentence)
                  </Button>
                </Grid>
              </Grid>
            </Grid>
            <Grid size={1}>
              <Stack spacing={2}>
                <Stack spacing={2}>
                  <Button
                    variant="contained"
                    color="success"
                    sx={{ borderRadius: 2 }}
                    onClick={copyToClipboard}
                  >
                    Copy to Clipboard
                  </Button>
                  <Button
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
                  </Button>
                  <Button
                    variant="contained"
                    color="info"
                    sx={{ borderRadius: 2 }}
                    onClick={() => doAction("getUnfinishedWords")}
                  >
                    Get Unfinished Words
                  </Button>
                  <Button
                    variant="contained"
                    color="info"
                    sx={{ borderRadius: 2 }}
                    onClick={() => doAction("generateAudio")}
                  >
                    Generate Audio
                  </Button>
                  <Button
                    variant="contained"
                    color="info"
                    sx={{ borderRadius: 2 }}
                    onClick={sendPrompt}
                  >
                    Send Prompt
                  </Button>
                </Stack>
              </Stack>
            </Grid>
            <Grid>
              <Stack spacing={2}>
                <Button
                  variant="contained"
                  color="success"
                  sx={{ borderRadius: 2 }}
                  onClick={doAction("getPromptAndDataToCreateStory")}
                >
                  Get Story Prompt & Data
                </Button>
                <Button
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
                </Button>
                {/* <Button
                  variant="contained"
                  color="info"
                  sx={{ borderRadius: 2 }}
                  onClick={() => doAction("getUnfinishedWords")}
                >
                  Get Unfinished Words
                </Button> */}
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      </Paper>
    </div>
  );
}
