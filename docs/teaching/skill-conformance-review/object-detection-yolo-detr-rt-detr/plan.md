# Experiment plan, written before training and before the test trays exist

Written 23 December 2026, 20:20. Programmes: `public/learn-code/object-detection/`. No model below has been trained yet, and no test tray has been drawn.

**Question.** With one small network on drawn trays, does changing only the assignment rule change the number of duplicate boxes?

**Data** (`trays.py`; scene i depends only on seed and i). Training sets A (seed 1) and B (seed 4), 3,000 trays each. Validation: seed 2, 500 trays; it was looked at during design. Test, drawn once by `groups.py`: ordinary (seed 6, 500), crowded with 10 to 16 objects (7, 300), half size (8, 300), checked cloth (10, 300), equal sizes and no drink (11, 300).

**Models.** `detector.py`: 370,519 parameters, places 16 × 16 + 8 × 8, focal loss divided by positives, box loss 2 × (1 − GIoU) + L1 / 128, start 0.01, AdamW, peak rate 0.002, one-cycle, batch 32, **2,000 steps**, mirror flips. All on the graphics card.

| Rule | Sets and seeds | Models |
| --- | --- | --- |
| one-to-many, with a guaranteed place for every object | A and B, seeds 0, 1, 2 | 6 |
| one-to-one, matching cost 2 × class + 5 × L1 − 2 × GIoU | A and B, seeds 0, 1, 2 | 6 |
| one-to-one without the class term | A, seeds 0, 1, 2 | 3 |

One pilot (one-to-one, set A, seed 100) checks that training works and how long it takes. It is not in any result. If it needs more than ten minutes or does not learn, this plan is changed here, with the reason, before the runs above start.

**Chosen on validation, per rule** (`suppress.py`, averaged over the rule's models). IoU limit: best AP among 0.3 to 0.9. Score limit: the highest at which 90% of objects are found without suppression (80% if 90% is out of reach).

**Measures on the test.** Main: AP with suppression minus AP without, per model. Second: boxes on an object per object found, at the score limit, without suppression. Also reported: AP, AP50, close pairs with both objects found, right class when the place is right, error kinds, groups.

**Comparisons.** (1) The main measure, one-to-many minus one-to-one, paired by set and seed. (2) The same, no class term minus one-to-one, set A. (3) AP of one-to-many with suppression minus one-to-one without. Intervals: 95%, 300 draws of the ordinary test trays, averaged over the paired models. The spread over seeds and sets is listed, not put into the interval. An interval that includes zero is reported as "no difference found".

**Baselines beside the results.** Blobs without learning; class from the true box alone, also with sides about one pixel off; the commonest class.

**Every run is reported.** The test is opened once. Claims are limited to duplicates of this network on drawn trays: nothing about photographs, speed, or DETR and YOLO as products.

**Note, 23 December, 22:36, before any planned run was finished.** The pilot trained in 133 s and learned (AP 73 on 200 validation trays without suppression, 72 to 73 with it). The plan is unchanged. `suppress` was made faster; it returns the same boxes (checked against the old version on 500 trays and against torchvision).

**Note, 24 December, 02:20, before the test.** All 15 runs finished. Limits chosen on validation (`limits.json`): one-to-many IoU limit 0.6, score limit 0.31; one-to-one 0.9 and 0.48; no class term 0.6 and 0.21. `groups.py` was tried on 40 throwaway trays per group (seeds 906 to 911) to find programme errors; only a number format was changed. The planned test follows, on the processor.

**Note, 24 December, 02:45.** The first test run was stopped by the ten-minute limit of the queue before it printed or saved a result. The same programme runs again with raw detections kept on disk between turns (`test_wrap.py` in the working folder). Models, trays, limits and measures are unchanged.

**Result note, 24 December.** The second attempt was also stopped by the time limit, after all detections were saved; its partial output was not read. The third turn finished. Every planned run is reported on the page. Main measure: 40.7 AP, interval 39.6 to 41.4 (six pairs, 38.8 to 42.4). Without the class term: 15.8, 15.1 to 16.4. One-to-many with suppression minus one-to-one without: −7.5, −8.3 to −6.7.

**Note, 24 December, after the test results and closure round 1.** Not planned: two checks added to `groups.py` with the results already known. (a) Class from the shape of the networks' own boxes, best of three forests per model. (b) The blob baseline with names from a shape forest. Models, detections, limits and all planned measures stay as they were; the output says that the checks were added later.

**Note, 24 December, after closure round 2, written before the run.** Two more checks in `groups.py`, again with the earlier results known. (c) Class from the shape of the networks' own boxes with a forest that has met boxes of the same kind of tray: ordinary and half-size test trays, five folds by whole tray (tray number modulo 5; trained on four folds, scored on the fifth), same forest settings, every model, mean and range. (d) AP of the blobs named by a forest trained with sides shifted by 0, 0.5, 1, 1.5 and 2 px, on every group; all five are printed. Earlier lines must stay identical.
