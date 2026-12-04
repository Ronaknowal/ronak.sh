import { useState } from "react";
import { Investigation, Stepper } from "./LessonInvestigation.jsx";
import { stagingTrace, branchTrace, remoteTrace, conflictVersions, conflictTrace } from "../../data/git-foundations-model";
import { GitAreas, GitScene, tagWidth } from "./git-drawing.jsx";
import { GitRemotePicture, stagingAreas } from "./GitFigures.jsx";

export function GitStagingLab() {
  const [step, setStep] = useState(0), [restage, setRestage] = useState(false);
  const trace = stagingTrace(restage), state = trace[step];
  const { areas, links } = stagingAreas(state.versions, state.status);
  const marked = areas.map(a => ({ ...a, changed: a.id === state.changed }));
  return <Investigation id="git-staging" kicker="Staging" title="Does committing save the file you are looking at?">
    <div className="gitd gitd-lab">
      <GitAreas label={`report.txt: working tree version ${state.versions[2]}, index version ${state.versions[1]}, HEAD commit version ${state.versions[0]}.`} areas={marked} links={links} active={state.op ? [state.op] : []} />
      <div className="nt-controls"><label>Before committing<select value={String(restage)} onChange={e => { setRestage(e.target.value === "true"); setStep(0); }}><option value="false">Inspect without staging again</option><option value="true">Stage version 3 again</option></select></label></div>
      <Stepper step={step} count={trace.length} setStep={setStep} />
      <p className="nt-feedback" aria-live="polite"><code>{state.command}</code>: {state.note} Short status: <code>{state.status === "  " ? "nothing (clean)" : state.status.replace(/ /g, " ") + " report.txt"}</code>.</p>
    </div>
  </Investigation>;
}

const BR = { A: [5.5, 10], B: [12, 7.4], C: [12, 12.6], M: [17.4, 10] };
export function branchScene(state) {
  const checked = state[state.head];
  const items = [{ t: "text", x: 0.3, y: 0.9, text: "arrows point to each commit's parent", cls: "is-small is-sans" }];
  for (const n of state.nodes) {
    const [x, y] = BR[n.id];
    items.push({ t: "commit", id: n.id, x, y, tone: n.id === checked ? "a" : undefined });
    for (const p of n.parents) items.push({ t: "edge", key: n.id + ">" + p, from: n.id, to: p, kind: "parent" });
  }
  const place = (name, above) => {
    const target = state[name];
    if (!target) return;
    const [x, y] = BR[target];
    const ty = above ? y - 3 : y + 3;
    items.push({ t: "tag", id: "tag-" + name, x, y: ty, text: name, tone: state.head === name ? "named" : "branch" });
    items.push({ t: "edge", key: "ref-" + name, from: "tag-" + name, to: target, kind: "ref" });
    if (state.head === name) {
      items.push({ t: "tag", id: "HEAD", x, y: above ? ty - 2.3 : ty + 2.3, text: "HEAD", tone: "head" });
      items.push({ t: "edge", key: "head-ref", from: "HEAD", to: "tag-" + name, kind: "head", gapB: 0.1 });
    }
  };
  place("feature", true);
  place("main", false);
  return { w: 19, h: 19, items };
}

export function GitBranchLab() {
  const [step, setStep] = useState(0), [diverged, setDiverged] = useState(false);
  const trace = branchTrace(diverged), state = trace[step];
  const checked = state[state.head], files = state.nodes.find(n => n.id === checked).files;
  const scene = branchScene(state);
  return <Investigation id="git-branches" kicker="Branches" title="Why can one merge just move a branch name?">
    <div className="gitd gitd-lab">
      <GitScene label={`${state.nodes.length} commits. main points to ${state.main}; feature ${state.feature ? "points to " + state.feature : "does not exist yet"}; HEAD names ${state.head}, so ${checked} is checked out.`} w={scene.w} h={scene.h} items={scene.items} />
      <div className="nt-controls"><label>Main branch activity<select value={String(diverged)} onChange={e => { setDiverged(e.target.value === "true"); setStep(0); }}><option value="false">Main stays at A</option><option value="true">Main makes its own commit C</option></select></label></div>
      <Stepper step={step} count={trace.length} setStep={setStep} />
      <p className="nt-feedback" aria-live="polite"><code>{state.command}</code>: {state.note} Files in the checked‑out commit {checked}: {files.join(", ")}.</p>
    </div>
  </Investigation>;
}

export function GitRemoteLab() {
  const [step, setStep] = useState(0), [localChange, setLocalChange] = useState(false);
  const trace = remoteTrace(localChange), state = trace[step];
  return <Investigation id="git-remotes" kicker="Remotes" title="Did fetch update your files or your knowledge?">
    <div className="gitd gitd-lab">
      <GitRemotePicture state={state} step={step} localChange={localChange} />
      <div className="nt-controls"><label>Your local work<select value={String(localChange)} onChange={e => { setLocalChange(e.target.value === "true"); setStep(0); }}><option value="false">No new local commit</option><option value="true">Commit a local note as C</option></select></label></div>
      <Stepper step={step} count={trace.length} setStep={setStep} />
      <p className="nt-feedback" aria-live="polite"><code>{state.command}</code>: {state.note}</p>
    </div>
  </Investigation>;
}

export function conflictScene(state, step) {
  if (step === 0) {
    const headX = 2.4 + tagWidth("main") / 2 + 0.9 + tagWidth("HEAD") / 2;
    return { w: 19, h: 13.4, items: [
      { t: "box", id: "base", x: 0.2, y: 5.2, w: 4.6, title: "base", lines: [conflictVersions.base], tone: "a" },
      { t: "tag", id: "tag-main", x: 2.4, y: 2.2, text: "main", tone: "named" }, { t: "edge", key: "ref-m", from: "tag-main", to: "base", kind: "ref" },
      { t: "tag", id: "HEAD", x: headX, y: 2.2, text: "HEAD", tone: "head" }, { t: "edge", key: "head", from: "HEAD", to: "tag-main", kind: "head", gapB: 0.1 },
      { t: "text", x: 6.6, y: 6.9, text: "no branch commits yet", cls: "is-small is-sans" },
    ] };
  }
  const items = [
    { t: "box", id: "base", x: 0.2, y: 5.2, w: 4.6, title: "base", lines: [conflictVersions.base] },
    { t: "box", id: "ours", x: 6.6, y: 2.7, w: 8.6, title: "ours (main)", lines: [conflictVersions.ours], tone: state.committed ? undefined : "a" },
    { t: "box", id: "theirs", x: 6.6, y: 7.7, w: 8.6, title: "theirs (feature)", lines: [conflictVersions.theirs] },
    { t: "edge", key: "o>b", from: "ours", to: "base" },
    { t: "edge", key: "t>b", from: "theirs", to: "base" },
    { t: "tag", id: "tag-feature", x: 10.9, y: 12.6, text: "feature" },
    { t: "edge", key: "ref-f", from: "tag-feature", to: "theirs", kind: "ref" },
  ];
  if (state.committed) {
    items.push({ t: "commit", id: "M", x: 17.4, y: 6.64, tone: "a" },
      { t: "edge", key: "m>o", from: "M", to: "ours" }, { t: "edge", key: "m>t", from: "M", to: "theirs" },
      { t: "tag", id: "tag-main", x: 17.4, y: 9.54, text: "main", tone: "named" }, { t: "edge", key: "ref-m", from: "tag-main", to: "M", kind: "ref" },
      { t: "tag", id: "HEAD", x: 17.4, y: 11.84, text: "HEAD", tone: "head" }, { t: "edge", key: "head", from: "HEAD", to: "tag-main", kind: "head", gapB: 0.1 });
  } else {
    const mainX = 10.9 + tagWidth("main") / 2 + 0.9 + tagWidth("HEAD") / 2;
    items.push({ t: "tag", id: "tag-main", x: 10.9, y: 0.75, text: "main", tone: "named" }, { t: "edge", key: "ref-m", from: "tag-main", to: "ours", kind: "ref" },
      { t: "tag", id: "HEAD", x: mainX, y: 0.75, text: "HEAD", tone: "head" }, { t: "edge", key: "head", from: "HEAD", to: "tag-main", kind: "head", gapB: 0.1 });
  }
  return { w: 19, h: 13.4, items };
}

const markerLine = line => /^(<<<<<<<|=======|>>>>>>>)/.test(line);
export function GitConflictLab() {
  const [step, setStep] = useState(0), [resolution, setResolution] = useState("combined");
  const trace = conflictTrace(resolution), state = trace[step];
  const scene = conflictScene(state, step);
  const changed = [[], ["tree", "index"], ["tree"], ["index"], ["repo"]][step];
  const indexBody = state.unmerged
    ? <ul className="gitd-stages"><li><span>1 base</span> {conflictVersions.base}</li><li><span>2 ours</span> {conflictVersions.ours}</li><li><span>3 theirs</span> {conflictVersions.theirs}</li></ul>
    : <ul className="gitd-stages"><li><span>0</span> {state.working}</li></ul>;
  const areas = [
    { id: "tree", name: "Working tree", sub: "title.txt on disk", body: <pre className="gitd-pre">{state.working.split("\n").map((line, i) => <span key={i} className={markerLine(line) ? "is-marker" : undefined}>{line}{"\n"}</span>)}</pre> },
    { id: "index", name: "Index", sub: state.unmerged ? "three unmerged stages" : "one ordinary entry", body: indexBody },
    { id: "repo", name: "HEAD commit", sub: "what main records", body: <span className="gitd-file">{state.committed ? "merge commit M, two parents" : step === 0 ? "base" : "ours (main); merge not committed"}</span> },
  ].map(a => ({ ...a, changed: changed.includes(a.id) }));
  const links = [{ ops: [{ id: "add", dir: "fwd", text: "git add" }] }, { ops: [{ id: "commit", dir: "fwd", text: "git commit" }] }];
  return <Investigation id="git-conflict" kicker="Conflicts" title="Can a successful resolution still lose the intended meaning?">
    <div className="gitd gitd-lab">
      <GitScene label={step === 0 ? "Commit history: one base commit “Report”; main points to it." : `Commit history: base “Report”; ours on main “Report by model”; theirs on feature “Report by region”.${state.committed ? " Merge commit M has both as parents." : ""}`} w={scene.w} h={scene.h} items={scene.items} />
      <GitAreas label={`title.txt during the merge, step ${step + 1}.`} areas={areas} links={links} active={step === 3 ? ["add"] : step === 4 ? ["commit"] : []} />
      <div className="nt-controls"><label>Chosen resolution<select value={resolution} onChange={e => { setResolution(e.target.value); setStep(0); }}><option value="combined">Describe model and region</option><option value="ours">Keep only the model wording</option></select></label></div>
      <Stepper step={step} count={trace.length} setStep={setStep} />
      <p className="nt-feedback" aria-live="polite"><code>{state.phase}</code>: {state.note}</p>
    </div>
  </Investigation>;
}
