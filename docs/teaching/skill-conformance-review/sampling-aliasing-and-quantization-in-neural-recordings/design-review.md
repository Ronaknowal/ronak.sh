# Design review (27 December 2026)

Row N8, `sampling-aliasing-and-quantization-in-neural-recordings`. Neuro, round 11.
Read: sampling/research.md and pilots, neuro-brief.md, resume-rulings.md, neuro-terms.md, N3's page and program (signalling.jsx, public/learn-code/signalling/stairwell.py: BAND 300–6000 Hz, LAMBDA = 6, template()), N6's page, and the designs of N7, N9, N13, N16 and N17.
Checked: the clock (55 s → one backward turn per 660 s; 30 s undecidable); 31 kHz at 30 kHz → 1 kHz; f₁ = 3.035/(2πτ); step = floor → +4.08 %; Intan span 0.195 µV × 65,536 = 12.78 mV; 6.02 × 16 + 1.76 = 98.1 dB; 9 bits over ±6.4 mV = 25 µV. All agree.

**Verdict: REQUIRED CHANGES (9).** The design is strong on what is lost and what is invented, and honest where the pilot went against the textbook (noise folding in tissue; the filter does not raise hits). The main result, however, rests on spikes narrower than the module's own world. And one datasheet figure is read without its condition.

## Required

1. **Use the module's spike, or say why not.** N3's published world (and N7, which copies it unchanged) uses `template(width)` with widths 0.35 to 0.9. Its trough is a Gaussian of SD 0.45·w/√2, which is 0.111 ms for the narrowest. Your τ_tr runs from 0.04 to 0.15 ms, so most of your "narrow" cells are about three times narrower than anything in N3's world. In your pilot, τ_tr ≈ 0.11 is where 10 kHz already loses nothing.

   Generate spikes with N3's `template` (copied unchanged; test that your copy equals N3's). Cover N3's range, and add narrower widths only as a declared extension: "narrower than the module's world, [choice]". Report every result against **trough-to-peak width (ms)**, the module's measure (N3: 0.33–0.85 ms by N3's program). Keep τ_tr as the Gaussian SD inside derivation 4.3, with its conversion printed beside it.

   The opening must then say which world's narrowest spike sets the rate. If N3's world needs only 10 kHz, the page says so.
2. **Trough widths need a source before the finals** (open question 4). Since the rate claim is driven by the narrowest wanted spike, find a readable source for extracellular trough-to-peak widths, for example of fast-spiking cells, by species and preparation. If none is served, the opening states the rule conditionally ("if the narrowest spike you need has trough-to-peak X ms, then...") and names no recommended rate for real tissue.
3. **Neuropixels' step depends on the gain.** The datasheet lists eight gains (50–3000). A 10-bit converter's step referred to the electrode is the converter's range ÷ (1024 × gain). "±5 mVpp" is presumably the input range at one gain setting; read on the page image which one. Print the step at the gain used for the AP band, and keep "both readings" only if the sheet itself leaves them open. Until then, the opening does not set Neuropixels' 9.77 or 4.88 µV against Intan's 0.195 µV.
4. **The detector must be N3's, unchanged.** The design says N3's band is "used unchanged" but runs a forward-backward **third-order** Butterworth. N3's mask equals forward-backward **second-order** Butterworth per edge (N7, 4.5, to be confirmed against N3's exact.json). Use N3's exact detector, or name the difference wherever a result is compared with N3.
5. **Only one thing changes between rates.** The detector's upper edge is min(6 kHz, 0.45 f_s), so lowering the rate also narrows the detection band (300–4500 Hz at 10 kHz). Run every rate arm also at one common band, 300–4500 Hz at all rates, and print both. The loss due to the rate alone is the common-band difference.
6. **The width rule's margin must match the finals' filter.** The 2.5 is derived from a third-order gain of 0.12 at the fold when f_c = f_s/4. The finals put the corner at 0.4 f_s, where the gain at f_s/2 is about 0.45. Derive the margin at the corner the finals use, or set the finals' corner to f_s/4. Either way, print the gain at f_s − f_c for the corner actually run.
7. **Intan's noise figure with its band** (open question 5). Accepted as [choice], said once, with the band over which the datasheet states the 2.4 µV typical figure, and "[source: datasheet], typical, conditions as printed" (round 6 marker). The assumed spectrum is yours: say so.
8. **The record and the copies.** Copy research.md, the pilots, exact.py and this review into `docs/teaching/skill-conformance-review/sampling-aliasing-and-quantization-in-neural-recordings/` before building. The `src/` paper copies stay in the scratchpad and are deleted at the end of stage 2. Fix the Intan page numbers (1.05 MS/s, ±5.0 mV) on the page image before printing them.
9. **Practice leaks.** Practice 2's landing frequency is directly readable from Lab A (tone 0–60 kHz, rate 5–40 kHz): 47 kHz at 20 kS/s → 7 kHz. Ask for the *share of its size*, which Lab A does not show, or choose a rate outside Lab A's range. Practice 4's "±2 mVpp" carries the gain question of change 3: give the gain in the practice.

## Rulings on the author's open questions

1. Prerequisites: catalogue unchanged (N7 only). N6 is already N7's prerequisite. N3 and the Fourier lesson are links at first use.
2. The shop clock under the camera: accepted. No clash with the jar, the lock, the car, the towing tank, the noticeboard, the landslide or the darts.
3. Symbols: ℓ, V_LSB, B, V_span, σ_q and τ_tr are accepted, with τ_tr defined as in change 1. **f_c is widened for both rows**: the corner (−3 dB) frequency of one filter stage of any order, with the order always stated. For a first-order stage, f_c = 1/(2πτ) (N7). N8 may use f_c for the analog filter before the converter. N7 changes its definition line (round 11).
4. Trough widths: changes 1 and 2.
5. Intan noise: change 7.

## Borders

- **With N7:** N8 uses filters without teaching them. The analog filter before the converter is N7's causal arm, and the detection band is N7's forward-backward arm. Group delay and phase are not taught here.
- **With row 25 (spectral analysis):** D3's folded strip and D8's spectra are drawings. Band activity is computed by filtering into bands, with no window or estimator taught. Agreed as designed.

## Optional

- L12's effect is modest (1.2× to 2.3×). The page already says so; keep the absolute µV beside the ratio.
- Deeper's round-robin skew (0.952 µs) is a clean example; keep it.

## Re-check (27 December 2026, Neuro, round 16)

Read: research.md as revised (sections 1, 6, 13, 14 and "Response to design review"), pilots/n3world.py, pilots/pilot5.py and pilot5.out. This file was renamed from review.md, so that review.md stays free for the closure.

**Confirmed done:** changes 1 and 3 to 9.
- N3's template is unchanged, and the copy is tested. Results are by trough-to-peak, and the narrower cells are a declared extension.
- The Neuropixels step is withdrawn after the page image showed the sheet does not give it.
- N3's detector is used exactly. The common-band arm is in, at 300–4500 Hz.
- The width rule is re-derived at the finals' corner. pilot5 gives 12.75 kHz for trough-to-peak 0.329 ms at 95 %, which agrees with 4.2 / 0.33.
- Intan noise carries its marker and conditions. Page numbers were checked on page images. Practice 2 is moved outside Lab A's range.
- "10 kHz is nearly enough in the module's world" is now stated, with L1 to test it.

**Verdict: one REQUIRED item, then build without another design round.**

1. **Sukman & Stark 2022 is not used** (coordinator's ruling: refused at eneuro.org, then read on PMC by mistake). Remove it from the opening and the answer, including the 14.5 and 16.8 kHz sentence and "held back until the coordinator rules". In the ledger, replace both rows with one note: "refused at eneuro.org (403); the same paper was then opened on PMC by mistake; under the rule it is not used, and no figure from it appears". The opening keeps the conditional rule and recommends no rate for real tissue.

**Ruling on the open question (the corner).** Keep **f_s/4** as the default. It is fixed before the finals, it is what the width rule is derived at, and it keeps the fold gain low (0.037). Print 0.4 f_s beside it as the trade, as planned. Do not add a per-rate corner that keeps 95 % of the narrowest trough: a filter setting that follows the target spike is a second tuned setting, and it would need its own fold cost (the brief's rule on a setting that follows the task). It may appear as a practice ("find the corner that keeps 95 % at 10 kHz, and its gain at the fold").

**Optional.** pilot5 has only 1 to 5 cells per extension group per world. If finals time allows, raise the near cells per world (for example to 32), so that L2's and L5's per-world group means are steadier. Print the number of cells per group beside every group score either way. At 9 bits the module group's hits *rose* (0.83 → 0.95 at the cell's own threshold) together with the false detections; say so where the shrunken MAD is shown.

**For the coordinator (N3's page).** N3's page says the threshold is "λ = 6 times the trace's median absolute deviation". N3's program (stairwell.py, lines 258 and 437) divides the MAD by 0.6745 before multiplying by 6, so the threshold is about 8.9 times the raw MAD. The page wording needs a fix, for example "6 times the MAD scaled to a standard deviation (MAD ÷ 0.6745)". Recorded in round 16.
