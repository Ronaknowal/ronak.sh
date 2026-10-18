import { Children } from 'react';
import { Prose } from '../content';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { subscripts } from './CategoryTheoryDrawingKit.jsx';

// Prose whose plain-text runs render "η_A" as η with a real subscript A, matching the drawings.
export function P({ children, ...props }) {
  return <Prose {...props}>{Children.map(children, child => typeof child === 'string' ? subscripts(child) : child)}</Prose>;
}

// A complete programme from public/learn-assets/category-theory with its recorded output.
export function Programme({ file }) {
  return <div className="ct-programme" data-programme={file}>
    <RemoteCodeBlock source={`/learn-assets/category-theory/${file}`} filename={file} language="python" />
    <RemoteCodeBlock source={`/learn-assets/category-theory/${file}.stdout.txt`} filename={`${file}.stdout.txt`} language="output" />
  </div>;
}

// A visible, marked extension of a section (not a disclosure).
export function Deeper({ title, children }) {
  return <section data-lesson-teaching="" className="lesson-teaching-section">
    <h3 className="lesson-teaching-section__title">Deeper: {title}</h3>
    {children}
  </section>;
}

export const lessonLink = (path, anchor, module = 'math-foundations') =>
  `/learn/path/full-curriculum/${path}?module=${module}${anchor ? `#${anchor}` : ''}`;
