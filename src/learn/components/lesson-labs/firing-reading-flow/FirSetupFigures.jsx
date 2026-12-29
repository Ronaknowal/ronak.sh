import { Canvas, Figure, ink, L, T, Units } from './FirShared.jsx';
import { tone } from '../anatomy/palette.js';
import { Squid, squidPoint } from '../anatomy/Squid.jsx';
import { Hippocampus, hippocampusPoint } from '../anatomy/Hippocampus.jsx';
import { Basket, Pyramidal } from '../anatomy/NeuronTypes.jsx';

/* The two animals and cells behind the two membrane models of the lesson Hodgkin-Huxley & Leaky
 * Integrate-and-Fire Models, drawn with the anatomy kit: the squid with its giant axon (the squid
 * set), and a fast-spiking basket cell in the CA1 field of the hippocampus (the interneuron model). */

/** The squid seen from above, its giant axon running back from the stellate ganglion. */
export function SquidFigure() {
  return <Figure id="squid">
    <Canvas max={300} height={150} label="A squid seen from above, schematic and not to scale: the arms and the two longer tentacles in front, the head with an eye bulging on each side, and the mantle running back to a pointed tip, with the two fins forming an arrowhead over its last third. Seen through the mantle wall: on each side a stellate ganglion, fed by a nerve from the brain between the eyes, sends nerves fanning back along the mantle; the hindmost and longest holds the largest axon, the giant axon, drawn thickest. The squid set of this page is a model of that axon's membrane.">
      {E => {
        const k = Math.min((E - 16) / 112, 2.4), at = { x: 8 + 10 * k, y: 70, scale: k };
        const ax = squidPoint('giantAxon', at, { t: 0.75 }), gang = squidPoint('ganglion', at), eye = squidPoint('eye', at, { side: -1 }), fin = squidPoint('fin', at);
        const out = [<Units key="sq"><Squid at={at} axonColour={ink.Na} axonSide={1} /></Units>];
        const lb = 70 + 21 * k + 12, gx = Math.min(ax[0] + 8, E - 66);
        out.push(<T key="ga" x={gx} y={lb} a="start" c={ink.Na}>giant axon</T>);
        out.push(<L key="gal" c={ink.Na} sw={1} p={[[gx + 4, lb - 13], [ax[0], ax[1] + 2]]} />);
        out.push(<T key="gg" x={gang[0] - 8} y={lb} a="end" c={ink.neutral}>stellate ganglion</T>);
        out.push(<L key="ggl" c={ink.neutral} sw={1} p={[[gang[0] - 10, lb - 13], [gang[0] - 1, gang[1] + 3]]} />);
        out.push(<T key="ey" x={eye[0]} y={eye[1] - 12} c={ink.neutral}>eye</T>);
        out.push(<T key="fn" x={fin[0]} y={12} c={ink.muted}>fins</T>);
        out.push(<T key="mt" x={(squidPoint('collar', at)[0] + squidPoint('mantle', at)[0]) / 2} y={12} c={ink.muted}>mantle</T>);
        return out;
      }}
    </Canvas>
    <p className="fir-caption-note">Schematic, not to scale; the nerves are drawn far thicker than they are, and the giant axon is marked on one side only. The squid set is a model of a patch of this axon’s membrane, in one compartment: the whole patch at one voltage.</p>
  </Figure>;
}

/** A fast-spiking basket cell in CA1 of the hippocampus, its axon wrapping the pyramidal cells' bodies. */
export function InterneuronFigure() {
  return <Figure id="interneuron">
    <Canvas max={300} height={232} label="Left: the hippocampus cut across, schematic, with the CA1 field marked. Right: an enlargement of CA1's cell layer: a row of pyramidal cells, their apical dendrites rising, and among them a basket cell, an inhibitory interneuron, whose axon ends in baskets around the bodies of the pyramidal cells. The interneuron model of this page is a model of such a fast-spiking basket cell's membrane.">
      {E => {
        const out = [], hk = Math.min(0.95, (E * 0.42) / 136), hip = { x: 6 + 47 * hk, y: 52 + 30 * hk, scale: hk }, ca1 = hippocampusPoint('ca1', hip);
        const zx = E * 0.46, zw = E - zx - 4, zy = 30, zh = 170, row = zy + 118;
        out.push(<Units key="hip"><Hippocampus at={hip} highlight={{ ca1: ink.Na }} /></Units>);
        out.push(<T key="h1" x={6} y={14} a="start" c={ink.text} b>hippocampus</T>);
        out.push(<T key="c1" x={ca1[0]} y={ca1[1] - 12} c={ink.Na}>CA1</T>);
        // the zoom box and its two lines back to CA1
        out.push(<L key="zb" plain close c={ink.neutral} sw={1} dash="3 3" p={[[zx, zy], [zx + zw, zy], [zx + zw, zy + zh], [zx, zy + zh]]} />);
        out.push(<L key="z1" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[ca1[0] + 3, ca1[1] - 3], [zx, zy]]} />);
        out.push(<L key="z2" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[ca1[0] + 3, ca1[1] + 3], [zx, zy + zh]]} />);
        const pyrX = [0.14, 0.5, 0.86].map(f => zx + f * zw), bas = { x: zx + 0.5 * zw, y: row + 26, scale: 1.05 };
        out.push(<Units key="cells">
          {pyrX.map((x, i) => <Pyramidal key={i} at={{ x, y: row, scale: 0.55 }} apical={150} length={30} collaterals={false} stroke={tone.outline} />)}
          <Basket at={bas} targets={pyrX.filter((_, i) => i !== 1).map(x => [(x - bas.x) / bas.scale, (row - bas.y) / bas.scale])} targetScale={0.55 / 1.05} drawTargets={false} stroke={ink.K} axonStroke={ink.K} />
        </Units>);
        out.push(<T key="py" x={zx + 4} y={zy + 14} a="start" c={ink.neutral}>pyramidal cells</T>);
        out.push(<T key="bk" x={zx + zw / 2} y={zy + zh + 14} c={ink.K}>basket cell: its axon</T>);
        out.push(<T key="ax" x={zx + zw / 2} y={zy + zh + 27} c={ink.K}>wraps their bodies</T>);
        return out;
      }}
    </Canvas>
    <p className="fir-caption-note">Schematic, not to scale: cells are far larger and fewer than in tissue, and a basket cell’s axon reaches many more cells than the two drawn. The interneuron model is one compartment, a patch of this cell’s membrane.</p>
  </Figure>;
}
