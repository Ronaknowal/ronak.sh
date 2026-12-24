import { C, Canvas, Figure, Img, Key, L, Mark, R, T, Tc, fixed, ink } from './MedShared.jsx';
import { SIDE, THINGS, bitmap, slice } from '../../../data/medical-imaging-model.js';
import results from '../../../data/medical-imaging-results.json';

const files = '/learn-code/medical-imaging/page/';

/* Opening: three spots to one scale, the smallest one missed. */
export function OpeningFigure() {
  return <Figure id="opening">
    <Canvas label="Three discs drawn to one scale: 30, 12 and 6 millimetres wide. The program outlined the first two exactly and did not mark the smallest." height={150} max={270}>
      {E => { const m = 3, x0 = (E - 210) / 2; return <g>
        {[[30, 45], [12, 122], [6, 178]].map(([w, x], i) => <g key={w}>
          <C x={x0 + x} y={62} r={w * m / 2} c={i < 2 ? ink.vessel : ink.bad} fill={ink.nodule} sw={i < 2 ? 2.6 : 0.01} />
          {i === 2 && <R x={x0 + x - 15} y={47} w={30} h={30} c={ink.bad} dash="4 4" sw={2} r={0} />}
          <T x={x0 + x} y={124} c={ink.text}>{w} mm</T><T x={x0 + x} y={138} c={i < 2 ? ink.vessel : ink.bad}>{i < 2 ? 'found' : 'missed'}</T>
        </g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* Section 1: the scale of Hounsfield units with two windows on it. */
export function ScaleFigure() {
  return <Figure id="scale">
    <Canvas label="The scale of Hounsfield units from minus 1000 to 1000. Air minus 1000, lung in the drawing minus 850, fat minus 100, water 0, nodule 40 and muscle 45, bone in the drawing 700. The lung window runs from minus 1350 to 150, the soft-tissue window from minus 160 to 240." height={196} max={400}>
      {E => { const X = h => 14 + (E - 28) * (h + 1100) / 2200, items = [['air', -1000, 0, 'middle'], ['lung', -850, 1, 'middle'], ['fat', -100, 2, 'end'], ['water', 0, 1, 'end'], ['nodule, muscle', 42, 0, 'start'], ['bone', 700, 2, 'middle']];
        return <g>
          {items.map(([name, h, level, side]) => <g key={name}><L plain c={ink.muted} sw={1.2} p={[[X(h), 62], [X(h), 17 + 15 * level]]} /><Tc x={X(h) + (side === 'end' ? 3 : side === 'start' ? -3 : 0)} y={13 + 15 * level} hi={E - 2} a={side} c={ink.text}>{name}</Tc></g>)}
          <L plain c={ink.exact} sw={2} p={[[X(-1100), 62], [X(1100), 62]]} />
          {[-1000, -500, 0, 500, 1000].map(h => <g key={h}><L plain c={ink.exact} p={[[X(h), 58], [X(h), 67]]} /><Tc x={X(h)} y={79} hi={E - 2} c={ink.muted}>{String(h).replace('-', '−')}</Tc></g>)}
          {[['lung window', -1350, 150, 98], ['soft-tissue window', -160, 240, 148]].map(([name, a, b, y], k) => { const lo = Math.max(X(a), 2), hi = X(b), n = 24, id = `g${k}`;
            return <g key={id}><Tc x={(lo + hi) / 2} y={y + 6} hi={E - 2} c={ink.nodule}>{name}</Tc>
              {Array.from({ length: n }, (_, i) => { const h = Math.max(a, -1100) + (b - Math.max(a, -1100)) * (i + 0.5) / n, g = Math.round(255 * (h - a) / (b - a)); return <R key={i} x={lo + (hi - lo) * i / n} y={y + 12} w={(hi - lo) / n + 0.4} h={13} r={0} sw={0} c="none" fill={`rgb(${g},${g},${g})`} />; })}
              <R x={lo} y={y + 12} w={hi - lo} h={13} r={0} c={ink.nodule} />
            </g>; })}
        </g>; }}
    </Canvas>
    <p className="med-caption-note">Values in Hounsfield units (HU). Each strip shows the greys that a window gives to its part of the scale. Everything below the strip becomes black and everything above it white.</p>
  </Figure>;
}

/* Section 2: a voxel has three lengths; thickness is not distance. */
export function VoxelFigure() {
  const stack = (x, thick, step, name, note) => <g key={name}>
    <T x={x + 34} y={12} c={ink.text}>{name}</T>
    {[0, 1, 2].map(i => <g key={i}><R x={x + (i % 2) * 8} y={24 + i * step} w={52} h={thick} r={0} c={i % 2 ? ink.text : ink.nodule} fill={ink.neutral} o={0.12} />
      <L plain c={ink.exact} dash="2 3" p={[[x - 3, 24 + i * step + thick / 2], [x + 68, 24 + i * step + thick / 2]]} /></g>)}
    <T x={x + 34} y={128} c={ink.muted}>{note}</T></g>;
  return <Figure id="voxel">
    <Canvas label="A voxel as a block with three different lengths: 0.7 millimetres between columns, 0.7 between rows and 2.5 between slices." height={118} max={260}>
      {E => { const x = E / 2 - 40, y = 34; return <g>
        <L plain close c={ink.exact} fill={ink.fill} o={1} sw={2} p={[[x, y], [x + 36, y], [x + 36, y + 66], [x, y + 66]]} />
        <L plain close c={ink.exact} fill="#242220" o={1} sw={2} p={[[x, y], [x + 22, y - 18], [x + 58, y - 18], [x + 36, y]]} />
        <L plain close c={ink.exact} fill="#1b1917" o={1} sw={2} p={[[x + 36, y], [x + 58, y - 18], [x + 58, y + 48], [x + 36, y + 66]]} />
        <T x={x + 18} y={y + 80} c={ink.text}>0.7 mm</T><T x={x + 62} y={y - 8} a="start" c={ink.text}>0.7 mm</T><T x={x - 6} y={y + 37} a="end" c={ink.text}>2.5 mm</T>
      </g>; }}
    </Canvas>
    <Canvas label="Three stacks of slices seen from the side. In the first, thickness equals the distance between slices. In the second, slices are thicker than their distance and overlap. In the third they are thinner than their distance and leave gaps." height={136} max={300}>
      {E => { const g = (E - 3 * 68) / 4 + 0; return <g>{stack(Math.max(4, g), 26, 26, 'touching', '5 and 5')}{stack(Math.max(4, g) + 68 + g, 34, 24, 'overlap', '6 and 4')}{stack(Math.max(4, g) + 2 * (68 + g), 14, 30, 'gaps', '3 and 6')}</g>; }}
    </Canvas>
    <p className="med-caption-note">Upper drawing: one voxel. Lower drawing: three slices from the side. The two numbers are the thickness of a slice and the distance between slice centres (dotted lines), in mm.</p>
  </Figure>;
}

/* Section 2: the same middle slice, different neighbours. */
const strip = [-5, -2.5, 0, 2.5, 5], shown = [THINGS[0], THINGS[1]].map(thing => strip.map(z => bitmap(slice(thing, z, 2.5), SIDE, -600, 1500)));
export function BallTubeFigure() {
  return <Figure id="ball-tube">
    <Canvas label="Five neighbouring slices through a ball and through a tube, both 8 millimetres wide. The middle slices look nearly the same. Two slices away the ball is gone and the tube is still there, a little to one side." height={E => 2 * ((E - 16) / 5 + 24) + 16} max={330}>
      {E => { const w = (E - 16) / 5; return <g>{shown.map((row, i) => <g key={i}>
        <T x={0} y={11 + i * (w + 24)} a="start" c={i ? ink.vessel : ink.nodule} b>{i ? 'tube (a vessel)' : 'ball (a nodule)'}</T>
        {row.map((href, k) => <Img key={k} x={k * (w + 4)} y={17 + i * (w + 24)} w={w} h={w} size={[SIDE, SIDE]} href={href} sharp c={k === 2 ? ink.exact : ink.axis} />)}</g>)}
        {strip.map((z, k) => <T key={z} x={k * (w + 4) + w / 2} y={2 * (w + 24) + 8} c={k === 2 ? ink.exact : ink.muted}>{k === 2 ? '0 mm' : `${z > 0 ? '+' : '−'}${Math.abs(z)}`}</T>)}</g>; }}
    </Canvas>
    <p className="med-caption-note">Drawn, not scanned. Slices are 2.5 mm thick; the numbers give the distance from the middle slice.</p>
  </Figure>;
}

/* Section 3: one patient, several studies, many slices, a few lesions. */
export function UnitsFigure() {
  return <Figure id="units">
    <Canvas label="Patient P has two studies, in March and in May. Each study is a stack of slices. One nodule appears in three slices of March and in four slices of May. All of it belongs on one side of the split." height={176} max={300}>
      {E => { const mid = E / 2, xs = [mid - 62, mid + 62]; return <g>
        <T x={mid} y={12} c={ink.exact} b>patient P</T>
        {xs.map((x, i) => <g key={i}><L c={ink.line} p={[[mid + (i ? 12 : -12), 18], [x, 34]]} /><T x={x} y={46} c={ink.text}>{i ? 'study, May' : 'study, March'}</T>
          {Array.from({ length: 9 }, (_, k) => { const has = i ? k > 2 && k < 7 : k > 2 && k < 6; return <g key={k}><R x={x - 38} y={54 + k * 10} w={76} h={8} r={0} c={has ? ink.nodule : ink.axis} fill={has ? ink.nodule : ink.fill} o={has ? 0.22 : 1} />{has && <C x={x + 14} y={58 + k * 10} r={2.6} c={ink.nodule} fill={ink.nodule} />}</g>; })}
          <T x={x} y={156} c={ink.nodule}>1 nodule</T><T x={x} y={170} c={ink.muted}>{i ? 'in 4 slices' : 'in 3 slices'}</T></g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* Section 4: fewer nodules remain when more readers must agree. */
const agreement = [[1, 2290], [2, 1602], [3, 1186], [4, 777]];
export function ReadersFigure() {
  return <Figure id="readers">
    <Canvas label="Nodules counted when at least one, two, three or four of four readers must have marked them: 2290, 1602, 1186 and 777." height={104} max={360}>
      {E => { const w = E - 132; return <g>{agreement.map(([n, count], i) => <g key={n}><T x={86} y={16 + i * 25} a="end" c={ink.text}>{n === 4 ? 'all 4' : `at least ${n}`}</T><R x={92} y={5 + i * 25} w={w * count / 2290} h={15} r={0} c={ink.nodule} fill={ink.nodule} o={n === 3 ? 0.75 : 0.3} /><T x={96 + w * count / 2290} y={16 + i * 25} a="start" c={n === 3 ? ink.exact : ink.neutral} b={n === 3}>{count.toLocaleString('en')}</T></g>)}</g>; }}
    </Canvas>
    <p className="med-caption-note">Nodules in the 888 real scans of the LUNA16 collection, by the number of readers who marked them. The filled bar is the group that counts as true there.</p>
  </Figure>;
}

/* Section 4: who gets a certain answer. */
export function CertainFigure() {
  const Box = ({ x, y, w, c, a, b }) => <g><R x={x} y={y} w={w} h={34} c={c} fill={ink.fill} /><T x={x + w / 2} y={y + 14} c={ink.text}>{a}</T><T x={x + w / 2} y={y + 27} c={ink.muted}>{b}</T></g>;
  return <Figure id="certain">
    <Canvas label="Of the people who are scanned, those with something suspicious get a tissue sample and so a certain answer. The others are sent home, and whether something was missed stays unknown unless they are followed up." height={148} max={290}>
      {E => { const m = E / 2; return <g>
        <Box x={m - 50} y={2} w={100} c={ink.line} a="scanned" b="everybody" />
        <L c={ink.line} p={[[m - 20, 36], [m - 58, 56]]} /><L c={ink.line} p={[[m + 20, 36], [m + 58, 56]]} />
        <Box x={m - 114} y={57} w={106} c={ink.nodule} a="looks bad" b="tissue sample" /><Box x={m + 8} y={57} w={106} c={ink.line} a="looks fine" b="sent home" />
        <L c={ink.line} p={[[m - 61, 91], [m - 61, 110]]} /><L c={ink.line} dash="4 4" p={[[m + 61, 91], [m + 61, 110]]} />
        <T x={m - 61} y={124} c={ink.nodule}>answer known</T><T x={m + 61} y={124} c={ink.bad}>missed one?</T><T x={m + 61} y={138} c={ink.bad}>nobody knows</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* Section 5: real marks on one drawn test scan. */
export function MarksFigure() {
  const s = results.example;
  return <Figure id="marks">
    <Canvas label={s.label} height={E => { const w = Math.min(150, (E - 6) / 2); return w + 22; }} max={320}>
      {E => { const w = Math.min(150, (E - 6) / 2), x0 = (E - 2 * w - 6) / 2, k = w / 96; return <g>{s.slices.map((slice, i) => <g key={i}>
        <Img x={x0 + i * (w + 6)} y={16} w={w} h={w} size={[96, 96]} href={files + slice.file} c={ink.axis} />
        <T x={x0 + i * (w + 6) + w / 2} y={11} c={ink.text}>{`slice ${slice.number}`}</T>
        {slice.rings.map((r, j) => <g key={j}>{r.kind === 'nodule' && <C x={x0 + i * (w + 6) + r.x * k} y={16 + r.y * k} r={r.r * k + 4} c={ink.nodule} fill="none" sw={2.4} />}
          {r.kind === 'missed' && <R x={x0 + i * (w + 6) + r.x * k - 9} y={16 + r.y * k - 9} w={18} h={18} r={0} c={ink.bad} sw={2.4} dash="4 3" />}</g>)}
      </g>)}</g>; }}
    </Canvas>
    <Key items={s.key.map(([name, kind]) => ({ name, shape: kind === 'nodule' ? 'circle' : 'square', c: kind === 'nodule' ? ink.nodule : ink.bad, hollow: true }))} />
  </Figure>;
}

/* Section 5: found nodules against false marks per scan. */
const METHOD = { network: { c: ink.network, shape: 'square', name: 'network' }, rule: { c: ink.rule, shape: 'circle', name: '3D rule' }, flat: { c: ink.flat, shape: 'diamond', name: 'one-slice rule' }, random: { c: ink.bad, shape: 'cross', name: 'random order' } };
export function CurveFigure() {
  const rates = [1 / 8, 1 / 4, 1 / 2, 1, 2, 4, 8], names = ['⅛', '¼', '½', '1', '2', '4', '8'];
  return <Figure id="curve">
    <Canvas label={`Share of nodules found at one eighth to eight false marks per scan. ${Object.entries(results.curve).map(([k, v]) => `${METHOD[k].name}: ${v.map(p => fixed(p[0], 2)).join(', ')}`).join('. ')}.`} height={196} max={330}>
      {E => { const X = i => 34 + (E - 48) * i / 6, Y = v => 156 - 142 * v; return <g>
        {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}><L plain c={ink.axis} sw={0.8} p={[[30, Y(v)], [E - 4, Y(v)]]} /><T x={26} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
        {names.map((n, i) => <T key={n} x={X(i)} y={171} c={ink.muted}>{n}</T>)}
        <T x={E / 2 + 10} y={188} c={ink.neutral}>false marks per scan</T>
        {Object.entries(results.curve).map(([k, v]) => <g key={k}><L plain c={METHOD[k].c} sw={1.8} p={v.map((p, i) => [X(i), Y(p[0])])} />
          {v.map((p, i) => <g key={rates[i]}>{(k === 'network' || k === 'rule') && <L plain c={METHOD[k].c} sw={1.2} p={[[X(i) + (k === 'rule' ? 3 : -3), Y(p[1])], [X(i) + (k === 'rule' ? 3 : -3), Y(p[2])]]} />}<Mark x={X(i) + (k === 'rule' ? 3 : k === 'network' ? -3 : 0)} y={Y(p[0])} shape={METHOD[k].shape} c={METHOD[k].c} size={3.2} /></g>)}</g>)}
      </g>; }}
    </Canvas>
    <Key items={Object.keys(results.curve).map(k => METHOD[k])} />
    <p className="med-caption-note">Drawn patients. Upward: share of the {results.nodules} test nodules that are found. Points are averages over three training sets; thin upright lines are 95% intervals over patients, for the network and the 3D rule.</p>
  </Figure>;
}

/* Section 7: the same patients, one scanner difference at a time. */
const CONDITION = { A: 'scanner A', 'number scale': 'number scale', pixels: 'pixel size', thickness: 'thick slices', noise: 'more noise', 'B unread': 'B, unread', 'B numbers only': 'B, numbers read', 'B read': 'B, all read' };
export function ScannersFigure() {
  const names = Object.keys(CONDITION), top = Math.max(...names.flatMap(n => ['network', 'rule'].flatMap(k => results.scanners[n][k].false)));
  const Panel = ({ kind, title, label, high, ticks, print }) => <Canvas label={`${label} ${names.map(n => `${CONDITION[n]}: network ${results.scanners[n].network[kind].map(print).join(', ')}, rule ${results.scanners[n].rule[kind].map(print).join(', ')}`).join('; ')}.`} height={20 + names.length * 25 + 18} max={420}>
    {E => { const X = v => 112 + (E - 126) * v / high, Y = i => 32 + 25 * i; return <g>
      <T x={E / 2} y={11} c={ink.text}>{title}</T>
      {ticks.map(v => <g key={v}><L plain c={ink.axis} sw={0.8} p={[[X(v), 20], [X(v), 20 + names.length * 25]]} /><T x={X(v)} y={32 + names.length * 25} c={ink.muted}>{v}</T></g>)}
      {names.map((n, i) => <g key={n}><T x={104} y={Y(i) + 3.5} a="end" c={n === 'A' ? ink.exact : ink.neutral}>{CONDITION[n]}</T>
        {['network', 'rule'].map((k, j) => { const v = results.scanners[n][k][kind], y = Y(i) + (j ? 5 : -5); return <g key={k}><L plain c={METHOD[k].c} sw={1} p={[[X(Math.min(...v)), y], [X(Math.max(...v)), y]]} />{v.map((value, w) => <Mark key={w} x={X(value)} y={y} shape={METHOD[k].shape} c={METHOD[k].c} size={3.2} />)}</g>; })}</g>)}
    </g>; }}
  </Canvas>;
  const step = top > 40 ? 20 : top > 20 ? 10 : top > 15 ? 5 : top > 6 ? 2 : 1, high = Math.ceil(top / step) * step;
  return <Figure id="scanners">
    <Panel kind="found" title={`nodules found, of ${results.nodules}`} label="Nodules found at the fixed score limit." high={150} ticks={[0, 50, 100, 150]} print={String} />
    <Panel kind="false" title="false marks per scan" label="False marks per scan at the same limit." high={high} ticks={Array.from({ length: Math.round(high / step) + 1 }, (_, i) => i * step)} print={v => fixed(v, 2)} />
    <Key items={[METHOD.network, METHOD.rule]} />
    <p className="med-caption-note">The same 200 drawn patients in every row, the same score limits, nothing trained or tuned again. The three marks of a method belong to the three training sets; equal values lie on top of each other.</p>
  </Figure>;
}

/* Section 8: each kind of study answers one question. */
const LADDER = [['stored scans', 'does it agree with the reference?'], ['reader study', 'do readers score better with it?'], ['in daily use', 'what happened when it was used?'], ['randomised trial', 'did using it cause a difference?']];
export function LadderFigure() {
  return <Figure id="ladder">
    <Canvas label={LADDER.map(([a, b]) => `${a}: ${b}`).join(' ')} height={152} max={290}>
      {E => <g>{LADDER.map(([a, b], i) => <g key={a}><L plain c={i === 3 ? ink.nodule : ink.line} sw={2.4} p={[[4, 22 + i * 36], [4, 2 + i * 36]]} /><T x={12} y={12 + i * 36} a="start" c={i === 3 ? ink.nodule : ink.exact} b>{a}</T><T x={12} y={26 + i * 36} a="start" c={ink.neutral}>{b}</T></g>)}</g>}
    </Canvas>
  </Figure>;
}
