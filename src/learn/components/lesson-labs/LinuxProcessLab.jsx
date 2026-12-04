import { useState } from "react";
import { processActions, transitionProcess } from "../../data/linux-process-model";
import { Arrow, Drawing, Markers, useMarkers, useNarrow } from "./LinuxFigures.jsx";
import "./linux-drawing.css";

const stateText = {
  ready: "Not started",
  running: "Running: alive and not stopped",
  stopped: "Stopped: still exists, PID kept",
  exited: "Terminated by SIGTERM: status available",
  collected: "Reaped: status 143 collected",
};

// Wide layout: stopped sits beside running; the other states run down the left.
const wide = {
  W: 360, H: 336, nodeH: 36, ty: 15, sy: 30,
  nodes: {
    ready: { x: 0, y: 28, w: 150, title: "not started", sub: ["no child yet"] },
    running: { x: 0, y: 104, w: 150, title: "running", sub: ["alive, not stopped"] },
    stopped: { x: 210, y: 104, w: 150, title: "stopped (T)", sub: ["TERM waits for CONT"] },
    exited: { x: 0, y: 206, w: 200, title: "terminated", sub: ["status not yet collected"] },
    collected: { x: 0, y: 298, w: 200, title: "reaped", sub: ["wait returned 143"] },
  },
  edges: {
    start: { d: "M60,64 L60,102", label: "sleep 60 &", lx: 70, ly: 88 },
    stop: { d: "M150,118 L208,118", label: "SIGSTOP · Ctrl-Z", lx: 180, ly: 98, anchor: "middle" },
    resume: { d: "M210,134 L152,134", label: "SIGCONT · fg · bg", lx: 180, ly: 160, anchor: "middle" },
    terminate: { d: "M60,140 L60,204", label: "SIGTERM (or INT, KILL)", lx: 70, ly: 180 },
    wait: { d: "M60,242 L60,296", label: "wait \"$pid\"", lx: 70, ly: 274 },
  },
  header: [[0, 14]],
  notes: [["until a parent waits,", 210, 226], ["the kernel keeps it", 210, 242], ["as a zombie", 210, 258]],
};

// Narrow layout: one column. Stop and continue form a loop between running and stopped;
// terminate runs down the left gutter from running to terminated.
const narrowLayout = {
  W: 260, H: 440, nodeH: 40, ty: 16, sy: 32,
  nodes: {
    ready: { x: 28, y: 44, w: 232, title: "not started", sub: ["no child yet"] },
    running: { x: 28, y: 124, w: 232, title: "running", sub: ["alive, not stopped"] },
    stopped: { x: 28, y: 222, w: 232, title: "stopped (T)", sub: ["TERM waits for CONT"] },
    exited: { x: 28, y: 302, w: 232, h: 56, title: "terminated", sub: ["status not yet collected", "a zombie until a parent waits"] },
    collected: { x: 28, y: 398, w: 232, title: "reaped", sub: ["wait returned 143"] },
  },
  edges: {
    start: { d: "M86,84 L86,122", label: "sleep 60 &", lx: 96, ly: 108 },
    stop: { d: "M86,164 L86,220", label: "SIGSTOP · Ctrl-Z", lx: 96, ly: 184 },
    resume: { d: "M236,222 L236,166", label: "SIGCONT · fg · bg", lx: 226, ly: 208, anchor: "end" },
    terminate: { d: "M28,144 L12,144 L12,330 L26,330", label: "SIGTERM (or INT, KILL)", lx: 36, ly: 288 },
    wait: { d: "M86,358 L86,396", label: "wait \"$pid\"", lx: 96, ly: 382 },
  },
  header: [[0, 14, "child"], [0, 32, "parent"]],
  notes: [],
};

function StateDiagram({ state, last, layout }) {
  const ids = useMarkers();
  const { W, H, nodes, edges } = layout;
  return <Drawing W={W} H={H} label={`State diagram of the child sleep 60, PID 4201, whose parent is bash, PID 4200. States: not started, running, stopped, terminated with status not yet collected, and reaped. Edges: sleep 60 & starts it; SIGSTOP or Ctrl-Z stops it; SIGCONT, fg or bg continues it; SIGTERM, SIGINT or SIGKILL terminates it; wait collects its status. A TERM sent while it is stopped waits until it is continued. Current state: ${stateText[state]}.${last ? ` Last action: ${processActions[last].label}.` : ""}`}>
    <Markers ids={ids} />
    {layout.header.length === 1
      ? <text className="lx-t-s" x="0" y="14">child <tspan className="lx-t-b">sleep 60</tspan> · PID 4201 · parent bash · PID 4200</text>
      : <>
        <text className="lx-t-s" x="0" y="14">child <tspan className="lx-t-b">sleep 60</tspan> · PID 4201</text>
        <text className="lx-t-s" x="0" y="32">parent bash · PID 4200</text>
      </>}
    {Object.entries(edges).map(([key, edge]) => <g key={key}>
      <Arrow ids={ids} tone={last === key ? "a" : "n"} d={edge.d} />
      <text className={`lx-t-s${last === key ? " lx-t-amber" : ""}`} x={edge.lx} y={edge.ly} textAnchor={edge.anchor || "start"}>{edge.label}</text>
    </g>)}
    {Object.entries(nodes).map(([key, node]) => <g key={key} className={`lx-box${state === key ? " is-active" : key === "ready" ? " is-unused" : ""}`}>
      <rect x={node.x} y={node.y} width={node.w} height={node.h || layout.nodeH} rx="5" />
      <text className={`lx-t-h${state === key ? " lx-t-amber" : ""}`} x={node.x + 10} y={node.y + layout.ty}>{node.title}</text>
      {node.sub.map((line, i) => <text key={line} className="lx-t-s" x={node.x + 10} y={node.y + layout.sy + i * 16}>{line}</text>)}
    </g>)}
    {layout.notes.map(([line, x, y]) => <text key={line} className="lx-t-s lx-t-dim" x={x} y={y}>{line}</text>)}
  </Drawing>;
}

export default function LinuxProcessLab() {
  const [state, setState] = useState("ready");
  const [last, setLast] = useState(null);
  const [ref, narrow] = useNarrow();
  function act(action) {
    setState(previous => transitionProcess(previous, action));
    setLast(action);
  }
  const action = last ? processActions[last] : null;
  return <section className="lx-lab" data-live-exploration data-lx-lab="process" aria-label="Paused is not finished" ref={ref}>
    <StateDiagram state={state} last={last} layout={narrow ? narrowLayout : wide} />
    <div className="lx-controls">
      {Object.entries(processActions).map(([key, item]) => <button key={key} type="button" disabled={!item.from.includes(state)} onClick={() => act(key)}>{item.label}</button>)}
      <button type="button" disabled={state === "ready"} onClick={() => { setState("ready"); setLast(null); }}>Reset</button>
    </div>
    <p className="lx-readout" aria-live="polite" aria-atomic="true"><strong>{stateText[state]}.</strong> {action
      ? <>Command: <code>{action.command.replace("\n", "; ").split(" ").map((token, i) => <span key={i} className="lx-nowrap">{i ? " " : ""}{token}</span>)}</code>. {action.note}</>
      : "Start the child: the shell launches sleep 60 in the background and keeps accepting commands."}{state === "stopped" ? " End child is unavailable here: a TERM sent now would wait until the child is continued." : ""}</p>
  </section>;
}
