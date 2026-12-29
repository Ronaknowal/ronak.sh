import { Canvas, Figure, ink, L, Mark, T, Units } from './NspShared.jsx';
import { line, tone } from '../anatomy/palette.js';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { ProbeShank, probePoint } from '../anatomy/Probes.jsx';
import { Pyramidal, Basket, pyramidalPoint, basketPoint } from '../anatomy/NeuronTypes.jsx';
import { Headstage, headstagePoint, ChipPackage, chipPoint, Monitor, monitorPoint } from '../anatomy/Chip.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { ADC, Capacitor, Dot, Ground, OpAmp, Resistor, SelectorSwitch, Switch, circuitPoint } from '../anatomy/CircuitSymbols.jsx';
import { results } from '../../../data/neuro-sampling-results.js';
import { template, troughToPeak } from '../../../data/neuro-sampling-model.js';

/* Drawings of the recording set-up itself, for the lesson Sampling, Aliasing and Quantization in
 * Neural Recordings: the hardware from tissue to computer, one channel of the amplifier chip as a
 * circuit, the simulated electrode among its cells, and one probe site split into two bands.
 * Colours keep the page's meanings (NspShared.jsx): amber for the tissue and what is wanted from it,
 * blue for the recording set-up, salmon for what is lost or invented, pale for the narrower cells.
 * Kit parts are drawn in units inside <Units>. */

const P = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('');
const wire = (pts, c = ink.line, w = 1.2) => <path d={P(pts)} fill="none" stroke={c} {...line(w)} />;

/* ---------------------------------------------------------------- section 2: the rig */

/** The recording set-up as it stands: a probe in cortex, the headstage with the chip, the cable, the computer. */
export function RigFigure() {
  return <Figure id="rig">
    <Canvas max={250} height={258} label="The recording set-up, drawn as the objects, schematic and not to scale. At the bottom, a slab of cortex cut at right angles to its surface. A silicon probe stands in it, a flat shank with a row of recording sites near its tip; one nearby pyramidal cell, drawn in amber, lies beside the sites, and fainter distant cells lie further off. From the top of the shank a flexible cable runs up to the headstage, a small circuit board carrying the amplifier chip, which amplifies, filters, samples and rounds each channel. A cable runs from the headstage to a computer, which stores the numbers.">
      {E => {
        const pia = 150, px = 74, tipY = 232, len = tipY - 146;
        const hs = { x: 50, y: 66 }, hin = headstagePoint('in', hs), hout = headstagePoint('out', hs), chip = headstagePoint('chip', hs);
        const mon = { x: E - 62, y: 56 }, mw = 54, mleft = monitorPoint('left', mon, { w: mw }), mtop = [E - 62 + mw / 2, 56];
        const site = probePoint('site', { x: px, y: tipY }, { layout: 'column', sites: 6, index: 2, length: len });
        const near = { x: 108, y: 214, scale: 0.34 }, nearSoma = pyramidalPoint('soma', near);
        const out = [];
        out.push(<Units key="parts">
          <CortexSlab at={{ x: 2, y: pia }} width={E - 4} depth={104} white={0} boundaries={false} texture={0.6} vessels={false} seed={11}
            clear={[[118, 34, 236, 74], [E - 100, 78, E - 4, 104], [px - 14, 0, px + 14, 104]]} />
          {[[30, 200], [E - 16, 168]].map(([x, y], i) => <Pyramidal key={i} at={{ x, y, scale: 0.3 }} apical={60} length={16} collaterals={false} stroke={tone.faint} />)}
          <Pyramidal at={near} apical={70} length={20} collaterals={false} stroke={ink.shared} somaFill={ink.fill} />
          {/* flexible cable from the shank's top to the headstage's electrode connector */}
          <path d={`M${px} ${tipY - len}C${px} ${tipY - len - 18} ${hin[0]} ${hin[1] + 22} ${hin[0]} ${hin[1] + 1}`} fill="none" stroke={ink.adapted} strokeOpacity={0.7} {...line(3.2)} />
          <ProbeShank at={{ x: px, y: tipY }} length={len} layout="column" sites={6} base={false} stroke={ink.adapted} active={[2]} activeColour={ink.shared} />
          <Headstage at={hs} stroke={ink.adapted} />
          <path d={`M${hout[0]} ${hout[1]}C${hout[0] + 26} ${hout[1]} ${mleft[0] - 26} ${mleft[1] + 8} ${mleft[0]} ${mleft[1] + 8}`} fill="none" stroke={ink.adapted} {...line(2.2)} />
          <Monitor at={mon} w={mw} stroke={ink.adapted} traceColour={ink.shared} />
          {/* the nearby cell's current reaches the site */}
          <path d={P([[nearSoma[0] - 6, nearSoma[1] - 3], [site[0] + 6, site[1] + 2]])} fill="none" stroke={ink.shared} strokeDasharray="2 2" {...line(1)} />
        </Units>);
        out.push(<T key="hs1" x={4} y={40} a="start" c={ink.adapted}>headstage: a board with</T>);
        out.push(<T key="hs2" x={4} y={52} a="start" c={ink.adapted}>the amplifier chip</T>);
        out.push(<L key="hsl" c={ink.adapted} sw={1} p={[[24, 56], [chip[0] - 7, chip[1] - 6]]} />);
        out.push(<T key="mon" x={mtop[0]} y={mtop[1] - 6} c={ink.adapted}>computer</T>);
        out.push(<T key="mon2" x={E - 2} y={120} a="end" c={ink.adapted}>stores integers</T>);
        out.push(<T key="cab" x={(hout[0] + mleft[0]) / 2 + 4} y={hout[1] - 6} c={ink.adapted}>cable</T>);
        out.push(<T key="pr1" x={px + 10} y={132} a="start" c={ink.adapted}>probe: recording sites</T>);
        out.push(<T key="pr2" x={px + 10} y={144} a="start" c={ink.adapted}>near its tip</T>);
        out.push(<T key="nc1" x={124} y={pia + 46} a="start" c={ink.shared}>nearby cell:</T>);
        out.push(<T key="nc2" x={124} y={pia + 58} a="start" c={ink.shared}>a spike of tens</T>);
        out.push(<T key="nc3" x={124} y={pia + 70} a="start" c={ink.shared}>to hundreds of µV</T>);
        out.push(<T key="dc1" x={E - 4} y={pia + 89} a="end" c={ink.muted}>distant cells:</T>);
        out.push(<T key="dc2" x={E - 4} y={pia + 100} a="end" c={ink.muted}>the hash</T>);
        return out;
      }}
    </Canvas>
    <p className="nsp-caption-note">Schematic, not to scale: a real shank is millimetres long and its sites are tens of micrometres apart, so the cell and the shank are drawn far too large against the headstage. The probe drawn is a simple passive one; the probe of section 9 carries its own chip on its base.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 4: one channel of the chip */

/** The chip with its lid cut away, and one channel as a circuit: amplifier, filter, switch, hold, converter. */
export function ChannelFigure() {
  const per = results.fold.intan.per_channel_s * 1e6;
  return <Figure id="channel">
    <Canvas max={240} height={268} label={`Inside the amplifier chip, schematic. Top: the chip with its lid cut away, showing the silicon die with an array of 32 amplifier channels and one shared converter; one channel is marked. Middle: that channel as a circuit. The electrode's voltage and the reference's enter an amplifier, which amplifies their difference. Its output passes a third-order low-pass filter, drawn as a resistor and capacitor followed by a second-order active stage: this is the filter before the converter. Bottom: a switch, the multiplexer, connects this channel or one of the other channels in turn to a sample-and-hold, a switch closed briefly by the clock and a capacitor that holds the value, and the converter turns the held value into a 16-bit integer. Neighbouring channels are visited ${per.toFixed(3)} microseconds apart.`}>
      {E => {
        const out = [], y1 = 118, y2 = 216, route = y1 + 46;
        const pkg = { x: 36, y: 42 }, chipOpts = { w: 56, h: 56, die: 0.66, cores: [8, 4] }, core = chipPoint('core', pkg, { ...chipOpts, index: [2, 1] });
        const amp = { x: 26, y: y1 }, ampO = { w: 24, h: 26, plusTop: true };
        const aPlus = circuitPoint('OpAmp', 'plus', amp, ampO), aMinus = circuitPoint('OpAmp', 'minus', amp, ampO), aOut = circuitPoint('OpAmp', 'out', amp, ampO);
        const n1 = 78, n2 = 102, n3 = 126, buf = { x: 134, y: y1 }, bufO = { w: 22, h: 24, plusTop: true };
        const bPlus = circuitPoint('OpAmp', 'plus', buf, bufO), bMinus = circuitPoint('OpAmp', 'minus', buf, bufO), bOut = circuitPoint('OpAmp', 'out', buf, bufO);
        const mux = { x: 16, y: y2 }, throws = [-12, -4, 4, 12], c0 = circuitPoint('SelectorSwitch', 'contact0', mux, { throws }), com = circuitPoint('SelectorSwitch', 'common', mux, { len: 22, throws });
        const sh = 50, hold = 82, adc = { x: 104, y: y2 };
        out.push(<Units key="sym">
          <ChipPackage at={pkg} {...chipOpts} pins={8} highlight={[2, 1]} highlightColour={ink.adapted} stroke={ink.line} />
          {/* the electrode and the reference enter the amplifier */}
          {wire([[6, aPlus[1]], aPlus])}
          {wire([[16, aMinus[1]], aMinus])}
          {wire([[16, aMinus[1]], [16, aMinus[1] + 6]])}
          <Ground at={{ x: 16, y: aMinus[1] + 6 }} kind="signal" w={9} stroke={ink.line} />
          <OpAmp at={amp} {...ampO} stroke={ink.adapted} />
          {/* first pole: R and C to ground */}
          {wire([aOut, [56, y1]])}
          <Resistor at={{ x: 56, y: y1 }} len={22} body={11} h={5} stroke={ink.adapted} />
          <Capacitor at={{ x: n1, y: y1, rotate: 90 }} len={14} plate={10} gap={3} stroke={ink.adapted} />
          <Ground at={{ x: n1, y: y1 + 14 }} w={10} stroke={ink.line} />
          {/* second-order (Sallen-Key) stage */}
          <Resistor at={{ x: n1, y: y1 }} len={24} body={11} h={5} stroke={ink.adapted} />
          <Resistor at={{ x: n2, y: y1 }} len={24} body={11} h={5} stroke={ink.adapted} />
          {wire([[n2, y1], [n2, y1 - 22], [n2 + 10, y1 - 22]], ink.adapted)}
          <Capacitor at={{ x: n2 + 10, y: y1 - 22 }} len={14} plate={10} gap={3} stroke={ink.adapted} />
          {wire([[n2 + 24, y1 - 22], [bOut[0] + 6, y1 - 22], [bOut[0] + 6, y1]], ink.adapted)}
          {wire([[n3, y1], bPlus])}
          <Capacitor at={{ x: n3, y: y1, rotate: 90 }} len={14} plate={10} gap={3} stroke={ink.adapted} />
          <Ground at={{ x: n3, y: y1 + 14 }} w={10} stroke={ink.line} />
          <OpAmp at={buf} {...bufO} stroke={ink.adapted} />
          {wire([bMinus, [bMinus[0] - 4, bMinus[1]], [bMinus[0] - 4, bMinus[1] + 9], [bOut[0] + 6, bMinus[1] + 9], [bOut[0] + 6, y1]])}
          {wire([bOut, [E - 8, y1], [E - 8, route], [6, route], [6, c0[1]], c0], ink.adapted)}
          {[n1, n2, n3, bOut[0] + 6].map((x, i) => <Dot key={i} at={{ x, y: y1 }} r={1.3} colour={ink.adapted} />)}
          {/* the multiplexer, the sample-and-hold and the converter */}
          {throws.slice(1).map((t, i) => <g key={i}>{wire([[8, y2 + t], [mux.x - 1.3, y2 + t]])}</g>)}
          <SelectorSwitch at={mux} len={22} throws={throws} selected={0} stroke={ink.line} blade={ink.adapted} />
          {wire([com, [sh, y2]])}
          <Switch at={{ x: sh, y: y2 }} len={20} closed={false} stroke={ink.adapted} />
          {wire([[sh + 20, y2], [adc.x, y2]])}
          <Capacitor at={{ x: hold, y: y2, rotate: 90 }} len={14} plate={10} gap={3} stroke={ink.adapted} />
          <Ground at={{ x: hold, y: y2 + 14 }} w={10} stroke={ink.line} />
          <Dot at={{ x: hold, y: y2 }} r={1.3} colour={ink.adapted} />
          <ADC at={adc} w={34} h={26} bus busLength={14} stroke={ink.adapted} glyph={ink.neutral} />
          {/* the clock: short pulses that close the hold switch */}
          {wire([[44, y2 - 26], [48, y2 - 26], [48, y2 - 34], [51, y2 - 34], [51, y2 - 26], [64, y2 - 26], [64, y2 - 34], [67, y2 - 34], [67, y2 - 26], [72, y2 - 26]], ink.adapted, 1.1)}
          <path d={P([[sh + 10, y2 - 24], [sh + 10, y2 - 9]])} fill="none" stroke={ink.adapted} strokeDasharray="1.5 2" {...line(1)} />
        </Units>);
        out.push(<L key="zoom" c={ink.adapted} sw={1} dash="2 3" p={[[core[0] + 2, core[1] + 4], [66, y1 - 46]]} />);
        out.push(<T key="ch1" x={84} y={20} a="start" c={ink.text}>the chip, lid cut away:</T>);
        out.push(<T key="ch2" x={84} y={33} a="start" c={ink.neutral}>32 amplifier channels</T>);
        out.push(<T key="ch3" x={84} y={46} a="start" c={ink.neutral}>and one converter;</T>);
        out.push(<T key="ch4" x={84} y={59} a="start" c={ink.adapted}>one channel, below</T>);
        out.push(<T key="el" x={2} y={aPlus[1] - 8} a="start" c={ink.shared}>electrode</T>);
        out.push(<T key="am" x={32} y={y1 + 36} a="start" c={ink.adapted}>amplifier</T>);
        out.push(<T key="ref" x={2} y={y1 + 36} a="start" c={ink.muted}>ref.</T>);
        out.push(<T key="lp" x={70} y={y1 - 34} a="start" c={ink.adapted}>third-order low-pass</T>);
        out.push(<T key="mx1" x={4} y={y2 + 30} a="start" c={ink.adapted}>switch</T>);
        out.push(<T key="ot" x={4} y={y2 + 42} a="start" c={ink.muted}>others</T>);
        out.push(<T key="sh1" x={77} y={y2 - 38} a="start" c={ink.adapted}>clock</T>);
        out.push(<T key="sh2" x={hold} y={y2 + 34} c={ink.adapted}>hold</T>);
        out.push(<T key="ad" x={adc.x + 17} y={y2 + 26} c={ink.adapted}>converter</T>);
        out.push(<T key="int" x={adc.x + 52} y={y2 + 4} a="start" c={ink.neutral}>integers</T>);
        return out;
      }}
    </Canvas>
    <p className="nsp-caption-note">Schematic. The chip’s own circuits are not drawn in its datasheet; the filter is drawn as one common way to build a third-order low-pass (one resistor–capacitor pole, then a second-order active stage), and the die’s layout is a sketch. What matters is the order: the filter acts on the voltage, before the switch and the hold take one value from it.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 6: the simulated electrode */

const SPIKE = (w, x0, wid, y0, h, key, c, dash) => {
  const y = template(w), pts = [];
  for (let i = 0; i < y.length; i += 4) pts.push([x0 + wid * i / y.length, y0 - h * y[i]]);
  return <L key={key} plain c={c} sw={1.6} dash={dash} p={pts} />;
};

/** What one simulated world stands for: an electrode among nearby cells of two widths, distant cells, and movement. */
export function ElectrodeWorldFigure() {
  const wide = troughToPeak(0.6), narrow = troughToPeak(0.25);
  return <Figure id="world">
    <Canvas max={250} height={286} label={`What one simulated world stands for, schematic. A fine electrode stands in cortex. Within a dashed circle round its tip lie the nearby cells: pyramidal cells, drawn in amber, whose spikes are wider, and fast-spiking basket cells, drawn pale, whose spikes are narrower. Further out, faint distant cells add up to the hash. Below, the three kinds of voltage the world contains: a wider spike (width 0.6, trough-to-peak ${wide.toFixed(2)} ms), a narrower spike (width 0.25, trough-to-peak ${narrow.toFixed(2)} ms), and a slow artifact of a few millivolts from movement.`}>
      {E => {
        const out = [], pia = 16, cx = E / 2, tipY = 118, R0 = 50;
        const pyr = [{ x: cx - 34, y: 140, s: 0.3 }, { x: cx + 30, y: 104, s: 0.28 }];
        const bas = [{ x: cx + 26, y: 152, s: 0.6 }, { x: cx - 26, y: 96, s: 0.55 }];
        out.push(<Units key="tissue">
          <CortexSlab at={{ x: 2, y: pia }} width={E - 4} depth={176} white={0} boundaries={false} texture={0.5} vessels={false} seed={5}
            clear={[[0, 158, 152, 176], [E - 84, 0, E, 30]]} />
          {[[18, 120], [E - 18, 150], [E - 30, 70], [26, 60]].map(([x, y], i) => <Pyramidal key={i} at={{ x, y, scale: 0.24 }} apical={60} length={14} collaterals={false} stroke={tone.faint} />)}
          <circle cx={cx} cy={tipY} r={R0} fill="none" stroke={ink.neutral} strokeOpacity={0.7} strokeDasharray="3 3" {...line(1)} />
          {pyr.map((p, i) => <Pyramidal key={`p${i}`} at={{ x: p.x, y: p.y, scale: p.s }} apical={70} length={18} collaterals={false} stroke={ink.shared} somaFill={ink.fill} />)}
          {bas.map((b, i) => <Basket key={`b${i}`} at={{ x: b.x, y: b.y, scale: b.s, flip: i === 1 }} targets={[[-16, -12], [16, -14]]} targetScale={0.7} stroke={ink.neutral} axonStroke={ink.neutral} />)}
          <Microwire at={{ x: cx, y: tipY }} length={tipY - 4} bare={6} width={3.2} stroke={ink.adapted} metal={ink.adapted} />
        </Units>);
        out.push(<T key="el" x={cx + 6} y={12} a="start" c={ink.adapted}>electrode</T>);
        out.push(<T key="nr" x={E - 4} y={pia + 12} a="end" c={ink.neutral}>nearby: 32 cells</T>);
        out.push(<L key="nrl" c={ink.neutral} sw={1} p={[[E - 40, pia + 16], [cx + R0 * 0.72, tipY - R0 * 0.72]]} />);
        out.push(<T key="hs1" x={4} y={pia + 172} a="start" c={ink.muted}>distant cells: the hash</T>);
        // the three kinds of voltage, below the tissue
        const y0 = 236, w3 = (E - 8) / 3;
        out.push(SPIKE(0.6, 4, w3 - 8, y0, 22, 'sw', ink.shared));
        out.push(SPIKE(0.25, 4 + w3, w3 - 8, y0, 22, 'sn', ink.neutral, '4 2'));
        out.push(<L key="art" plain c={ink.warn} sw={1.6} p={Array.from({ length: 41 }, (_, k) => [4 + 2 * w3 + (w3 - 8) * k / 40, y0 - 30 * Math.exp(-(((k - 20) / 9) ** 2))])} />);
        out.push(<T key="t1" x={4} y={y0 + 30} a="start" c={ink.shared}>pyramidal:</T>);
        out.push(<T key="t1b" x={4} y={y0 + 42} a="start" c={ink.shared}>wider</T>);
        out.push(<T key="t2" x={4 + w3} y={y0 + 30} a="start" c={ink.neutral}>basket:</T>);
        out.push(<T key="t2b" x={4 + w3} y={y0 + 42} a="start" c={ink.neutral}>narrower</T>);
        out.push(<T key="t3" x={4 + 2 * w3} y={y0 + 30} a="start" c={ink.warn}>movement:</T>);
        out.push(<T key="t3b" x={4 + 2 * w3} y={y0 + 42} a="start" c={ink.warn}>1–4 mV</T>);
        return out;
      }}
    </Canvas>
    <p className="nsp-caption-note">{`Schematic. The simulation has no geometry and no cell types: each world plants 32 cells by trough size and width, 16 wider (amber: widths of the module’s range, like the pyramidal cells drawn) and 16 narrower (pale: like fast-spiking basket cells) [choice]; the spikes drawn below are the module’s shape at width 0.6 (trough-to-peak ${wide.toFixed(2)} ms) and 0.25 (${narrow.toFixed(2)} ms) [ours]. The artifact is drawn much smaller than its 1–4 mV against the spikes.`}</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 9: one site, two bands */

/** One probe site split into a field band and a spike band, each with its own amplifier and converter. */
export function BandsFigure() {
  return <Figure id="bands">
    <Canvas max={240} height={306} label="One probe site split into two bands, schematic. Left, the tip of a probe shank with its checkerboard of recording sites, one marked, and the base of the probe, which carries the chip. The site's voltage holds a slow field potential, which can be a millivolt, with spikes of tens to hundreds of microvolts on it. On the base it splits into two branches, each with its own amplifier and its own 10-bit converter. The field branch keeps 0.5 to 500 hertz, uses a low gain so that a millivolt fits its span, and samples 2,500 times a second. The spike branch keeps 0.3 to 10 kilohertz, uses a high gain so that the small spikes fill its span with a fine step, and samples 30,000 times a second. These are the bands and rates of the probe datasheet the page quotes.">
      {E => {
        const out = [], f = t => 0.9 * Math.sin(2 * Math.PI * t / 1.6);
        const sp = t => [0.35, 0.95, 1.4].reduce((a, c) => a + (Math.abs(t - c) < 0.03 ? -0.5 * Math.cos(Math.PI * (t - c) / 0.06) : 0), 0);
        const draw = (x0, w, y, g, c, key, scale) => out.push(<L key={key} plain c={c} sw={1.6} p={Array.from({ length: 161 }, (_, k) => { const t = 1.6 * k / 160; return [x0 + w * k / 160, y - scale * g(t)]; })} />);
        const tip = { x: 22, y: 118 }, site = probePoint('site', tip, { layout: 'np1', sites: 24, index: 7, length: 54 });
        const trX = 84, trW = E - trX - 4;
        const rows = [{ y: 166, key: 'a', title: 'field: low gain', lines: ['0.5–500 Hz', '2,500 per s, wide span'], g: f, every: 16, scale: 9 },
          { y: 262, key: 's', title: 'spikes: high gain', lines: ['0.3–10 kHz', '30,000 per s, fine step'], g: t => sp(t) * 3, every: 8, scale: 12 }];
        out.push(<Units key="probe">
          <ProbeShank at={tip} length={54} layout="np1" sites={24} stroke={ink.adapted} active={[7]} activeColour={ink.shared} />
          {rows.map(r => <g key={r.key}>
                        <OpAmp at={{ x: 60, y: r.y - 14 }} w={16} h={16} kind="buffer" stroke={ink.adapted} />
            {wire([[76, r.y - 14], [trX - 2, r.y - 14]], ink.line)}
          </g>)}
          {wire([[site[0] + 4, site[1]], [56, site[1]], [56, rows[1].y - 14], [60, rows[1].y - 14]], ink.shared, 1.1)}
          {wire([[56, rows[0].y - 14], [60, rows[0].y - 14]], ink.shared, 1.1)}
          <Dot at={{ x: 56, y: rows[0].y - 14 }} r={1.3} colour={ink.shared} />
        </Units>);
        out.push(<T key="in" x={trX} y={12} a="start" c={ink.text} b>at the site</T>);
        draw(trX, trW, 52, t => f(t) + sp(t), ink.shared, 'raw', 16);
        out.push(<T key="pr" x={4} y={12} a="start" c={ink.adapted}>probe</T>);
        out.push(<T key="ba" x={4} y={24} a="start" c={ink.adapted}>base: chip</T>);
        out.push(<T key="st" x={4} y={130} a="start" c={ink.shared}>one site</T>);
        rows.forEach(r => {
          out.push(<T key={`${r.key}t`} x={trX} y={r.y - 46} a="start" c={ink.text} b>{r.title}</T>);
          draw(trX, trW, r.y - 14, r.g, ink.shared, `${r.key}w`, r.scale);
          for (let k = 0; k <= 160; k += 1) {
            const t = 1.6 * k / 160, onSpike = r.key === 's' && r.g(t) !== 0;
            if (k % r.every && !onSpike) continue;
            out.push(<Mark key={`${r.key}d${k}`} x={trX + trW * k / 160} y={r.y - 14 - r.scale * r.g(t)} shape="circle" size={onSpike ? 1 : 1.5} c={ink.adapted} />);
          }
          r.lines.forEach((s2, i) => out.push(<T key={`${r.key}l${i}`} x={trX} y={r.y + 14 + 12 * i} a="start" c={ink.adapted}>{s2}</T>));
        });
        out.push(<T key="amp" x={4} y={rows[1].y + 14} a="start" c={ink.adapted}>triangles:</T>);
        out.push(<T key="amp2" x={4} y={rows[1].y + 26} a="start" c={ink.adapted}>amplifier,</T>);
        out.push(<T key="adc" x={4} y={rows[1].y + 38} a="start" c={ink.adapted}>10-bit ADC</T>);
        return out;
      }}
    </Canvas>
    <p className="nsp-caption-note">Schematic; bands, rates and bits from the probe datasheet [source: imec Neuropixels 1.0 datasheet]. Each triangle stands for a branch’s amplifier, filter and converter on the probe’s base. The field branch is drawn at low gain with few samples; the spike branch at high gain, so the spikes fill it, with many samples (only every few drawn between spikes, every one on them).</p>
  </Figure>;
}
