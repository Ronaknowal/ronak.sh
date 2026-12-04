import "./sql-drawing.css";

/* Drawings for the SQL, relational data and transactions lesson. Each drawing is an SVG whose user
 * unit is one em of the reader's text: the svg is `w` em wide and only shrinks (max-width: 100%) when
 * the column is narrower. Every drawing is 20 em wide and its smallest label is 0.7 em, so on a 390 px
 * phone with a 32 px default font (a column of about 11 em) labels stay at 12 CSS px or more.
 * Colour meanings (sql-drawing.css): hue follows sensor identity, A blue, B violet, C pink. Cream marks
 * structure (table names, headers, PK/FK tags). Amber marks the selected or current item and committed
 * credits; hatched amber marks a pending value. Rose marks a removed row, a failed statement or a broken
 * total. A hatched band marks NULL. No green or olive. */

const MONO = '"JetBrains Mono", "Fira Code", "Cascadia Mono", Consolas, monospace';
const SANS = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const r2 = v => Math.round(v * 100) / 100;
const cls = (...parts) => parts.filter(Boolean).join(" ");
const HUE = { A: "is-a", B: "is-b", C: "is-c" };

export function Drawing({ w = 20, h, label, children, visual }) {
  return <svg className="sqd-svg" data-visual={visual} viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}em` }} role="img" aria-label={label}>{children}</svg>;
}

function T({ x, y, s = 0.8, mono = false, anchor = "start", c, bold = false, children }) {
  return <text x={r2(x)} y={r2(y)} className={cls("sqd-t", c)} textAnchor={anchor}
    style={{ fontSize: `${s}px`, fontFamily: mono ? MONO : SANS, fontWeight: bold ? 600 : 400 }}>{children}</text>;
}

function Box({ x, y, w, h, c, rx = 0.16 }) {
  return <rect className={cls("sqd-box", c)} x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} rx={rx} />;
}

/** A horizontal S-curve from (x1, y1) to (x2, y2), arrowhead at the end. */
function Curve({ x1, y1, x2, y2, c, head = true, size = 0.36 }) {
  const dir = Math.sign(x2 - x1) || 1, bx = head ? x2 - dir * size : x2, k = Math.abs(x2 - x1) * 0.5;
  const d = `M${r2(x1)},${r2(y1)} C${r2(x1 + dir * k)},${r2(y1)} ${r2(bx - dir * k)},${r2(y2)} ${r2(bx)},${r2(y2)}`;
  return <g className={cls("sqd-wire", c)}>
    <path className="sqd-wire__line" d={d} />
    {head && <path className="sqd-wire__head" d={`M${r2(x2)},${r2(y2)} L${r2(bx)},${r2(y2 - size * 0.5)} L${r2(bx)},${r2(y2 + size * 0.5)} Z`} />}
  </g>;
}

/** A vertical arrow pointing down from (x, y1) to (x, y2). */
function Down({ x, y1, y2, c = "is-neutral", size = 0.36 }) {
  const by = y2 - size;
  return <g className={cls("sqd-wire", c)}>
    <path className="sqd-wire__line" d={`M${r2(x)},${r2(y1)} L${r2(x)},${r2(by)}`} />
    <path className="sqd-wire__head" d={`M${r2(x)},${r2(y2)} L${r2(x - size * 0.5)},${r2(by)} L${r2(x + size * 0.5)},${r2(by)} Z`} />
  </g>;
}

/** The NULL mark: a hatched band, cut to its rectangle so no stroke leaves it. Text goes beside it. */
function Hatch({ x, y, w = 0.4, h }) {
  const lines = [];
  for (let k = -h; k < w; k += 0.26) {
    const u0 = Math.max(0, -k), u1 = Math.min(h, w - k);
    if (u1 <= u0) continue;
    lines.push(`M${r2(x + k + u0)},${r2(y + h - u0)} L${r2(x + k + u1)},${r2(y + h - u1)}`);
  }
  return <path className="sqd-hatch" d={lines.join(" ")} />;
}

/** A NULL value: hatched band then the word NULL (or a longer note). */
function Null({ x, y, text = "NULL", s = 0.75, mono = true }) {
  return <g><Hatch x={x} y={y - s * 0.78} h={s * 0.95} w={0.4} /><T x={x + 0.6} y={y} s={s} mono={mono} c="is-dim">{text}</T></g>;
}

/** A tick drawn as strokes, its box from (x, y) to (x + 0.6, y + 0.5). */
function Tick({ x, y }) {
  return <path className="sqd-tick" d={`M${r2(x)},${r2(y + 0.26)} L${r2(x + 0.2)},${r2(y + 0.5)} L${r2(x + 0.6)},${r2(y)}`} />;
}

function Tag({ x, y, text }) {
  return <g><Box x={x} y={y} w={1.3} h={0.72} c="is-tag" rx={0.12} /><T x={x + 0.65} y={y + 0.55} s={0.7} mono bold anchor="middle" c="is-cream">{text}</T></g>;
}

/* ---------- §1: two tables, keys and the foreign-key lines ---------- */

export function RelationshipDrawing({ sensors, readings }) {
  const RX = 5.6, cols = [[RX, 4.2, "sensor_id"], [RX + 4.2, 4.6, "reading_id"], [RX + 8.8, 2.9, "minute"], [RX + 11.7, 2.5, "value"]];
  const rowY = i => 3.8 + i * 1.55, cardY = i => 3.8 + i * 2.15;
  const sensorIndex = id => sensors.findIndex(s => s.id === id);
  const fanIn = {};
  const label = `Two tables. sensors has primary key sensor_id: ${sensors.map(s => `${s.id} in room ${s.room}`).join(", ")}. readings has primary key reading_id and a foreign key sensor_id: ${readings.map(r => `reading ${r.id} for sensor ${r.sensor} at minute ${r.minute}, value ${r.value ?? "NULL"}`).join("; ")}. A line joins each reading's sensor_id to its sensor: two lines reach A, one reaches B, and none reaches C.`;
  return <Drawing h={10.3} visual="sql-relationship" label={label}>
    <T x={0.2} y={0.8} s={0.8} bold c="is-cream">sensors</T>
    <T x={RX} y={0.8} s={0.8} bold c="is-cream">readings</T>
    <Tag x={0.2} y={1.15} text="PK" />
    <Tag x={cols[0][0]} y={1.15} text="FK" />
    <Tag x={cols[1][0]} y={1.15} text="PK" />
    <T x={0.4} y={2.6} s={0.7} mono c="is-cream">sensor_id</T>
    <T x={0.4} y={3.3} s={0.7} mono c="is-dim">room</T>
    {cols.map(([x, , name]) => <T key={name} x={x + 0.2} y={3.3} s={0.7} mono c="is-cream">{name}</T>)}
    <path className="sqd-rule is-cream" d={`M0.2,3.6 L4.4,3.6 M${RX},3.6 L19.8,3.6`} />
    {sensors.map((s, i) => <g key={s.id}>
      <Box x={0.2} y={cardY(i)} w={4.2} h={1.9} c={HUE[s.id]} />
      <T x={0.45} y={cardY(i) + 0.85} s={0.85} mono bold c={HUE[s.id]}>{s.id}</T>
      <T x={0.45} y={cardY(i) + 1.6} s={0.7} mono c="is-ink">{s.room}</T>
    </g>)}
    {readings.map((r, i) => {
      const y = rowY(i), base = y + 0.93, target = sensorIndex(r.sensor), n = (fanIn[r.sensor] = (fanIn[r.sensor] || 0) + 1);
      const ty = cardY(target) + (n === 1 ? 0.55 : 1.3);
      return <g key={r.id}>
        {cols.map(([x, w], k) => <Box key={k} x={x} y={y} w={w} h={1.4} c={k === 0 ? HUE[r.sensor] : undefined} rx={0.06} />)}
        <T x={cols[0][0] + 0.25} y={base} s={0.8} mono bold c={HUE[r.sensor]}>{r.sensor}</T>
        <T x={cols[1][0] + 0.25} y={base} s={0.8} mono c="is-ink">{r.id}</T>
        <T x={cols[2][0] + 0.25} y={base} s={0.8} mono c="is-ink">{r.minute}</T>
        {r.value === null ? <Null x={cols[3][0] + 0.15} y={base} s={0.7} /> : <T x={cols[3][0] + 0.25} y={base} s={0.8} mono c="is-ink">{r.value}</T>}
        <Curve x1={RX} y1={y + 0.7} x2={4.4} y2={ty} c={HUE[r.sensor]} />
      </g>;
    })}
    {sensors.filter(s => !readings.some(r => r.sensor === s.id)).map(s => <T key={s.id} x={RX} y={cardY(sensorIndex(s.id)) + 1.15} s={0.75} c="is-c">no reading has sensor_id {s.id}</T>)}
  </Drawing>;
}

/* ---------- §2: one query, clause by clause ---------- */

export function QueryStagesDrawing({ readings, threshold = 20 }) {
  const cols = [[0.2, 4.6, "reading_id"], [4.8, 4.2, "sensor_id"], [9.0, 2.9, "minute"], [11.9, 2.5, "value"]];
  const rowY = i => 2.3 + i * 1.45;
  const verdict = r => (r.value === null ? "unknown" : r.value >= threshold ? "true" : "false");
  const kept = readings.filter(r => verdict(r) === "true");
  const cells = (r, y, dimMinute) => <g>
    {cols.map(([x, w], k) => <Box key={k} x={x} y={y} w={w} h={1.3} rx={0.06} c={k === 1 ? HUE[r.sensor] : k === 2 && dimMinute ? "is-future" : undefined} />)}
    <T x={0.45} y={y + 0.88} s={0.8} mono c="is-ink">{r.id}</T>
    <T x={5.05} y={y + 0.88} s={0.8} mono bold c={HUE[r.sensor]}>{r.sensor}</T>
    <T x={9.25} y={y + 0.88} s={0.8} mono c={dimMinute ? "is-dim" : "is-ink"}>{r.minute}</T>
    {r.value === null ? <Null x={12.05} y={y + 0.88} s={0.7} /> : <T x={12.15} y={y + 0.88} s={0.8} mono c="is-ink">{r.value}</T>}
  </g>;
  const label = `FROM readings gives ${readings.length} rows. WHERE value >= ${threshold} is ${readings.map(r => `${verdict(r)} for reading ${r.id}`).join(", ")}, so only reading ${kept.map(r => r.id).join(", ")} is kept. SELECT then returns reading_id, sensor_id and value; the minute column is not returned. Result: ${kept.map(r => `${r.id}, ${r.sensor}, ${r.value}`).join("; ")}.`;
  return <Drawing h={12.6} visual="sql-query-stages" label={label}>
    <T x={0.2} y={0.85} s={0.8} mono bold c="is-cream">FROM readings</T>
    <T x={14.8} y={1.2} s={0.75} mono bold c="is-amber">WHERE</T>
    <T x={14.8} y={2.0} s={0.7} mono c="is-amber">value &gt;= {threshold}</T>
    {cols.map(([x, , name]) => <T key={name} x={x + 0.25} y={2.0} s={0.7} mono c="is-cream">{name}</T>)}
    {readings.map((r, i) => {
      const y = rowY(i), v = verdict(r), keep = v === "true";
      return <g key={r.id}>
        {cells(r, y, false)}
        <Box x={0.2} y={y} w={14.2} h={1.3} rx={0.06} c={keep ? "is-pick" : "is-lost"} />
        <T x={14.8} y={y + 0.88} s={0.75} c={keep ? "is-amber" : "is-rose"} bold={keep}>{keep ? "true: kept" : v}</T>
      </g>;
    })}
    <Down x={2.4} y1={6.75} y2={7.95} />
    <T x={0.2} y={8.75} s={0.7} mono bold c="is-cream">SELECT reading_id, sensor_id, value</T>
    {cols.map(([x, , name], k) => <T key={name} x={x + 0.25} y={9.75} s={0.7} mono c={k === 2 ? "is-dim" : "is-cream"}>{name}</T>)}
    {kept.map((r, i) => <g key={r.id}>{cells(r, 10.05 + i * 1.45, true)}<Box x={0.2} y={10.05 + i * 1.45} w={14.2} h={1.3} rx={0.06} c="is-pick" /></g>)}
    <T x={9.0} y={12.25} s={0.7} c="is-dim">not returned</T>
    <T x={14.8} y={10.93} s={0.75} bold c="is-amber">{kept.length} result row{kept.length === 1 ? "" : "s"}</T>
  </Drawing>;
}

/* ---------- §4: the join lab's fan-out drawing ---------- */

/** Display order puts a staging copy of a sensor right after the original, so its fan-out sits beside it. */
export function joinDisplay(model) {
  const order = model.sensors.map((s, i) => i).sort((a, b) => model.sensors[a].id.localeCompare(model.sensors[b].id) || a - b);
  const rank = Object.fromEntries(order.map((idx, k) => [idx, k]));
  const rows = model.pairs.map((p, j) => ({ ...p, j })).sort((a, b) => rank[a.sensorIndex] - rank[b.sensorIndex] || (a.reading?.id ?? 0) - (b.reading?.id ?? 0));
  return { order, rank, rows };
}

export function JoinDrawing({ model, selected, onSelect }) {
  const P = 2.15, H = 1.85, Y0 = 1.4, rowY = i => Y0 + i * P, mid = i => rowY(i) + H / 2;
  const SX = 0.2, SW = 3.6, RX = 6.0, RW = 6.6, DX = 14.8, DW = 5.0;
  const { order, rank, rows } = joinDisplay(model);
  const readings = model.readings, readIndex = id => readings.findIndex(r => r.id === id);
  const copies = model.sensors.length > new Set(model.sensors.map(s => s.id)).size;
  const fromSensor = idx => rows.filter(r => r.sensorIndex === idx).length;
  const toReading = id => rows.filter(r => r.reading?.id === id).length;
  const plural = n => `→ ${n} row${n === 1 ? "" : "s"}`;
  const nA = model.sensors.filter(s => s.id === "A").length, aRows = rows.filter(r => r.sensor.id === "A").length;
  const n = Math.max(order.length, rows.length, readings.length);
  const height = rowY(n) + 0.9;
  const sel = rows.find(r => r.j === selected);
  const label = `${model.sensors.length} sensor rows and ${readings.length} reading rows give ${rows.length} result rows. ${rows.map((r, k) => `Row ${k + 1}: sensor ${r.sensor.id} ${r.sensor.room} with ${r.reading ? `reading r${r.reading.id}` : "NULL reading fields"}`).join(". ")}. Lines join every result row to its source rows.`;
  return <Drawing h={height} visual="sql-join" label={label}>
    <T x={SX} y={0.8} s={0.8} bold c="is-cream">sensors</T>
    <T x={RX} y={0.8} s={0.8} bold c="is-cream">result rows</T>
    <T x={DX} y={0.8} s={0.8} bold c="is-cream">readings</T>
    {order.map((idx, k) => {
      const s = model.sensors[idx], y = rowY(k), out = fromSensor(idx), copy = copies && idx >= 3;
      return <g key={idx}>
        <Box x={SX} y={y} w={SW} h={H} c={out ? cls(HUE[s.id], copy && "is-copy") : "is-lost"} />
        <T x={SX + 0.25} y={y + 0.8} s={0.75} mono bold c={HUE[s.id]}>{s.id}</T>
        <T x={SX + 1.05} y={y + 0.8} s={0.75} mono c="is-ink">{s.room}</T>
        <T x={SX + 0.25} y={y + 1.55} s={0.7} c={out ? "is-dim" : "is-rose"}>{plural(out)}</T>
      </g>;
    })}
    {readings.map((r, i) => {
      const y = rowY(i), out = toReading(r.id);
      return <g key={r.id}>
        <Box x={DX} y={y} w={DW} h={H} c={out ? "is-done" : "is-lost"} />
        <T x={DX + 0.25} y={y + 0.8} s={0.75} mono c="is-ink">r{r.id}</T>
        <T x={DX + 1.45} y={y + 0.8} s={0.75} mono bold c={HUE[r.sensor]}>{r.sensor}</T>
        {r.value === null ? <Null x={DX + 2.25} y={y + 0.8} s={0.7} /> : <T x={DX + 2.4} y={y + 0.8} s={0.75} mono c="is-ink">{r.value} °C</T>}
        <T x={DX + 0.25} y={y + 1.55} s={0.7} c={out ? "is-dim" : "is-rose"}>{plural(out)}</T>
      </g>;
    })}
    {rows.map((r, k) => {
      const on = r.j === selected, hue = HUE[r.sensor.id], faint = sel && !on;
      return <g key={`w${r.j}`}>
        <Curve x1={SX + SW} y1={mid(rank[r.sensorIndex])} x2={RX} y2={mid(k)} c={cls(hue, faint && "is-faint", on && "is-strong")} />
        {r.reading && <Curve x1={DX} y1={mid(readIndex(r.reading.id))} x2={RX + RW} y2={mid(k)} c={cls(hue, faint && "is-faint", on && "is-strong")} />}
      </g>;
    })}
    {rows.map((r, k) => {
      const y = rowY(k), on = r.j === selected, copy = copies && r.sensorIndex >= 3;
      const name = `Result row ${k + 1}: sensor ${r.sensor.id} ${r.sensor.room}${copy ? " (second A row)" : ""} with ${r.reading ? `reading r${r.reading.id}, ${r.reading.value === null ? "value NULL" : `${r.reading.value} °C`}` : "NULL reading fields"}`;
      const act = () => onSelect(r.j);
      return <g key={r.j} className="sqd-row" role="button" tabIndex={0} aria-pressed={on} aria-label={name}
        onClick={act} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } }}>
        <rect className="sqd-hit" x={RX} y={y} width={RW} height={H} />
        <Box x={RX} y={y} w={RW} h={H} c={r.reading ? cls(HUE[r.sensor.id], copy && "is-copy") : cls(HUE[r.sensor.id], "is-partial")} />
        {on && <Box x={RX - 0.08} y={y - 0.08} w={RW + 0.16} h={H + 0.16} c="is-pick" rx={0.2} />}
        <rect className="sqd-focus" x={r2(RX - 0.22)} y={r2(y - 0.22)} width={r2(RW + 0.44)} height={r2(H + 0.44)} rx={0.24} />
        <T x={RX + 0.25} y={y + 0.8} s={0.75} mono bold c={HUE[r.sensor.id]}>{r.sensor.id}</T>
        <T x={RX + 1.05} y={y + 0.8} s={0.75} mono c="is-ink">{r.sensor.room}</T>
        <T x={RX + RW - 0.25} y={y + 0.8} s={0.7} anchor="end" c={on ? "is-amber" : "is-dim"}>row {k + 1}</T>
        {r.reading
          ? (r.reading.value === null
            ? <g><T x={RX + 0.25} y={y + 1.55} s={0.75} mono c="is-ink">r{r.reading.id} ·</T><Null x={RX + 2.25} y={y + 1.55} s={0.7} /></g>
            : <T x={RX + 0.25} y={y + 1.55} s={0.75} mono c="is-ink">r{r.reading.id} · {r.reading.value} °C</T>)
          : <Null x={RX + 0.25} y={y + 1.55} s={0.7} text="NULL fields" />}
      </g>;
    })}
    <T x={SX} y={height - 0.3} s={0.75} c="is-cream">A: {nA} sensor row{nA === 1 ? "" : "s"} × 2 readings = {aRows} result rows</T>
  </Drawing>;
}

/* ---------- §5: ON versus WHERE as two pipelines ---------- */

function PairCell({ x, y, w, sensor, reading, removed, line2 }) {
  return <g>
    <Box x={x} y={y} w={w} h={1.8} c={removed ? "is-removed" : cls(HUE[sensor], !reading && "is-partial")} />
    <T x={x + 0.25} y={y + 0.8} s={0.75} mono bold c={removed ? "is-dim" : HUE[sensor]}>{sensor}</T>
    <T x={x + 1.0} y={y + 0.8} s={0.75} mono c={removed ? "is-dim" : "is-ink"}>+ {reading ? `r${reading.id}` : "NULL"}</T>
    {line2}
  </g>;
}

export function FilterPlacementDrawings({ sensors, readings, cutoff = 0, on, where }) {
  const eligible = r => r.minute <= cutoff;
  const W3 = 6.4, X3 = i => 0.2 + i * 6.6, W4 = 4.75, X4 = i => 0.2 + i * 4.95;
  const formed = where.formed, keptIds = new Set(where.pairs.map(p => `${p.sensor.id}${p.reading?.id ?? ""}`));
  const key = p => `${p.sensor.id}${p.reading?.id ?? ""}`;
  const minuteText = p => (p.reading ? `minute ${p.reading.minute}` : null);
  const test = p => (p.reading ? (p.reading.minute <= cutoff ? "true" : "false") : "unknown");
  const onLabel = `Cutoff in ON. Readings ${readings.map(r => `r${r.id} at minute ${r.minute} is ${eligible(r) ? "eligible" : "excluded before matching"}`).join(", ")}. The left join then gives ${on.pairs.length} rows: ${on.pairs.map(p => `${p.sensor.id} with ${p.reading ? `r${p.reading.id}` : "NULL"}`).join(", ")}. Every sensor is kept.`;
  const whereLabel = `Cutoff in WHERE. The left join on the key alone gives ${formed.length} rows: ${formed.map(p => `${p.sensor.id} with ${p.reading ? `r${p.reading.id}` : "NULL"}`).join(", ")}. WHERE r.minute <= ${cutoff} is ${formed.map(p => `${test(p)} for ${p.sensor.id} with ${p.reading ? `r${p.reading.id}` : "NULL"}`).join(", ")}. ${where.pairs.length} rows remain and sensor C has disappeared.`;
  return <>
    <Drawing h={8.7} visual="sql-filter-on" label={onLabel}>
      <T x={0.2} y={0.85} s={0.85} bold c="is-cream">1. Cutoff in ON: filter readings, then match</T>
      <T x={0.2} y={1.65} s={0.7} mono c="is-amber">ON r.sensor_id = s.sensor_id AND r.minute &lt;= {cutoff}</T>
      {readings.map((r, i) => {
        const ok = eligible(r), x = X3(i);
        return <g key={r.id}>
          <Box x={x} y={2.15} w={W3} h={1.8} c={ok ? "is-done" : "is-removed"} />
          <T x={x + 0.25} y={2.95} s={0.75} mono c={ok ? "is-ink" : "is-dim"}>r{r.id}</T>
          <T x={x + 1.45} y={2.95} s={0.75} mono bold c={ok ? HUE[r.sensor] : "is-dim"}>{r.sensor}</T>
          <T x={x + 0.25} y={3.7} s={0.7} mono c={ok ? "is-dim" : "is-rose"}>{ok ? `minute ${r.minute}` : `minute ${r.minute} > ${cutoff}`}</T>
        </g>;
      })}
      <Down x={10.0} y1={4.15} y2={5.35} />
      <T x={10.45} y={5.0} s={0.7} mono c="is-cream">LEFT JOIN</T>
      {on.pairs.map((p, i) => <PairCell key={key(p)} x={X3(i)} y={5.55} w={W3} sensor={p.sensor.id} reading={p.reading}
        line2={p.reading ? (p.reading.value === null ? <Null x={X3(i) + 0.25} y={7.1} s={0.7} text="NULL value" /> : <T x={X3(i) + 0.25} y={7.1} s={0.7} mono c="is-dim">{p.reading.value} °C</T>) : <Null x={X3(i) + 0.25} y={7.1} s={0.7} text="NULL fields" />} />)}
      <T x={0.2} y={8.35} s={0.75} bold c="is-amber">{on.pairs.length} rows: every sensor is kept</T>
    </Drawing>
    <Drawing h={11.5} visual="sql-filter-where" label={whereLabel}>
      <T x={0.2} y={0.85} s={0.85} bold c="is-cream">2. Cutoff in WHERE: match, then filter</T>
      <T x={0.2} y={1.65} s={0.7} mono c="is-amber">WHERE r.minute &lt;= {cutoff}</T>
      <T x={0.2} y={2.55} s={0.7} c="is-dim">LEFT JOIN on the key alone: {formed.length} rows</T>
      {formed.map((p, i) => {
        const x = X4(i), t = test(p), keep = keptIds.has(key(p));
        return <g key={key(p)}>
          <PairCell x={x} y={2.9} w={W4} sensor={p.sensor.id} reading={p.reading} removed={!keep}
            line2={p.reading ? <T x={x + 0.25} y={4.45} s={0.7} mono c="is-dim">{minuteText(p)}</T> : <Null x={x + 0.25} y={4.45} s={0.7} text="NULL" />} />
          <T x={x + 0.25} y={6.05} s={0.7} mono c={keep ? "is-ink" : "is-rose"}>{p.reading ? p.reading.minute : "NULL"} &lt;= {cutoff}</T>
          <T x={x + 0.25} y={6.85} s={0.7} bold c={keep ? "is-amber" : "is-rose"}>{t}</T>
          {keep && <Down x={x + W4 / 2} y1={7.2} y2={8.35} c="is-amber" />}
        </g>;
      })}
      <path className="sqd-rule is-amber" d="M0.2,5.2 L19.8,5.2" />
      {formed.map((p, i) => keptIds.has(key(p)) && <PairCell key={key(p)} x={X4(i)} y={8.55} w={W4} sensor={p.sensor.id} reading={p.reading}
        line2={p.reading.value === null ? <Null x={X4(i) + 0.25} y={10.1} s={0.7} text="NULL" /> : <T x={X4(i) + 0.25} y={10.1} s={0.7} mono c="is-dim">{p.reading.value} °C</T>} />)}
      <T x={0.2} y={11.2} s={0.75} bold c="is-rose">{where.pairs.length} rows: sensor C has disappeared</T>
    </Drawing>
  </>;
}

/* ---------- §6: GROUP BY, three counts and one mean per sensor ---------- */

export function AggregationDrawing({ groups }) {
  const KX = 0.2, IX = 1.4, IW = 4.6, VX = 6.0, VW = 2.6, BX = 9.0, PX = 9.6, G = 5.25, Y0 = 2.2, RP = 1.45;
  const fmtMean = g => (g.mean === null ? "NULL" : `${g.sum}/${g.measured} = ${g.mean}`);
  const tuple = g => `→ ('${g.id}', ${g.readings}, ${g.measured}, ${g.mean === null ? "None" : g.mean.toFixed(1)})`;
  const label = `Joined rows at cutoff 10 grouped by sensor. ${groups.map(g => `${g.id}: ${g.rows.length} row${g.rows.length === 1 ? "" : "s"}, COUNT(*) ${g.rows.length}, COUNT(r.reading_id) ${g.readings}, COUNT(r.value) ${g.measured}, AVG(r.value) ${g.mean === null ? "NULL" : g.mean}`).join(". ")}. One feature row per sensor.`;
  return <Drawing h={Y0 + groups.length * G + 0.1} visual="sql-aggregation" label={label}>
    <T x={0.2} y={0.8} s={0.8} bold c="is-cream">joined rows</T>
    <T x={PX} y={0.8} s={0.75} mono bold c="is-amber">GROUP BY s.sensor_id</T>
    <T x={IX + 0.25} y={1.85} s={0.7} mono c="is-cream">reading_id</T>
    <T x={VX + 0.25} y={1.85} s={0.7} mono c="is-cream">value</T>
    {groups.map((g, gi) => {
      const gy = Y0 + gi * G, span = Math.max(1, g.rows.length) * RP - 0.15;
      const lines = [[`COUNT(*) = ${g.rows.length}`, "is-dim"], [`COUNT(r.reading_id) = ${g.readings}`, "is-ink"], [`COUNT(r.value) = ${g.measured}`, "is-ink"], [`AVG(r.value) = ${fmtMean(g)}`, "is-ink"], [tuple(g), "is-amber"]];
      return <g key={g.id}>
        {g.rows.map((row, k) => {
          const y = gy + k * RP, base = y + 0.88;
          return <g key={k}>
            <Box x={KX} y={y} w={1.2} h={1.3} rx={0.06} c={HUE[g.id]} />
            <Box x={IX} y={y} w={IW} h={1.3} rx={0.06} c={row.id === null ? "is-partial" : undefined} />
            <Box x={VX} y={y} w={VW} h={1.3} rx={0.06} c={row.value === null ? "is-partial" : undefined} />
            <T x={KX + 0.35} y={base} s={0.8} mono bold c={HUE[g.id]}>{g.id}</T>
            {row.id === null ? <Null x={IX + 0.2} y={base} s={0.7} /> : <><T x={IX + 0.3} y={base} s={0.8} mono c="is-ink">{row.id}</T><Tick x={IX + IW - 0.85} y={y + 0.42} /></>}
            {row.value === null ? <Null x={VX + 0.2} y={base} s={0.7} /> : <><T x={VX + 0.3} y={base} s={0.8} mono c="is-ink">{row.value}</T><Tick x={VX + VW - 0.85} y={y + 0.42} /></>}
          </g>;
        })}
        <path className="sqd-rule is-cream" d={`M${BX - 0.25},${r2(gy)} L${BX},${r2(gy)} L${BX},${r2(gy + span)} L${BX - 0.25},${r2(gy + span)} M${BX},${r2(gy + span / 2)} L${BX + 0.3},${r2(gy + span / 2)}`} />
        {lines.map(([text, c], k) => <T key={k} x={PX} y={gy + 0.75 + k * 0.92} s={0.7} mono c={c} bold={k === 4}>{text}</T>)}
      </g>;
    })}
  </Drawing>;
}

/* ---------- §7: the transaction lab's timeline and credit bars ---------- */

const STEP_TEXT = {
  atomic: { fail: [["start", "A 6, B 4 committed"], ["BEGIN", "opens one transaction"], ["UPDATE A: 6 → 4", "pending"], ["UPDATE B to −1", "CHECK fails"], ["ROLLBACK", "pending debit discarded"]],
    success: [["start", "A 6, B 4 committed"], ["BEGIN", "opens one transaction"], ["UPDATE A: 6 → 4", "pending"], ["UPDATE B: 4 → 6", "pending"], ["COMMIT", "both changes at once"]] },
  separate: { fail: [["start", "A 6, B 4 committed"], ["no BEGIN", "each UPDATE commits alone"], ["UPDATE A: 6 → 4", "committed at once"], ["UPDATE B to −1", "CHECK fails"], ["ROLLBACK", "nothing open to undo"]],
    success: [["start", "A 6, B 4 committed"], ["no BEGIN", "each UPDATE commits alone"], ["UPDATE A: 6 → 4", "committed at once"], ["UPDATE B: 4 → 6", "committed at once"], ["no COMMIT", "already committed"]] },
};

export function TransactionDrawing({ trace, step, atomic, fail }) {
  const text = STEP_TEXT[atomic ? "atomic" : "separate"][fail ? "fail" : "success"];
  const rowY = i => 1.4 + i * 1.55, state = trace[step];
  const SY = rowY(trace.length) + 0.3;
  const groups = [["writer's view", state.writer, 0.2], ["committed state", state.committed, 11.0]];
  const label = `${text.map(([a, b], i) => `Step ${i + 1}: ${a}, ${b}${i === step ? " (current)" : i > step ? " (not yet run)" : ""}`).join(". ")}. ${atomic ? "A bracket marks one transaction from BEGIN to the last statement." : "No bracket: each statement commits on its own."} Writer's view: A ${state.writer[0]}, B ${state.writer[1]}, total ${state.writer[0] + state.writer[1]}. Committed: A ${state.committed[0]}, B ${state.committed[1]}, total ${state.committed[0] + state.committed[1]}.`;
  return <Drawing h={SY + 4.5} visual="sql-transaction" label={label}>
    <defs>
      <pattern id="sqd-pending" patternUnits="userSpaceOnUse" width="0.32" height="0.32" patternTransform="rotate(45)">
        <rect width="0.32" height="0.32" fill="#2a2214" /><rect width="0.12" height="0.32" fill="#e8b85c" />
      </pattern>
    </defs>
    <T x={0.9} y={0.8} s={0.8} bold c="is-cream">statements, in order</T>
    {atomic && <path className="sqd-rule is-amber" d={`M0.65,${r2(rowY(1))} L0.3,${r2(rowY(1))} L0.3,${r2(rowY(trace.length - 1) + 1.3)} L0.65,${r2(rowY(trace.length - 1) + 1.3)}`} />}
    {text.map(([a, b], i) => {
      const y = rowY(i), future = i > step, failed = fail && i === 3 && !future;
      return <g key={i}>
        <Box x={0.9} y={y} w={18.9} h={1.3} rx={0.08} c={future ? "is-future" : failed ? "is-fail" : "is-done"} />
        {i === step && <Box x={0.82} y={y - 0.08} w={19.06} h={1.46} rx={0.12} c="is-pick" />}
        <T x={1.2} y={y + 0.88} s={0.75} mono={/^[A-Z]/.test(a)} c={future ? "is-dim" : "is-ink"}>{a}</T>
        <T x={19.5} y={y + 0.88} s={0.7} anchor="end" c={future ? "is-dim" : failed ? "is-rose" : /pending/.test(b) ? "is-amber" : "is-dim"}>{b}</T>
      </g>;
    })}
    {groups.map(([title, values, gx]) => {
      const total = values[0] + values[1], isWriter = gx < 1;
      return <g key={title}>
        <T x={gx} y={SY + 0.8} s={0.75} bold c="is-cream">{title}</T>
        {values.map((v, k) => {
          const y = SY + 1.25 + k * 1.1, pending = isWriter && v !== state.committed[k];
          return <g key={k}>
            <T x={gx} y={y + 0.6} s={0.75} mono c="is-ink">{k === 0 ? "A" : "B"}</T>
            <Box x={gx + 0.7} y={y} w={5} h={0.75} rx={0.05} c="is-track" />
            <rect className={cls("sqd-bar", pending && "is-pending")} x={r2(gx + 0.7)} y={r2(y)} width={r2(v * 0.5)} height={0.75} rx={0.05} fill={pending ? "url(#sqd-pending)" : undefined} />
            <T x={gx + 6.0} y={y + 0.6} s={0.75} mono c="is-ink">{v}</T>
            {pending && <T x={gx + 6.8} y={y + 0.6} s={0.7} c="is-amber">pending</T>}
          </g>;
        })}
        <T x={gx} y={SY + 4.15} s={0.75} c={total === 10 ? "is-dim" : "is-rose"} bold={total !== 10}>total {total} credits</T>
      </g>;
    })}
  </Drawing>;
}
