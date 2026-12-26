import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc } from './PsyShared.jsx';
import { Phi, aimLevel, mu, z } from '../../../data/psychophysics-model.js';
import { results } from '../../../data/psychophysics-results.js';

/* Drawings for Psychophysics and Signal Detection for Neural Engineering.
 * Neutral is the blank spoon, blue the salted spoon, amber her line (her willingness), salmon a
 * false alarm or a false claim. Every label has a line of its own or is clamped inside the drawing;
 * no line, bar or axis is drawn at the height of a label. */

/** A share as the page prints it: three places, no leading zero. */
export const acc = v => (Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));
const density = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

/* ------------------------------------------------ 0. spoons become four counts */

/* Twelve invented spoons: S salted, B blank, and her answer. */
const SPOONS = [['S', 'Y'], ['B', 'N'], ['B', 'Y'], ['S', 'Y'], ['S', 'N'], ['B', 'N'], ['S', 'Y'], ['B', 'N'], ['B', 'N'], ['S', 'N'], ['B', 'Y'], ['S', 'Y']];
const outcome = ([s, a]) => (s === 'S' ? (a === 'Y' ? 'hit' : 'miss') : (a === 'Y' ? 'false alarm' : 'correct rejection'));
const outcomeInk = { hit: ink.salted, miss: ink.muted, 'false alarm': ink.warn, 'correct rejection': ink.blank };

export function TrialsFigure() {
  const count = name => SPOONS.filter(s => outcome(s) === name).length;
  return <Figure id="psy-trials">
    <Key items={[{ name: 'a salted spoon', shape: 'circle', c: ink.salted }, { name: 'a blank spoon', shape: 'circle', c: ink.blank, hollow: true }]} />
    <Canvas label={`Twelve spoons in a row, six salted and six blank, with her answer under each. Counted into four cells: ${count('hit')} hits, ${count('miss')} misses, ${count('false alarm')} false alarms, ${count('correct rejection')} correct rejections.`} height={210} max={330}>
      {E => {
        const out = [], left = 12, right = E - 12, step = (right - left) / (SPOONS.length - 1);
        out.push(<T key="h1" x={4} y={11} a="start" c={ink.muted}>spoon, in the order tasted</T>);
        SPOONS.forEach((s, i) => {
          const x = left + i * step, o = outcome(s);
          out.push(<Mark key={`s${i}`} x={x} y={26} shape="circle" size={4.4} c={s[0] === 'S' ? ink.salted : ink.blank} hollow={s[0] === 'B'} />);
          out.push(<T key={`a${i}`} x={x} y={48} c={outcomeInk[o]} b>{s[1]}</T>);
        });
        out.push(<T key="h2" x={4} y={66} a="start" c={ink.muted}>her answer: Y “salty”, N “not salty”</T>);
        // the four cells
        const cx = [E / 2 - 2 - (E - 24) / 4, E / 2 + 2 + (E - 24) / 4], top = 96, h = 40;
        out.push(<T key="ch1" x={cx[0]} y={88} c={ink.muted}>she says Y</T>);
        out.push(<T key="ch2" x={cx[1]} y={88} c={ink.muted}>she says N</T>);
        [['hit', 'miss'], ['false alarm', 'correct rejection']].forEach((pair, row) => pair.forEach((name, col) => {
          const y0 = top + row * (h + 8);
          out.push(<T key={`n${name}`} x={cx[col]} y={y0 + 16} c={outcomeInk[name]}>{name === 'correct rejection' ? 'correct no' : name}</T>);
          out.push(<T key={`c${name}`} x={cx[col]} y={y0 + 31} c={ink.text} b>{`${count(name)} of 6`}</T>);
        }));
        // the cells are parted by a cross, which runs between the labels, never through them
        out.push(<L key="vx" plain c={ink.axis} sw={1.2} p={[[E / 2, top], [E / 2, top + 2 * h + 8]]} />);
        out.push(<L key="hx" plain c={ink.axis} sw={1.2} p={[[12, top + h + 4], [E - 12, top + h + 4]]} />);
        out.push(<T key="r1" x={4} y={top + 2 * h + 26} a="start" c={ink.muted}>upper: salted spoons; lower: blank</T>);
        return out;
      }}
    </Canvas>
    <p className="psy-caption-note">“Correct no” is a correct rejection. Without the blank spoons the bottom row would not exist.</p>
  </Figure>;
}

/* ------------------------------------------------ 1. two spreads and a line */

export function SpreadsCanvas({ mean = 1, c = 0.5, sig = 1, fit = false, label }) {
  const line = c + mean / 2;
  const hiX = Math.max(4.9, mean + 3.2 * sig);
  const xs = Array.from({ length: 161 }, (_, i) => -3.5 + i * (hiX + 3.5) / 160);
  const peak = Math.max(density(0, 0, 1), density(mean, mean, sig));
  return <Canvas label={label ?? `Two bell curves of sensation: blank spoons centred at 0, salted spoons centred at ${mean.toFixed(2)} with width ${sig.toFixed(2)}. Her line stands at ${line.toFixed(2)}. Right of it she says salty: the blue area is the hit share ${acc(1 - Phi((line - mean) / sig))}, the salmon area the false-alarm share ${acc(1 - Phi(line))}.`} height={192} fit={fit} max={330}>
    {E => {
      const out = [], left = 8, right = E - 8, top = 52, bottom = 152, lo = -3.5, hi = hiX;
      const px = v => left + (right - left) * (v - lo) / (hi - lo), py = d => bottom - (bottom - top) * d / peak;
      const lineX = px(Math.max(lo, Math.min(hi, line)));
      const area = (m, s, colour, key) => {
        const pts = xs.filter(x => x >= line).map(x => [px(x), py(density(x, m, s))]);
        if (pts.length > 1) out.push(<L key={key} plain close c="none" fill={colour} o={0.32} p={[[pts[0][0], bottom], ...pts, [pts[pts.length - 1][0], bottom]]} />);
      };
      area(0, 1, ink.warn, 'fa');
      area(mean, sig, ink.salted, 'hit');
      out.push(<L key="blank" plain c={ink.blank} sw={1.8} p={xs.map(x => [px(x), py(density(x, 0, 1))])} />);
      out.push(<L key="salted" plain c={ink.salted} sw={1.8} p={xs.map(x => [px(x), py(density(x, mean, sig))])} />);
      out.push(<L key="axis" plain c={ink.axis} sw={1.3} p={[[left, bottom], [right, bottom]]} />);
      out.push(<L key="line" plain c={ink.line} sw={2} p={[[lineX, top - 8], [lineX, bottom]]} />);
      out.push(<Tc key="lt" x={lineX} y={36} c={ink.line} lo={2} hi={E - 2}>her line</Tc>);
      out.push(<Tc key="bl" x={px(0)} y={12} c={ink.blank} lo={2} hi={E - 2}>blank spoons</Tc>);
      out.push(<Tc key="sl" x={px(mean)} y={24} c={ink.salted} lo={2} hi={E - 2}>salted spoons</Tc>);
      (hi > 6.2 ? [-2, 0, 2, 4, 6] : [-2, 0, 2, 4]).forEach(v => {
        out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), bottom], [px(v), bottom + 3.4]]} />);
        out.push(<Tc key={`t${v}`} x={px(v)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{String(v).replace('-', '−')}</Tc>);
      });
      out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>sensation (blank widths)</T>);
      return out;
    }}
  </Canvas>;
}

export function SpreadsFigure() {
  return <Figure id="psy-spreads">
    <Key items={[
      { name: 'blank spoons', line: true, c: ink.blank }, { name: 'salted spoons', line: true, c: ink.salted },
      { name: 'her line', line: true, c: ink.line },
      { name: 'false alarms: blank, right of the line', shape: 'square', c: ink.warn },
      { name: 'hits: salted, right of the line', shape: 'square', c: ink.salted },
    ]} />
    <SpreadsCanvas mean={1} c={0.5} sig={1} />
  </Figure>;
}

/* ------------------------------------------------ 2. claims in two conditions */

export const ARMS = [
  ['yes share', 'the yes share'], ['percent correct', 'percent correct'], ['hits minus false alarms', 'hits minus false alarms'],
  ['guess-corrected yes share', 'guess-corrected yes share'], ["d'", 'd′'], ['counted rating area', 'counted rating area'],
  ['fitted rating area', 'fitted rating area'], ['two spoons, same spoons', 'two spoons (same spoons)'], ['two spoons, same answers', 'two spoons (same answers)'],
];
export const cellOf = (sig, lapse, spoons, cond) => results.a.find(r => r.sig === sig && r.p_lapse === lapse && r.spoons === spoons && r.condition.startsWith(cond));

function ClaimPanel({ cond, title }) {
  const row = cellOf(1.0, 0.0, 400, cond), pitch = 25, top = 30;
  const height = top + ARMS.length * pitch + 38;
  return <Canvas label={`${title}. Share of 200,000 pairs of sessions in which each measure claims that her sense improved, 400 spoons a session, equal spreads: ${ARMS.map(([k, name]) => `${name} ${acc(row.arms[k].share)}`).join(', ')}. A fair test claims in 5 of 100.`} height={height} max={330}>
    {E => {
      const out = [], left = 8, right = E - 10, px = v => left + (right - left) * v, bottom = top + ARMS.length * pitch;
      out.push(<T key="ti" x={4} y={12} a="start" c={ink.text}>{title}</T>);
            ARMS.forEach(([k, name], i) => {
        const y = top + i * pitch, a = row.arms[k];
        const false_ = cond !== 'C3' && a.share > 0.07, colour = false_ ? ink.warn : ink.salted;
        out.push(<T key={`n${k}`} x={4} y={y + 6} a="start" c={ink.neutral}>{`${name}  ${acc(a.share)}`}</T>);
        out.push(<L key={`g${k}`} plain c={ink.axis} sw={1} p={[[px(0), y + 15], [px(1), y + 15]]} />);
        out.push(<L key={`f${k}`} plain c={ink.line} dash="2 2" sw={1.3} p={[[px(0.05), y + 10], [px(0.05), y + 20]]} />);
        out.push(<L key={`i${k}`} plain c={colour} sw={2.2} p={[[px(a.low), y + 15], [px(a.high), y + 15]]} />);
        out.push(<Mark key={`m${k}`} x={px(a.share)} y={y + 15} shape="circle" size={3.2} c={colour} />);
      });
      [0, 0.5, 1].forEach(v => {
        out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), bottom + 2], [px(v), bottom + 5.4]]} />);
        out.push(<Tc key={`t${v}`} x={px(v)} y={bottom + 16} c={ink.axis} lo={1} hi={E - 1}>{v === 0 ? '0' : v === 1 ? '1' : '.5'}</Tc>);
      });
      out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>share of pairs that claim</T>);
      return out;
    }}
  </Canvas>;
}

export function ClaimsFigure() {
  return <Figure id="psy-claims">
    <Key items={[{ name: 'claims a change that did not happen, more often than .07', shape: 'circle', c: ink.warn }, { name: 'any other share', shape: 'circle', c: ink.salted }, { name: '5 in 100', line: true, c: ink.line, dash: '3 3' }]} />
    <ClaimPanel cond="C1" title="only her willingness moved" />
    <ClaimPanel cond="C3" title="her sense rose and she grew cautious" />
    <p className="psy-caption-note">Each bar is a 95% interval over 200,000 pairs (ten seeds of 20,000); in most rows it is narrower than the dot. In the upper panel every dot right of the dashed line is a false claim, salmon where it passes .07; in the lower panel every claim is true, and a dot near 0 is a change missed.</p>
  </Figure>;
}

/* ------------------------------------------------ 3. her ROC and its z-ROC */

export function RocFigure() {
  const worlds = [{ sig: 1.0, dash: undefined, name: 'equal spreads' }, { sig: 1.25, dash: '5 4', name: 'salted spread 1.25 wide' }];
  const cuts = [-1, -0.5, 0, 0.5, 1];
  const points = (sig, line) => cuts.map(k => [1 - Phi(line + k), 1 - Phi((line + k - 1) / sig)]);
  const weekShape = ['circle', 'square'];
  return <Figure id="psy-roc">
    <Key items={[
      { name: 'equal spreads', line: true, c: ink.salted }, { name: 'salted spread 1.25 wide', line: true, c: ink.salted, dash: '5 4' },
      { name: 'her five sureness cuts, line at 1.0', shape: 'circle', c: ink.line }, { name: 'the same cuts, line at 0.5', shape: 'square', c: ink.line, hollow: true },
    ]} />
    <Canvas label="Left: her ROC, the hit share against the false-alarm share as her line moves, for equal spreads and for a salted spread 1.25 wide, with the five points her sureness cuts give in each of two weeks. All points of one world lie on one curve, whichever week. Right: the same on z axes, where each curve becomes a straight line, of slope 1 for equal spreads and 0.8 for the wider salted spread." height={E => (E >= 300 ? 0.5 * E + 34 : 2 * E + 30)} max={420}>
      {E => {
        const out = [], two = E >= 300, size = two ? E / 2 - 26 : E - 40;
        const panels = [{ x0: 30, y0: 20, kind: 'roc' }, { x0: two ? E / 2 + 22 : 30, y0: two ? 20 : size + 64, kind: 'z' }];
        panels.forEach(({ x0, y0, kind }) => {
          const lo = kind === 'roc' ? 0 : -3, hi = kind === 'roc' ? 1 : 3;
          const px = v => x0 + size * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo), py = v => y0 + size - size * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo);
          out.push(<R key={`f${kind}`} x={x0} y={y0} w={size} h={size} c={ink.axis} sw={1.1} r={0} />);
          out.push(<T key={`yl${kind}`} x={x0} y={y0 - 7} a="start" c={ink.muted}>{kind === 'roc' ? 'hit share' : 'z(hit share)'}</T>);
          out.push(<T key={`xl${kind}`} x={x0 + size} y={y0 + size + 26} a="end" c={ink.muted}>{kind === 'roc' ? 'false-alarm share' : 'z(false-alarm share)'}</T>);
          (kind === 'roc' ? [0, 0.5, 1] : [-2, 0, 2]).forEach((v, i) => {
            const label = v === 0.5 ? '.5' : String(v).replace('-', '−');
            out.push(<L key={`xk${kind}${i}`} plain c={ink.axis} sw={1.1} p={[[px(v), y0 + size], [px(v), y0 + size + 3.4]]} />);
            out.push(<Tc key={`xt${kind}${i}`} x={px(v)} y={y0 + size + 14} c={ink.axis} lo={x0 - 12} hi={Math.min(E - 1, x0 + size + 12)}>{label}</Tc>);
            out.push(<L key={`yk${kind}${i}`} plain c={ink.axis} sw={1.1} p={[[x0 - 3.4, py(v)], [x0, py(v)]]} />);
            out.push(<T key={`yt${kind}${i}`} x={x0 - 5} y={py(v) + 3.4} a="end" c={ink.axis}>{label}</T>);
          });
          out.push(<L key={`chance${kind}`} plain c={ink.axis} dash="2 3" sw={1} p={kind === 'roc' ? [[px(0), py(0)], [px(1), py(1)]] : [[px(lo), py(lo)], [px(hi), py(hi)]]} />);
          worlds.forEach(w => {
            const pts = [];
            for (let line = -3; line <= 4; line += 0.05) {
              const f = 1 - Phi(line), h = 1 - Phi((line - 1) / w.sig);
              const [u, v] = kind === 'roc' ? [f, h] : [z(f), z(h)];
              if (u >= lo && u <= hi && v >= lo && v <= hi) pts.push([px(u), py(v)]);
            }
            out.push(<L key={`c${kind}${w.sig}`} plain c={ink.salted} sw={1.8} dash={w.dash} p={pts} />);
            [[0.5, 1], [1.0, 0]].forEach(([line, k]) => points(w.sig, line).forEach(([f, h], j) => {
              const [u, v] = kind === 'roc' ? [f, h] : [z(f), z(h)];
              if (u < lo || u > hi || v < lo || v > hi) return;
              const [x, y] = [px(u), py(v)];
              out.push(<Mark key={`p${kind}${w.sig}${k}${j}`} x={x} y={y} shape={weekShape[k]} size={k === 1 ? 3.8 : 2} c={ink.line} hollow={k === 1} />);
            }));
          });
        });
        return out;
      }}
    </Canvas>
    <p className="psy-caption-note">Both weeks’ points lie on one curve per world: her line moves the points along the curve, never off it. On z axes the equal-spread curve has slope 1, the wider salted spread slope 1/1.25 = 0.8. Exact curves of the model, no sampling.</p>
  </Figure>;
}

/* ------------------------------------------------ 4. psychometric functions */

export function PsychometricFigure() {
  const yes = (x, line) => 1 - Phi(line - mu(x)), two = x => Phi(mu(x) / Math.SQRT2);
  const x50a = aimLevel('yesno', 1.0), x50b = aimLevel('yesno', 0.5), x707 = aimLevel('two2', 1.0);
  return <Figure id="psy-psychometric">
    <Key items={[
      { name: 'yes/no, her line at 1.0', line: true, c: ink.line }, { name: 'yes/no, her line at 0.5', line: true, c: ink.line, dash: '5 4' },
      { name: 'two spoons, either week', line: true, c: ink.salted },
    ]} />
    <Canvas label={`Psychometric functions against the pinch from 0 to 2.5 g/L. Yes/no with her line at 1.0: 50% salty at ${x50a.toFixed(2)} g/L. With her line at 0.5 the whole curve moves left: 50% at ${x50b.toFixed(2)} g/L. It starts at her false-alarm share, not at 0. The two-spoon curve starts at one half, is the same in both weeks, and reaches 70.7% correct at ${x707.toFixed(3)} g/L.`} height={212} max={360}>
      {E => {
        const out = [], left = 30, right = E - 10, top = 50, bottom = 166, xmax = 2.5;
        const px = x => left + (right - left) * x / xmax, py = p => bottom - (bottom - top) * p;
        out.push(<L key="ax" plain c={ink.axis} sw={1.3} p={[[left, top - 4], [left, bottom], [right, bottom]]} />);
        [0, 0.5, 1].forEach(p => {
          out.push(<L key={`yk${p}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(p)], [left, py(p)]]} />);
          out.push(<T key={`yt${p}`} x={left - 6} y={py(p) + 3.4} a="end" c={ink.axis}>{p === 0.5 ? '.5' : String(p)}</T>);
        });
        [0, 1, 2].forEach(x => {
          out.push(<L key={`xk${x}`} plain c={ink.axis} sw={1.2} p={[[px(x), bottom], [px(x), bottom + 3.4]]} />);
          out.push(<Tc key={`xt${x}`} x={px(x)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{String(x)}</Tc>);
        });
        out.push(<T key="yl" x={4} y={12} a="start" c={ink.muted}>share “salty”, or share correct</T>);
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>pinch x (g/L)</T>);
        const xs = Array.from({ length: 101 }, (_, i) => i * xmax / 100);
        out.push(<L key="half" plain c={ink.axis} dash="2 3" sw={1} p={[[left, py(0.5)], [right, py(0.5)]]} />);
        out.push(<L key="ya" plain c={ink.line} sw={1.9} p={xs.map(x => [px(x), py(yes(x, 1.0))])} />);
        out.push(<L key="yb" plain c={ink.line} sw={1.9} dash="5 4" p={xs.map(x => [px(x), py(yes(x, 0.5))])} />);
        out.push(<L key="tw" plain c={ink.salted} sw={1.9} p={xs.map(x => [px(x), py(two(x))])} />);
        out.push(<Mark key="ma" x={px(x50a)} y={py(0.5)} shape="circle" size={3} c={ink.line} />);
        out.push(<Mark key="mb" x={px(x50b)} y={py(0.5)} shape="circle" size={3} c={ink.line} hollow />);
        out.push(<Mark key="mt" x={px(x707)} y={py(0.7071)} shape="diamond" size={3} c={ink.salted} />);
        out.push(<Tc key="la" x={px(x50b) - 3} y={30} a="start" c={ink.line} lo={2} hi={E - 2}>{`50 % at ${x50b.toFixed(2)} and ${x50a.toFixed(2)} g/L`}</Tc>);
        out.push(<L key="lla" plain c={ink.line} sw={1} dash="1 2" p={[[px(x50b), 34], [px(x50b), py(0.5) - 4]]} />);
        return out;
      }}
    </Canvas>
    <p className="psy-caption-note">The amber dot and ring mark 50% “salty” in each week; the blue diamond marks 70.7% correct with two spoons at {x707.toFixed(3)} g/L. Exact curves of the model, no lapses.</p>
  </Figure>;
}

/* ------------------------------------------------ 5. what moves a threshold */

export const SHORT = {
  'limits, rising (yes/no)': 'limits, rising (yes/no)', '1-up-1-down (yes/no)': '1-up-1-down (yes/no)',
  'levels, guess-corrected fit (yes/no)': 'guess-corrected fit (yes/no)', '1-up-2-down (two spoons)': '1-up-2-down (two spoons)',
  '1-up-3-down (two spoons)': '1-up-3-down (two spoons)', 'levels, interpolate (two spoons)': 'interpolate (two spoons)',
  'levels, fit without lapse (two spoons)': 'fit, no lapse (two spoons)', 'levels, fit with free lapse (two spoons)': 'fit, free lapse (two spoons)',
};
const pct = v => `${v >= 0.05 ? '+' : v <= -0.05 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;

export function LeakFigure({ spoons = 640 }) {
  const rows = results.b.filter(r => r.spoons === spoons), pitch = 34, top = 34;
  return <Figure id="psy-leak">
    <Key items={[{ name: 'moved by her willingness alone', shape: 'square', c: ink.warn }, { name: 'stayed within ±3%', shape: 'square', c: ink.salted }]} />
    <Canvas label={`How far each threshold moved when only her line moved from 1.0 to 0.5, at ${spoons} spoons: ${rows.map(r => `${SHORT[r.method]} ${pct(r.leak_pct)}, spread ±${r.halfwidth_pct.toFixed(1)}%`).join('; ')}.`} height={top + rows.length * pitch + 38} max={330}>
      {E => {
        const out = [], left = 8, right = E - 10, lo = -45, hi = 10, px = v => left + (right - left) * (v - lo) / (hi - lo), bottom = top + rows.length * pitch;
        out.push(<T key="ti" x={4} y={12} a="start" c={ink.text}>{`change of the threshold, ${spoons} spoons`}</T>);
        rows.forEach((r, i) => {
          const y = top + i * pitch, bad = Math.abs(r.leak_pct) > 3, colour = bad ? ink.warn : ink.salted;
          out.push(<T key={`n${i}`} x={4} y={y + 4} a="start" c={ink.neutral}>{SHORT[r.method]}</T>);
          out.push(<T key={`v${i}`} x={E - 4} y={y + 4} a="end" c={colour}>{pct(r.leak_pct)}</T>);
          out.push(<L key={`z${i}`} plain c={ink.axis} sw={1.2} p={[[px(0), y + 8], [px(0), y + 22]]} />);
          const x1 = px(Math.min(0, r.leak_pct)), x2 = px(Math.max(0, r.leak_pct));
          out.push(<R key={`b${i}`} x={x1} y={y + 11} w={Math.max(1.5, x2 - x1)} h={8} c={colour} fill={colour} o={0.6} sw={1} r={1} />);
        });
        [-40, -20, 0].forEach(v => {
          out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), bottom + 2], [px(v), bottom + 5.4]]} />);
          out.push(<Tc key={`t${v}`} x={px(v)} y={bottom + 16} c={ink.axis} lo={1} hi={E - 1}>{`${String(v).replace('-', '−')}%`}</Tc>);
        });
        out.push(<T key="xl" x={right} y={bottom + 29} a="end" c={ink.muted}>line 1.0 → 0.5, nothing else changed</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
