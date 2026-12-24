import { Callout, H2, H3, Prose, Code } from '../../components/content';
import { CodeBlock } from '../../components/content/Code.jsx';
import { Math, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import { RunnableExample } from '../../components/lesson-labs/RunnableExample.jsx';
import {
  ApsLab, IntervalLab, MonotoneLab, RankLab, ReliabilityLab, TemperatureLab,
} from '../../components/lesson-labs/CalibrationLabs.jsx';
import {
  ClassThresholdFigure, ConditioningForkFigure, CqrFigure, GroupMosaicFigure, LabelRolesFigure, MapComparisonFigure,
  MeasuredClassificationFigure, MeasuredIntervalsFigure, ProbabilityLayersFigure, RegressionRolesFigure,
  ResolutionFigure, ScoreSetFigure,
} from '../../components/lesson-labs/CalibrationFigures.jsx';
import { KindTag, Table } from '../../components/lesson-labs/CalibrationShared.jsx';
import { calibrationExamples } from '../calibration-examples.js';
import { calibrationData } from '../calibration-data.js';
import { PinballTiltFigure, JackknifePairedCandidatesFigure } from '../../components/lesson-labs/CalibrationIntuitionFigures.jsx';
import {
  brierLoss, classSets, conditioningFork, conformalRank, conformalThreshold, cqrInterval,
  fitPav, fixtures, floatingBoundaryCheck, isotonicPredict, mosaicMarginal, normalizedInterval,
  positivePredictiveValue, reliability, resolutionComparison, rocAuc, softmaxAt,
} from '../calibration-models.js';

/** Print a computed number with a typographic minus sign and no float dust. */
const num = value => String(Number(value.toFixed(9))).replace('-', '−');
/* `Math` in this module is the KaTeX component imported above, not the global
   object: writing `Math.round` here resolves to that component and silently
   yields `undefined` rather than a number. Anything that would reach for the
   global `Math` gets an explicit, shadow-proof helper instead. */
const num3 = value => num(Number(value.toFixed(3)));
const num4 = value => num(Number(value.toFixed(4)));
const texFraction = value => ({ 0.5: '\\tfrac12', 1: '1', 0: '0' }[value]
  ?? (value > 0.33333 && value < 0.33334 ? '\\tfrac13' : num3(value)));
const percent = (value, digits = 2) => String(Number((100 * value).toFixed(digits)));
const setText = (included, names) => `{${included.map((keep, index) => (keep ? names[index] : null)).filter(Boolean).join(', ')}}`;

const classification = calibrationData.classification;
const regression = calibrationData.regression;
const provenance = calibrationData.provenance;
const record = calibrationData.constructedRecord;

const forecasts = fixtures.cards.map(card => card.forecast);
const outcomes = fixtures.cards.map(card => card.outcome);
const twoBins = reliability(forecasts, outcomes, fixtures.twoBinEdges);
const oneBin = reliability(forecasts, outcomes, fixtures.oneBinEdges);
const repaired = reliability(fixtures.repairedForecasts, outcomes, fixtures.twoBinEdges);
const brierBefore = brierLoss(forecasts, outcomes);
const brierRepaired = brierLoss(fixtures.repairedForecasts, outcomes);
const aucBefore = rocAuc(forecasts, outcomes);
const aucRepaired = rocAuc(fixtures.repairedForecasts, outcomes);

const resolution = resolutionComparison(fixtures.resolution);
const pav = fitPav(fixtures.pavScores, fixtures.pavLabels);
const pavTies = fitPav(fixtures.tiedScores, fixtures.tiedLabels);
const coolTemperature = softmaxAt(fixtures.temperatureLogits, 1);
const warmTemperature = softmaxAt(fixtures.temperatureLogits, 2);

const workedThreshold = conformalThreshold(fixtures.calibrationScores, fixtures.defaultAlpha);
const tinyAlphaRank = conformalRank(fixtures.calibrationScores.length, 0.05);

const normalizedScores = fixtures.residuals.map((residual, index) => residual / fixtures.localScales[index]);
const absoluteThreshold = conformalThreshold(fixtures.residuals, fixtures.intervalAlpha);
const normalizedThreshold = conformalThreshold(normalizedScores, fixtures.intervalAlpha);
const easyInterval = normalizedInterval(fixtures.queries[0].centre, fixtures.queries[0].localScale, normalizedThreshold.q);
const hardInterval = normalizedInterval(fixtures.queries[1].centre, fixtures.queries[1].localScale, normalizedThreshold.q);
const easyAbsolute = normalizedInterval(fixtures.queries[0].centre, 1, absoluteThreshold.q);

const mosaic = mosaicMarginal(fixtures.mosaic);
const ppvHalf = positivePredictiveValue(fixtures.labelShift.sensitivity, fixtures.labelShift.falsePositiveRate, 0.5);
const ppvTenth = positivePredictiveValue(fixtures.labelShift.sensitivity, fixtures.labelShift.falsePositiveRate, 0.1);
const boundary = floatingBoundaryCheck(fixtures.floatingBoundary.positiveProbability);

/* Practice tasks use their own numbers: none of them is drawn, worked or
   reachable in a lab on this page. */
const practiceFork = conditioningFork([
  { name: 'small group', share: 0.25, forecast: 0.1, positiveRate: 0.25 },
  { name: 'large group', share: 0.75, forecast: 0.9, positiveRate: 0.95 },
]);
const practicePavScores = [1, 2, 3, 4, 5, 6, 7];
const practicePavLabels = [0, 1, 1, 0, 0, 1, 1];
const practicePav = fitPav(practicePavScores, practicePavLabels);
const practiceRankScores = Array.from({ length: 19 }, (_value, index) => (index + 1) / 2);
const practiceRankTen = conformalThreshold(practiceRankScores, 0.1);
const practiceRankFour = conformalThreshold(practiceRankScores, 0.04);
const practiceRankFive = conformalThreshold(practiceRankScores, 0.05);
const practiceCqrBase = { lower: 40, upper: 64 };
const practiceCqrScores = [-6, -3, -1, 2, 4];
const practiceCqrHalf = conformalThreshold(practiceCqrScores, 0.5);
const practiceCqrHalfInterval = cqrInterval(practiceCqrBase.lower, practiceCqrBase.upper, practiceCqrHalf.q);
const practiceCqrFifth = conformalThreshold(practiceCqrScores, 0.2);
const practiceCqrFifthInterval = cqrInterval(practiceCqrBase.lower, practiceCqrBase.upper, practiceCqrFifth.q);
const practiceVectorSets = classSets(fixtures.practiceVector, fixtures.practiceQ);
const practiceVectorNarrower = classSets(fixtures.practiceVector, 0.6);
const triage = { coverageA: 95, sizeA: 2.4, coverageB: 85, sizeB: 1.1 };
const triageCost = (coverage, size, missCost) => (100 - coverage) * missCost + (size - 1) * 100;
const triageTie = ((triage.sizeA - triage.sizeB) * 100) / ((100 - triage.coverageB) - (100 - triage.coverageA));

const sigmoidRow = classification.methods.sigmoid;
const isotonicRow = classification.methods.isotonic;
const ridgeRow = regression.methods.ridge_absolute;
const cqrRow = regression.methods.cqr;
const rawQuantileRow = regression.methods.raw_quantiles;

const headings = [
  '1. A probability is a statement about a conditioning population',
  '2. Build a reliability diagram from the actual observations',
  '3. Fit a probability map to independent predictions',
  '4. Decide who is allowed to see each label',
  '5. Conformal prediction starts with an ordering of mistakes',
  '6. Adapt the set to the quantity you want to predict',
  '7. Run two complete offline experiments',
  '8. Interpret coverage without changing the probability statement',
  '9. Deeper: change the score or the guarantee deliberately',
  '10. Practice: calculate, change, and interpret',
  '11. What you can now do, and where it goes next',
];
const headingId = heading => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Program({ example, children }) {
  return <section>
    <Prose><strong>Before running:</strong> {example.question}</Prose>
    <RunnableExample example={example}>{children}</RunnableExample>
  </section>;
}

function Practice({ title, question, hint, revealLabel = 'Show the explained solution', children }) {
  return <section className="cal-practice">
    <H3>{title}</H3>
    <Prose>{question}</Prose>
    {hint && <details><summary>Get a hint</summary><Prose>{hint}</Prose></details>}
    <details><summary>{revealLabel}</summary>{children}</details>
  </section>;
}

const windowsSetup = [
  'py -3.12 -m venv .venv',
  `.venv\\Scripts\\python -m pip install numpy==${provenance.environment.numpy} scipy==${provenance.environment.scipy} scikit-learn==${provenance.environment.scikitLearn}`,
  '.venv\\Scripts\\python calibration_calculations.py',
  '.venv\\Scripts\\python uncertainty_experiments.py',
].join('\n');

const calibrationContent = {
  title: 'Calibration & Conformal Prediction',
  readTime: '~55 min first pass · ~110 min complete read + 70–110 min code and practice',
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot cal-lesson">
    <LessonIntro
      prerequisites={<>Conditional probability, averages, sorting, and the idea of a held-out sample.{' '}
        <Math>{'\\mathbb E[Y\\mid P]'}</Math> means “among the inputs that received a given forecast, how often
        did the event happen”. The preceding <a href="/learn/path/full-curriculum/pac-learning-vc-dimension?module=classical-ml">PAC
        Learning &amp; VC Dimension</a> lesson concerned population error and variation across training samples;
        this one asks what a single predicted number means.{' '}
        <a href="/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml">Evaluation
        Metrics</a> and logistic regression help, and the operations they contribute are refreshed where they are
        needed. Reliability diagrams, the pool-adjacent-violators algorithm, temperature scaling, nonconformity
        scores and the split-conformal rank are all introduced here.</>}
      sections={headings.map(heading => [headingId(heading), heading.replace(/^\d+\. /, '')])}>
      A classifier assigns an unfamiliar recording a probability of .9 for “mechanical fault”. Another system
      returns a set: {'{'}loose bearing, rubbing belt{'}'}. A third predicts tomorrow's sound level as 120 dB with
      an interval from 113 to 127 dB. All three communicate uncertainty and all three make different promises. You
      will build a reliability diagram from ten cards and watch its error vanish without a single forecast
      changing, pool a monotone map by hand, calculate the exact rank{' '}
      <Math>{'k=\\lceil (n+1)(1-\\alpha)\\rceil'}</Math> that reserves a place for an example you have not seen,
      turn a residual scale into a physical interval, and then read two complete experiments on real data in which
      the best-covering method is not the most useful one.
    </LessonIntro>

    <div className="cal-route"><Prose opening="route"><strong>First pass.</strong> Read sections 1–8 and do practice 1–6. That
      route gets you the two meanings of calibration, a reliability diagram you built yourself, a fitted
      probability map, the four separate jobs a label can do, the exact finite rank and why it has an{' '}
      <Math>{'n+1'}</Math> in it, intervals in real units, and a measured comparison you can judge. Run the three
      short programs on the way and download the two complete ones for section 7. Section 9 is a deeper branch:
      adaptive sets, full conformal and jackknife+, covariate shift, risk control and the library route. Come back
      to it once the rank calculation feels automatic.</Prose></div>

    <Prose><strong>Calibration</strong> asks whether forecasts carrying a stated probability have the
      corresponding outcome frequency in the population of interest. <strong>Conformal prediction</strong> turns a
      fixed prediction procedure and fresh labelled examples into sets with a particular coverage guarantee.
      Neither operation makes an inaccurate model accurate by definition. The useful result is a prediction whose
      meaning, construction and limits you can explain.</Prose>

    <Callout title="Three kinds of number live on this page, and they are never the same thing">
      An <strong>exact constructed population</strong> quantity is a designed teaching value: the two forecast
      groups in section 1, the group mosaic in section 8 and the prevalence example carry no sampling error at
      all. A <strong>calibration</strong> quantity is learned from held-out rows (a fitted map, a rank, a
      threshold) and would be a different number on another sample. An <strong>assessment</strong> quantity is a
      finite count of recorded outcomes with a denominator, such as 71 of 80. Conformal validity is{' '}
      <em>marginal</em> and rests on exchangeability, so an assessment count read as a conditional or future
      guarantee is the single most consequential mistake available here. The measured tables name their kind, and
      the rest of the lesson refers back to this rather than repeating the warning.
    </Callout>

    {/* ============================================================ §1 */}
    <H2>{headings[0]}</H2>
    <Prose>Suppose a weather service issues “70% chance of rain” on many days. Among the days receiving that
      forecast, the rain frequency should approach .7 in the population the service describes. This is not a
      demand that any one day contain 70% rain, or that exactly seven of the next ten forecasts succeed.</Prose>
    <Prose>Let <Math>{'Y'}</Math> be 1 when the event happens and 0 otherwise, and
      let <Math>{'P=p(X)'}</Math> be the model's probability for that event. Binary class-probability
      calibration means</Prose>
    <MathBlock>{'\\mathbb E[Y\\mid P]=P.'}</MathBlock>
    <Prose>The left side is the positive rate among inputs receiving a given forecast; the right side is the
      stated forecast. With continuously varying probabilities the conditioning is understood through a
      conditional expectation, and we estimate it from nearby scores because an exact decimal may never repeat. A
      finite sample estimates this population relationship and can disagree with it through sampling noise.</Prose>

    <H3>Class probability and confidence of being correct</H3>
    <Prose>For a binary prediction <Math>{'p=.2'}</Math>, the model assigns .2 to class 1 and .8 to class 0. If it
      predicts class 0, its top-class confidence is .8. A plot of <Math>{'p'}</Math> against the frequency
      of <strong>class 1</strong> is therefore a different plot from one of maximum confidence
      against <strong>whether the selected class was correct</strong>.</Prose>
    <Prose>That distinction can conceal real errors. Take two equally common forecast groups. Group A
      receives {num(fixtures.forecastGroups[0].forecast)} but has a true class-1 rate
      of {num(fixtures.forecastGroups[0].positiveRate)}; group B
      receives {num(fixtures.forecastGroups[1].forecast)} with a true class-1 rate
      of {num(fixtures.forecastGroups[1].positiveRate)}. Class-1 probabilities are too low in both groups. Plot
      the same two groups both ways and compare where the points land.</Prose>

    <ConditioningForkFigure />

    <Prose>In the class-1 reading each group is its own point, and each sits .1 above the dashed diagonal: the
      forecast understates how often class 1 happens. In the confidence reading both groups have top-class
      confidence .8, so they pool into one point, and the pooled rate of being right is also .8. A confidence-only
      diagram looks perfect because it merges two different mistakes.</Prose>
    <Prose>For several classes, useful questions include calibration of each class's probability against that
      class's indicator, calibration of top confidence against correctness, and calibration of the entire
      predicted probability vector. These condition on different information. To examine the forecast for
      class <Math>{'k'}</Math>, use the pairs <Math>{'(p_k,\\mathbf 1\\{Y=k\\})'}</Math> across the relevant
      evaluation population; restricting to examples with <Math>{'Y=k'}</Math> leaves only positive outcomes and
      is not a class-<Math>{'k'}</Math> reliability diagram at all.{' '}
      <a href="https://proceedings.mlr.press/v89/vaicenavicius19a/vaicenavicius19a.pdf">Vaicenavicius and
      colleagues</a> set out the definitions and the evaluation framework.</Prose>

    <H3>Calibration can discard useful information</H3>
    <Prose>Imagine two equally common production lines whose true fault rates
      are {num(fixtures.resolution.rates[0])} and {num(fixtures.resolution.rates[1])}. A model
      assigns {num(resolution.coarseForecast)} to both. It is calibrated when you condition only on that score,
      because the combined rate is {num(resolution.coarseForecast)}. A model that keeps the line information and
      reports {num(fixtures.resolution.rates[0])} or {num(fixtures.resolution.rates[1])} is also calibrated, with
      more <strong>resolution</strong>: it separates groups whose outcome frequencies differ.</Prose>
    <Prose>Suppose releasing a faulty item costs {fixtures.resolution.releaseCost} units, releasing a sound item
      costs nothing, and quarantining any item costs {fixtures.resolution.quarantineCost}. Release has expected
      cost <Math>{'80p'}</Math> and quarantine costs 20, so the threshold
      is <Math>{'p=' + num(resolution.decideThreshold)}</Math>. Here are both forecasts against that threshold, and
      what each one costs.</Prose>

    <ResolutionFigure />

    <Prose>The coarse score releases everyone, costing {num(resolution.coarseCost)} on average. Using the two
      rates releases the lower group and quarantines the higher one, costing {num(resolution.fullCost)}.
      Recall that Brier loss is the average squared probability error, <Math>{'(p-y)^2'}</Math>. In a group
      whose positive rate is <Math>{'r'}</Math>, forecasting <Math>{'p'}</Math> has expected
      loss <Math>{'r(1-p)^2+(1-r)p^2'}</Math>: weight the error for each possible outcome by how often it occurs.
      Averaging across the two equally common groups gives {num(resolution.coarseBrier)} for the constant score
      and {num(resolution.fullBrier)} for the two exact group rates. Both forecasts are calibrated. The better
      proper score reflects additional useful information, not a calibration repair.</Prose>
    <Prose>Calibration supports sensible decisions using the information in a score; it does not guarantee that
      the score keeps everything useful for the decision. That is the distinction between ranking, probability
      quality and operational cost developed
      in <a href="/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml">Evaluation
      Metrics</a> and put to work
      in <a href="/learn/path/full-curriculum/decision-theory-risk-cost-sensitive-decisions?module=math-foundations">Decision
      Theory</a>.</Prose>

    {/* ============================================================ §2 */}
    <H2>{headings[1]}</H2>
    <Prose>Use this small <strong>constructed sample</strong> of ten cards, A to J. Five cards carry
      forecast {num(fixtures.cards[0].forecast)}, of which {twoBins.bins[0].positive} turned out positive, and five
      carry forecast {num(fixtures.cards[5].forecast)}, of which {twoBins.bins[1].positive} turned out
      positive.</Prose>
    <Prose>A reliability diagram groups the forecasts into bins, then places each bin's mean predicted class-1
      probability on the horizontal axis and its observed class-1 fraction on the vertical axis. The dashed
      diagonal is where the two agree. What happens to the diagram, and to its summary error, when one card's
      forecast crosses a bin edge? The upper drawing is the reliability diagram the cards produce; the lower one shows the ten
      cards themselves on the forecast axis, filled blue for outcome 1 and hollow rose for outcome 0.
      Choose a card and move its forecast underneath.</Prose>

    <ReliabilityLab />

    <Prose>At the opening state the two bins give the points{' '}
      ({num(twoBins.bins[0].meanP)}, {num(twoBins.bins[0].fractionPositive)})
      and ({num(twoBins.bins[1].meanP)}, {num(twoBins.bins[1].fractionPositive)}).
      At <Math>{'x=' + num(twoBins.bins[1].meanP)}</Math>,{' '}
      <Math>{'y=' + num(twoBins.bins[1].fractionPositive)}</Math> is <strong>below</strong> the diagonal: the
      positive probability is overestimated. At <Math>{'x=' + num(twoBins.bins[0].meanP)}</Math> the point is
      above: it is underestimated. On a top-confidence diagram, below the diagonal specifically means
      overconfidence about the selected class. Move card J, an outcome-0 card, down to .45: it joins the lower
      bin, which then holds six cards with mean forecast .2417 and observed fraction 1/3, and the upper bin's
      observed fraction rises to .75. A forecast of exactly .5 belongs to the bin on its right, and a forecast of
      exactly 1 to the last bin.</Prose>
    <Prose>The count row under the diagram matters. Two positives out of five are weak evidence about a precise
      population rate; two hundred out of five hundred are substantially more precise. A dot without its
      denominator hides that difference. An empty bin has no estimated fraction, so it gets no point; it is not a
      bin with zero positive outcomes.</Prose>

    <H3>What binned Expected Calibration Error measures</H3>
    <Prose>For bins <Math>{'B_b'}</Math>, define the sample summary</Prose>
    <MathBlock>{'\\begin{gathered}\\widehat{\\mathrm{ECE}}\\\\[4pt]=\\sum_b\\frac{n_b}{n}\\left|\\bar y_b-\\bar p_b\\right|.\\end{gathered}'}</MathBlock>
    <Prose>With one bin for each forecast group, ECE is {num(twoBins.ece)}. Switch the lab to one bin: both means
      become {num(oneBin.bins[0].meanP)}, giving an ECE of exactly {num(oneBin.ece)}. The model did not change.
      The binning erased two opposing local discrepancies.</Prose>
    <Prose>Binning creates two competing problems: wide bins hide variation, while small bins have noisy outcome
      counts. Even a perfectly calibrated population can produce a nonzero empirical ECE, and a zero empirical ECE
      for a particular binning does not prove calibration. Report the population, the forecast definition, the
      boundaries, the bin counts and the sampling uncertainty along with the summary, and choose the analysis
      before using it to select a model. Repeatedly searching bin schemes for the smallest ECE is another form of
      selection.{' '}
      <a href="https://proceedings.mlr.press/v89/vaicenavicius19a/vaicenavicius19a.pdf">Section 4 of the primary
      evaluation study</a> discusses these estimation effects.</Prose>
    <Prose>For the two-bin sample, replacing {num(fixtures.cards[0].forecast)} and {num(fixtures.cards[5].forecast)} with
      the observed fractions {num(repaired.bins[0].meanP)} and {num(repaired.bins[1].meanP)} gives
      zero <strong>in-sample</strong> ECE. Brier loss falls from {num(brierBefore)} to {num(brierRepaired)}, while
      ROC AUC stays at {num(aucBefore.value)} before and {num(aucRepaired.value)} after, because replacing each
      group's forecast by its own observed fraction leaves the ordering untouched. It is a useful calculation, but
      fitting and judging the repair on the same ten outcomes would not establish generalisation.</Prose>

    <Program example={calibrationExamples.reliability}>
      <Prose>The guard block at the top of <Code>reliability</Code> belongs to the complete program, and it earns
        its place here: a learner who edits the boundaries can easily pass a list that does not span the whole
        probability scale, which would drop observations in silence rather than raising anything. Note the last
        line of the output. The boundary example has forecasts 0, .5 and 1. The bin [0, .5) holds the 0, and the
        bin [.5, 1] holds both .5 and 1, so the counts are [1, 2]. A rule that excluded a forecast of exactly 1
        would count one card in the second bin, and the card it lost would be the most confident one.</Prose>
    </Program>

    {/* ============================================================ §3 */}
    <H2>{headings[2]}</H2>
    <Prose>A raw model score may rank examples well without being a probability. A support-vector classifier's
      decision score is one example. Applying a sigmoid merely puts that score between zero and one; it does not
      establish that .8 means an 80% event rate.</Prose>
    <Prose>We keep the base predictor fixed and learn a map from its score to a probability, using examples that
      did not fit that predictor. The map has its own parameters and can overfit, so its performance has to be
      assessed on further observations.</Prose>

    <H3>Sigmoid calibration: fit both slope and offset</H3>
    <Prose>Write the logistic function as <Math>{'\\sigma(z)=1/(1+e^{-z})'}</Math>. A sigmoid calibrator uses</Prose>
    <MathBlock>{'q(s)=\\sigma(as+b).'}</MathBlock>
    <Prose>The slope controls how quickly probabilities change with the score; the offset moves the probability
      scale. At <Math>{'q=.5'}</Math>, <Math>{'as+b=0'}</Math>, so changing <Math>{'b'}</Math> can change
      predicted classes under a .5 threshold. A positive <Math>{'a'}</Math> keeps the score order, a
      negative <Math>{'a'}</Math> reverses it, and a zero <Math>{'a'}</Math> produces a constant. Multiclass
      one-versus-rest mappings followed by normalisation have additional interactions, and their effects cannot be
      read off one binary curve.</Prose>
    <Prose>For binary labels, fit <Math>{'a'}</Math> and <Math>{'b'}</Math> by minimising average log loss. A
      numerically stable contribution is <Code>logaddexp(0, z) - target*z</Code>,
      with <Math>{'z=as+b'}</Math>; its gradients are the averages of <Math>{'(q-\\text{target})s'}</Math> and{' '}
      <Math>{'q-\\text{target}'}</Math>. This is the same residual mechanism as logistic regression, applied to
      one already-computed score.</Prose>
    <Prose>Platt's method uses smoothed targets: positives
      receive <Math>{'(N_+{+}1)/(N_+{+}2)'}</Math> and negatives <Math>{'1/(N_-{+}2)'}</Math>. Smoothing
      discourages infinite logits on a separable calibration sample. It is part of the stated fit, not a promise
      of exact calibration.</Prose>
    <Prose>A calibration sample with only one outcome class carries no evidence about the missing class, so the
      sigmoid fitter in this lesson's program requires both classes and declines to fit otherwise. That is an
      evidence policy, not a claim that smoothing has no numerical solution. With a constant smoothed
      target <Math>{'t\\in(0,1)'}</Math>, the constant map <Math>{'a=0,\\ b=\\log(t/(1-t))'}</Math> minimises the
      loss; when scores vary, the two parameters are uniquely determined. For six positive labels, for
      example, <Math>{'t=7/8'}</Math> and <Math>{'b=\\log 7'}</Math>.{' '}
      <a href="https://www.csie.ntu.edu.tw/~htlin/paper/doc/plattprob.pdf">Lin, Lin and Weng's analysis</a> gives
      the convexity condition. ROC AUC has a different problem: with only one class there is no
      positive–negative pair to compare, so AUC itself is undefined. A rare class missing from a calibration split
      is an ordinary way to encounter both issues.</Prose>
    <Prose>For scores <Math>{'[-3,-2,-1,0,1,2,3,4]'}</Math> and
      labels <Math>{'[0,1,0,0,1,0,1,1]'}</Math>, the fit
      obtains <Math>{'a\\approx' + num4(record.sigmoid.a)}</Math> and <Math>{'b\\approx' + num4(record.sigmoid.b)}</Math>.
      These are fitted values for a constructed example, not an independently measured improvement.</Prose>

    <H3>Isotonic calibration: pool a local contradiction</H3>
    <Prose>Sometimes a sigmoid is too restrictive, but higher scores should still mean no lower
      probability. <strong>Isotonic regression</strong> fits non-decreasing probabilities by minimising the sum of
      squared differences from the observed labels. Sort the observations by their scores while keeping the labels
      attached; do not sort the labels separately.</Prose>
    <Prose>Start with each distinct score as a block. A block's fitted probability is its fraction of positive
      outcomes. If a left block's mean exceeds its right neighbour's, the required monotonicity is violated: merge
      them and replace both estimates by their combined, count-weighted mean, then continue backwards if the merge
      creates a further violation. That is the pool-adjacent-violators algorithm.</Prose>
    <Prose>In the eight-score example the sequence of raw label means
      is <Math>{'[0,1,0,0,1,0,1,1]'}</Math>. The 1 followed by 0 merges to <Math>{'\\tfrac12'}</Math>, then that
      block and the next 0 merge to <Math>{'\\tfrac13'}</Math>; the later 1, 0 pair merges
      to <Math>{'\\tfrac12'}</Math>. The fitted values become</Prose>
    <MathBlock>{'[0,\\tfrac13,\\tfrac13,\\tfrac13,\\tfrac12,\\tfrac12,1,1].'}</MathBlock>
    <Prose>Here is that fit drawn beside the two-parameter sigmoid on the same eight observations.</Prose>

    <MapComparisonFigure />

    <Prose>Equal raw scores must receive equal fitted values.
      For scores <Math>{'[-2,-2,0,1]'}</Math> with labels <Math>{'[1,0,0,1]'}</Math>, group the
      two <Math>{'-2'}</Math> observations first: their mean is {num(0.5)} with weight 2. Pooling with the zero at
      score 0 gives 1/3 with weight {pavTies.blocks[0].weight}. The fitted values at the
      distinct scores <Math>{'[-2,0,1]'}</Math> are{' '}
      <Math>{'[' + pavTies.fitted.map(value => texFraction(value)).join(',') + ']'}</Math>. Averaging block means without
      their counts would give {num((0.5 + 0) / 2)}, which is the wrong answer.</Prose>
    <Prose>Which pair merges first, and what does each merge pool to? Step the algorithm one merge at a time. It
      opens on six scores of its own; the eight scores above and the four with a tie are in the list.</Prose>

    <MonotoneLab />

    <Prose>On the six scores, the first violation is the 1 at score −2 followed by the 0 at −1; they pool to 1/2.
      The next is the 1 at 0 followed by the 0 at 1, which also pools to 1/2, and then nothing violates. Back on
      the four tied scores, the first stage already shows the two −2 observations as one block at 1/2 with weight
      2, before any merge.</Prose>

    <Program example={calibrationExamples.monotone}>
      <Prose>The stack implementation is linear after sorting; sorting ordinarily
        costs <Math>{'O(n\\log n)'}</Math>. The fitted values are defined at the observed knots and are constant
        within pooled blocks. A library must also specify how to predict between knots and outside the observed
        range: the complete program uses scikit-learn's interpolation with endpoint clipping, so halfway between
        the first two knots the value
        is {num4(isotonicPredict(pav.knots, pav.fitted, (pav.knots[0] + pav.knots[1]) / 2))} rather than either
        neighbour. The result need not be a staircase between every pair of distinct knots.</Prose>
    </Program>

    <Prose>More flexibility requires enough informative calibration observations, especially in rare score
      regions. There is no universal sample count at which isotonic suddenly becomes preferable. It can introduce
      ties and change AUC despite being monotone, so assess held-out proper scores, reliability counts and the
      relevant decisions together.{' '}
      <a href="https://scikit-learn.org/stable/modules/calibration.html">Scikit-learn's calibration guide</a> sets
      out both methods.</Prose>

    <H3>Temperature scaling: change confidence while keeping the winning logit</H3>
    <Prose>A multiclass model often produces logits <Math>{'z_1,\\dots,z_K'}</Math>, and softmax turns them into
      positive numbers summing to one. <strong>Temperature scaling</strong> uses one positive <Math>{'T'}</Math>:</Prose>
    <MathBlock>{'q_k=\\frac{\\exp(z_k/T)}{\\sum_j\\exp(z_j/T)}.'}</MathBlock>
    <Prose>For logits <Math>{'[3,1,0]'}</Math>, <Math>{'T=1'}</Math> produces
      approximately <Math>{'[' + coolTemperature.map(value => num3(value)).join(',') + ']'}</Math>.
      With <Math>{'T=2'}</Math> it becomes <Math>{'[' + warmTemperature.map(value => num3(value)).join(',') + ']'}</Math>.
      The leading class stays first. Dividing all logits by the same positive number keeps their
      within-example order and their ties, so the top-1 class and its accuracy stay the same under the same tie
      rule. Can a probability threshold still change its decision? Each bar below splits one unit of probability
      among A, B and C at one temperature; the light line is a threshold on A's probability.</Prose>

    <TemperatureLab />

    <Prose>At a threshold of .7, A clears it at <Math>{'T=.5'}</Math> and <Math>{'T=1'}</Math> and misses it
      at <Math>{'T=2'}</Math> and <Math>{'T=4'}</Math>, although A wins every row. A claim about top-1 accuracy is
      not a claim about every downstream action.</Prose>
    <Prose>Fit <Math>{'T'}</Math> by minimising held-out multiclass log loss. Using inverse
      temperature <Math>{'\\beta=1/T'}</Math>, the objective is the average
      of <Code>logsumexp(beta*z) - beta*z_true</Code>, whose derivative compares the probability-weighted mean
      logit with the true-class logit. The program's fit searches a declared positive range and reports whether
      the answer lands near its boundary: on four constructed rows it
      returns <Math>{'T\\approx' + num4(record.temperatureFit.temperature)}</Math>, moving the log loss
      from {num4(record.temperatureFit.nllBefore)} to {num4(record.temperatureFit.nllAfter)} with the search
      boundary {record.temperatureFit.nearSearchBoundary ? 'reached' : 'not reached'}. The base model's logits are
      cached, so fitting <Math>{'T'}</Math> need not repeatedly run the whole network.</Prose>
    <Prose>The method can soften or sharpen probabilities, but one scalar cannot repair arbitrary class-specific
      biases; vector or matrix scaling adds parameters and can change winning classes.{' '}
      <a href="https://proceedings.mlr.press/v70/guo17a/guo17a.pdf">Guo and colleagues</a> found temperature
      scaling effective on the models and datasets they studied. That empirical finding is not a rule that every
      later network must be overconfident, or must improve under calibration.</Prose>

    {/* ============================================================ §4 */}
    <H2>{headings[3]}</H2>
    <Prose>A clear data-flow diagram is more valuable than a method name when you are looking for leakage. In the
      classification experiment of section 7, labels have four separate jobs, each assigned a block of rows by
      position before anything is fitted.</Prose>

    <LabelRolesFigure />

    <Prose>Read the lanes from the top. Lane 1 fits the scaler and the classifier and hands on the frozen pipeline.
      Lane 2 fits the probability map on that pipeline's scores and hands on the frozen map. Lane 3 is separate
      from lane 2 because probability calibration is itself training: reusing its outcomes to compute an ordinary
      split-conformal threshold would treat those observations differently from a fresh test example. Holding out
      only the base classifier's training data is not enough. Lane 4 is read once, after the threshold is fixed.
      Likewise, hyperparameter selection and early stopping consume label information: either account for them
      within a suitable nested procedure, or complete them before using genuinely separate calibration
      observations.{' '}
      <a href="/learn/path/full-curriculum/cross-validation-hyperparameter-tuning?module=classical-ml">Cross-Validation
      &amp; Hyperparameter Tuning</a> develops the nested version.</Prose>
    <Prose>A leak can enter before any lane is drawn. Suppose a team fits a text classifier with a TF-IDF
      vocabulary and then builds calibration folds over the same documents. Fitting the vocabulary (or any
      supervised feature selection) before the folds are constructed lets each fold's calibrator see information
      derived from its own held-out rows. There are two ways out. Either the extraction lives inside the estimator
      that is cloned for every fold, so each clone builds its vocabulary from that fold's training part only; or a
      genuinely independent calibration split is scored by a frozen, already fitted complete pipeline, which is
      what section 7 does. Calibration folds also do not undo hyperparameter selection that already used their
      outcomes.</Prose>
    <Table caption="Two ways to use cross-validation instead of a frozen model, which are not the same procedure"
      headings={['setting', 'what fits the calibrator', 'what predicts afterwards', 'what it does not undo']}
      rows={[
        ['ensemble = False', 'out-of-fold scores from every fold', 'one base estimator refitted on all the training data',
          'hyperparameter selection that already used these outcomes'],
        ['ensemble = True', 'each fold’s own held-out scores', 'the fold-specific calibrated models, averaged',
          'the same selection; it is also a different inference procedure from one frozen model'],
      ]} />
    <Prose>Scikit-learn {provenance.environment.scikitLearn} supports{' '}
      <Code>CalibratedClassifierCV(<wbr />FrozenEstimator(<wbr />fitted_<wbr />pipeline), method="sigmoid")</Code>. The wrapper holds
      the fitted pipeline fixed and uses the observations you pass to fit calibration. It cannot determine
      whether you passed an honest independent split. The estimator's score interface matters: sigmoid
      calibration uses <Code>decision_function</Code> when one is available and otherwise
      uses <Code>predict_proba</Code>. GaussianNB has no decision function, so this is not automatically a sigmoid
      of its generative log odds, and saturated probabilities and unsaturated log odds carry different usable
      numerical information, a point developed
      in <a href="/learn/path/full-curriculum/naive-bayes-probabilistic-classifiers?module=classical-ml">Naive
      Bayes</a>.</Prose>
    <Prose>Since scikit-learn 1.8 the wrapper also accepts <Code>method="temperature"</Code>; for
      probability-only estimators it constructs log-probability logits with a numerical safeguard. Releases
      before 1.8 reject that value. SVC's <Code>probability</Code> parameter is deprecated in 1.9 and scheduled for
      removal in 1.11, so the experiment uses an explicit calibration wrapper instead; see{' '}
      <a href="/learn/path/full-curriculum/support-vector-machines-svm?module=classical-ml">Support Vector
      Machines</a>. These are versioned software contracts, not timeless properties of the mathematics.{' '}
      <a href="https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html">CalibratedClassifierCV</a> and{' '}
      <a href="https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html">SVC</a> carry the current
      signatures.</Prose>

    {/* ============================================================ §5 */}
    <H2>{headings[4]}</H2>
    <Prose>We now freeze the complete predictor and its score function. A <strong>nonconformity score</strong> is
      a number that is large when a proposed answer fits poorly. It need not be a calibrated probability.</Prose>
    <Prose>For classification, one choice is <Math>{'s(x,y)=1-p_y(x)'}</Math>: a class given a small model
      probability receives a large score. For regression, <Math>{'s(x,y)=|y-m(x)|'}</Math> measures the distance
      from a point prediction, in the target's units. The prediction set will contain those candidate answers
      whose scores are not unusually large relative to fresh labelled calibration examples.</Prose>
    <Prose>Suppose nine calibration scores, sorted from <strong>smallest to largest</strong>, are</Prose>
    <MathBlock>{'\\begin{gathered}[.05,.10,.15,.20,.25,\\\\.30,.40,.60,.90].\\end{gathered}'}</MathBlock>
    <Prose>For a desired coverage of <Math>{'1-\\alpha=' + num(1 - fixtures.defaultAlpha)}</Math>,
      calculate <Math>{'k=\\lceil (n+1)(1-\\alpha)\\rceil=\\lceil 10\\times.8\\rceil=' + workedThreshold.k}</Math>.
      The threshold is the {workedThreshold.k}th smallest score, <Math>{'q=' + num(workedThreshold.q)}</Math>. For a
      fresh input, include every candidate <Math>{'y'}</Math> satisfying <Math>{'s(x,y)\\le ' + num(workedThreshold.q)}</Math>.
      The drawing puts the nine scores on one axis and then turns three candidate inputs, each with class
      probabilities for A, B and C, into scores on the same axis.</Prose>

    <ScoreSetFigure />

    <Prose>The confident candidate keeps only A. The candidate with two plausible classes keeps A and B, because
      B's score equals the threshold and equality is included. The nearly uniform candidate gets the empty set:
      no class reaches the learned threshold. That is not a contradiction, and a larger set is not automatically
      produced for every difficult input. Empty, singleton and large sets all deserve interpretation, and a
      singleton is not automatically a label with {percent(1 - fixtures.defaultAlpha, 0)}% conditional probability
      of correctness; the theorem concerns a different probability.</Prose>

    <H3>Why <Math>{'n+1'}</Math> appears</H3>
    <Prose>Imagine including the next example's true-label score alongside the <Math>{'n'}</Math> calibration
      scores. If these <Math>{'n+1'}</Math> scores are exchangeable and have no ties, the unseen score is equally
      likely to occupy any of their <Math>{'n+1'}</Math> ranks. Nine sorted scores leave ten places for it: below
      the first, between each neighbouring pair, and above the last. How many of those ten places does the
      threshold cover? Move the unseen score through its places, and change α.</Prose>

    <RankLab />

    <Prose>At α = .2 the threshold is the eighth score, so places 1 to 8 lie at or below it and places 9 and 10
      lie above it: 8 of the 10 equally likely places are covered, which is .8. In general, for{' '}
      <Math>{'k\\le n'}</Math>, the event that the unseen score is no greater than the <Math>{'k'}</Math>th
      calibration score is the event that its combined rank is at most <Math>{'k'}</Math>, whose probability
      is <Math>{'k/(n+1)'}</Math>, at least <Math>{'1-\\alpha'}</Math> by the choice of <Math>{'k'}</Math>. Push α
      down to .05 and <Math>{'k'}</Math> becomes 10, one more than the nine scores available: the threshold is
      infinite and all ten places are covered.</Prose>
    <Prose>The next example's true label is unknown when predicting. The algorithm therefore tests each possible
      label and keeps those that would pass this same score comparison. Exactly when the true label passes, the
      set covers it.</Prose>
    <Prose>Here <strong>exchangeable</strong> means that permuting the observations leaves their joint
      distribution the same. Independent draws from one distribution are a common sufficient condition, but
      exchangeability can also hold for dependent observations, such as a uniformly randomised ordering of a fixed
      finite collection. It is not a property created by shuffling an arbitrary time series before forecasting its
      future.</Prose>
    <Prose>Conditional on any independent base-training and probability-calibration work, if the conformal
      observations and the next example are exchangeable and are scored by the same fixed rule,</Prose>
    <MathBlock>{'\\begin{gathered}\\Pr\\{Y_{\\rm new}\\in C(X_{\\rm new})\\}\\\\[4pt]\\ge 1-\\alpha.\\end{gathered}'}</MathBlock>
    <Prose>The probability averages over the conformal calibration data <em>and</em> the next example. It is not a
      claim about each individual input, nor about every realised calibration set. With ties, including equality
      keeps the lower guarantee and can produce extra coverage; the familiar upper
      limit <Math>{'1-\\alpha+1/(n+1)'}</Math> additionally needs a no-ties condition or a suitable randomised
      construction. If every possible score equals .2, the non-randomised set rule covers every true label:
      coverage is 1, even when the target was .8.{' '}
      <a href="https://arxiv.org/html/2107.07511v6#A4">The split-conformal theorem and its rank proof</a> are in
      appendix D of the tutorial.</Prose>

    <H3>The finite rank is not an interpolated percentile</H3>
    <Prose>If <Math>{'k\\le n'}</Math>, use <Code>sorted_scores[k-1]</Code> in zero-based indexing.
      If <Math>{'k=n+1'}</Math>, use infinity. For our nine scores and <Math>{'\\alpha=.05'}</Math>,{' '}
      <Math>{'k=' + tinyAlphaRank}</Math> and the answer is infinity, so every possible answer is included.
      Clipping <Math>{'k'}</Math> to <Math>{'n'}</Math> would discard exactly the protection a target beyond the
      resolution of this small calibration set was asking for.</Prose>

    <Program example={calibrationExamples.rank}>
      <Prose>On these nine scores NumPy's default linear quantile at <Math>{'8/9'}</Math> returns
        about {num(0.633333)}, while <Code>method="higher"</Code> at the same level returns {num(0.9)}. Neither is
        the eighth order statistic {num(workedThreshold.q)}: quantile conventions use different indexing rules.
        Rather than rely on a remembered recipe, the function computes <Math>{'k'}</Math> and selects the exact
        indexed value, which also lets it handle the infinity case explicitly. The last two lines are the place
        argument done by enumeration: add a tenth score, hold each of the ten out in turn as the unseen one, and
        count how often it is covered. That is an exact count over one fixed multiset of scores, not a simulation
        claiming to verify all exchangeable populations.</Prose>
    </Program>

    {/* ============================================================ §6 */}
    <H2>{headings[5]}</H2>

    <H3>Constant-width regression intervals</H3>
    <Prose>With absolute residual scores, <Math>{'s(x,y)=|y-m(x)|\\le q'}</Math> means</Prose>
    <MathBlock>{'C(x)=[m(x)-q,\\ m(x)+q].'}</MathBlock>
    <Prose>Every interval has width <Math>{'2q'}</Math>. The centres vary; the widths do not. These are intervals
      for a <strong>future response</strong>, including its variability around the predictor. They are not
      confidence intervals for an unknown mean, and they are not credible intervals from a Bayesian
      posterior.</Prose>

    <H3>Normalise by a local scale</H3>
    <Prose>Suppose an independent training procedure gives a positive scale <Math>{'u(x)'}</Math>, large in
      regions expected to have bigger errors. Use <Math>{'s(x,y)=|y-m(x)|/u(x)'}</Math>. The calibration scores
      are now dimensionless and the final interval is</Prose>
    <MathBlock>{'[m(x)-q\\,u(x),\\ m(x)+q\\,u(x)].'}</MathBlock>
    <Prose>The local scale need not be the true standard deviation for marginal conformal validity; its quality
      affects usefulness. It must be fixed before ordinary conformal calibration, and finite and positive.
      Training outcomes may be used to fit it, but tuning it with the conformal calibration outcomes changes the
      procedure the ordinary split-conformal proof covers. Zero or negative scales are invalid.</Prose>
    <Prose>Consider residual magnitudes{' '}
      <Math>{'[' + fixtures.residuals.map(value => num(value)).join(',') + ']'}</Math> and corresponding scales{' '}
      <Math>{'[' + fixtures.localScales.map(value => num(value)).join(',') + ']'}</Math>, in the same physical
      units. At <Math>{'\\alpha=' + num(fixtures.intervalAlpha)}</Math>, the absolute-residual threshold
      is {num(absoluteThreshold.q)} and the normalised threshold is {num(normalizedThreshold.q)}. Predictions
      of {num(fixtures.queries[0].centre)} with scale {num(fixtures.queries[0].localScale)}{' '}
      and {num(fixtures.queries[1].centre)} with scale {num(fixtures.queries[1].localScale)} receive intervals
      [{num(easyInterval.lower)}, {num(easyInterval.upper)}] and
      [{num(hardInterval.lower)}, {num(hardInterval.upper)}]. The absolute method gives
      [{num(easyAbsolute.lower)}, {num(easyAbsolute.upper)}] and the same
      [{num(hardInterval.lower)}, {num(hardInterval.upper)}].</Prose>
    <Prose>What does one local scale do to its interval, and what does it leave alone? The upper two rails are the
      nine calibration scores under each definition, with their thresholds; below them, each query gets both
      intervals on one response axis. Change the hard case's scale.</Prose>

    <IntervalLab />

    <Prose>The thresholds never move, because the calibration pairs did not change: the slider changes only the
      hard case's normalised half-width, {num(normalizedThreshold.q)} × u, while its absolute interval stays the
      same width whatever u is. This construction explains how useful scale information can avoid giving easy
      cases unnecessarily large intervals; it does not claim that this scale model was learned accurately from
      data.</Prose>

    <H3>Conformalised quantile regression</H3>
    <Prose>A different approach learns lower and upper conditional quantile
      estimates <Math>{'L(x)'}</Math>, <Math>{'U(x)'}</Math>. One standard definition of the quantile at
      level <Math>{'\\tau'}</Math> is the smallest cutoff <Math>{'q'}</Math> for
      which <Math>{'P(Y\\le q)\\ge\\tau'}</Math>; using the infimum handles distributions whose support needs it. In
      a continuous distribution with a strictly increasing cumulative probability near <Math>{'q'}</Math>, that
      probability equals <Math>{'\\tau'}</Math>. <strong>Pinball loss</strong> weights an underprediction
      by <Math>{'\\tau'}</Math> and an overprediction by <Math>{'1-\\tau'}</Math>, so fitting it targets a quantile
      rather than a mean. The drawing shows the loss for one outcome, y = 2, at two levels.</Prose>
    <PinballTiltFigure />
    <Prose>For a continuous response distribution, move the proposed quantile <Math>{'q'}</Math> slightly upward.
      Outcomes below <Math>{'q'}</Math> increase loss at rate <Math>{'1-\\tau'}</Math>; outcomes above it decrease
      loss at rate <Math>{'\\tau'}</Math>. The expected slope is
      therefore <Math>{'(1-\\tau)F(q)-\\tau(1-F(q))=F(q)-\\tau'}</Math>, and the balance occurs
      at <Math>{'F(q)=\\tau'}</Math>. With atoms, the crossing condition uses one-sided slopes, matching the
      quantile definition rather than demanding an impossible exact fraction.</Prose>
    <Prose>Approximate .05 and .95 quantiles give an initial 90% interval, but fitted endpoints do not
      automatically have finite-sample coverage. Conformalised quantile regression, or <strong>CQR</strong>,
      calibrates the score</Prose>
    <MathBlock>{'s(x,y)=\\max\\{L(x)-y,\\ y-U(x)\\}.'}</MathBlock>
    <Prose>If <Math>{'y'}</Math> lies outside the initial interval, this is the distance beyond the nearer
      violated endpoint; inside, it is non-positive. The final set
      is <Math>{'[L(x)-q,\\ U(x)+q]'}</Math>. A positive <Math>{'q'}</Math> expands the endpoints; a
      negative <Math>{'q'}</Math> can shrink an over-wide initial interval. Read the maximum as two simultaneous
      constraints: to have <Math>{'\\max(L-y,\\,y-U)\\le q'}</Math>, both <Math>{'L-y\\le q'}</Math>{' '}
      and <Math>{'y-U\\le q'}</Math> must hold, so <Math>{'y\\ge L-q'}</Math> and <Math>{'y\\le U+q'}</Math>. Here
      is that reading for base endpoints 10 and 20 and a threshold of −2.</Prose>

    <CqrFigure />

    <Prose>A candidate <Math>{'y=12'}</Math> has score <Math>{'\\max(-2,-8)=-2'}</Math>, so the threshold −2 keeps
      it exactly at the conformalised lower boundary 12; a candidate <Math>{'y=11'}</Math> scores −1 and is
      excluded. The negative sign is an inward distance to the nearer endpoint. The score definition admits an
      empty result if shrunken endpoints cross. Expanding such a set for a declared practical policy keeps
      inclusion, but its width and coverage should then be evaluated as that enlarged procedure.</Prose>
    <Prose>The training code resolves crossed <strong>base</strong> quantile estimates by a fixed pointwise
      minimum/maximum rearrangement before computing any scores, and applies the same transformation at
      prediction. It never sorts each endpoint differently using the true answer. CQR adapts widths through its
      initial quantile fits while keeping a marginal guarantee under the same exchangeability conditions; it does
      not guarantee correct coverage at every <Math>{'x'}</Math>.{' '}
      <a href="https://proceedings.neurips.cc/paper/2019/file/5103c3584b063c431bd1268e9b5e76fb-Paper.pdf">Romano,
      Patterson and Candès</a> give the score and the construction.</Prose>

    {/* ============================================================ §7 */}
    <H2>{headings[6]}</H2>
    <Prose>Download <a href={provenance.files['calibration_calculations.py'].file} download>calibration_calculations.py</a>,{' '}
      <a href={provenance.files['uncertainty_experiments.py'].file} download>uncertainty_experiments.py</a>,{' '}
      <a href={provenance.files['banknote-subset.csv'].file} download>banknote-subset.csv</a> and{' '}
      <a href={provenance.files['airfoil-subset.csv'].file} download>airfoil-subset.csv</a> into one folder. The
      first program contains the complete numerical mechanisms, including the three excerpts shown above, and the
      second imports them and runs both data experiments. Neither downloads data or needs access to this site.
      The <a href={provenance.attribution}>attribution file</a> gives the creators, licences, source row
      identifiers, selection rules, units and hashes.</Prose>
    <Prose><strong>Version requirement:</strong> <Code>uncertainty_experiments.py</Code> needs scikit-learn 1.8 or
      later, because it calls <Code>CalibratedClassifierCV(<wbr />..., method="temperature")</Code>. On scikit-learn 1.7
      it stops with an <Code>InvalidParameterError</Code> before printing anything;{' '}
      <Code>calibration_calculations.py</Code> also runs on 1.7. Use Python {provenance.environment.python} and a
      virtual environment, install the versions below, and run the two files in order. The first
      writes <Code>checked-results.json</Code>; the second imports functions from{' '}
      <Code>calibration_calculations.py</Code> and writes <Code>experiment-results.json</Code>. On Windows:</Prose>
    <CodeBlock language="powershell" filename="setup-and-run-windows.ps1" title="Create the environment and run both programs">{windowsSetup}</CodeBlock>
    <Prose>On macOS or Linux, create the environment with <Code>python3 -m venv .venv</Code> and
      use <Code>.venv/bin/python</Code> in place of <Code>{'.venv\\Scripts\\python'}</Code>. The first program's
      summary line is its own check that nothing drifted:</Prose>
    <CodeBlock language="output" filename="calibration_calculations-output.txt" title="calibration_calculations.py prints">{calibrationExamples.calculations.expected}</CodeBlock>
    <Program example={calibrationExamples.experiments}>
      <Prose>Running both programs with NumPy {provenance.environment.numpy}, SciPy {provenance.environment.scipy}{' '}
        and scikit-learn {provenance.environment.scikitLearn} prints the results shown here and writes the numbers
        used in this section. Other library versions can change fitted models: on scikit-learn 1.7.2 the gradient-boosted quantile intervals come out about 0.03 dB wider on average (raw 14.381674 and CQR 15.914376 dB against the 14.353792 and 15.886494 shown here), while the constant and ridge rows match exactly. Read the
        four label roles off <Code>classification_experiment</Code>: the four index ranges are assigned before any
        model is fitted, and the same score computation is used for calibration and for prediction so that the
        tied boundary below cannot go missing.</Prose>
    </Program>

    <H3>Classification: separate two meanings of calibration</H3>
    <Prose>The Banknote Authentication data contain four wavelet-derived image features and binary class codes.
      We keep codes 0 and 1 as given; the dataset metadata does not say which physical condition each names, so
      we do not infer one. Each row is one observation. This {provenance.banknote.retainedRows}-row subset uses the
      first {classification.roleSizes.train} rows for the base pipeline, the
      next {classification.roleSizes.probability_calibration} for probability calibration, the
      next {classification.roleSizes.conformal} for conformal calibration, and the
      last {classification.roleSizes.test} for assessment, the four lanes of section 4. These allocations precede
      the comparisons.</Prose>
    <Prose>The base pipeline is <Code>StandardScaler</Code> followed by an RBF SVC
      with <Math>{'C=' + classification.baseParameters.C}</Math>. We predeclare sigmoid calibration as the primary
      procedure, and also report isotonic, temperature, a naive sigmoid of the raw decision score, and the
      training-prior constant. All the mappings use the same frozen base predictor where applicable. We do not
      select the best method using these final assessment results.</Prose>
    <Prose>For each method, the true-class conformal scores on its
      separate {classification.roleSizes.conformal} examples
      determine <Math>{'k=\\lceil 81\\times.9\\rceil=' + classification.rank}</Math>. The
      last {classification.roleSizes.test} observations assess both its probabilities and its sets. For the chosen
      procedure, the drawing gives the reliability diagram on the assessment rows with its per-bin counts, and
      under it the {classification.roleSizes.conformal} conformal calibration scores with the selected rank
      marked: two different groups of eighty rows.</Prose>

    <MeasuredClassificationFigure />

    <Prose>The sigmoid procedure has {sigmoidRow.sizeCounts['0']} empty sets
      and {sigmoidRow.sizeCounts['1']} singletons, and its observed coverage
      is {percent(sigmoidRow.covered / 80)}%, below 90%. That observation is not logically inconsistent with the
      marginal theorem: this is one realised conformal split and a finite assessment sample. Conversely
      isotonic's {isotonicRow.covered} of 80 does not prove a population guarantee or establish it as the
      universally better calibrator. Its threshold is {num(isotonicRow.q)} in this run because many conformal
      scores tie at zero, and ties are precisely why a no-ties upper bound is inapplicable.</Prose>
    <Prose>All four SVC-derived scores have an AUC of {num(sigmoidRow.auc)} on
      these {classification.roleSizes.test} observations, despite different Brier losses and different set
      behaviour. The prior baseline returns both labels for every observation: coverage is perfect and the sets
      convey no class distinction at all. That baseline makes the usefulness question explicit.</Prose>
    <Prose>There is also a numerical lesson in that constant baseline. Its class-1 probability
      is <Math>{'103/240'}</Math>. Computing <Code>1 - probability &lt;= q</Code> includes the equality
      at <Math>{'q=1-103/240'}</Math>. Rearranging it to <Code>probability &gt;= 1 - q</Code> can fail by one
      floating-point rounding unit, because the second subtraction is not exact: on this machine the first
      comparison is {String(boundary.scoreComparison)} and the second
      is {String(boundary.rearrangedComparison)}. Both programs use the same score computation for calibration
      and for prediction, and the complete program records this boundary check. Algebraic equivalence does not
      excuse dropping a tied boundary in an implementation.</Prose>

    <H3>Regression: sound pressure in an airfoil experiment</H3>
    <Prose>The Airfoil Self-Noise dataset records wind-tunnel measurements. The inputs
      are {provenance.airfoil.features.join(', ')}. The target
      is <strong>{provenance.airfoil.target}</strong>, the quantity the dataset records; an interval width in dB
      is not a linear acoustic-pressure difference. UCI lists {provenance.airfoil.sourceRows} observations. This
      subset holds {provenance.airfoil.retainedRows} randomly ordered rows with three roles, and the same drawing
      as section 4 shows them.</Prose>

    <RegressionRolesFigure />

    <Prose>The first {regression.roleSizes.train} rows fit the models, the next {regression.roleSizes.conformal}{' '}
      calibrate the conformal thresholds and the last {regression.roleSizes.test} assess them.{' '}
      <a href={provenance.airfoil.record}>The UCI record</a> carries the data description and attribution. We
      compare a constant predictor with absolute-residual intervals, a standardised ridge model with
      absolute-residual intervals, raw {regression.parameters.quantileLevels.join('/')} gradient-boosted quantile
      estimates, and CQR around those same quantile estimates. The quantile models
      have {regression.parameters.trees} trees of depth {regression.parameters.maxDepth} and fixed seeds; no test
      outcomes selected these settings. CQR uses rank {regression.rank} of {regression.roleSizes.conformal} scores,
      so its <Math>{'q'}</Math> is {num(regression.qCqr)} dB and it expands both raw endpoints by that amount.
      For the chosen procedure, the upper drawing gives every assessment row's interval, sorted by the observed
      value, with misses in rose; the lower one plots each interval's width against frequency.</Prose>

    <MeasuredIntervalsFigure />

    <Prose>CQR improves this sample's coverage over the unadjusted quantiles, from {rawQuantileRow.covered} to{' '}
      {cqrRow.covered} of {cqrRow.n}, and remains slightly narrower on average than the ridge intervals. It also
      covers fewer observed responses than the ridge procedure does. The table keeps that tradeoff in view: shorter
      intervals are not automatically better if they miss the outcomes the task needs to cover. Ridge's point mean
      absolute error is about {num(regression.pointMae)} dB compared with {num(regression.constantMae)} for the
      training-mean baseline, and point-error metrics and interval metrics answer different questions.</Prose>
    <Prose>The randomised allocation supports an exchangeability interpretation for predicting a randomly selected
      held-out row from this fixed corpus, conditional on the separately fitted model. Measurements share
      experimental conditions, so this does not establish an iid sample of future wind-tunnel campaigns, or
      performance on a different airfoil design. An intended deployment on unseen experimental settings would
      need that grouping to determine the split and the validation unit. This is a concrete distinction between a
      reproducible corpus experiment and its possible real-world generalisation.</Prose>
    <Prose>Frequency groups below {regression.frequencySplitHz} Hz and at least {regression.frequencySplitHz} Hz
      are declared diagnostic slices, shaded under the assessment lane above. For ridge the two coverage counts
      are {ridgeRow.frequencyGroups.below_2000_hz.covered}/{ridgeRow.frequencyGroups.below_2000_hz.n}{' '}
      and {ridgeRow.frequencyGroups.at_least_2000_hz.covered}/{ridgeRow.frequencyGroups.at_least_2000_hz.n},
      despite an overall {ridgeRow.covered}/{ridgeRow.n}. The same overall score hides quite different local
      behaviour.</Prose>

    {/* ============================================================ §8 */}
    <H2>{headings[7]}</H2>
    <Prose>One percentage sign can stand for three different quantities. Keep them apart before reading any
      coverage number.</Prose>

    <ProbabilityLayersFigure />

    <Prose>At a .9 target, a reported 92 of 100 is an observation, not a proof. A reported 87 of 100 is a reason
      to examine uncertainty, data roles, dependence, score versions and shifts, not by itself a mathematical
      refutation. Under iid continuous scores and a fixed independently trained model, the conditional coverage
      for the <Math>{'k'}</Math>th order statistic follows a <Math>{'\\mathrm{Beta}(k,n+1-k)'}</Math> distribution
      when <Math>{'k\\le n'}</Math>, with mean <Math>{'k/(n+1)'}</Math>; that explains variation between
      calibration samples. A finite iid assessment set adds binomial
      variation <strong>conditional on the fixed threshold</strong>. Marginally, its indicators share a random
      threshold and should not be treated as independent Bernoulli trials with parameter
      exactly <Math>{'1-\\alpha'}</Math>. None of these continuous-score statements describes tied isotonic scores
      or our finite-corpus sampling scheme.{' '}
      <a href="https://arxiv.org/html/2107.07511v6">The tutorial</a> develops the calibration-size and assessment
      analysis.</Prose>

    <H3>Marginal coverage does not protect every group</H3>
    <Prose>If {percent(fixtures.mosaic[0].share, 0)}% of a population belongs to group A with coverage{' '}
      {num(fixtures.mosaic[0].coverage)}, and {percent(fixtures.mosaic[1].share, 0)}% belongs to group B with
      coverage {num(fixtures.mosaic[1].coverage)}, the marginal coverage is {num(mosaic.marginal)}. Draw each group
      as a column as wide as its share and filled as high as its coverage.</Prose>

    <GroupMosaicFigure />

    <Prose>The marginal number is the filled area, and it looks healthy while half of group B's answers are
      missed. A <strong>group-conditional</strong> or Mondrian construction can compute a separate rank threshold
      within each predeclared group. The group definition and the score must be fixed independently of that
      group's conformal outcomes, and the calibration and future examples need the appropriate within-group
      exchangeability. Small groups can require infinity to support a demanding coverage target. A guarantee for
      several specified groups is not a guarantee conditional on every possible <Math>{'x'}</Math>, nor on every
      overlapping slice chosen after inspecting failures.</Prose>
    <Prose>Class-conditional conformal prediction is a related construction:
      compute <Math>{'q_k'}</Math> from calibration observations whose true class is <Math>{'k'}</Math>, then test
      candidate class <Math>{'k'}</Math> against <Math>{'q_k'}</Math> at prediction. The future label is unknown,
      but each candidate uses its own class threshold. Here is one input whose forecast probabilities for A, B
      and C are .6, .3 and .1, tested against three constructed class thresholds .3, .8 and .95.</Prose>

    <ClassThresholdFigure />

    <Prose>The set is {'{B, C}'}, even though A had the largest probability: each class is tested against its own
      reference score distribution. This demonstrates the candidate-by-candidate mechanism, not correctness for
      this particular input. A rare class may need a large or infinite threshold because its calibration evidence
      is limited. This is quite different from the mistaken class-calibration plot of section 1, which discards
      all the negative outcomes for a class.</Prose>

    <H3>A singleton is a selection event</H3>
    <Prose>Keeping only singleton sets changes the population under discussion. Ordinary marginal coverage does
      not guarantee the same rate among those kept predictions. A selective system should report how many
      observations it acts on, the error among acted-on observations, and how empty or multiple-label sets are
      handled. If that selected population needs its own guarantee, use a construction that targets the
      corresponding conditional risk; the marginal claim cannot simply be renamed.</Prose>

    <H3>Changing the population or the procedure</H3>
    <Prose>A simple label-shift example makes the calibration issue tangible. Suppose a binary test has
      sensitivity {num(fixtures.labelShift.sensitivity)} and false-positive
      rate {num(fixtures.labelShift.falsePositiveRate)}, the same in both populations. With event
      prevalence {num(0.5)}, the positive predictive value is {num(ppvHalf.value)}. With prevalence {num(0.1)}, it
      becomes about {num(ppvTenth.value)}. The class-conditional test behaviour stayed fixed; the posterior
      meaning of its positive result changed.{' '}
      <a href="/learn/path/full-curriculum/probability-distributions-bayes-theorem?module=math-foundations">Probability
      Distributions &amp; Bayes' Theorem</a> develops that algebra.</Prose>
    <Prose>Conformal guarantees also depend on the relevant joint sampling structure. A different population, a
      changed preprocessing rule, a refitted model, an updated probability map, or a score selected using conformal
      labels can each invalidate the threshold's argument. Re-estimating a threshold on recent data helps only if
      the intended sampling assumptions and selection procedure are appropriate. For sequential data, a time-aware
      method must state its own guarantee; repeatedly shuffling observations does not turn next-month forecasting
      into an exchangeable setting.</Prose>

    <Table caption="What an acceptable uncertainty report names"
      headings={['item', 'why it is in the report']}
      rows={[
        ['the outcome and the unit of analysis', 'a guarantee about rows is not a guarantee about campaigns'],
        ['the data-role allocation', 'which observations fitted, which calibrated, which only measured'],
        ['model and calibration versions', 'a refit changes the score function and retires the threshold'],
        ['the score definition', 'the same target coverage under two scores is two different procedures'],
        ['alpha, the rank and the threshold', 'the rank is exact and reproducible; a percentile is a convention'],
        ['the equality policy', 'ties can only enlarge coverage under the weak comparison'],
        ['coverage counts, not rates alone', 'a rate without a denominator cannot be judged'],
        ['the set-size or width distribution', 'perfect coverage with uninformative sets is not useful'],
        ['important slices', 'marginal coverage never promised any of them'],
        ['the sampling interpretation', 'what exchangeability is being assumed, and over what'],
        ['what will trigger a fresh evaluation', 'a threshold is only as current as the procedure it came from'],
      ]}
      footnote="No universal ECE threshold, percentage drop or mandatory calibration method replaces that reasoning." />

    {/* ============================================================ §9 */}
    <H2>{headings[8]}</H2>
    <Prose><strong>This section is a deeper branch.</strong> It assumes sections 1–8 and changes one specific part
      of the procedure at a time: the score, the data reuse, the sampling assumption, or the loss being
      controlled.</Prose>

    <H3>Adaptive classification sets and regularisation</H3>
    <Prose>The score <Math>{'1-p_y'}</Math> tests each class against a common probability
      cutoff. <strong>Adaptive prediction sets</strong>, or APS, instead use the cumulative probability mass up to
      a candidate class after sorting classes by descending probability. The score includes the competition
      among labels rather than only one probability. Which classes does a cutoff keep? The bar below stacks the
      sorted probabilities .5, .3 and .2; each class's score is the cumulative mass at its right end.</Prose>

    <ApsLab />

    <Prose>At a cutoff of .8 the direct rule keeps A and B, whose cumulative scores are .5 and .8; the
      boundary-expanded variant also keeps C, the first class that crosses the cutoff, which guarantees a
      non-empty set and is more conservative. These are two different procedures. A result labelled only “APS”,
      without its tie and boundary rules, cannot be reproduced; randomised variants need matching conventions at
      calibration and at prediction time.</Prose>
    <Prose>RAPS adds a non-negative penalty to cumulative scores for labels beyond a chosen rank, encouraging
      efficiency in large label spaces. Penalty and rank choices consume tuning information: freeze them before
      ordinary conformal calibration, or use an analysis that accounts for their selection. Better adaptivity is a
      design aim, not a universal pointwise coverage guarantee.{' '}
      <a href="https://arxiv.org/html/2107.07511v6">The tutorial</a> discusses the construction and its boundary
      choices.</Prose>

    <H3>Reuse data with a different conformal procedure</H3>
    <Prose>Full conformal prediction treats a proposed test label symmetrically with the training observations and
      recomputes the scores in that augmented sample. It can avoid a single held-out split, but naive
      implementations may refit for every test-and-candidate-label combination. Continuous regression labels
      require additional computational structure or a justified approximation, not a finite class loop.</Prose>
    <Prose>Jackknife+ fits leave-one-out models and combines each omitted observation's residual with that model's
      prediction at the query <Math>{'x'}</Math>. This is not merely adding leave-one-out residuals around one final
      fit. Under exchangeability and a symmetric fitting algorithm, its basic worst-case guarantee
      is <Math>{'1-2\\alpha'}</Math> in the paper's parameterisation, although performance can be closer
      to <Math>{'1-\\alpha'}</Math> under further conditions. CV+ substitutes fold-specific fits and has its own
      finite-sample correction. Neither should inherit the split-conformal <Math>{'1-\\alpha'}</Math> formula by
      analogy. Linear least-squares shortcuts need their own algebra, and ordinary logistic regression does not
      have a general exact ridge-style hat-matrix leave-one-out formula.{' '}
      <a href="https://stat.cmu.edu/~ryantibs/papers/jackknife.pdf">Barber and colleagues</a> give the
      construction and the theorems. Three leave-one-out fits at one query input show what is kept.</Prose>

    <JackknifePairedCandidatesFigure />

    <H3>Shift, unusual applications, and what the guarantee targets</H3>
    <Prose>Under covariate shift, <Math>{'P(X)'}</Math> changes while <Math>{'P(Y\\mid X)'}</Math> stays fixed.
      Weighted conformal methods can account for known density ratios and support conditions using a weighted
      score distribution, including weight associated with the test input. Estimated ratios add an estimation
      problem, and arbitrary dataset shifts are not repaired by putting weights on the old quantile. The
      weighted-conformal study itself uses airfoil measurements, which makes it a useful next experiment after
      this lesson's unweighted protocol.{' '}
      <a href="https://proceedings.neurips.cc/paper/2019/file/8fb21ee7a2207526da55a679f0332de2-Paper.pdf">Tibshirani
      and colleagues</a> set out the setting.</Prose>
    <Table caption="The test input contributes mass to a weighted conformal threshold"
      headings={['score location', 'calibration weight', 'mass when the test weight is 1', 'mass when the test weight is 6']}
      rows={[
        ['1', '1', '1/5', '1/10'], ['2', '1', '1/5', '1/10'], ['3', '2', '2/5', '2/10'], ['∞ (test input)', 'test weight', '1/5', '6/10'],
      ]} />
    <Prose>For this constructed known-weight example, the .8 weighted quantile is 3 in the first mass column:
      cumulative finite mass reaches 4/5 there. In the second it is infinity: finite scores carry only 4/10. A test
      input with little relative representation in calibration can demand an uninformative set. Omitting its mass
      would falsely produce a finite threshold. These weights represent the specified covariate density ratio; they
      cannot be invented merely to obtain a desirable answer.</Prose>
    <Prose>One useful extension is anomaly detection. If larger scores indicate more unusual behaviour, a fresh
      score <Math>{'s'}</Math> can be compared with <Math>{'n'}</Math> exchangeable reference scores
      using <Math>{'p=(1+\\#\\{\\text{reference scores}\\ge s\\})/(n+1)'}</Math>. Flagging a small{' '}
      <Math>{'p'}</Math> controls a marginal false-flag probability for an in-distribution observation under
      that setup. It does not establish that a flagged item is faulty, and many simultaneous or repeated flags
      require a corresponding multiple-testing or sequential analysis. The extra one and the tie direction echo
      the same rank logic as prediction sets.</Prose>
    <Prose>For structured predictions, the cost of an omission may matter more than whether an entire set contains
      an exact label. <strong>Conformal risk control</strong> replaces the binary miscoverage loss with a
      specified bounded monotone loss over a nested family, under its stated conditions. A segmentation task might
      care about the fraction of missed relevant pixels. A selective classifier might instead care about errors
      among the cases it acts on; that loss need not satisfy the basic monotonicity condition and requires an
      appropriate procedure for the selected population, potentially a more general risk-control framework. Define
      the loss and the randomness being controlled before translating “90%” into a product claim. Venn predictors
      are another probabilistic framework, and are not a synonym for ordinary group-conditional conformal sets.{' '}
      <a href="https://arxiv.org/html/2107.07511v6#S4">Section 4 of the tutorial</a> covers the risk-control and
      outlier-detection branches.</Prose>

    <H3>Practical libraries and cost</H3>
    <Prose>MAPIE 1.5 provides <Code>SplitConformalClassifier</Code> and <Code>SplitConformalRegressor</Code>. A
      fitted estimator with <Code>prefit=True</Code> is followed by <Code>conformalize</Code> on the separate data
      and then <Code>predict_set</Code> or <Code>predict_interval</Code>. Choose the conformity score explicitly
      and inspect the output shape: a classification set array has axes for observation, class and confidence
      level, and its classes must be aligned with the estimator's class order rather than assumed to be
      consecutive integers. The <a href="https://mapie.readthedocs.io/en/stable/api/classification/">classifier
      API</a> and <a href="https://mapie.readthedocs.io/en/v1.5.0/content/getting-started/quick-start/">quick
      start</a> offer a library route after the exact from-scratch rank calculation. The programs on this page use
      NumPy, SciPy and scikit-learn only; they do not run MAPIE.</Prose>
    <Prose>A frozen sigmoid or temperature map is small, but fitting involves optimisation iterations. Isotonic
      needs sorting and stored knots, and a fold ensemble keeps several base models. Split conformal requires
      calibration predictions and an order statistic, plus storing or summarising the scores according to the
      application. Class-set construction evaluates <Math>{'K'}</Math> candidates per observation for the simple
      score, while APS additionally sorts the classes. Local scale or quantile models add their own training and
      inference costs. The overhead can be modest compared with the base model, but it is measurable and should
      not be described as always zero.</Prose>

    {/* ============================================================ §10 */}
    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{headings[9]}</H2>
    <Prose>Work through 1–6 before the deeper problems. Each one changes a quantity or an assumption rather than
      repeating a trace above it.</Prose>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="1. A misleading confidence diagram with unequal groups"
      question={<>A loan model sends a quarter of applications a class-1 (default) forecast
        of {num(practiceFork.rows[0].forecast)}; their true default rate is {num(practiceFork.rows[0].positiveRate)}.
        The other three quarters receive {num(practiceFork.rows[1].forecast)}, and their true default rate
        is {num(practiceFork.rows[1].positiveRate)}. What does a top-confidence diagram show? What does a class-1
        diagram reveal?</>}
      hint={<>The first group predicts class 0, so its correctness is one minus its default rate. Weight each group
        by its share when you pool.</>}>
      <Prose>Both groups have top confidence {num(practiceFork.rows[0].confidence)}, so the confidence diagram has
        a single point. The correctness rates are {num(practiceFork.rows[0].correctness)} and{' '}
        {num(practiceFork.rows[1].correctness)}; weighted by the shares,{' '}
        <Math>{'.25\\times.75+.75\\times.95=.9'}</Math>, which matches the confidence exactly, so the point sits on
        the diagonal. The class-1 diagram has two points, ({num(practiceFork.rows[0].forecast)},{' '}
        {num(practiceFork.rows[0].positiveRate)}) and ({num(practiceFork.rows[1].forecast)},{' '}
        {num(practiceFork.rows[1].positiveRate)}), {num(practiceFork.rows[0].classOneGap)} and{' '}
        {num(practiceFork.rows[1].classOneGap)} above the diagonal: default is understated in both groups, by
        different amounts. Pooling by confidence weighted a large underconfident group against a small
        overconfident one until they cancelled.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="2. Construct a different isotonic fit"
      question={<>A fraud score takes the values <Math>{'[' + practicePavScores.join(',') + ']'}</Math> on seven
        transactions whose fraud labels are <Math>{'[' + practicePavLabels.join(',') + ']'}</Math>. Find the
        monotone least-squares probabilities, listing every merge in order. Explain whether permuting the input row
        order changes the result.</>}
      hint={<>Pool adjacent violations after sorting by score, keep each block's count, and after every merge look
        back at the block on its left.</>}>
      <Prose>Scanning from the left, the blocks 0, 1, 1 are in order. The 0 at score 4 violates: the 1 at score 3
        and that 0 pool to 1/2. Looking back, the 1 at score 2 now exceeds 1/2, so it joins: (1 + 1 + 0)/3 = 2/3.
        The 0 at score 5 violates that block, and pooling gives (1 + 1 + 0 + 0)/4 = 1/2, which the 0 at score 1 does
        not exceed. The 1s at scores 6 and 7 are in order. The fit
        is <Math>{'[' + practicePav.fitted.map(value => num(value)).join(',') + ']'}</Math>, after three merges.
        The middle merge is the look-back: without it the fit would not be monotone. Row order has no effect when
        the scores and labels stay attached and ties are handled correctly. This fit is not an independent
        demonstration of population calibration.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="3. Compute a rank without a percentile shortcut"
      question={<>Nineteen calibration residuals, in millimetres, are 0.5, 1.0, 1.5, …, 9.5.
        For <Math>{'\\alpha=.1'}</Math>, compute <Math>{'k'}</Math> and <Math>{'q'}</Math>.
        For <Math>{'\\alpha=.04'}</Math>, what changes? Is the <Math>{'k'}</Math>th score counted from the largest
        or from the smallest?</>}
      hint={<>Include the unseen next observation in the rank denominator: there are 20 places, not 19.</>}>
      <Prose><Math>{'k=\\lceil 20\\times.9\\rceil=' + practiceRankTen.k}</Math>,
        so <Math>{'q=' + num(practiceRankTen.q)}</Math> mm, the {practiceRankTen.k}th <em>smallest</em> residual.
        At <Math>{'\\alpha=.04'}</Math>, <Math>{'k=\\lceil 19.2\\rceil=' + practiceRankFour.k}</Math>, larger than
        the nineteen available residuals, so <Math>{'q'}</Math> is infinity and every candidate answer is
        included. At <Math>{'\\alpha=.05'}</Math> it would still be finite, <Math>{'k=19'}</Math> and{' '}
        <Math>{'q=' + num(practiceRankFive.q)}</Math>: the step to infinity happens once the target asks for more
        than 19 of the 20 places. Clipping to 19 is a different procedure and loses the rank argument that justified
        the target.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="4. Turn class scores into a set"
      question={<>A three-class predictor
        returns <Math>{'[' + fixtures.practiceVector.map(value => num(value)).join(',') + ']'}</Math>. A separately
        computed threshold is <Math>{'q=' + num(fixtures.practiceQ)}</Math> for the
        score <Math>{'1-p_y'}</Math>. Which classes are included? What happens
        if <Math>{'q'}</Math> decreases to {num(0.6)}? Does a singleton then
        have {percent(1 - fixtures.defaultAlpha, 0)}% conditional correctness?</>}
      hint={<>Use the weak inequality on the
        scores <Math>{'[' + practiceVectorSets.scores.map(value => num(value)).join(',') + ']'}</Math>.</>}>
      <Prose>At {num(fixtures.practiceQ)} the set
        is {setText(practiceVectorSets.included, fixtures.classNames)}, including the class whose score is exactly
        equal to the threshold. At {num(0.6)} only {setText(practiceVectorNarrower.included, fixtures.classNames)}{' '}
        remains. Its singleton status does not establish {percent(1 - fixtures.defaultAlpha, 0)}% correctness
        conditional on that status or on that input. The nominal conformal coverage belongs to the sampling
        procedure and the specified score, not to each displayed set.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="5. A negative CQR adjustment"
      question={<>For a delivery-time model, an initial quantile interval
        is <Math>{'[' + practiceCqrBase.lower + ',' + practiceCqrBase.upper + ']'}</Math> hours. Five calibration CQR
        scores are <Math>{'[' + practiceCqrScores.join(',') + ']'}</Math>. Find the conformalised interval
        at <Math>{'\\alpha=.5'}</Math> and at <Math>{'\\alpha=.2'}</Math>. Why can the threshold be negative, and
        what does a negative threshold do to the interval?</>}
      hint={<><Math>{'k=\\lceil 6(1-\\alpha)\\rceil'}</Math>, and the score measures how far a label lies beyond (or
        within) the endpoints.</>}>
      <Prose>At <Math>{'\\alpha=.5'}</Math>, <Math>{'k=\\lceil 3\\rceil=' + practiceCqrHalf.k}</Math> and{' '}
        <Math>{'q=' + num(practiceCqrHalf.q)}</Math>, so the interval
        is <Math>{'[40-(-1),\\,64+(-1)]=[' + num(practiceCqrHalfInterval.lower) + ',' + num(practiceCqrHalfInterval.upper) + ']'}</Math>,
        two hours narrower. At <Math>{'\\alpha=.2'}</Math>, <Math>{'k=\\lceil 4.8\\rceil=' + practiceCqrFifth.k}</Math>{' '}
        and <Math>{'q=' + num(practiceCqrFifth.q)}</Math>, so the interval widens
        to <Math>{'[' + num(practiceCqrFifthInterval.lower) + ',' + num(practiceCqrFifthInterval.upper) + ']'}</Math>.
        Negative scores arise when outcomes fall inside their initial intervals; when enough of them do, the
        threshold itself is negative and calibration removes excess width from both ends. This constructed sample
        does not prove that every future delivery lies in the narrower interval, and if a negative threshold made
        the endpoints cross, the answer would be an empty set rather than a negative width.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="6. Cleaning the calibration set"
      question={<>Before computing a split-conformal threshold, a team removes from its conformal calibration set
        every example the frozen model misclassified, calling them label noise. Test examples are not filtered.
        What happens to the threshold and to coverage, and why does the ordinary argument no longer apply? What
        should they do instead?</>}
      hint={<>Which examples have the largest scores <Math>{'1-p_y'}</Math>? Could the same filter be applied to a
        test example at prediction time?</>}>
      <Prose>Misclassified examples are exactly those whose true class got a low probability, so they carry the
        largest scores. Removing them shifts every order statistic down, so the threshold shrinks and sets become
        smaller; coverage on unfiltered test examples falls below the target, because the test examples still
        include hard cases. The rank argument needs the calibration scores and the test score to be exchangeable,
        and a filter that looks at the label breaks that: it cannot be applied to a test example, whose label is
        unknown. Keep every calibration example. If label noise is a real concern, clean labels with a procedure
        that does not depend on the model's own errors, apply it before the data are split, and report it as part
        of the procedure.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="7. Evaluate the acoustic intervals"
      question={<>Ridge intervals cover {ridgeRow.covered} of {ridgeRow.n} observations,
        with {ridgeRow.frequencyGroups.below_2000_hz.covered}/{ridgeRow.frequencyGroups.below_2000_hz.n} below
        2,000 Hz and {ridgeRow.frequencyGroups.at_least_2000_hz.covered}/{ridgeRow.frequencyGroups.at_least_2000_hz.n} above.
        Write a two-sentence interpretation and a useful next development action, without calling either empirical
        fraction a theorem.</>}
      hint={<>Separate the overall measurement, the subgroup measurement, and the sampling interpretation.</>}>
      <Prose>The observed overall coverage is {percent(ridgeRow.covered / ridgeRow.n)}%, while the lower-frequency
        slice is about {percent(ridgeRow.frequencyGroups.below_2000_hz.covered / ridgeRow.frequencyGroups.below_2000_hz.n)}%
        and the higher-frequency slice
        is {percent(ridgeRow.frequencyGroups.at_least_2000_hz.covered / ridgeRow.frequencyGroups.at_least_2000_hz.n)}%
        on this fixed assessment sample. These measurements identify uneven behaviour; they neither prove exact
        population coverage nor give a conditional guarantee for either slice.</Prose>
      <Prose>A useful next development experiment examines residual patterns and the relevant experimental groups,
        designs a scale-normalised, quantile-based or group-specific procedure using development data, and then
        obtains an appropriate independent assessment, rather than tuning on this final table.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="8. When is a narrower set worth its misses?"
      question={<>Two triage systems sort 100 support tickets into four queues. System A covers the right queue
        for {triage.coverageA} tickets with an average set size of {triage.sizeA}; system B covers {triage.coverageB}{' '}
        with an average size of {triage.sizeB}. Every queue beyond the first in a set costs one unit of reviewer
        time, and every ticket whose set misses its queue costs <Math>{'c'}</Math> units. Compare the two at{' '}
        <Math>{'c=20'}</Math> and <Math>{'c=5'}</Math>, find the miss cost at which they tie, and say what this
        comparison still leaves out.</>}
      hint={<>Per 100 tickets, the review cost is (average size − 1) × 100 and the miss cost is (100 − covered) ×{' '}
        <Math>{'c'}</Math>.</>}>
      <Prose>At <Math>{'c=20'}</Math>, A costs {num(triageCost(triage.coverageA, triage.sizeA, 20))} and B
        costs {num(triageCost(triage.coverageB, triage.sizeB, 20))}, so the wider sets win. At{' '}
        <Math>{'c=5'}</Math>, A costs {num(triageCost(triage.coverageA, triage.sizeA, 5))} and B
        costs {num(triageCost(triage.coverageB, triage.sizeB, 5))}, so the narrower sets win. They tie
        when <Math>{'5c+140=15c+10'}</Math>, at <Math>{'c=' + num(triageTie)}</Math>. Neither coverage nor set
        size alone decides; the task's cost of an omission does. The comparison still leaves out where the misses
        fall (a system whose misses concentrate on urgent tickets is worse at the same count), how the averages
        vary across ticket types, and whether either coverage figure is a measured count with its denominator or a
        guarantee under a stated procedure.</Prose>
    </Practice></div>

    {/* ============================================================ §11 */}</section>
    <section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{headings[10]}</H2>
    <Prose>You are ready to move on when you can construct and read a reliability diagram with its counts, explain
      why merging bins can drive a binned ECE to zero without changing a model, fit a monotone map by pooling
      adjacent violators with their weights, name the four jobs a label can do in one experiment, calculate the
      exact split-conformal rank including its infinity case, form a class set or a physical interval from a
      threshold, and separate a marginal guarantee from a measured count.</Prose>

    <Table caption="Readiness check"
      headings={['you should be able to', 'where it was taught']}
      rows={[
        ['Say what a probability forecast conditions on, and read a reliability diagram in the stated direction',
          'Sections 1 and 2'],
        ['Distinguish a class-1 diagram from a top-confidence diagram, and say what merging them hides',
          'Section 1, the two readings; practice 1'],
        ['Separate calibration from resolution, and price the difference against a stated cost',
          'Section 1, the two production lines'],
        ['Report an empty bin as having no observed fraction, rather than a fraction of zero',
          'Section 2, the ten-card diagram'],
        ['Make a binned ECE vanish by rebinning, and explain why the model did not change',
          'Section 2, the ten-card diagram'],
        ['Pool adjacent violators with their counts, and group equal scores before merging',
          'Section 3, the stepped merges; practice 2'],
        ['Say what a sigmoid offset can change, and what temperature scaling cannot',
          'Section 3, the temperature bars'],
        ['Trace four label roles and name which step a leak entered', 'Section 4, the four lanes'],
        ['Compute the exact rank including its infinity case, and not reach for a percentile',
          'Section 5, the ten places; practice 3'],
        ['Form a class set under the weak comparison, including at exact equality',
          'Section 5, the three candidates; practice 4'],
        ['Explain the n+1 by the combined rank of the unseen example, and what breaks exchangeability with it',
          'Section 5, the ten places; practice 6'],
        ['Turn a dimensionless threshold into a physical half-width, and say what a change of units does not do',
          'Section 6, the local-scale intervals'],
        ['Read a negative CQR adjustment, and recognise an empty set rather than a negative width',
          'Section 6, the CQR constraints; practice 5'],
        ['Read a measured comparison where the best-covering method is not the most useful',
          'Section 7; practice 8'],
        ['Keep marginal, conditional and observed coverage apart', 'Section 8; practice 7'],
        ['Say why a singleton-only report is a selection event', 'Section 8'],
      ]} />

    <Prose>A cut-off chosen on one kind of text can fail on another.{' '}
      <a href="/learn/topic/question-answering-reading-comprehension#5-when-there-is-no-answer">Question Answering &amp; Reading Comprehension</a> shows this with
      a system that should stay silent when a text holds no answer.</Prose>
    <Prose>The next topic in this module
      is <a href="/learn/path/full-curriculum/rademacher-complexity-generalization-bounds?module=classical-ml">Rademacher
      Complexity &amp; Generalization Bounds</a>. It returns to the generalisation question from PAC and VC with a
      complexity measure sensitive to the sampled inputs. The connection is the habit you have just practised:
      define the random object, say what was fitted using which information, and name the exact event that a
      probability statement controls.</Prose></section>

    <Sources alternatives={<><Prose>Use these after the core route. The lesson is self-contained; each of these
      offers a second explanation or a fuller reference.</Prose><ul>
      <li><a href="https://www.youtube.com/watch?v=nql000Lu_iE">A Tutorial on Conformal Prediction</a> and{' '}
        <a href="https://www.youtube.com/watch?v=TRx4a2u-j7M">Part 2: Conditional Coverage and Diagnostics</a>,
        the authors' own recorded talks, listed on their{' '}
        <a href="https://stephenbates19.github.io/videos.html">video page</a>. Work through the ten places of
        section 5 before the second talk, then compare its conditioning language with the frequency slices of
        section 7. Video, roughly an hour each.</li>
      <li><a href="https://scikit-learn.org/stable/modules/calibration.html">Scikit-learn's calibration guide</a>.
        Read its definition and proper-score discussion before copying a wrapper. It is the reference for the
        sigmoid, isotonic and temperature contracts this lesson uses, and it is version-sensitive: the page
        documents the current release, not the one you may have installed.</li>
      <li><a href="https://arxiv.org/html/2107.07511v6">A Gentle Introduction to Conformal Prediction</a>,
        Angelopoulos and Bates. Diagrams, applications, evaluation and the finite-rank proof. Use the formal
        order-statistic definition in appendix D and attend to its footnotes about ties; a code convention and a
        theorem's assumptions have to agree. The APS, risk-control and shift branches of section 9 are its
        sections 2 and 4.</li>
    </ul></>}>
      <li><a href="https://proceedings.mlr.press/v89/vaicenavicius19a/vaicenavicius19a.pdf">Evaluating model
        calibration in classification</a>, Vaicenavicius and colleagues: why a single binned statistic misses
        part of calibration, and the estimation effects of section 2's binning discussion.</li>
      <li><a href="https://proceedings.mlr.press/v70/guo17a/guo17a.pdf">On Calibration of Modern Neural
        Networks</a>, Guo and colleagues: the temperature method and an empirical study. Its findings describe
        the models and datasets examined there; they are not a property of every later architecture.</li>
      <li><a href="https://proceedings.neurips.cc/paper/2019/file/5103c3584b063c431bd1268e9b5e76fb-Paper.pdf">Conformalized
        Quantile Regression</a>, Romano, Patterson and Candès, and{' '}
        <a href="https://stat.cmu.edu/~ryantibs/papers/jackknife.pdf">Predictive inference with the jackknife+</a>,
        Barber, Candès, Ramdas and Tibshirani, and{' '}
        <a href="https://proceedings.neurips.cc/paper/2019/file/8fb21ee7a2207526da55a679f0332de2-Paper.pdf">Conformal
        prediction under covariate shift</a>, Tibshirani and colleagues: the three papers behind section 6 and
        section 9, each changing one specific part of the procedure.</li>
      <li><a href="https://mapie.readthedocs.io/en/stable/api/classification/">MAPIE 1.5 classifier API</a>: a
        library route after the from-scratch rank. The programs on this page do not use it.</li>
      <li><a href={provenance.banknote.doi}>UCI Banknote Authentication</a>, {provenance.banknote.creator}, and{' '}
        <a href={provenance.airfoil.doi}>UCI Airfoil Self-Noise</a>, {provenance.airfoil.creator}, both
        licensed <a href={provenance.airfoil.licenseUrl}>{provenance.airfoil.license}</a>: the observations
        themselves. This page serves its own copies,{' '}
        <a href={provenance.files['banknote-subset.csv'].file} download>banknote-subset.csv</a>{' '}
        ({provenance.files['banknote-subset.csv'].bytes.toLocaleString('en-US')} bytes,
        SHA-256 <Code>{provenance.files['banknote-subset.csv'].sha256}</Code>) and{' '}
        <a href={provenance.files['airfoil-subset.csv'].file} download>airfoil-subset.csv</a>{' '}
        ({provenance.files['airfoil-subset.csv'].bytes.toLocaleString('en-US')} bytes,
        SHA-256 <Code>{provenance.files['airfoil-subset.csv'].sha256}</Code>), beside
        their <a href={provenance.attribution}>attribution</a>.</li>
    </Sources>

    <Prose>The forecast cards, the eight-score example, the nine calibration scores, the residual-and-scale pairs,
      the group mosaic and every practice task on this page are <strong>exact constructed calculations</strong>,
      not measurements. The banknote and airfoil results are calculations on the two identified real datasets
      under one declared protocol, with the {classification.roleSizes.test} and {regression.roleSizes.test}{' '}
      assessment rows never used by any lab on this page; every lab runs on constructed examples only. Every
      coverage figure in section 7 is a count with its denominator attached, on one realised split. None of it is
      a benchmark, and none of it is a claim about any future dataset.</Prose>
    <KindTag kind="assessment"
      extra={`${classification.roleSizes.test} banknote rows and ${regression.roleSizes.test} airfoil rows, each `
        + 'scored exactly once, after every method and threshold had been fixed.'} />
  </div>,
};

export default calibrationContent;
