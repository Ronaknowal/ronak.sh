# Item-16 fixer brief (rules R1–R4)

You are a FIXER in the repo C:/Personal Projects and files/Portfolio/Portfolio. Your prompt names a batch of published lessons, a batch number B and a port. Work directly; do not spawn sub-agents.

## Context

A scan of published lessons against review checklist item 16 (skills/lesson-authoring/references/review.md, added 2026-12-04) found real failures in your lessons. Read item 16 and skills/lesson-authoring/references/visuals-and-labs.md first. The rules:
- R1: verify with a real 32 px browser default font (an Edge profile setting), not injected CSS.
- R2: every drawing label (SVG text, figure/lab text) renders at 12 CSS px or larger at 390 px wide with a 32 px default, in every lab state.
- R3: no word breaks mid-word in prose, tables, captions or labels unless it is a code token wider than its whole line. No text overruns its own box.
- R4: no bare `monospace` font stack (it computes to 13 px whatever the default). Use the site mono stack, for example `'JetBrains Mono', 'Fira Code', ui-monospace, monospace`.

The findings are in C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/rule4/:
- agg.json: per-lesson `items` with cat, selector, text (break shown as `|`), size, wrap, where (width or lab state) and shot.
- shots/: screenshots.
- summary.md: method.
Count only cats R2, R2other, R3, R3box and R4. R2ctl, R3codeForced and R4ui are informational.

## How to fix (keep fixes small and local)

- **Inline code in prose with `overflow-wrap: anywhere`:** change that lesson's own rule to `overflow-wrap: break-word` (with `word-break: normal`). A token then moves to the next line whole and breaks only when it is longer than a line. Long file names in prose: wrap them in the shared FileName component (src/learn/components/content/FileName.jsx) when that is simpler.
- **Table headers or cells squeezed by `anywhere`:** use `overflow-wrap: break-word` with `hyphens: auto` where the language is set, or shorten the header. Let the table use its existing narrow-width layout (cards or a stacked layout) if it has one. A table must never scroll sideways or overflow the column. Check this at 390 px after every change, because `break-word` raises a column's minimum width.
- **Long numbers in prose or cells (`1430000|000000`):** round them, use scientific notation (1.43 × 10¹²) or digit grouping with thin spaces, so no digit run is wider than a line. Recompute the value from the source rather than retyping it. Never hand-edit verbatim programme output in a code/output block (those scroll; they are not hits).
- **R2 small drawing labels:**
  - Drawings that shrink at 390 px must be recomposed for narrow columns: a narrow viewBox, stacked panels, fewer ticks, or labels moved into HTML beside the drawing. Or scale label font sizes so the rendered size stays at least 12 px; the rendered size is font-size × the SVG's CTM scale.
  - Keep labels free of strokes, fills and other labels.
  - Do not delete teaching content to pass.
- **R3 box overruns:** make the box grow with its text (min-width:0, wrapping, auto height) or shorten the text. Do not clip it.
- **R4:** replace bare `monospace` stacks in the lesson's own CSS or inline styles.

## Rules

- Touch only your lessons' own files: topic entries under src/learn/data/topics/, their lesson-labs components and CSS, and their data files.
- A component or CSS file imported by a lesson outside your batch: check with `grep -rl` first. Change it compatibly, or copy it.
- Never edit:
  - the ledger (docs/teaching/lesson-delivery-progress.json), the registry, the handoffs, lesson-manifest.json, generated metadata;
  - shared components or CSS (src/learn/components/content/*, learning-base.css, lessons.css, shared lab wrappers). If a shared change is needed, describe it in your report.
- Do not change prose meaning, numbers (except formatting), practices or sources. Keep anchors and IDs.
- Write files containing backticks or backslashes with the file tools, not shell heredocs. Run `node scripts/find-jsx-comma-text.mjs <file>` on every changed .jsx file.
- Never stage, commit, stash or run npm install. Never touch port 5173 or other agents' ports or dist folders. Other fixers are editing other lessons at the same time.

## Verify

1. Build to `dist-r4fix-B`, but only when at least 3 GB of RAM is free. Wait in a foreground loop for it, and do not hand back while waiting:
   - free RAM: `powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)"`
   - build: `NODE_OPTIONS=--max-old-space-size=6144 npx vite build --outDir dist-r4fix-B --emptyOutDir`
2. Serve the build with `npx vite preview --outDir dist-r4fix-B --port PORT --strictPort` in the background. Record its PID.
3. Rescan your lessons with the same scanner:
   - command: `node <scratchpad>/rule4/rule4.cjs http://localhost:PORT <scratchpad>/rule4/fix-B <ids...>`
   - the output dir is your own; delete fix-B/results.jsonl before a full rerun, since the scanner resumes from it.
   - aggregate with agg.cjs: read it first and adapt the paths to your dir.
4. Repeat until every lesson in your batch has zero R2/R2other/R3/R3box/R4 findings, or until a remaining finding is a documented false positive (explain each one).
5. LOOK at screenshots of every changed drawing and table at 390/32 and 1280/16: nothing overlaps, nothing scrolls sideways, nothing is lost.
6. Also run `npm run check:content` once at the end.

## Hand back

1. Stop your preview server: kill only your recorded PID, with `taskkill //PID <pid> //T //F`.
2. List `dist-r4fix-B`, then delete it by its full quoted path.
3. Put your report in your final reply (subagents cannot write report files). It must contain:
   - per lesson, the changed files (repo-relative) and what changed;
   - before and after counts per rule;
   - any false positives left, with reasons;
   - any shared change you recommend.
4. Also check that no page in your batch scrolls sideways at 390/32 (documentElement scrollWidth vs clientWidth and text rects).

## Also fix in every lesson of your batch (added after early batches)

- Drawings must not scroll sideways at 390/32 or 768/32. Data TABLES may keep scrolling inside a labelled, focusable scroll region (the layout contract allows it); do not redesign tables just for that. The page itself must never scroll sideways.
- Any drawing label that a line, arrow, axis, curve, marker or fill crosses, in any state (also at 1280/16) — item 16 requires testing labels against strokes, and the first scan only checked boxes. Check every drawing in your lessons, not only those you change.
- `var(--font-mono, monospace)`: `--font-mono` is defined nowhere, so this is bare monospace; replace it with the site mono stack.
- Lab-state crossing sweeper: <scratchpad>/rule4/rev-3/labcross.cjs (sweeps every lab control; run it at 390/32 and 1280/16 before handing back).
- Never put <wbr> (or any element) inside <Math>/<MathBlock>: they stringify children ([object Object]).
