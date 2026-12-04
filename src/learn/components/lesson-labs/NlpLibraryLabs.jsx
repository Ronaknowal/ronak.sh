import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Key, Slider, ink } from './nlp-libraries/NlpShared.jsx';
import { StripMarks, layoutStrip } from './nlp-libraries/NlpFigures.jsx';
import { anchorText, inspectPlaceSpan, personSpan } from '../../data/text-alignment-model.js';

export { SubwordFigure as SubwordLabelFigure } from './nlp-libraries/NlpFigures.jsx';

const halfOpen = (start, end) => `[${start},${end})`;
const tagColour = tag => (tag.endsWith('PERSON') ? ink.person : tag.endsWith('PLACE') ? ink.place : ink.muted);

/** A quoted source slice that wraps only at its own spaces: each word is kept whole,
 * and a space at either edge stays glued to its quotation mark. */
function QuotedSlice({ text }) {
  const words = text.split(' ');
  let leading = 0, trailing = 0;
  while (words.length > 1 && words[0] === '') { words.shift(); leading += 1; }
  while (words.length > 1 && words.at(-1) === '') { words.pop(); trailing += 1; }
  words[0] = `“${' '.repeat(leading)}${words[0]}`;
  words[words.length - 1] = `${words.at(-1)}${' '.repeat(trailing)}”`;
  return <>{words.map((word, index) => <span key={index}>{index ? ' ' : ''}<span className="nlp-nowrap">{word}</span></span>)}</>;
}

/** The anchor sentence with a fixed PERSON span and one proposed PLACE span whose
 * start and end the reader moves; the tokenizer contract decides whether it aligns. */
export function TextOffsetLab() {
  const [start, setStart] = useState(14);
  const [end, setEnd] = useState(22);
  const [policy, setPolicy] = useState('punctuation');
  const view = inspectPlaceSpan(anchorText, start, end, policy);
  const n = view.chars.length;
  const spans = [
    { ...personSpan, label: `PERSON ${halfOpen(personSpan.start, personSpan.end)}`, colour: ink.person, fill: ink.personFill },
    ...(view.validRange ? [{
      start, end, type: 'PLACE', raise: 1, colour: ink.place,
      label: `${view.aligned ? 'PLACE' : 'rejected'} ${halfOpen(start, end)}`,
      fill: view.aligned ? ink.placeFill : undefined, dash: view.aligned ? undefined : '5 4',
    }] : []),
  ];
  const options = {
    chars: view.chars, tokens: view.tokens, spans,
    tokenLabels: (token, index) => [{ text: halfOpen(token.start, token.end) }, { text: view.tags[index], colour: tagColour(view.tags[index]) }],
  };
  const describe = `The sentence ${anchorText} as ${n} code-point cells numbered 0 to ${n - 1}. A fixed rose PERSON bracket covers [0,4). The proposed PLACE span ${halfOpen(start, end)} ${view.validRange ? (view.aligned ? 'is drawn as a solid amber bracket' : 'is drawn as a dashed amber bracket marked rejected') : 'is empty and not drawn'}. Under the cells, the ${view.tokens.length} tokens of the ${policy === 'whitespace' ? 'whitespace-only' : 'letters and numbers plus punctuation'} tokenizer carry their intervals and tags: ${view.tokens.map((token, index) => `${token.text} ${halfOpen(token.start, token.end)} ${view.tags[index]}`).join('; ')}.`;
  const cut = view.cut;
  const slice = view.validRange ? <QuotedSlice text={view.substring} /> : null;
  let message;
  if (view.reason === 'aligned') {
    message = <>The slice {slice} starts where a token starts and ends where a token ends, so it becomes {view.tags.filter(tag => tag.endsWith('PLACE')).length === 1 ? 'one B‑PLACE tag' : 'B‑PLACE on its first token and I‑PLACE on the rest'}. Asha keeps B‑PERSON from the fixed PERSON span; every other token is O.</>;
  } else if (view.reason === 'empty') {
    message = view.validRange
      ? <>The slice {slice} contains no token, so there is nothing to tag. Asha keeps B‑PERSON; every other token is O.</>
      : <>The interval {halfOpen(start, end)} is empty: choose an end greater than the start. Asha keeps B‑PERSON; every other token is O.</>;
  } else if (view.reason === 'overlap') {
    message = <>The slice {slice} shares characters with the PERSON span [0,4). Doc.ents and a single BIO layer hold non-overlapping spans only, so strict alignment rejects the PLACE proposal and the tags come from PERSON alone.</>;
  } else {
    const which = view.reason === 'start' ? `Start ${start} is not where a token begins` : `End ${end} is not where a token ends`;
    message = <>{which}: the token {cut.text} covers {halfOpen(cut.start, cut.end)}. Strict alignment rejects the slice {slice}, so it adds no PLACE tags; Asha keeps B‑PERSON and every other token is O.</>;
  }
  return <Investigation id="text-offsets" kicker="Investigation" title="Which spans survive strict token alignment?">
    <Key items={[
      { name: 'PERSON span (fixed)', colour: ink.person, fill: ink.personFill, mark: 'box' },
      { name: 'proposed PLACE span', colour: ink.place, fill: ink.placeFill, mark: 'box' },
      { name: 'rejected proposal', colour: ink.place, line: true, dash: '5 4' },
    ]} />
    <Canvas label={describe} height={(W, fs) => layoutStrip(W, fs, options).height}>
      {({ width: W, fs }) => <StripMarks layout={layoutStrip(W, fs, options)} fs={fs} />}
    </Canvas>
    <div className="nlp-controls">
      <Slider label="PLACE start (included):" value={start} onChange={setStart} min={0} max={n} />
      <Slider label="PLACE end (excluded):" value={end} onChange={setEnd} min={0} max={n} />
      <Choice label="Tokenizer" value={policy} onChange={setPolicy}
        options={[['punctuation', 'letters/numbers + punctuation'], ['whitespace', 'whitespace only']]} />
    </div>
    <p className="nlp-readout" aria-live="polite">{message}</p>
  </Investigation>;
}
