import { Canvas, Figure, Key, Label, clampX, ink, textWidth } from './FormulationShared.jsx';
import './formulation-intuition.css';

/* Three counting drawings: the proxy-target trade (§2), the constant that a
 * loss chooses (§4) and labels selected by an old inspection rule (§8). Every
 * count drawn here is the count stated beside it. */

/* ------------------------------------------------ §2 · a proxy can improve while the outcome worsens */

export const PROXY_RULES = [
  { id: 'current', name: 'current rule', clicked: 40, useful: 30 },
  { id: 'variant', name: 'click-focused variant', clicked: 60, useful: 20 },
];

export function ProxyGridFigure() {
  const describe = PROXY_RULES.map(rule => `${rule.name}: 100 recommendations as a ten by ten grid, ${rule.clicked} clicked `
    + `(outlined), ${rule.useful} of those later rated useful (filled)`).join('. ');
  return <Figure id="proxy-grid" caption={<>One square per recommendation, 100 in each trial. The click rate rises
    from 40 to 60 outlined squares, while the filled squares, clicked recommendations later rated useful, fall
    from 30 to 20.</>}>
    <Key items={[
      { name: 'clicked, later rated useful', colour: ink.cyan, mark: 'block' },
      { name: 'clicked, not useful', colour: ink.blue, mark: 'block', fill: 'none' },
      { name: 'not clicked', colour: ink.axis, mark: 'block', fill: 'none' },
    ]} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => {
      const side = W >= 2 * (10 * 1.3 * fs) + 2 * fs;
      const cell = side ? Math.min(1.6 * fs, (W - 2 * fs) / 20) : Math.min(1.6 * fs, (W - 2) / 10);
      const panel = 3.0 * fs + 10 * cell + 0.4 * fs;
      return side ? panel : 2 * panel + 0.8 * fs;
    }}>{({ width: W, fs }) => {
      const side = W >= 2 * (10 * 1.3 * fs) + 2 * fs;
      const cell = side ? Math.min(1.6 * fs, (W - 2 * fs) / 20) : Math.min(1.6 * fs, (W - 2) / 10);
      const panel = 3.0 * fs + 10 * cell + 0.4 * fs;
      return PROXY_RULES.map((rule, index) => {
        const x0 = side ? 1 + index * (10 * cell + 2 * fs) : 1;
        const y0 = side ? 0 : index * (panel + 0.8 * fs);
        return <g key={rule.id}>
          <Label x={x0} y={y0 + 1.05 * fs} fill={ink.text} weight={600}>{rule.name}</Label>
          <Label x={x0} y={y0 + 2.5 * fs} fill={ink.neutral}>{`${rule.clicked} clicked · ${rule.useful} useful`}</Label>
          {Array.from({ length: 100 }, (_, cellIndex) => {
            const cx = x0 + (cellIndex % 10) * cell;
            const cy = y0 + 3.0 * fs + Math.floor(cellIndex / 10) * cell;
            const useful = cellIndex < rule.useful;
            const clicked = cellIndex < rule.clicked;
            const pad = Math.max(1.5, cell * 0.12);
            return <rect key={cellIndex} x={cx + pad} y={cy + pad} width={cell - 2 * pad} height={cell - 2 * pad} rx="1.5"
              fill={useful ? ink.cyan : 'none'} stroke={useful ? ink.cyan : clicked ? ink.blue : ink.axis}
              strokeWidth={clicked ? 1.5 : 1} />;
          })}
        </g>;
      });
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------ §4 · the constant a loss chooses */

const TARGETS = [1, 2, 12];
const CONSTANTS = [
  { c: 2, name: 'c = 2, the median' },
  { c: 5, name: 'c = 5, the mean' },
];
const LINE = [0, 13];

export function constantTotals(c) {
  return {
    absolute: TARGETS.reduce((sum, y) => sum + Math.abs(y - c), 0),
    squared: TARGETS.reduce((sum, y) => sum + (y - c) ** 2, 0),
  };
}

export function ConstantBaselineFigure() {
  const describe = CONSTANTS.map(({ c, name }) => {
    const totals = constantTotals(c);
    return `${name}: distances to the targets ${TARGETS.join(', ')} are ${TARGETS.map(y => Math.abs(y - c)).join(', ')}; `
      + `absolute total ${totals.absolute}, squared total ${totals.squared}`;
  }).join('. ');
  return <Figure id="constant-baseline" caption={<>The same three targets, 1, 2 and 12, with two candidate constants.
    Each horizontal segment is one target's distance from the constant, labelled with that distance and its
    square. The median 2 has the smaller absolute total, 11 against 14; the mean 5 has the smaller squared total,
    74 against 101, because squaring makes the distant 12 pull hardest.</>}>
    <Key items={[
      { name: 'target', colour: ink.light, mark: 'dot' },
      { name: 'constant prediction c', colour: ink.amber, line: true },
      { name: 'distance to a target', colour: ink.blue, line: true },
    ]} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => CONSTANTS.length * (1.6 * fs + 3 * 2.2 * fs + 2.6 * fs + 1.6 * fs + 0.8 * fs)}>{({ width: W, fs }) => {
      const left = 0.6 * fs;
      const right = W - 0.6 * fs;
      const x = value => left + (right - left) * (value - LINE[0]) / (LINE[1] - LINE[0]);
      const laneH = 2.2 * fs;
      const panelH = 1.6 * fs + 3 * laneH + 2.6 * fs + 1.6 * fs + 0.8 * fs;
      return CONSTANTS.map(({ c, name }, panel) => {
        const y0 = panel * panelH;
        const totals = constantTotals(c);
        const axisY = y0 + 1.6 * fs + 3 * laneH + 0.4 * fs;
        const ticks = (x(1) - x(0)) >= textWidth('12', fs) + 4 ? [0, 2, 4, 6, 8, 10, 12] : [0, 5, 10];
        return <g key={c}>
          <Label x={0} y={y0 + 1.05 * fs} fill={ink.amber} weight={600}>{name}</Label>
          {TARGETS.map((y, lane) => {
            const d = Math.abs(y - c);
            const text = `y = ${y}: |d| ${d}, d² ${d * d}`;
            const ly = y0 + 1.6 * fs + lane * laneH + 0.95 * fs;
            const sy = y0 + 1.6 * fs + lane * laneH + 1.55 * fs;
            const from = Math.min(x(y), x(c));
            return <g key={y}>
              <Label x={clampX(from, textWidth(text, fs), W, 'start')} y={ly} fill={ink.blue}>{text}</Label>
              {d > 0 && <line x1={x(c)} x2={x(y)} y1={sy} y2={sy} stroke={ink.blue} strokeWidth="2.2" />}
              <line x1={x(c)} x2={x(c)} y1={sy - 0.4 * fs} y2={sy + 0.4 * fs} stroke={ink.amber} strokeWidth="2" />
              <circle cx={x(y)} cy={sy} r={0.3 * fs} fill={ink.light} />
            </g>;
          })}
          <line x1={x(c)} x2={x(c)} y1={axisY - 0.7 * fs} y2={axisY} stroke={ink.amber} strokeWidth="2.4" />
          <line className="fm-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
          {TARGETS.map(y => <circle key={y} cx={x(y)} cy={axisY} r={0.34 * fs} fill={ink.light} />)}
          {ticks.map(value => <g key={value}>
            <line className="fm-axis" x1={x(value)} x2={x(value)} y1={axisY} y2={axisY + 4} />
            <Label x={clampX(x(value), textWidth(value, fs), W)} y={axisY + 5 + fs} anchor="middle" fill={ink.neutral}>{value}</Label>
          </g>)}
          <Label x={0} y={axisY + 2.6 * fs + 0.4 * fs} fill={ink.text}>{`absolute total ${totals.absolute} · squared total ${totals.squared}`}</Label>
        </g>;
      });
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------ §8 · labels selected by the old rule */

export const SELECTION = { parts: 1000, inspected: 100, defective: 20 };

export function SelectiveLabelsFigure() {
  const { parts, inspected, defective } = SELECTION;
  const fewest = defective;
  const most = defective + (parts - inspected);
  const describe = `${parts} produced parts as a grid of dots. The first ${inspected} were inspected: ${defective} of them are `
    + `defective (filled) and ${inspected - defective} are not (rings). The other ${parts - inspected} were never inspected `
    + `and carry no label (small grey dots). Beneath, a scale of possible defective totals from 0 to ${parts}: the `
    + `labels allow anything from ${fewest} to ${most}.`;
  return <Figure id="selective-labels" caption={<>Constructed counts. The inspected parts are the first {inspected},
    in the top rows; {defective} of them are defective, so the inspected defect rate is 20%. The {parts - inspected} grey
    dots have no label at all. Without further assumptions the whole batch could hold as few as {fewest} defective
    parts or as many as {most}, the bracket on the scale: between 2% and 92%. That width comes from absent evidence
    about the {parts - inspected}, not from a poor classifier.</>}>
    <Key items={[
      { name: 'inspected, defective', colour: ink.rose, mark: 'dot' },
      { name: 'inspected, not defective', colour: ink.cyan, mark: 'ring' },
      { name: 'never inspected: unknown', colour: ink.muted, mark: 'dot' },
    ]} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => {
      const cols = W >= 40 * 1.0 * fs ? 40 : 25;
      const pitch = Math.min(1.1 * fs, (W - 2) / cols);
      return (parts / cols) * pitch + 6.2 * fs;
    }}>{({ width: W, fs }) => {
      const cols = W >= 40 * fs ? 40 : 25;
      const pitch = Math.min(1.1 * fs, (W - 2) / cols);
      const r = pitch * 0.32;
      const dots = Array.from({ length: parts }, (_, index) => {
        const cx = 1 + (index % cols) * pitch + pitch / 2;
        const cy = Math.floor(index / cols) * pitch + pitch / 2;
        if (index >= inspected) return <circle key={index} cx={cx} cy={cy} r={r * 0.7} fill={ink.axis} />;
        /* every fifth inspected part is defective: 20 of 100 */
        return index % 5 === 0
          ? <circle key={index} cx={cx} cy={cy} r={r * 1.15} fill={ink.rose} />
          : <circle key={index} cx={cx} cy={cy} r={r} fill="none" stroke={ink.cyan} strokeWidth="1.4" />;
      });
      const gridBottom = (parts / cols) * pitch;
      const left = 0.6 * fs;
      const right = W - 0.6 * fs;
      const x = count => left + (right - left) * count / parts;
      const barY = gridBottom + 2.9 * fs;
      const rangeText = `${fewest} to ${most}: 2% to 92%`;
      return <>
        {dots}
        <Label x={left} y={gridBottom + 1.5 * fs} fill={ink.text}>possible defective total</Label>
        <rect x={x(fewest)} y={barY - 0.8 * fs} width={x(most) - x(fewest)} height={1.6 * fs} fill={ink.roseFill} stroke={ink.rose} strokeWidth="1.4" />
        <Label x={(x(fewest) + x(most)) / 2} y={barY + 0.35 * fs} anchor="middle" fill={ink.rose}>{rangeText}</Label>
        <line className="fm-axis" x1={left} x2={right} y1={barY + 0.8 * fs + 3} y2={barY + 0.8 * fs + 3} />
        {[0, 500, 1000].map(value => <g key={value}>
          <line className="fm-axis" x1={x(value)} x2={x(value)} y1={barY + 0.8 * fs + 3} y2={barY + 0.8 * fs + 7} />
          <Label x={clampX(x(value), textWidth(value, fs), W)} y={barY + 0.8 * fs + 8 + fs} anchor="middle" fill={ink.neutral}>{value}</Label>
        </g>)}
      </>;
    }}</Canvas>
  </Figure>;
}
