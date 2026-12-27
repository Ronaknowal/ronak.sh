# Where the numbers come from

**No data set is used.** Every reading on the page is drawn by these programs from the model they print.

## The simulated worlds (`finals.py`, all [choice])

- 30 neurons read 2 hidden components. Readout weights: standard normal; offsets: normal with SD 0.5;
  reading noise SD 2 (and 4 in two cells), the same for every neuron.
- The hidden state turns once every 10 or 40 bins and keeps 0.97 of its size per bin, or does not turn
  and keeps 0.99 ("the slow world"). The pushes are scaled so each hidden component has variance 1.
- One run of 5,000 bins per world and setting. Bins 3,000 to 4,999 are scored; the training stretch is
  the 300, 1,000 or 3,000 bins just before them; every tuned setting is chosen on its last quarter.
- Seeds: the neurons of world s come from `default_rng([s, 0])`; each setting's run from
  `default_rng([s, 1, period, 10 × noise SD])` (period 0 for the slow world).
- Tuning lists: smoother weight 0, 0.005, 0.01, 0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7, 1;
  window 1, 2, 4, 8, 16, 32, 64 bins; ridge 10⁰ to 10⁶ in steps of √10; counts 1 to 4. Ties go to the
  first value in the list.
- EM: at most 150 rounds, stopped when the log-likelihood changes by less than 10⁻⁷ of its size; the
  random-start test (C) at most 300 rounds and 10⁻⁹.
- Bin width 20 ms when bins are read as time [choice].

## The punchbag (`worked.py`, `state-estimation-model.js`, all [choice])

A tick is a quarter of a second; one tick turns the angle and speed by 36° and keeps 0.97; your reading
has SD 0.5 stripe widths, your friend's 1.0. The numbers are invented to show the arithmetic.

## Read in texts ([source])

- Särkkä, S. (2013), *Bayesian Filtering and Smoothing*, free online copy: Theorem 4.2 (the
  filter), Theorem 8.2 (the smoother), Theorem 12.5 and Algorithm 12.5 (EM).
- Ghahramani, Z. and Hinton, G. E. (1996), Parameter estimation for linear dynamical systems, technical
  report CRG-TR-96-2.
- Wu, W. and colleagues (2002), Neural decoding of cursor motion using a Kalman filter, NIPS 15:
  running text only.
- Pei, F. and colleagues (2021), Neural Latents Benchmark '21: the definition of co-smoothing.
- Macke, J. H. and colleagues (2011), Empirical models of spiking in neural populations: abstract only.
