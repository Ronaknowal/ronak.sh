# Where the numbers come from

No data set is used and nothing was recorded by us. Three kinds of number appear, and the
page marks each.

## [source]: documents read on 26 December 2026

Opened on the web, each served by its site:
- NIST, `physics.nist.gov/cgi-bin/cuu/Value?k`: Boltzmann's constant, 1.380 649 × 10⁻²³ J/K, exact (2022 CODATA).
- Johnson 1928 and Nyquist 1928, abstracts at `journals.aps.org` (Phys. Rev. 32, 97 and 110): the law, and that the *real* component of the impedance enters. Full texts were not read.
- Akwaboah and Etienne-Cummings, abstract at `arxiv.org/abs/2403.07758`: a single-frequency impedance reading does not offer sufficient spectral information.

Read as saved copies. **The address each was taken from was not recorded when the copy was saved**,
and nothing was fetched afterwards to fill that gap. What each
file shows about itself:
- **Intan RHD2000 datasheet** — Intan Technologies' own datasheet, first page dated 11 December 2012, updated 8 December 2023, footer www.intantech.com. Kind: datasheet. Two tables were read on rendered page images (pages 7 and 29): input range ±5.0 mV, allowable offset ±0.4 V, common-mode rejection 82 dB typical, bias current below 20 pA within ±0.2 V, input capacitance 12 pF, input impedance 1300 MΩ at 10 Hz and 13 MΩ at 1 kHz, input-referred noise 2.4 µV r.m.s. "typical" with a blank conditions cell under a heading of 25 °C; the series-resistor formula, kT = 4.12 × 10⁻²¹ J, the six-row table, "both the positive and negative inputs", 5 nA and 1 MΩ.
- **Marblestone et al., "Physical Principles for Scalable Neural Recording"** — the text of the paper; the file carries no arXiv stamp (arXiv:1306.5709). Kind: a review. Read as running text: 0.1–1.0 mV peak next to an electrode; fall-off length about 28 µm *measured* in salamander retina and cat cortex; about 9 µV for 0.5 MΩ and 10 kHz, both *assumed there*; interference from other neurons "has been reported to exceed" it (their reference, not read by us); "> 10–20 µV of voltage fluctuations" from noise and interference together, kind not stated; the ratio defined as peak over the fluctuation floor.
- **Kleinfeld, lecture notes, Physics 178/278, UC San Diego** — lecture notes; the file's embedded title is "Advanced Spike Sorting.ppt". Kind: teaching notes. Running text: channel current of order 1 pA; neuron resistance about 100 MΩ to 10 GΩ; about 12 µV r.m.s. for 1 MΩ (assumed there) over 10 kHz; five times the r.m.s. as an "eye-ball" ratio of 1.
- **Greenhorn et al., "Ultrathin, flexible and MRI-compatible microelectrode array…"** — a manuscript in a journal's manuscript template, 28 pages (arXiv:2402.04389). Kind: published measurements. Pages 5 and 6 were read on rendered page images: about 44, 67 and 46 kΩ at 1 kHz in phosphate buffer under a 500 mV bias, spectra from 1 Hz to 500 kHz, a resistance in series with two parallel stages; exponents between 1 and 0.88; resistances 0.7 and 0.98 MΩ against 97 MΩ. Running text: rats, a 300 Hz–10 kHz band, background noise 20 µV of unstated kind, spikes of millisecond duration and 100–400 µV peak-to-peak, "S/N = 5–20".
- **Tatum et al., "Minimum Technical Requirements for Performing Ambulatory EEG"** — a word-processor print of a manuscript, marked as an invited review for the Journal of Clinical Neurophysiology, running title "Guideline: Technical Requirements for Performing Ambulatory EEG". Kind: requirements, not measurements. Running text: electrode impedance below 10 kΩ; input impedance greater than 10 MΩ; common-mode rejection more than 90 dB; 16 bits giving 0.3 µV at ±10 mV.

Read on 29 December 2026, on PubMed Central:
- **Lempka et al. 2011, "Theoretical analysis of intracortical microelectrode recordings"** (PMC3196618), the paper behind the review's "has been reported to exceed". Kind: a simulation. Results: 325 model neurons at 9.5 × 10⁶ per cm³ firing at 20 Hz, 450–5000 Hz: background from the neurons 10.2 µV and thermal noise 6.18 to 6.32 µV over the contact sizes, 6.23 on average (standard deviations); 3.86 µV at 2.4 × 10⁶ per cm³; 17.7 µV in 100–10,000 Hz.
- **Woodman 2010, "A brief introduction to the use of event-related potentials…"** (PMC3816929, author manuscript). Kind: a tutorial; Figure 1 is idealised. Scale bars of 3 µV (responses) and 30 µV (raw EEG); the background EEG at least an order of magnitude larger; hundreds or thousands of trials averaged.

No number of a neighbouring lesson is printed.

## [choice]: picked by us, and said to be picked
- **The hash: 10 and 20 µV r.m.s. after the band.** No document we read states the hash by
  itself or says r.m.s. The two levels are taken under two published *whole floors* of
  unstated kind (above). The lower levels of the "suppose" table (0, 1, 2, 3, 5) are ours.
- **Peak-to-peak of a noise = 6 r.m.s.**, for reading a figure of unstated kind the other way.
- **The amplifier's 2.4 µV r.m.s. in every band.** The datasheet gives one typical figure and
  no band. Claim B is also run at 1.36, 2.04 and 2.76 µV.
- **The electrode grid**: exponent 0.80 to 1.00, leak none to 12 MΩ, series resistance 0 to
  150 kΩ. The source's exponents (0.88 to 1) and leaks come from 44 to 67 kΩ sites in buffer;
  applying them to a 1.2 MΩ wire and a 5 MΩ tip, and widening them, is our choice. One stage
  is used where the source fits two.
- **The four claims and the slide sentence are invented.** The ratio of 5 asked for follows
  the "eye-ball" remark above.
- Temperature 37 °C (25 °C for the datasheet check). The central electrode: series resistance
  50 kΩ (10 kΩ for the 67 kΩ site), exponent 0.90, no leak. The claim's peak is taken as the
  voltage at the tip, before the share.
- Every number of the jar. Reading Woodman's two scale bars, 3 µV and 30 µV, as a peak and an r.m.s. floor.

## [ours]: arithmetic
- All tables come from `finals.py` on the grid above; `results.json` holds them at full
  precision and the page rounds once. Ranges and bounds on the page are rounded outward.
- The ten lines were written down before the final run. The settings run (`pilot.json`) and the
  final run are identical. The wording of line 10 was changed after the run (it now ends "judged
  on the built page, not here"); no number changed.
- Sums over a band use 3001 points on a logarithmic axis; one row checked against 200 001
  points agrees to eight digits (3.6357659 µV).
- **The remainder argument** (section 7). For the 1.2 MΩ wire in 300–5000 Hz the electrode's
  thermal noise and the amplifier together make 4.10 µV r.m.s. at the input for the central
  electrode and at most 5.89 µV over the 96 electrodes of the grid, with the share applied.
  So at least 8.08 µV of a 10 µV r.m.s. floor, and 19.11 µV of a 20 µV floor, comes from
  elsewhere. **Without the share** (an upper bound that ignores the divider) the same sum is
  at most 6.34 µV, leaving at least 7.74 µV of 10. The page prints the first, because the
  floor of a recording is read at the amplifier's input.
- What was tried for each arm: nothing was searched or tuned. Every arm of section 8 is one
  formula; the full sum is evaluated on every electrode of the grid and its lowest, central
  and highest values are printed with the count at or above 5.
- Changes made before the final run: the
  first thermal table contained electrodes that cannot exist; its grid stopped at
  an exponent of 0.95; it scored the 1 kHz rule without the hash; it read the two published
  floors as hash and as r.m.s.; and its story was a beehive on a scale.
