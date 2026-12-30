# Biopotential Amplifiers, Analog Front Ends and ADC Design — review record

## Author record

Topic id `biopotential-amplifiers-analog-front-ends-and-adc-design`; page `src/learn/data/topics/neuro-frontend.jsx`;
drawings and labs `src/learn/components/lesson-labs/neurofrontend-reading-flow/` (NfeShared, NfeFigures, NfeLabs,
nfe-reader.css); lab arithmetic `src/learn/data/neuro-frontend-model.js`; numbers `src/learn/data/neuro-frontend-results.js`
(written by `make_results.py`); programs `public/learn-code/neuro-frontend/`. Manifest line added in
`src/learn/data/lesson-manifest.json`; the build regenerated `src/learn/data/generated/*`. Design and design review:
`research.md` and `design-review.md` (round 37) in this folder, with the response section at the end of research.md.

**Scope.** The chain from electrode to code: the chain drawn as an object and as a waveform ladder; the differential input,
CMRR combined with N6's unequal pair; input-referring stage noise (the first stage alone as rival); noise densities, 1/f over
a band, current noise through the electrode with each amplifier's own input capacitance, and the bias-current offset
(row 38 owns every offset budget; R_dc linked to row 36); NEF (Hall et al. 2023); the offset and the gain window with the
bits rule; the coupling high-pass, its field cost and the recovery rule; the main experiment (an electrode whose offset
jumps, ten worlds); the converter end; multiplexer settling crosstalk; deeper: chopping, kT/C, the NEF derivation.
Borders: no filter theory (N7), no sampling (N8), no references or interference (noise row, planned), no electrochemistry
(row 36), no stimulation.

**Finals.** Ten worlds 3801–3810, run once after the thirteen lines were fixed and the programs' SHA-256 written into
research.md; 95.5 s of processor time (budget 10 minutes; total for the row so far about 2.5 minutes including pilots,
timing runs, the exact budget and the practice record). Ten lines passed; L2 (the reset cannot repair the 300 Hz arm,
whose filter loses spikes without jumps), L3 (the recovery rule more than 3 % off on 5 of 73 jumps) and L10 (on the bench
the floor shrank by 32 % instead of growing) failed and are printed as failed in section 9, the answer table and Readiness.
Timing on world 3801 before the run exposed two program faults (a copied lookup that failed on a single detection; the
DC chain's filter ringing on the standing offset), fixed before the run without changing settings; said on the page.

**Checks run by the author** (author checks are not an independent review):
- `node docs/teaching/.../check_labs.mjs` (repository root): the labs' JavaScript against budget.json (recovery rule,
  high-pass gains, bits rule, settling, stage noise, the INA128 fit typed into the density drawing, one current-noise
  integral); largest relative difference 7.5e-4.
- `python -B check_claims.py rendered-page.txt`: 135 claims (prose and table numbers against finals.json, budget.json and
  the practice record; practice answers searched for in the body), 0 failed.
- `public/learn-code/neuro-frontend/practice.py` → `practice.stdout.txt` (shipped after closure round 1, linked only from the solutions).
- `check_page.mjs` (Edge, persistent profile with the default font size) at 390/32, 768/32, 1280/16 and 1280/32, outputs in
  `page-checks/`: labels at least 12 px, no label crossed by a line or mark, nothing outside its drawing, no page or
  equation overflow, every lab control swept (340 lab states), keyboard operation, no console errors; every figure and
  lab state screenshot viewed at 1280/16, 768/32 and 390/32. `page_text.mjs` saves the rendered text, labels and links
  (`rendered-page.txt`, `rendered-labels.txt`, `rendered-links.txt`); links to the five topics without a page carry
  "(planned)"; row 36 now has a page and is linked plainly.
- Practice answers searched for in the drawings' labels and in every file in public/learn-code/neuro-frontend/: none found.
- `ledger-row-proposal.json` written by `make_ledger_row.py` (SHA-256 of the 20 rendered and shipped files).
- `npm run check:content` passed; `node scripts/find-jsx-comma-text.mjs` on the changed files reported nothing.

## Closure (round 1, 27 December 2026): REQUIRED CHANGES

Independent closure reviewer. Server http://localhost:7762 (dist-review-nfe, build start 21:24:12); every topic source
(page, NfeShared/NfeFigures/NfeLabs, nfe-reader.css, model, results, public programs) is older than the build start.
Scratch and evidence: `scratchpad/closure/nfe-review/` (rv.mjs, shot.mjs, run*.log, out*/ text, labels, readouts,
montages m16-*.png, out768/768-32-Input-referred-noise.png, out768/768-32-One-multiplexer.png, zoom-mux.png,
run/bench_probe.py).

### Blocking
1. **L10 rests on where the standing offset sits on the code grid.** 100 mV is exactly 16 384 steps of 6.1035 µV
   (and 4 096 steps at 14 bits), so on the noiseless bench the signal sits on a code centre. Reviewer probe
   (`run/bench_probe.py`, worlds 3801 and 3802, `frontend.record_dc`, same 300–6000 Hz band as finals.py): offset on
   a code centre, floor 0.751 µV (modal-code share 0.961); a quarter step off, 1.462 µV (0.849); half a step off,
   2.096–2.101 µV (0.50); 20 bits 1.099 µV in every position. So the floor rises by 33 % or 91 % at almost any other
   offset. The opening, section 9, the answer table and Readiness present "a coarse step made the floor shrink" as a
   finding with a general cause. Required: a small shipped check of the offset at 0, ¼ and ½ step; section 9 says
   (marked "seen after the final runs") that the shrink holds only because the 100 mV offset lands on a code, with the
   check's numbers; the four places are reworded so they do not teach that a coarse step lowers the floor. L10 stays
   failed. The "0.0" at 14 bits is the same effect and needs its unit.
2. **Design-review change 7 not fully applied:** the 300 Hz arm at its own threshold is not printed. finals.json has
   `module_own` −0.073 [−0.090, −0.057] (no jumps −0.069), half the shared-threshold loss. Print it in section 9.
3. **NEF drawing wrong.** NfeFigures.jsx line 263 clamps the endpoint's y at 1000 µA, so the NEF 2.02 line gets the
   wrong slope and both computed marks (3.82 µA at 2.4 µV, 15.3 µA at 1.2 µV) sit visibly below it at every width.
   End the line where it meets 0.3 µV (about 244 µA) instead of clamping the endpoint.
4. **Multiplexer drawing labels.** Raw caret in "left of the old: e^(−t_s/τ_mux)" (line 424) at every width; at 390/32
   "channel k" runs into "switch → channel k+1" (gap about 3 px, reads "channel kswitch"), tight at 768/32.
5. **Practice leak:** practice 3's answer "14.29 bits" (2 × 80 mV ÷ 8 µV = 20 000) is printed in section 7's bits
   table (±100 mV, floor 10 µV) and in budget.stdout.txt line 100. Change the practice numbers.
6. **Practice numbers from an unshipped program.** Every solution prints numbers worked out by check_practice.py,
   which lives only in this folder. Ship it and its output in public/learn-code/neuro-frontend/, linked only from the
   solutions (not from README, data-provenance or "Run it yourself"), or remove the numbers. (The fix-brief rule that
   downloadable programs must not compute practice answers conflicts; the coordinator decides which.)
7. **Datasheet conditions missing:** the INA128 noise figures are at G = 1000, R_S = 0 and the INA333's at G = 100
   (research.md claim ledger); section 5 gives neither.
8. **Text against drawing and table:** section 5 says "Across the shaded spike band"; the density drawing has no
   shading (dashed amber lines). The bias-offset table's caption says R_dc runs "to 1 GΩ", but the scalp row stops
   at 10 kΩ (budget.py line 67) and prints "20 µV to 20 µV": say the scalp contact is taken at 10 kΩ only.

### Minor
- Ladder row 1 label "jump 30" lacks mV (figure and lab). "100.00 %" wraps before % in the plan table at 1280/16.
- Lines table prints program text: ASCII <=, >=, hyphen minus, "uncensored", "control", arm names.
- Section 5: "neither 'typical' nor a bound stated" beside "below 20 pA"; say it is not stated whether typical or
  guaranteed. Intan crosstalk condition 0.1 Hz–10 kHz not printed; the opening's ±5 mV has no page.
- L3 names one untested candidate cause, marked untested (rule satisfied; drop it if no cause may be named). L13
  checks order, not size: "the same order" is what the check shows.
- Technical references still mention the refused paper (anonymised); the module rule keeps refusals in research.md only.
- Budget lab "hash" square: amber at 0.55 opacity renders (127, 103, 47), close to olive.
- CMRR table prints 1 MΩ as "1000 kΩ". Equal numbers of different quantities (9.60 bits/µV, 0.781 µV/µs,
  24.0 gain/%, 5.83 µV ghost/noise) are not leaks.

### Checked and in order
- Ledger: all 20 raw-byte SHA-256 match. budget.py rerun from a scratch copy: stdout and budget.json byte-identical;
  library_route.py identical but for its timing line; check_practice.py identical to its stdout. finals.py (95 s)
  not rerun.
- Practice 1–7 and 9 recomputed by hand, 8 by the rerun; all correct. L3 figures (5 of 73, median 0.12 %, largest
  18.2 %, 25 cut short, 19 at 0.1 Hz, the 6.6 mV jump clipped 1.19 s against 0.04 s, marked seen after the run,
  no cause) and the section 3–11 arithmetic recomputed from budget.json and finals.json.
- Design-review changes 1, 3, 4, 5, 6 and 8 applied; reset named "our trigger" and best case in opening, section 8,
  section 9, answer and Readiness; failed lines carried into opening, section 9, answer table and Readiness.
- Browser (Edge, real default font): 390/32 every lab state (1977, every slider step) with no new label faults and
  control gaps under the viewport (largest 638 px); 768/32, 1280/32 and 1280/16 opening states and 357 lab states
  each; no direct-load overflow, no sideways scrolling, smallest label 14.8 px at 390/32, no console errors. Every
  drawing and table viewed at 390/32 and 1280/16, chosen ones at 768/32. The "+"/"−" inside the amplifier and the
  finals row label flagged by the script are clear on screen. CSS braces balanced; comma scan clean; no JSX
  run-ons; no process words.

## Author repairs after closure (round 1)

Coordinator's rulings applied. Rebuilt on port 7771 (dist-frontend-r).
1. B1: shipped `public/learn-code/neuro-frontend/bench_check.py` (about 4 s; output `bench_check.stdout.txt`,
   `bench_check.json`, read by the page via make_results.py). Section 9 now says, marked "seen after the final runs",
   that the shrink holds only because 100 mV lands on a code centre, with the check's numbers (16 bits: 0.751 / 1.462 /
   2.096 µV in world 3801, 0.750 / 1.462 / 2.101 in 3802; 20 bits 1.099 µV everywhere; +33 % and +91 % against 20 bits
   off the code). Opening, answer row and Readiness reworded; L10 stays failed; "at 14 bits to 0.0 µV".
2. B2: section 9 prints the 300 Hz arm at its own threshold, −0.073 [−0.090, −0.057], −0.069 with no jumps.
3. B3: both NEF lines end where they meet 0.3 µV; the marks sit on the 2.02 and 4 lines.
4. B4: the exponent is a real superscript (tspans); "channel k" ends 6 units left of the switch line and "switch →
   channel k+1" starts 6 units right of it.
5. B5: practice 3 now ±60 mV and a 7 µV floor: 14.07 bits, gain 25, step 7.32 µV; none of these appears elsewhere.
6. B6: `public/learn-code/neuro-frontend/practice.py` and `practice.stdout.txt` shipped, linked only from the nine
   solutions; the record copy removed. Not in README, data-provenance or "Run it yourself".
7. B7: section 5 gives the INA128 figures at a gain of 1000 and zero source resistance and the INA333's at a gain of 100.
8. B8: "between the dashed amber lines of the spike band"; the offset table caption and the budget lab say the scalp
   contact is taken at 10 kΩ only, and print one value when both ends are equal.
Minors: "jump 30 mV" with its unit; "100.00 %" with a no-break space; the lines table in plain words with ≤, ≥, −
(no program text, no arm names); the chip's bias bound "whether typical or guaranteed not stated"; the Intan crosstalk
condition 0.1 Hz–10 kHz and the ±5 mV page (7); L3's untested candidate cause dropped; L13 wording "the same order,
which is what line L13 checks (not their sizes)"; the refused paper removed from Technical references; budget-lab
squares fully opaque (no olive tone); "1 MΩ" in the CMRR table. data-provenance.md and README updated (bench check;
conditions).
Checks: check_claims 149 claims, 0 failed; check_labs passed (7.5e-4); practice.py rerun identical to its output;
page checks at 390/32, 768/32, 1280/16 in `page-checks/` (replaced; the older 1280/32 output removed), no faults, 340 lab states each, no console errors; drawings and lab states viewed.

## Closure recheck (round 2, 27 December 2026): ACCEPT

Same reviewer, under the recheck scope (my round-1 items plus regressions). Server http://localhost:7762, build start
22:37:10; every changed source is older than that. Scratch: `scratchpad/closure/nfe-review/r2/`.
- B1: rerunning `bench_check.py` from a scratch copy gives stdout and JSON byte-identical to the shipped files, and the
  same numbers as my probe (0.751 / 1.462 / 2.096 µV, and 2.101 µV in world 3802, against 1.099 µV at 20 bits).
  §9 marks the code-centre explanation "Seen after the final runs". L10 is still failed in §9, the lines table, the
  answer table, Readiness and the run line, and the opening is reworded. "0.0 µV" now has its unit.
- B2: the 300 Hz arm at its own threshold is printed: −0.073 [−0.090, −0.057], no jumps 0.069.
- B3: the NEF 2.02 line now ends at about 244 µA, where it meets 0.3 µV. Both of its marks and both NEF 4 marks lie
  on their lines (390/32, 768/32).
- B4: the exponent is a real superscript. At 390/32 and 768/32, "channel k" and "switch → channel k+1" are clearly
  apart.
- B5: practice 3 now asks for ±60 mV and 7 µV (14.07 bits, gain 25, step 7.32 µV; I recomputed these). None of the
  three numbers appears in the body, the labels, any lab readout (1977 states) or the other shipped files. The only
  match is inside a float in finals.json that the page prints as −0.073.
- B6: rerunning `practice.py` gives output byte-identical to `practice.stdout.txt`. It is linked only from the nine
  solutions, and is not in the README, data-provenance or "Run it yourself" (coordinator's ruling).
- B7: the INA128 gain-1000, zero-source-resistance condition and the INA333 gain-100 condition are both stated.
  B8: the text now says "between the dashed amber lines"; the scalp contact is "taken at 10 kΩ only", with one value.
- Minors: all fixed as listed. The budget squares are fully opaque; the hash square renders (228, 183, 82), amber,
  not olive.
- Ledger: all 25 raw-byte SHA-256 match. check_claims on a fresh 1280/16 page text (MathML hidden): 149 claims,
  0 failed. Read whole; with MathML left in, one context match fails because of KaTeX's duplicate text, which is an
  artefact of my extraction, not of the page.
- Regressions: none. At 390/32 every lab state (1977) is clean: no new label faults, largest control gap 638 px.
  At 1280/16, 357 lab states. No direct-load overflow, no console errors.
- Remaining note, not blocking: "and 0.069 with no jumps" drops its minus sign, where the loss just before is printed
  with one.

## Coordinator note (27 Dec 2026)
After round-2 ACCEPT, the minor sign slip in section 9 was fixed: "0.069 with no jumps" now prints the signed value (−0.069), in the page and in check_claims. Fresh 390/32 page text taken from the rebuilt copy; check_claims 149 checked, 0 failed.

## Full pass under the updated skill (29 Dec 2026, author record; not an independent review)

- **Drawings added:** DeviceFigure (a rat with a chronic implant, headstage and cable → the headstage board with
  electrode connector, amplifier chip and cable connector → inside the chip: amplifiers, multiplexer, converter).
- **Text:** section 2 introduces the device before the chain and says why the microvolts are amplified a few
  millimetres from the electrode; the CMRR section adds the AD620 to show that a better amplifier moves only the
  amplifier's term; the noise section adds the AD620's page-1 noise figures.
- **Sources:** AD620 datasheet page 1 (read 29 Dec in Chrome's PDF viewer) used in sections 3 and 5, with "tables not
  read". Every "[source: datasheet …]" now names the Intan RHD2000, INA128 or INA333 datasheet and links to an
  anchored entry; Hall, Chen and Zhou tags linked too (24 tags named, AD620 adds two).
- **Nothing corrected:** no number, program or result changed.
- **Finishing edit (29 Dec):** the Hall, Makinwa & Jang 2023 entry, the one reference without a link, now links to
  its DOI (10.1109/MSSC.2023.3256353, title matched on Crossref); check_claims.py checks that every entry is linked.
  DeviceFigure: "electrodes under the cap" now sits above the rat's back with a leader to the cap (it floated under
  the body, crossing a zoom line and the tail at 390/32); "32 amplifiers" moved clear of the lowest amplifier, the
  chip panel 6 units taller. check_page's opening state flagged the chip panel (a filled rect, so a mark on the four
  labels inside it); its outline is now a filled path. At 390/32 it also flagged a zoom line through "electrode
  connector"; the label now sits just under the connector, between the two zoom lines, without a leader.
  check_claims.py: the literal "[source: datasheet, page 22, page image]" became "[source: Intan RHD2000 datasheet,
  page 22, page image]" (wording changed by the source naming of this pass; the number checked is unchanged).
