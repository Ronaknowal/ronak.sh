import { GitAreas, GitScene, tagWidth } from "./git-drawing.jsx";


const statusCell = letter => letter === " " ? " " : letter;

export function stagingAreas(versions, status) {
  return {
    areas: [
      { id: "tree", name: "Working tree", sub: "files on disk", body: <><span className="gitd-file">report.txt</span><span className="gitd-version">version {versions[2]}</span></> },
      { id: "index", name: "Index", sub: "the proposed next commit", body: <><span className="gitd-file">:report.txt</span><span className="gitd-version">version {versions[1]}</span></> },
      { id: "repo", name: "HEAD commit", sub: "last commit on main", body: <><span className="gitd-file">HEAD:report.txt</span><span className="gitd-version">version {versions[0]}</span></> },
    ],
    links: [
      { ops: [{ id: "add", dir: "fwd", text: "git add" }, { id: "restore", dir: "back", text: "git restore" }], status: { value: statusCell(status[1]), label: "2nd status letter: tree vs index" } },
      { ops: [{ id: "commit", dir: "fwd", text: "git commit" }, { id: "restore-staged", dir: "back", text: "git restore --staged" }], status: { value: statusCell(status[0]), label: "1st status letter: index vs HEAD" } },
    ],
  };
}

const headBeside = (x, name) => x + tagWidth(name) / 2 + 0.9 + tagWidth("HEAD") / 2;

// Section 1: two commits, their trees and blobs, and the references that name them.
export function GitCommitObjectsFigure() {
  const items = [
    { t: "box", id: "A", x: 0.2, y: 2.9, w: 8, title: "commit A", lines: ["tree t1", "parent none", "author Ada", "“Add report”"] },
    { t: "box", id: "B", x: 11.2, y: 2.9, w: 8, title: "commit B", lines: ["tree t2", "parent A", "author Ada", "“Add units note”"], tone: "a" },
    { t: "edge", key: "B>A", from: "B", to: "A" },
    { t: "text", x: 9.7, y: 5.45, text: "parent", anchor: "middle", cls: "is-small" },
    { t: "tag", id: "main", x: 15.2, y: 0.9, text: "main", tone: "named" },
    { t: "tag", id: "HEAD", x: 15.2 - (headBeside(15.2, "main") - 15.2), y: 0.9, text: "HEAD", tone: "head" },
    { t: "edge", key: "main>B", from: "main", to: "B", kind: "ref" },
    { t: "edge", key: "HEAD>main", from: "HEAD", to: "main", kind: "head", gapB: 0.1 },
    { t: "box", id: "t1", x: 1.2, y: 10.7, w: 6, title: "tree t1", lines: [] },
    { t: "box", id: "t2", x: 12.2, y: 10.7, w: 6, title: "tree t2", lines: [] },
    { t: "edge", key: "A>t1", from: "A", to: "t1" },
    { t: "edge", key: "B>t2", from: "B", to: "t2" },
    { t: "box", id: "r1", x: 5.6, y: 15.4, w: 6.4, title: "blob r1", lines: ["version 1"], tone: "v" },
    { t: "box", id: "n1", x: 12.9, y: 15.4, w: 6.4, title: "blob n1", lines: ["units: ms"], tone: "v" },
    { t: "edge", key: "t1>r1", from: "t1", to: "r1", kind: "entry" },
    { t: "edge", key: "t2>r1", from: "t2", to: "r1", kind: "entry" },
    { t: "edge", key: "t2>n1", from: "t2", to: "n1", kind: "entry" },
    { t: "text", x: 5.4, y: 14.5, text: "report.txt", anchor: "end", cls: "is-small is-violet" },
    { t: "text", x: 12, y: 13.4, text: "report.txt", anchor: "end", cls: "is-small is-violet" },
    { t: "text", x: 16.1, y: 14.1, text: "note.txt", cls: "is-small is-violet" },
  ];
  return <figure className="gitd" data-visual="git-commit-objects">
    <GitScene label="Commit B names tree t2 and parent A. Commit A names tree t1. Tree t1 maps report.txt to blob r1. Tree t2 maps report.txt to the same blob r1 and note.txt to blob n1. The branch main points to B, and HEAD points to main." w={19.5} h={18.4} items={items} />
  </figure>;
}

// Section 1 and section 3: the three places, before the lab animates them.
export function GitThreeAreasFigure() {
  const { areas, links } = stagingAreas([1, 1, 2], " M");
  return <figure className="gitd" data-visual="git-three-areas">
    <GitAreas label="report.txt after an edit: working tree version 2, index version 1, HEAD commit version 1. Status letters: first blank, second M." areas={areas.map(a => ({ ...a, changed: a.id === "tree" }))} links={links} />
  </figure>;
}

// Section 4: which places each undo tool changes.
const LAYERS = [
  ["git restore --staged -- path", [null, "copied from HEAD", null]],
  ["git restore -- path", [["copied from the index; unstaged edits lost", true], null, null]],
  ["git reset --soft A", [null, null, "branch moves to A"]],
  ["git reset A (--mixed)", [null, "set to A", "branch moves to A"]],
  ["git reset --hard A", [["set to A; tracked edits lost", true], "set to A", "branch moves to A"]],
  ["git revert B", ["updated to B′", "updated to B′", "new commit B′ added"]],
];
const AREAS = ["Working tree", "Index", "Branch and HEAD"];
const keepOptions = text => text.split(" ").flatMap((word, i) => [i ? " " : null, <span key={i} className="gitd-nowrap">{word}</span>]);
export function GitUndoLayersFigure() {
  return <figure className="gitd" data-visual="git-undo-layers">
    <div className="gitd-layers-wrap">
      <div className="gitd-layers" role="table" aria-label="Which places each undo tool changes">
        <div className="gitd-layer gitd-layer--head" role="row"><span role="columnheader">Tool</span>{AREAS.map(a => <span role="columnheader" key={a}>{a}</span>)}</div>
        {LAYERS.map(([tool, cells]) => <div className="gitd-layer" role="row" key={tool}>
          <code className="gitd-layer__tool" role="rowheader">{keepOptions(tool)}</code>
          {cells.map((cell, i) => {
            const [text, danger] = Array.isArray(cell) ? cell : [cell, false];
            return <span key={i} role="cell" className={["gitd-layer__cell", `gitd-layer__cell--${i}`, text && "is-changed", danger && "is-danger"].filter(Boolean).join(" ")}><span className="gitd-layer__area">{AREAS[i]}: </span>{text || "unchanged"}</span>;
          })}
        </div>)}
      </div>
    </div>
  </figure>;
}

export function GitRevertResetFigure() {
  const items = [
    { t: "text", x: 0.3, y: 0.9, text: "after git revert B", cls: "is-sans" },
    { t: "commit", id: "A1", text: "A", x: 3, y: 3.2 },
    { t: "commit", id: "B1", text: "B", x: 7.5, y: 3.2 },
    { t: "commit", id: "R1", text: "B′", x: 12, y: 3.2, tone: "a" },
    { t: "edge", key: "B1>A1", from: "B1", to: "A1" }, { t: "edge", key: "R1>B1", from: "R1", to: "B1" },
    { t: "tag", id: "main1", x: 12, y: 6.1, text: "main", tone: "named" }, { t: "edge", key: "m1", from: "main1", to: "R1", kind: "ref" },
    { t: "tag", id: "HEAD1", x: headBeside(12, "main"), y: 6.1, text: "HEAD", tone: "head" }, { t: "edge", key: "h1", from: "HEAD1", to: "main1", kind: "head", gapB: 0.1 },
    { t: "text", x: 0.3, y: 8.3, text: "after git reset --hard A", cls: "is-sans" },
    { t: "commit", id: "A2", text: "A", x: 3, y: 10.6, tone: "a" },
    { t: "commit", id: "B2", text: "B", x: 7.5, y: 10.6, dashed: true },
    { t: "edge", key: "B2>A2", from: "B2", to: "A2", dashed: true, muted: true },
    { t: "text", x: 8.9, y: 10.85, text: "unreachable: reflog only", cls: "is-small" },
    { t: "tag", id: "main2", x: 3, y: 13.5, text: "main", tone: "named" }, { t: "edge", key: "m2", from: "main2", to: "A2", kind: "ref" },
    { t: "tag", id: "HEAD2", x: headBeside(3, "main"), y: 13.5, text: "HEAD", tone: "head" }, { t: "edge", key: "h2", from: "HEAD2", to: "main2", kind: "head", gapB: 0.1 },
  ];
  return <figure className="gitd" data-visual="git-revert-reset">
    <GitScene label="Upper graph, after git revert B: A, B and a new commit B′ whose parent is B; main and HEAD point to B′. Lower graph, after git reset --hard A: main and HEAD point to A, and B is drawn dashed because no branch reaches it." w={19} h={14.4} items={items} />
  </figure>;
}

// Section 11: bisect over six commits whose value file reads 10, 11, 12, 99, 99, 99.
const BX = i => 3 + i * 2.9;
export function GitBisectFigure() {
  const values = [10, 11, 12, 99, 99, 99];
  const items = values.map((v, i) => ({ t: "commit", id: "c" + i, text: String(v), x: BX(i), y: 2.4, r: 0.95, tone: i === 3 ? "a" : undefined, ring: i === 3 }));
  for (let i = 1; i < 6; i++) items.push({ t: "edge", key: "e" + i, from: "c" + i, to: "c" + (i - 1) });
  items.push({ t: "tag", id: "good", x: BX(0), y: 5, text: "known-good" }, { t: "edge", key: "g", from: "good", to: "c0", kind: "ref" },
    { t: "tag", id: "bad", x: 16.3, y: 5, text: "known-bad" }, { t: "edge", key: "b", from: "bad", to: "c5", kind: "ref" });
  const rounds = [[1, 5, 2, "round 1 tests 12: good"], [3, 5, 4, "round 2 tests 99: bad"], [3, 4, 3, "round 3 tests 99: bad"]];
  rounds.forEach(([lo, hi, tested, text], r) => {
    const y = 7.6 + r * 2.6, x0 = BX(lo) - 0.9, x1 = BX(hi) + 0.9;
    items.push({ t: "line", key: "br" + r, points: [[x0, y - 0.35], [x0, y], [x1, y], [x1, y - 0.35]] },
      { t: "commit", id: "m" + r, text: "", x: BX(tested), y, r: 0.38, tone: "a" },
      { t: "text", key: "rt" + r, x: 0.3, y: y + 1.05, text, cls: "is-small" });
  });
  items.push({ t: "text", x: 0.3, y: 15.7, text: "first bad: the first 99", cls: "is-amber" });
  return <figure className="gitd" data-visual="git-bisect">
    <GitScene label="Six commits with values 10, 11, 12, 99, 99, 99; known-good tags the first and known-bad the last. Round 1 tests the third commit (12, good), round 2 the fifth (99, bad), round 3 the fourth (99, bad), so the fourth commit is the first bad one." w={19} h={16.4} items={items} />
  </figure>;
}

// Section 10: upstream, your fork and your local clone.
export function GitForkFigure() {
  const items = [
    { t: "box", id: "up", x: 0.2, y: 1.6, w: 7.6, title: "upstream repo", lines: ["on GitHub", "branch main"], tone: "b" },
    { t: "box", id: "fork", x: 11.6, y: 1.6, w: 7.6, title: "your fork", lines: ["on GitHub", "explain-units"], tone: "b" },
    { t: "box", id: "local", x: 5, y: 11, w: 9.4, title: "your local clone", lines: ["origin = your fork", "upstream = upstream"] },
    { t: "arrow", key: "fork", points: [[7.95, 2.8], [11.45, 2.8]], kind: "op" },
    { t: "text", x: 9.7, y: 2.3, text: "fork", anchor: "middle", cls: "is-small" },
    { t: "arrow", key: "pr", points: [[11.45, 4.6], [7.95, 4.6]], kind: "head" },
    { t: "text", x: 9.7, y: 5.5, text: "pull", anchor: "middle", cls: "is-small is-amber" },
    { t: "text", x: 9.7, y: 6.5, text: "request", anchor: "middle", cls: "is-small is-amber" },
    { t: "arrow", key: "clone", points: [[14.6, 5.7], [12.6, 10.85]], kind: "parent" },
    { t: "text", x: 12.8, y: 8.3, text: "clone", anchor: "end", cls: "is-small" },
    { t: "arrow", key: "push", points: [[13.4, 10.85], [16.2, 5.7]], kind: "parent" },
    { t: "text", x: 15.4, y: 8.3, text: "push", cls: "is-small" },
    { t: "arrow", key: "fetch", points: [[4.4, 5.7], [6.6, 10.85]], kind: "remote" },
    { t: "text", x: 4.9, y: 8.5, text: "fetch", anchor: "end", cls: "is-small is-blue" },
    { t: "text", x: 0.3, y: 16.4, text: "pull request:", cls: "is-small" },
    { t: "text", x: 0.3, y: 17.3, text: "fork:explain-units → upstream:main", cls: "is-small" },
  ];
  return <figure className="gitd" data-visual="git-fork-pr">
    <GitScene label="Three repositories. Upstream and your fork are on GitHub; your local clone is on your computer. Fork copies upstream to your fork. Clone copies your fork to your computer, where it is called origin; upstream is a second remote. You push explain-units to your fork, fetch from upstream, and open a pull request from fork:explain-units to upstream:main." w={19.4} h={17.8} items={items} />
  </figure>;
}

// Section 9 lab: the shared repository above, your clone below.
const UP = { A: [4, 3.6], B: [10, 3.6] }, LO = { A: [4, 15.4], B: [10.5, 13.6], C: [10.5, 17.2] };
export function GitRemotePicture({ state, step, localChange }) {
  const items = [
    { t: "region", x: 0.1, y: 0.2, w: 19, h: 7.3, label: "Shared repository (origin)", tone: "b" },
    { t: "region", x: 0.1, y: 9.2, w: 19, h: 13.4, label: "Your clone" },
    { t: "commit", id: "uA", text: "A", x: UP.A[0], y: UP.A[1], tone: "b" },
  ];
  if (state.shared === "B") items.push({ t: "commit", id: "uB", text: "B", x: UP.B[0], y: UP.B[1], tone: "b" }, { t: "edge", key: "uB>uA", from: "uB", to: "uA" },
    { t: "text", x: 11.5, y: 3.9, text: "colleague's push", cls: "is-small" });
  const [sx, sy] = UP[state.shared];
  items.push({ t: "tag", id: "u-main", x: sx, y: sy + 2.9, text: "main" }, { t: "edge", key: "u-main", from: "u-main", to: "u" + state.shared, kind: "ref" });
  items.push({ t: "arrow", key: "fetch", points: [[18.3, 5.6], [18.3, 11.2]], kind: "remote", active: step === 3, muted: step < 3 });
  items.push({ t: "text", x: 17.8, y: 8.6, text: "git fetch", anchor: "end", cls: step === 3 ? "is-small is-hot" : "is-small is-blue" });
  const lower = ["A"];
  if (state.tracking === "B") lower.push("B");
  if (localChange && step >= 2) lower.push("C");
  for (const id of lower) {
    const [x, y] = LO[id];
    items.push({ t: "commit", id: "l" + id, text: id, x, y, tone: state.local === id ? "a" : undefined });
    if (id !== "A") items.push({ t: "edge", key: "l" + id + ">A", from: "l" + id, to: "lA" });
  }
  const [tx, ty] = LO[state.tracking];
  items.push({ t: "tag", id: "l-origin", x: tx, y: ty - 2.9, text: "origin/main", tone: "remote", active: step === 3 }, { t: "edge", key: "l-origin", from: "l-origin", to: "l" + state.tracking, kind: "remote" });
  const [mx, my] = LO[state.local], mainY = my + 2.9;
  items.push({ t: "tag", id: "l-main", x: mx, y: mainY, text: "main", tone: "named", active: step === 4 && !localChange }, { t: "edge", key: "l-main", from: "l-main", to: "l" + state.local, kind: "ref" },
    { t: "tag", id: "l-HEAD", x: headBeside(mx, "main"), y: mainY, text: "HEAD", tone: "head" }, { t: "edge", key: "l-HEAD", from: "l-HEAD", to: "l-main", kind: "head", gapB: 0.1 },
    { t: "text", x: 0.6, y: mainY + 1.75, text: `working file: ${state.working}`, cls: step === 4 && !localChange ? "is-small is-hot" : "is-small" });
  if (step === 4 && localChange) items.push({ t: "text", x: 12, y: 13.9, text: "--ff-only refused", cls: "is-small is-amber" });
  return <figure className="gitd" data-visual="git-repository-boundary">
    <GitScene label={`Shared repository: main points to ${state.shared}. Your clone: origin/main points to ${state.tracking}; main points to ${state.local} and HEAD names main; working file ${state.working}.`} w={19.2} h={22.8} items={items} />
  </figure>;
}
