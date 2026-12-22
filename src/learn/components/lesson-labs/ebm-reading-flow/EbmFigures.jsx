import { useMemo } from 'react';
import { C, Canvas, Figure, Heat, Key, L, Pixels, T, Table, Waiting, ink, num, useSaved } from './EbmShared.jsx';

/* Static drawings of the energy-based models lesson.
 * Colours: data cyan; energies amber; the model's density and samples violet; noise neutral. */

export function box(x0, x1, y0, y1, left, right, top, bottom) {
  return { X: v => left + (v - x0) / (x1 - x0) * (right - left), Y: v => bottom - (v - y0) / (y1 - y0) * (bottom - top), left, right, top, bottom };
}
export function Axis({ b, ticks, y = b.bottom, label, c = ink.muted, name = t => num(t) }) {
  return <g>
    <L plain c={ink.axis} sw={1} p={[[b.left, y], [b.right, y]]} />
    {ticks.map(t => <g key={t}><L plain c={ink.axis} sw={1} p={[[b.X(t), y], [b.X(t), y + 3]]} /><T x={b.X(t)} y={y + 14} c={c}>{name(t)}</T></g>)}
    {label && <T x={b.right} y={y + 27} a="end" c={c}>{label}</T>}
  </g>;
}

/* ------------------------------------------------------------ section 5: what each rule learned */

const SHOWN = [['truth', 'true density', 'cyan'], ['exact', 'exact model term', 'violet'], ['short', '20 steps from noise', 'violet'],
  ['stay', 'kept, no restarts', 'violet'], ['score', 'score matching', 'violet'], ['nce', 'noise-contrastive', 'violet']];
export function RulesFigure() {
  const { data, error } = useSaved('plane_energies.json');
  if (!data) return <Waiting error={error} what="trained energies" />;
  const top = Math.max(...data.truth), share = key => data.rules[key].runs[data.rules[key].shown][1];
  return <Figure id="ebm-rules">
    <Canvas label={`Six density maps on the square from −3 to 3, on one brightness scale. The true density has a bright upper crescent and a dimmer lower one, 70 to 30. ${SHOWN.slice(1).map(([key, name]) => `${name}: the upper crescent holds ${share(key).toFixed(2)}`).join('; ')}.`} max={420} height={E => { const across = E >= 360 ? 3 : 2, size = (E - 1 - 8 * (across - 1)) / across; return 6 / across * (size + 34); }}>
      {E => { const across = E >= 360 ? 3 : 2, size = (E - 1 - 8 * (across - 1)) / across;
        return <g>{SHOWN.map(([key, name, tint], q) => { const x = 0.5 + q % across * (size + 8), y = 15 + Math.floor(q / across) * (size + 34); return <g key={key}>
          <T x={x + size / 2} y={y - 4} c={ink.text}>{name}</T>
          <Heat x={x} y={y} size={size} up values={key === 'truth' ? data.truth : data.rules[key].density} top={top} tint={tint} />
          <T x={x + size / 2} y={y + size + 12} c={ink.muted}>{`upper: ${(key === 'truth' ? 0.7 : share(key)).toFixed(2)}`}</T>
        </g>; })}</g>; }}
    </Canvas>
    <p className="ebm-caption-note">For each rule, the run with the middle KL divergence of the five. One brightness scale for all maps; anything denser than the highest point of the true density is drawn at full brightness. “Upper” is the share of the upper crescent.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: bars and stripes */

const SIDE = [0, 1, 2];
const BARS = (() => { const seen = new Map();
  for (let i = 0; i < 8; i += 1) { const bits = [(i >> 2) & 1, (i >> 1) & 1, i & 1];
    for (const cells of [SIDE.flatMap(r => SIDE.map(() => bits[r])), SIDE.flatMap(() => bits)]) seen.set(cells.join(''), cells); }
  return [...seen.values()]; })();
export function BarsFigure() {
  return <Figure id="ebm-bars">
    <Canvas label="The fourteen three by three patterns: all black, all white, six patterns whose rows are each entirely black or white, and six whose columns are." max={420} height={E => (E >= 380 ? 62 : 130)}>
      {E => { const across = E >= 380 ? 14 : 7, gap = across === 14 ? 30 : 34, cell = across === 14 ? 7.6 : 8.6, left = (E - gap * (across - 1) - 3 * cell) / 2;
        return <g>{BARS.map((cells, i) => <Pixels key={i} x={left + i % across * gap} y={14 + Math.floor(i / across) * 58} cell={cell} values={cells} />)}</g>; }}
    </Canvas>
  </Figure>;
}

const LINES = [['exact model term', ink.neutral, '6 4'], ['CD-1', ink.param, undefined], ['persistent, 1 step', ink.computed, undefined], ['persistent, 1 step, rate falls to 0', ink.computed, '3 3']];
export function BarsLossFigure() {
  const { data, error } = useSaved('bars_rbm.json');
  const curves = useMemo(() => data && LINES.map(([name]) => ['loss', 'error'].map(part => {
    const runs = data.runs[name][part];
    return runs[0].map((_, i) => { const at = runs.map(r => r[i]); return [i * data.every / 1000, at.reduce((a, v) => a + v, 0) / at.length, Math.min(...at), Math.max(...at)]; });
  })), [data]);
  if (!curves) return <Waiting error={error} what="training curves" />;
  return <Figure id="ebm-bars-loss">
    <Canvas label={`Two panels against updates from 0 to 20,000. Upper: exact loss in nats, all starting at 6.24. The exact rule falls to ${num(curves[0][0].at(-1)[1], 2)}; CD-1 levels off near ${num(curves[1][0].at(-1)[1], 2)}; one-step persistent chains fall below 4 and climb back to ${num(curves[2][0].at(-1)[1], 2)}; with a falling learning rate they come down again to ${num(curves[3][0].at(-1)[1], 2)}. Lower: the rebuilding error of all four falls from 2.25 to almost zero and stays there.`} max={400} height={328}>
      {E => { const p = box(0, 20, 2.4, 9.2, 30, E - 10, 22, 172), q = box(0, 20, 0, 2.4, 30, E - 10, 228, 288);
        return <g>
          <T x={0} y={11} a="start" c={ink.text}>exact loss (nats)</T><T x={0} y={217} a="start" c={ink.text}>rebuilding error</T>
          {[3, 5, 7, 9].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[p.left, p.Y(v)], [p.right, p.Y(v)]]} /><T x={22.5} y={p.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {[0, 1, 2].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[q.left, q.Y(v)], [q.right, q.Y(v)]]} /><T x={22.5} y={q.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {curves.map(([loss], i) => <L key={`band${i}`} plain close c="none" sw={0} fill={LINES[i][1]} o={0.2} p={[...loss.map(r => [p.X(r[0]), p.Y(r[2])]), ...[...loss].reverse().map(r => [p.X(r[0]), p.Y(r[3])])]} />)}
          {curves.map(([loss, wrong], i) => <g key={i}><L plain c={LINES[i][1]} sw={2} dash={LINES[i][2]} p={loss.map(r => [p.X(r[0]), p.Y(r[1])])} /><L plain c={LINES[i][1]} sw={2} dash={LINES[i][2]} p={wrong.map(r => [q.X(r[0]), q.Y(r[1])])} /></g>)}
          <L plain c={ink.input} sw={1.4} p={[[p.left, p.Y(data.floor)], [p.right, p.Y(data.floor)]]} />
          <Axis b={p} ticks={[0, 5, 10, 15, 20]} /><Axis b={q} ticks={[0, 5, 10, 15, 20]} label="thousand updates" />
        </g>; }}
    </Canvas>
    <Key items={[...LINES.map(([name, c, dash]) => ({ name, line: true, c, dash })), { name: 'lowest possible loss, log 14', line: true, c: ink.input }]} />
    <p className="ebm-caption-note">Lines are means of five seeds; the shaded bands run from the lowest seed to the highest.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: one set of logits, two readings */

export function LogitsFigure() {
  const rows = [['picture A', [4, 1, 0]], ['picture B', [1, -2, -3]]];
  return <Figure id="ebm-logits">
    <Canvas label="Three logits for two pictures. Picture A has logits 4, 1, 0. Picture B has logits 1, −2, −3, each three lower. The softmax gives both the same class probabilities, 0.94, 0.05 and 0.02. The log of the summed exponentials gives 4.07 for A and 1.07 for B, so B has an energy 3 higher and is e cubed, about 20, times less probable as a picture." max={420} height={E => (E >= 380 ? 118 : 250)}>
      {E => { const wide = E >= 380;
        return <g>{rows.map(([name, logits], q) => { const x = wide ? q * E / 2 : (E - 200) / 2, y = wide ? 0 : q * 130, w = 200;
          const sum = logits.reduce((a, v) => a + Math.exp(v), 0);
          return <g key={name}>
            <T x={x + w / 2} y={y + 12} c={ink.text}>{name}</T>
            {logits.map((v, i) => <g key={i}><C x={x + 52 + i * 48} y={y + 32} r={12} c={ink.param} /><T x={x + 52 + i * 48} y={y + 35.6} c={ink.text}>{num(v)}</T></g>)}
            <L plain c={ink.line} p={[[x + 40, y + 46], [x + 40, y + 50], [x + 160, y + 50], [x + 160, y + 46]]} /><L c={ink.line} p={[[x + 60, y + 50], [x + 48, y + 66]]} /><L c={ink.line} p={[[x + 140, y + 50], [x + 152, y + 66]]} />
            <T x={x + 48} y={y + 79} c={ink.muted}>class given x</T><T x={x + 152} y={y + 79} c={ink.muted}>energy of x</T>
            <T x={x + 48} y={y + 94} c={ink.text}>{logits.map(v => (Math.exp(v) / sum).toFixed(2)).join(' ')}</T>
            <T x={x + 152} y={y + 94} c={ink.param}>{num(-Math.log(sum), 2)}</T>
          </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: chains on digit energies */

const ROWS = [['test digits', 'test digits, blurred'], ['classifier only, 10000', 'classifier only, 10,000 steps'], ['classifier+energy, 20', 'classifier + energy, 20 steps'], ['classifier+energy, 500', 'the same chains, 500 steps'], ['classifier+energy, 10000', 'the same chains, 10,000 steps']];
export function DigitChainsFigure() {
  const { data, error } = useSaved('digit_chains.json');
  if (!data) return <Waiting error={error} what="pictures" />;
  return <Figure id="ebm-digit-chains">
    <Canvas label="Five rows of 8 by 8 pictures. Blurred test digits. Chains on the energy read from an ordinary classifier after 10,000 steps: harsh noise with at most a hint of a stroke. Chains on the jointly trained network: rough strokes after 20 steps, digit-like shapes after 500 and after 10,000 steps." max={420} height={E => { const n = E >= 380 ? 10 : 6; return ROWS.length * ((E - 1 - 6 * (n - 1)) / n + 24); }}>
      {E => { const n = E >= 380 ? 10 : 6, size = (E - 1 - 6 * (n - 1)) / n;
        return <g>{ROWS.map(([key, name], q) => { const y = q * (size + 24); return <g key={key}><T x={0} y={y + 11} a="start" c={ink.text}>{name}</T>
          {data[key].slice(0, n).map((values, i) => <Pixels key={i} x={0.5 + i * (size + 6)} y={y + 16} cell={size / 8} values={values.map(v => (v + 1) / 2)} c={ink.axis} />)}</g>; })}</g>; }}
    </Canvas>
  </Figure>;
}
export { Table };
