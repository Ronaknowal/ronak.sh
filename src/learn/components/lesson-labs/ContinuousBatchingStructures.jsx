import { requestColor } from '../../data/continuous-batching-models.js';
import { fmt, Drawing, textWidth } from './ContinuousBatchingShared.jsx';
export function Identity({ id, children }) {
  return <span className="cb-id" style={{ '--cb-identity': requestColor(id) }}>{children || id}</span>;
}
// A filled triangle pointing in direction (dx, dy), tip at (x, y).
export function Head({ x, y, dx = 0, dy = 1, color, size = 7 }) {
  const length = Math.hypot(dx, dy) || 1, ux = dx / length, uy = dy / length;
  const bx = x - ux * size, by = y - uy * size;
  return <path d={`M${x} ${y}L${bx - uy * size * .55} ${by + ux * size * .55}L${bx + uy * size * .55} ${by - ux * size * .55}Z`} fill={color} />;
}
// Whole-number-friendly ticks: steps of 1, 2 or 5 times a power of ten, at most five intervals.
const ticks = end => {
  const base = 10 ** Math.floor(Math.log10(end / 5 || 1));
  const step = [1, 2, 5, 10].map(k => k * base).find(k => end / k <= 5) || end;
  return Array.from({ length: Math.floor(end / step + 1e-9) + 1 }, (_, i) => ({ fraction: i * step / end, text: fmt(Number((i * step).toPrecision(6)), 4) }));
};
export function Timeline({ title, intervals, slots = 4, maximum, limit, events = [], dependencies = [], unit = 'work units', laneNames, note = true }) {
  const end = limit || maximum;
  const name = slot => laneNames?.[slot] ?? `lane ${slot}`;
  return <div><p>{title}</p>
    <Drawing label={`${title}; axis 0 to ${fmt(end)} ${unit}. ${intervals.map(row => `${row.label || row.id}, ${name(row.slot)}, ${fmt(row.begin)} to ${fmt(row.end)}`).join('; ')}`}>
      {({ width, size }) => {
        const labelWidth = Math.max(...Array.from({ length: slots }, (_, slot) => textWidth(name(slot), size))) + 10;
        const side = width - labelWidth >= 14 * size;
        const left = side ? labelWidth : 2, right = width - Math.max(6, textWidth(fmt(end, 2), size) / 2 + 2);
        const bar = Math.round(size * 1.5), laneHeight = side ? bar + 10 : Math.round(size * 1.35) + bar + 10;
        const x = value => left + (right - left) * value / end;
        const top = slot => slot * laneHeight + (side ? 4 : Math.round(size * 1.35) + 2);
        const axis = slots * laneHeight + 6;
        const body = <g>
          {Array.from({ length: slots }, (_, slot) => <g key={slot}>
            <rect x={left} y={top(slot)} width={right - left} height={bar} fill="#242731" />
          </g>)}
          {intervals.filter(row => row.begin < end).map((row, index) => {
            const x0 = x(row.begin), x1 = x(Math.min(end, row.end));
            return <rect key={index} x={x0} y={top(row.slot)} width={Math.max(1, x1 - x0)} height={bar} fill={requestColor(row.id)} fillOpacity=".55" stroke={requestColor(row.id)} />;
          })}
          {events.filter(row => row.time <= end).map((row, index) => <path key={`e${index}`} d={`M${x(row.time)} ${top(row.slot) + 2}v${bar - 4}`} stroke="#fff" strokeWidth="2" />)}
          {dependencies.map((row, index) => <path key={`d${index}`} d={`M${x(row.from)} ${top(row.fromSlot) + bar}L${x(row.to)} ${top(row.toSlot)}`} stroke={requestColor(row.id)} strokeWidth="2" strokeDasharray="4 3" />)}
          {Array.from({ length: slots }, (_, slot) => <text key={`n${slot}`} x={side ? 0 : left} y={side ? top(slot) + bar / 2 + size * .35 : top(slot) - size * .35}>{name(slot)}</text>)}
          {intervals.filter(row => row.begin < end).map((row, index) => {
            const x0 = x(row.begin), x1 = x(Math.min(end, row.end)), text = row.label || row.id;
            const busy = events.some(event => event.slot === row.slot && event.time >= row.begin && event.time <= row.end);
            return !busy && x1 - x0 >= textWidth(text, size) + 8 ? <text key={`t${index}`} x={x0 + 4} y={top(row.slot) + bar / 2 + size * .35}>{text}</text> : null;
          })}
          <path d={`M${left} ${axis}H${right}`} stroke="#8a8e9b" />
          {ticks(end).map(({ fraction, text }) => <g key={fraction}><path d={`M${x(end * fraction)} ${axis}v5`} stroke="#8a8e9b" />
            <text x={x(end * fraction)} y={axis + 7 + size} textAnchor={fraction === 0 && !side ? 'start' : 'middle'}>{text}</text></g>)}
        </g>;
        return { height: Math.ceil(axis + 12 + size * 1.35), body };
      }}
    </Drawing>
    {note && <p className="cb-note">Shared horizontal scale: {unit}; dark intervals are idle.</p>}
  </div>;
}
export function EventLine({ title, events, maximum, spans = [] }) {
  return <div><p>{title}</p>
    <Drawing label={`${title}. ${events.map(e => `${e.label} at ${fmt(e.time)} s`).join('; ')}. ${spans.map(s => `${s.label}: ${fmt(s.end - s.begin)} s`).join('; ')}`}>
      {({ width, size }) => {
        const pad = Math.max(...events.map(e => textWidth(e.label, size))) / 2 + 4;
        const x = t => pad + (width - 2 * pad) * t / maximum;
        const line = size * 1.45;
        const axis = 2 * line + 16;
        const clamp = (center, text) => Math.min(width - textWidth(text, size) / 2 - 1, Math.max(textWidth(text, size) / 2 + 1, center));
        const below = axis + 16;
        const spanTop = below + 2 * line + 14;
        const body = <g>
          <path d={`M${x(0)} ${axis}H${x(maximum)}`} stroke="#bfc1cb" strokeWidth="2" />
          {events.map((e, i) => {
            const up = i % 2 === 0, cx = x(e.time), color = requestColor(e.id || 'A');
            return <g key={i}>
              <path d={up ? `M${cx} ${axis - 5}V${2 * line + 4}` : `M${cx} ${axis + 5}V${below - 2}`} stroke={color} strokeWidth="1.5" />
              <circle cx={cx} cy={axis} r="5" fill={color} />
              <text x={clamp(cx, e.label)} y={up ? line - 4 : below + line - 4} textAnchor="middle">{e.label}</text>
              <text x={clamp(cx, `${fmt(e.time)} s`)} y={up ? 2 * line - 4 : below + 2 * line - 4} textAnchor="middle">{fmt(e.time)} s</text>
            </g>;
          })}
          {spans.map((s, i) => {
            const y = spanTop + i * (line + 14) + line, text = `${s.label}: ${fmt(s.end - s.begin)} s`;
            return <g key={`s${i}`}>
              <text x={clamp((x(s.begin) + x(s.end)) / 2, text)} y={y - 2} textAnchor="middle">{text}</text>
              <path d={`M${x(s.begin)} ${y + 10}v-6H${x(s.end)}v6`} stroke={requestColor('BCD'[i % 3])} strokeWidth="2" fill="none" />
            </g>;
          })}
        </g>;
        return { height: spanTop + spans.length * (line + 14) + 6, body };
      }}
    </Drawing>
  </div>;
}
// Request tables at the top, physical pages below. Each table entry routes down a private gutter lane
// to the page it names, so no path crosses a label.
export function Pool({ pool, selected, origins, title = 'Physical K/V storage', compact = false }) {
  const state = pool.snapshot ? pool.snapshot() : pool;
  const size = state.keys[0].length;
  const owners = page => Object.entries(state.tables).filter(([, table]) => table.includes(page)).map(([id]) => id);
  const valid = (page, offset) => Object.entries(state.tables).some(([id, table]) => {
    const logical = table.indexOf(page);
    return logical >= 0 && logical * size + offset < state.lengths[id];
  });
  const entries = Object.entries(state.tables).flatMap(([id, table]) => table.map((page, block) => ({ id, page, block })));
  const label = `${title}. ${Object.entries(state.tables).map(([id, table]) => `${id}, valid length ${state.lengths[id]}, logical blocks map to physical pages ${table.join(', ') || 'none'}`).join('; ') || 'No live request tables'}. `
    + state.keys.map((keys, page) => `page ${page}, ${state.refs[page]} references: ${keys.map((key, offset) => `offset ${offset} K ${fmt(key)} V ${fmt(state.values[page][offset])}${valid(page, offset) ? '' : ' unreadable'}`).join(', ')}`).join('; ');
  return <div><p>{title}: tables above, pages below{compact ? '; filled squares hold valid K/V.' : '; one coordinate of K and V per cell.'}</p>
    <p className="cb-note">Free pages: [{state.free.join(', ')}]. Hatched cells are unreadable.</p>
    <Drawing label={label}>
      {({ width, size: font, hatch }) => {
        const lane = 7, gutter = Math.max(1, entries.length) * lane + 14;
        const line = font * 1.3;
        const box = Math.max(textWidth('10', font) + 14, font * 2.2), boxH = font * 1.7;
        let y = 2;
        const requestRows = Object.entries(state.tables).map(([id, table]) => {
          const text = `${id}: valid ${state.lengths[id]}, ${table.length ? 'table' : 'empty table'}`;
          const textW = textWidth(text, font) + 10;
          const inline = gutter + textW + table.length * (box + 6) <= width;
          const row = { id, table, text, labelY: y + line - 4, boxX: inline ? gutter + textW : gutter, boxY: inline ? y + 2 : y + line + 2 };
          row.bus = row.boxY + boxH + 6;
          y = row.bus + table.length * 6 + 8;
          return row;
        });
        const cellText = compact ? font * 1.6 : Math.max(...state.keys.flatMap((keys, page) => keys.map((key, offset) => Math.max(textWidth(`K ${fmt(key)}`, font), textWidth(`V ${fmt(state.values[page][offset])}`, font))))) + 10;
        const pageLabel = page => compact ? [`page ${page} · refs ${state.refs[page]} · ${owners(page).join('/') || 'free'}`, ''] : [`page ${page} · refs ${state.refs[page]}`, owners(page).join('/') || 'free'];
        const labelW = Math.max(...state.keys.map((_, page) => Math.max(...pageLabel(page).map(t => textWidth(t, font))))) + 12;
        const stacked = gutter + labelW + size * cellText > width;
        const cellsX = stacked ? gutter + 4 : gutter + labelW;
        const cellW = compact ? cellText : Math.max(cellText, (width - cellsX) / size);
        const headerY = y + line;
        y = headerY + 8;
        const cellH = compact ? font * 1.3 : 2.8 * font;
        const rowH = compact ? (stacked ? line + cellH + 10 : line + 6) : stacked ? line + cellH + 14 : Math.max(2 * line, cellH) + 10;
        const pageTop = page => y + page * rowH;
        const anchorY = page => pageTop(page) + (stacked ? line / 2 + 2 : rowH / 2 - 5);
        const height = y + state.keys.length * rowH + 4;
        const body = <g>
          {requestRows.map((row, r) => <g key={row.id}>
            {row.table.map((page, block) => {
              const k = entries.findIndex(e => e.id === row.id && e.block === block), color = requestColor(row.id);
              const bx = row.boxX + block * (box + 6) + box / 2, gx = 4 + k * lane, busY = row.bus + block * 6;
              return <g key={block}><path d={`M${bx} ${row.boxY + boxH}V${busY}H${gx}V${anchorY(page)}H${gutter - 12}`} fill="none" stroke={color} strokeWidth="1.5" />
                <Head x={gutter - 6} y={anchorY(page)} dx={1} dy={0} color={color} size={6} /></g>;
            })}
            {row.table.map((page, block) => <g key={`b${block}`}>
              <rect x={row.boxX + block * (box + 6)} y={row.boxY} width={box} height={boxH} fill="#242731" stroke={requestColor(row.id)} />
              <text x={row.boxX + block * (box + 6) + box / 2} y={row.boxY + boxH / 2 + font * .35} textAnchor="middle">{page}</text>
            </g>)}
            <text x={gutter} y={row.labelY} style={{ fill: requestColor(row.id) }}>{row.text}</text>
          </g>)}
          {compact ? <text x={cellsX} y={headerY - 2}>slots 0–{size - 1}</text> : Array.from({ length: size }, (_, offset) => <text key={offset} x={cellsX + offset * cellW + cellW / 2} y={headerY - 2} textAnchor="middle">{textWidth(`offset ${offset}`, font) < cellW - 4 ? `offset ${offset}` : offset}</text>)}
          {state.keys.map((keys, page) => {
            const own = owners(page), color = own.length ? requestColor(origins?.[page] || own[0]) : '#9498a6';
            const top = pageTop(page), cellTop = stacked ? top + line + 4 : top + 2;
            const [first, second] = pageLabel(page);
            return <g key={page}>
              <text x={gutter + 2} y={top + line - 6}>{stacked && second ? `${first} · ${second}` : first}</text>
              {!stacked && second && <text x={gutter + 2} y={top + 2 * line - 6} style={{ fill: '#bfc1cb' }}>{second}</text>}
              {keys.map((key, offset) => {
                const cx = cellsX + offset * cellW, ok = valid(page, offset), chosen = selected?.[0] === page && selected?.[1] === offset;
                return <g key={offset}>
                  <rect x={cx} y={cellTop} width={cellW - 3} height={cellH} fill={color} fillOpacity={ok ? (compact ? .6 : .14) : .04} stroke={chosen ? '#fafafa' : '#666b78'} strokeWidth={chosen ? 2.5 : 1} />
                  {!ok && <rect x={cx + 1} y={cellTop + 1} width={cellW - 5} height={cellH - 2} fill={hatch} />}
                  {!compact && <text x={cx + 5} y={cellTop + font * 1.15} style={{ fill: ok ? color : '#a7aab6' }}>K {fmt(key)}</text>}
                  {!compact && <text x={cx + 5} y={cellTop + font * 2.5} style={{ fill: ok ? color : '#a7aab6' }}>V {fmt(state.values[page][offset])}</text>}
                </g>;
              })}
            </g>;
          })}
        </g>;
        return { height, body };
      }}
    </Drawing>
  </div>;
}
