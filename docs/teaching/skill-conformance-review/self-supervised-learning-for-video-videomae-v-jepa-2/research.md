# Self-Supervised Learning for Video (VideoMAE, V-JEPA 2): stage 1 design

Topic id `self-supervised-learning-for-video-videomae-v-jepa-2`, checked in
`src/learn/data/generated/navigation.js` on 26 December 2026: title
"Self-Supervised Learning for Video (VideoMAE, V-JEPA 2)", track
`self-supervised-learning`, section "Video, Sound & Several Senses", status
`planned`, no prerequisite ids, no individual blueprint, **no topic note**
(`docs/teaching/topic-notes/self-supervised-learning-for-video-videomae-v-jepa-2.md`
does not exist, so there is nothing to answer). Reader order (reader-order.js):
it stands directly after Joint Embedding Predictive Architectures (JEPA) and
before V-JEPA Extensions & Cross-Modal JEPA and SSL for Audio & Speech.

Row S8, short name `ssl-video`, port 7672, build folder `dist-sslvideo`,
CSS prefix proposed `svid-`. Nothing is built: no page, no lab, no public
programme, no manifest entry. **Title kept**: the two names are the two families
the lesson sets against each other, and the id is already linked from six
published pages.

Pilot code and logs: `<scratchpad>/s8/` — `films.py` (the world), `holes.py`,
`leak.py`, `rivals.py`, `filler.py`, `gate.py`, `gate_sup.py`, and the first,
failed attempt in `train.py`, `supervised.py`, `cross.py`, `timing.py`, with
`p3.log`, `sup.log`, `cross.log`, `cross2.log`, `cross3.log`, `gate1.log`,
`gate2.log`, `gate3.log`. Author record, not an independent review.

> **How to read this file.** Sections 1 to 15 are the first design, of the morning
> of 26 December. The design review follows it, and then **Stage 1b**, which
> carries out the review's changes 1 to 4, reports the gate, and replaces the
> numbers of sections 4, 6 and 7, the whole of the story's section 6, parts of the
> practice, and several rows of the claim ledger. **Where the two differ, Stage 1b
> wins**, and the places where it does are named there one by one. Nothing has been
> run on a final world.

---

## 1. Question and answer

**Question (improved from the brief).** A film is mostly the same picture again
and again. Hide parts of it and ask a model to fill them in, and the picture
before already holds the answer. What exactly does it give away, how much must we
hide before that stops — and does stopping it make the model learn how things
move?

The brief's question asked the first two parts. The pilots forced the third: in
our films, taking the cheat away did **not** by itself make a small filler read
movement, and the two published papers that measure mask shapes rank them in
opposite orders. So the lesson has to end on "what must we hide **and** what must
we ask for, and how will we know".

**Answer in plain words.** Where a hidden place is still visible one picture
earlier, copying that picture fills about five sixths of the hole — in our films
0.83 of what a single grey tone misses, and the same at every masked share,
because the thing it copies (the painted backdrop and the dust on the glass) does
not move. So a hole only becomes a question when the same place is hidden in
*every* picture. Draw the holes place by place and time by time, and a hidden
place still has a visible copy somewhere in time with chance 1 − r^(F−1): at nine
tenths hidden and eight time steps that is still one in two. *Superseded in Stage
1b.10: hiding more is only a weak cure, since under tubes the share plays no part
at all; the papers give redundancy as their reason and found their share by
trying.* Hiding a whole *tube* —
the same place in every picture — takes the visible copy away at any share at all, and
VideoMAE does exactly that. But taking the cheat away is not the same as teaching
movement. A filler can still answer from the rest of the same picture; what it
learns also depends on whether you ask it for pixels or for a description; and the
score you read off a frozen film model depends as much on the reader and on how
much of the film you show it as on the model (the same V-JEPA encoder: 56.7 with a
straight reader and **73.7** with a small attention reader on the same single clip;
80.9 only once eight clips are shown. *Corrected in Stage 1b.10: the first draft
wrote 56.7 to 80.8, which mixed the reader with the number of clips.*)

**Opening, a plain visible paragraph (not `opening="exploration"`).**

> Every winter a toyshop puts a model railway in its window. A camera above the
> glass takes six pictures of each run. Esme has thousands of these little films
> and no labels, and she would like a machine that can tell the four timetables
> apart: the steady express, the local that halts, the goods engine that backs up
> once, and the one that starts slowly and quickens. So she covers three quarters
> of every film with small squares and asks a machine to paint them back in. It
> does well almost at once. Then she looks closely at what it painted. The specks
> of dust on the window glass are back in exactly the right places. It did not
> work out where the dust was. It copied them from the picture before. What
> should she hide instead?

Answered in section 1 (what the dust is worth, measured), section 3 (hide a tube)
and in one plain sentence near the end.

**Outcomes.** The reader can
1. measure what the picture before gives away, and say why a spatial rule that
   works on photographs can be useless on the same film;
2. work out the chance that a hidden place has a visible copy somewhere in time,
   and say why hiding more is only a weak cure;
3. draw tube masking, frame masking and place-by-place masking on a grid of
   places and pictures, and say what each leaves available;
4. say what a tube makes unknowable, and read the ceiling that sets;
5. keep two questions apart — what is in the film and what happens in it — and
   choose floors and a reader for each;
6. read VideoMAE's and MAE-ST's mask tables, say why they rank masks differently,
   and name the condition that decides it;
7. say what changes when the answer asked for is a description rather than
   pixels, and what V-JEPA and V-JEPA 2 report, with their conditions;
8. judge a frozen film model honestly: name the reader, the pooling, the number
   of clips and the number of frames before quoting a score.

---

## 2. Story, section by section

| # | Section | What it adds, and why it is needed | Bridge to the next |
|---|---|---|---|
| 1 | What the picture before gives away | The opening's dust, measured. Share of pixels that really change between two pictures (0.018). Copy the picture before: fills 0.87 of a hole whose place is visible one picture earlier, at every share. The average of the two neighbours: 0.84. A spatial rule (mean of the visible places beside it): **−0.45**, worse than one grey tone. One line and a link to Masked Autoencoders for the still-picture version, which we do not retell. | Copying only works where the same place is visible in another picture. So: where is that? |
| 2 | Where the visible copy is, and why the share must be so high | Exact arithmetic: holes drawn place by place and time by time leave a visible copy with chance 1 − r^(F−1). Table over share and number of pictures. To push that below one in ten you need r = 0.9^{1/(F−1)}, about 0.985 at eight time steps. Lab 1. | There is a cheaper way than hiding almost everything. |
| 3 | Hide a tube | Tube masking defined as VideoMAE defines it (one draw per place, shared by every picture). No other picture shows the hidden place, at any share, by construction. What is left: the rest of the same picture, and where the engine was before and after. What is lost for ever: the dust under the tube — print the ceiling. VideoMAE's own share (90 per cent, "even 95 per cent works") and its table 1(b) with the conditions. | Does a filler trained this way end up knowing anything different? Decide the exam first. |
| 4 | Two exams, and the rules that need no training | The judge: the shared ruler, one pooling rule for every encoder, groups = window displays (films of one display never on both sides). Two exams: which engine (a look) and which timetable (a movement). Their exact ceilings from the first k pictures: .25, .50, .75, 1.00; from the two end pictures alone, exactly .25, because every timetable moves the engine the same distance — built in, and said so. Floors: one picture, two ends, two in a row, the whole film raw, and a hand-made measure of movement. The best rival for one exam is not the best for the other. | Now change nothing but the holes. |
| 5 | Only the holes change | Same films, same first weights, same steps, same batches, same share; four ways of hiding. Each filler is asked to fill **both** kinds of hole. A swapped-neighbour control: refill the middle picture's holes after the other pictures have been swapped for another film's. Then the two exams, with every floor beside them. Honest reporting of what did and did not settle. | Our films are one small world. What do the papers that measure this on real film say? |
| 6 | When two papers rank the masks differently (deeper) | VideoMAE: tube 90 beats place-by-place 90 beats whole frames. MAE-ST: place-by-place 90 beats tube 90 beats whole frames, on Kinetics with fine-tuning. Both read in the papers, with model, data, length and score named. What decides it: whether the later task needs movement at all. Link to Pose Estimation & Action Recognition and Optical Flow & Video Understanding for the published evidence about that; we do not repeat it. | If pixels are the wrong thing to ask for, ask for something else. |
| 7 | Ask for a description instead of pixels | V-JEPA in one page: blocks in space repeated over the whole of time, a slow copy, a forecaster told where — each taken from Joint Embedding Predictive Architectures by link, with no second derivation. Pixels against features in their own controlled table. Then the reversal: under this objective the tube is the **worst** mask they tried. V-JEPA 2: the four things that were made larger, and what the makers report, with conditions. Action-conditioned planning is named and left to V-JEPA Extensions & Cross-Modal JEPA. | Every number in this section is a frozen-model score. What is a frozen-model score on film? |
| 8 | How a frozen film model is judged, and what to do with your own films | The reader (straight against a small attention reader), the pooling, the number of clips, the number of frames: four levers, each worth more than many method differences. The plain answer to the opening. A short ordered plan for a reader's own films. Closing table. | Practice |

**First pass:** 1 to 5, 7, 8, with practices 1 to 4. Section 6 is marked deeper
and nothing on the short route depends on it. Section 7's conditions tables can be
skimmed on a first pass; its first three paragraphs are on the route.

**Need for each idea.** A dumb rival measured before any network (1); the dial it
sets (2); the cure the field actually uses (3); a judge, with floors, fixed before
any training (4); the one-change experiment (5); the limits of one small world
(6); the second cure, which changes the question rather than the mask (7); the
honesty of the score itself (8).

---

## 3. Overlaps

Searched by title, synonym and mechanism in `navigation.js` and in
`src/learn/data/topics/` (grep for VideoMAE, V-JEPA, tube mask, optical flow,
action recognition, tubelet, spacetime patch) on 26 December 2026.

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Patch, hole, mask token, put back, masked share r_mask, encoder sees only what is left, decoder thrown away | Masked Autoencoders (MAE, BEiT, data2vec), sections 1 to 3 | one sentence each, with a link; shapes only | the time axis: what a neighbouring **picture** gives, which a still picture has no equivalent of |
| Blending the visible surroundings into a hole; "copying stops paying" is false as a rule | same, sections 1, 2 | one sentence, link | our spatial rule is *worse than a grey tone* here, because the dust cannot be guessed sideways. The opposite case to theirs, and the reason is named |
| Where the points are: a strong smooth thing earns most of them | same, section 4 | one line, link | not re-derived. Our world is built so the engine has about a quarter of the points, and the page says so |
| Evened-out (per-patch normalised) pixels | same | one sentence, link | MAE-ST's +0.6 on film is quoted, not re-measured |
| Context and target **blocks**, told where, the forecaster, the slow copy, one-sided correction, what keeps it from ending in nothing | Joint Embedding Predictive Architectures (JEPA), sections 3 to 5 | one sentence each, with links; no derivation | the same machinery with the time axis added, and V-JEPA's own measurements |
| A target network that is never updated is a strong rival; a low loss is no argument | same, sections 3, 4 | one line | — |
| Space-time patches (tubelets), three-axis positions, the causal video autoencoder, what a clip costs in tokens, flicker and temporal consistency, frozen/shuffled/redrawn clips | Video Generation Architectures & Training, sections 1 to 4 | one paragraph with the shapes, and a link | nothing re-derived. That lesson generates film; this one reads it |
| Tubelet count N = (T/τ)(H/P)(W/P), frame sampling, timestamps | Multimodal Tokenization (Visual, Audio, Video), section 9 | the formula quoted once with a link | — |
| Brightness constancy, Lucas-Kanade, RAFT, following a point, slanted space-time kernels, direction from one pair of frames, TimeSformer and I3D numbers | Optical Flow & Video Understanding, sections 2 to 4, 9, 10 | one sentence and a link wherever our hand-made measure of movement appears | our hand rule is deliberately the crudest one (subtract what each pixel is most of the time, find the brightest block); the flow lesson owns the real ones |
| Clip-model families, the background answering first, shuffled-frame studies, Kinetics against Something-Something, skeleton against pixels | Pose Estimation & Action Recognition, section 8 | one paragraph in section 6, with a link | section 6 uses it to explain *why the two mask tables disagree*; it does not repeat the evidence |
| Probe, k-nearest-neighbour probe, fine-tuning as three different scores; few-label draws; groups that may not be on both sides | SSL Augmentations, Invariance & Representation Evaluation; `ssl_eval.py` copied unchanged | one paragraph, link | the film-specific levers: pooling over time, clips at test, frames at test, attentive against straight reader |
| Masking in time for sound, stretches, lost sound | SSL for Audio & Speech (wav2vec 2.0, HuBERT, AudioMAE) | one sentence, link | — |
| Action-conditioned prediction, planning in latent space, JEPA across other signals | V-JEPA Extensions & Cross-Modal JEPA | named and linked only | — |
| Theory of what masked and joint-embedding objectives learn first | Theoretical Foundations of SSL (LeJEPA, Information Theory) | one link | — |
| Benchmarks for video understanding | Video-MME for Video Understanding Evaluation (planned, other module) | linked by id, no anchor | — |

**Share, split or link decision.** Masked Autoencoders, JEPA and Video Generation
each hold part of this subject; none holds the question. Video Generation is
already shared with the vision module and is read here as a prerequisite for
shapes and tokens — I read its sections 1 to 4 in full and take nothing from them
but one paragraph of shapes with a link. There is no case for showing this lesson
in a second module: the vision module already has Optical Flow and Pose/Action for
film, and a reader there would not have met the ruler, the slow copy or the hole
machinery. **Decision: one lesson, in the self-supervised module only, linked from
the vision module's film lessons (which already link it).**

**Shared changes other lessons should get** (not made by me — listed for the
coordinator): `optical-flow.jsx` line 332 and `pose-action.jsx` line 320 label this
topic "(planned)"; once it is registered the label should go.

---

## 4. Derivations and exact numbers

All conditions stated; all computed by `leak.py` and `rivals.py` unless marked.

**D1. What a visible copy is worth.** Hidden place at time t, same place visible at
t − 1. Write the picture as b (backdrop, constant in time) + d (dust, constant in
time) + e_t (what the engine adds at time t) + g_t (grain, fresh each picture).
Then x_t − x_{t−1} = (e_t − e_{t−1}) + (g_t − g_{t−1}): the backdrop and the dust
cancel exactly. So the squared miss of copying is
E‖e_t − e_{t−1}‖² + 2σ², where σ is the grain.
*Measured, our world, share filled = 1 − (miss of the rule)/(miss of one grey
tone), counting only holes with a visible copy one picture earlier:*
**0.858, 0.841, 0.832, 0.829, 0.833 at shares 0.25, 0.50, 0.75, 0.90, 0.95.**
It does not fall with the share, because what it copies does not depend on the
share. *Condition:* squared error; the rule needs the same place visible, nothing
else.

**D2. The chance of a visible copy.** F time steps, each place of each picture hidden
independently with chance r. For a hidden place, the chance that the same place is
visible in at least one other picture is **1 − r^(F−1)**; for "somewhere earlier"
it is 1 − r^t at time t, averaged over t.

| share r | F = 6 (ours) | F = 8 (16 frames, cubes of 2) | F = 16 |
|---|---|---|---|
| 0.50 | 0.969 | 0.992 | 1.000 |
| 0.75 | 0.763 | 0.867 | 0.987 |
| 0.90 | 0.410 | 0.522 | 0.794 |
| 0.95 | 0.226 | 0.302 | 0.537 |
| 0.98 | 0.096 | 0.132 | 0.261 |

To leave only one hole in ten with a copy you need r = 0.9^{1/(F−1)}: 0.979 at
F = 6, 0.985 at F = 8. *Condition:* places drawn independently; a real sampler
that draws a fixed count per film gives nearly the same (checked at F = 6, share
0.75: measured 0.760 against 0.763). Measured shares of holes with a visible copy one
picture earlier: 0.783, 0.667, 0.448, 0.217, 0.118.

**D3. A tube has no visible copy.** Tube masking draws one value per place and gives every
picture the same mask. If a place is hidden it is hidden in all F pictures, so the
chance of a visible visible copy at the same place is **0 at every share, by
construction**. *Measured:* the copying rules fill exactly 0.000 at every share
under tube masks. This is the whole of VideoMAE's "alleviate the information
leakage" in one line of arithmetic.

**D4. What a tube makes unknowable.** The dust under a tube appears in no picture
of that film, so no rule that sees only this film can recover it. The 0.974 in the
"no grain" column of P1 is **not** this ceiling: that rule is handed the clean
picture, dust included, and so it measures only what the grain costs — the same
0.974 under both ways of hiding, as the pilot shows. The ceiling that differs is
the best any rule can reach *from the visible places alone*: for a place-by-place
hole with a copy it is bounded below by the copying rule's 0.87; for a tube the
dust under it is simply gone. **To be computed and printed in stage 2** for both
ways of hiding, from the generator (dust 0.10, grain 0.03), so that the page can
say how much of each arm's remaining loss is unwinnable. Until then the page says
only that the two arms' losses are not comparable — the same warning Joint
Embedding Predictive Architectures makes about losses on different targets.

**D5. Exact ceilings of the timetable exam.** The four timetables, in pixels moved
between neighbouring pictures: steady (1,1,1,1,1), halting (1,1,0,1,2), backing
(1,2,−1,1,2), quickening (0,0,1,2,2). Every one adds up to 5. The start is drawn
uniformly from six columns, independently of the timetable. Therefore:

| What is seen | Best possible share right | Why |
|---|---|---|
| one picture | 0.250 | the start says nothing |
| the two end pictures | 0.250 | the engine has moved 5 pixels in every timetable — **built in** |
| the first two pictures | 0.500 | the first step is 1, 1, 1, 0 |
| the first three | 0.750 | the first two steps split off *backing* |
| the first four or more | 1.000 | the first three steps are all different |

*Condition:* these are information ceilings, not scores a straight reader can
reach; the page prints both, and says plainly that the 0.250 for the end pictures
is a property of the test we built, not a finding.

**D6. Cost of showing the encoder only what is left.** With N = F × places tokens
and v = (1 − r)N visible, one layer costs a·v·d² + b·v²·d. At r = 0.75 that is a
quarter of the first term and a sixteenth of the second. Our grid: 72 tokens, 18
visible, so 324 attention pairs instead of 5,184. Quoted in one sentence with a
link to Masked Autoencoders, which owns it; the saving in video is the reason a
90 per cent share is affordable at all.

---

## 5. The world, and why this one

**A model railway in a toyshop window** (new; checked against every world in
`sm-terms.md` — no railway, no toyshop, no window display). `films.py`.

- A **display** is one painted backdrop: sky above a horizon, ground below, two
  painted hills, three dark windows, plus **dust on the glass** — a fixed speckle
  of standard deviation 0.10. The backdrop and the dust are identical in every
  picture of every film of that display. The display is the group that may not be
  on both sides of a split.
- A **film** is one run: 6 pictures of 16 × 12 pixels, patches of 4 × 4, so
  12 places a picture and 72 places in all. One of four **engines** (4 × 2 blocks,
  all with four lit parts, so brightness alone does not name them) moves along one
  of two tracks from a start drawn from six columns, following one of the four
  **timetables** of D5. Camera grain 0.03, fresh in every picture.
- Two exams: **which engine** (a look; one picture is enough) and **which
  timetable** (a movement; four pictures are needed). Both four-way, chance 0.25,
  drawn independently of each other and of the display.

**Why this world.** The thing in dispute is what the *time* axis gives away. The
dust is the honest stand-in for the fine detail of a real frame: strong, impossible
to guess from the places beside it, and handed over free by the picture before.
The timetables are built so that one picture, and the two end pictures, carry
exactly nothing — so a rival that ignores time scores chance by construction and we
can say so. And because every move is written down, the leak is computed, not
guessed.
**Built-in limits, to be stated on the page:** 16 × 12 pictures and a two-block
network; one direction of travel only (direction belongs to Optical Flow); the
train covers 4.2 per cent of the picture; our spatial rule is unusually weak, so a
world with smooth textures would make space look better than it does here.
**Not used:** the sliding-digit clips of Video Generation (its world, its measures).

**Network** (ours, small; never called VideoMAE or V-JEPA): patch of 4 × 4
embedded to width 48, learned place-and-picture positions, 2 pre-norm blocks,
3 heads; decoder 1 block of width 24 with one shared mask token plus positions;
squared error on the hidden places only. Features for the ruler: the mean over the
places of each picture, the pictures written one after another (6 × 48 = 288
columns) — **one pooling rule for every encoder, stated on the page**; a second
reading that averages over the pictures as well is shown once, as the "no time at
all" reading.

---

## 6. Pilot numbers (first attempt; superseded by Stage 1b)

**Every number in P1, P2 and P4 below was re-measured in Stage 1b after the design
review: P1's falling column was mislabelled, P2's reading was wrong (one answer for
nearly every film, and a penalty chosen by leaving one row out while 20 films share
a display), and P4's network had not learned to use the other pictures and its swap
control could not fail. Use Stage 1b's tables.**

Tuning only. **Nothing here may be printed as a result.** Worlds 0, 50, 80, 200,
280 and seed 1 are used up. Processor time of all pilots: **11 min 51 s** (itemised
in section 10).

**P1. The leak** (`leak.py`, world 0, 300 films; share filled, 1 = perfect,
0 = no better than one grey tone).

| way of hiding | share | copy the picture before | the mean of the two neighbours | the mean of the visible places beside it | no grain at all | holes with a visible copy at t−1 | copy, counting only those |
|---|---|---|---|---|---|---|---|
| place by place | 0.25 | 0.673 | 0.692 | −0.197 | 0.974 | 0.783 | **0.858** |
| place by place | 0.50 | 0.562 | 0.575 | −0.377 | 0.974 | 0.667 | 0.841 |
| place by place | 0.75 | 0.371 | 0.376 | −0.446 | 0.974 | 0.448 | 0.832 |
| place by place | 0.90 | 0.176 | 0.177 | −0.267 | 0.974 | 0.217 | 0.829 |
| place by place | 0.95 | 0.098 | 0.098 | −0.147 | 0.974 | 0.118 | 0.833 |
| **tube** | any | **0.000** | **0.000** | −0.216 to −0.456 | 0.974 | **0.000** | — |
| whole pictures | 0.75 | 0.367 | 0.372 | 0.000 | 0.974 | 0.440 | — |

Pixels that really change between two pictures: 0.018. The engine covers 0.042 of
a picture.

**P2. Rules that need no training** (`rivals.py`; 800 labelled films of 40
displays, 1,500 test films of 60 other displays, shared ruler, chance 0.25).

| rule | which engine | which timetable | columns |
|---|---|---|---|
| the whole film, raw pixels | 0.575 | 0.387 | 1,152 |
| one picture, raw pixels | 0.509 | **0.251** | 192 |
| the two end pictures, raw | **0.607** | **0.251** | 384 |
| the first two pictures, raw | 0.545 | 0.251 | 384 |
| found engine (hand-made movement) | 0.443 | **0.722** | 52 |

The best rival for one exam is the worst for the other. No encoder has yet beaten
either of them.

**P3. Supervised, the capability check** (`supervised.py`; same encoder and
pooling, trained straight on the timetable labels, 3,000 labelled films):
0.247, 0.261, 0.290, **0.359** at 150, 300, 450, 600 steps, still rising. So the
encoder and the pooling *can* answer the timetable exam, but slowly.

**P4. Only the holes change, one seed** (`cross.py`, share 0.75; fill error =
squared miss divided by the miss of one grey tone, **lower is better**;
untrained network 24.4, i.e. far worse than a grey tone).

| trained with | steps | fill: place-by-place holes | fill: tube holes | gap | middle picture | the same with the other pictures swapped | which engine | timetable |
|---|---|---|---|---|---|---|---|---|
| place by place | 2,000 (no dust) | 0.577 | 0.679 | **+0.102** | 0.579 | 0.585 | 0.320 | 0.265 |
| tube | 2,000 (no dust) | 0.611 | 0.616 | +0.005 | 0.612 | 0.615 | 0.535 | 0.249 |
| place by place | 1,500 (with dust) | 0.699 | 0.798 | **+0.099** | 0.701 | 0.706 | 0.354 | 0.251 |
| tube | 1,500 (with dust) | 0.743 | 0.745 | +0.002 | 0.743 | 0.744 | 0.381 | 0.251 |

**What the pilots say, plainly.**
1. **The effect that carries the lesson is exact and needs no network:** a copy one
   picture earlier fills 0.87 of a hole, a tube leaves none, and the chance of a visible copy falls only
   as r^(F−1).
2. **The mask a filler is trained with decides what it can fill.** Trained
   place by place, it is about 0.10 worse on tubes than on the holes it knows;
   trained on tubes, it is equally good on both, and only about 0.04 worse on
   place-by-place holes than the arm that specialised in them. Two settings, one
   seed each: a hint, not a result.
3. **Our small filler does not take the leak.** Swapping the other five pictures
   for another film's costs it 0.005. It is also *worse than the copying rule
   itself* (fills 0.30 against the rule's 0.37 at the same share). It answers from
   the rest of the same picture. The page must say this, and must not claim that
   our networks copy.
4. **Neither arm has moved the timetable exam off chance** in 1,500 to 2,000
   steps, while supervised training is still climbing at 600. Longer training is
   the obvious first try, and the finals are planned for it.
5. **The hand-made movement rule wins the timetable exam** (0.722) and the two
   end pictures win the engine exam (0.607). Both go in the opening, every
   comparison, the answer, the closing table and the Readiness line.

**Speed, measured on this busy machine** (`timing.py`, batch 64, 72 tokens,
width 48): processor, one thread **38 ms a step**; card through `gpu.sh`
**15 ms a step** (batch 128 the same, so it is launch-bound, not arithmetic-bound).
One network of 2,000 steps on the card: 42 to 45 s measured end to end.

---

## 7. Experiment plan, to be fixed before any final seed

Programmes (public folder `public/learn-code/ssl-video/`): `films.py`, `holes.py`
(the three ways of hiding, exact counts), `leak.py`, `rivals.py`, `net.py`
(readable one-network version), `study.py` (several networks side by side, after
JEPA's), `score.py`, `report.py`, `ssl_eval.py` copied unchanged with
`test_ssl_eval.py`, plus `test_video.py` (a lane takes the same steps as the
readable network) and `check_claims.py`.

**Seeds and worlds.** Used up: worlds 0, 50, 80, 200, 280; seed 1. Tuning worlds
**301, 302** with tuning seeds **211, 212**. Finals: pretraining world **310**,
labelled world **311**, test world **312**, seeds **3001 to 3006**, opened once.
Every arm of a seed gets the same films, first weights, batch order and random
numbers for holes. Every setting goes in the file name of a saved network.
Intervals: paired differences, mean ± t(0.975, n−1)·s/√n, every seed shown; counts
with Wilson intervals.

**Search, equal for every arm, on tuning worlds only:** learning rates 0.001,
0.002, 0.004 × two seeds × 2,500 steps, scored at 2,000 and 2,500 on validation
films. The chosen rate per arm is the higher mean; a tie within 0.005 goes to the
lower rate. **Scores along the list are printed for every arm; if the best lies at
the end of the list, the list is widened for every arm before the finals.** The
share is frozen at 0.75 for every arm and not searched.

**Main step count 4,000, frozen for every arm, read every 500 steps.** "Ahead"
always comes with the step count. The weakest arm is checked at 12,000 steps on
two seeds before any sentence says an arm cannot do something; otherwise the page
writes "not within 4,000 steps".

| | Arms compared | Success as a number, written beforehand | What could come out otherwise |
|---|---|---|---|
| **E1** | the leak table and the copy arithmetic (no training) | measured share filled with a copy above 0.75 at every share, and exactly 0.000 under tubes | cannot fail by construction; it is printed, not tested |
| **E2** | fill error on tube holes minus fill error on place-by-place holes, for the arm trained place by place | interval above +0.05 over six seeds | below: the page says our filler did not specialise, and section 3 rests on D3 alone |
| **E3** | the same difference for the tube-trained arm | interval below +0.02 (planned as a sameness claim: the whole interval inside the limit) | wider: printed as it is, no sameness claim |
| **E4** | tube-trained minus place-by-place-trained on place-by-place holes | open | reported either way; this is what a tube costs |
| **E5** | swapped-neighbour control, both arms | rise in fill error above 0.05 in at least 5 of 6 seeds for the place-by-place arm | not reached (expected, from P4): the page says the chance to copy was there and our filler did not take it, and names the published evidence that larger ones do |
| **E6** | timetable exam: tube arm minus place-by-place arm at 4,000 steps | interval above +0.05 | interval holds 0 or both at chance: the page says our small world did not settle it and the claim rests on the published tables of sections 6 and 7 |
| **E7** | engine exam: every arm against the two-end-pictures rule (0.607) and the untrained encoder | open | if the rule wins, it is said in the opening, the answer and the closing table |
| **E8** | feature target (blocks in space over the whole of time, slow copy) against the pixel target, both exams | open | — |
| **E9** | feature target with **place-by-place** holes against the same with tubes | open; this is the miniature of V-JEPA's reversal | if there is no difference, the reversal rests on their table 4 alone, and the page says so |
| **E10** | whole pictures hidden, against both | expected worst on both exams, as in both papers | if not, printed |

Controls for null results: E5 and E6 count as null only because E2 shows the same
networks *do* differ in what they can fill — an arm that shows no effect anywhere
proves nothing. A positive control for the probe is the supervised arm (P3) run to
the same step count.
**Rivals in every table:** untrained encoder, raw pixels of the whole film, one
picture, the two end pictures, the hand-made movement rule, and supervised
training on the same labels.

**The ruler's own contract** (S1, section 7 of its design): a lesson that copies
`ssl_eval.py` reports (1) the untrained encoder, (2) the raw input, (3) **supervised
training with searched settings**, and (4) the learned features, on the same draws,
and names the probe in every number. So the supervised arm is not only the pilot
capability check of P3: it gets its own learning-rate search on the tuning worlds,
the same step count, and a row in both exam tables. `blank_columns(train).sum()` is
printed beside every score (0 in every pilot so far).
**Labels.** Main reading: all 800 labelled films, one draw, ridge penalty chosen by
leaving one labelled row out — honest here because each film is one row and each
film is its own row only. Beside it, a few-label column: 10 films per class,
20 draws with `few_label_draws`, the same rows for every arm, averaged inside a
run, interval over seeds (S2's default).
**Known fix before the finals.** In the pilots the labelled and test films come
from different worlds, so displays cannot overlap, and `rivals.py`'s
`check_groups` call compares numbers that were shifted apart first — it passes by
construction and proves nothing. In the finals the labelled, validation and test
films are drawn from **one** world with disjoint display ranges, and
`check_groups` is called on the real display numbers.

**Budget.** 11 min 51 s of 26 used. Measured cost: 15 ms a step for one network on
the card, so the plan above (5 arms × 6 seeds × 4,000 = 120 network-thousand-steps
plus a 3-rate search) is **about 36 minutes** one network at a time — over the
limit. Two ways out, and **I ask the design reviewer to choose**:

- **(a) Recommended: 35 minutes in all (23 more).** First measure 100 steps with
  the real number of lanes side by side, as JEPA's `study.py` does (hand-written
  attention, weights of a lane in one row); if six lanes cost under 40 ms a step,
  the whole plan above fits in about 14 minutes and the rest is margin. If lanes
  are not cheaper than measured, fall back to (b) inside the same limit.
- **(b) Fallback inside 26 in all (14 more).** No search (rate 0.001 for every arm,
  P4's single-seed table shown as a pilot on the page); three arms only
  (place by place, tube, feature target with blocks-over-time); five seeds;
  3,000 steps. 15 networks × 3,000 × 15 ms = 11 minutes, 3 minutes for the
  no-training programmes and the report. E9 and E10 then drop, and the page says
  which comparisons were not run.

Either way the six seeds of E2/E3 are never cut, and after every call the total is
written down; at 80 per cent of the agreed limit I stop and ask.

---

## 8. Drawings

Patterns and labels throughout, no meaning by hue alone, no green, no olive.

- **D1 The window.** Six pictures of one film side by side, the engine drawn in each
  at its own column, the dust marked as small crosses that are in the same place in
  every picture. Below: the difference between two neighbouring pictures, almost
  all of it blank, with the two little bands at the engine's edges marked and
  labelled "0.018 of the pixels".
- **D2 Three ways of hiding, on the same grid.** A grid of 12 places × 6 pictures;
  place-by-place holes, tube holes, whole pictures hidden, blocks-over-time.
  Hidden cells hatched. Beside each: how many places are hidden and how many holes
  have a visible copy.
- **D3 The visible copy.** One hidden cell, an arrow to the same place one picture earlier,
  and the number 0.83 on the arrow. Beside it, the tube: the same arrow crossed out.
- **D4 Why the share must be so high.** The chance of a visible copy against the share, one
  line for each of F = 6, 8, 16, with the three published shares (0.75 of still
  pictures, 0.90 and 0.95 of film) marked on the axis.
- **D5 The two exams.** Left: four engines, drawn. Right: the four timetables as
  step-and-stair lines of the engine's column against the picture number, all four
  starting and ending at the same height, with the picture at which each pair of
  lines first parts marked.
- **D6 What each filler can fill.** Two groups of bars, one per arm, each with its
  score on place-by-place holes and on tube holes, every seed as a dot, the copying
  rule and the grey tone as lines.
- **D7 The two exams, measured.** Both exams side by side, every arm and every
  rival as a row, the untrained encoder and chance as lines, every seed shown.
- **D8 Four levers of the judge.** For V-JEPA and VideoMAE: straight reader against
  attention reader, and 1 clip against 8 clips, drawn as paired bars with the
  published numbers and the condition under each pair.

---

## 9. Labs (each shows a result at once)

1. **Place the holes.** The 12 × 6 grid of D2. Controls: way of hiding
   (place by place / tube / whole pictures / blocks over time) and masked share.
   Shows at once: places hidden, holes with a visible visible copy at the same place,
   the exact chance 1 − r^(F−1) beside the counted one, and a fresh draw on click.
   All computed in the page, and `check_claims.py` compares it with `holes.py`.
2. **What the picture before gives away.** One film, one hole, draggable to any
   place and picture. Shows the hole's own patch, the patch copied from the nearest
   visible picture, the mean of the two neighbours, the mean of the places beside
   it, and the share each fills. Built from the same saved films as section 1.
3. **The timetable ladder.** The four timetables drawn as in D5. Control: how many
   pictures from the start the reader may see (1 to 6). Shows which timetables are
   still mixed up and the exact best possible share right (0.25, 0.50, 0.75, 1.00,
   1.00, 1.00). Opens at one picture, which already shows the point.
4. **Along the training.** Recorded runs of the finals. Control: arm. Shows fill
   error on both kinds of hole and both exam scores against the step count, with
   the untrained encoder, the copying rule and the hand rules as lines.

---

## 10. Programmes and processor time

| Programme | What it does | Expected run |
|---|---|---|
| `films.py` | the world; a test of the exact moves and of the equal totals | < 1 s |
| `holes.py` | the four ways of hiding, exact counts; the copy arithmetic | < 1 s |
| `leak.py` | the leak table (P1) | ~1 s |
| `rivals.py` | the rules that need no training and the exact ceilings (P2, D5) | ~3 s |
| `net.py` | the readable one-network version of the filler | — |
| `study.py` | the measured trainings, several lanes at once, on the card | see budget |
| `score.py`, `report.py` | the exams and the printed tables | ~30 s |

Processor time used in stage 1, added up after every call: leak 3 × 0.5 s;
`timing.py` processor 21 s and card 10 s; `train.py` 33 s + 219 s + 170 s;
`supervised.py` 63 s; `cross.py` 40 s + 91 s + 59 s; `rivals.py` 3 s.
**Total 711 s = 11 min 51 s of 26.**

---

## 11. Practice (setups that appear nowhere in the body, the labs or the outputs)

Answers only here and in the task's own solution.

1. **A revolving door at a library.** A camera takes 10 pictures a second of a
   revolving door; one quarter of the door carries a poster. Holes are drawn place
   by place, 90 per cent hidden, over 10 time steps. (a) What share of holes still
   has a visible visible copy at the same place? (b) The door turns a tenth of a turn
   between pictures, so the poster is in a new place each time. Where does copying
   the picture before fill almost everything, and where does it fail?
   *Answers:* (a) 1 − 0.9⁹ = 0.613. (b) Everywhere the door's frame and the walls
   are, it fills nearly all; on the poster's leading and trailing edges it fails,
   and that is the only part that says how fast the door turns.
2. **A river gauge.** A camera watches a painted gauge on a bridge pier. The water
   level moves at most one pixel between pictures, and ripples change every
   picture. A tube is hidden over the gauge. Say for each of these what a filler
   can still get and what it cannot: the painted numbers under the tube, the water
   level under the tube, the ripples under the tube.
   *Answer:* the numbers — not from this film (they appear in no picture), but a
   model that has seen other piers can guess them, which is learning about gauges;
   the level — yes, from the level left and right of the tube in the same picture;
   the ripples — never, by construction, and that is the part that limits every
   arm's loss. The lesson: a tube turns a copying task into two different tasks,
   one learnable across films and one impossible.
3. **Two mask plans at the same share.** A clip gives 8 time steps × 196 places.
   Plan A hides 90 per cent place by place. Plan B hides 70 per cent of the places
   as tubes. (a) How many tokens does each leave visible? (b) Which leaves more
   holes with a visible copy? (c) Which encoder is cheaper to run, and by roughly
   how much? *Answers:* (a) A leaves 157 of 1,568; B leaves 470 of 1,568.
   (b) A: 1 − 0.9⁷ = 0.52 of its holes; B: none. (c) A, by about three times on the
   first term of D6 and about nine on the second.
4. **A wind vane on a church tower.** Someone trains a filler on films of a wind
   vane with holes drawn place by place, then reports that the frozen encoder
   names the wind direction 93 per cent of the time, against 25 per cent for
   chance. Name three things you must ask before believing that it read the
   *movement*. *Answer:* what reader was used and how the frames were pooled (an
   averaging reader and an attention reader differ by about 17 points on published
   models); how many clips and frames were shown at test; and what a single
   picture scores — a vane's direction is visible in one picture, so movement may
   never have been needed.
5. **The bakery conveyor** (deeper). Buns move along a belt at a steady speed; the
   belt's weave is fixed. A reader fine-tunes the filler and reports that
   place-by-place holes beat tubes. Another reads a frozen probe and reports the
   opposite. Give one setting for each that could produce their result, and the
   one measurement that would settle which effect is real.
   *Answer:* fine-tuning can repair a representation that a probe cannot read
   (published reversals exist); and the later task may be nameable from one
   picture, in which case a mask that allows copying costs nothing. The
   measurement: score the same encoders on a task that *cannot* be named from one
   picture, with the reader and the clip count held fixed.
6. **Programme.** Take `holes.py` and change tube masking so that the mask is
   redrawn for each picture but with the same share. Which number of the lab
   changes, and to what? *Answer:* the share of holes with a visible copy goes from
   0 to 1 − r^(F−1); the number of hidden places does not change. (To be run once
   before the hint is printed.)

---

## 12. Symbols, prerequisites, links

**From `sm-terms.md`:** x, f (encoder), h, g/z (head and embedding, named only),
q (forecaster), f_ξ and m (slow copy), sg[·], B, r_mask, *patch, hole, visible
patch, mask token, put back, even out, slow copy, forecast, context block, target
block, told where, linear probe, spread, complete collapse*. *Stranger* is used
only to say that there is none.

**New, proposed for `sm-terms.md` (SSL round 9):**

| Symbol or word | Meaning and limits |
|---|---|
| F | pictures in a film after any thinning; **time steps of tokens**, not raw frames. S10 uses *stretch* and M for frames hidden in one go; S7 uses M for target blocks. Here M is not used |
| *place* | one spatial patch position, the same in every picture. 12 of them here |
| *visible copy* | the same place in another picture of the same film. **New word**; "leak" stays M3's word about splits, and VideoMAE's own phrase "information leakage" is given once beside it |
| *share filled* | 1 − (squared miss of a rule)/(squared miss of one grey tone), on the hidden places only. S6's measure, same formula, said so |
| *tube* | the same place hidden in every picture (papers: tube masking). *Frame masking*: whole pictures hidden. *Place by place*: drawn for each place and picture on its own (papers: random, or "spacetime-agnostic") |
| *display*, *film*, *timetable*, *train* | the group; one clip; the movement label; the look label |
| *dust* | the fixed speckle on the glass: constant in time, impossible to guess sideways |
| *straight reader* / *attention reader* | linear probe / attentive probe. Named once with the papers' words; both are frozen-encoder scores and neither is fine-tuning |

**Prerequisites, exact catalogue titles** (all checked published in
`lesson-manifest.json` on 26 December 2026):
Masked Autoencoders (MAE, BEiT, data2vec); Joint Embedding Predictive
Architectures (JEPA); SSL Augmentations, Invariance & Representation Evaluation.
*Helpful:* Video Generation Architectures & Training; Vision Transformers: ViT,
DeiT, Swin & DINOv2; Self-Distillation (BYOL, DINO, DINOv2); Optical Flow & Video
Understanding.

**Links out:** those, plus Multimodal Tokenization (Visual, Audio, Video); Pose
Estimation & Action Recognition; Self-Supervised Vision: An Overview (MAE, DINO,
SimCLR, CLIP); Barlow Twins & VICReg (Redundancy Reduction Methods); SSL for Audio
& Speech (wav2vec 2.0, HuBERT, AudioMAE); Theoretical Foundations of SSL (LeJEPA,
Information Theory); V-JEPA Extensions & Cross-Modal JEPA; Image Classification
(shortcuts); Energy-Based Models (EBMs), named only through JEPA;
Video-MME for Video Understanding Evaluation. No anchors into lessons of this
batch, and no "(planned)" labels for lessons of these two modules.

**Links in (already there, nothing to add):** Masked Autoencoders' ending; JEPA's
ending; SSL for Audio & Speech's ending; Optical Flow's ending; Pose Estimation &
Action Recognition's ending; Theoretical Foundations names V-JEPA Extensions.
Optical Flow and Pose/Action write "(planned)" after the link — that label should
be removed by the coordinator once this topic is registered.

---

## 13. Claim ledger

Read 26 December 2026. **H** = read in arXiv's HTML of the exact version named,
through `WebFetch`; **A** = abstract page only; **C** = own calculation or run.
No PDF was downloaded and no page image has been checked yet — **every table
quoted on the page must be checked against the page image in stage 2** (the brief
requires it), and any row that cannot be checked that way is dropped.

| Claim | Source and place | Read | Conditions to print |
|---|---|---|---|
| Tube masking: `1[p ∈ Ω] ~ Bernoulli(ρ)`, "different frames sharing the same masking map"; "temporal neighbors of masked cubes are always masked" | VideoMAE (Tong, Song, Wang, Wang 2022, arXiv 2203.12602v3), §3.3 | H | the definition, quoted as theirs |
| "consecutive frames are highly redundant"; "temporal correlation could increase the risk of information leakage"; tubes "alleviate the information leakage for cubes with no or negligible motion" | same, §3.2, §3.3 | H | the authors' own words; they give no measurement of the leak. Ours is a measurement in a made-up world, and the page says so |
| Masking strategy: tube 75 → 68.0 / 79.8; tube 90 → 69.6 / 80.0; random 90 → 68.3 / 79.5; frame 87.5 → 61.5 / 76.5 | same, table 1(b) | H | SSv2 / K400 top-1, **ViT-B, 800 epochs of pre-training, end-to-end fine-tuning**; the asterisk on 87.5 is unexplained in the text and the page says so |
| "even 95% can achieve good performance for both datasets"; 90% is the best trade-off | same, §4.3 and figure 3's caption | H | **no accuracy is given for 95%**; print the sentence, never a number |
| Joint space-time cube embedding, cubes of 2 × 16 × 16, 8 × 196 tokens for 16 × 224 × 224; stride τ = 4 on Kinetics, 2 on Something-Something | same, §3.3 and table 8 | H | — |
| Reconstruction target: centre frame 63.0 / 79.3 against the whole clip 69.6 / 80.0 | same, table 1(c) | H | same protocol as 1(b) |
| From scratch 32.6 / 68.8; ImageNet-21k supervised 61.8 / 78.9; VideoMAE 69.6 / 80.0 | same, table 1(d) | H | same protocol |
| ImageMAE on IN-1K 64.8 / 78.7 against VideoMAE on K400 68.5 / 80.0 and on SSv2 69.6 / 79.6 | same, table 1(e) | H | the still-picture rival, on their data |
| UCF101 9.5k videos: scratch 51.4, MoCo v3 81.7, VideoMAE 91.3; HMDB51 3.5k: 18.0, 39.2, 62.6 | same, table 2 | H | their data-efficiency claim; fine-tuned |
| 87.4 on K400, 75.4 on SSv2, 91.3 UCF101, 62.6 HMDB51 | same, abstract | A + H | the paper's headline figures, fine-tuned, largest setting |
| Random ("spacetime-agnostic") masking is best; 90% optimal, 95% "surprisingly well"; 75% and 50% worse; wall-clock speed-up over 4× | MAE-ST (Feichtenhofer, Fan, Li, He 2022, arXiv 2205.09113v2), abstract and §3 | H | — |
| Masking strategy: random 90 → 84.4; space-only (= tube) 90 → 83.5; time-only (= frame) 75 → 79.1; block 75 → 83.2 | same, table 2(a); figure 4 gives the names | H | **K400 top-1, ViT-L, 800 epochs, end-to-end fine-tuning.** The naming differs from VideoMAE's: their "space-only" is VideoMAE's "tube". The page prints both names |
| Per-patch normalised pixels 84.4 against plain pixels 83.8 (+0.6); HOG 84.0; dVAE token 83.8 | same, table 2(b) | H | same protocol |
| "natural videos are more information-redundant than images because of temporal coherence" — presented as a hypothesis their observations support | same, §3 | H | print as hypothesis, not result |
| 3D multi-block masking: several spatially continuous blocks, each repeated over the **whole** temporal dimension; short-range = 8 blocks covering 15% of a frame, long-range = 2 blocks covering 70%; aspect ratio in (0.75, 1.5); about 90% of each frame removed and 100% of the time | V-JEPA (Bardes, Garrido, Ponce, Chen, Rabbat, LeCun, Assran, Ballas 2024, arXiv 2404.08471v1), §3.2 and table 8 | H | — |
| Masking the full temporal extent "limits information leakage" from spatial and temporal redundancy | same, §3.2 | H | the authors' words; no measurement |
| Pixels 68.6 / 66.0 / 73.3 against features 73.7 / 66.2 / 74.8 (K400 / SSv2 / IN1K, frozen) and 85.4 against 85.6 (K400 fine-tuned) | same, table 1 | H | **ViT-L/16, VideoMix2M, 90K iterations, batch 3072.** A controlled ablation. The text calls it "table 2"; the caption is table 1, and the page says so |
| random-tube[0.9] 51.5 / 46.4 / 55.6 against multi-block 72.9 / 67.4 / 72.8 | same, table 4 | H | **ViT-L/16, K710 + SSv2, frozen attentive probe.** The mask VideoMAE prefers is the worst here. The page prints both tables side by side with their objectives named |
| V-JEPA 80.8 / 69.5 against VideoMAE 77.8 / 65.5, OmniMAE 65.6 / 60.6, Hiera 75.5 / 64.2 (K400 / SSv2, frozen attentive probe) | same, table 5 | H | ViT-L/16 or Hiera-L; "samples seen" differs by arm (270M to 2400M) and must be printed |
| Straight reader against attention reader, **same single clip**: V-JEPA 56.7 → 73.7 (K400) and 50.1 → 66.2 (SSv2). With eight clips the attention reader gives 80.8 / 69.5 (table 12), and VideoMAE 52.5 → 77.8 and 41.3 → 61.2 there | same, tables 3 and 12 | H | ViT-L/16, frozen. Table 3's caption states +17.3 and +16.1 while its own numbers give +17.0 on K400; the page quotes the table's numbers and notes the mismatch. **Reader and number of clips are never mixed** (Stage 1b.10) |
| 1 clip against 8 clips at test: V-JEPA 73.7 → 80.9; VideoMAE 69.4 → 77.8 | same, table 14 | H | K400; table 12 gives 80.8 for the same V-JEPA row, a small inconsistency the page names |
| Attentive probe: one learnable query cross-attending the frozen tokens, residual, two-layer MLP, LayerNorm, linear classifier; encoder frozen | same, §3 and appendix | H | — |
| Low-level pixel prediction "must dedicate significant model capacity ... to capture all the low-level detail" | same, related work | H | **motivation with a citation, not their measurement.** The page says so |
| V-JEPA 2: 22M samples (VideoMix22M), ViT-L 300M to ViT-g ≈1B, 90K → 252K iterations (12K warm-up, 228K constant, 12K cool-down), warm-up 16 frames at 256², cool-down 64 frames at 384², 3D-RoPE in place of sincos, tubelets of 2 × 16 × 16 with V-JEPA's multiblock, L1 regression to an EMA encoder with stop-gradient | V-JEPA 2 (Assran and 29 others 2025, arXiv 2506.09985v1), §2.1, §2.4, table 1, tables 9 and 10 | H | spatial mask scale [0.15, 0.7], temporal mask scale [1.0, 1.0], aspect ratio [0.75, 1.5]; no single masking ratio is stated and the page does not invent one |
| SSv2 77.3 and Diving-48 90.2 with a frozen encoder and a 4-layer attentive probe; Epic-Kitchens-100 anticipation 39.7 recall-at-5 | same, abstract, §5, §6, tables 4 and 5 | H | **appendix table 14 gives 76.5 for SSv2 after cool-down in an ablation with a single-clip protocol**; the two settings differ and the page prints the main table's number with its protocol. To be rechecked on the page image in stage 2 |
| 16 → 64 frames at evaluation: +9.7 on average | same, appendix A.4.3 | H | their own ablation, single-clip protocol |
| V-JEPA 2-AC: post-trained on under 62 hours of unlabelled DROID robot video, zero-shot pick-and-place on Franka arms in two labs | same, abstract | A | named only; the method belongs to V-JEPA Extensions & Cross-Modal JEPA |
| For video question answering the encoder "can either be frozen or finetuned"; §7.2 freezes it, §7.3 does not | same, §7.1 to §7.3 | H | the page says only this, and does not claim a frozen encoder for the 84.0 / 76.9 headline figures |
| Share filled by a visible copy 0.83; chance of a visible copy 1 − r^(F−1); 0.000 under tubes; exact exam ceilings .25 / .25 / .50 / .75 / 1.00 | own runs, `leak.py`, `rivals.py` | C | our world only |

**Not opened, and no sentence rests on them:** the PDFs themselves and their page
images (stage 2); VideoMAE V2; OmniMAE and Hiera beyond the rows of V-JEPA's
table 5; the V-JEPA 2 sections after appendix A.4.3; LeCun's 2022 position paper
(JEPA's reviewer could not open it either, and nothing here needs it).
**Canonical treatment compared:** VideoMAE's and MAE-ST's section lists. Two things
they treat that this plan leaves out on purpose: the full training recipe (link
only) and robustness rows (not needed for the question).

---

## 14. Open questions for the design review

1. **Budget.** Plan (a) at 35 minutes in all, or the fallback (b) inside 26?
   Section 7 has both, and measured speeds for both.
2. The timetable exam is at chance for every arm after 2,000 steps, while
   supervised training is still climbing at 600. I plan 4,000 steps and a longer
   check at 12,000 on two seeds. Is it acceptable for the page's representation
   claims to rest on the published tables if E6 does not settle?
3. The swapped-neighbour control (E5) is expected to come out empty: our filler
   does not copy, although copying would pay 0.83 a hole. I propose printing it as
   a result with that reading, plus the one-cue-alone test (give the filler only
   the copy, or only the rest of the picture). Agreed?
4. Two hand rules win the two exams (0.607 and 0.722) and no encoder has beaten
   either in the pilots. I plan to say so in the opening, every comparison, the
   answer, the closing table and Readiness, as JEPA's page does.
5. New words for `sm-terms.md`: *visible copy, place, display, film, timetable, engine,
   dust, tube / frame masking / place by place, straight reader, attention reader,
   share filled*, and F as time steps of tokens. Any clash with S9 or S10?
6. Not run yet: any test of the pilot programmes, any page, any build.

---

## 15. Story in ten lines

1. A toyshop's model railway is filmed; three quarters of each film is covered and
   a machine paints it back. The dust on the glass comes back perfectly — it was
   copied from the picture before.
2. Measured: where a hidden place is still visible one picture earlier, copying it
   fills 0.83 of the hole, and that does not change with the share, because what it
   copies does not move.
3. The chance that the place is visible at some other time is 1 − r^(F−1): still one
   in two at nine tenths hidden with eight time steps. (Superseded by Stage 1b.15.)
4. Hide a tube — the same place in every picture — and the visible copy is gone at any
   share. That is VideoMAE's one idea, and it is exact.
5. A tube also makes the dust under it unknowable for ever, so the two arms' losses
   are not comparable.
6. Decide the exam first: which engine is in the film, and what the engine does. Four
   pictures are needed for the second, one picture and the two end pictures give
   exactly chance, and that is built in.
7. Change nothing but the holes: the filler trained place by place is about 0.10
   worse on tubes than on its own holes, the tube-trained one is equally good at
   both — but neither moved the movement exam off chance in our small world, and a
   hand-made movement rule beats them all at 0.722.
8. Two papers rank the masks in opposite orders. What decides it is whether the
   later task needs movement at all.
9. The other cure is to change the question: ask for a description of the hidden
   part, not its pixels. Under that objective the tube becomes the *worst* mask
   they tried, and V-JEPA 2 scales it to 22 million films.
10. Every number of that kind is a frozen-model score, and the reader, the pooling,
    the clips and the frames move it by more than most methods do.

DESIGN READY

---

## Design review (26 December 2026, by the SSL reviewer)

**APPROVED WITH CHANGES; changes 1 to 4 come before any final run.** The question, the leak and the story are good. But the "awkward result" is not a finding yet. It rests on a control that could not work, a network that had not learned to use the other pictures, and a reader that gave one answer to nearly every film. A small repair turned most of it round in my run.

Own code in `<scratchpad>/smreview/s8/` (`g.py`, `a.py`, `n.py`): the world rewritten from section 5, own seeds 8101 to 8103, 8201, 8202.

### 1. The leak: confirmed, with one wrong label

| share | visible one picture earlier | visible somewhere earlier | visible at any other time (exact 1 - r^5) | copying fills: one earlier / nearest earlier |
|---|---|---|---|---|
| .25 | .625 | .777 | .999 (.999) | .869 / .861 |
| .50 | .417 | .673 | .968 (.969) | .870 / .851 |
| .75 | .208 | .452 | .764 (.763) | .870 / .836 |
| .90 | .084 | .221 | .413 (.410) | .871 / .830 |
| .95 | .041 | .116 | .224 (.226) | .871 / .829 |

- The columns "twin at t-1" (.783 to .118) and "copy, counting only those" are about the **nearest visible picture at any earlier time**; `nearest_in_time` carries old pictures forward. One picture earlier the chance is (5/6)(1 - r). D1's formula holds for that column, which is flat at .87. The other falls slightly because older copies miss more of the engine's move (.87, .83, .80, .77, .75 at ages 1 to 5).
- Tubes: 0 by construction. 1 - r^(F-1) is right.
- D4 can be printed now: the grey tone's miss is .0352, dust is .284 of it, grain .026. **A tube cannot be filled beyond about .69** by a rule that sees one film.

### 2. The swapped-picture control is broken

`cross.py` swaps in the *next film in the list*. Films are listed display by display, 25 each, so 96 % of the swapped pictures show the **same backdrop and the same dust**. A pure copying rule passes this control:

| middle picture, copy the one before | fills |
|---|---|
| own film | .894 |
| next film in the list (the pilot) | .732 |
| a film of another display | -.455 |

So .005 does not show that the filler does not copy. Nothing in the pilots shows it.

### 3. A repaired filler does copy, and strongly

One seed, share .75, 1,500 steps, 100 displays. Four things differ from the pilot *together*, so I cannot say which mattered: a table of places plus a table of pictures instead of one flat table of 72, a larger start for both, centred input, rate .003 falling to 0. Error divided by the grey tone's, lower is better:

| trained with | place-by-place holes | tube holes | middle picture | swapped, same display | swapped, other display |
|---|---|---|---|---|---|
| place by place | **.274** | .808 | .267 | .344 | **1.223** |
| tube | .809 | .821 | .810 | .814 | .853 |

The place-by-place filler now fills .73, twice the plain copying rule's .37, and breaks when the dust is another display's. This is the opening's story, shown by a network. In the pilots the opening was not true of the author's own filler.

The tube arm got *worse* on new displays while it trained (.725, .757, .821 at 500, 1,000, 1,500 steps): 100 painted backdrops are too few.

### 4. The movement exam was not read

- Scores of exactly .251 or .265 for the untrained network, both arms, one picture and two end pictures are not measurements of each. The reader gives **one answer to nearly every film** (96 to 100 % of films in my runs).
- The capability check had not passed: .359 is below raw pixels with the same straight reader (.387). The repaired encoder, trained on the labels, reaches .273, .480, **.769** at 250, 500, 750 steps. The exam and the pooling are sound.
- With each film's average over its pictures taken off the features, for every arm alike, the place-by-place arm reads .334, .301, .340 at 500, 1,000, 1,500 steps with its answers spread; the tube arm .242, .249, .239 with nearly one answer. One seed, my settings: a hint. But its direction is **against** E6's success line, so E6 must be two-sided.

### 5. Hand rules

| rule (40 labelled, 60 test displays) | which engine | timetable |
|---|---|---|
| whole film, raw | .627 | .458 |
| two end pictures | .650 | .265 |
| raw, minus the film's average | **.673** | .582 |
| found engine: places and steps | .481 | .715 |
| found engine, with the picture cut out there | .631 | **.789** |

"The best rival for one exam is the worst for the other" is an artefact: the movement rule finds the engine and then throws its look away. Drop that sentence and add "raw, minus the film's average" and "with the picture cut out there" as rivals.

### Changes, in order of weight

1. **Repair the filler, then decide.** Separate tables for place and picture, centred input, a rate that falls to 0 and a wider rate list (.001, .002, .004, .008), equal for all arms; at least 1,000 displays, or fresh ones. Gate on tuning worlds, written down before the finals: the place-by-place filler must fill more than the copying rule, and the supervised encoder must reach .70 on the timetable. If either fails, stop and report. State on the page that the first network failed and was changed.
2. **Mend the swap.** Partners must come from another display, and the plain copying rule is printed under the same swap as the positive control. Keep "same display" as a second row: it separates dust from movement. E5 is then a real test; I expect it to be full, not empty. If it does come out empty with the mended swap, print it, with the published ablations named and never as proof that larger models copy.
3. **Mend the reading.** One rule for all arms: per-picture averages, minus the film's average, beside the plain reading. Print the share of the most used answer next to every score; above .9 the cell says "one answer for all films", not a score. **The leave-one-row-out penalty is not honest here:** the ruler's contract asks for one row per labelled object, and 20 films share a display. Give `val` from separate displays. (My own probes used the same shortcut.)
4. **E2 and E3 compare the wrong way round.** One network on two kinds of hole mixes training with the difficulty of the holes. Compare the two *arms on the same holes*, a two-by-two table, both differences paired by seed. In the pilot: on tube holes the place-by-place arm is .053 worse, on its own holes .044 better. In my run: .013 better and .535 better, so the cost on tubes may vanish. Print the tube limit (.31 of the grey tone's miss cannot be won) beside it and say that the two arms' training losses are not comparable.
5. **Section 6 falls.** MAE-ST has the same test on Something-Something: **table 12, random 90: 63.4, space-only (tube) 90: 59.5, time-only 75: 61.9** (ViT-L, pre-trained and tuned on SSv2, 200 epochs). VideoMAE's table 1(b) has tube ahead there, 69.6 against 68.3. So the two papers disagree on the *same* data set, and "whether the later task needs movement" cannot be what decides it. Print both tables, name the differences (model size, 200 against 800 epochs, tuning recipe), and say that no published run I know of isolates the cause. The pose and action evidence is then a link only, which also removes the border question. "Whole pictures worst in both papers" is false on SSv2: correct E10.
6. **"That is why recipes hide 90 to 95 per cent" is too strong.** By the author's own table, half the holes still have a visible copy at .90 and eight steps, and under VideoMAE's tubes the share plays no part at all. Say: the arithmetic shows that share alone is a weak cure; the authors give redundancy as their reason, and MAE-ST calls it a hypothesis; the best share was found by trying.
7. **V-JEPA's reversal is misnamed.** Its winning multi-block mask also hides the same places in every picture: it is a tube made of large blocks. What loses is the tube of *scattered small* places. Write "blocks through time 72.9, scattered tubes 51.5 (K400, frozen)" and add the two causal rows (61.3, 71.9 on K400). E9 must then compare scattered tubes with blocks through time, not place-by-place with tubes.
8. **The answer's 56.7 to 80.8 mixes two changes.** Table 3 has the same view for both: 56.7 to 73.7. 80.8 is the score with several clips. Use 73.7 for the reader and 73.7 to 80.9 for the clips.
9. **Words.** *Twin* is S1's (SSL round 1, repeated in META round 23): write *visible copy*. "Which engine" beside "training" and "trained" will confuse: write *engine*. Keep F; no clash with S7's M or S10's M, which this page does not use. *Place by place* means something else in M20 and M27: define it here. S10 already has a Esme: choose another name.
10. **Practice.** 3(b) is the .52 already printed in the table of section 2: use another share. 4 repeats the four levers of section 8: ask for the one control that would settle it. 5 rests on section 6's old reason: rewrite it. 1, 2 and 6 are good.
11. Decoder width: 24 in section 5, 32 in the code.

### What the page may conclude (question 2)

Resting the claims about *published* models on published tables is acceptable. Resting the claim "learns how things move" on them is not, because the papers disagree about masks and report scores, not reasons.

| After the finals | The page may say | It may not say |
|---|---|---|
| gate passed, E6 settled either way | which mask left more movement readable here, within these steps, small network, one pooling | that this holds for film in general |
| gate passed, E6 not settled | what each filler can fill; that taking the copy away did not visibly buy movement here | that masks do not matter for movement |
| gate not passed | the exact leak only; the training experiment is left out | anything about what a filler learns |

The question then stays: "what must we hide, what must we ask for, and how will we know?"

### Sources

| Source | Finding (arXiv HTML, read today; no refusal) |
|---|---|
| VideoMAE | table 1(b) and the unexplained asterisk confirmed; no number at 95 % |
| MAE-ST | table 2(a) confirmed; **table 12 was missed** (change 5). Time-only at 87.5 gives 75.4 |
| V-JEPA | tables 1, 3, 4, 12, 14 confirmed. The mismatches are real: "table 2" in the text for table 1; +17.3 against 17.0; 80.8 against 80.9. Table 4's length of training is not stated: say so |
| V-JEPA 2 | 77.3 is ViT-g at 384 pixels with 64 frames, 2 clips, 3 crops; 76.5 is the same size in table 14. I found "single clip" printed with the frame ablation, not with table 14: do not give it as the reason. +9.7 is "average" in the text and "up to" in the caption: name both |

The plan to check every quoted row on the page image in stage 2 and drop what cannot be checked is enough.

### The author's questions

1. Settled by the coordinator. 2. Table above. 3. Not as it stands: mend it first (change 2). The one-cue-alone test: yes. 4. Yes, in all five places, with the rivals of table 5; the two end pictures count only for the engine exam, since .25 on the timetable is built in. The exact ceilings are fair as a property of the test, said once. 5. Change 9. 6. Noted.

### Borders

S6 keeps drawing hidden parts, S7 blocks and the slow copy, S5b why it does not collapse, S3 the shortcuts, S1 the ruler. Video Generation, Optical Flow, Pose and Action, Tokenization: links only. Nothing is restated once section 6 loses its reason.

### Computing

As the coordinator settled: **35 minutes in all if the lanes reach their speed, 26 if not; ask at 28 (or 21).** Order: gate (about 3 minutes), then E2 to E6 with six seeds, then scattered tubes against blocks through time, then whole pictures. The first to go is whole pictures, then the feature target with fewer seeds; never the six seeds of E2 and E3. My checks: about 3.7 minutes.

---

# Stage 1b: the review's changes 1 to 4, and the gate (26 December 2026)

Everything below is measured on the **tuning** worlds 301 and 302 with the tuning
seed 211 (capability check 212). No final world has been touched. Programmes:
`films.py`, `holes.py`, `leak.py`, `rivals.py`, `filler.py`, `gate.py`,
`gate_sup.py`; logs `gate1.log`, `gate2.log`, `gate3.log`.

## 1b.1 The first network failed, and was changed (review change 1)

**This goes on the page**, where the experiment is introduced. The first filler
used one flat table of 72 positions, raw input, a constant rate of 0.001 and 100
painted backdrops. It filled **less** of a place-by-place hole than the plain rule
that copies the same place from the nearest visible picture earlier (0.30 against
0.38), so nothing could be read from it, and its reading of the two exams gave the
same answer to 96 to 100 per cent of the films. Four things were then changed
**together**, so no single one of them is named as the cause:

| | first network | repaired |
|---|---|---|
| positions | one flat table of 72 | a table of 12 places **plus** a table of 6 pictures, added |
| input | raw patch values | centred and scaled by one look at the pretraining films (mean 0.4299, spread 0.1887), frozen |
| rate | 0.001, constant | 0.004, 100 steps of warm-up, then falling to 0 over the last two fifths. Searched list .001 / .002 / .004 / .008, equal for every arm |
| painted backdrops | 100 (4,000 films) | **1,000** (4,000 films) |
| decoder width | 24 in the text, 32 in the code | **32** everywhere (review change 11) |

## 1b.2 The gate, written down before it was run, and its result

> **The gate.** On the tuning worlds: (a) the filler trained place by place must
> fill **more** of a place-by-place hole than the plain copying rule, and (b) the
> same encoder and pooling, trained straight on the timetable labels, must reach
> **0.70** on the timetable exam. If either fails, nothing is run on a final world.

| | measured | bar | |
|---|---|---|---|
| (a) filler trained place by place, relative miss on its own holes | **0.242** (fills 0.758) | the copying rule's 0.616 (fills 0.384) | **pass** |
| (b) capability check, 1,500 steps | **0.970** (most used answer 0.26) | 0.70 | **pass** |

**GATE PASSED.** (b) was run as the review asks, with many labels, because it asks
only whether the architecture can express the answer: 4,000 films of the
*pretraining* world, whose labels the story never uses, tested on the exam world's
100 test displays, so no display is shared. 0.540 at 750 steps, **0.970 at 1,500**,
0.987 at 2,500. My earlier 0.359 was simply far too short a run, and the review is
right that it had not passed: it was below raw pixels.
**Kept apart from it:** the supervised **rival** of the final tables, trained on the
probe's own 800 labelled films for the same 1,500 steps, reaches only **0.370**
(most used answer 0.28). So the timetable exam is hard at the label budget the
probe uses, which is the setting in which pretraining is supposed to help. That
row goes in every exam table.

## 1b.3 The mended swap, with the plain rule as the positive control (change 2)

The old control swapped in the next film of the list; films are listed display by
display, so 95 per cent of the partners shared the backdrop and the dust and the
control could not fail. Mended: the partner comes from **another display**, and
the plain copying rule is printed under the very same swap.

| the other five pictures come from | partners sharing the display | the copying rule fills | the repaired filler trained place by place | the repaired filler trained on tubes |
|---|---|---|---|---|
| the film itself | 1.000 | 0.507 | 0.232 | 0.700 |
| another film of the **same display** | 0.950 | 0.424 | 0.328 | 0.707 |
| a film of **another display** | 0.000 | **−0.275** | **1.215** | 0.744 |

(The filler's columns are relative miss, lower is better; the rule's column is
share filled.) The place-by-place filler breaks completely when the dust belongs to
another display, and the plain rule breaks with it. **So the repaired filler does
copy, and strongly** — which is the opening story, shown by a network. The
tube-trained filler hardly notices, because it was never allowed to copy. E5 is
therefore a real test and it comes out **full**, not empty; the earlier plan's
expectation of an empty result is withdrawn.

## 1b.4 The mended reading (change 3)

One rule for every arm: features are the mean over the places of each picture, the
pictures written one after another (6 × 48 = 288 columns), reported **plain and
with the film's own average over its pictures taken off**. The ridge penalty is
chosen on **20 separate validation displays**, not by leaving one labelled row out
— with 20 films to a display that shortcut breaks the ruler's contract, as the
review says (my earlier pilots and the reviewer's own probes both used it).
`check_groups` is called on the real display numbers: probe displays 0 to 39,
validation 40 to 59, test 60 to 159, from the one exam world.
**The share of films given the most used answer stands beside every score**; above
0.9 the cell says "one answer for all films" and is not reported as a score.

## 1b.5 The leak, with its three columns labelled properly (change: the falling column)

`leak.py`, world 301, 300 films. The column that falls counts a visible copy
**at any other time**; the flat 0.87 belongs to the copy **one picture earlier**.
Share filled: 1 = perfect, 0 = no better than one grey tone.

| way of hiding | share | same place visible one picture earlier | somewhere earlier | at any other time | 1 − r^(F−1) | fills: one picture earlier | nearest earlier | the places beside it | ceiling (no grain) |
|---|---|---|---|---|---|---|---|---|---|
| place by place | 0.25 | 0.630 | 0.779 | 0.999 | 0.999 | 0.873 | 0.859 | −0.180 | 0.975 |
| place by place | 0.50 | 0.430 | 0.694 | 0.980 | 0.969 | 0.878 | 0.861 | −0.356 | 0.975 |
| place by place | 0.75 | 0.209 | 0.456 | 0.776 | 0.763 | 0.871 | 0.838 | −0.433 | 0.975 |
| place by place | 0.90 | 0.082 | 0.213 | 0.407 | 0.410 | 0.878 | 0.837 | −0.261 | 0.975 |
| place by place | 0.95 | 0.047 | 0.133 | 0.256 | 0.226 | 0.877 | 0.841 | −0.163 | 0.975 |
| **tube** | any | **0.000** | **0.000** | **0.000** | — | — | — | −0.12 to −0.52 | 0.975 |
| **blocks through time** | any | **0.000** | **0.000** | **0.000** | — | — | — | −0.20 to −0.48 | 0.975 |
| whole pictures | 0.75 | 0.319 | 0.653 | 1.000 | — | 0.877 | 0.850 | 0.000 | 0.975 |

- The chance of a copy one picture earlier is exactly (F − 1)/F × (1 − r) (0.625 at
  share 0.25, F = 6): the first picture has none. Measured 0.630.
- 1 − r^(F−1) is the chance for holes drawn with **independent coins**; our sampler
  hides an exact count, which is why the measured "any other time" is a little
  different (0.776 against 0.763; 0.256 against 0.226 at share 0.95). Both are
  printed, and the page says which is which.
- The share filled by the copy one picture earlier does not fall with the share
  (0.871 to 0.878): what it copies — the backdrop and the dust — does not move.
- The rule that averages the visible places beside it is **worse than one grey
  tone at every share**, because the dust cannot be guessed sideways. That is the
  opposite of the still-picture case, and the reason is named.
- Whole pictures at share 0.95 hide all six pictures, so nothing is visible at all:
  an artefact of an exact count at that share, and the page says so.

## 1b.6 What a tube leaves unwinnable (D4, now computed)

`rivals.py`: one grey tone misses 0.0360; the dust is **0.278** of that and the
grain 0.025. So a place-by-place hole can in principle be filled to **0.975**, and
**a tube cannot be filled beyond 0.697** by any rule that sees one film. In
relative miss, no arm can go below 0.303 on tube holes. This goes beside every
tube number, and it is why the two arms' training losses are not comparable.

## 1b.7 The rivals, re-read with the mended reading (change 5 of the review's §5)

`rivals.py`, exam world 302: 800 labelled films of 40 displays, 400 validation
films of 20 other displays, 2,000 test films of 100 other displays. Chance 0.25.
In brackets, the share of films given the most used answer.

| rule | what it is told | which engine | which timetable | columns |
|---|---|---|---|---|
| the whole film, raw | nothing | 0.616 (0.34) | 0.413 (0.28) | 1,152 |
| one picture, raw | nothing | 0.608 (0.35) | **one answer for all films** (0.254, share 1.00) | 192 |
| the two end pictures, raw | nothing | 0.639 (0.36) | 0.266 (0.26) | 384 |
| the first two pictures, raw | nothing | 0.610 (0.35) | 0.282 (0.33) | 384 |
| **raw, minus the film's own average** | that nothing in the backdrop moves | **0.656 (0.31)** | 0.496 (0.26) | 1,152 |
| found engine: places and steps | the moving thing is about 4 × 2 pixels and brighter than its surroundings; the backdrop does not move | 0.457 (0.28) | 0.716 (0.27) | 52 |
| **found engine, with its cut-out** | the same, and that its look is worth keeping | 0.613 (0.28) | **0.963 (0.26)** | 104 |

**"Best for one exam, worst for the other" is withdrawn.** It was an artefact of
throwing the engine's look away: give the movement rule the cut-out of the place
where it found the engine and it reaches 0.613 on the engine exam and **0.963** on
the timetable. The two rivals a learned encoder must beat are therefore
**0.656 (engine)** and **0.963 (timetable)**, and both go in the opening, in every
section with a comparison, in the answer, in the closing table and in the Readiness
line. The "what it is told" column is printed with the table.

## 1b.8 Arms compared on the same holes (change 4)

Not one arm on two kinds of hole — that mixes training with how hard the holes
are. A two-by-two table, and in the finals both differences paired by seed.
One tuning seed, 1,500 steps, share 0.75, relative miss (lower is better):

| | on place-by-place holes | on tube holes |
|---|---|---|
| trained place by place | **0.242** | 0.738 |
| trained on tubes | 0.704 | **0.711** |
| the plain copying rule | 0.616 | 1.000 |
| cannot go below | 0.025 | **0.303** |

On its own holes the place-by-place arm is 0.462 ahead; on tube holes it is 0.027
behind. One seed: a hint, and the cost on tubes may well vanish, as it did in the
reviewer's run. The tube-trained filler is **worse than the plain copying rule** on
place-by-place holes (0.704 against 0.616), which the page says plainly.

## 1b.9 The story's section 6, rewritten (change 5)

The old section explained *why* the two papers rank masks differently. It cannot:
they disagree on the **same** data set.

| paper | test | masks, in their own words | numbers | setting |
|---|---|---|---|---|
| VideoMAE, table 1(b) | SSv2 / K400 | tube 90 / random 90 / frame 87.5 | 69.6, 68.3, 61.5 / 80.0, 79.5, 76.5 | ViT-B, 800 epochs of pretraining, fine-tuned |
| MAE-ST, table 12(a) | **SSv2** | agnostic (random) 90 / space-only 90 / time-only 75 | **63.4, 59.5, 61.9** | ViT-L, 200 epochs, pretrained and fine-tuned on SSv2 |
| MAE-ST, table 2(a) | K400 | agnostic 90 / space-only 90 / block 75 / time-only 75 | 84.4, 83.5, 83.2, 79.1 | ViT-L, 800 epochs, fine-tuned |

MAE-ST's "space-only" **is** VideoMAE's tube. So on Something-Something one paper
puts the tube first and the other puts it last, and on Something-Something whole
pictures (time-only, 61.9) **beat** the tube (59.5). The page prints both tables,
names what differs (ViT-B against ViT-L, 800 epochs against 200, different
fine-tuning recipes, and the different names), and says that **no published run I
have read isolates the cause**. The Pose Estimation & Action Recognition and
Optical Flow evidence about what a clip test needs becomes a **link only**; it is
no longer offered as the explanation. E10's "whole pictures worst in both papers"
is corrected: it is false on Something-Something.

## 1b.10 Corrections to the published claims

- **V-JEPA's reversal is misnamed** (change 7). Its winning multi-block mask also
  hides the same places in every picture: it is a tube made of **large joined
  blocks**. What loses is the tube of **scattered single places**. The page writes
  "blocks through time 72.9, scattered tubes 51.5 (K400, frozen attentive probe,
  ViT-L/16, pretrained on K710 + SSv2)" and prints the two causal rows beside them
  (61.3 and 71.9). V-JEPA's table 4 does not state its training length: said on the
  page.
- **E9 is redefined**: scattered tubes against blocks through time, both tubes, at
  the same share — not place-by-place against tube. `holes.py` already draws both.
- **"56.7 to 80.8" mixed two changes** (change 8). Table 3 compares the two readers
  on the same single clip: **56.7 → 73.7**. The 80.8/80.9 comes from showing eight
  clips. The page writes the reader as 56.7 → 73.7 and the clips as 73.7 → 80.9,
  and the answer in section 1 of this record is corrected the same way.
- **"That is why the recipes hide 90 to 95 per cent" is withdrawn** (change 6). By
  our own arithmetic a tenth of the places left visible still leaves about half the
  holes with a copy somewhere in time, and under VideoMAE's tubes the share plays
  no part in it at all. The page says: the arithmetic shows that **share alone is a
  weak cure**; the authors give redundancy as their reason; MAE-ST calls that a
  hypothesis; and the best share was found by trying.
- **V-JEPA 2** (reviewer's source table): 77.3 is ViT-g at 384 pixels with 64
  frames, 2 clips and 3 crops; the 76.5 of appendix table 14 is the same size, and
  "single clip" is printed with the frame ablation, not with that table — so it is
  **not** given as the reason for the difference. "+9.7" is "average" in the text
  and "up to" in the caption: both words are printed.

## 1b.11 The frozen plan (replaces section 7's table)

Seeds and worlds as in section 7 (tuning 301, 302 with seeds 211, 212 — now used;
finals: pretraining 310, exam 311 split by display into probe, validation and
test). Search: rates .001 / .002 / .004 / .008, two tuning seeds, 2,500 steps,
equal for every arm, scores along the list printed; if the best lies at an end the
list is widened for every arm. Main step count frozen at 2,500 for every arm, read
every 500 steps; only ends of training are compared, because the rate schedule
depends on the length (SSL round 4).

| | compared | written beforehand | what could come out otherwise |
|---|---|---|---|
| **E1** | the leak table, the three columns and the tube ceiling | printed, not tested | — |
| **E2** | the two arms **on place-by-place holes**, paired by seed | place-by-place arm ahead by more than 0.10 of relative miss, 6 seeds | below: printed as it is |
| **E3** | the two arms **on tube holes**, paired by seed | open; the limit 0.303 printed beside it | either way; the gate's single seed gave 0.027 to the tube arm |
| **E4** | each arm against the plain copying rule on both kinds of hole | the place-by-place arm must stay ahead of the rule (the gate's condition, now on final seeds) | if it falls back, the training experiment is withdrawn |
| **E5** | the mended swap, both arms, three partners | the place-by-place arm's relative miss rises by more than 0.3 from "own film" to "another display" in at least 5 of 6 seeds | not reached: printed, with the plain rule's own break beside it |
| **E6** | the timetable exam, tube arm **minus** place-by-place arm, with the film's average removed | **two-sided**: an interval clear of 0 in **either** direction is a result; the gate's seed leans to the place-by-place arm (0.325 against 0.267) | interval holds 0: not settled, and the page says so |
| **E7** | the engine exam, every arm against "raw, minus the film's average" (0.656) and the untrained encoder | open | if the rule wins it is said in all five places |
| **E8** | feature target (blocks through time, slow copy) against the pixel target, both exams | open | — |
| **E9** | **scattered tubes against blocks through time**, same share | open; V-JEPA's reversal in miniature | no difference: the reversal rests on their table 4 alone |
| **E10** | whole pictures against both | open — **not** "worst in both papers" | first to be cut if the budget runs short |

Rivals in every table: the untrained encoder, the whole film raw, one picture, the
two end pictures, raw minus the film's average, the found engine with its cut-out,
and supervised training on the probe's own 800 films with its own searched rate.
Every score carries the share of its most used answer and
`blank_columns(train).sum()`.
**What the page may conclude** follows the review's table: with the gate passed and
E6 settled, the page may say which mask left more movement readable **here, within
2,500 steps, with one small network and one pooling**, and not that it holds for
film in general; with E6 unsettled it may say what each filler can fill and that
taking the copy away did not visibly buy movement here, and not that masks do not
matter. Published tables carry claims about published models only, never "learns
how things move".

## 1b.12 Practice, corrected (change 10)

1, 2 and 6 stand. Replaced:
- **3(b)** asked for 1 − 0.9⁷ = 0.52, which is already printed in section 2's table.
  New (b): plan A hides 90 per cent place by place over 8 time steps; what share of
  its holes has a copy **one picture earlier**, and why is that so much smaller than
  the share with a copy somewhere in time? *Answer:* (7/8)(1 − 0.9) = 0.109 against
  0.52; a model that may look both ways has five times as many chances as one that
  may only look back.
- **4** repeated the four levers of section 8. New: a reader reports that a frozen
  film model names the wind direction 93 per cent of the time against 25 per cent
  for chance. Name the **one** control that would settle whether it read the
  movement, and say what result would mean "no". *Answer:* score the same frozen
  encoder on single pictures of the same films, with the same reader, the same
  pooling and the same number of labels; if one picture scores about as well, the
  movement was never needed. (Our own one-picture row is exactly that control.)
- **5** rested on the withdrawn reason. New: two readers report opposite rankings of
  two masks on the same data set, one fine-tuning and one reading a frozen probe.
  Give the two settings that differ in the published pair that really does this
  (VideoMAE and MAE-ST on Something-Something), and say why neither reader may
  name a cause. *Answer:* ViT-B against ViT-L, and 800 epochs against 200, with
  different fine-tuning recipes; two things differ at once, so neither may be named
  as the cause — the honest sentence is "the two disagree and no published run
  isolates why".

## 1b.13 Words and the terms file

`sm-terms.md`, SSL round 9, is followed: *visible copy* (never *twin*), *engine*
(never *train*), *place*, *display*, *film*, *timetable*, *dust*, *tube*,
*scattered tube*, *blocks through time*, *place by place* (defined on the page,
because M20 and M27 use it otherwise), *whole pictures*, *share filled*, *straight
reader*, *attention reader*, F as time steps of tokens. The story's person is
**Esme**, since S10 already has a Mira. Sections 1 to 15 above have been swept for
"twin", "train" as a noun and "Mira"; the only ones left are inside the design
review's own text, which is quoted as the reviewer wrote it, and in the sentence
you are reading. The programmes were renamed with them: `films.py` now has
`ENGINES`, `ENGINE_W`, `ENGINE_H`, and `holes.py` carries the four ways of hiding
and `visible_copy`, which returns the three columns of 1b.5 separately.

## 1b.14 Processor time

| call | what | processor |
|---|---|---|
| stage 1 pilots | section 10 above | 11 min 51 s |
| `gate.py` on the processor, 20 steps | a smoke test of the mended controls | 1 min 0 s |
| `gate.py` on the card, 1,500 steps, two arms | gate (a), the swap, the two-by-two | 1 min 27 s |
| `gate_sup.py` ×2 | gate (b) at 750, 1,500, 2,500 steps and the 800-film rival | 1 min 17 s |
| `rivals.py`, `leak.py` | the mended reading, the three columns, the tube ceiling | 5 s |
| **total** | | **15 min 40 s of 35** |

19 min 20 s remain before the limit, and I stop and ask at 28 as agreed. The
search and the finals are planned for about 13 minutes if the lanes reach their
speed; the first cut is whole pictures (E10), then the feature target with fewer
seeds, never the six seeds of E2 and E3.

## 1b.15 Story in ten lines, corrected

1. A toyshop's model railway is filmed; three quarters of each film is covered and
   a machine paints it back. The dust on the glass comes back perfectly — copied
   from the picture before.
2. Measured: where a hidden place is still visible one picture earlier, copying it
   fills 0.87 of the hole, and that does not change with the share, because what it
   copies does not move. A rule that averages the places beside it does worse than
   a single grey tone.
3. The chance that a hidden place is visible at some other time is 1 − r^(F−1):
   still two in five at nine tenths hidden with six pictures. Hiding more is a weak
   cure, and the best share in the papers was found by trying.
4. Hide a tube — the same place in every picture — and no other picture shows it,
   at any share. That is VideoMAE's one idea, and it is exact.
5. A tube also makes the dust under it unknowable, so no arm can fill a tube beyond
   0.697 and the two arms' losses are not comparable.
6. Decide the exam first: which engine is in the film, and what it does. Four
   pictures are needed for the second; one picture and the two end pictures give
   exactly chance, and that is built in.
7. Change nothing but the holes: the filler trained place by place fills 0.758 of
   its own holes — twice the plain rule — and collapses when the other pictures come
   from another display. It copies. The tube-trained filler cannot, and does not.
8. The first network we built did neither, and had to be repaired; the page says so
   and gives both sets of numbers.
9. VideoMAE and MAE-ST rank the masks in opposite orders on the same data set, and
   no published run says why. The other cure changes the question: ask for a
   description of the hidden part. Under that objective scattered tubes are the
   worst mask V-JEPA tried and blocks through time the best.
10. Every number of that kind is a frozen-model score: the reader moves it 17
    points, the number of clips another 7, and a hand-made rule still names our
    timetables 0.963 of the time.

## 1b.16 Claim-ledger rows added or changed in Stage 1b

Read 26 December 2026 in arXiv's HTML of the version named, through `WebFetch`, by
me. No PDF downloaded; no page image checked yet, so every row still has to be
checked against the page image in stage 2 and dropped if it cannot be.

| Claim | Source and place | Read | Conditions to print |
|---|---|---|---|
| **Masking strategy on Something-Something v2: agnostic (random) 90 → 63.4, space-only 90 → 59.5, time-only 75 → 61.9** | MAE-ST (arXiv 2205.09113v2), **table 12(a)** | H | ViT-L, 16 × 224 × 224, patches 2 × 16 × 16, **200 epochs**, "directly pre-train and fine-tune on SSv2". The caption's own words: "We use a short pre-training length of 200 epochs." There is **no block row** in this panel — block appears only in the Kinetics table 2(a) — so no block number is quoted for SSv2. **This row is the reason the story's section 6 was rewritten**; the design reviewer found it and I read it myself afterwards |
| The text's sentence about table 12: "The results in Table 12 indicate that the default choices for Kinetics also lead to good performance on SSv2" | same, §C/appendix text | H | the authors do not comment on the tube's poor showing there. Also: their text says the default decoder depth of 4 is best while their own table 12(c) gives 63.9 at depth 1 against 63.4 — the page does not use decoder depth, but the mismatch is recorded |
| MAE-ST's "space-only" is the same construction as VideoMAE's "tube"; its "time-only" is VideoMAE's "frame" | MAE-ST figure 4 (names) against VideoMAE §3.3 | H | the page prints both names at first use and never swaps them silently |
| V-JEPA's winning multi-block mask also spans the whole temporal extent: it is a tube of large joined blocks; the losing "random-tube[0.9]" is a tube of scattered single places | V-JEPA (2404.08471v1), §3.2 and table 4 | H | so the page writes "blocks through time 72.9, scattered tubes 51.5", plus the causal rows 61.3 and 71.9, all K400 frozen attentive probe, ViT-L/16, pretrained on K710 + SSv2. **Table 4 states no training length**: said on the page (found by the design reviewer, to be re-checked on the page image) |
| Reader and clips are two separate levers | same, tables 3 and 12/14 | H | reader, same single clip: 56.7 → 73.7 (K400), 50.1 → 66.2 (SSv2). Clips, attention reader: 73.7 → 80.9 (K400). Never added together |
| V-JEPA 2's 77.3 on SSv2 is ViT-g at 384 pixels with 64 frames, 2 clips and 3 crops; appendix table 14's 76.5 is the same size; "single clip" is printed with the frame ablation, not with table 14 | V-JEPA 2 (2506.09985v1), table 4, appendix A.4.2 and A.4.3 | H, and the protocol detail from the design reviewer | the page gives the main table's number with its protocol and does not offer "single clip" as the reason for the gap. "+9.7" is "average" in the text and "up to" in the caption: both printed |
| Measured in our world: a copy one picture earlier fills 0.871 to 0.878; a copy somewhere earlier 0.838 to 0.861; the places beside it −0.18 to −0.43; a place-by-place hole can be filled to 0.975 and **a tube not beyond 0.697** | own runs, `leak.py`, `rivals.py` (world 301) | C | our world only; the engine covers 0.042 of a picture and 0.0169 of the pixels change between two pictures |
| Measured in our world: the repaired filler trained place by place fills 0.758 of its own holes against the plain rule's 0.384, and its miss rises from 0.232 to 1.215 when the other pictures come from another display | own run, `gate.py` (tuning seed 211, 1,500 steps) | C | one tuning seed; the finals repeat it on six |

## 1b.17 The new notes at the end of sm-brief.md, answered one by one

- **"A capability check is only passed if the trained thing beats the plain rivals,
  not merely rises" (the note drawn from this row's own failure).** Checked: the
  capability run reaches **0.970**, above the whole film raw (0.413), above raw
  minus the film's average (0.496) and above the hand-made movement rule with its
  cut-out (0.963). It therefore passes under the stricter reading, not only the
  0.70 bar. The earlier 0.359 did not, and the page says so.
- **"A swap control must swap in something genuinely different: check what the
  swapped item shares with the original."** Done, and printed: the partners share
  the display 1.000 / 0.950 / 0.000 of the time in the three rows, and the plain
  copying rule fills 0.507 / 0.424 / −0.275 under them. The control is only read
  from the "another display" row.
- **"A threshold or a 'nothing works below X' claim needs many worlds."** This page
  makes no threshold claim. "Share alone is a weak cure" is arithmetic about the
  chance of a copy, not a threshold, and it is stated as such. No sentence will say
  that a mask stops working below some share.
- **"Say in the program how a tie is broken and score that rule."** The shared
  ruler gives a tie to the lower class and a nearest-neighbour tie to the earlier
  row. Our labels are drawn uniformly and the rows are not sorted by class, so the
  rule can only matter where a score is already at chance; the share of the most
  used answer beside every score makes such a cell visible. Said once on the page.
- **"Read a description where the answer lives, and make the place a searched
  setting."** Deliberately **not** done here, and said on the page: the pooling is
  fixed by one stated rule for every encoder (the mean over the places of each
  picture, the pictures one after another), because a pooling chosen per arm would
  make the arms incomparable. The two readings that are printed — plain, and with
  the film's own average removed — are both applied to **every** arm. What a
  different reader does is the subject of section 8, with the published numbers.
- **"Numbers rounded twice come out wrong in the last digit."** The runs keep full
  digits in `runs/*.json`; rounding happens once, on the page.
- **"A lab must be built from the same data as the table beside it."** Labs 1 and 2
  read the same saved films and the same `holes.py` as section 1 and section 2;
  `check_claims.py` compares the lab against the programme, not against its own
  recipe.

---

# Stage 1c: lanes, the search, and the measured trainings (26 December 2026)

Run with the coordinator's go-ahead on the plan of 1b.11, unchanged. The finals use
worlds **310** (pretraining, 1,000 painted backdrops × 4 films) and **311** (exam,
160 displays × 20 films, split by display: probe 0 to 39, validation 40 to 59, test
60 to 159) with seeds **3001 to 3006**, opened once.

## 1c.1 Many networks side by side, checked against the plain one

`lanes.py` trains V fillers together: their weights are stacked in one row each
(`torch.func.stack_module_state`), the gradient of every lane comes from one
`vmap(grad(...))` call, and one hand-written AdamW step gives each lane its own
learning rate. Measured on the card with the real lane counts:

| lanes | a step | a network-step |
|---|---|---|
| 1 | 63.3 ms | 63.3 ms |
| 6 | 92.7 ms | 15.5 ms |
| 12 | 94.3 ms | 7.9 ms |
| 24 | 141.3 ms | 5.9 ms |
| 30 | 185.0 ms | 6.2 ms |

**The lanes were verified, not just used.** `test_lanes.py` trains one lane and the
readable one-network version of `filler.py` for five steps from the same seed, the
same films and the same holes, and compares every weight: the largest difference is
**1.75 × 10⁻⁶**, which is float32 rounding. That check is what makes 24 networks in
one job honest rather than a shortcut, and it goes in the provenance file with its
number (coordinator's point 1).

## 1c.2 The search, and the end of the list

Tuning worlds 301 and 302, seeds 211 and 212, 2,000 steps, 16 lanes. **The rate is
chosen by each arm's own filling error on validation films with its own way of
hiding** — a score that needs no labels, so the exam is never tuned on. The exam
scores along the list are printed beside it all the same.

| arm | .001 | .002 | .004 | .008 | .016 | chosen |
|---|---|---|---|---|---|---|
| place by place | .2732 | .2634 | .3166 | **.2344** | .2526 | **0.008** |
| tube | .7337 | .7257 | **.7240** | .7344 | .7391 | **0.004** |

The first pass had four rates and put place-by-place's best at **the end of the
list**, so the list was widened to 0.016 **for both arms**, as 1b.11 requires
(4 lanes, 2,000 steps). Both minima are now interior and the list is closed.

Two things the page says in these words (coordinator's points 2 and 3):
- **Place-by-place at 0.004 is out of line** (.3945 on seed 211 against .2387 on
  seed 212): **one bad run, not a trend**, and the minimum is interior after
  widening.
- **Blocks through time takes the tube's rate and was not searched separately** —
  it is a tube too, with joined blocks instead of scattered places. This is named
  **where the arm is introduced**, not only in a note, because E9 rests on it.

## 1c.3 What is measured here and what is read from papers

Said in the **opening** as well as in the closing table (coordinator's point 4):
the lesson's first half — what the picture before gives away, how a tube takes it
away, and what each filler can then fill — is measured here, on our own little
films. The second half — asking for a description of the hidden part instead of its
pixels — rests on **V-JEPA's and V-JEPA 2's published tables**. Our own mask-shape
comparison (scattered tubes against blocks through time) is the **pixel-target**
version of their question, not the feature-target one; the feature-target arm was
not run, and the page says so before section 2 rather than in a footnote.

## 1c.4 The finals: worlds 310 and 311, seeds 3001 to 3006, step 2,500

18 lanes in one job (5:16), then the supervised rival (2:51 over two calls).
Every number from `finals.json` through `report.py`; no number is rounded twice.
`blank_columns(train).sum()` is **0** for every arm and seed.

**Filling.** Relative miss, lower is better. The plain rule that copies the nearest
visible picture earlier scores 0.6177 on place-by-place holes and exactly 1.0000 on
both kinds of tube (it has nothing to copy). On tube holes **no rule can go below
0.308** (world 311: one grey tone misses 0.0354, of which the dust is 0.282 and the
grain 0.025).

| trained with | on place-by-place holes | on tube holes | on blocks through time |
|---|---|---|---|
| place by place | **0.2215** | 0.7319 | 0.7423 |
| tube | 0.6961 | **0.7023** | 0.7113 |
| blocks through time | 0.7022 | 0.7077 | **0.7153** |
| the plain copying rule | 0.6177 | 1.0000 | 1.0000 |

**The exams.** Share right of 2,000 test films from 100 displays that no arm has
seen, chance 0.25, with the film's own average over its pictures removed (one rule
for every arm). The share of films given the most used answer is in brackets; no
cell reaches 0.9, so every cell is a measurement.

| | which engine | which timetable |
|---|---|---|
| trained place by place | **0.6535** (up to 0.30) | **0.5003** (up to 0.33) |
| trained tube | 0.4948 (0.35) | 0.2680 (0.60) |
| trained blocks through time | 0.4547 (0.36) | 0.2655 (0.36) |
| untrained encoder | 0.4593 (0.35) | 0.2807 (0.51) |
| supervised on the same 800 labels | — | 0.3727 |
| raw, minus the film's average | 0.636 | 0.476 |
| found engine, with its cut-out | 0.622 | **0.966** |
| the whole film, raw | 0.606 | 0.399 |

### Against every line written beforehand

| | written beforehand | came out | |
|---|---|---|---|
| **E2** | the place-by-place arm ahead by more than 0.10 on place-by-place holes | **+0.4746 [+0.4666, +0.4826]** | held |
| **E3** | open, with the 0.308 floor printed | the tube arm ahead by **+0.0296 [+0.0170, +0.0421]**; both arms sit far above the floor | settled, and small |
| **E4** | the place-by-place arm must stay ahead of the plain copying rule | **+0.3962 [+0.3927, +0.3997]** on its own holes. The two tube arms are *behind* the rule on place-by-place holes (−0.0784 and −0.0845) and ahead of it on tube holes (+0.2977, +0.2848) | held |
| **E5** | the place-by-place arm's miss rises by more than 0.3 from "own film" to "another display" in at least 5 of 6 seeds | **+1.0632 [+1.0556, +1.0709]; 6 of 6** (95% Wilson 0.61 to 1.00). Tube +0.0729, 0 of 6; blocks +0.0634, 0 of 6 | held |
| **E6** | **two-sided**: an interval clear of 0 either way is a result | tube minus place by place **−0.2323 [−0.3121, −0.1526]**; blocks minus place by place −0.2348 [−0.3107, −0.1589]; blocks minus tube −0.0025 [−0.0296, +0.0246] | settled, **in the direction opposite to the working hypothesis** |
| **E7** | open | engine exam: the place-by-place arm is **level with the best rule** (+0.0175 [−0.0084, +0.0434] against raw-minus-the-film's-average) and above the untrained encoder (+0.1942 [+0.1563, +0.2321]). The tube arms are 0.14 and 0.18 below the rule | open, reported |
| **E9** | open | **not settled anywhere** (every interval holds 0): blocks minus scattered tubes is +0.0054 [−0.0008, +0.0117] on tube holes, +0.0039 [−0.0020, +0.0099] on block holes, −0.0402 [−0.0896, +0.0092] on the engine exam and −0.0025 [−0.0296, +0.0246] on the timetable | not settled |
| **E10** | whole pictures | **not run** (the declared first cut) | — |

### The control that decides how E6 may be read

Every arm against the untrained encoder, paired by seed:

| | which engine | which timetable |
|---|---|---|
| place by place | **+0.1942 [+0.1563, +0.2321]** above | **+0.2197 [+0.1448, +0.2945]** above |
| tube | +0.0355 [+0.0074, +0.0636] above | −0.0127 [−0.0452, +0.0199] not settled |
| blocks through time | −0.0047 [−0.0558, +0.0464] not settled | **−0.0152 [−0.0294, −0.0010] below** |

**So E6 may not be read as "a tube costs you movement", and not as "the tube arms
learned nothing" either.** (Corrected after the closing check of round 1. The first
version of this paragraph said that both tube arms failed to beat their own
untrained start on *either* exam; the table above already shows the scattered-tube
arm above it on the engine, +0.0355 [+0.0074, +0.0636], in six seeds of six.) The
plain reading, which `finals.json` holds and the first report did not print:

| plain reading, arm minus its untrained start | which engine | which timetable |
|---|---|---|
| place by place | +0.2622 [+0.2324, +0.2919] above | +0.1940 [+0.1433, +0.2447] above |
| tube | **+0.1023 [+0.0590, +0.1456] above** | -0.0102 [-0.0393, +0.0190] not settled |
| blocks through time | **+0.0567 [+0.0200, +0.0933] above** | -0.0197 [-0.0364, -0.0030] below |

Plain means: place by place 0.6987 / 0.4657, tube 0.5388 / 0.2615, blocks 0.4932 /
0.2520, untrained 0.4365 / 0.2717 (engine / timetable). In the plain reading the
place-by-place arm is settled ahead of the best engine rule: +0.0627 [+0.0435,
+0.0818] against 0.636.

The exams along the list of rates (tuning world 302, average removed, two seeds,
2,000 steps), which 1b.11 said would be printed and 1c.2 did not print:

| rate | place by place: engine / timetable | tube: engine / timetable |
|---|---|---|
| .001 | .5700 / .3440 | .5740 / .2820 |
| .002 | .6310 / .3435 | **.7035** / .3085 |
| .004 | .5585 / .3575 | .6340 / .2970 |
| .008 | .6560 / .4785 | .4050 / .2910 |
| .016 | .5515 / .5150 | .3135 / .2860 |

The best engine rule on that world is 0.656. So the honest sentence is: *on the
timetable neither tube arm beat its untrained start in either reading, one is below
it, and the tube arm is at chance at every rate; on the engine the scattered tube
rose a little (+0.036 with the average removed, +0.10 plain; blocks +0.06 plain
only), stays 0.14 to 0.18 below the best rule and 0.16 to 0.20 below the copying
arm, and its reading swings with the learning rate.* That is a statement about one
small network, one pooling and 2,500 steps, not about film.

### Against the rules that need no training

The interval covers the six trainings only; each rule is one value, with no seeds.

| | the best rule | the place-by-place arm against it |
|---|---|---|
| which engine | raw, minus the film's average, 0.636 | **+0.0175 [−0.0084, +0.0434]** — level |
| which timetable | found engine with its cut-out, 0.966 | **−0.4657 [−0.5425, −0.3888]** — far behind |

**The hand-made movement rule is not beaten, and it is not close.** That goes in the
opening, not only in the closing table (coordinator's point 3).

### The supervised rival, on the world where the finals are scored

World 311's own 800 probe films, 1,500 steps, three seeds a rate. Its list was
**widened to match the fillers'** after 0.004 came out at the top of a two-value
list, because an unequal search is the fault the briefs name three times:

| rate | .002 | .004 | .008 | .016 | chosen |
|---|---|---|---|---|---|
| timetable, mean of three seeds | .309 | **.373** | .361 | .306 | 0.004, interior |

So the filler trained place by place (**0.5003** over six seeds, 0.392 to 0.608)
reads the timetable better than the same encoder trained straight on the same 800
labels (**0.3727** over three seeds, 0.362 to 0.389). The two sets of seeds differ
in number, so this is reported as two spreads, not as a paired interval.
Printed beside it, as the coordinator asks: the tuning-world pair — the capability
check at **0.970** with many labels, and the same rival at **0.370** on 800.
Together they say the exam is answerable and that it is hard at the probe's label
budget.

## 1c.5 Processor time

| call | processor |
|---|---|
| stage 1 pilots and the gate work (1b.14) | 15 min 40 s |
| `test_lanes.py`, `speed.py` | 1 min 23 s |
| search (16 lanes) and widening (4 lanes) | 5 min 05 s |
| finals (18 lanes x 2,500 steps, 24 measurements) | 5 min 16 s |
| supervised rival, four rates | 2 min 51 s |
| `bars.py`, `rivals.py` on world 311, `report.py` | 18 s |
| **total** | **30 min 33 s of 35** |

4 min 27 s remain. The six seeds of E2 and E3 were never cut; whole pictures (E10)
was cut as declared, and the feature-target arm (E8) was not implemented.

(Added after the closing check of round 1.) The 30 min 33 s above is only the
counted part. The page, the checker, the builds and the browser passes that followed
were not timed, and the allowance was passed twice and raised twice, from 35 minutes
to 45 and then to 55; best estimate of the total, 45 to 55 minutes. The full account
is in `data-provenance.md` (Processor time) and in the record in `review.md`. The
search ran 2,000 steps a network, not the 2,500 of the plan and the finals.

---

# Stage 2: the page-image gate (26 December 2026, second author)

Every table row the page quotes was checked on the rendered arXiv PDF page in the
browser pane (nothing downloaded); the row-by-row record is in `review.md`. All rows
survived. Two entries above are corrected by it:

- **Section 13 and the design review's source table say the asterisk on VideoMAE's
  87.5 is unexplained. It is explained**: the caption of table 1(b) says that 87.5
  means masking 14 of the 16 frames. The page now says so.
- **V-JEPA 2's appendix table 14 (76.5) does not state its evaluation protocol.**
  The page no longer says "under a different protocol"; it says the table does not
  state how many clips it was scored on.
