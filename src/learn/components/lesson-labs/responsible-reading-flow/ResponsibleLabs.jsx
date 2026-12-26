import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, fixed, ink, Key, L, Mark, T, Tc } from './ResponsibleShared.jsx';
import { RecordStrip } from './ResponsibleFigures.jsx';
import { cell, labRecords, meta } from '../../../data/responsible-results.js';

/* Labs of the lesson Responsible Animal, Human-Tissue and Preclinical Neural Research.
 * Both read only the saved finals (public/learn-code/responsible/final_run.py):
 * lab A shows whole records kept from the final run and every reader's interval as the
 * program computed it; lab B shows the share of 2,000 records in which each reader says go. */

const BIASES = [0, 0.07, 0.16, 0.3];
const LO = -1.2, HI = 2.0;
export const READER_ROWS = [
  { key: 'pool_published', name: 'pool everything published', c: ink.warn },
  { key: 'adjust_by_published_bias', name: 'adjust by published bias', c: ink.neutral },
  { key: 'checklist_only', name: 'checklist only', c: ink.shared },
  { key: 'registered_only', name: 'registered only', c: ink.adapted },
  { key: 'drawer_opened', name: 'drawer opened (a policy)', c: ink.muted },
];
/** A share printed as on the page: .385, and 1.000 for one. */
const g3 = v => (v >= 0.9995 ? v.toFixed(3) : v.toFixed(3).replace(/^0\./, '.'));
const goWord = iv => (iv === null ? 'no studies' : iv[1] > 0 ? 'go' : 'no go');

/* ------------------------------------------------------------------ lab A */

export function RecordLab() {
  const [bias, setBias] = useState(0.16);
  const [chance, setChance] = useState(0.1);
  const [effect, setEffect] = useState(0);
  const [run, setRun] = useState(1);
  const record = labRecords[`${bias}|${chance}`].find(r => r.effect === effect && r.run === run - 1);
  const pub = record.pub.reduce((a, b) => a + b, 0);
  const pooled = record.readers.pool_published;
  const tuned = pooled[1] > meta.tuned_bar;
  const rowH = 30;

  return <FlowLab id="responsible-record-lab" label="One simulated record and what five readers make of it">
    <Key items={[
      { name: 'reports randomisation and blinding (a square, also if registered)', shape: 'square', c: ink.shared },
      { name: 'registered', shape: 'diamond', c: ink.adapted },
      { name: 'neither', shape: 'circle', c: ink.neutral },
      { name: 'hollow: in the drawer', shape: 'circle', c: ink.muted, hollow: true },
      { name: 'true effect', line: true, c: ink.text, dash: '4 3' },
    ]} />
    <Canvas fit max={340} label={`Record ${run}: true effect ${effect} SMD, design bias ${bias}, ${pub} of ${record.est.length} studies published. ${READER_ROWS.map(r => { const iv = record.readers[r.key]; return `${r.name}: ${iv === null ? 'no studies' : `${fixed(iv[0], 2)}, interval ${fixed(iv[1], 2)} to ${fixed(iv[2], 2)}, ${goWord(iv)}`}`; }).join('; ')}.`}
      height={E => RecordStrip({ record, effect, E, lo: LO, hi: HI }).height + 8 + READER_ROWS.length * rowH}>
      {E => {
        const strip = RecordStrip({ record, effect, E, lo: LO, hi: HI });
        const out = [...strip.marks];
        const sx = strip.sx, left = 8, right = E - 8;
        READER_ROWS.forEach((r, i) => {
          const y = strip.height + 8 + i * rowH, iv = record.readers[r.key];
          out.push(<T key={`n${i}`} x={left} y={y + 9} a="start" c={r.c}>{r.name}</T>);
          out.push(<T key={`g${i}`} x={right} y={y + 9} a="end" c={ink.text} b>{goWord(iv)}</T>);
          out.push(<L key={`z${i}`} plain c={ink.axis} sw={1} dash="2 3" p={[[sx(0), y + 13], [sx(0), y + 23]]} />);
          if (iv) {
            // An interval that runs past the axis ends in an arrowhead at the edge.
            const a = sx(iv[1]), b = sx(iv[2]), mid = (a + b) / 2;
            if (iv[1] < LO) out.push(<L key={`il${i}`} c={r.c} sw={2.4} head={5} p={[[mid, y + 18], [a, y + 18]]} />);
            if (iv[2] > HI) out.push(<L key={`ir${i}`} c={r.c} sw={2.4} head={5} p={[[mid, y + 18], [b, y + 18]]} />);
            out.push(<L key={`i${i}`} plain c={r.c} sw={2.4} p={[[iv[1] < LO ? mid : a, y + 18], [iv[2] > HI ? mid : b, y + 18]]} />);
            out.push(<Mark key={`c${i}`} x={sx(iv[0])} y={y + 18} size={2.8} shape="circle" c={r.c} />);
          }
        });
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Design bias (SMD)" value={bias} onChange={setBias} options={BIASES.map(b => [b, String(b)])} />
      <FlowChoice label="Dull result published" value={chance} onChange={setChance} options={[[0.1, '1 in 10'], [0.8, '8 in 10']]} />
      <FlowChoice label="True effect" value={effect} onChange={setEffect} options={[[0, '0, useless'], [0.3, '0.3, real']]} />
      <FlowSlider name="Record" value={run} min={1} max={8} step={1} onChange={setRun} format={v => `${v} of 8`} />
    </FlowControls>
    <FlowReadout>
      {pub} of {record.est.length} studies published. Pooling them gives <strong>{fixed(pooled[0], 2)}</strong> SMD (interval {fixed(pooled[1], 2)} to {fixed(pooled[2], 2)}): <strong>{goWord(pooled)}</strong>; the bar tuned where the truth was known says <strong>{tuned ? 'go' : 'no go'}</strong>. Checklist only: <strong>{goWord(record.readers.checklist_only)}</strong>.
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab B */

export const PLANE_READERS = [
  { key: 'pool_published', name: 'pool everything published', shape: 'circle', c: ink.warn },
  { key: 'adjust_by_published_bias', name: 'adjust by published bias', shape: 'diamond', c: ink.neutral },
  { key: 'checklist_only', name: 'checklist only', shape: 'square', c: ink.shared },
  { key: 'random_same_size_as_checklist', name: 'random pile, checklist size', shape: 'cross', c: ink.shared },
  { key: 'registered_only', name: 'registered only', shape: 'triangle', c: ink.adapted },
  { key: 'drawer_opened', name: 'drawer opened (a policy)', shape: 'cross', c: ink.warn },
];

export function GoPlaneLab() {
  const [bias, setBias] = useState(0.16);
  const [share, setShare] = useState(0.25);
  const [chance, setChance] = useState(0.1);
  const [bar, setBar] = useState(0);
  const c = cell(share, bias, chance);
  const barKey = m => String(m);
  const curve = meta.bars.map(m => [c.useless.bar[barKey(m)], c.real.bar[barKey(m)]]);
  const here = [c.useless.bar[barKey(bar)], c.real.bar[barKey(bar)]];

  return <FlowLab id="responsible-go-plane-lab" label="False go against true go for every reader, over 2,000 records per setting">
    <Key items={[...PLANE_READERS.map(r => ({ name: r.name, shape: r.shape, c: r.c })),
      { name: 'pool with a raised bar, 0 to 0.5', line: true, c: ink.text },
      { name: 'the bar you set', shape: 'circle', c: ink.text, hollow: true }]} />
    <Canvas fit max={300} label={`Share ${share} that randomise and blind, design bias ${bias}, dull results published ${chance === 0.1 ? 'one time in ten' : 'eight times in ten'}. ${PLANE_READERS.map(r => `${r.name}: false go ${g3(c.useless.go[r.key])}, true go ${g3(c.real.go[r.key])}`).join('; ')}; pool with the bar at ${bar}: false go ${g3(here[0])}, true go ${g3(here[1])}.`} height={E => Math.min(E, 236) + 18}>
      {E => {
        const out = [], size = Math.min(E, 236) - 44, left = 34, top = 22;
        const px = v => left + size * v, py = v => top + size * (1 - v);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, top + size], [left + size, top + size]]} />);
        [0, 0.5, 1].forEach(t => {
          out.push(<Tc key={`x${t}`} x={px(t)} y={top + size + 18} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
          out.push(<T key={`y${t}`} x={left - 10} y={py(t) + 3.5} a="end" c={ink.axis}>{String(t)}</T>);
          out.push(<L key={`gx${t}`} plain c={ink.axis} sw={1} p={[[px(t), top + size], [px(t), top + size + 3]]} />);
        });
        out.push(<T key="xl" x={left + size} y={top + size + 31} a="end" c={ink.muted}>false go (useless)</T>);
        out.push(<T key="yl" x={2} y={10} a="start" c={ink.muted}>true go (real)</T>);
        out.push(<L key="curve" plain c={ink.text} sw={1.6} p={curve.map(([a, b]) => [px(a), py(b)])} />);
        // the ring of the bar you set is drawn first and unfilled, so it never hides a reader's mark
        out.push(<C key="here" x={px(here[0])} y={py(here[1])} r={6} c={ink.text} fill="none" sw={2} />);
        PLANE_READERS.forEach(r => out.push(<Mark key={r.key} x={px(c.useless.go[r.key])} y={py(c.real.go[r.key])} shape={r.shape} c={r.c} size={4} />));
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Design bias (SMD)" value={bias} onChange={setBias} options={BIASES.map(b => [b, String(b)])} />
      <FlowChoice label="Share that randomise and blind" value={share} onChange={setShare} options={[[0.25, '.25'], [0.1, '.10']]} />
      <FlowChoice label="Dull result published" value={chance} onChange={setChance} options={[[0.1, '1 in 10'], [0.8, '8 in 10']]} />
      <FlowSlider name="Bar on the pooled interval (SMD)" value={bar} min={0} max={0.5} step={0.05} onChange={v => setBar(Math.round(v * 100) / 100)} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>
      Pool with its lower end above <strong>{fixed(bar, 2)}</strong>: false go <strong>{g3(here[0])}</strong>, true go <strong>{g3(here[1])}</strong>. Checklist only: {g3(c.useless.go.checklist_only)} and {g3(c.real.go.checklist_only)}. Adjust by published bias: {g3(c.useless.go.adjust_by_published_bias)} and {g3(c.real.go.adjust_by_published_bias)}.
    </FlowReadout>
  </FlowLab>;
}
