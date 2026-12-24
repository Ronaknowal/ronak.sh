# Question Answering & Reading Comprehension: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The order is right, the invented archive is a sound idea, and naming what each score can prove is the lesson's strength. But the archive's own questions carry two shortcuts of the kind section 9 warns about.

**Opened:** section list and QA-metric passage of Jurafsky and Martin's current ch. 11; abstract pages of SimpleQA, AbstentionBench and an EMNLP 2026 paper. **Read:** all twelve passages and all 81 questions; every script in `qa-work`; the GPT-2 log; the published RAG lesson at the points of overlap. **Run:** `agret.py`, `cheap.py` (all retrieval and trivial-rule figures reproduce) and `qa_chk.py` in the scratchpad's `nlpcv-rev` folder. **Not checked:** the reader pilot had printed nothing when I finished; GPT-2 was not rerun; the papers' figures were not re-read.

### Points decided

1. **Headline training, archive testing: fair, as a transfer test.** The mechanism is the same: choose a start and an end. Three differences must be stated: gapped headlines are not natural questions; training answers are always names, while 5 of the 46 archive answers are not (*31 metres, 1866, slate, eleven, 24*); and the starting model was already trained on real search questions paired with passages. So success here does **not** show that headlines taught question understanding.
2. **The archive is large enough for examples and paired counts, not for rates.** 46 questions give roughly ±14 points. Report "x of 46".
3. **Section 9 needs one training run, not two:** passage-only. See item 5.
4. **Eleven programmes become eight.** See item 9.
5. **Overlap with RAG is clean, with one exception:** the published lesson already teaches the L ≤ O + 1 overlap rule, with a lab and a worked exercise. See item 8.

### Answers and questions checked by hand

- **The 46 answerable questions:** all labelled answers are right, and I found no different second answer in the named passage. Add accepted forms: *her uncle*, *24 beds*, *eleven ships*.
- **The 24 unanswerable questions:** none can be answered from any passage. About five assume something that never happened (*Who stole a ship model in 2006?*, *Which company bought the railway in 1957?*). Name these as a second kind: a false assumption, not just missing information.
- **The 11 two-passage questions: four need only one passage.**

  | Question | Why one is enough |
  | --- | --- |
  | Where was the designer of Tern Point Lighthouse born? | Ada Morcom's passage lists the lighthouse among her works |
  | Where did the designer of the lighthouse die? | the same |
  | Which shipowner left the house that became the Seamen's Hospital? | Farrow's passage says he left it |
  | Who paid for the building that the Corvid Theatre uses? | the market passage names both |

  The first is the lesson's opening example for section 10. Also, *Who founded the company that uses the old fish market?* has two founders; the natural answer, naming both, is not accepted.

### REQUIRED

1. **The question's first word gives away answerability.** Of the 46 answerable questions, 19 start with something other than *who* or *which*. Of the 24 unanswerable, 1 does. That word alone, scored on the same questions, separates the groups with AUC 0.72. Rewrite the unanswerable set to match the answerable set's question words and answer types, before looking at any more reader output. Until then, report the margin only on *who*/*which* questions (27 against 23). Then use the flaw in section 9 as an honest worked example: "our own first draft had this shortcut".
2. **Repair the two-passage set.** Reword or replace the four above so that each passage alone fails, and accept both founders together. Change the drawing and outcome 9 to match. Then report a single-passage check for every question. The seven questions whose passages are both in the top 2 include exactly these four.
3. **Go criteria, fixed now.** The 10.5% and 14.7% rules are AG News scores. On the archive I measured 0 of 46 and 3 of 46. Use:
   - **Reads:** exact matches beat the 3-of-46 rule, with a paired 95% interval over questions above zero;
   - **Knows when to stop:** margin AUC on *who*/*which* questions, with its 95% interval above 0.5.

   | Outcome | What it means | What the lesson does |
   | --- | --- | --- |
   | Reads and stops | Pointing transfers to new text and plain questions | Build as planned |
   | Reads, does not stop | It finds text but cannot tell that an answer is missing; machine-made negatives were too easy | Section 5 sets its threshold on AG development data and shows the archive failing |
   | Works on AG News only | It learned headline gaps or name-spotting | Scores from AG, no text; archive failures teach a change of data |
   | Works on neither | Too little training, not proof the method fails | Train the **same** small model longer over saved slots. If still unusable, use hand-made scores, labelled so, and say no reader was available |

   Drop the `bert-base-uncased` fallback: it is several times larger, on a machine where the small model barely fits its slot.
4. **Make the run fair and repeatable.** `slice.py` stops on the clock, and its learning rate follows the clock, so a busier machine trains a different model. Fix the number of steps from the pilot. Use the same steps, batches and seed for every reader. Create a development split; the pilot scores test rows, so change nothing because of them. Remove near-duplicates by the module rule: I find 55 of 1,331 test questions with a passage at three-word Jaccard 0.5 or more in training, against 42 by the 60-letter check. Twelve headlines appear in both sets.
5. **Section 9 experiments.** Keep the passage-only reader (one run) and the shuffled-question test (no training). Drop the trained question-only **span** reader: without the passage there is no span to choose, so its score is zero by construction. Question-only is tested by the first-word rule in item 1. Also state that 1,011 of 1,331 test answers occur as answers in training. With one seed, give a paired interval over test questions and say it does not cover training noise.
6. **GPT-2.** Drop the wrong-passage run: no accepted answer occurs in any of the passages it uses, so exact match must be 0. Spend that slot on the 24 repaired unanswerable questions with their passage.
   - **May say:** "This 2019 model, with one prompt, matched 6 of 46 exactly with the passage and 0 without." The zero is expected, because the town is invented.
   - **May not say:** anything about modern models, or about why it refuses, unless the third prompt example is changed and tested.
   - **Best use of the log:** by my reading 11 answers are right, not 6. A check that the answer string is in the passage also accepts 11, but not the same 11: 4 of them are wrong (*in Port Ellery* twice, *the Ellery River*, *the Sallow Rowing Club* as a prize), and 4 right ones fail it (*it is 31 metres tall*). That teaches sections 4 and 8 with real output. Have a second reading confirm the count.
7. **Explain 0.875 against 0.902 on the page.** The same name appears in many news items, so a passage can contain *Iraq* without answering this question. In the top 5, the extra 2.7 points are questions where only some other passage held the string. Two cautions: another report of the same event may truly answer it, so call it "not the passage the question came from", not "wrong". The figures also change after de-duplication; rerun them.
8. **Section 6: keep what RAG does not teach.** One sentence and a link for the overlap rule. Keep the step/overlap naming trap, and comparing scores between windows. **Cut Lab D**, whose first question repeats the RAG lab; the two-window worked example does the rest. Labs A, B and C stay.
9. **Programmes.** Merge `qa_contract.py` with `score_answers.py`; merge `long_passages.py` into `span_decoding.py`; make `shortcuts.py` an option of `train_reader.py`. Keep `build_questions`, `library_bridge`, `no_answer`, `open_domain`, `generate_and_check`. That is eight.
10. **Say what is current.** The current textbook chapter is built on retrieval and generation and no longer teaches the span reader; it still scores with exact match and token F1. Say early why pointing is still worth learning: the answer can be checked at its exact place. Add a dated paragraph to section 8, reading each paper first: SimpleQA (2024); AbstentionBench (June 2025, 20 models, refusing remains unsolved, and reasoning training made it worse by 24% on average); Ling et al. (EMNLP, October 2026, offering an "unknown" option can itself cause refusals). The last bears directly on our prompt with its *not stated* example.
11. **AG News rule.** `build.py` prints twelve test examples. The shipped version must print counts only. Ship no `train.json`, `test.json`, predictions, or reader weights.
12. **Paper figures marked †.** Read each at its table or drop it. Eighteen is too many: keep one source per idea. First to go: the CNN coreference errors, DPR's SQuAD figure, and the calibrator's 56.1%.
13. **Status and terms.** LLM-as-Judge is now correctly planned. Terms are in nlpcv-terms.md.

### Checked and sound

- Offsets hold, passages fit in 96 tokens (longest 92), and no archive answer is cut off.
- 20 of 46 answer strings occur in another passage, as stated.
- The reason for comparing raw scores, not separate softmax values, between passages.
- Refusing to use the easy archive to compare retrievers.

### Suggestions

- Several questions lean on their passage (*the new owner*, *the race*, *the old engine*). Mention it in section 7: a question written while looking at its passage can be unclear alone.
- Task 9 could use the repaired two-passage questions as its hidden test.
