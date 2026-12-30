import { Canvas, C, Figure, ink, Key, L, R, T, Units } from './PcShared.jsx';
import { Retina, retinaPoint } from '../anatomy/Retina.jsx';

/* Drawings of the lesson Predictive Coding & Free Energy Principle: the things themselves (the ferry crossing,
 * a retina's centre and surround, the coding chain, the model that makes a reading, the circuit of value and error
 * nodes, the stacked levels, the Kalman step, the learning synapses, a small network, the action loop, the sequence
 * designs and the three response mechanisms, the claim ladder).  Each is labelled; numbers printed here are
 * geometry or are stated in the text beside the drawing.  Colours: amber = prediction, white = what arrived,
 * blue = error or residual, lavender = a rival or a second model, neutral = nodes and the ferry. */

/* ---------------------------------------------------------------- F1: the ferry crossing */

export function FerryFigure() {
  return <Figure id="ferry">
    <Canvas label="The ferry crossing in fog, schematic. On the left the pier with its foghorn; sound arcs spread to the right through bands of fog. A second horn stands on the breakwater above it. The ferry is on the right; an arrow from the pier to the ferry's bow is the distance chi, 400 metres in this picture. At the bow the lookout hears the horn's loudness y. On board, the mate keeps the belief chi hat, the skipper holds the plan chi p with its spread, and the helmsman steers with a helm action against a cross-current drawn as arrows under the ferry. A dashed voice pipe runs from the lookout to the mate." height={270} max={300}>
      {E => {
        const out = [], fx = E - 112, hull = 118;
        // breakwater horn and pier
        out.push(<R key="bw" x={6} y={14} w={34} h={10} c={ink.neutral} r={1} />);
        out.push(<R key="bwh" x={30} y={12} w={8} h={8} c={ink.alt} fill={ink.alt} r={1} />);
        out.push(<T key="bwl" x={46} y={23} a="start" c={ink.alt}>breakwater horn</T>);
        out.push(<R key="pier" x={6} y={52} w={20} h={150} c={ink.neutral} r={1} />);
        out.push(<T key="pl" x={16} y={218} c={ink.neutral}>pier</T>);
        out.push(<R key="horn" x={26} y={78} w={10} h={14} c={ink.pred} fill={ink.pred} r={2} />);
        out.push(<T key="hl" x={8} y={46} a="start" c={ink.pred}>pier horn</T>);
        for (let i = 0; i < 3; i++) {
          const r = 16 + 14 * i;
          out.push(<L key={`a${i}`} plain c={ink.pred} sw={1.2} p={Array.from({ length: 9 }, (_, k) => { const t = -0.6 + 1.2 * k / 8; return [36 + r * Math.cos(t), 85 + r * Math.sin(t)]; })} />);
        }
        // fog bands
        [[62, 96], [108, 96], [172, fx - 4]].forEach(([y, x0], i) => out.push(<L key={`f${i}`} plain c={ink.axis} sw={1} dash="6 5" p={[[x0, y], [E - 4, y]]} />));
        out.push(<T key="fog" x={E - 4} y={56} a="end" c={ink.muted}>fog</T>);
        // ferry hull and cabin
        out.push(<L key="hull" plain close c={ink.neutral} sw={1.8} p={[[fx, hull], [E - 8, hull], [E - 18, hull + 20], [fx + 10, hull + 20]]} />);
        out.push(<R key="cab" x={fx + 30} y={hull - 18} w={40} h={18} c={ink.neutral} r={2} />);
        out.push(<C key="look" x={fx + 6} y={hull - 6} r={4} c={ink.read} fill={ink.read} />);
        out.push(<T key="ll" x={fx - 4} y={hull - 26} a="start" c={ink.read}>lookout hears y</T>);
        out.push(<L key="pipe" plain c={ink.err} sw={1.8} dash="4 3" p={[[fx + 6, hull - 2], [fx + 6, hull + 9], [fx + 50, hull + 9], [fx + 50, hull]]} />);
        out.push(<T key="pipel" x={fx + 12} y={hull + 34} a="start" c={ink.err}>voice pipe</T>);
        // distance arrow
        out.push(<L key="d1" c={ink.text} sw={1.4} p={[[30, 150], [fx - 2, 150]]} />);
        out.push(<L key="d0" c={ink.text} sw={1.4} p={[[fx - 2, 150], [30, 150]]} />);
        out.push(<T key="dl" x={(30 + fx) / 2} y={166} c={ink.text}>χ = distance</T>);
        out.push(<T key="dl2" x={(30 + fx) / 2} y={180} c={ink.muted}>(here 400 m)</T>);
        // current under the ferry
        [fx + 16, fx + 52, fx + 88].forEach((x, i) => out.push(<L key={`c${i}`} c={ink.rival} sw={1.4} p={[[x, 190], [x, 168]]} />));
        out.push(<T key="cl" x={E - 4} y={204} a="end" c={ink.rival}>cross-current</T>);
        // crew list
        const crew = [['mate: belief χ̂', ink.neutral], ['skipper: plan χₚ ± σ_χ', ink.pred], ['helmsman: a_helm', ink.neutral]];
        crew.forEach(([t, c], i) => out.push(<T key={`cr${i}`} x={E - 4} y={222 + 17 * i} a="end" c={c}>{t}</T>));
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F2: centre and surround as a prediction */

export function RetinaFigure() {
  return <Figure id="retina">
    <Canvas label="Schematic of a retina cut across, with a centre and a surround. Seven cone receptors stand in a row at the top, among rods, under the dark pigment layer; light comes from below, through the other cells, to reach them. The middle cone, in white, is the centre. A horizontal cell, in amber, spreads under all seven cones and touches each one: it takes their weighted mean, the prediction of the centre. A bipolar cell under the centre cone, in blue, carries centre minus prediction to a ganglion cell, also blue, whose axon sends only that difference on. Below, two weight profiles drawn as bars: in bright light the surround is strong and narrow; in dim light it is weak and wide, as Srinivasan, Laughlin and Dubs predicted. Schematic, not to scale." height={350} max={300}>
      {E => {
        const out = [], sc = 1.25, w = (E - 8) / sc, at = { x: 4, y: 20, scale: sc }, opt = { width: w };
        const col = { centreColour: ink.read, horizontalColour: ink.pred, bipolarColour: ink.err, ganglionColour: ink.err };
        out.push(<T key="lt" x={4} y={12} a="start" c={ink.muted}>light on seven receptors</T>);
        out.push(<Units key="ret"><Retina at={at} width={w} {...col} /></Units>);
        const bottom = 20 + 85 * sc;
        // light, entering from the front of the eye, below
        [12, 140, E - 10].forEach((x, i) => out.push(<L key={`li${i}`} c={ink.read} sw={1.3} head={4} p={[[x, bottom + 22], [x, bottom + 4]]} />));
        out.push(<T key="lil" x={19} y={bottom + 17} a="start" c={ink.muted}>light</T>);
        const hp = retinaPoint('horizontal', at, opt), bp = retinaPoint('bipolar', at, opt), ax = retinaPoint('axon', at, opt);
        const ly = bottom + 44;
        out.push(<L key="hl" plain c={ink.pred} sw={1} p={[[34, ly - 11], hp]} />);
        out.push(<T key="ml" x={4} y={ly} a="start" c={ink.pred}>weighted mean</T>);
        out.push(<T key="ml2" x={4} y={ly + 14} a="start" c={ink.pred}>= prediction</T>);
        const rx = Math.min(Math.max(116, E * 0.5), E - 138);
        out.push(<L key="al" plain c={ink.err} sw={1} p={[[rx + 52, ly - 4], [ax[0] - 8, ax[1] + 1]]} />);
        out.push(<T key="ol" x={rx} y={ly} a="start" c={ink.err}>sent on</T>);
        out.push(<L key="bl" plain c={ink.err} sw={1} p={[[rx - 8, ly + 9], [bp[0] - 1, bp[1] + 3]]} />);
        out.push(<T key="sl" x={rx} y={ly + 14} a="start" c={ink.err}>centre − prediction</T>);
        const prof = (label, ws, y0) => {
          out.push(<T key={`pt${label}`} x={4} y={y0} a="start" c={ink.muted}>{label}</T>);
          ws.forEach((v, i) => {
            const x = 12 + 14 * i, base = y0 + 44;
            out.push(<R key={`pb${label}${i}`} x={x} y={v > 0 ? base - 28 * v : base} w={10} h={28 * Math.abs(v)} c={v > 0 ? ink.read : ink.pred} fill={v > 0 ? ink.read : ink.pred} o={0.5} r={0} />);
          });
          out.push(<L key={`pz${label}`} plain c={ink.axis} sw={1} p={[[8, y0 + 44], [12 + 14 * ws.length, y0 + 44]]} />);
        };
        prof('bright: strong, narrow surround', [0, -0.15, -0.35, 1, -0.35, -0.15, 0], 228);
        prof('dim: weak, wide surround', [-0.08, -0.1, -0.12, 1, -0.12, -0.1, -0.08], 292);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'surround weight (subtracted)', c: ink.pred, shape: 'square' }, { name: 'centre weight', c: ink.read, shape: 'square' }]} />
    <p className="pc-caption-note">Drawn as a vertebrate retina, after textbook sections; in the fly’s eye the same subtraction is made by the first-order interneurons behind the receptors. Not to scale: cells are far fewer than in life, and the horizontal cell is drawn reaching all seven cones.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F3: the coding chain */

export function ChainCodeFigure() {
  return <Figure id="coding-chain">
    <Canvas label="The coding chain, top to bottom. The reading y enters. A prediction, made from the last reconstruction, is subtracted. The difference goes through the voice pipe, which carries 2 to the power B levels between minus R and plus R. At the far end the same prediction is added back to give the reconstruction. Both ends keep an identical copy of the predictor, fed by the reconstruction, drawn as loops on the left (sender) and right (receiver)." height={250} max={300}>
      {E => {
        const out = [], cx = E / 2, bw = Math.min(150, E - 120);
        const box = (k, y, text, c, sub) => {
          out.push(<R key={`b${k}`} x={cx - bw / 2} y={y} w={bw} h={sub ? 34 : 22} c={c} />);
          out.push(<T key={`t${k}`} x={cx} y={y + 15} c={c}>{text}</T>);
          if (sub) out.push(<T key={`s${k}`} x={cx} y={y + 29} c={ink.muted}>{sub}</T>);
        };
        out.push(<T key="in" x={cx} y={14} c={ink.read}>reading y</T>);
        out.push(<L key="a0" c={ink.read} p={[[cx, 18], [cx, 34]]} />);
        box(1, 36, '− prediction', ink.pred);
        out.push(<L key="a1" c={ink.err} p={[[cx, 58], [cx, 78]]} />);
        out.push(<T key="res" x={cx + 6} y={72} a="start" c={ink.err}>residual</T>);
        box(2, 80, 'voice pipe', ink.err, `2ᴮ levels, −R…R`);
        out.push(<L key="a2" c={ink.err} p={[[cx, 114], [cx, 134]]} />);
        box(3, 136, '+ prediction', ink.pred);
        out.push(<L key="a3" c={ink.read} p={[[cx, 158], [cx, 178]]} />);
        out.push(<T key="rec" x={cx} y={192} c={ink.read}>reconstruction</T>);
        // predictor copies
        const lx = cx - bw / 2 - 26, rx = cx + bw / 2 + 26;
        out.push(<R key="pl" x={lx - 22} y={36} w={44} h={22} c={ink.pred} />);
        out.push(<T key="plt" x={lx} y={51} c={ink.pred}>copy</T>);
        out.push(<L key="pla" c={ink.pred} p={[[lx + 22, 47], [cx - bw / 2, 47]]} />);
        out.push(<R key="pr" x={rx - 22} y={136} w={44} h={22} c={ink.pred} />);
        out.push(<T key="prt" x={rx} y={151} c={ink.pred}>copy</T>);
        out.push(<L key="pra" c={ink.pred} p={[[rx - 22, 147], [cx + bw / 2, 147]]} />);
        out.push(<L key="fb" c={ink.muted} sw={1.2} dash="3 3" p={[[cx, 200], [cx, 214], [lx, 214], [lx, 60]]} />);
        out.push(<L key="fb2" c={ink.muted} sw={1.2} dash="3 3" p={[[cx, 214], [rx, 214], [rx, 160]]} />);
        out.push(<T key="fbl" x={cx} y={232} c={ink.muted}>both copies see the reconstruction</T>);
        out.push(<T key="snd" x={lx} y={30} c={ink.muted}>sender</T>);
        out.push(<T key="rcv" x={rx} y={130} c={ink.muted}>receiver</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F4: the model that makes a reading */

export function GenerativeFigure() {
  return <Figure id="generative">
    <Canvas label="The model that makes a reading, top to bottom. The plan says the distance chi is drawn from a Normal distribution with mean chi p and variance sigma chi squared. The distance goes through the loudness rule, predicted loudness equals k horn over chi squared. Gusts add noise of variance sigma y squared. Out comes the reading y. Each arrow means generates. Inference runs the other way: from y back to chi." height={250} max={300}>
      {E => {
        const out = [], cx = Math.min(E / 2, 118), bw = 150;
        const box = (k, y, a, b, c) => {
          out.push(<R key={`b${k}`} x={cx - bw / 2} y={y} w={bw} h={36} c={c} />);
          out.push(<T key={`a${k}`} x={cx} y={y + 14} c={c}>{a}</T>);
          out.push(<T key={`c${k}`} x={cx} y={y + 27} c={ink.muted}>{b}</T>);
        };
        box(1, 4, 'plan', 'χ ~ N(χₚ, σ²_χ)', ink.pred);
        out.push(<L key="g1" c={ink.neutral} p={[[cx, 40], [cx, 58]]} />);
        out.push(<C key="chi" x={cx} y={72} r={13} c={ink.neutral} />);
        out.push(<T key="chil" x={cx} y={76} c={ink.text}>χ</T>);
        out.push(<T key="chin" x={cx + 20} y={76} a="start" c={ink.muted}>distance</T>);
        out.push(<L key="g2" c={ink.neutral} p={[[cx, 85], [cx, 104]]} />);
        box(2, 106, 'loudness rule', 'y_pred = k_horn / χ²', ink.pred);
        out.push(<L key="g3" c={ink.neutral} p={[[cx, 142], [cx, 160]]} />);
        box(3, 162, '+ gusts', 'noise variance σ²_y', ink.muted);
        out.push(<L key="g4" c={ink.neutral} p={[[cx, 198], [cx, 216]]} />);
        out.push(<T key="y" x={cx} y={234} c={ink.read}>reading y</T>);
        const gx = cx + bw / 2 + 12;
        if (E - gx > 60) {
          out.push(<T key="gen" x={gx} y={50} a="start" c={ink.muted}>generates ↓</T>);
          out.push(<L key="inf" c={ink.err} sw={1.4} dash="4 3" p={[[gx + 14, 222], [gx + 14, 80]]} />);
          out.push(<T key="infl" x={gx} y={242} a="start" c={ink.err}>inference ↑</T>);
        }
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F5: the circuit */

export function CircuitFigure() {
  return <Figure id="circuit">
    <Canvas label="The circuit of one hidden cause, as Oliviers, Bogacz and Meulemans write it: a value node chi hat in the middle, an error node epsilon chi above it and an error node epsilon y below it. A tonic unit with constant activity 1 feeds epsilon chi through a weight chi p with a minus sign; chi hat feeds epsilon chi with a plus sign. Epsilon chi inhibits itself with strength sigma chi squared, and inhibits chi hat. The reading y excites epsilon y; chi hat sends the prediction y pred of chi hat to epsilon y with a minus sign; epsilon y inhibits itself with strength sigma y squared and excites chi hat through the slope y pred prime of chi hat. Plus and minus signs are printed on every wire. No cell type is implied." height={300} max={300}>
      {E => {
        const out = [], cx = Math.min(E / 2 + 10, 150), sw = 1.6;
        const node = (k, y, label, c) => { out.push(<C key={`n${k}`} x={cx} y={y} r={16} c={c} />); out.push(<T key={`nl${k}`} x={cx} y={y + 4} c={c}>{label}</T>); };
        const sign = (k, x, y, s, c) => out.push(<T key={`sg${k}`} x={x} y={y} c={c} b>{s}</T>);
        // tonic unit
        out.push(<R key="ton" x={cx - 76} y={20} w={30} h={22} c={ink.pred} />);
        out.push(<T key="tl" x={cx - 61} y={35} c={ink.pred}>1</T>);
        out.push(<T key="tn" x={cx - 80} y={14} a="start" c={ink.muted}>tonic unit</T>);
        node('ec', 62, 'ε_χ', ink.err);
        node('v', 150, 'χ̂', ink.neutral);
        node('ey', 238, 'ε_y', ink.err);
        out.push(<C key="y" x={cx + 80} y={282} r={11} c={ink.read} />);
        out.push(<T key="yl" x={cx + 80} y={286} c={ink.read}>y</T>);
        // tonic -> e_chi
        out.push(<L key="w1" c={ink.pred} sw={sw} p={[[cx - 46, 35], [cx - 16, 56]]} />);
        sign('1', cx - 36, 56, '−', ink.pred);
        out.push(<T key="w1l" x={cx - 50} y={70} a="end" c={ink.pred}>χₚ</T>);
        // chi_hat -> e_chi (+), e_chi -> chi_hat (−): two wires side by side
        out.push(<L key="w2" c={ink.neutral} sw={sw} p={[[cx - 7, 134], [cx - 7, 79]]} />);
        sign('2', cx - 18, 110, '+', ink.neutral);
        out.push(<L key="w3" c={ink.err} sw={sw} p={[[cx + 7, 79], [cx + 7, 134]]} />);
        sign('3', cx + 18, 110, '−', ink.err);
        // self loops
        out.push(<L key="s1" c={ink.err} sw={1.3} p={[[cx + 14, 54], [cx + 40, 46], [cx + 40, 76], [cx + 15, 70]]} />);
        sign('4', cx + 50, 66, '−', ink.err);
        out.push(<T key="s1l" x={cx + 58} y={66} a="start" c={ink.err}>σ²_χ</T>);
        out.push(<L key="s2" c={ink.err} sw={1.3} p={[[cx + 14, 230], [cx + 40, 222], [cx + 40, 252], [cx + 15, 246]]} />);
        sign('5', cx + 50, 242, '−', ink.err);
        out.push(<T key="s2l" x={cx + 58} y={242} a="start" c={ink.err}>σ²_y</T>);
        // chi_hat -> e_y (prediction, −), e_y -> chi_hat (+, slope)
        out.push(<L key="w4" c={ink.pred} sw={sw} p={[[cx - 7, 166], [cx - 7, 221]]} />);
        sign('6', cx - 18, 200, '−', ink.pred);
        out.push(<T key="w4l" x={cx - 26} y={186} a="end" c={ink.pred}>y_pred(χ̂)</T>);
        out.push(<L key="w5" c={ink.err} sw={sw} p={[[cx + 7, 221], [cx + 7, 166]]} />);
        sign('7', cx + 18, 200, '+', ink.err);
        out.push(<T key="w5l" x={cx + 26} y={186} a="start" c={ink.err}>× y_pred′(χ̂)</T>);
        // y -> e_y
        out.push(<L key="w6" c={ink.read} sw={sw} p={[[cx + 70, 275], [cx + 15, 246]]} />);
        sign('8', cx + 36, 284, '+', ink.read);
        out.push(<T key="vl" x={cx - 24} y={154} a="end" c={ink.muted}>value node</T>);
        out.push(<T key="el" x={cx - 24} y={242} a="end" c={ink.muted}>error node</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'carries a prediction', c: ink.pred, line: true }, { name: 'carries an error', c: ink.err, line: true }, { name: 'carries the estimate or the reading', c: ink.neutral, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F7: stacked levels */

export function HierarchyFigure() {
  return <Figure id="hierarchy">
    <Canvas label="Stacked levels. At the top the plan node, below it the distance node, at the bottom two lookouts' readings y1 and y2. Amber arrows run down: each level sends a prediction to the level below. Blue arrows run up: each level sends the error between what arrived and what was predicted. To the right, a cortical column drawn as layers: error cells in superficial layers send up, prediction cells in deep layers send down. Marked proposed, not settled (Bastos and colleagues, 2012)." height={256} max={300}>
      {E => {
        const out = [], cx = 70;
        const node = (k, y, label, c) => { out.push(<C key={k} x={cx} y={y} r={15} c={c} />); out.push(<T key={`${k}l`} x={cx} y={y + 4} c={c}>{label}</T>); };
        node('p', 30, 'plan', ink.neutral);
        node('d', 112, 'χ', ink.neutral);
        out.push(<C key="y1" x={cx - 28} y={200} r={13} c={ink.read} />);
        out.push(<T key="y1l" x={cx - 28} y={204} c={ink.read}>y₁</T>);
        out.push(<C key="y2" x={cx + 28} y={200} r={13} c={ink.read} />);
        out.push(<T key="y2l" x={cx + 28} y={204} c={ink.read}>y₂</T>);
        out.push(<L key="pd" c={ink.pred} sw={1.8} p={[[cx - 6, 46], [cx - 6, 96]]} />);
        out.push(<L key="dp" c={ink.err} sw={1.8} p={[[cx + 6, 96], [cx + 6, 46]]} />);
        out.push(<L key="dy1" c={ink.pred} sw={1.8} p={[[cx - 12, 126], [cx - 30, 186]]} />);
        out.push(<L key="y1d" c={ink.err} sw={1.8} p={[[cx - 18, 188], [cx - 2, 128]]} />);
        out.push(<L key="dy2" c={ink.pred} sw={1.8} p={[[cx + 2, 128], [cx + 18, 188]]} />);
        out.push(<L key="y2d" c={ink.err} sw={1.8} p={[[cx + 30, 186], [cx + 12, 126]]} />);
        out.push(<T key="pl" x={8} y={236} a="start" c={ink.pred}>↓ prediction</T>);
        out.push(<T key="el" x={8} y={248} a="start" c={ink.err}>↑ error</T>);
        // column
        const x0 = Math.max(150, E - 130), w = E - x0 - 6;
        if (w > 80) {
          out.push(<T key="ct" x={x0} y={14} a="start" c={ink.muted}>cortex</T>);
          out.push(<R key="sup" x={x0} y={24} w={w} h={60} c={ink.err} />);
          out.push(<T key="supl" x={x0 + 6} y={44} a="start" c={ink.err}>superficial:</T>);
          out.push(<T key="supl2" x={x0 + 6} y={58} a="start" c={ink.err}>error cells ↑</T>);
          out.push(<R key="dep" x={x0} y={92} w={w} h={60} c={ink.pred} />);
          out.push(<T key="depl" x={x0 + 6} y={112} a="start" c={ink.pred}>deep:</T>);
          out.push(<T key="depl2" x={x0 + 6} y={126} a="start" c={ink.pred}>prediction ↓</T>);
          out.push(<T key="prop" x={x0} y={172} a="start" c={ink.warn}>proposed,</T>);
          out.push(<T key="prop2" x={x0} y={186} a="start" c={ink.warn}>not settled</T>);
          out.push(<T key="prop3" x={x0} y={200} a="start" c={ink.muted}>(Bastos et al.</T>);
          out.push(<T key="prop4" x={x0} y={214} a="start" c={ink.muted}>2012)</T>);
        }
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F8: a Kalman step as two settled levels */

export function KalmanFigure() {
  return <Figure id="kalman">
    <Canvas label="One Kalman step drawn as two levels. Left column, the filter's words: predicted state with its variance, the surprise e equal to the reading minus the prediction, the gain equal to the predicted variance over the sum of predicted and reading variances, the corrected state. Right column, the network: prior node with mean equal to the prediction and variance equal to the predicted variance, error node epsilon y, value node chi hat after settling. Lines join each filter quantity to the network part that holds it." height={196} max={300}>
      {E => {
        const out = [], lx = 6, rx = Math.max(E / 2 + 4, 124);
        const rows = [['predicted state', 'prior node', ink.pred], ['surprise e', 'error ε_y', ink.err], ['gain', 'precision share', ink.neutral], ['corrected state', 'settled χ̂', ink.neutral]];
        out.push(<T key="h1" x={lx} y={14} a="start" c={ink.muted}>Kalman filter</T>);
        out.push(<T key="h2" x={rx} y={14} a="start" c={ink.muted}>two-level network</T>);
        rows.forEach(([a, b, c], i) => {
          const y = 40 + 42 * i;
          out.push(<T key={`a${i}`} x={lx} y={y} a="start" c={c}>{a}</T>);
          out.push(<T key={`b${i}`} x={rx} y={y} a="start" c={c}>{b}</T>);
          out.push(<L key={`l${i}`} plain c={ink.axis} sw={1} dash="2 3" p={[[lx, y + 8], [E - 6, y + 8]]} />);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F10: which synapse sees what */

export function SynapseLearnFigure() {
  return <Figure id="learn-synapses">
    <Canvas label="Learning at two synapses. Top: the synapse that carries the loudness weight k horn sits between the value node chi hat and the error node epsilon y; a dashed box around it lists what it can see: the activity at its sending end, the loudness shape of chi hat, and at its receiving end, epsilon y. Its change is eta times epsilon y times that shape. Bottom: the self-connection of epsilon chi, whose strength is sigma chi squared; its box lists epsilon chi and its own strength. Both changes use only the two ends of the synapse and the synapse itself." height={224} max={300}>
      {E => {
        const out = [], x1 = 30, x2 = Math.min(E - 30, 210);
        out.push(<C key="v" x={x1} y={50} r={15} c={ink.neutral} />);
        out.push(<T key="vl" x={x1} y={54} c={ink.neutral}>χ̂</T>);
        out.push(<C key="e" x={x2} y={50} r={15} c={ink.err} />);
        out.push(<T key="el" x={x2} y={54} c={ink.err}>ε_y</T>);
        out.push(<L key="w" plain c={ink.pred} sw={2} p={[[x1 + 15, 50], [x2 - 15, 50]]} />);
        out.push(<C key="syn" x={(x1 + x2) / 2} y={50} r={4} c={ink.pred} fill={ink.pred} />);
        out.push(<R key="box" x={(x1 + x2) / 2 - 50} y={30} w={100} h={40} c={ink.muted} dash="4 3" />);
        out.push(<T key="wl" x={(x1 + x2) / 2} y={24} c={ink.pred}>k_horn</T>);
        out.push(<T key="r1" x={6} y={92} a="start" c={ink.text}>Δk_horn = η_syn · ε_y · (1/χ̂²)</T>);
        out.push(<T key="r1b" x={6} y={110} a="start" c={ink.muted}>receiving end × sending end</T>);
        out.push(<C key="ec" x={x1} y={152} r={15} c={ink.err} />);
        out.push(<T key="ecl" x={x1} y={156} c={ink.err}>ε_χ</T>);
        out.push(<L key="loop" c={ink.err} sw={1.4} p={[[x1 + 14, 145], [x1 + 46, 136], [x1 + 46, 168], [x1 + 15, 159]]} />);
        out.push(<R key="box2" x={x1 + 30} y={128} w={46} h={48} c={ink.muted} dash="4 3" />);
        out.push(<T key="sl" x={x1 + 84} y={150} a="start" c={ink.err}>strength σ²_χ</T>);
        out.push(<T key="r2" x={6} y={196} a="start" c={ink.text}>Δσ²_χ uses ε_χ and σ²_χ</T>);
        out.push(<T key="r2b" x={6} y={214} a="start" c={ink.muted}>dashed box: what the synapse sees</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F12: the small network */

export function NetFigure() {
  return <Figure id="net">
    <Canvas label="A small network: four inputs x at the bottom, eight hidden value nodes h with error nodes e h in the middle, two outputs at the top held at the target, with output errors e out. Forward wires W in and W out run up. The output errors come back down to the hidden value nodes through W out transposed: the same numbers as W out, so the weight-transport problem is still there." height={220} max={300}>
      {E => {
        const out = [], row = (k, y, n, c, fill, label) => {
          const gap = (E - 70) / Math.max(1, n - 1);
          for (let i = 0; i < n; i++) out.push(<C key={`${k}${i}`} x={40 + gap * i} y={y} r={7} c={c} fill={fill ?? ink.fill} />);
          out.push(<T key={`${k}l`} x={6} y={y + 4} a="start" c={c}>{label}</T>);
        };
        row('o', 30, 2, ink.read, ink.read, 'out');
        row('h', 110, 8, ink.neutral, undefined, 'h');
        row('x', 190, 4, ink.read, ink.read, 'x');
        out.push(<L key="win" c={ink.neutral} sw={1.6} p={[[E / 2 - 30, 180], [E / 2 - 30, 122]]} />);
        out.push(<T key="winl" x={E / 2 - 38} y={156} a="end" c={ink.neutral}>W_in</T>);
        out.push(<L key="wout" c={ink.neutral} sw={1.6} p={[[E / 2 - 30, 100], [E / 2 - 30, 42]]} />);
        out.push(<T key="woutl" x={E / 2 - 38} y={76} a="end" c={ink.neutral}>W_out</T>);
        out.push(<L key="back" c={ink.err} sw={1.6} p={[[E / 2 + 20, 42], [E / 2 + 20, 100]]} />);
        out.push(<T key="backl" x={E / 2 + 28} y={70} a="start" c={ink.err}>e_out via W_outᵀ</T>);
        out.push(<T key="tgt" x={E - 6} y={14} a="end" c={ink.read}>held at target</T>);
        out.push(<T key="eh" x={E - 6} y={136} a="end" c={ink.err}>errors e_h</T>);
        out.push(<T key="wt" x={E - 6} y={214} a="end" c={ink.warn}>weight transport: still needed</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F13: the action loop */

export function ActionFigure() {
  return <Figure id="action-loop">
    <Canvas label="The action loop. The helm changes the ferry's offset x from the planned line; the cross-current adds a push. The lookout's reading y follows x. The reading error epsilon y goes two ways: to the belief chi hat, which moves towards the reading, and to the helm, which turns against the error. The prior's precision, one over sigma chi squared, decides how much the belief resists moving. Below, a proportional controller drawn with the same wiring: error times gain K gives the helm, where K equals k helm over the sum of the two variances." height={280} max={300}>
      {E => {
        const out = [], bw = 64;
        const box = (k, x, y, text, c) => { out.push(<R key={k} x={x} y={y} w={bw} h={24} c={c} />); out.push(<T key={`${k}t`} x={x + bw / 2} y={y + 16} c={c}>{text}</T>); };
        const x1 = 4, x3 = E - bw - 4, x2 = (x1 + x3) / 2;
        box('helm', x1, 24, 'helm', ink.neutral);
        box('ferry', x2, 24, 'offset x', ink.neutral);
        box('read', x3, 24, 'reading y', ink.read);
        out.push(<L key="a1" c={ink.neutral} p={[[x1 + bw, 36], [x2, 36]]} />);
        out.push(<L key="a2" c={ink.read} p={[[x2 + bw, 36], [x3, 36]]} />);
        out.push(<L key="cur" c={ink.rival} p={[[x2 + bw / 2, 4], [x2 + bw / 2, 24]]} />);
        out.push(<T key="curl" x={x2 + bw / 2 + 6} y={14} a="start" c={ink.rival}>push</T>);
        box('err', x3, 84, 'error ε_y', ink.err);
        out.push(<L key="a3" c={ink.err} p={[[x3 + bw / 2, 48], [x3 + bw / 2, 84]]} />);
        box('bel', x2, 84, 'belief χ̂', ink.neutral);
        out.push(<L key="a4" c={ink.err} p={[[x3, 96], [x2 + bw, 96]]} />);
        out.push(<L key="a5" c={ink.err} p={[[x3 + bw / 2, 108], [x3 + bw / 2, 128], [x1 + bw / 2, 128], [x1 + bw / 2, 48]]} />);
        out.push(<T key="a5l" x={x1 + bw / 2 + 8} y={146} a="start" c={ink.err}>helm turns by −k_helm · ε_y</T>);
        out.push(<T key="prec" x={4} y={172} a="start" c={ink.pred}>prior precision 1/σ²_χ:</T>);
        out.push(<T key="prec2" x={4} y={190} a="start" c={ink.pred}>how hard the belief resists</T>);
        out.push(<T key="ph" x={4} y={214} a="start" c={ink.muted}>proportional control, same wiring:</T>);
        box('perr', x1, 224, 'error', ink.err);
        box('gain', x2, 224, 'gain K', ink.rival);
        box('helm2', x3, 224, 'helm', ink.neutral);
        out.push(<L key="b1" c={ink.err} p={[[x1 + bw, 236], [x2, 236]]} />);
        out.push(<L key="b2" c={ink.rival} p={[[x2 + bw, 236], [x3, 236]]} />);
        out.push(<T key="kdef" x={4} y={272} a="start" c={ink.rival}>K = k_helm / (σ²_χ + σ²_y)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F14: three sequence designs */

const SEQS = [
  ['oddball', [0, 0, 0, 0, 5, 0, 0, 0, 0, 0], 4, 'deviant'],
  ['many-standards', [3, 7, 1, 9, 5, 2, 8, 0, 6, 4], 4, 'control'],
  ['alternation', [0, 5, 0, 5, 5, 0, 5, 0, 5, 0], 4, 'repetition'],
];

export function DesignsFigure() {
  return <Figure id="designs">
    <Canvas label="Three sequence designs, each a row of ten horn blasts with their pitch numbers. Oddball: pitch 0 again and again, pitch 5 once, ringed as the deviant. Many-standards: ten pitches in random order, pitch 5 ringed as the control; it is as rare as the deviant but breaks no rule. Alternation: 0 and 5 take turns; one 5 follows a 5, ringed as the repetition; a repeat is the surprise here." height={210} max={300}>
      {E => {
        const out = [], gap = (E - 24) / 10;
        SEQS.forEach(([name, s, mark, what], r) => {
          const y = 34 + 64 * r;
          out.push(<T key={`n${r}`} x={6} y={y - 14} a="start" c={ink.muted}>{name}</T>);
          s.forEach((p, i) => {
            const x = 18 + gap * i, hit = i === mark;
            out.push(<C key={`c${r}${i}`} x={x} y={y + 6} r={9} c={hit ? ink.err : ink.neutral} fill="none" sw={hit ? 2.4 : 1.4} />);
            out.push(<T key={`t${r}${i}`} x={x} y={y + 10} c={hit ? ink.err : ink.neutral}>{String(p)}</T>);
          });
          out.push(<T key={`w${r}`} x={18 + gap * mark} y={y + 32} c={ink.err}>{what}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F15: three response mechanisms */

export function MechanismsFigure() {
  return <Figure id="mechanisms">
    <Canvas label="Three ways a response can depend on the past. Adaptation alone: one freshness bar per pitch; pitch 0, heard often, is low; pitch 5 is high; a blast answers with its pitch's freshness. The frequency counter: bars of the shares it predicts for each pitch, high for 0; a blast answers with how far it is from that prediction. The transition counter: a small table of what follows what; the row after a 0 predicts 5 in an alternation; a blast answers with how far it is from that row." height={334} max={300}>
      {E => {
        const out = [];
        const panel = (k, y0, title, bars, c, note) => {
          out.push(<T key={`h${k}`} x={6} y={y0} a="start" c={c}>{title}</T>);
          const w = Math.min(14, (E - 40) / bars.length - 4);
          bars.forEach((v, i) => {
            const x = 14 + i * (w + 4), base = y0 + 50;
            out.push(<R key={`b${k}${i}`} x={x} y={base - 36 * v} w={w} h={36 * v} c={c} fill={c} o={0.45} r={0} />);
            if (i === 0 || i === 5) out.push(<T key={`l${k}${i}`} x={x + w / 2} y={base + 13} c={ink.muted}>{String(i)}</T>);
          });
          out.push(<L key={`z${k}`} plain c={ink.axis} sw={1} p={[[10, y0 + 50], [18 + bars.length * (w + 4), y0 + 50]]} />);
          out.push(<T key={`nt${k}`} x={6} y={y0 + 80} a="start" c={ink.muted}>{note}</T>);
        };
        panel('a', 14, 'adaptation alone: freshness', [0.25, 0.9, 0.92, 0.9, 0.95, 0.8, 0.9, 0.93, 0.9, 0.92], ink.rival, 'answer = its pitch’s freshness');
        panel('f', 120, 'frequency counter: shares', [0.82, 0.03, 0.02, 0.02, 0.03, 0.1, 0.02, 0.02, 0.03, 0.02], ink.pred, 'answer = distance from the shares');
        const y0 = 226, cell = 12;
        out.push(<T key="ht" x={6} y={y0} a="start" c={ink.alt}>transition counter: what follows</T>);
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
          const v = (i === 0 && j === 1) || (i === 1 && j === 0) ? 0.9 : 0.15;
          out.push(<R key={`tc${i}${j}`} x={70 + j * (cell + 30)} y={y0 + 12 + i * (cell + 10)} w={cell + 26} h={cell + 6} c={ink.alt} fill={ink.alt} o={0.7 * v} r={0} />);
        }
        out.push(<T key="r0" x={6} y={y0 + 26} a="start" c={ink.muted}>after 0</T>);
        out.push(<T key="r5" x={6} y={y0 + 54} a="start" c={ink.muted}>after 5</T>);
        out.push(<T key="c0" x={89} y={y0 + 78} c={ink.muted}>→0</T>);
        out.push(<T key="c5" x={131} y={y0 + 78} c={ink.muted}>→5</T>);
        out.push(<T key="ntt" x={6} y={y0 + 100} a="start" c={ink.muted}>answer = distance from the row</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F16: the claim ladder */

export function LadderFigure() {
  return <Figure id="ladder">
    <Canvas label="The claim ladder: two rails and three rungs. Bottom rung, derivation: the free energy is at least the surprise, and under a Gaussian model with a point or Laplace q, descending it is the prediction-error dynamics; status: true given its assumptions. Middle rung, model: cortex computes this with separate prediction and error cells; tested: Parras and colleagues found a prediction-error part beyond adaptation in rat and mouse auditory neurons; Solomon and colleagues found nearly identical responses to violations in macaque V1 and V4 and human EEG; Walsh and colleagues' review finds mixed results; status: testable, partly tested, mixed. Top rung, principle: any persisting system can be described as minimising free energy; Aguilera and colleagues find its assumptions hold in linear systems only with fully symmetric agent-environment interactions; Biehl and colleagues give counterexamples to the original lemma; status: disputed." height={360} max={300}>
      {E => {
        const out = [], l = 6, r = E - 6;
        out.push(<L key="rl" plain c={ink.axis} sw={2} p={[[l, 4], [l, 356]]} />);
        out.push(<L key="rr" plain c={ink.axis} sw={2} p={[[r, 4], [r, 356]]} />);
        const rung = (k, y, title, c, lines, status) => {
          out.push(<L key={`g${k}`} plain c={c} sw={3} p={[[l, y], [r, y]]} />);
          out.push(<T key={`t${k}`} x={l + 8} y={y - 90} a="start" c={c} b>{title}</T>);
          lines.forEach((s, i) => out.push(<T key={`l${k}${i}`} x={l + 8} y={y - 74 + 14 * i} a="start" c={ink.neutral}>{s}</T>));
          out.push(<T key={`s${k}`} x={l + 8} y={y - 8} a="start" c={c}>{status}</T>);
        };
        rung('p', 116, 'principle', ink.warn, ['persisting system ≈ minimises 𝓕', 'Aguilera: needs fully symmetric', '  agent–environment coupling', 'Biehl: lemma has counterexamples'], 'status: disputed');
        rung('m', 236, 'model', ink.pred, ['cortex: prediction + error cells', 'Parras: + (rat, mouse, tones)', 'Solomon: no effect (macaque, EEG)', 'Walsh: mixed (review)'], 'status: testable, mixed');
        rung('d', 352, 'derivation', ink.err, ['𝓕 ≥ surprise, always', 'Gaussian + point/Laplace q:', '  descending 𝓕 = PC dynamics', 'checked in our programs'], 'status: true given assumptions');
        return out;
      }}
    </Canvas>
  </Figure>;
}
