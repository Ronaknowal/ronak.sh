import { Canvas, C, Figure, ink, Key, L, Mark, R, sub, T, Tc } from './MaterialsShared.jsx';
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
  const label = 'Schematic cross-section, not to scale. A skull band at the top with the dura under it and cortex below. '
    + 'On the left a shank in amber is fixed to the skull and reaches down into the cortex; on the right a shorter shank '
    + 'floats in the cortex with no link to the skull. Blue arrows show the cortex moving sideways against the skull, '
    + `${weltman.breath[0]} to ${weltman.breath[1]} micrometres with breathing and ${weltman.heart[0]} to ${weltman.heart[1]} with the heartbeat, as reported by Weltman and colleagues. `
    + 'Salmon marks beside the fixed shank just under the dura show where tissue and shank slide against each other most; '
    + 'the floating shank is drawn again, dashed, a little to the side: it moves with the cortex.';
  return <Figure id="probe">
    <Canvas label={label} max={330} height={278}>
      {E => {
        const out = [], sx = Math.max(60, 0.3 * E), fx = Math.min(E - 50, Math.max(sx + 90, 0.72 * E));
        out.push(<R key="skull" x={4} y={36} w={E - 8} h={18} c={ink.line} />);
        out.push(<T key="skl" x={8} y={28} a="start" c={ink.text}>skull</T>);
        out.push(<L key="dura" plain c={ink.line} sw={1.2} dash="5 3" p={[[4, 62], [E - 4, 62]]} />);
        out.push(<Tc key="dl" x={E - 6} y={28} a="end" lo={sx + 40} hi={E - 2} c={ink.muted}>dura under it</Tc>);
        out.push(<R key="cortex" x={4} y={66} w={E - 8} h={150} c={ink.tissue} sw={1} dash="2 4" />);
        out.push(<T key="ctx" x={E - 8} y={210} a="end" c={ink.tissue}>cortex</T>);
        // tethered shank: from a block on the skull down into cortex
        out.push(<R key="tether" x={sx - 12} y={20} w={24} h={16} c={ink.probe} fill={ink.probe} o={0.25} />);
        out.push(<L key="shank" plain c={ink.probe} sw={4} p={[[sx, 36], [sx, 190]]} />);
        out.push(<T key="sh1" x={sx + 16} y={16} a="start" c={ink.probe}>tethered</T>);
        // slip marks just under the dura
        [70, 80, 90].forEach(y => {
          out.push(<L key={`sl${y}`} plain c={ink.fail} sw={1.8} p={[[sx - 12, y], [sx - 5, y]]} />);
          out.push(<L key={`sr${y}`} plain c={ink.fail} sw={1.8} p={[[sx + 5, y], [sx + 12, y]]} />);
        });
        out.push(<T key="slipl" x={sx + 16} y={86} a="start" c={ink.fail}>most slip</T>);
        // floating shank and its moved copy
        out.push(<L key="float" plain c={ink.probe} sw={4} p={[[fx, 100], [fx, 170]]} />);
        out.push(<L key="float2" plain c={ink.probe} sw={1.6} dash="3 3" p={[[fx + 12, 100], [fx + 12, 170]]} />);
        out.push(<Tc key="fl1" x={fx + 6} y={190} lo={sx + 20} hi={E - 2} c={ink.probe}>untethered</Tc>);
        // motion arrows
        [130, 160].forEach(y => {
          out.push(<L key={`ma${y}`} c={ink.tissue} sw={1.6} p={[[sx + 22, y], [sx + 50, y]]} />);
          out.push(<L key={`mb${y}`} c={ink.tissue} sw={1.6} p={[[sx + 50, y], [sx + 22, y]]} />);
        });
        out.push(<T key="mv1" x={8} y={236} a="start" c={ink.tissue}>cortex moves sideways:</T>);
        out.push(<T key="mv2" x={8} y={252} a="start" c={ink.tissue}>{`${weltman.breath[0]}–${weltman.breath[1]} µm (breath), ${weltman.heart[0]}–${weltman.heart[1]} µm (heart),`}</T>);
        out.push(<T key="mv3" x={8} y={268} a="start" c={ink.tissue}>as reported by Weltman et al.</T>);
        return out;
      }}
    </Canvas>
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

export function FailureMapFigure() {
  const tags = [
    [22, 'connector, above the skull', `mechanical: ${barrese.connectors}% of the acute`, 'mechanical failures', ink.fail],
    [72, 'tissue grows under the array', `biological: ${barrese.meningeal}% of arrays`, '(meninges)', ink.tissue],
    [122, 'insulation cracks or peels', 'material: read from slowly', 'falling impedance', ink.fail],
    [172, 'tissue wraps the shank', 'biological: encapsulation', '', ink.tissue],
    [206, 'site corrodes, roughens', 'material', '', ink.fail],
  ];
  const label = 'A probe drawn from its connector above the skull down to its recording sites. Five places it can fail, from top to bottom: '
    + tags.map(t => `${t[1]} (${[t[2], t[3]].filter(Boolean).join(' ')})`).join('; ')
    + `. Shares are from Barrese and colleagues, ${barrese.arrays} Utah-type silicon arrays in ${barrese.monkeys} rhesus macaques.`;
  return <Figure id="failure-map">
    <Canvas label={label} max={330} height={236}>
      {E => {
        const out = [], px = 24;
        out.push(<R key="conn" x={px - 10} y={10} w={20} h={18} c={ink.neutral} />);
        out.push(<R key="skull" x={4} y={36} w={42} h={12} c={ink.line} />);
        out.push(<L key="shank" plain c={ink.probe} sw={4} p={[[px, 28], [px, 206]]} />);
        out.push(<C key="site" x={px} y={206} r={4} c={ink.probe} fill={ink.probe} />);
        const tx = 62;
        tags.forEach(([yy, a, b, c, col], i) => {
          out.push(<L key={`ld${i}`} plain c={col} sw={1} p={[[px + 6, yy], [tx - 4, yy]]} />);
          out.push(<T key={`a${i}`} x={tx} y={yy + 4} a="start" c={ink.text}>{a}</T>);
          out.push(<T key={`b${i}`} x={tx} y={yy + 19} a="start" c={col}>{b}</T>);
          if (c) out.push(<T key={`c${i}`} x={tx} y={yy + 33} a="start" c={col}>{c}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="mat-caption-note">Salmon tags are failures of the device, blue tags responses of the tissue. Shares: {barrese.arrays} Utah-type silicon arrays in {barrese.monkeys} rhesus macaques [source: Barrese et al. 2013]; the other places carry no share in what we read.</p>
  </Figure>;
}

/* ------------------------------------------------- 7. the circuit with its failures */

export function CircuitFigure() {
  const label = 'The electrode as a circuit, read from the wire at the top to the tissue at the bottom. In series: the spreading resistance R s, then encapsulation in blue, '
    + 'a resistance R en followed by R cell in parallel with C cell. Then three paths side by side to the tissue: the recording site in amber (a constant-phase element side by side with R ct, that is in parallel, both scaled by the roughening r g), '
    + 'a crack in salmon (R sp in series with a constant-phase element scaled by the crack area S cr), and the intact insulation, a capacitance C ins.';
  return <Figure id="circuit">
    <Canvas label={label} max={300} height={318}>
      {E => {
        const out = [], cx = E / 2, box = (key, x, y, text, col, w = 64) => {
          out.push(<R key={key} x={x - w / 2} y={y} w={w} h={20} c={col} />);
          out.push(<T key={`${key}t`} x={x} y={y + 14} c={col}>{text}</T>);
        };
        out.push(<T key="wire" x={cx} y={12} c={ink.text}>wire</T>);
        out.push(<L key="w1" plain c={ink.line} p={[[cx, 16], [cx, 26]]} />);
        box('rs', cx, 26, sub('R', 's'), ink.neutral);
        out.push(<L key="w2" plain c={ink.line} p={[[cx, 46], [cx, 56]]} />);
        box('ren', cx, 56, sub('R', 'en'), ink.tissue);
        out.push(<L key="w3" plain c={ink.line} p={[[cx, 76], [cx, 86]]} />);
        const px = Math.min(44, E / 6);
        out.push(<L key="pa" plain c={ink.line} p={[[cx - px, 86], [cx + px, 86]]} />);
        box('rcell', cx - px, 92, sub('R', 'cell'), ink.tissue, 56);
        box('ccell', cx + px, 92, sub('C', 'cell'), ink.tissue, 56);
        out.push(<L key="pb" plain c={ink.line} p={[[cx - px, 118], [cx + px, 118]]} />);
        out.push(<L key="w4" plain c={ink.line} p={[[cx, 118], [cx, 136]]} />);
        out.push(<T key="encl" x={E - 4} y={70} a="end" c={ink.tissue}>encapsulation</T>);
        // three paths side by side: the site (a CPE in parallel with its leak), the crack (in series), the insulation
        const sc = 58, cc = Math.max(0.6 * E, 140), ic = E - 32, xm = (sc + cc) / 2;
        out.push(<L key="split" plain c={ink.line} p={[[sc, 136], [ic, 136]]} />);
        // site: two boxes side by side between two short bars
        out.push(<L key="s1" plain c={ink.line} p={[[sc, 136], [sc, 146]]} />);
        out.push(<L key="s2" plain c={ink.line} p={[[sc - 25, 146], [sc + 25, 146]]} />);
        [sc - 25, sc + 25].forEach((x, i) => { out.push(<L key={`s3${i}`} plain c={ink.line} p={[[x, 146], [x, 156]]} />); out.push(<L key={`s4${i}`} plain c={ink.line} p={[[x, 176], [x, 186]]} />); });
        box('cpe', sc - 25, 156, <>CPE·{sub('r', 'g')}</>, ink.probe, 44);
        box('rct', sc + 25, 156, <>{sub('R', 'ct', '/')}{sub('r', 'g')}</>, ink.probe, 44);
        out.push(<L key="s5" plain c={ink.line} p={[[sc - 25, 186], [sc + 25, 186]]} />);
        out.push(<L key="s6" plain c={ink.line} p={[[sc, 186], [sc, 202]]} />);
        out.push(<T key="sitel" x={sc} y={216} c={ink.probe}>site</T>);
        // crack: a spreading resistance in series with the exposed metal
        out.push(<L key="c1" plain c={ink.line} p={[[cc, 136], [cc, 146]]} />);
        box('rsp', cc, 146, sub('R', 'sp'), ink.fail, 52);
        out.push(<L key="c2" plain c={ink.line} p={[[cc, 166], [cc, 176]]} />);
        box('cpe2', cc, 176, <>CPE·{sub('S', 'cr')}</>, ink.fail, 52);
        out.push(<L key="c3" plain c={ink.line} p={[[cc, 196], [cc, 202]]} />);
        out.push(<T key="crl" x={cc} y={216} c={ink.fail}>crack</T>);
        // insulation
        out.push(<L key="i1" plain c={ink.line} p={[[ic, 136], [ic, 160]]} />);
        box('cins', ic, 160, sub('C', 'ins'), ink.neutral, 52);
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
