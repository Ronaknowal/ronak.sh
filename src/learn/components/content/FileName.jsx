import { Fragment } from 'react';

const breakPoints = /(?<=[_/-])|(?=\.)/;

/** A file name that can wrap after "_", "-" or "/", or before ".", never inside a word or its
 * extension. The `.file-name` rule in lesson-code.css stops inherited `overflow-wrap: anywhere`
 * from splitting a word; a word wider than the whole line still breaks rather than overflow. */
export function FileName({ name }) {
  return <span className="file-name">{String(name ?? '').split(breakPoints).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)}</span>;
}

/** Plain text (a code title or heading) in which identifier-like words (snake_case names, paths,
 * file names) get the same break points as FileName; ordinary words and sentence punctuation
 * are left alone. Non-string children pass through unchanged. */
export function BreakableText({ children }) {
  if (typeof children !== 'string') return children;
  return children.split(/(\s+)/).map((word, i) => /\w_\w|\w\/\w|\w\.[A-Za-z]\w*$/.test(word) && !/\s/.test(word)
    ? <FileName key={i} name={word} /> : word);
}

const fileNameText = /^[\w.-]*\w\.[A-Za-z][A-Za-z0-9]{0,7}$|^[\w.-]+(?:\/[\w.-]+)+\/?$/;

/** Lessons write file links and inline file names as plain text (`<a download>x_y.py</a>`,
 * `<code>x_y.py</code>`), which shared `overflow-wrap: anywhere` rules split mid-word. After a
 * lesson renders, give each such single-text element FileName's break points. The text node is
 * split in place (React keeps its node, now holding the first segment), so copied text is
 * unchanged; elements that already have markup inside are left alone. Safe to run repeatedly. */
export function addFileNameBreaks(root) {
  for (const element of root.querySelectorAll('a, code')) {
    const text = element.firstChild;
    if (element.childNodes.length !== 1 || text.nodeType !== Node.TEXT_NODE || element.closest('pre')) continue;
    const value = text.data.trim();
    if (value !== text.data || !fileNameText.test(value)) continue;
    const parts = value.split(breakPoints);
    if (parts.length < 2) continue;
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
