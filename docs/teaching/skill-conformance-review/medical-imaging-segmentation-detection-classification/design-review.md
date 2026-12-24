# Medical Imaging: design review record

## Design review (24 December 2026)

Verdict: **CHANGES REQUIRED** (13 items). A strong design: the unit, the spacing, the patient, the reference, the study. All hand numbers are right. The main faults: the drawings do not have the property the main experiment rests on, half the trainings show something already drawn in, and patient scores can be right for the wrong reason.

**Opened.** research.md in full; Segmentation (mask IoU and Dice, boundary IoU, ignored pixels) and Image Classification (split by source, the hospital row) as published; the Object Detection block of the shared terms; the pilot script `p2.py`. In the author's saved texts, at the cited passages: LUNA16's scoring section, Maier's table 8.1, Yagis, Zech, Kim, PRAIM, LungIMPACT, and the abstracts of MASAI, Dratsch and Lehman. Myself: NCI's lung screening page (updated 17 April 2025) and the abstract of a Korean lung density study, both through a page reader.

**Run (processor, seconds, no network).** Every number of section 5; the geometry of balls and tubes in the generator; the hit rule and visibility of small balls on both slice thicknesses; interval widths for the planned test.

**Not checked.** Object Detection's research.md beyond a search for overlapping words (no hit); the generator (not written); the DICOM and FDA pages; the 2026 thin-slice paper; Metrics Reloaded and nnU-Net beyond a search; no pilot was rerun. PMC refused my page reader, so two lung-density papers and one on overdiagnosis were seen only as search summaries.

### REQUIRED

1. **Balls and tubes can be told apart in one slice. Fix it or stop saying otherwise.** Tubes are at most 9 mm thick, balls up to 18 mm. A bright area wider than 9 mm in both directions can only be a ball: that is 54% of nodules in their middle slice and 35% of random slices through a ball. The other way round, only about one tube cut in ten looks round (sides within 10%), if directions are even. So a one-slice method has a strong clue that drawing 4 and the text deny. Give tubes the same range of widths as balls, print the share of nodules with this clue, and add "largest width that fits inside a bright area" to the giveaway checks.

2. **The equal-volume tube does not always exist.** A 5 mm ball has the volume of a 3.6 mm tube only 6.4 mm long, or of a 9 mm tube 1 mm long: a stub or a coin, not a vessel. A length of at least three widths is possible only from 5.9 mm ball size up. Set a minimum length of three widths, choose the width to fit, and allow thinner tubes. Repeat the giveaway checks, adding tube length and number of tube ends inside the lung.

3. **Four trainings instead of eight.** Drop the one-slice network. That neighbours help is put in by equal brightness, its size is set by our mix of directions and widths, and drawing 4 with the one-slice rule shows it without training. Keep one network (five slices): two learning rates on set 1, then the better on sets 2 and 3. It has a job of its own: section 7 needs a method that learned one grid, and nobody knows beforehand which scanner difference costs it most. If the timing run shows more than 3 minutes, shorten as planned.

4. **Same care for the rule, and its advantage named.** The rule is tuned on 180 training patients plus validation, while each network sees 60. Tune the rule on the same 60, once per training set, and choose on the same 60 validation patients. Its score, roundness, is the very property that defines a nodule in the generator. Say that beside the result, not only if it wins. "The rule wins" and "the network wins" are both results about drawings.

5. **A patient can be called for the wrong reason.** Patient sensitivity from the highest mark counts a patient with a missed nodule as found when a vessel was marked. Report three counts at the fixed limit: called with a hit on a nodule, called only through a false mark, not called. Put it in Lab C. It is the best argument in section 5 for looking below the patient score.

6. **Complete the mark scoring.** State: false marks are averaged over all scans, with and without a nodule (and print the value for scans without); lesion sensitivity pools nodules, so a patient with three counts three times, therefore resample patients; one mark can hit one nodule only, the nearest; at most 100 marks per scan, as in LUNA16; marks on findings that the reference left undecided are dropped there, neither right nor wrong, which ours never need. A nodule joined to a vessel gives one mark whose centre may lie outside the nodule: count these separately, for the rule and the network. The 2.5 mm floor is harmless: in my test the centre error was about 1 mm for 5 to 6 mm balls in 5 mm slices, and no visible ball fell outside.
   At 1/8 false marks per scan, 60 validation patients give 7 or 8 marks: choose by the mean of the seven rates as planned, never by the first alone. With 100 patients with nodules, lesion sensitivity has a half-width of about 6 points; per size band give counts.

7. **Section 7 must separate "cannot be seen" from "cannot be recognised".** On B, 28% of 5 mm balls and 5% of 6 mm balls never pass -300 HU at all (none are lost on A). Print this share, computed from the drawing, beside each method's loss. Say how 5 mm slices reach the network (resampled to 2.5 mm, by which method). Use the same noise draws in all conditions. The lung area comes from the generator: a real program would also lose the lung when the number scale is wrong; say so.

8. **What section 7 may conclude.** Allowed: "in our drawings, reading the header repaired this and not that". Not allowed: how much a hospital program loses, which difference matters most in hospitals, or that resampling is enough. Beside the chart stand: the 2026 nodule study (31.4% of 105 nodules under 10 mm in 5 mm slices; 61.0% after computed thin slices, with 16 of the 80 invented), marked as read in the abstract; LUNA16 leaving out scans thicker than 3 mm; Zech for a change of hospital, with the note that its X-rays differ in patients and share of illness as well as in machines.

9. **Cut the coin toss to a paragraph.** Image Classification already shows the mechanism with colours, names patients in its table, and gives the reason. A run with random labels adds a number that is fixed by the setup. Yagis did it with real scans: about 96% by slice and 50% by patient, with random labels. Use that, link Image Classification, drop `coin_toss.py` and run A. Section 3 then has room for its own subject: patient, study, slice and lesion as units, and errors that add up over a scan.

10. **Lung value: keep -850 HU, and say why the book differs.** Two independent signs support it for a deep breath: a study of healthy non-smokers gives -837.58 HU as its limit of normal for mean density on breathing in, and a search summary of another study of healthy adults gives means of about -838 to -859. Maier's table says -600 to -400 for "lung" without naming the breath. Before the page cites anything, open one of these papers through your own route (Zach and others 2012, 92 healthy non-smokers; Oh and others 2012, J Korean Soc Radiol 67:341). If neither can be read, write "our choice". With -600 the partial-volume example would fail: the 3 mm ball would be at -216 and pass the -300 limit. One more slip: muscle is 45 in the generator and 55 in the table. Use one value.

11. **Correct one claim and limit the abstract-only ones.** Dratsch: 79.7% and 19.8% are ratings when the program's suggestion was *right* and when it was *wrong*. They did not "fall" from an unaided level; none is given in the abstract. An abstract may carry its own printed result with its numbers of people and the study type. It may not carry a statement about how the study was done, why it came out so, or what it did not measure. So "deaths not measured" for MASAI needs the paper or its protocol; write "the abstract reports no deaths". Wen: "may have had". Zech's row in Image Classification already gives .93 and .82: here use .861 for the hospital alone and link for the rest.

12. **Overdiagnosis has a source.** The National Cancer Institute's lung screening page for professionals: a diagnosis of a condition that would not have become clinically significant had it not been detected by screening; it rates the evidence as fair and the size as uncertain. Cite it with its date. Do not give a percentage: published estimates differ widely.

13. **Route and order.** "Where the truth comes from" belongs on the short route: section 5 scores against a reference, and practice 5 uses one. Keep its first half there (tissue, follow-up, panel, report; readers who disagree; who never got a truth), with LUNA16's falling counts 2,290, 1,602, 1,186, 777 as the picture. The core of 6, "count the patients with the finding", goes on the route too; enriched sets and balanced sampling stay deeper. With item 9, sections 1 to 6, the first half of 7 and 8 form the route.

### Answers to the seven questions

1. **Rule against network.** Keep both, with four trainings (items 3 and 4).
2. **Coin toss.** Built in, and too close to Image Classification. Paragraph with Yagis (item 9).
3. **Lung value.** -850, with a source to be opened (item 10).
4. **Sections 5 and 6.** Keep apart. 5 is already the heaviest section, and 6 answers its own question.
5. **Predictive value.** Enough: one recalled line, one control. The control must say that false marks per scan also change with the share of patients with nodules.
6. **Section 4 on the longer route.** No (item 13).
7. **Lung area from the generator.** Acceptable, equal for all, with the sentence in item 7.

### Hand numbers, all recomputed

| Item | Result |
|---|---|
| Opening: 30 and 12 mm exact, 6 mm missed | Dice 0.9963; mean over the three spots 0.667; 2 of 3 found |
| Window table | all 21 values agree (rounded to the nearest step) |
| Volumes, x1.26, spacing x2.04 and x4.08 | agree |
| Partial volume at -850 | -138 and -316 |
| 0.99 to the power 100; share needed for 95% | 0.366; 0.99949 |
| 19 of 20; 190 of 200; 0 of 30 | 0.764 to 0.991; 0.910 to 0.973; up to 0.114 (exact method 0.116) |
| Predictive value | 0.90 and 0.083 |
| Two hospitals pooled | 0.786 |

The opening spots are a calculation: the generator draws nodules of 5 to 18 mm only, so do not present the 30 mm spot as one of its scans. State that the 0.996 counts the volume of all spots together; averaged over spots it is 0.667. That is the lesson in one line, and it extends Segmentation's "averages can hide more".

### Care

Sound as planned: "drawn" beside every picture, no real patients, no "ill", one sentence that this is no medical advice. Add to that sentence what a worried reader should do: ask the doctor who ordered the scan. Lab A must not invite uploads. The LungIMPACT row stays the main case for section 8; its numbers (report 47.0 to 34.1 h; diagnosis 46 and 44 days, ratio 0.98, 0.83 to 1.16) agree with the text. "Cleared" is defined where first used. The groups missing from data rest on Daneshjou and Seyyed-Kalantari, which the author read in full; I did not check their numbers. Every dated row carries its date.

### Overlap

- Segmentation keeps J, D, the outline scores, two people drawing, ignored pixels and U-Net. Medical Imaging adds volume, lesion counts and empty scans; give the rule for an empty scan (left out of the Dice average, its false marks counted) and link Segmentation's "absent classes".
- Object Detection: a search of its research file finds nothing on marks per scan. "Score limit" is its word and fits. Say once that a mark is a point with a score, not a box, so box IoU is not used.
- Image Classification: item 9. Evaluation Metrics: predictive value recalled only.
- 3D Vision's voxel is a cube of its own choosing; here a voxel has three measured lengths. One line in the terms file.

### Suggestions

- Lab B: let the learner see a wide ball too, with the question "which of these could you name from one slice?" after item 1.
- Drawing 8 with seven conditions and two methods: counts of nodules found, not only shares.
- Practice 4 should not reuse the patients-in-both-parts error as its only leak: add one patient with two studies under two numbers.
