import { useMemo, useState } from 'react';
import { ALPHA, BETA, PAIRS, TRAIN_LENGTH, attentionRow, multipliers, regime, yarnScale } from '../../data/context-extension-models.js';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Arrow, Canvas, Key, Label, ink, regimeInk, round, sectorPath, textWidth, whole } from './ContextExtensionShared.jsx';

const LONGEST_TRAINED = TRAIN_LENGTH - 1;
const TURN = 2 * Math.PI;
const methodNames = { none: 'no change', pi: 'PI', base: 'base change', yarn: 'YaRN' };

/* ------------------------------------------------------------------ angle per pair */

/** Each pair's dial shades the relative angles that training reached; the needle is the
 * angle at the chosen query-key distance under the chosen rule (factor 8). */
export function AngleLab() {
  const [distance, setDistance] = useState(16000);
  const [method, setMethod] = useState('none');
  const rows = useMemo(() => multipliers(8), []);
  const state = rows.map(row => {
    const seen = Math.min(TURN, LONGEST_TRAINED * row.theta);
    const angle = distance * row.theta * row[method];
    // A rotation repeats every full turn, so a pair is judged by the angle it actually points at.
    const shown = angle % TURN;
    return { ...row, seen, angle, shown, unseen: seen < TURN && shown > seen * (1 + 1e-9) };
  });
  const unseen = state.filter(row => row.unseen).map(row => row.pair);
  const layout = (width, fs) => {
    const per = Math.max(2, Math.min(8, Math.floor(width / (7.2 * fs))));
    const column = width / per, r = Math.min(column / 2 - 0.9 * fs, 3.2 * fs);
    const rowH = 2 * r + 4.8 * fs;
    return { per, column, r, rowH, height: Math.ceil(PAIRS / per) * rowH };
  };
  return <FlowLab id="angle-lab" label="Angle each pair reaches at a query–key distance">
    <Canvas label={`Sixteen dials, one per pair. Shaded: relative angles reached within the trained length. Needle: the angle at distance ${distance} under ${methodNames[method]}. ${unseen.length} pairs point outside the shaded region.`} layout={layout}>
      {({ per, column, r, rowH, fs }) => state.map((row, index) => {
        const cx = (index % per + 0.5) * column, top = Math.floor(index / per) * rowH, cy = top + 1.8 * fs + r;
        const colour = regimeInk[regime(row.r)];
        return <g key={row.pair}>
          <Label x={cx} y={top + 1.2 * fs} anchor="middle" fill={colour}>{`pair ${row.pair}`}</Label>
          <path d={sectorPath(cx, cy, r, row.seen)} fill={colour} fillOpacity="0.22" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={row.unseen ? ink.slow : ink.axis} strokeWidth={row.unseen ? 2 : 1} strokeDasharray={row.unseen ? '4 3' : undefined} />
          <Arrow x1={cx} y1={cy} x2={cx + r * Math.cos(row.shown)} y2={cy - r * Math.sin(row.shown)} colour={row.unseen ? ink.slow : ink.text} width={2} head={7} />
          <Label x={cx} y={cy + r + 1.3 * fs} anchor="middle" fill={row.unseen ? ink.slow : ink.neutral}>{row.unseen ? 'unseen' : `× ${round(row[method], 3)}`}</Label>
        </g>;
      })}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Query–key distance" value={distance} min={0} max={32760} step={1} onChange={setDistance} format={whole} />
      <FlowChoice label="Rule (factor 8)" value={method} onChange={setMethod}
        options={[['none', 'no change'], ['pi', 'PI'], ['base', 'base change'], ['yarn', 'YaRN']]} />
    </FlowControls>
    <FlowReadout>
      {unseen.length
        ? <>With {methodNames[method]}, <strong>{unseen.length}</strong> of 16 pairs point at angles training never reached: pairs {unseen.join(', ')}.</>
        : <>With {methodNames[method]}, <strong>every</strong> pair stays inside the angles training reached.</>}
      {' '}Labels under the dials give each pair's frequency multiplier.
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ per-pair multiplier curves */

const curves = [
  { key: 'pi', name: 'PI', colour: ink.pi },
  { key: 'base', name: 'base change (NTK-aware)', colour: ink.base },
  { key: 'yarn', name: 'YaRN, paper ramp', colour: ink.yarn },
  { key: 'library', name: 'YaRN, transformers ramp', colour: ink.yarn, dash: '7 4', marker: 'none' },
  { key: 'llama3', name: 'llama3 rule', colour: ink.llama3, dash: '2 3', marker: 'square' },
];

/** Multiplier per pair, against the number of turns the pair made in the trained length. */
export function MultiplierLab() {
  const [factor, setFactor] = useState(8);
  const rows = useMemo(() => multipliers(factor), [factor]);
  const layout = (width, fs) => {
    const left = textWidth('1/64', fs) + 0.8 * fs, right = width - 0.8 * fs;
    const top = 3 * fs, plotH = Math.min(Math.max(14 * fs, 0.5 * width), 22 * fs);
    return { left, right, top, plotH, height: top + plotH + 3.6 * fs };
  };
  const ten = row => rows.find(item => item.pair === 10);
  return <FlowLab id="multiplier-lab" label="Frequency multiplier per pair for each rule">
    <Canvas label={`Multiplier per pair against turns in 4096 positions, factor ${factor}. PI is flat at 1/${factor}; the YaRN and llama3 ramps keep many-turn pairs at 1.`} layout={layout}>
      {({ left, right, top, plotH, fs }) => {
        const low = 0.08, high = 1000;
        const x = r => left + (right - left) * (Math.log10(r) - Math.log10(low)) / (Math.log10(high) - Math.log10(low));
        const y = value => top + 0.8 * fs + (plotH - 0.8 * fs) * (1 - value);
        const bottom = top + plotH;
        // Threshold labels sit above the plot, each ending at its own line: β in the upper row,
        // α and the llama3 threshold 4 in the lower row, so no line crosses a label.
        const thresholds = [[BETA, 'β = 32', 1, ink.muted], [4, '4', 2, ink.llama3], [ALPHA, 'α = 1', 2, ink.muted]];
        return <g>
          {thresholds.map(([at, text, row, colour]) => <g key={text}>
            <line x1={x(at)} x2={x(at)} y1={(row - 1) * 1.35 * fs + 0.3 * fs} y2={bottom} stroke={colour} strokeDasharray="3 4" />
            <Label x={x(at) - 0.35 * fs} y={row * 1.35 * fs} anchor="end" fill={colour}>{text}</Label>
          </g>)}
          <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={ink.axis} />
          <line x1={left} x2={left} y1={top} y2={bottom} stroke={ink.axis} />
          {[[1, '1'], [1 / factor, `1/${factor}`]].map(([value, text]) => <g key={text}>
            <line x1={left - 0.4 * fs} x2={right} y1={y(value)} y2={y(value)} stroke={ink.grid} />
            <Label x={left - 0.6 * fs} y={y(value) + 0.35 * fs} anchor="end" fill={ink.muted}>{text}</Label>
          </g>)}
          {[0.1, 1, 10, 100, 1000].map(value => <Label key={value} x={value === 1000 ? right : x(value)} y={bottom + 1.5 * fs} anchor={value === 1000 ? 'end' : 'middle'} fill={ink.muted}>{value < 1 ? '0.1' : whole(value)}</Label>)}
          <Label x={right} y={bottom + 3 * fs} anchor="end" fill={ink.muted}>turns in 4096 positions (log)</Label>
          {curves.map(curve => {
            const points = [...rows].reverse().map(row => `${x(row.r)},${y(row[curve.key])}`).join(' ');
            return <g key={curve.key}>
              <polyline points={points} fill="none" stroke={curve.colour} strokeWidth="2.2" strokeDasharray={curve.dash} />
              {curve.marker !== 'none' && rows.map(row => (curve.marker === 'square'
                ? <rect key={row.pair} x={x(row.r) - 3} y={y(row[curve.key]) - 3} width="6" height="6" fill={curve.colour} />
                : <circle key={row.pair} cx={x(row.r)} cy={y(row[curve.key])} r="3" fill={curve.colour} />))}
            </g>;
          })}
        </g>;
      }}
    </Canvas>
    <Key items={curves.map(curve => ({ mark: 'line', colour: curve.colour, dash: curve.dash, name: curve.name }))} />
    <FlowControls>
      <FlowSlider name="Extension factor s" value={factor} min={2} max={64} step={1} onChange={setFactor} format={value => String(value)} />
    </FlowControls>
    <FlowReadout>
      Pair 10 made 2.06 turns in training. At s = {factor} its frequency is multiplied by <strong>{round(ten().pi, 4)}</strong> under PI, <strong>{round(ten().base, 4)}</strong> under base change, <strong>{round(ten().yarn, 4)}</strong> under the paper's YaRN ramp and <strong>{round(ten().library, 4)}</strong> under the transformers ramp.
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ attention temperature */

/** One softmax row: share of weight on the relevant key, and entropy, at a chosen number of keys. */
export function TemperatureLab() {
  const [keys, setKeys] = useState(32768);
  const multiplier = yarnScale(8) ** 2;
  const rows = useMemo(() => [
    { name: `trained: ${whole(TRAIN_LENGTH)} keys, × 1`, colour: ink.neutral, ...attentionRow(TRAIN_LENGTH, 1) },
    { name: `${whole(keys)} keys, × 1`, colour: ink.slow, ...attentionRow(keys, 1) },
    { name: `${whole(keys)} keys, × ${round(multiplier, 3)} (YaRN)`, colour: ink.yarn, ...attentionRow(keys, multiplier) },
  ], [keys, multiplier]);
  const layout = (width, fs) => {
    const rowH = 7.4 * fs;
    return { rowH, height: rows.length * rowH + 0.4 * fs };
  };
  return <FlowLab id="temperature-lab" label="Weight on the relevant key and entropy of one attention row">
    <Canvas label={`Three softmax rows. Relevant-key weights ${rows.map(row => round(row.relevant, 4)).join(', ')}; entropies ${rows.map(row => round(row.entropy, 2)).join(', ')} bits.`} layout={layout}>
      {({ rowH, fs, width }) => {
        const barW = width - 0.5 * fs;
        return rows.map((row, index) => {
          const y = index * rowH;
          return <g key={index}>
            <Label x={0} y={y + fs} fill={row.colour}>{row.name}</Label>
            <rect x={0} y={y + 1.5 * fs} width={barW} height={1.3 * fs} fill={ink.fill} stroke={ink.axis} />
            <rect x={0} y={y + 1.5 * fs} width={barW * row.relevant} height={1.3 * fs} fill={ink.fast} />
            <Label x={0} y={y + 3.9 * fs} fill={ink.fast}>{`weight on relevant key ${round(row.relevant, 4)}`}</Label>
            <rect x={0} y={y + 4.4 * fs} width={barW} height={0.9 * fs} fill={ink.fill} stroke={ink.axis} />
            <rect x={0} y={y + 4.4 * fs} width={barW * row.entropy / 16} height={0.9 * fs} fill={row.colour} fillOpacity="0.75" />
            <Label x={0} y={y + 6.5 * fs} fill={ink.muted}>{`entropy ${round(row.entropy, 2)} of 16 bits`}</Label>
          </g>;
        });
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Keys in the row" value={keys} min={4096} max={32768} step={4096} onChange={setKeys} format={whole} />
    </FlowControls>
    <FlowReadout>
      Without the correction the relevant key keeps <strong>{round(rows[1].relevant / rows[0].relevant, 3)}</strong> times its trained weight; with YaRN's multiplier it keeps <strong>{round(rows[2].relevant / rows[0].relevant, 3)}</strong> times.
    </FlowReadout>
  </FlowLab>;
}
