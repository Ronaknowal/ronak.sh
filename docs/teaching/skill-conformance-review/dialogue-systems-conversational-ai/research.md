# Dialogue Systems & Conversational AI: design record (stage 1)

Author design record, 23 December 2026. The design below was written before the lesson was built. Topic id `dialogue-systems-conversational-ai`, short name `dialogue-systems`, module `nlp-cv-multimodal`, section Language Tasks, port 7311, build folder `dist-dialogue`. "Run" means executed on this machine (Python 3.12, CPU). Most papers were read through ar5iv with a tool that returns extracts, so a figure marked † must be re-read in the paper before it is printed. Practice answers are not in this file.

## Stage 2: what the design review changed

Resolved before the lesson was built, 23 December 2026. Where this section and the design below disagree, this section holds.

| Required change | What was done |
| --- | --- |
| 1. Allowed wording, box "who wrote this data" | Update accuracy +.134 (.083 to .187, dialogues resampled); joint goal accuracy: no difference found (+.044, -.036 to .127). Box stands before the first result and says that the simulator was repaired after two trackers had been scored on the written dialogues. The rules' score carries its note and is never ranked against the trained tracker. |
| 2. Inherited errors by slot | Recomputed in `booking.py` (`split_errors`): a slot error is carried if the same slot was wrong one turn earlier. Of 107 turns (right / only new / only carried / both): rules 50/18/35/4; seeds 38/21/38/10, 34/21/45/7, 32/22/45/8. Only-carried share of the wrong turns: 35/57, 38/69, 45/73, 45/75 = .61, .55, .62, .60. Same as the reviewer's. The page says that a stored state must carry errors. Counts stand under every point of the by-turn chart. |
| 3. (1-e)^t | Assumptions stated; not fitted to the measured curve. |
| 4. Section 6 | Core is one cost repeated until it settles, checked by 200,000 simulated bookings (.841 turns, 1.4% wrong). Rewards and learned policies are in a part marked deeper. Four assumptions and the choice W = 20 stated. |
| 5. Best possible cost | Added as a row and as a line in the third lab: .520, .841, .918, .918. |
| 6. Follow-up search | Stated as counts out of 8 wordings (6 after the switch), as a test built to be hard, with the name taken from a correct state. The public benchmark where history helps stands beside it. No reason is given why one use of the state would beat the other. |
| 7. Section 9 | Prompt, hand-written proposal, code check that stops a plausible wrong value, limits of the check, evidence with model and date. |
| 8. Law | Air Canada and California dropped. EU duty cited from the Commission's page. See the finding below. |
| 9. Sources | Each figure read in the paper's text; list below. Everything else dropped. |
| 10. GPT-2 test | Dropped. The dull-reply drawing uses invented numbers and says so. |
| 11. Planned links | Checked against lesson-manifest.json by `checks.py`. |
| 12. Common ground / grounded answer | Used in these two senses only. |

**Start date of the EU duty (evidence for stating it).** The review asked for no date unless an official source confirms it. The Commission's AI Act Service Desk page for Article 113 (consolidated text as of 27 July 2026, https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113) says the regulation applies from 2 August 2026, and its list of exceptions does not contain Article 50 or its chapter. Article 111(4) gives extra time only for Article 50(2). So the lesson says that Article 50(1) has applied since 2 August 2026, cites the page and adds that this is not legal advice.

**Suggestion not followed.** Twelve further dialogues by an independent author would give a clean test. Nobody else was available; the lesson names the limit.

**Sources read at the figure used (paper text unless noted).** Li 2016 (0.45%, 32%); Lowe 2015 (930,000); Dinan 2018 (18,430 training dialogues; 22,311 in all); Eric 2019 (over 32% of labels, 40% of turns, 48.6 to 45.6); Wu 2019 (48.62, 96.92); Vakulenko 2020 table 3 (.131; with words picked from earlier turns by rarity .199 to .223; .265; .315); Heck 2023 (31.5, near 60, 56.44); Li 2024 (38.71, 62.59); Laban 2025 (39%, aptitude 16%, unreliability 112%, 15 models, over 200,000 conversations); Yao 2024 (61.2, pass^8 under 25); Zhou 2026 v2 (451, 165, 31; 29.0/1.0; 15.3/49.0; 63.6/77.8; 70.6; 33); Sharma 2023 (32% to 86%); Liu 2016; Adiwardana 2020 (79, 86); Young 2013 (about 10^5 dialogues; +20, -1); Walker 1997; Rufus-Air report 2026 appendix G (57.0, 80.7); Jurafsky and Martin draft of 19 August 2026, conversation chapter and appendix K (also for ELIZA and GUS); Dingemanse 2015 (article page); OpenAI 30 November 2022 (page); Gao 2019 (abstract page only, for further reading).

**Dropped:** LaMDA, BlenderBot, DialoGPT, Persona-Chat, deep reinforcement learning papers, SGD, Hudecek, Air Canada, SB 243, SB 1001, the neural tracker.

**Code.** `public/learn-code/dialogue-systems/`. The programs there print the stage 1 numbers; page numbers are compared with their outputs by `checks.py`.

## Blueprint (drafted here; the catalogue has none)

- **Summary:** build a system that keeps track of a conversation: what has been asked for, what is still uncertain, what to say or do next, where its facts come from, and when to pass the person to someone else.
- **Level:** intermediate. **Depth:** core.
- **Prerequisites (exact catalogue titles):** Probability Distributions & Bayes' Theorem; Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE); Causal Language Modeling (Next-Token Prediction); Retrieval-Augmented Generation (RAG). All published. Decision theory, hidden Markov models and calibration are linked where used, and the sentence needed is taught here.
- **Outcomes:** (1) say what a turn inherits from earlier turns; (2) trace one booking through understanding, state, policy and response; (3) compute update accuracy, slot accuracy and joint goal accuracy, and separate new errors from inherited ones; (4) choose between accepting, confirming and asking again from a belief and costs; (5) read a policy as a sequential decision and check it against a different user; (6) turn a follow-up question into a search that names its subject; (7) say what a language model replaces and what stays in code; (8) evaluate whole conversations and test a user simulator; (9) write a disclosure and a handover that carries the state.
- **Visual:** one booking as a grid, turns by slots, with an error staying in its column. **Practice task:** audit a booking assistant's logs. **Success:** scores, inherited errors, policy and handover reproduced.
- **Misconceptions:** placed in the table below.
- **Review focus:** which joint goal accuracy a paper reports; dated claims about models and law; two meanings of "grounding"; what simulated users can show.

## Scope and overlap decisions

| Neighbour | It owns | Here |
| --- | --- | --- |
| Retrieval-Augmented Generation (RAG), published | chunking, retrieval, groundedness, citation checks | Link. New here: the question sent to search must be rebuilt from the conversation |
| Decision Theory, Risk & Cost-Sensitive Decisions, published | thresholds from costs, value of information | Link. New: the cost of asking again depends on what happens afterwards |
| Hidden Markov Models (HMM), published | filtering | One worked two-hearing update, then link |
| Calibration & Conformal Prediction, published | calibration | One sentence: the policy needs confidences that mean what they say |
| Guardrails; Structured Output & Constrained Decoding, published | filters, tool gates, schema-valid output | Link. Here: schema-valid is not the same as what the user meant |
| Agent Workflow Frameworks, published | run state, autonomy limits | Link |
| RLHF; Supervised Fine-Tuning (SFT), published | preference training, chat roles | Link |
| Function Calling & Tool Use; Prompt Design Fundamentals; Agent Memory Architectures; Agent Evaluation & Benchmarks, planned | those topics | "(planned)", no anchor |
| Reinforcement Learning module, planned | MDPs, Bellman equations, value iteration | **No general reinforcement-learning lesson is published** (only RLHF and RLVR). Teach one small value iteration in place; name the planned lessons without links to sections |
| Designing for Conversational AI & Chatbots; Human-Agent Interaction Design, planned | product and interaction design | Different goal: here the mechanism, the cost and the measurement |
| Question Answering; Machine Translation; Syntactic Parsing & Coreference; Text Classification, NER; Speech Recognition, planned | spans, BLEU, coreference, span scoring, ASR | One sentence each, "(planned)" |
| LLM-as-Judge and other judge lessons | judging | Files exist but the ids are **not in the lesson manifest, so they are planned**. The Question Answering record calls the first one published; that needs correcting there |

Checked: no published lesson teaches dialogue state, joint goal accuracy, confirmation or user simulators. The ownership row in the brief is right.

## Running example

An invented booking line for four invented restaurants (Copper Lantern, Olive Gate, Fennel Yard, Saffron House) in an unnamed invented town. Slots: people, day, time, area, food. Not Port Ellery (Question Answering) and not Tarn Island (Summarization).

| Turn | System has just said | User says | State change |
| --- | --- | --- | --- |
| 1 | How can I help? | A table for four on Friday, somewhere by the river. | people 4, day Friday, area riverside |
| 2 | What time would you like? | Half seven. | time 19:30 |
| 3 | The Copper Lantern has a table for four at 19:30. Shall I book it? | Is it step-free? And there will be five of us now. | people 5, plus a question |
| 4 | Yes: a ramp at the door and no steps inside. It can seat five at 19:30. Book it? | Go ahead. | none; an action is approved |
| 5 | Booked for five on Friday at 19:30. | Can I bring the dog? | none; a question about the booked place |

Every later section returns to this table. "It" in turn 3 is reference, "five of us now" is a change, "go ahead" means nothing alone, and "half seven" is 19:30 in British use, which is a natural thing to confirm.

**Worked score (exact).** Suppose the tracker misses only the change to five in turn 3. Update accuracy is 4/5. Slot accuracy is 22/25 = 0.88. Joint goal accuracy is 2/5 = 0.40, because turns 3, 4 and 5 all hold the wrong number. If the user corrects it at turn 5: 23/25 and 3/5. The empty food slot counts as right five times, which is one reason slot accuracy looks high.

## Data, and what it cannot show

No dialogue corpus is on this machine and none may be downloaded.

1. **24 booking dialogues written by hand by the author** (107 turns, 119 slot changes, 7 turns with none), labelled before any tracker was run. They include corrections, indirect answers, "the last one then", "the second one".
2. **A simulator**: a random goal, sentence templates, about 10% self-corrections, about 20% confirmation turns.
3. **24 facts** about the four restaurants (6 kinds each) and 8 follow-up questions.

The page must say: one person wrote all three, so they show mechanisms and a gap between templates and freer writing. They cannot show how real callers speak, how often they correct a system, any accuracy to expect in service, or anything about speech, accents or other languages. No real person's conversation is used.

## Experiments (all run 23 December 2026, scripts in the session scratchpad folder `dialogue/`)

### E1. State tracking

Trackers read one turn and output the slots that change; the state is updated in code. *Rules* are patterns. *Trained* is one logistic regression per slot on words, pairs and triples from 250 simulated dialogues (about 1,170 turns). "With system turn" adds the system's last question as features. Test: 300 other simulated dialogues (1,404 turns) and the 24 written ones (107 turns). Three seeds, range shown.

| Tracker | Test | Update accuracy | Slot accuracy | Joint goal accuracy |
| --- | --- | --- | --- | --- |
| Never fills anything | written | .065 | .351 | .019 |
| Rules | simulated | .983 | .993 | .964 |
| Rules | written | .776 | .884 | .467 |
| Trained, user turn only | simulated | .798-.806 | .868-.879 | .521-.547 |
| Trained, user turn only | written | .551-.561 | .708-.721 | .271-.299 |
| Trained, with system turn | simulated | .836-.851 | .892-.902 | .570-.590 |
| Trained, with system turn | written | .673-.701 | .800-.811 | .299-.355 |

- **System turn, paired bootstrap over dialogues (95%).** Update accuracy: simulated +.041 [.027, .055], written +.134 [.083, .187]. Joint goal accuracy: simulated +.048 [.017, .080]; written +.044 [-.036, .127], so **no difference found** in joint accuracy on the written set.
- **Persistence.** Rules on the written set: 50 turns right, 18 newly wrong, 39 still wrong from before, none recovered. Joint accuracy by turn: .75, .58, .42, .32, then .09 (11 dialogues reach turn 5). Trained with system turn: 21-22 new, 48-53 inherited, 0-1 recovered.
- **Confidence.** For slots the trained tracker filled on the written set, mean confidence .77-.79 and accuracy .81-.85 (97-100 slots). Too few to call it calibrated.

**Must be disclosed.** (a) The rules were written after the written dialogues and by the same person, so .467 is flattering and "rules beat training" is not a fair claim; the trained model never saw them. (b) The simulator was repaired after a first run: it could try to confirm a booking with nothing in it, and its confirmation sentences were ungrammatical. The feature extractor changed from hashing to a vocabulary at the same time. Before the repair, two of the six fits had finished (user turn only, two seeds): .15 and .16 joint on the written set. The written set was not changed. (c) A small neural tracker (MiniLM) was started and stopped unfinished to free memory; it gave no result and is not planned.

### E2. Confirming, and policy as a decision problem (exact)

One slot. A hearing gives a belief p that the best guess is right: .99, .9, .7 or .4 with chances .45, .25, .15, .15. Costs in turns: a wrong booking W = 20; explicit confirmation 1, plus 2 to repair; implicit confirmation 0.2, plus 2 if the user notices (chance u) or W if not; asking again 1 plus the expected cost of starting over. Value iteration settles to 0.841 with u = .7.

| Belief | Accept | Implicit | Explicit | Ask again | Best |
| --- | --- | --- | --- | --- | --- |
| .99 | .20 | .27 | 1.02 | 1.84 | accept |
| .9 | 2.00 | .94 | 1.20 | 1.84 | implicit |
| .7 | 6.00 | 2.42 | 1.60 | 1.84 | explicit |
| .4 | 12.00 | 4.64 | 2.20 | 1.84 | ask again |

The four tiers in Jurafsky and Martin come out of the costs. Cut-offs at u = .7: .579, .852, .984. One rule for everything costs more: always accept 3.29, always implicit 1.417, always explicit 1.329. A separate 200,000-dialogue simulation of the tiered policy gives 0.8409 and 1.4% wrong bookings.

Assumptions to print: beliefs are true, a second hearing is independent of the first, a user always answers an explicit question correctly, one slot. All four are kinder than reality.

### E3. A policy tuned on the wrong user (exact, same model)

| Policy tuned for a user who notices | cost when users notice 1.0 | .7 | .5 | .3 |
| --- | --- | --- | --- | --- |
| every time (u = 1) | **.520** | 1.384 | 1.960 | 2.536 |
| .9 | .541 | .986 | 1.282 | 1.579 |
| .7 | .682 | **.841** | .947 | 1.053 |
| .5 or .3 | .918 | .918 | **.918** | **.918** |

The policy that looks best with a perfectly attentive simulator is the worst for users who notice 70% of mistakes or fewer. Always-implicit and always-explicit swap places at u = .73. This is a model of the danger, not evidence of its size; the size comes from the published studies below.

### E4. Follow-up questions and retrieval (MiniLM-L6, 24 facts)

"Right" is the right fact about the right restaurant, first result. Same 8 question wordings for each restaurant, so the independent unit is 8 wordings, not 32 rows.

| Search text | One restaurant discussed (32) | After switching restaurant (24, 6 wordings) |
| --- | --- | --- |
| Last turn only | 7 | 5 |
| Whole history joined | 11 | 0 |
| Restaurant name from state + last turn | 27 | 21 |
| Last turn, searching only that restaurant's facts | 25 | 17 |

The last turn alone finds the right *kind* of fact 28 of 32 times but usually for the wrong restaurant. Joined history found the wrong fact every time after a switch. Why naming beats filtering is untested; say so or leave it out.

### E5. Dull replies with GPT-2 (not run, optional)

Rescore 12 candidate replies to 8 openings by log p(r|c) - λ log p(r). The lesson does not rest on it: the published result (Li et al.) carries the point. The script exists; two attempts were stopped because the machine was short of memory and the queue was about 60 jobs long. Run it in stage 2 if a slot is free; otherwise the section uses the published figures and says so.

## Reading order (concept ladder)

Each step: needs; adds; question that leads on.

1. **A conversation is not a list of questions.** Needs nothing. The booking table; hide all but the last turn and "Go ahead" is empty. Adds turn, context, reference, repair, common ground, and explicit warning that "grounding" has a second meaning in section 7. Repair is ordinary: about once every 1.4 minutes across 12 languages. → *What must a machine keep between turns?*
2. **One booking through the loop.** Adds understanding (act, slots, values), state, policy, response, and the database call. Trace turn 3 in full, since it carries a question and a change. Defines dialogue act, slot, state as everything so far. → *How does one turn become a change to the state?*
3. **Reading a turn with the turn before it.** Adds the update form of tracking, with keep / fill / no preference; "Eight" after two different questions; E1's system-turn comparison. → *How good is a tracker, over a whole conversation?*
4. **One early mistake, counted at every later turn.** Adds update, slot and joint goal accuracy on the worked example, then e as the chance of a new error: with no repair, joint accuracy at turn t is (1-e)^t; e = .05 gives .663 at turn 8 and .799 on average over eight. With a repair chance r per turn it settles at r/(r+e). Then E1's inherited errors; re-reading the whole conversation as the other design, with its cost; labels are noisy too (MultiWOZ 2.1). **Lab 1.** → *How could the system find out it is wrong?*
5. **Confirm, ask again, or go ahead.** Adds belief; two noisy hearings of "five" or "nine" (.6/.4, then .7/.3, gives .78 for five); explicit and implicit confirmation; rejection; the E2 cost table; what to do after two failures. **Lab 2.** → *Asking again has a price that depends on the next answer. How is that worked out?*
6. **Policy as a decision over several turns.** Adds state, action, cost and expected remaining cost C, computed by repeating one line until it settles (0, then upward to .841). The usual reward in the literature: about +20 for success, -1 a turn. Why learning it from people is slow (about 10^5 dialogues) and leads to simulated users, picked up in section 10. General reinforcement learning named as planned. → *The state is right and the next move is an answer. Where do the facts come from?*
7. **Answers from a knowledge source.** Second meaning of grounding. Adds rewriting the follow-up from state, E4, refusing when no fact is found, and responsibility for a wrong answer (Moffatt v. Air Canada). RAG linked for the rest. → *What about conversation with no form to fill?*
8. **Open conversation, 1966 to now.** Dated line with one mechanism per step: ELIZA 1966 rules; retrieval of a reply (Ubuntu 2015); generation 2015 and its dull replies, with mutual-information reranking; persona and knowledge 2018; DialoGPT 2019; Meena and BlenderBot 2020; LaMDA 2022; ChatGPT 30 November 2022. GUS 1977 sits in section 2. → *Does one large model replace the loop?*
9. **What a language model changes and what it leaves.** Same booking: the model proposes a state update as a structured call; code checks values, availability and approval before booking. Table of parts replaced, kept, new. Published limits, dated and tied to the models tested: joint accuracy, instructions spread over turns, giving way when challenged. Not run here: no suitable chat model is on this machine. → *How would we know the whole conversation worked?*
10. **Scoring turns and scoring conversations.** Adds turn measures against Inform, Success, cost, PARADISE and pass^k; reference overlap fails for open replies; a correct database row can hide a missing confirmation. Then user simulators: E3, then studies with people. **Lab 3.** → *What must hold even when the score is good?*
11. **Saying it is a machine, and handing over.** Disclosure (law, dated, by place), privacy of transcripts, crisis and out-of-scope requests, triggers for handover, and the handover note: state, what was confirmed, what was tried, the user's words. A handover that loses the state makes the person start again. → practice.
12. **Practice and ending.** Returns to "Go ahead": what now stands behind it.

### Misconceptions placed

| Belief | Met in |
| --- | --- |
| The last message is the question | 1, 7 |
| 90% slot accuracy means nine of ten bookings are right | 4 |
| Falling joint accuracy means later turns are harder | 4 |
| Confirming everything is the safe choice | 5 |
| Add the whole history and search will sort it out | 7 |
| Valid JSON means the state is right | 9 |
| A high score with simulated users means people will be served | 10 |
| Handover is failure | 11 |

## Drawings

Colour contract: user turns one colour, system turns a second, stored state a third, error a fourth with a mark as well as colour. Same everywhere.

| # | Section | Drawing | Must let the reader see |
| --- | --- | --- | --- |
| 1 | 1 | The five turns as a strip, with threads from "it", "five of us now", "go ahead" back to their sources | which words hang on earlier turns |
| 2 | 2 | Turn 3 passing through the loop, with real contents at each stage | one utterance giving two results |
| 3 | 4 | Turn by slot grid, true and tracked, error staying down the column | one mistake, three wrong rows |
| 4 | 5 | Cost against belief: four lines, lowest one marked | tiers are where lines cross |
| 5 | 7 | Follow-up question landing among 24 facts under two search texts (measured ranks) | right kind, wrong restaurant |
| 6 | 8 | Dated line of replies chosen, generated, and grounded | what each step added |
| 7 | 9 | The loop again with replaced, kept and new parts | the check before booking stays in code |
| 8 | 11 | Handover note filled from the state grid | what the person receives |

## Labs (exact models computed in the page, controls directly under the drawing, no prediction gates)

1. **Where did the error come from?** Question: how much does one mistake cost by the end? Grid of 5 slots by up to 8 turns. Controls: turn of the mistake, slot, turn of the repair or none, conversation length. Shows update, slot and joint accuracy, new against inherited.
2. **When is it worth asking?** Question: which move is cheapest at this belief? Drawing 4 made live. Controls: cost of a wrong booking W, chance the user notices u, belief marker. Shows four costs, cut-offs, C. Known behaviour to explain: at W = 2 confirming is never worth it; at u = 1 explicit confirmation disappears.
3. **Tuned on one user, used by another.** Question: does the winner in simulation still win? Controls: u of the simulated user, u of the real user. Shows both policies' costs against real u and the gap.

Labs 2 and 3 share one model on purpose; lab 3 changes only who the user is.

## Programmes

| # | Section | Data | Expected time |
| --- | --- | --- | --- |
| 1 | 4 | Worked booking: state update and three scores, standard library | under 1 s |
| 2 | 3-4 | Simulator, 24 written dialogues, one trained tracker with and without the system turn, scikit-learn | about 20 s for one seed; all six fits took 58 s on a busy machine |
| 3 | 5-6, 10 | Value iteration, tiers, check by simulation, tuned-on-u table, standard library | a few seconds |
| 4 | 7 | 24 facts, four search texts, MiniLM from the local cache | about 20 s |

## Practice (contexts only)

A clinic appointment line, with new numbers throughout: read a log and separate new errors from inherited ones; score it three ways; pick a move from a different cost table; rewrite two follow-up questions, one after a change of subject; judge a claim made from simulated users; write a handover note; choose what must stay in code when a language model is added. Stage 2 must check that no lab setting, programme output or caption gives an answer.

## Terms and symbols introduced

Turn; dialogue act; slot; dialogue state; update accuracy; slot accuracy; joint goal accuracy (JGA); common ground; grounded response; repair; explicit and implicit confirmation; rejection; belief; policy; user simulator; Inform; Success; pass^k; handover.

- t turn, T turns in the dialogue; e chance of a new state error in a turn; r chance a wrong state is repaired in a turn.
- p belief that the best guess is right; u chance the user notices a wrong implicit confirmation; W cost of a wrong booking in turns; C expected remaining cost.
- λ weight on log p(reply) in mutual-information reranking.
- Avoided: V (vocabulary), n (rows), m, k, τ, d. In pass^k, k is the number of repeated runs; restate it there because k is noise words in Word Embeddings. u and W are image letters in vision lessons, which does not clash inside the text lessons.

## Opening bridge and endings

Opening from Retrieval-Augmented Generation (RAG): that lesson answers a question that arrives complete; here the question is spread over several turns. Ending links: Agent Workflow Frameworks, Guardrails, RLHF (published); Function Calling & Tool Use, Agent Evaluation & Benchmarks, Speech Recognition (ASR) (planned).

## Coverage against standard treatments

Jurafsky and Martin's frame-based dialogue appendix and conversation chapter: frames, acts, tracking, confirmation, policy, evaluation, common ground covered; the information-state derivation, voice prosody and turn-taking timing left out. Gao, Galley and Li: task-oriented, question answering and chat covered at concept level; end-to-end training of the pipeline is linked, not derived. Added beyond both: inherited-error counting, rewriting from state, tests of simulators against people, disclosure and handover.

## Claim ledger (all accessed 23 December 2026)

| Claim | Source | Read |
| --- | --- | --- |
| Frames, slots, GUS 1977, acts, slot error rate, explicit/implicit confirmation, rejection, four confidence tiers; state is the whole frame so far | Jurafsky & Martin, SLP3 draft 19 Aug 2026, appendix K | PDF text |
| Common ground, presentation and acceptance (Clark & Schaefer 1989), side sequences, initiative | same, chapter 26 | PDF text |
| Repair about once per 1.4 min; 12 languages, 48.5 h, 2,053 cases | Dingemanse et al. 2015, PLOS ONE 0136100 | extract † |
| MultiWOZ: 10,438 dialogues, 7 domains, Inform, Success | 1810.00278 | extract † |
| MultiWOZ 2.1 changed over 32% of state annotations across 40% of turns; TRADE 48.6 → 45.6 | 1907.01669 | extract † |
| TRADE: 48.62% joint against 96.92% slot accuracy; pointer / none / don't care gate | 1905.08743 | extract † |
| Scores on MultiWOZ not comparable across papers; 174 of 1,000 test goals overlap | 2106.05555 | extract † |
| Reward +20 / -20 / -1 a turn; belief state; simulator overfitting | Gao, Galley & Li, 1809.08267 | extract † |
| About 10^5 dialogues to optimise a policy; policies exploit simulator inconsistencies and can do poorly with people | Young et al. 2013, Proc. IEEE 101(5) | PDF text searched |
| PARADISE: performance = α N(κ) - Σ w_i N(c_i), weights from user satisfaction | Walker et al. 1997, P97-1035 | PDF text |
| Rewriting follow-ups: NDCG@3 .131 original, .265 model rewrite, .315 human rewrite (BM25) | Vakulenko et al. 2020, 2004.14652 | extract † |
| ELIZA: keywords and reassembly rules; the speaker supplies the understanding | Weizenbaum 1966, transcription | page |
| Four generic replies = 32% of output; reranking by mutual information | Li et al., 1510.03055 | extract † |
| Reinforcement learning with self-talk: simulated length 2.68 → 4.48 turns | 1606.01541 | extract † |
| Ubuntu corpus 930k dialogues; Persona-Chat 162,064 utterances; Wizard of Wikipedia about 22k dialogues | 1506.08909; 1801.07243; 1811.01241 | extracts † |
| DialoGPT 147M Reddit instances; Meena 2.6B, SSA 79% against 86% human; BlenderBot contradictions and 128-token history; LaMDA up to 137B | 1911.00536; 2001.09977; 2004.13637; 2201.08239 | extracts † |
| BLEU-type overlap: weak on Twitter, none on Ubuntu | Liu et al. 2016, 1603.08023 | extract † |
| ChatGPT launch; its own note that it usually guesses rather than asks a clarifying question | OpenAI post, 30 Nov 2022 | page |
| ChatGPT state tracking: 31.5% joint **over all domains**; 56.44% is the per-domain average | Heck et al. 2023, 2306.01386 | extract † |
| Tracking as function calls: GPT-4 38.71 overall, 62.59 per domain | Li et al. 2024, 2402.10466 | extract † |
| Success with correct state given .68 against .82 supervised | Hudeček & Dušek 2023, 2304.06556 | extract † |
| Instructions spread over turns: average -39%, 15 models, simulated users | Laban et al. 2025, 2505.06120 | extract † |
| Changing a first answer when challenged: 32% (GPT-4) to 86% (Claude 1.3), 2023 models | Sharma et al. 2023, 2310.13548 | extract † |
| τ-bench: final database match; retail 61.2% for one run, under 25% for eight in a row (gpt-4o) | Yao et al. 2024, 2406.12045 | extract † |
| Changing only the simulator moved τ²-bench retail 57.0 → 80.7 for one model; order of models steadier | Rufus-Air report, 2609.29421, appendix G | PDF text |
| τ-bench 2.0 English scores are not comparable with 1.x | sierra-research/tau2-bench README | page |
| 451 people against 31 simulators: ≤3-word turns 29.0% of human turns, 1.0% of GPT-4o's; success 63.6% with people, up to 77.8% simulated | Zhou et al. 2026, 2603.11245 | extract † |
| EU AI Act Article 50(1), (5): tell people they are dealing with an AI unless obvious; applies from 2 Aug 2026 | artificialintelligenceact.eu; Goodwin alert Aug 2026 | page; Official Journal text not read |
| California SB 243 covers companion chatbots, not customer service bots | Skadden summary | secondary only |
| Moffatt v. Air Canada, 2024 BCCRT 149: airline responsible for what its chatbot said; damages $650.88 | Sookman commentary, search extracts | secondary; decision text refused (403) |

**Not studied or not usable:** SB 1001 (unverified, leave out). No source found gives a general rate at which people notice implicit confirmation errors, so u is always an assumption. State law by place and date, and tell the reader it is not legal advice.

## Further learning (chosen)

Jurafsky & Martin appendix K; Gao, Galley & Li survey; Young et al. 2013; Zhou et al. 2026 on simulators; Laban et al. 2025, *Lost in Multi-Turn Conversation*.

## Open points for the reviewer

1. Should the page carry one trained tracker as well as rules? I say yes: it shows the system-turn effect with a model that never saw the written dialogues.
2. Section 6 teaches a small value iteration because no reinforcement-learning lesson is published. Shorten it once one is.
3. The law and the court case rest partly on secondary sources. Try the official texts again in stage 2, or word them as reported.
4. The Question Answering record should stop calling LLM-as-Judge published.
