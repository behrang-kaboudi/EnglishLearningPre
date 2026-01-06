import { useState, useEffect, useMemo, useRef } from "react";

import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { prompts } from "./prompts.js";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";

export default function AddWordMain({ who = "hi" }) {
  const [text, setText] = useState("");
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
    let textToCopy = prompts.GenerateBase + "\n" + text;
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
                    "getUnfinishedWords",
                    "Get Unfinished Words"
                  )}
                  {createActionButton("generateAudio", "Generate Audio")}
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      </Paper>
    </div>
  );
}
