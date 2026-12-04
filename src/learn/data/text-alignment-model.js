export const anchorText = 'Asha moved to New York.';
/** The anchor sentence's PERSON annotation, kept fixed in the lesson's lab. */
export const personSpan = { start: 0, end: 4, type: 'PERSON' };

/** Code-point tokens with [start, end) offsets. 'punctuation' groups letters and
 * numbers and makes each other non-space symbol its own token; 'whitespace'
 * splits on whitespace only. */
export function tokenizeWithOffsets(text, policy = 'punctuation') {
  const chars = Array.from(text), tokens = [];
  let cursor = 0;
  const word = value => /[\p{L}\p{N}]/u.test(value);
  while (cursor < chars.length) {
    if (/\s/u.test(chars[cursor])) { cursor++; continue; }
    const start = cursor++;
    if (policy === 'whitespace') { while (cursor < chars.length && !/\s/u.test(chars[cursor])) cursor++; }
    else if (word(chars[start])) { while (cursor < chars.length && word(chars[cursor])) cursor++; }
    tokens.push({ text: chars.slice(start, cursor).join(''), start, end: cursor });
  }
  return tokens;
}

/** BIO tags for sorted, non-overlapping, token-aligned spans. */
export function bioTags(tokens, spans) {
  return tokens.map(token => {
    const span = spans.find(item => token.start >= item.start && token.end <= item.end);
    if (!span) return 'O';
    return `${token.start === span.start ? 'B' : 'I'}-${span.type}`;
  });
}

/** Strict alignment of one proposed PLACE span beside a fixed PERSON span.
 * reason: 'aligned' | 'empty' | 'start' (start inside a token or on no token) |
 * 'end' | 'overlap' (shares characters with the PERSON span). */
export function inspectPlaceSpan(text, start, end, policy = 'punctuation', fixed = personSpan) {
  const chars = Array.from(text), tokens = tokenizeWithOffsets(text, policy);
  const validRange = Number.isInteger(start) && Number.isInteger(end) && start >= 0 && end > start && end <= chars.length;
  const selected = validRange ? tokens.filter(token => token.end > start && token.start < end) : [];
  let reason = 'aligned';
  if (!validRange || selected.length === 0) reason = 'empty';
  else if (selected[0].start !== start) reason = 'start';
  else if (selected.at(-1).end !== end) reason = 'end';
  else if (start < fixed.end && fixed.start < end) reason = 'overlap';
  const fixedAligned = tokens.some(token => token.start === fixed.start) && tokens.some(token => token.end === fixed.end);
  const spans = [...(fixedAligned ? [fixed] : []), ...(reason === 'aligned' ? [{ start, end, type: 'PLACE' }] : [])]
    .sort((a, b) => a.start - b.start);
  return {
    chars, tokens, validRange, reason, aligned: reason === 'aligned', spans,
    substring: validRange ? chars.slice(start, end).join('') : '',
    cut: reason === 'start' ? selected[0] : reason === 'end' ? selected.at(-1) : null,
    tags: bioTags(tokens, spans),
  };
}

/** Single-span interface: the PLACE layer only, with no fixed PERSON span. */
export function inspectTextSpan(text, start, end, policy = 'punctuation') {
  const view = inspectPlaceSpan(text, start, end, policy, { start: -1, end: -1, type: 'NONE' });
  return { ...view, tags: bioTags(view.tokens, view.spans) };
}
