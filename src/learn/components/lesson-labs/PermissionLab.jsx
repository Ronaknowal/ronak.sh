import { useState } from "react";
import { permissionModel } from "../../data/system-lesson-models";
import { initialPathPermissions, pathPermissionModel } from "../../data/linux-permission-model";
import { Arrow, Drawing, Markers, StopMark, useMarkers } from "./LinuxFigures.jsx";
import "./linux-drawing.css";

const letters = ["r", "w", "x"];
const values = [4, 2, 1];

/** Three bit cells r w x; an absent bit shows a dash. */
function Bits({ x, y, digit, size = 24 }) {
  return <g>{letters.map((letter, i) => {
    const on = Boolean(digit & values[i]);
    return <g key={letter} className={`lx-cell ${on ? "is-on" : "is-off"}`}><rect x={x + i * (size + 2)} y={y} width={size} height={size} /><text x={x + i * (size + 2) + size / 2} y={y + size / 2 + 5} textAnchor="middle">{on ? letter : "-"}</text></g>;
  })}</g>;
}

function PathDrawing({ access }) {
  const ids = useMarkers();
  const top = 28;
  const rowY = i => top + i * 62;
  const states = { ancestors: access.gates.ancestors, directory: access.gates.directory, file: access.gates.file };
  const nodes = [
    { name: "/", state: "passed", note: "search allowed" },
    { name: "project/", state: "passed", note: "search allowed" },
    { name: "data/", state: states.directory, digit: access.directoryGroupDigit },
    { name: "run.csv", state: states.file, digit: access.fileGroupDigit },
  ];
  const statusText = { passed: "passed", blocked: "blocked here", "not-reached": "not reached" };
  const statusClass = { passed: "lx-t-amber", blocked: "lx-t-stop", "not-reached": "lx-t-dim" };
  const label = `cat /project/data/run.csv. The kernel searches / and /project, both allowed. Directory data has group bits ${letters.map((l, i) => access.directoryGroupDigit & values[i] ? l : "-").join("")}: ${access.gates.directory === "passed" ? "search passes" : "search is denied, so the lookup stops at data"}. File run.csv has group bits ${letters.map((l, i) => access.fileGroupDigit & values[i] ? l : "-").join("")}: ${access.gates.file === "not-reached" ? "its read bit is never checked" : access.gates.file === "passed" ? "read passes" : "read is denied"}.`;
  return <Drawing W={340} H={rowY(3) + 40} label={label}>
    <Markers ids={ids} />
    <text className="lx-t-s" x="0" y="14">group bits used for you</text>
    {nodes.map((node, i) => {
      const y = rowY(i);
      const tone = node.state === "blocked" ? " is-blocked" : node.state === "not-reached" ? " is-unused" : i === 3 || (i === 2 && node.state === "passed" && states.file === "not-reached") ? " is-active" : "";
      return <g key={node.name}>
        <g className={`lx-box${tone}`}><rect x="0" y={y} width="118" height="36" rx="4" /></g>
        <text x="12" y={y + 23}>{node.name}</text>
        {node.digit === undefined ? <text className="lx-t-s" x="140" y={y + 23}>{node.note}</text> : <Bits x={140} y={y + 6} digit={node.digit} />}
        <text className={`lx-t-s ${statusClass[node.state]}`} x="340" y={y + 23} textAnchor="end">{statusText[node.state]}</text>
      </g>;
    })}
    {[0, 1, 2].map(i => {
      const y0 = rowY(i) + 36, y1 = rowY(i + 1);
      const reached = i < 2 || states.directory === "passed";
      const need = i === 2 ? "needs x on data/" : `needs x on ${nodes[i].name}`;
      return <g key={i}>
        {reached ? <Arrow ids={ids} tone="a" d={`M50,${y0} L50,${y1 - 2}`} /> : <>
          <path className="lx-ln lx-ln--d" d={`M50,${y0} L50,${y1}`} />
          <StopMark x={50} y={(y0 + y1) / 2} />
        </>}
        <text className={`lx-t-s${reached ? "" : " lx-t-stop"}`} x="64" y={(y0 + y1) / 2 + 4}>{reached ? need : "x absent: lookup stops"}</text>
      </g>;
    })}
  </Drawing>;
}

export default function PermissionLab() {
  const [permissions, setPermissions] = useState(initialPathPermissions);
  const access = pathPermissionModel(permissions);
  const change = (name, checked) => setPermissions(current => ({ ...current, [name]: checked }));
  const outcome = access.canReadFile ? "Both checks pass: cat prints the file."
    : access.blockedAt === "directory-search" ? "The lookup stops at data/: without its x bit the kernel cannot find run.csv, so the file's own r bit is never checked."
    : "The path is reachable, but run.csv has no r bit for the group, so reading fails at the file.";
  return <section className="lx-lab" data-live-exploration data-lx-lab="permission-path" aria-label="Which check stops cat?">
    <PathDrawing access={access} />
    <div className="lx-checks" role="group" aria-label="Group permission bits">
      <label><input type="checkbox" checked={permissions.directoryRead} onChange={event => change("directoryRead", event.target.checked)} /><span><code>r</code> on data/ (list names)</span></label>
      <label><input type="checkbox" checked={permissions.directorySearch} onChange={event => change("directorySearch", event.target.checked)} /><span><code>x</code> on data/ (look up a name)</span></label>
      <label><input type="checkbox" checked={permissions.fileRead} onChange={event => change("fileRead", event.target.checked)} /><span><code>r</code> on run.csv (read bytes)</span></label>
    </div>
    <div className="lx-outputs" aria-live="polite" aria-atomic="true">
      <div><span>List the names in data/</span><output className={access.canListNames ? "" : "is-denied"}>{access.canListNames ? "run.csv" : "Permission denied"}</output></div>
      <div><span>cat /project/data/run.csv</span><output className={access.canReadFile ? "" : "is-denied"}>{access.canReadFile ? "latency_ms\n10\n20" : "Permission denied"}</output></div>
    </div>
    <p className="lx-readout">{outcome}</p>
  </section>;
}

export function PermissionModeLab() {
  const [mode, setMode] = useState("640");
  const [subject, setSubject] = useState("owner");
  const [kind, setKind] = useState("file");
  const rows = permissionModel(mode, subject, kind === "directory");
  const classes = [["owner", "owner"], ["group", "group"], ["other", "other"]];
  const label = `Mode ${mode}: ${classes.map(([key, name], i) => `${name} digit ${mode[i]}, ${letters.map((l, j) => Number(mode[i]) & values[j] ? l : "-").join("")}`).join("; ")}. The ${subject} class is the one used.`;
  return <section className="lx-lab" data-live-exploration data-lx-lab="permission-mode" aria-label="Which digit applies, and what does it allow?">
    <Drawing W={340} H={122} label={label}>
      {classes.map(([key, name], i) => {
        const x = i * 116;
        const on = subject === key;
        return <g key={key}>
          <g className={`lx-box${on ? " is-active" : " is-unused"}`}><rect x={x} y="0" width="108" height="118" rx="4" /></g>
          <text className={`lx-t-h${on ? " lx-t-amber" : ""}`} x={x + 54} y="22" textAnchor="middle">{name}</text>
          <text className={on ? "lx-t-amber" : "lx-t-dim"} x={x + 54} y="50" textAnchor="middle">digit {mode[i]}</text>
          <Bits x={x + 15} y={62} digit={Number(mode[i])} />
          <text className={`lx-t-s${on ? " lx-t-amber" : " lx-t-dim"}`} x={x + 54} y="108" textAnchor="middle">{on ? "used for you" : "not used"}</text>
        </g>;
      })}
    </Drawing>
    <div className="lx-controls">
      <label>Mode<select value={mode} onChange={event => setMode(event.target.value)}>{["600", "640", "700", "750", "755", "047"].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>You are<select value={subject} onChange={event => setSubject(event.target.value)}><option value="owner">the owner</option><option value="group">in the group, not owner</option><option value="other">anyone else</option></select></label>
      <label>Object<select value={kind} onChange={event => setKind(event.target.value)}><option value="file">a regular file</option><option value="directory">a directory</option></select></label>
    </div>
    <ul className="lx-oplist" aria-live="polite" aria-atomic="true">
      {rows.map(([name, allowed, note]) => <li key={name} className={allowed ? "is-yes" : "is-no"}><b>{allowed ? "yes" : "no"}</b><span>{name}<small>{note.replace(/(\w)-(\w)/g, "$1‑$2").replace(/\//g, "/​")}</small></span></li>)}
    </ul>
  </section>;
}
