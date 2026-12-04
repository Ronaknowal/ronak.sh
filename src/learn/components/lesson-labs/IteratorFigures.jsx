import { useId } from "react";
import { countdownCode, teeSource } from "../../data/iterator-models.js";
import "./iterators.css";

// Drawing vocabulary for the iterators lesson.
// Names are small boxes and objects are framed boxes; an arrow from a name means "refers to".
// Cursor A is amber, cursor B is blue-grey with a dashed outline. Amber also marks the step that
// is happening now; grey dashes mark finished, discarded or unread things.

export const curve = (x1, y1, x2, y2) => {
  const my = (y1 + y2) / 2;
  return `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`;
};

export function useMarkers() {
  const id = useId().replace(/:/g, "");
  return { n: `itg-mn-${id}`, a: `itg-ma-${id}`, b: `itg-mb-${id}`, d: `itg-md-${id}` };
}

export function Markers({ ids }) {
  return <defs>{["n", "a", "b", "d"].map(key =>
    <marker key={key} id={ids[key]} viewBox="0 0 8 8" markerWidth="8" markerHeight="8" refX="7.5" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" className={`itg-head itg-head--${key}`} /></marker>)}</defs>;
}

export function Arrow({ ids, d, tone = "n", dashed = false }) {
  return <path d={d} className={`itg-ln itg-ln--${tone}${dashed ? " itg-dash" : ""}`} markerEnd={`url(#${ids[tone]})`} />;
}

export function NameBox({ x, y, name, w = 60, tone = "n" }) {
  return <g className={`itg-name itg-name--${tone}`}><rect x={x} y={y} width={w} height="30" rx="4" /><text x={x + w / 2} y={y + 20} textAnchor="middle">{name}</text></g>;
}

// Width in em so that 14-unit labels render near 0.9 em of the prose, capped by the column.
export function Drawing({ W, H, label, children }) {
  return <svg className="itg-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ "--itg-w": `${(W / 15.5).toFixed(2)}em` }}>{children}</svg>;
}

// Section 2: what a for loop does with iter and next.
export function ForLoopFigure() {
  const ids = useMarkers();
  const node = (y, h, small, code) => <g className="itg-node"><rect x="76" y={y} width="220" height={h} rx="6" />{small && <text className="itg-t-s" x="86" y={y + 16}>{small}</text>}<text x="186" y={y + (small ? 34 : 22)} textAnchor="middle">{code}</text></g>;
  return <figure className="itg-fig" data-itg-figure="for-loop">
    <Drawing W={340} H={240} label="for value in readings: first calls iter(readings) once to get a cursor. Then it repeats: next(cursor) gives an item, the item is assigned to value, and the loop body runs, after which the loop asks next again. When next raises StopIteration the loop ends.">
      <Markers ids={ids} />
      {node(4, 34, null, "cursor = iter(readings)")}
      <text className="itg-t-s" x="303" y="26">once</text>
      <Arrow ids={ids} d="M186,38 L186,62" />
      {node(64, 34, null, "value = next(cursor)")}
      <Arrow ids={ids} d="M186,98 L186,124" /><text className="itg-t-s" x="194" y="116">an item</text>
      {node(126, 44, "loop body", "print(value)")}
      <Arrow ids={ids} tone="a" d="M76,148 L38,148 L38,81 L74,81" /><text className="itg-t-s itg-t-amber" x="43" y="118">again</text>
      <Arrow ids={ids} d="M296,81 L320,81 L320,215 L298,215" /><text className="itg-t-s" x="314" y="190" textAnchor="end">StopIteration</text>
      <g className="itg-node itg-node--end"><rect x="76" y="198" width="220" height="34" rx="6" /><text x="186" y="220" textAnchor="middle">leave the loop</text></g>
    </Drawing>
  </figure>;
}

// Section 2 lab drawing: one list, one or two cursors, and the names that refer to them.
export function CursorOwnershipMap({ state, shared }) {
  const ids = useMarkers();
  const items = [...state.values, "END"], cell = 60, x0 = 170 - (items.length * cell) / 2;
  const cellX = i => x0 + i * cell + cell / 2;
  const cursors = shared ? [{ key: "a", label: "list iterator A", x: 100, pos: state.positions[0] }]
    : [{ key: "a", label: "list iterator A", x: 10, pos: state.positions[0] }, { key: "b", label: "list iterator B", x: 190, pos: state.positions[1] }];
  const same = !shared && state.positions[0] === state.positions[1];
  const label = `${shared ? "a and b both refer to one list iterator" : "a refers to list iterator A and b to list iterator B"} over values [${state.values.join(", ")}]. ${cursors.map(c => `${c.label}: ${c.pos < state.values.length ? `next index ${c.pos}, value ${state.values[c.pos]}` : "exhausted"}`).join(". ")}.`;
  return <Drawing W={340} H={252} label={label}>
    <Markers ids={ids} />
    <text className="itg-t-s" x={x0} y="14">values: one list, never changed</text>
    {items.map((value, i) => {
      const end = i === state.values.length;
      return <g key={i} className={end ? "itg-cell itg-cell--end" : "itg-cell"}><rect x={x0 + i * cell + 3} y="22" width={cell - 6} height="50" rx="3" /><text x={cellX(i)} y="46" textAnchor="middle">{value}</text><text className="itg-t-s" x={cellX(i)} y="64" textAnchor="middle">{end ? "end" : `index ${i}`}</text></g>;
    })}
    {cursors.map((c, i) => {
      const tone = c.key === "a" ? "a" : "b", tx = cellX(Math.min(c.pos, state.values.length)) + (same ? (i ? 8 : -8) : 0);
      return <g key={c.key} className={`itg-cursor itg-cursor--${tone}`}>
        <rect x={c.x} y="126" width="140" height="50" rx="6" />
        <text className="itg-t-s" x={c.x + 70} y="144" textAnchor="middle">{c.label}</text>
        <text x={c.x + 70} y="165" textAnchor="middle">{c.pos < state.values.length ? `next index ${c.pos}` : "exhausted"}</text>
        <Arrow ids={ids} tone={tone} dashed={tone === "b"} d={curve(c.x + 70, 125, tx, 75)} />
      </g>;
    })}
    {(shared ? [["a", 60, 150], ["b", 220, 190]] : [["a", 50, 80], ["b", 230, 260]]).map(([name, x, target]) =>
      <g key={name}><NameBox x={x} y={216} name={name} />
        <Arrow ids={ids} d={curve(x + 30, 215, target, 179)} /></g>)}
  </Drawing>;
}

// Section 3 lab drawing: the caller, the generator object with its code, marker, locals and state.
export function GeneratorFrameDrawing({ state }) {
  const ids = useMarkers();
  const lineY = n => 166 + n * 22;
  const tag = { CREATED: "itg-tag", SUSPENDED: "itg-tag is-live", CLOSED: "itg-tag is-closed" }[state.status];
  const received = [...state.output, ...state.returned];
  const label = `Caller ran ${state.call}. ${state.request ? `It sent ${state.request} to the generator, which answered: ${state.reply}.` : `It got back a ${state.reply}.`} Received so far: ${received.join(", ") || "nothing"}. The generator is ${state.status}${state.line && !state.ranFinally ? `, paused on line ${state.line}` : ""}. ${state.locals ? `Locals: ${Object.entries(state.locals).map(([k, v]) => `${k} = ${v}`).join(", ")}.` : "Its frame has been discarded."} Printed: ${state.printed.join(", ") || "nothing"}.`;
  return <Drawing W={340} H={446} label={label}>
    <Markers ids={ids} />
    <text className="itg-t-s" x="0" y="13">caller</text>
    <g className="itg-frame"><rect x="0" y="20" width="340" height="56" rx="6" /></g>
    <text className="itg-t-s" x="10" y="38">this call</text>
    <text className="itg-t-amber" x="10" y="62">{state.call}</text>
    <text className="itg-t-s" x="190" y="38">received</text>
    {received.length ? received.map((v, i) => <g key={i} className={v === "END" ? "itg-cell itg-cell--end" : "itg-cell"}><rect x={190 + i * 36} y="44" width="34" height="24" rx="2" /><text x={207 + i * 36} y="61" textAnchor="middle">{v}</text></g>)
      : <text className="itg-t-s itg-t-dim" x="190" y="61">nothing yet</text>}
    {state.request
      ? <><Arrow ids={ids} tone="a" d="M90,78 L90,134" /><text className="itg-t-s itg-t-amber" x="98" y={state.injected ? 104 : 110}>{state.request}</text>{state.injected && <text className="itg-t-s itg-t-amber" x="98" y="122">raises GeneratorExit</text>}</>
      : <path className="itg-ln itg-ln--d" d="M90,78 L90,134" />}
    <Arrow ids={ids} tone={state.request ? "n" : "a"} d="M270,134 L270,78" />
    <text className="itg-t-s" x="262" y="96" textAnchor="end">{state.reply}</text>
    <g className={state.status === "CLOSED" ? "itg-frame is-closed" : "itg-frame is-live"}><rect x="0" y="136" width="340" height="276" rx="6" /></g>
    <text className="itg-t-s" x="10" y="156">generator object stream</text>
    <g className={tag}><rect x="236" y="143" width="96" height="20" rx="10" /><text x="284" y="157" textAnchor="middle">{state.status}</text></g>
    <rect className="itg-region" x="32" y={lineY(3) - 15} width="302" height={6 * 22} rx="3" />
    <text className="itg-t-s itg-t-region" x="328" y={lineY(3)} textAnchor="end">try / finally</text>
    {countdownCode.map((code, i) => {
      const n = i + 1, here = state.line === n && state.locals, ran = state.ranFinally && n === 8, raised = state.injected && n === 5;
      return <g key={n} className={here ? "itg-line is-here" : ran ? "itg-line is-ran" : raised ? "itg-line is-raised" : "itg-line"}>
        {(here || ran || raised) && <rect x="34" y={lineY(n) - 15} width="298" height="21" rx="2" />}
        <text className="itg-t-s itg-t-num" x="22" y={lineY(n)} textAnchor="middle">{n}</text>
        <text className="itg-t-code" x="40" y={lineY(n)}>{code}</text>
      </g>;
    })}
    {state.locals && state.line && <path className="itg-marker" d={`M5,${lineY(state.line) - 11} L15,${lineY(state.line) - 5} L5,${lineY(state.line) + 1} Z`} />}
    {state.status === "CREATED" && <><path className="itg-marker is-waiting" d={`M5,${lineY(1) - 11} L15,${lineY(1) - 5} L5,${lineY(1) + 1} Z`} /><text className="itg-t-s itg-t-dim" x="328" y={lineY(1)} textAnchor="end">not started</text></>}
    {state.injected && <text className="itg-t-s itg-t-amber" x="328" y={lineY(5)} textAnchor="end">raised here</text>}
    {state.ranFinally && <text className="itg-t-s itg-t-amber" x="328" y={lineY(8)} textAnchor="end">ran last</text>}
    {state.skipped && <text className="itg-t-s itg-t-dim" x="328" y={lineY(7)} textAnchor="end">never entered</text>}
    <path className="itg-rule" d="M10,356 L330,356" />
    <text className="itg-t-s" x="10" y="374">frame locals</text>
    {state.locals ? <>
      <text x="10" y="398">{`start = ${state.locals.start}`}</text>
      {"remaining" in state.locals ? <text className={state.line ? "itg-t-amber" : ""} x="150" y="398">{`remaining = ${state.locals.remaining}`}</text>
        : <text className="itg-t-s itg-t-dim" x="150" y="397">remaining: not set yet</text>}
    </> : <text className="itg-t-s itg-t-dim" x="10" y="397">frame discarded</text>}
    <text className="itg-t-s" x="0" y="438">printed</text>
    {state.printed.length ? <text className="itg-t-amber" x="62" y="438">{state.printed.join(" ")}</text> : <text className="itg-t-s itg-t-dim" x="62" y="438">nothing yet</text>}
  </Drawing>;
}

// Section 4: when the work happens, for the same two inputs.
export function EagerLazyFigure() {
  const rows = [
    { code: "eager = [...]", h: 60, eager: [["work", "work 1"], ["work", "work 2"], ["value", "list [2, 4]"]] },
    { code: "lazy = (...)", h: 44, lazy: [["note", "[1, 2] evaluated"], ["dim", "no work yet"]] },
    { code: 'print("ready")', h: 28 },
    { code: "next(lazy)", h: 44, lazy: [["work", "work 1"], ["value", "gives 2"]] },
    { code: "list(lazy)", h: 44, lazy: [["work", "work 2"], ["value", "gives [4]"]] },
    { code: "list(lazy)", h: 44, lazy: [["dim", "no work"], ["value", "gives []"]] },
    { code: "print(eager)", h: 44, eager: [["dim", "no work"], ["value", "list [2, 4]"]] },
  ];
  let y = 30;
  const laid = rows.map(r => { const top = y; y += r.h; return { ...r, top }; });
  const lane = (items, x, top) => items.map(([kind, text], i) => {
    const ty = top + 18 + i * 17;
    return <g key={i}>{kind === "work" && <circle className="itg-dot" cx={x + 6} cy={ty - 4} r="4" />}
      <text className={kind === "value" ? "itg-t-code" : kind === "dim" ? "itg-t-s itg-t-dim" : kind === "work" ? "itg-t-s itg-t-amber" : "itg-t-s"} x={x + 16} y={ty}>{text}</text></g>;
  });
  return <figure className="itg-fig" data-itg-figure="eager-lazy">
    <Drawing W={340} H={y + 6} label="Time runs down the page. eager = [...] does work 1 and work 2 at once and stores list [2, 4]. lazy = (...) evaluates [1, 2] but does no work. Then ready is printed. next(lazy) does work 1 and gives 2. list(lazy) does work 2 and gives [4]. A second list(lazy) does no work and gives []. print(eager) does no work and reuses list [2, 4].">
      <text className="itg-t-s" x="16" y="14">program, in order</text>
      <text className="itg-t-s" x="186" y="14" textAnchor="middle">eager list</text>
      <text className="itg-t-s" x="290" y="14" textAnchor="middle">lazy generator</text>
      <path className="itg-ln itg-ln--n" d={`M5,24 L5,${y - 2}`} />
      <path className="itg-head itg-head--n" d={`M1,${y - 8} L5,${y} L9,${y - 8} Z`} />
      {laid.map((r, i) => <g key={i}>
        {i > 0 && <path className="itg-rule" d={`M14,${r.top} L340,${r.top}`} />}
        <text className="itg-t-code" x="16" y={r.top + 18}>{r.code}</text>
        {r.eager && lane(r.eager, 140, r.top)}
        {r.lazy && lane(r.lazy, 240, r.top)}
      </g>)}
    </Drawing>
  </figure>;
}

// Section 7 lab drawing: tee keeps the values the slower reader has not taken yet.
export function TeeBufferDrawing({ state }) {
  const ids = useMarkers();
  const { pos, produced, held, heldFrom } = state, n = teeSource.length;
  const cellX = k => 92 + k * 30 + 14.5;
  const target = (name, i) => {
    const p = pos[name];
    if (p >= n && produced >= n) return null;
    if (p === produced) return { x: 35 + (pos.a === pos.b ? (i ? 7 : -7) : 0), y: 106 };
    return { x: cellX(p - heldFrom) + (pos.a === pos.b ? (i ? 6 : -6) : 0), y: 92 };
  };
  const label = `The source has made ${produced} of ${n} readings. tee holds ${held.length ? held.join(", ") : "nothing"}. a has read ${pos.a}, b has read ${pos.b}.`;
  return <Drawing W={340} H={224} label={label}>
    <Markers ids={ids} />
    <g className="itg-node"><rect x="0" y="34" width="70" height="70" rx="6" /></g>
    <text className="itg-t-s" x="8" y="51">source</text>
    {produced < n ? <><text className="itg-t-s" x="8" y="74">next</text><text x="38" y="74">{teeSource[produced]}</text></> : <text className="itg-t-s" x="8" y="74">empty</text>}
    <text className="itg-t-s" x="8" y="96">{`made ${produced}/${n}`}</text>
    <Arrow ids={ids} d="M70,69 L84,69" />
    <text className="itg-t-s" x="86" y="20">tee buffer: kept for the reader behind</text>
    <g className="itg-frame"><rect x="86" y="30" width="254" height="74" rx="6" /></g>
    {held.length ? held.map((v, k) => <g key={heldFrom + k} className="itg-cell is-held"><rect x={92 + k * 30} y="42" width="29" height="44" rx="2" /><text x={cellX(k)} y="69" textAnchor="middle">{v}</text></g>)
      : <text className="itg-t-s itg-t-dim" x="100" y="72">empty: both readers are level</text>}
    {["a", "b"].map((name, i) => {
      const x = i ? 236 : 116, t = target(name, i), tone = i ? "b" : "a";
      return <g key={name}><NameBox x={x} y={170} name={name} w={50} tone={tone} />
        <text className="itg-t-s" x={x + 25} y="218" textAnchor="middle">{`read ${pos[name]}`}</text>
        {t && <Arrow ids={ids} tone={tone} dashed={tone === "b"} d={curve(x + 25, 168, t.x, t.y)} />}</g>;
    })}
  </Drawing>;
}

// Section 8: a reusable source makes a new cursor for every iter(); a cursor returns itself.
export function ReusableSourceFigure() {
  const ids = useMarkers();
  return <figure className="itg-fig" data-itg-figure="reusable-source"><div className="itg-panels">
    <div className="itg-panel"><p className="itg-state"><code>list(source)</code>, twice</p>
      <Drawing W={300} H={206} label="source refers to a CountdownSource object holding start = 3. Each iter() call on it makes a new Countdown object with remaining = 3, so each list(source) gives 3, 2, 1.">
        <Markers ids={ids} />
        <NameBox x={0} y={14} name="source" w={76} />
        <Arrow ids={ids} d="M77,29 L108,29" />
        <g className="itg-node"><rect x="110" y="4" width="188" height="50" rx="6" /><text className="itg-t-s" x="120" y="22">CountdownSource</text><text x="120" y="44">start = 3</text></g>
        <Arrow ids={ids} tone="a" d="M150,55 L76,118" />
        <Arrow ids={ids} tone="a" d="M260,55 L225,118" />
        <text className="itg-t-s itg-t-amber" x="0" y="86">a new one per iter()</text>
        {[10, 160].map(x => <g key={x} className="itg-node"><rect x={x} y="120" width="130" height="50" rx="6" /><text className="itg-t-s" x={x + 10} y="138">new Countdown</text><text x={x + 10} y="160">remaining = 3</text></g>)}
        <text className="itg-t-s" x="75" y="194" textAnchor="middle">gives 3, 2, 1</text>
        <text className="itg-t-s" x="225" y="194" textAnchor="middle">gives 3, 2, 1</text>
      </Drawing></div>
    <div className="itg-panel"><p className="itg-state"><code>list(cursor)</code>, twice</p>
      <Drawing W={300} H={206} label="cursor refers to one Countdown object. iter(cursor) returns that same object. The first list(cursor) gives [3, 2, 1] and leaves remaining = 0, so the second gives [].">
        <Markers ids={ids} />
        <NameBox x={0} y={14} name="cursor" w={76} />
        <Arrow ids={ids} d="M77,29 L108,29" />
        <g className="itg-node"><rect x="110" y="4" width="188" height="50" rx="6" /><text className="itg-t-s" x="120" y="22">one Countdown</text><text x="120" y="44">remaining = 0</text></g>
        <Arrow ids={ids} tone="a" d="M262,55 C262,100 190,100 190,58" />
        <text className="itg-t-s itg-t-amber" x="226" y="112" textAnchor="middle">iter() returns itself</text>
        <text className="itg-t-s" x="0" y="150">1st list(cursor)</text><text x="160" y="150">[3, 2, 1]</text>
        <text className="itg-t-s" x="0" y="182">2nd list(cursor)</text><text className="itg-t-amber" x="160" y="182">[]</text>
      </Drawing></div>
  </div></figure>;
}

// Section 5 lab drawing: requests go up the stages, values come down.
const STAGES = [["source", "read a line"], ["filter", "skip blank lines"], ["parse", "float(text)"], ["consumer", "consumer"]];
export function PipelineDrawing({ state }) {
  const ids = useMarkers();
  const { lines, read, active, item, received, error } = state;
  const nodeY = j => 24 + j * 80, rowY = i => 24 + i * 46;
  const current = ["source", "filter"].includes(active) ? read - 1 : -1;
  const gapLabel = g => {
    if (g === 0 && active === "filter") return { text: `"${item}"` };
    if (g === 1 && active === "filter" && item === "") return { text: "dropped", small: true };
    if (g === 1 && active === "parse") return { text: `"${item}"` };
    if (g === 2 && active === "parse" && error) return { text: "ValueError" };
    if (g === 2 && active === "consumer") return { text: Number(item).toFixed(1) };
    return null;
  };
  const label = `Source lines: ${lines.map((l, i) => `${i + 1} ${l === "" ? "blank" : l}, ${i < read ? "read" : "unread"}`).join("; ")}. Active stage: ${active === "request" ? "a request travelling up" : active === "stopped" ? "none, the consumer has stopped" : active}. Received: ${received.map(v => v.toFixed(1)).join(", ") || "nothing"}${error ? ". ValueError raised" : ""}.`;
  return <Drawing W={340} H={366} label={label}>
    <Markers ids={ids} />
    <text className="itg-t-s" x="0" y="14">source lines</text>
    <text className="itg-t-s" x="184" y="14">stages</text>
    {lines.map((l, i) => {
      const y = rowY(i), unread = i >= read;
      return <g key={i} className={i === current ? "itg-srow is-current" : unread ? "itg-srow is-unread" : "itg-srow"}>
        <rect x="0" y={y} width="150" height="38" rx="4" />
        <text className="itg-t-s" x="10" y={y + 24}>{i + 1}</text>
        {l === "" ? <text className="itg-t-s itg-t-dim" x="30" y={y + 24}>blank</text> : <text x="30" y={y + 24}>{l}</text>}
        <text className="itg-t-s" x="142" y={y + 24} textAnchor="end">{unread ? "unread" : "read"}</text>
      </g>;
    })}
    {current >= 0 && <Arrow ids={ids} tone="a" d={`M151,${rowY(current) + 19} C170,${rowY(current) + 19} 166,44 182,44`} />}
    {STAGES.map(([key, text], j) => {
      const on = active === key, bad = key === "parse" && error;
      return <g key={key} className={bad ? "itg-node is-error" : on ? "itg-node is-active" : "itg-node"}><rect x="184" y={nodeY(j)} width="156" height="40" rx="6" />
        <text className={key === "parse" ? "" : "itg-t-m"} x="262" y={nodeY(j) + 25} textAnchor="middle">{text}</text></g>;
    })}
    {[0, 1, 2].map(g => {
      const top = nodeY(g) + 40, bottom = nodeY(g + 1), lab = gapLabel(g), req = active === "request";
      return <g key={g}>
        <Arrow ids={ids} tone={lab && !lab.small ? "a" : "n"} d={`M220,${top + 1} L220,${bottom - 2}`} />
        <Arrow ids={ids} tone={req ? "a" : "d"} dashed d={`M322,${bottom - 1} L322,${top + 2}`} />
        {req && <text className="itg-t-s itg-t-amber" x="314" y={top + 25} textAnchor="end">next()</text>}
        {lab && <text className={lab.small ? "itg-t-s itg-t-amber" : "itg-t-amber"} x="228" y={top + 25}>{lab.text}</text>}
      </g>;
    })}
    <text className="itg-t-s" x="184" y="326">received</text>
    {received.length ? received.map((v, i) => <g key={i} className="itg-cell is-held"><rect x={184 + i * 52} y="334" width="48" height="26" rx="2" /><text x={208 + i * 52} y="352" textAnchor="middle">{v.toFixed(1)}</text></g>)
      : <text className="itg-t-s itg-t-dim" x="184" y="352">nothing yet</text>}
  </Drawing>;
}
