# Plan for the test pictures

Fixed on 24 December 2026, before the test pictures were drawn and before any of the trainings below were run.

- **Trainings.** 15 in all: `plain` with seeds 0 to 3, `mirror` with seeds 0 to 3, `colour` with seeds 0 to 6. 1,000 steps each, settings as in `agree.py`. The starting network without training is scored for seeds 0 to 6.
- **What was seen before.** While the lesson was planned, the same settings were tried on other pictures, whose green was not exactly a third of the colour circle from red. The seeds 0 to 6 were used there too, so they are not fresh. The pictures below are.
- **Pictures.** 4,000 without labels (seed 100, used before), 1,000 labelled (seed 300) and 2,000 for the test (seed 301). Seeds 300 and 301 have not been drawn before.
- **Features.** The 32 numbers before the head. The head's output is scored for the `colour` trainings as an addition.
- **Tests.** (1) Vote of the 10 nearest labelled pictures, features scaled to length 1. (2) A linear layer on 1,000 labelled pictures; its strength is chosen on 300 of them. (3) A linear layer on 8 + 8 labelled pictures, strength fixed, mean of the same ten draws for every model. In (2) and (3) each feature is shifted and scaled by the labelled rows.
- **Beside every result:** raw pixels, the untrained network, and the mean colour of the picture.
- **Differences** are taken on the same test pictures. The interval draws the test pictures again, 4,000 times. It does not cover new trainings, so every training seed is listed too. If an interval includes zero, the page says "no difference found".
- **The network shown in drawings.** Of the seven `colour` trainings, the one in the middle on ripe with the nearest-neighbour test. For the `plain` training, seed 0. The two fruits shown are test picture 0 and the first later one that differs from it in ripeness, with their five nearest labelled pictures.
- **A prediction training** (hide parts, predict pixels) was tried with three seeds while planning and hardly learned its own task. It is not scored here.
- The test pictures are scored once. Every result is reported.

## Two later checks

Added on 24 December 2026, after the test above had been scored, and before anything below was run. They do not replace a number of the first test.

- **Threads.** The 15 trainings used two processor threads. A second reader found that `colour` seed 0 gives other numbers with another count, because the order of additions, and so the rounding, changes. So `colour` seed 0 is trained again with 2, 1 and 4 threads; `colour` seeds 1 to 6, `plain` seed 1 and `mirror` seed 3 with 1 thread. All are scored with the same three tests, and all are reported.
- **A tuned simple baseline.** For *kind* with 16 labels, these are compared on new development pictures (1,000 labelled, seed 400; 2,000 to score, seed 401): raw pixels, grey pixels, and the first 8, 16, 32 or 64 principal components of the grey unlabelled pictures (seed 100), each with strength C = 0.01, 0.1, 1, 10 and 100. The best one on the development pictures is scored once on the test pictures, with the same ten draws as before. The second reader had already tried such baselines on the test pictures and reached 0.79, so the idea is not fresh; the choice of setting is.
