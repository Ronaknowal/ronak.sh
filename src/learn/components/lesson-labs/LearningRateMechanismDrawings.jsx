// Drawn mechanism figures for the learning-rate lesson: the optimizer/scheduler handshake,
// plateau registers, probe versus branched trials, checkpoint fields, the suffix proof and
// the matched-stream policy comparison. Every drawing scales its text with the reading column
// and recomposes (stacks) instead of scrolling at narrow widths.
import { Measure, Mark, n, ink, scheduleIdentity } from './LearningRateReadingPrimitives.jsx';

const pale = '#ded5bf', line = '#8a8a8a', faint = '#4a4a4a';
const mono = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';

function Txt({ x, y, f, a = 'start', c = '#d4d4d4', s = 1, code = false, w, children }) {
  return <text x={x} y={y} textAnchor={a} style={{ fill: c, fontSize: f * s, fontFamily: code ? mono : undefined, fontWeight: w }}>{children}</text>;
}

function Arrow({ x1, y1, x2, y2, c = pale, dashed = false, f, width = 1.8 }) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = f * .55;
  return <g>
    <line x1={x1} y1={y1} x2={x2 - ux * h * .6} y2={y2 - uy * h * .6} stroke={c} strokeWidth={width} strokeDasharray={dashed ? '6 4' : undefined} />
    <path d={`M${x2},${y2}L${x2 - ux * h + uy * h * .5},${y2 - uy * h - ux * h * .5}L${x2 - ux * h - uy * h * .5},${y2 - uy * h + ux * h * .5}Z`} fill={c} />
  </g>;
}

// f = drawing text size: the reader's text size, reduced only when the column is too narrow
// for the drawing's layout grid (units = columns of f).
const fit = (width, font, units) => Math.max(10, Math.min(font, width / units));

/* ---------- Optimizer / scheduler handshake (L05, extended in L28) ---------- */
// Smallest drawing size at which the .85-scaled labels still render at 12 CSS px.
const minLabel = 12 / .85;
export function Handshake(props) {
  return <Measure>{({ width, font }) => {
    const { title, fields, steps, prepared } = props;
    const longest = Math.max(...fields.map((name, i) => `${name} ${n(prepared[i])}`.length), ...steps.flatMap(s => s.values.map((v, i) => `${fields[i]} ${n(v)}`.length)));
    const cwU = Math.max(5.5, longest * .6 + 1.4), units = 3 + cwU + 3.2 + 11.5 + 1;
    if (width / units < Math.min(font, minLabel)) return <StackedHandshake {...props} width={width} font={font} cwU={cwU} />;
    return <WideHandshake {...props} width={width} font={font} cwU={cwU} units={units} />;
  }}</Measure>;
}

// Narrow columns: one vertical flow. Stored cell → read → optimizer.step() → scheduler.step()
// → write → next stored cell, with a key naming the two kinds of box.
function StackedHandshake({ title, fields, steps, prepared, preparedNote, events, width, font, cwU }) {
  const notes = preparedNote.flatMap(t => t.length > 24 && t.includes('; ') ? t.split(/(?<=;) /) : [t]);
  const textU = (t, s) => t.length * .6 * s;
  const boxU = Math.max(10.5, textU('optimizer.step()', .92) + 1.4, ...steps.flatMap(s => [textU(s.read, .85), textU(s.write, .85)]).map(u => u + 1.4));
  const keyU = 1.6 + Math.max(textU('param_groups[0]', .9), textU('events, in order', .9));
  const bodyU = Math.max(cwU, boxU, keyU, ...notes.map(t => textU(t, .85)));
  const lead = 2.4, units = .5 + lead + bodyU + .5;
  const f = Math.max(minLabel, Math.min(font, width / units)), pad = f * .5;
  const x0 = pad + lead * f, avail = width - x0 - pad;
  const cw = cwU * f, bw = Math.max(boxU * f, Math.min(avail, 14 * f));
  const ch = fields.length * 1.9 * f + .5 * f, boxH = 2.9 * f, gap = 2.3 * f, join = 1.1 * f, ax = x0 + 1.4 * f;
  const top = 3.4 * f, stepH = ch + gap + boxH + join + boxH + gap;
  const ys = steps.map((_, i) => top + i * stepH), yPrep = top + steps.length * stepH;
  const height = yPrep + ch + (notes.length * 1.25 + .8) * f, total = Math.max(x0 + Math.max(cw, bw) + pad, width);
  const cell = (x, y, values, hollow, key) => <g key={key}>
    <rect x={x} y={y} width={cw} height={ch} rx={3} fill={hollow ? 'none' : 'rgba(233,180,76,.13)'} stroke={ink.amber} strokeWidth={hollow ? 1.5 : 2} strokeDasharray={hollow ? '5 4' : undefined} />
    {values.map((v, i) => <Txt key={i} f={f} x={x + .6 * f} y={y + (i + 1) * 1.9 * f - .25 * f} c={i ? ink.cyan : ink.amber} code>{`${fields[i]} ${n(v)}`}</Txt>)}
  </g>;
  return <svg width={Math.min(width, total)} height={height} viewBox={`0 0 ${total} ${height}`} role="img" aria-label={title} style={{ fontSize: f, display: 'block', marginInline: 'auto', maxWidth: '100%' }}>
    <rect x={pad} y={.45 * f} width={1.1 * f} height={.8 * f} rx={2} fill="rgba(233,180,76,.13)" stroke={ink.amber} strokeWidth="1.5" />
    <Txt f={f} x={pad + 1.6 * f} y={1.2 * f} c={pale} code s={.9}>param_groups[0]</Txt>
    <rect x={pad} y={1.75 * f} width={1.1 * f} height={.8 * f} rx={2} fill="#1b1b1b" stroke={pale} strokeWidth="1.2" />
    <Txt f={f} x={pad + 1.6 * f} y={2.5 * f} c={pale} s={.9}>events, in order</Txt>
    {steps.map((s, i) => {
      const y = ys[i], oy = y + ch + gap, sy = oy + boxH + join, nextY = i + 1 < steps.length ? ys[i + 1] : yPrep;
      return <g key={s.u}>
        <Txt f={f} x={pad} y={y + ch / 2 + .35 * f} c="#bdbdbd" s={.85}>{`u=${s.u}`}</Txt>
        {cell(x0, y, s.values, false)}
        <Arrow f={f} x1={ax} y1={y + ch} x2={ax} y2={oy} c={ink.amber} />
        <Txt f={f} x={ax + .8 * f} y={y + ch + gap / 2 + .35 * f} c={ink.amber} s={.85}>read</Txt>
        <rect x={x0} y={oy} width={bw} height={boxH} rx={3} fill="#1b1b1b" stroke={pale} />
        <Txt f={f} x={x0 + .6 * f} y={oy + 1.2 * f} c="#eeeeee" code s={.92}>optimizer.step()</Txt>
        <Txt f={f} x={x0 + .6 * f} y={oy + 2.4 * f} c="#c8c8c8" s={.85}>{s.read}</Txt>
        <line x1={x0 + bw / 2} y1={oy + boxH} x2={x0 + bw / 2} y2={sy} stroke={faint} strokeWidth="1.5" />
        <rect x={x0} y={sy} width={bw} height={boxH} rx={3} fill="#1b1b1b" stroke={pale} strokeDasharray="5 3" />
        <Txt f={f} x={x0 + .6 * f} y={sy + 1.2 * f} c="#eeeeee" code s={.92}>scheduler.step()</Txt>
        <Txt f={f} x={x0 + .6 * f} y={sy + 2.4 * f} c="#c8c8c8" s={.85}>{s.write}</Txt>
        <Arrow f={f} x1={ax} y1={sy + boxH} x2={ax} y2={nextY} c={ink.amber} dashed />
        <Txt f={f} x={ax + .8 * f} y={sy + boxH + gap / 2 + .35 * f} c={ink.amber} s={.85}>write</Txt>
      </g>;
    })}
    {cell(x0, yPrep, prepared, true, 'prepared')}
    {notes.map((t, i) => <Txt key={i} f={f} x={x0} y={yPrep + ch + (1.3 + 1.25 * i) * f} c="#bdbdbd" s={.85}>{t}</Txt>)}
    {events}
  </svg>;
}

function WideHandshake({ title, fields, steps, prepared, preparedNote, events, width, font, cwU, units }) {
  {
    const f = fit(width, font, units), pad = f * .5;
    const cw = cwU * f, ch = fields.length * 1.9 * f + .5 * f, bw = Math.min(14 * f, width - (pad + 3 * f + cw + 3.2 * f) - pad);
    const x0 = pad + 3 * f, x1 = x0 + cw + 3.2 * f, boxH = 2.9 * f, rowH = Math.max(ch, boxH) + 6.2 * f;
    const top = 2.6 * f, ys = steps.map((_, i) => top + i * rowH), yPrep = top + steps.length * rowH;
    const height = yPrep + ch + 3.2 * f, total = x1 + bw + pad;
    const cell = (x, y, values, hollow, key) => <g key={key}>
      <rect x={x} y={y} width={cw} height={ch} rx={3} fill={hollow ? 'none' : 'rgba(233,180,76,.13)'} stroke={ink.amber} strokeWidth={hollow ? 1.5 : 2} strokeDasharray={hollow ? '5 4' : undefined} />
      {values.map((v, i) => <Txt key={i} f={f} x={x + .6 * f} y={y + (i + 1) * 1.9 * f - .25 * f} c={i ? ink.cyan : ink.amber} code>{`${fields[i]} ${n(v)}`}</Txt>)}
    </g>;
    return <svg width={Math.min(width, total)} height={height} viewBox={`0 0 ${total} ${height}`} role="img" aria-label={title} style={{ fontSize: f, display: 'block', marginInline: 'auto', maxWidth: '100%' }}>
      <Txt f={f} x={x0} y={1.3 * f} c={pale} code s={.9}>param_groups[0]</Txt>
      <Txt f={f} x={x1} y={1.3 * f} c={pale} s={.9}>events, in order</Txt>
      {steps.map((s, i) => {
        const y = ys[i], cy = y + ch / 2, oy = y + (ch - boxH) / 2, sy = oy + boxH + 1.7 * f;
        const nextY = i + 1 < steps.length ? ys[i + 1] : yPrep;
        return <g key={s.u}>
          <Txt f={f} x={pad} y={cy + .35 * f} c="#bdbdbd" s={.85}>{`u=${s.u}`}</Txt>
          {cell(x0, y, s.values, false)}
          <Arrow f={f} x1={x0 + cw} y1={cy} x2={x1} y2={cy} c={ink.amber} />
          <Txt f={f} x={(x0 + cw + x1) / 2} y={cy + 1.15 * f} a="middle" c={ink.amber} s={.85}>read</Txt>
          <rect x={x1} y={oy} width={bw} height={boxH} rx={3} fill="#1b1b1b" stroke={pale} />
          <Txt f={f} x={x1 + .6 * f} y={oy + 1.2 * f} c="#eeeeee" code s={.92}>optimizer.step()</Txt>
          <Txt f={f} x={x1 + .6 * f} y={oy + 2.4 * f} c="#c8c8c8" s={.85}>{s.read}</Txt>
          <line x1={x1 + bw / 2} y1={oy + boxH} x2={x1 + bw / 2} y2={sy} stroke={faint} strokeWidth="1.5" />
          <rect x={x1} y={sy} width={bw} height={boxH} rx={3} fill="#1b1b1b" stroke={pale} strokeDasharray="5 3" />
          <Txt f={f} x={x1 + .6 * f} y={sy + 1.2 * f} c="#eeeeee" code s={.92}>scheduler.step()</Txt>
          <Txt f={f} x={x1 + .6 * f} y={sy + 2.4 * f} c="#c8c8c8" s={.85}>{s.write}</Txt>
          <Arrow f={f} x1={x1} y1={sy + boxH / 2} x2={x0 + cw} y2={nextY + ch / 2} c={ink.amber} dashed />
          <Txt f={f} x={x1 - .5 * f} y={sy + boxH / 2 - .4 * f} a="end" c={ink.amber} s={.85}>write</Txt>
        </g>;
      })}
      {cell(x0, yPrep, prepared, true, 'prepared')}
      <Txt f={f} x={x0} y={yPrep + ch + 1.3 * f} c="#bdbdbd" s={.85}>{preparedNote[0]}</Txt>
      {preparedNote[1] && <Txt f={f} x={x0} y={yPrep + ch + 2.5 * f} c="#bdbdbd" s={.85}>{preparedNote[1]}</Txt>}
      {events}
    </svg>;
  }
}

/* ---------- Plateau registers (L36) ---------- */
const registerSnapshots = [
  { label: 'Before observation 2', values: ['.9', '0', '0', '.2'], changed: [] },
  { label: 'After observation 2 (metric .9)', values: ['.9', '1', '0', '.2'], changed: [1] },
  { label: 'After observation 3 (metric .89)', values: ['.9', '0', '1', '.1'], changed: [1, 2, 3] },
];
const registerTests = [
  ['is .9 < .9 − .02 = .88?  no', '→ bad + 1 = 1', 'is bad 1 > patience 1?  no → keep .2'],
  ['is .89 < .88?  no → bad = 2', 'bad 2 > patience 1 → rate × .5 = .1', 'start cooldown = 1, reset bad = 0'],
];
export function PlateauRegisters() {
  return <Measure>{({ width, font }) => {
    const f = fit(width, font, 22), pad = f * .5, names = ['best', 'bad', 'cooldown', 'rate'];
    const gap = .5 * f, cw = Math.min(7 * f, (width - 2 * pad - 3 * gap) / 4), total = Math.min(width, 2 * pad + 4 * cw + 3 * gap + 0);
    const snapH = 1.6 * f + 3.1 * f, testH = 5.1 * f;
    const y = i => i * (snapH + testH);
    const height = 3 * snapH + 2 * testH + .5 * f;
    return <svg width={total} height={height} viewBox={`0 0 ${total} ${height}`} role="img" aria-label="Four plateau registers before observation 2, after it and after observation 3; bad, cooldown and rate change as described." style={{ fontSize: f, display: 'block', maxWidth: '100%' }}>
      {registerSnapshots.map((snap, i) => <g key={i}>
        <Txt f={f} x={pad} y={y(i) + 1.1 * f} c="#e6e6e6" s={.9}>{snap.label}</Txt>
        {names.map((name, j) => {
          const x = pad + j * (cw + gap), top = y(i) + 1.6 * f, on = snap.changed.includes(j);
          return <g key={name}>
            <rect x={x} y={top} width={cw} height={3 * f} rx={3} fill="#1b1b1b" stroke={on ? ink.amber : '#6a6a6a'} strokeWidth={on ? 2.4 : 1.2} />
            <Txt f={f} x={x + cw / 2} y={top + 1.1 * f} a="middle" c="#aaaaaa" s={.85} code>{name}</Txt>
            <Txt f={f} x={x + cw / 2} y={top + 2.5 * f} a="middle" c={on ? ink.amber : '#e0e0e0'} s={1.05} w={600}>{snap.values[j]}</Txt>
          </g>;
        })}
        {i < 2 && <g>
          <Arrow f={f} x1={pad + 1.2 * f} y1={y(i) + snapH + .25 * f} x2={pad + 1.2 * f} y2={y(i + 1) + .2 * f} c={ink.cyan} />
          {registerTests[i].map((t, k) => <Txt key={k} f={f} x={pad + 2.6 * f} y={y(i) + snapH + (k + 1) * 1.3 * f} c={k === 0 ? ink.cyan : k === 2 && i === 1 ? ink.amber : '#d0d0d0'} s={.85}>{t}</Txt>)}
        </g>}
      </g>)}
    </svg>;
  }}</Measure>;
}

/* ---------- Sequential probe versus branched trials (L34) ---------- */
function LossPanel({ x0, y0, w, h, f, title, children }) {
  const X = t => x0 + (t + .45) / 1.65 * w, Y = l => y0 + h - 1.6 * f - l / 1.1 * (h - 3.4 * f);
  const curve = Array.from({ length: 41 }, (_, i) => -.45 + 1.495 * i / 40).map((t, i) => `${i ? 'L' : 'M'}${X(t)},${Y(t * t)}`).join('');
  return <g>
    <line x1={x0} x2={x0 + w} y1={Y(0)} y2={Y(0)} className="lr-axis" />
    <line x1={X(0)} x2={X(0)} y1={Y(0) - 3} y2={Y(0) + 3} className="lr-axis" />
    <Txt f={f} x={X(0)} y={Y(0) + 1.15 * f} a="middle" c="#aaaaaa" s={.85}>θ = 0</Txt>
    <path d={curve} fill="none" stroke="#6a6a6a" strokeWidth="1.5" />
    <Txt f={f} x={X(-.42)} y={Y(.25) - .5 * f} c="#aaaaaa" s={.85}>loss θ²</Txt>
    {children(X, Y)}
    {title.map((t, i) => <Txt key={i} f={f} x={x0 + w / 2} y={y0 + h + (i + .95) * 1.25 * f} a="middle" c="#e6e6e6" s={.85}>{t}</Txt>)}
  </g>;
}
export function ProbeSketch() {
  return <Measure>{({ width, font }) => {
    const f = fit(width, font, 20), side = width >= 34 * f, w = side ? (width - 2 * f) / 2 : width - f, h = Math.min(w * .62, 13 * f) + 2 * f;
    const height = side ? h + 3.3 * f : 2 * h + 7 * f;
    const probe = [[1, .1], [.8, .3], [.32, .9], [-.256]];
    const A = [1, .8, .64], B = [1, .2, .04];
    return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Sequential probe: one parameter path on loss θ² from 1 to .8, .32 and −.256 with rates .1, .3 and .9. Branched trials: a saved state at 1 with branch A at rate .1 to .8 and .64 and branch B at rate .4 to .2 and .04." style={{ fontSize: f }}>
      <LossPanel x0={f * .5} y0={0} w={w} h={h} f={f} title={['Sequential probe: one path,', 'observations not independent']}>{(X, Y) => <g>
        {probe.slice(0, 3).map(([t, eta], i) => {
          const u = probe[i + 1][0], mx = (X(t) + X(u)) / 2, my = (Y(t * t) + Y(u * u)) / 2;
          return <g key={i}><Arrow f={f} x1={X(t)} y1={Y(t * t)} x2={X(u)} y2={Y(u * u)} c={ink.amber} />
            {/* Steep segments: the label sits off the segment on its lower-right side; the flat one above it. */}
            {(() => { const dx = X(u) - X(t), dy = Y(u * u) - Y(t * t), L = Math.hypot(dx, dy) || 1, nx = Math.abs(dy / L), ny = Math.sign(dy) * dx / L * -1;
              return <Txt f={f} x={i === 2 ? mx - .2 * f : mx + nx * .6 * f} y={i === 2 ? my - .9 * f : my + Math.abs(ny) * .6 * f + .85 * f} a={i === 2 ? 'middle' : 'start'} c={ink.amber} s={.85}>{`η=${n(eta)}`}</Txt>; })()}</g>;
        })}
        {/* θ₂ and θ₃ sit just above the axis, so their names go below it, beside "θ = 0". */}
        {probe.map(([t], i) => <g key={i}><Mark x={X(t)} y={Y(t * t)} colour={ink.amber} size={f * .26} /><Txt f={f} x={X(t) + (i === 3 ? .3 * f : i === 2 ? .1 * f : .5 * f)} y={i >= 2 ? Y(0) + 1.15 * f : Y(t * t) + .35 * f} a={i === 3 ? 'end' : i === 2 ? 'middle' : 'start'} c="#d6d6d6" s={.85}>{`θ${'₀₁₂₃'[i]}`}</Txt></g>)}
      </g>}</LossPanel>
      <LossPanel x0={side ? w + 1.5 * f : f * .5} y0={side ? 0 : h + 3.7 * f} w={w} h={h} f={f} title={['Branched trials: independent runs', 'from the same saved state S']}>{(X, Y) => <g>
        {[[A, ink.cyan, ['A: η=.1', '2 updates']], [B, ink.violet, ['B: η=.4', '2 updates']]].map(([path, c, label], k) => <g key={k}>
          {path.slice(0, 2).map((t, i) => <Arrow key={i} f={f} x1={X(t)} y1={Y(t * t)} x2={X(path[i + 1])} y2={Y(path[i + 1] ** 2)} c={c} dashed />)}
          {path.slice(1).map((t, i) => <Mark key={i} x={X(t)} y={Y(t * t)} colour={c} shape={k ? 'diamond' : 'triangle'} size={f * .26} />)}
          {label.map((t, m) => <Txt key={m} f={f} x={k ? X(.2) - .6 * f : X(.64) + .6 * f} y={(k ? Y(.04) - 2.3 * f : Y(.41) + 1.1 * f) + m * 1.15 * f} a={k ? 'end' : 'start'} c={c} s={.85}>{t}</Txt>)}
        </g>)}
        <rect x={X(1) - f * .32} y={Y(1) - f * .32} width={f * .64} height={f * .64} fill={pale} />
        <Txt f={f} x={X(1) - .6 * f} y={Y(1) + .35 * f} a="end" c={pale} s={.85}>S saved</Txt>
      </g>}</LossPanel>
    </svg>;
  }}</Measure>;
}

/* ---------- Checkpoint fields and what each feeds (L42) ---------- */
const checkpointRows = [
  ['weights', '2 coefficients', ['next prediction', 'and gradient']],
  ['optimizer', 'momentum buffers', ['next displacement']],
  ['scheduler', 'clock at 5 of 11', ['next used rate']],
  ['completed', '5 updates', ['next event index']],
  ['generator', 'CPU RNG bytes', ['next random sample']],
];
export function CheckpointFields() {
  return <Measure>{({ width, font }) => {
    const f = fit(width, font, 23), pad = .5 * f, lw = 9.6 * f, rw = Math.min(10.5 * f, width - 2 * pad - lw - 2.8 * f);
    const rowH = 3.3 * f, top = 2.2 * f, x1 = pad + lw + 2.8 * f, total = x1 + rw + pad;
    const nodeY = top + 5 * rowH + 1.4 * f, height = nodeY + 3.2 * f;
    return <svg width={Math.min(width, total)} height={height} viewBox={`0 0 ${total} ${height}`} role="img" aria-label="Five saved checkpoint fields, each connected to the part of the next transition it determines; all five together give the same next update." style={{ fontSize: f, display: 'block', marginInline: 'auto', maxWidth: '100%' }}>
      <Txt f={f} x={pad} y={1.3 * f} c="#e6e6e6" s={.88}>Checkpoint after 5 updates</Txt>
      <Txt f={f} x={x1} y={1.3 * f} c="#e6e6e6" s={.88}>What it determines</Txt>
      <rect x={pad - .25 * f} y={top - .3 * f} width={lw + .5 * f} height={5 * rowH - .2 * f} rx={4} fill="none" stroke={pale} strokeDasharray="3 3" />
      {checkpointRows.map(([name, value, use], i) => {
        const y = top + i * rowH, cy = y + 1.35 * f;
        return <g key={name}>
          <rect x={pad} y={y} width={lw} height={2.7 * f} rx={3} fill="#1d1d1d" stroke={pale} />
          <Txt f={f} x={pad + .5 * f} y={y + 1.1 * f} c={pale} code s={.85}>{name}</Txt>
          <Txt f={f} x={pad + .5 * f} y={y + 2.25 * f} c="#bdbdbd" s={.85}>{value}</Txt>
          <Arrow f={f} x1={pad + lw} y1={cy} x2={x1} y2={cy} c={ink.amber} />
          <rect x={x1} y={y} width={rw} height={2.7 * f} rx={3} fill="none" stroke="#6a6a6a" />
          {use.map((t, k) => <Txt key={k} f={f} x={x1 + .5 * f} y={y + (use.length === 1 ? 1.65 : 1.1 + k * 1.15) * f} c="#dedede" s={.85}>{t}</Txt>)}
          <line x1={x1 + rw * .5} y1={y + 2.7 * f} x2={x1 + rw * .5} y2={y + rowH} stroke={faint} />
        </g>;
      })}
      <Arrow f={f} x1={x1 + rw * .5} y1={top + 5 * rowH - .6 * f} x2={x1 + rw * .5} y2={nodeY} c={ink.amber} />
      <rect x={pad} y={nodeY} width={total - 2 * pad} height={2.4 * f} rx={3} fill="rgba(233,180,76,.13)" stroke={ink.amber} strokeWidth="2" />
      <Txt f={f} x={total / 2} y={nodeY + 1.55 * f} a="middle" c={ink.amber} s={.85}>restore all five → the same update 5</Txt>
    </svg>;
  }}</Measure>;
}

/* ---------- Suffix proof: early block versus late tail (L21) ---------- */
export function SuffixProof() {
  return <Measure>{({ width, font }) => {
    const f = fit(width, font, 22), pad = .5 * f, cells = 12, J = 4, j = 1;
    const cw = Math.min(2.6 * f, (width - 2 * pad - 2.2 * f) / (cells + 1)), x = k => pad + k * cw;
    const total = Math.min(width, x(cells + 1) + 2.2 * f), rowY = 6.6 * f, ch = 2 * f, height = rowY + ch + 8.2 * f;
    return <svg width={total} height={height} viewBox={`0 0 ${total} ${height}`} role="img" aria-label="Index cells 0 to 11 split at J=4; an early injection at j=1 is followed by a long run of later factors, and every late injection has suffix products at most 1." style={{ fontSize: f, display: 'block', maxWidth: '100%' }}>
      <path d={`M${x(j + 1)},${rowY - .5 * f}V${rowY - 1.1 * f}H${x(cells)}V${rowY - .5 * f}`} fill="none" stroke={ink.cyan} strokeWidth="1.6" />
      <Txt f={f} x={x(j + 1)} y={rowY - 4.35 * f} c={ink.rose} s={.85}>early injection at j: η² σ² enters once</Txt>
      <Txt f={f} x={x(j + 1)} y={rowY - 3.0 * f} c={ink.cyan} s={.85}>then × every later q²:</Txt>
      <Txt f={f} x={x(j + 1)} y={rowY - 1.75 * f} c={ink.cyan} s={.85}>product → 0 as T grows</Txt>
      {Array.from({ length: cells }, (_, k) => <g key={k}>
        <rect x={x(k) + 1} y={rowY} width={cw - 2} height={ch} fill={k < J ? '#2a2a2a' : '#1a1a1a'} stroke={k < J ? '#6a6a6a' : ink.cyan} strokeWidth={k < J ? 1 : 1.2} />
        <Txt f={f} x={x(k) + cw / 2} y={rowY + 1.3 * f} a="middle" c={k === j ? ink.rose : '#cfcfcf'} s={.85}>{k === j ? 'j' : k === J ? 'J' : k}</Txt>
      </g>)}
      <rect x={x(cells) + 1} y={rowY} width={cw - 2} height={ch} fill="none" stroke={ink.cyan} strokeDasharray="3 3" />
      <Txt f={f} x={x(cells) + cw / 2} y={rowY + 1.3 * f} a="middle" c={ink.cyan} s={.85}>…</Txt>
      <Txt f={f} x={x(cells + 1) + .2 * f} y={rowY + 1.3 * f} c="#cfcfcf" s={.85}>T</Txt>
      <circle cx={x(j) + cw / 2} cy={rowY - .5 * f} r={f * .28} fill={ink.rose} />
      <line x1={x(J)} x2={x(J)} y1={rowY - .4 * f} y2={rowY + ch + 1.1 * f} stroke="#e0e0e0" strokeWidth="2" />
      <path d={`M${x(0)},${rowY + ch + .5 * f}V${rowY + ch + 1.1 * f}H${x(J) - .3 * f}V${rowY + ch + .5 * f}`} fill="none" stroke="#9a9a9a" />
      <Txt f={f} x={x(0)} y={rowY + ch + 2.4 * f} c="#cfcfcf" s={.85}>early block before J:</Txt>
      <Txt f={f} x={x(0)} y={rowY + ch + 3.6 * f} c="#cfcfcf" s={.85}>finitely many terms, each → 0</Txt>
      <path d={`M${x(J) + .3 * f},${rowY + ch + .5 * f}V${rowY + ch + 1.1 * f}H${x(cells + 1)}V${rowY + ch + .5 * f}`} fill="none" stroke={ink.cyan} />
      <Txt f={f} x={x(J) + .5 * f} y={rowY + ch + 5.1 * f} c={ink.cyan} s={.85}>late tail j ≥ J: every suffix ≤ 1,</Txt>
      <Txt f={f} x={x(J) + .5 * f} y={rowY + ch + 6.3 * f} c={ink.cyan} s={.85}>so tail ≤ S² × (sum of η² from J on)</Txt>
      <Txt f={f} x={x(J) + .5 * f} y={rowY + ch + 7.5 * f} c={ink.cyan} s={.85}>which is small once J is large</Txt>
    </svg>;
  }}</Measure>;
}

/* ---------- Matched-stream policy comparison (L44) ---------- */
const streamResults = {
  constant: [.076153, .189687, .08856],
  linear: [.075919, .066271, .076825],
  cosine: [.073893, .065025, .078241],
};
const streams = [2, 7, 19];
function spread(items, gap, low, high) {
  const sorted = [...items].sort((a, b) => a.y - b.y);
  for (let i = 1; i < sorted.length; i++) sorted[i].y = Math.max(sorted[i].y, sorted[i - 1].y + gap);
  const over = sorted.at(-1).y - high;
  if (over > 0) sorted.forEach(s => { s.y -= over; });
  for (let i = sorted.length - 2; i >= 0; i--) sorted[i].y = Math.min(sorted[i].y, sorted[i + 1].y - gap);
  if (sorted[0].y < low) sorted.forEach((s, i) => { s.y = low + i * gap; });
  return items;
}
function StreamPanel({ f, width, keys, domain, ticks, title, outlier }) {
  const left = 3.4 * f, right = 5.4 * f, top = 1.4 * f, h = (keys.length === 3 ? 12 : 9.5) * f, bottom = 3.4 * f, height = top + h + bottom;
  const X = i => left + (i + .5) * (width - left - right) / keys.length;
  const Y = v => top + h - (v - domain[0]) / (domain[1] - domain[0]) * h;
  const labels = spread(streams.map((s, k) => ({ s, y: Y(streamResults[keys.at(-1)][k]) + .35 * f, k })), 1.05 * f, top, top + h);
  return <div className="lr-stream-panel"><p className="lr-plot-title">{title}</p>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}. ${keys.map(k => `${scheduleIdentity[k].label}: ${streamResults[k].map(v => n(v)).join(', ')}`).join('; ')}.`} style={{ fontSize: f, display: 'block' }}>
      {ticks.map(v => <g key={v}><line x1={left} x2={width - right + f} y1={Y(v)} y2={Y(v)} className={v === 0 ? 'lr-axis' : 'lr-grid'} /><Txt f={f} x={left - .5 * f} y={Y(v) + .35 * f} a="end" c="#bcbcbc" s={.85}>{n(v)}</Txt></g>)}
      {streams.map((s, k) => <path key={s} d={keys.map((key, i) => `${i ? 'L' : 'M'}${X(i)},${Y(streamResults[key][k])}`).join('')} fill="none" stroke={line} strokeWidth="1.2" />)}
      {labels.map(({ s, y, k }) => <g key={s}><line x1={X(keys.length - 1) + .5 * f} x2={width - right + .5 * f} y1={Y(streamResults[keys.at(-1)][k])} y2={y - .35 * f} stroke={faint} /><Txt f={f} x={width - right + .7 * f} y={y} c="#cfcfcf" s={.85}>{`stream ${s}`}</Txt></g>)}
      {keys.map((key, i) => {
        const id = scheduleIdentity[key], vals = streamResults[key], mean = vals.reduce((a, b) => a + b, 0) / 3;
        return <g key={key}>
          {keys.length === 3 && <><line x1={X(i) - 1.3 * f} x2={X(i) + 1.3 * f} y1={Y(mean)} y2={Y(mean)} stroke="#f2f2f2" strokeWidth="2" /></>}
          {vals.map((v, k) => <Mark key={k} x={X(i)} y={Y(v)} colour={id.colour} shape={id.shape} size={f * .3} />)}
          <Txt f={f} x={X(i)} y={top + h + 1.3 * f} a="middle" c={id.colour} s={.85}>{key === 'cosine' ? 'warmup/cos' : id.label.toLowerCase()}</Txt>
          {keys.length === 3 && <Txt f={f} x={X(i)} y={top + h + 2.5 * f} a="middle" c="#bdbdbd" s={.85}>{`mean ${n(mean, 3).replace(/^0\./, '.')}`}</Txt>}
        </g>;
      })}
      {outlier && <Txt f={f} x={X(0) + .7 * f} y={Y(domain[1]) - .45 * f} c="#e6e6e6" s={.85}>stream 7: .1897</Txt>}
    </svg></div>;
}
export function PolicyStreams() {
  return <Measure>{({ width, font }) => {
    const f = fit(width, font, 24);
    return <div>
      <StreamPanel f={f} width={width} keys={['constant', 'linear', 'cosine']} domain={[0, .2]} ticks={[0, .1, .2]} outlier title="Validation MSE of nine matched runs, zero-based scale" />
      <StreamPanel f={f} width={width} keys={['linear', 'cosine']} domain={[.06, .08]} ticks={[.06, .07, .08]} title="Magnification .06–.08: linear versus warmup/cosine" />
    </div>;
  }}</Measure>;
}
