import { useState, useEffect, useMemo, useRef } from "react";

import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { prompts } from "./prompts.js";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";

export default function AddWordMain({ who = "hi" }) {
  const [text, setText] = useState("");
  const [correction, setCorrection] = useState("");
  const textFieldRef = useRef(null);
  const hintCorrectionRef = useRef(null);
  const indexRef = useRef(0);
  const sampleDataRef = useRef(null);
  useEffect(() => {
    if (textFieldRef.current) {
      textFieldRef.current.scrollTop = textFieldRef.current.scrollHeight;
    }
  }, [text]);
  useEffect(() => {
    socket.on("wordLogs", (data) => {
      console.log("[addMain.jsx:45] data", data);
      // data should be object whit type and content
      setText((prev) => {
        prev = prev || "";
        return prev + data.content;
      });
    });
    return () => {
      socket.off("wordLogs");
    };
  }, []);

  function doAction(actionName) {
    let data = text;
    setText("");
    socket.emit(
      "words",
      {
        signal: actionName,
        data,
      },
      (data) => {
        console.log(`[addMain.jsx:182]`, data);

        if (data.type === "hint") {
          console.log(`[wordStory.jsx:43]`, data.data);
          sampleDataRef.current = data.data;
          setText(JSON.stringify(sampleDataRef.current[0], null, 2));
          indexRef.current = 0;
        }
      }
    );
  }
  async function updateHintSentenceFileAndDB() {
    // let word = sampleDataRef.current[indexRef.current];
    // indexRef.current += 1;
    let word = JSON.parse(text);
    word.hint_sentence_corrected = correction.trim();
    console.log(`[wordStory.jsx:61]`, word);
    socket.emit(
      "words",
      {
        signal: "updateHintSentenceFileAndDB",
        data: word,
      },
      (data) => {
        // console.log(`[addMain.jsx:217]`, data);
        // setText(data.content);
        setText("");
        doAction("storyVersion6");
        setCorrection("");
      }
    );

    // if (indexRef.current < sampleDataRef.current.length) {
    //   setText(JSON.stringify(sampleDataRef.current[indexRef.current], null, 2));
    //   setCorrection("");
    // } else {
    //   setText("All done!");
    // }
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
            <textarea
              ref={hintCorrectionRef}
              value={correction}
              onChange={(e) => setCorrection(e.target.value)}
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
            />
          </div>
          <Grid container columns={4} columnSpacing={2} rowSpacing={2}>
            <Grid>
              <Stack spacing={2}>
                {createActionButton("storyVersion6", "Get Story V6")}
                {/* {createActionButton(
                  "createStory",
                  "1. Create Story",
                  "warning"
                )} */}
                {/* {createActionButton(
                  "geminiAnswer",
                  "2. Gemini Answer",
                  "secondary"
                )}
                {createActionButton(
                  "gptAnswer",
                  "3. GPT Answer",
                  "secondary"
                )} */}
                {createActionButton(
                  "createStoryPersian",
                  "2. Create Story Persian",
                  "primary"
                )}
                {createActionButton(
                  "createMixedSentence",
                  "3. Create Mixed Sentence",
                  "secondary"
                )}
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
            <Grid size={1}>
              <Stack spacing={2}>
                <Stack spacing={2}>
                  {createActionButton("getSampleData", "Get Sample Data")}
                  {/* {createActionButton("generateAudio", "Generate Audio")} */}
                </Stack>
              </Stack>
            </Grid>
            <Grid size={1}>
              <Stack spacing={2}>
                <Button
                  variant="contained"
                  color="success"
                  sx={{ borderRadius: 2 }}
                  onClick={updateHintSentenceFileAndDB}
                >
                  Update hint sentence in DB and File
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      </Paper>
    </div>
  );
}
