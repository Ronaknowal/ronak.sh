# Any-to-Any Models (Unified Multimodal Generation): review record

## Author record

Revision 1, new lesson, 24 December 2026. Written by the author of the lesson; not an independent review. The answers to the 13 required design changes stand at the top of `research.md`, the source ledger at its end.

**Built.** Eight sections, eight practice tasks with hints and solutions, eleven drawings, three labs, six programs, six saved answer files.

**Trainings.** Six on the processor, plan hash 3ef30bbcc302, logs beside this file. Settings were frozen before the first. The 100-step timing (`timing.txt`) was noisy: 0.132 to 0.177 s a step at 4, 2 and 1 threads, twice each. The rule was the fastest single time, 4 threads, 79 minutes for six runs; at the mean of the two times it would have been about 95. The actual trainings took 7 to 10 minutes each, 49 minutes together; three of them were saved and resumed once. The 90% rule on the checking notices was met by every run (100% in all four directions), so nothing was trained again.

**Results against the readings fixed before scoring** (board to horn, runs 0 and 1)

| Reading | Result |
| --- | --- |
| Words only, through words | 50.0 and 50.0: the limit from arithmetic |
| Words only, asked directly | 0 and 0, not readable: codes of the wrong kind |
| Null arm, detour | 100 and 100: the network is strong enough |
| Null arm, asked directly | 0 and 0: the failure comes from the untrained direction |
| Direct pairs, asked directly | 0 and 23.2 [2, 47]; horn to board 24.1 [6, 46] and 46.9 [22, 73]. Not above 50: the cure was **not** shown for whole answers. The level alone was right in every answer that had low or high right |
| Raw words against fixed words | 45.8 to 51.9 against 50.0: small differences, only the fixed form is used on the page |
| One run against separate calls | same level 98 to 100% against 49 to 51% where both fit, but the second output fits the request less often |
| Strays | none in trained directions; whole answers of the wrong kind in untrained ones, which the allowed list does not make right |

**After the results** (marked so on the page): share of direct answers that name one of the eight combinations of the direct pairs (95.8 and 54.9% from board to horn; 68.0 and 13.8% from horn to board, not on the page), and a calculated mixture of both routes. `what_it_wrote.py` read the words written into a horn or board block by the words-only and null networks: 39 to 92% were a correct line about the input (192 inputs each; needs the weights, which are not published). The page says only "often a correct line".

**Built in, and said so:** the gap in the words, the 50%, the half for separate calls, the split into whole combinations.

**Limits**

- No published any-to-any model was run. No claim about how a horn call sounds; nobody listened.
- Intervals cover the 12 test combinations, not the difference between trainings; there are only two trainings of each kind.
- One number of direct pairs, one share in the mix. The network has 109,416 weights.
- One network was not compared with two separately trained ones.
- "Not stated" covers the maker's pages named in the table. The search for a current single model with words, pictures and sound as outputs is no proof.

**Page checks** (`page-check.cjs`, `sound-check.cjs`; Edge, fast build)

- 390/16, 390/32, 768/32 and 1280/16: no label outside its drawing, no two labels on each other, no page overflow, no console message; smallest label 14.4 px. The checker reports a line behind each numbered circle of the arrow drawings; that is intended, the circles are filled. Long program lines scroll inside their boxes.
- Lab states: 217 at 390/32 (every place of lab 1, 27 settings of lab 2, all 64 of lab 3), 117 at 768/32 (every fifth place of lab 1). After that only the marks of the result drawing were moved and one sentence was added; 390/16 and 390/32 were run again, 768/32 and 1280/16 were not.
- Sound: one call at a time; with no sound device interface, an error and a refusal, both buttons print the plain line.
- All five programs with a stored output give it again, byte for byte apart from line ends. The page's harbour agrees with `harbour.py` on all 576 forms. Practice numbers: `check_practice.py`.
- `npm run check:content` passes. The full site build was not run.


**Coordinator, 24 December, before closure round 1:** plain bullet lists got 1.2em of left padding (stylesheet only).


## Closure (round 1)

Verdict: NOT ACCEPTED. Independent reviewer, 24 December 2026; own fast build of the final files, own scripts, saved answers recomputed.
Line numbers without a file name are in `src/learn/data/topics/any-to-any.jsx`.

The world, the split, the two limits and every printed number are sound. Four defects block. All are in the text; none needs a new training.

### Blocking

1. **The price of "one run" is explained by a cause that the saved answers contradict (line 336).** The text: "This fits what we saw in section 5: with a board in view, the network
   falls back on the few combinations of its direct pairs". I looked at the wrong but readable second outputs, and at which combination of gate, state and ships they name:

   | Second output | Wrong combinations | One of the 8 from the direct pairs | Expected if one detail is changed at random |
   | --- | --- | --- | --- |
   | horn after board, run 0 | 329 | 17.6% | 18.4% |
   | horn after board, run 1 | 189 | 38.6% | 19.3% |
   | board after horn, run 0 | 34 | 47.1% | 20.2% |
   | board after horn, run 1 | 133 | 9.8% | 15.4% |

   In the case with the largest price (99.8 to 61.1%) the share is what chance gives. Most wrong horn calls there name one of the *other* 22 training combinations (74.5%), usually with
   a wrong state or a wrong number of ships.
   Fix: drop the cause. For example: "Why it falls we do not know. We looked afterwards: the wrong horn calls name one of the eight combinations of the direct pairs in 18% and 39% of
   cases; changing one detail at random would give about 19%. So the explanation of section 5 does not carry over." If the figures are printed, add them to `read_answers.py`, marked as looked up afterwards.
2. **Section 5 says more than two trainings show, and leaves out the half that does not fit (lines 197, 209, 210, 377).**
   - Line 210 gives 96% and 55% (board to horn) and concludes that the network "had partly learned those few examples by heart". The other direction, 68.0% and 13.8%, stands only in the
     output block; the author record says "not on the page". 13.8% is no sign of learning by heart (32% of the wrong answers). Give all four and say "in three of four cases", or limit the sentence to board to horn.
   - Line 209: "We had hoped that they would push the direct route above 50%. They did not." For horn to board, run 1 has 46.9% with the interval 22 to 73. The reading fixed beforehand
     calls a difference inside the interval "not settled". Print that interval ([6, 46] and [22, 73]) and say so.
   - Line 197 says what the intervals draw, but not that they leave out the difference between trainings. Only `data-provenance.md` says it. Here that difference is as large as the result (0 against 23.2%, 24.1 against 46.9%).
     One sentence on the page: "They do not cover a new training; for that, compare the two runs."
   - Line 377: "Eight combinations were not enough in our harbour" becomes "in our two trainings".
3. **The simplest repair is missing, and the text offers a false choice (line 337).** "Which is better depends on the harm: two fitting outputs with different levels, or a horn call with the wrong number of
   ships." There is a third way: settle the open detail in the request first ("water 3" instead of "high"), then make two separate calls. The lesson's own data show it: in the
   training with four water words, words to board and words to horn were both right in 100% of the test notices, level included, in both runs, so the two outputs agree. (Likeliest codes, not drawn ones; another training. Say so.)
   This is also the honest answer to the opening question "would one model that makes both have avoided it?". Fix: two or three sentences after line 336, and the choice of line 337 reworded. Naming "make the
   second output from the first" as the other simple way, with section 5's result, would complete it.
4. **NExT-GPT is described wrongly (line 74).** "a few *vectors* that the generator was taught to accept, as in NExT-GPT". In that paper the picture, sound and video generators stay frozen. What
   is trained is a small output projection that turns the language model's signal tokens into the form the generator already accepts. Fix: "a few vectors, turned by a small trained part into the form that the
   finished generator already accepts". The check at line 94 (a generator trained further) may stay as an invented case.

### Minor (same round)

1. Line 64: "A set in which a picture stands beside its matching sound is rarer." No source, and videos are such sets in great number; line 187 itself names them. Say "a still picture with a matching piece of music", or name video here as the exception.
2. Line 358 prints 0.9 × 0.9 = 81%, which is the first calculation of practice 6. Use other numbers, such as 0.9 × 0.8 = 72%. The check at line 350 also gives the last third of practice 6 (ask for the shared mistakes); another question would be better.
3. Line 208: "That habit was stronger than the opening mark" is a reading. The saved shares support the habit (after a board, 100% for opening words). Add that this is a property of our training: after a board the mark was always the same, so
   nothing taught the network to heed it. "wrote words into it": in words-only run 1, 13% of the horn blocks were closed empty. "often a correct line" rests on 39 to 92% in a check whose program and
   weights are not published: give the range.
4. Line 375: the search was for a model "on sale by its maker". Add that open models which write all three exist: rows 3 and 4 of the table, and Ming-flash-omni 2.0 (11 February 2026, MIT licence, model card: text, picture and sound out).
   Alibaba's documentation also lists a later Qwen3.8-Omni-Flash with words out only; its realtime version adds sound. The heading's date invites the question.
5. Horn drawing (`AaFigures.jsx`, `Horn`): two notes of the same height touch. For the south gate (rows 3 and 4 of the four cases, and the lab of section 6) and for "wait", the drawing shows one long bar where the text says "two notes". The played call has separate notes. Leave a gap except in the last note.
6. Line 173: the survey's sentence is about benefits *across* kinds. The same page says that tasks *within* one kind can help each other and cites MetaMorph. Add half a sentence.
7. Line 174: BAGEL has a stage before these three, with captions only and no plain text. "Stays at 5% in the last three stages".
8. FollowLab: the request (north, open, one ship, water low) is nowhere in the lab, though the text argues with "low". Print it.
9. The output prints 0.0 for "nearest example, twice". No test combination is in the pool, so this rule cannot score: say so beside the output.
10. The timing rule is in the author record only (fastest single time, though the two times disagreed). It changes no result; one line in the README would do.
11. Line 336 names only the falling horn call. The board falls too, 98.6 to 84.4% and 97.5 to 69.0%.

### Checked and sound

- **All 28 hashes** match; every source is older than my build; no unlisted file in the program folder.
- **Every value of the result tables**, own code: readable, words' part, level, all four, both directions, both routes, raw and fixed words, allowed list; the 12 rows on two answers;
  trained directions; intervals over 12 combinations within 1 point. 960 answers each, 48 notices.
- **Held-out combinations** occur in no training, checking or direct pair, in any direction.
- **Both limits derived:** words give the same line for levels 1 and 2 (3 and 4), so one answer is right for one of two equally common notices: 50%, the interval has no width, and the page calls it built in. With four words the line fixes the level: 100%.
  4 of the 24 ways to match columns and lengths remain. The clerk's paragraph makes the ceiling clear before any result.
- **Untrained direction:** place and block tables are used, so a horn block after a board meets no unknown position. Failure is not certain by construction, only made likely (minor 3). Scope is stated at line 212.
- **One run against separate calls:** same model, same lines, same first outputs, same sampling: fair.
- **Rules without a network:** rerun, same output. The told table is the ceiling, and I found no better simple rule and no giveaway: levels are balanced and "more water, longer note" is right in one half only.
- **Hand numbers:** arrows 6/4, 12/6, 20/8; codes and loss shares; softmax; clean blocks; places 41, 51 and 63 of the trace (run 0, first answer, equal to the saved shares within 0.000001). All right.
- **JavaScript against Python:** 576 forms of the page read back by `harbour.py`: none wrong. All five printed outputs equal their files, and my runs gave the same text.
- **Labs:** 460 states at 390/32 (all of labs 1 and 3, all 270 of lab 2) against my own rules, 110 at 768/32, 104 at 1280/16: none wrong, no label cut. Largest distance from a control to anything it changes:
  627 of 844 px (390/32), 792 of 1,024 (768/32), 396 of 900 (1280/16). Keyboard: every control can be focused; slider and button tested.
- **Sound:** one call at a time, also with two clicks in the same instant; the plain line at both buttons with the interface missing, throwing, silent and refusing. No claim about how anything sounds.
- **Page at 390/32, 390/16, 768/32, 1280/16:** no sideways scroll, no page error, smallest label 14.4 px, no green, all table rows shown, no empty heading, output line breaks kept, bullets whole. The opening story is plain text.
- **All drawings, labs and tables looked at** at 390/32 and 1280/16; every hue has a second cue.
- **Sources** opened by me: Transfusion (tables 4, 5), MetaMorph (5), Janus (5), Chameleon (11, 12, alpha, masking), Qwen3-Omni (16), BAGEL (3), AR-Omni, AnyGPT, NExT-GPT, CoDi (10), XTC-Bench v2, VGUBench, GapEval, Dynin-Omni, LongCat-Next, Qwen3.5-Omni, the ACL survey,
  the GPT-4o card, both Gemini Omni cards and the launch post. Numbers right; wording as in blocking 4 and minors 4, 6, 7.
- **Practices** all solved: 20/8/12, then 10/10; 3.6, 37.1, 59.3% and 6.8; 1/3 and 56.7%; 81 and 36%; 4.9%. No tie and no second answer that the solutions exclude. The first sitting carries practices 1, 2, 4, 5 and 6, the second 3, 7 and 8.
- **Overlap:** Early Fusion hands over to this lesson and is not repeated. Links have no anchors and all are in the manifest; "(planned)" only for Vision-Language Models, which is not.

### Not checked

- No network was trained again, and the 39 to 92% was not recomputed: the weights are not in the folder.
- Unified-IO 2, Show-o and Emu3 are not named on the page. Zhao and others: title and date only. Most sources were read through a tool that answers questions about the page; CoDi and the survey as text.
- Lab states at 390/16. Sibling lessons were searched for shared wording, not read whole.

## Corrections (round 1)

By the author, 24 December 2026. Every finding was first checked against the saved answers or the source. All four blocking findings and all eleven minor ones are right; none was refused. No network was trained again.

**Blocking**

1. *Cause of the price.* Recomputed with own code: 329, 189, 34 and 133 wrong second outputs; 17.6, 38.6, 47.1 and 9.8% name one of the eight; 18.4, 19.3, 20.2 and 15.4% by chance. Equal to the reviewer's table. The cause is gone; the page says "Why, we do not know" and gives the four shares as looked up afterwards. `read_answers.py` prints them in a block of its own.
2. *Section 5.* All four shares stand on the page (96, 55, 68, 14%). Added: the shares among readable wrong answers (96, 72, 91, 32%) with chance (16 to 21%), because a right answer can never name one of the eight. Conclusion: strong in three of four cases. Both horn-to-board intervals are printed; run 1 (22 to 73) is called not settled. One sentence says that the intervals do not cover a new training. Section 7 now says "in our two trainings".
3. *Simplest repair.* Added after the price, with its data (four water words: words to board and words to horn right in 100% of 960 answers, both runs, level included; the two outputs agree in all) and its limits (another training, likeliest codes). The other simple way, second output from the first, stands beside it. The opening question is answered there in plain words; section 7 no longer calls its own conclusion the answer to the opening, and the readiness list has the new skill.
4. *NExT-GPT.* Read again in the paper (section 3, 4.2 and figure 2): only input and output projections are trained in this step, the diffusion models stay frozen. Reworded. The check with a generator trained further stays as an invented case.

**Minor.** 1 videos named as the exception. 2 the table now has 0.9 × 0.8 = 72%, and the check of section 6 asks another question (a sale on Saturday or Sunday), so practice 6 is not given away. 3 the reading is marked as ours, with the property of the training behind it; range 39 to 73% (board to horn, four networks), empty blocks 13 and 18% (128 and 177 of 960 in run 1), and a note that the weights are not published. 4 LongCat-Next, Dynin-Omni and Ming-flash-omni 2.0 named, with their model cards opened today (all three name the MIT licence); Qwen3.8-Omni-Flash and its realtime version from two pages of Alibaba's documentation. 5 notes are drawn apart; only the steps of the last note join. 6, 7 done; BAGEL's table read again (its first stage has captions only). 8 the lab prints its request. 9 said beside the output. 10 in the README. 11 both falls are given.

**Checked again on a fresh build.** Every changed passage and drawing was looked at at 390/32 and 1280/16. That showed one fault of the correction itself: in lab 1 the board touched the new request line. It was moved and looked at again. Lab sweeps on the final build: 217 states at 390/32 (all places of lab 1, all 64 states of lab 3), 117 at 768/32; no problem reported. 390/16 also run. The sound test was run on the build before the last move, which did not touch the sound. `check:content` passes. `read_answers.py` gives its stored output again. Not run: the full site build.

In the author record above, two remarks are out of date: the horn-to-board shares now stand on the page, and "often a correct line" is replaced by the range.

## Closure (round 2)

Independent reviewer, 24 December 2026, on a fresh build (port 7386, started 12:02:55; no lesson file changed after that). **ACCEPT.** No blocking defect is open, and the corrections caused none.

**The four blocking findings of round 1 are closed.**

1. *Price of one run.* The cause is gone; both falls stand there. Own code gives again 17.6 / 38.6% (horn after board) and 47.1 / 9.8% (board after horn), by chance 15.4 to 20.2%. "No common pattern" is right, and the passage is marked as looked at afterwards.
2. *Section 5.* Shares of all direct answers 96 / 55 / 68 / 14%, own code. Among readable answers with a wrong gate, state or number of ships: 95.8% of 960, 71.5% of 737, 91.2% of 716, 32.0% of 412; by chance 20.8, 18.7, 20.7, 15.6%. "Strongly in three of the four cases, in the fourth only a little" fits. The four right-answer shares (0, 23.2, 24.1, 46.9%) and their intervals agree. The intervals are said not to cover a new training.
3. *Repair.* Four water words: words to board and words to horn are right in 100% of the saved answers in both runs, level included. Both limits are stated. Opening, section 6, section 7 and the readiness list agree.
4. *NExT-GPT.* Paper opened again: signal tokens, trained output projection, all diffusion backbones frozen. The new wording is true.

**The eleven minor findings are closed.** Range "39 to 73%": the saved weights were asked again with own code and two other draws of 192 inputs. Board to horn gives 38.5 / 69.3 / 72.9 / 53.1% and 41.7 / 68.8 / 70.3 / 55.2%. So the page is right for the direction that it names. The "39 to 92%" of round 1 came from the author's earlier record, which mixed in horn to board (45 to 95% here). The page says why readers cannot repeat it. Model cards opened: LongCat-Next, Dynin-Omni and Ming-flash-omni 2.0 (11 February 2026) all write words, pictures and sound and name the MIT licence. Alibaba's pages: Qwen3.8-Omni-Flash text only, realtime version text and sound.

**Page.** Lab states against own rules: 460 at 390/32 (every place, every mix, all 64 states of lab 3), 110 at 768/32, 104 at 1280/16, 0 wrong. Largest distance from a control to anything it changes: 627 of 844, 792 of 1024, 396 of 900. Lab 1: request line, board and horn do not touch (looked at at places 1, 26, 51, 63). Two ships are two separate notes; the south gate too. Sound: one call at a time, also with two instant clicks; the plain line in all four failure modes. No sideways scroll, no green, smallest label 14.4 px, bullets whole, all table rows present, no console error at four sizes. Five printed outputs equal their files; `read_answers.py` run again gives the same text. 28 ledger hashes match (before this section was added). Practice 6 and the new check solved again; no answer is given away.

**Minor, not blocking.**

- `any-to-any.jsx`, paragraph "After seeing this" (section 5): the page changes to "among the readable wrong answers alone" without the reason. Add: "A right answer can never name one of the eight, because no test combination is among them."
- Same paragraph: "wrong" means a wrong gate, state or number of ships there. Only the printed output says so.

**Not checked.** Nobody listened to a sound. No network was trained again. Parts accepted in round 1 were not reviewed anew beyond the sweeps above, and their sources were not opened again. The dates of LongCat-Next and Dynin-Omni are not on their cards; the page takes them from the papers. Repository, content and full site-build checks were not run by the reviewer.


**Coordinator, 24 December:** both minors of round 2 applied in section 5 (why the wrong answers are looked at alone, and what "wrong" means there).
