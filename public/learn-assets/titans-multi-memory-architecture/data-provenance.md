# Bike-rental data and how the Titans experiment was run

## The data

[UCI Bike Sharing](https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset), Hadi Fanaee-T (2013), DOI [10.24432/C5W894](https://doi.org/10.24432/C5W894), records rentals from Capital Bikeshare in Washington, DC, in 2011–2012. It is licensed under CC BY 4.0. The provider asks that you also cite Fanaee-T and Gama, *Event labeling combining ensemble detectors and background knowledge*, 2013, DOI [10.1007/s13748-013-0040-3](https://doi.org/10.1007/s13748-013-0040-3).

[bike-sharing-daily.csv](bike-sharing-daily.csv) is the unmodified `day.csv` member of the [provider archive](https://archive.ics.uci.edu/static/public/275/bike%2Bsharing%2Bdataset.zip): 57,569 bytes, SHA-256 a6bcf826782d3c0fbfdcbeead17cd0884185a0dafe8ff10cd48a874ee7ba18be. The archive itself has SHA-256 b70182d0d0508e9abbb79306ce5c0cec34869000f8220175ac83d11dbe845401. The provider's own [description](source-description.txt) accompanies it.

The file has 731 consecutive dates from 1 January 2011 to 31 December 2012, and every row satisfies casual + registered = cnt. The lesson uses only the date and the total count cnt; no weather field is used. There are no station identities and no timestamps for when a count was reported, so the experiment assumes that each day's total becomes available at the end of that day. Recorded rentals are not the same as underlying demand.

## The question and the calculation

The [protocol](experiment-protocol.md) was written before the experiment ran. It asks whether a small network fitted on 2011, then allowed to update after each newly observed 2012 day, forecasts better than a frozen copy of itself and than two simple baselines. It is a study of the forecast → observation → write boundary on a real stream, not a reproduction of a Titans benchmark.

[rental_memory_study.py](rental_memory_study.py) does the following:

- Standardize counts with the mean and population standard deviation of the 2011 counts only (days 0–364).
- Build each key from the seven previous standardized counts and the sine and cosine of the forecast day's weekday, then divide the nine numbers by their length.
- Fit a 9 → 8 → 1 SiLU network on the 358 examples of 2011 whose targets are days 7–364, with 1000 full-batch Adam steps at rate 0.01, once for each of the seeds 3, 7 and 19.
- Copy each fitted network. One copy stays frozen. The other forecasts each 2012 day, then writes that day's observed count with rate 0.005, momentum retention 0.5 and decay 0.0001, always in the order forecast, observe, write.
- Report the first 183 forecasts (1 January–1 July 2012) as the development window and the next 183 (2 July–31 December) as the assessment window. The adaptive state carries across the boundary, and no setting was chosen from either report.

All predictions are kept without clipping. The saved files store the initial parameters, final parameters and final momentum of each seed, so the replay does not depend on refitting.

## Environment

These results were produced with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0+cpu, in float64 on one CPU thread, on 13 September 2026. It is the first and only run of the declared protocol; there was no search over settings. Replaying the saved weights checks correctness; it is not a new random experiment. Different seeds are not independent samples of rental histories, so their spread is not a confidence interval.

## Files

- [rental-results.json](rental-results.json): every seed and window, every forecast, the error before each write, and the gradient and update norms. The per-seed files rental-seed-3.json, rental-seed-7.json and rental-seed-19.json hold the saved parameters the lesson's labs replay.
- [memory_mechanisms.py](memory_mechanisms.py) and [mechanism-results.json](mechanism-results.json): the small constructed examples — linear writes, the gated block, the chunk rules, the outer derivative checked against finite differences, and the memory-size arithmetic. The gated block is a small identity-projection version of the MAG wiring, not a published checkpoint.
- [neural_memory.py](neural_memory.py): the complete SiLU memory read and write used by the study.
- [check_results.py](check_results.py), which writes `check-results.json` when run: re-checks the constructed examples, the data split and features, every seed's scores, the saved-weight replay, continuation across a boundary, request isolation and the effect of changing a future count. Its numerical tolerances are written in the program.

Run from this folder with the packages above:

```sh
python -B memory_mechanisms.py
python -B rental_memory_study.py
python -B check_results.py
```
