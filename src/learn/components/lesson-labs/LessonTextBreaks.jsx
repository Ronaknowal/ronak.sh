import { Children, cloneElement, isValidElement } from 'react';
import { FileName, isIdentifierLike } from '../content/FileName.jsx';
import { Code } from '../content/Code.jsx';

/* Break points for long unspaced runs in lesson prose (`S(4)=exp(−.8)≈.449329`,
 * `concordant/discordant/tie`, `KaplanMeierFitter(alpha=.05).fit(times,event)`).
 *
 * At 390 px with a 32 px default font a reading line holds about 18 characters, so such a run is
 * wider than the line and `overflow-wrap: break-word` would split it at an arbitrary letter or
 * digit. Here a <wbr> is placed only at a natural point: after = ≈ ≤ ≥ < > → , ; and, in code, (;
 * before a binary + − × · or a method-chain "." ; after "/" between two letters; after the "(" of a
 * function call. The text and its
 * copy are unchanged. Runs of at most SHORT characters, numbers and words get no break point.
 * File names and identifiers use the shared FileName rule. Only plain strings and the direct
 * string children of inline code/strong/em/a/span are processed; math components are left alone. */
const SHORT = 12;
const after = new Set(['=', '≈', '≤', '≥', '<', '>', '→', ',', ';']);
const before = new Set(['+', '−', '×', '·']);
const letter = /\p{L}/u;
const opening = /[([{=≈≤≥<>→,;+−×·^_/]/;

function breakOffsets(token, code) {
  const chars = [...token];
  if (chars.length <= SHORT) return [];
  const offsets = new Set();
  for (let i = 1; i < chars.length; i++) {
    const prev = chars[i - 1], next = chars[i];
    // No line starts with closing punctuation or a sentence-final full stop.
    if (/[\s),;\]}:!?]/.test(next) || (/['"]/.test(next) && !after.has(prev) && prev !== '(') || (next === '.' && (i === chars.length - 1 || /\s/.test(chars[i + 1])))) continue;
    if (after.has(prev) || (prev === '(' && (code || /[\p{L}_]{4}$/u.test(chars.slice(Math.max(0, i - 5), i - 1).join(''))))) offsets.add(i);
    else if (before.has(next) && i > 1 && !opening.test(prev)) offsets.add(i);
    else if (prev === '/' && i > 1 && letter.test(chars[i - 2]) && letter.test(next)) offsets.add(i);
    else if (code && next === '.' && prev === ')') offsets.add(i);
    // Long identifiers in code break after "_" (never inside a word), as FileName does.
    else if (code && prev === '_' && /[\p{L}\p{N}]/u.test(next) && i > 2) offsets.add(i);
    else if (next === '∫' && !opening.test(prev)) offsets.add(i);
  }
  // Never leave a single character alone at either end of a line piece.
  return [...offsets].filter(i => i > 1 && i < chars.length - 1).sort((a, b) => a - b);
}

/** One string with <wbr> at the break points above. `code` adds the "(" and method-chain points. */
export function softBreaks(text, { code = false, keyPrefix = 'b' } = {}) {
  if (typeof text !== 'string') return text;
  const out = [];
  let k = 0;
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/^\s+$/.test(part)) { out.push(part); continue; }
    const core = part.replace(/^[("'[]+|[),;:!?'".\]]+$/g, '');
    if (isIdentifierLike(core) && [...core].length > 16 && !/[=(,]/.test(core)) {
      const start = part.indexOf(core);
      if (start > 0) out.push(part.slice(0, start));
      out.push(<FileName key={`${keyPrefix}f${k++}`} name={core} />);
      if (start + core.length < part.length) out.push(part.slice(start + core.length));
      continue;
    }
    const chars = [...part];
    const offsets = breakOffsets(part, code);
    if (!offsets.length) { out.push(part); continue; }
    let last = 0;
    for (const at of offsets) { out.push(chars.slice(last, at).join('')); out.push(<wbr key={`${keyPrefix}w${k++}`} />); last = at; }
    out.push(chars.slice(last).join(''));
  }
  // Merge neighbouring strings so React keeps one text node per run.
  const merged = [];
  for (const piece of out) {
    if (typeof piece === 'string' && typeof merged.at(-1) === 'string') merged[merged.length - 1] += piece;
    else merged.push(piece);
  }
  return merged.length === 1 ? merged[0] : merged;
}

const inline = new Set(['code', 'strong', 'em', 'a', 'span', 'b', 'i']);

/** Children of a prose element with soft breaks in their plain text and in simple inline wrappers
 * (code, the shared Code component, strong, em, a, span) whose only child is a string. */
export function withSoftBreaks(children) {
  return Children.map(children, (child, index) => {
    // A bare "/" between two inline code names (`A`/`B`) may end a line.
    if (child === '/') return ['/', <wbr key={`s${index}w`} />];
    if (typeof child === 'string') return softBreaks(child, { keyPrefix: `s${index}` });
    if (isValidElement(child) && (child.type === Code || (typeof child.type === 'string' && inline.has(child.type))) && typeof child.props.children === 'string') {
      const code = child.type === 'code' || child.type === Code;
      return cloneElement(child, undefined, softBreaks(child.props.children, { code, keyPrefix: `c${index}` }));
    }
    return child;
  });
}
