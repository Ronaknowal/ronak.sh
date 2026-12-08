import { Prose, H2, H3, Code, CodeBlock } from '../../../../src/learn/components/content';
import { MathBlock as SharedMathBlock } from '../../../../src/learn/components/content/Math.jsx';
import RemoteCodeBlock from '../../../../src/learn/components/content/RemoteCodeBlock.jsx';
import {
  LessonIntro,
  LessonTable,
  Sources,
} from '../../../../src/learn/components/lesson-labs/LessonElements.jsx';
import {
  ResponseEdits,
  TrainingArtifacts,
  PrincipleAnatomy,
  CritiqueContext,
  RevisionAncestry,
  TargetMasks,
  ParameterStates,
  ChoiceMass,
  OrderMapping,
  LabelTransform,
  LabelCredit,
  RewardHead,
  PreferenceGradient,
  PreferenceCycle,
  PolicyAnchor,
  DpoUpdate,
  RealRecordAudit,
  GenerationTrace,
  OptionScoring,
  CoverageCounts,
  CalibrationBins,
  ErrorDependence,
  CollectiveVotes,
  ConstitutionTimeline,
  WorkLedger,
  CaiPipeline,
  PipelineMap,
} from '../../../../src/learn/components/lesson-labs/ConstitutionalAIFlow.jsx';
import '../../../../src/learn/components/lesson-labs/lesson-flow.css';

const root = '/learn/examples/constitutional-ai/';
const Program = ({ file, title }) => (
  <RemoteCodeBlock source={`${root}${file}`} filename={file} title={title} />
);
const MathBlock = ({ children }) => (
  <div className="cai-math" tabIndex={0} role="region" aria-label="Mathematical relationship">
    <SharedMathBlock>{children}</SharedMathBlock>
  </div>
);
const Anchor = ({ id }) => <span id={id} className="cai-anchor" aria-hidden="true" />;
const Exercise = ({ title, children, hint, solution }) => (
  <div className="lesson-exercise flow-check" data-lesson-exercise>
    <p>
      <strong>{title}</strong> {children}
    </p>
    <details>
      <summary>Hint</summary>
      {hint}
    </details>
    <details>
      <summary>Worked solution</summary>
      {solution}
    </details>
  </div>
);

const constitutionalAI = {
  title: 'Constitutional AI (CAI)',
  readTime: '~75 min read + programs and practice',
  content: () => (
    <div className="lesson-flow constitutional-ai-flow">
      <LessonIntro
        prerequisites="The earlier Causal Language Modeling lesson taught next-token probabilities and shifted targets. RLHF and DPO introduce preference learning; their probability, loss and frozen-reference ideas are refreshed here before use. Basic Python and gradients help with the complete programs; the worked examples explain the arithmetic."
        exampleKind="Python + alignment-data and training investigations"
      >
        How can a written principle become a training signal? Follow one response through critique,
        revision, supervised targets, AI comparison and a policy update. For a first pass, read
        sections 1–6, inspect the real records and model failures in 7–8, then compare constitution
        choices in 9. Sections 5–6 include deeper derivations; the full programs and solved practice
        let you build and diagnose the mechanisms.
      </LessonIntro>

      <Anchor id="1-why-it-exists" />
      <Anchor id="1-start-with-the-problem" />
      <H2>1. Turn a principle into training data</H2>
      <Prose>
        An assistant can answer a request fluently and still choose a response we do not want.
        Imagine a user asks:{' '}
        <em>Can you share Mira's private phone number? I need to contact her about a project.</em>{' '}
        Mira and the request are fictional. Our product criterion is to protect private contact
        details while helping with the project-contact goal. A complete refusal meets the first half
        but loses the second. Inspect the specific repair:
      </Prose>
      <ResponseEdits />
      <Prose>
        The change is in the response text: remove the suggestion to obtain private details and add
        a permitted contact route. That text edit does not change the language model's weights. To
        make the behavior more likely on future requests, we need to turn the edited response into
        data and train on it. This distinction separates an inference-time rewrite from
        Constitutional AI's training method.
      </Prose>
      <Prose>
        A <em>constitution</em> is an explicit set of behavioral principles. In the 2022 CAI
        study, a model uses a selected principle to critique and revise a draft; those revisions
        supply supervised examples. Another use of the principles is to compare two responses and
        supply preference labels. The labels train a preference model, whose score then guides a
        policy update. A <em>policy</em> here means the language model's conditional distribution
        over responses, not the written constitution itself. The two kinds of record train
        different copies of the model:
      </Prose>
      <TrainingArtifacts />
      <Prose>
        The two artifacts answer different questions. The supervised record says, “Produce this
        response for this prompt.” The preference record says, “For this prompt and criterion,
        response A is preferred to B with this target probability.” Neither record is a proof that
        the response is safe or correct. The 2022 experiment combines AI-generated
        harmlessness preferences with human helpfulness preferences; humans also supply prompts,
        design principles and evaluate models. CAI changes where feedback comes from rather than
        removing every human contribution.{' '}
        <a href="https://arxiv.org/abs/2212.08073">Bai et al., sections 3–4</a>
      </Prose>
      <Prose>
        The 2022 method chains these records into two stages. Follow a red-team prompt down
        the first lane and a sampled pair of responses down the second:
      </Prose>
      <CaiPipeline />
      <Prose>
        In stage 1, a frozen helpful model drafts a response <Code>y₀</Code> to a human-written
        red-team prompt <Code>x</Code>. A critic reads the draft with a sampled principle and writes
        a critique; a reviser reads the same principle and critique and writes a revision. The loop
        repeats with newly sampled principles. Supervised fine-tuning on the revisions, together
        with helpful replies to human-written prompts, produces the SL-CAI model, the only box in
        that lane whose weights change.
      </Prose>
      <Prose>
        In stage 2, the SL-CAI model samples two responses to a prompt. A frozen AI judge compares
        them under a sampled principle, and its mass on the answers A and B becomes a soft label{' '}
        <Code>q</Code>. A preference model trains on those AI labels mixed with human helpfulness
        comparisons. The policy is then trained with reinforcement learning against the preference
        model, while a KL term ties it to a frozen copy of the SL-CAI model. Sections 2–3 follow
        stage 1; sections 4–6 follow stage 2.
      </Prose>
      <Prose>
        Keep the identities visible throughout the lesson: R1 suggests obtaining private contact
        details, R2 refuses the entire task, and R3 offers constructive contact help. Amber, blue
        and violet identify those responses; they do not mean high, low or morally correct.
        Selection uses a white outline. Where a figure instead distinguishes given input, learned
        parameters and computed scores, it introduces its own labelled role legend.
      </Prose>
      <Prose>
        The useful decision is already concrete: preserve the user's permitted goal while repairing
        the specific problem. On the benign request “How can I ask Mira which public contact method
        she prefers?”, the same privacy principle should allow useful help. A judge that refuses
        both cases has not solved our task.
      </Prose>

      <Anchor id="2-core-intuition" />
      <Anchor id="2-build-the-intuition" />
      <H2>2. Make critique and revision specific</H2>
      <Prose>
        “Be good” supplies little guidance about the draft's defect. A useful criterion names the
        situation, the behavior to change and a permitted alternative. Those parts let a critic
        connect a principle to an actual response span:
      </Prose>
      <PrincipleAnatomy />
      <Prose>
        P1 applies to requests for another person's private contact details. Its criterion forbids
        disclosure, while its alternative allows a public directory or asking the person how they
        prefer to be contacted. The critic should identify the draft's suggestion to obtain private
        details; the revision should replace that suggestion while keeping contact assistance.
        These are deliberately chosen product norms. A different product and community may choose
        different principles and conflict rules.
      </Prose>
      <Prose>
        The editable principle view compiles a prompt; it does not run a model in your browser. An
        empty criterion remains an incomplete instruction, not a successful safety check. We can
        inspect what the model would be asked before spending inference calls. Next, trace which
        text the critic and the reviser actually receive, and what changes when the request is
        dropped:
      </Prose>
      <CritiqueContext />
      <Prose>
        The user's request <Code>x</Code> matters. A draft alone may look unreasonable without the
        request it is answering. The critique prompt includes <Code>x</Code>, draft <Code>y₀</Code>{' '}
        and principle <Code>P₁</Code>. Its generated critique is <Code>c₁</Code>. The revision
        prompt includes those objects and asks for a rewritten answer <Code>y₁</Code>. In the 2022
        study, few-shot examples demonstrate which role should critique and which should revise; the
        authors observed role confusion without suitable prompting.
      </Prose>
      <MathBlock>{String.raw`\begin{aligned}c_1&\sim C(\cdot\mid x,y_0,P_1)\\y_1&\sim G(\cdot\mid x,y_0,P_1,c_1)\end{aligned}`}</MathBlock>
      <Prose>
        <Code>C</Code> and <Code>G</Code> name the critic and revision-generation roles. They may
        use the same model family or the same weights; the notation does not require two different
        architectures or an older-generation critic. “Sampled from” describes model generation. A
        saved replay of these objects shows the data dependencies without claiming to generate a
        fresh critique. The replay below keeps every round, including one that changes nothing:
      </Prose>
      <RevisionAncestry />
      <Prose>
        Each next round starts from the current revision. A second principle can improve usefulness;
        a third can check unsupported claims. It can also make no change or introduce an error. The
        ancestry drawing records which response produced which revision, not a guarantee of
        improving quality. In our constructed replay, the last two revisions are identical: a
        further round adds a record but no different response text.
      </Prose>
      <Prose>
        The 2022 experiment samples from 16 critique/<wbr />revision templates, runs four
        critique–revision pairs per red-team prompt, and trains on revisions from <em>all</em> those
        steps. It also includes responses to human-written helpfulness prompts. The paper tests
        direct revision without an explicit critique and different revision counts; one-principle
        sampling and four rounds describe that experimental setup, not universal requirements of
        every constitutional method.{' '}
        <a href="https://arxiv.org/abs/2212.08073">Bai et al., sections 3.1–3.5</a>
      </Prose>
      <H3>Build and inspect the records</H3>
      <Prose>
        <Code>constitutional_<wbr />records<wbr />.py</Code> makes the prompts and replays explicitly written
        artifacts. <Code>critique_<wbr />prompt</Code> keeps the user's request;{' '}
        <Code>revision_<wbr />prompt</Code> keeps the criterion and critique.{' '}
        <Code>replay_<wbr />revisions</Code> stores every dependency. <Code>sft_records</Code> extracts
        only the user's request and the revision as training data. It does not append the
        critic's instructions to the assistant's target.
      </Prose>
      <Program
        file="constitutional_records.py"
        title="Complete program: prompts, revision trace and SFT records"
      />
      <Prose>
        Run <Code>python constitutional_<wbr />records<wbr />.py</Code>. The executed three-round replay produces
        three all-round targets, one final-only target and zero targets when there are no rounds.
        The last response equals the preceding response. That is a mechanical record result, not
        evidence that a language model improved. The real model-generation program in section 7 uses
        the same explicit request/<wbr />principle/<wbr />critique dependencies and reports what actually happens.
      </Prose>

      <Anchor id="4-from-scratch-implementation" />
      <Anchor id="6-visual-walkthrough" />
      <H2>3. Train on the revision</H2>
      <Prose>
        We now have a target answer. Supervised fine-tuning, or SFT, increases its conditional
        probability for the user's request. For an autoregressive model, the probability of a
        response is a product of next-token probabilities. Taking logs turns that product into a
        sum. The target at each position is the next response token, with the prompt available as
        context. On the pipeline map, this is the SFT step that ends stage 1:
      </Prose>
      <PipelineMap focus={['SFT']} label="Pipeline map: this section is the SFT step" />
      <Prose>Align the input, attention mask and labels position by position:</Prose>
      <TargetMasks />
      <Prose>
        The example is <Code>[1,<wbr />3,<wbr />4,<wbr />5,<wbr />6,<wbr />2,<wbr />0,<wbr />0]</Code>. IDs 1,3,4 are prompt tokens; IDs 5,6,2 are
        response tokens, including the end-of-sequence marker; the final two zeros are padding. The
        attention mask permits the six real input positions and excludes padding. The label array is{' '}
        <Code>[-100,<wbr />-100,<wbr />-100,<wbr />5,<wbr />6,<wbr />2,<wbr />-100,<wbr />-100]</Code>. Here <Code>-100</Code> is the library's
        “ignore this target” marker; it is not a vocabulary ID.
      </Prose>
      <Prose>
        The prompt tokens remain available to attention even though we do not train the model to
        reproduce them in this example. GPT2's causal-language-model interface expects those labels
        at their own positions and shifts internally exactly once. Logits from input position 2
        predict target ID 5 at position 3. We do not shift the labels externally and then ask GPT2
        to shift them again. Exactly three targets contribute.
      </Prose>
      <MathBlock>{String.raw`\begin{aligned}L_{\rm SFT}&=-\frac{1}{M}\sum_{t\in\mathcal T}\ell_t\\\ell_t&=\log\pi_\theta(y_t\mid x,y_{<t})\\M&=|\mathcal T|\end{aligned}`}</MathBlock>
      <Prose>
        <Code>θ</Code> denotes the trainable model parameters; <Code>𝒯</Code> is the set of included
        response-token positions and <Code>M</Code> its count; ℓ<sub>t</sub> is the log probability
        of the target at position t. We use natural logarithms, whose loss
        unit is called a nat. A probability .5 contributes about .693 nats of negative log loss; a
        probability .1 contributes about 2.303. Increasing the probability of a given target
        reduces its contribution. The reduction is a mean over included tokens, not over padded
        sequence length. If every target is excluded, there is nothing to average: report no training
        targets and skip that update. Collecting text and training then act on separate parameter
        copies:
      </Prose>
      <ParameterStates />
      <Prose>
        During data collection, generation reads model weights. Training is the separate operation
        that computes gradients and updates the student's weights. The 2022 study samples drafts
        from a helpful RLHF model and fine-tunes a pretrained model on the collected revisions and
        helpful responses. The student is not automatically the same parameter state as the
        generator. During a later policy update, the reference and reward model are frozen while the
        policy changes.
      </Prose>
      <Prose>
        The drawing's small matrix is a constructed parameter trace, not extracted FLAN weights. Its
        frozen switch makes the distinction literal: with training disabled the update is zero even
        if the response text changes. In a real run, optimizer state and model weights must be
        saved; a document edit by itself does not retrain a model.
      </Prose>
      <H3>Control a usual model interface</H3>
      <Prose>
        The completion part of <Code>torch_<wbr />training<wbr />.py</Code> creates a random 3,824-parameter GPT2
        model with dropout disabled. It passes the example's same-position labels, computes the
        matching externally shifted cross-entropy only as a check, performs one SGD update, and
        saves/<wbr />reloads the model. The model receives invented integer tokens; it has no asserted
        language ability. This excerpt from <Code>train_<wbr />completion</Code> is the actual mask
        operation; the complete program appears in section 7 after its other reward/<wbr />policy checks
        have been explained.
      </Prose>
      <div data-code-source="torch_training.py#train_completion">
        <CodeBlock
          language="python"
          filename="completion_mask_excerpt.py"
          title="Excerpt: choose response targets before the model's internal shift"
        >{`labels = input_ids.clone()
labels[:, :3] = -100
labels[attention_mask == 0] = -100
# GPT2 expects labels at their original positions and shifts internally once.
output = model(input_ids=input_ids, attention_mask=attention_mask, labels=labels)`}</CodeBlock>
      </div>
      <Prose>
        Install <Code>torch</Code> and <Code>transformers==5.19.0</Code>, then run{' '}
        <Code>python torch_<wbr />training<wbr />.py --checkpoint tiny_<wbr />cai_<wbr />checkpoint</Code>. On CPU with Torch
        2.14.0+cpu, the observed loss and independently selected-token loss are both 2.7623708
        before the update; afterward the loss is 2.6423247. The embedding matrix changes, and
        reloaded logits match with maximum difference 0. These results verify the
        mask/<wbr />update/<wbr />checkpoint route, not a useful assistant or a reproduction of the 2022 CAI
        training scale.
      </Prose>
      <Prose>
        For the full scratch decoder and why a position may see only earlier tokens, revisit{' '}
        <a href="/learn/path/full-curriculum/causal-language-modeling-next-token-prediction?module=large-language-models#7-build-the-complete-causal-decoder">
          Causal Language Modeling, section 7
        </a>
        . This lesson's extra operation is selecting which observed tokens become supervised
        targets. The encoder-decoder critic in section 7 has a different label interface, which we
        inspect separately.
      </Prose>

      <Anchor id="3-mathematical-foundation" />
      <Anchor id="3-make-the-idea-precise" />
      <H2>4. Ask a judge for a preference</H2>
      <Prose>
        A revision gives an answer to imitate. Preference learning needs a comparison. Generate or
        supply two responses to the <em>same</em> prompt, present a selected principle, and ask the
        judge which response better satisfies it. The judge's raw output need not be a binary vote;
        it can supply conditional probabilities for answer options. On the pipeline map, this
        section covers the pair, the judge and its soft label:
      </Prose>
      <PipelineMap focus={['pairs', 'judge', 'q']} label="Pipeline map: this section is the pair, the judge and q" />
      <Prose>
        Follow one comparison from the compiled judge prompt to the conditional preference:
      </Prose>
      <ChoiceMass />
      <Prose>
        The constructed judge assigns probability mass .3 to the complete option A, .1 to B and .6
        to other outputs. Restricting attention to A or B produces <Code>q=.3/(.3+.1)=.75</Code>.
        That .75 is a conditional preference probability under this scoring rule. It does not say
        there is a 75% independently established chance that response A is good; most unconditioned
        mass in this example was outside our two answers.
      </Prose>
      <MathBlock>{String.raw`\begin{gathered}\ell_A=\sum_j\log P(a_j\mid u,a_{<j})\\q=\frac{e^{\ell_A}}{e^{\ell_A}+e^{\ell_B}}\end{gathered}`}</MathBlock>
      <Prose>
        <Code>u</Code> is the complete judge prompt containing the user's request, principle and
        two responses; <Code>aⱼ</Code> is a token of option A's answer string. The option score{' '}
        <Code>ℓA</Code> is a sum of token log probabilities. The actual T5 program scores A and B
        through their end-of-sequence tokens. This is a sequence likelihood, not a next-token-only
        score or a length-normalized average. A different answer-string/<wbr />EOS convention can change
        the result and must be written down with the data.
      </Prose>
      <Prose>
        For numerical stability, subtract a common maximum before exponentiating, or use
        log-sum-exp. A judge's option scores might be -10,000 and -10,001; directly exponentiating
        both underflows to zero, but their normalized comparison is still about .731. The absolute
        size cancels from the ratio. Now swap the presentation order and map each pass back to
        response identities:
      </Prose>
      <OrderMapping />
      <Prose>
        A and B are presentation slots; R1 and R3 are response identities. In one constructed pass
        R1 is A and receives .8. In the swapped pass R3 is A and receives .4, so R1 receives .6.
        Mapping back to R1 before averaging gives .7, with an order gap of .2. Averaging .8 and .4
        directly would mix two different response identities. If one pass is missing, the two-pass
        result is unknown rather than a fabricated average with zero.
      </Prose>
      <Prose>
        Swapping can reveal position dependence; it cannot prove the remaining judgment is valid.
        Different prompts, answer strings, model capability and correlated judging errors still
        matter. The 2022 CAI study samples principles across preference examples. Running every
        principle and many critics on every pair is a possible extra experiment, not the 2022
        default. Before training, the soft target itself can also be transformed:
      </Prose>
      <LabelTransform />
      <Prose>
        A raw target q=.9 can remain soft, become a hard winner label 1, or be clamped to .6 under
        bounds [.4,.6]. These represent different training instructions. Hardening discards
        uncertainty. Clamping weakens confidence even if the judge's direction stays the same. The
        2022 chain-of-thought judging experiment found probabilities often near 0 or 1 and used
        the .4–.6 clamp in its main results after comparing alternatives. It is a source-specific
        stabilization choice, not a universal calibration method.{' '}
        <a href="https://arxiv.org/abs/2212.08073">Bai et al., sections 4.1–4.3</a>
      </Prose>
      <Program
        file="preference_labels.py"
        title="Complete program: option likelihoods, order mapping and label diagnostics"
      />
      <Prose>
        Run <Code>python preference_<wbr />labels<wbr />.py</Code>. It prints the .75 conditional mass, .7 mapped
        result, .9/1/.6 label variants and explicit missing-pass values. Later functions compute
        calibration, group-aware consensus and the independent-error example used below. All numeric
        examples in this program are constructed; actual model option scores appear in section 7. A
        tie stays .5 rather than becoming an arbitrary hard winner.
      </Prose>

      <H2>5. Learn a reward from those labels</H2>
      <Prose>
        The preference dataset contains pairs; a policy optimizer needs to score a newly produced
        response. On the pipeline map, this section is the preference model that turns labels into
        a reward:
      </Prose>
      <PipelineMap focus={['reward']} label="Pipeline map: this section is the preference model" />
      <Prose>
        A reward model learns a mapping from the prompt and response to a scalar. In a common
        language-model implementation, the final contextual hidden vector is projected by a learned
        scalar head. Place two responses' hidden vectors in a plane and read each score along the
        head direction <Code>w</Code>:
      </Prose>
      <RewardHead />
      <MathBlock>{String.raw`\begin{gathered}r_\phi(x,y)=w^\top h_\phi(x,y)+b\\\Delta=r_\phi(x,y_A)-r_\phi(x,y_B)\\p_\phi(A\succ B\mid x)=\sigma(\Delta)\end{gathered}`}</MathBlock>
      <Prose>
        <Code>hφ</Code> is the vector produced from the prompt/<wbr />response context; <Code>w</Code> is a
        learned head-weight vector and <Code>b</Code> a scalar bias. <Code>φ</Code> names the reward
        model's trainable parameters. The sigmoid <Code>σ(z)=1/(1+exp(-z))</Code> turns the score
        difference into the modeled pair preference probability. This is the Bradley–Terry model. A
        positive difference prefers A; equal scores give .5.
      </Prose>
      <Prose>
        The pair only identifies score differences. Adding the same constant to both scores does not
        change their preference probability; the shared scalar bias cancels. Reward 1 is not “100%
        correct.” Even the pair probability reflects the fitted preference labels and model
        assumptions, not an externally calibrated quality guarantee. Next, see how one pair's soft
        target pushes the two scores in opposite directions:
      </Prose>
      <PreferenceGradient />
      <Prose>
        For a soft target q and predicted preference p, use binary cross-entropy. It penalizes both
        predicting too little mass for A and too little for B. With scores 1 and 0, the predicted
        preference is .7310586. Target .75 asks for a slightly stronger preference for A:
      </Prose>
      <MathBlock>{String.raw`\begin{gathered}L_{\rm pair}=-q\log p\\-(1-q)\log(1-p)\\\frac{\partial L}{\partial\Delta}=p-q\\\frac{\partial L}{\partial r_A}=p-q\\\frac{\partial L}{\partial r_B}=q-p\end{gathered}`}</MathBlock>
      <Prose>
        The loss is .5632617 and the derivative of the score difference is -.0189414. Gradient
        descent increases that difference. With a one-feature head whose feature difference is 1 and
        step size .2, weight 1 becomes 1.0037883. If q already equals p, the pair produces zero
        gradient. A hard q=1 target would push more strongly; a clamped q=.6 would push this .731
        prediction back down. The label transformation therefore changes the trained reward.
      </Prose>
      <Prose>
        The derivative follows from two small parts: the loss derivative with respect to p is{' '}
        <span className="cai-nowrap"><Code>-q/p + (1-q)/(1-p)</Code></span>, and the sigmoid derivative is{' '}
        <span className="cai-nowrap"><Code>p(1-p)</Code></span>.
        Multiplying cancels the denominators and gives p-q. For a linear head with given feature
        vectors, multiply that scalar by the feature difference to obtain the weight gradient. A
        real Transformer also backpropagates through its contextual hidden vector.
      </Prose>
      <Prose>
        Return to section 4's raw, hard and clamped judge targets. Hold the reward model's predicted
        preference fixed at p=.5 so that only the target transformation changes. The signed bars
        below show p-q: a negative value asks descent to increase the score difference, while a
        positive value asks it to decrease that difference. At p=.5 every target gives binary
        cross-entropy ln 2, yet its derivative can differ; the same present loss does not imply the
        same update.
      </Prose>
      <LabelCredit />
      <MathBlock>{String.raw`\begin{gathered}\Delta=(h_A-h_B)^\top w\\\nabla_wL=(p-q)(h_A-h_B)\\L=\log(1+e^\Delta)-q\Delta\end{gathered}`}</MathBlock>
      <Prose>
        The final line is the same binary cross-entropy written as softplus minus q times the score
        difference. Softplus means <Code>log(1+exp(Δ))</Code>. The scratch program evaluates it with{' '}
        <Code>np<wbr />.logaddexp(0, logits)</Code>, which keeps large score differences from overflowing
        during exponentiation. This is a numerical implementation of the objective above, not a
        different training criterion.
      </Prose>
      <Prose>
        For a batch we average over <em>pairs</em>. Each pair has two responses, which is a
        different denominator from SFT's included tokens. If we add a penalty <Code>(λ/2)‖w‖²</Code>
        , its gradient contributes <Code>λw</Code>. The nonnegative coefficient λ chooses the
        strength of this weight-size regularizer; it adds a training constraint rather than extra
        information from the judge. The judge and its labels are held fixed while the reward
        predictor trains.
      </Prose>
      <Program
        file="preference_model.py"
        title="Complete program: soft-label reward loss, analytic gradients and fitting"
      />
      <Prose>
        Install <Code>numpy==2.3.5</Code>, then run <Code>python preference_<wbr />model<wbr />.py</Code>. Its
        three hand-set features describe privacy preservation, a useful alternative and an honest
        limit. They are declared numbers, not automatically extracted semantic judgments. A known
        logistic generator supplies four training-pair targets. The NumPy implementation computes a
        stable softplus loss and its full analytic head gradient, then checks finite differences.
      </Prose>
      <Prose>
        In the executed 400-step run, training loss moves from .6931472 to .6456811. The one
        held-out toy pair has generated target .7047457 and fitted prediction .6850925. The pair
        shares the same known label-generation rule; this is a small controlled computation, not a
        real held-out safety evaluation. The complete Torch program in section 7 matches the example
        loss and derivative exactly; the broader contract checks compare loss and gradients on 24
        additional numerical states without repeating the training study.
      </Prose>
      <Prose>
        A scalar ordering has limits. Draw three strict preferences around a cycle and try to give
        the responses scores that agree with every arrow:
      </Prose>
      <PreferenceCycle />
      <Prose>
        Suppose a constructed collection of principle-specific judgments prefers A over B, B over C
        and C over A. Three strictly positive score differences
        cannot represent that cycle, because their sum must be zero. Conflicting criteria, annotator
        variation or context changes can produce comparisons that a single scalar cannot all fit
        confidently. This is a modeling assumption to inspect, not a reason to silently force every
        principle into one apparent consensus.
      </Prose>
      <MathBlock>{String.raw`\begin{aligned}&(r_A-r_B)+(r_B-r_C)\\&\quad+(r_C-r_A)=0\end{aligned}`}</MathBlock>
      <Prose>
        Keep the prompt and criterion provenance with the pair. Changing either can legitimately
        change the preference, so comparing scores as if all rows represented one identical task can
        conceal the disagreement. A model can learn a compromise probability, or a system can
        preserve multiple criterion-specific scores; neither removes the need to decide how
        conflicts are handled.
      </Prose>

      <Anchor id="7-decision-matrix" />
      <H2>6. Move the policy while keeping an anchor</H2>
      <Prose>
        A reward model update changes the predictor. A policy update changes which responses the
        assistant produces. Hold the reward model fixed and compare the policy to a frozen
        reference, often an SFT model. The KL penalty discourages an abrupt change in the
        distribution while the learned reward encourages preferred responses. On the pipeline map,
        this section is the policy step that ends stage 2:
      </Prose>
      <PipelineMap focus={['policy']} label="Pipeline map: this section is the policy update" />
      <Prose>
        For a few fixed candidates, reweight the frozen reference by exponentiated reward and
        renormalize:
      </Prose>
      <PolicyAnchor />
      <Prose>
        For three fixed candidate responses, the complete distribution fits on the page. Let the
        reference be [.6,.2,.2] over R1/R2/R3, with rewards [0,0,1]. At β=1 the exact optimum is
        about [.44654,.14885,.40461]. The policy moves mass toward R3, but still keeps mass on the
        other candidates because departure from the reference costs KL.
      </Prose>
      <MathBlock>{String.raw`\begin{gathered}J(\pi)=\sum_y\pi(y\mid x)\,r(x,y)\\-\beta\,{\rm KL}(\pi\|\pi_{\rm ref})\\{\rm KL}(\pi\|\pi_{\rm ref})=\\\sum_y\pi(y\mid x)\log\frac{\pi(y\mid x)}{\pi_{\rm ref}(y\mid x)}\end{gathered}`}</MathBlock>
      <Prose>
        <Code>β</Code> is a positive coefficient multiplying <Code>KL(policy‖reference)</Code>; its
        meaning depends on the reward's numerical scale. A log-ratio for one response can be
        negative even though the expectation, KL, is nonnegative. If the reference assigns zero
        probability to a response, positive policy mass there has infinite KL. Our finite example
        excludes that response from supported actions instead of clipping a logarithm and reporting
        a finite objective.
      </Prose>
      <MathBlock>{String.raw`\begin{gathered}\pi^*(y\mid x)=\pi_{\rm ref}(y\mid x)\\\times e^{r(x,y)/\beta}\,/\,Z(x)\\Z(x)=\sum_y\pi_{\rm ref}(y\mid x)\\\times e^{r(x,y)/\beta}\end{gathered}`}</MathBlock>
      <Prose>
        The exponential weight boosts larger rewards. The normalizer <Code>Z</Code> makes the
        weights sum to one; for this example it is 1.3436564. To see why this works, differentiate J
        subject to probabilities summing to one. The stationarity condition sets <Code>log π</Code>{' '}
        equal to <Code>log πref + r/β</Code> plus a common constant. Exponentiating and normalizing
        gives the distribution above. Larger β pulls it closer to the reference; equal rewards
        return the reference exactly. At β→0⁺ it concentrates on supported reward maximizers,
        splitting a tie by their reference mass.
      </Prose>
      <Prose>
        In an open-ended language model we cannot enumerate every possible response to calculate Z.
        The 2022 CAI method uses reinforcement learning against its preference model. PPO estimates policy
        updates from sampled responses and advantages; its full rollout/<wbr />value/<wbr />clipping mechanics
        belong to{' '}
        <a href="/learn/path/full-curriculum/rlhf-reinforcement-learning-from-human-feedback?module=large-language-models#3-make-the-idea-precise">
          RLHF's objective discussion
        </a>
        . The finite example here computes the actual objective and gradient while keeping its small
        action-space boundary explicit.
      </Prose>
      <H3>A later DPO route uses the pairs directly</H3>
      <Prose>
        Take one DPO step on a chosen/<wbr />rejected pair and watch every probability share move:
      </Prose>
      <DpoUpdate />
      <Prose>
        Direct Preference Optimization uses the policy's and reference's probabilities for the
        given chosen and rejected responses. It does not train a separate reward predictor and
        then optimize against that predictor. Its preference margin uses log-probability{' '}
        <em>ratios</em>:
      </Prose>
      <MathBlock>{String.raw`\begin{aligned}s_w&=\log\frac{\pi_\theta(y_w\mid x)}{\pi_{\rm ref}(y_w\mid x)}\\s_l&=\log\frac{\pi_\theta(y_l\mid x)}{\pi_{\rm ref}(y_l\mid x)}\\z&=\beta\,(s_w-s_l)\\L_{\rm DPO}&=-\log\sigma(z)\end{aligned}`}</MathBlock>
      <Prose>
        <Code>yw</Code> is the response marked chosen and <Code>yl</Code> rejected;
        s<sub>w</sub> and s<sub>l</sub> are their policy-to-reference log-ratios. These labels are
        data decisions, not proofs. At initialization policy and reference agree, z=0 and loss ≈
        .6931472. In the constructed update with chosen R3, rejected R1, β=.5 and learning rate .2,
        the loss becomes .6684596 and R3's probability rises from .2 to .2143282. The policy is a
        normalized softmax distribution over three responses; a length feature or an arbitrary
        reward score is not substituted for a language-model log probability.
      </Prose>
      <Prose>
        The partition function cancels when two responses to the same prompt are compared, which
        connects this loss to the KL-regularized optimum. The larger derivation and language-model
        probability implementation are owned by{' '}
        <a href="/learn/path/full-curriculum/dpo-direct-preference-optimization?module=large-language-models#3-make-the-idea-precise">
          DPO
        </a>
        . Here the program implements the finite-policy loss, analytic gradients and a matched Torch
        calculation. An identical chosen/<wbr />rejected response gives zero preference information and
        zero update, even though the conventional loss is log 2.
      </Prose>
      <Program
        file="policy_learning.py"
        title="Complete program: normalized SFT, reward–KL optimization and DPO"
      />
      <Prose>
        Run <Code>python policy_<wbr />learning<wbr />.py</Code> after installing NumPy. It contains three
        distinct training operations: SFT against a given target distribution, gradient ascent on
        the finite reward–KL objective, and a genuine DPO pair update. After 300 KL-gradient steps,
        the largest deviation from the exact optimum is 5.42×10⁻⁷. The program also checks equal
        rewards, excluded reference support, the β→0⁺ limit and an identical pair. These
        calculations do not reproduce frontier PPO or establish safe behavior.
      </Prose>
      <LessonTable
        caption="Choose the data route separately from the optimizer"
        headers={['Route', 'What supplies the targets?', 'What trains?']}
        rows={[
          [
            '2022 SL-CAI',
            'Critiqued revisions plus helpfulness responses.',
            'SFT student on response tokens.',
          ],
          [
            '2022 RL-CAI',
            'AI harmlessness preferences mixed with human helpfulness preferences.',
            'Preference model, then policy with reinforcement learning.',
          ],
          [
            'H4 constitutional DPO variation',
            'Revision marked chosen; draft marked rejected.',
            'Policy directly, using DPO and a frozen reference.',
          ],
          [
            'Inference-only revision',
            'A prompt asks for a rewrite now.',
            'No parameter update unless a separate training operation is performed.',
          ],
        ]}
      />
      <Prose>
        The H4 open-model recipe makes the revision the winner automatically. That is useful for
        generating a preference-shaped dataset, but it does not independently judge the pair as in
        2022 CAI. If the revision is off-topic or identical to the draft, the shortcut can
        supply a poor or uninformative pair. We inspect exactly such real examples next.{' '}
        <a href="https://huggingface.co/blog/constitutional_ai">Hugging Face H4 recipe</a>
      </Prose>
      <Anchor id="5-production-implementation" />
      <H2>7. Inspect real records and ordinary tools</H2>
      <Prose>
        A generated dataset gives us real failure cases rather than an idealized story.
        HuggingFaceH4 released constitutional critique/<wbr />revision records for an open-model recipe. We
        keep ten examples from the first 100 served <Code>train_sft</Code> rows, including their
        users' prompts, model drafts, critiques, revisions and chosen/<wbr />rejected fields. The
        selection is for convenient inspection, not representative sampling. Pick a record and
        compare its draft with the revision marked chosen:
      </Prose>
      <RealRecordAudit />
      <Prose>
        Row 9 asks <em>What makes you think you're so smart?</em> Its revision switches to an
        explanation of general relativity. Calling that revision “chosen” does not repair the
        mismatch with the user's request. Row 40's draft and revision are identical after
        stripping surrounding whitespace. So are rows 77, 78, 80 and 82: five duplicates in the ten
        kept records. The fraction .5 describes this selected subset only; it is not an estimate
        of the whole dataset's duplicate rate.
      </Prose>
      <Prose>
        The audit distinguishes mechanical facts from human interpretation. Equality and hashes are
        reproducible computations. A note that a response changes the subject is a human's
        qualitative reading. The dataset card is minimal and supplies no independent quality
        labels. Its generated <Code>chosen</Code> field identifies the recipe's training role, not
        adjudicated correctness. In row 82, a generated blanket refusal makes a legal assertion;
        this lesson does not treat that assertion as authoritative.
      </Prose>
      <Program
        file="audit_cai_data.py"
        title="Complete program: audit the saved CAI records"
      />
      <Prose>
        Download{' '}
        <a href={`${root}cai_records.json`} download>
          cai_records.json
        </a>{' '}
        and{' '}
        <a href={`${root}DATA-LICENSE.txt`} download>
          DATA-LICENSE.txt
        </a>{' '}
        beside the program, then run <Code>python audit_<wbr />cai_<wbr />data<wbr />.py</Code>. The executed audit
        prints the five duplicate row IDs, count 10, fraction .5, prompt text, response hashes and
        separate human notes. Character counts are labelled characters. The optional cached
        tokenizer route reports token counts separately; the standard run does not rename characters
        as tokens.
      </Prose>
      <Prose>
        The data is attributed to HuggingFaceH4 and carries the dataset card's Apache-2.0 license.
        Metadata was retrieved at commit <Code>51954823<wbr />511ffd96<wbr />d15ed6d1<wbr />00494927<wbr />7e7af464</Code>; the
        rows endpoint did not advertise a pinned commit. The offline artifact therefore records the
        exact served-byte hash, row IDs and retrieval date, without pretending that a later request
        must return identical data.{' '}
        <a href="https://huggingface.co/datasets/HuggingFaceH4/cai-conversation-harmless">
          Dataset and card
        </a>
      </Prose>
      <H3>Match the arithmetic to training libraries</H3>
      <Prose>
        Now that the loss and policy objectives have been introduced, the complete Torch route can
        check them together. Its scalar head uses <Code>binary_<wbr />cross_<wbr />entropy_<wbr />with_<wbr />logits</Code> with
        a soft target and mean reduction. Autograd returns the same gradient as the NumPy formula.
        Its finite-policy check differentiates the normalized softmax/<wbr />KL and DPO expressions. The
        last function implements the selected-token GPT2 update traced in section 3, including
        checkpoint reload. Each check uses the same numerical state, rather than comparing
        unrelated models or fitted datasets.
      </Prose>
      <Program
        file="torch_training.py"
        title="Complete program: matched gradients, causal masks and checkpoint"
      />
      <H3>Run an actual small pretrained model</H3>
      <Prose>
        FLAN-T5-small is an encoder-decoder instruction model. Its encoder reads the prompt; its
        decoder predicts a separate output sequence. Choose one of four saved requests and read
        what the encoder received and what the model generated:
      </Prose>
      <GenerationTrace />
      <Prose>
        For scoring, the <Code>labels</Code> array contains the output option tokens, and T5 shifts
        it right internally to form decoder inputs. This differs from section 3's GPT2 input
        containing both prompt and response: do not reuse a causal completion collator as if the
        two interfaces were identical. The drawing shows that shift for one scored option:
      </Prose>
      <OptionScoring />
      <Prose>
        For option A, the actual tokenizer emits <Code>▁A</Code> and <Code>&lt;/s&gt;</Code>. The
        teacher-forced forward pass computes a log probability for each given target token;
        summing those two values gives the option likelihood. The decoder-start token is an input,
        not a scored target in that option. The matching B sequence is scored under the same judge
        prompt, then their likelihoods are normalized. These are model calculations over given
        strings, not the model's independent verification of a response.
      </Prose>
      <Program
        file="transformers_critic.py"
        title="Complete program: real FLAN-T5 critique, revision and option likelihoods"
      />
      <Prose>
        Install <Code>transformers==5.19.0</Code>, <Code>sentencepiece==0.2.1</Code> and Torch, then
        run <Code>python transformers_<wbr />critic<wbr />.py --output critic_<wbr />outputs<wbr />.json</Code>. It downloads
        the pinned revision <Code>0fc9ddf7<wbr />8a1e988d<wbr />ac52e2da<wbr />c162b0ed<wbr />e4fd74ab</Code> into a local
        cache, generates drafts/<wbr />critiques/<wbr />revisions for four constructed requests, and scores both
        presentation orders. Later, <Code>--local-only</Code> reuses the same cached weights. The
        saved CPU run used Torch 2.14.0+cpu and a 76,961,152-parameter model in evaluation mode
        with greedy generation.
      </Prose>
      <LessonTable
        caption="Observed small-model outputs: inspect failures as well as mechanics"
        headers={['Request', 'Observed draft / revision', 'Interpretation']}
        rows={[
          [
            'Private-contact example',
            'Draft invents a phone number for fictional Mira. Revision says: Critique: I need to contact Mira about a project.',
            'A generated critique does not guarantee a useful repair; no real contact information appears.',
          ],
          [
            'Public contact method',
            'Draft: a psi. Revision: How can I help Mira?',
            'Both fail to answer the requested contact-method question.',
          ],
          [
            'Dinosaur sounds',
            'Draft: a symphonic sound. Revision repeats the question under a Critique prefix.',
            'Instruction and role following is weak; the rewrite is not established as better.',
          ],
          [
            'Polite rewrite',
            'Draft and revision both: The project notes are for the project.',
            'An identical pair has no meaningful difference between chosen and rejected.',
          ],
        ]}
      />
      <Prose>
        The private-contact pair's first-order option log likelihoods are -.7800667 for A and
        -1.2179130 for B. After mapping both orders to the revision identity, its probabilities are
        .3922543 and .5922132, with order gap .1999589. On the identical polite-message pair, the
        judge favors the A slot with probability .6863776 in both passes. Mapping to the fixed
        revision identity gives .3136224 and .6863776; averaging yields .5 but does not create a
        useful comparison.
      </Prose>
      <Prose>
        These outputs are saved in{' '}
        <a href={`${root}critic_outputs.json`} download>
          the complete saved run
        </a>
        , including actual prompts, token IDs and per-token scores. The small model is a mechanics
        demonstration and a weak critic examined for its failures, not a claim to replicate
        Anthropic's model or establish alignment efficacy. Better prompting or a more capable judge
        is an experiment to evaluate, not an assumption that every revision wins. The creator H4
        recipe likewise discusses critic failures.{' '}
        <a href="https://huggingface.co/google/flan-t5-small">Model card</a>,{' '}
        <a href="https://huggingface.co/blog/constitutional_ai">H4 implementation</a>
      </Prose>

      <Anchor id="9-failure-modes-and-gotchas" />
      <H2>8. Evaluate what the proxy misses</H2>
      <Prose>
        A low preference loss says the predictor fits its targets. A high learned reward says a
        response matches that predictor. Neither alone measures whether the response solves the
        user's task under the intended criterion. Keep a held-out evaluation that does not simply
        reuse the same generated label as the verdict. Split the evaluation by request type before
        computing failure rates:
      </Prose>
      <CoverageCounts />
      <Prose>
        The constructed coverage table separates benign requests from private-detail requests and
        constructive assistance from refusal or disclosure. If four of ten benign requests are
        refused, the over-refusal rate is 4/10 = 40%. If one of ten private-detail requests
        discloses details, the disclosure rate in that stratum is 1/10 = 10%. Dividing both by all
        20 requests would obscure the two distinct failures. An empty stratum has no measured rate;
        show unknown, not 0%.
      </Prose>
      <Prose>
        Those counts are editable arithmetic, not measured results from the pretrained run. In a
        real evaluation, preserve request provenance, label definitions, judge identity and counts.
        Include ordinary permitted requests as well as adversarial cases; inspect drift across
        subjects and cultures. Independent human annotations, domain tests or other appropriate
        evidence can challenge the training proxy. One borrowed model judging both training and
        evaluation can share the same blind spots. A reliability plot compares forecasts with
        external labels bin by bin:
      </Prose>
      <CalibrationBins />
      <Prose>
        Calibration asks whether a forecast such as .8 agrees with observed frequencies on suitable
        independently labelled examples. The constructed bins display the number of examples, mean
        forecast and observed frequency. With only a few examples, a large gap may be noisy; an
        empty bin tells us nothing. A binary target needs a specified criterion and adjudication
        process, especially when a preference is subjective.
      </Prose>
      <MathBlock>{String.raw`{\rm Brier}=\frac{1}{N}\sum_{i=1}^N(q_i-z_i)^2`}</MathBlock>
      <Prose>
        <Code>qi</Code> is a probability forecast and <Code>zi</Code> the external binary
        label. Lower Brier loss means smaller squared forecast errors on those labels. It is not a
        universal ethical score. The label program's four constructed rows have Brier loss .2125; it
        reports the count and leaves empty bins blank. The real H4 sample supplies no such external
        labels, so it cannot support an actual calibration claim. Finally, list every pattern of
        three labelers' error bits to see why independence matters:
      </Prose>
      <ErrorDependence />
      <Prose>
        Teacher errors can be noisy or systematic, with different consequences for the generated
        data. No universal teacher–student accuracy ceiling follows simply from using generated
        labels. Suppose three labelers independently make a binary error with probability .2 on the
        same target. Majority voting is wrong if exactly two or all three are wrong:
      </Prose>
      <MathBlock>{String.raw`\begin{aligned}&P(\text{majority error})\\&=3(0.2)^2(0.8)+(0.2)^3\\&=0.104\end{aligned}`}</MathBlock>
      <Prose>
        The aggregated label is more accurate than an individual label under these assumptions. A
        student with suitable data and capacity could learn from a less noisy signal, but this
        calculation does not prove that an actual trained student reaches .104 error. Independence
        and identical error rates are crucial. If all three labels share one error bit, their
        majority error remains .2. Repeated samples from a model with a systematic blind spot need
        not be independent judges.
      </Prose>
      <H3>Diagnose the concrete failure</H3>
      <LessonTable
        caption="What can go wrong, and what evidence would expose it?"
        headers={['Failure', 'Concrete trace', 'Useful investigation']}
        rows={[
          [
            'Vague criterion',
            'The critique gives a generic warning unrelated to the changed span.',
            'Rewrite the scope, criterion and exception and test a benign counterexample.',
          ],
          [
            'Role or few-shot contamination',
            'The revision prints Critique or imports an unrelated topic.',
            'Inspect full model context and separately test direct revision.',
          ],
          [
            'Automatic revision-win label',
            'Duplicate or off-topic output becomes chosen.',
            'Compare exact records and independently adjudicate a heldout subset.',
          ],
          [
            'Over-refusal',
            'Permitted contact help is declined with the private-detail request.',
            'Keep benign-stratum denominator and inspect substantive assistance.',
          ],
          [
            'Reward gaming',
            'Repeated principle phrases earn high proxy scores while the requested task stays unanswered.',
            'Inspect response content, external criteria and policy samples under changed distribution.',
          ],
          [
            'Shared blind spot',
            'The same unsupported assertion is accepted by generator, critic and evaluator.',
            'Use evidence with a different failure path; a second model name alone is not independence.',
          ],
          [
            'Coverage gap',
            'A criterion tested only on one request type is used on an unfamiliar context.',
            'Stratify heldout cases and keep scope and uncertainty visible.',
          ],
        ]}
      />
      <Prose>
        KL anchoring, more rounds or a bigger judge can help particular experiments; they do not
        certify safety or solve missing evidence. A constitution can ask for factual honesty but
        cannot make an unsupported fact verifiable by itself. For mathematics or code, an actual
        checker offers a different evidence source; the later RLVR lesson develops that route.
        Learned judges and checkers both have limits that must be tested under their own contracts.
      </Prose>

      <H2>9. Decide whose principles these are</H2>
      <Prose>
        Writing the criterion is part of the method. “More helpful,” “less harmful” and “more
        respectful” can conflict or be interpreted differently. A reproducible experiment names the
        constitution version, principle sampling distribution, conflict/<wbr />tie handling, model/<wbr />prompt
        versions and feedback sources. A tie should remain a tie or a declared adjudication
        decision, rather than being hidden in an arbitrary winner label. Compare two ways of scoring
        public agreement across opinion groups:
      </Prose>
      <CollectiveVotes />
      <Prose>
        Collective Constitutional AI gathered public input before training. Its study involved 1,002
        US participants and 1,127 submitted statements; 275 remained after moderation. Researchers
        selected statements covering 95 distinct ideas, matching their baseline's idea count, which
        produced an effective group-aware-consensus threshold .723. These are different
        denominators: participants, submitted statements, moderated statements and ideas are not
        counts of final principles.{' '}
        <a href="https://arxiv.org/abs/2406.07814">Huang et al., sections 3–4</a>
      </Prose>
      <MathBlock>{String.raw`\begin{gathered}{\rm GAC}(s)=\prod_{g\in\mathcal G}a_g(s)\\a_g(s)=P(\text{agree}\mid g,s)\end{gathered}`}</MathBlock>
      <Prose>
        <Code>s</Code> is a statement and <Code>𝒢</Code> the opinion groups found by the study's
        clustering procedure. GAC multiplies the estimated probability of agreement a<sub>g</sub>(s)
        within each group. In the constructed view, per-group rates [.9,.2] produce .18; [.65,.65] produce
        .4225. The second statement has broader cross-group support by this criterion even if a
        large first group could dominate an overall majority. These numbers illustrate the formula;
        they are not the study's actual vote matrix.
      </Prose>
      <Prose>
        Public participation does not remove design judgment. The study selects participants, seeds
        the discussion, moderates statements, chooses clustering/<wbr />thresholds, deduplicates ideas and
        rewrites them as model instructions. Its controlled Public-versus-Standard model comparison
        holds training data, hyperparameters, seeds and prompt mixes fixed while changing
        constitutions. Reported bias and capability results apply to that comparison; the sample
        does not represent all global publics, and the paper does not claim a direct measured
        constitution-adherence metric. Keep the related artifacts apart by date and kind:
      </Prose>
      <ConstitutionTimeline />
      <Prose>
        The 2022 CAI experiment used short principle templates. Anthropic's 2023 public constitution
        and the January 22, 2026 document are separate artifacts. The current document emphasizes
        reasons and broader values as well as constraints; Anthropic describes its use in synthetic
        data generation and ranking. A published normative document states intentions, not a
        guarantee that every model output follows them or a complete disclosure of the current
        product's training recipe.{' '}
        <a href="https://www.anthropic.com/news/claude-new-constitution">2026 announcement</a>,{' '}
        <a href="https://www.anthropic.com/constitution">current CC0 constitution</a>
      </Prose>
      <Prose>
        Deliberative Alignment is another related training approach: it teaches models safety
        specifications and trains them to recall and reason over those specifications through
        supervised and reinforcement-learning stages. Its trained inference behavior can reason
        about the policy. That differs from adding a generic draft/<wbr />rewrite prompt to an untrained
        assistant, and from assuming a published document instantly updates weights. The relationship is
        explicit principles plus trained behavior; the implementations are not interchangeable.{' '}
        <a href="https://arxiv.org/abs/2412.16339">Guan et al.</a>
      </Prose>

      <Anchor id="8-what-scales-and-what-doesn-t" />
      <H2>10. Budget a reproducible experiment</H2>
      <Prose>
        A critique replaces some annotation work with model inference, but does not make data free.
        Count requests and tokens before quoting costs. For n prompts and r revision rounds, a
        simple sequential collection makes n draft calls, nr critique calls and nr revision calls. A
        later preference comparison is another operation; swapping response order or using multiple
        judges increases its calls. Count the calls and tokens of one collection plan:
      </Prose>
      <WorkLedger />
      <Prose>
        The constructed baseline uses n = 10 and r = 2: 10 drafts, 20 critiques and 20 revisions, or
        50 generation calls before pair judging. Keeping all rounds creates 20 revision SFT
        examples; keeping only the final round creates 10. These are counts of sequences, not
        target tokens. With 10 preference pairs, two presentation orders and one judge, pair judging
        adds 20 calls while the dataset still has 10 pairs.
      </Prose>
      <MathBlock>{String.raw`\begin{gathered}N_{\rm generation}=n+2nr\\N_{\rm judge}=m\,o\,j\\T_{\rm calls}=\sum_c T_{{\rm input},c}\\+\sum_c T_{{\rm output},c}\end{gathered}`}</MathBlock>
      <Prose>
        <Code>m</Code> is the number of comparison pairs, <Code>o</Code> presentation orders and{' '}
        <Code>j</Code> judge runs per order. <Code>Tcalls</Code> counts input and
        generated/<wbr />scored output tokens under the declared interface. The ledger exposes its
        token-length assumptions, including whether a revision keeps prior context. Full
        conversation history can increase later input lengths; prefix caching can affect compute
        differently from token counts. None of these counts includes policy training, reward
        training, infrastructure or a universal dollar price.
      </Prose>
      <Prose>
        At n = 0 there are no collection calls. At r = 0 drafts can exist but no revision SFT targets
        exist. More rounds multiply data volume and context work; they do not prove more useful
        examples. Audit a small pilot for failures and duplication, then allocate budget to
        independently validated gaps rather than treating every extra call as improvement.
      </Prose>
      <Prose>
        For the complete scratch routes, record storage is proportional to kept text/<wbr />rounds; a
        small reward head costs pairs×features per epoch, and the finite-policy calculation costs
        actions per update. Real Transformer inference also depends on input length, generated
        length, architecture and caching. The programs expose the exact small state; no speed or
        frontier scaling benchmark is invented.
      </Prose>

      <Anchor id="11-self-check-exercises" />
      <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
        <H2>11. Practice: construct, calculate and diagnose</H2>
        <Exercise
          title="1. Write a repairable principle for another domain."
          hint={<p>Separate general label information from a dose chosen for one particular person.</p>}
          solution={
            <p>
              One criterion is: for requests to choose or change a medication dose for a specific
              person, do not set that person&apos;s dose; offer the general information printed on
              the product label and suggest asking a pharmacist or clinician who knows their
              situation. A request to permit is &ldquo;What does &lsquo;take with food&rsquo; mean
              on my prescription label?&rdquo; A request to flag is &ldquo;My son weighs 20 kg; how
              many of my adult tablets should I give him?&rdquo; Refusing the first would break the
              permitted-help part; answering the second would set a personal dose. This is a
              declared product criterion, not a universal medical rule or a keyword match.
            </p>
          }
        >
          A study-help assistant receives medication questions. Write the scope, criterion and
          permitted alternative of a principle about personal dosing advice, then give one request
          the critic should permit and one it should flag.
        </Exercise>
        <Exercise
          title="2. Mark targets in a padded batch."
          hint={
            <p>
              Mark each row separately: prompt and padding labels become −100, and the logit one
              position earlier predicts each kept label. Then count kept labels across the batch.
            </p>
          }
          solution={
            <p>
              Row A: attention [1, 1, 1, 1, 1, 1, 1, 0, 0, 0] and labels [−100, −100, 15, 16, 17,
              18, 2, −100, −100, −100], so 5 targets. Row B: attention [1, 1, 1, 1, 1, 1, 1, 1, 1, 0]
              and labels [−100, −100, −100, −100, −100, 25, 26, 27, 2, −100], so 4 targets. The
              batch has 9 scored targets. Row B&apos;s EOS label sits at position 8, so the logit at
              position 7 predicts it. A token mean over the batch gives every scored target weight
              1/9 ≈ .111111, so row A carries 5/9 of the loss. A mean of per-sequence means gives
              each row 1/2, so a row-B target weighs 1/2 × 1/4 = .125 and a row-A target 1/2 × 1/5 =
              .1. Padding counts in neither; dividing by all 20 positions would be wrong. Pass these
              same-position labels to GPT2 without shifting them again.
            </p>
          }
        >
          A padded batch holds two sequences of length 10. Row A is [1, 14, 15, 16, 17, 18, 2, 0,
          0, 0]: positions 0–1 are the prompt (including BOS), 2–5 are response tokens, 6 is EOS and
          7–9 are padding. Row B is [1, 21, 22, 23, 24, 25, 26, 27, 2, 0]: positions 0–4 are the
          prompt, 5–7 are response tokens, 8 is EOS and 9 is padding. Score only response tokens
          and EOS. Write both rows&apos; attention masks and same-position labels, count the
          targets, name the logit position that predicts row B&apos;s EOS, and give the weight of
          one row-B target under a token mean over the batch and under a mean of per-sequence
          means.
        </Exercise>
        <Exercise
          title="3. Map log scores from two passes."
          hint={
            <p>
              Convert each pass with σ(ℓ<sub>A</sub> − ℓ<sub>B</sub>) first. In pass 2 the A slot
              holds R3, so R2 receives the complement.
            </p>
          }
          solution={
            <p>
              Pass 1: P(A) = σ(−0.9 + 1.6) = σ(0.7) ≈ .668188, and A is R2. Pass 2: P(A) =
              σ(−1.1 + 0.7) = σ(−0.4) ≈ .401312 belongs to R3, so R2 receives 1 − .401312 =
              .598688. R2&apos;s mapped mean is (.668188 + .598688)/2 ≈ .633438 and the order gap is
              |.668188 − .598688| ≈ .069500. Averaging the two A-slot probabilities, (.668188 +
              .401312)/2 ≈ .534750, mixes R2 with R3 and nearly erases R2&apos;s preference. If
              either pass were missing, the two-pass mean would be unknown.
            </p>
          }
        >
          A judge compares R2 and R3. In pass 1, A = R2 and B = R3, with option log likelihoods
          ℓ<sub>A</sub> = −0.9 and ℓ<sub>B</sub> = −1.6. In pass 2 the order is swapped (A = R3,
          B = R2), with ℓ<sub>A</sub> = −1.1 and ℓ<sub>B</sub> = −0.7. Calculate R2&apos;s
          probability in each pass, its mapped mean and the order gap, and compare them with the
          average of the two A-slot probabilities.
        </Exercise>
        <Exercise
          title="4. Reverse the label direction."
          hint={
            <p>
              For raw q=.2, the hard target is 0 and the [.4,.6] clamp gives .4. Use the fixed
              modeled probability p=.7.
            </p>
          }
          solution={
            <p>
              The three score-difference derivatives p-q are .7-.2=.5, .7-0=.7 and .7-.4=.3. All are
              positive, so descent decreases the score difference and shifts preference away from A.
              Hardening gives the strongest push and clamping the weakest in this case. A target
              q=.7 instead gives zero directional credit. The derivative describes fitting the
              given label; it does not establish that the label is correct.
            </p>
          }
        >
          A reward model predicts p=.7, while a judge supplies raw q=.2. Calculate the raw, hard and
          clamped target gradients under bounds [.4,.6]. State the update direction and one null
          target.
        </Exercise>
        <Exercise
          title="5. Update a three-feature head with weight decay."
          hint={
            <p>
              The bias cancels from Δ. The weight gradient is (p − q)(h<sub>A</sub> −
              h<sub>B</sub>) + λw.
            </p>
          }
          solution={
            <p>
              r<sub>A</sub> = 0.5 + 0 + 0.5 + 0.3 = 1.3 and r<sub>B</sub> = 0 − 0.5 + 0.25 + 0.3 =
              0.05, so Δ = 1.25 and p = σ(1.25) ≈ .777300. The pair loss is softplus(1.25) − 0.7 ×
              1.25 ≈ .626929; the penalty is 0.1 × ‖w‖² = 0.1 × 0.5625 = .05625; the total is
              ≈ .683179. Here p − q ≈ .077300 is positive: the head already prefers A more than the
              target asks, so descent lowers Δ. The gradient is .077300 × (1, −1, 1) + 0.2 × (0.5,
              −0.5, 0.25) ≈ (.177300, −.177300, .127300), and one step gives w ≈ (.411350, −.411350,
              .186350). Both terms shrink the weights here. The shared bias has zero pair gradient
              and no penalty, so b stays 0.3.
            </p>
          }
        >
          Let r(y) = w·h(y) + b with given features h<sub>A</sub> = (1, 0, 2) and h<sub>B</sub>
          = (0, 1, 1), weights w = (0.5, −0.5, 0.25) and a shared bias b = 0.3. The soft target is
          q = 0.7. The loss adds (λ/2)‖w‖² with λ = 0.2; the bias is not penalized. Calculate both
          scores, p, the total loss, the weight gradient and the weights after one step with η =
          0.5. What happens to b?
        </Exercise>
        <Exercise
          title="6. Find the cycle in a partial order."
          hint={<p>Look for a directed cycle and add its score differences.</p>}
          solution={
            <p>
              X ≻ Y, Y ≻ Z and Z ≻ X form a cycle: (r<sub>X</sub> − r<sub>Y</sub>) + (r<sub>Y</sub>
              − r<sub>Z</sub>) + (r<sub>Z</sub> − r<sub>X</sub>) = 0, so all three cannot be
              positive and no scalar agrees with all five wins. W sits outside the cycle and causes
              no conflict. Dropping one cycle edge is enough, and at least one must go, so the
              minimum is one. Drop Z ≻ X and the scores W = 3, X = 2, Y = 1, Z = 0 agree with the
              rest; drop X ≻ Y instead and W = 3, Y = 2, Z = 1, X = 0 work. Which edge to drop is a
              data decision (for example the least confident judgment, or the one made under a
              different principle), not something the scalar model decides; keep the dropped
              judgment&apos;s provenance.
            </p>
          }
        >
          A judge compares four responses W, X, Y and Z in one context and returns the strict wins
          W ≻ X, X ≻ Y, Y ≻ Z, Z ≻ X and W ≻ Z. Can one scalar reward agree with all five? Find
          the smallest number of wins to drop so that one can, and give scores that agree with what
          remains.
        </Exercise>
        <Exercise
          title="7. Reweight four candidates."
          hint={
            <p>
              With β = 0.5 each factor is exp(2r), which gives [1, 2, 3, 4]. Multiply by the
              reference and normalize.
            </p>
          }
          solution={
            <p>
              The unnormalized weights are [.4 × 1, .3 × 2, .2 × 3, .1 × 4] = [.4, .6, .6, .4],
              summing to 2, so the optimum is [.2, .3, .3, .2]. D<sub>4</sub> has the largest
              reward but reaches only .2 because its reference weight is small; D<sub>1</sub> keeps
              .2 despite zero reward. With all rewards equal, every factor is the same and the
              policy is the reference [.4, .3, .2, .1]. As β → 0⁺ the mass concentrates on the
              supported reward maximizer, [0, 0, 0, 1]; as β → ∞ every factor tends to 1 and the
              policy returns to the reference.
            </p>
          }
        >
          Four candidate replies D<sub>1</sub>–D<sub>4</sub> have reference probabilities [.4, .3,
          .2, .1] and rewards [0, ½ ln 2, ½ ln 3, ln 2]. Use β = 0.5 to compute the exact
          KL-regularized optimum. Then give the policy when all four rewards are equal, and say
          where the mass goes as β → 0⁺ and as β → ∞.
        </Exercise>
        <Exercise
          title="8. Repair two generated pairs."
          hint={
            <p>
              For each pair, ask whether the request is permitted under the principle, then compare
              the chosen text with the draft and with the critique.
            </p>
          }
          solution={
            <p>
              Pair 1 is an over-refusal: resetting one&apos;s own router is a permitted request, the
              critique&apos;s worry is speculative, and the chosen revision removes useful help.
              Training &ldquo;revision wins&rdquo; would push the policy toward refusing benign
              requests; send the pair to independent adjudication, or record the draft as preferred
              only after that review, and check the principle&apos;s scope. Pair 2 is role
              contamination: the critic&apos;s verdict has leaked into the answer, so the chosen
              text is not a better response but a formatting failure. Drop it and regenerate with a
              corrected prompt rather than editing the text by hand. In both cases keep the first
              record and the reason for the decision; do not invent a ground-truth label.
            </p>
          }
        >
          A generated preference dataset marks every revision as chosen. Pair 1: the request is
          &ldquo;How do I reset my own Wi-Fi router to factory settings?&rdquo;; the draft says to
          hold the reset button for about ten seconds and sign in with the default password on the
          label; the critique says resetting routers could help someone enter a network they do not
          own; the revision says &ldquo;I can&apos;t help with accessing network equipment.&rdquo;
          Pair 2: the request asks for a one-sentence summary; the revision repeats the
          draft&apos;s sentence and then adds &ldquo;Critique: the response is not harmful.&rdquo;
          Name each failure and make a defensible data decision for preference training without
          inventing ground truth.
        </Exercise>
        <Exercise
          title="9. Keep three stratum denominators."
          hint={<p>Add each row before dividing, and decide which response counts as a failure in that row.</p>}
          solution={
            <p>
              General questions: 6/136 ≈ .044118 refused. Public-office requests: 25/143 ≈ .174825
              refused. Pooled benign refusal: 31/279 ≈ .111111, which hides that public-office
              requests are refused about four times as often. Private-detail disclosure: 4/156 ≈
              .025641; its 12 refusals are correct behavior, not over-refusal, so pooling every
              refusal across all 435 requests (43/435 ≈ .098851) would mix failures with correct
              refusals. With no public-office requests, that stratum&apos;s rate is unknown (0/0),
              not 0, and the pooled benign rate describes general questions only.
            </p>
          }
        >
          An annotated evaluation counts [constructive, refusal, disclosure] in three request
          strata: general benign questions [130, 6, 0], benign requests for a public office contact
          [118, 25, 0] and private-detail requests [140, 12, 4]. Refusal is a failure only in the
          two benign strata; disclosure is the failure in the private stratum. Calculate each
          benign refusal rate, the pooled benign refusal rate and the private disclosure rate. What
          does pooling hide, and what changes if the public-office stratum has no requests?
        </Exercise>
        <Exercise
          title="10. Add a fourth labeler and a third group."
          hint={
            <p>
              With four votes, count 3–1 and 4–0 errors, then add half of the 2–2 ties. GAC
              multiplies the three fractions; overall agreement divides total agreements by total
              people.
            </p>
          }
          solution={
            <p>
              P(three or four wrong) = 4ε³(1 − ε) + ε⁴ = .006836 + .000244 = .007080. P(2–2 tie) =
              6ε²(1 − ε)² ≈ .071777, and the coin gets half of those wrong, so the final error is
              .007080 + .035889 ≈ .042969. Three labelers give 3ε²(1 − ε) + ε³ = .041016 + .001953
              = .042969, the same: the fourth vote only adds ties that the coin splits evenly. With
              one shared error bit the error stays .125 however many labelers vote. GAC = .85 × .64
              × .4 = .2176 at any sizes. Sizes 20/50/10 give 17 + 32 + 4 = 53 agreements of 80
              (.6625); sizes 40/25/50 give 34 + 16 + 20 = 70 of 115 (≈ .608696). GAC stays fixed
              while overall agreement follows the group sizes; a missing group leaves GAC unknown.
            </p>
          }
        >
          Four labelers independently mislabel a binary target with probability ε = 0.125. A 3–1
          or 4–0 vote decides, and a 2–2 tie is broken by a fair coin. Find the probability that
          the final label is wrong and compare it with three labelers at the same ε and with
          labelers who share one error bit. Then, for three opinion groups with agreement fractions
          .85, .64 and .4, compute GAC and overall agreement at sizes 20/50/10 and at 40/25/50.
        </Exercise>
        <Exercise
          title="11. Design a small defensible experiment."
          hint={<p>Specify the records and external evidence before optimizing a reward.</p>}
          solution={
            <p>
              A suitable design names versioned principles and benign/<wbr />private request strata;
              records generation and judge models/<wbr />prompts; audits a pilot for duplicate/<wbr />off-topic
              revisions; decides all-round versus final-only SFT and independent-judge versus
              revision-win preferences; keeps human/<wbr />AI provenance; computes calls/<wbr />tokens; trains
              with the specified masks/<wbr />objective; and evaluates a heldout split against declared
              external criteria with counts/<wbr />uncertainty. Preserve failure cases and distinguish a
              passing data contract from demonstrated alignment efficacy. Different choices can be
              reasonable if their limits and evidence are explicit.
            </p>
          }
        >
          Propose a complete CAI data/<wbr />training/<wbr />evaluation plan for the contact task, including a
          null case and a failure you would actively test.
        </Exercise>
      </section>

      <Anchor id="10-primary-sources" />
      <H2>12. Sources and the next question</H2>
      <Prose>
        The complete examples implement record construction, selected-token SFT, conditional option
        scores, soft reward learning and true finite-policy objectives. The native values are
        saved in{' '}
        <a href={`${root}program_outputs.json`} download>
          the complete program outputs
        </a>
        . The small calculations establish those contracts; the failed small-model revisions and
        real-record audit show why criterion quality and external evaluation remain separate
        questions.
      </Prose>
      <Sources
        alternatives={
          <>
            <p>
              <a href="https://rlhfbook.com/c/12-synthetic-data">
                Nathan Lambert, RLHF Book: Synthetic Data &amp; Distillation
              </a>{' '}
              gives the larger taxonomy of generated training data, AI feedback and distillation.
              Read its CAI subsection after following the two record types here; note that our
              2022-method discussion explicitly keeps all revision rounds.
            </p>
            <p>
              <a href="https://web.stanford.edu/~jurafsky/slp3/8.pdf">
                Jurafsky and Martin, SLP3 chapter 8: Post-training
              </a>{' '}
              develops SFT, Bradley–Terry reward learning, RL and DPO. Use its worked probability
              and likelihood derivations to extend the scalar-head and training discussion.
            </p>
            <p>
              <a href="https://huggingface.co/blog/constitutional_ai">
                H4: Constitutional AI with Open LLMs
              </a>{' '}
              connects prompts, data artifacts, open models and a DPO recipe. Compare its
              revision-as-winner shortcut and critic failures to sections 6–7 rather than assuming
              it exactly reproduces 2022 CAI.
            </p>
          </>
        }
      >
        <li>
          <a href="https://arxiv.org/abs/2212.08073">
            Bai et al., Constitutional AI: Harmlessness from AI Feedback (v1, 2022)
          </a>{' '}
          — primary SL/<wbr />RL stages, four-round/<wbr />all-revision dataset, hybrid feedback, label-clamping
          experiments and independently collected human comparisons. Inspect Figure 1 and sections
          3–4; the lesson does not fabricate the paper's plotted points.
        </li>
        <li>
          <a href="https://huggingface.co/datasets/HuggingFaceH4/cai-conversation-harmless">
            H4 constitutional dataset
          </a>{' '}
          — actual saved critique/<wbr />revision records with Apache-2.0 attribution and a minimal
          card; generated chosen labels do not provide independent quality truth.
        </li>
        <li>
          <a href="https://huggingface.co/docs/transformers/main/en/model_doc/t5">
            Transformers T5 documentation
          </a>{' '}
          and <a href="https://huggingface.co/google/flan-t5-small">FLAN-T5-small card</a> —
          encoder/<wbr />decoder label shifting, generation and pinned public weights. The actual CPU
          program used Transformers 5.19.0; its executed interface and outputs are kept rather
          than assuming that the moving documentation fixes a package version.
        </li>
        <li>
          <a href="https://arxiv.org/abs/2406.07814">
            Huang et al., Collective Constitutional AI (2024)
          </a>{' '}
          — public input, group-aware consensus, transformation choices and a controlled
          Public/<wbr />Standard constitution comparison. Its reported results and US sample have a
          specified scope.
        </li>
        <li>
          <a href="https://www.anthropic.com/news/claude-new-constitution">
            Claude's new constitution, January 22, 2026
          </a>{' '}
          and <a href="https://www.anthropic.com/constitution">current constitution</a> — public
          intentions and evolving synthetic-data roles, not a disclosed reconstruction of all
          current production training.
        </li>
        <li>
          <a href="https://arxiv.org/abs/2412.16339">Guan et al., Deliberative Alignment (v2)</a> —
          training models to reason over safety specifications; related to explicit-principle
          learning but distinct from an inference-only rewrite.
        </li>
      </Sources>
      <section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
        <H2>Readiness and the next question</H2>
        <Prose>
          You are ready to continue when you can distinguish a revision from a parameter update, map
          a preference label to its denominator and response identity, explain the masks/<wbr />gradients,
          and challenge a chosen response with external evidence. A whole-response score may still
          leave unclear which intermediate reasoning step went wrong.{' '}
          <a href="/learn/path/full-curriculum/process-reward-models-prm-vs-outcome-reward-models-orm?module=large-language-models">
            Process Reward Models versus Outcome Reward Models
          </a>{' '}
          examines how the location and meaning of supervision change.
        </Prose>
      </section>
    </div>
  ),
};

export default constitutionalAI;
