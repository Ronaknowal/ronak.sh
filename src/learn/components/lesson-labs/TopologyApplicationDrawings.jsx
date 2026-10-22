// Static drawings for sections 7-12 of the Topology & TDA lesson (T18-T26).
// Data come from executed programmes (topology-reading-data.js, topology-reading-fixtures.js)
// and from the lesson's JavaScript models; check-content-r5.mjs recomputes the printed values.
import { mapperGraph } from '../../data/topology-tda-models.js';
import { cubicalBars } from '../../data/topology-reading-models.js';
import { DIGIT_EXAMPLES, DIGIT_LOOP_SHARES } from '../../data/topology-reading-data.js';
import { EVALUATION_FIXTURE } from '../../data/topology-reading-fixtures.js';
import { AMBER, AMBER_FILL, Arrow, Axis, CYAN, Dot, FACE_FILL, Fig, INK, INTERVAL_HUES, Label, MUTED,
  Marker, NEUTRAL, PAPER, Panel, fmt, frame } from './TopologyReadingKit.jsx';

// Sequential lightness ramp for pixel values: charcoal (low) to pale sand (high).
export function rampColour(value, max) {
  const t = Math.max(0, Math.min(1, value / max));
  const mix = (a, b) => Math.round(a + (b - a) * t);
  return `rgb(${mix(36, 236)}, ${mix(34, 226)}, ${mix(31, 200)})`;
}

// T18 — closed pixels share their edges and corners, which enter at the smallest incident value.
export function CubicalAnatomyDrawing() {
  const values = [[1, 3], [2, 4]];
  const s = 96;
  const x0 = 80;
  const y0 = 24;
  const cell = (r, c) => [x0 + c * s, y0 + r * s];
  return <Fig id="T18" label="A 2 by 2 block of closed pixels with values 1, 3, 2, 4; each shared edge and the shared centre corner enters at the smallest value of the pixels containing it"
    caption={<>Each pixel is a closed square that enters when the threshold reaches its value. A cell shared by several pixels must be present as soon as any of them is, so it enters at the <em>smallest</em> incident value: the edge between 1 and 3 enters at 1, the edge between 3 and 4 at 3, and the centre corner, shared by all four, at 1. Two pixels that touch only at a corner already share that corner, so ink connects diagonally (8-connectivity) under this construction.</>}>
    <Panel label="Cubical cells with their entry values" viewBox="0 0 352 252">
      {values.flatMap((row, r) => row.map((v, c) => {
        const [x, y] = cell(r, c);
        return <g key={`${r}${c}`}>
          <rect x={x} y={y} width={s} height={s} fill={rampColour(v, 5)} fillOpacity={0.55} stroke={NEUTRAL} strokeOpacity={0.4} />
          <Label x={x + s / 2 + (c ? 18 : -18)} y={y + s / 2 + (r ? 26 : -12)} size={20} weight={600} tone={v >= 3 ? '#1b1a17' : INK}>{v}</Label>
        </g>;
      }))}
      {[[x0 + s, y0, x0 + s, y0 + s, 'min(1,3) = 1', x0 + s, y0 - 7, 'middle'],
        [x0, y0 + s, x0 + s, y0 + s, 'min(1,2) = 1', x0 - 6, y0 + s + 4, 'end'],
        [x0 + s, y0 + s, x0 + 2 * s, y0 + s, 'min(3,4) = 3', x0 + 2 * s + 6, y0 + s + 4, 'start'],
        [x0 + s, y0 + s, x0 + s, y0 + 2 * s, 'min(2,4) = 2', x0 + s, y0 + 2 * s + 18, 'middle']]
        .map(([a, b, c, d, text, lx, ly, anchor], i) => <g key={i}>
          <line x1={a} y1={b} x2={c} y2={d} stroke={AMBER} strokeWidth={4} />
          <Label x={lx} y={ly} anchor={anchor} size={11} tone={AMBER}>{text}</Label>
        </g>)}
      <Dot x={x0 + s} y={y0 + s} r={6} fill={AMBER} />
      <Label x={x0 + s + 10} y={y0 + s - 10} anchor="start" size={11} tone={AMBER}>corner: min = 1</Label>
    </Panel>
  </Fig>;
}

// T18b — the elder rule on the "Two basins" preset.
export const TWO_BASINS = [1, 3, 2, 3, 3, 3, 3, 3, 3];
export function ElderRuleDrawing() {
  const s = 26;
  const bars = cubicalBars(TWO_BASINS, 3).filter(bar => bar.dimension === 0);
  const snapshot = (threshold, x0) => <g key={threshold}>
    {TWO_BASINS.map((v, i) => {
      const r = Math.floor(i / 3);
      const c = i % 3;
      const inside = v <= threshold;
      const younger = i === 2;
      return <rect key={i} x={x0 + c * s} y={24 + r * s} width={s} height={s}
        fill={inside ? (younger && threshold < 3 ? AMBER_FILL : FACE_FILL) : 'none'}
        stroke={younger && inside ? AMBER : NEUTRAL} strokeOpacity={inside ? 0.9 : 0.25} strokeWidth={younger && inside ? 2 : 1} />;
    })}
    <Label x={x0 + 1.5 * s} y={124} size={12}>{`ε = ${threshold}`}</Label>
  </g>;
  const bx = v => 60 + (v - 1) * 100;
  return <Fig id="T18b" label="Two basins: a component born at 1 and one born at 2 merge at 3; the younger one's bar [2, 3) ends and the elder's [1, ∞) continues"
    caption={<>Top row 1, 3, 2; every other pixel 3. At ε = 1 the left pixel starts a component; at ε = 2 the right pixel starts another (amber). At ε = 3 they merge. The <strong>elder rule</strong> decides which bar ends: the class born later dies, so the bars are [1, ∞) and [2, 3). When both were born at the same value, as in §5, the choice is free.</>}>
    <Panel label="Two basins snapshots and H0 bars" viewBox="0 0 352 244">
      {[1, 2, 3].map((t, i) => snapshot(t, 32 + i * 110))}
      <Label x={20} y={170} anchor="start" size={12} tone={MUTED}>H₀</Label>
      {bars.map((bar, i) => {
        const y = 170 + i * 30;
        const end = bar.death === Infinity ? bx(3.8) : bx(bar.death);
        const young = bar.birth === 2;
        return <g key={i}>
          <line x1={bx(bar.birth)} y1={y} x2={end} y2={y} stroke={young ? AMBER : NEUTRAL} strokeWidth={5} />
          {bar.death === Infinity && <Arrow x1={end - 4} y1={y} x2={end + 6} y2={y} tone={NEUTRAL} head={8} />}
          <Label x={bx(bar.birth)} y={y - 8} anchor="start" size={11} tone={young ? AMBER : INK}>
            {`[${bar.birth}, ${bar.death === Infinity ? '∞' : bar.death})${young ? ': younger, dies' : ': elder, survives'}`}</Label>
        </g>;
      })}
      <Axis x0={bx(1)} x1={bx(3.8)} y={222} scale={bx} ticks={[1, 2, 3]} label="ε" />
    </Panel>
  </Fig>;
}

// T19 — four real digits with their long H1 bars, then the per-class shares.
export function DigitsDrawing() {
  const s = 12;
  const inkAxis = v => 200 + (16 - v) / 16 * 136;
  return <Fig id="T19" wide label="Four scikit-learn digit images with their long H1 bars under the superlevel ink filtration, and the share of each class with 0, 1 or 2 long loops"
    caption={<>Real 8 × 8 images (ink 0–16, lighter = more ink). Pixels enter as the ink threshold falls, so a loop is born when a ring of strokes closes and dies when its last hole pixel fills. Bars run from ink at birth (left) to ink at death; only bars lasting at least 4 of 16 ink units are drawn. The 0 has one loop, the 1 none, image 8 two. In image 18 the upper loop’s interior already carries ink 10–12, so at this resolution it is a filled blob and only the lower loop counts. Strokes touching at a corner connect, as in the cubical anatomy above.</>}>
    {DIGIT_EXAMPLES.map(digit => <Panel key={digit.index} size="digit" title={`image ${digit.index} (label ${digit.label})`}
      label={`Digit image ${digit.index} with long loops ${digit.loops.map(([b, d]) => `[${b}, ${d})`).join(', ') || 'none'}`} viewBox="0 0 352 116">
      {digit.rows.flatMap((row, r) => row.map((v, c) => <rect key={`${r}-${c}`} x={20 + c * s} y={10 + r * s} width={s} height={s}
        fill={rampColour(v, 16)} stroke={PAPER} strokeWidth={0.6} />))}
      <line x1={inkAxis(16)} y1={92} x2={inkAxis(0)} y2={92} stroke={MUTED} />
      {[16, 8, 0].map(t => <g key={t}><line x1={inkAxis(t)} y1={92} x2={inkAxis(t)} y2={96} stroke={MUTED} />
        <Label x={inkAxis(t)} y={110} size={11}>{t}</Label></g>)}
      <Label x={inkAxis(16) - 6} y={22} anchor="end" size={11} tone={MUTED}>H₁</Label>
      {digit.loops.length === 0 && <Label x={268} y={50} size={12} tone={MUTED}>no long loop</Label>}
      {digit.loops.map(([birth, death], i) => <g key={i}>
        <line x1={inkAxis(birth)} y1={30 + i * 22} x2={inkAxis(death)} y2={30 + i * 22} stroke={AMBER} strokeWidth={5} />
        <Label x={inkAxis(birth)} y={46 + i * 22} anchor="start" size={11}>{`[${birth} → ${death})`}</Label>
      </g>)}
    </Panel>)}
    <Panel size="wide" label="Share of each digit class with zero, one or two long loops" viewBox="0 0 352 330"
      title="share of images with 0 / 1 / 2 long loops (lifetime ≥ 4 ink units)">
      {[['0 loops', 'rgba(222,213,191,0.25)'], ['1 loop', 'rgba(222,213,191,0.6)'], ['2 loops', AMBER]].map(([text, fill], i) =>
        <g key={text}><rect x={60 + i * 92} y={10} width={14} height={14} fill={fill} /><Label x={80 + i * 92} y={22} anchor="start" size={11}>{text}</Label></g>)}
      {DIGIT_LOOP_SHARES.map((row, i) => {
        const y = 40 + i * 28;
        let x = 40;
        return <g key={row.label}>
          <Label x={28} y={y + 15} anchor="end" size={12}>{row.label}</Label>
          {row.shares.map((share, k) => {
            const w = share * 290;
            const seg = <g key={k}>
              <rect x={x} y={y} width={w} height={20} fill={['rgba(222,213,191,0.25)', 'rgba(222,213,191,0.6)', AMBER][k]} stroke={PAPER} strokeWidth={0.8} />
              {share >= 0.12 && <Label x={x + w / 2} y={y + 15} size={11} tone={k === 0 ? INK : '#1b1a17'}>{`${Math.round(share * 1000) / 10}%`}</Label>}
            </g>;
            x += w;
            return seg;
          })}
        </g>;
      })}
    </Panel>
  </Fig>;
}

// T20 — a delay pair read off one signal, then three delays.
export function DelayDrawing() {
  const tau = Math.PI / 2;
  const t = 2.2;
  const tx = v => 30 + v / (2 * Math.PI) * 292;
  const ty = v => 70 - v * 44;
  const curve = Array.from({ length: 121 }, (_, i) => i / 120 * 2 * Math.PI);
  const loop = delay => Array.from({ length: 121 }, (_, i) => {
    const time = i / 120 * 2 * Math.PI;
    return [Math.cos(time), Math.cos(time - delay)];
  });
  return <Fig id="T20" label="The signal cos t with s(t) and s(t − τ) marked, the point they make in the plane, and the delay curves for τ = 0, π/6 and π/2"
    caption={<>The first drawing shows one signal, s(t) = cos t. The amber pair reads it at time t and at the earlier time t − τ (here τ = π/2). That pair is one point (s(t), s(t − τ)) in the plane; as t runs, the point traces a curve. In the three delay drawings, τ = 0 collapses the curve onto the diagonal segment (determinant 0); τ = π/6 gives a thin ellipse (determinant ½); τ = π/2 gives the circle (determinant 1).</>}>
    <Panel label="Signal strip with the two readings and the resulting delay point" viewBox="0 0 352 300">
      <line x1={tx(0)} y1={ty(0)} x2={tx(2 * Math.PI)} y2={ty(0)} stroke={MUTED} />
      <path d={curve.map((v, i) => `${i ? 'L' : 'M'}${tx(v)},${ty(Math.cos(v))}`).join(' ')} fill="none" stroke={NEUTRAL} strokeWidth={2} />
      {[[t, 's(t)'], [t - tau, 's(t − τ)']].map(([time, text], i) => <g key={i}>
        <line x1={tx(time)} y1={ty(0)} x2={tx(time)} y2={ty(Math.cos(time))} stroke={AMBER} strokeWidth={2} />
        <Dot x={tx(time)} y={ty(Math.cos(time))} r={5} fill={AMBER} />
        <Label x={tx(time) + 6} y={ty(Math.cos(time)) + (i ? -10 : 20)} anchor="start" size={12} tone={AMBER}>{text}</Label>
      </g>)}
      <Label x={tx(2 * Math.PI)} y={ty(0) + 16} anchor="end" size={12} tone={MUTED} italic>t</Label>
      <Arrow x1={(tx(t) + tx(t - tau)) / 2} y1={128} x2={120 + 56 + Math.cos(t) * 48 - 2} y2={172 + 56 - Math.cos(t - tau) * 48 - 9} tone={AMBER} dashed />
      <Label x={(tx(t) + tx(t - tau)) / 2 + 10} y={150} anchor="start" size={11} tone={AMBER}>one point (s(t), s(t − τ))</Label>
      <g transform="translate(120 172)">
        <line x1={0} y1={56} x2={112} y2={56} stroke={MUTED} />
        <line x1={56} y1={0} x2={56} y2={112} stroke={MUTED} />
        <path d={loop(tau).map(([a, b], i) => `${i ? 'L' : 'M'}${56 + a * 48},${56 - b * 48}`).join(' ')} fill="none" stroke={NEUTRAL} strokeOpacity={0.6} />
        <Dot x={56 + Math.cos(t) * 48} y={56 - Math.cos(t - tau) * 48} r={5} fill={AMBER} />
        <Label x={118} y={60} anchor="start" size={11}>s(t)</Label>
        <Label x={56} y={-4} size={11}>s(t − τ)</Label>
      </g>
    </Panel>
    {[[0, '0', 'determinant 0'], [Math.PI / 6, 'π/6', 'determinant ½'], [Math.PI / 2, 'π/2', 'determinant 1']].map(([delay, name, det]) =>
      <Panel key={name} size="small" title={`τ = ${name}`} label={`Delay curve for tau ${name}, ${det}`} viewBox="0 0 168 176">
        <line x1={20} y1={84} x2={148} y2={84} stroke={MUTED} />
        <line x1={84} y1={20} x2={84} y2={148} stroke={MUTED} />
        <path d={loop(delay).map(([a, b], i) => `${i ? 'L' : 'M'}${84 + a * 56},${84 - b * 56}`).join(' ')} fill="none" stroke={NEUTRAL} strokeWidth={2.2} />
        <Label x={84} y={170} size={12} tone={MUTED}>{det}</Label>
      </Panel>)}
  </Fig>;
}

// T21 — a bar becomes a tent; two tents give ranked landscape levels.
export function TentDrawing() {
  const x = v => 40 + v / 4.4 * 290;
  const y = v => 160 - v * 70;
  const tent = (b, d) => `M${x(b)},${y(0)} L${x((b + d) / 2)},${y((d - b) / 2)} L${x(d)},${y(0)}`;
  const lambda = (level, v) => [Math.max(0, Math.min(v, 3 - v)), Math.max(0, Math.min(v - 1, 4 - v))].sort((p, q) => q - p)[level - 1];
  const samples = Array.from({ length: 177 }, (_, i) => i / 40);
  return <Fig id="T21" label="The bar [0,3) becomes a tent of slope ±1 peaking at 1.5; bars [0,3) and [1,4) give a solid first landscape level and a dashed second level"
    caption={<>In the first drawing, the bar [0, 3) becomes a tent Λ₀,₃(ε) that rises with slope 1 from the birth, peaks at half the lifetime, 1.5, at ε = 1.5, and falls with slope −1 to the death. In the second, with bars [0, 3) and [1, 4), the first landscape level λ₁ (solid) takes the larger tent at each ε, and λ₂ (dashed) the second. At ε = 1.5 they are 1.5 and 0.5; at ε = 2 both are 1.</>}>
    <Panel label="One bar and its tent" viewBox="0 0 352 210">
      <line x1={x(0)} y1={y(0)} x2={x(4.4)} y2={y(0)} stroke={MUTED} />
      <line x1={x(0)} y1={190} x2={x(3)} y2={190} stroke={NEUTRAL} strokeWidth={6} />
      <Label x={x(3) + 8} y={194} anchor="start" size={12}>bar [0, 3)</Label>
      <path d={tent(0, 3)} fill="none" stroke={AMBER} strokeWidth={3} />
      <line x1={x(1.5)} y1={y(1.5)} x2={x(1.5)} y2={y(0)} stroke={AMBER} strokeDasharray="3 3" />
      <Label x={x(1.5)} y={y(1.5) - 10} size={12} tone={AMBER}>peak 1.5 at ε = 1.5</Label>
      <Label x={x(0.55)} y={y(0.8)} anchor="end" size={11}>slope 1</Label>
      <Label x={x(2.45)} y={y(0.8)} anchor="start" size={11}>slope −1</Label>
      {[0, 1, 2, 3, 4].map(t => <Label key={t} x={x(t)} y={y(0) + 16} size={11}>{t}</Label>)}
    </Panel>
    <Panel label="Two tents and the ranked landscape levels" viewBox="0 0 352 210">
      <line x1={x(0)} y1={y(0)} x2={x(4.4)} y2={y(0)} stroke={MUTED} />
      <path d={samples.map((v, i) => `${i ? 'L' : 'M'}${x(v)},${y(lambda(1, v))}`).join(' ')} fill="none" stroke={NEUTRAL} strokeWidth={3} />
      <path d={samples.map((v, i) => `${i ? 'L' : 'M'}${x(v)},${y(lambda(2, v))}`).join(' ')} fill="none" stroke={CYAN} strokeWidth={2.4} strokeDasharray="6 4" />
      <Label x={x(0.62)} y={y(1.05)} anchor="end" size={12}>λ₁</Label>
      <Label x={x(2.05)} y={y(0.55)} anchor="start" size={12} tone={CYAN}>λ₂</Label>
      {[[1.5, 1.5], [1.5, 0.5], [2, 1]].map(([v, h], i) => <Dot key={i} x={x(v)} y={y(h)} r={4} fill={AMBER} />)}
      <Label x={x(1.5) - 6} y={y(1.5) - 8} anchor="end" size={11} tone={AMBER}>(1.5, 1.5)</Label>
      <Label x={x(1.5) - 6} y={y(0.5) + 16} anchor="end" size={11} tone={AMBER}>(1.5, 0.5)</Label>
      <Label x={x(2) + 8} y={y(1) - 8} anchor="start" size={11} tone={AMBER}>(2, 1)</Label>
      {[0, 1, 2, 3, 4].map(t => <Label key={t} x={x(t)} y={y(0) + 16} size={11}>{t}</Label>)}
      <Label x={x(4.4)} y={y(0) + 34} anchor="end" size={12} tone={MUTED} italic>ε</Label>
    </Panel>
  </Fig>;
}

// T22 — one test ring and one test disk, then all executed accuracies.
export function EvaluationDrawing() {
  const { ring, disk, accuracy } = EVALUATION_FIXTURE;
  const cloud = (data, title) => {
    const m = frame(data.points, { x0: 20, y0: 16, width: 132, height: 112, pad: 0.08 });
    return <Panel size="small" title={title} label={`${title}: longest H1 lifetime over diameter ${data.longestOverDiameter}`} viewBox="0 0 168 196">
      {data.points.map((p, i) => <Dot key={i} x={m.x(p[0])} y={m.y(p[1])} r={3.4} />)}
      {data.h1.length ? data.h1.map(([b, d], i) => <g key={i}>
        <line x1={20 + b / data.diameter * 130} y1={146 + i * 9} x2={20 + d / data.diameter * 130} y2={146 + i * 9} stroke={AMBER} strokeWidth={4} />
      </g>) : <Label x={84} y={150} size={11} tone={MUTED}>no finite H₁ bar</Label>}
      <Label x={84} y={186} size={11}>{`longest / diameter = ${data.longestOverDiameter}`}</Label>
    </Panel>;
  };
  const rows = [['untouched test', 'untouched test'], ['irregular circle sampling', 'irregular sampling'],
    ['anisotropically scaled shapes', 'anisotropic squeeze'], ['noisy measurements', 'added noise']];
  const ax = v => 150 + v / 24 * 180;
  return <Fig id="T22" label="A test ring cloud and a test disk cloud with their H1 bars, then the executed accuracies of the topological feature and the radial baseline"
    caption={<>The first ring and the first disk of the untouched test split (14 points each), drawn with their finite H₁ bars scaled by the cloud diameter. The ring’s one long bar gives 0.6141 against the trained threshold 0.363138; the disk has no finite H₁ bar at all. The dot plot shows correct out of 24 for the topological feature (amber triangles) and the radial baseline (dashed rings), on the test split and on three new stress samples with no retuning.</>}>
    {cloud(ring, 'test ring')}
    {cloud(disk, 'test disk')}
    <Panel label="Accuracy dot plot" viewBox="0 0 352 196" title="correct out of 24">
      {[0, 12, 24].map(t => <g key={t}><line x1={ax(t)} y1={20} x2={ax(t)} y2={160} stroke={MUTED} strokeOpacity={0.3} />
        <Label x={ax(t)} y={176} size={11}>{t}</Label></g>)}
      {rows.map(([key, text], i) => {
        const [topology, radial] = key === 'untouched test' ? accuracy[key] : accuracy[key];
        const y = 36 + i * 34;
        return <g key={key}>
          <Label x={140} y={y + 4} anchor="end" size={11}>{text}</Label>
          <Dot x={ax(radial)} y={y} r={7} fill="none" stroke={CYAN} dashed />
          <Marker dimension={1} x={ax(topology)} y={y} size={5} fill={AMBER} />
          <Label x={ax(Math.min(topology, radial)) - 12} y={y + 4} anchor="end" size={10} tone={MUTED}>{topology === radial ? topology : `${topology} / ${radial}`}</Label>
        </g>;
      })}
    </Panel>
  </Fig>;
}

// T23 — Mapper pipeline with point 3 traced through every stage.
export function MapperPipelineDrawing() {
  const result = mapperGraph({ intervalCount: 4, overlap: 0.4, clusterDistance: 0.6 });
  const traced = 3;
  const px = v => 60 + v * 46;
  const py = v => 64 - v * 46;
  const points = (highlightBands = false, clusters = false) => <g>
    {highlightBands && result.cover.map((interval, i) => <rect key={i} x={px(interval.lower)} y={10 + i * 3} width={px(interval.upper) - px(interval.lower)}
      height={108 - i * 6} fill={INTERVAL_HUES[i]} fillOpacity={0.09} stroke={INTERVAL_HUES[i]} strokeOpacity={0.7} />)}
    {clusters && result.nodes.map(node => {
      // Order members around the circle, starting after the widest angular gap, so the stroke follows the arc.
      const byAngle = node.members.map(i => result.points[i]).sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]));
      const angle = p => (Math.atan2(p[1], p[0]) + 2 * Math.PI) % (2 * Math.PI);
      let start = 0;
      let widest = -1;
      byAngle.forEach((p, k) => {
        const next = byAngle[(k + 1) % byAngle.length];
        const gap = (angle(next) - angle(p) + 2 * Math.PI) % (2 * Math.PI);
        if (gap > widest) { widest = gap; start = (k + 1) % byAngle.length; }
      });
      const members = [...byAngle.slice(start), ...byAngle.slice(0, start)];
      return <polyline key={node.id} points={members.map(p => `${px(p[0])},${py(p[1])}`).join(' ')} fill="none" stroke={INTERVAL_HUES[node.interval]} strokeWidth={6} strokeOpacity={0.45} strokeLinecap="round" />;
    })}
    {result.points.map((p, i) => <Dot key={i} x={px(p[0])} y={py(p[1])} r={i === traced ? 5.5 : 3.4} fill={i === traced ? AMBER : NEUTRAL} />)}
  </g>;
  const nodePos = result.nodes.map(node => {
    const group = result.nodes.filter(other => other.interval === node.interval);
    const k = group.findIndex(other => other.id === node.id);
    return [30 + node.interval * 36, group.length === 1 ? 64 : 34 + k * 60];
  });
  return <Fig id="T23" label="Mapper pipeline for twelve circle points: lens bands, pulled-back clusters, and the nerve graph, with point 3 traced"
    caption={<>Four stages, one data set. (1) Twelve points on a circle; point 3 is amber. (2) The lens is the x-coordinate; four overlapping intervals I₁–I₄ cover its range (overlap 0.4). (3) Inside each band, points closer than θ = 0.6 are clustered; point 3 lies in the overlap of I₂ and I₃, so it belongs to one cluster in each. (4) Every cluster becomes a node, and two nodes are joined when they share a point: point 3 alone makes the amber edge. Six nodes and six edges form a cycle. Each interval keeps one hue from its band to its clusters and node rims: I₁ blue, I₂ violet, I₃ orchid, I₄ coral. Amber marks only the traced point and what it touches.</>}>
    <Panel size="small" title="1 · points" label="Twelve circle points with point 3 highlighted" viewBox="0 0 168 140">{points()}</Panel>
    <Panel size="small" title="2 · lens bands I₁–I₄" label="Four overlapping x-coordinate bands" viewBox="0 0 168 140">
      {points(true)}
      {result.cover.map((interval, i) => <Label key={i} x={(px(interval.lower) + px(interval.upper)) / 2} y={134} size={10} tone={INTERVAL_HUES[i]}>{`I${'₁₂₃₄'[i]}`}</Label>)}
    </Panel>
    <Panel size="small" title="3 · clusters per band" label="Clusters inside each band" viewBox="0 0 168 140">{points(false, true)}</Panel>
    <Panel size="small" title="4 · nerve graph" label="Six Mapper nodes and six overlap edges" viewBox="0 0 168 140">
      {result.edges.map(edge => {
        const lit = edge.members.includes(traced);
        return <line key={`${edge.first}-${edge.second}`} x1={nodePos[edge.first][0]} y1={nodePos[edge.first][1]}
          x2={nodePos[edge.second][0]} y2={nodePos[edge.second][1]} stroke={lit ? AMBER : MUTED} strokeWidth={lit ? 3 : 1.5} />;
      })}
      {result.nodes.map(node => <g key={node.id}>
        <circle cx={nodePos[node.id][0]} cy={nodePos[node.id][1]} r={9} fill={result.membership[traced].includes(node.id) ? AMBER : PAPER} stroke={INTERVAL_HUES[node.interval]} strokeWidth={2.4} />
        <Label x={nodePos[node.id][0]} y={nodePos[node.id][1] + 4} size={10} tone={result.membership[traced].includes(node.id) ? '#1b1a17' : INK}>{node.id}</Label>
      </g>)}
    </Panel>
  </Fig>;
}

// T24b — three intervals with a larger overlap share samples.
export function MapperOverlapDrawing() {
  const result = mapperGraph({ intervalCount: 3, overlap: 0.65, clusterDistance: 0.6 });
  const px = v => 100 + v * 70;
  const py = v => 96 - v * 70;
  const nodePos = result.nodes.map(node => {
    const group = result.nodes.filter(other => other.interval === node.interval);
    const k = group.findIndex(other => other.id === node.id);
    return [244 + node.interval * 40, group.length === 1 ? 96 : 50 + k * 92];
  });
  return <Fig id="T24b" label={`Three cover intervals with overlap 0.65: ${result.nodes.length} nodes and ${result.edges.length} edges at threshold 0.6`}
    caption={<>With three intervals the overlap decides everything. At overlap 0.4 (the lab’s setting) the overlapping stretches of the x-axis happen to contain no sample, so no edges form. Widen the overlap to 0.65 and the overlaps capture points: {result.nodes.length} nodes and {result.edges.length} edges at θ = 0.6. Overlap is a modelling choice with visible consequences. Band and node hues follow the intervals as in the pipeline above: I₁ blue, I₂ violet, I₃ orchid.</>}>
    <Panel label="Three wide intervals and their nerve" viewBox="0 0 352 196">
      {result.cover.map((interval, i) => <rect key={i} x={px(interval.lower)} y={20 + i * 4} width={px(interval.upper) - px(interval.lower)}
        height={152 - i * 8} fill={INTERVAL_HUES[i]} fillOpacity={0.08} stroke={INTERVAL_HUES[i]} strokeOpacity={0.7} />)}
      {result.points.map((p, i) => <Dot key={i} x={px(p[0])} y={py(p[1])} r={3.4} />)}
      {result.cover.map((interval, i) => <Label key={i} x={(px(interval.lower) + px(interval.upper)) / 2} y={190} size={11} tone={INTERVAL_HUES[i]}>{`I${'₁₂₃'[i]}`}</Label>)}
      {result.edges.map(edge => <line key={`${edge.first}-${edge.second}`} x1={nodePos[edge.first][0]} y1={nodePos[edge.first][1]}
        x2={nodePos[edge.second][0]} y2={nodePos[edge.second][1]} stroke={MUTED} strokeWidth={1.6} />)}
      {result.nodes.map(node => <circle key={node.id} cx={nodePos[node.id][0]} cy={nodePos[node.id][1]} r={8} fill={PAPER} stroke={INTERVAL_HUES[node.interval]} strokeWidth={2.4} />)}
    </Panel>
  </Fig>;
}

// T25 — equal Betti numbers, different spaces.
export function TorusWedgeDrawing() {
  return <Fig id="T25" label="A torus and a wedge of two circles with a sphere both have Betti numbers (1, 2, 1)"
    caption={<>Both spaces have Betti numbers (1, 2, 1): one component, two independent loops (amber and dashed), one enclosed cavity. They are not homotopy-equivalent. On the torus the two loops commute (going around one then the other equals the reverse order); in the wedge, glued at one point, they do not. (The short segments in the drawing only mark the gluing point; they do not change the homotopy type.) Betti numbers alone cannot tell these apart.</>}>
    <Panel size="small" title="torus" label="Torus with its two loops" viewBox="0 0 168 150">
      <ellipse cx={84} cy={70} rx={66} ry={36} fill={FACE_FILL} stroke={NEUTRAL} strokeWidth={2} />
      <path d="M58,68 Q84,84 110,68" fill="none" stroke={NEUTRAL} strokeWidth={2} />
      <path d="M64,74 Q84,62 104,74" fill="none" stroke={NEUTRAL} strokeWidth={2} />
      <ellipse cx={84} cy={70} rx={46} ry={22} fill="none" stroke={AMBER} strokeWidth={2.4} />
      <ellipse cx={136} cy={70} rx={10} ry={22} fill="none" stroke={CYAN} strokeWidth={2.2} strokeDasharray="4 3" />
      <Label x={84} y={136} size={12}>(1, 2, 1)</Label>
    </Panel>
    <Panel size="small" title="S¹ ∨ S¹ ∨ S²" label="Two circles and a sphere joined at one point" viewBox="0 0 168 150">
      <circle cx={46} cy={56} r={24} fill="none" stroke={AMBER} strokeWidth={2.4} />
      <circle cx={84} cy={98} r={18} fill="none" stroke={CYAN} strokeWidth={2.2} strokeDasharray="4 3" />
      <circle cx={122} cy={56} r={24} fill={FACE_FILL} stroke={NEUTRAL} strokeWidth={2} />
      <ellipse cx={122} cy={56} rx={24} ry={7} fill="none" stroke={NEUTRAL} strokeOpacity={0.5} strokeDasharray="3 3" />
      <Dot x={84} y={78} r={5} fill={INK} />
      <line x1={64} y1={70} x2={84} y2={78} stroke={NEUTRAL} strokeWidth={2} />
      <line x1={104} y1={70} x2={84} y2={78} stroke={NEUTRAL} strokeWidth={2} />
      <Label x={84} y={136} size={12}>(1, 2, 1)</Label>
    </Panel>
  </Fig>;
}

// T26 — a space whose homology depends on the coefficient field: the real projective plane.
export function CoefficientGridDrawing() {
  const row = (y, field, two, betti, tone) => <g>
    <Label x={20} y={y + 5} anchor="start" size={12} tone={MUTED}>{`over ${field}`}</Label>
    {[['C₂', 112], ['C₁', 212], ['C₀', 312]].map(([name, x]) => <g key={name}>
      <rect x={x - 26} y={y - 16} width={52} height={32} rx={4} fill="none" stroke={tone} strokeWidth={1.6} />
      <Label x={x} y={y + 5} size={13}>{`${name} = ${field}`}</Label>
    </g>)}
    <Arrow x1={140} y1={y} x2={184} y2={y} tone={tone} head={6} />
    <Label x={162} y={y - 22} size={12} tone={tone}>{two}</Label>
    <Arrow x1={240} y1={y} x2={284} y2={y} tone={MUTED} head={6} />
    <Label x={262} y={y - 22} size={12} tone={MUTED}>0</Label>
    <Label x={212} y={y + 38} size={12} tone={tone}>{betti}</Label>
  </g>;
  return <Fig id="T26" label="The real projective plane as a disk glued along its boundary twice, and its chain complex C2 to C1 to C0 with maps times 2 and 0: over F2 the Betti numbers are (1, 1, 1), over R they are (1, 0, 0)"
    caption={<>The disk shows the projective plane as one 2-cell, a disk whose boundary is the same edge loop a traversed twice in the same direction, attached to one vertex v. Its chain complex has one cell per dimension, so each chain space is the field itself. ∂₂ multiplies by 2, because the disk’s boundary runs along a twice; ∂₁ = 0, because a starts and ends at v. Over 𝔽₂, 2 = 0 and every map is zero: (β₀, β₁, β₂) = (1, 1, 1). Over ℝ, multiplication by 2 is invertible: a becomes a boundary, the disk is not a cycle, and (β₀, β₁, β₂) = (1, 0, 0).</>}>
    <Panel size="small" label="A disk whose boundary is the loop a traversed twice" viewBox="0 0 168 168">
      <circle cx={84} cy={80} r={56} fill={FACE_FILL} stroke={AMBER} strokeWidth={2.4} />
      <polygon points="84,20 78,28 90,28" fill={AMBER} transform="rotate(90 84 24)" />
      <polygon points="84,140 78,132 90,132" fill={AMBER} transform="rotate(90 84 136)" />
      <Label x={84} y={14} size={13} tone={AMBER}>a</Label>
      <Label x={84} y={158} size={13} tone={AMBER}>a</Label>
      <Dot x={28} y={80} r={4.5} fill={INK} />
      <Dot x={140} y={80} r={4.5} fill={INK} />
      <Label x={16} y={84} anchor="end" size={12}>v</Label>
      <Label x={152} y={84} anchor="start" size={12}>v</Label>
      <Label x={84} y={84} size={11} tone={MUTED}>2-cell</Label>
    </Panel>
    <Panel label="The projective plane's chain complex over F2 and over R" viewBox="0 0 352 196">
      {row(46, '𝔽₂', '×2 = 0', 'β = (1, 1, 1)', AMBER)}
      {row(140, 'ℝ', '×2, invertible', 'β = (1, 0, 0)', CYAN)}
    </Panel>
  </Fig>;
}
