import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { MatrixFigure, PosteriorFigure, StepsFigure, LikelihoodFigure, CallsFigure } from '../../components/lesson-labs/discrete-diffusion-reading-flow/DdFigures.jsx';
import { CorruptLab, BoundLab, UnmaskLab, TextLab } from '../../components/lesson-labs/discrete-diffusion-reading-flow/DdLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/discrete-diffusion/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const ddpm = (hash = '') => lesson('denoising-diffusion-probabilistic-models-ddpm', 'generative-models', hash);
const graphs = (hash = '') => lesson('graph-generative-models-graphrnn-digress-molecule-diffusion', 'deep-learning-fundamentals', hash);
const clm = (hash = '') => lesson('causal-language-modeling-next-token-prediction', 'large-language-models', hash);
const mlm = (hash = '') => lesson('masked-language-modeling-bert-style', 'large-language-models', hash);
const vqvae = lesson('vq-vae-discrete-latent-spaces', 'generative-models');
const cfg = (hash = '') => lesson('classifier-free-guidance-cfg', 'generative-models', hash);
const kvcache = lesson('kv-cache-memory-management', 'large-language-models');
const speculative = lesson('speculative-decoding', 'large-language-models');
const decoding = (hash = '') => lesson('decoding-strategies-greedy-beam-top-k-top-p-temperature', 'large-language-models', hash);

export const sections = [["1-corrupt-a-sentence-by-replacing-words","1. Corrupt a sentence by replacing words"],["2-a-corruption-step-is-a-matrix","2. A corruption step is a matrix"],["3-one-step-back-by-bayes-rule","3. One step back by Bayes’ rule"],["4-with-a-mask-the-bound-is-a-weighted-cross-entropy","4. With a mask, the bound is a weighted cross-entropy"],["5-unmask-several-words-per-call","5. Unmask several words per call"],["6-train-the-denoiser","6. Train the denoiser"],["7-compare-it-fairly-with-next-token-prediction","7. Compare it fairly with next-token prediction"],["8-real-text-characters-from-three-novels","8. Real text: characters from three novels"],["9-llada-a-masked-language-model-that-answers-prompts","9. LLaDA: a masked language model that answers prompts"],["10-the-same-loss-in-a-library","10. The same loss in a library"],["11-deeper-uniform-corruption-revising-words-and-what-the-papers-measured","11. Deeper: uniform corruption, revising words, and what the papers measured"],["12-practice","12. Practice"],["further-learning","Further learning"],["technical-references","Technical references"],["readiness-and-next-study","Readiness and next study"]];

export default { title: 'Discrete & Masked Diffusion (D3PM, MDLM, LLaDA)', readTime: '~100 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="dd-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The DDPM lesson: a noising chain with a shortcut to any step, the posterior of one step back, and the bound that turns into a training loss (its sections 2, 4 and 6). The causal language modeling lesson: next-token probabilities, cross-entropy in bits, and generating by feeding tokens back. Matrix products and Bayes’ rule.">Build a diffusion model for text: corrupt words instead of adding Gaussian noise, learn to restore them, turn the restoring loss into a bound on the likelihood, write many words per network call, and compare the result fairly with a model that writes from left to right.</LessonIntro>
<Prose opening="exploration">Most of the lesson uses a made-up language of 432 seven-word sentences, small enough that every probability can be computed exactly. The corruption and unmasking labs run in your browser with the best possible denoiser for that language; the text lab replays samples of a character model trained on three novels. Change a control and the drawing and the sentence under it update together.</Prose>
<Prose opening="route">First pass: sections 1–9 and practice 1–6. Section 10 is the library route, section 11 and practice 7–8 go deeper.</Prose>

<Prose>The <a href={ddpm()}>DDPM lesson</a> destroys an image by adding a little Gaussian noise at a time and trains a network to undo it. A word cannot be moved a little. There is nothing 10% of the way from “cat” to “dog”, and a token id is a name, not a quantity, so adding noise to it means nothing. But everything else in that recipe can be kept: a chain that destroys the data step by step, a way to jump to any step, a known way back when the start is known, and a network trained to do without the start. What changes is the kind of noise. A token is destroyed by <em>replacing</em> it, and the chance of each replacement is written in a table. This is <strong>discrete diffusion</strong>; the general form is due to Austin and colleagues (<strong>D3PM</strong>, 2021). When the replacement is always one special symbol, MASK, it is <strong>masked diffusion</strong>, the form behind MDLM (2024) and the language model LLaDA (2025).</Prose>

<H2>{"1. Corrupt a sentence by replacing words"}</H2>
<Prose>Take the sentence “two small cats see one red bird” and destroy it in eight steps. At step <M>{"t"}</M> each word is hit with probability <M>{"1/(8-t+1)"}</M>: one chance in eight at step 1, one in seven at step 2, and certainly at step 8. With this choice a word has escaped every hit so far with probability <M>{"1-t/8"}</M>. There are two natural things to do to a word that is hit. <strong>Absorbing</strong> corruption turns it into MASK, and it stays MASK: nothing leaves that state. <strong>Uniform</strong> corruption replaces it by a word drawn at random from the whole vocabulary of 15, which can later be replaced again, and is now and then the word that was there.</Prose>
<CorruptLab />
<Prose>Each row is the sentence after one more step; dashed cells marked M are masked, pink cells are words that uniform corruption put in. Move the step slider and switch the corruption. The two chains here use the same random hits. Under masking, the damage is visible: a word you can read is a word you can trust. Under uniform corruption the row at step 3 is still a row of ordinary words. Three of them are wrong, and the pink that shows you which is not something a network gets to see: “red one” looks odd, but “dog” would pass for the original. A denoiser has to work out which words are wrong before it can repair them. That one difference shapes the rest of the lesson: with MASK, the network is told where to look, the loss simplifies to a familiar one, and a word once restored is never touched again.</Prose>
<Prose>At the last step nothing of the sentence is left in either chain. That end state is where generation starts: a row of seven masks, or seven random words.</Prose>

<H2>{"2. A corruption step is a matrix"}</H2>
<Prose>Write down where each word can go in one step and with what probability, one row per current word, one column per next word. That table is the step’s <strong>transition matrix</strong> <M>{"Q_t"}</M>, with entries <M>{"Q_t[i,j]=q(x_t=j\\mid x_{t-1}=i)"}</M>, and each row adds up to 1. Both kinds of corruption have the same form. A word is kept with probability <M>{"\\alpha_t"}</M>, and otherwise redrawn from a fixed distribution <M>{"\\pi"}</M>:</Prose>
<Equation>{"Q_t=\\alpha_t I+(1-\\alpha_t)\\,\\mathbf 1\\pi^{\\top},"}</Equation>
<Prose>where <M>{"\\mathbf 1\\pi^{\\top}"}</M> is the matrix whose every row is <M>{"\\pi"}</M>. For uniform corruption <M>{"\\pi"}</M> gives each of the <M>{"K"}</M> words <M>{"1/K"}</M>. For absorbing corruption <M>{"\\pi"}</M> puts everything on MASK, an extra state added to the vocabulary; the MASK row then says “stay”. The <a href={graphs('#4-corrupt-the-molecule-instead')}>graph generation lesson</a> corrupts atoms and bonds with this same formula, with <M>{"\\pi"}</M> (there called <M>{"m"}</M>) set to how often each atom type occurs in the training molecules. Here <M>{"\\alpha_t"}</M> is a probability; in the DDPM lesson the same letter is a factor on the variance.</Prose>
<Prose>Two steps in a row are a matrix product. To go from <M>{"i"}</M> to <M>{"j"}</M> in two steps, pass through some <M>{"k"}</M>, and add over all <M>{"k"}</M>: that sum is <M>{"(Q_1Q_2)[i,j]"}</M>. Here it is for a vocabulary of three words, small, old and red, with keep-probabilities 0.7 and then 0.4.</Prose>
<MatrixFigure />
<Prose>Rows are the word before, columns the word after (s, o, r, and M for MASK); a brighter cell is a larger probability, and the white frames mark the row of “red”. Work out one entry of the uniform product. After step 1, “red” is still red with probability <M>{"0.7+0.3/3=0.8"}</M> and is small or old with probability 0.1 each. Step 2 keeps a word as it is with probability <M>{"0.4+0.6/3=0.6"}</M> and moves it to each other word with 0.2. So “red” reads red after both steps with probability</Prose>
<Equation>{"0.1\\times0.2+0.1\\times0.2+0.8\\times0.6=0.52."}</Equation>
<Prose>In the absorbing chain the same sum has one way through: red must survive twice, <M>{"0.7\\times0.4=0.28"}</M>, and otherwise it is MASK, 0.72. The uniform entry can be read the same way: <M>{"0.28+0.72/3=0.52"}</M>, untouched by both steps or else redrawn. That is general, because redrawing twice from <M>{"\\pi"}</M> is the same as redrawing once:</Prose>
<Equation>{"\\begin{aligned}\\bar Q_t&=Q_1Q_2\\cdots Q_t\\\\&=\\bar\\alpha_t I+(1-\\bar\\alpha_t)\\,\\mathbf 1\\pi^{\\top},\\\\\\bar\\alpha_t&=\\alpha_1\\alpha_2\\cdots\\alpha_t.\\end{aligned}"}</Equation>
<Prose>This is the counterpart of the DDPM shortcut <M>{"q(x_t\\mid x_0)"}</M>: to corrupt a word to step <M>{"t"}</M>, keep it with probability <M>{"\\bar\\alpha_t"}</M> and otherwise draw from <M>{"\\pi"}</M>, in one go. The program multiplies the matrices, checks the shortcut, and simulates 200,000 copies of “red”.</Prose>
<Program file="transition_matrices.py" />
<Output file="transition-matrices-output.txt">{`uniform: Q1 Q2, rows small / old / red
    0.52 0.24 0.24 0.00
    0.24 0.52 0.24 0.00
    0.24 0.24 0.52 0.00
    same as one step with keep-probability 0.7 x 0.4 = 0.28: True
    red after two steps, simulated: 0.239 0.240 0.520 0.000
    x0 = red, x2 = old: products 0.02 0.06 0.16 0.00   sum 0.24
    q(x1 | x2, x0)            0.0833 0.2500 0.6667 0.0000
    the same, simulated       0.0822 0.2484 0.6693 0.0000
absorbing: Q1 Q2, rows small / old / red
    0.28 0.00 0.00 0.72
    0.00 0.28 0.00 0.72
    0.00 0.00 0.28 0.72
    same as one step with keep-probability 0.7 x 0.4 = 0.28: True
    red after two steps, simulated: 0.000 0.000 0.281 0.719
    x0 = red, x2 = MASK: products 0.00 0.00 0.42 0.30   sum 0.72
    q(x1 | x2, x0)            0.0000 0.0000 0.5833 0.4167
    the same, simulated       0.0000 0.0000 0.5829 0.4171

step 1 of 4: beta 0.2500  masked so far 0.25  chance that a masked token was masked in this very step 1.0000
step 2 of 4: beta 0.3333  masked so far 0.50  chance that a masked token was masked in this very step 0.5000
step 3 of 4: beta 0.5000  masked so far 0.75  chance that a masked token was masked in this very step 0.3333
step 4 of 4: beta 1.0000  masked so far 1.00  chance that a masked token was masked in this very step 0.2500`}</Output>
<Prose>The simulated shares, 0.520 red under uniform corruption and 0.281 against 0.719 under masking, match the products. The rest of the output belongs to the next section.</Prose>
<Prose>In a sentence every word goes through this chain on its own, independently of the others. The matrices need not be uniform or absorbing. D3PM also builds one for pixel values that prefers nearby values, a discrete cousin of Gaussian noise. Any choice works as long as <M>{"q(x_t\\mid x_0)"}</M> is easy to compute and the end state no longer depends on the start.</Prose>

<H2>{"3. One step back by Bayes’ rule"}</H2>
<Prose>Generation runs the chain backwards, so ask what the word was one step earlier. If the original word <M>{"x_0"}</M> is known, Bayes’ rule answers exactly. The word at step <M>{"t-1"}</M> must be reachable from <M>{"x_0"}</M> and must lead to the observed <M>{"x_t"}</M>:</Prose>
<Equation>{"q(x_{t-1}=k\\mid x_t,x_0)=\\frac{\\bar Q_{t-1}[x_0,k]\\;Q_t[k,x_t]}{\\bar Q_t[x_0,x_t]}."}</Equation>
<Prose>The first factor is a row, the second a column, and the denominator is what the products add up to. Use the two steps of section 2. The original word is “red”. In the uniform chain, two steps later it reads “old”; in the absorbing chain it is MASK.</Prose>
<PosteriorFigure />
<Prose>Each middle box is a possible word after one step, and the width of its lines shows its share. For the uniform chain, multiply along each route: through small <M>{"0.1\\times0.2=0.02"}</M>, through old <M>{"0.1\\times0.6=0.06"}</M>, through red <M>{"0.8\\times0.2=0.16"}</M>. They add up to 0.24, the entry of <M>{"\\bar Q_2"}</M>, so the shares are 1/12, 1/4 and 2/3. All three routes are open, even the one through a word that is neither the start nor the end. For the absorbing chain only two are: still red after step 1 and masked in step 2, <M>{"0.7\\times0.6=0.42"}</M>, or masked already in step 1, <M>{"0.3\\times1=0.30"}</M>. The shares are 0.583 and 0.417, and the simulation in the output above agrees with both rows.</Prose>
<Prose>For masking the general formula becomes short. Let <M>{"m_t=1-\\bar\\alpha_t"}</M> be the <strong>mask rate</strong>, the probability that a word is hidden at step <M>{"t"}</M>. Then:</Prose>
<ul>
<li>A visible word was visible one step earlier, and was the same word, with certainty.</li>
<li>A hidden word was hidden one step earlier with probability <M>{"m_{t-1}/m_t"}</M>, and otherwise was visible and was <M>{"x_0"}</M>. The probability that it became hidden in this very step is</li>
</ul>
<Equation>{"r_t=\\frac{m_t-m_{t-1}}{m_t}."}</Equation>
<Prose>In the example <M>{"m_1=0.3"}</M> and <M>{"m_2=0.72"}</M>, so <M>{"r_2=0.42/0.72=0.583"}</M>. With mask rates that rise evenly, <M>{"m_t=t/T"}</M>, it is simply <M>{"r_t=1/t"}</M>, as the last lines of the output show for <M>{"T=4"}</M>. That is the schedule of section 1, whose hit probability is <M>{"1/(T-t+1)"}</M>.</Prose>
<Prose>A generator does not know <M>{"x_0"}</M>. As in DDPM, a network guesses it: <M>{"p_\\theta(x_0\\mid x_t)"}</M>, a probability for every word at every position given the whole corrupted sentence. Averaging the posterior over that guess gives the learned step back. For masking this reads: with probability <M>{"r_t"}</M> replace a mask by a word drawn from the network’s prediction, otherwise leave it.</Prose>
<FlowCheck answer={<>The uniform posterior would still use all routes, but <M>{"x_2=\\text{red}"}</M> does not prove that nothing happened: small and old also lead to red with probability 0.2 each, so the products are 0.02, 0.02 and 0.48 and the shares 1/26, 1/26 and 24/26. In the absorbing chain a visible “red” can only have been red all along: probability 1.</>}>Suppose “red” still reads “red” after both steps. What was it after step 1, in each chain?</FlowCheck>

<H2>{"4. With a mask, the bound is a weighted cross-entropy"}</H2>
<Prose>The DDPM lesson trains with a bound: the surprise of a data point, <M>{"-\\log p_\\theta(x_0)"}</M>, is at most a sum over steps of how far the learned step back is from the true one, measured by KL divergence. The same bound holds here, with sums in place of integrals:</Prose>
<Equation>{"\\begin{aligned}-\\log p_\\theta(x_0)\\le{}&\\mathrm{KL}\\big(q(x_T\\mid x_0)\\,\\|\\,p(x_T)\\big)\\\\&+\\sum_{t=1}^{T}\\mathbb E\\,\\mathrm{KL}\\big(q_t\\,\\|\\,p_t\\big),\\end{aligned}"}</Equation>
<Prose>where <M>{"q_t=q(x_{t-1}\\mid x_t,x_0)"}</M> is the true step back of section 3, <M>{"p_t=p_\\theta(x_{t-1}\\mid x_t)"}</M> the learned one, and the average is over <M>{"x_t"}</M> drawn from <M>{"q(x_t\\mid x_0)"}</M>. The term for <M>{"t=1"}</M> is just <M>{"-\\log p_\\theta(x_0\\mid x_1)"}</M>. For uniform corruption that is what one computes. For masking almost everything cancels. If the last mask rate is 1, both sides end in a row of masks and the first term is zero. A visible word is copied by both the true step and the learned one, so it contributes nothing. That leaves the hidden words. The true step reveals <M>{"x_0"}</M> with probability <M>{"r_t"}</M> and stays at MASK otherwise; the learned step reveals word <M>{"w"}</M> with probability <M>{"r_t\\,p_\\theta(w\\mid x_t)"}</M> and stays at MASK with the same <M>{"1-r_t"}</M>. The KL divergence of one hidden word is</Prose>
<Equation>{"\\begin{aligned}&r_t\\log\\frac{r_t}{r_t\\,p_\\theta(x_0\\mid x_t)}+(1-r_t)\\log\\frac{1-r_t}{1-r_t}\\\\&\\quad=-r_t\\log p_\\theta(x_0\\mid x_t),\\end{aligned}"}</Equation>
<Prose>and the whole bound is a cross-entropy on the hidden words, weighted by <M>{"r_t"}</M>:</Prose>
<Equation>{"\\begin{aligned}&-\\log p_\\theta(x_0)\\le\\sum_{t=1}^{T}\\frac{m_t-m_{t-1}}{m_t}\\,C(m_t),\\\\&C(m)=\\mathbb E\\Big[\\sum_{i\\text{ hidden}}-\\log p_\\theta(x_0^{i}\\mid x_t)\\Big].\\end{aligned}"}</Equation>
<Prose><M>{"C(m)"}</M> is the expected total cross-entropy when words are hidden at rate <M>{"m"}</M>. It is the loss of a <a href={mlm('#5-score-the-original-ids-at-selected-positions')}>BERT-style masked language model</a>, here needed at many mask rates, with a particular weight on each. The sum is a bound because of four things: words are hidden independently, the last mask rate is 1, the model copies visible words and never predicts MASK, and hidden words are revealed at the true rate <M>{"r_t"}</M>. BERT scores about 15% of the tokens; its loss contains no term for a sentence that is mostly masks, and so says nothing about how probable a whole sentence is.</Prose>
<Prose><strong>Many steps.</strong> Let the steps become infinitely fine. The weight <M>{"(m_t-m_{t-1})/m_t"}</M> becomes <M>{"dm/m"}</M>, and the sum an integral over the mask rate:</Prose>
<Equation>{"\\begin{aligned}-\\log p_\\theta(x_0)\\;\\le\\;\\int_0^1\\frac1m\\,C(m)\\,dm.\\end{aligned}"}</Equation>
<Prose>This is the loss of MDLM (Sahoo and colleagues) and of Shi and colleagues, published within weeks of each other in 2024, and the one LLaDA trains with. The time variable has disappeared: any schedule that goes from 0 to 1 gives the same integral, provided the network’s guess depends only on the corrupted sentence and not on the step number. It need not be told the step, since it can count the masks. The finite sum above has no such freedom: with 8 steps, different schedules give different bounds. Keep the two weights apart: <M>{"(m_t-m_{t-1})/m_t"}</M> for a chain of <M>{"T"}</M> steps, <M>{"1/m"}</M> for the integral over mask rates.</Prose>
<Prose>The integral can be done by counting. At rate <M>{"m"}</M> a sentence of <M>{"L"}</M> words has exactly <M>{"k"}</M> hidden with probability <M>{"\\binom Lk m^k(1-m)^{L-k}"}</M>, and <M>{"\\int_0^1\\frac1m\\binom Lk m^k(1-m)^{L-k}dm=\\frac1k"}</M>. So the number of hidden words, whatever it is, has its total cross-entropy divided by that number:</Prose>
<Equation>{"\\begin{aligned}\\text{bound}=\\sum_{k=1}^{L}c_k,\\end{aligned}"}</Equation>
<Prose>where <M>{"c_k"}</M> is the mean cross-entropy <em>per hidden word</em> when <M>{"k"}</M> randomly chosen words are hidden. That is a sentence written one word at a time in a random order: with seven hidden pay for the first word, with six hidden for the second, down to one. A next-token model pays for the same seven words in one fixed order.</Prose>
<Prose>To see it with exact numbers, use a language that can be listed. Its sentences have the seven slots of section 1: number, adjective, noun, verb, number, adjective, noun. The nouns agree with their numbers, the verb with the first number, and the two animals differ; adjectives lean towards some animals. That makes 432 sentences with an entropy of 7.98 bits, the smallest average surprise any model can have. For every set of hidden words the best possible prediction can be read off the list.</Prose>
<BoundLab />
<Prose>Each bar is one number of hidden words, and the bars add up to the bound. For now leave the denoiser on “best possible” and move the slider. With one word hidden the rest of the sentence nearly fixes it, 0.71 bits; with all seven hidden only the overall shares are left, 1.73 bits. The seven bars add up to exactly the entropy: with a perfect denoiser and one word at a time, the bound is no longer a bound but the truth. The other two denoisers are networks trained in section 6.</Prose>
<Program file="toy_language.py" />
<Program file="exact_bounds.py" />
<Output file="exact-bounds-output.txt">{`432 sentences, entropy 7.9826 bits per sentence
hidden words k   mean bits per hidden word
             1   0.7096
             2   0.8010
             3   0.9236
             4   1.0774
             5   1.2627
             6   1.4797
             7   1.7286
sum over k       7.9826

the same number as an integral over the mask rate, weight 1/m (midpoint rule, 2000 cells)
  m(t) = t                     7.9826
  m(t) = 1 - cos^2(pi t / 2)   7.9826
  m(t) = t^3                   7.9826

steps T   bound (bits)   sentences that keep the rules
      1        12.1003   0.0826
      2         9.9037   0.3942
      3         9.2328   0.5599
      4         8.9087   0.6559
      8         8.4371   0.8172
     16         8.2077   0.9059
     32         8.0946   0.9522
     64         8.0385   0.9760
    256         7.9966   0.9940
8 steps at the cosine rates instead: bound 8.5394, rules kept 0.7808`}</Output>
<Prose>The middle block confirms that three very different schedules give the same integral, 7.9826. The last block is about chains with few steps, which is a question about sampling.</Prose>
<FlowCheck answer={<>No. Dropping the weight <M>{"1/m"}</M> multiplies the term with <M>{"k"}</M> hidden words by <M>{"m"}</M>, so sentences with few masks count for less. The result is still a reasonable training loss, with the same best denoiser if the network is flexible enough, but its value is no longer a bound on <M>{"-\\log p_\\theta(x_0)"}</M> and cannot be compared with another model’s bits.</>}>A colleague trains with a uniform random mask rate and the plain sum of cross-entropies over hidden words, no weight, and reports the value as “negative log-likelihood”. Is it one?</FlowCheck>

<H2>{"5. Unmask several words per call"}</H2>
<Prose>To generate, start with a row of masks and take the learned step back <M>{"T"}</M> times: at step <M>{"t"}</M> call the network once, and reveal each hidden word with probability <M>{"r_t"}</M>, drawn from its prediction. This is <strong>ancestral sampling</strong>, as in DDPM. In practice samplers fix the count instead of leaving it to chance: divide the hidden words evenly over the calls, and in each call commit that many. Committing one word per call takes as many calls as there are words. Committing more saves calls, and has a price.</Prose>
<UnmaskLab />
<Prose>Each row is the sentence after one more call; amber words were written in that call. Below, each bar shows the denoiser’s chances for one slot before the chosen call, the most likely word in violet with its probability at the right. The denoiser here is the best possible one, so every mistake is the sampler’s. With 7 calls no run ever breaks a rule. The run shown first has 3, and it goes wrong at once: its first call writes “two” and “dog” side by side. Step through other runs and look for the call where the trouble starts: two words that depend on each other were written in the same call. Each was drawn from the right chances, but separately. The network gives a probability for each slot, not for pairs, and nobody told the noun what had just been drawn for the number. A later call cannot repair it: in this sampler, what is written stays.</Prose>
<Prose>Which words to commit is a second choice. <strong>Random</strong> picks the hidden slots by chance, as the bound assumes. <strong>Confident</strong> draws a word for every hidden slot and commits those whose words had the highest probability, the choice made popular by MaskGIT for images. A word that is nearly certain is one the visible words already determine, so writing two such words together does little harm. It is no cure, though: at the first call nothing is visible and nothing is determined.</Prose>
<Prose>Ancestral sampling with <M>{"T"}</M> steps has the same trade-off, and there it can be computed exactly.</Prose>
<StepsFigure />
<Prose>The upper curve is the bound of the best denoiser when the chain has only <M>{"T"}</M> steps, the lower one the exact share of its samples that keep all the rules; the numbers are the last block of the output in section 4. One step hides everything and guesses all seven words independently: 12.10 bits, and 8% of the sentences are correct. Four steps give 8.91 bits and 66%, sixteen 8.21 and 91%. The distance to the entropy line is exactly what is lost by treating words revealed in the same step as independent, and it shrinks roughly in half for each doubling of the steps. The schedule matters again: with 8 steps, evenly rising mask rates give 8.44 bits, the cosine rates 8.54.</Prose>
<Prose>Steps are not calls. If a step reveals nothing, the sentence has not changed, a network that is not told the step would repeat its answer, and the call can be skipped. A chain of 256 steps over 7 words therefore needs at most 7 calls. For long sequences this is why papers report the number of <strong>network evaluations</strong>, and why samplers with fixed counts are the common choice.</Prose>

<H2>{"6. Train the denoiser"}</H2>
<Prose>The network is an ordinary transformer, the one of the <a href={clm('#7-build-the-complete-causal-decoder')}>causal language modeling lesson</a>, with one thing removed: the causal mask on attention. Every position may look at every other. One file holds the network, the corruption, the loss, both ways of measuring likelihood and the samplers. With <Id>{"causal=True"}</Id> the same class is the next-token model, with exactly the same number of parameters, because the id that means MASK for one model is the start symbol for the other.</Prose>
<Program file="d3_core.py" />
<Prose>Read <Id>{"masked_loss"}</Id> first. It is one line of the integral: draw a mask rate <M>{"m"}</M> uniformly for each sentence, hide each word with that probability, and add up the cross-entropy of the hidden words divided by <M>{"m"}</M>. The rates of one batch are spread evenly over 0 to 1 from a common random offset, MDLM’s low-discrepancy sampling, so that no batch happens to contain only easy sentences. The scores have no entry for MASK, so the model cannot predict it, and there is no step number among the inputs. In <Id>{"masked_bound_bits"}</Id> the integral over <M>{"m"}</M> is already done and the sum over <M>{"k"}</M> is taken, which has less noise.</Prose>
<Prose>Four networks of the same size are trained on the toy language for the same number of steps, three seeds each: next token; masked with the weight <M>{"1/m"}</M>; masked without a weight; and one that always hides 15% of the words, the share that BERT scores.</Prose>
<Program file="train_toy.py" />
<Output file="train-toy-output.txt">{`entropy of the language: 7.9826 bits per sentence
every network: 102,543 parameters, 3000 steps of 128 sentences

objective               seed   bound (bits)   exact (bits)   rules kept
next token                 0              —         7.9899       0.9954
next token                 1              —         7.9903       0.9952
next token                 2              —         7.9900       0.9954
masked, weight 1/rate      0         8.0157         8.0071       0.9861
masked, weight 1/rate      1         8.0202         8.0068       0.9869
masked, weight 1/rate      2         8.0115         8.0039       0.9876
masked, no weight          0         8.0038         8.0002       0.9890
masked, no weight          1         8.0042         8.0002       0.9889
masked, no weight          2         8.0067         8.0018       0.9884
always 15% hidden          0         8.0146         8.0051       0.9896
always 15% hidden          1         8.0329         8.0141       0.9878
always 15% hidden          2         8.0232         8.0116       0.9865

mean bits per hidden word, by number of hidden words (seed 0)
objective                     k=1      k=2      k=3      k=4      k=5      k=6      k=7
masked, weight 1/rate      0.7165   0.8073   0.9293   1.0826   1.2671   1.4830   1.7299
masked, no weight          0.7144   0.8054   0.9274   1.0806   1.2653   1.4815   1.7293
always 15% hidden          0.7127   0.8045   0.9276   1.0821   1.2683   1.4857   1.7337`}</Output>
<Prose>Compare the bound column first; it can be computed for any denoiser, however it was trained. The weighted networks reach 8.012 to 8.020 bits against the 7.983 no model can beat. The networks trained <em>without</em> the weight reach 8.004 to 8.007, slightly better in all three seeds, and the 15% networks 8.015 to 8.033, not far behind. So the weight is not what makes a good network here. All these losses have the same best denoiser, and dividing by a small <M>{"m"}</M> adds noise to the gradient. What the weight does is turn the loss <em>value</em> into a bound on the likelihood, so that it can be compared with other models.</Prose>
<Prose>That BERT’s rate of 15% does so well should be read with care. The last table splits the bound by the number of hidden words. The 15% network saw a sentence with all seven words hidden about once in 600,000 examples, and yet pays only 1.7337 bits per word there, against 1.7286 for the best possible. Seven words, each slot with its own small vocabulary, are easy to extrapolate. Nothing in its loss asks for that, and with long text the gap from a few hidden tokens to nearly all of them is far wider. BERT is not a language model with a sampler missing; it was never scored on the first word of an empty page.</Prose>
<Prose>Now sample from the weighted network of seed 0, and from the best possible denoiser, with 7 to 1 calls and both ways of choosing words. Besides the share of sentences that keep the rules, the program reports how far the distribution of the samples is from the language: half the sum of absolute differences over all sentences, from 0 for identical to 1 for no overlap.</Prose>
<Program file="samplers.py" />
<Output file="samplers-output.txt">{`20,000 sentences per row; a sample of that size drawn from the language itself is at distance 0.050 (5% to 95%: 0.047 to 0.054)

denoiser   order       calls   rules kept   number-noun  number-verb  same animal   distance   sentences seen
ideal      random         7        1.000         0.000        0.000        0.000      0.050              430
ideal      random         4        0.774         0.182        0.124        0.089      0.242              431
ideal      random         3        0.623         0.310        0.212        0.154      0.390              430
ideal      random         2        0.431         0.465        0.312        0.227      0.577              432
ideal      random         1        0.086         0.749        0.500        0.341      0.915              406
ideal      confident      7        1.000         0.000        0.000        0.000      0.642              212
ideal      confident      4        0.980         0.000        0.000        0.020      0.445              369
ideal      confident      3        0.932         0.016        0.019        0.056      0.388              344
ideal      confident      2        0.597         0.131        0.135        0.301      0.447              393
ideal      confident      1        0.086         0.749        0.500        0.341      0.915              406
trained    random         7        0.984         0.002        0.001        0.006      0.061              429
trained    random         4        0.763         0.126        0.065        0.049      0.256              431
trained    random         3        0.615         0.218        0.125        0.078      0.398              432
trained    random         2        0.428         0.357        0.205        0.128      0.580              432
trained    random         1        0.086         0.746        0.498        0.340      0.915              397
trained    confident      7        0.998         0.000        0.000        0.000      0.601              229
trained    confident      4        0.970         0.001        0.000        0.029      0.450              347
trained    confident      3        0.919         0.006        0.017        0.061      0.416              348
trained    confident      2        0.584         0.052        0.145        0.283      0.462              378
trained    confident      1        0.086         0.746        0.498        0.340      0.915              397

one run of the trained network, 3 calls, confident words first
  call 1: one ____ ____ ____ one old ____
  call 2: one small cat ____ one old ____
  call 3: one small cat sees one old dog

prompt with a gap in the middle: the last word is given
  ____ ____ ____ ____ ____ ____ cats
  one small bird sees two small cats
  two small cats hear two old cats
  two red birds hear two small cats
  rules kept in 0.987 of 20,000 completions`}</Output>
<Prose>The trained network behaves like the ideal one: 98% correct with 7 calls, about 76% with 4, 43% with 2. Its mistakes with few calls come from the sampler, not from the network. (Four calls with fixed counts keep the rules more often than the four random-sized steps of the ancestral chain, 77% against 66%, because no call has to write more than two words.)</Prose>
<Prose>The confident rows hold a warning. With 4 calls the best denoiser keeps the rules 98% of the time, against 77% for random slots. But look at the distance. With 7 calls random slots give 0.050, exactly what 20,000 genuine sentences give, while confident slots give 0.642 and produce only 212 of the 432 sentences. Every sentence is correct and the language is wrong: words are drawn first and the most probable draw is kept, so common words are written more often than their share, call after call. Confident commits buy correct sentences with variety. That can be a good bargain when one good answer is wanted; it is not sampling from the model whose likelihood was measured.</Prose>
<FlowCheck answer={<>It shows that the sampler keeps the rules, not that it samples the language. A sampler that always wrote the same correct sentence would also score 100%. Ask for a measure of the distribution, such as the distance above against its value for genuine samples, or at least the number of different outputs.</>}>A report says: “Our confident sampler keeps every rule with 7 calls, so nothing is lost.” What is missing?</FlowCheck>

<H2>{"7. Compare it fairly with next-token prediction"}</H2>
<Prose>Which model has learned the language better? The two kinds do not report the same quantity. A next-token model multiplies its seven conditional probabilities and gets <M>{"p(x)"}</M> itself: an <strong>exact</strong> likelihood. A masked model reports an <strong>upper bound</strong> on the bits. Its exact likelihood also exists: with one word per call in a random order,</Prose>
<Equation>{"\\begin{aligned}p_\\theta(x)=\\frac1{L!}\\sum_{\\text{orders}}\\ \\prod_{i=1}^{L}p_\\theta(i\\text{th word}\\mid\\text{earlier ones}),\\end{aligned}"}</Equation>
<Prose>an average over all orders of writing the sentence, where the <M>{"i"}</M>th word is the <M>{"i"}</M>th to be written and the earlier ones are those already there. The bound averages the logarithms of those products instead of the products, and by Jensen’s inequality that can only give more bits. The two agree when every order gives the same product, as it does for a perfect denoiser. For seven words the average over 5,040 orders can be computed exactly, by working through the 128 sets of hidden words; for 64 characters it cannot.</Prose>
<LikelihoodFigure />
<Prose>The drawing shows bits above the entropy, one mark per training seed; round marks are exact, square marks are bounds. The next-token networks are 0.007 to 0.008 bits above the entropy. The weighted masked networks are 0.021 to 0.025 above it exactly, and their bounds say 0.029 to 0.038. So the bound overstates their distance by a third to a half here, and comparing the bound with the next-token number would make the masked model look worse than it is. It is still behind, in every seed: in this experiment the next-token network learned the language better with the same parameters and training steps. That is plausible, since it has to learn one order of writing and the masked network all 5,040, but it is one small language, not a law.</Prose>
<Prose>The rules for a fair comparison follow. Say for each number whether it is exact or a bound. If a bound is <em>below</em> another model’s exact value, the masked model has won. If it is above, nothing is decided until the bound is tightened. Two bounds do not rank two models, unless you know both are equally loose. And give both models the same data, the same tokens and the same parameters.</Prose>

<H2>{"8. Real text: characters from three novels"}</H2>
<Prose>The toy language hides two difficulties of real text: long sequences and too little data. So take passages from three novels, <em>Alice’s Adventures in Wonderland</em>, <em>The Time Machine</em> and <em>Great Expectations</em>, reduced to 27 characters, the letters a to z and the space. The training part has 77,788 characters, which is very little. Both models work on windows of 64 characters with networks of the same size, and the paragraphs used for testing are used for nothing else. Three things differ from the toy run. Attention gets a learned score for each distance between two positions, since letters depend mostly on their neighbours. For each model the training step with the best score on separate tuning text is kept, because with so little text a network starts to memorise. And the masked model is also trained for three times as many steps.</Prose>
<Program file="text_models.py" />
<Output file="text-models-output.txt">{`training text 77,788 characters; test 225 windows of 64; every network 348,687 parameters

counting, 0 characters of context: 4.067 bits per character, exact
counting, 2 characters of context: 2.760 bits per character, exact
counting, 4 characters of context: 2.378 bits per character, exact

model        seed   step chosen   bits per character on the test windows
next            0          1000   2.391 (exact)
masked          0          6000   2.753 (upper bound)
masked-long     0         18000   2.522 (upper bound)
  masked minus next, window by window: 0.362 ± 0.015 (standard error)
  masked-long minus next, window by window: 0.131 ± 0.011 (standard error)
next            1          1000   2.388 (exact)
masked          1          6000   2.760 (upper bound)
  masked minus next, window by window: 0.371 ± 0.015 (standard error)

the last bound with other random hidden sets: 2.761`}</Output>
<Prose>With equal training steps the next-token model costs 2.39 bits per character, exactly. The masked model is only known to cost at most 2.75 or 2.76, so what can be guaranteed for it is 0.36 to 0.37 bits higher; by the rules of section 7 this does not yet say which model is better. The two are also not equally finished. The next-token model is best at the first check, after 1,000 steps, and then overfits; the masked model still has its best score at the last step. Every window gives it a different puzzle each time, so it learns more slowly and memorises less. With 18,000 steps its bound falls to 2.52, and its distance from the exact value from 0.36 to 0.13 bits. (That longer run has one seed; between two seeds the shorter runs differ by 0.007.) The remaining distance is larger than the measuring error of 0.011, but how much of it is a real difference and how much is the looseness of the bound is unknown here. And keep both in proportion: simply counting which letter follows each group of four gives 2.378. The next-token networks do not beat that table on this little text, and the masked bounds do not show that the masked ones do.</Prose>
<Prose>Likelihood is one question, and what the samples look like with a limited number of calls is another. The lab shows windows written by the longer-trained masked model.</Prose>
<TextLab />
<Prose>Amber characters were written in the last call, violet ones earlier. Compare 64 random calls with 4: with 4, sixteen letters are drawn at once, and neighbouring letters that never saw each other make strings that are not words. Then switch to “most confident” with 64 calls. Almost every word is a real one, and it is nearly always the same few words. The program puts numbers on this, over 400 samples per row, with a next-token model and genuine held-out text for comparison.</Prose>
<Program file="text_samples.py" />
<Output file="text-samples-output.txt">{`source                           calls   known words   distinct words   word length
held-out text (225 windows)          0          0.767            0.337          4.14
next token, seed 0                  64          0.612            0.329          3.95
next token, seed 1                  64          0.635            0.314          3.89
next token, seed 2                  64          0.633            0.322          3.89
masked, random, seed 0              64          0.432            0.457          4.03
masked, random, seed 1              64          0.414            0.463          4.06
masked, random, seed 2              64          0.418            0.466          4.02
masked, random, seed 0              32          0.380            0.494          4.11
masked, random, seed 0              16          0.363            0.514          4.10
masked, random, seed 1              16          0.360            0.510          4.10
masked, random, seed 2              16          0.358            0.517          4.12
masked, random, seed 0               8          0.304            0.563          4.21
masked, random, seed 0               4          0.203            0.634          4.36
masked, random, seed 0               1          0.026            0.687          4.73
masked, confident, seed 0           64          0.963            0.043          3.26
masked, confident, seed 0           32          0.891            0.086          3.24
masked, confident, seed 0           16          0.815            0.131          3.20
masked, confident, seed 0            8          0.706            0.175          2.98
masked, confident, seed 0            4          0.501            0.285          2.85
masked, confident, seed 0            1          0.026            0.687          4.73

the same prompt for both, three samples each
  next token, 45 calls: the time traveller the church a time alices he time to first uod
  next token, 45 calls: the time traveller the led rame thump mine the a jublash lor aga
  next token, 45 calls: the time traveller i caller upstay the pactively she hare were a
  masked, 45 calls:     the time traveller woll whicht said press oax to them itahedward
  masked, 45 calls:     the time traveller agglargethe and tensimed agaone final agrehin
  masked, 45 calls:     the time traveller get regarains tim a burizes i awn him must ho

an 8-character gap in each of the 225 held-out windows, bits per hidden character
  next token, left side only (exact)   2.345
  masked, left side only (bound)       2.491
  masked, both sides (bound)           2.178
  next token minus masked with both sides: 0.167 ± 0.037
  gap:    and a fan quick now and alic________ much frightened that she ra
  filled: and a fan quick now and alice shomed much frightened that she ra
  text:   and a fan quick now and alice was so much frightened that she ra
  gap:    d put these in my pocket the________ed again to see what i could
  filled: d put these in my pocket the surve led again to see what i could
  text:   d put these in my pocket then i turned again to see what i could
  gap:    m as he gradually settled do________the pie i made bold to say i
  filled: m as he gradually settled downtowas the pie i made bold to say i
  text:   m as he gradually settled down upon the pie i made bold to say i`}</Output>
<Prose><strong>Calls.</strong> “Known words” is the share of letters that stand in words of the training text. It is 77% for genuine held-out text, since authors keep using new words, so 77% and not 100% is the mark to aim for. The next-token model reaches 61 to 64%. The masked model with one character per call, so just as many calls, reaches only 41 to 43%; it reaches 36% with 16 calls, 20% with 4 and 3% with 1. Each model here is one trained network. Where three sampling seeds were run they differ by about 0.02 at most, so the fall is not sampling noise. Confident commits reach 96% with 64 calls, far <em>above</em> genuine text, and that is the alarm: only 4% of their words are distinct, against 34% in the novels. (This share falls as text gets longer, and there are 400 samples but 225 held-out windows. That is not the reason: the next-token rows also have 400 samples, and stand at 31 to 33%.)</Prose>
<Prose><strong>The same prompt.</strong> Both models continue “the time traveller”, with 45 calls each. Both write letter strings that sound like English; after only 78,000 characters of training, both still invent many of their words.</Prose>
<Prose><strong>A gap in the middle.</strong> Here the masked model has something the other lacks. Hide 8 characters in the middle of each held-out window, and use the masked network with three times the training, as in the samples above. The next-token model can use only the text on the left, and pays 2.345 bits per hidden character. The masked model, shown the left side alone, needs at most 2.491. Shown both sides, it needs at most 2.178, and this time the comparison is safe: an upper bound <em>below</em> an exact value settles the matter, by at least 0.167 ± 0.037 bits. No retraining was needed, because a gap is simply one more pattern of masks. The fillings below the numbers are still poor text.</Prose>
<FlowCheck answer={<>Because a bound can only be too high. The masked model’s true cost is at most 2.178, so it is certainly below 2.345. With the left side alone the bound is 2.491, above 2.345, and its true cost could lie on either side.</>}>Why does the gap experiment prove that the masked model wins with both sides visible, but not that it loses with the left side alone?</FlowCheck>

<H2>{"9. LLaDA: a masked language model that answers prompts"}</H2>
<Prose>Everything so far scales. <strong>LLaDA</strong> (Nie and colleagues, 2025) is a transformer of 8 billion parameters without a causal mask, trained from scratch on 2.3 trillion tokens with the loss of section 4: draw <M>{"t"}</M> uniformly from 0 to 1, hide each token with probability <M>{"t"}</M>, and weight the cross-entropy by <M>{"1/t"}</M>. What makes it a language model that can be asked something is small:</Prose>
<ul>
<li><strong>Prompting.</strong> Put the prompt in front, visible, followed by as many masks as the answer may have tokens. Fill the masks. The prompt is never corrupted; it is simply text that is already there. A prompt can equally sit at the end or on both sides of the gap.</li>
<li><strong>Instruction tuning.</strong> Train on pairs of prompt and response and hide tokens only in the response. The loss is the same.</li>
<li><strong>Length.</strong> The number of masks is chosen before writing. Short responses are padded with an end-of-sequence token during tuning, so the model learns to fill the unused end with it, and whatever follows the first one is dropped.</li>
<li><strong>Which tokens to commit.</strong> Its default is the confident rule: predict every hidden token, keep the most confident ones, and mask the others again. In the paper’s ablation on the arithmetic word problems of GSM8K this scored 70.0% against 21.3% for committing random positions.</li>
</ul>
<Prose>In this procedure the words “mask the others again” do not mean that a written token can change: only guesses that were not committed are thrown away. The sampler of section 5 does the same.</Prose>
<Prose><strong>How many network calls?</strong> The released sampler defaults to an answer of 128 tokens and 128 steps, so one token per step; asking for fewer steps commits more per step. It can also split the answer into blocks, finished from left to right. To compare with left-to-right generation, count not only the calls but what each computes.</Prose>
<CallsFigure />
<Prose>Rows are calls, columns are positions: four of prompt and eight of answer. Filled cells are positions the call has to compute, and white frames mark the tokens it writes. A next-token model with a <a href={kvcache}>key-value cache</a> reads the prompt once and afterwards computes one position per call: 8 calls and 11 positions. The masked model writes the same eight tokens in 4 calls, but each call computes all twelve positions, 48 in all, because a newly written word can change what every other position should say. The blocks change the order of writing, not the amount of work: the later masks are still in the input.</Prose>
<Prose>Which is faster depends on the hardware. A processor that computes twelve positions as quickly as one is limited by the number of calls, and the masked model wins; one that is already busy is limited by the positions, and it loses. LLaDA’s authors say of their first release that it is slower than a next-token model, for three reasons: a fixed answer length, no cache, and best quality when the steps equal the length. Two repairs are active research. <strong>Block diffusion</strong> (Arriola and colleagues, 2025) masks only the current block and lets it attend to finished text, so that the finished part can be cached, as in a next-token model. <strong>Fast-dLLM</strong> (Wu and colleagues, 2025) reuses stored values from call to call although they are slightly out of date, an approximate cache, and commits only words above a confidence threshold. The <a href={speculative}>speculative decoding lesson</a> attacks the same bottleneck from the other side, for next-token models.</Prose>
<Prose>Quality, from the paper’s own tables: against LLaMA 3 8B, both as base models, LLaDA 8B scores 65.9 to 65.4 on MMLU, 70.3 to 48.7 on GSM8K, and 49.7 to 62.1 on BBH. On completing Chinese poems backwards, where a left-to-right model must work against its training order, LLaDA scores 45.6% and GPT-4o 34.3%; forwards it is 51.8% and 82.7%. These figures are from the paper’s version of October 2025 and concern two models with different training data, so they show that masked diffusion can train a capable language model, not that either way of writing is better. Later releases of the same group are LLaDA 2.0 (December 2025; mixture-of-experts models of up to 100 billion parameters, converted from next-token models instead of trained from scratch) and LLaDA 2.1 (February 2026), whose sampler can edit tokens already written. The report on 2.1 leads with speed.</Prose>
<FlowCheck answer={<>To the masked model it is one more visible stretch: put it at the end, with masks between it and the prompt, and unmask. A next-token model writes left to right and cannot see the required ending until it gets there. It needs an outside method: sampling many answers and keeping those that end correctly, or training that moves the ending into the prompt.</>}>An answer has to end with a given sentence. How would you ask each kind of model for that?</FlowCheck>

<H2>{"10. The same loss in a library"}</H2>
<Prose>No special architecture is needed: any masked language model without a causal mask will do. The program builds a small, randomly initialised <Id>{"BertForMaskedLM"}</Id> from Hugging Face transformers, compares its built-in loss with the lesson’s, and trains it as a masked-diffusion model. Nothing is downloaded.</Prose>
<Program file="library_bridge.py" />
<Output file="library-bridge-output.txt">{`transformers 5.5.4, 105,936 parameters

input:  ____ ____ ____ ____ ____ ____ dog
labels: [0, 2, 5, 11, 0, 2, -100]
library loss, mean over the 6 hidden words, all 16 scores: 2.850538
the same without the MASK score:                         2.800236
masked_loss of the lesson:                               4.000336
mean x hidden / (rate x length):                         4.000336

after 1,500 steps: bound 8.33 ± 0.03 bits per sentence (entropy 7.98)
5,000 samples, one word per call: rules kept in 0.902
first sample: one small cat sees two old birds`}</Output>
<Prose>Three things make a library model fit. Labels of −100 are not scored, so only hidden words count, as in BERT training. The library averages over the hidden words of a batch; the bound needs their <em>sum</em> divided by the rate, and the last two lines of the first block show the factor that converts one into the other. And the library gives MASK a score like any other id, so it is cut off before the softmax; otherwise the model spends probability on a symbol that never occurs in a sentence. This network was trained for half as many steps as those of section 6 and its bound, 8.33 bits, is worse. Turning a large pretrained masked model into a diffusion model takes further training at all mask rates.</Prose>

<H2>{"11. Deeper: uniform corruption, revising words, and what the papers measured"}</H2>
<Prose><strong>Uniform against absorbing, trained.</strong> Section 1 argued that MASK makes the task easier because the damage is marked. The next program trains the same network with both corruptions, using the D3PM bound of section 4 as the loss: the full KL divergence between posteriors, with 16 steps and the same keep-probabilities <M>{"1-t/16"}</M>. For the uniform chain the network is told the step, since it cannot count the damage.</Prose>
<Program file="uniform_or_mask.py" />
<Output file="uniform-or-mask-output.txt">{`T = 16 steps, entropy 7.983 bits per sentence

corruption   denoiser          bound (bits)          word changes per sentence   rules kept
uniform      ideal               8.247 (± 0.027)                        22.26        0.975
uniform      trained, seed 0     8.351 (± 0.027)                        22.39        0.964
uniform      trained, seed 1     8.367 (± 0.027)                        22.36        0.964
uniform      trained, seed 2     8.355 (± 0.026)                        22.37        0.965
absorbing    ideal               8.179 (± 0.019)                         7.00        0.902
absorbing    trained, seed 0     8.196 (± 0.019)                         7.00        0.897
absorbing    trained, seed 1     8.206 (± 0.019)                         7.00        0.896
absorbing    trained, seed 2     8.202 (± 0.019)                         7.00        0.897`}</Output>
<Prose>The two “ideal” rows use the best possible denoiser, so they compare the corruptions alone. Their bounds are 8.25 bits for uniform and 8.18 for absorbing, a small difference measured with an error of about 0.03 (the exact absorbing value is 8.2077, the 16-step row of section 4). The trained networks differ more: 8.35 to 8.37 for uniform, 8.20 to 8.21 for absorbing, in every seed. Given the same training, the network gets closer to its ideal when the damage is marked.</Prose>
<Prose>Now read the last column. With 16 steps the uniform chain keeps the rules in 96% of its samples and the absorbing chain in 90%, although its bound is worse. The column of word changes says how: 22 changes per sentence against exactly 7. A uniform sample is rewritten again and again, so a clash made at one step can be repaired at a later one, while a word that replaced a mask is final. A better likelihood bound does not have to mean better samples at a small number of steps.</Prose>
<Prose><strong>What the papers report on real text.</strong> On text8, a benchmark of English in 27 characters, D3PM reports at most 1.45 bits per character for absorbing and 1.61 for uniform corruption with 1,000 steps, against an exact 1.23 for a next-token transformer in the same table; with 20 steps the bounds are 1.56 and 1.79. So the reported bounds come in the same order as those above, absorbing below uniform. Two upper bounds do not prove that the likelihoods do. On the One Billion Word benchmark MDLM’s bound is a perplexity of at most 27.04, against 22.32 exactly for the next-token model in its table; with ten times as many training tokens it is 23.00 against 20.86. The same table quotes at most 76.90 for D3PM from other work, but that is no verdict on the method: the MDLM authors’ own version, which they call mathematically equivalent to D3PM, reaches at most 28.51, and they name better training recipes as the largest contribution. Each “at most” marks a bound, so part of each gap to the next-token model may be looseness and not worse probabilities.</Prose>
<Prose><strong>The same model under other names.</strong> D3PM already noted that BERT is close to a one-step masked diffusion, and that a next-token model is a masked diffusion with a fixed instead of a random order. Ou and colleagues proved that the continuous-time masked model is equivalent to an <strong>any-order autoregressive model</strong>: the sum over <M>{"k"}</M> in section 4 is exactly that model’s loss (Hoogeboom and colleagues, 2021).</Prose>
<Prose><strong>Revising words.</strong> Masked diffusion never changes a visible word, so an early mistake stays. Samplers that hide some finished words again, and models that also train on wrong visible words, both give that up: they no longer sample the chain whose bound was trained, and are judged by their samples. Uniform corruption has revision built in, as the column of word changes shows.</Prose>
<Prose><strong>Guidance.</strong> The <a href={cfg('#4-one-network-two-models')}>classifier-free guidance lesson</a> carries over: compute the scores once with the prompt and once with the prompt masked, and extrapolate. LLaDA’s sampler offers it, at two network evaluations per step.</Prose>
<Prose><strong>A numerical trap.</strong> Drawing a token by adding Gumbel noise to the scores needs enough digits. Zheng and colleagues showed that 32-bit noise cuts off rare tokens, which made published samplers look better on one metric while their text lost variety. The LLaDA code draws its noise in 64 bits, and <Id>{"unmask"}</Id> above converts its probabilities to 64 bits before drawing.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"12. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Two steps and one step back — core"}</H3>
<Prose>A vocabulary has four words, a, b, c and d. The two steps have keep-probabilities 0.9 and 0.5. (a) For uniform corruption, find the probability that a reads a after both steps, first by multiplying matrices and then by the shortcut. (b) The original word is a and after two steps it reads b. What was it after one step? (c) Answer (b) for absorbing corruption when the word is MASK after two steps.</Prose>
<details><summary>Hint</summary><Prose>A diagonal entry is <M>{"\\alpha+(1-\\alpha)/4"}</M>, any other <M>{"(1-\\alpha)/4"}</M>. For (b), multiply the row of a in <M>{"Q_1"}</M> by the column of b in <M>{"Q_2"}</M>, and check the sum against <M>{"\\bar Q_2[a,b]"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>Step 1 has 0.925 on the diagonal and 0.025 elsewhere, step 2 has 0.625 and 0.125. (a) <M>{"0.925\\times0.625+3\\times0.025\\times0.125=0.5781+0.0094=0.5875"}</M>; the shortcut gives <M>{"0.45+0.55/4=0.5875"}</M>. (b) The products are <M>{"0.925\\times0.125=0.115625"}</M> through a, <M>{"0.025\\times0.625=0.015625"}</M> through b, and <M>{"0.025\\times0.125=0.003125"}</M> through each of c and d. They add up to 0.1375, which is <M>{"0.55/4"}</M>, so the shares are 0.841, 0.114, 0.023 and 0.023. (c) Still a, then masked: <M>{"0.9\\times0.5=0.45"}</M>; masked at once: 0.1. The shares are 0.818 and 0.182. Check with <M>{"r_2=(0.55-0.1)/0.55=0.818"}</M>. A common slip in (b) is to use the row of b instead of its column; here <M>{"Q_2"}</M> is symmetric and the slip is invisible, but for the absorbing matrix it gives nonsense.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. What a schedule does to the sampler — core"}</H3>
<Prose>A sampler has three steps over 24 hidden tokens. Schedule A has mask rates <M>{"m_1,m_2,m_3=\\tfrac13,\\tfrac23,1"}</M>; schedule B follows <M>{"m_t=\\sin^2(\\pi t/6)"}</M>. For each, find the reveal probabilities <M>{"r_t"}</M> and the expected number of tokens revealed at each step, in the order the sampler takes them. Which schedule would you expect to break fewer dependencies in the first call, and what does it pay for that?</Prose>
<details><summary>Hint</summary><Prose>The sampler goes from <M>{"t=3"}</M> down to <M>{"t=1"}</M>. The expected number still hidden after step <M>{"t"}</M> is <M>{"24\\,m_{t-1}"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>A: <M>{"r_3=\\tfrac13,\\ r_2=\\tfrac12,\\ r_1=1"}</M>, and 8 tokens are revealed at each step. B: <M>{"m=0.25,\\,0.75,\\,1"}</M>, so <M>{"r_3=0.25"}</M>, <M>{"r_2=0.5/0.75=\\tfrac23"}</M>, <M>{"r_1=1"}</M>, and the expected numbers are 6, 12 and 6. B commits fewer tokens in the first call, when nothing is visible and the predictions say least about how words go together; it pays by committing 12 in the middle call. Which of the two effects wins depends on the data and on the number of steps. For the toy language with 8 steps the output of section 4 favours evenly rising rates.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. From measured cross-entropies to three bounds — core"}</H3>
<Prose>For sequences of three tokens a denoiser’s mean cross-entropy per hidden token is 0.5 bits with one hidden, 0.9 with two and 1.6 with all three. Compute the bound for one token per call (the integral), for a chain with <M>{"T=2"}</M> and mask rates 0.5 and 1, and for <M>{"T=1"}</M>. Why do they come in this order?</Prose>
<details><summary>Hint</summary><Prose>For the chain, first find the expected total cross-entropy at rate 0.5: one hidden token has probability 3/8, two 3/8, three 1/8. Then use the weights <M>{"(m_t-m_{t-1})/m_t"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The integral is the sum, <M>{"0.5+0.9+1.6=3.0"}</M> bits. At rate 0.5 the expected total is <M>{"\\tfrac38(0.5)+\\tfrac38(1.8)+\\tfrac18(4.8)=1.4625"}</M>; at rate 1 it is 4.8. With <M>{"T=2"}</M> both weights are <M>{"r_1=1"}</M> and <M>{"r_2=0.5"}</M>, so the bound is <M>{"1.4625+2.4=3.8625"}</M>. With <M>{"T=1"}</M> it is 4.8. Fewer steps means more tokens predicted from fewer visible ones: with one step all three pay the price of an empty context. The denoiser is the same in all three; only the use made of it changes.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. City names in one call — core"}</H3>
<Prose>A language has three two-word sentences: “New York” with probability 0.5, “Los Angeles” 0.3 and “Las Vegas” 0.2. With the best denoiser, find (a) the share of real names when both words are committed in one call, (b) the bound in bits for one call and for two, and (c) what changes if the one call takes the most likely word in each slot instead of drawing. Would committing the more confident word first, one per call, beat a random order here?</Prose>
<details><summary>Hint</summary><Prose>Each word determines the other. In one call the two slots are drawn independently, each with the shares 0.5, 0.3 and 0.2.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The words match with probability <M>{"0.25+0.09+0.04=0.38"}</M>; the other 62% are mixtures such as “New Vegas”. (b) The entropy of the shares is 1.485 bits. One call pays it twice, 2.971 bits; two calls pay it once and then nothing, 1.485 bits, the entropy of the language. (c) The most likely words are “New” and “York”, so every sample is correct and every sample is the same: a sampler can always keep the rules by giving up variety, which is why the share of valid samples should be read beside a measure of diversity. With one word per call both orders are exact: the first word is a draw from the true shares, and the second is then determined. Confidence matters only when several words are committed together or when the denoiser is imperfect. One caution: when every slot’s word is drawn before the most confident is chosen, the order depends on the draw. With both drawn independently, a word of the 0.5 pair is among the two draws three times out of four, and it always wins, so “New York” is written 75% of the time instead of 50%. Every sample is a real name and the distribution is still wrong.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Read a table of likelihoods — core"}</H3>
<Prose>A report gives test bits per character: next-token model 1.30; masked model A ≤ 1.36 with 1,000 steps; masked model B ≤ 1.41 with 50 steps. It concludes: “The next-token model fits best, then A, then B.” Which parts follow? What would you ask for to settle the rest?</Prose>
<details><summary>Hint</summary><Prose>Write each entry as an interval for the true value. Then ask what else differs between A and B.</Prose></details>
<details><summary>Solution</summary><Prose>None of the three comparisons follows. A’s true value is somewhere at or below 1.36 and B’s at or below 1.41; either could be below 1.30, and B could be below A. What does follow is what the authors can guarantee: the next-token guarantee is the lowest, then A’s, then B’s. A and B also differ in steps: a chain of 50 steps has a looser bound with the same network, so B’s network may be as good as A’s. Ask for both bounds with the same number of steps, or the integral for both; for the standard error over test windows and over training seeds; and for a tighter estimate of the exact value, for example averaging the probabilities of a sentence over many random orders before taking the logarithm, which can only lower the bound on average as orders are added. If samples are the goal, compare samples at equal network calls as well: a likelihood does not settle that.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Count the work — core"}</H3>
<Prose>A prompt has 200 tokens and room is left for an answer of 512. Compare a next-token model with a cache, LLaDA’s sampler with 128 steps in one block, the same with classifier-free guidance, and 8 blocks of 64 tokens with 32 steps each. Give network evaluations, positions computed, and tokens committed per step. The answer turns out to be 40 tokens long. What changes?</Prose>
<details><summary>Hint</summary><Prose>Without a cache every evaluation computes all 712 positions, whatever block is being filled.</Prose></details>
<details><summary>Solution</summary><Prose>Next token: 512 evaluations and <M>{"200+511=711"}</M> positions, one token each. One block: 128 evaluations, <M>{"128\\times712=91{,}136"}</M> positions, 4 tokens per step. With guidance: 256 evaluations and 182,272 positions, still 4 tokens per step. Blocks: <M>{"8\\times32=256"}</M> evaluations, 182,272 positions, 2 tokens per step. If the answer is 40 tokens long, the next-token model stops at the end-of-sequence token, after 41 evaluations and <M>{"200+40=240"}</M> positions. The masked sampler in one block has already committed itself to 512 slots and all its evaluations, and fills most of them with the end token. With blocks a sampler could stop once a finished block contains the end token, after 32 evaluations here, if it checks. Positions are not seconds: a graphics processor may take almost the same time for 1 position as for 712.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. One line of averaging — deeper"}</H3>
<Prose>Two colleagues draw a mask rate uniformly from 0 to 1 for each sentence of <M>{"L"}</M> tokens and hide tokens at that rate, without the weight <M>{"1/m"}</M>. One averages the cross-entropy over the hidden tokens <em>within each sentence</em> and then averages the sentences. The other divides the total cross-entropy of the batch by the number of hidden tokens <em>in the batch</em>. One of the two has, up to a constant, the right weights. Which, and what does the other one emphasise?</Prose>
<details><summary>Hint</summary><Prose>With a uniform rate, how is the number of hidden tokens <M>{"k"}</M> distributed? Compute <M>{"\\int_0^1\\binom Lk m^k(1-m)^{L-k}dm"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The integral is <M>{"1/(L+1)"}</M> for every <M>{"k"}</M> from 0 to <M>{"L"}</M>: each number of hidden tokens is equally likely. The first colleague therefore minimises <M>{"\\frac1{L+1}\\sum_{k\\ge1}(\\text{mean cross-entropy with }k\\text{ hidden})"}</M>, which is the bound divided by <M>{"L+1"}</M> (sentences with nothing hidden count as zero). Hiding a uniformly chosen number of tokens and averaging within the sentence is a legitimate way to train and to estimate the bound. The second colleague’s total gives each sentence a say in proportion to its number of hidden tokens, so <M>{"k"}</M> hidden tokens are weighted by <M>{"k"}</M>: heavily masked sentences dominate and the last few words, where the context is rich, are neglected. For large batches this is the “no weight” row of section 6 up to a constant.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Build it for the city names — deeper"}</H3>
<Prose>For the language of practice 4, write absorbing corruption and the weighted loss from scratch, for a denoiser that is just a table of scores: one row for each of the possible corrupted sentences. Check the mask rate of each slot against a simulation, train the table, and report the bound and the share of real names for one and for two calls. Compare with your answers to practice 4.</Prose>
<details><summary>Hint</summary><Prose>With six words and MASK a corrupted sentence is one of <M>{"7\\times7=49"}</M> pairs, so the table has 49 rows, each with <M>{"2\\times6"}</M> scores. Index it with <M>{"7a+b"}</M>. Rates close to 0 give huge weights, so keep <M>{"m"}</M> above 0.01.</Prose></details>
<details><summary>Solution</summary><Prose>One way to do it:</Prose>
<CodeBlock language="python" filename="city_names.py">{`import torch
import torch.nn.functional as F

WORDS = ["New", "Los", "Las", "York", "Angeles", "Vegas"]
X, P, MASK = torch.tensor([[0, 3], [1, 4], [2, 5]]), torch.tensor([0.5, 0.3, 0.2]), 6
torch.set_num_threads(1)
torch.manual_seed(0)


def hide(x, m):
    hidden = torch.rand(x.shape) < m[:, None]
    return torch.where(hidden, MASK, x), hidden


for m in [0.2, 0.7]:
    x = X[torch.multinomial(P, 100_000, replacement=True)]
    print(f"rate {m}: masked share per slot", [round(v, 3) for v in hide(x, torch.full((len(x),), m))[1].float().mean(0).tolist()])

table = torch.zeros(49, 2, 6, requires_grad=True)
opt = torch.optim.Adam([table], lr=0.02)
for _ in range(3000):
    x = X[torch.multinomial(P, 512, replacement=True)]
    m = torch.rand(len(x)).clamp_min(0.01)
    noisy, hidden = hide(x, m)
    scores = table[7 * noisy[:, 0] + noisy[:, 1]]
    ce = F.cross_entropy(scores.transpose(1, 2), x, reduction="none")
    loss = (ce * hidden / m[:, None]).sum(1).mean()
    opt.zero_grad()
    loss.backward()
    opt.step()

logp = table.detach().log_softmax(-1) / torch.log(torch.tensor(2.0))
both = logp[48]                                          # both slots hidden
one_call = -(P * (both[0, X[:, 0]] + both[1, X[:, 1]])).sum()
first_hidden = logp[7 * MASK + X[:, 1], 0, X[:, 0]]      # the first word, given the second
second_hidden = logp[7 * X[:, 0] + MASK, 1, X[:, 1]]
two_calls = one_call / 2 - (P * (first_hidden + second_hidden)).sum() / 2
print(f"bound: one call {one_call:.3f} bits, two calls {two_calls:.3f} bits, entropy {-(P * P.log2()).sum():.3f}")
p = both.exp2()
print(f"real names: one call {(p[0, X[:, 0]] * p[1, X[:, 1]]).sum():.3f}, two calls "
      f"{(0.5 * p[0, X[:, 0]] * second_hidden.exp2() + 0.5 * p[1, X[:, 1]] * first_hidden.exp2()).sum():.3f}")`}</CodeBlock>
<Output file="city-names-output.txt">{`rate 0.2: masked share per slot [0.199, 0.202]
rate 0.7: masked share per slot [0.698, 0.699]
bound: one call 2.973 bits, two calls 1.488 bits, entropy 1.485
real names: one call 0.386, two calls 0.999`}</Output>
<Prose>The mask rates come out as set. The table reproduces practice 4 to within its training noise: about 2.97 bits and 38 to 39% real names for one call, 1.49 bits and nearly all for two. The gap between the bounds is one entropy, the price of drawing the second word without looking at the first.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2107.03006">Austin, Johnson, Ho, Tarlow and van den Berg, Structured Denoising Diffusion Models in Discrete State-Spaces</a> (D3PM). Section 3 is sections 2–4 here with row vectors and general matrices, including the ones this lesson only mentions. Read it first.</li>
<li><a href="https://arxiv.org/abs/2406.07524">Sahoo and colleagues, Simple and Effective Masked Diffusion Language Models</a> (MDLM). The derivation of the weighted cross-entropy and of its freedom from the schedule. The paper writes <M>{"\\alpha_t"}</M> for the probability that a token is still visible, <M>{"\\bar\\alpha_t"}</M> here.</li>
<li><a href="https://arxiv.org/abs/2502.09992">Nie and colleagues, Large Language Diffusion Models</a> (LLaDA). Readable after section 9; the appendix has the sampling algorithms in full.</li>
<li><a href="https://arxiv.org/abs/2406.03736">Ou and colleagues, Your Absorbing Discrete Diffusion Secretly Models the Conditional Distributions of Clean Data</a>. Why the network needs no step number, and the equivalence with any-order autoregressive models.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2107.03006">Austin and colleagues (2021)</a>: section 3 (transition matrices, posterior in equation 3, uniform and absorbing matrices in equations 6 and 7, prediction of <M>{"x_0"}</M>); appendix A.7 (<M>{"m_t=t/T"}</M> gives <M>{"\\beta_t=1/(T-t+1)"}</M>); section 4 (relation to BERT and to next-token models); table 1 (text8).</li>
<li><a href="https://arxiv.org/abs/2406.07524">Sahoo and colleagues (2024)</a>: equations 8–13 (posterior, parameterisation, discrete and continuous weights); section 3.4 (schedule); section 3.5.1 (low-discrepancy sampler); section 4.1 (ancestral sampling and skipped evaluations); One Billion Word results.</li>
<li><a href="https://arxiv.org/abs/2406.04329">Shi and colleagues (2024), Simplified and Generalized Masked Diffusion for Discrete Data</a>: the same objective, derived independently.</li>
<li><a href="https://arxiv.org/abs/2406.03736">Ou and colleagues (2024)</a>: theorem 1 (the conditional does not depend on time) and theorem 2 (equivalence with any-order autoregressive models when the last mask rate is 1).</li>
<li><a href="https://arxiv.org/abs/2110.02037">Hoogeboom and colleagues (2021), Autoregressive Diffusion Models</a>: the any-order objective.</li>
<li><a href="https://arxiv.org/abs/2502.09992">Nie and colleagues (2025)</a>: equations 3 and 4 (loss and bound), tuning on responses, algorithms 4 and 5 (random and low-confidence remasking), tables 1, 4 and 9. The defaults of the released sampler are in <a href="https://github.com/ML-GSAI/LLaDA/blob/main/generate.py"><code>generate.py</code></a> and the remarks on speed in the <a href="https://github.com/ML-GSAI/LLaDA">repository’s README</a>, both read in December 2026. This lesson did not run LLaDA.</li>
<li><a href="https://arxiv.org/abs/2512.15745">LLaDA2.0 (2025)</a> and <a href="https://arxiv.org/abs/2602.08676">LLaDA2.1 (2026)</a>: abstracts (sizes, conversion from next-token models, token editing).</li>
<li><a href="https://arxiv.org/abs/2202.04200">Chang and colleagues (2022), MaskGIT</a>: confidence-based parallel decoding for image tokens.</li>
<li><a href="https://arxiv.org/abs/2503.09573">Arriola and colleagues (2025), Block Diffusion</a>: block-wise masked diffusion with a cache.</li>
<li><a href="https://arxiv.org/abs/2505.22618">Wu and colleagues (2025), Fast-dLLM</a>: abstract (approximate cache, confidence threshold).</li>
<li><a href="https://arxiv.org/abs/2409.02908">Zheng and colleagues (2024), Masked Diffusion Models are Secretly Time-Agnostic Masked Models</a>: 32-bit Gumbel noise and its effect on entropy.</li>
<li><a href="https://huggingface.co/docs/transformers/model_doc/bert">Hugging Face transformers, <code>BertForMaskedLM</code></a>: labels of −100 are not scored.</li>
<li>Text: Project Gutenberg editions of <a href="https://www.gutenberg.org/ebooks/11">Alice’s Adventures in Wonderland</a>, <a href="https://www.gutenberg.org/ebooks/35">The Time Machine</a> and <a href="https://www.gutenberg.org/ebooks/1400">Great Expectations</a>, in the public domain in the United States.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now write a corruption step for tokens as a matrix, multiply two of them and use the shortcut to any step; compute the exact posterior of one step back for uniform and absorbing corruption; derive the masked-diffusion bound as a weighted cross-entropy, say which conditions it needs, and keep the weight of a finite chain apart from the <M>{"1/m"}</M> of the integral; train a denoiser and sample with random and confident commits; explain why words written in the same call can contradict each other; compare a bound with an exact likelihood without overclaiming; and count the network calls and positions of a masked and a next-token model for the same prompt.</Prose>
<Prose>Related lessons: <a href={graphs('#5-denoise-with-a-network-that-ignores-the-numbering')}>graph generative models</a> use the same corruption on molecules, where the order of the atoms must not matter. The <a href={vqvae}>VQ-VAE lesson</a> turns images into tokens, which MaskGIT-style models then fill in as here. The <a href={decoding('#4-temperature-changes-odds-not-rank')}>decoding strategies lesson</a> covers temperature and truncation, which apply to each unmasking draw. <strong>Autoregressive Image Models</strong> treats left-to-right generation of pixels and image tokens.</Prose></section>
</div> };
