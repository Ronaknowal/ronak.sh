import { Canvas, Figure, ink, L, T } from './MaterialsShared.jsx';
import { tone } from '../anatomy/palette.js';

/* Drawings added in the full drawing pass of the lesson Neural Interface Materials, Mechanics and
 * Foreign-Body Response: the insertion of a soft probe on a stiff shuttle, step by step, with the
 * two cross-sections at one scale; and the stiffness of the tissue against an implant over weeks,
 * as one study measured it.  Amber is the probe, blue the tissue, as on the rest of the page. */

/* Sridharan, Rajan and Muthuswamy 2013, abstract: elastic modulus of the tissue at the interface (kPa),
 * microelectrodes in rodent cortex; day of implantation, 4 weeks, 6 to 8 weeks (6 of 7 animals). */
export const INTERFACE = [{ day: [0, 1], kpa: [4.1, 7.8], n: 4, name: 'day 1' }, { day: [28, 28], kpa: [24, 44.9], n: 4, name: '4 weeks' }, { day: [42, 56], kpa: [6.8, 33.3], n: 6, name: '6–8 weeks' }];
/* Budday and colleagues 2015, abstract: flat-punch indentation of brain slices (kPa). */
export const SLICE = { grey: 1.389, white: 1.895 };

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

export function ShuttleFigure() {
  return <Figure id="shuttle">
    <Canvas label="Inserting a soft probe on a stiff shuttle, in three steps. One: a thin flexible polymer probe is bonded along a stiff needle, the shuttle, above the cortex. Two: shuttle and probe are pushed in together; the shuttle carries the load the soft probe could not. Three: the bond is released and the shuttle is pulled back out, leaving the probe in the tissue, in the track the shuttle made. Below, the two cross-sections drawn at one scale: the probe alone, and the probe on its shuttle, seventy times the area in the review's example." max={300} height={196}>
      {E => {
        const out = [], surf = 40, depth = 112, col = (E - 8) / 3, tissue = [[4, surf], [E - 4, surf], [E - 4, depth], [4, depth]];
        out.push(<L key="tis" plain close c={ink.tissue} fill={tone.grey} o={1} sw={0.8} p={tissue} />);
        out.push(<T key="lt" x={E - 6} y={depth - 6} a="end" c={ink.tissue}>cortex</T>);
        [0, 1, 2].forEach(i => {
          const x = 4 + col * (i + 0.5), top = i === 0 ? 4 : i === 1 ? 18 : 8, tip = i === 0 ? surf - 6 : surf + 50;
          {
            // the shuttle: a stiff needle (step 3: withdrawn, above the surface)
            const sTop = i === 2 ? 1 : top, sTip = i === 2 ? surf - 10 : tip;
            out.push(<L key={`sh${i}`} plain close c={tone.outline} fill={tone.pale} o={0.85} sw={0.8} p={[[x - 3.4, sTop], [x - 0.4, sTop], [x - 0.4, sTip - 4], [x - 1.9, sTip], [x - 3.4, sTip - 4]]} />);
          }
          // the probe: a thin polymer ribbon on the shuttle's right side; in step 3 it stays and relaxes
          const pTop = i === 0 ? top + 2 : i === 1 ? top + 2 : surf - 16, pTip = i === 0 ? surf - 8 : surf + 48;
          if (i < 2) out.push(<L key={`pr${i}`} plain c={ink.probe} sw={2} p={[[x + 0.8, pTop], [x + 0.8, pTip]]} />);
          else out.push(<L key="pr2" plain c={ink.probe} sw={2} p={[[x + 3, pTop], [x + 1.6, surf], [x + 0.2, surf + 18], [x + 1.6, surf + 34], [x + 0.6, pTip]]} />);
          if (i === 2) {
            out.push(<L key="track" plain c={ink.tissue} sw={0.8} dash="2 2" p={[[x - 3.6, surf], [x - 3.6, pTip + 2]]} />);
            out.push(<L key="up" c={ink.text} sw={1.1} head={3.4} p={[[x - 9, surf - 6], [x - 9, surf - 24]]} />);
          }
          if (i === 1) out.push(<L key="down" c={ink.text} sw={1.1} head={3.4} p={[[x - 9, 10], [x - 9, 28]]} />);
          out.push(<T key={`n${i}`} x={x} y={depth + 13} c={ink.text} b>{['1. bond', '2. push in', '3. pull out'][i]}</T>);
        });
        out.push(<T key="ls" x={4 + col * 0.5 + 7} y={14} a="start" c={ink.neutral}>shuttle</T>);
        out.push(<T key="lp" x={4 + col * 0.5 + 7} y={27} a="start" c={ink.probe}>probe</T>);
        // the cross-sections at one scale: probe 6 × 1.2 units; probe on shuttle 70 times the area
        const cy = depth + 30, ax = 8, pw = 6, ph = 1.2, bw = 20.5, bh = 70 * pw * ph / 20.5;
        out.push(<L key="xp" plain close c={ink.probe} fill={ink.probe} o={1} sw={0.6} p={rect(ax, cy + bh / 2 - ph / 2, pw, ph)} />);
        out.push(<T key="lxp" x={ax + pw + 6} y={cy + bh / 2 + 3.5} a="start" c={ink.probe}>probe</T>);
        const bx = ax + 64;
        out.push(<L key="xs" plain close c={tone.outline} fill={tone.pale} o={0.85} sw={0.6} p={rect(bx, cy, bw, bh)} />);
        out.push(<L key="xsp" plain close c={ink.probe} fill={ink.probe} o={1} sw={0.6} p={rect(bx + bw, cy + bh / 2 - pw / 2, ph, pw)} />);
        out.push(<T key="lxs" x={bx + bw + 6} y={cy + bh / 2 - 2} a="start" c={ink.neutral}>on its shuttle:</T>);
        out.push(<T key="lxs2" x={bx + bw + 6} y={cy + bh / 2 + 10} a="start" c={ink.neutral}>70 × the area</T>);
        return out;
      }}
    </Canvas>
    <p className="mat-caption-note">Notice the track in step 3: the soft probe ends up in a hole made by the stiff shuttle. The steps are schematic; the two cross-sections below are drawn at one scale with the 70-fold area of the review’s example [source: <a href="#ref-weltman">Weltman et al. 2016</a>], their shapes chosen by us.</p>
  </Figure>;
}

export function InterfaceTimeFigure() {
  return <Figure id="interface-time">
    <Canvas label={`The stiffness of the tissue against an implanted microelectrode over eight weeks, as one study in rodent cortex estimated it: elastic modulus ${INTERFACE.map(r => `${r.kpa[0]} to ${r.kpa[1]} kilopascals at ${r.name}`).join(', ')}. For comparison, slices of brain tissue measured by indentation: about ${SLICE.grey} kilopascals in grey matter and ${SLICE.white} in white matter.`} max={300} height={170}>
      {E => {
        const out = [], x0 = 34, x1 = E - 8, y0 = 128, y1 = 10, lo = Math.log10(1), hi = Math.log10(100);
        const X = d => x0 + (x1 - x0) * d / 60, Y = k => y0 - (y0 - y1) * (Math.log10(k) - lo) / (hi - lo);
        out.push(<L key="ax" plain c={ink.axis} sw={1.1} p={[[x0, y1], [x0, y0], [x1, y0]]} />);
        [1, 10, 100].forEach(k => { out.push(<L key={`ty${k}`} plain c={ink.axis} sw={0.9} p={[[x0 - 3, Y(k)], [x0, Y(k)]]} />); out.push(<T key={`yl${k}`} x={x0 - 5} y={Y(k) + 3.5} a="end" c={ink.muted}>{String(k)}</T>); });
        [0, 14, 28, 42, 56].forEach(d => { out.push(<L key={`tx${d}`} plain c={ink.axis} sw={0.9} p={[[X(d), y0], [X(d), y0 + 3]]} />); out.push(<T key={`xl${d}`} x={X(d)} y={y0 + 14} c={ink.muted}>{String(d)}</T>); });
        out.push(<T key="xa" x={x1} y={y0 + 28} a="end" c={ink.muted}>days after implanting</T>);
        out.push(<T key="ya" x={2} y={y0 + 40} a="start" c={ink.muted}>up: elastic modulus, kPa (log scale)</T>);
        // brain slices, for comparison
        out.push(<L key="slice" plain c={ink.tissue} sw={1} dash="4 3" p={[[x0, Y(SLICE.grey)], [x1, Y(SLICE.grey)]]} />);
        out.push(<T key="sl" x={x1} y={Y(SLICE.grey) - 4} a="end" c={ink.tissue}>brain slices, grey matter</T>);
        // the interface, as ranges
        INTERFACE.forEach((r, i) => {
          const xa = X(r.day[0]), xb = Math.max(X(r.day[1]), xa + 3);
          out.push(<L key={`b${i}`} plain close c={ink.probe} fill={ink.probe} o={0.35} sw={1.1} p={[[xa - 1.5, Y(r.kpa[1])], [xb + 1.5, Y(r.kpa[1])], [xb + 1.5, Y(r.kpa[0])], [xa - 1.5, Y(r.kpa[0])]]} />);
          out.push(<T key={`r${i}`} x={(xa + xb) / 2} y={Y(r.kpa[1]) - 5} a={i === 0 ? 'start' : 'middle'} c={ink.probe}>{`${r.kpa[0]}–${r.kpa[1]}`}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="mat-caption-note">Notice the rise to four weeks and the fall after it: the tissue against the shank stiffens as the scar forms, then falls, which the authors read as a stiff compact layer inside softer tissue. Amber boxes: the range over animals at each time, from force on the electrode when it was moved 1 mm further in [source: <a href="#ref-sridharan">Sridharan et al. 2013</a>, abstract; rodent cortex, 4, 4 and 6 animals]; dashed: slices measured by indentation [source: <a href="#ref-budday">Budday et al. 2015</a>, abstract]. Two methods, two preparations: compare orders of magnitude, not decimals.</p>
  </Figure>;
}
