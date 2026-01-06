// filepath: src/ckeditor/my-editor.js
import ClassicEditorBase from "@ckeditor/ckeditor5-editor-classic/src/classiceditor";

// پلاگین‌های پایهٔ مورد نیاز (مشابه بیلد کلاسیک)
import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
import Paragraph from "@ckeditor/ckeditor5-paragraph/src/paragraph";
import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
import Italic from "@ckeditor/ckeditor5-basic-styles/src/italic";
import Underline from "@ckeditor/ckeditor5-basic-styles/src/underline";
import Heading from "@ckeditor/ckeditor5-heading/src/heading";
import Alignment from "@ckeditor/ckeditor5-alignment/src/alignment";
import List from "@ckeditor/ckeditor5-list/src/list";
import Link from "@ckeditor/ckeditor5-link/src/link";
// ... هرچه قبلاً در بیلد آماده داشتی، اینجا اضافه کن

import TextDirectionPlugin from "./plugins/text-direction";

export default class MyEditor extends ClassicEditorBase {}

MyEditor.builtinPlugins = [
  Essentials,
  Paragraph,
  Bold,
  Italic,
  Underline,
  Heading,
  Alignment,
  List,
  Link,
  // ...
  TextDirectionPlugin, // ← پلاگین خودت
];

MyEditor.defaultConfig = {
  toolbar: {
    items: [
      "undo",
      "redo",
      "|",
      "heading",
      "|",
      "bold",
      "italic",
      "underline",
      "|",
      "alignment",
      "|",
      "bulletedList",
      "numberedList",
      "|",
      "link",
      "|",
      "rtl",
      "ltr", // ← دکمه‌های جدید روی تولبار
      "|",
      "removeFormat",
    ],
    shouldNotGroupWhenFull: true,
  },
  language: { ui: "fa", content: "fa" },
};
