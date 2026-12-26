# Where every setting comes from

Every record in this folder is simulated by `literature.py`; no study, journal or field is
modelled. A setting is [source] when it is taken from a paper, [choice] when it was picked, and
[ours] when it is our own arithmetic.

| setting | value | kind |
|---|---|---|
| studies attempted per treatment | 60 | [choice] |
| animals per group | 5 to 10, evenly | [choice]; Sena et al. 2010 counted 19,956 animals in 1,359 experiments, about 7 per group [ours from their counts] |
| share that randomise and blind and say so | .25 and .10 | [choice]; surveys report randomisation and blinding separately (Hirst et al. 2014: 29% randomisation; Macleod et al. 2015: 14.4% and 17.3%) |
| design bias in every other study | 0, 0.07, 0.16, 0.30 SMD | 0.07 and 0.16 [source: Hirst et al. 2014, for failing to randomise: 0.07 in the primary analysis, 0.16 in a secondary analysis that ignored the direction of the effects]; 0 and 0.30 [choice] |
| the bias the adjusting reader subtracts | 0.16 SMD | [source: Hirst et al. 2014, the secondary analysis that ignored the direction of the effects] |
| chance that a result which is not significantly positive is published | .02, .1, .3, .8, 1 | [choice]; .8 leaves about one study in 6.5 unpublished, near Sena et al. 2010's estimate of 214 missing beside 1,359 found |
| share registered beforehand (always published) | .2 | [choice] |
| share of the studies that report randomisation and blinding which carry the bias anyway | 0 and .5 | [choice] |
| true effect | 0 and 0.3 SMD | [choice] |
| the bar tuned where the truth was known | 0.20 SMD | [ours]: the smallest step of 0.05 that kept false go at or below .05 at share .25, bias 0.16, chance .1, on records of a useless treatment with seeds 3000 to 4999, which the final run does not use |
| standard error of a study | square root of (2/n + effect²/(4n)) | the usual large-sample form for an SMD |
| pooling | DerSimonian-Laird | standard method |
| trim and fill | Duval and Tweedie, L0 estimator, missing studies on the low side | standard method |

Processor time: the two calls of the final run took 4.0 and 4.8 minutes of wall-clock time on a
shared machine (an upper bound on their processor time).
