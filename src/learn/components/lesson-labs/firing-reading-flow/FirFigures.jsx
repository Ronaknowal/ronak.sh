import { useMemo } from 'react';
import { Canvas, C, Figure, ink, Key, L, R, T, Tc, Units, fixed } from './FirShared.jsx';
import { MembranePatch } from '../anatomy/MembranePatch.jsx';
import { IonChannel } from '../anatomy/IonChannel.jsx';
import { Neuron, neuronPoint } from '../anatomy/Neuron.jsx';
import { Micropipette, micropipettePoint } from '../anatomy/Electrodes.jsx';
import { firing } from '../../../data/firing-results.js';
import { interneuron, lifRate, lifTrace, simulate, squid, steadyGates } from '../../../data/firing-model.js';

/* Drawings of the lesson Hodgkin-Huxley & Leaky Integrate-and-Fire Models.
 * Plotted values are read from firing-results.js (the saved runs of public/learn-code/firing/)
 * or computed by firing-model.js (the same arithmetic as hhlib.py); nothing is typed in here.
 * Colours: amber sodium (and the gates of the sodium channel), blue potassium, neutral leak and
 * axes, lavender the shunt, warn the mark; steel and orange only in the shunt result. */

const D = firing.demos;
export const EXAMPLE = D.integrator_example;         // the page's example integrator [choice]
export const SHUNT_KEYS = ['0.7', '1.4', '2.8'];

/* ---------------------------------------------------------------- a plain plot */

/** Axes with ticks; `draw(x, y, frame)` adds the marks. Labels are placed below and left of the frame. */
export function Plot({ label, height = 170, max = 300, xlo, xhi, ylo, yhi, xticks, yticks, xname, yname, draw, logx = false, logy = false, fmtx = v => fixed(v, 0), fmty = v => fixed(v, 0), left = 40, fit = false }) {
  return <Canvas label={label} height={height} max={max} fit={fit}>
    {E => {
      const top = 22, bot = height - 34, right = E - 10;
      const tx = v => (logx ? Math.log10(v) : v), ty = v => (logy ? Math.log10(v) : v);
      const x = v => left + (right - left) * (tx(v) - tx(xlo)) / (tx(xhi) - tx(xlo));
      const y = v => bot - (bot - top) * (ty(Math.max(ylo, Math.min(yhi, v))) - ty(ylo)) / (ty(yhi) - ty(ylo));
      const out = [];
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />);
      xticks.forEach(v => {
        out.push(<L key={`xt${v}`} plain c={ink.axis} sw={1} p={[[x(v), bot], [x(v), bot + 3]]} />);
        out.push(<Tc key={`xl${v}`} x={x(v)} y={bot + 13} c={ink.muted} lo={left - 2} hi={E - 1}>{fmtx(v)}</Tc>);
      });
      yticks.forEach(v => {
        out.push(<L key={`yt${v}`} plain c={ink.axis} sw={1} p={[[left - 3, y(v)], [left, y(v)]]} />);
        out.push(<T key={`yl${v}`} x={left - 5} y={y(v) + 3.5} a="end" c={ink.muted}>{fmty(v)}</T>);
      });
      out.push(<T key="xn" x={(left + right) / 2} y={bot + 25} c={ink.muted}>{xname}</T>);
      out.push(<T key="yn" x={4} y={top - 10} a="start" c={ink.muted}>{yname}</T>);
      out.push(...draw(x, y, { left, right, top, bot, E }));
      return out;
    }}
  </Canvas>;
}

const path = (xs, ys, x, y) => xs.map((t, i) => [x(t), y(ys[i])]);

/* ---------------------------------------------------------------- D1 the gallery */

export function GalleryFigure() {
  return <Figure id="gallery">
    <Canvas label="The gallery with a head-count limit. Visitors walk in through an opening on the left; each leaves on their own at random. A counter on the right-hand wall shows the head count against the room's limit. When the count reaches the limit, the guard leads a group out through the door on the right and a few visitors stay. A side door in the bottom wall lets visitors drift out too: that is the shunt." height={210} max={300}>
      {E => {
        const out = [], x0 = 62, x1 = E - 74, y0 = 26, y1 = 146, sx = x0 + 0.62 * (x1 - x0);
        out.push(<T key="t" x={E / 2} y={12} c={ink.text} b>the gallery = the cell</T>);
        out.push(<L key="w1" plain c={ink.neutral} sw={1.8} p={[[x0, 62], [x0, y0], [x1, y0], [x1, 50]]} />);
        out.push(<L key="w2" plain c={ink.neutral} sw={1.8} p={[[x1, 72], [x1, y1], [sx + 9, y1]]} />);
        out.push(<L key="w3" plain c={ink.neutral} sw={1.8} p={[[sx - 9, y1], [x0, y1], [x0, 90]]} />);
        out.push(<L key="in" c={ink.Na} sw={2} p={[[6, 76], [x0 + 12, 76]]} />);
        out.push(<T key="int" x={4} y={62} a="start" c={ink.Na}>walk in</T>);
        out.push(<T key="int2" x={4} y={98} a="start" c={ink.Na}>= current</T>);
        const room = x1 - x0 - 40;
        [[0.08, 0.6], [0.3, 0.75], [0.5, 0.62], [0.2, 0.92], [0.42, 0.95], [0.12, 0.8]].forEach(([u, v], i) => out.push(<C key={`d${i}`} x={x0 + 10 + u * room} y={y0 + 14 + v * (y1 - y0 - 28)} r={3.2} c={ink.neutral} fill={ink.neutral} />));
        const cx = x1 - 12, c0 = 84, c1 = y1 - 10;
        out.push(<R key="cnt" x={cx - 5} y={c0} w={10} h={c1 - c0} c={ink.neutral} />);
        out.push(<R key="cntf" x={cx - 4} y={c0 + 0.45 * (c1 - c0)} w={8} h={0.55 * (c1 - c0) - 1} c="none" fill={ink.neutral} o={0.35} sw={0} r={0} />);
        out.push(<L key="lim" plain c={ink.warn} sw={1.6} dash="4 3" p={[[cx - 9, c0 + 3], [cx + 9, c0 + 3]]} />);
        out.push(<T key="limt" x={cx + 9} y={c0 - 6} a="end" c={ink.warn}>limit = θ</T>);
        out.push(<L key="out" c={ink.text} sw={2} p={[[x1 - 8, 61], [E - 4, 61]]} />);
        out.push(<T key="o1" x={E - 2} y={46} a="end" c={ink.text}>group out</T>);
        out.push(<T key="o2" x={E - 2} y={82} a="end" c={ink.muted}>= spike</T>);
        out.push(<T key="o3" x={E - 2} y={95} a="end" c={ink.muted}>+ reset</T>);
        out.push(<L key="side" c={ink.Cl} sw={2} dash="4 3" p={[[sx, y1 - 10], [sx, y1 + 7]]} />);
        out.push(<T key="l1" x={4} y={y1 + 20} a="start" c={ink.muted}>each leaves at random = leak</T>);
        out.push(<T key="l2" x={4} y={y1 + 36} a="start" c={ink.Cl}>side door = shunt</T>);
        out.push(<T key="l3" x={4} y={y1 + 52} a="start" c={ink.muted}>door shut while away = t_ref</T>);
        return out;
      }}
    </Canvas>
    <p className="fir-caption-note">The world of this page, every number invented. The rate is the number of groups led out per hour. Below a certain walk-in rate people leave as fast as they come and the limit is never reached.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D2 the integrator as a circuit */

export function IntegratorFigure() {
  const P = EXAMPLE, I = 1.2, tr = lifTrace(P, I, 60, 0, 0.05);
  return <Figure id="integrator">
    <Canvas label="The leaky integrate-and-fire model as a circuit. Between an inside rail at the top and an outside rail at the bottom stand four branches: an injected current flowing inward, the membrane capacitor C m, the leak (a resistor of conductance g L in a row with a battery at E L), and a dashed shunt branch, a resistor of conductance g c with its own battery at the resting voltage. On the right a comparator watches the voltage; when it reaches theta it closes a reset switch that sets the voltage to V reset and holds it there for t ref." height={190} max={300}>
      {E => {
        const out = [], top = 34, bot = 150, xs = [24, 74, 124, 174].map(v => v * Math.min(1, (E - 70) / 190));
        out.push(<T key="in" x={6} y={top - 8} a="start" c={ink.muted}>inside (V)</T>);
        out.push(<T key="outr" x={6} y={bot + 22} a="start" c={ink.muted}>outside</T>);
        out.push(<L key="tr" plain c={ink.neutral} sw={1.6} p={[[xs[0], top], [E - 8, top]]} />);
        out.push(<L key="br" plain c={ink.neutral} sw={1.6} p={[[xs[0], bot], [E - 8, bot]]} />);
        // current source
        out.push(<L key="s1" plain c={ink.neutral} sw={1.6} p={[[xs[0], top], [xs[0], bot]]} />);
        out.push(<C key="sc" x={xs[0]} y={(top + bot) / 2} r={11} c={ink.Na} />);
        out.push(<L key="sa" c={ink.Na} sw={1.8} p={[[xs[0], (top + bot) / 2 + 7], [xs[0], (top + bot) / 2 - 7]]} />);
        out.push(<T key="st" x={xs[0] + 14} y={(top + bot) / 2 + 26} a="start" c={ink.Na}>I_inj</T>);
        // capacitor
        const ym = (top + bot) / 2;
        out.push(<L key="c1" plain c={ink.neutral} sw={1.6} p={[[xs[1], top], [xs[1], ym - 4]]} />);
        out.push(<L key="c2" plain c={ink.neutral} sw={1.6} p={[[xs[1], ym + 4], [xs[1], bot]]} />);
        out.push(<L key="cp1" plain c={ink.text} sw={2.4} p={[[xs[1] - 9, ym - 4], [xs[1] + 9, ym - 4]]} />);
        out.push(<L key="cp2" plain c={ink.text} sw={2.4} p={[[xs[1] - 9, ym + 4], [xs[1] + 9, ym + 4]]} />);
        out.push(<T key="ct" x={xs[1] + 12} y={ym + 4} a="start" c={ink.text}>C_m</T>);
        // leak
        out.push(<L key="l1" plain c={ink.neutral} sw={1.6} p={[[xs[2], top], [xs[2], bot]]} />);
        out.push(<R key="lr" x={xs[2] - 4} y={top + 16} w={8} h={20} c={ink.neutral} fill={ink.fill} sw={1.8} r={1} />);
        out.push(<L key="lb1" plain c={ink.neutral} sw={2.2} p={[[xs[2] - 7, bot - 30], [xs[2] + 7, bot - 30]]} />);
        out.push(<L key="lb2" plain c={ink.neutral} sw={2.2} p={[[xs[2] - 4, bot - 24], [xs[2] + 4, bot - 24]]} />);
        out.push(<T key="lt" x={xs[2] + 8} y={top + 30} a="start" c={ink.neutral}>g_L</T>);
        out.push(<T key="lt2" x={xs[2] + 9} y={bot - 23} a="start" c={ink.neutral}>E_L</T>);
        // shunt
        out.push(<L key="h1" plain c={ink.Cl} sw={1.6} dash="4 3" p={[[xs[3], top], [xs[3], bot]]} />);
        out.push(<R key="hr" x={xs[3] - 4} y={top + 16} w={8} h={20} c={ink.Cl} fill={ink.fill} sw={1.8} r={1} />);
        out.push(<T key="ht" x={xs[3] + 8} y={top + 28} a="start" c={ink.Cl}>g_c</T>);
        out.push(<L key="hb1" plain c={ink.Cl} sw={2.2} p={[[xs[3] - 7, bot - 30], [xs[3] + 7, bot - 30]]} />);
        out.push(<L key="hb2" plain c={ink.Cl} sw={2.2} p={[[xs[3] - 4, bot - 24], [xs[3] + 4, bot - 24]]} />);
        // comparator and switch
        const cx = E - 36;
        out.push(<L key="cmp" plain close c={ink.warn} sw={1.4} p={[[cx - 26, top + 22], [cx + 26, top + 22], [cx + 26, top + 52], [cx - 26, top + 52]]} />);
        out.push(<T key="cmpt" x={cx} y={top + 34} c={ink.warn}>V ≥ θ ?</T>);
        out.push(<T key="cmpt2" x={cx} y={top + 46} c={ink.warn}>count</T>);
        out.push(<L key="sw1" plain c={ink.warn} sw={1.6} p={[[cx, top], [cx, top + 22]]} />);
        out.push(<L key="sw2" plain c={ink.warn} sw={1.6} p={[[cx, top + 52], [cx, bot - 34]]} />);
        out.push(<L key="sw3" plain c={ink.warn} sw={1.6} p={[[cx, bot - 34], [cx + 12, bot - 22]]} />);
        out.push(<L key="sw4" plain c={ink.warn} sw={1.6} p={[[cx, bot - 18], [cx, bot]]} />);
        out.push(<T key="swt" x={cx + 5} y={bot - 7} a="start" c={ink.warn}>reset</T>);
        out.push(<T key="swt2" x={E - 2} y={bot + 22} a="end" c={ink.warn}>to V_reset, t_ref</T>);
        return out;
      }}
    </Canvas>
    <Plot label={`The integrator's voltage for a steady current of ${I} microamperes per square centimetre: it charges towards a level above the mark, touches the mark at minus 50, is set to minus 65 and held for 2 milliseconds, then charges again.`}
      height={160} xlo={0} xhi={60} ylo={-70} yhi={-41} xticks={[0, 20, 40, 60]} yticks={[-65, -50]} fmty={v => (v === -50 ? 'θ' : fixed(v, 0))} xname="time (ms)" yname="V (mV)"
      draw={(x, y, f) => [
        <L key="th" plain c={ink.warn} sw={1.4} dash="4 3" p={[[f.left, y(P.theta)], [f.right, y(P.theta)]]} />,
        <L key="v" plain c={ink.text} sw={2} p={path(tr.t, tr.V, x, y)} />,
        ...tr.spikes.map((s, i) => <L key={`s${i}`} plain c={ink.muted} sw={1.2} dash="2 2" p={[[x(s), y(P.theta)], [x(s), y(-46.5)]]} />),
        <T key="sp" x={f.left + 4} y={y(-42.5)} a="start" c={ink.muted}>dotted: spike counted</T>,
      ]} />
    <p className="fir-caption-note">The example integrator of this page [choice]: C<sub>m</sub> {EXAMPLE.C} µF/cm², g<sub>L</sub> {EXAMPLE.gL} mS/cm² (τ<sub>m</sub> {fixed(EXAMPLE.C / EXAMPLE.gL, 0)} ms), E<sub>L</sub> {fixed(EXAMPLE.EL, 0)} mV, θ {fixed(EXAMPLE.theta, 0)} mV, V<sub>reset</sub> {fixed(EXAMPLE.Vreset, 0)} mV, t<sub>ref</sub> {EXAMPLE.tref} ms. The reset is a rule of the model: nothing in a membrane jumps.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F-rate */

export function RateFigure() {
  const P = EXAMPLE, Is = Array.from({ length: 81 }, (_, i) => i * 0.05);
  const r0 = Is.map(I => lifRate(P, I)), cap = 1000 / P.tref, rh = P.gL * (P.theta - P.EL);
  return <Figure id="rate">
    <Plot label={`Rate against current for the example integrator: zero below the rheobase of ${fixed(rh, 2)} microamperes per square centimetre, then rising steeply and bending over, far below the ceiling of ${fixed(cap, 0)} hertz set by the refractory period.`}
      height={180} xlo={0} xhi={4} ylo={0} yhi={180} xticks={[0, 1, 2, 3, 4]} yticks={[0, 50, 100, 150]} xname="I_inj (µA/cm²)" yname="rate (Hz)"
      draw={(x, y, f) => [
        <L key="r" plain c={ink.text} sw={2} p={path(Is, r0, x, y)} />,
        <L key="rh" plain c={ink.warn} sw={1.2} dash="3 3" p={[[x(rh), f.bot], [x(rh), y(40)]]} />,
        <T key="rht" x={x(rh) - 4} y={y(40)} a="end" c={ink.warn}>I_rh</T>,
      ]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D3 the membrane in three moments */

const SP = D.squid.trace;
export function moment(kind) {
  const V = SP.V;
  if (kind === 'rest') return 0;
  const ip = V.indexOf(Math.max(...V));
  if (kind === 'rise') { for (let i = 1; i < ip; i += 1) if (V[i - 1] < 0 && V[i] >= 0) return i; }
  for (let i = ip + 1; i < V.length; i += 1) if (V[i - 1] > 0 && V[i] <= 0) return i;
  return ip;
}

/** A patch of bilayer (the anatomy kit's MembranePatch) across the drawing at `y` (the midplane), `k`
 *  units per kit unit, with a channel for each of `channels` ({ x, c, state }); each channel is drawn
 *  again on its own (the kit's IonChannel), in its ion's colour, over the patch. */
function Bilayer({ E, y, k, channels, solutions = true }) {
  const proteins = channels.map(ch => ({ x: ch.x / k, kind: 'channel', state: ch.state }));
  return <g>
    <MembranePatch at={{ x: 0, y, scale: k }} width={E / k} proteins={proteins} solutions={solutions} />
    {channels.map((ch, i) => <IonChannel key={i} at={{ x: ch.x, y, scale: k }} stroke={ch.c} state={ch.state} />)}
  </g>;
}

export function MembraneFigure() {
  const ks = ['rest', 'rise', 'fall'].map(moment);
  const big = Math.max(...SP.INa.map(Math.abs), ...SP.IK.map(Math.abs));
  const names = { rest: 'at rest', rise: 'rising', fall: 'falling' };
  return <Figure id="membrane">
    {['rest', 'rise', 'fall'].map((kind, j) => {
      const k = ks[j], ina = SP.INa[k], ik = SP.IK[k];
      return <Canvas key={kind} label={`The membrane ${names[kind]}, squid set at 6.3 degrees: a sodium channel and a potassium channel in the lipid bilayer, drawn as its two rows of head groups with their tails, outside above and inside below; each channel is a protein spanning the bilayer, its pore open or pinched shut at the inner end. Sodium current ${fixed(ina, 0)} and potassium current ${fixed(ik, 0)} microamperes per square centimetre; arrow lengths are drawn in proportion, each arrow running through its channel's pore.`} height={kind === 'rest' ? 132 : 126} max={300}>
        {E => {
          const out = [], m1 = 46, m2 = 66, ax = E * 0.34, kx = E * 0.68;
          out.push(<T key="h" x={4} y={12} a="start" c={ink.text} b>{`${names[kind]}: ${fixed(SP.t[k], 1)} ms, ${fixed(SP.V[k], 0)} mV`}</T>);
          out.push(<T key="o" x={4} y={m1 - 6} a="start" c={ink.muted}>outside</T>);
          out.push(<T key="i" x={4} y={m2 + 14} a="start" c={ink.muted}>inside</T>);
          const isOpen = cur => Math.abs(cur) > 0.02 * big;
          out.push(<Units key="bl"><Bilayer E={E} y={(m1 + m2) / 2} k={(m2 - m1) / 9.9} solutions={false} channels={[[ax, ink.Na, ina], [kx, ink.K, ik]].map(([x, c, cur]) => ({ x, c, state: isOpen(cur) ? 'open' : 'closed' }))} /></Units>);
          [[ax, ink.Na, 'Na⁺ channel', ina], [kx, ink.K, 'K⁺ channel', ik]].forEach(([cx, c, label, cur], i) => {
            const open = isOpen(cur);
            out.push(<T key={`l${i}`} x={cx} y={m2 + (kind === 'rest' ? 44 : 40)} c={c}>{`${label.split(' ')[0]} ${open ? 'open' : 'shut'}`}</T>);
            const len = Math.max(0, 28 * Math.abs(cur) / big);
            if (open && len > 3) {
              const inward = cur < 0;
              // the flux arrow runs through the channel's pore
              out.push(<L key={`a${i}`} c={c} sw={2} p={inward ? [[cx, m1 - 10 - len / 2], [cx, m2 + 10 + len / 2]] : [[cx, m2 + 10 + len / 2], [cx, m1 - 10 - len / 2]]} />);
              out.push(<T key={`t${i}`} x={cx + 8} y={inward ? m2 + 14 : m1 - 8} a="start" c={c}>{inward ? 'in' : 'out'}</T>);
            }
          });
          if (kind === 'rest') {
            out.push(<T key="c1" x={ax} y={m1 - 18} c={ink.Na}>Na⁺ high outside</T>);
            out.push(<T key="c2" x={kx} y={m2 + 58} c={ink.K}>K⁺ high inside</T>);
          }
          return out;
        }}
      </Canvas>;
    })}
    <p className="fir-caption-note">Three moments of one spike of the squid set at 6.3 °C, from the run of section 3.3. A channel is drawn open when its current is above 2 % of the largest current of the spike; the leak channel carries little and is left out. Each channel is drawn as two of its subunits seen in section; a shut channel's pore is pinched closed at its inner end. While the voltage rises sodium flows in; while it falls sodium still flows in, but potassium flows out faster, so the net current is outward.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D4 gates on each channel, and the equivalent circuit */

export function GatesFigure() {
  const g = D.squid.gates_at;
  const fr = v => fixed(v, 2);
  return <Figure id="gates">
    <Canvas label={`Gates on one sodium channel and one potassium channel, as the model draws them: each channel is drawn as a protein spanning the lipid bilayer, with the model's gates marked at its inner mouth. The sodium channel has three activation gates m and one inactivation gate h; the potassium channel has four activation gates n. Shares open at rest, at the spike's peak and in the undershoot: m ${fr(g.rest[0])}, ${fr(g.peak[0])}, ${fr(g.undershoot[0])}; h ${fr(g.rest[1])}, ${fr(g.peak[1])}, ${fr(g.undershoot[1])}; n ${fr(g.rest[2])}, ${fr(g.peak[2])}, ${fr(g.undershoot[2])}.`} height={214} max={300}>
      {E => {
        const out = [], m1 = 34, m2 = 70, na = E * 0.27, k = E * 0.73;
        out.push(<Units key="bl"><Bilayer E={E} y={(m1 + m2) / 2} k={(m2 - m1) / 9.9} solutions={false} channels={[{ x: na, c: ink.Na, state: 'open' }, { x: k, c: ink.K, state: 'open' }]} /></Units>);
        out.push(<T key="o" x={E / 2} y={m1 - 4} c={ink.muted}>outside</T>);
        // sodium channel: body, three m gates at the inner mouth, one h ball on a chain
        [-10, 0, 10].forEach((d, i) => out.push(<R key={`m${i}`} x={na + d - 4} y={m2 - 2} w={8} h={8} c={ink.Na} fill={ink.Na} o={0.45} sw={1.4} r={1} />));
        out.push(<L key="hc" plain c={ink.Na} sw={1.2} dash="2 2" p={[[na + 16, m2], [na + 26, m2 + 12]]} />);
        out.push(<C key="hb" x={na + 28} y={m2 + 16} r={5} c={ink.Na} fill={ink.fill} />);
        out.push(<T key="nat" x={na} y={m1 - 19} c={ink.Na} b>Na⁺ channel</T>);
        out.push(<T key="mt" x={na - 16} y={m2 + 20} a="end" c={ink.Na}>m m m</T>);
        out.push(<T key="ht" x={na + 36} y={m2 + 20} a="start" c={ink.Na}>h</T>);
        // potassium channel with four n gates
        [-12, -4, 4, 12].forEach((d, i) => out.push(<R key={`n${i}`} x={k + d - 3.5} y={m2 - 2} w={7} h={8} c={ink.K} fill={ink.K} o={0.45} sw={1.4} r={1} />));
        out.push(<T key="kt" x={k} y={m1 - 19} c={ink.K} b>K⁺ channel</T>);
        out.push(<T key="nt" x={k} y={m2 + 20} c={ink.K}>n n n n</T>);
        out.push(<T key="model" x={E / 2} y={m2 + 38} c={ink.muted}>model gates, not protein parts</T>);
        // table of shares
        const rows = [['', 'rest', 'peak', 'under'], ['m', ...[g.rest[0], g.peak[0], g.undershoot[0]].map(fr)], ['h', ...[g.rest[1], g.peak[1], g.undershoot[1]].map(fr)], ['n', ...[g.rest[2], g.peak[2], g.undershoot[2]].map(fr)]];
        const cols = [E * 0.14, E * 0.38, E * 0.62, E * 0.86];
        rows.forEach((row, r) => row.forEach((cell, c) => out.push(<T key={`r${r}c${c}`} x={cols[c]} y={m2 + 60 + 15 * r} c={r === 0 || c === 0 ? ink.muted : (r === 3 ? ink.K : ink.Na)}>{cell}</T>)));
        return out;
      }}
    </Canvas>
    <Canvas label="The equivalent circuit of the Hodgkin-Huxley membrane: the capacitor C m and three branches between inside and outside, each a resistor in a row with a battery: sodium with a variable conductance g Na equal to g bar Na times m cubed times h, battery E Na at plus 50 millivolts; potassium with variable g K equal to g bar K times n to the fourth, battery E K at minus 77; and the leak, fixed g L, battery E L at minus 54.4." height={150} max={300}>
      {E => {
        const out = [], top = 22, bot = 120, xs = [0.1, 0.34, 0.58, 0.82].map(v => v * E);
        out.push(<L key="t" plain c={ink.neutral} sw={1.6} p={[[xs[0], top], [xs[3], top]]} />);
        out.push(<L key="b" plain c={ink.neutral} sw={1.6} p={[[xs[0], bot], [xs[3], bot]]} />);
        out.push(<T key="in" x={xs[0]} y={top - 7} c={ink.muted}>inside</T>);
        out.push(<T key="ou" x={xs[0]} y={bot + 14} c={ink.muted}>outside</T>);
        const ym = (top + bot) / 2;
        out.push(<L key="c1" plain c={ink.neutral} sw={1.6} p={[[xs[0], top], [xs[0], ym - 4]]} />);
        out.push(<L key="c2" plain c={ink.neutral} sw={1.6} p={[[xs[0], ym + 4], [xs[0], bot]]} />);
        out.push(<L key="cp1" plain c={ink.text} sw={2.4} p={[[xs[0] - 8, ym - 4], [xs[0] + 8, ym - 4]]} />);
        out.push(<L key="cp2" plain c={ink.text} sw={2.4} p={[[xs[0] - 8, ym + 4], [xs[0] + 8, ym + 4]]} />);
        out.push(<T key="ct" x={xs[0] + 11} y={ym + 4} a="start" c={ink.text}>C_m</T>);
        [[xs[1], ink.Na, 'g_Na', 'E_Na +50', true], [xs[2], ink.K, 'g_K', 'E_K −77', true], [xs[3], ink.neutral, 'g_L', 'E_L −54.4', false]].forEach(([x, c, gn, en, variable], i) => {
          out.push(<L key={`w${i}`} plain c={c} sw={1.6} p={[[x, top], [x, bot]]} />);
          out.push(<R key={`r${i}`} x={x - 4} y={top + 10} w={8} h={20} c={c} fill={ink.fill} sw={1.8} r={1} />);
          if (variable) out.push(<L key={`v${i}`} c={c} sw={1.2} p={[[x - 10, top + 32], [x + 10, top + 8]]} />);
          out.push(<L key={`bb${i}`} plain c={c} sw={2.2} p={[[x - 7, bot - 28], [x + 7, bot - 28]]} />);
          out.push(<L key={`bs${i}`} plain c={c} sw={2.2} p={[[x - 4, bot - 22], [x + 4, bot - 22]]} />);
          out.push(<T key={`g${i}`} x={x + 12} y={top + 24} a="start" c={c}>{gn}</T>);
          out.push(<T key={`e${i}`} x={x + 10} y={bot - 33} a="start" c={c}>{en.split(' ')[0]}</T>);
          out.push(<T key={`f${i}`} x={x + 10} y={bot - 15} a="start" c={c}>{en.split(' ')[1]}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="fir-caption-note">Above, the channels as the model draws them, each a protein in the bilayer with its model gates marked at the inner mouth (the gates are the model's, not drawn protein parts), with the share of each gate open at three moments of the spike in section 3.3 [ours]. Below, the same membrane as a circuit: the arrows through two resistors mean that those conductances change with voltage and time.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F-gates: steady shares and time constants */

export function GateCurvesFigure() {
  const M = squid(6.3), Vs = Array.from({ length: 121 }, (_, i) => -100 + i);
  const s = Vs.map(v => steadyGates(M, v));
  const lines = [['m', ink.Na, undefined], ['h', ink.Na, '5 3'], ['n', ink.K, undefined]];
  return <Figure id="gate-curves">
    <Plot label="Steady share open of the gates m, h and n against voltage, squid set: m rises steeply above about minus 50 millivolts, h falls over the same range, n rises more gently." height={170}
      xlo={-100} xhi={20} ylo={0} yhi={1} xticks={[-100, -65, -40, 0, 20]} yticks={[0, 0.5, 1]} fmty={v => fixed(v, 1)} xname="V (mV)" yname="steady share open"
      draw={(x, y) => lines.map(([g, c, dash]) => <L key={g} plain c={c} sw={2} dash={dash} p={Vs.map((v, i) => [x(v), y(s[i][g])])} />)} />
    <Plot label="Time constants of the three gates against voltage, squid set at 6.3 degrees: m is fastest, below half a millisecond; h and n peak at several milliseconds near minus 65 to minus 60 millivolts." height={170}
      xlo={-100} xhi={20} ylo={0} yhi={10} xticks={[-100, -65, -40, 0, 20]} yticks={[0, 5, 10]} xname="V (mV)" yname="time constant (ms)"
      draw={(x, y) => lines.map(([g, c, dash]) => <L key={g} plain c={c} sw={2} dash={dash} p={Vs.map((v, i) => [x(v), y(s[i][`t${g}`])])} />)} />
    <Key items={[{ name: 'm (Na⁺ activation)', c: ink.Na, line: true }, { name: 'h (Na⁺ inactivation)', c: ink.Na, line: true, dash: '5 3' }, { name: 'n (K⁺ activation)', c: ink.K, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the solver's step */

export function StepFigure() {
  return <Figure id="step">
    <Plot label="One time step of the solver, drawn ten times longer than the real 0.01 millisecond step so that the curves show: at the start of the step the gate x is at x(t) and its steady value for the present voltage is x infinity; it moves along an exponential towards it. Then the voltage moves the same way towards the level the new conductances settle at, V infinity." height={200}
      xlo={0} xhi={1} ylo={0.05} yhi={1} xticks={[0, 1]} yticks={[]} fmtx={v => (v ? 't + dt' : 't')} xname="one step (drawn stretched)" yname="a gate share, then V"
      draw={(x, y, f) => {
        const ts = Array.from({ length: 41 }, (_, i) => i / 40);
        const gate = ts.map(t => 0.75 + (0.25 - 0.75) * Math.exp(-2 * t)), volt = ts.map(t => 0.9 + (0.45 - 0.9) * Math.exp(-1.3 * t));
        return [
          <L key="xi" plain c={ink.Na} sw={1.2} dash="4 3" p={[[f.left, y(0.75)], [f.right, y(0.75)]]} />,
          <T key="xit" x={f.left + 4} y={y(0.75) - 5} a="start" c={ink.Na}>x∞ for V at t</T>,
          <L key="x" plain c={ink.Na} sw={2.2} p={path(ts, gate, x, y)} />,
          <T key="xt" x={f.left - 4} y={y(0.25) + 4} a="end" c={ink.Na}>x(t)</T>,
          <L key="vi" plain c={ink.text} sw={1.2} dash="4 3" p={[[f.left, y(0.9)], [f.right, y(0.9)]]} />,
          <T key="vit" x={f.right} y={y(0.9) - 4} a="end" c={ink.text}>V∞ from the new conductances</T>,
          <L key="v" plain c={ink.text} sw={2.2} dash="1 0" p={path(ts, volt, x, y)} />,
          <T key="vt" x={f.left - 4} y={y(0.45) + 4} a="end" c={ink.text}>V(t)</T>,
        ];
      }} />
    <p className="fir-caption-note">Exponential Euler, the solver of every program on this page: within one step each gate is moved exactly as if the voltage were frozen at its value at the start of the step, then the voltage is moved exactly as if the new conductances were frozen. A spike is counted when V passes −20 mV upwards.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D5 the spike's phases, stacked */

export function SpikeFigure() {
  const t = SP.t, V = SP.V, hi = 16, S = D.squid;
  const ip = V.indexOf(Math.max(...V));
  const phases = [['rise', 0.55 * S.t_peak + 0.45 * 1.5, 10], ['peak', S.t_peak, S.peak], ['fall', S.t_peak + 0.9, 0], ['undershoot', S.t_undershoot, S.undershoot], ['recovery', 13.5, -66]];
  const keep = t.map((v, i) => i).filter(i => t[i] <= hi);
  const sel = arr => keep.map(i => arr[i]), ts = sel(t);
  const iLo = -200 * Math.ceil(-Math.min(...SP.INa) / 200 + 0.3), iHi = 200 * Math.ceil(Math.max(...SP.IK) / 200 + 0.3);
  return <Figure id="spike">
    <Plot label={`One spike of the squid set at 6.3 degrees, from rest at minus 65 millivolts: the voltage rises to a peak of ${fixed(S.peak, 1)} millivolts, below the sodium reversal potential of plus 50, falls, undershoots to ${fixed(S.undershoot, 1)} millivolts near the potassium reversal potential of minus 77, and recovers.`}
      height={210} xlo={0} xhi={hi} ylo={-100} yhi={64} xticks={[0, 4, 8, 12, 16]} yticks={[-77, -65, 0, 50]} xname="time (ms)" yname="V (mV)"
      draw={(x, y, f) => [
        <L key="ena" plain c={ink.Na} sw={1.2} dash="4 3" p={[[f.left, y(50)], [f.right, y(50)]]} />,
        <T key="enat" x={f.right} y={y(50) - 8} a="end" c={ink.Na}>E_Na</T>,
        <L key="ek" plain c={ink.K} sw={1.2} dash="4 3" p={[[f.left, y(-77)], [f.right, y(-77)]]} />,
        <T key="ekt" x={f.left + 4} y={y(-77) + 14} a="start" c={ink.K}>E_K</T>,
        <L key="v" plain c={ink.text} sw={2.2} p={path(ts, sel(V), x, y)} />,
        ...phases.map(([name, tt, vv], i) => <Tc key={name} x={x(tt) + (i === 0 || i === 1 ? -7 : i === 2 ? 6 : 0)} y={i === 1 ? y(vv) + 4 : i === 3 ? y(vv) + 16 : i === 4 ? y(vv) - 12 : y(vv) - 7} a={i === 0 || i === 1 ? 'end' : i === 2 ? 'start' : 'middle'} c={ink.muted} lo={f.left + 2} hi={f.right}>{name}</Tc>),
      ]} />
    <Plot label="The gates during the same spike: m opens within a fraction of a millisecond, h closes over about a millisecond, n opens more slowly and stays open into the undershoot." height={160}
      xlo={0} xhi={hi} ylo={0} yhi={1} xticks={[0, 4, 8, 12, 16]} yticks={[0, 0.5, 1]} fmty={v => fixed(v, 1)} xname="time (ms)" yname="share open"
      draw={(x, y) => [<L key="m" plain c={ink.Na} sw={2} p={path(ts, sel(SP.m), x, y)} />, <L key="h" plain c={ink.Na} sw={2} dash="5 3" p={path(ts, sel(SP.h), x, y)} />, <L key="n" plain c={ink.K} sw={2} p={path(ts, sel(SP.n), x, y)} />]} />
    <Key items={[{ name: 'm', c: ink.Na, line: true }, { name: 'h', c: ink.Na, line: true, dash: '5 3' }, { name: 'n', c: ink.K, line: true }]} />
    <Plot label="The currents during the same spike, outward positive: the sodium current is a deep inward dip during the rise; the potassium current is outward, rising later and lasting longer. Most of the sodium enters while potassium already flows out." height={180}
      xlo={0} xhi={hi} ylo={iLo} yhi={iHi} xticks={[0, 4, 8, 12, 16]} yticks={[-800, 0, 800]} xname="time (ms)" yname="current (µA/cm²)"
      draw={(x, y, f) => [<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[f.left, y(0)], [f.right, y(0)]]} />, <L key="na" plain c={ink.Na} sw={2} p={path(ts, sel(SP.INa), x, y)} />, <L key="k" plain c={ink.K} sw={2} p={path(ts, sel(SP.IK), x, y)} />,
        <T key="nat" x={f.right} y={y(0.85 * Math.min(...SP.INa))} a="end" c={ink.Na}>I_Na (inward)</T>, <T key="kt" x={x(7.5)} y={y(0.6 * Math.max(...SP.IK))} a="start" c={ink.K}>I_K (outward)</T>]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D6 where the charge goes */

export function ChargeFigure() {
  const rows = [['squid, 6.3 °C', D.squid], ['squid, 18 °C', D.squid18], ['interneuron', D.interneuron]];
  const top = Math.max(...rows.map(([, r]) => r.Q_Na));
  return <Figure id="charge">
    <Canvas label={`Sodium that enters in one spike against the capacitive minimum, the charge needed only to raise the membrane from rest to the peak. Squid at 6.3 degrees: ${fixed(D.squid.Q_Na, 0)} against ${fixed(D.squid.capacitive_minimum, 0)} nanocoulombs per square centimetre. Squid at 18 degrees: ${fixed(D.squid18.Q_Na, 0)} against ${fixed(D.squid18.capacitive_minimum, 0)}. Interneuron: ${fixed(D.interneuron.Q_Na, 0)} against ${fixed(D.interneuron.capacitive_minimum, 0)}.`} height={150} max={300}>
      {E => {
        const out = [], left = 4, right = E - 8, scale = w => (right - left - 4) * w / top;
        rows.forEach(([name, r], i) => {
          const y0 = 18 + 44 * i;
          out.push(<T key={`n${i}`} x={left} y={y0} a="start" c={ink.text}>{`${name}: ${fixed(r.ratio, 2)} times`}</T>);
          out.push(<R key={`q${i}`} x={left} y={y0 + 5} w={scale(r.Q_Na)} h={10} c={ink.Na} fill={ink.Na} o={0.55} sw={1} r={1} />);
          out.push(<R key={`c${i}`} x={left} y={y0 + 18} w={scale(r.capacitive_minimum)} h={8} c={ink.neutral} fill={ink.neutral} o={0.5} sw={1} r={1} />);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'sodium that entered, Q_Na', c: ink.Na, shape: 'square' }, { name: 'capacitive minimum, C_m × (peak − rest)', c: ink.neutral, shape: 'square' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- threshold and the second pulse */

export function ThresholdFigure() {
  const rows = D.threshold;
  return <Figure id="threshold">
    <Plot label={`The smallest pulse that makes a spike, against the pulse's length, squid set at 6.3 degrees, both axes logarithmic: for short pulses the current falls as the length grows, keeping the charge near ${fixed(rows[0].charge, 1)} nanocoulombs per square centimetre; for long pulses it levels off at ${fixed(rows[rows.length - 1].current, 2)} microamperes per square centimetre.`}
      height={180} logx logy xlo={0.1} xhi={50} ylo={1} yhi={100} xticks={[0.1, 1, 10, 50]} yticks={[1, 10, 100]} fmtx={v => (v < 1 ? fixed(v, 1) : fixed(v, 0))} xname="pulse length (ms)" yname="threshold current (µA/cm²)"
      draw={(x, y) => [
        <L key="q" plain c={ink.muted} sw={1.2} dash="4 3" p={[[x(0.1), y(rows[0].charge / 0.1)], [x(5), y(rows[0].charge / 5)]]} />,
        <T key="qt" x={x(0.5) + 6} y={y(rows[0].charge / 0.5) - 6} a="start" c={ink.muted}>{`fixed charge ${fixed(rows[0].charge, 1)} nC/cm²`}</T>,
        <L key="r" plain c={ink.text} sw={2} p={rows.map(r => [x(r.duration), y(r.current)])} />,
        ...rows.map(r => <C key={r.duration} x={x(r.duration)} y={y(r.current)} r={3} c={ink.text} fill={ink.text} />),
      ]} />
  </Figure>;
}

export function RefractoryFigure() {
  const set = [['squid', ink.text, '6.3 °C'], ['squid18', ink.muted, '18 °C']];
  const cap = D.second_pulse.squid.tested_up_to;
  return <Figure id="refractory">
    <Plot label={`How large a second half-millisecond pulse must be to make a second spike, as a multiple of the first pulse's threshold, against the gap between them. At 6.3 degrees no pulse up to ${cap} times fires within 5 milliseconds; the need falls to about 1 by 20 milliseconds. At 18 degrees it falls to 1 by 6 milliseconds.`}
      height={180} xlo={0} xhi={30} ylo={0} yhi={30} xticks={[0, 5, 10, 15, 20, 25, 30]} yticks={[1, 10, 20, 30]} xname="gap between pulses (ms)" yname="second pulse ÷ threshold"
      draw={(x, y, f) => set.flatMap(([key, c]) => {
        const rows = D.second_pulse[key].rows;
        const fired = rows.filter(r => r.relative !== null);
        const none = rows.filter(r => r.relative === null);
        return [<L key={`l${key}`} plain c={c} sw={2} p={fired.map(r => [x(r.gap), y(r.relative)])} />,
          ...fired.map(r => <C key={`${key}${r.gap}`} x={x(r.gap)} y={y(r.relative)} r={2.8} c={c} fill={c} />),
          ...none.map(r => <L key={`${key}n${r.gap}`} c={c} sw={1.6} p={[[x(r.gap), y(cap) + 12], [x(r.gap), f.top - 2]]} />)];
      })} />
    <Key items={[{ name: 'squid set, 6.3 °C', c: ink.text, line: true }, { name: 'squid set, 18 °C', c: ink.muted, line: true }, { name: `arrow: no spike up to ${cap} ×`, c: ink.text, shape: 'triangle' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the experiment's protocol */

export function ProtocolFigure() {
  return <Figure id="protocol">
    <Plot label="The protocol of every run: the cell sits at rest, a current step starts at time zero and lasts 3200 milliseconds; spikes are counted only from 200 to 3200 milliseconds. In the noisy runs the step carries a fluctuating current around the same mean. A shunt, when present, is held open for the whole run." height={200}
      xlo={-900} xhi={3300} ylo={-0.7} yhi={2.6} xticks={[0, 1000, 2000, 3200]} yticks={[]} xname="time (ms)" yname="injected current"
      draw={(x, y, f) => {
        let s = 0; const noisy = [];
        for (let i = 0; i <= 160; i += 1) { const t = i * 20; s = 0.7 * s + 0.3 * Math.sin(i * 2.399) * Math.cos(i * 0.71); noisy.push([x(t), y(1.2 + s)]); }
        return [
          <L key="w" plain close c="none" sw={0} fill={ink.neutral} o={0.08} p={[[x(200), f.top], [x(3200), f.top], [x(3200), f.bot], [x(200), f.bot]]} />,
          <T key="wt" x={x(3150)} y={y(2.3)} a="end" c={ink.muted}>counted from 200 ms</T>,
          <L key="nz" plain c={ink.muted} sw={1} p={noisy} />,
          <L key="st" plain c={ink.text} sw={2} p={[[x(-900), y(0)], [x(0), y(0)], [x(0), y(1.2)], [x(3200), y(1.2)], [x(3200), y(0)], [x(3300), y(0)]]} />,
          <T key="stt" x={x(-880)} y={y(0) - 6} a="start" c={ink.text}>rest</T>,
          <T key="nzt" x={x(3150)} y={y(0.45)} a="end" c={ink.muted}>grey: a noisy run</T>,
          <L key="sh" plain c={ink.Cl} sw={2} dash="4 3" p={[[x(-900), y(-0.5)], [x(3300), y(-0.5)]]} />,
          <T key="sht" x={x(3150)} y={y(-0.5) - 9} a="end" c={ink.Cl}>shunt g_c, whole run</T>,
        ];
      }} />
    <p className="fir-caption-note">Each current of the grid is one such run, applied as a step from rest; the rate is the number of upward crossings of −20 mV in the counting window divided by 3 s. Rates below one spike in 3 s (0.33 Hz) cannot be seen.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D7 the steady I–V curve and how it is measured */

export function IVFigure() {
  const sq = D.squid.steady_IV, wb = D.interneuron.steady_IV, kn = D.interneuron.knee;
  const part = (c, lo, hi) => c.V.map((v, i) => [v, c.I[i]]).filter(([v]) => v >= lo && v <= hi);
  const W = part(wb, -75, -52), S = part(sq, -75, -50);
  const wLo = Math.floor(Math.min(...W.map(p => p[1])) * 2) / 2, wHi = 0.5;
  const sHi = 10 * Math.ceil(Math.max(...S.map(p => p[1])) / 10 + 0.2), sLo = -5 * Math.ceil(-Math.min(...S.map(p => p[1])) / 5 + 0.2);
  return <Figure id="iv">
    <Canvas label="How a steady current-voltage curve is measured: a neuron, drawn with its cell body and dendrites; a glass patch pipette is sealed onto the cell body, and its wire runs to an amplifier. The pipette holds the cell's voltage at a command value that is ramped very slowly; the amplifier reports the current it must inject to hold each voltage. With every gate at its steady value, that current is the steady current." height={128} max={300}>
      {E => {
        const out = [], cx = 46, cy = 66, cell = { x: cx, y: cy, scale: 1.7 }, ax = E * 0.55;
        const tip = neuronPoint('edge', cell, { angle: -45 }), pip = { x: tip[0], y: tip[1], rotate: 45 };
        const top = micropipettePoint('top', pip, { length: 40, width: 8 });
        out.push(<Units key="cell">
          <Neuron at={cell} axon={160} length={12} myelin={false} terminals={false} dendrites={[[-150, 20, 2.0, 1], [-95, 18, 2.0, 1], [75, 18, 2.0, 1], [25, 20, 2.0, 1], [115, 14, 1.8, 0]].map(([d, ...r]) => [d - 150, ...r])} />
          <Micropipette at={pip} kind="patch" length={40} width={8} seal />
        </Units>);
        out.push(<L key="cl" plain c={ink.line} sw={1} p={[[cx - 3, cy + 7], [12, cy + 47]]} />);
        out.push(<T key="cellt" x={2} y={cy + 58} a="start" c={ink.neutral}>cell</T>);
        out.push(<L key="pip" plain c={ink.neutral} sw={1.6} p={[[top[0], top[1]], [top[0] + 8, cy - 46], [ax, cy - 46]]} />);
        out.push(<T key="pipt" x={top[0] + 4} y={top[1] + 24} a="start" c={ink.muted}>pipette</T>);
        out.push(<L key="amp" plain close c={ink.warn} fill={ink.fill} sw={1.6} p={[[ax, cy - 62], [ax, cy - 30], [ax + 26, cy - 46]]} />);
        out.push(<T key="ampt" x={ax + 32} y={cy - 50} a="start" c={ink.warn}>hold V</T>);
        out.push(<T key="ampt2" x={ax + 32} y={cy - 36} a="start" c={ink.warn}>read I</T>);
        out.push(<L key="ramp" plain c={ink.text} sw={1.8} p={[[ax - 10, cy + 30], [E - 8, cy + 4]]} />);
        out.push(<T key="rampt" x={E - 6} y={cy + 46} a="end" c={ink.text}>command V: a slow ramp</T>);
        return out;
      }}
    </Canvas>
    <Plot label={`Steady current against voltage, interneuron model: it rises from zero at rest, reaches a local peak, the knee, of ${fixed(kn.current, 3)} microamperes per square centimetre at ${fixed(kn.voltage, 1)} millivolts, then falls steeply as sodium's steady current grows.`}
      height={180} xlo={-75} xhi={-52} ylo={wLo} yhi={wHi} xticks={[-75, -65, -60, -55]} yticks={[wLo, 0, 0.5]} fmty={v => fixed(v, 1)} xname="V (mV)" yname="steady current, interneuron (µA/cm²)"
      draw={(x, y, f) => [
        <L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[f.left, y(0)], [f.right, y(0)]]} />,
        <L key="c" plain c={ink.text} sw={2} p={W.map(([v, i]) => [x(v), y(i)])} />,
        <C key="k" x={x(kn.voltage)} y={y(kn.current)} r={3.5} c={ink.warn} fill={ink.warn} />,
        <T key="kt" x={x(kn.voltage) - 8} y={y(kn.current) - 8} a="end" c={ink.warn}>{`knee ${fixed(kn.current, 3)} µA/cm²`}</T>,
      ]} />
    <Plot label="Steady current against voltage, squid set: it rises all the way, with no knee." height={170} xlo={-75} xhi={-50} ylo={sLo} yhi={sHi} xticks={[-75, -65, -55, -50]} yticks={[0, sHi / 2, sHi]} xname="V (mV)" yname="steady current, squid set (µA/cm²)"
      draw={(x, y, f) => [<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[f.left, y(0)], [f.right, y(0)]]} />,
        <L key="c" plain c={ink.text} sw={2} p={S.map(([v, i]) => [x(v), y(i)])} />,
        <T key="nk" x={x(-70)} y={y(0.7 * sHi)} a="start" c={ink.muted}>no knee</T>]} />
  </Figure>;
}

/* ---------------------------------------------------------------- rate curves, two membranes */

const MODEL = { S: firing.models.S, W: firing.models.W };
export function StartFigure() {
  const S = MODEL.S, W = MODEL.W;
  return <Figure id="start">
    <Plot label="Rate against steady current, squid set at 6.3 degrees, each current a step from rest: zero up to about 6.3 microamperes per square centimetre, then a jump to over 50 hertz." height={170} xlo={0} xhi={40} ylo={0} yhi={130} xticks={[0, 10, 20, 30, 40]} yticks={[0, 50, 100]} xname="I_inj (µA/cm²)" yname="rate, squid set (Hz)"
      draw={(x, y) => [<L key="r" plain c={ink.text} sw={2} p={path(S.I, S.rate[0], x, y)} />, ...S.I.map((v, i) => <C key={i} x={x(v)} y={y(S.rate[0][i])} r={1.6} c={ink.text} fill={ink.text} />)]} />
    <Plot label="Rate against steady current, interneuron model, each current a step from rest: zero below about 0.17 microamperes per square centimetre, then rising from a few hertz." height={170} xlo={0} xhi={3} ylo={0} yhi={160} xticks={[0, 1, 2, 3]} yticks={[0, 50, 100, 150]} xname="I_inj (µA/cm²)" yname="rate, interneuron (Hz)"
      draw={(x, y) => [<L key="r" plain c={ink.text} sw={2} p={path(W.I, W.rate[0], x, y)} />, ...W.I.map((v, i) => <C key={i} x={x(v)} y={y(W.rate[0][i])} r={1.6} c={ink.text} fill={ink.text} />)]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D8 the shunt in a firing cell */

export function ShuntTracesFigure() {
  const M = useMemo(() => interneuron(), []);
  const I = 2.0, gc = 1.4 * M.gL;
  const runs = useMemo(() => [simulate(M, { drive: () => I, T: 120, dt: 0.01, every: 1 }), simulate(M, { drive: () => I, T: 120, dt: 0.01, every: 1, gc })], [M, gc]);
  const v0 = runs[1].V[0];
  const shuntI = runs[1].V.map(v => gc * (v - v0));
  const between = shuntI.filter((s, i) => runs[1].t[i] > 20 && runs[1].V[i] < -40);
  const sLo = Math.min(...between), sHi = Math.max(...between), sTop = Math.ceil(Math.max(...shuntI) + 0.5);
  return <Figure id="shunt-traces">
    <Plot label={`The interneuron model firing at a steady current of ${I} microamperes per square centimetre, without the shunt (${runs[0].spikes.length} spikes in 120 milliseconds) and with a shunt of 1.4 times the leak held at rest (${runs[1].spikes.length} spikes).`}
      height={170} xlo={0} xhi={120} ylo={-80} yhi={40} xticks={[0, 40, 80, 120]} yticks={[-65, -20, 0]} xname="time (ms)" yname="V (mV)" fit
      draw={(x, y) => [<L key="a" plain c={ink.neutral} sw={1.6} dash="5 3" p={path(runs[0].t, runs[0].V, x, y)} />, <L key="b" plain c={ink.Cl} sw={1.8} p={path(runs[1].t, runs[1].V, x, y)} />]} />
    <Plot label={`The current through the shunt during the same run, outward positive: between spikes it ramps up from ${fixed(sLo, 2)} (slightly inward, in the undershoot) to ${fixed(sHi, 2)} microamperes per square centimetre, with a brief peak during each spike.`} height={150} xlo={0} xhi={120} ylo={0} yhi={sTop} xticks={[0, 40, 80, 120]} yticks={[0, sTop]} xname="time (ms)" yname="shunt current (µA/cm²)"
      draw={(x, y) => [<L key="s" plain c={ink.Cl} sw={1.6} p={path(runs[1].t, shuntI, x, y)} />]} />
    <Key items={[{ name: 'without the shunt', c: ink.neutral, line: true, dash: '5 3' }, { name: 'with the shunt, 1.4 × g_L at rest', c: ink.Cl, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the shunt result */

export function ShuntFigure({ model }) {
  const m = MODEL[model], J = firing.judge[`${model}-steady`].shunts['1.4'];
  const shiftDial = J.forms.shift[1], divRate = J.forms.divide_rate[1];
  const xhi = model === 'S' ? 40 : 3, yhi = model === 'S' ? 130 : 160;
  const greys = [ink.text, '#b8b2a6', '#958f84', '#77716a'];
  const f0 = m.rate[0], F0 = v => { if (v <= m.I[0]) return 0; for (let i = 1; i < m.I.length; i += 1) if (v <= m.I[i]) { const a = (v - m.I[i - 1]) / (m.I[i] - m.I[i - 1]); return f0[i - 1] + a * (f0[i] - f0[i - 1]); } return NaN; };
  const name = model === 'S' ? 'squid set' : 'interneuron';
  return <Figure id={`shunt-${model}`}>
    <Plot label={`Rate against steady current for the ${name} with shunts of 0, 0.7, 1.4 and 2.8 times the leak: each curve lies to the right of the last. For the 1.4 shunt, the unshunted curve shifted right by ${fixed(shiftDial, 2)} microamperes per square centimetre lies close to it (${fixed(J.forms.shift[0], 1)} hertz root mean square); the unshunted curve divided by ${fixed(divRate, 2)} lies further off (${fixed(J.forms.divide_rate[0], 1)} hertz).`}
      height={190} xlo={0} xhi={xhi} ylo={0} yhi={yhi} xticks={model === 'S' ? [0, 10, 20, 30, 40] : [0, 1, 2, 3]} yticks={model === 'S' ? [0, 50, 100] : [0, 50, 100, 150]} xname="I_inj (µA/cm²)" yname={`rate, ${name} (Hz)`}
      draw={(x, y) => [
        ...m.rate.map((r, j) => <L key={`r${j}`} plain c={greys[j]} sw={j === 2 ? 2.4 : 1.6} p={path(m.I, r, x, y)} />),
        <L key="sh" plain c={ink.hinder} sw={2} dash="5 3" p={m.I.map(v => [v, F0(v - shiftDial)]).filter(([, r]) => !Number.isNaN(r)).map(([v, r]) => [x(v), y(r)])} />,
        <L key="dv" plain c={ink.help} sw={2} dash="2 3" p={path(m.I, f0.map(r => r / divRate), x, y)} />,
      ]} />
    <Key items={[{ name: 'shunt 0, 0.7, 1.4, 2.8 × g_L (light to dark)', c: ink.text, line: true }, { name: `best shift, 1.4 × g_L: ${fixed(shiftDial, 2)} µA/cm²`, c: ink.hinder, line: true, dash: '5 3' }, { name: `best division of the rate, 1.4 × g_L: ÷ ${fixed(divRate, 2)}`, c: ink.help, line: true, dash: '2 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- adaptation as an add-on */

export function AdaptFigure() {
  const p = D.adapt_plain, a = D.adapt_adapting, times = a.spike_times_at_2.filter(t => t <= 300);
  return <Figure id="adapt">
    <Plot label={`Spike times of the example integrator with adaptation at a steady current of 2 microamperes per square centimetre, first 300 milliseconds: the intervals lengthen from ${fixed(times[1] - times[0], 1)} milliseconds.`} height={110}
      xlo={0} xhi={300} ylo={0} yhi={1} xticks={[0, 100, 200, 300]} yticks={[]} xname="time (ms)" yname="spikes at 2 µA/cm² (adapting)"
      draw={(x, y) => times.map((t, i) => <L key={i} plain c={ink.text} sw={1.6} p={[[x(t), y(0.15)], [x(t), y(0.85)]]} />)} />
    <Plot label="Rate against current for the example integrator, plain and with adaptation: the adapting curve is lower and its slope at high current is smaller." height={170} xlo={0} xhi={4} ylo={0} yhi={180} xticks={[0, 1, 2, 3, 4]} yticks={[0, 50, 100, 150]} xname="I_inj (µA/cm²)" yname="rate (Hz)"
      draw={(x, y) => [<L key="p" plain c={ink.text} sw={2} p={path(p.I, p.rate, x, y)} />, <L key="a" plain c={ink.Na} sw={2} dash="5 3" p={path(a.I, a.rate, x, y)} />]} />
    <Key items={[{ name: 'plain integrator', c: ink.text, line: true }, { name: `with adaptation: ΔI_adapt ${D.adapt_settings.jump} µA/cm², τ_adapt ${D.adapt_settings.tau} ms`, c: ink.Na, line: true, dash: '5 3' }]} />
  </Figure>;
}
