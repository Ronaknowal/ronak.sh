import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { acc, ARMS, cellOf, ChainFigure, ClaimsFigure, LeakFigure, PsychometricFigure, StepsFigure, TimelinesFigure, RocFigure, SHORT, SpreadsFigure, TrialsFigure } from '../../components/lesson-labs/psychophysics-reading-flow/PsyFigures.jsx';
import { DesignsFigure } from '../../components/lesson-labs/psychophysics-reading-flow/PsySetupFigures.jsx';
import { SpreadsLab, StaircaseLab } from '../../components/lesson-labs/psychophysics-reading-flow/PsyLabs.jsx';
import { Table } from '../../components/lesson-labs/psychophysics-reading-flow/PsyShared.jsx';
import { results } from '../psychophysics-results.js';
import { Phi, aimLevel, z } from '../psychophysics-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/psychophysics/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const metrics = topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae'), probability = topic('probability-distributions-bayes-theorem'), tests = topic('hypothesis-testing-confidence-intervals'), design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), signalling = topic('neurons-synapses-neural-signaling'), plasticity = topic('plasticity-sensory-systems-motor-systems'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), stimulation = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits'), prostheses = topic('sensory-neuroprostheses-hearing-vision-and-somatosensory-feedback'), decoding = topic('movement-speech-sensory-state-decoding'), decodingEval = topic('neural-decoding-evaluation-subject-splits-leakage-and-operational-metrics');

/* Every simulated number is read from the results module (written from the final runs by judge.py)
 * and rounded once, here. Exact values come from the model's formulas. */
const R = results;
const share = (cond, arm, sig = 1.0, spoons = 400, lapse = 0.0) => cellOf(sig, lapse, spoons, cond).arms[arm].share;
const s = (cond, arm, sig, spoons, lapse) => acc(share(cond, arm, sig, spoons, lapse));
const pc100 = v => `${(100 * v).toFixed(1)}%`;
const line = id => R.lines.find(l => l.id === id);
const held = id => (line(id).pass ? 'held' : 'failed');
const ex = (sig, name) => R.exact.find(r => r.sig === sig && r.condition === name);
const b = (spoons, method) => R.b.find(r => r.spoons === spoons && r.method === method);
const pct = v => `${v >= 0.05 ? '+' : v <= -0.05 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;
const base1 = ex(1.0, 'baseline'), will1 = ex(1.0, 'willingness only'), sense1 = ex(1.0, 'sense only'), both1 = ex(1.0, 'sense up, more cautious'), caut1 = ex(1.0, 'more cautious only');
const will125 = ex(1.25, 'willingness only'), caut125 = ex(1.25, 'more cautious only');
const x50a = aimLevel('yesno', 1.0), x50b = aimLevel('yesno', 0.5), x707 = aimLevel('two2', 1.0), x794 = aimLevel('two3', 1.0);
const corrected = line => (line + z((1 + (1 - Phi(line))) / 2)) ** (1 / 1.5), gcA = corrected(1.0), gcB = corrected(0.5);
const passed = R.lines.filter(l => l.pass).length;
const slope125 = cellOf(1.25, 0.0, 400, 'C0').fitted_slope, slope1 = cellOf(1.0, 0.0, 400, 'C0').fitted_slope;
const yn1 = b(640, '1-up-1-down (yes/no)'), yn1s = b(160, '1-up-1-down (yes/no)'), lim = b(640, 'limits, rising (yes/no)'), gfit = b(640, 'levels, guess-corrected fit (yes/no)');
const nofit = b(640, 'levels, fit without lapse (two spoons)'), freefit = b(640, 'levels, fit with free lapse (two spoons)');
const twoLeaks = R.b.filter(r => r.method.includes('two spoons')).map(r => Math.abs(r.leak_pct));
/* Bounds are rounded outwards, so that "at most" and "between" hold for the unrounded values. */
const upTo1 = v => (Math.ceil(v * 10 - 1e-9) / 10).toFixed(1);
const accUp = v => acc(Math.ceil(v * 1000 - 1e-9) / 1000), accDown = v => acc(Math.floor(v * 1000 + 1e-9) / 1000);
const maxTwoLeak = Math.max(...twoLeaks), twoBound = upTo1(maxTwoLeak);
const c0Shares = R.a.filter(r => r.condition.startsWith('C0')).flatMap(r => ARMS.map(([k]) => r.arms[k].share));
const lapseMove = Math.max(...ARMS.map(([k]) => Math.abs(share('C1', k, 1.0, 400, 0.04) - share('C1', k))));
const ext = (d, c) => R.extreme.find(e => e.dprime === d && e.c === c);

export default {
  title: 'Psychophysics and Signal Detection for Neural Engineering',
  readTime: '~45 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="psy-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Probability Distributions & Bayes’ Theorem (the normal distribution, Φ and its inverse) and Neuroscience Experimental Design, Pseudoreplication and Statistical Power (what counts as an independent sample). The confusion matrix and the ROC curve of Evaluation Metrics are used and linked, not taught again.">Learn to measure what a person perceives in a way that a change in their willingness to say “yes” cannot fake: hits and false alarms, d′ and the criterion, forced choice and ratings, psychometric functions, thresholds and staircases, and what a stimulation study has to record before it may say that perception changed.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 11. The part marked “Deeper” can be skipped; nothing later needs it.</Prose>

<Prose>A friend tastes spoonfuls of soup with her eyes shut. Into some spoons you have stirred a pinch of salt; into others nothing. Last week she said “salty” to half of the salted spoons. This week she says it to {Math.round(100 * will1.p_hit)} in 100. Did her tongue get better, or is she simply readier to say yes?</Prose>

<Prose>An engineer meets the same question in another form. Suppose a new pattern of stimulation through a sensory implant makes people say “I felt it” more often than the old one. Did the device improve what they perceive, or did something change how willing they are to report a faint sensation? And when a study quotes the smallest current that is felt, a threshold, how should it be measured so that the answer does not move with that willingness?</Prose>

<Prose><strong>Nothing on this page is a claim about real taste, about any device or about any person’s experience.</strong> The taster is a simulation whose rules are printed here, and every number about her is invented. Two published studies appear in section 10; both are animal studies, and they are quoted for how they were run, not for what they found. The page marks where each number comes from: <strong>[source]</strong> for a paper, named where it is used and linked to its entry in the technical references, <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation.</Prose>

<Prose>In brief. The share of salted spoons she calls salty, <strong>the yes share</strong>, cannot answer the question in either direction: in our simulation it claimed an improvement in {s('C1', 'yes share')} of experiments when only her willingness moved, and in {s('C3', 'yes share')} when her sense really rose but she grew more cautious. The plain fixes that also count the blank spoons, <strong>percent correct</strong> and <strong>hits minus false alarms</strong>, claimed in {s('C1', 'percent correct')} and {s('C1', 'hits minus false alarms')} when only willingness moved, against the .05 a fair test allows; the <strong>guess-corrected yes share</strong> (added after our first runs) in {s('C1', 'guess-corrected yes share')}. Two things held at about .05: <strong>d′</strong>, the distance between the two spreads of sensation ({s('C1', "d'")}), and <strong>the two-spoon choice</strong>, which asks only which of two spoons is saltier and needs no model ({s('C1', 'two spoons, same spoons')}). d′ holds only when salted and blank spoons give equally wide spreads; with a salted spread 1.25 times as wide [choice], a taster who merely grew more cautious “improved” by d′ in {s('C4', "d'", 1.25)} of experiments while the two-spoon choice stayed at {s('C4', 'two spoons, same spoons', 1.25)}. Of the measures that resist willingness, her sureness ratings found a real change most often at an equal count of spoons, and the two-spoon choice at an equal count of answers; ratings resist most of her willingness, though the area under her rating curve, counted from her steps, leaked a little when she grew readier ({s('C1', 'counted rating area')}). A threshold, finally, is only a threshold of a stated task: the pinch she calls salty half the time moved by {pct(yn1.leak_pct)} with her willingness alone, the same with its bottom pegged to the false-alarm share (added after our first runs) by {pct(gfit.leak_pct)}, and the simplest rule, adding salt until her first “salty”, ended at about half that level; the two-spoon thresholds moved by at most {twoBound}%.</Prose>

<H2>{"1. The spoons she should have said no to"}</H2>

<Prose>Start with the biology, briefly. A sense does not deliver a verdict; it delivers a signal that varies from moment to moment even when nothing is there. <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> showed the same thing in a recording, which is noisy with no input at all, and <a href={plasticity}>Plasticity, Sensory Systems &amp; Motor Systems</a> what a sense hands on to a device at the sensing end. On this page that variability sits inside the taster: a pinch of salt adds a little to a sensation that already wobbles, and she has to decide whether what she tastes is enough to call salty. That decision is the part that can change without her tongue changing.</Prose>

<ChainFigure />

<Prose>Follow one spoon down the chain. The tongue and the nerve add their wobble, so what arrives is one number, the white dot, drawn from the blue spread if the spoon was salted and from the grey one if it was blank. She compares that number with her line, the amber mark, and answers. Two things in the drawing can change from one week to the next: how far apart the spreads are, which is settled above the line, and where the line stands. The rest of the page gives them names and keeps them apart.</Prose>

<Prose>Each spoon ends in one of four ways. A salted spoon called salty is a <strong>hit</strong>; called not salty, a <strong>miss</strong>. A blank spoon called salty is a <strong>false alarm</strong>; called not salty, a <strong>correct rejection</strong>. The drawing counts twelve invented spoons into the four cells.</Prose>

<TrialsFigure />

<Prose>The <strong>hit share</strong> p<sub>hit</sub> is hits over salted spoons, and the <strong>false-alarm share</strong> p<sub>fa</sub> is false alarms over blank spoons. They are the true positive rate and the false positive rate of the confusion matrix in <a href={metrics}>Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)</a>, which also shows how their denominators carry their meaning. What is new here is only this: in an experiment on a person, the bottom row exists only if the experimenter puts blank spoons in. A spoon with nothing in it is a <strong>blank spoon</strong>, or a <strong>catch trial</strong>; in a stimulation study it is a <strong>sham</strong> trial, in which everything happens except the stimulus. An experiment without them reports the yes share and nothing that can tell sense from willingness.</Prose>

<H2>{"2. Two spreads and a line"}</H2>

<Prose>With both shares in hand, one picture explains them. Give every spoon a number for the sensation it causes. Blank spoons give sensations spread around 0; salted spoons give sensations spread around a higher mean. She draws a line and says “salty” whenever the sensation lies right of it.</Prose>

<SpreadsFigure />

<Prose>In our taster both spreads are normal, the blank one with mean 0 and width 1, so that every sensation is measured in widths of the blank spread [choice]. The salted spread has mean μ and width σ<sub>sig</sub>. Her line stands at height c + μ/2 above the blank mean: c is the <strong>criterion</strong>, measured from the point halfway between the two means, so that c = 0 is a taster who favours neither answer, c &gt; 0 a cautious one and c &lt; 0 one ready to say yes. With Φ the standard normal distribution function from <a href={probability}>Probability Distributions &amp; Bayes’ Theorem</a>, the two shares are the two areas right of the line:</Prose>

<Equation>{"p_{\\text{fa}} = 1-\\Phi\\!\\left(c+\\tfrac{\\mu}{2}\\right),\\qquad p_{\\text{hit}} = 1-\\Phi\\!\\left(\\frac{c-\\tfrac{\\mu}{2}}{\\sigma_{\\text{sig}}}\\right)."}</Equation>

<Prose>When the two spreads are equally wide (σ<sub>sig</sub> = 1), these can be turned round. Write z for the inverse of Φ. Then z(p<sub>hit</sub>) = μ/2 − c and z(p<sub>fa</sub>) = −μ/2 − c, so the difference gives the distance between the means and the sum gives the criterion:</Prose>

<Equation>{"d' = z(p_{\\text{hit}}) - z(p_{\\text{fa}}) = \\mu,"}</Equation>

<Equation>{"c = -\\tfrac{1}{2}\\big(z(p_{\\text{hit}}) + z(p_{\\text{fa}})\\big)."}</Equation>

<Prose><strong>d′</strong> (“d-prime”; the prime belongs to the symbol) is her <strong>sense</strong>: how far a pinch moves her sensation, in widths of its own wobble. c is her <strong>willingness</strong>. Moving the line changes both shares and leaves d′ alone; that is the whole reason for computing it. In our taster’s first week the pinch gives μ = 1 and her line stands at 1.0 (c = +0.5): p<sub>hit</sub> = {acc(base1.p_hit)} and p<sub>fa</sub> = {acc(base1.p_fa)}. In the second week her line moves to 0.5 (c = 0) and nothing else: p<sub>hit</sub> = {acc(will1.p_hit)}, p<sub>fa</sub> = {acc(will1.p_fa)}, and d′ is {will1["d'"].toFixed(2)} in both weeks [ours, exact].</Prose>

<Prose>Move each dial and watch what the measures say. Her sense and her willingness can be set independently here, which no real experiment allows.</Prose>

<SpreadsLab />

<Prose>Set her sense to 1 and move only her willingness: the hit share runs from near 0 to near 1, while d′ stays put. Then widen the salted spread and move her willingness again: now d′ moves too. Section 5 returns to that.</Prose>

<H2>{"3. The scoreboard"}</H2>

<Prose>A formula that stays put on paper may still be noisy on 100 spoons. So we let the taster live through two weeks many times, in five conditions, and asked nine measures, each with its usual test, whether her sense had improved.</Prose>

<ul>
<li><strong>C0</strong>: nothing changes (μ = 1, line at 1.0 both weeks), the control.</li>
<li><strong>C1</strong>: only her willingness moves; her line drops from 1.0 to 0.5.</li>
<li><strong>C2</strong>: only her sense moves; μ rises from 1.0 to 1.5.</li>
<li><strong>C3</strong>: her sense rises to 1.5 and she grows more cautious; her line rises to 1.6.</li>
<li><strong>C4</strong>: she only grows more cautious; her line rises to 1.5.</li>
</ul>

<Prose>Each week has 200 salted and 200 blank spoons, and on every spoon she also says how sure she is, on six steps from “sure it is salty” to “sure it is not”. Her six steps are cut at her line and at 0.5 and 1 widths either side of it, so that her whole scale moves with her line [choice].</Prose>

<StepsFigure />

<Prose>In the drawing the solid amber cut is her line and the dashed ones stand 0.5 and 1 widths either side of it; a sensation falling between two cuts gets that step’s number. The measures, each named after what it computes:</Prose>

<ul>
<li><strong>the yes share</strong> p<sub>hit</sub>: the only number an experiment without blank spoons has;</li>
<li><strong>percent correct</strong> over all spoons, and <strong>hits minus false alarms</strong>, p<sub>hit</sub> − p<sub>fa</sub>: the plain counts that use the blank spoons;</li>
<li><strong>the guess-corrected yes share</strong> (p<sub>hit</sub> − p<sub>fa</sub>)/(1 − p<sub>fa</sub>), which treats every false alarm as a guess and removes the same rate of guessing from the hits. Added after our first runs, when we asked which simple measure had not been tried;</li>
<li><strong>d′</strong> from the two shares, after adding 0.5 to each count and 1 to each total so that no share is 0 or 1 (the log-linear rule, section 8);</li>
<li><strong>the counted rating area</strong>: the area under her ROC, built from her six sureness steps (section 5), counted as the share of salted-blank pairs in the right order; and <strong>the fitted rating area</strong>, the same area read from a straight line through her points on z axes, added before the final runs, after the design was checked;</li>
<li><strong>the two-spoon choice</strong>: fresh trials in which she tastes two spoons, one salted, and says which is saltier. Shown twice: with the same number of spoons (200 trials) and with the same number of answers (400 trials).</li>
</ul>

<Prose>Each measure claims “her sense improved” when its one-sided test at 5% says so, with the standard error that is usual for it (a two-proportion test for shares, the delta method for d′ and for the guess-corrected share, the Hanley–McNeil formula for areas). A fair test claims in 5 of 100 pairs when nothing changed. Every cell below is 200,000 pairs of weeks: ten seeds of 20,000, fixed before the seeds were opened.</Prose>

<ClaimsFigure />

<Table caption="Share of 200,000 pairs of weeks in which each measure claims that her sense improved; 400 spoons a week, equal spreads, no lapses [ours]" headings={['measure', 'C0 nothing changes', 'C1 willingness only', 'C2 sense only', 'C3 sense up, more cautious', 'C4 more cautious only']} rows={ARMS.map(([k, name]) => [name, ...['C0', 'C1', 'C2', 'C3', 'C4'].map(cond => s(cond, k))])} />

<Prose>Read the table by its columns. In C1 the yes share is fooled almost every time. Percent correct and hits minus false alarms claim {s('C1', 'percent correct')} and {s('C1', 'hits minus false alarms')}: more than twice what a fair test allows. In C3 the yes share says she got worse; percent correct and hits minus false alarms catch the real improvement in only {s('C3', 'percent correct')} and {s('C3', 'hits minus false alarms')} of pairs. d′ and the two-spoon choice claim about .05 in C0, C1 and C4 and catch C2 and C3 most of the time.</Prose>

<Prose>Why should the plain counts fail when they do use the blank spoons? With as many salted as blank spoons, percent correct is ½[Φ(μ − line) + Φ(line)]. Its slope in the line is ½[φ(line) − φ(μ − line)], zero where the line stands halfway, at μ/2, and that point is a maximum. Hits minus false alarms has the same slope up to the factor ½. Both are therefore largest for a taster who favours neither answer. Our taster starts cautious (c = +0.5); when she relaxes to c = 0, percent correct rises from {acc(base1['percent correct'])} to {acc(will1['percent correct'])} and hits minus false alarms from {acc(base1['hits minus false alarms'])} to {acc(will1['hits minus false alarms'])} with an unchanged tongue [ours, exact]. A taster who stops being over-cautious simply scores better. When the numbers of salted and blank spoons differ, the best line moves away from the halfway point, and the same reasoning applies around that point.</Prose>

<Prose>The guess-corrected share fails worse: {s('C1', 'guess-corrected yes share')} in C1 (line A8 of the success lines {held('A8')}: above .10 and below the yes share). It assumes that a false alarm is a pure guess, made without any sensation, which is not how our taster, or the two-spread picture, works: her false alarms come from blank spoons that happened to taste salty.</Prose>

<Prose>The ratings need a sentence of their own. The counted rating area claimed {s('C1', 'counted rating area')} in C1: above .05, though below its line of .08 fixed beforehand (line A1 {held('A1')}). We read the excess as a property of our world rather than of ratings: her six cuts move rigidly with her line, so when the line drops, the outermost cuts cover a different stretch of the curve and the counted area, which joins her points with straight segments, changes a little. This explanation was not tested by a separate run. Its planned repair, the fitted area, claimed {s('C1', 'fitted rating area')} (line A7, at most .07, {held('A7')}). But the final runs showed something no line was written for: when she only grew more cautious (C4), the fitted area claimed {s('C4', 'fitted rating area')}, and {s('C4', 'fitted rating area', 1.25)} with the wider salted spread, where the counted area claimed {s('C4', 'counted rating area')}. Each area leaks where the other does not, so neither is clean in our world; we saw this after the final runs and did not test a reason. Where her sense did change, the ratings found it most often of the measures that resist willingness, at an equal count of spoons: {s('C2', 'counted rating area')} in C2 against {s('C2', "d'")} for d′ and {s('C2', 'two spoons, same spoons')} for the two-spoon choice on the same spoons (line A5 {held('A5')}). Of all nine measures, the yes share ({s('C2', 'yes share')}) and the guess-corrected share ({s('C2', 'guess-corrected yes share')}) found this change most often, because nothing but her sense moved in C2; we saw this only after the final runs, and it is why the claim for the ratings is restricted to the measures that resist willingness. Each rating answer asks more of the taster than a yes or a no, so this is equal spoons, not equal effort; and at an equal number of answers the two-spoon choice found it in {s('C2', 'two spoons, same answers')}.</Prose>

<Prose>One more check. A test that claims 5 in 100 when nothing changes should do so in every world; in C0 every measure claimed between {accDown(Math.min(...c0Shares))} and {accUp(Math.max(...c0Shares))} across both spreads, both sizes and both lapse shares (line A6 {held('A6')}). With 100 spoons a week instead of 400 the pattern is the same and weaker: in C1 the yes share claimed {s('C1', 'yes share', 1.0, 100)}, percent correct {s('C1', 'percent correct', 1.0, 100)}, d′ {s('C1', "d'", 1.0, 100)}. A lapse share of 0.04, a spoon answered at random, lowered how often a real change was found and moved no false claim in C1 by more than {accUp(lapseMove)}.</Prose>

<H2>{"4. Two spoons: change the task, not the formula"}</H2>

<Prose>A cleverer formula is one way out. Changing the question is another. Give her two spoons, one salted, and ask only which is saltier. There is no “yes” to be willing about.</Prose>

<TimelinesFigure />

<Prose>Read the two timelines from left to right. In yes/no she tastes one spoon and must decide whether it earns a yes, and that is where her line acts. With two spoons she tastes both and names the saltier; the question never asks how willing she is, and the only bias left is a lean towards the first spoon, the salmon note, which the statement below deals with.</Prose>

<Prose>Her sensations are S from the salted spoon and B from the blank one, and she is right when S &gt; B. S − B is normal with mean μ and variance 1 + σ<sub>sig</sub><sup>2</sup>, so</Prose>

<Equation>{"p_{\\text{correct}} = \\Phi\\!\\left(\\frac{\\mu}{\\sqrt{1+\\sigma_{\\text{sig}}^2}}\\right),"}</Equation>

<Prose>which with equal spreads is Φ(d′/√2).</Prose>

<Prose>At d′ = 1 that is {acc(base1.area)}; at d′ = 1.5, {acc(sense1.area)} [ours, exact]. Her line does not appear at all.</Prose>

<div className="psy-statement">
<Prose><strong>A preference can only lower the two-spoon score, under one condition.</strong> Suppose she leans towards the first spoon by an amount b, choosing it whenever S − B &gt; b in one order and whenever S − B &gt; −b in the other. With the spoons in random order and equal spreads, her score is ½[Φ((μ − b)/√2) + Φ((μ + b)/√2)]. Its slope in b is proportional to φ((μ + b)/√2) − φ((μ − b)/√2), which is negative for every b &gt; 0 when μ &gt; 0, so the score is largest at b = 0. <strong>Condition:</strong> the difference of the two sensations is normal, symmetric and single-peaked about a positive mean. The two-spoon score itself needs no model to be computed; this proof that a bias cannot raise it uses the model.</Prose>
</div>

<Prose>This percent correct is also an old friend. The area under an ROC curve is the share of positive-negative pairs that a score puts in the right order, as <a href={metrics}>Evaluation Metrics</a> shows for a classifier. The two-spoon choice runs exactly that comparison, one salted-blank pair at a time, on the taster’s tongue: its expected score is the area under her ROC. The price is that every answer costs two spoons.</Prose>

<H2>{"5. Her ROC, and where d′ stops"}</H2>

<Prose>She can also tell us how sure she was. Her six sureness steps give five cuts, and each cut is a line of its own: the share of salted spoons above it against the share of blank spoons above it. Five points of one curve, her <strong>ROC</strong>, come from one session. <a href={metrics}>Evaluation Metrics</a> builds the same curve from a classifier’s scores; here the scores are her own.</Prose>

<RocFigure />

<Prose>Moving her line moves her points along the curve, never off it: both weeks’ points lie on the same curve, which is why the area under it does not care about her willingness. On z axes the curve becomes a straight line, z(p<sub>hit</sub>) = μ/σ<sub>sig</sub> + z(p<sub>fa</sub>)/σ<sub>sig</sub>, with slope 1/σ<sub>sig</sub>. That slope is a check of the equal-spread assumption that d′ rests on: 1 when the spreads are equal, 0.8 when the salted spread is 1.25 wide. In our runs the median fitted slope was {slope1.toFixed(2)} and {slope125.toFixed(2)} [ours].</Prose>

<Prose>Why does the slope matter? With unequal spreads, d′ computed from the two shares is</Prose>

<Equation>{"z(p_{\\text{hit}}) - z(p_{\\text{fa}}) = \\frac{\\mu}{\\sigma_{\\text{sig}}} + \\left(c+\\frac{\\mu}{2}\\right)\\left(1-\\frac{1}{\\sigma_{\\text{sig}}}\\right),"}</Equation>

<Prose>and it moves with her line. At σ<sub>sig</sub> = 1.25 a line raised from 1.0 to 1.5 turns d′ from 1.00 into {caut125["d'"].toFixed(2)} with no change of sense, and a line lowered to 0.5 turns it into {will125["d'"].toFixed(2)} [ours, exact]. In the scoreboard’s unequal world, the cautious-only condition C4 made d′ claim an improvement in {s('C4', "d'", 1.25)} of pairs (line A4 {held('A4')}), while the two-spoon choice claimed {s('C4', 'two spoons, same spoons', 1.25)} and the counted rating area {s('C4', 'counted rating area', 1.25)}. This is where the description “d′ does not move with willingness” stops, with its number: it stops when the z-ROC slope is not 1. A study that cannot check the slope, because it has only yes and no, cannot know whether it is past that point.</Prose>

<H2>{"6. The psychometric function: a threshold names its level"}</H2>

<Prose>Everything so far used one pinch size. A device engineer usually wants the opposite: the smallest stimulus that works. Let the pinch vary. In our taster a pinch of x grams of salt per litre (g/L) moves her sensation by μ(x) = (x / 1 g/L)<sup>1.5</sup> widths [choice], so 1 g/L is the pinch at d′ = 1. Plotted against x, the share of “salty” answers is the <strong>psychometric function</strong> p<sub>yes</sub>(x) of the yes/no task, and the share of right answers is p<sub>correct</sub>(x) of the two-spoon task.</Prose>

<PsychometricFigure />

<Prose>Three parts of such a curve have names. Its <strong>bottom</strong>, p<sub>guess</sub>, is where it starts at no salt: her false-alarm share in yes/no, one half with two spoons. Its <strong>top</strong> is 1 − p<sub>lapse</sub>, where p<sub>lapse</sub> is the share of trials answered at random whatever the stimulus, because she sneezed or looked away. Its middle is where a <strong>threshold</strong> is read, and a threshold is always a level on a stated curve: “50% ‘salty’ in yes/no”, “70.7% correct with two spoons”, never “the threshold”.</Prose>

<Prose>The yes/no threshold moves with her line. She says “salty” to half the pinches where μ(x) equals her line, so x<sub>50</sub> = 1 g/L × (line)<sup>1/1.5</sup>: {x50a.toFixed(2)} g/L with her line at 1.0, {x50b.toFixed(3)} g/L at 0.5, a drop of {(100 * (1 - x50b / x50a)).toFixed(1)}% with no change of sense [ours, exact]. The two-spoon curve contains no line, so any level read from it stays where it is.</Prose>

<Prose>A common repair pegs the curve’s bottom to the false-alarm share and reads the threshold where the corrected curve, (p<sub>yes</sub>(x) − p<sub>fa</sub>)/(1 − p<sub>fa</sub>), reaches one half. On our taster that halves the move without removing it: with her line at 1.0 the corrected half-way point is at {gcA.toFixed(3)} g/L, with her line at 0.5 at {gcB.toFixed(3)} g/L, a drop of {(100 * (1 - gcB / gcA)).toFixed(1)}% [ours, exact]. Like the guess-corrected share it treats false alarms as guesses made without sensation.</Prose>

<H2>{"7. Staircases"}</H2>

<Prose>Measuring a whole curve takes many spoons at many levels. A <strong>staircase</strong> goes straight to one level: after a wrong answer the next pinch is larger, after enough right answers in a row it is smaller. The rule decides where it settles. A 1-up-n-down rule steps down after n right answers in a row and up after one wrong one. It holds still on average where stepping down is as likely as stepping up, that is where the share of right answers, p<sub>correct</sub> with two spoons or p<sub>yes</sub> for a yes/no rule, raised to the power n equals ½:</Prose>

<Equation>{"p_{\\text{correct}} = 0.5^{1/n}:"}</Equation>

<Prose>50% for n = 1, 70.7% for n = 2 and 79.4% for n = 3.</Prose>

<Prose>With two spoons, 70.7% correct is d′ = √2·z(0.707) = 0.771, which on our taster is {x707.toFixed(3)} g/L; 79.4% is {x794.toFixed(3)} g/L. A 1-up-1-down rule in yes/no settles at 50% “salty”, which moves with her line. These rules are usually credited to Levitt (1971), whom we could not read; the arithmetic above is ours. The oldest rival needs no rule at all: the <strong>method of limits</strong>, rising, starts low and adds salt until she first says salty.</Prose>

<StaircaseLab />

<Prose>Choose the yes/no rule and move her willingness: the level it aims at moves with it. Choose a two-spoon rule and move it again: nothing changes. Raise the lapse share: an occasional random wrong answer pushes the staircase up for a few steps.</Prose>

<Prose>Every method then estimated a threshold many times at a budget of 160 and 640 spoons (a two-spoon trial counts as two). We noted how far each estimate moved when only her line dropped from 1.0 to 0.5, which we call <strong>the leak</strong>, and how far it moved when 5% of answers became random. Every repeat was a fresh taster; staircases ran 1,000 times per condition and seed, the fitted methods 300 times (each fit is slow), on four seeds.</Prose>

<LeakFigure spoons={640} />

<Table caption="Thresholds at 640 spoons: mean over four seeds, spread of single estimates, bias against the method’s own aim, the leak, and the shift under a lapse share of 0.05 [ours]" headings={['method', 'mean (g/L)', 'central 68% within', 'bias against its own aim', 'leak (line 1.0 → 0.5)', 'shift with lapses']} rows={R.b.filter(r => r.spoons === 640).map(r => [SHORT[r.method], r.mean.toFixed(3), `±${r.halfwidth_pct.toFixed(1)}%`, r.bias_pct === null ? 'none: it aims at no stated level' : `${pct(r.bias_pct)} of ${r.target.toFixed(3)}`, pct(r.leak_pct), pct(r.lapse_pct)])} />

<Prose>The yes/no staircase leaked {pct(yn1.leak_pct)} at 640 spoons and {pct(yn1s.leak_pct)} at 160, close to the {(100 * (x50b / x50a - 1)).toFixed(1)}% of the formula; every two-spoon method stayed within ±{twoBound}% at both budgets (line B1 {held('B1')}). The guess-corrected yes/no fit leaked {pct(gfit.leak_pct)} (line B2 {held('B2')}). The method of limits ended at {lim.mean.toFixed(3)} g/L, {(100 * (1 - lim.mean / yn1.mean)).toFixed(0)}% below the yes/no staircase’s 50% level (line B3 {held('B3')}): rising in small steps, it stops at the first “salty”, and at the smallest pinches a spoon tastes much like a blank one, which she calls salty with a share of {acc(base1.p_fa)}. That reading is ours and was not tested by a separate run. Note the yes/no staircase’s precision: its single estimates lay within ±{yn1.halfwidth_pct.toFixed(1)}%, the tightest of all, at a level her willingness moves by more than a third. Precision is not accuracy.</Prose>

<Prose>Lapses push two-spoon thresholds up, because a random wrong answer looks like a stimulus too weak to taste. Fitting the curve with a free lapse share was meant to remove that push; at 640 spoons the shift was {pct(nofit.lapse_pct)} without a lapse in the fit and {pct(freefit.lapse_pct)} with one, a difference of {R.b4.mean.toFixed(1)} points with a 95% interval over four seeds from {R.b4.low.toFixed(1)} to {R.b4.high.toFixed(1)} (line B4 {held('B4')}{line('B4').pass ? '' : ': not settled'}). Prins found in his own simulations that a freely fitted lapse rate leaves a “significant and systematic bias” in threshold and slope, and a larger one when an adaptive method places the stimuli; his remedy is to give a share of the trials at an intensity so high that performance there can be taken as perfect, which pins the lapse rate down [source: <Src id="prins">Prins 2012</Src>]. Our fitted curve has exactly the taster’s own shape, a best case that real data do not offer. With four times the spoons the fit’s spread fell from ±{b(160, 'levels, fit with free lapse (two spoons)').halfwidth_pct.toFixed(1)}% to ±{freefit.halfwidth_pct.toFixed(1)}% (line B5 {held('B5')}).</Prose>

<H2>{"8. How many spoons"}</H2>

<Prose>Every number so far came from a fixed count of spoons. How precise is d′ from a given count? By the delta method, its variance is about</Prose>

<Equation>{"\\operatorname{var}(d') \\approx \\frac{p_{\\text{hit}}(1-p_{\\text{hit}})}{n_s\\,\\varphi\\big(z(p_{\\text{hit}})\\big)^2} + \\frac{p_{\\text{fa}}(1-p_{\\text{fa}})}{n_b\\,\\varphi\\big(z(p_{\\text{fa}})\\big)^2},"}</Equation>

<Prose>with n<sub>s</sub> salted and n<sub>b</sub> blank spoons and φ the normal density. For our first week (p<sub>hit</sub> = .500, p<sub>fa</sub> = .159) that is a standard error of 0.278 at 50 + 50 spoons and 0.139 at 200 + 200 [ours]. In C2’s second week (p<sub>hit</sub> = .691, p<sub>fa</sub> = .159, d′ = 1.5) it is 0.283 and 0.141. With each week’s own error, the change of 0.5 in d′ is about 1.3 standard errors of the difference at 100 spoons a week and about 2.5 at 400 [ours]; the scoreboard’s C2 column shows what that means for how often it is found. These are trials within one taster. A claim about people needs people, counted as <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a> counts them: thousands of trials from one person are still one person.</Prose>

<p className="psy-deeper"><strong>Deeper: shares of 0 and 1.</strong> If she calls every salted spoon salty, z(1) is infinite and so is d′. Two rules are in use: replace a share of 0 or 1 by 1/(2n) or 1 − 1/(2n), or add 0.5 to every count and 1 to every total (the log-linear rule, used throughout this page). On our taster at 50 + 50 spoons [ours]: at d′ = 3 and c = +0.5 a share of 0 or 1 turned up in {pc100(ext(3, 0.5).extreme_share)} of sessions; the mean estimate was {ext(3, 0.5).loglinear_mean.toFixed(3)} with the log-linear rule and {ext(3, 0.5).half_n_mean.toFixed(3)} with the 1/(2n) rule, and dropping those sessions instead gave {ext(3, 0.5).dropped_mean.toFixed(3)} from the {pc100(ext(3, 0.5).kept_share)} kept. At d′ = 1 the three agree within {Math.max(...[0, 0.5].map(c => Math.abs(ext(1, c).loglinear_mean - ext(1, c).half_n_mean))).toFixed(2)}. Whatever rule a study uses, it should say which.</p>

<H2>{"9. What the engineer does differently"}</H2>

<Prose>Put together, the sections give a short list. Put blank (sham) trials into every yes/no experiment and report the false-alarm share beside the hit share. When the claim is about perception, prefer the two-spoon choice (a forced choice) or sureness ratings, and check the z-ROC slope before trusting d′. Quote a threshold with its task and level. Fit or bound the lapse share, and say that freeing it does not end the matter; trials at an intensity the observer always gets right pin it down. Say how shares of 0 or 1 were handled. And count people, not trials, before saying anything about people.</Prose>

<H2>{"10. Two published designs"}</H2>

<Prose>Two animal studies show what such records look like in practice. They are quoted for their design, in their own words; nothing here judges their findings.</Prose>

<Prose><strong>Rats, a yes/no task.</strong> Chandra and colleagues (2021) stimulated the sciatic nerve of rats through an implanted electrode. The rats held a nose-poke and withdrew when they detected a stimulus: a yes/no design. Some trials were not stimulated; the paper defines the stimulation rate as “the proportion of trials out of the total in which the rat was stimulated”. Withdrawals before the stimulus “did not contribute to detection statistics”. Thresholds were 50% detection points of fitted psychometric curves (“This study used the Quick function”), with a guess rate and a lapse rate, of which the paper says “γ was pegged to the rat’s detection performance level”; “the number of trials per amplitude varied from 10 to 106 trials” [source: <Src id="chandra">Chandra et al. 2021</Src>; animal]. That is the guess-corrected yes/no fit of section 6, a 50% level of a yes/no task.</Prose>

<Prose><strong>Monkeys, two intervals.</strong> Kim and colleagues (2015) stimulated somatosensory cortex in two macaques. Each trial had two intervals, and “the animal indicated which of the two stimulus intervals contained the stimulus”: the two-spoon choice. Threshold was “defined as the ICMS amplitude that yielded 75% detection performance”, from “a standard sigmoid function”, and the amplitude “was 5, 10, 15, 20, 30, 40, 50, or 80 μA and varied from trial to trial in pseudorandom order” [source: <Src id="kim">Kim et al. 2015</Src>; animal].</Prose>

<DesignsFigure />

<Prose>The drawing puts the two set-ups side by side as they stand. At the top, the rat holds its nose in the port in the chamber wall; the blue ring on its hind leg marks the electrode on the sciatic nerve, enlarged on the right as a disc whose holes the nerve’s bundles pass through. A stimulus is a current through that disc, and a withdrawal of the nose is a “yes”: the rat decides on each trial whether what it felt earns one, exactly the line of section 2. Below, the monkey sits facing its task; the blue strip on the brain beside it is somatosensory cortex, where the electrodes deliver the stimulus in one of two intervals, and the monkey only has to say which. The hardware differs, a nerve against cortex, but the decisive difference for this page is the question each animal is asked.</Prose>

<Prose>Drawn on the templates of section 4, the rats’ task is the top timeline and the monkeys’ the bottom one:</Prose>

<TimelinesFigure which="designs" />

<Prose>Both report thresholds in microamps, yet a 50% point of a yes/no task in one species and a 75% point of a two-interval task in another are not two readings of one quantity. Before the two could be set side by side one would need the same task and level, or a model that converts between them with its assumptions stated. We read no study in people with implants, and the page claims nothing about them. How a current reaches the fibres it excites belongs to <a href={stimulation}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a>, and devices at the sensing end to <a href={prostheses}>Sensory Neuroprostheses: Hearing, Vision and Somatosensory Feedback</a>.</Prose>

<H2>{"11. The answer"}</H2>

<Prose>Did her tongue get better, or is she readier to say yes? The yes share cannot tell: when only her willingness moved it claimed an improvement in {s('C1', 'yes share')} of our simulated experiments, and when her sense really rose while she grew cautious it found the improvement in {s('C3', 'yes share')}. Percent correct and hits minus false alarms, which use the blank spoons, are fooled less but still more than twice as often as a fair test allows ({s('C1', 'percent correct')} and {s('C1', 'hits minus false alarms')}), because both are largest for a taster who favours neither answer; the guess-corrected yes share is fooled in {s('C1', 'guess-corrected yes share')}. d′ held at {s('C1', "d'")} as long as the two spreads were equally wide, and failed ({s('C4', "d'", 1.25)}) when they were not. The two-spoon choice, which needs no model, held in both worlds ({s('C1', 'two spoons, same spoons')} and {s('C4', 'two spoons, same spoons', 1.25)}); a bias can only lower its score when the difference of sensations is normal and symmetric about a positive mean. Of the measures that resist willingness, her ratings found real changes most often at an equal count of spoons; their counted area leaked a little when she grew readier ({s('C1', 'counted rating area')}) and the fitted area when she grew more cautious ({s('C4', 'fitted rating area')}), the second seen only after the final runs. And a threshold is a level of a task: the 50% yes/no level moved {pct(yn1.leak_pct)} with her willingness alone, the two-spoon levels at most {twoBound}%.</Prose>

<Table caption="The page in one table" headings={['question', 'answer', 'the numbers behind it']} rows={[
  ['Can the yes share tell sense from willingness?', 'No, in either direction. It needs the blank spoons.', `claims ${s('C1', 'yes share')} when only willingness moved; finds a real rise ${s('C3', 'yes share')} when she also grew cautious [ours]`],
  ['Do the plain counts with blank spoons fix it?', 'Half way. Percent correct and hits minus false alarms peak at the halfway line; the guess-corrected share assumes false alarms are guesses.', `when only willingness moved: ${s('C1', 'percent correct')}, ${s('C1', 'hits minus false alarms')}, ${s('C1', 'guess-corrected yes share')} against .05 [ours]`],
  ['What resists willingness?', 'd′ while the spreads are equally wide, and the two-spoon choice with no model. The two rating areas resist most of it, each leaking a little in a different condition.', `willingness only: ${s('C1', "d'")}, ${s('C1', 'two spoons, same spoons')}; counted area ${s('C1', 'counted rating area')}, fitted area ${s('C1', 'fitted rating area')}; more cautious only: fitted area ${s('C4', 'fitted rating area')}, seen only after the final runs [ours]`],
  ['Where does d′ stop?', 'When the z-ROC slope is not 1.', `salted spread 1.25 wide, only more cautious: d′ claims ${s('C4', "d'", 1.25)}, two spoons ${s('C4', 'two spoons, same spoons', 1.25)} [ours]`],
  ['Of the measures that resist willingness, which finds a real change most often?', 'Ratings at equal spoons; the two-spoon choice at equal answers.', `sense only: ratings ${s('C2', 'counted rating area')}, d′ ${s('C2', "d'")}, two spoons ${s('C2', 'two spoons, same spoons')} (same spoons), ${s('C2', 'two spoons, same answers')} (same answers) [ours]`],
  ['Is a threshold a property of the taster?', 'Only with its task and level.', `50% yes/no: ${pct(yn1.leak_pct)} with willingness alone; two spoons: within ±${twoBound}%; method of limits ${lim.mean.toFixed(3)} g/L against ${yn1.mean.toFixed(3)} [ours]`],
  ['Where does a staircase settle?', 'Where the share of right answers, raised to the power n, equals one half.', '50%, 70.7%, 79.4% for 1, 2, 3 down [ours, derived]'],
  ['What does a lapse do?', 'Pushes two-spoon thresholds up; a free lapse in the fit does not simply remove it.', `${pct(nofit.lapse_pct)} without, ${pct(freefit.lapse_pct)} with a free lapse at 640 spoons [ours]`],
]} />

<H3>{"What this page did not show"}</H3>

<ul>
<li>The taster is a model with normal spreads and a fixed line within a session. Real observers may drift within a session, and real spreads need not be normal; then even the two-spoon proof needs its condition checked.</li>
<li>Her sureness cuts move rigidly with her line, a choice of ours. A person’s scale may stretch instead, and the counted area’s small leak may then be larger or smaller.</li>
<li>Every fitted curve had exactly the taster’s own shape; real fits do not.</li>
<li>We read no study of perception in people with implants. The two published designs are from rats and monkeys.</li>
<li>Several papers we wanted could not be opened (listed in the references), so the corrections for shares of 0 and 1 are compared on our taster only, and no source’s conclusion about them is implied.</li>
</ul>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with NumPy and SciPy on one processor thread. The first program computes the page’s measures from four counts with nothing but Python’s standard library, checks one of them against SciPy, and runs one staircase step by step.</Prose>
<Program file="one_taster.py" />
<Output file="one_taster.stdout.txt">{`counts: hits of 200 salted, false alarms of 200 blank
  week 1: 100 hits, 32 false alarms
  week 2: 138 hits, 62 false alarms

measure                              week 1   week 2
yes share                             0.500    0.690
false-alarm share                     0.160    0.310
percent correct                       0.670    0.690
hits minus false alarms               0.340    0.380
d'                                    0.988    0.986
c                                     0.494    0.000
two-spoon score expected from d'      0.758    0.757

d' of week 2 from scipy.stats.norm: 0.986 (same as above: True)

One 1-up-2-down staircase, two spoons, start 2.0 g/L, steps of 0.05 in log10 (seed 7)
  after trial 10: next pinch 1.125 g/L, reversals so far 0
  after trial 20: next pinch 1.002 g/L, reversals so far 4
  after trial 30: next pinch 1.002 g/L, reversals so far 8
  after trial 40: next pinch 0.710 g/L, reversals so far 10
reversals: [1.002, 1.125, 1.002, 1.125, 1.002, 1.262, 1.002, 1.125, 0.71, 0.796]
estimate from 6 reversals after the first four: 0.965 g/L (the rule aims at 70.7 % correct, 0.841 g/L for this taster)`}</Output>

<Prose>One staircase of 40 trials (80 spoons) is one draw; its estimate lies {pct(100 * (0.965 / x707 - 1))} from the level the rule aims at, inside the ±{b(160, '1-up-2-down (two spoons)').halfwidth_pct.toFixed(1)}% within which the central 68% of the final runs fell even at twice as many spoons. The taster, the measures and the methods for many runs at once, then the final runs and the program that judges them:</Prose>
<Program file="world.py" />
<Program file="finals_a.py" />
<Program file="finals_b.py" />
<Program file="judge.py" />

<Prose>The final runs took about {Math.round((R.a_seconds + R.b_seconds) / 60)} minutes of processor time. The success lines were fixed before the final seeds were opened; <code>judge.py</code> prints every table of this page and then judges them. The <a href={files + 'README.md'}>README</a> lists every file, and <a href={files + 'judge.stdout.txt'}>judge.stdout.txt</a> is the whole printout.</Prose>
<Output file="judge.stdout.txt (the success lines)">{R.lines.map(l => `${l.id.padEnd(4)}${l.pass ? 'YES' : 'FAILED'}  ${l.text}\n      ${l.numbers}`).join('\n') + `\n\n${passed} of ${R.lines.length} lines hold`}</Output>
<Prose>Lines A7 and A8 were added after the first design: A8 with the guess-corrected share after our first runs, A7 with the fitted area after the design was checked. Both were fixed before the final seeds were opened.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 6 need paper and a table of the normal distribution, or a few lines of Python. Every task about a taster is about the model, not about people.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Equal accuracy, different errors"}</H3>
<Prose>Two tasters each taste 60 salted and 60 blank spoons. P calls 51 salted spoons and 24 blank spoons salty; Q calls 39 salted and 12 blank spoons salty. Compute percent correct, d′ and c for each. Does one taste better? If each were asked to be more careful before saying “salty”, what would you expect to happen to her numbers?</Prose>
<details><summary>Hint</summary><Prose>Percent correct counts hits and correct rejections over all 120 spoons. For d′ and c use the formulas of section 2, without any correction: no share is 0 or 1.</Prose></details>
<details><summary>Solution</summary><Prose>P: p<sub>hit</sub> = 0.85, p<sub>fa</sub> = 0.40, percent correct (51 + 36)/120 = 0.725. z(0.85) = 1.036 and z(0.40) = −0.253, so d′ = 1.29 and c = −0.39. Q: p<sub>hit</sub> = 0.65, p<sub>fa</sub> = 0.20, percent correct (39 + 48)/120 = 0.725. z(0.65) = 0.385 and z(0.20) = −0.842, so d′ = 1.23 and c = +0.23. Their percent correct is the same and their d′ nearly so (a difference of 0.06, far inside the standard error of about 0.25 at 60 + 60 spoons): neither can be said to taste better. They differ in willingness: P is ready to say yes, Q cautious. Asked to be more careful, both raise their line: hit and false-alarm shares fall, d′ should stay about where it is, c rises. P’s percent correct would rise (she moves towards the halfway point, c = 0), Q’s would fall (she moves away from it).</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. An all-yes session"}</H3>
<Prose>A taster calls all 40 salted spoons salty and 3 of 40 blank spoons. Compute d′ with the 1/(2n) rule and with the log-linear rule. Why do the two differ, and which way does each lean compared with the plain shares?</Prose>
<details><summary>Hint</summary><Prose>The 1/(2n) rule changes only the share that is 1; the log-linear rule changes both shares.</Prose></details>
<details><summary>Solution</summary><Prose>1/(2n): p<sub>hit</sub> becomes 1 − 1/80 = 0.9875, z = 2.241; p<sub>fa</sub> = 3/40 = 0.075, z = −1.440; d′ = 3.68. Log-linear: p<sub>hit</sub> = 40.5/41 = 0.9878, z = 2.251; p<sub>fa</sub> = 3.5/41 = 0.0854, z = −1.370; d′ = 3.62. They differ because the log-linear rule also pulls the false-alarm share towards one half, which shortens d′; the 1/(2n) rule leaves it alone. Both replace an infinite value by a finite one chosen by a convention, so both understate what the counts could mean at the top: 40 of 40 is compatible with any hit share near 1. Which rule was used has to be reported.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A 1-up-4-down staircase"}</H3>
<Prose>In the two-spoon task, where does a 1-up-4-down staircase settle: in percent correct, in d′, and on our taster in g/L? Would you choose it over the 1-up-2-down rule for a fixed budget of spoons, and why or why not?</Prose>
<details><summary>Hint</summary><Prose>Use p<sub>correct</sub><sup>n</sup> = ½, then d′ = √2·z(p<sub>correct</sub>), then μ(x) = (x / 1 g/L)<sup>1.5</sup>.</Prose></details>
<details><summary>Solution</summary><Prose>p<sub>correct</sub> = 0.5<sup>1/4</sup> = 0.8409, so 84.1% correct; z(0.8409) = 0.998, d′ = √2 × 0.998 = 1.412; x = 1.412<sup>1/1.5</sup> = 1.258 g/L. It needs four right answers in a row before each step down, so it moves slowly and spends many spoons per reversal; with a fixed budget it gives fewer reversals to average. It also sits higher on the curve, where the slope of p<sub>correct</sub> is smaller per g/L than near 70%, so each trial says less about where the level is. A higher level is chosen when one needs a level the taster reaches reliably, not to save spoons. (We did not run this rule; the answer is the formula only.)</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A report to repair"}</H3>
<Prose>An invented report says: “With the new stimulation pattern participants reported a sensation on 92% of stimulated trials, against 81% with the old pattern.” List what is missing before this can be read as a change in perception. Then design a replacement measurement for one participant, and use the variance formula of section 8 to choose a number of trials that gives a standard error of d′ near 0.2 if d′ is about 1.5 and the participant favours neither answer. What can the repaired study still not say?</Prose>
<details><summary>Hint</summary><Prose>With c = 0 and d′ = 1.5, p<sub>hit</sub> = Φ(0.75) and p<sub>fa</sub> = Φ(−0.75); both terms of the variance are then equal.</Prose></details>
<details><summary>Solution</summary><Prose>Missing: sham trials and the false-alarm share in each condition; the number of trials and of participants; how the conditions were ordered; whether the participant knew which pattern was on. Replacement: interleave stimulated and sham trials in random order, blind to pattern, and report p<sub>hit</sub>, p<sub>fa</sub>, d′ and c per pattern, or run a two-interval forced choice. With p<sub>hit</sub> = Φ(0.75) = 0.773, p<sub>fa</sub> = 0.227 and φ(0.75) = 0.301, each term is 0.1754/(0.0907 n) = 1.93/n, so with n stimulated and n sham trials var(d′) ≈ 3.87/n. A standard error of 0.2 needs n ≈ 97, so about 100 stimulated and 100 sham trials per pattern. Still not said: anything about people in general from one participant, which needs participants counted as independent samples (see the experimental-design lesson linked in section 8); and whether equal spreads hold, which yes/no alone cannot check.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A rating ROC from counts"}</H3>
<Prose>In a session of 100 salted and 100 blank spoons, the numbers of spoons above each of three sureness cuts were: salted 84, 62, 31; blank 50, 23, 7. Compute the three points on z axes, the slope of the straight line through them, and say whether d′ from a yes/no version of this task could be compared across two sessions in which the taster’s line differs.</Prose>
<details><summary>Hint</summary><Prose>Convert each share with z; fit the slope by least squares or, roughly, from the two outer points.</Prose></details>
<details><summary>Solution</summary><Prose>Points (z(p<sub>fa</sub>), z(p<sub>hit</sub>)): (0.000, 0.994), (−0.739, 0.305), (−1.476, −0.496). The least-squares slope is 1.010, nearly 1, and the intercept 1.013 (from the outer points alone: 1.490/1.476 = 1.010). A slope of 1 is what equal spreads give, so d′ from yes/no should not move with the taster’s line here and could be compared across the two sessions, within its noise. With only three points from one session the slope itself is uncertain; a slope well below 1 would have warned that d′ leans with the line.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Two thresholds that cannot be compared"}</H3>
<Prose>Invented values: one study reports a 50% yes/no threshold of 40 µA for one electrode design in one species; another reports a 75% two-interval threshold of 55 µA for another design in another species. A reader concludes that the first design is more efficient. What would be needed before that conclusion could be tested?</Prose>
<details><summary>Hint</summary><Prose>Section 6 says what moves a yes/no threshold; section 10 says what differs between the two published designs.</Prose></details>
<details><summary>Solution</summary><Prose>The two numbers are levels of different tasks: a 50% point of a yes/no task depends on the willingness of the animal and on how false alarms were handled, a 75% point of a forced choice does not depend on willingness but sits at a different place on its curve. Species, electrode site, pulse shape and training differ too. To compare designs one would test both in the same animals with the same task and the same level, ideally a forced choice with interleaved trials, or at least report the false-alarm share and the full psychometric curve of each so that a stated model could convert between them. Until then the difference of 15 µA mixes the designs with the tasks.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Kim, Callier, Tabot, Tenore and Bensmaia (2015), <a href="https://www.frontiersin.org/journals/systems-neuroscience/articles/10.3389/fnsys.2015.00047/full">Sensitivity to microstimulation of somatosensory cortex distributed over multiple electrodes</a>. A two-interval forced-choice detection task run on stimulation, with its methods written out.</li>
<li>Chandra and colleagues (2021), <a href="https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2021.758427/full">Sensory percepts elicited by chronic macro-sieve electrode stimulation of the rat sciatic nerve</a>. A yes/no detection task with fitted psychometric curves, guess and lapse rates.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, Prins (2012) on 29 December 2026. Only quoted fragments of running text are printed from the two papers; no number was taken from a table or figure.</Prose>
<ul>
<li id="ref-chandra">Chandra, McCarron, Yan, Ruiz, Sallinger, Birenbaum, Burton, Green, Moran, Ray and colleagues, with MacEwan (2021), <a href="https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2021.758427/full">Sensory percepts elicited by chronic macro-sieve electrode stimulation of the rat sciatic nerve</a>, <em>Frontiers in Neuroscience</em> 15:758427. Methods: the task, the stimulation rate, the fitted function, the trials per amplitude.</li>
<li id="ref-kim">Kim, Callier, Tabot, Tenore and Bensmaia (2015), <a href="https://www.frontiersin.org/journals/systems-neuroscience/articles/10.3389/fnsys.2015.00047/full">Sensitivity to microstimulation of somatosensory cortex distributed over multiple electrodes</a>, <em>Frontiers in Systems Neuroscience</em> 9:47. Methods: the task, the threshold’s definition, the amplitudes.</li>
<li id="ref-prins">Prins (2012), <a href="https://doi.org/10.1167/12.6.25">The psychometric function: the lapse rate revisited</a>, <em>Journal of Vision</em> 12(6):25. Read 29 December 2026 in the journal’s open full text: freeing the lapse rate leaves “significant and systematic bias” in threshold and slope (simulations of 960 trials each), larger with the adaptive psi-method; the remedy of trials at an intensity where performance can be assumed perfect.</li>
<li>Named only, not read: Levitt (1971) for transformed up-down staircases; Green and Swets (1966) for the area theorem; Gourevitch and Galanter (1967) for the variance of d′; Hanley and McNeil (1982) for the variance of an area. The formulas used on this page are derived or written out here.</li>
<li>Not read, because the publisher’s site answered “Service Unavailable” (HTTP 503) on 29 December 2026 and no other copy could be found: Hautus (1995), <em>Behavior Research Methods, Instruments, &amp; Computers</em> 27:46–51, and Stanislaw and Todorov (1999), <a href="https://doi.org/10.3758/BF03207704">the same journal 31:137–149</a>. They would have let us check the two rules of section 8 for shares of 0 and 1 against the published comparison of their bias; the rules are compared on our taster only. Also not read, and nothing rests on them: two monkey studies of stimulation detection on PubMed Central (Cone and colleagues, PMC6220593; Kim and colleagues, PNAS 2015, PMC4679002) and a preprint on stimulation detection in one person, whose exact reference we did not keep.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now explain why a rise in “yes” answers has two explanations, and why only blank trials can separate them. You can compute p<sub>hit</sub>, p<sub>fa</sub>, d′ and c from counts, say when d′ stays put as the criterion moves (equal spreads, checked by a z-ROC slope of 1) and when it does not. You can say why percent correct, hits minus false alarms and the guess-corrected yes share still move with willingness, why the two-spoon choice cannot be raised by a bias when the difference of sensations is normal and symmetric about a positive mean, and why its score is the ROC area. You can read a psychometric function’s bottom, top and middle, name a threshold by its task and level, derive where a staircase settles, and say what lapses and shares of 0 or 1 do. In our simulation the yes share was fooled in {s('C1', 'yes share')} of experiments, the plain counts in {s('C1', 'percent correct')} to {s('C1', 'guess-corrected yes share')}, d′ and the two-spoon choice in about .05 while the spreads were equal, and the 50% yes/no threshold moved {pct(yn1.leak_pct)} with willingness alone.</Prose>
<Prose>In one line: before saying that a person perceives better, make the experiment unable to reward a readier “yes” — blank trials at least, a forced choice or ratings when you can.</Prose>
<Prose>Lessons that continue from here: <a href={stimulation}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a> for what a current reaches; <a href={prostheses}>Sensory Neuroprostheses: Hearing, Vision and Somatosensory Feedback</a> for devices whose benefit is measured this way; <a href={decoding}>Movement, Speech &amp; Sensory-State Decoding</a> and <a href={decodingEval}>Neural Decoding Evaluation: Subject Splits, Leakage and Operational Metrics</a> for reading a percept from neurons instead of from reports; and <a href={tests}>Hypothesis Testing &amp; Confidence Intervals</a> for the tests used throughout. Before this: <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a> for counting participants.</Prose>
</section>
</div>,
};
