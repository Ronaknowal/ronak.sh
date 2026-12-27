import { Canvas, C, Figure, fixed, ink, Key, L, Mark, R, T, Tc } from './SestShared.jsx';

/* Result plots for State Estimation and System Identification for Neural Dynamics: every mark is one
 * simulated world of the final runs (results module written by make_results.py). */

const short = { 'pooling then smoothing': 'pooling then smoothing', 'smoother on each neuron': 'smoother per neuron', 'two-step fit': 'two-step fit', 'fitted model': 'fitted model', 'true model (limit)': 'true model (limit)' };

/** Present-estimate error by arm, one row per arm, one mark per world; log scale. */
export function PresentFigure({ cells, arms }) {
  // cells: [{ title, cell }] ; arms: names
  const rowsPer = arms.length;
  const lo = 0.03, hi = 1.2;
  return <Figure id="sest-present">
    {cells.map(({ title, cell }) => <Canvas key={title} label={`${title}: the error of each method's estimate of the noise-free activity, as a share of the signal variance, one mark per world (log scale). ${arms.map(a => `${a}: median ${fixed(cell.arms[a].present.median, 3)}`).join('; ')}.`} height={rowsPer * 30 + 54} max={330}>
      {E => {
        const out = [], left = 10, right = E - 10, top = 30;
        const px = v => left + (right - left) * (Math.log(Math.max(lo, Math.min(hi, v))) - Math.log(lo)) / (Math.log(hi) - Math.log(lo));
        out.push(<T key="h" x={4} y={11} a="start" c={ink.text}>{title}</T>);
        arms.forEach((a, i) => {
          const y = top + 30 * i + 14;
          const c = a === 'fitted model' ? ink.state : a.startsWith('true') ? ink.muted : ink.neutral;
          out.push(<T key={`n${i}`} x={left} y={y - 8} a="start" c={c}>{short[a] ?? a}</T>);
          out.push(<L key={`g${i}`} plain c={ink.axis} sw={0.6} p={[[left, y + 4], [right, y + 4]]} />);
          cell.arms[a].present.each.forEach((v, k) => out.push(<Mark key={`m${i}-${k}`} x={px(v)} y={y + 4} shape={a.startsWith('true') ? 'square' : 'circle'} size={2.8} c={c} hollow={a.startsWith('true')} />));
        });
        const yb = top + 30 * rowsPer + 6;
        [0.05, 0.1, 0.2, 0.5, 1].forEach(v => out.push(<Tc key={`x${v}`} x={px(v)} y={yb + 4} c={ink.axis} lo={2} hi={E - 2}>{String(v)}</Tc>));
        return out;
      }}
    </Canvas>)}
    <p className="sest-caption-note">Error of the estimate of each neuron’s noise-free activity at the current bin, from the readings up to that bin, as a share of the signal’s variance (simulation only: it reads the truth). Log scale; each mark is one world. The true model reads the simulation’s own parameters: a limit, not a rival.</p>
  </Figure>;
}

/** Share of the full smoother's cut reached by waiting L bins, true model, one line per world and setting. */
export function LagCurveFigure({ B }) {
  const LAGS = ['1', '2', '3', '5', '8', '12', '20'];
  const series = [['10/2.0', 'turn every 10 bins', ink.state], ['None/2.0', 'no turn', ink.model], ['10/4.0', 'turn every 10, noise SD 4', ink.warn]];
  return <Figure id="sest-lagcurve">
    <Key items={series.map(([, name, c]) => ({ name, line: true, c }))} />
    <Canvas label={`Share of the full smoother's cut reached by waiting 1 to 20 bins, true model, one line per world. ${series.map(([k, name]) => `${name}: at 5 bins ${B[k]['true model'].map(x => fixed(x.share['5'], 2)).join(', ')}`).join('; ')}.`} height={190} max={330}>
      {E => {
        const out = [], left = 34, right = E - 10, top = 16, bot = 150, xs = [1, 2, 3, 5, 8, 12, 20];
        const px = L => left + (right - left) * Math.log(L) / Math.log(20), py = v => bot - (bot - top) * Math.max(0, v);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        [0, 0.5, 1].forEach(v => out.push(<T key={`y${v}`} x={left - 5} y={py(v) + 4} a="end" c={ink.axis}>{String(v)}</T>));
        out.push(<L key="n9" plain c={ink.axis} sw={0.8} dash="2 3" p={[[left, py(0.9)], [right, py(0.9)]]} />);
        out.push(<T key="n9l" x={right} y={py(0.9) + 14} a="end" c={ink.axis}>dotted: 0.9</T>);
        series.forEach(([k, , c]) => B[k]['true model'].forEach((x, w) => out.push(<L key={`${k}${w}`} plain c={c} sw={1.6} p={LAGS.map((Lg, i) => [px(xs[i]), py(x.share[Lg])])} />)));
        xs.forEach(L0 => out.push(<T key={`x${L0}`} x={px(L0)} y={bot + 14} c={ink.axis}>{String(L0)}</T>));
        out.push(<T key="xl" x={right} y={bot + 30} a="end" c={ink.muted}>bins waited (log scale)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/** Training and held-out log-likelihood per bin against the number of hidden components (one world each line). */
export function DimsFigure({ D }) {
  const worlds = Object.values(D).filter(v => v.eps === 1.0);
  return <Figure id="sest-dims">
    <Key items={[{ name: 'held-out (later 2,000 bins)', line: true, c: ink.state }, { name: 'training (first 2,000)', line: true, c: ink.neutral, dash: '4 3' }]} />
    <Canvas label={`Log-likelihood per bin relative to each world's value at 3 components, for 1 to 4 hidden components, ${worlds.length} worlds. The held-out curve peaks at ${worlds.map(v => v.best).join(', ')} components; the training curve keeps rising.`} height={180} max={330}>
      {E => {
        const out = [], left = 40, right = E - 10, top = 16, bot = 140;
        const rel = worlds.map(v => ({ te: v.rows.map(r => r.ll_heldout - v.rows[2].ll_heldout), tr: v.rows.map(r => r.ll_train - v.rows[2].ll_train) }));
        const lo = Math.min(...rel.flatMap(r => [...r.te, ...r.tr])), hi = Math.max(0.2, ...rel.flatMap(r => [...r.te, ...r.tr]));
        const px = k => left + (right - left) * (k - 1) / 3, py = v => bot - (bot - top) * (v - lo) / (hi - lo);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        out.push(<L key="z" plain c={ink.axis} sw={0.8} dash="2 3" p={[[left, py(0)], [right, py(0)]]} />);
        [lo, 0].forEach(v => out.push(<T key={`y${v}`} x={left - 5} y={py(v) + 4} a="end" c={ink.axis}>{fixed(v, 1)}</T>));
        rel.forEach((r, w) => {
          out.push(<L key={`tr${w}`} plain c={ink.neutral} sw={1.2} dash="4 3" p={r.tr.map((v, k) => [px(k + 1), py(v)])} />);
          out.push(<L key={`te${w}`} plain c={ink.state} sw={1.6} p={r.te.map((v, k) => [px(k + 1), py(v)])} />);
        });
        [1, 2, 3, 4].forEach(k => out.push(<T key={`x${k}`} x={px(k)} y={bot + 14} c={ink.axis}>{String(k)}</T>));
        out.push(<T key="xl" x={right} y={bot + 30} a="end" c={ink.muted}>hidden components</T>);
        return out;
      }}
    </Canvas>
    <p className="sest-caption-note">Each line is one world, shifted so that 3 components sits at 0 (nats per bin). The held-out curve stops rising at the true count; the training curve never falls.</p>
  </Figure>;
}

/** Error of the never-read component, by turn. */
export function ObserveBars({ E: Eres }) {
  const rows = [['10', 'turn every 10 bins'], ['40', 'turn every 40 bins'], ['None', 'no turn']];
  return <Figure id="sest-observe-bars">
    <Canvas label={`Error of the filtered estimate of the second hidden component, which no neuron reads, as a share of its variance, one mark per world. ${rows.map(([k, n]) => `${n}: ${Eres[k].map(r => fixed(r.filtered_second, 2)).join(', ')}`).join('; ')}.`} height={130} max={330}>
      {E => {
        const out = [], left = 10, right = E - 10, px = v => left + (right - left) * Math.min(1.2, v) / 1.2;
        rows.forEach(([k, n], i) => {
          const y = 22 + 34 * i;
          out.push(<T key={`n${i}`} x={left} y={y} a="start" c={ink.neutral}>{n}</T>);
          out.push(<L key={`g${i}`} plain c={ink.axis} sw={0.6} p={[[left, y + 10], [right, y + 10]]} />);
          Eres[k].forEach((r, w) => out.push(<Mark key={`m${i}${w}`} x={px(r.filtered_second)} y={y + 10} size={2.8} c={ink.state2} />));
        });
        [0, 0.5, 1].forEach(v => out.push(<Tc key={`x${v}`} x={px(v)} y={124} c={ink.axis} lo={2} hi={E - 2}>{String(v)}</Tc>));
        return out;
      }}
    </Canvas>
  </Figure>;
}

/** Histogram of standardised surprises with Poisson counts against square-root counts. */
export function PoissonFigure({ P }) {
  const p = Object.values(P)[0], edges = Array.from({ length: 21 }, (_, i) => -4 + 0.5 * i);
  const sets = [['counts', ink.warn], ['square-root counts', ink.state]];
  return <Figure id="sest-poisson">
    <Key items={sets.map(([n, c]) => ({ name: n, line: true, c }))} />
    <Canvas label={`Histogram of standardised surprises on held-out bins, Gaussian model fitted to spike counts (skew ${fixed(p.counts.surprise_skew, 2)}) and to square-root counts (skew ${fixed(p['square-root counts'].surprise_skew, 2)}).`} height={170} max={330}>
      {E => {
        const out = [], left = 10, right = E - 10, top = 14, bot = 136;
        const mx = Math.max(...sets.flatMap(([n]) => p[n].hist));
        const px = v => left + (right - left) * (v + 4) / 10, py = v => bot - (bot - top) * v / mx;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, bot], [right, bot]]} />);
        sets.forEach(([n, c]) => out.push(<L key={n} plain c={c} sw={1.8} p={p[n].hist.flatMap((h, i) => [[px(edges[i]), py(h)], [px(edges[i + 1]), py(h)]])} />));
        [-4, -2, 0, 2, 4, 6].forEach(v => out.push(<T key={`x${v}`} x={px(v)} y={bot + 14} c={ink.axis}>{String(v).replace('-', '−')}</T>));
        out.push(<T key="xl" x={right} y={bot + 30} a="end" c={ink.muted}>surprise ÷ its SD</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
