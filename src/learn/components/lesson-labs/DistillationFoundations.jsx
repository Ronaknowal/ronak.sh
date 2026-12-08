import { useState } from 'react';
import { colors, sum, softmax, kl, entropy, loss, update, categorical, teacherLogits,
  studentLogits, family, restrictedTeacher, teacherRows } from '../../data/distillation-models.js';
import { Figure, Controls, Range, Check, Select, Table, Bars, Pair, Arrow, Tree, Curve, Drawing, ArrowLine, Box, fmt, vec } from './DistillationShared.jsx';

const EVENTS = ['A', 'B', 'C', 'D'];

function ResidualBlock({ color, label }) {
  return <Drawing size={[320, 180]} label={`${label}: Pythia parallel residual block. The same input x feeds a first normalization and attention, a second normalization and feedforward network, and an identity branch. The three outputs are added.`}>
    <path d="M18 80H268M18 80V30H55M228 30H280V68M18 80V124H55M228 124H280V92" stroke={color} fill="none" strokeWidth="1.5" />
    <path d="M292 80H305" stroke={color} strokeWidth="1.5" />
    <rect x="55" y="14" width="173" height="32" fill="#1c1f25" stroke={color} strokeWidth="1.5" />
    <rect x="55" y="108" width="173" height="32" fill="#1c1f25" stroke={color} strokeWidth="1.5" />
    <text x="141" y="36" textAnchor="middle">LN₁ → Attention</text>
    <text x="141" y="130" textAnchor="middle">LN₂ → Feedforward</text>
    <text x="141" y="70" textAnchor="middle">identity x</text>
    <circle cx="280" cy="80" r="12" fill="#1c1f25" stroke={color} strokeWidth="1.5" />
    <path d="M274 80H286M280 74V86" stroke="#e2e5ec" strokeWidth="2" />
    <text x="160" y="171" textAnchor="middle">same x; all output widths 128</text>
  </Drawing>;
}
function Decoder({ teacher = false }) {
  const color = teacher ? colors.teacher : colors.student;
  const indices = teacher ? [0, 1, 2, 3, 4, 5] : [0, 2, 4];
  const who = teacher ? 'Teacher' : 'Student';
  return <div className="distill-stack" style={{ '--role': color }}>
    <p style={{ color }}>{teacher ? 'Teacher θ — frozen' : 'Student φ — trainable'}</p>
    <div className="distill-vector"><span>prefix token IDs</span></div><Arrow>↓ lookup</Arrow>
    <div className="distill-layer">Embedding table<small>50,304 rows × 128 coordinates</small></div>
    {indices.map((index, position) => <div className="distill-layer" key={index}>
      <span>Block {position}{teacher ? '' : ` (copied base block ${index})`}{position ? ' — same wiring as block 0' : ''}</span>
      {position === 0 && <ResidualBlock color={color} label={`${who} block 0`} />}
    </div>)}
    <div className="distill-layer">Final normalization → vocabulary head<small>128 coordinates → 50,304 logits</small></div>
    <div className="distill-vector">{['z₀', 'z₁', '…', 'z₅₀₃₀₃'].map(value => <span key={value}>{value}</span>)}</div>
    <p>{teacher ? 'Stop gradient: teacher values supply a target.' : 'Loss derivatives update only the student parameters.'}</p>
  </div>;
}
export function DistillNetworks() {
  return <Figure id="D01" caption="Actual dimensions and parallel residual wiring of the pinned Pythia model: x + Attention(LN₁(x)) + FFN(LN₂(x)). Block 0 is drawn in full; every other block has the same wiring. Vocabulary logits are symbolic coordinates, not model outputs.">
    <div className="distill-tree-pair"><Decoder teacher /><Decoder /></div>
  </Figure>;
}
export function DistillDeployment() {
  const [training, setTraining] = useState(true);
  return <Figure id="D02" caption="A constructed four-event student forward stays identical when the teacher and training loss are removed. Deployment changes the computation that is needed, not the saved student weights.">
    <Drawing size={[360, 210]} label={training ? 'Training graph: the prefix feeds the trainable student and the frozen teacher; both distributions enter the KL loss, and the backward derivative reaches only the student.' : 'Deployment graph: the prefix feeds only the student, which produces p. No teacher, loss or backward edge.'}>
      <Box x={10} y={82} w={80} h={34} lines="prefix" />
      <ArrowLine x1={90} y1={92} x2={128} y2={46} color={colors.fixed} />
      <Box x={130} y={22} w={124} h={36} lines="student φ" stroke={colors.student} />
      <text x="264" y="45">p</text>
      {training && <g>
        <ArrowLine x1={90} y1={106} x2={128} y2={150} color={colors.fixed} />
        <Box x={130} y={140} w={124} h={36} lines="teacher θ" stroke={colors.teacher} />
        <text x="192" y="200" textAnchor="middle" style={{ fill: colors.teacher }}>no derivative</text>
        <text x="264" y="163">q</text>
        <ArrowLine x1={280} y1={46} x2={312} y2={80} color={colors.student} />
        <ArrowLine x1={280} y1={156} x2={312} y2={120} color={colors.teacher} />
        <Box x={292} y={82} w={60} h={36} lines="KL" stroke={colors.target} />
        <path d="M340 82V12H192V18" stroke={colors.target} fill="none" strokeWidth="2" strokeDasharray="5 4" />
        <path d="M187 14L192 22L197 14Z" fill={colors.target} />
      </g>}
    </Drawing>
    <div className="distill-key"><span style={{ color: colors.student }}>student (trainable)</span><span style={{ color: colors.teacher }}>teacher (frozen)</span>
      <span style={{ color: colors.target }}>╍ backward derivative, student only</span></div>
    <Controls><Check label="Training graph (off = deployment)" checked={training} onChange={setTraining} /></Controls>
    <p>Same prefix → student logits {vec(studentLogits)}</p>
    <Bars title="Student forward p" values={softmax(studentLogits)} color={colors.student} />
    {training ? <><Bars title="Frozen teacher q (training only)" values={softmax(teacherLogits)} color={colors.teacher} />
      <p>KL(q ‖ p) = {fmt(kl(softmax(teacherLogits), softmax(studentLogits)))} nats. Teacher parameter derivative: none.</p></>
      : <p>Deployment: no teacher call, no loss and no derivative. The student output above is unchanged.</p>}
  </Figure>;
}
export function DistillSignals() {
  const [logit, setLogit] = useState(2);
  const [rule, setRule] = useState('argmax');
  const [uniform, setUniform] = useState(.7);
  const q = softmax([logit, 0, -1, -3]);
  const index = rule === 'argmax' ? q.indexOf(Math.max(...q)) : categorical(q, uniform);
  return <Figure id="D03" caption="A selected token keeps its identity but discards the other masses. The sample uses the shown uniform through cumulative probabilities; it is not a second soft target.">
    <Pair><Bars title="Complete teacher distribution" values={q} color={colors.teacher} /><Bars title={`${rule === 'argmax' ? 'Greedy' : 'Sampled'} hard target`} values={q.map((_, j) => +(j === index))} color={colors.teacher} /></Pair>
    <Controls reset={() => { setLogit(2); setRule('argmax'); setUniform(.7); }}>
      <Range label="Teacher logit A" min={-3} max={4} value={logit} onChange={setLogit} />
      <Select label="Projection rule" value={rule} options={[['argmax', 'Argmax'], ['sample', 'CDF sample']]} onChange={setRule} />
      <Range label="Sampling uniform" min={0} max={.999} step={.001} value={uniform} onChange={setUniform} />
    </Controls><p>Selected event {EVENTS[index]}; its teacher mass is {fmt(q[index])}. A uniform inside the same CDF interval leaves the sampled identity unchanged.</p>
  </Figure>;
}
export function DistillCompletion() {
  const [uniform, setUniform] = useState(.6);
  const leaf = teacherRows[0].flatMap((mass, index) => teacherRows[index + 1].map(value => mass * value));
  const chosen = categorical(leaf, uniform);
  return <Figure id="D04" caption="A whole completion follows a path through conditional rows. Its leaf probability is the product of the two edge probabilities; copying its text does not keep the unselected conditional distributions.">
    <Tree rows={teacherRows} title="Teacher's two-token text distribution" selected={chosen} />
    <Controls reset={() => setUniform(.6)}><Range label="Uniform selecting one leaf" value={uniform} min={0} max={.999} step={.001} onChange={setUniform} /></Controls>
    <p>Copied completion: <strong>{['A A', 'A B', 'B A', 'B B'][chosen]}</strong>. Leaf mass {fmt(leaf[chosen])}; each edge stays visible above.</p>
  </Figure>;
}
export function DistillDivergence() {
  const [first, setFirst] = useState(Math.log(.4));
  const [equal, setEqual] = useState(false);
  const q = [.6, .2, .15, .05];
  const p = equal ? q : softmax([first, Math.log(.3), Math.log(.2), Math.log(.1)]);
  return <Figure id="D05" caption="Each row names the same event on both sides. A negative individual KL contribution is allowed; their complete sum is nonnegative. Entropy depends on q, while changing p changes cross-entropy.">
    <Pair><Bars title="Teacher q" values={q} color={colors.teacher} /><Bars title="Student p" values={p} color={colors.student} /></Pair>
    <Controls reset={() => { setFirst(Math.log(.4)); setEqual(false); }}>
      <Range label="Student logit A" min={-4} max={2} step={.01} value={first} onChange={setFirst} />
      <Check label="Match p exactly to q (zero KL)" checked={equal} onChange={setEqual} />
    </Controls>
    <p>Entropy {fmt(entropy(q))}; cross-entropy {fmt(entropy(q) + kl(q, p))}; KL {fmt(kl(q, p))}.</p>
    <Table label="Contributions in nats" digits={4} headers={['event', 'q', 'p', '−q log q', '−q log p', 'q log(q/p)']}
      rows={q.map((mass, j) => [EVENTS[j], mass, p[j], -mass * Math.log(mass), -mass * Math.log(p[j]), mass * Math.log(mass / p[j])])} />
  </Figure>;
}
export function DistillVocabulary() {
  const [swap, setSwap] = useState(true);
  const [correct, setCorrect] = useState(false);
  const [segmented, setSegmented] = useState(false);
  const permutation = swap ? [1, 0, 2, 3] : [0, 1, 2, 3];
  const q = [.6, .2, .15, .05];
  const raw = permutation.map(index => q[index]);
  const p = correct ? q : raw;
  return <Figure id="D06" caption="Event identity follows the labelled token, not its numeric array index. A permutation can be undone; different token segmentation is not repaired by pretending that an equally wide vector has the same events.">
    {segmented ? <Drawing size={[360, 240]} label="Teacher token A and student tokens A1 followed by A2 encode the same string with different next-token events; direct categorical KL is unavailable">
      <text x="10" y="24">Teacher next event</text>
      <Box x={10} y={36} w={80} h={38} lines="A" stroke={colors.teacher} />
      <text x="10" y="110">Student token sequence</text>
      <Box x={10} y={122} w={70} h={38} lines="A₁" stroke={colors.student} />
      <Box x={150} y={122} w={70} h={38} lines="A₂" stroke={colors.student} />
      <text x="115" y="134" textAnchor="middle">then</text>
      <ArrowLine x1={82} y1={148} x2={147} y2={148} />
      <text x="10" y="196">same text, different token boundaries</text>
      <text x="10" y="226" style={{ fill: colors.blocked }}>× no one-to-one event mapping</text>
    </Drawing> : <Drawing size={[360, 240]} label={`Four token identities between teacher IDs and ${swap ? 'swapped ' : ''}student IDs`}>
      <text x="10" y="24">Teacher ID</text><text x="350" y="24" textAnchor="end">Student ID</text>
      {q.map((value, j) => {
        const to = permutation.indexOf(j);
        return <g key={j}>
          <path d={`M76 ${66 + j * 46}L284 ${66 + to * 46}`} stroke={colors.fixed} strokeWidth="2" />
          <circle cx="76" cy={66 + j * 46} r="4" fill={colors.teacher} /><circle cx="284" cy={66 + to * 46} r="4" fill={colors.student} />
          <text x="18" y={72 + j * 46}>{j}: {EVENTS[j]}</text>
          <text x="342" y={72 + to * 46} textAnchor="end">{to}: {EVENTS[j]}</text>
        </g>;
      })}
    </Drawing>}
    <Controls><Check label="Swap student IDs 0 and 1" checked={swap} onChange={setSwap} />
      <Check label="Reindex by the token identity" checked={correct} onChange={setCorrect} />
      <Check label="Student instead splits A into two tokens" checked={segmented} onChange={setSegmented} /></Controls>
    <p>{segmented ? 'Direct per-token KL is unavailable: no one-to-one event mapping. Transfer the literal text and retokenize it instead.'
      : `Compared p = ${vec(p)}; computed KL = ${fmt(kl(q, p))} nats. ${correct || !swap ? 'Events and masses now agree.' : 'Equal vector width hid an event mismatch.'}`}</p>
  </Figure>;
}
export function DistillTemperature() {
  const [temperature, setTemperature] = useState(1);
  const [ties, setTies] = useState(false);
  const [shift, setShift] = useState(0);
  const teacher = (ties ? [2, 2, -1, -3] : teacherLogits).map(value => value + shift);
  const probabilityLabel = value => value > 0 && value < .00001 ? value.toExponential(2).replace('-', '−') : fmt(value);
  return <Figure id="D07" caption="Division by the same positive temperature precedes normalization. A shared logit offset cancels; tied largest logits keep split mass as temperature becomes small. Tiny positive probabilities use scientific notation: 3.07e−6 means 0.00000307.">
    <Pair><Bars title="Teacher qT" format={probabilityLabel} values={softmax(teacher, temperature)} color={colors.teacher} /><Bars title="Student pT" format={probabilityLabel} values={softmax(studentLogits, temperature)} color={colors.student} /></Pair>
    <Controls reset={() => { setTemperature(1); setTies(false); setShift(0); }}>
      <Range label="Temperature T" value={temperature} min={.25} max={8} step={.25} onChange={setTemperature} />
      <Range label="Shared teacher logit shift" value={shift} min={-4} max={4} onChange={setShift} />
      <Check label="Tie teacher maxima A and B" checked={ties} onChange={setTies} /></Controls>
    <Table label="Teacher logit z, z/T and qT" digits={4} headers={['event', 'teacher logit', 'logit/T', 'qT']}
      rows={teacher.map((value, j) => [EVENTS[j], value, value / temperature, probabilityLabel(softmax(teacher, temperature)[j])])} />
  </Figure>;
}
export function DistillUpdate() {
  const [temperature, setTemperature] = useState(2);
  const [rate, setRate] = useState(.2);
  const [scaled, setScaled] = useState(true);
  const [equal, setEqual] = useState(false);
  const result = update(temperature, rate, scaled, equal);
  const px = value => 44 + 50 * (Math.max(-3.5, Math.min(2.5, value)) + 3.5);
  return <Figure id="D08" caption="Each bar joins a student logit before (open dot) and after (filled dot) one step of −η times its derivative, with all events coupled by softmax. The teacher receives no derivative. The displayed objective uses the same temperature and scale before and after the step.">
    <Drawing size={[360, 236]} label="Student logit update vectors">
      {[-3, -2, -1, 0, 1, 2].map(tick => <g key={tick}><path d={`M${px(tick)} 14V184`} stroke="#2c3038" />
        <text x={px(tick)} y="200" textAnchor="middle">{fmt(tick)}</text></g>)}
      {result.z.map((value, j) => <g key={j}>
        <text x="12" y={40 + j * 44}>{EVENTS[j]}</text>
        <path d={`M44 ${34 + j * 44}H344`} stroke="#4a4f5a" />
        <path d={`M${px(value)} ${34 + j * 44}H${px(result.next[j])}`} stroke={colors.student} strokeWidth="4" />
        <circle cx={px(value)} cy={34 + j * 44} r="5" fill="#17191e" stroke={colors.student} strokeWidth="2" />
        <circle cx={px(result.next[j])} cy={34 + j * 44} r="5" fill={colors.student} />
      </g>)}
      <text x="194" y="228" textAnchor="middle">open = before, filled = after</text>
    </Drawing>
    <Table label="Exact one-step calculation: after z = before z − η × gradient" digits={4} headers={['event', 'before z', 'gradient', 'after z']}
      rows={result.z.map((value, j) => [EVENTS[j], value, result.g[j], result.next[j]])} />
    <Controls reset={() => { setTemperature(2); setRate(.2); setScaled(true); setEqual(false); }}>
      <Range label="Learning rate η" value={rate} min={0} max={.4} step={.01} onChange={setRate} />
      <Range label="Temperature" value={temperature} min={.25} max={8} step={.25} onChange={setTemperature} />
      <Check label="Multiply loss by T²" checked={scaled} onChange={setScaled} />
      <Check label="Student logits equal teacher" checked={equal} onChange={setEqual} /></Controls>
    <p>Loss {fmt(result.before)} → {fmt(result.after)} nats; gradient sum {fmt(sum(result.g))}. Rate zero or equal distributions produces no movement.</p>
  </Figure>;
}
export function DistillHighTemperature() {
  const [power, setPower] = useState(3);
  const t = 2 ** power;
  const center = values => values.map(value => value - sum(values) / values.length);
  const a = center(teacherLogits);
  const b = center(studentLogits);
  const limit = sum(a.map((value, j) => (value - b[j]) ** 2)) / 8;
  return <Figure id="D09" caption="Calculated values approach the centered-logit limit. These are evaluations of a finite equation, not measured language-model learning curves. The horizontal axis is log₂ T.">
    <Curve xLabel="log₂ T" yLabel="T² KL (nats)" maximum={1} vertical={power} series={[
      { name: 'T² KL', color: colors.student, values: Array.from({ length: 71 }, (_, j) => {
        const temperature = 2 ** (j / 10);
        return [j / 10, temperature ** 2 * kl(softmax(teacherLogits, temperature), softmax(studentLogits, temperature))];
      }) }, { name: 'asymptotic limit', color: colors.teacher, dash: '7 5', values: [[0, limit], [7, limit]] },
    ]} />
    <Controls reset={() => setPower(3)}><Range label="log₂ T" value={power} min={0} max={7} step={1} onChange={setPower} /></Controls>
    <p>T = {t}; scaled KL {fmt(t * t * kl(softmax(teacherLogits, t), softmax(studentLogits, t)))}; limit {fmt(limit)}.</p>
    <Table label="Centered coordinates" digits={4} headers={['event', 'teacher centered', 'student centered', 'squared gap / 8']}
      rows={a.map((value, j) => [EVENTS[j], value, b[j], (value - b[j]) ** 2 / 8])} />
  </Figure>;
}
const grid = Array.from({ length: 999 }, (_, index) => (index + 1) / 1000);
const reverseMinimum = grid.slice(0, 499).reduce((best, u) => kl(family(u), restrictedTeacher) < kl(family(best), restrictedTeacher) ? u : best, .5);
export function DistillConstraint() {
  const [u, setU] = useState(.5);
  const p = family(u);
  const point = values => [44 * values[0] + 180 * values[1] + 316 * values[2], 214 * (values[0] + values[2]) + 34 * values[1]];
  const path = grid.filter((_, index) => index % 5 === 0).map((value, index) => `${index ? 'L' : 'M'}${point(family(value)).join(' ')}`).join(' ');
  return <Figure id="D10" caption="Every point in the triangle is a three-event probability vector. The student can move only along its curved family. The teacher is off that curve; objective direction therefore changes the best available approximation.">
    <Drawing size={[360, 256]} label="Triangle corners correspond to pure A, B, C; student family curves between A and C below teacher q">
      <path d="M44 214L180 34L316 214Z" fill="none" stroke={colors.fixed} strokeWidth="1.5" />
      <path d={path} fill="none" stroke={colors.student} strokeWidth="2" />
      {[.5, reverseMinimum, 1 - reverseMinimum].map((value, j) => <circle key={value} cx={point(family(value))[0]} cy={point(family(value))[1]} r="11" fill="none" strokeWidth="2" stroke={j ? colors.target : '#ffffff'} />)}
      {[restrictedTeacher, p].map((values, index) => <circle key={index} cx={point(values)[0]} cy={point(values)[1]} r="6" fill={index ? colors.student : colors.teacher} />)}
      <text x="44" y="240" textAnchor="middle">A = 1</text><text x="180" y="24" textAnchor="middle">B = 1</text><text x="316" y="240" textAnchor="middle">C = 1</text>
    </Drawing>
    <div className="distill-key"><span style={{ color: colors.teacher }}>● teacher q</span><span style={{ color: colors.student }}>● student p(u) and its curve</span><span>○ white: forward optimum</span><span style={{ color: colors.target }}>○ reverse optima</span></div>
    <Controls reset={() => setU(.5)}><Range label="Student parameter u" value={u} min={.001} max={.999} step={.001} onChange={setU} /></Controls>
    <p>Forward KL {fmt(kl(restrictedTeacher, p))}; reverse KL {fmt(kl(p, restrictedTeacher))}. Grid minima: forward u = .5; reverse u ≈ {fmt(reverseMinimum, 3)} or {fmt(1 - reverseMinimum, 3)}.</p>
    <Pair><Bars title="Teacher q" values={restrictedTeacher} names={['A', 'B', 'C']} color={colors.teacher} /><Bars title="Student p(u)" values={p} names={['A', 'B', 'C']} color={colors.student} /></Pair>
  </Figure>;
}
export function DistillDirections() {
  const [beta, setBeta] = useState(.5);
  const [u, setU] = useState(.5);
  const [equal, setEqual] = useState(false);
  const p = equal ? restrictedTeacher : family(u);
  const nativeName = beta === 0 ? 'native endpoint: forward KL' : beta === 1 ? 'native endpoint: reverse KL' : `interior JSD β=${fmt(beta)}`;
  return <Figure id="D11" caption="The finite family exposes direction-dependent minima. TRL's endpoint replacements are explicit branches; the unnormalized interior JSD tends to zero as β approaches either endpoint, not to these endpoint KL values.">
    <Curve vertical={u} series={[
      { name: 'forward KL', color: colors.teacher, values: grid.filter((_, j) => j % 5 === 0).map(value => [value, kl(restrictedTeacher, family(value))]) },
      { name: 'reverse KL', color: colors.student, values: grid.filter((_, j) => j % 5 === 0).map(value => [value, kl(family(value), restrictedTeacher)]) },
      { name: nativeName, color: colors.target, dash: '7 5', values: grid.filter((_, j) => j % 5 === 0).map(value => [value, loss(restrictedTeacher, family(value), 'native', beta)]) },
    ]} />
    <Controls reset={() => { setBeta(.5); setU(.5); setEqual(false); }}>
      <Range label="u" value={u} min={.001} max={.999} step={.001} onChange={setU} />
      <Range label="Native divergence selector β" value={beta} min={0} max={1} step={.05} onChange={setBeta} />
      <Check label="Lift restriction and set p=q for readout" checked={equal} onChange={setEqual} /></Controls>
    <p>{equal ? 'Unrestricted null p=q (outside the plotted family):' : `At u=${fmt(u)}:`} forward {fmt(kl(restrictedTeacher, p))}; reverse {fmt(kl(p, restrictedTeacher))}; {nativeName} = {fmt(loss(restrictedTeacher, p, 'native', beta))} nats.</p>
  </Figure>;
}
