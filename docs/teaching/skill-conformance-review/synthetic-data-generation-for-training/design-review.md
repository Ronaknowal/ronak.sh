# Synthetic Data Generation for Training: design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** A strong, modest design with a real target, a real rival and a text for every outcome. Four things in the comparison must change before training: the 50 looked-at labels need their own control, the shares tried leave out both "none" and "a little", the augmentation arm must get the same idea of variation as the renderer, and the ban on earlier models must cover more than one lesson.

**Opened by the reviewer.** The prototype renderer in appendix A; `nlpcv-terms.md` for box and mask rules; the published lessons that use the UCI digits (found by search in the source); through a page reader that summarises: Azizi and others, Geng and others, Carlini and others section 4, and the arXiv pages of 2602.19946 and 2605.27495. The author's canonical treatment, *Foundations of Computer Vision* chapters 35 and 36, I did not open.

**Run by the reviewer.** The hand calculation, the practice answers and the batch arithmetic. I opened no row of the test or development set.

## The author's seven questions

1. **Scanned handwriting.** Enough, and honest, as long as the page never writes "photographs" for it (R6).
2. **Thirteen runs.** Yes, with one exchanged: 50 + 50 looked-at digits in place of the run without barred 7s (R1).
3. **Two renderers.** Keep both. The repair is a legitimate use of labelled pictures that are neither development nor test, if its price is paid in the comparison (R1).
4. **Development at 200.** Keep it. The 250 control answers the objection. State it beside the result.
5. **Hand calculation.** Right, and close enough with its condition; add one sentence (R5).
6. **Generator fitted to 50 digits.** Arguing it is enough; training it would teach nothing more.
7. **Pilot P1.** Approved: random numbers only, 200 steps, the largest group of copies, reports time and peak memory.

## Recomputed

- w* = v/(g² + v): 0.21, 0.051, 0.91; harm beyond 0.42, 0.10, never; errors 0.0285, 0.0237, 0.0066 against 0.024, 0.0048, 0.024: agree. Lowest error 0.0189: agrees.
- Batch: 0.79 real digits, 640 looks and 8 looks: agree. Practice 1 (0.67), 2 (0.208 / 0.416 and 0.050 / 0.100) and 3: agree.
- Mug [1,1,5,5] behind a plate from x = 2: visible [1,1,2,5], IoU 4/16 = 0.25: right.

## REQUIRED

**R1. Pay for the 50 digits that were looked at.** Arm E uses 50 training labels and, through R2, 50 more. Its rival B could have trained on those same 50. Add the control **B on 50 + 50 looked-at digits**, B's settings, no new choices. Main measure stays E minus B; directly beside it stands E minus this control. If E beats B but not the control, the page says: "Looking at 50 digits to build the program was worth no more than training on them." Drop the run without barred 7s: the test file does not say which 7s are barred, so its effect could only be guessed from all 7s. Keep that point as an argument in section 2.

**R2. Shares tried.** The grid 0.25 to 0.95 leaves out the region that the hand case calls best (0.21 and 0.05). Use w = 0, 0.1, 0.25, 0.5, 0.75, 0.95 for D and E. With w = 0, E is B: development may then say "no made pictures", and the page reports how often it did. This costs copies, not runs.

**R3. The rival gets the same ideas.** R2 varies pen width, bend and lean; B only shifts, stretches and leans. Add to B a random change of ink (all counts times a factor, limited to 0–16) and a smooth bend of the 8 × 8 grid, and the strength 2 beside 0.5 and 1. If the best strength lies at an end, extend once before the test. State that the original 32 × 32 bitmaps are not on this machine, so B works on the small grid while the renderer works on the large one: an advantage of the renderer that we name.
- Add one floor: nearest neighbour on the 50 with their changed copies. It is the strongest cheap method.

**R4. Time and queue (estimate, not measured).** About 500 copies in all, a small network, at most 3,000 steps: roughly 10 to 20 minutes on the RTX 2060 and well under 2 GB with 120 copies at once; on the processor some hours. So: graphics card, **two** `gpu.sh` jobs (choosing; result and controls), saved by temporary name. If the pilot shows more than 40 minutes in total, drop the 0.008 learning rate for all arms alike, not an arm.

**R5. The hand calculation.** Its result is the shape. Add: "To use the formula one must know g, and g is what we do not know. That is why the share is chosen on real development digits." Say once that a classifier is an analogy, as the design plans, and do not mark w* on any result figure.

**R6. What the page must admit about the test file.**
- "Opened once" is true for these arms only. `.tes` is also `load_digits`, and many lessons on this site fitted or scored models on it. Write: "Other lessons used this file for other models. We had read that nearest neighbour with thousands of real digits reaches about 98%."
- Development shares writers with the 50; the test has 13 others, no names in the file. Intervals say nothing about new writers beyond these 13.
- The table of ranges comes from the look set. It may be shown for R1 only, as "what we saw while building", with five drawing seeds, and never beside a test score. No look-set score for R2: it was built from those digits.
- "At least 1 point" is our own line, about 18 of 1,797 digits. Say so, and always print the interval, so that a reader with another line can judge.

**R7. Widen the ban.** The diffusion lesson is not the only one. The site's digit models in the autoencoder, VAE, VQ-VAE, GAN, energy-based, flow, diffusion, guidance, consistency, autoregressive and generation-metric lessons use `load_digits` as well. Rule for the build: no sample, weight or feature from **any** model on this site. One neutral sentence on the page is enough: "We use no pictures from models that were trained on these digits." It must not explain the leak, because practice 6 asks for it.

**R8. Words for hidden parts.** Use the terms file: Segmentation's "object mask" means the **visible** pixels. So the mug has a "visible box" and a "whole-object box" (papers: amodal). Neither is wrong in itself. The label is wrong only when it does not follow the written rule or the rule of the real test set. Change "the label can be wrong for the picture" to that.

**R9. Section 6, evidence with conditions.**
- Azizi: 69.24 and 73.09 belong to one training recipe (table 2), 76.39, 78.12 and 73.70 to another (table 4). Never one row. The generator was fitted to ImageNet's own training pictures.
- 2602.19946 is accepted at CVPR 2026 according to its arXiv page. 2605.27495 names no venue: mark it "preprint, no review stated". 2505.21574: check the same way.
- Geng: 3.8 points for generated and 17.8 for fetched pictures, 139,000 each. The introduction prints 17.7. For the fetched value, read in the table whether it is the linear probe.
- Carlini: 94 by rule, 109 after a look by hand, from 175 million pictures for the 350,000 most repeated captions: confirmed. Keep "a search for the worst case".
- "Made is not private" rests on Carlini for pictures and Stadler for tables: enough. Say that the second is about tables.
- **To read in the original:** Kar, Jaderberg, Geng's and 2602.19946's tables, 2605.27495, 2505.21574, Stadler, both licences, Wood's missing value from its table.

**R10. Scope sentence.** The title is wider than pictures. Write in the first section: "Here the made data are pictures. Text for language models is taught in Synthetic Data Generation for Pre-Training, new table rows in Imbalanced Learning." Robots and formal scores of synthetic data get their planned lessons, no more.

**R11. Route.** Section 7 (people, privacy, "test on real") may not be skippable: its rule and the record belong to the first-pass route in short form. Section 3's four-cell table is needed for practice 5, so practice 5 stays a non-core task, as planned.

## Overlap

Image Classification section 5 owns augmentation: linked, used as an arm. Bias and variance linked. No published lesson has to change; Image Classification loses "(planned)" when this is published. Object Detection and Segmentation can gain a link.

## Checked and sound

Test rows never used at design time; writers apart; equal choices for every arm; five draws for choosing and twenty for the result; result by digit before totals; no accuracy pilot; the control with 250 real digits; the outcome texts; no made face on the page; licence of the digits.

## Not checked

Any training, its time or memory; R2 (not written yet); the UCI note on the measuring step; the ray caster; sources listed in R9.
