import "./bash-drawing.css";

/* Drawings for the Bash lesson. Each drawing is an SVG whose user unit is one em of the reader's
 * text: the svg is `w` em wide and only shrinks (max-width: 100%) when the column is narrower.
 * Every drawing is at most 20 em wide and its smallest label is 0.8 em, so on a 390 px phone with a
 * 32 px default font (a column of about 11 em) labels stay at 12-14 CSS px.
 * Colour meanings (bash-drawing.css): amber = data handed to a program (argument values, stdout
 * bytes, a new report); rose = stderr, cuts and lost data; blue = the parent shell and what it owns;
 * violet = a child process or subshell; neutral = structure, stdin and files. */

const MONO = '"JetBrains Mono", "Cascadia Mono", Consolas, ui-monospace, monospace';
const SANS = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const ADV = 0.6; // monospace advance per unit of font size
const r2 = v => Math.round(v * 100) / 100;
export const monoWidth = (text, size) => r2(text.length * ADV * size);
const cls = (...parts) => parts.filter(Boolean).join(" ");

export function Drawing({ w, h, label, children, visual }) {
  return <svg className="bshd-svg" data-visual={visual} viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}em` }} role="img" aria-label={label}>{children}</svg>;
}

export function T({ x, y, s = 0.85, sans = false, anchor = "start", c, bold = false, children }) {
  return <text x={r2(x)} y={r2(y)} className={cls("bshd-t", c)} textAnchor={anchor}
    style={{ fontSize: `${s}px`, fontFamily: sans ? SANS : MONO, fontWeight: bold ? 600 : 400 }}>{children}</text>;
}

export function Box({ x, y, w, h, c, dash = false, rx = 0.22 }) {
  return <rect className={cls("bshd-box", c, dash && "is-dashed")} x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} rx={rx} />;
}

/** A polyline with an arrowhead at its last point (or none). */
export function Wire({ pts, c, head = true, dash = false, size = 0.42 }) {
  const n = pts.length, [x1, y1] = pts[n - 2], [x2, y2] = pts[n - 1];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const bx = head ? x2 - ux * size : x2, by = head ? y2 - uy * size : y2, px = -uy * size * 0.5, py = ux * size * 0.5;
  const d = "M" + pts.slice(0, -1).map(([x, y]) => `${r2(x)},${r2(y)}`).concat(`${r2(bx)},${r2(by)}`).join(" L");
  return <g className={cls("bshd-wire", c, dash && "is-dashed")}>
    <path className="bshd-wire__line" d={d} />
    {head && <path className="bshd-wire__head" d={`M${r2(x2)},${r2(y2)} L${r2(bx + px)},${r2(by + py)} L${r2(bx - px)},${r2(by - py)} Z`} />}
  </g>;
}

/** A cell holding one monospace value, sized to its text. Returns [element, width]. */
function cellWidth(text, s) { return r2(Math.max(monoWidth(text, s) + 0.6, 1.2)); }
export function Cell({ x, y, text, s = 0.85, c, h = 1.25, dash = false, w }) {
  const width = w ?? cellWidth(text, s);
  return <g className={cls("bshd-cell", c)}>
    <Box x={x} y={y} w={width} h={h} dash={dash} />
    {text !== "" && <T x={x + width / 2} y={y + h / 2 + s * 0.34} s={s} anchor="middle">{text}</T>}
  </g>;
}

/** A bracket under [x1, x2] at height y, opening upward. */
function Bracket({ x1, x2, y, c }) {
  return <path className={cls("bshd-bracket", c)} d={`M${r2(x1)},${r2(y - 0.3)} L${r2(x1)},${r2(y)} L${r2(x2)},${r2(y)} L${r2(x2)},${r2(y - 0.3)}`} />;
}

/* ---------- §1: how a typed command becomes a new process's numbered arguments ---------- */

const ANATOMY = [
  { text: "grep", arg: "grep" },
  { text: "-c", arg: "-c" },
  { text: '"two words"', arg: "two words", quote: '"' },
  { text: "'my file.txt'", arg: "my file.txt", quote: "'" },
];

export function ArgvAnatomyFigure() {
  const s = 0.85, adv = ADV * s, x0 = 1;
  let i = 0;
  const words = ANATOMY.map(word => { const start = i; i += word.text.length + 1; return { ...word, start, end: start + word.text.length }; });
  const X = k => x0 + k * adv;
  const rowY = k => 9.25 + k * 1.55;
  return <figure className="bshd-figure" data-visual="bash-argv-anatomy">
    <Drawing w={20} h={16.3} visual="bash-argv-anatomy" label="The typed command grep -c, double-quoted two words, single-quoted my file.txt is cut into four words; the quote marks are removed and grep starts with argv 0 to 3: grep, -c, two words, my file.txt.">
      <T x={x0} y={0.95} s={0.8} sans c="is-dim">What you type</T>
      {words.map((w, k) => w.quote
        ? <g key={k}>
            <T x={X(w.start)} y={2.3} s={s} c="is-rose">{w.quote}</T>
            <T x={X(w.start + 1)} y={2.3} s={s} c="is-ink">{w.arg}</T>
            <T x={X(w.end - 1)} y={2.3} s={s} c="is-rose">{w.quote}</T>
          </g>
        : <T key={k} x={X(w.start)} y={2.3} s={s} c="is-ink">{w.text}</T>)}
      {words.map((w, k) => <g key={k}><Bracket x1={X(w.start) + 0.04} x2={X(w.end) - 0.06} y={3.0} /><T x={(X(w.start) + X(w.end)) / 2} y={3.95} s={0.8} anchor="middle" c="is-dim">{k}</T></g>)}
      <T x={x0} y={5.15} s={0.8} sans c="is-rose">rose quote marks are shell syntax: removed</T>
      <Wire pts={[[2, 5.65], [2, 7.25]]} c="is-neutral" />
      <T x={2.6} y={6.75} s={0.8} sans c="is-dim">the shell starts grep with:</T>
      <Box x={0.4} y={7.6} w={19.2} h={8.3} c="is-child" />
      <T x={1.1} y={8.65} s={0.85} sans c="is-violet" bold>new process: grep</T>
      {words.map((w, k) => {
        const y = rowY(k), vw = cellWidth(w.arg, s);
        return <g key={k}>
          <Cell x={1.1} y={y} text={`argv[${k}]`} s={0.8} w={4.0} c="is-index" />
          <Cell x={5.5} y={y} text={w.arg} s={s} c={k === 0 ? "is-name" : "is-arg"} />
          {w.quote && <T x={5.5 + vw + 0.5} y={y + 0.92} s={0.8} sans c="is-dim">space kept</T>}
        </g>;
      })}
    </Drawing>
  </figure>;
}

/* ---------- §2 lab drawing: one value through expansion, splitting and globbing ---------- */

function CharCells({ x, y, chars, cw, c }) {
  return chars.map((ch, k) => <g key={k} className={cls("bshd-char", c)}>
    <Box x={x + k * cw} y={y} w={cw} h={1.3} rx={0.08} />
    {ch === " "
      ? <path className="bshd-space" d={`M${r2(x + k * cw + 0.22)},${r2(y + 0.72)} L${r2(x + k * cw + 0.22)},${r2(y + 0.98)} L${r2(x + (k + 1) * cw - 0.22)},${r2(y + 0.98)} L${r2(x + (k + 1) * cw - 0.22)},${r2(y + 0.72)}`} />
      : <T x={x + k * cw + cw / 2} y={y + 0.94} s={0.85} anchor="middle">{ch}</T>}
  </g>);
}

export function ArgumentStagesDrawing({ trace, quoted }) {
  const x0 = 1, cw = 0.95, value = trace.value, chars = [...value];
  const command = quoted ? 'show_args "$value"' : "show_args $value";
  const stage = { written: 0.95, expand: 3.75, split: 7.35, glob: 11.95, argv: 16.35 };
  // Field splitting: lay the characters out as fields with a gap where the shell cut.
  const fieldRows = [];
  if (quoted) fieldRows.push({ x: x0, text: value });
  else { let x = x0; for (const f of trace.fields) { fieldRows.push({ x, text: f }); x += f.length * cw + 2.0; } }
  const cuts = !quoted && trace.fields.length > 1 ? fieldRows.slice(1).map(f => f.x - 1.0) : [];
  const argv = trace.argv;
  let ax = x0 + cellWidth("show_args", 0.85) + 0.5;
  const argCells = argv.map((a, k) => { const w = a === "" ? 1.6 : cellWidth(a, 0.85); const cell = { x: ax, w, a, k }; ax += w + 0.5; return cell; });
  const n = argv.length;
  return <Drawing w={20} h={19.7} visual="bash-argument-stages" label={`${command}: the value ${JSON.stringify(value)} becomes ${n} argument${n === 1 ? "" : "s"}${n ? ": " + argv.map(a => JSON.stringify(a)).join(", ") : ""}.`}>
    <T x={x0} y={stage.written} s={0.8} sans c="is-dim">Written command</T>
    <T x={x0} y={stage.written + 1.35} s={0.9} c="is-ink">{command}</T>

    <T x={x0} y={stage.expand} s={0.8} sans c="is-dim">1 · Parameter expansion: $value → its text</T>
    {chars.length
      ? <CharCells x={x0} y={stage.expand + 0.5} chars={chars} cw={cw} c="is-arg" />
      : <><Box x={x0} y={stage.expand + 0.5} w={1.6} h={1.3} dash c="is-empty" /><T x={x0 + 2.1} y={stage.expand + 1.45} s={0.8} sans c="is-dim">empty string: 0 characters</T></>}

    <T x={x0} y={stage.split} s={0.8} sans c="is-dim">2 · Field splitting at spaces (IFS)</T>
    {!quoted && !chars.length && <T x={x0} y={stage.split + 1.45} s={0.8} sans c="is-rose">no characters, so no field at all</T>}
    {(quoted || chars.length > 0) && fieldRows.map((f, k) => {
      const w = f.text.length ? f.text.length * cw : 1.6;
      return <g key={k}>
        {f.text.length ? <CharCells x={f.x} y={stage.split + 0.5} chars={[...f.text]} cw={cw} c="is-arg" /> : <Box x={f.x} y={stage.split + 0.5} w={1.6} h={1.3} dash c="is-empty" />}
        <Bracket x1={f.x + 0.05} x2={f.x + w - 0.05} y={stage.split + 2.15} c="is-amber" />
        {fieldRows.length > 1
          ? <T x={f.x + w / 2} y={stage.split + 3.05} s={0.8} sans anchor="middle" c="is-amber">{`field ${k + 1}`}</T>
          : <T x={f.x} y={stage.split + 3.05} s={0.8} sans c="is-amber">{quoted ? (f.text ? "one field: quoted, so no cut" : "one empty field: quoted") : "one field: no space to cut"}</T>}
      </g>;
    })}
    {cuts.map((x, k) => <g key={k}><path className="bshd-cut" d={`M${r2(x)},${r2(stage.split + 0.25)} L${r2(x)},${r2(stage.split + 1.95)}`} />
      <T x={x} y={stage.split + 3.05} s={0.8} sans c="is-rose" anchor="middle">cut</T></g>)}

    <T x={x0} y={stage.glob} s={0.8} sans c="is-dim">3 · Pathname expansion (globbing)</T>
    {trace.globbed
      ? <>
          <Cell x={x0} y={stage.glob + 1.35} text={trace.fields[0]} c="is-arg" />
          <Wire pts={[[x0 + cellWidth(trace.fields[0], 0.85) + 0.15, stage.glob + 1.97], [6.15, stage.glob + 1.97]]} c="is-amber" />
          <Box x={6.3} y={stage.glob + 0.45} w={13.3} h={3.0} dash c="is-dir" />
          <T x={6.7} y={stage.glob + 1.3} s={0.8} sans c="is-dim">this directory: both match</T>
          {(() => { let x = 6.7; return trace.directory.map(name => { const el = <Cell key={name} x={x} y={stage.glob + 1.75} text={name} c="is-arg" />; x += cellWidth(name, 0.85) + 0.45; return el; }); })()}
        </>
      : <T x={x0} y={stage.glob + 1.35} s={0.8} sans c="is-dim">{quoted ? (value.includes("*") ? "skipped: quoted * stays a literal star" : "skipped inside double quotes") : chars.length ? "no * ? or [ in the fields: unchanged" : "no field to expand"}</T>}

    <T x={x0} y={stage.argv} s={0.8} sans c="is-amber" bold>{`show_args receives $# = ${n}`}</T>
    <T x={x0 + cellWidth("show_args", 0.85) / 2} y={stage.argv + 1.15} s={0.8} anchor="middle" c="is-dim">name</T>
    <Cell x={x0} y={stage.argv + 1.55} text="show_args" c="is-name" />
    {argCells.map(cell => <g key={cell.k}>
      <T x={cell.x + cell.w / 2} y={stage.argv + 1.15} s={0.8} anchor="middle" c="is-amber">{`$${cell.k + 1}`}</T>
      <Cell x={cell.x} y={stage.argv + 1.55} text={cell.a} w={cell.w} dash={cell.a === ""} c={cell.a === "" ? "is-empty" : "is-arg"} />
      {cell.a === "" && <T x={cell.x + cell.w + 0.45} y={stage.argv + 2.47} s={0.8} sans c="is-dim">one empty argument</T>}
    </g>)}
    {n === 0 && <T x={ax} y={stage.argv + 2.47} s={0.8} sans c="is-rose">no arguments</T>}
  </Drawing>;
}

/* ---------- §4: descriptors 0, 1, 2 in a pipeline, and redirection order ---------- */

function ProcessBox({ x, y, w = 6, h, name, sockets }) {
  // sockets: { in: y-offset on the left edge, out: on the right edge, err: x-offset on the bottom edge }
  return <g className="bshd-process" data-node={name}>
    <Box x={x} y={y} w={w} h={h} c="is-child" />
    <T x={x + w / 2} y={y + 1.1} s={0.85} sans anchor="middle" c="is-violet" bold>{name}</T>
    {sockets.in != null && <><rect className="bshd-socket is-in" x={x - 0.25} y={y + sockets.in - 0.25} width={0.5} height={0.5} /><T x={x + 0.5} y={y + sockets.in + 0.28} s={0.8}>0 in</T></>}
    {sockets.out != null && <><rect className="bshd-socket is-out" x={x + w - 0.25} y={y + sockets.out - 0.25} width={0.5} height={0.5} /><T x={x + w - 0.5} y={y + sockets.out + 0.28} s={0.8} anchor="end" c="is-amber">1 out</T></>}
    {sockets.err != null && <><rect className="bshd-socket is-err" x={x + sockets.err - 0.25} y={y + h - 0.25} width={0.5} height={0.5} /><T x={x + sockets.err} y={y + h - 0.62} s={0.8} anchor="middle" c="is-rose">2 err</T></>}
  </g>;
}

export function DescriptorFigure() {
  const P = { x: 1.4, y: 1.8 }, C = { x: 11.6, y: 1.8 }, bh = 4.2, sy = 2.15;
  const order = [
    { title: "cmd > all.txt 2>&1", steps: [["start", "terminal", "terminal", null], ["after > all.txt", "all.txt", "terminal", 1], ["after 2>&1", "all.txt", "all.txt", 2]], result: "stderr → all.txt" },
    { title: "cmd 2>&1 > all.txt", steps: [["start", "terminal", "terminal", null], ["after 2>&1", "terminal", "terminal", 2], ["after > all.txt", "all.txt", "terminal", 1]], result: "stderr → terminal" },
  ];
  return <figure className="bshd-figure" data-visual="bash-descriptors">
    <Drawing w={19} h={10.5} visual="bash-pipeline-descriptors" label="producer | consumer: the producer's descriptor 1 is wired through a pipe to the consumer's descriptor 0; the producer's stdin, both stderr descriptors and the consumer's stdout stay connected to the terminal.">
      <T x={9.5} y={0.95} s={0.85} anchor="middle" c="is-ink">producer | consumer</T>
      <ProcessBox x={P.x} y={P.y} h={bh} name="producer" sockets={{ in: sy, out: sy, err: 3 }} />
      <ProcessBox x={C.x} y={C.y} h={bh} name="consumer" sockets={{ in: sy, out: sy, err: 3 }} />
      <Wire pts={[[P.x + 6.3, P.y + sy], [C.x - 0.3, C.y + sy]]} c="is-amber" />
      <T x={9.5} y={P.y + sy - 0.4} s={0.8} sans anchor="middle" c="is-amber">pipe</T>
      <Box x={0.4} y={8.4} w={18.2} h={1.65} c="is-term" />
      <T x={9.5} y={9.5} s={0.85} sans anchor="middle" c="is-ink">terminal</T>
      <Wire pts={[[0.5, 8.35], [0.5, P.y + sy], [P.x - 0.3, P.y + sy]]} c="is-neutral" />
      <Wire pts={[[P.x + 3, P.y + bh + 0.3], [P.x + 3, 8.35]]} c="is-rose" />
      <Wire pts={[[C.x + 3, C.y + bh + 0.3], [C.x + 3, 8.35]]} c="is-rose" />
      <Wire pts={[[C.x + 6.3, C.y + sy], [18.5, C.y + sy], [18.5, 8.35]]} c="is-amber" />
      <T x={1.15} y={7.4} s={0.8} sans c="is-dim">stdin</T>
      <T x={P.x + 3.35} y={7.4} s={0.8} sans c="is-rose">stderr</T>
      <T x={C.x + 3.35} y={7.4} s={0.8} sans c="is-rose">stderr</T>
    </Drawing>
    <Drawing w={20} h={14.8} visual="bash-redirection-order" label="Redirections are applied left to right. In cmd > all.txt 2>&1, descriptor 1 is pointed at all.txt and then 2 copies it, so stderr goes to all.txt. In cmd 2>&1 > all.txt, 2 copies the terminal first and then only 1 moves, so stderr stays on the terminal.">
      {order.map((col, ci) => {
        const x = 0.4 + ci * 10;
        return <g key={ci}>
          <T x={x + 0.1} y={0.95} s={0.8} c="is-ink">{col.title}</T>
          {col.steps.map(([label, one, two, changed], k) => {
            const y0 = 1.6 + k * 3.9;
            return <g key={k}>
              <T x={x + 0.1} y={y0 + 0.85} s={0.8} sans c="is-dim">{label}</T>
              {[[1, one, "is-out", "is-amber"], [2, two, "is-err", "is-rose"]].map(([fd, target, sc, tc], r) => {
                const y = y0 + 1.95 + r * 1.3;
                return <g key={fd} className={changed === fd ? "is-changed" : undefined}>
                  <rect className={cls("bshd-socket bshd-socket--cell", sc, changed === fd && "is-hot")} x={x + 0.2} y={y - 0.82} width={0.95} height={1.14} />
                  <T x={x + 0.675} y={y} s={0.8} anchor="middle" c={tc}>{fd}</T>
                  <Wire pts={[[x + 1.3, y - 0.25], [x + 3.0, y - 0.25]]} c={tc} />
                  <T x={x + 3.25} y={y} s={0.85} c={changed === fd ? "is-hot" : "is-ink"} bold={changed === fd}>{target}</T>
                </g>;
              })}
            </g>;
          })}
          <T x={x + 0.1} y={14.25} s={0.85} sans c="is-rose" bold>{col.result}</T>
        </g>;
      })}
    </Drawing>
  </figure>;
}

/* ---------- §4 lab drawing: data through the pipe, statuses to the parent ---------- */

export function PipelineStatusDrawing({ statuses, pipefail, status, source }) {
  const P = { x: 1.4, y: 1.8 }, C = { x: 11.6, y: 1.8 }, bh = 3.0, sy = 1.95;
  const xs = [P.x + 3, C.x + 3];
  return <Drawing w={19} h={12.1} visual="bash-pipeline-status" label={`Two rows flow through the pipe. The producer exits ${statuses[0]} and the consumer exits ${statuses[1]}; ${pipefail ? "with pipefail" : "by default"} the parent shell reports ${status}.`}>
    <T x={9.5} y={0.95} s={0.85} anchor="middle" c="is-ink">producer | consumer</T>
    <ProcessBox x={P.x} y={P.y} h={bh} name="producer" sockets={{ out: sy }} />
    <ProcessBox x={C.x} y={C.y} h={bh} name="consumer" sockets={{ in: sy }} />
    <Wire pts={[[P.x + 6.3, P.y + sy], [C.x - 0.3, C.y + sy]]} c="is-amber" />
    <T x={9.5} y={P.y + sy - 0.4} s={0.8} sans anchor="middle" c="is-amber">2 rows</T>
    {statuses.map((code, k) => <g key={k} className={cls("bshd-status", source === k && "is-chosen")}>
      <Wire pts={[[xs[k], P.y + bh + 0.15], [xs[k], 7.3]]} c="is-blue" dash={source !== k} />
      <T x={xs[k] + 0.4} y={6.35} s={0.85} c={source === k ? "is-hot" : "is-blue"} bold={source === k}>{`exit ${code}`}</T>
    </g>)}
    <Box x={0.4} y={7.45} w={18.2} h={4.25} c="is-parent" />
    <T x={1.0} y={8.5} s={0.85} sans c="is-blue" bold>parent shell</T>
    <T x={1.0} y={9.7} s={0.8} sans c="is-dim">{pipefail ? "pipefail: rightmost nonzero, else 0" : "default: the last command's status"}</T>
    <T x={1.0} y={11.05} s={0.95} c="is-hot" bold>{`$? = ${status}`}</T>
  </Drawing>;
}

/* ---------- §3: which process owns a variable ---------- */

function NlCell({ x, y }) {
  return <g className="bshd-nl"><Box x={x} y={y} w={1.3} h={1.15} rx={0.1} c="is-lost" /><T x={x + 0.65} y={y + 0.83} s={0.8} anchor="middle" c="is-rose">NL</T>
    <path className="bshd-cut" d={`M${r2(x + 0.1)},${r2(y + 1.08)} L${r2(x + 1.2)},${r2(y + 0.07)}`} /></g>;
}

export function ProcessScopeFigure() {
  return <figure className="bshd-figure" data-visual="bash-process-scope">
    <Drawing w={20} h={12.9} visual="bash-process-scope" label="The parent shell holds label=parent and, at the end, captured=two lines. A bash -c child starts with a copy of the exported label and changes only its copy to child. A $( ) subshell prints two lines followed by two newlines; its stdout returns to the parent with the final newlines trimmed.">
      <Box x={0.4} y={0.4} w={19.2} h={3.6} c="is-parent" />
      <T x={1.0} y={1.4} s={0.85} sans c="is-blue" bold>parent shell</T>
      <Cell x={1.0} y={2.15} text="label=parent" c="is-own" />
      <Cell x={9.2} y={2.15} text="captured=two lines" c="is-arg" />
      <Wire pts={[[2.0, 3.55], [2.0, 6.9]]} c="is-neutral" />
      <T x={2.45} y={5.6} s={0.8} sans c="is-dim">export: copied at start</T>
      <Box x={0.4} y={7.0} w={9.2} h={5.5} c="is-child" />
      <T x={0.9} y={8.05} s={0.85} sans c="is-violet" bold>child: bash -c</T>
      <T x={0.9} y={9.35} s={0.8} c="is-dim">label=parent</T>
      <T x={0.9} y={10.55} s={0.85} c="is-hot" bold>label=child</T>
      <T x={0.9} y={11.8} s={0.8} sans c="is-rose">change stays here</T>
      <Box x={10.4} y={7.0} w={9.2} h={5.5} c="is-child" />
      <T x={10.9} y={8.05} s={0.85} sans c="is-violet" bold>subshell: $(…)</T>
      <T x={10.9} y={9.35} s={0.8} sans c="is-dim">prints to stdout:</T>
      <T x={10.9} y={10.55} s={0.85} c="is-amber">two lines</T>
      <NlCell x={15.75} y={9.68} />
      <NlCell x={17.3} y={9.68} />
      <T x={10.9} y={11.8} s={0.8} sans c="is-rose">final NLs trimmed</T>
      <Wire pts={[[14.0, 6.9], [14.0, 3.55]]} c="is-amber" />
      <T x={14.45} y={5.6} s={0.8} sans c="is-amber">stdout</T>
    </Drawing>
  </figure>;
}

/* ---------- §5: a loop in a pipeline versus a loop fed by a here-document ---------- */

export function LoopScopeFigure() {
  const panel = (y, piped) => <g>
    <T x={0.5} y={y + 0.9} s={0.8} c="is-ink">{piped ? "printf … | while read …; done" : "while read …; done <<'ROWS'"}</T>
    <Box x={0.4} y={y + 1.4} w={19.2} h={8.2} c="is-parent" />
    <T x={1.0} y={y + 2.45} s={0.85} sans c="is-blue" bold>parent shell</T>
    <T x={14.2} y={y + 2.45} s={0.8} sans anchor="end" c="is-dim">after the loop:</T>
    <Cell x={14.6} y={y + 1.75} text={piped ? "count=0" : "count=2"} c={piped ? "is-own" : "is-own is-hot"} />
    <Box x={1.0} y={y + 4.1} w={5.6} h={4.9} dash={!piped} c={piped ? "is-child" : "is-file"} />
    <T x={1.4} y={y + 5.15} s={0.85} sans c={piped ? "is-violet" : "is-ink"} bold>{piped ? "printf" : "here-doc"}</T>
    <T x={1.4} y={y + 6.55} s={0.85} c="is-amber">a</T>
    <T x={1.4} y={y + 7.75} s={0.85} c="is-amber">b</T>
    <Wire pts={[[6.75, y + 6.4], [9.85, y + 6.4]]} c="is-amber" />
    <T x={8.3} y={y + 5.9} s={0.8} sans anchor="middle" c="is-amber">{piped ? "pipe" : "stdin"}</T>
    <Box x={10.0} y={y + 4.1} w={9.0} h={4.9} dash={!piped} c={piped ? "is-child" : "is-parent-inner"} />
    <T x={10.4} y={y + 5.15} s={0.85} sans c={piped ? "is-violet" : "is-blue"} bold>{piped ? "loop in a subshell" : "loop in this shell"}</T>
    <T x={10.4} y={y + 6.55} s={0.8} c="is-ink">count=0 → 1 → 2</T>
    <T x={10.4} y={y + 7.9} s={0.8} sans c={piped ? "is-rose" : "is-blue"}>{piped ? "copy discarded" : "same count variable"}</T>
  </g>;
  return <figure className="bshd-figure" data-visual="bash-loop-scope">
    <Drawing w={20} h={20.2} visual="bash-loop-scope" label="Upper panel: printf piped into a while loop; the loop runs in a subshell whose count reaches 2 and is discarded, so the parent's count stays 0. Lower panel: the same loop fed by a here-document runs in the parent shell, so the parent's count becomes 2.">
      {panel(0, true)}
      {panel(10.4, false)}
    </Drawing>
  </figure>;
}

/* ---------- §6 lab drawing: names in outputs/ and the blocks they point to ---------- */

const BLOCKS = {
  old: { y: 2.0, title: "old report", line: '"count": 3' },
  new: { y: 6.0, title: "new report", line: '"count": 0' },
};

export function PublicationDrawing({ mode, scene, index }) {
  const nameRight = 7.6, bx = 12.0, bw = 7.2, bh = 2.6;
  const direct = mode === "direct";
  const blockMid = key => (key === "old" || (direct && key === "empty") ? BLOCKS.old.y : key === "new" || key === "empty" ? BLOCKS.new.y : 0) + bh / 2;
  // Which blocks are drawn: the old block always; the lower block when result.json or report.json names it.
  const lower = scene.result || (scene.report === "new" ? "new" : null);
  const statusText = scene.status != null ? `report.py exit status: ${scene.status}` : index === 0 ? "report.py: not started" : "report.py: running";
  return <Drawing w={20} h={11.9} visual="bash-publication" label={`outputs/report.json ${scene.report === "old" ? "still names the old count 3 report" : scene.report === "new" ? "now names the new count 0 report" : "names an empty file"}. ${scene.staging ? "The staging directory exists." : ""} ${statusText}.`}>
    <Box x={0.4} y={0.4} w={19.2} h={10.0} dash c="is-dir" />
    <T x={1.0} y={1.4} s={0.85} c="is-ink" bold>outputs/</T>
    <Cell x={1.0} y={2.55} text="report.json" w={6.6} c="is-name" />
    {/* old block (or, for a direct write, the same file truncated) */}
    {direct
      ? <g className="bshd-block is-lost"><Box x={bx} y={BLOCKS.old.y} w={bw} h={bh} c="is-lost" /><T x={bx + 0.45} y={BLOCKS.old.y + 0.95} s={0.8} sans c="is-rose">old report</T><T x={bx + 0.45} y={BLOCKS.old.y + 2.15} s={0.8} c="is-rose">now 0 bytes</T></g>
      : <g className={cls("bshd-block", scene.orphan && "is-orphan")}><Box x={bx} y={BLOCKS.old.y} w={bw} h={bh} dash={scene.orphan} c={scene.orphan ? "is-orphan" : "is-old"} /><T x={bx + 0.45} y={BLOCKS.old.y + 0.95} s={0.8} sans c={scene.orphan ? "is-dim" : "is-ink"}>{BLOCKS.old.title}</T>{scene.orphan ? <T x={bx + 0.45} y={BLOCKS.old.y + 2.15} s={0.8} sans c="is-dim">unnamed: freed</T> : <T x={bx + 0.45} y={BLOCKS.old.y + 2.15} s={0.8} c="is-dim">{BLOCKS.old.line}</T>}</g>}
    {!direct && lower === "new" && <g className="bshd-block"><Box x={bx} y={BLOCKS.new.y} w={bw} h={bh} c="is-new" /><T x={bx + 0.45} y={BLOCKS.new.y + 0.95} s={0.8} sans c="is-amber">{BLOCKS.new.title}</T><T x={bx + 0.45} y={BLOCKS.new.y + 2.15} s={0.8} c="is-amber">{BLOCKS.new.line}</T></g>}
    {!direct && lower === "empty" && <g className="bshd-block"><Box x={bx} y={BLOCKS.new.y} w={bw} h={bh} dash c="is-file" /><T x={bx + 0.45} y={BLOCKS.new.y + 0.95} s={0.8} sans c="is-dim">staged file</T><T x={bx + 0.45} y={BLOCKS.new.y + 2.15} s={0.8} c="is-dim">0 bytes</T></g>}
    <Wire pts={[[nameRight + 0.15, 3.18], [bx - 0.15, blockMid(scene.report)]]} c={scene.report === "new" ? "is-amber" : direct ? "is-rose" : "is-neutral"} />
    {scene.staging && <>
      <Box x={1.0} y={4.6} w={8.9} h={3.95} dash c="is-stage" />
      <T x={1.35} y={5.6} s={0.85} c="is-violet">.report.XXXXXX/</T>
      {scene.result && <><Cell x={1.6} y={6.55} text="result.json" w={6.4} c="is-name" /><Wire pts={[[8.15, 7.18], [bx - 0.15, blockMid(scene.result)]]} c={scene.result === "new" ? "is-amber" : "is-neutral"} /></>}
    </>}
    {!scene.staging && direct && <T x={1.0} y={6.0} s={0.8} sans c="is-dim">no staging directory</T>}
    {!scene.staging && !direct && <T x={1.0} y={9.6} s={0.8} sans c="is-dim">staging directory removed</T>}
    <T x={1.0} y={11.45} s={0.85} c={scene.status ? "is-rose" : scene.status === 0 ? "is-amber" : "is-dim"} bold={scene.status != null}>{statusText}</T>
  </Drawing>;
}
