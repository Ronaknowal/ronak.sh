# V-JEPA Extensions & Cross-Modal JEPA: stage 1 design

Topic id `v-jepa-extensions-cross-modal-jepa`, checked by node import of
`src/learn/data/generated/navigation.js` on 26 December 2026: title "V-JEPA Extensions &
Cross-Modal JEPA", track `self-supervised-learning`, section "Video, Sound & Several
Senses", status `planned`, no prerequisite ids, `designStatus: individual-design-required`,
no blueprint. Reader order in the track: Joint Embedding Predictive Architectures (JEPA),
Self-Supervised Learning for Video (VideoMAE, V-JEPA 2), **this lesson**, SSL for Audio &
Speech (wav2vec 2.0, HuBERT, AudioMAE), Theoretical Foundations of SSL. So the reader has
**not** yet read the sound lesson. **No topic note** exists
(`docs/teaching/topic-notes/v-jepa-extensions-cross-modal-jepa.md` is absent): nothing to answer.

Row S9, short name `jepa-ext`, port 7690, build folder `dist-jepaext`, CSS prefix proposed
`jext-`. Nothing is built: no page, no lab, no public programme, no manifest entry.
Author record, not an independent review. Pilot code and its earlier versions:
`<scratchpad>/s9/` (`claw.py`, `pilot3.py`; superseded `claw_v1.py`, `claw_v2_blobs.py`,
`claw_v3_two_chains.py`, `pilot1.py`, `pilot2*.py`).

> **How to read this file.** Sections 1 to 15 are the first design. The design review follows
> it (verdict: rework, narrow), and then **Stage 1b**, which changes the world a fourth time
> (one lamp with one real direction), replaces the opening, section 6's tables, the encoder
> search, D1's statement, the plan of section 7 and several ledger rows, and adds D8. **Where
> the two differ, Stage 1b wins**; it names each replaced part. No final seed has been touched.

**Title.** Kept. The id is linked from three published pages (JEPA, the video lesson, the
theory lesson). The page's first heading states the question, so the two halves of the title
(actions and planning; other signals) are held together by it.

## 1. Question and answer

**Question (sharpened from the brief).** A planner that works only with descriptions never
has to draw a picture. What must a description keep for a plan made in it to work in the
world, and why can the description not tell you itself when it does not?

The brief's "how would you know it is not?" is kept, and the pilots gave it a sharper form:
the description's own two checks (how well it forecasts itself; whether what it sees after
the play matches what the plan promised) both come out clean for a description that has
left the task out. So the last clause now asks for the reason.

**Answer in plain words.** Two things. First, the description must be *closed*: what it says
next must follow from what it says now and from what was done. Second, it must be *enough
for the task*: two moments that the description cannot tell apart must be equally good for
what you want. If both hold and the forecaster is right, the best plan in the description is
the best plan in the world (three lines of proof). Training by forecasting your own
description rewards only the first, and a guard against collapse only removes the
description that says nothing. Of all closed descriptions, such training prefers the one
whose numbers are easiest to forecast. In the JEPA lesson that was a virtue: the seam of the
quilt could not be foretold and was useless. Here it turns round: in a draughty arcade the
swinging claw is the hardest thing to foretell, and it is the one thing the task is about.
The description that drops it forecasts itself *better* than the one that keeps it, its plan
promises exactly what its own eyes later report, and the claw lands beside the toy. You find
out only with a measurement from outside the description: did it grab the toy; can the claw's
place be read from the description; what does the same search do with the true machine, with
two numbers chosen by hand, and with no plan at all.

**What the pilots say about the rivals, to be stated at the start of the page:** in our small
machine two numbers chosen by a person plan as well as the true simulator, all twelve raw
readings do too, and a reflex with four tuned dials comes close. The learned description
equals the tuned reflex only when it has room for everything. So the page does not claim that
a learned description wins here. It shows where one goes wrong and how that is found. The
case *for* planning in a learned description rests on what its makers report for pictures of
real scenes, which nobody can describe by hand, and those reports are quoted with their
conditions (section 12).

**Opening (plain visible paragraph).** At the end of the pier stands a claw machine. A coin
buys twenty seconds. The joystick drives a trolley along a rail; the claw hangs under it on a
cord, and swings; when the time is up the claw drops wherever it happens to be. Jun has
watched four hundred plays through the glass and written each moment down as three numbers:
where the trolley stands and how the chain of lamps is lit. Those numbers are wonderfully
regular. From any two moments and the push on the joystick, Jun can foretell the next almost
without error. So Jun plans with them: of sixty-four ways to push, keep the one whose last
foretold moment looks most like a photograph of the claw hanging still above the bear. The
trolley stops above the bear, to a hair. The claw, still swinging from the last hard push,
comes down beside it. And when Jun compares the plan with what the notebook says happened,
they agree. What was wrong with the notebook, and how could Jun have known?

Closed in section 5 of the story (what was wrong: the list had no place for the claw, so it
could not report its absence), section 6 (how to know) and in one plain sentence at the end.
The three numbers, the four hundred plays, the twenty seconds and the sixty-four tries are
the experiment's real settings (k = 3, 400 plays, T = 20, N_try = 64) and come back with
their measured answers.

**Outcomes.** The reader can
1. draw an action-conditioned forecaster in description space and say what is trained, what
   is frozen and what the forecaster is told;
2. write the planning loop: tries, imagined pieces, energy as distance to the goal's
   description, first action, plan again;
3. state the two conditions (closed, enough for the task), prove that together they make the
   description's best plan the world's best plan, and give a description that has one
   without the other;
4. say what self-forecasting with a guard rewards, and why a description left out for being
   hard to foretell is not thereby unimportant;
5. name the measurements that can and cannot detect a blind description;
6. say why planning needs a description per place and what pooling throws away;
7. read a published latent-planning result with its conditions, and say what is documented
   and what is not, for robots and for sound and text.

## 2. Story, section by section

| # | Section | What it adds, and why it is needed | Bridge to the next |
|---|---|---|---|
| 0 | Opening | The claw machine and Jun's notebook. One sentence that simple rivals win in our machine. | What does "plan with three numbers" mean, exactly? |
| 1 | A plan made of descriptions | The machine drawn with its parts and its twelve light cells (the *raw readings*). A *description* (the JEPA lesson's word) is a few numbers computed from the readings. A *forecaster* gets the last two descriptions and **is told what was done**: the JEPA lesson's "told where", with the push in place of the place. One step traced by hand with the two hand-chosen numbers (trolley 9, push +1: trolley 9.25, claw still 9.0; second push: 9.675 and 9.1). | One step is not a plan. |
| 2 | From a forecast to a plan | Imagined piece = forecasts fed back in. Goal = the description of a goal picture. *Energy* of a plan = distance between the last foretold description and the goal's (the JEPA lesson's energy: a cost for a pair; now the pair is plan and goal). Search, first action, plan again: one sentence each and a link, because Model-Based RL teaches shooting, CEM and MPC. Count the work: 64 tries x 3 rounds x 210 steps = 40,320 imagined steps a play, each of k numbers. | Which numbers should the description hold? |
| 3 | Two things a description must do | *Closed* and *enough for the task*, each defined on the machine; the proof (D1); a table of four descriptions of the machine: lamps only (closed, not enough), trolley only (closed, not enough), claw only (enough, not closed), trolley and claw (both). Lab 1. The link to Model-Based RL's "wrong pictures, right values": that section asked which *errors* matter; this one asks which *omissions* do. | A person can pick trolley and claw. Who picks, when nobody can write the list? |
| 4 | What training by self-forecast rewards | The JEPA loss with the action added; the guard (spread 1, uncorrelated: the Barlow Twins & VICReg lesson's rules, enforced exactly here). "Say nothing" is closed: the guard removes it. Every other closed description passes. Which one wins? The one easiest to foretell. Our learner defined (ours, linear, never called V-JEPA 2-AC). Measurement: what is kept as the size k grows, in a calm hall and in a draught (drawing F5). | So in a draught it has no claw. Does that matter for the plan? |
| 5 | The same search for everyone | Arms, what each is told, the exact floor (D3), results with every seed. Blind description against the gentlest reflex; room for everything against the tuned reflex; hand-made against the true simulator. The encoder trained without the joystick. | The blind plan failed. Did anything inside it say so? |
| 6 | How you would know | Four measurements side by side for the blind and the full description: own forecast error (lower for the blind one), promised distance and distance seen afterwards (they agree for both), the miss measured on the real claw, the readout of the claw from the description. Rule: a description cannot report what it leaves out. Lab 2. Recall, with a link, Model-Based RL's promised and received: there the model was wrong about what it described; here it is right about everything it describes. | One description for the whole scene was enough here. Is it for a picture? |
| 7 | One description per place | The JEPA lessons' patch features kept as a grid. Pooling: the mean over a band's cells is exactly 0.5 wherever the trolley stands (D4). What the makers do and report: V-JEPA 2-AC feeds 16 x 16 feature maps per picture; DINO-WM on patch features against one vector; V-JEPA 2.1's dense loss. | Now the published systems, read with care. |
| 8 | What the makers report for robots | V-JEPA 2-AC (frozen encoder, under 62 hours of robot video without rewards, energy, CEM, two labs, 16 seconds a move), DINO-WM, PLDM, LeWorldModel, the JEPA-WM study, V-JEPA 2.1's planning result; their own stated limits; what no source we read documents. A table in the form of Model-Based RL's "read it with care". | The same template, with something else in the place of the push. |
| 9 | Other signals | One table: what is shown, what is asked for, what the forecaster is told, what the makers report, what is open. Rows: I-JEPA (told where), V-JEPA (where, through time), V-JEPA 2-AC (what was done), A-JEPA and Audio-JEPA (where in time and pitch), VL-JEPA (told the question; asked for the meaning of the answer), LLM-JEPA (one view of a text asked from another). The two conditions reread for each: enough for which task? | Deeper: why not plan in pictures? |
| 10 | Pictures or descriptions (deeper) | Two sharp blobs: pixel distance is the same at 5 and at 10 apart (D7), so far from the goal the energy is flat; a description by place gives a slope. Links, no repetition: Video Generation draws the next frames; Model-Based RL, section 10, leaves "pictures or values" open and gives DreamerV3's ablation. The makers' timing claim (16 seconds against 4 minutes) as their report. | Use it. |
| 11 | Use it | The checks as a list; the planner in NumPy (shipped, run); an action-conditioned training step in PyTorch, labelled "not run here" unless stage 2 runs it; the answer to Jun's question in one sentence; choice table (true rules known; a few numbers a person can write; raw readings small enough; only pictures). | Practice |

First pass: 0 to 9 and 11. Section 10 is the one deeper part. Every section with a comparison
names the simple rivals (hand-made numbers, raw readings, tuned reflex), as do the opening,
the answer, the closing table and Readiness.

## 3. Overlaps (taught there, reminded here, new here)

Searched `navigation.js` (node import) and `src/learn/data/topics/` for: JEPA, V-JEPA 2-AC,
action-conditioned, world model, latent planning, CEM, MPC, DINO-WM, dense features,
VL-JEPA, LLM-JEPA, A-JEPA. Read in full: the JEPA design record and page; the video lesson's
design record (sections 1 to 5, 12, 13, review, Stage 1b, Stage 1c) and the page's sections
on V-JEPA and V-JEPA 2; Model-Based RL sections 4 to 6, 9, 10, 12 and its terms; the section
list of Video Generation.

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Description as target; forecaster; told where; context and target blocks; energy as a cost for a pair; flat energy; the three guards | Joint Embedding Predictive Architectures (JEPA), sections 2 to 5 | one sentence each with a link | **told what was done**; energy of a *plan*; the description used to choose actions |
| "The target decides what is asked"; leaving out what cannot be foretold helped; "what can be predicted is not what matters" | same, sections 3 and 7 | two sentences; its result quoted exactly (hand-made rule level with the learned target on the quilts; features ahead of brightness only with whole blocks hidden) | the opposite case: what cannot be foretold is what the task needs |
| Time as signal, tubes, V-JEPA, V-JEPA 2 pretraining and frozen evaluation | Self-Supervised Learning for Video (VideoMAE, V-JEPA 2) | one paragraph; its own findings quoted (tube arms learned to fill tubes but left nothing its probe could read; a hand rule won the movement exam at 0.966) | the frozen encoder with a forecaster trained on actions afterwards |
| V-JEPA 2-AC | same: named only ("post-trained on under 62 hours ... zero-shot pick-and-place") | - | taught here in full |
| Model of the world, shooting, CEM, MPC, value at the end of a plan, "a search can be too thin" | Model-Based RL (Dreamer, MuZero, World Models), section 4 | one sentence each, same words (N_try, h_plan, imagined piece), link | goal given as a picture's description instead of a reward |
| A small error over many steps; the plan looks for the mistake; promised and received | same, sections 5 and 6 | two sentences, link | a description with **no** error in what it describes, and a plan that still fails; *seen afterwards* as a third number |
| Latent world model, Dreamer, value equivalence, "wrong pictures, right values", pictures-or-values left open | same, sections 9 and 10 | one paragraph, link; not repeated | the two conditions on a description for goal-reaching, without rewards |
| Drawing the next frames; cost of a clip in tokens | Video Generation Architectures & Training | one sentence, link | - |
| Variance and covariance rules as a guard | Barlow Twins & VICReg (Redundancy Reduction Methods) | one sentence, link | the guard enforced exactly on a linear description; it also sets the ruler of the goal distance (to be tested, E6) |
| Linear probe, controls, groups | SSL Augmentations, Invariance & Representation Evaluation | one sentence, link | readout of a task quantity as the check on a planning description |
| Foretelling the next latent in RL (SPR), augmentation | Representation Learning for RL (CURL, DrQ, Data Augmentation) | one link | - |
| Masking in time for sound; wav2vec 2.0, HuBERT | SSL for Audio & Speech (wav2vec 2.0, HuBERT, AudioMAE) | named and linked as the place where sound is taught; nothing assumed from it | the two audio JEPAs as rows of the table only |
| Image-text contrast; joining an image encoder to a language model | CLIP & Language-Supervised Visual Learning; Vision-Language Models (CLIP, SigLIP, BLIP-2) | one sentence, links | VL-JEPA's row |
| LeJEPA's bell test (SIGReg) | Theoretical Foundations of SSL (LeJEPA, Information Theory) | one link where LeWorldModel's guard is named | - |
| Robot MPC with constraints; world models beyond rewards; robot foundation models | Model Predictive Control, CEM & Latent Planning; World Models & Predictive Learning; Vision-Language-Action Models & Robot Foundation Models (all **planned**, other modules) | linked by id with "(planned)", no anchor | - |

**Share, split or link.** No published lesson teaches action-conditioned prediction in a
JEPA or JEPAs for other signals. Model-Based RL owns learned models for control with rewards
and is linked for every mechanism it teaches; its reader does not know the JEPA guards or
probes, and this module's reader arrives from the two JEPA lessons with a question that
module never asks (what a self-forecasting description leaves out). **Decision: a separate
lesson in the self-supervised module only**, linking Model-Based RL both ways (it already
links the JEPA lesson; a link from its section 10 to this topic is listed for the
coordinator). The planned robotics lesson on MPC and latent planning will overlap section 2
here; its author should link this page for goal-by-picture planning.

**Not contradicted.** The JEPA lesson's results stand as it states them: on its quilts a
hand-made rule matched the learned target, and features were ahead of pixels only when whole
blocks were hidden. The video lesson's results stand as it states them. This page adds a
case where dropping the unforeseeable hurts; it does not say that the earlier case was wrong.

## 4. Derivations, with their conditions

**D1. Closed and enough give the same best plan.** World: state s, action a, next state
T(s, a) (no chance), goal cost c(s) at the drop. Description phi(s). *Closed*: there is F
with phi(T(s, a)) = F(phi(s), a) for all s, a. *Enough*: there is c~ with c(s) = c~(phi(s)).
Claim: for every start s_0 and every list of actions a_0 .. a_{T-1}, the cost foretold in the
description, c~(F(...F(F(phi(s_0), a_0), a_1)..., a_{T-1})), equals the true cost c(s_T).
Proof: by closure phi(s_1) = F(phi(s_0), a_0); repeat T times to get phi(s_T) = the foretold
description; apply c~. So both rank all plans alike, and any search finds the same best plan
in either. *Conditions, in the statement box:* no chance in the world; F known exactly; the
same search. With chance, "closed" must hold for the whole distribution of the next
description, and the statement is about expected cost (the model-irrelevance abstraction; Ni
and others 2024 call the pair "ZP and RP" and state that "Satisfying ZP only is trivial and
can be achieved by employing a constant representation", section 2).
*The converse fails twice.* Closed without enough: phi = constant, or phi = lamps. Enough
without closed: phi = claw position alone; the cost can be read, the next value cannot be
foretold from it. Both on the page with the machine's numbers.

**D2. Goal by picture.** With c~(z) = distance(z, phi(s_goal)), energy 0 means only
phi(s_T) = phi(s_goal): the plan asks for *any* state that the description cannot tell from
the goal. That set is acceptable for the task exactly when the description is enough. For
"trolley and lamps" it holds every claw offset.

**D3. The machine and its exact floor.** State (x, v, d, w): trolley place and speed, claw
offset from the trolley and its speed; claw place q = x + d. One step with push u in [-1, 1]:
acc = -0.3 v + 0.25 u; v' = v + acc; x' = x + v'; w' = 0.85 w - 0.25 d - acc + gust;
d' = d + w'. Gust: normal, spread sigma. Linear, so everything below is exact.
- A push does not move the claw in the same step: q' = x + v + 0.75 d + 0.85 w + gust, no u.
  It moves it one step later by 0.1 per unit of push (0.25 x (0.25 + 0.15)).
- Hand trace from rest at 9 with u = +1 three times: (x, q) = (9.25, 9.0), (9.675, 9.1),
  (10.2225, 9.3925).
- **Floor.** For the mean squared miss (q_T - goal)^2, the Riccati recursion with no cost on
  the push gives, for *any* rule with *any* joystick: sigma^2 x (1 + 1.6^2) = 3.56 sigma^2.
  The last gust moves the claw by itself (1); the gust before moves it by 0.75 + 0.85 = 1.6 at
  the drop; all earlier gusts can be cancelled by an unbounded joystick. Root mean square
  1.887 sigma: **0.1509 at sigma = 0.08**, 0 in a calm hall. *Condition, on the page:* this
  is a floor for the bounded joystick too, but not reached by it (late pushes are weak: 0.1
  per unit), so the true simulator with our search stands a little above it (0.173, pilot).
- Free swing of the cord: period 2 pi / sqrt(0.25) = 12.6 steps, amplitude shrinking by
  about 0.92 a step.

**D4. Pooling.** A band has four cells that answer to position p with brightness
0.5 + slope_j (p - 12)/12, slopes -0.5, -0.2, 0.2, 0.5. Their mean is 0.5 for every p (the
slopes add to 0). So a description made by averaging over the places of a band is the same
number wherever the trolley stands: closed (it never changes) and blind. Any weighting with
sum(weight_j slope_j) not 0 keeps the place; that is what "one description per place, not
averaged" preserves.

**D5. What the action cannot change adds the same to every plan.** If the description splits
into a part the push cannot change (lamps) and a part it can, and the two are uncorrelated
(orthogonal after the guard), the squared distance to the goal's description is the sum of the
two parts, and the first is the same for every plan. So lamps in the goal photograph that
differ from the lamps at the drop do not change which plan is best. *Condition:* squared
distance and orthogonal parts; with L1 distance or mixed coordinates it need not hold (a
practice task). In the pilot the lamp part was 3.86 of the distance for every plan and the
rest 0.002.

**D6. The bill.** Per play: sum over the 20 steps of 64 tries x 3 rounds x (steps left)
= 192 x 210 = 40,320 imagined steps for every arm. Numbers computed per imagined step: 2
(hand-made), k (learned), 12 (raw readings), 4 (true state).

**D7. Flat far from the goal (deeper section).** Two blobs exp(-(i - p)^2 / 2) on a line of
pixels, centres s apart: squared pixel distance = 2 M (1 - exp(-s^2 / 4)), M the blob's sum of
squares. At s = 5 it is 0.998 of its largest value, at s = 10 it is 1.000 of it. A description
by place gives s^2: 25 and 100. Pilot, first version of the world (sharp 20-pixel bands, true
equations and exact pictures given to the planner, distance in pixels, 200 plays): 0.98 of
the plays grabbed, but the root mean square miss was 2.38 against 0.217 with the distance
taken on the claw's place, because in the remaining plays no try came near enough for the
distance to move. One seed, a pilot: printed as such or run again in stage 2.

## 5. The world, and why this one

**A claw machine on a pier** (new; checked against every list in `sm-terms.md` and
`rl-terms.md`: no arcade, no claw machine, no joystick. Row 31 of the RL module has a harbour
crane as a table of 11 situations with "steady" and "swinging" lifts; that is another machine,
another question and no equations, and the page does not mention it. Named here so that the
reviewer can judge the distance.) Person: **Jun** (not Mira, Esme, Ana, Ben or any other name
in the lists).

- **Dynamics:** D3. Trolley starts at rest between 7 and 17, goal between 7 and 17 and at
  least 3 away; the claw starts with a small swing (offset spread 0.3, speed 0.1). Timer
  T = 20 steps. Score: miss = claw place at the drop minus the goal; main summary root mean
  square miss over 200 plays; beside it the share of grabs (miss under 0.75), a threshold
  fixed before the first run and not tuned.
- **What the machine reports (the "picture"):** twelve light cells a step. Four watch the
  chain of lamps (brightness 0.024 x (0.5 + 0.5 sin(phase + j x 90 degrees)), the chain repeats
  every 7 steps), four look along the rail, four at the claw (D4's slopes). Camera grain
  0.0005 on every cell, fresh each step. The toys never move and are left out of the readings.
  A goal is given as the twelve readings of "trolley and claw at rest above the toy", taken at
  some other moment of the lamps.
- **Why cells and not a sharp picture.** The learner here is a straight-line encoder with a
  straight-line forecaster, so that its best answer can be found and checked exactly and in
  seconds. On sharp pictures a straight-line reader can form endless smooth functions of the
  trolley's place that a straight-line forecaster cannot roll forward, and no size of
  description planned well (first version, below). Cells that answer in a straight line to
  position give the learner a world in which a perfect description exists, so that *which*
  description it chooses is the only question. The page says this where the machine is
  introduced, with the first version's numbers.
- **Play data (the stand-in for recorded robot video):** 400 plays of 30 steps with random
  pushes held for 1 to 5 steps, no goals, no rewards, plus 200 more for checking forecasts.
- **Halls.** Draughty: sigma = 0.08. Calm: sigma = 0. One line of the program apart.

**Built-in limits, to be stated on the page:** twelve numbers, not a camera; one straight
rail; a linear world, where a tuned linear reflex is nearly the best possible controller by
theory; a learner that is linear; real dimensions after whitening: 4 (two for the lamps, one
for the trolley, one for the claw), so k = 4 is "everything".

**History of the world (all on tuning seed 901, before any final seed; the page tells it):**
1. *Sharp pictures, 3 bands of 20 pixels, hard-swinging cord (pull 0.2, damping 0.05, push
   0.45), T = 14, grain 0.01.* Learned description of size 3 (lamps and trolley): own
   forecast error 0.0024, claw offset readable 0.018, root mean square miss 1.12 (hand-made
   0.245, true simulator 0.217, push-towards reflex 1.29, tuned reflex 0.357). Sizes 4 to 16:
   misses 2.2 to 7.8, although the offset became readable (0.69 to 0.86) from size 6: the
   added numbers were functions of the trolley's place that the forecaster got wrong 10 steps
   ahead (unexplained 0.36 to 0.75), and the plans went there. A straight-line model on the
   pixels themselves: 8.98, worse than not touching the joystick (5.07). Two faults of mine
   were also in it: the claw left the picture in 1.4% of play frames, and my search for the
   description took steps too small to move (fixed step on a loss of size 0.001).
2. *Same pictures 24 wide, calmer cord (the constants of D3), T = 20.* Size 3: 0.99; sizes 4
   to 8: 1.67 to 2.36, offset never readable (0.02): the description filled with finer and
   finer detail of the trolley.
3. *Sixteen cells with two lamp chains, grain 0.01:* the cells were too grainy to read the
   claw (hand-made 0.46).
4. *Twelve cells, one chain, grain 0.0005* (above). The search for the description now turns
   kept against dropped directions to the best angle, starts once from a closed-form guess and
   five times at random, and prints all six losses.
What changed between 1 and 4 and why is on the page; versions 1 and 2 are **not** rerun as
controls unless the review asks (the lesson's claim does not rest on them; D7 keeps one of
their findings, as a pilot number).

**The learner (ours; no result sentence carries a paper's name).** Readings are centred and
whitened (directions with variance under 3 x grain^2 dropped: 4 remain). Description
code_t = the whitened readings times a matrix with k orthonormal columns: its k numbers have
spread 1 and are uncorrelated, exactly (the guard). Forecaster: a straight-line map from
(code_t, code_{t-1}, push) to code_{t+1}, fitted by least squares; loss = unexplained share of
the next description, averaged over its k numbers. The encoder is the matrix with the lowest
loss. Two encoders: *joystick given* (the forecaster sees the push while the encoder is
chosen) and *trained without the joystick* (it does not; the forecaster used for planning is
then fitted with the push on the frozen encoder, which is the order of training that V-JEPA 2
and its action-conditioned stage use, in a far smaller and different form; said once).

## 6. Pilot numbers (tuning seeds 901 and 902; never to be printed as results)

Cells world, T = 20, 100 plays, search 64 tries x 3 rounds, 8 best kept. Root mean square
miss; grabs in brackets.

| Arm | told | draught, seed 901 | calm, seed 901 | draught, seed 902 |
|---|---|---|---|---|
| exact floor | - | 0.151 | 0 | 0.151 |
| true simulator | state and equations | 0.173 (1.00) | 0.000 (1.00) | - |
| hand-made (trolley, claw), cost on the claw | that the claw counts | 0.172 (1.00) | 0.021 (1.00) | 0.174 (1.00) |
| hand-made, distance to the goal's two numbers | nothing more | 0.194 (1.00) | 0.017 (1.00) | 0.187 (1.00) |
| all 12 raw readings, ridge 1e-8 | nothing | 0.196 (1.00) | 0.020 (1.00) | 0.186 (1.00) |
| all 12 raw readings, ridge 1e-4 | nothing | 0.407 (0.95) | 0.310 (0.98) | 0.372 (0.96) |
| learned k = 1, joystick given | nothing | 0.606 (0.80) | 0.511 (0.88) | - |
| learned k = 2 | nothing | 0.784 (0.58) | **0.028 (1.00)** | - |
| learned k = 3 | nothing | **0.673 (0.75)** | **0.069 (1.00)** | **0.531 (0.82)**; calm 0.054 |
| learned k = 4 | nothing | 0.250 (0.99) | 0.048 (1.00) | 0.252 (0.99) |
| learned k = 2, trained without the joystick | nothing | 5.725 (0.03) | 0.388 (0.94) | - |
| learned k = 3, trained without the joystick | nothing | 0.615 (0.79) | 0.526 (0.83) | - |
| reflex: push towards the goal, gain 0.1 / 0.2 / 0.4 / 0.8 | the goal's place | 0.743 / 0.391 / 0.424 / 0.913 | 0.726 / 0.209 / 0.287 / 0.887 | - |
| reflex, four dials tuned on 300 other plays | the goal's place | 0.241 (1.00) | 0.022 (1.00) | - |
| joystick untouched | - | 5.380 (0.00) | 5.419 (0.00) | - |

**What each learned description holds** (readout of trolley place, claw offset, one lamp cell
on 200 held-out plays; own loss = unexplained share per number; seed 901):

| | k | own loss | 10 steps ahead | trolley | claw offset | lamp | promised beyond lamps | seen afterwards beyond lamps |
|---|---|---|---|---|---|---|---|---|
| draught, joystick given | 1 | 0.00002 | 0.0001 | 1.000 | 0.009 | 0.000 | 0.0000 | 0.0000 |
| | 2 | 0.0029 | 0.0022 | 1.000 | 0.009 | 0.888 | 0.0005 | -0.015 |
| | 3 | **0.0017** | 0.0020 | 1.000 | **0.009** | 0.998 | 0.002 | -0.018 |
| | 4 | **0.0042** | 0.033 | 1.000 | **1.000** | 0.998 | 0.018 | 0.009 |
| calm, joystick given | 2 | 0.0005 | 0.0002 | 1.000 | 1.000 | 0.000 | 0.000 | 0.001 |
| | 3 | 0.0023 | 0.0015 | 1.000 | 1.000 | 0.889 | 0.002 | -0.014 |
| draught, without the joystick | 2 | 0.0026 | 0.0030 | -0.004 | 0.000 | 0.998 | 0.004 | -0.018 |
| | 3 | 0.0021 | 0.0058 | 0.997 | 0.021 | 0.998 | 0.005 | -0.016 |
| calm, without the joystick | 2, 3 | 0.0035, 0.0021 | | 0.996 | 0.027 | 0.885, 0.998 | | |

**Plainly:**
1. In the draught the description of size 3 keeps trolley and lamps and drops the claw. It
   forecasts itself 2.4 times better than the size-4 description that keeps everything
   (0.0017 against 0.0042), its plan's promise and what it sees afterwards agree to about 0.03, and
   its miss is 0.67 and 0.53 on the two seeds, against 0.19 for the hand-made numbers. It is
   also behind the gentlest reflex (0.39): a plan that cannot see the claw has no reason to
   arrive early and gently.
2. Take the draught away and the same size keeps the claw (readable 1.000) and plans at 0.07
   and 0.05. One line of the world decides. Sizes 1 and 4 behave alike in both halls (blind;
   everything), as they must.
3. With room for everything the learned description is at 0.25, level with the tuned reflex
   (0.24) and behind the raw readings (0.196) that hold the same information. I suppose the
   guard's rescaling is the cause (after it, a unit of the claw's offset counts roughly ten
   times as much in the goal distance as a unit of the trolley's place, because the offset
   varies so much less in play; trolley miss 0.18 against 0.03). **Not tested:**
   E6 tests it, and the page gives no reason unless E6 supports one.
4. Hand-made two numbers, raw readings and true simulator are level (0.17 to 0.20; floor
   0.151). The tuned reflex is 0.05 to 0.07 behind them.
5. An encoder trained without the joystick drops the claw at sizes 2 and 3 even in the calm
   hall, and at size 2 in the draught it keeps only the lamps: the plan then leaves the
   joystick alone (5.7, as bad as not playing). Without being told what was done, everything
   the joystick moves is weather.
6. The random starts of the encoder search matter: in the calm hall at size 2 the closed-form
   start found the description with the claw (loss 0.00046) and all five random starts stopped
   at "trolley and one lamp" (0.0029). The page prints all starts, and says that the encoder is
   the best of six.
7. The raw readings are sensitive to their ridge (0.196 against 0.407), and the better value
   is at the lower edge of a two-value list: the list is widened downwards before the finals
   (section 7).

**Processor time, stage 1:** 161.7 (first pilot, slow learner) + 5.6 + 85.2 + 29.7 + 15.4 +
28.6 + 25.4 + 15.5 + 23.8 + 47.7 + 8.3 + about 4 for five short checks = **about 451 s =
7 min 31 s of the 24 for design and lesson together (31%)**. All through `small.sh` with one
thread, except four short checks and two scans run with OMP_NUM_THREADS=1 beside the queue
(under 16 s each). Peak memory not measured; the largest array is 15 MB.

## 7. Experiment plan, fixed before any final seed

Programs (stage 2, `public/learn-code/jepa-ext/`): `claw.py` (machine, cells, play),
`describe.py` (hand-made numbers, whitening, the encoder search, forecaster), `plan.py` (one
search for every arm), `floor.py` (D3), `study.py` (one seed and hall per call, saves every
play's miss), `report.py`, `check_claims.py` (plain Windows console, writes nothing into the
repository), tests (`test_claw.py`: hand trace, floor against a brute-force check on a short
timer, cells read back to positions, the encoder search against exhaustive search over the
natural descriptions, the lab's JavaScript machine against `claw.py` on a few hundred inputs).
Threads fixed to 1 before NumPy is imported. Full digits in the results file, rounded once.

**Seeds.** Tuning 901 to 904 (901 and 902 are used). Finals **9101 to 9110**, opened once,
the same ten for both halls. One seed = new play data, new encoders and forecasters, 200 new
plays; within a seed every arm has the same starts, goals, gusts, grain and search noise.
Intervals: paired differences over the ten seeds, mean +/- t(0.975, 9) s / sqrt(10), every
seed shown; counts with Wilson intervals. An interval that contains 0 is "not settled".
"The same" only if the whole interval lies within +/- 0.03.

**Settings, chosen on tuning seeds only, lists printed with their scores, widened for all if
the end of a list still climbs:**
- search: 64 tries, 3 rounds, 8 kept, first spread 0.6, plan again every step: equal for every
  arm. Printed along {16, 64, 256} tries for the true simulator, the hand-made numbers and the
  learned k = 4 (first version: 8 times the tries and 5 rounds moved the true simulator from
  0.217 to 0.200).
- raw readings: ridge in {0, 1e-12, 1e-10, 1e-8, 1e-6, 1e-4}, by the forecast error 10 steps
  ahead on held-out play (not by the miss).
- reflex "push towards": gains {0.05, 0.1, 0.2, 0.4, 0.8, 1.6}. Reflex with four dials: 3,000
  random settings on 300 tuning plays per hall, ranges [0, 2], [0, 3], [-3, 3], [-4, 4] (pilot
  bests are inside: 0.79, 2.02, 0.41, -0.70 and 0.55, 2.48, 1.33, -0.60), then frozen. A
  second form with gains chosen by the ten best averaged is printed beside it.
- learned description: k = 1, 2, 3, 4 (4 is all there is); six starts; no other dial.
- hand-made: no dial.
- **Main size k = 3**, fixed now: the largest size that is not everything.

**Arms** (every table has a column "told"): exact floor; true simulator (state and
equations); hand-made, cost on the claw (told that the claw counts); hand-made, distance to
the goal's numbers; raw readings; learned k = 1..4 with the joystick given; learned k = 1..4
trained without the joystick; push-towards reflex at its tuned gain; four-dial reflex;
joystick untouched; uniformly random pushes.

| | Compared (root mean square miss, draught unless said) | Written beforehand | What could come out otherwise |
|---|---|---|---|
| **E1** blind | learned k = 3 minus hand-made (distance to goal) | interval above **+0.20**; and claw offset readable below 0.1 in at least 9 of 10 seeds; and own loss of k = 3 below own loss of k = 4 in 10 of 10 | not reached: the page says our machine did not show it and rests on D1, D2 and Sobal's report |
| **E2** one line of the world | (learned k = 3 minus hand-made) in the draught minus the same in the calm hall | interval above **+0.20**; calm: offset readable above 0.9 in at least 9 of 10. Only then is "hard to foretell" named as the reason | calm also blind in several seeds (the random starts, pilot point 6): reported as counts, reason not named |
| **E3** nothing inside says so | for k = 3 and k = 4: promised distance minus distance seen afterwards (both beyond the lamps' part) | both within 0.05 of 0 on average: "the description's own account is clean for both" | a gap for k = 3: then the description does betray itself here, and section 6 is rewritten around that |
| **E4** room for everything | learned k = 4 minus hand-made; minus raw readings; minus four-dial reflex | open; "the same" needs +/- 0.03 | - |
| **E5** simple rivals | hand-made minus true simulator; raw minus hand-made; four-dial reflex minus hand-made; push-towards reflex minus learned k = 3 | open, two-sided. If a reflex is level with the planners the opening, answer and closing table say so | - |
| **E6** the ruler | learned k = 4 planned with the distance taken after undoing the guard's rescaling, minus the usual k = 4; and minus raw readings | open. Only if the first is below 0 and the second within +/- 0.03 is the rescaling named as the reason for point 3 | no change: the page says the reason is not known |
| **E7** told what was done | encoder trained without the joystick, k = 2 and k = 3, minus the encoder with it; both halls | open; counts of seeds in which trolley and claw are readable | - |
| **E8** another timer, nothing retuned | T = 12: hand-made plan, four-dial reflex with its dials for 20, the same reflex retuned for 12; three tuning-free seeds 9101 to 9103 | open. The sentence "a plan needs no retuning" is printed only if the untuned reflex is behind the plan with an interval clear of 0 and the retuned one is not | the reflex holds up: said |
| **E9** controls that must pass | untouched and random pushes far above every planner; true simulator within 0.05 of the floor; the lab's JavaScript machine equal to `claw.py` | a failed control stops the finals | - |

A null result counts only beside a control that needed the effect: "the lamps do not change
the choice" (D5) is checked by replanning 200 plays with another goal photograph and counting
changed first actions. Read after the finals and marked as such on the page if a sentence
rests on it: anything not in this table.

**Lab data** come from the same programs: draught 0, 0.02, 0.04, 0.08, 0.12 x k = 1..4 x two
encoders, seeds 9101 to 9103, saved with every play's miss; the lab shows these and
`check_claims.py` compares the lab's file with the tables.

**Processor budget.** Used 7 min 31 s. Remaining plan: tuning lists 1 min; finals 20 runs
(10 seeds x 2 halls) at an estimated 22 s = 7.3 min (pilot: 22.4 and 25.3 s a run at 100
plays with a slower encoder search and the reflex search inside; finals have 200 plays, a
frozen reflex and four starts' worth less work, to be **timed on one final-sized tuning run
first**); lab grid 1.3 min; E6, E8, D5's check and tests 1.5 min. **Total about 18.6 of 24
minutes (77%).** I stop at 19.2 (80%) and ask. **Cuts written now, in this order:** (1) lab
grid on 2 seeds; (2) calm hall on seeds 9101 to 9105 only (it is the control; E2 is then an
unpaired difference of two means with its own interval, said on the page); (3) E8 dropped and
its sentence with it. The ten draughty seeds are never cut. **Request:** 30 minutes in all
would remove the need for any cut.

## 8. Drawings (each at its place in the text, labelled where its parts are, patterns and
labels as well as tone; black, charcoal, amber; no green)

- **F1 The machine.** Front view: rail, trolley, cord, claw, heap of toys, chain of lamps,
  joystick, timer; under it the twelve cells as three strips with their four slopes, and the
  two numbers a person reads from them. The opening figure.
- **F2 One imagined step.** Readings to description (encoder), two last descriptions and the
  push into the forecaster ("told what was done"), next description out. Beside it the JEPA
  lesson's drawing in small with "told where", so the one changed part is visible. Marks what
  is trained and what is frozen.
- **F3 The planning loop.** Tries fan out from the present description; the goal's
  description as a mark; energy as the length of a line from each try's end to the mark; best
  kept; first push done; again. Same picture form as Model-Based RL's plans figure, in
  description space.
- **F4 Four descriptions.** A 2 x 2 arrangement by "closed" and "enough" with the machine's
  four descriptions placed in it, and for each a small strip showing what it would foretell
  for the hand trace of D3.
- **F5 What is kept.** For k = 1..4, calm and draught side by side: which of trolley, claw,
  lamps can be read (bar length = readable share, hatch = left out), own loss written beside.
  From the finals.
- **F6 Results.** Every seed as a dot for every arm, floor and true simulator as lines,
  arms grouped by what they are told. No dot hidden under another.
- **F7 The account that looks clean.** For one recorded play with k = 3: what the plan
  foretold (trolley line reaching the goal), what the description saw afterwards (the same),
  and the real claw swinging past. Three tracks over the 20 steps on one time axis.
- **F8 Pooled or per place.** The four cells of the rail band with their slopes for two
  trolley places; the mean is the same bar; one weighted reading is not. Beside it a 16 x 16
  grid of patch descriptions with "kept as a grid" against "averaged to one".
- **F9 The family.** One row per signal: what is shown, what is asked for, what the forecaster
  is told, drawn with the same three boxes as F2.
- **F10 Flat or sloped (deeper).** Pixel distance and distance by place against separation.

## 9. Labs (each shows a result at once; controls directly under what they change)

1. **What may the description keep?** Three switches: lamps, trolley, claw. Opens on Jun's
   notebook (lamps and trolley). Shows at once: closed? enough?; own forecast error; for one
   fixed play the foretold end, what the description sees afterwards, and where the claw
   really lands. Runs the exact machine in the page (linear; tested against `claw.py`). Its
   forecasters are the exact ones for each subset, so its numbers differ from the trained
   ones in the tables, and the caption says why.
2. **Draught and room.** Two controls: draught (five values), size k (1 to 4); one switch:
   encoder with or without the joystick. Shows what is kept (F5's bars), own loss, miss with
   every seed as a dot, and the hand-made numbers, the tuned reflex and the floor as lines at
   the same draught. Recorded final runs. Opens at draught 0.08, k = 3.
3. **The energy of a plan.** A family of plans with two numbers (push for n1 steps, hold
   back for n2). Two maps side by side: the true squared miss and the energy promised by the
   chosen description (hand-made, k = 3, k = 4, pooled). The pooled one is one flat tone: the
   JEPA lesson's flat row. Computed in the page from the exact machine and the recorded
   encoders.

Every control is dragged to both ends in stage 2 and the picture looked at there.

## 10. Practice (setups that appear nowhere in the body, the labs or the outputs)

1. *Car-park barrier.* A camera's description keeps the barrier's angle and a blinking
   beacon. Task: lift and lower without touching the car. Which condition fails? Give a
   description that has the other failure. (Closed, not enough; "is the car through?" alone
   is enough and not closed.)
2. *A dead joystick at the end.* In another machine the joystick is cut off for the last
   three steps. What is the floor now, in units of the gust? (A third term joins the two of
   D3; the solution computes it with `floor.py` changed by one line, run once in stage 2 and
   printed only in the solution.)
3. *Two photographs of one goal.* Three plans with their distances to the goal's description
   under photograph A, with the lamp part given. Under photograph B the lamp part is larger by
   a stated amount. Which plan wins under each? Then the same with one number of the
   description mixing lamp and trolley: does the answer still hold? (D5's condition.)
4. *Reading a report.* An invented paragraph: "latent prediction error 0.002; the planner
   reaches the goal embedding within 0.01 in 95% of trials". Which three measurements are
   missing before you would believe that the task is done? (Success measured outside the
   description; the same search with a simulator, a hand rule and a reflex; the readout of the
   task quantity with the untrained encoder beside it.) Several right answers: the solution
   lists the acceptable ones.
5. *Pooling weights.* A band of five cells with slopes -2, -1, 0, 1, 2 (in some unit) and
   three ways of pooling given as weights. Which keep the place? (Those with a non-zero
   weighted sum of slopes; the numbers are chosen away from 0.)
6. *Program.* Add a second chain of lamps that repeats every 11 steps to `claw.py`. Before
   running: at which size will the claw enter the description in a draught? Then run it.
   (Stage 2 runs it once on a tuning seed; its output is not shipped. Third version of the
   world: with two chains the claw entered only at the last size.)
7. *Told what?* For a JEPA on heart-rate traces from a wrist band, name what is shown, what
   is asked for, and what the forecaster should be told if the description is to be used to
   plan a training session; say for which task it would not be enough.

Each answer is searched for in body, captions, outputs, lab states and screen-reader labels
before hand-in; solutions that were never carried out say so.

## 11. Symbols, words, prerequisites, links

**Used as fixed:** f (encoder), q (forecaster; papers: predictor), sg[.], slow copy,
*forecast*, *told where*, *context block*, *target block*, E (energy: a cost, not a
probability) from the SSL lists; o_t (observation), a_t (action; on the page "push"), T
(last step), N_try, h_plan, *imagined piece*, *promised / received*, a hat for an estimate,
*model* = model of the world, from the RL lists.

**New, proposed for `sm-terms.md`:**

| Symbol or word | Meaning and limits |
|---|---|
| code_t = f(o_t) | the description at step t, k numbers. Model-Based RL's symbol for a world model's latent, reused on purpose. Papers write z_t; in this module z is a projector's output and h a representation, and h_t is the RL module's memory, so neither is used |
| k | S9: size of the description. (S2: quarter turns; S11: counts the constant) |
| *told what was done* | the forecaster gets the action. Parallel to S7's *told where* |
| *closed*; *enough for the task* | D1's two conditions. Never "sufficient statistic", never "complete" |
| *blind* (to the claw) | a description from which a task quantity cannot be read (readout share below 0.1 here) |
| *seen afterwards* | distance between the goal's description and the description of what really happened. Not *received*, which is measured in the world |
| *raw readings* | the twelve cells; what a picture is for a camera |
| *reflex* | a rule from the present readings to a push, no forecast, no search |
| *hall*, *draught*, *gust*; *timer*; *trolley*, *cord*, *claw*, *offset* | S9's world. sigma = spread of a gust |
| *per place* / *pooled* | a description for every patch kept as a grid / averaged into one (papers: dense or patch features; global or CLS feature) |
| x, v, d, w, q | programs and derivations only: trolley place and speed, claw offset and its speed, claw place. On the page words are used in formulas, as Model-Based RL does with pull and err |

Not used: z; "latent" without "description" beside it at first use; "world model" for
anything that is not used to choose actions.

**Prerequisites, exact catalogue titles** (all in `lesson-manifest.json` on 26 December
2026): Joint Embedding Predictive Architectures (JEPA); Self-Supervised Learning for Video
(VideoMAE, V-JEPA 2); Model-Based RL (Dreamer, MuZero, World Models). *Helpful:* Barlow Twins
& VICReg (Redundancy Reduction Methods); SSL Augmentations, Invariance & Representation
Evaluation; Video Generation Architectures & Training; MDPs, Bellman Equations & Dynamic
Programming.

**Links out:** those, plus Self-Distillation (BYOL, DINO, DINOv2); Masked Autoencoders (MAE,
BEiT, data2vec); Vision Transformers: ViT, DeiT, Swin & DINOv2; Representation Learning for
RL (CURL, DrQ, Data Augmentation); SSL for Audio & Speech (wav2vec 2.0, HuBERT, AudioMAE);
CLIP & Language-Supervised Visual Learning; Vision-Language Models (CLIP, SigLIP, BLIP-2);
Theoretical Foundations of SSL (LeJEPA, Information Theory); Energy-Based Models (EBMs);
Simulation Environments. With "(planned)", by id, no anchor: Model Predictive Control, CEM &
Latent Planning; World Models & Predictive Learning; Vision-Language-Action Models & Robot
Foundation Models. No anchors into lessons of this batch; no position wording.

**Links in.** Already there: the JEPA lesson's ending ("takes the idea to actions, sound and
text"), the video lesson's ending ("takes this objective to actions, planning and other
signals"), the theory lesson's ending. **For the coordinator, not edited by me:**
`model-based-rl.jsx`, section 10, could name this topic beside World Models & Predictive
Learning; `ssl-audio.jsx` could name it where it mentions feature targets. Shared files I do
not touch: `sm-terms.md` (the table above), the manifest, the ledger.

## 12. Claim ledger

Read 26 December 2026. **R** = the arXiv HTML of the version named, through the page reader
(`WebFetch`), which returns short verbatim quotes and paraphrase; **A** = the arXiv abstract
page through the same reader; **S** = search result only (no sentence may rest on it);
**C** = own calculation or run. No PDF was downloaded; **no page image has been looked at, so
every number that the reader found only in a table is left out of the page** unless stage 2
checks it on a rendered image. Nothing refused or bot-checked.

| Claim | Source and place | Read | Conditions to print |
|---|---|---|---|
| The encoder is frozen and a new action-conditioned predictor is learned on it | V-JEPA 2 (Assran and others 2025, arXiv 2506.09985v1), sections 3 and 3.1: "we freeze the video encoder and learn a new action-conditioned predictor" | R | their words |
| Data: "approximately 62 hours of unlabeled video from the raw Droid dataset"; no reward or task labels ("we do not use additional meta-data indicating any reward, what type of task was being performed") | same, 3.1 | R | clips of 4 seconds at 4 pictures a second; the abstract says "less than 62 hours" |
| Predictor: about 300M parameters, 24 layers; per picture a feature map of 16 x 16 x 1408; actions and arm states of 7 numbers interleaved with the maps; each patch feature attends to action, state and earlier steps | same, 3.1 | R | - |
| Loss: teacher forcing plus a rollout loss, both L1; "we only differentiate the predictor through one recurrent step" | same, 3.1, equation 4 | R | - |
| Planning: goal given as an image; energy = L1 distance between the imagined and the goal's representation; cross-entropy method; "only execute the first action on the robot before re-planning" | same, 3.2, equation 5 | R | sampled actions kept inside a small ball (radius 0.075): "large actions are relatively out-of-distribution" |
| Deployed "zero-shot on Franka Emika Panda arms ... located in two different labs", neither in the training data; one uncalibrated camera | same, 4.1 | R | makers' report |
| Reaching: "within less than 4 cm of its goal position". Highest success rate "across all tasks" among the three models compared | same, 4.2 | R | the per-task rates are in tables 2 and 3 only: **not printed** unless checked on the page image |
| "it takes 4 minutes to compute a single action in each planning step with Cosmos"; "the V-JEPA 2-AC world model requires only 16 seconds per action" | same, 4.2 | R | their machines and settings; V-JEPA 2-AC used "10x more samples in each refinement step" than the 80 for Cosmos |
| Pick-and-place uses several goal pictures in turn (first sub-goal for 4 steps, second for 10, third for 4) | same, 4.2 | R | so long tasks were not planned from one goal picture |
| Limits stated by the makers: camera position ("we manually tried different camera positions before settling on one that worked well"); "autoregressive prediction suffers from error accumulation"; the target "assumes that we have access to visual goals" | same, 4.3 | R | their own words |
| DINO-WM: predicts patch features of a frozen DINOv2 ("The observation model remains frozen during training and testing"); squared error in feature space with teacher forcing; "Our decoder is entirely optional"; plans by CEM towards the goal picture's features; no rewards | DINO-WM (Zhou, Pan, LeCun, Pinto, arXiv 2411.04983v2), sections 3.1, 3.2 | R | "CEM outperforms GD in our experiments" |
| One vector per picture against patch features: "patch-based representations better capture spatial information"; models with a single vector "show a significant drop in performance" on harder tasks | same, 4.4 | R | the authors' explanation; the rates are in table 2 only: **not printed** |
| "improving upon prior work by 45% on average" on its hardest tasks | same, section 1 | R | which tasks enter the average is not stated in the text; print with that remark or leave out |
| Its stated limits: needs "offline datasets with sufficient state-action coverage"; "still relies on the availability of ground truth actions" | same, section 5 | R | - |
| V-JEPA 2's patch features are "noisy and show only fragmented local spatial structure"; the makers' hypothesis: the loss is "applied only to the masked tokens" | V-JEPA 2.1 (Mur-Labadia and others 2026, arXiv 2603.14482v3), section 2.2 | R | a hypothesis, their word |
| Dense predictive loss = prediction loss plus a loss on the visible tokens, weighted by distance to the nearest hidden token; deep self-supervision at four levels; separate tokenisers for pictures and film | same, 2.3 | R | the weight's value is table-only |
| Planning with the 2.1 encoder under the V-JEPA 2-AC recipe: abstract "a 20% improvement ... over VJEPA-2 AC" in grasping; section 3.3 "a 10% improvement in the success rate of Grasp" | same, abstract and 3.3 | R | **two figures for two search settings; both printed, neither explained**; "similar planning hyper-parameters", not identical; ten tasks a skill (table caption, to be checked) |
| "0.307 RMSE on NYUv2 with a linear probe"; 77.7 on Something-Something v2 | same, abstract, 3.5, 3.7 | R | frozen encoder; named, not built on |
| PLDM: encoder and predictor trained together; prediction loss plus variance and covariance terms, a smoothness term and an inverse-dynamics term (four weights); planning by MPPI towards the goal's embedding | PLDM (Sobal and others, arXiv 2502.14819v4) | R | navigation tasks |
| Its finding: "model-free RL benefits most from large amounts of high-quality data"; planning generalises better to new layouts; about 4 times slower than the model-free rivals | same, abstract and text | A, R | the makers themselves recommend model-free goal-conditioned RL when data are plentiful and good |
| LeWorldModel: two loss terms, "a next-embedding prediction loss and a regularizer enforcing Gaussian-distributed latent embeddings"; "from six to one" loss weights; about 15M parameters; plans "up to 48x faster" than foundation-model-based world models; "competitive" | LeWorldModel (Maes and others 2026, arXiv 2603.19312v3) | A | abstract only; the regulariser's name (SIGReg) is from a search result and is printed only after the text is read |
| A study of the parts of such planners reports a model that outperforms DINO-WM and V-JEPA 2-AC | Terver and others, arXiv 2512.24497v4 | A | abstract only; "two established baselines" |
| JEPAs "fail when the noise is fixed" and are level with reconstruction when it changes every step | Sobal and others 2022, arXiv 2211.10831 (4-page workshop paper) | A here; the JEPA lesson's ledger read its text | moving dot, VICReg and SimCLR objectives |
| Self-prediction alone "is trivial and can be achieved by employing a constant representation"; it "must be used in conjunction with other conditions"; reward and next-latent prediction together define the model-irrelevance abstraction; an encoder that predicts observations degrades faster under distractors than a self-predictive one | Ni and others 2024 (ICLR 2024, arXiv 2401.08898v3), sections 2, 3.1, 5.2 | R | their theorem on stop-gradient is for linear models, deterministic transitions and continuous-time training; the proofs were not read |
| A-JEPA: I-JEPA carried to audio spectrograms; masking moved towards time-frequency aware blocks "in a curriculum manner" | Fei, Fan, Huang, arXiv 2311.15830v3 | A | preprint; its "state of the art" claim is the makers' and names no data in the abstract |
| Audio-JEPA: "random patch masking on mel-spectrograms"; "comparable performance to wav2vec 2.0 and data2vec" with "less than one-fifth of their training data", "no hyper-parameter tuning" | Tuncay and others, arXiv 2507.02915v2 (ICME 2025) | A | X-ARES suite; makers' report |
| VL-JEPA: "predicts continuous embeddings of the target texts"; "50% fewer trainable parameters" than a token-space model with the same encoder and data; decoding only when needed, 2.85 times fewer decoding operations | Chen and others, arXiv 2512.10942v2 | A | makers' report; 1.6B parameters |
| LLM-JEPA: next-token loss plus a weighted cosine distance between the predicted embedding of one view (text) and the embedding of the other (code); needs paired views or builds them; about twice the training cost; with the usual loss switched off the model "produced only empty outputs" (reader's paraphrase, to be quoted from the text in stage 2) | Huang, LeCun, Balestriero, arXiv 2509.14252v2 | R | makers' report; two more settings to tune |
| The two conditions and the proof; the floor; pooling; lamps cancel; flat pixel distance | D1 to D7 | C | conditions in each statement box |
| What a blind description does in our machine | own runs | C | our machine, our linear learner |

**Canonical treatments compared:** the V-JEPA 2 paper's section 3 and DINO-WM's section 3
(for the loop) and Ni and others (for the conditions). Left out on purpose: tree search
(Landmark RL Systems), rewards and values (Model-Based RL), robot hardware.
**Not opened, and no sentence rests on them:** the PDFs and page images; V-JEPA 2 after
character 100,000 of its HTML; LeCun's 2022 position paper (the JEPA lesson's author met a
browser check there; I did not try); Cosmos and Octo themselves; the state-abstraction
papers of Givan, Dean and Greig (2003) and Li, Walsh and Littman (2006), which the page may
name as further reading only after someone has read them; independent replications of any
robot result (**none found in what I read: the page says that the robot results are the
makers' own reports**).

## 13. Neighbouring designs read, and the notes at the end of the brief

Read: the JEPA record (all of it, with its review and results); the video record (sections 1,
3, 5, 12, 13, 14, the review's outline, Stage 1b.1, 1b.2, 1b.10, 1b.13, Stage 1c.3, 1c.4);
`sm-terms.md` SSL rounds 1 to 9 and both symbol tables, all "worlds taken" lines;
`rl-terms.md` symbols and rounds 13, 22, 24; `sm-brief.md` with all its notes;
`newlesson-launch.md`; `nlpcv-brief.md` without its ownership table; the two named sections
of `rl-brief.md`; `SKILL.md` and "Share, split or link" in topic-design.md. **Not read in
stage 1:** the skill's other references (visuals and labs, examples and code, practice,
review): they govern stage 2 and are read before any page is written.

How the notes that bear on a design were met:
- *Rival searched before the result is read; lists printed; edges:* section 7; the one edge
  met (ridge) is widened before the finals.
- *Simple rival from the start:* hand-made numbers, raw readings, two reflexes, untouched,
  random; said in the opening.
- *Could the person in the story know this?* Hand-made numbers: yes, read off the cells. True
  simulator and floor: no, marked "told the world" and "limit".
- *A reason is a claim:* E2 (draught), E6 (ruler), E3 (clean account) each have their own
  control; D5 has a check.
- *Every arm sees the same past, or the table says what each saw:* column "told".
- *World changed after failures:* section 5, history, with numbers, on the page.
- *Counts need intervals; 7 of 10 and 10 of 10:* counts carry Wilson intervals and no claim
  rests on a count alone.
- *Name an arm after what it computes:* "trained without the joystick", "push towards",
  "four dials"; no paper names on our arms.
- *The program does what the text says:* tests compare the encoder search with exhaustive
  search over natural descriptions, and the lab's machine with `claw.py`.
- *Budget added up after every call:* section 6; cuts written in section 7.
- *No refused command.* Three small edits of pilot files were made with inline scripts
  instead of the Write tool; nothing was refused. Stage 2 writes files with the Write tool.

## 14. Open questions for the design review

1. **Cells instead of a sharp picture.** It makes the learner's choice exact and cheap, and
   the page says so with the first version's numbers. Is that acceptable, or should the
   sharp-picture version be rerun as a control (about 1 to 2 processor minutes with the new
   search, not in the budget above)?
2. **The harbour crane of RL row 31** also has a load that swings. I judge the claw machine
   a different world. If the reviewer does not: the same equations fit a child walking a
   balloon on a string past a fair.
3. **Budget.** 18.6 of 24 minutes planned, cuts written. May it be 30?
4. **The honest result** is that hand-made numbers, raw readings and a tuned reflex are as
   good as or better than the learned description in our machine, and the page's case for
   learned descriptions rests on makers' reports. I advise against searching for a world
   where the learned one wins.
5. **Table numbers.** Per-task robot success rates and DINO-WM's one-vector rates are
   table-only and left out. Stage 2 can look at the rendered arXiv pages in the browser and
   print the deciding rows; say if they are wanted.
6. **Words for `sm-terms.md`:** code_t, *told what was done*, *closed*, *enough for the
   task*, *blind*, *seen afterwards*, *raw readings*, *reflex*, *per place / pooled*, the
   machine's words. Any clash with S10 or S11?
7. **Section 9's rows** rest on abstracts (A). Enough for a table of "what the makers
   report", or should each be read in the text first?
8. Not done in stage 1: tests of the pilot programs beyond the hand trace and the floor; the
   D5 check; E6; any page or build.

## 15. Story in ten lines

1. A claw machine: the joystick drives a trolley, the claw swings under it, and drops when
   twenty seconds are up.
2. A planner can work with a short description of each moment instead of a picture: a
   forecaster, told what was done, gives the next description.
3. A plan is a list of pushes; its energy is how far the last foretold description lies from
   the description of a goal picture; search, do the first push, plan again.
4. For that to work the description must be closed and enough for the task; then the best
   plan in it is the best plan in the world, and neither condition gives the other.
5. Training by self-forecast with a guard rewards only "closed", and among closed
   descriptions the one easiest to foretell.
6. In a calm hall our small learner keeps the claw; in a draught the claw is the hardest
   thing to foretell and is dropped, at the same size.
7. The blind description forecasts itself better than the full one, its plan promises what
   it later sees, and the claw misses by three times as much as with two numbers chosen by
   hand; the gentlest reflex beats it.
8. So you know only from outside: the grab, a readout of the claw, and the same search with
   the true machine, hand-made numbers, raw readings and a reflex, all of which do as well
   or better here.
9. For pictures the description is kept per place, since averaging over places loses where
   things are; V-JEPA 2-AC, DINO-WM and V-JEPA 2.1 do this and report robot plans from a
   frozen encoder, with limits they state themselves.
10. The same template serves sound and text by changing what is shown, what is asked for and
    what the forecaster is told; what is documented there is each maker's own report.

DESIGN READY


## Design review

Independent design review, 26 December 2026. Read in full: this record, `sm-brief.md` with all its
notes, `sm-terms.md` (SSL rounds 1 to 9, both symbol tables, worlds), `s9/claw.py`, `s9/pilot3.py`;
checked `rl-terms.md` (rows 22, 31) and the crane passage of the published Safe RL page. Own code,
written from the equations of D3 and section 5, not from the pilot programs: reviewer's scratchpad
`s9rev/` (`w.py`, `run.py`, `var.py`, `proof.py`, `extra.py`). Own seeds 7701 to 7704, 7711, 7712;
none of 901, 902, 9101 to 9110. Processor time, added up after every call: 36.0 (first run, timed)
+ 23.9 + 7.1 + 8.7 + 1.7 + 2.2 + 2.6 + 1.8 + 6.5 + 18.3 + 1.9 + 1.8 + 1.8 + 1.6 + 0.6 + 15.2 =
**131.7 s = 2 min 12 s of 5**. All through `small.sh`, one thread. No git writes, no agents, nothing
refused, nothing killed.

### Verdict: REWORK, narrow (a stage 1b on the lamps, the encoder search and E1 to E3)

The story, the proof, the floor, the borders, the sources and the honest standing of the simple
rivals are sound and stay. One thing at the centre is not true of the learner as the design defines
it, and the page cannot be built on it:

**The calm hall does not keep the claw at size 3. The search stopped at a local best.** The design
defines the encoder as "the matrix with the lowest loss". In the calm hall the description
"trolley and both lamps" has loss 0.00173 and the description the pilot reports (trolley, claw and
one lamp direction) has 0.00226 (my seeds 7701 and 7702: 0.00173 against 0.00226, and 0.00174
against 0.00227). The lower one is the blind one. None of my 16 random starts in the calm hall
reached it, and none of the author's six did, but it is there, and it is the very description the
pilot found in the draught. The author's own table shows it: draught, size 3, own loss 0.0017
(trolley and lamps; the gust touches neither, so its loss in the calm hall is the same 0.0017),
against calm, size 3, 0.0023. So with the objective as stated, size 3 is blind to the claw in
**both** halls, and "one line of the world decides, at the same size" (story line 6, pilot point 2,
E2, F5, lab 2's opening state) is a property of where six starts happened to stop.

The same fault is in the draught at size 2: the pilot reports trolley and one lamp (0.0029); both
lamps alone have 0.00259 (2 of 12 and 4 of 8 of my starts found it), and the pilot's own row
"without the joystick, size 2" has 0.0026. A forecaster that is given the push cannot do worse than
one that is not, so 0.0029 above 0.0026 already shows that the search had not finished. With the
true best, size 2 in the draught keeps only the lamps and the plan leaves the joystick alone
(my run: 5.37, untouched 5.27).

Why the four-direction world does this: one lamp direction alone needs two past values and doubles
its noise (0.0060), a pair of lamps costs 0.0026 each. So the lamps want to come in as a pair, and
the order in which things enter is not simply "easiest first". What the stated objective really
prefers in the present world:

| size | calm hall | draughty hall |
|---|---|---|
| 1 | trolley | trolley |
| 2 | trolley, claw (0.00047; 1 of 8 and 2 of 8 starts) | both lamps (0.00259), trolley dropped |
| 3 | **trolley, both lamps (0.00173): blind** | trolley, both lamps (0.00173): blind |
| 4 | everything | everything |

**What survives, confirmed on my seeds.** In the draught at size 3 the claw is dropped (readout
0.014 and 0.018; 12 of 12 and 6 of 8 starts at the best, a sample of 4,000 dropped directions found
nothing lower), the plan misses by 0.880 and 0.668 against 0.205 and 0.181 for the two hand-made
numbers, true simulator 0.181 and 0.159, all four whitened directions 0.242 and 0.228, raw readings
0.201 and 0.181, untouched 5.27 and 5.53. The draught half of the lesson stands.

**The repair I tested (rule: adopt it or a better one, on tuning seeds, before any final seed).**
Give the distractor ONE real direction, so that the world has three (trolley, claw, lamp) and the
main size is 2, "the largest that is not everything". My variant: one lamp whose brightness drifts
a little every step, four cells reading it. With the lamp's unforeseeable share placed between the
claw's two (0.0037 and 0.0041; claw 0.0009 calm, 0.012 draught): calm keeps trolley and claw
(0.00045, 0.00044), draught keeps trolley and lamp (0.00184, 0.00202; claw readout 0.011, 0.017),
and an **exhaustive** grid over every dropped direction (possible because the dropped part is one
direction of three) gives the same answer in all four cases. With the lamp placed above the
draughty claw (0.0156, 0.0170) the claw is **kept** in the draught as well (readout 1.000, both
seeds). That third placement is the control the page needs (see change 3). Even here a local
search from random starts ended at the other description in 5 of 10, 6 of 10, 4 of 10 and 1 of 10
starts: so starts are part of the result, not a detail (change 2).

### Answers to the nine checks

**1. The proof.** D1 is correct as a statement about a cost that is *read from the description*:
if phi is closed and c(s) = c~(phi(s)), the foretold cost of every plan equals its true cost, so
any search that uses only the costs returns the same plan. My test on the exact calm machine, 2,000
random plans from one start: "trolley and claw" with the cost read on the claw ranks the plans
exactly as the world does (rank agreement 1.000, same best plan, timers 20 and 4). It is **not**
exact for the energy the planner really uses. Distance to the goal picture's description is
(trolley - goal)^2 + (claw - goal)^2, another cost: rank agreement 0.992, and its best plan missed
by 0.072 where the world's best missed by 0.0001; with a timer of 4, where the goal cannot be
reached, it again chose another plan (3.299 against 3.260). So the statement box needs three
assumptions, not two: (a) no chance and an exact forecaster; (b) the cost is a function of the
description; (c) **either** the energy is that cost, **or** the goal's description can be reached
exactly (energy 0), in which case every plan of energy 0 is a best plan; D5 then covers the part
the push cannot change. Otherwise "enough" guarantees only that energy 0 would be a grab, not that
the lowest energy is the smallest miss. The pilot's own two hand-made rows (0.172 with the cost on
the claw, 0.194 with the goal distance) are this gap and the page should say so there.
Two more points. (i) "Closed" must be defined on what the forecaster is given, the **last two**
descriptions and the push: "trolley only" is closed only because its speed can be had from two
moments; with phi(s) alone, as D1 is written, it is not. (ii) The converses, tested: trolley only
is closed (foretold end exact to 1e-10) and not enough (best plan misses by 0.705); claw only is
enough and not closed (foretold end wrong by up to 8.5, best plan misses by 9.6). Its **one-step**
unexplained share is only 0.0013: a small one-step error does not show closure. The page must use
the many-step error for "closed" and say why.

**2. The floor and the heart.** Floor derived independently: the claw's next place is
trolley + speed + 0.75 offset + 0.85 offset speed + gust, with no push in it, so the last push
that reaches the drop is the one two steps before; it moves the claw at the drop by 0.1 a unit and
can cancel everything known then; the two gusts after it enter with 1.6 and 1: 3.56 sigma^2,
1.887 sigma, 0.1509. Simulation with one unbounded push two steps before the drop, 200,000 plays:
0.1513. Agreed. The heart: answered above. Yes, this is the standing result for a straight-line
self-forecasting objective with an orthonormal guard, and the page should carry it as **D8** with
its reason: the loss is the average unexplained share of the kept directions; for a closed set of
directions it is the average of their shares in the residual of the best forecast; so the best
closed description of a given size is the one whose members are easiest to foretell, and a
direction whose share is high is the first to go. The draught adds motion that cannot be foretold
to exactly one direction, the claw's offset, and to nothing else: its share rises from 0.001 to
0.012 and passes the lamps'. One line with this reason, plus the table of shares per direction and
hall. Two consequences to state: (a) **"it forecasts itself better" is arithmetic, not a finding.**
The mean over the best foretold two of three numbers is never above the mean over all three. E1's
third line ("own loss of the blind size below the full size in 10 of 10") is true by construction
and is struck as a success line; print the shares per direction instead. (b) A published statement
of this bias for JEPA-type linear models exists in my memory only (a 2024 paper on how JEPA avoids
noisy features in deep linear networks); it is **unread and unverified**: cite nothing for D8 unless
the author finds and reads a source; D8 stands on its own derivation and the exhaustive check.

**3. By construction.** Ruling: do **not** search for a world where the learned description wins;
question 4 is answered as the author advises. But the page must own three constructions in plain
words where the machine is introduced: (i) the world and the learner are straight-line, so that the
best description can be found exactly; (ii) **the author placed the lamp's noise**: what is dropped
first is whatever has the highest unforeseeable share, and that order was set by hand; the third
placement (lamp above the draughty claw: claw kept) is shown; (iii) the blind description is clean
inside **because nothing the claw does reaches the trolley or the lamps** in this machine. In a
real crane the load pulls the trolley. My control with a pull-back of 0.05 x offset on the trolley:
size 3 still drops the claw (readout 0.014) and "trolley alone" rises only from 0.00002 to
0.00009. Stage 2 prints a pull-back row at two strengths and says at which strength the blind
description's own error would give it away. What the construction **can** show: that such a
training rule *can* prefer a description without the task's variable, by what mechanism, and that
the description's own numbers need not reveal it. What it **cannot** show, to be said in sections 6
and 8: anything about what V-JEPA 2-AC or DINO-WM keep or drop. There the encoder is large,
nonlinear, pretrained on other data by another objective (masked prediction of features;
self-distillation) and **frozen**; only the forecaster sees actions; the number of outputs is far
above the number of things in the scene, so "size" is not what binds. The nearest arm of ours is
"trained without the joystick", and it is linear and tiny. No sentence of the form "this is why
V-JEPA 2-AC ..." and no sentence that a published system is blind to anything.

**4. Encoder search.** Yes: in the present world the "choice" was partly an accident of the
search, in both halls (above). Required: (a) the global best by exhaustive search over the dropped
direction wherever the dropped part is one direction (sizes 2 of 3, and 3 of 4 if four are kept),
as a **test that stops the finals** if the search used for the tables is not at it; (b) beside it,
for every size, hall and seed, a local search from at least 20 random starts with the share of
starts ending at each description, all losses printed; the page says in one sentence each what the
objective prefers and what a search from a random start does; (c) the main result over the ten
seeds with the exhaustive encoder; the share of starts as a second table. "Best of six" is not a
definition of a learner.

**5. Simple rivals.** *Raw readings:* widened list on my seed 7701: ridge 0, 1e-12, 1e-10, 1e-8,
1e-6, 1e-4 gave 0.2058, 0.2058, 0.2058, 0.2046, 0.2012, 0.3892: flat below 1e-6, no edge problem;
the list of section 7 is right. With every cell scaled to spread 1 it was worse (0.220, calm
0.030), so the unscaled form is the rival's better form; print both. *Reflex:* not yet in its best
form. A local polish after the 3,000 random settings moved it, on 4,000 fresh plays, from 0.236 to
**0.204** and from 0.239 to **0.2005** (the mean of the ten best: 0.228, 0.237), and the polished
dials lie **outside** the random ranges (first 2.98 and 2.92 of [0, 2]; second 5.96 and 10.2 of
[0, 3]; fourth -3.2 and -5.4 of [-4, 4]): the edge rule applies. Widen the ranges and polish
before the finals. "The tuned reflex is 0.05 to 0.07 behind the planners" will probably not
survive; expect level with the hand-made numbers. The reflex is also *given* something no other
arm has: 300 plays scored on the real machine with goals. The table's column says so. *True
simulator:* 64 tries x 3 rounds 0.1774; 256 x 5 0.1750. So the gap to the floor (0.151) is **not**
the search's limit; the floor is for a joystick without bound and ours has one (D3 says this
correctly; pilot wording "with our search stands a little above it" should name the bound, and the
256 x 5 row is printed as the evidence).
*All four whitened directions* ("learned k = 4") involve no learning: any turn of all of them gives
the same forecasts and the same distances. Name the row "all whitened directions, nothing chosen"
and keep E6 as the test of the ruler.

**6. The author's questions.** (1) Cells in place of a sharp picture: accepted, provided the page
says what was tried, with numbers, **and** the sharp-picture machine comes back as a control row
with the final search on three final seeds (hand-made, true simulator, straight-line learner at its
sizes, straight line on pixels): the claim "a perfect straight-line description exists, so only the
choice is in question" is the scope of the whole result and D7 quotes a number from that version.
(2) Claw machine against the harbour crane of Safe RL: different enough (a table of 11 situations
and a shield there; equations, a description and a plan here). Keep it; no mention needed; do not
use that page's words *steady*, *shield*, and define *miss* at first use, since there it is a
share. (3) Budget: **30 processor minutes in all, stop and ask at 26**; the stage 1b pilots count.
(4) Above. (5) Yes: stage 2 looks at the rendered arXiv pages for the deciding rows only (V-JEPA
2-AC's per-task rates with the rivals' rows; DINO-WM's one vector against patches), one tab, one
size a call, and prints the row that decides each sentence with the paper's own rivals beside it.
If the viewer cannot be scrolled: running text only, and the page says why. (6) Abstract-level rows
are enough for a table headed "what the makers' abstracts say", each row marked, **no number**
(so "one fifth", "50% fewer", "2.85 times", "48x", "45%" go, unless the text is read and gives
the conditions). But the columns "what is shown / asked for / told" are mechanism: a cell that the
abstract does not support ("told the question", "where in time and pitch") is filled only after the
text is read, otherwise it says "the abstract does not say". (7) "No independent replication found
in what we read" is right; add whether the JEPA-WM study shares authors with the systems it ranks
(check the author lists; say which).

**7. Sources, as read.** Supported at the depth read, each to be worded as its makers' report with
their limits: V-JEPA 2-AC (text read to character 100,000: sections 3 to 4.3 carry every planned
sentence; table rates only after the page image); DINO-WM (text; "45% on average" out unless the
page image shows which tasks); V-JEPA 2.1 (text; both grasp figures, each with its place, no
explanation); PLDM (text; with its makers' own advice for model-free learning when data are good);
LLM-JEPA (text; "empty outputs" quoted from the text or dropped). Abstract only, so one table row
or one sentence in the abstract's words, no mechanism, no number: LeWorldModel (no "SIGReg" until
the text is read; section 8 may not describe its loss in prose from the abstract), the JEPA-WM
study (no ranking adopted as ours), A-JEPA, Audio-JEPA, VL-JEPA, Sobal 2022. Ni and others: text
read, proofs not; cite the statement with its conditions. Strict rule kept: a refused, bot-checked
or permission-stopped document stays unread, no other route; LeCun 2022 stays unopened.

**8. Title.** The proportion is honest only if it is said early. Required: one visible sentence
directly after the opening story: the page does two things, a mechanism worked on a toy machine
with a straight-line learner (sections 1 to 6), and a reading of what the makers of the published
systems report (7 to 9); the part on sound and text is a reading guide, one table, with nothing of
ours measured. Section 9 must reread the two conditions on at least one row in full (enough for
which task?), not only list rows. Borders: S7 (guards, collapse, energy for a pair), S8 (masking in
time) and Model-Based RL (search) are each one sentence and a link in the design; I found no
re-teaching. Keep F3 from re-drawing the search itself. D4's "the mean is exactly 0.5" follows from
slopes chosen to add to nothing: say so; a real pooled feature loses some of the place, and the
evidence for that is the makers' report.

**9. Words.** `code_t`: accepted; say once that here it is computed, not drawn. *Closed*: accepted
with the definition of check 1 (last two descriptions and the push), never "closed-form" on the
same page. *Enough for the task*, *blind*, *seen afterwards*, *raw readings*, *reflex*, *per place /
pooled* (S8's *place*): accepted. Changes: one verb, *forecast* (S5b's word), not "foretell"
beside it; the table column "told" becomes "is given" (S5b's *told* is a quantity in nats; *told
where* and *told what was done* stay); beside every unexplained share stands what the average
alone leaves (1.000); *promised* and *seen afterwards* are **means over plays**: per play the two
differ by 0.15 to 0.16 for the blind and for the full description alike (on a distance of 3.9,
from the lamps of the goal picture), so "agree to 0.03" must say what is averaged. Practice:
task 6's answer ("the claw entered only at the last size") stands in the history of the world,
which the page tells: change the task or keep that sentence out of the page; task 4's answer is
section 11's list word for word: give the invented report one of the three already and another
trap.

### Changes, in order of weight

1. Stage 1b: world with a one-direction distractor (or another world in which the best description
   is unique and nested), main size "largest that is not everything"; pilot table redone on tuning
   seeds; opening, story lines 6 and 7, F5 and lab 2 follow whatever it shows.
2. Encoder by exhaustive search where possible, as a stopping test; shares of random starts printed
   as a result of their own.
3. The lamp's placement as a control with three positions; the pull-back row; the sentences of
   check 3 on what the machine can and cannot show.
4. D1's statement box with the three assumptions; "closed" on two descriptions; many-step error.
5. D8 with its reason; "forecasts itself better" as arithmetic; E1's third line struck.
6. Reflex: wider ranges and a polish; what it is given; true simulator at 256 x 5 printed.
7. Sharp-picture control on three final seeds.
8. Sources: page images for deciding rows; abstract-level rows without numbers; cells of mechanism
   only from text.
9. The early sentence on proportion; words; the two practice tasks.

### Success lines for stage 2 (seeds 9101 to 9110, opened once; k* = main size after stage 1b)

Medians over the ten seeds lead; intervals are paired, mean +/- t(0.975, 9) s / sqrt(10); every
seed shown; counts with Wilson intervals; "the same" only if the whole interval lies within +/- 0.03.

- **L0, stops the finals:** exhaustive encoder equals the table's encoder in 10 of 10, both halls;
  true simulator minus floor: median below 0.05; untouched above 5; 256 x 5 within 0.01 of 64 x 3
  for the true simulator.
- **L1, blind in the draught:** learned k* minus hand-made (distance to the goal), root mean square
  miss: median at least +0.20 and interval wholly above +0.20; claw readout median at most 0.05 and
  below 0.1 in at least 9 of 10.
- **L2, the hall decides:** (learned k* minus hand-made) in the draught minus the same in the calm
  hall: interval wholly above +0.20; calm claw readout median at least 0.95 and above 0.9 in at
  least 9 of 10.
- **L2b, the placement decides:** lamp placed above the draughty claw: claw readout above 0.9 in at
  least 9 of 10 in the draught. Only with L1, L2 and L2b is "the hardest to forecast goes first"
  printed as the reason.
- **L3, the clean account:** mean over plays of promised minus seen afterwards, per seed: median
  within +/- 0.05 for k* and for the full description, and the paired interval of the difference
  between the two contains 0. Otherwise section 6 is rewritten.
- **L4, rivals, two-sided, no line set:** hand-made minus true simulator; raw minus hand-made;
  polished reflex minus hand-made; full whitened minus raw; with and without the ruler (E6).
  Whatever wins or draws is named in the opening, every section with a comparison, the answer, the
  closing table and Readiness.
- Not reached: the page says that our machine did not show it and rests on D1, D2, D8.

**Computing limit:** 30 processor minutes for this lesson in all (7 min 31 s used by the author);
stop and ask at 26; time one final-sized run first; add up after every call.


# Stage 1b: the review's nine changes (26 December 2026)

Design only; nothing built, no server, no final seed opened. Programs: `<scratchpad>/s9/`
`claw5.py` (world version 5, moments, exhaustive and local encoder search, one planner),
`pilot5.py`, `check1b.py`, `check2.py`; outputs `pilot5.jsonl`, `run1b.log`. Tuning seeds
901 to 904 are now all used. The reviewer's files in `s9rev/` were read (`w.py`, `var.py`,
`extra.py`, `batch3.txt`); every number below is from my own code.

## 1b.0 The reviewer's finding, checked with my own code: confirmed

World version 4 (chain of lamps, four real directions), seed 901, losses computed from second
moments for descriptions built from the cells' own directions (`check1b.py`):

| | "trolley and both lamps" | "both lamps" | "trolley and claw" | stage 1 had reported |
|---|---|---|---|---|
| calm | **0.00171** | 0.00256 (0.00256 without the push) | 0.00055 | size 3: 0.00226 (trolley, claw, one lamp direction) |
| draught | 0.00171 | **0.00256** | 0.00566 | size 2: 0.00294 (trolley and one lamp direction) |

So in the calm hall the blind description had the lower loss at size 3, and in the draught
"both lamps" was lower at size 2. My six starts had stopped at local bests. "One line of the
world decides at the same size" was not a property of the stated objective in that world.
It is withdrawn for version 4, and the page says so in the world's history.

## 1b.1 The world, version 5: one lamp with one real direction (change 1)

Everything of D3 and section 5 stays (machine, constants, timer, cells for rail and claw,
grain 0.0005, 400 + 200 plays) except the distractor. **One lamp over the cabinet whose
brightness wanders:** lamp_{t+1} = lamp_t + drift x normal noise, start between 0.2 and 0.8;
four cells see it with strengths 1, 0.8, 0.6, 0.4 times 0.1. It is closed (the best forecast
of the lamp is the lamp), the push cannot change it, and it has one real direction. After
whitening **three** directions remain: trolley, claw, lamp. **Main size k = 2**, the largest
that is not everything; with one direction dropped the best description is found by
exhaustive search (1b.2).

**The lamp's wander is placed by me, and the page shows all three placements.** Unforeseeable
share of each direction (what is left of it when the two last readings and the push are
given; the average alone leaves 1), seeds 901 to 904:

| direction | calm | draught |
|---|---|---|
| trolley | 0.00001 | 0.00002 |
| claw | 0.00093 to 0.00100 | 0.01165 to 0.01248 |
| lamp, drift 0.002 ("below") | 0.00072 to 0.00077 | the same |
| lamp, drift 0.008 (**"between", the lesson's machine**) | 0.00266 to 0.00294 | the same |
| lamp, drift 0.03 ("above") | 0.02051 to 0.02346 | the same |

**What the objective's best size-2 description keeps** (exhaustive search; claw readout on
200 held-out plays in brackets; four seeds each):

| lamp placed | calm hall | draughty hall |
|---|---|---|
| below the calm claw | trolley and lamp in 4 of 4 (see the fault in 1b.2) | trolley and lamp, 4 of 4 (0.010 to 0.013) |
| **between** | **trolley and claw, 4 of 4 (1.000)** | **trolley and lamp, 4 of 4 (0.010 to 0.013)** |
| above the draughty claw | trolley and claw, 4 of 4 (1.000) | trolley and claw, 4 of 4 (1.000) |

The middle row is the lesson's machine; the outer rows are the controls that show the result
is my placement and nothing else. Note for the page: "below" is a narrow placement (0.00075
against 0.00097), chosen because grain sets a floor under the lamp's share.

**Fourth change of the world, for the page's history (beside the other three):** version 4
had a chain of lamps with two real directions, which enter a description as a pair (one lamp
direction alone costs 0.0060 by the reviewer's figure, which I did not recompute; a pair
0.0026 each, mine), so the order of entry was not "easiest
first" and my search hid that the calm hall's best size-3 description was blind too (table
1b.0). Version 5 has one distractor direction, so the best description at each size is
unique, nested and checkable.

## 1b.2 The encoder: exhaustive search, and local starts as a result of their own (change 2)

- **Exhaustive.** With three directions, a size-2 description is fixed by the one direction
  it drops and a size-1 description by the one it keeps. `Moments.exhaustive`: every such
  direction on a grid of the half sphere (46 x 90), then a polish. **A fault found in this
  pilot and to be mended before the finals:** I polish only from the single best grid point.
  With the lamp placed "below", where the two candidates lie close (0.00039 against 0.00047),
  the grid's best point fell in the wrong basin on seeds 903 and 904 (calm), and 5 and 6 of
  the 20 local starts ended lower than my "exhaustive" answer. The table above uses the lower
  loss. Mended form for stage 2: grid of 1 degree, polish from the 20 best grid points that
  lie at least 10 degrees apart, and the stopping test below. At the lesson's placement
  ("between") no local start was below the exhaustive answer in any of the 8 runs.
- **Stopping test (L0).** The finals stop if, for any seed, hall or size, (a) a local start
  ends more than 1e-6 below the exhaustive loss, or (b) the loss with the push given exceeds
  the loss without it for the same description, or (c) the exhaustive loss differs by more
  than 5% from the average of the kept directions' unforeseeable shares (D8; pilot: 0.00140
  against (0.00002 + 0.00281)/2 = 0.00141, and 0.00045 against (0.00001 + 0.00093)/2 =
  0.00047).
- **Local search from 20 random starts** (BFGS on a free matrix made orthonormal by QR), size
  2, lesson's placement, share of starts ending at each description:

| seed | calm: trolley and claw / trolley and lamp | draught: trolley and lamp (the best) / trolley and claw |
|---|---|---|
| 901 | 12 / 8 | 8 / 12 |
| 902 | 16 / 4 | 10 / 10 |
| 903 | 15 / 5 | 6 / 14 |
| 904 | 15 / 5 | 6 / 14 |

  **This goes on the page as a second answer, in one sentence each:** the objective's best
  description in the draught is blind to the claw (4 of 4 seeds); a local search from a random
  start ends there in 30 of 80 starts and at the worse description that keeps the claw (loss
  0.0055 to 0.0060 against 0.0013 to 0.0015) in 50 of 80. In the calm hall 22 of 80 starts end
  blind. So the hall moves the share of blind endings from about a quarter to about three
  eighths under local search, and from none to all under the objective itself. The main tables
  use the exhaustive encoder; the shares of starts are a table of their own. No sentence says
  "the learner drops the claw" without saying which of the two is meant.
- Size 1: the exhaustive answer is the trolley in 8 of 8 runs; 14 to 18 of 20 local starts
  end there, the rest at the claw.

## 1b.3 Pilot table, world version 5, lesson's placement (replaces section 6's two tables)

Tuning seeds 901 / 902 / 903 / 904; 100 plays each; root mean square **miss** (distance of
the claw from the goal at the drop); search 64 tries x 3 rounds for every planner. Never to
be printed as results.

| Arm | is given | draught | calm |
|---|---|---|---|
| exact floor, joystick without bound | - | 0.151 | 0 |
| true simulator, 64 x 3 | state, equations | 0.175 / 0.169 / 0.196 / 0.180 | 0.000 x 4 |
| true simulator, 256 x 5 (seed 901) | state, equations | 0.178 | - |
| hand-made (trolley, claw), cost on the claw | that the claw counts | 0.175 / 0.164 / 0.205 / 0.179 | 0.022 / 0.021 / 0.021 / 0.020 |
| hand-made, distance to the goal's two numbers | nothing more | 0.203 / 0.192 / 0.218 / 0.201 | 0.022 / 0.016 / 0.019 / 0.018 |
| raw readings, as they are | nothing | 0.202 / 0.192 / 0.217 / 0.198 | 0.022 / 0.017 / 0.020 / 0.018 |
| raw readings, each cell scaled to spread 1 | nothing | 0.209 / 0.201 / 0.249 / 0.208 | 0.036 / 0.025 / 0.053 / 0.036 |
| learned, size 1 (keeps the trolley) | nothing | 0.574 / 0.596 / 0.576 / 0.522 | 0.439 / 0.480 / 0.505 / 0.529 |
| **learned, size 2, exhaustive** | nothing | **0.722 / 0.636 / 1.483 / 0.882** (trolley and lamp; claw readout 0.010 to 0.013) | **0.027 / 0.029 / 0.029 / 0.025** (trolley and claw; readout 1.000) |
| learned, size 2, encoder chosen without the push | nothing | 0.897 / 0.859 / 1.046 / 1.216 (trolley and lamp) | 0.820 / 0.870 / 0.779 / 0.873 (trolley and lamp) |
| all whitened directions, nothing chosen | nothing | 0.312 / 0.284 / 0.282 / 0.283 | 0.269 / 0.178 / 0.085 / 0.140 |
| reflex: push towards the goal, best gain (0.2) | the goal's place | 0.367 / 0.376 / 0.390 / 0.363 | 0.212 (903, 904) |
| reflex, four dials, best of 3,000 random settings | the goal's place and 300 scored plays | 0.215 / 0.194 / 0.239 / 0.198 | 0.016 / 0.015 / 0.016 / 0.026 |
| reflex, four dials, polished | the same | 0.207 / 0.194 / 0.233 / 0.195 | 0.014 / 0.033 / 0.011 / 0.012 |
| joystick untouched | - | 5.46 / 5.58 / 5.62 / 5.62 | 5.46 / 5.59 / 5.63 / 5.64 |

**Plainly:**
1. *Draught, size 2:* the objective's best description keeps trolley and lamp and is blind to
   the claw in 4 of 4 seeds. Its miss is 0.64 to 1.48 against 0.19 to 0.22 for the two
   hand-made numbers, and it is behind the gentlest reflex (0.36 to 0.39) on every seed.
2. *Calm, same size, same placement:* it keeps trolley and claw in 4 of 4 and misses by 0.025
   to 0.029, against 0.016 to 0.022 for the hand-made numbers.
3. *Size 1 (trolley alone)* misses by 0.52 to 0.60 in the draught: that is the price of
   blindness alone. Size 2 is worse than size 1 on all four seeds although it holds more. I
   do not know why and the page gives no reason; the trolley miss rises from 0.02 to between
   0.06 and 0.26, so part of it is the trolley no longer being parked, and the lamp is the only
   thing added. Two controls on seed 903 (distance taken in the cells' units: 0.70; goal
   photographed with the lamp as at the drop: 0.82, from 1.48) both lower it and neither
   removes it. Stage 2 prints both controls on the ten seeds, as rows, without a "because".
4. *All whitened directions, nothing chosen,* is behind the raw readings that hold the same
   information (0.28 to 0.31 against 0.19 to 0.22; in the calm hall 0.09 to 0.27 against 0.02).
   With the distance taken in the cells' own units it is level with them on the one seed
   tried (0.217 and 0.217, seed 903). So the guard's rescaling is supported as the cause on
   one seed; E6 runs it on ten.
5. *Rivals:* hand-made numbers with the distance to the goal, raw readings as they are, and
   the polished reflex are level with one another (0.19 to 0.23), and within 0.03 of the true
   simulator. The reflex's polished dials (about 3, 9, 0.5, -4.6) lie inside the widened
   ranges [0, 8], [0, 25], [-6, 6], [-15, 5]. Polishing changed little on fresh plays (0.215
   to 0.207, 0.194 to 0.194, 0.239 to 0.233, 0.198 to 0.195) and in the calm hall made seed
   902 worse (0.015 to 0.033): the dials are tuned on true numbers without grain. The earlier
   sentence "the tuned reflex is 0.05 to 0.07 behind the planners" is **withdrawn**: it came
   from ranges that were too narrow, as the review said.
6. *True simulator:* 0.175 with 64 x 3 and 0.178 with 256 x 5 on the same plays. The gap to
   the floor of 0.151 is the bounded joystick, not the search.
7. *Scaling the raw cells* to spread 1 is the worse form of that rival on 8 of 8 runs; both
   are printed. The ridge list is flat below 1e-6 (10-step forecast error 0.00327 at 0, 1e-12,
   1e-10, 1e-8), so the edge found in stage 1 is gone.
8. *Encoder chosen without the push:* blind to the claw in both halls (4 of 4 each), misses
   0.78 to 1.22.
9. *The description's own account.* Means over the 100 plays, beyond the lamp's part of the
   distance. Promise of the last re-planning minus what is seen afterwards: blind size 2
   -0.005, -0.014, +0.002, -0.005; all whitened directions -0.023, -0.018, -0.019, -0.017.
   Promise of the **first** plan minus seen afterwards: blind -0.115, -0.041, +0.023, -0.109;
   all whitened -0.127, -0.040, +0.001, -0.110. Per play the last promise and what is seen
   differ by 0.10 to 0.11 on average for the blind and for the full description alike (on a
   distance of a few units, from the lamp's wander). So the two accounts are equally clean or
   equally unclean, whichever promise is taken; and the first-plan promise is off by about
   0.1 for both in two of four seeds. See open point 1.

## 1b.4 By construction, said on the page (change 3)

Where the machine is introduced, three plain sentences and one table: (i) machine and learner
are straight-line so that the best description can be found exactly; (ii) I placed the lamp's
wander, and the table of 1b.1 with its three placements is shown: what is dropped is whatever
has the highest unforeseeable share, and that order was set by hand; (iii) nothing the claw
does reaches the trolley or the lamp here, which is why the blind description's own forecasts
stay clean.
**Pull-back rows** (the claw pulls the trolley back by strength x offset; draught, seeds 901
/ 902; size 2 exhaustive still keeps trolley and lamp, claw readout 0.010 to 0.019 at every
strength):

| pull-back | trolley alone: unexplained 1 step ahead | 10 steps ahead | description without the claw, 10 steps ahead |
|---|---|---|---|
| 0 (the lesson's machine) | 0.00002 / 0.00002 | 0.00010 / 0.00009 | 0.0108 / 0.0083 |
| 0.05 | 0.00004 / 0.00004 | 0.0045 / 0.0039 | 0.0130 / 0.0102 |
| 0.2 | 0.00022 / 0.00021 | 0.0290 / 0.0274 | 0.0254 / 0.0219 |

So a pull-back shows in the blind description's forecasts many steps ahead (40 and 300
times), hardly one step ahead (2 and 10 times), and the objective still drops the claw.
Stage 2 prints these rows on three final seeds.
**What the machine shows, and does not** (sections 6 and 8 of the page, one paragraph): that
training by self-forecast with a guard *can* prefer a description without the task's
quantity, by which arithmetic, and that the description's own numbers need not reveal it. It
shows nothing about what V-JEPA 2-AC or DINO-WM keep or drop: there the encoder is large,
not straight-line, pretrained on other data by another objective and frozen, only the
forecaster sees actions, and the number of outputs far exceeds the number of things in the
scene. No sentence of the form "this is why <system> ...", none that a published system is
blind to anything. No world was or will be searched for in which the learned description wins.

## 1b.5 D1, restated (change 4; replaces D1's statement box)

**Closed** is defined on what the forecaster is given: there is F with
code_{t+1} = F(code_t, code_{t-1}, push_t) for every play. ("Trolley only" is closed only
this way: its speed comes from two moments.) It is **shown by the error many steps ahead**,
never by the one-step error.
**Statement.** Assume (a) no chance in the world and an exact forecaster F; (b) the task's
cost is a function of the description, c(s) = c~(code); (c) the planner's energy **is** c~ of
the forecast end, *or* the goal's description can be reached exactly. Then under (a) and (b)
the forecast cost of every plan equals its true cost, so with energy c~ any search returns
the same plan in the description as in the world; and if instead the energy is the distance
to a goal's description and some plan reaches energy 0, every plan of energy 0 is a best plan
(D5 covers the part the push cannot change). Without (c), "enough" promises only that energy
0 would be a grab, not that the lowest energy is the smallest miss.
**Checked on the exact calm machine** (`check2.py`: 2,000 random plans from rest at 9, goal
13; forecasters fitted on exact positions):

| description | 1 step unexplained | largest error of the forecast end | energy's rank agreement with the true cost | its best plan misses by |
|---|---|---|---|---|
| trolley and claw, cost read on the claw | 3e-26 | 4e-11 | 1.000 | 0.0022, the world's best plan |
| trolley and claw, distance to the goal's two numbers | 3e-26 | 4e-11 | 0.989 | 0.059: another plan |
| trolley only (closed, not enough) | 1e-25 | 3e-10 | 0.956 | 0.578 |
| claw only (enough, not closed) | **0.0006** | **13.5** | 0.881 | 7.77 |

With a timer of 4, where the goal cannot be reached, every description's best plan misses by
3.069, the world's best. (The reviewer's own plans gave 0.072 against 0.0001, 0.705, and 8.5
with a one-step share of 0.0013: the same picture with other samples.) Both converses stay on
the page with these rows, and the "claw only" row carries the sentence that a one-step share
of 0.0006 sits beside a forecast end that is wrong by 13.5. The pilot's two hand-made rows
(0.164 to 0.205 with the cost on the claw, 0.192 to 0.218 with the goal distance) are
condition (c) in the experiment, and section 5 of the page says so there.

## 1b.6 D8: what the loss keeps (change 5; new)

**Statement.** Straight-line encoder with orthonormal columns on whitened readings,
straight-line forecaster given the last two descriptions and the push, loss = average
unexplained share of the next description. For a set of directions that is closed, the loss
is the average of those directions' *unforeseeable shares* (their shares in what is left of
the whitened readings when everything is given). So among closed sets of a given size the
loss is lowest for the set whose members are easiest to forecast, and the direction with the
highest share is the first to go.
**Derivation (five lines on the page):** whitened readings y; best forecast of y_{t+1} from
everything leaves a residual with covariance Res; for a closed description yQ the forecaster
needs nothing outside it, so its residual is Q' Res Q, and with spread 1 per output the loss
is trace(Q' Res Q)/k; over orthonormal Q inside the closed directions this is the mean of the
kept directions' shares. *Conditions in the box:* straight-line world, encoder and forecaster;
the kept set closed (a single direction of a pair that needs its partner is not, which is
what went wrong with the lamp chain); exact guard.
**Numbers:** trolley 0.00002, lamp 0.0028, claw 0.0009 (calm) and 0.012 (draught). The
draught adds motion that cannot be forecast to the claw's offset only, and raises its share
about twelvefold, past the lamp's. Check: predicted loss of the best size-2 description 0.00141
and 0.00047; found 0.00140 and 0.00045.
**Consequences on the page:** "the blind description forecasts itself better than the whole"
is arithmetic (the mean of the two best of three shares is never above the mean of all
three), printed as such and **struck as a success line** (old E1, third clause). The shares
per direction and hall are printed instead. **No paper is cited for D8.** I read none at its
source for this statement; the 2024 paper on JEPA in deep linear networks that the JEPA
lesson's ledger lists was not opened by me.

## 1b.7 Rivals (change 6)

- Reflex: ranges widened to [0, 8], [0, 25], [-6, 6], [-15, 5], 3,000 random settings, then a
  Nelder-Mead polish, on 300 tuning plays per hall; dials frozen before the finals from seeds
  901 to 904 (the median dials), scored on the final plays. Column "is given": the goal's
  place **and 300 plays scored on the real machine**. Level with the hand-made numbers in the
  pilot; opening, answer and closing table say so.
- Raw readings: both scalings printed, ridge by the 10-step forecast error from the six-value
  list.
- True simulator: the 256 x 5 row printed on three final seeds; wording "the floor is for a
  joystick without bound; ours has one".
- "Learned k = 4" is gone. The row is "all whitened directions, nothing chosen", with E6
  (distance in the cells' units) beside it.

## 1b.8 The sharp-picture machine as a control (change 7)

Three final seeds (9101 to 9103), draught, world version 2 (three bands of 24 pixels, the
constants of D3, T = 20): true simulator, hand-made numbers (centre of brightness), the
straight-line learner at sizes 2 to 6 with 20 local starts each and the share of starts
printed (exhaustive search is not possible with about 30 directions; said so), and a straight
line on the pixels. It is a control row for the scope sentence "a perfect straight-line
description exists in the cells machine, so only the choice is in question", and D7's pilot
number is replaced by these runs or dropped. Processor cap 90 s; if the first seed takes more
than 30 s, sizes 2 to 4 only.

## 1b.9 Sources (change 8; replaces the affected ledger rows)

Page images looked at on 26 December 2026 in the browser pane, one tab, the rendered arXiv
HTML. **I** = read from the rendered page image.

| Claim | Source and place | Read | Conditions to print |
|---|---|---|---|
| Success out of 10 trials, average of two labs: reach 100% for both; grasp cup 65% (Octo 15%), box 25% (0%); reach with object cup 75% (15%), box 75% (70%); pick-and-place cup 80% (15%), box 65% (10%) | V-JEPA 2 (arXiv 2506.09985v1), table 2 with its caption | I | "out of 10 trials"; zero-shot, image goals; Octo is the paper's own rival row and is printed beside it |
| Lab 2 only, horizon 1, 10 refinement steps: Cosmos with 80 samples, 4 min an action: reach 80%, grasp cup 0%, box 20%, pick-and-place cup 0%, box 0%. V-JEPA 2-AC with 800 samples, 16 s: 100%, 60%, 20%, 80%, 50% | same, table 3 with its caption | I | one RTX 4090; 10 tasks a skill; ten times the samples for V-JEPA 2-AC |
| Success rate: one vector per picture (DINO CLS) 0.96 maze, 0.58 wall, 0.60 reach, 0.44 PushT; patch features 0.98, 0.96, 0.92, 0.90. R3M 0.94, 0.34, 0.40, 0.42; ResNet 0.98, 0.12, 0.06, 0.20 | DINO-WM (arXiv 2411.04983v2), table 2 | I | the paper's own encoders as rivals, all four rows printed; rope and granular are distances (lower is better) and are left out or printed with that word |
| "improving upon prior work by 45% on average" | DINO-WM, section 1 | R | **dropped**: the image of table 1 I saw does not show which tasks enter the average |
| With the next-token loss switched off: "when gamma=0, the fine-tuned model produces only empty outputs." | LLM-JEPA (arXiv 2509.14252v2), appendix A.3 | R (quoted) | an ablation of theirs |
| The study that ranks such planners shares authors with the systems it ranks: Bardes and LeCun are authors of V-JEPA 2, LeCun of DINO-WM | arXiv abstract pages of 2512.24497, 2506.09985, 2411.04983 (author lists) | A | said on the page beside its row; its ranking is not adopted as ours |

**Abstract-only items** (LeWorldModel, the JEPA-WM study, A-JEPA, Audio-JEPA, VL-JEPA, Sobal
2022, PLDM's headline): one table row each headed "what the makers' abstracts say", in the
abstract's words, marked, **no number** ("one fifth", "50% fewer", "2.85 times", "48x" go);
no prose description of their losses; cells for "what is shown / asked for / what the
forecaster is given" say "the abstract does not say" unless the text was read (read in text:
V-JEPA 2-AC, DINO-WM, V-JEPA 2.1, PLDM, LLM-JEPA). "SIGReg" is not written. Section 9 rereads
the two conditions in full on one row whose text was read (V-JEPA 2-AC: enough for which
task? a goal picture fixes the arm and the object as far as the encoder tells them apart).
Nothing was refused, bot-checked or stopped by a permission check. LeCun 2022 stays unopened.

## 1b.10 The page's text (changes 1 and 9; replaces the opening, lines 6 and 7, F5, lab 2,
practice 4 and 6)

**Opening.** At the end of the pier stands a claw machine. A coin buys twenty seconds. The
joystick drives a trolley along a rail; the claw hangs under it on a cord, and swings; when
the time is up the claw drops wherever it happens to be. The hall is draughty. Jun has watched
four hundred plays through the glass and written each moment down as two numbers: where the
trolley stands, and how brightly the lamp over the cabinet glows. Those numbers are
wonderfully regular: from two moments and the push on the joystick, Jun can forecast the next
almost without error. So Jun plans with them: of sixty-four ways to push, keep the one whose
last forecast moment looks most like a photograph of the claw hanging still above the bear.
The trolley stops close above the bear. The claw, still swinging, comes down beside it. And
when Jun compares the plan with what the notebook says happened, they agree. What was wrong
with the notebook, and how could Jun have known?
**Directly after it, one visible sentence on proportion:** this page does two things: it
works one mechanism on a toy machine with a straight-line learner (sections 1 to 6), and it
reads what the makers of the published systems report (sections 7 to 9); the part on sound and
text is a reading guide, one table, with nothing of ours measured. **Then one sentence on the
rivals:** in this machine two hand-chosen numbers, the raw readings and a tuned reflex all do
as well as the true simulator, and no learned description beats them.

**Story lines 6 and 7.**
6. With the lamp's wander placed between the claw's two shares, the objective's best
   two-number description keeps trolley and claw in the calm hall and trolley and lamp in the
   draught; place the lamp higher and the claw is kept in the draught too; a local search from
   a random start ends at the blind description in about three starts of eight in the draught
   and one of four in the calm hall.
7. The blind description's plan misses by three to seven times as much as the two hand-made
   numbers and is behind the gentlest reflex; its own account (promise against what it sees
   afterwards) is no worse than the full description's; that its forecasts are better is
   arithmetic.

**F5 What is kept.** Three small panels, one per placement of the lamp (below, between,
above), each with calm and draught side by side: the three directions as bars of their
unforeseeable share on a log scale, the two kept ones filled, the dropped one hatched. Beside
the middle panel the shares of 20 local starts as two stacked bars. From the finals.
**Lab 2 "Draught and lamp".** Controls: draught (0, 0.02, 0.04, 0.08, 0.12) and the lamp's
placement (three). Shows the three shares, what the objective's best size-2 description
keeps, the share of local starts at each ending, and the miss with every seed as a dot, with
hand-made numbers, raw readings, polished reflex and floor as lines. Opens at draught 0.08,
lamp between. Size is no longer a control (size 1 and "everything" are two fixed rows under
it). Lab 1's switches become lamp, trolley, claw with Jun's notebook (trolley and lamp) as the
opening state; lab 3 unchanged.

**Words.** One verb, *forecast* (no "foretell", no "foretold"); table column "is given";
*miss* defined at first use as the distance of the claw from the goal at the drop; beside
every unexplained share the note that the average alone leaves 1; *promised* and *seen
afterwards* are means over plays and the caption says which promise (first plan or last
re-planning); *closed* never beside "closed-form" (the page says "worked out exactly");
code_t "computed, not drawn" once. D4: the mean is exactly 0.5 **because the four slopes were
chosen to add to nothing**; a real pooled feature loses some of the place, not all, and the
evidence for that is the makers' table (DINO-WM table 2, 1b.9).

**Practice 4, repaired.** The invented report now *gives* the comparison with a hand rule and
a reflex under the same search, and says "success: the final embedding lies within 0.01 of
the goal's embedding, in 95% of trials". The reader must find that the success is measured
inside the description, and name the outside measurement and the readout (with the untrained
encoder beside it) that are missing. The solution lists the acceptable answers.
**Practice 6, replaced** (its old answer stood in the world's history). New: in `claw.py`,
make the four cells on the claw ten times grainier, in the calm hall. Before running: which
direction does the best two-number description drop now, and what does D8 say its share has
become? Then run it. (Stage 2 runs it once on a tuning-free seed; output not shipped. For the
terms file: the practice "a second lamp chain" is given up.)

## 1b.11 The plan for stage 2 (replaces section 7's table; the reviewer's success lines)

Seeds 9101 to 9110, opened once, the same ten for both halls; 200 plays a seed; k* = 2;
exhaustive encoder; medians over the ten seeds lead; paired intervals mean +/- t(0.975, 9)
s / sqrt(10); every seed shown; counts with Wilson intervals; "the same" only if the whole
interval lies within +/- 0.03. Frozen from tuning seeds 901 to 904 before the first final
seed: drift 0.008 (below 0.002, above 0.03), reflex dials, push-towards gain 0.2, the ridge
rule, search 64 x 3 with 8 kept.

- **L0, stops the finals:** exhaustive encoder equals the table's encoder in 10 of 10, both
  halls (1b.2's three tests); true simulator minus floor: median below 0.05; untouched above
  5; 256 x 5 within 0.01 of 64 x 3 for the true simulator (three seeds).
- **L1, blind in the draught:** learned size 2 minus hand-made (distance to the goal), root
  mean square miss: median at least +0.20 and interval wholly above +0.20; claw readout median
  at most 0.05 and below 0.1 in at least 9 of 10.
- **L2, the hall decides:** (learned size 2 minus hand-made) in the draught minus the same in
  the calm hall: interval wholly above +0.20; calm claw readout median at least 0.95 and
  above 0.9 in at least 9 of 10.
- **L2b, the placement decides:** lamp placed above the draughty claw (drift 0.03): claw
  readout above 0.9 in at least 9 of 10 in the draught. Only with L1, L2 and L2b is "the
  hardest to forecast goes first" printed as the reason. (The "below" placement is printed as
  a third row on the same seeds, no line set.)
- **L3, the clean account:** mean over plays of promised minus seen afterwards, per seed:
  median within +/- 0.05 for size 2 and for the full description, and the paired interval of
  the difference between the two contains 0. Otherwise section 6 is rewritten. (Open point 1:
  which promise.)
- **L4, rivals, two-sided, no line set:** hand-made minus true simulator; raw minus hand-made;
  polished reflex minus hand-made; all whitened directions minus raw; with and without the
  ruler (E6); size 2 minus size 1 in the draught, with the two controls of 1b.3 point 3 as
  rows. Whatever wins or draws is named in the opening, every section with a comparison, the
  answer, the closing table and Readiness.
- **Not reached:** the page says that our machine did not show it and rests on D1, D2, D8.
- Beside them, without a line: the shares of 20 local starts per seed and hall; the encoder
  chosen without the push; the pull-back rows; the sharp-picture control; the other timer
  (old E8), first to be cut.

## 1b.12 Processor time

Stage 1: 451.0 s. Stage 1b, added up after every call: 0.2 (`check1b.py`) + 23.6 (first
timed pilot run, with the 256 x 5 row) + 61.8 (seeds 901 and 902, both halls) + 18.9 (seed
903, draught, with two controls) + 232.7 (seeds 903 calm and 904, sixteen placement runs,
`check2.py`) = **337.2 s. Total 788.2 s = 13 min 8 s of 30.** All through `small.sh`, one
thread. The placement runs cost 8 to 17 s each without any planning (three exhaustive grids
and 60 BFGS starts a run); that was dearer than I had reckoned.
**Stage 2, as planned:** one timed final-sized run first (about 20 s); finals 20 runs at an
estimated 14 s with the reflex and ridge frozen and local starts only for size 2 with the push
(280 s); L2b and the "below" row on ten draughty seeds, encoder only, exhaustive without
local starts (40 s); sharp-picture control (cap 90 s); lab grid, 5 draughts x 3 placements x
2 seeds, learned arm and lines only (60 s); E6, the two controls, pull-back, 256 x 5, tests
(70 s). **About 560 s, total about 22 min 30 s.** I stop at 26 and ask. Cuts in this order:
the other timer; lab grid to three draughts; sharp-picture control to sizes 2 to 4. The ten
draughty seeds and L0 are never cut.

## 1b.13 Open points for the second look

1. **L3 and which promise.** With the promise of the last re-planning, L3's "within 0.05"
   held on all four tuning seeds for both descriptions. With the promise of the first plan it
   would fail on two of four seeds **for both descriptions alike** (about -0.11). The paired
   difference between blind and full contains 0 either way. I propose to print both promises
   and to rest section 6 on the paired difference; the wording "its plan promises what it
   later sees" becomes "its account is no worse than the full description's". Is that agreed,
   or should L3 name one promise?
2. **Size 2 worse than size 1 in the draught** (1b.3, point 3): reported with two control
   rows and no reason. Enough?
3. **Local starts keep the claw in 50 of 80 draughty starts.** The page then cannot say "the
   learner drops the claw"; it says what the objective prefers and what a local search does.
   Lines 6 and 7 are written that way.
4. The "below" placement is narrow (0.00075 against 0.00097) and exposed a fault of my
   exhaustive search (1b.2); the mended search is not yet run.
5. Not done in stage 1b: the mended exhaustive search; E6 on more than one seed; any test of
   `claw5.py` beyond D8's arithmetic and the proof table; the sharp-picture control; any page
   or build.

## 1b.14 Sections of the first design that Stage 1b replaces

Opening (section 1) and the answer's sentence "its plan promises exactly what its own eyes
later report"; story lines 6 and 7 (section 15) and rows 4 to 6 of the story table as far as
they name size 3 and the lamp chain; D1's statement (section 4), with D8 added; the
distractor and "main size" in section 5, with the fourth change added to the world's history;
section 6 entirely (both tables, the seven plain points); section 7's arms, table and budget
(E1 to E9 become L0 to L4 with the unlined rows); F5 and lab 2 (sections 8 and 9), lab 1's
switches; practice 4 and 6 (section 10); in section 11 the words "foretell" and "told" as a
column head; in section 12 the rows named in 1b.9. Unchanged: the question, D2 to D7 (D4 with
its added sentence, D7's pilot number pending the control), the machine's dynamics and floor,
overlaps and borders, prerequisites and links, sections 13 and 14 except as answered here.

REWORK DONE


## Second look

Independent second look at Stage 1b only, 26 December 2026. Read: Stage 1b in full with the reading
note; `s9/claw5.py` and `s9/pilot5.py` where the lamp, the goal picture and the two promises are
made. Own code, written from 1b.1 (not from `claw5.py`): reviewer's scratchpad `s9rev/v5.py`,
`v5b.py`; outputs `sl1.txt`, `sl2.txt`, `sl3.txt`. Own seeds 7721 to 7724. Processor time, added up
after every call: 15.8 (first placement run, timed) + 6.6 + 11.7 + 14.6 + 14.0 + 4.7 + 5.2 + 5.0 +
4.6 + 3.9 = **86.1 s = 1 min 26 s of 3**, all through `small.sh`. Two arXiv pages looked at in one
browser tab, closed afterwards. No git writes, no agents, nothing refused.

### Verdict: APPROVED WITH CHANGES

Stage 2 may begin, with one gate before any final seed (change 1).

### What I reproduced

**1. The new world and the placement table: confirmed, 4 of 4 seeds in all six cells**, with my own
exhaustive search (2-degree grid of the half sphere, polish from the 12 best points at least 10
degrees apart):

| lamp placed | calm | draught |
|---|---|---|
| below (drift 0.002) | trolley and lamp, 4 of 4 (claw readout 0.012 to 0.016) | trolley and lamp, 4 of 4 (0.010 to 0.014) |
| between (0.008) | trolley and claw, 4 of 4 (1.000) | trolley and lamp, 4 of 4 (0.010 to 0.014) |
| above (0.03) | trolley and claw, 4 of 4 (1.000) | trolley and claw, 4 of 4 (1.000) |

Shares on my seeds: trolley 0.00001 to 0.00003; claw 0.00084 to 0.00098 calm, 0.0109 to 0.0127
draught; lamp 0.00065 to 0.00076, 0.0024 to 0.0028, 0.0188 to 0.0205. Three real directions in all
24 runs.

**D8: right, with one repair to its check.** With the shares taken as the author's text says
(eigenvalues of the residual alone) my exhaustive loss lay 5 to 6% under the predicted mean in two
cells (0.00602 against 0.00634; 0.00047 against 0.00050), which would have tripped L0(c). The loss
divides each output by its spread over the rows it is scored on; the shares must be taken against
the same spread (generalised eigenvalues of the residual against the covariance of the forecast
rows). Done that way, loss and prediction agreed to within 1% in all 18 later cells (0.00580 and
0.00579; 0.00140 and 0.00140; 0.00044 and 0.00044). State this in D8's box and tighten L0(c) from
5% to 2%.

**The proof (1b.5): right.** One clause to add to branch (c): "some plan reaches energy 0" gives a
best plan only because the goal state is itself a best state (miss 0). Say it.

### Rulings on the four flagged points

**(a) Local search does not follow the objective. The rewritten lines 6 and 7 are honest; two
things must be added.** My count, 20 starts, lamp between: the draught ended without the claw in 6,
9, 9 and 3 starts (27 of 80), the calm hall in 6, 6, 7 and 5 (24 of 80). The author has 30 and 22.
Together 57 of 160 against 46 of 160. So **the hall hardly moves a local search**; "from about a
quarter to about three eighths" must not be printed as an effect of the draught unless the finals
settle it. What the lesson may say, and no more:
- the **objective's** best two-number description changes with the hall (and with the lamp's
  placement): that is D8 and L1, L2, L2b, on the exhaustive encoder, and every sentence names it
  as "the objective's best description";
- a **local search from a random start** ends at one of two descriptions in either hall, about
  one start in three at the one without the claw, and the hall's effect on that share is given
  with its interval (new line L1b) and called "not settled" if the interval holds 0;
- whichever it ends at, nothing in the description's own numbers says which: that is the lesson's
  point and it survives. The sentence "the learner drops the claw" appears nowhere.
Added row, required: **plan with the local search's other ending in the draught** (trolley and
claw, the higher loss). I expect it to plan about as well as the hand-made numbers; if so the page
says in one sentence that here the description with the *worse* training loss is the *better* one
for the task. Opening, answer, closing table and Readiness carry the objective/local distinction.
L1 is reworded below.

**(b) Yes: a gate.** The mended exhaustive search is run on tuning seeds 901 to 904, all three
placements, both halls (24 encoder-only runs), with 20 local starts each, **before any final seed
is opened**, and the finals do not start unless it passes. L0 alone is not enough, because L0 as
written would also stop for the wrong reason: in my runs the local starts ended about 0.00001
**below** my exhaustive answer in the *same* basin (0.00133 against 0.00134, 0.00139 against
0.00140, 0.00131 against 0.00132, 0.00121 against 0.00122): a different polish, not a different
description. So L0(a) is restated: the exhaustive answer is polished with the same routine as the
local starts; the test is that no local start ends at a **different description** (dropped
directions more than 2 degrees apart) with a lower loss, and that within the same description the
losses agree to 1%.

**(c) Size 2 worse than size 1 in the draught: reproduced, and a plain reason shown.** With Jun's
notebook written by hand (trolley and lamp, each scaled to spread 1; no search, so no doubt about
directions), seeds 7721 / 7722 / 7723, draught, 200 plays:

| arm | miss | mean change of push per step |
|---|---|---|
| energy on the trolley number only (size-1 behaviour) | 0.563 / 0.555 / 0.559 | 0.57 |
| distance to the goal picture, lamp included | **0.701 / 0.843 / 0.948** | 0.42 to 0.49 |
| the same, forecaster's lamp row cut free of trolley and push | **0.575 / 0.576 / 0.518** | 0.56 to 0.57 |
| goal picture with the lamp as at the start | 0.665 / 0.827 / 0.835 | 0.53 to 0.56 |
| hand-made (trolley, claw), for scale | 0.192 / 0.222 / 0.193 | |

(Exhaustive size 2 on the same seeds: 0.810 / 1.077 / 1.210 against size 1 at 0.556 / 0.561 /
0.527.) The fitted forecaster gives the lamp small dependences it does not have in the world: on
the trolley's last two places with opposite signs, that is on its speed (+0.0003 and -0.0007;
+0.0170 and -0.0166; -0.0079 and +0.0078), and on the push (0.0001 to 0.0003). The lamp of the
goal picture is far from the present lamp, so these small terms, multiplied by a large distance,
decide among the many plans that park the trolley equally well. The chosen plans push more evenly
and leave the claw swinging more; the trolley still parks (0.02 to 0.09). Cutting those terms
returns the miss to the trolley-only level on 3 of 3 seeds. So **D5's condition "the push cannot
change it" is true of the world and not of the fitted forecaster.** This is very likely also what
E6 measures (whitening makes the lamp count as much as the trolley; in the cells' units the lamp's
distance is tiny), but that link is untested. Ruling: the page gives this reason **only** with the
cut row on the ten seeds (line L4c below); if L4c fails, the result is printed with its control
rows and the words "we do not know why". The control "goal with the lamp as at the drop" stays as
a row; it narrows little because the lamp wanders during the play.

**(d) The clean account: the author's proposal is agreed, with L3 naming one promise.** On my
seeds, promise minus seen afterwards, means over 200 plays, size 2 / all whitened directions:
last re-planning -0.016, -0.009, -0.000 / -0.027, -0.027, -0.010; first plan +0.069, -0.024,
-0.090 / +0.061, -0.048, -0.095. The two descriptions move together under either promise (paired
differences +0.009, +0.024, +0.005 for the first plan). So: print both promises; L3's line is on
the **last** re-planning and on the paired difference under **both**; the first plan's gap gets no
line and no reason. The page says in the same place that the last promise looks one step ahead,
which is a weak check, and that the first plan's promise is off by up to 0.1 for the blind and the
full description alike. Wording as proposed: "its account is no worse than the full
description's". The opening's "they agree" stays only if L3 passes; otherwise it becomes "they
agree as well as a full notebook's would".

### Rivals and sources

**4. Rivals.** The opening's sentence is there. Its wording "do as well as the true simulator" is
a little generous: the hand-made numbers with the goal distance are 0.02 to 0.03 behind it on 4 of
4 tuning seeds and on my three (0.192, 0.222, 0.193 against about 0.17). Write "within 0.03 of"
unless the finals' interval lies wholly within +/- 0.03. The polished reflex level with the
hand-made numbers must stand in the opening, sections 5 and 6, the answer, the closing table and
Readiness. "All whitened directions" is unstable: 0.28 to 0.31 with the author, **0.252 / 0.469 /
0.598** on my seeds (trolley miss 0.19 to 0.58). Print every seed and give no typical value from
four.

**5. Sources, checked by me on the rendered arXiv page.** DINO-WM v2, table 2: all four rows as
the ledger has them (R3M 0.94, 0.34, 0.40, 0.42; ResNet 0.98, 0.12, 0.06, 0.20; DINO CLS 0.96,
0.58, 0.60, 0.44; patches 0.98, 0.96, 0.92, 0.90). V-JEPA 2 v1, table 2: as the ledger has it
(Octo averages 100, 15, 0, 15, 70, 15, 10; V-JEPA 2-AC 100, 65, 25, 75, 75, 80, 65). One point of
wording: the caption's "out of 10 trials" is **per lab**; an average is over two labs, 20 trials.
Print the counts (13 of 20 against 3 of 20) so that the reader sees how few trials decide it.
Table 3 and the author lists were not rechecked by me. Nothing was refused.

### Changes, in order of weight

1. **Gate before the finals:** the mended exhaustive search on the four tuning seeds, 24 runs,
   with L0(a) restated as above and L0(c) at 2% with the shares taken against the same spread.
2. **Objective against local search:** wording as in (a); new line L1b; the planning row for the
   local search's other ending; no hall effect on local search claimed without its interval.
3. **Size 2 against size 1:** the cut row and the trolley-only row on the ten seeds (L4c); reason
   printed only if L4c holds; D5's box says that its condition is about the forecaster the planner
   uses, not about the world.
4. **L3** on the last re-planning and the paired difference under both promises; both printed; the
   sentence on the one-step look.
5. D8's box and the proof's added clause.
6. Rivals' wording ("within 0.03 of"); every seed of "all whitened directions"; counts beside the
   robot percentages.

### Success lines for stage 2, restated (seeds 9101 to 9110, opened once; size 2; lamp between unless said)

Medians lead; paired intervals mean +/- t(0.975, 9) s / sqrt(10); every seed shown; counts with
Wilson intervals; "the same" only if the whole interval lies within +/- 0.03.

- **Gate (tuning seeds, before the finals):** change 1.
- **L0, stops the finals:** in 10 of 10 seeds and both halls no local start ends at another
  description with a lower loss; same description within 1%; loss with the push not above the loss
  without it; exhaustive loss within 2% of D8's prediction; true simulator minus floor: median
  below 0.05; untouched above 5; 256 x 5 within 0.01 of 64 x 3 (three seeds).
- **L1, the objective's best description is blind in the draught:** exhaustive size 2 minus
  hand-made (distance to the goal): median at least +0.20 and interval wholly above +0.20; claw
  readout median at most 0.05 and below 0.1 in at least 9 of 10.
- **L1b, local search, no line set:** share of 20 starts ending without the claw, per seed and
  hall; paired interval of draught minus calm. "The draught moves a local search" only if it
  excludes 0; otherwise "not settled".
- **L2, the hall decides for the objective:** (exhaustive size 2 minus hand-made) draught minus
  calm: interval wholly above +0.20; calm claw readout median at least 0.95, above 0.9 in at least
  9 of 10.
- **L2b, the placement decides:** lamp above: claw readout above 0.9 in at least 9 of 10 in the
  draught; lamp below as a third row, no line. Only with L1, L2 and L2b is "the hardest to
  forecast goes first" printed as the reason.
- **L3, the account:** last re-planning's promise minus seen afterwards, mean over plays: median
  within +/- 0.05 for size 2 and for all whitened directions; paired interval of the difference
  between the two contains 0 under the last **and** under the first promise. Otherwise section 6
  is rewritten.
- **L4, rivals, two-sided, no line set:** as in 1b.11, every seed shown.
- **L4c, the reason for size 2 against size 1:** (size 2 minus size 2 with the lamp row cut):
  interval wholly above 0; (size 2 cut minus size 1): interval contains 0. Both, or no reason.
- **Not reached:** the page says that our machine did not show it and rests on D1, D2, D8.

**Computing:** 13 min 8 s of 30 used; the plan of about 9.5 min stands and the gate (about 2 min)
and the two added rows (about 0.5 min) come on top, about 25 min in all. Stop and ask at 26; if
the timed final-sized run projects past 26, ask **before** the finals, and cut in the written
order (other timer, lab grid to three draughts, sharp-picture control to sizes 2 to 4). The ten
draughty seeds, the gate and L0 are never cut.

# Stage 2: frozen plan (26 December 2026; written before the gate and before any final seed)

Port 7690, build folder `dist-vjepaext`. Programs in `public/learn-code/jepa-ext/`: `claw.py`
(machine, cells, play, hand-made numbers, floor), `describe.py` (whitening, second moments,
shares, exhaustive and local search with **one** polish routine, forecaster), `plan.py` (one
search for every arm), `gate.py`, `tune_reflex.py`, `study.py` (one seed and hall a call),
`extras.py` (placements, pull-back, larger search, lab grid, sharp-picture control),
`report.py`, `check_claims.py`, `test_claw.py`. One thread, fixed before NumPy is imported.

**The gate (tuning seeds 901 to 904, three placements, both halls, 24 encoder-only runs).**
Exhaustive search: every dropped direction on a 1 degree grid of the half sphere, then the
polish routine from the 20 best grid points that lie at least 10 degrees apart. Local search:
20 random directions, the **same** polish routine. Passes only if in all 24 runs (a) no local
start ends at a different description (dropped directions more than 2 degrees apart) with a
lower loss, and within the exhaustive answer's description all losses agree to 1%; (b) the
loss with the push is not above the loss without it for the same description; (c) the
exhaustive loss lies within 2% of D8's prediction, the mean of the two lowest shares, with the
shares taken against the same spread as the loss (generalised eigenvalues of the residual
against the covariance of the scored rows). If it fails: stop and report.

**Frozen now:** timer 20; 400 + 200 plays of 30 steps; grain 0.0005; lamp drift 0.008
(below 0.002, above 0.03); halls sigma 0 and 0.08; size 2; search 64 tries x 3 rounds, 8 kept,
first spread 0.6; 200 plays a final seed; grab = miss under 0.75; ridge of the raw readings by
the forecast error 10 steps ahead from {0, 1e-12, 1e-10, 1e-8, 1e-6, 1e-4}; push-towards gain
0.2; reflex dials = the median over seeds 901 to 904 of the polished dials of `tune_reflex.py`
(1,000 random settings in [0, 8], [0, 25], [-6, 6], [-15, 5], then Nelder-Mead, 300 plays),
one set per hall, written to `runs/reflex.json` before the first final seed. Final seeds 9101
to 9110, opened once, the same ten for both halls. Medians lead; paired intervals mean +/-
t(0.975, 9) s / sqrt(10); every seed shown; counts with Wilson intervals; "the same" only if
the whole interval lies within +/- 0.03.

**Arms of a final run** (column "is given"): exact floor; true simulator; hand-made numbers
with the cost on the claw; hand-made with the distance to the goal; raw readings as they are
and scaled; the objective's best size 1; **the objective's best size 2**; size 2 with the
forecaster's lamp row cut free of the other number and the push (and the other number's row
free of the lamp); size 2 with the distance in the cells' units; size 2 with the goal
photographed with the lamp as at the drop; **the local search's other ending** (in the draught
the description with trolley and claw; in the calm hall the one with trolley and lamp; taken
as the best start among those that end at the other description, absent if none does); size 2
with the encoder chosen without the push; all whitened directions; the same with the distance
in the cells' units; push-towards reflex; polished reflex; untouched; random pushes.

**Success lines** (as restated in the second look; copied so that they stand before the gate):
- **L0, stops the finals:** in 10 of 10 seeds and both halls no local start ends at another
  description with a lower loss; same description within 1%; loss with the push not above the
  loss without it; exhaustive loss within 2% of D8's prediction; true simulator minus floor:
  median below 0.05; untouched above 5; 256 x 5 within 0.01 of 64 x 3 (three seeds).
- **L1, the objective's best description is blind in the draught:** exhaustive size 2 minus
  hand-made (distance to the goal): median at least +0.20 and interval wholly above +0.20;
  claw readout median at most 0.05 and below 0.1 in at least 9 of 10.
- **L1b, local search, no line set:** share of 20 starts ending without the claw, per seed and
  hall; paired interval of draught minus calm; "the draught moves a local search" only if it
  excludes 0, otherwise "not settled".
- **L2, the hall decides for the objective:** (exhaustive size 2 minus hand-made) draught
  minus calm: interval wholly above +0.20; calm claw readout median at least 0.95, above 0.9 in
  at least 9 of 10.
- **L2b, the placement decides:** lamp above: claw readout above 0.9 in at least 9 of 10 in the
  draught; lamp below as a third row, no line. Only with L1, L2 and L2b is "the hardest to
  forecast goes first" printed as the reason.
- **L3, the account:** last re-planning's promise minus seen afterwards, mean over plays:
  median within +/- 0.05 for size 2 and for all whitened directions; paired interval of the
  difference between the two contains 0 under the last and under the first promise. Otherwise
  section 6 is rewritten, and the opening's "they agree" becomes "they agree as well as a full
  notebook's would".
- **L4, rivals, two-sided, no line set:** hand-made minus true simulator; raw minus hand-made;
  polished reflex minus hand-made; all whitened minus raw; all whitened with and without the
  cells' units; the local search's other ending minus hand-made. Every seed shown.
- **L4c, the reason for size 2 against size 1:** (size 2 minus size 2 cut): interval wholly
  above 0; (size 2 cut minus size 1): interval contains 0. Both, or the page prints the rows
  and "we do not know why".
- **Not reached:** the page says that our machine did not show it and rests on D1, D2, D8.

**Beside the finals, no line:** placements above and below on the ten seeds (encoder only);
256 x 5 on seeds 9101 to 9103; pull-back 0.05 and 0.2 on 9101 to 9103 (encoder and forecast
errors); lab grid; the sharp-picture control on 9101 to 9103 (cap 90 s). **Cut now, before
anything is run, to stay under 26 minutes: the other timer (old E8); no sentence on the page
rests on it.** Further cuts in this order if the timed final-sized run projects past 26: lab
grid to three draughts; sharp-picture control to sizes 2 to 4. Never cut: the ten draughty
seeds, the gate, L0.

**Processor time so far:** 788.2 s (13 min 8 s). Added up after every call below.

## Stage 2 record (written as the work goes)

- **Gate: PASSED, 24 of 24 runs** (`runs/gate.json`, `runs/gate.stdout.txt`; 116.7 processor
  seconds). In every run no random start ended at another description with a lower loss, the
  starts at the exhaustive answer's description agreed with it to 1% (largest gap far below),
  the loss with the push was not above the loss without it, and the exhaustive loss lay within 2%
  of D8's prediction. Run before any final seed, with the programs as frozen above.
- **Reflex dials frozen** (`runs/reflex.json`, 10.1 s): draught 3.534, 11.813, 1.200, -6.070;
  calm 3.089, 9.881, 1.307, -5.714; every polished dial inside the widened ranges.
- **Timed final-sized run** on tuning seed 901, draught (`runs/run_901_draught_between.json`):
  22.8 processor seconds, every arm present.
- Processor time before the finals: 788.2 + 116.7 + 10.1 + 22.8 = **937.8 s (15 min 38 s of 30)**.
- One change in the programs before the finals, no effect on any number: the larger search's
  random numbers (256 x 5) are made one step at a time, so that one job stays under 400 MB.
- **Finals, seeds 9101 to 9110, both halls** (`runs/run_<seed>_<hall>_between.json`, logs
  `runs/finals_*.log`): draught 309.9 s, calm 198.2 s. Extras (placements on ten seeds,
  pull-back on three, practice run): 94.3 s. Report: `runs/report.stdout.txt`.
- **Lines:** L0 pass; L1 pass (+0.581 median, [+0.496, +0.860]); L1b +0.070 [+0.028, +0.112],
  settled (the draught moves a local search a little); L2 pass; L2b pass (10 of 10 above, 0 of
  10 below); **L3 FAILED** (medians within 0.05, but the paired difference blind minus full is
  +0.0132 [+0.0118, +0.0146] under the last promise and +0.0110 [+0.0068, +0.0152] under the
  first: the blind account is a little closer to clean); L4c pass (reason printed with its test).
  Reported to the coordinator before the page was written; ruling: print L3 as failed, section 6
  and the opening rewritten as planned ("no worse than the full description's; in fact a little
  closer"), run Lab 1's data and the sharp-picture control (cap 60 s), skip the lab grid, hard
  stop at 29 minutes.
- Lab 1 data (`subsets.py`, 5.5 s); sharp-picture control on 9101 to 9103 at sizes 2 to 4, 4
  local starts, 100 plays (`sharp.py`, 19.1 + 38.8 s). Lab grid cut. Lab 3 (energy maps) not built.
- Report, tests and claim checks: about 7 s in all.
- **Processor time in all: about 1,615 s = 26 min 55 s of 30.** No further runs.
- **What ran before the first final, from file times** (the frozen plan itself cannot be dated
  by file time, since research.md was written again later): programs `claw.py`, `describe.py`,
  `plan.py` 15:37 to 15:39; gate 15:41; reflex dials 15:43; timed tuning run 15:44; `study.py`
  16:02 (`study.py` was edited again at 18:36 for a comment only); first final seed 16:04. `gate.py` and `extras.py` changed at 16:08, after the first
  final: an optional whitening grain (default unchanged) for the practice run.
- Corrections after closure round 1: drawings and text only; the data file regenerated without
  the practice's shares; no new runs.
