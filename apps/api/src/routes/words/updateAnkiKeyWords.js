const fs = require("fs");
const path = require("path");
const { ankiRequest } = require("../../services/ankiConnect");
const { ipaMap2 } = require("../../models/words/ipa/ipaKeyWords2.js");
const { set } = require("mongoose");
const keysDir = path.join(
  process.env.INIT_CWD || process.cwd(),
  "apps/api/public/audio/keys"
);
async function analyzeHintUpdates() {
  const noteIds = await ankiRequest("findNotes", {
    query: `note:"Meta-LEX-vR9"`,
  });
  const notesInfo = await ankiRequest("notesInfo", { notes: noteIds });

  for (const note of notesInfo || []) {
    await setField("first_letter_en_hint", note);
    await setField("first_letter_fa_hint", note);
  }
  return {};
}
async function setField(field, noteInfo) {
  let patrs = extractSoundData(noteInfo?.fields[field].value || "");
  let newFileObj = await listKeyAudioFilesByBaseName(patrs.baseName);
  if (newFileObj.filename !== patrs.filename) {
    let ipaObj = ipaMap2.find((x) => x.number === Number(newFileObj.number));
    let newValue = `${ipaObj.fa} [sound:${newFileObj.filename}]`;
    let stat = await ankiRequest("updateNoteFields", {
      note: {
        id: noteInfo.noteId,
        fields: {
          [field]: newValue,
        },
      },
    });
    await replaceAnkiMediaFile({
      deleteFilename: patrs.filename,
      localFilename: newFileObj.filename,
    });
    // console.log(`[updateAnkiKeyWords.js] Updated ${field} to:`, newValue);
  }
}
async function replaceAnkiMediaFile({ deleteFilename, localFilename } = {}) {
  const localPath = path.join(keysDir, localFilename);
  const fileBuffer = await fs.promises.readFile(localPath);
  const base64 = fileBuffer.toString("base64");
  const deleted = await ankiRequest("deleteMediaFile", {
    filename: deleteFilename,
  });
  const stored = await ankiRequest("storeMediaFile", {
    filename: localFilename,
    data: base64,
  });

  //   return { deleted, stored, targetName, localPath };
}

async function listKeyAudioFilesByBaseName(baseName = "") {
  if (!baseName || typeof baseName !== "string") return [];

  let entries = [];
  try {
    entries = await fs.promises.readdir(keysDir, { withFileTypes: true });
  } catch (err) {
    if (err && err.code === "ENOENT") return [];
    throw err;
  }

  const match = {};
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const filename = entry.name;
    const parts = filename.split("_");
    if (parts.length < 2) continue;
    const fileBaseName = `${parts[0]}_${parts[1]}`;
    if (fileBaseName !== baseName) continue;
    match["filename"] = filename;
    match["baseName"] = fileBaseName;
    match["date"] = parts[2];
    match["number"] = parts[0];
  }

  return match;
}

function extractSoundData(input = "") {
  const audioMatch = input.match(/\[sound:([^\]]+)\]/);
  const value = input.replace(/\s*\[sound:[^\]]+\]\s*$/, "").trim();

  if (!audioMatch) {
    return { value, filename: null, fileDate: null };
  }

  const filename = audioMatch[1];
  const parts = filename.split("_");
  const baseName = parts[0] + "_" + parts[1];
  const timestamp = parts[2];
  const fileDate =
    timestamp && /^\d+$/.test(timestamp) ? Number(timestamp) : null;

  return { value, filename, fileDate, baseName };
}

module.exports = function (router) {
  router.io.analyzeHintUpdates = async (data, ack) => {
    try {
      const result = await analyzeHintUpdates(data || {});
      ack({ status: "ok", result });
    } catch (err) {
      console.error("[analyzeHintUpdates ERROR]", err);
      ack({ status: "error", error: err.message });
    }
  };
};

module.exports.analyzeHintUpdates = analyzeHintUpdates;
module.exports.listKeyAudioFilesByBaseName = listKeyAudioFilesByBaseName;
