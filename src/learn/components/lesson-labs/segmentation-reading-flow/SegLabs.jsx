import { useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { CLASS_FILL, CLASS_TEXT, Canvas, Cells, L, Pick, R, Scores, T, ink, num, tone } from './SegShared.jsx';
import { COLS, IGNORE, LETTERS, NAMES, ROWS, accuracy, answerA, answerB, classScores, mean, panoptic, pushes, trace, truth } from '../../../data/segmentation-model.js';

/* Labs of the segmentation lesson. All of them compute in the page (segmentation-model.js). */

const three = v => (v === null ? '—' : v.toFixed(3));

/* ------------------------------------------------------------ section 2: paint an answer */

const STARTS = [['a', 'answer A', answerA.y], ['b', 'answer B', answerB.y], ['true', 'the truth', truth.y], ['table', 'all table', truth.y.map(row => row.map(() => 0))]];

export function PaintLab() {
  const [y, setY] = useState(answerA.y), [brush, setBrush] = useState(3), [at, setAt] = useState([0, 0]);
  const box = useRef(null), start = STARTS.find(([, , grid]) => grid.every((row, r) => row.every((v, c) => v === y[r][c])))?.[0] ?? null;
  const scores = classScores(truth.y, y), wrong = y.flat().filter((v, i) => v !== truth.y.flat()[i]).length;
  const paint = (r, c) => { setAt([r, c]); setY(y.map((row, i) => (i === r ? row.map((v, j) => (j === c ? brush : v)) : row))); };
  const walk = event => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const r = Math.max(0, Math.min(ROWS - 1, at[0] + step[0])), c = Math.max(0, Math.min(COLS - 1, at[1] + step[1]));
    setAt([r, c]); box.current.children[r * COLS + c].focus();
  };
  return <FlowLab id="seg-paint" label="What does each score notice when you change pixels?">
    <FlowControls><Pick label="Paint with" options={NAMES.map((n, i) => [String(i), n])} value={String(brush)} onChange={v => setBrush(Number(v))} /></FlowControls>
    <div className="seg-paint" ref={box} role="group" aria-label="Predicted class map, 8 rows of 12 pixels. Arrow keys move, Enter paints." onKeyDown={walk}>
      {y.flatMap((row, r) => row.map((v, c) => <button key={`${r}:${c}`} type="button" tabIndex={at[0] === r && at[1] === c ? 0 : -1} className={v === truth.y[r][c] ? undefined : 'is-wrong'} style={{ background: CLASS_FILL[v], color: CLASS_TEXT[v] }}
        aria-label={`row ${r}, column ${c}: ${NAMES[v]}${v === truth.y[r][c] ? '' : `, wrong, truth is ${NAMES[truth.y[r][c]]}`}`} onClick={() => paint(r, c)}>{LETTERS[v]}</button>))}
    </div>
    <FlowReadout>{wrong} of 96 pixels wrong. Pixel accuracy: <strong>{three(accuracy(truth.y, y))}</strong>.</FlowReadout>
    <Scores label="Pixels and scores of each class" headings={['Class', 'Shared', 'In either', 'Mask IoU', 'Dice']} rows={[...scores.map((v, i) => [NAMES[i], v.shared, v.either, three(v.iou), three(v.dice)]), ['mean', '', '', three(mean(scores.map(v => v.iou))), three(mean(scores.map(v => v.dice)))]]} />
    <FlowControls>
      <Pick label="Start from" options={[...(start === null ? [['own', 'your own painting']] : []), ...STARTS.map(([key, name]) => [key, name])]} value={start ?? 'own'} onChange={key => { const found = STARTS.find(v => v[0] === key); if (found) setY(found[2]); }} />
    </FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: coarse and fine together */

export function SkipLab() {
  const [handle, setHandle] = useState(5), [glint, setGlint] = useState(2), [skip, setSkip] = useState(true);
  const place = handle === 8 ? null : handle, shine = glint === 8 ? null : glint, t = trace(place, shine, skip), called = t.spoon.flatMap((v, i) => (v ? [i] : []));
  const right = place === null ? called.length === 0 : called.length === 1 && called[0] === place;
  const words = !called.length ? 'No place is called spoon' : `${called.length === 1 ? 'Place' : 'Places'} ${called.join(', ')} ${called.length === 1 ? 'is' : 'are'} called spoon`;
  const both = place !== null && shine !== null && place !== shine && Math.floor(place / 4) === Math.floor(shine / 4);
  return <FlowLab id="seg-skip" label="What does the fine row add to the coarse one?">
    <Canvas label={`Coarse spoon scores ${t.coarse.join(', ')}, copied up to eight places. Brightness ${t.fine.join(', ')}. Combined ${t.total.map(v => num(v)).join(', ')}. ${words}.`} height={176} max={330}>
      {E => { const w = E / 8;
        return <g><T x={0} y={10} a="start" c={ink.output}>coarse: “spoon hereabouts”</T><Cells x={0} y={15} w={4 * w} h={18} rows={[t.coarse.map(String)]} c={ink.output} />
          <T x={0} y={52} a="start" c={skip ? ink.source : ink.muted}>{skip ? 'fine: brightness, by the skip' : 'fine: brightness, not passed on'}</T>
          <Cells x={0} y={57} w={w} h={18} rows={[t.fine.map(String)]} c={skip ? ink.source : ink.axis} text={skip ? ink.text : ink.muted} dash={skip ? undefined : '3 3'} />
          <T x={0} y={94} a="start" c={ink.text}>{skip ? '6 × coarse + brightness − 12' : '6 × coarse − 3'}</T><Cells x={0} y={99} w={w} h={18} rows={[t.total.map(v => num(v))]} c={ink.line} />
          <T x={0} y={136} a="start" c={ink.text}>above 0: spoon</T>
          {t.spoon.map((v, i) => <g key={i}><R x={i * w} y={141} w={w} h={18} r={0} sw={1} c="#0a0a0a" fill={v ? tone.spoon : tone.table} /><T x={(i + 0.5) * w} y={153.6} c={v ? '#0a0a0a' : '#ffffff'}>{v ? 's' : 't'}</T></g>)}
          {place !== null && <R x={place * w} y={141} w={w} h={18} r={0} sw={2.6} c="#ffffff" />}
          <T x={0} y={172} a="start" c={ink.muted}>{place === null ? 'there is no spoon' : 'white frame: the true handle'}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Place of the spoon handle" value={handle} min={0} max={8} step={1} onChange={setHandle} format={v => (v === 8 ? 'no spoon' : num(v))} />
      <FlowSlider name="Place of a glint" value={glint} min={0} max={8} step={1} onChange={setGlint} format={v => (v === 8 ? 'no glint' : num(v))} />
      <FlowChoice label="Skip connection" options={[[true, 'on'], [false, 'off']]} value={skip} onChange={setSkip} />
    </FlowControls>
    <FlowReadout>{words}: <strong>{right ? 'right' : 'not right'}</strong>.{!skip && place !== null ? ' The coarse row alone cannot say which of the four places it is.' : ''}{skip && both ? ' Glint and handle lie in the same half, so neither row can tell them apart.' : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: background against a rare class */

const SHARES = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5], PS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9];
const FORMS = [['ce', 'cross-entropy'], ['dice', 'Dice, sum of p'], ['square', 'Dice, sum of p squared']];
const percent = v => (v > 0.999 && v < 1 ? 'over 99.9%' : v > 0 && v < 0.0001 ? 'under 0.01%' : `${num(100 * v, v < 0.01 ? 2 : 1)}%`);

export function PushLab() {
  const [share, setShare] = useState(2), [p, setP] = useState(6), [loss, setLoss] = useState('ce');
  const q = pushes(loss, SHARES[share], PS[p]), down = q.down / (q.down + q.up), ratio = q.down / q.up, level = Math.abs(ratio - 1) < 0.005;
  const shown = percent(down);
  return <FlowLab id="seg-pushes" label="Which side of the scale is heavier: background or the rare class?">
    <Canvas label={`${percent(SHARES[share])} of the pixels are the rare class and every pixel has probability ${PS[p]}. The background's part of the whole push is ${shown}.`} height={70} max={330}>
      {E => { const w = E * down;
        return <g><T x={0} y={10} a="start" c={ink.neutral}>background</T><T x={E} y={10} a="end" c={tone.spoon}>rare class</T>
          <R x={0} y={17} w={w} h={26} r={0} sw={0} c="none" fill={tone.table} /><R x={w} y={17} w={E - w} h={26} r={0} sw={0} c="none" fill={tone.spoon} /><L plain c="#ffffff" sw={1.4} dash="4 3" p={[[E / 2, 13], [E / 2, 47]]} />
          <T x={0} y={62} a="start" c={ink.neutral}>{`${shown} down`}</T><T x={E} y={62} a="end" c={tone.spoon}>{`${percent(1 - down)} up`}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Share of the rare class" value={share} min={0} max={SHARES.length - 1} step={1} onChange={setShare} format={v => percent(SHARES[v])} />
      <FlowSlider name="Its probability p at every pixel" value={p} min={0} max={PS.length - 1} step={1} onChange={setP} format={v => num(PS[v], 3)} />
      <FlowChoice label="Loss" options={FORMS} value={loss} onChange={setLoss} />
    </FlowControls>
    <FlowReadout>{level ? <>The two pushes are <strong>equal</strong>, so p stays where it is.</> : ratio > 1 ? <>The background pushes <strong>{num(ratio, ratio < 10 ? 2 : 0)}</strong> times as hard as the rare class, so p falls.</> : <>The rare class pushes <strong>{num(1 / ratio, 1 / ratio < 10 ? 2 : 0)}</strong> times as hard as the background, so p rises.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: finding and outlining */

const numbered = { two: 'one number each', one: 'one number for both', split: 'larger piece cut in two' };

export function QualityLab() {
  const [shift, setShift] = useState(1), [numbers, setNumbers] = useState('two'), [spoon, setSpoon] = useState('three');
  const y = truth.y.map((row, r) => row.map((v, c) => (r === 6 && c >= 2 && c < 10 ? (spoon === 'whole' || c < 5 ? 3 : v === 3 ? (c >= 8 ? 1 : 0) : v) : v === 2 ? (c >= 8 ? 1 : 0) : v))), ids = y.map(row => row.map(v => (v === 3 ? 3 : 0)));
  for (let r = 1; r < 5; r += 1) { for (let c = 1; c < 5; c += 1) { y[r][c] = 2; ids[r][c] = 1; } for (let c = 5; c < 9; c += 1) { if (c < 5 + shift) { y[r][c] = 0; ids[r][c] = 0; } } for (let c = 5 + shift; c < Math.min(9 + shift, COLS); c += 1) { y[r][c] = 2; ids[r][c] = numbers === 'one' ? 1 : numbers === 'split' && c >= 7 + shift ? 4 : 2; } }
  const t = truth.y.map(row => row.map(v => (spoon === 'ignored' && v === 3 ? IGNORE : v)));
  const q = panoptic(t, truth.ids, y, ids), plate = q[2], list = plate.ious.sort((a, b) => a.i - b.i || a.j - b.j);
  const lines = [...list.map(v => `p${v.j} on plate ${v.i}: IoU ${three(v.iou)}${v.pair ? ', a pair' : ''}`), `${plate.tp} ${plate.tp === 1 ? 'pair' : 'pairs'}, ${plate.extra} unmatched, ${plate.missed} missed`];
  return <FlowLab id="seg-quality" label="Did panoptic quality fall because of finding or because of outlining?">
    <FlowControls><Pick label="Spoon" options={[['three', '3 of 8 pixels'], ['whole', 'found whole'], ['ignored', 'ignored in the truth']]} value={spoon} onChange={setSpoon} /></FlowControls>
    <Canvas label={`Predicted segments on the small table, with the true plates and the true spoon framed in white. Plate 2 is predicted ${shift} column${shift === 1 ? '' : 's'} too far to the right. Object numbers: ${numbered[numbers]}. ${lines.join('. ')}.`} height={E => ROWS * Math.min(E * 0.86, 203) / COLS + 60} max={270}>
      {E => { const k = Math.min(E * 0.86, 203) / COLS, x0 = (E - COLS * k) / 2, end = ROWS * k + 1;
        return <g>{y.map((row, r) => row.map((v, c) => <g key={`${r}:${c}`}><R x={x0 + c * k} y={1 + r * k} w={k} h={k} r={0} sw={0.8} c="#0a0a0a" fill={t[r][c] === IGNORE ? '#ffffff' : v === 2 && ids[r][c] !== 1 ? (ids[r][c] === 4 ? '#c4def8' : '#8cc3f3') : CLASS_FILL[v]} />
          <T x={x0 + (c + 0.5) * k} y={1 + (r + 0.5) * k + 3.6} c={t[r][c] === IGNORE ? '#0a0a0a' : CLASS_TEXT[v]}>{ids[r][c] ? LETTERS[v] + ids[r][c] : LETTERS[v]}</T></g>))}
          {[1, 5].map(c => <R key={c} x={x0 + c * k} y={1 + k} w={4 * k} h={4 * k} r={0} sw={2.6} c="#ffffff" />)}<R x={x0 + 2 * k} y={1 + 6 * k} w={8 * k} h={k} r={0} sw={2.6} c="#ffffff" />
          {lines.map((line, i) => <T key={line} x={x0} y={end + 14 * (i + 1)} a="start" c={i === lines.length - 1 ? ink.text : ink.neutral}>{line}</T>)}</g>; }}
    </Canvas>
    <FlowReadout>Mean PQ: <strong>{three(mean(q.map(v => v.pq)))}</strong></FlowReadout>
    <Scores label="All classes" headings={['Class', 'Outlining SQ', 'Finding RQ', 'PQ']} rows={q.map((v, i) => [NAMES[i], three(v.sq), three(v.rq), three(v.pq)])} />
    <FlowControls>
      <FlowSlider name="Plate 2 shifted" value={shift} min={0} max={3} step={1} onChange={setShift} format={v => `${num(v)} ${v === 1 ? 'column' : 'columns'}`} />
      <Pick label="Plate numbers" options={[['two', 'one each'], ['one', 'one for both'], ['split', 'plate 2 cut in two']]} value={numbers} onChange={setNumbers} />
    </FlowControls>
  </FlowLab>;
}
