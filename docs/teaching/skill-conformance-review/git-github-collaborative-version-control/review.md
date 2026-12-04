# Git, GitHub & Collaborative Version Control — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/git-github-collaborative-version-control.
- **Captures:** Edge persistent profile with `default_font_size` 32; computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. All four labs captured at each width. The branch lab was also captured at every step of the “Main makes its own commit C” path at 390 px. The page has **one SVG** (the branch-lab commit graph) and one `<figure>` (`GitRemotePicture`, HTML).
- **Lab sweep:** every select option of the four labs (staging ×2, branch ×2, conflict ×2, remote ×2), each stepped to the end, at 390 px. Nothing outside a lab box, and no `undefined`/`null`/`NaN`/`Infinity`. The commit-graph labels never overlap each other at any step. No console errors at any width.
- **Code:** all eleven Bash examples (`git-examples.js` ×9 and `git-practice-examples.js` ×2) were run with Git 2.48.1.windows.1 under Git Bash. Every printed output equals the page's expected output exactly.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and lab/figure files: no findings.
- **Scratch:** `scratchpad/review/b2/git/`.

## Material findings
1. [D] Three end-of-lesson checkpoints are answered by a lab state or the body (failure mode 16).
   - “Repeat the staging example but run git add again after writing version 3. What changes?” (`…control.jsx:139`). `GitStagingLab`'s select offers “Stage version 3 again”. Stepping it shows HEAD, index and working file all at 3 and status “(clean)”.
   - “In the local remote example, make a local commit before fetching the colleague's commit. Will --ff-only still work?” (`:142`). `GitRemoteLab`'s option “Commit a local note as C” steps exactly this case to the fast-forward refusal. §5 also states “A fast-forward-only update fails on divergence”.
   - “You added a credentials file to .gitignore after committing it. Is it now absent from history?” (`:145`). §8 (`:96–97`) answers it: ignore rules “do not erase tracked history or protect secrets retroactively… adding its filename to .gitignore is not remediation.”
   - Fix: change the cases rather than the wording. Examples:
     - stage, edit, then `git restore --staged` and commit: what is recorded?
     - colleague and you edit *different files*, then `pull --ff-only` versus `merge`: what history results?
     - a tracked `run.log` that should stop being tracked: which command is needed (`git rm --cached`), and what does history still contain?
2. [C] The staging lab does not draw the three areas or the transfers between them. The blueprint asks for “Three stored snapshots with transfer arrows”. The rendered lab (`staging-lab-1280.png`) has three columns, each holding a full code block with a language label, a filename (`git-file-version.txt`) and Copy/Download buttons. The value the lab is about, “version 1/2/3”, is a 12 px line at the bottom of each block. Movement between areas is one sentence of text (“No transfer”, “Edit → working file”). No arrow is drawn. Status appears as inline JSON (`"MM" report.txt`). The conflict lab repeats the pattern: base/ours/theirs and the working title are four code blocks with Copy/Download. Fix: draw the canonical three-area picture (diagram gap 1) and print each area's version as large text inside it. Draw `git add` and `git commit` as arrows that light up on their step. Show the two status columns as two labelled character cells under the arrows they compare. Use plain text, not `CodeBlock`, for lab readouts.
3. [C] The commit object, references and repositories are mostly not drawn (failure mode 3).
   - §1 describes a commit as tree + parents + metadata and a branch as a movable reference. It uses a table and prose only.
   - §5 adds an ASCII `CodeBlock` (“A -- B main”) after the branch lab.
   - `GitRemotePicture` draws two repositories as nested boxes of text (“main → A”, “origin/main → A”), with no commits at all. The question “did fetch update your files or your knowledge?” is really about two commit graphs and three reference labels.
   - The branch lab's SVG is the only true drawing. Even there, HEAD is a text line under the graph (“HEAD → main → A”), not a pointer drawn to the branch label.
   
   See diagram gaps 2–4.
4. [C] Cards, banners and green/olive (failure mode 1; theme rule).
   - All four labs use `Investigation`'s bordered panel with an uppercase 11 px eyebrow (“EDIT → CAPTURE → COMMIT”, “SNAPSHOTS STAY; REFERENCES MOVE”, “BASE + TWO CHANGES → A DECISION”, “SHARED STATE ≠ YOUR LAST FETCH”) and an h3 title.
   - Each lab has two instruction paragraphs before its control (one repeats the other) and an implementation note after it.
   - Controls sit above the drawing.
   - The commit-graph nodes are green: fill `#1a211b`, stroke `#8dab91` (`GitFoundationsLabs.jsx`, `GitBranchLab`).
   - The shared-repository box in `GitRemotePicture` is olive: `#192017` fill, `#7a8268` border (`workflow-figures.css` `.wv-remote-server`).
   - §3 and §9 open with the lab, with no lead question in the prose.
   
   Fix: remove the eyebrow, title and panel. Put one lead sentence in the prose and move the select under the drawing. Recolour the nodes and repository box with the neutral/amber palette; keep amber for the checked-out commit.
5. [E] At 32 px default text the figure and lab text does not scale. `GitRemotePicture`'s labels (“Remote-tracking reference”, “origin/main → A”, “merge --ff-only”, its caption) render at about 11–13 px beside 23 px prose (`remote-lab-1280.png`). The same is true of the lab selects and buttons (14 px), the eyebrows (11 px) and the version lines. Use rem/em sizes. The key readouts are currently the smallest text on the page.

## Diagram and illustration gaps
1. **Working tree, index and repository (§1/§3, material).** Currently a table in §1, plus the staging lab described in finding 2. Proposed drawing at the start of §3, reused inside the lab:
   - three labelled regions left to right: Working tree (files on disk), Index (proposed snapshot) and Repository (commits, HEAD);
   - arrows `git add` (tree → index), `git commit` (index → new commit), `git restore --staged` (HEAD → index) and `git restore` (index → tree);
   - the `report.txt` version number written large in each region;
   - the two status letters drawn on the index-vs-HEAD and tree-vs-index boundaries they compare.
   
   This is the canonical Pro Git picture.
2. **What a commit is (§1, material).** Currently prose. Proposed: a commit node box (message “Add units note”, author, parent ID) pointing to its tree. The tree points to blobs `report.txt` and `note.txt`. A second commit points to its parent and to a new tree, which reuses the unchanged `report.txt` blob by an arrow. Branch label `main` and `HEAD` are drawn as pointer tags. This shows “snapshot, not diff” and “branch is a reference” before any command.
3. **Branch pointers and HEAD (§5).** Keep `GitBranchLab`'s graph, but draw HEAD as a tag with an arrow to the branch label, and the branch labels as tags with arrows to commits. Then a fast-forward is visibly a tag moving, and a merge is visibly a new two-parent node. Delete the ASCII `CodeBlock` after the lab, which repeats it in text.
4. **Two repositories, three references (§9, material).** Currently text boxes. Proposed: two stacked commit graphs, Shared (upper) and Your clone (lower). Upper: A ← B with tag `main`. Lower: A (and B after fetch), with tags `origin/main` and `main`/`HEAD`, and C when “local commit” is chosen. Steps: colleague push adds B upstairs; fetch copies B down and moves only `origin/main`; `merge --ff-only` moves `main`, or is refused when C exists (draw the fork). Working file version shown beside `HEAD`. Name panels “upper/lower”, not left/right, since they stack.
5. **Choosing the undo layer (§4, material).** Currently a five-row table and prose on reset modes. Proposed: reuse the three-region drawing from gap 1 with one row per tool, shading the regions each changes:
   - `restore --staged`: index only;
   - `restore`: tree only;
   - `reset --soft`: HEAD/branch;
   - `reset --mixed`: + index;
   - `reset --hard`: + tree;
   - `revert`: adds a new commit to the graph, with nothing removed.
   
   Add a two-graph contrast: `revert` appends A–B–B′, while `reset` moves `main` back to A and leaves B unreachable (dashed, “reflog only”).
6. **Bisect (§12).** Currently `nt-flow` text boxes (“Known good: 10”, “Test a middle snapshot”, “First bad: 99”). Proposed: the six commits drawn as a row of nodes labelled with their values 10, 11, 12, 99, 99, 99, good/bad marks from the tags, and the successive halving brackets with the tested commit circled at each round, ending on the first 99.
7. **Fork, clone and pull request (§10).** Currently prose. Proposed: three repository boxes, upstream (GitHub), your fork (GitHub) and your local clone, with arrows for clone (fork → local), push (local → fork) and “pull request: fork:explain-units → upstream:main”. The remotes are labelled `origin` and `upstream`.

## Minor findings
1. [B] The bisect teaching section (“Use history as an experiment…”, `:130–138`) sits inside the “12. Practise a complete change” ending, before the checkpoints. It introduces a new mechanism (bisect, `HEAD~5`, `--allow-empty`, `bisect run`), so it belongs in the body as its own section after §11's history table. The practice should begin after it.
2. [B] Process language reaches learners:
   - “Four investigations and complete disposable examples expose the stored state” (opening);
   - “Their current verification uses Git 2.48.1.windows.1 and Git Bash; this is a tested snapshot” (`:31`);
   - “These fixtures set core.autocrlf false” (`:98`);
   - lab notes “This fixed model contains one already-tracked file…”, “Letters stand for real commit IDs…”, “This model assumes the usual origin fetch mapping…”.
3. [B] Each lab has two instruction paragraphs that say much the same thing. For example, the staging lab has “One tracked file begins at version 1…” followed by the note “Change the working file and stage it separately…”. Keep one.
4. [E] At 390 px with 32 px text, five tables scroll sideways (442–534 px against 350).
5. [B] The opening has the section index but no first-pass route. Mark §§1–6 and §9 as the core path, and §10–11 and bisect as the deeper part.
6. [D] The lab readouts are offered as downloadable files (`git-file-version.txt`, `git-base-title.txt`, `git-working-title.txt`, `git-branch-step.sh`). They are lab state, not programmes. Remove their Copy/Download controls; at step 1, downloading `git-staging-step.sh` yields only the line “Start at a committed version 1”.
7. [A] §5 says “compatible uncommitted changes can follow you” when switching. That is correct, but the condition is never explained (the changed paths are identical in both commits). Add the condition so the learner can predict the refusal.

## Verified clean
- All eleven shell examples reproduce their printed output under Git 2.48.1. The independent task's solution leaves `result.txt` at “value 1” in HEAD with ` M` status. Bisect returns the first 99 commit and restores `main`.
- Claims checked against Git documentation/behaviour:
  - `commit -a` excludes untracked files;
  - `restore` defaults (index for the worktree, HEAD for `--staged`);
  - `reset` modes, and hard reset removing obstructing untracked paths;
  - stash `-u` versus ignored files, and pop versus apply;
  - index stages 1/2/3;
  - `HEAD~5` follows first parents;
  - fetch does not touch the working tree;
  - `-u` sets the upstream for that branch only;
  - force-with-lease semantics.
- The branch-lab commit graph draws arrows from child to parent with labels clear of the lines at every step. Diverged and fast-forward paths both match native Git.
- All five blueprint outcomes are taught, and the bridge to Linux is present.
- No page overflow at any width; no console errors; no JSX comma-text defects.

## Corrections

Fixer, 2026-11-27.

Evidence (in this folder):
- `check-git-fixes.mjs` → `fix-evidence/check-git-fixes.results.json`. It runs the three new checkpoints and the bisect rounds in real repositories (Git 2.48.1.windows.1, Git Bash) and asserts the printed answers. It also checks that no checkpoint setting or answer phrase appears in the body, the figure and lab files, the shell examples, or any of the 46 reachable lab states.
- `browser-check.cjs` → `fix-evidence/browser-results.json`. It ran against a private build at 1280, 768 and 390 px with a real 32 px default font (Edge persistent profile), and at 1280 and 390 px with the ordinary 16 px default. At each layout it steps all 46 lab states (every select option, every step).
  - Lines are sampled against every label and every node except their own endpoints.
  - Labels are checked against each other and against shapes.
  - Marks must stay inside the drawing; the page must not overflow and no table may scroll sideways.
  - Labs must contain no Copy/Download control, and no literal undefined/null/NaN/Infinity.
  - Practice prose must have no raw braces or TeX.
  - The final run found 0 problems and 0 console errors at all five layouts.
- Six screenshots in `fix-evidence/`, taken at a 32 px default font: the commit-object figure, the staging lab at step 4, the branch lab's merge, the remote lab's refused fast-forward, and the conflict lab at 768 px; the undo figure at 390 px.
- `node scripts/find-jsx-comma-text.mjs` on all four changed .jsx files: no findings.

Files changed: the topic entry, `GitFigures.jsx` and `GitFoundationsLabs.jsx` (both rewritten), `git-foundations-model.js`, and the new `git-drawing.jsx` and `git-drawing.css`.
- `git-foundations-model.js` gained two fields per staging step (`op`, `changed`). Every value the native verifiers compare (versions, status, nodes, refs, working text) is unchanged.
- `GitFigures.jsx` no longer imports the shared `workflow-figures.css`.
- No shared reader file, wrapper or stylesheet was edited. `GitIndexLab.jsx` is not imported by any page and was left alone.

### Material findings
1. **Checkpoints answered by a lab or the body.** All three were replaced with new settings that no lab or body text reaches. The two lab options stay, because they teach the case before the practice.
   - Staging → two files: `config.yaml` and `notes.md` are both staged, then `notes.md` is unstaged with `git restore --staged` before the commit. The answer: the commit records rate: 2 and draft; status shows ` M notes.md`.
   - Remote → `--ff-only` with an uncommitted edit to `plot.py`. It succeeds and the edit is kept; the merge is refused if an incoming commit touched `plot.py`. No lab models uncommitted edits during a merge.
   - .gitignore → stop tracking a committed, now-ignored `metrics.csv` with `git rm --cached`. The prompt explains what that command does. Afterwards status is clean, the file is still on disk, and earlier commits still contain it.
   - The §8 secret sentence stays; no checkpoint asks it any more.
2. **Staging lab drew no areas or transfers.** It now uses a drawing (`GitAreas`) of three regions in order: Working tree, Index, HEAD commit.
   - Each region shows the path and its version as large text.
   - Between the regions are drawn arrows: `git add` and `git restore` on the left, `git commit` and `git restore --staged` on the right. The step's arrow lights up, and the region that changed is outlined.
   - Under each boundary is the status letter that compares its two sides, in a character cell with a label.
   - At narrow widths the regions stack top to bottom and the arrows turn vertical.
   - The conflict lab now has a commit-history drawing (base, ours on main, theirs on feature, then M with two parents, and the main, HEAD and feature tags). Below it is the same three-region drawing, holding the marked-up working file and the three numbered index stages (or one entry after add), with `git add` and `git commit` arrows.
   - No lab uses `CodeBlock`; readouts are plain text.
3. **Commit object, references and repositories not drawn.** See diagram gaps 2–4 below. The ASCII "A -- B main" block after the branch lab is deleted.
4. **Card chrome, green/olive.**
   - The labs use the shared `Investigation` wrapper, whose kicker and title are now visually hidden; the kickers were renamed to plain words.
   - Each lab has one lead question in the prose before it, and one walk-through paragraph after it.
   - The duplicate instruction paragraphs and the implementation notes are gone.
   - The select and stepper now sit under the drawing.
   - The green commit nodes are now neutral (#b9b2a3 on #151517), with amber for the checked-out commit. The olive shared-repository box is now a dashed blue region.
   - Colour vocabulary, stated in `git-drawing.css`: neutral is structure; amber is HEAD and what it has checked out; blue is the shared repository and origin/main; violet is file contents (blobs).
5. **Text did not scale.** Drawings are SVGs whose user unit is 1 em of the reader's text, sized inline so page-wide `svg text` rules cannot override them. HTML drawings and lab controls use em/rem.
   - With a 32 px default, the smallest drawing label is 20.4 px at 768 px and 21.8 px at 1280 px; code in readouts uses a named mono stack.
   - Still open: at 390 px with a 32 px default the reading column is only about 11 em wide. The 20–23 em graph drawings are then scaled to fit, and their smallest labels are about 10–11 px. They stay inside the column and nothing overlaps or scrolls. A legible fix would need a different, much taller composition per drawing for that one layout.

### Diagram and illustration gaps
1. **Working tree, index, repository.** A new static `GitThreeAreasFigure` in §1 shows report.txt just edited: tree 2, index 1, HEAD 1, with status cells blank and M. A walk-through paragraph follows it. §3 opens with the same drawing as the staging lab (finding 2).
2. **What a commit is.** A new `GitCommitObjectsFigure` at the start of §1, before its walk-through:
   - commit boxes A and B (tree, parent, author, message), with a parent arrow from B to A;
   - trees t1 and t2;
   - violet blobs, with arrows labelled report.txt and note.txt; t2's report.txt arrow reuses t1's blob r1;
   - `main` and `HEAD` as tags with pointer arrows.
   The prose that used to describe this now walks through the drawing, and covers detached HEAD.
3. **Branch pointers and HEAD.** The branch lab draws `main` and `feature` as tags with arrows to their commits, and HEAD as a tag with an arrow to the branch it names. The checked-out commit is amber. Fast-forward is visibly the main tag moving; merge M has two parent arrows.
4. **Two repositories.** The remote lab draws two commit graphs, stacked: the shared repository above (blue, `main`) and your clone below.
   - The clone shows `origin/main` (blue), `main` and HEAD, and C after a local commit. Its working file is written under HEAD.
   - The colleague's push adds B upstairs. The drawn `git fetch` arrow lights up while B appears below and only `origin/main` moves. `--ff-only` then either moves `main` or is marked refused at the fork.
   - The prose says "upper/lower".
5. **Choosing the undo layer.** The intent table in §4 became `GitUndoLayersFigure`, one row per tool with three cells (Working tree, Index, Branch and HEAD). Changed cells are amber, and cells that can lose uncommitted work are red. The rows are restore --staged, restore, reset --soft, --mixed, --hard and revert.
   - `GitRevertResetFigure` follows: revert appends B′ (A–B–B′), while reset --hard moves main to A and leaves B dashed, "unreachable: reflog only".
   - The amend and reset-mode prose was folded into the walk-throughs.
6. **Bisect.** `GitBisectFigure` replaces the text boxes. It draws six commits labelled 10, 11, 12, 99, 99, 99, with the known-good and known-bad tags.
   - Three halving brackets mark the tested commit: 12 good, 99 bad, 99 bad. These are the rounds Git 2.48 actually ran, checked in `check-git-fixes.mjs`.
   - The first 99 is ringed.
   - A paragraph walks the rounds and the halving.
7. **Fork, clone and pull request.** `GitForkFigure` in §10 draws upstream and your fork (on GitHub) and your local clone. Arrows show fork, clone, push and fetch, and an amber pull-request arrow runs from fork to upstream. The local box names its remotes (origin = your fork, upstream = upstream), with the line "pull request: fork:explain-units → upstream:main". A walk-through paragraph follows.

### Minor findings
1. **Bisect inside the ending.** It is now an H3 inside §11, after the history table, with its figure, example and in-body check. The practice ending starts after it. Section numbers and anchors are unchanged.
2. **Process language.** These are removed or rewritten:
   - the opening "Four investigations…" sentence;
   - the "tested snapshot" line, now "outputs come from Git 2.48 under Git Bash; later versions may word messages differently";
   - "These fixtures…", now "The examples here set core.autocrlf false in their own temporary repository…";
   - all three lab notes.
3. **Duplicate lab instructions.** Each lab has one lead question and one walk-through.
4. **Tables scrolling at 390 px.** The four remaining tables use `StackTable`: the shared table markup plus `data-label`. Below 30 em of column each row becomes a block with labelled cells. No table scrolls at any tested layout, and the undo table became a drawing.
5. **First-pass route.** The opening now names §§1–6 and 9 as the first pass, §§7–8 as practical tools, and §§10–11 (including bisect) as the deeper part.
6. **Downloadable lab readouts.** Removed; the browser check asserts there is no Copy/Download control in any lab.
7. **Switch condition.** §5 now says an uncommitted edit follows you when that file is identical in both commits, and Git refuses when it differs.

Not changed: the eleven shell examples and their outputs, which the review verified.

## Closure

Closure reviewer (original reviewer), 2026-11-27. Production build on http://localhost:4795 (dist-review, 14:04). It is newer than every source of this topic. Edge with a real 32 px default font (`html` 32px confirmed) at 1280, 768 and 390 px. The bar applied is the closure brief's: at 390 px with a 32 px font every drawing label must be at least 12 CSS px, and nothing may scroll.

**Verdict: not closed. Two material items remain, both at 390 px: label size, and words broken mid-word.**

Checked:
- **Rendered page.** 7 SVGs and 7 figures. 0 px page overflow at every width, no console errors. No table scrolls; only shell code blocks scroll at 390 px. The two raw-text hits are `/dev/null` in code.
- **Drawings.** `closure/b2-arrowtext.cjs`, `b2-boxedge.cjs` and `b2-wordbreak.cjs` (the reviewer checks, run on my own profile) over every figure and lab state at three widths.
  - arrowtext: the only hits are against the conflict lab's visually hidden title, which is clipped and not painted, so they are false positives.
  - boxedge: clean.
  - wordbreak: see remaining item 2.
- **Text size.** I measured every drawing's smallest label with `review/b2/minfont.cjs`; output in `closure/git2/minfont.txt`.
- **Findings closed** (each confirmed on the rendered drawings):
  - **Original material findings 2–5.** The three-area staging lab draws areas, arrows and status cells. The commit-object figure is drawn. Branch and HEAD tags are drawn as pointers. The remote lab draws two stacked commit graphs. Chrome is gone and controls sit under the drawings. There is no green or olive; the colours are neutral, amber, blue and violet.
  - **Diagram gaps 1–7.** The three areas, the commit object, branch pointers, the two repositories, undo layers with revert versus reset, bisect, and fork/clone/PR are all drawn.
  - **Minor 1–7.**
- **Practice.** I read every checkpoint and the solution. The three new checkpoints reproduce in disposable repositories under Git 2.48.1 (`closure/git2/checkpoints.sh`):
  - HEAD has `config.yaml` at rate: 2 and notes.md still at its committed text, with status ` M notes.md`;
  - `--ff-only` with an uncommitted edit succeeds when the incoming commits leave that file alone, and is refused (status 1, edit kept) when they touch it;
  - after `git rm --cached` and a commit, status is clean, the file is still on disk, and `HEAD~1` still contains it.

  None of the three settings appears in the body or any lab state. The §4 and §5 sentences that state the rules being applied are teaching, and these checkpoints transfer them.
- **Bisect figure against real Git** (`closure/git2/bisect-rounds.sh`). Git 2.48.1 tests 12 (good), then 99, then 99 (bad), and reports the first 99. That matches the figure's three rounds.
- **JSX.** `node scripts/find-jsx-comma-text.mjs` on the topic and all changed `.jsx` files: clean.

Remaining:
1. **Material. Labels below 12 px at 390 px / 32 px text.** The figures scale down with the column instead of recomposing (smallest label; how many labels are under 12 px):
   - `GitCommitObjectsFigure`: 10.3 px; 20 of 22 (`closure-commit-objects-390-32px.png`);
   - `GitForkFigure`: 10.8 px; all 16 (`closure-fork-pr-390-32px.png`);
   - `GitBisectFigure`: 10.6 px ("round 1 tests 12: good"); 4 of 12;
   - the conflict lab's history drawing: 10.8 px ("no branch commits yet"); 3;
   - at 11.9 px, just under the bar: `GitRevertResetFigure` ("unreachable: reflog only"), the branch lab key line and the remote lab's "git fetch" label.
   
   At 768 and 1280 px all labels are 20–24 px. Required fix: a narrow composition for each, below about 24 em of column.
   - **Commit objects:** stack commit B, then its tree, then the blobs vertically, with commit A beside its tree in a second, smaller column or a second row.
   - **Fork/PR:** stack upstream, fork and local vertically, with side arrows for fork, PR, clone, push and fetch.
   - **Bisect:** keep the six-node chain at full label size, and put the round brackets beneath as rows of text with markers.
   - **Conflict history, revert/reset, branch and remote labs:** enlarge the small labels to ≥12 px, wrapping them or moving them under the graph.
2. **Material. Words broken mid-word in `GitUndoLayersFigure` at 390 px** (`closure-undo-layers-390-wordbreak.png`). The cells read "unchan|ged", "unstag|ed edits", "tracke|d edits" and "update|d to B′". The three-column cells are narrower than the words. Required fix: below about 30 em, give each tool row a stacked list (Working tree: unchanged / Index: copied from HEAD / Branch and HEAD: unchanged), or use short cell words that fit. Do not allow `overflow-wrap:anywhere` inside these cells.
3. **Minor.** At 1280 and 768 px the row labels break inside flags: "git restore --" / "staged -- path", and "(--" / "mixed)". Keep each option together (`white-space: nowrap` on `--staged`, `--mixed` and similar).

Scratch: `scratchpad/closure/git2/` (capture report, text dump, `arrowtext/`, `boxedge/`, `wordbreak/`, `minfont.txt`, `checkpoints.sh`, `bisect-rounds.sh`).

### Follow-up after Closure

Fixer, 2026-11-27. Private build `dist-fix-git` on port 5967, checked in Edge with a real 32 px default font at 390, 768 and 1280 px.

1. **Labels under 12 px at 390 px / 32 px.** The cause was width. That column is about 349 px, so a drawing w em wide renders a 0.68-em label at 0.68 × 349 / w px. Every drawing is now at most 19.5 em wide, which keeps every label at 12 px or more. Text sizes are unchanged.
   - `GitCommitObjectsFigure` is now 19.5 em wide (was 23):
     - commit boxes 8 em with a 3 em parent gap;
     - trees under each commit;
     - blobs r1 and n1 below, each entry label placed beside its own arrow.
   - `GitForkFigure` is now 19.4 em (was 22): narrower repository boxes, and the pull-request line split into two rows.
   - `GitBisectFigure` is now 19 em (was 22.5):
     - the six-commit chain keeps full-size labels (r 0.95, spaced 2.9 em);
     - each round's bracket and marker stay under the commits it spans;
     - its note is a text row from the left edge, as is the final "first bad" line.
   - The conflict-lab history, the revert/reset figure and the branch lab are now 19 em, and the remote lab 19.2 em; their contents were moved left to fit.
   - Measured smallest labels at 390 px / 32 px with `minfont.cjs` (copied from `review/b2`, pointed at port 5967):
     - commit objects 12.2 px; fork 12.3; remote "git fetch" 12.4;
     - bisect, revert/reset, branch key and conflict history 12.5;
     - HTML drawings 21.6 or more. No drawing has a label under 12 px.
   - `browser-check.cjs` now fails any drawing label under 11.95 px at a 32 px default, in every lab state. The smallest across all 46 states at 390 px was 12.2 px.
2. **Mid-word breaks in `GitUndoLayersFigure`.** Below 30 em of column, each tool becomes a stacked list of "place: effect" lines, such as "Working tree: unchanged" and "Index: copied from HEAD", and the header row is hidden. `overflow-wrap: anywhere` is removed from every Git drawing (cells, area bodies, stages, conflict text).
   - Hyphenated words in lab readouts that broke at 390 px now use non-breaking hyphens: "checked-out", "remote-tracking", "fast-forward" and "one-line". These are in sentences only, never in commands.
3. **Minor: options split inside row labels.** Each word of a tool name is now a nowrap span, with the spaces between spans, so "--staged" and "(--mixed)" stay whole. At 390 px the names wrap only at spaces.

Checks on the final build:
- `b2-wordbreak.cjs`: no broken words.
- `b2-boxedge.cjs`: no text crossing box edges.
- `b2-arrowtext.cjs`: the only hits are the conflict lab's visually hidden title, which the Closure section already recorded as a false positive.
- `browser-check.cjs`: 0 problems and 0 console errors at all five layouts.
- `check-git-fixes.mjs`: passes.

`fix-evidence/` was refreshed: the results JSONs, plus the commit-object and undo-layer figures at 390 px, and minfont-390-768-1280-32px.txt.

## Closure recheck (2026-11-27)

Closure reviewer, on the fresh closure build at http://localhost:4796. Edge with a real 32 px default font (`html` 32px confirmed) at 390, 768 and 1280 px.

**Verdict: ACCEPT.** Both material items from the Closure section and the minor flag-splitting item are closed.

Checked:
1. **Label size, measured in every reachable state.** I used `review/b2/minfont.cjs`, run per drawing over the opening state, every select option, checkbox and button, and every Next step to the end. The output is in `closure/git3/minstates.txt`.
   - At 390 px the smallest drawing label is 12.2 px ("parent" in `GitCommitObjectsFigure`), and the page-wide minimum is 12.2 px.
   - Every drawing is now at least 12.2 px: fork/PR 12.3, bisect 12.5, conflict history 12.5, revert/reset 12.5, branch lab 12.5, remote lab 12.4.
   - At 768 and 1280 px the minimum is 21.6 px.
   - The fixer narrowed the drawings rather than restacking them. Judged on the measured result, they meet the 12 px bar; at 390 px the commit-object, fork and bisect drawings are legible (`closure/git3/w390-*.png`).
2. **Undo layers.** Below 30 em each tool now lists "Working tree: …", "Index: …" and "Branch and HEAD: …" as stacked full-width rows (`closure/git3/w390-05-gitd.png`).
   - `b2p-wordbreak` reports no broken words at any width; option names such as `--staged` and `--mixed` are kept whole.
   - The only line break in a command is at the space before "path".

Regression checks against 4796:
- Capture report: 0 page overflow and no console errors at every width. No table scrolls; only shell code blocks scroll at 390 px. The raw hits are `/dev/null` in code.
- `b2p-arrowtext`: the only hits are against the conflict lab's visually hidden title, which is clipped and never painted. No other stroke runs through text.
- `b2p-boxedge`: clean.

Scratch: `scratchpad/closure/git3/`.
