import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './PsyShared.jsx';
import { line, smooth } from '../anatomy/index.js';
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

/* ------------------------------------------------ extra parts: boxes as paths, so labels can sit inside them */

const boxPath = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
const bell = (x0, w, y0, h, m, s, n = 40) => Array.from({ length: n + 1 }, (_, k) => { const t = -3 + 6 * k / n; return [x0 + w * (m + t * s + 3) / 7, y0 - h * Math.exp(-t * t / 2)]; });

/* ------------------------------------------------ 9. the observer as a chain */

/** Spoon, tongue and nerve with their wobble, the sensation as a number, her line, her answer. */
/* A spoon and a tongue, drawn as themselves (lesson-local; units, inside <Units>). */
const rd = v => Math.round(v * 100) / 100;
/** A soup spoon seen from above and a little to the side: an oval bowl with its rim and the soup in it,
 *  a narrow neck and a handle that widens to a rounded end.  The bowl's centre at (x, y), `r` its half-length. */
function Spoon({ x, y, r = 12, c, soup = true, reach = 3.6, rise = 0.55 }) {
  const ry = r * 0.48, hx = x + r * reach, hy = y - r * reach * rise * 0.5;
  const ux = (hx - x) / Math.hypot(hx - x, hy - y), uy = (hy - y) / Math.hypot(hx - x, hy - y), nx = -uy, ny = ux;
  const p = (t, w) => [x + r * 0.92 * ux + (hx - x - r * 0.92 * ux) * t + nx * w, y + r * 0.92 * uy + (hy - y - r * 0.92 * uy) * t + ny * w];
  const widths = [0.09, 0.06, 0.08, 0.13, 0.17, 0.18].map(v => v * r), ts = [0, 0.2, 0.45, 0.7, 0.9, 1];
  const upper = ts.map((t, i) => p(t, widths[i])), lower = ts.map((t, i) => p(t, -widths[i])).reverse();
  const handle = `${smooth(upper)}A${rd(widths[5])} ${rd(widths[5])} 0 0 0 ${rd(lower[0][0])} ${rd(lower[0][1])}${smooth(lower).replace(/^M[^C]*/, '')}Z`;
  const bowl = `M${rd(x + r)} ${rd(y)}a${rd(r)} ${rd(ry)} 0 1 0 ${rd(-2 * r)} 0a${rd(r)} ${rd(ry)} 0 1 0 ${rd(2 * r)} 0`;
  const rim = `M${rd(x + r * 0.82)} ${rd(y - ry * 0.12)}a${rd(r * 0.82)} ${rd(ry * 0.7)} 0 1 0 ${rd(-1.64 * r)} 0a${rd(r * 0.82)} ${rd(ry * 0.7)} 0 1 0 ${rd(1.64 * r)} 0`;
  return <g>
    <path d={handle} fill={ink.fill} stroke={c} {...line(1.3)} />
    <path d={bowl} fill={ink.fill} stroke={c} {...line(1.4)} />
    {soup && <path d={rim} fill={c} fillOpacity={0.28} stroke={c} strokeOpacity={0.6} {...line(0.8)} />}
    <path d={`M${rd(x - r * 0.5)} ${rd(y + ry * 0.55)}q${rd(r * 0.5)} ${rd(ry * 0.3)} ${rd(r)} 0`} fill="none" stroke={c} strokeOpacity={0.45} {...line(0.8)} />
  </g>;
}
/** A tongue seen from above, tip to the left at (x, y), `len` long: the midline groove, the bumps of its
 *  papillae, and a nerve leaving its root to the right, carrying a wobbly trace out to `x1`. */
function TongueAndNerve({ x, y, len = 34, x1, c, wobble }) {
  const w = len * 0.4, root = x + len;
  const side = [[root, y - w * 0.86], [x + len * 0.7, y - w * 1.0], [x + len * 0.38, y - w * 0.9], [x + len * 0.14, y - w * 0.7], [x + len * 0.03, y - w * 0.4]];
  const outline = `${smooth([...side, [x, y], ...side.map(([px, py]) => [px, 2 * y - py]).reverse()])}Q${rd(root + 4)} ${rd(y)} ${rd(root)} ${rd(y - w * 0.86)}`;
  // the V of large papillae near the root, at the back of the tongue
  const vee = `M${rd(root - len * 0.3)} ${rd(y - w * 0.62)}L${rd(root - len * 0.1)} ${rd(y)}L${rd(root - len * 0.3)} ${rd(y + w * 0.62)}`;
  const dots = [[0.18, -0.3], [0.3, 0.35], [0.42, -0.55], [0.48, 0.2], [0.56, 0.6], [0.6, -0.25], [0.34, -0.05], [0.24, 0.12]]
    .map(([u, v]) => { const px = x + len * u, py = y + w * v; return `M${rd(px + 0.8)} ${rd(py)}a0.8 0.8 0 1 0 -1.6 0a0.8 0.8 0 1 0 1.6 0`; }).join('');
  const nerve = smooth([[root - 2, y + 2], [root + 6, y + 4], [root + 14, y + 2], [x1, y]]);
  const trace = Array.from({ length: 41 }, (_, k) => [root + 4 + (x1 - root - 4) * k / 40, y - 6 + wobble(k)]);
  return <g>
    <path d={`${outline}Z`} fill={ink.fill} stroke={c} {...line(1.3)} />
    <path d={vee} fill="none" stroke={c} strokeOpacity={0.5} strokeDasharray="1 1.6" {...line(1.2)} />
    <path d={`M${rd(x + len * 0.16)} ${rd(y)}Q${rd(x + len * 0.45)} ${rd(y - 0.6)} ${rd(root - len * 0.1)} ${rd(y)}`} fill="none" stroke={c} strokeOpacity={0.55} {...line(0.8)} />
    <path d={dots} fill={c} fillOpacity={0.45} stroke="none" />
    <path d={nerve} fill="none" stroke={c} strokeOpacity={0.6} {...line(2.4)} />
    <path d={trace.map(([px, py], k) => `${k ? 'L' : 'M'}${rd(px)} ${rd(py)}`).join('')} fill="none" stroke={c} {...line(1.3)} />
  </g>;
}

export function ChainFigure() {
  const rows = [
    ['a spoon', 'salted or blank'],
    ['tongue and nerve', 'add a wobble'],
    ['a sensation', 'from one of two spreads'],
    ['her line', 'right of it: “salty”'],
    ['her answer', '“salty” or “not salty”'],
  ];
  const pitch = 40;
  return <Figure id="chain">
    <Canvas label="The taster as a chain, from top to bottom. A spoon of soup, salted or blank, goes to the tongue, drawn from above, and the taste nerve leaving its root, which add a wobble, drawn as a wavering trace along the nerve, even when the spoon is blank. What arrives is a sensation, one number drawn from one of two spreads: the blank spread around 0 and the salted spread further right. She compares it with her line; right of the line she says salty. The distance between the two spreads is d prime, her sense, set before the line; where the line stands is c, her willingness." max={300} height={rows.length * pitch + 8}>
      {E => {
        const out = [], ix = 6, iw = 70, tx = ix + iw + 12;
        rows.forEach(([name, note], i) => {
          const y0 = 4 + i * pitch, cy = y0 + 18;
          if (i === 0) {
            out.push(<Units key="sp"><Spoon x={ix + 17} y={cy + 1} r={13} c={ink.salted} reach={3.5} /></Units>);
          } else if (i === 1) {
            out.push(<Units key="nv"><TongueAndNerve x={ix} y={cy + 1} len={30} x1={ix + iw} c={ink.neutral} wobble={k => 3.2 * Math.sin(k * 1.3) * Math.sin(k * 0.37)} /></Units>);
          } else if (i === 2) {
            out.push(<L key="b0" plain c={ink.blank} sw={1.6} p={bell(ix, iw, cy + 10, 20, 0, 1)} />);
            out.push(<L key="b1" plain c={ink.salted} sw={1.6} p={bell(ix, iw, cy + 10, 20, 1.2, 1)} />);
            out.push(<C key="dot" x={ix + iw * (0.4 + 3) / 7} y={cy + 10} r={2.6} c={ink.text} fill={ink.text} sw={1} />);
          } else if (i === 3) {
            out.push(<L key="b0l" plain c={ink.blank} sw={1.2} p={bell(ix, iw, cy + 10, 20, 0, 1)} />);
            out.push(<L key="b1l" plain c={ink.salted} sw={1.2} p={bell(ix, iw, cy + 10, 20, 1.2, 1)} />);
            const lx = ix + iw * (1.0 + 3) / 7;
            out.push(<L key="ln" plain c={ink.line} sw={2.2} p={[[lx, cy - 12], [lx, cy + 12]]} />);
          } else {
            out.push(<L key="ans" plain c={ink.neutral} sw={1.4} p={boxPath(ix + 8, cy - 9, 54, 18)} />);
            out.push(<T key="anst" x={ix + 35} y={cy + 4} c={ink.text}>salty?</T>);
          }
          if (i < rows.length - 1) out.push(<L key={`ar${i}`} c={ink.rule} sw={1.2} head={4} p={[[ix + iw / 2, y0 + 31], [ix + iw / 2, y0 + 40]]} />);
          out.push(<T key={`n${i}`} x={tx} y={y0 + 15} a="start" c={ink.text} b>{name}</T>);
          out.push(<T key={`d${i}`} x={tx} y={y0 + 28} a="start" c={ink.muted}>{note}</T>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the blank spread', line: true, c: ink.blank },
      { name: 'the salted spread: its distance from the blank one is d′, her sense', line: true, c: ink.salted },
      { name: 'her line: where it stands is c, her willingness, measured from the point halfway between the two spreads', line: true, c: ink.line },
    ]} />
    <p className="psy-caption-note">Notice where each number lives: d′ is fixed before the line, by the spoon and the wobble, while c is the one part she can change without her tongue changing. A schematic of the page’s model: the spoon and the tongue are drawn as themselves, one nerve drawn for the taste nerves, the wobble as a trace along the nerve, not a recording.</p>
  </Figure>;
}

/* ------------------------------------------------ 10. trial timelines */

/** One trial template: its intervals as boxes along time, the question, and what she answers. */
function Template({ out, k, y0, E, title, boxes, ask, answer, note, spoons = false }) {
  const bw = Math.max(boxes.length === 1 ? 108 : 52, ...boxes.map(([l]) => l.length * 6.2 + 10)), gap = 6, below = spoons ? 13 : 0;
  out.push(<T key={`${k}t`} x={2} y={y0 + 10} a="start" c={ink.text} b>{title}</T>);
  boxes.forEach(([label, c], i) => {
    const x = 4 + i * (bw + gap);
    if (spoons) {
      // a spoon drawn in the place of the interval, its label underneath
      out.push(<Units key={`${k}s${i}`}><Spoon x={x + bw / 2 - 12} y={y0 + 29} r={9} c={c} reach={3.2} /></Units>);
      out.push(<T key={`${k}l${i}`} x={x + bw / 2} y={y0 + 49} c={c}>{label}</T>);
      return;
    }
    out.push(<L key={`${k}b${i}`} plain c={c} sw={1.6} p={boxPath(x, y0 + 17, bw, 20)} />);
    out.push(<T key={`${k}l${i}`} x={x + bw / 2} y={y0 + 31} c={c}>{label}</T>);
  });
  const xe = 4 + boxes.length * (bw + gap);
  out.push(<L key={`${k}a`} c={ink.rule} sw={1.2} head={4} p={[[xe, y0 + 27], [xe + 12, y0 + 27]]} />);
  out.push(<T key={`${k}q`} x={xe + 16} y={y0 + 31} a="start" c={ink.line}>{ask}</T>);
  out.push(<T key={`${k}r`} x={2} y={y0 + 51 + below} a="start" c={ink.neutral}>{answer}</T>);
  if (note) out.push(<T key={`${k}n`} x={2} y={y0 + 64 + below} a="start" c={ink.warn}>{note}</T>);
}

const TEMPLATES = {
  soup: [
    { title: 'yes/no: one spoon', boxes: [['salted or blank', ink.salted]], ask: 'salty?', answer: 'answer: yes or no', spoons: true },
    { title: 'two spoons: one salted', boxes: [['spoon 1', ink.neutral], ['spoon 2', ink.neutral]], ask: 'which saltier?', answer: 'answer: 1 or 2; order by coin', note: 'a lean to spoon 1 enters here', spoons: true },
  ],
  designs: [
    { title: 'rats, yes/no (Chandra 2021)', boxes: [['stimulus or none', ink.salted]], ask: 'withdraw?', answer: 'withdrawal = yes; none = no' },
    { title: 'monkeys, two intervals (Kim 2015)', boxes: [['interval 1', ink.neutral], ['interval 2', ink.neutral]], ask: 'which?', answer: 'answer: the interval with it' },
  ],
};

/** The two task templates as trial timelines; `which` picks the soup or the two published designs. */
export function TimelinesFigure({ which = 'soup' }) {
  const rows = TEMPLATES[which], h = r => (r.note ? 72 : 60) + (r.spoons ? 13 : 0);
  const label = which === 'soup'
    ? 'Two trial timelines, each spoon drawn as a spoon. Yes/no: one spoon, salted or blank, then the question salty?, answered yes or no; her willingness decides how faint a sensation earns a yes. Two spoons: spoon 1 then spoon 2, one of them salted, in an order set by a coin, then the question which was saltier?, answered 1 or 2. There is no yes to be willing about; the only place a bias can enter is a lean towards spoon 1.'
    : 'The two published designs on the same templates. Rats, yes/no: on each trial a stimulus or none, and the rat withdraws from the nose-poke to say yes. Monkeys, two intervals: one of two intervals holds the stimulus, and the monkey indicates which.';
  return <Figure id={`timelines-${which}`}>
    <Canvas label={label} max={300} height={rows.reduce((s, r) => s + h(r), 0) + 4}>
      {E => {
        const out = [];
        let y = 2;
        rows.forEach((r, i) => { Template({ out, k: `r${i}`, y0: y, E, ...r }); y += h(r); });
        return out;
      }}
    </Canvas>
    <p className="psy-caption-note">{which === 'soup'
      ? 'Notice that her line, the willingness of section 2, has a place only in the top timeline: the bottom one asks a question with no “yes” in it. The salmon note is the condition of the result below.'
      : 'Notice that the rat’s task is the top template and the monkey’s the bottom one, so the two thresholds belong to different tasks. Wording from the papers as quoted above [source: Chandra et al. 2021; Kim et al. 2015; animal].'}</p>
  </Figure>;
}

/* ------------------------------------------------ 11 (extra). six sureness steps cut on the sensation axis */

/** The two spreads of week one with her five cuts: her line and 0.5 and 1 widths either side; six steps between them. */
export function StepsFigure() {
  const line = 1.0, cuts = [-1, -0.5, 0, 0.5, 1].map(d => line + d), lo = -3, hi = 4.5;
  return <Figure id="steps">
    <Canvas label={`The two spreads of her first week, blank around 0 and salted around 1, on one axis of sensation. Five cuts stand at ${cuts.join(', ')} widths: her line at ${line} and 0.5 and 1 widths either side of it. They divide the axis into six sureness steps, numbered 1, sure it is not salty, at the left, to 6, sure it is salty, at the right. When her line moves, all five cuts move with it.`} max={300} height={134}>
      {E => {
        const out = [], left = 6, right = E - 6, x = v => left + (right - left) * (v - lo) / (hi - lo), base = 70;
        const curve = (m, c) => out.push(<L key={`b${m}`} plain c={c} sw={1.8} p={Array.from({ length: 81 }, (_, k) => { const v = lo + (hi - lo) * k / 80; return [x(v), base - 50 * Math.exp(-((v - m) ** 2) / 2)]; })} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, base], [right, base]]} />);
        curve(0, ink.blank); curve(1, ink.salted);
        cuts.forEach((v, i) => out.push(<L key={`c${i}`} plain c={ink.line} sw={i === 2 ? 2.4 : 1.2} dash={i === 2 ? undefined : '3 3'} p={[[x(v), 14], [x(v), base]]} />));
        const edges = [lo, ...cuts, hi];
        for (let k = 0; k < 6; k += 1) out.push(<T key={`s${k}`} x={(x(edges[k]) + x(edges[k + 1])) / 2 + (k === 0 ? 8 : k === 5 ? -8 : 0)} y={base + 14} c={ink.text}>{String(k + 1)}</T>);
        out.push(<T key="ln" x={x(line)} y={10} c={ink.line}>her line</T>);
        out.push(<T key="l1" x={left} y={base + 30} a="start" c={ink.muted}>1: sure not salty</T>);
        out.push(<T key="l6" x={right} y={base + 44} a="end" c={ink.muted}>6: sure salty</T>);
        out.push(<T key="ax2" x={E / 2} y={base + 58} c={ink.muted}>sensation, in blank-spread widths</T>);
        return out;
      }}
    </Canvas>
    <p className="psy-caption-note">Notice that the cuts are tied to her line: move the solid amber line and the four dashed ones go with it, which is the choice behind the rating results below. Each cut, read as if it were her only line, gives one point of her ROC in section 5.</p>
  </Figure>;
}
