# Where the data comes from

## The commute survey (`commutes.json`)

The survey is invented. It imitates a town where people get to work by bike, bus or train
and a survey that records only how many minutes the commute takes. The times were drawn by
`make_commutes.py` from a process chosen for this lesson:

| Route | Share of people | Typical time | Spread (standard deviation) |
| --- | --- | --- | --- |
| bike | 50% | 18 minutes | 3 minutes |
| bus | 30% | 34 minutes | 4 minutes |
| train | 20% | 52 minutes | 5 minutes |

For each person a route is drawn with these shares, then a time from a normal distribution
with that route's centre and spread, rounded to 0.1 minutes. NumPy's random generator with
seed 2026 produced 80 training times and then 80 held-out times. The training set happens
to contain 42 bike, 26 bus and 12 train commutes; the held-out set 41, 24 and 15. The route of
each person is not saved in the file, just as a real survey would not know it.

Why made-up data? Because the process that made it is known, every model in the lesson can be
compared with the truth: its density with the real density, its samples with real commutes,
and its score with the best score possible. With real survey data that comparison is never
available, and the lesson says where each method would have to do without it.

What the survey cannot show: real commute times are skewed (a delay adds minutes, nothing
removes them), depend on the time of day and the weather, and are reported rounded to 5 or 10
minutes. None of this is modelled. A normal route can also produce a negative time, which a
real commute cannot have; at the spreads used here that happens only when a model is made
deliberately too wide.

## The fixed random numbers (`noise_u`, `noise_eps`)

80 uniform numbers between 0 and 1 and 80 standard normal numbers, drawn after the survey by
the same generator and rounded to four decimals. Every model in the lesson turns these same
80 pairs into its 80 samples, so two models can be compared without the comparison depending
on which random numbers each happened to get.

## The traffic-level example (`latent_marginal.py`)

The continuous hidden variable in section 5 is also invented: a traffic level z drawn from a
standard normal distribution, with the commute time scattered 2 minutes around 30 × exp(0.3z), where exp is the exponential function.
It was chosen because its marginal density has no formula, so the integral has to be
estimated.
