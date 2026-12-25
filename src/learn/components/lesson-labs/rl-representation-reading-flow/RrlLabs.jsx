import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, ink } from './RrlShared.jsx';
import { PICTURE_KEY, ValuedPicture, f2, f4 } from './RrlFigures.jsx';
import { BUTTONS, best, change, leastLoss, square, targets, values } from '../../../data/rl-representation-models.js';

const list = names => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
const chosen = q => list(BUTTONS.filter((_, i) => best(q)[i]));

/* ------------------------------------------------------------ section 3 */

const CHANGES = { shift: 'shift', mirror: 'mirror', exchange: 'mirror, exchange', animals: 'animals only' };
export function WorthLab() {
  const [kind, setKind] = useState('animals'), [duckAt, setDuck] = useState(10), [berryAt, setBerry] = useState(12), [stream, setStream] = useState(0);
  const duck = square(duckAt), berry = square(berryAt), met = duckAt === berryAt, own = met ? null : values(duck, berry, stream), made = met ? null : change(kind, duck, berry, stream);
  const gap = made ? Math.max(...made.label.map((v, i) => Math.abs(v - made.truth[i]))) : 0, wrong = gap > 1e-9;
  const good = made && best(made.label).some((x, i) => x && !best(made.truth)[i]);
  const where = ([row, col]) => `row ${row}, column ${col}`;
  const said = made ? `Label: ${BUTTONS.map((b, i) => `${b} ${f4(made.label[i])}`).join(', ')}. Truth: ${BUTTONS.map((b, i) => `${b} ${f4(made.truth[i])}`).join(', ')}.` : 'No changed picture.';
  return <FlowLab id="rrl-worth-lab" label="Which change keeps which numbers?">
    <div className="rrl-grid rrl-pair">
      <Canvas max={236} min={132} height={122} label={`Stored picture: duck in ${where(duck)}, berry in ${where(berry)}.`}>
        {E => <ValuedPicture E={E} title="stored" state={{ duck, berry }} numbers={own || []} />}
      </Canvas>
      <Canvas max={236} min={132} height={122} label={`Changed picture. ${said}`}>
        {E => (made ? <ValuedPicture E={E} title="changed" state={made} numbers={made.label} truth={made.truth} /> : <T x={E / 2} y={60}>no changed picture</T>)}
      </Canvas>
    </div>
    <Key items={PICTURE_KEY.slice(0, 2)} />
    <FlowControls>
      <FlowChoice label="Change" options={Object.entries(CHANGES)} value={kind} onChange={setKind} />
      <FlowSlider name="Duck in" value={duckAt} min={0} max={24} step={1} onChange={setDuck} format={v => where(square(v))} />
      <FlowSlider name="Berry in" value={berryAt} min={0} max={24} step={1} onChange={setBerry} format={v => where(square(v))} />
      <FlowSlider name="Stream to the right" value={stream} min={0} max={0.5} step={0.1} onChange={setStream} format={v => v.toFixed(1)} />
    </FlowControls>
    <FlowReadout>{met ? 'The duck already has the berry. Choose two different squares.' : !made ? 'Moved one square to the right, the duck or the berry would lie on the shore. Choose squares further left.'
      : <>{wrong ? <>The label is wrong by up to <strong>{f4(gap)}</strong>. The truth here: {BUTTONS.map((b, i) => `${b} ${f4(made.truth[i])}`).join(', ')}. </> : <><strong>All four numbers are true</strong> for the changed picture. </>}
        Best by the label: {chosen(made.label)}. Truly best: {chosen(made.truth)}.{good ? ' The label can send the duck the wrong way.' : ''}</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

const ORDERS = { max: 'highest first, then average', mean: 'average first, then highest' };
export function AverageLab() {
  const [views, setViews] = useState(1), [alike, setAlike] = useState(0), [order, setOrder] = useState('max');
  const { out, mean, spread } = useMemo(() => targets(views, alike, order), [views, alike, order]);
  const bars = useMemo(() => { const n = new Array(48).fill(0); out.forEach(v => { const i = Math.floor((v + 2) / 0.125); if (i >= 0 && i < 48) n[i] += 1; }); return n.map(x => x / out.length); }, [out]);
  return <FlowLab id="rrl-average-lab" label="What does averaging repair?">
    <Canvas label={`Distribution of the target over 20,000 draws. True value 0, mean ${f2(mean)}, spread ${f2(spread)}.`} max={440} height={156}>
      {E => { const X = v => 8 + ((v + 2) / 6) * (E - 16), base = 122, w = (E - 16) / 48;
        return <g>
          {bars.map((n, i) => <R key={i} x={8 + i * w} y={base - n * 440} w={w * 0.86} h={n * 440} r={0} c="none" fill={ink.blue} o={0.75} />)}
          <L plain c={ink.axis} p={[[8, base], [E - 8, base]]} />
          <L plain c={ink.point} sw={2.2} p={[[X(0), 16], [X(0), base]]} /><L plain c={ink.amber} sw={2.6} dash="6 3" p={[[X(mean), 16], [X(mean), base]]} />
          <T x={X(0)} y={10} c={ink.point}>true</T><T x={X(mean) + (mean < 0.7 ? 10 : 0)} y={10} a={mean < 0.7 ? 'start' : 'middle'} c={ink.amber}>mean</T>
          {[-2, -1, 0, 1, 2, 3, 4].map(t => <T key={t} x={X(t)} y={135} a={t === -2 ? 'start' : t === 4 ? 'end' : 'middle'}>{String(t).replace('-', '−')}</T>)}
          <T x={E / 2} y={151} c={ink.muted}>value that enters the target</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Views" value={views} min={1} max={8} step={1} onChange={setViews} />
      <FlowSlider name="How alike are the errors of two views" value={alike} min={0} max={1} step={0.1} onChange={setAlike} format={v => v.toFixed(1)} />
      <FlowChoice label="Order" options={Object.entries(ORDERS)} value={order} onChange={setOrder} />
    </FlowControls>
    <FlowReadout>Too high by <strong>{f2(mean)}</strong> on average, with a spread of <strong>{f2(spread)}</strong>, over 20,000 draws.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const many = v => v.toLocaleString('en-US');
export function CloudLab() {
  const [power, setPower] = useState(6), [size, setSize] = useState(5), clouds = 2 ** power, batch = 2 ** size;
  const rows = [['nothing', 1], ['berry only', 25], ['cloud only', clouds], ['berry and cloud', 25 * clouds]].map(([name, kinds]) => ({ name, kinds, loss: leastLoss(kinds, batch) }));
  const berry = rows[1].loss, cloud = rows[2].loss, first = f2(cloud) === f2(berry) ? null : cloud < berry ? 'cloud' : 'berry';
  return <FlowLab id="rrl-cloud-lab" label="Would the matching task rather keep the berry or the cloud?">
    <Canvas label={`Least matching loss in a batch of ${batch}. ${rows.map(r => `${r.name}: ${f2(r.loss)}`).join('; ')}.`} max={440} height={150}>
      {E => { const X = v => 4 + (v / Math.log(1024)) * (E - 10);
        return <g>{rows.map((r, i) => <g key={r.name}><T x={2} y={i * 32 + 11} a="start" c={ink.text}>{r.name}</T><T x={E - 2} y={i * 32 + 11} a="end">{f2(r.loss)}</T>
          <R x={4} y={i * 32 + 16} w={Math.max(0.6, X(r.loss) - 4)} h={9} r={0} c="none" fill={i === 1 ? ink.blue : i === 2 ? ink.violet : ink.neutral} o={0.85} /></g>)}
          {rows.map((r, i) => <L key={r.name} plain c={ink.axis} p={[[4, i * 32 + 14], [4, i * 32 + 27]]} />)}<T x={E / 2} y={143} c={ink.muted}>least loss (bar starts at 0)</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Cloud patterns" value={power} min={0} max={10} step={1} onChange={setPower} format={v => many(2 ** v)} />
      <FlowSlider name="Pictures in a batch" value={size} min={3} max={10} step={1} onChange={setSize} format={v => many(2 ** v)} />
    </FlowControls>
    <FlowReadout>{first === null ? <>To two decimals the cloud and the berry pay the same.</> : <>An encoder that knows only the <strong>{first}</strong> has the lower loss: {f2(Math.min(berry, cloud))} against {f2(Math.max(berry, cloud))}.</>}{clouds === 1 ? ' One pattern tells no pictures apart, so knowing the cloud is worth nothing.' : ''}</FlowReadout>
  </FlowLab>;
}
