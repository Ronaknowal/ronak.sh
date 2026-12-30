import { Canvas, C, Figure, ink, Key, L, Mark, R, sub, T, Tc, Units } from './MaterialsShared.jsx';
import { Pedestal, pedestalPoint, SkullLayers, skullLayers, skullPoint } from '../anatomy/SkullLayers.jsx';
import { ProbeShank, probePoint, UtahArray, utahPoint, utahTip } from '../anatomy/Probes.jsx';
import { Astrocyte, Microglia } from '../anatomy/Glia.jsx';
import { Capacitor, CPE, Resistor } from '../anatomy/CircuitSymbols.jsx';
import { smooth } from '../anatomy/geom.js';
import { line, tone } from '../anatomy/palette.js';
import { bend, lab, readings } from '../../../data/materials-results.js';
import { barrese, stillerDevices, weltman } from '../../../data/materials-sources.js';

/* Drawings for Neural Interface Materials, Mechanics and Foreign-Body Response.
 * Colours mean the same thing in every drawing: amber for the probe and what it does, blue for
 * tissue, salmon for failure, neutral for axes, skull and every figure from a paper. Each colour
 * is also named in words. Every label has a line of its own or is clamped inside the drawing; no
 * line or filled shape is drawn at the height of a label. */

/** A share as the page prints it: three places, no leading zero. */
export const acc = v => (v === null || v === undefined || Number.isNaN(v) ? '—' : Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));
/** Significant figures with a typographic minus and × 10^n written out. */
export const sig = (v, n = 3) => {
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -3 && e < 5) return Number(v.toPrecision(n)).toString().replace('-', '−');
  const m = Number((v / 10 ** e).toPrecision(n));
  return `${m} × 10${String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
};
const log = Math.log10;

/* ------------------------------------------------- 1. a probe in moving cortex */

export function ProbeFigure() {
  const label = 'Schematic cross-section, not to scale, through the scalp, the skull, the dura and the cortex with its folds. '
    + 'On the left a shank in amber is fixed to the skull: its base is held in a cap of dental cement on the bone and it passes through a hole in the skull and the dura down into the cortex; on the right a shorter shank '
    + 'floats in the cortex with no link to the skull. Blue arrows show the cortex moving sideways against the skull, '
    + `${weltman.breath[0]} to ${weltman.breath[1]} micrometres with breathing and ${weltman.heart[0]} to ${weltman.heart[1]} with the heartbeat, as reported by Weltman and colleagues. `
    + 'Salmon marks beside the fixed shank just under the dura show where tissue and shank slide against each other most; '
    + 'the floating shank is drawn again, dashed, a little to the side: it moves with the cortex.';
  return <Figure id="probe">
    <Canvas label={label} max={330} height={286}>
      {E => {
        const out = [], m = 76, Ws = E - 4 - m, x0 = 4, y0 = 38;
        const opt = { width: Ws, scalp: 8, skull: 16, dura: 3.4, csf: 5, cortex: 156, sulci: [0.52], sulcusDepth: 0.22 };
        const Y = skullLayers(opt), at = { x: x0, y: y0 };
        const sx = Math.max(46, 0.3 * Ws), fx = Math.min(Ws - 22, Math.max(sx + 74, 0.76 * Ws));
        const tip = y0 + 176, capTop = y0 - 12;
        out.push(<Units key="sec"><SkullLayers at={at} {...opt} holes={[{ x: sx, w: 40, layers: ['scalp'] }, { x: sx, w: 5, layers: ['skull', 'dura'] }]} /></Units>);
        // tethered shank: its base held in a cap of dental cement on the skull
        const shank = { x: x0 + sx, y: tip, scale: 0.62 }, len = (tip - (y0 + Y.skullTop - 6)) / 0.62;
        out.push(<Units key="sh"><ProbeShank at={shank} length={len} layout="column" sites={8} stroke={ink.probe} /></Units>);
        out.push(<Units key="cap"><path d={smooth([[x0 + sx - 19, y0 + Y.skullTop + 0.2], [x0 + sx - 16, capTop + 6], [x0 + sx - 6, capTop], [x0 + sx + 6, capTop], [x0 + sx + 16, capTop + 6], [x0 + sx + 19, y0 + Y.skullTop + 0.2]])} fill={tone.white} fillOpacity={0.92} stroke={tone.outline} {...line(0.9)} /></Units>);
        out.push(<T key="sh1" x={x0 + sx + 22} y={capTop - 4} a="start" c={ink.probe}>tethered</T>);
        // slip marks just under the dura, beside the fixed shank
        const sy = y0 + Y.piaTop;
        [6, 15, 24].forEach(d => {
          out.push(<L key={`sl${d}`} plain c={ink.fail} sw={1.8} p={[[x0 + sx - 11, sy + d], [x0 + sx - 5, sy + d]]} />);
          out.push(<L key={`sr${d}`} plain c={ink.fail} sw={1.8} p={[[x0 + sx + 5, sy + d], [x0 + sx + 11, sy + d]]} />);
        });
        // floating shank and its moved copy
        const ftip = y0 + 168, fl = 66 / 0.62;
        out.push(<Units key="fl"><ProbeShank at={{ x: x0 + fx, y: ftip, scale: 0.62 }} length={fl} base={false} layout="column" sites={6} stroke={ink.probe} /></Units>);
        out.push(<L key="float2" plain c={ink.probe} sw={1.2} dash="3 3" p={[[x0 + fx + 12, ftip - 66], [x0 + fx + 12, ftip - 9], [x0 + fx + 14.2, ftip], [x0 + fx + 16.4, ftip - 9], [x0 + fx + 16.4, ftip - 66], [x0 + fx + 12, ftip - 66]]} />);
        // motion arrows in the cortex between the shanks
        const mx0 = x0 + sx + 18, mx1 = Math.min(mx0 + 30, x0 + fx - 12);
        [120, 150].forEach(y => {
          out.push(<L key={`ma${y}`} c={ink.tissue} sw={1.6} p={[[mx0, y0 + y], [mx1, y0 + y]]} />);
          out.push(<L key={`mb${y}`} c={ink.tissue} sw={1.6} p={[[mx1, y0 + y], [mx0, y0 + y]]} />);
        });
        // labels in the margin, each with its own line
        const lx = x0 + Ws + 6, lead = (key, text, y, to, c = ink.muted) => {
          out.push(<L key={`${key}l`} plain c={ink.axis} sw={1} p={[[lx - 2, y - 3.5], to]} />);
          out.push(<T key={key} x={lx} y={y} a="start" c={c}>{text}</T>);
        };
        lead('scl', 'scalp', y0 - 2, [x0 + Ws - 6, y0 + Y.skullTop / 2], ink.muted);
        lead('skl', 'skull', y0 + 14, [x0 + Ws - 6, y0 + (Y.skullTop + Y.duraTop) / 2], ink.text);
        lead('drl', 'dura', y0 + 30, [x0 + Ws - 6, y0 + (Y.duraTop + Y.arachnoid) / 2], ink.muted);
        lead('slipl', 'most slip', y0 + 60, [x0 + sx + 12, sy + 15], ink.fail);
        lead('fl1', 'untethered', y0 + 96, [x0 + fx + 4, ftip - 50], ink.probe);
        lead('ctx', 'cortex', y0 + 160, [x0 + Ws - 8, y0 + 150], ink.tissue);
        out.push(<T key="mv1" x={8} y={y0 + 206} a="start" c={ink.tissue}>cortex moves sideways:</T>);
        out.push(<T key="mv2" x={8} y={y0 + 222} a="start" c={ink.tissue}>{`${weltman.breath[0]}–${weltman.breath[1]} µm (breath), ${weltman.heart[0]}–${weltman.heart[1]} µm (heart),`}</T>);
        out.push(<T key="mv3" x={8} y={y0 + 238} a="start" c={ink.tissue}>as reported by Weltman et al.</T>);
        return out;
      }}
    </Canvas>
    <p className="mat-caption-note">Not to scale: the shanks, the dura and the space under it are drawn thicker than they are, and the cortex shallower.</p>
  </Figure>;
}

/* ------------------------------------------------- 2. bending: strain grows with distance; shapes to scale */

export function BeamFigure() {
  const D = Object.fromEntries(bend.designs.map(d => [d.name, d]));
  const shapes = [
    ['silicon shank 15 × 100 µm', 'silicon 15 × 100 µm'],
    ['polyimide shank 15 × 100 µm', 'polyimide 15 × 100 µm'],
    ['carbon fibre 7 µm', 'carbon fibre 7 µm'],
    ['tungsten wire 50 µm', 'tungsten 50 µm'],
  ];
  const label = 'Left: a shank cut across while it bends; the middle line does not stretch, and the stretch grows with distance from it, '
    + 'so the thickness counts three times in the stiffness. Right: four cross-sections drawn to one scale with their bending stiffness: '
    + shapes.map(([k, n]) => `${n}: ${sig(D[k].YJ)} newton square metres`).join('; ') + '.';
  return <Figure id="beam">
    <Canvas label={label} max={330} height={244}>
      {E => {
        const out = [];
        // cross-section with strain arrows
        const x0 = 8, w = 64, y0 = 30, h = 64, mid = y0 + h / 2;
        out.push(<R key="sec" x={x0} y={y0} w={w} h={h} c={ink.probe} />);
        out.push(<L key="na" plain c={ink.neutral} sw={1} dash="4 3" p={[[x0, mid], [x0 + w, mid]]} />);
        [-28, -18, -8, 8, 18, 28].forEach(dy => {
          const len = Math.abs(dy) * 0.9, y = mid + dy;
          out.push(<L key={`s${dy}`} c={dy < 0 ? ink.tissue : ink.fail} sw={1.4} p={dy < 0 ? [[x0 + w + 6, y], [x0 + w + 6 + len, y]] : [[x0 + w + 6 + len, y], [x0 + w + 6, y]]} />);
        });
        out.push(<T key="t1" x={x0} y={y0 - 10} a="start" c={ink.text}>one shank, cut across</T>);
        out.push(<T key="t2" x={x0} y={y0 + h + 16} a="start" c={ink.muted}>dashed: does not stretch</T>);
        out.push(<T key="t3" x={x0} y={y0 + h + 31} a="start" c={ink.tissue}>blue: stretched</T>);
        out.push(<T key="t4" x={x0} y={y0 + h + 46} a="start" c={ink.fail}>salmon: squeezed</T>);
        // to scale, second row
        const s = Math.min(1.0, (E - 46) / 257), y1 = 200;
        let x = 8;
        out.push(<T key="sc" x={8} y={y1 - 34} a="start" c={ink.text}>{`to one scale (bar: 20 µm)`}</T>);
        out.push(<L key="bar" plain c={ink.neutral} sw={2} p={[[8, y1 - 26], [8 + 20 * s, y1 - 26]]} />);
        const placed = [];
        shapes.forEach(([k, n], i) => {
          const d = D[k];
          if (d.shape === 'rect') {
            const ww = d.a * 1e6 * s, hh = d.b * 1e6 * s;
            out.push(<R key={`r${i}`} x={x} y={y1 - hh / 2} w={ww} h={hh} r={0.5} c={ink.probe} fill={ink.probe} o={0.3} />);
            placed.push([x, ww]); x += ww + 10;
          } else {
            const rr = d.a * 1e6 * s / 2;
            out.push(<C key={`c${i}`} x={x + rr} y={y1} r={Math.max(rr, 1.5)} c={ink.probe} fill={ink.probe} sw={1} />);
            placed.push([x, 2 * rr]); x += 2 * rr + 10;
          }
        });
        // labels in a list below, numbered to match
        shapes.forEach(([k, n], i) => {
          const [px, pw] = placed[i];
          out.push(<T key={`n${i}`} x={px + pw / 2} y={y1 + 34} c={ink.text}>{String(i + 1)}</T>);
        });
        return out;
      }}
    </Canvas>
    <ul className="mat-figure-list">{shapes.map(([k, n], i) => <li key={k}>{i + 1}. {n}: <span style={{ whiteSpace: 'nowrap' }}><i>Y J</i><sub>s</sub> = {sig(D[k].YJ)} N m²</span></li>)}</ul>
  </Figure>;
}

/* ------------------------------------------------- 3. two orders: by modulus and by tip stiffness */

const SHORT = {
  'Mercanzini 2008': 'polyimide', 'Harris 2011': 'nanocomposite', 'Biran 2005': 'silicon (B)', 'Knaack 2016': 'silicon (K)',
  'Lee 2017': 'thiol-ene', 'Lewitus 2014': 'agarose', 'Kozai 2012': 'carbon fibre', 'Thelin 2011, 50 µm': 'steel 50 µm',
  'Thelin 2011, 200 µm': 'steel 200 µm', 'Lind 2010': 'tungsten',
};
export function LadderFigure() {
  const byY = [...stillerDevices].sort((a, b) => b.modulus - a.modulus || b.kTip - a.kTip);
  const byK = [...stillerDevices].sort((a, b) => b.kTip - a.kTip);
  const label = 'Two columns of the same ten devices from the meta-analysis of Stiller and colleagues. Left, ordered by Young\'s modulus, stiffest material at the top: '
    + byY.map(d => SHORT[d.study]).join(', ') + '. Right, ordered by the tip stiffness the meta-analysis computed, stiffest at the top: '
    + byK.map(d => SHORT[d.study]).join(', ') + '. Lines join each device; many cross, so the two orders differ.';
  return <Figure id="ladder">
    <Canvas label={label} max={300} height={262}>
      {E => {
        const out = [], top = 34, step = 21, lx = 4 + 13 * 6.2, rx = E - 4 - 13 * 6.2;
        out.push(<T key="h1" x={4} y={14} a="start" c={ink.text}>by modulus</T>);
        out.push(<T key="h2" x={E - 4} y={14} a="end" c={ink.text}>by tip stiffness</T>);
        byY.forEach((d, i) => {
          const j = byK.indexOf(d), y1 = top + i * step, y2 = top + j * step;
          out.push(<T key={`a${i}`} x={lx - 4} y={y1 + 4} a="end" c={ink.neutral}>{SHORT[d.study]}</T>);
          out.push(<T key={`b${i}`} x={rx + 4} y={y2 + 4} a="start" c={ink.neutral}>{SHORT[d.study]}</T>);
          out.push(<L key={`l${i}`} plain c={ink.probe} sw={1.4} p={[[lx + 2, y1], [rx - 2, y2]]} />);
        });
        out.push(<T key="f1" x={4} y={top + 10 * step + 6} a="start" c={ink.muted}>stiffest at the top of each column</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 4. the shank on an elastic bed */

export function BedFigure() {
  const ratios = ['0.5', '1', '2', '4'];
  const dash = { '0.5': undefined, 1: '6 3', 2: '2 3', 4: '9 3 2 3' };
  const shape = { '0.5': 'circle', 1: 'square', 2: 'triangle', 4: 'diamond' };
  const label = 'Top: a shank drawn lying down, clamped at the tether on the left and free at its tip on the right, joined by blue springs to the brain, which has moved by delta b. '
    + 'Bottom: the slip along the shank, as a share of the brain\'s movement, for shanks of 0.5, 1, 2 and 4 bending lengths. '
    + ratios.map(r => `${r}: tip ${acc(bend.profiles[r][80])}`).join('; ') + '. Every curve starts at 1 at the tether.';
  return <Figure id="bed">
    <Canvas label={label} max={330} height={310}>
      {E => {
        const out = [], left = 40, right = E - 10;
        // schematic
        out.push(<R key="clamp" x={left - 20} y={20} w={16} h={44} c={ink.neutral} fill={ink.neutral} o={0.25} />);
        out.push(<T key="cl" x={4} y={12} a="start" c={ink.text}>tether</T>);
        out.push(<L key="beam" plain c={ink.probe} sw={4} p={[[left - 4, 42], [right, 42]]} />);
        out.push(<Tc key="bl" x={right} y={32} a="end" lo={70} hi={E - 2} c={ink.probe}>shank, free tip</Tc>);
        const n = 8;
        for (let i = 0; i <= n; i++) {
          const x = left + (right - left) * (i / n) * 0.96 + 4, pts = [[x, 46]];
          for (let k = 0; k < 6; k++) pts.push([x + (k % 2 ? 4 : -4), 50 + k * 4]);
          pts.push([x + 8, 76]);
          out.push(<L key={`sp${i}`} plain c={ink.tissue} sw={1.2} p={pts} />);
        }
        out.push(<L key="ground" plain c={ink.tissue} sw={2} p={[[left + 8, 78], [right + 4, 78]]} />);
        out.push(<L key="mv" c={ink.tissue} sw={1.6} p={[[left - 4, 90], [left + 26, 90]]} />);
        out.push(<T key="mvl" x={left + 32} y={94} a="start" c={ink.tissue}>{sub('brain moved by δ', 'b')}</T>);
        // plot
        const top = 126, bottom = 262;
        const x = f => left + (right - left) * f, y = v => bottom - (bottom - top) * (v + 0.3) / 1.3;
        [-0.25, 0, 0.5, 1].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`gy${v}`} x={left - 5} y={y(v) + 4} a="end" c={ink.axis}>{String(v).replace('-', '−')}</T>);
        });
        ratios.forEach(r => {
          const p = bend.profiles[r];
          out.push(<L key={`c${r}`} plain c={ink.probe} sw={1.8} dash={dash[r]} p={p.map((v, i) => [x(i / 80), y(v)])} />);
          out.push(<Mark key={`m${r}`} x={x(1)} y={y(p[80])} shape={shape[r]} size={3.4} c={ink.probe} />);
        });
        [0, 0.5, 1].forEach(f => out.push(<Tc key={`x${f}`} x={x(f)} y={bottom + 14} lo={1} hi={E - 1} c={ink.axis}>{f === 0 ? 'tether' : f === 1 ? 'tip' : 'half way'}</Tc>));
        out.push(<T key="yl" x={left} y={top - 10} a="start" c={ink.muted}>{sub('slip ÷ δ', 'b')}</T>);
        out.push(<T key="xl" x={right} y={bottom + 32} a="end" c={ink.muted}>position along the shank</T>);
        return out;
      }}
    </Canvas>
    <Key items={ratios.map(r => ({ name: `shank of ${r} bending length${r === '1' ? '' : 's'}`, line: true, dash: dash[r], c: ink.probe }))} />
  </Figure>;
}

/* ------------------------------------------------- 5a. buckling and its supports */

export function BucklingFigure() {
  const cases = [['clamped', 'clamped', 0.5], ['clamped', 'pinned', 0.7], ['pinned', 'pinned', 1], ['clamped', 'free', 2]];
  const label = 'Four shanks pushed down from the top until they bow. Each is held differently at its ends: clamped at both, clamped below and pinned above, pinned at both, clamped below and free above. '
    + 'Under each the effective length is written: 0.5, 0.7, 1 and 2 times the free length; the load that bows the shank falls with the square of it.';
  return <Figure id="buckling">
    <Canvas label={label} max={330} height={266}>
      {E => {
        const out = [], col = (E - 8) / 4, top = 52, bottom = 190;
        cases.forEach(([below, above, K], i) => {
          const cx = 4 + col * (i + 0.5), amp = 9;
          const pts = [];
          for (let k = 0; k <= 40; k++) {
            const f = k / 40;
            let dx;
            if (K === 0.5) dx = amp * (1 - Math.cos(2 * Math.PI * f)) / 2;
            else if (K === 0.7) dx = amp * 6.75 * (1 - f) ** 2 * f;
            else if (K === 1) dx = amp * Math.sin(Math.PI * f);
            else dx = amp * 1.6 * (1 - Math.cos(Math.PI * (1 - f) / 2));
            pts.push([cx + dx, top + (bottom - top) * f]);
          }
          out.push(<L key={`b${i}`} plain c={ink.probe} sw={3} p={pts} />);
          out.push(<L key={`st${i}`} plain c={ink.axis} sw={1} dash="2 3" p={[[cx, top], [cx, bottom]]} />);
          // supports: bottom
          if (below === 'clamped') out.push(<R key={`cb${i}`} x={cx - 12} y={bottom} w={24} h={8} c={ink.neutral} fill={ink.neutral} o={0.35} />);
          else out.push(<L key={`pb${i}`} plain close c={ink.neutral} p={[[cx, bottom], [cx - 8, bottom + 10], [cx + 8, bottom + 10]]} />);
          // top
          if (above === 'clamped') out.push(<R key={`ct${i}`} x={cx - 12} y={top - 8} w={24} h={8} c={ink.neutral} fill={ink.neutral} o={0.35} />);
          else if (above === 'pinned') out.push(<L key={`pt${i}`} plain close c={ink.neutral} p={[[cx, top], [cx - 8, top - 10], [cx + 8, top - 10]]} />);
          out.push(<L key={`f${i}`} c={ink.fail} sw={1.8} p={[[cx, top - 40], [cx, top - (above === 'free' ? 4 : 12)]]} />);
          out.push(<T key={`k${i}`} x={cx} y={bottom + 28} c={ink.text}>{sub('K', 'e', ` ${K}`)}</T>);
          out.push(<T key={`u${i}`} x={cx} y={bottom + 43} c={ink.muted}>{above}</T>);
          out.push(<T key={`l${i}`} x={cx} y={bottom + 57} c={ink.muted}>{below}</T>);
          out.push(<T key={`el${i}`} x={cx} y={bottom + 72} c={ink.text}>{sub(`${K} ℓ`, 's')}</T>);
        });
        out.push(<T key="lab" x={4} y={10} a="start" c={ink.fail}>push</T>);
        return out;
      }}
    </Canvas>
    <p className="mat-caption-note">Under each shank: its effective-length factor <i>K</i><sub>e</sub>, how the top and the bottom are held, and its effective length <i>K</i><sub>e</sub>ℓ<sub>s</sub> (ℓ<sub>s</sub> the free length). The dotted line is the straight shank.</p>
  </Figure>;
}

/* ------------------------------------------------- 5. the insertion window */

export const DESIGN_MARK = ['circle', 'square', 'triangle', 'diamond', 'cross', 'circle', 'square'];
export const DESIGN_HOLLOW = [false, false, false, false, false, true, true];
export function WindowFigure() {
  const W = bend.window;
  const label = 'Buckling load against tip stiffness, both on logarithmic scales, for shanks 2 mm long. Two straight lines: the buckling load of any shank, whatever its material, '
    + `held clamped-pinned (${sig(W['2mm_K0.7'].ratio_mm, 3)} mm times the tip stiffness) and clamped-free (${sig(W['2mm_K2.0'].ratio_mm, 3)} mm times it). `
    + `A horizontal band marks the penetration forces reported for rat cortex, ${weltman.penSilicon[0]} to ${weltman.penSilicon[1]} mN; a vertical band the tip stiffness 0.01 to 0.1 N/m where the meta-analysis saw outcomes level off. `
    + 'The seven designs of the page sit on the lines; the ones soft enough for the vertical band lie below the horizontal band.';
  return <Figure id="window">
    <Canvas label={label} max={330} height={262}>
      {E => {
        const out = [], left = 44, right = E - 10, top = 14, bottom = 210;
        const x = k => left + (right - left) * (log(k) + 4) / 6, y = P => bottom - (bottom - top) * (log(P) + 3) / 6;
        // bands (no labels inside them)
        out.push(<R key="pen" x={left} y={y(weltman.penSilicon[1])} w={right - left} h={y(weltman.penSilicon[0]) - y(weltman.penSilicon[1])} c="none" fill={ink.fail} o={0.14} r={0} />);
        out.push(<R key="lev" x={x(0.01)} y={top} w={x(0.1) - x(0.01)} h={bottom - top} c="none" fill={ink.tissue} o={0.12} r={0} />);
        [-3, -1, 1, 3].forEach(e => {
          out.push(<L key={`gy${e}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(10 ** e)], [right, y(10 ** e)]]} />);
          if (e > -3) out.push(<T key={`ty${e}`} x={left - 5} y={y(10 ** e) + 4} a="end" c={ink.axis}>{`10${String(e).replace('-', '⁻').replace(/\d/, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`}</T>);
        });
        [-4, -2, 0, 2].forEach(e => out.push(<Tc key={`tx${e}`} x={x(10 ** e)} y={bottom + 14} lo={left - 10} hi={E - 1} c={ink.axis}>{`10${String(e).replace('-', '⁻').replace(/\d/, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`}</Tc>));
        [['0.7', undefined], ['2.0', '6 3']].forEach(([K, dash]) => {
          const r = W[`2mm_K${K}`].ratio_mm / 1000; // P (mN) = r (m) * k (N/m) * 1000
          const k0 = Math.max(1e-4, 1e-3 / (r * 1000)), k1 = Math.min(1e2, 1e3 / (r * 1000));
          out.push(<L key={`ln${K}`} plain c={ink.neutral} sw={1.4} dash={dash} p={[[x(k0), y(r * k0 * 1000)], [x(k1), y(r * k1 * 1000)]]} />);
        });
        bend.designs.forEach((d, i) => {
          const P = d.P_cr['0.7'] * 1e3;
          if (d.k_tip >= 1e-4 && d.k_tip <= 1e2 && P <= 1e3) out.push(<Mark key={`d${i}`} x={x(d.k_tip)} y={y(P)} shape={DESIGN_MARK[i]} hollow={DESIGN_HOLLOW[i]} size={3.6} c={ink.probe} />);
        });
        out.push(<T key="yl" x={4} y={bottom + 30} a="start" c={ink.muted}>tip stiffness (N/m) →</T>);
        out.push(<T key="yt" x={4} y={bottom + 46} a="start" c={ink.muted}>↑ buckling load (mN), shank 2 mm</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'any shank, clamped below, pinned above', line: true, c: ink.neutral },
      { name: 'any shank, clamped below, free above', line: true, dash: '6 3', c: ink.neutral },
      { name: `salmon band: ${weltman.penSilicon[0]}–${weltman.penSilicon[1]} mN to enter rat cortex, as reported`, line: true, c: ink.fail },
      { name: 'blue band: 0.01–0.1 N/m, where outcomes levelled off', line: true, c: ink.tissue },
      ...bend.designs.filter(d => d.P_cr['0.7'] * 1e3 <= 1e3).map(d => { const i = bend.designs.indexOf(d); return { name: d.name + (d.name.startsWith('parylene') ? ' (drawn on the polyimide 15 × 100 µm square)' : ''), shape: DESIGN_MARK[i], hollow: DESIGN_HOLLOW[i], c: ink.probe }; }),
    ]} />
  </Figure>;
}

/* ------------------------------------------------- 6. the failure map */

/** A numbered marker on a drawing, for a list below it. */
function Num({ n, x, y, c }) {
  const ring = Array.from({ length: 33 }, (_, i) => [x + 6.4 * Math.cos(i * Math.PI / 16), y + 6.4 * Math.sin(i * Math.PI / 16)]);
  return <g><L plain close c={c} fill={ink.ground} sw={1.4} p={ring} /><T x={x} y={y + 3.6} c={c} b>{String(n)}</T></g>;
}

export function FailureMapFigure() {
  const tags = [
    [22, 'connector, above the skull', `mechanical: ${barrese.connectors}% of the acute`, 'mechanical failures', ink.fail],
    [72, 'tissue grows under the array', `biological: ${barrese.meningeal}% of arrays`, '(meninges)', ink.tissue],
    [122, 'insulation cracks or peels', 'material: read from slowly', 'falling impedance', ink.fail],
    [172, 'tissue wraps the shank', 'biological: encapsulation', '', ink.tissue],
    [206, 'site corrodes, roughens', 'material', '', ink.fail],
  ];
  const label = 'A Utah-type array drawn in a cut through the scalp, skull, dura, arachnoid and cortex: its connector, a pedestal screwed to the skull, comes out through the scalp; '
    + 'a bundle of fine wires runs under the scalp and through the skull to the array of needles on the cortex; one needle is drawn again, enlarged. Five places it can fail, numbered from top to bottom: '
    + tags.map((t, i) => `${i + 1}, ${t[1]} (${[t[2], t[3]].filter(Boolean).join(' ')})`).join('; ')
    + `. Shares are from Barrese and colleagues, ${barrese.arrays} Utah-type silicon arrays in ${barrese.monkeys} rhesus macaques.`;
  const listTop = 186, row = 46;
  return <Figure id="failure-map">
    <Canvas label={label} max={330} height={listTop + tags.length * row - 8}>
      {E => {
        const out = [], W1 = Math.round(E * 0.6) - 6, x0 = 4, y0 = 40;
        const opt = { width: W1, scalp: 10, skull: 13, dura: 3, csf: 9, cortex: 72, sulci: [0.14, 0.95], sulcusDepth: 0.35 };
        const Y = skullLayers(opt), at = { x: x0, y: y0 };
        const px = 20, ax = W1 * 0.6, slot = ax - 26;
        const surf = skullPoint('surface', at, { ...opt, x: ax })[1];
        // the array, lifted a little at its left edge by the growth beneath it
        const arr = { x: x0 + ax, y: surf - 2.2, scale: 0.75 };
        const corner = name => utahPoint(name, arr);
        const ped = { x: x0 + px, y: y0 + Y.skullTop };
        const fl = corner('frontLeft'), br = corner('backRight');
        out.push(<Units key="sec"><SkullLayers at={at} {...opt} clear={[[fl[0] - x0 - 16, surf - y0 + 8, fl[0] - x0, surf - y0 + 24]]} holes={[{ x: px, w: 11, layers: ['scalp'] }, { x: slot, w: 3, layers: ['skull', 'dura'] }]} /></Units>);
        // growth of the meninges under the array (blue): a fibrous wedge between the array and the cortex
        const wedge = [[fl[0] - 7, surf + 0.6], [fl[0] - 2, surf - 3.2], [fl[0] + 10, surf - 2.6], [fl[0] + 20, surf - 1.2], [fl[0] + 26, surf + 0.4]];
        out.push(<Units key="wedge"><path d={smooth(wedge, true)} fill={ink.tissue} fillOpacity={0.45} stroke={ink.tissue} {...line(0.9)} /></Units>);
        out.push(<Units key="arr"><UtahArray at={arr} bundle={false} stroke={ink.probe} /></Units>);
        // the wire bundle: from the array up through the slot in the skull, under the scalp to the pedestal
        const bTop = y0 + Y.skullTop - 1.6;
        const bundle = k => smooth([[br[0] - 22 + k * 1.2, br[1] - 0.6], [x0 + slot + 1 + k * 0.5, y0 + Y.arachnoid - 1], [x0 + slot + k * 0.6 - 0.6, y0 + Y.skullTop + 2], [x0 + slot - 8, bTop + k * 0.5], [x0 + px + 14, bTop + k * 0.5], [x0 + px + 6, y0 + Y.skullTop - 2.4 - k * 0.4]]);
        out.push(<Units key="bun"><path d={[0, 1, 2].map(bundle).join('')} fill="none" stroke={ink.probe} {...line(0.8)} /></Units>);
        out.push(<Units key="ped"><Pedestal at={ped} height={28} /></Units>);
        // one needle, enlarged, to the right
        const ix0 = x0 + W1 + 10, ix1 = E - 4, nx = (ix0 + ix1) / 2, nTop = 52, nTip = 168;
        const pick = utahTip(9, 0, arr);
        out.push(<L key="mag" plain c={ink.axis} sw={1} dash="2 3" p={[pick, [nx - 10, nTop - 4]]} />);
        out.push(<T key="mag1" x={nx} y={nTop - 30} c={ink.muted}>one needle,</T>);
        out.push(<T key="mag2" x={nx} y={nTop - 18} c={ink.muted}>enlarged</T>);
        const half = y => 1.2 + 4.6 * Math.max(0, Math.min(1, (nTip - y) / (nTip - nTop))) ** 0.8;
        const ys = Array.from({ length: 25 }, (_, i) => nTop + (nTip - nTop) * i / 24);
        const outline = (d, yEnd) => [...ys.filter(y => y <= yEnd).map(y => [nx - half(y) - d, y]), ...ys.filter(y => y <= yEnd).reverse().map(y => [nx + half(y) + d, y])];
        const insEnd = nTip - 22, crackY = nTop + 50;
        out.push(<Units key="ndl"><g>
          {/* the sheath of reactive cells (blue) round the insulated shaft */}
          <path d={smooth(outline(7, nTip - 4), true)} fill={ink.tissue} fillOpacity={0.14} stroke={ink.tissue} strokeDasharray="2 2" {...line(0.8)} />
          <Astrocyte at={{ x: nx - 20, y: nTop + 26, scale: 0.42 }} reactive toward={0} seed={4} stroke={ink.tissue} />
          <Astrocyte at={{ x: nx + 20, y: nTop + 78, scale: 0.42 }} reactive toward={180} seed={9} stroke={ink.tissue} />
          <Microglia at={{ x: nx - 15, y: nTip - 20, scale: 0.42 }} state="activated" seed={3} stroke={ink.tissue} />
          {/* the insulation (parylene) with a crack, the silicon core, the bare metal tip */}
          <path d={smooth(outline(1.7, insEnd), false)} fill={tone.white} stroke={ink.probe} {...line(0.9)} />
          <path d={`M${nx - half(insEnd) - 1.7} ${insEnd}L${nx + half(insEnd) + 1.7} ${insEnd}`} fill="none" stroke={ink.probe} {...line(0.9)} />
          <path d={`${outline(0, nTip).map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('')}Z`} fill={tone.bone} stroke={ink.probe} {...line(0.8)} />
          <path d={`M${nx + half(crackY) - 0.4} ${crackY - 4}l2.6 1.6 -1.8 1.4 2.4 1.8 -1.6 1.6`} fill="none" stroke={ink.fail} {...line(1.4)} />
          <path d={smooth([[nx - half(insEnd + 2), insEnd + 2], [nx - half(insEnd + 8) - 0.8, insEnd + 8], [nx - half(insEnd + 13), insEnd + 13], [nx - half(insEnd + 18) - 0.7, insEnd + 18], [nx, nTip + 0.6], [nx + half(insEnd + 18) + 0.6, insEnd + 18], [nx + half(insEnd + 12), insEnd + 12], [nx + half(insEnd + 7) + 0.8, insEnd + 7], [nx + half(insEnd + 2), insEnd + 2]])} fill={tone.pale} stroke={ink.fail} {...line(1)} />
        </g></Units>);
        // numbered places
        const pTop = pedestalPoint('top', ped, { height: 28 });
        const marks = [
          [pTop[0] + 16, pTop[1] - 2, [pTop[0] + 6.4, pTop[1]]],
          [fl[0] - 8, surf + 16, [fl[0] + 4, surf - 1.6]],
          [nx + 16, crackY - 14, [nx + half(crackY) + 1.6, crackY - 2]],
          [nx - 17, nTop + 54, [nx - half(nTop + 60) - 6, nTop + 60]],
          [nx + 15, nTip - 6, [nx + 3.4, nTip - 10]],
        ];
        marks.forEach(([mx, my, to], i) => {
          out.push(<L key={`ml${i}`} plain c={tags[i][4]} sw={1} p={[[mx + (to[0] - mx) * 6.4 / Math.hypot(to[0] - mx, to[1] - my), my + (to[1] - my) * 6.4 / Math.hypot(to[0] - mx, to[1] - my)], to]} />);
          out.push(<Num key={`mk${i}`} n={i + 1} x={mx} y={my} c={tags[i][4]} />);
        });
        // the list
        tags.forEach(([, a, b, c, col], i) => {
          const yy = listTop + i * row;
          out.push(<Num key={`ln${i}`} n={i + 1} x={10} y={yy} c={col} />);
          out.push(<T key={`a${i}`} x={24} y={yy + 4} a="start" c={ink.text}>{a}</T>);
          out.push(<T key={`b${i}`} x={24} y={yy + 19} a="start" c={col}>{b}</T>);
          if (c) out.push(<T key={`c${i}`} x={24} y={yy + 33} a="start" c={col}>{c}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="mat-caption-note">Salmon tags are failures of the device, blue tags responses of the tissue. Shares: {barrese.arrays} Utah-type silicon arrays in {barrese.monkeys} rhesus macaques [source: <a href="#ref-barrese">Barrese et al. 2013</a>]; the other places carry no share in what we read. Not to scale: the array (4 mm square, needles about 1.5 mm long) and the pedestal are drawn larger than the layers around them, the dura and the space under it thicker, and in the enlarged needle the insulation and the sheath of cells are much thicker than they are.</p>
  </Figure>;
}

/* ------------------------------------------------- 7. the circuit with its failures */

export function CircuitFigure() {
  const label = 'The electrode as a circuit, drawn with circuit symbols and read from the wire at the top to the tissue at the bottom. In series: the spreading resistance R s, then encapsulation in blue, '
    + 'a resistance R en followed by R cell in parallel with the capacitor C cell. Then three paths side by side to the tissue: the recording site in amber (a constant-phase element side by side with R ct, that is in parallel, both scaled by the roughening r g), '
    + 'a crack in salmon (R sp in series with a constant-phase element scaled by the crack area S cr), and the intact insulation, a capacitor C ins.';
  return <Figure id="circuit">
    <Canvas label={label} max={300} height={318}>
      {E => {
        const out = [], cx = E / 2;
        const sym = (key, el) => out.push(<Units key={key}>{el}</Units>);
        const down = (x, y) => ({ x, y, rotate: 90 });
        const name = (key, x, y, text, col, a = 'start') => out.push(<T key={key} x={x} y={y + 4} a={a} c={col}>{text}</T>);
        out.push(<T key="wire" x={cx} y={12} c={ink.text}>wire</T>);
        out.push(<L key="w1" plain c={ink.line} p={[[cx, 16], [cx, 22]]} />);
        sym('rs', <Resistor at={down(cx, 22)} len={24} stroke={ink.neutral} />);
        name('rst', cx + 9, 34, sub('R', 's'), ink.neutral);
        out.push(<L key="w2" plain c={ink.line} p={[[cx, 46], [cx, 52]]} />);
        sym('ren', <Resistor at={down(cx, 52)} len={24} stroke={ink.tissue} />);
        name('rent', cx - 9 - 16, 64, sub('R', 'en'), ink.tissue);
        out.push(<L key="w3" plain c={ink.line} p={[[cx, 76], [cx, 86]]} />);
        const px = Math.min(44, E / 6);
        out.push(<L key="pa" plain c={ink.line} p={[[cx - px, 86], [cx + px, 86]]} />);
        sym('rcell', <Resistor at={down(cx - px, 86)} len={32} stroke={ink.tissue} />);
        name('rcellt', cx - px - 9 - 25, 102, sub('R', 'cell'), ink.tissue);
        sym('ccell', <Capacitor at={down(cx + px, 86)} len={32} plate={14} stroke={ink.tissue} />);
        name('ccellt', cx + px + 11, 102, sub('C', 'cell'), ink.tissue);
        out.push(<L key="pb" plain c={ink.line} p={[[cx - px, 118], [cx + px, 118]]} />);
        out.push(<L key="w4" plain c={ink.line} p={[[cx, 118], [cx, 136]]} />);
        out.push(<T key="encl" x={E - 4} y={70} a="end" c={ink.tissue}>encapsulation</T>);
        // three paths side by side: the site (a CPE in parallel with its leak), the crack (in series), the insulation
        const s1 = 50, s2 = 94, sc = (s1 + s2) / 2, cc = Math.max(0.6 * E, 140), ic = E - 32, xm = (sc + cc) / 2;
        out.push(<L key="split" plain c={ink.line} p={[[sc, 136], [ic, 136]]} />);
        out.push(<L key="s1" plain c={ink.line} p={[[sc, 136], [sc, 146]]} />);
        out.push(<L key="s2" plain c={ink.line} p={[[s1, 146], [s2, 146]]} />);
        sym('cpe', <CPE at={down(s1, 146)} len={40} plate={14} stroke={ink.probe} />);
        name('cpet', s1 - 15 - 30, 166, <>CPE·{sub('r', 'g')}</>, ink.probe);
        sym('rct', <Resistor at={down(s2, 146)} len={40} stroke={ink.probe} />);
        name('rctt', s2 + 9, 166, <>{sub('R', 'ct', '/')}{sub('r', 'g')}</>, ink.probe);
        out.push(<L key="s5" plain c={ink.line} p={[[s1, 186], [s2, 186]]} />);
        out.push(<L key="s6" plain c={ink.line} p={[[sc, 186], [sc, 202]]} />);
        out.push(<T key="sitel" x={sc} y={216} c={ink.probe}>site</T>);
        // crack: a spreading resistance in series with the exposed metal
        out.push(<L key="c1" plain c={ink.line} p={[[cc, 136], [cc, 140]]} />);
        sym('rsp', <Resistor at={down(cc, 140)} len={28} stroke={ink.fail} />);
        name('rspt', cc + 9, 154, sub('R', 'sp'), ink.fail);
        sym('cpe2', <CPE at={down(cc, 168)} len={28} plate={14} stroke={ink.fail} />);
        name('cpe2t', cc + 11, 182, <>CPE·{sub('S', 'cr')}</>, ink.fail);
        out.push(<L key="c3" plain c={ink.line} p={[[cc, 196], [cc, 202]]} />);
        out.push(<T key="crl" x={cc} y={216} c={ink.fail}>crack</T>);
        // insulation
        out.push(<L key="i1" plain c={ink.line} p={[[ic, 136], [ic, 150]]} />);
        sym('cins', <Capacitor at={down(ic, 150)} len={30} plate={14} stroke={ink.neutral} />);
        name('cinst', ic + 11, 165, sub('C', 'ins'), ink.neutral);
        out.push(<L key="i2" plain c={ink.line} p={[[ic, 180], [ic, 202]]} />);
        out.push(<T key="insl" x={ic} y={216} c={ink.neutral}>insulation</T>);
        out.push(<L key="bot" plain c={ink.line} p={[[sc, 202], [ic, 202]]} />);
        out.push(<L key="w7" plain c={ink.line} p={[[xm, 202], [xm, 238]]} />);
        out.push(<Tc key="tis" x={xm} y={254} lo={2} hi={E - 2} c={ink.text}>tissue and reference</Tc>);
        out.push(<T key="n1" x={4} y={280} a="start" c={ink.muted}>site: CPE side by side with its leak</T>);
        out.push(<T key="n2" x={4} y={296} a="start" c={ink.muted}>{sub('r', 'g', ' roughening, ')}{sub('S', 'cr', ' crack area')}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 8. spectra */

const findState = (enc, crack, rough) => lab.states.find(s => s.enc === enc && s.crack === crack && s.rough === rough);
export function SpectraCanvas({ curves, label, height = 240, points = [] }) {
  const f = lab.freqs;
  return <Canvas label={label} max={330} height={height}>
    {E => {
      const out = [], left = 46, right = E - 10, top = 10, bottom = height - 50;
      const x = v => left + (right - left) * (log(v) - 1) / 3, y = z => bottom - (bottom - top) * (log(z) - 4) / 3.5;
      [1e4, 1e5, 1e6, 1e7].forEach(z => {
        out.push(<L key={`g${z}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(z)], [right, y(z)]]} />);
        if (z > 1e4) out.push(<T key={`t${z}`} x={left - 5} y={y(z) + 4} a="end" c={ink.axis}>{z >= 1e6 ? `${z / 1e6} MΩ` : `${z / 1e3} kΩ`}</T>);
      });
      [10, 100, 1000, 10000].forEach(v => out.push(<Tc key={`x${v}`} x={x(v)} y={bottom + 14} lo={left - 12} hi={E - 1} c={ink.axis}>{v >= 1000 ? `${v / 1000} kHz` : `${v} Hz`}</Tc>));
      out.push(<L key="k1" plain c={ink.neutral} sw={1} dash="1 3" p={[[x(1000), top], [x(1000), bottom]]} />);
      curves.forEach((c, i) => out.push(<L key={`c${i}`} plain c={c.c} sw={c.sw ?? 1.8} dash={c.dash} p={c.mag.map((m, j) => [x(f[j]), y(Math.min(Math.max(m, 1e4), 10 ** 7.5))])} />));
      points.forEach((q, i) => out.push(<Mark key={`p${i}`} x={x(q.f)} y={y(q.mag)} shape={q.shape} size={4} c={q.c} hollow />));
      out.push(<T key="xl" x={right} y={bottom + 32} a="end" c={ink.muted}>frequency (dotted: 1 kHz)</T>);
      out.push(<T key="yl" x={4} y={bottom + 46} a="start" c={ink.muted}>↑ size of the impedance |Z|</T>);
      return out;
    }}
  </Canvas>;
}
export function SpectraFigure() {
  const c = lab.cancel;
  const curves = [
    { name: 'day one', mag: lab.day_one.mag, c: ink.neutral },
    { name: 'encapsulation 100 kΩ', mag: findState(100e3, 0, 1).mag, c: ink.tissue, dash: '6 3' },
    { name: 'crack of 0.5 tip areas', mag: findState(0, 0.5, 1).mag, c: ink.fail, dash: '2 3' },
    { name: 'site roughened × 1.8', mag: findState(0, 0, 1.8).mag, c: ink.probe, dash: '9 3 2 3' },
  ];
  const at = (m, hz) => m[lab.freqs.findIndex(v => Math.abs(v - hz) / hz < 1e-6)];
  const label = 'Size of the impedance against frequency, both on logarithmic scales, for one middle electrode of the simulation. '
    + curves.map(cv => `${cv.name}: ${sig(at(cv.mag, 10) / 1e3)} kilohms at 10 Hz and ${sig(at(cv.mag, 1000) / 1e3)} kilohms at 1 kHz`).join('; ')
    + `. Encapsulation raises the curve where it is low, at high frequency; a crack and roughening lower it where it is high, at low frequency. Two hollow diamonds mark an electrode with encapsulation of ${sig(c.enc / 1e3)} kilohms and a crack of ${c.crack_that_cancels_at_1kHz.toFixed(3)} tip areas: at 1 kHz it sits on the day-one curve (${sig(c.mag_1kHz_cancelled / 1e3)} kilohms), at 10 Hz well below it (${sig(c.mag_10Hz_cancelled / 1e3)} against ${sig(c.mag_10Hz_day_one / 1e3)} kilohms).`;
  return <Figure id="spectra">
    <SpectraCanvas curves={curves} label={label} points={[{ f: 10, mag: c.mag_10Hz_cancelled, shape: 'diamond', c: ink.text }, { f: 1000, mag: c.mag_1kHz_cancelled, shape: 'diamond', c: ink.text }]} />
    <Key items={[...curves.map(cv => ({ name: cv.name, line: true, dash: cv.dash, c: cv.c })), { name: `encapsulation ${sig(c.enc / 1e3)} kΩ with a crack of ${c.crack_that_cancels_at_1kHz.toFixed(3)} tip areas: its value at 10 Hz and at 1 kHz`, shape: 'diamond', hollow: true, c: ink.text }]} />
    <p className="mat-caption-note">One middle electrode of the simulation [ours; every value a choice]. At 1 kHz encapsulation of {sig(c.enc / 1e3)} kΩ and a crack of {c.crack_that_cancels_at_1kHz.toFixed(3)} tip areas cancel exactly ({sig(c.mag_1kHz_cancelled / 1e3)} kΩ against {sig(c.mag_1kHz_day_one / 1e3)} kΩ on day one), while at 10 Hz the same electrode reads {sig(c.mag_10Hz_cancelled / 1e3)} kΩ against {sig(c.mag_10Hz_day_one / 1e3)} kΩ.</p>
  </Figure>;
}

/* ------------------------------------------------- 9. readings by day */

export const READING_LINES = [
  ['all frequencies, logistic', 'all frequencies (logistic)', 'circle', undefined, ink.probe],
  ['lowest frequency below day one', '10 Hz below day one', 'square', '6 3', ink.probe],
  ['two readings, either', '10 Hz or 1 kHz fall from peak (under the 10 Hz squares)', 'triangle', '2 3', ink.neutral],
  ['1 kHz below day one', '1 kHz below day one', 'cross', '9 3 2 3', ink.fail],
  ['calendar', 'calendar (a check: .500)', 'diamond', '1 4', ink.axis],
];
export function ReadingsCanvas({ setting = 'default', label }) {
  const S = readings[setting], days = ['30', '60', '90', '120', '180'];
  return <Canvas label={label} max={330} height={220}>
    {E => {
      const out = [], left = 40, right = E - 14, top = 10, bottom = 176;
      const x = d => left + (right - left) * (Number(d) - 30) / 150, y = v => bottom - (bottom - top) * (v - 0.45) / 0.55;
      [0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(v => {
        out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(v)], [right, y(v)]]} />);
        out.push(<T key={`t${v}`} x={left - 5} y={y(v) + 4} a="end" c={ink.axis}>{v === 1 ? '1' : acc(v).slice(0, 2)}</T>);
      });
      days.forEach(d => out.push(<Tc key={`x${d}`} x={x(d)} y={bottom + 14} lo={left - 10} hi={E - 1} c={ink.axis}>{d}</Tc>));
      READING_LINES.forEach(([k, , shape, dash, col]) => {
        out.push(<L key={`l${k}`} plain c={col} sw={1.6} dash={dash} p={days.map(d => [x(d), y(S[d][k].mean)])} />);
        days.forEach(d => {
          const c = S[d][k];
          if (c.half > 0) out.push(<L key={`e${k}${d}`} plain c={col} sw={1} p={[[x(d), y(c.mean - c.half)], [x(d), y(c.mean + c.half)]]} />);
          out.push(<Mark key={`m${k}${d}`} x={x(d)} y={y(c.mean)} shape={shape} size={3} c={col} />);
        });
      });
      out.push(<T key="xl" x={right} y={bottom + 32} a="end" c={ink.muted}>check day</T>);
      return out;
    }}
  </Canvas>;
}
export const readingsKey = READING_LINES.map(([, name, shape, dash, c]) => ({ name, shape, c, dash }));
export function ReadingsFigure() {
  const S = readings.default;
  const label = 'Balanced accuracy of five readings against the check day, 30 to 180 days, mean of ten simulated runs of 2000 electrodes with 95 % intervals. '
    + READING_LINES.map(([k, name]) => `${name}: ${['30', '180'].map(d => acc(S[d][k].mean)).join(' on day 30, ')} on day 180`).join('; ') + '.';
  return <Figure id="readings">
    <ReadingsCanvas label={label} />
    <Key items={readingsKey} />
    <p className="mat-caption-note">Balanced accuracy: the mean of the share of cracked electrodes called cracked and the share of intact ones called intact; a coin scores .500. Bars: 95 % t intervals over the ten runs [ours; simulated].</p>
  </Figure>;
}

/* ------------------------------------------------- 10. how the evidence was made */

export function DesignTreeFigure() {
  const label = 'Two study designs drawn as trees. Thelin and colleagues: 24 rats; each rat carries one tethered and one untethered implant; each implant gives many sections and two distance bands, and the analysis has 256 degrees of freedom. '
    + 'Sohal and colleagues: 4 rabbits; 4 or 5 flexible probes and 4 microwires in all; each gives radial intensity profiles. In both, the independent unit is the animal.';
  return <Figure id="design-tree">
    <Canvas label={label} max={330} height={232}>
      {E => {
        const out = [], half = E / 2;
        const tree = (x0, w, title, a, b, c, key) => {
          const cx = x0 + w / 2;
          out.push(<T key={`${key}h`} x={cx} y={14} c={ink.text}>{title}</T>);
          out.push(<R key={`${key}a`} x={x0 + 4} y={24} w={w - 8} h={40} c={ink.tissue} />);
          a.forEach((s, i) => out.push(<T key={`${key}at${i}`} x={cx} y={40 + i * 15} c={ink.tissue}>{s}</T>));
          out.push(<L key={`${key}1`} c={ink.line} p={[[cx, 64], [cx, 82]]} />);
          out.push(<R key={`${key}b`} x={x0 + 4} y={84} w={w - 8} h={56} c={ink.probe} />);
          b.forEach((s, i) => out.push(<T key={`${key}bt${i}`} x={cx} y={100 + i * 15} c={ink.probe}>{s}</T>));
          out.push(<L key={`${key}2`} c={ink.line} p={[[cx, 140], [cx, 158]]} />);
          out.push(<R key={`${key}c`} x={x0 + 4} y={160} w={w - 8} h={56} c={ink.neutral} dash="3 3" />);
          c.forEach((s, i) => out.push(<T key={`${key}ct${i}`} x={cx} y={176 + i * 15} c={ink.neutral}>{s}</T>));
        };
        tree(0, half, 'Thelin 2011', ['24 rats', 'independent'], ['each rat:', 'one tethered,', 'one untethered'], ['sections and', 'bands: 256', 'degrees of freedom'], 't');
        tree(half, half, 'Sohal 2016', ['4 rabbits', 'independent'], ['4–5 flexible', '+ 4 microwires', 'in all'], ['radial', 'intensity', 'profiles'], 's');
        return out;
      }}
    </Canvas>
    <p className="mat-caption-note">Top boxes, blue: the animals, the independent unit. Middle, amber: the implants. Bottom, dashed: the measurements the statistics counted.</p>
  </Figure>;
}
