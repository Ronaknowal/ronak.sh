import { Canvas, Figure, ink, L, T, Units } from './PsyShared.jsx';
import { line, tone } from '../anatomy/palette.js';
import { ellipse, smooth } from '../anatomy/geom.js';
import { Rodent, rodentPoint } from '../anatomy/Rodent.jsx';
import { Macaque, macaquePoint } from '../anatomy/Primates.jsx';
import { BrainLateral, brainPoint } from '../anatomy/BrainLateral.jsx';
import { PeripheralNerve } from '../anatomy/NerveCuff.jsx';

/* The two published set-ups of section 10 of the lesson Psychophysics and Signal Detection for
 * Neural Engineering, drawn as the animals and devices: a rat at a nose-poke port with an electrode
 * on its sciatic nerve (yes/no), and a macaque with electrodes in somatosensory cortex (two
 * intervals).  Blue marks the stimulus, as the salted spoon is blue on the rest of the page. */

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${(-2 * r).toFixed(2)} 0a${r} ${r} 0 1 0 ${(2 * r).toFixed(2)} 0`;

/** A macro-sieve electrode seen obliquely: a disc with a few large holes, the nerve passing through it. */
function Sieve({ x, y, r }) {
  const holes = [[0, 0], [-0.45, -0.35], [0.45, -0.3], [-0.42, 0.38], [0.44, 0.36], [0, -0.62], [0, 0.6]];
  return <g>
    <path d={smooth(ellipse(x, y, r * 0.42, r, 0, 360, 28), true)} fill={tone.pale} fillOpacity={0.85} stroke={ink.salted} {...line(1.1)} />
    <path d={holes.map(([u, v]) => ring(x + u * r * 0.34, y + v * r, r * 0.13)).join('')} fill={tone.tissue} stroke={tone.outline} {...line(0.6)} />
  </g>;
}

export function DesignsFigure() {
  return <Figure id="designs">
    <Canvas max={300} height={334} label="The two published set-ups, schematic and not to scale. Top, the rats: a rat stands with its nose in a nose-poke port in the wall of its chamber; an electrode is implanted on the sciatic nerve of its hind leg, shown enlarged as a disc with holes through which the nerve passes, a macro-sieve electrode. On some trials the nerve is stimulated, on others not, and the rat withdraws its nose to report a stimulus: a yes/no task. Bottom, the monkeys: a macaque sits facing a screen; electrodes in its somatosensory cortex, the strip of cortex behind the central sulcus, marked on the brain beside it, deliver the stimulus in one of two intervals, and the monkey indicates which interval held it.">
      {E => {
        const out = [];
        // ---- the rat at its port
        const rat = { x: 40, y: 118, scale: Math.min(0.78, (E - 60) / 190) };
        const nose = rodentPoint('nose', rat, { species: 'rat' }), hip = rodentPoint('hindpaw', rat, { species: 'rat' });
        const wallX = nose[0] - 1, thigh = [hip[0] - 4, hip[1] - 16 * rat.scale];
        const inset = { x: E - 72, y: 48, w: 66 };
        out.push(<Units key="rat">
          <path d={`M${wallX - 8} 24H${wallX}V${nose[1] - 5}M${wallX} ${nose[1] + 5}V${rat.y + 2}H${wallX - 8}`} fill="none" stroke={tone.outline} {...line(1.2)} />
          <path d={`M${wallX - 8} 24V${rat.y + 2}`} fill="none" stroke={tone.faint} {...line(0.8)} />
          <path d={`M${wallX - 7} ${nose[1] - 5}H${wallX}M${wallX - 7} ${nose[1] + 5}H${wallX}`} fill="none" stroke={tone.outline} {...line(1)} />
          <path d={`M${wallX - 14} ${rat.y + 2}H${E - 4}`} fill="none" stroke={tone.faint} {...line(1)} />
          <Rodent at={rat} species="rat" />
          <path d={ring(thigh[0], thigh[1], 2.4)} fill="none" stroke={ink.salted} {...line(1.3)} />
          {/* the enlarged nerve and electrode */}
          <path d={`M${inset.x - 2} ${inset.y - 14}H${inset.x + inset.w + 2}V${inset.y + 18}H${inset.x - 2}Z`} fill="none" stroke={ink.neutral} strokeDasharray="3 3" {...line(0.9)} />
          <PeripheralNerve at={{ x: inset.x + 4, y: inset.y + 2, scale: 1 }} length={inset.w - 8} r={5} fascicles={3} vessel={false} />
          <Sieve x={inset.x + inset.w / 2} y={inset.y + 2} r={10} />
        </Units>);
        out.push(<L key="zl" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[thigh[0] + 2, thigh[1] - 2], [inset.x - 2, inset.y + 18]]} />);
        out.push(<T key="r1" x={4} y={12} a="start" c={ink.text} b>rats: yes/no</T>);
        out.push(<T key="si" x={E - 2} y={inset.y - 20} a="end" c={ink.salted}>sieve electrode, sciatic nerve</T>);
        out.push(<T key="np" x={4} y={rat.y + 18} a="start" c={ink.neutral}>nose in the port at the wall;</T>);
        out.push(<T key="rw" x={4} y={rat.y + 30} a="start" c={ink.neutral}>withdrawn to say “yes”</T>);
        // ---- the monkey and its cortex
        const y0 = 176, mk = Math.min(1.5, (E * 0.4) / 50), mon = { x: 4 + 46 * mk, y: y0 + 124, scale: mk, flip: true };
        const br = { x: E * 0.5, y: y0 + 44, scale: Math.min(0.9, (E * 0.46) / 120) };
        const s1 = brainPoint('sensory', br);
        out.push(<Units key="mon">
          <Macaque at={mon} reach={false} />
          <BrainLateral at={br} strips={{ sensory: ink.salted }} stripOpacity={0.45} />
          {[[0, 0], [2.4, 3], [-1.6, 4.2], [1.2, 6.8]].map(([u, v], i) => <path key={i} d={ring(s1[0] + u, s1[1] + v, 0.9)} fill={ink.text} stroke="none" />)}
        </Units>);
        const head = macaquePoint('head', mon);
        out.push(<L key="ml" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[head[0] + 4, head[1] - 2], [br.x - 2, br.y + 30 * br.scale]]} />);
        out.push(<T key="m1" x={4} y={y0 + 2} a="start" c={ink.text} b>monkeys: two intervals</T>);
        out.push(<T key="s1" x={E - 2} y={y0 + 18} a="end" c={ink.salted}>somatosensory cortex:</T>);
        out.push(<T key="s2" x={E - 2} y={y0 + 30} a="end" c={ink.salted}>electrodes</T>);
        out.push(<L key="s1l" c={ink.salted} sw={1} p={[[E - 40, y0 + 34], [s1[0] + 2, s1[1] - 2]]} />);
        out.push(<T key="mw" x={E - 2} y={y0 + 152} a="end" c={ink.neutral}>says which interval held it</T>);
        return out;
      }}
    </Canvas>
    <p className="psy-caption-note">Schematic, not to scale. The sieve electrode is drawn as a disc with seven holes through which the nerve’s fascicles pass; the real one, and where its lead runs, are in the paper. The cortical electrodes are drawn as four dots on the strip behind the central sulcus; their type and number are not drawn. Set-ups as described in the two papers [source: <a href="#ref-chandra">Chandra et al. 2021</a>; <a href="#ref-kim">Kim et al. 2015</a>; animal].</p>
  </Figure>;
}
