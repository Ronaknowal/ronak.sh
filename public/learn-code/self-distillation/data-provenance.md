# Where the numbers come from

- **Pictures.** All houses are drawn by `houses.py` from the number of a town. No photograph, data set or trained weight was downloaded. Towns 901 to 903 were used for pilots, 906 and 907 to choose settings, 11 to 20 for the reported numbers.
- **`ssl_eval.py`** is the measuring program of the lesson on views and representation evaluation, copied without a change.
- **`measured.json`** holds every score of every network and rival in the towns 906, 907 and 11 to 20, **`tried_rivals.json`** every setting tried for the rivals, `choose.stdout.txt` every setting tried for the networks, `curves.json` the curves of the labs, `pilots/` the logs of the pilots.
- **Published numbers** on the page come from the papers in its reference list, not from these programs.
- All networks in the tables were trained on one graphics card (NVIDIA GeForce RTX 2060). Hand rule, linear CCA, pixels and untrained networks need no training and were worked out on a processor. A repeated run gives nearly, not exactly, the same table.

## Settings tried

| Row | Tried in towns 906 and 907 | Taken |
|---|---|---|
| all parts (rescaled start) | step size .0003, .001, .003, .01 times m .99, .996 | .003, .99 |
| all parts, plain start | the same eight | .001, .996 |
| all parts, plain start, batch normalisation | the same eight | .003, .99 |
| fixed random copy | .0003, .001, .003, .01, then .03, because .01 lay at the edge | .01 |
| both sides corrected; neither part | .0003, .003: empty at both | settings of all parts |
| no slow copy; no forecast; no forecast with a faster copy | nothing | settings of all parts |
| sorting, all rows | nothing in these towns; step size .0003 and .001, m .99 and .996, and three temperatures in pilot towns 901 and 902 | .001, .99, .04 |
| linear CCA | ridge and number of directions, 35 settings | in `chosen_rivals.json` |
| training on the labels alone | step size .0003, .001, .003, .01 times 75, 150, 300, 600 steps, with one and with eight photographs of a house | in `chosen_rivals.json` |
| hand rule, pixels | no setting | |

The rows with a part missing were not tuned for themselves. A better setting of their own may exist.

**The rescaled start was chosen after results had been seen.** In the pilot towns the full method stayed thin with its first weights as drawn. Scaling each photograph by its own units, scaling only head and forecast, and scaling the hidden layers were tried and helped less; scaling the hidden layers and z worked and was taken.

## Written down before towns 11 to 20 were opened

| Expected | Found |
|---|---|
| all parts: spread of z above .3 in at least 9 of 10 towns | 10 of 10 |
| both sides corrected, and neither part: below .05 in at least 9 of 10 | 10 of 10 each |
| all parts above untrained and above pixels, 8 + 8 labels | +.268 (.258 to .277) over untrained, +.181 (.175 to .187) over pixels |
| rescaled minus plain start, spread of z: interval above .2 | +.447 (.400 to .493) |
| all parts against the fixed random copy: no expectation | +.036 (.025 to .047) with 8 + 8 labels, +.030 (.025 to .035) with 1,500 |
| a second round beats one round of the same total length, 8 + 8 labels | +.029 (.016 to .042) |
| sorting with both pushes: told above 1 in at least 9 of 10 | 10 of 10 |
| each of the four other sorting rows: told below .1 in at least 9 of 10 | 9, 10, 10 and 10 of 10 |
| sharp only: H_all below .1; centred only: H_own above 4 | 9 of 10 (town 19: .494); 10 of 10 |

## Changed, and mistakes

- **The sorting experiment was first run with the wrong start.** The plan says first weights as drawn; the first run used rescaled ones. We noticed it from the results, ran the planned one with no other change, and kept both. Both are in `measured.json` (names with "rescaled-start") and in `tables.stdout.txt`. The planned run is the table of section 6. The result differs in one row: with the rescaled start "sharp only" had not ended in one drawer after 2,400 steps (told .66 to 1.54).
- **A mistake in reading.** At first, `score.py` read H_own and H_all from the test photographs, and took the running mean away also in the rows that were trained without centring. So "sharp only" looked like the even collapse. The curves written during training contradicted it. All five rows are now read during the last training step, from its 256 photographs. The trainings were not touched by this.
- **Training on the labels alone and the second round** were begun on a processor, stopped, and run again in full on the card, so that no row differs by the machine. The unfinished scores are in `processor_runs.json` and in no table.
- **Left out for lack of computing time:** a third round, and one round of 7,200 steps.
- Linear CCA was added to the rivals before towns 11 to 20 were opened.
