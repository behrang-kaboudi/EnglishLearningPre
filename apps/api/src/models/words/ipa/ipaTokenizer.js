// ipaTokenizer.js (CommonJS)
// Uses sets/helpers from ipaSets.js and returns structured tokens.

const {
  TIE_BARS,
  STRESS,
  LENGTH,
  BOUNDARY,
  SPACING_MODIFIERS,
  KNOWN_AFFRICATES,
  KNOWN_DIPHTHONGS,
  VOWELS,
  isCombiningMark,
  stressKindOf,
  boundaryKindOf,
  normalizeIPA,
} = require("./ipaSets");

// ---------- Segment parsing ----------
function parseSegmentText(text) {
  const chars = Array.from(text.normalize("NFD"));

  const baseSymbols = [];
  const tieBars = [];
  const diacritics = []; // combining marks: ̃ ̩ ̥ ̬ ...
  const modifiers = []; // spacing modifiers: ʷ ʲ ˠ ˤ ⁿ ˡ ...
  const lengthMarks = []; // ː ˑ

  for (const ch of chars) {
    if (TIE_BARS.has(ch)) {
      tieBars.push(ch);
      continue;
    }
    if (isCombiningMark(ch)) {
      diacritics.push(ch);
      continue;
    }
    if (SPACING_MODIFIERS.has(ch)) {
      modifiers.push(ch);
      continue;
    }
    if (LENGTH.has(ch)) {
      lengthMarks.push(ch);
      continue;
    }
    // base symbol (includes Arabic IPA letters: q ħ ʕ ʔ ɣ x ...)
    baseSymbols.push(ch);
  }

  const isAffricate = tieBars.length > 0 && baseSymbols.length >= 2;
  return {
    baseSymbols,
    tieBars,
    diacritics,
    modifiers,
    lengthMarks,
    isAffricate,
  };
}

function categorizeSegment(parsed) {
  const { baseSymbols, isAffricate } = parsed;

  if (!baseSymbols || baseSymbols.length === 0) return "UNKNOWN";
  if (isAffricate) return "AFFRICATE";

  if (baseSymbols.length === 1) {
    return VOWELS.has(baseSymbols[0]) ? "VOWEL" : "CONSONANT";
  }

  // Multi-base segment usually happens if we merge diphthongs (vowel+vowel) or other merges.
  const anyVowel = baseSymbols.some((x) => VOWELS.has(x));
  const allVowels = baseSymbols.every((x) => VOWELS.has(x));

  if (allVowels) return "VOWEL";
  if (!anyVowel) return "CLUSTER";
  return "CLUSTER";
}

// ---------- Main tokenizer ----------
function ipaToTokenObjects(ipa, opt = {}) {
  ipa = normalizeIPA(ipa);
  const options = {
    keepBoundaries: false,
    keepStressTokens: true,
    attachStressToNext: true,
    assumeAdjacentAffricate: true,
    keepPositions: true,
    ...opt,
  };

  const s = ipa.normalize("NFD");
  const chars = Array.from(s); // codepoint-safe

  const tokens = [];

  let cur = ""; // current segment text being built
  let awaitingAffricateSecond = false;
  let pendingStress = null; // "primary" | "secondary" | null
  let curStart = null; // codepoint index
  let idx = 0; // codepoint index tracker

  const pushSegment = (endIdx) => {
    if (!cur) return;

    const parsed = parseSegmentText(cur);
    const category = categorizeSegment(parsed);

    const tok = {
      type: "SEGMENT",
      text: cur,
      stress: pendingStress,
      category,
      ...parsed,
    };

    if (options.keepPositions) {
      tok.start = curStart ?? Math.max(0, endIdx - Array.from(cur).length);
      tok.end = endIdx; // exclusive
    }

    tokens.push(tok);
    cur = "";
    curStart = null;
    pendingStress = null;
  };

  const pushStressToken = (ch) => {
    const kind = stressKindOf(ch);
    if (options.keepStressTokens) {
      const t = {
        type: "STRESS",
        text: ch,
        stress: kind,
        kind: (kind || "stress").toUpperCase(),
      };
      if (options.keepPositions) {
        t.start = idx;
        t.end = idx + 1;
      }
      tokens.push(t);
    }
    if (options.attachStressToNext) {
      pendingStress = kind;
    }
  };

  const pushBoundaryToken = (ch) => {
    if (!options.keepBoundaries) return;
    const t = {
      type: "BOUNDARY",
      text: ch,
      stress: null,
      kind: boundaryKindOf(ch),
    };
    if (options.keepPositions) {
      t.start = idx;
      t.end = idx + 1;
    }
    tokens.push(t);
  };

  const isBaseSymbol = (ch) => {
    if (!ch) return false;
    if (isCombiningMark(ch)) return false;
    if (TIE_BARS.has(ch)) return false;
    if (STRESS.has(ch)) return false;
    if (BOUNDARY.has(ch)) return false;
    if (LENGTH.has(ch)) return false;
    if (SPACING_MODIFIERS.has(ch)) return false;
    return true;
  };

  for (let i = 0; i < chars.length; i++, idx++) {
    const ch = chars[i];
    const next = chars[i + 1] || "";

    // 1) STRESS
    if (STRESS.has(ch)) {
      pushSegment(idx);
      awaitingAffricateSecond = false;
      pushStressToken(ch);
      continue;
    }

    // 2) BOUNDARY
    if (BOUNDARY.has(ch)) {
      pushSegment(idx);
      awaitingAffricateSecond = false;
      pushBoundaryToken(ch);
      continue;
    }

    // 3) TIE BAR
    if (TIE_BARS.has(ch)) {
      if (!cur) {
        cur = ch;
        curStart = idx;
      } else {
        cur += ch;
      }
      awaitingAffricateSecond = true;
      continue;
    }

    // 4) Combining marks -> attach to current or previous segment
    if (isCombiningMark(ch)) {
      if (cur) {
        cur += ch;
      } else if (
        tokens.length &&
        tokens[tokens.length - 1].type === "SEGMENT"
      ) {
        const last = tokens[tokens.length - 1];
        last.text += ch;
        last.diacritics.push(ch);
        if (options.keepPositions) last.end = idx + 1;
      } else {
        const t = { type: "UNKNOWN", text: ch, stress: null };
        if (options.keepPositions) {
          t.start = idx;
          t.end = idx + 1;
        }
        tokens.push(t);
      }
      continue;
    }

    // 5) LENGTH -> attach to segment
    if (LENGTH.has(ch)) {
      if (cur) {
        cur += ch;
      } else if (
        tokens.length &&
        tokens[tokens.length - 1].type === "SEGMENT"
      ) {
        const last = tokens[tokens.length - 1];
        last.text += ch;
        last.lengthMarks.push(ch);
        if (options.keepPositions) last.end = idx + 1;
      } else {
        const t = { type: "UNKNOWN", text: ch, stress: null };
        if (options.keepPositions) {
          t.start = idx;
          t.end = idx + 1;
        }
        tokens.push(t);
      }
      continue;
    }

    // 6) SPACING MODIFIERS -> attach to segment
    if (SPACING_MODIFIERS.has(ch)) {
      if (cur) {
        cur += ch;
      } else if (
        tokens.length &&
        tokens[tokens.length - 1].type === "SEGMENT"
      ) {
        const last = tokens[tokens.length - 1];
        last.text += ch;
        last.modifiers.push(ch);
        if (options.keepPositions) last.end = idx + 1;
      } else {
        const t = { type: "UNKNOWN", text: ch, stress: null };
        if (options.keepPositions) {
          t.start = idx;
          t.end = idx + 1;
        }
        tokens.push(t);
      }
      continue;
    }

    // 7) second part of tied affricate stays in same segment
    if (awaitingAffricateSecond) {
      if (!cur) {
        cur = ch;
        curStart = idx;
      } else {
        cur += ch;
      }
      awaitingAffricateSecond = false;
      continue;
    }

    // 8) Merge known diphthongs (vowel+vowel) into ONE segment: eə, ʊə, ɪə, ...
    if (isBaseSymbol(ch) && isBaseSymbol(next)) {
      const pairVV = ch + next;
      if (KNOWN_DIPHTHONGS.has(pairVV)) {
        pushSegment(idx);
        cur = pairVV;
        curStart = idx;
        i++;
        idx++; // consume next codepoint too
        continue;
      }
    }

    // 9) Adjacent affricates without tie-bar: tʃ, dʒ, ...
    if (
      options.assumeAdjacentAffricate &&
      isBaseSymbol(ch) &&
      isBaseSymbol(next)
    ) {
      const pair = ch + next;
      if (KNOWN_AFFRICATES.has(pair)) {
        pushSegment(idx);
        cur = pair;
        curStart = idx;
        i++;
        idx++; // consume next codepoint too
        continue;
      }
    }

    // 10) Base symbol starts a new segment
    if (isBaseSymbol(ch)) {
      pushSegment(idx);
      cur = ch;
      curStart = idx;
      continue;
    }

    // 11) UNKNOWN fallback
    pushSegment(idx);
    const t = { type: "UNKNOWN", text: ch, stress: null };
    if (options.keepPositions) {
      t.start = idx;
      t.end = idx + 1;
    }
    tokens.push(t);
  }

  // flush last
  pushSegment(idx);
  return tokens;
}

module.exports = { ipaToTokenObjects };
// =========================
// Example usage
// =========================
// const out = ipaToTokenObjects(
//   "ˈt͡ʃiːp kæt ʃɒp ˌkʷiːn jʲɑ tˤaːb bⁿdˡuː ɫˠoː ɝeəʊə",
//   {
//     // const out = ipaToTokenObjects("ɝeəʊə", {
//     keepBoundaries: true,
//     keepStressTokens: true,
//     attachStressToNext: true,
//   }
// );
// console.log(out);
// console.log(`[ipa2.js:467]`);
// console.log(groupByWords(out));
