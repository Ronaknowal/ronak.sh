import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BootstrapFigure, CeilingFigure, p3, PlanFigure, PowerFigure, WeightsFigure, RatsFigure, ShanksFigure, TrapSpaceFigure, TreeFigure, UnitsFigure } from '../../components/lesson-labs/expdesign-reading-flow/ExpdesignFigures.jsx';
import { NestedLab, PlannerLab, TrapLab } from '../../components/lesson-labs/expdesign-reading-flow/ExpdesignLabs.jsx';
import { Table } from '../../components/lesson-labs/expdesign-reading-flow/ExpdesignShared.jsx';
import { DartsFigure, TraceFigure } from '../../components/lesson-labs/expdesign-reading-flow/ExpdesignRigFigures.jsx';
import { results as X } from '../expdesign-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/expdesign/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const testing = topic('hypothesis-testing-confidence-intervals'), sampling = topic('sampling-measurement-experimental-design'), powerLesson = topic('power-analysis-for-model-evaluation'), multiple = topic('multiple-comparisons-bonferroni-holm-bonferroni-benjamini-hochberg-fdr'), bootstrap = topic('bootstrap-confidence-intervals-bca'), probability = topic('probability-distributions-bayes-theorem'), signalling = topic('neurons-synapses-neural-signaling'), cells = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), plasticity = topic('plasticity-sensory-systems-motor-systems'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), psychophysics = topic('psychophysics-and-signal-detection-for-neural-engineering'), responsible = topic('responsible-animal-human-tissue-and-preclinical-neural-research'), comparative = topic('comparative-neural-systems-model-organisms-and-translation'), decoding = topic('neural-decoding-evaluation-subject-splits-leakage-and-operational-metrics');

/* Every simulated number is read from the data module and rounded once, here. */
const pc = v => `${(100 * v).toFixed(1)}%`;
const pct0 = v => `${Math.round(100 * v)}%`;
const f1 = (nA, nC, icc) => X.F1.find(r => r.n_a === nA && r.n_c === nC && Math.abs(r.icc - icc) < 1e-9);
const f2 = nA => X.F2.find(r => r.n_a === nA);
const f5 = (nA, icc) => X.F5.find(r => r.n_a === nA && Math.abs(r.icc - icc) < 1e-9);
const ceil = nA => X.ceiling.find(r => r.nA === nA);
const atCells = (nA, nC) => ceil(nA).cells.find(c => c.nC === nC).power;
const f4 = (s, a) => X.F4.find(r => r.sigma_s === s && r.animals === a);
const f3 = v => v.toFixed(3).replace(/^0\./, '.');
const iv = d => `${f3(Math.abs(d.mean)) === '.000' ? '' : d.mean > 0 ? '+' : '−'}${f3(Math.abs(d.mean))} ± ${f3(d.half)}`;
const pc2 = v => `${(100 * v).toFixed(2)}%`;
const settled = d => (Math.abs(d.mean) > d.half ? 'settled' : 'not settled');
const range = (rows, key) => { const v = rows.map(r => r[key]); return [Math.min(...v), Math.max(...v)]; };
const o = f1(3, 50, 0.2), o0 = f1(3, 50, 0), o5 = f1(3, 50, 0.5);
const hr = X.handRule;
const means1 = range(X.F1, 'means_t');
const trapNow = X.trap.find(r => r.floor === 9), trapRef = X.trap.find(r => r.floor === 12);
const lmmIcc0 = X.F1.filter(r => r.icc === 0);
const sameMin = range(X.F1.filter(r => r.icc > 0), 'same_lmm_t_means_t')[0];
const F5rows = X.F5;
const f5Lead = F5rows.filter(r => r.diff_lmm_t_minus_means_t.mean - r.diff_lmm_t_minus_means_t.half > 0);
const fails5 = F5rows.reduce((a, r) => a + r.check.null.statsmodels_failed + r.check.alt.statsmodels_failed, 0);
const minGap = Math.min(...F5rows.flatMap(r => [r.check.null.numpy_minus_statsmodels_loglik_min, r.check.alt.numpy_minus_statsmodels_loglik_min]));
const S1bad = X.F1.filter(r => Math.abs(r.means_t - 0.05) > 0.0135);
const S2bad = X.F1.filter(r => r.icc > 0 && Math.abs(r.cells_t - r.hand_rule) > 0.05);
const S3bad = X.F1.filter(r => r.same_lmm_t_means_t < 0.97);
const S4bad = X.F1.filter(r => (r.icc === 0 && r.hboot >= 0.03) || (r.n_a === 3 && r.icc >= 0.2 && r.hboot <= 0.08));
const S6max = Math.max(...X.F3.map(r => Math.abs(r.exact - r.sim)));
const S7max = Math.max(...X.F4.flatMap(r => [Math.abs(r.exact_within - r.sim_within), Math.abs(r.exact_between - r.sim_between)]));
const cellName = r => `${r.n_a} rats per arm, ${r.n_c} cells, ICC ${String(r.icc).replace('0.', '.')}`;
const darts = 'the club';
/* 3.1e-7 as 3.1 × 10⁻⁷, with a real superscript. */
const sci = v => { const [m, e] = v.toExponential(1).split('e'); return <>{m} × 10<sup>{e.replace('-', '−').replace('+', '')}</sup></>; };

export default {
  title: 'Neuroscience Experimental Design, Pseudoreplication and Statistical Power',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="xdes-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Hypothesis Testing & Confidence Intervals and Probability Distributions & Bayes’ Theorem. Sampling, Measurement & Experimental Design is recommended: its design effect and its blinding are reminded here in a line each.">Learn to say what was assigned and what was measured in a neural study, to see how far a test that counts cells overstates the evidence, to plan the number of animals with the ceiling in view, and to choose a design and an outcome before the data can choose them for you.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8. The marked deeper parts in section 3 can be skipped; nothing later needs them.</Prose>

<Prose>A shop says its new flights, the plastic fins on a dart, pull throws closer to the bull. Four players at {darts} try them: two take the new flights, two keep the old, and each throws 300 darts over a fortnight. With 1,200 throws measured in millimetres from the bull, a t test that counts every throw as independent can make a small difference look overwhelming. But the flights were handed out four times. If the two players who took them happen to be the better throwers, 1,200 throws repeat that luck 1,200 times.</Prose>

<DartsFigure />

<Prose>Start at the top of the drawing with the dart itself: the steel point that sticks in the board, the heavy barrel the player grips, the thin shaft, and the flights at the back that steady it in the air. The two darts differ only in their flights. On the board below, find player 1’s blue darts: they gather round that player’s own aim, the cross, and so do every other player’s. What the club measures is the dashed line, one dart’s distance from the bull in millimetres. The new flights reached two of the four clouds, players 1 and 2; whatever sets those two clouds apart from the other two, flights or skill, shows up in every one of their 600 darts.</Prose>

<Prose>A bench report is built the same way: “Coated electrodes recorded larger spikes, 150 cells against 150, p &lt; 0.001.” The cells came from six rats, three implanted with coated probes and three with bare ones. This lesson asks: what does such a result show, how many animals would show it, and what should the engineer have done instead?</Prose>

<Prose><strong>Nothing on this page is about a real device, a real animal or a real patient.</strong> The darts and the rats are simulations whose rules are printed on the page. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named at the mark and linked to its entry under Technical references, <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation. Simulated numbers are never called measured.</Prose>

<Prose>In brief, with our simulated numbers [ours] and settings we chose [choice]. The coating was assigned to six rats, so six is the count that matters; the 300 cells are where it was measured. A test that treats each cell as independent calls a coating that does nothing “significant” in <strong>{pc(o.cells_t)}</strong> of simulated studies with three rats per arm and 50 cells each, when 20% of the variance lies between rats (ICC .2). How bad this is depends on that share: {pc(o0.cells_t)} when rats do not differ at all, {pc(o5.cells_t)} at ICC .5; a one-line hand rule gives {pct0(hr['0.05'])}, {pct0(hr['0.2'])} and {pct0(hr['0.5'])} at ICC .05, .2 and .5. The plain repair, <strong>averaging each rat and running an ordinary t test on the rat averages</strong>, keeps its rate between {pc(means1[0])} and {pc(means1[1])} in all 18 settings with equal cells per rat (with unequal cells it ranged from {pc(Math.min(...F5rows.map(r => r.size_means_t)))} to {pc(Math.max(...F5rows.map(r => r.size_means_t)))}). The more elaborate analyses we ran had more power at the usual 5% line mainly because they also said “significant” more often when nothing was there; held to the same false-positive rate, which no real study can do because it needs the true spread of the rats, the mixed model gained nothing and the hierarchical bootstrap kept a lead of {p3(f2(3).diff_matched_hboot_minus_means.mean)} in power at three rats per arm that turned into a deficit of {p3(-f2(12).diff_matched_hboot_minus_means.mean)} at twelve. More cells cannot rescue three rats: the power to see a 15 µV coating never passes <strong>{p3(ceil(3).limit)}</strong>, however many cells are recorded. What does help is a design: one coated and one bare shank in every rat lifts the power of six rats from {p3(f4(20, 6).exact_between)} to {p3(f4(0, 6).exact_between)} with split arms to between {p3(f4(20, 6).exact_within)} and {p3(f4(0, 6).exact_within)}, depending on how much the two shanks of one rat differ. And the outcome has to be fixed before the arm can change it: a coating that only lowers the noise floor lowers the mean amplitude of detected cells from {trapRef.mean.toFixed(1)} to {trapNow.mean.toFixed(1)} µV while no cell changes. The simplest rival of all stays in view throughout: repeat the study in new animals, or at the club, with new players.</Prose>

<H2>{"1. What was assigned, and what was measured"}</H2>

<Prose>Every comparison has a thing that was given one treatment or the other. The reporting guidelines for animal research, ARRIVE, ask authors to state “the experimental unit (e.g. a single animal, litter, or cage of animals)” and define it as “the biological entity subjected to an intervention independently of all other units” <Src id="arrive">ARRIVE item 1b</Src>. Their own example is close to ours: measurements “from 50 individual cells from a single mouse represent <em>n</em> = 1 when the experimental unit is the mouse”, and reporting <em>n</em> = 50 there “is an example of pseudoreplication” <Src id="arrive">ARRIVE item 1b, explanation</Src>.</Prose>

<TreeFigure />

<Prose>Read the tree from the left. The coating was given at the rat, each one drawn as the animal it is: that column is the <strong>experimental unit</strong>, and the number of rats, six, is the sample size. The amplitudes were measured on the neurons to the right of each rat: that column is the <strong>observational unit</strong> (Lazic, Clarke-Williams and Munafò 2018 use this term) <Src id="lazic2018">Lazic et al. 2018</Src>. Each line from a rat to its cells is a line no coin crossed: the three cells got the coating because their rat did. Past the cells there can be more columns, sessions, trials and single spikes, and before the rats there can be litters and cages. Each column adds readings; only the column where the treatment was assigned adds independent evidence about the treatment.</Prose>

<Prose>Lazic and colleagues give three conditions for a unit to count <Src id="lazic2018">Lazic et al. 2018</Src>: units must be allocated independently to the conditions, the intervention must be applied independently to each unit, and units must not influence each other, especially on the outcome. They put the rule in five words: “sample size is where you randomise”. So the unit changes with the design, not with the tissue:</Prose>

<Table caption="Where the sample size is, for designs met in neural work" headings={['design', 'what was assigned independently', 'experimental unit', 'what the many readings are']} rows={[
  ['a coated or a bare probe in each rat', 'the probe type, per rat', 'the rat', 'cells, spikes'],
  ['a drug or a control washed onto each brain slice, slices of one rat alternated by a coin', 'the drug, per slice', 'the slice; the rat is a block', 'cells in the slice'],
  ['rats housed four to a cage, the diet given per cage', 'the diet, per cage', 'the cage', 'rats, then cells'],
  ['a mother treated, her pups measured', 'the treatment, per mother', 'the litter', 'pups'],
  ['a stimulus or none on each trial, by a coin, within one session', 'the stimulus, per trial', 'the trial, for a claim about this animal; the animal, for a claim about animals', 'spikes in the trial'],
]} />

<UnitsFigure />

<Prose>The drawings put the table’s designs side by side, with the two-shank probe added. In each, find what the coin touched: the bottle on one cage, the single probe in each rat, one of two shanks in the same rat, the dish whose slice was washed with the drug, the mother rat, one trial in a row of trials. That is the line marked “assigned”; everything listed under “measured” is a reading inside it. The mother’s pups are grey because nobody treated them one by one: they are readings inside her litter. The shank row and the slice row add a block: both arms sit inside one rat, which section 5 puts to use.</Prose>

<Prose>The last row shows that the question decides too. Randomizing trials makes trials the unit for a statement about the animal recorded; a statement about animals in general still needs several animals. And the third and fourth rows are not rare: of 200 animal studies (2011 to 2016) in which a parent was treated and the offspring measured, Lazic and colleagues found that 22% (95% interval 17 to 29%) replicated the right entity, 46% (38 to 53%) had pseudoreplication, and 32% (26 to 39%) gave too little information to judge <Src id="lazic2018">Lazic et al. 2018</Src>. In a survey of 314 papers from five journals, Aarts and colleagues (2014) found that 53% “included this type of data”, several observations from one research object <Src id="aarts">Aarts et al. 2014, abstract only</Src>. Lazic (2010) read one issue of <em>Nature Neuroscience</em> (August 2008), chosen as a case and, in his words, “not necessarily representative”: of the 17 papers that used statistical tests, 3 described their design fully enough to judge, and 2 of those had pseudoreplication (12% of the 17); of the 14 that did not, 5 (36%) were suspected of it <Src id="lazic2010">Lazic 2010</Src>. The two shares have different denominators and come from 19 papers. <a href={cells}>Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier</a> meets the same gap in a real paper: twenty-four rats were used, and whether the spread of three counts was over animals or over sessions is not stated.</Prose>

<H2>{"2. Why cells of one rat do not add up"}</H2>

<Prose>Cells of one rat share that rat’s implant depth, its tissue response and its day of surgery.</Prose>

<RatsFigure />

<Prose>In the top row each rat’s cells scatter around that rat’s own average, the short grey bar. The cells of the low coated rat do not scatter on their own: they sit low together because their rat does. The bottom row is what a test that counts cells sees, the same cells in two piles with the rats forgotten, so one low rat becomes many low readings. The model writes the top row down.</Prose>

<Prose>Write the amplitude of cell <em>c</em> in rat <em>j</em> as a level shared by the rat plus the cell’s own departure:</Prose>

<Equation>{'y_{jc} = \\mu + \\Delta_c \\cdot \\text{coated}_j + a_j + e_{jc},'}</Equation>

<Equation>{'a_j \\sim \\mathcal{N}(0, \\sigma_A^2), \\qquad e_{jc} \\sim \\mathcal{N}(0, \\sigma_C^2).'}</Equation>

<Prose>Here <M>{'\\Delta_c'}</M> is the coating’s effect in µV, <M>{'\\sigma_A'}</M> the spread of rat levels, <M>{'\\sigma_C'}</M> the spread of cells within a rat. The share of the variance that lies between rats is the intraclass correlation, <M>{'\\text{ICC} = \\sigma_A^2/(\\sigma_A^2+\\sigma_C^2)'}</M>; it is also the correlation between two cells of one rat. <a href={sampling}>Sampling, Measurement &amp; Experimental Design</a> (section 6) derives what follows, and <a href={testing}>Hypothesis Testing &amp; Confidence Intervals</a> (section 8) works the same model for users and requests. The average of one arm, with <M>{'n_A'}</M> rats of <M>{'n_C'}</M> cells each, has variance</Prose>

<Equation>{'\\operatorname{Var}(\\bar y_{\\text{arm}}) = \\frac{\\sigma_A^2 + \\sigma_C^2/n_C}{n_A}.'}</Equation>

<Prose>Cells shrink only the second term. Compared with the same number of independent cells, the variance is larger by the <strong>design effect</strong>, <M>{'1 + (n_C - 1)\\,\\text{ICC}'}</M>: 10.8 for 50 cells at ICC .2. The formula needs rats that are independent, the same number of cells in each, a rat effect that adds the same amount to all its cells, and equal spreads in both arms.</Prose>

<Prose>The cell-level t test ignores this. It divides the difference of the arm averages by a standard error built from the spread of all cells, as if each were independent. That standard error is too small by the square root of the design effect, so its t value is too large by the same factor. Read against the usual line, a coating that does nothing passes it in about</Prose>

<Equation>{'2\\,\\Phi\\!\\left(-\\frac{1.96}{\\sqrt{1+(n_C-1)\\,\\text{ICC}}}\\right)'}</Equation>

<Prose>of studies, where Φ is the standard normal distribution function. This is <strong>the hand rule</strong>. It assumes many rats; with three per arm the true rate runs a little higher, because the rats’ own spread is then estimated from few values. Here is one simulated study in which the coating does nothing [ours]:</Prose>

<Program file="study.py" />
<Output file="study.stdout.txt">{`rat averages, bare   : [110.   73.2 111.5] microvolts
rat averages, coated : [121.6  56.8  72.5] microvolts
coated minus bare    : -14.6 microvolts
cell-level test      : t =  -2.89 on 298 df, p = 0.0041
animal-means test    : t =  -0.63 on 4 df, p = 0.56
ICC 0.20, design effect 10.8: the cell-level test calls a coating that does
nothing 'significant' in about 55% of such studies (hand rule)`}</Output>

<Prose>The cell-level test calls a coating that does nothing harmful, at p = 0.0041. The rat averages show why: one coated rat happens to sit 40 µV below the others, and its 50 cells repeat that. Does this happen often, and does it depend on how alike the cells of one rat are? The lab draws one simulated study for each setting, with the two intervals for “coated minus bare” side by side.</Prose>

<NestedLab />

<Prose>Set the ICC to 0 and the two intervals nearly agree: cells of one rat are then no more alike than cells of different rats. Raise it, or raise the cells per rat, and the cell-level interval shrinks while the rat-level one does not. Across the final runs [ours, 1,000 studies per setting], the hand rule was within .05 of the simulated rate in {X.F1.filter(r => r.icc > 0).length - S2bad.length} of {X.F1.filter(r => r.icc > 0).length} settings with ICC above 0; {S2bad.length ? <>the exception was {S2bad.map(cellName).join('; ')}, where it gave {S2bad.map(r => pc(r.hand_rule)).join(', ')} against {S2bad.map(r => pc(r.cells_t)).join(', ')}</> : 'none differed by more'}. For seeing how large the problem is, the hand rule is enough.</Prose>

<H2>{"3. The test that respects the unit"}</H2>

<Prose>The repair is the simplest thing one could do. Average the cells of each rat, and compare the six rat averages with an ordinary two-sample t test on 2·3 − 2 = 4 degrees of freedom. Call it <strong>the animal-means test</strong>. Its averages are independent and, under the model, normal with variance <M>{'\\sigma_A^2 + \\sigma_C^2/n_C'}</M>, so the t test is exact for them. Three heavier analyses are often recommended instead, and we ran them all on the same simulated studies:</Prose>

<ul>
<li>a <strong>random-intercept model</strong> (a mixed model) fitted by restricted maximum likelihood, whose coating term is read either against a normal curve (<strong>lmm_z</strong>) or against t with 2<em>n</em><sub>A</sub> − 2 degrees of freedom, the count of rats (<strong>lmm_t</strong>);</li>
<li>the <strong>hierarchical bootstrap</strong> of Saravanan, Berman and Sober (2020): rats are resampled with replacement within each arm, then cells within each chosen rat, and a difference is “significant” when the share of resampled differences at or above zero is below .025 or above .975 <Src id="saravanan">Saravanan et al. 2020</Src>.</li>
</ul>

<BootstrapFigure />

<Prose>The drawing follows one draw in one arm. The rats are drawn first, with replacement, so a draw can repeat rat 2 and leave out rat 1; then cells are drawn within each chosen rat. Because the rats are drawn, the spread between rats enters every resampled difference, which is what a bootstrap of cells alone would miss.</Prose>

<Prose>Saravanan and colleagues report that traditional tests on such data can give “a false positive rate of over 45%”, that summarizing each subject first “greatly reduces the statistical power”, and that their bootstrap “keeps the Type-I error rate within the intended bound and retains more statistical power than summarizing methods” <Src id="saravanan">Saravanan et al. 2020, abstract</Src>. Their own figure of small numbers of subjects adds a condition: with few subjects, both the bootstrap and the mixed model gave false positives above 5%, the mixed model {'“16 ± 1%”'} with one subject per group <Src id="saravanan">Saravanan et al. 2020, running text</Src>. We put that condition to the test.</Prose>

<Table caption="False-positive rate when the coating does nothing, five analyses [ours: 1,000 simulated studies per row]" headings={['rats per arm, cells per rat, ICC', 'cell-level test', 'animal-means test', 'mixed model, normal curve', 'mixed model, t on rats', 'hierarchical bootstrap']} rows={X.F1.map(r => [cellName(r), pc(r.cells_t), pc(r.means_t), pc(r.lmm_z), pc(r.lmm_t), pc(r.hboot)])} limit={18} />

<Prose>Four things stand out. The cell-level test is far above 5% whenever the ICC is above 0, and grows with cells per rat, not with rats. The animal-means test stays near 5% everywhere ({pc(means1[0])} to {pc(means1[1])}; with 1,000 studies a true 5% lands between 3.65% and 6.35% nineteen times in twenty, and {S1bad.length} of 18 settings fell outside that band: {S1bad.map(r => `${cellName(r)}, ${pc(r.means_t)}`).join('; ') || 'none'}). The mixed model read against a normal curve is above 5% wherever the ICC is above 0, up to {pc(Math.max(...X.F1.filter(r => r.icc > 0).map(r => r.lmm_z)))}, and below it at ICC 0. And the bootstrap is above 5% with few rats and below it when cells of one rat are not alike at all (ICC 0: {lmmIcc0.map(r => pc(r.hboot)).join(', ')}), as Saravanan and colleagues report for independent data.</Prose>

<Prose>The mixed model read against t on the rats is, in these balanced studies, <strong>the animal-means test itself</strong>. When every rat gives the same number of cells, the model’s estimate of the coating is the difference of arm averages, and as long as its estimate of the rats’ spread is above zero its standard error is exactly that of the animal-means test. The two can disagree only when the model sets the rats’ spread to zero. In the final runs they reached the same decision in at least {pc(sameMin)} of studies wherever the ICC was above 0; at ICC 0, where the model set the spread to zero in about half of the studies, they agreed in {pc(Math.min(...lmmIcc0.map(r => r.same_lmm_t_means_t)))} to {pc(Math.max(...lmmIcc0.map(r => r.same_lmm_t_means_t)))}, and the mixed model was then the more cautious one (false positives {lmmIcc0.map(r => pc(r.lmm_t)).join(', ')}).</Prose>

<div className="xdes-branch"><p className="xdes-branch-head"><strong>Deeper: why the two tests are one.</strong> Skippable; section 4 does not need it.</p>
<Prose>For balanced data, restricted maximum likelihood estimates the cell variance by the within-rat mean square, MSE, and the rat variance by <M>{'\\max\\{0, (\\text{MSA}-\\text{MSE})/n_C\\}'}</M>, where MSA is <M>{'n_C'}</M> times the variance of rat averages pooled within arms. Every rat has the same weight, so the estimate of <M>{'\\Delta_c'}</M> is the difference of arm averages whatever the variances. Its estimated variance is <M>{'2(\\hat\\sigma_A^2 + \\hat\\sigma_C^2/n_C)/n_A = 2\\,\\text{MSA}/(n_C n_A)'}</M> when the rat variance is above zero, which is twice the pooled variance of the rat averages over <M>{'n_A'}</M>: the animal-means t. At zero, all squares are pooled over (cells − 2) degrees of freedom instead. This is our own derivation, and our programs use it in closed form for every balanced study; statsmodels refitted the first 200 studies of each setting as a check. In the first twelve settings that check counted a fit as failed only when it returned no number; there the decisions differed in at most {pc(Math.max(...X.F1.slice(0, 12).map(r => r.check_z_differ)))} of studies (normal curve) and {pc(Math.max(...X.F1.slice(0, 12).map(r => r.check_t_differ)))} (t on rats). The planned bound was 2%, so the check <strong>failed</strong> under this first rule at 3 rats per arm, 50 cells, ICC 0, where statsmodels returned no usable number for {f1(3, 50, 0).check_failed_fits} of the 200 studies. In the last six, run after we had found that statsmodels can report a fit as converged with an infinite likelihood, such fits were set aside together with those that did not converge ({X.F1.slice(12).reduce((a, r) => a + r.check_failed_fits, 0)} of 1,200; the thinnest setting, 12 rats per arm, 50 cells, ICC 0, kept only {200 - f1(12, 50, 0).check_failed_fits} of 200) and the decisions differed in at most {pc2(Math.max(...X.F1.slice(12).map(r => Math.max(r.check_z_differ, r.check_t_differ))))}.</Prose>
<p className="xdes-branch-end">End of the deeper part.</p></div>

<Prose>Now the claim about power. A test that says “significant” more often when nothing is there will also say it more often when something is. So power can only be compared at an equal false-positive rate. We ran each analysis on 2,000 studies without an effect and 2,000 with an effect chosen so that the animal-means test has exact power .50, at 50 cells per rat and ICC .2 [ours].</Prose>

<Table caption="Power, at the usual 5% line and at an equal false-positive rate [ours: 2,000 studies each way; bootstrap 1,000]" headings={['rats per arm', 'animal-means test: false positives, power', 'mixed model, normal curve: false positives, power', 'hierarchical bootstrap: false positives, power', 'power at an equal false-positive rate of 5% (a limit, not a usable method): animal means, mixed model, bootstrap']} rows={X.F2.map(r => [String(r.n_a), `${pc(r.size_means_t)}, ${p3(r.power_means_t)}`, `${pc(r.size_lmm_z)}, ${p3(r.power_lmm_z)}`, `${pc(r.size_hboot)}, ${p3(r.power_hboot)}`, `${p3(r.matched_power_means_t)}, ${p3(r.matched_power_lmm)}, ${p3(r.matched_power_hboot)}`])} />

<Prose>The last column is a limit, not a rival. Its cut-off is set so that each analysis rejects 5% of the studies without an effect, which needs the true spread of the rats, something no real study knows. It answers only: is any power left once the extra false positives are taken away? For the mixed model, no: its power at an equal rate minus the animal-means test’s is {X.F2.map(r => `${iv(r.diff_matched_lmm_minus_means)} at ${r.n_a} rats per arm`).join(', ')}, because in balanced studies it ranks the studies almost exactly as the animal-means test does. For the bootstrap, partly: {X.F2.map(r => `${iv(r.diff_matched_hboot_minus_means)} at ${r.n_a} (${settled(r.diff_matched_hboot_minus_means)})`).join(', ')}. With three rats per arm, of the bootstrap’s lead of {p3(f2(3).diff_hboot_minus_means_t.mean)} at the usual line, {p3(f2(3).diff_matched_hboot_minus_means.mean)} survives an equal false-positive rate; with twelve it falls behind. We did not study why.</Prose>

<Prose>So in these balanced studies the extra power of the heavier analyses at the usual line is mostly extra false positives. The usable choice is the plain animal-means test, and the mixed model read against t on the rats gives the same answer. The bootstrap read at its own rule says “significant” in {pc(f2(3).size_hboot)} of studies without an effect at three rats per arm; it stayed above 5% at every number of rats tested ({X.F2.map(r => `${pc(r.size_hboot)} at ${r.n_a}`).join(', ')}).</Prose>

<H3>{"When rats give different numbers of cells"}</H3>

<Prose>Real recordings rarely give the same number of cells per rat. Then the rat averages are not equally precise, and a mixed model can weight them by their precision where the plain average cannot. We drew between 2 and 80 cells per rat at random and ran the animal-means test and the mixed model on 1,000 studies without and 1,000 with an effect per setting [ours]. The mixed model was read against t with 2<em>n</em><sub>A</sub> − 2 degrees of freedom, the between-animal count, which we chose because the coating is assigned per animal; other approximations of the degrees of freedom exist and were not run.</Prose>

<WeightsFigure />

<Prose>The drawing shows what that weighting does for one arm of four rats. The plain average gives each rat a quarter, the rat with 3 cells as much as the rat with 80. The mixed model gives the rat with 3 cells less, because its average is the least precise; but the rats with 40 and 80 cells get nearly the same share, because each rat’s own level varies however many cells it gives.</Prose>

<Table caption="Unequal cells per rat (2 to 80): false positives and power [ours: 1,000 studies each way]" headings={['rats per arm, ICC', 'cell-level test: false positives', 'animal-means test: false positives, power', 'mixed model, t on rats: false positives, power', 'mixed model minus animal means, power (95% interval)']} rows={F5rows.map(r => [`${r.n_a}, ${String(r.icc).replace('0.', '.')}`, pc(r.size_cells_t), `${pc(r.size_means_t)}, ${p3(r.power_means_t)}`, `${pc(r.size_lmm_t)}, ${p3(r.power_lmm_t)}`, `${iv(r.diff_lmm_t_minus_means_t)} (${settled(r.diff_lmm_t_minus_means_t)})`])} />

<Prose>{f5Lead.length ? <>The mixed model, with between-animal degrees of freedom, led the animal-means test with an interval clear of zero in {f5Lead.length} of {F5rows.length} settings: {f5Lead.map(r => `${r.n_a} rats per arm at ICC ${String(r.icc).replace('0.', '.')} (${iv(r.diff_lmm_t_minus_means_t)})`).join('; ')}, while holding its false-positive rate there at {f5Lead.map(r => pc(r.size_lmm_t)).join(', ')}. In the other settings the difference was not settled. </> : <>The difference was not settled in any setting. </>}This is the one place on the page where the heavier analysis bought something, and only where rats differed little (ICC .05). The weighting gives rats with many cells more say, so one would expect the gain to grow with how unequal the counts are; we did not vary that, so it is an expectation, not a result. The mixed model read against a normal curve was again above 5% (up to {pc(Math.max(...F5rows.map(r => r.size_lmm_z)))}).</Prose>

<div className="xdes-branch"><p className="xdes-branch-head"><strong>Deeper: how this table was fitted, and what changed.</strong> Skippable.</p>
<Prose>The plan was to fit these models with statsmodels. Timing one setting before any result showed that statsmodels would take far longer than the processor time planned, so, before any result of this table was read, we wrote our own fit: the restricted likelihood is maximised over the ratio of the two variances on a grid followed by a golden-section search, and everything else follows in closed form (<code>lmm_reml_groups</code> in <code>world.py</code>). On 200 balanced studies it agreed with the closed form of the deeper part above to within {sci(X.anchor.largest_abs_z_difference)} in z. The planned check, that our fit and statsmodels reach the same decision in all but 2% of the first 50 studies of each setting, failed in the first setting: 2.6% of studies without an effect and 7.9% with one. Of the 8 disagreements, 7 were statsmodels fits marked as converged whose likelihood was infinite and whose z was 0 or missing; in the eighth our fit reached the higher restricted likelihood (−2293.579 against −2293.806). The check was then replaced: such statsmodels fits count as failed ({fails5} of {F5rows.length * 100}), and on every other checked study our fit must reach at least statsmodels’ likelihood, less 10<sup>−6</sup>. It did: it was never lower by more than {sci(Math.max(1e-16, -minGap))}, which is rounding. A higher likelihood shows a better fit of the model; it does not show that the test’s false-positive rate is right. That rate comes from the table’s own studies without an effect.</Prose>
<p className="xdes-branch-end">End of the deeper part.</p></div>

<H2>{"4. Power, and the ceiling that cells cannot lift"}</H2>

<Prose>With the right test fixed, the planning question is how many rats. The rat averages are independent normal values, so the animal-means t statistic follows a <strong>noncentral t distribution</strong> with 2<em>n</em><sub>A</sub> − 2 degrees of freedom and noncentrality</Prose>

<Equation>{'\\delta = \\frac{\\Delta_c}{\\sqrt{2\\,(\\sigma_A^2 + \\sigma_C^2/n_C)/n_A}},'}</Equation>

<Prose>and power is the chance that it passes the usual line in either direction. The <a href={testing}>hypothesis-testing lesson</a> and <a href={powerLesson}>Power Analysis for Model Evaluation</a> use the normal approximation; with four degrees of freedom that approximation is too kind, so here the exact distribution is used. Let <M>{'n_C'}</M> grow without end and δ rises only to <M>{'\\Delta_c/\\sqrt{2\\sigma_A^2/n_A}'}</M>: <strong>the ceiling</strong>.</Prose>

<PowerFigure power={p3(atCells(3, 20))} />

<Prose>The drawing shows what “power” means here. The grey curve is the t statistic when the coating does nothing; its two small tails past the dashed lines are the 5% of studies that pass by chance. The blue curve is the same statistic with the coating; it sits to the right by about δ, and the shaded part past the line is the power. More cells push the blue curve right, but only up to the ceiling.</Prose>

<CeilingFigure />

<Prose>With three rats per arm and a coating that adds 15 µV (animal SD 20 µV, cell SD 40 µV, all chosen by us), power is {p3(atCells(3, 5))} at 5 cells per rat, {p3(atCells(3, 20))} at 20, {p3(atCells(3, 100))} at 100, and never more than {p3(ceil(3).limit)}. Twenty rats per arm reach {p3(atCells(20, 20))} with 20 cells each. More channels do not solve a low animal count: they pin down each rat’s own level, which is the very thing the comparison cannot use. Twenty settings of the exact formula were checked against 20,000 simulated studies each; the largest gap was {p3(S6max)} [ours]. Power is planned before the data, from a stated effect and stated spreads. Computing it afterwards from the observed effect adds nothing to the p value, as <a href={powerLesson}>Power Analysis for Model Evaluation</a> explains.</Prose>

<H2>{"5. Put both arms in every animal"}</H2>

<Prose>The ceiling is set by how much rats differ. A design can remove that difference instead of measuring around it: give every rat one coated and one bare shank, with the side decided by a coin. At the club, every player throws both kinds of flight, sets of three alternated by a coin.</Prose>

<ShanksFigure />

<Prose>The test is now a paired one, on one difference per rat with <em>n</em><sub>A</sub> − 1 degrees of freedom. The difference holds the coating, the cells of two shanks, and a <strong>shank wobble</strong>: how much two shanks of one rat differ beyond their cells, with SD <M>{'\\sigma_S'}</M>. Its variance is <M>{'2\\sigma_S^2 + 2\\sigma_C^2/n_C'}</M>; the rat’s own <M>{'\\sigma_A'}</M> has gone. For a fair comparison the split design also gives each rat two shanks, both of one kind, so its rat average carries <M>{'\\sigma_S^2/2'}</M> of wobble too.</Prose>

<Table caption="Six, ten and twenty rats in all, 20 cells per shank, coating 15 µV: power, exact [ours; checked against 20,000 simulated studies each]" headings={['shank wobble (µV)', 'split arms: 6, 10, 20 rats', 'both arms per rat: 6, 10, 20 rats']} rows={[0, 5, 10, 20].map(s => [String(s), [6, 10, 20].map(a => p3(f4(s, a).exact_between)).join(', '), [6, 10, 20].map(a => p3(f4(s, a).exact_within)).join(', ')])} />

<Prose>Both arms per rat lead at every wobble in the table. They stay ahead at any wobble in this model: when the two shanks of a rat differ wildly, both designs carry the same wobble, and the split design still carries the rats’ own spread as well (at a wobble of 40 µV and twenty rats, {p3(X.farWobble.find(r => r.animals === 20 && r.sigmaS === 40).within)} against {p3(X.farWobble.find(r => r.animals === 20 && r.sigmaS === 40).between)}), though at such a wobble neither design is worth running. The largest gap between the exact values and the simulation was {p3(S7max)}. Two conditions come with this: the rat’s own level must add the same amount to both shanks (beyond the wobble), and <strong>nothing from the coated shank may reach the bare one</strong>. Suppose the coating released an anti-inflammatory drug that also protected the bare shank: the difference would shrink by the share that leaks across, and the paired test would look for a smaller effect than the coating has. At the club, a player whose arm adapts to one flight and carries that into the next set is the same failure. The planner shows what the design buys at each animal count.</Prose>

<PlannerLab />

<Prose>Choose “split arms” and slide the animals: the solid curve climbs slowly and the dashed ceiling sits close above it at every cell count. Choose “both arms per animal” and the curve climbs steeply; raise the shank wobble and it flattens again. Two more parts of a design keep these numbers honest. Blocking by a nuisance that is shared, the day of surgery, the surgeon, the litter, puts both arms inside each block, exactly as the two shanks do inside a rat (<a href={sampling}>Sampling, Measurement &amp; Experimental Design</a>, section 8, teaches blocking). And the person who decides which cells count should not know which shank was coated: that decision is part of the measurement, and the next section shows how much it can move.</Prose>

<H2>{"6. The counting trap"}</H2>

<Prose>“Mean amplitude of the recorded cells” sounds like a property of cells. It is also a property of the threshold. <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> calls a cell audible when its filtered peak clears a threshold of six times the noise level, the noise level being the median absolute deviation of the filtered trace scaled to a standard deviation (divided by 0.6745). A coating that lowers the noise floor, and changes no cell at all, lets smaller cells cross the threshold. At the club, better flights miss the board less often; darts that would have missed now land near its edge, and the mean distance of the darts on the board gets worse.</Prose>

<TraceFigure />

<Prose>The drawing shows the threshold at work on the recorded trace itself, the voltage after filtering, with time running to the right. The same six cells fire at the same moments near both probes, so the six downward spikes are the same in both rows. On the bare probe the noise floor is 12 µV, so the dashed line sits at six times that, −72 µV, and only the spikes of 124, 92 and 148 µV cross it: three counted. The coated probe is quieter, 9 µV, its line sits at −54 µV, and now the spikes of 64, 58 and 66 µV cross as well: six counted. The three newcomers are the smallest spikes, so the mean size of the counted spikes falls from 121 to 92 µV [ours, from the drawn sizes] although no spike changed. Where those small spikes come from is the next drawing.</Prose>

<TrapSpaceFigure refMean={trapRef.mean.toFixed(1)} nowMean={trapNow.mean.toFixed(1)} />

<Prose>Small spikes come from far cells: the voltage a spike makes at the tip falls off with the cell’s distance. In the drawing no cell moves. With the floor at 12 µV only the cells inside the inner ring clear the threshold; lower the floor to 9 µV and the threshold reaches the dashed ring, and the cells it adds are the far, small ones. The lab puts the same change in numbers.</Prose>

<TrapLab />

<Prose>Lower the floor from 12 to 9 µV and the share of cells detected rises from {p3(trapRef.share)} to {p3(trapNow.share)}, while the mean amplitude of detected cells falls from {trapRef.mean.toFixed(1)} to {trapNow.mean.toFixed(1)} µV [ours, exact for amplitudes spread as a lognormal with median 60 µV, which we chose]. A coating that improves the recording would be reported as shrinking the spikes. The outcome was decided by the arm. Choose outcomes that the arm cannot filter: the count of audible cells per shank at a threshold fixed in µV beforehand, the floor itself, or the amplitude of cells identified before the change, and fix the choice before the data are seen.</Prose>

<H2>{"7. Write the plan before the data, and say what it allows"}</H2>

<Prose>Everything above is a decision that can be taken before a single cell is recorded, and each one can be bent afterwards without anyone noticing, including the person who bends it. A <strong>pre-registration</strong> is the plan written down and dated before the data exist. For a bench or animal study it states:</Prose>

<ul>
<li>the experimental unit, and how units are assigned to arms (by what random device, within which blocks);</li>
<li>the outcome, with its unit, and the rule that decides which cells or trials count, including the threshold in µV;</li>
<li>the number of animals, with the stated effect, spreads and power behind it, and the ceiling;</li>
<li>the analysis: the animal-means test or a mixed model read against t on the animals, and what is done if cells per animal are very unequal;</li>
<li>when collection stops, and which animals may be excluded and why, before any outcome is seen.</li>
</ul>

<PlanFigure />

<Prose>The timeline puts each of those decisions in its place: the plan is dated first, the coin and the implant follow, and data exist only below the salmon line, from the recording on. The fork at the bottom is the next distinction.</Prose>

<Prose>What follows the plan is <strong>confirmatory</strong>; anything found by looking at the data afterwards is <strong>exploratory</strong>, and is reported as such, as a question for the next study. A recording offers many places to look: 32 channels, several time windows and three outcomes are almost 300 comparisons, and the smallest of 300 p values tells nothing on its own (<a href={multiple}>Multiple Comparisons (Bonferroni, Holm-Bonferroni, Benjamini-Hochberg FDR)</a> (planned)). A result that is not significant is not evidence of no effect; how to tell the two apart is the subject of <a href={testing}>Hypothesis Testing &amp; Confidence Intervals</a>, section 5. Button and colleagues (2013) put the cost of small studies in one line: low power “reduces the likelihood that a statistically significant result reflects a true effect”, and the significant results that do appear give “overestimates of effect size” <Src id="button">Button et al. 2013, abstract</Src>. They estimated the power of the median-sized study in each of 49 neuroscience meta-analyses from 2011, 730 studies in all, and put the median at 21% <Src id="nord">Button et al. 2013, as summarised by Nord et al. 2017</Src>. A reanalysis of the same 730 studies warns against reading one number for the field: their power falls into several clusters, the lowest made up mostly of candidate-gene studies and studies whose meta-analysis found no effect, beside clusters of well-powered studies <Src id="nord">Nord et al. 2017</Src>. Power depends on the subfield and the design, which is why this page computes it for one design rather than quoting a field’s median. How published studies add up into a literature, and what goes missing from it, belongs to <a href={responsible}>Responsible Animal, Human-Tissue and Preclinical Neural Research</a>.</Prose>

<Prose>So what may an engineer claim from a bench or animal result? Four lines, each with its number:</Prose>

<ol>
<li><strong>Units:</strong> “the coating was assigned to <em>n</em> animals, <em>k</em> per arm; cells are observations within them.”</li>
<li><strong>Estimate:</strong> the difference with an interval from the animal-level analysis, in µV, never the cell-level p value.</li>
<li><strong>Design:</strong> how arms were assigned and blocked, whether the outcome could be filtered by the arm, what was planned and what was found afterwards.</li>
<li><strong>Reach:</strong> the setting (dish, animal or person, in the sense of <a href={plasticity}>Plasticity, Sensory Systems &amp; Motor Systems</a>), the species, and that a result in these animals is a hypothesis for the next ones. <a href={comparative}>Comparative Neural Systems, Model Organisms and Translation</a> asks what carries across species.</li>
</ol>

<Prose>And the plainest check of all needs no model: repeat the study in new animals. If the coating is real, the second set of rats will show it again.</Prose>

<H2>{"8. What the final runs were held to"}</H2>

<Prose>Before the final runs we wrote down what each part had to show. The seeds of every run are in the programs (part F<em>k</em>, setting <em>i</em>, uses 1300 + 100<em>k</em> + <em>i</em>), and every number above is read from the saved runs.</Prose>

<Table caption="Success lines fixed before the final runs, and what came out [ours]" headings={['line', 'what it asked', 'result']} rows={[
  ['1', 'the animal-means test within 3.65% and 6.35% in all 18 settings of the first table', S1bad.length ? `failed in ${S1bad.length}: ${S1bad.map(r => `${cellName(r)} (${pc(r.means_t)})`).join('; ')}` : 'held'],
  ['2', 'the hand rule within .05 of the cell-level test wherever ICC is above 0', S2bad.length ? `failed in ${S2bad.length}: ${S2bad.map(r => `${cellName(r)} (${pc(r.hand_rule)} against ${pc(r.cells_t)})`).join('; ')}` : 'held'],
  ['3', 'the mixed model on t and the animal-means test agree in at least 97% of studies in every setting', S3bad.length ? `failed in ${S3bad.length}, all at ICC 0: agreement ${S3bad.map(r => pc(r.same_lmm_t_means_t)).join(', ')}` : 'held'],
  ['4', 'the bootstrap below 3% at ICC 0, and above 8% at 3 rats per arm with ICC .2 or more', S4bad.length ? `failed in ${S4bad.length}: ${S4bad.map(r => `${cellName(r)} (${pc(r.hboot)})`).join('; ')}` : 'held'],
  ['5', 'the closed-form fit and statsmodels reach the same decision in all but 2% of checked studies', `failed: in the balanced runs under the first rule (only fits returning no number set aside), ${pc(f1(3, 50, 0).check_z_differ)} at 3 rats per arm, 50 cells, ICC 0; under the later rule at most ${pc2(Math.max(...X.F1.slice(12).map(r => Math.max(r.check_z_differ, r.check_t_differ))))}; for unequal cells it failed in its first setting and was replaced by the likelihood check of section 3, which held`],
  ['6', 'exact power within .01 of 20,000 simulated studies, 20 settings', S6max < 0.01 ? `held (largest gap ${p3(S6max)})` : 'failed'],
  ['7', 'both designs’ exact power within .01 of simulation, 12 settings', S7max < 0.01 ? `held (largest gap ${p3(S7max)})` : 'failed'],
]} />

<Prose>Lines 6 and 7 could hardly have failed: they check our arithmetic. Lines 1 and 2 failed once each, at the edge of what 1,000 studies can tell apart from chance and of what the hand rule assumes (few rats, high ICC). Line 3 failed exactly where the plan said it might: at ICC 0, when the mixed model often finds no spread between rats and becomes more cautious than the animal-means test. Line 5 failed twice and changed during the runs, as section 3 says. For unequal cells, 7 of the 8 disagreements we examined came from statsmodels fits that had not really converged, and in the eighth our fit reached the higher likelihood; the balanced disagreements were not examined one by one. One timing run of the mixed-model fit was stopped before it produced a result; it is counted in the processor time we used and none of its output appears here.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1, 2, 4, 5 and 6 need paper only. Task 3 needs Python with SciPy. Every study in these tasks is invented.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Find the unit"}</H3>
<Prose>Neurons are grown in 24 culture wells on four plates, one plate prepared on each of four days. Within each plate, a coin decides which wells receive a growth factor and which a control; then 30 cells are imaged in every well. Name the experimental unit, the block and the observational unit, and say what <em>n</em> is.</Prose>
<details><summary>Hint</summary><Prose>Ask where the coin was tossed, and what the wells of one plate share.</Prose></details>
<details><summary>Solution</summary><Prose>The growth factor was assigned per well, so the well is the experimental unit: <em>n</em> = 24 wells, 12 per arm if the coin split each plate evenly. The plate, with its day of preparation, is a block: its wells share the batch of cells, the medium and the day, and the comparison can be made within each plate. The cell is the observational unit; its 30 readings per well are averaged or modelled within the well, never counted as 360 units per arm. A claim that holds beyond these four batches rests on four plates.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The hand rule"}</H3>
<Prose>Cells of one mouse share 15% of the variance (ICC .15), and 12 cells are recorded per mouse. Work out the design effect, the rate at which the cell-level test calls a treatment that does nothing significant, and the number of independent cells that 8 mice × 12 cells are worth.</Prose>
<details><summary>Hint</summary><Prose>The design effect is 1 + (cells − 1) × ICC; Φ(−1.20) is about 0.115.</Prose></details>
<details><summary>Solution</summary><Prose>Design effect 1 + 11 × 0.15 = 2.65. The cell-level t is too large by √2.65 = 1.63, so the rate is 2Φ(−1.96/1.63) = 2Φ(−1.20), about 0.23: some 23% instead of 5%. The 96 cells are worth 96/2.65 ≈ 36 independent cells. For a comparison of treatments assigned per mouse, though, the count that limits the evidence is the number of mice, 8, not 36.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. How many animals"}</H3>
<Prose>Animal SD 12 µV, cell SD 30 µV, effect 11 µV, 40 cells per animal, the arms split between animals. Write a few lines of Python with <code>scipy.stats.nct</code> that give the exact power of the animal-means test at 8 animals per arm, the smallest number per arm that reaches 80%, and the ceiling at 8 per arm.</Prose>
<details><summary>Hint</summary><Prose>Noncentrality 11/√(2(12² + 30²/40)/8); degrees of freedom 14; power is the chance of passing the line in either tail.</Prose></details>
<details><summary>Solution</summary><Prose>The variance of an animal average is 144 + 900/40 = 166.5 µV², so at 8 per arm δ = 11/√(2 × 166.5/8) = 1.70 and power is about 0.36 (<code>stats.nct.sf(t, 14, 1.70) + stats.nct.cdf(-t, 14, 1.70)</code> with <code>t = stats.t.ppf(0.975, 14)</code>). Stepping the number per arm up, 80% is first reached at 23 animals per arm (power about 0.81). With unlimited cells at 8 per arm, δ = 11/√(2 × 144/8) = 1.83 and power is about 0.40: the 40 cells already bring the study close to its ceiling.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Repair a study"}</H3>
<Prose>A report says: “Coated arrays raised unit yield: 412 units against 287, chi-squared p &lt; .001, four rats per arm.” Name what is wrong and write the repaired claim: its unit, its outcome, its analysis and what it may conclude.</Prose>
<details><summary>Hint</summary><Prose>Two problems: what the chi-squared test treats as independent, and how “a unit” is decided.</Prose></details>
<details><summary>Solution</summary><Prose>The chi-squared test treats every sorted unit as an independent trial, while the arrays were assigned to eight rats; units of one rat share its implant. The outcome is also decided by a threshold that the coating may move: if the coating lowers the floor, more units pass with no cell changed. Repair: the rat is the experimental unit; the outcome is the number of units (or audible cells) per rat at a detection threshold fixed in µV before the recordings, and the floor is reported beside it; the analysis compares eight per-rat counts, for example by a t test on the counts or a count model with one value per rat, with an interval; the claim states four rats per arm, says that yield at a fixed threshold rose by so many units per rat with that interval, and says whether the floor changed. With four rats per arm the study is small, and the honest conclusion may be “not settled; plan the next study with both arms in each rat”.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Transfer: a decoder"}</H3>
<Prose>A decoder is trained on one monkey’s recordings over twenty sessions. Trials are split at random into training and test sets, and the paper says the decoder “works in a new session”. What is overstated, and which split would match that claim?</Prose>
<details><summary>Hint</summary><Prose>Trials of one session share that session’s electrode position and the animal’s state that day.</Prose></details>
<details><summary>Solution</summary><Prose>With trials split at random, every test trial has sibling trials from the same session in the training set, so the test measures how well the decoder interpolates within sessions it has seen. The claim “works in a new session” makes the session the unit: hold out whole sessions (for example train on sessions 1 to 15, test on 16 to 20, or leave one session out at a time). A claim about monkeys in general would need more than one monkey. <a href={decoding}>Neural Decoding Evaluation: Subject Splits, Leakage and Operational Metrics</a> takes this further.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A result that is not significant"}</H3>
<Prose>Five rats per arm, animal-means test p = .41, difference 4 µV with a 95% interval of −7 to 15 µV. What may be claimed? What would be needed to say “no meaningful effect”?</Prose>
<details><summary>Hint</summary><Prose>Read the interval, not the p value: which effects does it leave open?</Prose></details>
<details><summary>Solution</summary><Prose>Only that the study did not settle the question: effects from a 7 µV loss to a 15 µV gain are compatible with the data, so neither “the coating works” nor “the coating does nothing” is supported. To claim no meaningful effect, fix beforehand the smallest effect that would matter, say ±5 µV, and show that a 90% interval lies wholly inside it (two one-sided tests); this interval does not, and would need many more rats or a design with both arms in each rat.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Lazic, Clarke-Williams and Munafò (2018), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.2005282">What exactly is ‘N’ in cell culture and animal experiments?</a> The three conditions for an experimental unit, with worked cases of cages, litters and wells.</li>
<li>Saravanan, Berman and Sober (2020), <a href="https://arxiv.org/abs/2007.07797">Application of the hierarchical bootstrap to multi-level data in neuroscience</a>. Read it beside section 3: their power figures are at the usual line, where the bootstrap and the mixed model also give more false positives with few subjects.</li>
<li>The ARRIVE guidelines, <a href="https://arriveguidelines.org/arrive-guidelines/study-design/1b/explanation">item 1b, the experimental unit</a>, with its own example of 50 cells from one mouse.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; Lazic (2010) and Nord and colleagues (2017) on 29 December. Where only the abstract could be read, the entry says so. No number on this page was taken from a table of a paper; all come from running text or an abstract.</Prose>
<ul>
<li id="ref-arrive">ARRIVE guidelines 2.0: Percie du Sert and colleagues (2020), The ARRIVE guidelines 2.0: updated guidelines for reporting animal research, <em>PLOS Biology</em> 18:e3000410. Item 1b and its explanation were read at <a href="https://arriveguidelines.org/arrive-guidelines/study-design/1b/explanation">arriveguidelines.org</a>; the paper’s tables are images and were not read.</li>
<li id="ref-lazic2018">Lazic, Clarke-Williams and Munafò (2018), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.2005282">What exactly is ‘N’ in cell culture and animal experiments?</a>, <em>PLOS Biology</em> 16:e2005282. Abstract, box 1 and the definitions.</li>
<li id="ref-lazic2010">Lazic (2010), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2817684/">The problem of pseudoreplication in neuroscientific studies: is it affecting your analysis?</a>, <em>BMC Neuroscience</em> 11:5. Full text read on PubMed Central (methods and results: one issue, 19 papers, the counts behind 12% and 36%).</li>
<li id="ref-aarts">Aarts, Verhage, Veenvliet, Dolan and van der Sluis (2014), A solution to dependency: using multilevel analysis to accommodate nested data, <em>Nature Neuroscience</em> 17:491. Abstract only, read at the <a href="https://dare.uva.nl/id/4bfe8e48-3ca1-4af0-9462-3f594a6cfe31">University of Amsterdam repository</a>; the full text could not be opened (the publisher’s site answered with a server error, and no open copy was found). It reports false-positive rates “up to 80%” under conditions we could not read, so the page does not use that figure; the full text would have given those conditions.</li>
<li id="ref-saravanan">Saravanan, Berman and Sober (2020), <a href="https://arxiv.org/abs/2007.07797">Application of the hierarchical bootstrap to multi-level data in neuroscience</a>, <em>Neurons, Behavior, Data analysis, and Theory</em>. Abstract and running text of the preprint; no value was read from a figure.</li>
<li id="ref-button">Button, Ioannidis, Mokrysz, Nosek, Flint, Robinson and Munafò (2013), <a href="https://doi.org/10.1038/nrn3475">Power failure: why small sample size undermines the reliability of neuroscience</a>, <em>Nature Reviews Neuroscience</em> 14:365. Abstract only; the full text could not be opened. Its median power of 21% is quoted as Nord and colleagues report it.</li>
<li id="ref-nord">Nord, Valton, Wood and Roiser (2017), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5566862/">Power-up: a reanalysis of ‘power failure’ in neuroscience using mixture modeling</a>, <em>Journal of Neuroscience</em> 37:8051. Full text read on PubMed Central: how Button and colleagues computed the 21%, and the clusters of power in the same 730 studies.</li>
<li id="ref-hurlbert">Hurlbert (1984), <a href="https://doi.org/10.2307/1942661">Pseudoreplication and the design of ecological field experiments</a>, <em>Ecological Monographs</em> 54:187, where the word was coined; known to us only as Lazic and colleagues (2018) cite it.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now name the experimental unit and the observational unit of a neural study, and say that the sample size is where the randomization was. You can estimate with the hand rule how far a test that counts cells overstates the evidence, at a stated ICC and cell count, and you can say why it is the rats that limit the evidence. You can run the animal-means test, the plain rival whose false-positive rate stayed near 5% in our balanced runs (outside the band in one of 18 settings) where the heavier analyses’ did not (their extra power at the usual line was mostly extra false positives; at an equal rate, a limit no study can set, only the bootstrap kept a small lead, and only with few rats), and you know that a mixed model read against t on the animals gives the same answer there, and gained a little power only with unequal cells per animal when rats differed little (ICC .05, at {f5Lead.map(r => r.n_a).join(' and ')} rats per arm; not settled at the other settings). You can compute exact power with the noncentral t, show the ceiling that more cells cannot pass, and say what putting both arms in every animal buys and what it requires. You can spot an outcome that the arm itself filters, and write a dated plan that fixes unit, outcome, inclusion rule, numbers and analysis before the data. And you keep the simplest check in view: repeat the study in new animals.</Prose>
<Prose>In one line: count what was assigned, plan from how much those units differ, put both arms inside each unit where nothing can leak across, and fix the outcome before the data can choose it.</Prose>
<Prose>Lessons that continue from here: <a href={psychophysics}>Psychophysics and Signal Detection for Neural Engineering</a> for measuring what a person perceives, where trials and people raise the same question of units; <a href={decoding}>Neural Decoding Evaluation: Subject Splits, Leakage and Operational Metrics</a> for splits that respect sessions and subjects; <a href={responsible}>Responsible Animal, Human-Tissue and Preclinical Neural Research</a> for the rules of animal work, reporting standards and what happens to studies after they are run; <a href={comparative}>Comparative Neural Systems, Model Organisms and Translation</a> for which animal answers which question; and <a href={bootstrap}>Bootstrap Confidence Intervals (BCa)</a> and <a href={probability}>Probability Distributions &amp; Bayes’ Theorem</a> for the tools underneath. <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> frames what an engineered answer owes.</Prose>
</section>
</div>,
};
