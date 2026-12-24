import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, Pick, R, T, fixed, hue, ink, num } from './MtrShared.jsx';
import { PairLinks } from './MtrFigures.jsx';
import { bleu, chrf, edits, longestMatch, model1, reference, rescore, toyPairs, words } from '../../../data/machine-translation-model.js';
import { candidateSets } from '../../../data/machine-translation-results.js';

/* Labs of the machine translation lesson. The first and third compute in the page; the second reads
 * candidates written by the trained translator for messages made up for the lesson. */

/* ------------------------------------------------------------ section 2 */

const TARGETS = ['the', 'house', 'flower', 'blue'];
const share = v => (v > 0 && v < 0.0005 ? 'under 0.001' : num(v, 3));

export function CountingLab() {
  const [rounds, setRounds] = useState(2), [second, setSecond] = useState(true), [third, setThird] = useState(true);
  const pairs = toyPairs.filter((_, i) => i === 0 || (i === 1 ? second : third)), { t, links } = model1(pairs, rounds);
  const seen = TARGETS.filter(y => pairs.some(p => p.y.includes(y))), row = source => { const own = [...new Set(pairs.filter(p => p.x.includes(source)).flatMap(p => p.y))]; return seen.map(y => [y, t ? t[source][y] ?? 0 : own.includes(y) ? 1 / own.length : 0]); };
  const la = Object.fromEntries(row('la')), tie = Math.abs(la.the - la.house) < 1e-9;
  return <FlowLab id="mtr-counting-lab" label="How do pairs that share a word settle which words match?">
    <Canvas label={`After ${rounds} rounds. Shares for la: ${row('la').map(([y, v]) => `${y} ${share(v)}`).join(', ')}. Shares for casa: ${row('casa').map(([y, v]) => `${y} ${share(v)}`).join(', ')}.`} height={112 + seen.length * 18} max={300}>
      {E => { const half = E / 2, k = half - 78;
        return <g><PairLinks pairs={pairs} links={links} E={E} y={-10} />
          {['la', 'casa'].map((source, s) => <g key={source}><T x={s * half + 42} y={100} a="start" c={hue(source)} b>{source}</T>
            {row(source).map(([y, v], i) => <g key={y}><T x={s * half + 38} y={118 + i * 18} a="end" c={hue(y)}>{y}</T><R x={s * half + 42} y={108.5 + i * 18} w={Math.max(0.6, v * k)} h={12} r={0} sw={1} c={hue(y)} fill={hue(y)} o={0.5} /><T x={s * half + 46 + v * k} y={118 + i * 18} a="start" c={ink.text}>{fixed(v, 2)}</T></g>)}</g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Rounds of counting" value={rounds} min={0} max={12} step={1} onChange={setRounds} format={v => num(v)} />
      <FlowChoice label="Second pair, la flor" options={[['yes', 'in'], ['no', 'out']]} value={second ? 'yes' : 'no'} onChange={v => setSecond(v === 'yes')} />
      <FlowChoice label="Third pair, casa azul" options={[['yes', 'in'], ['no', 'out']]} value={third ? 'yes' : 'no'} onChange={v => setThird(v === 'yes')} />
    </FlowControls>
    <FlowReadout>{rounds === 0 ? <>Before any counting, every link in a pair is equally thick.</> : tie ? <>After {num(rounds)} {rounds === 1 ? 'round' : 'rounds'}, “la” gives <strong>the</strong> and <strong>house</strong> the same share, {share(la.the)} each. With one pair there is nothing to tell them apart.</> : <>After {num(rounds)} {rounds === 1 ? 'round' : 'rounds'}, “la” gives <strong>the {share(la.the)}</strong> and <strong>house {share(la.house)}</strong>. {la.the > la.house ? 'The pairs that share a word have broken the tie.' : ''}</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

const LETTERS = 'ABCDEFGH';
/** Short names for the menu, in the order of the messages; the full message stands in the readout. */
const TOPICS = ['copies', 'axis', 'folder', 'hidden objects', 'sister'];
/** Letters beside the marks: marks of one length that lie closer than a line share one label, right of the marks unless that place is taken. */
function letterLabels(list, px, py) {
  const spots = list.map((c, i) => ({ name: LETTERS[i], x: px(c.length), y: py(c.logp) })), groups = [];
  for (const s of [...spots].sort((a, b) => a.x - b.x || a.y - b.y)) {
    const last = groups[groups.length - 1];
    if (last && last.x === s.x && s.y - last.low < 12) { last.names.push(s.name); last.low = s.y; } else groups.push({ x: s.x, high: s.y, low: s.y, names: [s.name] });
  }
  const placed = [];
  for (const g of groups) {
    const y = (g.high + g.low) / 2, w = g.names.length * 7.2;
    const taken = x0 => spots.some(s => s.x + 6 > x0 && s.x - 6 < x0 + w && Math.abs(s.y - y) < 10) || placed.some(p => p.x0 < x0 + w && x0 < p.x0 + p.w && Math.abs(p.y - y) < 12) || x0 < 32;
    const x0 = taken(g.x + 7) && !taken(g.x - 7 - w) ? g.x - 7 - w : g.x + 7;
    placed.push({ x0, w, y, text: g.names.join('') });
  }
  return placed;
}

export function CandidateLab() {
  const [pick, setPick] = useState(0), [exponent, setExponent] = useState(0);
  const { source, meaning, list } = candidateSets[pick], scored = list.map((c, i) => ({ ...c, name: LETTERS[i], score: rescore(c, exponent) })), win = scored.reduce((a, b) => (b.score > a.score ? b : a));
  const deepest = Math.min(...list.map(c => c.logp)), longest = Math.max(...list.map(c => c.length)), top = Math.ceil(longest / 2) * 2 + 1, floor = Math.floor(deepest / 2) * 2 - 1;
  const curve = Array.from({ length: 81 }, (_, i) => 0.6 + i * (top - 0.6) / 80).map(n => [n, win.score * n ** exponent]).filter(([, v]) => v >= floor);
  return <FlowLab id="mtr-candidate-lab" label="What does the length exponent choose among real candidates?">
    <Canvas label={`Candidates for ${source}. ${scored.map(c => `${c.name}: ${c.text || 'empty output'}, length ${c.length}, log probability ${num(c.logp, 2)}`).join('. ')}. The best score at exponent ${num(exponent, 1)} belongs to ${win.name}.`} height={196} max={320}>
      {E => { const px = n => 30 + n / top * (E - 38), py = v => 20 + v / floor * 136;
        return <g><T x={0} y={11} a="start" c={ink.muted}>log probability</T>
          <L plain c={ink.axis} p={[[30, 20], [30, 156], [E - 6, 156]]} />
          {[0, 0.5, 1].map(f => Math.round(floor * f)).map(v => <T key={v} x={26} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          {Array.from({ length: Math.floor(top / 2) + 1 }, (_, i) => 2 * i).map(n => <g key={n}><L plain c={ink.axis} p={[[px(n), 156], [px(n), 160]]} /><T x={px(n)} y={172} c={ink.muted}>{n}</T></g>)}
          <T x={(30 + E) / 2} y={189} c={ink.muted}>length in pieces, with END</T>
          <L plain c={ink.target} sw={1.8} dash="4 3" p={curve.map(([n, v]) => [px(n), py(v)])} />
          {letterLabels(list, px, py).map(p => <g key={p.text}><R x={p.x0 - 1.5} y={p.y - 5.5} w={p.text.length * 6.6 + 3} h={11} r={0} sw={0} c="none" fill={ink.ground} /><T x={p.x0} y={p.y + 4} a="start" c={ink.text}>{p.text}</T></g>)}
          {scored.map(c => <Mark key={c.name} x={px(c.length)} y={py(c.logp)} size={c.name === win.name ? 5 : 3.4} c={c.name === win.name ? ink.target : ink.source} hollow={c.name !== win.name} />)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'candidate', shape: 'circle', hollow: true, c: ink.source }, { name: 'winner', shape: 'circle', c: ink.target }, { name: 'all points on this line score the same as the winner', line: true, dash: '4 3', c: ink.target }]} />
    <FlowControls>
      <Pick label="Message" value={String(pick)} options={candidateSets.map((s, i) => [String(i), TOPICS[i]])} onChange={v => setPick(Number(v))} />
      <FlowSlider name="Length exponent" value={exponent} min={0} max={2} step={0.1} onChange={setExponent} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>“{source}” means “{meaning}”. Winner: <strong>{win.text || 'the empty output'}</strong>, {num(win.length)} {win.length === 1 ? 'piece' : 'pieces'}, log probability {num(win.logp, 2)}, score {num(win.score, 4)}.</FlowReadout>
    <ol className="mtr-candidates">{scored.map(c => <li key={c.name} data-win={c.name === win.name || undefined}><span>{c.text || '(empty)'}</span> <small>length {num(c.length)}, log probability {num(c.logp, 2)}, score {num(c.score, 4)}</small></li>)}</ol>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

export function EditLab() {
  const [output, setOutput] = useState(edits[7].output);
  const b = bleu(output, reference), c = chrf(output, reference), marked = longestMatch(output, reference), many = Math.max(8, ...b.rows.map(r => r.tried));
  return <FlowLab id="mtr-edit-lab" label="Which edits does each score notice?">
    <p className="mtr-marked" aria-label="Output, each word with the length of the longest stretch it shares with the reference">{marked.length ? marked.map((m, i) => <span key={i} data-run={Math.min(4, m.length)}>{m.word}<small>{m.length}</small></span>) : <span data-run="0">(empty)<small>0</small></span>}</p>
    <Canvas label={`Matched stretches: ${b.rows.map((r, i) => `${r.matched} of ${r.tried} runs of ${i + 1}`).join(', ')}. BLEU ${fixed(b.score, 1)}, chrF ${fixed(c.score, 1)}.`} height={126} max={320}>
      {E => { const x0 = 64, k = (E - x0 - 50) / many;
        return <g>{b.rows.map((r, i) => <g key={i}><T x={x0 - 6} y={12 + i * 18} a="end" c={ink.muted}>{`runs of ${i + 1}`}</T><R x={x0} y={2.5 + i * 18} w={r.tried * k} h={12} r={0} sw={1} c={ink.axis} /><R x={x0} y={2.5 + i * 18} w={r.matched * k} h={12} r={0} sw={1} c={ink.target} fill={ink.target} o={0.5} /><T x={E} y={12 + i * 18} a="end" c={ink.text}>{`${r.matched} of ${r.tried}`}</T></g>)}
          {[['BLEU', b.score, ink.target], ['chrF', c.score, ink.source]].map(([name, v, hueOf], i) => <g key={name}><T x={x0 - 6} y={96 + i * 20} a="end" c={hueOf} b>{name}</T><R x={x0} y={86 + i * 20} w={E - x0 - 50} h={13} r={0} sw={1} c={ink.axis} /><R x={x0} y={86 + i * 20} w={v / 100 * (E - x0 - 50)} h={13} r={0} sw={1} c={hueOf} fill={hueOf} o={0.5} /><T x={E} y={96 + i * 20} a="end" c={ink.text} b>{fixed(v, 1)}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <label className="mtr-type"><span>Output, edit it</span><input type="text" value={output} maxLength={90} onChange={event => setOutput(event.target.value)} /></label>
      <Pick label="Or start from an edit of the table" value={String(edits.findIndex(e => e.output === output))} options={[...(edits.some(e => e.output === output) ? [] : [['-1', 'your own text']]), ...edits.map((e, i) => [String(i), `${i + 1}. ${e.meaning}`])]} onChange={v => v !== '-1' && setOutput(edits[Number(v)].output)} />
    </FlowControls>
    <FlowReadout>BLEU <strong>{fixed(b.score, 1)}</strong>, chrF <strong>{fixed(c.score, 1)}</strong>. The output has {num(words(output).length)} words, the reference {num(b.refLength)}{b.brevity < 1 && b.outLength > 0 ? <>, so BLEU is multiplied by {fixed(b.brevity, 2)} for being short</> : ''}. {b.score === 0 && c.score > 0 ? 'BLEU is 0 because at least one length of run has no match at all.' : ''}</FlowReadout>
  </FlowLab>;
}
