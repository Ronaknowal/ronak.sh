import "./pandas-drawing.css";

/* Drawings for the Pandas wrangling lesson. Each drawing is an SVG whose user unit is one em of the
 * reader's text: the svg is `w` em wide and only shrinks (max-width: 100%) when the column is narrower.
 * Every drawing is 20 em wide and its smallest label is 0.7 em, so on a 390 px phone with a 32 px
 * default font (a column of about 11 em) labels stay at 12 CSS px or more.
 * Colour meanings (pandas-drawing.css): hue follows identity. Join keys: C1 blue, C2 violet, C3 pink,
 * C9 amber. Index labels a / b / c in the alignment drawing: blue / violet / amber. Regions: North
 * blue, South violet, missing region neutral. Cream marks structure (index, column labels, dtypes).
 * Rose marks an error or a row that was removed. A hatched band marks a missing value. No green or olive. */

const MONO = '"JetBrains Mono", "Fira Code", "Cascadia Mono", Consolas, monospace';
const SANS = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const r2 = v => Math.round(v * 100) / 100;
const cls = (...parts) => parts.filter(Boolean).join(" ");

export function Drawing({ w = 20, h, label, children, visual }) {
  return <svg className="pdd-svg" data-visual={visual} viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}em` }} role="img" aria-label={label}>{children}</svg>;
}

function T({ x, y, s = 0.8, mono = false, anchor = "start", c, bold = false, children }) {
  return <text x={r2(x)} y={r2(y)} className={cls("pdd-t", c)} textAnchor={anchor}
    style={{ fontSize: `${s}px`, fontFamily: mono ? MONO : SANS, fontWeight: bold ? 600 : 400 }}>{children}</text>;
}

function Box({ x, y, w, h, c, rx = 0.18 }) {
  return <rect className={cls("pdd-box", c)} x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} rx={rx} />;
}

/** A horizontal S-curve from (x1, y1) to (x2, y2) with an arrowhead at the end. */
function Curve({ x1, y1, x2, y2, c, dash = false, head = true, size = 0.38 }) {
  const dir = Math.sign(x2 - x1) || 1, bx = head ? x2 - dir * size : x2, k = Math.abs(x2 - x1) * 0.5;
  const d = `M${r2(x1)},${r2(y1)} C${r2(x1 + dir * k)},${r2(y1)} ${r2(bx - dir * k)},${r2(y2)} ${r2(bx)},${r2(y2)}`;
  return <g className={cls("pdd-wire", c, dash && "is-dashed")}>
    <path className="pdd-wire__line" d={d} />
    {head && <path className="pdd-wire__head" d={`M${r2(x2)},${r2(y2)} L${r2(bx)},${r2(y2 - size * 0.5)} L${r2(bx)},${r2(y2 + size * 0.5)} Z`} />}
  </g>;
}

/** The missing-value mark: a hatched band along the left edge of a cell, clear of the cell's text.
 * Each hatch line is cut to the band, so no stroke leaves it. */
function Hatch({ x, y, h, w = 0.34 }) {
  const lines = [];
  for (let k = -w; k < h; k += 0.26) {
    const t0 = Math.max(0, -k / w), t1 = Math.min(1, (h - k) / w);
    if (t1 <= t0) continue;
    lines.push(`M${r2(x + t0 * w)},${r2(y + k + t0 * w)} L${r2(x + t1 * w)},${r2(y + k + t1 * w)}`);
  }
  return <path className="pdd-hatch" d={lines.join(" ")} />;
}

/** A missing value written into a cell: hatch band, then the text pandas prints for it. */
function Missing({ x, y, text = "<NA>", s = 0.78, c = "is-dim" }) {
  return <g><Hatch x={x} y={y - 0.62} h={0.8} /><T x={x + 0.5} y={y} s={s} mono c={c}>{text}</T></g>;
}

const KEY_HUE = { C1: "is-blue", C2: "is-violet", C3: "is-pink", C9: "is-amber" };
const LABEL_HUE = { a: "is-blue", b: "is-violet", c: "is-amber" };
const REGION_HUE = { North: "is-blue", South: "is-violet" };

/* ---------- §1: the DataFrame itself ---------- */

export function DataFrameAnatomy() {
  const cols = [
    { name: "order_id", dtype: "int64", x: 2.5, w: 4.0, vals: ["101", "102", "103"] },
    { name: "customer", dtype: "string", x: 6.5, w: 4.0, vals: ["C1", "C2", "C1"] },
    { name: "amount", dtype: "Int64", x: 10.5, w: 3.4, vals: ["10", "20", null] },
  ];
  const rowY = i => 3.4 + i * 1.4;
  return <figure className="pdd-figure" data-visual="pandas-dataframe-anatomy">
    <Drawing h={18.3} visual="pandas-dataframe-anatomy" label="The orders DataFrame drawn as a grid. A shaded index column on the left holds the row labels 0, 1 and 2; they are labels, not data. Above the three data columns sit their labels order_id, customer and amount, each with its dtype: int64, string and Int64. The amount of row 2 is missing and prints as <NA>. Below, orders[&quot;amount&quot;] is a Series: the same index with one column of values, named amount, dtype Int64. orders[[&quot;amount&quot;]] is a DataFrame with one column: it keeps the column label.">
      <T x={0.3} y={0.9} s={0.82} bold c="is-ink">orders · a DataFrame</T>
      <Box x={0.3} y={1.4} w={2.2} h={6.2} c="is-index" />
      <T x={1.4} y={2.25} s={0.72} anchor="middle" c="is-cream">index</T>
      {[0, 1, 2].map(i => <T key={i} x={1.4} y={rowY(i) + 0.95} s={0.78} mono anchor="middle" c="is-cream">{i}</T>)}
      {cols.map(col => <g key={col.name}>
        <Box x={col.x} y={1.4} w={col.w} h={2.0} c="is-head" />
        <T x={col.x + col.w / 2} y={2.25} s={0.75} mono anchor="middle" c="is-ink">{col.name}</T>
        <T x={col.x + col.w / 2} y={3.05} s={0.72} mono anchor="middle" c="is-cream">{col.dtype}</T>
        {col.vals.map((v, i) => <g key={i}>
          <Box x={col.x} y={rowY(i)} w={col.w} h={1.4} c="is-cell" />
          {v === null ? <Missing x={col.x + 0.1} y={rowY(i) + 0.95} /> :
            <T x={col.x + col.w / 2} y={rowY(i) + 0.95} s={0.78} mono anchor="middle" c={KEY_HUE[v] || "is-ink"}>{v}</T>}
        </g>)}
      </g>)}
      <Box x={10.5} y={1.4} w={3.4} h={6.2} c="is-pick" />
      <T x={14.3} y={2.25} s={0.75} c="is-dim">← columns</T>
      <T x={14.3} y={3.05} s={0.75} c="is-dim">← dtypes</T>
      <T x={14.3} y={4.35} s={0.75} c="is-dim">← one order</T>
      <T x={0.3} y={8.45} s={0.75} c="is-dim">↑ index: row labels</T>
      <T x={10.5} y={8.45} s={0.75} c="is-dim">↑ &lt;NA&gt; = missing</T>

      <T x={0.3} y={10.2} s={0.75} mono c="is-amber">orders["amount"]</T>
      <T x={0.3} y={11.0} s={0.72} c="is-dim">a Series: index + values</T>
      <Box x={0.3} y={11.6} w={2.2} h={4.2} c="is-index" />
      {["10", "20", null].map((v, i) => <g key={i}>
        <T x={1.4} y={11.6 + i * 1.4 + 0.95} s={0.78} mono anchor="middle" c="is-cream">{i}</T>
        <Box x={2.5} y={11.6 + i * 1.4} w={3.4} h={1.4} c="is-cell" />
        {v === null ? <Missing x={2.6} y={11.6 + i * 1.4 + 0.95} /> : <T x={4.2} y={11.6 + i * 1.4 + 0.95} s={0.78} mono anchor="middle" c="is-ink">{v}</T>}
      </g>)}
      <Box x={2.5} y={11.6} w={3.4} h={4.2} c="is-pick" />
      <T x={0.3} y={16.65} s={0.72} mono c="is-cream">name: amount</T>
      <T x={0.3} y={17.45} s={0.72} mono c="is-cream">dtype: Int64</T>

      <T x={10.5} y={10.2} s={0.75} mono c="is-amber">orders[["amount"]]</T>
      <T x={10.5} y={11.0} s={0.72} c="is-dim">a DataFrame, 1 column</T>
      <Box x={10.5} y={11.6} w={2.2} h={6.2} c="is-index" />
      <Box x={12.7} y={11.6} w={3.4} h={2.0} c="is-head" />
      <T x={14.4} y={12.45} s={0.75} mono anchor="middle" c="is-ink">amount</T>
      <T x={14.4} y={13.25} s={0.72} mono anchor="middle" c="is-cream">Int64</T>
      {["10", "20", null].map((v, i) => <g key={i}>
        <T x={11.6} y={13.6 + i * 1.4 + 0.95} s={0.78} mono anchor="middle" c="is-cream">{i}</T>
        <Box x={12.7} y={13.6 + i * 1.4} w={3.4} h={1.4} c="is-cell" />
        {v === null ? <Missing x={12.8} y={13.6 + i * 1.4 + 0.95} /> : <T x={14.4} y={13.6 + i * 1.4 + 0.95} s={0.78} mono anchor="middle" c="is-ink">{v}</T>}
      </g>)}
      <Box x={12.7} y={11.6} w={3.4} h={6.2} c="is-pick" />
    </Drawing>
  </figure>;
}

/* ---------- §3: which fee reaches which order row ---------- */

export function AlignmentDrawing({ model, mode }) {
  const rowY = i => 2.3 + i * 2.6;
  const fmt = v => (v === null ? null : String(v));
  return <Drawing h={7.4} visual="pandas-alignment" label={`Fees ${model.fees.map(f => `${f.label} ${f.value}`).join(", ")} assigned to orders ${model.orders.map(o => o.label).join(", ")} by ${mode === "labels" ? "index label" : "position"}. ${model.rows.map(r => `Order ${r.label} receives ${r.fee ?? "no fee (NaN)"}, total ${r.total ?? "NaN"}`).join(". ")}.`}>
    <T x={0.3} y={0.9} s={0.8} bold c="is-ink">fees (Series)</T>
    <T x={10.6} y={0.9} s={0.8} bold c="is-ink">orders (DataFrame)</T>
    <T x={0.8} y={1.85} s={0.7} c="is-cream">label</T>
    <T x={3.4} y={1.85} s={0.7} c="is-cream">value</T>
    {[["index", 10.95], ["amount", 13.75], ["fee", 15.9], ["total", 18.4]].map(([t, x]) => <T key={t} x={x} y={1.85} s={0.7} anchor="middle" c="is-cream">{t}</T>)}
    {model.fees.map((f, i) => <g key={f.label}>
      <Box x={0.3} y={rowY(i)} w={4.7} h={2.2} c={LABEL_HUE[f.label]} />
      <T x={0.8} y={rowY(i) + 0.95} s={0.82} mono bold c={LABEL_HUE[f.label]}>{f.label}</T>
      <T x={3.4} y={rowY(i) + 0.95} s={0.82} mono c="is-ink">{f.value}</T>
      <T x={0.8} y={rowY(i) + 1.75} s={0.72} c="is-dim">position {i}</T>
    </g>)}
    {model.rows.map((r, i) => <g key={r.label}>
      <Box x={10.3} y={rowY(i)} w={9.4} h={2.2} c="is-cell" />
      <T x={10.95} y={rowY(i) + 0.95} s={0.82} mono bold anchor="middle" c={LABEL_HUE[r.label]}>{r.label}</T>
      <T x={13.75} y={rowY(i) + 0.95} s={0.82} mono anchor="middle" c="is-ink">{r.value}</T>
      {fmt(r.fee) === null ? <Missing x={14.95} y={rowY(i) + 0.95} text="NaN" /> : <T x={15.9} y={rowY(i) + 0.95} s={0.82} mono anchor="middle" c="is-amber">{r.fee}</T>}
      {fmt(r.total) === null ? <Missing x={17.45} y={rowY(i) + 0.95} text="NaN" /> : <T x={18.4} y={rowY(i) + 0.95} s={0.82} mono anchor="middle" c="is-ink">{r.total}</T>}
      <T x={10.6} y={rowY(i) + 1.75} s={0.72} c="is-dim">position {i}</T>
    </g>)}
    {model.fees.map((f, i) => {
      const dest = model.rows.findIndex(r => r.source === i);
      if (dest < 0) return <g key={f.label}>
        <Curve x1={5.0} y1={rowY(i) + 1.1} x2={6.5} y2={rowY(i) + 1.1} c={LABEL_HUE[f.label]} dash head={false} />
        <T x={6.75} y={rowY(i) + 1.35} s={0.75} c="is-dim">unused</T>
      </g>;
      return <Curve key={f.label} x1={5.0} y1={rowY(i) + 1.1} x2={10.3} y2={rowY(dest) + 1.1} c={LABEL_HUE[f.label]} />;
    })}
  </Drawing>;
}

/* ---------- §4: raw text → nullable numbers → mask → selected rows ---------- */

export function CleaningDrawing({ rows, policy }) {
  const rowY = i => 2.3 + i * 2.55;
  const X = { raw: 1.2, value: 5.9, mask: 10.6, keep: 15.3 }, W = 4.0, WK = 4.4;
  const reason = { "": "empty", bad: "invalid" };
  return <Drawing h={12.6} visual="pandas-cleaning" label={`Four text readings converted with to_numeric(errors="coerce") to Float64, then masked with ${policy === "known" ? "notna()" : "value > 0"}. ${rows.map(r => `Row ${r.index}: ${JSON.stringify(r.raw)} becomes ${r.value ?? "<NA>"}, mask ${r.mask === null ? "<NA>" : r.mask ? "True" : "False"}, ${r.keep ? "kept" : "dropped"}`).join(". ")}.`}>
    {[["raw text", "string", X.raw], ["number", "Float64", X.value], ["mask", policy === "known" ? "notna()" : "> 0", X.mask], ["result", ".loc[mask]", X.keep]].map(([t, code, x]) => <g key={t}>
      <T x={x} y={0.9} s={0.78} bold c="is-ink">{t}</T>
      <T x={x} y={1.7} s={0.7} mono c="is-cream">{code}</T>
    </g>)}
    {rows.map((r, i) => {
      const y = rowY(i), l1 = y + 0.95, l2 = y + 1.75, bad = r.raw === "bad";
      const maskText = r.mask === null ? null : r.mask ? "True" : "False";
      return <g key={r.index}>
        <T x={0.75} y={l1} s={0.75} mono anchor="middle" c="is-cream">{r.index}</T>
        <Box x={X.raw} y={y} w={W} h={2.2} c={bad ? "is-rose" : "is-cell"} />
        <T x={X.raw + 0.35} y={l1} s={0.8} mono c={bad ? "is-rose" : "is-ink"}>{JSON.stringify(r.raw)}</T>
        <T x={X.raw + 0.35} y={l2} s={0.72} c={bad ? "is-rose" : "is-dim"}>{reason[r.raw] || "observed"}</T>
        <Curve x1={X.raw + W} y1={l1 - 0.25} x2={X.value} y2={l1 - 0.25} size={0.3} />
        <Box x={X.value} y={y} w={W} h={2.2} c="is-cell" />
        {r.value === null ? <Missing x={X.value + 0.2} y={l1} /> : <T x={X.value + 0.35} y={l1} s={0.8} mono c="is-ink">{r.value.toFixed(1)}</T>}
        <Curve x1={X.value + W} y1={l1 - 0.25} x2={X.mask} y2={l1 - 0.25} size={0.3} />
        <Box x={X.mask} y={y} w={W} h={2.2} c="is-cell" />
        {maskText === null ? <Missing x={X.mask + 0.2} y={l1} /> : <T x={X.mask + 0.35} y={l1} s={0.8} mono c="is-ink">{maskText}</T>}
        <Curve x1={X.mask + W} y1={l1 - 0.25} x2={X.keep} y2={l1 - 0.25} size={0.3} />
        <Box x={X.keep} y={y} w={WK} h={2.2} c={r.keep ? "is-kept" : "is-dropped"} />
        <T x={X.keep + 0.35} y={l1} s={0.8} c={r.keep ? "is-amber" : "is-dim"} bold={r.keep}>{r.keep ? "kept" : "dropped"}</T>
        {maskText === null && <T x={X.keep + 0.35} y={l2} s={0.72} c="is-dim">skips NA</T>}
      </g>;
    })}
  </Drawing>;
}

/* ---------- §7: every result row traced to its source rows ---------- */

export function JoinDrawing({ orders, lookup, result, how }) {
  const P = 2.45, H = 2.1, Y0 = 1.5, rowY = i => Y0 + i * P, mid = i => rowY(i) + 1.05;
  const OX = 0.3, OW = 4.3, RX = 6.0, RW = 7.0, LX = 14.4, LW = 5.3;
  const rows = result.rows, error = Boolean(result.error);
  const leftCount = i => rows.filter(r => r.left === i).length, rightCount = i => rows.filter(r => r.right === i).length;
  const plural = n => `→ ${n} row${n === 1 ? "" : "s"}`;
  const dupKey = !error && lookup.length > new Set(lookup.map(r => r.customer)).size;
  const label = error
    ? `Orders 101 C1, 102 C2, 103 C9 and a customer lookup in which C1 appears twice. Validation stops the merge with a MergeError, so there is no result.`
    : `${how} merge of orders 101 C1, 102 C2, 103 C9 with customers ${lookup.map(r => `${r.customer} ${r.region}`).join(", ")}. ${rows.length} result rows: ${rows.map(r => `${r.order ?? "NaN"} ${r.customer} ${r.region ?? "NaN"} ${r.match}`).join("; ")}.`;
  return <Drawing h={13.8} visual="pandas-join" label={label}>
    <T x={OX} y={0.9} s={0.8} bold c="is-ink">orders</T>
    <T x={RX} y={0.9} s={0.8} bold c="is-ink">merge result</T>
    <T x={LX} y={0.9} s={0.8} bold c="is-ink">customers</T>
    {orders.map((o, i) => {
      const n = leftCount(i), lost = !error && n === 0;
      return <g key={o.order}>
        <Box x={OX} y={rowY(i)} w={OW} h={H} c={lost ? "is-dropped" : KEY_HUE[o.customer]} />
        <T x={OX + 0.35} y={rowY(i) + 0.9} s={0.8} mono c={lost ? "is-dim" : "is-ink"}>{o.order}</T>
        <T x={OX + 2.25} y={rowY(i) + 0.9} s={0.8} mono bold c={KEY_HUE[o.customer]}>{o.customer}</T>
        <T x={OX + 0.35} y={rowY(i) + 1.7} s={0.72} c={lost ? "is-rose" : "is-dim"}>{error ? "no result" : plural(n)}</T>
      </g>;
    })}
    {lookup.map((l, i) => {
      const n = rightCount(i), lost = !error && n === 0, clash = error && l.customer === "C1";
      return <g key={i}>
        <Box x={LX} y={rowY(i)} w={LW} h={H} c={clash ? "is-rose" : lost ? "is-dropped" : KEY_HUE[l.customer]} />
        <T x={LX + 0.35} y={rowY(i) + 0.9} s={0.8} mono bold c={KEY_HUE[l.customer]}>{l.customer}</T>
        <T x={LX + 1.75} y={rowY(i) + 0.9} s={0.8} mono c={lost ? "is-dim" : "is-ink"}>{l.region}</T>
        <T x={LX + 0.35} y={rowY(i) + 1.7} s={0.72} c={clash ? "is-rose" : "is-dim"}>{error ? (clash ? "duplicate" : "") : plural(n)}</T>
      </g>;
    })}
    {error ? <g>
      <Box x={RX} y={rowY(0)} w={RW} h={4.8} c="is-rose" />
      <T x={RX + 0.4} y={rowY(0) + 1.0} s={0.82} mono bold c="is-rose">MergeError</T>
      {["C1 appears", "twice on the", "right side,", "so no rows"].map((t, k) => <T key={k} x={RX + 0.4} y={rowY(0) + 1.9 + k * 0.8} s={0.75} c="is-ink">{t}</T>)}
    </g> : rows.map((r, j) => {
      const y = rowY(j), l1 = y + 0.9, hue = KEY_HUE[r.customer];
      return <g key={j}>
        <Box x={RX} y={y} w={RW} h={H} c={r.match === "both" ? "is-cell" : "is-partial"} />
        {r.order === null ? <Missing x={RX + 0.2} y={l1} text="NaN" s={0.8} /> : <T x={RX + 0.35} y={l1} s={0.8} mono c="is-ink">{r.order}</T>}
        <T x={RX + 2.4} y={l1} s={0.8} mono bold c={hue}>{r.customer}</T>
        {r.region === null ? <Missing x={RX + 3.65} y={l1} text="NaN" s={0.8} /> : <T x={RX + 3.8} y={l1} s={0.8} mono c="is-ink">{r.region}</T>}
        <T x={RX + 0.35} y={y + 1.7} s={0.72} mono c={r.match === "both" ? "is-cream" : "is-rose"}>{r.match}</T>
        {dupKey && r.customer === "C1" && <T x={RX + RW - 0.35} y={y + 1.7} s={0.72} anchor="end" c="is-dim">{r.right === 0 ? "1st" : "2nd"} C1 row</T>}
        {r.left !== null && <Curve x1={OX + OW} y1={mid(r.left)} x2={RX} y2={mid(j)} c={hue} />}
        {r.right !== null && <Curve x1={LX} y1={mid(r.right)} x2={RX + RW} y2={mid(j)} c={hue} />}
      </g>;
    })}
  </Drawing>;
}

/* ---------- §8: split → apply → combine ---------- */

export function GroupDrawing({ inputs, result, keepMissing, fillZero }) {
  const P = 3.0, rowY = i => 1.5 + i * P, rowMid = i => rowY(i) + 1.2;
  const SX = 0.3, SW = 5.7, GX = 6.9, GW = 6.4, AX = 14.3, AW = 5.4, GH = 2.7;
  const keys = ["North", "South", null];
  const groupMid = key => { const idx = inputs.map((r, i) => (r.region === key ? i : -1)).filter(i => i >= 0); return idx.reduce((a, i) => a + rowMid(i), 0) / idx.length; };
  const hueOf = key => REGION_HUE[key] || "is-neutral";
  const fmt = v => (v === null ? "<NA>" : Number(v).toFixed(1));
  return <Drawing h={13.4} visual="pandas-groupby" label={`Four rows split by region into ${keepMissing ? "three groups, including the missing-region key" : "two groups; the row with a missing region is left out"}. ${fillZero ? "The missing North amount is filled with 0. " : ""}${result.groups.map(g => `${g.key ?? "<NA>"}: ${g.size} rows, ${g.count} known, ${g.sum} ÷ ${g.count} = ${fmt(g.mean)}`).join(". ")}. agg combines one row per group.`}>
    <T x={SX} y={0.9} s={0.8} bold c="is-ink">rows</T>
    <T x={GX} y={0.9} s={0.8} bold c="is-ink">split → apply</T>
    <T x={AX} y={0.9} s={0.8} bold c="is-ink">agg (mean)</T>
    {inputs.map((r, i) => {
      const y = rowY(i), out = r.region === null && !keepMissing, filled = r.amount === null && fillZero;
      return <g key={r.id}>
        <Box x={SX} y={y} w={SW} h={2.4} c={out ? "is-dropped" : hueOf(r.region)} />
        <T x={SX + 0.3} y={y + 1.0} s={0.8} mono c={out ? "is-dim" : "is-ink"}>{r.id}</T>
        {r.region === null ? <Missing x={SX + 1.95} y={y + 1.0} s={0.8} /> : <T x={SX + 2.1} y={y + 1.0} s={0.8} mono bold c={hueOf(r.region)}>{r.region}</T>}
        <T x={SX + 0.3} y={y + 1.9} s={0.72} c="is-dim">amount</T>
        {r.amount === null && !filled ? <Missing x={SX + 3.15} y={y + 1.9} s={0.78} /> : <T x={SX + 3.65} y={y + 1.9} s={0.78} mono c={filled ? "is-rose" : "is-ink"}>{filled ? "0" : r.amount}</T>}
      </g>;
    })}
    {keys.map(key => {
      const g = result.groups.find(x => x.key === key), c = groupMid(key), y = c - GH / 2, hue = hueOf(key);
      const members = inputs.map((r, i) => (r.region === key ? i : -1)).filter(i => i >= 0);
      if (!g) return <g key="missing">
        <Box x={GX} y={y} w={GW} h={GH} c="is-dropped" />
        <T x={GX + 0.35} y={y + 0.85} s={0.78} mono c="is-dim">&lt;NA&gt; key</T>
        <T x={GX + 0.35} y={y + 1.6} s={0.72} c="is-rose">dropna=True:</T>
        <T x={GX + 0.35} y={y + 2.35} s={0.72} c="is-rose">row 104 left out</T>
        {members.map(i => <Curve key={i} x1={SX + SW} y1={rowMid(i)} x2={GX} y2={c} c="is-rose" dash />)}
      </g>;
      return <g key={key ?? "missing"}>
        <Box x={GX} y={y} w={GW} h={GH} c={hue} />
        {key === null ? <T x={GX + 0.35} y={y + 0.85} s={0.78} mono bold c="is-cream">&lt;NA&gt; key</T> : <T x={GX + 0.35} y={y + 0.85} s={0.8} mono bold c={hue}>{key}</T>}
        <T x={GX + 0.35} y={y + 1.6} s={0.72} c="is-dim">{g.size} row{g.size === 1 ? "" : "s"} · {g.count} known</T>
        <T x={GX + 0.35} y={y + 2.35} s={0.75} mono c="is-ink">{g.sum} ÷ {g.count} = {fmt(g.mean)}</T>
        {members.map((i, k) => <Curve key={i} x1={SX + SW} y1={rowMid(i)} x2={GX} y2={c + (members.length > 1 ? (k - 0.5) * 0.9 : 0)} c={hue} />)}
        <Curve x1={GX + GW} y1={c} x2={AX} y2={c} c={hue} />
        <Box x={AX} y={c - 0.8} w={AW} h={1.6} c={hue} />
        <T x={AX + 0.35} y={c + 0.28} s={0.78} mono c={key === null ? "is-cream" : hue}>{key ?? "<NA>"}</T>
        <T x={AX + AW - 0.35} y={c + 0.28} s={0.78} mono anchor="end" c="is-ink">{fmt(g.mean)}</T>
      </g>;
    })}
  </Drawing>;
}

/** transform: the same groups, with each group's mean sent back to every member row. */
export function TransformDrawing({ inputs, result }) {
  const rowY = i => 2.2 + i * 2.4, rowMid = i => rowY(i) + 0.95;
  const keys = ["North", "South", null], hueOf = key => REGION_HUE[key] || "is-neutral";
  return <figure className="pdd-figure" data-visual="pandas-transform">
    <Drawing h={11.8} visual="pandas-transform" label="transform: the North mean 10.0 goes back to rows 101 and 102, the South mean 30.0 to row 103 and the missing-region mean 40.0 to row 104. The result still has four rows.">
      <T x={0.3} y={0.9} s={0.8} bold c="is-ink">group means</T>
      <T x={9.0} y={0.9} s={0.8} bold c="is-ink">transform → 4 rows</T>
      <T x={17.15} y={1.85} s={0.7} mono anchor="middle" c="is-cream">region_mean</T>
      {keys.map(key => {
        const g = result.groups.find(x => x.key === key), members = inputs.map((r, i) => (r.region === key ? i : -1)).filter(i => i >= 0);
        const c = members.reduce((a, i) => a + rowMid(i), 0) / members.length, hue = hueOf(key);
        return <g key={key ?? "missing"}>
          <Box x={0.3} y={c - 0.95} w={5.7} h={1.9} c={hue} />
          <T x={0.65} y={c - 0.15} s={0.8} mono bold c={key === null ? "is-cream" : hue}>{key ?? "<NA> key"}</T>
          <T x={0.65} y={c + 0.65} s={0.75} mono c="is-ink">mean {g.mean.toFixed(1)}</T>
          {members.map(i => <Curve key={i} x1={6.0} y1={c} x2={9.0} y2={rowMid(i)} c={hue} />)}
        </g>;
      })}
      {inputs.map((r, i) => {
        const g = result.groups.find(x => x.key === r.region);
        return <g key={r.id}>
          <Box x={9.0} y={rowY(i)} w={10.7} h={1.9} c="is-cell" />
          <T x={9.35} y={rowMid(i) + 0.28} s={0.8} mono c="is-ink">{r.id}</T>
          {r.region === null ? <Missing x={10.95} y={rowMid(i) + 0.28} s={0.8} /> : <T x={11.1} y={rowMid(i) + 0.28} s={0.8} mono bold c={hueOf(r.region)}>{r.region}</T>}
          <Box x={14.6} y={rowY(i)} w={5.1} h={1.9} c="is-kept" />
          <T x={17.15} y={rowMid(i) + 0.28} s={0.8} mono anchor="middle" c="is-amber">{g.mean.toFixed(1)}</T>
        </g>;
      })}
    </Drawing>
  </figure>;
}

/* ---------- §10 deeper: merge_asof on a time axis ---------- */

export function AsofTimeline() {
  const X = t => 1.0 + t * 1.75, AXIS = 3.2;
  const cal = [{ t: 0, offset: 1 }, { t: 4, offset: 3 }];
  const lanes = [
    { t: 2, raw: 10, cal: 0, ok: true, text: "reading at 2: age 2 ≤ 3, so 10 − 1 = 9" },
    { t: 5, raw: 12, cal: 4, ok: true, text: "reading at 5: age 1 ≤ 3, so 12 − 3 = 9" },
    { t: 9, cal: 4, ok: false, text: "reading at 9: age 5 > 3, no match: unknown" },
  ];
  return <figure className="pdd-figure" data-visual="pandas-merge-asof">
    <Drawing h={13.4} visual="pandas-merge-asof" label="A time axis from 0 to 10 ms. Calibrations at time 0 (offset 1) and time 4 (offset 3). Each reading looks backward for the latest calibration within a 3 ms window. The reading at 2 finds time 0, age 2, corrected 9. The reading at 5 finds time 4, age 1, corrected 9. The reading at 9 would need time 4, age 5, which is outside the window, so its corrected value is unknown.">
      <T x={0.3} y={0.9} s={0.8} bold c="is-ink">calibrations</T>
      {cal.map(c => <g key={c.t}>
        <T x={c.t === 0 ? 0.4 : X(c.t)} y={2.3} s={0.75} mono anchor={c.t === 0 ? "start" : "middle"} c="is-amber">offset {c.offset}</T>
        <rect className="pdd-mark is-amber" x={r2(X(c.t) - 0.28)} y={r2(AXIS - 0.28)} width={0.56} height={0.56} />
      </g>)}
      <line className="pdd-axis" x1={0.6} y1={AXIS} x2={19.2} y2={AXIS} />
      {Array.from({ length: 11 }, (_, t) => <g key={t}>
        <line className="pdd-axis" x1={X(t)} y1={AXIS + 0.3} x2={X(t)} y2={AXIS + 0.5} />
        <T x={X(t)} y={AXIS + 1.3} s={0.7} mono anchor="middle" c="is-dim">{t}</T>
      </g>)}
      {lanes.map((l, i) => {
        const y = 6.4 + i * 2.6;
        return <g key={l.t}>
          <T x={0.3} y={y - 0.85} s={0.75} c={l.ok ? "is-ink" : "is-rose"}>{l.text}</T>
          <rect className="pdd-window" x={r2(X(Math.max(0, l.t - 3)))} y={r2(y - 0.45)} width={r2(X(l.t) - X(Math.max(0, l.t - 3)))} height={0.9} />
          <Curve x1={X(l.t) - 0.3} y1={y} x2={X(l.cal) + 0.3} y2={y} c={l.ok ? "is-amber" : "is-rose"} dash={!l.ok} />
          <rect className={cls("pdd-mark", l.ok ? "is-amber" : "is-rose")} x={r2(X(l.cal) - 0.22)} y={r2(y - 0.22)} width={0.44} height={0.44} />
          <circle className="pdd-dot is-blue" cx={r2(X(l.t))} cy={y} r={0.26} />
        </g>;
      })}
      <T x={0.3} y={13.1} s={0.72} c="is-dim">time (ms) · shaded: the 3 ms tolerance window</T>
    </Drawing>
  </figure>;
}

/* ---------- §11: six raw records leave at named checks ---------- */

export function AuditWaterfall() {
  const recs = [
    { id: "101", out: 5, hue: "is-blue" }, { id: "102", out: 5, hue: "is-violet" }, { id: "103", out: 2 },
    { id: "104", out: 3 }, { id: "105", out: 4 }, { id: "101", out: 1 },
  ];
  const stages = ["raw CSV", "− exact repeat", "− bad amount", "− not paid", "− no customer", "= accepted"];
  const rowY = i => 1.6 + i * 1.75, cx = k => 6.8 + k * 1.95;
  return <figure className="pdd-figure" data-visual="pandas-audit">
    <Drawing h={12.3} visual="pandas-audit" label="Six raw records 101, 102, 103, 104, 105 and a repeat of 101. The exact repeat of 101 leaves first, then 103 with a bad amount, then 104 which was not paid, then 105 whose customer C9 has no region. Records 101 and 102 are accepted: North 10 cents and South 20 cents. Rows remaining: 6, 5, 4, 3, 2.">
      <T x={0.3} y={0.9} s={0.8} bold c="is-ink">check</T>
      <T x={6.8} y={0.9} s={0.8} bold c="is-ink">records</T>
      <T x={19.7} y={0.9} s={0.8} bold anchor="end" c="is-ink">rows</T>
      {stages.map((s, i) => {
        const alive = recs.filter(r => r.out > i).length, final = i === stages.length - 1;
        return <g key={s}>
          <T x={0.3} y={rowY(i) + 0.88} s={0.75} c={i === 0 || final ? "is-ink" : "is-rose"}>{s}</T>
          {recs.map((r, k) => {
            if (r.out < i) return null;
            const removed = r.out === i && !final;
            return <g key={k}>
              <Box x={cx(k)} y={rowY(i)} w={1.75} h={1.2} c={removed ? "is-removed" : final ? r.hue : "is-cell"} />
              <T x={cx(k) + 0.875} y={rowY(i) + 0.86} s={0.75} mono anchor="middle" c={removed ? "is-rose" : final ? r.hue : "is-ink"}>{r.id}</T>
            </g>;
          })}
          {final ? <T x={cx(2)} y={rowY(i) + 0.88} s={0.75} c="is-ink">→ North 10, South 20</T> :
            <T x={19.7} y={rowY(i) + 0.88} s={0.78} mono anchor="end" c="is-cream">{i === 0 ? 6 : alive}</T>}
        </g>;
      })}
    </Drawing>
  </figure>;
}
