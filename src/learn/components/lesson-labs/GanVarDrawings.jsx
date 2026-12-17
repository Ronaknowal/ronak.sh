import { GANVAR_DATA } from '../../data/ganvar-data.js';
import { compare, normalCdf, normalPdf, visitCdf, visitPdf } from '../../data/ganvar-model.js';
import { Arrow, areaPath, CRITIC, curvePath, DISC, Drawing, Figure, GRID, HELD, HoursAxis, INK, MODEL, MUTED, num, Pixels, RULE, SAMPLE, scale, STYLE, TRUTH } from './GanVarShared.jsx';

const DATA = GANVAR_DATA;
export const frame = small => ({ left: small ? 48 : 64, right: small ? 345 : 700 });

/* 1. Moving mass: the transport picture and the area between the CDFs. */
export function GvTransport() {
  const mu = 1.3, sd = 0.1;
  const w1 = compare(mu, sd).w1;
  return <Figure id="transport" caption={`Upper panel: the visit density (dashed) and a generator whose samples all sit near 1.3 hours, in the gap between the two kinds of visit (blue). To turn the blue pile into the dashed shape, about 60% of it has to move left to the quick visits and 40% right to the tours. Lower panel: the two cumulative distribution functions, the share of mass below each duration. The orange area between them is the total distance the mass travels, the earth mover's distance W1 = ${num(w1, 3)} hours.`}>
    <Drawing mechanism="transport" label="A generator pile at 1.3 hours split and moved to the two groups of visits; the area between the two cumulative distribution functions" width={720} height={470} narrow={{ width: 360, height: 500 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 3, left, right);
        const top = 50, base = 200;
        const Y = scale(0, 4.2, base, top);
        const t2 = small ? 300 : 290, b2 = small ? 430 : 410;
        const Y2 = scale(0, 1, b2, t2);
        const fill = [];
        for (let i = 0; i <= 300; i += 1) fill.push(i / 100);
        const between = `M${fill.map(x => `${X(x).toFixed(1)} ${Y2(visitCdf(x)).toFixed(1)}`).join('L')}L${[...fill].reverse().map(x => `${X(x).toFixed(1)} ${Y2(normalCdf(x, mu, sd)).toFixed(1)}`).join('L')}Z`;
        return <g>
          <text x={left - 8} y={22} fill={MUTED}>{small ? 'per hour' : 'density (per hour)'}</text>
          {[0, 2, 4].map(v => <g key={v}><line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} /><text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text></g>)}
          <path d={areaPath(x => normalPdf(x, mu, sd), 0, 3, X, Y, base, 300)} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="2" />
          <path d={curvePath(visitPdf, 0, 3, X, Y, 300)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
          <Arrow x1={X(1.24)} y1={Y(3.3)} x2={X(0.8)} y2={Y(2.15)} tone={SAMPLE} width={2} />
          <Arrow x1={X(1.36)} y1={Y(3.3)} x2={X(1.95)} y2={Y(1.0)} tone={SAMPLE} width={2} />
          <text x={X(small ? 0.02 : 0.25)} y={Y(3.65)} fill={SAMPLE}>{small ? '60% left' : '60% moves left'}</text>
          <text x={X(small ? 1.62 : 1.72)} y={Y(2.4)} fill={SAMPLE}>{small ? '40% right' : '40% moves right'}</text>
          <HoursAxis X={X} y={base} ticks={[0, 1, 2, 3]} label={null} />
          <text x={left - 8} y={t2 - 16} fill={MUTED}>{small ? 'share below x' : 'share of mass below x'}</text>
          {[0, 1].map(v => <g key={v}><line x1={left} x2={right} y1={Y2(v)} y2={Y2(v)} stroke={GRID} /><text x={left - 8} y={Y2(v) + 5} textAnchor="end" fill={MUTED}>{v}</text></g>)}
          <path d={between} fill={`${CRITIC}55`} stroke="none" />
          <path d={curvePath(visitCdf, 0, 3, X, Y2, 300)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
          <path d={curvePath(x => normalCdf(x, mu, sd), 0, 3, X, Y2, 300)} fill="none" stroke={MODEL} strokeWidth="2" />
          <text x={X(small ? 1.45 : 1.5)} y={Y2(0.35)} fill={CRITIC}>{`area = ${num(w1, 3)} h`}</text>
          <HoursAxis X={X} y={b2} ticks={[0, 1, 2, 3]} label={small ? 'duration (h)' : 'visit duration x (hours)'} />
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 2. The trained gradient-penalty critic against the exact best critic f*. */
export function GvTrainedCritic() {
  const one = DATA.critics.oneD;
  const exact = compare(1.3, 0.1);
  const trained = one.critic;
  const at13 = trained[one.x.findIndex(x => Math.abs(x - 1.3) < 1e-6)];
  return <Figure id="trained-critic" caption={`Dashed orange: the exact best critic f* for the generator stuck at 1.3 hours (slope −1 left of 1.327 hours, +1 right of it). Solid orange: a critic network trained on the 128 training visits and samples from that generator, with the gradient penalty of section 3; both are drawn with their value at 1.3 hours set to 0, because adding a constant changes nothing. The network found the same valley: its estimate of W1 is 0.522 hours against the exact 0.534.`}>
    <Drawing mechanism="trained-critic" label="A trained critic network and the exact best critic, both lowest at the generator's position" width={720} height={300} narrow={{ width: 360, height: 320 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 3, left, right);
        const top = 40, base = 230;
        const Y = scale(-0.1, 1.9, base, top);
        return <g>
          <text x={left - 8} y={22} fill={MUTED}>{small ? 'critic score' : 'critic score f(x)'}</text>
          {[0, 0.5, 1, 1.5].map(v => <g key={v}><line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} /><text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{num(v)}</text></g>)}
          <path d={curvePath(exact.critic, 0, 3, X, Y, 300)} fill="none" stroke={CRITIC} strokeWidth="2" strokeDasharray="7 5" />
          <polyline points={one.x.map((x, i) => `${X(x).toFixed(1)},${Y(trained[i] - at13).toFixed(1)}`).join(' ')} fill="none" stroke={CRITIC} strokeWidth="3" />
          <circle cx={X(1.3)} cy={Y(0)} r="5" fill={SAMPLE} />
          <HoursAxis X={X} y={base} ticks={[0, 1, 2, 3]} label={small ? 'duration (h)' : 'visit duration x (hours)'} />
        </g>;
      }}
    </Drawing>
    <p className="gv-key">
      <span style={{ color: CRITIC }}><i className="gv-key-dash" />exact best critic f*</span>
      <span><i className="gv-key-bar" style={{ background: CRITIC }} />trained critic network</span>
      <span><i style={{ background: SAMPLE }} />generator’s position, 1.3 h</span>
    </p>
  </Figure>;
}

/* 3. The data for the image sections: twenty real training digits. */
export function GvDigits() {
  const shown = DATA.digits.examples;
  return <Figure id="digits" caption="Twenty of the 1,500 training digits, as stored: 8 by 8 pixels, each a whole number from 0 (paper) to 16 (ink). White means ink. Each image is 64 numbers, and neighbouring numbers are strongly related: a stroke continues into the next pixel.">
    <Drawing mechanism="digits" label="Twenty real 8 by 8 handwritten digits from the training set" width={720} height={190} narrow={{ width: 360, height: 360 }}>
      {small => {
        const cols = small ? 5 : 10, size = small ? 56 : 56, gap = small ? 14 : 14;
        const x0 = (small ? 360 : 720) / 2 - (cols * size + (cols - 1) * gap) / 2;
        return <g>{shown.map((d, i) => {
          const r = Math.floor(i / cols), c = i % cols;
          return <Pixels key={i} x={x0 + c * (size + gap)} y={10 + r * (size + 32)} size={size} values={d.pixels.flat()} label={String(d.label)} />;
        })}</g>;
      }}
    </Drawing>
  </Figure>;
}

/** One tensor drawn as a stack of square maps, side length to scale. */
function Slab({ x, y, side, maps, tone, label, sub, depth = 4 }) {
  const shown = Math.min(maps, 6);
  return <g>
    {Array.from({ length: shown }, (_, k) => shown - 1 - k).map(k => <rect key={k} x={x + k * depth} y={y - k * depth} width={side} height={side} fill="#121318" stroke={tone} strokeWidth="1.4" />)}
    <text x={x + side / 2 + (shown - 1) * depth / 2} y={y + side + 22} textAnchor="middle" fill={tone}>{label}</text>
    {sub && <text x={x + side / 2 + (shown - 1) * depth / 2} y={y + side + 42} textAnchor="middle" fill={MUTED}>{sub}</text>}
  </g>;
}

/* 4. The DCGAN generator and discriminator as tensors. */
export function GvDcganArchitecture() {
  return <Figure id="dcgan-architecture" caption="Upper row, the generator: 16 noise numbers are multiplied by a matrix and reshaped into 32 maps of 2 × 2 (no hidden fully connected layer). Two transposed convolutions double the side each time, 2 → 4 → 8, while the number of maps falls 32 → 16 → 1; batch normalization and ReLU follow each layer except the last, which ends in tanh so pixels lie in [−1, 1]. Lower row, the discriminator mirrors it: strided convolutions halve the side 8 → 4 → 2 instead of pooling, LeakyReLU throughout, batch normalization on all but the input layer, and one number at the end. Squares are drawn to scale; at most six maps of a stack are drawn.">
    <Drawing mechanism="dcgan-architecture" label="DCGAN generator: noise to 32 by 2 by 2 to 16 by 4 by 4 to an 8 by 8 image; discriminator: the reverse with strided convolutions" width={720} height={420} narrow={{ width: 360, height: 760 }}>
      {small => {
        const u = small ? 9 : 10;   // drawing units per pixel side
        if (small) {
          return <g>
            <text x={10} y={22} fill={MODEL} className="gv-strong">generator G</text>
            <Slab x={150} y={52} side={8} maps={1} tone={SAMPLE} label="z: 16 numbers" depth={0} />
            <Arrow x1={154} y1={92} x2={154} y2={128} tone={MUTED} />
            <text x={175} y={115} fill={MUTED}>project, reshape</text>
            <Slab x={140} y={160} side={2 * u} maps={32} tone={MODEL} label="32 × 2 × 2" />
            <Arrow x1={160} y1={226} x2={160} y2={262} tone={MUTED} />
            <text x={185} y={250} fill={MUTED}>transposed conv</text>
            <Slab x={130} y={290} side={4 * u} maps={16} tone={MODEL} label="16 × 4 × 4" />
            <Arrow x1={160} y1={378} x2={160} y2={414} tone={MUTED} />
            <text x={185} y={402} fill={MUTED}>transposed conv, tanh</text>
            <Slab x={124} y={428} side={8 * u} maps={1} tone={SAMPLE} label="image 1 × 8 × 8" depth={0} />
            <text x={10} y={584} fill={DISC} className="gv-strong">discriminator D</text>
            <text x={10} y={612} fill={MUTED}>8 × 8 → 16 × 4 × 4 → 32 × 2 × 2</text>
            <text x={10} y={638} fill={MUTED}>strided convolutions, LeakyReLU</text>
            <text x={10} y={664} fill={MUTED}>→ one logit: P(real) after the sigmoid</text>
            <Slab x={40} y={690} side={8 * u * 0.5} maps={1} tone={HELD} label="" depth={0} />
            <Arrow x1={86} y1={710} x2={124} y2={710} tone={MUTED} />
            <Slab x={134} y={700} side={4 * u * 0.5} maps={16} tone={DISC} label="" depth={3} />
            <Arrow x1={176} y1={710} x2={214} y2={710} tone={MUTED} />
            <Slab x={224} y={705} side={2 * u * 0.5} maps={32} tone={DISC} label="" depth={3} />
            <Arrow x1={256} y1={710} x2={294} y2={710} tone={MUTED} />
            <circle cx={312} cy={710} r="9" fill={DISC} />
          </g>;
        }
        return <g>
          <text x={10} y={24} fill={MODEL} className="gv-strong">generator G</text>
          <Slab x={50} y={88} side={10} maps={1} tone={SAMPLE} label="z" sub="16 numbers" depth={0} />
          <Arrow x1={70} y1={93} x2={128} y2={93} tone={MUTED} />
          <text x={99} y={72} textAnchor="middle" fill={MUTED}>project</text>
          <Slab x={150} y={80} side={2 * u} maps={32} tone={MODEL} label="32 × 2 × 2" sub="BN, ReLU" />
          <Arrow x1={200} y1={90} x2={286} y2={90} tone={MUTED} />
          <text x={243} y={64} textAnchor="middle" fill={MUTED}>transposed</text>
          <text x={243} y={82} textAnchor="middle" fill={MUTED}>conv</text>
          <Slab x={300} y={70} side={4 * u} maps={16} tone={MODEL} label="16 × 4 × 4" sub="BN, ReLU" />
          <Arrow x1={370} y1={90} x2={456} y2={90} tone={MUTED} />
          <text x={413} y={64} textAnchor="middle" fill={MUTED}>transposed</text>
          <text x={413} y={82} textAnchor="middle" fill={MUTED}>conv</text>
          <Slab x={470} y={50} side={8 * u} maps={1} tone={SAMPLE} label="1 × 8 × 8 image" sub="tanh" depth={0} />
          <text x={10} y={244} fill={DISC} className="gv-strong">discriminator D</text>
          <Slab x={30} y={270} side={8 * u} maps={1} tone={HELD} label="1 × 8 × 8" sub="real or generated" depth={0} />
          <Arrow x1={118} y1={310} x2={196} y2={310} tone={MUTED} />
          <text x={157} y={286} textAnchor="middle" fill={MUTED}>strided conv</text>
          <Slab x={210} y={290} side={4 * u} maps={16} tone={DISC} label="16 × 4 × 4" sub="LeakyReLU" />
          <Arrow x1={280} y1={310} x2={358} y2={310} tone={MUTED} />
          <text x={319} y={286} textAnchor="middle" fill={MUTED}>strided conv</text>
          <Slab x={370} y={300} side={2 * u} maps={32} tone={DISC} label="32 × 2 × 2" sub="BN, LeakyReLU" />
          <Arrow x1={420} y1={310} x2={508} y2={310} tone={MUTED} />
          <text x={464} y={292} textAnchor="middle" fill={MUTED}>linear</text>
          <circle cx={526} cy={310} r="10" fill={DISC} />
          <text x={526} y={348} textAnchor="middle" fill={DISC}>one logit</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 5. A transposed convolution as a scatter, with the numbers of building_blocks.py. */
export function GvScatter() {
  const K = [[1, 2, 2, 1], [2, 4, 4, 2], [2, 4, 4, 2], [1, 2, 2, 1]].map(r => r.map(v => v / 4));
  const out = [[1, 1, 0.5, 0], [1, 1.5, 1.5, 1], [0.5, 1.5, 2.25, 2], [0, 1, 2, 2]];
  const cellBox = (x, y, s, v, tone, key, bold) => <g key={key}>
    <rect x={x} y={y} width={s} height={s} fill="#121318" stroke={tone} strokeWidth={bold ? 2.2 : 1} />
    <text x={x + s / 2} y={y + s / 2 + 5} textAnchor="middle" fill={INK}>{num(v, 2)}</text>
  </g>;
  return <Figure id="scatter" caption="A 2 × 2 input with two non-zero cells, 1 (violet) and 2 (amber), the 4 × 4 kernel, and the 4 × 4 output. Each input cell adds its value times the whole kernel into the output at an offset of twice its position (the stride), and the outermost ring of that 6 × 6 sum is trimmed (padding 1). The violet outline is where the top-left cell's copy lands; the amber outline is where the bottom-right cell's copy lands; where they overlap the copies add, for example 1 × 1 + 2 × 0.25 = 1.5.">
    <Drawing mechanism="scatter" label="A transposed convolution: each input cell stamps a scaled copy of the kernel into the output" width={720} height={260} narrow={{ width: 360, height: 640 }}>
      {small => {
        const s = small ? 44 : 40;
        const inX = small ? 136 : 20, inY = small ? 40 : 70;
        const kX = small ? 92 : 170, kY = small ? 190 : 40;
        const oX = small ? 92 : 440, oY = small ? 430 : 40;
        return <g>
          <text x={inX} y={inY - 14} fill={MUTED}>input 2 × 2</text>
          {[[1, 0], [0, 2]].map((r, i) => r.map((v, j) => cellBox(inX + j * s, inY + i * s, s, v, i === 0 && j === 0 ? SAMPLE : i === 1 && j === 1 ? STYLE : RULE, `i${i}${j}`, v !== 0)))}
          <text x={kX} y={kY - 14} fill={MUTED}>kernel 4 × 4</text>
          {K.map((r, i) => r.map((v, j) => cellBox(kX + j * s, kY + i * s, s, v, RULE, `k${i}${j}`)))}
          <text x={oX} y={oY - 14} fill={MUTED}>output 4 × 4</text>
          {out.map((r, i) => r.map((v, j) => cellBox(oX + j * s, oY + i * s, s, v, RULE, `o${i}${j}`)))}
          <rect x={oX} y={oY} width={3 * s} height={3 * s} fill="none" stroke={SAMPLE} strokeWidth="3" />
          <rect x={oX + s} y={oY + s} width={3 * s} height={3 * s} fill="none" stroke={STYLE} strokeWidth="3" strokeDasharray="7 4" />
          {!small && <Arrow x1={350} y1={120} x2={426} y2={120} tone={MUTED} />}
          {small && <Arrow x1={180} y1={372} x2={180} y2={412} tone={MUTED} />}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 6. DCGAN with and without batch normalization: the same 16 noise vectors over training. */
export function GvDcganRuns() {
  const runs = DATA.dcgan.runs.filter(r => r.seed === 0);
  const steps = [0, 500, 2000, 6000];
  return <Figure id="dcgan-runs" caption="The same 16 noise vectors pushed through the generator at four points of training, seed 0. Upper block: the DCGAN as specified. Lower block: the same networks and settings with batch normalization removed from both. At step 0 both produce a near-uniform grey. With batch normalization, recognisable and varied digits appear by step 2000. Without it, the generator settles on one output for every noise vector: by step 6000 all 16 images are the same 1.">
    <Drawing mechanism="dcgan-runs" label="Generated digits at steps 0, 500, 2000 and 6000, with and without batch normalization" width={720} height={420} narrow={{ width: 360, height: 1060 }}>
      {small => {
        const size = small ? 34 : 30, gap = 4, grid = 4 * size + 3 * gap;
        const colGap = small ? 30 : 34;
        return <g>{runs.map((run, b) => {
          const yBlock = small ? 20 + b * 520 : 24 + b * 206;
          return <g key={b}>
            <text x={small ? 10 : 10} y={yBlock} fill={b === 0 ? MODEL : MUTED} className="gv-strong">{run.batchnorm ? 'with batch normalization' : 'batch normalization removed'}</text>
            {steps.map((s, i) => {
              const col = small ? i % 2 : i, row = small ? Math.floor(i / 2) : 0;
              const x0 = (small ? 22 : 14) + col * (grid + colGap), y0 = yBlock + 18 + row * (grid + 46);
              return <g key={s}>
                {run.shots[s].map((img, j) => <Pixels key={j} x={x0 + (j % 4) * (size + gap)} y={y0 + Math.floor(j / 4) * (size + gap)} size={size} values={img.flat()} tone={SAMPLE} border={GRID} />)}
                <text x={x0 + grid / 2} y={y0 + grid + 22} textAnchor="middle" fill={MUTED}>{`step ${s}`}</text>
              </g>;
            })}
          </g>;
        })}</g>;
      }}
    </Drawing>
  </Figure>;
}

/** A labelled box for block diagrams (layers named once, values drawn elsewhere). */
/** "D" with a subscript domain letter, for SVG labels. */
const Dsub = ({ d, rest }) => <>{'D'}<tspan baselineShift="-25%">{d}</tspan>{rest}</>;

function Block({ x, y, w, h = 40, tone, text, sub }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill="#121318" stroke={tone} strokeWidth="1.8" />
    <text x={x + w / 2} y={y + (sub ? 19 : h / 2 + 5)} textAnchor="middle" fill={tone}>{text}</text>
    {sub && <text x={x + w / 2} y={y + 40} textAnchor="middle" fill={MUTED}>{sub}</text>}
  </g>;
}

/* 7. The style-based generator (after Karras et al. 2019, figure 1b), at this lesson's size. */
export function GvStyleArchitecture() {
  return <Figure id="style-architecture" caption="Left column, the mapping network: the noise z is normalised and passed through three fully connected layers to a code w of 16 numbers. Right column, the synthesis network: it starts from a learned constant, not from z. After each convolution, per-pixel noise scaled by a learned strength (B) is added, and then AdaIN rescales every map with a scale and bias computed from w by a learned affine map (A, one per layer). Three layers work at 4 × 4 and one at 8 × 8; a 1 × 1 convolution and tanh give the image. The paper's generator has an 8-layer mapping network, codes of 512 numbers and 18 synthesis layers from 4 × 4 to 1024 × 1024.">
    <Drawing mechanism="style-architecture" label="Mapping network from z to w, and a synthesis network from a constant through four AdaIN layers, each styled from w" width={720} height={540} narrow={{ width: 360, height: 640 }}>
      {small => {
        const mx = small ? 14 : 40, mw = small ? 110 : 160, sx = small ? 170 : 330, sw = small ? 176 : 250;
        const rows = [['AdaIN 1', '4 × 4'], ['conv, AdaIN 2', '4 × 4'], ['conv, AdaIN 3', '4 × 4'], ['upsample, conv, AdaIN 4', '8 × 8']];
        const top = 120, step = small ? 92 : 80;
        return <g>
          <text x={mx} y={24} fill={STYLE} className="gv-strong">{small ? 'mapping' : 'mapping network'}</text>
          <Block x={mx} y={40} w={mw} tone={SAMPLE} text="z (16)" sub="normalise" h={50} />
          {[0, 1, 2].map(i => <g key={i}>
            <Arrow x1={mx + mw / 2} y1={92 + i * 70} x2={mx + mw / 2} y2={114 + i * 70} tone={MUTED} />
            <Block x={mx} y={118 + i * 70} w={mw} tone={STYLE} text="fully connected" h={34} />
          </g>)}
          <Arrow x1={mx + mw / 2} y1={326} x2={mx + mw / 2} y2={350} tone={MUTED} />
          <Block x={mx} y={354} w={mw} tone={STYLE} text="w (16)" h={40} />
          <text x={sx} y={24} fill={MODEL} className="gv-strong">{small ? 'synthesis' : 'synthesis network'}</text>
          <Block x={sx} y={40} w={sw} tone={MODEL} text="learned constant" sub="32 × 4 × 4" h={50} />
          {rows.map(([t, s], i) => {
            const y = top + i * step;
            return <g key={t}>
              <Arrow x1={sx + sw / 2} y1={y - (i ? step - 50 : 30)} x2={sx + sw / 2} y2={y - 4} tone={MUTED} />
              <Block x={sx} y={y} w={sw} tone={MODEL} text={t} sub={`noise B added · ${s}`} h={50} />
              <line x1={mx + mw} y1={374} x2={sx - 30} y2={y + 22} stroke={STYLE} strokeWidth="1.2" strokeDasharray="5 4" />
              <rect x={sx - 30} y={y + 10} width={24} height={24} rx="4" fill="#121318" stroke={STYLE} strokeWidth="1.5" />
              <text x={sx - 18} y={y + 27} textAnchor="middle" fill={STYLE}>A</text>
              <line x1={sx - 6} y1={y + 22} x2={sx} y2={y + 22} stroke={STYLE} strokeWidth="1.5" />
            </g>;
          })}
          <Arrow x1={sx + sw / 2} y1={top + 3 * step + 52} x2={sx + sw / 2} y2={top + 3 * step + 78} tone={MUTED} />
          <Block x={sx} y={top + 3 * step + 82} w={sw} tone={SAMPLE} text="1 × 1 conv, tanh" sub="8 × 8 image" h={50} />
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 8. AdaIN traced on two channels of 2x2, numbers from building_blocks.py. */
export function GvAdain() {
  const before = [[[1, 3], [5, 7]], [[2, 2], [2, 6]]];
  const after = [[[-2.683, -0.894], [0.894, 2.683]], [[0.711, 0.711], [0.711, 1.866]]];
  const grid = (x, y, m, tone, s, digits) => <g>
    {m.map((r, i) => r.map((v, j) => <g key={`${i}${j}`}>
      <rect x={x + j * s} y={y + i * s} width={s} height={s} fill="#121318" stroke={tone} strokeWidth="1.4" />
      <text x={x + j * s + s / 2} y={y + i * s + s / 2 + 5} textAnchor="middle" fill={INK}>{num(v, digits)}</text>
    </g>))}
  </g>;
  return <Figure id="adain" caption="Two feature maps of 2 × 2 enter AdaIN (“feature maps before”). Map 1 has mean 4 and standard deviation 2.236; map 2 has mean 3 and standard deviation 1.732. Each map is first normalised on its own, to mean 0 and spread 1, which erases how strong and how offset it was. Then the style from w sets them again: map 1 gets scale 2 and bias 0, map 2 scale 0.5 and bias 1 (“after”). The pattern inside each map survives; its strength and level now come from the style.">
    <Drawing mechanism="adain" label="Adaptive instance normalization on two 2 by 2 feature maps with style scales 2 and 0.5 and biases 0 and 1" width={720} height={250} narrow={{ width: 360, height: 470 }}>
      {small => {
        const s = small ? 48 : 52;
        const lx = small ? 40 : 40, rx = small ? 40 : 430, ry = small ? 260 : 60, ly = 60;
        return <g>
          <text x={lx} y={34} fill={MUTED}>feature maps before</text>
          {grid(lx, ly, before[0], MODEL, s, 0)}{grid(lx + 2 * s + 30, ly, before[1], MODEL, s, 0)}
          <text x={lx + s} y={ly + 2 * s + 24} textAnchor="middle" fill={MODEL}>map 1</text>
          <text x={lx + 3 * s + 30} y={ly + 2 * s + 24} textAnchor="middle" fill={MODEL}>map 2</text>
          <text x={rx} y={ry - 26} fill={STYLE}>{small ? 'after: scale, bias' : 'after AdaIN with style (2, 0) and (0.5, 1)'}</text>
          {grid(rx, ry, after[0], STYLE, s, 2)}{grid(rx + 2 * s + 30, ry, after[1], STYLE, s, 2)}
          {!small && <Arrow x1={330} y1={ly + s} x2={410} y2={ly + s} tone={MUTED} />}
          {small && <Arrow x1={180} y1={200} x2={180} y2={222} tone={MUTED} />}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 9. Why a mapping network: a sketch of the argument of Karras et al. (2019), figure 6. */
export function GvWarp() {
  // Data factors: stroke thickness (horizontal) and slant (vertical); the combination
  // "thick and strongly slanted" is missing from the training set (upper-right corner).
  const warp = (u, v) => {     // one smooth map from the full square onto the L-shaped region
    const t = Math.min(1, Math.max(0, (u - 0.4) / 0.2));
    const squeeze = 1 - 0.5 * t * t * (3 - 2 * t);       // 1 on the left, 0.5 on the right, smooth step between
    return [u, v * squeeze];
  };
  const lines = [];
  for (let k = 0; k <= 6; k += 1) lines.push(Array.from({ length: 31 }, (_, i) => [k / 6, i / 30]), Array.from({ length: 31 }, (_, i) => [i / 30, k / 6]));
  // the straight grid of w, left out of the unused corner (u > 0.5 and v > 0.5)
  const linesW = [];
  for (let k = 0; k <= 6; k += 1) { const t = k / 6; const end = t > 0.5 ? 0.5 : 1; linesW.push([[t, 0], [t, end]], [[0, t], [end, t]]); }
  return <Figure id="warp" caption="A sketch of the argument, not a measurement. First panel: suppose two factors of the training images, stroke thickness and slant, and suppose thick strongly slanted digits never occur (the empty corner). Second panel: the input noise must fill a fixed shape, drawn here as a square grid; to cover only the L-shaped region it has to be bent, so straight lines in the noise turn into curves in the factors, and moving one noise coordinate changes both factors at once. Third panel: the code w has no fixed distribution to fill, so the mapping network can lay it out with straight factor lines and simply leave the corner unused. Karras and colleagues make this argument with their figure 6.">
    <Drawing mechanism="warp" label="Sketch: a missing combination forces a fixed noise distribution to bend, while the intermediate code can stay straight" width={720} height={270} narrow={{ width: 360, height: 760 }}>
      {small => {
        const side = small ? 180 : 180, gap = small ? 0 : 50;
        const pos = i => (small ? [90, 30 + i * 250] : [40 + i * (side + gap), 40]);
        const box = (i, title) => { const [x, y] = pos(i); return <g key={title}><rect x={x} y={y} width={side} height={side} fill="none" stroke={RULE} /><text x={x} y={y - 12} fill={MUTED}>{title}</text></g>; };
        const draw = (i, f, tone, set = lines) => { const [x, y] = pos(i); return set.map((pts, k) => <polyline key={k} points={pts.map(([u, v]) => { const [a, b] = f(u, v); return `${(x + a * side).toFixed(1)},${(y + side - b * side).toFixed(1)}`; }).join(' ')} fill="none" stroke={tone} strokeWidth="1.1" />); };
        const [x0, y0] = pos(0);
        return <g>
          {box(0, 'factors in the training set')}{box(1, 'fixed noise z, bent to fit')}{box(2, 'code w, laid out straight')}
          <path d={`M${x0} ${y0 + side} L${x0} ${y0} L${x0 + side / 2} ${y0} L${x0 + side / 2} ${y0 + side / 2} L${x0 + side} ${y0 + side / 2} L${x0 + side} ${y0 + side} Z`} fill={`${HELD}22`} stroke={HELD} />
          <text x={x0 + side * 0.75} y={y0 + side * 0.28} textAnchor="middle" fill={MUTED}>none</text>
          <text x={x0 + side / 2} y={y0 + side + 22} textAnchor="middle" fill={MUTED}>thickness →</text>
          <text x={x0 - 8} y={y0 + side / 2} textAnchor="middle" fill={MUTED} transform={`rotate(-90 ${x0 - 8} ${y0 + side / 2})`}>slant →</text>
          {draw(1, warp, SAMPLE)}
          {draw(2, (u, v) => [u, v], STYLE, linesW)}
          {(() => { const [x, y] = pos(2); return <rect x={x + side / 2} y={y} width={side / 2} height={side / 2} fill="#121318" stroke={RULE} strokeDasharray="4 4" />; })()}
          {(() => { const [x, y] = pos(2); return <text x={x + side * 0.75} y={y + side * 0.28} textAnchor="middle" fill={MUTED}>unused</text>; })()}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 10. What a per-pixel loss picks among plausible answers (numbers from building_blocks.py). */
export function GvAverages() {
  const answers = [[[16, 16, 0, 0], '0.4'], [[0, 16, 16, 0], '0.2'], [[0, 0, 16, 16], '0.4']];
  const strip = (x, y, vals, tone, s) => vals.map((v, i) => <g key={i}>
    <rect x={x + i * s} y={y} width={s} height={s} fill="#0b0c10" stroke={RULE} />
    {v > 0 && <rect x={x + i * s} y={y} width={s} height={s} fill={tone} fillOpacity={(v / 16).toFixed(3)} />}
    <text x={x + i * s + s / 2} y={y + s + 18} textAnchor="middle" fill={MUTED}>{num(v, 1)}</text>
  </g>);
  return <Figure id="averages" caption="Three bottom strokes are plausible for the same top half, with probabilities 0.4, 0.2 and 0.4 (white strips, ink 0 to 16 per pixel). The prediction with the smallest expected squared error is the per-pixel mean: 6.4, 9.6, 9.6, 6.4, grey everywhere, a stroke no one writes. The prediction with the smallest expected absolute error is the per-pixel median, which here happens to be the least likely of the three strokes. Neither loss asks for an answer that looks like one of the real ones.">
    <Drawing mechanism="averages" label="Three plausible four-pixel strokes, their per-pixel mean and their per-pixel median" width={720} height={250} narrow={{ width: 360, height: 470 }}>
      {small => {
        const s = 38;
        return <g>
          <text x={20} y={24} fill={MUTED}>plausible answers</text>
          {answers.map(([v, p], i) => <g key={i}>{strip(20, 40 + i * 64, v, HELD, s)}<text x={20 + 4 * s + 12} y={40 + i * 64 + 25} fill={MUTED}>{`probability ${p}`}</text></g>)}
          <g transform={small ? 'translate(0, 230)' : 'translate(400, 0)'}>
            <text x={20} y={24} fill={MUTED}>squared error picks the mean</text>
            {strip(20, 40, [6.4, 9.6, 9.6, 6.4], SAMPLE, s)}
            <text x={20} y={130} fill={MUTED}>absolute error picks the median</text>
            {strip(20, 146, [0, 16, 16, 0], SAMPLE, s)}
          </g>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 11. pix2pix's U-Net generator and PatchGAN discriminator on 8x8 digits. */
export function GvPix2pixArchitecture() {
  const example = DATA.pix2pix.targets[3].flat();
  return <Figure id="pix2pix-architecture" caption="Upper: the U-Net generator. The input (a digit with its bottom five rows blank) is squeezed 8 × 8 → 4 × 4 → 2 × 2 and expanded back; the curved arrow is the skip connection, which copies the 32 maps of 4 × 4 from the way down and joins them to the maps on the way up, so fine detail does not have to pass through the 2 × 2 bottleneck. Lower: the PatchGAN discriminator sees the input and an output stacked as two channels. Two 3 × 3 convolutions without padding turn 8 × 8 into a 4 × 4 grid of verdicts; each verdict depends only on one 5 × 5 patch, outlined for the verdict in row 2, column 3.">
    <Drawing mechanism="pix2pix-architecture" label="U-Net generator with a skip connection, and a PatchGAN discriminator whose verdicts each see a 5 by 5 patch" width={720} height={500} narrow={{ width: 360, height: 740 }}>
      {small => {
        const u = 9;
        const gy = small ? 70 : 80;
        const enc = small ? [[20, 8, 1], [120, 4, 32], [200, 2, 64]] : [[30, 8, 1], [170, 4, 32], [290, 2, 64]];
        const dec = small ? [[200, 2, 64], [120, 4, 32], [20, 8, 1]] : [[400, 4, 32], [530, 8, 1]];
        const py = small ? 410 : 300;
        const sq = small ? 18 : 20;
        return <g>
          <text x={10} y={24} fill={MODEL} className="gv-strong">U-Net generator</text>
          {small ? <g>
            {enc.map(([x, side, maps], i) => <Slab key={i} x={x} y={gy} side={side * u} maps={maps} tone={i ? MODEL : HELD} label={`${maps} × ${side} × ${side}`} depth={3} />)}
            <Arrow x1={98} y1={gy + 30} x2={114} y2={gy + 30} tone={MUTED} />
            <Arrow x1={182} y1={gy + 20} x2={196} y2={gy + 20} tone={MUTED} />
            <Arrow x1={214} y1={gy + 60} x2={214} y2={gy + 150} tone={MUTED} />
            {[[200, 2, 32], [120, 4, 64], [20, 8, 1]].map(([x, side, maps], i) => <Slab key={i} x={x} y={gy + 180} side={side * u} maps={maps} tone={i === 2 ? SAMPLE : MODEL} label={i === 1 ? '32 + 32 × 4 × 4' : `${maps} × ${side} × ${side}`} depth={3} />)}
            <Arrow x1={196} y1={gy + 200} x2={182} y2={gy + 200} tone={MUTED} />
            <Arrow x1={114} y1={gy + 210} x2={98} y2={gy + 210} tone={MUTED} />
            <path d={`M150 ${gy + 64} C 160 ${gy + 120}, 160 ${gy + 130}, 150 ${gy + 176}`} fill="none" stroke={STYLE} strokeWidth="2" strokeDasharray="6 4" />
            <text x={170} y={gy + 126} fill={STYLE}>skip</text>
          </g> : <g>
            {enc.map(([x, side, maps], i) => <Slab key={i} x={x} y={gy + (8 - side) * u / 2} side={side * u} maps={maps} tone={i ? MODEL : HELD} label={`${maps} × ${side} × ${side}`} depth={3} />)}
            <Slab x={400} y={gy + 2 * u} side={4 * u} maps={64} tone={MODEL} label="32 + 32 × 4 × 4" depth={3} />
            <Slab x={530} y={gy} side={8 * u} maps={1} tone={SAMPLE} label="1 × 8 × 8" depth={0} />
            <Arrow x1={108} y1={gy + 36} x2={162} y2={gy + 36} tone={MUTED} />
            <Arrow x1={226} y1={gy + 36} x2={282} y2={gy + 36} tone={MUTED} />
            <Arrow x1={316} y1={gy + 36} x2={392} y2={gy + 36} tone={MUTED} />
            <Arrow x1={460} y1={gy + 36} x2={522} y2={gy + 36} tone={MUTED} />
            <path d={`M195 ${gy + 8} C 240 ${gy - 50}, 380 ${gy - 50}, 420 ${gy + 8}`} fill="none" stroke={STYLE} strokeWidth="2" strokeDasharray="6 4" />
            <text x={307} y={gy - 54} textAnchor="middle" fill={STYLE}>skip: copy the 4 × 4 maps</text>
          </g>}
          <text x={10} y={py - 30} fill={DISC} className="gv-strong">PatchGAN discriminator</text>
          <Pixels x={small ? 20 : 30} y={py} size={8 * sq} values={example} tone={HELD} />
          <rect x={(small ? 20 : 30) + 2 * sq} y={py + sq} width={5 * sq} height={5 * sq} fill="none" stroke={DISC} strokeWidth="3" />
          <Arrow x1={(small ? 20 : 30) + 8 * sq + 10} y1={py + 4 * sq} x2={(small ? 20 : 30) + 8 * sq + 50} y2={py + 4 * sq} tone={MUTED} />
          {(() => {
            const gx = (small ? 20 : 30) + 8 * sq + 60, cs = small ? 22 : 26;
            return <g>
              {Array.from({ length: 16 }, (_, i) => <rect key={i} x={gx + (i % 4) * cs} y={py + 30 + Math.floor(i / 4) * cs} width={cs - 2} height={cs - 2} fill={i === 6 ? DISC : '#121318'} stroke={DISC} />)}
              <text x={gx} y={py + 30 + 4 * cs + 22} fill={DISC}>{small ? '4 × 4 verdicts' : '4 × 4 verdicts, one per patch'}</text>
            </g>;
          })()}
          <text x={small ? 20 : 30} y={py + 8 * sq + 24} fill={MUTED}>{small ? 'input and output, stacked' : 'input and output stacked as two channels'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 12. CycleGAN: two domains, two generators, two discriminators, two cycles. */
export function GvCycleArchitecture() {
  const runB = DATA.cyclegan.runs[3];
  const x = DATA.cyclegan.inputs[2].flat(), gx = runB.outputs[2].flat(), back = runB.back[2].flat();
  return <Figure id="cycle-architecture" caption={<>{'Domain X holds digits as written, domain Y digits with thicker strokes, and no image appears in both. G translates X to Y and F translates Y to X. D'}<sub>{'Y'}</sub>{' judges whether an image looks like it came from Y, and D'}<sub>{'X'}</sub>{' likewise for X; neither sees a pair. The cycle loss follows a digit round the loop: x, then G(x), then F(G(x)), which should be x again; a second loop starts from Y. The images are a held-out 2 and its translations from run B of section 7, trained with the cycle loss.'}</>}>
    <Drawing mechanism="cycle-architecture" label="CycleGAN: generators G from X to Y and F from Y to X, discriminators for each domain, and a held-out digit taken round the cycle" width={720} height={330} narrow={{ width: 360, height: 560 }}>
      {small => {
        if (small) {
          return <g>
            <text x={20} y={24} fill={HELD} className="gv-strong">domain X</text>
            <Pixels x={20} y={36} size={90} values={x} tone={HELD} label="x" />
            <Arrow x1={120} y1={70} x2={230} y2={70} tone={MODEL} />
            <text x={175} y={60} textAnchor="middle" fill={MODEL}>G</text>
            <text x={240} y={24} fill={SAMPLE} className="gv-strong">domain Y</text>
            <Pixels x={240} y={36} size={90} values={gx} tone={SAMPLE} label="G(x)" />
            <Arrow x1={285} y1={160} x2={285} y2={230} tone={MODEL} />
            <text x={300} y={200} fill={MODEL}>F</text>
            <Pixels x={240} y={240} size={90} values={back} tone={SAMPLE} label="F(G(x))" />
            <Arrow x1={232} y1={285} x2={70} y2={170} tone={STYLE} dashed />
            <text x={20} y={300} fill={STYLE}>cycle loss:</text>
            <text x={20} y={326} fill={STYLE}>|F(G(x)) − x|</text>
            <Block x={20} y={380} w={150} tone={DISC} text={<Dsub d="X" rest=": like X?" />} h={40} />
            <Block x={190} y={380} w={150} tone={DISC} text={<Dsub d="Y" rest=": like Y?" />} h={40} />
            <text x={20} y={460} fill={MUTED}>the second loop runs from Y:</text>
            <text x={20} y={486} fill={MUTED}>y → F(y) → G(F(y)) ≈ y</text>
          </g>;
        }
        return <g>
          <text x={40} y={26} fill={HELD} className="gv-strong">domain X: as written</text>
          <text x={470} y={26} fill={SAMPLE} className="gv-strong">domain Y: thicker strokes</text>
          <Pixels x={60} y={60} size={110} values={x} tone={HELD} label="x" />
          <Pixels x={490} y={60} size={110} values={gx} tone={SAMPLE} label="G(x)" />
          <Arrow x1={182} y1={100} x2={478} y2={100} tone={MODEL} width={2.2} />
          <text x={330} y={88} textAnchor="middle" fill={MODEL}>G: X → Y</text>
          <Arrow x1={478} y1={150} x2={182} y2={150} tone={MODEL} width={2.2} />
          <text x={330} y={172} textAnchor="middle" fill={MODEL}>F: Y → X, giving F(G(x))</text>
          <Pixels x={260} y={200} size={60} values={back} tone={SAMPLE} label="F(G(x))" />
          <text x={330} y={300} textAnchor="middle" fill={STYLE}>cycle loss: |F(G(x)) − x| should be small</text>
          <Block x={20} y={250} w={170} tone={DISC} text={<Dsub d="X" rest=": looks like X?" />} h={40} />
          <Block x={470} y={250} w={170} tone={DISC} text={<Dsub d="Y" rest=": looks like Y?" />} h={40} />
        </g>;
      }}
    </Drawing>
  </Figure>;
}
