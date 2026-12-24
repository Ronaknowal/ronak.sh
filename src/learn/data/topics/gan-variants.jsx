import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { GvAdain, GvAverages, GvCycleArchitecture, GvDcganArchitecture, GvDcganRuns, GvDigits, GvPix2pixArchitecture, GvScatter, GvStyleArchitecture, GvTrainedCritic, GvTransport, GvWarp } from '../../components/lesson-labs/GanVarDrawings.jsx';
import { GvCycleLab, GvEarthMoverLab, GvMixLab, GvPix2pixLab, GvRingLab, GvWalkLab } from '../../components/lesson-labs/GanVarLabs.jsx';
import { Table } from '../../components/lesson-labs/GanVarShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/ganvar.css';

const CODE = '/learn-code/gan-variants/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="gv-math" role="group" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, module = 'generative-models') => `/learn/path/full-curriculum/${id}?module=${module}`;
const FUND = 'generative-adversarial-networks-gan-fundamentals';
const fund = section => `${lesson(FUND)}#${section}`;
const FOUND = 'generative-modelling-density-likelihood-sampling';
const SNGP = section => `${lesson('spectral-normalization-gradient-penalty', 'deep-learning-fundamentals')}#${section}`;
/** Inline code with break opportunities after . _ : / - */
const C = ({ children }) => <code>{String(children).split(/(?<=[._:/-])/).flatMap((p, i) => (i ? [<wbr key={i} />, p] : [p]))}</code>;
const M = InlineMath;

const PROBLEMS = [
  ['The minimax value stops changing once real and generated data stop overlapping', 'WGAN, WGAN-GP', '2, 3'],
  ['Fully connected networks do not scale to images; convolutional GANs were unstable', 'DCGAN', '4'],
  ['The noise enters once, at the start, so no input controls a particular scale of the image', 'StyleGAN', '5'],
  ['A plain generator cannot be asked for a particular output, such as the completion of a given image', 'pix2pix (conditional GAN)', '6'],
  ['Pairs of input and desired output are often unavailable', 'CycleGAN', '7'],
];

const RING = [
  ['clip c = 0.001', '3.5 × 10⁻⁹', '1.1 × 10⁻⁸', '91%', '0.26'],
  ['clip c = 0.01', '0.00011', '0.00033', '92%', '0.34'],
  ['clip c = 0.1', '1.38', '2.18 (0.07 to 2.84)', '71%', '0.72'],
  ['gradient penalty', '0.95', '0.99 (0.56 to 1.17)', '—', '0.99'],
];

const DCGAN = [
  ['with', '0', '0.69', '0.86', 'all ten'],
  ['with', '1', '0.71', '0.82', 'all ten'],
  ['with', '2', '0.70', '0.84', 'all ten'],
  ['removed', '0', '0.00', '0.00', 'only 1'],
  ['removed', '1', '0.00', '0.00', 'only 4'],
  ['removed', '2', '0.00', '0.00', 'only 1'],
];

const P2P = [
  ['L1', '0.180', '0.230', '77%'],
  ['cGAN', '0.233', '0.195', '60%'],
  ['L1 + cGAN', '0.182', '0.206', '75%'],
  ['GAN (unconditional)', '0.406', '0.195', '26%'],
  ['L1 + GAN', '0.182', '0.203', '77%'],
];

const CYCLE = [
  ['A', 'quarter turn', 'fully connected', '0', '0.466', '0.483', '7%'],
  ['A', 'quarter turn', 'fully connected', '10', '0.161', '0.487', '5%'],
  ['B', 'thicker strokes', 'convolutional', '0', '0.217', '0.157', '89%'],
  ['B', 'thicker strokes', 'convolutional', '10', '0.099', '0.093', '93%'],
  ['C', 'quarter turn', 'convolutional', '10', '0.021', '0.716', '13%'],
];

const CHOOSE = [
  ['DCGAN', 'architecture for images: strided and transposed convolutions, batch normalization, tanh output', 'any loss; still the JS game', 'which loss to use; collapse is reduced, not ruled out'],
  ['WGAN, WGAN-GP', 'a critic estimating W1, whose slope does not vanish when supports separate', 'a 1-Lipschitz critic, enforced by clipping or a penalty', 'the estimate is only as good as the critic; training can still oscillate'],
  ['StyleGAN', 'a mapping network to w and a style at every layer through AdaIN', 'a constant input, noise inputs, style mixing during training', 'loss and stability come from elsewhere (WGAN-GP or R1)'],
  ['pix2pix', 'a discriminator that judges (input, output) pairs, patch by patch, plus L1', 'paired training data', 'little output variety for one input'],
  ['CycleGAN', 'two generators and a cycle loss instead of pairs', 'two unpaired collections', 'which correspondence is learned; geometric changes'],
];

function GanVariantsLesson() {
  return <div className="lesson-flow gv-flow">
    <section>
      <Prose>{'The museum in '}<a href={lesson(FUND)}>{'GAN Fundamentals'}</a>{' trained a generator to imitate 256 logged visit durations, and a discriminator to tell its durations from real ones. That lesson ended with a working sampler and a list of things the basic recipe does badly: its generator gets no direction when its samples sit far from the data, its networks were never meant for images, and it can only be asked for “some visit”, never for a particular one. The GANs that made the method famous, DCGAN, WGAN, StyleGAN, pix2pix and CycleGAN, are each a repair of one of those weaknesses. This lesson takes them one problem at a time, first on the museum visits and then on small images of handwritten digits.'}</Prose>

      <Prose opening="summary"><strong>{'You will learn to'}</strong>{' say which problem of the basic GAN each variant fixes; compute the earth mover’s distance W1 on a line and explain why its slope survives where the Jensen–Shannon divergence goes flat; draw the best critic for a one-dimensional case and say which way it pushes each sample; compare weight clipping with the gradient penalty from measurements; list the DCGAN architecture rules and trace a transposed convolution; trace AdaIN and read a style-mixing result; explain why an L1 loss gives grey completions and what a conditional, patch-based discriminator adds; and explain what cycle consistency guarantees in unpaired translation, and what it does not.'}</Prose>

      <Prose opening="prerequisites"><strong>{'Prerequisites:'}</strong>{' '}<a href={lesson(FUND)}>{'Generative Adversarial Networks (GAN Fundamentals)'}</a>{' (the value function, the optimal discriminator, the Jensen–Shannon divergence and its flat region, the non-saturating loss, alternating updates, judging a generator by fidelity and coverage) and the vocabulary of '}<a href={lesson(FOUND)}>{'Generative Modelling: Density, Likelihood & Sampling'}</a>{'. Image sections assume convolutions and their output sizes from '}<a href={lesson('convolution-pooling-receptive-fields', 'deep-learning-fundamentals')}>{'Convolution, Pooling & Receptive Fields'}</a>{' and batch normalization from '}<a href={lesson('batch-layer-group-rms-normalization', 'deep-learning-fundamentals')}>{'Batch, Layer, Group & RMS Normalization'}</a>{'. The programmes use PyTorch the way the fundamentals lesson’s '}<C>{'gan_torch.py'}</C>{' did.'}</Prose>

      <Prose opening="route">{'Read section 1, then the two Wasserstein sections (2 and 3) on the museum visits, then the image variants in order: DCGAN (4), StyleGAN (5), pix2pix (6) and CycleGAN (7). Each section has its own lab right after its central drawing. Section 8 compares the five. The derivation of the best critic at the end of section 2 and the hidden-information result at the end of section 7 are deeper branches. Every number on the page is printed by one of the programmes; they run on a laptop CPU, the image ones in about fifteen minutes each, and download nothing.'}</Prose>
    </section>

    <section>
      <H2>{'1. What the basic GAN leaves open'}</H2>

      <Prose>{'The fundamentals lesson trained its GAN on 128 visit durations with two small networks of 16 units each. Five weaknesses showed up there or were named at its end, and each became the starting point of a famous variant:'}</Prose>

      <Table label="Five problems of the basic GAN and the variant that addresses each" headers={['Problem', 'Variant', 'Section']} rows={PROBLEMS} />

      <Prose>{'Two of these are about the training signal, three about what the generator can be made to produce. The first is the one the fundamentals lesson ended on, so it comes first, on the same museum data.'}</Prose>
    </section>

    <section>
      <H2>{'2. WGAN: a distance that keeps pointing'}</H2>

      <Prose>{'Recall the '}<a href={fund('4-what-the-generator-is-then-minimising')}>{'flat region of the Jensen–Shannon divergence'}</a>{': against an optimal discriminator the generator is minimising JS, and JS stops at log 2 once the generated and real visits stop overlapping, however far apart they are. Arjovsky, Chintala and Bottou (2017) proposed to compare the two distributions with a different yardstick: not how well they can be told apart, but how far one has to be moved to become the other.'}</Prose>

      <Prose>{'Take a badly trained generator whose samples all sit near 1.3 hours, in the gap between quick visits and full tours. To turn its pile of mass into the visit distribution, some of the pile must travel left and some right.'}</Prose>

      <GvTransport />

      <Prose>{'Read the upper panel first. The blue pile has to be split: the 60% share that the quick visits need goes left, about half an hour, and the remaining 40% goes right to the tours, about three-quarters of an hour. The cost of a plan is the amount of mass moved times the distance it travels, added up; the cheapest plan’s cost is the '}<strong>{'earth mover’s distance'}</strong>{', also called the Wasserstein-1 distance W1. If the pile were a heap of earth and the visit density a hole of the same volume, W1 is the least work needed to fill the hole.'}</Prose>

      <Prose>{'Formally, a transport plan γ is a joint distribution of pairs (x, y) whose first coordinate has the distribution p of the data and whose second has the generator’s distribution q; it says how much mass goes from where to where. W1 is the cost of the best plan (equation 1 of the WGAN paper):'}</Prose>

      <MathBlock label="The earth mover's distance">{'\\begin{aligned}&W_1(p,q)=\\\\&\\;\\inf_{\\gamma}\\,\\mathbb{E}_{(x,y)\\sim\\gamma}\\\\&\\qquad\\lvert x-y\\rvert .\\end{aligned}'}</MathBlock>

      <Prose>{'On a line the best plan is simple: never cross paths, so the lowest 10% of one distribution goes to the lowest 10% of the other, and so on. That makes W1 the area between the two '}<strong>{'cumulative distribution functions'}</strong>{', F(x), the share of mass below x. This is the lower panel: the orange area is 0.534 hours.'}</Prose>

      <MathBlock label="W1 on a line">{'\\begin{aligned}&W_1(p,q)=\\\\&\\;\\int\\big\\lvert F_p(x)\\\\&\\qquad-F_q(x)\\big\\rvert\\,dx .\\end{aligned}'}</MathBlock>

      <Prose>{'Optimal transport is a subject of its own; the '}<a href={lesson('optimal-transport-wasserstein-distance-sinkhorn', 'math-foundations')}>{'Optimal Transport'}</a>{' lesson computes plans and distances exactly, and the '}<a href={lesson('f-divergences-integral-probability-metrics', 'math-foundations')}>{'f-divergences lesson'}</a>{' contrasts divergences that measure overlap with distances that measure geometry. Here only one property matters. The lab asks the question of this section: when the generator’s samples sit where no visit lies, does the distance still say which way to move? The sliders move and widen a normal generator. Below the densities, the panel marked f* is the critic introduced after the lab; for now, read only its arrows, which show which way each sample would be pushed. The two lowest panels trace W1 and JS as the generator’s centre moves, with a dot at the current position.'}</Prose>

      <GvEarthMoverLab />

      <Prose>{'Start at 1.3 hours: W1 is 0.534 hours and JS is 0.6118 nats, already close to its ceiling of log 2 = 0.6931. Now drag the centre right, past the tours, to 3.5 hours. JS creeps up to 0.6930 and stops; the programme measures its slope there at 0.0015 per hour, and at 4.5 hours at 6 × 10⁻⁹. W1 keeps growing in a straight line: 1.75 at 3.0 hours, 2.25 at 3.5, 3.25 at 4.5, a slope of exactly 1. Once all generated mass lies to the right of every visit, each unit of it has to travel back past the whole distribution, so W1 is simply the gap between the means, μ − 1.25 hours, where 1.25 is the mean visit duration. A generator following W1 always knows which way the data are and roughly how far. Narrow the spread to 0.05 or widen it to 1: the JS curve flattens wherever the overlap vanishes, while W1 never does. The WGAN paper makes this point with two parallel lines in the plane (its example 1): W1 equals the distance between them, while JS is log 2 for every distance except zero.'}</Prose>

      <Program file="earth_mover.py" />
      <Output file="earth_mover.py.stdout.txt" />

      <Prose>{'Part 3 of the programme computes W1 from samples, the situation of real training: 128 training visits against 128 draws from the stuck generator. With equal sample sizes the best plan matches the sorted lists in order, so W1 is the mean absolute difference of the sorted values, 0.5096. The CDF formula on the two step-shaped empirical CDFs gives the same number, and so does SciPy’s '}<C>{'scipy.stats.wasserstein_distance'}</C>{', the library route. It is a little smaller than the 0.534 of the two exact distributions because these particular samples happen to sit slightly closer.'}</Prose>

      <H3>{'The critic: W1 as a best score difference'}</H3>

      <Prose>{'Sorting works on a line; for images there is no order to sort by, and the best plan is out of reach. The WGAN paper uses a second description of the same number, the '}<strong>{'Kantorovich–Rubinstein duality'}</strong>{' (its equation 2):'}</Prose>

      <MathBlock label="The Kantorovich-Rubinstein duality">{'\\begin{aligned}&W_1(p,q)=\\\\&\\;\\sup_{\\lVert f\\rVert_L\\le 1}\\Big[\\,\\mathbb{E}_{x\\sim p}f(x)\\\\&\\qquad-\\mathbb{E}_{x\\sim q}f(x)\\Big].\\end{aligned}'}</MathBlock>

      <Prose>{'Here f is any function from durations to scores, and ‖f‖'}<sub>{'L'}</sub>{' ≤ 1 says f is '}<strong>{'1-Lipschitz'}</strong>{': its score changes by at most the distance its input moves, so its slope is never steeper than 1. Read the right side as a game for f: give real visits high scores and generated visits low ones, but with limited steepness. Without the limit f could make the difference as large as it liked. With it, the best achievable gap is exactly W1. The WGAN paper calls f the '}<strong>{'critic'}</strong>{'. Unlike a discriminator, it outputs an unbounded score, not a probability.'}</Prose>

      <Prose>{'On a line the best critic f* can be written down. Integrating by parts turns the gap into ∫ f′(x) (F'}<sub>{'q'}</sub>{'(x) − F'}<sub>{'p'}</sub>{'(x)) dx, and with |f′| ≤ 1 this is largest when f′ is +1 wherever F'}<sub>{'q'}</sub>{' > F'}<sub>{'p'}</sub>{' and −1 wherever F'}<sub>{'q'}</sub>{' < F'}<sub>{'p'}</sub>{'. The gap is then ∫|F'}<sub>{'p'}</sub>{' − F'}<sub>{'q'}</sub>{'| dx, the area formula again: two routes to one number. This is the orange curve in the lab. For the generator stuck at 1.3 hours, f* falls with slope −1 from the quick visits down to 1.327 hours and rises with slope +1 to the tours: a valley with the generator at its bottom. Part 2 of the programme confirms that the critic’s score gap equals W1, 0.5338 both ways.'}</Prose>

      <Prose>{'The valley also says where each generated sample should go. The generator raises its samples’ scores, so it moves each sample uphill along f*: samples left of 1.327 hours slide towards the quick visits, the rest towards the tours. The programme finds that 60.6% of the generated mass lies left of the turn, against 60.5% of the visit distribution below the same point: the critic splits the pile in the proportions the transport picture needed. In the lab the arrows under the densities show the same split, and when the generator sits beyond every visit all arrows point left, at full strength.'}</Prose>

      <Prose>{'A real critic is a network trained on samples, not computed from densities. The second programme of the next section trains one against the stuck generator (with the gradient penalty explained there) and compares it with f*:'}</Prose>

      <GvTrainedCritic />

      <Prose>{'The network found the valley without being told where it is. Its gap, 0.522, is an estimate of W1 from samples and a finite network, so it falls a little short of 0.534. In WGAN training this estimate plays the role the discriminator’s probabilities played before: the critic is trained to maximise E'}<sub>{'p'}</sub>{' f − E'}<sub>{'q'}</sub>{' f, and the generator is trained to minimise −E f(G(z)), that is, to raise its own samples’ scores. Because W1 does not flatten, the WGAN paper argues that the critic can be trained close to optimality before each generator step without the vanishing gradients a near-perfect discriminator gives; Algorithm 1 of the paper takes five critic steps per generator step.'}</Prose>
    </section>

    <section>
      <H2>{'3. Keeping the critic 1-Lipschitz: clipping or a penalty'}</H2>

      <Prose>{'Everything in section 2 assumed the critic’s slope never exceeds 1. A network has no such limit built in, so it has to be imposed. The WGAN paper’s choice was blunt: after every critic update, clip each weight into a box [−c, c], with c = 0.01. A network with bounded weights has a bounded slope, so the critic is K-Lipschitz for some K that depends on c and the architecture, and the best gap becomes K · W1 for an unknown K. The authors call weight clipping “a clearly terrible way to enforce a Lipschitz constraint”: with c large, weights take a long time to reach the limit; with c small, gradients can vanish in deep critics. They also report that momentum optimizers such as Adam made training unstable for them, and used RMSProp with learning rate 0.00005.'}</Prose>

      <Prose>{'Gulrajani and colleagues (2017) looked at what clipping does to the critic’s shape. For the optimal critic between two distributions they proved that the slope has size exactly 1 along the straight lines joining points the best plan pairs up (their Proposition 1), the property the valley of section 2 shows in one dimension. So instead of clipping weights they penalise the slope directly, at points '}<M>{'\\hat x'}</M>{' drawn uniformly on segments between a real and a generated sample (their equation 3):'}</Prose>

      <MathBlock label="The WGAN-GP critic loss">{'\\begin{aligned}&L=\\mathbb{E}\\,f(\\tilde x)\\\\&\\;-\\mathbb{E}\\,f(x)\\\\&\\;+\\lambda\\,\\mathbb{E}\\big(\\lVert\\nabla_{\\hat x}f(\\hat x)\\rVert\\\\&\\qquad-1\\big)^2 .\\end{aligned}'}</MathBlock>

      <Prose>{'Here '}<M>{'\\tilde x'}</M>{' is a generated sample, x a real one, and λ = 10 in all of the paper’s experiments, with Adam at learning rate 0.0001 and β'}<sub>{'1'}</sub>{' = 0, β'}<sub>{'2'}</sub>{' = 0.9. The penalty pulls the slope towards 1 from both sides, only where it is sampled, and only softly: it is not a guarantee that the critic is 1-Lipschitz everywhere. The paper also drops batch normalization from the critic, because the penalty concerns each input’s own gradient and batch normalization makes each output depend on the whole batch; layer normalization is its suggested replacement. How the input gradient is computed and differentiated again, and why a penalty can miss a steep region, are worked through in '}<a href={SNGP('5-gradient-penalty-measure-the-function-where-it-is-sampled')}>{'section 5 of Spectral Normalization & Gradient Penalty'}</a>{', which also compares a third route, spectral normalization, on digit measurements.'}</Prose>

      <Prose>{'The comparison here repeats the set-up of Gulrajani and colleagues’ figure 1 at small scale: real data on a ring of eight spots in the plane, and a fixed “generator” that adds unit normal noise to the ring. A critic is trained to optimality against it four times, with the same network of three hidden layers of 64 ReLU units and the same seed: clipping at 0.001, 0.01 and 0.1, and the gradient penalty. The lab’s question: which constraint produces a critic whose slopes have the size W1 needs and whose shape follows the data? Choose a critic to see its score over the plane (brighter is higher), the eight real spots and some generated points, and a histogram of all its weights.'}</Prose>

      <GvRingLab />

      <Prose>{'With clipping at 0.001 the score is a smooth tilt across the whole plane that ignores the ring, and its slope at the samples is 1.1 × 10⁻⁸: a critic so flat that its gradient vanishes. At 0.01 the slope is 0.00033. Each brightness map is drawn on that critic’s own range, so the faint structure you see is real but tiny. At 0.1 the surface starts to follow the ring, but the slopes now range from 0.07 to 2.84, far from 1 on both sides. In all three, the histogram shows the weights piled at the two ends of the box (91%, 92% and 71% of them exactly at ±c), the pattern of the paper’s figure 1b: the critic uses its constraint rather than the data to set its shape. With the penalty, the median slope is 0.99 and the score is highest on the spots (correlation 0.99 between score and closeness to a spot).'}</Prose>

      <Table label="Four critics on the ring of eight spots" headers={['Critic', 'Estimate of W1', 'Slope |∇f| at samples, median (5% to 95%)', 'Weights at ±c', 'Score follows spots']} rows={RING} />

      <Prose>{'One check needs no exact answer. Moving every noisy point back to the spot it came from is one transport plan, and it costs the average length of a two-dimensional standard normal step, √(π/2) = 1.25; the best plan costs no more, so W1 ≤ 1.25. The penalty critic’s 0.95 respects that bound. The 1.38 of the critic clipped at 0.1 cannot be a 1-Lipschitz score gap at all, which confirms that clipping set its slope limit somewhere above 1, at a value nobody chose.'}</Prose>

      <Program file="wgan_critics.py" />
      <Output file="wgan_critics.py.stdout.txt" />

      <Prose>{'In this programme the critic step is the whole mechanism: '}<C>{'f(fake).mean() - f(real).mean()'}</C>{' is minimised, which maximises the score gap, plus either a clamp of every weight after the step or the penalty term computed with '}<C>{'torch.autograd.grad'}</C>{' and '}<C>{'create_graph=True'}</C>{' so that the penalty itself can be differentiated. The generator step of a full WGAN is one line, the negative mean score of fresh generated samples; section 5 trains a generator that way. The WGAN paper also reports that the critic’s estimate tends to fall as samples improve, which makes it a more useful training curve than the discriminator loss of the fundamentals lesson, and that it saw no mode collapse in its experiments. Neither is a guarantee: a critic estimate is only as good as the critic, and W1 training can still oscillate. That is the subject of '}<a href={lesson('mode-collapse-training-stability')}>{'Mode Collapse & Training Stability'}</a>{'.'}</Prose>
    </section>

    <section>
      <H2>{'4. DCGAN: architecture rules for images'}</H2>

      <Prose>{'The visit durations were single numbers. Images are many numbers with a structure: a pixel is strongly related to its neighbours, and the same stroke can appear anywhere. The rest of the lesson uses the 8 × 8 handwritten digits that come with scikit-learn, 1,797 real scans from the UCI optical digits collection, split once into 1,500 training and 297 held-out images. They are tiny, but large enough for every mechanism below to show, and a whole model trains on a laptop CPU in minutes. The '}<a href={CODE + 'data-provenance.md'} download>{'data notes'}</a>{' give the details.'}</Prose>

      <GvDigits />

      <Program file="variants_common.py" />

      <Prose>{'The shared module loads and splits the digits, rescales pixels from 0 to 16 into −1 to 1, and fits a '}<strong>{'digit reader'}</strong>{': a logistic regression on the 64 pixels that reads 98.0% of held-out real digits correctly. It is used only to ask which digit a generated image looks like. It also holds the fidelity and coverage counts of the fundamentals lesson, applied to 64-number vectors.'}</Prose>

      <Prose>{'Radford, Metz and Chintala (2015) start from a history: attempts to scale GANs up with the convolutional networks used for classification had been unsuccessful, and they too met difficulties, until extensive exploration found a family of architectures that trained stably. They called it the deep convolutional GAN, DCGAN, and summarised it as guidelines (section 3 of their paper):'}</Prose>

      <ol className="gv-steps">
        <li>{'Replace pooling layers with strided convolutions in the discriminator and fractionally strided (transposed) convolutions in the generator, so each network learns its own down- or upsampling.'}</li>
        <li>{'Use batch normalization in both networks, except at the generator’s output layer and the discriminator’s input layer.'}</li>
        <li>{'Remove fully connected hidden layers: the noise is projected and reshaped straight into the first stack of feature maps, and the discriminator’s last convolutional features go straight to one output.'}</li>
        <li>{'Use ReLU in the generator, with tanh at the output; use LeakyReLU (slope 0.2) in the discriminator.'}</li>
      </ol>

      <Prose>{'They also scaled images to [−1, 1], the range of tanh, initialised weights from a normal distribution with spread 0.02, and trained with Adam at learning rate 0.0002 with β'}<sub>{'1'}</sub>{' lowered from 0.9 to 0.5, because the default oscillated. Here is a DCGAN at the size of these digits.'}</Prose>

      <GvDcganArchitecture />

      <Prose>{'Follow the generator from the left. Sixteen noise numbers are multiplied by a 128 × 16 matrix and reshaped into 32 maps of 2 × 2: that is the “project and reshape” of the paper’s figure 1, a matrix multiplication with no hidden layer after it. Each transposed convolution then doubles the side and halves the number of maps, until one 8 × 8 map remains. The discriminator runs the other way, with convolutions of stride 2 doing the downsampling that pooling would otherwise do.'}</Prose>

      <H3>{'How a transposed convolution enlarges a map'}</H3>

      <Prose>{'A convolution with stride 2 reads a small window and moves two pixels at a time, so its output is half the size. The transposed convolution reverses the direction of the arrows, as '}<a href={`${lesson('convolution-pooling-receptive-fields', 'deep-learning-fundamentals')}#9-optional-the-reverse-operation-is-a-scatter-not-an-undo`}>{'section 9 of the convolution lesson'}</a>{' explains: each input number '}<em>{'writes'}</em>{' a scaled copy of the kernel into the output, at an offset of twice its position, and overlapping copies add.'}</Prose>

      <GvScatter />

      <Prose>{'Follow the violet cell: its value 1 stamps the kernel, scaled by 1, with its top-left corner just outside the output; after the border is trimmed, its stamp covers the upper-left 3 × 3 block. The amber cell stamps twice the kernel one step down and right. In the middle four cells the two stamps overlap and add: the 1.5 in row 2, column 2 is 1 × 1 + 2 × 0.25. The output side is s(n − 1) + k − 2p for input side n, stride s, kernel k and padding p, so with k = 4, s = 2, p = 1 each layer turns n into 2n. A transposed convolution is not the inverse of a convolution; it has the shape of one run backwards, and its kernel is learned like any other. The scratch version below writes the scatter in NumPy and matches PyTorch’s '}<C>{'ConvTranspose2d'}</C>{' on a layer of the DCGAN’s size to 2 × 10⁻¹⁴.'}</Prose>

      <Program file="building_blocks.py" />
      <Output file="building_blocks.py.stdout.txt" />

      <H3>{'What batch normalization did here'}</H3>

      <Prose>{'Which rule matters most is a question for experiment. The programme trains the DCGAN three times with different seeds, and then three more times with batch normalization removed from both networks and nothing else changed. Losses are the non-saturating ones of the '}<a href={fund('6-alternating-updates-on-mini-batches')}>{'fundamentals lesson'}</a>{'; every run takes 6,000 steps on batches of 64.'}</Prose>

      <Program file="dcgan_digits.py" />
      <Output file="dcgan_digits.py.stdout.txt" />

      <Table label="DCGAN runs with and without batch normalization, measured on 297 samples against the 297 held-out digits" headers={['Batch norm', 'Seed', 'Fidelity', 'Coverage', 'Digits produced']} rows={DCGAN} />

      <Prose>{'All three DCGANs produce every digit, though not in equal numbers (seed 0 makes between 13 and 51 of each in 297 samples), with fidelity near 0.70 and coverage between 0.82 and 0.86 (for comparison, 297 real training digits score 0.93 and 0.92 against the held-out ones). All three runs without batch normalization end with every sample read as the same digit, and coverage 0. Radford and colleagues report the same effect: batch normalization was critical to get deep generators to begin learning, preventing them from collapsing all samples to a single point. Their explanation is that batch normalization helps with poor initialisation and lets gradients flow in deeper models. Another possibility, not tested here, is that batch statistics tie each sample to the rest of its batch, so the generator cannot easily send every sample to the same place. The experiment shows the effect, not which explanation is right. The same 16 noise vectors over training make it visible:'}</Prose>

      <GvDcganRuns />

      <Prose>{'Radford and colleagues also walked through the noise space: if images change smoothly along a straight line between two noise vectors, the generator has learned a continuous map rather than a lookup table of memorised images (their section 6.1). The lab runs the trained DCGAN of seed 0 in your browser, with its batch normalization folded into fixed scales and shifts. The question: what lies between two generated digits?'}</Prose>

      <GvWalkLab />

      <Prose>{'The strip shows nine evenly spaced points from one noise vector to the other, and the large image follows the slider. In most pairs the strokes morph gradually: a loop opens, a bar slides, and somewhere in the middle the image passes through shapes that belong to neither digit, or to a third one. The readout reports the largest average pixel change between neighbouring frames: at most 1.44 of 16 in these six pairs, so no single step of the walk jumps from one image to an unrelated one. The generator does not know that digits are categories: its noise space is continuous, and categories are regions of it.'}</Prose>
    </section>

    <section>
      <H2>{'5. StyleGAN: a mapping network and styles at every layer'}</H2>

      <Prose>{'In the DCGAN the noise enters once, at the first layer, and every later layer works only with what that layer made of it. Nothing in the architecture says which part of the noise decides the digit and which decides the stroke weight. Karras, Laine and Aila (2019) redesigned the generator so that a code is fed into every layer, where it sets the layer’s “style”, borrowing a mechanism from style transfer. Their generator is drawn here at this lesson’s size.'}</Prose>

      <GvStyleArchitecture />

      <Prose>{'Four ideas meet in the drawing. The '}<strong>{'mapping network'}</strong>{' turns z into an intermediate code w with a few fully connected layers. The '}<strong>{'synthesis network'}</strong>{' does not take z at all: it starts from a learned constant, the same for every image. Every layer receives w through a learned affine map A, which turns w into one scale and one bias per feature map. And small '}<strong>{'noise inputs'}</strong>{', one random value per pixel scaled by a learned strength B, are added after each convolution. The paper reports that once styles were in place, feeding z into the first layer no longer helped, and that the constant input worked at least as well.'}</Prose>

      <H3>{'AdaIN: how a style enters a layer'}</H3>

      <Prose>{'The style is applied by '}<strong>{'adaptive instance normalization'}</strong>{' (AdaIN, equation 1 of the paper). Each feature map is normalised on its own, over its pixels, and then scaled and shifted by that map’s two style numbers (y'}<sub>{'s'}</sub>{', y'}<sub>{'b'}</sub>{'), which come from w:'}</Prose>

      <MathBlock label="Adaptive instance normalization">{'\\begin{aligned}&\\mathrm{AdaIN}(x_i,y)=\\\\&\\;y_{s,i}\\,\\frac{x_i-\\mu(x_i)}{\\sigma(x_i)}\\\\&\\;+y_{b,i}.\\end{aligned}'}</MathBlock>

      <GvAdain />

      <Prose>{'Map 1 has values 1, 3, 5 and 7, mean 4 and standard deviation 2.236. Normalising gives −1.342, −0.447, 0.447 and 1.342, and the style scale 2 doubles them: −2.683 up to 2.683. Map 2 keeps its shape, three equal values and one larger, but is now squeezed by 0.5 and lifted by 1. Whatever strength a map had before is erased and replaced by the style’s; only the pattern inside it survives. That is why the style can decide, layer by layer, how strongly each feature appears, and why a style’s influence lasts only until the next AdaIN normalises it away (the paper calls the effect of each style “localized”). AdaIN differs from batch normalization in what it averages over: one image’s pixels, not a batch. Part 2 of '}<C>{'building_blocks.py'}</C>{' writes it in NumPy and checks it against PyTorch’s '}<C>{'instance_norm'}</C>{' with the style as weight and bias.'}</Prose>

      <H3>{'Why map z to w at all'}</H3>

      <Prose>{'The noise z must follow a fixed distribution, a standard normal, because it is what we sample from. Suppose the training images vary in two ways, stroke thickness and slant, but one combination, thick and strongly slanted, never occurs. Then the map from z to images has to fold the whole normal distribution onto the shape that does occur.'}</Prose>

      <GvWarp />

      <Prose>{'In the middle panel the bent lines mean that moving one coordinate of z changes thickness and slant together: the factors are '}<strong>{'entangled'}</strong>{'. The code w is not sampled directly, so it does not have to fill any fixed shape, and the mapping network can lay it out so that the factors vary along straight lines and leave the unused corner empty. This is the argument of the paper’s figure 6, and it is an argument about what becomes possible, not a guarantee; the paper backs it with two measurements of its own, perceptual path length and linear separability.'}</Prose>

      <H3>{'Style mixing'}</H3>

      <Prose>{'If every layer has its own copy of w, nothing stops the layers from receiving different codes. During training, StyleGAN generates a share of images (90% in its final configuration) from two codes: w'}<sub>{'1'}</sub>{' up to a randomly chosen layer and w'}<sub>{'2'}</sub>{' after it. This '}<strong>{'style mixing regularization'}</strong>{', in the paper’s words, prevents the network from assuming that adjacent styles are correlated. At test time it allows mixing on purpose. In the paper’s faces, styles at the coarse 4 × 4 to 8 × 8 layers brought pose, face shape and glasses from the second source; middle layers brought finer features; fine layers mainly the colour scheme.'}</Prose>

      <Prose>{'The programme trains a small style-based generator on the digits: a mapping network of three layers, three AdaIN layers at 4 × 4 and one at 8 × 8, style mixing for 90% of batches. For the loss it uses the WGAN-GP critic of section 3, as the StyleGAN paper did in some of its configurations, with five critic steps per generator step and a minibatch-standard-deviation feature in the critic, a device from the same group’s earlier work that lets the critic notice when a batch has too little variety. In trial runs with the non-saturating loss and the same generator, the samples covered the digits poorly; the Wasserstein critic gave the run reported here. Everything below is one training run with one seed (seed 0), so differences of a few points might not repeat with another seed.'}</Prose>

      <Program file="style_digits.py" />
      <Output file="style_digits.py.stdout.txt" />

      <Prose>{'The generator produces all ten digits, between 28 and 79 of each in 500 samples, with fidelity 0.84 but coverage only 0.14, well below the DCGAN’s 0.82 to 0.86: its samples are realistic but cluster more tightly, so many held-out digits have no generated digit close to them. This tiny generator is a working model of the mechanism, not of StyleGAN’s quality. The mixing test takes 500 pairs of codes, gives the three 4 × 4 layers the style of source A and the 8 × 8 layer the style of source B, and asks the digit reader what the result is. In the 441 pairs whose two sources are different digits, the mixed image is read as A’s digit 90% of the time and as B’s digit almost never (under 1%): in this run, the coarse layers decide which digit is drawn. The 8 × 8 style still changes the image; the total ink of the mixed image correlates 0.38 with A’s and 0.29 with B’s.'}</Prose>

      <Prose>{'The lab runs this generator in your browser, with the per-pixel noise set to zero (its learned strengths are about 0.002 to 0.005, so it barely matters here). The question: what does each group of layers decide? Pick a source A and a source B, then choose which layers take their style from B.'}</Prose>

      <GvMixLab />

      <Prose>{'Start with “8×8 layer”: the mixed image keeps A’s digit and borrows some of B’s stroke detail, as the measurement above predicts. Choose “layers 2 to 4” and only the first AdaIN keeps A’s style; now the digit itself often changes. The programme measures this too, in the same run: with layers 3 and 4 from B the mix is still A’s digit 56% of the time (B’s 4%), and with layers 2 to 4 from B only 20% (B’s 35%, the rest neither). The digit takes shape in the second and third 4 × 4 layers. “all four” reproduces B exactly and “none” reproduces A, a useful check that the controls do what they say. On faces at 1024 × 1024 the same experiment separates pose from hair from colour across nine resolutions; at 8 × 8 there are only two resolutions, so the separation is coarser, but the mechanism is the same: each layer’s style decides what that layer adds.'}</Prose>
    </section>

    <section>
      <H2>{'6. pix2pix: a conditional GAN for paired images'}</H2>

      <Prose>{'Every generator so far turns noise into some sample from the training distribution; none can be asked for a particular one. A '}<strong>{'conditional GAN'}</strong>{' (Mirza and Osindero, 2014) gives both players an extra input, a label or an image, so the generator learns a distribution of outputs for each input and the discriminator judges whether an output fits its input. Isola, Zhu, Zhou and Efros (2017) used this for '}<strong>{'image-to-image translation'}</strong>{': map labels to photos, edges to objects, day to night, or a photo with missing pixels to a completed one, whenever examples come in pairs of input and desired output. Their method is known as pix2pix.'}</Prose>

      <Prose>{'The task here is a completion: given the top three rows of a held-out digit, draw the whole digit. Every training input comes with its true answer, the full training digit, so the data are paired. Why not simply train a network to make its output close to the answer, pixel by pixel? Because the top three rows often fit several digits, and a per-pixel loss cannot choose between them.'}</Prose>

      <GvAverages />

      <Prose>{'Take three bottom strokes that are all plausible for one top half, with probabilities 0.4, 0.2 and 0.4. The output with the least expected squared error is the per-pixel mean, 6.4, 9.6, 9.6 and 6.4: grey in every pixel, a stroke nobody writes. The output with the least expected absolute (L1) error is the per-pixel median, which here happens to be the least likely stroke; the 6.40 against 7.68 in part 4 of '}<C>{'building_blocks.py'}</C>{' is its lower expected error. Isola and colleagues make the same point: L1 and L2 losses produce blurry results because they average over all plausible outputs, while a discriminator can learn that grey, averaged outputs are unrealistic. '}<a href="/learn/topic/super-resolution-image-restoration#6-squared-error-returns-an-average">{'Super-Resolution & Image Restoration'}</a>{' shows the same average on small pictures whose chances are known exactly.'}</Prose>

      <Prose>{'Their objective therefore combines the two. The conditional GAN term lets a discriminator D(x, y) see the input x together with an output y (their equation 1), and an L1 term keeps the output near the true answer (equations 3 and 4):'}</Prose>

      <MathBlock label="The pix2pix objective">{'\\begin{aligned}&\\mathcal{L}_{cGAN}=\\\\&\\;\\mathbb{E}_{x,y}\\log D(x,y)\\\\&\\;+\\mathbb{E}_{x}\\log\\big(1\\\\&\\qquad-D(x,G(x))\\big),\\\\[4pt]&G^*=\\arg\\min_G\\max_D\\\\&\\;\\mathcal{L}_{cGAN}\\\\&\\;+\\lambda\\,\\mathbb{E}\\lVert y-G(x)\\rVert_1 .\\end{aligned}'}</MathBlock>

      <Prose>{'The paper uses λ = 100, trains the generator with the non-saturating loss and halves the discriminator’s objective to slow it down. It provides noise only as dropout, kept on at test time, because a noise input was simply ignored; the outputs vary little for one input. Two architecture choices complete the method.'}</Prose>

      <GvPix2pixArchitecture />

      <Prose>{'The generator is a '}<strong>{'U-Net'}</strong>{': an encoder that shrinks the image and a decoder that grows it back, with '}<strong>{'skip connections'}</strong>{' that copy each encoder layer’s maps across to the decoder layer of the same size. Input and output share a lot of low-level structure, here the three given rows, and the skips let it bypass the bottleneck. The discriminator is a '}<strong>{'PatchGAN'}</strong>{': a convolutional network whose output is a grid of verdicts, each depending only on one patch of the image, averaged into the loss. L1 already gets the coarse layout right; the PatchGAN only has to insist that every local patch looks real. The paper used 70 × 70 patches on 256 × 256 images; at 8 × 8, two 3 × 3 convolutions give 16 verdicts on 5 × 5 patches. Part 3 of '}<C>{'building_blocks.py'}</C>{' confirms that size by asking which input pixels change one verdict.'}</Prose>

      <Prose>{'The programme trains five objectives with the same generator, seed and number of steps, an ablation like the paper’s table 1: L1 alone, the conditional GAN alone, both, an unconditional GAN whose discriminator never sees the input, and L1 plus that unconditional GAN. Each row of the table is one training run with one seed (seed 0), so differences of a few points might not repeat with another seed.'}</Prose>

      <Program file="pix2pix_digits.py" />
      <Output file="pix2pix_digits.py.stdout.txt" />

      <Table label="Five pix2pix objectives on 297 held-out digits, one training run (seed 0) each" headers={['Objective', 'Mean error (pixels from −1 to 1)', 'Grey share in the finished rows (real 0.171)', 'Reader agrees with true digit']} rows={P2P} />

      <Prose>{'In this run, L1 alone has the lowest pixel error, 0.180, and the greyest completions: 23.0% of its finished pixels are neither ink nor paper, against 17.1% in real digits. The conditional GAN alone is sharper (19.5%) but further from the truth and right about the digit only 60% of the time. L1 + cGAN kept L1’s error (0.182) with sharper strokes (20.6%), the combination the paper recommends; the gap to L1 in sharpness is small enough that another seed could narrow it. The unconditional GAN is as sharp as the cGAN but agrees with the true digit only 26% of the time: its discriminator cannot see the input, so it rewards any convincing digit, matching or not. The paper found the same; there the unconditional generator collapsed to nearly the same output for every input. Adding L1 restores the link to the input (77%), because L1 punishes outputs far from the true answer. The lab shows the saved completions of twelve held-out digits. The question: what does each objective do to the rows it has to invent?'}</Prose>

      <GvPix2pixLab />

      <Prose>{'The dashed line marks the end of the given rows; everything below it is invented. Step through the examples with L1 selected, then switch to L1 + cGAN and compare the invented rows: the differences are small at this size, but L1 leaves more half-grey pixels where it is unsure, as the grey shares in the table say. The cGAN alone and the unconditional GAN draw firm strokes, but more often of a digit that does not match the true one; for the unconditional GAN the given rows barely constrain the rest. The improvement is in sharpness, not certainty: with three rows to go on, the right digit is often a guess, which is why agreement stays near three-quarters for every objective that sees the true answer.'}</Prose>
    </section>

    <section>
      <H2>{'7. CycleGAN: translation without pairs'}</H2>

      <Prose>{'pix2pix needs pairs. For many translations they do not exist: nobody has the same street photographed in summer and in winter from the same spot, or a painting and the photograph it was painted from. Zhu, Park, Isola and Efros (2017) asked whether a translation can be learned from two unrelated collections, X and Y. An adversarial loss alone can make G(x) look like it belongs to Y, but, as they put it, adversarial losses alone cannot guarantee that the learned function maps an individual input to a desired output: infinitely many maps produce the same distribution of outputs. Their idea comes from translating sentences: translate from English to French and back, and you should arrive back at the sentence you started with.'}</Prose>

      <GvCycleArchitecture />

      <Prose>{'CycleGAN trains two generators, G from X to Y and F from Y to X, each with its own discriminator, and adds a '}<strong>{'cycle-consistency loss'}</strong>{' (equation 2) that brings each image back after a round trip in either direction:'}</Prose>

      <MathBlock label="The cycle-consistency loss">{'\\begin{aligned}&\\mathcal{L}_{cyc}=\\\\&\\;\\mathbb{E}_x\\lVert F(G(x))\\\\&\\qquad-x\\rVert_1\\\\&\\;+\\mathbb{E}_y\\lVert G(F(y))\\\\&\\qquad-y\\rVert_1 .\\end{aligned}'}</MathBlock>

      <Prose>{'The full objective is the two adversarial losses plus λ times this, with λ = 10 (equation 3 and section 4). The paper replaces the log-loss with a least-squares adversarial loss, which it found more stable, and takes its generators from the style-transfer networks of Johnson and colleagues, with 70 × 70 PatchGAN discriminators. The cycle loss demands that G lose no information: if two different inputs had the same translation, F could not bring both back.'}</Prose>

      <Prose>{'The programme builds two unpaired domains from the digits: X is 750 training digits as written, Y the other 750 after a change, so no digit appears in both and the training never sees a pair. Because the change is known, every translation of a held-out digit can be compared with the truth. Three set-ups are trained: A, a quarter turn learned by fully connected generators; B, thicker strokes learned by small convolutional generators, whose output pixels see only a 7 × 7 neighbourhood; and C, the quarter turn again with convolutional generators. A and B are trained with and without the cycle loss. Each of the five rows below is one training run with one seed (seed 0), so differences of a few points might not repeat with another seed.'}</Prose>

      <Program file="cyclegan_digits.py" />
      <Output file="cyclegan_digits.py.stdout.txt" />

      <Table label="CycleGAN runs on 297 held-out digits, one training run (seed 0) each" headers={['Run', 'Change', 'Generators', 'λ', 'Cycle error', 'Error against true translation', 'Digit kept']} rows={CYCLE} />

      <Prose>{'Start with B, the change that suits the generators. Without the cycle loss, the thickened digits already keep their identity 89% of the time, because a convolutional generator that sees only a small neighbourhood can hardly do anything but restyle the strokes where they are. Here, with λ = 10, the cycle loss lowered the error against the true thickening from 0.157 to 0.093 and the round-trip error from 0.217 to 0.099, and the digit was kept 93% of the time; the change from 89% is small for a single run. The lab shows the ten held-out digits, their translations and the round trips for each run. The question: when does a small cycle error mean a good translation?'}</Prose>

      <GvCycleLab />

      <Prose>{'Now choose run A with λ = 10. The cycle error is small, 0.161 against 0.466 without the loss, so the round trip works, yet the turned digits are the wrong digits: 0 becomes a turned 4, 4 a turned 6, 6 a turned 0, 2 and 7 swap. Only 5% keep their identity. Each translation is a convincing turned digit, the assignment is close to one-to-one, and F undoes it on the way back, so both the adversarial and the cycle loss are satisfied. A permutation of the digits is a perfectly cycle-consistent translation. The fully connected generators have no reason to prefer “the same digit, turned” over any other one-to-one assignment, and nothing in the loss supplies one. Zhu and colleagues report a milder version: their photo-to-label translation sometimes swapped the labels for trees and buildings. What usually picks the intended correspondence is the generator’s architecture, as in run B, not the cycle loss.'}</Prose>

      <H3>{'Deeper: a round trip can hide its information'}</H3>

      <Prose>{'Deeper branch. Run C asks the convolutional generators for the quarter turn, which needs pixels to move across the whole image, further than their 7 × 7 view. The cycle error is the smallest in the table, 0.021, but every translated digit is read as a 4. The generator draws one convincing turned 4 for every input and hides the identity of the input in small differences that the reader and the discriminator ignore, but that F has learned to decode. Chu, Zhmoginov and Sandler (2017) found the same in full-size CycleGANs and titled their paper “CycleGAN, a Master of Steganography”: the generator encodes its source image in a nearly imperceptible, high-frequency signal so that the cycle loss is satisfied while the output still looks realistic. A low cycle error says that information survives the round trip; it does not say where the information is kept.'}</Prose>

      <Prose>{'The paper’s own limitations section adds that tasks requiring geometric changes, such as dog to cat, had little success, and that a gap remains to what paired training achieves. Use the cycle loss for changes of appearance that keep the layout, and check translations against a few labelled examples, as the digit reader does here.'}</Prose>
    </section>

    <section>
      <H2>{'8. Choosing a variant'}</H2>

      <Prose>{'The five variants are not rivals on one scale; each changes a different part of the recipe, and later systems combine them. StyleGAN, for instance, kept DCGAN’s convolutional generator in spirit and was trained with WGAN-GP or with a non-saturating loss plus a gradient penalty on real data. pix2pix and CycleGAN both rely on PatchGAN discriminators. What each one changes, what it needs and what it leaves open:'}</Prose>

      <div className="gv-table-wide">
        <Table label="The five variants compared" headers={['Variant', 'What it changes', 'What it needs', 'What it does not fix']} rows={CHOOSE} />
      </div>

      <Prose>{'For a new image generator, start from a convolutional architecture with DCGAN’s placements of normalization and activations and a well-tested loss; add a Lipschitz constraint on the discriminator when gradients vanish. For translation with pairs, a conditional, patch-based discriminator plus L1. Without pairs, a cycle loss, but check the correspondence on labelled examples. The stability problems that remain, and their remedies, are the subject of the next lesson, and how generated images are scored at scale is the subject of the '}<a href={lesson('evaluation-metrics-for-generative-models-fid-is-clip-score')}>{'evaluation metrics'}</a>{' lesson.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>{'9. Practice'}</H2>

      <Prose>{'Each task uses new numbers or a new setting. Attempt it before opening the hint, and the hint before the solution.'}</Prose>

      <section className="gv-practice" data-lesson-exercise>
        <H3>{'1. Two bus timetables that do not overlap'}</H3>
        <Prose>{'Real bus arrival offsets are spread evenly between 0 and 1 minute. A generator spreads its offsets evenly between 4 and 5 minutes. Give W1 and JS. Then the generator moves to between 3 and 4 minutes: give both again. Finally it moves to between 0.5 and 1.5 minutes: give both again, and say which of the two quantities told the generator anything during its first move.'}</Prose>
        <details><summary>Hint</summary><Prose>{'When one uniform distribution lies wholly to one side of another of the same width, every unit of mass moves by the gap between them. For JS with half overlap, split the line into the part where only p lives, the shared part and the part where only q lives, and use m = (p + q)/2 on each.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Between 4 and 5: W1 = 4 minutes (each unit moves 4), JS = log 2 = 0.6931 nats because the supports do not overlap. Between 3 and 4: W1 = 3, JS still log 2. Between 0.5 and 1.5: W1 = 0.5. For JS, m = 1/2 where only one density is positive and m = 1 on the shared half; KL(p ‖ m) = 0.5 × log 2 + 0.5 × log 1 = 0.3466, the same for q, so JS = ½(0.3466 + 0.3466) = 0.3466 nats. During the first move only W1 changed (4 → 3), so only W1 told the generator it was getting closer; JS gave the same value at both positions.'}</Prose></details>
      </section>

      <section className="gv-practice" data-lesson-exercise>
        <H3>{'2. Read the best critic for a split dataset'}</H3>
        <Prose>{'A warehouse logs package weights: half the packages weigh exactly 0 kg above a reference and half exactly 4 kg above it. A generator spreads its weights evenly between 1 and 3 kg. Find the slope of the best 1-Lipschitz critic f* on each stretch of the weight axis, the point where it turns, which generated samples are pushed towards 0 and which towards 4, and W1.'}</Prose>
        <details><summary>Hint</summary><Prose>{'f*′(x) = +1 where F'}<sub>{'q'}</sub>{'(x) > F'}<sub>{'p'}</sub>{'(x) and −1 where F'}<sub>{'q'}</sub>{'(x) < F'}<sub>{'p'}</sub>{'(x). Here F'}<sub>{'p'}</sub>{' is 0.5 from 0 up to 4. W1 is the area between the CDFs.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'F'}<sub>{'q'}</sub>{' is 0 below 1, rises as (x − 1)/2 between 1 and 3, and is 1 above 3. Below 2, F'}<sub>{'q'}</sub>{' < 0.5 = F'}<sub>{'p'}</sub>{', so f* has slope −1; from 2 to 4, F'}<sub>{'q'}</sub>{' > 0.5, slope +1; beyond 4 both CDFs are 1 and the slope does not matter. f* turns at 2 kg. Samples between 1 and 2 move uphill to the left, towards 0; samples between 2 and 3 move right, towards 4: half and half, as the data need. W1 = 0.5 × 1 (from 0 to 1) + 0.5 (two triangles of base 1 and height 0.5 between 1 and 3) + 0.5 × 1 (from 3 to 4) = 1.5 kg. Check with a plan: half the mass, averaging 1.5 kg, moves 1.5 to 0, and half, averaging 2.5 kg, moves 1.5 to 4: 0.75 + 0.75 = 1.5.'}</Prose></details>
      </section>

      <section className="gv-practice" data-lesson-exercise>
        <H3>{'3. Diagnose a WGAN-GP critic'}</H3>
        <Prose>{'A teammate trains a WGAN-GP on photographs of leaves. The critic has batch normalization after every convolution. Its loss is written as '}<C>{'loss = f(real).mean() - f(fake).mean() + 10 * gp'}</C>{' and minimised with Adam. The generator loss is '}<C>{'-f(G(z)).mean()'}</C>{'. Training goes badly. Find two problems and fix them.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Which way should the critic move the real and generated scores? What does the penalty assume about each output’s dependence on its own input?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'First, the sign: minimising E f(real) − E f(fake) pushes real scores down and generated scores up, the opposite of the critic’s job, while the generator also pushes its scores up. The critic loss must be E f(fake) − E f(real) + λ·penalty. Second, batch normalization: the gradient penalty constrains the gradient of each output with respect to its own input, but with batch normalization each output depends on the whole batch, so the penalised quantity is not the slope of a function of one image. Gulrajani and colleagues drop batch normalization from the critic and suggest layer normalization, which works within one example. A tempting third fix, clipping the weights as well, would bring back the problems of section 3.'}</Prose></details>
      </section>

      <section className="gv-practice" data-lesson-exercise>
        <H3>{'4. Size a generator and stamp a kernel'}</H3>
        <Prose>{'A DCGAN generator for 16 × 16 icons starts from maps of 2 × 2 and uses transposed convolutions with kernel 4, stride 2 and padding 1. How many such layers does it need? What output side would one layer give for an input side of 3? Then apply one layer with the kernel of section 4 (corner 1/4, edge 2/4, middle 4/4) to the 2 × 2 input [[0, 3], [1, 0]] and give the 4 × 4 output.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Output side s(n − 1) + k − 2p. For the stamp, each input cell adds value × kernel at an offset of twice its position in a 6 × 6 sum; then the outer ring is trimmed.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Each layer doubles the side: 2 → 4 → 8 → 16, three layers. For n = 3: 2 × 2 + 4 − 2 = 6. The stamp, counting rows and columns from 0: the 3 at row 0, column 1 adds 3 × kernel with its corner at (0, 2) of the 6 × 6 sum; the 1 at row 1, column 0 adds the kernel with its corner at (2, 0). After trimming, the output rows are [0, 1.5, 3, 3], [0.5, 2, 3.25, 3], [1, 1.75, 2, 1.5] and [1, 1, 0.5, 0]. For example, row 1, column 2 is 3 × 1 (the middle of the first stamp) + 1 × 0.25 (the corner of the second) = 3.25. Running '}<C>{'conv_transpose2d'}</C>{' from '}<C>{'building_blocks.py'}</C>{' on this input reproduces it.'}</Prose></details>
      </section>

      <section className="gv-practice" data-lesson-exercise>
        <H3>{'5. Restyle one feature map'}</H3>
        <Prose>{'A feature map of 2 × 2 holds [[0, 4], [4, 8]]. Its style from w is scale 3 and bias −1. Compute the AdaIN output (ignore the small ε). Then say what the output would be if the map had been [[10, 14], [14, 18]] instead, and why.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Mean, then standard deviation over the four values (divide by 4), then normalise, then scale and add the bias.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Mean 4; deviations −4, 0, 0, 4; standard deviation √(32/4) = 2.828. Normalised: −1.414, 0, 0, 1.414. Times 3 minus 1: [[−5.243, −1], [−1, 3.243]]. The second map is the first plus 10: same deviations, same standard deviation, so exactly the same output. AdaIN erases a map’s offset and strength and keeps only its pattern; the style supplies the new offset and strength.'}</Prose></details>
      </section>

      <section className="gv-practice" data-lesson-exercise>
        <H3>{'6. Pick an objective for map tiles'}</H3>
        <Prose>{'A team turns hand-drawn garden plans into satellite-style tiles, with 2,000 paired examples. On held-out plans they measure, for three objectives, the mean pixel error, the share of washed-out pixels (real tiles: 0.10) and whether a path detector finds the paths that the plan contains. L1: 0.21, 0.24, 81%. Conditional GAN: 0.29, 0.11, 66%. L1 + conditional GAN: 0.22, 0.13, 80%. Which objective would you ship, what would you look at before deciding, and what would you expect from an unconditional GAN here?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Which column measures realism, which measures faithfulness to the input, and which objective is good at both?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'L1 + conditional GAN: almost L1’s pixel error and path agreement (0.22, 80% against 0.21, 81%), with washed-out pixels near the real rate (0.13 against 0.10) instead of L1’s 0.24. The conditional GAN alone is sharp but paints paths that are not in the plan more often. Before shipping, look at tiles side by side with their plans, especially where L1 and L1 + cGAN differ, and check a few plans with unusual layouts. An unconditional GAN would draw convincing tiles that need not match the plan, so its path agreement should drop sharply, as the digit agreement did in section 6. Other answers are acceptable if they tie each number to the question it answers.'}</Prose></details>
      </section>

      <section className="gv-practice" data-lesson-exercise>
        <H3>{'7. A translation that comes back but goes wrong'}</H3>
        <Prose>{'A team trains a CycleGAN between printed house numbers and the same digits painted on brick walls, from two unpaired collections. The round-trip error is tiny. A digit reader trained on painted digits agrees with the printed source only 9% of the time, and the most common readings are 3 → 8, 8 → 3, 5 → 6 and 6 → 5. Explain what the network has learned, why the losses did not prevent it, and two things the team could try.'}</Prose>
        <details><summary>Hint</summary><Prose>{'What does the cycle loss need from G and F? Does swapping two digits in both directions break it?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'G has learned a convincing painted style together with a one-to-one relabelling of some digits (3 and 8, 5 and 6), and F undoes the same swaps, so every round trip returns the input: cycle-consistent, and every output looks like a real painted digit, so the adversarial losses are satisfied too. Neither loss mentions which digit should correspond to which. Things to try: generators with a strong local bias, convolutional with limited reach, so that keeping strokes in place is the easy solution; an identity loss, which asks G to leave a painted digit nearly as it is and so favours maps close to the identity; or a small set of labelled pairs used as a check or as an extra paired loss. Also check whether the outputs are near-identical images that hide the source in faint patterns, the steganography effect, by looking at outputs for different inputs side by side.'}</Prose></details>
      </section>

      <section className="gv-practice" data-lesson-exercise>
        <H3>{'8. Move the stuck generator'}</H3>
        <Prose>{'Copy '}<C>{'variants_common.py'}</C>{', '}<C>{'visits.json'}</C>{' and '}<C>{'earth_mover.py'}</C>{'. Change part 2 of the programme so the stuck generator is a normal at 1.18 hours with spread 0.12, and run it. Report where f* turns, the share of generated mass pushed towards the quick visits, the values of f* at 0.75 and at 2.0 hours (with f* set to 0 at 1.18 hours), and W1. Success: your numbers match the solution, and you can say why the share is close to 0.6.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Change the two calls that use 1.3 and SPREAD in part 2, and the point where f* is set to 0. The turn is where F'}<sub>{'q'}</sub>{' crosses F'}<sub>{'p'}</sub>{'.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'f* turns at 1.211 hours; 0.6019 of the generated mass lies left of the turn; f* is 0.430 at 0.75 hours and 0.760 at 2.0 hours; W1 = 0.4936 hours (and JS = 0.5526 nats, if you also print it). The share is close to 0.6 because the turn is where the generator’s CDF equals the visit CDF, and in the gap between the groups the visit CDF sits at about 0.6, the share of quick visits: the critic sends the generator’s lower 60% to the quick visits and the rest to the tours.'}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{'Further learning'}</H2>
      <ul>
        <li><a href="https://d2l.ai/chapter_generative-adversarial-networks/dcgan.html">{'Zhang, Lipton, Li and Smola, Dive into Deep Learning: Deep Convolutional Generative Adversarial Networks'}</a>{'. A runnable chapter that builds a DCGAN for 64 × 64 sprites, with the transposed-convolution output size and the LeakyReLU choice explained. The next practice after section 4, on larger images.'}</li>
        <li><a href="https://docs.pytorch.org/tutorials/beginner/dcgan_faces_tutorial.html">{'PyTorch tutorial: DCGAN'}</a>{'. The library route at full size: weight initialisation with spread 0.02, the generator and discriminator stacks, Adam with β'}<sub>{'1'}</sub>{' = 0.5, and the training loop with real labels for the generator loss.'}</li>
        <li><a href="https://arxiv.org/abs/1701.07875">{'Arjovsky, Chintala and Bottou, Wasserstein GAN (2017)'}</a>{'. Section 2 compares distances with the parallel-lines example; section 3 derives the critic. Read after section 2; the appendices are for readers comfortable with measure theory.'}</li>
        <li><a href="https://arxiv.org/abs/1704.00028">{'Gulrajani et al., Improved Training of Wasserstein GANs (2017)'}</a>{'. Short and clear: figure 1 is the ring experiment of section 3 at full size; section 4 gives the penalty and its practical choices.'}</li>
        <li><a href="https://arxiv.org/abs/1812.04948">{'Karras, Laine and Aila, A Style-Based Generator Architecture for GANs (2019)'}</a>{'. Figures 1, 3 and 6 are the architecture, style mixing and the disentanglement argument of section 5, on faces at 1024 × 1024.'}</li>
        <li><a href="https://phillipi.github.io/pix2pix/">{'Isola et al., Image-to-Image Translation with Conditional Adversarial Networks: project page'}</a>{' and '}<a href="https://junyanz.github.io/CycleGAN/">{'Zhu et al., CycleGAN project page'}</a>{'. Galleries for sections 6 and 7: the pix2pix page shows its own loss, generator and patch-size comparisons and many paired translations; the CycleGAN page shows horse-to-zebra, season and painting translations, its ablations, a failure-case section on geometric changes and a warning that outputs can hallucinate content. Both link the official code.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <H2>{'Technical references'}</H2>
      <Prose>{'Papers and pages were read on 17 December 2026.'}</Prose>
      <ul>
        <li>{'Radford, Metz and Chintala, '}<a href="https://arxiv.org/abs/1511.06434">{'Unsupervised Representation Learning with Deep Convolutional Generative Adversarial Networks'}</a>{', 2015 (v2): earlier CNN GANs unsuccessful, the architecture guidelines, batch normalization preventing collapse to a single point and omitted at the generator output and discriminator input (section 3); scaling to [−1, 1], N(0, 0.02) initialisation, LeakyReLU 0.2, Adam 0.0002 with β'}<sub>{'1'}</sub>{' = 0.5 (section 4); figure 1; walking the latent space (section 6.1) (section 4 of this lesson).'}</li>
        <li>{'Arjovsky, Chintala and Bottou, '}<a href="https://arxiv.org/abs/1701.07875">{'Wasserstein GAN'}</a>{', ICML 2017: W1 (equation 1), the parallel-lines example (example 1), continuity of W1 (theorem 1), the Kantorovich–Rubinstein duality (equations 2–3), weight clipping and its criticism, Algorithm 1 (c = 0.01, n'}<sub>{'critic'}</sub>{' = 5, RMSProp 0.00005), instability with momentum, no observed mode collapse (sections 2, 3 and 4) (sections 2 and 3 of this lesson).'}</li>
        <li>{'Gulrajani, Ahmed, Arjovsky, Dumoulin and Courville, '}<a href="https://arxiv.org/abs/1704.00028">{'Improved Training of Wasserstein GANs'}</a>{', NeurIPS 2017: proposition 1 and its corollary, capacity underuse and weights at the clipping limits (figure 1, section 3), the penalty (equation 3) with λ = 10, interpolated samples, no batch normalization in the critic, two-sided penalty, Algorithm 1 defaults (section 4) (section 3).'}</li>
        <li>{'Karras, Laine and Aila, '}<a href="https://arxiv.org/abs/1812.04948">{'A Style-Based Generator Architecture for Generative Adversarial Networks'}</a>{', CVPR 2019: figure 1, AdaIN (equation 1), the learned constant input (section 2.1), style mixing and its effects (section 3.1, figure 3), noise inputs (section 3.2), the disentanglement argument (section 4, figure 6), losses used (section 2.1) (section 5).'}</li>
        <li>{'Mirza and Osindero, '}<a href="https://arxiv.org/abs/1411.1784">{'Conditional Generative Adversarial Nets'}</a>{', 2014: conditioning both players on extra information (section 6).'}</li>
        <li>{'Isola, Zhu, Zhou and Efros, '}<a href="https://arxiv.org/abs/1611.07004">{'Image-to-Image Translation with Conditional Adversarial Networks'}</a>{', CVPR 2017: equations 1–4, L1 rather than L2, noise as dropout (section 3.1), U-Net skips and PatchGAN (section 3.2), optimisation (section 3.3), the objective ablation and the unconditional variant (section 4.2, table 1), L1 and the median (section 4.2) (section 6).'}</li>
        <li>{'Zhu, Park, Isola and Efros, '}<a href="https://arxiv.org/abs/1703.10593">{'Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks'}</a>{', ICCV 2017: the under-determined mapping and back-translation (section 1), figure 3, the cycle loss (equation 2), λ = 10, least-squares loss and PatchGANs (section 4), permuted tree and building labels and failed geometric changes (section 6) (section 7).'}</li>
        <li>{'Chu, Zhmoginov and Sandler, '}<a href="https://arxiv.org/abs/1712.02950">{'CycleGAN, a Master of Steganography'}</a>{', NeurIPS 2017 workshop: source information hidden in a nearly imperceptible signal (abstract) (section 7).'}</li>
        <li>{'SciPy '}<a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.wasserstein_distance.html">{'scipy.stats.wasserstein_distance'}</a>{' and PyTorch '}<a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.ConvTranspose2d.html">{'ConvTranspose2d'}</a>{' and '}<a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.instance_norm.html">{'instance_norm'}</a>{' documentation: the library routes checked in '}<C>{'earth_mover.py'}</C>{' and '}<C>{'building_blocks.py'}</C>{' (sections 2, 4 and 5).'}</li>
      </ul>
      <Prose>{'Runnable files: '}<a href={CODE + 'README.md'} download>{'README.md'}</a>{' explains how to run them and '}<a href={CODE + 'data-provenance.md'} download>{'data-provenance.md'}</a>{' describes the visits and the digits. The saved results the labs draw are in '}<C>{'critics.json'}</C>{', '}<C>{'dcgan.json'}</C>{', '}<C>{'style.json'}</C>{', '}<C>{'pix2pix.json'}</C>{' and '}<C>{'cyclegan.json'}</C>{'. Each '}<C>{'.stdout.txt'}</C>{' file is the saved output of a run with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2 and PyTorch 2.6.0 on a laptop CPU; training results can differ slightly on other machines or versions.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{'Ready to continue'}</H2>
      <Prose>{'In brief: the earth mover’s distance W1 measures how far generated mass must travel to match the data; on a line it is the area between the CDFs, and unlike JS its slope survives when the distributions stop overlapping. By the Kantorovich–Rubinstein duality it is the best score gap of a 1-Lipschitz critic; the best critic’s slope is ±1 and tells each sample which way to move. Weight clipping enforces the limit crudely, leaving weights at ±c and slopes that vanish or exceed 1; the gradient penalty pulls the slope towards 1 on lines between real and generated samples. DCGAN made convolutional GANs train with strided and transposed convolutions, batch normalization in the right places and tanh outputs; without batch normalization our runs collapsed to one digit. StyleGAN feeds a mapped code w into every layer through AdaIN, which replaces each map’s strength and offset, and mixing codes across layers separates what coarse and fine layers decide. pix2pix adds a conditional, patch-based discriminator to L1, which on its own averages plausible answers into grey. CycleGAN learns from unpaired collections with a cycle loss, which forces the translation to keep information but not to keep meaning.'}</Prose>
      <Prose>{'You are ready to move on if you can, without the page: name the problem each variant fixes; compute W1 and JS for two separated distributions and explain the difference; read the best critic’s slopes for a one-dimensional case; explain what clipping does to a critic’s weights and slopes and what the penalty does instead; size a DCGAN generator and stamp a transposed convolution; trace AdaIN; explain why L1 completions are grey and what the cGAN and PatchGAN add; and explain why a small cycle error does not prove a correct translation.'}</Prose>
      <Prose>{'Next in this section, '}<a href={lesson('mode-collapse-training-stability')}>{'Mode Collapse & Training Stability'}</a>{' studies why GAN training collapses or circles, as several runs in this lesson and the fundamentals lesson did, and what helps. Later in the module, '}<a href={lesson('autoencoders-denoising-autoencoders')}>{'Autoencoders & Denoising Autoencoders'}</a>{' begins the route to models that, unlike GANs, keep a likelihood or a reconstruction.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'GAN Variants (DCGAN, WGAN, StyleGAN, CycleGAN, Pix2Pix)',
  slug: 'gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix',
  readTime: '~90 min read + 75 min practice',
  content: GanVariantsLesson,
};
