# Where the numbers come from

**[ours]** — every signal, spectrum, share, count, interval and table entry on the page is computed by
the programs in this folder from simulated data drawn with fixed seeds. No recording was made or
used. Nothing here is a claim about a patient, a device or a real brain.

**[choice]** — settings picked for the simulated worlds, all in the programs' first lines:

- E1: sample rate 1000 per second; records of 4 s and 16 s; background pole 0.97 (doubled for the
  steep background); two resonances at 18 and 22 Hz, pole radius 0.996, gain 0.35.
- E2: sample rate 1000 per second; trials of 1 s cut from the middle of 3 s; burst shape 20 Hz under
  a Gaussian envelope of 150 ms full width at half maximum; band 15–29 Hz; 7 wavelet cycles;
  threshold 6 times the median per frequency; 20 trials per session; background falling as 1/f².
  The band, the cycles, the threshold and a burst width inside 145–167 ms follow Shin et al. (2017)
  [source]; their choice of these settings for their own data is not a statement about ours.
- E3: sample rate 500 per second; sessions of 60 s; aperiodic part (f / 20 Hz)^−χ_ap; alpha peak at
  10 Hz with SD 1.2 Hz (3 Hz for the wide peak); flanks 5–7 and 13–15 Hz; fit 2–45 Hz without 6–14 Hz.
- E4: 1 s trials at 1000 per second, one Hann taper, 20 Hz; 2,000 sets per case.
- E5: 20 kHz; five cells of the copied spike shape at width 0.6 ms (trough-to-peak 0.565 ms on a 1 µs
  grid), troughs 50–150 µV; field 40 µV r.m.s. in 1–300 Hz; low-pass at 300 Hz (8th order,
  forward and backward); a 50 Hz rhythm of 10 µV r.m.s. in one arm.
- E6: pink noise, 600 s at 500 per second, band-pass 8–12 Hz (4th order, forward and backward).
- E7: 200 data sets of 2 × 20 maps of 30 × 100 smoothed noise pixels; 500 label permutations each.

**[source]** — numbers read in documents, with the page and how they were read, are listed on the
page under "Technical references". They are never mixed with simulated numbers in one sentence.

**Seeds.** E2 reference 901–905; E2 bursts 2601–2606; controls 2607; surrogates 2608; E4, E6, E7
2609; E1 2611–2615; E3 2616–2620; E5 2621–2625. All lines were written down before these seeds were
run; two lines were made more precise after a timing run on seed 1 (see the page's "What the first
plan got wrong").
