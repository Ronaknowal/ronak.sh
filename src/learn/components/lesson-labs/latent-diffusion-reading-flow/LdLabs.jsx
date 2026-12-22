import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Pick, Pixels, R, T, Waiting, ink, num, useSaved } from './LdShared.jsx';
import { LatentMaps, mapsWidth } from './LdFigures.jsx';
import { bandSteps, crossing, decode, noised, normals, rmse, snr } from '../../../data/latent-diffusion-models.js';

/* Labs of the latent diffusion lesson. Each keeps its own state. The scale lab and the noise lab
 * compute live (the schedule, and the f = 4 decoder run in the browser); the other three read
 * results saved by autoencoders.py, latent_vs_pixel.py and cross_attention.py. */

const pct = v => `${(100 * v).toFixed(1)}%`;
const W = 6.2;

/* ------------------------------------------------------------ section 3: what the autoencoder keeps */

const factorChoices = [['2', 'f = 2'], ['4', 'f = 4'], ['8', 'f = 8']];

export function AutoencoderLab() {
  const { data, error } = useSaved('autoencoders.json');
  const [f, setF] = useState('4');
  const [k, setK] = useState(0);
  if (!data) return <Waiting error={error} what="saved autoencoder results" />;
  const m = data.models[f], side = m.side, c = m.c, cell = { 2: 7, 4: 9, 8: 9 }[f], gap = f === '8' ? 2 : 3;
  const here = rmse(m.recon[k], data.originals[k]);
  const ceiling = m.ceiling.reduce((a, b) => a + b, 0) / m.ceiling.length, floor = data.floor.reduce((a, b) => a + b, 0) / data.floor.length;
  return <FlowLab id="ld-autoencoder" label="What does each autoencoder keep of a digit?">
    <Canvas label={`Test digit ${k + 1}, a ${data.labels[k]}, encoded by the f = ${f} autoencoder into ${c} maps of ${side} by ${side} numbers and decoded again. The reconstruction differs from the input by a root-mean-square error of ${num(here, 3)}.`}
      height={E => (E >= 300 ? 92 : 168)} max={340}>
      {E => { const wide = E >= 300, mw = mapsWidth(c, side, cell, gap), size = 48;
        const xs = wide ? [6, (E - mw) / 2, E - size - 6] : [(E - 2 * size - 30) / 2, (E - mw) / 2, (E - 2 * size - 30) / 2 + size + 30];
        const ys = wide ? [22, 46 - side * cell / 2, 22] : [22, 120, 22];
        return <g>
          <T x={xs[0] + size / 2} y={12} c={ink.input}>input</T>
          <Pixels x={xs[0]} y={ys[0]} values={data.originals[k]} cell={6} c={ink.input} />
          <T x={xs[2] + size / 2} y={12} c={ink.input}>decoded</T>
          <Pixels x={xs[2]} y={ys[2]} values={m.recon[k]} cell={6} c={ink.input} />
          {wide ? <g>
            <L c={ink.line} p={[[xs[0] + size + 4, 46], [xs[1] - 4, 46]]} />
            <L c={ink.line} p={[[xs[1] + mw + 4, 46], [xs[2] - 4, 46]]} />
            <T x={xs[1] + mw / 2} y={ys[1] - 8} c={ink.computed}>{`${c} × ${side} × ${side} latent`}</T>
          </g> : <g>
            <L c={ink.line} p={[[xs[0] + size / 2, 74], [xs[0] + size / 2, 96], [xs[1] - 4, 96], [xs[1] + 6, ys[1] - 4]]} />
            <L c={ink.line} p={[[xs[1] + mw - 6, ys[1] - 4], [xs[2] + size / 2, 96], [xs[2] + size / 2, 76]]} />
            <T x={E / 2} y={ys[1] + side * cell + 16} c={ink.computed}>{`${c} × ${side} × ${side} latent`}</T>
          </g>}
          <LatentMaps x={xs[1]} y={ys[1]} values={m.latents[k]} c={c} side={side} cell={cell} reach={3 * m.latent_sd} gap={gap} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Autoencoder" options={factorChoices} value={f} onChange={setF} />
      <FlowChoice label="Test digit" options={data.labels.map((d, i) => [i, `${i + 1}: a ${d}`])} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>With f = <strong>{f}</strong> each image is kept as <strong>{c * side * side}</strong> numbers instead of 64 pixels. This digit comes back with an RMSE of <strong>{num(here, 3)}</strong> (grey levels 0 to 1); over all 271 test images the RMSE is {num(m.rmse, 4)} and the classifier reads <strong>{pct(m.accuracy)}</strong> of the decoded images as the right digit (97.8% for the test images themselves). The Fréchet distance of decoded training images to the held-out images is <strong>{num(ceiling, 2)}</strong>, against {num(floor, 2)} for real training images.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: the schedule as the latents see it */

export function ScaleLab({ rawSd }) {
  const [log, setLog] = useState(Math.log10(rawSd));
  const s = 10 ** log;
  const curve = useMemo(() => Array.from({ length: 201 }, (_, i) => { const t = Math.max(1, i * 5); return [t, Math.log10(snr(s, t))]; }), [s]);
  const unit = useMemo(() => Array.from({ length: 201 }, (_, i) => { const t = Math.max(1, i * 5); return [t, Math.log10(snr(1, t))]; }), []);
  const cross = crossing(s), band = bandSteps(s), unitCross = crossing(1), unitBand = bandSteps(1);
  return <FlowLab id="ld-scale" label="How does the size of the latents move the noise schedule?">
    <Canvas label={`Signal-to-noise ratio on a log scale against the step t, for data of standard deviation ${num(s, 3)} (violet) and for unit data (white dashed). The shaded band is SNR between 0.1 and 10. The violet curve crosses SNR 1 at step ${cross ?? 'none'}.`}
      height={190} max={340}>
      {E => { const left = 32, right = E - 8, top = 10, bottom = 160, lo = -7, hi = 7;
        const px = t => left + t / 1000 * (right - left), py = v => top + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * (bottom - top);
        return <g>
          <R x={left} y={py(1)} w={right - left} h={py(-1) - py(1)} r={0} c="none" fill={ink.param} o={0.12} sw={0} />
          {[-6, -4, -2, 0, 2, 4, 6].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[left, py(v)], [right, py(v)]]} />
            <T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{v === 0 ? '1' : `10${v < 0 ? '⁻' : ''}${'⁰¹²³⁴⁵⁶'[Math.abs(v)]}`}</T></g>)}
          <L plain c={ink.axis} sw={1} p={[[left, bottom], [right, bottom]]} />
          {[0, 500, 1000].map(t => <T key={t} x={px(t)} y={bottom + 13} a={t === 1000 ? 'end' : 'middle'} c={ink.muted}>{String(t)}</T>)}
          <T x={(left + right) / 2} y={bottom + 27} c={ink.muted}>step t</T>
          <L plain c={ink.exact} sw={1.4} dash="5 4" p={unit.map(([t, v]) => [px(t), py(v)])} />
          <L plain c={ink.computed} sw={2} p={curve.map(([t, v]) => [px(t), py(v)])} />
          {cross && <L plain c={ink.computed} sw={1} dash="2 3" p={[[px(cross), py(0)], [px(cross), bottom]]} />}
        </g>; }}
    </Canvas>
    <Key items={[{ name: `latents, sd ${num(s, 3)}`, line: true, c: ink.computed }, { name: 'unit data, sd 1', line: true, c: ink.exact, dash: '5 4' }, { name: 'SNR between 0.1 and 10', shape: 'square', c: '#4a3f26' }]} />
    <FlowControls>
      <FlowSlider name="Standard deviation of the latents" value={log} min={-1.3} max={1.3} step={0.01} onChange={setLog} format={v => num(10 ** v, 3)} />
    </FlowControls>
    <FlowReadout>Latents with standard deviation <strong>{num(s, 3)}</strong> keep more signal than noise until step <strong>{cross ?? 'beyond 1000'}</strong> (unit data: {unitCross}), and <strong>{band}</strong> of the 1,000 steps have an SNR between 0.1 and 10 (unit data: {unitBand}). The raw f = 4 latents have standard deviation {num(rawSd, 3)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: noise in the latent space */

export function NoiseLab() {
  const { data, error } = useSaved('autoencoders.json');
  const [k, setK] = useState(0);
  const [t, setT] = useState(300);
  const view = useMemo(() => {
    if (!data) return null;
    const m = data.models['4'], scale = m.scale, z0 = m.latents[k].map(v => v * scale);
    const x0 = data.originals[k].map(v => 2 * v - 1);
    const xt = noised(x0, normals(64, 100 + k), t).map(v => Math.max(0, Math.min(1, (v + 1) / 2)));
    const zt = noised(z0, normals(16, 200 + k), t);
    const clean = decode(data.decoder4, m.latents[k]);
    const dec = decode(data.decoder4, zt.map(v => v / scale));
    return { xt, dec, clean, pixelGap: rmse(xt, data.originals[k]), latentGap: rmse(dec, clean) };
  }, [data, k, t]);
  if (!data) return <Waiting error={error} what="saved autoencoder results" />;
  return <FlowLab id="ld-noise" label="What does noise in the latent space look like as an image?">
    <Canvas label={`Step ${t} of the forward process for test digit ${k + 1}, a ${data.labels[k]}. Upper image: noise added to the 64 pixels. Lower image: noise added to the 16 scaled latent numbers, then decoded. The pixel image differs from the clean image by ${num(view.pixelGap, 3)}; the decoded image differs from the decoded clean latent by ${num(view.latentGap, 3)}.`}
      height={E => (E >= 300 ? 92 : 170)} max={340}>
      {E => { const wide = E >= 300, size = 56, cell = 7;
        const a = wide ? [E / 4 - size / 2, 22] : [E / 2 - size / 2, 20], b = wide ? [3 * E / 4 - size / 2, 22] : [E / 2 - size / 2, 104];
        return <g>
          <T x={a[0] + size / 2} y={a[1] - 8} c={ink.noise}>{`pixels at step ${t}`}</T>
          <Pixels x={a[0]} y={a[1]} values={view.xt} cell={cell} c={ink.input} />
          <T x={b[0] + size / 2} y={b[1] - 8} c={ink.noise}>{`latent at step ${t}, decoded`}</T>
          <Pixels x={b[0]} y={b[1]} values={view.dec} cell={cell} c={ink.computed} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step t" value={t} min={0} max={1000} step={10} onChange={setT} format={v => String(v)} />
      <FlowChoice label="Test digit" options={data.labels.map((d, i) => [i, `${i + 1}: a ${d}`])} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>At step <strong>{t}</strong> the noisy pixels differ from the clean image by an RMSE of <strong>{num(view.pixelGap, 3)}</strong>; the decoded noisy latent differs from the decoded clean latent by <strong>{num(view.latentGap, 3)}</strong>. The decoder runs in your browser on the saved weights.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: equal compute */

const models = [['pixels', 'pixels', ink.input, 'circle'], ['f4', 'f = 4 latents', ink.computed, 'square'], ['f8', 'f = 8 latents', ink.backward, 'triangle']];
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;

export function CompareLab() {
  const cmp = useSaved('compare.json'), ae = useSaved('autoencoders.json');
  const [steps, setSteps] = useState(2000);
  if (!cmp.data || !ae.data) return <Waiting error={cmp.error || ae.error} what="saved comparison" />;
  const { curves } = cmp.data, floor = ae.data.floor, ceil = { f4: mean(ae.data.models['4'].ceiling), f8: mean(ae.data.models['8'].ceiling) };
  const all = Object.values(curves).flat();
  const cLo = Math.min(...all.map(r => r.compute)), cHi = Math.max(...all.map(r => r.compute));
  const fLo = Math.min(...floor, ...all.flatMap(r => r.fd)), fHi = Math.max(...all.flatMap(r => r.fd));
  const lx0 = Math.floor(Math.log10(cLo)), lx1 = Math.ceil(Math.log10(cHi)), ly0 = Math.floor(Math.log10(fLo) * 2) / 2, ly1 = Math.ceil(Math.log10(fHi) * 2) / 2;
  const picked = models.map(([key]) => curves[key].find(r => r.steps === steps));
  const stepChoices = [500, 1000, 2000, 4000, 8000, 16000];
  return <FlowLab id="ld-compare" label="At equal compute, which space trains the better sampler?">
    <Canvas label={`Fréchet distance to the held-out digits against training compute, both on log scales, for the pixel model and the f = 4 and f = 8 latent models. The highlighted checkpoints are after ${steps} training steps: ${models.map(([key, name], i) => (picked[i] ? `${name} ${picked[i].fd.map(v => v.toFixed(2)).join(', ')} at ${num(picked[i].compute, 3)} trillion multiply-adds` : `${name} stopped at 4,000 steps`)).join('; ')}.`}
      height={200} max={340}>
      {E => { const left = 34, right = E - 8, top = 8, bottom = 160;
        const px = c => left + (Math.log10(c) - lx0) / (lx1 - lx0) * (right - left), py = v => top + (ly1 - Math.log10(v)) / (ly1 - ly0) * (bottom - top);
        const ticksY = []; for (let v = ly0; v <= ly1 + 1e-9; v += 0.5) ticksY.push(v);
        return <g>
          <R x={left} y={py(Math.max(...floor))} w={right - left} h={Math.max(1, py(Math.min(...floor)) - py(Math.max(...floor)))} r={0} c="none" fill={ink.exact} o={0.14} sw={0} />
          <L plain c={ink.exact} sw={1} dash="4 3" p={[[left, py(mean(floor))], [right, py(mean(floor))]]} />
          {['f4', 'f8'].map(key => <L key={key} plain c={key === 'f4' ? ink.computed : ink.backward} sw={1} dash="2 3" p={[[left, py(ceil[key])], [right, py(ceil[key])]]} />)}
          {ticksY.map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(10 ** v)], [right, py(10 ** v)]]} />
            {Number.isInteger(v) || ly1 - ly0 <= 2 ? <T x={left - 4} y={py(10 ** v) + 3.6} a="end" c={ink.muted}>{num(10 ** v, 1)}</T> : null}</g>)}
          <L plain c={ink.axis} sw={1} p={[[left, bottom], [right, bottom]]} />
          {Array.from({ length: lx1 - lx0 + 1 }, (_, i) => lx0 + i).map(v => <T key={v} x={px(10 ** v)} y={bottom + 13} c={ink.muted}>{num(10 ** v, 3)}</T>)}
          <T x={(left + right) / 2} y={bottom + 27} c={ink.muted}>compute, trillion multiply-adds</T>
          {models.map(([key, , colour, shape], i) => <g key={key}>
            <L plain c={colour} sw={1.6} p={curves[key].map(r => [px(r.compute), py(mean(r.fd))])} />
            {curves[key].map(r => <g key={r.steps}>
              <L plain c={colour} sw={1} p={[[px(r.compute), py(Math.min(...r.fd))], [px(r.compute), py(Math.max(...r.fd))]]} />
              <MarkAt x={px(r.compute)} y={py(mean(r.fd))} shape={shape} c={colour} big={r.steps === steps} />
            </g>)}
          </g>)}
        </g>; }}
    </Canvas>
    <Key items={[...models.map(([, name, c, shape]) => ({ name, c, shape })), { name: 'real training images (range shaded)', line: true, c: ink.exact, dash: '4 3' }, { name: 'decoded training images, f = 4', line: true, c: ink.computed, dash: '2 3' }, { name: 'decoded training images, f = 8', line: true, c: ink.backward, dash: '2 3' }]} />
    <FlowControls>
      <FlowChoice label="Training steps" options={stepChoices.map(k => [k, k.toLocaleString('en-US')])} value={steps} onChange={setSteps} />
    </FlowControls>
    <Canvas label={`Six samples from each model after ${steps} training steps.`} height={E => (E >= 300 ? 52 : 3 * 46)} max={340}>
      {E => { const wide = E >= 300, cell = 3.6, size = 8 * cell, per = (E - 4) / (wide ? 3 : 1);
        return <g>{models.map(([key, name, colour], i) => { const r = picked[i], ox = wide ? i * per + 2 : 2, oy = wide ? 0 : i * 46;
          return <g key={key}>
            <T x={ox} y={oy + 10} a="start" c={colour}>{name}</T>
            {r ? r.samples.slice(0, wide ? Math.floor((per - 4) / (size + 3)) : 6).map((v, j) => <Pixels key={j} x={ox + j * (size + 3)} y={oy + 14} values={v} cell={cell} c={colour} />)
              : <T x={ox} y={oy + 30} a="start" c={ink.muted}>stopped at 4,000</T>}
          </g>; })}</g>; }}
    </Canvas>
    <FlowReadout>Fréchet distance of three samplings after <strong>{steps.toLocaleString('en-US')}</strong> steps: {models.map(([key, name], i) => (picked[i]
      ? <span key={key}>{i ? '; ' : ''}{name} <strong>{picked[i].fd.map(v => v.toFixed(2)).join(', ')}</strong> for {num(picked[i].compute, 3)} trillion multiply-adds</span>
      : <span key={key}>{i ? '; ' : ''}{name} stopped at 4,000 steps</span>))}. Real training images score {floor.map(v => v.toFixed(2)).join(', ')}.</FlowReadout>
  </FlowLab>;
}

function MarkAt({ x, y, shape, c, big }) {
  const d = big ? 4.6 : 3;
  return <PlotMark x={x} y={y} d={d} c={c} shape={shape} hollow={!big} />;
}
function PlotMark({ x, y, d, c, shape, hollow }) {
  const pts = shape === 'square' ? [[-d, -d], [d, -d], [d, d], [-d, d]] : shape === 'triangle' ? [[0, -1.2 * d], [1.1 * d, 0.9 * d], [-1.1 * d, 0.9 * d]] : null;
  if (!pts) return <g><R x={x - d} y={y - d} w={2 * d} h={2 * d} r={d} c={c} fill={hollow ? ink.ground : c} sw={1.6} /></g>;
  return <L plain close c={c} fill={hollow ? ink.ground : c} sw={1.6} p={pts.map(([a, b]) => [x + a, y + b])} />;
}

/* ------------------------------------------------------------ section 7: what each position attends to */

const keepChoices = [[1000, '1000'], [500, '500'], [100, '100'], [10, '10']];

export function AttentionLab() {
  const { data, error } = useSaved('conditional.json');
  const [template, setTemplate] = useState('3');
  const [digit, setDigit] = useState('4');
  const [t, setT] = useState(500);
  if (!data) return <Waiting error={error} what="saved attention weights" />;
  const run = data.runs[`${template}:${digit}`], words = data.templates[template].replace('{}', data.names[digit]).split(' ');
  const blocks = run.attention[String(t)];
  const colW = words.map(w => Math.max(34, w.length * W + 10)), tableW = colW.reduce((a, b) => a + b, 0);
  const rowH = 16, blockH = 28 + 4 * rowH + 16;
  return <FlowLab id="ld-attention" label="Which words does each latent position read?">
    <Canvas label={`Attention weights for the prompt "${words.join(' ')}" at step ${t}, averaged over 40 samples, in the three blocks of the noise predictor. Rows are the 4 latent positions, columns the words. Below: six of the samples.`}
      height={E => 3 * blockH + 64} max={320}>
      {E => { const left = Math.max(34, (E - tableW) / 2 + 12);
        const cx = j => left + colW.slice(0, j).reduce((a, b) => a + b, 0);
        return <g>
          {blocks.map((rows, b) => { const top = b * blockH;
            return <g key={b}>
              <T x={left - 30} y={top + 10} a="start" c={ink.muted}>{`block ${b + 1}`}</T>
              {words.map((w, j) => <T key={j} x={cx(j) + colW[j] / 2} y={top + 24} c={ink.linear}>{w}</T>)}
              {rows.map((row, p) => <g key={p}>
                <T x={left - 8} y={top + 28 + p * rowH + 12} a="end" c={ink.computed}>{String(p + 1)}</T>
                {row.slice(0, words.length).map((v, j) => <g key={j}>
                  <R x={cx(j)} y={top + 28 + p * rowH} w={colW[j]} h={rowH} r={0} c="#2b2824" sw={0.8} fill={ink.param} o={0.1 + 0.75 * v} />
                  <T x={cx(j) + colW[j] / 2} y={top + 28 + p * rowH + 12} c={ink.text}>{v.toFixed(2)}</T>
                </g>)}
              </g>)}
            </g>; })}
          {run.samples.map((v, j) => <Pixels key={j} x={(E - 6 * 34) / 2 + j * 34 + 2} y={3 * blockH + 18} values={v} cell={3.8} c={ink.computed} />)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Prompt form" options={data.templates.map((p, i) => [String(i), p === '{}' ? 'name only' : p.replace('{}', '…')])} value={template} onChange={setTemplate} />
      <Pick label="Digit named" value={digit} options={data.names.map((n, i) => [String(i), n])} onChange={setDigit} />
      <FlowChoice label="Step t" options={keepChoices} value={t} onChange={setT} />
    </FlowControls>
    <FlowReadout>For “{words.join(' ')}”, the classifier reads <strong>{pct(run.agree)}</strong> of 40 samples as a {digit}. At step {t}, the digit's name gets an average weight of <strong>{num(blocks.reduce((a, rows) => a + rows.reduce((s, row) => s + row[words.length - 1], 0) / 4, 0) / 3, 2)}</strong> over the 12 rows.</FlowReadout>
  </FlowLab>;
}
