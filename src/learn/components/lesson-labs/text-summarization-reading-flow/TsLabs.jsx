import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Key, Pick, fixed, num } from './TsShared.jsx';
import { Graph, Overlap, PickBars, pickKey } from './TsFigures.jsx';
import { linkWeights, mmr, notice, ranked, reference, rouge, rounds, secondNotice, starters, words } from '../../../data/text-summarization-model.js';

/* Three labs; everything is computed in the page. */

const S = i => `S${i + 1}`;
const list = ids => ids.map(S).join(', ');
/** An order with equal scores joined by “=”. */
const withTies = (order, scores) => order.map((i, n) => (n ? (Math.abs(scores[i] - scores[order[n - 1]]) < 1e-6 ? ' = ' : ', ') : '') + S(i)).join('');

export function VoteLab() {
  const [n, setN] = useState(1), [d, setD] = useState(0.85), [kind, setKind] = useState('count'), [from, setFrom] = useState('equal');
  const w = linkWeights(notice, kind), start = from === 'equal' ? [1, 1, 1, 1, 1, 1] : [0, 0, 0, 6, 0, 0], now = rounds(w, d, n, start), end = rounds(w, d, 400, start), order = withTies(ranked(now), now), far = Math.max(...now.map((v, i) => Math.abs(v - end[i])));
  const even = Math.max(...now) - Math.min(...now) < 5e-4;
  return <FlowLab id="tsum-vote-lab" label="Which sentences rise, and does the start matter?">
    <Graph weights={w} scores={now} label={`Scores after ${n} ${n === 1 ? "round" : "rounds"}: ${now.map((v, i) => `${S(i)} ${fixed(v, 2)}`).join(', ')}.`} />
    <FlowControls>
      <FlowSlider name="Rounds" value={n} min={0} max={30} step={1} onChange={setN} format={v => num(v)} />
      <FlowSlider name="Damping d" value={d} min={0} max={0.95} step={0.05} onChange={setD} format={v => num(v, 2)} />
      <FlowChoice label="Start" options={[['equal', 'all equal'], ['one', 'all 6 points on S4']]} value={from} onChange={setFrom} />
      <Pick label="Link weight" value={kind} options={[['count', 'shared content words'], ['log', 'corrected by log length'], ['cosine', 'cosine']]} onChange={setKind} />
    </FlowControls>
    <FlowReadout>{even ? <>All six scores are <strong>equal</strong>, so there is no order.</> : <>Order now: <strong>{order}</strong>.</>} {far < 0.0005 ? 'The scores have settled: more rounds change nothing in the third decimal.' : <>The largest distance to the settled scores is <strong>{fixed(far, 3)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

const seven = [...notice, secondNotice], close = linkWeights(seven, 'cosine'), raw = rounds(linkWeights(seven), 0.85, 200), best = Math.max(...raw), relevance = raw.map(v => v / best);

export function RepeatLab() {
  const [lambda, setLambda] = useState(1), [k, setK] = useState(2);
  const { chosen, steps } = mmr(relevance, close, lambda, k), step = steps[k - 1], double = chosen.includes(0) && chosen.includes(6);
  return <FlowLab id="tsum-repeat-lab" label="How much should repeating cost?">
    <PickBars step={step} label={`Pick number ${k}, with ${step.before.length ? list(step.before) : 'nothing'} chosen before. ${step.table.map(r => `${S(r.i)} ${fixed(r.gain - r.cost, 2)}`).join(', ')}. Picked: ${S(step.pick)}.`} />
    <Key items={pickKey} />
    <FlowControls>
      <FlowSlider name="Weight on importance, λ" value={lambda} min={0} max={1} step={0.05} onChange={setLambda} format={v => num(v, 2)} />
      <FlowSlider name="Sentences in the summary" value={k} min={1} max={4} step={1} onChange={setK} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>Chosen: <strong>{list(chosen)}</strong>. {double ? 'S7 and S1 are both in, so the ferry’s stop is told twice.' : 'The ferry’s stop is told at most once.'}{lambda === 0 ? ' Importance has no say at all now: the first pick is simply the first sentence in the list.' : ''}</FlowReadout>
  </FlowLab>;
}

const FALSE = ['cars', 'swap'];
export function ScoreLab() {
  const [text, setText] = useState(starters[2][2]), [kind, setKind] = useState('1');
  const typed = words(text), mine = typed.slice(0, 60), ref = words(reference), s = rouge(kind, mine, ref), known = starters.find(([, , t]) => t === text);
  const all = ['1', '2', 'L'].map(which => `ROUGE-\u2060${which} ${fixed(rouge(which, mine, ref).f, 3)}`).join(', ');
  return <FlowLab id="tsum-score-lab" label="Can a false summary outscore a true one?">
    <Overlap candidate={mine.length ? mine : ['(empty)']} reference={ref} kind={kind} label={`ROUGE-${kind}: ${s.matched} matched, ${s.c} in the summary, ${s.r} in the reference.`} />
    <FlowControls>
      <Pick label="Start from" value={known ? known[0] : 'mine'} options={[...starters.map(([key, name]) => [key, name]), ...(known ? [] : [['mine', 'your own text']])]} onChange={key => { const next = starters.find(row => row[0] === key); if (next) setText(next[2]); }} />
      <label className="tsum-type"><span>The summary: change any word</span><textarea value={text} maxLength={400} onChange={event => setText(event.target.value)} /></label>
      <FlowChoice label="Show matches for" options={[['1', 'ROUGE-1'], ['2', 'ROUGE-2'], ['L', 'ROUGE-L']]} value={kind} onChange={setKind} />
    </FlowControls>
    <FlowReadout>{typed.length > 60 && <>Your text has {num(typed.length)} words; <strong>only the first 60 are counted</strong>. </>}ROUGE-{'\u2060'}{kind}: precision {num(s.matched)}/{num(s.c)}, recall {num(s.matched)}/{num(s.r)}, F1 <strong>{fixed(s.f, 3)}</strong>. All three by F1: {all}.{known && <> By the notice, this summary is <strong>{FALSE.includes(known[0]) ? 'false' : 'true'}</strong>.</>}</FlowReadout>
  </FlowLab>;
}
