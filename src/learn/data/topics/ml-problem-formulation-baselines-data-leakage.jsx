import { Callout, H2, H3, Prose, Code } from '../../components/content';
import { Math, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import { RunnableExample } from '../../components/lesson-labs/RunnableExample.jsx';
import { CapacityLab, TimelineLab } from '../../components/lesson-labs/FormulationLabs.jsx';
import {
  ConstantBaselineFigure, ProxyGridFigure, SelectiveLabelsFigure, constantTotals,
} from '../../components/lesson-labs/FormulationIntuitionFigures.jsx';
import {
  ContractFlowFigure, FittingBoundaryFigure, LabelWindowFigure, LineageFigure, ResultsFigure, StockingTable,
  ThresholdCostFigure, UnitSplitFigure, UpliftFigure, stockingFacts,
} from '../../components/lesson-labs/FormulationFigures.jsx';
import { Table, asInput, fixed, round, shortP } from '../../components/lesson-labs/FormulationShared.jsx';
import { formulationExamples } from '../formulation-examples.js';
import { formulationData } from '../formulation-data.js';
import {
  costThreshold, expectedLosses, latestKnown, majorityBaseline, policyOutcome, practiceTimelineFixture,
  rankByScore, selectionMetrics, supportFixture, withArrival,
} from '../formulation-models.js';

/* `Math` in this module is the KaTeX component imported above, not the global
   object: writing `Math.round` here would resolve to that component. Every
   quantity on this page therefore comes from `formulation-models.js`, the
   drawing modules or the recorded data, never from arithmetic typed into the
   prose. */

const partition = formulationData.partition;
const provenance = formulationData.provenance;
const procedures = Object.fromEntries(formulationData.procedures.map(entry => [entry.id, entry]));
const validationIds = formulationData.validation.ids;
const targetById = Object.fromEntries(validationIds.map((id, index) => [id, formulationData.validation.targets[index]]));
const environment = formulationExamples.experiment.environment;

/* Practice answers, derived rather than typed. */
const candidateRanking = rankByScore({ ids: validationIds, scores: formulationData.validation.scores.candidate });
const priorRanking = rankByScore({ ids: validationIds, scores: validationIds.map(() => partition.trainPrior) });
const PRACTICE_CAPACITY = 150;
const practiceWide = selectionMetrics({
  order: candidateRanking, capacity: PRACTICE_CAPACITY, targetById, totalPositives: partition.validationPositives,
});
const practicePriorWide = selectionMetrics({
  order: priorRanking, capacity: PRACTICE_CAPACITY, targetById, totalPositives: partition.validationPositives,
});
const practiceTimeline = latestKnown(practiceTimelineFixture);
const practiceTimelineEarlier = latestKnown(withArrival(practiceTimelineFixture, { event: 4, version: 1, available: 4 }));
const PRACTICE_TIGHT_AGE = 1;
const practiceTimelineTight = latestKnown({ ...practiceTimelineFixture, maximumAge: PRACTICE_TIGHT_AGE });
const practiceTimelineTightEarlier = latestKnown({
  ...withArrival(practiceTimelineFixture, { event: 4, version: 1, available: 4 }), maximumAge: PRACTICE_TIGHT_AGE,
});
const policyA = policyOutcome({ ...supportFixture, policy: supportFixture.policies[0] });
const policyB = policyOutcome({ ...supportFixture, policy: supportFixture.policies[1] });
const FRAUD = { reviewCost: 4, missCost: 6, p: 0.35 };
const fraudThreshold = costThreshold(FRAUD.reviewCost, FRAUD.missCost);
const fraudLosses = expectedLosses(FRAUD.p, FRAUD.reviewCost, FRAUD.missCost);
const OUTREACH = [
  { id: 'E', withAction: 0.7, without: 0.62 },
  { id: 'F', withAction: 0.35, without: 0.05 },
  { id: 'G', withAction: 0.5, without: 0.5 },
];
const byPropensity = [...OUTREACH].sort((a, b) => b.withAction - a.withAction).slice(0, 2).map(group => group.id);
const byIncrement = [...OUTREACH].sort((a, b) => (b.withAction - b.without) - (a.withAction - a.without)).slice(0, 2).map(group => group.id);
const incrementOf = id => { const group = OUTREACH.find(entry => entry.id === id); return group.withAction - group.without; };
const sumIncrement = ids => ids.reduce((sum, id) => sum + incrementOf(id), 0);

const prevalence = majorityBaseline({ negatives: 90, positives: 10 });
const atMedian = constantTotals(2);
const atMean = constantTotals(5);
const sectionThreshold = costThreshold(3, 9);
const benefit = p => p * (3 + 9) - 3;

const headings = [
  '1. Begin with a decision, then define the prediction',
  '2. A row is an observation with a history',
  '3. Three clocks determine what was knowable',
  '4. Establish what a simple system already achieves',
  '5. Real records: a higher score can answer the wrong question',
  '6. Locate the shortcut, not just the suspicious score',
  '7. Turn the study into a reviewable next step',
  '8. Deeper: when a good predictor still chooses the wrong action',
  '9. Practice: repair a question before improving a score',
];
const headingId = heading => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Program({ example, children }) {
  return <section>
    <Prose><strong>Before running:</strong> {example.question}</Prose>
    <RunnableExample example={example}>{children}</RunnableExample>
  </section>;
}

function Practice({ title, question, hint, children }) {
  return <section className="fm-practice">
    <H3>{title}</H3>
    <Prose>{question}</Prose>
    {hint && <details><summary>Get a hint</summary><Prose>{hint}</Prose></details>}
    <details><summary>Show the explained solution</summary>{children}</details>
  </section>;
}

const formulationContent = {
  title: 'ML Problem Formulation, Baselines & Data Leakage',
  readTime: '~50 min first pass · ~90 min complete read + 60–90 min code and practice',
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot formulation-lesson">
    <LessonIntro
      prerequisites={<>A table's rows and columns, the idea of fitting a model on examples, and what a
        probability is. The
        preceding <a href="/learn/path/full-curriculum/sampling-measurement-experimental-design?module=math-foundations">Sampling,
        Measurement &amp; Experimental Design</a> lesson supplies the sampling vocabulary, and
        the <a href="/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml">Evaluation
        Metrics</a> lesson develops precision, recall, average precision and log loss. Every term used here is
        defined here as well; nothing is assumed from those pages beyond the idea of scoring a prediction
        against a recorded answer.</>}
      sections={headings.map(heading => [headingId(heading), heading.replace(/^\d+\. /, '')])}>
      A team has a model that predicts whether a customer will accept an offer. Its strongest input is how long
      the conversation lasted. The score looks promising. There is one problem: the team wants to choose whom to
      call <strong>before the conversation begins</strong>. You will reconstruct what a system could have known
      at a cutoff and watch the usable answer change from {asInput(formulationData.timeline.cases[0].selected.value)} to
      {' '}{asInput(formulationData.timeline.cases[1].selected.value)} when an <em>arrival</em> moves and no
      event time does; fit the real thing on {partition.sourceRows.toLocaleString('en-US')} historical call
      records and find the candidate model making <em>fewer</em> correct decisions than a constant while
      concentrating {procedures.candidate.top50Positives} subscriptions into a selected 50
      against {procedures.prior.top50Positives}; and watch a third model beat both on every number using a
      feature that does not exist until after the call.
    </LessonIntro>

    <Prose opening="route"><strong>First pass.</strong> Read sections 1–7 and do practice 1–5. That route gets you
      the target, unit and cutoff contract, the three clocks that decide what was knowable, a baseline worth
      beating, the difference between a classification score and a limited-capacity decision, and the different
      things people call leakage. Run the two programs on the way, and work the small timeline by hand before
      opening the first one. Section 8 is a deeper branch, on selection, intervention effects and losses that
      keep what the decision needs; the core does not depend on it.</Prose>

    <Prose>The model may have learned a real relationship. It still cannot do the requested job with that input.
      Defining a useful prediction takes more than choosing an algorithm and measuring its accuracy.</Prose>
    <Prose>This lesson connects the methods you have studied to a complete question: <strong>what decision will
      this prediction support, what information could the system actually know, and what comparison would
      establish that the prediction helps?</strong> We will use real historical call records, build a small
      measured comparison, and reconstruct what a system could know at an earlier moment.</Prose>

    <Callout title="Which numbers here are measured, which are constructed, and which are arithmetic">
      Three kinds of quantity appear on this page. <strong>Measurements</strong> are the outputs of one fixed
      experiment on {partition.sourceRows.toLocaleString('en-US')} real bank records: every average precision,
      log loss, correct count and selected-set count in sections 5 and 7, and everything the capacity lab in
      section 5 reads. <strong>Constructions</strong> are invented teaching examples with no value taken from
      those records: the calibration history of section 3, the signups, parcels and recommendations of section 2,
      and the groups, parts and demands of section 8. <strong>Arithmetic</strong> is exact evaluation of a stated
      formula: the decision threshold, the constant baselines, the stocking costs, and the precision and recall of
      a selected set. Each caption says which kind its drawing shows.
    </Callout>

    {/* ============================================================ §1 */}
    <H2 id={headingId(headings[0])}>{headings[0]}</H2>
    <Prose>“Use machine learning on our customer data” leaves nearly everything important unspecified. A more
      useful starting statement is:</Prose>
    <blockquote><Prose>Before the next day's calls are scheduled, rank eligible contact opportunities by the
      chance of a recorded subscription outcome, using information available at scheduling time.</Prose></blockquote>
    <Prose>This is a proposed operational question, not a claim that the historical dataset used later can fully
      validate it. Writing it down reveals what evidence we would need.</Prose>
    <Prose>It names three separate objects. The <strong>outcome</strong> is what we want to improve, such as
      useful contacts completed under a limited calling capacity. The <strong>prediction</strong> is an estimate,
      such as a subscription probability for one eligible opportunity. The <strong>decision rule</strong> is how
      estimates become an action, such as calling the highest-ranked 50 eligible opportunities. Follow one
      opportunity through them, top to bottom:</Prose>

    <ContractFlowFigure />

    <Prose>The model's output is not automatically the decision, and the measured target is not automatically
      the outcome we ultimately care about. The same probability model can support different capacities without
      retraining, provided its meaning and the population it applies to stay the same. The violet channel is
      ordinary supervised learning: yesterday's recorded outcomes train tomorrow's model. The crossed-out route is
      the failure: tomorrow's outcome reaching today's prediction.</Prose>

    <H3>A compact experiment contract</H3>
    <Prose>Before fitting, fill in these fields in ordinary language.</Prose>
    <Table caption="Nine fields that turn a wish into an experiment"
      headings={['Field', 'Question to answer', 'Example for a proposed pre-call system']}
      rows={[
        ['Population', 'Which cases is this meant for?', 'Eligible contact opportunities under a stated campaign policy'],
        ['Unit', 'What does one prediction represent?', 'One customer opportunity at a specific scheduling time'],
        ['Cutoff', 'When must the prediction be ready?', 'Before the call list is finalized'],
        ['Target', 'What observed answer will train and evaluate it?', 'A precisely defined subscription outcome and observation window'],
        ['Features', 'Which information is available by the cutoff?', 'Versioned customer and history records with documented availability'],
        ['Action', 'What happens to the prediction?', 'Rank eligible opportunities; select at most 50'],
        ['Baseline', 'What would happen without the proposed learner?', 'Existing policy and a simple probability or ranking baseline'],
        ['Evaluation', 'What future situation does the split imitate?', 'Later eligible opportunities, keeping repeated units appropriately separated'],
        ['Success', 'What improvement and constraints matter?', 'Useful outcomes at the fixed capacity, with latency and subgroup checks'],
      ]} />
    <Prose>This contract stops a project from silently changing its goal when a convenient metric improves. It
      also makes a legitimate change visible: a post-call reporting model is a different task from a pre-call
      scheduling model.</Prose>
    <Prose>Machine learning may be unnecessary. A reliable explicit rule is attractive when the task is
      deterministic, the relevant information is already known, or a simple process change solves the problem.
      A learned system needs a learnable relationship, suitable examples, a usable feedback process and enough
      practical benefit to justify its
      cost. <a href="https://developers.google.com/machine-learning/problem-framing">Google's problem-framing
      course</a> offers another guided route through that decision.</Prose>

    {/* ============================================================ §2 */}
    <H2 id={headingId(headings[1])}>{headings[1]}</H2>
    <H3>Unit, target and observation window</H3>
    <Prose>The contract's second and fourth fields, unit and target, hide most of the work. Suppose a delivery
      service asks, “Will this parcel arrive late?” One row might represent a parcel when dispatched, that parcel
      every hour, or a customer order containing several parcels. Those choices create different training
      examples, dependence and decisions.</Prose>
    <Prose>Define the label relative to a cutoff. If the question is whether delivery will occur more than one
      day after dispatch, a row collected six hours after dispatch may not yet have a known answer. Treating “no
      recorded late delivery yet” as “on time” creates false negatives.</Prose>
    <Prose>A useful label record states the window that defines the answer, when the answer became knowable, and
      the rule for missing or incomplete outcomes. Here is a seven-day target, “an event within seven days of
      signup”, seen from a dataset snapshot taken at the end of day 20, for three signups:</Prose>

    <LabelWindowFigure />

    <Prose>The first signup's window, days 11–17, closed before the snapshot with no event, so it is a negative.
      The second signup's window, days 19–25, has only two observed days; no event yet is not the same as no
      event, so it is unresolved. The third already has an event on day 19, so it is a positive even though its
      window is still open. The same three cases as a table:</Prose>
    <Table caption="One seven-day target, three label states at a day-20 snapshot (constructed)"
      headings={['Signup day', 'Known history at the snapshot', 'What can be labelled?']}
      rows={[
        ['10', 'No event through day 17; full reliable follow-up', 'Negative: the entire window was observed'],
        ['18', 'No event yet', 'Unresolved: days 21–25 are still in the future'],
        ['18', 'Event on day 19, reliably recorded by day 20', 'Positive: an event within the window is already established'],
      ]} />
    <Prose>The rule is asymmetric: one observed qualifying event can establish an “at least one” positive early,
      but a negative needs the whole window. Training on early positives while dropping unresolved rows can
      distort the sample too. Decide the cohort and maturity policy together; replacing unresolved values with zero
      does not complete their windows.
      The <a href="/learn/path/full-curriculum/survival-analysis-cox-regression-kaplan-meier-hazard-models?module=classical-ml">survival-analysis</a> lesson
      explains why incomplete follow-up is not automatically a negative event.</Prose>
    <Prose>The unit matters for splitting as well. With hourly rows from one parcel, a random row split can place
      nearly identical states from that parcel on both sides. Nine rows from three parcels show the difference:</Prose>

    <UnitSplitFigure />

    <Prose>The random split assesses interpolation among parcels already represented. It does not assess
      predictions for entirely unseen parcels; holding out whole parcels does. The <strong>evaluation
      unit</strong> should match the generalization question, and the row count alone cannot tell you which
      question a split answers.</Prose>

    <H3>The name of a column is not its meaning</H3>
    <Prose>An integer called <Code>customer_id</Code> might be a harmless join key, an accidental timestamp, or
      a shortcut to a customer who appears in both training and validation. A column
      called <Code>previous_outcome</Code> might mean the previous campaign's outcome, or it might have been
      overwritten with the current outcome.</Prose>
    <Prose>Write feature definitions with their time and provenance, not only their names:</Prose>
    <blockquote><Prose>Count of successfully completed earlier contacts for this customer, using only events and
      versions available before this opportunity's cutoff.</Prose></blockquote>
    <Prose>That is more informative than “previous.” The historical file's documentation and actual data must
      establish whether its field has that meaning.</Prose>

    <H3>Targets can be proxies</H3>
    <Prose>A recorded subscription is an observable event. Customer benefit, satisfaction or the incremental
      effect of calling are different quantities. Similarly, a click is not identical to a useful
      recommendation, and a short service time is not identical to a well-resolved problem.</Prose>
    <Prose>A <strong>proxy target</strong> is a measurable substitute for something harder to observe. Explain
      why it is informative and where it can diverge from the intended outcome. Can a proxy improve while the
      outcome it stands for gets worse? Two equal-size trials of a video recommender, 100 recommendations each,
      say yes:</Prose>

    <ProxyGridFigure />

    <Prose>Click rate rises from 40% to 60%, while useful clicked recommendations fall from 30 to 20 per 100.
      Both are possible at once: the variant may attract attention with promises the content does not fulfil.
      These invented counts do not show that click prediction is always harmful; they show what the proxy alone
      cannot establish. The usefulness measurement has its own response and missing-rating assumptions too.
      Improving a proxy is evidence about that proxy; check the downstream outcome
      separately. <a href="https://developers.google.com/machine-learning/problem-framing/ml-framing">Google's
      framing discussion</a> distinguishes model outputs, proxy labels and success measures.</Prose>

    {/* ============================================================ §3 */}
    <H2 id={headingId(headings[2])}>{headings[2]}</H2>
    <Prose>A label needs its window; a feature needs its own clock. For a feature record, distinguish three
      different times. The <strong>event time</strong> is when the underlying measurement or event happened.
      The <strong>available-at time</strong> is when the prediction system could use this particular value.
      The <strong>prediction cutoff</strong> is the moment at which we must reconstruct the available
      information.</Prose>
    <Prose>A measurement can happen before a prediction yet arrive afterwards. A database's insertion timestamp
      helps only if it actually represents availability to the serving system. A delayed sync, a publication
      schedule or a feature computation can add another delay.</Prose>
    <Prose>Use this constructed calibration history. Times are abstract units; values are calibration
      offsets.</Prose>
    <Table caption="A constructed calibration history: four records, two of them versions of one event"
      headings={['Sensor', 'Event time', 'Available at', 'Version', 'Value']}
      rows={formulationData.timeline.records.map(record => [
        record.entity.replace('sensor_', ''), asInput(record.event), asInput(record.available),
        asInput(record.version), asInput(record.value),
      ])} />
    <Prose>A prediction for sensor A is required at time 5. Which value can it use?</Prose>
    <Prose>The event at time 4 looks newest, but value 20 does not arrive until time 8. The correction to
      event 1 arrives at time 6. At time 5, the usable value is
      therefore <strong>{asInput(formulationData.timeline.cases[0].selected.value)}</strong>, the first version of
      event 1. Sensor B's available measurement belongs to the wrong entity.</Prose>
    <Prose>If the event-4 value arrives at time 4 instead, the answer
      becomes {asInput(formulationData.timeline.cases[1].selected.value)}. Allow events up to 9 units old. If
      the cutoff moves to 7 with the arrivals as listed, event 4 is still unavailable but event 1's correction is known, so the answer
      becomes {asInput(formulationData.timeline.cases[2].selected.value)}. At cutoff 9, event 4's
      value {asInput(formulationData.timeline.cases[3].selected.value)} is known and is the newest eligible
      event. We have changed knowledge, not historical event order.</Prose>

    <H3>A precise reconstruction rule</H3>
    <Prose>For this “latest eligible calibration” policy: match the entity; keep records whose event time is no
      later than the cutoff; keep versions whose available-at time is no later than the cutoff; enforce the
      maximum allowed event age; and choose the newest eligible event, taking among its eligible versions the
      latest available one.</Prose>
    <Prose>If none qualifies, represent a missing calibration and follow the application's fallback policy. Do
      not silently substitute a future value. Equal-time ambiguity needs a documented version ordering; this
      history has an integer version for that purpose.</Prose>
    <Prose>Here is a complete small implementation. It shows the rule; a production historical join should use
      an indexed or vectorized implementation.</Prose>

    <Program example={formulationExamples['latest-known']} />
    <Prose>The results are {formulationData.timeline.cases[0].selected.value},
      {' '}{formulationData.timeline.cases[2].selected.value},
      {' '}{formulationData.timeline.cases[3].selected.value}, followed
      by <Code>None</Code>. The last query rejects event 1 as too old and event 4 as not yet available. A
      maximum-age tolerance constrains freshness; it does not make unavailable information available.</Prose>
    <Prose>Now put the four records on one time axis. Which record can a prediction for sensor A use as the
      cutoff slides from 0 to 12, and what happens when sensor A's event-4 value arrives earlier or later? Each
      lane below is one record: a dot at its event time, a diamond when its value became available, and the
      amber dashed cutoff crossing every lane.</Prose>

    <TimelineLab />

    <Prose>Slide the cutoff from 5 to 7 and the selection moves from the first version of event 1 to its
      correction, without any event moving. Then drag the event-4 arrival down to 4 at cutoff 5: the same event,
      now known in time, becomes the answer. Shrinking the maximum age to 2 at cutoff 5 leaves no record at all,
      the program's <Code>None</Code>. Sensor B's lane never changes the answer, whatever its value.</Prose>

    <H3>Why a backward join alone is insufficient</H3>
    <Prose>Pandas <Code>merge_asof</Code> with backward direction finds the last suitable key no greater than a
      query key, optionally within a tolerance and entity group. If that key is event time, this operation alone
      does not also enforce the available-at predicate above. Its documented behaviour is a key-matching rule,
      not a guarantee about the meaning of your
      data. <a href="https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html">Pandas API</a>.</Prose>
    <Prose>Feature stores can implement historical retrieval, but inspect the selected version and backend.
      Feast <a href="https://github.com/feast-dev/feast/pull/6617">pull request 6617</a> adds an opt-in
      created-timestamp cutoff, with documented limits on which stores support it. This is separate from
      event-time TTL matching; do not assume every historical join enforces both conditions. It also requires
      that created time really represents availability for the task.</Prose>
    <Prose>Keep historical versions if future reconstruction matters. Overwriting event 1's first value
      with {asInput(formulationData.timeline.cases[2].selected.value)} erases the information needed to
      reproduce the cutoff-5 answer.</Prose>

    {/* ============================================================ §4 */}
    <H2 id={headingId(headings[3])}>{headings[3]}</H2>
    <Prose>Once the question and the information are fixed, the next question is what counts as an improvement.
      “Better than random guessing” can be an extremely weak target. In a dataset
      with {asInput(90)} negative and {asInput(10)} positive cases, always predicting negative
      has {prevalence.accuracy * 100}% accuracy and {prevalence.positiveRecall} recall of the positive
      class.</Prose>
    <Table caption="Baselines, and the question each one answers"
      headings={['Baseline', 'What it tests']}
      rows={[
        ['Existing operational rule', 'Does the proposed system improve the decision people currently make?'],
        ['Majority class or training class prior', 'Is there useful discrimination beyond class prevalence?'],
        ['Training mean or median', 'Does a regression model improve on a constant matched to the loss?'],
        ['A transparent feature rule or small model', 'Does additional complexity earn its cost?'],
        ['Last observed or seasonal value', 'Does a forecasting model improve on temporal persistence?'],
      ]} />
    <Prose>Fit data-dependent baselines on training information. Which constant is “the” constant baseline
      depends on the loss. Take three training targets, 1, 2 and 12, and two candidate constants:</Prose>

    <ConstantBaselineFigure />

    <Prose>Read the upper panel first. With the constant at 2, the distances are 1, 0 and 10: absolute
      total {atMedian.absolute}, squared total {atMedian.squared}. Moving the constant rightward from 2 increases its
      distance to two targets while reducing it to only one, and moving leftward does the reverse, so absolute
      error is smallest at the median 2. In the lower panel the constant sits at the mean 5: distances 4, 3 and 7,
      absolute total {atMean.absolute} but squared total {atMean.squared}. Squaring lets the distant 12 pull the
      best constant towards it. To see that the mean is always the squared-error minimizer, expand the sum around
      the mean:</Prose>
    <MathBlock>{'\\begin{gathered}\\sum_i(y_i-c)^2\\\\[4pt]'
      + '=\\sum_i(y_i-\\bar y)^2\\\\[4pt]+n(c-\\bar y)^2.\\end{gathered}'}</MathBlock>
    <Prose>The first term does not depend on <Math>{'c'}</Math>, and the second is smallest
      at <Math>{'c=\\bar y'}</Math>. “A constant baseline” still requires naming the loss it optimizes.</Prose>
    <Prose>A probability baseline predicts the training positive fraction for every case. Its scores all tie, so
      it supplies no ranking information. Its validation average precision equals the validation positive
      fraction; which particular 50 it puts on top among tied scores depends on the tie rule and is not a learned
      advantage.</Prose>

    <H3>Match the metric to the decision</H3>
    <Prose>If capacity is {partition.capacity} calls, inspect the first {partition.capacity} ranked cases.
      Write <Math>{'T_k'}</Math> for the number of positive outcomes among the selected <Math>{'k'}</Math>,
      and <Math>{'P'}</Math> for all positive outcomes in the evaluated set:</Prose>
    <MathBlock>{'\\begin{gathered}\\mathrm{precision@}k=\\tfrac{T_k}{k}\\\\[4pt]'
      + '\\mathrm{recall@}k=\\tfrac{T_k}{P}.\\end{gathered}'}</MathBlock>
    <Prose>These answer different questions. Precision describes concentration in the selected set; recall
      describes how much of the observed positive population that set captures. Neither alone estimates how many
      outcomes calling actually causes.</Prose>
    <Prose>For probability quality, log loss penalizes assigning very low probability to outcomes that occur.
      Average precision summarizes a precision–recall ranking with its defined threshold convention.
      The <a href="/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml">evaluation-metrics
      lesson</a> develops those calculations; here we use them to check a stated decision.</Prose>
    <Prose>For a binary action with fixed false-positive cost <Math>{'C_{\\rm FP}'}</Math>, false-negative
      cost <Math>{'C_{\\rm FN}'}</Math>, zero cost for correct actions, and a probability <Math>{'p'}</Math> valid
      for the current case, acting has expected loss <Math>{'C_{\\rm FP}(1-p)'}</Math>, while not acting has
      loss <Math>{'C_{\\rm FN}p'}</Math>. Acting is preferable when</Prose>
    <MathBlock>{'p>\\frac{C_{\\rm FP}}{C_{\\rm FP}+C_{\\rm FN}}.'}</MathBlock>
    <Prose>Where do the two losses cross, and does it have to be at .5? Below, the false-positive cost is held
      at 3; move the false-negative cost and watch the crossing.</Prose>

    <ThresholdCostFigure />

    <Prose>At the starting costs 3 and 9 the crossing is at {shortP(sectionThreshold)}, not .5; only equal costs
      put it at .5. Nothing about the model changes as the slider moves, which is why an accuracy figure cannot
      stand in for a decision: accuracy fixes the comparison at .5 and reports how often that particular rule
      was right.</Prose>
    <Prose>This derivation assumes the action does not change the target's meaning and leaves out capacity and
      action-specific effects. With a hard capacity, decisions become coupled: selecting one case may displace
      another. Document the actual decision rule instead of treating .5 as a universal threshold.</Prose>
    <Prose>One useful bridge is the <em>expected benefit of acting</em>: subtract acting loss from waiting loss,
      giving <Math>{'p(C_{\\rm FP}+C_{\\rm FN})-C_{\\rm FP}'}</Math>. With costs 3 and 9, probabilities
      .6, .4 and .2 give benefits {shortP(benefit(0.6), 6)}, {shortP(benefit(0.4), 6)} and {shortP(benefit(0.2), 6)}.
      Without a capacity restriction, the first two actions help; with room for only one equal-resource action,
      choose the first. Ranking by probability works in this example because the costs are the same across cases.
      Different costs or resource requirements can change that ordering.</Prose>

    {/* ============================================================ §5 */}
    <H2 id={headingId(headings[4])}>{headings[4]}</H2>
    <Prose>Now apply the contract, the clocks and the baselines to real records. The
      file <a href={provenance.file}>bank-additional.csv</a> is the provider's
      own {partition.sourceRows.toLocaleString('en-US')}-row random subset of historical Portuguese bank
      marketing records. It has 20 input columns and a binary recorded subscription
      target; {partition.positiveRows} rows have the positive label. The source is Moro, Rita and Cortez's Bank
      Marketing dataset under {provenance.license}. Its own description explicitly identifies final call
      duration as unavailable before a call. <a href={provenance.record}>UCI source and license</a>;
      {' '}<a href={provenance.description}>the provider's variable description</a>.</Prose>
    <Prose>This subset lacks the complete entity and availability history needed to establish a deployable
      pre-call policy or an independent future-customer test. Our measured question is
      narrower: <strong>how do a simple recorded-feature pipeline and the same pipeline with an unavailable
      feature compare on matching held-out rows?</strong></Prose>
    <Prose>We reserve {partition.reservedRows} rows without scoring them. Within the
      other {partition.developmentRows.toLocaleString('en-US')},
      use {partition.trainRows.toLocaleString('en-US')} to fit and {partition.validationRows} for the stated
      diagnostic comparison, with fixed stratified seeds. This is development evidence, not a final operational
      acceptance result. Both splits are stratified on the outcome, so the reserved rows' labels are read to build
      the partition; no reserved prediction, score, metric or selection is made. A random split of these rows
      also cannot establish independence between clients: the file has no customer identity to check it
      with.</Prose>
    <Prose>Choose a small, explicit candidate feature set: age, previous-contact count, prior-contact
      availability and days, and seven customer and history categories. Exclude current-call duration in the
      candidate pipeline. Exclude campaign, scheduling and economic columns here rather than quietly asserting
      their exact pre-call availability; their usefulness and historical versions would need a separate
      contract.</Prose>
    <Prose>The provider uses {formulationData.features.sentinel} in <Code>pdays</Code> to mean no previous
      contact, in {formulationData.features.sentinelRows.toLocaleString('en-US')} of
      the {partition.sourceRows.toLocaleString('en-US')} rows. Treating {formulationData.features.sentinel} as an
      actual elapsed time would invent a distance. We create a contacted-before indicator and replace that
      sentinel with missing in the elapsed-days feature: a fixed rule from the provider's documentation that reads
      no outcome. The medians that fill those missing values, and the scaling, are fitted inside the training
      pipeline; categories keep the provider's explicit unknown values.</Prose>
    <Prose>Two different boundaries are now in play, and a correct pipeline only handles one of them. The upper
      drawing shows which rows each fitted step may read; the lower one shows when each feature family
      exists relative to the call. Customer attributes are age, job, marital status and education; earlier
      campaign history is <Code>previous</Code>, <Code>poutcome</Code> and <Code>pdays</Code>; credit indicators
      are <Code>default</Code>, <Code>housing</Code> and <Code>loan</Code>.</Prose>

    <FittingBoundaryFigure />

    <H3>Complete experiment</H3>
    <Prose>Place the CSV beside this program. It needs NumPy, pandas and scikit-learn; it prints the output shown
      with Python {environment.python}, NumPy {environment.numpy}, pandas {environment.pandas} and
      scikit-learn {environment['scikit-learn']}. The model is a regularized logistic regression with fixed
      settings, not a search for a winning seed.</Prose>

    <Program example={formulationExamples.experiment} />

    <Prose>The validation set contains {partition.validationPositives} positive
      and {partition.validationRows - partition.validationPositives} negative outcomes. How do the three
      procedures compare once each number is drawn on its own axis, and what does each one actually put in its
      top {partition.capacity}?</Prose>

    <ResultsFigure />

    <Prose>The candidate makes one fewer correct class decision than the constant baseline at threshold .5
      ({procedures.candidate.correct} against {procedures.prior.correct}), while concentrating more than three
      times as many positives in the top {partition.capacity}. This is why the operational question matters:
      classification accuracy and limited-capacity ranking assess different behaviour of the same fitted
      model.</Prose>
    <Prose>The duration model looks better on every number. That does not make final duration usable before a
      call. Its validation rows can be entirely separate from training and still contain the wrong information
      for the intended cutoff. A correct train-only scaler cannot repair that feature definition.</Prose>
    <Prose>How does the selected set change as the calling capacity grows or shrinks? Below, each square is one
      validation opportunity in rank order, filled where the customer subscribed; the amber line is the capacity.
      Move the line, or switch the ranking.</Prose>

    <CapacityLab />

    <Prose>Shrink the capacity and recall can only fall, because the selected set loses members; precision can
      move either way, depending on whether the squares that leave are filled. Under the constant prior, the
      filled squares are wherever the source-row order happens to put subscribers. Under the duration ranking
      the top rows fill quickly, using a number that would not exist at scheduling time.</Prose>
    <Prose>The <a href={provenance.program}>calculation program</a> served beside the data writes every split
      identity, each validation target and probability, the rankings and the confusion matrices, which is how
      the drawings above can show individual opportunities.</Prose>

    {/* ============================================================ §6 */}
    <H2 id={headingId(headings[5])}>{headings[5]}</H2>
    <Prose>The duration result has a name. <strong>Data leakage</strong> is an information path that gives a
      fitting or evaluation procedure access to information disallowed by the intended prediction or evaluation
      contract. It often improves a score, but leakage need not produce a spectacular metric, and a high score
      alone does not prove leakage. <a href="/learn/topic/image-classification#2-split-by-source-not-by-picture">Image Classification</a> shows a case in pictures: the same object on both sides of the split.</Prose>
    <Table caption="Five leakage mechanisms and a deployment mismatch, with the repair each needs"
      headings={['Failure', 'Concrete shortcut', 'Appropriate repair']}
      rows={[
        ['Target or temporal leakage', 'Final call duration used before calling', 'Redefine features at the actual cutoff; recollect historical versions if needed'],
        ['Preprocessing leakage', 'Select features using all labels before splitting', 'Fit selection inside each training fold'],
        ['Unit contamination', "Same parcel's near-duplicate rows on both sides of an unseen-parcel test", 'Split at the relevant independent unit'],
        ['Selection leakage', 'Repeatedly inspect a final test to choose variants', 'Use development selection; obtain a fresh evaluation for the selected procedure'],
        ['Availability or revision leakage', 'Latest corrected value used in an earlier snapshot', 'Reconstruct as-known versions'],
        ['Deployment mismatch', 'Training on completed historical calls, applying to all eligible future customers', 'Establish population coverage and evaluate the changed question'],
      ]} />
    <Prose>The last row need not involve a hidden information channel. It can be a distribution or policy
      mismatch. Naming the mechanism determines the repair. For near-copies measured on real news
      headlines, see <a href="/learn/topic/text-preprocessing-cleaning-tokenization-normalization-deduplication#9-what-copies-do-to-a-test-score">Text Preprocessing, section 9</a>.</Prose>
    <Prose>A pipeline is useful because each fold can fit its imputer, scaler, selector and model together on
      that fold's training portion. It does not decide whether an input is from the future, whether two rows
      represent the same parcel, or whether the target measures the desired
      outcome. <a href="https://scikit-learn.org/stable/common_pitfalls.html#data-leakage">scikit-learn's worked
      pitfalls</a> show train-only transformation and feature-selection examples.</Prose>

    <H3>Follow the information path</H3>
    <Prose>For a suspicious result, trace each influential feature backwards. Which raw records produced it?
      Which entity and time does each record describe? When could the system use that particular version? Which
      rows and labels determined its fitted transformation? What model or reporting choice used the evaluation
      results? Three of the rows in the table above become three different paths:</Prose>

    <LineageFigure />

    <Prose>In the peach path an outcome reaches a feature, here through a status or aggregate field; it can also
      arrive through a filename or a human workflow. In the blue path the evaluation labels reach a fitted
      transformation. In the violet path the evaluation score reaches the choice of procedure. A single held-out
      split repairs none of the peach or violet paths.</Prose>
    <Prose>A useful diagnostic removes or delays the suspected feature and repeats a controlled development
      comparison. A collapse in score may support the suspected dependency; it does not prove all remaining
      inputs are valid. Conversely, little score change does not legalize an unavailable feature. The
      admissibility rule comes from the information contract, not from measured importance.</Prose>
    <Prose>Negative controls can reveal shortcuts. An entity-identity-only model that predicts supposedly unseen
      entities deserves investigation. A timestamp-only model can expose a temporal regime or a split artifact.
      Permuting labels can help diagnose some pipeline errors when the permutation respects the relevant
      structure, but it is not a universal leakage detector and does not replace provenance.</Prose>
    <Prose>Songs show why the entity matters. In <a href="/learn/topic/music-information-retrieval-beat-tracking-chord-recognition-genre#8-who-said-what-genre-it-is">Music Information Retrieval</a>, a model that recognises artists seems to know genres, until whole artists are held out.</Prose>

    {/* ============================================================ §7 */}
    <H2 id={headingId(headings[6])}>{headings[6]}</H2>
    <Prose>What can the bank study honestly claim? A defensible conclusion is:</Prose>
    <blockquote><Prose>On this fixed historical row-level development split, the candidate feature pipeline
      improves average precision from {fixed(procedures.prior.averagePrecision, 6)} to
      {' '}{fixed(procedures.candidate.averagePrecision, 6)} and top-{partition.capacity} concentration
      from {procedures.prior.top50Positives} to {procedures.candidate.top50Positives} relative to a constant
      prior, while threshold-.5 accuracy does not improve
      ({procedures.candidate.correct} against {procedures.prior.correct} of {partition.validationRows}). Adding
      final duration improves the diagnostic scores but violates a pre-call information contract. These results
      justify examining a properly timestamped, entity-aware pre-call dataset; they do not establish a deployed
      policy's benefit.</Prose></blockquote>
    <Prose>That conclusion names an actual finding and the next piece of evidence. It does not ask a larger model
      to fix missing history.</Prose>
    <Prose>A useful saved experiment record contains the target, unit, prediction cutoff, population and
      label-maturity rules; the data identity, source and availability definitions and deterministic row, group
      and time assignments; the baseline and candidate pipelines with their fitting scope, fixed settings and
      any selection performed; the per-case outputs and the decision rule, alongside aggregate and relevant
      slice metrics; and a conclusion, the concrete unresolved assumptions and the next discriminating
      experiment.</Prose>
    <Prose>Do not freeze a misleading problem forever. If writing the contract reveals that the task should be
      “predict unresolved requests after 30 seconds,” revise the target, cutoff and available partial-history
      features together. A final conversation duration from old data cannot stand in for elapsed duration
      observed at 30 seconds. Reconstruct or collect the correct training examples.</Prose>
    <Prose>This connects to the
      next <a href="/learn/path/full-curriculum/time-series-validation-forecasting-baselines?module=classical-ml">Time-Series
      Validation &amp; Forecasting Baselines</a> lesson: once the deadline and label window are explicit, we can
      move them forward in time and build a rolling evaluation that respects them.</Prose>

    {/* ============================================================ §8 */}
    <H2 id={headingId(headings[7])}>{headings[7]}</H2>
    <Prose>This section is a deeper branch. It answers three questions the core route raises but does not need:
      whom to act on, which labels exist, and what output the action needs.</Prose>

    <H3>Prediction is not an intervention effect</H3>
    <Prose>The bank model predicts who subscribes when called. Is that the same as who subscribes <em>because</em> they
      were called? Suppose two hypothetical customer groups have known probabilities of subscribing with and
      without a call:</Prose>

    <UpliftFigure />

    <Prose>Ranking by the first bar of each group answers “who is most likely to subscribe if called”; ranking by
      the amber bracket answers “whose behaviour does the call change most”. Both orderings are correct answers
      to different questions. Observed outcomes under a historical calling policy estimate associations in that
      collected population; estimating the effect of changing the policy needs experimental or justified causal
      evidence.
      The <a href="/learn/path/full-curriculum/bayesian-networks-causal-graphical-models?module=classical-ml">causal-graphical-models</a> lesson
      supplies that framework. No amount of ordinary holdout accuracy supplies an unobserved counterfactual by
      itself.</Prose>

    <H3>Missing labels can be selected by the old system</H3>
    <Prose>If only inspected machine parts receive a precise defect label, the labelled table describes inspected
      parts. An old inspection rule may preferentially select unusual parts. A model trained and evaluated
      within that selected table can perform well yet be poorly assessed for uninspected production. How wide is
      the gap? Count it for 1,000 parts, of which the old rule inspected 100:</Prose>

    <SelectiveLabelsFigure />

    <Prose>The inspected rows say 20 of 100 are defective. Nothing in the table speaks for the grey 900, so the
      batch total is only bracketed: every grey dot could be sound, or every one defective. Write the selection
      process into the contract: who was observed, who was omitted, which outcomes became known, and whether there
      is support for the intended population.</Prose>
    <Prose>Reweighting observed cases can correct a known sampling imbalance only under the relevant
      identification assumptions and with nonzero selection probability where predictions will be used. If the old
      rule never inspects one kind of part, its labels cannot be recovered by giving other parts larger weights.
      Random inspection of some previously uninspected parts supplies the information the old rule
      omitted.{' '}<a href="https://www.cs.cornell.edu/home/kleinber/kdd17-selective.pdf">Lakkaraju and colleagues'
      selective-labels study</a> examines this evaluation problem; its identification strategy requires
      assumptions beyond these counts.</Prose>

    <H3>The loss should keep the information the action needs</H3>
    <Prose>Consider provisioning spare parts for a one-period demand of 10 or 20 with equal probability.
      Predicting mean demand gives 15. But if each missing part costs {stockingFacts.underage} units and each
      unused part costs {stockingFacts.overage}, the expected costs of stocking 10 and 20 are:</Prose>
    <StockingTable />
    <Prose>Stocking {stockingFacts.best} costs {round(stockingFacts.costs[1], 6)} against {round(stockingFacts.costs[0], 6)} for
      10. Under this simplified cost model, a mean prediction plus an automatic “stock the mean” rule is not the
      optimal decision.</Prose>
    <Prose>For underage cost <Math>{'c_u'}</Math> and overage cost <Math>{'c_o'}</Math>, minimizing expected
      asymmetric absolute loss selects a quantile at level</Prose>
    <MathBlock>{'\\tau=\\frac{c_u}{c_u+c_o}.'}</MathBlock>
    <Prose>For a continuous demand distribution with CDF <Math>{'F'}</Math>, increasing stock slightly adds
      overage cost on the fraction <Math>{'F(q)'}</Math> below the current level and removes underage cost on
      the fraction <Math>{'1-F(q)'}</Math> above it. The derivative is therefore</Prose>
    <MathBlock>{'\\begin{gathered}c_oF(q)\\\\[4pt]-c_u\\bigl(1-F(q)\\bigr),\\end{gathered}'}</MathBlock>
    <Prose>which vanishes at that quantile; at a point mass use the corresponding one-sided condition. In this
      example the {round(stockingFacts.critical, 6)} quantile is {stockingFacts.best}. Section 4's acting threshold
      is also one ratio of two costs, but a different one: it puts the cost of acting wrongly on top, while the
      stocking fraction puts the cost of running short on top.</Prose>
    <Prose>Two lessons before this one cover this ground from other sides.{' '}
      <a href="/learn/path/full-curriculum/decision-theory-risk-cost-sensitive-decisions?module=math-foundations">Decision
      Theory (Risk &amp; Cost-Sensitive Decisions)</a> gives the same critical fraction under “absolute error
      requests a median; asymmetric error requests a quantile”, with a worked underage and overage order and
      the discrete-quantile subtlety this section
      skips. <a href="/learn/path/full-curriculum/calibration-conformal-prediction?module=classical-ml">Calibration
      &amp; Conformal Prediction</a> defines <strong>pinball loss</strong> by name where it conformalises a
      quantile regressor. Neither teaches the <em>fitting</em> technique itself, and this curriculum has no
      dedicated lesson for it;
      for <a href="https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.QuantileRegressor.html">that,
      scikit-learn's QuantileRegressor</a> is an implementation to read beside those two lessons.</Prose>
    <Prose>This is why “classification for fixed thresholds, regression for changing thresholds” is a heuristic,
      not a theorem. A conditional distribution, calibrated probability or quantile may keep more useful
      information than a hard category. Choose outputs and losses for the actual decisions and information
      available.</Prose>
    <Prose>Core readiness does not require a causal estimator or a quantile proof. The deeper skill is
      recognizing when the target, observed labels and intended action no longer describe the same
      problem.</Prose>

    {/* ============================================================ §9 */}
    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2 id={headingId(headings[8])}>{headings[8]}</H2>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="1. A changed historical snapshot"
      question={`For sensor A, records are (event, available, version, value): (2, 2, 1, 8), (4, 7, 1, 11), `
        + `(2, 5, 2, 9). At cutoff ${practiceTimelineFixture.cutoff} with maximum age `
        + `${practiceTimelineFixture.maximumAge}, which value qualifies? What changes if the event-4 value `
        + `arrives at time 4? What if maximum age becomes ${PRACTICE_TIGHT_AGE}?`}
      hint="Apply entity, event, availability and age conditions before choosing a version.">
      <Prose>With the arrivals as listed, choose {asInput(practiceTimeline.value)}: event 2's correction is known
        by {practiceTimelineFixture.cutoff}, while event 4 is unavailable. Moving its arrival to 4
        makes {asInput(practiceTimelineEarlier.value)} eligible and newest. With maximum age {PRACTICE_TIGHT_AGE},
        event times must be at least {practiceTimelineFixture.cutoff - PRACTICE_TIGHT_AGE}, so
        {' '}{practiceTimelineTight.selected === null && practiceTimelineTightEarlier.selected === null
          ? 'none qualifies in either arrival case'
          : 'the answer depends on the arrival'}. Keep missingness visible rather than inventing a future
        calibration.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="2. A convincing but invalid loan model"
      question="A lender predicts, at approval time, whether a loan will default within twelve months. Its strongest input is the number of collection letters sent on the account. No borrower in the test set appears in training. Explain why the evaluation is still invalid, and write a cutoff, feature rule and label rule that would make it valid.">
      <Prose>Collection letters are sent after payments are missed, so their count is produced by the default
        process itself and does not exist at approval. Disjoint borrowers prevent one kind of contamination, the
        same person on both sides; they do nothing about information from after the cutoff. Set the cutoff at the
        approval decision; allow only application data and bureau or account records in the versions known at that
        moment; and label default within the twelve months after approval, counted only for loans whose twelve
        months, plus any reporting delay, have elapsed. If the goal is instead a collections model for loans
        already in arrears, that is a different task with a different cutoff.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="3. Accuracy, service cost and capacity"
      question={`There are ${supportFixture.requests} support requests, ${supportFixture.urgent} truly urgent. `
        + `Policy A escalates none. Policy B escalates ${supportFixture.policies[1].escalated}: three urgent `
        + `and one ordinary. An unnecessary escalation costs ${supportFixture.unnecessaryCost} units; missing `
        + `an urgent request costs ${supportFixture.missedCost}. Compute accuracy and cost for both. If `
        + `capacity is only ${supportFixture.capacity} escalations, is B feasible as written?`}
      hint="Count errors by type before using a single total.">
      <Prose>A is correct on {policyA.correct}/{policyA.total} with cost {policyA.cost}. B is correct
        on {policyB.correct}/{policyB.total} with cost {policyB.cost}, but
        {policyB.withinCapacity ? ' stays within' : ' exceeds'} capacity {policyB.capacity}. A revised
        rank-and-select rule needs to state which {supportFixture.capacity} are selected; B's four-case
        confusion counts alone do not determine the result. This is an action constraint, not something an
        accuracy number encodes.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="4. A larger calling team on real data"
      question={`A second team can make ${PRACTICE_CAPACITY} calls instead of ${partition.capacity}. Using the saved `
        + `validation probabilities, or rerunning the fixed experiment, compute the candidate's precision and recall at `
        + `capacity ${PRACTICE_CAPACITY}, and compare them with the constant prior at the same capacity. Use the same `
        + `source-row tie rule and keep the model settings fixed.`}
      hint={`The top ${partition.capacity} are a subset of the top ${PRACTICE_CAPACITY} under a fixed ranking, so recall cannot fall. Count positives among the first ${PRACTICE_CAPACITY} after sorting by descending probability, then source-row index.`}>
      <Prose>Sort by descending probability and then source-row index, count positives among the
        first {PRACTICE_CAPACITY}, and divide by {PRACTICE_CAPACITY} for precision and
        by {partition.validationPositives} for recall. The candidate ranking holds {practiceWide.positivesFound} positives
        in its first {PRACTICE_CAPACITY}: precision {round(practiceWide.precision, 6)} and
        recall <Math>{`${practiceWide.positivesFound}/${partition.validationPositives}`}</Math> =
        {' '}{round(practiceWide.recall, 6)}, against {round(procedures.candidate.precisionAt50, 6)} and
        {' '}{round(procedures.candidate.recallAt50, 6)} at capacity {partition.capacity}. Tripling the capacity
        adds only {practiceWide.positivesFound - procedures.candidate.top50Positives} subscriptions, so precision
        falls from {round(procedures.candidate.precisionAt50, 6)} to {round(practiceWide.precision, 6)} while recall
        rises only from {round(procedures.candidate.recallAt50, 3)} to {round(practiceWide.recall, 3)}. The constant prior finds {practicePriorWide.positivesFound} in its
        first {PRACTICE_CAPACITY} by the tie rule alone, so the candidate's advantage narrows as capacity grows.
        Report the capacity you were asked about; do not search over capacities for a favourable one and present
        it as an untouched evaluation.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="5. Write the missing contract"
      question="A colleague says, “Our model detects failed equipment with 97% accuracy on randomly split sensor rows.” List at least five missing definitions, then propose an evaluation for predicting failure of a machine it has never seen within the next day.">
      <Prose>Specify the machine or forecast-origin unit, the failure event and 24-hour window, feature and
        label availability, the population of machines, repeated-measurement grouping, a baseline, meaningful
        costs and metrics, and the split time. Hold out the intended unseen machines and respect prediction
        deadlines and mature labels within each training snapshot. Describe how many independent machines and
        events support the evaluation; thousands of rows need not mean thousands of independent units.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="6. A review threshold for fraud"
      question={`An analyst review of a legitimate transaction wastes ${FRAUD.reviewCost} units of time; letting a fraudulent transaction through unreviewed costs ${FRAUD.missCost}. Correct decisions cost nothing. Compute the probability threshold for reviewing. For a transaction with fraud probability ${shortP(FRAUD.p)}, compare both expected losses and decide. Name a condition that would invalidate this calculation.`}
      hint="Reviewing is the action; its loss comes from the legitimate case. Waiting's loss comes from the fraudulent case.">
      <Prose>The threshold is <Math>{`${FRAUD.reviewCost}/(${FRAUD.reviewCost}+${FRAUD.missCost})`}</Math> = {round(fraudThreshold, 6)}.
        Reviewing costs {FRAUD.reviewCost} × (1 − {shortP(FRAUD.p)}) = {round(fraudLosses.acting, 6)}; not
        reviewing costs {FRAUD.missCost} × {shortP(FRAUD.p)} = {round(fraudLosses.waiting, 6)}. The probability is
        below the threshold, so {fraudLosses.preferred === 'act' ? 'review it' : 'do not review it'} under these
        assumptions. A fixed number of analyst hours, fraudsters changing behaviour once reviews are visible, costs
        that vary with the transaction amount, or probabilities that are not calibrated for this population would
        each require a revised calculation.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="7. A label that is still being recorded"
      question="A subscription service predicts cancellation within 30 days after a plan upgrade. Cancellations reach the data warehouse up to 5 days after they happen. A training snapshot is taken at the end of day 60. Customer X upgraded on day 45 and has no cancellation recorded; customer Y upgraded on day 25 and has none recorded; customer Z upgraded on day 50 and has a cancellation recorded for day 52. Which of the three can be labelled at day 60, and which labels change if the snapshot is taken at the end of day 58 instead?">
      <Prose>Y's window is days 26–55; any cancellation in it would be recorded by day 60, so at day 60 its
        window is complete and Y is a negative. X's window runs to day 75, so X is unresolved. Z is a positive:
        a recorded cancellation inside the window settles it. At a day-58 snapshot, a cancellation by Y on day 54
        or 55 might not have reached the warehouse yet, so Y becomes unresolved too; X stays unresolved and Z stays
        positive. Label maturity here is the window plus the recording delay, not the window alone.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="8. Deeper transfer: two calls, three groups"
      question={`In an invented outreach programme you can contact two of three groups. Probabilities of the desired outcome with and without contact are: ${OUTREACH.map(group => `${group.id} ${shortP(group.withAction)} and ${shortP(group.without)}`).join('; ')}. Which two would a model of “outcome if contacted” choose, which two maximize the outcomes the contact causes, and what data collection would let you estimate the second ranking?`}>
      <Prose>Ranking by probability under contact chooses {byPropensity.join(' and ')}; ranking by increment
        chooses {byIncrement.join(' and ')}, with increments {OUTREACH.map(group => `${group.id} ${shortP(group.withAction - group.without)}`).join(', ')}.
        The first choice causes about {round(sumIncrement(byPropensity), 6)} extra outcomes per contacted pair of
        customers; the second about {round(sumIncrement(byIncrement), 6)}. Group G's high probability is no reason
        to contact it: it does the same either way. To estimate increments, randomize contact within each group,
        or hold out a random uncontacted share, so that both columns are observed for comparable customers.</Prose>
    </Practice></div>

    <Prose>You are ready for the next lesson when you can write a target, unit and cutoff contract; reconstruct
      a changed as-known snapshot; select and interpret a meaningful baseline; identify an actual information
      shortcut; and state what your evaluation does and does not answer.</Prose>

    <Callout title="Where this page's numbers come from">
      <Prose>The dataset served here is <a href={provenance.file}>bank-additional.csv</a>,
        {' '}{provenance.bytes.toLocaleString('en-US')} bytes,
        SHA-256 <Code>{provenance.sha256}</Code>, with
        its <a href={provenance.attribution}>attribution</a> and
        the <a href={provenance.description}>provider's variable description</a>. It is the provider's own
        4,119-row random subset of the full collection, byte for byte as published, retrieved {provenance.retrieved}.
        The {partition.reservedRows} reserved rows are not scored anywhere on this page.</Prose>
      <Prose>Both programs print the output shown with Python {environment.python},
        NumPy {environment.numpy}, pandas {environment.pandas} and scikit-learn {environment['scikit-learn']}.
        The <a href={provenance.program}>calculation program</a> served beside the data writes the per-case
        results the drawings read. With those versions it writes
        the {formulationExamples.calculations.producesBytes.toLocaleString('en-US')}-byte results file exactly; other
        versions record their own version numbers in the file and can differ in the last digit of some stored
        probabilities, without changing any number shown on this page.</Prose>
      <Prose>The calibration history, the signups, parcels and recommendations, the support costs, the fraud and
        loan examples, the outreach and customer groups, the inspected parts and the spare-parts demand are
        constructed teaching examples, evaluated exactly in the browser from stated formulas; no value in them
        comes from the bank records.</Prose>
    </Callout></section>

    <Sources alternatives={<>
      <p>For a short guided route through outcomes, outputs and proxy
        labels, <a href="https://developers.google.com/machine-learning/problem-framing">Google's Introduction
        to ML Problem Framing</a> is an interactive reading course, especially
        {' '}<a href="https://developers.google.com/machine-learning/problem-framing/problem">understanding the
        problem</a> and <a href="https://developers.google.com/machine-learning/problem-framing/ml-framing">framing
        outputs and success</a>. Read it after section 1. Treat its categorical model-choice and
        feature-correlation rules as heuristics, with the qualifications section 4 gives here.</p>
      <p>For executable explanations of the preprocessing and feature-selection
        cases, <a href="https://scikit-learn.org/stable/common_pitfalls.html">scikit-learn's common pitfalls</a> is
        a short article with runnable examples. Read it beside section 6; its example scores are separate from the
        measured study on this page.</p>
    </>}>
      <li><a href="https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html">Pandas
        — <Code>merge_asof</Code></a> — the backward matching, grouping, sorting and tolerance contract to read
        alongside section 3. An event-time key alone does not express a second availability condition.</li>
      <li><a href="https://docs.feast.dev/getting-started/concepts/point-in-time-joins">Feast — point-in-time
        joins</a>, with <a href="https://github.com/feast-dev/feast/pull/6617">pull request 6617</a> on
        created-time filtering — a systems-oriented alternative. Event freshness, known-time filtering and backend
        support are separate concerns.</li>
      <li><a href="https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.QuantileRegressor.html">scikit-learn
        — <Code>QuantileRegressor</Code></a> — the pinball-loss implementation behind section 8's quantile
        connection.</li>
      <li><a href={provenance.record}>UCI — Bank Marketing</a>, {provenance.creator}, DOI
        {' '}<a href={provenance.doi}>{provenance.doi.replace('https://doi.org/', '')}</a>,
        {' '}<a href={provenance.licenseUrl}>{provenance.license}</a>. The provider requests citation of Moro,
        Cortez and Rita, <em>A Data-Driven Approach to Predict the Success of Bank Telemarketing</em>, Decision
        Support Systems (2014).</li>
    </Sources>
  </div>,
};

export default formulationContent;
