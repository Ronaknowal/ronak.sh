# Lesson authoring pipeline

This folder holds the coordinator's working kit, used in December 2026 to write new lessons and fix older ones with subagents. It runs alongside the versioned skill in `skills/lesson-authoring/`: the skill says *how a lesson must be*, and this kit says *how the work was organised and checked*. The ledger (`docs/teaching/lesson-delivery-progress.json`), the research registry and each lesson's records under `docs/teaching/skill-conformance-review/<id>/` remain the source of truth for topic state.

Everything here was copied from a temporary scratch folder. Paths inside the files still point at that folder, shown as `S=…/scratchpad`. To reuse a file, set that path to a working folder of your own first.

## Choosing the next topics

"The next N topics" means the order the Learn UI shows the reader, not an order worked out from dependencies.

- `node docs/teaching/authoring-pipeline/scripts/next-topics.mjs <track-id> 10` lists them, flagging any prerequisite that is unpublished or comes later in that order.
- If a flag appears, ask before pulling the prerequisite in, and offer to fix the catalogue order.
- `--violations` lists every place in the catalogue where a prerequisite sits after the lesson that needs it.
- A section added through `src/learn/data/track-definitions.js` is placed first in its module only when every topic in it is foundation level. Do not mix a foundation topic with later topics in one added section.
- To put an added topic beside an existing lesson, use `readerPlacements` in the same file. After any move, check each "next topic" sentence in the lessons whose neighbours changed.

## Flow for a new lesson

1. **Author.** An agent receives `briefs/newlesson-launch.md` plus a topic id, port and build directory. It:
   - drafts a blueprint when the catalogue has none;
   - researches the topic and writes the lesson, its labs and its programmes;
   - checks its own build in a real browser;
   - writes `research.md`, `review.md` (starting `## Author record`) and `ledger-row-proposal.json` in the lesson's record folder.
2. **Review build.** `scripts/closebuild.sh N PORT` waits for 3 GB of free RAM, builds `dist-reviewN` and serves it on PORT.
3. **Closure review.** A fresh agent receives `briefs/closure-launch.md` (with `closure-brief.md` and `closure-bar-addendum.md`). It:
   - reruns the programmes offline;
   - checks claims against the papers;
   - sweeps every lab state with the rendering tools in `docs/teaching/skill-conformance-review/item16-rendering/tools/`;
   - appends `## Closure` to `review.md`;
   - replies ACCEPT or with numbered blockers.
4. **Corrections.** The author fixes the blockers and appends `## Corrections`. The same reviewer rechecks on a fresh build, repeating until it accepts.
5. **Integrate.** From the repository root:
   - `python -B scripts/integrate.py apply <id>`
   - `npm run check:content`
   - `python -B scripts/integrate.py close <id> "<note>"`
   - `python -B scripts/regadd.py <id> <record>/research.md`
   - `scripts/accept.sh <id> "<note>"` runs all of these in order and stops if `check:content` fails.
   - Add the lesson's prerequisites to `crossDomainPrerequisites`, and remove "planned" wherever a published lesson mentions the topic.

   Then retire the review server and delete its build folder.

## Flow for rendering fixes on closed lessons

- `briefs/rendering-fix-launch.md` is given to a fixer for one batch of lessons.
- `briefs/rendering-review-launch.md` is given to an independent reviewer.
- Accepted rows are refreshed with `scripts/touch4.py`, which sends math rows to `scripts/mathtouch.py` and other rows to `integrate.py touch`.
- `scripts/rehash.py <ledger-row-proposal.json>` refreshes a proposal's hashes after a small edit. `scripts/stale.py` lists every record that no longer matches its files; run it before each commit.
- `scripts/touch4add.py` does the same for a row that gained a new helper file.
- The backlog and lessons learned are in `docs/teaching/skill-conformance-review/item16-rendering/BACKLOG.md`.

## Other files

- `briefs/fix-brief.md`, `fixer-launch.md`, `rewrite-launch.md` and `gen-note.md`: earlier briefs for revamping existing lessons.
- `state/queue.json`: the work queue, including which untracked topics are done.
- `state/progress-log.md`: a running log of every batch, agent and decision. Agent ids in it are session-specific.

## Rules the work followed

- Commit or push only when the user asks: one short commit message, with no attribution line, straight to `main`.
- Before committing, run `npm run check:repository`, `check:content`, `build` and `check:site-build` with `NODE_OPTIONS=--max-old-space-size=6144`, then confirm that both deploys succeed.
- Install no packages. Download no weights or datasets; local cached weights only.
- Never touch the user's dev server on port 5173.
- Before committing, check every closed row for files that changed after closure.
