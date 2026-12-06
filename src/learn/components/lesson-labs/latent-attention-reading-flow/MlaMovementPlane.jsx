import { Canvas, L, R, T, ink, num } from './MlaShared.jsx';

const ticks = (centre, span) => {
  const step = [0.01, 0.02, 0.04, 0.05, 0.1, 0.2, 0.4].find(value => span / value <= 4.1) ?? 0.5, low = centre - span * 0.46, high = centre + span * 0.46;
  const first = Math.ceil(low / step);
  return Array.from({ length: Math.floor(high / step) - first + 1 }, (_, i) => (first + i) * step);
};

/** A square view of hand positions. In this data y grows downwards, so small y is drawn at the top.
 *  `inset` draws all points again in the full 0–1 square, with the zoomed part outlined. */
export function MovementPlane({ label, centre, span, inset, children }) {
  return <Canvas label={`${label}; y is measured from the top`} height={inset ? 322 : 252}>
    {E => { const S = 190, x0 = (E - S) / 2 + 14, px = v => x0 + (v - centre[0] + span / 2) / span * S, py = v => 20 + (v - centre[1] + span / 2) / span * S, ix = x0, iy = 258, q = 60; return <g>
      {ticks(centre[0], span).map(v => <g key={`x${v}`}><L plain c="#2b2824" sw={1} p={[[px(v), 20], [px(v), 210]]} /><T x={px(v)} y={225} c={ink.muted}>{num(v, 2)}</T></g>)}
      {ticks(centre[1], span).map(v => <g key={`y${v}`}><L plain c="#2b2824" sw={1} p={[[x0, py(v)], [x0 + S, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
      <R x={x0} y={20} w={S} h={S} c={ink.axis} r={0} sw={1} />
      <T x={x0} y={12} a="start">y, measured from the top</T><T x={x0 + S / 2} y={242}>x</T>
      {children(px, py)}
      {inset && <g><R x={ix} y={iy} w={q} h={q} c={ink.axis} r={0} sw={1} />
        <L plain c={ink.input} sw={1.4} p={inset.map(([a, b]) => [ix + a * q, iy + b * q])} />
        <R x={ix + (centre[0] - span / 2) * q} y={iy + (centre[1] - span / 2) * q} w={span * q} h={span * q} c={ink.text} r={0} sw={1.4} />
        <T x={ix + q + 10} y={iy + 14} a="start">the whole movement</T><T x={ix + q + 10} y={iy + 30} a="start">in the 0–1 square;</T><T x={ix + q + 10} y={iy + 46} a="start">white: part above</T></g>}
    </g>; }}
  </Canvas>;
}
