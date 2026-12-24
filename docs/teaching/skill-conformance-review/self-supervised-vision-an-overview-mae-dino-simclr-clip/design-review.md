# Self-Supervised Vision: An Overview (MAE, DINO, SimCLR, CLIP): design review record

## Design review (24 December 2026)

Independent review of `research.md`, revision 1. **Verdict: CHANGES REQUIRED** (12 items). The central question is right for a short map, the plan was written before the runs, and the four paper comparisons spot-checked below match their sources. The main faults are claims stronger than the runs, a baseline that changes one conclusion, a lab rule that is not true as stated, and length.

**Opened.** `research.md`; the pilot scripts, plan, scores and picture sheet; the CLIP block in the module terms; the topic note; the manifest. Through a page-reading tool: *Foundations of Computer Vision*, chapter 30 (canonical treatment); SimCLR 2002.05709; MAE 2111.06377; DINO 2104.14294; BYOL 2006.07733; 2008.05659; 2407.12210v2; DINOv3 2508.10104v1 (3.1, B.2, B.5); abstracts of 2310.19909 and 2304.12210; the licence files, licence lines or model cards for SimCLR, MAE, DINOv2, DINOv3 (repository and Meta's page), CLIP, SigLIP 2, Perception Encoder and EUPE.

**Run.** On copies of the pilot scripts, development pictures only: four more colour trainings (seeds 3 to 6), one colour training with changed hues, giveaway tests, a draw-by-draw comparison with raw pixels, and the hand numbers.

**Not checked.** Whether longer training removes ripeness in every seed (a 3,000-step run was queued and withdrawn before it started). More than one seed with the changed hues. More seeds of the plain and mirror trainings. PASS, 2007.13916, 2010.15052, the DINOv2 data section, Cookbook section 3.3 and the full text of 2310.19909. Archive dates of the repositories. The published sibling lessons were not re-read; the boundary table was judged from the author's account.

### Points decided

1. **Prediction training: leave it out of the table.** Say that it was tried with three seeds, that its error (0.021) was close to that of the average picture (0.0235, roughly comparable), and that this is not evidence against the method. No longer run is needed.
2. **Frozen CLIP: drop it.** No sentence in the page needs it.
3. **Three seeds are not enough for the ripeness sentence.** Seven colour runs are now available (item 1). The author repeats seeds 0 to 6 on the final pictures.
4. **"Shape with 16 labels 0.94 to 0.95 in every seed" comes from the same three colour runs** as the ripeness numbers: one training, two tasks. That is the point of the example, and the page should say so. With seven seeds the range is 0.93 to 0.95.

### REQUIRED

1. **Change the ripeness claim.** Fraction correct on ripe, features before the head, seeds 0 to 6 (seeds 3 to 6 are mine):

   | Test | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
   | --- | --- | --- | --- | --- | --- | --- | --- |
   | nearest | 0.89 | 0.51 | 0.53 | 0.56 | 0.53 | 0.68 | 0.52 |
   | linear, 1,000 labels | 0.98 | 0.58 | 0.63 | 0.68 | 0.61 | 0.84 | 0.68 |
   | linear, 16 labels | 0.77 | 0.51 | 0.50 | 0.53 | 0.52 | 0.58 | 0.51 |

   "Removes ripeness" is false: with 1,000 labels a linear layer still reads some of it in every run. The page may say: "Turning the colours made ripeness much harder to read in most runs. How much was left differed from run to run, and a linear layer with many labels always found some." The central sentence becomes: the changes you call harmless decide what training **stops rewarding**; what is then lost must be measured. Print every seed. Change the opening too: "cannot tell ripe from unripe" is untrue of seed 0. Name the seed used for the opening and for drawing 3, chosen by a rule written before the test.
2. **Close the colour leak.** A turn about the grey axis keeps each pixel's grey level and its distance from grey. Ripe hues (centre 0.015) and unripe hues (centre 0.30) are not a third of a turn apart, so the two classes differ slightly in those numbers. Two such numbers from the body give 0.57 on ripe with a linear layer. The section 3 formula calls this correlation 0, which is not exact here. Draw the hues as h and h + 1/3, with the same spread: a third of a turn then maps one class exactly onto the other, and the same test gives 0.48. My one run with that change still read ripe at 0.70 with 1,000 labels, so item 1 stands. Keep the turn-proof test as a printed check.
3. **Separate what must happen from what was found, for the mirror.** By construction: the mirror image of a drawn fruit is an equally likely fruit with the other side, and with a mirror half the time both have the same set of views. The loss therefore gives no reward for telling them apart. Found: this network really stopped showing side (0.49 to 0.51 nearest; 0.52 to 0.55 linear). It need not have, since the untrained network reads side at 0.91 to 0.98. Say both. The same wording serves colour once item 2 is done.
4. **Put raw pixels, the untrained network and mean colour in the same table as every result, and correct the conclusion.** "The gain from training without labels shows with 16 labels" is not true in general. Against raw pixels on the same ten label draws:

   | Training | Kind, seeds 0, 1, 2 | Side, seeds 0, 1, 2 |
   | --- | --- | --- |
   | plain | +0.11, -0.08, -0.05 | +0.01, -0.04, +0.02 |
   | colour turned | +0.30, +0.30, +0.30 | +0.12, +0.13, +0.12 |

   Only the colour training gains reliably. The plain training is worse than raw pixels on kind in two of three seeds. State what that means: the drawn task is easy (pixels reach 1.00, 0.996 and 1.00 with 1,000 labels), so this experiment shows what a change list does to features. It does not show that training without labels is worth doing. Papers carry that claim.
5. **Correct the rule of the first lab.** "The exact optimum for three independent properties" holds only for weighted sums of the three. A product can tie or win: with a mirror chance of 0.25, ripe, kind and ripe x kind all have correlation 1.00 while side has 0.25, so a free description with room for three would drop side. State the restriction in the lab. No control moves kind, so it always ranks first or ties: say that this is why it survives. Tie the redraw control to section 3: a fully random turn is redraw chance 1, and the trained network still kept some ripeness, because the formula describes the ideal and the run does not reach it.
6. **Give each family's cheat and what blocks it as one small exact table.**
   - Views: a constant answer costs 0 under plain agreement. With other pictures as candidates it costs ln of the number of candidates: ln 255 = 5.54 for 128 pictures with two views, close to the 5.5 seen at the first step of the runs. That is the loss of a constant answer, not a maximum.
   - Teacher: certain collapse costs 0. Centring turns that shared target into an even one, so a student that is certain by logits (4, 0) now pays 2.02. Sharpening pulls away from even answers but cannot separate targets that are exactly equal. DINO reports that the two together suffice **with a slowly moving teacher**, and that its set-up failed without one. Do not write that centring and sharpening alone prevent collapse.
   - Prediction: the target is fixed pixels, so a constant answer does not reach 0; it pays the spread of the pixels. The cheats are copying neighbours and answering with the average.
   - Caption: a constant answer costs ln N. Two pictures with the same caption cost at least ln 2 **in their own rows, and only when both are in the batch**. Say "for those two pictures", never "the loss".
7. **State where the published rankings swap and where they agree.** Both reversals use the same models in one source: MAE against MoCo v3, ViT-L (75.8 / 77.6 linear, 85.9 / 84.1 tuned); BYOL against MoCo v2, ViT-S (71.4 / 72.7 linear, 66.6 / 64.4 nearest). Print beside them that over 26 models the linear and nearest rankings almost agree (0.99, on ImageNet itself, with normalised features). The swap is an exception between close models. That study also lists MAE at 26.6 nearest without normalisation and 47.7 with it (a tool read this from Table S.2: confirm it in the text). It is the best single example of an unfair comparison and belongs in section 8. In our own table, state the normalisation used by each test.
8. **Correct the DINOv3 licence row.** There are two texts. Meta's page is dated 14 August 2025 and asks for "Built with DINOv3". The repository's LICENSE.md is dated 19 August 2025; I found no such line in it, and it asks that publications acknowledge use. The repository README points to that file. Name both with dates, and tell the reader to read the one that comes with the weights they download. The EUPE row is right: its licence file is titled "FAIR Noncommercial Research License" (18 August 2025), although its README shortens the name. For DINOv2, give Cell-DINO code (CC BY-NC) and weights separately.
9. **Shorten to seven sections, five drawings, one lab, four programmes, four practice tasks.**
   - Sections: 1 one question, four answers; 2 agree across two views; 3 the fruit that lost its colour; 4 three other demands (hidden parts, a teacher, a caption: one paragraph and one small case each, closed by the item 6 table); 5 choose for a real task; 6 compare fairly; 7 whose pictures.
   - Drop drawing 2 (the lab shows it) and drawing 6 (make it a table). Drop the second lab: section 3's table already holds those numbers, and a viewer of saved scores adds controls but no new question. Drop `frozen_clip.py`.
   - Keep practice 1, 2, 5 and 6. Fold the reading of a falling loss into 6 if wanted.
10. **Make the page finishable without the self-supervised module.** All its lessons are unpublished. No sentence may need one of them: each family needs its own definition here, and planned lessons appear only in the ending list and one boundary line. Image Classification is now in the manifest, so remove "(planned)" and link without an anchor.
11. **Read before citing.** Every ledger row marked "tool" must be found in the text of the paper before its number appears, or the sentence goes. For *Battle of the Backbones*, only the abstract was read: either read the task tables, or say "in its abstract". "Often the strongest at equal size" is not what the abstract says. It says that supervised convolutional networks from large labelled sets did best on most tasks, and that at equal architecture and similar data self-supervised models were highly competitive.
12. **Fix the stage 2 test before running it.** Write down now: new picture seeds for the labelled and test rows; seeds 0 to 6 for colour and at least 0 to 2 for the others (at most 15 trainings); features before the head as the reported ones; the seed shown in drawings; intervals for paired differences that resample test pictures, with training seeds listed separately. Say that seeds 0 to 6 were already seen on development pictures. If the hues change, every training is repeated.

### Overlap

- No conflict with the CLIP block: "paired caption" and the ln N wording agree once item 6 is applied. CLIP keeps zero-shot use, prompts and printed-word attacks; here printed words get one clause and a link.
- Vision Transformers keeps the teacher's arithmetic. The certain collapse is new here and may stay.
- **To hand over when the self-supervised lessons are written.** Contrastive Learning: temperature, number of candidates, the head. Barlow Twins & VICReg: the spread rule in full. Self-Distillation: why a predictor or centring works, and the moving teacher. Masked Autoencoders: a prediction model trained long enough to compare, with this pilot's failure as a warning. SSL Theory: which descriptions are optimal, including products. They may reuse the drawn fruit and the seven-seed table, but should not repeat the choosing table or the comparison rules.

### Checked and sound

- Hand numbers: 0.5625, 0.25 and 0 by simulation; (1-2f)^2; 2(1 - correlation); 0.325; ln 2.
- Classes are balanced (0.50 each). Mean colour says nothing about kind or side, and body area says nothing about any property. Leaf height gives 0.60 on kind, a consequence of drawing long fruit taller: mention it in the programme's notes.
- SimCLR Table 3; MAE Table 1 and ADE20K; DINO Table 2; BYOL's 9.1 and 22.2; 2008.05659 Tables 1 and 2; DINOv3's 17 billion, 1,689 million and income figures: all as in the ledger. The part of the DINOv3 page that I read says nothing about consent or faces.
- The canonical chapter has the same drawn experiment in reverse (crops alone keep colour and lose shape). The author states the difference honestly.
- No picture of a person is shown, and the page separates public from agreed. Keep the chest X-ray task about data handling, with no diagnosis.

### Suggestions

- Say once that a full random turn is far stronger than the colour change used in SimCLR, after reading its appendix.
- In the choosing table, put "what would change this advice" in the last column.
- DINOv3's appendix says earlier layers bring only slight gains and calls the last layer a good default. Add that to the sentence on layers.
