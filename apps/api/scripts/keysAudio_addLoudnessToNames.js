#!/usr/bin/env node
/* eslint-disable no-console */
const path = require("path");
const fs = require("fs");
const { spawnSync } = require("child_process");
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;

const INIT_CWD = process.env.INIT_CWD || process.cwd();
const keysAudioDir = path.join(INIT_CWD, "apps/api/public/audio/keys");

function parseDb(s) {
  const v = String(s || "").trim().toLowerCase();
  if (!v) return null;
  if (v === "-inf") return -Infinity;
  if (v === "inf") return Infinity;
  if (v === "nan") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function getStats(filePath) {
  const r = spawnSync(
    ffmpegPath,
    ["-hide_banner", "-i", filePath, "-af", "astats=metadata=1:reset=1", "-f", "null", "-"],
    { encoding: "utf8" }
  );
  if (r.status !== 0) return null;
  const out = r.stderr || "";
  const blocks = out.split(/\n\[Parsed_astats_[^\]]+\]\s+Overall\s*\n/);
  const overall = blocks.length > 1 ? blocks[blocks.length - 1] : out;
  const rms = overall.match(/RMS level dB:\s*([-\w.]+)/i)?.[1];
  const peak = overall.match(/Peak level dB:\s*([-\w.]+)/i)?.[1];
  return { rmsDb: parseDb(rms), peakDb: parseDb(peak) };
}

function hasLoudnessInName(filename) {
  return /_V-?\d+_P-?\d+\.mp3$/.test(filename);
}

function buildNewName(filename, rmsDb, peakDb) {
  const m = filename.match(/^(\d+)_KeyWord_(\d+)\.mp3$/);
  if (!m) return null;
  const number = m[1];
  const ts = m[2];
  const rms10 = Number.isFinite(rmsDb) ? Math.round(rmsDb * 10) : 0;
  const peak10 = Number.isFinite(peakDb) ? Math.round(peakDb * 10) : 0;
  return `${number}_KeyWord_${ts}_V${rms10}_P${peak10}.mp3`;
}

function main() {
  if (!fs.existsSync(keysAudioDir)) {
    console.error("Missing dir:", keysAudioDir);
    process.exit(1);
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const mapFile = path.join(keysAudioDir, `rename_map_loudness_${stamp}.tsv`);
  fs.writeFileSync(mapFile, "");

  const files = fs.readdirSync(keysAudioDir).filter((f) => f.endsWith(".mp3"));
  let renamed = 0;
  let skipped = 0;
  let conflicts = 0;

  for (const f of files) {
    if (hasLoudnessInName(f)) {
      skipped += 1;
      continue;
    }
    const newName = buildNewName(f);
    if (!newName) {
      skipped += 1;
      continue;
    }
    const oldPath = path.join(keysAudioDir, f);
    const stats = getStats(oldPath);
    if (!stats || stats.rmsDb == null || stats.peakDb == null) {
      skipped += 1;
      continue;
    }
    const finalName = buildNewName(f, stats.rmsDb, stats.peakDb);
    if (!finalName) {
      skipped += 1;
      continue;
    }
    const newPath = path.join(keysAudioDir, finalName);
    if (fs.existsSync(newPath)) {
      conflicts += 1;
      fs.appendFileSync(mapFile, `CONFLICT\t${f}\t${finalName}\n`);
      continue;
    }
    fs.renameSync(oldPath, newPath);
    fs.appendFileSync(mapFile, `${f}\t${finalName}\n`);
    renamed += 1;
  }

  console.log("map:", mapFile);
  console.log("renamed:", renamed, "skipped:", skipped, "conflicts:", conflicts);
}

main();

