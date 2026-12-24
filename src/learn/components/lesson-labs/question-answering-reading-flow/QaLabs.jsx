import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Key, Pick, fixed, num } from './QaShared.jsx';
import { Bags, MarginBars, SpanGrid, bagKey, gridKey } from './QaFigures.jsx';
import { decode, handmade, joinPieces, pieces, read, score } from '../../../data/question-answering-model.js';
import { margins } from '../../../data/question-answering-results.js';

/* Three labs. Scores and spans are computed in the page; the reader's own scores are saved from one trained reader. */

export function SpanLab() {
  const [which, setWhich] = useState('0'), [longest, setLongest] = useState(12);
  const hand = which === 'hand', words = hand ? handmade.words : pieces, s = hand ? handmade.s : read[which].s.slice(1), e = hand ? handmade.e : read[which].e.slice(1);
  const L = Math.min(longest, words.length), best = decode(s, e, L), say = (i, j) => joinPieces(words.slice(i, j + 1)).replace(/^#/, ''), clash = best.end < best.start || best.end - best.start >= L;
  return <FlowLab id="qa-span-lab" label="Which span wins, and what do the rules remove?">
    <SpanGrid words={words} s={s} e={e} longest={L} label={`Grid of spans. Longest span ${L}. Best allowed span: ${say(best.i, best.j)}, score ${fixed(best.score, 2)}.`} />
    <Key items={gridKey} />
    <FlowControls>
      <Pick label="Question" value={which} options={[...read.map((r, i) => [String(i), r.q]), ['hand', 'Five words, scores made by hand']]} onChange={setWhich} />
      <FlowSlider name="Longest span, in tokens" value={longest} min={1} max={12} step={1} onChange={setLongest} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>Best allowed span: <strong>“{say(best.i, best.j)}”</strong>, {fixed(s[best.i], 2)} + {fixed(e[best.j], 2).replace('−', '(−')}{e[best.j] < 0 ? ')' : ''} = <strong>{fixed(best.score, 2)}</strong>. {clash ? <>The best start is “{say(best.start, best.start)}” and the best end is “{say(best.end, best.end)}”, and together they are not an allowed span.</> : 'The best start and the best end, taken separately, give the same span.'}</FlowReadout>
  </FlowLab>;
}

const PAIRS = [['31 metres', 'it is 31 metres tall', 'extra words'], ['31 metres', 'about 100 feet', 'another unit'], ['nineteen years', 'ninety years', 'wrong number'], ['paid by the council', 'not paid by the council', 'an added “not”'], ['Peter Lisle and Noor Haddad', 'Noor Haddad and Peter Lisle', 'names swapped'], ['the Pellow Company', 'Pellow Company', 'no article']];

export function AnswerLab() {
  const [a, setA] = useState(PAIRS[0][0]), [g, setG] = useState(PAIRS[0][1]), r = score(a, g), known = PAIRS.findIndex(p => p[0] === a && p[1] === g);
  return <FlowLab id="qa-answer-lab" label="Which changes does each score notice?">
    <Bags {...r} label={`Accepted: ${r.a.join(' ') || 'nothing'}. Given: ${r.g.join(' ') || 'nothing'}. ${r.shared} shared.`} />
    <Key items={bagKey} />
    <FlowControls>
      <Pick label="Start from" value={known < 0 ? 'mine' : String(known)} options={[...PAIRS.map((p, i) => [String(i), p[2]]), ...(known < 0 ? [['mine', 'your own pair']] : [])]} onChange={key => { if (key !== 'mine') { setA(PAIRS[key][0]); setG(PAIRS[key][1]); } }} />
      <label className="qa-type"><span>Accepted answer</span><input type="text" maxLength={80} value={a} onChange={event => setA(event.target.value)} /></label>
      <label className="qa-type"><span>Given answer</span><input type="text" maxLength={80} value={g} onChange={event => setG(event.target.value)} /></label>
    </FlowControls>
    <FlowReadout>Exact match: <strong>{r.exact ? 1 : 0}</strong>. Token F1: {r.a.length && r.g.length ? <>2 × {r.shared} / ({r.g.length} + {r.a.length}) = </> : 'an empty side counts only against an empty side: '}<strong>{fixed(r.f1, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function ThresholdLab() {
  const [name, setName] = useState('headline test'), [tau, setTau] = useState(Math.round(margins.tau));
  const { edges } = margins, bins = margins.bins[name], from = tau - edges[0], sum = (k, a, b) => bins[k].slice(a, b).reduce((x, y) => x + y, 0), end = edges.length - 1;
  const right = sum('right', from, end), wrong = sum('wrong', from, end), none = sum('none', from, end), quiet = sum('none', 0, from), said = right + wrong + none, all = said + sum('right', 0, from) + sum('wrong', 0, from) + quiet;
  return <FlowLab id="qa-threshold-lab" label="What does each extra refusal cost?">
    <MarginBars bins={bins} edges={edges} tau={tau} chosen={margins.tau} label={`${name}: margins of ${all} questions. Cut-off ${tau}. Answered ${said}: ${right} right, ${wrong} wrong span, ${none} where no answer exists.`} />
    <Key items={[{ name: `right span: ${right} answered`, shape: 'square', c: '#e4b752' }, { name: `wrong span: ${wrong} answered`, shape: 'square', c: '#f2a3b8' }, { name: `no answer (dashed): ${none} answered`, shape: 'square', c: '#cfc9bd', hollow: true }, { name: `chosen cut-off, ${fixed(margins.tau, 1)}`, shape: 'triangle', c: '#cfc9bd' }]} />
    <FlowControls>
      <FlowChoice label="Questions" options={[['headline test', 'headline test'], ['archive', 'archive']]} value={name} onChange={setName} />
      <FlowSlider name="Cut-off τ" value={tau} min={edges[0]} max={edges[end]} step={1} onChange={setTau} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>Answers {said} of {all}: coverage <strong>{fixed(100 * said / all, 0)}%</strong>. Wrong among those answered: <strong>{said ? `${fixed(100 * (wrong + none) / said, 0)}%` : 'none, since it never answers'}</strong>. Handled rightly, silence included: <strong>{fixed(100 * (right + quiet) / all, 0)}%</strong>.</FlowReadout>
  </FlowLab>;
}
