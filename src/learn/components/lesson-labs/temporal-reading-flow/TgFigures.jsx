import { C, Canvas, Figure, Key, L, Mark, R, T, Waiting, fade, ink, modelMark, num, pageHue, useSaved } from './TgShared.jsx';
import { EDITORS, EVENTS, FREQ, FREQ_WEIGHT, runMemory, timeScore } from '../../../data/temporal-graph-models.js';

/* Static drawings of the temporal-graph lesson, and the event timeline the labs share. */

export const HOURS = 18;
/** Horizontal position of an hour on the timeline. */
export const hourX = (E, h) => 40 + (h / HOURS) * (E - 50);
export const rowY = (y0, editor) => y0 + 40 + 30 * EDITORS.indexOf(editor);
/** Height of the timeline, in units. */
export const TIMELINE_H = 144;
/** The pieces of a row line between `from` and `to` that leave a gap around every dot. */
export function rowSegments(from, to, dots, r = 8) {
  const out = [];
  let start = from;
  for (const d of [...dots].sort((p, q) => p - q)) { if (d - r > start) out.push([start, d - r]); start = Math.max(start, d + r); }
  if (to > start) out.push([start, to]);
  return out;
}
/** The pieces of a vertical "now" line that avoid the dots and numbers of events close to it. */
function cursorSegments(E, y0, cursor, base) {
  const gaps = EVENTS.filter(([, , h]) => Math.abs(hourX(E, h) - hourX(E, cursor)) < 12)
    .map(([ed]) => [rowY(y0, ed) - 25, rowY(y0, ed) + 12]).sort((a, b) => a[0] - b[0]);
  const out = [];
  let top = y0 + 16;
  for (const [a, b] of gaps) { if (a > top) out.push([top, a]); top = Math.max(top, b); }
  if (base > top) out.push([top, base]);
  return out;
}

/**
 * The twelve events on three editor rows. `look(i)` styles event i:
 * { ring, dash, dim, bold }. `cursor` draws a vertical "now" line; `batches` shades
 * groups of consecutive events [[first, last], ...].
 */
export function Timeline({ E, y0 = 0, look = () => ({}), cursor, cursorLabel, batches }) {
  const x = h => hourX(E, h), base = y0 + 122;
  const mid = (i, j) => (EVENTS[i][2] + EVENTS[j][2]) / 2;
  return <g>
    {batches && batches.map(([a, b], k) => { const left = a === 0 ? 0.2 : mid(a - 1, a), right = b === EVENTS.length - 1 ? HOURS - 0.2 : mid(b, b + 1);
      return <R key={k} x={x(left)} y={y0 + 14} w={x(right) - x(left)} h={98} r={3} c="none" fill={k % 2 ? '#1b1916' : '#2a2621'} o={1} sw={0} />; })}
    {EDITORS.map(ed => <g key={ed}><T x={4} y={rowY(y0, ed) + 3.6} a="start" c={ink.text}>{ed}</T>
      {rowSegments(x(0), x(HOURS), EVENTS.filter(e => e[0] === ed).map(e => x(e[2]))).map(([a, b], k) => <L key={k} plain c="#2b2824" sw={1} p={[[a, rowY(y0, ed)], [b, rowY(y0, ed)]]} />)}</g>)}
    <L plain c={ink.axis} sw={1} p={[[x(0), base], [x(HOURS), base]]} />
    {[0, 3, 6, 9, 12, 15, 18].map(h => <g key={h}><L plain c={ink.axis} sw={1} p={[[x(h), base], [x(h), base + 3]]} />
      {h % 6 === 0 && <T x={x(h)} y={base + 14} c={ink.muted}>{h}</T>}</g>)}
    <T x={4} y={base + 14} a="start" c={ink.muted}>hour</T>
    {cursor !== undefined && <g>{cursorSegments(E, y0, cursor, base).map(([top, bottom], k) => <L key={k} plain c={ink.text} sw={1.4} dash="4 3" p={[[x(cursor), top], [x(cursor), bottom]]} />)}
      {cursorLabel && <T x={Math.min(Math.max(x(cursor), 4 + cursorLabel.length * 3.1), E - 2 - cursorLabel.length * 3.1)} y={y0 + 11} c={ink.text}>{cursorLabel}</T>}</g>}
    {EVENTS.map(([ed, page, h], i) => { const s = look(i), cx = x(h), cy = rowY(y0, ed), hue = s.dim ? fade(pageHue[page]) : pageHue[page];
      return <g key={i}>
        {s.ring && <C x={cx} y={cy} r={9.5} c={s.dim ? fade(s.ring) : s.ring} fill={ink.ground} sw={s.bold ? 3 : 2} dash={s.dash} />}
        <C x={cx} y={cy} r={7} c={hue} fill={hue} sw={1} />
        <T x={cx} y={cy + 3.6} c={ink.ground} b halo={false}>{page[0]}</T>
        <T x={cx} y={cy - 11} c={s.bold ? ink.text : s.dim ? fade(ink.muted, 0.4) : ink.muted} b={s.bold}>{i + 1}</T>
      </g>; })}
  </g>;
}

/* ------------------------------------------------------------ section 1 */

const PAGE_Y = { Comet: 178, Delta: 204, Glacier: 230, Volcano: 256 };
const EDITOR_Y = { Ana: 188, Ben: 217, Cai: 246 };

/** Section 1: the twelve events in time, and the static graph that forgets their order. */
export function StreamFigure() {
  const counts = {};
  EVENTS.forEach(([ed, page]) => { counts[`${ed}|${page}`] = (counts[`${ed}|${page}`] || 0) + 1; });
  return <Figure id="tg-stream">
    <Canvas label="Upper drawing: twelve edits on three rows, one per editor, placed by hour from 1 to 17; each dot is a page, coloured and lettered C, D, G or V. Lower drawing: the same edits as one static graph, editors on one side and pages on the other, with one line per edit: three between Ana and Comet, three between Ben and Delta, two between Cai and Glacier, one for each other pair." height={268}>
      {E => { const o = (E - 236) / 2, ex = o + 46, px = o + 190; return <g>
        <Timeline E={E} />
        <T x={4} y={166} a="start" c={ink.muted}>after hour 17, as one static graph</T>
        {Object.entries(counts).map(([key, n]) => { const [ed, page] = key.split('|'), a = [ex + 18, EDITOR_Y[ed]], b = [px - 30, PAGE_Y[page]];
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
          return <g key={key}>{Array.from({ length: n }, (_, j) => { const off = (j - (n - 1) / 2) * 3.2;
            return <L key={j} plain c={ink.line} sw={1.3} p={[[a[0] + nx * off, a[1] + ny * off], [b[0] + nx * off, b[1] + ny * off]]} />; })}</g>; })}
        {EDITORS.map(ed => <T key={ed} x={ex + 12} y={EDITOR_Y[ed] + 3.6} a="end" c={ink.text}>{ed}</T>)}
        {Object.keys(PAGE_Y).map(page => <g key={page}><C x={px - 22} y={PAGE_Y[page]} r={6} c={pageHue[page]} fill={pageHue[page]} sw={1} />
          <T x={px - 12} y={PAGE_Y[page] + 3.6} a="start" c={ink.text}>{page}</T></g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

/** Section 3: one memory update, for Ana at event 3, traced through the GRU. */
export function MemoryUpdateFigure() {
  const run = runMemory(1), step = run.steps[2], u = step.after.updates.Ana;
  const [own, other, code] = u.x, g = u.gate;
  return <Figure id="tg-memory-update">
    <Canvas label={`Ana's memory update at event 3, drawn top to bottom. Inputs: Ana's memory ${num(own)}, Delta's memory ${num(other)}, and the time code cos(0.2 × 3) = ${num(code)} for the 3 hours since Ana's last edit. A GRU with learned weights computes reset ${num(g.r)}, keep ${num(g.z)} and proposal ${num(g.n)}. Ana's new memory is ${num(1 - g.z)} × ${num(g.n)} + ${num(g.z)} × ${num(own)} = ${num(g.h)}.`} height={236}>
      {E => { const o = (E - 236) / 2, cols = [o + 34, o + 118, o + 200]; return <g>
        {[['Ana memory', own], ['Delta memory', other], ['time code', code]].map(([name, v], j) => <g key={name}>
          <T x={cols[j]} y={12} c={ink.neutral}>{name}</T>
          <C x={cols[j]} y={38} r={17} c={ink.computed} fill={ink.ground} sw={2} /><T x={cols[j]} y={41.6} c={ink.text}>{num(v)}</T>
          {j > 0 && <L c={ink.line} p={[[cols[j], 56], [cols[j], 84]]} />}</g>)}
        <L c={ink.line} p={[[cols[0] + 12, 52], [o + 78, 84]]} />
        <T x={cols[2] - 6} y={73} a="end" c={ink.muted}>gap 3 h</T>
        <R x={o + 66} y={86} w={164} h={70} c={ink.param} fill={ink.param} o={0.08} sw={1.8} r={4} />
        <T x={o + 148} y={100} c={ink.param}>GRU, learned weights</T>
        <T x={o + 74} y={117} a="start" c={ink.text}>{`reset     r ${num(g.r)}`}</T>
        <T x={o + 74} y={133} a="start" c={ink.text}>{`keep      z ${num(g.z)}`}</T>
        <T x={o + 74} y={149} a="start" c={ink.text}>{`proposal  n ${num(g.n)}`}</T>
        <L c={ink.line} p={[[o + 148, 157], [o + 148, 181]]} />
        <L plain c={ink.computed} sw={1.6} dash="4 3" p={[[cols[0], 56], [cols[0], 200]]} />
        <L c={ink.computed} sw={1.6} dash="4 3" p={[[cols[0], 200], [o + 129, 200]]} />
        <T x={cols[0] - 4} y={174} a="end" c={ink.muted}>z</T>
        <C x={o + 148} y={200} r={17} c={ink.computed} fill={ink.ground} sw={2.6} /><T x={o + 148} y={203.6} c={ink.text} b>{num(g.h)}</T>
        <T x={o + 170} y={194} a="start" c={ink.neutral}>new Ana</T><T x={o + 170} y={210} a="start" c={ink.neutral}>memory</T>
        <T x={o + 118} y={232} c={ink.muted}>{`${num(1 - g.z)} × ${num(g.n)} + ${num(g.z)} × ${num(own)}`}</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

/** Section 4: two cosine features of the gap and the time part of an attention score. */
export function TimeCodeFigure() {
  const gaps = [[4, 'Comet, hour 8'], [8, 'Delta, hour 4'], [11, 'Comet, hour 1']];
  return <Figure id="tg-time-code">
    <Canvas label={`Gap in hours across, value up. Blue: cos(${FREQ[0]} × gap), slow. Cream: cos(${FREQ[1]} × gap), fast. Violet: the time part of the score, ${FREQ_WEIGHT[0]} cos(${FREQ[0]} gap) + ${FREQ_WEIGHT[1]} cos(${FREQ[1]} gap). Marked: gaps 4, 8 and 11 hours, with time parts ${gaps.map(([g]) => num(timeScore(g))).join(', ')}.`} height={214}>
      {E => { const x0 = 34, x1 = E - 8, y0 = 14, y1 = 174, px = g => x0 + g / 20 * (x1 - x0), py = v => y0 + (2 - v) / 4 * (y1 - y0);
        const curve = f => Array.from({ length: 81 }, (_, i) => { const g = i / 4; return [px(g), py(f(g))]; });
        return <g>
          <R x={x0} y={y0} w={x1 - x0} h={y1 - y0} r={0} c={ink.axis} sw={1} />
          <L plain c={ink.axis} sw={1} p={[[x0, py(0)], [x1, py(0)]]} />
          {[0, 5, 10, 15, 20].map(g => <g key={g}><L plain c={ink.axis} sw={1} p={[[px(g), y1], [px(g), y1 + 3]]} /><T x={px(g)} y={y1 + 14} c={ink.muted}>{g}</T></g>)}
          {[-2, -1, 0, 1, 2].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[x0 - 3, py(v)], [x0, py(v)]]} /><T x={x0 - 6} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <T x={x1} y={y1 + 28} a="end" c={ink.muted}>gap in hours</T>
          <L plain c="#83b4e8" sw={2} p={curve(g => Math.cos(FREQ[0] * g))} />
          <L plain c="#efe6cf" sw={2} p={curve(g => Math.cos(FREQ[1] * g))} />
          <L plain c={ink.computed} sw={3} p={curve(timeScore)} />
          {gaps.map(([g]) => <g key={g}><L plain c={ink.text} sw={1} dash="2 3" p={[[px(g), py(timeScore(g))], [px(g), y1]]} />
            <C x={px(g)} y={py(timeScore(g))} r={4.5} c={ink.text} fill={ink.text} /></g>)}
          <T x={px(4) + 7} y={py(timeScore(4)) - 6} a="start" c={ink.text}>4 h</T>
          <T x={px(8) + 7} y={py(timeScore(8)) - 6} a="start" c={ink.text}>8 h</T>
          <T x={px(11) + 7} y={py(timeScore(11)) + 16} a="start" c={ink.text}>11 h</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: `slow: cos(${FREQ[0]} × gap)`, c: '#83b4e8', line: true }, { name: `fast: cos(${FREQ[1]} × gap)`, c: '#efe6cf', line: true }, { name: `time score: ${FREQ_WEIGHT[0]} slow + ${FREQ_WEIGHT[1]} fast`, c: ink.computed, line: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

const STEPS = [
  ['1', 'messages of batch k−1', ink.input, undefined],
  ['2', 'message, keep the last', ink.text, undefined],
  ['3', 'GRU updates memory', ink.param, undefined],
  ['4', 'temporal attention', ink.text, undefined],
  ['5', 'decoder scores batch k', ink.text, undefined],
  ['6', 'loss', ink.text, undefined],
  ['7', 'store batch k messages', ink.input, '5 3'],
];
/** Section 6: the order of operations for one training batch (after Rossi et al., figure 2). */
export function PipelineFigure() {
  return <Figure id="tg-pipeline">
    <Canvas label="One training batch, drawn top to bottom in seven steps: 1 the messages stored from batch k−1; 2 messages are formed and each node keeps its last; 3 a GRU updates the memory; 4 temporal attention reads each node's earlier neighbours; 5 a decoder scores the events of batch k; 6 the loss. An orange dashed gradient arrow runs from the loss back up to the GRU. 7 only then are batch k's messages stored; a grey arrow carries them back to step 1 for the next batch." height={274}>
      {E => { const o = (E - 236) / 2, x = o + 58, w = 168, top = i => 18 + i * 36; return <g>
        {STEPS.map(([n, text, c, dash], i) => <g key={n}>
          <R x={x} y={top(i)} w={w} h={24} c={c} fill={c === ink.param ? ink.param : ink.ground} o={c === ink.param ? 0.1 : 1} dash={dash} sw={1.6} r={4} />
          <T x={x + 8} y={top(i) + 15.6} a="start" c={ink.muted}>{n}</T><T x={x + 20} y={top(i) + 15.6} a="start" c={ink.text}>{text}</T>
          {i < STEPS.length - 1 && <L c={ink.line} p={[[x + w / 2, top(i) + 25], [x + w / 2, top(i + 1) - 1]]} />}</g>)}
        <L plain c={ink.backward} sw={1.8} dash="5 3" p={[[x - 2, top(5) + 12], [o + 16, top(5) + 12], [o + 16, top(2) + 12]]} />
        <L c={ink.backward} sw={1.8} p={[[o + 16, top(2) + 12], [x - 2, top(2) + 12]]} />
        <T x={o + 22} y={top(4) - 2} a="start" c={ink.backward}>gradient</T>
        <L plain c={ink.line} sw={1.5} p={[[x + w + 1, top(6) + 12], [o + 233, top(6) + 12], [o + 233, top(0) + 12]]} />
        <L c={ink.line} sw={1.5} p={[[o + 233, top(0) + 12], [x + w + 1, top(0) + 12]]} />
        <T x={o + 234} y={10} a="end" c={ink.muted}>to the next batch</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const PROTOCOLS = [['all', 'all 19 pages'], ['random', '5 random'], ['historical', '5 historical']];
const MODELS = ['EdgeBank', 'memory + attention', 'memory only', 'attention only'];

/** Section 7: test MRR of every model and seed under three choices of negatives. */
export function ResultsFigure() {
  const { data, error } = useSaved('tgn-results.json');
  if (!data) return <Waiting error={error} what="saved results" />;
  const runs = m => (m === 'EdgeBank' ? [data.EdgeBank] : data[m]);
  const label = PROTOCOLS.map(([k, name]) => `${name}: ${MODELS.map(m => `${m} ${runs(m).map(r => num(r[k], 2)).join(', ')}`).join('; ')}`).join('. ');
  return <Figure id="tg-results">
    <Canvas label={`Test MRR, one mark per seed. ${label}`} max={460} height={3 * 84 + 40}>
      {E => { const x0 = 84, x1 = E - 12, px = v => x0 + v * (x1 - x0), bottom = 3 * 84 - 4; return <g>
        {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}><L plain c={v === 0 ? ink.axis : '#2b2824'} sw={1} p={[[px(v), 4], [px(v), bottom]]} /><T x={px(v)} y={bottom + 16} c={ink.muted}>{num(v)}</T></g>)}
        <T x={x1} y={bottom + 32} a="end" c={ink.muted}>test MRR</T>
        {PROTOCOLS.map(([k, name], i) => { const y = 14 + i * 84; return <g key={k}>
          {i > 0 && <L plain c={ink.axis} sw={1} dash="2 3" p={[[4, y - 19], [x1, y - 19]]} />}
          <T x={x0 - 6} y={y + 28} a="end" c={ink.text}>{name}</T>
          {MODELS.map((m, j) => runs(m).map((r, s) => <Mark key={`${m}${s}`} x={px(r[k])} y={y + j * 16 + (s - 1) * 5} shape={modelMark[m].shape} c={modelMark[m].c} size={3} />))}
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={MODELS.map(m => ({ name: m, shape: modelMark[m].shape, c: modelMark[m].c }))} />
  </Figure>;
}

/** Section 6: the same trained weights, predicting with different batch sizes. */
export function BatchSizeFigure() {
  const { data, error } = useSaved('tgn-results.json');
  if (!data) return <Waiting error={error} what="saved results" />;
  const table = data['batch size at prediction time'], sizes = Object.keys(table).map(Number);
  const label = sizes.map(s => `batch ${s}: ${table[s].map(r => num(r.all)).join(', ')}`).join('; ');
  return <Figure id="tg-batch-size">
    <Canvas label={`Test MRR against all 19 pages of the memory + attention model, trained with batches of 50, when it predicts with batches of 1 to 1000. One mark per seed. ${label}. EdgeBank: ${num(data.EdgeBank.all)}.`} max={420} height={202}>
      {E => { const x0 = 40, x1 = E - 16, y0 = 22, y1 = 162, px = j => x0 + (j + 0.5) / sizes.length * (x1 - x0), py = v => y1 - v / 0.5 * (y1 - y0);
        const mean = sizes.map(s => table[s].reduce((a, r) => a + r.all, 0) / table[s].length);
        return <g>
          <R x={x0} y={y0} w={x1 - x0} h={y1 - y0} r={0} c={ink.axis} sw={1} />
          {[0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[x0 - 3, py(v)], [x0, py(v)]]} /><T x={x0 - 6} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <L plain c={modelMark.EdgeBank.c} sw={1.6} dash="5 3" p={[[x0, py(data.EdgeBank.all)], [x1, py(data.EdgeBank.all)]]} />
          <T x={x1 - 4} y={py(data.EdgeBank.all) + 14} a="end" c={modelMark.EdgeBank.c}>EdgeBank</T>
          <L plain c={modelMark['memory + attention'].c} sw={1.6} p={mean.map((v, j) => [px(j), py(v)])} />
          {sizes.map((s, j) => <g key={s}><T x={px(j)} y={y1 + 14} c={ink.muted}>{s}</T>
            {table[s].map((r, k) => <Mark key={k} x={px(j) + (k - 1) * 5} y={py(r.all)} shape="circle" c={modelMark['memory + attention'].c} size={3} />)}</g>)}
          <T x={x1} y={y1 + 30} a="end" c={ink.muted}>batch size when predicting</T>
          <T x={x0} y={y0 - 8} a="start" c={ink.muted}>test MRR, all 19 pages</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

