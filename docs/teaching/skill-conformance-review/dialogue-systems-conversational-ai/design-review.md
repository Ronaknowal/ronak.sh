# Dialogue Systems & Conversational AI: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** One booking carried through the whole lesson, the costs that turn into confirmation tiers, and the frank disclosures are all strong. Most items below narrow a claim or repair a source.

**Read:** `simuser.py`, `rules.py`, `linear.py`, `persist.py`, `policy.py`, `ground.py`, `g.log`, and 17 of the 24 written dialogues. **Run:** `policy.py` (every number in E2 and E3 reproduces) and `dlg_chk.py` in the scratchpad's `nlpcv-rev` folder, which splits wrong turns into new and carried errors. **Worked by hand:** the booking scores and the two-hearing belief (.78); both right. **Opened:** the European Commission's AI Act page for Article 50; the abstract of *Lost in Multi-Turn Conversation*. **Refused (403):** the tribunal's decision site and California's bill site. **Not checked:** the E1 accuracy table and bootstrap intervals were read in code, not rerun; E4 was checked against its saved log.

### Points decided

1. **Resampling unit.** The interval .134 [.083, .187] resamples whole **dialogues** (24 written, 300 simulated), after averaging three training seeds. That is right, because turns in one dialogue are not independent. Say so in the table note. It covers the choice of dialogues only, not the choice of author, simulator or seeds.
2. **New against carried errors.** The idea is measured, but too loosely: a turn counts as "still wrong from before" even when it also adds a fresh mistake. My split, by slot, over the 107 written turns:

   | Tracker | Right | Only new errors | Only carried errors | Both |
   | --- | --- | --- | --- | --- |
   | Rules | 50 | 18 | 35 | 4 |
   | Trained, with system turn (three seeds) | 32 to 38 | 21 to 22 | 38 to 45 | 7 to 10 |

   So the claim survives: **55 to 62% of wrong turns contain nothing but old mistakes.** See item 2.
3. **Confirmation policy.** Fair as arithmetic in a stated model, and it does teach simulator bias: only the user's attention changes, and the winner becomes the loser. It is not evidence about real users.
4. **Value iteration stays in the core, cut to its minimum.** The price of asking again contains itself, and Lab 2 needs the answer (0.841). It is one number repeated until it settles, not a general method. See item 4.
5. **Trained tracker.** Keep it beside the rules. It carries the system-turn result, and it never saw the written dialogues.
6. **Labs.** Three is right. Labs 2 and 3 sharing a model is a strength.

### REQUIRED

1. **What the page may state, and how.**

   | Result | Allowed wording |
   | --- | --- |
   | Adding the system's last question | "In our 24 written dialogues, update accuracy rose by .134 (95% interval .083 to .187, resampling dialogues). For joint goal accuracy, no difference found." |
   | Simulated against written scores | "A tracker trained on templates did worse on freer writing by the same author." Not "on real speech" |
   | Rules .467 | Only with the note that the same person wrote the rules afterwards. Never ranked against the trained model |
   | Carried errors | The split above |
   | E2, E3 | "In this model". No size for real callers |
   | E4 | Counts out of 8 wordings, with the restaurant's name taken from a **correct** state |

   Put a short "who wrote this data" box beside the first result, not only at the end. State that the simulator was repaired after two fits had been scored on the written set. The written set is therefore not a clean held-out test.
2. **Carried errors: use the slot-level split,** and say what part is built in. A state that is stored and never checked must carry its errors forward, so nobody should be surprised that they persist. What is measured is how much of the final score comes from this. Also give the baseline: joint accuracy per turn mixes this effect with dialogues ending at different lengths, since only 11 reach turn 5. Put the count beside each point.
3. **(1 − e)^t assumes** the same chance of a new error at every turn, independent of the others. State that, and do not fit it to the measured curve.
4. **Section 6.** In the core: write the line C = expected cost of the best move, where asking again costs 1 + C. Start at 0, show three rounds, then the settled value, checked by simulation. In a marked deeper part: rewards of +20 and −1, learning from about 10^5 dialogues, and the names of the planned reinforcement-learning lessons. Do not call the core part "reinforcement learning". Keep the four assumptions beside the table, and add that costs are counted in turns and W = 20 is chosen by us.
5. **E3 table: add the best possible cost for each real user** (.520, .841, .918, .918), so the reader sees the loss from tuning on the wrong user and not only the ranking.
6. **E4 is built to fail for joined history.** Every switch dialogue mentions another restaurant and vegetarian food first. Say this. Conclude "history can mislead a search", not "history fails". Leave out the untested reason why naming beats filtering.
7. **Section 9 must carry more weight.** Now the lesson gives sections 2 to 6 to the pipeline and one section to language models. To avoid reading as a tour of old parts:
   - Open section 2 with one sentence: a language model can now do several of these steps at once, and section 9 shows which; the state, the cost of a mistake and the check before booking remain either way.
   - In section 9 show the same turn 3 as a prompt, the model's proposed structured update, and the code check that catches one plausible wrong value. Mark the update as written by the author, not produced by a model.
   - Use dated evidence tied to the models tested: Laban et al. (May 2025) for instructions spread over turns; the 2026 simulator study; tau-bench. Heck 2023 and Li 2024 are early results and must be called that.
   - Laban's abstract gives a 39% average drop over six generation tasks and more than 200,000 **simulated** conversations. It does not give "15 models": that needs the paper. Report also its main finding, that most of the drop is unreliability rather than lost ability.
8. **Law and the court case.** I also got a refusal from both official sites.
   - **Air Canada and California SB 243:** drop them unless the author can read the decision and the statute from an official source. Do not try to get round a refusal, and do not use commentary as a substitute. The point stands without them: whoever runs the assistant should be ready to answer for what it says, offered as design advice and not as law.
   - **EU AI Act, Article 50(1) and (5):** the Commission's own page (ai-act-service-desk.ec.europa.eu/en/ai-act/article-50) can be cited for the duty to make people aware that they are dealing with an AI system, unless that is obvious, at the latest at the first interaction. That page gives **no application date**, and it carries amendment notes. Leave out "2 August 2026" unless Article 113 is read as amended. Keep "not legal advice".
9. **Sources marked †.** All must be read in the paper, at the figure used, before the page is written. Any left unread is dropped. There are about twenty, so choose first: section 8's timeline needs one source per mechanism, not a model size for each system. Cut the parameter counts.
10. **E5 (dull replies with GPT-2).** Drop it. Its script stopped with an error, and the cited result carries the point.
11. **Planned links.** This design is right about LLM-as-Judge, and Function Calling, Agent Evaluation and Agent Memory are correctly planned. Every ending link needs "(planned)" where it applies.
12. **Terms.** Added to nlpcv-terms.md. "Grounding" has two meanings here: use "common ground" for the first and "grounded answer" for the second, and never the bare word.

### Checked and sound

- The ladder: each question leads to the next, and tracking comes before confirmation for a good reason.
- Slot accuracy looking high because empty slots count as right is worked correctly (22/25 against 2/5).
- The labels I read are sensible, including "the second one" and "two have dropped out".
- No real person's conversation is used.

### Suggestions

- Write 12 more dialogues once all code is frozen, by someone other than the author, and report them separately. That would give one clean test for the system-turn result.
- Lab 1 could show carried and new errors with the same marks as the table.
