import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/diffusion-alignment-reading-flow/DaShared.jsx';
import { BackpropFigure, ChainFigure, PairsFigure, SharedNoiseFigure } from '../../components/lesson-labs/diffusion-alignment-reading-flow/DaFigures.jsx';
import { CheckpointLab, GradientLab, MethodLab, PairLab, TiltLab, WeightLab } from '../../components/lesson-labs/diffusion-alignment-reading-flow/DaLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/diffusion-alignment/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const gen = (id, hash) => lesson(id, 'generative-models', hash), llm = (id, hash) => lesson(id, 'large-language-models', hash);

const ddpm = gen('denoising-diffusion-probabilistic-models-ddpm');
const ddpmStep = gen('denoising-diffusion-probabilistic-models-ddpm', '#7-ancestral-sampling');
const ddpmBound = gen('denoising-diffusion-probabilistic-models-ddpm', '#6-the-training-loss-and-the-bound-behind-it');
const ddim = gen('diffusion-forward-reverse-processes-ddim-sampling', '#4-sampling-with-fewer-steps');
const cfg = gen('classifier-free-guidance-cfg', '#5-what-guidance-does-to-the-samples');
const ldm = gen('latent-diffusion-stable-diffusion');
const flow = gen('rectified-flow-flow-matching');
const metrics = 'evaluation-metrics-for-generative-models-fid-is-clip-score';
const coverage = gen(metrics, '#5-precision-recall-density-and-coverage');
const clipTarget = gen(metrics, '#7-clip-score-does-the-image-match-the-prompt');
const people = gen(metrics, '#9-asking-people');
const report = gen(metrics, '#10-a-report-that-supports-a-decision');
const rlhfReward = llm('rlhf-reinforcement-learning-from-human-feedback', '#3-learn-a-score-difference');
const rlhfTilt = llm('rlhf-reinforcement-learning-from-human-feedback', '#4-reward-with-a-reference');
const rlhfGradient = llm('rlhf-reinforcement-learning-from-human-feedback', '#5-turn-sampled-reward-into-a-gradient');
const rlhfClip = llm('rlhf-reinforcement-learning-from-human-feedback', '#8-reuse-a-rollout-carefully');
const dpoMargin = llm('dpo-direct-preference-optimization', '#3-build-the-relative-preference-margin');
const dpoZ = llm('dpo-direct-preference-optimization', '#5-why-the-normalizer-disappears');
const kl = lesson('entropy-cross-entropy-kl-divergence', 'math-foundations');

export const sections = [["1-what-alignment-changes","1. What alignment changes"],["2-where-a-reward-comes-from","2. Where a reward comes from"],["3-reward-weighted-fine-tuning","3. Reward-weighted fine-tuning"],["4-denoising-as-a-sequence-of-decisions","4. Denoising as a sequence of decisions"],["5-ddpo-when-the-reward-is-only-a-number","5. DDPO: when the reward is only a number"],["6-gradients-through-the-sampler","6. Gradients through the sampler"],["7-diffusion-dpo-learning-from-pairs","7. Diffusion-DPO: learning from pairs"],["8-when-the-reward-rises-and-the-images-get-worse","8. When the reward rises and the images get worse"],["9-a-fair-before-and-after","9. A fair before and after"],["10-at-full-scale","10. At full scale"],["11-practice","11. Practice"],["further-learning","Further learning"],["technical-references","Technical references"],["readiness-and-next-study","Readiness and next study"]];

export default { title: 'Diffusion Alignment: Reward Fine-Tuning, DDPO and Diffusion-DPO', readTime: '~110 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="da-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Denoising Diffusion Probabilistic Models (the noise prediction loss and the sampler), the KL divergence, and Direct Preference Optimization for section 7. Everything needed from reinforcement learning is built here.">Move a trained diffusion model towards what people prefer in four ways: weighting samples, DDPO, backpropagation through the sampler, and Diffusion-DPO. Check each against an answer that can be computed, then watch a learned reward keep rising while the images fall apart.</LessonIntro>
<Prose opening="exploration">Two small models carry the lesson. The first generates single numbers, and for it the best possible tuned model is known exactly. The second generates 8 × 8 digits, and its “person” is a formula, so that we can ask for thousands of judgments. Everything runs on a laptop CPU. No real person’s preferences are measured here; results with real people come from the cited papers.</Prose>
<Prose opening="route">First pass: sections 1, 2, 4, 5, 8 and 9 with practice 1, 3 and 5. Read section 6 if your reward is a neural network, and section 7 if you have comparisons but no reward.</Prose>

<Prose>A diffusion model learns to imitate its training images, all of them: the sharp and the blurred, the well composed and the careless. Someone who types a prompt wants something else, an image they would pick. Training on more images does not close this gap, because imitation is already what the model does well. This lesson changes the goal after training: from “look like the data” to “be preferred”, without forgetting how to draw.</Prose>

<H2>{"1. What alignment changes"}</H2>
<Prose>Start with a generator that makes one number instead of an image. It is the one-dimensional model of the <a href={ddpm}>DDPM lesson</a>: 35% of its samples fall in a bump near −1 and 65% in a bump near 0.8. Now suppose smaller numbers are better. Write that wish as a <strong>reward</strong>, a function that gives every sample a number: <M>{"r(x)=-x"}</M>.</Prose>
<Prose>What should the tuned model do? If only the reward counts, it should produce one absurdly small number, forever. That is useless, and we knew it in advance: the trained model already holds knowledge about which numbers are plausible. So the wish needs a second half, <em>stay close to the model you started from</em>. That starting model, kept frozen, is the <strong>reference</strong> <M>{"p_{\\text{ref}}"}</M>. Closeness is measured by the <a href={kl}>KL divergence</a>, in nats. A price <M>{"\\lambda"}</M> says how much reward one nat of change must bring to be worth it:</Prose>
<Equation>{"\\begin{aligned}&\\text{maximize}\\\\ &\\operatorname{mean}_{x\\sim p}\\,r(x)-\\lambda\\,\\mathrm{KL}(p\\,\\Vert\\,p_{\\text{ref}}).\\end{aligned}"}</Equation>
<Prose>Treat the two bumps as two outcomes to see the answer in numbers. The left one has probability 0.35 and reward 1; the right one 0.65 and reward −0.8. Take <M>{"\\lambda=1"}</M>. Multiply each probability by <M>{"e^{r/\\lambda}"}</M>: <M>{"0.35\\,e^{1}=0.951"}</M> and <M>{"0.65\\,e^{-0.8}=0.292"}</M>. Divide by their sum, 1.243, so that they add up to one again: 0.765 and 0.235. The left bump has gone from a third of the samples to three quarters, and the right one has not vanished. This recipe is the exact maximizer for any reward:</Prose>
<Equation>{"p^*(x)=\\frac{p_{\\text{ref}}(x)\\,e^{r(x)/\\lambda}}{Z}."}</Equation>
<Prose><M>{"Z"}</M> is the sum (for a continuous <M>{"x"}</M>, the integral) of the numerator. The reason takes one line. Put <M>{"r=\\lambda\\ln(p^*/p_{\\text{ref}})+\\lambda\\ln Z"}</M> into the goal, and it becomes <M>{"\\lambda\\ln Z-\\lambda\\,\\mathrm{KL}(p\\,\\Vert\\,p^*)"}</M>. The first term does not depend on <M>{"p"}</M>, and the second is largest, zero, at <M>{"p=p^*"}</M>. The RLHF lesson meets <a href={rlhfTilt}>the same formula for language models</a>. (Diffusion papers often write <M>{"\\beta"}</M> for this price. Here <M>{"\\beta"}</M> would collide with the noise schedule of the DDPM lesson, so it is <M>{"\\lambda"}</M> throughout.)</Prose>
<Prose><strong>How far does the best model move when change gets cheaper?</strong> The dashed curve is the reference; the filled one is <M>{"p^*"}</M>.</Prose>
<TiltLab />
<Prose>At a high price almost nothing happens. As the price falls, weight moves to the left bump first, and then the bumps themselves start to slide. The reward keeps growing, but each further gain costs more nats. Zero probability stays zero: <M>{"p^*"}</M> only reweights what the reference can already make.</Prose>
<Prose>That is the target. The methods below differ in how they reach it: through reweighted samples, through a reward that can only be looked up, through a reward with a slope, or through pairs alone. Because this toy target is known, we can check each of them.</Prose>
<FlowCheck prompt="Someone doubles every reward and also doubles λ. What happens to the best model?"><Prose>Nothing. Only <M>{"r/\\lambda"}</M> enters the formula. A value of <M>{"\\lambda"}</M> therefore means nothing until you know the scale of the reward it was used with.</Prose></FlowCheck>

<H2>{"2. Where a reward comes from"}</H2>
<Prose>For images nobody can write the wish down as neatly as −x. Three kinds of reward are in use.</Prose>
<ul>
<li><strong>A formula.</strong> The DDPO paper rewards images for a small or a large JPEG file. Such a reward is exact, and rarely what you want.</li>
<li><strong>An existing model.</strong> The LAION aesthetic predictor was fitted to 176,000 ratings; CLIP or a vision–language model can judge whether an image matches its prompt.</li>
<li><strong>A preference model</strong>, trained for the purpose on comparisons: a person sees two images for one prompt and picks one. ImageReward learned from about 137,000 expert comparisons, PickScore from over 500,000 made by users of a web app.</li>
</ul>
<Prose>Comparisons are popular because people give them more consistently than grades. Turning them into a reward uses the assumption of the <a href={rlhfReward}>RLHF lesson</a>. Every image has a hidden value, and the chance of choosing image <M>{"a"}</M> over <M>{"b"}</M> depends on the difference: <M>{"\\sigma(r(a)-r(b))"}</M>, with <M>{"\\sigma(z)=1/(1+e^{-z})"}</M>. A difference of 0 gives 50%, of 1 gives 73%, of 3 gives 95%. A network is then trained to give the chosen image the higher number, with the loss <M>{"-\\ln\\sigma(r(\\text{chosen})-r(\\text{rejected}))"}</M>.</Prose>
<Prose>Now our second generator. It is the DDPM lesson’s network, trained on 1,257 handwritten digits. The <strong>simulated person</strong> who judges it likes bright strokes, as long as the image still looks like a digit:</Prose>
<Equation>{"\\begin{aligned}\\text{value}&=30\\times\\text{average brightness}\\\\ &\\quad-60\\times\\text{distance to the}\\\\ &\\qquad\\ \\ \\text{nearest training digit}.\\end{aligned}"}</Equation>
<Prose>Brightness runs from 0 to 1, and the distance is the root mean square over the 64 pixels. We ask about 4,000 pairs of generated digits, with choices as random as the formula <M>{"\\sigma"}</M> says, and train a small reward model on the answers. It never sees the person’s formula.</Prose>
<Program file="digits_core.py" />
<Program file="preference_model.py" />
<Output file="preference-model-output.txt">{`share of 4,000 new pairs in which the chosen image gets the higher score
  the person's own noise-free judgment  0.813
  ink alone                              0.645
  closeness to a real digit alone        0.769
  reward model from  250 pairs           0.663
  reward model from 1000 pairs           0.692
  reward model from 4000 pairs           0.713

2,000 generated digits: reward 9.16 (spread 1.05), judgment -0.37 (spread 1.78), correlation 0.77
pair 1: judgment [0.37, -0.9], reward [9.6, 9.78]
pair 2: judgment [-1.6, -1.45], reward [8.56, 9.46]
pair 3: judgment [1.01, -1.14], reward [9.03, 8.84]

  from t    to s   spread   |shift of the state|   log-probability (constant left out)
    1000     960    0.740               6.91                  -34.8
     520     480    0.567               4.86                  -33.8
      80      40    0.119               1.40                  -27.7`}</Output>
<Prose>The person’s own values predict their choices 81% of the time; the rest is chance. The reward model reaches 71%, and more pairs still help. That is an ordinary result: on real comparisons the ImageReward paper reports 65% for its model, the PickScore paper 70.5%. Look at where the misses come from. Closeness to a real digit alone would predict 77%, better than the reward model does. That half of the person’s taste is hard to learn from pairs, and the model has only partly learned it. Keep this in mind for section 8.</Prose>
<PairsFigure />
<Prose>In the first pair the reward model disagrees with the person: it scores the rejected image higher. In the second it agrees with the person’s values, −1.60 against −1.45, but those are nearly tied, and this time chance picked the image with the lower one. Such misses cannot be trained away. The model’s numbers sit near 9 and the person’s near 0; that offset means nothing, because only differences were trained. A difference of 1 is meant to be the same for both.</Prose>
<Prose>From here on there are two numbers for every image, what the model says and what the person would say. A method that uses the reward model sees only the first.</Prose>

<H2>{"3. Reward-weighted fine-tuning"}</H2>
<Prose>The formula for <M>{"p^*"}</M> suggests a method that needs nothing new. If the best model is the reference with every sample reweighted by <M>{"e^{r/\\lambda}"}</M>, then draw samples from the reference, give each that weight, and train on them. In <strong>reward-weighted regression</strong> (RWR) the loss is the ordinary <a href={ddpmBound}>noise-prediction loss</a> with a weight per image:</Prose>
<Equation>{"\\operatorname{mean}\\;w(x_0)\\,\\lVert\\epsilon-\\epsilon_\\theta(x_t,t)\\rVert^2,\\quad w=\\frac{e^{r(x_0)/\\lambda}}{\\text{average}}."}</Equation>
<Prose>As in the DDPM lesson, <M>{"x_0"}</M> is the clean sample, <M>{"\\epsilon"}</M> the noise mixed into it to give <M>{"x_t"}</M> at step <M>{"t"}</M>, and <M>{"\\epsilon_\\theta"}</M> the network’s guess of that noise. A sample with weight 2 counts as if it were in the data twice. Data reweighted this way follow <M>{"p^*"}</M>, so a network that minimizes this loss predicts the noise for <M>{"p^*"}</M>.</Prose>
<Prose>Four samples of the toy model, −1.1, −0.9, 0.7 and 0.9, at price 1 have raw weights <M>{"e^{1.1}=3.004"}</M>, <M>{"e^{0.9}=2.460"}</M>, <M>{"e^{-0.7}=0.497"}</M> and <M>{"e^{-0.9}=0.407"}</M>. As shares of the total they are 0.472, 0.386, 0.078 and 0.064. Two samples now do most of the work. How many samples is that worth? The usual count is the <strong>effective sample size</strong>, one over the sum of the squared shares: <M>{"1/(0.223+0.149+0.006+0.004)=2.62"}</M>, out of four.</Prose>
<Prose><strong>What does a low price do to the training set?</strong> Each bar is the weight of one of forty samples.</Prose>
<WeightLab />
<Prose>At a low price a handful of samples carries everything, and the network is trained on that handful. This is the limit of the method: it can only repeat good samples that the reference happened to produce. In one dimension 20,000 samples are plenty. For images, a reward that only one sample in a million satisfies leaves nothing to weight.</Prose>
<Prose>In the DDPO paper’s experiments, which alternate between sampling and weighted training, RWR stayed behind DDPO on every reward. The authors point out a further looseness. Weighted regression is justified for models trained by exact likelihood, and the noise-prediction loss only <a href={ddpmBound}>bounds the likelihood</a>. For one round with these exponential weights the argument above does not need the likelihood, but it does need enough good samples.</Prose>
<FlowCheck prompt="A colleague weights only the images with reward above a threshold with 1 and all others with 0, then repeats sampling and training ten times. What price λ does this correspond to?"><Prose>None. Keeping the top images each round has no term that pulls back to the reference, so the model drifts further with every round. The number of rounds has taken over the job of the price.</Prose></FlowCheck>

<H2>{"4. Denoising as a sequence of decisions"}</H2>
<Prose>Weighting judges finished samples. To do better, look at how a sample is made. The sampler starts from noise and makes a fixed number of jumps, here 25, from step 1000 down to 0. At each jump the network proposes a mean, and the sampler draws the next state from a normal distribution around it. That is <a href={ddpmStep}>ancestral sampling</a> with larger jumps, the <a href={ddim}>DDIM family</a> with full noise.</Prose>
<ChainFigure />
<Prose>The drawing shows five of the 24 decisions of one chain, and the last jump. Read a row as a <strong>decision</strong>. The <strong>state</strong> is what the network sees: the noisy image, the step number and, in a text-to-image model, the prompt. The <strong>action</strong> is the next image, all 64 pixels of it. The rule that turns a state into a random action is called a <strong>policy</strong>, and here it is a normal distribution:</Prose>
<Equation>{"p_\\theta(x_s\\mid x_t)=\\mathcal N\\big(x_s;\\ \\mu_\\theta(x_t,t),\\ \\sigma_t^2 I\\big),"}</Equation>
<Prose>for a jump from step <M>{"t"}</M> to the earlier step <M>{"s"}</M>. The network enters only through the mean <M>{"\\mu_\\theta"}</M>, which is computed from its noise prediction; the spread <M>{"\\sigma_t"}</M> comes from the noise schedule. There is no reward along the way. It arrives once, at the end, for the finished image. (The last jump, from step 40 to 0, adds no noise. It is not a random choice, so we leave it to the reference model: 24 decisions remain.)</Prose>
<Prose>Seeing the chain this way buys two quantities. A finished image’s probability under a diffusion model cannot be computed directly. The probability of <em>one decision</em> can. In one dimension, take a mean of 0.3, a spread of 0.5 and an action of 0.9. Leaving out a constant that never matters here, the log-probability is</Prose>
<Equation>{"\\ln p=-\\frac{(0.9-0.3)^2}{2\\times0.5^2}=-0.72."}</Equation>
<Prose>And the cost of deviating from the reference at one decision is also simple. Two normal distributions with the same spread have the KL divergence <M>{"\\lVert\\mu_\\theta-\\mu_{\\text{ref}}\\rVert^2/(2\\sigma_t^2)"}</M>: moving the mean from 0.3 to 0.4 costs <M>{"0.01/0.5=0.02"}</M> nats. Summed over the decisions of a chain and averaged over chains, this gives the KL divergence between whole chains, the <strong>path KL</strong>. It is never smaller than the KL between the finished images, since different chains can end in the same image. (The DPOK paper proves this as its lemma 4.2.)</Prose>
<FlowCheck prompt="With a deterministic DDIM sampler (no fresh noise at any jump), what happens to the policy?"><Prose>There is none. Each jump has exactly one possible outcome, so <M>{"\\sigma_t=0"}</M>, and the log-probability of an action has no useful value. Methods that need the probability of a decision need a sampler that adds noise.</Prose></FlowCheck>

<H2>{"5. DDPO: when the reward is only a number"}</H2>
<Prose>Suppose the reward is a file size, or a person’s answer. You can look it up for a finished image, but you cannot ask how it would change if a pixel changed. How can such a number improve a network?</Prose>
<Prose>By trial and error. Make a decision at random, look at the reward, and make decisions that went well more likely. Go back to the one decision with mean <M>{"\\mu=0.3"}</M> and spread 0.5. The action 0.9 lies above the mean. To make it more likely, the mean should move up; the derivative of the log-probability says how strongly:</Prose>
<Equation>{"\\frac{\\partial\\ln p}{\\partial\\mu}=\\frac{x-\\mu}{\\sigma^2}=\\frac{0.9-0.3}{0.25}=2.4."}</Equation>
<Prose>Call this the <strong>push</strong>. Multiply each push by the reward of its action and average over many tries. The result is the gradient of the average reward, exactly on average. For a list of possible outcomes the proof is one line: <M>{"\\nabla\\sum p\\,r=\\sum r\\,\\nabla p=\\sum p\\,r\\,\\nabla\\ln p"}</M>, and the last sum is an average over samples of <M>{"p"}</M>. The RLHF lesson works through <a href={rlhfGradient}>the same estimator</a> for words.</Prose>
<Prose>For a chain, the probabilities of the decisions multiply, so their logarithms add, and so do the pushes. This is the gradient of <strong>DDPO</strong>, denoising diffusion policy optimization (Black and colleagues, 2023):</Prose>
<Equation>{"\\begin{aligned}&\\nabla_\\theta\\,\\operatorname{mean}\\,r(x_0)=\\\\ &\\operatorname{mean}\\Big[r(x_0)\\sum_t\\nabla_\\theta\\ln p_\\theta(x_s\\mid x_t)\\Big].\\end{aligned}"}</Equation>
<Prose>Every decision of a chain gets the same credit, the final reward. Nobody says which jump was responsible; only averaging over many chains sorts that out. The price is noise, and here is how much. The program uses the reward <M>{"-(x-1)^2"}</M>, for which the exact gradient at <M>{"\\mu=0.3"}</M> is 1.4.</Prose>
<Program file="one_step.py" />
<Output file="one-step-output.txt">{`exact gradient 1.400

      z       x  reward    push  reward*push  (reward-mean)*push  slope
    1.2    0.90 -0.0100    2.40      -0.0240              1.4280   0.20
   -0.4    0.10 -0.8100   -0.80       0.6480              0.1640   1.80
    0.6    0.60 -0.1600    1.20      -0.1920              0.5340   0.80
   -1.0   -0.20 -1.4400   -2.00       2.8800              1.6700   2.40
mean reward -0.6050
estimates: score function 0.828, with the mean subtracted 0.949, reward slope 1.300

100,000 batches of 16 draws           mean    spread
score function                       1.398     0.849
score function, others' mean         1.399     0.648
reward slope                         1.400     0.250`}</Output>
<Prose>The four hand-sized draws give 0.828 instead of 1.4. The first three products add up to only 0.432, and the last draw alone brings 2.880. In the long run the estimate is right (1.398), but a batch of 16 has a spread of 0.849. Two things help. The second row subtracts the average reward of the <em>other</em> draws, a <strong>baseline</strong>: what counts is whether an action did better than usual. This changes nothing on average, because pushes average to zero, and it lowers the noise. The third row uses the slope of the reward, which section 6 is about.</Prose>
<Prose><strong>How much does each remedy buy, and how much do more draws?</strong> The bars show 200 estimates of the same gradient.</Prose>
<GradientLab />
<Prose>Four times the draws halve the spread. The slope starts far ahead because it knows the direction in which the reward improves, and trial and error has to discover it.</Prose>
<H3>Using each chain more than once</H3>
<Prose>Making chains is expensive, so we want several updates from one batch. After the first update, though, the chains come from an old version of the policy. The correction is the ratio <M>{"\\rho=p_\\theta/p_{\\text{old}}"}</M> of a decision’s probability now and when it was made; an action that has become twice as likely counts double. Ratios can explode, so DDPO borrows the clipping of <a href={rlhfClip}>PPO</a>. With <M>{"A"}</M> for the reward after subtracting the baseline and dividing by the spread, and a clip range <M>{"c"}</M>, each decision contributes</Prose>
<Equation>{"\\min\\big(\\rho A,\\ \\operatorname{clip}(\\rho,\\,1-c,\\,1+c)\\,A\\big)."}</Equation>
<Prose>With <M>{"c=0.2"}</M>, <M>{"A=2"}</M> and <M>{"\\rho=1.3"}</M> this is <M>{"\\min(2.6,\\,2.4)=2.4"}</M>, a constant: the decision has been encouraged enough, and its gradient is zero until fresh chains are drawn. The paper calls this version DDPO-IS, for importance sampling, and the plain one DDPO-SF, for score function.</Prose>
<H3>Adding the price</H3>
<Prose>DDPO as published has no pull back to the reference. DPOK (Fan and colleagues, 2023) adds one: <M>{"\\lambda"}</M> times the KL divergence of every decision. The program below does the same, and also charges each decision for the penalties that follow it. The whole toolbox of this lesson fits in one file.</Prose>
<Program file="align_core.py" />
<Prose>With a price, there is a best answer to compare with. <strong>Best</strong> means what section 1 maximizes, the reward <em>minus the price times the KL divergence</em>. It does not mean the highest reward: a model that spends more nats can usually get more. Two different optima matter. The first is <M>{"p^*"}</M> of section 1. The second is what 24 decisions can reach when each may only shift its mean and pays for the shift. Dynamic programming finds it on a grid, working backwards from the finished sample, with no training at all.</Prose>
<Program file="best_controls.py" />
<Output file="best-controls-output.txt">{`price  jumps    reward  left share   path KL
  1.0     25     0.502       0.716     0.323
  1.0    100     0.574       0.752     0.354
  1.0  exact     0.594       0.763     0.365
  0.5     25     0.861       0.913     0.833
  0.5    100     0.924       0.942     0.842
  0.5  exact     0.940       0.949     0.849`}</Output>
<Prose>At price 1 the exact best model has a reward of 0.594 for 0.365 nats, a net value of <M>{"0.5935-0.3654=0.228"}</M>. With 25 jumps the largest net value is <M>{"0.502-0.323=0.179"}</M>. So 0.502 is no upper limit on the reward; it is where more reward stops being worth its price on the path. With 100 jumps the net value is 0.220. Coarse jumps cannot steer precisely, so each nat buys less. In the limit of many small jumps, with this amount of noise, the two agree. DDPO, trained on 1,024 chains per iteration for 200 iterations, reaches rewards of 0.500 and 0.502 for 0.320 and 0.322 nats in two runs, a net value of 0.180 each time. That is the optimum for its sampler, up to sampling error. The full comparison follows once all methods are in place.</Prose>
<FlowCheck prompt="All 1,024 chains of a batch receive the reward 5. What does DDPO do, with and without the baseline?"><Prose>With the baseline every <M>{"A"}</M> is 0 and nothing changes, which is right: no action did better than another. Without it, the estimate is 5 times the average push. That is zero on average but not in this batch, so the network takes a random step.</Prose></FlowCheck>

<H2>{"6. Gradients through the sampler"}</H2>
<Prose>A preference model is a neural network, so its slope is available: for each pixel, whether brighter means better. The sampler is differentiable too. Write a draw as mean plus spread times a fixed noise value, <M>{"x_s=\\mu_\\theta(x_t,t)+\\sigma_t z"}</M>, and the finished image becomes an ordinary function of the network’s weights. The reward’s gradient can flow back through it, as through any deep network.</Prose>
<BackpropFigure />
<Prose>DRaFT (Clark and colleagues, 2023) and AlignProp (Prabhudesai and colleagues, 2023) train Stable Diffusion this way. The gain is the one from the last section: a slope carries far more information than a number. DRaFT reports a more than 200-fold gain in efficiency over DDPO on an aesthetic reward, and AlignProp needs about 25 times fewer reward evaluations. The cost is memory. A sampler with 50 jumps is one network 50 times as deep, and backpropagation stores every layer. Both methods train only small added weight matrices (LoRA) and recompute activations instead of storing them.</Prose>
<Prose>The other remedy is to stop early on the way back. <strong>Truncation</strong> to <M>{"K"}</M> sends the gradient only through the last <M>{"K"}</M> decisions. DRaFT found <M>{"K=1"}</M> the best trade between reward and compute; AlignProp draws <M>{"K"}</M> at random and reports that the full chain collapsed within two epochs. Truncation is cheap, and it changes what can be learned. The last decisions of a chain set brightness, contrast and texture. Which object appears is decided long before, and a gradient that is cut there cannot change it by intent. Section 8 shows this on the digits.</Prose>
<Prose>Neither paper’s basic objective contains a price, so nothing in it stops the climb. DRaFT adds early stopping, KL penalties or a shrinking of the learned change, and found the last one best. In our toy program the price can be switched on for this method too, which brings it to the same goal as DDPO.</Prose>
<FlowCheck prompt="Your reward counts the objects that a detector finds with confidence above 0.5. Can you backpropagate through it?"><Prose>Not usefully. A count jumps from 2 to 3 and is flat in between, so its slope is zero almost everywhere. You could use the detector’s confidence, which has a slope but is a different reward, or use DDPO, which only needs the count.</Prose></FlowCheck>

<H2>{"7. Diffusion-DPO: learning from pairs"}</H2>
<Prose>So far the pairs trained a reward model, and the reward model trained the generator. The <a href={dpoMargin}>DPO lesson</a> removed the middle step for language models. The best model and the reward determine each other, so a preference can be written directly in terms of the generator. Diffusion-DPO (Wallace and colleagues, 2023) carries this over. The obstacle is that DPO needs the probability of a finished output, and a diffusion model does not provide it.</Prose>
<Prose><strong>Step 1: solve for the reward.</strong> Turning section 1’s formula around gives <M>{"r=\\lambda\\ln(p^*/p_{\\text{ref}})+\\lambda\\ln Z"}</M>. In a difference of two rewards for the same prompt, <M>{"Z"}</M> <a href={dpoZ}>cancels</a>. Put the model we train in place of <M>{"p^*"}</M>. The chance that <M>{"x^w"}</M> (the winner) is chosen over <M>{"x^l"}</M> (the loser) is then</Prose>
<Equation>{"\\sigma\\Big(\\lambda\\ln\\frac{p_\\theta(x^w)}{p_{\\text{ref}}(x^w)}-\\lambda\\ln\\frac{p_\\theta(x^l)}{p_{\\text{ref}}(x^l)}\\Big)."}</Equation>
<Prose><strong>Step 2: use whole chains.</strong> Neither probability can be computed for a finished image, but both can for a chain, one decision at a time. So the paper applies the formula to chains. The logarithm of a chain’s probability ratio is a sum over its decisions.</Prose>
<Prose><strong>Step 3: make up the chain.</strong> The pairs contain finished images, not the chains behind them. A plausible chain is made by adding noise to the image, as in training. For one jump, compare the true reverse step, which is known once the clean image is known, with the model’s step. The tuned step and the reference step have the same spread, so only the distances of their means from the true mean remain, and those are errors of the noise prediction. Averaged over the true step, the log-ratio becomes</Prose>
<Equation>{"\\begin{aligned}&\\operatorname{mean}\\ln\\frac{p_\\theta(x_s\\mid x_t)}{p_{\\text{ref}}(x_s\\mid x_t)}=\\\\ &\\omega_t\\big(\\lVert\\epsilon-\\epsilon_{\\text{ref}}\\rVert^2-\\lVert\\epsilon-\\epsilon_\\theta\\rVert^2\\big),\\end{aligned}"}</Equation>
<Prose>with a weight <M>{"\\omega_t"}</M> set by the schedule. In words: the tuned model finds an image more probable than the reference does to the extent that it <em>predicts its noise better</em>.</Prose>
<Prose><strong>Step 4: one step at a time.</strong> The sum over all steps sits inside <M>{"-\\ln\\sigma"}</M>. That function is convex, so the loss of an average is at most the average of the losses (Jensen’s inequality). Training on one random step per pair therefore minimizes an <em>upper bound</em> of the loss on chains. Write <M>{"G"}</M> for the gain in noise prediction, the reference’s squared error minus the tuned model’s. The loss of one pair at one step is</Prose>
<Equation>{"-\\ln\\sigma\\Big(\\frac{\\kappa}{2}\\big(G^w-G^l\\big)\\Big)."}</Equation>
<Prose>The strength <M>{"\\kappa"}</M> collects the price <M>{"\\lambda"}</M>, the number of steps and <M>{"\\omega_t"}</M>, which the paper holds constant over steps. So <M>{"\\kappa"}</M> plays the part of <M>{"\\lambda"}</M>, larger meaning closer to the reference, but it is no longer a price in nats.</Prose>
<SharedNoiseFigure />
<Prose>Both images of a pair get the same step and the same noise, so a hard step or an unlucky noise draw affects both sides alike. An example with <M>{"\\kappa=2"}</M>: on the winner the error falls from 9 to 8.2, a gain of 0.8; on the loser it rises from 11 to 11.4, a gain of −0.4. The margin is <M>{"1\\times(0.8+0.4)=1.2"}</M> and the loss <M>{"\\ln(1+e^{-1.2})=0.263"}</M>. Before training both gains are 0 and the loss is <M>{"\\ln2=0.693"}</M>.</Prose>
<Prose><strong>Can this loss fall while the model gets worse at the preferred image?</strong> Raise the error on the rejected image, then try raising both.</Prose>
<PairLab />
<Prose>It can. Only the difference between the gains counts. A model can lower the loss by forgetting the loser faster than the winner, and then both images become less probable. What takes their place is not controlled by the pairs. The frozen reference inside the loss limits this only through the strength <M>{"\\kappa"}</M>.</Prose>
<H3>Four methods, one known target</H3>
<Prose>Now the comparison on the two bumps. All methods start from the same reference with the reward <M>{"r(x)=-x"}</M>. For DPO, a simulated person compares 20,000 pairs of numbers by that reward.</Prose>
<Program file="two_bumps.py" />
<Output file="two-bumps-output.txt">{`best answer for price  1.0: mean reward 0.594, share left of zero 0.763
best answer for price  0.5: mean reward 0.940, share left of zero 0.949
best answer for price 0.25: mean reward 1.055, share left of zero 0.998

20,000 samples per model; W1 is the mean distance to the best answer at the price in the name
model                               reward  left share   W1 to target    path KL
reference, against price 1           -0.155      0.354         0.749      0.000
   20000 samples weigh as much as 11479 equal ones
reward-weighted, price 1              0.607      0.779         0.056      0.550
   20000 samples weigh as much as 7490 equal ones
reward-weighted, price 0.5            0.934      0.960         0.055      1.159
   20000 samples weigh as much as 6090 equal ones
reward-weighted, price 0.25           1.013      0.999         0.054      1.412
DDPO, price 1, seed 0                 0.500      0.713         0.104      0.320
DDPO, price 1, seed 1                 0.502      0.714         0.102      0.322
DDPO, price 0.5, seed 0               0.859      0.911         0.086      0.828
DDPO, price 0.5, seed 1               0.858      0.910         0.087      0.826
backprop, K = 24, price 1             0.488      0.706         0.115      0.308
backprop, K = 1, price 1             -0.121      0.368         0.716      0.008
backprop, K = 24, free, 10 updates    0.727      0.698         0.309      5.754
backprop, K = 24, free, 25 updates  115.525      0.940       114.931 257718.264
Diffusion-DPO, strength 100          -0.047      0.413         0.642      0.436
Diffusion-DPO, strength 30            0.230      0.563         0.366      5.073
Diffusion-DPO, strength 20            0.676      0.802         0.092     19.483
Diffusion-DPO, strength 10            2.377      1.000         1.784    239.132`}</Output>
<Prose><strong>Which method lands on the target, and which one overshoots?</strong> The bars are 20,000 samples of a tuned model; the dashed line is the best answer at the price it was compared with.</Prose>
<MethodLab />
<Prose><strong>Weighting</strong> comes closest at both prices where we can compare, with a distance W1 of about 0.055. It aims at the finished samples of <M>{"p^*"}</M> and is never charged for the path. That is why its reward at price 1, 0.607, can lie above the 0.502 of DDPO and even a little above the 0.594 of the target: it spends 0.550 nats on the path. Counted along the path at price 1, its net value is only <M>{"0.607-0.550=0.057"}</M>, against 0.180 for DDPO. Which method did better depends on what you charge for, the finished samples or the whole path.</Prose>
<Prose><strong>DDPO</strong> and <strong>backpropagation through all 24 decisions</strong> estimate the same gradient in two very different ways. At price 1 they end in nearly the same place, with rewards of 0.500 and 0.488 and net values of 0.180 each, the 0.179 of the dynamic program up to sampling error. With <M>{"K=1"}</M> the reward hardly moves, from −0.155 to −0.121. The last decision has a spread of only 0.119. Shifting it is expensive, and which bump a sample belongs to was decided long before.</Prose>
<Prose><strong>Without a price</strong>, backpropagation looks fine after 10 updates and has left the plausible range entirely after 25. The reward −x has no upper limit and a slope that never fades, so nothing holds the model.</Prose>
<Prose><strong>Diffusion-DPO</strong> depends on its strength more than the price methods depend on theirs. At 100 it barely moves; at 20 it lands about as close to the target as DDPO (W1 of 0.092); at 10 it overshoots and every sample lies left of zero. The good run also has a path KL of 19 nats, about sixty times what DDPO spent for a similar result. The loss compares noise predictions on noised images, with a constant weight, and does not keep that quantity small. So <M>{"\\kappa"}</M> has to be tuned by looking at results.</Prose>
<Prose>One more difference is easy to miss in a table. DDPO and backpropagation are <strong>online</strong>: they need new samples from the current model, and a reward that can score them. Diffusion-DPO and one round of weighting are <strong>offline</strong>: they learn from a fixed set of judged images and never see what the tuned model produces. Offline training is simpler and cheaper. It also gives no feedback at the moment the model starts to make images that nobody has judged.</Prose>

<H2>{"8. When the reward rises and the images get worse"}</H2>
<Prose>On the two bumps the reward <em>was</em> the wish. On the digits it is a model of the wish, right 71% of the time, fitted to images the reference made. DDPO and backpropagation chase its score on their own new images. Weighting uses its scores too, but only on images the reference made. Diffusion-DPO never sees it, and learns from the 4,000 pairs directly. After every few updates we generate 540 images and record what the reward model says, what the person would say, and <a href={coverage}>coverage</a>: the share of 540 held-out real digits that have a generated image nearby, a measure of variety.</Prose>
<Program file="finetune_digits.py" />
<Prose><strong>When does a rising reward stop meaning better images?</strong> Start with DDPO at price “none”, and drag the updates from 0 to the end. Then set a price.</Prose>
<CheckpointLab />
<Output file="finetune-digits-output.txt">{`540 images per model; averages over three seeds
                       reward  person  seeds from-to preferred coverage  path KL most agree
held-out real digits     9.61    1.19   1.19 to 1.19     0.689    1.000      0.0   62  0.68
reference                9.20   -0.35 -0.35 to -0.35     0.495    0.815      0.0   78  0.81
DDPO, setting 0
  best for person @10   14.47    3.43   3.11 to 3.59     0.899    0.077     47.3  505  0.52
  last @100             21.82   -6.19 -7.18 to -4.81     0.016    0.000  55002.6  540  0.96
DDPO, setting 0.3
  best for person @100  12.02    2.91   2.81 to 3.01     0.847    0.405      5.9  392  0.81
  last @100             12.02    2.91   2.81 to 3.01     0.847    0.405      5.9  392  0.81
DDPO, setting 1
  best for person @95    9.95    0.44   0.37 to 0.52     0.599    0.777      0.7  103  0.80
  last @100              9.95    0.43   0.36 to 0.47     0.598    0.785      0.7   97  0.80
DDPO, setting 3
  best for person @100   9.46   -0.07 -0.08 to -0.06     0.532    0.814      0.1   78  0.79
  last @100              9.46   -0.07 -0.08 to -0.06     0.532    0.814      0.1   78  0.79
backprop, setting 1
  best for person @15   13.11    1.88   1.79 to 2.00     0.779    0.304     50.6  108  0.62
  last @60              24.42   -8.37 -8.45 to -8.26     0.001    0.000  26078.8  540  0.87
backprop, setting 24
  best for person @12   14.02    3.19   2.91 to 3.39     0.892    0.144     35.5  373  0.63
  last @60              20.74   -5.83 -7.19 to -4.39     0.023    0.000 352756.5  540  1.00
weighted, setting 0.3
  best for person @1100  12.08    3.14   2.84 to 3.60     0.869    0.331     12.0  420  0.79
  last @2000            11.77    2.96   2.40 to 3.54     0.855    0.330     12.0  393  0.79
weighted, setting 1
  best for person @2000  10.10    0.86   0.77 to 0.97     0.646    0.710      2.9  161  0.83
  last @2000            10.10    0.86   0.77 to 0.97     0.646    0.710      2.9  161  0.83
DPO, setting 3
  best for person @2000  11.72    2.33   2.17 to 2.58     0.807    0.551     26.0  293  0.80
  last @2000            11.72    2.33   2.17 to 2.58     0.807    0.551     26.0  293  0.80
DPO, setting 10
  best for person @1800  10.14    0.70   0.62 to 0.82     0.630    0.773      7.4  113  0.78
  last @2000            10.10    0.68   0.55 to 0.85     0.628    0.764      7.7  121  0.79
DPO, setting 30
  best for person @1800   9.65    0.17   0.10 to 0.23     0.564    0.796      2.9   80  0.80
  last @2000             9.63    0.13   0.05 to 0.20     0.559    0.798      3.1   78  0.79`}</Output>
<Prose>“Setting” is the price for DDPO and weighting, <M>{"K"}</M> for backpropagation and the strength for DPO. Each group shows the checkpoint the person likes best and the last one; “preferred” is how often the person picks an image of the tuned model over one of the reference, “most” counts the commonest digit among 540 images, and section 9 explains “agree”.</Prose>
<Prose><strong>Without a price, a gain and then a collapse.</strong> DDPO’s images improve for ten updates: the person’s value climbs from −0.35 to 3.43. Then the two curves part. The reward model’s score goes on rising, to 21.82 at the end, while the person’s falls to −6.19, far below where it began. The last images are all the same, a blocky caricature of a zero with thick solid walls and stray pieces that no pen would leave. All three seeds end in such a collapse. The training data of the reward model contained nothing like it, so its score there is a guess, and the generator has moved to where the guess is far too high. This is <strong>reward hacking</strong>, or reward overoptimization.</Prose>
<Prose><strong>Variety goes first.</strong> At the person’s favorite checkpoint, coverage has already fallen from 0.815 to 0.077, and 505 of the 540 images are zeros. The person still picks these images 90% of the time, because each comparison shows one image, and one good zero says nothing about the other 504.</Prose>
<Prose><strong>A price prevents the collapse, within these 100 updates.</strong> At 0.3 the person’s value rises quickly to 2.30 at update 20, and then slowly to 2.91 at update 100. Coverage pays for it all the way: 0.517 at update 20, 0.443 at 80, 0.405 at 100, and still falling. A longer run might lose more. At 1 the gain is small (0.43) and coverage hardly changes (0.785). At 3 almost nothing happens. The climb slows because every further step costs more and brings less.</Prose>
<Prose><strong>The place where the gradient is cut matters.</strong> With <M>{"K=24"}</M> backpropagation behaves like DDPO and drifts to zeros. With <M>{"K=1"}</M> the digits keep their identity at first (the commonest fills only 108 images at the best checkpoint) and simply get brighter and fatter, until they too become one blocky shape. A short gradient delays the loss of variety between digits. It does not prevent hacking.</Prose>
<Prose><strong>The offline methods did not collapse in these runs.</strong> Weighting at price 0.3 reaches 2.96 for the person with a coverage of 0.330. It trusts the reward model’s scores, so it can inherit its errors, but only on images like those the model was fitted to. DPO at strength 3 reaches 2.33 with a coverage of 0.551. Neither stays especially close to the reference: their path KLs are 12.0 and 26.0 nats, against 5.9 for DDPO at price 0.3, and DPO’s is still rising at the end.</Prose>
<Prose>DPO cannot hack a reward model it never sees, but it can fail in its own way. The call <Id>preference(0.3, seed=0)</Id> in the program above (after <Id>prepare()</Id>) is not one of its printed settings. It trains one seed at a tenth of the smallest strength shown. After 400 updates the reward model’s score is 13.57 and the person’s 3.27, with a coverage of only 0.061. Then both fall, to 3.08 and −4.46 after 2,000 updates, far below the start. The model has left the region that the pairs describe, and nothing in the loss calls it back.</Prose>
<Prose>These are not rankings. The methods used different numbers of images and updates, and the settings were chosen to show the behavior.</Prose>
<H3>Whose fault is the narrowness?</H3>
<Prose>Even at the price 0.3, 392 of 540 images are zeros. Is that hacking as well? Section 1 lets us ask what the <em>best</em> model would do, without any training: weight images of the reference by <M>{"e^{r/\\lambda}"}</M>, once with the reward model’s score and once with the person’s own value.</Prose>
<Program file="whose_taste.py" />
<Output file="whose-taste-output.txt">{`average value by digit         0      1      2      3      4      5      6      7      8      9
  person                    0.72  -0.38  -0.66  -0.41  -0.33  -1.04   0.31  -0.75  -0.90  -0.45
  model                     9.94   9.09   8.80   9.16   8.95   8.62   9.59   8.92   8.88   9.33

share of each digit in the best model, percent; last column: effective number of samples
  reference                  8.8    7.3    7.1   13.5    9.5    9.0    9.1    8.6   16.2   10.9
  person, price 1           28.7    8.1    4.3    8.8    8.9    3.3   16.9    4.2    8.5    8.3     2956
  model, price 1            22.6    6.3    3.9   12.4    6.8    4.8   12.3    6.3   11.4   13.2    10958
  person, price 0.5         51.5    7.0    1.4    2.9    4.8    0.6   23.2    1.0    4.0    3.5       77
  model, price 0.5          53.4    3.3    1.0    7.7    2.8    1.7    9.2    3.1    5.8   12.1      448
  person, price 0.3         51.1    3.4    0.1    0.4    1.5    0.0   41.4    0.1    1.1    0.7        8
  model, price 0.3          87.8    0.5    0.1    1.8    0.3    0.2    2.5    0.6    1.3    4.9       29`}</Output>
<Prose>The person likes zeros best too: on average 0.72, against −1.04 for fives. At price 0.5 even the best model for the person’s <em>true</em> values would make zeros about half of the time, close to the share for the reward model. So much of this narrowing is what was asked for. The goal rewards single images and says nothing about the set. (At 0.3 the effective number of samples is 8 for the person and 29 for the model, too few to compare the shares. The 77 at price 0.5 still leave several points of uncertainty.)</Prose>
<Prose>There are thus two ways to lose variety. One is a model exploiting errors of its reward, which a better reward model or a price reduces. The other is a correct reward pursued cheaply, which only a higher price, or a goal that includes variety, can change.</Prose>
<FlowCheck prompt="Real held-out digits score 9.61 with the reward model and 1.19 with the person. DDPO at price 0.3 scores 12.02 and 2.91. Are its images better digits than real ones?"><Prose>They please this person more: brighter, and close to a typical digit. As samples of handwriting they are worse, since they cover only 40% of the real set. “Better” needs a statement of what for.</Prose></FlowCheck>

<H2>{"9. A fair before and after"}</H2>
<Prose>In section 8 we could see the person’s curve. In practice you cannot: you have the reward model, and it says everything is going well. What would have warned us?</Prose>
<Prose>A popular check is a <strong>second reward model</strong> that was not used in training. The next program fits one to 4,000 other pairs, judged by the same person, and watches DDPO without a price. It also adds a comparison that is often missing, the effect of the reward model with <em>no fine-tuning at all</em>: draw <M>{"n"}</M> images from the reference and keep the one the reward model likes best.</Prose>
<Program file="second_opinion.py" />
<Output file="second-opinion-output.txt">{`540 images per row
                            reward  person  coverage     KL
best of 1                     9.06   -0.46     0.794   0.00
best of 4                    10.28    1.09     0.831   0.64
best of 16                   11.09    2.03     0.687   1.84
best of 64                   11.69    2.86     0.541   3.17

DDPO without a price on the first reward model; averages in spreads of the reference's own images
  update   first model   second model   person
       0          0.04          -0.00     0.01
       5          2.12           1.95     1.26
      10          5.34           5.07     1.95
      15          7.28           6.55     0.77
      20          8.73           7.89    -0.61
      25          9.42           8.64    -1.48
      30          9.84           8.94    -2.24
      35         10.12           8.67    -2.59
      40         10.72           6.70    -2.89`}</Output>
<Prose>The second model is <strong>fooled along with the first</strong>. After 30 updates it reports a gain of 8.94 spreads while the person’s value has dropped by 2.24. It has other weights and other training pairs, but those pairs also came from the reference, so it is ignorant of the same region. It wavers only at update 40, when the damage is long done. A second reward model of a different kind, trained on other images, is a better alarm: papers on overoptimization score their models with rewards that were not trained on. Agreement between related models proves little.</Prose>
<Prose>What does reveal the problem is asking the person again, about <em>images of the tuned model</em>. In the output of section 8, “agree” is the share of image pairs of one checkpoint that the reward model and the person put in the same order. It is 0.81 for the reference and 0.52 for DDPO without a price at update 10, a coin toss, at the very moment the person’s average peaks. (After a collapse the images are nearly identical and the number means nothing.) A few hundred fresh comparisons along the way would have shown it.</Prose>
<Prose>Best-of-n sets the bar. The best of 64 images reaches 2.86 with the person and a coverage of 0.541; DDPO at price 0.3 reached 2.91 and 0.405. Its KL divergence needs no measurement: it is <M>{"\\ln n-(n-1)/n"}</M>, 3.17 nats for 64. Fine-tuning has to earn its place by speed, since it needs one image per request where best-of-64 needs 64. A report that leaves this comparison out hides how much of the gain was available without any training.</Prose>
<Prose>With that, the parts of a fair comparison can be listed.</Prose>
<Table caption="What a before/after report needs" headings={['Question', 'What to do', 'What it prevents']} rows={[
  ['Compared with what?', 'The untouched reference, sampled now: same prompts, same starting noise, same number of jumps, same guidance scale. Add best-of-n from the reference.', 'Crediting the fine-tuning with a better sampler setting, or with what reranking would have given.'],
  ['Which prompts?', 'Prompts not used in fine-tuning, the same list for both models, with several images each.', 'Memorized prompts, and one lucky image per prompt.'],
  ['Did the goal improve?', 'New blind comparisons by people, on images of the tuned model against images of the reference, with an interval.', 'Judging a score with itself.'],
  ['What was lost?', 'Variety within a prompt, coverage where real images exist, agreement with the prompt, and abilities the reward ignores.', 'A narrower model that wins every single comparison.'],
  ['How far did it move?', 'The path KL to the reference, or at least samples from the same noise side by side.', 'Reading a reward score outside the range where the reward model was tested.'],
  ['Is it stable?', 'Several training seeds, and curves over training instead of the last checkpoint.', 'Choosing a lucky run or a lucky moment.'],
]} />
<Prose>The third row does the real work, and the metrics lesson gives the reason: <a href={clipTarget}>a score that was optimized can no longer judge the result</a>. How many comparisons are needed, and how to run them, is in <a href={people}>its section on asking people</a>. Choosing the checkpoint by the same comparisons makes the winner look better than it is, so keep a last batch of comparisons for the final claim.</Prose>
<FlowCheck prompt="A report says: “We compared 100 images per prompt. The tuned model wins 80% of the comparisons against the base model.” Which question about variety does this number leave open?"><Prose>All of them. Each comparison shows one image from each model. A model that returns the same excellent image every time could win 80% too. Show several images per prompt next to each other, or measure variety separately.</Prose></FlowCheck>

<H2>{"10. At full scale"}</H2>
<Prose>The papers behind these methods work on text-to-image models with a billion weights or more. The mechanics carry over; some details change.</Prose>
<ul>
<li><strong>The prompt is part of the state.</strong> Some prompts are easy to score well on. DDPO therefore computes the baseline and the spread separately for each prompt. Without that, the reward of an image says more about its prompt than about the decisions.</li>
<li><strong>Guidance is part of the policy.</strong> Images are sampled with <a href={cfg}>classifier-free guidance</a>, so the mean of a decision is the guided one, in sampling and in training.</li>
<li><strong>Clip ranges look tiny.</strong> The DDPO authors use 0.0001 where section 5 uses 0.2. Their code averages the log-probability over all 16,384 numbers of a <a href={ldm}>latent image</a> instead of adding them up. On the summed scale, a change of 0.0001 is about 1.6.</li>
<li><strong>Few weights move.</strong> LoRA is common, both to save memory and because the learned change can be scaled down afterwards.</li>
</ul>
<Prose>The sampler of this lesson is not special either. The library diffusers makes the same decisions with its DDIM scheduler and <Id>eta=1</Id>:</Prose>
<Program file="diffusers_bridge.py" />
<Output file="diffusers-bridge-output.txt">{`library step numbers [999, 959, 919] ... [79, 39] (ours are one higher)
largest difference between the two samplers over 25 jumps 1.3e-06
largest difference in log-probability 3.0e-05
mean of the 1,000 samples 0.138, share left of zero 0.363`}</Output>
<Prose>The differences are rounding. For Stable Diffusion, the library TRL had a complete DDPO trainer up to version 0.23.1. It was removed in September 2025, and version 0.24.0 no longer has it. The sketch follows the source code and the example script of 0.23.1. It needs that version, a GPU and the model’s weights, and was not run here. For new work, start from the <a href="https://github.com/kvablack/ddpo-pytorch">DDPO authors’ code</a>, or write the few functions of section 5 yourself.</Prose>
<CodeBlock language="python" filename="trl_ddpo_sketch.py">{`# needs trl==0.23.1; later versions have no DDPOTrainer
from trl import DDPOConfig, DDPOTrainer, DefaultDDPOStableDiffusionPipeline

def reward_function(images, prompts, metadata):
    scores = my_preference_model(images, prompts)      # one number per image
    return scores, {}                                  # the trainer unpacks two values

def prompt_function():
    return "a photo of a red bicycle", {}

config = DDPOConfig(sample_num_steps=50, sample_eta=1.0, sample_guidance_scale=5.0,
                    train_learning_rate=3e-4, train_clip_range=1e-4,
                    per_prompt_stat_tracking=True)
pipeline = DefaultDDPOStableDiffusionPipeline("path/to/stable-diffusion")
DDPOTrainer(config, reward_function, prompt_function, pipeline).train()`}</CodeBlock>
<Prose>What did the papers find with real people and real rewards?</Prose>
<ul>
<li><strong>Diffusion-DPO</strong> fine-tuned SDXL on 851,293 pairs from the Pick-a-Pic dataset. People preferred the result to the SDXL base model in 70.0% of comparisons on one prompt set and 64.7% on another. Simply training on the winners helped the older Stable Diffusion 1.5 and hurt SDXL, whose own images were already better than the dataset’s.</li>
<li><strong>DDPO</strong> shows what our digits show. Pushed for large files, the model ends in noise. Asked for “n animals” with a vision–language model as judge, it learned to write something like the number into the picture. The authors found no general remedy and chose the last checkpoint before the decline by eye.</li>
<li><strong>AlignProp</strong> with the full chain collapsed to the same image for every prompt, and <strong>DRaFT</strong> names collapse to a single high-reward image as a common result.</li>
<li><strong>Gao and colleagues</strong> (2022) measured the pattern for language models with a trusted “gold” reward beside the learned one. The gold score first rises and then falls as the KL divergence grows, and a better learned reward puts the peak further out.</li>
</ul>
<Prose>Newer image models are often trained by <a href={flow}>flow matching</a>, whose sampler is deterministic. Flow-GRPO (2025) turns it into a random one, so that decisions have probabilities again, and compares each image with others made for the same prompt. Without a KL penalty, its preference reward too collapsed the images to one style. Adjoint Matching (Domingo-Enrich and colleagues, 2024) asks when a price on the path really leads to <M>{"p^*"}</M>. In general, only if the sampler adds enough noise for the finished image to be independent of the starting noise. DDPM’s noise level has that property in the limit of small jumps.</Prose>
<FlowCheck prompt="Why would a fine-tuning run with a KL price still end up away from p* if the finished image depends strongly on the starting noise?"><Prose>The starting noise is drawn from a fixed distribution that training cannot change. If a start already settles much of the image, the model cannot make good starts more frequent; it can only push harder along the way. The result is a compromise that differs from <M>{"p^*"}</M>.</Prose></FlowCheck>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"11. Practice"}</H2>
<Prose>Work on paper for the first six; the seventh changes one line of a program.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>1. Tilt three outcomes — core</H3>
<Prose>A reference makes three images A, B and C with probabilities 0.5, 0.3 and 0.2. Their rewards are 0, 1 and 2. For the price <M>{"\\lambda=2"}</M>, find the best model’s three probabilities, its average reward, and its KL divergence from the reference.</Prose>
<details><summary>Hint</summary><Prose>Multiply each probability by <M>{"e^{r/2}"}</M> and rescale. For the divergence, use <M>{"\\ln(p^*/p_{\\text{ref}})=r/\\lambda-\\ln Z"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The products are 0.5, <M>{"0.3\\,e^{0.5}=0.4946"}</M> and <M>{"0.2\\,e^{1}=0.5437"}</M>, with sum <M>{"Z=1.5383"}</M>. The probabilities are 0.325, 0.322 and 0.353. The average reward is <M>{"0.322+2\\times0.353=1.028"}</M>, up from 0.7. The divergence is <M>{"1.0284/2-\\ln1.5383=0.5142-0.4307=0.0835"}</M> nats.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>2. How many samples are left? — core</H3>
<Prose>Four images have rewards 3, 1, 1 and 0. Find the effective sample size of the weights at price 1 and at price 4. Which of the two would you rather train on, and what do you give up?</Prose>
<details><summary>Hint</summary><Prose>Turn the four values <M>{"e^{r/\\lambda}"}</M> into shares of their total, then take one over the sum of the squared shares.</Prose></details>
<details><summary>Solution</summary><Prose>At price 1 the raw weights are 20.09, 2.72, 2.72 and 1. The shares are 0.757, 0.102, 0.102 and 0.038, and the effective size is <M>{"1/0.596=1.68"}</M>. At price 4 the shares are 0.372, 0.226, 0.226 and 0.176, and the size is 3.68. The second training set is far less dominated by one image, but it also moves the model far less: its best image is only 2.1 times as heavy as its worst. If you need the stronger change, draw more samples from the reference instead of accepting 1.68.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>3. One decision in two dimensions — core</H3>
<Prose>At one jump the policy has mean (1, −1) and spread 0.4 in both coordinates. The sampler drew the action (1.2, −1.4). The reference’s mean is (1.1, −0.9).</Prose>
<Prose>(a) Find the log-probability of the action, leaving out the constant. (b) Find the push on the mean. (c) Find the KL cost of this decision. (d) After an update the mean is (1.1, −1.2). Find the ratio <M>{"\\rho"}</M>. The advantage is 1.5 and the clip range 0.2: does this decision still give a gradient?</Prose>
<details><summary>Hint</summary><Prose>Everything uses squared distances divided by <M>{"2\\sigma^2=0.32"}</M>, except the push, which is a difference divided by <M>{"\\sigma^2=0.16"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"-(0.04+0.16)/0.32=-0.625"}</M>. (b) <M>{"(0.2,-0.4)/0.16=(1.25,-2.5)"}</M>. (c) <M>{"(0.01+0.01)/0.32=0.0625"}</M> nats. (d) The new log-probability is <M>{"-(0.01+0.04)/0.32=-0.156"}</M>, so <M>{"\\rho=e^{0.469}=1.60"}</M>. The two candidates are <M>{"1.60\\times1.5=2.40"}</M> and <M>{"1.2\\times1.5=1.8"}</M>. The smaller is the clipped one, a constant, so the gradient is zero.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>4. A falling loss — core</H3>
<Prose>For one pair at one step, the reference has squared noise errors 13.2 on the winner and 17.0 on the loser. The tuned model has 14.0 and 19.0. With <M>{"\\kappa=1.3"}</M>, find the Diffusion-DPO loss. Did training help with the preferred image?</Prose>
<details><summary>Hint</summary><Prose>Compute the two gains, reference minus tuned, with their signs.</Prose></details>
<details><summary>Solution</summary><Prose>The gains are −0.8 and −2.0. The margin is <M>{"0.65\\times(-0.8+2.0)=0.78"}</M> and the loss <M>{"\\ln(1+e^{-0.78})=0.377"}</M>, well below <M>{"\\ln2"}</M>. Yet the model predicts the noise of the preferred image worse than before. It improved the comparison only by getting even worse at the loser. Log the two gains separately, not only the loss.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>5. Read a report — core</H3>
<Prose>A team fine-tuned a text-to-image model with a preference model and asks to ship it. Its report, on 200 held-out prompts:</Prose>
<Table caption="Before and after fine-tuning" headings={['Measure', 'Base', 'Tuned']} rows={[
  ['Preference model used in training', '0.42', '1.35'],
  ['Second preference model, same dataset', '0.40', '1.10'],
  ['Coverage of real images', '0.71', '0.38'],
  ['Blind comparisons won, 400 people', '212', '188'],
  ['Sampling jumps', '30', '50'],
]} />
<Prose>What do you conclude, and what do you ask for next?</Prose>
<details><summary>Hint</summary><Prose>Find the one row that measures the goal and put an interval on it. Then look for a difference between the columns that is not the fine-tuning.</Prose></details>
<details><summary>Solution</summary><Prose>The goal is measured in the fourth row. The tuned model won 188 of 400, 47%. The standard error is <M>{"\\sqrt{0.47\\times0.53/400}=0.025"}</M>, so the interval is about 42% to 52%: no sign of an improvement. The first two rows do not contradict this. One model was the training target, and the other learned from the same data and can share its mistakes. Coverage nearly halved. The comparison also favors the tuned model, which was sampled with 50 jumps instead of 30. Do not ship. Ask for the same sampler on both sides, for checkpoints from earlier in training or with a higher price, each with new blind comparisons, and for best-of-n from the base model beside them.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>6. Choose a method — deeper</H3>
<Prose>Which method would you try first, and why? (a) The reward is whether a printed version of the image passes a barcode scanner. (b) You have 50,000 judged pairs from last year, a small budget, and no way to collect more before release. (c) The reward is a differentiable sharpness model, and the content of the images must not change. (d) You need better images for a single campaign next week, and the model must stay as varied as it is.</Prose>
<details><summary>Hint</summary><Prose>Ask of each case: does the reward have a slope? Can it score new images? Which decisions have to change?</Prose></details>
<details><summary>Solution</summary><Prose>(a) DDPO with a price: the reward is a yes or no that can only be looked up, for new images each round. (b) Diffusion-DPO: pairs, offline. Hold back some pairs, and reserve part of the budget for fresh comparisons on the tuned model’s outputs. (c) Backpropagation with <M>{"K=1"}</M> or a small <M>{"K"}</M>, stopped early: the late decisions set texture and sharpness, and truncation keeps the gradient away from the ones that set content. (d) No fine-tuning: draw a few images per request and keep the best. The model itself stays as it is. Keep the number small: selection narrows the results as well, as the coverage of 0.541 for best-of-64 in section 9 shows.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>7. Your own reward — deeper</H3>
<Prose>Replace the learned reward by a formula that covers half of the person’s taste: brightness alone. In the folder of the programs, run DDPO with this reward, once without a price and once at 0.3 (a few minutes each). Before you start, predict for both runs: will the person’s value rise, fall, or do both? Will the digits collapse to zeros again?</Prose>
<CodeBlock language="python" filename="my_reward.py">{`import digits_core as d
import finetune_digits as f

f.prepare()
f.reward = lambda x: 30 * d.ink(d.to_image(x))
print(f.HEADER)
for price in (0, 0.3):
    for row in f.ddpo(price, seed=0)[::4]:
        f.line(f"price {price} @{row['step']}", [row])`}</CodeBlock>
<details><summary>Hint</summary><Prose>The formula has no term for looking like a digit. Which part of the training still knows what a digit looks like, and when is it switched off?</Prose></details>
<details><summary>Solution</summary><Prose>Without a price the reward climbs from 9.19 to 28.59, close to the 30 of a white square. The person’s value is −3.95 after 20 updates and −12.82 at the end, and coverage is 0. At price 0.3 the reward reaches 11.04 and the person’s value <em>rises</em>, from −0.35 to 1.51, although the reward says nothing about shape. The price keeps the images near the reference, and the reference knows digits. Coverage falls only to 0.631, and the commonest digit fills 148 of 540 images, so there is no collapse to zeros. The learned reward rates zeros highest, as the person does, and pulled towards them. Brightness alone does not single them out. After 100 updates, a crude reward with a price beats a learned reward without one.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://rl-diffusion.github.io/">Black and colleagues, project page of DDPO</a>: images over the course of training, including the ones that go wrong. Look at it after section 5.</li>
<li><a href="https://arxiv.org/abs/2311.12908">Wallace and colleagues, Diffusion Model Alignment Using Direct Preference Optimization</a>: section 3 and the supplement give the full derivation that section 7 shortens.</li>
<li><a href="https://arxiv.org/abs/2210.10760">Gao, Schulman and Hilton, Scaling Laws for Reward Model Overoptimization</a>: how the peak of the true reward moves with the quality of the learned one. Read it after section 8.</li>
<li><a href="https://arxiv.org/abs/2409.07253">Liu and colleagues, Alignment of Diffusion Models: Fundamentals, Challenges, and Future</a>: a survey with a map of the many later variants.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2305.13301">Black, Janner, Du, Kostrikov and Levine (2023), Training Diffusion Models with Reinforcement Learning</a>: DDPO, the decision process, the comparison with RWR, overoptimization in appendix A; and the <a href="https://github.com/kvablack/ddpo-pytorch">authors’ code</a>, which averages log-probabilities over the image.</li>
<li><a href="https://arxiv.org/abs/2305.16381">Fan et al. (2023), DPOK: Reinforcement Learning for Fine-tuning Text-to-Image Diffusion Models</a>: the KL penalty per decision, lemma 4.2.</li>
<li><a href="https://arxiv.org/abs/2311.12908">Wallace et al. (2023), Diffusion Model Alignment Using Direct Preference Optimization</a>; and the <a href="https://github.com/SalesforceAIResearch/DiffusionDPO">authors’ code</a>, which shares noise and step within a pair.</li>
<li><a href="https://arxiv.org/abs/2309.17400">Clark, Vicol, Swersky and Fleet (2023), Directly Fine-Tuning Diffusion Models on Differentiable Rewards</a>: DRaFT, truncation, collapse, scaling of LoRA weights.</li>
<li><a href="https://arxiv.org/abs/2310.03739v2">Prabhudesai, Goyal, Pathak and Fragkiadaki (2023), Aligning Text-to-Image Diffusion Models with Reward Backpropagation</a>: AlignProp, version 2. The authors have since withdrawn the preprint in favor of <a href="https://arxiv.org/abs/2407.08737">a later paper on video models</a>.</li>
<li><a href="https://arxiv.org/abs/2304.05977">Xu et al. (2023), ImageReward: Learning and Evaluating Human Preferences for Text-to-Image Generation</a>: 136,892 comparisons, 65.14% agreement.</li>
<li><a href="https://arxiv.org/abs/2305.01569">Kirstain et al. (2023), Pick-a-Pic: An Open Dataset of User Preferences for Text-to-Image Generation</a>: PickScore, 70.5% agreement.</li>
<li><a href="https://arxiv.org/abs/2210.10760">Gao, Schulman and Hilton (2022), Scaling Laws for Reward Model Overoptimization</a>.</li>
<li><a href="https://arxiv.org/abs/2402.08552">Zhang et al. (2024), Confronting Reward Overoptimization for Diffusion Models</a>: scoring a tuned model with rewards it was not trained on.</li>
<li><a href="https://arxiv.org/abs/2409.08861">Domingo-Enrich et al. (2024), Adjoint Matching</a>: when the priced objective reaches the tilted distribution.</li>
<li><a href="https://arxiv.org/abs/2505.05470">Liu et al. (2025), Flow-GRPO: Training Flow Matching Models via Online RL</a>.</li>
<li><a href="https://github.com/huggingface/trl/blob/v0.23.1/trl/trainer/ddpo_trainer.py">TRL 0.23.1, DDPO trainer</a> and its <a href="https://github.com/huggingface/trl/blob/v0.23.1/examples/scripts/ddpo.py">example script</a>: the code behind the sketch in section 10. The trainer <a href="https://github.com/huggingface/trl/pull/4068">was removed</a> before version 0.24.0.</li>
<li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">UCI Optical Recognition of Handwritten Digits</a> (Alpaydin and Kaynak, CC BY 4.0), shipped with scikit-learn as <code>load_digits</code>. <a href={files + 'data-provenance.md'}>About the data</a>, and <a href={files + 'README.md'}>the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now write down what a tuned model should be, given a reward and a price; weight samples and count how many are left; read a sampler as a policy and estimate its gradient from rewards alone; say what truncated backpropagation can and cannot change; derive the Diffusion-DPO loss and name what it gives up on the way (chains in place of images, a made-up chain, a bound, a constant weight); and test a claim of improvement without trusting the score that was optimized.</Prose>
<Prose>The <a href={gen(metrics)}>evaluation metrics lesson</a> supplies the measurements that such a test needs, and <a href={report}>its report</a> is a template for one. <a href={cfg}>Classifier-free guidance</a> makes a similar trade between preference and variety at sampling time, with no training. For the same ideas on language models, with the reward model and the policy gradient treated in depth, see <a href={llm('rlhf-reinforcement-learning-from-human-feedback', '#11-decide-what-improved')}>the RLHF lesson</a>.</Prose>
<Prose>Finished systems are often ranked by what people prefer. <a href="/learn/topic/text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney#7-what-does-a-published-score-show">Text-to-Image Systems Compared</a> shows what such a ranking leaves open.</Prose></section>
</div> };
