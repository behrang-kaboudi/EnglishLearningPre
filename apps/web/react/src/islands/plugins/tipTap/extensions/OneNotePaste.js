// src/extensions/OneNotePaste.js
import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";

export const OneNotePaste = Extension.create({
  name: "onenotePaste",
  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handlePaste(view, event) {
            const html = event.clipboardData?.getData("text/html");
            const plain = event.clipboardData?.getData("text/plain");
            if (!html || !html.includes("OneNote")) return false;

            let cleanHTML = html
              .replace(/<!--\[if.*?endif\]-->/gis, "")
              .replace(/<o:p>.*?<\/o:p>/gis, "")
              .replace(/mso-[a-z-]+:[^;"]+;?/gi, "")
              .replace(/class=Mso[a-zA-Z0-9]+/g, "")
              .replace(/<meta[^>]+>/g, "")
              .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
              .replace(/<xml[^>]*>[\s\S]*?<\/xml>/gi, "")
              .replace(/<\/?span[^>]*>/gi, "")
              .replace(/<\/?div[^>]*>/gi, (m) =>
                m.startsWith("</") ? "</p>" : "<p>"
              );

            if (!cleanHTML.trim()) cleanHTML = `<p>${plain}</p>`;

            const parser = new DOMParser();
            const doc = parser.parseFromString(cleanHTML, "text/html");
            const domFragment = view.domParser.parse(doc.body);
            const tr = view.state.tr.replaceSelectionWith(domFragment);
            view.dispatch(tr);
            return true;
          },
        },
      }),
    ];
  },
  // حذف هندل پیست و فقط command مخصوص
  addCommands() {
    return {
      pasteOneNote:
        () =>
        async ({ editor, view }) => {
          if (!navigator.clipboard) {
            alert("Clipboard API not available");
            return false;
          }
          try {
            // ابتدا سعی می‌کنیم HTML را بخوانیم
            let html = "";
            let plain = "";
            if (navigator.clipboard.read) {
              // اگر API جدید موجود بود
              const items = await navigator.clipboard.read();
              for (const item of items) {
                if (item.types.includes("text/html")) {
                  const blob = await item.getType("text/html");
                  html = await blob.text();
                }
                if (item.types.includes("text/plain")) {
                  const blob = await item.getType("text/plain");
                  plain = await blob.text();
                }
              }
            } else {
              // Fallback: فقط متن ساده
              plain = await navigator.clipboard.readText();
            }

            // اگر HTML OneNote بود، پاک‌سازی و درج
            if (html && html.includes("OneNote")) {
              let cleanHTML = html
                .replace(/<!--\[if.*?endif\]-->/gis, "")
                .replace(/<o:p>.*?<\/o:p>/gis, "")
                .replace(/mso-[a-z-]+:[^;"]+;?/gi, "")
                .replace(/class=Mso[a-zA-Z0-9]+/g, "")
                .replace(/<meta[^>]+>/g, "")
                .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
                .replace(/<xml[^>]*>[\s\S]*?<\/xml>/gi, "")
                .replace(/<\/?.span[^>]*>/gi, "")
                .replace(/<\/?.div[^>]*>/gi, (match) =>
                  match.startsWith("</") ? "</p>" : "<p>"
                );
              if (!cleanHTML.trim()) {
                cleanHTML = `<p>${plain}</p>`;
              }
              editor.commands.insertContent(cleanHTML);
              return true;
            }
            // اگر فقط متن ساده بود
            if (plain) {
              editor.commands.insertContent(plain);
              return true;
            }
            alert("Clipboard is empty or unsupported format.");
            return false;
          } catch (err) {
            alert("Failed to read clipboard: " + err);
            return false;
          }
        },
    };
  },
});
