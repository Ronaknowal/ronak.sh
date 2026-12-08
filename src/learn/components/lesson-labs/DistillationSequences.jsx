import { useState } from 'react';
import { colors, sum, sequence, sampleSequence, categorical, kl } from '../../data/distillation-models.js';
import { Figure, Controls, Range, Check, Select, Table, Bars, Pair, Arrow, Tree, Drawing, ArrowLine, Box, fmt, vec } from './DistillationShared.jsx';

const LEAVES = ['AA', 'AB', 'BA', 'BB'];

export function DistillSequenceTree() {
  const [shift, setShift] = useState(0);
  const result = sequence(shift);
  return <Figure id="D12" caption="One changed first-position logit changes how often each second-position row is visited. Its two conditional rows keep the same values. Each leaf probability is the product of the labelled edges.">
    <div className="distill-tree-pair"><Tree rows={result.q} title="Teacher sequence q" /><Tree rows={result.p} title="Student sequence p" color={colors.student} /></div>
    <Controls reset={() => setShift(0)}><Range label="Student first-logit shift" value={shift} min={-2} max={2} onChange={setShift} /></Controls>
    <p>Leaf sums q={fmt(sum(result.qLeaf))}, p={fmt(sum(result.pLeaf))}; sequence CE {fmt(result.ce)} nats.</p>
    <Table label="Complete leaf events" digits={4} headers={['completion', 'q', 'p', '−q log p']}
      rows={result.qLeaf.map((mass, index) => [LEAVES[index], mass, result.pLeaf[index], -mass * Math.log(result.pLeaf[index])])} />
  </Figure>;
}
export function DistillSequenceSample() {
  const [uniform, setUniform] = useState(.5);
  const [n, setN] = useState(20);
  const [seed, setSeed] = useState(731);
  const [greedy, setGreedy] = useState(false);
  const result = sequence();
  const selected = categorical(result.qLeaf, uniform);
  const sampled = sampleSequence(n, seed, result.qLeaf, result.pLeaf);
  const mode = result.qLeaf.indexOf(Math.max(...result.qLeaf));
  const counts = greedy ? result.qLeaf.map((_, j) => j === mode ? n : 0) : sampled.counts;
  const mean = greedy ? -Math.log(result.pLeaf[mode]) : sampled.mean;
  return <Figure id="D13" caption="The highlighted leaf is one CDF selection. The separate deterministic seeded stream estimates the teacher expectation. Repeating the most likely leaf estimates a different selected-text target; one finite sample is not guaranteed to improve monotonically as its count grows.">
    <Tree rows={result.q} title="Teacher distribution, with one selected leaf" selected={selected} />
    <Controls reset={() => { setUniform(.5); setN(20); setSeed(731); setGreedy(false); }}>
      <Range label="One leaf's uniform" value={uniform} min={0} max={.999} step={.001} onChange={setUniform} />
      <Range label="Stream sample count" value={n} min={1} max={1000} step={1} onChange={setN} />
      <Range label="Stream seed" value={seed} min={1} max={1000} step={1} onChange={setSeed} />
      <Check label="Repeat the maximum-probability leaf instead" checked={greedy} onChange={setGreedy} /></Controls>
    <p>One selected leaf ({LEAVES[selected]}) loss: {fmt(-Math.log(result.pLeaf[selected]))}; stream mean {fmt(mean)}; exact teacher expectation {fmt(result.ce)} nats. Difference {fmt(mean - result.ce)}.</p>
    <Table label="Selected-text CE observations" digits={4} headers={['leaf', 'stream count', 'student −log p']}
      rows={counts.map((value, j) => [LEAVES[j], value, -Math.log(result.pLeaf[j])])} />
  </Figure>;
}
export function DistillResponseMask() {
  const [length, setLength] = useState(3);
  const [collision, setCollision] = useState(true);
  const tokens = ['BOS', ...Array.from({ length: length - 1 }, (_, j) => `prompt${j}`), 'answer', 'EOS', 'PAD'];
  const ids = tokens.map((value, j) => value === 'EOS' ? 0 : value === 'PAD' ? collision ? 0 : 99 : j + 1);
  const rowY = index => 40 + index * 40;
  return <Figure id="D14" caption="Each prediction row is one position before its target. Validity comes from the true response boundary and length; an EOS ID that equals pad storage must remain a real supervised target.">
    <Drawing size={[360, rowY(tokens.length) + 4]} label={`Prompt length ${length}; predictor ${length - 1} targets answer; predictor ${length} targets EOS; pad has no target loss`}>
      <text x="10" y="20">pos</text><text x="111" y="20" textAnchor="middle">token</text><text x="196" y="20" textAnchor="middle">ID</text><text x="276" y="20">target</text>
      {tokens.map((token, index) => {
        const target = index >= length && index < length + 2;
        const y = rowY(index);
        return <g key={index}>
          <text x="10" y={y + 6}>{index}</text>
          <rect x="52" y={y - 15} width="118" height="30" fill="#1c1f25" stroke={index < length ? colors.fixed : target ? colors.target : '#6b707a'} strokeWidth="1.5" strokeDasharray={token === 'PAD' ? '4 3' : undefined} />
          <text x="111" y={y + 6} textAnchor="middle">{token}</text>
          <text x="196" y={y + 6} textAnchor="middle">{ids[index]}</text>
          {target && <path d={`M232 ${y - 34}C252 ${y - 30} 252 ${y - 8} 238 ${y - 2}`} stroke={colors.target} fill="none" strokeWidth="2" />}
          {target && <path d={`M232 ${y}L242 ${y - 9}L244 ${y + 1}Z`} fill={colors.target} />}
          <text x="276" y={y + 6} style={{ fill: target ? colors.target : colors.fixed }}>{target ? 'loss ✓' : 'loss ×'}</text>
        </g>;
      })}
    </Drawing>
    <div className="distill-key"><span style={{ color: colors.target }}>↷ the row above predicts this target</span><span>dashed box: padding</span></div>
    <Controls reset={() => { setLength(3); setCollision(true); }}>
      <Range label="Prompt positions (including BOS)" value={length} min={2} max={6} step={1} onChange={setLength} />
      <Check label="EOS and PAD share storage ID 0" checked={collision} onChange={setCollision} /></Controls>
    <p>Two valid targets: answer and EOS. First response predictor index = {length - 1}. Prompt-target and padding loss derivatives are zero; their contextual activations can still affect later predictions.</p>
  </Figure>;
}
export function DistillReduction() {
  const [length, setLength] = useState(4);
  const [repeat, setRepeat] = useState(false);
  const a = [.2, .4];
  const b = Array.from({ length }, (_, j) => 1 + j * .2);
  const rows = repeat ? [a, b, b] : [a, b];
  const total = sum(rows.map(row => sum(row)));
  const targets = sum(rows.map(row => row.length));
  const mean = sum(rows.map(row => sum(row) / row.length)) / rows.length;
  return <Figure id="D15" caption="The visible cells are per-target losses in nats. Pooling gives every target equal weight; averaging row means gives every response equal weight. Duplicating a response changes its weight in both denominators.">
    {rows.map((row, j) => <div key={j}><p>Response {j + 1}</p><div className="distill-vector" style={{ '--role': colors.fixed }}>
      {row.map((value, index) => <span key={index}>{fmt(value)} nats</span>)}</div><Arrow>sum {fmt(sum(row))} ÷ {row.length} targets = {fmt(sum(row) / row.length)}</Arrow></div>)}
    <Controls reset={() => { setLength(4); setRepeat(false); }}>
      <Range label="Second response targets" value={length} min={2} max={8} step={1} onChange={setLength} />
      <Check label="Repeat the second response once" checked={repeat} onChange={setRepeat} /></Controls>
    <p>Pooled mean = {fmt(total)} nats / {targets} targets = {fmt(total / targets)} nats per target.</p>
    <p>Mean of response means = {fmt(mean)} nats per target. {length === 2 ? 'Equal lengths make the two reductions agree.' : 'The longer response receives more pooled weight.'}</p>
  </Figure>;
}
export function DistillPrefixWeights() {
  const [shift, setShift] = useState(0);
  const [source, setSource] = useState('student');
  const [direction, setDirection] = useState('forward');
  const result = sequence(shift);
  const weights = source === 'student' ? result.p[0] : result.q[0];
  const terms = result.p.slice(1).map((row, j) => direction === 'forward' ? kl(result.q[j + 1], row) : kl(row, result.q[j + 1]));
  const role = source === 'teacher' ? colors.teacher : colors.student;
  return <Figure id="D16" caption="Who visits a prefix and which direction compares its next-token distributions are independent choices. The node areas encode visitation mass, with exact numbers beside them. This local comparison keeps the selected visitation weights detached during its update.">
    <Drawing size={[360, 206]} label={`${source} visitation weights ${vec(weights)}`}>
      <path d="M180 28L118 46M180 28L242 46" stroke={role} fill="none" strokeWidth="2" />
      <text x="180" y="20" textAnchor="middle">same starting prefix</text>
      {weights.map((weight, j) => <g key={j}><circle cx={95 + j * 170} cy="128" r={Math.max(2, 48 * Math.sqrt(weight))} fill={source === 'teacher' ? '#1d3247' : '#3d3120'} stroke={role} strokeWidth="2" />
        <text x={95 + j * 170} y="66" textAnchor="middle">prefix {j === 0 ? 'A' : 'B'}</text>
        <text x={95 + j * 170} y="198" textAnchor="middle">mass {fmt(weight, 4)}</text></g>)}
    </Drawing>
    <Controls reset={() => { setShift(0); setSource('student'); setDirection('forward'); }}>
      <Range label="Student first-logit shift" value={shift} min={-2} max={2} onChange={setShift} />
      <Select label="Prefix source" value={source} options={[['teacher', 'Teacher visited'], ['student', 'Student visited']]} onChange={setSource} />
      <Select label="Local divergence" value={direction} options={[['forward', 'KL(q ‖ p)'], ['reverse', 'KL(p ‖ q)']]} onChange={setDirection} /></Controls>
    <p>Expected second-position divergence = {fmt(sum(weights.map((weight, j) => weight * terms[j])))} nats.</p>
    <Table label="Conditional comparisons at visited states" digits={4} headers={['prefix', 'weight', 'local divergence', 'weighted contribution']}
      rows={weights.map((weight, j) => [j === 0 ? 'A' : 'B', weight, terms[j], weight * terms[j]])} />
  </Figure>;
}
export function DistillVisitationGradient() {
  const [detach, setDetach] = useState(true);
  const [shift, setShift] = useState(0);
  const [equal, setEqual] = useState(false);
  const result = sequence(shift, equal);
  const gradient = detach ? result.detached : result.full;
  const back = detach ? colors.fixed : colors.target;
  return <Figure id="D17" caption="Forward values do not change when a probability is detached. The missing derivative is through the probability of reaching the next prefix; the local next-token loss still differentiates its student logits.">
    <Drawing size={[360, 344]} label={`Reverse-KL computation graph. ${detach ? 'The prefix probabilities are detached: no derivative flows back through them.' : 'The visitation derivative flows from the total back through the prefix probabilities to the first-position logits.'}`}>
      <Box x={10} y={10} w={160} h={50} lines={['first-position', 'logits']} stroke={colors.student} />
      <Box x={190} y={10} w={160} h={50} lines={['conditional', 'logits']} stroke={colors.student} />
      <Box x={10} y={100} w={160} h={50} lines={['prefix masses', 'p(A), p(B)']} />
      <Box x={190} y={100} w={160} h={50} lines={['local costs', 'C(A), C(B)']} />
      <Box x={10} y={194} w={110} h={40} lines="root KL" stroke={colors.target} />
      <Box x={40} y={290} w={280} h={44} lines="root KL + Σ mass × C" stroke={colors.target} />
      <ArrowLine x1={90} y1={60} x2={90} y2={99} color={colors.student} />
      <ArrowLine x1={270} y1={60} x2={270} y2={99} color={colors.student} />
      <ArrowLine x1={50} y1={150} x2={50} y2={193} color={colors.fixed} />
      <ArrowLine x1={70} y1={234} x2={70} y2={289} color={colors.fixed} />
      <ArrowLine x1={140} y1={150} x2={140} y2={289} color={colors.fixed} />
      <ArrowLine x1={300} y1={150} x2={300} y2={289} color={colors.fixed} />
      <path d="M180 290V80H150V66" stroke={back} fill="none" strokeWidth="2.5" strokeDasharray={detach ? '5 5' : undefined} />
      <path d="M144 68L150 58L156 68Z" fill={back} />
      {detach && <g stroke="#ffffff" strokeWidth="2.5"><line x1="172" y1="244" x2="188" y2="260" /><line x1="172" y1="260" x2="188" y2="244" /></g>}
    </Drawing>
    <div className="distill-key"><span style={{ color: back }}>{detach ? '╍ grey with ×: prefix probability detached, no visitation derivative' : '━ violet: visitation derivative reaches the first-position logits'}</span></div>
    <Controls reset={() => { setDetach(true); setShift(0); setEqual(false); }}>
      <Check label="Detach prefix probability in backward" checked={detach} onChange={setDetach} />
      <Range label="First-logit shift" value={shift} min={-2} max={2} onChange={setShift} />
      <Check label="Match both continuation rows (zero costs)" checked={equal} onChange={setEqual} /></Controls>
    <p>Same forward reverse KL = {fmt(result.reverse)} nats. Future cost = {fmt(result.future)}; costs A/B = {vec(result.local.slice(1))}.</p>
    <Table label="Student logit derivatives" headers={['row', 'selected derivative', 'full minus detached']}
      rows={gradient.map((row, j) => [['first', 'after A', 'after B'][j], vec(row), vec(j === 0 ? result.visitation : [0, 0])])} />
  </Figure>;
}
export function DistillStudentPrefix() {
  const [prefix, setPrefix] = useState('B');
  const result = sequence();
  const index = prefix === 'A' ? 1 : 2;
  return <Figure id="D18" caption="After the student chooses a token, both models receive exactly that resulting prefix. Teacher feedback is a full next-token row at this state; no teacher-written continuation is secretly substituted for the student's prefix.">
    <div className="distill-vector" style={{ '--role': colors.student }}><span>prompt</span><span>student token {prefix}</span><span>next position →</span></div>
    <Arrow>same literal prefix enters both decoders ↓</Arrow>
    <Controls><Select label="Student's sampled first token" value={prefix} options={[['A', 'A'], ['B', 'B']]} onChange={setPrefix} /></Controls>
    <Pair><Bars title={`Teacher after ${prefix}`} values={result.q[index]} names={['next A', 'next B']} color={colors.teacher} />
      <Bars title={`Student after ${prefix}`} values={result.p[index]} names={['next A', 'next B']} color={colors.student} /></Pair>
    <p>Local forward KL = {fmt(kl(result.q[index], result.p[index]))} nats. Feedback can teach this visited state even when it is less likely under the teacher; it does not guarantee a later correct answer.</p>
  </Figure>;
}
