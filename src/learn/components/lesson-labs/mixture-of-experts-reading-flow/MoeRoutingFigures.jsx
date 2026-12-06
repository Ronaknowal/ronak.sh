import { Canvas, C, Cells, Figure, Key, L, Mark, R, T, experts, fixed, ink, num } from './MoeReaderShared.jsx';
import { coreOutputs, coreScores } from '../../../data/moe-reading-traces.js';
import { route, softmax, top } from '../../../data/moe-models.js';

/* Sections 1 to 3: the layer, one expert, scores and gates, and how a score learns. */

/** A ring with a drawn plus or multiply sign. */
export function Op({ x, y, sign = '+', r = 7 }) {
  const d = sign === '+' ? 4 : 3;
  return <g><C x={x} y={y} r={r} c={ink.text} />
    {sign === '+' ? <><L plain c={ink.text} p={[[x - d, y], [x + d, y]]} /><L plain c={ink.text} p={[[x, y - d], [x, y + d]]} /></>
      : <><L plain c={ink.text} p={[[x - d, y - d], [x + d, y + d]]} /><L plain c={ink.text} p={[[x - d, y + d], [x + d, y - d]]} /></>}</g>;
}
/** A labelled box; `on` false means stored but not run. */
export function Box({ x, y, w, h = 18, c = ink.text, on = true, fill = false, children, text }) {
  return <g><R x={x} y={y} w={w} h={h} c={on ? c : ink.axis} dash={on ? undefined : '3 3'} fill={on && fill ? c : ink.fill} o={on && fill ? 0.22 : 1} sw={on ? 1.8 : 1.2} />
    <T x={x + w / 2} y={y + h / 2 + 3.6} c={text || (on ? ink.text : ink.muted)}>{children}</T></g>;
}

/** Section 1: three tokens, one bank of four experts, two of them used by each token. */
export function LayerFigure() {
  const picks = [[0, 0.7, 2, 0.3], [1, 0.6, 3, 0.4], [0, 0.5, 1, 0.5]];
  return <Figure id="moe-layer"><Canvas label="Three tokens in turn. The router lights two of the same four experts for each token, and their weighted answers add up and return to that token" height={304}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x} y={12} a="start" c={ink.input}>token</T><T x={x + 53} y={12}>router</T><T x={x + 132} y={12}>experts</T><T x={x + 198} y={12}>sum</T><T x={x + 236} y={12} a="end" c={ink.computed}>out</T>
      {picks.map(([a, ga, b, gb], t) => { const y0 = 22 + t * 96, yc = y0 + 40, use = { [a]: ga, [b]: gb }; return <g key={t}>
        <Cells x={x} y={yc - 9} rows={[[`T${t}`]]} c={ink.input} />
        <L p={[[x + 25, yc], [x + 43, yc]]} /><C x={x + 53} y={yc} r={9} c={ink.param} />
        {[0, 1, 2, 3].map(e => { const y = y0 + e * 21, on = e in use; return <g key={e}>
          {on && <><L c={experts[e]} p={[[x + 62, yc], [x + 96, y + 8.5]]} /><L c={experts[e]} p={[[x + 167, y + 8.5], [x + 190, yc]]} plain /></>}
          <Box x={x + 98} y={y} w={68} h={17} c={experts[e]} on={on} fill>{on ? `E${e} × ${use[e]}` : `E${e}`}</Box>
        </g>; })}
        <Op x={x + 198} y={yc} r={8} /><L p={[[x + 206, yc], [x + 211, yc]]} plain />
        <Cells x={x + 212} y={yc - 9} rows={[[`T${t}`]]} c={ink.computed} />
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}

/** Section 1: the same Transformer block with a dense FFN and with an expert layer. */
export function BlockFigure() {
  return <Figure id="dense-and-moe"><Canvas label="Two Transformer blocks side by side. They differ only in the second half: one feed-forward network, or a router with four stored experts of which two run" height={262}>
    {E => [0, 1].map(moe => { const c = (E - 236) / 2 + moe * 124, m = c + 62, rail = c + 8; return <g key={moe}>
      <T x={m} y={12} b c={ink.text}>{moe ? 'MoE' : 'dense'}</T>
      <L p={[[m, 18], [m, 40]]} c={ink.input} />
      <L p={[[m, 28], [rail, 28], [rail, 80], [m - 8, 80]]} />
      <Box x={m - 42} y={41} w={84}>attention</Box>
      <L plain p={[[m, 59], [m, 73]]} /><Op x={m} y={80} />
      <L p={[[m, 87], [m, moe ? 107 : 125]]} /><L p={[[m, 95], [rail, 95], [rail, 206], [m - 8, 206]]} />
      {moe ? <>
        <Box x={m - 42} y={108} w={84} c={ink.param}>router</Box>
        {[0, 1, 2, 3].map(e => { const ex = m - 42 + e * 21.4, on = e === 0 || e === 2; return <g key={e}>
          {on && <><L c={experts[e]} p={[[m, 126], [ex + 10, 147]]} /><L plain c={experts[e]} p={[[ex + 10, 183], [m, 199]]} /></>}
          <Box x={ex} y={148} w={20} h={35} c={experts[e]} on={on} fill>{`E${e}`}</Box></g>; })}
      </> : <><Box x={m - 42} y={126} w={84} h={57} c={experts[0]} fill>FFN</Box><L plain p={[[m, 183], [m, 199]]} /></>}
      <Op x={m} y={206} /><L p={[[m, 213], [m, 229]]} c={ink.computed} />
      <T x={m} y={243} c={ink.param}>stored {moe ? 4 : 1}</T><T x={m} y={258} c={ink.text}>run {moe ? 2 : 1}</T>
    </g>; })}
  </Canvas></Figure>;
}

/** Section 1: one expert, traced on [1, 2]. */
export function ExpertFigure() {
  return <Figure id="one-expert"><Canvas label="The input 1, 2 passes through an up map, ReLU and a down map, and comes out as 2, 0" height={142}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x} y={13} a="start" c={ink.input}>input x</T><T x={x + 112} y={13} c={ink.param}>up map</T><T x={x + 212} y={13} c={ink.computed}>sums</T>
      <Cells x={x + 4} y={19} rows={[['1'], ['2']]} c={ink.input} /><L p={[[x + 32, 37], [x + 84, 37]]} />
      <Cells x={x + 88} y={19} rows={[['1', '0'], ['0', '1']]} c={ink.param} /><L p={[[x + 140, 37], [x + 196, 37]]} />
      <Cells x={x + 200} y={19} rows={[['1'], ['2']]} />
      <L p={[[x + 212, 57], [x + 212, 68], [x + 16, 68], [x + 16, 99]]} /><T x={x + 28} y={85} a="start" c={ink.text}>ReLU</T>
      <T x={x + 112} y={95} c={ink.param}>down map</T><T x={x + 212} y={95} c={ink.computed}>output</T>
      <Cells x={x + 4} y={101} rows={[['1'], ['2']]} /><L p={[[x + 32, 119], [x + 84, 119]]} />
      <Cells x={x + 88} y={101} rows={[['2', '0'], ['0', '0']]} c={ink.param} /><L p={[[x + 140, 119], [x + 196, 119]]} />
      <Cells x={x + 200} y={101} rows={[['2'], ['0']]} sw={2.6} />
    </g>; }}
  </Canvas></Figure>;
}

/** Section 1: three experts with their own maps read the same input. */
export function BankFigure() {
  const downs = [[['2', '0'], ['0', '0']], [['0', '0'], ['0', '1.5']], [['−1', '0'], ['1', '0']]], outs = [['2', '0'], ['0', '3'], ['−1', '1']];
  return <Figure id="expert-bank"><Canvas label="Three experts read the same input 1, 2 through their own maps and return 2, 0 and 0, 3 and minus 1, 1" height={194}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x} y={12} a="start" c={ink.input}>input</T><T x={x + 72} y={12} c={ink.param}>up map</T><T x={x + 148} y={12} c={ink.param}>down map</T><T x={x + 236} y={12} a="end" c={ink.computed}>output</T>
      {downs.map((down, e) => { const y = 34 + e * 58; return <g key={e}>
        <T x={x + 50} y={y - 5} a="start" c={experts[e]}>expert {e}</T>
        <Cells x={x} y={y} w={20} rows={[['1'], ['2']]} c={ink.input} /><L p={[[x + 22, y + 18], [x + 47, y + 18]]} />
        <Cells x={x + 50} y={y} w={22} rows={[['1', '0'], ['0', '1']]} c={experts[e]} /><L p={[[x + 96, y + 18], [x + 117, y + 18]]} />
        <Cells x={x + 120} y={y} w={28} rows={down} c={experts[e]} /><L p={[[x + 178, y + 18], [x + 205, y + 18]]} />
        <Cells x={x + 208} y={y} w={28} rows={outs[e].map(v => [v])} />
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}

/** Section 2: one score per expert. */
export function ScoresFigure() {
  return <Figure id="scores"><Canvas label="Each of three router rows multiplies the input 1, 2 and gives the scores 1.386, 0.693 and 0" height={80}>
    {E => { const x = (E - 226) / 2; return <g>
      <T x={x + 60} y={12} c={ink.param}>router map</T><T x={x + 134} y={12} c={ink.input}>x</T><T x={x + 200} y={12} c={ink.computed}>scores</T>
      {[0, 1, 2].map(e => <T key={e} x={x} y={32.6 + e * 18} a="start" c={experts[e]}>E{e}</T>)}
      <Cells x={x + 18} y={20} w={42} rows={[['1.386', '0'], ['0.693', '0'], ['0', '0']]} c={ink.param} />
      <T x={x + 112} y={50.6}>×</T><Cells x={x + 122} y={29} rows={[['1'], ['2']]} c={ink.input} />
      <T x={x + 161} y={50.6}>=</T><Cells x={x + 176} y={20} w={48} rows={[['1.386'], ['0.693'], ['0']]} />
    </g>; }}
  </Canvas></Figure>;
}

/** Scores to shares in four columns. Also used for one patch of the image model. */
export function SharesDrawing({ scores = coreScores, k = 2 }) {
  const max = Math.max(...scores), mass = scores.map(s => Math.exp(s - max)), total = mass.reduce((a, b) => a + b, 0), shares = softmax(scores), on = top(scores, k);
  return <Canvas label={`Scores ${scores.map(v => num(v, 2)).join(', ')} become shares ${shares.map(v => num(v)).join(', ')}; experts ${on.join(' and ')} run`} height={44 + scores.length * 20}>
    {E => { const x = (E - 236) / 2, cols = [['score', scores], ['− max', scores.map(s => s - max)], ['exp', mass], ['÷ sum', shares]]; return <g>
      {cols.map(([name], j) => <T key={name} x={x + 41 + j * 45} y={12} c={ink.computed}>{name}</T>)}
      {scores.map((_, e) => { const y = 20 + e * 20, run = on.includes(e); return <g key={e}>
        <T x={x} y={y + 12.6} a="start" c={experts[e]}>E{e}</T>
        {cols.map(([name, values], j) => <Cells key={name} x={x + 18 + j * 45} y={y} w={45} rows={[[num(values[e])]]} c={run ? experts[e] : ink.axis} sw={run ? 2 : 1.2} />)}
        <T x={x + 204} y={y + 12.6} a="start" c={run ? ink.text : ink.muted}>{run ? 'runs' : 'idle'}</T>
      </g>; })}
      <T x={x + 101} y={34 + scores.length * 20} a="end" c={ink.muted}>sum</T><T x={x + 131} y={34 + scores.length * 20} c={ink.text}>{num(total)}</T>
    </g>; }}
  </Canvas>;
}
export function SharesFigure() { return <Figure id="shares"><SharesDrawing /></Figure>; }

/** Section 2: weighted answers add up, coordinate by coordinate. */
export function MixtureFigure({ full = false }) {
  const r = route(coreScores, coreOutputs, 2, !full), total = r.weights.reduce((a, b) => a + b, 0);
  return <Figure id={full ? 'mixture-full' : 'mixture-selected'}><Canvas label={`Expert answers times their gates add up to ${r.output.map(v => num(v)).join(', ')}; the gates add up to ${num(total)}`} height={108}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 42} y={12}>answer</T><T x={x + 98} y={12} c={ink.computed}>× gate</T><T x={x + 188} y={12} c={ink.computed}>weighted</T>
      {[0, 1, 2].map(e => { const y = 20 + e * 21, on = e < 2; return <g key={e}>
        <T x={x} y={y + 12.6} a="start" c={on ? experts[e] : ink.muted}>E{e}</T>
        {on ? <><Cells x={x + 18} y={y} rows={[coreOutputs[e].map(v => num(v))]} c={experts[e]} /><T x={x + 98} y={y + 12.6} c={ink.computed}>× {r.weights[e].toFixed(3)}</T>
          <Cells x={x + 140} y={y} w={48} rows={[r.products[e].map(v => num(v))]} c={experts[e]} /></>
          : <T x={x + 18} y={y + 12.6} a="start" c={ink.muted}>does not run</T>}
      </g>; })}
      <T x={x + 98} y={98.6} c={ink.text}>Σ {total.toFixed(3)}</T><Cells x={x + 140} y={84} w={48} h={21} rows={[r.output.map(v => num(v))]} sw={2.6} />
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 3 */

/** How far each expert's value lies from the mixture: that distance, times the gate, is the score's derivative. */
export function CreditDrawing({ scores, outputs, k = 2, direction = [1, 1], full = false }) {
  const r = route(scores, outputs, k, !full, direction), y = r.output[0] * direction[0] + r.output[1] * direction[1];
  const values = outputs.map((o, e) => (full && !r.selected.includes(e) ? 0 : o[0] * direction[0] + o[1] * direction[1]));
  const lo = Math.min(0, y, ...values), hi = Math.max(0, y, ...values), n = scores.length;
  return <Canvas label={`The mixture's value is ${num(y)}; the score derivatives are ${r.gradient.map(v => num(v)).join(', ')}`} height={32 + n * 36}>
    {E => { const x = (E - 236) / 2, at = v => x + 30 + (v - lo) / (hi - lo || 1) * 94; return <g>
      <T x={Math.max(x + 27, Math.min(x + 110, at(y)))} y={12} c={ink.computed} b>J = {num(y)}</T>
      <T x={x + 140} y={12} a="start" c={ink.backward}>derivative</T>
      <L plain c={ink.computed} sw={2} p={[[at(y), 17], [at(y), 26 + n * 36]]} />
      {values.map((v, e) => { const cy = 36 + e * 36, run = r.selected.includes(e), g = full ? r.probabilities[e] : r.weights[e], live = run || full, far = Math.abs(at(v) - at(y)) > 10; return <g key={e}>
        <T x={x} y={cy + 3.6} a="start" c={live ? experts[e] : ink.muted}>E{e}</T>
        <L plain c={ink.axis} sw={1} p={[[x + 30, cy], [x + 124, cy]]} />
        {live && far && <L c={ink.backward} dash="4 3" sw={2} p={[[at(y), cy], [at(v) + (at(v) > at(y) ? -6 : 6), cy]]} />}
        {live ? <Mark x={at(v)} y={cy} c={experts[e]} size={4.5} hollow={!run} /> : null}
        {live ? <><T x={x + 140} y={cy - 2} a="start" c={ink.muted}>{fixed(g, 2)} × {num(v - y, 2)}</T><T x={x + 140} y={cy + 13} a="start" c={ink.backward} b>= {num(r.gradient[e])}</T></>
          : <T x={x + 140} y={cy + 3.6} a="start" c={ink.muted}>0, not chosen</T>}
      </g>; })}
    </g>; }}
  </Canvas>;
}
export function CreditFigure({ full = false }) {
  return <Figure id={full ? 'score-credit-full' : 'score-credit'}><CreditDrawing scores={coreScores} outputs={coreOutputs} full={full} /></Figure>;
}

/** Section 3: the output jumps where the chosen set changes. */
export function BoundaryFigure() {
  const edge = Math.log(3), left = [15 / 7, 6 / 7], right = m => [(12 - m) / (4 + m), 4 * m / (4 + m)], colours = ['#7dd5e9', '#e4b752'];
  return <Figure id="boundary"><Canvas label="As the score of expert 2 passes 1.099, expert 2 replaces expert 1 and both output coordinates jump" max={420} height={206}>
    {E => { const X = s => 32 + s / 2 * (E - 44), Y = v => 172 - v / 2.9 * 140; return <g>
      <T x={X(0)} y={12} a="start" c={ink.muted}>E3 and E1 run</T><T x={E - 2} y={28} a="end" c={ink.muted}>E3 and E2 run</T>
      <L plain c={ink.text} dash="4 3" sw={1.2} p={[[X(edge), 32], [X(edge), 172]]} />
      {[0, 1, 2].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[32, Y(v)], [E - 12, Y(v)]]} /><T x={25} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
      {[0, 1, 2].map(v => <T key={v} x={X(v)} y={187} c={ink.muted}>{v}</T>)}<T x={(E + 20) / 2} y={202}>score of expert 2</T>
      {[0, 1].map(j => <g key={j}><L plain c={colours[j]} sw={2.4} p={[[X(0), Y(left[j])], [X(edge), Y(left[j])]]} />
        <L plain c={colours[j]} sw={2.4} p={Array.from({ length: 19 }, (_, i) => { const s = edge + (2 - edge) * i / 18; return [X(s), Y(right(Math.exp(s))[j])]; })} />
        <Mark x={X(edge)} y={Y(left[j])} c={colours[j]} size={3.6} /><Mark x={X(edge)} y={Y(right(3)[j])} c={colours[j]} size={3.6} hollow /></g>)}
    </g>; }}
  </Canvas>
  <Key items={[{ name: 'output coordinate 0', line: true, c: colours[0] }, { name: 'output coordinate 1', line: true, c: colours[1] }]} /></Figure>;
}

/** Section 3: all learning credit that reaches the input. */
export function InputCreditFigure() {
  const router = (-2 / 9) * Math.log(4) + (2 / 9) * Math.log(2), rows = [['expert 0', [4 / 3, 0], experts[0]], ['expert 1', [0, 0.5], experts[1]], ['router', [router, 0], ink.param]];
  return <Figure id="input-credit"><Canvas label="Credit reaches the input through expert 0, expert 1 and the router, and the three contributions add up" height={132}>
    {E => { const x = (E - 236) / 2; return <g>
      {rows.map(([name, v, c], i) => { const y = 4 + i * 28; return <g key={name}>
        <Box x={x + 166} y={y} w={68} c={c}>{name}</Box>
        <L c={ink.backward} dash="4 3" p={[[x + 165, y + 9], [x + 143, y + 9]]} />
        <Cells x={x + 44} y={y} w={48} rows={[v.map(n => num(n))]} c={ink.backward} />
        <L plain c={ink.backward} dash="4 3" p={[[x + 42, y + 9], [x + 16, y + 9]]} />
      </g>; })}
      <L c={ink.backward} dash="4 3" p={[[x + 16, 13], [x + 16, 117], [x + 41, 117]]} />
      <Cells x={x + 44} y={107} w={48} h={20} rows={[[num(4 / 3 + router), '0.5']]} c={ink.backward} sw={2.6} /><T x={x + 150} y={120.6} a="start" c={ink.input}>at the input</T>
    </g>; }}
  </Canvas></Figure>;
}

/** Section 3: no gradient and a zero gradient are different to an optimizer with momentum. */
export function MomentumFigure() {
  return <Figure id="momentum"><Canvas label="With no gradient the velocity 0.5 and the weight 1 stay as they are; with a gradient of zero the velocity becomes 0.45 and the weight 0.955" height={80}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x} y={12} a="start" c={ink.backward}>gradient</T><T x={x + 106} y={12} c={ink.computed}>velocity</T><T x={x + 196} y={12} c={ink.param}>weight</T>
      {[['None', '0.5', '1'], ['0', '0.45', '0.955']].map(([g, v, w], i) => { const y = 22 + i * 30; return <g key={g}>
        <T x={x} y={y + 12.6} a="start" c={ink.backward} b>{g}</T>
        <Cells x={x + 60} y={y} w={28} rows={[['0.5']]} /><L p={[[x + 90, y + 9], [x + 106, y + 9]]} /><Cells x={x + 108} y={y} w={34} rows={[[v]]} sw={i ? 2.4 : 1.4} />
        <Cells x={x + 160} y={y} w={18} rows={[['1']]} c={ink.param} /><L p={[[x + 180, y + 9], [x + 194, y + 9]]} /><Cells x={x + 196} y={y} w={40} rows={[[w]]} c={ink.param} sw={i ? 2.4 : 1.4} />
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}
