import { Canvas, Digit, Figure, Img, Key, L, Mark, Pixels, R, T, fixed, ink } from './SynShared.jsx';
import { countsOf, dense, inkOf } from '../../../data/synthetic-images-model.js';
import data from '../../../data/synthetic-images-strokes.json';
import results from '../../../data/synthetic-images-results.json';

/* Drawings of the lesson on made training pictures. Real digits are rows of the UCI file, drawn ones come from draw.py. */

const two = v => fixed(v, 2), sign = (v, d = 1) => (v > 0 ? '+' : '') + fixed(v, d);
const files = '/learn-code/synthetic-images/';
const wayOf = name => data.ways.find(w => w.name === name).strokes;
const barred = wayOf('7, with a bar');

export function OpeningFigure() {
  const real = [22, 36, 7, 46, 11], made = [4, 7, 1, 9, 2];
  return <Figure id="syn-opening"><Canvas label="Five digits from paper forms, 4, 7, 1, 9 and 2, above the same five digits drawn by a program." height={138} max={270}>
    {E => { const w = 46, step = (E - w) / 4;
      return <g><T x={0} y={11} a="start" c={ink.real}>written by people, scanned</T>{real.map((i, k) => <Digit key={i} counts={data.look.x[i]} x={k * step} y={17} w={w} c={ink.real} />)}
        <T x={0} y={83} a="start" c={ink.made}>drawn by a program</T>{made.map((d, k) => <Digit key={d} counts={data.samples[d]} x={k * step} y={89} w={w} c={ink.made} />)}</g>; }}
  </Canvas></Figure>;
}

const TIN = { seen: [69, 31, 95, 126], whole: [69, 30, 139, 126] };
export function SceneFigure() {
  return <Figure id="syn-scene"><Canvas label="A rendered table with a tin standing half behind a box, and a ball. Below it the same view as an object map and as a depth map." height={E => 18 + E * 0.6875 + 22 + (E - 8) / 2 * 0.6875 + 2} max={300}>
    {E => { const h = E * 0.6875, s = E / 320, y = 18 + h + 22, w = (E - 8) / 2, q = w / 320;
      return <g><T x={0} y={11} a="start" c={ink.made}>rendered picture</T><Img x={0} y={18} w={E} h={h} href={`${files}scene-picture.png`} />
        <R x={TIN.whole[0] * s} y={18 + TIN.whole[1] * s} w={70 * s} h={96 * s} c="#0a0a0a" sw={4.4} r={0} /><R x={TIN.whole[0] * s} y={18 + TIN.whole[1] * s} w={70 * s} h={96 * s} c={ink.whole} dash="5 3" sw={2.2} r={0} />
        <R x={TIN.seen[0] * s} y={18 + TIN.seen[1] * s} w={26 * s} h={95 * s} c="#0a0a0a" sw={4.4} r={0} /><R x={TIN.seen[0] * s} y={18 + TIN.seen[1] * s} w={26 * s} h={95 * s} c="#ffffff" sw={2.2} r={0} />
        <T x={0} y={y - 6} a="start">object map</T><Img x={0} y={y} w={w} h={w * 0.6875} href={`${files}scene-objects.png`} />
        <T x={w + 8} y={y - 6} a="start">depth map</T><Img x={w + 8} y={y} w={w} h={w * 0.6875} href={`${files}scene-depth.png`} />
        <T x={81 * q} y={y + 78 * q + 3.6} c="#0a0a0a">1</T><T x={135 * q} y={y + 86 * q + 3.6} c="#0a0a0a">3</T><T x={238 * q} y={y + 92 * q + 3.6} c="#0a0a0a">2</T></g>; }}
  </Canvas></Figure>;
}

export function GridFigure() {
  return <Figure id="syn-grid"><Canvas label="A grid of 7 by 6 pixels. The tin covers columns 1 to 4 and rows 1 to 4; the box in front covers everything from column 2 on, so only four tin pixels are seen." height={178} max={250}>
    {E => { const c = 22, x0 = (E - 7 * c) / 2, y0 = 20;
      return <g>{Array.from({ length: 42 }, (_, i) => { const x = i % 7, y = Math.floor(i / 7), front = x >= 2 && x < 6, tin = x >= 1 && x < 5 && y >= 1 && y < 5;
        return <R key={i} x={x0 + x * c} y={y0 + y * c} w={c} h={c} r={0} sw={1} c="#3a3631" fill={front ? '#4a6890' : tin ? '#e9ca7a' : '#1b1916'} />; })}
        {Array.from({ length: 4 }, (_, i) => <T key={i} x={x0 + 1.5 * c} y={y0 + (i + 1.5) * c + 3.6} c="#0a0a0a">tin</T>)}
        <T x={x0 + 5.5 * c} y={y0 + 5.5 * c + 3.6} c="#ffffff">box</T>
        <R x={x0 + c} y={y0 + c} w={4 * c} h={4 * c} c={ink.whole} dash="5 3" sw={2.6} r={0} /><R x={x0 + c} y={y0 + c} w={c} h={4 * c} c="#ffffff" sw={2.6} r={0} />
        {Array.from({ length: 8 }, (_, i) => <T key={i} x={x0 + i * c} y={y0 - 6} c={ink.muted}>{i}</T>)}
        {Array.from({ length: 7 }, (_, i) => <T key={i} x={x0 - 6} y={y0 + i * c + 3.6} a="end" c={ink.muted}>{i}</T>)}
        <T x={E / 2} y={y0 + 6 * c + 16} c={ink.muted}>edges are numbered, not pixels</T></g>; }}
  </Canvas><ul className="syn-key"><li><svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true"><line x1="1" x2="25" y1="7" y2="7" stroke="#fff" strokeWidth="2.6" /></svg><span>visible box [1, 1, 2, 5]</span></li>
    <li><svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true"><line x1="1" x2="25" y1="7" y2="7" stroke={ink.whole} strokeWidth="2.6" strokeDasharray="5 3" /></svg><span>whole-object box [1, 1, 5, 5]</span></li></ul></Figure>;
}

export function StrokeFigure() {
  const pixels = inkOf(barred, { pen: 5, width: 22 }), counts = countsOf(pixels), mark = [1, 5];
  return <Figure id="syn-strokes"><Canvas label="A barred 7 as strokes, as 32 by 32 ink pixels, and as 8 by 8 counts between 0 and 16." height={268} max={300}>
    {E => { const w = 100, x1 = E - w, s = w / 32, cw = E / 8, y0 = 142, h = 15;
      return <g><T x={0} y={11} a="start" c={ink.made}>strokes</T><T x={x1} y={11} a="start" c={ink.made}>32 × 32 ink</T>
        <R x={0} y={18} w={w} h={w} r={0} c={ink.line} />{barred.map((p, i) => <L key={i} plain c={ink.made} sw={3} p={dense(p).map(([x, y]) => [8 + x * 84, 26 + y * 84])} />)}
        <L p={[[w + 5, 68], [x1 - 5, 68]]} c={ink.neutral} />
        <Pixels rows={pixels} x={x1} y={18} w={w} />
        {[1, 2, 3, 4, 5, 6, 7].map(i => <g key={i}><L plain sw={0.7} c="#6e675c" p={[[x1 + i * w / 8, 18], [x1 + i * w / 8, 18 + w]]} /><L plain sw={0.7} c="#6e675c" p={[[x1, 18 + i * w / 8], [x1 + w, 18 + i * w / 8]]} /></g>)}
        <R x={x1 + mark[1] * 4 * s} y={18 + mark[0] * 4 * s} w={4 * s} h={4 * s} r={0} c={ink.made} sw={2.6} />
        <T x={0} y={y0 - 7} a="start" c={ink.made}>ink pixels per 4 × 4 block</T>
        {counts.map((v, i) => { const r = Math.floor(i / 8), c = i % 8, g = Math.round(20 + 13 * v);
          return <g key={i}><R x={c * cw} y={y0 + r * h} w={cw} h={h} r={0} sw={0.8} c="#3a3631" fill={`rgb(${g},${g},${g})`} /><T x={(c + 0.5) * cw} y={y0 + (r + 0.5) * h + 3.6} c={v > 7 ? '#0a0a0a' : ink.text}>{v}</T></g>; })}
        <R x={mark[1] * cw} y={y0 + mark[0] * h} w={cw} h={h} r={0} c={ink.made} sw={2.6} /></g>; }}
  </Canvas></Figure>;
}

export function SettingsFigure() {
  const of = change => countsOf(inkOf(barred, { pen: 4.5, width: 22, ...change }));
  const rows = [['lean', ['top right', 'as written', 'top left'], [-0.4, 0, 0.4].map(lean => of({ lean }))], ['pen', ['2.5', '4.5', '7.5'], [2.5, 4.5, 7.5].map(pen => of({ pen }))],
    ['width', ['12', '22', '30'], [12, 22, 30].map(width => of({ width }))], ['bend', ['0', '0.08', '0.25'], data.bends]];
  return <Figure id="syn-settings"><Canvas label="One barred 7 with one setting changed at a time: lean, pen width, width of the digit and bend, three values each." height={4 * 66} max={270}>
    {E => { const w = 48, x = [E - 3 * w - 28, E - 2 * w - 14, E - w];
      return <g>{rows.map(([name, values, pictures], i) => <g key={name}><T x={0} y={i * 66 + 28} a="start" c={ink.text}>{name}</T>
        {pictures.map((p, j) => <g key={j}><Digit counts={p} x={x[j]} y={i * 66 + 1} w={w} c={ink.made} /><T x={x[j] + w / 2} y={i * 66 + 60} c={ink.muted}>{values[j]}</T></g>)}</g>)}</g>; }}
  </Canvas></Figure>;
}

export function KindsFigure() {
  const of = name => countsOf(inkOf(wayOf(name), { pen: 4.5, width: 22 }));
  return <Figure id="syn-kinds"><Canvas label="Five real 4s, some closed by a loop, and the only two ways in which the first program could write a 4." height={138} max={270}>
    {E => { const w = 46, step = (E - w) / 4;
      return <g><T x={0} y={11} a="start" c={ink.real}>real 4s</T>{[20, 21, 22, 23, 24].map((i, k) => <Digit key={i} counts={data.look.x[i]} x={k * step} y={17} w={w} c={ink.real} />)}
        <T x={0} y={83} a="start" c={ink.made}>all ways the program had</T>{['4, closed', '4, open'].map((n, k) => <Digit key={n} counts={of(n)} x={k * step} y={89} w={w} c={ink.made} />)}</g>; }}
  </Canvas></Figure>;
}

export function BatchFigure() {
  const half = i => (i * 37 + 11 * Math.floor(i / 8)) % 64 < 32, one = i => i === 27;
  return <Figure id="syn-batch"><Canvas label="Two batches of 64 places. Poured together, about one place is a real digit. Half and half, 32 are." height={134} max={280}>
    {E => { const w = 108, c = w / 8;
      return <g>{[['poured together', one, 0], ['half and half', half, E - w]].map(([name, real, x0]) => <g key={name}><T x={x0} y={11} a="start" c={ink.text}>{name}</T>
        {Array.from({ length: 64 }, (_, i) => <R key={i} x={x0 + (i % 8) * c + 0.8} y={18 + Math.floor(i / 8) * c + 0.8} w={c - 1.6} h={c - 1.6} r={1} sw={real(i) ? 2 : 0.6} c={real(i) ? '#ffffff' : '#6b5220'} fill={real(i) ? ink.real : ink.made} o={real(i) ? 1 : 0.75} />)}</g>)}</g>; }}
  </Canvas><ul className="syn-key"><li><svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true"><rect x="7" y="1" width="12" height="12" fill={ink.real} stroke="#fff" strokeWidth="2" /></svg><span>real digit, white frame</span></li>
    <li><svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true"><rect x="7" y="1" width="12" height="12" fill={ink.made} /></svg><span>drawn digit</span></li></ul></Figure>;
}

export function GeneratorFigure() {
  const seven = (lean, pen, width) => countsOf(inkOf(wayOf('7'), { lean, pen, width })), w = 40;
  const given = [seven(-0.1, 4, 20), seven(0.1, 5, 24), seven(0, 4.5, 18), seven(0.2, 4, 22), seven(-0.2, 5, 21)];
  const more = [seven(0.05, 4.5, 22), seven(-0.15, 4.5, 20), seven(0.15, 4, 23), seven(0, 5, 21)];
  return <Figure id="syn-generator"><Canvas label="Sketch: five 7s without a bar are given to a generator. Its samples are more 7s without a bar; a 7 with a bar is not among them." height={146} max={280}>
    {E => { const step = (E - w) / 4;
      return <g><T x={0} y={11} a="start">all the 7s you have</T>{given.map((p, i) => <Digit key={i} counts={p} x={i * step} y={17} w={w} c={ink.line} />)}
        <L p={[[E / 2, 61], [E / 2, 77]]} c={ink.neutral} />
        <T x={0} y={91} a="start" c={ink.made}>more of the same</T>{more.map((p, i) => <Digit key={i} counts={p} x={i * step} y={97} w={w} c={ink.made} />)}
        <Digit counts={countsOf(inkOf(barred, { pen: 4.5, width: 22 }))} x={4 * step} y={97} w={w} c={ink.bad} />
        <L plain c={ink.bad} sw={2.6} p={[[4 * step, 97 + w], [4 * step + w, 97]]} /><T x={E} y={91} a="end" c={ink.bad}>never</T></g>; }}
  </Canvas></Figure>;
}

/* ---- drawings of the saved results: synthetic-images-results.json is made from answers.npz by the same functions as report.py */

export function FourCellsFigure() {
  const { cells } = results, rows = [['50 real digits', cells.real, ink.real], ['4,000 drawn digits', cells.drawn, ink.made]];
  return <Figure id="syn-cells"><Canvas label={`Share right. Trained on real: ${two(cells.real[0])} on drawn, ${two(cells.real[1])} on real. Trained on drawn: ${two(cells.drawn[0])} on drawn, ${two(cells.drawn[1])} on real.`} height={150} max={270}>
    {E => { const w = (E - 8) / 2;
      return <g><T x={w / 2} y={11} c={ink.made}>tested on drawn</T><T x={w + 8 + w / 2} y={11} c={ink.real}>tested on real</T>
        {rows.map(([name, values, c], i) => <g key={name}><T x={0} y={29 + i * 66} a="start" c={ink.text}>{`trained on ${name}`}</T>
          {values.map((v, j) => <g key={j}><R x={j * (w + 8)} y={35 + i * 66} w={w} h={36} r={2} c={c} sw={1.4} /><R x={j * (w + 8)} y={67 + i * 66} w={w * v} h={4} r={0} sw={0} c="none" fill={c} /><T x={j * (w + 8) + w / 2} y={56 + i * 66} c={ink.text}>{two(v)}</T></g>)}</g>)}</g>; }}
  </Canvas></Figure>;
}

const KINDS = [['B', '50 real, changed', 'circle', ink.real, 3, -6.6], ['C', 'drawn only', 'square', ink.made, 2.8, 6.6], ['E', '50 real, changed, and drawn', 'diamond', ink.text, 2.7, 0]];
export function DigitsFigure() {
  const low = Math.floor(10 * Math.min(...KINDS.flatMap(([a]) => results.digits[a]))) / 10, ticks = [low, (low + 1) / 2, 1];
  return <Figure id="syn-digits"><Canvas label={`Share right for each digit from 0 to 9, for three ways of training. ${KINDS.map(([a, name]) => `${name}: ${results.digits[a].map(two).join(', ')}`).join('. ')}.`} height={268} max={320}>
    {E => { const x0 = 18, W = E - x0 - 14, X = v => x0 + (v - low) / (1 - low) * W;
      return <g>{ticks.map(v => <g key={v}><L plain c="#2c2a26" sw={1} p={[[X(v), 4], [X(v), 236]]} /><T x={X(v)} y={249} c={ink.muted}>{two(v)}</T></g>)}
        <T x={x0 + W / 2} y={262} c={ink.neutral}>share right</T>
        {results.digits.B.map((_, d) => { const y = 15 + d * 23, all = KINDS.map(([a]) => results.digits[a][d]);
          return <g key={d}><T x={4} y={y + 3.6}>{d}</T><L plain c="#4a4640" sw={1} p={[[X(Math.min(...all)), y], [X(Math.max(...all)), y]]} />
            {KINDS.map(([a, , shape, c, size, off]) => <Mark key={a} x={X(results.digits[a][d])} y={y + off} shape={shape} c={c} size={size} />)}</g>; })}</g>; }}
  </Canvas><Key items={KINDS.map(([, name, shape, c]) => ({ name, shape, c }))} /></Figure>;
}

export function DifferenceFigure() {
  const rows = results.differences, reach = Math.ceil(Math.max(...rows.flatMap(r => [Math.abs(r.low), Math.abs(r.high)])) / 5) * 5;
  return <Figure id="syn-differences"><Canvas label={`Differences in points with 95% intervals. ${rows.map(r => `${r.name}: ${sign(r.mean)}, from ${sign(r.low)} to ${sign(r.high)}`).join('. ')}.`} height={rows.length * 34 + 32} max={330}>
    {E => { const X = v => 10 + (v + reach) / (2 * reach) * (E - 20), end = rows.length * 34 + 2;
      return <g>
        {rows.map((r, i) => { const y = i * 34 + 26, c = r.low > 0 && r.mean >= 1 ? ink.text : r.high < 0 && r.mean <= -1 ? ink.bad : ink.neutral;
          return <g key={r.name}><T x={0} y={y - 11} a="start" c={ink.text}>{r.name}</T><T x={E} y={y - 11} a="end" c={ink.text}>{sign(r.mean)}</T>
            <R x={X(-1)} y={y - 6} w={X(1) - X(-1)} h={13} r={0} sw={0} c="none" fill="#34312c" /><L plain c={ink.muted} sw={1.4} p={[[X(0), y - 6], [X(0), y + 7]]} />
            <L plain c={c} sw={2.4} p={[[X(r.low), y], [X(r.high), y]]} /><Mark x={X(r.mean)} y={y} c={c} size={4} /></g>; })}
        {[-reach, 0, reach].map((v, i) => <T key={v} x={v === 0 ? X(0) : i ? E - 2 : 2} y={end + 12} a={v === 0 ? 'middle' : i ? 'end' : 'start'} c={ink.muted}>{sign(v, 0)}</T>)}
        <T x={E / 2} y={end + 24} c={ink.neutral}>points on real test digits</T></g>; }}
  </Canvas></Figure>;
}
