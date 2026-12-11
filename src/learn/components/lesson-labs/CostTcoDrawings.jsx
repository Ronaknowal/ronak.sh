import { Drawing, Figure, GRID, HUE, INK, Key, MUTED, RULE, Table, count, kilo, money, pct, ticks } from './CostTcoShared.jsx';
import { TCO_DATA } from '../../data/cost-tco-data.js';
import { X, apiPrice, benchmarkCapacity, nodeMonthly } from '../../data/cost-tco-models.js';

const PART_FILL = {
  'api fees': HUE.api,
  'hardware (depreciation)': HUE.buy,
  'power and cooling': 'url(#tco-hatch-buy)',
  'engineering staff': HUE.staff,
};
const PART_INK = { 'power and cooling': HUE.buy };
const PART_NAME = { 'api fees': 'API fees', 'engineering staff': 'staff' };

/* 1. The cost stack: one bar per way of serving the same monthly volume. */
export function CostStack() {
  const { rows, volume } = TCO_DATA.stack;
  const max = 190000;
  return <Figure id="cost-stack">
    <Drawing mechanism="cost-stack" label={`Monthly cost of serving ${count(volume)} output MTok four ways, split into API fees, GPU rental, hardware, power and cooling, and staff`} width={720} height={438} narrow={{ width: 360, height: 640 }}>
      {small => {
        const left = small ? 10 : 20, right = small ? 350 : 700;
        const sx = v => left + v / max * (right - left);
        let y = 6;
        const out = [];
        rows.forEach(row => {
          const parts = Object.entries(row.parts);
          const title = `${row.name}: ${money(row.total)} a month`;
          const unit = `${money(row.per_mtok, 3)} per output MTok`;
          if (small) {
            out.push(<text key={`${row.mode}-t`} x={left} y={y + 14} fill={INK} className="tco-strong">{title}</text>);
            out.push(<text key={`${row.mode}-u`} x={left} y={y + 34} fill={MUTED}>{unit}</text>);
            y += 42;
          } else {
            out.push(<text key={`${row.mode}-t`} x={left} y={y + 14} fill={INK}><tspan className="tco-strong">{title}</tspan><tspan fill={MUTED}>{`  ·  ${unit}`}</tspan></text>);
            y += 22;
          }
          let at = 0;
          parts.forEach(([part, dollars]) => {
            const fill = PART_FILL[part] ?? HUE[row.mode];
            out.push(<rect key={`${row.mode}-${part}`} x={sx(at)} y={y} width={Math.max(1, sx(at + dollars) - sx(at))} height={24} fill={fill} stroke={HUE[row.mode] ?? HUE.api} strokeOpacity="0.35" />);
            at += dollars;
          });
          y += 24;
          const labelOf = ([part, dollars]) => `${PART_NAME[part] ?? part} ${money(dollars)} (${pct(dollars / row.total)})`;
          const inkOf = part => PART_INK[part] ?? PART_FILL[part] ?? HUE[row.mode];
          if (small) {
            parts.forEach(p => {
              out.push(<text key={`${row.mode}-${p[0]}-l`} x={left} y={y + 20} fill={inkOf(p[0])}>{labelOf(p)}</text>);
              y += 20;
            });
            y += 18;
          } else {
            out.push(<text key={`${row.mode}-l`} x={left} y={y + 20}>
              {parts.map((p, i) => <tspan key={p[0]} fill={inkOf(p[0])}>{`${i ? '     ' : ''}${labelOf(p)}`}</tspan>)}
            </text>);
            y += 44;
          }
        });
        const axisY = y;
        out.push(<line key="axis" x1={left} x2={right} y1={axisY} y2={axisY} stroke={RULE} />);
        ticks(max, small ? 2 : 4).filter(t => t <= max).forEach(t => {
          out.push(<line key={`tk${t}`} x1={sx(t)} x2={sx(t)} y1={axisY} y2={axisY + 6} stroke={RULE} />);
          out.push(<text key={`tl${t}`} x={sx(t)} y={axisY + 24} textAnchor={t === 0 ? 'start' : 'middle'} fill={MUTED}>{kilo(t)}</text>);
        });
        out.push(<text key="ax" x={right} y={axisY + (small ? 46 : 46)} textAnchor="end" fill={MUTED}>dollars per month</text>);
        return <g>{out}</g>;
      }}
    </Drawing>
    <Key items={[
      [{ background: HUE.api }, 'API fees'],
      [{ background: HUE.on_demand }, 'GPU rental, on demand'],
      [{ background: HUE.committed_3y }, 'GPU rental, 3-year commitment'],
      [{ background: HUE.buy }, 'bought servers (depreciation)'],
      ['tco-key-power', 'power and cooling'],
      [{ background: HUE.staff }, 'engineering staff'],
    ]} />
  </Figure>;
}

/* 2. The utilisation tax: paid capacity, delivered share, and cost per MTok as 1/u. */
export function UtilisationTax() {
  const bench = benchmarkCapacity();
  const u0 = X.achieved_fraction, p = apiPrice();
  const options = ['on_demand', 'committed_3y', 'buy'];
  const label = { on_demand: 'on demand', committed_3y: '3-year', buy: 'buy' };
  return <Figure id="utilisation-tax">
    <Drawing mechanism="utilisation-tax" label="One node's monthly capacity split into delivered and undelivered output, and cost per output MTok against the delivered share for three pricing options and the API" width={720} height={420} narrow={{ width: 360, height: 470 }}>
      {small => {
        const left = small ? 10 : 20, right = small ? 350 : 700;
        const barY = small ? 56 : 34;
        const split = left + u0 * (right - left);
        const top = small ? 186 : 150, bottom = small ? 400 : 360;
        const pl = small ? 44 : 62, pr = small ? 236 : 580;
        const umin = 0.15, ymax = 2;
        const sx = u => pl + (u - umin) / (1 - umin) * (pr - pl);
        const sy = c => bottom - c / ymax * (bottom - top);
        const curve = o => {
          const n = nodeMonthly(o);
          const from = Math.max(umin, n / (bench * ymax));
          const pts = [];
          for (let i = 0; i <= 60; i += 1) {
            const u = from + (1 - from) * i / 60;
            pts.push(`${i ? 'L' : 'M'}${sx(u).toFixed(1)} ${sy(n / (bench * u)).toFixed(1)}`);
          }
          return pts.join(' ');
        };
        const ends = [...options.map(o => [o, nodeMonthly(o) / bench, HUE[o], `${label[o]} ${money(nodeMonthly(o) / bench, 2)}`]),
          ['api', p, HUE.api, `API ${money(p, 2)}`]].sort((a, b) => b[1] - a[1]);
        let last = -Infinity;
        const placed = ends.map(e => { const y = Math.max(sy(e[1]) + 5, last + 21); last = y; return [...e, y]; });
        return <g>
          <text x={left} y={small ? 20 : 18} fill={INK}>{small ? 'one node for one month at the' : `one node for one month at the benchmark rate: ${count(bench)} output MTok`}</text>
          {small && <text x={left} y={40} fill={INK}>{`benchmark rate: ${count(bench)} output MTok`}</text>}
          <rect x={left} y={barY} width={split - left} height={26} fill={HUE.demand} />
          <rect x={split} y={barY} width={right - split} height={26} fill="url(#tco-hatch-sand)" stroke={HUE.demand} strokeWidth="1.5" />
          <text x={left} y={barY + 46} fill={HUE.demand}>{`delivered at u = ${u0}: ${count(bench * u0)}`}</text>
          <text x={small ? left : right} y={barY + (small ? 66 : 46)} textAnchor={small ? 'start' : 'end'} fill={MUTED}>{`paid for, not delivered: ${count(bench * (1 - u0))}`}</text>

          {[0, 0.5, 1, 1.5, 2].map(c => <g key={c}>
            <line x1={pl} x2={pr} y1={sy(c)} y2={sy(c)} stroke={GRID} />
            <text x={pl - 8} y={sy(c) + 5} textAnchor="end" fill={MUTED}>{c === 0 ? '$0' : `$${c}`}</text>
          </g>)}
          <text x={pl - (small ? 34 : 52)} y={top - 14} fill={MUTED}>per output MTok</text>
          {[0.2, 0.4, 0.6, 0.8, 1].map(u => <text key={u} x={sx(u)} y={bottom + 22} textAnchor="middle" fill={MUTED}>{u}</text>)}
          <text x={small ? left : pr} y={bottom + 44} textAnchor={small ? 'start' : 'end'} fill={MUTED}>{small ? 'u, share of the benchmark rate' : 'u, delivered share of the benchmark rate'}</text>
          <line x1={pl} x2={pr} y1={bottom} y2={bottom} stroke={RULE} />
          <line x1={pl} x2={pr} y1={sy(p)} y2={sy(p)} stroke={HUE.api} strokeWidth="2.5" />
          {options.map(o => <path key={o} d={curve(o)} fill="none" stroke={HUE[o]} strokeWidth="2.5" />)}
          {['committed_3y', 'buy'].map(o => {
            const u = nodeMonthly(o) / (bench * p);
            return <g key={o}>
              <circle cx={sx(u)} cy={sy(p)} r="6" fill="none" stroke="white" strokeWidth="2" />
              <text x={o === 'buy' ? sx(u) - 8 : sx(u) + 8} y={o === 'buy' ? sy(p) + 26 : sy(p) - 12} textAnchor={o === 'buy' ? 'end' : 'start'} fill={INK}>{`u = ${u.toFixed(2)}`}</text>
            </g>;
          })}
          {placed.map(([key, , tone, text, y]) => <text key={key} x={pr + 8} y={y} fill={tone}>{text}</text>)}
        </g>;
      }}
    </Drawing>
    <Key items={[
      [{ background: HUE.demand }, 'delivered output'],
      ['tco-key-sand', 'capacity paid for but not delivered'],
      [{ background: HUE.api }, 'API price'],
      [{ background: HUE.on_demand }, 'node on demand'],
      [{ background: HUE.committed_3y }, 'node on a 3-year commitment'],
      [{ background: HUE.buy }, 'bought node'],
      ['tco-key-ring', 'node cost equals the API price'],
    ]} />
  </Figure>;
}

/* 3. Cash over three years for one node: buy it or rent it. */
export function BuyRent() {
  const { months, price, power, rent } = TCO_DATA.buyRent;
  const lines = [
    ['buy', m => price + power * m, HUE.buy, 'buy (cash)'],
    ['committed_3y', m => rent.committed_3y * m, HUE.committed_3y, '3-year commitment'],
    ['on_demand', m => rent.on_demand * m, HUE.on_demand, 'on demand'],
  ];
  const crossings = ['on_demand', 'committed_3y'].map(o => [o, price / (rent[o] - power)]);
  return <Figure id="buy-rent">
    <Drawing mechanism="buy-versus-rent" label="Cumulative cash for one node over 36 months: buying pays the purchase price at month 0, renting pays every month" width={720} height={330} narrow={{ width: 360, height: 360 }}>
      {small => {
        const pl = small ? 52 : 70, pr = small ? 250 : 560, top = 20, bottom = small ? 300 : 270;
        const ymax = 1.5e6;
        const sx = m => pl + m / months * (pr - pl);
        const sy = v => bottom - v / ymax * (bottom - top);
        let last = -Infinity;
        const ends = lines.map(([key, f, tone, name]) => [key, sy(f(months)), tone, name, f(months)])
          .sort((a, b) => a[1] - b[1])
          .map(e => { const y = Math.max(e[1] + 5, last + 44); last = y; return [...e, y]; });
        return <g>
          {[0, 0.5e6, 1e6, 1.5e6].map(v => <g key={v}>
            <line x1={pl} x2={pr} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={pl - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{kilo(v)}</text>
          </g>)}
          {[0, 12, 24, 36].map(m => <text key={m} x={sx(m)} y={bottom + 22} textAnchor="middle" fill={MUTED}>{m}</text>)}
          <text x={pr} y={bottom + 44} textAnchor="end" fill={MUTED}>months</text>
          <line x1={pl} x2={pr} y1={bottom} y2={bottom} stroke={RULE} />
          {lines.map(([key, f, tone]) => <path key={key} d={`M${sx(0)} ${sy(f(0))} L${sx(months)} ${sy(f(months))}`} stroke={tone} strokeWidth="2.5" fill="none" />)}
          <line x1={sx(0)} x2={sx(0)} y1={bottom} y2={sy(price)} stroke={HUE.buy} strokeWidth="2.5" strokeDasharray="4 3" />
          {crossings.map(([o, m]) => <g key={o}>
            <circle cx={sx(m)} cy={sy(price + power * m)} r="6" fill="none" stroke="white" strokeWidth="2" />
            <text x={o === 'on_demand' ? sx(m) - 8 : sx(m) + 8} y={o === 'on_demand' ? sy(price + power * m) - 14 : sy(price + power * m) + 28} textAnchor={o === 'on_demand' ? 'end' : 'start'} fill={INK}>{`${m.toFixed(1)} mo`}</text>
          </g>)}
          {ends.map(([key, , tone, name, value, y]) => <g key={key}>
            <text x={pr + 8} y={y} fill={tone}>{small && key === 'committed_3y' ? '3-year' : name}</text>
            <text x={pr + 8} y={y + 20} fill={tone}>{kilo(value)}</text>
          </g>)}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 4. Compliance as a step cost (shape only; the sizes depend on the regime and the auditor). */
export function ComplianceStep() {
  return <Figure id="compliance-step">
    <Drawing mechanism="compliance-step" label="Yearly compliance cost against the number of regulated customers: zero, then a step at the first one, then a shallow slope" width={720} height={280} narrow={{ width: 360, height: 360 }}>
      {small => {
        const pl = small ? 20 : 40, pr = small ? 340 : 680, top = small ? 120 : 40, bottom = small ? 310 : 230;
        const sx = n => pl + n / 8 * (pr - pl);
        const F = 0.55, s = 0.04;
        const sy = c => bottom - c * (bottom - top);
        return <g>
          <line x1={pl} x2={pr} y1={bottom} y2={bottom} stroke={RULE} />
          <line x1={pl} x2={pl} y1={top - 20} y2={bottom} stroke={RULE} />
          <path d={`M${sx(0)} ${sy(0)} L${sx(1)} ${sy(0)} L${sx(1)} ${sy(F)} L${sx(8)} ${sy(F + 7 * s)}`} fill="none" stroke={HUE.staff} strokeWidth="3" />
          {small
            ? <>
              <text x={pl} y={18} fill={MUTED}>yearly compliance cost</text>
              <text x={sx(1) + 10} y={48} fill={INK}>first regulated customer:</text>
              <text x={sx(1) + 10} y={68} fill={INK}>audit, controls, contracts</text>
              <text x={sx(1) + 10} y={88} fill={HUE.staff}>a fixed step F</text>
            </>
            : <>
              <text x={pl + 8} y={top - 6} fill={MUTED}>yearly compliance cost</text>
              <text x={sx(1) + 10} y={sy(F) - 34} fill={INK}>first regulated customer: audit, controls, contracts</text>
              <text x={sx(1) + 10} y={sy(F) - 14} fill={HUE.staff}>a fixed step F</text>
            </>}
          <text x={sx(5)} y={sy(F + 4 * s) + 34} textAnchor="middle" fill={HUE.staff}>a slope s per further customer</text>
          <text x={sx(5)} y={sy(F + 4 * s) + 54} textAnchor="middle" fill={MUTED}>{small ? 'reviews, questionnaires' : 'reviews, questionnaires, evidence requests'}</text>
          {[0, 1, 2, 4, 8].map(n => <text key={n} x={sx(n)} y={bottom + 22} textAnchor="middle" fill={MUTED}>{n}</text>)}
          <text x={pr} y={bottom - 10} textAnchor="end" fill={MUTED}>regulated customers</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 5. Sensitivity: move one input at a time and watch the monthly saving of buying. */
export function Tornado() {
  const { bars, base, volume } = TCO_DATA.sensitivity;
  const lo = -20000, hi = 65000;
  const fmtIn = v => (v >= 1000 ? count(v) : String(Number(v.toPrecision(4))));
  return <Figure id="tornado">
    <Drawing mechanism="sensitivity-tornado" label={`Monthly saving of buying instead of the API at ${count(volume)} output MTok when each input moves alone`} width={720} height={bars.length * 52 + 112} narrow={{ width: 360, height: bars.length * 52 + 132 }}>
      {small => {
        const pl = small ? 10 : 20, pr = small ? 350 : 700, top = small ? 64 : 50;
        const sx = v => pl + (v - lo) / (hi - lo) * (pr - pl);
        const row = i => top + i * 52;
        const bottom = row(bars.length) + 4;
        return <g>
          <rect x={sx(lo)} y={top - 6} width={sx(0) - sx(lo)} height={bottom - top + 6} fill={`${HUE.api}14`} />
          <rect x={sx(0)} y={top - 6} width={sx(hi) - sx(0)} height={bottom - top + 6} fill={`${HUE.buy}10`} />
          <text x={sx(0) - 8} y={small ? 18 : 16} textAnchor="end" fill={HUE.api}>API cheaper</text>
          <text x={sx(0) + 8} y={small ? 18 : 16} fill={HUE.buy}>buying cheaper</text>
          <text x={small ? pl : sx(base) + 8} y={small ? 40 : 36} fill={INK}>{`base ${money(base)} a month`}</text>
          {bars.map((b, i) => {
            const y = row(i);
            const a = Math.min(b.low, b.high), z = Math.max(b.low, b.high);
            return <g key={b.label}>
              <text x={pl} y={y + 14} fill={INK}>{`${b.label}: ${fmtIn(b.low_value)} → ${fmtIn(b.high_value)}`}</text>
              <rect x={sx(a)} y={y + 22} width={Math.max(2, sx(z) - sx(a))} height={14} fill={`${HUE.demand}55`} stroke={HUE.demand} strokeWidth="1" />
              <line x1={sx(0)} x2={sx(0)} y1={y + 19} y2={y + 39} stroke={RULE} strokeWidth="2" />
              <line x1={sx(base)} x2={sx(base)} y1={y + 19} y2={y + 39} stroke={INK} strokeWidth="2" strokeDasharray="3 2" />
              <circle cx={sx(b.low)} cy={y + 29} r="5" fill="#121318" stroke="white" strokeWidth="2" />
              <circle cx={sx(b.high)} cy={y + 29} r="5" fill="white" />
            </g>;
          })}
          <line x1={pl} x2={pr} y1={bottom} y2={bottom} stroke={RULE} />
          {(small ? [-20000, 0, 20000, 40000, 60000] : [-20000, 0, 20000, 40000, 60000]).map(v => <text key={v} x={sx(v)} y={bottom + 22} textAnchor={v === -20000 ? 'start' : 'middle'} fill={MUTED}>{kilo(v)}</text>)}
          <text x={pr} y={bottom + 46} textAnchor="end" fill={MUTED}>monthly saving of buying</text>
        </g>;
      }}
    </Drawing>
    <Key items={[
      [{ background: 'transparent', border: '2px solid white', borderRadius: '50%' }, 'input at the first value'],
      [{ background: 'white', borderRadius: '50%' }, 'input at the second value'],
      ['tco-key-dash', 'base case'],
    ]} />
    <Table label="Monthly saving of buying when each input moves alone" headers={['input', 'first value', 'saving at first', 'second value', 'saving at second']}
      rows={bars.map(b => [b.label, fmtIn(b.low_value), money(b.low), fmtIn(b.high_value), money(b.high)])} />
  </Figure>;
}

