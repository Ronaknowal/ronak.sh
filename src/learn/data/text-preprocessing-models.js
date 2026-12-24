// Text operations used by the drawings and labs of the text preprocessing lesson.
// Offsets count code points, as in the lesson's Python programs.

const encoder = new TextEncoder();
export const codePoints = text => [...text];
export const byteLength = text => encoder.encode(text).length;
export const hexBytes = text => [...encoder.encode(text)].map(byte => byte.toString(16).toUpperCase().padStart(2, '0'));
export const codeName = character => `U+${character.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('und', { granularity: 'grapheme' }) : null;
/** Whole graphemes. Without Intl.Segmenter, combining marks and joined emoji are gathered by a short rule. */
export function graphemes(text) {
  if (segmenter) return [...segmenter.segment(text)].map(part => part.segment);
  return text.match(/\P{M}(?:\p{M}|\u200d.|\p{Emoji_Modifier})*/gsu) ?? [];
}

/** Nested units with their positions, counted in bytes, code points and graphemes. */
export function units(text) {
  let byte = 0, point = 0;
  return graphemes(text).map((grapheme, index) => ({
    grapheme, index,
    points: codePoints(grapheme).map(character => {
      const bytes = hexBytes(character).map(hex => ({ hex, at: byte++ }));
      return { character, name: codeName(character), at: point++, bytes };
    }),
  }));
}

/** Keep the first `count` units of the chosen kind and say what the cut does to the text. */
export function cut(text, unit, count) {
  const whole = units(text);
  let keptPoints = 0, looseBytes = 0;
  if (unit === 'graphemes') keptPoints = whole.slice(0, count).reduce((sum, g) => sum + g.points.length, 0);
  else if (unit === 'code points') keptPoints = count;
  else {
    let used = 0;
    for (const character of codePoints(text)) {
      const size = byteLength(character);
      if (used + size > count) break;
      used += size; keptPoints += 1;
    }
    looseBytes = count - used;
  }
  const kept = codePoints(text).slice(0, keptPoints).join('');
  let edge = 0;
  const broken = whole.find(g => { const start = edge; edge += g.points.length; return start < keptPoints && keptPoints < edge; });
  return { kept, keptPoints, looseBytes, brokenGrapheme: broken ? broken.grapheme : null, damage: looseBytes ? 'bytes' : broken ? 'grapheme' : 'none' };
}

/* ------------------------------------------------------------ comparison keys */

// JavaScript has no casefold. Going up and down again, one code point at a time, gives the same result as
// Python's casefold (ß to ss, ς to σ, ﬁ to fi), with two exceptions: ı stays, and Cherokee folds to capitals.
const foldOne = c => (c === 'ı' ? c : /\p{Script=Cherokee}/u.test(c) ? c.toUpperCase() : c.toLowerCase().toUpperCase().toLowerCase());
export const fold = text => [...text].map(foldOne).join('');
export const KEYS = {
  exact: text => text,
  nfc: text => text.normalize('NFC'),
  match: text => fold(text.normalize('NFD')).normalize('NFD'),
  loose: text => fold(text.normalize('NFKD')).normalize('NFKD'),
};

/* ------------------------------------------------------------ cutting words */

const PIECE = /https?:\/\/[^\s<>"“”]*[^\s<>"“”.,;:!?)]|[\p{L}\p{M}\p{N}_.+-]+@[\p{L}\p{N}_]+(?:[.-][\p{L}\p{N}_]+)*\.[\p{L}\p{N}_]+|(?:\p{L}\.){2,}|\p{N}+(?:[.,:]\p{N}+)*|[\p{L}\p{M}\p{N}_]+(?:['’-][\p{L}\p{M}\p{N}_]+)*|[^\p{L}\p{M}\p{N}_\s]/gu;
export const RULERS = {
  whitespace: text => text.split(/\s+/).filter(Boolean),
  runs: text => text.match(/[\p{L}\p{M}\p{N}_]+/gu) ?? [],
  final: text => text.match(PIECE) ?? [],
};
export const words = text => RULERS.final(text).filter(piece => /[\p{L}\p{N}]/u.test(piece));

/** Greedy dictionary cutting: at each place take the longest listed word. */
export function longestMatch(text, dictionary) {
  const letters = codePoints(text), out = [];
  for (let at = 0; at < letters.length;) {
    let size = letters.length - at;
    while (size > 1 && !dictionary.includes(letters.slice(at, at + size).join(''))) size -= 1;
    out.push(letters.slice(at, at + size).join(''));
    at += size;
  }
  return out;
}

/* ------------------------------------------------------------ near-duplicates */

export function shingles(text, k = 3) {
  const list = words(KEYS.match(text)), out = [];
  for (let i = 0; i + k <= list.length; i += 1) out.push(list.slice(i, i + k).join(' '));
  return [...new Set(out)];
}
export function jaccard(a, b) {
  const left = new Set(shingles(a)), right = new Set(shingles(b));
  const shared = [...left].filter(item => right.has(item)).length, all = left.size + right.size - shared;
  return { shared, all, value: all ? shared / all : 0 };
}
