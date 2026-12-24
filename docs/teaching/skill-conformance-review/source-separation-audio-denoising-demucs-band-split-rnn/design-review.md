# Source Separation & Audio Denoising (Demucs, Band-Split RNN): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The outline is sound and the hand traces are right. The changes concern three things: the comparison in section 6 is unfair to subtraction, the main warning is stated for one noise and one level only, and the claim that the ceiling was passed is not true for every stem. No restructuring is needed.

**Opened by the reviewer:** the author's local texts of Demucs, HT Demucs, Hybrid Demucs, Band-Split RNN, BS-RoFormer, uPIT, Conv-TasNet, SI-SDR, SiSEC and causal Demucs, searched at the quoted figures and not read end to end. Through a page reader: the Aalto textbook chapter on noise attenuation (canonical treatment), Schulz and others 2026, the abstract of 2512.17562v1, Microsoft's ICASSP 2023 rules, the `adefossez/demucs` README. Also the ICA lesson's delayed example.

**Run by the reviewer** (processor, own seeds, the author's sound generator and table): all hand traces; subtraction at two noises, two or three hiss levels and three mixture levels; masks from the true parts with size and angle exchanged; the mask network (one seed) against a tuned subtraction and a one-layer mask.

## Decisions

| Question | Decision |
|---|---|
| Section 7 without a training | Enough. The hand case shows the cause; the duplicate with exchanged names shows why it cannot be learned; the paper has the measurement. |
| One hiss level | Not enough, and the kind of noise matters more than the hiss. See required change 2. |
| Lab 1 | A drawing with the four cells of the table. Practice 1 does the rest by hand. |
| Four labs or three | Three: overlap, subtraction, score. |
| Plain names | Accepted: specks, leftover, damage. Give the paper's word once beside each. |
| Nine sections, two sittings | Accepted. The short route changes (required change 5). |

## Recomputed

| Item | Result |
|---|---|
| Section 2 cells, practice 1 | all agree, including mask 3 in the opposite cell and 60/13 = 4.62 |
| Section 3 table, practice 3 | 6.02; 12.04 / 12.04; 5.76 / 12.04; silence 0; 3.52, 12.55, 13.98: agree |
| Section 5 by hand | mean 1.0, result 0, 0, 0.9, 0, 1.0; e^(-alpha) 0.37, 0.14, 0.02: agree. Theory gives total noise left -4.3, -8.7, -17.4 dB against the measured -4.2, -8.3, -15.9 |
| Section 7 | 36 against 4; [2, 2] twice costs 16; practice 5: best 5, smallest-first 6: agree |
| Section 8 | 92.9 ms; 21.5 Hz; 10 + 12 + 8 + 8 + 2 + 1 = 41 bands; about 5 and 93 rows: agree |
| uPIT rows | PIT-BLSTM 11.7 with the best order given, -1.7 as the outputs come; uPIT-BLSTM 9.4 as the outputs come. In the text extract all three appear under the same training target and activation (PSM, sigmoid), closed condition, so "different activations" can probably go; confirm on the page |

**Subtraction, my clips (20 for white noise, 12 for low-heavy).** Best alpha was chosen on 12 other clips.

| Noise | Hiss scale | Mixture | Best alpha | SDR at it | Voice power kept above 3,000 Hz |
|---|---|---|---|---|---|
| white | 0.1 | 0 / 5 / 10 dB | 4 / 4 / 4 | 9.8 / 13.3 / 17.0 | 1 / 2 / 7% |
| white | 0.2 | 0 / 5 / 10 dB | 4 / 4 / 3 | 9.2 / 12.3 / 16.3 | 2 / 7 / 33% |
| white | 0.4 | 0 / 5 / 10 dB | 4 / 3 / 3 | 8.1 / 11.7 / 16.1 | 8 / 36 / 63% |
| low-heavy | 0.2 | 0 / 5 / 10 dB | 4 / 4 / 4 | 10.0 / 13.6 / 17.2 | 67 / 78 / 86% |
| low-heavy | 0.4 | 0 / 5 / 10 dB | 4 / 4 / 4 | 10.0 / 13.6 / 17.3 | 75 / 81 / 87% |

**Section 6 again, mixtures at 0 dB, 12 new clips, mean SI-SDR.** Alpha was chosen on 16 training clips; it came out as 4.

| Test | Mixture | Subtraction, alpha 2 | alpha 4 | One-layer mask | Network, seed 0 | Ratio mask from the true parts |
|---|---|---|---|---|---|---|
| white | 0.0 | 7.1 | 9.1 | 8.8 | 9.7 | 12.3 |
| low-heavy | 0.0 | 7.0 | 10.1 | 10.2 | 11.5 | 13.5 |
| hum with hiss (new) | 0.0 | 11.7 | 11.0 | 9.1 | 10.3 | 13.0 |
| one-band (new) | 0.1 | 7.1 | 9.9 | 1.2 | 2.0 | 13.7 |
| second voice | 0.0 | 0.2 | -0.3 | -0.2 | -0.4 | 12.1 |
| low-heavy with echo | 0.0 | 6.9 | 9.8 | 9.7 | 10.6 | 13.2 |

**Where the error of a mask comes from** (mixtures at 0 dB, 8 clips, 20 ms window, mean SI-SDR):

| Output | white | two voices, 7 semitones |
|---|---|---|
| magnitude ratio mask, mixture's angle | 11.9 | 10.0 |
| the same sizes with the true angle | 17.3 | 16.0 |
| true sizes, mixture's angle | 12.7 | 10.0 |
| best mask from 0 to 1 | 13.6 | 11.9 |
| best real mask, no limits | 15.4 | 13.6 |

## REQUIRED

1. **Give subtraction its best fair setting in section 6.** The author's own section 5 run has its best score at alpha = 4, yet section 6 compares the network with alpha = 2. With alpha chosen on training clips, the network's lead shrinks from 2.6 to 0.6 dB on white noise and from 4.5 to 1.4 dB on low-heavy noise. Choose alpha on training clips, at the training levels, before the test clips are drawn, and print alpha. "Learning wins on what it met" may stay only if the new run still shows it with all five seeds; otherwise write the size of the lead.
2. **State the lost-consonant warning with its conditions, and run them.** White and low-heavy noise, hiss scale 0.2 and 0.4, mixtures at 0, 5 and 10 dB, alpha chosen on separate clips. The "9%" belongs to white noise at 5 dB with quiet hisses. My values at the best alpha run from 1% to 87%. Allowed wording: "In white noise the setting with the best SDR removed most of the voice's quiet hisses at 5 dB; in low-heavy noise most of them stayed." Never "the best SDR loses the consonants" in general. Lab 3 needs a choice between the two noises.
3. **Print the same loss measure for every method, with the mask from the true parts beside it.** At 0 dB in white noise I found 3% kept for subtraction at alpha 4, 6% for the network, 5% for the one-layer mask and only 22% for the ratio mask from the true parts. So a low value is partly the price of any such mask, not a fault of subtraction alone. Section 6 now ranks by SI-SDR only, straight after two sections warning against that.
4. **Add two columns to the section 6 table:** the untouched mixture, and a one-layer mask (603 to 201, same inputs, loss and updates). The one-layer mask comes within 0.9 to 1.3 dB of the network on the two noises it met, so the page must not credit depth for most of the gain. Section 5 prints SDR at 5 dB and section 6 SI-SDR at 0 dB: name score and level in each caption, and say the two tables cannot be compared.
5. **Repair the short route.** Section 6 needs section 5 by the design's own ladder, and section 8 uses the ceiling of section 4. Put sections 4 (first result only) and 5 (hand case and warning) on the short route; leave the window sweep, the floor and smoothing for the second reading.
6. **Label the second-voice row at the number:** "never trained for this; nothing tells it which voice is wanted." The 15.0 comes from a mask that was given the answer. Without the label the row reads as a failure of learned masks.
7. **Keep three limits apart in section 4,** using the arms in the table above: limits on the mask's value (0 to 1), the mixture's angle (best real mask), and none (complex mask). Then say how they connect: where only one sound fills a cell its angle is already right, so shared cells are the cause and the wrong angle is part of the damage. Give the window with every number. In these runs a longer window helped or changed little, so keep the design's refusal to name a best middle value.
8. **Correct "the ceiling was passed".** It holds for the average of four stems, not for each. The reference mask has drums 8.45, bass 7.12, other 7.85, vocals 9.43. Sparse HT Demucs has other 6.41 and vocals 9.37, both below it. BS-RoFormer without extra songs has other 7.73, also below. Print the four stems. The reference value comes from the Demucs paper on MUSDB18, while the later systems use MUSDB18-HQ: say so. This is also a good second example of an average hiding a part.
9. **Give each named model a small hand step.** Shapes alone do not show what it does differently.
   - *Demucs:* reuse section 3's mixture [3, 1, -1, -3]. A step of two with two channels, half the sum and half the difference of each pair, gives [2, -2] and [1, 1]. Keep the first channel, set the second to zero, go back: [2, 2, -2, -2], exactly the wanted part, with no table and no angle. Say that these filters were chosen by us for this case and that Demucs learns its own.
   - *Band-Split RNN:* two bands by two frames, a single 1 in the first cell. A running sum along time gives [[1, 1], [0, 0]]; a running sum along bands then gives ones everywhere. One pass each way lets every cell reach later frames and other bands. Then one complex mask: Z = 4 + 3i, mask 0.64 - 0.48i, result 4.
10. **Introduce Conv-TasNet in two sentences before its numbers appear.** It masks a learned table instead of Z, which is the missing step between masks and Demucs, and the hearing study uses it.
11. **Name the Wiener gain where the power ratio mask is first shown.** They are the same formula when the two powers are known or estimated. The Aalto chapter teaches it between subtraction and masks. One sentence on the main route is enough.
12. **Practice 6 contradicts section 9.** The design defines total delay as window + look-ahead + computing, but then allows a 960-sample window under a 20 ms limit. That is right only under Microsoft's rule, which limits algorithmic plus buffering delay and treats computing separately. State which limit is meant. With 3 ms computing inside the limit the window may be 816 samples.
13. **Tighten these claims.**
    - Hearing study: steady speech-shaped noise, an off-the-shelf network trained on English, sentences in German, headphones or a streamer, not the listeners' own aids. Medians -0.9, +0.8 and +5.7 dB agree in text and table, but the interval for hearing loss touches 0 and the signs are reversed in one table. Quote the medians with 20, 19 and 10 people and no interval, and write "in this test".
    - 40 of 40: one denoiser, four recognisers, a preprint, scored by a normalised word error. The abstract names nine noise conditions but counts ten; write "all 40 combinations tested".
    - Demucs 4.1.0: the README says its author is no longer actively working on it. Use that instead of "little further development expected".
    - "The museval tool drops such frames" has no source in the ledger. Open its documentation or drop the sentence.
    - Silent target: SDR is minus infinity only if something is left over; if nothing is, it is 0/0. `score.py` must refuse both in words.
    - Boll 1979 and Berouti 1979 stay as credits through Lu and Loizou. "Berouti's reason for it was listeners" is a claim about an unopened paper: credit it to Lu and Loizou or remove it.

## Checked and sound

- The outline. Nothing a learner would expect from the title is missing once changes 9 to 11 are made. Removing echo from a room is a different task: one sentence. Several microphones, sound classes, speaker turns and picture masks are left to their owners.
- The topic note of 12 September is handled correctly: the ICA lesson already works a delayed two-channel example, so a link is enough.
- No separate fault of ours found: the author's way back is exact, every frame is tapered, and noises are not cut abruptly. Scores in my runs start at 0.0 dB for the mixture, as set.
- The quiet first 0.3 s is a gift to subtraction, and the design says so. Repeat it in the caption of section 6.
- The "new" noises are new to the network, but the pilot had already scored them, and I cannot tell from the scripts whether they were chosen before any score. The design says the direction of each row was known beforehand; keep that sentence and do not write "fixed before scoring" for the kinds of noise. Five seeds are enough for differences as large as the one-band row; for a lead near 0.6 dB print all five values and the number of clips won.
- Consent, stems and copyright: worded as a duty to ask, one country's rule, no legal advice.
- Sound rules agree with the shared terms, no recording of a real person is used, and every sound has numbers, a drawing and a text description. No statement about how a sound is heard lacks a source.

## Not checked

- The Band-Split RNN replication (2603.09187), MixIT, SA-SDR, the drum-attack paper, SAM Audio, MSST, MoisesDB and LibriMix entries, and the Copyright Office leaflet.
- The papers' tables as printed pages: I read text extracts. The builder checks each quoted row on the page, above all uPIT Table I and the stem columns of change 8.
- Network seeds other than 0, other network sizes, a hop of 160, the librosa comparison, and any listening.
- The kept share is computed from the mask and the true part's table, as in the pilot, not from the output wave.

## Suggestions

- One sentence naming PESQ and STOI as automatic scores for speech, with the Conv-TasNet case where PESQ and listeners disagree.
- Practice 4 could use the four stems of change 8 as a second diagnosis.
