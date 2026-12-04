import { useId, useMemo, useState } from "react";
import { linuxPathEntries, linuxPathPresets, resolveLinuxPath } from "../../data/linux-path-model";
import "./linux-drawing.css";

function DirectoryBranch({ path, current, shell, visited }) {
  const entry = linuxPathEntries.find(item => item.path === path);
  const children = linuxPathEntries.filter(item => item.parent === path);
  return <li>
    <div className={`lx-node${current === path ? " is-current" : ""}${visited.has(path) ? " is-visited" : ""}`}>
      <span className="lx-node-name">{entry.name}{entry.kind === "directory" && path !== "/" ? "/" : ""}</span>
      {entry.kind === "file" && <span className="lx-kind">file</span>}
      {shell === path && <span className="lx-tag-shell">shell is here</span>}
      {current === path && <span className="lx-tag-lookup">← lookup</span>}
    </div>
    {children.length > 0 && <ul>{children.map(child => <DirectoryBranch key={child.path} path={child.path} current={current} shell={shell} visited={visited} />)}</ul>}
  </li>;
}

export default function LinuxPathLab() {
  const uid = useId();
  const [choice, setChoice] = useState(linuxPathPresets[0]);
  const [cursor, setCursor] = useState(null);
  const resolution = useMemo(() => resolveLinuxPath(choice), [choice]);
  const last = resolution.steps.length - 1;
  const activeStep = cursor === null ? last : Math.min(cursor, last);
  const step = resolution.steps[activeStep];
  const visited = new Set(resolution.steps.slice(0, activeStep + 1).map(item => item.location));
  const update = patch => { setChoice(previous => ({ ...previous, ...patch, id: "custom" })); setCursor(null); };
  const applyPreset = preset => { setChoice(preset); setCursor(null); };
  const quotedPath = `'${choice.path.replaceAll("'", "'\\''")}'`;

  return <section className="lx-lab" data-live-exploration data-lx-lab="path" aria-label="Where does this path go?">
    <div className="lx-tree" role="group" aria-label="The fixed filesystem tree">
      <ul><DirectoryBranch path="/" current={step?.location} shell={step?.cwd || choice.cwd} visited={visited} /></ul>
    </div>
    <div className="lx-controls">
      <label>Shell starts in<select value={choice.cwd} onChange={event => update({ cwd: event.target.value })}>
        {linuxPathEntries.filter(entry => entry.kind === "directory").map(entry => <option key={entry.path}>{entry.path}</option>)}
      </select></label>
      <label className="lx-grow">Path<input value={choice.path} maxLength={160} onChange={event => update({ path: event.target.value })} spellCheck="false" autoComplete="off" aria-describedby={`${uid}-path-note`} /></label>
      <label>Operation<select value={choice.operation} onChange={event => update({ operation: event.target.value })}>
        <option value="cd">cd: enter it</option><option value="locate">look it up only</option>
      </select></label>
    </div>
    <p className="lx-sr-only" id={`${uid}-path-note`}>Type a path without shell quotes; a space stays inside the one path.</p>
    <div className="lx-examples"><span>Examples:</span>{linuxPathPresets.map(preset => <button key={preset.id} type="button" aria-pressed={choice.id === preset.id} onClick={() => applyPreset(preset)}>{preset.label}</button>)}</div>
    <p className="lx-command">{choice.operation === "cd" ? "Modelled command: " : "Path looked up: "}<code>{choice.operation === "cd" ? `cd -- ${quotedPath}` : quotedPath}</code></p>
    <ol className="lx-segments" aria-label="Path components">
      {resolution.absolute && <li className={activeStep === 0 ? "is-active" : "is-done"}>/<span className="lx-sr-only"> (start at the root)</span></li>}
      {resolution.segments.map((segment, index) => <li key={`${index}-${segment}`} className={step?.segmentIndex === index ? "is-active" : step && step.segmentIndex > index ? "is-done" : ""} aria-current={step?.segmentIndex === index ? "step" : undefined}>{segment}</li>)}
      {!choice.path && <li>(empty path)</li>}
    </ol>
    <p className={`lx-step${step?.kind === "error" ? " is-error" : ""}`} role="status" aria-live="polite" aria-atomic="true">
      <span className="lx-step-count">Step {activeStep + 1} of {resolution.steps.length}{resolution.absolute ? " · absolute path" : " · relative path"}. </span>
      <strong>{step.title}.</strong> {step.explanation}
    </p>
    <div className="lx-controls">
      <button type="button" disabled={activeStep === 0} onClick={() => setCursor(activeStep - 1)}>Back</button>
      <button type="button" disabled={activeStep === last} onClick={() => setCursor(activeStep + 1)}>Next step</button>
      <button type="button" disabled={activeStep === 0} onClick={() => setCursor(0)}>First step</button>
    </div>
  </section>;
}
