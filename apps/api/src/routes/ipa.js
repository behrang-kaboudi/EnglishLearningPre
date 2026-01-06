const config = require("config");
const { Router } = require("express");
const express = require("express");
const path = require("path");
const fs = require("fs");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;
const ffprobePath = require("@ffprobe-installer/ffprobe").path;
const os = require("os");
const crypto = require("crypto");
const { spawn } = require("child_process");

ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobePath);

const router = Router();

const keysAudioDir = path.join(
  process.env.INIT_CWD,
  "apps/api/public/audio/keys"
);
const ipaKeyWords2Path = path.join(
  process.env.INIT_CWD,
  "apps/api/src/models/words/ipa/ipaKeyWords2.js"
);

function loadIpaMap2Fresh() {
  // Ensure edits to the source file are reflected without server restart.
  const resolved = require.resolve("../models/words/ipa/ipaKeyWords2");
  delete require.cache[resolved];
  // eslint-disable-next-line global-require
  const mod = require("../models/words/ipa/ipaKeyWords2");
  return mod.ipaMap2 || [];
}

function ensureKeysDir() {
  fs.mkdirSync(keysAudioDir, { recursive: true });
}

function findExistingKeyAudioFile(number) {
  ensureKeysDir();
  const prefixA = `${number}_KeyWord_`;
  const prefixB = `${number}_KeyWord.`;
  const prefixC = `${number}_KeyWord`;
  const candidates = fs
    .readdirSync(keysAudioDir)
    .filter(
      (name) =>
        name.endsWith(".mp3") &&
        (name.startsWith(prefixA) ||
          name.startsWith(prefixB) ||
          name.startsWith(prefixC))
    )
    .map((name) => ({
      name,
      mtimeMs: fs.statSync(path.join(keysAudioDir, name)).mtimeMs,
    }))
    .sort((a, b) => b.mtimeMs - a.mtimeMs);
  return candidates[0]?.name || null;
}

function parseLoudnessFromFilename(filename) {
  // Expected (new): <number>_KeyWord_<ts>_V<rms*10>_P<peak*10>.mp3
  // Example: 3900_KeyWord_1766092348000_V-530_P-449.mp3
  const m = String(filename || "").match(/_V(-?\d+)_P(-?\d+)\.mp3$/);
  if (!m) return null;
  const rms10 = Number(m[1]);
  const peak10 = Number(m[2]);
  if (!Number.isFinite(rms10) || !Number.isFinite(peak10)) return null;
  return { rmsDb: rms10 / 10, peakDb: peak10 / 10, source: "filename" };
}

function listKeyAudioFiles(number) {
  ensureKeysDir();
  const prefixA = `${number}_KeyWord_`;
  const prefixB = `${number}_KeyWord.`;
  const prefixC = `${number}_KeyWord`;
  return fs
    .readdirSync(keysAudioDir)
    .filter(
      (name) =>
        name.endsWith(".mp3") &&
        (name.startsWith(prefixA) ||
          name.startsWith(prefixB) ||
          name.startsWith(prefixC))
    );
}

function buildKeyWordsResponse() {
  const ipaMap2 = loadIpaMap2Fresh();
  return ipaMap2.map((item) => {
    const audioFile = findExistingKeyAudioFile(item.number);
    const loudness = audioFile ? parseLoudnessFromFilename(audioFile) : null;
    return {
      ...item,
      hasAudio: Boolean(audioFile),
      audioFile,
      audioUrl: audioFile ? `/ipa/keys/audio/${audioFile}` : null,
      loudness,
    };
  });
}

const audioStatsCache = new Map();
async function getAudioStatsForFile(filename) {
  ensureKeysDir();
  const filePath = path.join(keysAudioDir, filename);
  let st;
  try {
    st = fs.statSync(filePath);
  } catch {
    return null;
  }
  const cacheKey = `${filename}:${st.mtimeMs}`;
  const cached = audioStatsCache.get(cacheKey);
  if (cached) return cached;

  // Use ffmpeg astats to estimate RMS/Peak levels (in dB).
  const args = [
    "-hide_banner",
    "-i",
    filePath,
    "-af",
    "astats=metadata=1:reset=1",
    "-f",
    "null",
    "-",
  ];
  const out = await new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) return reject(new Error(`ffmpeg exited ${code}`));
      resolve(stderr);
    });
  });

  function parseDb(v) {
    const s = String(v || "").trim().toLowerCase();
    if (!s) return null;
    if (s === "-inf") return -Infinity;
    if (s === "inf") return Infinity;
    if (s === "nan") return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  // astats prints multiple blocks; we want the Overall block at the end.
  const blocks = out.split(/\n\[Parsed_astats_[^\]]+\]\s+Overall\s*\n/);
  const overall = blocks.length > 1 ? blocks[blocks.length - 1] : out;
  const rmsMatch = overall.match(/RMS level dB:\s*([-\w.]+)/i);
  const peakMatch = overall.match(/Peak level dB:\s*([-\w.]+)/i);
  const stats = {
    rmsDb: rmsMatch ? parseDb(rmsMatch[1]) : null,
    peakDb: peakMatch ? parseDb(peakMatch[1]) : null,
  };
  audioStatsCache.set(cacheKey, stats);
  return stats;
}

function hasLoudnessInName(filename) {
  return /_V-?\d+_P-?\d+\.mp3$/.test(String(filename || ""));
}

function buildFilenameWithLoudness({ number, baseFilename, rmsDb, peakDb }) {
  const file = String(baseFilename || "");
  if (hasLoudnessInName(file)) return file;
  const tsMatch = file.match(/_KeyWord_(\d+)(?:_.*)?\.mp3$/);
  const ts = tsMatch?.[1] || Date.now().toString();
  const rms10 = Number.isFinite(rmsDb) ? Math.round(rmsDb * 10) : 0;
  const peak10 = Number.isFinite(peakDb) ? Math.round(peakDb * 10) : 0;
  return `${number}_KeyWord_${ts}_V${rms10}_P${peak10}.mp3`;
}

router.use("/keys/audio", express.static(keysAudioDir));

//pages
router.get("/edit/", (req, res) => {
  res.render(config.get("template") + "/page/ipa/editIPA");
});

router.post("/keys/upload", async (req, res) => {
  try {
    ensureKeysDir();
    const number = Number(req.body?.number);
    if (!Number.isFinite(number)) {
      return res.status(400).json({ ok: false, error: "Invalid number" });
    }

    const uploaded = req.files?.file;
    if (!uploaded) {
      return res.status(400).json({ ok: false, error: "Missing file" });
    }

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "keys-audio-"));
    const rawName = uploaded.name || "recording";
    const rawExt = path.extname(rawName) || ".webm";
    const tempInput = path.join(
      tempDir,
      `${
        crypto.randomUUID?.() || crypto.randomBytes(8).toString("hex")
      }${rawExt}`
    );
    await uploaded.mv(tempInput);

    const normalize = String(req.body?.normalize || "") === "1";

    const ts = Date.now();
    const tempName = `${number}_KeyWord_${ts}.mp3`;
    const tempPath = path.join(keysAudioDir, tempName);

    await new Promise((resolve, reject) => {
      ffmpeg(tempInput)
        .noVideo()
        .audioFilters(
          normalize
            ? [
                // Louder speech normalization (test): push loudness higher while keeping true peak safe.
                "loudnorm=I=-10:TP=-1.0:LRA=6",
              ]
            : []
        )
        .audioCodec("libmp3lame")
        .audioBitrate("128k")
        .format("mp3")
        .on("end", resolve)
        .on("error", reject)
        .save(tempPath);
    });

    // Include loudness in filename at upload-time so future loads can parse it from name.
    let finalName = tempName;
    let finalPath = tempPath;
    try {
      const stats = await getAudioStatsForFile(tempName);
      const rmsDb = stats?.rmsDb;
      const peakDb = stats?.peakDb;
      if (rmsDb != null && peakDb != null) {
        const newName = buildFilenameWithLoudness({
          number,
          baseFilename: tempName,
          rmsDb,
          peakDb,
        });
        if (newName && newName !== tempName) {
          fs.renameSync(tempPath, path.join(keysAudioDir, newName));
          finalName = newName;
          finalPath = path.join(keysAudioDir, newName);
        }
      }
    } catch {}

    // After success: keep only the newly uploaded file for this number
    for (const oldName of listKeyAudioFiles(number)) {
      if (oldName === finalName) continue;
      try {
        fs.unlinkSync(path.join(keysAudioDir, oldName));
      } catch {}
    }

    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {}

    return res.json({
      ok: true,
      filename: finalName,
      url: `/ipa/keys/audio/${finalName}`,
      normalized: normalize,
    });
  } catch (err) {
    console.error("[ipa.js] upload error:", err);
    return res.status(500).json({ ok: false, error: err.message || "Error" });
  }
});

router.io = {};
router.ioF = async function (data, ack, userData) {
  console.log("text message from ", data);
  if (!data) return;
  await router.io[data.signal](data.data, ack, userData);
};

router.io.get_keyWords = async (data, ack) => {
  try {
    const list = buildKeyWordsResponse();
    ack?.({ ok: true, list });
  } catch (err) {
    console.error("[ipa.js] get_keyWords error:", err);
    ack?.({ ok: false, error: err.message || "Error" });
  }
};

router.io.get_keyWords_loudness = async (data, ack) => {
  try {
    const list = buildKeyWordsResponse();
    const loudnessByNumber = {};
    for (const item of list) {
      if (!item.audioFile) continue;
      const stats = await getAudioStatsForFile(item.audioFile);
      if (!stats) continue;
      loudnessByNumber[item.number] = stats;
    }
    ack?.({ ok: true, loudnessByNumber });
  } catch (err) {
    console.error("[ipa.js] get_keyWords_loudness error:", err);
    ack?.({ ok: false, error: err.message || "Error" });
  }
};

router.io.get_keyWord_loudness = async (data, ack) => {
  try {
    const number = Number(data?.number);
    if (!Number.isFinite(number)) {
      return ack?.({ ok: false, error: "Invalid number" });
    }
    const audioFile = findExistingKeyAudioFile(number);
    if (!audioFile) return ack?.({ ok: true, loudness: null });
    const loudness = await getAudioStatsForFile(audioFile);
    ack?.({ ok: true, loudness, audioFile });
  } catch (err) {
    console.error("[ipa.js] get_keyWord_loudness error:", err);
    ack?.({ ok: false, error: err.message || "Error" });
  }
};

router.io.ensure_keyWord_loudness_in_name = async (data, ack) => {
  try {
    const number = Number(data?.number);
    if (!Number.isFinite(number)) {
      return ack?.({ ok: false, error: "Invalid number" });
    }
    const audioFile = findExistingKeyAudioFile(number);
    if (!audioFile) return ack?.({ ok: true, updated: false, audioFile: null });

    if (hasLoudnessInName(audioFile)) {
      return ack?.({
        ok: true,
        updated: false,
        audioFile,
        url: `/ipa/keys/audio/${audioFile}`,
        loudness: parseLoudnessFromFilename(audioFile),
      });
    }

    const stats = await getAudioStatsForFile(audioFile);
    const rmsDb = stats?.rmsDb;
    const peakDb = stats?.peakDb;
    if (rmsDb == null || peakDb == null) {
      return ack?.({
        ok: true,
        updated: false,
        audioFile,
        url: `/ipa/keys/audio/${audioFile}`,
        loudness: stats || null,
      });
    }

    const newName = buildFilenameWithLoudness({
      number,
      baseFilename: audioFile,
      rmsDb,
      peakDb,
    });
    if (newName === audioFile) {
      return ack?.({
        ok: true,
        updated: false,
        audioFile,
        url: `/ipa/keys/audio/${audioFile}`,
        loudness: parseLoudnessFromFilename(audioFile) || stats,
      });
    }

    fs.renameSync(path.join(keysAudioDir, audioFile), path.join(keysAudioDir, newName));

    // keep only the renamed file for this number
    for (const oldName of listKeyAudioFiles(number)) {
      if (oldName === newName) continue;
      try {
        fs.unlinkSync(path.join(keysAudioDir, oldName));
      } catch {}
    }

    return ack?.({
      ok: true,
      updated: true,
      audioFile: newName,
      url: `/ipa/keys/audio/${newName}`,
      loudness: parseLoudnessFromFilename(newName) || stats,
    });
  } catch (err) {
    console.error("[ipa.js] ensure_keyWord_loudness_in_name error:", err);
    ack?.({ ok: false, error: err.message || "Error" });
  }
};

function escapeForDoubleQuotedJsString(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n");
}

function updateIpaFaInFileByNumber(number, newIpaFa) {
  const num = Number(number);
  if (!Number.isFinite(num)) throw new Error("Invalid number");
  const source = fs.readFileSync(ipaKeyWords2Path, "utf8");
  const needle = `number: ${num}`;
  const at = source.indexOf(needle);
  if (at === -1) throw new Error(`Number not found: ${num}`);

  // Expand to the surrounding object literal `{ ... }` containing the needle.
  const left = source.lastIndexOf("{", at);
  const right = source.indexOf("}", at);
  if (left === -1 || right === -1 || right <= left) {
    throw new Error(`Failed to locate object for: ${num}`);
  }
  const objText = source.slice(left, right + 1);

  const ipaRe = /\bipa_fa\s*:\s*"([^"]*)"/m;
  if (!ipaRe.test(objText)) throw new Error(`ipa_fa not found for: ${num}`);

  const updatedObjText = objText.replace(
    ipaRe,
    `ipa_fa: "${escapeForDoubleQuotedJsString(newIpaFa)}"`
  );

  const updatedSource =
    source.slice(0, left) + updatedObjText + source.slice(right + 1);
  fs.writeFileSync(ipaKeyWords2Path, updatedSource, "utf8");
}

function deleteKeyWordInFileByNumber(number) {
  const num = Number(number);
  if (!Number.isFinite(num)) throw new Error("Invalid number");
  const source = fs.readFileSync(ipaKeyWords2Path, "utf8");
  const needle = `number: ${num}`;
  const at = source.indexOf(needle);
  if (at === -1) throw new Error(`Number not found: ${num}`);

  const left = source.lastIndexOf("{", at);
  const right = source.indexOf("}", at);
  if (left === -1 || right === -1 || right <= left) {
    throw new Error(`Failed to locate object for: ${num}`);
  }

  // Remove the whole object plus a trailing comma/newline if present.
  let start = left;
  let end = right + 1;
  while (source[end] === " " || source[end] === "\t") end++;
  if (source[end] === ",") end++;
  if (source[end] === "\r") end++;
  if (source[end] === "\n") end++;

  const updatedSource = source.slice(0, start) + source.slice(end);
  fs.writeFileSync(ipaKeyWords2Path, updatedSource, "utf8");
}

router.io.update_keyWord_ipa = async (data, ack) => {
  try {
    const number = Number(data?.number);
    const ipa_fa = String(data?.ipa_fa || "").trim();
    if (!Number.isFinite(number)) {
      return ack?.({ ok: false, error: "Invalid number" });
    }
    if (!ipa_fa) return ack?.({ ok: false, error: "ipa_fa is required" });

    updateIpaFaInFileByNumber(number, ipa_fa);
    // Verify by loading fresh.
    const updated = loadIpaMap2Fresh().find((x) => x.number === number);
    ack?.({ ok: true, item: updated || { number, ipa_fa } });
  } catch (err) {
    console.error("[ipa.js] update_keyWord_ipa error:", err);
    ack?.({ ok: false, error: err.message || "Error" });
  }
};

router.io.delete_keyWord = async (data, ack) => {
  try {
    const number = Number(data?.number);
    const deleteAudio = Boolean(data?.deleteAudio);
    if (!Number.isFinite(number)) {
      return ack?.({ ok: false, error: "Invalid number" });
    }

    deleteKeyWordInFileByNumber(number);

    if (deleteAudio) {
      for (const name of listKeyAudioFiles(number)) {
        try {
          fs.unlinkSync(path.join(keysAudioDir, name));
        } catch {}
      }
    }

    // Verify by loading fresh.
    const stillThere = loadIpaMap2Fresh().some((x) => x.number === number);
    ack?.({ ok: true, number, deleted: !stillThere, deleteAudio });
  } catch (err) {
    console.error("[ipa.js] delete_keyWord error:", err);
    ack?.({ ok: false, error: err.message || "Error" });
  }
};

module.exports = { path: "/ipa", router };
