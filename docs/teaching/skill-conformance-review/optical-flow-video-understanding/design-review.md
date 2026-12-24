# Optical Flow & Video Understanding: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The order is good, the conventions fit the module, and the results I reran agree. One fault matters: the small RAFT was tested on pictures it had partly trained on.

**Opened:** *Foundations of Computer Vision*, chapter 48 (headings and method passages, through a page reader); arXiv abstracts of WAFT, MegaFlow and CoWTracker. **Read:** the experiment code used below; scikit-image's notes for its pictures; the published Video Generation lesson's headings and its passages on flow and reversal. **Run:** the author's round-trip, tracking, real-pair and reversal scripts; `of_chk.py` and `of_net.py` in the scratchpad's `nlpcv-rev` folder. **Not checked:** the method table by region (E5) and the reach table (E1) were not rerun; no network was trained; Shi & Tomasi's paper could not be opened (two more hosts failed).

### The five questions

1. **Length: ten sections, not eleven.** Merge 2 and 3 ("One equation, two unknowns"): the equation and what it lacks are one thought. Horn-Schunck stays, at half a page, because it introduces "borrow from neighbours" before RAFT. Section 11 becomes a half-page close.
   - **Core path:** 1 what flow is → 2-3 the equation → 4 a window votes → 5 warp and pyramid → 6 hidden pixels → 7 scoring → 9 RAFT → 10 following a point.
   - **Deeper:** the Horn-Schunck derivation, coarser lookup positions, volume sizes, the OpenCV comparison.
2. **Section 10 stays here.** The ownership table gives this lesson point tracking. Keep the author's limits.
3. **Four labs.** Keep A, B, C and D. E becomes the space-time slice drawing with both tracks on it: its result is one fixed fact, not a question to explore. Lab D uses the trained network's features and shows its saved estimate after each update, from the retrained network of item 1.
4. **Made motion is enough to teach the method, not to claim how it does on video.** See item 5. Section 1 says in one sentence that this lesson covers motion between frames and following points, not recognising what happens.
5. **Pose & Action comes just before this lesson.** A link each way is enough.

**Time in video models: keep it, short.** Video Generation owns cost, reach and layouts of attention. Pose & Action will own naming actions. "Which designs can tell a clip from its reverse" belongs here because it reuses the brightness equation. Video Generation already has a practice on playing clips backwards: link it.

### REQUIRED

1. **Train the small RAFT again from the start, with a real held-out set.** The design says test pairs use "the other half of the same photographs", so the places are new. They are not. A training crop is 128 pixels wide and may start near the middle. Training can therefore read columns 12 to 370, and testing columns 268 to 499, of a 512-wide picture. About 100 columns are shared in all four pictures. Do not resume from `gk0.pt`.
   - Hold out **whole photographs**, not halves. scikit-image's `camera` and `moon` are candidates; record their licences first.
   - The size of the problem, using the saved network at 8 updates:

   | 200 pairs, visible pixels | Small RAFT mean / median | DIS mean / median | Zero flow mean | One best vector per pair, mean |
   | --- | --- | --- | --- | --- |
   | author's test set | 0.99 / 0.34 | 2.36 / 0.18 | 5.61 | 2.17 |
   | two new photographs | 1.52 / 0.74 | 2.77 / 0.48 | 5.42 | 2.08 |

   - The schedule is fixed: 3,000 steps with a planned learning-rate curve, saved with the random state. Keep it. Use **three seeds**, all to 3,000 steps, and write the settings down before the new test set is opened.
   - **Baselines to show:** zero flow; one best vector per pair (it uses the true flow, so say it is not a real method); and DIS. Give mean **and** median: DIS has the better median on both sets. An interval resamples pairs.
   - **The page may say:** repeated learned updates lower the error and then stay nearly level beyond the six used in training. **Not:** that it beats DIS in general. It was trained on this kind of pair.
2. **Say what the made-up clip builds in.**

   | Claim | Recomputed | What it depends on |
   | --- | --- | --- |
   | 2.9% of pixels hold 65% of DIS's error | 2.9%, 64.6% | Cup speed and background. Over 12 variants where cup and ground move apart, 31% to 78%. When both move almost together, 0.4% of pixels hold about 5%. |
   | Chaining recovers 0% after the post, matching 87 to 89% | 0.00; 0.87, 0.88, 0.89 | The post hides every point for 10 or 11 frames, so a frame-to-frame chain has nothing to follow. Matching works because the cup never turns or grows. I turned the cup photograph: 10 degrees leaves 57% within 2 px, 20 degrees 18%. Enlarging by 1.25 leaves 82%. |
   | Average and absolute difference cannot tell a clip from its reverse | change under 1e-15 | Nothing. It is arithmetic: both give the same sum in either order. |

   Add the turning result beside the tracking table; it explains why trackers learn their features. For the third, say **"averaged over time"**: absolute differences kept in frame order do reverse.
3. **Write the conventions out once, with one drawing.**
   - D lives on I1's grid and points **to where the pixel goes** in I2. The "backward flow" lives on I2's grid.
   - "Warp I2 back" means: for each pixel of I1, read I2 at (u + dx, v + dy). This is DI's "read backwards", using the *forward* flow. Say that these two uses of the word differ. Pushing pixels forward leaves holes and is not used.
   - Vectors are differences and need no half-pixel change. Sampling uses index coordinates, as the design does.
   - Between pyramid levels, both numbers of the vector double. **Positions depend on how the picture was shrunk.** `cv2.pyrDown` blurs, then keeps every second pixel, so coarse pixel c sits at 2c. Averaging blocks of two, as RAFT's volume does, puts it at 2c + 0.5. The lesson uses both, and the code is right in each. State each where it is used. Both average before shrinking, as the module requires.
4. **Region table.** Keep the warning that zero flow has the best hidden score. Mark the Horn-Schunck weight and DIS scale as chosen on this very scene. Never rank methods from it.
5. **Motorcycle: what it can and cannot show.** It shows matching on real photographs with large shifts (about 9 to 58 pixels), hidden areas and plain surfaces. It cannot show vertical motion, turning, objects moving on their own, blur, changing light or time. My rerun agrees: DIS wrong on 17% of measured pixels, five-level Lucas-Kanade 36%, zero flow 100%. Permission matches Camera Geometry's record: Middlebury's data page allows use and publication, with the GCPR 2014 citation.
   Offer an optional step in the final project: the reader films a moving object with their own phone and applies the round trip. It has no true answer, and the page says so.
6. **Shi-Tomasi.** Allowed: "the smaller eigenvalue as a score is credited to Shi and Tomasi (1994)", linked to the MIT notes. Drop any statement about what their paper tested or found.
7. **Current practice.** The path RAFT → SEA-RAFT (2024) → WAFT (February 2026 version) → MegaFlow (July 2026 version) is dated and right. WAFT's abstract says warping replaces the volume with better accuracy and less memory; use that only "as its authors report".
   - MegaFlow and CoWTracker were read as abstracts: one sentence each on *what kind of method*, no results. Or read their method sections.
   - FlowIt (arXiv 2603.28759) also uses global matching, according to a search summary. Read it, or do not name a trend.
   - Reopen every source marked "in part" at the exact passage cited.
8. **Symbols.** Checked against nlpcv-terms.md. Change three: the right side **r** becomes **h** (r is the row index); "anchor frame" becomes **"reference frame"** (anchors are boxes in detection); write "hidden (occluded)" at first use. Always write the volume with its indices, C[v, u, v', u'], since C alone is the number of channels. The rest are recorded.
9. **Corner scores belong here**, as the Visual SLAM author proposes. Teach the window matrix, the smaller eigenvalue as a corner score, and one sentence naming Harris. SLAM uses the result and teaches descriptors.

### Programmes

Eight, not ten: put `aperture.py` inside `lucas_kanade.py` and `smooth_flow.py` inside `check_and_score.py`. `small_raft.py` ships with its saved results, because 13 minutes on a graphics card is too long to require.

### Checked and sound

- **Licences:** coffee, gravel, brick and grass are all CC0 in scikit-image's own notes.
- The round-trip table, sine-wave limit, brightness test and reversal table all reproduce.
- Dropping the trained comparison of small video networks: the reversal argument needs none.

### Suggestions

- In section 7, put "2.9% of pixels, 65% of the error" next to the picture of the hidden crescent.
