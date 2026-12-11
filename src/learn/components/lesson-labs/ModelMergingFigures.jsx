import { useState } from 'react';
import results from '../../data/model-merging-results.js';
import { hue, domainHue, fix, Figure, Graph, Arrow, Controls, Range, Choice, Table } from './ModelMergingShared.jsx';

/** A subscript at the label's own size, followed by a return to the baseline. */
export const S = ({ children }) => <><tspan dy="4">{children}</tspan><tspan dy="-4">{'​'}</tspan></>;
const DOMAINS = ['upright', 'rotated', 'inverted'];

function Node({ x, y, w, h = 40, tone, label, sub, dashed = false }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={`${tone}1c`} stroke={tone} strokeWidth="1.6" strokeDasharray={dashed ? '6 4' : undefined} />
    <text className="mm-in" x={x + w / 2} y={y + (sub ? h / 2 - 7 : h / 2 + 5)} textAnchor="middle" fill={tone}>{label}</text>
    {sub && <text className="mm-in" x={x + w / 2} y={y + h / 2 + 17} textAnchor="middle" fill="#d6d9e3">{sub}</text>}
  </g>;
}

/** Where merging sits: fine-tune, subtract the base, check, merge, choose on validation, test once. */
export function MmPipeline() {
  return <Figure id="pipeline" caption="Both fine-tunes start from the same base weights. Their task vectors are what the merge methods combine. The compatibility checks come before any arithmetic, and every merge setting is chosen on validation data; the test set scores the final choice once.">
    <Graph label="Merging pipeline: one base, two fine-tunes, task vectors, checks, merge, validation choice and a single test" width={400} height={560}>
      <Node x={110} y={2} w={180} tone={hue.base} label={<>base θ<S>base</S></>} sub="pretrained once" h={58} />
      <Arrow x1={170} y1={60} x2={100} y2={98} tone={hue.A} />
      <Arrow x1={230} y1={60} x2={300} y2={98} tone={hue.B} />
      <text x="60" y="80" textAnchor="middle" fill={hue.A}>fine-tune</text>
      <text x="340" y="80" textAnchor="middle" fill={hue.B}>fine-tune</text>
      <Node x={10} y={100} w={175} tone={hue.A} label={<>θ<S>A</S> rotated digits</>} />
      <Node x={215} y={100} w={175} tone={hue.B} label={<>θ<S>B</S> inverted digits</>} />
      <Arrow x1={97} y1={142} x2={97} y2={180} tone={hue.A} />
      <Arrow x1={302} y1={142} x2={302} y2={180} tone={hue.B} />
      <Node x={10} y={182} w={175} tone={hue.A} label={<>τ<S>A</S> = θ<S>A</S> − θ<S>base</S></>} />
      <Node x={215} y={182} w={175} tone={hue.B} label={<>τ<S>B</S> = θ<S>B</S> − θ<S>base</S></>} />
      <Arrow x1={97} y1={224} x2={170} y2={264} tone={hue.axis} />
      <Arrow x1={302} y1={224} x2={230} y2={264} tone={hue.axis} />
      <Node x={60} y={266} w={280} h={62} tone={hue.axis} dashed label="check: same names and shapes," sub="same tokenizer, same base lineage" />
      <Arrow x1={200} y1={330} x2={200} y2={364} tone={hue.merge} />
      <Node x={60} y={366} w={280} tone={hue.merge} label="merge: average, task arithmetic," />
      <text x="200" y="424" textAnchor="middle" fill={hue.merge}>TIES, DARE or SLERP</text>
      <Arrow x1={200} y1={432} x2={200} y2={462} tone={hue.merge} />
      <Node x={60} y={464} w={280} tone="#ffc266" label="score each task on validation" />
      <path d="M340 484 H372 V386 H346" fill="none" stroke="#ffc266" strokeWidth="1.6" strokeDasharray="6 4" />
      <Arrow x1={350} y1={386} x2={342} y2={386} tone="#ffc266" />
      <text x="364" y="440" textAnchor="end" fill="#ffc266">tune</text>
      <Arrow x1={200} y1={506} x2={200} y2={526} tone={hue.axis} />
      <text x="200" y="550" textAnchor="middle">test set: score the chosen merge once</text>
    </Graph>
  </Figure>;
}

/** The exact plane through base, A and B, drawn with the measured norms and angle. */
export function MmWeightSpace() {
  const tv = results.task_vectors;
  const s = 250 / tv.norm_B;
  const ang = Math.acos(tv.cosine);
  const O = [70, 330];
  const P = (a, b) => [O[0] + s * (a * tv.norm_A + b * tv.norm_B * Math.cos(ang)), O[1] - s * b * tv.norm_B * Math.sin(ang)];
  const A = P(1, 0), B = P(0, 1), avg = P(0.5, 0.5), lam = Number(results.models['task arithmetic'].setting.split(' ')[1]);
  const T = P(lam, lam), sum = P(1, 1);
  const deg = (ang * 180) / Math.PI;
  return <Figure id="weight-space" caption={<>The plane through the three trained weight vectors, drawn to scale from the programme&apos;s run: ‖τ<sub>A</sub>‖ = {fix(tv.norm_A, 2)}, ‖τ<sub>B</sub>‖ = {fix(tv.norm_B, 2)} and the angle between them is {deg.toFixed(1)}° (cosine {fix(tv.cosine, 3)}). Every model that adds multiples of the two task vectors to the base lies in this plane; the average of A and B is the point λ = 0.5 on the dashed diagonal.</>}>
    <Graph label="Weight-space plane: base point, fine-tunes A and B, their task vectors, the average and task-arithmetic points" width={400} height={370}>
      <line x1={O[0]} y1={O[1]} x2={sum[0]} y2={sum[1]} stroke={hue.merge} strokeWidth="1.6" strokeDasharray="6 5" />
      <line x1={A[0]} y1={A[1]} x2={sum[0]} y2={sum[1]} stroke={hue.muted} strokeWidth="1.2" strokeDasharray="3 5" />
      <line x1={B[0]} y1={B[1]} x2={sum[0]} y2={sum[1]} stroke={hue.muted} strokeWidth="1.2" strokeDasharray="3 5" />
      <Arrow x1={O[0]} y1={O[1]} x2={A[0] - 6} y2={A[1]} tone={hue.A} width={2.6} />
      <Arrow x1={O[0]} y1={O[1]} x2={B[0] - 0.9} y2={B[1] + 6} tone={hue.B} width={2.6} />
      <path d={`M${O[0] + 34} ${O[1]} A34 34 0 0 0 ${O[0] + 34 * Math.cos(ang)} ${O[1] - 34 * Math.sin(ang)}`} fill="none" stroke={hue.axis} />
      <text x={O[0] + 44} y={O[1] - 10}>{deg.toFixed(0)}°</text>
      <circle cx={O[0]} cy={O[1]} r="6" fill={hue.base} />
      <circle cx={A[0]} cy={A[1]} r="6" fill={hue.A} />
      <circle cx={B[0]} cy={B[1]} r="6" fill={hue.B} />
      <circle cx={avg[0]} cy={avg[1]} r="6" fill="none" stroke={hue.merge} strokeWidth="2.4" />
      <circle cx={T[0]} cy={T[1]} r="6" fill={hue.merge} />
      <circle cx={sum[0]} cy={sum[1]} r="5" fill="none" stroke={hue.merge} strokeWidth="2" />
      <text x={O[0]} y={O[1] + 28} textAnchor="middle" fill={hue.base}>θ<S>base</S></text>
      <text x={A[0]} y={A[1] + 28} textAnchor="middle" fill={hue.A}>θ<S>A</S></text>
      <text x={B[0] - 12} y={B[1] + 5} textAnchor="end" fill={hue.B}>θ<S>B</S></text>
      <text x={(O[0] + A[0]) / 2} y={O[1] + 28} textAnchor="middle" fill={hue.A}>τ<S>A</S></text>
      <text x={O[0] + 10} y={(O[1] + B[1]) / 2} textAnchor="end" fill={hue.B}>τ<S>B</S></text>
      <text x={avg[0] + 10} y={avg[1] + 24} fill={hue.merge}>average</text>
      <text x={T[0] + 12} y={T[1] + 4} fill={hue.merge}>λ = {lam}</text>
      <text x={sum[0] - 10} y={sum[1] - 14} textAnchor="end" fill={hue.merge}>λ = 1</text>
    </Graph>
  </Figure>;
}

const PATH_STYLE = {
  'A to B (shared base)': { tone: hue.merge, dash: undefined, name: 'A to B, shared base' },
  'two independent pretrainings': { tone: hue.axis, dash: '7 5', name: 'two separately pretrained bases' },
  "A to B' (different bases)": { tone: hue.B, dash: '2 5', name: "A to B′, B′ tuned from the other base" },
};

/** Measured accuracy along straight lines between pairs of weight vectors. */
export function MmPaths() {
  const p = results.paths, x = t => 56 + 320 * t, y = v => 250 - 220 * v;
  return <Figure id="paths" caption={<>Mean validation accuracy over the three domains at 21 points on each straight line. At t = 0 and t = 1 the curves sit on the two end models; the shared-base path rises to {fix(p['A to B (shared base)'].val_mean_accuracy[10])} in the middle, while the two paths between models from different starting weights fall to {fix(p['two independent pretrainings'].val_mean_accuracy[10])} and {fix(p["A to B' (different bases)"].val_mean_accuracy[10])}.</>}>
    <Graph label="Accuracy along linear paths between models: shared base versus different bases" width={400} height={300}>
      {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}>
        <line x1={56} x2={376} y1={y(v)} y2={y(v)} stroke="#3a3d49" />
        <text x={48} y={y(v) + 5} textAnchor="end">{v.toFixed(2)}</text>
      </g>)}
      {[0, 0.5, 1].map(t => <text key={t} x={x(t)} y={274} textAnchor="middle">{t}</text>)}
      <text x={216} y={296} textAnchor="middle">t: share of the second model in (1 − t)·first + t·second</text>
      <line x1={56} x2={56} y1={20} y2={250} stroke={hue.axis} />
      <line x1={56} x2={376} y1={250} y2={250} stroke={hue.axis} />
      <text x={64} y={16}>mean validation accuracy</text>
      {Object.entries(PATH_STYLE).map(([k, st]) => <polyline key={k} fill="none" stroke={st.tone} strokeWidth="2.6" strokeDasharray={st.dash}
        points={p[k].val_mean_accuracy.map((v, i) => `${x(p.t[i])},${y(v)}`).join(' ')} />)}
    </Graph>
    <ul className="mm-key">
      {Object.values(PATH_STYLE).map(st => <li key={st.name}><svg width="2.4em" height="0.8em" viewBox="0 0 40 10" aria-hidden="true"><line x1="0" x2="40" y1="5" y2="5" stroke={st.tone} strokeWidth="3" strokeDasharray={st.dash} /></svg> {st.name}</li>)}
    </ul>
  </Figure>;
}

const ramp = ['#1a1424', '#3b2453', '#6b3a7d', '#9f4a83', '#d9677a', '#f59b74', '#f9d79b'];
const LOW = 0.4;
function heat(v) {
  const t = Math.max(0, Math.min(1, (v - LOW) / (1 - LOW))) * (ramp.length - 1), i = Math.min(ramp.length - 2, Math.floor(t)), f = t - i;
  const c = (h, k) => parseInt(h.slice(k, k + 2), 16);
  const mix = k => Math.round(c(ramp[i], k) + f * (c(ramp[i + 1], k) - c(ramp[i], k))).toString(16).padStart(2, '0');
  return `#${mix(1)}${mix(3)}${mix(5)}`;
}

/** Lab: measured validation accuracy over the plane base + a·τA + b·τB. */
export function MmPlane() {
  const { coords, val_accuracy: acc } = results.plane;
  const [domain, setDomain] = useState('mean');
  const [lam, setLam] = useState(0.5);
  const n = coords.length, cell = 19, x0 = 58, y0 = 34;
  const value = (d, i, j) => (d === 'mean' ? DOMAINS.reduce((s, k) => s + acc[k][j][i], 0) / 3 : acc[d][j][i]);
  const idx = c => coords.findIndex(v => Math.abs(v - c) < 1e-9);
  const cx = a => x0 + (idx(a) + 0.5) * cell, cy = b => y0 + (n - idx(b) - 0.5) * cell;
  const k = idx(lam);
  const marks = [[0, 0, hue.base], [1, 0, hue.A], [0, 1, hue.B], [0.5, 0.5, hue.merge]];
  return <Figure id="plane" caption={<>Colour shows validation accuracy (0.4 or below in the darkest colour) at each of 17 × 17 points of the plane, from the programme&apos;s run (a and b step by 0.125). The point (a, b) is θ<sub>base</sub> + aτ<sub>A</sub> + bτ<sub>B</sub>; the dashed diagonal a = b holds every task-arithmetic merge θ<sub>base</sub> + λ(τ<sub>A</sub> + τ<sub>B</sub>).</>}>
    <Graph label="Heat map of validation accuracy over the plane spanned by the two task vectors" width={400} height={452}>
      {Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) =>
        <rect key={`${i}-${j}`} x={x0 + i * cell} y={y0 + (n - 1 - j) * cell} width={cell} height={cell} fill={heat(value(domain, i, j))} />))}
      <line x1={cx(-0.5)} y1={cy(-0.5)} x2={cx(1.5)} y2={cy(1.5)} stroke="#ffffff" strokeOpacity="0.5" strokeDasharray="4 4" />
      {marks.map(([a, b, tone]) => <circle key={`${a}${b}`} cx={cx(a)} cy={cy(b)} r="6.5" fill="none" stroke={tone} strokeWidth="3" />)}
      <rect x={cx(lam) - cell / 2} y={cy(lam) - cell / 2} width={cell} height={cell} fill="none" stroke="#ffffff" strokeWidth="2.5" />
      {[-0.5, 0, 0.5, 1, 1.5].map(v => <g key={v}>
        <text x={cx(v)} y={y0 + n * cell + 20} textAnchor="middle">{String(v).replace('-', '−')}</text>
        <text x={x0 - 8} y={cy(v) + 5} textAnchor="end">{String(v).replace('-', '−')}</text>
      </g>)}
      <text x={x0 + (n * cell) / 2} y={y0 + n * cell + 42} textAnchor="middle">a (rightward): amount of τ<S>A</S> added</text>
      <text x={4} y={18}>b (upward): amount of τ<S>B</S> added</text>
      {Array.from({ length: 40 }, (_, i) => <rect key={i} x={x0 + i * 8} y={412} width="8.5" height="10" fill={heat(LOW + (1 - LOW) * i / 39)} />)}
      <text x={x0 + 4} y={438} textAnchor="middle">≤ 0.4</text>
      <text x={x0 + 160} y={438} textAnchor="middle">0.7</text>
      <text x={x0 + 320} y={438} textAnchor="middle">1</text>
    </Graph>
    <ul className="mm-key">
      <li><span className="mm-ring" style={{ borderColor: hue.base }} /> base (0, 0)</li>
      <li><span className="mm-ring" style={{ borderColor: hue.A }} /> fine-tune A (1, 0)</li>
      <li><span className="mm-ring" style={{ borderColor: hue.B }} /> fine-tune B (0, 1)</li>
      <li><span className="mm-ring" style={{ borderColor: hue.merge }} /> average (0.5, 0.5)</li>
      <li><span className="mm-square" /> selected point (λ, λ)</li>
    </ul>
    <Controls reset={() => { setDomain('mean'); setLam(0.5); }}>
      <Choice legend="Colour by validation accuracy on" value={domain} onChange={setDomain}
        options={[['mean', 'mean of three'], ['upright', 'upright'], ['rotated', 'rotated'], ['inverted', 'inverted']]} />
      <Range label="λ on the diagonal" value={lam} min={-0.5} max={1.5} step={0.125} onChange={setLam} display={v => v.toFixed(3)} />
    </Controls>
    <p className="mm-readout" aria-live="polite">At base + {lam.toFixed(3)}·(τ<sub>A</sub> + τ<sub>B</sub>): upright <b>{fix(value('upright', k, k))}</b>, rotated <b>{fix(value('rotated', k, k))}</b>, inverted <b>{fix(value('inverted', k, k))}</b>, mean <b>{fix(value('mean', k, k))}</b>.</p>
  </Figure>;
}

/** Measured greedy-soup trajectory on the rotated domain. */
export function MmSoup() {
  const s = results.soups, h = s.greedy_history;
  const x = i => 70 + i * 42, y = v => 270 - (v - 0.6) * 600;
  let current = null;
  const line = h.map((r, i) => { if (r.kept) current = r.soup_val_if_added; return [x(i), y(current)]; });
  return <Figure id="soup" caption={<>Ingredients are sorted by their own validation accuracy, then each is tried in turn. A filled violet dot means the average including it scored at least as well as the soup so far, so it stays in; a hollow rose dot is a rejected trial. The greedy soup kept {s.greedy_size} of {h.length}. Averaging all eight with equal weights instead scored {fix(s.uniform_test)} on the rotated test images.</>}>
    <Graph label="Greedy soup: each ingredient's own validation accuracy and the soup's accuracy if it is added" width={400} height={344}>
      {[0.6, 0.7, 0.8, 0.9, 1].map(v => <g key={v}>
        <line x1={56} x2={394} y1={y(v)} y2={y(v)} stroke="#3a3d49" />
        <text x={48} y={y(v) + 5} textAnchor="end">{v.toFixed(1)}</text>
      </g>)}
      <text x={56} y={16}>rotated validation accuracy</text>
      <polyline points={line.map(p => p.join(',')).join(' ')} fill="none" stroke={hue.merge} strokeWidth="2.2" />
      {h.map((r, i) => <g key={i}>
        <circle cx={x(i)} cy={y(r.own_val)} r="5" fill={hue.A} />
        <circle cx={x(i)} cy={y(r.soup_val_if_added)} r="6" fill={r.kept ? hue.merge : 'none'} stroke={r.kept ? hue.merge : hue.B} strokeWidth="2.4" />
        <text x={x(i)} y={294} textAnchor="middle">{i + 1}</text>
        <text x={x(i)} y={314} textAnchor="middle" fill={r.kept ? hue.merge : hue.muted}>{r.kept ? 'in' : 'out'}</text>
      </g>)}
      <text x={48} y={294} textAnchor="end">try</text>
      <text x={232} y={336} textAnchor="middle">blue dot: ingredient alone · line: soup so far</text>
    </Graph>
    <Table label="Greedy soup ingredients in the order tried" headers={['try', 'recipe', 'alone (val)', 'soup if added (val)', 'kept']}
      rows={h.map((r, i) => [i + 1, r.recipe, fix(r.own_val), fix(r.soup_val_if_added), r.kept ? 'yes' : 'no'])} />
  </Figure>;
}

const MODEL_ORDER = ['base', 'fine-tune A (rotated)', 'fine-tune B (inverted)', 'average', 'task arithmetic', 'TIES', 'DARE + TIES', 'SLERP'];

/** Measured test accuracy per domain for every model and merge. */
export function MmResults() {
  const m = results.models, x = v => 180 + 200 * v, row = 42;
  return <Figure id="results" caption="Test accuracy on each domain, measured once after each merge's setting was chosen on validation images. The faint vertical lines mark the base model's accuracy on each domain.">
    <Graph label="Grouped bars: test accuracy per domain for base, fine-tunes and merges" width={400} height={MODEL_ORDER.length * row + 60}>
      {DOMAINS.map((d, i) => <text key={d} x={180 + i * 72} y={16} fill={domainHue[d]}>{d}</text>)}
      {DOMAINS.map(d => <line key={d} x1={x(m.base.test[d])} x2={x(m.base.test[d])} y1={26} y2={30 + MODEL_ORDER.length * row} stroke={domainHue[d]} strokeOpacity="0.45" strokeDasharray="3 4" />)}
      {MODEL_ORDER.map((name, r) => <g key={name}>
        <text x={172} y={30 + r * row + 22} textAnchor="end" fill={r < 3 ? (r === 0 ? hue.base : r === 1 ? hue.A : hue.B) : hue.merge}>{name}</text>
        {DOMAINS.map((d, i) => <rect key={d} x={180} y={30 + r * row + 4 + i * 11} width={200 * m[name].test[d]} height={9} fill={domainHue[d]} />)}
      </g>)}
      <line x1={180} x2={180} y1={26} y2={30 + MODEL_ORDER.length * row} stroke={hue.axis} />
      {[0, 0.5, 1].map(v => <text key={v} x={x(v)} y={50 + MODEL_ORDER.length * row} textAnchor="middle">{v}</text>)}
    </Graph>
    <Table label="Test accuracy by domain" headers={['model', 'setting (chosen on validation)', 'upright', 'rotated', 'inverted']}
      rows={MODEL_ORDER.map(name => [name, m[name].setting || '—', fix(m[name].test.upright), fix(m[name].test.rotated), fix(m[name].test.inverted)])} />
  </Figure>;
}

/** LoRA: a frozen weight plus a low-rank product, and what happens when two adapters are combined. */
export function MmLora() {
  return <Figure id="lora" caption="Upper row: a LoRA adapter on one 256 × 256 layer is a 256 × 4 matrix times a 4 × 256 matrix; their product is a full-size update of rank at most 4, which can be added into the frozen weight. Lower row: adding the two products gives an update of rank at most 8 that applies each adapter exactly; averaging the factors first multiplies mixed pairs and creates two cross terms that neither adapter learned.">
    <Graph label="LoRA shapes: frozen weight W, factors B and A, their product, and two ways to combine two adapters" width={400} height={360}>
      <rect x={8} y={30} width={96} height={96} fill={`${hue.base}22`} stroke={hue.base} />
      <text x={56} y={146} textAnchor="middle" fill={hue.base}>W, frozen</text>
      <text x={56} y={20} textAnchor="middle">256 × 256</text>
      <text x={122} y={84} textAnchor="middle">+</text>
      <rect x={140} y={30} width={10} height={96} fill={`${hue.A}33`} stroke={hue.A} />
      <text x={145} y={146} textAnchor="middle" fill={hue.A}>B</text>
      <text x={145} y={20} textAnchor="middle">256 × 4</text>
      <rect x={160} y={58} width={96} height={10} fill={`${hue.A}33`} stroke={hue.A} />
      <text x={208} y={88} textAnchor="middle" fill={hue.A}>A: 4 × 256</text>
      <text x={274} y={84} textAnchor="middle">=</text>
      <rect x={292} y={30} width={96} height={96} fill={`${hue.A}22`} stroke={hue.A} strokeDasharray="5 4" />
      <text x={340} y={146} textAnchor="middle" fill={hue.A}>ΔW = (α/r)·BA</text>
      <text x={340} y={20} textAnchor="middle">rank ≤ 4</text>
      <line x1={8} x2={392} y1={172} y2={172} stroke="#3a3d49" />
      <rect x={8} y={200} width={70} height={70} fill={`${hue.A}22`} stroke={hue.A} />
      <text x={43} y={290} textAnchor="middle" fill={hue.A}>ΔW<S>A</S></text>
      <text x={92} y={240} textAnchor="middle">+</text>
      <rect x={106} y={200} width={70} height={70} fill={`${hue.B}22`} stroke={hue.B} />
      <text x={141} y={290} textAnchor="middle" fill={hue.B}>ΔW<S>B</S></text>
      <text x={141} y={316} textAnchor="middle">sum: rank ≤ 8,</text>
      <text x={141} y={336} textAnchor="middle">each update exact</text>
      <line x1={200} x2={200} y1={190} y2={350} stroke="#3a3d49" />
      <rect x={222} y={200} width={70} height={70} fill={`${hue.merge}22`} stroke={hue.merge} />
      <text x={257} y={290} textAnchor="middle" fill={hue.merge}>B̄ Ā</text>
      <text x={302} y={240}>= ¼(B<S>A</S>A<S>A</S></text>
      <text x={302} y={262}>+ B<S>B</S>A<S>B</S></text>
      <text x={302} y={284}>+ B<S>A</S>A<S>B</S></text>
      <text x={302} y={306}>+ B<S>B</S>A<S>A</S>)</text>
      <text x={296} y={336} textAnchor="middle">factors averaged first</text>
    </Graph>
  </Figure>;
}
