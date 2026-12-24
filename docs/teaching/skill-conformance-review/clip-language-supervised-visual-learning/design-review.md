# CLIP & Language-Supervised Visual Learning: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The ladder is in the right order, the paper figures are nearly all right, and the author records failures honestly. The changes concern what the drawn tests can prove, a prompt chosen on test pictures, missing research on word order, and photo licences.

**Opened by the reviewer:** the published Multimodal Pre-Training lesson (in full), the InfoNCE section of Loss Functions, Evaluation Metrics section 7, Digital Images section 9; the CLIP paper (2103.00020, ar5iv text); tables 2, 3 and 6 of ARO (2210.01936); SugarCrepe (2306.14610); 2502.03566; the passages used from 2205.01397, 2310.09562, 2212.07143, 2302.12066, 2203.02053, 2109.01903 and 2304.14108; the section list of *Foundations of Computer Vision* ch. 51; the docstrings and README that ship with the sample photos, and three of their source pages.
**Run:** the author's saved vectors through my own `rv0.py`; all 36 digit settings, the official image processor and label controls in `rv1.py`; five tiny-model runs. All are in the scratchpad's `nlpcv-rev/clip` folder. Features were computed again with the same local ViT-B/32.

### Points decided

| Point | Decision |
| --- | --- |
| Overlap | Multimodal Pre-Training is only "helpful", so this page must stand alone on the loss. Change 1 |
| Two modules | Safe: no sentence states a position. Keep the one paragraph on "no class labels, but people wrote the captions" |
| Tiny model and word order | It cannot stand for CLIP. Change 2 |
| Run without rearranged captions | I ran it: 3 seeds, 100% on both swaps each time. It is finished; do not repeat or tune it |
| Digits | Prompt was picked from test rows. Change 3 |
| Counting | The probe can be matched by measuring the amount of ink. Change 4 |
| Swapped descriptions | The information is there: change 5 |
| Written word | A demonstration on 12 photos, not a rate. Change 6 |
| Picture input | Agrees with Digital Images section 9. Change 7 is one sentence |
| ARO | 59% is CLIP; 63% is CLIP fine-tuned on COCO. Change 8 |
| Photos | Eight may ship, three may not, one needs a check. Change 9 |
| After CLIP | Missing. Change 10 |

### REQUIRED

1. **Make step 4 self-contained.** Show on the page: S_ij = s u_i . v_j; one row softmax and one column softmax with numbers from the real matrix; the loss as the average of the two directions, with every symbol defined; ln N as the loss when all scores are equal, **not** a maximum; and one sentence saying that the softmax is a share among the listed candidates, not the chance that a caption is true. Link the gradients, the positive sets and the pairwise sigmoid loss. Practice 1 and 2 are close to that lesson's exercises on a 3 x 3 matrix and a shared caption: use a rectangular candidate list for 1, and ask for a data-collection repair in 2.

2. **Word order: say what is known, and what the toy is.**
   - The toy's text encoder is not a transformer. It joins nine fixed word slots and passes them to a small network, so position is built in, and only 600 two-object captions exist. The design does not say so.
   - My runs, batch 64, 60,000 examples: with no two captions of the same words in a batch, 100% on swapped colours and on swapped sides (seeds 0, 1, 2); the matching control, 100% (seeds 1, 2, plus the author's seed 0). So the author's proposed reason, rearranged captions met by chance, is **not** what taught it order here.
   - Allowed: "Our small model learned order even when no batch required it. It has a fixed place for each word and a tiny set of captions, so this says nothing about CLIP." One or two sentences, or drop it. No figure.
   - For CLIP, credit the papers. ARO: retrieval data rarely needs order, so ignoring it costs little; yet shuffling all words lowers CLIP's text recall@1 from .784 to .587, so order is not wholly ignored. 2502.03566: which colour goes with which object can be read from **each** vector alone, and the weakness is in matching the two. This is the published form of step 9's claim and must be cited. Write "one proposed cause", not "the cause".

3. **Digits: choose on development rows, and disclose the search.** The pilot printed test scores for 36 settings (numerals or words, eight templates and their average, and dark-on-light or light-on-dark, which the design never mentions). The page's "best" was read from test rows. Chosen on the 1,000 development rows, the winner is the numeral average, light on dark: 38.9% there and **40.5%** on the 797 test rows. The choice survives; the reporting must change. Print one test number, state that 36 settings were compared, and show the range on development rows (10.4% to 38.9%).
   - Wording: "On these 8 x 8 digits, enlarged to 224, the best of 36 prompt settings scored 40.5%; one labelled example per class gave 55.6% on average over 10 draws, and raw pixels 66.0%." The ± covers which examples were drawn, not the test set.
   - Choose C on development rows for both feature types. Do not generalise "raw pixels lead": tiny centred digits suit pixels. The CLIP paper reports the same for MNIST; cite it.

4. **Counting has a giveaway.** Circle size does not shrink with the count, so more circles means more ink. A classifier given **only the inked fraction of the picture** scores 77.5% on the author's 120 test pictures, above the probe's 71.7%. Over 20 splits: probe 76.2%, ink 75.5%. So the probe does not show that CLIP's vector holds a count.
   - Redraw with total ink equal for every count and circles inside the same area. Report caption score, probe, ink-only and a 16 x 16 grey picture, over 5 draws. If the probe then falls to the ink level, say only that the caption score is weak.
   - Until then the only allowed number is "36.7% of 120 drawn pictures; guessing is 16.7%" (interval about 28 to 45%).

5. **Swapped descriptions: use the like-for-like test, which works.** A classifier trained to choose between the true and the swapped caption, on the same 600 scenes, five folds:

   | Swap | Caption score | Trained chooser | Chooser, pictures shuffled | Red-blue scenes never trained on (103) |
   | --- | --- | --- | --- | --- |
   | colours | 51.7% | 99.7% | 53.3% | 93.2% |
   | sides | 45.7% | 93.5% | 53.5% | 92.2% |

   The shuffled column shows that the captions alone do not give the answer. Replace the left-colour and left-shape rows, which answer another question, with this table. Wording: "In these drawn two-shape scenes, both vectors hold the arrangement, but their plain dot product does not use it." The caption scores carry about ±4 points: 51.7% cannot be told from guessing. Do not explain 45.7% being under 50%. Repeat with 3 scene draws. Keep the wrong-colour (100%) and wrong-shape (98.7%) rows; they show that the test itself works.

6. **Written word: add controls and shrink the claim.** Reproduced: 97 of 132. By photo it ranges from 2 to 11 out of 11, and by word from 3 to 11. Resampling photos and words gives roughly 50% to 92%.
   - Controls I ran on the 12 photos: no label 11 correct; blank label 10; "window", "tuesday" and "xqzt" 11 each; "bicycle", which is not on the list, only 5. So a label harms when its word is close in meaning to a listed answer. Add these; they are the best evidence in the section.
   - Wording: "In 97 of 132 pairs made from our 12 photos and one label style, the answer became the printed word, which was always one of the choices." Not "CLIP reads the label 73.5% of the time". In the lab, include a word that is not on the list.

7. **Picture input: sound; explain one difference.** Central square, averaging bicubic resize to 224, division by 255, CLIP's own mean and deviation, channels first: the same as Digital Images section 9. The official processor resizes the short side first and then crops. On the 12 photos the vectors agree to a cosine of .998 or better, scores move by at most .004, and no answer changes. Say this in a code comment. Print the grass row with care: .285 against .289 is about the size of that difference.

8. **ARO and its caveat.** Relation accuracy .59 is pretrained CLIP (tables 2 and 6). .63 is CLIP fine-tuned on COCO **without** swapped captions (table 6; table 2 prints .64). Fine-tuned **with** them, .81 (table 6; table 2 prints .80). Use 59% and 81% from table 6 and name it. Evaluation Metrics also prints 62%, which is attributes. Add SugarCrepe: models that never see the picture do well on such tests, because many wrong captions read oddly. Without this the 59% to 81% rise looks like pure understanding.

9. **Photos.**

   | Decision | Photos and evidence |
   | --- | --- |
   | May ship, credited in a data note | cat, coffee, grass, gravel, brick: CC0 in the docstrings. Motorcycle: Middlebury permission, with Camera Geometry's citation. Temple: CC BY 2.0, Daniel Büchele, confirmed on the Flickr page; name the licence and say it was cropped and labelled. Galaxy: the docstring says NASA, free to use; credit NASA, ESA and the team |
   | Check first | coins: "no known copyright restrictions" (Brooklyn Museum). I could not open the museum page |
   | Do not ship | **moon**: no source or licence stated anywhere I looked. **rocket**: the docstring says public domain, but its own source page now says CC BY-NC 2.0. **flower**: the README says CC BY and Daniel Büchele, but links to a photo by Vultilion marked CC BY-**SA** 2.0 |

   Replace the three or show their row without the picture. Replacing any photo changes the matrix, the loss and the 132 pairs, so fix the set **before** the final runs. No photo has a person as its subject, and I saw no face in the crops. Keep the portrait and the cameraman out.

10. **Add a short dated passage, "Since CLIP"** (end of step 8, two short paragraphs, names and links only). Before: ConVIRT, October 2020, used the two-way matching loss on medical pictures and reports. After: open copies and scaling (2212.07143); data filtering (DataComp, 2023); SigLIP 2 (2502.14786, February 2025), which adds a caption decoder and self-distillation; Perception Encoder (2504.13181, April 2025), which finds the best features in middle layers; Meta CLIP 2 (2507.22062, July 2025), trained on worldwide text. I opened the abstract of each. Say that these change data, loss or added tasks while keeping the two-encoder idea. The sigmoid loss and language models that read pictures belong to Vision-Language Models. Add one sentence: one vector per picture gives no position, which is where zero-shot detection starts.

11. **Step 1's experiment: drop the opaque-number arm.** A caption number never seen in training has an untrained vector, so it must fail; running it proves nothing. Say so in one sentence. If the words arm is kept, report unseen colour-shape names with guessing beside it, 3 seeds, as "in this drawn world".

### The five unproven items

| Item | Run? | It may claim |
| --- | --- | --- |
| No rearranged captions | Done here | the sentence in change 2 |
| Words against opaque numbers | Words only, optional, 3 seeds | that this small model names unseen pairs |
| Batch size at equal examples | Optional: 3 seeds, 3 sizes, learning rate chosen on development scenes at **each** size | the trend in this toy. Otherwise use the published sizes: 32K against 86-88K changes results by .2 to .5% |
| Chooser between true and swapped | Yes, 3 scene draws | change 5 |
| Repeats and intervals | Yes: counting, swaps, digits. For words, more labels or photos, not more seeds | the wordings above |

### Paper figures

Confirmed in the text, may be printed: 500,000 queries and 20,000 per query; 32 epochs; batch 32,768; .07 and the cap of 100; 76 tokens in the paper; 63M parameters; 3 times and a further 4 times; 76.2%; +1.3 and +3.5; 16 of 27; 4-shot; median 5.4, range under 1 to 184; 10 to 25 below; up to 75%; +9.2 to 85.4%; overlap 2.2, 3.2 and .6; 88% on MNIST; CountBench 31.67 and 75.93.
**Fix or drop:** ARO as in change 8. In 2310.09562 the 50.21% row is "L-200M + IN-Train": name it. For 2205.01397 say "the main cause in their experiments". The "child" passage: print both rates and the age group from table 7, or no rate. Taori's definition, Weng's article and the InfoNCE bound: I did not re-read these; the author must.

### Not checked

The equal-ink counting test (`rv2.py`) was still queued, so I stopped it, and I do not know which way change 4 will go. I did not check the 64-shot probe rows, the full book chapter, table 7's group differences line by line, the coins page, or any drawing. The licence pages were read through a page-reading tool.

### Suggestions

- The "bicycle" label makes a better default for the Written word lab than a listed word: readers can predict it wrongly.
- Eight drawings and three labs are right for this length.
