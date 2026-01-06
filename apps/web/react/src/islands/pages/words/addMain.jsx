import { useState, useEffect, useMemo, useRef } from "react";

import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { prompts } from "./prompts.js";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
const fields = ["basePrompt", "sentenceMeaningPromptData"];

export default function AddWordMain({ who = "hi" }) {
  const [text, setText] = useState("");
  const [field, setField] = useState("basePrompt");
  const [allowCopyPaste, setAllowCopyPaste] = useState(true);
  const [report, setReport] = useState("hi");
  const textFieldRef = useRef(null);
  useEffect(() => {
    if (textFieldRef.current) {
      textFieldRef.current.scrollTop = textFieldRef.current.scrollHeight;
    }
  }, [text]);
  useEffect(() => {
    socket.on("chatData", (data) => {
      console.log("[addMain.jsx:45] data", data);
      // data should be object whit type and content
      setText((prev) => {
        prev = prev || "";
        return prev + data.content;
      });
    });
    return () => {
      socket.off("chatData");
    };
  }, []);
  const generateWordBasePrompt = (e) => {
    let textToCopy = prompts.generateBaseFor3 + "\n" + text;
    setText(textToCopy);
  };
  const insertBase = (e) => {
    let data = JSON.parse(text);
    socket.emit(
      "words",
      {
        signal: "insertBase",
        data,
      },
      (data) => {
        setText(data.content);
      }
    );
  };
  // type can be get or put
  function doActionWhitType(type = "get") {
    let signal = type + "_" + field;
    if (type === "get") {
      let data = text;
      emitToServer(signal, data);
      return;
    }
    if (type === "put") {
      navigator.clipboard.readText().then((clipText) => {
        setText(clipText);
        emitToServer(signal, clipText);
      });
      return;
    }
    if (type === "auto") {
      let data = text;
      emitToServer(signal, data);
    }
  }
  function emitToServer(actionName, data) {
    socket.emit(
      "words",
      {
        signal: actionName,
        data,
      },
      (data) => {
        console.log(`[addMain.jsx:182]`, data);
        if (data.content) {
          setText(data.content);
        }
        setReport(data.report || "No Report");
        navigator.clipboard.writeText(data.content);
      }
    );
  }
  function doAction(actionName) {
    let data = text;
    socket.emit(
      "words",
      {
        signal: actionName,
        data,
      },
      (data) => {
        console.log(`[addMain.jsx:182]`, data);
        setText(data.content);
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
              onChange={(e) => setText(e.target.value)}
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
              <div
                style={{
                  fontWeight: "bold",
                  marginBottom: "1rem",
                  direction: "ltr",
                }}
              >
                {report}
              </div>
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
                {/* <Button
                  variant="contained"
                  color="primary"
                  sx={{ borderRadius: 2 }}
                  onClick={generateWordBasePrompt}
                >
                  1.1 Prompt For: Convert Words To Get BaseData From AI
                </Button> */}
                {createActionButton(
                  "promptForFirst4Fields",
                  "1.1 Prompt For: Convert Words To Get BaseData From AI",
                  "secondary"
                )}

                <Button
                  variant="contained"
                  color="secondary"
                  sx={{ borderRadius: 2 }}
                  onClick={insertBase}
                >
                  1.2 Insert Base ForTempWords
                </Button>
                <DividerWithDot />
                {createActionButton(
                  "addBase2",
                  "2. Add Base2 For Temp Words",
                  "secondary"
                )}
                <DividerWithDot />
                {createActionButton(
                  "createMixedSentence",
                  "3. Create Mixed Sentence",
                  "secondary"
                )}
                {createActionButton(
                  "updateHintToSelectForWords",
                  "Update Hint To Select For Words"
                )}
              </Stack>
            </Grid>

            <Grid size={1}>
              <Stack spacing={2}>
                {createActionButton(
                  "getUnfinishedWords",
                  "Get Unfinished Words"
                )}
                {createActionButton("generateAudio", "Generate Audio")}
              </Stack>
            </Grid>
            <Grid size={1}>
              <Stack spacing={2}>
                <Button
                  variant="contained"
                  color="success"
                  sx={{ borderRadius: 2 }}
                  onClick={() => {
                    navigator.clipboard.writeText(text);
                  }}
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
                {createActionButton(
                  "getMultipleMeaning۱۱۱",
                  "DataBase Jobs: You Can Change"
                )}
                <DividerWithDot />
                <Button
                  variant="contained"
                  sx={{ borderRadius: 2 }}
                  onClick={() => doActionWhitType()}
                >
                  Get Prompt Data
                </Button>
                <Button
                  variant="contained"
                  sx={{ borderRadius: 2 }}
                  onClick={() => doActionWhitType("put")}
                >
                  Put Data in DataBase
                </Button>
                <Button
                  variant="contained"
                  sx={{ borderRadius: 2 }}
                  onClick={() => doActionWhitType("auto")}
                >
                  AUTO Data
                </Button>
              </Stack>
            </Grid>
            <Grid size={1}>
              <Stack spacing={2}>
                <div style={{ alignItems: "center", gap: "1rem" }}>
                  <select
                    onChange={(e) => setField(e.target.value)}
                    value={field}
                    style={{
                      padding: "8px",
                      borderRadius: "4px",
                      width: "100%",
                    }}
                  >
                    {fields.map((field) => (
                      <option key={field} value={field}>
                        {field}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      width: "100%",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={allowCopyPaste}
                      onChange={(e) => setAllowCopyPaste(e.target.checked)}
                    />
                    Allow Copy/Paste
                  </label>
                </div>
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      </Paper>
    </div>
  );
}
function DividerWithDot() {
  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        margin: "24px 0",
      }}
    >
      <div
        style={{
          flex: 1,
          height: "1px",
          background: "linear-gradient(90deg, #e0e0e0 0%, #bdbdbd 100%)",
        }}
      />
      <span
        style={{
          margin: "0 16px",
          color: "#888",
          fontWeight: 500,
          fontSize: "1rem",
          letterSpacing: 1,
        }}
      >
        ●
      </span>
      <div
        style={{
          flex: 1,
          height: "1px",
          background: "linear-gradient(90deg, #bdbdbd 0%, #e0e0e0 100%)",
        }}
      />
    </div>
  );
}
