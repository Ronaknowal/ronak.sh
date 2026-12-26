# In-Context Learning as Meta-Learning — review record

## Author record (26 December 2026)

**Status: lesson built and checked by the author; waiting for the independent closing review.**
Two authors worked on it. The first wrote the design, answered the design review, froze the
plan, ran the search, the final runs, the heads and the GPT-2 check, and wrote the page and
its first build; that session ended there without a record. The second took over from the
files, trained nothing again, checked every printed number against the raw runs, corrected
what did not agree, added the missing parts named below and wrote this record.

### Scope

Row M28, topic id `in-context-learning-as-meta-learning`, title "In-Context Learning as
Meta-Learning", short name `icl-meta`. Design, design review (approved with ten changes),
the frozen plan (section 19) and the results against that plan (section 20) are in
`research.md`.

Question of the lesson: under which training does a network that is only asked to guess the
next item start to use its context, and when does it lose that again? World: a new barman,
regulars with a usual, guests who come back for a second round. The answer the lesson
gives: it starts when items return and remembering is slow or never finished; it does not
lose the skill as a whole. With fixed usuals in the middle-sized town, returning regulars
stay at 0.96 while strangers fall from 0.86 to 0.50 and "against memory" falls too: the two
cases training never contains. Why the skill does not stay general is said to be open.

### The ten changes of the design review, and where they are

| Change | Where |
|---|---|
| 1 fading rewritten: for strangers and against memory, not as a whole; "if remembering becomes perfect" dropped | opening, sections 2 (end), 6, 9, Readiness |
| 2 two free readings: returning regular, empty list | table of five readings in section 1; every result table; training lab |
| 3 what each test does not show | fourth column of the readings table |
| 4 combined rival "list if similar enough, else book" | opening, sections 1, 3, 6, 9, both result figures, closing table, Readiness; copying also in the GPT-2 table |
| 5 race weakened, third knob | section 4 "A race, and what it leaves out"; lab choice "must be learned first / works from the start"; start said to be chosen |
| 6 step sizes to .01 for all arms (then .03, because .01 won at an edge) | `data-provenance.md`, table of all five |
| 7 "fades" at .10, best mark chosen on other evenings; paired difference as main result | section 6; `train.py` stores the choosing and scoring evenings (`choose`, `score`); the rule is applied in `make_results.py` and `check_claims.py` |
| 8 ten towns for B and F, five for the others | section 3 caption, provenance |
| 9 GPT-2 repaired: distinct draws, heads chosen on other words, largest others; claim limited | section 8, deeper part |
| 10 own heads switched off in groups | section 5 table |

### Checks, each with its artifact

| Check | Result | Where |
|---|---|---|
| Numbers of the page against the raw runs | 215 checks, 0 failed on the final text. The four PyTorch programs were run again in a temporary copy with `--slow` (217 of 217 at that time; no program changed afterwards) | `check_claims.py` |
| The checker can fail | on the first build it failed on three table cells; with `--break` (raw new-guest scores of one town raised by 0.02 in memory) 8 of 183 checks fail | `check_claims.py --break` |
| Bounds ("at least", "no pair smaller than", "more than", "or above", "less than a third") | checked unrounded inside the same program | `check_claims.py`, calls of `holds` |
| Lab formulas against the Python programs | race lab within 0.03 of `race.py` at ten settings; kind lab equal to `kinds.py` | `check_claims.py`, last part |
| Success lines of the frozen plan | all four hold; no cut was needed | `research.md` section 20 |
| Browser, one size per call: 390, 768, 1280 px at 16 px and at a real 32 px default font | no page overflow, no label outside or on another label, no scrolling equation, labels at least 12 px, every lab within one screen; 426 lab states each | `check_page.mjs`; logs and pictures named in the hand-over report (scratch, not kept in the repository) |
| Every control at both ends | town size 64 to 16,384, chance of a second round 0 to 1, both looks; all eight towns at all 34 marks; kind lab empty, full (ten orders) and mixed; ask lab all eight states | same sweep |
| Links | 12 topic ids, all present in `generated/navigation.js` | printed from the built page (`links.json`) |
| Sources | every quoted number found in running text of the fetched paper; none taken from a table alone | `research.md` section 20, "Sources" |

Faults found by these checks in the first build and corrected: listed in `research.md`
section 20 (three table cells rounded twice, one interval end, one bound, the combined rival
missing in five places, step sizes of the pair not disclosed, a lab instruction that could
not be followed, two labs longer than a screen at large text; a third lab found on the
second pass, and an axis label too close to another at 768 px with large text on the third).

### Learning-experience checklist (author's reading, not a learner's)

1. **Route.** First pass: sections 1 to 6 and 9. Deeper parts are marked where they begin (two towns in a minute; a look into GPT-2). Section 7 (beliefs) and 8 (large models) are outside the first pass and the closing table uses no term from them.
2. **Cautions.** That simple rules win stands in the opening and returns with numbers in sections 1, 3, 6 and 9. What was chosen after first trials stands once, at the end of section 9.
3. **Real question.** The opening's "cola again?" returns as the first sentence of section 9 with the answer.
4. **Labs.** All four show a result at once. The race lab's sliders act on the model beyond presets; the training lab steps through the saved marks of all 50 networks.
5. **Figures.** Counter (anatomy of the two sources), cost bars, eight panels with every network, the two looks of one real network, the pair over training with the cost below.
6. **Connections.** Section 2's saving beside a partly filled book is taken up in section 6 ("what we do not know"); the readings of section 1 are the rows of every later table.
7. **Code.** `small_barman.py` is the training loop itself; network and towns are linked.
8. **Practice.** Seven tasks in another world (a night radio host); 2, 3 and 5 have numbers to reproduce, printed by `practice.py`; 7 is marked as not tested.
9. **Screenshots.** Looked at: all five figures and the lab states at 1280/16, 390/16 and 390/32.
10. **Leaks.** The six distinctive numbers of the practice solutions do not stand in the body or in the figures (checked by program); no lab state reproduces a task (the race lab has no 50 callers, the kind lab has two kinds, not three).

Weak points an independent reader should look at: section 5 goes fast for a reader who has not seen attention drawn before (one drawing, two steps); section 8 packs five label studies into one table.

### Open, and limits

- Why the skill narrows although a general one would cost nothing: not explained; said on the page.
- One length of training (3,000 steps), one network size, made-up faces.
- The rules' main table is scored on ten towns drawn by `rivals.py` itself; the same rules on the networks' own towns are in `rivals_on_towns.py` and printed in section 1. That second program was added after the final runs; nothing was tuned on it.
- `gpt2.py` and `heads.py` cannot be run by a reader without fetched weights or the saved networks (not kept: 73 MB each); their saved outputs are shipped.
- Plan timing (corrected in round 1): section 19 of `research.md` was appended at 11:35:24, before the search started (11:36:47); the paragraph "After the search, before the finals" was appended at 11:43:17 in the same command that wrote `final1.json`/`final2.json` (11:43:20) and launched the finals; `final1` ended 11:47:01. Nothing in the plan was changed after any final result.

### Shared files this lesson needs changed (not edited by the author)

- Catalogue: prerequisites of the topic (Self-Attention & Multi-Head Attention; Causal Language Modeling (Next-Token Prediction); Meta-Learning Problem Formulation; Few-Shot Learning & N-Way K-Shot Setup).
- `sm-terms.md` already holds META round 36 for this lesson; nothing further.
- The lesson is already in `lesson-manifest.json` (added by the first author).

### Computing

About 33.95 processor minutes of the 40 granted (31.4 by the first author, about 2.55 by the second); the ask line of 34 was not passed. Log: `research.md` sections 9 and 20.

## Closure (round 1) — 26 December 2026

No earlier closure section was on disk (the lost reviewer left nothing in this file). Review copy http://localhost:7678 (dist-review-iclmeta, build start 15:50:39); all 45 files of `ledger-row-proposal.json` hash to the recorded SHA-256 and are older than the build start; no other file under `public/learn-code/icl-meta/`.

**Verdict: not accepted; two blocking items, both one-line text edits on the page. No rerun, no retraining.**

### Blocking

- **B1 — process word on the page.** Section 9, last paragraph (`icl-meta.jsx`, line 179): "when a reviewer of our plan saw that…". Replace with: "The readings “returning regular” and “empty list” were also added after those trials, on the suggestion of a reader of our plan who saw that the first networks still used the list for regulars; the final towns and networks were trained after that."
- **B2 — a check made after the finals is not marked on the page, and two sentences rest on it.** `rivals_on_towns.py` was written and run at 13:25, after the final runs (11:47/11:50); `data-provenance.md` says so, the page does not. Section 1 (line 44) replace "(The ten towns of this table are drawn by a small program of their own, by the same recipe as the towns of the networks below. On the networks’ own ten towns the last row reads …)" with "(The ten towns of this table are drawn by a small program of their own, by the same recipe as the towns of the networks below. As a check made after the final runs, with nothing tuned on it, we also scored the rules on the networks’ own ten towns: there the last row reads 0.996, 0.996, 0.999, 1.000, 0.998 and 0.002.)". Section 9 (line 174) replace "in every one of the networks’ ten towns too" with "and, in the check made after the final runs, in every one of the networks’ ten towns too".

### Minor (exact text)

- m1, opening (line 27): "the rule beats every network here on every question we ask" overstates for one reading: on "the habit" the rule gets 0.003 and the fixed-usual network 0.63. Replace with "the rule beats every network here on every one of our questions that has a right answer."
- m2, section 6 (line 120), after "…and at 0.47 against 0.91 when both use 0.01." add: "At the two slower step sizes the town with fixed usuals had not yet fallen within 3,000 steps: 0.80 and 0.58, against 0.90 and 0.92." (`runs/search.json`, last mark; already in the provenance table.)
- m3, section 8 labels table, Min row: "12 models, 26 data sets" → "12 models, up to 26 data sets" (the paper: the first eight models on 16 + 10 sets, the last four on 3 + 3).
- m4, record only (`research.md` sections 19 and 20; this file, "Open, and limits"): the times are wrong, and the stronger fact can now be stated. The first author's session log shows section 19 appended at 11:35:24 IST, before the search started (11:36:47) and before any final run; the paragraph "After the search, before the finals" was appended at 11:43:17 in the same command that wrote `final1.json`/`final2.json` and launched the finals (the configuration files carry 11:43:20; `final1` ended 11:47:01). Section 19 as it stands equals the 11:35 text plus that one paragraph; nothing was changed after any final result. Correct the heading "11:50" to 11:35 and "(11:45)" to 11:43, and replace the "Open" line with this sequence. The page does not say "fixed beforehand"; it may.
- m5, record and provenance: the plan's line 3 reads "first mark at which both the usual and the empty list reach .5 in both networks of a pair"; the result uses each network's own first mark (B 767–909, F 2,000–2,500), which is what "equal memory" means and is the smaller difference, 0.238 [0.205, 0.271]. At a single common mark (where all four reach .5, i.e. F's mark) F − B is 0.366 [0.332, 0.400]. Say in section 20 and in "Equal memory" of `data-provenance.md` which reading was used and give the other; both exclude 0.
- m6, this file, table of changes, row 7: "*fades* … `train.py` (`choose` and `score`)": `train.py` only stores the two sets of evenings; the rule is applied in `make_results.py`.

### What holds (checked myself)

1. Success lines, from `runs/final1.json`/`final2.json` with my own program (best mark = argmax of the choosing evenings, scored on the others; scipy t, df 9 or 4): F − B 0.38994 [0.34823, 0.43165], smallest pair 0.2993; B returning 0.96265 [0.95740, 0.96789], lowest 0.9507, fades 10 of 10, drop 0.357 [0.313, 0.402]; F fades 0 of 10, drop 0.058; equal memory as above; A best 0.223–0.258 (0 of 5 above .5), C best 0.980–0.990 (5 of 5). Every cell of the section 3 table, section 6 (0.86, 0.28/0.63, 0.66/0.90) and the closing table recomputed; Clopper–Pearson 10/10 lower end 0.692.
2. The written rule beats every arm's mean on new guest, usual, empty, returning and tonight (best network values 0.989/0.992/0.988/0.993/0.993 against 0.997/0.997/1.000/1.000/0.997; per town minimum on the networks' towns 0.993). It stands unsoftened in the opening, sections 1, 3, 6 (both figures' captions), the answer, the closing table and Readiness. `rivals.py` rerun in a copy: stdout and `runs/rivals.json` byte-identical.
3. Step sizes: no chosen value at a list end in any arm (search losses printed by me from both search files); the common-step pair (.003: 0.495/0.886; .01: 0.474/0.911) is stated on the page as one network each, enough for "the picture is the same" at those two sizes (gap .39–.44 against a smallest final pair of .30); m2 adds the slow sizes.
4. Plan timing: established from the session log (m4): frozen before any final result.
5. GPT-2: not run (weights); `gpt2.py` sets the offline variables. Saved output equals the run's own output apart from the stripped loading bar; every page number matches it (0.989, 0.621, ≥0.985, 0.989; table cells, ranges 0.15–0.40, 0.84–0.94, 0.02–0.07, 0.52–0.64; 0.16). The claim is limited to this model and carries the random-draw and large-output controls. Shipped `train.py`, `heads.py`, `gpt2.py`, `rivals.py` differ from the copies that ran only in the output folder name (and two print formats in `rivals.py`, rerun).
6. Sources, local copies (all eight fetched from arxiv.org/html, first line of each file; Olsson from the article page): Chen 51.1 % vs 1.5 % relative, Crosbie 1 % and 3 %, ~32 %, Llama-3-8B and InternLM2-20B, Yin 12 models 70M–7B, Min 0–5 % absolute in nearly all of 12 models, Yoo 0.309 and up to 0.815, Wei 90.3 % → 22.5 % (text-davinci-002), Raventós 2^6 and 2^14–2^15, Olsson 34 transformers, Anand Pythia 1.4B: all in running text.
7. Practices 2, 3, 5 recomputed (0.2, 1.386, 1.109, 0.435, 0.348, 0.087; 10, 20; 0.62, 0.694, 0.5, 0.62); no distinctive number in body, figures, lab code, outputs or provenance; race lab regulars are powers of two (never 50/100), kind lab has two kinds.
8. `check_claims.py`: 215 checks, 0 failed; `--break`: 8 of 183 fail. CSS braces 46/46; JSX comma scan clean; no run-on line breaks; no local paths, user names or process words in shipped files other than B1.
9. Browser, one size per call (my copy of `check_page.mjs` with the elementFromPoint line-through test of the meta-learned-loss record added, run on the opening page and, per state, on the changed lab): 390/32, 768/32, 1280/32 and 1280/16, each 426 lab states, no overflow, no label outside, on another label or crossed by a line, labels ≥ 12 px, every lab within one screen, no console errors. Looked at the five figures, labs (ask in all states, race at 64/1,024/16,384 both looks, training 1,024/4,096/16,384/one-in-five, kind full and mixed) and the tables at the sizes shot; styled at 16 px.

### Not checked

`--slow` PyTorch reruns, `rivals_on_towns.py`, `heads.py`, `gpt2.py`, `small_barman.py` (not run by me); control distance with the remount tool (only the lab-span test); pages of the five cited studies beyond the numbers listed. Processor time used: about 1.5 minutes.

## Corrections (round 1) — 26 December 2026

Text only; nothing was run again or trained.

- **B1** done, word for word (section 9): "…on the suggestion of a reader of our plan who saw that the first networks still used the list for regulars; the final towns and networks were trained after that."
- **B2** done in both places, word for word: section 1 now says the rules were scored on the networks' own ten towns "as a check made after the final runs, with nothing tuned on it"; section 9 reads "…and, in the check made after the final runs, in every one of the networks' ten towns too".
- **m1** done, word for word (opening).
- **m2** done, **but with different wording, because the wording given was wrong for one of the two step sizes.** In `runs/search.json` the town with fixed usuals at 0.001 has its best mark (chosen on the choosing evenings) at step 1,000 with 0.83 and ends at 0.58, so it fell by 0.25. Only at 0.0003 had it not fallen (0.79 at its best mark, 0.80 at the end). The page now says (section 6): "At the two slower step sizes the town with fixed usuals falls later or not at all: at 0.0003 it had not fallen within 3,000 steps (0.79 at its best mark, 0.80 at the end), at 0.001 it fell from 0.83 to 0.58. The town with changing orders ended at 0.90 and 0.92 there."
- **m3** done: "12 models, up to 26 data sets".
- **m4** done: in `research.md` the heading of section 19 now says 11:35 and the paragraph 11:43. The order of events in section 20 is replaced by the times from the session log, and ends "nothing in it was changed after any final result, so the plan was fixed beforehand". The "Open, and limits" line above is replaced by the same sequence.
- **m5** done: section 20's line 3 and "Equal memory" in `data-provenance.md` say that each network is compared at its own first mark (the reading used, 0.238 [0.205, 0.271]). Both also give the common-mark reading, 0.366 [0.332, 0.400], and say that both intervals exclude 0.
- **m6** done: row 7 of the table of changes says that `train.py` stores the two sets of evenings and that the rule is applied in `make_results.py` (and `check_claims.py`).

**Checker.** `check_claims.py` gained checks for:
- the changed sentences on the page (B1, B2 in both places, m1, m2, m3);
- the m2 numbers, derived from `runs/search.json` with the best mark chosen on the choosing evenings. Two more checks confirm that B did not fall at 0.0003 (drop under 0.10) and did fall at 0.001 (drop of 0.10 or more);
- both equal-memory readings, derived from the raw marks and checked as text in the provenance note. Further checks confirm that the common mark equals F's own mark in all ten pairs, that both intervals exclude 0, and that the own-mark reading is the smaller lead;
- a scan for process words on the page ("film reviews" is lesson content and is allowed by the pattern);
- the opening's claim: the rule leads every arm's mean on every reading that has a right answer, and a network is ahead on the habit.

Result: 228 checks, 0 failed. `--break`: 8 of 196 fail. When the new B1 sentence was spoiled for a moment, its check failed; the sentence was then restored.

**Build and page.** Old `dist-review-iclmeta` deleted, built to `dist-iclmeta` on 7729. Browser at 390 px with 32 px text (`check_page.mjs`, shots): 426 lab states, no overflow, no label problems in any state. The one console entry was `ERR_INTERNET_DISCONNECTED`, from a network drop on the machine during the run (an outside resource), not from the page. `npm run check:content` passed. Server stopped by its pid, port free, dist folder deleted. `ledger-row-proposal.json` regenerated (45 files).

## Closure recheck (round 2) — 26 December 2026

**Verdict: ACCEPT.** I rechecked the round 1 items against the fresh review copy on http://localhost:7678 (build start 18:24:10). I looked for regressions; there are none.

- **B1** closed. The rendered page has the new sentence, and "reviewer" appears nowhere on it ("film reviews" is lesson content).
- **B2** closed. Section 1 and section 9 both mark the networks'-towns check as made after the final runs, with nothing tuned on it. The numbers are unchanged.
- **m1** closed: "…every one of our questions that has a right answer".
- **m3** closed: "up to 26 data sets".
- **m2** closed, with the author's wording, which is right. My round 1 wording was wrong for 0.001. From `runs/search.json`, with the best mark chosen on the choosing evenings:

  | Step size | Fixed usuals: best mark | End | Changing orders: end |
  |---|---|---|---|
  | 0.0003 | step 2,133, 0.789 | 0.802 (no fall) | 0.904 |
  | 0.001 | step 1,000, 0.826 | 0.579 (falls 0.247) | 0.922 |

  The new sentence matches these figures.
- **m4** closed. `research.md` now gives 11:35 for section 19 and 11:43 for the search paragraph; section 20 carries the session-log sequence. That sequence agrees with what I established in round 1.
- **m5** closed. Section 20 line 3 and "Equal memory" in `data-provenance.md` both give the reading used (each network at its own first mark: 0.238 [0.205, 0.271]) and the common-mark reading (0.366 [0.332, 0.400]). Both agree with my round 1 recomputation.
- **m6** closed.
- **Checker:** `check_claims.py` gives 228 checks, 0 failed; `--break` makes 8 of 196 fail.
- **Ledger:** all 45 hashes match, and every file is older than the build start.
- **Process words:** no process words, local paths or user names in the shipped files.
- **Browser:** one call at 390 px with a 32 px root, using my round 1 copy of `check_page.mjs` with the line-through test. 426 lab states; no overflow, no label outside, overlapping or crossed by a line; no console errors.

Not rechecked in this round: the other browser sizes, which no change touched. Processor time used: under 1 minute.
