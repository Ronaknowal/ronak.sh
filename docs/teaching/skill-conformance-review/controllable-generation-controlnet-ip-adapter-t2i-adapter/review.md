# Controllable Generation (ControlNet, IP-Adapter, T2I-Adapter): review record

## Author record

New lesson, revision 1, full mode, written 22 December 2026 under the lesson-authoring skill. This
is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed; I drafted one at the top of [research.md](research.md).
Linked, not re-taught: cross-attention (latent diffusion §7), guidance (CFG §3, §4, §5), the DDPM loss
(§6). Linked as planned, without anchors: image and video editing, diffusion transformers,
evaluation metrics. The text never states the lesson's position in a module.

**Route.** Shared opening, eleven numbered sections, practice (5 core tasks, 1 deeper) and the
shared ending.

1. What a prompt cannot say: ConditionFigure, the overlap measure, `base_model.py` with its
   baselines.
2. Lock, copy, zero convolutions: equation, WiringFigure.
3. Why a zero layer learns: hand gradients, ZeroLab , `zero_conv.py`.
4. Training: `control_core.py`, one check question.
5. Five variants compared: CompareLab, `compare.py`.
6. T2I-Adapter: AdapterFigure and the measured comparison.
7. IP-Adapter: hand example, AttendLab , `image_prompt.py`, ImageLab.
8. Strength, guidance, timing: StrengthLab, `strength.py`.
9. Two controls: CombineLab, `combine.py`.
10. diffusers: `diffusers_bridge.py`, and a real pipeline listing labelled not run.
11. Deeper: sudden convergence, ControlNet++, ControlNet-XS, OminiControl.

**Programmes.** All run on the CPU on 22 December 2026, without downloads; the outputs shown are the
programmes' own files. `combine.py` was run twice with the same numbers (the second run added one
line for the held-out images). The other training programmes were run once. Exercise 6's numbers
come from a run of the described call on the saved ControlNet, seed 50.

**Honesty points for the reviewer.**

- Zero joins did not give a better end result than random ones here, only a clean start; the lesson
  says so and quotes the paper's opposite finding for Stable Diffusion.
- Fine-tuning without a lock followed the maps as closely as ControlNet, also on digits outside the
  pairs. It lost ability only with the map switched off. The two "off" settings differ (a blank map
  for two-channel networks, strength 0 for side networks); the text says so.
- For the locked variants "off" is the base model by construction, so their identical scores are a
  check, not a finding.
- Control timing came out opposite to the emphasis in the T2I-Adapter paper; the explanation offered
  is marked as untested.
- The simple image adapter copied the reference at least as well as the decoupled one; its loss is
  in the text, and that is what the lesson claims.
- Fréchet distances in §8 and §9 are lowered by the maps coming from the same held-out images; §8
  says so.
- Three seeds per variant in `compare.py` and `image_prompt.py`; one trained network per control in
  `strength.py` and `combine.py`.

**Checks run on the final build** (vite build, exit 0; real site page served from it).

- Label sweep of every lab state (214 states) and figure at 390, 768 and 1280 with 16 px and 32 px
  text, on the build before four last wording edits: no page errors, no crossed or clipped labels.
  The only flags are text standing inside its own filled box, which is the design. Drawings and
  labs are unchanged since.
- Text check at 390 (16 and 32 px) on the final build, and at 768/16, 1280/16, 1280/32 on the one
  before: no page overflow, no scrolling equation, no mid-word break.
- KaTeX scan: 132 formulas, no errors. Section anchors of the linked lessons all resolve.
- Practice answers searched for in the page body with the solutions closed: none found.
- Every shown program and output equals its file under `public/learn-code/controllable/`.
- `node scripts/find-jsx-comma-text.mjs` on the four .jsx files: nothing. `npm run check:content`:
  passed. `check:repository` and `check:site-build` were not run.
- All nine drawings and labs looked at in their opening state at 390/32, 390/16 and 1280/16. Other
  states were swept by script, not looked at one by one.

**Known limits.**

- At 390 px with 32 px text, the sample pictures in the comparison and strength labs lie more than
  one 900 px screen from the farthest control (1,048 and 940 px). Their legend and readout, which
  change with the same controls, are next to the controls.
- Everything is measured on 8 × 8 digits with one base model. The random-join start (update 0) was
  measured for one seed.
- Links to the DiT, evaluation-metrics and image-editing lessons are marked "(planned)" as the batch
  asks; the first two are being written in the same batch, so the labels need updating on release.

## Closure

Independent review, round 1, 22 December 2026. **Verdict: not accepted; four blocking defects.**
Build started 22:07:32; every topic source is older. All 32 ledger hashes match the files.

### Blocking

1. **§5, a claim about the ControlNet paper is wrong.** The lesson says that replacing the zero
   convolutions by random ones "cost most of the quality". Section 4.2 says performance drops to
   "about the same as ControlNet-lite", and Table 1 ranks ControlNet-lite 3.93 for quality and 4.09
   for fidelity, against 4.22 and 4.28 for ControlNet. *Fix:* say that performance fell to about that
   of the paper's light version, whose reported weakness is insufficient or missing prompts and which
   users ranked somewhat lower. Drop "most of the quality" and "a much larger effect", unless a
   source supports it.
2. **§9 and CombineLab, an undisclosed change of prompt.** Matching halves are sampled with the
   digit's prompt, mismatched halves with the empty prompt. The prose and the lab compare them
   (72% against 19% sure, Fréchet 0.15 against 2.47) as if only the lower half had changed; only the
   program's output mentions the empty prompt. I reran `combine.py` with matching halves and the empty
   prompt added: overlaps 0.916 and 0.912, 57.4% sure, Fréchet 0.28. The conclusion holds, but part of
   the stated drop comes from the prompt. *Fix:* add that row to the program, rerun it, compare like
   with like in the prose, and make the lab state the prompt or use the empty prompt in both settings.
3. **§7 and §8, "neither digit" contradicts the data.** §8 says that at strength 0.5 the samples "are
   often neither": 31.7% + 59.6% leaves 8.7%, against 5.7% at strength 0. §7 says "many samples are
   neither digit, which is why the Fréchet distance is highest there": the share is 4.4% to 13.7%, and
   12.5% at scale 1.5, where the reference is said to win. The cause was not tested. *Fix:* give the
   shares, say that the winner is split between samples, and drop or mark the explanation as untested.
4. **Control distance at 390 px, 32 px text (limit 844 px).** CompareLab: chart to the Updates
   buttons 893 to 986 and to the Measure select 1,137; pictures to the Digits buttons 955 and 1,048,
   and to Updates 0 and 100, 851. StrengthLab: chart to "names another digit" 867; pictures to the
   slider 940. The author's record lists only 1,048 and 940, and uses 900 px as the limit. The rule
   asks for every changed element, so a nearby legend does not excuse it. *Fix:* reorder (for example
   the key after the controls, the pictures directly under them, the readout last) or shorten the
   controls and readout; then remeasure every pair.

### Minor

- ZeroLab prints "−0.000" for small negative gradients (for example 20 updates from z = 0, u = 0.5).
- CompareLab prints ranges such as "0.91 to 0.91"; the prose uses three decimals.
- ImageLab gives Fréchet 0.59 at scale 0, the program output 0.60; CompareLab gives 2.06 where the
  output has 2.05. Both round an already rounded value.
- §6: the adapter's overlap after 100 updates is 0.768 to 0.781, so "0.77 to 0.78".
- §7: the 31% against 95% comparison at scale 0 is from one seed; say so.
- §8: "guidance pushes towards the typical four" is an untested explanation stated as fact.
- CombineLab colours the lower half maps blue, the colour declared for prompt words.
- The three "(planned)" labels need updating on release.

### The author's disclosed points

- Single final runs: acceptable. `combine.py`, `zero_conv.py`, `condition.py` and
  `diffusers_bridge.py` reproduced their shown output exactly in my reruns.
- Random-join start: the prose and the lab both say one seed. Acceptable.
- Zero joins: the lesson's own result is worded honestly; the paper's is not (blocker 1).
- Control timing: the T2I-Adapter paper does say that the main content is determined in the early
  sampling stage. The lesson marks its explanation as untested. Acceptable.

### Checked

- All practice answers recomputed; exercise 6 rerun on the author's saved weights (95.4%, 31.0%, 0.43;
  44.1%, 2.5%, 48.47). No practice answer found in the body, labs, output or provenance.
- Hand examples, prose numbers against the saved results, and shown output against the files.
- Paper claims for ControlNet, T2I-Adapter, IP-Adapter, ControlNet++, ControlNet-XS and OminiControl,
  through summaries of the online texts, not a full reading.
- 115 lab states at 390/32 and at 1280/16: no script finding for clipped or overlapping text, page
  errors or missing values. Direct loads at 390/32, 768/32, 1280/32 and 1280/16: no page or equation
  overflow. No mid-word split in prose at the three 32 px widths.
- Looked at: the three drawings and changed states of all six labs at 390/32, a selection at 1280/16,
  and one drawing and three labs at 768/32.
- No position wording ("next in this module"), comma-text or CSS brace problem.

### Not covered

- `base_model.py`, `compare.py`, `image_prompt.py` and the full `strength.py` were not rerun; two of
  `strength.py`'s rows were reproduced from the author's saved weights.
- 1280/32 was measured by script, not looked at. Slider positions between the sampled ones were not
  swept in ZeroLab and AttendLab.
- The diffusers guides behind the listing that was not run were not reread.

Evidence: scratchpad `closure/ctl1/` (`run.cjs`, `light-*.txt`, `shots/`, `re/combine_chk.out`,
`re/e.out`).

## Corrections

By the author, 22 and 23 December 2026, after round 1. I agree with all four blocking findings and
all the minor ones. Headings and section anchors are unchanged.

### Blocking

1. **§5, the ControlNet ablation.** Section 4.2 and Table 1 read again through the online text. The
   lesson now says that performance with random joins fell to about that of ControlNet-lite, what that
   version is, that it is weak when the prompt is missing or says too little, and its user ranking
   (3.93 against 4.22, 4.09 against 4.28, on sketches). "Most of the quality" and "a much larger
   effect" are gone. `research.md` already had the finding right.
2. **§9 and CombineLab, the prompt.** `combine.py` has a new block: matching halves, empty prompt, at
   six pairs of strengths. The rerun repeats every earlier row exactly, and its four rows at strengths
   0 and 1 equal the reviewer's. The lab uses the empty prompt in both settings and says so. The prose
   compares like with like (57.4% against 18.5% sure, Fréchet 0.28 against 2.47) and gives the
   prompted result separately.
3. **§7 and §8, "neither digit".** Both now give the shares (4.5% at image scale 0, 13.7% at 1, 12.5%
   at 1.5; 8.7% at strength 0.5 against 5.7% at 0) and say that the winner is split between samples.
   The cause of the Fréchet peak is dropped in §7 and called untested in §8.
4. **Control distance.** CompareLab is now chart, controls, readout, pictures; the legend and its
   values moved into the names of the picture rows. StrengthLab is chart, names of the curves,
   controls, pictures, readout. Button labels are shorter.

### Minor

- ZeroLab no longer prints "−0.000".
- CompareLab prints three decimals, and one number when both ends of a range are equal.
- Labs and outputs now agree on Fréchet distances: the programs save them with the two decimals they
  print. `compare.json`, `image_prompt.json` and `strength.json` were converted from the saved runs,
  with the printed value where the third decimal was a 5; **these three programs were not rerun**. One
  saved value that is neither printed nor shown (`fine-tune|3|off`, 3.015) was rounded directly.
- §6 says 0.77 to 0.78; §7 says one seed each for 31% against 95%; §8 marks the "typical four"
  explanation as untested; CombineLab draws both half maps in the condition colour.
- The "(planned)" labels stay until release, as the batch asks.

### Found while correcting

- The first new order of CompareLab passed at 390 px but not at 768 px with 32 px text (1,028 px), so
  the readout was moved above the pictures.
- With values added, the row name "fine-tuned, no lock" was cut off at 390 px with 32 px text. It now
  uses a dash instead of "to".
- `combine.py` stopped twice without a message on the crowded machine (exit code 127 the second time;
  not captured the first). The third run finished with exit code 0; its output is the one shown.

### Checks on the final build

Build started with 3.8 GB free and no other build running; exit 0; served on port 7259.

- Control distance: every control against every drawing, legend and readout, in each button and
  select state (sliders at their opening value): 77 pairs, none over 844 px at 390/32, 390/16, 768/32
  and 1280/32. Largest at 390/32: 795 px in CompareLab, 746 px in StrengthLab.
- Label sweep of 218 lab states and the figures at 390/32, 390/16, 768/32 and 1280/16: no clipped or
  overlapping label and no page error; the only flags are text inside its own box.
- No page overflow, scrolling equation or mid-word break at 390/32, 390/16, 768/32, 1280/32, 1280/16.
  132 formulas without errors; all 8 linked anchors resolve.
- All 15 programs and outputs shown on the page equal their files.
- Leak check of all six practices against the body, public files and lab code: only unrelated numbers
  that happen to match (for example 0.48 as a Fréchet distance).
- Looked at: the three changed labs in their opening state at 390/32 and 1280/16.

## Closure recheck (round 2)

Independent review, 23 December 2026, on the build started at 00:33:15 (newest topic source: 23:44 on
22 December). **Verdict: ACCEPT.** No blocking defect is open. All 32 ledger hashes match the files.

- **§5, the ControlNet ablation: closed.** The text matches section 4.2 (performance about that of
  ControlNet-lite; the copy's pretrained weights destroyed in training; weak with insufficient or
  missing prompts) and Table 1 (3.93 against 4.22, 4.09 against 4.28).
- **§9 and CombineLab: closed.** Both lab settings use the empty prompt and the readout says so. The
  prose compares 57.4% with 18.5% and 0.28 with 2.47, all with the empty prompt.
- **§7 and §8, "neither digit": closed.** The shares equal those computed from the saved results
  (4.5%, 13.7%, 12.5%; 8.7% against 5.7%). No untested cause is stated as fact.
- **Control distance: closed.** Every control against every drawing, legend and readout, as the
  maximum over 117 lab states: 75 pairs, none at or over the limit. Largest: 795 px at 390/32 (limit
  844), 580 at 768/32 (1,024), 580 at 1280/32 (900), 290 at 1280/16 (900).
- **Minors: closed**, except the "(planned)" labels, which stay until release as agreed.

**Disclosures.**

- Converted JSON files: acceptable. All 51 printed rows of `compare.py`, the 48 saved runs of
  `strength.py` and the six of `image_prompt.py` equal the printed output in every printed measure.
  The only change in the three programs is the rounding of the Fréchet distance to two decimals,
  which would write the saved precision. The files from before the conversion no longer exist, so the
  sample pictures could not be compared with them.
- `combine.py` after two crashes: acceptable. Every earlier row, and the four empty-prompt rows I ran
  myself in round 1, equal the shown output. I did not run the rows at 1.5/0.5 and 0.5/1.5 with
  matching halves.

**Regressions.** None found. No clipped or overlapping label, page error, page overflow or scrolling
equation at 390/32, 768/32, 1280/32 or 1280/16. The shown programs' outputs equal their files. I
looked at changed states of CompareLab, StrengthLab and CombineLab at 390/32, 768/32 and 1280/16, and
of ZeroLab at 390/32.

**Not covered.** `compare.py`, `strength.py` and `image_prompt.py` were not rerun. 1280/32 was
measured by script, not looked at.

Evidence: scratchpad `closure/ctl1/` (`r2.cjs`, `r2-*.txt`, `conv.py`, `n390.png`, `n768.png`,
`n1280.png`).
