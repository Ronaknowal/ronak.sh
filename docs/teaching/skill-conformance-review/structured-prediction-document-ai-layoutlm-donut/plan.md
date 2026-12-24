# Run plan, frozen before any score (24 December 2026)

Written while the clue check on the seed-2612 layouts was still waiting in the queue, so before those layouts were looked at. The scripts were tried only on development material: the layouts of seed 5, with the second repair, and taggers of 100 steps.

**Gate.** All runs stop if a clue without understanding is above .70 in a test group or above .60 over both groups (research.md, section 17).

**Documents.** 1,200 training (20 layouts), 240 validation (6), 400 new documents on training layouts, 360 new combinations (24 layouts), 180 new pieces (12), 60 with a misprinted total (20 of the 24 layouts).

**R1, rules.** Full rule: charge = pixels across + factor × pixels down; factor 1, 2, 5, 10, 20, 50; limit 100 to 900 in 13 steps; with or without "own values" (a value that is cheaper for another label is passed over); best pooled F1 on validation. The rule without own values is reported beside it. Next candidate after the label: at most 1, 2, 3, 5, 10 or any number of words on, same choice. Best clue for each field: 23 clues, chosen on training documents.

**R2, taggers.** Inputs words, boxes, distances. 2 layers, width 96, 4 heads, dropout 0.1, 800 steps, batch 32, AdamW, peak rate 0.001, one cycle, 2 processor threads. (The design said 1,500 steps and 4 threads; both were changed after timing, before any score.) Weights with the lowest validation loss, looked at every 100 steps. Weight of "empty" from .01 to 30 in 8 steps, best validation F1, for each run. Seeds 0, 1, 2 if the pilot gives under 0.30 s a step for the distances input (4 minutes a run), else 0 and 1.

**Measures.** Pooled field F1 (wrong value counts as FP and FN), whole records right, share of printed values right by side of the label, empty fields, line-item cell F1 after one-to-one pairing. Intervals: 2,000 draws of layouts, then of documents; seeds averaged inside each draw. Best input = highest mean validation F1; it alone goes to R3, R4 and R5, with all its seeds.

**R3.** 20 validation pages at 100, 125, 150 dpi and Tesseract modes 3, 6, 11; the mode with most values right at 150; then the lowest resolution with at least 90% right. Then the first 5 documents of each test layout, 180 pages.

**R4.** Bonus 0, .1, .25, .5, 1, 2, 4, 8 on validation, smallest on a tie. Reported apart: plain, no tax, delivery charge, misprinted total.

**R5.** Cost 1 for a check, 10 for a wrong record passed. Five rules: lowest field probability; line sum; total sum; probability or line sum; probability or both sums. Limits chosen on validation.

**Reading rules.** Interval above 0: ahead. Contains 0: no difference we can show. Below 0: behind. A field counts as understood only where the best input beats both the full rule and the best clue, each with an interval above 0. If the full rule is ahead of every tagger, the page says: with known labels, write the rule first.

**Change before any score, 24 December, 06:46.** "Own values" was added to the rule after the first freeze (06:37), because the simple rule filled the lesson's blank due date from the next label. The clue check, the pilot and every training were still waiting in the queue, and nothing had been scored on the seed-2612 layouts. The rule had been tried on the development layouts of seed 5, where it reached a field F1 of about .99 on new combinations and .72 on new pieces, so a strong rule was expected when this was written. freeze.json holds the new hashes.
