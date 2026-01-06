#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * Parses app logs and reports the most frequent selected IPA prefixes ("symbols").
 *
 * Supported log patterns:
 * - [convertors.js:204] <ipaString> { ..., ipa: '...', ... }
 * - [convertors.js:204] <ipaString> null
 *
 * Usage:
 *   node apps/api/scripts/analyzeIpaSelectionsFromLog.js /path/to/log.txt
 *   cat /path/to/log.txt | node apps/api/scripts/analyzeIpaSelectionsFromLog.js
 */

const fs = require("fs");

function readAllStdin() {
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data));
    process.stdin.on("error", reject);
  });
}

function extractSelectedIpaFromLine(line) {
  const trimmed = String(line || "").trim();
  if (!trimmed) return null;

  // 1) Our NDJSON format: {"selectedIpa":"..."}
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const obj = JSON.parse(trimmed);
      if (obj && typeof obj.selectedIpa === "string" && obj.selectedIpa.trim())
        return obj.selectedIpa.trim();
      return null;
    } catch {
      // fall through to legacy parsing
    }
  }

  // 2) Legacy console output format: [convertors.js:204] <ipaString> { ..., ipa: '...', ... }
  if (!trimmed.includes("[convertors.js:204]")) return null;
  if (/\bnull\b/.test(trimmed)) return null;

  // util.inspect format typically uses single quotes: ipa: '...'
  // but handle double quotes too just in case.
  const m1 = trimmed.match(/\bipa:\s*'([^']+)'/);
  if (m1) return m1[1];
  const m2 = trimmed.match(/\bipa:\s*"([^"]+)"/);
  if (m2) return m2[1];
  return null;
}

function topK(counts, k = 10) {
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .slice(0, k);
}

async function main() {
  const filePath = process.argv[2];
  const text = filePath
    ? fs.readFileSync(filePath, "utf8")
    : await readAllStdin();

  const symbolCounts = new Map(); // first 2 IPA symbols (codepoints)
  const ipaCounts = new Map(); // full selected ipa string

  let matchedLines = 0;
  let selectedCount = 0;

  for (const line of text.split(/\r?\n/)) {
    const selectedIpa = extractSelectedIpaFromLine(line);
    if (selectedIpa === null) continue;
    matchedLines++;
    if (!selectedIpa) continue;
    selectedCount++;

    ipaCounts.set(selectedIpa, (ipaCounts.get(selectedIpa) || 0) + 1);
    const symbol = Array.from(selectedIpa).slice(0, 2).join("");
    symbolCounts.set(symbol, (symbolCounts.get(symbol) || 0) + 1);
  }

  console.log(
    JSON.stringify(
      {
        matchedLines,
        selectedCount,
        topSymbols: topK(symbolCounts, 10).map(([symbol, count]) => ({
          symbol,
          count,
        })),
        topSelectedIpas: topK(ipaCounts, 10).map(([ipa, count]) => ({
          ipa,
          count,
        })),
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
