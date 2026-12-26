import { Canvas, Figure, ink, Key, L, Mark, R, T, Tc } from './ResponsibleShared.jsx';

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
    <Canvas label="The club noticeboard. Four cards are pinned: three report that waxed chains lasted longer, and one, pinned before the test began, says the member will post whatever happens. Below the board, in a drawer, three cards were never pinned: their waxed and plain chains lasted about the same." height={64 + cards.reduce((a, c) => a + (c.more ? 40 : 28), 0) + drawer.length * 26}>
      {E => {
        const out = [], left = 6, right = E - 6, w = right - left;
        const boardH = cards.reduce((a, c) => a + (c.more ? 40 : 28), 0) + 6;
        out.push(<T key="h" x={left} y={12} a="start" c={ink.text} b>the club noticeboard</T>);
        out.push(<R key="b" x={left} y={18} w={w} h={boardH} c={ink.line} />);
        let y = 24;
        cards.forEach((card, i) => {
          const before = card.kind === 'before', h = card.more ? 34 : 20;
          out.push(<R key={`c${i}`} x={left + 8} y={y} w={w - 16} h={h} c={before ? ink.adapted : ink.neutral} sw={before ? 2 : 1.2} />);
          out.push(<T key={`t${i}`} x={left + 14} y={y + 13.5} a="start" c={before ? ink.adapted : ink.text}>{card.text}</T>);
          if (card.more) out.push(<T key={`m${i}`} x={left + 14} y={y + 27.5} a="start" c={ink.adapted}>{card.more}</T>);
          y += h + 8;
        });
        const dy = 18 + boardH + 6;
        out.push(<T key="dh" x={left} y={dy + 10} a="start" c={ink.muted}>the drawer: never pinned</T>);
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
  { name: 'existing data', q: ['what was already measured', 'with this coating or its parts?'] },
  { name: 'simulation', q: ['how far does heat or charge', 'spread from the electrode?'] },
  { name: 'bench test', q: ['does the coating crack or', 'corrode in warm saline?'] },
  { name: 'human tissue', q: ['do donated cells grow', 'on it in a dish?'] },
  { name: 'animal', q: ['how many cells survive near it', 'after 8 weeks in a living brain?'], animal: true },
  { name: 'person', q: ['does it help the person', 'it was made for?'] },
];

export function LadderFigure() {
  const pitch = 40;
  return <Figure id="ladder">
    <Canvas label={`The question ladder, from the cheapest rung to the last: ${RUNGS.map(r => `${r.name}: ${r.q.join(' ')}`).join('; ')}.`} height={20 + RUNGS.length * pitch + 26}>
      {E => {
        const out = [], x0 = 10, rail = 18;
        out.push(<L key="r1" plain c={ink.axis} sw={2} p={[[x0, 14], [x0, 14 + RUNGS.length * pitch]]} />);
        out.push(<L key="r2" plain c={ink.axis} sw={2} p={[[x0 + rail, 14], [x0 + rail, 14 + RUNGS.length * pitch]]} />);
        RUNGS.forEach((r, i) => {
          const y = 22 + i * pitch;
          out.push(<L key={`g${i}`} plain c={r.animal ? ink.text : ink.line} sw={r.animal ? 3 : 1.6} p={[[x0, y], [x0 + rail, y]]} />);
          out.push(<T key={`n${i}`} x={x0 + rail + 8} y={y + 3.5} a="start" c={ink.text} b={r.animal}>{`${i + 1} ${r.name}`}</T>);
          out.push(<T key={`q${i}`} x={x0 + rail + 8} y={y + 16} a="start" c={ink.muted}>{r.q[0]}</T>);
          out.push(<T key={`p${i}`} x={x0 + rail + 8} y={y + 28.5} a="start" c={ink.muted}>{r.q[1]}</T>);
        });
        const yb = 14 + RUNGS.length * pitch + 14;
        out.push(<T key="foot" x={x0} y={yb} a="start" c={ink.muted}>climb only as high as needed</T>);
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
