import { Canvas, Figure, ink, L, T, Units } from './OscShared.jsx';
import { BrainLateral } from '../anatomy/BrainLateral.jsx';
import { place } from '../anatomy/geom.js';
import { line, tone } from '../anatomy/palette.js';

/* A drawing added in the full drawing pass of the lesson Neural Oscillations & Attention in the
 * Brain: the attention experiment the opening asks about (a monkey fixates a dot and attends one of
 * two drifting gratings while sites in V1 and V4 record), so that the question is asked of a setup
 * the reader can see.  Amber is the attended stimulus and the sites it drives, blue the other. */

const f = v => (Math.round(v * 100) / 100).toString();

/** Stripes of a grating inside a circle of radius r at (cx, cy), tilted by `deg`. */
function stripes(cx, cy, r, deg, n = 6) {
  const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), out = [];
  for (let k = -n; k <= n; k += 1) {
    const d = (k + 0.5) * r / n, h = Math.sqrt(Math.max(0, r * r - d * d));
    if (h < 0.6) continue;
    const mx = cx + d * ux, my = cy + d * uy;
    out.push([[mx - h * uy, my + h * ux], [mx + h * uy, my - h * ux]]);
  }
  return out;
}

export function AttentionRigFigure() {
  return <Figure id="attention-rig">
    <Canvas label="The attention experiment, schematic. Left, the screen the monkey watches: a fixation dot in the middle, the eyes held on it, and two drifting gratings, one to each side; a cue tells the monkey which grating to attend, here the left one. Right, the brain seen from the side, front to the left, with the recording sites: one in V1 at the back of the occipital lobe, whose receptive field covers the attended grating, and one in V4 in front of it, which receives from V1. The signal runs forward from V1 to V4; the question is whether their shared gamma rhythm carries it." max={300} height={176}>
      {E => {
        const out = [], sx0 = 4, sx1 = Math.min(118, E * 0.46), sy0 = 22, sy1 = 92, cy = (sy0 + sy1) / 2, cx = (sx0 + sx1) / 2;
        out.push(<T key="hs" x={sx0} y={12} a="start" c={ink.muted}>the screen</T>);
        out.push(<L key="screen" plain close c={ink.line} fill={tone.fluid} o={1} sw={1.4} p={[[sx0, sy0], [sx1, sy0], [sx1, sy1], [sx0, sy1]]} />);
        out.push(<L key="stand" plain c={ink.line} sw={1.4} p={[[cx - 10, sy1 + 8], [cx + 10, sy1 + 8], [cx, sy1 + 8], [cx, sy1]]} />);
        const gl = [sx0 + (sx1 - sx0) * 0.22, cy], gr = [sx0 + (sx1 - sx0) * 0.78, cy], gR = Math.min(13, (sx1 - sx0) * 0.14);
        [[gl, ink.exc, 30], [gr, ink.b, 120]].forEach(([[x, y], c, deg], i) => {
          stripes(x, y, gR, deg).forEach((p, k) => out.push(<L key={`s${i}${k}`} plain c={c} sw={1.3} p={p} />));
          out.push(<L key={`g${i}`} plain close c={c} sw={1} p={Array.from({ length: 33 }, (_, k) => [x + gR * Math.cos(k * Math.PI / 16), y + gR * Math.sin(k * Math.PI / 16)])} />);
        });
        // the attended grating: a dashed ring, and the cue
        out.push(<L key="att" plain close c={ink.exc} sw={1} dash="2 2" p={Array.from({ length: 41 }, (_, k) => [gl[0] + (gR + 4) * Math.cos(k * Math.PI / 20), gl[1] + (gR + 4) * Math.sin(k * Math.PI / 20)])} />);
        out.push(<L key="fix" plain close c={ink.text} fill={ink.text} o={1} sw={0.6} p={Array.from({ length: 13 }, (_, k) => [cx + 1.6 * Math.cos(k * Math.PI / 6), cy + 1.6 * Math.sin(k * Math.PI / 6)])} />);
        out.push(<L key="cue" c={ink.exc} sw={1.2} head={3.2} p={[[cx - 2, cy - 6], [gl[0] + gR - 2, cy - gR + 1]]} />);
        out.push(<T key="la" x={sx0 + 3} y={sy0 + 11} a="start" c={ink.exc}>attended</T>);
        out.push(<T key="lf" x={sx1} y={sy1 + 22} a="end" c={ink.muted}>fixation dot</T>);
        out.push(<L key="kf" plain c={ink.axis} sw={0.8} p={[[cx + 2, cy + 2.5], [sx1 - 22, sy1 + 11]]} />);
        // the brain, with the sites in V1 and V4
        const bx = Math.max(sx1 + 10, E - 126), bs = (E - 2 - bx) / 121, brain = { x: bx, y: 30, scale: bs };
        out.push(<Units key="brain"><BrainLateral at={brain} /></Units>);
        const v1 = place([114, 44], brain), v4 = place([103, 50], brain);
        out.push(<Units key="sites"><g>
          {[[v1, ink.exc], [v4, ink.exc]].map(([[x, y], c], i) => <path key={i} d={`M${f(x - 3)} ${f(y - 3)}h6v6h-6Z`} fill={c} fillOpacity={0.45} stroke={c} {...line(1)} />)}
        </g></Units>);
        out.push(<L key="ff" c={ink.exc} sw={1.4} head={3.6} p={[[v1[0] - 4, v1[1] + 2], [v4[0] + 4, v4[1]]]} />);
        out.push(<L key="k1" plain c={ink.axis} sw={0.8} p={[[v1[0] + 1, v1[1] - 4], [E - 16, 24]]} />);
        out.push(<T key="l1" x={E - 2} y={20} a="end" c={ink.exc} b>V1</T>);
        out.push(<L key="k4" plain c={ink.axis} sw={0.8} p={[[v4[0] - 1, v4[1] + 4], [v4[0] - 12, 128]]} />);
        out.push(<T key="l4" x={v4[0] - 14} y={136} a="middle" c={ink.exc} b>V4</T>);
        out.push(<T key="h1" x={2} y={152} a="start" c={ink.text}>V1 → V4: the signal runs forward;</T>);
        out.push(<T key="h2" x={2} y={166} a="start" c={ink.text}>does their shared gamma carry it?</T>);
        return out;
      }}
    </Canvas>
    <p className="osc-caption-note">Notice that the attended grating and the two sites are drawn in one colour: attention to that grating made the gamma of the V1 site it drives and of the V4 site move more in step. Schematic: the sites are drawn on a human-shaped outline; in the macaque, V4 lies just in front of V1, [source: <a href="#ref-bosman">Bosman et al. 2012</a>].</p>
  </Figure>;
}
