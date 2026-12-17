import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { McDiagnosis, McMinibatch, McRing, McSpectral, McUnroll } from '../../components/lesson-labs/ModeCollapseDrawings.jsx';
import { McCompareLab, McCoverageLab, McDiracLab, McReplayLab } from '../../components/lesson-labs/ModeCollapseLabs.jsx';
import { Table } from '../../components/lesson-labs/ModeCollapseShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/modecollapse.css';

const CODE = '/learn-code/mode-collapse/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="mc-math" role="group" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, module = 'generative-models') => `/learn/path/full-curriculum/${id}?module=${module}`;
const GAN = 'generative-adversarial-networks-gan-fundamentals';
const gan = section => `${lesson(GAN)}#${section}`;
const FOUND = 'generative-modelling-density-likelihood-sampling';
const found = section => `${lesson(FOUND)}#${section}`;
const SNGP = 'spectral-normalization-gradient-penalty';
const sngp = section => `${lesson(SNGP, 'deep-learning-fundamentals')}#${section}`;
const VARIANTS = 'gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix';
const breakable = (t, k) => t.split(/(?<=[._:/])/).flatMap((p, i) => (i ? [<wbr key={`${k}-${i}`} />, p] : [p]));
/** Inline code: breaks only at spaces and after . _ : / ; a flag such as --gamma never breaks. */
const C = ({ children }) => <code>{String(children).split(' ').flatMap((t, k) => [k ? ' ' : null, t.startsWith('-') ? <span key={k} className="mc-nowrap">{t}</span> : breakable(t, k)])}</code>;
const M = InlineMath;

const COUNTS = [
  ['the ring itself', '0.991', '8', '0.978', '0.969'],
  ['three modes only', '0.990', '3', '0.978', '0.366'],
  ['all modes, 4 × too wide', '0.246', '8', '0.290', '0.973'],
  ['a smooth circle', '0.182', '8', '0.204', '0.956'],
];

const DIRAC = [
  ['no remedy', '1.11', '1.1', '1.11'],
  ['R1, γ = 0.3', '0.978', '0.000653', '1.2 × 10⁻³⁵'],
  ['R1, γ = 3', '0.978', '0.0241', '9.7 × 10⁻¹⁹'],
  ['two rates, D/G = 0.25', '0.987', '1', '0.909'],
  ['two rates, D/G = 4', '2.34', '2.63', '4.29'],
  ['unrolled, K = 5', '0.852', '4.5 × 10⁻⁵', '1.1 × 10⁻⁴⁹'],
];

const RESULTS = [
  ['plain', '1, 0, 0, 0, 1', '0.2 to 0.8', '0.00 to 0.05', '1.0×'],
  ['unrolled, K = 5', '8, 8, 8, 8, 8', '8.0 on every seed', '0.71 to 0.84', '4.6×'],
  ['minibatch features', '5, 3, 8, 3, 5', '2.7 to 8.0', '0.17 to 0.94', '5.3×'],
  ['R1, γ = 10', '8, 8, 8, 8, 8', '6.0 to 7.8', '0.60 to 0.78', '1.0×'],
  ['spectral norm', '1, 0, 0, 0, 2', '0.2 to 0.8', '0.00 to 0.06', '1.3×'],
  ['two rates, D 4 × G', '1, 5, 8, 4, 4', '0.2 to 7.3', '0.11 to 0.66', '0.8×'],
];

function ModeCollapseLesson() {
  return <div className="lesson-flow mc-flow">
    <section>
      <Prose>{'In the '}<a href={gan('7-watching-a-run')}>{'GAN fundamentals lesson'}</a>{' one training run ended with every generated museum visit inside one narrow band of durations, and the band kept moving. Each sample looked like a plausible visit; together they described almost none of the museum’s visitors. That failure has a name, '}<strong>{'mode collapse'}</strong>{', and it is the most common way a GAN goes wrong: a digit generator that draws beautiful 1s and no 7s, a face generator with three faces. This lesson takes it apart on a problem small enough to see completely, eight groups of points on a ring, where every claim can be counted.'}</Prose>

      <Prose opening="summary"><strong>{'You will learn to'}</strong>{' measure mode collapse as coverage on a mixture with known groups, and say why a high share of good samples does not rule it out; explain why it happens, from the generator’s best reply to a fixed discriminator and the rotating dynamics of the game; diagnose it in a run whose losses look perfect; state unrolling, minibatch features, the R1 penalty, spectral normalisation and two learning rates as changes to the game, and check on the two-number game which of them remove the rotation; implement each with tensor operations and autograd; and run and read a comparison of all of them on one problem, one budget and five seeds, without claiming more than the seeds show.'}</Prose>

      <Prose opening="prerequisites"><strong>{'Prerequisites:'}</strong>{' '}<a href={lesson(GAN)}>{'Generative Adversarial Networks (GAN Fundamentals)'}</a>{' (the value function, the best discriminator D* = p/(p + q), the non-saturating generator loss, alternating updates in PyTorch, the momentum run that collapsed, and the two-number “Dirac” game in which alternating steps circle the equilibrium and simultaneous steps spiral away) and '}<a href={lesson(FOUND)}>{'Generative Modelling: Density, Likelihood & Sampling'}</a>{' (fidelity and coverage, and how to count them with k-nearest-neighbour discs; the words are used exactly as defined there). Section 5 links '}<a href={lesson(SNGP, 'deep-learning-fundamentals')}>{'Spectral Normalization & Gradient Penalty'}</a>{' for the details of power iteration and the Wasserstein gradient penalty.'}</Prose>

      <Prose opening="route">{'Read sections 1 to 4 in order: the ring and how to count coverage, a plain GAN losing the ring, why it loses it, and how to tell from a run. Section 5 states each remedy and tests it on the two-number game first; its derivation of the R1 eigenvalues is a deeper part you can return to. Section 6 is the comparison under one budget, and section 7 checks the same failure on real measurements. There are four labs: counting coverage (section 1), a replay of two saved runs (section 2), the two-number game with remedies (section 5) and the comparison (section 6). Every number on the page is printed by a programme in the lesson’s folder; the training runs take one to six minutes each on a laptop CPU and download nothing.'}</Prose>
    </section>

    <section>
      <H2>{'1. Eight modes, and how to count what a generator covers'}</H2>

      <Prose>{'To study collapse we need data whose groups we know exactly. The standard choice, used by Metz and colleagues for unrolled GANs and by most later papers, is a ring of eight round Gaussian bumps. Each bump is a '}<strong>{'mode'}</strong>{': a region where the data pile up, separated from the others by empty space. Here are 400 points from it.'}</Prose>

      <McRing />

      <Prose>{'The eight centres sit on a circle of radius 2, 45° apart, and every mode holds one eighth of the data. Mode 0 is at (2, 0), on the positive x axis. Around each centre the points spread with standard deviation 0.05 in every direction, so nearly all of them lie within 0.15 of their centre, three standard deviations. That distance gives a simple test for one generated point: it is a '}<strong>{'good sample'}</strong>{' if it lies within 0.15 of the nearest centre, as the violet point inside the white disc does.'}</Prose>

      <Prose>{'Two numbers then describe a whole set of generated points. The '}<strong>{'good share'}</strong>{' is the fraction of points that are good samples: the fidelity side, in the language of the '}<a href={found('6-fidelity-and-coverage-what-samples-show-that-likelihood-hides')}>{'foundation lesson'}</a>{'. The number of '}<strong>{'modes covered'}</strong>{' counts modes that receive at least 1% of all generated points as good samples: the coverage side. The 1% rule is ours. The papers that introduced the count call a mode lost only when no generated point lands within three standard deviations of it, as the PacGAN paper describes, but with 2,000 samples a single stray point would then count as covering a mode. One more fact sets expectations: for one round Gaussian in two dimensions the share of points within three standard deviations is 1 − e'}<sup>{'−9/2'}</sup>{' = 0.9889, so even perfect samples have a good share of about 0.99, not 1.'}</Prose>

      <Program file="ring_common.py" />

      <Prose>{'The shared module holds the ring, the counts and the networks used for the rest of the lesson; its training step and the remedies are explained in the sections that use them. The function '}<C>{'coverage'}</C>{' does the counting: it measures each sample’s distance to all eight centres, keeps the nearest, and tallies good samples per mode. The counting programme applies it to four made-up generators, and also counts fidelity and coverage the k-nearest-neighbour way of the foundation lesson, with k = 3, which needs no centres at all.'}</Prose>

      <Program file="count_coverage.py" />
      <Output file="count_coverage.py.stdout.txt" />

      <div className="mc-table-wide">
        <Table label="Good share, modes covered and k-NN fidelity and coverage for four made-up generators on the ring" headers={['Generator', 'Good share', 'Modes covered', 'k-NN fidelity', 'k-NN coverage']} rows={COUNTS} />
      </div>

      <Prose>{'Read the second row first. A generator that produces only three of the eight modes, each perfectly, has a good share of 0.990, as high as the data themselves: every one of its points is realistic. Only the coverage count, 3 of 8, sees that five modes are missing. This is mode collapse measured: fidelity intact, coverage gone. The third and fourth rows fail the other way. A generator that blurs every mode four times too wide, or one that spreads its points evenly around the circle, covers all eight modes but produces mostly points between or around them, with good shares of 0.246 and 0.182. The k-NN columns tell the same story without knowing where the centres are (coverage 0.366 for the three-mode generator, fidelity 0.290 and 0.204 for the blurred ones), which is how real data, whose modes nobody knows, are checked in section 7.'}</Prose>

      <Prose>{'The lab asks the question of this section: which modes does a generator cover, and does a high share of good samples tell you? The generator is a mixture over the modes you switch on, each with the spread the slider sets, in multiples of the data’s 0.05; its 400 points come from fixed random numbers, so changing a setting moves them rather than redrawing them. Switch modes on or off with the numbered buttons or by pressing a mode’s disc in the drawing.'}</Prose>

      <McCoverageLab />

      <Prose>{'With all eight modes at spread 1 the generator is the data distribution, and the readout shows a good share near 99% and 8 modes covered. Switch off modes 3 to 7: the good share does not move, because every point the generator still makes is a good one, while coverage drops to 3. Then switch them back on and raise the spread to 4. Coverage stays at 8 and the good share falls to about a quarter. Neither number alone describes the generator; together they separate the two ways of being wrong. Collapse is the first: many different noise values mapped to the same few places.'}</Prose>
    </section>

    <section>
      <H2>{'2. A plain GAN on the ring'}</H2>

      <Prose>{'Now train a real GAN on the ring. The networks follow the ring experiment of Metz and colleagues: the generator turns 16 noise numbers into a point (x, y) through two hidden layers of 128 ReLU units; the discriminator divides its input by 4, which brings the ring to about −0.5 to 0.5, and has one hidden layer of ReLU units and a logit output; the paper does not give that layer’s width, and 128 is this lesson’s choice. Both use Adam with learning rate 0.001 and β'}<sub>{'1'}</sub>{' = 0.5, batches of 128 real and 128 generated points, one discriminator step then one generator step, and the non-saturating generator loss −log D(G(z)), exactly the loop of the '}<a href={gan('6-alternating-updates-on-mini-batches')}>{'fundamentals lesson'}</a>{'. The method '}<C>{'GAN.step'}</C>{' in the shared module is that loop. Every 250 steps the training programme turns the same 2,000 fixed noise values into points and counts them, so that a change between checkpoints comes from the generator and not from new random numbers.'}</Prose>

      <Program file="train_ring.py" />
      <Output file="train_ring_plain_seed0.stdout.txt" />

      <Prose>{'Look at the column of good samples per mode. At step 250 all 49 good samples are at mode 1; at step 500, 194 at mode 2; then none for a while; then mode 1 again at step 1750, mode 3 at 2250, mode 6 at 2750. At no checkpoint does the generator cover more than one mode, and much of the time its points sit between modes, so no mode gets any. The 2,000 points are not scattered: they move together. The lab replays this run, and a healthier one, with the discriminator drawn as a map. Its question: where are the samples, and where does the discriminator say “real”?'}</Prose>

      <McReplayLab />

      <Prose>{'In the plain run, from step 250 on, the 150 samples shown are always bunched in a short arc of the ring; the lower panel shows them as one tall bar or two. The map shows the discriminator’s answer: rose where D(x) is below 0.5 (“fake”), cyan where it is above (“real”). The differences are small, D stays between about 0.42 and 0.58 on the ring, but the pattern is consistent. Step to 2250: the samples bunch at 134°, near mode 3; D is lowest around 40°, behind them, and highest at 230°, 96° anticlockwise ahead of them. Step through the checkpoints and the same arrangement repeats: at every checkpoint from 250 to 6000, D’s highest point on the ring lies between 45° and 119° anticlockwise ahead of the bunch. Between steps 250 and 1750 the bunch travels once all the way round, from 40° through 92°, 109°, 167°, 241° and 328° back to 40°. Metz and colleagues describe their plain GAN on the ring in the same words: it rotates through the modes and never spreads out.'}</Prose>

      <Prose>{'Switch to the R1 run, which is the same network with one penalty added to the discriminator (section 5). Its samples start spread over much of the ring, cover all eight modes by step 1250, and stay spread; its discriminator map is flat: between 0.48 and 0.50 everywhere on the grid at steps 1250 and 1500, and between 0.49 and 0.50 from step 1750 on. A flat discriminator gives no direction to chase. The next section explains why the plain run chases.'}</Prose>
    </section>

    <section>
      <H2>{'3. Why the generator chases'}</H2>

      <Prose>{'Start from what the generator is asked to do in one step. The discriminator is held fixed, and the generator lowers its loss, the average of −log D(G(z)) over noise values z. Suppose for a moment that the generator could do anything at all. The loss is an average of one number per sample, and each number is smallest where D is largest, so the best reply to a fixed discriminator is to send every noise value to the single place D likes most. Metz and colleagues put it exactly: the optimal generator for a fixed discriminator is a point mass at the place the discriminator considers most real. A generator step does not jump there; it moves each sample a little uphill on D:'}</Prose>

      <MathBlock label="The generator's gradient pushes each sample along the slope of log D at its own position">{'\\begin{aligned}&\\nabla_{\\theta}\\,\\mathbb{E}_z\\big[-\\log D(x)\\big]\\\\&=-\\mathbb{E}_z\\big[J_\\theta(z)^{\\top}g(z)\\big],\\\\&x=G_\\theta(z),\\\\&g(z)=\\nabla_x\\log D(x).\\end{aligned}'}</MathBlock>

      <Prose>{'Read it from the last line up. x is the sample the generator makes from z, and '}<M>{'g(z)'}</M>{', the slope of log D at that sample, is the direction in the plane in which D rises fastest at that sample’s position; '}<M>{'J_\\theta(z)'}</M>{' is the generator’s Jacobian, how the sample moves when the weights θ move; the transpose carries the push from the plane back to the weights, and the average adds up the pushes of all samples. Two facts turn this into collapse. First, every sample is pushed towards higher D and nothing in the loss rewards samples for being different from each other; Salimans and colleagues describe the result as all outputs racing towards the single point the discriminator currently believes is most realistic. Second, the generator is one smooth function with shared weights, so samples that are close together get almost the same push and move together. A bunch, once formed, stays a bunch.'}</Prose>

      <Prose>{'Now the discriminator moves. Its best reply to the bunch is the D* of the fundamentals lesson, p/(p + q): where the generator puts a lot of mass, q is large and D* is small. So the discriminator lowers its score where the bunch is, which leaves its highest score somewhere else, ahead of the bunch on the ring in this run, and the generator’s next steps carry the bunch there. Each player is always replying to where the other was, not to where it is going. That is the pattern of the '}<a href={gan('8-why-alternating-updates-can-circle')}>{'Dirac game'}</a>{': one generator position and one discriminator slope, each step set by the other player’s position, a rotation rather than a descent. On the ring the generator position is the bunch’s angle and the slope is D’s tilt along the ring, which is why the replay shows a bunch travelling round and round.'}</Prose>

      <Prose>{'Goodfellow’s 2016 tutorial gives the same explanation in terms of the order of play. The game asks for min over G of max over D: the generator is judged by the best discriminator against it, and the best defence against a discriminator that will reply is to cover everything. Reversing the order, max over D of min over G, puts the generator’s minimisation in the inner loop, and the inner minimum for a fixed discriminator is the point mass. Gradient steps taken in turn do not prefer either order, and the tutorial observes that in practice they often behave like the second. It also argues that collapse is not caused by the choice of divergence: GANs built to minimise other divergences collapse too. Changing what the game measures is therefore not the only, or obviously the right, fix; the remedies of section 5 mostly change how the players see and move.'}</Prose>

      <Prose>{'One honest caveat about the picture: our discriminator is weak. On the ring its outputs stay within 0.08 or so of 1/2, far from the confident D* of a perfect classifier. The chase needs only a consistent tilt, not confidence, and that tilt is what the replay shows.'}</Prose>
    </section>

    <section>
      <H2>{'4. Diagnosing collapse from a run'}</H2>

      <Prose>{'In practice nobody watches a ring. They watch loss curves, so the useful question is what those curves show during the rotation. Here are both saved runs together.'}</Prose>

      <McDiagnosis />

      <Prose>{'The collapsed run and the healthy run have practically the same losses: from the first checkpoint on, both D losses stay within about 0.02 of log 4 = 1.386 and both G losses within about 0.03 of log 2 = 0.693, and neither run’s curves move in a way that tells it apart from the other. log 4 and log 2 are exactly the values of a discriminator that says 1/2 to every point, real or generated. In the fundamentals lesson that reading already turned out not to mean the generator was finished; here it holds while the generator is a single moving bunch. The reason is what the losses measure: how well the current discriminator separates the current batch from real data. During the chase that is always about the same, because the discriminator never catches up and never falls far behind. The losses describe the duel, not the coverage. (For the R1 run the printed D loss includes the penalty, which is too small to show at this precision.)'}</Prose>

      <Prose>{'What does work, in order of cost:'}</Prose>

      <ol className="mc-steps">
        <li>{'Look at samples from fixed noise every few hundred steps. On images, a grid of samples from the same noise values shows collapse as rows of near-identical pictures and drift as the same picture changing between checkpoints.'}</li>
        <li>{'Track a coverage measure on those samples over time: modes covered where the groups are known, as here; k-NN coverage against held-out data, or the share of classes a trained classifier finds in the samples, where they are not. A single checkpoint can mislead: the plain run’s good share reached 0.242 at step 5000, with all of those samples in one mode.'}</li>
        <li>{'Watch the discriminator’s scores on real and generated batches separately, not only their combined loss, and the spread of its scores over the data: the plain run’s discriminator ranges over 0.42 to 0.58 on the ring while the healthy one is flat.'}</li>
        <li>{'Repeat with another seed before believing either a failure or a success. Section 6 shows how much the same settings can vary.'}</li>
      </ol>

      <Output file="train_ring_r1_seed1.stdout.txt" />

      <Prose>{'The healthy run’s log is the same programme with '}<C>{'--method r1 --gamma 10 --seed 1'}</C>{'. Its loss columns stay as close to log 4 and log 2 as the plain run’s do; its per-mode columns fill up from step 1250 on, with dips at steps 3250 and 4500 where one or two modes thin out and come back. Those dips are visible only in the counts.'}</Prose>
    </section>

    <section>
      <H2>{'5. Remedies as changes to the game'}</H2>

      <Prose>{'Section 3 located the problem in how the players see and move: the generator replies only to the current discriminator, the discriminator judges one sample at a time, and the two keep rotating. Each standard remedy changes one of those things. For each we first ask the cheapest possible question, on the Dirac game of the fundamentals lesson: does it remove the rotation? That game has one number per player. Every real point is 0, the generator puts every sample at θ, the discriminator is D(x) = σ(ψx), and its value is V(θ, ψ) = −log 2 + log σ(−ψθ). The discriminator raises V by changing ψ, the generator lowers it by changing θ, and with alternating steps at learning rate 0.5 the pair circles the equilibrium θ = ψ = 0 forever. The programme below plays the same game with each remedy in turn, starting from θ = 1, ψ = 0 for 1000 steps. Because a circling path is not a perfect circle, it reports the largest distance from the equilibrium over the ten steps up to each checkpoint.'}</Prose>

      <Program file="dirac_remedies.py" />
      <Output file="dirac_remedies.py.stdout.txt" />

      <div className="mc-table-wide">
        <Table label="Largest distance from the equilibrium of the Dirac game near steps 10, 100 and 1000, for several remedies" headers={['Setting', 'Step 10', 'Step 100', 'Step 1000']} rows={DIRAC} />
      </div>

      <Prose>{'Without a remedy the distance stays at 1.1: the cycle. The R1 penalty and unrolling both shrink it to zero, by step 100 for most settings. Two learning rates do not: with the discriminator four times slower the path still circles (0.909 after 1000 steps), and four times faster it grows. The rest of this section explains each line, then the lab lets you play them.'}</Prose>

      <H3>{'5.1 Unrolling: the generator sees the reply coming'}</H3>

      <Prose>{'The chase happens because the generator replies to the discriminator as it is now. Metz and colleagues let it reply to the discriminator as it will be. Before each generator update, make K copies of the discriminator’s next steps, '}<M>{'\\theta_D^1,\\dots,\\theta_D^K'}</M>{', starting from its current weights '}<M>{'\\theta_D^0=\\theta_D'}</M>{' and each computed on the current samples, and score the generator against the last one. Here is one such update next to a plain one.'}</Prose>

      <McUnroll />

      <Prose>{'In symbols, the generator minimises a surrogate loss, the ordinary loss evaluated at the look-ahead weights, which depend on the generator through the samples:'}</Prose>

      <MathBlock label="The unrolled surrogate loss">{'\\begin{aligned}&f_K(\\theta_G,\\theta_D)=\\\\&\\;f\\big(\\theta_G,\\,\\theta_D^K(\\theta_G,\\theta_D)\\big).\\end{aligned}'}</MathBlock>

      <Prose>{'Its gradient has two parts, which are the two dashed paths of the drawing:'}</Prose>

      <MathBlock label="The gradient of the unrolled loss has a direct term and a term through the look-ahead steps">{'\\begin{aligned}&\\frac{df_K}{d\\theta_G}=\\frac{\\partial f}{\\partial\\theta_G}\\\\&\\;+\\frac{\\partial f}{\\partial\\theta_D^K}\\,\\frac{d\\theta_D^K}{d\\theta_G}.\\end{aligned}'}</MathBlock>

      <Prose>{'The first term is plain GAN training evaluated at the look-ahead discriminator. The second says how the discriminator would react if the samples moved. When the generator starts to pile its samples onto one place, the look-ahead discriminator lowers its score there, so the second term pushes back against the piling up. Metz and colleagues point out that both ends of K agree with something familiar: K = 0 is the ordinary GAN, and as K grows large the look-ahead discriminator becomes optimal, the second term vanishes, and the generator is following the min-max objective it was supposed to follow all along. They also stress the difference from taking k discriminator steps per generator step, the knob of the 2014 algorithm: those steps change the real discriminator, and the generator still sees only the first term.'}</Prose>

      <Prose>{'In the code, '}<C>{'unrolled_logits'}</C>{' takes the real discriminator’s weights and its Adam state, then runs K Adam steps of its own by hand, with '}<C>{'create_graph=True'}</C>{' so that each step stays in the autograd graph. The generator’s loss is computed with the last look-ahead weights and backpropagated through all K steps into the generator; the look-ahead weights are then thrown away and the real discriminator takes its usual single step. Metz and colleagues unrolled Adam too. The price is K extra discriminator passes per generator step, each also differentiated, so the cost grows with K; with K = 5 our runs took 4.6 times as long per step as plain ones. On the Dirac game, '}<C>{'g_grad'}</C>{' does the same thing with numbers: it carries the derivative of each look-ahead ψ with respect to θ forward through the K steps. One look-ahead step already removes the cycle there (distance 0.00239 by step 100), and five do it faster.'}</Prose>

      <H3>{'5.2 Minibatch features: the discriminator sees the batch'}</H3>

      <Prose>{'A discriminator that scores one sample at a time cannot tell 128 copies of one realistic point from 128 different realistic points. Salimans and colleagues give it the batch as side information. Each sample’s hidden features '}<M>{'f(x_i)'}</M>{' are multiplied by a learned tensor T into a small matrix '}<M>{'M_i'}</M>{' with B rows (kernels) of C numbers; for each kernel b, the layer adds up how close sample i is to every other sample in the batch, and passes those B numbers to the next layer beside the sample’s own features:'}</Prose>

      <MathBlock label="Salimans' minibatch features">{'\\begin{aligned}&c_b(x_i,x_j)=\\\\&\\;\\exp\\big(-\\lVert M_{i,b}-M_{j,b}\\rVert_{1}\\big),\\\\&o(x_i)_b=\\textstyle\\sum_{j}c_b(x_i,x_j).\\end{aligned}'}</MathBlock>

      <McMinibatch />

      <Prose>{'In the drawing a collapsed batch gives every sample a closeness near 3, the most its three neighbours can give, and a spread batch gives near 0, so the discriminator can learn to call a batch of near-identical points fake even when each looks real on its own. In the shared module the layer is the '}<C>{'minibatch'}</C>{' branch of '}<C>{'Discriminator.forward'}</C>{', with B = 8 kernels of C = 4 numbers on top of the 128 hidden features. The paper’s sum includes the sample itself, which only adds 1 to every entry; the code leaves it out. Real and generated batches pass through the layer separately, as in the paper. The cost is the distance between every pair of samples in a batch, which grows with the square of the batch size; with batches of 128 our runs took 5.3 times as long per step as plain ones. Minibatch features have no meaning on the two-number game, which has a single generated point, so they do not appear in the table above.'}</Prose>

      <H3>{'5.3 The R1 penalty: no slope at the data'}</H3>

      <Prose>{'Mescheder, Geiger and Nowozin took the Dirac game as their starting point and asked which changes give the rotation a pull towards the equilibrium. Their simplest answer penalises the discriminator for having any slope where the real data are:'}</Prose>

      <MathBlock label="The R1 penalty">{'\\begin{aligned}&R_1(\\psi)=\\\\&\\;\\frac{\\gamma}{2}\\,\\mathbb{E}_{x\\sim p}\\big\\lVert\\nabla_x\\,\\ell_\\psi(x)\\big\\rVert^2.\\end{aligned}'}</MathBlock>

      <Prose>{'Here '}<M>{'\\ell_\\psi(x)'}</M>{' is the discriminator’s logit, the number before the sigmoid, and p is the data distribution; the discriminator maximises its usual objective minus '}<M>{'R_1'}</M>{'. The penalty is zero-centred: it pulls the slope towards 0 at the data, unlike the gradient penalty of WGAN-GP, which pulls the slope’s size towards 1 between real and generated points ('}<a href={sngp('5-gradient-penalty-measure-the-function-where-it-is-sampled')}>{'section 5 of the spectral normalization lesson'}</a>{'). Why should no slope at the data help? At the equilibrium the generator matches the data and the discriminator says the same thing everywhere; any slope at the data is a tilt the generator would chase. The penalty makes tilting there expensive.'}</Prose>

      <Prose>{'On the Dirac game the data are the single point 0 and the logit is ψx, whose slope in x is ψ everywhere, so the penalty is simply γψ²/2. Near the equilibrium σ is about 1/2 and the two players’ moves become linear. Writing the steps as smooth motion, as Mescheder and colleagues do:'}</Prose>

      <MathBlock label="The linearised Dirac game with the R1 penalty">{'\\begin{aligned}&\\dot\\theta=\\tfrac12\\psi,\\\\&\\dot\\psi=-\\tfrac12\\theta-\\gamma\\psi.\\end{aligned}'}</MathBlock>

      <Prose>{'Without the penalty, γ = 0, each variable’s change is set by the other: θ grows when ψ is positive, ψ shrinks when θ is positive. That is a rotation, and the matrix of the system, with rows (0, 1/2) and (−1/2, −γ), has eigenvalues ±i/2 on the imaginary axis: circles, neither growing nor shrinking. The penalty adds −γψ, a friction on ψ alone. The eigenvalues λ solve λ² + γλ + 1/4 = 0:'}</Prose>

      <MathBlock label="Eigenvalues of the linearised R1 game">{'\\lambda=-\\frac{\\gamma}{2}\\pm\\sqrt{\\frac{\\gamma^2}{4}-\\frac14}.'}</MathBlock>

      <Prose>{'For every γ > 0 both have negative real part, so the path spirals inwards (γ below 1) or slides in without rotating (γ of 1 or more). This is Lemma 3.3 of the paper, where the general form has '}<M>{'f\'(0)'}</M>{' in place of our 1/2 and the critical strength is '}<M>{'2|f\'(0)|'}</M>{' = 1. The programme prints the eigenvalues for four strengths, −0.150 ± 0.477i at γ = 0.3, a repeated −0.5 at γ = 1, and −0.086 and −2.914 at γ = 3. Too much friction is slow in its own way: at γ = 3 the slower eigenvalue is −0.086, and the distance at step 100 is 0.0241, behind γ = 0.3. The guarantee also needs a small enough learning rate: at γ = 1 the game converges at learning rates up to 1.5 and diverges at 2.'}</Prose>

      <Prose>{'The lab plays the game with one remedy at a time. Its question: which remedies turn the circle into a path that ends at the equilibrium, and how does their strength change the path? The dashed rose loop is the game without a remedy, for comparison; the amber path is the game with the remedy, 300 alternating steps at learning rate 0.5 from θ = 1, ψ = 0.'}</Prose>

      <McDiracLab />

      <Prose>{'At γ = 0.3 the R1 path spirals in, and the readout’s eigenvalues have a negative real part and an imaginary part. Slide γ to 1 and the spiral straightens into a direct approach, the case with no rotation; at 3 it approaches more slowly again. Set γ to 0 and the amber path lies on the rose loop. Choose unrolled and vary K: every K from 1 to 10 reaches the equilibrium, along different paths. Choose two learning rates: with the discriminator slower (a ratio below 1) the path keeps circling on a closed loop; above 1 the loop slowly widens, and from about 2.5 it widens quickly. Section 5.5 explains why separate rates alone do not damp this game.'}</Prose>

      <Prose>{'On the ring, '}<C>{'r1_penalty'}</C>{' computes the slope of the discriminator’s logit at each real point with '}<C>{'torch.autograd.grad'}</C>{' and '}<C>{'create_graph=True'}</C>{', so that the penalty itself can be differentiated with respect to the discriminator’s weights; the training step adds half of γ times its average to the discriminator’s loss. Only the discriminator pays it. The replay lab of section 2 shows the effect on the R1 run: a discriminator map that is flat within 0.02, nothing to chase. Mescheder and colleagues prove local convergence of R1-regularised training under assumptions spelled out in their paper (among them that the generator can match the data exactly); it is a statement about behaviour near a good equilibrium, not a promise that every run finds one.'}</Prose>

      <H3>{'5.4 Spectral normalisation: a cap on steepness'}</H3>

      <Prose>{'Spectral normalisation, from Miyato and colleagues, limits how steep the discriminator can be anywhere. Each layer’s weight matrix W is divided by its '}<strong>{'spectral norm'}</strong>{' σ(W), the largest factor by which it stretches any input.'}</Prose>

      <McSpectral />

      <Prose>{'With each layer scaled to stretch by at most 1 and ReLU between layers, which never stretches, the whole discriminator’s logit can change at most as fast as its input. Computing σ(W) exactly every step would be expensive, so the paper estimates it by power iteration: keep a vector u, and each step update v ← Wᵀu/‖Wᵀu‖, u ← Wv/‖Wv‖, then σ(W) ≈ uᵀWv. Because W changes little between steps, one iteration per step, reusing the last u, is enough in their experiments. The '}<a href={sngp('3-spectral-normalization-control-the-strongest-stretch')}>{'spectral normalization lesson'}</a>{' develops this in detail, including convolutions; here it is the '}<C>{'weight'}</C>{' method of the shared discriminator. The check below compares that one-step estimate with an exact SVD and with PyTorch’s own '}<C>{'torch.nn.utils.parametrizations.spectral_norm'}</C>{', which by default also runs one power iteration each time the weight is used in training mode.'}</Prose>

      <Program file="spectral_norm_check.py" />
      <Output file="spectral_norm_check.py.stdout.txt" />

      <Prose>{'Both estimates approach the exact 4.780263 from below, ours from 4.778149 after one call, and after normalising, the largest stretch is 1.000100. The two normalised matrices differ by at most 1.25 × 10⁻⁵, because PyTorch ran 15 power iterations when the parametrization was attached and ours started from a random vector. Use the library version in real work; it handles saving, loading and evaluation mode for you. Notice what the cap does not do: it limits how steep the discriminator can be, but a tilt within the cap is still a tilt to chase, and nothing in it is aimed at the rotation. Mescheder and colleagues make a related point about Wasserstein GANs, whose critics are also limited in steepness: with a fixed number of critic steps per generator step, their Lemma 3.1 shows that the Dirac game still does not converge. Whether the cap helps on the ring is a question for the measurements of section 6.'}</Prose>

      <H3>{'5.5 Two time-scales: different learning rates'}</H3>

      <Prose>{'The two time-scale update rule of Heusel and colleagues gives the two players separate learning rates. Their convergence proof treats the discriminator as the fast player that settles for each slowly moving generator, and its assumptions say exactly what that needs: learning rates that shrink over training, with the generator’s shrinking faster than the discriminator’s (a(n) = o(b(n)) in their notation), noise that averages out, and gradients that are Lipschitz, which, as the paper notes, ReLU networks do not satisfy. In practice the rule is used with two constant rates, and constant rates are a different thing. On the Dirac game the table shows it: with the discriminator four times slower the path still circles, on a different closed loop; four times faster, it grows. Mescheder and colleagues’ Lemma 2.5 explains the first case: with two different rates the calculation is the same as in the lemma, with the product of the two rates in place of the square of one, and the alternating update’s eigenvalues stay on the unit circle whenever that product is small enough, whatever the ratio. At learning rate 0.5 that linear analysis predicts a cycle at a ratio of 4 as well, so the growth seen there comes from the nonlinear part of the game, away from the equilibrium. Two rates can still change a real run, by keeping the discriminator closer to its best reply, and section 6 measures it on the ring; the Dirac game says only that they do not remove the rotation by themselves.'}</Prose>

      <Prose>{'The '}<a href={lesson(VARIANTS)}>{'GAN Variants'}</a>{' lesson covers another family of remedies: changing what the game measures, as Wasserstein GANs replace the Jensen–Shannon divergence with a distance that keeps giving directions when generated and real data do not overlap. That addresses the flat region of the fundamentals lesson. Goodfellow’s argument in section 3 is a reason not to expect it to remove collapse by itself.'}</Prose>
    </section>

    <section>
      <H2>{'6. One budget, five seeds'}</H2>

      <Prose>{'Now the comparison, with the rules written down first, because GAN results move a great deal between runs that differ only in their random seed. Every method trains the networks of section 2 for 6,000 discriminator steps and 6,000 generator steps on batches of 128, with Adam at learning rate 0.001 and β'}<sub>{'1'}</sub>{' = 0.5 unless the method itself changes a rate. The budget is the number of steps, not time: section 5 noted that unrolling and minibatch features cost about five times as much per step. Two methods have a setting to choose, the R1 strength γ and the two learning rates. Those were chosen on two validation seeds, 100 and 101, from a short list fixed in advance: γ among 0.1, 1 and 10, and the generator and discriminator rates among (0.0001, 0.001), (0.00025, 0.001) and (0.001, 0.004). The winner on the average number of modes covered over steps 4,000 to 6,000 was kept. Unrolling used K = 5 and minibatch features used 8 kernels of 4 numbers, without tuning. The evaluation seeds, 0 to 4, were run only after those choices.'}</Prose>

      <Output file="compare_remedies_validation.stdout.txt" />

      <Prose>{'The validation runs already show how unreliable one run is. γ = 10 covered all eight modes on both seeds, while γ = 1 and 0.1 did not help at all. The two learning-rate settings that did anything each worked on one seed and failed on the other; (0.001, 0.004) was kept because its average over steps 4,000 to 6,000 was slightly higher, 3.95 modes against 3.65. With two seeds that choice is close to a coin toss. The comparison programme summarises the saved evaluation runs:'}</Prose>

      <Program file="compare_remedies.py" />
      <Output file="compare_remedies.py.stdout.txt" />
      <Output file="time_methods.py.stdout.txt" />

      <div className="mc-table-wide">
        <Table label="Modes covered and good share for six methods over five evaluation seeds, with cost per step" headers={['Method', 'Modes covered at step 6000, seeds 0 to 4', 'Average over steps 4000 to 6000, range over seeds', 'Good share at step 6000', 'Time per step vs plain']} rows={RESULTS} />
      </div>

      <Prose>{'The lab puts every evaluation run on one plot, one dot per seed, placed by its average number of modes covered over steps 4,000 to 6,000. Its question: which differences between methods are larger than the differences between seeds of the same method? Choose a method and a seed, or press a dot, to see that run’s final samples and its coverage over the whole run beside the other four seeds.'}</Prose>

      <McCompareLab />

      <Prose>{'Three groups stand out. Unrolling covered all eight modes on all five seeds from step 3,500 at the latest (the seeds settled at steps 2,750, 3,500, 2,500, 2,250 and 3,500), with good shares between 0.71 and 0.84. R1 covered all eight at step 6,000 on all five seeds too, but its late averages, 6.0 to 7.8, show the dips of section 4: it loses a mode or two for a checkpoint and recovers. Its cost per step was about that of plain training. At the other end, spectral normalisation was no better than plain training at these settings: both covered at most two modes at step 6,000, and both averaged under one mode late in training on every seed. Minibatch features and two learning rates fall between and overlap both ends. Minibatch features covered all eight modes early in every run, but at step 6,000 four of the five seeds were below eight (5, 3, 8, 3 and 5 modes); look at seed 1 or 3. Two learning rates worked on one seed of five.'}</Prose>

      <Prose>{'What the five seeds support is narrower than a ranking. Every unrolled and every R1 run finished above every plain and every spectral-norm run, so on this ring, with these networks and this budget, unrolling and R1 prevented the collapse that plain training showed, and spectral normalisation did not. The order within the groups, unrolling against R1 or minibatch features against two rates, is not settled by five seeds whose ranges overlap. Nor does any of this transfer automatically to other problems: our discriminator is one small layer, the step budget is short, γ was picked from three values on two seeds, and the minibatch and spectral-norm settings were not tuned at all. The literature agrees that such rankings move. The PacGAN paper reports minibatch discrimination covering 4.3 of 8 ring modes on average in its setting but nearly all 25 modes of a grid with the same architecture, and calls it sensitive to the experimental setting; Mescheder and colleagues, who tuned every method on their 2-D problems, found R1 only slightly better than unregularised training there. A remedy that “works” is a claim about a problem, a budget and a spread of seeds.'}</Prose>
    </section>

    <section>
      <H2>{'7. The same failure on real measurements'}</H2>

      <Prose>{'The ring is constructed so that every mode can be counted. Does a plain GAN drop groups of real data too? Fisher’s iris measurements, which come with scikit-learn, give a small test: 150 flowers, 50 of each of three species, with petal length and width in centimetres. Setosa petals are much smaller than the other two species’, so in these two numbers the data form a small separate group and a larger elongated one in which versicolor and virginica overlap. There are no known centres, so fidelity and coverage are counted the k-NN way of the foundation lesson: every generated point gets a disc whose radius is its distance to its third-nearest fellow generated point, and a flower is covered when it lies inside at least one of those discs. The programme trains the plain, R1 and unrolled methods for 3,000 steps on the standardised measurements, three seeds each.'}</Prose>

      <Program file="iris_petals.py" />
      <Output file="iris_petals.py.stdout.txt" />

      <Prose>{'Two of the three plain runs collapsed on real data in the way the ring predicted. Seeds 1 and 2 reach fidelity 1.00, every generated point near some flower, with coverage 0.21 and 0.08: they cover none of the setosa flowers and almost none of the virginica ones, and put everything in part of the versicolor region. Seed 0 is partly spread (coverage 0.59). Every R1 and every unrolled run covered between 0.71 and 0.94 of the flowers, with all three species represented; the weakest species was setosa for unrolling (0.44 to 0.88) and virginica for R1 seed 1 (0.54). Three seeds and 150 flowers make this a small check, not a second benchmark. It does show that the failure counted on the ring, realistic samples covering part of the data, appears on measurements nobody constructed, and that the k-NN counts catch it without knowing where the groups are.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>{'8. Practice'}</H2>

      <Prose>{'Each task uses a new setting or new numbers. Attempt it before opening the hint, and the hint before the solution.'}</Prose>

      <section className="mc-practice" data-lesson-exercise>
        <H3>{'1. Count a square of four modes by hand'}</H3>
        <Prose>{'A test mixture has four modes at the corners of a square, centres (3, 3), (−3, 3), (−3, −3) and (3, −3), each with standard deviation 0.2, so a good sample lies within 0.6 of its nearest centre. A generator produced ten points: (3.1, 2.8), (2.7, 3.3), (3.4, 3.4), (−2.9, 3.2), (−3.5, 2.9), (0.2, 0.1), (3.0, 3.05), (2.6, 2.6), (−3.1, 2.7), (2.9, 3.5). Use the rule that a mode is covered when at least 10% of all points are good samples there. Give the good share, the good samples per mode and the number of modes covered. What has the generator done wrong?'}</Prose>
        <details><summary>Hint</summary><Prose>{'For each point find the nearest centre and its distance √(dx² + dy²). A point near the origin is more than 4 from every centre.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Distances to the nearest centre: (3.1, 2.8) 0.224 to (3, 3); (2.7, 3.3) 0.424; (3.4, 3.4) 0.566; (−2.9, 3.2) 0.224 to (−3, 3); (−3.5, 2.9) 0.510; (0.2, 0.1) 4.03 to (3, 3), not good; (3.0, 3.05) 0.050; (2.6, 2.6) 0.566; (−3.1, 2.7) 0.316; (2.9, 3.5) 0.510. Nine of ten are good, good share 0.9. Per mode: (3, 3) has 6, (−3, 3) has 3, the two lower modes 0. With the 10% rule a mode needs one good point, so 2 of 4 modes are covered. The generator has collapsed onto the upper half: its samples are realistic but two modes are never produced, and it puts twice as many samples at (3, 3) as at (−3, 3). The tempting mistake is to call a 90% good share a good generator.'}</Prose></details>
      </section>

      <section className="mc-practice" data-lesson-exercise>
        <H3>{'2. Which run collapsed?'}</H3>
        <Prose>{'Two runs of a GAN on a mixture of 25 modes on a 5 × 5 grid report, at steps 2,000, 4,000 and 6,000: run A, D loss 1.371, 1.379, 1.384 and G loss 0.712, 0.701, 0.697; run B, D loss 1.383, 1.386, 1.385 and G loss 0.699, 0.694, 0.695. Run A’s fixed-noise samples cover 21, 24 and 25 modes; run B’s cover 1, 1 and 2, in a different place each time. Which run collapsed, could you have told from the losses, and what would you look at next for run B?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Compare both runs’ losses with log 4 = 1.386 and log 2 = 0.693. What do those values say about the discriminator?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Run B collapsed: one or two modes at a time, moving between checkpoints, the rotation of section 2. Its losses are within 0.006 of log 4 and log 2, the values of a discriminator that says 1/2 to everything; run A’s are within about 0.02 of the same values. Nothing in the losses separates them, and run B even looks “more converged”. Next for run B: plot samples from the fixed noise at several checkpoints to confirm one moving bunch, look at the discriminator’s scores over the data (a consistent tilt is the thing being chased), and try another seed before changing the method.'}</Prose></details>
      </section>

      <section className="mc-practice" data-lesson-exercise>
        <H3>{'3. R1 eigenvalues for a steeper game'}</H3>
        <Prose>{'Suppose a variant of the Dirac game has the linearised moves θ̇ = 0.4ψ and ψ̇ = −0.4θ − γψ (the slope of its f at 0 is 0.4 instead of 1/2). Find the eigenvalues for γ = 0.6 and for γ = 0.9, say for each whether the path rotates while it approaches the equilibrium, and find the smallest γ with no rotation.'}</Prose>
        <details><summary>Hint</summary><Prose>{'The matrix has rows (0, 0.4) and (−0.4, −γ). Its eigenvalues solve λ² + γλ + 0.16 = 0.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'λ = −γ/2 ± √(γ²/4 − 0.16). For γ = 0.6: γ²/4 = 0.09, so the square root is of −0.07 and λ = −0.3 ± 0.2646i: a spiral that shrinks (negative real part) while it rotates. For γ = 0.9: γ²/4 = 0.2025 and λ = −0.45 ± 0.2062, that is −0.2438 and −0.6562: both real and negative, so no rotation. The boundary is γ²/4 = 0.16, γ = 0.8, which is 2 × 0.4 = 2|f′(0)|, Mescheder and colleagues’ critical strength.'}</Prose></details>
      </section>

      <section className="mc-practice" data-lesson-exercise>
        <H3>{'4. An unrolled step that is not unrolled'}</H3>
        <Prose>{'A teammate’s unrolled GAN computes the look-ahead discriminator weights in a loop with '}<C>{'torch.autograd.grad(loss, params)'}</C>{', without '}<C>{'create_graph=True'}</C>{', then scores the generator’s fresh samples with the final look-ahead weights and calls '}<C>{'loss_g.backward()'}</C>{'. It trains, costs about five times a plain step, and collapses just like the plain GAN. What gradient does the generator actually receive, and how do you fix it?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Without create_graph, are the look-ahead weights functions of the generator’s weights in the autograd graph? Look at the two terms of the unrolled gradient.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Without create_graph=True the gradients returned by autograd.grad are plain tensors, not parts of the graph, so each look-ahead update is a constant as far as the generator is concerned. The backward pass then reaches the generator only through its samples entering the last discriminator: the first term, the direct derivative of the loss with respect to the generator’s weights at the look-ahead weights. The second term, how the discriminator would react, is gone. That is plain GAN training against a discriminator a few steps ahead, which is close to the k-extra-steps rule of the 2014 algorithm and does nothing against the chase. The fix is create_graph=True in every look-ahead step (and the look-ahead loss must use the generator’s samples without detach), as in unrolled_logits. A check: with K = 1, compare the generator’s gradient with and without create_graph; they must differ.'}</Prose></details>
      </section>

      <section className="mc-practice" data-lesson-exercise>
        <H3>{'5. What does this table support?'}</H3>
        <Prose>{'A blog post compares two remedies, X and Y, on the 25-mode grid with five seeds each and reports modes covered at the last step: X 25, 24, 25, 19, 25 (mean 23.6); Y 23, 24, 22, 24, 23 (mean 23.2). The post concludes “X beats Y”. Write two sentences the table supports, one it does not, and what you would add to the experiment.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Compare the ranges, not only the means. What does the 19 do to X’s mean?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Supported: both methods covered at least 19 of 25 modes on every seed, far from collapse; X reached all 25 modes on three of five seeds and Y never did, while Y was more consistent (22 to 24 against 19 to 25). Not supported: “X beats Y” in general, because the ranges overlap and one poor seed (19) moves X’s mean by more than the gap between the means. To add: more seeds, coverage averaged over the last part of training rather than one checkpoint, the good share alongside coverage, the cost per step, and how each method’s settings were chosen (on separate seeds, from a list fixed in advance). Other answers are acceptable if each claim is tied to what the five numbers show.'}</Prose></details>
      </section>

      <section className="mc-practice" data-lesson-exercise>
        <H3>{'6. A weaker penalty, run for real'}</H3>
        <Prose>{'Copy '}<C>{'ring_common.py'}</C>{' and '}<C>{'train_ring.py'}</C>{'. Train the R1 method with γ = 3 on seeds 0, 1 and 2, with everything else at its default ('}<C>{'python train_ring.py --method r1 --gamma 3 --seed 0'}</C>{' and so on). For each seed report the modes covered at step 6,000 and the good share at step 6,000. Is γ = 3 enough on this problem? Success criteria: your numbers match the solution, and your conclusion says what three seeds can and cannot show.'}</Prose>
        <details><summary>Hint</summary><Prose>{'The training programme prints a line every 250 steps; the last line before the timing is step 6000. Results are reproducible on the same versions of PyTorch and NumPy; other versions can differ slightly.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'At step 6000: seed 0 covers 8 modes with good share 0.716; seed 1 covers 8 with 0.608; seed 2 covers 8 with 0.705. On these three seeds γ = 3 prevented the collapse, so the choice of 10 in section 6 was not the only setting that works: the validation list jumped from 1, which failed, to 10. Three seeds cannot show that γ = 3 is as reliable as γ = 10 (which held on five), nor compare their late averages; a fair statement is that γ = 3 worked on all three seeds tried, and the next step would be the same five evaluation seeds and the average over steps 4,000 to 6,000. If your numbers differ slightly, check the PyTorch and NumPy versions.'}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{'Further learning'}</H2>
      <ul>
        <li><a href="https://arxiv.org/abs/1701.00160">{'Goodfellow, NIPS 2016 Tutorial: Generative Adversarial Networks'}</a>{'. Section 5.1 on non-convergence and 5.1.1 on mode collapse give the min-max against max-min explanation used in section 3, and discuss minibatch features and unrolled GANs as the two early remedies. Read after section 3.'}</li>
        <li><a href="https://arxiv.org/abs/1611.02163">{'Metz, Poole, Pfau and Sohl-Dickstein, Unrolled Generative Adversarial Networks (ICLR 2017)'}</a>{'. Section 2 derives the surrogate loss and its two-term gradient; figure 2 is the ring experiment with and without unrolling, and appendix A gives its networks. Read with section 5.1.'}</li>
        <li><a href="https://arxiv.org/abs/1801.04406">{'Mescheder, Geiger and Nowozin, Which Training Methods for GANs do actually Converge? (ICML 2018)'}</a>{'. Sections 2 and 3 analyse the Dirac game under each regularisation, with a figure of every method’s path; section 4 introduces R1 and R2. Mathematical but short in its main part.'}</li>
        <li><a href="https://arxiv.org/abs/1606.03498">{'Salimans, Goodfellow, Zaremba, Cheung, Radford and Chen, Improved Techniques for Training GANs (2016)'}</a>{'. Section 3 introduces feature matching and minibatch discrimination with a sketch of the layer. A natural next step: feature matching, which this lesson does not test, is a good extension of the comparison.'}</li>
        <li><a href="https://arxiv.org/abs/1712.04086">{'Lin, Khetan, Fanti and Oh, PacGAN: The power of two samples in generative adversarial networks (NeurIPS 2018)'}</a>{'. Another way to let the discriminator see several samples at once, packing them into one input, with a careful discussion of how mode-coverage metrics are defined and where they fail.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <H2>{'Technical references'}</H2>
      <Prose>{'Pages were read on 17 December 2026.'}</Prose>
      <ul>
        <li>{'Goodfellow, '}<a href="https://arxiv.org/abs/1701.00160">{'NIPS 2016 Tutorial: Generative Adversarial Networks'}</a>{': GANs often oscillate (5.1); mode collapse, the Helvetica scenario, min-max against max-min with the generator’s minimisation in the inner loop, collapse not caused by a particular cost function, minibatch features and unrolled GANs (5.1.1) (sections 3 and 5).'}</li>
        <li>{'Metz, Poole, Pfau and Sohl-Dickstein, '}<a href="https://arxiv.org/abs/1611.02163">{'Unrolled Generative Adversarial Networks'}</a>{', ICLR 2017: surrogate loss (eqs. 6–9), parameter updates and unrolled Adam (2.3), the two-term gradient, the point-mass best reply and the difference from k discriminator steps (2.4), the chase (2.5), the ring experiment and its rotation (3.1, figure 2), networks and settings (appendix A) (sections 2, 3 and 5).'}</li>
        <li>{'Salimans, Goodfellow, Zaremba, Cheung, Radford and Chen, '}<a href="https://arxiv.org/abs/1606.03498">{'Improved Techniques for Training GANs'}</a>{', NeurIPS 2016: feature matching (3.1); minibatch discrimination, its formulas and the “race toward a single point” description of collapse (3.2) (sections 3 and 5).'}</li>
        <li>{'Mescheder, Geiger and Nowozin, '}<a href="https://arxiv.org/abs/1801.04406">{'Which Training Methods for GANs do actually Converge?'}</a>{', ICML 2018: the Dirac-GAN (Definition 2.1) and its eigenvalues (Lemmas 2.2, 2.4, 2.5); WGAN with fixed critic steps does not converge on it (Lemma 3.1); the zero-centred penalty γψ²/2, its eigenvalues and critical strength (Lemma 3.3); R1 and R2 (eqs. 9–10) and the realisability assumption (4.2); the 2-D experiments with γ from {1, 3, 10} and R1 slightly better than unregularised training (section 5 and supplement) (sections 5 and 6).'}</li>
        <li>{'Miyato, Kataoka, Koyama and Yoshida, '}<a href="https://arxiv.org/abs/1802.05957">{'Spectral Normalization for Generative Adversarial Networks'}</a>{', ICLR 2018: W/σ(W) (2.1), power iteration with the reused vector and one iteration per step (2.2, appendix A, Algorithm 1) (section 5).'}</li>
        <li>{'Heusel, Ramsauer, Unterthiner, Nessler and Hochreiter, '}<a href="https://arxiv.org/abs/1706.08500">{'GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium'}</a>{', NeurIPS 2017: separate learning rates b(n) and a(n) (eq. 1) and the assumptions of the convergence proof, including a(n) = o(b(n)) and Lipschitz gradients, which ReLU networks do not satisfy (A1, A2) (section 5).'}</li>
        <li>{'Lin, Khetan, Fanti and Oh, '}<a href="https://arxiv.org/abs/1712.04086">{'PacGAN'}</a>{', NeurIPS 2018: mode-counting metrics (a mode is lost when no sample lies within three standard deviations of its centre; high-quality samples), the 2-D ring and grid, minibatch discrimination’s results and sensitivity (Table 1 and the text after it) (sections 1 and 6).'}</li>
        <li>{'PyTorch '}<a href="https://docs.pytorch.org/docs/2.15/generated/torch.nn.utils.parametrizations.spectral_norm.html">{'torch.nn.utils.parametrizations.spectral_norm'}</a>{' documentation (version 2.15 page): signature, one power iteration per access in training mode; the programmes ran with PyTorch 2.6.0 (section 5).'}</li>
        <li>{'scikit-learn '}<C>{'sklearn.datasets.load_iris'}</C>{', version 1.7.2, and its bundled description of Fisher’s data (section 7).'}</li>
      </ul>
      <Prose>{'Runnable files: '}<a href={CODE + 'README.md'} download>{'README.md'}</a>{' explains how to run them and '}<a href={CODE + 'data-provenance.md'} download>{'data-provenance.md'}</a>{' describes the ring, the counting rules, the saved runs and the iris data. The saved runs are in '}<C>{'results.json'}</C>{' (written by '}<C>{'compare_remedies.py --export'}</C>{') and '}<C>{'replay.json'}</C>{' (built from two saved runs by '}<a href={CODE + 'make_replay.py'} download>{'make_replay.py'}</a>{'). Each '}<C>{'.stdout.txt'}</C>{' file is the saved output of a run with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2 on a laptop CPU; timings in them vary from run to run.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{'Ready to continue'}</H2>
      <Prose>{'In brief: mode collapse is high fidelity with low coverage, many noise values mapped to a few places, and on a mixture with known modes it is counted directly as good share and modes covered. It happens because the generator’s best reply to a fixed discriminator is a point mass at the discriminator’s favourite place, a gradient step moves nearby samples together towards it, and the discriminator then lowers its score there, so the bunch is chased around the data instead of spreading: the rotation of the Dirac game. Losses at log 4 and log 2 are compatible with both a collapsed and a healthy run; coverage from fixed noise over time, sample plots and several seeds are the diagnosis. Unrolling lets the generator see the discriminator’s reply and R1 penalises any slope at the data, and both remove the rotation in the Dirac game; minibatch features let the discriminator see the batch; spectral normalisation caps steepness and two constant learning rates change speeds, and neither removes the rotation by itself. On the ring, under one budget and five seeds, unrolling and R1 prevented collapse, spectral normalisation did not at our settings, and minibatch features and two rates worked on some seeds and not others.'}</Prose>
      <Prose>{'You are ready to move on if you can, without the page: count good share and modes covered for a small set of points and explain why each alone misleads; explain the chase from the generator’s best reply and the discriminator’s D*; say why flat losses at log 4 and log 2 do not diagnose a run and what you would track instead; derive the eigenvalues of the R1 Dirac game and say when the path rotates; explain what the second term of the unrolled gradient does and why create_graph is needed; and design a fair comparison of two remedies, including how settings are chosen and how many seeds are run.'}</Prose>
      <Prose>{'Next in the module, '}<a href={lesson('autoencoders-denoising-autoencoders')}>{'Autoencoders & Denoising Autoencoders'}</a>{' begins the variational autoencoder section: models trained by reconstruction and likelihood bounds, which have no adversary to chase and cover their data far more readily, at the price of the blurrier samples their likelihood objective produces. If you skipped it, '}<a href={lesson(VARIANTS)}>{'GAN Variants (DCGAN, WGAN, StyleGAN, CycleGAN, Pix2Pix)'}</a>{' shows the architectures and losses that made GANs work on images.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Mode Collapse & Training Stability',
  slug: 'mode-collapse-training-stability',
  readTime: '~75 min read + 60 min practice',
  content: ModeCollapseLesson,
};
