# Video Generation Architectures & Training: review record

## Author record

Author's record of 23 December 2026. Not an independent review.

**Scope.** One new lesson, shown in Generative Models and in the NLP, vision and multimodal module. The text names
other lessons by title and never by position. Sora is linked as planned and not described.

**Route.** Two demands on a clip; shapes and tokens; causal autoencoder; who reads whom and its cost; inflating an
image model; an experiment at equal training compute; training at scale; long clips; evaluation; published
systems; six practice tasks.

**Points for the reviewer**

1. Section 6 claims against `compare.py.stdout.txt`: the one-noise clips have flicker 0 and motion 0; networks
   that see time give up frame quality at equal compute; the image model first did not learn the motion.
   The cause of the last is stated as not studied.
2. Section 8 claims against `rollout.py.stdout.txt`: a clean past wins here, a slightly noisy past helps the
   network with free levels. The page says that this is no verdict on Diffusion Forcing.
3. Changes made after pilots and after one seed are listed in `research.md`; the page mentions both. The share of
   lost drawings was added after the 204-frame results had been seen; only the records say so.
4. Section 9 rebuilds the content bias of FVD with two small readers. They are not I3D, and the page says that
   real FVD features lie between the two.
5. Section 10: what is and is not published about Runway Gen-3 and Kling. "Not published" means not found in
   the named documents on 23 December 2026.
6. Many papers were read only in part, through a page-reading tool; see the claim ledger.

**Checks run**

- All ten programs ran on this machine; the outputs on the page are inserted from the `*.stdout.txt` files.
  `train_clips.py` got a changed docstring line (running time) after its run. The first half of
  `rollout.py`'s output was reproduced by a second run, with two last-digit differences (0.001) under another thread count.
- `vite build` into an own folder; comma-text script clean; `check:content` and `check:repository` pass.
- Edge through Playwright at 390, 768 and 1280 px with default font sizes 16 and 32: no page overflow, no scrolling
  equation, no word broken, no label clipped, overlapped, crossed or under 12 px, no raw TeX, no NaN, no console
  error. After the last build, which changed one sentence, only 390 px at 16 px was repeated. 212 lab states at 390 px and 16 px, 116 at each other size. The 1280 px and 768 px runs at 32 px used the
  multimodal module's address. All internal links and their anchors resolve.
- Every figure and lab was looked at in screenshots at 390 and 1280 px; two were changed after that.
- Exercise 6 was run in a scratch copy.

**Limits**

- `check:site-build` was not run, because it reads the shared `dist` folder.
- At a 32 px default font, the last control of the budget, comparison and long-clip labs is more than one
  screen from the top of the drawing. The readout stands directly under the controls and changes with them.
- The `wan_text_to_video.py` listing was not run; the page says so.
- One toy world, three seeds, one budget. No large model was run.

## Closure (round 1)

23 December 2026, independent reviewer. Server 4796 (dist-review328, build started 12:25:03). Every listed file matches its
SHA-256 hash and is older than the build. **Verdict: not accepted. Seven blocking items, all wording in
`src/learn/data/topics/gen-video.jsx` or the numbers of one exercise. No retraining is needed.**

**Blocking**

1. **Two false statements about the measures (sections 1 and 9, lines 45 and 295).** "No single number separates all three from the
   real clip": one-pixel moves does. The lesson's own table gives 0, 0.437 and 0.797 against 1.000. "Only the flicker,
   0.213, gives them away" fails for the same reason. Fix: give the 80% for the redrawn clip in section 1, and argue instead that
   each number says something different about what is wrong (flicker 0 for two bad clips, distance 0.99 for the third);
   in section 9 say that neither Fréchet distance shows the fault, while flicker and one-pixel moves do.
2. **Wrong reason for the 0.00 (section 9, line 295).** "Every digit goes to one edge and back": eight frames are one full round trip,
   which touches both edges (places 2, 3, 4, 3, 2, 1, 0, 1). With one edge only, the two sets would not hold the same frames.
   Fix: say one full round trip, so every digit shows the same eight frames whatever its start and direction.
3. **The account of the drift is not what the runs show (section 8, line 269).** "An average hides how this happens. Most clips are still
   good at the end, and a few have gone wrong completely." The typical clip drifts too. In frames 201 to 204 the median
   difference is 0.082, 0.043 and 0.053 (seeds 1 to 3), against 0.003 to 0.005 in frames 5 to 8. Without the lost clips the
   means are still 0.082, 0.053 and 0.065; lost clips make up 41%, 5% and 28% of the mean. Fix: say that nearly all clips
   fade slowly and, on top, 2% to 13% fail completely; print the median in `rollout.py` if the page quotes it.
4. **Published facts (sections 7 and 10).**
   a. Kling (lines 316 and 317). The cited press release says that Kuaishou developed its own 3D VAE for joint compression in
      space and time. The page leaves this out and then calls "it uses a 3D VAE" the example of a guess. Fix: add it to the
      Kling entry and use another example.
   b. Runway (line 316). "It has not published the architecture, ..." is absolute; the author's evidence is one page. Fix: "the
      announcement does not state ...", with the date read. "For such systems much less is known" may stay.
   c. Stable Video Diffusion (line 207). The sentence gives optical flow as what took 580 to 152 million clips. The paper also
      filters on text-image match, aesthetic score and amount of on-screen text. Fix: name them.
5. **Disclosure (sections 6 and 8, lines 150 and 236).** The page must say that "drawings lost" was added after the 204-frame results
   had been seen, with a threshold that already existed. It carries the closing comparison, and the same
   paragraph tells the reader about the other change, so silence reads as "planned". Section 6 says "a few pilot runs on network
   and frame size"; the record has 13 runs, and the task itself was made easier: from eight directions in 12 × 12 frames, where
   no network drew clean digits, to two directions in 8 × 12. Fix: one sentence each.
6. **Terms before they are taught, on the first-pass route (section 6, lines 178 to 199).** "The motion reader puts them within 5 of
   real clips" comes three sections before the motion reader is introduced; the frame reader is only called "a small digit reader". The printed
   columns "frame Frechet", "motion Frechet" and "move repeated" are not explained there either. Fix: introduce
   both readers and the last column in one or two sentences before the output, and let section 9 build on them.
7. **Exercise 2 is answered by a lab state.** `BudgetLab` with 97 frames and 16 × 16 × 8 prints "13 latent frames", the first
   answer. Exercise 1 starts with the same step as the FlowCheck of section 2 (49 frames, time factor 4, 13 latent frames).
   Fix: frame counts outside the slider's 1 + 16k values and different from the FlowCheck, for example 105 frames
   in exercise 2 (14 latent frames) and 57 in exercise 1; redo the solutions.

**Minor**

- Section 6, "At equal training compute, part of the learning went into the motion" states a cause that was not tested. The
  taking-turns network also has only two blocks within the frame. Say "one likely reason". "Why they were slower" assumes that
  the image-first network would get there; say "why they did not learn it".
- Section 6, "here it matters little": true of the large gaps, not of the order of taking turns and full attention on motion
  (motion distance 0.96 to 4.42 and 0.81 to 2.00; one-pixel moves 0.865 to 0.933 and 0.860 to 0.878).
- Section 8, CausVid: the 208.6 s belong to CogVideoX-5B; its own full-attention teacher takes 219.2 s. Name the model.
- `BudgetLab` writes compression as height × width × time, the text and table as time × height × width. Use one order.
- Pipeline drawing: the arrow from "noise level t and prompt" is only a head, wedged against the first letters of the label; the arrow
  under the decoder touches the back slab. Give both some room.
- Colours change meaning between the last two labs: orange triangle is "one frame at a time", then "clean past"; violet and amber also
  change. Say so in section 8 or choose other colours.
- Table of exercise 3: empty first heading, so cards at 390 px with a 32 px font start with a stray ":". Name it "Clips".
- FramePack: arXiv now lists five authors. "VAE" (program output, section 10), "H100" and "cross-attention" have no gloss.
- "Real FVD features lie between these extremes" is a supposition; say "probably".
- Exercise 3 repeats the point of the FlowChecks in sections 6 and 9; dropping one of the two would also trim repetition.
  Otherwise the length is earned.

**Judgements asked for**

- Control distance: passes. The rule measures the gap to the nearest edge. The largest gap from a control to its drawing is 757 px at
  390 (844 allowed), 503 at 768 and 503 at 1280, all with a 32 px font; to the readout 718, 491 and 491. The author's
  limit is a far-edge measure, which the rule does not use.
- Equal compute holds as stated: equal counted multiply-adds (attention, MLP and adaLN of the blocks), with 6,000, 5,986, 5,457 and
  6,000 + 2,993 steps. The frozen-clip rows and the image-first result match the tables.
- Shared lesson: both module addresses show the same text and the right module line; no wording about position.

**Checked**

- Recomputed: frame counts, tokens, block costs, 6d, compression ratios, shift, window pairs, exercises 1 to 6 (exercise 6 run: 11.94).
- Rerun with identical output: `token_count`, `attention_types`, `causal_conv`, `clip_metrics`, `compare`, `diffusers_bridge` and
  `rollout` (its JSON too). One network retrained (`factorised`, seed 1): weights equal to the saved ones bit for bit.
- Labs: all 1,588 states at 390 px and 16 px, and 232 at each of 390, 768 and 1280 px (32 px font) and 1280 px (16 px): no
  overlap, crossing, clipping, bad value or console error. No page overflow or scrolling equation. Drawings and extreme states looked at.
- All links to other lessons load, and every section anchor exists. The CSS braces balance; the comma-text script is clean.
- Papers and pages, read as extracts through a fetch tool: Wan, Wan 2.2, HunyuanVideo and 1.5, CogVideoX, LTX-Video, Movie Gen,
  Stable Video Diffusion, Stable Diffusion 3, Video Diffusion Models (table 4), Diffusion Forcing, history guidance, CausVid, Self
  Forcing, content bias, Beyond FVD, Kling-Omni, Runway, the Kling press release, the diffusers page. Apart from the
  points above, the numbers agree.

**Not checked.** The other 17 networks were not retrained. Only abstracts were read for FramePack and VBench. Not opened: MAGVIT-v2, Video
LDM, AnimateDiff, Latte, the FVD paper, VBench-2.0. No real learner was observed.

Evidence: scratchpad `closure/gen-video/` (`page.cjs`, `sweep.log`, `states*.txt`, `links.cjs`, `ext.png`, `sheet-*.png`,
`run/dist.py`, `run/o_*.txt`).

## Corrections (round 1)

23 December 2026, by the author. Each finding was checked against the table, the program or the source before the change.
All seven blocking findings were right. Nothing was retrained.

**Blocking**

1. Sections 1 and 9. Confirmed (0, 0.437, 0.797 against 1.000). Section 1 now says that one-pixel moves shows that something is wrong
   with all three, and that flicker and distance tell what. Section 9 says that neither Fréchet distance shows the fault and
   that flicker and one-pixel moves do.
2. Section 9. Confirmed by listing the places for all ten starts and directions. The text now gives one round trip to both edges.
3. Section 8. Confirmed. `rollout.py` now prints the middle clip's difference and the share of clips that are worse at the end;
   the real output is on the page. Middle clip, clean past, seeds 1 to 3: 0.005, 0.004, 0.003 at frame 5 and 0.082, 0.043, 0.053 at frame
   201; 100%, 98% and 96% of clips are worse at the end. The earlier part of the output and `rollout.json` came out identical.
4. a. Kling: the press release does name its own 3D VAE. Added, with what the release does not state; the examples of a guess are now a
   number of weights and a time factor. b. Runway: "the announcement, read on 23 December 2026, does not state". c. Stable Video Diffusion:
   on-screen text, picture-caption match and looks added.
5. Section 6 states 13 pilots and the easier task; section 8 states that the lost share came after the results.
6. Section 6 explains both readers and four columns before the lab and the output. Section 9 refers back to them.
7. Exercise 1 has 57 frames (15 latent frames, 20,250 tokens, 52.3%, 3.6%), exercise 2 has 105 (14 latent frames, frame 41). All
   states of all six labs were searched for the answers. No setting of a lab reproduces an exercise. Chance matches of single
   numbers remain: 15 latent frames for 113 frames at time factor 8, and 0.75 and 0.25 as other values.

**Minor.** All done: causes marked as untested, "did not learn it", the unclear order of taking turns and full attention, CausVid compared with
its own teacher (219.2 s), one order time × height × width, both arrows of the pipeline drawing, a sentence on colours in section 8,
the heading "Clips", FramePack authors, glosses for VAE, H100 and cross-attention, "probably", and the FlowCheck of section 6 dropped.

**Found on rereading the other claims**

- Content-bias study: 3.6% and 35.7% hold for blur only. Warping gives 51.3% and 123.5% (appendix), now stated. Frozen clips cut FVD by 32% to
  55%, now "about a third to a half".
- "Published values for video are higher than for pictures": false for 480-line clips (3, as in Stable Diffusion 3). Now "reach higher".
- "All six use full attention": the pages read state it for the first four only. Changed. HunyuanVideo 1.5's sparse attention is optional.
- CogVideoX flicker: the two autoencoders also differ in channels (4 and 16). Added. LTX-Video's given frame is "clean or nearly clean".
- FVD agreed best with raters in most comparisons, not all. Stable Video Diffusion's cuts are compared with the metadata. HunyuanVideo's last set has
  about a million clips. Wan's first joint stage, VBench-2.0's list, Movie Gen's weights and "four rules cover most models" were reworded.
- Section 6: "digits are the best" is now tied to the frame distance; "hardly ever repeated" is 12% against 77%; the real training clips are named
  as a row. Section 8: the free-levels place error is "about as far" as standing still, since one seed is worse.

**Checks.** Build; comma-text script and `check:content` clean; sweep at 390 and 1280 px (Generative Models address) and 768 px (multimodal address), each
with 16 and 32 px fonts: 212 states at 390 px and 16 px, 116 at each other size, no finding, no console error. Pipeline drawing and exercise table
looked at. All eight outputs on the page equal their files.

**Limits.** The sources were again read as extracts through a fetch tool. Latte was not opened.

## Closure recheck (round 2)

23 December 2026, same reviewer. Server 4795 (dist-review329, build started 13:09:24). All 29 hashes match and every source is
older than the build. **Verdict: not accepted. One blocking item, a false sentence that the corrections introduced.** All
seven round 1 blockers and all minors are closed.

**Blocking**

1. Section 6, last paragraph: "but not next to the difference between taking turns and full attention on motion: there the ranges
   overlap, so these runs do not say which of the two moves better". One of the four motion columns does not overlap: pixels per frame
   is 0.959 to 0.965 for taking turns and 0.877 to 0.883 for full attention, and real clips have 1.00. The printed row shows 0.96
   0.96 0.96 against 0.88 0.88 0.88. One-pixel moves, move repeated and motion distance do overlap. Fix, for example: "Taking turns
   comes closer to one pixel per frame in all three runs, 0.96 against 0.88. In the other three motion columns the ranges
   overlap, so these runs do not settle which of the two moves better."

**Minor**

- Section 9: "Choosing suitable frozen clips from a larger set cut FVD by about a third to a half". The study compares with frozen clips that
  were not selected (32% to 55%), not with moving ones. Add "compared with frozen clips taken as they come".
- Section 10: HunyuanVideo 1.5's skipping attention is called "optional". The report compares runs with and without it but does not use
  that word; "a version with attention that skips pairs" is safer.

**Checked**

- Every changed sentence, by comparing the rendered text of the two builds, against its table, output or source.
- `rollout.py` rerun: output and `rollout.json` identical to the published files; the earlier part of the output and the JSON are
  unchanged from round 1. No other programme changed.
- Exercise 1: 15 latent frames, 20,250 tokens, 52.3%, 3.6%. Exercise 2: 14 latent frames, frame 41. No lab state shows 20,250, 52.3% or 14
  latent frames. 113 frames at time factor 8 also give 15 latent frames; that is another clip and factor and only a first step, so it is
  not a leak.
- Labs: 1,588 states at 390 px and 16 px, 232 at each of 390, 768 (multimodal address), 1280 px (32 px) and 1280 px (16 px): no finding, no
  console error. Largest control gap 757 px, as before. Pipeline arrows, exercise 3 cards and the compression order looked at. Both module
  addresses and all links and anchors work.
- Sources read again as extracts: content bias (3.6%, 35.7%, 51.3%, 123.5%, 31.6% to 54.8%), FVD table 1, HunyuanVideo 1.5, VBench-2.0,
  LTX-Video conditioning. The other reworded claims agree with the extracts of round 1.

**Not checked.** The statement that Movie Gen releases a benchmark, and the items listed as not opened in round 1, except the FVD paper and
VBench-2.0.

Evidence: scratchpad `closure/gen-video/r2/` (`sweep.log`, `states*.txt`, `text1280-16.txt`, `run/o_rollout.txt`, `v.png`, `card.png`).

## Corrections (round 2), 23 December 2026

Made by the coordinator, not the author; text only, in `gen-video.jsx`.

- Section 6, last paragraph: taking turns is closer to one pixel per frame in all three runs (0.96 against 0.88); the ranges overlap in the other three motion columns only.
- Section 9: the cut of a third to a half is stated as compared with frozen clips taken as they come.
- Section 10: HunyuanVideo 1.5 has "a version with attention that skips pairs", no longer "an optional attention".

## Closure recheck (round 3)

23 December 2026, independent reviewer, dist-review330 on port 4796 (build started 13:24:31, after the last source edit at 13:24:23). Verdict: **ACCEPT**.

- Section 6, last paragraph: closed. Pixels per frame is 0.96 in all three taking-turns runs and 0.88 in all three full-attention runs, with 1.00 for real clips; the ranges of the other three motion columns overlap, as the page now says.
- Section 9: closed. The cut of a third to a half is now measured against frozen clips taken as they come, as in the study (31.6 to 54.8%).
- Section 10: closed. HunyuanVideo 1.5 is described as having a version with attention that skips pairs; the word "optional" is gone.
- Regressions: the rendered text was compared with the round 2 copy at 1280 px / 16 px and 390 px / 32 px. Only these three passages differ.
- Overflow: none in the three passages or on the page in either view. No console error.
- Hashes: all 29 in the ledger proposal match.
- Movie Gen "releases a benchmark": confirmed from the README of facebookresearch/MovieGenBench, which introduces a video and an audio benchmark.

Not repeated, because only text changed: the lab sweep, the programmes and the link check of round 2. Still not opened: MAGVIT-v2, Video LDM, AnimateDiff and Latte. FramePack and VBench were read as abstracts only, and 17 of the 18 networks were not retrained.

## Corrections (2026-12-23 recheck)

Made by the author. Every finding of `recheck-2026-12-23.md` was checked against the page and the sources first; all were right, with two
details corrected (see "Differences"). Nothing was retrained, no programme or output changed, and the id and address are the same.

**Required fixes**

| Finding | What was done | Evidence |
| --- | --- | --- |
| 1. Section 10 not current | The lead-in gives the cut-off (23 December 2026) and says that the list is a selection of open-weight families. New rows for LTX-2 / 2.3 / 2.5 and MiniMax-H3. A paragraph on what "open" covers, with Wan 3.0 as a service. Gen-3 Alpha and Kling of 2024 are now named as early examples, each followed by the newest version found (Gen-4.5, 1 December 2025; Kling 4.5 Preview, 14 December 2026) and what its page leaves unsaid | Makers' papers, cards, licence, release notes and announcements, listed with claims in `research.md`; all linked under Technical references |
| 2. Sound and picture together missing | New part "Deeper: sound and picture together" at the end of section 7 with `SoundFigure`; section 10 points to it. LTX-2 is the example, MiniMax-H3 the one-stream contrast. The reason for joint generation is called an argument, not a result. Audio Synthesis Fundamentals and Any-to-Any Models are linked "(planned)" | LTX-2 paper read in full, code documentation, diffusers source; MiniMax-H3 card. Arithmetic: 121 frames of 512 × 768 give 16 × 384 = 6,144 tokens; 121/24 s × 25 = 126; latent frame 9 covers 2.38 to 2.71 s, sound token 64 covers 2.52 to 2.56 s |
| 3. Patch never drawn | `PatchFigure` in section 2 before the address: three frames of 4 × 6 positions, one 1 × 2 × 2 patch filled, an arrow to its place in the list, and its frame, row and column. The text says why the list alone loses the place | Looked at in six views |
| 4. Section 9 answers exercise 3 | The FlowCheck now asks about FVD from 500 and 5,000 clips. Exercise 3 has another fault: a model that is better on every per-clip measure but sets off to the right in 99% of clips, and a choice between the two readers' distances | Scratch run on 540 real held-out clips all setting off right, five draws: per-clip measures perfect, frame distance 0.00, motion distance 1,389 to 1,532; both directions 0.15 to 6.01 |

**Minor points: all done**

- `BudgetLab`: the scale now runs from 0.05 to 10,000 instead of 0.01 to 10 billion. Bars start at 1; costs beyond the scale end in an arrow and keep their number. A first version put the explanation between drawing and controls (gap 1,053 px at 390 px / 32 px); it now stands below the readout.
- "Tokens read" is now r (section 4, exercise 1); s is only the shift.
- Section 7 links Optical Flow & Video Understanding "(planned)"; so does the next study, with Any-to-Any Models "(planned)".
- Classifier-free guidance is linked in the opening.
- Exercise 4 is marked "after section 7", and the introduction to the practice says which exercises fit the first-pass route.
- `DetourFigure` in section 4 shows the way through a third token, next to the direct comparison.
- HunyuanVideo: "four training sets with ever stricter filters", and a fifth of about a million clips chosen by people; same in the table (report, section 3.1).

**Differences from the report**

- Kling VIDEO 3.0, named in the report, is itself no longer the newest. The page names Kling 4.5 Preview instead. The date of 3.0 could not be read on a page of the maker, so 3.0 is not mentioned.
- The dates the report could not confirm come from the makers: LTX-2.5 on 11 August 2026, MiniMax-H3 weights on 3 August 2026.

**Leak check.** Exercises 1 to 6 against the full rendered text with all details open, the drawings, lab states and programme outputs. The numbers of
the solutions (20,250; 52.3%; 14 latent frames; frame 41; 199 of 1,681; 11.8%; 11.94) appear only there. No section mentions a lost direction; section 9 teaches what
each reader sees, which exercise 3 asks the reader to apply. Exercise 4's result for a share of 0.25 is not printed by the shift lab.

**Checked**

- Final build in `dist-videofix`, port 7321. New and changed drawings and the changed lab looked at in 390, 768 and 1280 px, each with 16 px and 32 px as
  the browser's own font size: opening state, a state beyond the scale, and a state below 1. The table was looked at in 390 px (both fonts) and 1280 px (16 px).
- `BudgetLab`: 768 states in each of the six views. No label overlap, clipping or label under 12 px, no page overflow, no NaN, no console error. Largest control gap 659 px.
- With `?module=generative-models` the page shows 27 of 28, with `?module=nlp-cv-multimodal` 38 of 50.
- `find-jsx-comma-text` is clean on the three changed source files.
- `npm run check:content` passes. It runs `verify-articles.mjs`, which checks articles only, so it says nothing about this lesson or its hashes.
- `ledger-row-proposal.json`: new hashes for `gen-video.jsx`, `GvFigures.jsx` and `GvLabs.jsx`; the shared ledger was not touched.

**Not checked.** The other five labs were not swept again; their code did not change. The programmes were not rerun on their own. Links to other sites were not
clicked on the page; the makers' pages were read during research. The two LTX-2 parameter counts disagree within the paper; the page gives both.

Evidence: scratchpad `videofix/` (`page/sweep2.log`, `page/shots.log`, `page/stack.png`, `run/ex3.py`, `src/`).

## Closure recheck (round 2, 2026-12-23)

Independent reviewer, own build (`dist-videocheck`, port 7320). **ACCEPT.** All four required fixes and all eight minor points of
`recheck-2026-12-23.md` are done on the rendered page. No regression and no blocking defect found.

**Checked**

- **Section 10, on the makers' own pages.** LTX-2 (6 January 2026, 14B + 5B), LTX-2.3 (March 2026), LTX-2.5 (11 August 2026, 22B in the file names,
  a diffusion decoder beside a convolutional one); MiniMax-H3 (weights announced 3 August 2026, 33B with about 13B in adaLN parts, 4 × 16 × 16, 24 channels,
  first release with full attention only) and its licence (EU, UK, South Korea and USA excluded, separate licence on request); Wan 3.0 (13 August 2026, hosted
  service); all 27 models of Wan-AI, where the newest general text-to-video weights are Wan 2.2; Runway Gen-4.5 (1 December 2025) and Runway's model list;
  Kling 4.5 Preview (14 December 2026, 45 s, speech, music, effects, nothing on how it is built). Every date on the page has a maker's source.
- **Sound and picture together.** Agrees with arXiv 2601.03233 and Lightricks' code documentation: order of the four steps, time-only position code between the
  streams, 1/25 s tokens, both pairs of weight counts, no run without the link, both limits. 6,144 and 126 tokens and the pair latent 9 / sound token 64
  recomputed. Terms are taught or linked before use; codecs are only pointed to.
- **HunyuanVideo.** Four filtered sets and a fifth chosen by people agree with section 3.1 and figure 4 of its report.
- **Drawings.** `PatchFigure`, `DetourFigure`, `SoundFigure` looked at in 390, 768 and 1280 px with 16 and 32 px as the browser's own font size. Geometry, order of
  tokens, reading direction and labels are right.
- **All six labs**, 1,260 states in each of the six views: no label under 12 px, overlap, clipping, line through a label, mark outside its drawing, NaN, page
  overflow or console error. `BudgetLab`: 768 states per view; beyond the scale, below 1 and in between looked at in five views (not 768 px / 16 px). Largest control gap there
  659 px at 390 px / 32 px, under the 844 px allowed; the largest of any lab is 757 px (`gv-rollout`, unchanged).
- **Exercise 3.** Own run on the 540 held-out clips with other seeds: all to the right gives per-clip measures unchanged, frame distance 0.00, motion distance
  1,410 to 1,598; 99% to the right gives 1,178 to 1,406; both directions 1.6 to 9.2. The conclusion holds. Section 9 teaches what each reader sees; neither the missing
  direction nor the answer appears in the body, labs, drawings or programme outputs. The new FlowCheck is correct and gives no exercise away.
- **Symbol r** is used throughout section 4 and exercise 1; s is only the shift.
- **Records and routes.** All 29 SHA-256 hashes in `ledger-row-proposal.json` match the files, the three new ones included. `find-jsx-comma-text` is clean. The page shows
  38 of 50 in the NLP, CV & Multimodal module and 27 of 28 in Generative Models. The three new "(planned)" links point to topics that exist.

**Minor, not blocking**

1. The ranges in the solution of exercise 3 (1,389 to 1,532; 0.15 to 6) belong to one set of five draws, from a scratch run that no published programme repeats. Other
   seeds go a little beyond both. "About 1,400 to 1,600" and "below about 10" would hold better.
2. `BudgetLab` has no tick below 1, so a bar to the left can only be read from its number.
3. The first sentence with "121 frames" in the sound part says "the same five seconds" before the caption names 24 frames per second.
4. `research.md` dates LTX-2.3 to 5 March 2026. That is the entry for the API; the entry for the open weights is dated 26 March. The page says "March 2026", which is right for both.

**Not checked.** `train_clips.py`, `compare.py` and `rollout.py` were not rerun (unchanged). The sizes of LTX-2.3 and 2.5 rest on file names and release notes. A
printed page, a screen reader and a real phone were not tried. Section 10 will age; its date tells the reader so.

### Coordinator note (2026-12-23)

After acceptance, two of the optional minors were applied in gen-video.jsx: the rounded motion-distance ranges in the exercise 3 solution, and the frame rate stated where the five-second clip is first mentioned. Wording only.
