import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Clip, Key, L, Mark, Pixels, Plane, R, T, Waiting, files, fixed, ink, num, useSaved } from './GmShared.jsx';
import { effective, ellipse, frechet2d, inceptionToy, neighbourScores, normals, wilson } from '../../../data/gen-metrics-models.js';

/* Labs of the generative metrics lesson. The Inception Score, Frechet, ball and vote labs compute live;
 * the sample-count, copy and CLIP labs read results saved by sample_count.py, copies.py and clip_score.py. */

const pct = (v, d = 0) => `${(100 * v).toFixed(d)}%`;

/* ------------------------------------------------------------ section 2 */

function Bars({ x, y, w, h, values, c }) {
  const step = w / values.length;
  return <g>
    {[0, 0.5, 1].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[x, y + h * (1 - v)], [x + w, y + h * (1 - v)]]} /><T x={x - 4} y={y + h * (1 - v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
    {values.map((v, i) => <g key={i}><R x={x + i * step + step * 0.14} y={y + h * (1 - v)} w={step * 0.72} h={h * v} r={0} c="none" sw={0} fill={c} /><T x={x + (i + 0.5) * step} y={y + h + 12} c={ink.muted}>{String(i)}</T></g>)}
  </g>;
}

export function IsLab() {
  const [sure, setSure] = useState(0.9), [made, setMade] = useState(8);
  const { one, average, kl, score } = inceptionToy(sure, made);
  return <FlowLab id="gm-inception" label="What raises the Inception Score?">
    <Canvas label={`Class probabilities of one image of a 0: ${num(sure, 2)} for its own class. Average over all images of a generator that makes ${made} of the ten digits equally often. Inception Score ${num(score, 2)}.`} max={340} height={E => (E >= 300 ? 118 : 226)}>
      {E => { const wide = E >= 300, w = wide ? (E - 60) / 2 : E - 34;
        return <g>
          <T x={24 + w / 2} y={12} c={ink.fake}>one image: p(y|x)</T><Bars x={24} y={22} w={w} h={74} values={one} c={ink.fake} />
          <T x={(wide ? 54 + w : 24) + w / 2} y={wide ? 12 : 124} c={ink.score}>all images: p(y)</T><Bars x={wide ? 54 + w : 24} y={wide ? 22 : 134} w={w} h={74} values={average} c={ink.score} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Probability of the image's own digit" value={sure} min={0.1} max={1} step={0.01} onChange={setSure} format={v => num(v, 2)} />
      <FlowSlider name="Digits the generator makes" value={made} min={1} max={10} step={1} onChange={setMade} format={String} />
    </FlowControls>
    <FlowReadout>The average KL divergence is <strong>{num(kl, 3)}</strong>, so the Inception Score is e to that power: <strong>{num(score, 2)}</strong>. The lowest possible value is 1 and the highest is 10, the number of classes.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const realC = [1, 0.6, 1];
export function FrechetLab() {
  const [shift, setShift] = useState(1), [spread, setSpread] = useState(1), [rho, setRho] = useState(0);
  const C2 = [spread ** 2, rho * spread ** 2, spread ** 2], d = frechet2d([0, 0], realC, [shift, 0], C2);
  return <FlowLab id="gm-frechet" label="Which part of the Fréchet distance reacts to which change?">
    <Canvas label={`Two Gaussians drawn as ellipses that reach two standard deviations. Real: centre (0, 0), standard deviations 1, correlation 0.6. Generated: centre (${num(shift, 1)}, 0), standard deviations ${num(spread, 1)}, correlation ${num(rho, 1)}. Mean part ${num(d.mean, 2)}, covariance part ${num(d.cov, 2)}.`} max={270} height={226}>
      {E => { const size = 205, x = (E - size) / 2 + 8;
        return <Plane x={x} y={4} size={size} reach={5} step={2}>{(px, py) => <Clip x={x} y={4} w={size} h={size}>
          {[[[0, 0], realC, ink.real, 'circle'], [[shift, 0], C2, ink.fake, 'square']].map(([m, C, c, shape]) => <g key={shape}>
            <L plain close c={c} fill={c} o={0.08} sw={2} p={ellipse(m, C, 2).map(([a, b]) => [px(a), py(b)])} />
            <Mark x={px(m[0])} y={py(m[1])} c={c} shape={shape} size={3.4} />
          </g>)}
        </Clip>}</Plane>; }}
    </Canvas>
    <Key items={[{ name: 'real', c: ink.real, shape: 'circle' }, { name: 'generated', c: ink.fake, shape: 'square' }]} />
    <FlowControls>
      <FlowSlider name="Generated mean, first feature" value={shift} min={0} max={2} step={0.1} onChange={setShift} format={v => num(v, 1)} />
      <FlowSlider name="Generated standard deviation" value={spread} min={0.1} max={1.5} step={0.1} onChange={setSpread} format={v => num(v, 1)} />
      <FlowSlider name="Generated correlation" value={rho} min={-0.9} max={0.9} step={0.1} onChange={setRho} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>Mean part <strong>{num(d.mean, 2)}</strong> + covariance part <strong>{num(d.cov, 2)}</strong> = squared Fréchet distance <strong>{num(d.total, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

const lineLooks = { 'latent diffusion': [ink.fake, 'circle'], 'drops 8 and 9': [ink.noise, 'square'] };
export function CountLab() {
  const { data, error } = useSaved('sample-count.json');
  const [a, setA] = useState(2), [b, setB] = useState(7);
  if (!data) return <Waiting error={error} what="saved sample counts" />;
  const names = Object.keys(lineLooks), at = { [names[0]]: a, [names[1]]: b }, { sizes, table, lines } = data;
  const value = name => table[name][at[name]][0], [first, second] = names;
  const lower = value(first) < value(second) ? first : second, ahead = lines[first][0] < lines[second][0] ? first : second;
  const top = Math.ceil(Math.max(...names.flatMap(name => table[name].map(row => row[0]))));
  return <FlowLab id="gm-count" label="Can the number of images decide which generator looks better?">
    <Canvas label={`Mean Fréchet distance against one divided by the number of images, for the latent diffusion generator and the generator without 8 and 9. Highlighted: ${first} with ${sizes[a]} images, ${fixed(value(first), 2)}; ${second} with ${sizes[b]} images, ${fixed(value(second), 2)}. Straight lines meet the axis at ${fixed(lines[first][0], 2)} and ${fixed(lines[second][0], 2)}.`} max={340} height={200}>
      {E => { const left = 26, right = E - 10, bottom = 162, px = x => left + x / 0.021 * (right - left), py = v => bottom - v / top * 150;
        return <g>
          {Array.from({ length: top + 1 }, (_, v) => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{String(v)}</T></g>)}
          {[[0, '∞'], [1 / 200, '200'], [1 / 100, '100'], [1 / 50, '50']].map(([x, t]) => <g key={t}><L plain c={ink.axis} sw={1} p={[[px(x), bottom], [px(x), bottom + 4]]} /><T x={px(x)} y={bottom + 16} c={ink.muted}>{t}</T></g>)}
          <T x={(left + right) / 2} y={bottom + 31} c={ink.muted}>images n (axis is 1/n)</T>
          {names.map(name => { const [c, shape] = lineLooks[name], [end, slope] = lines[name], i = at[name];
            return <g key={name}>
              <L plain c={c} sw={1.4} dash="5 4" p={[[px(0), py(end)], [px(1 / 200), py(end + slope / 200)]]} />
              {table[name].map((row, j) => <Mark key={j} x={px(1 / sizes[j])} y={py(row[0])} c={c} shape={shape} size={2.6} hollow />)}
              <Mark x={px(1 / sizes[i])} y={py(table[name][i][0])} c={c} shape={shape} size={5} />
            </g>; })}
        </g>; }}
    </Canvas>
    <Key items={names.map(name => ({ name, c: lineLooks[name][0], shape: lineLooks[name][1] }))} />
    <FlowControls>
      <FlowSlider name="Images from latent diffusion" value={a} min={0} max={sizes.length - 1} step={1} onChange={setA} format={i => String(sizes[i])} />
      <FlowSlider name="Images from the generator without 8 and 9" value={b} min={0} max={sizes.length - 1} step={1} onChange={setB} format={i => String(sizes[i])} />
    </FlowControls>
    <FlowReadout>Latent diffusion scores <strong>{fixed(value(first), 2)}</strong> with {sizes[a]} images; the generator without 8 and 9 scores <strong>{fixed(value(second), 2)}</strong> with {sizes[b]}. The lower number belongs to <strong>{lower === first ? 'latent diffusion' : 'the generator without 8 and 9'}</strong>. {lower === ahead ? 'The two straight lines at 1/n = 0 give the same order.' : 'The two straight lines at 1/n = 0 give the opposite order.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

const z = normals(140, 4), group = (from, n, cx, cy, s) => Array.from({ length: n }, (_, i) => [cx + s * z[from + 2 * i], cy + s * z[from + 2 * i + 1]]);
const realCloud = [...group(0, 12, -1.3, -0.4, 0.42), ...group(24, 12, 1.3, -0.4, 0.42)], outlier = [0, 2.1];
const clouds = {
  both: [...group(48, 12, -1.3, -0.4, 0.42), ...group(72, 12, 1.3, -0.4, 0.42)],
  one: group(48, 24, -1.3, -0.4, 0.42),
  spot: group(48, 24, -1.3, -0.4, 0.05),
  wide: group(48, 24, 0, 0.2, 1.05),
};
export function BallsLab() {
  const [kind, setKind] = useState('one'), [k, setK] = useState(3), [odd, setOdd] = useState('no');
  const real = odd === 'yes' ? [...realCloud, outlier] : realCloud, fake = clouds[kind];
  const s = useMemo(() => neighbourScores(real, fake, k), [kind, k, odd]);
  return <FlowLab id="gm-balls" label="Which of the four scores notices each fault?">
    <Canvas label={`${real.length} real points in two groups${odd === 'yes' ? ' plus one real point far from both' : ''}, each with a ball to its ${k}th nearest real neighbour, and 24 generated points. Precision ${num(s.precision, 2)}, recall ${num(s.recall, 2)}, density ${num(s.density, 2)}, coverage ${num(s.coverage, 2)}.`} max={300} height={228}>
      {E => { const size = 224, x = (E - size) / 2, u = size / 7, px = v => x + (v + 3.5) * u, py = v => 2 + (3.5 - v) * u;
        return <Clip x={x} y={2} w={size} h={size}>
          <R x={x} y={2} w={size} h={size} c="#2b2824" r={0} />
          {real.map((p, i) => <L key={`b${i}`} plain close c={ink.real} sw={1} o={0.04} fill={ink.real} p={Array.from({ length: 48 }, (_, j) => [px(p[0] + s.R[i] * Math.cos(j * Math.PI / 24)), py(p[1] + s.R[i] * Math.sin(j * Math.PI / 24))])} />)}
          {real.map((p, i) => <Mark key={`r${i}`} x={px(p[0])} y={py(p[1])} c={ink.real} size={2.8} hollow={!s.covered[i]} />)}
          {fake.map((p, i) => <Mark key={`f${i}`} x={px(p[0])} y={py(p[1])} c={ink.fake} shape="square" size={2.5} hollow={!s.inReal[i]} />)}
        </Clip>; }}
    </Canvas>
    <Key items={[{ name: 'real', c: ink.real, shape: 'circle' }, { name: 'generated', c: ink.fake, shape: 'square' }]} />
    <FlowControls>
      <FlowChoice label="Generator" options={[['both', 'both'], ['one', 'one'], ['spot', 'spot'], ['wide', 'wide']]} value={kind} onChange={setKind} />
      <FlowSlider name="Neighbours k" value={k} min={1} max={8} step={1} onChange={setK} format={String} />
      <FlowChoice label="Real outlier" options={[['no', 'no'], ['yes', 'yes']]} value={odd} onChange={setOdd} />
    </FlowControls>
    <FlowReadout>Precision <strong>{num(s.precision, 2)}</strong>, recall <strong>{num(s.recall, 2)}</strong>, density <strong>{num(s.density, 2)}</strong>, coverage <strong>{num(s.coverage, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

export function CopyLab() {
  const { data, error } = useSaved('copies.json');
  const [name, setName] = useState('latent diffusion');
  if (!data) return <Waiting error={error} what="saved nearest neighbours" />;
  const s = data.sets[name], bars = s.hist, most = Math.max(...bars);
  return <FlowLab id="gm-copies" label="Which generators sit closer to the training set than new real images do?">
    <Canvas label={`Distances from 540 images (${name}) to their nearest training image, as a histogram, with the line at ${num(data.line, 3)} that 5% of held-out digits fall below: ${pct(s.below, 1)} of these images fall below it. Six pairs of an image and its nearest training image, from closest to farthest, at distances ${s.pairs.map(p => num(p.d, 3)).join(', ')}.`} max={340} height={E => (E >= 300 ? 206 : 206)}>
      {E => { const left = 8, right = E - 8, px = d => left + d / 0.48 * (right - left), h = 84, base = 92, step = (E - 40) / 6, cell = Math.min(3.8, (step - 5) / 8);
        return <g>
          {bars.map((n, i) => <R key={i} x={px(i * 0.02) + 0.6} y={base - n / most * h} w={px(0.02) - px(0) - 1.2} h={n / most * h} r={0} c="none" sw={0} fill={name === 'held-out digits' ? ink.real : ink.fake} />)}
          <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
          <L plain c={ink.exact} sw={1.6} dash="5 4" p={[[px(data.line), 4], [px(data.line), base]]} />
          {[0, 0.1, 0.2, 0.3, 0.4].map(d => <T key={d} x={px(d)} y={base + 13} a={d ? 'middle' : 'start'} c={ink.muted}>{num(d, 1)}</T>)}
          <T x={E / 2} y={base + 27} c={ink.muted}>distance to nearest training image</T>
          <T x={2} y={148} a="start" c={name === 'held-out digits' ? ink.real : ink.fake}>set</T><T x={2} y={184} a="start" c={ink.neutral}>train</T>
          {s.pairs.map((p, i) => <g key={i}><Pixels x={38 + i * step} y={130} values={p.image} cell={cell} c={name === 'held-out digits' ? ink.real : ink.fake} /><Pixels x={38 + i * step} y={166} values={p.near} cell={cell} c={ink.neutral} /></g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Images" options={[['held-out digits', 'held-out digits'], ['latent diffusion', 'latent diffusion'], ['VAE', 'VAE'], ['copier', 'copier'], ['copier, moved 1 px', 'copier, moved one pixel'], ['10% copies in LDM', 'latent diffusion with 10% copies']]} value={name} onChange={setName} />
    </FlowControls>
    <FlowReadout><strong>{pct(s.below, 1)}</strong> of these images fall below the dashed line. Of new real digits, 5% do. The median distance is <strong>{num(s.median, 3)}</strong>. The six pairs run from the closest to the farthest.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

export function ClipLab() {
  const { data, error } = useSaved('clip-scores.json');
  const [i, setI] = useState(0);
  if (!data) return <Waiting error={error} what="saved CLIP scores" />;
  const g = data.groups[i], best = Math.max(...g.scores);
  return <FlowLab id="gm-clip" label="Does the highest CLIP score go to the true caption?">
    <div className="gm-clip"><img src={files + g.file} width="224" height="224" alt={g.alt} loading="lazy" />
      <ul>{g.captions.map((caption, j) => <li key={caption}><span className="gm-clip-text">{caption} {g.true.includes(j) ? <em>(true)</em> : <em>(false)</em>}</span>
        <span className="gm-clip-bar"><i style={{ width: `${Math.max(0, g.scores[j]) / 35 * 78}%` }} /><b>{fixed(g.scores[j], 1)}</b></span></li>)}</ul></div>
    <FlowControls><FlowChoice label="Image" options={data.groups.map((group, j) => [j, group.name])} value={i} onChange={setI} /></FlowControls>
    <FlowReadout>The highest score, <strong>{fixed(best, 1)}</strong>, goes to “{g.captions[g.scores.indexOf(best)]}”, which is <strong>{g.true.includes(g.scores.indexOf(best)) ? 'true' : 'false'}</strong> of this image. Bars run from 0 to 35, on the scale of 100 times the cosine.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9 */

export function VotesLab() {
  const [p, setP] = useState(0.58), [raters, setRaters] = useState(20), [rho, setRho] = useState(0.1);
  const m = 10, n = raters * m, n0 = effective(n, m, rho), naive = wilson(p, n), honest = wilson(p, n0);
  return <FlowLab id="gm-votes" label="When does a share of votes show a preference?">
    <Canvas label={`Share of votes for generator A: ${pct(p)} of ${n}. The 95% interval that treats all votes as independent runs from ${pct(naive[0])} to ${pct(naive[1])}; the interval that allows for repeated raters runs from ${pct(honest[0])} to ${pct(honest[1])}.`} max={320} height={112}>
      {E => { const px = v => 14 + v * (E - 28);
        return <g>
          {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}><L plain c={v === 0.5 ? ink.exact : '#2b2824'} sw={v === 0.5 ? 1.6 : 1} dash={v === 0.5 ? '5 4' : undefined} p={[[px(v), 24], [px(v), 44]]} /><L plain c={v === 0.5 ? ink.exact : '#2b2824'} sw={v === 0.5 ? 1.6 : 1} dash={v === 0.5 ? '5 4' : undefined} p={[[px(v), 62], [px(v), 82]]} /><T x={px(v)} y={98} c={ink.muted}>{pct(v)}</T></g>)}
          {[[naive, ink.muted, 34, 'votes as independent'], [honest, ink.score, 72, 'repeated raters counted']].map(([[lo, hi], c, y, name]) => <g key={name}>
            <T x={px(0) + 2} y={y - 15} a="start" c={c}>{name}</T><L plain c={c} sw={3} p={[[px(lo), y], [px(hi), y]]} /><Mark x={px(p)} y={y} c={c} size={4} /></g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Votes for A" value={p} min={0.4} max={0.8} step={0.01} onChange={setP} format={v => pct(v)} />
      <FlowSlider name="Raters, ten votes each" value={raters} min={5} max={60} step={5} onChange={setRaters} format={String} />
      <FlowSlider name="Correlation of one rater's votes" value={rho} min={0} max={0.5} step={0.05} onChange={setRho} format={v => num(v, 2)} />
    </FlowControls>
    <FlowReadout>{n} votes carry the information of <strong>{Math.round(n0)}</strong> independent ones. The 95% interval runs from <strong>{pct(honest[0], 1)}</strong> to <strong>{pct(honest[1], 1)}</strong>, so this study {honest[0] > 0.5 ? <strong>shows a preference for A</strong> : honest[1] < 0.5 ? <strong>shows a preference for B</strong> : <strong>does not settle which generator people prefer</strong>}.</FlowReadout>
  </FlowLab>;
}
