import { Callout, H2, H3, Prose, Code } from '../../components/content';
import { Math, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import { PerfectSampleIntervalFigure } from '../../components/lesson-labs/EndToEndIntuitionFigures.jsx';
import {
  DeferCostFigure, FitAndGeneralisationFigure, InformationLaneFigure, PairedChangeFigure, PairedResampleFigure,
  RecallComparisonFigure, ScalerRulerFigure, SelectionOptimismFigure, StudyProgram,
} from '../../components/lesson-labs/EndToEndFigures.jsx';
import {
  AcceptanceCostLab, CandidateSelectionLab, DevelopmentErrorLab,
} from '../../components/lesson-labs/EndToEndLabs.jsx';
import {
  Count, NAMES, Score, Table, featureList, fixed,
} from '../../components/lesson-labs/EndToEndShared.jsx';
import { endToEndData } from '../endtoend-data.js';
import {
  acceptanceLedger, asSelectionCriterion, candidateByKey, classRecallTable, natsFor, pairedChange,
  scoreRecord, sliceComparison, wilsonInterval,
} from '../endtoend-models.js';

/* `Math` in this module is the KaTeX component imported above, not the global
   object, so every quantity on this page comes from `endtoend-models.js` or from
   the recorded data rather than from arithmetic typed into the prose. Every
   score of this study's models is printed through `<Score>` or `<Count>`, which
   carry the role that says what the number is evidence about. */

const linearTwo = candidateByKey.linear_two;
const linearThree = candidateByKey.linear_three;
const majority = candidateByKey.majority;
const change = pairedChange('linear_two', 'linear_three');
const forestChange = pairedChange('linear_two', 'forest_two');
const lowerSlice = sliceComparison({
  reference: 'linear_two', candidate: 'linear_three', cutoffHundredths: 400, side: 'lower',
});
const upperSlice = sliceComparison({
  reference: 'linear_two', candidate: 'linear_three', cutoffHundredths: 400, side: 'upper',
});
const twoRecalls = classRecallTable(linearTwo.validationConfusion);
const threeRecalls = classRecallTable(linearThree.validationConfusion);
const heldOut = endToEndData.heldOut;
const wilson = wilsonInterval(heldOut.wilson.successes, heldOut.wilson.trials, heldOut.wilson.z);
const wilsonBound = value => scoreRecord('Wilson bound on accuracy', value, 'held-out');
const looseRule = acceptanceLedger({ thresholdHundredths: 60, wrongCost: 10, deferCost: 2 });
const strictRule = acceptanceLedger({ thresholdHundredths: 80, wrongCost: 10, deferCost: 2 });
const cheapLoose = acceptanceLedger({ thresholdHundredths: 60, wrongCost: 2, deferCost: 2 });
const cheapStrict = acceptanceLedger({ thresholdHundredths: 80, wrongCost: 2, deferCost: 2 });
const worsened = twoRecalls
  .filter((row, index) => threeRecalls[index].recall < row.recall)
  .map(row => row.actual);

const headings = [
  '1. Write the question before choosing the model',
  '2. Keep three different kinds of learning separate',
  '3. Choose a baseline that answers a specific doubt',
  '4. Run a complete offline study',
  '5. Turn errors into testable hypotheses',
  '6. Freeze a decision and write a report someone else can reproduce',
  '7. Close the loop without erasing what you learned',
  '8. Deeper: how strong is the evidence?',
  '9. Practice: make and defend a decision',
];
const headingId = heading => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Practice({ title, question, hint, children }) {
  return <section className="ete-practice">
    <H3>{title}</H3>
    <Prose>{question}</Prose>
    {hint && <details><summary>Get a hint</summary><Prose>{hint}</Prose></details>}
    <details><summary>Show the explained solution</summary>{children}</details>
  </section>;
}

const endToEndContent = {
  title: 'End-to-End Supervised Learning & Error Analysis',
  readTime: '~50 min first pass · ~90 min complete read + 60–90 min code and practice',
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot endtoend-lesson">
    <LessonIntro
      prerequisites={<>A fitted model, a train/test split and the ordinary classification measures. Accuracy is
        the share of specimens predicted correctly; recall for one class is the share of that class predicted
        correctly. Both are refreshed in section 3 before anything depends on them. The
        preceding <a href="/learn/path/full-curriculum/time-series-validation-forecasting-baselines?module=classical-ml">Time-Series
        Validation &amp; Forecasting Baselines</a> lesson teaches choosing a split for a reason; here the unit
        changes from a time origin to a measured specimen, and the reason changes with it.</>}
      sections={headings.map(heading => [headingId(heading), heading.replace(/^\d+\. /, '')])}>
      A classifier is useful only as part of a chain: someone asks a question, measurements arrive, a fitted
      transformation turns them into inputs, a model makes a prediction, and someone acts on the result. A good
      score in a notebook does not tell you whether that chain answers the question that started it. Here we build one
      small, complete study on {endToEndData.provenance.rows} real wine specimens: can we identify a specimen&apos;s
      recorded cultivar from its chemical measurements? The interesting result is that an additional
      measurement helps overall ({change.repaired.length} development specimens repaired
      against {change.broken.length} newly wrong) while making cultivar {worsened.join(' and ')} worse. That
      is the kind of tradeoff an average hides. Every score on this page is labelled with what it is evidence
      about, and the held-out result is read once, in section 6, after the decision it reports on is frozen.
    </LessonIntro>

    <div className="ete-route"><Prose opening="route"><strong>First pass.</strong> Read sections 1–7, run the
      offline study in section 4, and do practice 1–4. Follow the information-lane drawing in section 2, and try
      the colour-slice explorer in section 5 before reading the paragraph after it. Section 8 is a deeper branch
      on uncertainty, selective prediction and iteration design; return to it with practice 5–6. Allow about
      45–60 minutes for the core and another 60–90 to reproduce and extend the study.</Prose></div>

    <Callout title="Four kinds of number appear on this page, and they are never mixed">
      A <strong>training</strong> score is computed on the {endToEndData.contract.trainRows} rows the model was
      fitted on; it describes the fit. A <strong>validation</strong> score is computed on
      the {endToEndData.contract.validationRows} development rows; it is the evidence this study may inspect
      and choose with. A <strong>selection</strong> quantity is a validation score in its role as the declared
      choice criterion: the same number, a different claim. A <strong>held-out</strong> score is computed once
      on the {endToEndData.contract.testRows} test rows, after the candidate was frozen. Every printed score
      carries its role beside it, so you never have to reconstruct which one you are reading.
    </Callout>

    {/* ============================================================ section 1 */}
    <H2 id={headingId(headings[0])}>{headings[0]}</H2>

    <Prose>The preceding lesson treated a prediction as an origin and a future horizon. Here the unit changes:
      one row is one wine specimen. The dataset&apos;s row order groups cultivars; it is not an observation
      timestamp. Copying a time split merely because a table has an order would change the experiment for the
      wrong reason.</Prose>

    <Prose>Our data are the UCI Wine collection: chemical analyses
      of {endToEndData.provenance.rows} wines from three cultivars grown in the same Italian region, with
      {' '}{endToEndData.provenance.measurementColumns} recorded measurement columns. All rows are
      in <a href={endToEndData.provenance.file} download>wine.csv</a>, with a specimen ID column and cultivar codes
      0, 1 and 2 holding {endToEndData.provenance.classCounts.join(', ')} specimens. These codes are names, not an
      ordering of wine quality. The dataset&apos;s identity, licence and every change made to produce this file
      are in <a href={endToEndData.provenance.attribution}>the attribution note</a> served beside
      it; <a href={endToEndData.provenance.doi}>the dataset record</a> is the canonical source.</Prose>

    <Prose>Write an <strong>experiment contract</strong>: the short statement of what information is available,
      what prediction is wanted, and what evidence would justify a choice.</Prose>

    <Table caption="The experiment contract for this study"
      headings={['Contract item', 'This study']}
      rows={[
        ['Prediction unit', endToEndData.contract.predictionUnit],
        ['Target', endToEndData.contract.target],
        ['Initial inputs', featureList(endToEndData.contract.initialInputs).replace(' + ', ' and ')],
        ['Candidate added input',
          `${endToEndData.contract.candidateAddedInput}, measured before classification`],
        ['Primary selection metric',
          'Validation balanced accuracy: the mean recall across the three cultivars'],
        ['Supporting diagnostics', 'Overall accuracy, log loss, confusion matrix and development slices'],
        ['Training rows', `${endToEndData.contract.trainRows} specimens, used to fit coefficients and preprocessing`],
        ['Validation rows',
          `${endToEndData.contract.validationRows} specimens, used for the declared comparison and error analysis`],
        ['Test rows', `${endToEndData.contract.testRows} specimens, used after the candidate is frozen`],
        ['Final model protocol', endToEndData.contract.finalProtocol],
      ]}
      footnote={'The first two features are a teaching constraint, chosen to make a measurement-versus-model '
        + 'comparison inspectable. We have no assay-cost data, so we do not claim they are the cheapest '
        + 'measurements. The three-feature candidate asks whether more informative input can help more than '
        + 'making a decision rule more flexible.'} />

    <Prose><strong>What this dataset can support.</strong> This is a retrospective classification exercise
      within a small historical collection. The file does not give enough sampling, winery, repeated-specimen
      or time metadata to establish independent future-vintage performance. A deployment study would need those
      fields and a split matched to its users and future measurements. The random stratified split below
      keeps class representation for this limited exercise; it does not create missing population
      evidence.</Prose>

    {/* ============================================================ section 2 */}
    <H2 id={headingId(headings[1])}>{headings[1]}</H2>

    <Prose>Training changes the model&apos;s fitted state. Validation changes the researcher&apos;s choices.
      Testing estimates the performance of a choice already made. Information can move through a human as
      easily as through a function call.</Prose>

    <Prose>An example makes the distinction concrete. Suppose we calculate the mean alcohol concentration using
      all {endToEndData.provenance.rows} rows, scale everything, and then separate training and test sets. The
      test specimens have already influenced the coordinate system the model sees. The proper sequence is to
      choose the rows first, calculate the training mean and standard deviation, and apply those same values to
      the other rows. What does applying them to a later specimen look like? The drawing puts the training
      alcohol values on one ruler and reads a validation specimen against it.</Prose>

    <ScalerRulerFigure />

    <Prose>Read it from the top. Fitting the scaler means computing two numbers from the training ticks: their
      mean <Math>{'\\mu_{\\mathrm{train}}'}</Math> and standard deviation <Math>{'s_{\\mathrm{train}}'}</Math>.
      Applying it means reading any later specimen&apos;s own measured <Math>{'x'}</Math> against that fixed
      ruler:</Prose>

    <MathBlock>{'z=\\frac{x-\\mu_{\\mathrm{train}}}{s_{\\mathrm{train}}}.'}</MathBlock>

    <Prose>The validation specimen keeps its own measurement, but it does not get a validation mean of its own.
      Learning a coordinate system and applying that coordinate system are different operations,
      and <Code>Pipeline</Code> keeps the fitted one attached to the model so that every later specimen is read
      against the same ruler.</Prose>

    <Prose>The same separation holds for the whole study. Which specimens may reach which fitted object, and
      where may each result go?</Prose>

    <InformationLaneFigure />

    <Prose>The amber route is why hiding the test target from <Code>fit</Code> is not enough. If a researcher
      reads test errors, adds a feature to repair them, and reports the improved score on those same rows, the
      test has become development data. Continuing to work is reasonable; calling that revised score an
      untouched final estimate is the mistake. Use a fresh holdout or a nested outer evaluation for the next
      confirmatory comparison.</Prose>

    <Prose>Before training, check the table at the level that affects this contract: row identity, label
      meaning, feature units, duplicates or repeated entities, missing values, impossible values, and which
      fields exist when predictions will be made. In wine.csv
      all {endToEndData.provenance.measurementColumns} measurements are finite and the ID is excluded from
      features. The ID keeps each row traceable; it carries no chemical meaning.</Prose>

    {/* ============================================================ section 3 */}
    <H2 id={headingId(headings[2])}>{headings[2]}</H2>

    <Prose>A baseline is a comparison with a job. Each of our four candidates answers a different doubt, and
      all four are declared together before the comparison.</Prose>

    <Table caption="The four candidates, and the doubt each one is there to answer"
      headings={['Candidate', 'What it is', 'Inputs', 'Declared settings', 'The doubt it answers']}
      rows={[majority, linearTwo, candidateByKey.forest_two, linearThree].map(candidate => [
        NAMES[candidate.key], candidate.family, featureList(candidate.features), <Code key="s">{candidate.settings}</Code>,
        candidate.purpose,
      ])}
      footnote={'Only the last three are eligible for selection. The majority baseline is there to make "does '
        + 'measuring anything help" a question with a visible answer, not to win.'} />

    <Prose>Do not change features, data splits and model settings all at once and then attribute a difference
      to one of them. Our two interpretable comparisons hold everything else fixed:</Prose>

    <Table caption="Two comparisons, each changing one thing"
      headings={['Comparison', 'Changed', 'Held fixed']}
      rows={[
        ['Two-feature linear → two-feature forest', 'Function class and declared fitting settings',
          'Specimens, measurements, primary metric'],
        ['Two-feature linear → three-feature linear', 'One measured feature',
          'Specimens, classifier family, C=1, scaling rule'],
      ]} />

    <Prose>For logistic regression, each class has a score <Math>{'a_k=w_k^Tz+b_k'}</Math>. The softmax
      transformation converts these three scores into positive numbers summing to one:</Prose>

    <MathBlock>{'p_k=\\frac{e^{a_k}}{\\sum_{j=0}^{2}e^{a_j}}.'}</MathBlock>

    <Prose>The predicted cultivar is the class with greatest <Math>{'p_k'}</Math>. The fitting objective
      rewards probability assigned to the observed class, with regularization to restrain coefficients. A
      forest instead pools class probabilities from many trees. Its <Code>max_depth=4</Code> and
      {' '}<Code>min_samples_leaf=3</Code> are declared controls on this comparison, not settings discovered by
      searching this test set.</Prose>

    <Callout title="Refresh the measures before anything depends on them">
      If a cultivar has {twoRecalls[0].support} validation specimens and {twoRecalls[0].correct} are correctly
      classified, its recall is {twoRecalls[0].correct}/{twoRecalls[0].support} = {fixed(twoRecalls[0].recall, 2)}.
      {' '}<strong>Balanced accuracy</strong> averages the recalls of the three cultivars, so a cultivar with fewer
      rows still contributes one third. <strong>Overall accuracy</strong> gives each specimen equal weight.
      {' '}<strong>Log loss</strong> averages <Math>{'-\\log p_{\\text{actual}}'}</Math>, in natural-log units
      called nats: assigning 0.8 to the true class costs about {fixed(natsFor(0.8), 3)} nats; assigning 0.2
      costs about {fixed(natsFor(0.2), 3)}. It distinguishes probabilities even when the winning class is
      unchanged. These quantities answer different questions; choose one primary measure before comparing
      candidates.
    </Callout>

    {/* ============================================================ section 4 */}
    <H2 id={headingId(headings[3])}>{headings[3]}</H2>

    <Prose>The program below runs the whole research sequence. <Code>test</Code> is an index list until the
      final block. The program selects the winning candidate by validation balanced accuracy; ties use the
      stated candidate order, and that deterministic tie rule is part of the protocol. Only then does the study
      open the test set, once, for the selected model.</Prose>

    <StudyProgram />

    <Prose>The program names the candidates <Code>majority</Code>, <Code>linear_two</Code>, <Code>forest_two</Code> and{' '}
      <Code>linear_three</Code>; this page calls them the majority baseline and the two-feature linear,
      two-feature forest and three-feature linear models. The three numbers after each name are balanced
      accuracy, accuracy and log loss on the 36 development specimens. The <Code>paired</Code> lines count repairs
      and new errors against the two-feature linear model, the <Code>slice</Code> lines count errors on either
      side of a colour-intensity cutoff of 4, and the last four lines, after <Code>selected</Code>, are the
      held-out report that section 6 reads.</Prose>

    <Prose>Would a different measure have chosen differently? The drawing shows all four candidates under the
      measure you pick; the amber outline marks the one the rule selects among the three eligible models.</Prose>

    <CandidateSelectionLab />

    <Prose>All three measures pick the three-feature linear model on these rows, but the margins differ, and
      only balanced accuracy was declared before any score was seen. Both measured-input models improve greatly
      over the majority predictor, whose balanced accuracy
      of <Score record={majority.validationBalancedAccuracy} /> is what predicting the most frequent training
      cultivar every time is worth. The forest improves the two-feature linear model
      by {forestChange.net} validation {forestChange.net === 1 ? 'specimen' : 'specimens'}. Adding flavanoids
      repairs {change.repaired.length} previously wrong predictions and breaks {change.broken.length} previously
      correct one: a net gain of {change.net}, from <Count part={change.referenceCorrect} whole={change.total}
        role="validation" noun="correct" /> to <Count part={change.candidateCorrect} whole={change.total}
        role="validation" noun="correct" />. Which specimens moved? The drawing lines the 36 development
      specimens up in identifier order, once per model.</Prose>

    <PairedChangeFigure />

    <Prose>The two-feature forest moves the same aggregate by a different route: it
      repairs {forestChange.repaired.length} and breaks {forestChange.broken.length}. Equal-looking gains need
      not be made of the same movements, which is exactly why the identifiers are worth keeping aligned.</Prose>

    <FitAndGeneralisationFigure />

    {/* ============================================================ section 5 */}
    <H2 id={headingId(headings[4])}>{headings[4]}</H2>

    <Prose>An <strong>error slice</strong> is a defined subset of examples: one cultivar, a measurement range,
      one acquisition device, or a missingness pattern. Its purpose is to find a coherent failure that suggests
      an action. Always show the denominator. “Three errors” means something different among five cases and
      among five hundred.</Prose>

    <Table caption={`The validation confusion matrix for the ${NAMES.linear_two} model, rows actual and columns predicted`}
      headings={['Actual cultivar', 'Predicted 0', 'Predicted 1', 'Predicted 2', 'Support']}
      rows={linearTwo.validationConfusion.map((row, index) => [
        `Actual ${index}`, ...row.map(String), String(twoRecalls[index].support),
      ])}
      footnote={<>Its balanced accuracy is the mean of {twoRecalls.map(row =>
        `${row.correct}/${row.support}`).join(', ')}, which
        is <Score record={linearTwo.validationBalancedAccuracy} />. The confusion matrix and the score
        summarize the same predictions through different aggregations; a single average loses the pattern.</>} />

    <Prose>What does the added measurement do to each cultivar? The drawing puts the two linear models&apos;
      recalls side by side, one pair of bars per actual cultivar.</Prose>

    <RecallComparisonFigure />

    <Prose>Cultivar {worsened.join(' and ')} has {threeRecalls[worsened[0]].errors} errors rather
      than {twoRecalls[worsened[0]].errors} after the change, while the mean of recalls improves
      to <Score record={linearThree.validationBalancedAccuracy} />. A model can improve balanced accuracy and
      still worsen one class. Whether that is acceptable depends on the contract, including the consequences
      for the affected cultivar. The colour-intensity split tells a related story, and it points the other
      way:</Prose>

    <Table caption="Errors inside two fixed colour-intensity slices of the development rows"
      headings={['Validation slice', 'Support', `${NAMES.linear_two} errors`, `${NAMES.linear_three} errors`]}
      rows={[
        [`Colour intensity < ${endToEndData.colourSliceReference.cutoff}`, String(lowerSlice.slice.n),
          <Count key="l2" part={lowerSlice.referenceErrors} whole={lowerSlice.slice.n} role="validation" />,
          <Count key="l3" part={lowerSlice.candidateErrors} whole={lowerSlice.slice.n} role="validation" />],
        [`Colour intensity ≥ ${endToEndData.colourSliceReference.cutoff}`, String(upperSlice.slice.n),
          <Count key="u2" part={upperSlice.referenceErrors} whole={upperSlice.slice.n} role="validation" />,
          <Count key="u3" part={upperSlice.candidateErrors} whole={upperSlice.slice.n} role="validation" />],
      ]}
      footnote={'This threshold is an explicit exploratory diagnostic, not a known biological discontinuity. We '
        + 'keep it fixed when comparing the candidates.'} />

    <Prose>Is that reversal a property of the cutoff 4, or does it survive other cutoffs? Move the cutoff and
      switch the side; the rings mark, inside the chosen slice, which specimens each linear model gets
      wrong.</Prose>

    <DevelopmentErrorLab />

    <Prose>The pattern is not tied to one exact cutoff, but trying many cutoffs until one looks dramatic would
      turn chance variation into a story. Treat this explorer as development exploration: any slice you choose
      after looking needs a fresh evaluation before it becomes a claim. What could explain a persistent error?
      There are several distinguishable hypotheses, and they call for different next actions:</Prose>

    <Table caption="Reading an error pattern as a hypothesis with a next step"
      headings={['Observed pattern', 'Plausible hypothesis', 'Next discriminating action']}
      rows={[
        ['Both training and validation are poor',
          'Features or function class do not separate the target; optimization or data handling may also be wrong',
          'Inspect a tiny known case, verify transformation and target alignment, then compare a controlled model or feature change'],
        ['Training good, validation much worse', 'Generalization gap, split mismatch or dependence',
          'Check the unit and the split, examine training-size curves and regularization under a fixed validation protocol'],
        ['One acquisition group consistently worse', 'Measurement or population mismatch',
          'Inspect group metadata and raw records; acquire representative validation data'],
        ['Confident mistakes cluster around suspect labels',
          'Label convention or annotation issue, among other possibilities',
          'Review the source records without replacing labels merely to agree with the model'],
        ['A further feature fixes many cases but breaks a coherent subgroup',
          'Useful information with a changed decision surface',
          'Quantify both directions and investigate the subgroup\'s decision costs'],
      ]}
      footnote={'These are hypotheses, not diagnoses made from one chart. A useful experiment changes a cause '
        + 'and specifies an expected observation. “Try a bigger model” is a choice; “test whether nonlinear '
        + 'boundaries in the same two measurements reduce cultivar 0 and 1 confusion” is a hypothesis.'} />

    {/* ============================================================ section 6 */}
    <H2 id={headingId(headings[5])}>{headings[5]}</H2>

    <Prose>Under the declared primary metric the choice is made by reading the validation balanced accuracies
      and taking the best, which selects the three-feature linear model with a selection criterion
      of <Score record={asSelectionCriterion(linearThree.validationBalancedAccuracy)} />. That reading is what
      turns a validation measurement into a selection criterion. The decision is now frozen: the selected
      model&apos;s fitted scaler and coefficients remain exactly those learned on
      the {endToEndData.contract.trainRows} training rows. The study then opens
      the {endToEndData.contract.testRows}-row test set once; the last four lines of the program&apos;s output in
      section 4 are that report.</Prose>

    <Table caption={`The held-out confusion matrix for the ${NAMES[heldOut.selected]} model, rows actual and columns predicted`}
      headings={['Actual cultivar', 'Predicted 0', 'Predicted 1', 'Predicted 2', 'Support']}
      rows={heldOut.confusion.map((row, index) => [
        `Actual ${index}`, ...row.map(String),
        String(row.reduce((sum, value) => sum + value, 0)),
      ])}
      footnote={'One cultivar-2 specimen is predicted as cultivar 1; everything else is correct.'} />

    <Prose>That is <Count part={heldOut.correct} whole={heldOut.total} role="held-out" noun="correct" />, an
      accuracy of <Score record={heldOut.accuracy} /> and a balanced accuracy
      of <Score record={heldOut.balancedAccuracy} />. The held-out estimate happens to exceed the validation
      estimate of <Score record={linearThree.validationBalancedAccuracy} />. A test set is not required to
      score worse: its cases are different and the estimate varies with sampling. What the test set may not
      do is send the study back to revise the model and report again on the same rows.</Prose>

    <Prose>Would refitting on all {endToEndData.contract.trainRows + endToEndData.contract.validationRows}
      {' '}development rows be wrong? No, if specified before test evaluation. It would produce a different
      scaler and different coefficients, whose final test predictions need to be evaluated as that different
      model. This study keeps the training-only fitted model so that its development diagnostics and its final
      report refer to the same artifact. Do not silently switch between those protocols.</Prose>

    <Callout title="A compact final report someone else could reproduce">
      We evaluated cultivar classification within the {endToEndData.provenance.rows}-specimen Wine collection. A
      fixed stratified {endToEndData.contract.trainRows}/{endToEndData.contract.validationRows}/<wbr />
      {endToEndData.contract.testRows} train/validation/test protocol compared a majority baseline,
      two-feature logistic regression, a bounded two-feature forest and three-feature logistic regression.
      Validation balanced accuracy selected the three-feature
      model (<Score record={asSelectionCriterion(linearThree.validationBalancedAccuracy)} />). Its added
      flavanoid input fixed {change.repaired.length} and broke {change.broken.length} validation predictions
      relative to the two-feature linear model; the low-colour slice worsened
      from {lowerSlice.referenceErrors}/{lowerSlice.slice.n} to {lowerSlice.candidateErrors}/{lowerSlice.slice.n}
      {' '}errors. The selected training-only fitted pipeline achieved test
      accuracy <Count part={heldOut.correct} whole={heldOut.total} role="held-out" /> and balanced
      accuracy <Score record={heldOut.balancedAccuracy} />. The source file, split IDs, software versions and
      settings accompany the report. Broader winery or future-vintage performance requires representative
      metadata and evaluation.
    </Callout>

    <Prose>This is a worked reporting example, not a suggested claim about wine production. Keep the
      implementation details that affect reproducibility beside the artifact: input schema, units, class
      encoding, fitted transformations, model settings, split IDs, seeds and versions; for this study, NumPy
      {' '}{endToEndData.versions.numpy}, scikit-learn {endToEndData.versions.sklearn} and Python
      {' '}{endToEndData.versions.python}. Model cards provide a useful framework for recording intended use,
      evaluation and limitations, and their authors also emphasize evaluation across relevant groups.</Prose>

    {/* ============================================================ section 7 */}
    <H2 id={headingId(headings[6])}>{headings[6]}</H2>

    <Prose>Maintain an experiment record with the hypothesis, the changed factor, the evidence already
      consumed, the result, the decision and the next action. You do not need a framework for every run; a
      small table is enough.</Prose>

    <Table caption="This study's own experiment record"
      headings={['Experiment', 'Information used for the choice', 'Result', 'Decision']}
      rows={[
        ['Linear → forest, same two features', 'Training and validation',
          `${forestChange.repaired.length} validation error repaired, ${forestChange.broken.length} broken`,
          'Useful small gain; compare against the added measurement'],
        ['Add flavanoids, same linear family', 'Training and validation',
          `${change.repaired.length} repaired, ${change.broken.length} broken`,
          'Select under balanced accuracy; report the subgroup regression'],
        ['Final selected pipeline', 'Test, used for reporting',
          'Reported once, after the candidate was frozen',
          'Record the frozen result; use fresh evaluation for later tuning'],
      ]}
      footnote={'Reproducibility is the ability to regenerate a specified study, not proof that its split '
        + 'answers every future use. A fixed seed stabilizes one realization; it does not estimate how results '
        + 'vary across samples. Those are separate goals.'} />

    <Prose>For a real application, the next step after this study would include an inference contract: which
      named fields are required, how invalid measurements are handled, who receives uncertain results, and how
      inputs and eventual outcomes will be monitored. A dropped column or a unit change can break the chain
      even if the classifier&apos;s coefficients are untouched. Save and apply the whole fitted pipeline, and
      validate the incoming schema before prediction.</Prose>

    <Prose>For an invented mass feature, suppose the fitted scaler expects grams with mean 10 and scale 2.
      A 12-gram input becomes (12 − 10)/2 = 1. If an upstream sensor switches to milligrams and sends 12,000
      under the same field name, the same fitted scaler produces 5,995. The object has not changed; the
      measurement contract has. A schema that checks only “is this a number?” misses the failure. Store the
      unit, permitted range and explicit conversion with the feature definition, and keep the training-time
      transformation attached.</Prose>

    <Prose>The next module starts
      with <a href="/learn/path/full-curriculum/perceptrons-neurons-activation-functions?module=deep-learning-fundamentals">Perceptrons,
      Neurons &amp; Activation Functions</a>. It introduces a richer way to compose learned functions. The
      experimental discipline stays: begin with the task and baseline, examine the function&apos;s behavior,
      and demand evidence for an improvement. A neural model is an option to investigate, not the automatic
      winner after a classical model.</Prose>

    {/* ============================================================ section 8 */}
    <H2 id={headingId(headings[7])}>{headings[7]}</H2>

    <Prose><strong>This is a deeper branch.</strong> Return here after the core study. These extensions develop
      the same decision chain without changing the frozen result.</Prose>

    <H3>A small test is uncertain, even when the score looks impressive</H3>

    <Prose>Think of a confidence interval as a set of candidate population rates that the observed count does
      not rule out under a stated sampling model. For each candidate rate p, an independent binomial sample has
      standard deviation <Math>{'\\sqrt{p(1-p)/n}'}</Math> in its observed fraction. Wilson&apos;s construction
      keeps candidate rates satisfying <Math>{'|\\hat p-p|\\le z\\sqrt{p(1-p)/n}'}</Math>. The uncertainty on
      the right uses the candidate p, not simply the observed fraction. Solving this inequality gives the
      center and radius below. This is inversion of an approximate score test, not posterior probability that
      a fixed unknown rate lies in this particular interval.</Prose>

    <Prose>For <Math>{'k'}</Math> successes among <Math>{'n'}</Math> independent Bernoulli trials, a Wilson
      interval for a proportion uses</Prose>

    <MathBlock>{'\\begin{gathered}c=\\frac{\\hat p+z^2/(2n)}{1+z^2/n},\\\\'
      + 'r=\\frac{z\\sqrt{\\hat p(1-\\hat p)/n+z^2/(4n^2)}}{1+z^2/n},\\end{gathered}'}</MathBlock>

    <Prose>and reports <Math>{'c\\pm r'}</Math>. How wide is that for a perfect small sample, and for this
      study&apos;s held-out count?</Prose>

    <PerfectSampleIntervalFigure heldOut={heldOut.wilson} />

    <Prose>With <Math>{'k=35'}</Math>, <Math>{'n=36'}</Math> and <Math>{'z=1.96'}</Math>, the interval is
      approximately [<Score record={wilsonBound(wilson.lower)} digits={3} />,{' '}
      <Score record={wilsonBound(wilson.upper)} digits={3} />]. That is a useful scale check for the accuracy
      estimate under an independent common-probability model. Our stratified three-class sampling fixes class
      counts, so a formal interval targeted to that design, or to balanced accuracy, would have to account for
      the sampling and the class weights. Do not attach this binomial interval to balanced accuracy by renaming
      its axis.</Prose>

    <Prose>For model comparisons, pairing matters. On the development rows the three-feature and two-feature
      models agree on {change.total - change.repaired.length - change.broken.length} of {change.total}
      {' '}specimens. The informative changed cases are the {change.repaired.length} repairs and
      the {change.broken.length} new error. Treating two accuracy estimates as independent discards that
      pairing. A paired bootstrap resamples the same row indices for both models, then recomputes their score
      difference; dependent specimens would instead require group or block resampling. What does
      &ldquo;the same row indices for both models&rdquo; mean in practice? Four constructed cases show it.</Prose>

    <PairedResampleFigure />

    <Prose>The accuracy improvement is the mean of the diff column: one quarter. The resample drawing A, B, B
      and D carries both models&apos; results for each drawn ID, giving an improvement of three quarters. This is
      one possible resample to explain the mechanism, not a confidence interval from four cases. An interval
      around a validation-selected winner also does not undo the optimism caused by the selection.</Prose>

    <H3>More development experiments consume more development evidence</H3>

    <Prose>Repeatedly inspecting validation errors can overfit your choices to those rows. A practical response
      is to reserve independent outer evaluation, limit comparisons to useful hypotheses, and report the
      selection process. Nested cross-validation repeats selection inside each outer training portion and
      evaluates the selected procedure on that outer holdout. It estimates the <strong>procedure</strong>, not
      just one handpicked fit; its computation and interpretation differ from repeatedly retesting the same
      favorite model. Why should selecting the best of several honest scores be optimistic at all?</Prose>

    <SelectionOptimismFigure />

    <Prose>Selection favors fortunate noise along with any genuine signal. Real candidate scores often share
      correlated errors and different true quality, so .05 is not a universal correction. An untouched outer
      evaluation asks whether the selected procedure&apos;s advantage survives fresh evidence.</Prose>

    <H3>A system can choose to defer</H3>

    <Prose>Suppose an invented binary inspection service has {looseRule.cases.length} equally weighted
      validation cases, each with a confidence score and a recorded outcome. A rule answers every case at or
      above its threshold and defers the rest to a person. At threshold {looseRule.threshold} it
      answers {looseRule.accepted} and gets {looseRule.accepted - looseRule.wrong} of those right: coverage
      is {looseRule.accepted}/{looseRule.cases.length} = {fixed(looseRule.coverage, 1)} and conditional error
      among answered cases is {looseRule.wrong}/{looseRule.accepted} = {fixed(looseRule.conditionalError, 3)}. At
      threshold {strictRule.threshold} it answers {strictRule.accepted}, all correct: coverage
      {' '}{fixed(strictRule.coverage, 1)}, observed conditional error {fixed(strictRule.conditionalError, 0)}. A
      useful comparison must include the cost and quality of the {strictRule.deferred} deferred cases&apos;
      alternative handling; plotting accuracy only on answered cases would hide that work. Where should the
      threshold sit, and how does the answer depend on what a wrong answer costs? Each deferral costs {strictRule.deferCost} here.</Prose>

    <AcceptanceCostLab />

    <Prose>At the default costs, moving from {looseRule.threshold} to {strictRule.threshold} removes {looseRule.wrong - strictRule.wrong} wrong
      answer and adds {strictRule.deferred - looseRule.deferred} deferrals, and the total falls
      from {looseRule.cost} to {strictRule.cost}. Lower the cost of a wrong answer to {cheapLoose.wrongCost} and the same
      move raises it, from {cheapLoose.cost} to {cheapStrict.cost}. To see why, suppose p is
      a justified probability that the proposed automatic answer is correct. If correct answers cost zero, wrong
      answers cost C &gt; 0 and a reliable defer path costs d ≥ 0, the automatic answer has expected
      cost <Math>{'C(1-p)'}</Math> and deferral costs d. The drawing plots both against p.</Prose>

    <DeferCostFigure />

    <Prose>Prefer the automatic answer when <Math>{'p\\ge1-d/C'}</Math>, with the tie rule declared. If C = 0,
      the automatic answer instead has zero cost for every p; compare that directly with d rather than divide by
      zero. The explorer&apos;s observed ledger counts actual wrong and deferred cases; this formula instead
      requires probabilities valid for the relevant decision. Human errors, queue delays, capacity or
      case-specific costs change the comparison. A high uncalibrated score cannot be substituted for p merely
      because both are between zero and one.</Prose>

    <Prose>The threshold is another decision chosen on development evidence. Confidence rankings, calibration
      and acceptance rules are distinct; a high score should not be advertised as a verified probability
      without calibration evidence. This extension connects the model to a service-level decision and to
      the <a href="/learn/path/full-curriculum/calibration-conformal-prediction?module=classical-ml">Calibration
      &amp; Conformal Prediction</a> lesson.</Prose>

    {/* ============================================================ section 9 */}
    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2 id={headingId(headings[8])}>{headings[8]}</H2>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="1. Reconstruct a score from changed counts"
      question={<>A different validation study has this confusion matrix, with rows actual and columns predicted:
        <MathBlock>{'\\begin{pmatrix}8&2&0\\\\1&5&0\\\\0&2&2\\end{pmatrix}.'}</MathBlock>
        Compute accuracy and balanced accuracy. Which class would you inspect first if the three classes have
        equal importance?</>}
      hint="Compute each row's recall before averaging. The total number correct is the diagonal sum.">
      <Prose>There are 20 cases and 15 correct, so accuracy is {fixed(endToEndData.practice.accuracy, 2)}.
        Recalls are 0.8, 5/6 and 0.5, giving balanced
        accuracy {endToEndData.practice.balancedAccuracyNumerator}/{endToEndData.practice.balancedAccuracyDenominator} ≈
        {' '}{fixed(endToEndData.practice.balancedAccuracyNumerator
          / endToEndData.practice.balancedAccuracyDenominator, 6)}. Class 2 has the lowest recall. Its
        four-case support also means one changed outcome would move that recall by 0.25, so inspect records and
        uncertainty before announcing a stable subgroup pattern.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="2. Decide whether a slice is worth prioritizing"
      question="Model A makes 12 errors in 100 cases and model B makes 10. In a five-case subgroup, A makes one error and B makes three. What can you conclude, and what additional question determines your decision?"
      hint="Calculate the errors outside the subgroup and distinguish an empirical comparison from a causal explanation.">
      <Prose>Outside the subgroup, A makes 11 of 95 errors and B makes 7 of 95. B gains four there and loses
        two in the subgroup. It improves aggregate accuracy while worsening the small subgroup. The decision
        depends on the consequences and the subgroup&apos;s relevance, along with uncertainty and whether the
        subgroup was predeclared or discovered during exploration. A testable follow-up is a fresh representative
        sample of that subgroup with a fixed comparison; “B is better everywhere” contradicts the given
        results.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="3. Repair the experiment, not just the code"
      question="A spam-filter team fits its classifier on training mail and freezes it. It then scores the 2,000 test emails at 50 candidate decision thresholds, keeps the threshold with the best test F1, and reports that F1 of 0.91 as the expected performance in deployment. The classifier's weights never saw a test label. Explain what happened and propose a valid continuation."
      hint="Ask whether the threshold is part of the model, and which rows chose it.">
      <Prose>The threshold is a fitted setting of the deployed system, and it was chosen by reading test outcomes:
        the test emails acted as development data for that choice. Reporting the best of 50 test scores is also a
        maximum over noisy estimates, so 0.91 is optimistic. Choose the threshold on validation data or inside an
        inner cross-validation loop, freeze the classifier and threshold together, and estimate F1 once on fresh
        holdout mail. The 0.91 can be kept as exploratory evidence about the threshold curve, labelled as such.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="4. Guided diagnosis: inspect a slice the page does not show"
      question="Using the study program's arrays, compare the two-feature forest and the three-feature linear model on the validation specimens whose flavanoid measurement is at least 2. Reproduce the size of that slice and each model's errors in it, then explain how the result can coexist with the three-feature model's higher overall validation balanced accuracy."
      hint={<>Flavanoids is the third column of the three-feature matrix, so a mask is <Code>three[valid, 2] &gt;= 2</Code>. Compare <Code>validation_predictions[name]</Code> with <Code>y[valid]</Code> inside the mask.</>}>
      <Prose>The slice holds 19 validation specimens. The two-feature forest gets 3 of them wrong and the
        three-feature linear model gets 4 wrong, so on this slice the overall winner is slightly worse. Below a
        flavanoid value of 2 the picture reverses: the forest makes its other 3 errors there and the three-feature
        model makes none, which is where its overall lead comes from. An aggregate ranking is an average over
        slices that can move in opposite directions; flavanoids is also the very input the three-feature model
        uses, so a slice defined by it is not neutral. Record the slice definition and the fact that it was
        chosen after looking before treating it as anything more than a development hypothesis.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="5. Deeper: assess an acceptance policy"
      question="An inspection system answers 60 of 80 cases, making 6 errors among them. A stricter rule answers 40 and makes 2 errors. Calculate coverage and conditional error. If every deferred case costs 2 units of human work and every wrong automatic answer costs 10 units, compare the total observed costs, assuming the human path produces correct answers."
      hint="Account for both wrong automatic answers and all deferred cases.">
      <Prose>The first rule has coverage 0.75 and conditional error 0.10; its cost is 6(10) + 20(2) = 100. The
        stricter rule has coverage 0.50 and conditional error 0.05; its cost is 2(10) + 40(2) = 100. Better
        conditional accuracy need not improve total cost: the four errors it avoids save 40 units, and the 20
        extra deferrals spend exactly 40. The calculation changes again if human errors, delay or capacity are
        included. Use development data to choose the policy before its final evaluation.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="6. Deliver your own reproducible study"
      question="Before opening any further holdout outcomes, declare one additional candidate using the study's training and development rows, for example a different fixed regularization strength for the three-feature model. State why the change should help, what stays fixed, and how you will choose. Produce a prediction table with IDs, an aggregate comparison, a paired repair and regression count, and one clearly defined development slice. Write a final paragraph separating evidence already consumed from the independent evidence your next conclusion would require."
      hint="A useful study may reject the candidate. Do not choose a different split seed just because it improves the result.">
      <Prose><strong>Evaluation criteria.</strong> The packet should reproduce the candidate and its
        predictions from named inputs, keep preprocessing fitted on the correct training rows, state the
        selection measure, and report unfavorable results as well as gains. An acceptable conclusion is: “The
        lower-regularization candidate did not improve the declared development score; we keep the three-feature
        model with C=1. Because this lesson already disclosed its test result, this extension does not create an
        independent test of the modified research process.” A production continuation would reserve fresh,
        appropriately sampled evaluation data.</Prose>
    </Practice></div>

    <Callout title="Core readiness">
      You can explain which information each split may change, reproduce the fitted pipeline and its score,
      trace an aggregate improvement to the actual changed cases, and write a conclusion matched to the
      evidence that produced it. The deeper route adds uncertainty, selection-procedure evaluation, and
      decisions that include deferral costs.
    </Callout></section>

    <Sources alternatives={<>
      <h4>Another way to learn it</h4>
      <ul>
        <li><a href="https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets">Google
          Machine Learning Crash Course: dividing datasets</a>: short worked explanations and
          check-your-understanding exercises about development and test roles and about duplicates. Use it
          before section 2 if the information boundary is unfamiliar.</li>
        <li><a href="https://scikit-learn.org/stable/common_pitfalls.html">scikit-learn: common pitfalls</a>:
          runnable wrong-and-right examples for preprocessing, selection leakage and randomness. Useful after
          section 4.</li>
        <li><a href="https://www.deeplearningbook.org/contents/guidelines.html">Goodfellow, Bengio and
          Courville, <em>Practical Methodology</em></a>: the canonical methodological chapter behind this
          topic: metrics, baselines, data needs, tuning, debugging and a complete application. Read it after
          the core. It is a 2016 treatment; its model-default recommendations and its use of the word “test”
          during tuning need to be read in their historical context, against this lesson&apos;s explicit
          validation and test distinction.</li>
      </ul>
    </>}>
      <li><a href="https://scikit-learn.org/stable/modules/cross_validation.html">The scikit-learn
        cross-validation guide</a>: a deeper reference for evaluating procedures and choosing splitters;
        bring the preceding module&apos;s resampling foundations.</li>
      <li><a href="https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm">NIST&apos;s Wilson
        interval formulas</a>: the formula used in section 8, with its naming note.</li>
      <li><a href="https://arxiv.org/abs/1810.03993">Model Cards for Model Reporting</a>: the authors&apos;
        reporting proposal, useful for turning a private experiment into an interpretable handoff. This
        lesson&apos;s report is its own worked example, not the paper&apos;s full template.</li>
      <li><a href={endToEndData.provenance.doi}>UCI Wine</a>: the dataset&apos;s identity, contributors and
        licence. The file this lesson serves and every change made to it are described
        in <a href={endToEndData.provenance.attribution}>the attribution note</a> served beside it.</li>
    </Sources>
  </div>,
};

export default endToEndContent;
