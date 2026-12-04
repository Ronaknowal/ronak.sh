import { useState } from "react";
import { LINUX_STREAM_ROUTES, linuxStreamModel } from "../../data/linux-stream-model";
import { Arrow, Drawing, LinuxPipelineFigure, Markers, useMarkers, useNarrow } from "./LinuxFigures.jsx";
import "./linux-drawing.css";

const basicRoutes = LINUX_STREAM_ROUTES.filter(route => !route.advanced);
const orderRoutes = LINUX_STREAM_ROUTES.filter(route => route.advanced);
const PROGRAM = "bash -c '…'";

function Port({ x, y, n, tone }) {
  return <g className={`lx-port is-${tone}`}><circle cx={x} cy={y} r="9" /><text x={x} y={y + 4} textAnchor="middle">{n}</text></g>;
}

/** Where descriptor 1 and descriptor 2 of one program end up, for one routing instruction. */
function RoutingDrawing({ model }) {
  const ids = useMarkers();
  const pipe = model.id === "pipe";
  const boxes = [
    { key: "wc -l", title: "wc -l", kind: "second process", y: 116, h: 48 },
    { key: "terminal", title: "terminal", kind: "screen", y: 186, h: 64 },
    { key: "result.txt", title: "result.txt", kind: "file", y: 266, h: 48 },
    { key: "errors.txt", title: "errors.txt", kind: "file", y: 330, h: 48 },
  ];
  const mid = key => { const box = boxes.find(item => item.key === key); return box.y + box.h / 2; };
  const terminalLines = model.terminal.map(item => ({ text: item.content.trim(), tone: item.stream === "stdout" ? "lx-t-amber" : item.stream === "stderr" ? "lx-t-blue" : "" }));
  const used = key => key === "terminal" || model.stdout === key || model.stderr === key;
  const label = `${model.summary} The program writes metric=18 on descriptor 1 and warning: tiny sample on descriptor 2.`;
  return <Drawing W={340} H={382} label={label}>
    <Markers ids={ids} />
    <g className="lx-box"><rect x="30" y="0" width="280" height="96" rx="5" /></g>
    <text className="lx-t-b" x="42" y="22">{PROGRAM}<tspan className="lx-t-s"> · one program</tspan></text>
    <Port x={30} y={50} n="1" tone="out" />
    <text x="48" y="54"><tspan className="lx-t-s">stdout </tspan><tspan className="lx-t-amber">metric=18</tspan></text>
    <Port x={310} y={78} n="2" tone="err" />
    <text x="48" y="82"><tspan className="lx-t-s">stderr </tspan><tspan className="lx-t-blue">warning: tiny sample</tspan></text>

    {boxes.map(box => {
      const on = used(box.key);
      const lines = box.key === "terminal" ? terminalLines
        : box.key === "wc -l" ? (pipe ? [{ text: "reads metric=18 on stdin (0)", tone: "lx-t-amber" }] : [])
        : model.files[box.key] ? model.files[box.key].trim().split("\n").map(text => ({ text, tone: model.stdout === box.key ? "lx-t-amber" : "lx-t-blue" })) : [];
      return <g key={box.key} className={`lx-box${on ? "" : " is-unused"}`}>
        <rect x="40" y={box.y} width="260" height={box.h} rx="4" />
        <text className="lx-t-h" x="52" y={box.y + 19}>{box.title}</text>
        <text className="lx-t-s" x="290" y={box.y + 19} textAnchor="end">{box.kind}</text>
        {lines.length ? lines.map((line, i) => <text key={i} className={line.tone} x="52" y={box.y + 38 + i * 17}>{line.text}</text>)
          : <text className="lx-t-s lx-t-dim" x="52" y={box.y + 38}>{box.key === "wc -l" ? "not started" : box.key === "terminal" ? "nothing printed" : "not created"}</text>}
      </g>;
    })}
    <Arrow ids={ids} tone="a" d={`M21,50 L12,50 L12,${mid(model.stdout)} L38,${mid(model.stdout)}`} />
    <Arrow ids={ids} tone="b" d={`M319,78 L328,78 L328,${mid(model.stderr)} L302,${mid(model.stderr)}`} />
    {pipe && <>
      <Arrow ids={ids} d="M170,164 L170,184" />
      <text className="lx-t-s" x="178" y="179">wc writes 1 on its stdout</text>
    </>}
  </Drawing>;
}

export default function LinuxStreamsLab() {
  const [routeId, setRouteId] = useState("stdout-file");
  const model = linuxStreamModel(routeId, 0);
  return <section className="lx-lab" data-live-exploration data-lx-lab="streams" aria-label="Where does each output stream go?">
    <RoutingDrawing model={model} />
    <div className="lx-controls" role="group" aria-label="Routing instruction after the program">
      {basicRoutes.map(route => <button key={route.id} type="button" aria-pressed={routeId === route.id} onClick={() => setRouteId(route.id)}>{route.label}<code>{route.suffix || "(none)"}</code></button>)}
    </div>
    <p className="lx-readout" aria-live="polite" aria-atomic="true">Command: <code>{PROGRAM}{model.suffix ? ` ${model.suffix}` : ""}</code>. {model.explanation}</p>
  </section>;
}

/** The descriptor table, step by step, for the two orders of > file and 2>&1. */
function OrderDrawing({ route }) {
  const reverse = route.id === "reverse";
  const tokens = reverse ? ["2>&1", "> combined.txt"] : ["> combined.txt", "2>&1"];
  const rows = reverse
    ? [["start", "terminal", "terminal"], ["1. " + tokens[0], "terminal", "terminal"], ["2. " + tokens[1], "combined.txt", "terminal"]]
    : [["start", "terminal", "terminal"], ["1. " + tokens[0], "combined.txt", "terminal"], ["2. " + tokens[1], "combined.txt", "combined.txt"]];
  // The step's token decides which descriptor it sets: 2>&1 sets 2, > combined.txt sets 1.
  const written = (r, c) => r > 0 && (tokens[r - 1] === "2>&1" ? c === 1 : c === 0);
  const terminal = reverse ? ["warning: tiny sample"] : [];
  const file = reverse ? ["metric=18"] : ["metric=18", "warning: tiny sample"];
  return <Drawing W={370} H={258} label={`Descriptor table for ${route.suffix}. ${rows.map(row => `${row[0]}: descriptor 1 to ${row[1]}, descriptor 2 to ${row[2]}`).join(". ")}. Result: the terminal shows ${terminal.length ? terminal.join(", ") : "nothing"}; combined.txt holds ${file.join(" then ")}.`}>
    <text className="lx-t-s" x="2" y="16">step, left to right</text>
    <text className="lx-t-b lx-t-amber" x="199" y="16" textAnchor="middle">1 stdout</text>
    <text className="lx-t-b lx-t-blue" x="309" y="16" textAnchor="middle">2 stderr</text>
    {rows.map(([name, one, two], r) => <g key={name}>
      <text x="0" y={45 + r * 34} className={r ? "lx-t-amber" : "lx-t-s"}>{name}</text>
      {[one, two].map((value, c) => <g key={c} className={`lx-cell${written(r, c) ? " is-active" : ""}`}>
        <rect x={144 + c * 112} y={26 + r * 34} width="110" height="28" />
        <text x={199 + c * 112} y={45 + r * 34} textAnchor="middle">{value}</text>
      </g>)}
    </g>)}
    <text className="lx-t-s" x="2" y="146">what each destination receives</text>
    <g className="lx-box"><rect x="0" y="156" width="364" height="38" rx="4" /></g>
    <text className="lx-t-h" x="10" y="180">terminal</text>
    {terminal.length ? <text className="lx-t-blue" x="120" y="180">{terminal[0]}</text> : <text className="lx-t-s lx-t-dim" x="120" y="180">nothing printed</text>}
    <g className="lx-box"><rect x="0" y="202" width="364" height="56" rx="4" /></g>
    <text className="lx-t-h" x="10" y="226">combined.txt</text>
    {file.map((line, i) => <text key={line} className={i ? "lx-t-blue" : "lx-t-amber"} x="120" y={226 + i * 20}>{line}</text>)}
  </Drawing>;
}

/** Narrow columns: the same descriptor table as rows of full-size text, one row per step. */
function OrderSteps({ route }) {
  const reverse = route.id === "reverse";
  const steps = reverse
    ? [["start", "terminal", "terminal", null], ["2>&1", "terminal", "terminal", 2], ["> combined.txt", "combined.txt", "terminal", 1]]
    : [["start", "terminal", "terminal", null], ["> combined.txt", "combined.txt", "terminal", 1], ["2>&1", "combined.txt", "combined.txt", 2]];
  const fd = (n, value, set) => <span className={`lx-fd${set ? " is-set" : ""}`}>fd {n} → {value}</span>;
  return <div className="lx-order-steps" role="img" aria-label={`Descriptor table for ${route.suffix}, step by step.`}>
    <ol>{steps.map(([token, one, two, set], i) => <li key={token}>
      <span className="lx-order-token">{i ? <><span className="lx-order-n">{i}.</span> <code>{token}</code></> : "start"}</span>
      <span className="lx-order-fds">{fd(1, one, set === 1)}{fd(2, two, set === 2)}</span>
    </li>)}</ol>
    <p><span className="lx-order-dest">terminal:</span> {reverse ? <code className="lx-err">warning: tiny sample</code> : <span className="lx-dim">nothing printed</span>}</p>
    <p><span className="lx-order-dest">combined.txt:</span> <code className="lx-out">metric=18</code>{reverse ? "" : <>, then <code className="lx-err">warning: tiny sample</code></>}</p>
  </div>;
}

export function LinuxRedirectOrderLab() {
  const [routeId, setRouteId] = useState("merge");
  const [ref, narrow] = useNarrow();
  const route = orderRoutes.find(item => item.id === routeId);
  return <section className="lx-lab" data-live-exploration data-lx-lab="redirect-order" aria-label="Does the order of two redirections matter?" ref={ref}>
    {narrow ? <OrderSteps route={route} /> : <OrderDrawing route={route} />}
    <div className="lx-controls" role="group" aria-label="Order of the two redirections">
      {orderRoutes.map(item => <button key={item.id} type="button" aria-pressed={routeId === item.id} onClick={() => setRouteId(item.id)}>{item.label}<code>{item.suffix}</code></button>)}
    </div>
    <p className="lx-readout" aria-live="polite" aria-atomic="true">{linuxStreamModel(routeId, 0).explanation}</p>
  </section>;
}

export function LinuxPipelineStatusLab() {
  const [fails, setFails] = useState(false);
  const [pipefail, setPipefail] = useState(false);
  const producer = fails ? 7 : 0;
  const final = pipefail && producer ? producer : 0;
  return <section className="lx-lab" data-live-exploration data-lx-lab="pipeline-status" aria-label="Which status does a pipeline report?">
    <figure className="lx-fig" style={{ margin: 0 }}><LinuxPipelineFigure variant="producer" producerStatus={producer} pipefail={pipefail} /></figure>
    <div className="lx-checks">
      <label><input type="checkbox" checked={fails} onChange={event => setFails(event.target.checked)} /><span>The program ends with <code>exit 7</code> after printing</span></label>
      <label><input type="checkbox" checked={pipefail} onChange={event => setPipefail(event.target.checked)} /><span><code>set -o pipefail</code> before the pipeline</span></label>
    </div>
    <p className="lx-readout" aria-live="polite" aria-atomic="true"><code>{"${PIPESTATUS[@]}"}</code> is <code>{producer} 0</code> and <code>$?</code> is <code>{final}</code>. {fails
      ? pipefail ? "With pipefail, the pipeline reports the last nonzero status, so the failure is visible." : "The count still arrives, and $? is wc's 0: the program's failure is hidden unless you look at PIPESTATUS."
      : "Both commands succeed, so every status is 0."}</p>
  </section>;
}
