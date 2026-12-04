import { useId } from "react";
import "./os-drawing.css";

// Drawings for the OS processes lesson. See os-drawing.css for the colour vocabulary.
// Every drawing is at most 360 units wide; its smallest label is 13 units.

export function useOsIds() {
  const id = useId().replace(/:/g, "");
  return { n: `os-mn-${id}`, a: `os-ma-${id}`, b: `os-mb-${id}`, d: `os-md-${id}`, hatch: `os-h-${id}`, hatchA: `os-ha-${id}` };
}

export function OsDefs({ ids }) {
  return <defs>
    {[["n", ""], ["a", " os-head--a"], ["b", " os-head--b"], ["d", " os-head--d"]].map(([key, tone]) =>
      <marker key={key} id={ids[key]} viewBox="0 0 8 8" markerWidth="8" markerHeight="8" refX="7.5" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" className={`os-head${tone}`} /></marker>)}
    <pattern id={ids.hatch} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#141311" /><line x1="0" y1="0" x2="0" y2="8" stroke="#4a463f" strokeWidth="2.4" /></pattern>
    <pattern id={ids.hatchA} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="7" height="7" fill="#1d1a14" /><line x1="0" y1="0" x2="0" y2="7" stroke="#6e5428" strokeWidth="2.2" /></pattern>
  </defs>;
}

export function Arrow({ ids, d, tone = "n" }) {
  return <path d={d} className={`os-ln${tone === "n" ? "" : ` os-ln--${tone}`}`} markerEnd={`url(#${ids[tone]})`} />;
}

/** A drawn x (two strokes) centred on (x, y): marks where an access stops. */
export function StopMark({ x, y, r = 6 }) {
  return <path className="os-stop-mark" d={`M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`} />;
}

export function Drawing({ W, H, label, children, interactive = false }) {
  return <svg className="os-svg" viewBox={`-4 -6 ${W + 8} ${H + 8}`} role={interactive ? "group" : "img"} aria-label={label} style={{ "--os-w": `${((W + 8) / 15.5).toFixed(2)}em` }}>{children}</svg>;
}

/** A hatched unmapped block with a dashed outline. */
export function Unmapped({ ids, x, y, w, h }) {
  return <g><rect x={x} y={y} width={w} height={h} fill={`url(#${ids.hatch})`} /><rect x={x} y={y} width={w} height={h} className="os-hatch" fill="none" /></g>;
}

// Section 1: one program file, two processes, each with its own parts.
function ProcessParts({ x, pid, tone, state, next, regs }) {
  const t = tone === "a" ? "os-t-a" : "os-t-bl";
  return <g>
    <rect x={x} y="86" width="174" height="238" rx="6" className={`os-box os-box--${tone}`} />
    <text x={x + 10} y="108" className={`os-t-h ${t}`}>PID {pid}</text>
    <rect x={x + 102} y="92" width="64" height="22" rx="11" className="os-pill" /><text x={x + 134} y="107" textAnchor="middle">{state}</text>
    <text x={x + 10} y="136" className="os-t-s">CPU context</text>
    <text x={x + 10} y="155">next: <tspan className="os-t-m">{next}</tspan></text>
    <text x={x + 10} y="173">registers: {regs}</text>
    <text x={x + 10} y="200" className="os-t-s">address space</text>
    <rect x={x + 10} y="208" width="40" height="24" className={`os-fill-${tone}`} /><text x={x + 30} y="225" textAnchor="middle">code</text>
    <rect x={x + 50} y="208" width="42" height="24" className={`os-fill-${tone}`} /><text x={x + 71} y="225" textAnchor="middle">heap</text>
    <rect x={x + 92} y="208" width="28" height="24" className="os-hatch" fill="#141311" />
    <rect x={x + 120} y="208" width="44" height="24" className={`os-fill-${tone}`} /><text x={x + 142} y="225" textAnchor="middle">stack</text>
    <text x={x + 10} y="250" className="os-t-s">low → high addresses</text>
    <text x={x + 10} y="276" className="os-t-s">open files</text>
    <text x={x + 10} y="295" className="os-t-m">0 stdin</text><text x={x + 88} y="295" className="os-t-m">1 stdout</text>
    <text x={x + 10} y="313" className="os-t-m">2 stderr</text><text x={x + 88} y="313" className="os-t-m">3 data.csv</text>
  </g>;
}

export function ProcessAnatomyFigure() {
  const ids = useOsIds();
  return <figure className="os-fig" data-os-figure="anatomy">
    <Drawing W={360} H={326} label="One program file, analysis.py, on disk, started twice. Each start is a separate process with its own parts. Process PID 4301, running: CPU context with next instruction line 12 and its registers on the CPU; an address space with code, heap, an unmapped gap and stack from low to high addresses; open files 0 stdin, 1 stdout, 2 stderr and 3 data.csv. Process PID 4302, ready: next instruction line 3 and registers saved by the kernel; its own address space with the same regions; its own open-file table with the same four entries.">
      <OsDefs ids={ids} />
      <rect x="95" y="2" width="170" height="48" rx="4" className="os-box" />
      <text x="180" y="22" textAnchor="middle" className="os-t-m os-t-b">analysis.py</text>
      <text x="180" y="41" textAnchor="middle" className="os-t-s">program file on disk</text>
      <Arrow ids={ids} d="M128,50 L84,84" tone="a" />
      <Arrow ids={ids} d="M232,50 L276,84" tone="b" />
      <text x="180" y="72" textAnchor="middle" className="os-t-s">run twice</text>
      <ProcessParts x={0} pid={4301} tone="a" state="running" next="line 12" regs="on CPU" />
      <ProcessParts x={186} pid={4302} tone="b" state="ready" next="line 3" regs="saved" />
    </Drawing>
  </figure>;
}

// Section 1: fork copies, exec replaces the image, wait collects the status.
export function ForkExecWaitFigure() {
  const ids = useOsIds();
  const parent = (y, line2, line3) => <g>
    <rect x="0" y={y} width="150" height="76" rx="5" className="os-box os-box--a" />
    <text x="10" y={y + 20} className="os-t-b os-t-a">parent · PID 4200</text>
    <text x="10" y={y + 42}>image: <tspan className="os-t-m">bash</tspan></text>
    <text x="10" y={y + 62} className="os-t-s">{line3 || line2}</text>
  </g>;
  return <figure className="os-fig" data-os-figure="fork-exec-wait">
    <Drawing W={360} H={378} label="Three moments of one launch. One, after fork: the parent, PID 4200 running bash, has a child, PID 4201, that is a copy running the same bash image with copied open files. Two, after exec: the child keeps PID 4201, but its image bash is replaced by python worker.py. Three, after the child exits and the parent waits: the child has shrunk to a zombie record holding exit status 0; wait carries status 0 to the parent, which reaps the record.">
      <OsDefs ids={ids} />
      <text x="0" y="14" className="os-t-h">1 · after fork()</text>
      {parent(24, "", "keeps running")}
      <Arrow ids={ids} d="M152,62 L206,62" tone="a" /><text x="180" y="54" textAnchor="middle" className="os-t-m">fork</text>
      <rect x="210" y="24" width="150" height="76" rx="5" className="os-box os-box--b" />
      <text x="220" y="44" className="os-t-b os-t-bl">child · PID 4201</text>
      <text x="220" y="66">image: <tspan className="os-t-m">bash</tspan> (copy)</text>
      <text x="220" y="86" className="os-t-s">open files copied</text>

      <text x="0" y="140" className="os-t-h">2 · after exec()</text>
      {parent(150, "", "keeps running")}
      <rect x="210" y="150" width="150" height="76" rx="5" className="os-box os-box--b" />
      <text x="220" y="170" className="os-t-b os-t-bl">child · PID 4201</text>
      <text x="220" y="191" className="os-t-m os-t-strike">bash</text><text x="262" y="191" className="os-t-s">replaced by</text>
      <text x="220" y="213" className="os-t-m os-t-bl">python worker.py</text>
      <text x="180" y="180" textAnchor="middle" className="os-t-m">exec</text>
      <text x="180" y="198" textAnchor="middle" className="os-t-s">same</text>
      <text x="180" y="214" textAnchor="middle" className="os-t-s">PID</text>

      <text x="0" y="266" className="os-t-h">3 · after exit, then wait()</text>
      <rect x="0" y="276" width="150" height="76" rx="5" className="os-box os-box--a" />
      <text x="10" y="296" className="os-t-b os-t-a">parent · PID 4200</text>
      <text x="10" y="318" className="os-t-m">wait()</text><text x="58" y="318"> returns</text>
      <text x="10" y="338">status 0: reaped</text>
      <Arrow ids={ids} d="M210,314 L154,314" tone="b" /><text x="182" y="306" textAnchor="middle" className="os-t-m">0</text>
      <rect x="214" y="286" width="142" height="56" rx="5" className="os-box--ghost" />
      <text x="224" y="306" className="os-t-bl">zombie · PID 4201</text>
      <text x="224" y="327" className="os-t-s">only status 0 kept</text>
      <text x="360" y="372" textAnchor="end" className="os-t-s">after wait, the record is removed</text>
    </Drawing>
  </figure>;
}

// Section 2: the process-state diagram.
const stateNodes = {
  ready: { x: 8, y: 66, title: "Ready", sub: "can run" },
  running: { x: 248, y: 66, title: "Running", sub: "on the CPU" },
  waiting: { x: 128, y: 186, title: "Waiting", sub: "for an event" },
  stopped: { x: 8, y: 288, title: "Stopped", sub: "suspended" },
  exited: { x: 248, y: 288, title: "Exited", sub: "status kept" },
};
export function ProcessStateFigure() {
  const ids = useOsIds();
  return <figure className="os-fig" data-os-figure="states">
    <Drawing W={360} H={342} label="Process states and the events between them. A created process enters Ready. Ready to Running: scheduled. Running to Ready: time slice ends. Running to Waiting: requests I/O. Waiting to Ready: I/O completes. Ready to Stopped: SIGSTOP. Stopped to Ready: SIGCONT. Running to Exited: exit; the exit status is kept until the parent waits.">
      <OsDefs ids={ids} />
      {Object.entries(stateNodes).map(([key, n]) => <g key={key}>
        <rect x={n.x} y={n.y} width="104" height="48" rx="16" className="os-node" />
        <text x={n.x + 52} y={n.y + 21} textAnchor="middle" className="os-t-h">{n.title}</text>
        <text x={n.x + 52} y={n.y + 39} textAnchor="middle" className="os-t-s">{n.sub}</text>
      </g>)}
      <Arrow ids={ids} d="M60,22 L60,64" /><text x="70" y="38" className="os-t-s">created</text>
      <Arrow ids={ids} d="M112,78 L246,78" /><text x="180" y="70" textAnchor="middle">scheduled</text>
      <Arrow ids={ids} d="M248,102 L114,102" /><text x="180" y="122" textAnchor="middle">time slice ends</text>
      <Arrow ids={ids} d="M284,114 L222,184" /><text x="268" y="154">requests</text><text x="268" y="172">I/O</text>
      <Arrow ids={ids} d="M138,186 L78,116" /><text x="116" y="160">I/O completes</text>
      <Arrow ids={ids} d="M30,114 L30,286" />
      <Arrow ids={ids} d="M52,286 L52,116" />
      <text x="60" y="226">SIGSTOP ↓</text><text x="60" y="246">SIGCONT ↑</text>
      <Arrow ids={ids} d="M326,114 L326,286" /><text x="318" y="226" textAnchor="end">exit</text>
    </Drawing>
  </figure>;
}

// Section 3: the address-space layout of one process.
export function AddressSpaceFigure() {
  const ids = useOsIds();
  const page = (y, resident, key) => <rect key={key} x="18" y={y} width="112" height="20" className={resident ? "os-fill-a" : "os-out-a"} />;
  return <figure className="os-fig" data-os-figure="address-space">
    <Drawing W={360} H={448} label="One process's virtual address space drawn as a vertical bar, low addresses at the bottom. From the bottom: an unmapped region near address 0; code, read and execute, two resident pages; data and heap, read and write, two resident pages and two allocated pages not yet resident, growing upward; a large unmapped gap; a mapped library or file, read and execute or read-only, one resident page and one not resident; another unmapped gap; the stack, read and write, growing downward, two resident pages and one not resident. Filled pages are resident in RAM; dashed outlines are allocated but not resident; hatching is unmapped. Not to scale; address-space layout randomisation moves the regions.">
      <OsDefs ids={ids} />
      <text x="18" y="14" className="os-t-s">high addresses</text>
      {[20, 42].map(y => page(y, true, y))}{page(64, false, 64)}
      <Unmapped ids={ids} x={18} y={86} w={112} h={22} />
      {page(110, true, 110)}{page(132, false, 132)}
      <Unmapped ids={ids} x={18} y={154} w={112} h={70} />
      {page(226, false, 226)}{page(248, false, 248)}{page(270, true, 270)}{page(292, true, 292)}
      {page(318, true, 318)}{page(340, true, 340)}
      <Unmapped ids={ids} x={18} y={364} w={112} h={26} />
      <text x="18" y="406" className="os-t-s">address 0</text>

      <text x="144" y="38" className="os-t-b">stack · rw-</text><text x="144" y="56" className="os-t-s">grows down ↓</text>
      <text x="144" y="102" className="os-t-dim">unmapped</text>
      <text x="144" y="128" className="os-t-b">library or file</text><text x="144" y="146" className="os-t-s">r-x or r--</text>
      <text x="144" y="186" className="os-t-dim">unmapped gap</text><text x="144" y="204" className="os-t-dim">no access allowed</text>
      <text x="144" y="258" className="os-t-b">data + heap · rw-</text><text x="144" y="276" className="os-t-s">grows up ↑</text>
      <text x="144" y="334" className="os-t-b">code · r-x</text><text x="144" y="352" className="os-t-s">no writing</text>
      <text x="144" y="382" className="os-t-dim">unmapped</text>

      <rect x="18" y="420" width="16" height="14" className="os-fill-a" /><text x="40" y="432">resident</text>
      <rect x="116" y="420" width="16" height="14" className="os-out-a" /><text x="138" y="432">not resident</text>
      <rect x="246" y="420" width="16" height="14" fill={`url(#${ids.hatch})`} className="os-hatch" /><text x="268" y="432">unmapped</text>
      <text x="360" y="406" textAnchor="end" className="os-t-s">not to scale</text>
    </Drawing>
  </figure>;
}

// Section 4: two virtual address spaces, their page tables and one column of physical frames.
const pageLabels = [["page 0", "r-x"], ["page 1", "rw-"], ["page 2", "rw-"], ["page 3", "unmapped"]];
function VirtualRow({ ids, y, tone }) {
  return pageLabels.map(([name, rights], i) => {
    const x = i * 91.33;
    return <g key={i}>
      {i === 3 ? <Unmapped ids={ids} x={x} y={y} w={86} h={44} /> : <rect x={x} y={y} width="86" height="44" className={i === 2 ? `os-out-${tone}` : `os-fill-${tone}`} />}
      <text x={x + 43} y={y + 19} textAnchor="middle" className={i === 3 ? "os-t-dim" : ""}>{name}</text>
      <text x={x + 43} y={y + 36} textAnchor="middle" className={i === 3 ? "os-t-dim" : "os-t-m"}>{rights}</text>
    </g>;
  });
}
function EntryRow({ y, frame }) {
  return ["→ frame 0", `→ frame ${frame}`, "not present", "no entry"].map((t, i) => <g key={i}>
    <rect x={i * 91.33} y={y} width="86" height="28" className={i < 2 ? "os-box" : "os-box--ghost"} />
    <text x={i * 91.33 + 43} y={y + 19} textAnchor="middle" className={i < 2 ? "" : "os-t-dim"}>{t}</text>
  </g>);
}
export function PageTableFigure() {
  const ids = useOsIds();
  const frames = [["code", "n"], ["", ""], ["", ""], ["A", "a"], ["", ""], ["B", "b"], ["", ""], ["", ""]];
  return <figure className="os-fig" data-os-figure="page-tables">
    <Drawing W={360} H={414} label="Process A's virtual pages 0 to 3, A's page table, one row of physical frames 0 to 7, then B's page table and B's virtual pages. Page 0 is read and execute code in both processes, and both page tables map it to frame 0, which holds the shared code. A's page 1, read and write, maps to frame 3; B's page 1 maps to frame 5. Page 2 is valid read and write in both but not present, so it has no frame. Page 3 is unmapped in both, with no entry.">
      <OsDefs ids={ids} />
      <text x="0" y="14" className="os-t-h os-t-a">Process A · virtual pages</text>
      <VirtualRow ids={ids} y={22} tone="a" />
      <text x="0" y="86" className="os-t-s">A's page table</text>
      <EntryRow y={92} frame={3} />
      <Arrow ids={ids} d="M43,120 L23,186" tone="a" />
      <Arrow ids={ids} d="M134,120 L157,186" tone="a" />
      <text x="360" y="176" textAnchor="end" className="os-t-s">physical memory: frames 0–7</text>
      {frames.map(([t, tone], k) => <g key={k}>
        <rect x={k * 45.25} y="188" width="43" height="44" className={tone ? `os-fill-${tone}` : "os-box"} />
        <text x={k * 45.25 + 21.5} y="206" textAnchor="middle" className="os-t-b">{k}</text>
        {t && <text x={k * 45.25 + 21.5} y="225" textAnchor="middle" className={tone === "a" ? "os-t-a" : tone === "b" ? "os-t-bl" : "os-t-s"}>{t}</text>}
      </g>)}
      <Arrow ids={ids} d="M43,294 L23,234" tone="b" />
      <Arrow ids={ids} d="M134,294 L247,234" tone="b" />
      <EntryRow y={294} frame={5} />
      <text x="0" y="340" className="os-t-s">B's page table</text>
      <VirtualRow ids={ids} y={350} tone="b" />
      <text x="0" y="410" className="os-t-h os-t-bl">Process B · virtual pages</text>
    </Drawing>
  </figure>;
}

// Section 4: the worked example, one byte through two different maps.
function CellRow({ y, start, pick, tone }) {
  return Array.from({ length: 16 }, (_, k) => <g key={k}>
    <rect x={k * 22.5} y={y} width="22.5" height="26" className={k === pick ? `os-fill-${tone}` : "os-box"} />
    <text x={k * 22.5 + 11.25} y={y + 18} textAnchor="middle" className={k === pick ? "os-t-b" : "os-t-s"}>{start + k}</text>
  </g>);
}
export function OffsetFigure() {
  const ids = useOsIds();
  return <figure className="os-fig" data-os-figure="offset">
    <Drawing W={360} H={262} label="Virtual page 1 holds virtual bytes 16 to 31; byte 22 is offset 6 in it. Process A's page table sends page 1 to frame 3, physical bytes 48 to 63, and offset 6 there is byte 54. Process B's sends page 1 to frame 5, physical bytes 80 to 95, and offset 6 there is byte 86. The offset column stays the same in all three rows.">
      <OsDefs ids={ids} />
      <text x="0" y="14" className="os-t-s">offset in the page</text>
      {Array.from({ length: 16 }, (_, k) => <text key={k} x={k * 22.5 + 11.25} y="34" textAnchor="middle" className={k === 6 ? "os-t-b" : "os-t-dim"}>{k}</text>)}
      <text x="0" y="58" className="os-t-b">virtual page 1</text><text x="360" y="58" textAnchor="end" className="os-t-s">bytes 16–31</text>
      <CellRow y={64} start={16} pick={6} tone="n" />
      <text x="0" y="112" className="os-t-b os-t-a">A: frame 3</text><text x="360" y="112" textAnchor="end" className="os-t-s">bytes 48–63</text>
      <CellRow y={118} start={48} pick={6} tone="a" />
      <text x="0" y="166" className="os-t-b os-t-bl">B: frame 5</text><text x="360" y="166" textAnchor="end" className="os-t-s">bytes 80–95</text>
      <CellRow y={172} start={80} pick={6} tone="b" />
      <rect x="135" y="22" width="22.5" height="180" className="os-band-col" />
      <text x="0" y="230" className="os-t-a os-t-m">A: 3 × 16 + 6 = 54</text>
      <text x="0" y="254" className="os-t-bl os-t-m">B: 5 × 16 + 6 = 86</text>
    </Drawing>
  </figure>;
}

// Section 7: what each isolation layer separates, and what still crosses it.
export function IsolationFigure() {
  const ids = useOsIds();
  return <figure className="os-fig" data-os-figure="isolation">
    <Drawing W={360} H={350} label="Three ways to run work on one machine, side by side on the same hardware. Left: an ordinary process with its own memory map, whose threads share one heap, running directly on the host kernel. Middle: a container, namespaces for its own view of process IDs, files and network plus cgroup limits, around a process that also runs directly on the same host kernel. Right: a virtual machine with its own guest kernel and process, running on a hypervisor. The process and the container reach host files through the shared host kernel; the virtual machine's guest kernel uses a virtual disk.">
      <OsDefs ids={ids} />
      <rect x="0" y="120" width="112" height="128" rx="5" className="os-box os-box--a" />
      <text x="8" y="140" className="os-t-b os-t-a">process</text>
      <text x="8" y="160">own memory</text><text x="8" y="178">map</text>
      <text x="8" y="202" className="os-t-s">threads share</text><text x="8" y="220" className="os-t-s">one heap</text>

      <rect x="120" y="40" width="120" height="208" rx="5" className="os-box--ghost" />
      <text x="128" y="60" className="os-t-b">container</text>
      <text x="128" y="80" className="os-t-s">namespaces:</text>
      <text x="128" y="98" className="os-t-s">own view of PIDs,</text>
      <text x="128" y="116" className="os-t-s">files, network</text>
      <text x="128" y="136" className="os-t-s">cgroups: limits</text>
      <rect x="128" y="168" width="104" height="72" rx="5" className="os-box os-box--b" />
      <text x="136" y="188" className="os-t-b os-t-bl">process</text>
      <text x="136" y="208">own memory</text><text x="136" y="226">map</text>

      <rect x="248" y="2" width="112" height="246" rx="5" className="os-box" />
      <text x="256" y="22" className="os-t-b">virtual</text><text x="256" y="40" className="os-t-b">machine</text>
      <rect x="256" y="52" width="96" height="58" rx="5" className="os-box" />
      <text x="264" y="72" className="os-t-b">process</text><text x="264" y="92">own map</text>
      <rect x="256" y="120" width="96" height="48" rx="3" className="os-box os-box--band" />
      <text x="264" y="140" className="os-t-b">guest</text><text x="264" y="158" className="os-t-b">kernel</text>
      <text x="264" y="196" className="os-t-s">virtual disk</text>
      <rect x="256" y="208" width="96" height="34" rx="3" className="os-box os-box--band" />
      <text x="264" y="230">hypervisor</text>

      <rect x="0" y="256" width="360" height="40" rx="3" className="os-box os-box--band" />
      <text x="8" y="281" className="os-t-b">host kernel</text><text x="100" y="281" className="os-t-s">shared by process and container</text>
      <rect x="0" y="304" width="360" height="40" rx="3" className="os-box os-box--band" />
      <text x="8" y="329" className="os-t-b">hardware</text><text x="84" y="329" className="os-t-s">CPU · RAM · disk with host files</text>
      <path d="M304,168 L304,180" className="os-ln os-ln--d" />
    </Drawing>
  </figure>;
}
