const { ipaToTokenObjects } = require("./ipaTokenizer");
const { ipaMap2 } = require("./ipaKeyWords2");

function convertIpa2to1ForOneSound(ipa) {
  switch (ipa) {
    case "dʒ":
      return "ʤ";
    case "t͡ʃ":
    case "tʃ":
      return "ʧ";
    case "eə":
      return "e";
    case "oʊ":
    case "ʊə":
      return "o";
    default:
      return ipa;
  }
}

const normalVolIPAs = new Set(["e", "æ", "ʌ", "ɪ", "ʊ", "o"]);

function normalizeDifferentIpaTo1(ipa) {
  switch (ipa) {
    case "ɛ":
    case "ɜ":
    case "ə":
      return "e";
    case "ʌ":
    case "ɑ":
    case "a":
    case "ɒ":
      return "ʌ";
    case "ɪ":
    case "i":
      return "ɪ";
    case "u":
      return "ʊ";
    case "ɔ":
      return "o";
    case "y":
      return "j";
    case "w":
      return "v";
    case "θ":
      return "s";
    case "ð":
      return "z";
    case "g":
    case "ŋ":
      return "ɡ";
    case "ɹ":
    case "ɾ":
      return "r";
    case "ħ":
      return "h";
    case "q":
    case "ɢ":
      return "ɣ";
    default:
      return ipa;
  }
}

function getIpaSegments(ipaString, length) {
  let tokens = ipaToTokenObjects(ipaString);
  let segments = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === "SEGMENT") {
      let part = tokens[i].baseSymbols.join("");
      let converted = convertIpa2to1ForOneSound(part);
      let norm = "";
      for (let c = 0; c < converted.length; c++) {
        norm += normalizeDifferentIpaTo1(converted[c]);
      }
      if (norm.startsWith("ʔ")) {
        continue;
      }
      segments.push(norm);
    }
  }
  return segments.slice(0, length);
}

function getIpaMapWithConvert() {
  let map = [];
  for (let i = 0; i < ipaMap2.length; i++) {
    let ipaObj = ipaMap2[i];

    let tokens = getIpaSegments(ipaObj.ipa_fa, ipaObj.ipa_fa.length);
    let ipa = tokens.join("");

    map.push({ ipa, ...ipaObj });
  }
  return map;
}

let ipaMapWithConvert = getIpaMapWithConvert();

function buildIpaMap(ipa2L) {
  const map = [ipa2L];
  let changeIY = ipa2L.replace(/ɪ/g, "j");
  if (changeIY == ipa2L) changeIY = ipa2L.replace(/j/g, "ɪ");
  if (changeIY !== ipa2L) map.push(changeIY);
  let changeIE = ipa2L.replace(/ɪ/g, "e");
  if (changeIE !== ipa2L) map.push(changeIE);
  let changeJG = ipa2L.replace(/ʒ/g, "ʤ");
  if (changeJG == ipa2L) changeJG = ipa2L.replace(/ʤ/g, "ʒ");
  if (changeJG !== ipa2L) map.push(changeJG);
  if (typeof ipa2L !== "string" || ipa2L.length < 2) return map;
  if (normalVolIPAs.has(ipa2L[0]) || normalVolIPAs.has(ipa2L[1])) return map;

  for (const v of normalVolIPAs) {
    map.push(ipa2L[0] + v + ipa2L[1]);
  }

  // helper for words that can have leading schwa-like vowel before s-clusters
  if (ipa2L[0] === "s") {
    let addS = [];
    for (let i = 0; i < map.length; i++) {
      addS.push("e" + map[i]);
    }
    map.push(...addS);
  }
  // console.log(`[convertors.js:118]`, ipa2L, map);
  return map;
}

function getKeysBasket(ipaString) {
  // IMPORTANT: for human similarity, we care up to 5 phonetic symbols
  let tokens = getIpaSegments(ipaString, 5);
  let basket = [];

  if (tokens.length === 1) {
    basket.push(tokens[0]);
    return basket;
  }
  let addedToken =
    tokens[0] +
    tokens[1] +
    (tokens[2] || "") +
    (tokens[3] || "") +
    (tokens[4] || "");
  let key1 = "";
  let key2 = "";
  let key3 = "";

  if (tokens.length > 1) key1 = addedToken[0] + addedToken[1];
  if (tokens.length > 2) key2 = addedToken[0] + addedToken[2];
  if (tokens.length > 3) key3 = addedToken[0] + addedToken[3];
  // console.log(
  //   `[convertors.js:139]`,
  //   addedToken,
  //   tokens[0],
  //   tokens[1],
  //   key1,
  //   key2,
  //   key3
  // );
  if (key1) basket.push(...buildIpaMap(key1));
  if (key2) basket.push(...buildIpaMap(key2));
  if (key3) basket.push(...buildIpaMap(key3));
  // console.log(`[convertors.js:156]`, basket);
  return basket;
}

function getAllowdWord(ipaString) {
  let basket = getKeysBasket(ipaString);

  let allowedWords = [];

  for (let i = 0; i < basket.length; i++) {
    let key = basket[i];
    for (let j = 0; j < ipaMapWithConvert.length; j++) {
      let ipaObj = ipaMapWithConvert[j];

      // Bidirectional prefix matching to avoid over-pruning
      if (ipaObj.ipa.startsWith(key) || key.startsWith(ipaObj.ipa)) {
        allowedWords.push(ipaObj);
      }
    }
  }
  if (allowedWords.length === 0) {
    console.log(`[convertors.js:146]`, ipaString, basket, allowedWords);
  }
  // console.log(`[convertors.js:152]`, allowedWords);
  // De-dupe by IPA (your dataset can contain repeats)
  const uniqueByIpa = [];
  const seenIpa = new Set();

  for (const word of allowedWords) {
    // console.log(`[convertors.js:193]`, word.ipa);
    if (seenIpa.has(word.ipa)) continue;
    seenIpa.add(word.ipa);
    uniqueByIpa.push(word);
  }

  return uniqueByIpa;
}

const DEFAULT_PREFIX_LEN = 5;

function getKeyWord(
  ipaString,
  {
    limit = Infinity,
    includeRejected = true,
    prefixLen = DEFAULT_PREFIX_LEN,
    gate1Len = DEFAULT_PREFIX_LEN - 1,
    gate2Len = DEFAULT_PREFIX_LEN,
    pickOne = true,
    pickTopK = 10,
    pickTemperature = null,
  } = {}
) {
  // debug guard (keep as-is while you test)
  // if (!ipaString.startsWith("səˈlɛbrɪti")) return [];

  let normalizedIpa = getIpaSegments(ipaString, 8).join("");
  // console.log(`[convertors.js:193]`, ipaString, normalizedIpa);
  let allowedWords = getAllowdWord(ipaString);
  // console.log(`[convertors.js:237]`, ipaString, allowedWords);
  // candidate lists are sorted by score ascending
  const allKeyWords = findMostSimilarIPA(
    normalizedIpa,
    allowedWords,
    Infinity,
    {
      includeRejected,
      prefixLen,
      gate1Len,
      gate2Len,
    }
  );
  let keyWords =
    limit === Infinity ? allKeyWords : allKeyWords.slice(0, Math.max(0, limit));

  const selected = pickOne
    ? pickWeightedByScore(allKeyWords, normalizedIpa, {
        topK: pickTopK,
        temperature: pickTemperature,
      })
    : null;

  if (selected) {
    const key = String(selected.ipa ?? "");
    if (key) selectionCounts.set(key, (selectionCounts.get(key) || 0) + 1);
  }

  const gateStats = allowedWords.reduce(
    (acc, w) => {
      if (passesPrefixGates(normalizedIpa, w.ipa, { gate1Len, gate2Len }).pass)
        acc.passed++;
      else acc.rejected++;
      return acc;
    },
    { passed: 0, rejected: 0 }
  );
  // console.log(
  //   `[convertors.js:getKeyWord] allowedWords count: `,
  //   allowedWords.length,
  //   ipaString,
  //   normalizedIpa,
  //   { includeRejected, limit, prefixLen, gate1Len, gate2Len, pickOne, pickTopK },
  //   { gates: gateStats },
  //   selected ? { selected: { ipa: selected.ipa, fa: selected.fa } } : null,
  //   keyWords.map((k) => ({ ipa: k.ipa, score: k.score, fa: k.fa }))
  // );
  // legacy IPAMap path kept for reference:
  // for (let i = 0; i < basket.length; i++) {
  //   let key = basket[i];
  //   if (IPAMap[key]) {
  //     keyWords = keyWords.concat(IPAMap[key]);
  //   } else {
  //     c++;
  //     console.log(`[convertors.js:109]`, key);
  //   }
  // }
  return pickOne ? selected : keyWords;
}

// فاصله ویرایشی ساده
function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[a.length][b.length];
}

function prefixIPA(ipa, n = DEFAULT_PREFIX_LEN) {
  return [...ipa].slice(0, n).join("");
}

function toSymbols(str) {
  // Treat vowel ɪ and glide j as interchangeable for scoring/weighting.
  // This makes both behave identically in prefix gates and consonant/vowel logic.
  return [...str].map((ch) => (ch === "j" ? "ɪ" : ch));
}

function hash32FNV1a(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function makeRng(seed) {
  // xorshift32
  let x = seed >>> 0;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 0xffffffff;
  };
}

// In-process diversity dampener:
// If the same keyword keeps getting picked, gradually reduce its sampling weight
// so other close candidates have a chance to be selected too.
const selectionCounts = new Map(); // key: ipa or number -> count

function pickWeightedByScore(
  items,
  seedStr,
  {
    topK = 10,
    temperature = null,
    diversityKey = "ipa", // "ipa" | "number" | null
    diversityAlpha = 0.12, // higher => more exploration
    diversityCap = 200,
    diversityDeltaPenalty = 0.15, // added to score-delta per prior pick
  } = {}
) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const k = Math.max(
    1,
    Math.min(items.length, Number.isFinite(topK) ? topK : 8)
  );
  const slice = items.slice(0, k);
  const best = slice[0].score;

  const isRejectSpace = best > 1e8;
  const temp =
    typeof temperature === "number" && Number.isFinite(temperature)
      ? Math.max(1e-6, temperature)
      : isRejectSpace
      ? 400
      : 1.0;

  const weights = [];
  let sum = 0;
  for (const it of slice) {
    let delta = it.score - best; // >= 0

    if (diversityKey) {
      const key =
        diversityKey === "number"
          ? String(it.number ?? "")
          : String(it.ipa ?? "");
      if (key) {
        const c = selectionCounts.get(key) || 0;
        const capped = Math.min(c, diversityCap);
        // Penalize frequently-picked items directly in the delta space so
        // very popular winners lose dominance over time.
        delta += capped * diversityDeltaPenalty;

        // Also apply a small multiplicative dampener (helps when deltas are tiny).
        const mult = 1 + diversityAlpha * capped;
        if (mult > 1) delta += Math.log(mult) * temp;
      }
    }
    const w = Math.exp(-delta / temp);
    weights.push(w);
    sum += w;
  }
  if (!Number.isFinite(sum) || sum <= 0) return slice[0];

  const rng = makeRng(hash32FNV1a(seedStr));
  let r = rng() * sum;
  for (let i = 0; i < slice.length; i++) {
    r -= weights[i];
    if (r <= 0) return slice[i];
  }
  return slice[slice.length - 1];
}

function canonicalizeInitialSE(ipa) {
  // Treat leading "es" (schwa-like helper before s-clusters) as equivalent to "s"
  // so words starting with s and es have the same priority.
  if (ipa && ipa.startsWith("es")) return "s" + ipa.slice(2);
  return ipa;
}

// Common prefixes where an extra phonetic symbol can appear early and shift the rest.
// Also treat 'cem' ~ 'kem' and 'cen' ~ 'ken' (as requested).
const SHIFTY_PREFIXES = ["kem", "ken", "ke", "ɪn", "re", "de"];

function isShiftyPrefix(ipa) {
  return SHIFTY_PREFIXES.some((p) => ipa && ipa.startsWith(p));
}

function applyCommonPrefixShiftVariant(ipa) {
  // For very common prefixes, allow a 1-position right shift from position 3 onward:
  // 4 can act like 3, 5 like 4, 6 like 5, ...
  // Implemented as a single-symbol deletion at index 2 (0-based) as a comparison variant.
  if (!ipa) return ipa;
  const canon = ipa;
  if (!SHIFTY_PREFIXES.some((p) => canon.startsWith(p))) return canon;
  const symbols = toSymbols(canon);
  if (symbols.length < 4) return canon;
  symbols.splice(2, 1);
  return symbols.join("");
}

function getIpaVariantsForScoring(ipa) {
  const canon = canonicalizeInitialSE(ipa);
  const shifted = applyCommonPrefixShiftVariant(canon);
  if (shifted !== canon) return [canon, shifted];
  return [canon];
}

function prefixSimilarityCount(a, b, n, { allowInitialSEGate = false } = {}) {
  const aa = toSymbols(a);
  const bb = toSymbols(b);
  let count = 0;
  for (let i = 0; i < n; i++) {
    const sa = aa[i];
    const sb = bb[i];
    if (!sa || !sb) continue;
    if (sa === sb) {
      count++;
      continue;
    }
    if (allowInitialSEGate && i === 0) {
      if ((sa === "s" && sb === "e") || (sa === "e" && sb === "s")) {
        count++;
      }
    }
  }
  return count;
}

function consonantMatchCountOnPrefix(inputIPA, targetIPA, prefixLen) {
  const a = toSymbols(prefixIPA(inputIPA, prefixLen));
  const b = toSymbols(prefixIPA(targetIPA, prefixLen));
  let matches = 0;
  for (let i = 0; i < prefixLen; i++) {
    const sa = a[i];
    const sb = b[i];
    if (!sa || !sb) continue;
    if (sa === sb && isConsonant(sa)) matches++;
  }
  return matches;
}

function bagMatchCountOnPrefix(inputIPA, targetIPA, prefixLen, predicate) {
  const a = toSymbols(prefixIPA(inputIPA, prefixLen)).filter(
    (x) => x && (!predicate || predicate(x))
  );
  const b = toSymbols(prefixIPA(targetIPA, prefixLen)).filter(
    (x) => x && (!predicate || predicate(x))
  );
  const counts = new Map();
  for (const s of a) counts.set(s, (counts.get(s) || 0) + 1);
  let common = 0;
  for (const s of b) {
    const c = counts.get(s) || 0;
    if (c > 0) {
      common++;
      counts.set(s, c - 1);
    }
  }
  return common;
}

function firstConsonantBigram(ipa, prefixLen) {
  const symbols = toSymbols(prefixIPA(ipa, prefixLen));
  const consonants = symbols.filter((s) => isConsonant(s));
  if (consonants.length < 2) return null;
  return consonants[0] + consonants[1];
}

const IPA_CLASSES = {
  liquid: new Set(["l", "r"]),
  glide: new Set(["j", "w"]),
  // Persian-relevant fricatives/stops included (x, ɣ, q, h)
  fricative: new Set(["s", "z", "ʃ", "ʒ", "f", "v", "x", "ɣ", "h", "χ"]),
  stop: new Set(["p", "b", "t", "d", "k", "g", "q"]),
};

const IPA_VOWELS = new Set(["e", "æ", "ʌ", "ɪ", "ʊ", "o"]);

function isConsonant(symbol) {
  if (!symbol) return false;
  return !IPA_VOWELS.has(symbol);
}

function getIpaClass(symbol) {
  for (const [cls, set] of Object.entries(IPA_CLASSES)) {
    if (set.has(symbol)) return cls;
  }
  return null;
}

function passesPrefixGates(
  inputIPA,
  targetIPA,
  { gate1Len = 4, gate2Len = 5 } = {}
) {
  const p1a = prefixIPA(inputIPA, gate1Len);
  const p1b = prefixIPA(targetIPA, gate1Len);
  const matches4 = prefixSimilarityCount(p1a, p1b, gate1Len, {
    allowInitialSEGate: true,
  });
  if (matches4 < 2) return { pass: false, matches4, matches5: null };

  const p2a = prefixIPA(inputIPA, gate2Len);
  const p2b = prefixIPA(targetIPA, gate2Len);
  const matches5 = prefixSimilarityCount(p2a, p2b, gate2Len, {
    allowInitialSEGate: true,
  });
  if (matches5 < 2) return { pass: false, matches4, matches5 };
  return { pass: true, matches4, matches5 };
}

function consonantScoreOnPrefixN(inputIPA, targetIPA, prefixLen) {
  const a = toSymbols(prefixIPA(inputIPA, prefixLen));
  const b = toSymbols(prefixIPA(targetIPA, prefixLen));

  let exactConsonantMatches = 0;
  let score = 0;

  for (let i = 0; i < prefixLen; i++) {
    const sa = a[i];
    const sb = b[i];
    const aIsCons = isConsonant(sa);
    const bIsCons = isConsonant(sb);
    const aIsVowel = sa && !aIsCons;
    const bIsVowel = sb && !bIsCons;

    if (aIsCons && bIsCons) {
      if (sa === sb) {
        exactConsonantMatches++;
        // Exact consonant match is a strong signal, but keep it below the level
        // where it makes results overly deterministic.
        score += 2;
        continue;
      }

      const ca = getIpaClass(sa);
      const cb = getIpaClass(sb);
      const aIsLG = ca === "liquid" || ca === "glide";
      const bIsLG = cb === "liquid" || cb === "glide";

      if (aIsLG && bIsLG) {
        // Only liquid ↔ glide is "very close" per spec; liquid↔liquid is not.
        if (ca !== cb) score += 2;
        else score += 0.8;
      } else if (aIsLG !== bIsLG) {
        const other = aIsLG ? cb : ca;
        if (other === "fricative") score += 0.1; // medium, low weight
        else if (other === "stop")
          score -= 0.2; // far vs liquid/glide, but must not dominate
        else score -= 1.5;
      } else {
        // stop vs non-stop should rank lower than liquid↔glide mismatches
        if (
          (ca === "stop" && cb !== "stop") ||
          (cb === "stop" && ca !== "stop")
        )
          score -= 2.5;
        else score -= 1.0;
      }
      continue;
    }

    // vowels give zero similarity (no positive score). Missing/shifted consonants hurt.
    if (aIsCons !== bIsCons) {
      const cons = aIsCons ? sa : sb;
      const consClass = getIpaClass(cons);
      score -= consClass === "stop" ? 1.0 : 0.5;
    }

    // very low-weight vowel tie-breaker (must not dominate)
    if (aIsVowel && bIsVowel && sa !== sb) score -= i === 1 ? 3.5 : 0.3;
  }

  return { score, exactConsonantMatches };
}

function phoneticDistance(
  inputIPA,
  targetIPA,
  {
    includeRejected = false,
    prefixLen = DEFAULT_PREFIX_LEN,
    gate1Len = DEFAULT_PREFIX_LEN - 1,
    gate2Len = DEFAULT_PREFIX_LEN,
  } = {}
) {
  const inputVariants = getIpaVariantsForScoring(inputIPA);
  const targetVariants = getIpaVariantsForScoring(targetIPA);

  const computeOne = (canonInput, canonTarget) => {
    const shifty = isShiftyPrefix(canonInput) || isShiftyPrefix(canonTarget);
    const secondA = toSymbols(prefixIPA(canonInput, 2))[1];
    const secondB = toSymbols(prefixIPA(canonTarget, 2))[1];
    const secondSameBonus =
      // Keep this bonus small; otherwise very common prefixes can dominate and
      // collapse diversity (e.g. many words share re-/de-/in- patterns).
      shifty && secondA && secondB && secondA === secondB ? 1.5 : 0;

    const gate = passesPrefixGates(canonInput, canonTarget, {
      gate1Len,
      gate2Len,
    });
    if (!gate.pass) {
      if (!includeRejected) return Infinity;
      const REJECT_BASE = 1e9;
      const m4 = gate.matches4 ?? 0;
      const m5 = gate.matches5 ?? 0;
      const rejectPenalty = (2 - m4) * 1000 + (2 - m5) * 500;
      const { score: consonantScore } = consonantScoreOnPrefixN(
        canonInput,
        canonTarget,
        prefixLen
      );
      // For short words like pʊl vs plʊ..., order may differ; reward 3-symbol "bag" overlap strongly.
      const bag3 = bagMatchCountOnPrefix(canonInput, canonTarget, 3);
      const bagCons3 = bagMatchCountOnPrefix(
        canonInput,
        canonTarget,
        3,
        isConsonant
      );
      // Also reward consonant overlap on a wider window to prefer forms like polɪvær (p,l,r)
      // over unrelated but shorter matches.
      const bag7 = bagMatchCountOnPrefix(canonInput, canonTarget, 7);
      const bagCons7 = bagMatchCountOnPrefix(
        canonInput,
        canonTarget,
        7,
        isConsonant
      );
      const consBigramA = firstConsonantBigram(canonInput, 7);
      const consBigramB = firstConsonantBigram(canonTarget, 7);
      const consBigramBonus =
        consBigramA && consBigramA === consBigramB ? 900 : 0;
      // For rejected candidates, keep them after passed ones, but still rank them by consonant closeness
      // (so vowel-only coincidences like matching final 'e' don't dominate).
      return (
        REJECT_BASE +
        rejectPenalty +
        consonantScore * 50 -
        bag3 * 250 -
        bagCons3 * 350 -
        bag7 * 120 -
        bagCons7 * 520 -
        consBigramBonus -
        secondSameBonus * 80
      );
    }

    const p5a = prefixIPA(canonInput, prefixLen);
    const p5b = prefixIPA(canonTarget, prefixLen);

    const { score: consonantScore } = consonantScoreOnPrefixN(
      canonInput,
      canonTarget,
      prefixLen
    );
    const primaryScore = consonantScore + secondSameBonus;
    const d5 = editDistance(p5a, p5b) * 0.03; // very small weight
    return -primaryScore + d5;
  };

  let best = Infinity;
  for (const a of inputVariants) {
    for (const b of targetVariants) {
      const s = computeOne(a, b);
      if (s < best) best = s;
    }
  }
  return best;
}

function buildRankFeatures(
  inputIPA,
  targetIPA,
  { prefixLen, gate1Len, gate2Len } = {}
) {
  const inputVariants = getIpaVariantsForScoring(inputIPA);
  const targetVariants = getIpaVariantsForScoring(targetIPA);

  let best = null;
  for (const canonInput of inputVariants) {
    for (const canonTarget of targetVariants) {
      const firstTwoSame =
        prefixIPA(canonInput, 2) === prefixIPA(canonTarget, 2);

      const triLen = 3;
      const p3a = prefixIPA(canonInput, triLen);
      const p3b = prefixIPA(canonTarget, triLen);
      const match3 = prefixSimilarityCount(p3a, p3b, triLen, {
        allowInitialSEGate: false,
      });
      const consonantMatch3 = consonantMatchCountOnPrefix(
        canonInput,
        canonTarget,
        triLen
      );

      const p4a = prefixIPA(canonInput, gate1Len);
      const p4b = prefixIPA(canonTarget, gate1Len);
      const match4 = prefixSimilarityCount(p4a, p4b, gate1Len, {
        allowInitialSEGate: false,
      });
      const consonantMatch4 = consonantMatchCountOnPrefix(
        canonInput,
        canonTarget,
        gate1Len
      );

      const p5a = prefixIPA(canonInput, gate2Len);
      const p5b = prefixIPA(canonTarget, gate2Len);
      const match5 = prefixSimilarityCount(p5a, p5b, gate2Len, {
        allowInitialSEGate: false,
      });
      const consonantMatch5 = consonantMatchCountOnPrefix(
        canonInput,
        canonTarget,
        gate2Len
      );

      const gate = passesPrefixGates(canonInput, canonTarget, {
        gate1Len,
        gate2Len,
      });
      const { score: consonantScoreN } = consonantScoreOnPrefixN(
        canonInput,
        canonTarget,
        prefixLen
      );

      // Lower is better: keep old distance as "approx" tail tie-breaker.
      const approx = phoneticDistance(inputIPA, targetIPA, {
        includeRejected: true,
        prefixLen,
        gate1Len,
        gate2Len,
      });

      const current = {
        gatePass: gate.pass,
        firstTwoSame,
        match3,
        consonantMatch3,
        match4,
        consonantMatch4,
        match5,
        consonantMatch5,
        consonantScoreN,
        approx,
      };

      if (!best || current.approx < best.approx) best = current;
    }
  }

  return best;
}

// تابع اصلی جستجو
function findMostSimilarIPA(
  inputIPA,
  items,
  limit = 8,
  {
    includeRejected = false,
    prefixLen = DEFAULT_PREFIX_LEN,
    gate1Len = DEFAULT_PREFIX_LEN - 1,
    gate2Len = DEFAULT_PREFIX_LEN,
  } = {}
) {
  let mostFamiliar = items
    .map((item) => {
      const features = buildRankFeatures(inputIPA, item.ipa, {
        prefixLen,
        gate1Len,
        gate2Len,
      });
      const score = phoneticDistance(inputIPA, item.ipa, {
        includeRejected,
        prefixLen,
        gate1Len,
        gate2Len,
      });
      return { ...item, score, features };
    })
    .filter((item) => (includeRejected ? true : item.features.gatePass))
    .filter((item) => Number.isFinite(item.score))
    .sort((a, b) => a.score - b.score || a.ipa.localeCompare(b.ipa))
    .slice(0, limit);
  // console.log(`[convertors.js:795]`, mostFamiliar);
  return mostFamiliar;
}

module.exports = { getKeyWord };
