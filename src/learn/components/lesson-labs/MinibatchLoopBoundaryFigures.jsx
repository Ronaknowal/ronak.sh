import { useState } from 'react';
import { FlowControls, FlowReadout } from './LessonFlow.jsx';
import { MbLab, MinibatchDrawing, MbOperand, MbOperation, MbArray, MbWire, MinibatchTable, mbColors } from './MinibatchLoopFlowFigures.jsx';
import { minibatchNumber as f, constructedDropout } from '../../data/minibatch-loop-flow-models.js';

export function MinibatchInfluenceDrawing() {
  const X = v => 120 + v * 440;
  return <><MinibatchDrawing label="Row coefficients share the same zero to one-half scale" width={400} height={350}>{() => <>
    {[['a', 1 / 3, 1 / 4], ['b', 1 / 3, 1 / 4], ['c', 1 / 3, 1 / 2]].map(([id, correct, wrong], i) => { const top = 20 + i * 96; return <g key={id}>
      <text x="8" y={top + 14}>Row {id}</text>
      <text x="8" y={top + 42} className="mb-small" style={{ fill: mbColors.credit }}>row mean</text>
      <rect x="120" y={top + 28} width={correct * 440} height="18" fill={mbColors.credit} /><text x={X(correct) + 8} y={top + 43} className="mb-small">1/3</text>
      <text x="8" y={top + 72} className="mb-small" style={{ fill: mbColors.value }}>chunk mean</text>
      <rect x="120" y={top + 58} width={wrong * 440} height="18" fill={mbColors.value} /><text x={X(wrong) + 8} y={top + 73} className="mb-small">{i === 2 ? '1/2' : '1/4'}</text>
    </g>; })}
    <path d="M120 310 H340 M120 310 v8 M230 310 v8 M340 310 v8" stroke="#aaa" fill="none" />
    <text x="120" y="340" textAnchor="middle" className="mb-small">0</text><text x="230" y="340" textAnchor="middle" className="mb-small">1/4</text><text x="340" y="340" textAnchor="middle" className="mb-small">1/2</text>
  </>}</MinibatchDrawing><MinibatchTable caption="Exact influence before differentiating" headers={['Row', 'Example mean', 'Equal chunk means']} rows={[['a', '1/3', '1/4'], ['b', '1/3', '1/4'], ['c', '1/3', '1/2']]} /></>;
}

export function MinibatchLifetimeDrawing() {
  return <MinibatchDrawing label="Fresh row values are released while parameter-sized stores survive" width={400} height={480} caption="Each dashed box holds one chunk's saved forward values; they can be released after that chunk's backward pass. The weight w, the optimizer memory v and the gradient slot G survive. Release concerns graph values; how the allocator reuses memory is a separate question.">{marker => <>
    <MbOperand x={8} y={35} label="Persistent w" value={0} role="parameter" width={170} /><MbOperand x={222} y={35} label="Optimizer v" value="not set" role="neutral" width={170} />
    <path d="M4 110 H396 V232 H4 Z" fill="none" stroke="#aaa" strokeDasharray="5 5" />
    <text x="12" y="134" className="mb-small">Chunk A: rows a, b</text>
    <MbArray x={12} y={178} label="predictions p" values={[0, 0]} cellWidth={80} small /><MbArray x={212} y={178} label="residuals r" values={[-2, 0]} cellWidth={80} small role="credit" />
    <MbWire marker={marker} d="M172 198 H210" />
    <path d="M4 252 H396 V374 H4 Z" fill="none" stroke="#aaa" strokeDasharray="5 5" />
    <text x="12" y="276" className="mb-small">Chunk B: row c</text>
    <MbArray x={12} y={320} label="prediction p" values={[0]} cellWidth={80} small /><MbArray x={212} y={320} label="residual r" values={[-1]} cellWidth={80} small role="credit" />
    <MbWire marker={marker} d="M88 340 H210" />
    <MbWire marker={marker} reverse d="M372 198 H388 V440 H292" />
    <MbWire marker={marker} reverse d="M252 360 V418" />
    <MbOperand x={110} y={420} label="" value={-5 / 3} role="credit" width={180} />
    <text x="8" y="474" className="mb-small" style={{ fill: mbColors.credit }}>G = −2/3 + (−1)</text>
  </>}</MinibatchDrawing>;
}

export function MinibatchLateMassDrawing() {
  return <MinibatchDrawing label="Raw numerator and actual mass are added separately before division" width={400} height={440} caption="Each rail is added across chunks; the division happens once, at the boundary. A chunk with zero local mass adds zero to both rails.">{marker => <>
    <MbArray x={8} y={40} label="Chunk raw sums" values={[-2, -3]} role="credit" cellWidth={90} /><MbArray x={212} y={40} label="Chunk row counts" values={[2, 1]} role="neutral" cellWidth={90} />
    <MbWire marker={marker} reverse d="M94 80 V118" /><MbOperation x={94} y={120} label="Σ" /><MbWire marker={marker} d="M298 80 V118" /><MbOperation x={298} y={120} label="Σ" />
    <MbWire marker={marker} reverse d="M94 160 V198" /><MbOperand x={8} y={200} label="Raw G" value={-5} role="credit" width={180} /><MbWire marker={marker} d="M298 160 V198" /><MbOperand x={212} y={200} label="Mass D" value={3} role="neutral" width={180} />
    <MbWire marker={marker} reverse d="M98 240 V310 H162" /><MbWire marker={marker} d="M302 240 V310 H238" /><MbOperation x={200} y={290} label="÷ D" />
    <MbWire marker={marker} reverse d="M200 330 V368" /><MbOperand x={110} y={370} label="" value={-5 / 3} role="credit" width={180} /><text x="110" y="432" className="mb-small" style={{ fill: mbColors.credit }}>Boundary g</text>
  </>}</MinibatchDrawing>;
}

export function MinibatchLoopDrawing() {
  const chunks = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10]];
  return <MinibatchDrawing label="Actual ten-row traversal has an eight-row group and two-row tail" width={420} height={400}>{marker => <>
    {chunks.map((rows, i) => <g key={i}><MbArray x={8} y={42 + i * 90} label={`Chunk ${i + 1}`} values={rows} role="input" cellWidth={44} /><MbWire marker={marker} reverse d={`M${4 + rows.length * 44} ${62 + i * 90} H198`} /><MbOperand x={200} y={42 + i * 90} label={`Loss sum ÷ ${i < 2 ? 8 : 2}`} value={`G += S/${i < 2 ? 8 : 2}`} role="credit" width={120} /></g>)}
    <path d="M328 42 h8 v130 h-8 M328 222 h8 v40 h-8" fill="none" stroke="#aaa" /><text x="342" y="113" className="mb-small">step 1</text><text x="342" y="248" className="mb-small">step 2</text>
    <MbOperand x={8} y={330} label="Epoch boundary" value="10 rows" role="neutral" width={190} /><MbOperand x={220} y={330} label="Update clock" value="2 steps, 3 calls" role="neutral" width={190} />
  </>}</MinibatchDrawing>;
}

export function MinibatchTargetDrawing() {
  return <MinibatchDrawing label="Two sequences expose eligible versus padded tensor slots" width={400} height={300}>{() => <>
    {[2, 6].map((count, i) => <g key={i}><text x="8" y={52 + i * 96}>{i ? 'B' : 'A'}</text>{Array.from({ length: 6 }, (_, j) => <g key={j}><rect x={36 + j * 58} y={25 + i * 96} width="52" height="40" fill="#090909" stroke={j < count ? mbColors.input : '#777'} strokeDasharray={j < count ? undefined : '4 4'} /><text x={62 + j * 58} y={51 + i * 96} textAnchor="middle" className="mb-small" style={j < count ? undefined : { fill: '#aaa' }}>{j < count ? '✓' : 'pad'}</text></g>)}<text x="36" y={88 + i * 96} className="mb-small">{count} targets; loss sum {i ? 18 : 2}</text></g>)}
    <text x="8" y="226">Token mean: (2+18)/(2+6) = 2.5</text><text x="8" y="258">Sequence mean: (2/2+18/6)/2 = 2</text><text x="8" y="290" className="mb-small">Dividing by all 12 slots counts padding.</text>
  </>}</MinibatchDrawing>;
}
export function MinibatchLossAlignmentDrawing() {
  return <div className="mb-scenes"><MinibatchDrawing label="Class-index weights supply actual eligible target mass" height={330}>{() => <>
    <MbArray x={8} y={35} label="Class-index targets" values={['0', '1', '1', 'ignore']} columns={2} role="input" cellWidth={142} /><MbArray x={8} y={175} label="Selected target weights" values={[1, 3, 3, 0]} columns={2} role="input" cellWidth={142} /><text x="8" y="315">Actual D = 1+3+3 = 7.</text>
  </>}</MinibatchDrawing><MinibatchDrawing label="Causal prediction positions align with the next labels" width={380} height={330}>{marker => <>
    <MbArray x={8} y={35} label="Supplied tokens" values={['BOS', 'cat', 'sat', 'pad']} role="input" cellWidth={92} /><MbArray x={8} y={180} label="" values={['→cat', '→sat', 'ignore', 'none']} cellWidth={92} small />
    {[0, 1].map(i => <MbWire key={i} marker={marker} d={`M${52 + i * 92} 178 V112 H${144 + i * 92} V77`} />)}<text x="8" y="250" className="mb-small">Prediction at each position</text><text x="8" y="294" className="mb-small">Two shifted labels supply mass.</text>
  </>}</MinibatchDrawing></div>;
}

export function MinibatchDropoutInvestigation() {
  const [mode, setMode] = useState('kept'), r = constructedDropout(mode);
  return <MbLab label="Inspect a stipulated realized dropout mask"><MinibatchDrawing label="Binary keep decisions multiply actual supplied activations" width={400} height={400}>{marker => <>
    <MbArray x={8} y={35} label="Supplied x" values={r.x} role="input" cellWidth={96} /><MbArray x={8} y={165} label={mode === 'disabled' ? 'No mask applied' : 'Keep mask (kept values × 2)'} values={mode === 'disabled' ? ['—', '—', '—', '—'] : r.mask} role="input" cellWidth={96} /><MbArray x={8} y={295} label="Downstream activations" values={r.activations} cellWidth={96} />
    {r.x.map((_, i) => <MbWire marker={marker} key={i} d={`M${54 + i * 96} 75 V133 M${54 + i * 96} 205 V263`} />)}<text x="8" y="385">Mean θ credit at θ = 1: {f(r.gradient)}</text>
  </>}</MinibatchDrawing><FlowControls>{[['kept', 'Keep rows 1 and 3'], ['complement', 'Keep rows 2 and 4'], ['disabled', 'Disable dropout']].map(([key, label]) => <button type="button" key={key} aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}</FlowControls><FlowReadout>Targets are [1, 0, 1, 0]; row derivatives are [{r.derivatives.map(v => f(v)).join(', ')}]. An aligned realized mask leaves this sum unchanged when physical boundaries move.</FlowReadout></MbLab>;
}

export function MinibatchRunningDrawing() {
  return <div className="mb-scenes">{[['Full batch: one forward', 0, 6, .6, '.9×0 + .1×6 = 0.6'], ['First pair: forward 1', 0, 1, .1, '.9×0 + .1×1 = 0.1'], ['Second pair: forward 2', .1, 11, 1.19, '.9×.1 + .1×11 = 1.19']].map(([title, old, mean, result, sum]) => <MinibatchDrawing key={title} label={`${title}: running mean transition`} width={400} height={470}>{marker => <>
    <text x="8" y="22">{title}</text>
    <MbOperand x={8} y={60} label="Old running mean" value={old} role="neutral" width={170} /><MbOperand x={222} y={60} label="Current mean" value={mean} width={170} />
    <MbWire marker={marker} d="M93 100 V143" /><MbOperation x={93} y={145} label="× 0.9" width={100} /><MbWire marker={marker} d="M307 100 V143" /><MbOperation x={307} y={145} label="× 0.1" width={100} />
    <MbWire marker={marker} d="M93 185 V223" /><MbOperand x={8} y={225} label="" value={.9 * old} role="neutral" width={170} /><MbWire marker={marker} d="M307 185 V223" /><MbOperand x={222} y={225} label="" value={.1 * mean} width={170} />
    <MbWire marker={marker} d="M93 265 V325 H162" /><MbWire marker={marker} d="M307 265 V325 H238" /><MbOperation x={200} y={305} label="+" />
    <MbWire marker={marker} d="M200 345 V383" /><MbOperand x={110} y={385} label="" value={result} width={180} /><text x="8" y="458" className="mb-small">New running mean: {sum}</text>
  </>}</MinibatchDrawing>)}</div>;
}

export function MinibatchCurvatureDrawing() {
  const points = Array.from({ length: 61 }, (_, i) => { const w = -.5 + i / 60; return [w, (.5 * (w - 2) ** 2 + .5 * (2 * w) ** 2 + .5 * (3 * w - 1) ** 2) / 3]; });
  const X = w => 60 + (w + .5) * 300, Y = l => 320 - l * 100;
  return <MinibatchDrawing label="Analytic scalar half-square objective has curvature fourteen thirds" width={400} height={390} caption="The derived quadratic is L(w) = (7/3)w² − (5/3)w + 5/6, so its second derivative is H = 14/3.">{() => <>
    <path d="M60 50 V320 H372" fill="none" stroke="#aaa" /><path d={points.map(([w, l], i) => `${i ? 'L' : 'M'}${X(w)} ${Y(l)}`).join(' ')} fill="none" stroke={mbColors.value} strokeWidth="3" />
    {[[-.5, '−.5'], [0, '0'], [.5, '.5']].map(([w, label]) => <g key={label}><path d={`M${X(w)} 320 v8`} stroke="#aaa" /><text x={X(w)} y="350" textAnchor="middle" className="mb-small">{label}</text></g>)}
    {[[0, '0'], [1, '1'], [2, '2']].map(([l, label]) => <g key={label}><path d={`M60 ${Y(l)} h-8`} stroke="#aaa" /><text x="44" y={Y(l) + 5} textAnchor="end" className="mb-small">{label}</text></g>)}
    <text x="8" y="28">Mean loss L(w)</text><text x="372" y="380" textAnchor="end">Weight w</text><circle cx={X(0)} cy={Y(5 / 6)} r="6" fill={mbColors.parameter} /><text x="222" y="216" className="mb-small">w = 0, L = 5/6</text>
  </>}</MinibatchDrawing>;
}

export function MinibatchClippingDrawing() {
  return <div className="mb-scenes"><MinibatchDrawing label="Sum first, then clip once" height={540}>{marker => <>
    <MbArray x={8} y={35} label="Same raw chunk credits" values={[3, -2.5]} role="credit" cellWidth={142} />
    <MbWire marker={marker} reverse d="M77 75 V140 H112" /><MbWire marker={marker} reverse d="M219 75 V140 H188" /><MbOperation x={150} y={120} label="+" />
    <MbWire marker={marker} reverse d="M150 160 V218" /><MbOperand x={60} y={220} label="" value={.5} role="credit" width={180} /><text x="248" y="246" className="mb-small" style={{ fill: mbColors.credit }}>sum</text>
    <MbWire marker={marker} reverse d="M150 260 V318" /><MbOperation x={150} y={320} label="clip |g| ≤ 1" width={230} />
    <MbWire marker={marker} reverse d="M150 360 V423" /><MbOperand x={60} y={425} label="" value={.5} role="credit" width={180} /><text x="8" y="520" className="mb-small">clip(3 − 2.5) = 0.5</text>
  </>}</MinibatchDrawing><MinibatchDrawing label="Clip each chunk first, then sum" height={565}>{marker => <>
    <MbArray x={8} y={35} label="Same raw chunk credits" values={[3, -2.5]} role="credit" cellWidth={142} />
    <MbWire marker={marker} reverse d="M77 75 V138" /><MbWire marker={marker} reverse d="M219 75 V138" /><MbOperation x={77} y={140} label="clip ±1" width={132} /><MbOperation x={219} y={140} label="clip ±1" width={132} />
    <MbWire marker={marker} reverse d="M77 180 V243" /><MbWire marker={marker} reverse d="M219 180 V243" /><MbOperand x={11} y={245} label="" value={1} role="credit" width={132} /><MbOperand x={153} y={245} label="" value={-1} role="credit" width={132} />
    <MbWire marker={marker} reverse d="M77 285 V365 H112" /><MbWire marker={marker} reverse d="M219 285 V365 H188" /><MbOperation x={150} y={345} label="+" />
    <MbWire marker={marker} reverse d="M150 385 V453" /><MbOperand x={60} y={455} label="" value={0} role="credit" width={180} /><text x="8" y="545" className="mb-small">clip(3) + clip(−2.5) = 1 − 1 = 0</text>
  </>}</MinibatchDrawing></div>;
}

export function MinibatchAmpDrawing() {
  const pair = (y, left, right) => <><MbOperand x={8} y={y} label={left[0]} value={left[1]} role={left[2]} width={180} /><MbOperand x={212} y={y} label={right[0]} value={right[1]} role="neutral" width={180} /></>;
  const join = (y, label, marker, width = 72) => <><MbWire marker={marker} reverse d={`M98 ${y - 55} V${y + 20} H${198 - width / 2 - 2}`} /><MbWire marker={marker} d={`M302 ${y - 55} V${y + 20} H${202 + width / 2 + 2}`} /><MbOperation x={200} y={y} label={label} width={width} /></>;
  return <MinibatchDrawing label="One scale and one boundary protect gradient units" width={400} height={940} caption="Illustrated raw-numerator route: −640 ÷ 128 ÷ 3 = −5/3. The scale update follows each attempt, and the data clock advances on either branch. Credits built with a known D are already normalized, so that route omits the ÷ D step.">{marker => <>
    {pair(35, ['Raw numerator G', -5, 'credit'], ['Loss scale s', 128])}
    {join(130, '×', marker)}
    <MbWire marker={marker} reverse d="M200 170 V182 H150 V198" />{pair(200, ['Scaled G', -640, 'credit'], ['Same scale s', 128])}
    {join(295, '÷ s', marker)}
    <MbWire marker={marker} reverse d="M200 335 V347 H150 V363" />{pair(365, ['Unscaled G', -5, 'credit'], ['Late mass D', 3])}
    {join(460, '÷ D', marker)}
    <MbWire marker={marker} reverse d="M200 500 V528" /><MbOperand x={110} y={530} label="" value={-5 / 3} role="credit" width={180} /><text x="298" y="556" className="mb-small" style={{ fill: mbColors.credit }}>g</text>
    <MbWire marker={marker} reverse d="M200 570 V613" /><MbOperation x={200} y={615} label="clip |g| ≤ 1" width={170} />
    <MbWire marker={marker} reverse d="M200 655 V698" /><MbOperand x={110} y={700} label="" value={-1} role="credit" width={180} /><text x="298" y="726" className="mb-small" style={{ fill: mbColors.credit }}>clipped</text>
    <MbWire marker={marker} reverse d="M200 740 V783" /><MbOperation x={200} y={785} label="attempt step" width={170} />
    <MbWire marker={marker} d="M160 825 V878" /><MbWire marker={marker} d="M240 825 V878" />
    <MbOperand x={8} y={880} label="" value="w, v, tick move" role="neutral" width={180} /><MbOperand x={212} y={880} label="" value="w, v, tick held" role="neutral" width={180} />
    <text x="8" y="866" className="mb-small">accepted</text><text x="392" y="866" textAnchor="end" className="mb-small">skipped</text>
  </>}</MinibatchDrawing>;
}
export function MinibatchRegularizerDrawing() {
  return <MinibatchDrawing label="One declared regularizer branch joins the complete data credit once" width={400} height={420} caption="With λ = 0.1 and R(w) = ½w², the penalty credit is λw = 0.1 × 2 = 0.2. The number of chunks does not repeat this branch.">{marker => <>
    <MbOperand x={8} y={35} label="Data credit" value={.5} role="credit" width={180} /><MbOperand x={212} y={35} label="Learned w" value={2} role="parameter" width={180} />
    <MbWire marker={marker} d="M302 75 V118" /><MbOperation x={302} y={120} label="λ·dR/dw" width={140} />
    <MbWire marker={marker} reverse d="M302 160 V198" /><MbOperand x={212} y={200} label="" value={.2} role="credit" width={180} /><text x="212" y="262" className="mb-small" style={{ fill: mbColors.credit }}>penalty credit</text>
    <MbWire marker={marker} reverse d="M98 75 V310 H162" /><MbWire marker={marker} reverse d="M302 270 V310 H238" /><MbOperation x={200} y={290} label="+" />
    <MbWire marker={marker} reverse d="M200 330 V358" /><MbOperand x={110} y={360} label="" value={.7} role="credit" width={180} /><text x="298" y="386" className="mb-small" style={{ fill: mbColors.credit }}>total</text>
  </>}</MinibatchDrawing>;
}
export function MinibatchDdpDrawing() {
  return <><MinibatchDrawing label="Rank target masses sum before the separate default gradient average" height={330} caption="D is a sum over rank masses; the default gradient reduction is an average over ranks.">{marker => <>
    <MbOperand x={8} y={35} label="Rank 0 mass" value={2} role="neutral" width={132} /><MbOperand x={160} y={35} label="Rank 1 mass" value={1} role="neutral" width={132} /><MbWire marker={marker} d="M74 75 V126 H112" /><MbWire marker={marker} d="M226 75 V126 H188" /><MbOperation x={150} y={106} label="Σ" /><MbWire marker={marker} d="M150 146 V198" /><MbOperand x={60} y={200} label="" value={3} role="neutral" width={180} /><text x="60" y="262" className="mb-small">Shared global D</text>
  </>}</MinibatchDrawing><MinibatchDrawing label="Default rank averaging needs a world-size factor for unequal masses" width={400} height={420} caption="A rank with zero local mass supplies zero and still joins the protocol.">{marker => <>
    <MbArray x={8} y={35} label="Rank 0 credits" values={[-2, 0]} role="credit" cellWidth={90} /><MbArray x={212} y={35} label="Rank 1 credit" values={[-3]} role="credit" cellWidth={90} />
    <MbWire marker={marker} reverse d="M94 75 V168" /><MbWire marker={marker} reverse d="M255 75 V168" />
    <MbOperand x={8} y={170} label="" value={-4 / 3} role="credit" width={180} /><MbOperand x={212} y={170} label="" value={-2} role="credit" width={180} />
    <text x="8" y="232" className="mb-small" style={{ fill: mbColors.credit }}>2S₀ / D</text><text x="212" y="232" className="mb-small" style={{ fill: mbColors.credit }}>2S₁ / D</text>
    <MbWire marker={marker} reverse d="M140 210 V280 H153" /><MbWire marker={marker} reverse d="M302 210 V280 H247" /><MbOperation x={200} y={260} label="Σ/2" width={90} />
    <MbWire marker={marker} reverse d="M200 300 V338" /><MbOperand x={110} y={340} label="" value={-5 / 3} role="credit" width={180} /><text x="110" y="402" className="mb-small" style={{ fill: mbColors.credit }}>Rank average</text>
  </>}</MinibatchDrawing></>;
}
