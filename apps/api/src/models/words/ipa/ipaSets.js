// ipaSets.cjs
const TIE_BARS = new Set(["͡", "͜"]);
const STRESS = new Set(["ˈ", "ˌ"]);
const LENGTH = new Set(["ː", "ˑ"]);

const BOUNDARY = new Set([
  " ",
  ".",
  "|",
  "/",
  "[",
  "]",
  "(",
  ")",
  "{",
  "}",
  "‖",
  "-",
]);

const SPACING_MODIFIERS = new Set([
  "ʰ",
  "ʷ",
  "ʲ",
  "ˠ",
  "ˤ",
  "ⁿ",
  "ˡ",
  "˞",
  "ʼ",
  "ˀ",
]);

const IPA_CHAR_NORMALIZATION = {
  ʤ: "dʒ",
  ʧ: "tʃ",
  ɡ: "g",
  ɚ: "ər",
  ɝ: "ɜr",
};

const KNOWN_AFFRICATES = new Set([
  "tʃ",
  "dʒ",

  // "ts",
  // "dz",
  // "tɕ",
  // "dʑ",
  // "tʂ",
  // "dʐ",
]);

const KNOWN_DIPHTHONGS = new Set([
  "eə",
  "ʊə",
  "ɪə",
  "aɪ",
  "aʊ",
  "eɪ",
  "ɔɪ",
  "oʊ",
]);

// 3-symbol vowel sequences (common in some English/BrE-style IPA notations)
const KNOWN_TRIPHTHONGS = new Set(["aɪə", "aʊə", "eɪə", "ɔɪə", "oʊə"]);

// Greedy matching order for vowel sequences: longer first (3+ then 2)
// Use this in the tokenizer if you want to merge multi-symbol vowel nuclei reliably.
const KNOWN_VOWEL_SEQUENCES_SORTED = Array.from(
  new Set([...KNOWN_TRIPHTHONGS, ...KNOWN_DIPHTHONGS])
).sort((a, b) => Array.from(b).length - Array.from(a).length);

const VOWELS = new Set([
  "i",
  "y",
  "ɨ",
  "ʉ",
  "ɯ",
  "u",
  "ɪ",
  "ʏ",
  "ʊ",
  "e",
  "ø",
  "ɘ",
  "ɵ",
  "ɤ",
  "o",
  "ə",
  "ɛ",
  "œ",
  "ɜ",
  "ɞ",
  "ʌ",
  "ɔ",
  "æ",
  "a",
  "ɐ",
  "ɑ",
  "ɒ",
  "ɚ",
  "ɝ",
]);

const isCombiningMark = (ch) => /\p{M}/u.test(ch);
const stressKindOf = (ch) =>
  ch === "ˈ" ? "primary" : ch === "ˌ" ? "secondary" : null;
const boundaryKindOf = (ch) => {
  if (ch === " ") return "SPACE";
  if (ch === ".") return "SYLLABLE";
  if (ch === "|") return "PROSODIC";
  if (ch === "-") return "HYPHEN";
  if (ch === "/") return "SLASH";
  if (ch === "‖") return "MAJOR_BREAK";
  if ("[](){}".includes(ch)) return "BRACKET";
  return "BOUNDARY";
};

function normalizeIPA(input) {
  let out = input.normalize("NFC");

  for (const [from, to] of Object.entries(IPA_CHAR_NORMALIZATION)) {
    out = out.replaceAll(from, to);
  }

  out = Array.from(out)
    .filter((ch) => !SPACING_MODIFIERS.has(ch))
    .join("");

  return out;
}

module.exports = {
  TIE_BARS,
  STRESS,
  LENGTH,
  BOUNDARY,
  SPACING_MODIFIERS,
  KNOWN_AFFRICATES,
  KNOWN_DIPHTHONGS,
  KNOWN_TRIPHTHONGS,
  KNOWN_VOWEL_SEQUENCES_SORTED,
  VOWELS,
  isCombiningMark,
  stressKindOf,
  boundaryKindOf,
  IPA_CHAR_NORMALIZATION,
  normalizeIPA,
};
