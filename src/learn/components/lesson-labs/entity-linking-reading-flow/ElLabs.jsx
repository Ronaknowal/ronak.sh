import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, L, R, T, ink, fixed, num } from './ElShared.jsx';
import { clusterScores, keyClusters, mentions, moveMention, owner } from '../../../data/entity-linking-model.js';
import { chain, dev } from '../../../data/entity-linking-results.js';

/* Labs of the entity linking lesson. */

/** The answer for one name with a list of k and a cut-off. */
export function decide(row, k, cut) {
  const list = row.scores.slice(0, k);
  const best = list.reduce((a, b) => (!a || b[1] > a[1] || (b[1] === a[1] && b[0] < a[0]) ? b : a), null);
  return { list, best, link: best && best[1] > cut ? best[0] : null };
}
export const listChoices = [['d03', 0], ['d01', 1], ['d16', 0], ['d01', 3]].map(([doc, at]) => dev.names.filter(n => n.doc === doc)[at]);

export function ListLab() {
  const [at, setAt] = useState(0), [k, setK] = useState(dev.k), [cut, setCut] = useState(0.25);
  const row = listChoices[at], { best, link } = decide(row, k, cut);
  const said = dev.names.map(n => [n, decide(n, k, cut).link]);
  const right = said.filter(([n, l]) => n.answer && l === n.answer).length, none = said.filter(([n, l]) => !n.answer && !l).length;
  const listed = dev.names.filter(n => n.answer).length, values = row.scores.map(s => s[1]), lo = -2, hi = 3;
  const title = id => dev.titles[id];
  return <FlowLab id="elnk-list-lab" label="What do a longer list and a stricter cut-off change?">
    <p className="elnk-sentence">{row.sentence.slice(0, row.start)}<strong>{row.name}</strong>{row.sentence.slice(row.start + row.name.length)}</p>
    <Canvas label={`Candidates for ${row.name}: ${row.scores.map(([i, v], j) => `${title(i)} ${fixed(v, 2)}${j < k ? '' : ', not on the list'}`).join('; ') || 'none'}. Cut-off ${fixed(cut, 2)}.`} height={126} max={300}>
      {E => { const x = v => 6 + (v - lo) / (hi - lo) * (E - 12); return <g>
        {row.scores.map(([i, v], j) => { const y = 6 + j * 26, on = j < k, c = !on ? ink.muted : i === link ? ink.text : ink.score; return <g key={i}>
          <T x={2} y={y + 9} a="start" c={on ? ink.neutral : ink.muted} b={i === link}>{title(i)}{on ? '' : ' (off the list)'}</T><T x={E - 2} y={y + 9} a="end" c={c}>{fixed(v, 2)}</T>
          <L plain c={ink.axis} p={[[6, y + 17], [E - 6, y + 17]]} /><R x={x(v) - 3} y={y + 13} w={6} h={8} r={0} c={c} fill={on ? c : ink.ground} dash={on ? undefined : '2 2'} /><L plain sw={2.4} c={ink.learned} p={[[x(cut), y + 12], [x(cut), y + 22]]} /></g>; })}
        {!row.scores.length && <T x={E / 2} y={50} c={ink.warn}>the list is empty</T>}
        <T x={Math.max(24, Math.min(E - 24, x(cut)))} y={122} c={ink.learned}>cut-off</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Name" options={listChoices.map((n, i) => [i, `${n.name} (${n.doc === 'd03' ? 'roof' : n.doc === 'd16' ? 'boats' : i === 1 ? 'noon' : 'rail'})`])} value={at} onChange={setAt} />
      <FlowSlider name="List length k" value={k} min={1} max={4} step={1} onChange={setK} format={v => num(v)} />
      <FlowSlider name="Cut-off" value={cut} min={-2} max={3} step={0.05} onChange={setCut} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout><strong>{link ? `Link: ${title(link)}.` : 'No entry.'}</strong> {row.answer ? (link === row.answer ? 'That is right.' : `Right would be ${title(row.answer)}${best && row.scores.slice(0, k).some(s => s[0] === row.answer) ? '' : ', which is not on the list'}.`) : link ? 'Nobody in the archive is meant, so this link is wrong.' : 'That is right: nobody in the archive is meant.'} All {dev.names.length} names of the 18 practice texts: {right} of {listed} listed names get their entry, {none} of {dev.names.length - listed} unlisted names get none, <strong>{right + none} right in all</strong>.</FlowReadout>
  </FlowLab>;
}

const letters = 'ABCDEFGH', hue = [ink.A, ink.B, ink.C], sign = ['●', '▲', '■'];
const presets = { key: keyClusters, move: [[1, 2, 3], [4, 5, 6, 7], [8]], joinBig: [[1, 2, 3, 4, 5, 6, 7], [8]], joinSmall: [[1, 2, 3, 4], [5, 6, 7, 8]], alone: [1, 2, 3, 4, 5, 6, 7, 8].map(i => [i]) };
export function MoveLab() {
  const [clusters, setClusters] = useState(presets.key), [picked, setPicked] = useState(4);
  const home = clusters.findIndex(c => c.includes(picked)), scores = clusterScores(keyClusters, clusters), show = v => (v === null ? 'undefined' : fixed(v, 3));
  const same = Object.entries(presets).find(([, p]) => JSON.stringify(p) === JSON.stringify(clusters));
  return <FlowLab id="elnk-move-lab" label="Which score notices which mistake?">
    <div className="elnk-clusters">{clusters.map((c, i) => <div key={i} role="group" aria-label={`Cluster ${letters[i]}`}><span>{letters[i]}</span>{c.map(m => <button key={m} type="button" aria-pressed={m === picked} style={{ borderColor: hue[owner(m)] }} onClick={() => setPicked(m)}>{m} {mentions[m - 1]} <span aria-hidden="true">{sign[owner(m)]}</span></button>)}</div>)}</div>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label={`Move ${mentions[picked - 1]} to`}><span className="flow-choice-label">Move {picked} {mentions[picked - 1]} to</span>
        {clusters.map((c, i) => (i === home ? null : <button key={i} type="button" onClick={() => setClusters(moveMention(clusters, picked, c[0]))}>{letters[i]}</button>))}
        <button type="button" disabled={clusters[home].length === 1} onClick={() => setClusters(moveMention(clusters, picked, null))}>a new cluster</button></div>
      <FlowChoice label="Start from" options={[['key', 'all right'], ['joinBig', 'four joined with three'], ['joinSmall', 'three joined with one'], ['alone', 'everyone alone']]} value={same ? same[0] : null} onChange={v => setClusters(presets[v])} />
    </FlowControls>
    <FlowReadout>F1: {Object.entries(scores).map(([name, s], i) => <span key={name}>{i ? ' ' : ''}<span className="elnk-whole">{name} <strong>{show(s.f1)}</strong>{i < 3 ? ',' : '.'}</span></span>)} Recall and precision: {Object.entries(scores).map(([name, s], i) => <span key={name}>{i ? ' ' : ''}<span className="elnk-whole">{name} {show(s.recall)} / {show(s.precision)}{i < 3 ? ',' : '.'}</span></span>)}</FlowReadout>
  </FlowLab>;
}

const texts = [['d03', 'roof'], ['d15', 'hammer'], ['d02', 'bridge']];
export function RepairLab({ totals }) {
  const [doc, setDoc] = useState('d03'), [on, setOn] = useState({ D: false, G: false, L: false }), name = ['D', 'G', 'L'].filter(s => on[s]).join(''), run = chain[doc].runs[name], { names, text } = chain[doc];
  const wanted = Object.fromEntries(names.map(([a, b, , e]) => [`${a}:${b}`, e]));
  const rows = run.answers.map(([a, b, t, e]) => ({ a, b, t, e, known: `${a}:${b}` in wanted, right: `${a}:${b}` in wanted && wanted[`${a}:${b}`] === e }));
  const lost = names.filter(([a, b]) => !rows.some(r => r.a === a && r.b === b)), title = e => (e ? dev.titles[e] : 'no entry');
  return <FlowLab id="elnk-repair-lab" label="Where did the wrong links start?">
    <p className="elnk-sentence">{text}</p>
    <ul className="elnk-links">{rows.sort((x, y) => x.a - y.a).map(r => <li key={r.a} data-ok={r.right}><strong>{r.t}</strong> → {title(r.e)} <span>{!r.known ? '✕ no name at all' : r.right ? '✓ right' : `✕ should be ${title(wanted[`${r.a}:${r.b}`])}`}</span></li>)}{lost.map(([a, , t]) => <li key={`lost${a}`} data-ok={false}><strong>{t}</strong> <span>✕ not found</span></li>)}</ul>
    <FlowControls><FlowChoice label="Text" options={texts} value={doc} onChange={setDoc} /><div className="flow-choice" role="group" aria-label="Put right answers in for"><span className="flow-choice-label">Put right answers in for</span>{[['D', 'names'], ['G', 'groups'], ['L', 'list']].map(([s, t]) => <button key={s} type="button" aria-pressed={on[s]} onClick={() => setOn({ ...on, [s]: !on[s] })}>{t}</button>)}</div></FlowControls>
    <FlowReadout>In this text {rows.filter(r => r.right).length} of {names.length} names end right. {name.length === 3 ? 'What is still wrong was decided by the choice alone. ' : ''}In all 46 test texts the F1 of the links is <strong>{fixed(totals[name], 3)}</strong>{name ? <> with these answers put in, and {fixed(totals[''], 3)} without any</> : ' while every step makes its own mistakes'}.</FlowReadout>
  </FlowLab>;
}
