import React from "react";
import { TextDirection } from "./extensions/TextDirection";
import {
  AppBar,
  Toolbar,
  IconButton,
  Tooltip,
  Box,
  Divider,
} from "@mui/material";
import {
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  FormatColorFill,
  FormatAlignLeft,
  FormatAlignCenter,
  FormatAlignRight,
  FormatListBulleted,
  FormatListNumbered,
  InsertLink,
  Image as ImageIcon,
  Undo,
  Redo,
  FormatQuote,
  TableChart,
  Highlight,
  Code,
  FormatClear,
  FormatTextdirectionRToL,
  FormatTextdirectionLToR,
} from "@mui/icons-material";

import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Highlight as HighlightExt } from "@tiptap/extension-highlight";
import { Underline } from "@tiptap/extension-underline";
import { Link } from "@tiptap/extension-link";
import { Image } from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";
import { TextAlign } from "@tiptap/extension-text-align";
import { Typography } from "@tiptap/extension-typography";
import { Placeholder } from "@tiptap/extension-placeholder";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
// import { lowlight } from "lowlight";
import { Plugin } from "@tiptap/pm/state";
import "./FullRichEditor.css";

/// ---------- Toolbar ----------
function EditorToolbar({ editor }) {
  if (!editor) return null;
  const exec = (cmd) => editor.chain().focus()[cmd]().run();
  const setDir = (dir) => editor.chain().focus().setDirection(dir).run();
  const setAlign = (align) => editor.chain().focus().setTextAlign(align).run();

  const insertImage = () => {
    const url = prompt("Image URL:");
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const insertLink = () => {
    const url = prompt("Enter URL:");
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const insertTable = () =>
    editor
      .chain()
      .focus()
      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
      .run();

  return (
    <AppBar
      position="static"
      color="default"
      sx={{ mb: 1, boxShadow: 0, borderRadius: 1 }}
    >
      <Toolbar
        variant="dense"
        sx={{ flexWrap: "wrap", justifyContent: "flex-start", gap: 1 }}
      >
        <Tooltip title="Bold">
          <IconButton onClick={() => exec("toggleBold")}>
            <FormatBold />
          </IconButton>
        </Tooltip>
        {/* <Tooltip title="Italic">
          <IconButton onClick={() => exec("toggleItalic")}>
            <FormatItalic />
          </IconButton>
        </Tooltip> */}
        {/* <Tooltip title="Underline">
          <IconButton onClick={() => exec("toggleUnderline")}>
            <FormatUnderlined />
          </IconButton>
        </Tooltip> */}
        <Tooltip title="Highlight">
          <IconButton onClick={() => exec("toggleHighlight")}>
            <Highlight />
          </IconButton>
        </Tooltip>
        <Tooltip title="Clear formatting">
          <IconButton
            onClick={() => editor.chain().focus().unsetAllMarks().run()}
          >
            <FormatClear />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        <Tooltip title="Align Left">
          <IconButton onClick={() => setAlign("left")}>
            <FormatAlignLeft />
          </IconButton>
        </Tooltip>
        <Tooltip title="Align Center">
          <IconButton onClick={() => setAlign("center")}>
            <FormatAlignCenter />
          </IconButton>
        </Tooltip>
        <Tooltip title="Align Right">
          <IconButton onClick={() => setAlign("right")}>
            <FormatAlignRight />
          </IconButton>
        </Tooltip>

        <Tooltip title="Right to Left">
          <IconButton
            onClick={() => editor.chain().focus().setTextDirection("rtl").run()}
          >
            <FormatTextdirectionRToL />
          </IconButton>
        </Tooltip>
        <Tooltip title="Left to Right">
          <IconButton
            onClick={() => editor.chain().focus().setTextDirection("ltr").run()}
          >
            <FormatTextdirectionLToR />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        <Tooltip title="Bulleted List">
          <IconButton onClick={() => exec("toggleBulletList")}>
            <FormatListBulleted />
          </IconButton>
        </Tooltip>
        <Tooltip title="Numbered List">
          <IconButton onClick={() => exec("toggleOrderedList")}>
            <FormatListNumbered />
          </IconButton>
        </Tooltip>
        <Tooltip title="Quote">
          <IconButton onClick={() => exec("toggleBlockquote")}>
            <FormatQuote />
          </IconButton>
        </Tooltip>
        <Tooltip title="Insert Link">
          <IconButton onClick={insertLink}>
            <InsertLink />
          </IconButton>
        </Tooltip>
        <Tooltip title="Insert Image">
          <IconButton onClick={insertImage}>
            <ImageIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Insert Table">
          <IconButton onClick={insertTable}>
            <TableChart />
          </IconButton>
        </Tooltip>
        <Tooltip title="Code Block">
          <IconButton onClick={() => exec("toggleCodeBlock")}>
            <Code />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        <Tooltip title="Undo">
          <IconButton onClick={() => exec("undo")}>
            <Undo />
          </IconButton>
        </Tooltip>
        <Tooltip title="Redo">
          <IconButton onClick={() => exec("redo")}>
            <Redo />
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}

/// ---------- Editor Component ----------
export default function FullRichEditor() {
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      HighlightExt,
      Underline,
      Link.configure({
        openOnClick: true,
      }),
      Image,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Typography,
      Placeholder.configure({
        placeholder: "شروع به نوشتن کنید...",
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      //   CodeBlockLowlight.configure({ lowlight }),
      //   OneNotePaste,
      TextDirection,
    ],
    editorProps: {
      attributes: {
        class:
          "ProseMirror min-h-[300px] focus:outline-none p-2 text-[17px] leading-8",
        dir: "auto",
      },
    },
    content: "<p>خوش آمدید! ✨</p>",
  });

  return (
    <Box sx={{ border: "1px solid #ccc", borderRadius: 2, overflow: "hidden" }}>
      <EditorToolbar editor={editor} />
      <Box sx={{ px: 2, py: 1 }}>
        <EditorContent editor={editor} />
      </Box>
    </Box>
  );
}
