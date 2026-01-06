import { useState, useEffect } from "react";
import { Box, Grid, Button, Typography, Paper, Divider } from "@mui/material";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import TipTapEditor from "../../plugins/tipTap/tipTapEditor";
import AddPromptModal from "./AddPromptModal";

export default function PromptManagerMUI() {
  const [content, setContent] = useState("sddsds");
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [editorData, setEditorData] = useState("<p>Initial sample text...</p>");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [prompts, setPrompts] = useState([]);
  // const prompts = Array.from({ length: 30 }, (_, i) => `Prompt ${i + 1}`);
  const categories = ["Field"];
  useEffect(() => {
    // Fetch prompts from the server.
    socket.emit(
      "word-prompts",
      {
        signal: "getPromptTitles",
      },
      (data) => {
        setPrompts(data);
      }
    );
  }, []);
  const handleSelect = (prompt) => {
    setSelectedPrompt(prompt);

    socket.emit(
      "word-prompts",
      {
        signal: "getPrompt",
        data: { _id: prompt },
      },
      (data) => {
        console.log("Fetched prompt:", data);
        setSelectedPrompt(data);
        setEditorData(`<p>Editing ${data.prompt}</p>`);
      }
    );
  };

  const handleAddPrompt = () => {
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
  };

  const handleSavePrompt = () => {
    console.log("Prompt saved:", editorData);
  };

  const handleCreatePrompt = (payload) => {
    console.log("New prompt created:", JSON.stringify(payload, null, 2));
  };

  return (
    <Box sx={{ display: "flex", height: "85vh", bgcolor: "#fafafa" }}>
      {/* Prompt list column */}
      <Box
        sx={{
          width: "28%",
          p: 2,
          borderLeft: 1,
          borderColor: "divider",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h5" fontWeight="600">
            Prompt List
          </Typography>
          <Button variant="contained" color="primary" onClick={handleAddPrompt}>
            Add
          </Button>
        </Box>

        <Grid container spacing={1}>
          {prompts.map((prompt) => (
            <Grid item xs={4} key={prompt.field_name}>
              <Button
                fullWidth
                variant={
                  selectedPrompt === prompt._id ? "contained" : "outlined"
                }
                color={selectedPrompt === prompt._id ? "primary" : "inherit"}
                onClick={() => handleSelect(prompt._id)}
                sx={{
                  textTransform: "none",
                  fontSize: "1rem",
                  borderRadius: 1,
                }}
              >
                {prompt.field_name}
              </Button>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Editor section */}
      <Box
        sx={{ width: "72%", p: 3, display: "flex", flexDirection: "column" }}
      >
        <Typography variant="h5" fontWeight="600" mb={2}>
          {selectedPrompt ? `${selectedPrompt.field_name}` : "Select a prompt"}
        </Typography>

        <Paper
          sx={{
            flex: 1,
            p: 2,
            borderRadius: 2,
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
          elevation={2}
        >
          <Box
            sx={{
              height: "100%",
              "& .ck-editor": {
                height: "100%",
                display: "flex",
                flexDirection: "column",
              },
              "& .ck-editor__main": {
                flex: 1,
                display: "flex",
                flexDirection: "column",
              },
              "& .ck-editor__editable": {
                flex: 1,
                minHeight: "unset",
                height: "100% !important",
              },
            }}
          >
            {/* <CKEditor
              editor={ClassicEditor}
              data={editorData}
              onChange={(event, editor) => setEditorData(editor.getData())}
              config={{
                height: "100%",
                items: [
                  "heading",
                  "|",
                  "bold",
                  "italic",
                  "underline",
                  "strikethrough",
                  "|",
                  "link",
                  "blockQuote",
                  "insertTable",
                  "uploadImage",
                  "mediaEmbed",
                  "|",
                  "bulletedList",
                  "numberedList",
                  "outdent",
                  "indent",
                  "|",
                  "undo",
                  "redo",
                ],
              }}
            /> */}
            <TipTapEditor
              initialContent={content}
              onChange={(html) => setContent(html)}
            />
          </Box>
        </Paper>

        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
          <Button
            variant="contained"
            color="success"
            onClick={handleSavePrompt}
          >
            Save Prompt
          </Button>
        </Box>
      </Box>
      <AddPromptModal
        open={isAddModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleCreatePrompt}
        categories={categories}
      />
    </Box>
  );
}
