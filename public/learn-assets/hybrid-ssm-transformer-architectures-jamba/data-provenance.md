# PenDigits data and the small hybrid study

These files support the handwriting study in the lesson *Hybrid SSM–Transformer Architectures: Jamba and Complementary Memory*.

## Source data

`pendigits.tra`, `pendigits.tes` and `pendigits.names` are the unmodified files of the UCI Pen-Based Recognition of Handwritten Digits dataset by E. Alpaydin and F. Alimoglu.

- Dataset DOI: https://doi.org/10.24432/C5MG6K
- Dataset page: https://archive.ics.uci.edu/dataset/81/pen+based+recognition+of+handwritten+digits
- Archive used: https://archive.ics.uci.edu/static/public/81/pen+based+recognition+of+handwritten+digits.zip (retrieved 13 September 2026)
- Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. `pendigits.names` adds no conflicting restriction. When you publish work based on these files, credit the creators, link the source and licence, and say how you transformed the data.

| File | Bytes | SHA-256 |
|---|---:|---|
| Source zip (not included) | — | 1e02bea023613c2b11c9492f6f34caf975420455934f3527d270cee9a1f03b64 |
| pendigits.tra | 502,098 | e2b9eb9f0d0467e2b64a4816a3420edf2b8043447576f4b84337aba44a9f97d3 |
| pendigits.tes | 234,366 | 8bd03229c5c5291fefe43e45465dd948d2645bf23328b9d993e0b777666b2015 |
| pendigits.names | 4,953 | a90a76e1edac6f1b50f4b44db80587d7b92601fcbb153c83c2c3210c21b34f60 |

Each row has sixteen integer coordinates in 0–100, interleaved x₁, y₁, …, x₈, y₈, followed by the digit 0–9. The dataset creators normalized the traces and resampled them to eight points spaced along the distance travelled. The points are not an image and not evenly timed observations: pressure, timestamps and pen lifts are absent. Keep the point order and do not invent pen-lift locations. y grows upwards in these coordinates.

## How the study uses the rows

The development file `pendigits.tra` has 7,494 rows from 30 writers; the assessment file `pendigits.tes` has 3,498 rows from 14 other writers. Per-row writer identities are not published, so the fit/validation split below is not grouped by writer; only the official assessment file is writer-separated.

All 10,992 coordinate sequences across both files are distinct, with no label conflicts, so no rows are removed.

Using NumPy `default_rng(181)`, the development row IDs of each digit are shuffled separately; the first 100 of each digit are used for fitting and the next 30 for validation. That gives 1,000 fitting rows and 300 validation rows, both balanced across digits. The other 6,194 development rows are unused. All 3,498 assessment rows are kept for assessment; their digit counts for 0–9 are [363, 364, 364, 336, 364, 335, 336, 364, 336, 336]. The exact 1-based row IDs are in `stroke-results.json` under `data.ids_1_based`, and every row number in the lesson refers to the original files.

Each point becomes four features: x/50 − 1, y/50 − 1, t/7 and (t/7)², where t is the global position 0–7. This fixed transformation learns nothing from held-out rows, and the position features keep the eight-point grid for prefixes and resumed chunks.

## The six fits

The six fits were chosen before any results were seen: linear-37, MMM-37, AAA-37, MAM-37, AMM-37 and MAM-73 (pattern of mixers, then the parameter-initialisation seed).

- Neural models: width 16, three causal layers, selective layers with state width 4 and a causal convolution of width 3 that keeps the two previous projected inputs, one-head attention, dense SwiGLU FFNs of width 32. No expert layers, dropout, schedule search, augmentation or pretrained initialisation.
- Linear baseline: one linear map on all sixteen flattened coordinates.
- Training: Adam with learning rate 0.003, batches of 100, gradient-norm clipping at 1, 80 epochs, and the same batch order for every model from a separate generator seeded with 491.
- Selection: the epoch with the lowest validation cross-entropy, the earliest one on a tie. Assessment was evaluated only after that choice, and every result is reported; nothing was refitted to improve the assessment ranking.

This is a small real-data study of causal information flow and exact cache continuation. It is not a language-model reproduction and says nothing about long-context quality or latency. MAM and AMM have the same parameter count but a different mixer order; MMM and AAA differ in count and operator. The two MAM seeds show run-to-run variation; they do not establish a seed distribution.

The reported runs used Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0 (CPU), one CPU thread and deterministic algorithms. Float32 results can differ in the last digits from other reduction orders; the float64 full-versus-streamed comparison quoted in the lesson was run separately.

## Files

- `stroke_models.py`: data parsing, the duplicate check, the split, all six models with full and step-by-step paths, training, selection, assessment and the loader for saved fits. `python stroke_models.py` prints the saved report; `python stroke_models.py --train` reruns all six fits, which is a new experiment.
- `stroke-fits.npz`: the selected parameters of all six fits, as plain numeric arrays (loaded without pickle).
- `stroke-results.json`: environment, row IDs, training histories, parameter counts, confusion matrices and validation logits.
- `model-*.json`: copies of the five neural fits in a form the lesson's investigations load in the browser.
- `inspect_stroke.py`: runs one source row through a saved fit and prints intermediate arrays and all class probabilities, optionally with a deliberate cache or position fault. It needs no network and does no training.
- `hybrid_cache_tools.py`: a request adapter for the saved model with continuation, snapshot, fork and restore, and a demonstration that needs no training.
- `hybrid_mechanisms.py`: the scalar memory read and collision, byte counts, attention operation counts and the two router conventions.
- `deployment_example.py`: a separate example for a released Jamba model. It downloads large model weights and needs CUDA; it has not been run here and is not needed for the small study.

The lesson's worked trace uses validation row 2452 (digit 0); its investigations use validation row 2970 (digit 1). An edited point in the investigations is a learner's change to the input, not another labelled observation.
