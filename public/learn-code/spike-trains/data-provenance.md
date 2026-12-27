# Where each number comes from

Marks as on the page: [source] read in a document; [choice] picked by us; [ours] our arithmetic or simulation.

## Simulated, [ours]
- Every spike train, rate curve, field trace and population on the page is simulated by the programs in this
  folder from fixed seeds. Nothing was recorded.
- Rate curves (`world.rate_shape`): baseline 5–10 Hz, a fast bump 30–60 Hz high with a time constant of
  20–60 ms at 150–350 ms, a slower bump 10–25 Hz high (50–150 ms) 300–500 ms later [choice].
- Kinds of train: Poisson; Poisson with a 2 ms dead time (the refractory period chosen in "Neurons,
  Synapses & Neural Signaling"); gamma intervals of shape 4 (regular) and 0.5 (bursty) in operational time;
  Poisson with a gain per trial of coefficient of variation 0.3 [choice].
- Kernel widths 2–400 ms; bar widths every divisor of 1,200 ms from 5 ms; 5, 20 and 80 trials; 40 data sets
  per cell; settings worlds 1–2; final worlds 1801–1810 [choice]. Fixed hand widths 20 ms (kernel) and
  50 ms (bars) [choice]. Tuned and scaled hand widths fitted on worlds 1–2 by `finals.py`.
- The eight lines (L1–L7 in `finals.py`, L8 in `field.py`) were written down before the final
  worlds were run. finals.py was run once on the final worlds; L4, L5, L7 and L8 failed and are printed as failed.
- The field model (`field.py`): 200 cells, 100 excitatory and 40 inhibitory inputs each, synaptic currents
  decaying in 3 and 8 ms, a rectified-linear firing rule [choice]. The inhibition factor of scenario B was
  chosen on seed 2 before seeds 1801–1810 were run.

## Read in documents, [source]
- Three definitions of rate, the Fano factor of a Poisson process, CV and the dead-time formula
  CV = 1 − Δabs/⟨s⟩: Gerstner, Kistler, Naud and Paninski, Neuronal Dynamics, sections 7.2–7.3, online.
- The bin-size cost (2 k̄ − v)/(n Δ)², its Poisson assumption and the pooling argument: Shimazaki and
  Shinomoto 2006, NIPS 19, pp. 1289–1296, read on the page images.
- LV formula: Shinomoto, Shima and Tanji 2003, as cited by the Elephant documentation for elephant.statistics.lv.
- Areas regular / random / bursty, 1,307 neurons: Shinomoto and colleagues 2009, PLoS Comput Biol 5:e1000433.
- "Poisson-like randomness is not a universal feature of neocortex": Maimon and Assad 2009, abstract.
- Field proxies (R² 0.51 for the firing rate, 0.83 for the summed currents, over 0.90 for the weighted
  form with the weight 1.65 and a 6 ms delay): Mazzoni and colleagues 2015, PLoS Comput Biol 11:e1004584, a model study.
- "LFPs are anything but local"; geometry decides amplitude: Herreras 2016, Front Neural Circuits 10:101.
- Reach "from a few hundred micrometers to several millimeters": Łęski and colleagues 2013, PLoS Comput Biol 9:e1003137.
- "low-pass filtered, typically below 300 Hz"; spike times in the Units table: PyNWB documentation.
- instantaneous_rate and its automatic width: Elephant documentation.

## Not used
Shimazaki and Shinomoto 2010 (kernel bandwidth) and Omi and Shinomoto 2011 (non-Poisson histograms):
not served by the sites tried. Nothing is taken from either.
