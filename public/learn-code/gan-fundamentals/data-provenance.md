# Where the museum visits come from

The visits in `visits.json` are not records of a real museum. They were made for this lesson
by `make_visits.py`, so that every model in the lesson can be compared with the distribution
that really produced the data. With real data that distribution is never known.

## The process

Each visit is one of two kinds:

| Kind | Share | Duration (hours) |
| --- | --- | --- |
| Quick visit | 60% | normal, mean 0.75, standard deviation 0.15 |
| Full tour | 40% | normal, mean 2.0, standard deviation 0.3 |

`make_visits.py` draws the kind of each visit, then its duration, with NumPy's random number
generator started from seed 2016, and rounds each duration to three decimals (about four
seconds). It draws 128 training visits and then 128 held-out visits. The training visits
contain 52 full tours; the held-out visits contain 49 durations longer than 1.3 hours, a share
of 0.38. A duration below zero is possible in principle under this process but did not occur;
the shortest visit is 0.380 hours.

## How the files are used

- The training visits are the only data any network sees during training. The held-out
  visits are used only to measure fidelity, coverage and the other scores of section 9.
- `training.json` and `training_momentum.json` are written by `gan_numpy.py`. They hold, every
  50 training steps, 400 durations made by the generator from the same 400 noise values (all
  400 noise values are saved too, under `z`), the discriminator's output at 161 durations
  from −0.5 to 3.5 hours, both losses, and fidelity and coverage of the first 128 samples
  against the held-out visits.
- The lesson's training lab keeps every 100th saved step and draws 200 of the 400 samples as
  its histogram; the share of tours it reports uses all 400, and fidelity and coverage use the
  first 128, as in the files.
- The figures on the lesson page draw from these files and from the process density in
  `museum_common.py`; they compute nothing that the programmes do not also compute.
