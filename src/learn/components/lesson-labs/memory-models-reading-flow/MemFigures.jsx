import { Canvas, Figure, ink, Key, L, Mark, R, T, Tc, fixed } from './MemShared.jsx';
import { memory } from '../../../data/memory-models-results.js';

/* Plots that read the saved final runs (memory-models-results.js, made from public/learn-code/memory-models/).
 * Nothing measured is typed in here. */

/** Axes with ticks; `draw(x, y, frame)` adds the marks. */
export function Plot({ label, height = 170, max = 300, xlo, xhi, ylo, yhi, xticks, yticks, xname, yname, draw, fmtx = v => fixed(v, 0), fmty = v => fixed(v, 0), left = 40, fit = false }) {
  return <Canvas label={label} height={height} max={max} fit={fit}>
    {E => {
      const top = 28, bot = height - 34, right = E - 10;
      const x = v => left + (right - left) * (v - xlo) / (xhi - xlo);
      const y = v => bot - (bot - top) * (Math.max(ylo, Math.min(yhi, v)) - ylo) / (yhi - ylo);
      const out = [<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />];
      xticks.forEach(v => {
        out.push(<L key={`xt${v}`} plain c={ink.axis} sw={1} p={[[x(v), bot], [x(v), bot + 3]]} />);
        out.push(<Tc key={`xl${v}`} x={x(v)} y={bot + 13} c={ink.muted} lo={left - 2} hi={E - 1}>{fmtx(v)}</Tc>);
      });
      yticks.forEach(v => {
        out.push(<L key={`yt${v}`} plain c={ink.axis} sw={1} p={[[left - 3, y(v)], [left, y(v)]]} />);
        out.push(<T key={`yl${v}`} x={left - 5} y={y(v) + 3.5} a="end" c={ink.muted}>{fmty(v)}</T>);
      });
      out.push(<T key="xn" x={(left + right) / 2} y={bot + 25} c={ink.muted}>{xname}</T>);
      out.push(<T key="yn" x={4} y={12} a="start" c={ink.muted}>{yname}</T>);
      out.push(...draw(x, y, { left, right, top, bot, E }));
      return out;
    }}
  </Canvas>;
}
export const path = (xs, ys, x, y) => xs.map((t, i) => [x(t), y(ys[i])]);
const pct = v => fixed(100 * v, 0);

/* ---------------------------------------------------------------- F-delay */

export function DelayResultFigure() {
  const D = memory.wm.delay;
  const series = [
    { arm: 'persistent', tF: 1.5, key: 'delay_decoder', c: ink.E, shape: 'circle', dash: undefined, name: 'persistent, delay decoder' },
    { arm: 'silent', tF: 1.5, key: 'delay_decoder', c: ink.neutral, shape: 'square', name: 'silent, delay decoder' },
    { arm: 'silent', tF: 1.5, key: 'ping_decoder', c: ink.model, shape: 'triangle', name: 'silent, ping (τ_F 1.5 s)' },
    { arm: 'silent', tF: 3.0, key: 'ping_decoder', c: ink.model, shape: 'diamond', dash: '5 3', name: 'silent, ping (τ_F 3 s)' },
  ];
  const pts = s => D.filter(r => r.arm === s.arm && r.tau_F === s.tF).sort((a, b) => a.delay - b.delay);
  const desc = series.map(s => `${s.name}: ${pts(s).map(r => `${fixed(r.delay, 1)} s ${pct(r[s.key])} %`).join(', ')}`).join('; ');
  return <Figure id="f-delay">
    <Plot label={`Share of test trials whose item the reader names, against the delay, median over five seeds. ${desc}. Chance is 25 %.`}
      height={220} xlo={0} xhi={7} ylo={0} yhi={1} xticks={[0, 1, 2, 3, 4, 5, 6, 7]} yticks={[0, 0.25, 0.5, 0.75, 1]} fmty={v => pct(v)} xname="delay (s)" yname="named right (%)"
      draw={(x, y, f) => [<L key="ch" plain c={ink.axis} sw={1} dash="3 3" p={[[f.left, y(0.25)], [f.right, y(0.25)]]} />,
        ...series.flatMap((s, i) => [<L key={`l${i}`} plain c={s.c} sw={1.6} dash={s.dash} p={pts(s).map(r => [x(r.delay), y(r[s.key])])} />,
          ...pts(s).map(r => <Mark key={`m${i}${r.delay}`} shape={s.shape} x={x(r.delay)} y={y(r[s.key])} c={s.c} size={3.4} />)])]} />
    <Key items={[...series.map(s => ({ name: s.name, c: s.c, shape: s.shape })), { name: 'chance, 25 %', c: ink.axis, line: true, dash: '3 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F-probe: distractor sweep */

export function DistractorFigure() {
  const rows = memory.wm.distractor;
  const arm = a => rows.filter(r => r.arm === a).sort((p, q) => p.amp - q.amp);
  const s = [{ a: 'persistent', c: ink.E, shape: 'circle' }, { a: 'silent', c: ink.model, shape: 'triangle' }];
  return <Figure id="f-distractor">
    <Plot label={`Share of trials in which the ping decoder still names the first item after a distractor of growing strength, median over five seeds. ${s.map(q => `${q.a}: ${arm(q.a).map(r => `${r.amp} → ${pct(r.ping_decoder)} %`).join(', ')}`).join('; ')}.`}
      height={200} xlo={0} xhi={25} ylo={0} yhi={1} xticks={[0, 5, 10, 15, 20, 25]} yticks={[0, 0.5, 1]} fmty={v => pct(v)} xname="distractor strength (cue = 25)" yname="first item named (%)"
      draw={(x, y) => s.flatMap((q, i) => [<L key={`l${i}`} plain c={q.c} sw={1.6} p={arm(q.a).map(r => [x(r.amp), y(r.ping_decoder)])} />,
        ...arm(q.a).map(r => <Mark key={`m${i}${r.amp}`} shape={q.shape} x={x(r.amp)} y={y(r.ping_decoder)} c={q.c} size={3.4} />)])} />
    <Key items={s.map(q => ({ name: q.a, c: q.c, shape: q.shape }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- F-sep */

export function SeparationFigure() {
  const S = memory.sep;
  return <Figure id="f-sep">
    <Plot label={`Overlap of two input patterns against the overlap of their CA3 codes, 200 pairs per point. Dense stage (coding level 0.1): ${S.map(r => fixed(r.dense, 2)).join(', ')}; sparse stage (0.02): ${S.map(r => fixed(r.sparse, 2)).join(', ')}, for input overlaps 0 to 1 in steps of 0.1. Points under the diagonal are pulled apart.`}
      height={230} xlo={0} xhi={1} ylo={0} yhi={1} xticks={[0, 0.5, 1]} yticks={[0, 0.5, 1]} fmtx={v => fixed(v, 1)} fmty={v => fixed(v, 1)} xname="overlap of the inputs" yname="overlap of the codes"
      draw={(x, y) => [<L key="d" plain c={ink.axis} sw={1} dash="3 3" p={[[x(0), y(0)], [x(1), y(1)]]} />,
        <L key="de" plain c={ink.neutral} sw={1.8} p={S.map(r => [x(r.input_overlap), y(r.dense)])} />,
        <L key="sp" plain c={ink.E} sw={2} p={S.map(r => [x(r.input_overlap), y(r.sparse)])} />,
        <T key="dg" x={x(0.2)} y={y(0.5)} c={ink.muted}>no change</T>]} />
    <Key items={[{ name: 'dense stage, coding level 0.1', c: ink.neutral, line: true }, { name: 'sparse stage, coding level 0.02', c: ink.E, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F-ep */

const ARMS = [['lookup', ink.text, 'square'], ['direct', ink.warn, 'cross'], ['dense', ink.neutral, 'circle'], ['sparse', ink.E, 'triangle'], ['fresh', ink.model, 'diamond']];
export const ARM_NAMES = { lookup: 'the lookup', direct: 'direct store', dense: 'dense expansion', sparse: 'sparse expansion', fresh: 'fresh random code' };

export function EpisodicResultFigure() {
  const rows = memory.ep.rows;
  const lab = r => `${fixed(r.shared, 1)}/${r.per_ctx}/${fixed(r.damage, 1)}`;
  return <Figure id="f-ep">
    <Canvas label={`Identity recall per arm in each of the ${rows.length} final settings (shared share / events per context / damage), mean over 10 worlds with 95 % t intervals. ${rows.map(r => `${lab(r)}: ${ARMS.map(([a]) => `${ARM_NAMES[a]} ${fixed(r[a + '_identity'], 2)}`).join(', ')}`).join('; ')}.`} height={40 + rows.length * 30}>
      {E => {
        const out = [], x0 = 92, x1 = E - 8, X = v => x0 + (x1 - x0) * v;
        out.push(<T key="h" x={4} y={12} a="start" c={ink.muted}>setting</T>);
        [0, 0.5, 1].forEach(v => out.push(<T key={`t${v}`} x={X(v)} y={12} a={v === 1 ? 'end' : 'middle'} c={ink.muted}>{fixed(v, 1)}</T>));
        rows.forEach((r, i) => {
          const y = 34 + i * 30;
          out.push(<T key={`n${i}`} x={4} y={y + 4} a="start" c={ink.neutral}>{lab(r)}</T>);
          out.push(<L key={`g${i}`} plain c={ink.axis} sw={1} p={[[x0, y + 12], [x1, y + 12]]} />);
          ARMS.forEach(([a, c, shape], j) => {
            const yy = y - 6 + j * 4, ci = r[a + '_identity_ci'];
            out.push(<L key={`c${i}${a}`} plain c={c} sw={1} p={[[X(Math.max(0, ci[0])), yy], [X(Math.min(1, ci[1])), yy]]} />);
            out.push(<Mark key={`m${i}${a}`} shape={shape} x={X(r[a + '_identity'])} y={yy} c={c} size={2.6} />);
          });
        });
        return out;
      }}
    </Canvas>
    <Key items={ARMS.map(([a, c, shape]) => ({ name: ARM_NAMES[a], c, shape }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- F-cap and F-forget (deeper part) */

export function CapacityFigure() {
  const rows = memory.cap.rows, edge = 4000;
  return <Figure id="f-cap">
    <Canvas label={`Largest number of patterns recalled, P_max, against coding level, N = 1,000 units, three seeds each: ${rows.map(r => `coding level ${r.a_code}: ${r.P_max.join(', ')}${r.edge.some(Boolean) ? ' (grid edge reached)' : ''}`).join('; ')}.`} height={210}>
      {E => {
        const out = [], x0 = 50, x1 = E - 10, top = 24, bot = 170, lv = rows.map(r => r.a_code);
        const X = i => x0 + (x1 - x0) * (i + 0.5) / lv.length, Y = v => bot - (bot - top) * Math.log10(Math.max(v, 10) / 10) / Math.log10(edge / 10);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[x0, top], [x0, bot], [x1, bot]]} />);
        [10, 100, 1000, edge].forEach(v => out.push(<T key={`y${v}`} x={x0 - 4} y={Y(v) + 4} a="end" c={ink.muted}>{v >= 1000 ? `${v / 1000}k` : String(v)}</T>));
        out.push(<L key="edge" plain c={ink.warn} sw={1} dash="4 3" p={[[x0, Y(edge)], [x1, Y(edge)]]} />);
        out.push(<T key="et" x={x1} y={Y(edge) - 4} a="end" c={ink.warn}>grid edge</T>);
        rows.forEach((r, i) => {
          out.push(<T key={`x${i}`} x={X(i)} y={bot + 14} c={ink.muted}>{String(r.a_code)}</T>);
          r.P_max.forEach((v, k) => out.push(<Mark key={`m${i}${k}`} shape="circle" x={X(i) + (k - 1) * 7} y={Y(v)} c={r.edge[k] ? ink.warn : ink.E} size={3.2} />));
        });
        out.push(<T key="xn" x={(x0 + x1) / 2} y={bot + 30} c={ink.muted}>coding level a_code</T>);
        out.push(<T key="yn" x={4} y={12} a="start" c={ink.muted}>P_max (log scale)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

export function ForgetFigure() {
  const rows = memory.forget.rows;
  const st = [{ c: ink.neutral, shape: 'cross' }, { c: ink.I, shape: 'square' }, { c: ink.E, shape: 'circle' }, { c: ink.model, shape: 'diamond' }];
  const name = r => (r.w_max === null ? 'unbounded' : `clipped at ±${r.w_max}`);
  const ages = rows[0].ages, xi = a => ages.indexOf(a);
  return <Figure id="f-forget">
    <Plot label={`Share of patterns recalled against age (patterns written since), 1,000 patterns at coding level 0.1, mean over three seeds. ${rows.map(r => `${name(r)}: ${r.recalled.map((v, k) => `age ${ages[k]} ${pct(v)} %`).join(', ')}`).join('; ')}.`}
      height={220} xlo={0} xhi={ages.length - 1} ylo={0} yhi={1} xticks={ages.map((_, k) => k)} fmtx={k => String(ages[k])} yticks={[0, 0.5, 1]} fmty={v => pct(v)} xname="age (patterns written since)" yname="recalled (%)"
      draw={(x, y) => rows.flatMap((r, i) => [<L key={`l${i}`} plain c={st[i].c} sw={1.5} p={r.recalled.map((v, k) => [x(k), y(v)])} />,
        ...r.recalled.map((v, k) => <Mark key={`m${i}${k}`} shape={st[i].shape} x={x(k)} y={y(v)} c={st[i].c} size={3} />)])} />
    <Key items={rows.map((r, i) => ({ name: name(r), c: st[i].c, shape: st[i].shape }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- F-tree: the learned representations */

export function RepresentationFigure() {
  const reps = memory.sem.representations_3301, names = Object.keys(reps);
  const d = (a, b) => Math.sqrt(reps[a].reduce((s, v, i) => s + (v - reps[b][i]) ** 2, 0));
  return <Figure id="f-tree">
    <Canvas label={`Distances between the eight dishes' learned representations (seed 3301): a grid, darker for closer. Each dish's nearest other dish: ${names.map(a => `${a} → ${names.filter(b => b !== a).sort((p, q) => d(a, p) - d(a, q))[0]}`).join('; ')}.`} height={E => 60 + 8 * Math.min(22, (E - 110) / 8)}>
      {E => {
        const out = [], cell = Math.min(22, (E - 110) / 8), x0 = 100, y0 = 10, all = names.flatMap(a => names.map(b => d(a, b))), mx = Math.max(...all);
        names.forEach((a, i) => {
          out.push(<T key={`n${i}`} x={x0 - 6} y={y0 + i * cell + cell * 0.7} a="end" c={ink.neutral}>{a}</T>);
          names.forEach((b, j) => out.push(<R key={`c${i}${j}`} x={x0 + j * cell} y={y0 + i * cell} w={cell - 1.5} h={cell - 1.5} c="none" fill={ink.E} o={1 - d(a, b) / mx} r={1} />));
          out.push(<T key={`t${i}`} x={x0 + i * cell + cell / 2} y={y0 + 8 * cell + 14} c={ink.muted}>{String(i + 1)}</T>);
        });
        out.push(<T key="k" x={x0} y={y0 + 8 * cell + 32} a="start" c={ink.muted}>columns: same order</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F-interf */

export function InterferenceFigure() {
  const S = memory.sem.summary, order = ['focused', 'interleaved', 'small-store replay', 'own-answer replay', 'hybrid'];
  const top = Math.max(1.5, ...order.flatMap(k => S[k].old));
  return <Figure id="f-interf">
    <Canvas label={`Wrong attributes per old question after gazpacho is learned, per schedule, ten seeds each (dots) and the median (bar): ${order.map(k => `${k} median ${fixed(S[k].old_median, 3)}`).join('; ')}.`} height={40 + order.length * 30}>
      {E => {
        const out = [], x0 = 138, x1 = E - 8, X = v => x0 + (x1 - x0) * v / top;
        (E < 300 ? [0, 0.75, 1.5] : [0, 0.5, 1, 1.5]).filter(v => v <= top).forEach(v => out.push(<T key={`t${v}`} x={X(v)} y={12} a={X(v) > x1 - 12 ? 'end' : 'middle'} c={ink.muted}>{fixed(v, v === 0.75 ? 2 : 1)}</T>));
        order.forEach((k, i) => {
          const y = 34 + i * 30;
          out.push(<T key={`n${i}`} x={x0 - 8} y={y + 4} a="end" c={k === 'focused' ? ink.warn : ink.neutral}>{k}</T>);
          out.push(<L key={`g${i}`} plain c={ink.axis} sw={1} p={[[x0, y + 10], [x1, y + 10]]} />);
          S[k].old.forEach((v, j) => out.push(<Mark key={`m${i}${j}`} shape="circle" x={X(v)} y={y + (j % 3) * 3 - 3} c={k === 'focused' ? ink.warn : ink.E} size={2.4} hollow />));
          out.push(<L key={`md${i}`} plain c={ink.text} sw={2.4} p={[[X(S[k].old_median), y - 8], [X(S[k].old_median), y + 8]]} />);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}
