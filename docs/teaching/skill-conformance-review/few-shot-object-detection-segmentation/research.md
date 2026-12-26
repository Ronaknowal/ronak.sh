# Few-Shot Object Detection & Segmentation (M44): research and design, stage 1

Catalogue: id `few-shot-object-detection-segmentation`, title "Few-Shot Object Detection & Segmentation", module Meta-Learning, section "In Practice", level advanced, status planned, no prerequisites recorded, `designStatus: individual-design-required` (read by node import of `src/learn/data/generated/navigation.js`). No topic note exists in `docs/teaching/topic-notes/` (checked). Files in stage 2: short name `fewshot-detect`, port 7687, build folder `dist-fewshotdetect`, CSS prefix `fsd-`, programs in `public/learn-code/fewshot-detect/`.

Written 26 December 2026. Nothing is built. Design only; author record, not an independent review.
Pilot code and logs: `<scratchpad>/fewshot-detect/pilots/` (`moths.py`, `exp.py`, `arms.py`, `lab.py`, `p3.py`, `p4.py`, logs `p3_901_*.log`, `p4_902_*.log`). Papers as text: `<scratchpad>/fewshot-detect/papers/`. Python 3.12, NumPy 2.4.4, one thread, through `small.sh`.
**Every number marked "pilot" comes from tuning worlds 901 and 902. It decides the design. None goes on the page.**
Processor time used in stage 1: about 8.3 minutes of the 22 allowed for design and lesson together (section 7 has the bill and the request).

## 1. The reader's question and its answer

**Title:** keep.

**The reader's question (sharpened).** Naming a thing from five examples is one problem. Finding it in a crowded picture from the same five examples is another. What exactly gets harder: the finding, the naming, or something that neither word covers? And can the usual score tell you which?

**Answer in plain words (pilot; the final worlds decide the wording).**
Three things can go wrong, and one score hides which. (1) *Finding*: is there a box on the new thing at all? (2) *Naming*: does the box carry the right name? (3) *The join*: a box you found yourself is not cut the way the five examples were cut, and most boxes hold nothing, so the namer must also say "nothing", which five-way naming never asked of it.
In our made-up sheets, when the past pictures never showed the new kinds, finding was not the hard part: a finder that had never met the new kinds still put a box on about 95 of 100 of them. Naming well-cut examples was not the hard part either (74 to 99 of 100 right depending on the namer; about 90 or more for fine-tuned rows and for templates). The points were lost in the join: on their own boxes the namers were right 57 to 93 times in 100, and boxes on nothing took names.
When the past pictures had shown the new kinds without boxes, the finder had learned to pass over them (78 to 85 of 100 found, and far fewer among its first few boxes). Then the difficulty lives in the finding. A method that also retrains the finder's last layer on the five examples gets most of it back; one that keeps the finder as it is does not.
Detection AP mixes all three. Two methods with the same AP differed by 25 points in naming (pilot). So score them apart: found; named, given found; named from true boxes; and what AP becomes when one fault is repaired by the answer key.
Which method wins was not settled by one split: matching the five photographs as templates, with nothing learned, was second of four on one tuning world and last on the other, the three learned arms changed places too, and another draw of the five examples moved fine-tuned scores by up to 0.2. That is the published record too: the field's own fine-tuning baseline beat the meta-learning detectors of its time, and its authors found single-draw results about 15 AP50 points too high in one setting (Wang et al. 2020; conditions in section 12).

**Opening (plain visible paragraph; final numbers replace the pilot's).** Hana runs a moth trap: a lamp over a white sheet. Each morning she photographs the sheet, with its moths, bits of leaf and twigs. A program trained on last year's sheets puts a box and a name on the twelve kinds it knows. This year four kinds turn up that nobody boxed before. Hana cuts out five examples of each. Given a clean cut-out, the program now names the new kinds right about nine times in ten. Given a whole sheet, its detection score for the new kinds is 0.6. Nothing is broken. What was lost between the cut-out and the sheet: the finding, or the naming?
(Pilot: naming from true boxes .74 to .99, last-layer baseline .92 on both worlds; AP .58 to .92 depending on method and world; last-layer baseline .64 on world 901 and .69 on world 902 as the mean of five draws. The page prints the means over the final worlds, for the last-layer baseline, and returns to exactly these two numbers in section 10.)

The names Hana, the moth sheet, lamp-and-sheet trap are not in sm-terms.md, nlpcv-terms.md or rl-terms.md (searched; "lamp" occurs for S6's mats and an RL row's foggy lamp, both other objects). The Object Detection lesson's world is trays with cups and spoons; Segmentation's is its own. Neither is reused.

## 2. Overlaps (share, split or link)

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Box, box IoU, IoU level / IoU limit / score limit, NMS, assignment, AP with the precision envelope, AP50 | Object Detection (YOLO, DETR, RT-DETR) | one sentence each at first use, link; its words exactly | AP per *new* class only; AP after one fault is repaired |
| Class map, object mask, mask IoU, mean IoU and its two averaging rules | Semantic, Instance & Panoptic Segmentation | one sentence, link | a mask from five examples; "where" and "which" scored apart |
| A click or box gives a mask, not a name | Foundation Models for Segmentation (SAM, SAM 2) | one sentence, link | a promptable mask model is a *finder*; naming still needs examples |
| Ways, shots, support and query, chance level, spread between episodes, what an interval covers, several worlds | Few-Shot Learning & N-Way K-Shot Setup (M2) | one line each, link | K counts *boxes*; chance changes when most windows are "nothing"; draws of the five and class splits as two sources of spread |
| Splitting classes; overlap against leak; three groups; how a leaked result looks | Meta-Train / Meta-Test Split (M3) | its rule in one sentence, link. **M3 owns the split.** | why a split by class does not split *pictures*: new kinds standing unboxed in past pictures; examples of new kinds in pretraining |
| Class mean, nearest mean, when the mean fails (two forms) | Prototypical Networks (M10) | one sentence, link | the mean taken under a mask (masked average pooling); a class whose windows are cut at many offsets is a class with many forms |
| Training by episodes against plain classification | Episodic Training (M4); Transfer Learning vs. Meta-Learning (M5) | link | the same contest inside a detector: fine-tune the last layer, or compare with prototypes |
| Frozen features, fine-tuning the head, forgetting | Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify | one sentence, link | what "the last layer" is in a detector: class rows *and* the background row |
| Letting the unnamed queries help (transductive use) and when that is fair | Graph Neural Network-Based Meta-Learning (M12) | one sentence, link | RePRI uses the query picture's own pixels; the page says so and sends the fairness question to M12 |
| Precision, recall, AP as a stepwise sum | Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE) | link | none |
| Benchmarks and their flaws | Meta-Learning Benchmarks (M7) | link | PASCAL VOC's three class splits and PASCAL-5i's four folds only as examples of a splitting rule; no ranking |
| Prompts, probes and adapters with few labels | Foundation Models as Few-Shot Learners (M30) | link | none |
| Text prompts for detectors | Object Detection, its dated paragraph | one dated sentence, link | none |

**Decision: separate lesson.** No published lesson asks how to detect or segment a class from a handful of boxes. The detection and segmentation lessons assume many labels per class; M2, M3 and M10 assume the thing to be named is already cut out. This lesson teaches only what is new when the two meet, and links the rest. It is not shown in the vision module (its reader there would lack M2 and M3); the vision lessons should link to it (section 11).

Search for overlap: topic files and `docs/teaching/skill-conformance-review/` searched for "few-shot detection", "novel class", "base class", "TFA", "PASCAL-5", "masked average". Only the catalogue entry and M44's row in the brief were found.

## 3. The world

**Story world: the moth sheet.** A lamp over a white sheet; a photograph each morning. Old kinds (papers: base classes) have many boxed examples from past sheets. New kinds (papers: novel classes) have K = 5 boxed examples each. The sheet also holds bits of leaf and twigs, which are not moths.

**Measured world (generated; ships with the lesson as `moths.py`, 150 lines of NumPy).** Everything is known exactly: every moth's kind, box and mask.
- Picture: 48 x 48, one channel, "darkness" 0 (sheet) to 1. Sheet: 0.10 plus slow shading plus pixel noise.
- A kind: an 11 x 11 pattern, mirror-symmetric left to right, with its own outline (wing profile), two bands, one or two spots and a dark body line. 16 kinds per world, drawn from the world's seed; 12 old, 4 new, chosen at random per world.
- A moth: its kind's pattern scaled by 0.72 to 1.3 (box side about 8 to 14 pixels), turned by up to 0.18 rad, brightness times 0.8 to 1.2, smooth noise 0.06. Moths do not overlap. Box = tight box of the pasted outline, edge coordinates as in Object Detection.
- Not moths: 2 to 5 leaf bits (dark blobs of moth size, not symmetric, any turn) and 1 to 4 twigs (dark lines).
- Sheets: 2 to 5 moths asked for per sheet; about 2 land (crowding). Exam sheets draw old and new kinds half and half.
- **Two conditions, differing only in the past sheets.** *Clean past*: the 500 past sheets hold old kinds only. *Overlap*: the same recipe plus 1 or 2 moths of the new kinds per past sheet, **unboxed**. Exam sheets and the five examples are the same pictures in both conditions.
- The five examples: sheets are drawn until every kind (old and new) has K = 5 named boxes; other moths on those sheets are marked "moth, unnamed" and are not used as background. This follows the papers' balanced set (K boxes for base classes too; Kang et al. 2019; Wang et al. 2020). The page states the one difference: on real few-shot pictures the other objects are simply unmarked.

**Why this world.** (1) Finding has something to learn that carries over: every moth is symmetric with a body line, leaf bits are not. (2) Naming needs the pattern, and five examples differ in size, turn and brightness. (3) A box cut by a grid of windows is never exactly the true box, so the join can be measured. (4) Truth is exact, so found, named and the repaired scores need no judgement.

**Windows and the small detector (the same for every arm).** 1,815 square windows per sheet (sides 8, 10, 12, 14, 16; stride 2), each resampled to 10 x 10, standardised, with its mean and spread appended (102 numbers). Every moth has a window with box IoU at least 0.64 (pilot, 200 sheets; median best 0.81), so the grid itself never causes a miss at IoU level 0.5. The detector is a network 102 -> 128 -> 64 -> classes + background, softmax, trained on windows with IoU >= 0.6 to a named box (its kind) and windows with IoU < 0.4 to every named box (background; half of them touching a moth). No box regression: said on the page, with what it costs (section 5, "limits").
**Every arm reports the same way:** its own objectness per window; NMS (IoU limit 0.3, and a box mostly inside a kept box is dropped); the first 10 boxes per sheet; each box carries a score for every kind = objectness x name probability. The scorer follows Object Detection's `ap.py` rule (AP50, all-point area under the precision envelope; "follows COCO's published rule, not checked against pycocotools").

**Exact answers available in this world.** Found share; named share given found; naming from the true boxes; AP from the true boxes; AP with every found moth's name set right; AP with empty boxes removed; AP with part boxes removed; the ceiling (the same network trained with many named examples of all 16 kinds).

## 4. Story, section by section

| # | Section | Need | Bridge to the next |
|---|---|---|---|
| 0 | Opening (above) | nine in ten on cut-outs, 0.6 on sheets | first, what exactly is given and asked |
| 1 | The task: old kinds, new kinds, K boxes | words: old/new kinds (base/novel classes), past sheets, the five examples, exam sheets; a table "stage / pictures / what is boxed"; K is boxes, not pictures; the exam may ask for old kinds too | a split by kind looks like M3's split. Is it? |
| 2 | A split by kind does not split the sheets | M3's rule in one sentence, then three ways a detection split overlaps where a classification split cannot: the new kind stands unboxed on past sheets; it was in the pictures the network was pretrained on; other moths stand on the five example sheets. Our two conditions | before measuring, what does the score measure? |
| 3 | One score, three failures | AP reminded on four moths; three detectors with AP exactly 0.5 for three different reasons (section 5.1); then the scores taken apart: found, named given found, named from true boxes, and repairs by the answer key | now the methods, simplest first |
| 4 | The plain way: fine-tune the last layer | train on old kinds, freeze everything, fit new last-layer rows on K boxes per kind, old kinds included; what the last layer of a detector holds (class rows and the background row); cosine form; the published result with its conditions | one can also not fine-tune at all |
| 4b | Deeper: all layers, and what happens to the old kinds | all-layer fine-tuning as the paper's own rival; AP on old kinds before and after (papers: bAP), why the papers report both | - |
| 5 | Compare instead: find first, name by the nearest example | untouched finder; name by nearest example or class mean in the detector's features (link M10); the published relatives in two sentences each (feature reweighting, prototype calibration); an encoder trained by episodes; and the rival that learns nothing: the five photographs as templates at several sizes | which part of each method earns its score? |
| 6 | Swap the finder, swap the namer | 3 finders x 4 namers, one table, clean past; found, named, AP. Lab 1 | all finders did well. Was that the world, or the split? |
| 7 | What the past sheets held | overlap condition: same exam, same five examples; the untouched finder now passes over the new kinds; who recovers and why; the opening question's first half answered | how sure are these rankings? |
| 8 | Another five photographs, another four kinds | spread over draws of the examples and over worlds against gaps between methods; share of single draws that reverse the mean order; the published record (Wang et al.'s 30 runs; Shaban et al.'s four folds). Lab 2 | detection draws boxes. What about outlines? |
| 9 | Masks from five examples | prototype under a mask (masked average pooling), nearest prototype per pixel (PANet), by hand (5.3); "where" and "which" apart; the same overlap, written into the masks (new kinds painted as background in the training masks); a baseline without episodes (Boudiaf et al.) and its transductive step (link M12); small measured table | - |
| 10 | Choosing, reporting, and the opening answered | a checklist table "what you see / what to check / what to do"; the two opening numbers again, with where the loss lay in each condition; if a simple rival wins or draws on the final worlds, opening, sections 6 to 8, this section, the closing table and Readiness say so | - |

Short route: 0, 1, 2, 3, 4, 6, 7, 8, 10. It uses nothing from 4b, 5's published relatives or 9. Section 6's table needs section 5's first two paragraphs (the two no-fine-tuning arms), which are on the route; the rest of 5 is marked deeper.

No "next lesson" wording. Every related lesson is named and linked with what it adds.

## 5. Derivations and exact hand examples

**5.1 Three detectors, one score (exact).** One new kind, four moths of it on the exam sheets. AP = area under the precision envelope over recall.
- P finds all four, names two right and two as other kinds, no other box named this kind. List for this kind: 2 right. Precision 1 up to recall 0.5, then nothing: AP = 0.5.
- Q finds two, names both right: the same list: AP = 0.5.
- R finds and names all four, but four empty boxes named this kind score higher. List: wrong, wrong, wrong, wrong, right x 4. Precision at the four right ones: 1/5, 2/6, 3/7, 4/8; envelope 0.5 at every recall: AP = 0.5.
Found / named given found: P 4/4 and 2/4; Q 2/4 and 2/2; R 4/4 and 4/4. Lab 3 lets the reader move these three counts; its JavaScript is tested against the Python scorer on every state.

**5.2 The repaired scores.** For one kind c and one list of boxes:
- *Names set right*: every box with IoU >= 0.5 on a moth gets that moth's kind with its objectness as score; a second box on the same moth is dropped. Then every box listed for c is right, precision is 1 and AP_c = share of c-moths found. So `1 - AP = (1 - found) + (found - AP)`: the first part is finding, the second is everything about names and scores. Condition: one list, one IoU level, duplicates dropped. (Pilot code did not drop duplicates, so "names fixed" was up to .06 below found; stage 2 drops them and tests the identity.)
- *Empty boxes removed* (IoU < 0.1 with every moth) and *part boxes removed* (0.1 to 0.5): each repair alone.
- Repairs do not add up: one box can be fixed by two of them, and precision is a ratio. The page says so and does not print a sum. Bolya et al. (2020) make the same point against repairing "progressively".

**5.3 A prototype under a mask, by hand.** A 4 x 4 grid of pixels with two numbers each; a support mask of 5 pixels. Prototype of the kind = mean of the two numbers over the 5 masked pixels; background prototype = mean over the other 11. A query pixel takes the nearer prototype (squared distance). Formula as PANet's equation 1 with our symbols: `c_k = sum over examples and pixels of f(x,y) [mask = k] / count`. Worked with numbers; then one pixel on the border where the two distances are close.

**5.4 Why "nothing" is new.** In a 5-way episode a blind guess is right 1 time in 5 and every query has a right name. On a sheet, the share of windows that sit on a moth is computed exactly from the grid (stage 2 prints it; pilot: about 2 moths and a handful of windows at IoU >= 0.6 each, out of 1,815). The namer's errors on the other windows are multiplied by their number.

**5.5 The cosine last layer.** Score of kind j for a window with features h: `s * (h . w_j) / (|h| |w_j|)`. Wang et al. write alpha for the scale and fix it at 20. In sm-terms.md alpha is the inner step size, so the page writes s and says what the paper calls it.

**5.6 Intervals.** Over worlds: 95% t interval of the paired difference (8 worlds, t = 2.365). Over draws of the five examples inside one world: spread shown as every draw. The page says what each covers (M2 owns the argument; one sentence and a link). Wang et al.'s interval is 1.96 s / sqrt(n) over n = 30 draws of the examples on fixed class splits: it covers the draw, not the split.

## 6. Pilots (tuning worlds 901 and 902; 500 past sheets, 200 exam sheets, about 210 new-kind moths per world)

**Note added in stage 2 (accepted by the coordinator):** every number in this section comes from the earlier construction of the world, in which the two pasts were separate sets of sheets, and from the earlier scorer. The finals use twin pasts and the scorer of the design review. None of these numbers is printed in the lesson.

Arms. **A last**: fine-tune the last layer (old rows and background row copied, new rows from near 0; Adam, rate 0.01, batch 64). **A all**: the same data, all layers. **B**: templates = the K true cut-outs per kind, normalised correlation with every window, objectness = best correlation, name = softmax(beta x best correlation per kind). **C**: finder = the base detector, untouched (1 - background probability); namer = nearest example, or class mean, in the detector's 64 hidden numbers, softmax(-tau x squared distance / typical distance). **C episodic**: namer = class mean in a 64-number encoder trained by 4-way 5-shot episodes on windows of old kinds. All arms use the same five examples, the same exam sheets, the same scorer.

**6.1 Scores along each setting list (world 901, AP over the new kinds; clean past / overlap).**

| Arm, list | values |
|---|---|
| A last, steps 100 / 300 / 1000 / 3000 at decay 0 | .451 .595 .635 .552 / .316 .466 .508 .511 |
| A last, the same at decay 0.001 | .487 .616 .565 .607 / .336 .469 .473 .470 |
| A last, the same at decay 0.01 | .617 .553 .578 .596 / .364 .549 .433 .416 |
| A last, cosine, steps 300 / 1000 | .519 .504 / .408 .395 |
| A all, (rate, steps) (1e-4,100) (1e-4,1000) (3e-4,300) (1e-3,100) (1e-3,1000) | .029 .415 .380 .418 **.676** / .025 .304 .255 .182 **.627** |
| B, max over examples, beta 5 / 10 / 20 / 40 | .629 .629 .665 **.704** (the same in both conditions by construction) |
| B, mean template, beta 5 / 10 / 20 / 40 | .562 .581 .610 .630 |
| C nearest example, tau 0.3 / 1 / 3 / 10 | .663 .714 **.762** .701 / .477 .532 .591 .525 |
| C class mean, tau 0.3 / 1 / 3 / 10 | .616 .638 .653 .586 / .413 .440 .455 .397 |
| C episodic class mean, tau 0.3 / 1 / 3 / 10 | .481 .534 .608 .595 / .441 .472 .479 .436 |
| C with template names, beta 5 to 40 | .410 .399 .381 .358 / .289 .280 .265 .255 |

Edges. **A all** is best at the end of both of its lists; **B** still climbs at beta 40. Widened on world 902 (clean / overlap): A all (1e-3, 3000) **.922 / .908**, (3e-3, 1000) .809 / .851, against (1e-3, 1000) .802 / .875; B beta 40 / 80 / 160: .581 .621 .632. Both still climb at the new ends. **Stage 2 widens again before any final world, for all arms alike** (section 7). A last's list is flat and noisy (.55 to .64): no setting is clearly best; its best lies inside the list. C's best tau is inside.

**6.2 Finding, naming and the join (draw 0; clean past unless marked).**

| World, arm | AP new kinds | found (in 10 boxes) | found (strict: among the first m boxes, m = moths on the sheet) | named, given found | named from true boxes | AP from true boxes | AP, names set right | AP, empty boxes removed |
|---|---|---|---|---|---|---|---|---|
| 901 A last (1000, 0) | .635 | .990 | .917 | .823 | .917 | .990 | .989 | .819 |
| 901 A all (1e-3, 1000) | .676 | .966 | .834 | .747 | .898 | .985 | .965 | .863 |
| 901 B (beta 40) | .704 | .971 | .839 | .653 | .956 | .994 | .962 | .801 |
| 901 C nearest (tau 3) | .762 | .961 | .859 | .772 | .737 | .934 | .959 | .855 |
| 901 C class mean (tau 1) | .638 | .961 | .859 | .574 | .805 | .918 | .959 | .735 |
| 902 A last | .786 | .959 | .795 | .905 | .922 | - | .954 | .869 |
| 902 A all (1e-3, 3000) | .922 | .986 | .936 | .931 | .986 | - | .989 | .949 |
| 902 B | .581 | .945 | .909 | .667 | .973 | - | .939 | .704 |
| 902 C nearest | .783 | .941 | .772 | .835 | .909 | - | .937 | .837 |
| 901 **overlap**, C nearest | .591 | **.854** | **.576** | .589 | .751 | .930 | .841 | .700 |
| 902 **overlap**, C nearest | .582 | **.776** | **.365** | .865 | .945 | - | .751 | .650 |
| 901 overlap, A last (1000, 0) | .508 | .990 | .878 | .655 | .805 | .962 | .985 | .756 |
| 902 overlap, A last | .781 | .927 | .749 | .941 | .986 | - | .912 | .862 |
| 902 overlap, A all (1e-3, 3000) | .908 | .982 | .895 | .902 | .986 | - | .985 | .942 |
| 901 overlap, ceiling (many named examples of all kinds) | .923 | .995 | .971 | .990 | .976 | .998 | .994 | .979 |

Read-off (pilot):
1. **Clean past: finding carries over.** The untouched finder never saw the new kinds and finds .96 (901) and .94 (902); strict .86 and .77.
2. **Naming from true boxes is good; naming on own boxes is worse** for the arms that name by pixels or fine-tuned rows: B .956 -> .653 and .973 -> .667; A last .917 -> .823 and .922 -> .905. C nearest goes the other way on 901 (.737 -> .772): its examples are windows, like its boxes. An explanation offered after seeing the numbers; stage 2 tests it (examples cut as true boxes against as windows, same namer).
3. **Templates name true boxes best and others' boxes worst**: with the untouched finder's boxes, template naming drops to .34 (901). A template wants its own alignment.
4. **Equal AP, unequal parts:** 901 "A last (1000, 0)" .635 with named .823, against "C class mean" .638 with named .574.
5. **Overlap hurts the finder that is not retrained** on both worlds (found .961 -> .854; .941 -> .776; strict .859 -> .576; .772 -> .365) and its AP (.762 -> .591; .783 -> .582). Fine-tuned arms keep found at .93 to .99. B is untouched by construction.
6. **A claim that did not survive:** on a first, smaller run (240 past sheets, 50 new-kind moths) overlap seemed to *help* naming from true boxes (.74 -> .92). With 500 sheets and 205 moths it did not (.917 -> .805 on 901; .922 -> .986 on 902). Dropped. The page does not claim that overlap helps naming.
7. **Ranking differs between the two worlds.** 901: C .762 > B .704 > A all .676 > A last .635. 902: A all .802 (or .922 with 3000 steps) > A last .786 > C .783 > B .581.

**6.3 Five draws of the five examples (world 902, clean past).**

| Arm | AP per draw | mean | spread (sd) |
|---|---|---|---|
| A last (1000, 0) | .786 .737 .638 .575 .720 | .691 | .084 |
| A all (1e-3, 1000) | .802 .855 .643 .874 .832 | .801 | .092 |
| B (beta 40) | .581 .645 .520 .512 .508 | .553 | .059 |
| C nearest (tau 3) | .783 .787 .733 .750 .684 | .747 | .042 |

Gaps between neighbouring means are .05 to .14; one draw moves a fine-tuned arm by about .09 (sd), up to .21 end to end. Draw 2 puts C above A all; draw 3 puts A all .12 above C.

**6.4 What changed during piloting (the page states these, with the first numbers).**
- Version 1 (one run, world 901, clean past): stronger moth-to-moth variation (turn up to 0.26 rad, noise 0.10), 300 past sheets, 6,000 steps, 150 exam sheets with a quarter new kinds, plain NMS, background windows below IoU 0.3. AP: A last .284, B .426; naming from true boxes .77 for both.
- Version 2 (world 901, both conditions): variation lowered to the present values, 240 past sheets, 2,500 steps, 120 exam sheets (50 new-kind moths). AP: A last .307 clean and .367 overlap, B .591. The ceiling itself reached only .732, because part boxes on a moth counted as false.
- Version 3 (the present one): (a) background windows up to IoU 0.4, half of them touching a moth; (b) the "mostly inside" rule in NMS; (c) 500 past sheets, 3,000 steps, 200 exam sheets with half new kinds. The ceiling rose to .923. **(a) to (c) strengthened the learned arms (A last .31 -> .64 on world 901); the template arm gained less (.59 -> .70).** Version 2 is kept in stage 2 as a control row on two worlds ("weak detector"), because there the rival that learns nothing was ahead by far.
- The "names fixed" repair without dropping duplicates: see 5.2.

**6.5 Not piloted.** The segmentation table (section 9), the dark-blob finder, the untrained-features namer, the "either" finder, old-kind AP, K other than 5. Reason: processor budget (section 7). Each has a stated fallback.

## 7. Experiment plan, fixed now (before any final world is generated)

**Worlds.** Tuning: 901, 902 (used), 903 (for the widened lists only). Final: seeds 4401 to 4408, never generated so far. Each world: its own 16 kinds, its own 12/4 split, 500 past sheets per condition, 200 exam sheets, base detector seed = world + 7.

**Step 0, widening on 901 to 903 (both conditions), all arms alike, before any final world.** A all: steps 1000 / 3000 / 10000 at rates 3e-4 and 1e-3. A last: steps 300 / 1000 / 3000 / 10000 at decay 0 and 0.01, plain and cosine. B: beta 40 / 160 / 640 and "winner only" (the limit of large beta). C nearest and class mean: tau 1 / 3 / 10; examples cut as windows and as true boxes. C episodic: 1500 and 4500 episodes, tau 3. Each arm's setting = best mean AP over the three tuning worlds and both conditions; ties to the earlier value in the list. If any arm's best is still at an end, widen once more for all arms; if it still is, the page says which arm and whom a wider list could help. Scores along every list are printed and shipped.

**Arms in the finals (same five examples, exam sheets, scorer and box rule for all).**
1. A last (last layer only). 2. A all (all layers). 3. B templates. 4. C nearest example with the untouched finder. 5. C episodic class mean.
Crossed, for section 6: finder in {untouched, fine-tuned, template} x namer in {last-layer rows, nearest example, episodic mean, template}.
Controls and plain middles: (a) *either* finder: larger of untouched and template objectness, with C's namer (the one-dial repair of the overlap); (b) namer on the hidden numbers of the **untrained** network with the same sizes; (c) dark-blob finder (window darker than its rim) as hand finder; (d) random names on the untouched finder's boxes (floor); (e) ceiling: many named examples of all 16 kinds; (f) "weak detector" condition of 6.4 on worlds 4401 and 4402.
Each arm's table row says what it is given: past sheets (boxed kinds), the five examples, nothing else. No arm sees exam sheets; C episodic and both A arms see the same past sheets; B sees none.

**Runs.** 8 final worlds x 2 conditions x 3 draws of the five examples (draws 0 to 2; a draw also reseeds the fine-tuning). Extra: 10 draws on worlds 4401 and 4402, clean past, arms 1 to 4. Check at three times the length for any arm called worse (brief): A last and C episodic at 3x steps on worlds 4401 to 4403.

**Measures, per arm and condition.** AP over new kinds (main); found; found strict; named given found; named from true boxes; AP from true boxes; AP with names set right; AP with empty boxes removed; AP with part boxes removed; AP over old kinds before and after fine-tuning (4b). Every single score is saved (per world, condition, draw, arm, kind), full digits; rounding once, on the page.

**Claims and what counts (decided now).**
| # | Claim | Counts as shown if | Could come out otherwise |
|---|---|---|---|
| C1 | With a clean past, a finder that never saw the new kinds finds most of them | mean found of the untouched finder over 8 worlds >= .90, with its range printed | lower: then finding is hard even without overlap, and the answer changes |
| C2 | Overlap in the past sheets costs the untouched finder | 95% t interval of (found clean - found overlap) over 8 worlds excludes 0; the same for strict found and for AP | interval holds 0: "not settled"; the two tuning worlds are then reported as what they were |
| C3 | Fine-tuning the last layer gets the finding back | A last's found under overlap, with interval against the untouched finder | no recovery |
| C4 | The join costs: naming own boxes is worse than naming true boxes | per arm, paired difference over worlds with interval; reported for every arm, also where it goes the other way (C on 901) | no general cost: the page says for which arms |
| C5 | One AP hides which part failed | the hand example (exact) plus every pair of final rows within .02 AP and more than .10 apart in named or found, listed | no such pair: only the hand example is claimed |
| C6 | Which arm is ahead | paired differences between all pairs of arms 1 to 5, 95% t intervals over 8 worlds, per condition; "ahead" only if the interval excludes 0, otherwise "not settled". With ten pairs, an interval ending near 0 is called a hint | any order, including templates first. A simple rival winning or drawing is stated in opening, sections 6 to 8, 10, closing table and Readiness |
| C7 | A single draw or split cannot rank close methods | sd over draws (10 draws, 2 worlds) and over worlds beside each gap; share of (world, draw) cases whose order of each pair differs from the order of the means, with its count | small spread: then the page says our world is steadier than the published benchmarks and quotes those |
| C8 | Episodic training of the namer against the plain detector's features | interval of the paired difference, C episodic against C nearest and against C class mean, at both training lengths | either direction; link M4, M5 |
| C9 | Base training buys something for naming | C's namer against the same on the untrained network (control b) | no gain: said plainly |

No explanation is printed without its control: the "examples cut like the boxes" explanation (6.2, point 2) gets its arm in step 0; "the finder learned the new kinds as background" is tested directly by the objectness the untouched finder gives to true new-kind boxes against old-kind boxes and leaf bits, clean against overlap.

**Segmentation table (section 9), small and fixed.** Worlds 4401 to 4403, clean and overlap. Per-pixel features = the detector's 64 hidden numbers for the 10 x 10 window centred on the pixel. Arms: prototype mask (class means under the five masks, one background mean; nearest prototype per pixel); the same with nearest masked pixel instead of the mean; brightness cut chosen on the five example sheets, named by the box's detector name (hand rival); untrained features (control). Scores: mask IoU for "moth or not" (where), share of rightly named pixels among true new-kind moth pixels labelled moth (which), and mean IoU over new kinds with the Segmentation lesson's whole-set rule. Success is not presumed: whichever is ahead is reported; if the prototype mask does not beat the brightness cut on "where", the page says so and why outlines of dark things on a white sheet are easy. If the budget does not reach, this table is cut to one world and the page says "one world, no interval".

**Processor bill.** Used in stage 1: world and timing checks 0.2, first runs 2.8, tuning lists (901, two conditions) 3.3, second world and draws 1.9: **8.3 min**. Measured on this machine: one world-condition costs about 22 s before any arm (sheets 8 s, base training 9 s, features 5 s); one arm about 1.3 s, A all at 3000 steps about 5 s.
Stage 2 as planned above: step 0 about 4 min; finals about 9 min; extras, controls and segmentation about 4 min; checks 1 min: **about 18 min**, for a total near 26, above the 22 allowed. **I stop and ask here, before stage 2, as the brief requires.** Two options, both written down now:
- *Agreed extra 6 minutes*: the plan as above.
- *No extra time (cut fixed beforehand)*: 5 final worlds (4401 to 4405) x 2 conditions x 2 draws; 10-draw spread on world 4401 only; step 0 on world 903 only for the two arms at an edge (A all, B) plus the same extension for the others at one setting each; segmentation on one world; no "weak detector" control (the pilot's numbers are then quoted as pilot, marked). With 5 worlds t = 2.776; more pairs will read "not settled", and the page says that five worlds is what the result rests on.
Speed-ups I will make first in either case, with a test that scores are unchanged: sheets generated once per world for both conditions; a faster blur in `smooth_field`; finder scores for all exam windows in one product.

## 8. Drawings and labs

**Drawings (each labelled in place; black, charcoal, amber plus colour-blind-safe hues; no green; right/wrong never by hue alone).**
1. *The sheet and the task* (section 1): one real generated sheet, boxes of old kinds (solid) and new kinds (dashed), leaf bits and twigs named; beside it the five cut-outs of one new kind. Foundational object.
2. *Three stages, what is boxed* (section 1): past sheets, the five example sheets, exam sheet, as three small sheets with their boxes.
3. *A split by kind does not split sheets* (section 2): one past sheet twice: clean, and with an unboxed new moth circled "trained as background".
4. *One window's journey* (section 3 or 4): window -> 10 x 10 -> hidden numbers -> last layer rows (old kinds, new kinds, background) -> objectness and names. Marks which part each arm changes (frozen / refitted / untouched).
5. *Three failures, one score* (section 3): three precision-recall staircases with equal area, each over its own little sheet (missed, misnamed, empty box named).
6. *Finder by namer grid* (section 6): 3 x 4 cells, each with two bars (found, named given found) and AP as a number; from the final worlds.
7. *Clean against overlap* (section 7): objectness the untouched finder gives to true new-kind boxes, old-kind boxes and leaf bits, as three dot rows per condition.
8. *Every draw, every world* (section 8): dot plot, one dot per (world, draw), arms as rows, means marked; no dot hidden under another.
9. *A prototype under a mask* (section 9): the 4 x 4 grid of 5.3, mask, the two means, the query pixel's two distances; then one real moth with its predicted mask and true outline.

**Labs (play at once; no prediction step; few controls, directly under the picture).**
- **Lab 1, "Swap the finder, swap the namer"** (section 6). Controls: finder (3), namer (4), past (clean / overlap), sheet (12 saved exam sheets). Shows the sheet with the first boxes, each marked by shape and word (right; wrong name; empty but named; part box) and missed moths ringed; beside it found, named given found and AP for that pair over all final worlds. Built from the saved final results; `check_claims.py` compares lab data with the section's table. The 12 sheets' own counts are shown and said to differ from the table ("12 sheets against 1,600").
- **Lab 2, "Which five photographs?"** (section 8). Controls: two arms to compare; number of draws averaged (1 to 10); world (4401, 4402). Shows all draws as dots and the share of ways of choosing that many draws in which the order of the two arms is reversed (exact count over all subsets). All slider ends checked for labels crossing lines.
- **Lab 3, "One score, three failures"** (section 3). Three steppers: moths found (0 to 4), named right among found, empty boxes named above them (0 to 6). Shows the list, the staircase and AP. JavaScript rule tested against the Python scorer on all 5 x 5 x 7 states (invalid states disabled).
- **Lab 4, "The prototype moves"** (section 9). Control: which of the five example masks are used (toggles). Shows prototype positions in two feature numbers and the mask on one exam moth; mask IoU readout. From saved arrays.

## 9. Programs (public/learn-code/fewshot-detect/)

`moths.py` (world, windows, IoU, NMS; with `test_moths.py`: box and mask agree, window coverage, seeds repeat), `detector.py` (network, training, sampling), `arms.py` (the arms), `score.py` (AP as in Object Detection's `ap.py`, the parted scores, the repairs; tested on the hand example of 5.1 and on the identity of 5.2), `run_world.py` (one world, one condition, all arms; prints the table), `spread.py` (draws), `masks.py` (section 9), `results/` (every single score, outputs exactly as printed), README.md, data-provenance.md (every setting tried per arm, the changes of 6.4, tuning against final worlds). One thread fixed before NumPy is imported, stated. Library route shown, labelled "not run here": the published fine-tuning code base named by Wang et al. (detectron2-based), with the two stages as its configuration expresses them, only as far as the paper states them.
`check_claims.py` (in the review folder): recomputes every number on the page from `results/`, writes nothing into the repository, UTF-8 console.

## 10. Practice (none answered in the body; worlds not taken)

1. *Corner-shop shelf.* A list of six detections for one new product with three true items (numbers differ from 5.1): compute AP, then say which single repair raises it most. Hint: write the list in score order first.
2. *Two papers.* Paper A reports one draw per split; paper B five draws with the scores given. Compute B's t interval and say whether A's 2-point lead is settled. Needs section 8.
3. *Count the labels.* Five example sheets with given contents: how many boxes does "5-shot" pay for, how many objects stand unmarked, and which of them can end up as background? Needs section 2.
4. *Tide-pool photographs.* Design the three stages and the split for a new crab among known animals when old photographs already show that crab; say what must be removed or marked, and what you would report. Several valid answers; the solution gives the checks an answer must pass.
5. *Run and change.* Raise the IoU level from 0.5 to 0.75 in `score.py`: which of found, named given found and AP must fall, which may stay? Then run it. (Solution carried out in stage 2; hint run before printing.)
6. *A prototype by hand.* A 3 x 4 grid with other numbers than 5.3: prototypes, the label of two query pixels, and what one mislabelled support pixel does. Marked: needs section 9 (not on the short route).
7. *Diagnose.* A table of found / named / AP for two detectors on the same exam: decide which one met the new kind unboxed in its past, and name the one extra measurement that would confirm it. Numbers chosen so that no body table has the same pattern; checked against every table, output and lab state before hand-in.

## 11. Symbols, words, prerequisites, links

**From sm-terms.md, unchanged:** N, K, Q, S_i, Q_i, c_k (class prototype), f(x) (an embedding), theta / phi_i, meta-train / meta-test classes (plain: old kinds / new kinds; past sheets / exam sheets), past and new tasks (M1), overlap against leak (M3). From nlpcv-terms.md: detection, truth box, score, box IoU / mask IoU, IoU level, IoU limit, score limit, NMS, AP, AP50, class map, object mask, mean IoU.

**New, for the reviewer to enter:**
| Word or symbol | Meaning |
|---|---|
| *old kinds*, *new kinds* | papers: base classes, novel classes. C_old, C_new for the sets where a formula needs them |
| *the five examples* | K named boxes per kind (K counts boxes, not pictures) |
| *finder*, *namer* | the part that scores "a moth is here" (objectness) and the part that scores kinds for a box |
| *found* | share of true new-kind moths with a reported box at IoU level 0.5; *found, strict*: within the first m boxes, m = moths on that sheet |
| *named, given found*; *named from true boxes* | share with the right kind at the box found / when the true box is handed over |
| *the join* | what is lost between naming true boxes and naming one's own boxes, plus names given to boxes on nothing |
| *empty box*, *part box* | IoU < 0.1 with every moth; 0.1 to 0.5 |
| *AP, names set right* etc. | AP after the answer key repairs one kind of fault (papers: oracle; nlpcv-terms.md already prefers "from the truth") |
| AP_new, AP_old | AP50 averaged over new / old kinds (papers: nAP, bAP) |
| s | scale of the cosine last layer (paper: alpha; alpha stays the inner step size) |
| beta, tau | sharpness of template names; sharpness of prototype names. Local to this page; tau is not the temperature of S3 nor tau_ent |
World to reserve: **the moth sheet, Hana** (M44). Practice: corner-shop shelf, tide-pool photographs. Final seeds 4401 to 4408; tuning 901 to 903.

**Prerequisites (exact catalogue titles):** Object Detection (YOLO, DETR, RT-DETR); Few-Shot Learning & N-Way K-Shot Setup; Meta-Train / Meta-Test Split; Prototypical Networks; Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify. For section 9 only: Semantic, Instance & Panoptic Segmentation.

**Links out:** the six above; Meta-Learning Problem Formulation; Episodic Training; Transfer Learning vs. Meta-Learning; Meta-Learning Evaluation, Task Shift & Adaptation Baselines; Meta-Learning Benchmarks; Siamese Networks; Graph Neural Network-Based Meta-Learning; Foundation Models as Few-Shot Learners; Foundation Models for Segmentation (SAM, SAM 2); Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE); Image Classification. All are in the manifest (checked by node import, 26 December 2026). No section anchors until a target's review says ACCEPT.
**Links in (for the coordinator; I edit none of these):** Object Detection and Segmentation ("with five boxes per class: ..."); Meta-Train / Meta-Test Split (a split that cannot separate pictures); Few-Shot Setup; Prototypical Networks (the mean under a mask); Meta-Learning Benchmarks.

**Shared files that should change (not edited by me):** `sm-terms.md` (rows above; world taken); the catalogue entry's prerequisites (list above); `src/learn/data/lesson-manifest.json` only in stage 2 through `manifest-add.py`, after the page file exists.

## 12. Claim ledger

How read: **T** = running text of the arXiv PDF, extracted locally and read (26 December 2026); **I** = a rendered image of the PDF page, looked at; **A** = abstract. No number below comes from an extracted table unless marked I. No site refused or bot-checked; every document came from arxiv.org.

| # | Claim as the page may use it | Source | Read | Conditions and limits |
|---|---|---|---|---|
| 1 | Fine-tuning only the last layer of a detector on the rare classes "outperforms the meta-learning methods by roughly 2~20 points on current benchmarks" | Wang, Huang, Darrell, Gonzalez, Yu, "Frustratingly Simple Few-Shot Object Detection", arXiv 2003.06957v1 (16 Mar 2020), abstract; caption of Table 1 says "about 2~20 points" for PASCAL VOC novel AP50 over three novel sets | A, T | the single-draw benchmark of Kang et al.; Faster R-CNN against YOLOv2-based FSRW (the authors argue the detector accounts for about 2 points, citing another paper); the authors' own run. The venue is not on the arXiv page; none is printed |
| 2 | Two stages: train on base classes; then "fine-tune only the box classification and regression networks, namely the last layers", feature extractor fixed, on a small balanced set with K shots per class, base and novel; learning rate reduced by 20 | same, section 3.1 | T | Faster R-CNN; new rows randomly initialised |
| 3 | Cosine classifier with fixed scale 20; helps most at very low shots, about equal at 10 shots | same, section 3.1 and 4.1 text | T | their words: "better ... on extremely low shots (e.g., 1-shot), but ... roughly similar when there are more training shots, e.g., 10-shot" |
| 4 | "The accuracy measurements have high variance, making published comparisons unreliable"; earlier evaluations reported novel classes only | same, introduction | T | the authors' judgement |
| 5 | Averaged over 40 draws, AP50 was "around 15 points lower than the AP50 on the first run in the 1-shot case on split 1 on PASCAL VOC"; means and intervals settle "after around 30 runs" on PASCAL VOC; they report 30 draws there and 10 on COCO with 1.96 s / sqrt(n) | same, appendix B, section 4.2, equation 3 | T | their method, their splits; an interval over draws of the examples on fixed class splits |
| 6 | The benchmark: 20 PASCAL VOC classes, 15 base and 5 novel, three class splits; K = 1, 2, 3, 5, 10 annotated boxes per novel class; in base training "only annotations of the base classes are given"; K boxes per base class are added in fine-tuning for balance | Kang, Liu, Wang, Yu, Feng, Darrell, "Few-shot Object Detection via Feature Reweighting", arXiv 1812.01866v2 (21 Oct 2019), sections 3.3 and 4.1 | T | nothing in the passage says that pictures showing novel objects are removed from base training; the page says "not removed, as far as the paper states" |
| 7 | Feature reweighting: a module turns the support examples into a vector that reweights the query's features, in a one-stage detector, trained in two phases | same, abstract and section 1 | T | description only; no score quoted |
| 8 | With fine-tuned detectors "classification is more error-prone than localization"; correcting the class of misclassified but well localized boxes raises novel AP "by over 20 points" | Sun, Li, Cai, Yuan, Zhang, "FSCE", arXiv 2103.05950v2 (13 Mar 2021), figure 2 caption and introduction | T | their calculation on the TFA baseline, PASCAL VOC; said of real photographs with a pretrained backbone. Our clean-past pilot agrees in direction; the page does not present ours as a reproduction |
| 9 | "a proposal that belongs to background in the base training phase is likely to be foreground in the novel fine-tuning phase" | Qiao, Zhao, Li, Qiu, Wu, Zhang, "DeFRCN", arXiv 2108.09017, section 3.2 | T | stated as a reason for their design, not measured there in isolation. Version stamp not recorded: stage 2 notes it |
| 10 | DeFRCN adds an offline prototype-based classifier that takes the detector's proposals and corrects its class scores | same, abstract | T, A | description only; no score quoted |
| 11 | Error kinds with thresholds: classification error (IoU >= 0.5 with a truth of another class), localization error (0.1 to 0.5, right class), both, duplicate, background (IoU <= 0.1 with every truth), missed; each kind is repaired alone by an oracle; repairing progressively "drastically misrepresents the contribution of each error" | Bolya, Foley, Hays, Hoffman, "TIDE", arXiv 2008.08115v2 (31 Aug 2020), sections 1 and 2.2 | T | our part boxes and empty boxes use their 0.1 and 0.5; our repairs are simpler (no duplicate class), said on the page |
| 12 | Masked average pooling: the class prototype is the mean of the feature map over the pixels of the support masks; a background prototype over the rest; each query pixel takes the nearest prototype | Wang, Liew, Zou, Zhou, Feng, "PANet", arXiv 1908.06391v2 (7 Feb 2020), section 3 and equations 1, 2 | T | cosine distance in the paper; squared distance in our hand example, said so |
| 13 | PANet reports mIoU 48.1% (1-shot) and 55.7% (5-shot) on PASCAL-5i | same, abstract | A | authors' numbers, VGG-16; quoted, if at all, in an own row with data and shots, no difference taken |
| 14 | PASCAL-5i: 20 classes in four folds of five; training masks are "modified so that any pixel with a semantic class [not in the training set] is set as the background class" | Shaban, Bansal, Liu, Essa, Boots, "One-Shot Learning for Semantic Segmentation", arXiv 1709.03410v1 (11 Sep 2017), section 5 | T | this is the overlap of section 2, written into the masks |
| 15 | Their 1-shot mean IoU by fold: 33.6, 55.3, 40.9, 33.5 (mean 40.8); 1-NN baseline 25.3, 44.9, 41.7, 18.4 (mean 32.6): on fold 2 the nearest-neighbour baseline is ahead by 0.8 while the mean favours the method by 8.2 | same, Table 1 | **I** (page 7 rendered at 110 dpi and read) | one run per fold as printed; their metric as they define it; shown as an example of spread between class splits, not as a ranking of today's methods |
| 16 | "Foregoing episodic training and using only standard cross-entropy training on the base classes", their inference is "competitive ... in the 1-shot scenarios"; with more shots they report about 5% and 6% over the previous best on PASCAL-5i at 5 and 10 shots | Boudiaf, Kervadec, Masud, Piantanida, Ben Ayed, Dolz, "Few-Shot Segmentation Without Meta-Learning", arXiv 2012.06166, abstract | A, T | their inference (RePRI) is transductive: it uses the query picture's own unlabelled pixels and a guess of the foreground share. The page says so and links M12. Version stamp not recorded: stage 2 notes it |
| 17 | Episodic training "implicitly assumes that testing tasks have a structure (e.g., the number of support shots) similar to the tasks used at the meta-training stage" | same, introduction | T | authors' argument |
| 18 | Everything in section 6 | our pilots | run | tuning worlds; not for the page |

**Left out on purpose.** That pretraining pictures contain the novel classes: I know the argument but opened no paper that states and measures it, so section 2 names it as a question to ask of any result, with a link to M3 and M30, and cites nothing for it. Meta R-CNN and later transformers-based few-shot detectors: not opened, not described beyond "relatives exist". Current systems that take text or a click (open-vocabulary detectors, promptable segmenters): one dated sentence each with links to the published lessons that read those papers; no claim of mine.

## 13. Questions for the reviewer

1. **Budget.** Stage 1 used 8.3 of 22 minutes; the full plan needs about 26 in all. Extra 6 minutes, or the cut of section 7?
2. **Scope of section 9.** Segmentation is one section with a hand example and a small unpiloted table. Is that the right weight for a title that names both, or should the measured part be dropped in favour of the hand example and the published record?
3. **The forced list of 10 boxes.** Every arm reports its first 10 boxes per sheet, so "found" is generous and "found, strict" is the sharper figure. I print both. Would a reviewer prefer one, with a score limit chosen on tuning worlds instead?
4. **Is the template arm at its best?** It uses the true cut-outs, every scale, the best of the five per kind. Not tried: small turns of the template, a mirrored copy (moths are already symmetric), templates cut as windows. Step 0 can add turned copies if wanted; that is still "no learning".
5. **Which simple method is missing?** Planned: either-finder, dark-blob finder, untrained features, random names. Not planned: nearest example in *pixels* with windows as examples (between B and C); it is one line and I will add it unless told otherwise.
6. **Border with M3.** I use "overlap" and "leak" in M3's sense and call the unboxed new moths an overlap that becomes a leak because the new kinds are what is new at the exam. Is one sentence and a link enough there?
7. **All-layer fine-tuning** was ahead of last-layer fine-tuning on world 902 once it ran 3,000 steps (.922 against .786), the opposite of the paper's order at low shots. Our network is tiny and its "feature extractor" is two layers; the page will state both sides' conditions and not explain the paper away. The final worlds decide the wording.

## DESIGN READY

Story in ten lines:
1. Hana's moth sheet: nine in ten right on cut-outs, 0.6 on whole sheets. What was lost?
2. The task: old kinds with many boxes, new kinds with five; K counts boxes; the exam can ask for both.
3. A split by kind does not split pictures: new kinds stand unboxed in the past, and around the five examples (M3 owns the split; linked).
4. One AP, three failures: missed, misnamed, empty box named; exactly 0.5 each by hand.
5. So score apart: found; named given found; named from true boxes; AP after one repair by the answer key.
6. The plain baseline: fine-tune the last layer (and all layers as its rival); what the last layer of a detector holds.
7. Compare instead: untouched finder plus nearest example; an episodic namer; and templates with no learning.
8. Swap finder and namer one at a time: with a clean past the finder is fine and the join loses the points.
9. With the new kinds unboxed in the past, the untouched finder passes over them; retraining its last layer recovers it.
10. Draws of the five and class splits move scores as much as methods differ; the same in the papers; masks from five examples follow the same pattern.

Pilot numbers (tuning worlds 901 and 902, K = 5, AP50 over the four new kinds, draw 0 unless said):
- Clean past, world 901 / 902: find-then-nearest-example .762 / .783; templates .704 / .581; all-layer fine-tuning .676 / .802 (.922 with 3,000 steps on 902); last-layer fine-tuning .635 / .786. Ceiling with many named examples .923 (901, overlap sheets).
- Parts, clean past: untouched finder found .961 / .941 (strict .859 / .772); naming from true boxes .74 to .99; naming on own boxes .57 to .93; AP from true boxes .92 to .99.
- Overlap (new kinds unboxed on past sheets): untouched finder found .854 / .776 (strict .576 / .365), its AP .591 / .582; last-layer fine-tuning found .990 / .927; templates unchanged by construction.
- Equal AP, unequal parts (901): .635 with named .823 against .638 with named .574.
- Five draws of the five examples (902, clean): last layer .575 to .786 (sd .084); all layers .643 to .874 (sd .092); templates .508 to .645 (sd .059); find-then-name .684 to .787 (sd .042). Gaps between neighbouring means .05 to .14.
- A first claim that failed and was dropped: "overlap helps naming".

World used: the moth sheet (Hana; 48 x 48 generated sheets, 16 kinds per world, 12 old and 4 new, leaf bits and twigs as non-moths, exact boxes and masks; two conditions that differ only in the past sheets). NumPy, one thread, a 1,815-window grid and a 102-128-64 network shared by all arms.

Open questions: budget (8.3 min used; plan needs about 26 in all, cut written down in section 7); weight of the segmentation section, which is not piloted; forced 10-box list against a score limit; whether the template arm should get turned copies; all-layer fine-tuning ahead of last-layer on one world, with lists still climbing for it and for templates (widened in step 0 for all arms before any final world).

## Design review

Independent design review, 26 December 2026. Verdict: **APPROVED WITH CHANGES**. The story, the world and the plan to score finding and naming apart stand. The changes below are conditions for stage 2; none needs a new design.

Reviewer's programs and logs: `<scratchpad>/fewshot-detect/review/` (`rv_score.py` own AP50, `rv_hand.py`, `rv_world.py`, `rv_c.py`, logs `rv_901.log`, `rv_902.log`). Processor time used by the review: 2.1 minutes of 5 (25.2 + 26.6 + 26.5 + 45.6 s; hand cases under 1 s). One detector was trained twice (world 7741, clean and overlap); everything else learns nothing. Reviewer's world 7741 is used up; worlds 901 and 902 were rebuilt (exam sheets and draw 0 only) to compare like with like. No final world was generated.

**My scorer agrees with the pilot's.** Written without looking at `ap50`, it returns the pilot's template row to three digits on both tuning worlds (901: AP .704, found .971, strict .839, named given found .653, from true boxes .956; 902: .581, .945, .909, .667, .973). The pilot's numbers are what its definitions say. The definitions are the problem, see 1.

### Changes, in order of weight

**1. The scorer's rules do not yet match the hand example (must be fixed before any run).**
- *Area rule.* The three hand cases are exactly 0.5 only with the all-point area. With the 101 recall points of Object Detection's `ap.py`, which the design says it follows, P and Q give 51/101 = 0.505 and R gives 0.5 (run). Keep the all-point area, and say in one sentence that the detection lesson samples 101 recall points and what P becomes there. nlpcv-terms.md already demands "state the envelope and recall points".
- *One name or every name.* The pipeline lists each box under every kind ("each box carries a score for every kind"); the hand case P assumes that a misnamed box is not listed for the true kind. Under the pipeline's rule P is not 0.5: the two misnamed boxes still score for the true kind and are counted right, AP = 1.0 with nothing else on the list and 0.854 with three low empties between (run). On real sheets the two rules differ by more than the arms do: templates on world 901, .704 (every kind) against .584 (one name); 902 .581 / .518; 7741 .615 / .561. **Ruling:** the main score lists each box once, under its best name, with score = objectness x that name's probability. That is the form of `ap.py`, of the hand cases, of Lab 3 and of "named, given found". The every-kind listing is printed beside it in one column, with the sentence that real detectors list a box under each class above a score limit. A ranking is called settled only if both columns agree in sign.
- *Ties.* Equal scores are one step: precision is read at the end of a tied group. R with all eight scores equal gives 0.5 wrong-first, 1.0 right-first, 0.5 by the group rule. On real sheets the "winner only" template form moved by .01 with the order (.636 / .634 / .624 on 901). State the rule on the page and test it.
- *The identity in 5.2 is false as written.* "Names set right" as defined (and as coded in `lab.py`: boxes not on a moth keep their name and score) does not make precision 1. Over 400 random lists, AP differed from found in 253 when empties kept their names, and in none when they were silenced (run). The pilot's gap "names fixed up to .06 below found" was put down to duplicates; it is mostly this. **Ruling:** define the *answer-key namer*: a box with IoU >= 0.5 on a moth gets that moth's kind, every other box says "nothing", one box per moth is kept (the one with the highest objectness). Then AP_c = found_c exactly, with the all-point area only (it failed 259 of 400 times with 101 points). The TIDE-like repairs (misnamed set right; empties removed; part boxes removed) stay as separate columns and carry no identity.
- *Found is a mean over kinds* in that identity. The pilot's "found" is pooled over all new-kind moths (3 of 4 and 0 of 1 pool to .60, mean over kinds .375). Print the mean over kinds wherever AP stands beside it, and say which one a column is.
- *Duplicates are possible, and rare.* On 68% of new-kind moths two grid windows exist that both reach IoU 0.5 and both survive the box rule (a 14 x 8 box under two 8 x 8 windows: IoU .571 each, .143 with each other). They occurred 0 to 2 times in about 210 moths for the arms I ran. Rules: found counts the moth once; "named, given found" reads the box with the best IoU (reading the best-scoring box instead changed one case in about 7,000); the second box is wrong in AP. Several moths of one kind on a sheet: a box takes the free moth it overlaps most, as in `ap.py`. A box cannot reach IoU 0.5 with two moths, since moths do not overlap.
- *Their question 3 (the 10 boxes).* Every arm goes through the same box rule and reports its first 10 boxes: confirmed in `evaluate2`. **Ruling: fixed count for all arms, no tuned score limit in the main table**; AP already sweeps the limit, and objectness has a different scale in every arm. Print found at m (strict) and at 10; found at 2m equalled found at 10 within .03 everywhere, so a third column is not needed. A random finder finds .10 to .11 in 10 boxes, so 10 is not a free pass by itself; a dark-blob rule is, see 2. Say what m counts (all moths on the sheet, old and new).

**2. "Finding carries over" is not shown by C1. A rule that learns nothing finds as much.** A window scored by "darker than its 2-pixel rim" (no moth ever seen) finds, in 10 boxes / strict: .976 / .746 (901), .904 / .776 (902), .954 / .844 (7741). The untouched trained finder with a clean past: .961 / .859, .941 / .772, .968 / .821. On a white sheet with at most seven dark things and ten boxes, finding is easy for anything. Consequences:
- The dark-blob finder moves from "control (c)" to a main row of sections 6 and 7, and C1 becomes a comparison: untouched finder minus dark-blob finder, clean past, with its interval. "Finding carries over from the old kinds" may be written only if the trained finder is ahead at strict found; otherwise the page says that finding is easy here because of the sheet, by construction.
- The overlap result gets its honest and stronger form: with new kinds unboxed in the past, the trained finder falls *below* the rule that learned nothing (strict .576, .365 and .628 against .746, .776 and .844; three worlds, one of them mine, pilot evidence only). The finals test it as a paired difference.
- Opening and answer: "finding was not the hard part" needs "on these sheets, where a moth is a dark thing on white".

**3. The simple rivals were not in their best form; each gained about .1 from one change.**
- *Templates* (their questions 4 and 6). Cut square and with five turned copies, beta 160: .826 on 901 (pilot form .704), .647 on 902 (.581), .754 on 7741 (.615). Cut as grid windows, beta 160: .804, .712, .697. So templates lead the pilot's table on 901 (best learned arm there .762) and stay last on 902, closer. Step 0 searches for the template arm: cut (tight box, square, grid windows), turned copies (none, 5), beta 40 / 160 / 640 / winner only, and the "nothing" dial below. A scale search is already in the window grid (five sizes); say so. The pilot form stays as a labelled row ("first form").
- *Nearest example with a way to say "nothing"* (my addition to their question 5). The compare arms can only spread a box's score over 16 kinds. One dial, "nothing" as a seventeenth name at a fixed distance, raised the untouched finder + nearest example on 7741 from .643 to .729 (clean) and from .578 to .647 (overlap); raising objectness to a power gave .694. The best value (0.5) was at the end of my list, so the list must reach further down (0.125, 0.25, 0.5, 1, 2, none). Every arm that names by comparison (nearest example, class mean, episodic mean, templates) gets this dial, tuned alike on the tuning worlds. The fine-tuned arms have it already: their background row is refitted. Say that on the page; it is part of why they differ.
- *Their question 5:* yes, add nearest example in pixels with windows as examples; my "grid windows" template row is that arm.
- *All-layer fine-tuning.* It was still climbing at 3,000 steps. Step 0 runs 1,000 / 3,000 / 10,000 as planned, but 10,000 steps cost about 17 s a draw. **Ruling:** the finals use the best setting up to 3,000 steps for the main row; if 10,000 is better in step 0, it is run on worlds 4401 to 4403 (draw 0, both pasts) as the three-times-length check and printed beside, and the main row says "at 3,000 steps". Last-layer gets the same check, as planned.
- *Choosing settings on one draw is choosing noise.* One draw moves a fine-tuned arm by .08 (sd); the last-layer list differs by less along its whole length. Settings of both fine-tuned arms are chosen on the mean of 3 draws per tuning world, or fixed at the paper's values (cosine scale 20, last layer only) and said to be so.
- The plan "widen for all arms alike" is concrete enough for the fine-tuned arms and tau. It was not concrete for templates (form of the cut) or for the "nothing" dial; with the lists above it is.

**4. All layers ahead of the last layer on one world (their question 7).** The page may print the measured order with its interval and both sides' conditions, and nothing about which condition causes it. Ours: a 102-128-64 network trained from nothing on 500 small sheets of 12 kinds; the "feature extractor" is two layers; no box regression; K = 5; background windows from the five example sheets in the fine-tuning set; one tuning world at 3,000 steps. Theirs (Wang et al., running text): Faster R-CNN with a ResNet-101 backbone, PASCAL VOC and COCO, feature extractor fixed, box classifier and regressor refitted, learning rate reduced by 20, a balanced set of K shots per class. **No sentence about real detectors may be drawn from our order**, in either direction. The old kinds belong in the same table: the paper's case for the last layer includes what is kept on base classes, so AP on old kinds before and after stands beside AP on new kinds on the short route, not only in 4b.

**5. BY CONSTRUCTION: the unboxed past (their section 2, my question 4).** The overlap condition is built to teach the finder that new kinds are background. The page says so in those words where the condition is introduced and again at the result ("we built it in; the size of the effect is ours"). Its counterparts in the literature are sourced and may be cited as follows, no further: Shaban et al. state that training masks are changed so that pixels of classes outside the training set become background (read: the benchmark's own construction, for masks); Qiao et al. state as a reason for their design that a proposal that is background in base training is likely to be foreground in fine-tuning (stated, not measured in isolation); Kang et al. state that only annotations of base classes are given in base training (the paper does not say whether pictures showing novel objects are kept; the page says "the paper does not say"). No opened paper measures the size of this effect for detection: the page says that too. My run supports the mechanism in a third world: mean objectness of the untouched finder on true new-kind boxes .886 clean against .666 overlap, old kinds .996 against .994.
**"Pretraining pictures contain the novel classes": ruled out as a statement of fact.** No paper was opened for it, and our world has no pretraining stage, so it is not even our construction. It may stand only as a question the reader should ask of a result, with links to M3 and M30, in one sentence, without "often", "usually" or any benchmark's name. It also leaves the list "three ways a detection split overlaps where a classification split cannot": it is not special to detection. That list has two entries (unboxed in the past; unmarked around the five examples).

**6. What the design may claim from two tuning worlds whose order disagrees.** Nothing about which method is ahead. With the best forms of 3 the disagreement grows (templates first on 901, last on 902). Answer paragraph, opening numbers and the ten-line story are all provisional; the sentence "the points were lost in the join" waits too, because the template arm's join cost depends on how its examples are cut: with examples cut as grid windows, like its own boxes, named given found rose from .653 to .810 on 901 (above its .698 from true boxes) and from .667 to .728 on 902, and did not move on 7741 (.678 to .680). That supports the author's after-the-fact explanation on two worlds of three; it stays marked as found after scoring until the planned control decides. Success lines are fixed below.

**7. Sources (ledger checked against `<scratchpad>/fewshot-detect/papers/`).**
- Every quoted passage of rows 1 to 6, 8, 9, 11, 12, 14, 16, 17 was found in the saved running text (search on the flattened text): "roughly 2~20 points" (abstract) and "about 2~20 points" (Table 1 caption); "fine-tune only the box classification and regression networks, namely the last layers"; "reduced by 20"; alpha = 20; "around 15 points lower ... in the 1-shot case on split 1"; "after around 30 runs"; 30 repeated runs on PASCAL VOC, 10 on COCO; "only annotations of the base classes are given", three splits, k = 1, 2, 3, 5, 10; "more error-prone than localization", "over 20 points"; the DeFRCN sentence; TIDE's thresholds 0.5 and 0.1 and "drastically misrepresents"; PANet's equation 1 and "48.1% and 55.7%" (abstract); Shaban's mask sentence; Boudiaf's abstract sentences and "implicitly assumes".
- Row 15 (Shaban et al., Table 1): I read `shaban_p7.png` myself. 1-shot, "Ours" 33.6, 55.3, 40.9, 33.5, mean 40.8; 1-NN 25.3, 44.9, 41.7, 18.4, mean 32.6. Correct. Two conditions: the fold is the one the paper numbers i = 2, the third of four: say "the third fold (the paper's PASCAL-5^2)"; and print the paper's other rivals in that table beside the two rows (LogReg, Finetuning, Siamese), per the brief, each read from the page image.
- No other table figure is quoted. The TFA baseline rows exist only as extracted table text: stay unquoted, as planned.
- The 15 points are at 1 shot. The summary in section 1 ("about 15 AP50 points too high in one setting") must name the setting: 1-shot, split 1, PASCAL VOC, mean of 40 draws. Our lesson uses K = 5: say that the paper's figure is for another K.
- Where the texts came from: `papers/x.py` extracted them from eight PDFs saved by the session's fetch tool (`tool-results/webfetch-*.pdf`). Seven texts carry the arXiv stamp, matching the ledger: 2003.06957v1, 1812.01866v2, 2103.05950v2, 2008.08115v2, 1908.06391v2, 1709.03410v1, and 2012.06166v2 of 29 March 2021 (the ledger lacked this stamp: enter it). DeFRCN's text carries no stamp: stage 2 records the version from the arXiv abstract page or cites without one. The folder holds no log of the fetch addresses, so "all from arxiv.org, none refused" is the author's statement; nothing I saw contradicts it. I fetched nothing. The strict rule stands for stage 2: a refused, bot-checked or permission-stopped document stays unread, no other route.
- Row 13's "VGG-16" and row 16's "transductive" are in the texts.

**8. The segmentation half (their question 2).** The title stays (ids and titles are stable, and the brief gives M44 "prototype masks"). The weight is honest only with these conditions: (a) the mask table is piloted on a tuning world in step 0 before any final world; an unpiloted table may not meet the finals; (b) under the opening, one sentence of scope: the detection half is measured on eight worlds, the mask half is shown by hand, by the published record and on three worlds (or the number reached); (c) the brightness cut is expected to win "where" on a white sheet: if it does, section 9, section 10, the closing table and Readiness say so; (d) the story's line "masks follow the same pattern" becomes "masks follow the same accounting; we tested it only this far" unless the table shows the pattern with its interval; (e) fallback as written (one world, "no interval"), and then the published record carries the section: Shaban's table with all its rivals, the mask rule of PASCAL-5i, PANet's hand formula.

**9. THE BUDGET: 28 processor minutes in all; stop and ask at 25.** 8.3 are used, 19.7 remain. Eight final worlds stay. The author's bill is too low: `p4` took 72 s for one world and condition with 25 arm scorings, so the finals as planned (16 world-conditions, 3 draws, about 20 scorings a draw) would cost 30 minutes or more, not 9. Conditions:
- First act of stage 2: restructure so that boxes are kept once per finder and namers score only the kept boxes; then time one whole world on 903 (both pasts, 2 draws, every arm) and print the projected total before anything else runs. Add up after every call.
- Worlds before draws. With world spread near draw spread, 8 worlds x 2 draws gives a narrower interval over worlds than 5 worlds x 3 draws at about the same cost (roughly +/- .10 against +/- .14 for a paired difference with sd .1 each). The 5-world cut is refused.
- If the projection passes 28, cut in this order and say each cut on the page: (1) the episodic namer keeps one schedule (1,500 episodes) and its three-times check on two worlds; (2) the 3 x 4 grid of section 6 on draw 0 only; (3) the mask table on two worlds; (4) 2 draws on worlds 4403 to 4408; (5) the weak-detector control on one world with last layer, best templates and ceiling only. Never cut: the eight worlds, the 10 draws on worlds 4401 and 4402, step 0's widening, the dark-blob row, the "nothing" dial, the two score columns.
- Tuning seed 901 is also M45's tuning seed and appears in four other lessons' lists: harmless, the generators are different programs. Say so once in data-provenance.md.

**10. Borders and words.**
- AP is recalled, not re-taught: two lines and a link to Object Detection, plus the two stated differences of 1 (all-point area; one name per box is the same there). IoU, NMS, the envelope: one sentence each at first use, as planned. Section 3's "AP reminded on four moths" is the hand example, not a second derivation.
- M3 owns the split: its rule in one sentence and a link is enough (their question 6). By M3's definition the unboxed new kinds are a leak (the shared unit is new in use). Add the one thing M3 does not say: this leak lowers the score of an arm that keeps its finder. Whether it flatters any arm is not settled (naming from true boxes moved .917 to .805 on 901 and .922 to .986 on 902).
- Prototypes are M10's (the batch table calls the row M10; section 2 has it right). Masked average pooling is new here.
- "Oracle": nlpcv-terms.md says "put the right answer in" / "from the truth". Use *by the answer key*, never "oracle" outside the paper's name for it.
- M46 has flies with bodies and beads at an angling club. Moths with a body line are another thing; no bridge is needed, and none should be drawn.
- Practice worlds: "corner-shop shelf" collides with M42's *shelf* and M30's lens shelf: rename (for example a greengrocer's crates). "Tide-pool photographs" sits near M15's pools and M8's pond: rename (for example shore photographs with a new crab). Hana, the moth sheet, lamp-and-sheet trap: free in sm-terms.md, nlpcv-terms.md, rl-terms.md and neuro-terms.md (searched).

**11. Practice.** No answer stands in the body as designed. Conditions for hand-in: practice 1's list must not be reachable in Lab 3 (the lab has four moths, the practice three: keep it so); practice 5's result at IoU level 0.75 appears in no table, output or lab state, and its solution names the grid (the best window reaches IoU 0.64 to 0.81, so the grid itself causes misses at 0.75); practice 7's figures are checked against section 7's table, which has the same pattern by design; every hint run once.

### Success lines for stage 2 (fixed now; a world's value is the mean over its draws; medians first, then the paired 95% t interval over the 8 worlds, t = 2.365)

| # | Line | Passes if | Otherwise the page says |
|---|---|---|---|
| L1 | Three failures, one score | P, Q, R give exactly 1/2 under the page's rule (all-point, one name per box); test in `score.py`; Lab 3 equals it on every state; the 101-point and every-kind values printed beside | cannot fail if the rules of change 1 are coded |
| L2 | Answer-key identity | AP_c = found_c to 1e-12 for every kind, world, draw and arm | a bug: stop |
| L3 | The unboxed past lowers the untouched finder's found | median over worlds of (clean minus overlap) in strict found is positive and the paired interval excludes 0; the same printed for found in 10 boxes and for mean objectness on true new-kind and old-kind boxes | "not settled on eight worlds", with the three pilot worlds named as pilot |
| L4 | Refitting the last layer gets it back | paired interval of (last layer minus untouched finder), overlap, strict found, excludes 0; printed beside: the dark-blob finder and each arm's own clean value | no recovery, or "recovers only to what a rule without training finds" |
| L5 | Clean past: trained finder against the dark-blob rule | reported either way with its interval, strict and in 10 boxes | "finding carries over" only if the trained finder is ahead at strict |
| L6 | Draws move scores as much as methods differ | on worlds 4401 and 4402 (10 draws, clean): median over arms of the range over draws is at least the median gap between neighbouring arm means over the 8 worlds; sd per arm, every draw shown; share of (world, draw) cases reversing each pair, with its count and interval | "steadier here than in the published record", which is then quoted |
| L7 | The parts can differ at equal AP | L1, plus the list of final rows within .02 AP and over .10 apart in found or named | the hand example alone |
| L8 | Which arm is ahead | no success presumed. All pairs among last layer, all layers, best templates, nearest example with its dial, episodic mean, per past: median and paired interval; "ahead" only if the interval excludes 0 in both score columns | "not settled"; a simple rival winning or drawing is named in opening, sections 6 to 8, 10, closing table and Readiness |
| L9 | The join | per arm, (named from true boxes minus named given found): median and interval, with examples cut as true boxes and as windows | per arm; the "cut alike" reason is marked as found after scoring unless the control decides it |
| L10 | Last layer against all layers | paired interval at each arm's chosen setting and at equal steps; AP on old kinds beside it | measured order with both sides' conditions; nothing about real detectors |
| L11 | Masks | reported only; no line | see change 8 |

Must wait for the finals, in every case: the answer paragraph of section 1, the two opening numbers, any order of arms, the join as the place "where the points were lost", last layer against all layers.

### Computing limit

28 processor minutes for design and lesson together (19.7 left), stop and ask at 25; one whole world timed first; no call holds a slot over 10 minutes; one thread through `small.sh`; the cut order of change 9.

## Answers to the design review and frozen plan (author, 26 December 2026, written before any final world was generated)

No final world (4401 to 4408) has been generated. Programs now live in `public/learn-code/fewshot-detect/` (`moths.py`, `detector.py`, `arms.py`, `score.py`, `pipeline.py`, `tune.py`, `tune2.py`, `choose_settings.py`, `masks.py`, `run_world.py`, `settings.json`); tuning outputs in its `results/` (`tune_90x.json`, `tune2_90x.json`, `tune_lists.txt`, `time903.log`).

### The reviewer's numbers, checked with my own code

| Reviewer's statement | My check | Result |
|---|---|---|
| P, Q, R are exactly 0.5 only with the all-point area and one name per box; 101 recall points give 51/101, 51/101, 0.5; with every kind listed the misnamed case is 1.0 | `score.py`, `test()` | confirmed: [0.5, 0.5, 0.5]; [0.505, 0.505, 0.5]; 1.0 |
| Ties must be one step (wrong-first .5, right-first 1.0) | `test()`: eight equal scores in both orders | both orders give 0.5 under the group rule |
| "Names set right gives found" is false as coded; true only for the answer-key namer with the all-point area | 400 random lists in `test()`, and an assertion on every scored arm in `pipeline.py` | holds in all 400 lists and in every arm scored so far (about 1,600 scorings on the tuning worlds) |
| A dark-blob rule finds as much as the untouched trained finder with a clean past | tuning world 903, 200 exam sheets (`time903.log`) | dark blob: strict .780, in 10 boxes .951; untouched finder, clean past: .751 and .938 |
| The unboxed past lowers the untouched finder below that rule | same run | overlap: strict .571, in 10 boxes .880 |
| Templates gain about .1 from their form | `tune_lists.txt`, mean of three tuning worlds | tight, beta 40: .612; square with turned copies, beta 160: .737 |
| A "nothing" dial adds .09 to nearest example | same | .582 without, .612 with (three worlds). Smaller than on the reviewer's world; the dial is kept |
| The two listings differ by .05 to .12 | same | by .03 to .15 depending on the arm (for example nearest example .612 against .740) |

### What changed since the design

1. **The world's two pasts are now twins.** Each past sheet is generated once with 1 or 2 moths of new kinds on it; its clean twin is the same picture with those places left empty (`make_sheet`). The pilots drew the two pasts separately. Named boxes are identical in both pasts (tested). On average 0.85 unboxed moths per sheet stand beside 1.84 named ones (world 903). The pilot numbers of section 6 belong to the earlier construction and are not comparable; nothing of section 6 goes on the page.
2. **Scorer** (change 1): `score.py`. All-point area; ties are one step; a box takes the free moth it overlaps most; **main score = one name per box** (listed only under its best kind, score = objectness x that name's probability); "listed under every kind" printed beside; found counts a moth once, strict = within the first m boxes (m = all moths on the sheet), in 10 = within the 10 boxes every arm reports; beside AP, found is the mean over kinds; named given found reads the box with the best IoU; answer-key namer with its identity asserted in every scoring; repairs (misnamed set right, empty boxes removed, part boxes removed) as separate columns without an identity.
3. **Dark-blob rule** (change 2) is a main finder: `arms.dark_blob`, a window's mean darkness minus that of its 2-pixel rim. It is in the main table with the nearest-example namer, in the grid, and in every found table.
4. **Rivals in their best form** (change 3): searched in step 0, lists in `results/tune_lists.txt`. Every comparing namer has the "nothing" dial.
5. **Words** (changes 9, 10): "by the answer key"; practice worlds renamed (a greengrocer's crates; shore photographs with a new crab); class means are credited to Prototypical Networks.
6. **Left out for good:** the "either" finder of the design (not asked for by the review; the dark-blob row answers the same question); "pretraining pictures contain the novel classes" as a fact (it stays as one question, without a benchmark's name); the third entry of the "ways a detection split overlaps" list.

### Step 0, done (tuning worlds 901, 902, 903; both pasts; 3 draws of the five examples; AP over the new kinds, one name per box; `tune.py` on 120 exam sheets, widening in `tune2.py` on 60 with each earlier best repeated)

| Arm | Lists | Chosen | Where the best lay |
|---|---|---|---|
| Last layer | plain or cosine (s = 20); decay 0, 0.01, 0.03, 0.1; steps 300, 1,000, 3,000; rate 0.01 | plain, decay 0.01, 1,000 steps (.626; cosine best .476) | inside: decay 0 < 0.01 > 0.03, steps 300 < 1,000 > 3,000 |
| All layers | rate 0.001, 0.003, 0.01; steps 300, 1,000, 3,000 | rate 0.003, 1,000 steps (.662) | inside on both lists |
| Templates | cut tight, square, grid windows; turned copies none, 4, 8 (wider); beta 40, 160, 640, winner only; "nothing" at correlation 0.3 to 0.9 | square cut, 8 turned copies over +/- 0.25 rad, beta 640, nothing at 0.8 (.755 on 60 sheets; 4 copies .742) | **turned copies: at the end of their list** (8 copies ahead of 4 by .013). Not widened again: one more round costs about 3.5 processor minutes (below). The page says that the template arm could gain from more copies. Beta is flat from 640 up; the dial is inside for the every-kind column |
| Nearest example (detector's hidden numbers) | tau 1, 3, 10; nothing at 0.015 to 2, or none | tau 3, nothing at 0.125 (.612) | flat below 0.125 (.594 at every lower value on 60 sheets); the earlier value is kept |
| Class mean (the same numbers) | the same lists | tau 3, nothing at 1 (.401) | inside |
| Episodic class mean | tau 1, 3, 10, 30; nothing at 0.125 to 2 | tau 3, nothing at 1 (.439); 1,500 episodes | inside |
| Examples cut as true boxes instead of as windows (control for L9) | nearest example .338 against .582; class mean .340 against .395; episodic .366 against .399 | examples are cut as windows | - |

**Mask table, piloted** (change 8; world 903, 40 exam sheets, draw 0): where / which / mean IoU over new kinds. Prototype under the mask .232 / .208 / .089 (clean past); nearest example pixel .477 / .572 / .254; brightness cut, then nearest kind prototype .637 / .213 / .121. On an untrained network: .185 / .095 / .021; .342 / .468 / .167; .637 / .085 / .044. So the brightness cut wins "where", as the reviewer expected, and the prototype under the mask is the weakest of the three here. Section 9, section 10, the closing table and Readiness will say so; the story line reads "masks follow the same accounting; we tested it only this far".

### Finals, fixed now

**Worlds** 4401 to 4408; 500 past sheets per past (twins), 200 exam sheets, detector seed = world + 7, 3,000 steps. **Draws** 0 and 1 of the five examples on every world and both pasts; draws 2 to 9 in addition on worlds 4401 and 4402, clean past. A world's value is the mean over its draws 0 and 1.

**Main rows (every draw):** last layer; all layers; templates; untouched finder, then nearest example; untouched finder, then episodic class mean; dark-blob rule, then nearest example. **Draw 0 only:** the grid (finders untouched, last layer, templates, dark blob x namers last-layer rows, nearest example, episodic mean, templates); untouched finder with class mean; nearest example without the dial; nearest example on a network that was never trained; random names; random boxes; nearest example with examples cut as true boxes; templates in their first form (tight, beta 40, no dial) and cut as grid windows. **Per past, once:** the untouched finder's objectness on the true boxes of new and old kinds.
**If the computing limit allows (see below), in this order:** masks on worlds 4401 and 4402; three times the steps for last layer and all layers on worlds 4401 to 4403 (draw 0, both pasts); the episodic encoder at 4,500 episodes on worlds 4401 and 4402; the ceiling (every moth of every kind named on the overlap sheets) on world 4401; the weak-detector control on world 4401 (last layer, templates, ceiling).

**What each row is given.** Past sheets with the old kinds boxed: both fine-tuned arms, the untouched finder, the episodic encoder. The five examples: every arm. Nothing else: templates and the dark-blob rule never see a past sheet. No arm sees an exam sheet.

**Success lines.** L1 to L11 exactly as in the design review (table "Success lines for stage 2"), with these particulars: every line is computed in both score columns where it speaks of AP; "strict found" and "found in 10 boxes" are means over kinds; intervals are paired 95% t intervals over the 8 worlds (t = 2.365), medians printed first; L2 is asserted inside every scoring; L6 uses the four arms last layer, all layers, templates, nearest example on worlds 4401 and 4402; L10 compares the two fine-tuned arms at their chosen settings, which are also equal steps (1,000 each), with AP over the old kinds beside. Sentences that wait for the finals: as listed by the reviewer.

**If a line fails** I report it before writing the page.

### Processor bill and the request it forces

Used so far: stage 1 8.3; timing run on 903 0.9; step 0 lists 6.7 (three worlds, 3 draws, both pasts); three starts lost to my own error (a missing key in the quick scorer, found after 15 s each) 0.8; widening and mask pilot 3.3; small tests 0.1. **Total 20.1 of 28 minutes.**
My estimate of step 0 (4.5 minutes) was too low by a factor of two; the three lost starts are mine.
Measured on 903 (200 exam sheets): world and exam windows 7 s, episodic encoder 1.6 s, two detectors 10.4 s, one draw on one past 3.4 s, template boxes 3.6 s a draw (720 templates), draw-0 grid and controls 4 s. One final world: about 44 s.
**Projection:** finals 8 x 44 s = 5.9 min; draws 2 to 9 on two worlds 1.9 min; the "if the limit allows" list 2.0 min; checks 0.1. **Total 30.0 minutes. That passes 28, so I stop here and report it, as instructed.** Without the "if the limit allows" list the total is 27.9, with no room to spare.

## Finals: what came out (author, 26 December 2026)

Raw scores: `public/learn-code/fewshot-detect/results/world_4401.json` to `world_4408.json`; summary printed by `make_results.py` into `results/summary.txt`; every sentence and number of the page is checked by `check_claims.py` (4,390 checks, 0 failures; `--selftest` spoils one raw score and the check reports it).

| Line | Result (8 worlds; mean and 95% t interval of the paired difference unless said) | Met |
|---|---|---|
| L1 three failures, one score | 0.5, 0.5, 0.5 exactly; 0.505, 0.505, 0.5 with 101 points; 1.0 for the misnamed case with every kind listed; Lab 3's model equals the Python scorer in all 35 states | yes |
| L2 answer-key identity | asserted in every scoring; rechecked on every saved row | yes |
| L3 unboxed past lowers the untouched finder | strict found .806 to .548: +0.26 (0.23 to 0.29), median 0.28; in 10 boxes +0.09 (0.07 to 0.11); objectness on true new-kind boxes .903 to .570, old kinds .995 to .991. Below the dark-blob rule by 0.20 (0.15 to 0.26) | yes |
| L4 refitting the last layer gets it back | above the untouched finder by 0.29 (0.25 to 0.33), above the dark-blob rule by 0.09 (0.05 to 0.13), 0.06 (0.05 to 0.07) short of its own clean value | yes |
| L5 trained finder against the dark-blob rule, clean | strict +0.05 (0.00 to 0.11): lower end 0.001, reported as a hint; in 10 boxes 0.00 (-0.03 to 0.04), not settled. The page does not claim that finding carried over | reported |
| L6 draws against gaps | median range over 10 draws .138 against a median gap of .022 between neighbouring arm means; last layer against all layers reversed in 12 of 20 single draws | yes |
| L7 equal AP, unequal parts | 12 pairs within .02 AP and over .10 apart in strict found or naming | yes |
| L8 which arm is ahead | templates ahead of every other arm in both columns and both pasts (two intervals end near 0 and are called hints); last layer, all layers and nearest example not settled among themselves; episodic mean behind last layer, nearest example, templates; 7 of 15 pairs not settled (clean) | reported; the simple rival wins and is named in opening, sections 6, 7, 10, the closing table and Readiness |
| L9 the join | named from true boxes minus named given found: last layer 0.09 (0.06 to 0.13), all layers 0.11 (0.04 to 0.17), templates 0.15 (0.11 to 0.20), nearest example 0.11 (0.07 to 0.14). Control: examples cut as true boxes give the nearest example a join of 0.39 and 0.27 less AP; for templates the grid-window cut shrinks the join but not the AP gap (not settled) | yes; the "cut alike" reason is decided by the control for the nearest example and left open for templates |
| L10 last layer against all layers | new kinds +0.02 (-0.07 to 0.11) clean, +0.04 (-0.03 to 0.10) overlap: not settled; old kinds -0.07 (-0.12 to -0.03) and -0.09; strict found -0.08 and -0.06. Both chosen settings have 1,000 steps | reported with both sides' conditions |
| L11 masks | pilot on tuning world 903 only; brightness cut wins "where" (.64 against .48 and .23); not run on final worlds | reported; "tested only this far" |

No success line failed. Controls: the "nothing" dial +0.03 (0.01 to 0.06); untrained network 0.44 against 0.68; class mean 0.46 against 0.68; random names 0.01; random boxes found 0.14 in 10.

**Extras run and not run.** Run: weak-detector control (world 4401), ceiling (4401: .887), three times the length for last layer, all layers and the episodic encoder (worlds 4401 and 4403, draw 0), AP over the old kinds before fine-tuning (4401: .847). Not run: masks on final worlds; the three-times check on world 4402; practice 5's solution. The plan put masks on worlds 4401 and 4402 first among the optional runs; the other optional runs were made together with the final worlds instead, and no computing time was left for the masks. (Practice 5 was later run once on world 5001 during the closing check, outside this bill.)

**Processor bill.** 29.7 minutes of the 32 allowed (29.67 from the unrounded times in the logs; rounded items add up to 29.6) (itemised in `public/learn-code/fewshot-detect/data-provenance.md`).
