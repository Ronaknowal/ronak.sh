import { Prose, H2, H3, CodeBlock } from '../../components/content';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BandFigure, ConnectionFigure, EarshotFigure, ElectrodesFigure, EventFigure, KindsFigure, NeuronFigure, RefractoryFigure, SortingFigure, SweepFigure, SynapseFigure, TwoPicturesFigure, BudgetFigure, ReadingsFigure, BenchFigure, NeighbourhoodsFigure, MergeEventFigure, two } from '../../components/lesson-labs/signalling-reading-flow/SignalFigures.jsx';
import { MergeLab, MicrophoneLab, ReadingLab, RelayLab } from '../../components/lesson-labs/signalling-reading-flow/SignalLabs.jsx';
import { num, Table } from '../../components/lesson-labs/signalling-reading-flow/SignalShared.jsx';
import results from '../../data/signalling-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/signalling/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const topic = id => `/learn/topic/${id}`;
const opening = topic('neural-engineering-from-biological-questions-to-engineered-systems');
const anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways');
const cellBiology = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier');
const propagation = topic('action-potential-propagation-and-myelinated-axon-conduction');
const plasticity = topic('plasticity-sensory-systems-motor-systems');
const membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance');
const hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models');
const cable = topic('cable-theory-and-multicompartment-neuron-models');
const hebb = topic('hebbian-learning-synaptic-plasticity');
const systems = topic('signals-and-systems-for-neuroengineering');
const noise = topic('neural-recording-noise-referencing-grounding-and-interference');
const trains = topic('spike-trains-local-field-potentials-neural-population-activity');
const tuning = topic('neural-population-coding-tuning-curves');
const sorting = topic('spike-sorting-unit-quality-drift-and-ground-truth-validation');
const clusterEval = topic('clustering-evaluation-validation-silhouette-ari-nmi');
const kmeans = topic('k-means-hierarchical-clustering');
const intervals = topic('hypothesis-testing-confidence-intervals');
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;

const { sweep, cosine, lines: LN, quality, audibility: A, exact, frozen, check } = results;
const s16 = sweep['16'], s1 = sweep['1'], al = cosine['1'].aligned, spr = cosine['1'].spread, opp = cosine['1'].opposed;
const q8 = quality['8'], q16 = quality['16'];
const range = (s, f = two) => `${f(s.min)} to ${f(s.max)}`;
const pct = (v, d = 0) => `${(100 * v).toFixed(d)}%`;
const interval = s => `${two(s.lo)} to ${two(s.hi)}`;
const three = v => v.toFixed(3).replace(/^(-?)0\./, '$1.');
const sgn = v => (v >= 0.005 ? '+' : '') + two(v);
const tie = check.alignedCrossTie['1'];
const alBands = LN['4_aligned_bands+level_minus_units'], alCross = LN['4_aligned_crossings_minus_units'], oppBands = LN['4_opposed_bands+level_minus_units'];
const uv = v => v.toFixed(0);
const floor = (r, a) => exact.floor.find(f => f.r_out === r).level[a].toFixed(1);
const band = lo => exact.band.find(b => b.lo === lo);
const edge = Math.round(A.ratioAtEdge / 10) * 10;
const row16 = k => [two(s16[k].median), range(s16[k]), two(s1[k].median), range(s1[k])];

export default {
  title: 'Neurons, Synapses & Neural Signaling',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="signal-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Neural Engineering: From Biological Questions to Engineered Systems, for the four obligations and the markers [source: …], [choice] and [ours]. Nothing else: every equation of the membrane is left to later lessons.">Find out what actually travels along a neuron and across a synapse, what an electrode outside the cell sees of it, and which of those two pictures to build on for which question.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1, 3, 4, 5, 6 and 8. Section 2 and the two parts marked “Deeper” can wait; section 7 is the experiment behind section 8. Every number is marked by where it comes from: <strong>[source: …]</strong> read from a paper or textbook, named where it is used and listed under Technical references, with its tissue and conditions, <strong>[choice]</strong> a number this page picks, <strong>[ours]</strong> arithmetic or simulation of ours. No sentence mixes them.</Prose>

<Prose>Here are two drawings of the same event in the same cell. Before reading on, look at the two scale bars.</Prose>

<TwoPicturesFigure />

<Prose>On the left is the event a textbook draws: seen from inside the cell, a swing of about 100 mV lasting a millisecond or two <Src id="gerstner">Gerstner and colleagues, a textbook value</Src>. On the right is what an electrode standing 50 µm outside that cell would write down for it: a dip of about 60 µV. In recordings from the hippocampus of anaesthetised rats, spikes larger than 60 µV came only from cells within about 50 µm of the electrode <Src id="henze">Henze and colleagues 2000</Src>, and one published simulation takes 60 µV at 50 µm as its calibration <Src id="pedreira">Pedreira and colleagues 2012</Src>. One bar is in millivolts and the other in microvolts. The same event is more than a thousand times smaller on the right, it points the other way, and on a real electrode it would be mixed with every other cell nearby.</Prose>

<Prose>Where the two electrodes stand is drawn next: the glass pipette’s tip is inside the cell body, the thin tip stands in the fluid beside it, and both are read against a reference far away.</Prose>

<ElectrodesFigure />

<Prose>So there are two pictures. In the <strong>event picture</strong> a spike is a thing that happens at a time and belongs to a cell. In the <strong>trace picture</strong> there is only a voltage against time, owned by nobody. This lesson asks three questions: what travels, what an electrode sees of it, and which picture an engineer should build on.</Prose>

<Prose>The short answer, so that nothing later comes as a surprise. What travels is an event whose <em>trigger</em> is all-or-nothing and whose <em>waveform</em> is the cell’s own. What an electrode sees is a filtered, distance-weighted sum in which, in our simulation, about {A.median} cells of the {Math.round(exact.cells60)} within 60 µm are loud enough to be picked out [ours]. And the choice of picture depends on the question. In our simulation, reading the traces by sorted <strong>units</strong> wins clearly on one electrode ({two(s1.units.median)} against {two(s1.level.median)} for a bare level). Against the best reading that sorts nothing, the depth bands with the level, the lead is smaller: {two(LN['2'].minusBest.median)} ({two(s1['bands+level'].median)}), and units were ahead on {LN['2'].aheadBest[0]} of {LN['2'].aheadBest[1]} electrodes. But with sixteen electrodes, a reading that sorts nothing, <strong>the depth bands with the level</strong>, trails the units by only {two(LN['1'].diff.median)} ({two(s16['bands+level'].median)} against {two(s16.units.median)}). And where the neighbourhood moves together, <strong>the level alone</strong> beats units on a single electrode ({two(al.level.median)} against {two(al.units.median)}); there the depth bands with the level do better still ({two(al['bands+level'].median)}), and the crossing count is level with units ({two(al.crossings.median)}). Those plain readings come back in every section that compares anything.</Prose>

<Prose><strong>Every result on this page that is not quoted from a source is a simulation of ours, and every trace drawn here is a drawing or a simulated trace. No recording is used anywhere.</strong> Published figures are quoted with their tissue and conditions. Nothing here is a claim about any device, any treatment or any person.</Prose>

<H2>{"1. One event, two sizes"}</H2>

<Prose>How much smaller the outside picture is depends on where the electrode stands, so it is a range and not a number. Three ways of putting a figure on it:</Prose>

<Table caption="The same event inside and outside the cell (the band, the threshold and the edge of earshot are explained in section 5)" headings={['where the electrode stands', 'outside', 'inside to outside', 'where the figures come from']} rows={[
  ['50 µm from the cell', '60 µV', '1,667 to 1', <>about 100 mV inside [source: <a href="#ref-gerstner">Gerstner and colleagues, textbook</a>]; 60 µV at 50 µm [choice: the edge of where <a href="#ref-henze">Henze and colleagues 2000</a> saw spikes above 60 µV, rat hippocampus]; the ratio is [ours]</>],
  [`${A.radius.median.toFixed(0)} µm: the edge of earshot in our simulation`, `${uv(A.threshold.median)} µV after the band`, `about ${edge} to 1`, '[ours]: the distance at which a spike just reaches our detector’s threshold'],
  ['15 µm: where our law is stopped', '667 µV before the band', '150 to 1', '[choice]: we let no simulated cell be louder than this'],
  ['a measured pair, not the same cells', '116 µV peak to peak', '690 to 1', <>[source: <a href="#ref-kuang">Kuang and colleagues 2022</a>; <a href="#ref-okun">Okun and colleagues 2016</a>]: 80 mV inside (rounded from a measurement in 17 cortical cells in slices) and 116 µV outside (64 units, mouse cortex), as set side by side in <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a></>],
]} />

<Prose>So: from 150 to about two thousand to one, by where the electrode stands. The downward direction of the outside dip is the shape we chose for our simulated waveform [choice]; we did not source it. What matters from here on is only that a number in volts means nothing until it says which side of the membrane it was measured on.</Prose>

<H2>{"2. The standing bill"}</H2>

<Prose>Before the event, the state it starts from. A neuron at rest sits near −65 mV inside relative to outside <Src id="gerstner">Gerstner and colleagues, textbook</Src>. “Rest” is a poor word for it. That voltage is a difference the cell keeps up by pumping ions against their leak, all the time, whether or not anything fires.</Prose>

<Prose>One published energy budget for neocortex puts numbers on this. Of the energy spent on signalling, it assigns <strong>20% to keeping resting potentials</strong> and <strong>21% to action potentials</strong>, with 50% going to the receiving side of synapses, 5% to release and 4% to recycling transmitter <Src id="howarth">Howarth, Gleeson and Attwell 2012</Src>, a calculated budget, not a measurement, for an assumed average rate of 4 spikes a second per cell. On that accounting, being ready to fire costs about as much as firing. Why the balance sits where it does is the subject of <a href={membrane}>Membrane Biophysics</a>, and the total power this budget is a share of, and the heat it becomes, are in <a href={cellBiology}>Neural Cell Biology</a>.</Prose>

<BudgetFigure />

<H2>{"3. The event: a trigger, a shape, a pause"}</H2>

<Prose>Picture a block of flats. At each door there is a button. Press it hard enough and the contact closes and that flat’s buzzer sounds; press it too lightly and nothing happens. Once the contact closes, the buzz is as loud as that buzzer is built to be. Pressing harder changes nothing. And for a moment after each buzz the button is dead.</Prose>

<Prose>In a neuron the flats are cells, and the button is drawn where textbook drawings usually place it, where the axon leaves the cell body. The drawing follows one spike from left to right.</Prose>

<NeuronFigure />

<Prose>Start at the left. Inputs arrive on the dendrites and push the soma’s voltage up from rest. At the trigger zone that push meets the threshold. If it is reached, a spike sets off along the axon: the amber band. The salmon stretch behind it is the dead time, the third property below, and the spike reaches the terminals at the right. The next drawing shows the same event as one point of the membrane sees it, a voltage against time: the push that stays under the threshold, the one that reaches it, and the dead time after.</Prose>

<EventFigure />

<Prose>That is the event in a neuron, called a <strong>spike</strong> or action potential. Three properties, each used later:</Prose>

<Prose><strong>The trigger is all-or-nothing.</strong> Inputs push the voltage up from rest. If the push reaches a threshold some 20 to 30 mV above rest, the full event follows; if not, the voltage sinks back <Src id="gerstner">Gerstner and colleagues, textbook</Src>. The size of the swing then comes from the cell’s own stored gradients, not from the push.</Prose>

<Prose><strong>The waveform is the cell’s.</strong> The textbook adds that the form of the spike carries no information, because for one cell it is always the same <Src id="gerstner">Gerstner and colleagues</Src>. That is a statement about one sender. Between senders the waveforms differ, in width and in size at any given place, just as buzzers differ. So this page says <em>the trigger is all-or-nothing</em> and never <em>the spike is all-or-nothing</em>. Where the shape comes from is the business of <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a>.</Prose>

<Prose><strong>There is a dead time.</strong> For a short while after an event the same cell cannot fire again, the <strong>refractory period</strong>. In our simulation it is 2 ms [choice]. Because the stretch of membrane just behind a travelling event is in its dead time, the event rebuilds itself only ahead and travels one way at full size. How it travels and how fast is in <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a>, which builds on the passive spread of <a href={cable}>Cable Theory</a>; how long a volley takes between two places in the body is in <a href={anatomy}>Functional Neuroanatomy</a>.</Prose>

<Prose>So what travels along one cell is easy to say: a time, and nothing else. All a spike tells the next cell is <em>when</em>. Now follow it across the gap to that next cell.</Prose>

<H2>{"4. The relay that mostly does nothing"}</H2>

<Prose>In the block of flats, the button does not ring the buzzer directly. It goes through an old relay that passes a press only sometimes, and a beat late. In tissue that relay is the <strong>synapse</strong>, one link of the chain from <a href={opening}>the opening lesson</a>: the arriving spike makes the sending terminal release a packet of transmitter, with some probability, and the transmitter opens channels on the receiving cell.</Prose>

<SynapseFigure />

<Prose>Read the drawing from the top. The spike arrives in the sending terminal, whose vesicles each hold a packet of transmitter; the amber one lies against the face of the cleft. Then the arrow splits, at that vesicle, inside the sending terminal. Straight down, the packet is released: transmitter crosses the cleft, the receptors’ channels open and a small, slow current flows in the receiving cell. To the right nothing happens, and the spike is lost. How often the downward branch is taken has been measured terminal by terminal.</Prose>

<Prose>At 43 terminals in slices of rat hippocampus, the <strong>release probability</strong>, written P<sub>rel</sub>, had a mean of <strong>0.14</strong> with a standard deviation of 0.14, and ran from 0 to 0.53 <Src id="holderith">Holderith and colleagues 2012</Src>, in rats 14 to 17 days old, slices 300 µm thick, at 24 °C, which is well below body temperature. The spread is as large as the mean, so the mean describes no particular terminal. Whole contacts in such slices also fail more often than not: from area CA3 onto area CA1 of the hippocampus, more than half of the arriving spikes usually evoke no response, and the failures come from release that happens by chance, not from spikes that never reach the terminal, nor from the low temperature of the slice <Src id="allen">Allen and Stevens 1994</Src>.</Prose>

<Prose>In the lab below, the grey bar is the chance of no buzz at all and the amber bars the chances of one, two and more. The strip under them is the measured range of P<sub>rel</sub>, with a diamond at its mean and a triangle at the value you choose.</Prose>

<RelayLab />

<Prose>Treat presses as independent and the arithmetic is short: N presses give at least one buzz with probability 1 − (1 − P<sub>rel</sub>)<sup>N</sup>. On the measured mean, one press gets through with probability {num(exact.relay.at_least_one['1'], 2)}, and it takes {num(exact.relay.even, 2)} presses, so the fifth, for an even chance of a single buzz [ours]. Independence is false in detail, because a terminal’s chance changes with its recent use; that is taken up in <a href={systems}>Signals and Systems for Neuroengineering</a> (section 8, a synapse that tires) and <a href={hebb}>Hebbian Learning &amp; Synaptic Plasticity</a>.</Prose>

<Prose>What a release does to the receiving cell is small and slow compared with a spike. A textbook gives the time course of the opened channels: at the commonest fast excitatory receptor the current decays in about 2 to 5 ms, and at the commonest fast inhibitory one it rises in about 1 ms and decays in about 6 ms <Src id="gerstner">Gerstner and colleagues, section 3.1, textbook values</Src>. The same textbook puts the voltage change from one spike arriving over one <em>connection</em> at about 1 mV, and says a cell needs some 20 to 50 input spikes within a short window to reach threshold <Src id="gerstner">Gerstner and colleagues, section 1.2</Src>. Keep the levels apart: 0.14 belongs to one terminal, while 1 mV and 20 to 50 belong to whole connections of a textbook cell, and a connection may have many terminals. They cannot be multiplied together.</Prose>

<Prose>What a measured connection looks like, part by part, is drawn next.</Prose>

<ConnectionFigure />

<Prose>Start at the top. Cell A’s axon runs down, turns, and branches onto cell B, ending in several contacts: four on B’s basal dendrites and one on a branch of its apical dendrite. Each contact is one terminal of the kind drawn above, with its own chance of release. Between the large pyramidal cells of layer 5, in slices of the cortex of rats 14 to 16 days old, a connection had 4 to 8 such contacts, 5.5 on average <Src id="markram">Markram and colleagues 1997</Src>. That is why 0.14 and 1 mV belong to different levels.</Prose>

<Prose>Now the traces, from the left. A’s spike is at 0. In anaesthetised mice at 37 °C, between pyramidal cells of layer 2, the response in B began {num(1.47, 2)} ± 0.14 ms later (mean ± SEM over 59 connections), was {num(0.43, 2)} ± 0.07 mV high on average, most of them under 0.5 mV, and 21.91% of A’s spikes gave no response at all, the dashed row <Src id="jouhanneau">Jouhanneau and colleagues 2015</Src>. That delay runs from the spike in A’s cell body to the start of the response, so it holds the spike’s journey along A’s axon as well as the synapse itself. In the slices of layer 5 at 32 to 34 °C the same measures were a latency of 1.7 ± 0.9 ms, a response of 1.3 ± 1.1 mV and failures in 14% of trials on average (means ± SD) <Src id="markram">Markram and colleagues 1997</Src>. The textbook’s 1 mV sits between those two means. Each of these connections fails less often than one terminal does, which several terminals per connection would explain [ours: a reading, not tested here]. The stairwell’s “beat late” is about a millisecond and a half. One number is still missing: the size of the response to a single packet, as a current. No source we read gives it, so it is not printed.</Prose>

<Prose>The lesson of the relay is that one spike, at one terminal, usually does nothing. A cell becomes dependable to its neighbours through numbers of terminals and numbers of spikes. That is the sender’s side. Now stand in the stairwell and listen.</Prose>

<H2>{"5. What one microphone hears"}</H2>

<Prose>One microphone hangs in the stairwell. It hears every buzzer in the building at once, the nearest loudest. An electrode in tissue is that microphone: each spike of each cell adds a small copy of that cell’s waveform to the electrode’s <strong>trace</strong>, smaller the further away the cell.</Prose>

<Prose>To put numbers on this we need three things that are not ours. A density: 300,000 cells per cubic millimetre, the value Henze and colleagues use for the cell layer of area CA1 of the rat hippocampus, citing an earlier count <Src id="henze">Henze and colleagues 2000</Src>, and the one Pedreira and colleagues build on <Src id="pedreira">Pedreira and colleagues 2012</Src>. A calibration: a spike of 60 µV at 50 µm. Henze and colleagues, recording single cells from inside and outside at once, found spikes larger than 60 µV only within about 50 µm of the cell body, and none that could be told from noise beyond about 140 µm <Src id="henze">Henze and colleagues 2000</Src>; taking 60 µV at exactly 50 µm as one point of a law is Pedreira and colleagues’ step, and ours [choice]. And a detector: a spike is detected when the trace dips below a threshold of λ = 6 times the trace’s median absolute deviation scaled to a standard deviation (the median absolute deviation divided by 0.6745), MAD for short <Src id="yger">Yger and colleagues 2018 use λ = 6</Src>, after the trace has been limited to the band from 300 to 6,000 Hz <Src id="buccino">a common default, as in Buccino and colleagues 2020</Src>.</Prose>

<Prose>The rest we choose. Spike size falls with distance <em>r</em> as a power law, A = 60 µV × (50 µm / <em>r</em>)<sup>α</sup>, with α = 2 [choice]. The law is stopped at 15 µm, so that no cell is louder than 667 µV [choice]. Without that stop, one of our test runs produced an “outside” spike of {(check.AB.largest / 1000).toFixed(1)} mV, which no longer deserves the word outside [ours]. Cells fire at 1.65 spikes a second on average [choice].</Prose>

<EarshotFigure />

<Prose>Two words for what the drawing shows. <strong>The audible set</strong> is the cells whose spike, after the band, clears the threshold. <strong>The listening radius</strong> is the distance at which a spike that the band does not shave just equals the threshold. Everything further out is not silent: it adds up to a restless floor we call <strong>the hash</strong>. So the floor a threshold stands on is made largely of neurons, not of the amplifier. In our simulation the hash is {exact.sigma_bg.toFixed(1)} µV r.m.s. before the band (r.m.s., root mean square: the square root of the average squared voltage, the trace’s typical size), worked out from the same law for all cells between 60 and 400 µm, and the amplifier adds 3 µV [ours, on choices]. What part of a real floor is not neurons belongs to <a href={noise}>Neural Recording Noise, Referencing, Grounding and Interference</a>.</Prose>

<Prose>The lab draws the law as a line, the threshold as a dashed line, and one cell as a dot that is filled when its spike clears the threshold. It gives the cell’s spike size outside, the ratio to the 100 mV inside, the listening radius and the number of cells a sphere of that radius holds at the density assumed. Inside 15 µm the law is stopped, so moving closer changes nothing.</Prose>

<MicrophoneLab />

<Prose>Over the {A.electrodes} simulated electrodes of our final runs, the threshold came to {uv(A.threshold.median)} µV after the band, the listening radius to {A.radius.median.toFixed(1)} µm, and the audible set to <strong>{A.median} cells in the median, from {A.min} to {A.max}</strong>, out of {Math.round(exact.cells60)} within 60 µm [ours]. Two further counts show that the audible set is not a wall. Of the audible cells’ own spikes, <strong>{pct(A.caught.median)}</strong> were detected. And <strong>{pct(A.outside.median)}</strong> of all detections belonged to cells <em>outside</em> the audible set, lifted over the threshold by the hash at the right moment [ours].</Prose>

<Prose>Here the source of our calibration has to be heard against us. Pedreira and colleagues make this same kind of estimate, find that the number of neurons expected near an electrode is “in the order of few hundred”, and set it against what recordings with single electrodes typically yield: “up to 6” <Src id="pedreira">Pedreira and colleagues 2012</Src>. Their point is that the arithmetic over-predicts. Henze and colleagues’ own count points the same way: in the cell layer of CA1, 60 µm thick, a cylinder of 140 µm radius round the electrode holds about 1,100 neurons, and one of 50 µm, where spikes exceeded 60 µV, about 120 to 140 <Src id="henze">Henze and colleagues 2000</Src>. Our {A.median} audible cells are what the model says; a handful is what recordings are reported to give; and this page does not close that gap.</Prose>

<H3>{"The band chooses who is audible"}</H3>

<Prose>The band is there to remove slow drifts under the spikes (<a href={systems}>Signals and Systems for Neuroengineering</a> has the why and the how; our band is applied with zero phase). But a filter that removes slow things also shaves a broad spike more than a narrow one. Our simulated waveforms run from narrow (0.30 ms from trough to peak) to broad (0.85 ms) [choice]. The band from 300 Hz keeps {pct(band(300).narrow)} of the narrow one’s depth and {pct(band(300).broad)} of the broad one’s [ours]. A shallower spike has a smaller listening radius, and tissue goes with the cube of the radius. So the broad cell is audible in <strong>{pct(band(300).loss2, 1)} less tissue</strong> than the narrow one at α = 2 [ours].</Prose>

<BandFigure />

<Prose>That {pct(band(300).loss2)} is the price of one corner, not a property of filters. Put the lower corner at 150 Hz and the loss is {pct(band(150).loss2, 1)}; at 500 Hz it is {pct(band(500).loss2, 1)} [ours]. With gentler slopes at the same 300 Hz it is {pct(exact.band_gentle, 1)} [ours]. In the simulated counts the bias shows only when many electrodes are pooled: broad cells were audible {num(A.broadOverNarrow, 2)} times as often as narrow ones ({A.broad[0]} of {A.broad[1].toLocaleString('en-US')} against {A.narrow[0]} of {A.narrow[1].toLocaleString('en-US')}), where the gains of those two groups predict {num(exact.band_groups, 2)} [ours]. What an engineer can do with this is choose the corner knowing its price. What the corner <em>buys</em> is not tested here: our simulation holds nothing below 300 Hz for the filter to remove, so in it a lower corner is free, which it would not be on a real electrode.</Prose>

<H3>{"Deeper: what one exponent all the way out would imply"}</H3>

<Prose>We took α = 2. Could it be 1? Add up the hash for each exponent, treating every cell out to some outer radius as firing independently:</Prose>

<Table caption="The hash, in µV r.m.s. before the band, from every cell between 60 µm and the outer radius [ours]" headings={['outer radius', 'α = 1', 'α = 2', 'α = 3']} rows={exact.floor.map(f => [`${f.r_out.toLocaleString('en-US')} µm`, f.level['1'].toFixed(1), f.level['2'].toFixed(1), f.level['3'].toFixed(1)])} />

<Prose>At α = 2 and 3 the sum settles: beyond a few hundred micrometres, more tissue adds almost nothing. At α = 1 it never settles; the floor grows with the square root of the outer radius, from {floor(140, '1')} µV at 140 µm to {floor(1600, '1')} µV at 1,600 µm, and passes the 60 µV spike that calibrated it. That does not show α = 1 is wrong for tissue. It rests on three choices: one exponent at every distance, every cell active, and no cancelling between a cell’s own currents. With a tenth of the cells active, α = 1 and 400 µm gives {exact.floor_tenth.toFixed(1)} µV, close to our α = 2 floor ({floor(400, '2')} µV at 400 µm). What the table does show is that a single power law needs both ends stated: a stop near the electrode, and a cut-off far from it.</Prose>

<H2>{"6. “That was flat 3”"}</H2>

<Prose>Everything so far was physics. The next step is a guess. The caretaker hears a buzz and says “that was flat 3”, from its loudness and its tone. On an electrode this guess is called <strong>spike sorting</strong>: detections are grouped by the shape of their waveform, and each group is called a <strong>unit</strong>. A unit is a group of detections that a sorter proposes came from one cell. It is a hypothesis about a sender, never a cell. The methods, and the measures of how good a unit is, belong to <a href={sorting}>Spike Sorting, Unit Quality, Drift and Ground-Truth Validation</a>; here is only why the word hypothesis is earned.</Prose>

<SortingFigure />

<Prose>The drawing runs the guess in three steps. In step 1 the trace dips below the threshold six times; the shapes under the dips say which cell really made each one. In step 2 a snippet is cut round each crossing and the snippets are laid over each other: cell A’s are deep and narrow, cell B’s and cell C’s shallower, broad and alike. In step 3 each snippet becomes a point, its depth across and its width up, and the sorter draws a group round each cloud. Unit 1 holds one cell. Unit 2 holds two, a merge, and nothing in the snippets alone says so.</Prose>

<Prose>In a simulation we can do what no recording allows: look up which cell really made each detection. Call the share of a unit’s detections that come from its commonest true cell the unit’s <strong>purity</strong> (the same idea as cluster purity in <a href={clusterEval}>Clustering Evaluation</a>, with the same warning: cut the detections into more groups and purity rises by itself). Our simulated sorter is deliberately plain: it takes each detection’s waveform, keeps 5 summary numbers, and groups them into 16 units per electrode by <a href={kmeans}>k-means</a> [choice; settings searched beforehand]. With about {A.median} audible cells per electrode it had a mean purity of {two(q16.meanPurity)}, and each audible cell was spread over {num(q16.split, 1)} units on average; with 8 units per electrode the figures are {two(q8.meanPurity)} and {num(q8.split, 1)} [ours]. A real sorter is better than this one. But these units are wrong in the two ways real units can be wrong, merged and split, and that is enough for the next point.</Prose>

<H3>{"A clean pause is not proof, until it is set against chance"}</H3>

<Prose>One check on a unit needs no ground truth. A single cell cannot fire twice within its dead time, so a unit from one cell should show no two detections closer than 2 ms. People often report the share of such short intervals, and call a unit clean if it is under 1%.</Prose>

<MergeEventFigure />

<Prose>In the drawing each cell keeps its distance: no two of cell 1’s spikes, and no two of cell 2’s, are closer than 2 ms. Merged into one unit, cell 1’s spike at 11 ms and cell 2’s at 12.2 ms sit 1.2 ms apart, the kind of interval the check counts.</Prose>

<Prose>In our simulation that test passes nearly everything. Among units whose purity was under .5, <strong>{pct(q8.under1Impure)}</strong> showed under 1% short intervals; among nearly pure units, {pct(q8.under1Pure)} did [ours, 8 units per electrode]. The reason is arithmetic. A unit with <em>R</em> detections a second would show short intervals in a share of about <em>R</em> × 1 ms of its intervals even if it were pure chance (our detector cannot see two detections under 1 ms apart, which leaves 1 ms of the 2). At 5 a second that is 0.5%. A slow unit passes a percentage test whoever its detections belong to.</Prose>

<Prose>The lab below takes a unit that draws a chosen share of its detections, its purity, from one cell and the rest equally from ten others. It shows three counts of short intervals: what chance would give at the unit’s rate, what this unit is expected to show, and what a single cell would show, which is none. It also gives the share of the unit’s intervals that are short, the number a percentage test looks at. With fewer than 5 expected by chance the recording is too short, or the unit too slow, for the count to say anything.</Prose>

<MergeLab />

<Prose>The repair is to count, not to take a share: set the short intervals observed against the number chance would give at the unit’s own rate, which is n × <em>R</em> × 1 ms for n detections. If the unit draws shares p<sub>1</sub>, p<sub>2</sub>, … of its detections from different cells, that ratio comes out near 1 − (p<sub>1</sub>² + p<sub>2</sub>² + …) [ours, for cells firing independently]. One cell gives 0; ten equal cells give {two(exact.merge[2].ratio)}; a unit of purity .9 gives about {two(exact.merge[3].ratio)}.</Prose>

<RefractoryFigure />

<Prose>The simulation agrees with the arithmetic. With 8 units per electrode, and taking only units for which chance would give 5 or more short intervals, the median ratio of impure units exceeded that of nearly pure ones by <strong>{two(q8.diff.median)}</strong> (<a href={intervals}>95% t interval</a> over the eight worlds {interval(q8.diff)}). Pooling all units, impure ones showed {range(q8.pooledImpure)} of the chance count and nearly pure ones {range(q8.pooledPure)} [ours]. So, set against the unit’s rate, the check does separate merged from single here.</Prose>

<Prose>And it has a blind region. Only {q8.enough} of {q8.units.toLocaleString('en-US')} units had 5 or more short intervals expected by chance in 200 seconds; for the rest, the count was too small to say anything either way. With 16 units per electrode it was {q16.enough} of {q16.units.toLocaleString('en-US')}, and there the same comparison decides nothing: its interval runs from {two(q16.diff.lo)} to {two(q16.diff.hi)} over {q16.worldsWithBoth} worlds. </Prose>

<Prose>The published form of this check is close to ours. With N detections in T seconds, a refractory period τ<sub>R</sub> and a span τ<sub>C</sub> in which the detector cannot see a second spike, the expected number of short intervals is r = 2(τ<sub>R</sub> − τ<sub>C</sub>) N² (1 − f) f / T, where f is the share of the unit’s detections that come from other spikes, independent of the cell’s own; one counts r and solves for f <Src id="hill">Hill, Mehta and Kleinfeld 2011</Src>. Their worked example: a unit at 10 detections a second over 1,000 s, with τ<sub>R</sub> = 3 ms and τ<sub>C</sub> = 1 ms, that shows 20 short intervals has f of about 0.05. Divide their r by the chance count N × R × (τ<sub>R</sub> − τ<sub>C</sub>) and the ratio is 2f(1 − f): for a unit of purity .9 that is {two(2 * 0.1 * 0.9)}, beside the {two(exact.merge[3].ratio)} of our formula, which also counts short intervals between two of the foreign spikes [ours]. Like ours, it assumes the foreign spikes fire independently of the cell.</Prose>

<H3>{"What published tests of sorters report"}</H3>

<Prose>Where a second electrode on the cell itself supplied the truth, one group reports error rates for its own sorter of 4.8% for large spikes in tissue outside the body (2.7% for a reference classifier), 15.2% for small spikes there (11.1%), and 67.8% for small spikes in the living animal (64.0%) <Src id="yger">Yger and colleagues 2018, who write that the higher the waveform, the lower the error rate</Src>. Six different sorters run on one recording found 2,031 units between them, of which all six agreed on 33 and at least two on 263 <Src id="buccino">Buccino and colleagues 2020</Src>. And on simulated data with up to 20 neurons near the electrode, sorters found 8 to 10 <Src id="pedreira">Pedreira and colleagues 2012</Src>.</Prose>

<Prose>So a unit is a hypothesis, tested best for large spikes. If the unit is a guess, what can be had without one?</Prose>

<H2>{"7. Several readings of the same trace"}</H2>

<Prose>The caretaker does not always need to name a flat. “How busy was the building?” needs no names. Here is the experiment behind this page’s answer; a reader in a hurry can go to section 8.</Prose>

<Prose>We need some question to put to the trace. Ours is a dial with eight settings, turned to a new setting for each one-second trial. Each simulated cell’s firing rate follows the dial: it is highest at the cell’s own preferred setting and lowest at the opposite one [choice]. This is borrowed from <a href={tuning}>Neural Population Coding &amp; Tuning Curves</a>, which owns the idea; here it is only a test bench. Each reading turns a trial’s trace into a few numbers, a plain linear fit learns on 100 trials to tell the dial’s position from them, and R² on 100 other trials is the score: 1 is perfect, 0 is no better than always guessing the average.</Prose>

<BenchFigure />

<Prose>Read the bench from the dial. Each trial turns it to a setting; each cell’s rate follows its curve on the right, highest at its own preferred setting, so at setting 3 the three cells fire at the three dotted heights. A reading turns the trial’s trace into numbers, the fit learns from the blue trials and is scored on the others.</Prose>

<Prose>The readings, each named for what it computes. The drawing takes the trace of section 6 and shows what the plain ones take from it:</Prose>

<ReadingsFigure />

<Table caption="What each reading takes from one second of one electrode’s trace" headings={['reading', 'what it computes', 'does it name senders?']} rows={[
  ['units', '16 numbers: detections in each of 16 groups, grouped by waveform shape', 'yes: each group is a guess at a sender'],
  ['depth split', '8 numbers: the same detections, grouped only by how deep the dip was', 'no shape used; depth stands in for distance'],
  ['depth bands', '6 numbers: dips counted in six fixed bands of depth, from 3.5 × MAD up; no grouping step at all', 'no'],
  ['the crossing count', '1 number: how often the trace dipped below one threshold', 'no'],
  ['the level', '1 number: the r.m.s. size of the trace; no event is detected', 'no'],
  ['random split (a control)', '16 numbers: the detections dealt into groups at random', 'no'],
  ['a limit, not a rival', 'the true spike counts of the audible cells, read from the simulation’s record', 'it is told the senders'],
]} />

<Prose>The crossing count and the level are the two <strong>no-sorting readings</strong> a builder would try first; the depth bands are the plain middle between one number and sorted units. Every setting of every reading except the random split, which as a control takes the units’ number of groups, was searched (the number of groups, the bands’ edges, the crossing threshold) on two separate worlds, 3001 and 3002, by one rule, before the eight final worlds were opened; the rule and every score along every list are printed with the programs. In the spread worlds the crossing count did best at 8 to 12 × MAD.</Prose>

<SweepFigure />

<Table caption="R² of the dial, eight simulated worlds, cells with preferences spread round the dial [ours]" headings={['reading', '16 electrodes: median', '16 electrodes: the eight worlds', '1 electrode: median', '1 electrode: the eight worlds']} rows={[
  ['limit: true counts of the audible cells', ...row16('limit_audible')],
  ['units', ...row16('units')],
  ['depth bands with the level', ...row16('bands+level')],
  ['depth bands', ...row16('bands')],
  ['depth split', ...row16('depth_split')],
  ['the level', ...row16('level')],
  ['the crossing count', ...row16('crossings')],
  ['random split', ...row16('random_split')],
]} />

<Prose><strong>With sixteen electrodes the plain readings nearly match the units.</strong> Units minus the depth bands with the level: a median of <strong>{two(LN['1'].diff.median)}</strong> over worlds, 95% t interval {interval(LN['1'].diff)}. We had said beforehand that it would be at most .06. The level alone, one number per electrode with no event detected, reaches {pct(LN['1b'].share.min)} to {pct(LN['1b'].share.max)} of the units’ score.</Prose>

<Prose>A share of a score near 1 flatters, so here is the same comparison two other ways. In what is left unexplained, the level leaves {LN['1b'].unexplained.min.toFixed(2)} to {LN['1b'].unexplained.max.toFixed(2)} times as much as the units, and the bands with the level {LN['1b'].bandsUnexplained.min.toFixed(2)} to {LN['1b'].bandsUnexplained.max.toFixed(2)} times. In electrodes, the level with sixteen scores what units score with about {num(LN['1b'].exchange.min, 0)} to {num(LN['1b'].exchange.max, 0)}. Part of the closing gap is also the ceiling: every reading that carries anything climbs towards 1 as columns are added.</Prose>

<Prose><strong>On one electrode, sorting pays.</strong> Units minus the level: <strong>{two(LN['2'].diff.median)}</strong> ({interval(LN['2'].diff)}), and units were ahead of the level on {LN['2'].ahead[0]} of {LN['2'].ahead[1]} single electrodes and ahead of the crossing count on {LN['2'].aheadCrossings[0]}. Against the best no-sorting reading the lead is smaller, {two(LN['2'].minusBest.median)} ({interval(LN['2'].minusBest)}), and units were ahead on {LN['2'].aheadBest[0]} of {LN['2'].aheadBest[1]}.</Prose>

<H3>{"How much of the units’ lead is shape?"}</H3>

<Prose>Units use the waveform’s shape. But a deeper dip mostly means a nearer cell, so depth alone already says something about <em>which</em> cell. The depth split tests how much: it keeps the same detections and throws the shape away.</Prose>

<Prose>We expected depth to carry nearly all of the units’ lead, and said beforehand that units would beat the depth split by at most .10 on one electrode. <strong>That expectation failed.</strong> The difference is {two(LN['3'].diff.median)} ({interval(LN['3'].diff)}). Taken as a share of the units’ lead over the level on one electrode, the depth split reaches about half and shape supplies the other half: the part depth does not reach is {two(LN['3'].shapeShare.median)} in the median and runs from {two(LN['3'].shapeShare.min)} to {two(LN['3'].shapeShare.max)} over the eight worlds. With sixteen electrodes units lead the depth split by {two(LN['3'].at16.median)}. This holds for units in their searched form, with 16 groups; with 8 groups the units’ lead over the depth split was smaller on the settings worlds. And our simulated waveforms differ from each other in one thing only, their width, so a real sorter has more shape to work with than ours had.</Prose>

<H3>{"Three kinds of neighbourhood"}</H3>

<Prose>One number per electrode adds every audible cell together. Whether that helps depends on whether the cells pull the same way. So we built three kinds of neighbourhood from the same cells, changing only their preferences [choice]: <strong>spread</strong>, as above; <strong>aligned</strong>, where every cell prefers the same setting, so the neighbourhood simply gets busier and quieter; and <strong>opposed</strong>, where each cell prefers that setting or its opposite, by the toss of a coin. Aligned and opposed cells can only report one axis of the dial, so all three are scored on that axis alone. Each kind had its settings searched on its own separate world.</Prose>

<NeighbourhoodsFigure />

<KindsFigure />

<Prose><strong>Where the neighbourhood moves together, one number wins.</strong> In the aligned worlds the level scored {two(al.level.median)} on a single electrode and units {two(al.units.median)}: the level ahead by {two(LN['4_aligned_level_minus_units'].median)} ({interval(LN['4_aligned_level_minus_units'])}, four worlds). The reason is in section 5: the level adds up every simulated cell in the sphere, audible or not, while units hear only the audible set. The depth bands with the level did better still, {two(al['bands+level'].median)}, ahead of units by {two(alBands.median)} (95% t interval {interval(alBands)}). The crossing count scored {two(al.crossings.median)} there, level with units ({sgn(alCross.median)}, {interval(alCross)}, not settled), and {two(LN['4a'].diff.median)} above its own score in the spread worlds (we had said at least .20). But note the condition. It does so only at its own threshold for that kind of neighbourhood, 3 × MAD, found on the separate aligned world (2 × MAD, the lowest we tried, scored {three(tie['2'] - tie['3'])} higher on the settings world, within our tie width of .005; the list was not widened below 2); at the spread worlds’ 10 × MAD it scored {two(check.alignedCrossAt10)} on that world. A crossing count at 3 × MAD is hardly counting spikes any more. It is measuring the wobble of the whole neighbourhood, much as the level does.</Prose>

<Prose><strong>The crossing count is at its worst in the ordinary, spread neighbourhood.</strong> We had expected the opposed worlds to be where counting fails, with cells cancelling each other. They are not the worse case: on one electrode the crossing count scored {two(opp.crossings.median)} in the opposed worlds and {two(spr.crossings.median)} in the spread ones, a difference of {two(LN['4b'].diff.median)} ({interval(LN['4b'].diff)}) where we had said the two would differ by less than .10. Some eighteen cells with preferences all round the dial cancel more thoroughly than cells on two sides, which never split evenly. In both, more electrodes repair much of it: with eight, the crossing count reaches {two(cosine['8'].spread.crossings.median)} (spread) and {two(cosine['8'].opposed.crossings.median)} (opposed), against units at {two(cosine['8'].spread.units.median)} and {two(cosine['8'].opposed.units.median)}. In the opposed worlds units stay clearly ahead of the level and the crossing count on one electrode ({two(opp.units.median)} against {two(opp.level.median)} and {two(opp.crossings.median)}), but the depth bands with the level are level with them ({two(opp['bands+level'].median)}; {sgn(oppBands.median)}, interval {interval(oppBands)}, not settled). One list was still improving when we stopped: the opposed worlds’ depth bands at eight electrodes did best with the most bands we tried. And one best value lay at the end of its list, inside our tie width: the aligned crossing count at 2 × MAD, above.</Prose>

<ReadingLab />

<Prose>The lab shows the same final numbers as the tables, nothing else: a bar ends at the median over the simulated worlds and each dot is one world, with a world that scored below 0 drawn at 0; the crossing count is taken at the threshold found best for that kind of neighbourhood and that number of electrodes on the separate settings worlds. The random split stays far below the units in the spread worlds, so the units’ groups carry real information and not merely more numbers to fit.</Prose>

<H2>{"8. Which picture, for which question"}</H2>

<Prose>Now the three questions can be answered.</Prose>

<Prose><strong>What travels?</strong> A time. The trigger is all-or-nothing, the waveform is the sender’s own and the same every time, and after each event there is a pause. Across a synapse even the time usually fails to arrive: at the measured mean, about one press in seven gets through a single terminal [source: <a href="#ref-holderith">Holderith and colleagues 2012</a>, for the mean; rat hippocampal slices at 24 °C].</Prose>

<Prose><strong>What does an electrode see?</strong> Not that event. It sees a sum over the neighbourhood, hundreds to thousands of times smaller than the event inside the cell, in which a model like ours makes about {A.median} cells audible, a published comparison says recordings yield far fewer, the band favours narrow spikes at a price set by its corner, and the floor is mostly other neurons.</Prose>

<Prose><strong>Which picture should an engineer build on?</strong> It depends on the question, and the simple readings win more often than the event picture suggests:</Prose>

<Table caption="What to try first; all scores are from our simulation and untested on recordings" headings={['the question', 'try first', 'what our simulation showed', 'what it cannot tell you']} rows={[
  ['Is this one cell audible at all?', 'the amplitude law, the threshold, the listening radius', `about ${A.median} audible cells per electrode (${A.min} to ${A.max}); a published comparison reports up to 6 found`, 'no sorter recovers a cell outside the audible set'],
  ['How busy is the neighbourhood, when it moves together?', 'the level: one number, no events', `one electrode, aligned worlds: level ${two(al.level.median)}, units ${two(al.units.median)}; bands with the level ${two(al['bands+level'].median)}; crossing count ${two(al.crossings.median)}, level with units`, 'which cell did what'],
  ['Which way, how much, over many electrodes?', 'depth bands with the level: no sorting', `16 electrodes: ${two(s16['bands+level'].median)} against ${two(s16.units.median)} for units, a gap of ${two(LN['1'].diff.median)}`, `anything about one cell; and it leaves about ${num(LN['1b'].bandsUnexplained.median, 1)} times the unexplained variance`],
  ['The same, on one electrode?', 'units', `units ${two(s1.units.median)}, bands with the level ${two(s1['bands+level'].median)}, level ${two(s1.level.median)}, crossing count ${two(s1.crossings.median)}; in the opposed worlds bands with the level ${two(opp['bands+level'].median)}, level with units at ${two(opp.units.median)}`, 'whether a unit is one cell'],
  ['What did this one cell do, to the millisecond?', 'a unit, with its error stated', 'about half of the units’ lead over the level on one electrode came from depth, half from shape', 'a published in-vivo test found small spikes mis-sorted about two times in three'],
  ['Is my unit one cell?', 'short intervals counted against chance at the unit’s rate', `impure units ${range(q8.pooledImpure)} of chance, nearly pure ${range(q8.pooledPure)}`, `nothing, when chance gives under 5: true of ${q8.units - q8.enough} of ${q8.units.toLocaleString('en-US')} units in 200 s`],
]} />

<Prose>The order of that table is the order to work in, in our simulation; none of it has been tested by us on recordings, and switching readings on a real system is a step that needs its own measurement. First ask whether the cell can be heard at all, which needs no sorter. Then try the level and the depth bands, which need no decisions to defend. Pay for units when the question names a cell, or when there is only one electrode, and then state what the unit cost: which cells were never audible, how the unit was checked, and for how many units the check had too little to go on.</Prose>

<Prose>One published study points the same way for one kind of question. Comparing sorted units with plain threshold crossings on the same recordings, its authors found the population-level results closely matched, and wrote that the unsorted reading is “not appropriate for scientific questions regarding individual neurons” <Src id="trautmann">Trautmann and colleagues 2019</Src>. That is their result on their recordings, not ours.</Prose>

<H2>{"The programs"}</H2>

<Prose>The simulation, in one file: the cells, the trace, the detector, every reading and the fit that scores them. Nothing in it reads a recording.</Prose>
<Program file="stairwell.py" />

<Prose>The exact arithmetic: the ratios, the listening radius, the hash, the band’s price, the relay and the merged unit.</Prose>
<Program file="exact.py" />
<Output file="exact.stdout.txt (parts 5 and 7)">{`5. THE BAND'S PRICE: tissue lost for the broadest waveform, against the narrowest  [ours]
     lower corner  kept, narrow  kept, broad  lost, alpha 2  lost, alpha 3
           150 Hz        0.9725       0.9071           9.9%           6.7%
           300 Hz        0.9399       0.7363          30.7%          21.7%
           500 Hz        0.8669       0.4940          57.0%          43.0%

7. A MERGED UNIT AND THE REFRACTORY CHECK  [ours]
   one cell                           observed / expected = 0.00
   two cells, equal shares            observed / expected = 0.50
   ten cells, equal shares            observed / expected = 0.90
   purity .9, the rest spread thin    observed / expected = 0.19`}</Output>

<Prose>How the settings were chosen, on worlds kept apart from the finals:</Prose>
<Program file="choose_settings.py" />

<Prose>The finals print the lines we wrote down beforehand and judge them. Two failed, and both are reported above where they belong:</Prose>
<Output file="finals.txt (the judged lines, shortened)">{`  1.  16 electrodes: units minus bands+level: +0.032 (95% t interval +0.019 to +0.043)
      median at most .06: HOLDS
  2.  one electrode: units minus level: +0.275 (95% t interval +0.252 to +0.330)
      median at least .20 and ahead on at least 90 %: HOLDS
  3.  one electrode: units minus depth split: +0.153 (95% t interval +0.116 to +0.182)
      median at most .10: FAILS
  4a. crossing count, one electrode, cosine axis: aligned minus spread: +0.818
      at least .20: HOLDS
  4b. the same: opposed minus spread: +0.176 (95% t interval +0.063 to +0.261)
      differ by less than .10: FAILS
  5.  refractory check at K = 8: impure minus nearly pure +0.603 (95% t interval +0.493 to +0.676)
      at least .40: HOLDS
  6.  audible cells per electrode, 128 electrodes: median 18.0, 9 to 26
      15 to 30 cells, at least 80 % caught, 10 to 25 % from outside: HOLDS`}</Output>

<Prose>Three things in these programs were wrong at first and are kept in view. A window centred on the threshold crossing attributed each detection to a true spike; for large, broad spikes the crossing comes so early that the true owner fell outside the window, and purity read less than half of its real value. The window now sits on the trough and is tested on a cell planted alone. With the integral of the 0.35 ms waveform in place of the hash’s own 0.6 ms one, the hash would be {exact.level_narrow_integral.toFixed(1)} µV; it is {exact.sigma_bg.toFixed(1)} µV, so the threshold here is {uv(A.threshold.median)} µV after the band, not the 182 µV the wrong waveform gave, and the edge of earshot in section 1 is about {edge} to 1, not 550 to 1 [ours, both re-derived with the hash’s own waveform]. And the law at first had no stop near the electrode.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>None of these is answered above, in a figure, a read-out, a program output or any state the labs can reach. Tasks 1, 5 and 7 have no single answer and were not run; the arithmetic of 2, 3, 4 and 6 was.</Prose>
<ol>
<li>A channel shows 20 crossings a second, and the cells around it are thought to fire about once a second. How many cells might you be hearing? Name two reasons the number could be too high and two it could be too low, each from a different section of this page.</li>
<li>Take the law of section 5 with α = 3 and a threshold of 400 µV. Give the listening radius and the number of cells inside it. Then say what happens to both if the threshold is raised to 3,000 µV, and which of the page’s choices decides it.</li>
<li>A unit shows 25 detections a second over a 4-minute recording, with 60 intervals under 2 ms (the detector cannot see intervals under 1 ms). Work out what chance would give and what the count says about the unit. Then do the same for a unit of 0.3 detections a second over 30 minutes with one short interval.</li>
<li>One connection has three terminals with release probabilities 0.05, 0.10 and 0.40, each pressed by every arriving spike. How many spikes are needed for a nine-in-ten chance that at least one packet is released? Then explain why the average of the three probabilities would have given a different answer for a connection with one terminal.</li>
<li>Suppose a cell is driven half as hard, and its spikes on your electrode come out a fifth smaller. Give two explanations that leave the trigger all-or-nothing, and one measurement that would separate them.</li>
<li><em>Break the program.</em> In <code>exact.py</code>, lower the upper corner of the band from 6,000 Hz to 1,200 Hz and leave the lower one at 300 Hz. Before running it, say which waveforms should lose more depth, and whether the broad spike could end up audible in as much tissue as the narrow one, or more. Then run it.</li>
<li><em>Carry over.</em> Suppose a device had to react to one named cell’s spikes within 5 ms. Using only what this page reports, list what would have to be true of the recording, and which published figure bears on whether the cell could be followed reliably. State what you would need to measure before believing it.</li>
</ol>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026, and on 29 December 2026 Henze, Jouhanneau, Markram, Allen and Stevens, and Hill and colleagues. Where only part of a text was read, that is said.</Prose>
<ul>
<li id="ref-gerstner">Gerstner, Kistler, Naud and Paninski, <a href="https://neuronaldynamics.epfl.ch/online/Ch1.S1.html"><em>Neuronal Dynamics</em></a>, free official edition, sections 1.1, 1.2 and 3.1: spike of about 100 mV lasting 1 to 2 ms; rest near −65 mV; threshold 20 to 30 mV above rest; about 1 mV per input and 20 to 50 inputs; time courses of the synaptic conductances. Textbook values. It gives no transmission delay and no size of a single packet’s response.</li>
<li id="ref-howarth">Howarth, Gleeson and Attwell (2012), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3390818/">Updated energy budgets for neural computation in the neocortex and cerebellum</a>, <em>J Cereb Blood Flow Metab</em>. Abstract and the relevant results read. A calculated budget at an assumed 4 Hz.</li>
<li id="ref-holderith">Holderith and colleagues (2012), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3386897/">Release probability of hippocampal glutamatergic terminals scales with the size of the active zone</a>, <em>Nat Neurosci</em>. Results and methods passages read: mean 0.14 ± 0.14, range 0 to 0.53, 43 spines, rats 14 to 17 days old, 24 °C.</li>
<li id="ref-allen">Allen and Stevens (1994), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC45023/">An evaluation of causes for unreliability of synaptic transmission</a>, <em>PNAS</em>. Abstract and the scanned page 10382, read as an image: at synapses from CA3 onto CA1 in hippocampal slices, failures usually exceed half of the arriving spikes; release by chance, not failed conduction and not the low temperature, explains them; reliability in the living animal was not tested.</li>
<li id="ref-jouhanneau">Jouhanneau, Kremkow, Dorrn and Poulet (2015), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4688033/">In vivo monosynaptic excitatory transmission between layer 2 cortical pyramidal neurons</a>, <em>Cell Reports</em>. Results and methods, read in full: pairs of layer 2 pyramidal cells in the barrel cortex of anaesthetised mice 18 to 30 days old, body temperature kept at 37 °C; latency 1.47 ± 0.14 ms, amplitude 0.43 ± 0.07 mV (means ± SEM, 59 connections), 76.3% under 0.5 mV, failure rate 21.91%; time to peak 6.66 ± 0.31 ms and decay time, from 80 % to 20 % of the peak, 16.22 ± 1.24 ms. The latency is measured from the spike in the sending cell to the start of the response. No current of a single packet is given.</li>
<li id="ref-markram">Markram, Lübke, Frotscher, Roth and Sakmann (1997), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1159394/">Physiology and anatomy of synaptic connections between thick tufted pyramidal neurones in the developing rat neocortex</a>, <em>J Physiol</em>. Abstract, and the scanned page 410 for the methods, read as an image: slices of somatosensory cortex of rats 14 to 16 days old, recorded at 32 to 34 °C (the abstract’s printed “32-24” is a typo, as page 410 shows); latency 1.7 ± 0.9 ms, response 1.3 ± 1.1 mV, failures 0 to 73% (mean 14%), 4 to 8 contacts per connection (mean 5.5 ± 1.1, 19 connections).</li>
<li id="ref-henze">Henze, Borhegyi, Csicsvari, Mamiya, Harris and Buzsáki (2000), <a href="https://journals.physiology.org/doi/full/10.1152/jn.2000.84.1.390">Intracellular features predicted by extracellular recordings in the hippocampus in vivo</a>, <em>J Neurophysiol</em>, the publisher’s free full text. Results and discussion: cells of CA1 recorded from inside and with a tetrode at once, in anaesthetised rats; spikes above 60 µV only within about 50 µm of the cell body, none distinguishable from noise beyond about 140 µm; with 300,000 neurons per cubic millimetre (an earlier count they cite) and a layer 60 µm thick, about 1,100 neurons within 140 µm and 120 to 140 within 50 µm.</li>
<li id="ref-pedreira">Pedreira, Martinez, Ison and Quian Quiroga (2012), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3657693/">How many neurons can we see with current spike sorting algorithms?</a>, <em>J Neurosci Methods</em>. First 100,000 characters read. The density is quoted there from Henze and colleagues; 60 µV at 50 µm is the calibration of their simulation.</li>
<li id="ref-hill">Hill, Mehta and Kleinfeld (2011), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3123734/">Quality metrics to accompany spike sorting of extracellular signals</a>, <em>J Neurosci</em>. The section on quality metrics, read in full: the expected number of refractory violations r = 2(τR − τC)N²(1 − f)f/T for a share f of independent foreign spikes, and the worked example (10 Hz, τR 3 ms, τC 1 ms, 1,000 s, 20 violations, f about 0.05).</li>
<li id="ref-buccino">Buccino and colleagues (2020), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7704107/">SpikeInterface, a unified framework for spike sorting</a>, <em>eLife</em>. First 100,000 characters read.</li>
<li id="ref-yger">Yger and colleagues (2018), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5897014/">A spike sorting toolbox for up to thousands of electrodes validated with ground truth recordings in vitro and in vivo</a>, <em>eLife</em>. First 100,000 characters read, twice.</li>
<li id="ref-trautmann">Trautmann and colleagues (2019), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7002296/">Accurate estimation of neural population dynamics without spike sorting</a>, <em>Neuron</em>. First 100,000 characters read.</li>
<li id="ref-kuang">Kuang and colleagues (2022), <a href="https://www.frontiersin.org/journals/molecular-neuroscience/articles/10.3389/fnmol.2022.871974/full">Genetic deficiency of p53 leads to structural, functional, and synaptic deficits in primary somatosensory cortical neurons of adult mice</a>, <em>Frontiers in Molecular Neuroscience</em>, as read for <a href={opening}>Neural Engineering</a>: spike amplitude from threshold of 17 regular-spiking cells of wild-type mice, in slices.</li>
<li id="ref-okun">Okun, Lak, Carandini and Harris (2016), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0151180">Long term recordings with immobile silicon probes in the mouse cortex</a>, <em>PLOS ONE</em>, as read for <a href={opening}>Neural Engineering</a>: peak-to-peak spike amplitude 116 µV, 64 units, two mice.</li>
<li>No source we read gives the response to a single packet as a current, so none is printed.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'finals.txt'}>the finals in full</a>, <a href={files + 'settings.stdout.txt'}>every score of the settings search</a> and <a href={files + 'data-provenance.md'}>where each number comes from</a>.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what travels (a time, set off by an all-or-nothing trigger, wearing the sender’s own waveform) and what does not; give the inside-to-outside ratio as a range with the place of the electrode attached; explain why one terminal passes about one spike in seven and why that is no fact about a connection; work out a listening radius and say what the audible set and the hash are; state the price of a filter’s lower corner; and test a unit by counting short intervals against chance, knowing when the count is too small to speak.</Prose>
<Prose>And you can name the plain readings and where each stands in our simulation: with sixteen electrodes the depth bands with the level trail sorted units by {two(LN['1'].diff.median)} ({two(s16['bands+level'].median)} against {two(s16.units.median)}); on one electrode units lead clearly ({two(s1.units.median)} against {two(s1['bands+level'].median)} for the bands with the level, {two(s1.level.median)} for the level and {two(s1.crossings.median)} for the crossing count); and where a neighbourhood moves together the level alone beats units on one electrode ({two(al.level.median)} against {two(al.units.median)}), and there the depth bands with the level do better still ({two(al['bands+level'].median)}) while the crossing count is level with units ({two(al.crossings.median)}).</Prose>
<Prose>In one line: build on the event when the question names a cell, and on the trace when it does not.</Prose>
<Prose>Lessons that continue from here: <a href={cellBiology}>Neural Cell Biology</a> for myelin and the tissue’s total power; <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a> for conduction speed; <a href={plasticity}>Plasticity, Sensory Systems &amp; Motor Systems</a> for how a change is stated and measured; <a href={membrane}>Membrane Biophysics</a> and <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> for the resting balance and the waveform; <a href={systems}>Signals and Systems for Neuroengineering</a> for the band and for a relay whose chance falls with use; <a href={trains}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> for the statistics of trains and the slow signal under the spike band; and <a href={sorting}>Spike Sorting, Unit Quality, Drift and Ground-Truth Validation</a> for the methods this page only judged from outside.</Prose>
</section>
</div>,
};
