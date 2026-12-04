import { useId, useLayoutEffect, useRef, useState } from "react";
import "./linux-drawing.css";

// Drawing helpers for the Linux lesson. See linux-drawing.css for the colour vocabulary.

export function useMarkers() {
  const id = useId().replace(/:/g, "");
  return { n: `lx-mn-${id}`, a: `lx-ma-${id}`, b: `lx-mb-${id}`, d: `lx-md-${id}` };
}

export function Markers({ ids }) {
  return <defs>{[["n", ""], ["a", " lx-head--a"], ["b", " lx-head--b"], ["d", " lx-head--d"]].map(([key, tone]) =>
    <marker key={key} id={ids[key]} viewBox="0 0 8 8" markerWidth="8" markerHeight="8" refX="7.5" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" className={`lx-head${tone}`} /></marker>)}</defs>;
}

export function Arrow({ ids, d, tone = "n", head = true }) {
  return <path d={d} className={`lx-ln lx-ln--${tone}`} markerEnd={head ? `url(#${ids[tone]})` : undefined} />;
}

/** A drawn x (two strokes) centred on (x, y): marks where an operation stops. */
export function StopMark({ x, y, r = 6 }) {
  return <path className="lx-stop-mark" d={`M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`} />;
}

export function Drawing({ W, H, label, children }) {
  return <svg className="lx-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ "--lx-w": `${(W / 15.5).toFixed(2)}em` }}>{children}</svg>;
}

/** True when the element's column is narrower than `limit` em (its own font size), so a drawing
 * can switch to a stacked layout whose labels stay at least 12 px at large text sizes. */
export function useNarrow(limit = 24) {
  const ref = useRef(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const measure = () => { const size = parseFloat(getComputedStyle(el).fontSize) || 16; setNarrow(el.clientWidth / size < limit); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [limit]);
  return [ref, narrow];
}

function Port({ x, y, n, tone = "" }) {
  return <g className={`lx-port${tone ? ` is-${tone}` : ""}`}><circle cx={x} cy={y} r="9" /><text x={x} y={y + 4} textAnchor="middle">{n}</text></g>;
}

// Section 1: the three layers one command passes through.
const layersLabel = "Three stacked layers. Top: the terminal window, where you type ls -l data and where the listing text appears; changing its theme or font changes only this layer. Middle: the shell, Bash, which splits the line into the words ls, -l and data, holds the working directory /project and the shell's variables, and runs cd itself as a builtin without starting a process. Between the shell and the kernel, ls runs as a new process started by the shell. Bottom: the Linux kernel, which manages processes, files and directories, permissions and devices. The amber path goes down from your keystrokes to the shell, to the new ls process, to the kernel to read the directory data, and the listing text goes back up to the terminal.";

// Narrow columns: full-width stacked bands; the listing's way back is written in the ls box.
function LayersNarrow() {
  const ids = useMarkers();
  return <Drawing W={260} H={494} label={layersLabel}>
    <Markers ids={ids} />
    <g className="lx-band"><rect x="0" y="0" width="260" height="112" rx="6" /></g>
    <text className="lx-t-h" x="10" y="19">terminal</text>
    <g className="lx-box"><rect x="10" y="28" width="240" height="56" rx="4" /></g>
    <text x="20" y="50"><tspan className="lx-t-dim">$ </tspan><tspan className="lx-t-amber">ls -l data</tspan></text>
    <text x="20" y="74">-rw-r--r-- … run.csv</text>
    <text className="lx-t-s" x="10" y="102">theme, font: change only this layer</text>
    <Arrow ids={ids} tone="a" d="M60,112 L60,138" />
    <text className="lx-t-s" x="72" y="130">keystrokes</text>
    <g className="lx-band"><rect x="0" y="140" width="260" height="160" rx="6" /></g>
    <text className="lx-t-h" x="10" y="159">shell (Bash)</text>
    <text className="lx-t-s" x="10" y="177">splits the line into words</text>
    {[["ls", 10, 36], ["-l", 52, 36], ["data", 94, 52]].map(([word, x, w]) => <g key={word} className="lx-chip is-active"><rect x={x} y="184" width={w} height="24" rx="3" /><text x={x + w / 2} y="201" textAnchor="middle">{word}</text></g>)}
    <text x="10" y="230"><tspan className="lx-t-s">working directory </tspan>/project</text>
    <g className="lx-box"><rect x="10" y="242" width="240" height="48" rx="4" /></g>
    <text x="20" y="262">cd data</text>
    <text className="lx-t-s" x="20" y="280">builtin: no new process</text>
    <Arrow ids={ids} tone="a" d="M60,300 L60,326" />
    <text className="lx-t-s" x="72" y="318">starts</text>
    <g className="lx-box is-active"><rect x="0" y="328" width="260" height="46" rx="4" /></g>
    <text x="10" y="347"><tspan className="lx-t-amber">ls</tspan><tspan className="lx-t-s"> · a new process</tspan></text>
    <text className="lx-t-s lx-t-amber" x="10" y="365">writes the listing to the terminal</text>
    <Arrow ids={ids} tone="a" d="M60,374 L60,400" />
    <text className="lx-t-s" x="72" y="392">read directory data</text>
    <g className="lx-band"><rect x="0" y="402" width="260" height="92" rx="6" /></g>
    <text className="lx-t-h" x="10" y="421">Linux kernel</text>
    {[["processes", 10, 90, 430], ["files & directories", 110, 140, 430], ["permissions", 10, 100, 462], ["devices", 120, 80, 462]].map(([name, x, w, y]) => <g key={name} className="lx-chip"><rect x={x} y={y} width={w} height="24" rx="3" /><text className="lx-t-s" x={x + w / 2} y={y + 16} textAnchor="middle">{name}</text></g>)}
  </Drawing>;
}

export function LinuxLayersFigure() {
  const ids = useMarkers();
  const [ref, narrow] = useNarrow();
  return <figure className="lx-fig" data-lx-figure="layers" ref={ref}>
    {narrow ? <LayersNarrow /> : <Drawing W={380} H={392} label={layersLabel}>
      <Markers ids={ids} />
      <g className="lx-band"><rect x="0" y="0" width="300" height="92" rx="6" /></g>
      <text className="lx-t-h" x="10" y="20">terminal</text>
      <text className="lx-t-s" x="10" y="44">theme, font,</text>
      <text className="lx-t-s" x="10" y="60">colours: change</text>
      <text className="lx-t-s" x="10" y="76">only this layer</text>
      <g className="lx-box"><rect x="110" y="10" width="180" height="72" rx="4" /></g>
      <text x="120" y="34"><tspan className="lx-t-dim">$ </tspan><tspan className="lx-t-amber">ls -l data</tspan></text>
      <text x="120" y="62">-rw-r--r-- … run.csv</text>

      <Arrow ids={ids} tone="a" d="M150,82 L150,110" />
      <text className="lx-t-s" x="158" y="105">keystrokes</text>

      <g className="lx-band"><rect x="0" y="112" width="300" height="112" rx="6" /></g>
      <text className="lx-t-h" x="10" y="132">shell (Bash)</text>
      <text className="lx-t-s" x="10" y="150">splits the line into words</text>
      {[["ls", 10, 36], ["-l", 52, 36], ["data", 94, 52]].map(([word, x, w]) => <g key={word} className="lx-chip is-active"><rect x={x} y="158" width={w} height="24" rx="3" /><text x={x + w / 2} y="175" textAnchor="middle">{word}</text></g>)}
      <text className="lx-t-s" x="10" y="200">holds the working directory</text>
      <text x="10" y="216">/project</text>
      <g className="lx-box"><rect x="176" y="122" width="114" height="92" rx="4" /></g>
      <text x="186" y="142">cd data</text>
      <text className="lx-t-s" x="186" y="162">builtin: runs</text>
      <text className="lx-t-s" x="186" y="178">inside the shell,</text>
      <text className="lx-t-s" x="186" y="194">no new process</text>

      <Arrow ids={ids} tone="a" d="M150,224 L150,246" />
      <text className="lx-t-s" x="158" y="240">starts</text>
      <g className="lx-box is-active"><rect x="110" y="248" width="180" height="32" rx="4" /></g>
      <text x="120" y="269"><tspan className="lx-t-amber">ls</tspan><tspan className="lx-t-s"> · a new process</tspan></text>
      <Arrow ids={ids} tone="a" d="M150,280 L150,300" />
      <text className="lx-t-s" x="158" y="296">read directory data</text>

      <g className="lx-band"><rect x="0" y="302" width="300" height="90" rx="6" /></g>
      <text className="lx-t-h" x="10" y="322">Linux kernel</text>
      {[["processes", 10, 82, 332], ["files & directories", 100, 140, 332], ["permissions", 10, 92, 362], ["devices", 110, 70, 362]].map(([name, x, w, y]) => <g key={name} className="lx-chip"><rect x={x} y={y} width={w} height="22" rx="3" /><text className="lx-t-s" x={x + w / 2} y={y + 15} textAnchor="middle">{name}</text></g>)}

      <Arrow ids={ids} tone="a" d="M290,264 L318,264 L318,46 L292,46" />
      <text className="lx-t-s lx-t-amber" x="326" y="150">listing</text>
      <text className="lx-t-s lx-t-amber" x="326" y="166">text</text>
    </Drawing>}
  </figure>;
}

/** Two processes joined by a pipe, each with descriptors 0, 1 and 2, and the statuses Bash reports. */
export function LinuxPipelineFigure({ variant = "grep", producerStatus = 0, pipefail = false }) {
  const ids = useMarkers();
  const grep = variant === "grep";
  const first = grep ? "grep -F WARN logs/run.log" : "bash -c '…'";
  const firstStatus = grep ? 0 : producerStatus;
  const piped = grep ? ["WARN slow", "WARN retry"] : ["metric=18"];
  const count = grep ? "2" : "1";
  const err = grep ? null : "warning: tiny sample";
  const finalStatus = pipefail && firstStatus !== 0 ? firstStatus : 0;
  const top = grep ? 40 : 24;
  const y = v => v + top;
  const label = grep
    ? "Pipeline grep -F WARN logs/run.log | wc -l. grep opens logs/run.log by name; its descriptor 0 is unused. grep's descriptor 1, stdout, feeds a pipe that carries the lines WARN slow and WARN retry into descriptor 0, stdin, of wc -l. grep's descriptor 2, stderr, goes to the terminal but carries nothing here. wc writes 2 on its stdout, which reaches the terminal. grep exits 0 and wc exits 0; Bash reports wc's status, 0, as the pipeline's status."
    : `Pipeline: a small bash program piped into wc -l. The program writes metric=18 on stdout into the pipe and warning: tiny sample on stderr straight to the terminal, then exits ${producerStatus}. wc -l counts 1 line and writes 1 to the terminal, then exits 0. With pipefail ${pipefail ? "on" : "off"}, Bash reports ${finalStatus} as the pipeline status.`;
  return <Drawing W={340} H={y(300)} label={label}>
    <Markers ids={ids} />
    {grep && <>
      <g className="lx-chip"><rect x="20" y="0" width="112" height="24" rx="3" /><text x="76" y="17" textAnchor="middle">logs/run.log</text></g>
      <Arrow ids={ids} d="M76,24 L76,38" />
      <text className="lx-t-s" x="140" y="17">opened by name</text>
    </>}
    <g className="lx-box"><rect x="20" y={y(0)} width="240" height="74" rx="5" /></g>
    <text x="32" y={y(22)} className="lx-t-b">{first}</text>
    <text className="lx-t-s" x="32" y={y(42)}>process 1</text>
    <text className="lx-t-s" x="32" y={y(62)}>exit status <tspan className={firstStatus ? "lx-t-stop" : "lx-t-amber"}>{firstStatus}</tspan></text>
    <Port x={232} y={y(0)} n="0" tone="unused" />
    <text className="lx-t-s lx-t-dim" x="246" y={y(-6)}>stdin: unused</text>
    <Port x={260} y={y(50)} n="2" tone="err" />
    <Port x={110} y={y(74)} n="1" tone="out" />
    <text className="lx-t-s" x="98" y={y(96)} textAnchor="end">stdout</text>

    <rect className="lx-pipe" x="102" y={y(84)} width="16" height="58" rx="3" />
    <text className="lx-t-s" x="128" y={y(104)}>pipe |</text>
    {piped.map((line, i) => <text key={line} className="lx-t-amber" x="128" y={y(120 + i * 17)}>{line}</text>)}

    <g className="lx-box"><rect x="20" y={y(152)} width="240" height="66" rx="5" /></g>
    <Port x={110} y={y(152)} n="0" tone="out" />
    <text className="lx-t-s" x="98" y={y(146)} textAnchor="end">stdin</text>
    <text x="32" y={y(182)} className="lx-t-b">wc -l</text>
    <text className="lx-t-s" x="32" y={y(202)}>process 2 · exit status <tspan className="lx-t-amber">0</tspan></text>
    <Port x={260} y={y(196)} n="2" tone="err" />
    <Port x={200} y={y(218)} n="1" />
    <text className="lx-t-s" x="188" y={y(240)} textAnchor="end">stdout</text>

    <Arrow ids={ids} d={`M200,${y(227)} L200,${y(256)}`} />
    <Arrow ids={ids} tone="b" d={`M269,${y(50)} L318,${y(50)} L318,${y(256)}`} />
    <Arrow ids={ids} tone="b" d={`M269,${y(196)} L296,${y(196)} L296,${y(256)}`} />
    <text className="lx-t-s lx-t-blue" x="314" y={y(118)} textAnchor="end">stderr</text>

    <g className="lx-band"><rect x="0" y={y(258)} width="340" height="42" rx="5" /></g>
    <text className="lx-t-h" x="10" y={y(284)}>terminal</text>
    <text x="90" y={y(284)}>{count}</text>
    {err && <text className="lx-t-blue" x="110" y={y(284)}>{err}</text>}
    {!err && <text className="lx-t-s lx-t-dim" x="110" y={y(284)}>(stderr carries nothing)</text>}
  </Drawing>;
}

// Section 4: the first pipeline, drawn where it appears.
export function LinuxPipelineStaticFigure() {
  return <figure className="lx-fig" data-lx-figure="pipeline"><LinuxPipelineFigure variant="grep" /></figure>;
}

// Section 7: directory entries name inodes; a symbolic link stores a path.
export function LinuxInodeFigure() {
  const ids = useMarkers();
  const panel = (y0, after) => {
    const rows = [[after ? "renamed.txt" : "record.txt", "1042"], ["hard.txt", "1042"], ["shortcut.txt", "1043"]];
    const rowY = i => y0 + 50 + i * 28;
    return <g key={after ? "after" : "before"}>
      <text className="lx-t-h" x="0" y={y0 + 14}>{after ? "After" : "Before"}</text>
      {after && <text x="52" y={y0 + 14} className="lx-t-amber">mv record.txt renamed.txt</text>}
      <text className="lx-t-s" x="0" y={y0 + 40}>directory: name</text>
      <text className="lx-t-s" x="150" y={y0 + 40} textAnchor="end">inode</text>
      {rows.map(([name, inode], i) => <g key={name}>
        <g className={`lx-cell${!after && i === 0 ? " is-active" : ""}${after && i === 0 ? " is-on" : ""}`}><rect x="0" y={rowY(i)} width="108" height="26" /></g>
        <text x="8" y={rowY(i) + 18}>{name}</text>
        <g className="lx-cell"><rect x="108" y={rowY(i)} width="46" height="26" /></g>
        <text x="131" y={rowY(i) + 18} textAnchor="middle">{inode}</text>
      </g>)}
      <g className="lx-box"><rect x="204" y={y0 + 30} width="136" height="80" rx="5" /></g>
      <text className="lx-t-b" x="214" y={y0 + 50}>inode 1042</text>
      <text className="lx-t-s" x="214" y={y0 + 68}>regular file · links: 2</text>
      <text className="lx-t-s" x="214" y={y0 + 84}>owner, mode, times</text>
      <text x="214" y={y0 + 102}><tspan className="lx-t-s">data: </tspan>record</text>
      <g className="lx-box"><rect x="204" y={y0 + 122} width="136" height="62" rx="5" /></g>
      <text className="lx-t-b" x="214" y={y0 + 142}>inode 1043</text>
      <text className="lx-t-s" x="214" y={y0 + 158}>symbolic link · links: 1</text>
      <text x="214" y={y0 + 176}><tspan className="lx-t-s">stores: </tspan><tspan className="lx-t-amber">record.txt</tspan></text>
      <Arrow ids={ids} d={`M154,${rowY(0) + 13} L202,${y0 + 60}`} />
      <Arrow ids={ids} d={`M154,${rowY(1) + 13} L202,${y0 + 80}`} />
      <Arrow ids={ids} d={`M154,${rowY(2) + 13} L202,${y0 + 150}`} />
      {!after && <>
        <Arrow ids={ids} tone="a" d={`M228,${y0 + 184} L228,${y0 + 196} L54,${y0 + 196} L54,${rowY(2) + 30}`} />
        <text className="lx-t-s lx-t-amber" x="60" y={y0 + 212}>link looks up the name record.txt: found</text>
      </>}
      {after && <>
        <g className="lx-cell is-unused"><rect x="0" y={y0 + 214} width="108" height="24" /></g>
        <text className="lx-t-dim" x="8" y={y0 + 231}>record.txt</text>
        <Arrow ids={ids} tone="a" head={false} d={`M228,${y0 + 184} L228,${y0 + 200} L118,${y0 + 200} L118,${y0 + 220}`} />
        <StopMark x={118} y={y0 + 226} />
        <text className="lx-t-s lx-t-stop" x="132" y={y0 + 230}>no such name: dangling</text>
      </>}
    </g>;
  };
  return <figure className="lx-fig" data-lx-figure="inodes">
    <Drawing W={340} H={500} label="Before: a directory table maps record.txt to inode 1042, hard.txt to inode 1042 and shortcut.txt to inode 1043. Inode 1042 is a regular file with link count 2, its metadata and the data record. Inode 1043 is a symbolic link with link count 1 that stores the path record.txt; following it looks up the name record.txt in the directory and finds it. After mv record.txt renamed.txt: the first row now reads renamed.txt and still points to inode 1042, which is unchanged with link count 2. The symbolic link still stores record.txt, but no row has that name, so the link is dangling.">
      <Markers ids={ids} />
      {panel(0, false)}
      <line x1="0" x2="340" y1="248" y2="248" stroke="#39362d" />
      {panel(262, true)}
    </Drawing>
  </figure>;
}

// Section 8: one parent shell and two children; what each child starts with.
export function LinuxProcessTreeFigure() {
  const ids = useMarkers();
  const child = (x, name, pid, mode, changed) => <g>
    <g className="lx-box"><rect x={x} y="206" width="160" height="112" rx="5" /></g>
    <text className="lx-t-b" x={x + 10} y="226">{name}</text>
    <text className="lx-t-s" x={x + 10} y="244">PID {pid} · PPID 4200</text>
    <text x={x + 10} y="266"><tspan className="lx-t-s">cwd </tspan>/project</text>
    <text x={x + 10} y="286" className={changed ? "lx-t-amber" : ""}>LESSON_MODE={mode}</text>
    <text className={`lx-t-s${changed ? " lx-t-amber" : " lx-t-dim"}`} x={x + 10} y="306">{changed ? "changed here only" : "RUN_ID absent"}</text>
  </g>;
  return <figure className="lx-fig" data-lx-figure="process-tree">
    <Drawing W={340} H={322} label="A terminal window is attached to bash, PID 4200, whose working directory is /project. It holds LESSON_MODE=local, exported, and RUN_ID=7, not exported. bash starts two children, copying exported values and the working directory. Child sleep 60 has PID 4201 and parent PID 4200, starts in /project with LESSON_MODE=local, and has no RUN_ID. Child bash -c has PID 4202 and parent PID 4200, starts the same way, then sets LESSON_MODE=child; that change stays in the child and is not copied back to the parent, which still has local.">
      <Markers ids={ids} />
      <g className="lx-chip"><rect x="110" y="0" width="120" height="24" rx="3" /><text className="lx-t-s" x="170" y="16" textAnchor="middle">terminal window</text></g>
      <path className="lx-ln lx-ln--n" d="M170,24 L170,40" />
      <g className="lx-box is-active"><rect x="50" y="40" width="240" height="104" rx="5" /></g>
      <text className="lx-t-b" x="62" y="60">bash · PID 4200</text>
      <text x="62" y="82"><tspan className="lx-t-s">cwd </tspan>/project</text>
      <text x="62" y="104">LESSON_MODE=local<tspan className="lx-t-s lx-t-amber"> exported</tspan></text>
      <text x="62" y="126">RUN_ID=7<tspan className="lx-t-s lx-t-dim"> not exported</tspan></text>
      <Arrow ids={ids} tone="a" d="M120,144 L80,204" />
      <Arrow ids={ids} tone="a" d="M220,144 L260,204" />
      <text className="lx-t-s lx-t-amber" x="170" y="170" textAnchor="middle">starts a child: copies</text>
      <text className="lx-t-s lx-t-amber" x="170" y="186" textAnchor="middle">exported values + cwd</text>
      {child(0, "sleep 60", 4201, "local", false)}
      {child(180, "bash -c '…'", 4202, "child", true)}
      <path className="lx-ln lx-ln--d" d="M326,206 L326,92 L292,92" />
      <StopMark x={326} y={150} />
      <text className="lx-t-s lx-t-stop" x="314" y="164" textAnchor="end">no copy back</text>
    </Drawing>
  </figure>;
}
