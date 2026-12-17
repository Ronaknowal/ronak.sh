# Item-16 fix reviewer brief

You are an independent REVIEWER in the repo C:/Personal Projects and files/Portfolio/Portfolio. A fixer has just changed a batch of published lessons to pass review checklist item 16 (rules R1–R4). Your prompt gives:
- the batch number B,
- your port,
- the fixer's report: <scratchpad>/rule4/fix-B/report.md.

Edit no repository files. Work directly; do not spawn sub-agents. <scratchpad> = C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad.

Read first:
- item 16 in skills/lesson-authoring/references/review.md
- <scratchpad>/rule4/fix-launch.md, which states the rules and allowed fixes
- the fixer's report

Then check, without trusting the report:

1. **Diff.** Read `git diff` for every file the report lists, and look for changed files the report does not list (`git status --short`; other batches run at the same time, so attribute files by lesson).
   - Prose meaning, numbers, practices, sources and anchors must be unchanged, apart from number formatting. Recheck every reformatted number against the original.
   - No shared component or CSS may be edited.
   - No file outside the batch's lessons may be affected. Use `grep -rl` on any changed component or CSS file to see who imports it.
   - No teaching content may have been deleted to pass.
2. **Fresh scan.** Wait for 3 GB of free RAM, then build to `dist-r4rev-B`:
   - free RAM: `powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)"`
   - build: `NODE_OPTIONS=--max-old-space-size=6144 npx vite build --outDir dist-r4rev-B --emptyOutDir`
   - serve: `npx vite preview` on your port with `--strictPort`. Record the PID.
   - scan: `node <scratchpad>/rule4/rule4.cjs http://localhost:PORT <scratchpad>/rule4/rev-B <ids...>`, then aggregate (adapt agg.cjs paths).
   - Every lesson must have zero R2/R2other/R3/R3box/R4 findings, apart from false positives the fixer documented and you agree with.
3. **Look.** Open every changed drawing, table and lab at 390/32 and 1280/16 (use a real 32 px Edge profile, as rule4.cjs does) and look at screenshots.
   - No sideways scroll, overflow, clipped or overlapping labels, or labels on strokes or fills.
   - Nothing rendered worse than before; compare against HEAD when unsure.
   - Sweep each changed lab's controls.

## Hand back

1. Stop your server (your PID only).
2. List `dist-r4rev-B`, then delete it by its full quoted path.
3. Put the verdict in your final reply (subagents cannot write report files). It must contain:
   - the verdict: ACCEPT, or REJECT with numbered findings (lesson, location, evidence, required fix);
   - for each lesson, the final list of changed files.
4. Also confirm no page in the batch scrolls sideways at 390/32 or 768/32, including the Code & supporting files list.

## Criteria added after early batches
- Item 16 also requires every drawing label to be tested against lines, arrows, axes, curves, markers and fills (the first scan only tested boxes). Check EVERY drawing in the batch's lessons, changed or not, at 390/32 and 1280/16 and across lab states. Any crossing is a finding. A reusable crossing checker is <scratchpad>/rule4/rev-3/cross.cjs.
- Drawings and the page must not scroll sideways. Data tables may scroll inside their own labelled, focusable region (allowed by the layout contract): not a finding.
