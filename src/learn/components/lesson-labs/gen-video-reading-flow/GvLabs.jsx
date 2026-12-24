import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, Marked, R, T, Waiting, ink, num, useSaved } from './GvShared.jsx';
import { Strip } from './GvFigures.jsx';
import { blockCost, convReach, frames, latentFrames, mean, shiftedNoise, tokenReach, tokensPerFrame } from '../../../data/gen-video-models.js';

/* Labs of the video generation lesson. Each keeps its own state. The first four compute in the browser;
 * the last two read results saved by compare.py and rollout.py. */

const count = v => Math.round(v).toLocaleString('en-US');
const range = set => { const v = [...set].map(i => i + 1).sort((a, b) => a - b); return v.length === 1 ? `frame ${v[0]} only` : `frames ${v[0]} to ${v.at(-1)}`; };

/* ------------------------------------------------------------ section 2: which frames reach a latent */

export function CausalLab() {
  const [k, setK] = useState(0);
  const [padding, setPadding] = useState('causal');
  const causal = padding === 'causal', layers = convReach(k, causal, 17);
  const sizes = [17, 17, 9, 5], strides = [1, 2, 2], names = ['17 frames', 'layer 1', 'layer 2', '5 latent frames'];
  const own = k === 0 ? [1, 1] : [4 * k - 2, 4 * k + 1];
  return <FlowLab id="gv-causal" label="Which frames can a latent frame know about?">
    <Canvas label={`Three layers of convolution along time with ${padding} padding, from 17 frames to 5 latent frames. Latent frame ${k + 1} reads ${range(layers[0])}.`} height={196} max={360}>
      {E => { const y = [22, 76, 126, 176], px = (l, i) => { const at = l < 2 ? i : l === 2 ? 2 * i : 4 * i; return 9 + at * (E - 18) / 16; };
        const edges = [];
        for (let l = 2; l >= 0; l -= 1) for (const p of layers[l + 1]) for (let w = 0; w < 3; w += 1) {
          const from = p * strides[l] + w - (causal ? 2 : 1);
          if (from >= 0 && from < sizes[l]) edges.push([l, from, p]);
        }
        return <g>
          {edges.map(([l, a, b]) => <L key={`${l}:${a}:${b}`} plain sw={1.3} c={ink.param} p={[[px(l, a), y[l] + 5], [px(l + 1, b), y[l + 1] - 5]]} />)}
          {sizes.map((n, l) => <g key={l}>{Array.from({ length: n }, (_, i) => { const on = layers[l].has(i), c = l === 0 ? ink.input : ink.computed;
            return l === 0 ? <R key={i} x={px(l, i) - 4.6} y={y[l] - 5} w={9.2} h={10} r={0} c={on ? c : '#4a4640'} fill={on ? c : ink.fill} /> : <C key={i} x={px(l, i)} y={y[l]} r={4.8} c={on ? c : '#4a4640'} fill={on ? c : ink.fill} />; })}</g>)}
          <T x={4} y={12} a="start" c={ink.input}>{names[0]}</T><T x={E - 4} y={192} a="end" c={ink.computed}>{names[3]}</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Latent frame" options={[0, 1, 2, 3, 4].map(i => [i, String(i + 1)])} value={k} onChange={setK} />
      <FlowChoice label="Padding" options={[['causal', 'causal'], ['ordinary', 'ordinary']]} value={padding} onChange={setPadding} />
    </FlowControls>
    <FlowReadout>With {padding} padding, latent frame <strong>{k + 1}</strong> reads <strong>{range(layers[0])}</strong>. {causal
      ? (k === 0 ? 'A single picture therefore gives exactly this latent frame.' : `Nothing after frame ${own[1]} reaches it, so it can be computed as soon as frame ${own[1]} has arrived.`)
      : (k === 4 ? 'It is the last one, so no later frame exists.' : `It cannot be computed before frame ${Math.max(...layers[0]) + 1} has arrived${k === 0 ? ', and a single picture gives something else' : ''}.`)}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3: who reads whom */

const rules = [['full', 'full'], ['turns', 'taking turns'], ['causal', 'causal'], ['window', 'window']];

export function AttentionLab() {
  const [kind, setKind] = useState('turns');
  const [blocks, setBlocks] = useState(1);
  const [at, setAt] = useState(21);
  const on = tokenReach(kind, at, blocks), f = Math.floor(at / 16), r = Math.floor(at / 4) % 4, q = at % 4, total = on.filter(Boolean).length;
  const per = [0, 1, 2, 3].map(a => on.slice(a * 16, a * 16 + 16).filter(Boolean).length);
  return <FlowLab id="gv-attention" label="Which tokens can one token read?">
    <Canvas label={`Four latent frames of 4 by 4 tokens. The outlined token is in frame ${f + 1}, row ${r + 1}, column ${q + 1}. After ${blocks} block${blocks > 1 ? 's' : ''} with the rule ${kind}, it depends on ${per.join(', ')} tokens of frames 1 to 4.`} height={74} max={330}>
      {E => { const gap = 8, cell = (E - 8 - 3 * gap) / 16;
        const h = Math.min(cell, 12.6), x0 = (E - 16 * h - 3 * gap) / 2;
        const place = j => [x0 + Math.floor(j / 16) * (4 * h + gap) + (j % 4) * h, 18 + (Math.floor(j / 4) % 4) * h];
        return <g>
          {[0, 1, 2, 3].map(a => <T key={a} x={x0 + a * (4 * h + gap) + 2 * h} y={12} c={ink.input}>{`frame ${a + 1}`}</T>)}
          {on.map((v, j) => { const [x, y] = place(j); return <R key={j} x={x} y={y} w={h} h={h} r={0} sw={0.9} c="#6e675c" fill={v ? ink.computed : ink.fill} />; })}
          {(() => { const [x, y] = place(at); return <R x={x} y={y} w={h} h={h} r={0} sw={3} c={ink.probe} />; })()}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Rule" options={rules} value={kind} onChange={setKind} />
      <FlowChoice label="Blocks" options={[[1, '1'], [2, '2'], [3, '3']]} value={blocks} onChange={setBlocks} />
      <FlowSlider name="Outlined token" value={at} min={0} max={63} step={1} onChange={setAt} format={() => `frame ${f + 1}, row ${r + 1}, column ${q + 1}`} />
    </FlowControls>
    <FlowReadout>After <strong>{blocks}</strong> block{blocks > 1 ? 's' : ''} the outlined token depends on <strong>{total}</strong> of 64 tokens: {per.map((v, a) => `${v} in frame ${a + 1}`).join(', ')}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3: tokens and cost */

const sizes = { small: [480, 832], hd: [704, 1280], full: [1088, 1920] };
const packs = { none: [1, 1, 'none'], wan: [8, 4, '4 × 8 × 8'], deep: [16, 4, '4 × 16 × 16'], ltx: [16, 8, '8 × 16 × 16'] };
const image = (() => { const c = blockCost('full', 1, 4096); return c.own + c.pairs; })();

function Pick({ name, options, value, onChange }) {
  return <label className="gv-pick"><span>{name}</span><select value={value} onChange={e => onChange(e.target.value)}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>;
}

export function BudgetLab() {
  const [n, setN] = useState(81), [size, setSize] = useState('small'), [pack, setPack] = useState('wan'), [kind, setKind] = useState('full');
  const [h, w] = sizes[size], [space, time] = packs[pack];
  const f = latentFrames(n, time), p = tokensPerFrame(h, w, space), cost = blockCost(kind, f, p);
  const ratio = k => { const c = blockCost(k, f, p); return (c.own + c.pairs) / image; };
  const times = v => (v < 10 ? num(v, 2) : v < 1e6 ? count(v) : `${num(v / 1e6, v < 1e7 ? 1 : 0)} million`);
  const reads = i => (kind === 'causal' ? [0, i] : kind === 'window' ? [Math.max(0, i - 1), Math.min(f - 1, i + 1)] : kind === 'turns' ? [i, i] : [0, f - 1]);
  const what = { full: 'Every frame reads every frame.', causal: 'A frame reads itself and all earlier frames.', window: 'A frame reads itself and the frames next to it; more distant frames need more blocks.', turns: 'One block reads the token’s own frame, the next block only its own place in the other frames.' }[kind];
  return <FlowLab id="gv-budget" label="What does a clip cost, and which frames can influence which?">
    <Canvas label={`${f} latent frames of ${count(p)} tokens. Map of which latent frame reads which: ${what} Cost of one block relative to one 1024 by 1024 image: ${rules.map(([k, name]) => `${name} ${times(ratio(k))}`).join(', ')}.`} height={E => (E >= 330 ? 138 : 258)} max={400}>
      {E => { const wide = E >= 330, m = 108, x0 = wide ? 22 : (E - m) / 2 + 6, y0 = 20, c = m / f;
        const left = wide ? 160 : 8, right = E - 10, top = wide ? 14 : 152, lo = -1.3, hi = 4, px = v => left + (Math.log10(v) - lo) / (hi - lo) * (right - left);
        return <g>
          <T x={x0 + m / 2} y={12} c={ink.input}>{`reads frame 1 … ${f}`}</T>
          <R x={x0} y={y0} w={m} h={m} r={0} c={ink.axis} fill={ink.fill} sw={1} />
          {kind === 'turns' && <R x={x0} y={y0} w={m} h={m} r={0} sw={0} c="none" fill={ink.computed} o={0.22} />}
          {Array.from({ length: f }, (_, i) => { const [a, b] = reads(i); return <g key={i}>
            <R x={x0 + a * c} y={y0 + i * c} w={(b - a + 1) * c} h={Math.min(c + 0.3, m - i * c)} r={0} sw={0} c="none" fill={ink.computed} /></g>; })}
          <T x={x0 - 4} y={y0 + 9} a="end" c={ink.input}>1</T><T x={x0 - 4} y={y0 + m} a="end" c={ink.input}>{f === 1 ? '' : String(f)}</T>
          {rules.map(([k, name], i) => { const v = ratio(k), y = top + 14 + i * 22, on = k === kind;
            return <g key={k}><L plain c="#3a3631" sw={1} p={[[left, y], [right, y]]} />
              <T x={left} y={y - 5} a="start" c={on ? ink.text : ink.muted} b={on}>{`${name}: × ${times(v)}`}</T>
              {v > 10 ** hi ? <L c={on ? ink.param : ink.muted} sw={on ? 5 : 3} head={on ? 9 : 7} p={[[px(1), y], [right + 4, y]]} />
                : <L plain c={on ? ink.param : ink.muted} sw={on ? 5 : 3} p={[[px(1) + (v < 1 ? 1 : -1), y], [px(v), y]]} />}</g>; })}
          {[0, 1, 2, 3].map(e => <g key={e}><L plain c={ink.axis} sw={1} p={[[px(10 ** e), top + 86], [px(10 ** e), top + 90]]} /><T x={px(10 ** e)} y={top + 101} c={ink.muted}>{count(10 ** e)}</T></g>)}
          <L plain c={ink.axis} sw={1} p={[[left, top + 86], [right, top + 86]]} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Attention" options={rules} value={kind} onChange={setKind} />
      <FlowSlider name="Frames" value={n} min={1} max={241} step={16} onChange={setN} format={v => String(v)} />
      <Pick name="Frame size" options={[['small', '480 × 832'], ['hd', '704 × 1280'], ['full', '1088 × 1920']]} value={size} onChange={setSize} />
      <Pick name="Compression" options={Object.entries(packs).map(([key, [, , name]]) => [key, name])} value={pack} onChange={setPack} />
    </FlowControls>
    <FlowReadout><strong>{f}</strong> latent frame{f === 1 ? '' : 's'} of {count(p)} tokens make <strong>{count(f * p)}</strong> tokens. One block costs <strong>{times(ratio(kind))}</strong> times what it costs for a 1024 × 1024 picture, and <strong>{num(100 * cost.pairs / (cost.own + cost.pairs), 1)}%</strong> of that is spent on pairs of tokens. {what}</FlowReadout>
    <p className="gv-caption-note">Bars start at 1, the cost of the picture. Each tick is ten times the one before. An arrow means: beyond the scale.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: the shifted schedule */

export function ShiftLab() {
  const [s, setS] = useState(1);
  const even = Array.from({ length: 10 }, (_, i) => 1 - i / 10), high = even.filter(v => shiftedNoise(v, s) > 0.5).length;
  return <FlowLab id="gv-shift" label="Where do ten steps go when the schedule is shifted?">
    <Canvas label={`Ten noise levels, evenly spaced from 1 down to 0.1, and the levels they become with shift ${s}: ${even.map(v => num(shiftedNoise(v, s), 2)).join(', ')}.`} height={104} max={360}>
      {E => { const px = v => 14 + (1 - v) * (E - 28);
        return <g>
          <T x={4} y={11} a="start">evenly spaced</T><T x={4} y={93} a="start" c={ink.noise}>{`shift ${num(s, 1)}`}</T>
          <L plain c={ink.axis} sw={1} p={[[px(1), 26], [px(0), 26]]} /><L plain c={ink.axis} sw={1} p={[[px(1), 70], [px(0), 70]]} />
          {even.map(v => <g key={v}><L plain c="#5a5348" sw={1} p={[[px(v), 30], [px(shiftedNoise(v, s)), 66]]} />
            <Mark x={px(v)} y={26} size={3} shape="circle" c={ink.neutral} /><Mark x={px(shiftedNoise(v, s))} y={70} size={3.4} shape="circle" c={ink.noise} /></g>)}
          <T x={E - 4} y={11} a="end" c={ink.muted}>noise share 1 to 0</T>
        </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Shift s" value={s} min={1} max={12} step={0.5} onChange={setS} format={v => num(v, 1)} /></FlowControls>
    <FlowReadout>With shift <strong>{num(s, 1)}</strong>, a noise share of 0.5 becomes <strong>{num(shiftedNoise(0.5, s), 2)}</strong>, and <strong>{high}</strong> of the ten steps start with more noise than signal.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: the same budget */

const sources = [
  ['real held-out clips', 'real clips', ink.exact, 'diamond'],
  ['real first frame, frozen', 'real, frozen', ink.muted, 'square'],
  ['frame', 'one frame at a time', ink.backward, 'triangle'],
  ['frame, one noise', 'the same, one noise', ink.noise, 'triangle'],
  ['factorised', 'taking turns', ink.computed, 'circle'],
  ['inflated', 'image model first', ink.param, 'square'],
  ['full', 'full attention', ink.linear, 'diamond'],
];

export function CompareLab() {
  const { data, error } = useSaved('compare.json');
  const [pick, setPick] = useState('frame');
  if (!data) return <Waiting error={error} what="saved comparison" />;
  const top = 0.25;
  const far = Math.ceil(2 * Math.max(...sources.flatMap(([k]) => data.rows[k].map(r => r.distance))) + 0.3) / 2;
  const [, title, colour] = sources.find(([k]) => k === pick), rows = data.rows[pick], avg = key => mean(rows.map(r => r[key]));
  return <FlowLab id="gv-compare" label="Do the clips hold still where they should and move where they should?">
    <Canvas label={`Flicker against pixels moved per frame. ${sources.map(([k, name]) => `${name}: flicker ${num(mean(data.rows[k].map(r => r.flicker)), 3)}, ${num(mean(data.rows[k].map(r => r.distance)), 2)} pixels per frame`).join('; ')}. Below, three clips of eight frames: ${title}.`} height={E => 196 + 3 * (8 * Math.min(2.75, (E - 24.8) / 96) + 3)} max={340}>
      {E => { const left = 34, right = E - 12, y0 = 142, px = v => left + 9 + v / far * (right - left - 9), py = v => y0 - 9 - v / top * 107, cell = Math.min(2.75, (E - 24.8) / 96);
        return <g>
          {[0, 0.05, 0.1, 0.15, 0.2, 0.25].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
          {Array.from({ length: Math.floor(far) + 1 }, (_, v) => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), y0], [px(v), y0 + 3]]} /><T x={px(v)} y={y0 + 14} c={ink.muted}>{String(v)}</T></g>)}
          <T x={4} y={12} a="start" c={ink.muted}>flicker</T>
          <T x={(left + right) / 2} y={y0 + 28} c={ink.muted}>pixels moved per frame</T>
          {[...sources].sort((a, b) => (a[0] === pick) - (b[0] === pick)).map(([k, , c, shape]) => data.rows[k].map((r, i) => <Mark key={`${k}${i}`} x={px(r.distance)} y={py(r.flicker)} shape={shape} c={c} size={k === pick ? 5 : 3.6} hollow={k !== pick} />))}
          <T x={4} y={188} a="start" c={colour}>{title}</T>
          {data.shown[pick].map((clip, i) => <Strip key={i} x={4} y={193 + i * (8 * cell + 3)} clip={frames(clip)} cell={cell} gap={2.4} c={colour} />)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Clips from" options={sources.map(([k, name, c, shape]) => [k, <Marked key={k} shape={shape} c={c} hollow={k !== pick}>{name}</Marked>])} value={pick} onChange={setPick} />
    </FlowControls>
    <FlowReadout><strong>{title}</strong>: flicker <strong>{num(avg('flicker'), 3)}</strong> (lower is steadier), <strong>{num(avg('distance'), 2)}</strong> pixels moved per frame, and <strong>{num(100 * avg('one_pixel'), 1)}%</strong> of the moves are by exactly one pixel. The digit asked for is seen in {num(100 * avg('digit'), 1)}% of the frames.{rows.length > 1 ? ' Means of three training seeds; the plot has a mark for each.' : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: longer than the training clip */

const ways = [
  ['trained on a clean past', 'trained on a clean past', ink.backward, 'triangle'],
  ['free levels, past clean', 'free levels, past clean', ink.linear, 'circle'],
  ['free levels, past at t = 0.9', 'free levels, past at 0.9', ink.computed, 'square'],
  ['free levels, past at t = 0.7', 'free levels, past at 0.7', ink.param, 'diamond'],
];

export function RolloutLab() {
  const { data, error } = useSaved('rollout.json');
  const [measure, setMeasure] = useState('look');
  const [pick, setPick] = useState(ways[0][0]);
  if (!data) return <Waiting error={error} what="saved clips" />;
  const curve = runs => Array.from({ length: 10 }, (_, g) => mean(runs.map(r => mean(r[measure].slice(4 + 20 * g, 24 + 20 * g)))));
  const curves = ways.map(([k]) => curve(data.methods[k])), hold = curve([data.hold]);
  const max = Math.max(...ways.flatMap(([k]) => data.methods[k].map(r => Math.max(...curve([r])))), measure === 'place' ? Math.max(...hold) : 0) * 1.06;
  const [, title, colour] = ways.find(([k]) => k === pick), now = curves[ways.findIndex(([k]) => k === pick)], digits = measure === 'look' ? 3 : 2;
  const tick = [0.02, 0.05, 0.1, 0.2, 0.5, 1].find(v => max / v <= 5);
  return <FlowLab id="gv-rollout" label="How does a clip change as it is made longer and longer?">
    <Canvas label={`${{ place: 'Pixels from the true place', look: 'Difference of the drawing', lost: 'Share of clips whose drawing is lost' }[measure]} in ten groups of 20 drawn frames, frames 5 to 204. ${ways.map(([, name], i) => `${name}: ${curves[i].map(v => num(v, digits)).join(', ')}`).join('. ')}. Below, every 25th frame of three clips; frame 1 is real.`} height={E => 198 + 3 * (8 * Math.min(2.9, (E - 20.8) / 108) + 3)} max={360}>
      {E => { const left = 34, right = E - 10, y0 = 142, px = g => left + (g + 0.5) / 10 * (right - left), py = v => y0 - v / max * 116, cell = Math.min(2.9, (E - 8 - 8 * 1.6) / 108);
        const line = (rows, c, sw, dash) => <L plain c={c} sw={sw} dash={dash} p={rows.map((v, g) => [px(g), py(v)])} />;
        return <g>
          {Array.from({ length: Math.floor(max / tick) + 1 }, (_, i) => i * tick).map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
          {[0, 3, 6, 9].map(g => <T key={g} x={g === 9 ? right : g ? px(g) : left} y={y0 + 14} a={g === 9 ? 'end' : g ? 'middle' : 'start'} c={ink.muted}>{`${20 * g + 5}–${20 * g + 24}`}</T>)}
          <T x={4} y={12} a="start" c={ink.muted}>{{ place: 'pixels off', look: 'difference', lost: 'share lost' }[measure]}</T>
          <T x={(left + right) / 2} y={y0 + 28} c={ink.muted}>frame of the clip</T>
          {measure === 'place' && line(hold, ink.exact, 1.4, '5 4')}
          {ways.map(([k, , c, shape], i) => ({ k, c, shape, i })).sort((a, b) => (a.k === pick) - (b.k === pick)).map(({ k, c, shape, i }) => <g key={k}>
            {k === pick && data.methods[k].map((r, j) => <g key={j}>{line(curve([r]), c, 1, '2 3')}</g>)}
            {line(curves[i], c, k === pick ? 2.6 : 1.3)}
            {curves[i].map((v, g) => <Mark key={g} x={px(g)} y={py(v)} shape={shape} c={c} size={k === pick ? 4 : 2.8} hollow={k !== pick} />)}
          </g>)}
          <T x={4} y={188} a="start" c={colour}>frames 1, 26, 51 … 201</T>
          {data.shown[pick].map((clip, i) => <Strip key={i} x={4} y={193 + i * (8 * cell + 3)} clip={frames(clip)} cell={cell} gap={1.6} c={colour} />)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Measure" options={[['look', 'the drawing'], ['lost', 'drawings lost'], ['place', 'the place']]} value={measure} onChange={setMeasure} />
      <FlowChoice label="Method" options={ways.map(([k, name, c, shape]) => [k, <Marked key={k} shape={shape} c={c} hollow={k !== pick}>{name}</Marked>])} value={pick} onChange={setPick} />
    </FlowControls>
    <FlowReadout><strong>{title}</strong>: {{ place: 'the digit is off its true place by', look: 'the drawing differs from the true one by', lost: 'the share of clips whose drawing is lost is' }[measure]} <strong>{num(now[0], digits)}</strong>{measure === 'place' ? ' pixels' : ''} in frames 5 to 24 and <strong>{num(now[9], digits)}</strong> in frames 185 to 204, means of three training seeds. The thin dotted lines are the seeds of the chosen method.{measure === 'place' ? ' The dashed line holds the last real frame still.' : ''}</FlowReadout>
  </FlowLab>;
}

export { Key };
