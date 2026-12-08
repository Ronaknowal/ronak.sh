import { useState } from 'react';
import { colors, attention, initialPrompt, multiply, WK, WV, prefixMask, workCounts } from '../../data/soft-prompt-models.js';
import { Figure, Controls, Select, Range, Check, Canvas, Label, Matrix, Mask, Bars, Operation, Arrow, fmt, vec } from './SoftPromptShared.jsx';
import { DecoderDiagram } from './SoftPromptFoundations.jsx';

export function SoftLayerMemory() {
  const [layer, setLayer] = useState(0);
  return <Figure id="P10" caption="Per-layer K/V enters the attention operation alongside real keys and values. It creates memory columns, while queries, residuals and FFNs keep only the four real rows.">
    <DecoderDiagram layer={layer} prefix />
    <Controls><Select label="Inspect memory at layer" value={layer} options={[[0, 'Layer 0'], [1, 'Layer 1']]} onChange={value => setLayer(Number(value))} /></Controls>
    <div className="soft-comparison"><Operation color={colors.key}>Layer {layer}: Kᵖ [2, 8] + real K [4, 8] → 6 key rows.</Operation>
      <Operation color={colors.value}>Layer {layer}: Vᵖ [2, 8] + real V [4, 8] → 6 value rows.</Operation></div>
    <Arrow>real Q [4, 8] × joined Kᵀ → 4 × 6 scores → weights × joined V</Arrow>
    <output className="soft-result">4 × 8 attention output. No virtual query or virtual FFN row is created.</output>
  </Figure>;
}

export function SoftMemoryMask() {
  const [query, setQuery] = useState(0);
  const [padded, setPadded] = useState(false);
  const rows = prefixMask(3, 2, padded);
  const names = ['P0', 'P1', 'real 0', 'real 1', 'real 2'];
  return <Figure id="P11" caption="Rows name real queries; columns name prefix and real keys. Each prefix column is visible, future real keys are blocked, and a padded real key is excluded independently of target-label selection.">
    <Mask rows={rows} columns={names} labels={['real 0', 'real 1', 'real 2']} active={query} prefix={2} />
    <Controls reset={() => { setQuery(0); setPadded(false); }}>
      <Range label="Inspect real query" value={query} min={0} max={2} step={1} onChange={setQuery} />
      <Check label="Real row 2 is padding" checked={padded} onChange={setPadded} />
    </Controls>
    <output className="soft-result">Query {query} may read {names.filter((_, j) => rows[query][j]).join(', ')}.</output>
    <p>{padded && query === 2 ? 'This is a padded query row: its output is discarded. The drawing still shows how its allowed keys are computed.'
      : 'Visible entries add 0 to scores; blocked entries add −∞ and receive zero probability.'}</p>
  </Figure>;
}

export function SoftZeroMemory() {
  const [mode, setMode] = useState('zero');
  const [coordinate, setCoordinate] = useState(0);
  let keys = [], values = [];
  if (mode === 'zero') { keys = [[coordinate, 0], [0, 0]]; values = [[0, 0], [0, 0]]; }
  if (mode === 'projected') { keys = multiply(initialPrompt, WK); values = multiply(initialPrompt, WV); }
  const result = attention(keys, values, 1);
  const names = [...keys.map((_, i) => `prefix ${i}`), 'real 0', 'real 1'];
  return <Figure id="P12" caption="Removing memory changes the number of columns. Zeroing memory keeps its softmax denominator terms. The key and value derivatives are separate parameters on this direct-memory route.">
    {keys.length ? <Matrix title="Trainable Kᵖ and Vᵖ rows" rows={keys.map((key, i) => [...key, ...values[i]])}
      columns={['Kᵖ 0', 'Kᵖ 1', 'Vᵖ 0', 'Vᵖ 1']} rowLabels={['prefix 0', 'prefix 1']} color={colors.key} />
      : <Operation>No prefix K or V columns.</Operation>}
    <Bars names={names} values={result.weights} label="Normalized weights including every prefix row still present" />
    <Controls reset={() => { setMode('zero'); setCoordinate(0); }}>
      <Select label="Memory operation" value={mode} options={[
        ['zero', 'Keep two zero K/V rows'], ['absent', 'Remove prefix columns'], ['projected', 'Use section 3 projected values']]} onChange={setMode} />
      {mode === 'zero' && <Range label="Change Kᵖ[0,0]; keep all Vᵖ zero" value={coordinate} min={-1} max={1} onChange={setCoordinate} />}
    </Controls>
    {keys.length > 0 && <Matrix title="Separate derivatives: key score K̄ᵖ and value return V̄ᵖ" rows={result.dKeys.map((key, i) => [...key, ...result.dValues[i]])}
      columns={['K̄ᵖ 0', 'K̄ᵖ 1', 'V̄ᵖ 0', 'V̄ᵖ 1']} rowLabels={['prefix 0', 'prefix 1']} color={colors.value} />}
    <Operation color={colors.value}>o = {vec(result.output)}; class 1 loss = {fmt(result.loss)}.</Operation>
    <p>{mode === 'absent' ? 'Only real rows normalize together: removal recovers the no-prefix calculation.'
      : mode === 'zero' && coordinate === 0 ? 'Each zero prefix score contributes exp(0) = 1. Its returned value is zero, but its attention mass is positive.'
        : 'Changing a key changes shared normalization. The direct K and V arrays can move independently.'}</p>
  </Figure>;
}

/** Dense query-by-key areas; one drawn cell stands for a 4 × 4 block of entries. */
function AttentionAreas({ prefix }) {
  const n = 8, added = prefix / 4;
  const panels = [{ name: 'Input prompt', queries: n + added, keys: n + added, promptQueries: added },
    { name: 'Direct K/V', queries: n, keys: n + added, promptQueries: 0 }];
  return <Canvas label={`Dense attention areas per layer and head for 32 real positions and ${prefix} virtual positions. Input prompt: ${32 + prefix} query rows by ${32 + prefix} key columns. Direct K/V: 32 query rows by ${32 + prefix} key columns. Each drawn cell stands for 4 × 4 entries; added rows and columns are pink.`}
    layout={(W, fs) => {
      const pad = .5 * fs;
      const side = fs * 1.6;
      const cell = Math.max(6, Math.min(fs * .62, (Math.min(W, 46 * fs) - 2 * pad - 2 * side - 8 * fs) / 24));
      const panelW = side + 12 * cell + 3 * fs;
      const together = 2 * panelW + 2 * fs <= W;
      const panelH = 3.2 * fs + (n + 4) * cell + 1.4 * fs + 1.5 * fs;
      const placed = panels.map((panel, i) => ({ ...panel, x: together ? pad + i * (panelW + 2 * fs) : pad, y: together ? pad : pad + i * (panelH + fs) }));
      return { cell, side, placed, height: together ? pad + panelH : pad + 2 * panelH + fs };
    }}>
    {({ cell, side, placed, fs }) => <g>{placed.map(panel => {
      const gx = panel.x + side, gy = panel.y + 3.2 * fs;
      const rows = panel.queries, cols = panel.keys;
      return <g key={panel.name}>
        <Label x={panel.x} y={panel.y + fs}>{panel.name}</Label>
        <Label x={gx} y={gy - .55 * fs} fill="#b6bfcd">keys → ({cols * 4})</Label>
        <Label x={panel.x} y={gy + .9 * fs} fill="#b6bfcd" lines={['q', '↓']} lineHeight={1.1} />
        {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => <rect key={`${r}-${c}`}
          x={gx + c * cell} y={gy + r * cell} width={cell - 1} height={cell - 1}
          fill={c < added || r < panel.promptQueries ? colors.prompt : colors.real} opacity={c < added || r < panel.promptQueries ? .9 : .55} />))}
        {panel.promptQueries > 0 && <path d={`M${gx - .3 * fs} ${gy}h${-.3 * fs}V${gy + panel.promptQueries * cell - 1}h${.3 * fs}`} fill="none" stroke={colors.prompt} strokeWidth="1.5" />}
        {added > 0 && <path d={`M${gx} ${gy + rows * cell + .3 * fs}v${.35 * fs}H${gx + added * cell - 1}v${-.35 * fs}`} fill="none" stroke={colors.prompt} strokeWidth="1.5" />}
        <Label x={gx} y={gy + rows * cell + 1.55 * fs} fill={added > 0 ? colors.prompt : '#b6bfcd'}>{added > 0 ? `m = ${added * 4} added keys` : 'no added keys'}</Label>
        <Label x={gx + cols * cell + .4 * fs} y={gy + rows * cell / 2 + .35 * fs} fill="#b6bfcd">{rows * 4} q</Label>
      </g>;
    })}</g>}
  </Canvas>;
}

export function SoftWorkCounts() {
  const [prefix, setPrefix] = useState(8);
  const [gqa, setGqa] = useState(false);
  const counts = workCounts(prefix, gqa ? 2 : 4);
  return <Figure id="P13" caption="Counts refer to n = 32 real positions, width 128, six layers and head width 32. Dense attention areas describe entries per layer and head, not measured latency. The GQA toggle changes stored KV heads only.">
    <AttentionAreas prefix={prefix} />
    <p className="soft-small">One drawn cell = 4 × 4 actual entries. Pink marks an added query row or key column.</p>
    <Controls reset={() => { setPrefix(8); setGqa(false); }}>
      <Range label="Virtual positions m" value={prefix} min={0} max={16} step={4} onChange={setPrefix} />
      <Check label="Count-only GQA variant: 2 KV heads, 4 query heads" checked={gqa} onChange={setGqa} />
    </Controls>
    <p>{prefix === 0 ? 'Both routes recover 32² = 1,024 score entries and add zero task parameters.'
      : 'Added input rows also run projections and FFNs. Different entry counts alone cannot predict wall-clock speed.'}</p>
    <Matrix title={`Counts at m = ${prefix} with ${gqa ? 2 : 4} KV heads`} rows={[
      [counts.input.toLocaleString('en-US'), (4 * counts.input).toLocaleString('en-US'), counts.inputEntries.toLocaleString('en-US')],
      [counts.kv.toLocaleString('en-US'), (4 * counts.kv).toLocaleString('en-US'), counts.kvEntries.toLocaleString('en-US')]]}
      rowLabels={['input P', 'direct K/V']} rowColors={[colors.prompt, colors.key]} columns={['parameters', 'raw FP32 bytes', 'score entries']} />
    <p>Input P: m × 128 parameters and (32 + m)² dense score entries. Direct K/V: 2 × 6 layers × m × KV heads × 32 parameters and 32 × (32 + m) entries. Raw byte counts omit optimizer state, activations, cache and serialization metadata.</p>
  </Figure>;
}
