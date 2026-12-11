import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Drawing, GRID, HUE, INK, Key, MUTED, RULE, count, kilo, money, ticks } from './CostTcoShared.jsx';
import { TCO_DATA } from '../../data/cost-tco-data.js';
import { OPTIONS, OPTION_NAME, breakEvenModel, reserveCost } from '../../data/cost-tco-models.js';

const XMAX = 400000;
const OPTION_SHORT = { on_demand: 'on demand', capacity_block: 'capacity block', committed_3y: '3-year commitment', buy: 'buy' };

/* Lab 1: fixed against variable cost. The API line against the self-hosting stairs. */
export function BreakEvenLab() {
  const [option, setOption] = useState('buy');
  const [price, setPrice] = useState(0.42);
  const [fraction, setFraction] = useState(0.6);
  const [fte, setFte] = useState(1.5);
  const m = useMemo(() => breakEvenModel({ option, fraction, fte, price }), [option, fraction, fte, price]);
  const noStaff = useMemo(() => breakEvenModel({ option, fraction, fte: 0, price }), [option, fraction, price]);
  const nodesAt = v => Math.max(1, Math.ceil(v / m.K - 1e-12));
  const selfMax = m.self(XMAX);
  const ymax = Math.max(selfMax, Math.min(m.api(XMAX), 2.5 * selfMax)) * 1.05;
  const tone = HUE[option];
  return <FlowLab id="break-even-lab" label="Break-even volume between an API and self-hosting">
    <Key items={[
      [{ background: HUE.api }, 'API: price × volume'],
      [{ background: tone }, `self-hosting, ${OPTION_SHORT[option]}: nodes × node cost + staff`],
      [{ width: '1.1em', height: 0, borderRadius: 0, borderTop: `2px dashed ${HUE.staff}`, background: 'transparent' }, 'staff alone'],
      [{ background: 'transparent', border: '2px solid white', borderRadius: '50%' }, 'break-even'],
    ]} />
    <Drawing mechanism="break-even" label={`API cost and self-hosting cost against monthly volume; ${m.volume === null ? 'no break-even' : `self-hosting first costs no more at ${count(m.volume)} output MTok`}`} width={720} height={330} narrow={{ width: 360, height: 330 }}>
      {small => {
        const pl = small ? 50 : 70, pr = small ? 350 : 700, top = 40, bottom = 270;
        const sx = v => pl + v / XMAX * (pr - pl);
        const sy = c => bottom - c / ymax * (bottom - top);
        // Self-hosting stairs: flat within a node count, a jump where another node is needed.
        const steps = [];
        let v = 0;
        steps.push(`M${sx(0)} ${sy(m.self(0))}`);
        for (let n = 1; v < XMAX; n += 1) {
          const end = Math.min(n * m.K, XMAX);
          steps.push(`L${sx(end).toFixed(1)} ${sy(n * m.N + m.S).toFixed(1)}`);
          if (end < XMAX) steps.push(`L${sx(end).toFixed(1)} ${sy((n + 1) * m.N + m.S).toFixed(1)}`);
          v = end;
        }
        // API line, clipped where it leaves the top of the plot.
        const apiEnd = Math.min(XMAX, ymax / price);
        const yTicks = ticks(ymax, 4).filter(t => t <= ymax);
        const shown = m.volume !== null && m.volume <= XMAX;
        const bx = shown ? sx(m.volume) : 0;
        return <g>
          {yTicks.map(t => <g key={t}>
            <line x1={pl} x2={pr} y1={sy(t)} y2={sy(t)} stroke={GRID} />
            <text x={pl - 8} y={sy(t) + 5} textAnchor="end" fill={MUTED}>{kilo(t)}</text>
          </g>)}
          {[0, 100000, 200000, 300000, 400000].map(t => <text key={t} x={sx(t)} y={bottom + 22} textAnchor={t === 0 ? 'start' : t === XMAX ? 'end' : 'middle'} fill={MUTED}>{small ? (t === 0 ? '0' : `${t / 1000}k`) : count(t)}</text>)}
          <text x={pr} y={bottom + 46} textAnchor="end" fill={MUTED}>output MTok per month</text>
          <line x1={pl} x2={pr} y1={bottom} y2={bottom} stroke={RULE} />
          {m.S > 0 && <line x1={pl} x2={pr} y1={sy(m.S)} y2={sy(m.S)} stroke={HUE.staff} strokeWidth="2" strokeDasharray="7 5" />}
          <path d={steps.join(' ')} fill="none" stroke={tone} strokeWidth="2.5" />
          <line x1={sx(0)} y1={sy(0)} x2={sx(apiEnd)} y2={sy(price * apiEnd)} stroke={HUE.api} strokeWidth="2.5" />
          {shown && <>
            <line x1={bx} x2={bx} y1={top} y2={bottom} stroke="white" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx={bx} cy={sy(price * m.volume)} r="7" fill="none" stroke="white" strokeWidth="2.5" />
            <text x={Math.min(Math.max(bx, pl + 70), pr - 70)} y={top - 12} textAnchor="middle" fill={INK}>{`break-even ${count(m.volume)}`}</text>
          </>}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="nodes" options={OPTIONS.map(o => [o, OPTION_SHORT[o]])} value={option} onChange={setOption} />
      <FlowSlider name="API price per output MTok" value={price} min={0.2} max={2} step={0.02} onChange={setPrice} format={v => `$${v.toFixed(2)}`} />
      <FlowSlider name="share of benchmark rate, u" value={fraction} min={0.3} max={0.9} step={0.05} onChange={setFraction} format={v => v.toFixed(2)} />
      <FlowSlider name="engineers" value={fte} min={0} max={4} step={0.5} onChange={setFte} format={v => v.toFixed(1)} />
    </FlowControls>
    <FlowReadout>
      {`One node (${OPTION_NAME[option]}) costs `}<strong>{money(m.N)}</strong>{' a month and delivers '}<strong>{count(m.K)}</strong>{' output MTok at u = '}{fraction.toFixed(2)}{', so a full node costs '}<strong>{money(m.perMtokFull, 3)}</strong>{` per output MTok against the API's $${price.toFixed(2)}. Staff adds `}<strong>{money(m.S)}</strong>{' a month. '}
      {m.volume === null
        ? <>{'Self-hosting never catches up: a full node costs at least as much as the API charges for its output.'}</>
        : <>{'Self-hosting first costs no more at '}<strong>{count(m.volume)}</strong>{` output MTok a month (${nodesAt(m.volume)} node${nodesAt(m.volume) > 1 ? 's' : ''})`}{m.volume > XMAX ? ', beyond the drawing' : ''}
          {m.always - m.volume > 0.5
            ? <>{'; the next node makes it dearer again, and it costs no more at every volume from '}<strong>{count(m.always)}</strong>{m.always > XMAX && m.volume <= XMAX ? ', beyond the drawing' : ''}{'.'}</>
            : <>{', and at every larger volume.'}</>}
          {' Without staff it would first cost no more at '}<strong>{count(noStaff.volume)}</strong>{'.'}</>}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: a committed floor under a month of hourly demand. */
export function ReserveLab() {
  const data = TCO_DATA.reserve;
  const maxNodes = Math.max(...data.nodes);
  const [reserved, setReserved] = useState(3);
  const [burst, setBurst] = useState('on_demand');
  const c = reserveCost(reserved, burst);
  const rows = data.burst[burst].rows;
  const best = data.burst[burst].best;
  const burstTone = HUE[burst];
  return <FlowLab id="reserve-lab" label="Committed nodes under a month of hourly demand">
    <Drawing mechanism="reserve-floor" label={`Nodes needed in each hour of a 30-day month with ${reserved} committed nodes`} width={720} height={250} narrow={{ width: 360, height: 250 }}>
      {small => {
        const pl = small ? 30 : 40, pr = small ? 352 : 712, top = 20, bottom = 200;
        const w = (pr - pl) / data.hours;
        const sy = n => bottom - n / 12 * (bottom - top);
        const used = [], over = [], idle = [];
        data.nodes.forEach((n, h) => {
          const x = (pl + h * w).toFixed(2), ww = (w + 0.05).toFixed(2);
          const low = Math.min(n, reserved);
          if (low > 0) used.push(`M${x} ${sy(low)}h${ww}V${bottom}h-${ww}Z`);
          if (n > reserved) over.push(`M${x} ${sy(n)}h${ww}V${sy(reserved)}h-${ww}Z`);
          if (reserved > n) idle.push(`M${x} ${sy(reserved)}h${ww}V${sy(n)}h-${ww}Z`);
        });
        return <g>
          {[4, 8, 12].map(n => <g key={n}>
            <line x1={pl} x2={pr} y1={sy(n)} y2={sy(n)} stroke={GRID} />
            <text x={pl - 6} y={sy(n) + 5} textAnchor="end" fill={MUTED}>{n}</text>
          </g>)}
          <path d={used.join('')} fill={HUE.committed_3y} />
          <path d={idle.join('')} fill="url(#tco-hatch-idle)" />
          <path d={over.join('')} fill={burstTone} />
          {reserved > 0 && <line x1={pl} x2={pr} y1={sy(reserved)} y2={sy(reserved)} stroke="white" strokeWidth="1.5" />}
          <line x1={pl} x2={pr} y1={bottom} y2={bottom} stroke={RULE} />
          {[0, 7, 14, 21, 28].map(d => <text key={d} x={pl + d * 24 * w} y={bottom + 20} textAnchor={d === 0 ? 'start' : 'middle'} fill={MUTED}>{small && d ? `${d + 1}` : `day ${d + 1}`}</text>)}
          <text x={pr} y={bottom + 42} textAnchor="end" fill={MUTED}>{small ? 'nodes needed, by hour' : 'nodes needed in each hour (Mondays marked)'}</text>
        </g>;
      }}
    </Drawing>
    <Key items={[
      [{ background: HUE.committed_3y }, 'committed and used'],
      ['tco-key-idle', 'committed, idle'],
      [{ background: burstTone }, `above the floor, ${burst === 'spot' ? 'spot' : 'on demand'}`],
    ]} />
    <Drawing mechanism="reserve-cost" label={`Monthly cost against the number of committed nodes; ${reserved} chosen, cheapest ${best}`} width={720} height={220} narrow={{ width: 360, height: 220 }}>
      {small => {
        const pl = small ? 58 : 78, pr = small ? 345 : 700, top = 30, bottom = 170;
        const sx = r => pl + r / maxNodes * (pr - pl);
        const lo = 60000, hi = 200000;
        const sy = v => bottom - (v - lo) / (hi - lo) * (bottom - top);
        const pts = rows.map(r => `${sx(r.reserved).toFixed(1)},${sy(r.cost).toFixed(1)}`).join(' ');
        const b = rows[best];
        return <g>
          {[60000, 100000, 150000, 200000].map(v => <g key={v}>
            <line x1={pl - 5} x2={pl} y1={sy(v)} y2={sy(v)} stroke={RULE} />
            <text x={pl - 14} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{kilo(v)}</text>
          </g>)}
          <polyline points={pts} fill="none" stroke={burstTone} strokeWidth="2.5" />
          {rows.map(r => <circle key={r.reserved} cx={sx(r.reserved)} cy={sy(r.cost)} r="3.5" fill={burstTone} />)}
          <circle cx={sx(reserved)} cy={sy(rows[reserved].cost)} r="9" fill="none" stroke="white" strokeWidth="2.5" />
          <text x={sx(best)} y={sy(b.cost) - 16} textAnchor="middle" fill={INK}>cheapest</text>
          <line x1={pl} x2={pr} y1={bottom} y2={bottom} stroke={RULE} />
          {rows.filter(r => !small || r.reserved % 2 === 1 || r.reserved === 0).map(r => <text key={r.reserved} x={sx(r.reserved)} y={bottom + 20} textAnchor="middle" fill={MUTED}>{r.reserved}</text>)}
          <text x={pr} y={bottom + 42} textAnchor="end" fill={MUTED}>committed nodes</text>
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="committed nodes" value={reserved} min={0} max={maxNodes} step={1} onChange={setReserved} format={v => String(v)} />
      <FlowChoice label="above the floor" options={[['on_demand', 'on demand'], ['spot', 'spot']]} value={burst} onChange={setBurst} />
    </FlowControls>
    <FlowReadout>
      {`${reserved} committed node${reserved === 1 ? '' : 's'} cost `}<strong>{money(c.committed)}</strong>{` for the month, of which `}<strong>{count(c.idleHours)}</strong>{' node-hours sit idle. The other '}<strong>{count(c.burstHours)}</strong>{` node-hours are bought ${burst === 'spot' ? 'as spot capacity' : 'on demand'} for `}<strong>{money(c.burst)}</strong>{'. Total: '}<strong>{money(c.total)}</strong>{'. The cheapest commitment with this burst price is '}<strong>{best}</strong>{` node${best === 1 ? '' : 's'}, at ${money(rows[best].cost)}.`}
    </FlowReadout>
  </FlowLab>;
}
