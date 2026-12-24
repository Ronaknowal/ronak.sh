import { C, Canvas, Cells, Figure, Key, L, Mark, R, T, Tc, fixed, hue, ink, num } from './MtrShared.jsx';
import { model1, reference, toyPairs } from '../../../data/machine-translation-model.js';
import { bootstrapBins, lowResource, searchDifference } from '../../../data/machine-translation-results.js';

/* Static drawings of the machine translation lesson, in reading order. */

const CH = 6.2;                                             // width of one letter, in units
/** Lays words out with single spaces: [start, centre, width] each, starting at x. */
const line = (list, x, gap = CH) => { let at = x; return list.map(word => { const w = word.length * CH, spot = [at, at + w / 2, w]; at += w + gap; return spot; }); };
const wide = (list, gap = CH) => list.reduce((sum, word) => sum + word.length * CH, 0) + gap * (list.length - 1);

/* ------------------------------------------------------------ opening */

const english = [['Cannot', 'cannot'], ['open', 'action'], ['the', 'plain'], ['folder', 'object']];
const spanish = [['No', 'cannot'], ['es', 'cannot'], ['posible', 'cannot'], ['abrir', 'action'], ['la', 'plain'], ['carpeta', 'object']];
const german = [['Der', 'plain'], ['Ordner', 'object'], ['kann', 'cannot'], ['nicht', 'cannot'], ['geöffnet', 'action'], ['werden', 'action']];

export function ThreeLanguagesFigure() {
  const strip = (list, y, E, name, above) => { const names = list.map(w => w[0]), spots = line(names, (E - wide(names)) / 2);
    return { spots, drawing: <g><T x={E / 2} y={above ? y - 16 : y + 18} c={ink.muted}>{name}</T>{list.map(([w, role], i) => <T key={i} x={spots[i][1]} y={y} c={ink[role]} b>{w}</T>)}</g> }; };
  return <Figure id="mtr-three">
    <Canvas label="One message in three languages. English: Cannot open the folder. Above it Spanish: No es posible abrir la carpeta. Below it German: Der Ordner kann nicht geöffnet werden. Lines join words with the same meaning. Cannot is joined to three Spanish words, no, es and posible, and to two German words, kann and nicht. Folder is the last word in English and Spanish and the second word in German. Open is joined to the last two words in German." height={202} max={300}>
      {E => { const es = strip(spanish, 34, E, 'Spanish', true), en = strip(english, 103, E, '', true), de = strip(german, 176, E, 'German', false);
        const join = (rows, spots, y1, y2) => rows.flatMap(([, role], i) => english.map(([, other], j) => role === other && <L plain key={`${i}${j}`} c={ink[role]} sw={1.8} p={[[spots[i][1], y1], [en.spots[j][1], y2]]} />));
        return <g>{join(spanish, es.spots, 39, 92)}{join(german, de.spots, 165, 108)}{es.drawing}{english.map(([w, role], i) => <T key={w} x={en.spots[i][1]} y={103} c={ink[role]} b>{w}</T>)}{de.drawing}<T x={en.spots[0][0] - 8} y={103} a="end" c={ink.muted}>{'English'}</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

export function SentencePairsFigure() {
  const left = [[70, 'a'], [52, 'b'], [84, 'c'], [60, 'd'], [76, 'e']], right = [[78, 'a'], [46, 'b'], [42, 'b'], [66, 'c'], [82, 'e']], h = 22;
  const links = [[[0], [0]], [[1], [1, 2]], [[2], [3]], [[4], [4]]];
  return <Figure id="mtr-sentences">
    <Canvas label="Two versions of one document drawn as two columns of sentences. The first source sentence goes with the first target sentence. The second source sentence goes with two target sentences. The third goes with the fourth target sentence. The fourth source sentence has no partner. The fifth goes with the fifth target sentence." height={154} max={300}>
      {E => { const y = i => 24 + i * h, xr = E - 88;
        return <g>
          <T x={0} y={11} a="start" c={ink.source}>source text</T><T x={E} y={11} a="end" c={ink.target}>target text</T>
          {left.map(([w], i) => <R key={i} x={0} y={y(i)} w={w} h={12} r={0} c={i === 3 ? ink.muted : ink.source} fill={i === 3 ? 'none' : ink.source} o={0.3} dash={i === 3 ? '4 3' : undefined} />)}
          {right.map(([w], i) => <R key={i} x={xr} y={y(i)} w={w} h={12} r={0} c={ink.target} fill={ink.target} o={0.3} />)}
          {links.flatMap(([a, b]) => a.flatMap(i => b.map(j => <L plain key={`${i}${j}`} c={ink.text} p={[[left[i][0] + 3, y(i) + 6], [xr - 3, y(j) + 6]]} />)))}
          <T x={0} y={y(5) + 14} a="start" c={ink.muted}>dashed: no partner</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

const FAULTS = [
  ['copied source', [['Imprimir la foto', false]], [['Imprimir la foto', true]]],
  ['extra text', [['[Photo Size]:', true], ['Elegir el tamaño', false]], [['Choose the size', false]]],
  ['number changed', [['Enviar', false], ['8', true], ['archivos', false]], [['Send', false], ['6', true], ['files', false]]],
  ['placeholder lost', [['La foto está guardada', false]], [['The photo', false], ['{name}', true], ['is saved', false]]],
  ['wrong partner', [['Girar la foto', true]], [['Close the folder', true]]],
];
export function FaultsFigure() {
  return <Figure id="mtr-faults">
    <Canvas label={`Five damaged pairs, with the damaged part in a dashed box. ${FAULTS.map(([name, a, b]) => `${name}: ${a.map(p => p[0]).join(' ')}, paired with ${b.map(p => p[0]).join(' ')}`).join('. ')}.`} height={FAULTS.length * 56} max={300}>
      {() => FAULTS.map(([name, a, b], i) => <g key={name}>
        <T x={0} y={i * 56 + 11} a="start" c={ink.muted}>{name}</T>
        {[[a, ink.source, 26], [b, ink.target, 43]].map(([parts, c, y]) => { const spots = line(parts.map(p => p[0]), 6, 10); return parts.map(([word, bad], j) => <g key={`${y}${j}`}>{bad && <R x={spots[j][0] - 3} y={i * 56 + y - 10} w={spots[j][2] + 6} h={14} r={0} c={ink.machine} dash="4 3" />}<T x={spots[j][0]} y={i * 56 + y} a="start" c={c}>{word}</T></g>); })}
      </g>)}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function AlignmentFigure() {
  const grid = (x, y, top, side, filled, roles) => { const w = top.map(word => word.length * CH + 4), h = 18; const at = w.map((_, i) => x + w.slice(0, i).reduce((a, b) => a + b, 0));
    return <g>{top.map((word, j) => <T key={j} x={at[j] + w[j] / 2} y={y - 5} c={ink.source}>{word}</T>)}
      {side.map((word, i) => <g key={i}><T x={x - 5} y={y + i * h + 12.6} a="end" c={ink.target}>{word}</T>{top.map((_, j) => { const on = filled.some(([a, b]) => a === i && b === j); return <R key={j} x={at[j]} y={y + i * h} w={w[j]} h={h} r={0} sw={1} c={ink.axis} fill={on ? ink[roles[i]] : ink.fill} o={on ? 0.75 : 1} />; })}</g>)}</g>; };
  return <Figure id="mtr-alignment">
    <Canvas label="Two alignment grids, Spanish words across and English words down, with a filled cell where two words translate each other. First: la casa azul and the blue house. The goes with la, blue with azul in the last column, house with casa in the middle column, so the last two links cross. Second: no es posible abrir la carpeta and cannot open the folder. The row of cannot has three filled cells, under no, es and posible. Open goes with abrir, the with la, folder with carpeta." height={196} max={300}>
      {E => { const x1 = (E - 232) / 2 + 41; return <g>
        {grid(x1 + 34, 17, ['la', 'casa', 'azul'], ['the', 'blue', 'house'], [[0, 0], [1, 2], [2, 1]], ['plain', 'action', 'object'])}
        {grid(x1, 112, ['No', 'es', 'posible', 'abrir', 'la', 'carpeta'], ['Cannot', 'open', 'the', 'folder'], [[0, 0], [0, 1], [0, 2], [1, 3], [2, 4], [3, 5]], ['cannot', 'action', 'plain', 'object'])}
      </g>; }}
    </Canvas>
  </Figure>;
}

/** The three toy pairs with links as thick as their shares. Shared with the lab. */
export function PairLinks({ pairs, links, E, y = 0 }) {
  const each = E / 3, up = y + 24, down = y + 82;
  return <g>{pairs.map(({ x, y: target }, p) => { const cx = each * (p + 0.5), sx = [cx - 19, cx + 19], tx = [cx - 19, cx + 19];
    return <g key={p}>{target.flatMap((_, i) => x.map((_, j) => links[p][i][j] > 0.005 && <L plain key={`${i}${j}`} c={ink.text} sw={0.6 + 6 * links[p][i][j]} p={[[sx[j], up + 5], [tx[i], down - 11]]} />))}
      {x.map((word, j) => <T key={word} x={sx[j]} y={up} c={hue(word)} b>{word}</T>)}{target.map((word, i) => <T key={word} x={tx[i]} y={down} c={hue(word)} b>{word}</T>)}</g>; })}</g>;
}

export function CountingFigure() {
  const { counts } = model1(toyPairs, 1), { links } = model1(toyPairs, 0), row = ['the', 'house', 'flower'].map(w => counts.la[w]);
  return <Figure id="mtr-counting">
    <Canvas label="The three pairs, la casa and the house, la flor and the flower, casa azul and blue house. In round one every English word is linked to both Spanish words of its pair with a share of one half. Below, the shares that la collects: the, one half plus one half is 1; house, one half; flower, one half; 2 in all. Divided by 2: one half, one quarter, one quarter." height={190} max={300}>
      {E => { const x = (E - 210) / 2 + 72, w = 46;
        return <g><PairLinks pairs={toyPairs} links={links} E={E} y={-8} />
          <T x={0} y={98} a="start" c={ink.text}>what “la” collects</T>
          {['the', 'house', 'flower'].map((word, i) => <T key={word} x={x + (i + 0.5) * w} y={118} c={hue(word)} b>{word}</T>)}
          <T x={x - 6} y={135.6} a="end" c={ink.muted}>pair 1</T><T x={x - 6} y={153.6} a="end" c={ink.muted}>pair 2</T><T x={x - 6} y={177.6} a="end" c={ink.source}>share</T>
          <Cells x={x} y={123} w={w} h={18} rows={[['1/2', '1/2', ''], ['1/2', '', '1/2']]} c={ink.axis} />
          <Cells x={x} y={165} w={w} h={18} rows={[row.map(v => (v / 2 === 0.5 ? '1/2' : '1/4'))]} c={ink.source} />
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function TranslatorFigure() {
  const input = ['Abrir', 'la', 'carpeta', 'END'], output = ['Open', 'the', 'folder', 'END'];
  return <Figure id="mtr-translator">
    <Canvas label="The Spanish pieces abrir, la, carpeta and an end mark enter the encoder, which returns one vector per piece. The decoder writes Open, the, folder and an end mark one at a time. For every English piece it reads all encoder vectors through cross-attention, and it also reads the English pieces written so far. The step that writes folder is drawn." height={236} max={300}>
      {E => { const s = line(input, (E - wide(input, 14)) / 2, 14), o = line(output, (E - wide(output, 14)) / 2, 14);
        return <g>
          <T x={0} y={12} a="start" c={ink.muted}>source pieces</T>
          {input.map((w, i) => <T key={w} x={s[i][1]} y={30} c={i === 3 ? ink.muted : ink.source} b={i < 3}>{w}</T>)}
          {s.map((p, i) => <L key={i} c={ink.source} p={[[p[1], 34], [p[1], 46]]} />)}
          <R x={6} y={47} w={E - 12} h={22} c={ink.source} r={0} /><T x={E / 2} y={62} c={ink.text}>encoder: reads all pieces</T>
          {s.map((p, i) => <g key={i}>{[0, 1, 2].map(j => <R key={j} x={p[1] - 5} y={76 + j * 7} w={10} h={7} r={0} sw={1.2} c={ink.source} fill={ink.source} o={[0.6, 0.15, 0.4][(i + j) % 3]} />)}</g>)}
          {s.map((p, i) => <L plain key={i} c={ink.source} sw={1.6} p={[[p[1], 100], [o[2][1], 144]]} />)}
          <T x={0} y={128} a="start" c={ink.source}>cross-</T><T x={0} y={140} a="start" c={ink.source}>attention</T>
          <R x={6} y={146} w={E - 12} h={22} c={ink.target} r={0} /><T x={E / 2} y={161} c={ink.text}>decoder: writes one piece</T>
          <L c={ink.target} p={[[o[2][1], 169], [o[2][1], 186]]} />
          {output.map((w, i) => <T key={w} x={o[i][1]} y={199} c={i < 3 ? ink.target : ink.axis} b={i < 3}>{w}</T>)}
          <L c={ink.target} dash="4 3" p={[[(o[0][1] + o[1][1]) / 2, 204], [(o[0][1] + o[1][1]) / 2, 216], [2, 216], [2, 157], [6, 157]]} />
          <T x={12} y={230} a="start" c={ink.muted}>pieces already written go back in</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function WindowsFigure() {
  const out = ['Delete', 'the', 'chosen', 'photos', 'from', 'the', 'shared', 'folder'], hit = [0, 1, 0, 1, 1, 1, 1, 1];
  const rows = [[1, 6, 8], [2, 4, 7], [3, 3, 6], [4, 2, 5]], first = ['Delete', 'the', 'chosen', 'photos'], second = ['from', 'the', 'shared', 'folder'];
  return <Figure id="mtr-windows">
    <Canvas label={`The output Delete the chosen photos from the shared folder is laid over the reference ${reference}. Six of its eight words occur in the reference: the, photos, from, the, shared, folder. Bars below mark every matching stretch: 4 of 7 word pairs, 3 of 6 triples, 2 of 5 runs of four. All longer matches lie inside photos from the shared folder.`} height={196} max={300}>
      {E => { const all = [...first, ...second]; const x0 = (E - 228) / 2, w = 228 / 8;
        return <g>
          {[first, second].map((part, r) => { const spots = line(part, (E - wide(part, 8)) / 2, 8); return part.map((word, i) => { const n = r * 4 + i; return <T key={n} x={spots[i][1]} y={14 + r * 17} c={hit[n] ? ink.target : ink.machine} b>{word}</T>; }); })}
          <T x={0} y={54} a="start" c={ink.muted}>word 1</T><T x={E} y={54} a="end" c={ink.muted}>word 8</T>
          {rows.map(([n, matched, tried], r) => { const y = 62 + r * 32;
            return <g key={n}>{all.map((_, i) => i + n <= 8 && (() => { const ok = Array.from({ length: n }, (_, k) => hit[i + k]).every(Boolean) && (n === 1 || i >= 3); return <R key={i} x={x0 + i * w + 2} y={y + (i % 2) * 7} w={n * w - 4} h={5} r={0} sw={1.2} c={ok ? ink.target : ink.axis} fill={ok ? ink.target : 'none'} o={0.7} />; })())}
              <T x={x0} y={y + 24} a="start" c={ink.text}>{`runs of ${n}: ${matched} of ${tried} match`}</T></g>; })}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function CometFigure() {
  const names = [['source', ink.source, 's'], ['output', ink.machine, 'h'], ['reference', ink.target, 'r']];
  return <Figure id="mtr-comet">
    <Canvas label="Source, output and reference each pass through the same multilingual encoder and become one vector each: s, h and r. The vectors h and r, the products of h with s and with r, and the distances between h and s and between h and r are joined into one long vector. A small network turns it into one number, trained to match scores given by people." height={226} max={300}>
      {E => { const x = i => E * (i + 0.5) / 3, parts = ['h', 'r', 'h×s', 'h×r', '|h−s|', '|h−r|'], w = 38, x0 = (E - 6 * w) / 2;
        return <g>
          {names.map(([name, c, v], i) => <g key={name}><T x={x(i)} y={12} c={c} b>{name}</T><L c={c} p={[[x(i), 17], [x(i), 33]]} /><L c={c} p={[[x(i), 57], [x(i), 72]]} />
            {[0, 1, 2, 3].map(j => <R key={j} x={x(i) - 20 + j * 10} y={74} w={10} h={10} r={0} sw={1.2} c={c} fill={c} o={[0.6, 0.15, 0.4, 0.25][(i + j) % 4]} />)}<T x={x(i) + 26} y={83} a="start" c={c} b>{v}</T></g>)}
          <R x={4} y={34} w={E - 8} h={22} r={0} c={ink.text} /><T x={E / 2} y={49} c={ink.text}>one multilingual encoder</T>
          <L c={ink.line} p={[[E / 2, 90], [E / 2, 108]]} />
          {parts.map((p, i) => <g key={p}><R x={x0 + i * w} y={110} w={w} h={20} r={0} c={ink.axis} fill={ink.fill} /><T x={x0 + (i + 0.5) * w} y={123.8} c={ink.text}>{p}</T></g>)}
          <L c={ink.line} p={[[E / 2, 131], [E / 2, 148]]} /><R x={E / 2 - 62} y={149} w={124} h={22} r={0} c={ink.text} /><T x={E / 2} y={164} c={ink.text}>small network</T>
          <L c={ink.line} p={[[E / 2, 172], [E / 2, 190]]} /><T x={E / 2} y={203} c={ink.text} b>one score</T><T x={E / 2} y={219} c={ink.muted}>trained on people’s scores</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function ResampleFigure() {
  const a = [0.55, 0.8, 0.35, 0.65, 0.5], b = [0.45, 0.78, 0.42, 0.5, 0.38], draw = [3, 0, 3, 4, 1], h = 20;
  const bar = (x, y, v, c) => <R x={x} y={y} w={v * 34} h={9} r={0} sw={1.2} c={c} fill={c} o={0.45} />;
  return <Figure id="mtr-resample">
    <Canvas label="Five test messages, each with a bar for system A and a bar for system B. A drawn test set of five picks messages 4, 1, 4, 5 and 2: message 4 comes twice and message 3 not at all. The two bars of a message always travel together." height={152} max={300}>
      {E => { const l = 18, r = E - 100, y = i => 34 + i * h;
        return <g>
          <T x={0} y={11} a="start" c={ink.text}>test set</T><T x={E} y={11} a="end" c={ink.text}>one draw</T>
          {[[l, 0], [r + 18, 1]].map(([x]) => <g key={x}><T x={x + 17} y={26} c={ink.source}>A</T><T x={x + 59} y={26} c={ink.target}>B</T></g>)}
          {a.map((_, i) => <g key={i}><T x={6} y={y(i) + 9} c={ink.muted}>{i + 1}</T>{bar(l, y(i), a[i], ink.source)}{bar(l + 42, y(i), b[i], ink.target)}</g>)}
          {draw.map((d, i) => <g key={i}><T x={r + 8} y={y(i) + 9} c={ink.muted}>{d + 1}</T>{bar(r + 18, y(i), a[d], ink.source)}{bar(r + 60, y(i), b[d], ink.target)}<L plain c={ink.axis} sw={1.2} p={[[l + 80, y(d) + 5], [r + 1, y(i) + 5]]} /></g>)}
          <T x={0} y={146} a="start" c={ink.muted}>both bars move together</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

export function DifferenceFigure() {
  const { from, step, bins } = bootstrapBins, most = Math.max(...bins), to = from + step * bins.length, { chrf: d } = searchDifference;
  return <Figure id="mtr-difference">
    <Canvas label={`Histogram of 2,000 resampled chrF differences between the two search settings. The measured difference is ${num(d.value, 1)}; the middle 95% runs from ${num(d.low, 1)} to ${num(d.high, 1)}. Zero is marked.`} height={146} max={320}>
      {E => { const px = v => 8 + (v - from) / (to - from) * (E - 16), w = (E - 16) / bins.length;
        return <g><T x={0} y={11} a="start" c={ink.muted}>2,000 drawn test sets</T>
          {bins.map((n, i) => n > 0 && <R key={i} x={8 + i * w} y={100 - n / most * 78} w={w} h={n / most * 78} r={0} sw={0.8} c={ink.source} fill={ink.source} o={0.35} />)}
          <L plain c={ink.axis} p={[[8, 100], [E - 8, 100]]} /><L plain c={ink.text} dash="4 3" sw={2} p={[[px(0), 18], [px(0), 100]]} />
          <L plain c={ink.target} sw={3} p={[[px(d.low), 106], [px(d.high), 106]]} /><Mark x={px(d.value)} y={106} size={3.6} c={ink.target} />
          {Array.from({ length: Math.round(to - from) + 1 }, (_, i) => Math.round(from) + i).filter(v => px(v) > 6 && px(v) < E - 6).map(v => <T key={v} x={px(v)} y={124} c={ink.muted}>{num(v)}</T>)}
          <T x={E / 2} y={141} c={ink.muted}>chrF difference</T></g>; }}
    </Canvas>
    <Key items={[{ name: `measured difference and the middle 95%: ${fixed(d.value, 1)}, from ${fixed(d.low, 1)} to ${fixed(d.high, 1)}`, line: true, c: ink.target }, { name: 'no difference', line: true, dash: '4 3', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function BackTranslationFigure() {
  const box = (x, y, w, lines, c, dash) => <g><R x={x} y={y} w={w} h={8 + 13 * lines.length} r={0} c={c} dash={dash} />{lines.map((s, i) => <T key={i} x={x + w / 2} y={y + 14 + i * 13} c={c === ink.machine ? ink.machine : ink.text}>{s}</T>)}</g>;
  return <Figure id="mtr-back">
    <Canvas label="Back-translation in two steps. Step one: an English to Catalan model, trained on the few real pairs, reads human English sentences and writes Catalan. Step two: each machine-made Catalan sentence is put on the source side and the human English sentence it came from on the target side, and the Catalan to English model trains on these synthetic pairs together with the real ones." height={252} max={300}>
      {E => { const half = E / 2 - 8, mid = E / 2;
        return <g>
          <T x={0} y={11} a="start" c={ink.text} b>1. translate backwards</T>
          {box(0, 20, half, ['human', 'English'], ink.target)}{box(E - half, 20, half, ['machine-made', 'Catalan'], ink.machine, '4 3')}
          <L c={ink.line} p={[[half / 2, 55], [half / 2, 76], [E - half / 2, 76], [E - half / 2, 57]]} /><Tc x={mid} y={91} hi={E} c={ink.muted}>English → Catalan model</Tc>
          <T x={0} y={120} a="start" c={ink.text} b>2. train forwards</T>
          <T x={half / 2} y={136} c={ink.source}>source side</T><T x={E - half / 2} y={136} c={ink.target}>target side</T>
          {box(0, 142, half, ['real Catalan'], ink.source)}{box(E - half, 142, half, ['real English'], ink.target)}
          {box(0, 170, half, ['machine-made', 'Catalan'], ink.machine, '4 3')}{box(E - half, 170, half, ['human', 'English'], ink.target)}
          <L c={ink.line} p={[[half / 2, 206], [half / 2, 226], [E - half / 2, 226], [E - half / 2, 207]]} /><Tc x={mid} y={242} hi={E} c={ink.muted}>Catalan → English model</Tc>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function ManyToOneFigure() {
  return <Figure id="mtr-many">
    <Canvas label="Few Catalan pairs and many Spanish pairs feed one encoder and one English decoder. Both languages use the same weights. Only the English side is the same language for all pairs." height={166} max={300}>
      {E => { const w = 92; return <g>
        <T x={w / 2} y={11} c={ink.source}>Catalan</T>{[0, 1].map(i => <R key={i} x={0} y={18 + i * 7} w={w} h={7} r={0} sw={1.2} c={ink.source} fill={ink.source} o={0.45} />)}<T x={w / 2} y={46} c={ink.muted}>few pairs</T>
        <T x={w / 2} y={74} c={ink.source}>Spanish</T>{Array.from({ length: 9 }, (_, i) => <R key={i} x={0} y={81 + i * 7} w={w} h={7} r={0} sw={1.2} c={ink.source} fill={ink.source} o={0.15} />)}<T x={w / 2} y={158} c={ink.muted}>many pairs</T>
        <L c={ink.source} p={[[w + 3, 25], [E - 100, 58]]} /><L c={ink.source} p={[[w + 3, 112], [E - 100, 76]]} />
        <R x={E - 98} y={48} w={46} h={40} r={0} c={ink.source} /><T x={E - 75} y={65} c={ink.text}>en-</T><T x={E - 75} y={78} c={ink.text}>coder</T>
        <R x={E - 48} y={48} w={46} h={40} r={0} c={ink.target} /><T x={E - 25} y={65} c={ink.text}>de-</T><T x={E - 25} y={78} c={ink.text}>coder</T>
        <T x={E - 50} y={38} c={ink.muted}>one model</T><L c={ink.target} p={[[E - 25, 90], [E - 25, 112]]} /><T x={E - 25} y={126} c={ink.target} b>English</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

export function LowResourceFigure() {
  const { floors, arms: trained } = lowResource, arms = [...floors.map(f => ({ name: f.name, chrf: [f.chrf], floor: true })), ...trained], values = arms.flatMap(a => a.chrf), lo = Math.floor((Math.min(...values) - 1) / 5) * 5, hi = Math.ceil((Math.max(...values) + 1) / 5) * 5;
  return <Figure id="mtr-low">
    <Canvas label={`Test chrF of two methods without training and of four training sets with one circle per run. ${arms.map(a => `${a.name}: ${a.chrf.map(v => fixed(v, 1)).join(', ')}`).join('. ')}.`} height={46 + arms.length * 34} max={330}>
      {E => { const px = v => 10 + (v - lo) / (hi - lo) * (E - 20), low = 10 + arms.length * 34;
        return <g>{arms.map((a, i) => { const y = 14 + i * 34, mean = a.chrf.reduce((p, q) => p + q, 0) / a.chrf.length; return <g key={a.name}><T x={0} y={y - 1} a="start" c={a.floor ? ink.muted : ink.text}>{a.name}</T><T x={E} y={y - 1} a="end" c={ink.target}>{fixed(mean, 1)}</T><L plain c={ink.axis} sw={1} p={[[10, y + 11], [E - 10, y + 11]]} />{!a.floor && a.chrf.map((v, j) => <Mark key={j} x={px(v)} y={y + 11} size={3.6} c={ink.source} hollow />)}<L plain c={ink.target} sw={2.6} p={[[px(mean), y + 4], [px(mean), y + 18]]} /></g>; })}
          {Array.from({ length: (hi - lo) / 5 + 1 }, (_, i) => lo + 5 * i).map(v => <g key={v}><L plain c={ink.axis} p={[[px(v), low], [px(v), low + 4]]} /><T x={px(v)} y={low + 15} c={ink.muted}>{v}</T></g>)}<T x={E / 2} y={low + 30} c={ink.muted}>chrF on 1,000 test messages</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one training run', shape: 'circle', hollow: true, c: ink.source }, { name: 'average of three, or the one score without training', line: true, c: ink.target }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function MissingNounFigure() {
  const rows = [['imagen', 'image', 'Nueva'], ['objeto', 'object', 'Nuevo'], ['partículas', 'particles', 'Nuevas']];
  return <Figure id="mtr-noun">
    <Canvas label="The button says New in three places of a program. In the place for an image, imagen in Spanish, it must be Nueva. For an object, objeto, it must be Nuevo. For particles, partículas, it must be Nuevas. The translator receives only the word New; the noun is outside what it sees." height={150} max={300}>
      {E => <g>
        <T x={0} y={11} a="start" c={ink.muted}>place in the program</T><T x={E} y={11} a="end" c={ink.target}>needed</T>
        {rows.map(([es, en, form], i) => { const y = 38 + i * 32; return <g key={es}><T x={0} y={y} a="start" c={ink.text}>{es}</T><T x={0} y={y + 12} a="start" c={ink.muted}>{en}</T><L c={ink.line} dash="4 3" p={[[70, y - 3], [E - 44, y - 3]]} /><T x={E} y={y} a="end" c={ink.target} b>{form}</T></g>; })}
        <R x={E / 2 - 24} y={20} w={46} h={92} r={0} c={ink.source} fill={ink.ground} o={1} /><T x={E / 2 - 1} y={70} c={ink.source} b>New</T>
        <T x={E / 2} y={128} c={ink.source}>all the translator sees</T>
      </g>}
    </Canvas>
  </Figure>;
}
