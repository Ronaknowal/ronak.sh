import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { ButlerVolmerFigure, CrossingFigure, ShannonSetupFigure, ZoomFigure, DiffusionLayerFigure, DoubleLayerFigure, FitLoopFigure, IntervalFigure, INTERVAL_KEY, MeasuredCurveFigure, PoreCurvesFigure, PoreLadderFigure, PulseFigure, RandlesFigure, SetupFigure, ShannonFigure, SpectrumFigure, SpreadingFigure, TicketOfficeFigure, VoltammogramFigure, ohms, hertz } from '../../components/lesson-labs/neurointerfaces-reading-flow/NtiFigures.jsx';
import { Figure, Key, Table } from '../../components/lesson-labs/neurointerfaces-reading-flow/NtiShared.jsx';
import { PulseLab, RecordingLab, SpectrumLab } from '../../components/lesson-labs/neurointerfaces-reading-flow/NtiLabs.jsx';
import { electrodeOf } from '../neuro-interfaces-model.js';
import { byhand, e3, fits, lines } from '../neuro-interfaces-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuro-interfaces/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in Technical references. */
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const circuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance'), systems = topic('signals-and-systems-for-neuroengineering'), complexNumbers = topic('complex-numbers-fourier-laplace-transforms'), materials = topic('neural-interface-materials-mechanics-and-foreign-body-response'), amplifiers = topic('biopotential-amplifiers-analog-front-ends-and-adc-design'), stimulation = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), intracranial = topic('intracranial-recording-ecog-depth-electrodes-and-high-density-probes');

/* Every computed number is read from neuro-interfaces-results.js and rounded once, here.
 * A range is rounded outward ("down" for its low end, "up" for its high end). */
const d1 = v => v.toFixed(1), d2 = v => v.toFixed(2), d3 = v => v.toFixed(3);
const down = (v, k = 2) => (Math.floor(v * 10 ** k + 1e-9) / 10 ** k).toFixed(k);
const up = (v, k = 2) => (Math.ceil(v * 10 ** k - 1e-9) / 10 ** k).toFixed(k);
const pc = (v, k = 1) => (100 * v).toFixed(k);
const B = byhand, NL = B.nonlinearity, SH = B.shannon_table1;
const E1 = fits.E1, E2 = fits.E2;
const minOf = (rows, f) => Math.min(...rows.map(f)), maxOf = (rows, f) => Math.max(...rows.map(f));
const kOf = c => `${c.k} of ${c.n}`;
// E1: cells by the lowest frequency against the leak's corner
const e1Seen = E1.filter(c => c.f_low <= c.f_ct), e1Far = E1.filter(c => c.f_low >= 100 * c.f_ct);
// E2: cells where the diffusion corner lies at or below the lowest frequency (the diffusion part is never seen turning flat)
const corner = c => 1 / (2 * Math.PI * c.tau_d);
const e2Unseen = E2.filter(c => corner(c) <= c.f_low), e2Low = E2.filter(c => c.f_low === 0.01);
const e2Short = E2.filter(c => c.f_low > 0.1 * corner(c)), sixShort = { k: e2Short.reduce((a, c) => a + c.six.covers.k, 0), n: e2Short.reduce((a, c) => a + c.six.covers.n, 0) };
const L1 = lines['1'], L2 = lines['2'], L3 = lines['3'], L4 = lines['4'], L5 = lines['5'];
const verdict = l => (l.passed ? 'passed' : 'failed');
const KEYS = ['1', '2', '3', '4', '5'], FAILED = KEYS.filter(k => !lines[k].passed), PASSED = KEYS.filter(k => lines[k].passed);
const listOf = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(''));
const linesWord = a => `line${a.length > 1 ? 's' : ''} ${listOf(a)}`;
const X = e3.extremes, MM = e3.measured_max;
const DEFAULT = electrodeOf({ radius: 25e-6, roughness: 1, leakArea: 1e4, share: 0.5 });
const SCI = v => { const e = Math.floor(Math.log10(v) + 1e-9); return <>10<sup>{e}</sup></>; };


/* ---------------------------------------------------------------- section 10's results */
const nm = c => (c.electrode >= 9 ? `67 kΩ site, leak ${ohms(c.r_ct)}` : `1.2 MΩ, n ${c.n.toFixed(2)}, leak ${ohms(c.r_ct)}`);
function E1Results() {
  const rows = E1.filter(c => c.n === 0.9 || c.electrode >= 9).map(c => [nm(c), `${c.f_low} Hz`, d3(c.f_low / c.f_ct), d2(c.four.ratio_median), kOf(c.four.within_1_25), kOf(c.four.covers), d2(c.four.decades_median), d3(c.lowest_over_truth_median)]);
  return <>
    <Prose><strong>E1, the right model.</strong> When the lowest frequency reached the leak’s corner, the fit was as good as its scatter: in all {e1Seen.length} such cells the fitted <M>{"R_{dc}"}</M> was within a factor 1.25 in every spectrum ({kOf(L1.pooled_within)}), and its interval covered the truth in at least {pc(L1.worst_covers, 1)} % of the spectra of each cell (line 1, {verdict(L1)}, because one cell fell to {L1.chance.worst_k} of 40; see section 14). Pooled over those cells, the interval covered in {kOf(L1.pooled_covers)} (95 % interval {pc(L1.pooled_covers.wilson[0])} to {pc(L1.pooled_covers.wilson[1])} %). Far above the corner, at least 100 times, we had predicted that the fit would say it did not know (an interval wider than a decade, or no preference for the leak) in at least 90 % of spectra; in the worst of the {L2.cells} such cells only {pc(L2.worst, 0)} % did (line 2, {verdict(L2)}), although the intervals still covered the truth in {e1Far.map(c => c.four.covers.k).join(', ')} of 40 spectra: with the right model the fit extrapolated further than we expected, and honestly. The 1 kHz rule, read as a DC resistance, was {down(minOf(E1, c => c.rule_1k_over_truth), 4)} to {up(maxOf(E1, c => c.rule_1k_over_truth), 3)} of the truth. The table shows the electrodes with <M>{"n"}</M> = 0.90 and the 67 kΩ site; all 55 cells are in <a href={files + 'results.json'}>results.json</a>.</Prose>
    <Table caption="E1: the four-part fit on spectra made by the four-part model, 40 spectra per row [ours, simulation]" headings={['electrode', 'lowest frequency', 'lowest ÷ corner', 'fitted ÷ true DC resistance (median)', 'within × 1.25', 'interval covers', 'interval width (decades, median)', 'lowest-frequency reading ÷ true']} rows={rows} limit={10} />
  </>;
}
function E2Results() {
  const show = E2.filter(c => c.electrode === 4);
  const rows = show.map(c => [`${d1(c.r_d / c.r_ct)} × leak, ${c.tau_d} s`, `${c.f_low} Hz`, d2(c.four.ratio_median), kOf(c.four.covers), d3(c.four.decades_median), d2(c.six.ratio_median), kOf(c.six.covers), d3(c.lowest_over_truth_median)]);
  return <>
    <Prose><strong>E2, a part missing from the model.</strong> Now the true electrode also has a diffusion part. In every cell where the diffusion part never turns flat inside the measured band ({e2Unseen.length} cells), the four-part fit returned medians of {down(minOf(e2Unseen, c => c.four.ratio_median))} to {up(maxOf(e2Unseen, c => c.four.ratio_median))} of the true <M>{"R_{dc}"}</M>, and its interval covered the truth in {kOf(L3.pooled)} spectra, at most {pc(L3.worst, 0)} % in any one cell (line 3, {verdict(L3)}). The interval was narrow because the scatter was small; it says nothing about a part the model does not have. The lowest-frequency reading stood no more than the 3 % scatter allowance above the truth in {kOf(L4.pooled)} of all spectra of E1 and E2 together (line 4, a check: {verdict(L4)}), and where the spectrum reached 0.01 Hz it was {down(minOf(e2Low, c => c.lowest_over_truth_median))} to {up(maxOf(e2Low, c => c.lowest_over_truth_median))} of the truth, closer than the four-part fit’s {down(minOf(e2Low, c => c.four.ratio_median))} to {up(maxOf(e2Low, c => c.four.ratio_median))}. The six-part fit, which has the missing part, is the repair where the band reaches far enough: <SixPart /></Prose>
    <Figure id="nti-intervals"><IntervalFigure electrode={4} share={1} tauD={10} /><Key items={INTERVAL_KEY} /></Figure>
    <Table caption="E2 for the 1.2 MΩ electrode with n 0.90 and a 100 MΩ leak, 20 spectra per row [ours, simulation]" headings={['diffusion part', 'lowest frequency', 'four-part ÷ true DC resistance (median)', 'four-part interval covers', 'four-part interval (decades)', 'six-part ÷ true (median)', 'six-part interval covers', 'lowest-frequency reading ÷ true']} rows={rows} limit={10} />
  </>;
}

function SixPart() {
  const reach = E2.filter(c => c.f_low <= 0.1 * corner(c)), rest = E2.filter(c => c.f_low > 0.1 * corner(c));
  return <>where the band reached ten times below the diffusion corner ({reach.length} cells) its interval covered in at least {pc(L5.reach_worst, 0)} % of spectra in each; elsewhere, where it missed, its interval was wider than a decade in {kOf(L5.rest_missing_and_wide)} of the misses (line 5, {verdict(L5)}). In the {rest.length} cells it could not reach, its medians ran from {down(minOf(rest, c => c.six.ratio_median))} to {up(maxOf(rest, c => c.six.ratio_median))}, against {down(minOf(rest, c => c.lowest_over_truth_median))} to {up(maxOf(rest, c => c.lowest_over_truth_median))} for the lowest-frequency reading in the same cells; it covered the truth in {kOf(sixShort)} of their spectra.</>;
}

/* ---------------------------------------------------------------- the answer and the closing table */
function Answer() {
  return <>
    <H2>{"14. The answer"}</H2>
    <Prose>A current crosses the surface between metal and salt water in two ways side by side: by charging the double layer, a capacitor a fraction of a nanometre thick whose {d1(B.stern_low)} to {d1(B.stern_high)} µF/cm² explains why electrodes are capacitive at all, and by reactions, whose small-signal slope is the leak <M>{"R_{ct}"}</M> and which turn exponential under a push of tens of millivolts. Behind both sits the liquid, set by the electrode’s outline; in front of the reactions sits diffusion. That is the Randles circuit, and a spectrum read region by region shows each part.</Prose>
    <Prose>For recording, the interface stays in its straight part, and what matters is which frequencies each part takes away, and the slow end, <M>{"R_{dc}"}</M>. The 1 kHz number does not see the slow end ({down(minOf(E1, c => c.rule_1k_over_truth), 4)} to {up(maxOf(E1, c => c.rule_1k_over_truth), 3)} of <M>{"R_{dc}"}</M> in our simulations). A fitted spectrum tells you <M>{"R_{dc}"}</M> only if its model has every part and its band reaches the slow end: with a diffusion part left out, the four-part fit’s intervals covered the truth in {kOf(L3.pooled)} spectra while looking precise. The lowest-frequency reading is a guaranteed lower bound and, where the band reached far enough, the closer number. Of the five lines fixed beforehand, {['none', 'one', 'two', 'three', 'four', 'five'][PASSED.length]} ({linesWord(PASSED)}) passed{FAILED.length ? <> and {linesWord(FAILED)} failed. <FailNote /></> : '.'}</Prose>
    <Prose>For stimulation, the interface leaves its straight part: a pulse pushes the double layer towards the water window, whose edges differ by hundreds of millivolts between sources and liquids. In a porous coating, the storage capacity counted on a slow sweep is not what a short pulse can deliver: up to {Math.round(X.storage.high)} times too much in our pore model, while the capacitance read off the spectrum at <M>{"4/(\\pi^2 t_w)"}</M> was within {pc(e3.matched_worst.value - 1, 0)} %. Published criteria such as Shannon’s are conditions, not properties: material, size, area, pulse, preparation.</Prose>
    <Prose>What the engineer does differently: asks for the whole spectrum with its phase and its lowest frequency; reads <M>{"R_{dc}"}</M> as at least the magnitude at the lowest frequency unless the low end is visibly flat; fits with an interval and then with the larger model, and believes neither interval about a part the model lacks; keeps recording in the straight part; for stimulation, reads polarisation with the access voltage removed, reads capacitance at the pulse’s own time scale, and quotes any charge limit with its window, pulse width, area and preparation.</Prose>
    <Table caption="Ways of answering, where each is enough, and where it misleads [ours, simulation; sources as marked in the text]" headings={['way of answering', 'what it needs', 'where it is enough', 'where it misleads, with the number']} rows={[
      ['the 1 kHz rule', 'one magnitude at 1 kHz', 'comparing like electrodes at the same size and coating', `read as the DC resistance: ${down(minOf(E1, c => c.rule_1k_over_truth), 4)} to ${up(maxOf(E1, c => c.rule_1k_over_truth), 3)} of it; read as a capacitance for a pulse: ${d2(X.c_e_1k.low)} to ${d2(X.c_e_1k.high)} of the deliverable charge in the pore model`],
      ['the lowest-frequency reading', 'a spectrum to its lowest frequency', `always a lower bound on the DC resistance (a theorem; ${kOf(L4.pooled)} spectra within the scatter allowance); at 0.01 Hz in E2, ${down(minOf(e2Low, c => c.lowest_over_truth_median))} to ${up(maxOf(e2Low, c => c.lowest_over_truth_median))} of it`, 'only a bound when the low end is not flat'],
      ['the four-part fit', 'the spectrum and a model', `when the model is right and the band reaches the corner (E1); intervals covered in ${kOf(L1.pooled_covers)}, but only ${L1.chance.worst_k} of 40 in the worst cell (line 1 failed)`, `with a diffusion part missing: ${down(minOf(e2Unseen, c => c.four.ratio_median))} to ${up(maxOf(e2Unseen, c => c.four.ratio_median))} of the truth, intervals covering in ${kOf(L3.pooled)} spectra`],
      ['the six-part fit', 'the spectrum and a larger model', 'when the band reaches below the diffusion corner', `band stopping short: medians ${down(minOf(e2Short, c => c.six.ratio_median))} to ${up(maxOf(e2Short, c => c.six.ratio_median))}, and ${L5.rest_missing_and_wide.n - L5.rest_missing_and_wide.k} of ${L5.rest_missing_and_wide.n} misses with narrow intervals (line 5 failed)`],
      ['the storage rule', 'a slow sweep', 'a flat electrode, or pores faster than the pulse', `porous coating, slow pores: up to ${d1(X.storage.high)} times the deliverable charge (model); twice it from a pore time ${d2(e3.storage_crosses_2)} times the pulse`],
      ['capacitance at 4/(π² × pulse width)', 'a spectrum near that frequency', `the pore model at every pulse (at most ${d3(e3.matched_worst.value)} times)`, 'untested on real coatings; partly true by construction'],
      ['the measured rule (10 µs after)', 'a pulse test', 'flat electrodes; pores much faster than the delay, or pulses much longer than it', `up to ${d2(MM.value)} times the limit in the pore model, at a ${Math.round(MM.t_w * 1e6)} µs pulse`],
      ['put it in and look', 'the electrode made and in place', 'always right about that electrode, afterwards', 'does not say which part to change'],
    ]} />
  </>;
}
function FailNote() {
  const notes = [];
  if (!L1.passed) notes.push(<span key="1">Line 1 asked for at least 90 % coverage in every cell, and the worst of the {L1.cells} cells reached {pc(L1.worst_covers, 1)} % ({L1.chance.worst_k} of 40); pooled over those cells the interval covered in {kOf(L1.pooled_covers)} ({pc(L1.pooled_covers.wilson[0])} to {pc(L1.pooled_covers.wilson[1])} %), close to the 95 % it is built for. An interval that truly covers 95 % of the time falls to {L1.chance.worst_k} of 40 or lower with probability {d3(L1.chance.p_one_cell)}, so among {L1.cells} cells about {d1(L1.chance.expected_cells)} such cells are expected by chance; we saw {L1.chance.cells_at_or_below} (this comparison was made after the final runs). </span>);
  if (!L2.passed) notes.push(<span key="2">Line 2 predicted that far below its band (at least 100 times above the corner) the fit would say it did not know, with an interval wider than a decade or no preference for the leak; in the worst of those {L2.cells} cells only {pc(L2.worst, 0)} % of fits did. Yet their intervals were not wrong: they covered the truth in {e1Far.map(c => c.four.covers.k).join(', ')} of 40 spectra, with median widths of {e1Far.map(c => d2(c.four.decades_median)).join(', ')} decades. With the right model, the fit extrapolated further than we expected. </span>);
  if (!L3.passed) notes.push(<span key="3">Line 3: in one cell the four-part interval covered in {pc(L3.worst, 0)} %. </span>);
  if (!L4.passed) notes.push(<span key="4">Line 4: the bound failed in {L4.pooled.n - L4.pooled.k} spectra, which means a fault in the scatter or the code. </span>);
  if (!L5.passed) notes.push(<span key="5">Line 5: the six-part fit {L5.reach_worst < 0.9 ? <>covered in only {pc(L5.reach_worst, 0)} % of spectra in its worst reachable cell</> : null}{L5.reach_worst < 0.9 && L5.rest_missing_and_wide.share < 0.9 ? ' and ' : ''}{L5.rest_missing_and_wide.share < 0.9 ? <>had a narrow interval in {L5.rest_missing_and_wide.n - L5.rest_missing_and_wide.k} of its {L5.rest_missing_and_wide.n} misses elsewhere, so the larger model, too, can look sure while wrong when the band stops short</> : null}. </span>);
  return <>{notes}</>;
}
function Readiness() {
  return <>
    <Prose>You can now describe the double layer and work out its capacitance per area by hand; write Butler–Volmer and turn it into the leak; compute the spreading resistance of a disc; read a Randles spectrum region by region in Bode and Nyquist form; say what a fit can and cannot tell you about the DC resistance; and say why a stimulation pulse leaves the straight part, what the water window is, and why a porous coating delivers less in a short pulse than it stores.</Prose>
    <Prose>And you can say which simple way of answering wins where. The 1 kHz number does not see the slow end. The lowest-frequency reading is a guaranteed lower bound and beat the usual fit where that fit lacked a part (at 0.01 Hz, {down(minOf(e2Low, c => c.lowest_over_truth_median))} to {up(maxOf(e2Low, c => c.lowest_over_truth_median))} of the truth against {down(minOf(e2Low, c => c.four.ratio_median))} to {up(maxOf(e2Low, c => c.four.ratio_median))}). The storage rule is right for flat electrodes and fast pores, and up to {Math.round(X.storage.high)} times too generous in the pore model. Of the lines of section 10, {linesWord(PASSED)} passed{FAILED.length ? `; ${linesWord(FAILED)} failed, as section 14 explains` : ''}.</Prose>
    <Prose>In one line: an electrode is a circuit only while you whisper to it; ask for the whole spectrum, and ask every charge limit for its conditions.</Prose>
  </>;
}

const lessonDefinition = {
  title: 'Electrode-Tissue Interfaces, Impedance and Electrochemistry',
  readTime: '~70 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="nti-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Physical Units and Circuit Foundations for Neural Engineering (the electrode as a circuit, impedance, magnitude and phase) and Membrane Biophysics (the Nernst equation, capacitance per area). Complex numbers, one series and least squares appear in parts marked “Deeper” or are linked.">Learn what happens where a metal wire meets salt water: how a current crosses a surface that neither electrons nor ions can cross, what the double layer and the reactions at the surface are, how that becomes the Randles circuit and an impedance spectrum, what a fitted spectrum can and cannot tell you, and how the same surface behaves under a stimulation pulse.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 13 without the parts marked “Deeper”.</Prose>

<Prose>In the wire, current is electrons. In tissue, current is ions: sodium, chloride, potassium in water. No electron swims through salt water, and no sodium ion enters platinum. Yet every recording electrode passes current from tissue into an amplifier, and every stimulating electrode passes current the other way. So how does a current cross the surface where the two meet? What does that crossing cost? And what does the way it crosses do, first to a recording you make through it, and then to a pulse you send through it?</Prose>

<Prose>Engineers describe an electrode with a few numbers: its impedance at 1 kHz, its storage capacity, a “safe” charge density. This page asks of each number which of those questions it answers. <strong>Nothing on this page is a claim about a patient, a treatment or the safety of any device.</strong> Every number carries a mark: <strong>[source: …]</strong> is read in a document, named at the claim and linked to its entry in the technical references; <strong>[choice]</strong> is a number we picked; <strong>[ours]</strong> is our own arithmetic or simulation. We measured nothing on a real electrode.</Prose>

<Prose>In brief, and the simplest rivals first. The impedance at 1 kHz says almost nothing about the slow end of an electrode: read as its DC resistance it was {down(minOf(E1, c => c.rule_1k_over_truth), 4)} to {up(maxOf(E1, c => c.rule_1k_over_truth), 3)} of the true value in our simulated electrodes. When the electrode had a slow diffusion part that the usual four-part model leaves out, the four-part fit returned a DC resistance of {down(minOf(e2Unseen, c => c.four.ratio_median))} to {up(maxOf(e2Unseen, c => c.four.ratio_median))} of the truth (medians over 20 spectra each) with intervals that covered the truth in {kOf(L3.pooled)} spectra. The plainest reading, the size of the impedance at the lowest frequency measured, can never exceed the DC resistance (a theorem, section 10); it never stood above it by more than the 3 % we allowed for scatter, in all {L4.pooled.n} spectra, and where the spectrum reached 0.01 Hz it was {down(minOf(e2Low, c => c.lowest_over_truth_median))} to {up(maxOf(e2Low, c => c.lowest_over_truth_median))} of the truth, closer than the fit. For stimulation, the storage capacity counted on a slow sweep overstated what a short pulse into a porous coating can deliver by up to {Math.round(X.storage.high)} times in our pore model; reading the capacitance off the spectrum at the pulse’s own time scale was within {pc(e3.matched_worst.value - 1, 0)} %. Three of the five lines we fixed before the runs failed, and section 10 says how: the right model’s intervals fell just short of the coverage asked for in one cell of {L1.cells}; far below its band, the fit stayed honest but narrower than we predicted; and the larger six-part model, where the band stopped short of the diffusion part, covered the truth in {kOf(sixShort)} spectra but almost never warned when it missed: {L5.rest_missing_and_wide.n - L5.rest_missing_and_wide.k} of its {L5.rest_missing_and_wide.n} misses there had narrow intervals.</Prose>

<H2>{"1. Two kinds of current meet"}</H2>

<Prose>Start with the object, at two zoom levels. In the upper part of the first drawing an insulated <strong>wire</strong> comes down through the <strong>pia</strong> into the cortex, and a <strong>cell</strong> stands beside its tip; the wire’s upper end goes <strong>to the amplifier</strong>. The box marks the tip, enlarged below: the <strong>insulation</strong> stops a short way above the <strong>bare metal</strong> point, and the metal stands in the salt water between cells, where sodium and chloride ions drift. Everything this page is about happens at one spot of that bare surface, the small box.</Prose>
<ZoomFigure />
<Prose>The next drawing enlarges that spot until only the surface is left: metal on the left, the salt water of the tissue on the right. In the metal, free electrons drift; in the water, ions drift, positive one way and negative the other. Between them is a surface, and nothing crosses it: an electron cannot leave the metal into water and stay an electron, and an ion cannot enter the metal.</Prose>

<CrossingFigure />

<Prose>Two things can still happen there, labelled 1 and 2 at the bottom of the drawing. Charge can pile up on both sides of the surface without crossing it, electrons on the metal side and ions of the opposite sign on the water side, a fraction of a nanometre apart. That is a capacitor, and the current that fills it is called <strong>capacitive</strong> transfer: it can be emptied again and leaves nothing behind. Or a chemical reaction at the surface can take electrons from the metal and give them to a molecule in the water (or the reverse), turning one substance into another. That is <strong>faradaic</strong> transfer, after Faraday’s law of electrolysis: the charge passed counts the molecules changed. Some of those reactions can be run backwards; some leave products that stay.</Prose>

<H2>{"2. A ticket office"}</H2>

<Prose>Before any equation, the same situation in a familiar place. A railway ticket office: travellers in the hall, clerks behind a glass screen. Nobody crosses the glass. Every number in this story is invented; it is a picture, not a model of any real office.</Prose>

<TicketOfficeFigure />

<Prose>Follow the drawing. When the clerks lean on their side, travellers press up against the other side; when the clerks lean back, the travellers drift away. Nothing changed hands. That is the double layer of section 3. Under the glass is a tray, where cash and tickets do change hands: something changes form, as in a faradaic reaction. A refund through the tray undoes an exchange; a ticket torn up does not. The tray is slow, and a gentle lean hardly uses it, but a hard lean pushes more and more through it; section 5 says how much more. Getting from the hall doors to the window costs effort whatever happens at the glass: that is the salt water’s own resistance (section 6). The tray can only serve as fast as travellers arrive from the back of the hall: that is diffusion (also section 6). And down a narrow passage there are many small side windows, a lot of glass in all, but in a short rush only the windows near the mouth of the passage are reached: that is a porous coating (section 12).</Prose>

<Prose>Where the picture stops: the glass holds an electric field, not people, and travellers do not choose. We use it only to keep the parts apart.</Prose>

<H2>{"3. The double layer"}</H2>

<Prose>Look closer at the glass. The drawing below is schematic but to scale in nanometres (nm, a billionth of a metre). On the metal side, a thin sheet of charge (drawn as minus signs). Facing it, first a single layer of water molecules, whose positive ends turn towards a negative metal, then ions with their own shells of water. The plane through the nearest ion centres is called the outer Helmholtz plane, after Hermann von Helmholtz, who first described the surface as two sheets of charge. Beyond it the ions are free to move, and they form a diffuse cloud whose excess charge fades with distance.</Prose>

<DoubleLayerFigure />

<Prose>The potential, drawn below the layer, falls in a straight line across the compact part and then decays. The compact part is a parallel-plate capacitor. If two sheets of charge face each other a gap <M>{"d_H"}</M> apart, in a medium whose permittivity is <M>{"\\varepsilon_0\\varepsilon_r"}</M>, the field between them is the charge per area divided by <M>{"\\varepsilon_0\\varepsilon_r"}</M> (Gauss’s law), the voltage is that field times the gap, and so the capacitance per area is</Prose>

<Equation>{"\\frac{C}{\\text{area}} = \\frac{\\varepsilon_0\\,\\varepsilon_r}{d_H}"}</Equation>

<Prose>The gap is one layer of water molecules. Taking <M>{"\\varepsilon_r"}</M> between 6 and 10 (water held still at a surface cannot turn freely, so it is far below the 74 of free water) and <M>{"d_H"}</M> between 0.3 and 0.5 nm, both [choice], gives {d1(B.helmholtz_low)} to {d1(B.helmholtz_high)} µF/cm² [ours]. The diffuse cloud is a second capacitor in a row with the first. Its thickness is the Debye length <M>{"\\lambda_D"}</M>, the distance over which the ions screen a small charge:</Prose>

<Equation>{"\\lambda_D = \\sqrt{\\frac{\\varepsilon_0\\varepsilon_r\\,k_B T_K}{2\\,c_{\\text{salt}}\\,q_e^2}}"}</Equation>

<Prose>For 150 mM of a salt like sodium chloride at 37 °C (with <M>{"\\varepsilon_r"}</M> = 74, <M>{"c_{\\text{salt}}"}</M> counted as ions per cubic metre and <M>{"q_e"}</M> the elementary charge) this is {d3(B.debye_nm)} nm [ours], which gives the diffuse layer about {Math.round(B.diffuse_uF_cm2)} µF/cm² at small potentials. Two capacitors in a row add as reciprocals, so the smaller one rules: together {d1(B.stern_low)} to {d1(B.stern_high)} µF/cm² [ours]. Combining the two layers this way is Stern’s model; the diffuse layer alone (the Gouy–Chapman model) predicts a capacitance that grows without bound as the voltage rises, which is why the compact layer is needed.</Prose>

<Prose>Compare a cell membrane: its insulator is about 4 nm of lipid, ten times the gap, and its capacitance is about 1 µF/cm² (<a href={membrane}>Membrane Biophysics</a>). The double layer is ten to twenty times larger per area because its insulator is ten times thinner. Real electrodes give more again. One study fitted 25 µF (exponent 0.89, see below) to a 5 mm platinum disc in phosphate-buffered saline [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>, measured]; over the disc’s {d3(B.disc_area_cm2)} cm² that is {Math.round(B.disc_cdl_uF_cm2)} µF/cm² [ours], {d1(B.disc_over_helmholtz[0])} to {d1(B.disc_over_helmholtz[1])} times our smooth-surface range. Two reasons: a real surface is rough, so its true area is larger than its outline; and on platinum, hydrogen atoms that attach to and leave the surface in fast, reversible reactions add charge storage that looks like extra capacitance (“pseudo-capacitance”).</Prose>

<Prose>This is the almost-capacitor of <a href={circuits}>Physical Units and Circuit Foundations</a>. That lesson modelled it as a constant-phase element: an impedance <M>{"Z_c\\,(f_0/f)^n"}</M> with phase −90<M>{"n"}</M> degrees, <M>{"n"}</M> a little below 1. A rough or uneven surface is many small capacitors reached through slightly different paths, which smears an ideal capacitor’s −90° into a constant phase a little above it. The fitted exponent of the platinum disc, 0.89, is that smearing.</Prose>

<H2>{"4. How an electrode is measured"}</H2>

<Prose>Every number about an electrode’s surface comes from a measurement made like the one drawn here. A beaker of saline holds three electrodes. The <strong>working</strong> electrode is the one under test. A large <strong>counter</strong> electrode closes the current loop. A <strong>reference</strong> electrode, through which no current flows, gives a fixed potential to measure against; the usual one in this field is silver–silver chloride (Ag|AgCl), 197 mV above the hydrogen reference [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>, citing a textbook].</Prose>

<SetupFigure />

<Prose>The instrument applies a voltage between working and reference, drives the current through working and counter, and measures that current. For an impedance spectrum the voltage is a small sine, one frequency at a time; the ratio of voltage to current, with its phase lag, is the impedance at that frequency. For a voltammogram (section 11) the voltage sweeps slowly up and down. Every potential on this page, written “vs Ag|AgCl”, is the working electrode against this reference.</Prose>

<H2>{"5. Reactions across the surface"}</H2>

<Prose>Now the tray. A reaction at the surface has an <strong>equilibrium potential</strong> <M>{"V_{eq}"}</M>, at which it runs equally fast both ways and no net current flows; for one kind of molecule in its oxidised and reduced forms it is given by the Nernst equation, the same law that gives a membrane its reversal potentials. Push the electrode’s potential away from it by an <strong>overpotential</strong> <M>{"V_{ov}"}</M> and one direction wins. Each direction speeds up exponentially with the push, which gives the Butler–Volmer equation:</Prose>

<Equation>{"I_F = I_0\\left[\\exp\\!\\left(\\frac{\\alpha_a z\\,q_e V_{ov}}{k_B T_K}\\right) - \\exp\\!\\left(-\\frac{\\alpha_c z\\,q_e V_{ov}}{k_B T_K}\\right)\\right]"}</Equation>

<Prose>Here <M>{"I_F"}</M> is the faradaic current, <M>{"I_0"}</M> the <strong>exchange current</strong> (the current each way at equilibrium, large for a fast reaction), <M>{"z"}</M> the number of electrons per reaction, and <M>{"\\alpha_a"}</M>, <M>{"\\alpha_c"}</M> the shares of the push that help each direction (together 1). The sources write <M>{"RT/F"}</M>, with the gas constant and Faraday’s constant; per electron that is the same number as <M>{"k_B T_K/q_e"}</M>, {d2(B.thermal_mV)} mV at 37 °C [ours].</Prose>

<ButlerVolmerFigure />

<Prose>The drawing plots it for <M>{"\\alpha_a = \\alpha_c"}</M> = ½ and <M>{"z"}</M> = 1. The two dashed curves are the two directions; the solid curve is their difference. Near zero it is a straight line. Expanding each exponential to first order, <M>{"\\exp(x) \\approx 1 + x"}</M>:</Prose>

<Equation>{"I_F \\approx I_0\\,\\frac{z\\,q_e}{k_B T_K}\\,V_{ov} \\quad\\Longrightarrow\\quad R_{ct} = \\frac{k_B T_K}{z\\,q_e\\,I_0}"}</Equation>

<Prose>So the leak <M>{"R_{ct}"}</M> of the circuits lesson is the slope of a reaction at equilibrium: a fast reaction (large <M>{"I_0"}</M>) is a small leak. How far does the straight line hold? For a sine of amplitude <M>{"V_{ov}"}</M> the peak current is <M>{"\\sinh(x)/x"}</M> times the straight line’s, with <M>{"x = q_e V_{ov}/(2 k_B T_K)"}</M>:</Prose>

<Table caption="How far the curve leaves the straight line, symmetric one-electron reaction at 37 °C [ours]" headings={['amplitude across the interface', 'peak current above the straight line']} rows={['5', '10', '25', '50', '100'].map(a => [`${a} mV`, `${pc(NL[a], NL[a] < 0.01 ? 3 : 1)} %`])} />

<Prose>An impedance, a single ratio of voltage to current at each frequency, only describes a system that is linear in this sense (what linearity buys, and how it fails, is in <a href={systems}>Signals and Systems for Neuroengineering</a>). This is why impedance spectra are measured with small amplitudes (one thesis quotes “5 mV to 100 mV” from Boehler and colleagues’ tutorial, which we could not read [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>]) and why, as section 9 shows, recording stays in the straight part while stimulation does not. The voltage that counts is the overpotential across the interface itself, not the voltage of the whole cell.</Prose>

<Prose>Which reactions? On platinum in saline, one thesis lists hydrogen atoms attaching to and leaving the surface, and the forming and removal of a thin oxide, as fast and largely reversible; outside a certain range of potentials water itself is split, into hydrogen gas at the negative end and oxygen at the positive end [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>]. That range is the <strong>water window</strong>, the subject of section 11.</Prose>

<H2>{"6. The salt water and the supply"}</H2>

<Prose>Both paths of section 1 sit behind the liquid. Current leaving a small electrode spreads out, and most of the liquid’s resistance lies within a few radii of the surface. The drawing shows why. Split the liquid around a hemisphere of radius <M>{"a_{\\text{disc}}"}</M> into thin shells; a shell at radius <M>{"r"}</M> of thickness <M>{"dr"}</M> has resistance <M>{"\\rho_{el}\\,dr/(2\\pi r^2)"}</M>, where <M>{"\\rho_{el}"}</M> is the liquid’s resistivity.</Prose>

<SpreadingFigure />

<Equation>{"R_s = \\int_{a_{\\text{disc}}}^{\\infty}\\frac{\\rho_{el}\\,dr}{2\\pi r^2} = \\frac{\\rho_{el}}{2\\pi a_{\\text{disc}}} \\;\\;\\text{(hemisphere)}"}</Equation>

<Equation>{"R_s = \\frac{\\rho_{el}}{4\\,a_{\\text{disc}}} \\;\\;\\text{(flat disc)}"}</Equation>

<Prose>The flat-disc result is Newman’s (1966), as a thesis states it [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>]; we did not derive it. Its shells are not spheres, but the answer is of the same form. Turned round, it measures the liquid: the 5 mm disc read about 60 Ω at high frequency in phosphate-buffered saline [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>, measured], so <M>{"\\rho_{el}"}</M> = 60 Ω × 4 × 2.5 mm = {d2(B.rho_el_ohm_m)} Ω·m [ours]. A disc of 25 µm radius in that liquid then has {ohms(B.r_s_disc_25um)} [ours]. The same thesis reports a departure: its 1 mm disc read ten times its 5 mm disc at high frequency, “whereas a 5-fold difference was expected”, and it traces the extra factor to the smaller disc sitting in a recess [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>].</Prose>

<Prose>The formula sets how electrodes scale. Halve the radius: <M>{"R_s"}</M> doubles, but the double layer’s area falls four times, so its impedance rises four times. Small electrodes are therefore ruled by the double layer at 1 kHz, and large ones by the liquid.</Prose>

<Prose>In front of the reactions sits supply. A reaction uses up its reactant at the surface; more must diffuse in from the liquid. The drawing shows the reactant’s concentration against distance.</Prose>

<DiffusionLayerFigure />

<Prose>If the liquid is unlimited, the depleted zone keeps growing (the dashed curves, at three times). If beyond a certain thickness the liquid is stirred, the profile settles to a straight line (the solid curve). Under a sine, the depleted zone has only half a period to grow, so it is thinner at higher frequencies and the supply resists less. Solving the diffusion equation for a sine gives an impedance that falls as <M>{"f^{-1/2}"}</M> with a phase of −45°: a constant-phase element with <M>{"n"}</M> = ½, usually called the Warburg element. With a finite layer, of time constant <M>{"\\tau_d"}</M>, it becomes</Prose>

<Equation>{"Z_d = R_d\\,\\frac{\\tanh\\sqrt{j\\,2\\pi f\\,\\tau_d}}{\\sqrt{j\\,2\\pi f\\,\\tau_d}}"}</Equation>

<Prose>which is the <M>{"f^{-1/2}"}</M> line above <M>{"1/(2\\pi\\tau_d)"}</M> and a plain resistance <M>{"R_d"}</M> at the slowest frequencies. (<M>{"j"}</M> is the imaginary unit, as in <a href={complexNumbers}>Complex Numbers, Fourier & Laplace Transforms</a>.)</Prose>

<H2>{"7. The Randles circuit as a spectrum"}</H2>

<Prose>Put the parts together on the object they come from. From the metal, current reaches the surface. There it either charges the double layer (top path) or goes through a reaction and its supply (bottom path, <M>{"R_{ct}"}</M> then <M>{"Z_d"}</M>). Then both cross the liquid, <M>{"R_s"}</M>. This is the circuit J. E. B. Randles proposed in 1947, with the constant-phase element in place of a pure capacitor as is usual today:</Prose>

<RandlesFigure />

<Equation>{"Z(f) = R_s + \\left[\\frac{1}{Z_c\\,(j f/f_0)^{-n}} + \\frac{1}{R_{ct} + Z_d(f)}\\right]^{-1}"}</Equation>

<Prose>Each part rules a band of frequencies, so a spectrum can be read region by region. The plots below are one electrode: a 25 µm disc, smooth, double layer 20 µF/cm² [choice, inside the range of section 3], <M>{"n"}</M> = 0.9 [choice], a leak of {SCI(1e4)} Ω·cm² [choice] and a diffusion part half the leak with <M>{"\\tau_d"}</M> = 10 s [choice]. Read the magnitude from the right. At high frequency it is flat at <M>{"R_s"}</M> = {ohms(DEFAULT.rS)} and the phase is near 0: the liquid. Going left it rises with slope −<M>{"n"}</M> and phase near −90<M>{"n"}</M>°: the double layer. At the leak’s corner, {hertz(1000 * (DEFAULT.zC / DEFAULT.rCt) ** (1 / DEFAULT.n))}, where the double layer’s impedance equals <M>{"R_{ct}"}</M>, it begins to flatten; then the diffusion part adds its −45° stretch; at the far left it is flat again at the DC resistance <M>{"R_{dc} = R_s + R_{ct} + R_d"}</M> = {ohms(DEFAULT.rS + DEFAULT.rCt + DEFAULT.rD)}. For a constant-phase element the corner is <M>{"f_{ct} = f_0\\,(Z_c/R_{ct})^{1/n}"}</M>, from <M>{"|Z_{\\text{cpe}}| = Z_c (f_0/f)^n"}</M>.</Prose>

<SpectrumFigure e={DEFAULT} />

<Prose>The second plot, a Nyquist plot, is the same electrode drawn as minus the imaginary part against the real part, one point per frequency, carried down to a millionth of a hertz so that the slow end shows. High frequencies sit at the left, near <M>{"R_s"}</M>. The double layer and the leak make an arc; the diffusion part bends its end; the curve returns to the real axis at <M>{"R_{dc}"}</M>. People who fit circuits like it because each part has a shape; people who compare electrodes like the magnitude plot because frequency is on the axis.</Prose>

<Prose>The lab asks the question that matters most for reading a datasheet: which part does the 1 kHz number see? Change the radius, the real area, the leak and the diffusion part.</Prose>

<SpectrumLab />

<Prose>What to look for: shrink the disc and the 1 kHz reading climbs into the double layer’s slope; enlarge it, or roughen it, and the 1 kHz reading falls to the liquid’s plateau and stops saying anything about the surface. The leak and the diffusion part move only the far left of the plot, where 1 kHz never looks.</Prose>

<H2>{"8. Size, roughness, coatings"}</H2>

<Prose>Three ways to change an electrode, and what each moves. A smaller disc raises <M>{"R_s"}</M> as 1/<M>{"a_{\\text{disc}}"}</M> and the double layer’s impedance as 1/<M>{"a_{\\text{disc}}^2"}</M>. A rougher surface, or a porous coating, adds real area without changing the outline: the double layer’s impedance falls, the leak falls with the larger area for reactions, and <M>{"R_s"}</M>, set by the outline, stays. So a coating lowers the slow end of a spectrum but not its plateau. One thesis found exactly that in a review of conductive-polymer coatings: the 1 kHz impedance, normalised, “converged” to the saline’s resistivity, so depositing more coating could not push it below the liquid’s resistance [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>]. What tissue does to the surface over weeks, and how the spectrum changes with it, belongs to <a href={materials}>Neural Interface Materials, Mechanics and Foreign-Body Response</a>.</Prose>

<H2>{"9. Recording through the interface"}</H2>

<Prose>Now record through it. The electrode stands in a row with the amplifier’s input, so the input receives the share <M>{"Z_{in}/(Z_e + Z_{in})"}</M> of the tissue’s voltage, as <a href={circuits}>Physical Units and Circuit Foundations for Neural Engineering</a> derived. The interface itself carries the rest, <M>{"Z_e/(Z_e + Z_{in})"}</M>, and with an input of high impedance that is a small part of a signal that is already only microvolts to millivolts. The overpotential across the interface therefore stays far inside the straight part of section 5, and the circuit arithmetic holds.</Prose>

<Prose>What matters is which frequencies the share takes away. An input that is a pure capacitance divides like a capacitor at every frequency, as the electrode almost does; slow and fast pass alike. A real input also has a path for direct current (its bias network), and below the frequency where that path takes over, the share falls. In the lab, a synthetic tissue voltage (a 4 Hz wave of 300 µV and two spikes of about 120 µV, all [choice]) goes through the electrode into 12 pF in parallel with a DC path. Change the disc, the leak and the DC path, and compare the two traces.</Prose>

<RecordingLab />

<Prose>What to look for: with a small disc and a modest DC path, the slow wave shrinks and shifts while the spikes pass; raising the DC path or the disc size brings the slow wave back. The electrode’s slow end, set by the leak and the diffusion part, is what decides it. One more consequence of the slow end: a steady current through the DC path, such as an amplifier’s input bias current, sets an offset <M>{"I_b R_{dc}"}</M>; how large such currents are and what offset an amplifier tolerates is the business of <a href={amplifiers}>Biopotential Amplifiers, Analog Front Ends and ADC Design</a>. Both questions need <M>{"R_{dc}"}</M>. Can a spectrum tell you what it is?</Prose>

<H2>{"10. Fitting a spectrum, and what it cannot tell"}</H2>

<Prose>The usual way to get <M>{"R_{dc}"}</M> is to fit a circuit to a measured spectrum. The drawing shows the loop: a model with a few parameters gives a curve; the differences between measured points and curve are squared and added; the parameters are changed to make that sum smaller, from several starting points; at the end, the parameters that fit almost as well give an interval (a 95 % interval here means: if the model is right and the scatter is as assumed, intervals made this way contain the true value 95 times in 100).</Prose>

<FitLoopFigure />

<Prose>We tested this on spectra we made ourselves, so that the truth is known. Every spectrum has 1 % random scatter on each point [choice] and runs from its lowest frequency to 100 kHz, ten points per decade. Eleven electrodes: the 1.2 MΩ wire of the circuits lesson with <M>{"n"}</M> of 0.85, 0.90 or 0.95 and leaks of 12, 100 or 1000 MΩ, and that lesson’s 67 kΩ site with its two published leaks, 0.7 and 0.98 MΩ. Lowest frequencies of 100, 10, 1, 0.1 and 0.01 Hz. Four ways of answering, the first two needing no fit:</Prose>

<ul>
<li><strong>The 1 kHz rule:</strong> the magnitude at 1 kHz, read as the DC resistance.</li>
<li><strong>The lowest-frequency reading:</strong> the magnitude at the lowest frequency measured. For any interface made of resistances, constant-phase elements with <M>{"n"}</M> between 0 and 1 and finite diffusion, and no inductance, the magnitude can only grow as frequency falls, so this reading is a lower bound on <M>{"R_{dc}"}</M> by theorem. Our count of it below is a check of the scatter and the code, not a finding.</li>
<li><strong>The four-part fit:</strong> <M>{"R_s"}</M>, <M>{"Z_c"}</M>, <M>{"n"}</M>, <M>{"R_{ct}"}</M>, by least squares on the logarithm of the impedance (which weighs magnitude and phase alike), eight starts, with a 95 % interval on <M>{"R_{dc}"}</M>.</li>
<li><strong>The six-part fit:</strong> the same with the diffusion part (<M>{"R_d"}</M>, <M>{"\\tau_d"}</M>).</li>
</ul>

<Prose>Five lines were written down before any final spectrum was made. Experiment E1 makes spectra with the four-part model itself, 40 per cell. Experiment E2 adds a diffusion part (<M>{"R_d"}</M> 0.3 or 1 times the leak, <M>{"\\tau_d"}</M> 1 or 10 s, all [choice]), 20 spectra per cell, on three of the electrodes; we measured the time one cell took and cut E2 to three electrodes before running it, to stay inside the computing time we had.</Prose>

<E1Results />

<E2Results />

<H2>{"11. Pulses: the large-signal interface"}</H2>

<Prose>Recording asks the interface for microvolts. Stimulation asks it for volts. The drawing shows one biphasic pulse of current, cathodic (negative) phase first, a short gap, then an anodic phase of equal charge, and the voltage the instrument measures.</Prose>

<PulseFigure />

<Prose>At each switch of the current the voltage jumps by <M>{"I R_s"}</M>, the <strong>access voltage</strong>: the liquid’s resistance, which answers at once. Between jumps it ramps as the double layer charges. The part that matters for the surface is the ramp, the <strong>polarisation</strong>; the standard way to read it, one source notes, is the potential just after the current stops, when the access voltage has vanished (the field calls it “E<sub>mc</sub>”; we write <M>{"V_{mc}"}</M>, and our programs take it 10 µs after) [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>]. The push on the surface is now hundreds of millivolts, far outside the straight part of section 5: the reactions are no longer a small leak, and a spectrum measured with 10 mV cannot predict them.</Prose>

<Prose>How far may the push go? A slow sweep shows it. The drawing is a schematic voltammogram of platinum in saline: the current as the potential is swept slowly from one end to the other and back.</Prose>

<VoltammogramFigure />

<Prose>The upper branch is the sweep towards positive potentials, the lower the sweep back. Between them the double layer charges and discharges. Near the negative end, hydrogen attaches and leaves (the peaks); near the positive end an oxide forms, and on the way back it is removed. Beyond each end, water itself reacts and the current climbs steeply. Those ends are the <strong>water window</strong>. The charge under the cathodic branch between them is the <strong>storage capacity</strong> (often written CSC). The ends depend on the surface and the liquid, and the sources we read say so by disagreeing:</Prose>

<Table caption="The water window for platinum, as printed, versus Ag|AgCl [sources: Niederhoffer and colleagues 2024; Niederhoffer 2024, thesis]" headings={['window', 'liquid and conditions', 'where it is printed']} rows={[
  ['−0.6 V to +0.8 V', '“typically”, no liquid named', 'a 2024 paper on Shannon’s limit'],
  ['−0.6 V to +0.8 V', 'platinum at neutral pH, “the usual”', 'a 2024 thesis'],
  ['−0.6 V to +0.9 V', 'phosphate-buffered saline, “usually reported”', 'the same thesis'],
  ['−0.9 V to +1.2 V', 'phosphate-buffered saline, pH 7.2', 'the thesis, citing a 2020 tutorial'],
  ['−0.9 V to +1.2 V', 'isotonic saline, seen on its own voltammogram', 'the same thesis'],
  ['−0.8 V to +1 V', 'its platinum-plated cuff, seen on its voltammogram', 'the same thesis'],
]} />

<Prose>The choice is not a detail. For 1 ms pulses on platinum, the same thesis found the charge limit “4.5 times larger” with the edges seen on its own voltammogram than with the textbook ones [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>]. The largest charge per phase that keeps the most-polarised point inside the window is the <strong>charge injection limit</strong>. Is it the storage capacity?</Prose>

<H2>{"12. Porous coatings: stored against deliverable charge"}</H2>

<Prose>For a flat surface, nearly: the double layer charges evenly, and the charge that brings it to the window edge is its capacitance times the distance to the edge. A porous coating is different. Its pores are the side windows of section 2: a great deal of wall, all of it charged by a slow sweep, but reached through narrow channels of liquid. The drawing shows one pore in section, a channel of liquid between the grains of the coating, and under it models that pore as a ladder: the liquid along the pore is a row of resistances, the double layer on the wall a row of capacitors, from the mouth to the sealed bottom.</Prose>

<PoreLadderFigure />

<Prose>Below the ladder, the voltage on the wall along the pore after a constant current, at three times measured in the <strong>pore time</strong> <M>{"\\tau_p = R_p C_{tot}"}</M> (the resistance of the liquid along the pores times their total capacitance). Early on only the part near the mouth is charged, and the mouth is always the most polarised point: the window edge is reached there first, while the deep wall is still nearly empty. So a short pulse delivers less than the storage capacity promises. This is a model (after de Levie’s description of porous electrodes) with uniform pores and no reactions inside the window, and what follows are its consequences, not measurements.</Prose>

<div className="nti-branch">
<p className="nti-branch-head">Deeper: the pore in symbols. A first reading can skip to the curves below.</p>
<Prose>The wall voltage obeys the diffusion equation along the pore, with the current entering at the mouth and none leaving at the bottom. Its solution for a current step <M>{"I"}</M>, read at the mouth, is a series:</Prose>
<Equation>{"V_{\\text{mouth}}(t) = \\frac{I}{C_{tot}}\\left[t + \\frac{\\tau_p}{3} - \\frac{2\\tau_p}{\\pi^2}\\sum_{m=1}^{\\infty}\\frac{e^{-m^2\\pi^2 t/\\tau_p}}{m^2}\\right]"}</Equation>
<Prose>At <M>{"t"}</M> = 0 the sum is <M>{"\\pi^2/6"}</M>, so the bracket is 0, as it must be. For long times the exponentials vanish and the bracket is <M>{"t + \\tau_p/3"}</M>: the whole wall charges evenly, plus a fixed lead at the mouth. For short pulses, <M>{"t_w \\ll \\tau_p"}</M>, it is <M>{"2\\sqrt{t_w\\tau_p/\\pi}"}</M>. The charge a pulse of width <M>{"t_w"}</M> can deliver before the mouth reaches the window edge <M>{"\\Delta V"}</M> is therefore <M>{"Q_{\\lim} = \\Delta V\\,C_{tot}\\,t_w/[\\ldots]"}</M>, and the storage rule <M>{"\\Delta V\\,C_{tot}"}</M> overstates it by the bracket over <M>{"t_w"}</M>.</Prose>
<Prose>The same pore has an impedance <M>{"R_p\\coth\\!\\sqrt{j2\\pi f\\tau_p}\\,/\\sqrt{j2\\pi f\\tau_p}"}</M>, so a spectrum shows an apparent capacitance <M>{"C(f) = -1/(2\\pi f\\,\\mathrm{Im}\\,Z)"}</M> that falls at high frequency as <M>{"C_{tot}\\sqrt{2/(2\\pi f\\tau_p)}"}</M>. Setting <M>{"\\Delta V\\,C(f)"}</M> equal to the short-pulse <M>{"Q_{\\lim} = \\Delta V\\,C_{tot}\\sqrt{\\pi t_w/\\tau_p}/2"}</M> gives</Prose>
<Equation>{"f = \\frac{4}{\\pi^2\\,t_w} \\approx \\frac{0.405}{t_w}"}</Equation>
<Prose>the frequency at which a spectrum’s capacitance equals what a pulse of width <M>{"t_w"}</M> can deliver. We derived it before computing anything; it is exact for short pulses by construction, so its only real content is how far off it is at intermediate pore times.</Prose>
<p className="nti-branch-end">End of the deeper part.</p>
</div>

<Prose>The curves below give each reading’s charge divided by the true limit, against pore time over pulse width. Everything but the 1 kHz readings depends on that ratio alone, so one plot covers every coating and every pulse in the model. The 1 kHz readings also depend on the pulse width itself, so they cannot be drawn as one curve here and are left out of the plot; their ranges over the whole grid follow below it.</Prose>

<PoreCurvesFigure />

<Prose>The storage rule is right when the pores are fast (left) and climbs without limit when they are slow; it passes twice the truth where the pore time is {d2(e3.storage_crosses_2)} times the pulse width, and on our grid of pore times from 1 µs to 100 ms and pulses from 20 µs to 5 ms it reached {d1(X.storage.high)} times [ours]. The capacitance read off the spectrum at <M>{"1/(2\\pi t_w)"}</M>, a natural first guess, was at most {d2(X.naive.high)} times; at <M>{"4/(\\pi^2 t_w)"}</M> at most {d3(e3.matched_worst.value)}, at a pore time {d2(e3.matched_worst.ratio)} times the pulse. The 1 kHz readings depend on the pulse: the capacitance from the imaginary part at 1 kHz ran from {d2(X.imag_1k.low)} to {d2(X.imag_1k.high)} times, and the circuits lesson’s reading of the 1 kHz magnitude as a capacitance from {d2(X.c_e_1k.low)} to {d2(X.c_e_1k.high)} times, because for a large coated surface the magnitude at 1 kHz is mostly the liquid (on a flat electrode it gave {d2(e3.flat.c_e_1k.low)} to {d2(e3.flat.c_e_1k.high)}, depending on the capacitance per area). The direction agrees with what one thesis reports from the literature, that the charge limit of coatings “increased with pulse width” [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>]; that is agreement in direction only.</Prose>

<Prose>The measured rule has a catch of its own in this model. Reading the polarisation 10 µs after the current stops gives the charge time to flow from the mouth deeper into the pores, so the mouth has already relaxed when it is read. The drawing gives that rule’s charge over the truth against the delay over the pore time, for three pulse widths.</Prose>

<MeasuredCurveFigure />

<Prose>When the pores are much faster than the delay (right), nothing is lost. As the pores slow (left), the rule overstates the limit, and by more the shorter the pulse is against the delay: the largest value on our grid was {d2(MM.value)}, for a {Math.round(MM.t_w * 1e6)} µs pulse, where the 10 µs delay is half the pulse [ours, in this model]; for the 2 ms pulse it stayed at or below {up(maxOf(e3.measured_curves['2000'], r => r.ratio), 3)}. This says how the reading behaves in a model, not that any measurement in the field is wrong, and it has no safety meaning.</Prose>

<Prose>The lab draws the mouth’s voltage during and after a pulse that delivers the storage rule’s charge, against the window edge. Move the pulse width and the pore time.</Prose>

<PulseLab />

<H2>{"13. Published limits, and their conditions"}</H2>

<Prose>Staying inside the water window was the first criterion for stimulation. A series of studies in cats then reported tissue damage with charge-balanced pulses that respected it, and Shannon (1992) drew a line between damaging and non-damaging settings, as a 2024 paper describes it [source: <Src id="paper">Niederhoffer et al. 2024</Src>]:</Prose>

<Equation>{"\\log_{10} D_{ph} = k_{Sh} - \\log_{10} Q"}</Equation>

<Prose>with <M>{"D_{ph}"}</M> the charge density per phase (µC/cm², over the geometric area, <M>{"Q/S_{geo}"}</M>) and <M>{"Q"}</M> the charge per phase (µC). The 2024 paper writes that at <M>{"k_{Sh}"}</M> = 1.75 “for platinum” this line divides the plot; a 2024 thesis calls 1.75 “commonly considered” and says Shannon suggested a band from 1.5 to 1.8 [source: <Src id="paper">Niederhoffer et al. 2024</Src>; <Src id="thesis">Niederhoffer 2024, thesis</Src>]. A 2016 review gives the constant as “typically chosen between 1.5 and 2.0”, a lower value being the more cautious, and draws its own figure for flat macroelectrodes at 1.85 [source: <Src id="cogan16">Cogan et al. 2016</Src>]. The drawing puts the lines on log–log axes with the seven settings of the paper’s Table 1: a 5 mm platinum disc, 100 µs pulses. As a check of our reading of the table, its 33.2 mA row gives <M>{"Q"}</M> = 33.2 mA × 100 µs = {d2(SH[4].q_uC)} µC and <M>{"D_{ph}"}</M> = 16.92 µC/cm², so <M>{"\\log_{10}D_{ph} + \\log_{10}Q"}</M> = {d3(SH[4].k_recomputed)}, the table’s 1.75, and the area comes out at {d3(SH[4].area_cm2)} cm², the disc’s [ours].</Prose>

<ShannonFigure />

<Prose>The conditions travel with the line, and the drawing shows the first of them: the kind of electrode the data came from. The review of Cogan and colleagues traces the line to the cat studies of McCreery and colleagues (1990): platinum <strong>discs</strong> of 0.02 to 0.5 cm², 1.6 to 8 mm across [ours, from the areas], lying on the <strong>pia</strong>, the surface of the cortex, driven at 50 pulses per second with charge-balanced pulses of 0.4 ms per phase, anodic phase first [source: <Src id="cogan16">Cogan et al. 2016</Src>]. The <strong>microelectrode</strong> on the right is a different object: its tip is tens of micrometres across and sits inside the grey matter, among the cells.</Prose>
<ShannonSetupFigure />
<Prose>The other conditions, as the sources list them. The line was drawn from histology (shrunken neurons beside the electrode), using the geometric area; it does not include frequency or duty cycle; and “microelectrodes in particular do not follow” its co-dependence of charge and density [source: <Src id="cogan16">Cogan et al. 2016</Src>]. A separate limit of about 4 nC per phase was proposed for microelectrodes, and the same review warns that this line should not be given “too much significance”: it depends on frequency and duty cycle [source: <Src id="cogan16">Cogan et al. 2016</Src>]. Charge limits measured in vitro were 1.1 to 24 times higher than in vivo in the studies one thesis lists [source: <Src id="thesis">Niederhoffer 2024, thesis</Src>]. We give no limit of our own and draw no conclusion about any electrode’s safety; whether a pulse excites anything at all belongs to <a href={stimulation}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a> (planned).</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python, NumPy and SciPy on one processor thread. <code>interface.py</code> is the arithmetic of sections 3, 5, 6 and 13. <code>fit.py</code> makes the spectra and fits them (E1 for each of the eleven electrodes, E2 for three); the experiments took {d1(fits.cpu / 60)} processor minutes in all. <code>pores.py</code> is section 12. <code>summarize.py</code> collects everything into <a href={files + 'results.json'}>results.json</a> and judges the five lines. The <a href={files + 'README.md'}>README</a> lists every file, and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each input comes from.</Prose>
<Program file="interface.py" />
<Program file="interface.stdout.txt" language="text" />
<Program file="fit.py" />
<Program file="pores.py" />
<Program file="pores.stdout.txt" language="text" />
<Program file="summarize.py" />
<Program file="summarize.stdout.txt" language="text" />

<Prose>The fits use <code>scipy.optimize.least_squares</code>. The same fit written out by hand, as the Levenberg–Marquardt method (linearise, take a step, keep it if the sum of squares falls and trust the linearisation more, otherwise trust it less), gives the same parameters on one spectrum:</Prose>
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<Prose>The library adds bounds, scaling and stopping rules that the hand-written loop does without, and it is what we used for the {L4.pooled.n} spectra. Dedicated packages for fitting impedance circuits exist; none is installed here, so we did not run one.</Prose>

<Answer />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>The first two need a calculator; three and six need the programs. None of the answers is on the page.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A smaller disc in the same liquid"}</H3>
<Prose>A 4 mm platinum disc reads 70 Ω at 100 kHz in a liquid of unknown resistivity. Give the resistivity; then the high-frequency plateau of a 0.4 mm disc in the same liquid; and say which way a recess around the small disc would move your answer.</Prose>
<details><summary>Hint</summary><Prose>Use the disc formula both ways; the radius is half the diameter.</Prose></details>
<details><summary>Solution</summary><Prose>ρ<sub>el</sub> = 70 Ω × 4 × 2 mm = 0.56 Ω·m. For a<sub>disc</sub> = 0.2 mm, 0.56 ÷ (4 × 0.0002) = 700 Ω: ten times the large disc, because the plateau scales as one over the radius. A recess adds liquid in a narrow channel in front of the disc, so the real plateau would be higher than 700 Ω.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Shannon’s line for a small disc"}</H3>
<Prose>Using the 2024 paper’s form of the criterion for a square pulse, <M>{"I_c = \\sqrt{S_{geo}\\,10^{k_{Sh}}/t_w}"}</M> (µA with <M>{"S_{geo}"}</M> in cm², <M>{"t_w"}</M> in s and the 10 in µC² per cm²), find the criterion’s line value of cathodic current at <M>{"k_{Sh}"}</M> = 1.5 for 100 µs pulses on a 2 mm² disc. Then name three conditions your electrode would have to share with the data behind the line before the number means anything. This is a value on a line under its conditions, never a safe current.</Prose>
<details><summary>Hint</summary><Prose>Square both sides: <M>{"I_c^2 t_w = S_{geo}\\,10^{k_{Sh}}"}</M>, which is <M>{"Q \\cdot D_{ph} = 10^{k_{Sh}}"}</M> with <M>{"D_{ph} = Q/S_{geo}"}</M>. Put 2 mm² in cm².</Prose></details>
<details><summary>Solution</summary><Prose>2 mm² = 0.02 cm². <M>{"Q^2 = S_{geo}\\,10^{1.5}"}</M> = 0.02 × 31.62 = 0.632 µC², so <M>{"Q"}</M> = 0.795 µC per phase and <M>{"I_c"}</M> = 0.795 µC ÷ 100 µs = 7.95 mA. Conditions: platinum; a macroelectrode of about 1 mm or larger (2 mm² is about 1.6 mm across, at the edge); geometric area; the frequency and duty cycle of the studies behind it, which the line does not contain; cat cortex and a histological end point.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Fit a spectrum and report what you do not know"}</H3>
<Prose>Make one spectrum with <code>fit.py</code>’s six-part model: <M>{"R_s"}</M> = 20 kΩ, the constant-phase element reading 500 kΩ at 1 kHz with <M>{"n"}</M> = 0.92, <M>{"R_{ct}"}</M> = 40 MΩ, <M>{"R_d"}</M> = 20 MΩ, <M>{"\\tau_d"}</M> = 3 s, 1 % scatter, from 0.1 Hz to 100 kHz. Fit the four-part model and report <M>{"R_{dc}"}</M> with its interval; then fit the six-part model; then say what you can honestly state about <M>{"R_{dc}"}</M>.</Prose>
<details><summary>Hint</summary><Prose>Call <code>six_part</code> to make the data and <code>fit(f, measured, 4, rng)</code> and <code>fit(f, measured, 6, rng)</code>. Compare both intervals with 60.02 MΩ, and compare both with the magnitude at 0.1 Hz.</Prose></details>
<details><summary>Solution</summary><Prose>The diffusion corner, 1/(2π × 3 s) ≈ 0.053 Hz, lies below the lowest frequency, so the spectrum never shows the diffusion part turning flat. Expect the four-part fit to give an <M>{"R_{dc}"}</M> well below 60 MΩ with an interval far narrower than its error, as in section 10. The six-part fit can only extrapolate the last decade; its interval may or may not cover 60 MΩ. The honest statement: <M>{"R_{dc}"}</M> is at least the magnitude at 0.1 Hz (a theorem), and its value needs a measurement that reaches below about 0.005 Hz, or a model of the diffusion part checked another way. We did not run this exact spectrum in preparing the page; run it and compare.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A spectrum that stops too early"}</H3>
<Prose>A spectrum ends at 1 Hz with <M>{"|Z|"}</M> = 40 MΩ and a phase of −60°. What does it allow you to say about <M>{"R_{dc}"}</M>, and which single measurement would settle it?</Prose>
<details><summary>Hint</summary><Prose>What does a phase of −60° say about how flat the magnitude is at the lowest frequency?</Prose></details>
<details><summary>Solution</summary><Prose>Only that <M>{"R_{dc}"}</M> ≥ 40 MΩ. A phase of −60° means the magnitude is still rising steeply as frequency falls, so the DC plateau is not in sight and any fitted value is an extrapolation. Measure the spectrum further down, until the phase returns towards 0° and the magnitude flattens (or measure the current under a small steady voltage held long enough to settle).</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Where the liquid and the double layer trade places"}</H3>
<Prose>Derive the hemisphere’s spreading resistance from the shells of section 6. Then, for a flat disc with a smooth double layer of 20 µF/cm² treated as an ideal capacitor and a liquid of 0.6 Ω·m, find the radius at which the liquid’s resistance equals the double layer’s impedance at 1 kHz.</Prose>
<details><summary>Hint</summary><Prose>Set ρ<sub>el</sub>/(4a<sub>disc</sub>) = 1/(2π f C π a<sub>disc</sub>²) with C per area in F/m², and solve for a<sub>disc</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>Shells: ∫ ρ<sub>el</sub> dr/(2πr²) from a<sub>disc</sub> to ∞ = ρ<sub>el</sub>/(2πa<sub>disc</sub>). Disc: ρ<sub>el</sub>/(4a<sub>disc</sub>) = 1/(2π·1000·0.2·π a<sub>disc</sub>²), with 20 µF/cm² = 0.2 F/m². So a<sub>disc</sub> = 4/(ρ<sub>el</sub> × 2π² f C) = 4/(0.6 × 2π² × 1000 × 0.2) = 4/2369 m = 1.69 mm. Discs much smaller than about 1.7 mm in radius are ruled by the double layer at 1 kHz, larger ones by the liquid.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A coating read at the pulse’s time scale"}</H3>
<Prose>A coating’s slow sweep gives <M>{"C_{tot}"}</M>. Its spectrum gives an apparent capacitance at 3 kHz of one fifth of <M>{"C_{tot}"}</M>. Using the pore model, estimate the pore time and the charge a 150 µs pulse can deliver, as a fraction of the storage rule’s, and say which assumption of the model you lean on most.</Prose>
<details><summary>Hint</summary><Prose>At high frequency <M>{"C(f) = C_{tot}\\sqrt{2/(2\\pi f\\tau_p)}"}</M>; solve for <M>{"\\tau_p"}</M>. Then use the short-pulse limit, or <code>pores.py</code>’s <code>ratios</code>.</Prose></details>
<details><summary>Solution</summary><Prose>(1/5)² = 2/(2π·3000·τ<sub>p</sub>) gives τ<sub>p</sub> = 50/(2π·3000) = 2.65 ms. Short-pulse limit: Q ÷ (ΔV C<sub>tot</sub>) = √(π t<sub>w</sub>/τ<sub>p</sub>)/2 = √(π × 0.15/2.65)/2 = 0.211, so about a fifth of the storage rule (the exact series gives nearly the same, since t<sub>w</sub> is well below τ<sub>p</sub>). The model assumes uniform pores and no reactions inside the window; real coatings have a spread of pore sizes, which the single pore time hides.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A two-electron reaction"}</H3>
<Prose>Show that the straight-line part of Butler–Volmer gives <M>{"R_{ct} = k_B T_K/(z q_e I_0)"}</M>, and find the amplitude across the interface at which a symmetric two-electron reaction’s peak current is 1 % above the straight line at 37 °C.</Prose>
<details><summary>Hint</summary><Prose>With <M>{"\\alpha_a = \\alpha_c"}</M> = ½ the bracket is <M>{"2\\sinh(x)"}</M> with <M>{"x = z q_e V_{ov}/(2k_BT_K)"}</M>. Solve <M>{"\\sinh(x)/x"}</M> = 1.01.</Prose></details>
<details><summary>Solution</summary><Prose>Expanding, <M>{"I_F \\approx I_0 (\\alpha_a + \\alpha_c) z q_e V_{ov}/(k_BT_K)"}</M> and <M>{"\\alpha_a + \\alpha_c"}</M> = 1. sinh(x)/x ≈ 1 + x²/6 = 1.01 gives x ≈ 0.2449 (exactly 0.2446, with the next term of the series). With z = 2, V<sub>ov</sub> = 2 k<sub>B</sub>T<sub>K</sub> x/(z q<sub>e</sub>) = 26.73 mV × 0.2446 = 6.54 mV: half the amplitude of a one-electron reaction.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. A number without its conditions"}</H3>
<Prose>A paper (invented for this practice) quotes a coating’s charge injection limit as “3 mC/cm²”, with no pulse width, window or preparation. List what you need before you can use it, and say for each missing item which way it could move the number.</Prose>
<details><summary>Hint</summary><Prose>Use sections 11, 12 and 13: what did the window edges, the pulse width, the reading and the area do?</Prose></details>
<details><summary>Solution</summary><Prose>Pulse width: longer pulses reach deeper into a porous coating, so a long-pulse number overstates what short pulses deliver. Window edges: wider edges raise the number (4.5 times in one thesis’s platinum example). How polarisation was read: a delayed reading can overstate it in a porous coating. Area: geometric or real; per real area the number is smaller. Liquid and preparation: in vivo limits were 1.1 to 24 times lower than in vitro in one thesis’s list. Also the electrode’s size and whether the pulse was cathodic first, and whether the anodic edge was checked too.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>T. Niederhoffer (2024), <a href="https://discovery.ucl.ac.uk/id/eprint/10199947/">Electrochemical safety of neural implants</a>, PhD thesis, University College London. Chapter 1 is a readable, referenced tour of the double layer, the Randles circuit, impedance spectra, voltammograms, pulse testing and Shannon’s criterion.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, except where a later date is given.</Prose>
<ul>
<li id="ref-paper">T. Niederhoffer and colleagues (2024), <a href="https://discovery.ucl.ac.uk/id/eprint/10190403/">Extending the understanding of Shannon’s safe stimulation limit for platinum electrodes</a>, <em>Journal of Neural Engineering</em>, accepted paper as posted by the university (CC BY 4.0). Read: the water window “typically [−0.6 V to +0.8 V vs Ag|AgCl]”; Shannon’s equation, its square-pulse form, geometric area; 1.75 for platinum; frequency and duty cycle not included; 4 nC per phase for microelectrodes (as cited); Table 1, read on the page image.</li>
<li id="ref-thesis">T. Niederhoffer (2024), <a href="https://discovery.ucl.ac.uk/id/eprint/10199947/">Electrochemical safety of neural implants: in vitro study of platinum electrodes behaviour near Shannon’s safe stimulation limit</a>, PhD thesis, UCL. Read: the double layer, Butler–Volmer, the Randles model, the disc and hemisphere formulas (as cited from Newman 1966 and Hall 1975), the constant-phase and Warburg elements, impedance amplitudes and range (as cited), polarisation read after the access voltage (as cited), platinum’s reactions, the Ag|AgCl reference, Shannon’s band, the in-vitro and in-vivo gap, the 5 mm disc’s fitted values (25 µF, exponent 0.89, about 60 Ω in phosphate-buffered saline; 18 µF, 0.94, 55 Ω in 0.9 % saline), the 1 mm disc’s plateau, the coating review, the 4.5-fold window effect and the water windows of the table in section 11.</li>
<li id="ref-cogan16">S. F. Cogan, K. A. Ludwig, C. G. Welle and P. Takmakov (2016), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5386002/"><em>Tissue damage thresholds during therapeutic electrical stimulation</em></a>, Journal of Neural Engineering 13, 021001, read in full on PMC on 29 December 2026: Shannon’s equation and its constant “typically chosen between 1.5 and 2.0”, its origin in McCreery and colleagues’ data (platinum discs of 0.02 to 0.5 cm² on the pial surface, 50 pulses per second, 0.4 ms per phase), its Fig. 1 at 1.85, the factors the equation leaves out, microelectrodes not following it, and its caution about the 4 nC per phase line.</li>
<li>S. F. Cogan (2008), <em>Neural stimulation and recording electrodes</em>, Annual Review of Biomedical Engineering 10, 275; D. R. Merrill, M. Bikson and J. G. R. Jefferys (2005), <em>Electrical stimulation of excitable tissue: design of efficacious and safe protocols</em>, Journal of Neuroscience Methods 141, 171; A. Franks and colleagues (2005), <em>Impedance characterization and modeling of electrodes for biomedical applications</em>, IEEE Transactions on Biomedical Engineering 52, 1295. Abstracts only: the standard treatments of this topic, which we could not read in full.</li>
<li>Wikipedia, <a href="https://en.wikipedia.org/wiki/Butler%E2%80%93Volmer_equation">Butler–Volmer equation</a>, <a href="https://en.wikipedia.org/wiki/Randles_circuit">Randles circuit</a> and <a href="https://en.wikipedia.org/wiki/Double_layer_(surface_science)">Double layer (surface science)</a>: the equation and its limits, the circuit’s parts and the Warburg line, Gouy–Chapman’s failure and Stern’s combination.</li>
<li>The electrodes of section 10 and their sources: <a href={circuits}>Physical Units and Circuit Foundations for Neural Engineering</a>.</li>
<li>Not read: C. Boehler and colleagues (2020), <em>Tutorial: guidelines for standardized performance tests for electrodes intended for neural interfaces and bioelectronics</em>, Nature Protocols 15, 3557; the publisher’s server did not answer (29 December 2026). It would have checked the impedance amplitudes and test settings that this page quotes only as the thesis above cites them.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Readiness />
<Prose>Lessons that continue from here: <a href={materials}>Neural Interface Materials, Mechanics and Foreign-Body Response</a> for what tissue and time do to the surface; <a href={amplifiers}>Biopotential Amplifiers, Analog Front Ends and ADC Design</a> for the input the electrode feeds, its bias currents and offsets; <a href={stimulation}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a> (planned) for what a pulse does to axons; <a href={intracranial}>Intracranial Recording: ECoG, Depth Electrodes and High-Density Probes</a> (planned) for electrodes in use; and back to <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> for where all of this fits.</Prose>
</section>
</div>,
};

export default lessonDefinition;
