/* eslint-disable no-console */
require("dotenv").config();
const mongoose = require("mongoose");
const { MONGO_URI, ENV } = require("../apps/api/config/env");
const Word = require("../apps/api/src/models/words/word");

mongoose.set("strictQuery", false); // silence deprecation warning for Mongoose 7 default

function assertMongoEnv() {
  if (!MONGO_URI || MONGO_URI.includes("undefined")) {
    console.error(
      "[mongo] Missing DB config. Please set DEV_/PROD_ env vars: MONGO_HOST, MONGO_PORT, MONGO_DB (and optionally MONGO_USER/MONGO_PASS)."
    );
    process.exit(1);
  }
}

async function migrateLearningDepth() {
  assertMongoEnv();

  await mongoose
    .connect(MONGO_URI)
    .then(() => console.log(`[mongo] connected (${ENV})`))
    .catch((err) => {
      console.error("[mongo] connection error:", err.message);
      process.exit(1);
    });

  const cursor = Word.find({ learning_depth: { $type: "string" } }).cursor();
  const bulkOps = [];
  const batchSize = 500;

  let checked = 0;
  let updated = 0;
  let skipped = 0;

  for await (const doc of cursor) {
    checked += 1;
    const parsed = Number(
      typeof doc.learning_depth === "string"
        ? doc.learning_depth.trim()
        : doc.learning_depth
    );

    if (!Number.isFinite(parsed)) {
      skipped += 1;
      console.warn(
        `[skip] _id=${doc._id} learning_depth="${doc.learning_depth}"`
      );
      continue;
    }

    bulkOps.push({
      updateOne: {
        filter: { _id: doc._id },
        update: { $set: { learning_depth: parsed } },
      },
    });

    if (bulkOps.length >= batchSize) {
      const res = await Word.bulkWrite(bulkOps);
      updated += res.modifiedCount || 0;
      bulkOps.length = 0;
    }
  }

  if (bulkOps.length) {
    const res = await Word.bulkWrite(bulkOps);
    updated += res.modifiedCount || 0;
  }

  console.log(
    `Done. Checked: ${checked}, updated: ${updated}, skipped (non-numeric): ${skipped}`
  );

  await mongoose.disconnect();
}

migrateLearningDepth().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
