# Where the numbers come from

Marks as on the page: [source] read in a document, [choice] picked by us, [ours] our arithmetic or simulation.
Nothing was recorded; no data set was downloaded.

## Read in documents (27 December 2026)
- Intan Technologies, RHD2000 datasheet (intantech.com, updated 8 December 2023), checked on page images:
  p. 6 gain 192 V/V, step 0.195 µV at the electrode, DC gain 0, f_L 0.02–1000 Hz (0.1–500 Hz on chip), f_H 10 Hz–20 kHz;
  p. 7 ±5.0 mV input range, ±0.4 V allowed offset, CMRR 82 dB typical, crosstalk −68 dB typical between adjacent
  amplifiers over 0.1 Hz–10 kHz, bias < 20 pA within ±0.2 V (< 500 pA to ±0.3 V, < 20 nA to ±0.4 V; typical or bound not stated), 12 pF,
  2.4 µV r.m.s. typical (conditions blank, "varies slightly (< 15%) with amplifier bandwidth"), multiplexer 1.05 MHz;
  p. 22 about 7.6 µA per kHz of f_H per amplifier; p. 24 fast settle 2.5/f_H.
- TI INA128/INA129 datasheet SBOS051G, p. 6 (page image): chip-site origin SHE, e_N 10 / 8 / 8 nV/√Hz at 10 Hz / 100 Hz /
  1 kHz at G = 1000 and R_S = 0, i_n 0.9 pA/√Hz at 10 Hz and 0.3 at 1 kHz, bias ±2 nA typical (±5 nA at most); p. 4: 100 GΩ ∥ 9 pF common-mode.
- TI INA333 datasheet SBOS445C, p. 5 (page image): 50 nV/√Hz at 10 Hz, 100 Hz, 1 kHz at G = 100; 100 fA/√Hz at 10 Hz;
  bias ±70 pA typical (±200 pA at most); 100 GΩ ∥ 3 pF.
- Hall, Makinwa & Jang 2023, IEEE Solid-State Circuits Magazine 15(2): NEF formula (eq. 1), 2.02 for a MOS pair.

## Choices
- World: N8's `world.py` unchanged; standing offset 100 mV; four jumps per 10 s of 5–50 mV with a 1 ms rise,
  turned back towards 100 mV beyond ±25 mV; also 1 and 10 jumps, and four jumps fixed at 10 and at 50 mV.
  No source we read gives jump sizes or rates.
- Chain: converter full scale 2.4 V, 16 bits; input-referred span ±6.4 mV for the chain that removes the offset
  first; f_H 7.5 kHz for the reset's hold of 2.5/f_H; the reset fires on the first clipped sample (our trigger).
- Second stage 20 µV r.m.s. (section 4); white level 20 nV/√Hz (1/f table); hash 10 µV r.m.s. after the band (N6).
- INA333's current noise is taken flat from its one printed point; the INA128's two points fit a 1/f model exactly.
- The chip's current noise: an assumed shot bound √(2 q_e I_b) at 20 pA, valid only within ±0.2 V.
- R_dc from the electrode's lowest reading to 1 GΩ; the scalp contact is taken at 10 kΩ only (see Electrode-Tissue Interfaces for why a reading is a lower bound).

## Ours
Every table and drawing of the page, from `budget.json` and `finals.json`; the bench check of section 9 from
`bench_check.json`, written after the final runs.

## Program notes
- `finals.py` uses its own copy of the matching lookup (`near`): `world.near` raises an error when a trace gives
  exactly one detection. The detector itself (band, threshold, dead time) is `world.py`'s.
- `frontend.record_dc` puts 0.1 s of the first value in front of the trace before `world.record`, so that its causal
  low-pass starts settled on the standing offset.
