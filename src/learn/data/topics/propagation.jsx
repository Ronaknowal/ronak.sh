import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { AnatomyFigure, CompartmentFigure, HeatFigure, MeasureFigure, ModelFigure, StadiumFigure, TeasedFigure, ThicknessFigure, TravelFigure } from '../../components/lesson-labs/propagation-reading-flow/PropSchematics.jsx';
import { DiameterFigure, LoadsPerMmFigure, MapsFigure, MarginPlot, MEMBRANES, PassiveFigure, SafetyFigure, SpacingFigure, StretchFigure, TemperatureFigure, ThinFigure, WuFigure } from '../../components/lesson-labs/propagation-reading-flow/PropPlots.jsx';
import { FibreLab, ThinLab } from '../../components/lesson-labs/propagation-reading-flow/PropLabs.jsx';
import { Table } from '../../components/lesson-labs/propagation-reading-flow/PropShared.jsx';
import { e1, e2, e3, e3fine, e3unbalanced, maps, margins, ratio, thin, thinShort, thinWarm, wu } from '../propagation-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/propagation/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), cable = topic('cable-theory-and-multicompartment-neuron-models'), signalling = topic('neurons-synapses-neural-signaling'), membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance'), repair = topic('neural-development-injury-and-repair-as-engineering-constraints'), stimulation = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits'), simflow = topic('brian2-nengo-neural-simulation-workflows'), anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways');

/* Every computed number is read from propagation-results.js and rounded once, here.
 * A bound ("at most", "at least", "below") is rounded outward, never towards the claim. */
const f = (v, d = 1) => v.toFixed(d).replace('-', '−');
const up = (v, d = 3) => (Math.ceil(v * 10 ** d - 1e-9) / 10 ** d).toFixed(d);
const down = (v, d = 3) => (Math.floor(v * 10 ** d + 1e-9) / 10 ** d).toFixed(d);

const conducting = e3.filter(r => r.max_slope !== null);
const isKin = r => /potassium|fast-sodium/.test(r.cell.name);
const fresh = conducting.filter(r => !isKin(r)), kin = conducting.filter(isKin);
const steep = conducting.reduce((a, r) => (r.max_slope > a.max_slope ? r : a));
const maxFresh = Math.max(...fresh.map(r => r.max_slope)), maxKin = Math.max(...kin.map(r => r.max_slope));
const minSlope = Math.min(...conducting.map(r => r.max_slope));
const dead = e3.filter(r => r.max_slope === null);
const fineChange = Math.max(...e3fine.rows.map(r => r.largest_slope_change));
const unbal = Math.min(...e3unbalanced.filter(r => /potassium/.test(r.name)).map(r => r.max_slope));
const rowsBy = (c, d) => [2, 5, 20].map(l => e3.find(r => r.cell.name === `${c} C, channels x${d}, load x${l}`));
const outward = [12, 28].flatMap(c => [5, 15, 50].map(d => { const rs = rowsBy(c, d); const b = rs.map(r => r.best_spacing_um); return { c, d, b, ok: b.every(x => x !== null) && b[0] < b[1] && b[1] < b[2] }; }));
const outwardFail = outward.filter(o => !o.ok);
const mr = L => maps.rows.find(r => r.L === L);
const i50 = e3[0].spacings_um.indexOf(50), i1131 = e3[0].spacings_um.indexOf(1131);
const hopTimes = conducting.filter(r => r.v[i50] !== null && r.v[i1131] !== null).map(r => (1131 / r.v[i1131]) / (50 / r.v[i50]));
const firstEdge = conducting.filter(r => r.slopes[0] === r.max_slope).length;
const ratioAll = ratio.flatMap(r => r.ratio.map(x => x.ratio));
const W = wu, wuMin = W.smallest, wu20 = W.rows.filter(r => r.celsius === 20);
const ceil = L => Math.sqrt(329 / L);
const m20 = margins.filter(r => r.celsius === 20), m37 = margins.filter(r => r.celsius === 37);
const SP = [100, 200, 329, 658, 1316, 2000];
const rat = load => ratio.find(r => r.load === load).ratio;
const th = (L, load) => thin.find(r => r.L === L && r.load === load);
const block329 = [1, 3, 10].map(l => th(329, l).block_share), block658 = [1, 3, 10].map(l => th(658, l).block_share);
const shortHelps = thinShort.every(r => r.block_share_short_before < r.block_share);
const warm = s => thinWarm.find(r => r.share === s).warmest_conducting_C;
const d500 = e1.diam['18.5'].find(r => r.D_um === 500).v;
const lastHot = e1.temp.filter(r => r.v !== null).slice(-1)[0], firstCold = e1.temp.find(r => r.v === null);
const vmax = Math.max(...e1.temp.filter(r => r.v !== null).map(r => r.v));
const stepD = e1.steps.map(r => r.v);
const PER = 'in our fibres: identical nodes with squid-type kinetics (and the two variants below), one cable, compact myelin, no space under the sheath';

const lessonDefinition = {
  title: 'Action Potential Propagation and Myelinated Axon Conduction',
  readTime: '~55 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="prop-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Hodgkin-Huxley & Leaky Integrate-and-Fire Models (gates, threshold, the squid membrane), Cable Theory and Multicompartment Neuron Models (the length constant and the ladder of compartments) and Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier (nodes, internodes, the sheath ratio and the time per hop). The page uses logarithmic axes and one rescaling argument; each is explained where it first appears.">Learn how a spike travels by being rebuilt, why speed goes with the square root of a bare axon's diameter and with the diameter of a wrapped one, why short internodes conduct slowly and by how much at most, how safe conduction is, and what thinning the sheath of one internode does.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8 without the parts marked “Deeper”.</Prose>

<Prose>In a mouse whose wrapping cells stay short, the nerve of the thigh muscle at 3 weeks of age had nodes only 328.7 ± 2.4 µm apart and conducted at 8.5 ± 0.5 m/s. The paper reports this as “a &gt;50% reduction in conduction velocity in the mutant”, “at a time when g ratios and axon diameters were normal”; by 16 weeks the internodes had grown to 479 µm and the speed was “indistinguishable from controls” <Src id="wu">Wu and colleagues 2012, measured; ± is the standard error of the mean; the temperature is not stated in the text</Src>. A second mouse line, lacking the same protein entirely, had internodes shorter still, 302.7 µm, and was not slower: 12.6 ± 1.1 m/s, “p = not significant” against the first; that line also has “extensive demyelination”, in the paper's words.</Prose>

<Prose><a href={glia}>Neural Cell Biology</a> left a question here. Its simple fibre model, with each node a switch that takes 2.125 µs, made the shorter spacing <em>faster</em> unless much capacitance was piled onto each node, and no version came near a halving. So: <strong>why do short internodes conduct slowly, and how much can short spacing alone cost?</strong> To answer, this page first builds a spike that travels, on a bare axon and then on a wrapped one, with nodes made of Hodgkin-Huxley membrane instead of switches.</Prose>

<Prose><strong>Nothing on this page is a claim about any patient, disease or device.</strong> The page marks where each number comes from, naming the paper at the mark with a link to its entry under Technical references: <strong>[source: …, measured]</strong> a paper measured it, with its conditions; <strong>[source: …, model]</strong> another group's simulation gave it or used it as a setting; <strong>[choice]</strong> we picked it; <strong>[ours]</strong> our own arithmetic or simulation. We measured nothing. Every speed is given with the temperature it was simulated at. Our nodes have the squid membrane's kinetics (the gates of <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a>), sped up by the gate-rate factor, which multiplies every gate rate by 3 for each 10 °C above 6.3 °C: a stand-in for mammalian nodes, not a model of them.</Prose>

<Prose>In brief, from our simulations. A spike on a bare axon is rebuilt by each patch of membrane in turn; its speed grows as the square root of the diameter. Wrapping cuts the charge each millimetre needs about a hundredfold, and the speed then grows in proportion to the diameter; at one instant the spike covers about {f(mr(329).active_median, 0)} nodes at 329 µm spacing, not one. Short internodes are slow because every node brings membrane that must be charged and more nodes per millimetre bring more of it. <strong>How much slower has a ceiling</strong>, {PER}: halving the spacing never cost more than a factor √2 in speed (the steepest slope of log speed against log spacing was {up(steep.max_slope)} over {conducting.length} fibres, against the ceiling's 0.5). Two simple rules fail beside it: “a hop takes a fixed time” (speed in proportion to spacing) is far too steep, and “spacing hardly matters” holds only near the best spacing. For the mouse above, spacing alone could halve the speed only if the normal nerves' spacing were at least 1,316 µm, four times the mutant's. Read by eye from the paper's figure, the normal spacing at 3 weeks was about 455 µm, far short of that, so something besides spacing differed in the young mutants, and this page does not say what. Short internodes are also the safer ones, and a single internode keeps conducting until its sheath is thinned to about 1 to 3 % of normal.</Prose>

<H2>{"1. A world: the crowd wave"}</H2>

<Prose>A crowd wave runs round a stadium. Each spectator stands up when enough neighbours on one side are standing, stays up a moment, sits, and will not stand again for a few seconds. No one carries the wave; it is rebuilt by every person, and because those who just sat will not stand, it never runs backwards. In the full stand at the top of the drawing every seat is filled and the wave passes person to person.</Prose>

<StadiumFigure />

<Prose>The upper tier at the bottom of the drawing is different: blocks of seats are left empty, with a small group between each two blocks. A group watches the group before it across the empty block. Seeing across a block takes no time; a group takes time to get to its feet, and a big group, with people standing in the aisles beside it, takes longer. Make the blocks too wide and the next group never notices: the wave stops. Make them very narrow and there are many groups to rise per lap, so the lap is slower, though, as section 5 shows, not in proportion. A patch of fog over one empty block dims the view across it. In what follows, the full stand is a bare axon, an empty block an internode, a group a node, the people in the aisles the node load, and the fog a thinned sheath. All numbers in the stadium are invented, and it stops where seeing stops: a view across a block is instant and costs nothing, while current crossing an internode also has to charge it.</Prose>

<H2>{"2. A pulse that fades, and a spike that does not"}</H2>

<Prose><a href={cable}>Cable Theory and Multicompartment Neuron Models</a> built the axon as a ladder: patches of membrane, each a capacitor and a leak, joined through the cytoplasm. Give one end of such a cable a brief pulse with no voltage-gated channels in it, and the pulse spreads and fades. The drawing shows the highest voltage the pulse reaches along an axon 2 µm thick, as a share of the highest at the start [ours]. One length constant, <M>{"\\lambda_m"}</M> = {f(e1.passive.lambda_um, 0)} µm for this axon with the squid membrane's leak, is marked; at five length constants nothing is left (a share of {f(e1.passive.at_5_lambda, 5)}).</Prose>

<PassiveFigure />

<Prose>To travel, the signal has to be rebuilt as it goes. Put the membrane of the Hodgkin-Huxley lesson into every rung. The drawing below is one rung: the inside of the axon along the top, joined through the resistance <M>{"R_a"}</M> to the slices before and after; down to the outside run the membrane's capacitance <M>{"C_m"}</M>, a sodium branch with its battery at +50 mV, a potassium branch with its battery at −77 mV, and the leak. When current arriving along the core charges <M>{"C_m"}</M> far enough, the sodium conductance opens and sodium flows in (the amber arrow), which charges the membrane further; later potassium flows out (the blue arrow) and brings it back.</Prose>

<CompartmentFigure />

<Prose>Now the travelling spike. In the drawing below the voltage along the axon at one instant is the bump above the tube. At its front sodium flows in. That inward current does not stay where it entered: inside the axon it flows forward to the resting membrane ahead, out through that membrane and back outside, the <strong>local current loop</strong>. It charges the membrane ahead towards the firing level, and that patch fires next. Behind the peak potassium flows out, and further back the membrane is refractory, which is why the spike runs one way. The spike is not charge sliding along a wire: each patch makes its own spike from its own channels.</Prose>

<TravelFigure lengthMm={e1.map.length_mm} durationMs={e1.map.duration_ms} speed={e1.map.v} />

<Prose>How long is it? On our axon 2 µm thick at 18.5 °C the spike travels at {f(e1.map.v, 3)} m/s and stays above −20 mV for {f(e1.map.duration_ms, 3)} ms at one place, so at one instant the part above −20 mV spans {f(e1.map.length_mm, 2)} mm, about {f(e1.map.length_mm * 1000 / e1.passive.lambda_um, 1)} length constants of this axon [ours].</Prose>

<H2>{"3. How fast: measuring a speed, and the square root of the diameter"}</H2>

<Prose>A speed is measured by timing the spike at two places. The drawing shows how our program does it: a stimulus at one end, two measuring points at a quarter and three quarters of the fibre, the moment the voltage at each crosses −20 mV (found between two time steps by a straight line), and the distance divided by the difference in time. A micrometre per millisecond is a millimetre per second, so dividing by 1,000 gives metres per second.</Prose>

<MeasureFigure />

<Prose>Why would a thicker axon be faster? In a thicker axon the cytoplasm's resistance per millimetre falls with the square of the diameter, while the membrane per millimetre, and with it the charge to be moved, grows only with the diameter. The length constant grows as √D, as the cable lesson showed, and the membrane's time constant does not change. So a disturbance reaches √D times farther in the same time, and a spike that rebuilds itself over that reach goes √D times faster. The drawing puts two axons side by side.</Prose>

<ThicknessFigure />

<details className="prop-deeper-block"><summary>Deeper: why the square root is exact in the model</summary>
<Prose>Write the current balance per unit area of membrane: <M>{"C_m\\,\\partial V/\\partial t = \\frac{D}{4R_{cyt}}\\,\\partial^2 V/\\partial x^2 - i_{ion}(V,\\text{gates})"}</M>. Diameter appears only in front of the second derivative. Measure distance in units that grow as √D and the equation is the same for every D, so its travelling solution is the same too, and the speed in metres per second grows as √D. Conditions: the same membrane per area and the same cytoplasm at every size; the space outside a perfect conductor; the grid scaled with √D (ours is).</Prose>
</details>

<Prose>Our program, with the squid membrane at its own density and a cytoplasm of 35.4 Ω·cm, NEURON's default <Src id="neuron">NEURON 9.0.1 documentation</Src>, which we chose to use, gives speed ÷ √D = {f(e1.diam['6.3'][0].v_per_root, 5)} m/s per √µm at 6.3 °C and {f(e1.diam['18.5'][0].v_per_root, 5)} at 18.5 °C, the same to all printed digits from 0.5 to 500 µm [ours]. That is a check that the program does what the equation says, not evidence about axons. At 500 µm and 18.5 °C it is {f(d500, 2)} m/s. Halving the grid moved this by less than 0.2 %; halving the time step moved it more ({stepD.slice(3).map(v => f(v, 3)).join(', ')} m/s at dt 0.005, 0.0025 and 0.00125 ms), so speeds on this page carry about 1 % of time-step error and are printed to two or three figures.</Prose>

<Prose>Temperature works on the gates. Warming speeds every opening and closing by the gate-rate factor: Hodgkin and Huxley give their rates “appropriate to a temperature of 6.3 °C” and say that for other temperatures “they must be scaled with a Q10 of 3” <Src id="hh">Hodgkin and Huxley 1952, p. 519; squid</Src>. Applying that factor at every temperature, far from where they measured, is our [choice]. At first that makes the spike faster. Then it fails, and the drawing shows why: the gates now also close so quickly that the spike at one patch is over before the next patch has charged to its firing level.</Prose>

<HeatFigure />

<Prose>On the 500 µm axon the speed rises from {f(e1.temp[0].v, 1)} m/s at 6.3 °C to a highest {f(vmax, 1)} m/s, falls a little, and from {f(firstCold.celsius, 1)} °C no spike reaches the far end (the last that did was at {f(lastHot.celsius, 1)} °C) [ours, squid membrane].</Prose>

<TemperatureFigure />

<H2>{"4. Wrapping: nodes, internodes and the sheath"}</H2>

<Prose>A giant axon is one way to be fast. Wrapping is the other. The drawing shows a wrapped axon in schematic form. A wrapping cell coils many turns of its own membrane around one stretch of axon, the internode, and leaves a short bare gap, the node, before the next; the cell's nucleus sits outside the turns, in a thin layer of its own cytoplasm (drawn on the right-hand internode). Beside each node the turns of the sheath end in loops against the axon, the paranode. The distance from node to node is the spacing L; the sheath ratio is the axon's diameter <M>{"D_a"}</M> over the outer diameter <M>{"D"}</M>. The numbers on it are those of the mouse above: axon 2.6 µm and sheath ratio 0.62 <Src id="wu">Wu and colleagues 2012, measured: axons 2.65 and 2.55 µm, sheath ratios 0.61 and 0.64 in the two groups</Src>.</Prose>

<AnatomyFigure axon={2.6} ratio={0.62} membranes={MEMBRANES} />

<Prose>The sheath is about 0.8 µm thick. With one turn every 15.6 nm and two membranes per turn, about {f(MEMBRANES, 0)} membranes stand in series across it, so its capacitance per area is that of one membrane divided by {f(MEMBRANES, 0)}. The next drawing is the fibre as our program builds it. A node is one compartment 1 µm long carrying channels, with <M>{"C_m"}</M> = 1.0 µF/cm² (the squid membrane's value) and squid channels at 25 times the squid density. Beside it is the <strong>node load</strong>: extra capacitance with no channels, in multiples of the bare node (×1 is a bare node). It stands for membrane near the node, such as the paranode's, that must be charged as well; how much there is in a real node nobody has measured for us, which is why the page varies it. Each internode is cut into 10 passive segments whose membrane is the sheath: 0.9 µF/cm² and a leak of 1.0 mS/cm² per sheath membrane, each divided by {f(MEMBRANES, 0)}. The cytoplasm is 70 Ω·cm. These fibre values are the settings of a published mammalian model, which we chose to copy: one turn every 15.6 nm, 0.9 µF/cm² and 1.0 mS/cm² per myelin membrane, a cytoplasm of 70 Ω·cm, and a nodal sodium conductance of 3,000 mS/cm², which is what ×25 gives <Src id="arancibia">Arancibia-Cárcamo and colleagues 2017, Table 1 and Methods; model settings, not measurements</Src>. The node's 1.0 µF/cm², the squid channels and the node load are ours [choice], and no result of that paper is quoted from them. The stimulus goes into the first three nodes; the speed is timed at the nodes a quarter and three quarters along a fibre at least 12 mm long.</Prose>

<ModelFigure membranes={MEMBRANES} />

<Prose>The first thing the program shows is that the spike is not a hop from one node to the next. <a href={glia}>Neural Cell Biology</a>’s time per hop is still a fair bookkeeping number, spacing divided by speed; what it is not is the time one node takes to fire the next, because many nodes are firing at once. The drawing is the wrapped fibre at one instant, spacing 329 µm, 20 °C, node load ×3: each node is a mark at its voltage. A whole row of nodes stands above −20 mV at once, each driving current forward inside the axon to the nodes ahead. Over the run the median count is {f(mr(329).active_median, 0)} nodes at 329 µm, {f(mr(100).active_median, 0)} at 100 µm and {f(mr(1316).active_median, 0)} at 1,316 µm [ours]. The two space-time maps below it are drawn on their own axes, so read their speeds from the numbers: on the bare axon (top) the bright band crosses about 3.8 mm in about 3 ms; on the wrapped fibre (bottom) it crosses about 9 mm in about 1 ms, and at every moment it covers many node columns at once.</Prose>

<StretchFigure />
<MapsFigure />

<Prose>Thickness now works differently. Scale a wrapped fibre in every length (axon, spacing 127 × the axon, the same sheath ratio) and the speed grows in proportion to the diameter: the slope on logarithmic axes is {f(e2.exp_wrapped, 3)}, against {f(e2.exp_bare, 3)} for a bare axon with the same channels per area, at 20 °C [ours]. The wrapped fibre is the faster at every diameter we ran, from 0.25 µm ({f(e2.rows[0].wrapped, 2)} against {f(e2.rows[0].bare, 2)} m/s) to 20 µm ({f(e2.rows[6].wrapped, 1)} against {f(e2.rows[6].bare, 1)} m/s); the diameter below which wrapping stops paying lies under our smallest, so we cannot give it. A published model reports the same two laws in words: for myelinated axons “the relationship between velocity and fibre diameter is nearly linear”, and “in unmyelinated axons, the propagation speed increases approximately with the square root of the axon diameter” <Src id="schmidt">Schmidt and Knösche 2019, model</Src>. For measured nerves the proportion is usually put at roughly 6 m/s per µm of fibre diameter, a scale factor that “does vary” <Src id="scurfield">Scurfield and Latimer 2018, summarising others</Src>; our fibres, with squid-type nodes at 20 °C, are not tuned to match it.</Prose>

<DiameterFigure />

<H2>{"5. Why short internodes are slow, and by how much at most"}</H2>

<Prose>Back to the mouse. Shorten the spacing and two things change per millimetre of fibre: there are more nodes, each with its channels and its load, while the sheath per millimetre stays the same. The core carries the same current as before. The drawing shows two fibres over one millimetre, 329 and 658 µm spacing, and below each a bar for the capacitance per millimetre: the sheath's part (lavender) is equal, the nodes' part (cyan, load ×3) doubles when the spacing halves.</Prose>

<LoadsPerMmFigure />

<Prose>That is the whole mechanism: <strong>each node is a load that must be charged before it fires, and short spacing puts more of them on every millimetre.</strong> Where the nodes' part is small, extra nodes cost little; where it dominates, the fibre behaves more and more like a bare axon made of node membrane. The lower half of the drawing is the step that turns this into a number: the nodes spread into an even band, then everything multiplied by L. Spread the nodes evenly along the millimetre (they are close enough for that when many fire at once, as section 4 showed). Then the capacitance per millimetre is <M>{"c_s + C_n/L"}</M> and the channels per millimetre go as <M>{"1/L"}</M>, where <M>{"c_s"}</M> is the sheath's capacitance per length and <M>{"C_n"}</M> one node's capacitance with its load.</Prose>

<details className="prop-deeper-block"><summary>Deeper: the square-root ceiling</summary>
<Prose>With the nodes spread out, the current balance per length is <M>{"(c_s + C_n/L)\\,\\partial V/\\partial t = \\frac{1}{R_a}\\,\\partial^2 V/\\partial x^2 - i_n/L"}</M>, where <M>{"i_n"}</M> is one node's channel current. Multiply by L: <M>{"(c_s L + C_n)\\,\\partial V/\\partial t = \\frac{L}{R_a}\\,\\partial^2 V/\\partial x^2 - i_n"}</M>. If c_s were zero, L would appear only in front of the second derivative, exactly as D did in section 3, and the speed would grow as √L. The sheath's term <M>{"c_s L"}</M> is extra capacitance with no channels, larger the longer the spacing, and extra capacitance for the same channels never speeds a spike. So speed grows at most as √L: on logarithmic axes the slope of speed against spacing is at most ½, approaching ½ when the nodes dominate. The sheath's leak per length enters the same way (as <M>{"g_s L"}</M>, extra conductance with no channels) and can only lower the slope further. Conditions: identical nodes; the same channels per node; nodes close enough that several fire together. At long spacing that last condition fails, and a node that fires very quickly could in principle make the slope steeper; that is what the simulation below tests.</Prose>
</details>

<Equation>{"\\frac{v(L)}{v(2L)} \\;\\ge\\; \\frac{1}{\\sqrt 2} \\approx 0.707 \\qquad\\text{(the square-root ceiling)}"}</Equation>

<Prose>We call this <strong>the square-root ceiling</strong>: halving the spacing can cost at most a factor √2 in speed. It is one line, needs no simulation and does not depend on the unmeasured node load. Its rivals, each named after what it computes: <strong>a fixed time per hop</strong> (speed in proportion to spacing, slope 1; the rule <a href={glia}>Neural Cell Biology</a> tested on measured nerves), <strong>spacing hardly matters</strong> (slope 0), the <strong>bare-node model</strong> (Neural Cell Biology's switch at a 1 µm node), and the no-model rival, <strong>measure the speed</strong>, which is what Wu and colleagues did.</Prose>

<H3>{"The test"}</H3>

<Prose>We wrote the test down before running it: over fibres not used while designing, the steepest local slope (between neighbouring spacings of the grid 25, 50, 100 µm and then steps of √2 up to 3,200 µm, 13 spacings) must be at most 0.50. The fibres: 18 combinations of temperature (12 and 28 °C), node channels (×5, ×15, ×50 the squid density) and node load (×2, ×5, ×20); two axon sizes and two sheath ratios; and two nodes with differently shaped kinetics, each at two loads [choice]: <strong>the node without potassium channels</strong> and <strong>the fast-sodium node</strong> (sodium activation three times faster, same steady state). The node without potassium as first defined, with the leak unchanged, fired by itself all along the fibre, so there was no conduction to time (its “slopes” came out at {f(unbal, 1)} and more); we redefined it before using any result from it, with the leak ten times larger and set so that the node rests at −65 mV, and its first version is kept beside the results.</Prose>

<Prose><strong>Result:</strong> {dead.length} of the {e3.length} fibres did not conduct at any spacing ({dead.map(r => r.cell.name.replace(/ C,/, ' °C,').replace(/ x/g, ' ×')).join('; ')}). In the other {conducting.length} the steepest slope was between {down(minSlope)} and {up(steep.max_slope)}, never above 0.5; the steepest, {up(steep.max_slope)}, in the fibre at 12 °C with channels ×50 and load ×20. The two kinetics variants reached {up(maxKin)}. In every one of the {conducting.length} fibres ({firstEdge} of {conducting.length}) the steepest slope was the first interval, 25 to 50 µm, at the short edge of our grid, where nodes crowd most and the bound is tightest; slopes fall at longer spacing, where the spike spans fewer nodes and the lumping no longer holds. Repeating four fibres with twice the segments per internode and half the time step changed no slope by more than {up(fineChange, 4)} [ours]. So <strong>the ceiling held in every fibre we ran</strong>, {PER}; a model with a space under the sheath (a second cable) was not run and is untested here. One published model, with a different node and fibre, sits inside the ceiling too: in its fibre 10 µm across, halving every internode from 1,150 to 575 µm lowered the speed from 40.44 to 31.91 m/s, a factor of 1.27 against the ceiling’s 1.41 <Src id="scurfield">Scurfield and Latimer 2018, model</Src>.</Prose>

<SpacingFigure />

<Prose>The drawing shows one family, 12 °C with node channels ×15, at three loads. Every curve rises at short spacing more gently than the fixed-time-per-hop line, peaks at a <strong>best spacing</strong>, and falls towards block at long spacing. An older model shows the same shape at a mammalian size: for a fibre 10 µm across its speed had a broad maximum at internodes of 1,000 to 2,000 µm, 100 to 200 fibre diameters, fell more and more steeply below that, and failed before the internodes reached 10,000 µm <Src id="brill">Brill and colleagues 1977, model</Src>. The best spacing moves outward with the load: {rowsBy(12, 15).map(r => r.best_spacing_um).join(', ')} µm here. That held in {outward.length - outwardFail.length} of our {outward.length} families and failed in {outwardFail.length} ({outwardFail.map(o => `${o.c} °C, channels ×${o.d}: ${o.b.map(b => (b === null ? 'no conduction' : `${b} µm`)).join(', ')}`).join('; ')}), where the heaviest load blocks at spacings the lighter ones still conduct. Time per hop, the fixed rule's constant, is anything but constant: in the default fibre it grows from {f(mr(50).hop_us, 1)} µs at 50 µm to {f(mr(1316).hop_us, 1)} µs at 1,316 µm, and in every fibre that conducts at both 50 and 1,131 µm it grows at least {down(Math.min(...hopTimes), 1)}-fold between them [ours].</Prose>

<Prose>The lab runs over the same 18 fibres. Choose a temperature, channels and load, and move along the spacings: the readout gives the speed, the time per hop, the best spacing, and the speed at half the spacing against the ceiling's √½.</Prose>

<FibreLab />

<H3>{"The mouse: spacing alone is not enough"}</H3>

<Prose>Now the measured case, on the mouse-sized fibre at 20 °C. The drawing gives the speed at 329 µm divided by the speed at a longer normal spacing <M>{"L_c"}</M>. The paper prints that normal spacing only as a bar in a figure; read by eye, it is about 455 µm at 3 weeks, and the normal speed about 21 m/s <Src id="wu">Wu and colleagues 2012, Figure 3, read by eye; approximate</Src>. The four model curves, one per node load, never fall below the ceiling's <M>{"\\sqrt{329/L_c}"}</M>. The smallest ratio we found anywhere, at 20 or 37 °C, was {f(wuMin.ratio, 3)} (20 °C, load ×{wuMin.load}, <M>{"L_c"}</M> = {wuMin.L_c} µm), against the ceiling's {f(ceil(wuMin.L_c), 3)} there [ours].</Prose>

<WuFigure />

<Prose>The paper reports less than half. By the ceiling, spacing alone could do that only if the normal spacing were at least 4 × 329 = 1,316 µm. It was about 455 µm. At that spacing the ceiling allows the normal nerve to be at most √(455 ÷ 329) = 1.18 times as fast as the mutant [ours], while the bars give about 21 against 8.5 m/s, about 2.5 times [ours, from the reading by eye]. So spacing alone cannot account for the loss in fibres like ours, and something besides spacing differed in the young mutant nerves. The paper reports that the sheath ratio, the axon diameters and the arrangement of the node and its neighbouring regions were normal, and we do not guess what else it could be.</Prose>

<TeasedFigure />

<Prose>The drawing puts the three spacings on one scale. Count the internodes in the millimetre at the left of each fibre: about three in the mutant, about two in the normal nerve, under one in the fibre that spacing alone would need. The normal and mutant fibres differ by about a quarter; to explain the halving by spacing, the normal internodes would have had to be four times the mutant’s. The second mouse line warns against any simple reading in the other direction too: with shorter internodes still it was not slower, but its sheath was also failing. At 37 °C our squid-type nodes behave differently: at load ×1 the 329 µm fibre is faster than at every longer spacing ({W.rows.filter(r => r.celsius === 37 && r.load === 1)[0].ratio.filter(x => x !== null).map(x => f(x, 2)).join(', ')} at 479 to 1,316 µm), at loads ×3 and ×10 the longer spacings stop conducting, and at ×30 not even 329 µm conducts; that is what squid kinetics do when warmed, not a finding about mice.</Prose>

<H2>{"6. How safe: margins and block"}</H2>

<Prose>Speed is one property; whether the spike arrives at all is another. A spike that reaches the next node with plenty to spare conducts reliably; one that barely reaches it fails at the first disturbance. The word for the spare is the safety factor, and it has several definitions. The drawing shows two. On the left, <strong>the channel margin</strong>: turn one dial that divides the channels of every node by the same number; the margin is the largest number at which the spike still reaches the far end. On the right, a <strong>charge ratio</strong>: shut the channels of one node, collect the charge that flows into it while the spike passes, and divide by the smallest charge of a brief (0.01 ms) pulse that fires that node by itself. The second is one common form; we did not read a source that defines it, so we give it as that and use the margin as this page's measure.</Prose>

<SafetyFigure />

<Prose>The margin falls as the spacing grows (mouse-sized fibre of 31 nodes, channels ×25, 20 °C) [ours]. With load ×3 it is above 63 (the top of our search, which divides by up to 64) at 100 and 200 µm, {f(m20[1].margin[2], 1)} at 329 µm, {f(m20[1].margin[3], 1)} at 658 µm and {f(m20[1].margin[5], 1)} at 2,000 µm. So <strong>short internodes are slower but safer</strong>: more nodes fire together and each can spare more. At 37 °C the margins are much smaller ({m37[1].margin.map(x => (x === 0 ? 'none' : f(x, 1))).join(', ')} at load ×3 across the same six spacings, “none” meaning the fibre does not conduct even with all its channels), because the warm squid-type spike is short.</Prose>

<MarginPlot />

<Table caption="Two measures of safety against node spacing, mouse-sized fibre at 20 °C, channels ×25 [ours; the charge ratio is one common form whose source we did not read]" headings={['node spacing (µm)', 'channel margin, load ×1', 'channel margin, load ×3', 'charge ratio, load ×1', 'charge ratio, load ×3', 'charge ratio, load ×10']} rows={SP.map((L, i) => [String(L), m20[0].margin[i] > 63 ? 'above 63' : f(m20[0].margin[i], 1), m20[1].margin[i] > 63 ? 'above 63' : f(m20[1].margin[i], 1), f(rat(1)[i].ratio, 2), f(rat(3)[i].ratio, 2), f(rat(10)[i].ratio, 2)])} />

<Prose>The charge ratio tells a different story: between {f(Math.min(...ratioAll), 2)} and {f(Math.max(...ratioAll), 2)}, highest at middle spacings and lowest at both ends. The two measures disagree at short spacing because they ask different things. The ratio compares a slow trickle of charge from many active nodes with a single brief pulse; a node fed slowly also loses charge to its leak and its neighbours while it fills, so a ratio near or below 1 does not mean failure is near. The margin asks the question an engineer cares about directly, by making the fibre fail. Whichever form is printed, the definition has to stand beside the number.</Prose>

<Prose>At the other end, spacing too long blocks. Myelin does not conduct the spike by itself: the next node still has to fire, and past some spacing the charge from the active nodes, spread over a long internode, no longer brings it to its firing level. With a thicker sheath (sheath ratio 0.5; 20 °C, channels ×25, load ×3) the spike still crossed 3,200 µm internodes, at {f(e3.find(r => /^sheath ratio 0.5/.test(r.cell.name)).v[12], 1)} m/s; at 28 °C with channels ×15 and load ×20 it stopped beyond 400 µm. Where block sets in depends on temperature, channels and load together; no single spacing is “the” limit.</Prose>

<H2>{"7. Thinning the sheath of one internode"}</H2>

<Prose>Now damage one internode. The drawing shows it: the spike arrives on time at the node before; across the thinned stretch, with fewer membranes in series, there is more capacitance per micrometre to charge and more leak, so the hop takes longer; below some share of the normal sheath the node after it is never reached.</Prose>

<ThinFigure />

<Prose>In the mouse-sized fibre at 20 °C [ours], the hop across a 329 µm internode with load ×3 takes {f(th(329, 3).hop_us[0], 1)} µs with its full sheath, {f(th(329, 3).hop_us[3], 1)} µs at a tenth and {f(th(329, 3).hop_us[7], 1)} µs at a hundredth; it blocks below {f(100 * block329[1], 2)} % of the sheath. At 658 µm it blocks below {f(100 * block658[1], 2)} %. Over the three loads the block lies between {f(100 * Math.min(...block329), 2)} and {f(100 * Math.max(...block329), 2)} % at 329 µm and between {f(100 * Math.min(...block658), 2)} and {f(100 * Math.max(...block658), 2)} % at 658 µm. So a single internode slows little until most of its sheath is gone, then fails steeply. A published simulation reports the same shape in its abstract: “Propagation continued past a single demyelinated internode until myelin thickness was uniformly reduced to less than 2.7% of normal myelin thickness”, and the delay rose “more precipitous as the myelin became thinner” <Src id="koles">Koles and Rasminsky 1972, model; a different fibre and membrane; not a measurement, and not evidence that ours is right</Src>.</Prose>

<ThinLab />

<Prose>Two more tests from published models, run here without fixing a direction beforehand. Shortening the two internodes before the thinned one to a third of their length: a model's abstract reports that this “will facilitate conduction beyond the plaque” <Src id="waxman">Waxman and Brill 1978, model</Src>. In our fibre it lowered the share at which block sets in in {thinShort.filter(r => r.block_share_short_before < r.block_share).length} of {thinShort.length} cases ({shortHelps ? 'all' : 'not all'}), from {f(100 * thinShort[1].block_share, 2)} to {f(100 * thinShort[1].block_share_short_before, 2)} % at 329 µm with load ×3: a small help, consistent with short internodes' larger margin. And warming: with the full sheath the 329 µm fibre still conducted at {f(warm(1), 0)} °C, the top of our search; with a tenth of the sheath on one internode, up to {f(warm(0.1), 1)} °C; with a twentieth, {f(warm(0.05), 1)} °C; with 2 %, {f(warm(0.02), 1)} °C [ours]. A thinned internode lowers the temperature at which conduction fails, in our squid-type fibre; a model abstract reports that the block temperature “is a steep function of the extent of demyelination” <Src id="schauf">Schauf and Davis 1974, model</Src>.</Prose>

<H2>{"8. What the engineer does differently, where the description stops, and the answer"}</H2>

<Prose>What would an engineer do differently? First, never turn a slowed conduction into “short internodes” with a proportional rule: in fibres like ours spacing alone explains at most a square-root share, and a larger loss means something else changed too. Second, treat a conduction speed as a property of diameter, spacing, node load and temperature together, and state the temperature of every speed. Third, expect shortened or rewrapped stretches to be slow but safe, and a thinned internode to keep working until it fails almost at once.</Prose>

<Prose>Where our description stops. The nodes have squid-type kinetics, sped up with one factor; mammalian nodes have other channels, and our warm fibres fail at 37 °C at low channel densities where real nodes do not. The node load is a number we varied because nobody measured it for us. There is one cable: no space under the sheath and no current through it, which published mammalian models include; the ceiling is untested there. Compact myelin of a fixed period, uniform internodes, a straight fibre with nothing outside it but a perfect conductor. And for the mouse, the normal spacing is a reading by eye from a bar chart, about 455 µm; the conclusion needs only that it is far below 1,316 µm.</Prose>

<Table caption="Ways to answer “how much slower is a fibre with shorter internodes?” [ours; on the 25 fibres that conducted, the condition of each cell in its heading]" headings={['way of answering', 'what it needs', 'where it is enough (our fibres)', 'where it misleads (our fibres)']} rows={[
  ['a fixed time per hop: speed in proportion to spacing', 'the spacing ratio', 'never in our fibres: time per hop is not fixed', `predicts a halving for half the spacing; time per hop grew ${down(Math.min(...hopTimes), 1)}-fold or more from 50 to 1,131 µm`],
  ['spacing hardly matters', 'nothing', 'near the best spacing', 'below the best spacing, and towards block'],
  ['the bare-node model (a switch at a 1 µm node)', 'one switch time', 'nowhere for this question', 'its direction turns on the unmeasured node load (Neural Cell Biology)'],
  ['the square-root ceiling', 'the spacing ratio', `as a bound, in every fibre we ran (steepest slope ${up(steep.max_slope)}, ceiling 0.5)`, 'it is a bound, not a prediction: near the best spacing the true loss is far smaller'],
  ['our full model', 'node load, channels, temperature', 'the place of the best spacing, block', 'every number it needs that nobody measured'],
  ['measure the speed', 'the nerve itself', 'always, for that nerve', 'it does not say why'],
]} />

<Prose><strong>The answer.</strong> Short internodes conduct slowly because each node is a load that has to be charged before it fires, and shorter spacing puts more of these loads on every millimetre while the core carries the same current. How much slower has a ceiling: in every one of our {conducting.length} conducting fibres, halving the spacing cost at most a factor √2 in speed (steepest slope {up(steep.max_slope)}, ceiling 0.5), {PER}. The rival rules fail: a fixed time per hop is far too steep, and spacing hardly matters only near the best spacing. For Wu and colleagues' mouse, spacing alone could account for a halving only if the normal spacing at 3 weeks was at least 1,316 µm; read by eye from the paper's figure it was about 455 µm, so something besides spacing differed in the young mutants. Short internodes are also the safer ones (channel margin above 63 at 200 µm against {f(m20[1].margin[5], 1)} at 2,000 µm, load ×3, 20 °C), and a single internode conducts until about {f(100 * Math.max(...block329), 1)} % (329 µm) to {f(100 * Math.max(...block658), 1)} % (658 µm) of its sheath is left.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python, NumPy and SciPy on one processor thread. <code>axonsim.py</code> is the simulator; <code>hhlib.py</code> is the Hodgkin-Huxley lesson's program, copied unchanged, from which it takes the squid rates. The <a href={files + 'README.md'}>README</a> lists every program and the <a href={files + 'data-provenance.md'}>provenance file</a> every setting. Below are the simulator, the core test and two of its outputs; the others are in the same folder with their outputs beside them.</Prose>

<Program file="axonsim.py" />
<Program file="e3_spacing.py" />
<Program file="e3_spacing_0.stdout.txt" language="text" />
<Program file="e3_fine.stdout.txt" language="text" />
<Program file="wu.stdout.txt" language="text" />

<H3>{"What the plan said and what was run"}</H3>

<Prose>The plan allowed 20 processor minutes for the final runs, with a stop to ask at 16. They used about 16: 15 jobs printed about 765 s, a run that stopped on a printing error used about 25 s more before it was repeated, and the finer check printed {f(e3fine.cpu_s, 0)} s; that check was cut beforehand to stop starting new fibres after 170 s, and all four of its fibres ran. Later the copy of <code>hhlib.py</code> used in those runs (a draft of the Hodgkin-Huxley lesson's file with the same squid rates) was replaced by the lesson's published file, and three programs were run again (about 31 s more): every printed result came out the same, and their outputs in the folder are from those runs. Two settings were changed after the first runs and before their results were used: the printing error was fixed, and the node without potassium was redefined, as section 5 says. Two of the lines written down beforehand did not pass as written: the best spacing did not move outward in every family (section 5), and the channel margin's top was the end of our search at short spacing (printed as “above 63”). The diameter below which wrapping stops paying, planned as a printout with no line, lies below our smallest diameter and is not given. Two planned outputs were not made: the spacing at which each fibre blocks, with a scored “length rule” beside the channel margin (section 6 says only that no single spacing is the limit), and the share of neighbouring spacing pairs whose slope was above 0.45. The line on time per hop (more than fivefold growth between short and long spacing in every fibre) passed: at least {down(Math.min(...hopTimes), 2)}-fold between 50 and 1,131 µm, the nearest spacing of our grid to the 1,316 µm the line named.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A speed from two times"}</H3>
<Prose>A spike crosses −20 mV at 2.10 ms at one point and at 2.55 ms at a point 9 mm farther on. The nodes are 600 µm apart. What is the speed, and what is the time per hop?</Prose>
<details><summary>Hint</summary><Prose>Millimetres per millisecond are metres per second; µm divided by m/s is µs.</Prose></details>
<details><summary>Solution</summary><Prose>9 mm ÷ 0.45 ms = 20 mm/ms = 20 m/s. Time per hop: 600 µm ÷ 20 m/s = 30 µs.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Four times thicker"}</H3>
<Prose>A bare axon goes from 1 µm to 4 µm across. By what factor does its speed change? A wrapped fibre is scaled four times in every length, spacing included. By what factor now? Name the assumption each answer needs.</Prose>
<details><summary>Hint</summary><Prose>Section 3 for the bare axon, section 4 for the wrapped one.</Prose></details>
<details><summary>Solution</summary><Prose>Bare: √4 = 2 times, assuming the same membrane per area and the same cytoplasm. Wrapped and scaled: about 4 times (our slope was close to 1), assuming the sheath ratio, the node's behaviour and the channels per area stay the same; our node was kept 1 µm long, so the scaling is not exact.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A third of the spacing"}</H3>
<Prose>A report says that internodes shortened from 900 µm to 300 µm made a nerve 60 % slower. Using the square-root ceiling, what is the smallest speed ratio spacing alone could give? Can spacing alone account for the report, in fibres like ours?</Prose>
<details><summary>Hint</summary><Prose>The ceiling says speed scales at most as the square root of spacing.</Prose></details>
<details><summary>Solution</summary><Prose>√(300 ÷ 900) = 0.577: at most about 42 % slower. A 60 % loss (ratio 0.40) is beyond it, so in fibres like ours something besides spacing must also have changed. The ceiling does not say what.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Choosing a spacing for safety"}</H3>
<Prose>You need a fibre (mouse-sized, 20 °C, channels ×25, load ×3) that still conducts when 90 % of every node's channels are blocked. Which spacings in the safety table qualify, and what does the choice cost in speed? For speeds, use the default fibre's runs in <a href={files + 'maps.stdout.txt'}>maps.stdout.txt</a> (same fibre, 20 °C).</Prose>
<details><summary>Hint</summary><Prose>Blocking 90 % divides the channels by 10: compare with the channel margin.</Prose></details>
<details><summary>Solution</summary><Prose>The margin must exceed 10: 100, 200 and 329 µm qualify; 658 µm (9.6) does not. The default fibre's speeds at 20 °C were 7.2, 8.9 and 9.8 m/s at 100, 200 and 329 µm against 10.4 at 658 µm (maps.stdout.txt), so 329 µm gives up about 5 % of the speed of 658 µm.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Thinning one internode (with the program)"}</H3>
<Prose>Run e5_demyelin.py's <code>trial</code> for a 329 µm fibre, load ×3, with one internode at 4 % of its sheath. Before running it, predict the extra delay over 20 internodes compared with a fibre whose internodes are all normal, from the lab's values at 3 % and 5 %. Then run it and say what your prediction assumed.</Prose>
<details><summary>Hint</summary><Prose>Only one hop changes; the other 19 take their normal time.</Prose></details>
<details><summary>Solution</summary><Prose>Not run by us for this practice. The prediction: the extra delay is the thinned hop minus a normal hop (33.6 µs), with the thinned hop somewhere between the lab's 3 % and 5 % values and, since the curve is steep, nearer the 5 % value than a straight line between the two would put it. The prediction assumes the hops before and after are not changed by the thinned one; the program's crossing times at nodes 14 to 17 test that.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three diameters and three spacings"}</H3>
<Prose>With axonsim.py, measure the speed of a bare axon and of a wrapped fibre for axons of 1, 2 and 4 µm, the wrapped one at spacings of 100, 200 and 400 times the axon, at 20 °C. Check the bare speeds against the square-root law, and say for each diameter which spacing is fastest. Report speeds in m/s with the temperature.</Prose>
<details><summary>Hint</summary><Prose>Use <code>fibre_speed(celsius=20.0, D_a=…, L=…)</code> for the wrapped fibre and the bare-axon function of e2_diameter.py.</Prose></details>
<details><summary>Solution</summary><Prose>Not run by us for this practice. What to check: the bare speeds should keep their ratio to √D to the printed digits (section 3); for the wrapped fibre, compare the three spacings at each diameter, and expect the fastest spacing in µm to grow with the axon, since in a fibre scaled in every length the best spacing scales too.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Wu and colleagues (2012), <a href="https://doi.org/10.1016/j.cub.2012.08.025">Increasing internodal distance in myelinated nerves accelerates nerve conduction to a flat maximum</a>, <em>Current Biology</em> 22:1957–1961: the measurements this page starts from, including the figure with the normal mice that this page reads by eye.</li>
<li>Arancibia-Cárcamo and colleagues (2017), <a href="https://doi.org/10.7554/eLife.23329">Node of Ranvier length as a potential regulator of myelinated axon conduction speed</a>, <em>eLife</em> 6:e23329: a mammalian model with a space under the sheath, and how node length and internode length change speed.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; the entries marked 29 December 2026 were read again then, in a browser, on the page named.</Prose>
<ul>
<li id="ref-wu">Wu, Williams, Delaney, Sherman and Brophy (2012), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3482659/">Increasing internodal distance in myelinated nerves accelerates nerve conduction to a flat maximum</a>, <em>Current Biology</em> 22:1957–1961. Full text through Europe PMC: spacings, speeds, the words quoted above, the two mouse lines. Its Figure 3 (internode length of teased quadriceps fibres and conduction speed, mean ± standard error, at least 5 animals per group) was looked at on 29 December on PubMed Central; the control bars at 3 weeks were read by eye as about 455 µm and about 21 m/s.</li>
<li id="ref-arancibia">Arancibia-Cárcamo and colleagues (2017), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5313058/">Node of Ranvier length as a potential regulator of myelinated axon conduction speed</a>, <em>eLife</em> 6:e23329. Full text through Europe PMC, as text: the conduction speed “rises with internode length at low values of internode length, because more of the axon is myelinated”; the nodal membrane “contributes a larger fraction of the total membrane capacitance (14% in cortical axons versus 8% in optic nerve axons)”. Its Table 1 and the Methods were read on 29 December on PubMed Central: nodal sodium conductance 3,000 mS/cm², 0.9 µF/cm² per membrane, myelin conductance 1.0 mS/cm², 70 Ω·cm, a wrap every 15.6 nm (Methods), at 37 °C. These are the model’s settings, not measurements.</li>
<li id="ref-neuron">NEURON documentation 9.0.1, <a href="https://www.neuronsimulator.org/en/9.0.1/_sources/progref/modelspec/programmatic/topology/geometry.rst.txt">Geometry</a>: <code>Ra</code>, “Axial resistivity in ohm-cm”, whose default “Presently it is 35.4”. Read on 29 December.</li>
<li id="ref-hh">Hodgkin and Huxley (1952), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1392413/">A quantitative description of membrane current and its application to conduction and excitation in nerve</a>, <em>Journal of Physiology</em> 117:500–544. The scanned pages 519 and 540 to 544 read on 29 December: the rate equations at 6.3 °C, scaled with a Q10 of 3 for other temperatures. Their voltage is measured from rest with depolarisation negative, so modern programs, ours included through <code>hhlib.py</code>, flip its sign and shift it. They call their equations an empirical description and write that the agreement is not evidence for the mechanism behind them.</li>
<li id="ref-scurfield">Scurfield and Latimer (2018), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5766232/">A computational study of the impact of inhomogeneous internodal lengths on conduction velocity in myelinated neurons</a>, <em>PLoS ONE</em> 13:e0191106. Read on 29 December on PubMed Central, equations included: a fibre 10 µm across with internodes of 1,150 µm at 40.44 m/s, 31.91 m/s with every internode halved; the introduction’s 6 m/s per µm.</li>
<li id="ref-schmidt">Schmidt and Knösche (2019), <a href="https://doi.org/10.1371/journal.pcbi.1007004">Action potential propagation and synchronisation in myelinated axons</a>, <em>PLoS Computational Biology</em> 15:e1007004. Full text: the two diameter laws quoted in section 4.</li>
<li id="ref-brill">Brill, Waxman, Moore and Joyner (1977), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC492833/">Conduction velocity and spike configuration in myelinated fibres: computed dependence on internode distance</a>, <em>Journal of Neurology, Neurosurgery and Psychiatry</em> 40:769. The abstract, and the scanned pages 771 and 772 read on 29 December: for a fibre 10 µm across, a broad maximum of speed at internodes of 1,000 to 2,000 µm, a steep fall below, and failure before 10,000 µm; the axis values of their figure 1 were read only roughly and are not printed.</li>
<li id="ref-koles">Koles and Rasminsky (1972), <a href="https://doi.org/10.1113/jphysiol.1972.sp010036"><em>Journal of Physiology</em> 227:351</a>. Abstract only; a model.</li>
<li id="ref-waxman">Waxman and Brill (1978), <a href="https://doi.org/10.1136/jnnp.41.5.408"><em>Journal of Neurology, Neurosurgery and Psychiatry</em> 41:408</a>. Abstract only; a model. Its sentences about patients are not used.</li>
<li id="ref-schauf">Schauf and Davis (1974), <a href="https://doi.org/10.1136/jnnp.37.2.152"><em>Journal of Neurology, Neurosurgery and Psychiatry</em> 37:152</a>. Abstract only; a model. Its sentences about patients are not used.</li>
<li>The Hodgkin-Huxley lesson's program <a href={files + 'hhlib.py'}><code>hhlib.py</code></a>, for the squid rates (its sources are given there).</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why a spike is rebuilt rather than carried, draw the local current loop, measure a speed from two crossing times, and explain why a bare axon's speed goes as √D and a scaled wrapped fibre's as D. You can say why short internodes are slow (each node is a load, and short spacing puts more of them on each millimetre) and state the square-root ceiling with its conditions: halving the spacing cost at most a factor √2 in all {conducting.length} of our conducting fibres (steepest slope {up(steep.max_slope)}). You can say why a fixed time per hop is far too steep and why “spacing hardly matters” holds only near the best spacing; why spacing alone cannot explain the mouse's halving (it would need a normal spacing of at least 1,316 µm; the paper's figure shows about 455 µm); why short internodes are the safer ones; why the definition must stand beside any safety factor; and how one thinned internode behaves.</Prose>
<Prose>From here: <a href={stimulation}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a> for how a stimulus outside the fibre starts a spike, where thick wrapped fibres and their nodes matter again; <a href={repair}>Neural Development, Injury and Repair as Engineering Constraints</a> for regrown fibres, whose internodes are short; <a href={anatomy}>Functional Neuroanatomy</a> for measured arrival times along real pathways; <a href={simflow}>Brian2, Nengo &amp; Neural Simulation Workflows</a> for building and checking simulations like ours; and back to <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> for what an electrode outside the fibre records of the spike, and <a href={membrane}>Membrane Biophysics</a> for the batteries in each rung.</Prose>
</section>
</div>,
};

export default lessonDefinition;
