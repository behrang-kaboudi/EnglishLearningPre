/* eslint-disable no-console */
// Periodically back up the "words" collection every 20 minutes.
// Skips backup if collection stats have not changed since last run (rough heuristic).

require("dotenv").config();
const fs = require("fs/promises");
const path = require("path");
const mongoose = require("mongoose");
const { MONGO_URI, ENV } = require("../apps/api/config/env");
const Word = require("../apps/api/src/models/words/word");

mongoose.set("strictQuery", false);

const BACKUP_DIR = path.resolve(__dirname, "../backups/words");
const INTERVAL_MS = 20 * 60 * 1000;

let lastSignature = null;
let timer = null;

function log(msg) {
  console.log(`[backup-words] ${msg}`);
}

function assertMongoEnv() {
  if (!MONGO_URI || MONGO_URI.includes("undefined")) {
    throw new Error(
      "Missing DB config. Set MONGO_URI or DEV_/PROD_ MONGO_* env vars."
    );
  }
}

async function getCollectionSignature() {
  const stats = await Word.collection.stats();
  // Use count + size as a lightweight change detector.
  return `${stats.count}-${stats.size}`;
}

function ts() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return (
    now.getFullYear().toString() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    "_" +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
}

async function writeBackupFile(docs) {
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const filename = `words_${ts()}.json`;
  const filepath = path.join(BACKUP_DIR, filename);
  await fs.writeFile(filepath, JSON.stringify(docs, null, 2), "utf8");
  return filepath;
}

async function backupOnce() {
  const signature = await getCollectionSignature();
  if (lastSignature && signature === lastSignature) {
    log("No collection changes detected; skipping backup this round.");
    return;
  }

  log("Change detected. Fetching documents...");
  const docs = await Word.find({}).lean();
  const filepath = await writeBackupFile(docs);
  lastSignature = signature;
  log(`Backup saved to ${filepath}`);
}

async function start() {
  assertMongoEnv();
  await mongoose
    .connect(MONGO_URI)
    .then(() => log(`connected (${ENV})`))
    .catch((err) => {
      console.error("[mongo] connection error:", err.message);
      process.exit(1);
    });

  await backupOnce();

  timer = setInterval(async () => {
    try {
      await backupOnce();
    } catch (err) {
      console.error("[backup] error during backup:", err);
    }
  }, INTERVAL_MS);

  // Graceful shutdown
  const shutdown = async () => {
    if (timer) clearInterval(timer);
    await mongoose.disconnect();
    log("stopped.");
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
