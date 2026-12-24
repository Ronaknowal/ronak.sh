# Audio Classification & Sound Event Detection: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The question, the order and the hand traces are good. But the generated world has three faults that would spoil planned results, one pooling claim goes against the design's own main source, and the lesson is too long.

**Opened by the reviewer:** the 2021 tutorial (2107.05463, section VII) and Wang et al. (1810.09050, gradients, Tables 2 and 3) in the author's extracted text; Table I of PANNs; through a page reader, `sed_eval`'s source file `sound_event.py`, the 2016 metrics paper, BEATs, OpenBEATs (v1 and v2), 2609.02376, 2603.25767, Ebbers, Nam, Dubois, ESC-50, DCASE 2025 Task 1 and the DCASE 2026 list. Published Audio Sampling (headings, sections 9 and 10) and the rare-positives part of Evaluation Metrics.
**Run** (scratchpad `nlpcv-rev/audio`): `hand.py`, written without the author's functions; `give.py`, giveaway rules on the pilot clips; `gen.py` and `room.py`, tests of the generator and the features.

### Decisions

| Question | Decision |
| --- | --- |
| Pooling rules | **Four, but three on the first pass:** max, average, linear softmax. Attention goes in the marked deeper part, with its failure case; PANNs uses it, so it cannot be left out |
| Generated sound only | **Yes**, with change 6's wording and the dated real cases |
| "step" | **Accepted.** Say "output step" at first use and wherever training steps are near. A step is the output's spacing; the network hears more than those 5 frames, so say that too |
| "segment" | **Accepted for this lesson**: "scoring segment", a fixed block used only for scoring. It is not a module-wide ban: diarization papers call a stretch of speech a segment, so that lesson defines its own word |
| Clock of a step | **Correct** under Audio Sampling's centred rule: centre 0.1j + 0.04 s, label by that centre |
| Merging sections | 10 into 9, 12 into 8. Change 9 |

### Hand traces

All reproduce: the four clip scores and slopes; 0.185; every run list; segments 7, 5, 2 with S 2, D 0, I 3 and ER 0.56; events 2, 3, 1; the mel shift; 0.3 an hour. `sed_eval` and the 2016 paper agree with the rules: offset within the **larger** of 0.2 s and half the true length, optimal matching by default, S = the smaller of misses and false alarms in a segment.

Three points to add:
- The pooling table shows slopes of the **clip score**. For a "no" label the push reverses, and with linear softmax the quiet steps are then pushed **up**, towards half the clip score. Wang et al. say this and explain why everything still ends near zero. The lab has a "no" setting and practice 2 asks about it, so the page must show it.
- For attention, "raised by its share" holds only while the shares are fixed. The shares are learned too, and that is where the failure comes from.
- `sed_eval` also counts substitutions between **events**: here the timer matches the alarm in time, so S 1, D 0, I 2. Say that our event score ignores this, or print it.

### REQUIRED

1. **The features remove what section 9 wants to show.** Each clip has its own median taken off in every band. That cancels a microphone curve and a steady room colour:

   | Test | Without the median step | With it |
   | --- | --- | --- |
   | mean change after swapping the microphone curve | 3.4 dB | 0.07 dB |
   | naming the home from the clip (12 homes; guessing 0.08) | 0.99 | 0.36 |

   So R6's "new microphone" arm shows no effect **by construction**, and its split and tied-room arms are weakened. A change of loudness does nothing either (0.0 dB), so that row of the augmentation table cannot be tested here.
   Use one mean and spread per band from the training set as the default. Then run the per-clip background removal as a **second arm**: "a simple remedy, and what it costs".

2. **A long sound disappears under the median.** Same cause. In 8 homes, the strongest bands of a motor stand 21.9 dB above the true background. After the median step they stand 20.0 dB for a 4 s motor, 16.4 for 5 s, 2.8 for 5.5 s and 1.3 for 7 s. The page's own clip has a 5 s motor, and the generator never makes one over 4 s, so the running example lies outside the training set. Change 1 fixes the feature. Also let training lengths cover the drawn clip, and state in section 8 that a steady sound that never stops has no background to compare with.

3. **Three generator faults to fix before any final data.**
   - **Echo wraps round.** The echo is applied in a circle over the 10 s, so an alarm at the end of a clip is heard in the first 0.3 s, about 20 dB above the background there. Pad before filtering, then cut.
   - **Chimes do not fill their labels.** For lengths under 0.58 s (16% of chimes) one 0.36 s chime is made, and up to 0.22 s of silence is labelled as chime, more than the 0.2 s tolerance. Take the label from the last sounding sample.
   - **No kind ever occurs twice in a clip.** Then joining two true events costs nothing, and "one event or two?" is never tested. Allow repeats at least 0.5 s apart, in line with the page's own written rule.

4. **"Max is best at naming" may not be a general claim.** It holds in the pilot (0.989). In the main source it does not: in Table 2 max has the **lowest** tagging F1 of the five rules (45.3; linear softmax 49.5), and on AudioSet the lowest mAP (0.351; average 0.361). Print the source's result beside ours.
   What the page may claim from the pilot: nothing. What it may claim from R4, if seen: "In this generated world, with this small network, max found fewer of the sounding steps than linear softmax", with every seed's value. Also:
   - Separate two effects. Step AP needs no threshold. The low precision of average pooling (0.17) also comes from using a **clip** threshold on steps. Report steps at a threshold from clip labels and at one from timed validation labels, and call the second "not available with clip labels only".
   - Give the step AP that guessing gets (the share of sounding steps) next to every step AP.
   - Attention follows the published form, or is called simplified. Train every rule to a plateau on validation loss, found in a pilot and then fixed.
   - Replace "5 seeds, repeated on a second set" with 3 seeds on each of 2 generated sets (30 short runs). Seeds alone do not show whether another data set agrees.

5. **Giveaways: the peak matters more for clip tags than the design says.** My rules, with 95% intervals from resampling the 12 test homes; the commonest kind is 0.19:

   | Guess the kind of an event from | Accuracy |
   | --- | --- |
   | level; length; start; sounds in the clip; background | 0.16 to 0.21 |
   | clip peak | 0.24 (0.19 to 0.30) |
   | clip peak minus clip level | 0.30 (0.24 to 0.35) |
   | share of the event that is sounding | 0.35 (0.31 to 0.41) |
   | energy per band inside the event | 0.74 (0.68 to 0.79) |

   The last two are the sounds themselves (beeps have gaps, motors do not), so they are fair. The peak is also part of a knock. But for the **tag** "knock", level and peak alone reach AP 0.85, where guessing gives 0.27. So a high knock score is weak evidence of listening.
   There is a second leak: more sounds in a clip make every tag likelier. Counting the sounds, with no idea what they are, gives AP 0.36 to 0.46, against the 0.23 to 0.30 printed as "guessing".
   Keep both, print both as baselines, and compare against them. The averaged features' 0.50 and 0.41 for the two chimes are then close to counting.

6. **Test homes and wording.** All three pilot sets are used up. Draw training, validation and test homes with new seeds **after** changes 1 to 3, with the plan and seeds in a dated file first. The unit is the home: resample homes, not clips. Beside every score: "generated sounds; not an estimate for a real home". Say which contrasts are built in: rising against falling after averaging, alarm against timer by height only, and the tied room.

7. **False alarms per hour.** Three homes for 2 hours is 6 hours from only three sources. Use the same 6 hours as **12 homes of 30 minutes**. Print the count, the hours, a table by home, and the exact interval for a count:

   | Alarms in 6 hours | Rate per hour | 95% interval |
   | --- | --- | --- |
   | 0 | 0 | up to 0.5 (one-sided) |
   | 3 | 0.5 | 0.1 to 1.5 |
   | 12 | 2.0 | 1.0 to 3.5 |

   Say that it assumes separate alarms at a steady rate, and that alarms come in bunches, so the truth is less certain. Count one alarm per event after the joining rules. Carry the state across processing blocks, or an event at a border is counted twice. Evaluation Metrics already teaches why rare cases make precision fall: link it, and add only hours.

8. **Changes that keep the label true** (table in design section 10). The start is right; correct these rows:
   - **Pitch shift** is not simply "false for alarm and timer". Alarm is 2.8 to 3.4 kHz and timer 1.3 to 1.9. A 5% shift usually keeps the name, a halving turns one into the other, and between the bands our world has **no** name.
   - **Backwards** also breaks knocks: a sharp hit that fades becomes a swell. Only a steady beep or motor survives, and only without echo.
   - **Speeding up a recording** changes pitch as well as length. Keep it apart from stretching.
   - **Mixing** may bring sounds of two homes together, and doubles the background.
   - **Mirror for the two chimes:** either never use it, or swap the two labels. Swapping is the better lesson.

9. **Size.** Target 11 sections, 9 drawings, 3 labs, 7 programmes and 7 practices.
   - **Sections:** merge 10 into 9 ("New rooms, and training that covers them") and 12 into 8 ("Listening all day, and to whom").
   - **First pass:** 1 to 4; 5 with three rules; 6; 7 with segments and events; 8; the split by home from 9. **Deeper, marked:** attention and the slopes, the overlap rule and PSDS, the mel arithmetic, the augmentation table, pretrained models.
   - **Drawings:** join 1 with 2, 5 with 6, 9 with 10; replace 13 by a table. That leaves 9.
   - **Labs:** drop *Move the picture*. Drawing 4 answers its question, and between the two height bands the lab has no correct name to show. Keep the other three.
   - **Programmes:** R1 to R7. R8 becomes one table from R4's saved scores. R9 joins the project. R10 is a short listing in the pretrained section, marked "not run: no weights here", with no output.
   - **Practice:** drop 2, which the Pooling lab can answer; join 3 with 8, whose bug is the same clock.

10. **Sources to correct.**
    - Smart speakers: 0.95 an hour is one device **while one programme played**. Averages for other devices were about 0.4. Say so.
    - OpenBEATs: 42.2 is the large model's **second** round; its third gives 42.1. Name the row. Version 2 is dated 13 July 2026.
    - 2609.02376: add "with speech 5 dB above the background" and the chance level, 2.2%.
    - CNN14: five halvings in time from 100 frames a second make 0.32 s a step. AST: a new patch every 0.1 s, each 16 frames wide. BEATs: 16 x 16 patches; find the stride in its released code before giving a time step.
    - Wang et al.: on error rate the gain of linear softmax over max is 0.4 points. Call it "recommended by its authors", not "best".
    - DCASE 2026: the "in the 2026 list" wording is right.

### Checked and sound

- The order holds for a reader with the four prerequisites, and all four are published. Image and Text Classification are not in the manifest: "(planned)".
- Undefined scores, the overlap rule's numbers (0.92 and 0.67) and the order-of-rules example.
- PANNs 0.431, 0.439, 0.375 to 0.416 and 1,934,187 clips; AST 0.459, 0.485 and 0.366; BEATs 48.6 and 50.6; Ebbers 0.644 to 0.686; Nam 6.3%; DCASE 2025 62.8% and 42.6%; ESC-50's folds, licence, band limits and 81.3%.
- Nobody is recorded or imitated. The planned levels are moderate and nothing plays by itself. The page must say that the sounds were measured, not listened to.

### Not checked

Listening. My own rerun of the pooling comparison (`pool.py`) had not come through the queue, so whether the pilot's rules had finished learning after 240 steps is unknown; change 4 asks the author to settle it. I did not check the 2024 and March 2026 papers beyond their abstracts, UrbanSound8K, AudioSet's page, Hershey, Schmid, SpecAugment, the PSDS definitions beyond their names, or the Hugging Face course. No drawing exists yet.

### Suggestions

- Taking the median of the scores and then the threshold gives the same runs as the other order. One line saves readers a doubt.
- In section 9, use the wrapped echo and the vanishing motor as real examples of faults that a good score would have hidden.
