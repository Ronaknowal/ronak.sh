import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, flow, hue, ink, num } from './TcShared.jsx';
import { Bracket } from './TcFigures.jsx';
import { broken, gold, harmonic, legalPath, match, steel, toSpans, toTags, words } from '../../../data/text-classification-model.js';

/* Both labs compute in the page with the rules of spans.py. */

/* ------------------------------------------------------------ section 5 */

const readings = [['legal', 'Best legal sequence'], ['begin', 'Begin repair'], ['discard', 'Discard repair']];
export function ReadingLab() {
  const [b, setB] = useState(steel.rows[0][1]), [rule, setRule] = useState('legal');
  const { words: names, labels } = steel, rest = (1 - b) / (1 - steel.rows[0][1]);
  const rows = [steel.rows[0].map((p, k) => (k === 1 ? b : p * rest)), ...steel.rows.slice(1)];
  const top = rows.map(row => row.indexOf(Math.max(...row))), legal = legalPath(rows, labels), bad = broken(top.map(k => labels[k]));
  const path = rule === 'legal' ? legal.path : top, spans = toSpans(path.map(k => labels[k]), rule === 'legal' ? 'begin' : rule);
  const product = path.reduce((value, k, t) => value * rows[t][k], 1), read = spans.map(([s, e]) => `“${names.slice(s, e).join(' ')}”`).join(' and ');
  return <FlowLab id="tcls-reading-lab" label="Which name comes out when the best tags do not fit together?">
    <Canvas max={330} height={5 * 24 + 54} label={`Probability of five tags at three words. ${names.map((w, t) => `${w}: ${labels.map((l, k) => `${l} ${fixed(rows[t][k], 2)}`).join(', ')}`).join('. ')}. Tags read: ${path.map(k => labels[k]).join(', ')}. Name found: ${read || 'none'}.`}>
      {E => { const x0 = 38, w = (E - x0) / 3, cx = t => x0 + (t + 0.5) * w, cy = k => 32 + k * 24;
        return <g>
          {names.map((word, t) => <T key={word} x={cx(t)} y={12} c={ink.text} b>{word}</T>)}
          {labels.map((label, k) => <g key={label}><T x={0} y={cy(k) + 4} a="start" c={hue(label)}>{label}</T>
            {rows.map((row, t) => <R key={t} x={cx(t) - 19} y={cy(k) - 9} w={38} h={18} c={top[t] === k ? ink.text : '#3a3631'} sw={top[t] === k ? 1.8 : 1} fill={ink.PER} o={0.05 + 0.45 * row[k]} />)}</g>)}
          {[0, 1].map(t => { const y1 = cy(path[t]), y2 = cy(path[t + 1]), wrong = bad.includes(t + 1) && rule !== 'legal'; return <L key={t} c={wrong ? ink.wrong : ink.doc} sw={2.4} dash={wrong ? '4 3' : undefined} p={[[cx(t) + 20, y1], [cx(t + 1) - 20, y2]]} />; })}
          {labels.map((label, k) => rows.map((row, t) => <T key={`${label}${t}`} x={cx(t)} y={cy(k) + 4} c={path[t] === k ? ink.text : ink.muted} b={path[t] === k}>{fixed(row[k], 2)}</T>))}
          {spans.map(([s, e, kind]) => <g key={s}><Bracket a={cx(s) - 19} b={cx(e - 1) + 19} y={155} c={ink[kind]} /><T x={(cx(s) + cx(e - 1)) / 2} y={170} c={ink[kind]}>{kind}</T></g>)}
          {!spans.length && <T x={cx(1)} y={164} c={ink.muted}>no name found</T>}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Probability of B-ORG at “Halden”" value={b} min={0.02} max={0.9} step={0.01} onChange={setB} format={v => fixed(v, 2)} />
      <FlowChoice label="How to read the tags" options={readings} value={rule} onChange={setRule} />
    </FlowControls>
    <FlowReadout>Read as {path.map(k => labels[k]).join(', ')}: {spans.length ? <>the name found is <strong>{read}</strong></> : <><strong>no name</strong> is found</>}. {rule === 'legal' ? <>No legal sequence has a higher product than {num(product, 4)}.</> : bad.length ? <>The I tag at “{names[bad[0]]}” is broken, and this rule {rule === 'begin' ? 'lets it start a name' : 'drops it'}.</> : <>These tags already fit together, so nothing had to be repaired.</>} The other tags of “Halden” share what B-ORG leaves over.</FlowReadout>
    <Key items={[{ name: 'most probable tag of each word', shape: 'square', c: ink.text, hollow: true }, { name: 'sequence that is read', line: true, c: ink.doc }, { name: 'broken step', line: true, c: ink.wrong, dash: '4 3' }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const ruleNames = [['exact', 'Exact'], ['border', 'Border'], ['overlap', 'Overlap'], ['partial', 'Partial']];
const show = value => (value === null ? 'undefined' : fixed(value, value === 0.875 || value === 0.625 ? 3 : 2));
export function MatchLab() {
  const [end, setEnd] = useState(4), [kind, setKind] = useState('LOC'), [rule, setRule] = useState('exact');
  const found = [[0, 2, 'PER'], [3, end, 'ORG'], [6, 7, 'LOC'], [11, 13, kind]];
  const { pairs, credit, precision, recall } = match(gold, found, rule), fp = found.length - pairs.length, fn = gold.length - pairs.length;
  const a = toTags(words.length, gold), b = toTags(words.length, found), right = a.filter((tag, t) => tag === b[t]).length;
  const options = { keep: [[3, 7], [11, 14], ...gold], under: words.map((_, t) => (t === 6 || t === 3 ? 'LOC   ' : '')) }, H = 74;
  const half = pairs.filter(([i, j]) => rule === 'partial' && (gold[i][0] !== found[j][0] || gold[i][1] !== found[j][1])).length;
  return <FlowLab id="tcls-match-lab" label="What does one wrong border or one wrong type cost?">
    <Canvas max={420} height={E => (flow(words, E, options).at(-1).line + 1) * H} label={`Gold: ${gold.map(([s, e, k]) => `${words.slice(s, e).join(' ')} ${k}`).join('; ')}. Found by the system: ${found.map(([s, e, k], j) => `${words.slice(s, e).join(' ')} ${k}${pairs.some(p => p[1] === j) ? '' : ', false'}`).join('; ')}.`}>
      {E => { const at = flow(words, E, options);
        const line = (spans, y, side, up) => spans.map(([s, e, k], i) => { const hit = pairs.some(p => p[side] === i), x1 = at[s].x, x2 = at[e - 1].x + at[e - 1].w, base = at[s].line * H; return <g key={`${side}${i}`}>
          <Bracket a={x1} b={x2} y={base + y} c={hit ? ink[k] : ink.wrong} dash={hit ? undefined : '4 3'} up={up} /><T x={(x1 + x2) / 2} y={base + (up ? y - 5 : y + 13)} c={hit ? ink[k] : ink.wrong}>{k}</T></g>; });
        return <g>{words.map((word, t) => <T key={t} x={at[t].x} y={36 + at[t].line * H} a="start" c={ink.neutral}>{word}</T>)}{line(gold, 18, 0, true)}{line(found, 48, 1, false)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Matching rule" options={ruleNames} value={rule} onChange={setRule} />
      <FlowChoice label="Second name" options={[[4, 'Cedar'], [5, 'Cedar Labs'], [6, 'Cedar Labs in']]} value={end} onChange={setEnd} />
      <FlowChoice label="Type of the bank" options={[['LOC', 'LOC'], ['ORG', 'ORG']]} value={kind} onChange={setKind} />
    </FlowControls>
    <FlowReadout>{rule === 'partial' ? <>{num(pairs.length - half)} exact borders and {num(half)} {half === 1 ? 'overlap' : 'overlaps'} earn {num(credit, 1)} points.</> : <>TP {num(pairs.length)}, FP {num(fp)}, FN {num(fn)}.</>} Precision <strong>{show(precision)}</strong>, recall <strong>{show(recall)}</strong>, F1 <strong>{show(harmonic(credit, gold.length, found.length))}</strong>. Words with the right tag: {num(right)} of {num(words.length)}, or {fixed(right / words.length, 2)}.</FlowReadout>
    <Key items={[{ name: 'above: gold; below: found', line: true, c: ink.neutral }, { name: 'without a partner', line: true, c: ink.wrong, dash: '4 3' }]} />
  </FlowLab>;
}
