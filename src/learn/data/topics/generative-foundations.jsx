import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { GfAnatomy, GfBandwidthCurve, GfChangeOfVariables, GfContinuousLatent, GfDensityArea, GfInverseCdf, GfKnnBalls, GfLikelihoodReading, GfMonteCarlo, GfRoutePosterior, GfSampler, GfSpikeBump, GfSurvey } from '../../components/lesson-labs/GenFoundDrawings.jsx';
import { GfObjectivesLab, GfSpreadLab, GfWeightsLab } from '../../components/lesson-labs/GenFoundLabs.jsx';
import { Table } from '../../components/lesson-labs/GenFoundShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/genfound.css';

const CODE = '/learn-code/generative-foundations/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="gf-math" role="group" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, module = 'generative-models') => `/learn/path/full-curriculum/${id}?module=${module}`;
/** Inline code with break opportunities after . _ : / - */
const C = ({ children }) => <code>{String(children).split(/(?<=[._:/-])/).flatMap((p, i) => (i ? [<wbr key={i} />, p] : [p]))}</code>;
const M = InlineMath;

const FAMILIES = [
  ['Mixture of normals (this lesson)', 'exact: a sum over components', 'exact, in one pass', 'exact posterior over components'],
  ['Autoregressive model', 'exact: a product of next-step probabilities, evaluated in parallel', 'one step at a time, sequentially', 'no hidden variable'],
  ['Normalizing flow', 'exact, through the change of variables (section 5)', 'one pass for most designs; some designs trade fast sampling for slow density', 'the noise that produced x, by inverting the map'],
  ['Variational autoencoder', 'intractable; a lower bound is used instead', 'one pass: draw z, decode', 'approximate, by an encoder network'],
  ['Generative adversarial network', 'none: the model only produces samples', 'one pass: noise through a generator', 'none built in'],
  ['Boltzmann machine and other energy-based models', 'known only up to a normalising constant', 'needs a Markov chain', 'by Markov chain sampling'],
];

const EXTREMES = [
  ['commute model (made the data)', '−3.771', '80 of 80', '75 of 80'],
  ['fitted three-route mixture', '−3.888', '80 of 80', '77 of 80'],
  ['one normal', '−4.064', '72 of 80', '80 of 80'],
  ['bike route only', '−20.650', '80 of 80', '45 of 80'],
  ['copy machine', '−197.409', '80 of 80', '70 of 80'],
  ['1% model, 99% noise', '−4.760', '42 of 80', '77 of 80'],
];

function GenerativeFoundationsLesson() {
  return <div className="lesson-flow gf-flow">
    <section>
      <Prose>{'In an invented town, the transport office asked 160 people how long their commute takes and wrote down the minutes, nothing else. Two teams want to use the survey. The planning team asks “how unusual is a 60-minute commute?”, which needs a number for any time you name. The simulation team needs a thousand realistic commute times to feed a traffic model, which needs a way to make new times that look like the survey. Both teams need a generative model: a probability distribution over the data that can score a given time and can produce new ones. This lesson builds one for the survey, scores it, samples from it, gives it a hidden variable, and then shows why “good samples” and “good scores” are different questions.'}</Prose>

      <Prose opening="summary"><strong>{'You will learn to'}</strong>{' read a probability density in its units and turn it into probabilities; score a generative model by its average log-likelihood on held-out data and explain why held-out matters; turn random numbers into samples by ancestral and inverse-CDF sampling; write a model with a hidden variable, infer that variable from an observation, and explain why its marginal density can be intractable; measure the fidelity and coverage of a model’s samples; and compare what forward and reverse KL divergence reward when a model cannot fit everything.'}</Prose>

      <Prose opening="prerequisites"><strong>{'Prerequisites:'}</strong>{' '}<a href={lesson('probability-distributions-bayes-theorem', 'math-foundations')}>{'Probability Distributions & Bayes’ Theorem'}</a>{' (densities, the normal distribution, Bayes’ rule) and '}<a href={lesson('maximum-likelihood-map-estimation', 'math-foundations')}>{'Maximum Likelihood & MAP Estimation'}</a>{' (the likelihood of fixed data as a function of parameters, log-likelihood, fitting a normal). '}<a href={lesson('entropy-cross-entropy-kl-divergence', 'math-foundations')}>{'Entropy, Cross-Entropy & KL Divergence'}</a>{' helps in sections 3 and 7; the parts needed are restated there.'}</Prose>

      <Prose opening="route">{'Read sections 1 to 4 in order: the model, its density, its score and its sampler. Section 5 adds the hidden variable that later lessons on variational autoencoders and diffusion depend on; its last part, on the change of variables, is a deeper branch. Sections 6 and 7 hold the three labs and the central comparison of fidelity, coverage and likelihood. Section 8 maps everything to SciPy and scikit-learn. Every number in the text is printed by one of the programmes, which run on a laptop CPU in seconds and download nothing.'}</Prose>
    </section>

    <section>
      <H2>{'1. A model that can score and a model that can make'}</H2>

      <Prose>{'The data unit is one commute time x, in minutes. The office kept 80 times for building models (the training times) and set 80 aside for checking them (the held-out times). Here is the survey.'}</Prose>

      <GfSurvey />

      <Prose>{'Three bumps, near 18, 35 and 52 minutes, suggest three kinds of commute, and the office knows the town has bike lanes, a bus line and a train. The survey does not say who took which. To be able to check every claim in this lesson against the truth, the data was made for it: each time was drawn from a known process in which half the people cycle (about 18 ± 3 minutes), 30% take the bus (34 ± 4) and 20% the train (52 ± 5). With real survey data you never see that process; here it lets you see exactly how far each model is from it. The '}<a href={CODE + 'data-provenance.md'} download>{'data notes'}</a>{' give the details.'}</Prose>

      <Program file="make_commutes.py" />
      <Output file="make_commutes.py.stdout.txt" />

      <Prose>{'A '}<strong>{'generative model'}</strong>{' of this data is a probability distribution over commute times with adjustable parameters θ, written '}<M>{'p_\\theta(x)'}</M>{'. The first model of the lesson has the three routes as its parts. Here it is, with the three operations a generative model can offer.'}</Prose>

      <GfAnatomy />

      <Prose>{'Start with the parameter box. The parameters are a weight, a centre and a spread for each route: nine numbers. '}<strong>{'Evaluating'}</strong>{' the model at a time returns its density there, a number in probability per minute that section 2 explains; this serves the planning team. '}<strong>{'Sampling'}</strong>{' turns random numbers into a new time that follows the model’s distribution; this serves the simulation team, and section 4 builds it. '}<strong>{'Inferring'}</strong>{' runs the other way: given a time, how probable is each route? The route is a '}<strong>{'latent variable'}</strong>{', part of the model but never observed, and section 5 shows how inference works and why it is sometimes hard.'}</Prose>

      <Prose>{'A classifier answers a different question. It models p(route | x), the label given the input, and needs labelled examples. A generative model describes how the data itself is spread, p(x), and needs only the data. Some generative models can do all three operations easily, some only one: a generative adversarial network can sample but cannot evaluate a density at all. Separating the three operations is the habit this lesson builds.'}</Prose>
    </section>

    <section>
      <H2>{'2. Density: probability per minute'}</H2>

      <Prose>{'What is the probability that a commute takes exactly 30.0 minutes? For a measurement on a continuous scale it is zero: 30.0 stands for 29.95 to 30.05, and a truly exact 30 has no width. Probabilities belong to intervals. A '}<strong>{'probability density'}</strong>{' p(x) is the number that turns an interval into a probability: for a short interval of width δ near x,'}</Prose>

      <MathBlock label="Density as probability per unit">{'\\begin{aligned}&P(x<X<x+\\delta)\\\\&\\quad\\approx p(x)\\,\\delta.\\end{aligned}'}</MathBlock>

      <Prose>{'So density has units of probability per minute, and only its area means probability. Here is the density of the commute process.'}</Prose>

      <GfDensityArea />

      <Prose>{'The height at 18 minutes is 0.0665 per minute; at 34 minutes 0.0299. Neither is a probability. The shaded area between 30 and 35 minutes is: 0.1321, the share of commutes in that range. For any interval,'}</Prose>

      <MathBlock label="Probability as area">{'\\begin{aligned}&P(a<X<b)\\\\&\\quad=\\int_a^b p(x)\\,dx,\\end{aligned}'}</MathBlock>

      <Prose>{'and the whole area is 1, because some commute time is certain. A 0.1-minute interval around 30 minutes holds probability 0.00182, close to 0.1 times the density there. Measure the same commutes in hours and every density is multiplied by 60, because an hour holds 60 minutes: the peak becomes 3.99 per hour. A density above 1 is ordinary; it means the probability is packed into less than one unit of x. The area, and every probability, stays the same.'}</Prose>

      <Prose>{'The same units explain the most common misreading of a density: a high point is not a large amount of probability. Look at a piece of probability squeezed into a narrow spike beside a broad bump.'}</Prose>

      <GfSpikeBump />

      <Prose>{'The spike’s peak, 0.160 per minute, is more than five times the bump’s, yet the spike holds 0.02 of the probability and the bump 0.3. A sampler would land in the bump fifteen times as often. Keep this in mind whenever a model reports the density of its single most likely point, its mode: in a distribution with a narrow peak or many dimensions, the most likely point can be a place where samples almost never fall.'}</Prose>

      <Program file="commute_common.py" />

      <Prose>{'This shared module holds the formulas every programme uses: the normal log density, a mixture’s log density computed with the log-sum-exp trick so that tiny densities do not round to zero, the sampler, route inference, a kernel density, expectation-maximisation and the fidelity and coverage counts. Each is explained where it is first used. The density programme evaluates the commute density, turns it into probabilities with the normal cumulative distribution, checks that the total area is 1 and changes the units.'}</Prose>

      <Program file="density_basics.py" />
      <Output file="density_basics.py.stdout.txt" />

      <Prose>{'Check your reading of the output: the density at 18 minutes is 0.0665 per minute. About how much probability lies between 17.9 and 18.1 minutes? Width times density gives 0.2 × 0.0665 = 0.0133, and because the curve is nearly flat at its peak, the true area is very close to that.'}</Prose>
    </section>

    <section>
      <H2>{'3. Likelihood: scoring a model on times it has not seen'}</H2>

      <Prose>{'The planning team now has two candidate models: one normal distribution fitted to the 80 training times, and the three-route mixture fitted to them. Which describes commutes better? In '}<a href={lesson('maximum-likelihood-map-estimation', 'math-foundations')}>{'Maximum Likelihood & MAP Estimation'}</a>{' the likelihood scored parameter values by the probability, or density, they give to fixed data. The same number scores whole models. Read each model’s density at every held-out time.'}</Prose>

      <GfLikelihoodReading />

      <Prose>{'The first held-out time is 15.8 minutes. The mixture gives it 0.0526 per minute, the normal 0.0194. Taking logarithms, −2.944 against −3.944: the mixture is ahead by 1.0 nats on this time, a factor of e ≈ 2.7 in density. Repeat for all 80 held-out times, assumed independent, and average:'}</Prose>

      <MathBlock label="Average held-out log-likelihood">{'\\bar\\ell=\\frac{1}{n}\\sum_{i=1}^{n}\\log p_\\theta(x_i).'}</MathBlock>

      <Prose>{'Three choices are built into this score. The logarithm turns the product of 80 densities, which for the mixture would be a number near 10⁻¹³⁵, into a sum. The average makes scores on sets of different sizes comparable. And the times are held out: they were not used to fit θ. The unit is the nat when the logarithm is natural; dividing by log 2 converts to bits. Higher is better.'}</Prose>

      <Program file="heldout_likelihood.py" />
      <Output file="heldout_likelihood.py.stdout.txt" />

      <Prose>{'The mixture scores −3.888 on held-out times and the single normal −4.064, so the mixture wins by 0.176 nats per time. The process that made the data scores −3.771 on these 80 times. Both fitted models score better on their training times than on the held-out ones, because their parameters were tuned to the training times.'}</Prose>

      <Prose>{'The held-out average estimates an expectation: the average of log p'}<sub>{'θ'}</sub>{'(x) over commutes drawn from the real process. That expectation is the negative of the '}<a href={lesson('entropy-cross-entropy-kl-divergence', 'math-foundations')}>{'cross-entropy'}</a>{' between the real distribution and the model, and no model can beat the negative entropy of the real distribution itself; section 7 computes it as −3.684 nats. The −3.771 above is a little below that only because 80 times are a small sample.'}</Prose>

      <Prose>{'Two limits come with these numbers, and this is their one home. First, log densities depend on units: measure the times in hours and every log density rises by log 60 = 4.094, so the mixture would score +0.206 per hour. Compare log-likelihoods only on the same data, in the same units. Image models report bits per dimension for the same reason: the score is divided by the number of pixel values so that images of different sizes can be compared. Second, a held-out score from 80 times is noisy; a difference of a few hundredths of a nat could reverse on another 80 times.'}</Prose>

      <H3>{'Why the times must be held out'}</H3>

      <Prose>{'A model can earn a high training score by memorising. A '}<strong>{'kernel density'}</strong>{' model puts one small normal bump of width h on every training time and averages them. Narrow the bumps and each training time sits on its own peak.'}</Prose>

      <GfBandwidthCurve />

      <Prose>{'The training score rises without limit as the width shrinks: at 0.05 minutes it is −1.995, far above anything the real process can achieve on fresh data. The held-out score tells the truth. At width 0.05 the held-out time 66.8 minutes, which is 7.2 minutes from the nearest training time, gets log density −10,370, and that single time drags the average down by 130 nats. The held-out log-likelihood punishes any real time that the model treats as nearly impossible. That property returns in sections 6 and 7 as the reason likelihood rewards coverage.'}</Prose>
    </section>

    <section>
      <H2>{'4. Sampling: turning random numbers into new commutes'}</H2>

      <Prose>{'The simulation team needs new times. A computer’s random number generator produces numbers spread evenly between 0 and 1. A '}<strong>{'sampler'}</strong>{' is a fixed function that turns such numbers into data, arranged so that its outputs follow the model’s distribution. For the three-route model it takes two steps, the same two steps the model’s story tells: pick a route, then a time on that route.'}</Prose>

      <GfSampler />

      <Prose>{'Follow the first sample. The weights 0.5, 0.3 and 0.2 are laid end to end on the interval from 0 to 1. The random number u = 0.7477 falls in the bus stretch, from 0.5 to 0.8, which happens with probability 0.3, the bus weight. A second number ε, drawn from a standard normal distribution, is then stretched by the bus spread and moved to the bus centre:'}</Prose>

      <MathBlock label="Scale and shift">{'x=\\mu_z+\\sigma_z\\,\\varepsilon.'}</MathBlock>

      <Prose>{'Here z is the route, '}<M>{'\\mu_z'}</M>{' and '}<M>{'\\sigma_z'}</M>{' its centre and spread, so 34 + 4 × (−0.2326) = 33.07 minutes. The standard normal number itself comes from one more uniform number: passing u = 0.40804 through the inverse of the normal cumulative distribution gives −0.2326. Drawing the hidden variable first and the observation given it is called '}<strong>{'ancestral sampling'}</strong>{'.'}</Prose>

      <Prose>{'In one dimension a single uniform number is enough. The cumulative distribution F(t) is the probability of a commute at most t minutes long, the area under the density to the left of t. Read a uniform number across to F and down to t.'}</Prose>

      <GfInverseCdf />

      <Prose>{'This '}<strong>{'inverse-CDF sampling'}</strong>{' works because the probability that u is at most F(t) is exactly F(t). It needs F and its inverse, which is easy for one number and impractical for a whole image. Notice the middle reading: half of all commutes are shorter than 25.19 minutes, a time in the thin valley between the bike and bus bumps. The middle of a distribution need not be a typical value.'}</Prose>

      <Program file="sampling.py" />
      <Output file="sampling.py.stdout.txt" />

      <Prose>{'The last block is the check every sampler needs: draw many samples and compare their shares with the areas under the density. Over 100,000 samples, 29.50% land between 15 and 20 minutes against an area of 0.2945. The sampler and the density describe the same distribution.'}</Prose>

      <Prose>{'Every sampler in the later lessons has this shape: random numbers in, a deterministic function, data out. A generative adversarial network’s generator, a variational autoencoder’s decoder, a normalizing flow and a diffusion model’s denoising loop are all such functions, learned by a neural network instead of written down. Building a sampler does not give you the density: the generator of an adversarial network turns noise into images, but nothing in it says how probable a given image is.'}</Prose>
    </section>

    <section>
      <H2>{'5. Latent variables: the route nobody recorded'}</H2>

      <Prose>{'The sampler drew a route and then a time, but the survey only shows the time. The route is a latent variable z. The model is written as a joint distribution over both, p(z) for the route and p(x | z) for the time given the route, and the density of a time alone, its '}<strong>{'marginal'}</strong>{' density, adds up every way of producing it:'}</Prose>

      <MathBlock label="Marginal density of a mixture">{'p(x)=\\sum_{z}p(z)\\,p(x\\mid z).'}</MathBlock>

      <Prose>{'With three routes this is a sum of three terms: weight times route density, which is exactly how the mixture was evaluated in section 3. Inference reverses the arrow. Given a time, Bayes’ rule from the '}<a href={lesson('probability-distributions-bayes-theorem', 'math-foundations')}>{'probability lesson'}</a>{' gives each route’s probability:'}</Prose>

      <MathBlock label="Posterior over the route">{'p(z\\mid x)=\\frac{p(z)\\,p(x\\mid z)}{p(x)}.'}</MathBlock>

      <GfRoutePosterior />

      <Prose>{'At 41.2 minutes the three terms are practically 0 for bike, 0.00592 for bus and 0.00155 for train, per minute. Their sum, 0.00747, is the marginal density p(41.2), and dividing each term by it gives the posterior: bus 0.793, train 0.207. These posteriors are the “responsibilities” that '}<a href={lesson('gaussian-mixture-models-gmm-em-algorithm', 'classical-ml')}>{'Gaussian Mixture Models & EM'}</a>{' uses to fit the weights, centres and spreads; the programmes reuse that algorithm in '}<C>{'fit_mixture_em'}</C>{' without deriving it again. Here, evaluating, sampling and inferring are all exact and cheap, because z takes only three values.'}</Prose>

      <H3>{'When the hidden variable is continuous'}</H3>

      <Prose>{'Suppose the hidden variable is instead a traffic level z, any real number, standard normal, and the time given z scatters 2 minutes around 30 × e'}<sup>{'0.3z'}</sup>{'. The sum becomes an integral over z.'}</Prose>

      <GfContinuousLatent />

      <MathBlock label="Marginal density with a continuous latent variable">{'\\begin{aligned}&p(x)\\\\&\\quad=\\int p(z)\\,p(x\\mid z)\\,dz.\\end{aligned}'}</MathBlock>

      <Prose>{'For this curve the integral has no formula. With one hidden dimension it can still be done numerically on a fine grid of z values: 0.0434 per minute at 30 minutes. Real generative models have tens to thousands of latent dimensions, and a grid with 100 points per dimension needs 100'}<sup>{'d'}</sup>{' points, 10'}<sup>{'100'}</sup>{' for d = 50. A neural network p(x | z) makes it worse: no integral over its output has a closed form. This is what “the marginal likelihood is intractable” means, and it is the problem that variational autoencoders were designed around.'}</Prose>

      <Prose>{'One way round the integral is to sample it: draw K traffic levels from p(z) and average p(x | z) over them. The average is a Monte Carlo estimate of p(x), correct on average for any K. The question is how spread out the estimates are.'}</Prose>

      <GfMonteCarlo />

      <Program file="latent_marginal.py" />
      <Output file="latent_marginal.py.stdout.txt" />

      <Prose>{'At 30 minutes, which ordinary traffic levels explain, a hundred draws give estimates with a relative spread of 0.16 around the grid value. At 60 minutes only rare traffic levels, near z = 2.3, contribute, so most draws contribute almost nothing and the estimate depends on luck: even with 100 draws its relative spread is 0.85. The last column shows a second problem. The log of an average estimate is too low on average (the logarithm is concave, so averaging logs of noisy estimates falls below the log of their mean), so a training loss built from it is biased. The '}<a href={lesson('vae-elbo')}>{'VAE & ELBO'}</a>{' lesson (planned) replaces this estimate with a lower bound that uses an encoder to propose likely z values; the '}<a href={lesson('normalizing-flows-realnvp-glow-neural-ode')}>{'normalizing flows'}</a>{' lesson (planned) avoids the integral by making the map from noise to data invertible.'}</Prose>

      <Prose>{'Which operations are easy differs from one family of models to the next, and this is the first thing to ask about any of them:'}</Prose>

      <div className="gf-families">
        <Table label="Which operations each model family makes easy" headers={['Model family', 'Evaluate the density', 'Sample', 'Infer a hidden variable']} rows={FAMILIES} />
      </div>

      <Prose>{'Each row is a lesson later in this module or a neighbour, and an '}<a href={lesson('causal-language-modeling-next-token-prediction', 'large-language-models')}>{'autoregressive language model'}</a>{' is the second row applied to text. Exact density and easy sampling need not come together.'}</Prose>

      <H3>{'Deeper: when a sampler also gives a density'}</H3>

      <Prose>{'Deeper branch. The route sampler x = μ + σε is invertible, and for invertible samplers the density can be read off the map. Take the bus route, x = 34 + 4ε, and follow one strip of probability through it.'}</Prose>

      <GfChangeOfVariables />

      <Prose>{'The map stretches every interval by a factor of 4, and probability is conserved, so density shrinks by the same factor. Writing ε = (x − μ)/σ for the noise that produces x,'}</Prose>

      <MathBlock label="Change of variables for a scale and shift">{'p_x(x)=\\frac{1}{\\sigma}\\,p_\\varepsilon\\!\\left(\\frac{x-\\mu}{\\sigma}\\right).'}</MathBlock>

      <Prose>{'This is where the 1/σ in the normal density comes from, and it is the same unit conversion as minutes to hours in section 2. For any invertible, differentiable map the factor is the absolute value of dε/dx at x; in several dimensions it is the absolute determinant of the Jacobian matrix of the inverse map. Rezende and Mohamed (2015) chained many such invertible maps into a normalizing flow, so that a simple noise density is reshaped step by step and every step’s factor is tracked. That is how flows get exact densities and exact sampling at once.'}</Prose>
    </section>

    <section>
      <H2>{'6. Fidelity and coverage: what samples show that likelihood hides'}</H2>

      <Prose>{'The simulation team does not care about densities. It looks at the generated times and asks two questions. Are they realistic, lying where real commutes lie? That is '}<strong>{'fidelity'}</strong>{'. Do they include every kind of commute, in the right places, or only some? That is '}<strong>{'coverage'}</strong>{'. A single held-out log-likelihood mixes both into one number. Samples can separate them.'}</Prose>

      <Prose>{'To count them, the lesson uses the improved precision and recall of Kynkäänniemi and colleagues (2019): fidelity is their precision, coverage their recall. Each point gets an interval reaching to its k-th nearest neighbour in its own set, and the union of these intervals estimates where that set lives. Here is the counting on eight real and eight generated points.'}</Prose>

      <GfKnnBalls />

      <Prose>{'Fidelity is the share of generated samples inside the real intervals; coverage is the share of real points inside the generated intervals. For the commute models the real set is the 80 held-out times, the generated set is 80 samples, and k = 3, the value the paper recommends. Every model turns the same 80 fixed pairs (u, ε) into its samples, so when you change a model, its samples move but the randomness behind them does not.'}</Prose>

      <Prose>{'The lab asks the question from the blueprint of this lesson: can plausible samples coexist with poor coverage? The three sliders set how much weight each route gets; the weights are scaled to sum to 1. The drawing shows the model’s density over the dashed commute distribution, its 80 samples as violet dots, and the held-out times as ticks. A rose ring marks a sample that falls away from every real time; a rose tick marks a held-out time no sample reaches.'}</Prose>

      <GfWeightsLab />

      <Prose>{'At the default weights the model is the process that made the data: fidelity 80 of 80, coverage 75 of 80, held-out log-likelihood −3.771. The five uncovered held-out times are two long train commutes and three near 34 minutes, where by chance the 80 samples left a small hole; counts from 80 samples are noisy, and a slightly different set of weights can score a few more or fewer. Now set the bus and train weights to 0. Every sample is a bike commute, so every sample is realistic: fidelity stays 80 of 80. Coverage drops to 45 of 80, and the held-out log-likelihood collapses to −20.650, because the bus and train times in the held-out set now get almost no density. A simulation built on this model would look entirely plausible, sample by sample, and be wrong about 45% of the town. Then try the opposite mistake: raise the train weight to 1 and lower the bike weight to 0.1. Fidelity stays 80 of 80 and coverage only drops to 69 of 80, because a few bike samples remain, but the held-out log-likelihood falls to −4.584: the bike times still get some density, just far too little.'}</Prose>

      <Prose>{'Weights decide which kinds of commute appear. Spread decides how tightly samples hug each kind. The second lab multiplies all three route spreads by one factor and draws how the three measures change with it.'}</Prose>

      <GfSpreadLab />

      <Prose>{'Slide the factor down to 0.4. Samples crowd at the route centres: every one is realistic (80 of 80), but only 52 of 80 held-out times have one nearby, and the held-out log-likelihood falls to −5.927. Slide it up to 2.5. Samples spill into the gaps and below zero minutes: fidelity falls to 73 of 80 while coverage stays at 75, and the held-out score, −3.954, is barely worse than at 1. The curves show the general shape: fidelity falls and coverage rises as the model spreads out, and likelihood is far harsher on a model that is too narrow than on one that is too wide. On these 80 held-out times the best factor is 1.15, slightly wider than the process that made the data; with a different 80 it would move.'}</Prose>

      <H3>{'Two models that break the link'}</H3>

      <Prose>{'Theis, van den Oord and Bethge (2016) argued that likelihood and sample quality are largely independent in high dimensions, with two constructions you can build on the survey. The '}<strong>{'copy machine'}</strong>{' samples by replaying training times with a tiny jitter; its density is the kernel density of section 3 at width 0.05. The second model mixes 1% of the commute model with 99% of noise spread evenly from 0 to 120 minutes.'}</Prose>

      <Program file="fidelity_coverage.py" />
      <Output file="fidelity_coverage.py.stdout.txt" />

      <div className="gf-extremes">
        <Table label="Held-out log-likelihood, fidelity and coverage of six models" headers={['Model', 'Held-out log-likelihood', 'Fidelity', 'Coverage']} rows={EXTREMES} />
      </div>

      <Prose>{'The copy machine’s samples are real times with a jitter, so all 80 are realistic, and they reach 70 of the held-out times; its held-out log-likelihood, −197.409, is the worst in the table. Good samples do not imply good likelihood. The 1% model has the opposite failure: none of its 80 samples came from the commute model, yet its held-out score, −4.760, is only 0.990 nats below the commute model’s. The reason is one line of algebra: its density is at least 1% of the good density, so'}</Prose>

      <MathBlock label="The one-percent bound">{'\\begin{aligned}&\\log p_{\\text{mix}}(x)\\\\&\\quad\\ge\\log p(x)-\\log 100.\\end{aligned}'}</MathBlock>

      <Prose>{'No mixture of this kind can lose more than log 100 = 4.605 nats per point. On a 32 × 32 colour image, Theis and colleagues note, log-likelihoods of different models can differ by thousands of nats, so 4.6 nats is invisible while 99% of samples are noise. In one dimension the noise is not so easy to spot: 42 of its 80 noise samples land near some real time, because the real times cover much of the range from 12 to 67 minutes. In high dimensions almost no noise sample lands near real data, which is why the same model would show near-zero fidelity there.'}</Prose>

      <Prose>{'These counts have their own limits. They depend on k, on the number of samples, and above all on the space distances are measured in: for images, distances between raw pixels say little, so evaluations embed images with a trained network first, as the planned '}<a href={lesson('evaluation-metrics-for-generative-models-fid-is-clip-score')}>{'evaluation metrics'}</a>{' lesson describes. A single outlying sample also gets a wide interval that can cover many real points; Naeem and colleagues (2020) proposed density and coverage metrics to make the counts more robust to such outliers. Report fidelity, coverage and held-out likelihood side by side, and state which question each answers.'}</Prose>
    </section>

    <section>
      <H2>{'7. Comparing objectives on one small distribution'}</H2>

      <Prose>{'Training a model means choosing an objective, a number that measures how far the model q is from the data distribution p, and adjusting q to shrink it. When the model family cannot match p exactly, the objective decides which mismatch to accept, and the fidelity-coverage trade-off of section 6 is that decision. The clearest case is the smallest: fit a single normal q to the three-route distribution p.'}</Prose>

      <Prose>{'The '}<a href={lesson('entropy-cross-entropy-kl-divergence', 'math-foundations')}>{'KL divergence'}</a>{' from p to q is the average, over commutes drawn from p, of log p(x) − log q(x). Splitting the average into two parts,'}</Prose>

      <MathBlock label="Forward KL split into two averages">{'\\begin{aligned}&\\mathrm{KL}(p\\,\\|\\,q)\\\\&\\quad=\\mathbb{E}_p[\\log p(x)]\\\\&\\quad\\phantom{=}-\\mathbb{E}_p[\\log q(x)].\\end{aligned}'}</MathBlock>

      <Prose>{'The first part does not depend on q. The second is the expected log-likelihood of q, the quantity that section 3’s held-out average estimates. So maximum likelihood, on enough data, minimises this '}<strong>{'forward KL'}</strong>{'. It averages over where p has mass, and wherever p puts commutes and q puts almost no density, log q(x) is hugely negative: forward KL punishes missing coverage. The '}<strong>{'reverse KL'}</strong>{' swaps the roles and averages over where q puts its samples:'}</Prose>

      <MathBlock label="Reverse KL">{'\\begin{aligned}&\\mathrm{KL}(q\\,\\|\\,p)\\\\&\\quad=\\mathbb{E}_q\\!\\left[\\log\\frac{q(x)}{p(x)}\\right].\\end{aligned}'}</MathBlock>

      <Prose>{'Wherever q puts mass and p has almost none, log p(x) is hugely negative: reverse KL punishes poor fidelity. The lab computes both on a fine grid for any normal you choose. The sliders set its mean and spread, the menu jumps to the best fits, and the two maps under the controls show each objective over every combination of mean and spread, brighter where it is smaller.'}</Prose>

      <GfObjectivesLab />

      <Prose>{'The forward-KL best normal sits at 29.6 minutes with spread 13.7: the mean and spread of p itself. It covers all three routes, and pays for it by putting density in the gaps and even 1.5% of its mass below zero minutes, so its reverse KL is 0.979 nats against a forward KL of 0.353. Now choose the bike-only fit in the menu. That normal hugs the bike route; almost all its mass lies where commutes really are, so its reverse KL is only 0.665, but it misses half the town and its forward KL is 12.54. On the reverse map this point sits in its own bright basin: an optimiser started near the bike route stays there. The reverse map has a second, deeper basin at mean 33.7 and spread 11.1, a normal that covers bus and train and part of the bike route, with reverse KL 0.483. With three routes this close together, reverse KL compromises; with routes far apart its basins sit on single routes.'}</Prose>

      <Program file="objectives.py" />
      <Output file="objectives.py.stdout.txt" />

      <Prose>{'The same answer arrives by two routes. Fitting a normal to the 80 training times by maximum likelihood gave mean 28.29 and spread 12.72 minutes in section 3; minimising forward KL against the full distribution gives 29.6 and 13.7. They agree because maximum likelihood is forward KL estimated from a sample; they differ by the sampling noise of 80 times. The entropy line gives the ceiling quoted in section 3: no model can score better than −3.684 nats per commute on average.'}</Prose>

      <Prose>{'Reverse KL needs the density p, which real data never supplies, so no one trains with it directly. It still matters because other objectives lean towards it. Goodfellow’s 2016 tutorial on generative adversarial networks notes that the divergence the 2014 adversarial game minimises, the Jensen–Shannon divergence, behaves somewhat more like the reverse direction than like maximum likelihood, and also that the tendency of such networks to produce few kinds of output is probably a training failure rather than a property of the divergence. The '}<a href={lesson('f-divergences-integral-probability-metrics', 'math-foundations')}>{'f-divergences'}</a>{' lesson covers that family of objectives, and the '}<a href={lesson('generative-adversarial-networks-gan-fundamentals')}>{'GAN fundamentals'}</a>{' lesson and the '}<a href={lesson('mode-collapse-training-stability')}>{'mode collapse'}</a>{' lesson build on the trade-off seen here.'}</Prose>
    </section>

    <section>
      <H2>{'8. The same operations with SciPy and scikit-learn'}</H2>

      <Prose>{'Each scratch operation has a library counterpart. The bridge runs them on the same training and held-out times and compares the results.'}</Prose>

      <Program file="library_bridge.py" />
      <Output file="library_bridge.py.stdout.txt" />

      <Prose>{'The parts map one to one. '}<C>{'scipy.stats.norm.logpdf'}</C>{' is '}<C>{'normal_logpdf'}</C>{' exactly. '}<C>{'GaussianMixture'}</C>{' fits by the same expectation-maximisation from its own starting point and lands within 0.03 minutes of the scratch fit; its '}<C>{'score'}</C>{' is the average held-out log-likelihood, −3.889 for the scikit-learn fit, and the scratch mixture density gives the same −3.889 for those parameters (the scratch EM fit itself scored −3.888 in section 3), and '}<C>{'score_samples'}</C>{' gives the per-time log densities. '}<C>{'predict_proba'}</C>{' is the route posterior of section 5, for the fitted mixture rather than the commute process, so 41.2 minutes is bus with probability 0.961. Four details catch people. scikit-learn expects a column of shape (n, 1) even for one feature, and '}<C>{'covariances_'}</C>{' then has shape (3, 1, 1). Its component order is arbitrary, so the bridge sorts by mean before comparing. '}<C>{'sample'}</C>{' returns the samples grouped by component, with labels 0, 0, 0, 1, … rather than in random order, so shuffle before using a prefix of them. And the '}<C>{'score'}</C>{' method of '}<C>{'KernelDensity'}</C>{' returns the total log-likelihood, −308.03 for the 80 times, not the average that the '}<C>{'score'}</C>{' method of '}<C>{'GaussianMixture'}</C>{' returns.'}</Prose>

      <Prose>{'Use the libraries for real work: they handle many dimensions, several starting points and covariance shapes, and numerical safeguards. Keep the scratch versions for understanding and for the checks that libraries do not do for you: held-out scoring, sampling from fixed noise to compare models fairly, and fidelity and coverage.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>{'9. Practice'}</H2>

      <Prose>{'Each task uses a new setting or new numbers. Attempt it before opening the hint, and the hint before the solution.'}</Prose>

      <section className="gf-practice" data-lesson-exercise>
        <H3>{'1. A bakery’s loaf weights'}</H3>
        <Prose>{'A bakery’s loaves weigh 800 g on average with a standard deviation of 10 g, normally distributed. (a) What is the density at 800 g, in per gram? (b) A colleague converts to kilograms and reports a density of about 40 at 0.8 kg, and says a probability cannot exceed 1. Who is right? (c) What is the probability that a loaf weighs between 790 and 810 g, and approximately between 799.5 and 800.5 g?'}</Prose>
        <details><summary>Hint</summary><Prose>{'The peak of a normal density is 1/(σ√(2π)). Changing units multiplies density by the number of old units in a new unit. For (c), the first interval is one standard deviation either side of the mean; for the second, use width times density.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'(a) 1/(10 × 2.5066) = 0.0399 per gram. (b) Both numbers are right and nobody is wrong about probability: a kilogram holds 1,000 grams, so the density is 0.0399 × 1,000 = 39.9 per kilogram. A density is not a probability; only areas are. (c) Within one standard deviation of the mean: 0.6827. The second interval is 1 g wide, so its probability is about 1 × 0.0399 = 0.0399 (the exact area is 0.03988). The tempting wrong answer to (b) is to call the model broken; the tempting wrong answer to (c) is to read 0.0399 as “the probability of 800 g”.'}</Prose></details>
      </section>

      <section className="gf-practice" data-lesson-exercise>
        <H3>{'2. Score two models of a queue by hand'}</H3>
        <Prose>{'A café models the wait for a coffee in minutes. Model A is one normal with mean 5 and spread 1. Model B is an equal mixture of two normals, mean 3 and mean 8, each with spread 1. Three held-out waits were recorded: 3.2, 7.5 and 8.1 minutes. Compute each model’s log density at each wait and its average held-out log-likelihood. Which model is better, by how many nats per wait, and what does that mean as a factor in density?'}</Prose>
        <details><summary>Hint</summary><Prose>{'log N(x; μ, σ) = −(x − μ)²/(2σ²) − log σ − ½ log 2π, and ½ log 2π = 0.9189. For model B, add the two weighted densities before taking the log.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Model A: at 3.2, −(1.8)²/2 − 0.9189 = −2.539; at 7.5, −3.125 − 0.9189 = −4.044; at 8.1, −4.805 − 0.9189 = −5.724. Average −4.102. Model B: at 3.2 the near component gives 0.5 × 0.3910 = 0.1955 and the far one almost nothing, so log 0.1955 ≈ −1.632; at 7.5, −1.737; at 8.1, −1.617. Average −1.662. B is better by 2.440 nats per wait, a factor of e²·⁴⁴ ≈ 11.5 in density per wait. A spends its density around 5 minutes, where none of the waits fell. With only three waits the comparison is fragile; a real comparison needs many held-out waits.'}</Prose></details>
      </section>

      <section className="gf-practice" data-lesson-exercise>
        <H3>{'3. Sample dogs at a rescue centre'}</H3>
        <Prose>{'A rescue centre models dog weights as small dogs (weight 0.7, 8 ± 2 kg) and large dogs (weight 0.3, 30 ± 5 kg). Trace three ancestral samples with the noise pairs (u, ε) = (0.42, 1.1), (0.81, −0.6) and (0.69, 2.0). Which class does each u pick, and what weight results?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Lay the class weights end to end: small covers 0 to 0.7, large 0.7 to 1. Then x = centre + spread × ε for the chosen class.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'u = 0.42 is below 0.7: small, x = 8 + 2 × 1.1 = 10.2 kg. u = 0.81: large, x = 30 + 5 × (−0.6) = 27.0 kg. u = 0.69 is just below 0.7: small, x = 8 + 2 × 2.0 = 12.0 kg. The third sample shows that the boundary decides the class abruptly: u = 0.71 would have given a large dog of 40 kg from the same ε.'}</Prose></details>
      </section>

      <section className="gf-practice" data-lesson-exercise>
        <H3>{'4. Which class is a 15 kg dog?'}</H3>
        <Prose>{'Using the rescue centre model of task 3, compute the posterior probability that a 15 kg dog belongs to each class, and the marginal density p(15 kg). Then explain why the posterior is close to even although small dogs are more than twice as common.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Compute weight × class density for both classes, add them for the marginal, and divide.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Small: 0.7 × N(15; 8, 2) = 0.7 × 0.000436 = 0.000305 per kg (15 kg is 3.5 spreads above the small centre). Large: 0.3 × N(15; 30, 5) = 0.3 × 0.000886 = 0.000266 per kg (3 spreads below the large centre). Marginal p(15) = 0.000571 per kg. Posterior: small 0.535, large 0.465. The prior favours small dogs 7 to 3, but 15 kg is further out in the small class’s tail, measured in its own spreads, than in the large class’s, and the two effects nearly cancel. A posterior near one half says the weight alone cannot tell, not that the dog is half of each.'}</Prose></details>
      </section>

      <section className="gf-practice" data-lesson-exercise>
        <H3>{'5. Count fidelity and coverage with k = 1'}</H3>
        <Prose>{'Real points: 2, 3, 7, 8. Generated points: 2.5, 3.5, 4, 12. Using k = 1 (each interval reaches the nearest other point of the same set), compute fidelity and coverage. Then explain what the point at 12 does to coverage and why that is a weakness of the method.'}</Prose>
        <details><summary>Hint</summary><Prose>{'First compute every point’s radius within its own set. Then test each generated point against the real intervals, and each real point against the generated intervals.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Real radii: 1, 1, 1, 1, giving intervals [1, 3], [2, 4], [6, 8], [7, 9]. Generated: 2.5 is inside [1, 3]; 3.5 inside [2, 4]; 4 is inside [2, 4] at its edge; 12 is inside none. Fidelity 3 of 4 = 0.75. Generated radii: 2.5 → 1 (to 3.5), 3.5 → 0.5, 4 → 0.5, 12 → 8 (to 4). The interval around 12 is [4, 20], which contains 7 and 8; 2 and 3 are covered by [1.5, 3.5]. Coverage 4 of 4 = 1.0. The lone outlier at 12 earns a huge interval because its nearest neighbour is far away, and that interval “covers” the real points at 7 and 8 although no sample came near them. This is the outlier weakness that motivated more robust variants.'}</Prose></details>
      </section>

      <section className="gf-practice" data-lesson-exercise>
        <H3>{'6. Give every route the same spread'}</H3>
        <Prose>{'Copy '}<C>{'commute_common.py'}</C>{', '}<C>{'commutes.json'}</C>{' and '}<C>{'fidelity_coverage.py'}</C>{'. Add a model with the commute process’s weights and centres but a spread of 4 minutes for every route, and print its held-out log-likelihood, fidelity and coverage with the same fixed noise and k = 3. Success criteria: your three numbers match the solution, and you can say in one sentence each why fidelity and coverage moved the way they did compared with the commute model.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Inside '}<C>{'mixture_model'}</C>{' the spreads are '}<C>{'TRUE_SDS * spread'}</C>{'. Write a variant that takes an array of spreads instead, or build the log density and the samples directly with '}<C>{'mixture_logpdf'}</C>{' and '}<C>{'sample_mixture'}</C>{'.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'With spreads (4, 4, 4): held-out log-likelihood −3.823, fidelity 79 of 80 (0.9875), coverage 73 of 80 (0.9125). Compared with the commute model (−3.771, 80 of 80, 75 of 80): the bike route became wider than its real 3 minutes, so one bike sample landed at 10.47 minutes, below every real time, lowering fidelity. Two held-out times lost their nearby sample: 60.1 minutes in the train tail, because the train route became narrower than its real 5 minutes, and 28.4 minutes in the valley between bike and bus, where the moved samples no longer reach. The likelihood fell by 0.052 nats because the model is wrong in both directions at once.'}</Prose></details>
      </section>

      <section className="gf-practice" data-lesson-exercise>
        <H3>{'7. Diagnose an improvement that is not one'}</H3>
        <Prose>{'A delivery company models trip distances. Last week a teammate reported a held-out log-likelihood of −7.25 nats per trip. This week the report says −0.34 and calls it “a 21-fold improvement after retraining”. On reading the code you find that last week distances were in metres and this week in kilometres, and that the retraining changed nothing else. What happened, and is the model better?'}</Prose>
        <details><summary>Hint</summary><Prose>{'How does a log density change when the unit of x becomes 1,000 times larger?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'A kilometre holds 1,000 metres, so every density is 1,000 times larger per kilometre and every log density rises by log 1,000 = 6.908 nats. −7.25 + 6.908 = −0.342, which is this week’s number: the model is the same and nothing improved. Log-likelihoods can only be compared on the same data in the same units, and a ratio of two log-likelihoods (“21-fold”) has no meaning in any case; differences of log-likelihoods are what compare models.'}</Prose></details>
      </section>

      <section className="gf-practice" data-lesson-exercise>
        <H3>{'8. Evaluate two song generators'}</H3>
        <Prose>{'A music service has two generators of song lengths for a playlist simulator, evaluated on 500 held-out songs with 500 samples each and k = 3. Generator X: held-out log-likelihood −4.10, fidelity 0.99, coverage 0.58. Generator Y: held-out log-likelihood −4.02, fidelity 0.81, coverage 0.95. The real lengths form two clusters, pop songs near 3.5 minutes and long tracks near 9 minutes. Write a short report: what each model probably does wrong, which you would use for the simulator and why, and one further check you would run.'}</Prose>
        <details><summary>Hint</summary><Prose>{'High fidelity with low coverage, and the reverse, each have a typical cause. Ask which objective each failure looks like, and which failure hurts a simulator more.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'An acceptable report: X produces realistic lengths but misses about 40% of real songs, most likely the long-track cluster or the tails, a mode-dropping, reverse-KL-like failure; its worse likelihood agrees, since likelihood punishes missed coverage. Y reaches almost every real song but about one sample in five is unrealistic, probably lengths between the clusters or beyond them, an over-spread, forward-KL-like failure; its likelihood is slightly better. For a playlist simulator that must include long tracks, Y is the safer choice, with its unrealistic samples kept in mind. The further check is to look at where each model’s rejected samples and missed songs lie (a histogram of samples over real lengths, split by cluster), and to repeat the counts with a different seed and k to see how stable a difference of 0.08 nats and these shares are. Other answers are acceptable if they tie each number to a fidelity, coverage or likelihood question and name the assumptions.'}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{'Further learning'}</H2>
      <ul>
        <li><a href="https://deepgenerativemodels.github.io/notes/">{'Stanford CS236 course notes, Deep Generative Models'}</a>{' (Ermon and colleagues). Short online notes: the introduction frames generative models by density estimation, sampling and representation learning; the autoregressive notes derive maximum likelihood as minimising KL(p'}<sub>{'data'}</sub>{' ‖ p'}<sub>{'θ'}</sub>{'); the VAE and flow notes take up sections 5’s intractable marginal and change of variables. Read after this lesson.'}</li>
        <li><a href="https://arxiv.org/abs/1511.01844">{'Theis, van den Oord and Bethge, A note on the evaluation of generative models'}</a>{' (ICLR 2016). Section 3.2 has the lookup-table and 1%-mixture arguments of section 6, for images. Readable with this lesson’s background.'}</li>
        <li><a href="https://arxiv.org/abs/1904.06991">{'Kynkäänniemi et al., Improved Precision and Recall Metric for Assessing Generative Models'}</a>{' (NeurIPS 2019). The k-nearest-neighbour fidelity and coverage counts of section 6, applied to image features, with the choice k = 3.'}</li>
        <li><a href="https://arxiv.org/abs/1701.00160">{'Goodfellow, NIPS 2016 Tutorial: Generative Adversarial Networks'}</a>{'. Section 2 sorts generative models by whether their density is explicit, approximate or implicit, the same question as the table in section 5; section 3.2.5 draws the forward and reverse KL fits of section 7. Good preparation for the GAN lessons.'}</li>
        <li><a href="https://www.probabilitycourse.com/chapter4/4_1_1_pdf.php">{'Pishro-Nik, Introduction to Probability, Statistics and Random Processes: the probability density function'}</a>{'. A short refresher on densities as probability per unit length, if section 2 went quickly.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <H2>{'Technical references'}</H2>
      <Prose>{'Pages were read on 17 December 2026.'}</Prose>
      <ul>
        <li>{'Theis, van den Oord and Bethge, '}<a href="https://arxiv.org/abs/1511.01844">{'A note on the evaluation of generative models'}</a>{', ICLR 2016, section 3.2: a lookup table of training images gives convincing samples and poor held-out log-likelihood; the mixture 0.01p + 0.99q satisfies log[0.01p + 0.99q] ≥ log p − log 100, about 4.61 nats (section 6).'}</li>
        <li>{'Kynkäänniemi, Karras, Laine, Lehtinen and Aila, '}<a href="https://arxiv.org/abs/1904.06991">{'Improved Precision and Recall Metric for Assessing Generative Models'}</a>{', NeurIPS 2019, section 2: hyperspheres with radius equal to the distance to the k-th nearest neighbour; precision and recall as the shares inside the other set’s union; k = 3 (section 6).'}</li>
        <li>{'Sajjadi, Bachem, Lucic, Bousquet and Gelly, '}<a href="https://arxiv.org/abs/1806.00035">{'Assessing Generative Models via Precision and Recall'}</a>{', NeurIPS 2018: precision and recall for distributions separate sample quality from coverage, which a single score cannot (section 6).'}</li>
        <li>{'Naeem, Oh, Uh, Choi and Yoo, '}<a href="https://arxiv.org/abs/2002.09797">{'Reliable Fidelity and Diversity Metrics for Generative Models'}</a>{', ICML 2020: precision and recall are not robust to outliers; density and coverage proposed instead (section 6).'}</li>
        <li>{'Goodfellow, '}<a href="https://arxiv.org/abs/1701.00160">{'NIPS 2016 Tutorial: Generative Adversarial Networks'}</a>{', sections 2.1–2.4 (maximum likelihood as minimising KL from the data distribution to the model; explicit, approximate and implicit densities) and section 3.2.5 with figure 14 (forward against reverse KL; Jensen–Shannon somewhat more like the reverse; few modes attributed to training rather than the divergence) (sections 5 and 7).'}</li>
        <li>{'Goodfellow et al., '}<a href="https://arxiv.org/abs/1406.2661">{'Generative Adversarial Networks'}</a>{', 2014: a generator trained against a discriminator, with no Markov chains needed for training or generation (sections 4 and 5).'}</li>
        <li>{'Kingma and Welling, '}<a href="https://arxiv.org/abs/1312.6114">{'Auto-Encoding Variational Bayes'}</a>{', 2013: learning with continuous latent variables whose posteriors are intractable (section 5).'}</li>
        <li>{'Rezende and Mohamed, '}<a href="https://arxiv.org/abs/1505.05770">{'Variational Inference with Normalizing Flows'}</a>{', ICML 2015: a simple initial density transformed into a complex one by a sequence of invertible maps (section 5).'}</li>
        <li>{'Nalisnick, Matsukawa, Teh, Gorur and Lakshminarayanan, '}<a href="https://arxiv.org/abs/1810.09136">{'Do Deep Generative Models Know What They Don’t Know?'}</a>{', ICLR 2019: flows, VAEs and PixelCNNs trained on CIFAR-10 give higher likelihood to SVHN images, so density alone does not identify in-distribution inputs (section 2’s warning about high-density points).'}</li>
        <li>{'Stanford CS236 notes: '}<a href="https://deepgenerativemodels.github.io/notes/introduction/">{'introduction'}</a>{', '}<a href="https://deepgenerativemodels.github.io/notes/autoregressive/">{'autoregressive models'}</a>{' (density evaluation in parallel, sequential sampling), '}<a href="https://deepgenerativemodels.github.io/notes/vae/">{'variational autoencoders'}</a>{' (intractable marginal, high-variance Monte Carlo gradients, ELBO) and '}<a href="https://deepgenerativemodels.github.io/notes/flow/">{'normalizing flows'}</a>{' (tractable marginal likelihood; MAF sampling sequential, IAF likelihood slow) (sections 1, 5 and 7).'}</li>
        <li>{'scikit-learn '}<a href="https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html">{'GaussianMixture'}</a>{' (score is the per-sample average; sample returns samples and component labels; covariances_ shapes) and '}<a href="https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KernelDensity.html">{'KernelDensity'}</a>{' (score_samples is a normalised log density; score is the total) documentation, read for version 1.10; the programmes ran with 1.7.2 (section 8).'}</li>
      </ul>
      <Prose>{'Runnable files: '}<a href={CODE + 'README.md'} download>{'README.md'}</a>{' explains how to run them and '}<a href={CODE + 'data-provenance.md'} download>{'data-provenance.md'}</a>{' describes how the survey was made. The times are in '}<C>{'commutes.json'}</C>{'. Each '}<C>{'.stdout.txt'}</C>{' file is the saved output of a run with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2 on a laptop CPU.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{'Ready to continue'}</H2>
      <Prose>{'In brief: a generative model is a distribution over the data that may let you evaluate a density, draw samples and infer hidden variables, and different families make different operations easy. A density is probability per unit of x; only areas are probabilities, and a high point need not hold much probability. Models are compared by average log-likelihood on held-out data, in fixed units, because training scores reward memorising. A sampler turns random numbers into data, ancestrally through the hidden variable or through the inverse CDF. A hidden variable’s marginal is a sum or an integral, and the integral is intractable for the continuous, high-dimensional latents of modern models. Fidelity asks whether samples are realistic and coverage whether they reach all the data; likelihood is harsh on missing coverage, forward KL rewards covering everything and reverse KL rewards staying where the data is.'}</Prose>
      <Prose>{'You are ready to move on if you can, without the page: convert a density between units and turn it into a probability; compute and interpret an average held-out log-likelihood and say why it must be held out; trace an ancestral sample from given random numbers; compute a posterior over a discrete hidden variable and say why a continuous one is harder; count fidelity and coverage from nearest-neighbour intervals; and predict which kind of fit forward and reverse KL prefer when a model is too simple.'}</Prose>
      <Prose>{'Next in this section, '}<a href={lesson('diffusion-sampler-error-schedules-numerical-solvers')}>{'Diffusion Sampler Error, Schedules & Numerical Solvers'}</a>{' (planned) takes a learned sampler and separates the error of the model from the error of the steps used to run it. Within the module, the '}<a href={lesson('generative-adversarial-networks-gan-fundamentals')}>{'GAN'}</a>{' and '}<a href={lesson('autoencoders-denoising-autoencoders')}>{'autoencoder'}</a>{' lessons build learned samplers on the vocabulary of this lesson: density, likelihood, sampling, latent variables, fidelity and coverage.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Generative Modelling: Density, Likelihood & Sampling',
  slug: 'generative-modelling-density-likelihood-sampling',
  readTime: '~60 min read + 60 min practice',
  content: GenerativeFoundationsLesson,
};
