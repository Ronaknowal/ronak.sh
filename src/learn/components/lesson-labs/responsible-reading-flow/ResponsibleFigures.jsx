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

/* ------------------------------------------------------------------ drawings of the processes
 * A study's path from animals to the record, who must agree where, and the path of human tissue.
 * Amber: what the checklist asks for; blue: registration; warn: design bias.  Boxes holding a
 * label are paths. */

const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const oval = (cx, cy, rx, ry = rx, n = 36) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos(2 * Math.PI * i / n), cy + ry * Math.sin(2 * Math.PI * i / n)]);
const Shape = ({ p, c = ink.line, fill = ink.fill, o, sw = 1.3, dash }) => <L plain close p={p} c={c} fill={fill} o={o} sw={sw} dash={dash} />;
const Caption = ({ children }) => <figcaption className="neuro-caption-note">{children}</figcaption>;
const rat = (x, y, c, key) => [
  <L key={`${key}t`} plain c={c} sw={1.2} p={[[x - 10, y + 1], [x - 15, y - 2], [x - 19, y]]} />,
  <Shape key={`${key}b`} p={oval(x, y, 10, 5)} c={c} fill={c} o={0.25} sw={1.2} />,
  <Shape key={`${key}h`} p={oval(x + 11, y - 1, 4.5, 3.5)} c={c} fill={c} o={0.25} sw={1.2} />,
];

/** Sections 4 and 5: where bias enters one study, where each repair blocks it, and the filter to the record. */
export function BiasPathFigure() {
  const steps = ['animals', 'allocation', 'implant', 'outcome reading', 'analysis', 'report'];
  return <Figure id="bias-path">
    <Canvas max={236} height={318} label="The path of one rat study, top to bottom: animals, allocation to groups, implant, reading the outcome, analysis, report. At allocation a coin (randomisation) or the experimenter's choice; choosing adds design bias, which Hirst and colleagues put at 0.07 SMD in their primary analysis and 0.16 in a secondary one. At the outcome reading, a reader who does not know the groups (blinding) or one who does. After the report, a filter decides what is published: a significantly positive result always, a dull one with a chance of 1 in 10 in the simulated record, a registered study always. The record a reader sees holds only what passed.">
      {() => {
        const out = [], y0 = 6, gap = 32;
        steps.forEach((name, i) => {
          const y = y0 + gap * i;
          out.push(<Shape key={`s${i}`} p={box(4, y, 104, 20)} c={ink.neutral} fill={ink.neutral} o={0.08} sw={1.2} />);
          out.push(<T key={`l${i}`} x={56} y={y + 14}>{name}</T>);
          if (i < steps.length - 1) out.push(<L key={`a${i}`} c={ink.line} sw={1.3} head={4} p={[[56, y + 20], [56, y + gap]]} />);
        });
        const note = (i, a, b) => {
          const y = y0 + gap * i;
          out.push(<L key={`n${i}`} plain c={ink.axis} sw={1} p={[[108, y + 10], [116, y + 10]]} />);
          out.push(<T key={`na${i}`} x={120} y={y + 7} a="start" c={ink.shared}>{a[0]}</T>, <T key={`nb${i}`} x={120} y={y + 19} a="start" c={ink.warn}>{b[0]}</T>);
        };
        note(1, ['coin: randomised'], ['choice: +0.07 SMD']);
        note(3, ['blinded reader'], ['reader who knows']);
        // the publication filter
        const r = y0 + gap * 5 + 20, ys = [r + 22, r + 48, r + 74];
        out.push(<L key="trunk" plain c={ink.line} sw={1.3} p={[[56, r], [56, ys[2]]]} />);
        [['significantly positive:', ink.neutral], ['dull: 1 in 10 published', ink.muted], ['registered: always', ink.adapted]].forEach(([t, c], i) => {
          if (i === 0) out.push(<T key="ft0b" x={78} y={ys[0] + 16} a="start" c={c}>published</T>);
          out.push(<L key={`f${i}`} c={c} sw={1.3} head={4} p={[[56, ys[i]], [74, ys[i]]]} />);
          out.push(<T key={`ft${i}`} x={78} y={ys[i] + 4} a="start" c={c}>{t}</T>);
        });
        out.push(<T key="dr" x={78} y={ys[1] + 16} a="start" c={ink.muted}>9 in 10: the drawer</T>);
        out.push(<T key="rec" x={2} y={314} a="start" c={ink.text} b>the record = what was published</T>);
        return out;
      }}
    </Canvas>
    <Caption>The two repairs that act inside the study stand where the bias enters: the coin at allocation, the blinded reader at the outcome. Hirst and colleagues’ 0.07 SMD (0.16 in a secondary analysis) is the difference they found for failing to randomise [source]. Registration acts after the report: a registered study is published whatever it found. The 1 in 10 is one of the record’s settings [choice].</Caption>
  </Figure>;
}

/** Section 3: one rat study, and what each text we read says about it, with dates. */
const PLACES = [
  ['EU', 'EC web page (no date given)', ['the “Three Rs”; a final goal of', 'full replacement']],
  ['USA', 'AWA 2132(g), as read 27 Dec 2026', ['“animal” excludes rats (Rattus),', 'mice (Mus) bred for research']],
  ['USA', 'FDA BCI guidance, May 2021', ['supports the 3Rs (nonbinding);', 'GLP studies, 21 CFR Part 58']],
  ['Great Britain', 'guidance, updated 13 July 2026', ['3 Home Office licences: place,', 'project and person']],
  ['UK government technical advice', 'updated 25 March 2026', ['inspectors judge whether harms', 'can be justified by benefits']],
  ['before people', 'Helsinki (WMA), October 2024', ['¶21: animal work as appropriate;', '¶23: ethics committee first']],
];
export function JurisdictionFigure() {
  return <Figure id="jurisdiction">
    <Canvas max={236} height={58 + PLACES.length * 54} label={`One rat study meets different texts in different places. ${PLACES.map(([p, t, l]) => `${p}, ${t}: ${l.join(' ')}`).join('. ')}.`}>
      {() => {
        const out = [];
        out.push(...rat(30, 16, ink.neutral, 'r'));
        out.push(<T key="lr" x={56} y={20} a="start" c={ink.text} b>the same rat study</T>);
        const last = 50 + (PLACES.length - 1) * 54 - 4;
        out.push(<L key="trunk" plain c={ink.line} sw={1.3} p={[[8, 26], [8, last]]} />);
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
    <Caption>Each branch holds only what that text says, with its date as the page gives it; none is a summary of the law of its place. The US branches together still say nothing about whether a rat study is overseen there: other US rules, which we did not read, may cover rats and mice. The last branch is an ethics statement, not a law, and governs the step to people; its ¶21 also asks that the welfare of research animals be respected.</Caption>
  </Figure>;
}

/** Section 9: the path of tissue and data from a patient to research. */
export function ConsentPathFigure() {
  const stages = [
    ['patient', []],
    ['surgery: tissue removed', ['Human Tissue Act, as the HRA', 'summarises it (1 September 2025):', 'living donors: may be used without', 'consent if ethically approved and', 'the researcher cannot identify', 'them; deceased: consent always']],
    ['biobank', ['Taipei (WMA, revised Oct 2016):', 'consent valid only if informed;', 'an independent ethics committee', 'approves, with a right to monitor']],
    ['research: tissue and data', ['Helsinki ¶32 (WMA, October 2024):', 'consent to collect, process, store', 'identifiable data and material']],
  ];
  let y = 4; const at = stages.map(([, notes]) => { const top = y; y += 22 + notes.length * 12 + (notes.length ? 14 : 10); return top; });
  return <Figure id="consent-path">
    <Canvas max={236} height={y} label={`The path of human tissue and data from a patient to research, with the text that speaks at each step. ${stages.map(([s, n]) => `${s}${n.length ? `: ${n.join(' ')}` : ''}`).join('. ')}.`}>
      {() => {
        const out = [];
        stages.forEach(([name, notes], i) => {
          const top = at[i];
          out.push(<Shape key={`s${i}`} p={box(4, top, 160, 18)} c={i === 0 ? ink.shared : ink.neutral} fill={i === 0 ? ink.shared : ink.neutral} o={0.1} sw={1.2} />);
          out.push(<T key={`l${i}`} x={10} y={top + 13} a="start" c={ink.text} b>{name}</T>);
          notes.forEach((t, j) => out.push(<T key={`n${i}${j}`} x={16} y={top + 32 + 12 * j} a="start" c={j === 0 ? ink.muted : ink.neutral}>{t}</T>));
          if (i < stages.length - 1) out.push(<L key={`a${i}`} c={ink.line} sw={1.3} head={4} p={[[11, top + 18], [11, at[i + 1]]]} />);
        });
        return out;
      }}
    </Canvas>
    <Caption>Each text speaks at one step, and each only in its own words: the Human Tissue Act through the HRA’s summary, and only in England, Wales and Northern Ireland; the two declarations are ethics statements of the World Medical Association, not laws.</Caption>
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
