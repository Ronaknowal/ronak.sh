/* Break rule shared by every file name and identifier on a lesson page.
 *
 * 1. A token of at most WHOLE_TOKEN characters gets no break point. The narrowest supported reading
 *    column (390 px wide with a 32 px default font) is 350 px, about 20 inline-code characters;
 *    16 leaves room for list indents, callouts and code headers. Such a token moves to the next line
 *    whole (`overflow-wrap: break-word`), so `agent_loop.py` never shows as `agent_` / `loop.py`.
 * 2. A longer token may break after "_", "-", "/", "\" or ":", or before ".", never inside a word.
 * 3. An extension stays attached to the word before it: the last ".ext" of the token, and any short
 *    inner one such as ".py" in `build_corpus.py.stdout.txt`, never starts a line.
 * 4. A run of separators (the "//" in a URL) stays together, and a number (`0.95`) never splits.
 * Chromium and Edge break at <wbr> even inside `white-space: nowrap`, so addFileNameBreaks skips an
 * element whose computed white-space keeps the line whole. */
export const WHOLE_TOKEN = 16;
const separatorPoints = /(?<=[_/\\:-])|(?=\.)/;
// A file extension is short (`.py`, `.json`, `.ipynb`); a longer final part (`.append`) is a name.
const finalExtension = /^\.[A-Za-z][A-Za-z0-9]{0,4}$/;
const innerExtension = /^\.[A-Za-z][A-Za-z0-9]{0,3}$/;
const separatorsOnly = /^[_/\\:.-]+$/;
const trailingPunctuation = /[),;:!?'"\]}]+$/;

/** The pieces of `text` between allowed break points (rules 1-4 above). One piece means no break. */
export function breakSegments(text, { keepShort = true } = {}) {
  const value = String(text ?? '');
  // Length is judged on the name itself, without surrounding brackets or punctuation (`positions[:,`).
  if (keepShort && value.replace(/^[^\w./]+|[^\w]+$/g, '').length <= WHOLE_TOKEN) return [value];
  const pieces = value.split(separatorPoints).filter(Boolean);
  const merged = [];
  pieces.forEach((piece, i) => {
    const last = i === pieces.length - 1;
    const previous = merged.at(-1) ?? '';
    const attach = merged.length > 0 && (separatorsOnly.test(piece) || innerExtension.test(piece)
      || (last && finalExtension.test(piece.replace(trailingPunctuation, '')))
      || (/^\.\d/.test(piece) && /\d$/.test(previous)));
    if (attach) merged[merged.length - 1] += piece;
    else merged.push(piece);
  });
  return merged;
}

/** A file name that can wrap only at the points breakSegments allows. The `.file-name` rule in
 * lesson-code.css stops inherited `overflow-wrap: anywhere` from splitting a word; a word wider
 * than the whole line still breaks rather than overflow. */
export function FileName({ name }) {
  return <span className="file-name">{breakSegments(name).flatMap((part, i) => i > 0 ? [<wbr key={i} />, part] : [part])}</span>;
}

const identifierChars = /^[\w.:/\\@=+~-]+$/;
const fileNameText = /^[\w.-]*\w\.[A-Za-z][A-Za-z0-9]{0,7}$|^[\w.-]+(?:\/[\w.-]+)+\/?$/;
/** File names, paths and dotted, colon or snake_case identifiers (`gen_ai.usage.input_tokens`,
 * `vllm:num_requests_waiting`); not ordinary words, numbers or sentence punctuation. */
export function isIdentifierLike(word) {
  return fileNameText.test(word) || (identifierChars.test(word) && /[A-Za-z]/.test(word) && /\w[_.:/\\]\w/.test(word));
}

/** Plain text (a code title or heading) in which identifier-like words get FileName's break
 * points; ordinary words and sentence punctuation are left alone. Non-string children pass
 * through unchanged. */
export function BreakableText({ children }) {
  if (typeof children !== 'string') return children;
  return children.split(/(\s+)/).map((word, i) => !/\s/.test(word) && isIdentifierLike(word.replace(/[),;!?]+$/, ''))
    ? <FileName key={i} name={word} /> : word);
}

/* React replaces the whole text of an element whose only child is a string, so splitting that text
 * node is safe. A text node React renders beside other (possibly empty) children is tracked as its
 * own node and would be updated in only its first piece, so such elements are left alone. */
function reactOwnsSeparateText(element) {
  const key = Object.keys(element).find(name => name.startsWith('__reactProps$'));
  return Boolean(key) && typeof element[key]?.children !== 'string';
}

function keepsLineWhole(element) {
  const style = getComputedStyle(element);
  return style.textWrapMode === 'nowrap' || /^(?:nowrap|pre)$/.test(style.whiteSpace);
}

/** The offsets inside `word` where a break is allowed: breakSegments' points, plus the point just
 * after a dot that breakSegments would break before (a lesson's "break after ." hint), except where
 * that would start a line with the final extension or split a number. */
function allowedOffsets(word, keepShort = true) {
  const allowed = new Set();
  let offset = 0;
  const pieces = breakSegments(word, { keepShort });
  pieces.forEach((piece, i) => {
    if (i > 0) {
      allowed.add(offset);
      if (piece.startsWith('.') && piece.length > 1) allowed.add(offset + 1);
    }
    offset += piece.length;
  });
  return allowed;
}

/** Whether a lesson hint at offset `at` inside the unspaced `word` stays. A word whose core (without
 * surrounding brackets, quotes and punctuation) is a name follows the identifier rule inside that
 * core, judging shortness on the whole word so a quoted key (`"attention_factor":`) keeps its hint.
 * Anything else (`StaticCache(config=model.config,`) keeps hints next to punctuation such as ( = , [
 * and loses only those inside a word or number, before closing punctuation or "_", or beside the
 * final-extension dot. */
function keepHint(word, at) {
  const lead = word.match(/^[^\w.\\/]*/)[0].length;
  const core = word.slice(lead).replace(/[^\w]+$/, '');
  if (core && isIdentifierLike(core)) {
    if (at > lead && at < lead + core.length) {
      if (word.length <= WHOLE_TOKEN) return false;
      if (allowedOffsets(core, false).has(at - lead)) return true;
    } else if (at === lead + core.length) return false;
  }
  const before = word[at - 1], after = word[at];
  // A line never ends with only punctuation from this word (`/` of `/metrics`).
  if (!/[\p{L}\p{N}]/u.test(word.slice(0, at))) return false;
  if (/[\p{L}\p{N}]/u.test(before) && /[\p{L}\p{N}]/u.test(after)) return false;
  if (/[:,;)\]}_!?'"]/.test(after) && !/[([{=]/.test(before)) return false;
  if ((before === '.' && /\d/.test(word[at - 2] || '') && /\d/.test(after)) || (after === '.' && /\d/.test(before) && /\d/.test(word[at + 1] || ''))) return false;
  const bare = rest => rest.replace(trailingPunctuation, '');
  if (after === '.' && finalExtension.test(bare(word.slice(at)))) return false;
  if (before === '.' && finalExtension.test(bare(word.slice(at - 1)))) return false;
  return true;
}

/* Some lessons put their own <wbr> into names (`find_<wbr />mentions`, or a helper that adds one after
 * every "." and "_"). Each such hint is checked against the shared rule, word by word: a hint inside
 * a short word, before or after a final extension, inside a number or mid-word is hidden with
 * `data-hold-break` (lesson-code.css); a hint at an allowed point or between words is kept. The
 * <wbr> elements stay in place because React owns them, and the check is repeated when the text
 * changes. Applies to a/code elements holding only text, <wbr> and <span> pieces. */
function normaliseLessonBreaks(element) {
  if (!element.querySelector('wbr') || element.closest('pre')) return false;
  if (![...element.querySelectorAll('*')].every(node => node.nodeName === 'WBR' || node.nodeName === 'SPAN')) return false;
  let text = '';
  const hints = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) text += node.data;
    else if (node.nodeName === 'WBR') hints.push([node, text.length]);
  }
  let held = false;
  for (const [hint, at] of hints) {
    let keep = at === 0 || at === text.length || /\s/.test(text[at - 1]) || /\s/.test(text[at]);
    if (!keep) {
      let start = at; while (start > 0 && !/\s/.test(text[start - 1])) start--;
      let end = at; while (end < text.length && !/\s/.test(text[end])) end++;
      keep = keepHint(text.slice(start, end), at - start);
    }
    if (keep) hint.removeAttribute('data-hold-break');
    else { hint.setAttribute('data-hold-break', ''); held = true; }
  }
  if (held) element.style.overflowWrap = 'break-word';
  return true;
}

/** Lessons write file links and inline identifiers as plain text (`<a download>x_y.py</a>`,
 * `<code>x_y.py</code>`), which shared `overflow-wrap: anywhere` rules split mid-word. After a
 * lesson renders, give each such single-text element breakSegments' break points (or none, for a
 * short token) and `overflow-wrap: break-word`, so it splits mid-word only when one piece is wider
 * than the whole line. The text node is split in place (React keeps its node, now holding the first
 * segment), so copied text is unchanged; elements with markup inside, elements inside <pre>, and
 * elements whose white-space keeps the line whole are left alone. Safe to run repeatedly. */
export function addFileNameBreaks(root) {
  const elements = [...root.querySelectorAll('a, code')];
  if (root.matches?.('a, code')) elements.unshift(root);
  for (const element of elements) {
    if (normaliseLessonBreaks(element)) continue;
    const text = element.firstChild;
    if (element.childNodes.length !== 1 || text.nodeType !== Node.TEXT_NODE || element.closest('pre')) continue;
    const value = text.data.trim();
    if (value !== text.data || !isIdentifierLike(value) || reactOwnsSeparateText(element) || keepsLineWhole(element)) continue;
    const parts = breakSegments(value);
    let node = text;
    for (const part of parts.slice(0, -1)) {
      const next = node.splitText(part.length);
      element.insertBefore(document.createElement('wbr'), next);
      node = next;
    }
    element.style.overflowWrap = 'break-word';
    element.style.hyphens = 'manual';
  }
}

function scrollName(pre) {
  const caption = pre.closest('figure')?.querySelector('figcaption')?.textContent.trim();
  if (caption) return caption.length > 80 ? `${caption.slice(0, 77)}…` : caption;
  const kind = String(pre.className);
  if (/prompt/i.test(kind)) return 'Prompt';
  if (/trace|traceback/i.test(kind)) return 'Trace';
  if (/console|output|stdout|log|readout/i.test(kind)) return 'Output';
  if (pre.querySelector('code')) return 'Code';
  return 'Text';
}

/** A lesson's own <pre> (a practice solution, a prompt, a trace) that scrolls sideways must be
 * reachable by keyboard and named, like CodeBlock's: tabIndex 0 and an aria-label of the form
 * "<name>; scroll horizontally when needed" (no extra landmark role, as CodeBlock adds none). A
 * label the lesson already gave is kept. Code keeps its line breaks and indentation, so the box
 * scrolls instead of wrapping. Marks only boxes that do scroll, and unmarks a box this function
 * marked once it no longer scrolls (wider column, smaller text). */
export function labelScrollingCode(root) {
  for (const pre of root.querySelectorAll('pre')) {
    if (pre.closest('.lesson-code')) continue;
    const mark = pre.getAttribute('data-scroll-label');
    if (mark === null && pre.hasAttribute('tabindex')) continue;
    const scrolls = pre.getClientRects().length > 0 && pre.scrollWidth > pre.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(pre).overflowX);
    if (scrolls && mark === null) {
      const named = pre.hasAttribute('aria-label') || pre.hasAttribute('aria-labelledby');
      pre.setAttribute('data-scroll-label', named ? 'kept' : 'added');
      pre.tabIndex = 0;
      if (!named) pre.setAttribute('aria-label', `${scrollName(pre)}; scroll horizontally when needed`);
    } else if (!scrolls && mark !== null) {
      pre.removeAttribute('data-scroll-label');
      pre.removeAttribute('tabindex');
      if (mark === 'added') pre.removeAttribute('aria-label');
    }
  }
}
