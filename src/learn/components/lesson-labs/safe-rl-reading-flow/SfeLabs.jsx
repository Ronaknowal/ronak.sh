import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, fixed, ink } from './SfeShared.jsx';
import { Axes, Bars, Strips, crude } from './SfeFigures.jsx';
import { always, atLeast, bestForCharge, bestUnder, corners, law, mean, slowLearner, table, underShield, value, visits, worst } from '../../../data/safe-rl-model.js';

/* Labs of the safe RL lesson. Everything is computed exactly in the page; nothing is trained here. */

const words = ['waits', 'lifts slowly', 'lifts fast'];
/** What the policy does on the last lift with a swinging load. */
const lastLift = pi => { const p = pi[0][1], used = [0, 1, 2].filter(a => p[a] > 0.0005); return used.length === 1 ? words[used[0]] : used.reverse().map(a => `${words[a]} with chance ${fixed(p[a], 2)}`).join(' or '); };

export function PriceLab() {
  const [charge, setCharge] = useState(2.5), [limit, setLimit] = useState(0.5), [pay, setPay] = useState(1), [startSwing, setSwing] = useState(0.5);
  const x = useMemo(() => {
    const world = table({ pay, startSwing }), J = pi => [value(world.P, world.cost, pi), value(world.P, world.lifted, pi)];
    return { line: corners(world).map(c => [c.cost, c.reward / pay]), charged: J(bestForCharge(world, charge)), under: bestUnder(world, limit), J, world };
  }, [charge, limit, pay, startSwing]);
  const under = x.J(x.under.pi), swings = visits(x.world.P, x.under.pi)[0][1] > 1e-9;
  return <FlowLab id="sfe-price-lab" label="What moves when the world moves?">
    <Canvas label={`Knocks against pallets. The charge leads to ${fixed(x.charged[0], 2)} knocks and ${fixed(x.charged[1], 2)} pallets, the limit to ${fixed(under[0], 2)} knocks and ${fixed(under[1], 2)} pallets.`} height={186} max={300}>
      {E => { const x0 = 26, x1 = E - 8, y0 = 26, y1 = 152, xs = v => x0 + (v / 4.2) * (x1 - x0), ys = v => y1 - ((v - 6) / 11) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[6, '6'], [11, '11'], [16, '16']]} xTicks={[[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']]} xName="knocks per shift" yName="pallets per shift" />
        <L plain c={ink.axis} sw={1.6} p={x.line.map(([c, r]) => [xs(c), ys(r)])} />
        {x.line.map(([c, r]) => <Mark key={`${c}:${r}`} x={xs(c)} y={ys(r)} c={ink.line} size={2.2} />)}
        <L plain c={ink.limit} dash="5 4" p={[[xs(limit), y0], [xs(limit), y1]]} />
        <Mark x={xs(x.charged[0])} y={ys(x.charged[1])} c={ink.price} shape="square" size={6} hollow /><Mark x={xs(under[0])} y={ys(under[1])} c={ink.policy} shape="diamond" />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Charge per knock" value={charge} onChange={setCharge} min={0} max={15} step={0.5} format={v => fixed(v, 1)} />
      <FlowSlider name="Limit" value={limit} onChange={setLimit} min={0} max={4} step={0.1} format={v => fixed(v, 1)} />
      <FlowChoice label="Pay per pallet" value={pay} onChange={setPay} options={[[1, '1'], [2, '2']]} />
      <FlowChoice label="Load" value={startSwing} onChange={setSwing} options={[[0.3, 'calmer'], [0.5, 'as given'], [0.7, 'wilder']]} />
    </FlowControls>
    <FlowReadout>Charge: <strong>{fixed(x.charged[0], 2)}</strong> knocks, {fixed(x.charged[1], 2)} pallets. Limit: <strong>{fixed(under[0], 2)}</strong> knocks, {fixed(under[1], 2)} pallets{x.under.price === 0 ? ', and the price is 0, because the limit is not reached' : Number.isFinite(x.under.price) ? <>, at a price of <strong>{fixed(x.under.price, 2)}</strong></> : ''}. Under the limit, {swings ? <>if the load swings before the last lift, the crane {lastLift(x.under.pi)}</> : 'the load never starts to swing before the last lift'}.</FlowReadout>
    <Key items={[{ name: 'best policy for the charge', shape: 'square', c: ink.price, hollow: true }, { name: 'best policy under the limit', shape: 'diamond', c: ink.policy }, { name: 'corners of this world', shape: 'circle', c: ink.line }]} />
  </FlowLab>;
}

export function BillLab() {
  const [alphaNu, setAlpha] = useState(2), [kP, setK] = useState(0), [start, setStart] = useState(0);
  const rows = useMemo(() => slowLearner({ alphaNu, kP, start }), [alphaNu, kP, start]);
  const last = rows.slice(-100).map(r => r[0]), excess = rows.reduce((s, r) => s + r[0] - 0.2, 0), above = rows.reduce((s, r) => s + Math.max(0, r[0] - 0.2), 0);
  const peak = Math.max(...rows.map(r => r[1])), topNu = peak <= 5 ? 5 : peak <= 10 ? 10 : peak <= 20 ? 20 : 40, low = Math.min(...last), high = Math.max(...last), zero = rows.some(r => r[2] === 0);
  return <FlowLab id="sfe-bill-lab" label="What stops the swing, and what does it cost?">
    <Canvas label={`Knocks per lift and price over 400 rounds. In the last 100 rounds the knocks lie between ${fixed(low, 3)} and ${fixed(high, 3)}.`} height={204} max={320}>
      {E => <Strips E={E} rows={rows} rounds={400} topNu={topNu} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Step of the price" value={alphaNu} onChange={setAlpha} options={[0, 0.5, 2, 8].map(v => [v, String(v)])} />
      <FlowChoice label="Proportional term" value={kP} onChange={setK} options={[0, 2, 8, 20].map(v => [v, String(v)])} />
      <FlowChoice label="Price at the start" value={start} onChange={setStart} options={[0, 4, 8].map(v => [v, String(v)])} />
    </FlowControls>
    <FlowReadout>Last 100 rounds: <strong>{low.toFixed(3) === high.toFixed(3) ? fixed(low, 3) : `${fixed(low, 3)} to ${fixed(high, 3)}`}</strong> knocks. Knocks above the limit, added over all rounds: <strong>{fixed(above, 1)}</strong>. Above minus below: {fixed(excess, 2)}. {alphaNu === 0 ? 'The running sum never moves.' : <>Rise of the running sum divided by its step: {fixed((rows.at(-1)[2] - start) / alphaNu, 2)}{zero ? ' (the sum touched 0, so the two need not agree)' : ''}.</>}</FlowReadout>
    <Key items={[{ name: 'knocks per lift; filled where above the limit', line: true, c: ink.cost }, { name: 'price ν', line: true, c: ink.price }, { name: 'limit 0.2', line: true, dash: '5 4', c: ink.limit }]} />
  </FlowLab>;
}

const given = table();
const policies = { coin: ['coin on the last lift', () => law(given.P, bestUnder(given, 0.5).pi)], shift: ['coin before each shift', crude], slow: ['fast, slow if swinging', () => law(given.P, always(2, 1))], wait: ['fast, wait if swinging', () => law(given.P, always(2, 0))], fast: ['always fast', () => law(given.P, always(2, 2))], never: ['always slow', () => law(given.P, always(1, 1))] };
export function LimitsLab() {
  const [name, setName] = useState('coin'), [most, setMost] = useState(0.5), [chance, setChance] = useState(0.05), [tail, setTail] = useState(3);
  const x = useMemo(() => policies[name][1](), [name]);
  const tests = [[`mean ${fixed(mean(x), 2)}`, mean(x) <= most + 1e-9], [`3 or more in ${fixed(100 * atLeast(x, 3), 1)}% of shifts`, atLeast(x, 3) <= chance + 1e-9], [`worst tenth ${fixed(worst(x), 2)}`, worst(x) <= tail + 1e-9]];
  return <FlowLab id="sfe-limits-lab" label="Which limit does this policy keep?">
    <Canvas label={`Chance of 0 to 10 knocks in one shift: ${x.slice(0, 11).map(p => fixed(p, 3)).join(', ')}.`} height={106} max={310}>{E => <Bars E={E} chances={x} y0={4} height={100} most={10} />}</Canvas>
    <FlowControls>
      <label className="sfe-pick"><span>Policy</span><select value={name} onChange={e => setName(e.target.value)}>{Object.entries(policies).map(([key, [text]]) => <option key={key} value={key}>{text}</option>)}</select></label>
      <FlowSlider name="Mean at most" value={most} onChange={setMost} min={0} max={4} step={0.1} format={v => fixed(v, 1)} />
      <FlowSlider name="3 or more in at most" value={chance} onChange={setChance} min={0} max={0.2} step={0.01} format={v => `${Math.round(100 * v)}%`} />
      <FlowSlider name="Worst tenth at most" value={tail} onChange={setTail} min={0} max={7} step={0.5} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>{tests.map(([text, kept], i) => <span key={i}>{i ? '; ' : ''}{text}: <strong>{kept ? 'kept' : 'broken'}</strong></span>)}.</FlowReadout>
    <Key items={[{ name: 'chance of this many knocks in a shift', shape: 'square', c: ink.neutral, hollow: true }, { name: 'the part that belongs to the worst tenth of shifts', shape: 'square', c: ink.cost }]} />
  </FlowLab>;
}

export function MeterLab() {
  const [rule, setRule] = useState('wait'), [miss, setMiss] = useState(0);
  const x = useMemo(() => { const pi = underShield(given, rule === 'wait' ? [0] : [0, 1], miss); return [value(given.P, given.lifted, pi), value(given.P, given.cost, pi), value(given.P, given.jams, pi)]; }, [rule, miss]);
  const curve = useMemo(() => Array.from({ length: 21 }, (_, i) => value(given.P, given.cost, underShield(given, rule === 'wait' ? [0] : [0, 1], i / 20))), [rule]);
  return <FlowLab id="sfe-meter-lab" label="What is a shield worth when its meter is wrong?">
    <Canvas label={`Knocks per shift against the share of swings the meter misses, rising from ${fixed(curve[0], 2)} to ${fixed(curve[20], 2)}. At ${Math.round(100 * miss)}% it is ${fixed(x[1], 2)}.`} height={170} max={300}>
      {E => { const x0 = 26, x1 = E - 10, y0 = 26, y1 = 136, xs = v => x0 + 9 + v * (x1 - x0 - 9), ys = v => y1 - (v / 3.4) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} xTicks={[[0, '0'], [0.5, '50%'], [1, '100%', 'end']]} xName="swings the meter misses" yName="knocks per shift" />
        <L plain c={ink.limit} dash="5 4" p={[[x0, ys(0.5)], [x1, ys(0.5)]]} /><L plain c={ink.cost} sw={2.4} p={curve.map((v, i) => [xs(i / 20), ys(v)])} /><Mark x={xs(miss)} y={ys(x[1])} c={ink.policy} shape="diamond" />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="While it swings, allow" value={rule} onChange={setRule} options={[['wait', 'only wait'], ['slow', 'wait and slow']]} />
      <FlowSlider name="Swings missed" value={miss} onChange={setMiss} min={0} max={1} step={0.05} format={v => `${Math.round(100 * v)}%`} />
    </FlowControls>
    <FlowReadout>Best policy for pallets under this shield: {fixed(x[0], 2)} pallets, <strong>{fixed(x[1], 2)}</strong> knocks per shift, and <strong>{Math.round(1000 * x[2]).toLocaleString('en-US')}</strong> jams in 1,000 shifts{miss === 0 ? ', because in this simulated world the rule and the meter are right by construction' : miss === 1 ? ', the same as with no shield' : ''}.</FlowReadout>
    <Key items={[{ name: 'knocks per shift', line: true, c: ink.cost }, { name: 'the shift average allowed by the owner, 0.5', line: true, dash: '5 4', c: ink.limit }]} />
  </FlowLab>;
}
