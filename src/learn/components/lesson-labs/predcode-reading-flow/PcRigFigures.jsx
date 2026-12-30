import { Canvas, Figure, ink, L, T } from './PcShared.jsx';
import { tone } from '../anatomy/palette.js';

/* The ferry crossing of the lesson Predictive Coding & Free Energy Principle, redrawn in the full
 * drawing pass as the real things: a pier on piles with its foghorn, a breakwater with a second
 * horn, and a small ferry with its hull, wheelhouse and funnel, the lookout at the bow, the mate
 * and the skipper in the wheelhouse, the helmsman at the wheel and the voice pipe between them.
 * Colours as on the rest of the page: amber = prediction (the plan, the horn), white = what
 * arrived (the reading), blue = error (the voice pipe carries it), lavender = the cross-current. */

const circle = (x, y, r, n = 16) => Array.from({ length: n + 1 }, (_, k) => [x + r * Math.cos(2 * Math.PI * k / n), y + r * Math.sin(2 * Math.PI * k / n)]);
/** A person seen from the side, standing, feet at (x, y), about 11 units tall. */
const person = (key, x, y, c) => [
  <L key={`${key}h`} plain close c={c} fill={c} o={1} sw={0.8} p={circle(x, y - 9.6, 1.7)} />,
  <L key={`${key}b`} plain c={c} sw={1.4} p={[[x, y - 7.6], [x, y - 3.2]]} />,
  <L key={`${key}l`} plain c={c} sw={1.2} p={[[x - 1.4, y], [x, y - 3.2], [x + 1.4, y]]} />,
  <L key={`${key}a`} plain c={c} sw={1.1} p={[[x - 2, y - 4.6], [x, y - 6.6], [x + 2, y - 4.6]]} />,
];
/** A foghorn: a flared trumpet on a post, its mouth at (x, y) facing right. */
const horn = (key, x, y, c, post) => [
  <L key={`${key}p`} plain c={tone.outline} sw={1.2} p={[[x - 6, y + 1], [x - 6, y + post]]} />,
  <L key={`${key}t`} plain close c={c} fill={c} o={0.85} sw={1} p={[[x - 9, y - 1], [x - 2, y - 1.6], [x, y - 4.4], [x, y + 4.4], [x - 2, y + 1.6], [x - 9, y + 1]]} />,
];

export function FerryFigure() {
  return <Figure id="ferry">
    <Canvas label="The ferry crossing in fog, schematic. On the left a pier standing on piles in the water, with a foghorn on a post whose sound spreads to the right through bands of fog; above it, a breakwater of rocks with a second horn. On the right a small ferry, its bow towards the pier: a hull, a wheelhouse with windows and a funnel. At the bow stands the lookout, who hears the horn's loudness y. In the wheelhouse the mate keeps the belief chi hat and the skipper holds the plan chi p with its spread; at the wheel behind them the helmsman steers with a helm action against a cross-current. A dashed voice pipe runs from the lookout to the wheelhouse. An arrow from the pier to the bow is the distance chi, 400 metres in this picture." height={270} max={300}>
      {E => {
        const out = [], water = 136, fx = Math.max(70, E - 170), deck = water - 6;
        // the breakwater with its horn
        out.push(<L key="bw" plain close c={tone.outline} fill={tone.bone} o={1} sw={1} p={[[4, 34], [10, 24], [18, 22], [28, 25], [38, 22], [46, 27], [52, 34]]} />);
        out.push(...horn('bh', 34, 14, ink.alt, 9));
        out.push(<T key="bwl" x={46} y={18} a="start" c={ink.alt}>breakwater horn</T>);
        // the pier: a deck on piles standing in the water, the horn on a post
        out.push(<L key="pdeck" plain close c={tone.outline} fill={tone.bone} o={1} sw={1.1} p={[[4, 76], [34, 76], [34, 81], [4, 81]]} />);
        [8, 18, 28].forEach((x, i) => out.push(<L key={`pile${i}`} plain c={tone.outline} sw={1.6} p={[[x, 81], [x, 158]]} />));
        out.push(<T key="pl" x={4} y={190} a="start" c={ink.neutral}>pier</T>);
        out.push(...horn('ph', 34, 66, ink.pred, 10));
        out.push(<T key="hl" x={4} y={52} a="start" c={ink.pred}>pier horn</T>);
        for (let i = 0; i < 3; i += 1) {
          const r = 10 + 12 * i;
          out.push(<L key={`a${i}`} plain c={ink.pred} sw={1.2} p={Array.from({ length: 9 }, (_, k) => { const t = -0.55 + 1.1 * k / 8; return [36 + r * Math.cos(t), 66 + r * Math.sin(t)]; })} />);
        }
        // fog and water
        [[44, 96], [76, 84]].forEach(([y, x0], i) => out.push(<L key={`f${i}`} plain c={ink.axis} sw={1} dash="6 5" p={[[x0, y], [E - 4, y]]} />));
        out.push(<T key="fog" x={E - 4} y={38} a="end" c={ink.muted}>fog</T>);
        out.push(<L key="water" plain c={ink.axis} sw={1.2} p={[[4, water], [E - 4, water]]} />);
        // the ferry: hull, wheelhouse, funnel; the bow on the left, towards the pier
        const bow = fx, stern = E - 6, k = (stern - bow) / 160;
        out.push(<L key="hull" plain close c={ink.neutral} fill={tone.grey} o={1} sw={1.6} p={[[bow, deck - 7], [bow + 10 * k, deck], [stern - 5, deck], [stern, deck - 5], [stern - 3, water + 7], [bow + 18 * k, water + 7], [bow + 8 * k, water]]} />);
        out.push(<L key="rail" plain c={tone.outline} sw={0.8} p={[[bow + 10 * k, deck - 5], [stern - 5, deck - 5]]} />);
        const wh0 = bow + 60 * k, wh1 = bow + 112 * k, whTop = deck - 26;
        out.push(<L key="wh" plain close c={ink.neutral} fill={tone.tissue} o={1} sw={1.3} p={[[wh0, deck], [wh0 + 3, whTop], [wh1, whTop], [wh1, deck]]} />);
        [[wh0 + 6, wh0 + 20 * k], [wh0 + 26 * k, wh0 + 40 * k]].forEach(([a, b2], i) => out.push(<L key={`win${i}`} plain close c={tone.outline} fill={tone.fluid} o={1} sw={0.8} p={[[a, whTop + 4], [b2, whTop + 4], [b2, whTop + 15], [a, whTop + 15]]} />));
        out.push(<L key="fun" plain close c={ink.neutral} fill={tone.bone} o={1} sw={1} p={[[wh1 + 8 * k, deck], [wh1 + 10 * k, deck - 18], [wh1 + 20 * k, deck - 18], [wh1 + 20 * k, deck]]} />);
        // the crew
        const look = bow + 16 * k, mate = wh0 + 13 * k, skip = wh0 + 33 * k, helm = wh1 - 5;
        out.push(...person('lk', look, deck - 0.5, ink.read));
        out.push(<L key="mh" plain close c={ink.neutral} fill={ink.neutral} o={1} sw={0.8} p={circle(mate, whTop + 10, 2)} />);
        out.push(<L key="sh" plain close c={ink.pred} fill={ink.pred} o={1} sw={0.8} p={circle(skip, whTop + 10, 2)} />);
        out.push(...person('hm', helm, deck - 0.5, ink.neutral));
        out.push(<L key="wheel" plain close c={ink.neutral} sw={1} p={circle(helm - 4, deck - 7, 2.6, 12)} />);
        // the voice pipe from the bow to the wheelhouse
        out.push(<L key="pipe" plain c={ink.err} sw={1.6} dash="3 2" p={[[look + 2.5, deck - 6], [look + 2.5, deck + 3], [mate - 2.5, deck + 3], [mate - 2.5, whTop + 15]]} />);
        // short labels on the drawing
        out.push(<T key="nl" x={look} y={deck - 20} c={ink.read}>lookout</T>);
        out.push(<T key="nm" x={mate} y={whTop - 4} c={ink.neutral}>mate</T>);
        out.push(<L key="km" plain c={ink.axis} sw={0.7} p={[[mate, whTop - 2], [mate, whTop + 7.5]]} />);
        out.push(<T key="ns" x={skip + 4} y={whTop - 16} a="start" c={ink.pred}>skipper</T>);
        out.push(<L key="ks" plain c={ink.axis} sw={0.7} p={[[skip + 3, whTop - 20], [skip, whTop - 18], [skip, whTop + 7.5]]} />);
        out.push(<T key="nh" x={E - 2} y={whTop - 4} a="end" c={ink.neutral}>helmsman</T>);
        out.push(<L key="kh" plain c={ink.axis} sw={0.7} p={[[E - 22, whTop - 2], [helm + 1, deck - 12]]} />);
        out.push(<T key="np" x={(look + mate) / 2} y={water + 20} c={ink.err}>voice pipe</T>);
        out.push(<L key="kp" plain c={ink.axis} sw={0.7} p={[[(look + mate) / 2, water + 10], [(look + mate) / 2, deck + 4.5]]} />);
        // the distance, pier to bow
        out.push(<L key="d1" c={ink.text} sw={1.3} head={4} p={[[38, 150], [bow + 4, 150]]} />);
        out.push(<L key="d0" c={ink.text} sw={1.3} head={4} p={[[bow + 4, 150], [38, 150]]} />);
        out.push(<T key="dl" x={4} y={204} a="start" c={ink.text}>χ = distance, pier to bow (here 400 m)</T>);
        out.push(<L key="kd" plain c={ink.axis} sw={0.7} p={[[(38 + bow) / 2, 152], [(38 + bow) / 2, 194]]} />);
        // the cross-current, under the ferry (it flows across the course)
        [0.55, 0.75, 0.95].forEach((t, i) => { const x = bow + (stern - bow) * t; out.push(<L key={`c${i}`} c={ink.rival} sw={1.3} head={3.5} p={[[x - 8, 180], [x + 4, 173]]} />); });
        out.push(<T key="cl" x={E - 4} y={192} a="end" c={ink.rival}>cross-current</T>);
        // what each one holds
        [['lookout: hears the reading y', ink.read], ['mate: the belief χ̂', ink.neutral], ['skipper: the plan χ_p ± σ_χ', ink.pred], ['helmsman: the helm action a_helm', ink.neutral]].forEach(([t, c], i) => out.push(<T key={`r${i}`} x={4} y={222 + 14 * i} a="start" c={c}>{t}</T>));
        return out;
      }}
    </Canvas>
  </Figure>;
}
