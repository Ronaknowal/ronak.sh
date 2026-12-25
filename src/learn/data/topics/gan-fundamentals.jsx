import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { GnAnatomy, GnEvaluation, GnJsFlat, GnLossCurves, GnMapping, GnPointwise, GnVisits } from '../../components/lesson-labs/GanFundDrawings.jsx';
import { GnDiracLab, GnOptimalLab, GnTrainingLab } from '../../components/lesson-labs/GanFundLabs.jsx';
import { Table } from '../../components/lesson-labs/GanFundShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/ganfund.css';

const CODE = '/learn-code/gan-fundamentals/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="gn-math" role="group" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, module = 'generative-models') => `/learn/path/full-curriculum/${id}?module=${module}`;
const FOUND = 'generative-modelling-density-likelihood-sampling';
const found = section => `${lesson(FOUND)}#${section}`;
/** Inline code with break opportunities after . _ : / - */
const C = ({ children }) => <code>{String(children).split(/(?<=[._:/-])/).flatMap((p, i) => (i ? [<wbr key={i} />, p] : [p]))}</code>;
const M = InlineMath;

const POINTWISE = [
  ['0.1', '−0.9719'],
  ['0.3', '−0.6542'],
  ['0.4525 = p/(p + q)', '−0.6087'],
  ['0.7', '−0.7253'],
  ['0.9', '−1.1565'],
];

const D_NETWORK = [
  ['0.50 h', '0.831', '0.787', '1.59', '1.30'],
  ['0.75 h', '0.850', '0.860', '1.74', '1.82'],
  ['1.30 h', '0.156', '0.048', '−1.69', '−2.99'],
  ['2.00 h', '0.476', '0.524', '−0.10', '0.09'],
  ['2.50 h', '0.591', '0.551', '0.37', '0.21'],
];

const SLOPES = [
  ['0.5', '−0.693', '−0.500', '0.693', '−0.500'],
  ['0.1', '−0.105', '−0.100', '2.303', '−0.900'],
  ['0.01', '−0.010', '−0.010', '4.605', '−0.990'],
  ['0.001', '−0.001', '−0.001', '6.908', '−0.999'],
];

const DIRAC = [
  ['simultaneous', '0.1', '1.0102', '1.1125', '2.4117'],
  ['simultaneous', '0.5', '1.2677', '3.4907', '5.1372'],
  ['alternating', '0.1', '0.9934', '1.0038', '0.9973'],
  ['alternating', '0.5', '1.1051', '1.0993', '0.9766'],
];

const PARZEN = [
  ['GAN, Adam', '−14.366', '−2.456', '−0.786', '−0.551', 'none'],
  ['GAN, momentum', '−329.234', '−53.915', '−13.756', '−3.647', 'none'],
  ['one normal', '−1.033', '−0.939', '−0.926', '−0.922', '−0.958'],
  ['visit process', '−0.575', '−0.457', '−0.446', '−0.551', '−0.419'],
];

const SAMPLE_MEASURES = [
  ['GAN, Adam', '0.45', '1.000', '0.570', '0.0163'],
  ['GAN, momentum', '0.00', '0.992', '0.133', '0.2829'],
  ['one normal', '0.39', '0.953', '1.000', '0.0019'],
  ['visit process', '0.40', '0.992', '0.977', '0.0050'],
];

function GanFundamentalsLesson() {
  return <div className="lesson-flow gn-flow">
    <section>
      <Prose>{'A museum wants to plan staffing with a simulator that walks thousands of imaginary visitors through its galleries. Each imaginary visitor needs a visit duration that looks like a real one. The museum logged 256 visits (simulated for this lesson; section 1 explains how), nothing but the time each person spent inside. In '}<a href={lesson(FOUND)}>{'Generative Modelling: Density, Likelihood & Sampling'}</a>{' the way to build such a simulator was to write down a distribution, fit it, and sample from it. This lesson builds the sampler a different way: a network that turns random noise into durations, trained by a second network whose only job is to tell its durations from real ones. That pair is a generative adversarial network, a GAN. It never writes down a density at all.'}</Prose>

      <Prose opening="summary"><strong>{'You will learn to'}</strong>{' write the GAN game as one value function and say what each player controls; derive the best possible discriminator for a fixed generator and compute it; show that against that discriminator the generator is minimising the Jensen–Shannon divergence, and why that divergence stops giving directions when the two distributions do not overlap; explain why generators are trained with the non-saturating loss instead; implement alternating training on mini-batches from scratch and in PyTorch, and check that the two take the same steps; explain why alternating updates can circle forever; and evaluate a generator that has no likelihood.'}</Prose>

      <Prose opening="prerequisites"><strong>{'Prerequisites:'}</strong>{' '}<a href={lesson(FOUND)}>{'Generative Modelling: Density, Likelihood & Sampling'}</a>{' (density, likelihood, sampling, latent variables, fidelity and coverage, forward and reverse KL; this lesson uses those words exactly as defined there) and '}<a href={lesson('mini-batches-training-loops-gradient-accumulation', 'deep-learning-fundamentals')}>{'Mini-Batches, Training Loops & Gradient Accumulation'}</a>{' (one optimizer step per mini-batch, clearing gradients before each step, the shape of a training loop). The programmes reuse binary cross-entropy from '}<a href={lesson('linear-logistic-regression', 'classical-ml')}>{'Linear & Logistic Regression'}</a>{', backpropagation through a small network from '}<a href={lesson('backpropagation-automatic-differentiation', 'deep-learning-fundamentals')}>{'Backpropagation & Automatic Differentiation'}</a>{' and the Adam optimizer from '}<a href={lesson('gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars', 'math-foundations')}>{'Gradient Descent Variants'}</a>{'.'}</Prose>

      <Prose opening="route">{'Read sections 1 to 6 in order: the data, the game, the best discriminator, the divergence it reveals, the generator’s loss and the training loop. The optimal-discriminator lab sits in section 4 and the training lab in section 7. Section 8 explains why training need not settle, with its own small lab; section 9 is how a model without a likelihood is judged. The derivation at the end of section 5 is a deeper branch. Every number on the page is printed by one of the programmes, which run on a laptop CPU in seconds and download nothing.'}</Prose>
    </section>

    <section>
      <H2>{'1. A sampler that never writes a density'}</H2>

      <Prose>{'The data unit is one visit duration x, in hours. The museum keeps 128 visits for training and sets 128 aside, the held-out visits, for checking. Here they are.'}</Prose>

      <GnVisits />

      <Prose>{'There are two kinds of visit: quick ones around three-quarters of an hour and full tours around two hours, with a gap between them. As in the foundation lesson, the data were made for this lesson from a known process, so that every model can be checked against the truth: 60% quick visits (0.75 ± 0.15 hours) and 40% full tours (2.0 ± 0.3 hours). The training set happens to hold 52 tours out of 128, a share of 0.41. The '}<a href={CODE + 'data-provenance.md'} download>{'data notes'}</a>{' give the details.'}</Prose>

      <Program file="museum_common.py" />

      <Prose>{'This shared module holds everything the programmes reuse: the visit process and its density, a network with one hidden layer of 16 tanh units together with its backward pass, numerically safe logistic functions, Adam, and the evaluation measures of section 9. Each part is explained where it is first used. The data programme draws the visits.'}</Prose>

      <Program file="make_visits.py" />
      <Output file="make_visits.py.stdout.txt" />

      <Prose>{'Recall the three operations a generative model can offer from '}<a href={found('1-a-model-that-can-score-and-a-model-that-can-make')}>{'section 1 of the foundation lesson'}</a>{': evaluate a density, sample, and infer a latent variable. A GAN offers only one of them. Its generator is a sampler in exactly the sense of '}<a href={found('4-sampling-turning-random-numbers-into-new-commutes')}>{'foundation section 4'}</a>{': random numbers in, a deterministic function, data out. The difference is how the function is found. Maximum likelihood needs the density of every training visit under the model, and a network that maps noise to data does not provide one. Goodfellow and colleagues (2014) proposed to train it without that density, by asking a second network to spot its fakes.'}</Prose>
    </section>

    <section>
      <H2>{'2. Two players and one value function'}</H2>

      <Prose>{'The '}<strong>{'generator'}</strong>{' G takes a noise value z, drawn from a standard normal distribution, and returns a duration G(z). The noise plays the role of a latent variable: part of the model, never observed. The '}<strong>{'discriminator'}</strong>{' D takes a duration and returns a number between 0 and 1, the probability it gives to “this came from the real data”. Here are both, wired together, with one generated and one real visit passing through.'}</Prose>

      <GnAnatomy />

      <Prose>{'Follow the noise first. The value 0.4 enters the generator and leaves as 1.445 hours: a generated visit. The generator never sees a real visit; it learns only through what the discriminator says about its output. Meanwhile a real training visit of 0.926 hours goes straight to the discriminator. The discriminator scores both, 0.477 for the generated visit and 0.512 for the real one. These numbers come from the training run of section 6 after 300 steps, when the discriminator can barely tell the two apart. A discriminator that is winning looks very different: in the experiment of section 5, one trained against a generator stuck at 3.25 hours gives the generated visits D(G(z)) = 0.005 on average.'}</Prose>

      <Prose>{'The discriminator is an ordinary binary classifier with label 1 for real and 0 for generated, so it is trained with the binary cross-entropy of logistic regression. For the two visits above its loss is −log 0.512 − log(1 − 0.477) = 0.670 + 0.648. Averaged over real visits x and noise values z, the quantity the discriminator wants to make large is the '}<strong>{'value function'}</strong>{' of the 2014 paper:'}</Prose>

      <MathBlock label="The GAN value function">{'\\begin{aligned}&V(D,G)=\\\\&\\;\\mathbb{E}_{x\\sim p}\\log D(x)\\\\&\\;+\\mathbb{E}_{z}\\log(1-D(G(z))).\\end{aligned}'}</MathBlock>

      <Prose>{'Here p is the data distribution, the visit process. The first term is large when real visits get D near 1, the second when generated visits get D near 0; V is the negative of the discriminator’s cross-entropy loss. The generator can only touch the second term, and it wants V small: it wants its samples called real. Together the two players play a '}<strong>{'minimax game'}</strong>{':'}</Prose>

      <MathBlock label="The minimax game">{'\\min_G\\;\\max_D\\;V(D,G).'}</MathBlock>

      <Prose>{'Read it from the inside out: for each generator, the discriminator finds its best response; the generator is then judged by how well that best response does, and chooses to make it do as badly as possible. There is no single loss that both players lower; one player’s gain is the other’s loss.'}</Prose>

      <Prose>{'What does the generator produce once it has been trained? Since G is a function of z, it moves the whole noise distribution onto the duration axis. The 2014 paper draws this in one dimension as noise on a lower line, durations on an upper line and arrows between them. Here is that picture for this lesson’s generator after training.'}</Prose>

      <GnMapping />

      <Prose>{'Bunched arrows make high generated density and spread arrows make low density, which is how a smooth function of a normal variable can produce two groups. Notice what the drawing does not contain: no formula gives the blue bars’ height at a duration. The generator defines a distribution, written '}<M>{'p_g'}</M>{' or here q, only through its samples. Goodfellow’s 2016 tutorial calls such a model an '}<strong>{'implicit'}</strong>{' density model. In one dimension the bars can be estimated by counting many samples; for images that is impossible, which is the problem of section 9.'}</Prose>
    </section>

    <section>
      <H2>{'3. The discriminator’s best answer'}</H2>

      <Prose>{'To see what the game rewards, freeze the generator and ask what the best possible discriminator would do. For the analysis the generator need not be a network: any distribution q with a known density will do. Use a normal with mean 1.5 hours and spread 0.5 hours, a poor generator that puts much of its mass in the gap between the two groups. Because the second term of V is an average over generated durations, it can be written with q’s density, and V becomes one integral over durations:'}</Prose>

      <MathBlock label="The value as an integral over durations">{'\\begin{aligned}&V(D)=\\\\&\\;\\int\\big[p(x)\\log D(x)\\\\&\\;+q(x)\\log(1-D(x))\\big]dx.\\end{aligned}'}</MathBlock>

      <Prose>{'The discriminator chooses a separate number D(x) at every duration, so it can maximise the bracket one duration at a time. Take x = 1.0 hour, where the visit density is p = 0.4000 per hour and the generator’s density is q = 0.4839. The bracket is a balance of two rewards.'}</Prose>

      <GnPointwise />

      <Prose>{'Calling everything at 1.0 hour real (D near 1) would win the first reward and throw away the second; calling it fake would do the opposite. Try a few values:'}</Prose>

      <div className="gn-table-narrow">
        <Table label="The bracket p log D + q log(1 − D) at 1.0 hour for several values of D" headers={['D at 1.0 h', 'p log D + q log(1 − D)']} rows={POINTWISE} />
      </div>

      <Prose>{'Setting the derivative p/D − q/(1 − D) to zero gives the maximum in closed form, the result of Proposition 1 in the 2014 paper:'}</Prose>

      <MathBlock label="The optimal discriminator">{'D^*(x)=\\frac{p(x)}{p(x)+q(x)}.'}</MathBlock>

      <Prose>{'At 1.0 hour that is 0.4000/(0.4000 + 0.4839) = 0.4525. The optimal discriminator is the posterior probability of “real” when real and generated visits are equally common: Bayes’ rule with equal priors, the same calculation as the route posterior in '}<a href={found('5-latent-variables-the-route-nobody-recorded')}>{'foundation section 5'}</a>{'. At 0.75 hours, inside the quick group, it is 0.8604; at 1.3 hours, in the gap where the generator puts mass and the data almost none, it is 0.0477. Its logit, log D*/(1 − D*), is the log ratio log p(x)/q(x): a discriminator is a density-ratio estimator.'}</Prose>

      <Prose>{'A real discriminator is a network trained on samples, not handed the densities. The programme trains one, with 16 tanh units, on the 128 training visits against fresh samples from the normal generator, and compares it with D*.'}</Prose>

      <Program file="optimal_discriminator.py" />
      <Output file="optimal_discriminator.py.stdout.txt" />

      <div className="gn-table-wide">
        <Table label="A trained discriminator network against the optimal discriminator for the normal generator" headers={['Duration', 'D network', 'D*', 'Network logit', 'log p/q']} rows={D_NETWORK} />
      </div>

      <Prose>{'Where there is plenty of data the network is close: 0.850 against 0.860 at 0.75 hours. At 1.3 hours it says 0.156 where D* says 0.048, because only a handful of training visits fall near the gap and the network has to guess there. Keep this distinction for the rest of the lesson: D* is what the theory analyses, a trained network is an estimate of it from finite samples with limited capacity.'}</Prose>
    </section>

    <section>
      <H2>{'4. What the generator is then minimising'}</H2>

      <Prose>{'Now put D* back into V. The result is a function of the generator alone, the value the best discriminator can reach against it. Its algebra (equations 4 to 6 of the 2014 paper) splits each logarithm around the mixture '}<M>{'m=(p+q)/2'}</M>{', and two KL divergences appear:'}</Prose>

      <MathBlock label="The value at the optimal discriminator">{'\\begin{aligned}&\\max_D V=-\\log 4\\\\&\\;+\\mathrm{KL}(p\\|m)+\\mathrm{KL}(q\\|m)\\\\&=-\\log 4+2\\,\\mathrm{JS}(p,q).\\end{aligned}'}</MathBlock>

      <Prose>{'The second line names the sum: the '}<strong>{'Jensen–Shannon divergence'}</strong>{' JS(p, q) is the average KL divergence of p and of q from their mixture. It is symmetric in p and q, it is 0 only when they are equal, and it is never more than log 2. So the best discriminator scores exactly −log 4 = −1.386 when the generator matches the data, where D* is 1/2 everywhere, and more otherwise. Against an optimal discriminator, the generator’s task is to minimise JS. The '}<a href={`${lesson('f-divergences-integral-probability-metrics', 'math-foundations')}#8-build-a-variational-critic`}>{'f-divergences lesson'}</a>{' derives the same identity for distributions on a few outcomes and places JS in its family; here it is checked on the continuous running example. For the normal generator of section 3 the programme computes the integral of the bracket directly, −1.044349, and −log 4 + 2 JS with JS = 0.170972 nats, also −1.044349.'}</Prose>

      <Prose>{'The lab asks the question of this section: what would the best discriminator say about a generator, and how much is left for the generator to gain? The sliders set the mean and spread of a normal generator. The upper panel shows its density over the dashed visit density; the lower panel shows D* computed from the two densities.'}</Prose>

      <GnOptimalLab />

      <Prose>{'At the starting generator, D* is high (0.860) over the quick group, where the generator has too little mass, and near zero in the gap, where it has too much. Move the mean to 0.75 and the spread to 0.15: the generator now has the shape of the quick group but puts all its mass there, where the data puts 60%, so D* falls to 0.375 over the quick group and jumps to 1 over the tours, which the generator never produces. One normal cannot match two groups, so no slider setting brings max V down to −1.386. The best a single normal can do on JS is mean 1.34 hours and spread 0.66 hours, with JS 0.1398 nats: a wide normal that straddles both groups and fills the gap.'}</Prose>

      <Prose>{'One property of JS matters a great deal for training. It is bounded: once p and q stop overlapping, JS is log 2 whatever the distance between them. Take only the quick visits as data, a normal at 0.75 hours with spread 0.15, and a generator of the same shape centred at μ.'}</Prose>

      <GnJsFlat />

      <Prose>{'Near the data, moving the generator changes JS quickly: its slope is 1.56 per hour at μ = 1.0. By μ = 2.0 the slope is 0.0007 and by 2.5 it is zero to four decimals. If the generator only ever followed JS, a generator that starts far from the data would get no direction to move in. Arjovsky and Bottou (2017) showed the general form of this: when the generated and real data occupy different regions, which for images in a high-dimensional space is the usual situation, a perfect discriminator exists and the minimax generator’s gradient vanishes as the discriminator approaches it. That is one reason the generator in practice is not trained on V itself, and the subject of section 5.'}</Prose>

      <Prose>{'Before moving on, notice the conditions behind the identity: an optimal discriminator, and a generator that could be any distribution. Goodfellow and colleagues prove that under those conditions, small improvements of q against D* make q converge to p (their Proposition 2), and say explicitly that the proof does not cover a generator whose distribution is set by network weights. Training meets neither condition: section 3 already showed that a trained discriminator is only an estimate of D*.'}</Prose>
    </section>

    <section>
      <H2>{'5. The generator’s loss: why −log D instead of log(1 − D)'}</H2>

      <Prose>{'Written as a loss to minimise, the generator’s part of V is the average of log(1 − D(G(z))). Call it the '}<strong>{'minimax loss'}</strong>{'. Already in 2014 Goodfellow and colleagues noted that it gives a poor signal early in training: when the generator is bad, the discriminator rejects its samples confidently, D(G(z)) is near 0, and log(1 − D) is flat there. They trained the generator to maximise log D(G(z)) instead, that is, to minimise the '}<strong>{'non-saturating loss'}</strong>{' −log D(G(z)). Both losses fall as the discriminator is fooled. They differ in how hard they push.'}</Prose>

      <GnLossCurves />

      <Prose>{'The push is measured in the discriminator’s logit a, the number before the sigmoid, D = σ(a). The generator moves a sample by sending the loss’s slope back through D to the sample and then into its own weights, so a sample whose slope is near zero barely moves. For the minimax loss the slope in a is −D; for the non-saturating loss it is D − 1:'}</Prose>

      <div className="gn-table-wide">
        <Table label="Both generator losses and their slopes in the logit at several discriminator outputs" headers={['D(G(z))', 'log(1 − D)', 'its slope', '−log D', 'its slope']} rows={SLOPES} />
      </div>

      <Prose>{'At D(G(z)) = 0.01 the minimax loss pushes with strength 0.01 and the non-saturating loss with 0.99. The second programme checks what this means for real networks. It places the generator so its samples average 3.25 hours, longer than any visit, and trains the discriminator for 2000 steps while the generator stays put, until D(G(z)) averages 0.0050. Then it takes the first generator steps under each loss with plain gradient descent at learning rate 0.05.'}</Prose>

      <Program file="generator_losses.py" />
      <Output file="generator_losses.py.stdout.txt" />

      <Prose>{'Against the confident discriminator the minimax gradient has size 0.093 and the non-saturating gradient 14.4, about 155 times larger. After ten steps the non-saturating generator’s samples have moved from 3.25 to 1.50 hours, into the data; the minimax generator’s only to 2.85. The non-saturating loss is the usual choice in practice: the Dive into Deep Learning chapter trains with it, and TF-GAN provides it as '}<C>{'modified_generator_loss'}</C>{'.'}</Prose>

      <Prose>{'Two details keep this from being a rule of thumb. First, the non-saturating loss is not always the stronger push: it is stronger when the discriminator rejects the samples. Close to the data the ordering can flip, as part 2 of the output shows for a generator centred at 1.3 hours (minimax slope 0.42 against 0.20). Second, the optimizer matters. Adam divides each gradient by a running estimate of its own size, so a uniformly small gradient still produces a full-sized step; on this data Adam trains the generator with either loss: '}<C>{'python gan_numpy.py --saturating'}</C>{' runs the minimax loss with Adam and still reaches coverage 0.55 at step 3000. The gradient-size contrast is a property of the loss; whether it stalls training also depends on the optimizer.'}</Prose>

      <H3>{'Deeper: the non-saturating loss is a different divergence'}</H3>

      <Prose>{'Deeper branch. Changing the generator’s loss changes the game: the two players no longer optimise opposite sides of one value, so the result of section 4 no longer applies. Goodfellow’s 2016 tutorial points out that the game stops being zero-sum. What does the generator minimise now? Hold the discriminator at D* for the current generator and differentiate each loss with respect to the generator’s parameters θ. For the minimax loss the step is the gradient of 2 JS, as section 4 predicts. For the non-saturating loss, Arjovsky and Bottou (2017, Theorem 2.5) showed that the step is the gradient of a different quantity:'}</Prose>

      <MathBlock label="What the non-saturating step descends when D is optimal">{'\\begin{aligned}&\\nabla_\\theta\\,\\mathbb{E}_z\\big[-\\log D^*(G_\\theta(z))\\big]\\\\&=\\nabla_\\theta\\big[\\mathrm{KL}(q_\\theta\\|p)\\\\&\\qquad-2\\,\\mathrm{JS}(p,q_\\theta)\\big].\\end{aligned}'}</MathBlock>

      <Prose>{'Here D* is computed for the current generator and then held fixed while differentiating. Part 2 of the programme checks both statements on a normal generator by differentiating with respect to its mean: at 2.6 hours, 0.9083 on both sides for the minimax loss and 5.7581 on both sides for the non-saturating loss. The first term on the right is the '}<a href={found('7-comparing-objectives-on-one-small-distribution')}>{'reverse KL of foundation section 7'}</a>{', which punishes samples where the data has little density and is mild about parts of the data the generator misses: a preference for fidelity over coverage. The second term enters with a minus sign. Expanding both, the bracket equals 2 KL(m ‖ p), which is how the Dive into Deep Learning chapter states the same result.'}</Prose>
    </section>

    <section>
      <H2>{'6. Alternating updates on mini-batches'}</H2>

      <Prose>{'The game asks for the best discriminator before every generator move. Training it to completion each time would be far too slow and, on a finite data set, would overfit. Algorithm 1 of the 2014 paper alternates instead: k steps of the discriminator, then one step of the generator, each on a mini-batch, and repeat. The idea is that the discriminator stays near its best response as long as the generator changes slowly. With k = 1, the setting the paper used, one iteration is:'}</Prose>

      <ol className="gn-steps">
        <li>{'Draw a mini-batch of 64 real visits and 64 noise values. Make 64 generated visits from the noise without changing the generator.'}</li>
        <li>{'Update the discriminator with the gradient of its cross-entropy on these 128 visits: real ones labelled 1, generated ones labelled 0.'}</li>
        <li>{'Draw 64 fresh noise values. Update the generator with the gradient of the non-saturating loss, sent back through the discriminator, without changing the discriminator.'}</li>
      </ol>

      <Prose>{'Step 3 is where this follows section 3 of the 2014 paper rather than its Algorithm 1 as printed: the algorithm descends log(1 − D(G(z))), and the paper recommends swapping in the non-saturating loss of section 5 of this lesson, as the Dive into Deep Learning chapter and TF-GAN also do.'}</Prose>

      <Prose>{'This is the loop of '}<a href={`${lesson('mini-batches-training-loops-gradient-accumulation', 'deep-learning-fundamentals')}#4-how-does-this-become-an-actual-training-loop`}>{'section 4 of the mini-batches lesson'}</a>{' run twice per iteration, with two optimizers and two parameter sets that must not leak into each other. The scratch programme writes it in NumPy. Both networks are '}<C>{'TinyNet'}</C>{' objects: one input, 16 tanh units, one output. The gradients are written by hand on the logits. Differentiating the cross-entropy gives, for the discriminator, σ(a) − 1 on real visits and σ(a) on generated ones; for the generator, σ(a) − 1 on generated visits, carried back through the discriminator to each sample by '}<C>{'D.backward'}</C>{' and then into the generator by '}<C>{'G.backward'}</C>{'.'}</Prose>

      <Program file="gan_numpy.py" />
      <Output file="gan_numpy.py.stdout.txt" />

      <Prose>{'The run starts with every sample between 2.07 and 2.80 hours (all of them count as tours, and only 13% of held-out visits have a sample nearby), reaches both groups within 500 steps, and ends with 45% of its samples longer than 1.3 hours against 41% in the training data. The discriminator loss sits at 1.386, which is log 4, almost from step 500 on: the discriminator outputs about 1/2 everywhere, 0.496 at 0.75 hours and 0.499 at 2.0. Section 7 shows why that does not mean the generator is finished. The one-sample trace printed at step 300 is the one drawn in section 2.'}</Prose>

      <Prose>{'Two lines carry the alternation. In '}<C>{'discriminator_step'}</C>{' the generated visits come from '}<C>{'G.forward'}</C>{' but nothing calls '}<C>{'G.backward'}</C>{', so the generator is not changed. In '}<C>{'generator_step'}</C>{' the gradient passes through '}<C>{'D.backward'}</C>{' only to reach the samples; its parameter gradients are discarded, so the discriminator is not changed.'}</Prose>

      <H3>{'The same loop in PyTorch'}</H3>

      <Prose>{'In PyTorch the networks are '}<C>{'nn.Sequential'}</C>{' stacks and the losses come from '}<C>{'nn.BCEWithLogitsLoss'}</C>{', which takes logits a and labels y and computes the binary cross-entropy of logistic regression, averaged over the batch, in a numerically stable form. Autograd replaces the hand-written backward passes, which moves the alternation into three settings. '}<C>{'fake.detach()'}</C>{' in the discriminator step cuts the generator out of that backward pass. Label 1 on generated visits in the generator step turns the cross-entropy into the non-saturating loss −log D(G(z)). And each optimizer’s '}<C>{'zero_grad'}</C>{' is called just before its own step, because the generator’s backward pass also deposits gradients in the discriminator’s parameters, which would otherwise be added to the next discriminator update.'}</Prose>

      <Program file="gan_torch.py" />
      <Output file="gan_torch.py.stdout.txt" />

      <Prose>{'The bridge copies the NumPy networks’ starting weights into the PyTorch layers, transposing the weight matrices because a '}<C>{'Linear'}</C>{' layer stores them as (outputs, inputs), and feeds both routes the same mini-batches in the same order. After one step their parameters differ by 4.3 × 10⁻¹⁹ and after 3000 steps by 6.7 × 10⁻¹⁵: the same algorithm, up to rounding in 64-bit arithmetic. The PyTorch generator ends with 45% tours, as the NumPy one did. Use the library route for real work, where networks are deep and autograd is indispensable; keep the scratch route to see which gradient goes where.'}</Prose>
    </section>

    <section>
      <H2>{'7. Watching a run'}</H2>

      <Prose>{'The training programme saved the generator’s 400 samples and the discriminator’s curve every 50 steps; the lab shows every 100th. A second run used the same networks, the same data and the same starting weights, but plain stochastic gradient descent with momentum (learning rate 0.02, momentum 0.9) instead of Adam; the 2014 paper trained with momentum. The lab replays both. The question to ask it: does a discriminator that says 1/2 everywhere mean the generator has matched the data?'}</Prose>

      <GnTrainingLab />

      <Prose>{'Start with the Adam run at step 0: the histogram is one lump near 2.3 hours and the discriminator is still almost random. Move to step 500: samples now sit in both groups and the discriminator curve has flattened to about 1/2. From there to step 3000 the curve stays flat and the losses barely move, yet the samples keep shifting: coverage reads 0.84, 0.93, 0.88, 0.70, 0.83 and 0.57 at steps 500 to 3000. At step 3000 every sample is still realistic (fidelity 1.00), but the samples span only 0.72 to 2.09 hours and the tours are squeezed into a spike near 2.05 hours: both groups are cut off at their outer edges. Of the 128 held-out visits, 55 have no sample near them: 38 quick visits shorter than 0.72 hours and 17 tours longer than 2.1 hours, as the last lines of the evaluation programme in section 9 count. A flat discriminator means this discriminator, with its 16 units and its current weights, cannot find a difference, not that none exists. Neither loss curve tracks sample quality; look at the samples and measure them.'}</Prose>

      <Prose>{'Now switch to the momentum run. From step 1000 on, the samples sit in one narrow band that wanders: 1.08 to 1.42 hours at step 1000, 1.33 to 1.55 at step 1500, 0.85 to 1.22 at step 3000. Over the 21 steps from 1000 to 3000 that the lab shows, the band is between 0.04 and 0.74 hours wide, with a median of 0.36, and coverage is below 0.15 at 15 of them and never above 0.43 (step 2300). This is '}<strong>{'mode collapse'}</strong>{': the generator maps many different noise values to nearly the same output and leaves most of the data out, the “Helvetica scenario” the 2014 paper warns of when the generator moves too far before the discriminator catches up. The discriminator learns to reject the band, the band moves somewhere else, and so on. Fidelity meanwhile reads 1.00 even when the band sits in the gap between the groups, because the few held-out visits there are far from their neighbours and so get wide intervals: the outlier weakness of these counts noted in the foundation lesson. Goodfellow’s 2016 tutorial argues that collapse comes from training dynamics rather than from the choice of divergence. The '}<a href={lesson('mode-collapse-training-stability')}>{'Mode Collapse & Training Stability'}</a>{' lesson studies it properly; the next section shows the simplest reason alternating updates can circle.'}</Prose>

      <Output file="gan_numpy_momentum.stdout.txt" />
    </section>

    <section>
      <H2>{'8. Why alternating updates can circle'}</H2>

      <Prose>{'Gradient descent on one loss goes downhill. A game has no single hill: each player’s step changes the other player’s landscape. Mescheder, Geiger and Nowozin (2018) stripped a GAN down to two numbers to show what that does. Every real visit is the same value, 0. The generator puts every sample at θ, so moving the generator means changing θ. The discriminator is D(x) = σ(ψx), a single slope ψ. The value function becomes'}</Prose>

      <MathBlock label="The value function of the Dirac game">{'\\begin{aligned}&V(\\theta,\\psi)=\\log\\sigma(0)\\\\&\\;+\\log\\big(1-\\sigma(\\psi\\theta)\\big)\\\\&=-\\log 2+\\log\\sigma(-\\psi\\theta).\\end{aligned}'}</MathBlock>

      <Prose>{'The only equilibrium is θ = 0, ψ = 0: the generator sits on the data, and a discriminator with slope 0 says 1/2 everywhere. Away from it, the discriminator raises V by tilting its slope against the generator, and the generator lowers V by moving along the tilt towards the data. Near the equilibrium σ is about 1/2, the discriminator’s step changes ψ by about −θ/2 times the learning rate and the generator’s changes θ by about ψ/2 times it: each player’s step is set by the other player’s position, which is the pattern of a rotation, not of a descent.'}</Prose>

      <Prose>{'The lab plays the game from θ = 1, ψ = 0. The upper panel shows the game at the current step: the data at 0, the generator at θ and the discriminator’s curve. The lower panel traces (θ, ψ) from the start. The question: do alternating steps reach the equilibrium, and do simultaneous ones, where both players move from the old position at once?'}</Prose>

      <GnDiracLab />

      <Prose>{'With alternating steps at learning rate 0.5, the path loops around the equilibrium and keeps looping: the generator overshoots the data, the discriminator tilts the other way, the generator comes back and overshoots again. Its distance from the equilibrium stays near 1 however many steps you take. Switch to simultaneous steps and the loop opens into an outward spiral. A smaller learning rate slows both down but changes neither shape. The programme runs the same game for 1000 steps:'}</Prose>

      <Program file="dirac_game.py" />
      <Output file="dirac_game.py.stdout.txt" />

      <div className="gn-table-wide">
        <Table label="Distance from the equilibrium in the Dirac game after 10, 100 and 1000 steps" headers={['Update rule', 'Learning rate', 'After 10', 'After 100', 'After 1000']} rows={DIRAC} />
      </div>

      <Prose>{'Mescheder and colleagues prove both shapes: simultaneous iterates grow for every learning rate, and alternating iterates stay on cycles (for learning rates up to a bound) without ever converging. Extra discriminator steps do not rescue it: with k = 3 the final distance is 1.3383. This is the training story of the momentum run in miniature, and it is why the 2014 convergence result does not settle practice. The remedies Mescheder and colleagues analyse, such as penalising the discriminator’s gradient at the data, belong to the stability lesson and to the published '}<a href={lesson('spectral-normalization-gradient-penalty', 'deep-learning-fundamentals')}>{'Spectral Normalization & Gradient Penalty'}</a>{' lesson; separate learning rates for the two players, the two time-scale rule of Heusel and colleagues (2017), are another. The same circling appears when an agent trains against itself; '}<a href={lesson('self-play-population-based-training', 'reinforcement-learning') + '#2-answer-everyone-you-have-been'}>{'Self-Play & Population-Based Training'}</a>{' shows what answering older opponents changes.'}</Prose>
    </section>

    <section>
      <H2>{'9. No likelihood: how a GAN is evaluated'}</H2>

      <Prose>{'The foundation lesson scored models by '}<a href={found('3-likelihood-scoring-a-model-on-times-it-has-not-seen')}>{'average held-out log-likelihood'}</a>{'. A GAN cannot be scored that way: it has no density to evaluate at a held-out visit. The 2014 paper lists “no explicit representation of '}<M>{'p_g(x)'}</M>{'” as the method’s first disadvantage. Four sources of durations make the evaluation problem concrete: the two saved runs at step 3000, a single normal with the training visits’ mean and standard deviation, and the visit process itself.'}</Prose>

      <GnEvaluation />

      <Program file="evaluate_gan.py" />
      <Output file="evaluate_gan.py.stdout.txt" />

      <H3>{'Estimating a likelihood from samples'}</H3>

      <Prose>{'The 2014 paper estimated a likelihood by putting a small normal bump on every generated sample, a Parzen window or kernel density as in '}<a href={found('3-likelihood-scoring-a-model-on-times-it-has-not-seen')}>{'foundation section 3'}</a>{', and scoring the test data under that smoothed density. It warned that the estimate has high variance and fails in high dimensions. Even in one dimension it depends on the bump width:'}</Prose>

      <div className="gn-table-wide">
        <Table label="Parzen-window held-out scores at four widths and the exact held-out log-likelihood" headers={['Source', 'Width 0.02 h', '0.05 h', '0.1 h', '0.2 h', 'Exact']} rows={PARZEN} />
      </div>

      <Prose>{'At width 0.2 hours the Adam GAN scores −0.551, ahead of the single normal’s −0.922; at width 0.05 it scores −2.456 and falls well behind it. The ranking of the two models depends on a smoothing choice, and the score measures a blurred version of the generator rather than the generator. For the normal and the visit process the exact held-out log-likelihood exists, and the Parzen estimate at a sensible width comes close to it (−0.926 against −0.958); for the GANs the last column is empty.'}</Prose>

      <H3>{'Measuring the samples directly'}</H3>

      <Prose>{'The alternative is to compare sample sets with the real data without any density. Two kinds of measure are standard. The first is '}<a href={found('6-fidelity-and-coverage-what-samples-show-that-likelihood-hides')}>{'fidelity and coverage from foundation section 6'}</a>{', counted with the same k-nearest-neighbour intervals and k = 3. The second compares summary statistics: the Fréchet Inception Distance (FID) of Heusel and colleagues (2017) fits a normal distribution to features of real images and another to features of generated images, and reports the distance between the two normals,'}</Prose>

      <MathBlock label="The Fréchet distance between two fitted normals">{'\\begin{aligned}&d^2=\\lVert m-m_w\\rVert^2\\\\&\\;+\\mathrm{Tr}\\big(C+C_w\\\\&\\qquad-2(CC_w)^{1/2}\\big),\\end{aligned}'}</MathBlock>

      <Prose>{'where m and C are the mean and covariance of generated features and '}<M>{'m_w'}</M>{', '}<M>{'C_w'}</M>{' those of real features, taken from the last pooling layer of an image classifier called Inception-v3. With one number per sample and the duration itself as the feature, it reduces to (difference of means)² + (difference of standard deviations)².'}</Prose>

      <div className="gn-table-wide">
        <Table label="Sample-based measures for four sources of durations" headers={['Source', 'Share of tours', 'Fidelity', 'Coverage', 'Fréchet distance']} rows={SAMPLE_MEASURES} />
      </div>

      <Prose>{'Read the rows against the panels. The collapsed momentum GAN is caught by every measure: coverage 0.133, Fréchet distance 0.2829. The Adam GAN has perfect fidelity and coverage 0.570: as section 7 showed, both groups are cut off at their outer edges, short quick visits and long tours alike. The single normal shows why no one number is enough: its Fréchet distance, 0.0019, is the best in the table, better even than fresh samples from the visit process (0.0050), because it was built to match the mean and standard deviation, the only two things this distance compares. Its samples fill the gap between the groups, which fidelity catches (0.953), and its coverage is perfect. FID works for images because the classifier’s features carry far more than two statistics, and even then it summarises each set by its first two moments. Report several measures, say which question each answers, and look at samples.'}</Prose>

      <Prose>{'Image work adds its own conventions: FID on 50,000 generated images in the Heusel paper, the older Inception Score, which unlike FID uses no statistics of real images, and precision and recall in feature space. They are the subject of the '}<a href={lesson('evaluation-metrics-for-generative-models-fid-is-clip-score')}>{'evaluation metrics'}</a>{' lesson. The GAN variants that made image generation work, convolutional generators, Wasserstein critics, style-based generators and image-to-image translation, are in the '}<a href={lesson('gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix')}>{'GAN Variants'}</a>{' lesson.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>{'10. Practice'}</H2>

      <Prose>{'Each task uses a new setting or new numbers. Attempt it before opening the hint, and the hint before the solution.'}</Prose>

      <section className="gn-practice" data-lesson-exercise>
        <H3>{'1. Judge a river-temperature generator at three points'}</H3>
        <Prose>{'A generator of river temperatures is compared with logged temperatures. At three temperatures the data density p and the generator density q are, in probability per degree: point A, p = 0.8 and q = 0.2; point B, p = 0.3 and q = 0.3; point C, p = 0.05 and q = 0.6. For each point give the optimal discriminator’s output and the contribution p log D* + q log(1 − D*) to the value. Which point shows the generator producing temperatures the river rarely has?'}</Prose>
        <details><summary>Hint</summary><Prose>{'D* is the share of p in p + q at that point. Use natural logarithms.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'A: D* = 0.8/1.0 = 0.8; contribution 0.8 log 0.8 + 0.2 log 0.2 = −0.1785 − 0.3219 = −0.5004. B: D* = 0.5; contribution 0.6 log 0.5 = −0.4159. C: D* = 0.05/0.65 = 0.0769; contribution 0.05 log 0.0769 + 0.6 log 0.9231 = −0.1282 − 0.0480 = −0.1763. Point C is where the generator overproduces: q is twelve times p, so the best discriminator calls almost everything there fake. Point B is matched, D* = 1/2. A tempting slip is to read the contributions as “how good” each point is; they are pieces of an integral, and the generator is judged by the whole integral, −log 4 + 2 JS.'}</Prose></details>
      </section>

      <section className="gn-practice" data-lesson-exercise>
        <H3>{'2. Which samples get pushed?'}</H3>
        <Prose>{'A discriminator gives logits −4, 1 and 3 to three generated samples. For each sample give D, the minimax loss log(1 − D) and its push (the size of its slope in the logit), and the non-saturating loss −log D and its push. Which sample does each loss push hardest, and why does that matter early in training?'}</Prose>
        <details><summary>Hint</summary><Prose>{'D = σ(a). The minimax slope is −D and the non-saturating slope is D − 1.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Logit −4: D = 0.018; minimax −0.0181, push 0.018; non-saturating 4.0181, push 0.982. Logit 1: D = 0.7311; minimax −1.3133, push 0.7311; non-saturating 0.3133, push 0.2689. Logit 3: D = 0.9526; minimax −3.0486, push 0.9526; non-saturating 0.0486, push 0.0474. The minimax loss pushes hardest on the sample that already fools the discriminator (logit 3) and hardly at all on the clearly fake one; the non-saturating loss does the opposite. Early in training most samples look like the first one, so the minimax loss gives the generator almost nothing to learn from.'}</Prose></details>
      </section>

      <section className="gn-practice" data-lesson-exercise>
        <H3>{'3. Two moves of the Dirac game by hand'}</H3>
        <Prose>{'Play the Dirac game of section 8 from θ = −0.6, ψ = 0.5 with learning rate 0.2. Compute two alternating steps (discriminator first, then the generator with the new ψ) and two simultaneous steps, giving θ, ψ and the distance from the equilibrium after each. Which rule has moved further from the equilibrium?'}</Prose>
        <details><summary>Hint</summary><Prose>{'The discriminator adds learning rate × (−θ σ(ψθ)) to ψ; the generator subtracts learning rate × (−ψ σ(ψθ)) from θ. The starting distance is √(0.36 + 0.25) = 0.7810.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Alternating, step 1: ψθ = −0.3 and σ(−0.3) = 0.4256, so ψ becomes 0.5 + 0.2 × 0.6 × 0.4256 = 0.5511; then with the new ψ, ψθ = −0.3307, σ = 0.4181, and θ becomes −0.6 + 0.2 × 0.5511 × 0.4181 = −0.5539. Distance 0.7813. Step 2: θ = −0.5039, ψ = 0.5981, distance 0.7821. Simultaneous, step 1: both use σ(−0.3) = 0.4256, giving θ = −0.6 + 0.2 × 0.5 × 0.4256 = −0.5574 and ψ = 0.5511, distance 0.7838. Step 2: θ = −0.5107, ψ = 0.5983, distance 0.7867. The simultaneous path has moved further out, as the spiral predicts; the alternating distance barely changes, as a cycle does. Neither moved closer.'}</Prose></details>
      </section>

      <section className="gn-practice" data-lesson-exercise>
        <H3>{'4. Diagnose a PyTorch training loop'}</H3>
        <Prose>{'A teammate’s loop calls '}<C>{'opt_d.zero_grad()'}</C>{' and '}<C>{'opt_g.zero_grad()'}</C>{' once at the top of each iteration. The discriminator step computes '}<C>{'fake = G(z)'}</C>{' without '}<C>{'detach'}</C>{', then '}<C>{'loss_d.backward()'}</C>{' and '}<C>{'opt_d.step()'}</C>{'. The generator step then computes '}<C>{'loss_g = bce(D(G(z2)), ones)'}</C>{', calls '}<C>{'loss_g.backward()'}</C>{' and '}<C>{'opt_g.step()'}</C>{'. Training is erratic. What gradient does the generator actually follow, and what are the two fixes?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Gradients accumulate in .grad until something zeroes them. Which backward passes reach the generator’s parameters before opt_g.step()?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Without detach, loss_d.backward() also fills the generator’s .grad with the gradient of the discriminator’s loss with respect to the generator’s weights. Nothing clears it before the generator step, so opt_g.step() follows the sum of that gradient and the non-saturating gradient. The first part moves the generator to lower the discriminator’s loss, that is, to make its fakes easier to spot: it works against the generator’s own objective. Fix one: use fake = G(z).detach() in the discriminator step, so that backward pass stops at the generated visits. Fix two: call opt_g.zero_grad() immediately before loss_g.backward() (and opt_d.zero_grad() immediately before loss_d.backward(), because loss_g.backward() leaves gradients in the discriminator too). Either fix alone stops the wrong term here; both together make each update depend only on its own loss.'}</Prose></details>
      </section>

      <section className="gn-practice" data-lesson-exercise>
        <H3>{'5. Give each player its own learning rate'}</H3>
        <Prose>{'Copy '}<C>{'museum_common.py'}</C>{', '}<C>{'visits.json'}</C>{' and '}<C>{'gan_numpy.py'}</C>{'. Change the programme so the discriminator’s Adam uses learning rate 0.004 and the generator’s 0.001, the idea behind the two time-scale rule, and change nothing else. Run it with no options (stop it from overwriting training.json, or run it in a copy of the folder). Success criteria: your share of tours, fidelity and coverage at step 3000 and your D(0.75 h) and D(2.0 h) match the solution, and you can say whether the coverage trace looks steadier than the original run’s.'}</Prose>
        <details><summary>Hint</summary><Prose>{'The two optimizers are created on one line near the top: '}<C>{'Adam(G.params(), lr=2e-3), Adam(D.params(), lr=2e-3)'}</C>{'. This edit does not change the random number stream, so your run sees the same mini-batches.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'At step 3000: share of tours 0.44, fidelity 1.00, coverage 0.74; D(0.75 h) = 0.506 and D(2.0 h) = 0.497. The coverage trace at steps 500 to 3000 reads 0.75, 0.93, 0.93, 0.75, 0.80, 0.74 against 0.84, 0.93, 0.88, 0.70, 0.83, 0.57 in the run of section 6: it ends higher here, but it still moves by almost 0.2, so one run does not show that the change cures the drift. A fair comparison would repeat both settings over several seeds.'}</Prose></details>
      </section>

      <section className="gn-practice" data-lesson-exercise>
        <H3>{'6. Two parcel-weight generators'}</H3>
        <Prose>{'A courier compares two generators of parcel weights for a warehouse simulator, against 1,000 held-out parcels whose weights form a large group of light parcels and a small group of heavy ones. Generator A: Fréchet distance (weight as the feature) 0.004, fidelity 0.91, coverage 0.99. Generator B: Fréchet distance 0.05, fidelity 0.99, coverage 0.64. A Parzen estimate ranks A above B at one width and B above A at another. Write a short report: what each generator probably does wrong, which you would use for a simulator that must include heavy parcels, and what you would check next.'}</Prose>
        <details><summary>Hint</summary><Prose>{'What can a distance that compares only means and spreads miss? Which failure does high fidelity with low coverage usually mean?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'An acceptable report: A matches the overall mean and spread (small Fréchet distance) and reaches almost every real parcel, but about one sample in eleven is unrealistic, probably weights between the two groups: the behaviour of a single wide distribution. B produces realistic weights but misses about a third of real parcels, most likely the heavy group or the tails, the pattern of partial mode collapse. Its larger Fréchet distance agrees. The Parzen disagreement says only that the estimate depends on the width, so it should not decide. For a simulator that needs heavy parcels, A is the safer choice, with its in-between samples noted. Next checks: plot both sample histograms over the real weights, count each generator’s samples in the heavy group, and repeat the measures with other seeds and k. Other conclusions are acceptable if each number is tied to the question it answers.'}</Prose></details>
      </section>

      <section className="gn-practice" data-lesson-exercise>
        <H3>{'7. A generator that misses completely'}</H3>
        <Prose>{'Real bus-arrival offsets are spread evenly between −2 and 0 minutes; a generator produces offsets spread evenly between 3 and 5 minutes. What is the optimal discriminator on each interval, what is JS, and what is max V? If the generator shifts to between 1 and 3 minutes, which of these change, and what does that say about training this generator with the minimax loss against a near-perfect discriminator?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Where only one density is nonzero, p/(p + q) is 0 or 1. Use max V = −log 4 + 2 JS and the largest value JS can take.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'D* = 1 on (−2, 0) and 0 on (3, 5). The supports do not overlap, so JS = log 2 and max V = −log 4 + 2 log 2 = 0: every term of the integral is 0 log 1 or 0 log 0, taken as 0. After the shift to (1, 3) the supports still do not overlap, so D*, JS and max V stay the same. The generator is closer but the value cannot tell, which is the flat region of section 4; with a near-perfect discriminator the minimax loss gives it almost no gradient. The non-saturating loss, a discriminator that is not perfect, or a distance that measures how far the mass must move (the Wasserstein critics of the variants lesson) are the usual ways out.'}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{'Further learning'}</H2>
      <ul>
        <li><a href="https://arxiv.org/abs/1701.00160">{'Goodfellow, NIPS 2016 Tutorial: Generative Adversarial Networks'}</a>{'. A long, readable tutorial by the method’s inventor. Section 3.2 compares the minimax, non-saturating and maximum-likelihood generator losses with a figure of all three; section 5 discusses non-convergence and mode collapse; the exercises in section 7 include the optimal discriminator and a two-number game. Read after sections 5 and 8.'}</li>
        <li><a href="https://d2l.ai/chapter_generative-adversarial-networks/gan.html">{'Zhang, Lipton, Li and Smola, Dive into Deep Learning: Generative Adversarial Networks'}</a>{'. A runnable chapter with a two-dimensional Gaussian example and a Fashion-MNIST generator in PyTorch, using the same detached-fakes discriminator step and label-1 generator loss as this lesson. Good next practice on larger data.'}</li>
        <li><a href="https://developers.google.com/machine-learning/gan/loss">{'Google Machine Learning: GAN loss functions'}</a>{'. A short course page on the minimax and modified minimax losses and the Wasserstein loss; a quick second explanation of section 5.'}</li>
        <li><a href="https://arxiv.org/abs/1406.2661">{'Goodfellow et al., Generative Adversarial Nets (2014)'}</a>{'. Eight pages. With this lesson behind you, section 4 (the optimal discriminator and the JS result) and Algorithm 1 read directly; section 6 lists the disadvantages this lesson met.'}</li>
        <li><a href="https://arxiv.org/abs/1801.04406">{'Mescheder, Geiger and Nowozin, Which Training Methods for GANs do actually Converge? (2018)'}</a>{'. Section 2 is the Dirac game of section 8 with its proofs; later sections analyse gradient penalties. Mathematical, but section 2 is short.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <H2>{'Technical references'}</H2>
      <Prose>{'Pages were read on 17 December 2026.'}</Prose>
      <ul>
        <li>{'Goodfellow, Pouget-Abadie, Mirza, Xu, Warde-Farley, Ozair, Courville and Bengio, '}<a href="https://arxiv.org/abs/1406.2661">{'Generative Adversarial Nets'}</a>{', NeurIPS 2014: value function (eq. 1), alternating k discriminator steps with k = 1 and momentum (Algorithm 1), the saturation remark and log D(G(z)) (section 3), Proposition 1 (D*), Theorem 1 (−log 4 + 2 JSD), Proposition 2 and its scope, Parzen-window evaluation (section 5), disadvantages and the Helvetica scenario (section 6) (sections 1–4, 6, 7 and 9).'}</li>
        <li>{'Goodfellow, '}<a href="https://arxiv.org/abs/1701.00160">{'NIPS 2016 Tutorial: Generative Adversarial Networks'}</a>{': the non-saturating game is not zero-sum (3.2.3); mode collapse attributed to training dynamics (5.1.1); no clearly justified quantitative score (5.2) (sections 5, 7 and 9).'}</li>
        <li>{'Arjovsky and Bottou, '}<a href="https://arxiv.org/abs/1701.04862">{'Towards Principled Methods for Training Generative Adversarial Networks'}</a>{', 2017: perfect discriminators for disjoint supports (Theorems 2.1–2.2), vanishing minimax gradients (Theorem 2.4), the −log D step as the gradient of KL(P'}<sub>{'g'}</sub>{' ‖ P'}<sub>{'r'}</sub>{') − 2 JSD (Theorem 2.5) (sections 4 and 5).'}</li>
        <li>{'Mescheder, Geiger and Nowozin, '}<a href="https://arxiv.org/abs/1801.04406">{'Which Training Methods for GANs do actually Converge?'}</a>{', ICML 2018: the Dirac-GAN (Definition 2.1); simultaneous iterates grow and alternating iterates cycle (Lemmas 2.4–2.5) (section 8).'}</li>
        <li>{'Heusel, Ramsauer, Unterthiner, Nessler and Hochreiter, '}<a href="https://arxiv.org/abs/1706.08500">{'GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium'}</a>{', NeurIPS 2017: FID (eq. 6) on the last pooling layer of Inception-v3 with 50,000 samples; the Inception Score uses no real-sample statistics; separate learning rates for the two players (sections 8 and 9).'}</li>
        <li>{'Zhang, Lipton, Li and Smola, '}<a href="https://d2l.ai/chapter_generative-adversarial-networks/gan.html">{'Dive into Deep Learning, Generative Adversarial Networks'}</a>{' (web edition): optimal discriminator logit as the log density ratio; the non-saturating generator against an optimal critic descends 2 KL(m ‖ p); Adam with β'}<sub>{'1'}</sub>{' = 0.5 (sections 3 and 5).'}</li>
        <li>{'PyTorch '}<a href="https://docs.pytorch.org/docs/2.15/generated/torch.nn.BCEWithLogitsLoss.html">{'BCEWithLogitsLoss'}</a>{' documentation (version 2.15 page): the loss formula, the log-sum-exp form for numerical stability and the default mean reduction; the programmes ran with PyTorch 2.6.0 (section 6).'}</li>
        <li>{'Google Machine Learning, '}<a href="https://developers.google.com/machine-learning/gan/loss">{'GAN loss functions'}</a>{': TF-GAN’s modified minimax loss, '}<C>{'modified_generator_loss'}</C>{' (section 5).'}</li>
      </ul>
      <Prose>{'Runnable files: '}<a href={CODE + 'README.md'} download>{'README.md'}</a>{' explains how to run them and '}<a href={CODE + 'data-provenance.md'} download>{'data-provenance.md'}</a>{' describes how the visits were made. The visits are in '}<C>{'visits.json'}</C>{' and the saved training runs in '}<C>{'training.json'}</C>{' and '}<C>{'training_momentum.json'}</C>{'. Each '}<C>{'.stdout.txt'}</C>{' file is the saved output of a run with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on a laptop CPU.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{'Ready to continue'}</H2>
      <Prose>{'In brief: a GAN trains a sampler, the generator, against a classifier, the discriminator, through one value function that the discriminator raises and the generator lowers. For a fixed generator the best discriminator is p/(p + q), the posterior of “real”, and against it the generator would be minimising 2 JS(p, q) − log 4. JS stops changing once the two distributions stop overlapping, and the minimax generator loss gives little gradient when the discriminator confidently rejects its samples, so generators are trained with −log D(G(z)), which changes the game: against an optimal discriminator it descends KL(q ‖ p) − 2 JS. Training alternates discriminator and generator steps on mini-batches; alternating play can circle instead of converging, and a flat discriminator or a steady loss is not evidence of a good generator. A GAN has no likelihood, so it is judged by its samples: fidelity, coverage and distances between feature statistics, each answering a different question.'}</Prose>
      <Prose>{'You are ready to move on if you can, without the page: write the value function and say what each term rewards; compute D* and its contribution to the value from two densities at a point; explain why JS gives no direction for distributions that do not overlap; compare the pushes of the two generator losses at a given discriminator output; write one alternating iteration in NumPy or PyTorch, including where detach and zero_grad go; trace two steps of the Dirac game; and explain why a single normal can win on a Fréchet distance and still be the wrong model.'}</Prose>
      <Prose>{'Next in this section, '}<a href={lesson('gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix')}>{'GAN Variants (DCGAN, WGAN, StyleGAN, CycleGAN, Pix2Pix)'}</a>{' takes the game to images, replaces JS with a Wasserstein distance and conditions generators on inputs. After it, '}<a href={lesson('mode-collapse-training-stability')}>{'Mode Collapse & Training Stability'}</a>{' returns to the momentum run and the Dirac game with the remedies. A discriminator can also teach a policy to act like an expert; see GAIL in '}<a href={lesson('inverse-rl-imitation-learning-gail-dagger-bc', 'reinforcement-learning') + '#7-match-the-visits'}>{'Inverse RL & Imitation Learning'}</a>{'.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Generative Adversarial Networks (GAN Fundamentals)',
  slug: 'generative-adversarial-networks-gan-fundamentals',
  readTime: '~70 min read + 60 min practice',
  content: GanFundamentalsLesson,
};
