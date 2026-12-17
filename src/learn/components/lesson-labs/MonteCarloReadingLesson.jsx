import { Children, Fragment, cloneElement, isValidElement, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Code, CodeBlock } from '../content/Code.jsx';
import { H2, H3 } from '../content/Headings.jsx';
import { Prose } from '../content/Prose.jsx';
import { LessonIntro } from './LessonElements.jsx';
import { useTableFit } from './useTableFit.js';
import Draw from './MonteCarloReadingDrawings.jsx';
import { mcText } from './MonteCarloReadingPrimitives.jsx';
import text from '../../data/monte-carlo-reading-flow-text.js';

// Distribution notation such as X ~ N(0,1) uses single tildes; only ~~double~~ strikes through.
const gfm = [remarkGfm, { singleTilde: false }];
// Render _{…} and ^{…} in the manuscript as real subscripts and superscripts.
function remarkScripts() {
  const pattern = /([_^])\{([^{}]*)\}/g;
  const visit = node => {
    if (!node.children) return;
    node.children = node.children.flatMap(child => {
      if (child.type !== 'text' || !pattern.test(child.value)) { visit(child); return [child]; }
      pattern.lastIndex = 0;
      const parts = [];
      let last = 0;
      for (const match of child.value.matchAll(pattern)) {
        if (match.index > last) parts.push({ type: 'text', value: child.value.slice(last, match.index) });
        parts.push({ type: 'mcScript', data: { hName: match[1] === '_' ? 'sub' : 'sup' }, children: [{ type: 'text', value: match[2] }] });
        last = match.index + match[0].length;
      }
      if (last < child.value.length) parts.push({ type: 'text', value: child.value.slice(last) });
      return parts;
    });
  };
  return tree => { visit(tree); };
}
const remarkPlugins = [gfm, remarkScripts];

function CompleteProgramme({ file }) {
  const programme = text.programmes[file];
  if (!programme) throw new Error(`Missing complete programme ${file}`);
  return <section className="mc-programme" id={`mc-file-${file.replace(/\.py$/, '')}`} aria-label={`Complete ${file}`}>
    <Markdown excerptFile={`${file.replace(/\.py$/, '')}-excerpt.py`}>{programme.explanation}</Markdown>
    <Prose>Save the complete file as <Code>{file}</Code> and run <Code>python {file}</Code> in the environment described above.</Prose>
    <CodeBlock language="python" filename={file} title={file} downloadUrl={`/learn-assets/monte-carlo-mcmc/${file}`}>{programme.code}</CodeBlock>
    <Prose>Recorded output for this complete file</Prose>
    <CodeBlock language="output" filename={`${file.replace(/\.py$/, '')}-output.txt`}>{programme.output}</CodeBlock>
  </section>;
}

function Practice() {
  return <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice" aria-label="Practice tasks">
    {text.practice.map((task, index) => <div className="lesson-exercise" data-lesson-exercise={index + 1} key={task.title}>
      <H3>{`${index + 1}. ${task.title}`}</H3>
      <Markdown>{`**Task.** ${task.task}`}</Markdown>
      <details><summary>Hint</summary><Markdown>{task.hint}</Markdown></details>
      <details><summary>Solution and checks</summary><Markdown>{task.solution}</Markdown></details>
    </div>)}
  </section>;
}

function ReadingParagraph({ children }) {
  const output = [];
  let current = [];
  const flush = () => { if (current.length) { output.push(<Prose key={`p${output.length}`}>{current}</Prose>); current = []; } };
  for (const child of Children.toArray(children)) {
    if (typeof child !== 'string') { current.push(child); continue; }
    const pattern = /\[MC_(DRAW_(M\d{2})|FILE_([^\]]+)|(PRACTICE))\]/g;
    let start = 0;
    for (const match of child.matchAll(pattern)) {
      const before = child.slice(start, match.index);
      if (before.trim()) current.push(before);
      flush();
      output.push(match[2] ? <Draw key={`d${output.length}`} id={match[2]} /> : match[4] ? <Practice key="practice" /> : <CompleteProgramme key={`f${output.length}`} file={match[3]} />);
      start = match.index + match[0].length;
    }
    const remaining = child.slice(start);
    if (remaining.trim()) current.push(remaining);
  }
  flush();
  return <Fragment>{output}</Fragment>;
}
// A long inline call such as statistics.variance(groups) may wrap after "(" , "," or "=" rather than
// inside a word; the shared code-break check (FileName.jsx) still vets each hint.
const callBreaks = children => {
  const text = Children.toArray(children);
  if (text.length !== 1 || typeof text[0] !== 'string' || text[0].length <= 16 || !/[(,=]./.test(text[0])) return children;
  return text[0].split(/(?<=[(,=])(?=.)/).flatMap((part, i) => i ? [<wbr key={i} />, part] : [part]);
};
const components = {
  p: ReadingParagraph,
  h2: ({ children }) => <H2>{Children.toArray(children).join('')}</H2>,
  h3: ({ children }) => <H3>{children}</H3>,
  code: ({ className, children }) => className ? <code className={className}>{children}</code> : <Code>{callBreaks(children)}</Code>,
  table: ManuscriptTable,
};

const rowsOf = section => Children.toArray(section?.props?.children).filter(row => isValidElement(row));
const cellsOf = row => Children.toArray(row.props.children).filter(cell => isValidElement(cell));

// A manuscript table uses the shared reflow table: it stays a table where it fits and otherwise shows
// one labelled block per row (lessons.css, useTableFit), so it never scrolls sideways.
function ManuscriptTable({ children }) {
  const wrap = useRef(null);
  const parts = Children.toArray(children).filter(part => isValidElement(part));
  const head = parts.find(part => part.type === 'thead');
  const body = parts.find(part => part.type === 'tbody');
  const labels = rowsOf(head).flatMap(row => cellsOf(row).map(cell => mcText(cell.props.children)));
  const rows = rowsOf(body);
  useTableFit(wrap, labels.length, rows.length);
  const labelled = body && cloneElement(body, {}, rows.map(row => cloneElement(row, {}, cellsOf(row).map((cell, j) => cloneElement(cell, { 'data-label': labels[j] })))));
  return <div ref={wrap} className="mc-table-region lesson-table-wrap lesson-table-wrap--reflow" data-stack="" data-long={rows.length > 12 ? '' : undefined} role="region" tabIndex={0} aria-label="Lesson table"><table className="mc-manuscript-table">{head}{labelled}</table></div>;
}
function Markdown({ children, excerptFile }) {
  const localComponents = { ...components, pre: ({ children: codeChildren }) => {
    const code = Children.toArray(codeChildren)[0];
    return <CodeBlock language="python" title="Exact excerpt; use the complete file below to run" filename={excerptFile}>{code.props.children}</CodeBlock>;
  } };
  return <ReactMarkdown remarkPlugins={remarkPlugins} components={localComponents}>{children}</ReactMarkdown>;
}

export default function MonteCarloReadingLesson() {
  return <div className="lesson-pilot lesson-flow monte-carlo-mcmc-lesson">
    <LessonIntro prerequisites={text.prerequisites}>{text.summary}</LessonIntro>
    <Prose>{text.route}</Prose>
    <Markdown>{text.manuscript}</Markdown>
  </div>;
}
