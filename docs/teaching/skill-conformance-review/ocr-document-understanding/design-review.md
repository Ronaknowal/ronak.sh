# OCR & Document Understanding: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** This is a strong design: the question is real, the CTC numbers are exact, and the author reports results that went against expectation. The changes concern a few pilot claims that mean less, or something different, than they seem to, the notice itself, and one overfull section.

**Opened by the reviewer:** the author's text copies of the Lee et al. rewriting paper (tables and discussion), Nougat, CLEval and Baek et al. in the cited parts; through a page reader, Distill's CTC article, Tesseract 5.4.0's source file `lstmrecognizer.cpp`, a public copy of the reading-competition scoring script, and the abstracts of 2604.12978, 2606.03264 and 2607.01018; the licence strings inside 25 font files; the scoring part of the published Sequence-to-Sequence lesson.
**Run** (scratchpad `nlpcv-rev/ocr`, one light Tesseract process at a time): `ctc.py`, written without the author's functions; `lists.py`, the word-list test on 124 new words; `dots.py`, lost full stops by font; `xygrid.py`, XY-cut over 1,989 settings; `font.py`.

### Decisions

| Question | Decision |
| --- | --- |
| `m` for the CTC column | **No: use `j`, from 0, with J columns.** See change 1 |
| Hand-drawn fallback for section 6 | **Yes.** Label it "drawn by hand" beside the picture, cite FAN and Nougat for the failures, and print R1's result even if both readers behave. Do not tune until one fails |
| Dictionary settings that changed nothing | **Report it, with the reason.** See change 2 |
| CTC taught in full here | **Confirmed.** No lesson source mentions CTC. Speech Recognition links here |
| Table used for order and a sum check | Clear of Document AI, as long as no field is extracted by name |
| EasyOCR (R6) | Detector and English reader weights are both here. Pass `download_enabled=False`. Tesseract has English and page-orientation data only |
| R7, other scripts | **Drop.** Its languages are not installed; cite GlotOCR Bench |

### Recomputed

- **CTC.** Full enumeration gives the same table: `10` 0.37107, `100` 0.21264, `101` 0.09720; best path `10−0−` 0.1176; loss 1.548; 1, 7 and 28 paths to `100`; 5 paths to `10` in three columns, then 15, 35 and 70. Every cell of the forward table agrees with a sum over beginnings of paths. Beam width 1 gives `10`. Two columns: 0.36 against 0.64.
- **Error rates.** All four rows agree, including 8/2 = 400% and 3/1 = 300%.

### REQUIRED

1. **Letters.** In Audio Sampling, `m` is an input frame from 0 and `T` counts frames. A speech model shortens its input before CTC, so a CTC column is not a frame, and the speech lesson would need both. Audio Classification already uses `j` for a model's output step. Write **p[j, c], j = 0 … J−1**, α[j, s], and say once that papers write t and T. Count from 0 in the tables too: "from 1 in tables, from 0 in code" invites the error this lesson warns about. In prose keep "column". Call the true text's length U and the text itself "text". λ and β are free here.

2. **The dictionary settings: say why.** In version 5.4.0, the function that loads the line reader's word lists copies only four settings, the names of the user's own word and pattern files. The six `load_…_dawg` settings are not among them, which fits the author's identical counts. Wording: "In 5.4.0 these settings had no effect in our test; the source shows that they are not passed to the line reader." Give the file and version. State that the advice in the project's own guide is therefore not enough, and do not say it for other versions.

3. **"43 of 87 full stops" hides the real result.** By font:

   | Median 7, clean 300 dpi | Full stops lost or changed |
   | --- | --- |
   | Source Sans, 4 columns | **43 of 43** |
   | Noto Serif, 4 columns | **0 of 44** |

   So the damage depends on how large the stop is in that font, and "about half" describes neither. Print the two rows, and show both stops in drawing 3. Report every preparation result by font. The page may say: "on 8 generated columns, two fonts". R3 needs more fonts, not only more pages, and its intervals resample font and page together.

4. **The word-list result holds; print a larger version.** The author's 82 cases are 41 words in two fonts: 17 silent corrections with the lists, 9 without. On 124 new words in the same two fonts I got:

   | 75 dpi, one letter altered | Read as shown | Silently made the real word | Other |
   | --- | --- | --- | --- |
   | with lists | 113 of 248 | **58** | 77 |
   | lists removed | 115 of 248 | **28** | 105 |

   In 30 cases only the version with lists hid the change; the reverse never happened. In distinct words: 39 against 24. Use a set of this size. Allowed: "at 75 dpi, in this version and these two fonts, the lists doubled silent corrections while exact readings hardly changed". Give the character error rate again for the new set before saying that it did not change. At 300 dpi nothing changed: say so beside it.
   The names row counts 32 distinct words, each used twice in two fonts; the page must not print "128" as if they were separate.

5. **Reading order: one page.** 40.9% is the price of reading **this** notice straight across, with every letter right. It is an exact calculation, not a rate for pages. Allowed: "on this one page". My sweep supports "no single gap works" better than the five settings tried: over 1,989 pairs of gaps the best still gives 98 of 563 (17.4%), and 67 of 563 (11.9%) once the empty band is closed. Closing the band does not change the 230 of 563, and Tesseract's modes 3 and 4 still read straight across. Print "none of the pairs we tried".

6. **The notice lacks its own running examples.** The text contains no `100` and no `408.50`, although sections 2, 5, 8 and 11 lean on them. `Kole Marsh` is split over two lines, which makes the name harder to follow. Put both amounts on the page, keep the name on one line, and keep the sums right (they are now: 412 − 385 = 27, and both table columns add up). Say "a page drawn by our program to look like a photographed notice", not "photographed". I found no real organisation of that name in one search; keep the sentence that it is invented.

7. **Confidence.** The author's caution is right, so the page must not hint otherwise. What the pilot shows at 75 dpi: 18 of 68 words with digits were wrong, none at 90 or above, two at 80 or above. Those 68 words come from 8 columns and two fonts. Allowed: "a wrong number can carry a high confidence; here it was rare", with those counts.
   The advice to check amounts and names must rest on four other things: one wrong digit is as cheap in the error rate as one wrong letter (section 2); no word list can tell 403.50 from 408.50; a name can be close to a word (section 7); and a sum or a second record can catch what confidence cannot. Add that two errors can cancel in a sum.

8. **Section 5 carries too much for one step.** Split it:
   - **Core:** the two-column example first (empty 0.36 against `1` 0.64); then columns, blank and collapse; then `100` with its seven paths drawn; then best path against best text. State the limit: a text needs one column per character **plus one for every equal pair of neighbours**, so `100` needs four.
   - **Say what training does with the sum:** nobody marks where the letters are; the loss raises all seven paths together, each in proportion to its share.
   - **Deeper, marked:** the forward table, logarithms and the PyTorch check. Outcome 4 loses "fill the forward table" from the core.
   - Keep the author's warning that the simpler decoder is right on this page and the sum is wrong. It is the best teaching point in the section.

9. **Finding and reading scored together.** The competition's own page could not be opened by me either (certificate error). So **do not call any rule "the ICDAR rule"**. Define ours in the text: one-to-one, box overlap above 0.5, then exact text, with precision and recall. Add as a warning, from the public copy of the script and named as a copy: it matches greedily, ignores upper and lower case, may drop punctuation at the ends, and in its word-spotting mode skips words under three characters. Under such settings `14` is never scored and a lost final stop costs nothing. If the author reaches the organisers' page or the 2015 paper, cite that instead.

10. **Source corrections.**
    - **There is no conflict in the rewriting paper.** Its sentence says that Tesseract always copies *scrambled and random* words, and the table gives 0.00 there. The 14.72% belongs to the look-alike changes. Remove "Conflict to show honestly".
    - PaddleOCR-VL-1.6: the abstract calls the **previous** version a 0.9B model and gives no size for 1.6. Drop the size.
    - 2607.01018: name the subset (140 English pages) and give the paper's own reason for LayoutReader's 25%: it orders words, the test orders lines.
    - Distill's length rule for repeats, as my page reader gave it, does not match the count above. Teach the rule in change 8, which the enumeration proves.

11. **Font licences.** I read the strings in the files. SIL OFL: the Noto fonts, Source Sans, Poppins, Dancing Script, Inter, Fira Code, Google Sans Code, Cutive Mono. Apache 2.0: the Droid fonts, Roboto, Coming Soon. **Two are neither**, though the design says they are all one or the other: DejaVu carries the Bitstream Vera licence, and STIX its own licence based on the OFL. None of these texts forbids publishing pictures drawn with the font. Correct the sentence, copy each line into the data note, and ship no font file: the programmes must take a font path and fall back to one that comes with matplotlib, or readers cannot run them.

12. **Giveaways before R1.** The pilot has only 14 sentence templates, and two of them come back word for word: in 400 generated sentences I got 302 different ones, with one seen 27 times. Keep the author's R0 and add: drop fixed sentences from the test; compare exact-line scores with a reader that has memorised the training lines; hold length alike between ordinary and repeated-digit lines, or a loss on repeats may be a loss on length. Print the largest train-test font overlap beside the result, as planned.

### Smallest set of runs

| Run | Trainings | Keep? |
| --- | --- | --- |
| R0 giveaways | none | yes, first |
| R1: CTC and attention readers, 3 seeds each | **6**, plus 2 short pilots to fix the steps | yes |
| R2: decoding with word list and letter model | none; it reuses R1's three CTC readers | yes |
| R3, R4: preparation and order | none | yes; R4's 20 layouts are ours, so they show which rule breaks which layout, not how often |
| R5: confidence, sum, both | none | yes, small |
| R6: EasyOCR | none | optional; one paragraph and a box check |
| R7 | – | drop |

That is 8 trainings against a limit of 15. If R1 cannot finish, section 6 uses the hand drawings and section 7 uses change 4's table.

### Checked and sound

- Order holds with the five prerequisites, all published. Object Detection, Super-Resolution, Dynamic Programming, Hidden Markov Models and Sequence-to-Sequence are in the manifest. Document AI, Speech Recognition and Text Classification are not: "(planned)".
- Ownership: this lesson stops at ordered text with positions. Box overlap stays with Object Detection.
- The rewriting paper's 12.44, 1.63, 0.18 and 80.16; Nougat's 1.5% and its failure to recover; Baek's 644 words, 15% and 1.1%.
- Four labs, eleven drawings and seven programmes are acceptable. Lab B is the most useful; its "certain grid" null case is right.
- No real person, account or address appears.

### Not checked

No reader was trained by me. I did not run EasyOCR, repeat the skew, shadow or noise rows, or read the full text of Graves, CRNN, CRAFT, DBNet, FAN, PureDocBench, 2510.06743, 2502.08417, UAX #9, Kriesel's page or Microsoft's privacy page. The organisers' scoring rule is unread. No drawing exists yet.

### Suggestions

- Change 3 makes a better opening for section 3 than the resolution table: same page, same filter, and only one font loses its full stops.
- The amounts row shows the lists helping (38 against 27 of 80). It keeps section 7 fair: a word list is not simply harmful.
