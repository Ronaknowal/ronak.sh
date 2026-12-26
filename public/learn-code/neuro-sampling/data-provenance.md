# Where the numbers come from

Three kinds of number appear on the page, and each carries its mark there.

## [source]: read in a document

Read on 27 December 2026.

- **Intan Technologies, RHD2000 Series Digital Electrophysiology Interface Chips**, datasheet dated
  11 December 2012, updated 8 December 2023 (intantech.com). Read on the page images:
  - page 6: a 16-bit converter; step 0.195 µV "referred to the electrode" at a gain of 192;
    upper cutoff set from 10 Hz to 20 kHz, "3-pole 3rd-order Butterworth";
  - page 7: input-referred noise 2.4 µV r.m.s., "Typical. Varies slightly (< 15%) with amplifier
    bandwidth"; the conditions cell is blank; "32 amplifiers can be sampled up to 30 kSamples/s each";
  - page 24: the filters "minimize aliasing by attenuating signals above the Nyquist rate"; a table of
    gains at multiples of the cutoff (0.12 at twice the cutoff);
  - page 27: a linear input range of ±5.0 mV at 3.3 V; electrode potentials to be held within
    ±400 mV of chip ground; up to 1.05 million conversions per second, "35 channels ... at 30 kS/s each".
- **imec, Neuropixels 1.0 datasheet** (neuropixels.org). Read on the page image (page 3): spike band
  0.3–10 kHz sampled at 30 kHz; field band 0.5–500 Hz at 2.5 kHz; 10 bits; eight gains from 50 to
  3000; input range printed as "±5 mVpp", with no gain stated; spike-band noise 5.9 µV r.m.s. typical.
  The step at the electrode cannot be read from this sheet.
- **Shannon (1949), Communication in the Presence of Noise**, Proceedings of the IRE 37, 10–21. Read on
  the page images of a scanned copy: Theorem 1 and equations 6 and 7 (pages 11–12).
- **MIT 6.441 Information Theory, lecture notes, chapter 23** (2016, ocw.mit.edu), section 23.1.1. Read
  as text: the mean-square error of a uniform quantizer is the step squared over 12 under the
  high-rate condition; 6.02 dB per bit.

The spike shape and the detector are those of the lesson "Neurons, Synapses & Neural Signaling",
taken from its program; its band is a common default and its threshold multiple follows a published
sorter, as that lesson says.

## [choice]: picked for this page

The 240,000 values per second that stand in for the continuous voltage; ten seconds per world;
32 nearby cells per world, 16 with width parameters from 0.35 to 0.9 (the neighbouring lesson's range)
and 16 from 0.2 to 0.35 (narrower than that range); troughs of 60 to 200 µV; six spikes a second with
3 ms of dead time; a hash of distant cells scaled to 10 µV r.m.s. in 300–6000 Hz; the amplifier's
noise spectrum (flat to 20 kHz, then third order; only its size is the datasheet's); four slow
artifacts of 1 to 4 mV per world; a field of 40 µV r.m.s. made of slow noise up to 300 Hz; the filter
before the converter, third-order Butterworth with its corner at a quarter of the rate (0.4 of the
rate as the second corner); a hit within 0.8 ms; the common band 300–4500 Hz; the clock and its
stills. Nothing in these worlds was measured.

## [ours]: our arithmetic and simulation

Everything the programs print. The width rule's constants, 4.3 and 2.8, are the largest products of
rate and trough-to-peak time printed by `spike_sampling.py`, rounded up; they were fixed before
`finals.py` was run. `finals.py` was run once on seeds 801 to 810 after the thirteen lines were
written down; two lines failed (8 and 13), and the page says so where each is discussed.
