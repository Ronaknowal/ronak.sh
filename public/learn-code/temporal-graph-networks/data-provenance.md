# The edit log: where the data come from

## Source

`edit-stream.csv` is made up. `make_edit_stream.py` generates it from a fixed seed (11), so running that programme writes the same file again. It is not a published dataset, and no data were downloaded. It imitates the shape of the Wikipedia edit logs used in research on temporal graphs: editors on one side, pages on the other, one timestamped event per edit, and a short vector describing each edit.

## How the log is generated

- 30 editors and 20 pages. The pages belong to 4 topics, pages 0–4 to topic 0, pages 5–9 to topic 1, and so on.
- Every editor starts on one topic and switches to a different topic once, on a day drawn uniformly between day 4 and day 28.
- Each editor edits at their own rate, drawn from a log-normal distribution with a median of 2.6 edits per day. The gaps between edits are drawn from an exponential distribution.
- At each edit, the editor returns to one of their 3 most recently edited pages with probability 0.6. Otherwise they pick a page of their current topic, with fixed page weights between 0.5 and 1.5 so that some pages are more popular.
- The four "text" numbers of an edit are the page's topic written as a one-hot vector, plus normal noise with standard deviation 0.5. They stand for features computed from the text of a real edit.
- Times are in days from 0 to 30, written with four decimals. The file has 2,856 edits, sorted by time.

Because editors change topic, the pages they edit near the end differ from the pages they edited at the start. That is what makes the future hard to read from the past, and what a shuffled split hides.

## Splits

- **Chronological** (`temporal_common.chronological_split`): the log is cut at the 70% and 85% quantiles of the times. Training: 1,999 edits up to day 21.14; validation: 429 edits; test: 428 edits from day 25.51.
- **Shuffled** (`temporal_common.shuffled_split`), used only to show the mistake: the edits are shuffled with NumPy's `default_rng(0)` and cut by count into the same sizes.

## Negatives

For every test edit, `temporal_common.negatives` draws two sets of 5 pages that are not the true page, with NumPy's `default_rng(1000 + event number)`:

- **random**: any other pages, drawn uniformly;
- **historical**: pages this editor edited during training. When an editor has fewer than 5 such pages, random pages fill the set.

The third protocol ranks the true page against all 19 other pages.

## The runs

`tgn_lite.py` trains each of three variants (memory and attention, memory only, attention only) with the seeds 1, 2 and 3: 15 passes over the training edits in time order, batches of 50 edits, Adam at learning rate 0.003, one random negative page per training edit, memories of 16 numbers, time codes of 8 numbers, and attention over each node's 10 most recent earlier edits. These settings were fixed before the runs and not tuned. During validation and test, the memory keeps absorbing each batch of edits after the batch has been predicted, but the weights do not change.

The batch-size experiment reuses the three trained "memory and attention" models and only changes the batch size used when predicting. The leak experiment trains one more model (seed 1) that adds each batch's own edits to the memory and the neighbour lists before predicting that batch.

All results come from one run with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on a CPU with one thread. A second run printed the same numbers; only the elapsed time differed. No run was repeated or left out to improve a result.

## Saved files

- `tgn-results.json`: test MRR of EdgeBank and of every variant and seed under the three negative protocols, with the final training loss and the validation MRR against all pages; the batch-size experiment; and the leak experiment.
- `test-scores.json`: for each of the 428 test edits, the editor, the true page, the day, both negative sets (with how many historical pages were found), and the scores of all 20 pages from the seed-1 "memory and attention" model, the seed-1 "attention only" model and EdgeBank, rounded to three decimals.
