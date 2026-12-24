import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Key, Pick, fixed, ink } from './StShared.jsx';
import { ListsFigure, PushFigure } from './StFigures.jsx';
import { judged, push } from '../../../data/sentence-transformers-results.js';
import { meanReciprocal, pushShare } from '../../../data/sentence-transformers-model.js';

/* Two labs. Cosines, teacher scores and result lists are saved from the lesson's programs; shares and scores are computed here. */

const sources = [['random', 'random'], ['bm25', 'BM25 list'], ['mined', 'own list']];
const sayStatus = { twin: 'another right answer (same summary)', copy: 'a near-copy of the right passage', other: 'not known to be right' };

export function PushLab() {
  const [which, setWhich] = useState('0'), [source, setSource] = useState('mined'), [rank, setRank] = useState(1);
  const item = push[Number(which)], list = item[source], pick = list[Math.min(rank, list.length) - 1], share = pushShare(item.right, item.batch, pick.cos);
  return <FlowLab id="st-push-lab" label="Which wrong answer teaches, and which one misleads?">
    <Key items={[{ name: 'right passage', shape: 'square', c: ink.right }, { name: 'extra passage, not known to be right', shape: 'cross', c: ink.wrong }, { name: 'extra passage that is really right, or nearly', shape: 'diamond', c: ink.open }, { name: 'the other 31 passages of the batch', line: true, c: ink.line }]} />
    <div className="st-doc"><p><strong>Question:</strong> {item.q}</p><p><strong>Right passage:</strong> {item.rightText}</p></div>
    <PushFigure right={item.right} others={item.batch} extra={pick.cos} share={share.extra} status={pick.status} label={`Right passage at cosine ${fixed(item.right, 2)}. Extra passage at ${fixed(pick.cos, 2)}: ${sayStatus[pick.status]}. It carries ${fixed(100 * share.extra, 0)} percent of the push.`} />
    <FlowControls>
      <Pick label="Question" value={which} options={push.map((p, i) => [String(i), p.q.length > 36 ? `${p.q.slice(0, 32)}…` : p.q])} onChange={setWhich} />
      <FlowChoice label="Extra passage from" options={sources} value={source} onChange={setSource} />
      <FlowSlider name="Place in that list" value={rank} min={1} max={6} step={1} onChange={setRank} format={v => v} />
    </FlowControls>
    <FlowReadout>Extra passage: cosine {fixed(pick.cos, 2)}, <strong>{fixed(100 * share.extra, 0)}%</strong> of the push, <strong>{sayStatus[pick.status]}</strong>. Right passage: cosine {fixed(item.right, 2)}.</FlowReadout>
    <div className="st-doc"><p><strong>Extra passage{pick.pkg === 'skimage' ? ' (scikit-image)' : ''}:</strong> {pick.text}</p><p className="st-credit">First words of each passage, with double code marks removed. From statsmodels 0.14.6 or, where named, scikit-image 0.25.2; BSD 3-Clause licences.</p></div>
  </FlowLab>;
}

export function JudgeLab() {
  const [k, setK] = useState(1), [judge, setJudge] = useState('0'), [rule, setRule] = useState('wrong');
  const seen = (system, code) => judge === 'both' || Number(judge) === system || code >= 2, row = judged.rows[k - 1];
  const values = useMemo(() => [0, 1].map(s => meanReciprocal(judged.rows, s, judge, rule)), [judge, rule]), gap = values[1] - values[0];
  return <FlowLab id="st-judge-lab" label="Does the winner change with the judge?">
    <Key items={[{ name: 'judged right', shape: 'square', c: ink.right }, { name: 'judged wrong', shape: 'cross', c: ink.muted }, { name: 'nobody looked (?)', shape: 'square', c: ink.open, hollow: true }]} />
    <ListsFigure lists={row} seen={seen} names={judged.names} label={`Question ${k} of 100 shown. First ten results of ${judged.names.join(' and ')}. ${judge === 'both' ? 'All were judged.' : `Only results that ${judged.names[Number(judge)]} lists were judged.`}`} />
    <FlowControls>
      <FlowChoice label="Judged were the results of" options={[['0', judged.names[0]], ['1', judged.names[1]], ['both', 'both']]} value={judge} onChange={setJudge} />
      <FlowChoice label="An unjudged result" options={[['wrong', 'counts as wrong'], ['skip', 'is skipped']]} value={rule} onChange={setRule} />
      <FlowSlider name="Question shown" value={k} min={1} max={100} step={1} onChange={setK} format={v => v} />
    </FlowControls>
    <FlowReadout>MRR@10 over all {judged.rows.length.toLocaleString('en-US')} questions: {judged.names[0]} <strong>{fixed(values[0], 3)}</strong>, {judged.names[1]} <strong>{fixed(values[1], 3)}</strong>. {Math.abs(gap) < 0.0005 ? 'No visible gap.' : <>{judged.names[gap > 0 ? 1 : 0]} is ahead by {fixed(Math.abs(gap), 3)}.</>}</FlowReadout>
  </FlowLab>;
}
