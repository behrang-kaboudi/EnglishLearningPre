// filepath: src/ckeditor/plugins/text-direction.js
import Plugin from "@ckeditor/ckeditor5-core/src/plugin";
import ButtonView from "@ckeditor/ckeditor5-ui/src/button/buttonview";

export default class TextDirectionPlugin extends Plugin {
  init() {
    const { editor } = this;

    // اجازه بدهیم بلوک‌ها یک اتریبیوت مدل به‌نام textDirection داشته باشند
    editor.model.schema.extend("$block", {
      allowAttributes: ["textDirection"],
    });

    // کانورژن مدل ↔ ویو: textDirection <-> dir
    // Downcast: وقتی textDirection ست شد، روی ویو dir بگذار
    editor.conversion.for("downcast").attributeToAttribute({
      model: "textDirection",
      view: (value) => ({ key: "dir", value }),
    });

    // Upcast: اگر HTML ورودی dir داشت، به textDirection برگردان
    editor.conversion.for("upcast").attributeToAttribute({
      view: {
        name: /.*/, // همهٔ عناصر (پاراگراف، هدینگ، لیست آیتم و ...)
        key: "dir",
        value: /^(rtl|ltr)$/, // فقط این دو را قبول کن
      },
      model: "textDirection",
    });

    // دکمهٔ RTL
    editor.ui.componentFactory.add("rtl", (locale) => {
      const view = new ButtonView(locale);
      view.set({
        label: "RTL",
        withText: true,
        tooltip: "Right-to-left",
      });

      view.on("execute", () => {
        const { model } = editor;
        const selection = model.document.selection;
        const blocks = Array.from(selection.getSelectedBlocks());

        model.change((writer) => {
          for (const block of blocks) {
            writer.setAttribute("textDirection", "rtl", block);
          }
        });
      });

      return view;
    });

    // دکمهٔ LTR
    editor.ui.componentFactory.add("ltr", (locale) => {
      const view = new ButtonView(locale);
      view.set({
        label: "LTR",
        withText: true,
        tooltip: "Left-to-right",
      });

      view.on("execute", () => {
        const { model } = editor;
        const selection = model.document.selection;
        const blocks = Array.from(selection.getSelectedBlocks());

        model.change((writer) => {
          for (const block of blocks) {
            // یا می‌توانی 'ltr' ست کنی؛ اینجا حذف می‌کنیم تا به پیش‌فرض صفحه برگردد
            writer.setAttribute("textDirection", "ltr", block);
          }
        });
      });

      return view;
    });
  }
}
