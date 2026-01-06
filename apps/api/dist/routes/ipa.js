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
const { ipaMap2 } = require("../models/words/ipa/ipaKeyWords2");

ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobePath);

const router = Router();

const keysAudioDir = path.join(
  process.env.INIT_CWD,
  "apps/api/public/audio/keys"
);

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
  return ipaMap2.map((item) => {
    const audioFile = findExistingKeyAudioFile(item.number);
    return {
      ...item,
      hasAudio: Boolean(audioFile),
      audioFile,
      audioUrl: audioFile ? `/ipa/keys/audio/${audioFile}` : null,
    };
  });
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

    const finalName = `${number}_KeyWord_${Date.now()}.mp3`;
    const finalPath = path.join(keysAudioDir, finalName);

    await new Promise((resolve, reject) => {
      ffmpeg(tempInput)
        .noVideo()
        .audioCodec("libmp3lame")
        .audioBitrate("128k")
        .format("mp3")
        .on("end", resolve)
        .on("error", reject)
        .save(finalPath);
    });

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

module.exports = { path: "/ipa", router };
