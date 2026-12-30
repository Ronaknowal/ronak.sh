# Neural Development, Injury and Repair as Engineering Constraints: research and design (stage 1)

Row N15. Id `neural-development-injury-and-repair-as-engineering-constraints` (checked in
`src/learn/data/generated/navigation.js`: category `computational-neuroscience`, section
"Experimental Reasoning & Responsible Research", level intermediate, planned; prerequisite ids
`functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways`, the glia row and the
plasticity row). Short name `neurorepair`. Review port 7716, dist folder `dist-neurorepair`.

Papers read 27 December 2026. **Nothing but this file has been added to the repository.**
Pilot programs and outputs: `pilots/` in this folder (`pilot1.py`, `pilot2.py`,
`pilot3.py`; seeded; run with `./small.sh timeout 590 python -I neurorepair/<file> <seed>` from
the scratchpad root). Processor time so far: about 25 s of pilots.

Published neighbours read first: *Neural Cell Biology: Glia, Myelin…* (`glia-myelin.jsx`) and
*Plasticity, Sensory Systems & Motor Systems* (`plasticity.jsx`), with their research.md files.
Both point here: the glia page says this lesson "takes up regrown fibres, whose internodes the
first paper describes as short"; the plasticity page says "Change after injury belongs to"
this lesson. No wave-two neighbour design was on disk when this was written (N7, N9 and N16
had entered words in `neuro-terms.md` only).

## 1. The reader's question and its answer

**Question, as the page will ask it.** After a nerve is injured, function comes back over weeks
or months, or does not. An engineer who builds something for that period (a bridge across a
gap, a stimulator, a recording that follows recovery, a device that must work on the tissue
as it will be in a year) needs to know three things: how fast can tissue come back, what
closes the door on it, and when a score improves, **how would anyone know whether the tissue
repaired?**

**Answer in plain words.**
1. A nervous system is built by overproducing connections and keeping the used ones: in
   newborn rodents each muscle fibre is driven by several axons, and two weeks later by one
   [source: Tomàs and colleagues 2017, a review]. Repair in the adult re-runs growth, with a
   worse map.
2. A cut peripheral axon regrows, slowly: 1 to 3 mm a day in the figure a review gives, about
   1 mm a day for people in another [source: Gordon, Wood and Sulaiman 2019; Gordon 2020]. It
   starts late and not all at once (axons crossed a repair over about a month in the study a
   review shows). Meanwhile the far end stops accepting it: in rats, the number of motor neurons
   that reconnected fell from 99 to 13 as the wait grew, with a time constant of about
   45 to 49 days [source: Gordon, Tyreman and Raji 2011]. So distance decides, and our
   arithmetic turns the two figures into a share that reconnects [ours].
3. In the brain and spinal cord, cut axons mostly do not regrow (inhibition by myelin and the
   scar, and a weaker growth program in the neurons themselves); what returns comes from
   surviving connections and from doing the task another way [source: Kvistad and
   colleagues 2024, a review]. The scar also protects: preventing it "may also lead to
   increased lesion size" in the review's words.
4. **A returned score does not say which route brought it back.** Three routes give the same
   rising score: regrowth, take-over by surviving axons, compensation. In our simulation of a
   rat-sized muscle [ours]:
   - the score and the amplitude of the muscle's response tell whether regrowth has arrived
     balanced accuracy .60 to .73 at every day (a coin scores .50; balanced accuracy is the mean of the share of regrowing injuries called regrowing and the share of stopped injuries called stopped);
   - **a latency reading of single motor units tells it well early** (.86 to .88 at 30 and
     60 days) **if newly arrived fibres conduct at a third to a half of normal speed — a
     figure no source we could read gives; at 0.7 of normal the early lead is gone** (.70
     against .73 for the constrained score at day 30). It **loses it as regrown fibres reach
     normal speed** (.57 at 240 days, and .50 if they match normal speed closely). Whether regrown fibres stay slower is not settled by
     what we could read: one paper we read quotes a rabbit study with normal speeds, a
     simulation predicts a slowing of about a tenth;
   - a count of motor units against the count on day 3 tells it steadily but modestly (.70 to
     .73 at every day);
   - **for "how much came back by regrowth", every reading loses to a plain rule**: a curve in
     how much was cut, fitted on past injuries, errs by .10 on a 0-to-1 share; the best reading
     by .15; guessing the average by .14. This rests on one choice we made (sprouts are not
     pushed out by arriving axons), and the finals run the other choice too.
5. So the engineer would do two things differently: time-stamp claims (a reading that tells
   at day 60 may say nothing at day 240), and never accept a task score, or a response
   amplitude, as evidence that tissue repaired.

**Simple rivals, named where the page concludes:** "all of it" (every returned point is
repair), the calendar rule (distance ÷ 1 mm/day), the average, the cut-share curve (the
fitted rival in N1's sense), and the limit (reads the simulation, printed, never ranked). The
pilot says the plain cut-share curve wins the "how much" question; the opening and the
answer say so.

## 2. What is taught elsewhere, reminded here, new here

| idea | where taught | here |
|---|---|---|
| CNS and PNS, which pathway reaches which muscle, conduction times | Functional Neuroanatomy (N2) | reminded in one sentence; N2's ladder is linked, not used |
| glia: Schwann cells, oligodendrocytes, astrocytes, microglia; myelin and the node; the tissue response around an implant | Neural Cell Biology (N4) | reminded; **regrown fibres' short internodes** are taken up here, as N4 promised |
| plasticity as a five-part measurement; dish / animal / person; kinds of time | Plasticity… (N5) | used unchanged; the calendar of section 3 names each kind of time |
| the foreign-body response to a device, interface materials | row 35 (Neural Interface Materials, Mechanics and Foreign-Body Response) | not taught; linked |
| motor-unit counting methods, EMG | EMG, Peripheral Nerve Recordings and Motor-Unit Signals | the motor-unit count reading is a simulated idealisation; methods linked |
| electrical stimulation of nerves | Electrical Neural Stimulation… | one title quoted (stimulation and regeneration), nothing else |
| independent samples, power | Neuroscience Experimental Design… (N13) | linked from practice 2 |
| species and translation | Comparative Neural Systems… (N16) | every source figure carries its species; translation linked |
| **new here** | | overproduce-and-prune; Wallerian degeneration in one paragraph; regrowth rate, start stagger, closing window and the race; misdirection; CNS barriers and the scar's two faces; three routes back; which reading tells which route, and when |

## 3. The world: the telephone lines after the landslide

A landslide cuts the lines from the switchboard to a hillside village. A crew re-lays line
from the switchboard at a fixed number of metres a day, down the old ducts where they
survived. Houses left without a line too long are given up and cannot be reconnected. Some new
lines are plugged into the wrong house. Meanwhile neighbours whose lines survived run
extensions over the fence to cut-off houses, and families walk to the café to use its phone.
**The council's count of completed calls rises in every case.** A technician's ping through a
re-laid line answers later, because new line has more joints; once the joints are smoothed,
the ping no longer tells.

| world | nerve |
|---|---|
| switchboard, village | motor neurons in the spinal cord, the muscle |
| landslide | the injury, at distance *d* (mm) from the muscle |
| crew's metres a day | growth rate *v*_grow (mm/day) |
| crew starting late and not together | the start stagger |
| old ducts | the sheaths the regrowing axons follow (named only as the sources name them) |
| house given up | acceptance falling with the wait (the closing window) |
| line into the wrong house | the misdirected share |
| extension over the fence | take-over by sprouting surviving axons (a motor unit grows up to 5 to 8 times) |
| the café phone | compensation: the task done another way |
| completed calls | the task score |
| the ping's delay | the latency of a motor unit through regrown fibre (short internodes; speed share ψ) |
| joints smoothed | maturation (τ_mat) |
| counting houses with their own line | the motor-unit count reading |
| a part of town where ducts collapsed and filled with rubble | the brain and spinal cord (no regrowth across; section 4) |

All world numbers invented. The world is used in the opening, once at each section's start,
and not in the simulation (which is in millimetres and days).

## 4. Statements and derivations, with their conditions

**D1. Arrival.** An axon that starts growing past the repair at day *t*₀ and grows at *v*_grow
arrives at *t*_arr = *t*₀ + *d*/*v*_grow. Condition: constant rate along the whole distance
(the source gives a range, not a profile). The calendar rule is *t*₀ = 0, *v*_grow = 1 mm/day.

**D2. Acceptance.** *a*(*t*) = *a*_∞ + (1 − *a*_∞) e^(−*t*/τ_w), with *a*_∞ = 13/99 and
τ_w = 47 days [source values: Gordon, Tyreman and Raji 2011, rat; 99 ± 15 motor neurons after
immediate repair, asymptote 13 ± 5 for distal stump and muscle denervated together, time
constants 45 and 49 days]. **Our assumption, said on the page:** the source varied the delay
before repair; we let the wait of the far end equal the arrival time. The exponential form is
the source's; the 47 is our middle.

**D3. The share that reconnects** (start uniform on [2, 28] days, the source figure's range;
misdirected share left out):

E[*a*] = *a*_∞ + (1 − *a*_∞) · e^(−*d*/(*v*_grow τ_w)) · τ_w (e^(−2/τ_w) − e^(−28/τ_w)) / 26.

Exact values [ours]:

| *v*_grow (mm/day) | *d* = 10 mm | 30 mm | 60 mm | 100 mm |
|---|---|---|---|---|
| 1 | .648 | .469 | .310 | .207 |
| 2 | .706 | .596 | .469 | .352 |
| 3 | .727 | .648 | .549 | .446 |

Multiply by (1 − misdirected share) for the share that reconnects to the right muscle.

**D4. Which knob matters.** ∂*t*_arr/∂*v*_grow = −*d*/*v*_grow², ∂*t*_arr/∂*t*₀ = 1. A given
fractional speed-up of the rate saves (*d*/*v*_grow) × that fraction; the same fractional cut
in the start saves *t*₀ × that fraction. Rate matters more exactly when travel time exceeds the
start. Worked: *d* = 30 mm, *v*_grow = 1: removing the whole stagger (all start at day 2) gives
.571; doubling the rate instead gives .596 [ours]. One reference title, read in a reference
list only, says that electrical stimulation "promotes motoneuron regeneration without
increasing its speed" (Brushart and colleagues 2002): such a change would act on the stagger,
not the rate. No claim beyond the title.

**D5. The ping.** Latency of a unit through a regrown stretch *d* with speed share ψ, normal
speed *v*: *L* = *d*_prox/*v* + *d*/(ψ*v*); excess over normal Δ*L* = (*d*/*v*)(1/ψ − 1).
Worked: *d* = 30 mm, *v* = 40 m/s, ψ = 0.8: 0.75 ms × 0.25 = 0.19 ms. Against the spread of
normal units (12 % in speed [choice] → about 0.15 ms at 50 mm) this is about one spread: so
the reading needs several units, and fails as ψ → 1. Conditions: speed uniform over the
regrown stretch; neuromuscular delay equal in both.

**D6. Take-over ceiling.** Surviving units that can grow to 5 to 8 times "compensate for up to
~80% reductions" in unit numbers [source: Gordon 2020, review, quoting cat and rat work]. With
cap *c*_max, take-over alone restores full force while the surviving share is at least
1/*c*_max: 20 % at 5, 12.5 % at 8. Condition: every orphaned fibre reachable by a sprout.

**D7. Why the score cannot tell.** In our toy, score = *f* + *B*(1 − *f*), with *f* the
innervated share of the muscle and *B* the compensation; *f* = (spared + take-over +
regrowth)/100. Any mix with the same *f* and *B* gives the same score: the score carries one
number about three. By construction, and said so.

## 5. Biological figures, with their preparation and source

| figure | value | in what | source, how read |
|---|---|---|---|
| polyinnervation at birth, one axon two weeks later | "by the end of the competition, 2 weeks later, the NMJ are innervated by only one axon"; "all NMJs are not finally monoinnervated until P15"; about half monoinnervated at P6–P7 | animal: newborn mice and rats | Tomàs et al. 2017, fragments |
| activity decides | "Asynchronous activity promotes synapse elimination whereas synchronous activity prevents it" | same | same |
| regrowth rate | "Peripheral nerves regenerate at 1–3 mm/day, resulting in delays of months and, in humans, even years" | general statement of a rat paper's introduction | Gordon, Wood and Sulaiman 2019, fragment |
| human rate | "At the slow rate of 1 mm/day regeneration rate in human" | figure legend of a review | Gordon 2020, fragment |
| start stagger | "all axons crossing the site by 28 days", "longer than the calculated latent period of 2–3 days" | figure legend; species not named in what we read | Gordon 2020, fragments |
| first sprouts | "within 24 h, and usually within 3 h after injury" | PNS, review | Kvistad et al. 2024 |
| closing window | 99 ± 15 → 35 ± 1 (axotomy prolonged, τ 323 d), 41 ± 10 (graft denervated, τ 45 d), 13 ± 5 (distal stump and muscle); 49 and 45 d in a figure legend | animal: Sprague Dawley rats, tibial cross-sutured to common peroneal, up to about 500 days | Gordon, Tyreman and Raji 2011, abstract and results fragments |
| Schwann cells in long denervation | "undergo atrophy and decline in number" | review sentence | Gordon, Wood and Sulaiman 2019 |
| take-over ceiling | "a limit of 5–8 fold", "compensates for up to ~80% reductions in MU numbers"; a legend says "This five-fold increase is maximum" | review; species not named in the sentence | Gordon 2020 (two figures disagree: both printed) |
| misdirection | "the regenerating axons fail to select their original endoneurial tubes"; "random reinnervation of denervated hand muscles" (patients, ulnar nerve) | review | Gordon 2020; the patient sentence is printed as the review's report of a study, no outcome claim |
| short internodes after regrowth | "regenerated and remyelinated peripheral nerves in rodents have uniformly short internodal lengths" | review sentence of a mouse paper | Wu et al. 2012 |
| **but** normal speed | an earlier study found internodes reduced, "nevertheless, nerve conduction velocities were normal"; internodes "still in excess of 800 μm" in rabbit peroneal nerve | as quoted by Wu et al. (Sanders and Whitteridge 1946, unread) | Wu et al. 2012 |
| model slowing | about 10 % slower when a third of internodes are replaced at random; 11 % for a fully remyelinated 1 µm model axon; 40.44 m/s for the normal 10 µm model | simulation (somebody else's) | Scurfield and Latimer 2018, [source: model] |
| CNS | "MAG, NOGO, OMgp and the astroglial CSPG all activate RhoA"; scar "protect[s] the surrounding tissue but comes at the cost of axonal regrowth"; "Retraction bulbs have been identified more than four decades after spinal cord injury in humans" | review | Kvistad et al. 2024 |
| recovery and compensation | true recovery is "the ability to perform movements in the same manner as they were done before injury"; compensation, "in a new manner using alternate movement patterns" | definitions only; the study's results are not used | Nibras et al. 2021 |

## 6. Pilot results (design only; our simulation, not measurements)

The toy: 100 motor units [choice, near the 99 of the rat source]; cut share 0.3 to 1.0; *d*
10 to 60 mm; *v*_grow 1 to 3 mm/day; stagger 2 to 28 days; acceptance as D2; misdirected share
0.2 to 0.6; sprouts start at day 7 and adopt free fibres with time constant 30 days up to 5×;
an accepted regrown unit fills toward 5× with time constant 15 days; **sprouts are not pushed
out by arriving axons** [choice]; compensation up to 0.4 with time constant 20 days; regrown
speed share rises from ψ₀ = 0.3 at arrival toward ψ_∞ (0.7 to 1.0) with τ_mat = 60 days;
normal speed 40 m/s, 12 % spread; stimulation 20 mm above the injury; reading noise: score
0.03, amplitude 5 %, count 20 %, single-unit latency 0.03 ms; 20 units sampled. 2000 injuries
per cell. All [choice] unless D2/D6 above.

**Pilot 2: has regrowth arrived?** Half the injuries regrow, half stop at the repair site.
Thresholds tuned on seed 1001; balanced accuracy on seed 1.

| ψ_∞ range | day | score gain | constrained score | amplitude | count | late motor units (of 20 sampled) | calendar |
|---|---|---|---|---|---|---|---|
| 0.7–1.0 | 30 | .689 | .728 | .601 | .699 | **.880** | .591 |
| 0.7–1.0 | 60 | .679 | .696 | .625 | .726 | **.863** | .500 |
| 0.7–1.0 | 120 | .645 | .643 | .627 | .732 | .689 | .500 |
| 0.7–1.0 | 240 | .635 | .633 | .627 | **.732** | .567 | .500 |
| 0.95–1.0 | 60 | .679 | .696 | .625 | .726 | .842 | .500 |
| 0.95–1.0 | 240 | .635 | .633 | .627 | .732 | .500 | .500 |

**Pilot 3: how much?** Mean absolute error on the repaired share (0 to 1), rivals fitted on seed 1001.

| day | average | cut-share curve | "all of it" | calendar | count | late motor units | count + late |
|---|---|---|---|---|---|---|---|
| 60 | .138 | **.103** | .505 | .206 | .237 | .174 | .153 |
| 120 | .137 | **.099** | .501 | .202 | .236 | .331 | .196 |
| 240 | .137 | **.099** | .501 | .202 | .236 | .407 | .219 |

Pilot 1 (same toy, stop-at-repair world): every reading wrongly credits some repair where
there is none (count .17 to .18, late motor units .08); "all of it" credits all (1.0).

**Pilot 2b: the speed at arrival, ψ₀** (seed 2, tuning seed 1002, ψ_∞ 0.7–1.0; files
`psi0_0.5.out`, `psi0_0.7.out`). Late motor units of 20 sampled, balanced accuracy; the best other reading
beside it.

| ψ₀ | day 30 | day 60 | day 120 | day 240 | best other at day 30 |
|---|---|---|---|---|---|
| 0.3 (seed 1) | .880 | .863 | .689 | .567 | constrained score .728 |
| 0.5 | .866 | .801 | .647 | .564 | constrained score .728 |
| 0.7 | .701 | .664 | .589 | .555 | constrained score .728, count .711 |

**At ψ₀ = 0.7 the late-unit reading's early lead is gone** (behind the constrained score and
the count at day 30). The early lead is therefore a claim about how slow newly arrived fibres
are, a number no source we could read gives. The page says this in the same sentence as the
lead, and L1 below is conditional on ψ₀ ≤ 0.5, with the ψ₀ = 0.7 row printed.

**What the pilots say, and what they cannot.** (a) The late-unit reading's early lead and its
fading are set by ψ₀ and τ_mat, both [choice] with no source we could read for them: the
finals sweep both and the page prints the sweep beside the default. (b) the repaired share stops moving after
day 60 because sprouts have taken the free fibres before most axons arrive; that is the
no-displacement choice, run both ways in the finals. (c) The count's modest score is its 20 %
noise [choice]; swept. (d) In the stop-at-repair world, complete cuts have no score gain at
all, which is why the score detects better than a coin: printed with the split by cut share.

## 7. The story, section by section

1. **Three routes back** (opening). The landslide; the council's count rises in every case.
   Biology: a nerve is cut; the score of a task returns. Define the three routes with the
   definitions of Nibras et al. for recovery/compensation; take-over defined from Gordon 2020.
   Need: without the three names the rest of the page has nothing to separate. Bridge: "to
   know which route is open, start with how the tissue was built."
2. **Built by overproducing and pruning.** NMJ: several axons per fibre at birth, one by P15
   (rodent); activity decides which stays. Engineering consequence: a count of connections
   taken while pruning runs overstates the lasting count; a device in a growing system meets
   a target that is still changing. Bridge: "repair re-runs growth in an adult, and the first
   thing it meets is the debris of the cut."
3. **The injury calendar.** One drawing on a log time axis, each band labelled with its kind
   of time (N5's rule): sprouts within hours, crossing over about a month, travel at 1–3 mm a
   day, the window's time constant 45–49 days (rat), pruning two weeks (newborn rodent),
   retraction bulbs over four decades (human spinal cord). No sentence orders bands of
   different kinds. Bridge: "two of these clocks race."
4. **The race (peripheral).** D1–D4 and the table; lab 1. The calendar rule against the
   staggered model. Misdirection. The regrown fibre's short internodes (N4's promise) and the
   disagreement about whether speed returns. Bridge: "in the brain and spinal cord the crew
   barely moves."
5. **Where nothing regrows (central).** Kvistad's three barriers; the scar's two faces; slow
   debris clearance. What returns comes from take-over of surviving connections and
   compensation. The engineering consequence: a device that relies on regrowth across a CNS
   lesion relies on something the sources call "severely limited". Bridge: "so whether
   anything regrew is a question a reading must answer."
6. **Which reading tells which route** (the simulation). The toy described part by part, with
   its drawing (muscle with spared, sprouted, regrown, misdirected units). Lab 2 (three routes).
   Finals: detection by day, the late-unit reading's fading, the count's steadiness; the plain
   rule's win for "how much". Where the description stops: ψ₀, τ_mat, displacement.
7. **What changes for the engineer** (closing table): for each question (has regrowth arrived,
   how much, is a score gain compensation), the reading that answers, the day range, and the
   simple rival.
8. Run it yourself; practice; further learning; references; readiness.

## 8. Drawings

1. **The three routes** (muscle drawing): a nerve with a cut; one regrown axon (dashed,
   joints marked closer together), one surviving axon with sprouts adopting orphaned fibres,
   one misdirected axon leaving into a wrong branch, and a hand doing the task a new way
   (compensation as a separate inset, not a fibre). Every part labelled where it appears.
2. **Built and pruned**: one muscle fibre at birth with three terminals, at P7 with two, at
   P15 with one (rodent), the timeline under it.
3. **The injury calendar**: log time axis, hours to decades, bands named with kind of time and
   species.
4. **The race**: share that reconnects against distance, three growth rates, the calendar
   rule's step beside it.
5. **Readings by day**: balanced accuracy of each reading against day (finals), one line each,
   labels clear of lines at both ends (round rules).

## 9. Labs (each starts at a result, plays at once, and has a null case)

1. **The race.** Controls: distance *d* (5–150 mm), growth rate (0.5–3 mm/day). Shows the
   arrival spread, the acceptance curve under it, and the share that reconnects, with the
   calendar rule's arrival beside it. Null case: rate 0 (nothing arrives). Computed in the
   browser from D3 exactly (check_claims compares lab and table at the table's points).
2. **Three routes back.** Controls: cut share, compensation on/off, regrowth on/stopped. Shows
   score, amplitude, count and late-unit share over 240 days for one simulated injury drawn
   from saved finals runs (not recomputed in the browser), so lab and table come from the same
   data. Null case: regrowth stopped with no compensation and a complete cut (flat).

## 10. Practice (not answered anywhere in the body, the outputs or any reachable lab state)

1. *d* = 45 mm, *v*_grow = 2 mm/day, misdirected share 0.3: share that reconnects to the right
   muscle with D3 (the lab's distance list and the table must not contain 45 mm at 2 mm/day;
   the lab's slider step will be 5 mm, so 45 must be excluded or the practice changed: decided
   at build by searching reachable states).
2. **A fictional headline**: "Treated rats' grip score doubled: nerve regenerated." Supplied:
   score, amplitude and unit count at day 90 for treated and untreated, no latency, 4 rats each,
   two muscles per rat counted as 8. Which routes could give the result; what is missing; what
   is the independent sample (link N13). Solution written, no computation.
3. Δ*L* for *d* = 50 mm, *v* = 50 m/s, ψ = 0.9, and whether 10 sampled units could show it
   against a 10 % speed spread (computed in the solution; the body's worked case uses other
   numbers).
4. A spinal cord injury in a rat with a score that returns over weeks: which of the page's
   readings would even apply, and which test separates take-over from compensation (open,
   written solution).
5. Run the finals program with displacement on and report how the repaired share and the cut-share curve's
   lead change (solution carried out at build and printed, or marked "not carried out").

## 11. Links

In: Glia (N4) promise on regrown fibres; Plasticity (N5) "change after injury". Prerequisites
(exact catalogue titles): Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways;
Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier; Plasticity, Sensory
Systems & Motor Systems.
Out: Comparative Neural Systems, Model Organisms and Translation; Neural Interface Materials,
Mechanics and Foreign-Body Response; Neural Tissue Engineering, Organoids and Biohybrid
Interfaces; EMG, Peripheral Nerve Recordings and Motor-Unit Signals; Electrical Neural
Stimulation: Recruitment, Charge and Model Limits; Neuroscience Experimental Design,
Pseudoreplication and Statistical Power; Responsible Animal, Human-Tissue and Preclinical Neural
Research; Neurofeedback, Rehabilitation Learning and Evidence of Transfer.

## 12. Words and symbols

Entered in `neuro-terms.md` ("Proposed by N15") and the world in "Worlds taken". New: three
routes back (regrowth, take-over, compensation), the start stagger, acceptance *a*(*t*), the
closing window τ_w (days), the misdirected share (no symbol), speed share ψ, the repaired share, a late motor unit, the four readings, "all of it", the calendar rule, the cut-share curve;
*v*_grow (mm/day); τ_mat (days). Kept from others: *v* (N1), *d* (N2), dish / animal / person
and plasticity (N5), the markers including [source: model] (N4, round 5), "the limit" (N1),
motor unit defined at first use, never N3's unit. Clashes for the coordinator: τ in days
beside round 3's τ in ms. *H* dropped (N7's frequency response).

## 13. Claim ledger

Reading marks: **[read]** the fetched fragment was returned in quotation marks; **[para]** the
fetch tool's own summary (not printed before re-opening); **[title]** a reference-list title.

| claim | source | mark |
|---|---|---|
| NMJ one axon "2 weeks later"; "until P15"; asynchronous activity | Tomàs et al. 2017, Front Mol Neurosci 10:132 (frontiersin.org) | read |
| "1–3 mm/day … even years" | Gordon, Wood, Sulaiman 2019, Front Cell Neurosci 12:511 | read |
| Schwann cells "undergo atrophy and decline in number" | same | read |
| "1 mm/day regeneration rate in human"; "crossing the site by 28 days"; "latent period of 2–3 days" | Gordon 2020, Int J Mol Sci 21:8652 (mdpi.com) | read (legends) |
| "a limit of 5–8 fold", "~80%", "This five-fold increase is maximum" | same | read |
| "fail to select their original endoneurial tubes"; "random reinnervation…" | same | read |
| exponential decline to 33 % (axotomy) and <5 % within 6 months (denervation) | same, Figure 3 legend | read; **not printed** (species not stated in what we read; Gordon 2011's own numbers are used instead) |
| 99 ± 15; 35 ± 1, 41 ± 10, 13 ± 5; τ 323 d, 45 d; 49 and 45 d; Sprague Dawley; up to 521 / 500 d | Gordon, Tyreman, Raji 2011, J Neurosci 31:5325 (PMC6622714, served) | read |
| Brushart 2002 title "promotes motoneuron regeneration without increasing its speed" | Gordon 2020 reference 29 | title |
| uniformly short internodes in regenerated rodent nerves; Sanders & Whitteridge "nevertheless … normal"; "in excess of 800 μm" | Wu et al. 2012, Curr Biol (PMC3482659, served) | read |
| model: CV falls as remyelinated share rises; ~10 % at a third; 4.99 m/s (11 %); 40.44 m/s; "45% the length" vs halved | Scurfield & Latimer 2018, PLOS ONE 13:e0191106 | read; the paper's own inconsistency (575 µm "45%") printed if used |
| "conduction velocities of remyelinated neurons are much slower" | same, citing others | read (their claim, quoted as theirs) |
| CNS barriers, scar's protective role, "within 24 h… 3 h", retraction bulbs "more than four decades" | Kvistad et al. 2024, Front Neurol 15:1398089 | read |
| definitions of true recovery and compensation | Nibras et al. 2021, Front Hum Neurosci 15:645021 | read (definitions only) |

**Refused or bot-checked, left unread, no other route:** Ikeda & Oka 2012 (PMC bot check);
Fu & Gordon 1995 prolonged denervation (PMC bot check); Petanjek et al. 2011 (pnas.org 403);
Jones 2017 Nat Rev Neurosci (link.springer.com 503); Kocsis & Waxman 1983 (nature.com 503);
Devor & Govrin-Lippmann (cris.huji.ac.il 403). Search snippets about them are not used.

## 14. Experiment plan, fixed before the final runs

- **Seeds.** Tuning (thresholds, the cut-share curve, the average) on seeds 1001–1010; finals
  on 1501–1510 (100 × row + run). Ten runs of 2000 injuries per world per day. A 95 % t
  interval over the ten runs beside every difference.
- **Worlds.** Half regrow, half stop at the repair site (detection); all regrow (how much).
- **Days.** 30, 60, 120, 240.
- **Arms, all with the same tuning:** score gain, constrained score gain, amplitude ratio,
  count ratio (day-3 baseline), late motor units of 20 sampled, calendar rule, late OR count (two
  thresholds tuned jointly), a logistic rule on all readings together; for the repaired share: the average,
  the cut-share curve (cubic in the day-3 cut share), "all of it", calendar, count, late, count
  + late, and a regression of the repaired share on all readings plus the cut share (tests rival and readings
  together); the limit printed.
- **Sweeps, every arm re-tuned at each setting:** ψ₀ ∈ {0.3, 0.5, 0.7}; τ_mat ∈ {30, 60,
  120} days; units sampled ∈ {5, 10, 20, 40}; count noise ∈ {0.10, 0.20, 0.30}; sprout extra
  delay ∈ {0–0.3, 0–1.0} ms; displacement off/on (arriving axons may take fibres from sprouts
  at the same rate as free ones); ψ_∞ ∈ {0.7–1.0, 0.95–1.0}. Thresholds scanned over 201
  quantiles; the chosen quantile printed, and a widening done for all arms if any sits at an
  end.
- **Success lines.**
  - L1: at days 30 and 60, with ψ₀ = 0.3 and with ψ₀ = 0.5, the late-unit reading's balanced
    accuracy exceeds the best of score, constrained score, amplitude and count by at least .05,
    interval above 0. L1b (expected to fail, printed): the same at ψ₀ = 0.7.
  - L2: at day 240 with ψ_∞ in 0.95–1.0, the late-unit reading is at most .60.
  - L3: the count's accuracy at day 240 is within .03 of its day-60 value and at least .70.
  - L4: the score gain is at most .75 at every day and default.
  - L5: the cut-share curve's error on the repaired share is below every reading's at every day, with the
    displacement-off choice; with displacement on, reported either way.
  - L6: late OR count beats each alone at day 120 by at least .02 (the "together" test).
- **What could come out otherwise**: L1 fails at ψ₀ = 0.7 (likely: the early slowness is the
  whole signal); L5 fails with displacement on (regrown units grow large, the repaired share rises with time
  and the count may catch up). Each failure is printed as such in the opening if it touches
  the answer.
- **Budget.** Estimated 12 processor minutes; limit asked: 20, stop and ask at 16. One final
  world timed before the rest.

## 15. Open questions for the design review

1. Is the late-unit reading a fair idealisation? It assumes single motor units can be
   recorded with their latency and size (true of some methods; methods belong to the EMG row).
   The page says it is idealised. Should a waveform-level (compound response) version be a
   control? Pilot thinking: a compound response's width would bury a 0.2 ms difference.
2. ψ₀ = 0.3 at arrival has no readable source. Options: keep as [choice] with sweep (planned),
   or find a source (the maturation paper was refused).
3. The no-displacement choice decides the "how much" answer. Should displacement be the
   default instead? No source read either way.
4. Mapping Gordon 2011's "delay before repair" onto "wait until arrival" (D2) — acceptable with
   the sentence, or should the window act on the distal stump's age only?
5. The CNS section has no simulation; is a stop-at-repair world an acceptable stand-in in
   practice 4, or should the page avoid the analogy entirely?

## 16. Summary

DESIGN READY (stage 1).

Story in ten lines: (1) a returned score can come by three routes: regrowth, take-over by
surviving axons, compensation; (2) the nervous system is built by overproducing and pruning
(one axon per muscle fibre by P15 in rodents); (3) injury sets clocks of different kinds
(hours, a month to cross, 1–3 mm/day, a 45–49 day window in rats, decades of debris in the
human cord); (4) in the periphery regrowth races a closing window, and distance decides (D3
table); (5) regrown fibres have short internodes, and whether they stay slower is disputed
in the sources; (6) in the brain and spinal cord cut axons mostly do not regrow, and the scar
both blocks and protects; (7) so whether anything regrew must be read, not assumed; (8) in our
toy the score and amplitude barely tell, the late-unit latency tells early only if new fibres
are slow (unsourced), and the count tells steadily but modestly; (9) for "how much", a plain
curve in how much was cut beats every reading; (10) the engineer time-stamps every claim and
never takes a score as proof of repair.

Processor time: about 32 s of pilots. Open questions: section 15.

## Response to design review (round 13), 27 December 2026

1. **The repaired share in words.** Every *H* in this file is now "the repaired share"
   (section 12 records the drop); the programs keep `repaired_share` internally.
2. **Motor unit in full.** "Late motor unit", "motor-unit count", "the late-motor-unit reading"
   throughout this file, the programs' arm names and the page.
3. **No outcome sentence.** de Ruiter 2013 is removed from the ledger and the page. Gordon
   2020's ulnar sentence appears only as "the review reports random reinnervation of hand
   muscles in a study of patients".
4. **The window's condition.** D2 now reads: *a*_∞ = 13/99 is the source's "distal stump and
   muscle denervated together" condition. D3 gains rows at *a*_∞ = 41/99 (the denervated-graft
   condition) [ours]:

   | *a*_∞ | *v*_grow (mm/day) | 10 mm | 30 mm | 60 mm | 100 mm |
   |---|---|---|---|---|---|
   | 41/99 | 1 | .763 | .642 | .534 | .466 |
   | 41/99 | 2 | .802 | .728 | .642 | .563 |
   | 41/99 | 3 | .816 | .763 | .696 | .626 |

   Lab 1 reads out both. The sentence "the source's time constants describe how many motor
   neurons regenerated after a delayed repair; the page turns them into the target's
   acceptance at the moment of arrival" stands wherever a D3 number concludes (section 4 of
   the page, Lab 1's caption, the closing table).
5. **Where "how much" is built in.** Beside L5 the page says: sprouts adopt free fibres with a
   30-day time constant before most axons arrive, and, if they are not pushed out, the
   repaired share is mostly set by the cut share; that is why the cut-share curve wins and why
   the share stops moving after day 60. **Displacement has no default**: finals run both
   (`default` and `displace`), and opening, answer and closing table print both errors side by
   side.
6. **ψ₀ conditional lead.** The opening leads with "tells early only if newly arrived fibres
   conduct at about a third to a half of normal speed; at 0.7 the lead is gone; no source we
   could read gives that speed", with the ψ₀ = 0.7 row wherever the lead is printed. Every arm
   is re-tuned at each ψ₀ (finals settings `psi0_0.5`, `psi0_0.7`).
7. **Balanced accuracy defined at first use**, "(a coin scores .50)". **A correction to my own
   pilot note:** section 6(d) said the score detects because complete cuts have no gain. That
   was wrong: with cut shares drawn from 0.3 to 1.0 almost no injury is a complete cut. The
   score's information comes from injuries cut by more than about 80 %, where take-over cannot
   refill the muscle (D6's ceiling at 5×) and regrowth adds visible force. The finals print the
   score's balanced accuracy separately for cut share under 0.8 and 0.8 or more.
8. **Pilots moved.** `pilots/` in this folder holds pilot1–3, the two ψ₀ outputs,
   `terms_world.py` and `terms_block.md`.

Rulings applied: the late-motor-unit reading is introduced with "assumes single motor units
recorded with latency to 0.03 ms and with size; idealised; methods in the EMG row"; a compound
response was not simulated, and the page says exactly that. Practice 1 uses 47 mm (off Lab 1's
5 mm step). Practice 4 is a contrast, with the solution's point that motor-unit readings do
not see a spinal lesion.

## Stage 2: the plan frozen before any final run (27 December 2026)

Programs: `public/learn-code/neurorepair/repair_toy.py` (the toy and the readings, cleaned
from pilot1/2; two departures, both named here before any final run: (a) the displacement
branch is new; (b) with displacement off the update is the pilot's, sprouts and arriving axons
sharing free fibres in proportion to what each wants) and `finals.py` (detection and
"how much" for one setting, runs 1–10, writing `runs/<setting>.json`).

- Seeds as section 14: choose on 1000 + run, score on 1500 + run, runs 1–10.
- Settings (one choice changed each): default; ψ₀ 0.5, 0.7; τ_mat 30, 120 days; motor units
  sampled 5, 10, 40; count error 0.10, 0.30; sprout extra delay up to 1.0 ms; displacement on;
  ψ_∞ in 0.95–1.0. Both questions are scored at every setting and day.
- Arms as section 14. Thresholds over 201 quantiles, first best on a tie; the chosen index is
  saved, and an index at an end of the list for any arm triggers a widening for all arms
  before the page is written. late-or-count over 41 × 41 quantiles. Logistic on all five
  readings (log of the ratios), ridge 0.001. Regression for the repaired share on the cut
  share, its square, the count and late estimates, score gain and amplitude ratio.
- Intervals: 95 % t over the ten runs for every difference used in a success line.
- Success lines L1–L6 as section 14, with L1 at ψ₀ 0.3 and 0.5 and L1b (expected to fail) at
  0.7.
- Budget: 20 processor minutes, stop and ask at 16. One final run of the default setting is
  timed first.

**Amendment after timing one final run, before any result was read (27 December 2026).**
Run 1 of `default` took 8.5 processor seconds with both questions (peak 74 MB). Thirteen
settings × ten runs would be about 18.4 minutes, above the 16-minute mark. Cut, written here
before any further run: "how much" is scored only at the five settings that touch the late
reading or the sharing of fibres (`default`, `displace`, `psi0_0.5`, `psi0_0.7`,
`psiinf_0.95`); the other eight settings score detection only. Estimate: about 12.7 minutes.
The run-1 file was not opened before this cut.

## Stage 2: the final runs (27 December 2026)

All 13 settings × 10 runs ran as frozen (`public/learn-code/neurorepair/runs/`, printed by
`judge.py` into `judge.stdout.txt`). Processor time of the final runs 11.49 minutes; with the
pilots and the timing run about 12.1 of the 20 allowed (the 16-minute mark was not reached).

**Success lines.**
- L1 **passed**: late motor units minus the best of score, constrained score, amplitude and
  count: +.156 ± .007 (day 30) and +.136 ± .009 (day 60) at ψ₀ = 0.3; +.135 ± .008 and
  +.081 ± .012 at ψ₀ = 0.5.
- L1b **failed, as expected**: at ψ₀ = 0.7, −.017 ± .008 (day 30) and −.062 ± .009 (day 60).
- L2 **passed**: ψ_∞ in 0.95–1.0, day 240: .500 ± .000 (the chosen threshold calls every injury
  regrowing; the reading carries nothing).
- L3 **passed**: count .729 (day 60), .730 (day 240), change +.002.
- L4 **passed**: score gain .692, .679, .633, .628 at days 30–240.
- L5 **failed**. Without displacement the cut-share curve is below every reading from day 60 on
  (.101 and .096 against the best reading, count and late averaged, .150 to .217), but **at
  day 30 the late-motor-unit reading (.105) and the calendar rule (.195) are below the curve
  (.223)**: at day 30 few axons have arrived, the cut share says little, and the late reading
  sees exactly the few that have. With displacement **"all of it" is the best arm from day 60
  on** (.093, .015, .015 against the curve's .141, .028, .027): once arriving axons push the
  sprouts out, nearly all returned force is regrown (mean share .907 at day 60, .985 at 120).
  So "how much" depends on a choice no source settles, and on the day; the page says exactly
  that in the opening, the answer and the closing table.
- L6 **failed**: late or count over the better of the two at day 120: +.011 ± .010 (needed
  +.02). The logistic rule on all five readings is the best detector at every day and setting
  (default: .902, .908, .790, .758), ahead of late or count (.884, .866, .746, .730).
- Plain middle (curve and readings together, a regression): .090, .107, .106, .106 without
  displacement, best or level with the curve from day 60 and best at day 30.

**Edges.** Thresholds at an end of their list: the calendar rule (yes/no, one or two values)
everywhere, and the late reading at day 240 under ψ_∞ 0.95–1.0 and sprout delay 1.0 ms, where
the first (lowest) threshold calls every injury regrowing (balanced accuracy .500). The list
covers every value the reading takes, so no widening can help; the page says the reading
carries nothing there.

**Seen after the finals, marked as such on the page:** a sprout delay up to 1.0 ms removes the
late reading's lead (day 30: .735 against the constrained score's .728) because sprouted
surviving motor units then look late too; 40 sampled motor units raise it to .930; a count
error of 0.10 lifts the count to .789–.825.

**The score split** (default, cut share under 0.8 / 0.8 or more): day 30 .663 / .758, day 60
.583 / .918, day 120 .509 / .943, day 240 .500 / .948. Below 0.8 the score says nothing by day
120: take-over refills the muscle.

## Drawing plan (full pass, Dec 2026)

| Named on the page | Views it needs | Drawn now | Added in this pass |
| --- | --- | --- | --- |
| Three routes back: cord with motor neurons, nerve, cut, muscle; regrowth, take-over, compensation | thing; context; comparison | RoutesFigure, RoutesLab | none |
| Pruning at the neuromuscular junction: several axons on one fibre, then one | process; timeline | PruneFigure | none |
| Pruning in the human cortex: dendritic spines in childhood against adulthood (Petanjek et al.) | comparison | none (the claim was dropped while the source was unread) | **SpinesFigure**: the same stretch of a pyramidal neuron's dendrite in childhood and in an adult, spines at about 2.5 times the density; placed after the new Petanjek paragraph and walked through after it |
| The injury calendar | timeline (data) | CalendarFigure | none |
| The race: growth cone, far stump, muscle clock | process; context | RaceFigure, RaceLab | none |
| Prolonged denervation (Fu & Gordon) | comparison | CountFigure shows take-over by survivors; no new drawing | none: the text gives the numbers; the closing window is already drawn in RaceFigure |
| Regrown fibre: short internodes (Wu; Ikeda & Oka) | thing; comparison | NervesFigure (top) shows the regrowing axon; the short-internode comparison is drawn in Action Potential Propagation's TeasedFigure, the lesson linked here | none |
| PNS against CNS repair: cleared tube against retraction bulb, debris and scar | comparison | NervesFigure | none |
| Latency reading with hook electrodes | setup | LatencyFigure | none |
| One muscle before and after take-over | thing (cross-section); comparison | CountFigure | **changed** (the review's optional item): the fibres were a row of separate discs inside an oval; they are now packed, rounded polygons in a strip of fascicle with its perimysium drawn as a double line, branches reaching into the fibres; caption and aria-label updated |
| Readings over time; accuracies | data plots and labs | ReadingsLab and the plots | — |

## Source re-reading used in this pass (29 Dec 2026)

- Petanjek et al. 2011, PNAS 108:13281, PMC3156171: read in full in Claude in Chrome on PMC, 29 Dec 2026 (pnas.org 403). ADDS childhood spine density 2–3× adult in human dorsolateral prefrontal cortex (layers IIIc and V pyramidal neurons, rapid Golgi, newborn to 91 years), falling from puberty with elimination through the third decade. Restored in section 2 with SpinesFigure.
- Fu & Gordon 1995, J Neurosci 15:3886, PMC6578254: abstract read in Chrome (29 Dec 2026); species checked on 30 Dec 2026 in the Europe PMC record's index terms ("Rats, Sprague-Dawley"; the abstract itself does not name it). ADDS: beyond 6 months of denervation 15 ± 4 motor units against 137 ± 21 after immediate suture (mean ± SE); each regenerated axon 3–5× more fibres; < 50 % of fibres reinnervated; fibre area 1,171 ± 84 against 2,700 ± 47 µm²; cause attributed to decay of intramuscular nerve sheaths. Printed in section 4 with "rats according to the index terms".
- Ikeda & Oka 2012, Brain Behav 2:382, PMC3432961: read in Chrome, 29 Dec 2026 (Table 1 image not read). ADDS regenerated internodes mostly 100–400 µm, hardly growing with diameter; motor conduction speed below control's 74.2 m/s at 50–200 days, rising with fibre diameter. Replaces "not settled by what we could read", with the caveat that the paper does not separate diameter from internode length.
- Devor & Govrin-Lippmann 1979: still BLOCKED (ScienceDirect "Are you a robot?" check, 29 Dec 2026). Named in Technical references with what it would have checked (arrival speed and maturation of new fibres, the toy's ψ0 and τ_mat, which stay [choice]). Kocsis & Waxman 1983 (nature.com 503) kept as named and unread.
- Bare source tags: 4 replaced (legend, the take-over limit's "[source]", "[source, as quoted by Wu …]", the closing table's "[source]"); the 13 named marks turned into linked marks; every reference has an id and a link (Gordon et al. 2011's PMC number corrected while checking: PMC6622714).
