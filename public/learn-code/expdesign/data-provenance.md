# Where the numbers come from

No data set is used and nothing was measured by us. Three kinds of number appear, and the
page marks each: **[source]** for a paper or a guideline, **[choice]** for a number we
picked, **[ours]** for our own arithmetic or simulation.

## [source]: papers and guidelines, read on 27 December 2026

Web pages were read through a fetch tool that returns short quoted fragments; quotations on
the page are fragments as returned. No number on the page comes from a table or a figure.

| source | how it was read | what the page takes from it |
|---|---|---|
| ARRIVE guidelines 2.0, item 1b and its explanation (arriveguidelines.org; Percie du Sert and colleagues 2020, *PLOS Biology* 18:e3000410) | the guideline's web pages | the wording of item 1b; the definition of the experimental unit; the example of 50 cells from one mouse as *n* = 1, and reporting *n* = 50 as pseudoreplication |
| Lazic, Clarke-Williams and Munafò 2018, *PLOS Biology* 16:e2005282 | publisher, abstract, box 1 and definitions | the observational unit; the three conditions; "sample size is where you randomise"; 200 studies from 2011 to 2016: 22 % (17–29 %), 46 % (38–53 %), 32 % (26–39 %) |
| Lazic 2010, *BMC Neuroscience* 11:5 | abstract only (the publisher's page did not load; the abstract was read in Europe PMC) | 12 % with pseudoreplication and a further 36 % suspected, in one issue of a journal |
| Aarts and colleagues 2014, *Nature Neuroscience* 17:491 | abstract only, in Europe PMC | 53 % of 314 papers from five journals with such data. Its "up to 80 %" is not used: the conditions behind it could not be read |
| Saravanan, Berman and Sober 2020 (arXiv 2007.07797) | abstract and running text of the preprint | the hierarchical bootstrap as described; "over 45%"; "greatly reduces the statistical power"; "within the intended bound"; with few subjects the bootstrap and the mixed model above 5 %, the mixed model "16 ± 1%" with one subject |
| Button and colleagues 2013, *Nature Reviews Neuroscience* 14:365 | abstract only, in Europe PMC | two phrases on low power |
| Hurlbert 1984, *Ecological Monographs* 54:187 | not read; cited as Lazic and colleagues 2018 cite it | where the word pseudoreplication was coined |

## [choice]: settings we picked

Spike amplitudes around 100 µV; an animal SD of 20 µV and a cell SD of 40 µV (ICC .2) for
the worked case, and a total variance of 2,000 µV² split by the ICC elsewhere; a coating
effect of 15 µV; 3 rats per arm and 50 cells per rat for the opening study; cells per rat
drawn evenly from 2 to 80 for unequal designs; shank wobbles of 0, 5, 10 and 20 µV;
amplitudes spread as a lognormal with median 60 µV and log standard deviation 0.6 for the
counting trap, with a threshold of six times the floor, the floor being the median absolute
deviation of the filtered trace scaled to a standard deviation (divided by 0.6745), as in
Neurons, Synapses & Neural Signaling. The darts club's numbers are the same, in millimetres.

## [ours]: simulations and arithmetic

Every simulated number of the page is read from `runs/` (see README.md). Exact values
(power by the noncentral t, the hand rule, the counting trap) come from `world.py`.

How the fits were made. In balanced studies the random-intercept model is computed in
closed form (`lmm_closed`), and statsmodels refitted the first 200 studies of each setting
as a check. For unequal cells per rat statsmodels was planned; a timing run showed that it
would take far longer than the processor time planned, so before any result of that part
was seen we wrote our own fit (`lmm_reml_groups`), and checked it against the closed form on
200 balanced studies (`runs/F5-anchor.json`). The planned check against statsmodels, the
same decision in all but 2 % of 50 studies per setting, failed in the first setting (2.6 %
and 7.9 %). Of the 8 disagreements, 7 were statsmodels fits reported as converged with an
infinite likelihood; in the eighth our fit reached the higher restricted likelihood
(−2293.579 against −2293.806). The check was replaced by a likelihood check: our fit must
reach at least statsmodels' restricted likelihood on every usable study, and statsmodels
fits with an infinite likelihood or no z count as failed. The counts are in `runs/F5.json`.
In the balanced runs, the first 12 settings of F1 counted a statsmodels fit as failed only
when it returned no number; the last 6 settings and F2 also set aside fits that did not
converge and fits with an infinite likelihood.

Software: Python 3.12, NumPy 2.4, SciPy 1.16, statsmodels 0.14 (pandas for its input).
