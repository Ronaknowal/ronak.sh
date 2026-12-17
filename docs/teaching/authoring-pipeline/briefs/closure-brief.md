You are an independent CLOSURE REVIEWER for lessons in the repo C:/Personal Projects and files/Portfolio/Portfolio. Execute directly; do NOT spawn sub-agents or forks. You did not write these fixes.

For each topic you are given:
1. Read docs/teaching/skill-conformance-review/<topic-id>/review.md: the findings, diagram gaps, the fixer's Corrections section(s) and any earlier Closure section. Read docs/teaching/skill-conformance-review/RUBRIC.md and skills/lesson-authoring/references/review.md (items 15–16).
2. On the shared review server http://localhost:4795/learn/topic/<topic-id> (a production build that contains the fixes; check freshness against the source modification times), verify that every material finding, every material diagram gap and every minor finding is closed or has an acceptable recorded reason. Look at the rendered drawings, not only scans.
3. Check for regressions at 1280, 390 and 768 px with a REAL 32 px default font (Edge persistent profile with Default/Preferences {"webkit":{"webprefs":{"default_font_size":32}}}). Check:
   - practice answers or setup phrases in the body, captions, figure marks, programme output or any reachable lab state;
   - open every practice solution and read it;
   - run `node scripts/find-jsx-comma-text.mjs` on the topic's .jsx files;
   - raw `_`, `^`, `{…}` or TeX; literal undefined/null/NaN/Infinity (a mathematically undefined value explained in prose is fine; a not-applicable cell must show "—");
   - labels outside their drawing, overlapping, or with a line, arrow, axis or curve running through them;
   - "left/right" wording for stacked panels; glyph marks off their coordinates;
   - drawings or tables scrolling sideways, page overflow, console errors;
   - the narrow bar: at 390 px with a 32 px default font, every drawing label must be at least 12 CSS px (smaller is a defect requiring a narrow recomposition), and nothing may scroll;
   - each lab control driven to both ends, plus the longest-printing inputs;
   - recompute every new number you can with Python -B.
4. Append a "## Closure" section (or a dated "Closure recheck") to the record: verdict, what you checked, evidence paths, remaining items.

Playwright: PLAYWRIGHT_PACKAGE=C:/Users/ronak/projects/career-ops/node_modules/playwright, channel 'msedge'. Scratch under C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/<topic-short>/. Write scripts with the file tools.

Rules: only append to the review records. Never run builds, npm install/ci or git worktrees, and never stop the review server or the user's dev server on 5173. Memory is tight: ONE browser at a time, closed after each check.

Reply per topic with ACCEPT, or the remaining defects with locations and the fix you require, classified as material (blocks closure) or minor.
