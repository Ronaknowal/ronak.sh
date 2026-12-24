# OCR lesson: run plan, fixed before the runs (23 December 2026)

Six trainings and two short pilots at most. All use of the graphics card goes through gpu.sh. The test lines are scored once, after the six readers are trained.

## R0 giveaways (no training)
On the test lines, print the character error rate and the share of exact lines of: (a) always the most common training line; (b) the training line whose picture has the nearest width; (c) the closest training line by edit distance, a reader that has memorised everything; (d) each trained reader on a blank picture. Also: lines, words and names shared by training and test; the largest glyph overlap between a training and a test font. If (b) or (d) gives over 10% exact lines, the texts are changed before training is judged.

## R1 two readers
- One encoder design: four convolution blocks and one two-way LSTM, one column per 2 pixels of a 32-pixel-high line. CTC reader: a linear layer. Attention reader: a GRU with additive (Bahdanau) attention, teacher forcing.
- Training lines of 8 to 28 characters: words, amounts, made-up names, codes. No sentence templates. 2,400 training words, 200 validation words, 400 test words; names from separate syllable lists.
- Fonts: training Noto Serif, Droid Serif, Droid Sans, Droid Sans Mono, Source Sans, Roboto, Inter, Cutive Mono; validation Fira Code, DejaVu Serif; test STIX, Poppins, Google Sans Code, DejaVu Sans.
- Pilots: one per reader, seed 100, 600 steps, only to time a step and see the loss fall. Steps for all six runs: 6,000, batch 64, AdamW, peak rate 0.001, one cycle, unless the pilot shows a run would pass 9 minutes; then both readers get the same smaller number.
- Fixed before the pilots ran, because the queue is long: steps for all six runs = the smaller of 6,000 and the multiple of 500 that takes the slower reader at most 270 seconds at the pilot's speed. One call then trains both readers of one seed.
- **Changed after the pilots, before any of the six runs (23 December 2026, 23:58).** The pilots took 0.30 s (CTC) and 0.57 s (attention) a step on the busy machine, so the rule above gives no steps at all, and the attention reader was still at 18.6% after 600. New rule: 1,200 steps for all six runs, chosen from the time available (about 50 minutes in all) and from the pilots' validation curves only. A run may stop at the end of a slot and go on from its saved state in the next. Nothing else changes. No test line had been read.
- Seeds 0, 1, 2 for each reader. A reader's seed also fixes its training lines, so both readers of one seed see the same lines.
- Test sets, 400 lines each, 100 per test font: ordinary (12 to 24 characters); long (40 to 60); repeats and twins (the same line with one digit changed so that a pair of equal digits disappears, so length is matched); blurred ordinary.
- Blur for the blurred set: from 1.5, 2, 2.5, 3 pixels, the value at which the mean validation error of the three CTC readers is closest to 10%.
- Measures: pooled character error rate (NFC, spaces kept as single spaces), exact lines, loops (a group of three or more characters printed twice in a row and not so on the line, or output that reaches 120 characters), skips (four or more characters in a row missing). Differences are paired by line; intervals resample lines and seeds.
- Allowed: statements about these two small readers on these lines. If neither loops nor skips, that is printed.

## R2 language weight (no training)
The three CTC readers; beam of 32, the 32 best texts rescored. Two helpers: a five-letter character model from the training words and lines, and a word list (the full 3,000 words). Weights 0, 0.25, 0.5, 1, 2, 4. Word lines, the same lines with one letter altered in each word, names, codes; at the blur chosen above. Best weight chosen on validation word lines. Report error rate and silent corrections (altered word read as the real word).

## R3 preparation (Tesseract, no training)
Eight fonts, three generated columns each, 42-pixel type on a 300 dpi page. Clean; 150, 100, 75, 60 dpi; turned 3, 5, 8 degrees, and 8 degrees straightened; shadow 0.7 raw, one fixed limit, Otsu, local limit; noise 0.2 raw and median 3; clean page with median 3, 5, 7. Full stops kept, by font. Intervals resample fonts, then pages.
Addition before the first run: for the lab, four pages (clean, noise 0.2, shadow 0.7, turned 5 degrees) are each crossed with six steps (nothing, median 3, median 7, one Otsu limit, a local limit, straightening). The three texts are the same in every font. Fonts: Noto Serif, Source Sans, Roboto, Inter, Poppins, Fira Code, DejaVu Serif, STIX.

## R4 reading order
The final notice, then 20 generated layouts (one column; two columns; two columns and a table; a side box), five each. Straight across, XY-cut at a grid of gaps, Tesseract's own order. Shows which rule breaks which layout, not how often.

## R5 confidence and sums
120 generated tables of five amounts and a total, four fonts, 75 dpi, Tesseract. (Added after seeing the result: at 75 dpi 548 of 720 amounts were wrong and every table was flagged by both checks, so the same tables were read once more at 100 dpi. Both are reported.) Share of tables with a wrong amount that is caught by confidence below 90, by the sum, by both; false alarms of each.

## R6 EasyOCR
The notice once, downloads off; box convention checked on a page with known boxes.

## Word lists
The reviewer's 124 altered words, two fonts, 75 and 300 dpi, with and without the lists, now with the character error rate.

## Added 24 December 2026, after closure round 1, before the run

Shadow 0.7, the same three columns in each of the eight fonts (24 pages), one fixed limit for the page: 50, 60 and 70, the three values the reviewer tried on four fonts. Nothing else is tried, and all three are printed whatever they give. The floors and the word-list choices are computed again from the saved lines and readings, only to keep the count for each line; their totals must equal the saved ones. `reader.py` is run once as it stands on the processor (40 steps) to measure its time.

## Added 24 December 2026, after closure round 2

Check of the reviewer's finding on practice 4, not for the page: shadow 0.7 with grain 0.04 (shadow first), first column in each of the eight fonts; untouched, limit for each place, median 3 and then that limit, one limit of 60. Word-list counts: a read word is matched once; altered words are matched first, then the words they came from among the read words that are left.
