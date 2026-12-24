# Plan for the network runs, written before the new test set is scored

23 December 2026. Author's record.

**What is already known.** Pilots on the first version of the roads (one seed, scored on those test pictures) have been seen by the author and the reviewer, so the meaning of R1 is not fixed blind. They showed: a network trained at one focal length reads other cameras by about 90/f; mixing cameras with metric labels did not ruin training; canonical labels helped mostly on the road. For R3: box error .096 (view from the right), .142 (view from further forward), .057 (labels), against .304 for the box-row rule; road error of the forward arm 2.5.

**What changed after the pilots.** (1) The road texture no longer fades with distance by a fixed rule. It fades by the size of a pixel's footprint, so the doubled world and the "twice the focal length, twice as long" world give identical pictures to rounding (checked by `road_scenes.py`). (2) New training sets (seeds 101-103, 111). (3) Validation pictures (seeds 201-203). (4) A new test set: 200 scenes, seed 301, the same scenes at f = 60, 90, 120, 180 and at f = 90 turned 3 degrees down and up. R3 test: 200 scenes, seed 311. Box textures are still in metres and box sizes typical, so f remains guessable from the picture; the page says so.

**Step count.** One validation run of the mixed cameras with metric labels, seed 100, at 1,400, 2,800 and 5,600 steps. Take the smallest count whose box error is within 10% of the best. The same count is used for every arm. If a run cannot finish in its slot, continue it in another call.

**R1, seeds 1, 2, 3:** one camera; mixed cameras with metric labels; mixed cameras with canonical labels. Test at four focal lengths. Report, for each seed: error on road and boxes, median reading / truth on the road. Compare with 90/f, the row rule and the box-row rule.
- May say: what this small network does on these drawn roads. May not say: anything about photographs, that canonical labels are needed, or that they repair objects unless the box column shows it at every f and seed.

**R2, seeds 1, 2, 3:** the one-camera network of R1 and one trained with random tilt up to 3 degrees, both tested 3 degrees down and up. For pixels 5 to 12 m away, compare the median reading / truth with what the contact row alone predicts.
- If the network's ratio is close to the row's prediction on boxes as well as road, it leans on the contact row. If it is between 1 and the prediction, it does so in part.

**R3, seeds 1, 2, 3, 2,000 steps (the pilot's count, fixed):** second view from the right, from further forward, and labels. Success for an arm: box error below the box-row rule in every seed. The order between the arms is not a result: losses differ. The motion is given.

**Reporting.** All seeds are printed. Three seeds are three values, no interval. Nothing is rerun because of its result.

> **Correction, 24 December 2026 (after the closure review).** The last sentence did not hold. R3 seeds 1 and 2, all three arms, were trained again *after* their results had been seen: the large road error of the forward arm led to a longer report, and the networks had not been saved. Settings and training code were unchanged. The page now shows both sets. The two mixed-camera arms of R1 are also trained again after seeing results, under `range-split-protocol.md`.

## Step count chosen (validation only, before the test set was drawn)

Seed 100, mixed cameras, metric labels; error on validation boxes / road: 1,400 steps .104 / .032; 2,800 steps .081 / .023; 5,600 steps .076 / .027. Best .076, limit .0836, so **2,800 steps** for every arm of R1 and R2. (The 5,600-step call printed its scores and was then stopped by its 300 s limit before saving the record; the printed scores are used.)

## Change after seeing R3 seeds 1 and 2

The forward arm's road error (1.8) came almost entirely from the lowest rows. A look at 12 saved test streets showed errors of 5 to 11 times the depth from row 58 down, where the road leaves the second picture when the camera moves 1 m forward, and small errors elsewhere. The loss masks such pixels. The scoring part of `learn_from_views.py` was therefore extended: it now splits the error by whether the point still falls inside picture 2, and prints the two rules. Training, seeds and steps are unchanged; all three seeds are run with the longer report, and those numbers are the ones shown. The error by distance from the centre was about the same for the sideways and the forward arm (.24/.22 and .27/.34 within 8 px), so the expected "failure at the centre" is not claimed.

## Outcome (24 December 2026)

All nine planned arms of R1 and R2 and the nine of R3 ran once on the graphics card (RTX 2060, PyTorch 2.6). R3 seeds 1 and 2 ran twice, because the report was extended.

- **R1.** The one-camera network reads the road at 1.47-1.49, 1.00, .75 and .50 times the truth at f = 60, 90, 120, 180 (90/f = 1.5, 1, .75, .5). Mixed cameras with metric labels: 1.02, 1.00, .97-.98, .71-.74. Canonical labels: 1.00, 1.00, 1.00, .99-1.00. Boxes at f = 180: .36 one camera, .24-.25 metric, .26-.29 canonical. Canonical labels therefore repaired the road, as the same multiplication does for the row rule, and not the boxes.
- **R2.** Boxes 5 to 12 m away, 3 degrees down / up: row alone predicts 1.30 / .81; trained level 1.14-1.22 / .81-.84; trained with tilts 1.01-1.02 / .97-.99.
- **R3, longer report.** Box error .118 .122 .141 (right), .158 .206 .160 (forward), .065 each (labels), all below the box-row rule's .312.
- **Two trainings with one seed differ.** The first runs of seeds 1 and 2 (road / boxes): right .224/.127 and .215/.121; forward 1.785/.160 and 1.826/.202. The second: right .183/.118 and .131/.122; forward .228/.158 and 2.023/.206. Settings, seeds and training code were the same; the graphics card is not exactly repeatable. The box errors moved by less than .01. The road error of the forward arm depends on what the network says for places outside picture 2, where the loss has no term except smoothness. The page shows the second runs, splits the road by inside and outside, and states the two values of seed 1.

A fault in the scoring of the *rules* on tilted pictures of the turning-camera set (they used the level road mask) was corrected afterwards; no number on the page or in this file came from it, since the network's tilt ratios use the true tilt.

**Extra runs for the printed output.** After the programmes' reports were extended (the tilt line, the corrected rules, aligned columns), one more run of each was made only to print their output: one camera, seed 1 (f = 90: road .016, boxes .069; tilt ratios 1.23 and .81), and the view from the right, seed 1. The tables keep the planned runs; the page says that the printed runs are extra ones.

## Rerun of the two mixed-camera arms: frozen before the runs (24 December 2026, 07:30)

Protocol `range-split-protocol.md` SHA-256 2286503abcac065fba679b28fd8c9e39beb0a9679375b4d76666c1dd89c23bdc; `train_depth.py` 373e2457e8f5fd178c7b7f766fed865c858d98f32fc5eea86ff29282f5a553bf; `road_scenes.py` c8e2863f1263f663dd21efa6f312f919c3983cab034cd1f0fd3c27e2c2a65636. Training code, data, settings and seeds as in R1.

**Outcome of the rerun (24 December 2026).** Six runs, once each, with the hashed programs. f = 180, boxes, seeds 1, 2, 3:

| | total, first | total, rerun | inside 3.08 to 66.02 canonical m | nearer |
| --- | --- | --- | --- | --- |
| metric | .235 .254 .247 | .245 .257 .246 | .289 .319 .299 | .203 .183 .187 |
| canonical | .269 .292 .257 | .251 .271 .269 | .121 .133 .128 | .635 .639 .656 |

Median reading / truth: canonical 1.01-1.02 inside, 1.51-1.58 nearer; metric .67-.70 inside, .96-1.02 nearer. By the frozen rule: inside the range the repair holds for boxes too; nearer it fails, worse than plain labels. This replaces the sentence "and not the boxes" under R1 above.

Box totals at the other focal lengths, first / rerun. Metric: f60 .086 .089 .080 / .083 .095 .085; f90 .065 .065 .061 / .061 .066 .063; f120 .088 .091 .084 / .084 .089 .088. Canonical: f60 .082 .101 .067 / .070 .082 .085; f90 .067 .084 .056 / .058 .068 .066; f120 .083 .103 .075 / .074 .086 .084. The page's main table keeps the first runs.

**Tilt, the two mixed-camera networks (scored in every run, first shown after closure round 1).** Boxes 5 to 12 m, 3 degrees down / up. Canonical: first 1.21 1.21 1.24 / .80 .79 .80, rerun 1.22 1.24 1.26 / .81 .82 .81, as the row predicts. Metric: first .88 .99 .84 / 1.18 1.04 1.11, rerun .86 .95 .88 / 1.17 1.06 1.14, the opposite way. The cause was not studied. R2 planned only the one-camera and the turning networks; the page now shows all four.
