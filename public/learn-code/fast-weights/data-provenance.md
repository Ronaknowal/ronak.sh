# Where the numbers come from

**The club is made up.** No recorded sound is used. A singer's own sound is 8 random numbers with a normal distribution. On a rule evening the wish is a random 4 x 8 matrix times that sound; its entries have variance 1/8, so every wish has variance 1 and silence scores 1. With bleed, microphone i hears the sound j weakened by bleed^|i-j|.

**Exact numbers.** The hand trace, the chance of a wrong yes/no answer, the errors of adding and correcting for unrelated wishes, and the laws for adding, correcting and the best fit come from formulas. The programs check them against thousands of drawn evenings.

**Drawn numbers.** The notebook by likeness, the changed rule with fading, the noisy evenings and the whitening rows are averages over 4,000 evenings with 4 new singers each. Dials (sharpness, volume, fading) were chosen on other evenings than the ones that give the numbers. The last digit can change with another seed.

**Trained writers.** Rates and the number of steps were chosen with seeds 100 to 102 and separate evenings, by a rule fixed beforehand. Then ten new writers (seeds 200 to 209) were trained for each way of writing and tested on 4,000 new evenings for each length and for each position of the microphones. For the table on the page the key map stays as trained at 16 pairs, and the dials (strength or sharpness, and volume) are picked for each number of pairs on 2,000 other evenings, by the same rule for all three ways. `results.json` holds all ten writers, also with the dials as trained. An interval is a 95% t interval over the ten writers; it covers other trainings, not other kinds of evenings.

**Published numbers.** The table with language models is quoted from Schlag, Irie and Schmidhuber (2021), Table 2. We did not repeat those runs.
