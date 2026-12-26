import { Canvas, C, Figure, ink, Key, L, R, T } from './ExpdesignShared.jsx';
import { results } from '../../../data/expdesign-results.js';

/* Drawings of the lesson Neuroscience Experimental Design, Pseudoreplication and Statistical Power.
 * Colour = arm, on every drawing of the page: blue for coated, amber for bare.
 * Neutral grey for the animal's own level and for everything that is not an arm. */

export const arm = { coated: ink.adapted, bare: ink.shared };
export const p3 = v => (Math.abs(v) < 0.0005 ? '0' : v.toFixed(3).replace(/^0\./, '.').replace(/^-0\./, '−.'));

/* ------------------------------------------------------------ 1. the tree */

export function TreeFigure() {
  return <Figure id="tree">
    <Canvas label="A study drawn as a tree: two arms, coated and bare; three rats under each arm; a few cells under each rat. The coating is assigned at the rat; amplitudes are measured on cells." max={300} height={116}>
      {E => {
        const left = 92, right = E - 4, span = right - left, rats = 6;
        const rx = i => left + span * (i + 0.5) / rats;
        const groupX = g => left + span * (g === 0 ? 0.25 : 0.75);
        return <g>
          <T x={2} y={18} a="start" c={ink.muted}>arm</T>
          <T x={2} y={54} a="start" c={ink.text}>rat:</T>
          <T x={2} y={66} a="start" c={ink.text} b>assigned here</T>
          <T x={2} y={96} a="start" c={ink.text}>cell:</T>
          <T x={2} y={108} a="start" c={ink.text} b>measured here</T>
          {[0, 1].map(g => <T key={g} x={groupX(g)} y={18} c={g === 0 ? arm.coated : arm.bare} b>{g === 0 ? 'coated' : 'bare'}</T>)}
          {Array.from({ length: rats }, (_, i) => {
            const g = i < 3 ? 0 : 1, c = g === 0 ? arm.coated : arm.bare, x = rx(i);
            return <g key={i}>
              <L plain c={ink.axis} sw={1.2} p={[[groupX(g), 23], [x, 44]]} />
              <C x={x} y={52} r={7} c={c} fill={ink.fill} sw={2} />
              {[-6, 0, 6].map((d, k) => <g key={k}>
                <L plain c={ink.axis} sw={1} p={[[x, 59], [x + d, 82]]} />
                <C x={x + d} y={86} r={2.6} c={c} fill={c} sw={1} />
              </g>)}
            </g>;
          })}
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ 2. the ceiling */

const ceilingColours = [ink.line, ink.muted, ink.neutral, ink.text];   // greys: blue and amber are kept for the arms

export function CeilingFigure() {
  const rows = results.ceiling;
  const xs = [2, 1000], ys = [0, 0.7];
  return <Figure id="ceiling">
    <Canvas label="Power of the animal-means test against cells per animal, for 3, 6, 10 and 20 animals per arm. Each curve flattens under a dashed line, its ceiling, which no number of cells passes." max={320} height={150}>
      {E => {
        const x0 = 30, x1 = E - 70, y0 = 128, y1 = 8;
        const X = n => x0 + (x1 - x0) * (Math.log10(n) - Math.log10(xs[0])) / (Math.log10(xs[1]) - Math.log10(xs[0]));
        const Y = p => y0 - (y0 - y1) * (p - ys[0]) / (ys[1] - ys[0]);
        return <g>
          <L plain c={ink.axis} sw={1.2} p={[[x0, y1], [x0, y0], [x1, y0]]} />
          {[0, 0.2, 0.4, 0.6].map(p => <g key={p}><L plain c={ink.axis} sw={1} p={[[x0 - 3, Y(p)], [x0, Y(p)]]} /><T x={x0 - 5} y={Y(p) + 3.5} a="end" c={ink.muted}>{p === 0 ? '0' : String(p).replace('0.', '.')}</T></g>)}
          {[2, 10, 100, 1000].map(n => <g key={n}><L plain c={ink.axis} sw={1} p={[[X(n), y0], [X(n), y0 + 3]]} /><T x={X(n)} y={y0 + 14} c={ink.muted}>{n.toLocaleString('en-US')}</T></g>)}
          {rows.map((r, i) => <g key={r.nA}>
            <L plain c={ceilingColours[i]} sw={1.3} dash="4 3" p={[[x0, Y(r.limit)], [x1, Y(r.limit)]]} />
            <L plain c={ceilingColours[i]} sw={2.2} p={r.cells.map(c => [X(c.nC), Y(c.power)])} />
            <T x={x1 + 4} y={Y(r.limit) + 3.5} a="start" c={ceilingColours[i]}>{`${r.nA} per arm`}</T>
          </g>)}
        </g>;
      }}
    </Canvas>
    <p className="xdes-caption-note">Across: cells per animal (logarithmic). Up: power to detect a coating that adds 15 µV, animal SD 20 µV, cell SD 40 µV (all chosen by us); exact, from the noncentral t. Dashed: the ceiling with unlimited cells.</p>
  </Figure>;
}

/* ------------------------------------------------------------ 3. two shanks in one rat */

export function ShanksFigure() {
  return <Figure id="shanks">
    <Canvas label="One rat with a probe of two shanks: one coated, one bare. Cells sit near each shank. The rat's own level is shared by both, so it cancels in the difference coated minus bare." max={300} height={136}>
      {E => {
        const mid = E / 2, a = mid - 46, b = mid + 46;
        return <g>
          <R x={8} y={26} w={E - 16} h={70} c={ink.line} fill={ink.fill} r={10} />
          <R x={a - 26} y={6} w={b - a + 52} h={10} c={ink.neutral} fill={ink.fill} />
          <T x={a - 30} y={15} a="end" c={ink.muted}>probe</T>
          {[[a, arm.coated, 'coated'], [b, arm.bare, 'bare']].map(([x, c, name]) => <g key={name}>
            <R x={x - 3} y={16} w={6} h={70} c={c} fill={c} r={1} />
            {[[-14, 52], [12, 62], [-11, 76], [15, 44]].map(([dx, y], k) => <C key={k} x={x + dx} y={y} r={3} c={c} fill={c} sw={1} />)}
            <T x={x} y={110} c={c} b>{name}</T>
          </g>)}
          <T x={mid} y={128} c={ink.text}>tested: coated minus bare</T>
        </g>;
      }}
    </Canvas>
    <p className="xdes-caption-note">The rounded box is one rat. Its own level (implant depth, tissue, surgery) reaches both shanks alike and drops out of the difference; what is left is the coating, the cells, and any wobble between the two shanks.</p>
  </Figure>;
}

export { Key };
