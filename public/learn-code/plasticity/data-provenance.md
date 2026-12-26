# Where the numbers come from

No data set is used. Nothing was measured by us. Three kinds of number appear, and the page
marks each: **[source]** for a paper, **[choice]** for a number we picked, **[ours]** for our
own arithmetic or simulation. Every [ours] number of sections 5 to 7 is read from `runs/` by
`judge.py`.

## [source]: papers, read on 26 December 2026

No number on the page comes from a table of a paper; all come from running text, an
abstract, a figure legend or a caption. Web reading went through a fetch tool that returns
short quoted fragments, and quotations on the page are fragments as returned.

| paper | how it was read | what the page takes from it |
|---|---|---|
| Bi and Poo 1998, *J Neurosci* 18(24):10464 | full text at PubMed Central, read once (see the note below) | the 20 ms window; +48.4 ± 9.9 % (14 pairs) and −18.0 ± 3.2 % (12 pairs), standard errors, from the legends of figures 2 and 3; no change onto inhibitory cells (−0.3 ± 3.4 %, 5 pairs; −1.7 ± 2.0 %, 4 pairs); rat embryo hippocampal cultures, 8 to 14 days, room temperature; read 20 to 30 min after the pairing |
| Sadtler and colleagues 2014, *Nature* 512:423 | authors' manuscript at PubMed Central, read once (see the note below) | two monkeys, motor cortex, 85 to 91 sorted units a day; 600 (J) or 400 (L) trials; success rate p < 10⁻³ in monkey J and p = 0.088 in monkey L, from the caption of an extended-data figure |
| Bliss and Lømo 1973, *J Physiol* 232(2):331 | abstract only, read once | 57 %, 40 to 43 %, trains of 10 to 15 s or 3 to 4 s, 30 min to 10 h, rabbits under urethane |
| Johansson and Vallbo 1979, *J Physiol* 286:283 | abstract only, read once | 334 fibres recorded; 241 per cm² at the fingertip and 58 in the palm, estimated from fibre counts |
| Mannard and Stein 1973, *J Physiol* 229(2):275 | abstract only, read once | the muscle's response as a second-order system near critical damping, with more damping and a lower natural frequency at a longer length or a higher rate; no figure in hertz |
| Yedutenko, Howlett and Kamermans 2021, *Front Cell Neurosci* 14:595193 | a review, read at the publisher | 0.1 to 1 s and 2 to 17 s; 27 to 78 % and 2.6 to 17 s in salamander (citing Ölveczky and colleagues 2007); 30 to 100 ms; a rabbit cell at about 60 ms (a caption). The originals were not opened |
| Woods and colleagues 2015, *Front Hum Neurosci* 9:131 | publisher | 1,469 adults; 231 and 213 ms; 17.8 ms; SD 40.0 ms; 131.2 and 120 ms |
| Eickhoff and colleagues 2026, *PLOS Comput Biol* 22(7):e1014434 | publisher | five people; 89 ms (first visual area) and 151 ms (later areas), quarter-points of a model |
| Krasoulis and colleagues 2019, *Front Neurosci* 13:891 | publisher | 12 people; p = 0.69; p = 0.02, effect size 0.612; 9 of 12 improved; about 140 min; within about 20 min; the authors' conclusion, quoted as theirs |
| Kitago and colleagues 2013, *Front Hum Neurosci* 7:307 | publisher | the form of the model in words, no rate values; 40 adults; 30°, 80 trials; 7.4 ± 3.6° (± as printed, unlabelled) |
| Avraham and colleagues 2021, *PLOS Biol* 19(3):e3001147 | publisher | 45°; 17.3 ± 2.23° (as printed); −3.28 ± 0.91°; 16 volunteers in experiment 2; ratios 0.94 [0.88, 1.00] and 0.85 [0.74, 0.96] |
| Ganguly and Carmena 2009, *PLOS Biol* 7(7):e1000153 | publisher | two monkeys; stable after day 8; decoder held up to 19 days; 14 of 15 units with no significant change in preferred direction over a 10-day comparison; "more variable daily performance"; "could rapidly resume accurate" control |

**Bi and Poo, and Sadtler.** Both were read in full once, at PubMed Central, on 26 December
2026, and a second reading that day confirmed the figures above. A third attempt later that
day was met by a bot check, so neither could be opened again, and no other copy was used.
Every sentence of the page that rests on them says only what those readings found: the rows
of the table in section 1, the window and "read 20 to 30 min" bands of the clock, the first
row of the closing table, practice 6's solution, and the two p values of the mappings study.

Could not be opened, so nothing on the page rests on them: Smith, Ghazizadeh and Shadmehr
2006; Shadmehr and Mussa-Ivaldi 1994; Kim and colleagues 2018; Milner-Brown, Stein and Yemm
1973; De Luca and Hostage 2010; Bickel, Gregory and Dean 2011; Gregory and Bickel 2005.

## [choice]: picked by us

The whole keyboard world: noise 0.30 key-widths per trial, a tolerance of half a key, 200
trials a day, 20 days, the user's rate 0.05, the shares kept across a session (0.67) and a
night (0.85), the allowance of 2 key-widths, a drift of 0.05 a day, a change of +1.5 on day 11,
a calibration block of 20 trials, the detector's window of 20 errors (fixed, not searched).
The settings searched on the choosing seed are listed with every value tried in
`runs/E6.json`.

## [ours]: arithmetic and simulation

- The interval −0.65 to +0.48 for p = 0.69 in twelve people, if the correlation is an
  ordinary one: the page computes it (`correlationLeftOpen` in the lesson's sources module).
- Every simulated number: `finals.py` writes `runs/`; `judge.py` reads it. Seeds and cells are
  in the README.
