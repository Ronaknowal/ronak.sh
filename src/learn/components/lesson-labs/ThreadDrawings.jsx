import { useId } from "react";
import "./thread-drawing.css";

/* Drawings for the threads lesson. Each drawing is an SVG whose user unit is one em of the reader's
 * text: the svg is `w` em wide and only shrinks (max-width: 100%) when the column is narrower.
 * Every drawing is at most 20 em wide and its smallest label is 0.78 em, so on a 390 px phone with a
 * 32 px default font (a column of about 11 em) labels stay at 13 CSS px or more.
 * Colour meanings (thread-drawing.css): blue = thread A, consumer C1, worker W1; violet = thread B,
 * consumer C2, worker W2; amber = shared data; cream = a lock, the producer and structure;
 * rose = a lost update or a waiting cycle. */

const MONO = '"JetBrains Mono", "Cascadia Mono", Consolas, ui-monospace, monospace';
const SANS = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const r2 = v => Math.round(v * 100) / 100;
const cls = (...parts) => parts.filter(Boolean).join(" ");
const tone = id => ({ A: "is-a", B: "is-b", C1: "is-a", C2: "is-b", W1: "is-a", W2: "is-b", P: "is-cream" })[id] || "is-cream";

export function Drawing({ w, h, label, children, visual }) {
  return <svg className="thd-svg" data-visual={visual} viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}em` }} role="img" aria-label={label}>{children}</svg>;
}

function T({ x, y, s = 0.8, mono = false, anchor = "start", c, bold = false, children }) {
  return <text x={r2(x)} y={r2(y)} className={cls("thd-t", c)} textAnchor={anchor}
    style={{ fontSize: `${s}px`, fontFamily: mono ? MONO : SANS, fontWeight: bold ? 600 : 400 }}>{children}</text>;
}

function Box({ x, y, w, h, c, rx = 0.2, fill }) {
  return <rect className={cls("thd-box", c)} x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} rx={rx} style={fill ? { fill } : undefined} />;
}

/** A polyline (or one quadratic curve when `q` is given) with an arrowhead at its last point. */
function Wire({ pts, q, c, head = true, dash = false, size = 0.42 }) {
  const n = pts.length, [x2, y2] = pts[n - 1], [x1, y1] = q || pts[n - 2];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const bx = head ? x2 - ux * size : x2, by = head ? y2 - uy * size : y2, px = -uy * size * 0.5, py = ux * size * 0.5;
  const d = q
    ? `M${r2(pts[0][0])},${r2(pts[0][1])} Q${r2(q[0])},${r2(q[1])} ${r2(bx)},${r2(by)}`
    : "M" + pts.slice(0, -1).map(([x, y]) => `${r2(x)},${r2(y)}`).concat(`${r2(bx)},${r2(by)}`).join(" L");
  return <g className={cls("thd-wire", c, dash && "is-dashed")}>
    <path className="thd-wire__line" d={d} />
    {head && <path className="thd-wire__head" d={`M${r2(x2)},${r2(y2)} L${r2(bx + px)},${r2(by + py)} L${r2(bx - px)},${r2(by - py)} Z`} />}
  </g>;
}

function Cell({ x, y, w, h = 1.3, text, s = 0.85, c, tc }) {
  return <g><Box x={x} y={y} w={w} h={h} c={c} rx={0.12} />{text !== undefined && text !== "" && <T x={x + w / 2} y={y + h / 2 + s * 0.34} s={s} mono anchor="middle" c={tc}>{text}</T>}</g>;
}

/** A worker, consumer or producer: a circle with its name. */
function Node({ id, x, y, r = 1.2, label = id, c, tc, moved = false, cycle = false, s = 0.9 }) {
  return <g><circle className={cls("thd-node", c || tone(id), moved && "is-moved", cycle && "is-cycle")} cx={r2(x)} cy={r2(y)} r={r} />
    <T x={x} y={y + s * 0.34} s={s} anchor="middle" bold c={tc || tone(id)}>{label}</T></g>;
}

/** A lock: a square node with a shackle, so it never reads as a worker. */
function LockNode({ name, x, y, side = 2.4, cycle = false }) {
  const h = side / 2;
  return <g>
    <path className="thd-bracket" d={`M${r2(x - h * 0.42)},${r2(y - h)} L${r2(x - h * 0.42)},${r2(y - h - 0.42)} Q${r2(x)},${r2(y - h - 0.95)} ${r2(x + h * 0.42)},${r2(y - h - 0.42)} L${r2(x + h * 0.42)},${r2(y - h)}`} />
    <rect className={cls("thd-box", "is-lock", cycle && "is-lost")} x={r2(x - h)} y={r2(y - h)} width={side} height={side} rx={0.18} />
    <T x={x} y={y + 0.32} s={0.9} anchor="middle" bold c="is-cream">{name}</T>
  </g>;
}

/* ---------- §1: one process with two threads, and a second process ---------- */

export function ProcessAnatomyFigure() {
  const column = (id, x, line, local) => <g key={id}>
    <Box x={x} y={2.8} w={8.2} h={6.5} c={tone(id)} />
    <T x={x + 0.4} y={3.75} s={0.85} bold c={tone(id)}>thread {id}</T>
    <T x={x + 0.4} y={4.85} s={0.78} c="is-dim">next instruction</T>
    <Cell x={x + 0.4} y={5.15} w={3.6} text={`line ${line}`} s={0.8} c={tone(id)} tc="is-ink" />
    <T x={x + 0.4} y={7.25} s={0.78} c="is-dim">stack frame</T>
    <Cell x={x + 0.4} y={7.55} w={2.6} text={local} s={0.85} c={tone(id)} tc={tone(id)} />
  </g>;
  return <figure className="thd-figure" data-visual="thread-process-anatomy">
    <Drawing w={20} h={22.6} visual="thread-process-anatomy" label="Process 1 contains threads A and B. Each thread has its own next instruction, line 12 and line 7, and its own stack frame with a local name, q in A and jobs in B. Both local names point to the same work_queue object in the shared heap, beside counter = 0 and config. Process 2 has its own address space with a separate counter = 0; the only link between the processes is a message.">
      <Box x={0.3} y={0.3} w={19.4} h={15.3} c="is-process" />
      <T x={0.9} y={1.65} s={0.85} bold c="is-ink">process 1 · one address space</T>
      {column("A", 1.0, 12, "q")}
      {column("B", 10.8, 7, "jobs")}
      <Wire pts={[[2.7, 8.85], [9.9, 11.7]]} c="is-a" />
      <Wire pts={[[12.5, 8.85], [11.5, 11.7]]} c="is-b" />
      <Box x={1.0} y={10.6} w={18.0} h={4.6} c="is-heap" />
      <Cell x={1.5} y={11.75} w={6.1} text="counter = 0" s={0.8} c="is-shared" tc="is-amber" />
      <Cell x={8.0} y={11.75} w={5.8} text="work_queue" s={0.8} c="is-shared" tc="is-amber" />
      <Cell x={14.2} y={11.75} w={4.4} text="config" s={0.8} c="is-shared" tc="is-amber" />
      <T x={1.5} y={14.45} s={0.8} c="is-amber">shared heap and globals</T>
      <Wire pts={[[17.2, 15.6], [17.2, 17.9]]} c="is-cream" />
      <T x={16.5} y={17.0} s={0.78} anchor="end" c="is-dim">the only link: a message</T>
      <Box x={0.3} y={17.9} w={19.4} h={4.4} c="is-process" />
      <T x={0.9} y={19.2} s={0.85} bold c="is-ink">process 2 · its own address space</T>
      <Cell x={1.5} y={20.1} w={6.1} text="counter = 0" s={0.8} c="is-shared" tc="is-amber" />
      <T x={8.2} y={21.0} s={0.78} c="is-dim">a different object</T>
    </Drawing>
  </figure>;
}

/* ---------- §2, §3 and the race lab: an interleaving on a shared time axis ---------- */

const G = 3.4, TW = 2.7, BW = 2.5, LANE = { A: 2.8, B: 5.45 }, LH = 2.35, CY = 9.6;
const tx = i => G + i * TW + 0.1;
const VERB = { read: "read", add: "add 1", write: "write" };

/** Runs of the lock holder: in a locked schedule each worker's three steps are consecutive. */
function holdRuns(events) {
  const runs = [];
  events.forEach((e, i) => {
    if (e.kind === "read") runs.push({ id: e.id, from: i, to: i, released: false });
    else { const run = runs.at(-1); if (run && run.id === e.id) { run.to = i; if (e.kind === "write") run.released = true; } }
  });
  return runs;
}

export function InterleavingTimeline({ events, locked, visual = "thread-interleaving", total = 6 }) {
  const hatch = useId().replace(/:/g, "");
  const runs = locked ? holdRuns(events) : [];
  const done = events.length === total, final = events.at(-1)?.shared ?? 0, lost = events.find(e => e.lost);
  const finishedAt = id => events.findIndex(e => e.id === id && e.kind === "write");
  const summary = events.map((e, i) => `${i + 1}: ${e.id} ${VERB[e.kind]} ${e.kind === "write" ? e.shared : e.local}`).join("; ");
  const foot = !events.length ? "no steps yet: counter 0"
    : !done ? `after ${events.length} of ${total} steps the counter is ${final}`
    : lost ? `${lost.id}'s write replaced ${lost.id === "A" ? "B" : "A"}'s: counter ends at ${final}`
    : `both increments kept: counter ends at ${final}`;
  return <Drawing w={20} h={12.5} visual={visual} label={`Timeline${locked ? " with one lock around read, add and write" : " without a lock"}. Steps ${summary || "none yet"}. ${foot}.`}>
    <defs><pattern id={hatch} width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line className="thd-hatch-line" x1="0" y1="0" x2="0" y2="0.5" /></pattern></defs>
    <T x={0.2} y={0.95} s={0.78} c="is-dim">step</T>
    {Array.from({ length: total }, (_, i) => <T key={i} x={tx(i) + BW / 2} y={0.95} s={0.78} anchor="middle" c="is-dim">{i + 1}</T>)}
    <T x={0.2} y={LANE.A + 1.45} s={0.9} bold c="is-a">A</T>
    <T x={0.2} y={LANE.B + 1.45} s={0.9} bold c="is-b">B</T>
    <T x={0.2} y={CY + 0.95} s={0.78} c="is-amber">counter</T>
    {runs.map((run, k) => {
      const other = run.id === "A" ? "B" : "A", end = finishedAt(other), y = LANE[other];
      if (end !== -1 && end < run.from) return null;
      const x = tx(run.from), w = tx(run.to) + BW - x, label = run.to - run.from >= 2 ? "waits for lock" : "waits";
      return <g key={`h${k}`}><rect className="thd-hatch" x={r2(x)} y={y} width={r2(w)} height={LH} rx={0.12} style={{ fill: `url(#${hatch})` }} />
        <Box x={x + w / 2 - Math.min(label.length * 0.44 + 0.3, w - 0.1) / 2} y={y + 0.65} w={Math.min(label.length * 0.44 + 0.3, w - 0.1)} h={1.05} c="is-chip" rx={0.1} />
        <T x={x + w / 2} y={y + 1.45} s={0.78} anchor="middle" c="is-dim">{label}</T></g>;
    })}
    {runs.map((run, k) => {
      const x1 = tx(run.from) + 0.05, x2 = tx(run.to) + BW - 0.05, top = run.id === "A";
      const by = top ? 2.45 : 8.15, tick = top ? 0.3 : -0.3, ty = top ? 2.0 : 9.1;
      return <g key={`b${k}`}>
        <path className="thd-bracket" d={`M${r2(x1)},${r2(by + tick)} L${r2(x1)},${by} L${r2(x2)},${by}${run.released ? ` L${r2(x2)},${r2(by + tick)}` : ""}`} />
        <T x={x1} y={ty} s={0.78} c="is-cream">acquire</T>
        {run.released && <T x={x2} y={ty} s={0.78} anchor="end" c="is-cream">release</T>}
      </g>;
    })}
    {Array.from({ length: total }, (_, i) => {
      const e = events[i];
      if (!e) return <Box key={i} x={tx(i)} y={CY} w={BW} h={1.3} c="is-empty" rx={0.12} />;
      const y = LANE[e.id], value = e.kind === "write" ? e.shared : e.local;
      return <g key={i}>
        <Box x={tx(i)} y={y} w={BW} h={LH} c={cls(tone(e.id), e.lost && "is-lost")} rx={0.12} />
        <T x={tx(i) + BW / 2} y={y + 0.9} s={0.78} anchor="middle" c={e.lost ? "is-rose" : tone(e.id)}>{VERB[e.kind]}</T>
        <T x={tx(i) + BW / 2} y={y + 2.0} s={0.85} mono anchor="middle" c="is-ink">{value}</T>
        <Cell x={tx(i)} y={CY} w={BW} text={e.shared} s={0.85} c={cls("is-shared", e.kind === "write" && (e.lost ? "is-lost" : "is-kept"))} tc={e.lost ? "is-rose" : "is-amber"} />
      </g>;
    })}
    <T x={0.2} y={12.1} s={0.8} c={done && lost ? "is-rose" : done ? "is-amber" : "is-dim"}>{foot}</T>
  </Drawing>;
}

/* ---------- §4 lab: the lock, the queue, the wait set and the consumers ---------- */

const ZONES = { waitset: { x: 0.3, w: 5.6, t1: "wait set", t2: "asleep" }, lockq: { x: 6.3, w: 7.2, t1: "lock queue", t2: "wants the lock" }, elsewhere: { x: 13.9, w: 5.8, t1: "elsewhere", t2: "other code" } };
const ZY = 6.6, ZH = 4.9, TOKEN_Y = 10.2;

export function ConditionDrawing({ stage, previous }) {
  const places = stage.places, ids = Object.keys(places);
  const owner = ids.find(id => places[id] === "owner");
  const moved = id => previous && previous.places[id] !== places[id];
  const inZone = zone => ids.filter(id => places[id] === zone);
  const hasItem = stage.queue.length > 0;
  const where = ids.map(id => `${id} ${places[id] === "owner" ? "holds the lock" : places[id] === "waitset" ? "is in the wait set" : places[id] === "lockq" ? "waits for the lock" : "runs elsewhere"}`).join(", ");
  return <Drawing w={20} h={11.9} visual="thread-condition-wait-set" label={`Condition variable. Lock owner: ${owner || "none"}. Queue: ${hasItem ? stage.queue.join(", ") : "empty"}. ${where}.${stage.notify ? " notify moved C1 from the wait set to the lock queue; it did not move the item." : ""}`}>
    <rect className="thd-box is-lock" x={0.5} y={1.6} width={1.8} height={1.5} rx={0.16} />
    <path className="thd-bracket" d="M0.9,1.6 L0.9,1.1 Q1.4,0.45 1.9,1.1 L1.9,1.6" />
    <T x={2.9} y={1.1} s={0.78} c="is-dim">lock owner</T>
    <Box x={2.9} y={1.5} w={5.0} h={1.9} c={owner ? "is-lock" : "is-empty"} />
    {owner ? <Node id={owner} x={5.4} y={2.45} r={0.78} s={0.8} moved={moved(owner)} /> : <T x={5.4} y={2.72} s={0.8} anchor="middle" c="is-dim">free</T>}
    {stage.took && <T x={2.9} y={4.25} s={0.78} c="is-amber">{stage.took} took 7</T>}
    <T x={10.2} y={1.1} s={0.78} c="is-amber">queue</T>
    <Cell x={10.2} y={1.6} w={2.2} text={stage.queue[0] ?? ""} c={hasItem ? "is-shared" : "is-empty"} tc="is-amber" />
    <Cell x={12.6} y={1.6} w={2.2} text={stage.queue[1] ?? ""} c={stage.queue.length > 1 ? "is-shared" : "is-empty"} tc="is-amber" />
    <T x={10.2} y={4.0} s={0.78} c={hasItem ? "is-amber" : "is-rose"}>{hasItem ? "has an item: yes" : "has an item: no"}</T>
    {stage.notify && <g><Wire pts={[[3.1, ZY], [9.9, ZY]]} q={[6.5, 4.55]} c="is-cream" /><T x={6.5} y={5.2} s={0.8} anchor="middle" c="is-cream">notify()</T></g>}
    {Object.entries(ZONES).map(([zone, z]) => {
      const here = inZone(zone);
      return <g key={zone}>
        <Box x={z.x} y={ZY} w={z.w} h={ZH} c="is-frame" />
        <T x={z.x + 0.35} y={ZY + 1.0} s={0.8} bold c="is-ink">{z.t1}</T>
        <T x={z.x + 0.35} y={ZY + 2.15} s={0.78} c="is-dim">{z.t2}</T>
        {here.map((id, k) => <Node key={id} id={id} x={z.x + (z.w * (k + 1)) / (here.length + 1)} y={TOKEN_Y} r={0.78} s={0.8} moved={moved(id)} />)}
      </g>;
    })}
  </Drawing>;
}

/* ---------- §5 lab: resource-allocation graph for two workers and two locks ---------- */

const POS = { A: [3.2, 4.4], B: [16.8, 10.8], L1: [3.2, 10.8], L2: [16.8, 4.4] };

export function AllocationGraph({ state, cycle }) {
  const edges = [];
  for (const [lock, owner] of Object.entries(state.owners)) if (owner) edges.push({ from: lock, to: owner, kind: "holds", worker: owner, lock });
  for (const [id, worker] of Object.entries(state.workers)) if (worker.waiting) edges.push({ from: id, to: worker.waiting, kind: "requests", worker: id, lock: worker.waiting });
  const plan = id => `${id}: ${state.workers[id].needs.join(", then ")}`;
  const ends = (a, b) => {
    const [x1, y1] = POS[a], [x2, y2] = POS[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    // A lock's shackle sits on its top side, so an edge arriving from above stops at the shackle.
    const ga = a.startsWith("L") && uy < -0.7 ? 2.25 : 1.3, gb = b.startsWith("L") && uy > 0.7 ? 2.25 : 1.3;
    return [[x1 + ux * ga, y1 + uy * ga], [x2 - ux * gb, y2 - uy * gb]];
  };
  const labelAt = ({ worker, lock }) => {
    const pair = worker + lock;
    if (pair === "AL2") return { x: 10, y: 3.75, anchor: "middle" };
    if (pair === "AL1") return { x: 3.95, y: 7.85, anchor: "start" };
    if (pair === "BL2") return { x: 16.05, y: 7.85, anchor: "end" };
    return { x: 10, y: 12.25, anchor: "middle" };
  };
  const text = e => e.kind === "holds" ? `${e.lock} held by ${e.worker}` : `${e.worker} waits for ${e.lock}`;
  return <Drawing w={20} h={14.2} visual="thread-allocation-graph" label={`Resource-allocation graph. ${edges.map(text).join("; ") || "No lock is held and nobody waits"}.${cycle ? " The edges form the cycle A, L2, B, L1, back to A: deadlock." : ""}`}>
    <T x={0.4} y={1.55} s={0.8} c="is-a">{plan("A")}</T>
    <T x={19.6} y={13.75} s={0.8} anchor="end" c="is-b">{plan("B")}</T>
    {edges.map(e => { const [p, q] = ends(e.from, e.to), l = labelAt(e); return <g key={e.from + e.to}>
      <Wire pts={[p, q]} c={cycle ? "is-rose" : tone(e.worker)} dash={e.kind === "requests"} />
      <T x={l.x} y={l.y} s={0.8} anchor={l.anchor} c={cycle ? "is-rose" : tone(e.worker)}>{text(e)}</T>
    </g>; })}
    <Node id="A" x={POS.A[0]} y={POS.A[1]} cycle={cycle} />
    <Node id="B" x={POS.B[0]} y={POS.B[1]} cycle={cycle} />
    <LockNode name="L1" x={POS.L1[0]} y={POS.L1[1]} cycle={cycle} />
    <LockNode name="L2" x={POS.L2[0]} y={POS.L2[1]} cycle={cycle} />
  </Drawing>;
}

/* ---------- §5: ordered acquisition on a ranked axis ---------- */

export function LockOrderFigure() {
  return <figure className="thd-figure" data-visual="thread-lock-order">
    <Drawing w={20} h={15.7} visual="thread-lock-order" label="Both workers take L1 before L2. L2 has rank 2 and sits above L1, rank 1. A holds L1 and waits for L2. B holds nothing and waits for L1. Every request arrow points up to a higher rank than anything its worker holds, so no arrow returns down and no cycle can close.">
      <T x={0.4} y={0.95} s={0.8} c="is-ink">both workers: L1 before L2</T>
      <LockNode name="L2" x={10.5} y={3.6} />
      <T x={12.2} y={3.92} s={0.8} c="is-cream">rank 2</T>
      <LockNode name="L1" x={10.5} y={10.0} />
      <T x={12.2} y={10.32} s={0.8} c="is-cream">rank 1</T>
      <Wire pts={[[9.25, 9.4], [5.5, 7.4]]} c="is-a" />
      <Wire pts={[[5.5, 6.0], [9.2, 4.3]]} c="is-a" dash />
      <Wire pts={[[15.5, 12.3], [11.8, 10.7]]} c="is-b" dash />
      <Node id="A" x={4.4} y={6.7} />
      <T x={0.6} y={9.05} s={0.8} c="is-a">holds L1</T>
      <T x={0.6} y={10.2} s={0.8} c="is-a">waits for L2</T>
      <Node id="B" x={16.6} y={12.9} />
      <T x={19.6} y={15.3} s={0.8} anchor="end" c="is-b">holds nothing, waits for L1</T>
    </Drawing>
  </figure>;
}

/* ---------- §5 checkpoint answer: a one-slot pool waiting on itself ---------- */

export function PoolDeadlockFigure() {
  return <figure className="thd-figure" data-visual="thread-pool-deadlock">
    <Drawing w={20} h={9.9} visual="thread-pool-deadlock" label="A pool with one worker slot. The outer task holds the slot and waits for the inner task's result; the inner task waits for the slot. The three arrows form a cycle.">
      <LockNode name="slot" x={10} y={2.4} side={2.6} cycle />
      <T x={11.8} y={1.75} s={0.78} c="is-dim">the pool's 1 slot</T>
      <Wire pts={[[8.7, 3.1], [4.85, 5.6]]} c="is-rose" />
      <T x={6.3} y={3.35} s={0.8} anchor="end" c="is-rose">held by outer</T>
      <Wire pts={[[4.95, 6.7], [15.05, 6.7]]} c="is-rose" dash />
      <T x={10} y={9.35} s={0.8} anchor="middle" c="is-rose">outer waits for inner's result</T>
      <Wire pts={[[15.2, 5.6], [11.35, 3.1]]} c="is-rose" dash />
      <T x={13.0} y={3.35} s={0.8} c="is-rose">inner needs it</T>
      <Node id="O" label="outer" x={3.5} y={6.7} r={1.4} s={0.8} c="is-a" tc="is-a" cycle />
      <Node id="I" label="inner" x={16.5} y={6.7} r={1.4} s={0.8} c="is-b" tc="is-b" cycle />
    </Drawing>
  </figure>;
}

/* ---------- §7 practice introduction: a bounded queue pipeline ---------- */

export function PipelineFigure() {
  return <figure className="thd-figure" data-visual="thread-pipeline">
    <Drawing w={20} h={14.2} visual="thread-pipeline" label="The main thread puts indexed records into a work queue of capacity 2, waiting when it is full. Workers W1 and W2 get records, call task_done after each one, and put outcomes into a results queue. The main thread joins the workers at the end.">
      <Box x={4} y={0.4} w={12} h={1.6} c="is-lock" />
      <T x={10} y={1.48} s={0.8} anchor="middle" c="is-cream">main thread (producer)</T>
      <Wire pts={[[10, 2.0], [10, 3.7]]} c="is-amber" />
      <T x={10.6} y={3.1} s={0.78} c="is-amber">put: waits when full</T>
      <Wire pts={[[4, 1.2], [0.8, 1.2], [0.8, 9.0]]} c="is-cream" dash />
      <T x={1.1} y={3.1} s={0.78} c="is-cream">join</T>
      <Box x={1.5} y={3.7} w={17} h={2.9} c="is-heap" />
      <T x={2.0} y={4.6} s={0.78} c="is-amber">work queue · capacity 2</T>
      <Cell x={6.2} y={5.0} w={3.8} h={1.25} text="(3, -3)" s={0.8} c="is-shared" tc="is-amber" />
      <Cell x={10.2} y={5.0} w={3.8} h={1.25} text="STOP" s={0.8} c="is-shared" tc="is-amber" />
      <Wire pts={[[3.4, 6.6], [3.4, 9.0]]} c="is-a" />
      <T x={4.0} y={7.65} s={0.78} c="is-a">get</T>
      <T x={4.0} y={8.75} s={0.78} c="is-a">task_done</T>
      <Wire pts={[[16.6, 6.6], [16.6, 9.0]]} c="is-b" />
      <T x={16.0} y={7.65} s={0.78} anchor="end" c="is-b">get</T>
      <T x={16.0} y={8.75} s={0.78} anchor="end" c="is-b">task_done</T>
      <Box x={0.4} y={9.0} w={6} h={1.6} c="is-a" />
      <T x={3.4} y={10.08} s={0.8} anchor="middle" bold c="is-a">worker W1</T>
      <Box x={13.6} y={9.0} w={6} h={1.6} c="is-b" />
      <T x={16.6} y={10.08} s={0.8} anchor="middle" bold c="is-b">worker W2</T>
      <Wire pts={[[3.4, 10.6], [6.6, 12.4]]} c="is-a" />
      <Wire pts={[[16.6, 10.6], [13.4, 12.4]]} c="is-b" />
      <Box x={6} y={12.4} w={8} h={1.6} c="is-heap" />
      <T x={10} y={13.48} s={0.8} anchor="middle" c="is-amber">results queue</T>
    </Drawing>
  </figure>;
}
