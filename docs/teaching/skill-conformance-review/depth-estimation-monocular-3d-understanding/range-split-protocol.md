# Rerun of the mixed-camera networks: protocol, written before the runs

24 December 2026. Author's record. The SHA-256 of this file and of the programs is noted in `plan.md` before the first run starts.

**Why.** The closure review found that "canonical labels do not repair boxes at f = 180" mixes two kinds of pixels. No weights and only 12 of 200 test streets were kept, so the two mixed-camera arms are trained again. This is a rerun after results were seen: the totals of the first runs, and the split of the 12 saved streets (canonical .60 .63 .61 nearer, .10 .11 .12 inside; metric .22 .15 .19 nearer, .30 .32 .32 inside), are known to the author and the reviewer.

**Runs.** Mixed cameras, metric and canonical labels, seeds 1, 2, 3; 2,800 steps, same data, settings and training code, graphics card. Six trainings. Weights and predictions for all 200 streets are saved. Every run is used; none is repeated because of its scores.

**Split.** Canonical depth of a pixel, Z x 90 / f. The limits are the smallest and largest canonical depth of a labelled box pixel in the 1,600 training pictures: 3.077 and 66.02 m. This comes from the training data, not from the 6 m the reviewer looked at (which it nearly equals at f = 180: 6.15 m). The same pixels are used for both kinds of labels, because canonical depth fixes how large a thing looks, whatever the label says. At f = 180, 46% of box pixels, in 102 of 196 pictures, are nearer than the limit.

**Measures, f = 180, boxes, each seed.** Mean of one AbsRel per picture, inside and nearer, over the pictures that have such pixels; median reading / truth of the same pixels; the total as before. For comparison the total at f = 90.

**What the page will say.**

- *Inside.* Canonical error at most .15 and below the metric arm's in all three seeds: "inside the range of canonical depths seen in training the repair holds for boxes too". Below the metric arm's in all seeds but above .15 in one: "it helps, but does not fully repair". Otherwise: "no repair of boxes is shown, even inside the range".
- *Nearer.* Canonical error above the metric arm's in all three seeds: "nearer than any training box it fails, and worse than plain labels do". Otherwise: "nearer than that it fails" if it is above .3 in all seeds, and no order between the labels.
- *Totals.* If a total at any focal length differs from the first run in the second decimal, both sets are shown for f = 180 on the page and for every focal length in `plan.md`.
- The split shows where the error lies. It does not show that range is the only cause: nearer boxes also look larger and are cut by the frame more often.
