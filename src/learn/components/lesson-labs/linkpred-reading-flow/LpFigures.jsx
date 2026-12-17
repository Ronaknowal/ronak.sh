import { Canvas, Figure, Key, L, Mark, R, T, Waiting, C, ink, modelMark, num, relHue, useSaved } from './LpShared.jsx';

/* Static drawings of the link-prediction lesson. */

const charWidth = 6.1;
/** An entity: its name in a box centred on (x, y). */
function Entity({ x, y, name, c = ink.input, dash }) {
  const w = name.length * charWidth + 10;
  return <g><R x={x - w / 2} y={y - 9} w={w} h={18} c={c} fill={ink.ground} dash={dash} /><T x={x} y={y + 3.6} c={ink.text}>{name}</T></g>;
}
/** Where the segment from the centre of a box towards a point leaves the box. */
function edgeOf(x, y, name, toward) {
  const hw = (name.length * charWidth + 10) / 2 + 2, hh = 11, dx = toward[0] - x, dy = toward[1] - y;
  const s = Math.min(hw / Math.abs(dx || 1e-9), hh / Math.abs(dy || 1e-9));
  return [x + dx * s, y + dy * s];
}
function Fact({ from, to, rel, dash }) {
  const a = edgeOf(from[0], from[1], from[2], to), b = edgeOf(to[0], to[1], to[2], from);
  return <L p={[a, b]} c={relHue[rel]} sw={2} dash={dash} />;
}

/** Section 1: a corner of the geography graph. */
export function KgFigure() {
  return <Figure id="lp-graph">
    <Canvas label="Six entities joined by labelled arrows. Paris capital_of France; Lyon city_in France; France part_of Europe; France borders Spain and Spain borders France; a dashed arrow asks whether Spain has_capital Madrid" height={186}>
      {E => { const o = (E - 236) / 2, at = (x, y, name) => [o + x, y, name];
        const europe = at(190, 18, 'Europe'), spain = at(34, 82, 'Spain'), france = at(150, 82, 'France');
        const madrid = at(34, 168, 'Madrid'), paris = at(100, 168, 'Paris'), lyon = at(200, 168, 'Lyon');
        return <g>
          <Fact from={france} to={europe} rel="part_of" /><T x={o + 176} y={52} a="start" c={relHue.part_of}>part_of</T>
          <L c={relHue.borders} sw={2} p={[[o + 58, 78], [o + 124, 78]]} /><L c={relHue.borders} sw={2} p={[[o + 124, 87], [o + 58, 87]]} />
          <T x={o + 91} y={71} c={relHue.borders}>borders</T><T x={o + 91} y={102} c={relHue.borders}>both ways</T>
          <Fact from={spain} to={madrid} rel="has_capital" dash="5 4" /><T x={o + 40} y={118} a="start" c={relHue.has_capital}>has_capital ?</T>
          <Fact from={paris} to={france} rel="capital_of" /><T x={o + 104} y={145} a="end" c={relHue.capital_of}>capital_of</T>
          <Fact from={lyon} to={france} rel="city_in" /><T x={o + 190} y={128} a="start" c={relHue.city_in}>city_in</T>
          {[europe, spain, france, madrid, paris, lyon].map(([x, y, name]) => <Entity key={name} x={x} y={y} name={name} />)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* A small piece of the plane with given limits; returns the two mappings. */
function plane(x0, y0, width, height, [xmin, xmax], [ymin, ymax]) {
  return [v => x0 + (v - xmin) / (xmax - xmin) * width, v => y0 + (ymax - v) / (ymax - ymin) * height];
}
/** A frame with ticks on its lower and left edges; `origin` adds the two axes through 0. */
function Grid({ px, py, xs, ys, origin = false, edge = [xs[xs.length - 1], ys[ys.length - 1]] }) {
  const [x0, x1, y0, y1] = [px(xs[0]), px(edge[0]), py(ys[0]), py(edge[1])];
  return <g>
    <R x={x0} y={y1} w={x1 - x0} h={y0 - y1} r={0} c={ink.axis} sw={1} />
    {origin && <><L plain c={ink.axis} sw={1} p={[[px(0), y0], [px(0), y1]]} /><L plain c={ink.axis} sw={1} p={[[x0, py(0)], [x1, py(0)]]} /></>}
    {xs.map(v => <g key={`x${v}`}><L plain c={ink.axis} sw={1} p={[[px(v), y0], [px(v), y0 + 3]]} /><T x={px(v)} y={y0 + 14} c={ink.muted}>{num(v)}</T></g>)}
    {ys.map((v, i) => <g key={`y${v}`}><L plain c={ink.axis} sw={1} p={[[x0 - 3, py(v)], [x0, py(v)]]} />{i > 0 && <T x={x0 - 6} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>}</g>)}
  </g>;
}

/** Section 4: one TransE query, (Lyon, city_in, ?), and three candidate tails. */
export const translationExample = {
  lyon: [0, 0], r: [2, 1],
  candidates: [['France', [2.2, 1.3]], ['Italy', [3, 0.2]], ['Spain', [1.2, 2.4]]],
};
export function TranslationFigure() {
  const { lyon, r, candidates } = translationExample, end = [lyon[0] + r[0], lyon[1] + r[1]];
  return <Figure id="lp-translation">
    <Canvas label="Lyon sits at (0, 0). The amber arrow city_in (2, 1) ends at the violet point (2, 1). France at (2.2, 1.3) is 0.36 away, Italy at (3, 0.2) 1.28 away and Spain at (1.2, 2.4) 1.61 away" height={232}>
      {E => { const o = (E - 236) / 2, [px, py] = plane(o + 26, 10, 200, 200, [-1, 3.5], [-1, 3.5]); return <g>
        <Grid px={px} py={py} xs={[-1, 0, 1, 2, 3]} ys={[-1, 0, 1, 2, 3]} edge={[3.5, 3.5]} />
        {candidates.map(([name, p]) => <L key={name} plain c={ink.computed} dash="3 3" p={[[px(end[0]), py(end[1])], [px(p[0]), py(p[1])]]} />)}
        <L c={ink.param} sw={2.6} head={8} p={[[px(lyon[0]), py(lyon[1])], [px(end[0]) - 4, py(end[1]) + 2]]} />
        <T x={px(1.1)} y={py(0.3) + 3.6} a="start" c={ink.param}>city_in</T>
        <C x={px(lyon[0])} y={py(lyon[1])} r={4.5} c={ink.text} fill={ink.text} /><T x={px(lyon[0]) + 4} y={py(lyon[1]) + 17} a="start" c={ink.text}>Lyon</T>
        <C x={px(end[0])} y={py(end[1])} r={4.5} c={ink.computed} fill={ink.computed} />
        <T x={px(end[0]) - 14} y={py(end[1]) - 3} a="end" c={ink.computed}>Lyon + city_in</T>
        {candidates.map(([name, p]) => <g key={name}><C x={px(p[0])} y={py(p[1])} r={4.5} c={ink.text} fill={ink.ground} sw={2} />
          <T x={px(p[0]) + (name === 'Italy' ? 0 : 7)} y={py(p[1]) + (name === 'Italy' ? 16 : -6)} a={name === 'Italy' ? 'middle' : 'start'} c={ink.text}>{name}</T></g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Section 5: one complex coordinate of RotatE: a turn by 90 degrees. */
export function RotationFigure() {
  const h = [1.5, 0.5], hr = [-0.5, 1.5], t = [-0.7, 1.4];
  return <Figure id="lp-rotation">
    <Canvas label="The complex plane: real part across, imaginary part up. Paris at 1.5 + 0.5i is turned by 90 degrees to −0.5 + 1.5i; France sits at −0.7 + 1.4i, close to it" height={236}>
      {E => { const o = (E - 236) / 2, [px, py] = plane(o + 30, 10, 196, 196, [-2, 2], [-1, 3]);
        const arc = Array.from({ length: 19 }, (_, i) => { const a = Math.atan2(h[1], h[0]) + i / 18 * Math.PI / 2, m = 0.55; return [px(m * Math.cos(a)), py(m * Math.sin(a))]; });
        return <g>
          <Grid px={px} py={py} xs={[-2, -1, 0, 1, 2]} ys={[-1, 0, 1, 2, 3]} origin />
          <T x={px(2) - 2} y={py(0) + 14} a="end" c={ink.muted}>real</T><T x={px(0) + 5} y={py(3) + 12} a="start" c={ink.muted}>imaginary</T>
          <L plain c={ink.text} dash="2 3" p={[[px(0), py(0)], [px(h[0]), py(h[1])]]} /><L plain c={ink.computed} dash="2 3" p={[[px(0), py(0)], [px(hr[0]), py(hr[1])]]} />
          <L c={ink.param} sw={2.4} head={7} p={arc} /><T x={px(0.05)} y={py(0.95)} a="start" c={ink.param}>turn 90°</T>
          <C x={px(h[0])} y={py(h[1])} r={4.5} c={ink.text} fill={ink.text} /><T x={px(h[0])} y={py(h[1]) - 9} c={ink.text}>Paris</T>
          <C x={px(hr[0])} y={py(hr[1])} r={4.5} c={ink.computed} fill={ink.computed} /><T x={px(0) - 5} y={py(hr[1]) - 10} a="end" c={ink.computed}>Paris turned</T>
          <C x={px(t[0])} y={py(t[1])} r={4.5} c={ink.text} fill={ink.ground} sw={2} /><T x={px(t[0]) - 7} y={py(t[1]) + 13} a="end" c={ink.text}>France</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/** Section 7: part of what France receives in one R-GCN layer: one sender per relation, and both cities along city_in. */
const rgcnRows = [['Paris', 'capital_of', 'W₁', ''], ['Paris', 'city_in', 'W₂', '½'], ['Lyon', 'city_in', 'W₂', '½'], ['Spain', 'borders', 'W₃', ''], ['Europe', 'part_of⁻¹', 'W₄', '']];
export function RgcnFigure() {
  const self = 20 + 5 * 34, sum = 96;
  return <Figure id="lp-rgcn">
    <Canvas label="Part of what France receives in one R-GCN layer. Paris arrives along capital_of through W1; Paris and Lyon arrive along city_in through W2, each weighted one half; Spain along borders through W3; Europe along the inverse of part_of through W4. France's own row passes through W0. The results are added to give France's new row" height={self + 54}>
      {E => { const o = (E - 236) / 2; return <g>
        {rgcnRows.map(([name, rel, w, half], i) => { const y = 20 + i * 34, hue = relHue[rel.replace('⁻¹', '')]; return <g key={`${name}${rel}`}>
          <Entity x={o + 26} y={y} name={name} />
          <L c={hue} sw={2} p={[[o + 52, y], [o + 128, y]]} /><T x={o + 90} y={y - 6} c={hue}>{half ? `${rel} · ${half}` : rel}</T>
          <R x={o + 130} y={y - 10} w={30} h={20} c={ink.param} fill={ink.param} o={0.16} /><T x={o + 145} y={y + 3.6} c={ink.text}>{w}</T>
          <L p={[[o + 162, y], [o + 193, sum + (i - 2) * 4]]} />
        </g>; })}
        <Entity x={o + 26} y={self} name="France" />
        <L c={ink.line} sw={1.6} dash="4 3" p={[[o + 52, self], [o + 128, self]]} /><T x={o + 90} y={self - 6} c={ink.muted}>itself</T>
        <R x={o + 130} y={self - 10} w={30} h={20} c={ink.param} fill={ink.param} o={0.16} /><T x={o + 145} y={self + 3.6} c={ink.text}>W₀</T>
        <L p={[[o + 162, self], [o + 198, sum + 11]]} />
        <C x={o + 204} y={sum} r={10} c={ink.text} /><T x={o + 204} y={sum + 3.6} c={ink.text}>+</T>
        <L p={[[o + 204, sum + 11], [o + 204, self + 22]]} />
        <R x={o + 168} y={self + 26} w={66} h={20} c={ink.computed} fill={ink.ground} /><T x={o + 201} y={self + 39.6} c={ink.computed}>new France</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Section 6: filtered test MRR per relation for three seeds of each shallow model. */
const rows = ['capital_of', 'has_capital', 'city_in', 'part_of', 'on_continent', 'borders', 'all'];
export function ResultsFigure() {
  const { data, error } = useSaved('kg-embedding-results.json');
  if (!data) return <Waiting error={error} what="saved results" />;
  const models = Object.keys(modelMark);
  const label = models.map(m => `${m}: ${rows.map(r => `${r} ${data[m].map(run => num(run.test[r].mrr, 2)).join(', ')}`).join('; ')}`).join('. ');
  return <Figure id="lp-results">
    <Canvas label={`Filtered test MRR of three seeds per relation. ${label}`} max={460} height={7 * 32 + 30}>
      {E => { const x0 = 84, x1 = E - 12, px = v => x0 + v * (x1 - x0); return <g>
        {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}><L plain c={v === 0 ? ink.axis : '#2b2824'} sw={1} p={[[px(v), 4], [px(v), 7 * 32 + 6]]} /><T x={px(v)} y={7 * 32 + 22} c={ink.muted}>{num(v)}</T></g>)}
        {rows.map((r, i) => { const y = 20 + i * 32; return <g key={r}>
          <T x={x0 - 6} y={y + 3.6} a="end" c={ink.text} b={r === 'all'}>{r}</T>
          {models.map((m, j) => data[m].map(run => <Mark key={`${m}${run.seed}`} x={px(run.test[r].mrr)} y={y - 8 + j * 8} shape={modelMark[m].shape} c={modelMark[m].c} hollow={modelMark[m].hollow} size={3.4} />))}
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={models.map(m => ({ name: m, shape: modelMark[m].shape, c: modelMark[m].c, hollow: modelMark[m].hollow }))} />
  </Figure>;
}
