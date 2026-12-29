import { Canvas, Figure, ink, L, T, Units } from './StrShared.jsx';
import { line } from '../anatomy/palette.js';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { ProbeShank, probePoint } from '../anatomy/Probes.jsx';
import { Pyramidal } from '../anatomy/NeuronTypes.jsx';
import { results } from '../../../data/spike-trains-results.js';

/* Where the rows of a population table come from, for the lesson Spike Trains, Local Field
 * Potentials & Neural Population Activity: a silicon probe down through cortex, cells at several
 * depths beside its sites, and each cell's spikes as one row of a raster.  The rows are six cells of
 * the simulated population of section 8 (spike-trains-results.js), two of each group. */

const POP = results.population;

export function ProbeRowsFigure() {
  const rest = POP.spikes_ms.map((_, c) => c).filter(c => !POP.volley_cells.includes(c) && !POP.slow_cells.includes(c));
  const cells = [POP.volley_cells[0], POP.slow_cells[0], rest[0], POP.volley_cells[1], POP.slow_cells[1], rest[1]];
  return <Figure id="probe-rows">
    <Canvas max={320} height={262} label="Schematic: a silicon probe pushed down through the cortex, a flat shank with a checkerboard of recording sites along it. Six cells lie beside it at different depths, each closest to one site; a dotted line joins each cell to its site. On the right, each cell's spikes over 1.2 seconds are one row of ticks, in the same order from top to bottom: the stacked rows are the raster from which the table of counts is cut.">
      {E => {
        const out = [], pia = 26, px = 40, tip = 232, len = tip - 10, rasterX = 104, rasterW = E - rasterX - 6;
        const sites = [10, 34, 58, 82, 106, 130];   // site indices from the tip upwards, one per cell, upper cells first after reversal
        const rows = sites.map((si, r) => {
          const s = probePoint('site', { x: px, y: tip }, { layout: 'np1', sites: 140, index: si, length: len });
          return { s, cell: [px + (r % 2 ? 20 : 40), s[1] + 6], c: cells[cells.length - 1 - r] };
        }).reverse();
        out.push(<Units key="tissue">
          <CortexSlab at={{ x: 2, y: pia }} width={rasterX - 10} depth={228} white={0} boundaries={false} texture={0.5} vessels={false} seed={3} />
          {rows.map((r, i) => <Pyramidal key={i} at={{ x: r.cell[0], y: r.cell[1], scale: 0.2 }} apical={44} length={12} collaterals={false} stroke={ink.shared} somaFill={ink.fill} />)}
          <ProbeShank at={{ x: px, y: tip }} length={len} layout="np1" sites={140} base={false} stroke={ink.adapted} active={sites} activeColour={ink.shared} />
          {rows.map((r, i) => <path key={`d${i}`} d={`M${r.s[0] + 3} ${r.s[1]}L${r.cell[0] - 4} ${r.cell[1] - 1}`} fill="none" stroke={ink.shared} strokeDasharray="1.5 2" {...line(0.9)} />)}
        </Units>);
        const x = t => rasterX + rasterW * t / 1200;
        rows.forEach((r, i) => {
          const y = r.cell[1];
          out.push(<L key={`b${i}`} plain c={ink.axis} sw={0.6} p={[[rasterX, y + 5], [rasterX + rasterW, y + 5]]} />);
          POP.spikes_ms[r.c].forEach((s, k) => out.push(<L key={`t${i}-${k}`} plain c={ink.shared} sw={1.1} p={[[x(s), y - 4], [x(s), y + 4]]} />));
          out.push(<L key={`g${i}`} plain c={ink.axis} sw={0.6} dash="1.5 3" p={[[r.cell[0] + 8, y], [rasterX - 2, y]]} />);
        });
        out.push(<T key="pr" x={px + 6} y={14} a="start" c={ink.adapted}>probe: sites along the shank</T>);
        out.push(<T key="rw" x={rasterX} y={pia + 2} a="start" c={ink.text}>one row per cell</T>);
        out.push(<T key="ax0" x={rasterX} y={252} a="start" c={ink.axis}>0</T>);
        out.push(<T key="ax1" x={rasterX + rasterW} y={252} a="end" c={ink.axis}>1.2 s</T>);
        return out;
      }}
    </Canvas>
    <p className="str-caption-note">Schematic, not to scale: a real shank carries hundreds of sites 20 µm apart and passes many more cells, and a cell is usually seen on several neighbouring sites, which is what spike sorting untangles. The rows are six of the simulated cells drawn in the table below, two of each group [ours].</p>
  </Figure>;
}
