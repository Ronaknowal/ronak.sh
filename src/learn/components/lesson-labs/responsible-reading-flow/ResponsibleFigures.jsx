import { useId } from 'react';
import { C, Canvas, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './ResponsibleShared.jsx';
import { Rodent, rodentPoint } from '../anatomy/Rodent.jsx';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { Pyramidal } from '../anatomy/NeuronTypes.jsx';
import { Astrocyte, Microglia } from '../anatomy/Glia.jsx';
import { Monitor } from '../anatomy/Chip.jsx';
import { ElectrochemCell } from '../anatomy/ElectrochemCell.jsx';
import { CultureDish } from '../anatomy/CultureDish.jsx';
import { HumanFigure } from '../anatomy/Primates.jsx';
import { Fly, ZebrafishLarva } from '../anatomy/ModelOrganisms.jsx';
import { Squid } from '../anatomy/Squid.jsx';
import { BrainLateral, brainPoint } from '../anatomy/BrainLateral.jsx';
import { smooth } from '../anatomy/geom.js';
import { tone } from '../anatomy/palette.js';

/* Drawings of the lesson Responsible Animal, Human-Tissue and Preclinical Neural Research.
 * Units: a label is 10 units tall; the narrowest drawing is 236 units wide (about 38 characters).
 * Colour and shape keep one meaning on the whole page (see ResponsibleShared.jsx):
 *   amber square   a study that reports randomisation and blinding
 *   blue diamond   a registered study (reported whatever it found)
 *   neutral circle every other study
 *   filled = published, hollow = in the drawer */

export const studyMark = (says, reg) => (says ? { shape: 'square', c: ink.shared } : reg ? { shape: 'diamond', c: ink.adapted } : { shape: 'circle', c: ink.neutral });

/* ------------------------------------------------------------ the noticeboard */

export function NoticeboardFigure() {
  const cards = [
    { text: 'waxed 14 mo, plain 9', kind: 'pinned' },
    { text: 'waxed 12 mo, plain 8', kind: 'pinned' },
    { text: 'testing wax: will', more: 'post whatever happens', kind: 'before' },
    { text: 'waxed 13 mo, plain 10', kind: 'pinned' },
  ];
  const drawer = ['waxed 10 mo, plain 10', 'waxed 9 mo, plain 10', 'waxed 11 mo, plain 11'];
  return <Figure id="noticeboard">
    <Canvas label="The club noticeboard, a framed pinboard. Four cards hang on it, each held by a pin: three report that waxed chains lasted longer, and one, framed in blue and pinned before the test began, says the member will post whatever happens. Below the board an open drawer, with its front and handle, holds three cards that were never pinned: their waxed and plain chains lasted about the same." height={84 + cards.reduce((a, c) => a + (c.more ? 40 : 28), 0) + drawer.length * 26}>
      {E => {
        const out = [], left = 6, right = E - 6, w = right - left;
        const boardH = cards.reduce((a, c) => a + (c.more ? 40 : 28), 0) + 6;
        out.push(<T key="h" x={left} y={12} a="start" c={ink.text} b>the club noticeboard</T>);
        out.push(<R key="b" x={left} y={18} w={w} h={boardH} c={ink.line} sw={2.4} />, <R key="b2" x={left + 3} y={21} w={w - 6} h={boardH - 6} c={ink.axis} sw={0.8} />);
        let y = 24;
        cards.forEach((card, i) => {
          const before = card.kind === 'before', h = card.more ? 34 : 20;
          out.push(<R key={`c${i}`} x={left + 8} y={y} w={w - 16} h={h} c={before ? ink.adapted : ink.neutral} sw={before ? 2 : 1.2} />);
          out.push(<T key={`t${i}`} x={left + 14} y={y + 13.5} a="start" c={before ? ink.adapted : ink.text}>{card.text}</T>);
          if (card.more) out.push(<T key={`m${i}`} x={left + 14} y={y + 27.5} a="start" c={ink.adapted}>{card.more}</T>);
          out.push(<C key={`pin${i}`} x={left + w / 2} y={y + 1} r={2.2} c={ink.line} fill={ink.muted} sw={1} />);
          y += h + 8;
        });
        const dy = 18 + boardH + 6;
        out.push(<T key="dh" x={left} y={dy + 10} a="start" c={ink.muted}>the drawer: never pinned</T>);
        const dBottom = dy + 16 + drawer.length * 26;
        out.push(<L key="dside" plain c={ink.line} sw={1.2} p={[[left + 2, dy + 14], [left + 2, dBottom], [right - 2, dBottom], [right - 2, dy + 14]]} />);
        out.push(<R key="dfront" x={left} y={dBottom} w={w} h={14} c={ink.line} fill={ink.fill} sw={1.4} />, <R key="dhandle" x={left + w / 2 - 14} y={dBottom + 5} w={28} h={4} c={ink.muted} fill={ink.muted} sw={1} r={2} />);
        drawer.forEach((text, i) => {
          const yy = dy + 16 + i * 26;
          out.push(<R key={`d${i}`} x={left + 8} y={yy} w={w - 16} h={20} c={ink.muted} dash="4 3" sw={1.2} />);
          out.push(<T key={`dt${i}`} x={left + 14} y={yy + 13.5} a="start" c={ink.muted}>{text}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ the question ladder */

export const RUNGS = [
  { name: 'existing data', q: ['what was already measured', 'with this coating or its', 'parts?'] },
  { name: 'simulation', q: ['how far does heat or', 'charge spread from the', 'electrode?'] },
  { name: 'bench test', q: ['does the coating crack or', 'corrode in warm saline?'] },
  { name: 'human tissue', q: ['do donated cells grow on', 'it in a dish?'] },
  { name: 'animal', q: ['how many cells survive', 'near it after 8 weeks in', 'a living brain?'], animal: true },
  { name: 'person', q: ['does it help the person', 'it was made for?'] },
];
const RUNG_THINGS = [
  ['a printed record', y => <g>
    <path d={`M33 ${y + 6}h22v28h-22z`} fill={tone.skin} stroke={tone.faint} strokeWidth={0.8} />
    <path d={`M30 ${y + 3}h22v28h-22z`} fill={tone.tissue} stroke={tone.outline} strokeWidth={0.9} />
    {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M33 ${y + 8 + 3.6 * i}h${i === 5 ? 9 : 16}`} stroke={tone.faint} strokeWidth={0.7} />)}
    <path d={`M34 ${y + 27}l4 -3 4 2 4 -5 4 1`} fill="none" stroke={tone.pale} strokeWidth={0.8} />
  </g>],
  ['a computer running a model', y => <Monitor at={{ x: 28, y: y + 4 }} w={30} />],
  ['the electrode in warm saline', y => <ElectrochemCell at={{ x: 43, y: y + 34, scale: 0.26 }} />],
  ['a slice of human cortex in a dish', y => <CultureDish at={{ x: 43, y: y + 24, scale: 0.85 }} slice="cortex" />],
  ['a rat', y => <Rodent at={{ x: 26, y: y + 30, scale: 0.34 }} species="rat" tail="hanging" />],
  ['a person', y => <HumanFigure at={{ x: 43, y: y + 38, scale: 0.36 }} />],
];

export function LadderFigure() {
  const pitch = 56, top = 8;
  return <Figure id="ladder">
    <Canvas max={236} label={`The question ladder, from the cheapest rung to the last, with the thing that answers each rung drawn on it: ${RUNGS.map((r, i) => `${r.name}, ${RUNG_THINGS[i][0]}: ${r.q.join(' ')}`).join('; ')}.`} height={top + RUNGS.length * pitch + 18}>
      {E => {
        const out = [], x0 = 4, rail = 14, bottom = top + RUNGS.length * pitch;
        out.push(<L key="r1" plain c={ink.axis} sw={2} p={[[x0, top], [x0, bottom]]} />);
        out.push(<L key="r2" plain c={ink.axis} sw={2} p={[[x0 + rail, top], [x0 + rail, bottom]]} />);
        RUNGS.forEach((r, i) => {
          const y = top + i * pitch;
          out.push(<L key={`g${i}`} plain c={r.animal ? ink.text : ink.line} sw={r.animal ? 3 : 1.6} p={[[x0, y + 20], [x0 + rail, y + 20]]} />);
          out.push(<Units key={`d${i}`}>{RUNG_THINGS[i][1](y)}</Units>);
          out.push(<T key={`n${i}`} x={72} y={y + 10} a="start" c={ink.text} b={r.animal}>{`${i + 1} ${r.name}`}</T>);
          r.q.forEach((line, j) => out.push(<T key={`q${i}${j}`} x={72} y={y + 23 + 12.5 * j} a="start" c={ink.muted}>{line}</T>));
        });
        out.push(<T key="foot" x={x0} y={bottom + 14} a="start" c={ink.muted}>climb only as high as needed</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ one record, as a strip */

/** Stack studies in bins of 0.1 SMD; returns [{i, x, row}] */
export function stack(est, lo, hi, bin = 0.1) {
  const rows = {};
  return est.map((v, i) => {
    const b = Math.round(Math.max(lo, Math.min(hi, v)) / bin);
    rows[b] = (rows[b] ?? -1) + 1;
    return { i, b, row: rows[b] };
  });
}

/** The strip of one record: every attempted study as a mark on the SMD axis. */
export function RecordStrip({ record, effect, E, top = 6, lo = -1.2, hi = 2.0, lines = [] }) {
  const left = 8, right = E - 8, sx = v => left + (right - left) * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo);
  const placed = stack(record.est, lo, hi);
  const tallest = Math.max(...placed.map(p => p.row)) + 1;
  const step = 7, base = top + 12 + tallest * step;
  const out = [];
  placed.forEach(({ i, b, row }) => {
    const m = studyMark(record.says[i], record.reg[i]);
    out.push(<Mark key={`s${i}`} x={sx(b * 0.1)} y={base - row * step - 3} size={2.6} shape={m.shape} c={m.c} hollow={!record.pub[i]} />);
  });
  out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, base + 2], [right, base + 2]]} />);
  for (let t = Math.ceil(lo * 2) / 2; t <= hi + 1e-9; t += 0.5) {
    out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[sx(t), base + 2], [sx(t), base + 5]]} />);
    if (Math.abs(t * 2 % 2) < 1e-9) out.push(<Tc key={`kt${t}`} x={sx(t)} y={base + 15} c={ink.axis} lo={1} hi={E - 1}>{String(t).replace('-', '−')}</Tc>);
  }
  out.push(<L key="eff" plain c={ink.text} sw={1.4} dash="4 3" p={[[sx(effect), top], [sx(effect), base + 2]]} />);
  lines.forEach((l, j) => out.push(<L key={`l${j}`} plain c={l.c} sw={2} p={[[sx(l.v), top], [sx(l.v), base + 2]]} />));
  out.push(<T key="xl" x={right} y={base + 27} a="end" c={ink.muted}>each study's estimate (SMD)</T>);
  return { marks: out, height: base + 32, sx };
}

export function RecordFigure({ record, effect, published }) {
  const studies = record.est.length, pub = record.pub.reduce((a, b) => a + b, 0);
  return <Figure id="record-strip">
    <Key items={[
      { name: 'reports randomisation and blinding (a square, also if registered)', shape: 'square', c: ink.shared },
      { name: 'registered beforehand', shape: 'diamond', c: ink.adapted },
      { name: 'neither', shape: 'circle', c: ink.neutral },
      { name: 'hollow: in the drawer', shape: 'circle', c: ink.muted, hollow: true },
      { name: 'true effect', line: true, c: ink.text, dash: '4 3' },
      { name: `pool of the ${pub} published`, line: true, c: ink.warn },
    ]} />
    <Canvas label={`One simulated record: ${studies} studies attempted, ${pub} published. Each study is a mark at its estimate; the true effect is ${effect}; the pool of the published studies lies at ${published.toFixed(2)} SMD.`} height={E => RecordStrip({ record, effect, E, lines: [] }).height}>
      {E => RecordStrip({ record, effect, E, lines: [{ v: published, c: ink.warn }] }).marks}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ approval, report, evidence */

export function TimelineFigure() {
  const steps = [
    { name: 'idea', note: 'which rung of the ladder?' },
    { name: 'approval', note: 'may it be done, and how?', shape: 'square', c: ink.shared, rule: 'committee, licence, consent' },
    { name: 'the work', note: 'randomise, blind, count' },
    { name: 'report', note: 'can a reader tell what was done?', shape: 'diamond', c: ink.adapted, rule: 'ARRIVE 2.0 (2020)' },
    { name: 'the record', note: 'does it hold? what is missing?', shape: 'circle', c: ink.warn, rule: 'only a reading of the record' },
    { name: 'first human study', note: 'Helsinki ¶21, ¶23 (2024)' },
  ];
  const pitch = 44;
  return <Figure id="timeline">
    <Canvas label={`One project on a timeline: ${steps.map(s => `${s.name}, ${s.note}${s.rule ? ` (${s.rule})` : ''}`).join('; ')}. ARRIVE item 14 makes the report name the approval; nothing makes the report or the approval into evidence.`} height={20 + steps.length * pitch + 10}>
      {E => {
        const out = [], x = 14;
        out.push(<L key="spine" plain c={ink.axis} sw={1.6} p={[[x, 16], [x, 16 + (steps.length - 1) * pitch + 8]]} />);
        steps.forEach((s, i) => {
          const y = 20 + i * pitch;
          if (s.shape) out.push(<Mark key={`m${i}`} x={x} y={y} shape={s.shape} c={s.c} size={4.6} />);
          else out.push(<Mark key={`m${i}`} x={x} y={y} shape="circle" c={ink.line} size={3} />);
          out.push(<T key={`n${i}`} x={x + 14} y={y + 3.5} a="start" c={s.c ?? ink.text} b={!!s.shape}>{s.name}</T>);
          out.push(<T key={`q${i}`} x={x + 14} y={y + 16} a="start" c={ink.neutral}>{s.note}</T>);
          if (s.rule) out.push(<T key={`r${i}`} x={x + 14} y={y + 28.5} a="start" c={ink.muted}>{s.rule}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ drawings of the processes
 * A study's path from animals to the record, who must agree where, and the path of human tissue.
 * Amber: what the checklist asks for; blue: registration; warn: design bias.  Boxes holding a
 * label are paths. */

const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const Shape = ({ p, c = ink.line, fill = ink.fill, o, sw = 1.3, dash }) => <L plain close p={p} c={c} fill={fill} o={o} sw={sw} dash={dash} />;
const Caption = ({ children }) => <figcaption className="neuro-caption-note">{children}</figcaption>;
/** A rat-brain section on a glass microscope slide, upper-left corner at (x, y), 104 × 26: the frosted
 *  label end (holding `label`, or covered by a blank sticker when `label` is null), the section cut
 *  across both hemispheres with the electrode's track in one of them, and stained cell bodies. */
function Slide({ x, y, label, c }) {
  const cx = x + 73, cy = y + 13;
  const brain = [[-24, -2], [-20, -9], [-10, -11], [-1, -9], [0, -6], [1, -9], [10, -11], [20, -9], [24, -2], [21, 6], [10, 10], [2, 9], [0, 11], [-2, 9], [-10, 10], [-21, 6]].map(([a, b]) => [a * 0.92, b]).map(([a, b]) => [cx + a, cy + b]);
  let seed = 7; const r = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const cells = Array.from({ length: 26 }, () => [cx - 20 + 40 * r(), cy - 7 + 14 * r()]).filter(([a, b]) => Math.abs(a - cx) > 2 && ((a - cx) / 20) ** 2 + ((b - cy) / 9.5) ** 2 < 0.8);
  return <g>
    <R x={x} y={y} w={104} h={26} c={ink.line} fill={ink.fill} sw={1.1} r={1} />
    <R x={x + 2} y={y + 2} w={42} h={22} c={label ? ink.line : c} fill={label ? ink.ground : c} o={label ? 1 : 0.35} sw={1} r={1} />
    {label && <T x={x + 23} y={y + 16.5} c={c}>{label}</T>}
    <Units>
      <path d={smooth(brain, true)} fill={tone.grey} stroke={tone.outline} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
      <path d={`M${cx + 10} ${cy - 10.5}L${cx + 9} ${cy + 3}`} stroke={tone.ink} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
      {cells.map(([a, b], i) => <circle key={i} cx={a} cy={b} r={0.7} fill={tone.pale} />)}
    </Units>
  </g>;
}
/** A cage seen from the side, upper-left corner at (x, y), w × h: a tub with a wire lid and bars. */
function Cage({ x, y, w, h }) {
  const out = [<L key="tub" plain c={ink.line} sw={1.2} p={[[x, y + 6], [x + 3, y + h], [x + w - 3, y + h], [x + w, y + 6]]} />, <L key="lid" plain c={ink.line} sw={1.4} p={[[x - 2, y + 6], [x + w + 2, y + 6]]} />];
  for (let i = 1; i < 8; i += 1) out.push(<L key={`b${i}`} plain c={ink.axis} sw={0.8} p={[[x + i * w / 8, y], [x + i * w / 8, y + 6]]} />);
  out.push(<L key="top" plain c={ink.axis} sw={0.8} p={[[x + 3, y], [x + w - 3, y]]} />);
  return <g>{out}</g>;
}
/** Sections 4 and 5: one rat study drawn as it is run, and where bias enters it; then the filter to the record. */
export function BiasPathFigure() {
  const H = 420;
  return <Figure id="bias-path">
    <Canvas max={236} height={H} label="One rat study drawn as it is run, top to bottom. Animals: four rats. Allocation: a coin splits them into two cages, coated electrode and plain electrode (randomisation); if the experimenter chooses instead, design bias enters, which Hirst and colleagues put at 0.07 SMD in their primary analysis and 0.16 in a secondary one. Implant: a rat with its head cap, weeks pass. Outcome reading: two microscope slides of the rat's brain with the electrode's track; on the left slide the label is covered, so the person counting cells does not know the group (blinding); on the right the label reads coated, so the reader knows. Analysis and report: a written report. Then a filter decides what is published: a significantly positive result always, a dull one with a chance of 1 in 10 in the simulated record, a registered study always; the other 9 dull results in 10 go to the drawer. The record a reader sees holds only what passed.">
      {() => {
        const out = [];
        const step = (k, y, name) => out.push(<T key={k} x={2} y={y} a="start" c={ink.text} b>{name}</T>);
        step('h1', 10, 'animals');
        out.push(<Units key="rats">{[4, 62, 120, 178].map(x => <Rodent key={x} at={{ x, y: 34, scale: 0.22 }} species="rat" />)}</Units>);
        step('h2', 52, 'allocation');
        out.push(<C key="coin" x={22} y={74} r={8} c={ink.shared} fill={ink.fill} sw={1.4} />, <C key="coin2" x={22} y={74} r={5.6} c={ink.shared} fill="none" sw={0.8} />);
        out.push(<L key="ca" c={ink.line} sw={1.2} head={4} p={[[31, 70], [48, 70]]} />, <L key="cb" c={ink.line} sw={1.2} head={4} p={[[31, 78], [40, 78], [40, 96], [144, 96], [144, 90]]} />);
        out.push(<Cage key="k1" x={52} y={64} w={74} h={22} />, <Cage key="k2" x={152} y={64} w={74} h={22} />);
        out.push(<Units key="caged">{[56, 90, 156, 190].map(x => <Rodent key={x} at={{ x, y: 85, scale: 0.15 }} species="rat" />)}</Units>);
        out.push(<T key="g1" x={89} y={60} c={ink.neutral}>coated</T>, <T key="g2" x={189} y={60} c={ink.neutral}>plain</T>);
        out.push(<T key="na" x={52} y={110} a="start" c={ink.shared}>coin: randomised</T>, <T key="nb" x={52} y={122} a="start" c={ink.warn}>chosen: +0.07 SMD</T>);
        step('h3', 142, 'implant');
        out.push(<Units key="imp"><Rodent at={{ x: 4, y: 172, scale: 0.4 }} species="rat" headcap /></Units>);
        out.push(<T key="ia" x={90} y={160} a="start" c={ink.muted}>electrode implanted;</T>, <T key="ib" x={90} y={172} a="start" c={ink.muted}>weeks pass</T>);
        step('h4', 192, 'outcome reading');
        out.push(<Slide key="s1" x={2} y={200} label={null} c={ink.shared} />, <Slide key="s2" x={128} y={200} label="coated" c={ink.warn} />);
        out.push(<T key="ra" x={2} y={240} a="start" c={ink.shared}>left: label covered (blinded)</T>, <T key="rb" x={2} y={252} a="start" c={ink.warn}>right: the reader knows</T>);
        step('h5', 272, 'analysis, report');
        out.push(<Units key="doc"><g>
          <path d="M4 279h24v32h-24z" fill={tone.tissue} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
          {[0, 1, 2, 3].map(i => <path key={i} d={`M7 ${283 + 3.4 * i}h${i === 3 ? 10 : 18}`} stroke={tone.faint} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />)}
          {[[8, 7], [13, 11], [18, 5]].map(([x, h], i) => <path key={i} d={`M${x} 308v${-h}h3v${h}z`} fill={tone.faint} stroke="none" />)}
        </g></Units>);
        // the publication filter
        const ys = [330, 362, 394];
        out.push(<L key="trunk" plain c={ink.line} sw={1.3} p={[[16, 311], [16, ys[2]]]} />);
        [['significantly positive:', ink.neutral], ['dull: 1 in 10 published', ink.muted], ['registered: always', ink.adapted]].forEach(([t, c], i) => {
          out.push(<L key={`f${i}`} c={c} sw={1.3} head={4} p={[[16, ys[i]], [32, ys[i]]]} />);
          out.push(<T key={`ft${i}`} x={36} y={ys[i] + 4} a="start" c={c}>{t}</T>);
        });
        out.push(<T key="ft0b" x={36} y={ys[0] + 16} a="start" c={ink.neutral}>published</T>);
        out.push(<T key="dr" x={36} y={ys[1] + 16} a="start" c={ink.muted}>9 in 10: the drawer</T>);
        // the journal (published) and the drawer, at the right
        out.push(<Units key="jd"><g>
          <path d="M196 322h30v26h-30z" fill={tone.tissue} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
          <path d="M196 322h4v26h-4z" fill={tone.white} stroke={tone.outline} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />
          {[0, 1, 2].map(i => <path key={i} d={`M204 ${329 + 4 * i}h17`} stroke={tone.faint} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />)}
          <path d="M192 368h38v16h-38z" fill={tone.skin} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
          <path d="M206 376h10" stroke={tone.outline} strokeWidth={1.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d="M194 368l3 -5h32l1 5" fill="none" stroke={tone.faint} strokeWidth={0.7} strokeDasharray="1.5 1.2" vectorEffect="non-scaling-stroke" />
        </g></Units>);
        out.push(<T key="jl" x={211} y={318} c={ink.muted}>journal</T>, <T key="dl" x={211} y={396} c={ink.muted}>drawer</T>);
        out.push(<T key="rec" x={2} y={416} a="start" c={ink.text} b>the record = what was published</T>);
        return out;
      }}
    </Canvas>
    <Caption>The two repairs that act inside the study stand where the bias enters: the coin at allocation, the covered label at the outcome reading. Hirst and colleagues’ 0.07 SMD (0.16 in a secondary analysis) is the difference they found for failing to randomise [source: <a href="#ref-hirst">Hirst and colleagues 2014</a>]. Registration acts after the report: a registered study is published whatever it found. The 1 in 10 is one of the record’s settings [choice]. Schematic: the section and its cells are drawn far larger than on a real slide.</Caption>
  </Figure>;
}

/** Section 3: one rat study, and what each text we read says about it, with dates. */
const PLACES = [
  ['EU', 'Directive 2010/63/EU, 2010', ['Art 4: the 3Rs, with replacement', '“wherever possible”']],
  ['USA', 'AWA 2132(g), as read 27 Dec 2026', ['“animal” excludes rats (Rattus),', 'mice (Mus) bred for research']],
  ['USA', 'PHS Policy (PHS-funded work)', ['“any live, vertebrate animal”:', 'rats and mice included']],
  ['USA', 'FDA BCI guidance, May 2021', ['supports the 3Rs (nonbinding);', 'GLP studies, 21 CFR Part 58']],
  ['UK', 'ASPA 1986 s.2A, from 1 Jan 2013', ['the Secretary of State must act', 'to ensure compliance with the 3Rs']],
  ['Great Britain', 'guidance, updated 13 July 2026', ['3 Home Office licences: place,', 'project and person']],
  ['UK government technical advice', 'updated 25 March 2026', ['inspectors judge whether harms', 'can be justified by benefits']],
  ['before people', 'Helsinki (WMA), October 2024', ['¶21: animal work as appropriate;', '¶23: ethics committee first']],
];
export function JurisdictionFigure() {
  return <Figure id="jurisdiction">
    <Canvas max={236} height={58 + PLACES.length * 54} label={`A laboratory rat, drawn from the side. One rat study meets different texts in different places. ${PLACES.map(([p, t, l]) => `${p}, ${t}: ${l.join(' ')}`).join('. ')}.`}>
      {() => {
        const out = [];
        out.push(<Units key="r"><Rodent at={{ x: 4, y: 26, scale: 0.5 }} species="rat" /></Units>);
        out.push(<T key="lr" x={100} y={14} a="start" c={ink.text} b>the same rat study</T>);
        const last = 50 + (PLACES.length - 1) * 54 - 4;
        out.push(<L key="trunk" plain c={ink.line} sw={1.3} p={[[8, 30], [8, last]]} />);
        PLACES.forEach(([place, text, lines], i) => {
          const y = 50 + i * 54;
          out.push(<L key={`b${i}`} c={ink.line} sw={1.2} head={4} p={[[8, y - 4], [16, y - 4]]} />);
          out.push(<T key={`p${i}`} x={18} y={y} a="start" c={ink.text} b>{place}</T>);
          out.push(<T key={`t${i}`} x={18} y={y + 12} a="start" c={ink.muted}>{text}</T>);
          lines.forEach((l, j) => out.push(<T key={`l${i}${j}`} x={18} y={y + 24 + 12 * j} a="start">{l}</T>));
        });
        return out;
      }}
    </Canvas>
    <Caption>Each branch holds only what that text says, with its date as the page gives it; none is a summary of the law of its place. The two US definitions point opposite ways for a purpose-bred rat: the Animal Welfare Act’s excludes it, the PHS Policy’s includes it, and the PHS Policy binds only work that the US Public Health Service conducts or funds. The last branch is an ethics statement, not a law, and governs the step to people; its ¶21 also asks that the welfare of research animals be respected.</Caption>
  </Figure>;
}

/** Section 9: the path of tissue and data from a patient to research, each object drawn, each text at its step. */
const CONSENT = [
  { name: 'patient', notes: ['having brain surgery'], h: 40,
    draw: y => <HumanFigure at={{ x: 31, y: y + 38, scale: 0.36 }} /> },
  { name: 'surgery: tissue removed', h: 50,
    notes: ['Human Tissue Act 2004, s.1', '(E, W and NI, says the HRA):', 'living donor: no consent', 'needed to store and use it', 'for approved research if', 'the researcher cannot', 'identify them (s.1(7)–(9));', 'deceased: “appropriate', 'consent” (s.1(1))'],
    draw: y => { const t = brainPoint('temporal', { x: 4, y: y + 2, scale: 0.46 }); return <g>
      <BrainLateral at={{ x: 4, y: y + 2, scale: 0.46 }} />
      <path d={smooth([[t[0] - 5, t[1] - 2], [t[0] + 1, t[1] - 4], [t[0] + 6, t[1] - 1], [t[0] + 4, t[1] + 4], [t[0] - 3, t[1] + 4]], true)} fill={tone.fluid} stroke={tone.ink} strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </g>; } },
  { name: 'slice, and biobank', h: 58,
    notes: ['Taipei (WMA, Oct 2016):', 'consent valid only if', 'informed; an independent', 'ethics committee approves,', 'with a right to monitor'],
    draw: y => <g>
      <CultureDish at={{ x: 31, y: y + 18, scale: 0.8 }} slice="cortex" />
      <path d={`M14 ${y + 44}h34v8h-34z`} fill={tone.bone} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
      {[0, 1, 2, 3, 4].map(i => <g key={i}>
        <path d={`M${17 + 6.6 * i} ${y + 46}v-9q0 -3 2 -3t2 3v9z`} fill={tone.fluid} stroke={tone.outline} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />
        <path d={`M${16.4 + 6.6 * i} ${y + 32}h5.2v3h-5.2z`} fill={tone.white} stroke={tone.outline} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
      </g>)}
    </g> },
  { name: 'research: tissue and data', h: 34,
    notes: ['Helsinki ¶32 (WMA, 2024):', 'consent to collect,', 'process and store', 'identifiable data and', 'material.', 'US Common Rule, 46.102(e):', 'a living person is a human', 'subject when biospecimens', 'are obtained by interacting', 'with them, or are', 'identifiable'],
    draw: y => <Monitor at={{ x: 14, y: y + 6 }} w={34} /> },
  { name: 'brain organoid', h: 40, branch: true,
    notes: ['grown from stem cells', '(drawn enlarged).', 'NASEM report, 2021:', 'far from a mature brain;', 'activity measures are not', 'enough to say if one is', 'conscious or feels pain'],
    draw: y => <g>
      <path d={`M14 ${y + 8}v20q0 10 17 10t17 -10v-20`} fill={tone.fluid} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
      <path d={`M15 ${y + 14}h32`} stroke={tone.faint} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
      <path d={smooth([[24, y + 29], [25, y + 23], [30, y + 20], [36, y + 22], [39, y + 27], [37, y + 33], [31, y + 35], [26, y + 34]], true)} fill={tone.grey} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
      <path d={smooth([[28, y + 25], [31, y + 23.5], [34, y + 26]])} fill="none" stroke={tone.faint} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
      <path d={smooth([[27, y + 30], [31, y + 31.5], [35, y + 29]])} fill="none" stroke={tone.faint} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
    </g> },
];
export function ConsentPathFigure() {
  let y = 4; const at = CONSENT.map(s => { const top = y; y += Math.max(s.h, 16 + s.notes.length * 12) + 12; return top; });
  return <Figure id="consent-path">
    <Canvas max={236} height={y} label={`The path of human tissue and data from a patient to research, each step drawn, with the text that speaks at it. ${CONSENT.map(s => `${s.name}${s.branch ? ' (a side branch from the biobank)' : ''}: ${s.notes.join(' ')}`).join('. ')}.`}>
      {() => {
        const out = [];
        CONSENT.forEach((s, i) => {
          const top = at[i];
          out.push(<Units key={`d${i}`}>{s.draw(top)}</Units>);
          out.push(<T key={`l${i}`} x={66} y={top + 10} a="start" c={ink.text} b>{s.name}</T>);
          s.notes.forEach((t, j) => out.push(<T key={`n${i}${j}`} x={66} y={top + 24 + 12 * j} a="start" c={ink.neutral}>{t}</T>));
          const next = CONSENT[i + 1];
          if (next && !next.branch) out.push(<L key={`a${i}`} c={ink.line} sw={1.3} head={4} p={[[31, top + s.h], [31, at[i + 1] - 2]]} />);
        });
        // the organoid branches off the biobank, not off research
        const bank = at[2] + 52, org = at[4] + 20;
        out.push(<L key="br" c={ink.line} sw={1.3} head={4} p={[[10, bank], [4, bank + 6], [4, org], [12, org]]} />);
        return out;
      }}
    </Canvas>
    <Caption>Each text speaks at one step, and each only in its own words. The Human Tissue Act is quoted from its own section 1; that it applies in England, Wales and Northern Ireland is the Health Research Authority’s summary. The two declarations are ethics statements of the World Medical Association, not laws. The Common Rule is US federal regulation; its exemptions and the research it applies to were not read. The organoid is drawn far larger than in life, and no size is given.</Caption>
  </Figure>;
}

/** Section 8, Deeper: why the two funnel corrections are outside their condition on this record.
 *  Points are drawn, not taken from the record. */
export function FunnelFigure() {
  let seed = 811; const r = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const many = Array.from({ length: 22 }, () => { const se = 0.08 + 0.9 * r() ** 1.3, z = 2 * r() - 1; return [0.35 + 1.1 * se * z, se]; }).filter(([x, se]) => x - 0.35 > -0.25 - 0.4 * se);
  const narrow = Array.from({ length: 18 }, () => { const se = 0.72 + 0.16 * r(), z = 2 * r() - 1; return [0.35 + 0.7 * z + 0.25, se]; });
  const panel = (out, key, top, pts, title, fill) => {
    const left = 20, right = 228, h = 96, X = v => left + (right - left) * (v + 0.9) / 2.6, Y = se => top + 12 + (h - 12) * se;
    out.push(<T key={`${key}t`} x={2} y={top} a="start" c={ink.text} b>{title}</T>);
    out.push(<L key={`${key}ax`} plain c={ink.axis} sw={1.1} p={[[left, top + 12], [left, top + h], [right, top + h]]} />);
    out.push(<L key={`${key}f1`} plain c={ink.axis} sw={1} dash="3 3" p={[[X(0.35), Y(0)], [X(0.35 - 1.1), Y(1)]]} />, <L key={`${key}f2`} plain c={ink.axis} sw={1} dash="3 3" p={[[X(0.35), Y(0)], [X(0.35 + 1.1), Y(1)]]} />);
    pts.forEach(([x, se], i) => out.push(<Mark key={`${key}p${i}`} x={X(x)} y={Y(se)} size={2.4} c={ink.neutral} />));
    if (fill) pts.filter(([x, se]) => x - 0.35 > 0.55 * se).forEach(([x, se], i) => out.push(<Mark key={`${key}m${i}`} x={X(0.7 - x)} y={Y(se)} size={2.4} c={ink.muted} hollow />));
    return { X, Y };
  };
  return <Figure id="funnel">
    <Canvas max={236} height={250} label="Two funnel sketches, drawn, not taken from the record. Each study is a point: its estimate across, its standard error down, so precise studies are at the top. Above, studies of many sizes form a funnel; the missing studies on the lower left can be mirrored in (hollow), and a line through the points can be read at the top, where the standard error is zero. Below, this record: every study has 5 to 10 animals per group, so all the points lie in one narrow horizontal band of standard error. A line through them can tilt either way, and there is little to mirror.">
      {() => {
        const out = [];
        const a = panel(out, 'a', 10, many, 'studies of many sizes', true);
        out.push(<L key="pet" c={ink.warn} sw={1.4} head={4} p={[[a.X(0.9), a.Y(0.95)], [a.X(0.42), a.Y(0.02)]]} />);
        const b = panel(out, 'b', 132, narrow, 'this record: 5 to 10 per group', false);
        out.push(<L key="pb1" plain c={ink.warn} sw={1.2} dash="4 3" p={[[b.X(0.1), b.Y(0.95)], [b.X(1.3), b.Y(0.02)]]} />, <L key="pb2" plain c={ink.warn} sw={1.2} dash="4 3" p={[[b.X(1.0), b.Y(0.95)], [b.X(-0.5), b.Y(0.02)]]} />);
        out.push(<T key="lx" x={228} y={246} a="end" c={ink.muted}>estimate across; error down</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'a published study', shape: 'circle', c: ink.neutral },
      { name: 'a study trim and fill would mirror in', shape: 'circle', c: ink.muted, hollow: true },
      { name: 'the precision-effect line, read at the top; below, two lines the narrow band allows', line: true, c: ink.warn },
    ]} />
    <Caption>Drawn to show the shapes only; no point is from the record. The precision-effect test reads its line where the error is zero, which needs points spread down the funnel. Trim and fill mirrors the most extreme studies across the middle, which needs a funnel to mirror. A record whose studies all have 5 to 10 animals per group gives neither.</Caption>
  </Figure>;
}

/* ------------------------------------------------------------ the claim: a coated electrode in a rat's cortex */

/** Opening: the object the whole page is about, at two zoom levels.  No number is drawn. */
export function ClaimFigure() {
  const rat = { x: 10, y: 48, scale: 0.7 };
  const cap = rodentPoint('headcap', rat, { species: 'rat' });
  const top = 66, depth = 112, white = 12, slab = { x: 6, y: top }, wire = 150;
  const tip = top + 92, clip = `resp-slab-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  return <Figure id="claim">
    <Canvas max={236} height={top + depth + white + 8} label="The claim, at two zoom levels. Above: a laboratory rat with a cemented head cap, under which an electrode enters the brain. Below, enlarged: a slab of the rat's cortex cut at right angles to the surface, with the electrode's shank running down from the surface. The shank is wrapped in the new coating. Neurons close to the shank are the cells an electrode can record from; reactive astrocytes and microglia gather round the shank, the start of a glial scar. The claim is that the coating keeps more of the nearby neurons alive. Schematic, not to scale.">
      {() => [
        <Units key="rat"><Rodent at={rat} species="rat" headcap /></Units>,
        <T key="lr" x={94} y={12} a="start" c={ink.text} b>a rat with an implant</T>,
        <T key="lc" x={94} y={25} a="start" c={ink.muted}>head cap over the skull</T>,
        <L key="lcl" plain c={ink.axis} sw={1} p={[[92, 22], [cap[0] + 5, cap[1] + 1]]} />,
        <C key="zc" x={cap[0]} y={cap[1] + 4} r={4} c={ink.text} fill="none" sw={1.2} />,
        <L key="z1" plain c={ink.axis} sw={1} dash="3 3" p={[[cap[0] - 3, cap[1] + 7], [slab.x, top]]} />,
        <L key="z2" plain c={ink.axis} sw={1} dash="3 3" p={[[cap[0] + 3, cap[1] + 7], [slab.x + 224, top]]} />,
        <Units key="slab"><CortexSlab at={slab} width={224} depth={depth} white={white} clear={[[0, 12, 112, 30], [0, 44, 112, 60], [0, 62, 112, 80], [0, 86, 138, 111]]} /></Units>,
        <Units key="cells">
          <clipPath id={clip}><path d={`M${slab.x} ${top}H${slab.x + 224}V${top + depth + white}H${slab.x}Z`} /></clipPath>
          <g clipPath={`url(#${clip})`}>
            <Pyramidal at={{ x: 128, y: top + 70, scale: 0.34 }} />
            <Pyramidal at={{ x: 173, y: top + 74, scale: 0.34 }} />
            <Pyramidal at={{ x: 206, y: top + 36, scale: 0.28 }} />
            <Astrocyte at={{ x: 138, y: top + 46, scale: 0.55 }} reactive toward={0} seed={4} />
            <Astrocyte at={{ x: 163, y: top + 56, scale: 0.55 }} reactive toward={180} seed={6} />
            <Microglia at={{ x: 162, y: top + 26, scale: 0.6 }} state="activated" seed={3} />
          </g>
          <Microwire at={{ x: wire, y: tip }} length={104} bare={6} width={4.4} />
          <path d={`M${wire - 3.6} ${top - 10}L${wire - 3.6} ${tip - 8}Q${wire} ${tip - 4} ${wire + 3.6} ${tip - 8}L${wire + 3.6} ${top - 10}`} fill={ink.text} fillOpacity={0.14} stroke={ink.text} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
        </Units>,
        <T key="a" x={10} y={top + 25} a="start" c={ink.text} b>coating</T>,
        <L key="al" plain c={ink.axis} sw={1} p={[[60, top + 22], [wire - 5, top + 22]]} />,
        <T key="b" x={10} y={top + 54} a="start" c={ink.text}>electrode shank</T>,
        <L key="bl" plain c={ink.axis} sw={1} p={[[106, top + 51], [wire - 5, top + 48]]} />,
        <T key="c" x={10} y={top + 75} a="start" c={ink.text}>neurons near it</T>,
        <L key="cl" plain c={ink.axis} sw={1} p={[[104, top + 72], [124, top + 72]]} />,
        <T key="d" x={10} y={top + 97} a="start" c={ink.text}>glial scar:</T>,
        <T key="d2" x={10} y={top + 108} a="start" c={ink.muted}>astrocytes, microglia</T>,
        <L key="dl" plain c={ink.axis} sw={1} p={[[80, top + 94], [133, top + 52]]} />,
        <T key="p" x={40} y={top - 4} a="start" c={ink.muted}>brain surface</T>,
      ]}
    </Canvas>
    <Caption>Schematic, not to scale: the shank, its coating and the cells are drawn far larger than they are, and the glial cells far fewer. The claim to be tested is about the bottom half: how many of the neurons near the shank are still there weeks later, with the coating and without it.</Caption>
  </Figure>;
}

/* ------------------------------------------------------------ which animals each text reaches */

const SPECIES = [
  { name: ['rat'], draw: x => <Rodent at={{ x: x - 20, y: 36, scale: 0.36 }} species="rat" tail="hanging" /> },
  { name: ['mouse'], draw: x => <Rodent at={{ x: x - 17, y: 36, scale: 0.3 }} species="mouse" tail="hanging" /> },
  { name: ['zebrafish', 'larva'], draw: x => <ZebrafishLarva at={{ x: x - 20, y: 30, scale: 0.38 }} /> },
  { name: ['squid'], draw: x => <Squid at={{ x: x - 19, y: 30, scale: 0.39 }} /> },
  { name: ['fly'], draw: x => <Fly at={{ x: x - 17, y: 24, scale: 0.34 }} /> },
];
/* in: inside the text's definition; out: excluded by it or outside it; '·': the quoted clause does not say */
const TEXTS = [
  { name: 'Animal Welfare Act 2132(g)', sub: 'USA; US Code, read 27 Dec 2026', marks: [['out'], ['out'], ['·'], ['·'], ['·']] },
  { name: 'PHS Policy, section III', sub: 'USA, PHS-funded work; 29 Dec 2026', marks: [['in'], ['in'], ['in'], ['out'], ['out']] },
  { name: 'Directive 2010/63/EU, Art 1(3)', sub: 'EU, 2010; read 29 Dec 2026', marks: [['in'], ['in'], ['once', 'feeding'], ['in'], ['out']] },
];
export function CoverageFigure() {
  const col = i => 24 + i * 47, rowH = 50, top = 78;
  return <Figure id="coverage">
    <Canvas max={236} height={top + TEXTS.length * rowH + 4} label={`Which animals three texts reach. Five animals are drawn: a rat, a mouse, a zebrafish larva, a squid and a fly. ${TEXTS.map(t => `${t.name} (${t.sub}): ${SPECIES.map((s, i) => `${s.name.join(' ')} ${t.marks[i].join(' ')}`).join(', ')}`).join('. ')}. In means inside the text's definition, out means excluded by it or outside it, a dot means the quoted clause does not say.`}>
      {() => {
        const out = [<Units key="animals">{SPECIES.map((s, i) => <g key={i}>{s.draw(col(i))}</g>)}</Units>];
        SPECIES.forEach((s, i) => s.name.forEach((n, j) => out.push(<T key={`n${i}${j}`} x={col(i)} y={64 + 11 * (j + (i % 2))} c={ink.muted}>{n}</T>)));
        TEXTS.forEach((t, r) => {
          const y = top + r * rowH;
          out.push(<L key={`rule${r}`} plain c={ink.axis} sw={0.8} p={[[2, y], [234, y]]} />);
          out.push(<T key={`t${r}`} x={2} y={y + 12} a="start" c={ink.text} b>{t.name}</T>);
          out.push(<T key={`s${r}`} x={2} y={y + 24} a="start" c={ink.muted}>{t.sub}</T>);
          t.marks.forEach((m, i) => m.forEach((w, j) => out.push(<T key={`m${r}${i}${j}`} x={col(i)} y={y + 38 + 10 * j} c={w === 'out' ? ink.neutral : w === '·' ? ink.muted : ink.text} b={w === 'in'}>{w}</T>)));
        });
        return out;
      }}
    </Canvas>
    <Caption>“in”: inside the text’s definition; “out”: excluded by it (the Animal Welfare Act’s rats and mice bred for research) or outside it (a squid or a fly is not a vertebrate); “·”: the clause we quote does not say. The PHS Policy binds only work its agencies conduct or fund. The Directive takes larval forms only once they feed independently. Each animal is drawn at its own scale.</Caption>
  </Figure>;
}
