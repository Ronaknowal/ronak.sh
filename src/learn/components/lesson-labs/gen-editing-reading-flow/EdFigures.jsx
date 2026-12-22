import { C, Canvas, Cells, Figure, Key, L, Mark, Op, Pixels, R, T, Waiting, ink, num, useSaved } from './EdShared.jsx';

/* Static drawings of the image and video editing lesson, and the two drawings its labs share:
 * Pairs (source and result side by side) and Trade (edit made against content kept). */

/** Rows of source strip and result strip, with the words that say what should change. */
export function Pairs({ source, result, side, words, heads = ['source', 'result'], label, resultC = ink.param, dots }) {
  return <Canvas label={label} height={source.length * 66 + 15} max={290}>
    {E => { const cell = Math.min(6, (E - 14) / 40), w = 20 * cell, x2 = E - w;
      return <g>
        <T x={w / 2} y={10} c={ink.input}>{heads[0]}</T><T x={x2 + w / 2} y={10} c={resultC}>{heads[1]}</T>
        {source.map((values, i) => { const y = 16 + i * 66;
          return <g key={i}>
            <T x={E / 2} y={y + 10} c={ink.text}>{words[i]}</T>
            <Pixels x={0} y={y + 14} values={values} cell={cell} c={ink.input} holes={dots && dots[i]} />
            <Pixels x={x2} y={y + 14} values={result[i]} cell={cell} c={resultC} box={side[i] === undefined ? null : [side[i] * 10, 0, 10, 8]} />
          </g>; })}
      </g>; }}
  </Canvas>;
}

/** Edit made (upwards) against change of the half that should stay (to the right).
 *  The axes run from `low` to 1 and from 0 to `reach`; points beyond them are left out. */
export function Trade({ series, reach = 0.4, low = 0, now, label, marks = [] }) {
  return <Canvas label={label} height={206} max={330}>
    {E => { const left = 42, right = E - 8, top = 26, bottom = 162;
      const px = v => left + v / reach * (right - left), py = v => bottom - (v - low) / (1 - low) * (bottom - top);
      const step = reach > 0.15 ? 0.1 : 0.02, ticks = Array.from({ length: Math.round(reach / step) + 1 }, (_, i) => i * step), inside = p => p.kept <= reach && p.edited >= low;
      return <g>
        <T x={2} y={11} a="start" c={ink.muted}>share edited as asked</T>
        {[0, 1, 2, 3, 4].map(i => low + i * (1 - low) / 4).map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 11} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
        {ticks.map((v, i) => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), bottom], [px(v), bottom + 3]]} /><T x={px(v)} y={bottom + 18} a={i === ticks.length - 1 ? 'end' : 'middle'} c={ink.muted}>{num(v, 2)}</T></g>)}
        <T x={(left + right) / 2} y={bottom + 34} c={ink.muted}>RMS change of the kept half</T>
        {marks.map(m => <L key={m.at} plain c={ink.exact} sw={1.4} dash="5 4" p={[[px(m.at), top], [px(m.at), bottom]]} />)}
        {series.map(all => ({ ...all, points: all.points.filter(inside) })).map(s => <g key={s.name}>
          {s.points.length > 1 && <L plain c={s.c} sw={1.5} dash={s.dash} p={s.points.map(p => [px(p.kept), py(p.edited)])} />}
          {s.points.map((p, i) => <Mark key={i} x={px(p.kept)} y={py(p.edited)} shape={s.shape} c={s.c} size={3} hollow={s.hollow} />)}
        </g>)}
        {now && <C x={px(now.kept)} y={py(now.edited)} r={7} c={ink.text} fill="none" sw={2} />}
      </g>; }}
  </Canvas>;
}

export const NAMES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/* ------------------------------------------------------------ section 1: the task */

export function TaskFigure() {
  const { data, error } = useSaved('sdedit.json');
  if (!data) return <Waiting error={error} what="scenes" />;
  return <Figure id="ged-task">
    <Canvas label={`Three real scenes, each a strip of 20 by 8 pixels with two handwritten digits. ${[0, 1, 2].map(i => `Scene ${i + 1} shows ${data.before[i]}; the new prompt is ${data.after[i]}, so the ${data.side[i] ? 'right' : 'left'} half must change and the other half must stay.`).join(' ')}`} height={3 * 82} max={260}>
      {E => { const cell = Math.min(8, E / 30), w = 20 * cell, x = (E - w) / 2;
        return <g>{[0, 1, 2].map(i => { const y = i * 82, k = data.side[i];
          return <g key={i}>
            <T x={E / 2} y={y + 10} c={ink.text}>{`${data.before[i]} → ${data.after[i]}`}</T>
            <Pixels x={x} y={y + 14} values={data.source[i]} cell={cell} c={ink.input} box={[k * 10, 0, 10, 8]} />
          </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'amber box: the half to change', line: true, c: ink.param }, { name: 'the rest: the half to keep', line: true, c: ink.input }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3: one step of filling by replacement */

export function ReplaceFigure() {
  const grid = (x, y, rows, c) => <Cells x={x} y={y} rows={rows} w={20} h={17} c={c} />;
  return <Figure id="ged-replace">
    <Canvas label="One sampling step of filling a hole by replacement, for a strip of four pixels whose last two are missing. The known picture is noised to the level of the current step. The model's own state supplies the two missing pixels. The two are joined: known pixels from the noised picture, missing ones from the state. The joined strip goes into the ordinary model, which takes one step down, and the loop repeats." height={236} max={280}>
      {E => { const w = 80, xa = 2, xb = E - w - 16, mid = E / 2;
        return <g>
          <T x={xa} y={10} a="start" c={ink.input}>known picture</T>
          <Cells x={xa} y={15} rows={[['k', 'k', '', '']]} w={20} h={17} c={ink.input} />
          <T x={xb + w} y={10} a="end" c={ink.computed}>model’s state</T>
          <Cells x={xb} y={15} rows={[['·', '·', 'u', 'u']]} w={20} h={17} c={ink.computed} />
          <L c={ink.input} p={[[xa + 40, 34], [xa + 40, 74]]} />
          <T x={xa + 46} y={50} a="start" c={ink.noise}>+ noise</T>
          <T x={xa + 46} y={64} a="start" c={ink.noise}>of step t</T>
          <Cells x={xa} y={75} rows={[['k̃', 'k̃', '', '']]} w={20} h={17} c={ink.input} />
          <L c={ink.input} p={[[xa + 40, 94], [xa + 40, 118], [mid - 9, 118]]} />
          <L c={ink.computed} p={[[xb + 60, 34], [xb + 60, 118], [mid + 9, 118]]} />
          <Op x={mid} y={118}>+</Op>
          <L c={ink.text} p={[[mid, 127], [mid, 140]]} />
          {grid(mid - 40, 141, [['k̃', 'k̃', 'u', 'u']], ink.param)}
          <L c={ink.text} p={[[mid, 160], [mid, 174]]} />
          <R x={mid - 62} y={175} w={124} h={20} c={ink.neutral} r={4} /><T x={mid} y={188.6} c={ink.neutral}>model, one step</T>
          <L c={ink.computed} p={[[mid, 196], [mid, 212], [E - 3, 212], [E - 3, 23.5], [xb + w + 1, 23.5]]} />
          <T x={mid} y={228} c={ink.computed}>new state, repeat</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'known pixels (k), noised for the step (k̃)', line: true, c: ink.input }, { name: 'missing pixels (u), from the sampler', line: true, c: ink.computed }, { name: 'joined strip the model sees', line: true, c: ink.param }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: a real hole, four fillers */

export function FillFigure() {
  const { data, error } = useSaved('inpaint.json');
  if (!data) return <Waiting error={error} what="filled scenes" />;
  const rows = [['paste', 'cut from a fresh sample'], ['replace, 100 steps', 'replaced at every step'], ['resample, 100 steps, r = 10', 'replaced, r = 10'], ['mask input, 100 steps', 'mask-trained model']];
  const pick = [1, 2];
  return <Figure id="ged-fill">
    <Canvas label={`Two real scenes with the lower half of one digit missing, and four fillings of each. ${pick.map(i => `Scene ${i + 1} shows ${data.prompts[i]}.`).join(' ')}`} height={6 * 66} max={290}>
      {E => { const cell = Math.min(6, (E - 14) / 40), w = 20 * cell, xs = [0, E - w];
        const line = (y, name, c, images, holes) => <g key={name}><T x={0} y={y + 10} a="start" c={c}>{name}</T>
          {pick.map((i, j) => <Pixels key={i} x={xs[j]} y={y + 14} values={images[i]} holes={holes && data.hole[i]} cell={cell} c={c} />)}</g>;
        return <g>
          {line(0, 'real scene', ink.exact, data.source)}
          {line(66, 'what the filler is given', ink.input, data.source.map((v, i) => v.map((p, k) => (data.hole[i][k] ? 0.12 : p))), true)}
          {rows.map(([key, name], n) => line((n + 2) * 66, name, ink.param, data.runs[key].pictures))}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'dots: the missing pixels', c: ink.bad, shape: 'circle' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: which position reads which word */

export function MapsFigure() {
  const { data, error } = useSaved('base.json');
  if (!data) return <Waiting error={error} what="attention maps" />;
  const layers = ['encoder', 'middle', 'decoder'], words = ['word 1', 'and', 'word 2'];
  const top = Math.max(...data.maps.flat());
  return <Figure id="ged-maps">
    <Canvas label={`Cross-attention weights of the base model, averaged over 200 scenes, on a grid of 4 rows and 10 columns, for three layers and three words. Largest weight ${num(top, 2)}. ${layers.map((name, l) => `${name}: ${words.map((word, j) => { const v = c => data.maps[l].filter((_, i) => i % 3 === j && (Math.floor(i / 3) % 10 < 5) === c); const m = c => v(c).reduce((a, b) => a + b, 0) / 20; return `${word} ${num(m(true), 2)} in the left half, ${num(m(false), 2)} in the right`; }).join('; ')}`).join('. ')}.`} height={3 * 58 + 14} max={320}>
      {E => { const gap = 8, w = (E - 2 * gap - 2) / 3, cell = w / 10;
        return <g>
          {words.map((word, j) => <T key={word} x={1 + j * (w + gap) + w / 2} y={10} c={ink.text}>{word}</T>)}
          {layers.map((name, l) => <g key={name}>
            <T x={0} y={l * 58 + 24} a="start" c={ink.muted}>{name}</T>
            {words.map((word, j) => <Pixels key={word} cols={10} cell={cell} x={1 + j * (w + gap)} y={l * 58 + 28} values={data.maps[l].filter((_, i) => i % 3 === j).map(v => v / top)} />)}
          </g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: generated pairs */

export function DataPairsFigure() {
  const { data, error } = useSaved('instruct.json');
  if (!data) return <Waiting error={error} what="training pairs" />;
  const four = data.pairs.slice(0, 4);
  return <Figure id="ged-pairs">
    <Pairs source={four.map(p => p.source)} result={four.map(p => p.edited)} words={four.map(p => `“${p.text}”`)} side={four.map(p => (p.text.includes('right') ? 1 : 0))} heads={['drawn first', 'drawn as the edit']}
      label={`Four generated training pairs. ${four.map(p => `Instruction: ${p.text}.`).join(' ')} Both pictures of each pair were drawn by the base model.`} />
  </Figure>;
}
