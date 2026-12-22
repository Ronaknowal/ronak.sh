import { C, Canvas, Figure, L, Pixels, R, T, Waiting, ink, num, useSaved } from './CtlShared.jsx';

/* Static drawings of the controllable generation lesson. Colour roles are declared in CtlShared.jsx. */

/** A stroke map: ink cells filled with the condition colour. */
export function MapCells({ x, y, values, cell = 4, c = ink.input }) {
  return <g><R x={x} y={y} w={8 * cell} h={8 * cell} r={0} c={c} fill={ink.fill} sw={1.4} />
    {values.map((v, i) => (v > 0.5 ? <R key={i} x={x + (i % 8) * cell} y={y + Math.floor(i / 8) * cell} w={cell} h={cell} r={0} c="none" sw={0} fill={c} /> : null))}</g>;
}

/* ------------------------------------------------------------ section 1: map, prompt, overlap */

export function ConditionFigure() {
  const { data, error } = useSaved('condition.json');
  if (!data) return <Waiting error={error} what="saved example images" />;
  const rows = [['held-out images of a four', 'real', ink.exact], ['their stroke maps', 'maps', ink.input], ['samples for “a four”, no map', 'samples', ink.computed], ['the samples’ stroke maps', 'drawn', ink.computed]];
  const cell = 4.6, size = 8 * cell, rowH = size + 19;
  return <Figure id="condition">
    <Canvas label={`Five held-out images of a four with their stroke maps, and five samples of the base model for the prompt "a four" with theirs. The overlaps between the maps in each column are ${data.overlap.map(v => num(v, 2)).join(', ')}.`} height={4 * rowH + 20} max={300}>
      {E => { const gap = (E - 5 * size) / 6, at = j => gap + j * (size + gap);
        return <g>
          {rows.map(([name, key, colour], i) => <g key={key}>
            <T x={at(0)} y={i * rowH + 10} a="start" c={colour}>{name}</T>
            {data[key].map((v, j) => (key === 'maps' || key === 'drawn'
              ? <MapCells key={j} x={at(j)} y={i * rowH + 14} values={v} cell={cell} c={colour} />
              : <Pixels key={j} x={at(j)} y={i * rowH + 14} values={v} cell={cell} c={colour} />))}
          </g>)}
          {data.overlap.map((v, j) => <T key={j} x={at(j) + size / 2} y={4 * rowH + 12} c={ink.text}>{v.toFixed(2)}</T>)}
        </g>; }}
    </Canvas>
    <p className="ctl-caption-note">A stroke map marks the pixels that are at least half ink. The last line is the overlap between the two maps of each column, defined in the text.</p>
  </Figure>;
}

/* ------------------------------------------------------------ sections 2 and 6: where a side network joins */

const demoMap = [0,0,0,1,1,0,0,0, 0,0,1,1,0,0,0,0, 0,0,1,0,0,0,0,0, 0,1,1,1,1,1,0,0, 0,1,1,0,0,1,1,0, 0,1,1,0,0,1,1,0, 0,0,1,1,1,1,0,0, 0,0,0,1,1,0,0,0];
const COL = 58;
function Box({ x, y, c, children }) {
  return <g><R x={x} y={y} w={COL} h={22} c={c} fill={ink.fill} /><T x={x + COL / 2} y={y + 14.6} c={ink.text}>{children}</T></g>;
}
function Zero({ x, y }) {
  return <g><C x={x} y={y} r={7.5} c={ink.param} /><T x={x} y={y + 3.6} c={ink.param}>0</T></g>;
}
function Plus({ x, y }) {
  return <g><C x={x} y={y} r={6} c={ink.text} /><T x={x} y={y + 3.4} c={ink.text}>+</T></g>;
}

export function WiringFigure() {
  const rows = [78, 122, 166];
  return <Figure id="wiring">
    <Canvas label="The ControlNet wiring. Grey, locked: the base model's encoder blocks at 8 by 8 and 4 by 4, its middle block and its decoder blocks, joined by skip connections. Amber, trained: a copy of the encoder and middle block. The stroke map c passes a zero convolution and is added to the copy's input, which also receives the noisy image. Each block of the copy sends its output through a zero convolution to a plus sign on the way from the locked encoder to the locked decoder."
      height={218} max={300}>
      {E => { const gap = (E - 3 * COL) / 2, e = 0, d = COL + gap, k = 2 * (COL + gap), mid = v => v + COL / 2;
        const join = d - 11, mx = COL + 11;
        return <g>
          <T x={mid(e)} y={10} c={ink.neutral} b>encoder</T><T x={mid(d)} y={10} c={ink.neutral} b>decoder</T><T x={mid(k)} y={10} c={ink.param} b>copy</T>
          <T x={mid(e)} y={44} c={ink.noise}>xₜ</T><L c={ink.noise} p={[[mid(e), 49], [mid(e), rows[0] - 1]]} />
          <T x={mid(d)} y={44} c={ink.computed}>noise guess</T><L c={ink.computed} p={[[mid(d), rows[0] - 1], [mid(d), 49]]} />
          <MapCells x={mid(k) - 14} y={16} values={demoMap} cell={3.5} />
          <T x={mid(k) + 20} y={33} a="start" c={ink.input}>c</T>
          <L plain c={ink.input} p={[[mid(k), 45], [mid(k), 49]]} /><Zero x={mid(k)} y={57} /><L c={ink.param} p={[[mid(k), 65], [mid(k), rows[0] - 1]]} />
          <T x={k + 4} y={64} c={ink.noise} a="start">xₜ</T><L c={ink.noise} p={[[k + 10, 67], [k + 10, rows[0] - 1]]} />
          {['8 × 8', '4 × 4', 'middle'].map((name, i) => <g key={name}>
            <Box x={e} y={rows[i]} c={ink.line}>{name}</Box>
            <Box x={k} y={rows[i]} c={ink.param}>{name}</Box>
            {i < 2 && <g><Box x={d} y={rows[i]} c={ink.line}>{name}</Box>
              <L c={ink.line} p={[[mid(e), rows[i] + 22], [mid(e), rows[i + 1] - 1]]} /><L c={ink.param} p={[[mid(k), rows[i] + 22], [mid(k), rows[i + 1] - 1]]} /></g>}
          </g>)}
          <L c={ink.line} p={[[mid(d), rows[1] - 1], [mid(d), rows[0] + 23]]} />
          {[0, 1].map(i => { const y = rows[i] + 11, over = rows[i] + 33;
            return <g key={i}><L plain c={ink.line} p={[[COL, y], [join - 6, y]]} /><Plus x={join} y={y} /><L plain c={ink.line} p={[[join + 6, y], [d, y]]} />
              <L plain c={ink.param} p={[[k, y], [k - gap / 2 + 7.5, y]]} /><Zero x={k - gap / 2} y={y} />
              <L c={ink.param} p={[[k - gap / 2, y + 7.5], [k - gap / 2, over], [join, over], [join, y + 7]]} /></g>; })}
          {(() => { const y = rows[2] + 11; return <g>
            <L plain c={ink.line} p={[[COL, y], [mx + 12, y]]} /><Plus x={mid(d)} y={y} /><L plain c={ink.line} p={[[mx + 12, y], [mid(d) - 6, y]]} />
            <L c={ink.line} p={[[mid(d), y - 6], [mid(d), rows[1] + 23]]} />
            <L plain c={ink.param} p={[[k, y], [k - gap / 2 + 7.5, y]]} /><Zero x={k - gap / 2} y={y} />
            <L c={ink.param} p={[[k - gap / 2 - 7.5, y], [mid(d) + 7, y]]} /></g>; })()}
          <T x={0} y={212} a="start" c={ink.neutral}>grey: locked</T><T x={E} y={212} a="end" c={ink.param}>amber: trained</T>
        </g>; }}
    </Canvas>
    <p className="ctl-caption-note">Circles marked 0 are 1 × 1 convolutions whose weights start at zero; circles marked + are additions. The prompt and the step, not drawn, go to every block of the grey network and of the copy.</p>
  </Figure>;
}

export function AdapterFigure() {
  const rows = [70, 114, 158];
  return <Figure id="adapter">
    <Canvas label="The adapter wiring. Amber, trained: two small convolution stages that see only the stroke map, one at 8 by 8 and one at 4 by 4. Their outputs are added to the outputs of the locked encoder blocks at the same size, before the skip connections to the locked decoder."
      height={206} max={300}>
      {E => { const gap = (E - 3 * COL) / 2, a = 0, e = COL + gap, d = 2 * (COL + gap), mid = v => v + COL / 2, plus = e + COL + 10;
        return <g>
          <T x={mid(a)} y={10} c={ink.param} b>adapter</T><T x={mid(e)} y={10} c={ink.neutral} b>encoder</T><T x={mid(d)} y={10} c={ink.neutral} b>decoder</T>
          <MapCells x={mid(a) - 16} y={16} values={demoMap} cell={4} /><T x={mid(a) + 22} y={35} a="start" c={ink.input}>c</T>
          <L c={ink.input} p={[[mid(a), 49], [mid(a), rows[0] - 1]]} />
          <T x={mid(e)} y={44} c={ink.noise}>xₜ</T><L c={ink.noise} p={[[mid(e), 49], [mid(e), rows[0] - 1]]} />
          <T x={E} y={44} a="end" c={ink.computed}>noise guess</T><L c={ink.computed} p={[[mid(d), rows[0] - 1], [mid(d), 49]]} />
          {['8 × 8', '4 × 4'].map((name, i) => { const y = rows[i] + 11, under = rows[i] + 32;
            return <g key={name}>
              <Box x={a} y={rows[i]} c={ink.param}>{name}</Box><Box x={e} y={rows[i]} c={ink.line}>{name}</Box><Box x={d} y={rows[i]} c={ink.line}>{name}</Box>
              <L plain c={ink.line} p={[[e + COL, y], [plus - 6, y]]} /><Plus x={plus} y={y} /><L c={ink.line} p={[[plus + 6, y], [d - 1, y]]} />
              <L c={ink.param} p={[[COL, y], [COL + gap / 2, y], [COL + gap / 2, under - 4], [plus, under - 4], [plus, y + 7]]} />
              <L c={ink.line} p={[[plus + 7, y], [plus + 7, under + 5], [mid(e), under + 5], [mid(e), rows[i + 1] - 1]]} />
            </g>; })}
          <L c={ink.param} p={[[mid(a), rows[0] + 22], [mid(a), rows[1] - 1]]} />
          <L c={ink.line} p={[[mid(d), rows[1] - 1], [mid(d), rows[0] + 23]]} />
          <Box x={e} y={rows[2]} c={ink.line}>middle</Box>
          <L c={ink.line} p={[[e + COL, rows[2] + 11], [mid(d), rows[2] + 11], [mid(d), rows[1] + 23]]} />
          <T x={0} y={200} a="start" c={ink.neutral}>grey: locked</T><T x={E} y={200} a="end" c={ink.param}>amber: trained</T>
        </g>; }}
    </Canvas>
    <p className="ctl-caption-note">The amber stages read the stroke map and nothing else, so they run once per image, before sampling starts.</p>
  </Figure>;
}
