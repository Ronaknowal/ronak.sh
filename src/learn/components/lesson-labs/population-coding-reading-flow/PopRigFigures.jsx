import { Canvas, Figure, ink, L, T, Units } from './PopShared.jsx';
import { CortexSlab, cortexLayers } from '../anatomy/CortexSlab.jsx';
import { Pyramidal } from '../anatomy/NeuronTypes.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';

/* A zoom added in the full drawing pass of the lesson Neural Population Coding & Tuning Curves:
 * the cortex under the electrode of the reaching experiment, the cell whose spikes are counted,
 * and the voltage at the wire's tip with the counting window. */

const rand = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const gauss = r => Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
/* the invented cell's spike times in one 0.5 s trial (s), and a farther cell's smaller ones [ours] */
const NEAR = [0.021, 0.058, 0.083, 0.119, 0.147, 0.176, 0.212, 0.268, 0.331, 0.402, 0.455];
const FAR = [0.04, 0.161, 0.29, 0.38];
export const zoomCount = NEAR.filter(t => t < 0.25).length;

export function CellZoomFigure() {
  return <Figure id="cell-zoom">
    <Canvas label={`The cortex under the electrode, cut at right angles to the surface and enlarged: the six layers from I at the surface to VI, a large pyramidal cell in layer V whose apical dendrite rises to the surface, a smaller cell farther from the wire, and the wire's bare tip beside the large cell's body. Below, the voltage at the tip during one trial: the large cell's spikes stand well above the noise and are counted; the farther cell's are small. In the first 0.25 s, the counting window, the large cell fires ${zoomCount} times.`} max={300} height={246}>
      {E => {
        const out = [], sx = 42, sw = E - sx - 4, depth = 96, layers = cortexLayers({ depth, white: 0 });
        out.push(<Units key="slab"><CortexSlab at={{ x: sx, y: 6 }} width={sw} depth={depth} white={0} texture={0.5} /></Units>);
        layers.forEach(l => out.push(<T key={`l${l.name}`} x={sx - 4} y={6 + l.mid + 3.5} a="end" c={ink.muted}>{l.name}</T>));
        const big = { x: sx + sw * 0.42, y: 6 + layers[3].mid + 2 }, small = { x: sx + sw * 0.78, y: 6 + layers[1].mid + 6 };
        out.push(<Units key="far"><Pyramidal at={{ ...small, scale: 0.34 }} apical={60} length={30} collaterals={false} stroke={ink.neutral} /></Units>);
        out.push(<Units key="near"><Pyramidal at={{ ...big, scale: 0.5 }} apical={big.y / 0.5 - 14} length={30} stroke={ink.line} somaFill={ink.line} /></Units>);
        const tip = [big.x + 9, big.y + 1];
        out.push(<Units key="wire"><Microwire at={{ x: tip[0], y: tip[1], rotate: 0 }} length={tip[1] + 2} bare={5} width={2.6} /></Units>);
        out.push(<L key="kt" plain c={ink.axis} sw={0.8} p={[[tip[0] + 1, tip[1] + 3], [E - 30, 113]]} />);
        out.push(<T key="ltip" x={E - 26} y={117} a="start" c={ink.neutral}>tip</T>);
        out.push(<L key="kc" plain c={ink.axis} sw={0.8} p={[[big.x - 5, big.y + 4], [60, 107]]} />);
        out.push(<T key="lc" x={4} y={117} a="start" c={ink.line}>the recorded cell</T>);
        // the voltage at the tip
        const top = 136, x0 = 4, x1 = E - 4, X = t => x0 + (x1 - x0) * t / 0.5, mid = top + 34, Y = v => mid - v * 0.13, r = rand(5);
        out.push(<T key="hv" x={2} y={top} a="start" c={ink.muted}>voltage at the tip, one trial</T>);
        const spike = (t, a) => (t < 0 || t > 0.0016 ? 0 : t < 0.00035 ? -a * Math.sin(Math.PI * t / 0.0007) : t < 0.0006 ? -a * Math.cos(Math.PI * (t - 0.00035) / 0.0005) : 0.28 * a * Math.sin(Math.PI * (t - 0.0006) / 0.001));
        const pts = [];
        let prev = 0;
        for (let n = 0; n <= 2500; n += 1) {
          const t = n * 0.0002;
          prev = 0.6 * prev + 0.8 * 12 * gauss(r);
          const v = prev + NEAR.reduce((s, q) => s + spike(t - q, 150), 0) + FAR.reduce((s, q) => s + spike(t - q, 45), 0);
          pts.push([X(t), Y(v)]);
        }
        out.push(<L key="win" plain close c={ink.line} fill={ink.line} o={0.08} sw={0.8} dash="3 3" p={[[X(0), top + 8], [X(0.25), top + 8], [X(0.25), top + 72], [X(0), top + 72]]} />);
        out.push(<L key="tr" plain c={ink.text} sw={0.8} p={pts} />);
        NEAR.forEach((q, k) => q < 0.25 && out.push(<L key={`m${k}`} plain close c={ink.line} fill={ink.line} o={1} sw={0.6} p={[[X(q + 0.0004), top + 66], [X(q + 0.0004) - 2.4, top + 70.5], [X(q + 0.0004) + 2.4, top + 70.5]]} />));
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, top + 76], [x1, top + 76]]} />);
        [0, 0.25, 0.5].forEach(t => out.push(<T key={`t${t}`} x={X(t)} y={top + 88} a={t === 0 ? 'start' : t === 0.5 ? 'end' : 'middle'} c={ink.axis}>{`${t} s`}</T>));
        out.push(<T key="k" x={2} y={top + 104} a="start" c={ink.line}>{`▲ counted in the window: K = ${zoomCount}`}</T>);
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">Notice that the count belongs to one cell because its spikes are the large ones at this tip: the farther cell’s spikes are small and stay in the noise. Layers, cells, spike sizes and times are a drawing [ours]; the cells are drawn larger and the wire thicker than they are.</p>
  </Figure>;
}
