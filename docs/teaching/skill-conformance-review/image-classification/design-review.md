# Image Classification: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** This is a strong design: every section answers a question the last one raised, and the swap test and split lab teach real habits. One claim about the generator is wrong, and it affects two sections.

**Opened, canonical:** the CS231n image classification notes and the D2L image augmentation section (through a page reader, not word by word). The design covers what they teach and adds splitting by object, which neither stresses. **Read:** every script and result file for the shelf and digit experiments; a sheet of sample pictures; the digits' own description file and the published ViT provenance note; the bundled notes for `brick` and `gravel`. **Run:** `ic_chk.py` in the scratchpad's `nlpcv-rev` folder. **Not checked:** no network was retrained; the author's paper readings and the textbook headings were not reopened; the licence note for `grass` was not read. Overlap was checked by searching the published lessons, not by a full reading.

### Points decided

1. **Shelf pictures lead; real digits sit beside them** in sections 2 and 5. Only the generated set has colour, background and a known cause for each error. Label it "generated" wherever a score appears.
2. **Four labs become three.** Make the error browser a still gallery with the recall-by-handle chart. It has filters, not a question the reader can test. The other three each let the reader change a cause.
3. **Ship a small feature file, not 3 to 6 MB.** Two pictures per object, stored as float16, training, validation and test, at most 1 MB. A learner needs it to run the probe without the CLIP weights. On the current data this subset scored 0.90 to 0.92, against 0.93 for all pictures. The programme prints that it is the small set and that the page's numbers come from the full one.
4. **Section 7 stays a table.**
5. **Digits by unseen writers: real, with a limit.** The files come from UCI (CC BY 4.0). `optdigits.tra` has 30 writers and `optdigits.tes` 13 others. scikit-learn's `load_digits` is exactly the second file (checked), so it cannot show this split alone. No row says who wrote it. A split by writer inside the training file is therefore impossible, and no interval over writers can be given.

### REQUIRED

1. **"A mug and a tumbler differ only by the handle" is false.** The generator also gives them different height, width and taper ranges. A classifier given only those body measurements, with no handle, separated new mugs from new tumblers 86% of the time (83% with random zoom). So a hidden handle does **not** make the answer a coin toss. The models show this too: with the handle hidden, the CLIP probe still calls 54% of mugs "mug", but only 9% of tumblers.
   - **Preferred fix:** draw both bodies from one shared set of ranges, so the statement becomes true, and rerun.
   - Then test it: a classifier on body measurements alone must be near 0.50, and hidden mugs must be called "mug" about as often as tumblers are. Report both rates, because one recall alone cannot show guessing.
2. **Fix all of this, in a dated file, before the fresh test set is drawn:**
   - generator code and seeds; numbers of objects and pictures; the surface region for each set;
   - the models, their settings, number of training steps, and the seeds;
   - the augmentation winner, probe strength, fine-tuning rate and temperature, all chosen on validation;
   - the main measure, each planned comparison, and how its interval is made;
   - the blur, noise and darkness strengths; the swap and stamp rules; the handle-distance groups;
   - the rule for a tie: name the simpler choice and say no difference was found.

   Open the set once. Report whatever it says, including an augmentation that loses.
3. **Validation must resemble the test.** At present validation objects sit on the same half of the surface photographs as training, while test objects use the other half. Give each set its own region. Use at least 40 validation objects of each kind; 12 cannot separate choices that differ by one point.
4. **Seeds and intervals.** The current seeds change the training run, not the generated objects. Before stating a general finding, repeat over several generated training sets.

   | Claim | Now | Needed |
   | --- | --- | --- |
   | Split by picture against by object | three splits, gap about 0.8 | enough |
   | Surface swap; stamp | three seeds, very large effects | enough, plus one second generated set |
   | Colour change helps; severe crop hurts | two seeds | five seeds, paired, resampling objects |
   | Row 3 against row 5 | contradictory | five seeds, choose on validation |
   | Small network against CLIP probe | not paired | paired over objects, three seeds or more |
   | Probe against fine-tuning | two seeds | five seeds, two generated sets |
   | One-pixel moves on digits | lower in three of three | "did not help here", no more |
   | Number of objects; same budget | five draws | enough; the 40-object row has no spread because all objects are used |

5. **Findings that differ from common statements.** Allowed wording:
   - *"In our small generated test, fine-tuning the last two blocks did not score lower than the probe on blurred, noisy or dark pictures. Kumar et al. found a loss of about 7 points on average over ten real changes. Ours are mild edits of the same drawings, so this does not contradict them."*
   - *"Strong noise left our network too sure: about 0.26 correct at 0.77 confidence. Strong blur left it not sure enough: about 0.71 correct at 0.59. Confidence can fail in either direction."* Leave out middle noise and darkness as trends, because the seeds disagree. Do not say this is usual for blur or noise.
6. **Say what is built in, beside each result.**

   | Result | Built in | Learned from it |
   | --- | --- | --- |
   | Histogram 1.00 by picture | All pictures of an object share its glaze and its session's surface colour, so a match is almost certain | The split alone moves a score from perfect to chance |
   | Histogram near 0.20 on new objects | Colour is drawn without regard to kind | Nothing about real colour cues |
   | Surface 0.98 then 0.15 to 0.23 | We tied surface to kind in 95% of training objects | The network took the easy cue, and the usual test did not notice |
   | Histogram misses the shortcut | Surface colour is random | A weak baseline can miss a cue it cannot see |

   Never use the size of these gaps as an estimate for real data.
7. **Real photographs need more presence.** Add a short dated table inside section 10 or 12, "What has been measured on real pictures": CIFAR near-duplicates, the new ImageNet test set, camera traps, hospitals, ImageNet backgrounds. Give each its year and what was tested. Follow each generated result with one sentence pointing to its real case. The final project uses the reader's own photographs, which is right. Add no photographs unless their licence is recorded.
8. **Digits test file.** It has already been used by the ViT lesson and by this design, so call it a reused public test set. Choose augmentations on part of the training file. For the wrong-label exercise, say plainly that viewing 24 pictures found no confirmed error.
9. **Papers read in part.** Each citation carries only the part listed in the ledger. Read more before stating: Lapuschkin's figure, Kumar's ten shifts, Xiao's 87.5% (which is an adversarial choice of background, so say so). Date the encoder comparison August 2025 and recheck it.
10. **Coordinates.** Use (x, y) edge coordinates from the module rule for crops. The first `resize` in `clipfeat.py` enlarges, so no averaging is needed; say so, since DI teaches otherwise for shrinking.
11. **Terms and split rules** are in nlpcv-terms.md. Model Monitoring & Drift Detection is planned: mark it.

### Overlap

Clean, with the links kept: temperature and reliability diagrams (Calibration), probe and fine-tuning mechanics (Transfer Learning), leakage by unit (ML Problem Formulation), network designs (ViT, Landmark Architectures). Here belong: the picture version of leakage, augmentation as a policy, corruption tests, picture shortcuts and swap tests.

### Checked and sound

- All printed scores I compared with the result files agree.
- Tied and mixed sets use the same objects, poses and noise.
- The interval that resamples objects (0.90 to 0.96) is rightly wider than the one over pictures (0.91 to 0.95).
- Not choosing the augmentation that won on the test pictures.

### Suggestions

- Show the split lab's matched training picture at first load; it explains the whole idea without a click.
- Practice 5 can use "nothing on the shelf" to revisit why five names must share a total of 1.
