import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Cells, Key, L, Mark, Marked, Pixels, R, T, Waiting, fixed, ink, num, useSaved } from './DtShared.jsx';
import { valueColour } from './DtFigures.jsx';
import { adaStep, digit, multiplyAdds, paperModels, patchCells } from '../../../data/dit-models.js';

/* Labs of the DiT lesson. Each keeps its own state. The patch lab and the block lab compute in the
 * browser; the scaling lab plots the paper's Table 4; the other two read results saved by
 * dit_vs_conv.py and conditioning.py. */

const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const superscript = v => String(v).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

/* ------------------------------------------------------------ section 1: patches and cost */

const patchChoices = [[8, '8'], [4, '4'], [2, '2'], [1, '1']];

export function PatchLab() {
  const [p, setP] = useState(2);
  const [at, setAt] = useState(0.35);
  const g = 8 / p, count = g * g, k = Math.min(count - 1, Math.floor(at * count)), cells = patchCells(8, p, k);
  const cost = multiplyAdds(8, p) / 1e6;
  return <FlowLab id="dt-patches" label="What does the patch size change?">
    <Canvas label={`An 8 by 8 digit, a 3, cut into patches of side ${p}: ${count} tokens. The outlined patch, number ${k + 1}, holds the grey levels ${cells.map(i => digit[i]).join(', ')}.`} height={E => (E >= 330 ? 126 : 236)} max={380}>
      {E => { const wide = E >= 330, cell = 11, gap = p === 1 ? 2 : 3, size = 8 * cell + (g - 1) * gap, x0 = wide ? 6 : (E - size) / 2, y0 = 18;
        const place = i => [x0 + (i % 8) * cell + Math.floor((i % 8) / p) * gap, y0 + Math.floor(i / 8) * cell + Math.floor(Math.floor(i / 8) / p) * gap];
        // the token of the outlined patch, written as rows of numbers
        const per = p === 8 ? 8 : Math.min(4, p * p), rows = [], cw = p === 8 ? 21 : 24;
        for (let i = 0; i < cells.length; i += per) rows.push(cells.slice(i, i + per).map(c => String(digit[c])));
        const tall = p === 8 ? 13 : 17, w = per * cw, tx = wide ? 6 + 109 + (E - 115 - w) / 2 : (E - w) / 2, ty = wide ? 18 : 136 - (p === 8 ? 8 : 0);
        return <g>
          <T x={x0 + size / 2} y={12} c={ink.input}>{`${count} patch${count === 1 ? '' : 'es'}`}</T>
          {Array.from({ length: count }, (_, j) => { const [x, y] = place(patchCells(8, p, j)[0]);
            return <Pixels key={j} x={x} y={y} values={patchCells(8, p, j).map(i => digit[i] / 16)} cell={cell} c={ink.input} />; })}
          {(() => { const [x, y] = place(cells[0]); return <R x={x - 1} y={y - 1} w={p * cell + 2} h={p * cell + 2} r={0} c={ink.probe} sw={3} />; })()}
          <T x={tx + w / 2} y={ty - 6} c={ink.computed}>{`patch ${k + 1}: ${p * p} number${p === 1 ? '' : 's'}`}</T>
          <Cells x={tx} y={ty} rows={rows} w={cw} h={tall} c={ink.computed} sw={0.9} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Patch side p" options={patchChoices} value={p} onChange={setP} />
      <FlowSlider name="Outlined patch" value={at} min={0} max={0.999} step={0.001} onChange={setAt} format={() => `${k + 1} of ${count}`} />
    </FlowControls>
    <FlowReadout>With p = <strong>{p}</strong> the grid becomes <strong>{count}</strong> token{count === 1 ? '' : 's'}, and each attention head compares <strong>{(count * count).toLocaleString('en-US')}</strong> pair{count === 1 ? '' : 's'} of tokens. One call of the lesson’s network costs <strong>{num(cost, 2)}</strong> million multiply-adds.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: one gated step */

const token = [3, 3, -1, -1];

export function BlockLab() {
  const [gate, setGate] = useState(0);
  const [scale, setScale] = useState(0.5);
  const [shift, setShift] = useState(0);
  const r = adaStep(token, { scale, shift, gate });
  const rows = [['token h', token, ink.computed], ['normalised', r.norm, ink.neutral], ['scaled, shifted', r.mod, ink.linear], ['branch F', r.branch, ink.param], ['× gate α', r.branch.map(v => gate * v), ink.linear], ['h + α F', r.out, ink.computed]];
  const show = v => fixed(Math.abs(v) < 5e-3 ? 0 : v, 2);
  const moved = Math.max(...r.out.map((v, i) => Math.abs(v - token[i])));
  return <FlowLab id="dt-block" label="What do the scale, the shift and the gate each do?">
    <Canvas label={`One token through one gated branch. ${rows.map(([name, v]) => `${name}: ${v.map(show).join(', ')}`).join('. ')}.`} height={146} max={330}>
      {E => { const w = 34, x = E - 4 * w - 4, h = 18;
        return <g>{rows.map(([name, v, c], i) => <g key={name}>
          <T x={x - 6} y={6 + i * 23 + 12.6} a="end" c={c}>{name}</T>
          {v.map((a, j) => <g key={j}><R x={x + j * w} y={6 + i * 23} w={w} h={h} r={0} c={c} sw={1.1} fill={valueColour(a / 2.6, 6)} /><T x={x + (j + 0.5) * w} y={6 + i * 23 + 12.6} c={ink.text}>{show(a)}</T></g>)}
        </g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Gate α" value={gate} min={-0.5} max={1} step={0.05} onChange={setGate} format={v => num(v, 2)} />
      <FlowSlider name="Scale γ" value={scale} min={-1} max={1} step={0.1} onChange={setScale} format={v => num(v, 1)} />
      <FlowSlider name="Shift β" value={shift} min={-1} max={1} step={0.1} onChange={setShift} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>{moved < 1e-9
      ? <>The step returns its input <strong>unchanged</strong>{Math.abs(gate) < 1e-9 ? ': with the gate at 0, γ and β have no effect on the output' : ': the branch reads only zeros'}.</>
      : <>The step changes the token by at most <strong>{num(moved, 2)}</strong> in one feature.</>} In a DiT the same three kinds of numbers, one set per feature, apply to every token of the image.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ plots on two log axes */

function LogPlot({ E, h, xs, ys, xName, children }) {
  const left = 36, right = E - 10, top = 8, bottom = h - 34;
  const [x0, x1] = [Math.log10(xs[0]), Math.log10(xs[1])], [y0, y1] = [Math.log10(ys[0]), Math.log10(ys[1])];
  const px = v => left + (Math.log10(v) - x0) / (x1 - x0) * (right - left), py = v => bottom - (Math.log10(v) - y0) / (y1 - y0) * (bottom - top);
  const ticks = (lo, hi, room) => { const all = []; for (let e = Math.floor(lo); e <= hi; e += 1) for (const m of [1, 2, 5]) { const v = m * 10 ** e; if (Math.log10(v) >= lo - 1e-9 && Math.log10(v) <= hi + 1e-9) all.push([v, m]); }
    return all.length > room ? all.filter(([, m]) => m === 1) : all; };
  const name = v => (v >= 0.01 ? num(v, 2) : `10${superscript(Math.round(Math.log10(v)))}`);
  return <g>
    {ticks(y0, y1, 9).map(([v]) => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{name(v)}</T></g>)}
    {ticks(x0, x1, 8).map(([v]) => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), bottom], [px(v), bottom + 3]]} /><T x={px(v)} y={bottom + 14} a={px(v) > right - 8 ? 'end' : 'middle'} c={ink.muted}>{name(v)}</T></g>)}
    <L plain c={ink.axis} sw={1} p={[[left, bottom], [right, bottom]]} />
    <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>{xName}</T>
    {children(px, py)}
  </g>;
}
const padded = (values, k = 0.08) => { const lo = Math.log10(Math.min(...values)), hi = Math.log10(Math.max(...values)), room = k * (hi - lo) + 0.02; return [10 ** (lo - room), 10 ** (hi + room)]; };

/* ------------------------------------------------------------ section 7: DiT against convolution */

const networks = [
  ['conv', 'convolutional', ink.backward, 'triangle'],
  ['patch4', 'DiT, p = 4', ink.cosine, 'diamond'],
  ['adaln_zero', 'DiT, p = 2', ink.computed, 'square'],
  ['patch1', 'DiT, p = 1', ink.linear, 'circle'],
];
const measures = [['frechet', 'Fréchet distance'], ['error', 'noise error']];

export function CompareLab() {
  const { data, error } = useSaved('dit-vs-conv.json');
  const [measure, setMeasure] = useState('frechet');
  const [pick, setPick] = useState('adaln_zero');
  if (!data) return <Waiting error={error} what="saved comparison" />;
  const rows = networks.map(([key]) => data.curves[key]), floor = mean(data.real);
  const xs = padded(rows.flat().map(r => r.compute)), ys = padded([...rows.flat().flatMap(r => r[measure]), ...(measure === 'frechet' ? [floor] : [])]);
  const [, title, colour] = networks.find(([key]) => key === pick), last = data.curves[pick].at(-1);
  const digits = measure === 'frechet' ? 2 : 4;
  return <FlowLab id="dt-compare" label="Which network gets further on the same training compute?">
    <Canvas label={`${measure === 'frechet' ? 'Fréchet distance' : 'Noise error'} against training compute in trillions of multiply-adds, both on log scales, for the convolutional network and transformers with patch sides 4, 2 and 1. ${networks.map(([key, name]) => `${name}: ${data.curves[key].map(r => `${num(r.compute, 2)} trillion, ${num(mean(r[measure]), digits)}`).join('; ')}`).join('. ')}.`}
      height={E => (E >= 300 ? 248 : 288)} max={360}>
      {E => { const wide = E >= 300, per = wide ? 10 : 5, cell = wide ? 3.6 : 4, gap = (E - 8 - per * 8 * cell) / (per - 1), top = 206;
        return <g>
          <LogPlot E={E} h={190} xs={xs} ys={ys} xName="trillion multiply-adds of training">
            {(px, py) => <g>
              {measure === 'frechet' && <L plain c={ink.exact} sw={1.4} dash="5 4" p={[[px(xs[0]), py(floor)], [px(xs[1]), py(floor)]]} />}
              {[...networks].sort((a, b) => (a[0] === pick) - (b[0] === pick)).map(([key, , c, shape]) => { const on = key === pick;
                return <g key={key}>
                  <L plain c={c} sw={on ? 2.6 : 1.3} p={data.curves[key].map(r => [px(r.compute), py(mean(r[measure]))])} />
                  {data.curves[key].map(r => <g key={r.steps}>
                    <L plain c={c} sw={on ? 2 : 1.1} p={[[px(r.compute), py(Math.min(...r[measure]))], [px(r.compute), py(Math.max(...r[measure]))]]} />
                    <Mark x={px(r.compute)} y={py(mean(r[measure]))} shape={shape} c={c} size={on ? 4.6 : 3.4} hollow={!on} />
                  </g>)}
                </g>; })}
            </g>}
          </LogPlot>
          <T x={4} y={top} a="start" c={colour}>{`samples, ${title}`}</T>
          {data.samples[pick].map((v, d) => <Pixels key={d} x={4 + (d % per) * (8 * cell + gap)} y={top + 6 + Math.floor(d / per) * (8 * cell + 4)} values={v} cell={cell} c={colour} />)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Measure" options={measures} value={measure} onChange={setMeasure} />
      <FlowChoice label="Network" options={networks.map(([key, name, c, shape]) => [key, <Marked key={key} shape={shape} c={c} hollow={key !== pick}>{name}</Marked>])} value={pick} onChange={setPick} />
    </FlowControls>
    <FlowReadout><strong>{title}</strong>, after its last saved step ({last.steps.toLocaleString('en-US')} steps, {num(last.compute, 2)} trillion multiply-adds): {measure === 'frechet' ? 'Fréchet distance' : 'noise error'} <strong>{num(mean(last[measure]), digits)}</strong>, with the three training seeds between {num(Math.min(...last[measure]), digits)} and {num(Math.max(...last[measure]), digits)}. Lower is better for both measures; the bar at each mark spans the three seeds, and the buttons name the marks.{measure === 'frechet' && ` The dashed line is the mean of three sets of real training images, ${num(floor, 2)}.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: four ways to condition */

const blocks = [['incontext', 'in-context'], ['cross', 'cross-attention'], ['adaln', 'adaLN'], ['adaln_zero', 'adaLN-Zero']];

export function ConditioningLab() {
  const { data, error } = useSaved('conditioning.json');
  const [measure, setMeasure] = useState('frechet');
  const [steps, setSteps] = useState(500);
  if (!data) return <Waiting error={error} what="saved comparison" />;
  const digits = measure === 'frechet' ? 2 : 4;
  const at = key => data.rows[key].steps[steps][measure];
  const all = blocks.flatMap(([key]) => at(key)), lo = Math.min(...all), hi = Math.max(...all), pad = 0.06 * (hi - lo);
  const order = [...blocks].sort((a, b) => mean(at(a[0])) - mean(at(b[0]))), [first, second] = order;
  const apart = Math.max(...at(first[0])) < Math.min(...at(second[0]));
  return <FlowLab id="dt-conditioning" label="Do three seeds separate the four blocks?">
    <Canvas label={`${measure === 'frechet' ? 'Fréchet distance' : 'Noise error'} after ${steps} steps, one mark per training seed. ${blocks.map(([key, name]) => `${name}: ${at(key).map(v => num(v, digits)).join(', ')}`).join('. ')}.`} height={156} max={360}>
      {E => { const left = 104, right = E - 12, px = v => left + (v - (lo - pad)) / (hi - lo + 2 * pad) * (right - left), y = i => 18 + i * 28;
        return <g>
          {blocks.map(([key, name], i) => <g key={key}>
            <L plain c="#3a3631" sw={1} p={[[left, y(i)], [right, y(i)]]} />
            <T x={left - 8} y={y(i) + 3.6} a="end" c={ink.neutral}>{name}</T>
            <L plain c={ink.exact} sw={2} p={[[px(mean(at(key))), y(i) - 9], [px(mean(at(key))), y(i) + 9]]} />
            {at(key).map((v, s) => <Mark key={s} x={px(v)} y={y(i)} shape="circle" size={4} c={ink.linear} hollow />)}
          </g>)}
          <L plain c={ink.axis} sw={1} p={[[left, 122], [right, 122]]} />
          <T x={left} y={135} a="start" c={ink.muted}>{num(lo - pad, digits)}</T><T x={right} y={135} a="end" c={ink.muted}>{num(hi + pad, digits)}</T>
          <T x={E / 2} y={148} c={ink.muted}>{`${measure === 'frechet' ? 'Fréchet distance' : 'noise error'}, lower is better`}</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'one training seed', shape: 'circle', c: ink.linear, hollow: true }, { name: 'mean of the three seeds', line: true, c: ink.exact }]} />
    <FlowControls>
      <FlowChoice label="Measure" options={measures} value={measure} onChange={setMeasure} />
      <FlowChoice label="Training steps" options={[[500, '500'], [1000, '1,000'], [2000, '2,000']]} value={steps} onChange={setSteps} />
    </FlowControls>
    <FlowReadout>After <strong>{steps.toLocaleString('en-US')}</strong> steps the lowest mean is <strong>{first[1]}</strong> with {num(mean(at(first[0])), digits)}, then {second[1]} with {num(mean(at(second[0])), digits)}. Their seeds {apart ? <strong>do not overlap</strong> : <strong>overlap</strong>}{apart ? ', which three seeds make likely but do not prove to be a real difference' : ', so this run does not say which of the two is better'}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: the paper's twelve models */

const sizeHue = { S: ink.linear, B: ink.cosine, L: ink.computed, XL: ink.backward };
const patchShape = { 8: 'triangle', 4: 'square', 2: 'circle' };
const follow = [['p8', 'p = 8'], ['p4', 'p = 4'], ['p2', 'p = 2'], ['S', 'S'], ['B', 'B'], ['L', 'L'], ['XL', 'XL']];

export function ScalingLab() {
  const [key, setKey] = useState('p2');
  const byPatch = key[0] === 'p', group = useMemo(() => paperModels.filter(m => (byPatch ? m.p === Number(key[1]) : m.size === key)).sort((a, b) => a.gflops - b.gflops), [key, byPatch]);
  const [a, z] = [group[0], group.at(-1)];
  return <FlowLab id="dt-scaling" label="What do more compute and more tokens buy?">
    <Canvas label={`FID against billions of multiply-adds per call for the paper's twelve models, both on log scales. Highlighted, ${byPatch ? `patch side ${key[1]}` : `size ${key}`}: ${group.map(m => `${m.name}, ${m.gflops} billion, FID ${m.fid}`).join('; ')}.`} height={214} max={380}>
      {E => <LogPlot E={E} h={214} xs={[0.28, 160]} ys={[14, 190]} xName="billion multiply-adds per call">
        {(px, py) => <g>
          <L plain c={ink.probe} sw={1.8} p={group.map(m => [px(m.gflops), py(m.fid)])} />
          {paperModels.map(m => { const on = group.includes(m); return <Mark key={m.name} x={px(m.gflops)} y={py(m.fid)} shape={patchShape[m.p]} c={sizeHue[m.size]} size={on ? 5 : 3.6} hollow={!on} />; })}
        </g>}
      </LogPlot>}
    </Canvas>
    <Key items={[...['S', 'B', 'L', 'XL'].map(s => ({ name: `size ${s}`, line: true, c: sizeHue[s] })), ...[8, 4, 2].map(p => ({ name: `p = ${p}`, shape: patchShape[p], c: ink.neutral }))]} />
    <FlowControls>
      <FlowChoice label="Join the models with" options={follow} value={key} onChange={setKey} />
    </FlowControls>
    <FlowReadout>From DiT-{a.name} to DiT-{z.name} the cost rises from <strong>{num(a.gflops, 2)}</strong> to <strong>{num(z.gflops, 2)}</strong> billion multiply-adds, {num(z.gflops / a.gflops, 1)} times, and FID falls from <strong>{num(a.fid, 2)}</strong> to <strong>{num(z.fid, 2)}</strong>: {byPatch ? `${(32 / Number(key[1])) ** 2} tokens throughout, only the network grows` : `the same network size, with ${(32 / a.p) ** 2}, ${(32 / 4) ** 2} and ${(32 / z.p) ** 2} tokens`}.</FlowReadout>
  </FlowLab>;
}
