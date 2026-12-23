import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { SplitFigure, FloorFigure, OrderFigure, GridFigure, HoldFigure, ChurnFigure, GuidanceFigure } from '../../components/lesson-labs/sampler-error-reading-flow/SeFigures.jsx';
import { PathFigure, SamplerLab, CouplingLab } from '../../components/lesson-labs/sampler-error-reading-flow/SeLabs.jsx';
import { Table } from '../../components/lesson-labs/sampler-error-reading-flow/SeShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/sampler-error/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const ddpm = (hash = '') => lesson('denoising-diffusion-probabilistic-models-ddpm', 'generative-models', hash);
const latent = (hash = '') => lesson('latent-diffusion-stable-diffusion', 'generative-models', hash);
const ddim = (hash = '') => lesson('diffusion-forward-reverse-processes-ddim-sampling', 'generative-models', hash);
const sde = (hash = '') => lesson('score-based-models-sdes', 'generative-models', hash);
const cm = (hash = '') => lesson('consistency-models-distillation', 'generative-models', hash);
const cfg = (hash = '') => lesson('classifier-free-guidance-cfg', 'generative-models', hash);
const flow = (hash = '') => lesson('rectified-flow-flow-matching', 'generative-models', hash);
const ode = (hash = '') => lesson('ordinary-differential-equations-linear-systems', 'math-foundations', hash);
const ito = (hash = '') => lesson('it-calculus-stochastic-differential-equations', 'math-foundations', hash);

export const sections = [["1-one-sample-three-errors", "1. One sample, three errors"], ["2-one-convention-and-how-to-convert", "2. One convention, and how to convert"], ["3-measuring-the-split", "3. Measuring the split"], ["4-the-order-of-a-solver-and-when-it-breaks", "4. The order of a solver, and when it breaks"], ["5-where-the-steps-go", "5. Where the steps go"], ["6-solvers-built-for-this-equation", "6. Solvers built for this equation"], ["7-samplers-that-add-noise", "7. Samplers that add noise"], ["8-guidance-makes-the-solver-s-job-harder", "8. Guidance makes the solver’s job harder"], ["9-the-same-solvers-in-a-library", "9. The same solvers in a library"], ["10-choosing-a-sampler-for-a-frozen-model", "10. Choosing a sampler for a frozen model"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Diffusion Sampler Error, Schedules & Numerical Solvers', readTime: '~100 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="se-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The DDIM lesson, especially section 7 (its step is an Euler step of a differential equation), and the numerical-step section of the ordinary differential equations lesson. The score-based models lesson helps with the random samplers, introduced in section 2 and used in section 7; the little that is needed from it is explained here.">Keep a trained diffusion model fixed and ask what the sampler adds to its mistakes. Measure the error of the starting noise, the model and the solver separately, derive the solvers used in practice, choose where their steps go, and pick a sampler and a step count you can defend.</LessonIntro>
<Prose opening="exploration">All drawings use one number per sample, drawn from two bumps for which the perfect denoiser is known, together with a small network trained on the same data. The labs run that network in your browser. Change a control and the drawing and the sentence under it update together.</Prose>
<Prose opening="route">First pass: sections 1–6, section 10 and practice 1–5. Sections 7 and 8 add random samplers and guidance, section 9 is the library route, and practice 6–9 go deeper.</Prose>

<Prose>You change the sampler of an image model from 50 steps to 20 and the pictures get worse. Or they get better, and you wonder whether the model improved. It did not: its weights never changed. A finished sample carries the mistakes of the network and the mistakes of the arithmetic that ran it, and looking at the sample does not tell you which is which.</Prose>

<H2>{"1. One sample, three errors"}</H2>
<Prose>Take one starting noise and a small trained denoiser, and run it with 15 Euler steps, the DDIM sampler. The result is 0.7846. The data have a value that belongs to this starting noise, 0.8197, so the sample is off by −0.0351. The drawing follows this one run.</Prose>
<PathFigure />
<Prose>Sampling starts at the largest noise level, 80, and works down to 0.002. The other axis shows the value divided by <M>{"\\sqrt{1+\\sigma^2}"}</M>, where <M>{"\\sigma"}</M> is the noise level. Without that square-root scaling the start, 42.1, would dwarf the finished sample; at low noise the division changes almost nothing. The dashed path takes very fine steps with the same network; the violet one takes 15, each decided by a single network call. The two part company below noise level 3 or so and end 0.041 apart.</Prose>
<Prose>That gap is one of three things that went wrong, and each can be undone on its own.</Prose>
<SplitFigure />
<Prose>Read the rows in order. The <strong>start error</strong> comes from beginning at pure noise, although the data blurred to the first noise level are not quite pure noise: −0.0006. The <strong>model error</strong> comes from using the network in place of the perfect denoiser, with steps so fine that the arithmetic no longer matters: +0.0064. The <strong>solver error</strong> comes from taking 15 steps instead of thousands with the same network: −0.0409. The three moves add up to the total.</Prose>
<Prose>The <a href={sde('#8-three-sources-of-error')}>score-based models lesson</a> named the same three sources and switched them off one at a time, comparing whole distributions. Here each sample keeps its own starting noise, so the errors can be subtracted sample by sample. Write <M>{"T"}</M> for the perfect result, <M>{"E"}</M> for the end point of the exact denoiser from the same start, <M>{"F"}</M> for the fine run of the network and <M>{"S"}</M> for the sample you get. Then</Prose>
<Equation>{"S-T=\\underbrace{(S-F)}_{\\text{solver}}+\\underbrace{(F-E)}_{\\text{model}}+\\underbrace{(E-T)}_{\\text{start}}."}</Equation>
<Prose>This is only adding and subtracting, so it holds for every sample. Averages of absolute values obey an inequality instead: the mean total error is at most the sum of the three mean errors. Signed errors can cancel, so a cruder solver sometimes lands closer to the truth by luck.</Prose>
<Prose>On a real model only the first bracket can be measured. <M>{"F"}</M> needs nothing but the network and patience, while <M>{"E"}</M> and <M>{"T"}</M> need the perfect denoiser. That is why this lesson uses data where it is known.</Prose>

<H2>{"2. One convention, and how to convert"}</H2>
<Prose>Papers and libraries write the same process with different clocks. This lesson uses the noise level itself, as the <a href={cm('#1-a-deterministic-sampler-is-a-function')}>consistency-models lesson</a> does. A clean value <M>{"x_0"}</M> with noise of size <M>{"\\sigma"}</M> is</Prose>
<Equation>{"x_\\sigma=x_0+\\sigma z,\\qquad z\\sim\\mathcal N(0,1)."}</Equation>
<Prose>The denoiser <M>{"D(x,\\sigma)"}</M> is the average clean value given the noisy one. Sampling starts at a large <M>{"\\sigma"}</M> and goes <strong>down</strong> to 0 along the probability-flow ODE</Prose>
<Equation>{"\\frac{dx}{d\\sigma}=\\frac{x-D(x,\\sigma)}{\\sigma}."}</Equation>
<Prose>The slope <M>{"(x-D)/\\sigma"}</M> is the predicted noise <M>{"\\hat\\varepsilon"}</M>. The <strong>score</strong>, <M>{"(D-x)/\\sigma^2"}</M>, is the slope of the logarithm of the density of the noisy values: it points to where they are more common. The <a href={ddpm('#8-the-noise-predictor-is-a-score')}>DDPM lesson</a> derives this link between a denoiser and a score. For models trained with a shrinking signal, <M>{"x_t=\\alpha_t x_0+\\sigma_t z"}</M>, divide by <M>{"\\alpha_t"}</M>.</Prose>
<Table caption="Other lessons’ clocks, converted to the noise level σ used here" headings={['Convention', 'σ here', 'x here', 'Direction of sampling']} rows={[
  ['DDPM and DDIM, step t', <M key="a">{"\\sqrt{(1-\\bar\\alpha_t)/\\bar\\alpha_t}"}</M>, <M key="b">{"x_t/\\sqrt{\\bar\\alpha_t}"}</M>, 't falls from T to 0'],
  ['Score-based, variance exploding', <M key="a">{"\\sigma(t)"}</M>, <M key="b">{"x_t"}</M>, 't falls from 1 to 0'],
  ['Score-based, variance preserving', <M key="a">{"\\sigma_t/\\alpha_t"}</M>, <M key="b">{"x_t/\\alpha_t"}</M>, 't falls from 1 to 0'],
  ['Flow matching, straight paths', <M key="a">{"(1-t)/t"}</M>, <M key="b">{"x_t/t"}</M>, 't rises from 0 to 1'],
  ['Log signal-to-noise, λ', <M key="a">{"e^{-\\lambda}"}</M>, <M key="b">{"x_t/\\alpha_t"}</M>, 'λ rises'],
]} />
<Prose>In the last row <M>{"\\lambda=\\log(\\alpha_t/\\sigma_t)=-\\log\\sigma"}</M>, half the logarithm of the signal-to-noise ratio. It turns out to be the most useful clock of all. Since <M>{"d\\sigma=-\\sigma\\,d\\lambda"}</M>, the ODE becomes</Prose>
<Equation>{"\\frac{dx}{d\\lambda}=D(x,\\sigma)-x."}</Equation>
<Prose>The noisy value is pulled towards the current guess, at a rate equal to its distance from it. Everything about solvers in section 6 comes from this line.</Prose>
<Prose><strong>Random samplers, signs included.</strong> Some samplers add fresh noise at every step while they remove more than they add. They follow a stochastic differential equation, or SDE: a differential equation with noise in each step. The noising process adds variance <M>{"\\sigma^2"}</M> with no drift. Going down from <M>{"\\sigma"}</M> to a slightly lower <M>{"\\sigma'"}</M> removes variance <M>{"\\delta=\\sigma^2-\\sigma'^2"}</M>. For small <M>{"\\delta"}</M>, with <M>{"s"}</M> for the score, the two samplers of the <a href={sde('#5-running-the-equation-backwards')}>score-based lesson</a> read</Prose>
<Equation>{"\\begin{aligned}\\text{ODE:}\\quad&x'=x+\\tfrac{\\delta}{2}\\,s\\\\ \\text{reverse SDE:}\\quad&x'=x+\\delta\\,s+\\sqrt{\\delta}\\,z\\end{aligned}"}</Equation>
<Prose>Both signs are plus because the step already points down in noise and the score points to where the noisy values are denser. The SDE step is the ODE step followed by <M>{"\\tfrac{\\delta}{2}s+\\sqrt\\delta z"}</M>. That extra part is a small <strong>Langevin move</strong>: a push up the density and a random kick that balance each other. Single values move, but in the limit of small steps the blurred distribution stays the same (the <a href={sde('#1-sampling-with-nothing-but-a-score')}>score-based lesson</a> samples with such moves alone). So both give the same distribution at every level, along quite different paths.</Prose>
<FlowCheck prompt="A flow-matching model is at time t = 0.25 with value 0.5. What are σ and x in this lesson’s convention?"><Prose><M>{"\\sigma=0.75/0.25=3"}</M> and <M>{"x=0.5/0.25=2"}</M>.</Prose></FlowCheck>

<H2>{"3. Measuring the split"}</H2>
<Prose>The data are the two bumps of the other diffusion lessons: 35% of the values near −1 and 65% near 0.8. Their blurred versions are mixtures of two normals at every noise level, so <M>{"D"}</M>, the quantiles and the exact ODE map have formulas. The <a href={ddim('#5-a-deterministic-map-from-noise-to-data')}>DDIM lesson</a> showed that in one dimension the ODE keeps order, so the start with 70% of the noise below it belongs to the data value with 70% of the data below it. That gives <M>{"T"}</M> and <M>{"E"}</M>. The frozen model is a network with two hidden layers of 48 units, trained on draws from the bumps only:</Prose>
<Program file="train_net.py" />
<Output file="train-net-output.txt">{`root-mean-square gap between the network and the exact denoiser, over data blurred to each level
network      sigma 0.02    sigma 0.1     sigma 0.3     sigma 1       sigma 5       sigma 40
silu-0       0.0009        0.0048        0.0256        0.0136        0.0126        0.0350
silu-1       0.0010        0.0036        0.0223        0.0102        0.0145        0.0322
silu-2       0.0017        0.0043        0.0280        0.0165        0.0130        0.0371
relu-0       0.0014        0.0030        0.0167        0.0106        0.0114        0.0183`}</Output>
<Prose>The networks are good but not perfect. The gap is largest in absolute terms at large noise, where the answer is nearly constant, and around <M>{"\\sigma=0.3"}</M>, where a noisy value must be assigned to a bump. Next come the grids and solvers used throughout the lesson. You can skim this file now; sections 5 and 6 explain each piece.</Prose>
<Program file="samplers.py" />
<Prose>To split the error, run the same 1,000 starts through the exact map, the network with 1,024 Heun steps, and the network with a cheap solver.</Prose>
<Program file="three_errors.py" />
<Output file="three-errors-output.txt">{`network   start    model    change in the reference when its steps double
silu-0    0.0018   0.0087   0.000003
silu-1    0.0018   0.0082   0.000003
silu-2    0.0018   0.0101   0.000003

silu-0, Karras grid, mean absolute gap
calls    Euler solver  total     2M solver  total
7        0.1844       0.1869    0.3293       0.3307
15       0.0821       0.0848    0.0561       0.0593
31       0.0370       0.0396    0.0085       0.0131
63       0.0176       0.0204    0.0019       0.0087
127      0.0086       0.0125    0.0005       0.0082
fine run, total 0.0081
largest start error of one sample: 0.788 at u = 0.3505
largest model error of one sample: 0.616 at u = 0.3505

one sample, u = 0.7005, Euler with 15 calls: few-step value 0.7846, truth 0.8197
  solver -0.0409   model +0.0064   start -0.0006   sum -0.0351`}</Output>
<Prose>First check the ruler. A fine run is still a numerical run, so its own error has to be small against everything it is compared with. Doubling its steps moves the end points by 0.000003 on average, more than a hundred times less than the smallest difference in the table that is read here. Now the split.</Prose>
<FloorFigure />
<Prose>Both axes are logarithmic. The two dashed lines do not depend on the solver: the model error, 0.0087, and the start error, 0.0018. With 7 calls the solver error is twenty times the model error or more, and improving the network would be wasted effort. With 63 calls 2M, a solver from section 6, adds 0.0019 and the total is 0.0087. With 127 calls the total is 0.0082, and the fine run itself is at 0.0081. So the total levels off near 0.008: extra steps only bring the sample closer to what this network would produce with perfect arithmetic. The level is a little under the model error, 0.0087, because start and model errors partly cancel; that the total at 63 calls shows the same four digits is a coincidence. The three networks differ in model error, 0.0082 to 0.0101, by more than 2M at 127 calls contributes (0.0005), but by less than Euler does (0.0086).</Prose>
<Prose>The averages hide a few large misses. The program prints the largest: for one start the model error is 0.616 and the start error 0.788. It lies almost on the path that divides the two bumps, so a tiny change sends it to the other bump. That single start makes up 44% of the average start error.</Prose>

<H2>{"4. The order of a solver, and when it breaks"}</H2>
<Prose>Solvers are described by their <strong>order</strong>. The <a href={ode('#10-build-a-numerical-step-and-track-its-error')}>ODE lesson</a> derives it: if one step of size <M>{"h"}</M> makes an error proportional to <M>{"h^{p+1}"}</M>, then a whole run of about <M>{"1/h"}</M> steps makes an error proportional to <M>{"h^p"}</M>. Order 1 means that doubling the steps halves the error; order 2 means it falls to a quarter. The order can be measured. Run <M>{"N"}</M> steps and <M>{"2N"}</M> steps, and compute</Prose>
<Equation>{"p\\approx\\log_2\\frac{\\text{error with }N\\text{ steps}}{\\text{error with }2N\\text{ steps}}."}</Equation>
<Prose>The statement has conditions: the denoiser must be smooth enough, all steps must shrink together, and the steps must already be small. The program measures orders where the conditions hold and then breaks them one at a time.</Prose>
<Program file="measure_order.py" />
<Output file="measure-order-output.txt">{`one step from x = 0.6 at sigma = 1: error, and the power of h it follows
  euler    3.3e-02   9.1e-03   2.3e-03   5.9e-04   1.5e-04   powers 1.86 1.96 1.98 1.99
  heun     7.9e-03   1.2e-03   1.6e-04   2.1e-05   2.6e-06   powers 2.70 2.90 2.96 2.98
  2S       2.2e-03   4.5e-04   6.6e-05   8.8e-06   1.1e-06   powers 2.28 2.77 2.91 2.96

whole path, sigma 80 to 0.002, Karras grid, exact denoiser: median error over 1,000 starts
steps               8        16        32        64       128       256
euler         1.1e-01   4.7e-02   2.3e-02   1.1e-02   5.7e-03   2.9e-03
  order                    1.15      1.03      1.01      1.01      1.00
heun          1.3e-01   2.2e-02   4.1e-03   9.2e-04   2.2e-04   5.3e-05
  order                    2.57      2.39      2.17      2.07      2.03
2S            1.8e-02   5.2e-03   1.4e-03   3.8e-04   9.7e-05   2.5e-05
  order                    1.78      1.85      1.93      1.97      1.99
2M            1.7e-01   3.5e-02   5.6e-03   1.2e-03   2.8e-04   6.7e-05
  order                    2.30      2.63      2.25      2.10      2.05

the same runs: root-mean-square error
steps               8        16        32        64       128       256
euler         2.5e-01   1.5e-01   9.6e-02   6.3e-02   4.4e-02   2.6e-02
  order                    0.77      0.63      0.61      0.51      0.78
heun          1.5e-01   2.9e-02   4.9e-03   1.3e-03   3.5e-04   9.4e-05
  order                    2.33      2.57      1.91      1.88      1.91
2S            1.1e-01   5.8e-02   3.2e-02   2.1e-02   8.1e-04   2.0e-04
  order                    0.93      0.85      0.60      4.71      2.04
2M            2.3e-01   7.2e-02   3.2e-02   2.0e-02   1.1e-03   2.8e-04
  order                    1.68      1.16      0.68      4.20      1.97
2M: share of starts more than 0.5 from their true end, %: 2.1, 0.6, 0.2, 0.1, 0.0, 0.0
euler: largest error of one start: 1.03, 0.96, 0.93, 0.89, 0.84, 0.79
2S: largest error of one start: 0.91, 0.84, 0.78, 0.67, 0.02, 0.01
2M: largest error of one start: 1.10, 0.88, 0.75, 0.63, 0.03, 0.01

Heun with a final step to sigma = 0 from a fixed last level: median error
steps               8        16        32        64       128       256
to 0.05       1.1e-01   1.3e-02   4.1e-03   4.5e-03   4.6e-03   4.6e-03
  order                    3.09      1.71     -0.13     -0.04     -0.01
to 0.002      2.2e-01   2.4e-02   4.4e-03   9.5e-04   2.2e-04   5.4e-05
  order                    3.20      2.45      2.21      2.08      2.05

fourth-order Runge-Kutta on three networks, sigma 3 to 0.1: median error
steps               4         8        16        32        64       128       256
smooth        1.1e-03   6.5e-05   3.8e-06   2.3e-07   1.4e-08   8.6e-10   5.3e-11
  order                    4.06      4.10      4.06      4.03      4.03      4.00
kinks         1.6e-03   2.7e-04   6.7e-05   1.9e-05   4.6e-06   1.0e-06   2.5e-07
  order                    2.57      1.99      1.83      2.02      2.21      1.99
jumps         6.6e-03   5.7e-03   5.4e-03   8.0e-04   4.3e-04   2.7e-04   8.8e-05
  order                    0.22      0.08      2.74      0.91      0.69      1.59

the solvers of the lesson on the network with kinks: median error
steps              16        32        64       128       256
euler         1.6e-02   7.8e-03   3.9e-03   1.9e-03   9.7e-04
  order                    1.03      1.00      1.01      1.00
heun          1.9e-03   4.6e-04   1.1e-04   2.7e-05   6.7e-06
  order                    2.04      2.06      2.01      2.02
2S            6.6e-04   1.6e-04   4.4e-05   1.0e-05   2.6e-06
  order                    2.04      1.86      2.12      1.93
2M            1.1e-03   2.4e-04   6.3e-05   1.6e-05   3.8e-06
  order                    2.15      1.94      2.01      2.04`}</Output>
<Prose>The first block takes a single step and halves it again and again. The last halvings divide Euler’s error by about 4 and the error of Heun and 2S by about 8: powers 2 and 3, so orders 1 and 2. The next two blocks measure the same whole runs in two ways.</Prose>
<OrderFigure />
<Prose>The median error settles into the order the theory gives: 1 for Euler, 2 for the others. The root-mean-square error of 2S and 2M falls by only about a third between 32 and 64 steps and then drops about twentyfold. Nothing is wrong with the code. Near the start whose path runs between the bumps, a tiny error decides which bump the sample falls into, and a sample that ends on the wrong side is wrong by a large amount whatever the step size. At 8 steps the worst 2M error is 1.10; at 64 steps it is still 0.63, for the one start in 1,000 that has gone astray, and that sample makes up nearly the whole root-mean-square error. Finer steps shrink such a miss only slowly; above all they make it rarer: at 128 steps 2S and 2M get every start right, while Euler still misplaces one by 0.79 at 256. This is the first way for a measured order to mislead. So report a median or a high percentile beside an average, and count the samples that changed side.</Prose>
<Prose>The other blocks show three more:</Prose>
<ul><li><strong>A fixed last step.</strong> Every run ends with a jump from the last positive level to 0. If that level stays at 0.05, the jump costs the same however many steps come before it. The order falls to 0 and the error stops at 0.0046. Ending at 0.002 puts this floor out of sight.</li>
<li><strong>Kinks.</strong> A fourth-order method reaches order 4 on the smooth network and only order 2 on a network with ReLU units, whose output has corners. A step across a corner makes an error of size <M>{"h^2"}</M>. The last block runs this lesson’s solvers on the same network: Euler keeps order 1, and Heun, 2S and 2M stay close to 2. So the corners cost these solvers nothing, and a higher order buys nothing beyond 2.</li>
<li><strong>Jumps.</strong> The last network is told a noise level rounded to one of 100 known values, as models trained at whole-numbered timesteps are. Its input now jumps, and the measured order swings between 0.1 and 2.7.</li></ul>
<Prose>The first entries of the whole-path tables show a fifth: too few steps. With 8 to 16 steps Heun’s “order” is 2.57, and neither a high nor a low value there says anything about the method. A measured order needs at least two agreeing halvings.</Prose>

<H2>{"5. Where the steps go"}</H2>
<Prose>A grid lists the noise levels at which the denoiser is called. Four spacings with ten levels each:</Prose>
<GridFigure />
<Prose>All four go from 80 to 0.002 and then to 0. <strong>Even <M>{"\\sigma"}</M></strong> spends nine levels above <M>{"\\sigma=8"}</M>, where the denoiser barely changes. <strong>Even <M>{"t"}</M></strong> spaces the time variable of the common linear variance-preserving schedule. <strong>Even <M>{"\\log\\sigma"}</M></strong> takes the same ratio every time; it is even in the log signal-to-noise ratio. The <strong>Karras</strong> grid (Karras and colleagues, 2022) spaces the seventh root of <M>{"\\sigma"}</M> evenly. For <M>{"n"}</M> levels and <M>{"i=0,\\dots,n-1"}</M>,</Prose>
<Equation>{"\\sigma_i=\\Big(\\sigma_{\\max}^{1/\\rho}+\\tfrac{i}{n-1}\\big(\\sigma_{\\min}^{1/\\rho}-\\sigma_{\\max}^{1/\\rho}\\big)\\Big)^{\\rho},\\qquad\\rho=7."}</Equation>
<Prose>With <M>{"\\rho=1"}</M> this is even <M>{"\\sigma"}</M>, and as <M>{"\\rho"}</M> grows it approaches even <M>{"\\log\\sigma"}</M>. (The DDIM lesson uses <M>{"\\rho"}</M> for the noise level; here it is only this exponent.) The authors found that <M>{"\\rho=3"}</M> nearly equalises the error made at each step, but that images came out better with 5 to 10, which put more steps at low noise.</Prose>
<Program file="grids_and_ends.py" />
<Output file="grids-and-ends-output.txt">{`grids with 10 levels before 0
even sigma           80    71.1    62.2    53.3    44.4    35.6    26.7    17.8    8.89   0.002       0
even t               80      32    14.2    7.01    3.78    2.19    1.31   0.753   0.353   0.002       0
even log sigma       80    24.6    7.59    2.34   0.721   0.222  0.0684  0.0211 0.00649   0.002       0
karras 7             80    42.4    21.1    9.72    4.07     1.5    0.47   0.117  0.0204   0.002       0

share of the 10 levels in each range of sigma, %: above 5, 5 to 0.1, below 0.1
even sigma          90     0    10
even t              40    50    10
even log sigma      30    30    40
karras 7            40    40    20

exact denoiser, mean error from the solver alone
15 calls            euler     heun       2S       2M
  even sigma         0.7178   3.8841   0.6155   0.4305
  even t             0.0576   0.0990   0.0743   0.2114
  even log sigma     0.0847   0.1989   0.0432   0.0318
  karras 7           0.0831   0.2396   0.0444   0.0586
31 calls            euler     heun       2S       2M
  even sigma         0.6066   1.5229   0.6112   0.3239
  even t             0.0294   0.0206   0.0377   0.0570
  even log sigma     0.0385   0.0275   0.0132   0.0061
  karras 7           0.0377   0.0249   0.0126   0.0083

last level   error of the final jump to 0 from exact points
0.2          0.046501
0.1          0.018709
0.05         0.005672
0.02         0.000970
0.01         0.000245
0.002        0.000010

first level  start error, exact map from sigma_max * z
2            0.0536
5            0.0240
14.6         0.0087
40           0.0035
80           0.0018
157.4        0.0006

signal left at the first level: mean 0.5 shared by d values, in standard errors of their average
sigma_max 14.6    d = 1: 0.03  d = 4096: 2.19
sigma_max 157.4   d = 1: 0.00  d = 4096: 0.20`}</Output>
<Prose>The grid can matter as much as the solver. With 15 calls 2M makes an error of 0.032 on the even <M>{"\\log\\sigma"}</M> grid and 0.211 on the even <M>{"t"}</M> grid. For Euler these two swap places: even <M>{"t"}</M> is its best grid here, at 0.058, and even <M>{"\\log\\sigma"}</M> gives 0.085. The DPM-Solver++ authors, too, preferred even <M>{"t"}</M> for their image models. So no grid is best in general; the choice depends on the data, the solver and the budget, and has to be tested together with them.</Prose>
<H3>{"The low end"}</H3>
<Prose>The slope <M>{"(x-D)/\\sigma"}</M> divides by <M>{"\\sigma"}</M>. For smooth data the slope itself stays finite, because <M>{"x-D"}</M> shrinks faster than <M>{"\\sigma"}</M>, but at <M>{"\\sigma=0"}</M> it cannot be computed, and an error in <M>{"D"}</M> is magnified by <M>{"1/\\sigma"}</M>. In the clock <M>{"\\lambda"}</M> the end lies at infinity. So samplers stop at a small <M>{"\\sigma_{\\min}"}</M> and return the denoiser’s guess there. Heun’s and 2S’s second call is skipped on this last step, since it would need <M>{"D"}</M> at or beyond the end.</Prose>
<Prose>That jump costs about <M>{"\\tfrac12\\sigma_{\\min}^2"}</M> times the score of the data. The output agrees: from 0.01 to 0.02 the cost grows fourfold, from 0.000245 to 0.000970. At 0.002 it is 0.00001; at 0.1 it would be twice the model error.</Prose>
<H3>{"The high end"}</H3>
<Prose>At the first level the sampler draws from a normal centred on 0, while the true blurred data still carry a trace of the signal. The start error falls from 0.0087 with <M>{"\\sigma_{\\max}=14.6"}</M> to 0.0006 with 157.4. The first value is the last level of the noise schedule Stable Diffusion was trained with, the second that of the linear DDPM schedule (Lin and colleagues, 2023, tabulate both).</Prose>
<Prose>For one number, 14.6 looks harmless. An image has thousands. If all <M>{"d"}</M> values of an image share a brightness <M>{"m"}</M>, averaging them shrinks the noise to <M>{"\\sigma/\\sqrt d"}</M>, and the brightness stands <M>{"m\\sqrt d/\\sigma"}</M> standard errors away from 0. The output gives 2.19 for <M>{"m=0.5"}</M> and <M>{"d=4{,}096"}</M>. During training the network can read the brightness from the supposedly pure noise; at sampling time the noise always says “medium”. Lin and colleagues trace the missing very bright and very dark images of such models to this mismatch.</Prose>
<Prose>Their repair is a <strong>zero terminal signal-to-noise ratio</strong>: rescale the schedule so that the last training step has <M>{"\\bar\\alpha_T=0"}</M>, retrain or fine-tune, and start sampling exactly there. In our clock that is <M>{"\\sigma=\\infty"}</M>, so the first step has to be computed in the other convention. It also rules out noise prediction. The guess is <M>{"D=(x_t-\\sigma_t\\hat\\varepsilon)/\\alpha_t"}</M>, which divides by <M>{"\\alpha_T=0"}</M>, and the noise is already the whole input, so predicting it teaches nothing. A network that predicts <M>{"v=\\alpha_t\\varepsilon-\\sigma_tx_0"}</M> gives <M>{"D=\\alpha_tx_t-\\sigma_tv"}</M>, finite at both ends.</Prose>

<H2>{"6. Solvers built for this equation"}</H2>
<Prose>Go back to <M>{"dx/d\\lambda=D-x"}</M>. The <M>{"-x"}</M> part is simple and known; only <M>{"D"}</M> needs the network. A general-purpose solver approximates both. A solver made for this equation solves the simple part exactly and spends its approximations on <M>{"D"}</M>.</Prose>
<H3>{"The exact step"}</H3>
<Prose>Multiply by <M>{"e^{\\lambda}"}</M>, as in the <a href={ode('#8-add-forcing-with-its-timing-intact')}>exact update for a linear system with an input</a>: the left side becomes the derivative of <M>{"e^\\lambda x"}</M>. Integrate from <M>{"\\sigma"}</M> to <M>{"\\sigma'"}</M>, a step of length <M>{"h=\\log(\\sigma/\\sigma')"}</M>:</Prose>
<Equation>{"x'=e^{-h}x+\\int_0^h e^{-(h-r)}\\,D(\\lambda+r)\\,dr."}</Equation>
<Prose>Here <M>{"D(\\lambda+r)"}</M> is the guess along the path. The weights are positive and add up to <M>{"1-e^{-h}"}</M>, and <M>{"e^{-h}=\\sigma'/\\sigma"}</M>. So the exact step is a weighted average of the old point and the guesses met on the way. All that is left is what to assume about <M>{"D"}</M> during the step.</Prose>
<HoldFigure />
<Prose>The dashed curve is the denoiser’s guess along one exact path; the step to take runs from 0.75 to 0.375. Each solver replaces the curve on that stretch by something it can integrate.</Prose>
<ul><li><strong>Hold the guess: first order.</strong> With <M>{"D"}</M> constant, <M>{"x'=\\tfrac{\\sigma'}{\\sigma}x+\\big(1-\\tfrac{\\sigma'}{\\sigma}\\big)D"}</M>. Rearranged, this is Euler’s step in <M>{"\\sigma"}</M>, which is <a href={ddim('#7-the-differential-equation-behind-the-step')}>DDIM</a>, and also first-order DPM-Solver++ (Lu and colleagues, 2022). The step is exact when the guess does not change, whatever its size.</li>
<li><strong>Hold a guess from halfway: 2S.</strong> Take a first-order step to <M>{"\\sqrt{\\sigma\\sigma'}"}</M>, the middle in <M>{"\\log\\sigma"}</M>, call the denoiser there, and use that guess for the whole step. Second order, two calls. The S stands for single step.</li>
<li><strong>Extend a line: 2M.</strong> The previous step already paid for a guess, <M>{"D_{\\text{old}}"}</M>. Together with the current one it gives the trend of <M>{"D"}</M>. Second order, one call per step. The M stands for multistep.</li></ul>
<Prose>For 2M, let <M>{"h_{\\text{old}}"}</M> be the length of the previous step. The line through the two guesses, taken at the middle of the step, gives</Prose>
<Equation>{"\\begin{aligned}\\tilde D&=D+\\frac{h}{2h_{\\text{old}}}\\,(D-D_{\\text{old}})\\\\ x'&=\\frac{\\sigma'}{\\sigma}\\,x+\\Big(1-\\frac{\\sigma'}{\\sigma}\\Big)\\tilde D\\end{aligned}"}</Equation>
<Prose>The first step has no older guess and the last one goes to 0, where <M>{"h"}</M> is infinite; both use <M>{"\\tilde D=D"}</M>. If <M>{"D"}</M> is smooth along the path and the steps are small and of similar length, the DPM-Solver++ paper proves an error proportional to the square of the largest step in <M>{"\\lambda"}</M> for both.</Prose>
<Prose><strong>One step by hand.</strong> In the drawing the state at <M>{"\\sigma=0.75"}</M> is <M>{"x=0.8748"}</M>, the guess there is 0.7599 and the older guess, at 1.5, was 0.4960. Both steps halve the noise, so <M>{"h=h_{\\text{old}}"}</M>. Euler gives <M>{"\\tfrac12(0.8748)+\\tfrac12(0.7599)=0.8174"}</M>. The guess halfway is 0.8020, so 2S gives 0.8384. 2M uses <M>{"0.7599+\\tfrac12(0.7599-0.4960)=0.8919"}</M> and gives 0.8834. The exact value is 0.8370. 2S wins this step, and 2M is worse than Euler: the guess was levelling off, and the line ran past it. Extrapolation needs steps short enough for the trend to last. In the table of section 3, 2M is behind Euler at 7 calls and ahead from 15 on.</Prose>
<Prose><strong>Heun</strong> averages the slopes at both ends of the step, as in the <a href={cm('#1-a-deterministic-sampler-is-a-function')}>consistency-models lesson</a>. It treats the whole slope alike, and written with <M>{"D"}</M> its second guess carries the weight <M>{"\\tfrac12(\\sigma/\\sigma'-1)"}</M>. That passes 1 as soon as a step cuts the noise by more than a factor of 3, and the step is then no longer an average: a small error in the guess is enlarged. With 7 calls Heun takes four steps from 80 to 0, so its ratios are far larger than 3; its errors there are the largest in the tables of sections 8 and 10.</Prose>
<H3>{"A fair race counts calls"}</H3>
<Prose>Heun and 2S call the network twice per step, so with the final jump <M>{"N"}</M> steps cost <M>{"2N-1"}</M> calls. Euler and 2M cost <M>{"N"}</M>. Comparing 16 steps with 16 steps would hand Heun and 2S almost double the budget. The lab gives every solver the same number of calls. Its bars are on a log scale, so equal extra length means an equal factor. Which combination gets the solver error under the model error with the fewest?</Prose>
<SamplerLab />
<Prose>The starts and the network never change. Try 2M on even <M>{"\\log\\sigma"}</M> first; it gets below the model error between 23 and 31 calls. Then switch to even <M>{"\\sigma"}</M>, where one step crosses all the low noise levels at once and no solver comes close at any budget offered. Follow the violet dots on the even <M>{"t"}</M> grid too: its longest step also comes last, from 0.23 down to 0.002 with 15 levels. For Heun, drop to 7 calls and watch the vertical axis grow. The second denoiser belongs to section 8.</Prose>
<Prose>The lab uses 200 evenly spread starts so that it can answer at once; the program of section 3 uses 1,000. That is why its model and start errors read 0.008 and 0.00099 where section 3 has 0.0087 and 0.0018. The difference comes mostly from the few starts beside the dividing path, above all the one that misses by 0.788, which is not among the 200.</Prose>
<FlowCheck prompt="A report says that Heun with 20 steps beats Euler with 20 steps. What is missing before you would switch?"><Prose>The cost. Heun used 39 calls, Euler 20. Compare it with Euler at 39 steps, and also with 2M at 39 steps.</Prose></FlowCheck>

<H2>{"7. Samplers that add noise"}</H2>
<Prose>Section 2 showed that a random sampler reaches the same distribution as the ODE when the denoiser is exact and the steps are tiny. Outside those conditions they differ, in both directions.</Prose>
<H3>{"What added noise can repair"}</H3>
<Prose>Karras and colleagues add noise in the simplest way, called <strong>churn</strong>. Before a step, raise the noise level from <M>{"\\sigma"}</M> to <M>{"\\hat\\sigma=(1+\\gamma)\\sigma"}</M> by adding fresh noise of variance <M>{"\\hat\\sigma^2-\\sigma^2"}</M>, then take a normal ODE step from <M>{"\\hat\\sigma"}</M> down to the next level. If the samples were distributed correctly at <M>{"\\sigma"}</M>, adding noise makes them correct at <M>{"\\hat\\sigma"}</M>, exactly; no approximation enters until the ODE step. If they were wrong, the fresh noise blurs the mistake and the exact ODE brings it back smaller. The amount is set by a number <M>{"S_{\\text{churn}}"}</M> divided among the steps, with <M>{"\\gamma"}</M> capped at <M>{"\\sqrt2-1"}</M>.</Prose>
<Prose>The program damages the sampler in known ways and measures the distance <M>{"W_1"}</M> between 40,000 samples and the data: how far, on average, the samples would have to move to be distributed like the data (the Wasserstein-1 distance of the <a href={ddpm('#7-ancestral-sampling')}>DDPM lesson</a>).</Prose>
<Program file="churn.py" />
<Output file="churn-output.txt">{`W1 of 40000 fresh draws of the data: mean 0.0034, largest 0.0050

W1 to the data, mean over 3 noise seeds (largest minus smallest)
S_churn                                  0                 2                 5                 10                20
exact denoiser, 16 steps                 0.0244 (0.0000)   0.0325 (0.0028)   0.0464 (0.0089)   0.0534 (0.0086)   0.0534 (0.0086)
exact denoiser, 64 steps                 0.0020 (0.0000)   0.0038 (0.0009)   0.0039 (0.0040)   0.0055 (0.0089)   0.0059 (0.0073)
start too low (sigma 2), 64 steps        0.0535 (0.0000)   0.0346 (0.0055)   0.0207 (0.0064)   0.0076 (0.0043)   0.0034 (0.0035)
+0.3 at levels 2 to 8, churn everywhere  0.0872 (0.0000)   0.0847 (0.0057)   0.0724 (0.0056)   0.0614 (0.0079)   0.0341 (0.0075)
+0.3 at levels 2 to 8, churn below 2     0.0872 (0.0000)   0.0667 (0.0068)   0.0502 (0.0034)   0.0331 (0.0048)   0.0266 (0.0046)
+0.1 at levels 1 to 4, churn below 1     0.0460 (0.0000)   0.0456 (0.0043)   0.0400 (0.0062)   0.0381 (0.0082)   0.0374 (0.0069)
+0.1 at 0.1 to 0.4, churn everywhere     0.0889 (0.0000)   0.0956 (0.0062)   0.1161 (0.0059)   0.1310 (0.0102)   0.1442 (0.0066)`}</Output>
<ChurnFigure />
<Prose>Read differences against the noise of the measurement: 40,000 perfect draws of the data are already about 0.003 away, and the three seeds of one setting differ by up to 0.010.</Prose>
<ul><li>A start that is too low, or a mistake made at high noise, is largely repaired by churn afterwards: from 0.054 to 0.003, and from 0.087 to 0.027.</li>
<li>Churn at the levels where the denoiser is wrong is spent badly, because the wrong guess is applied again after every dose of noise. With the error at levels 2 to 8 and churn 5, churning everywhere leaves 0.072, churning only below 2 leaves 0.050. By churn 20 most of that gap has closed, 0.034 against 0.027; churning everywhere also covers the levels below 2, where it does repair.</li>
<li>A mistake made at low levels is followed by little noise that could repair it. With the error at 0.1 to 0.4 churn makes the result worse, from 0.089 to 0.144.</li>
<li>With only 16 steps churn hurts even an exact denoiser, 0.024 against 0.053: each step now covers more noise, so its solver error grows.</li>
<li>One row, an error of 0.1 at levels 1 to 4, shows no clear repair: the gain of 0.009 is about as large as the spread between seeds. A likely reason, not tested here: at those levels a sample is being assigned to a bump, and noise added below 1 moves few samples across.</li></ul>
<Prose>This matches what is reported at scale. Xu and colleagues (2023) prove bounds with the same trade: added noise contracts earlier errors and increases the step error, so ODE samplers win with few calls and random ones with many. Karras and colleagues found that with their improved training any churn made CIFAR-10 images worse, while ImageNet at 64 × 64 still gained. How much churn helps depends on the model, so it has to be tuned for each one.</Prose>
<H3>{"Comparing random runs"}</H3>
<Prose>Fixing the starting noise is not enough to compare two random samplers. They also draw noise on the way. The lab runs a sampler that adds noise at every step, the ancestral or DDPM step, with 512 steps, and then with fewer. Does the shorter run approach the longer one?</Prose>
<CouplingLab />
<Prose>With “same path” the paths close in on the dashed ones as steps are added. The average still ticks up from 64 steps to 128: one of the 60 samples then ends in the other bump, 1.37 away, while the median distance falls from 0.017 to 0.006. With “another path” the average distance stays large however many steps you take, because the two runs are different random samples. Neither number is wrong; they answer different questions.</Prose>
<Prose>“Same path” needs care: a long step must add what the short steps inside it would have added together. The rule depends on the solver. One reverse step from <M>{"\\sigma"}</M> to <M>{"\\sigma'"}</M>, with <M>{"r=\\sigma'^2/\\sigma^2"}</M>, is</Prose>
<Equation>{"x'=r\\,x+(1-r)\\,D+\\text{noise}."}</Equation>
<Prose>Euler–Maruyama adds <M>{"\\sigma\\sqrt{1-r}\\,z"}</M>, and the noises of the short steps are summed, as in the <a href={ito('#7-build-and-couple-numerical-solvers')}>Itô lesson</a>. The ancestral step freezes only <M>{"D"}</M> and solves the rest exactly. It adds the smaller <M>{"\\sigma'\\sqrt{1-r}\\,z"}</M>, and noise added early in the long step has already shrunk by its end: the noise added on arrival at level <M>{"\\sigma_j"}</M> counts with weight <M>{"\\sigma'^2/\\sigma_j^2"}</M>.</Prose>
<Program file="coupled_noise.py" />
<Output file="coupled-noise-output.txt">{`exact mean of x^2: 0.7970

euler-maruyama, against 1024 steps with noise path A
steps   same path: median   mean     path B: mean    W1 to data   mean of x^2 (std error)
8       0.2363              0.4364   1.0595          0.2472       1.0120 (0.0055)
16      0.0843              0.2234   0.9910          0.1285       0.8546 (0.0034)
32      0.0359              0.1153   0.9640          0.0655       0.8184 (0.0028)
64      0.0160              0.0566   0.9494          0.0306       0.8069 (0.0026)
128     0.0074              0.0281   0.9421          0.0139       0.8026 (0.0025)

ancestral, against 1024 steps with noise path A
steps   same path: median   mean     path B: mean    W1 to data   mean of x^2 (std error)
8       0.1503              0.3297   0.8550          0.2023       0.5472 (0.0020)
16      0.0693              0.2053   0.8885          0.1001       0.6875 (0.0020)
32      0.0354              0.1134   0.9111          0.0539       0.7469 (0.0021)
64      0.0177              0.0613   0.9215          0.0299       0.7728 (0.0022)
128     0.0087              0.0308   0.9274          0.0161       0.7861 (0.0023)`}</Output>
<Prose>Use two separate targets:</Prose>
<ul><li><strong>Path error</strong>: the same start and the same random path. The median error halves, or a little better, with nearly every doubling of the steps (the factors run from 1.96 to 2.8), as order 1 predicts. Euler–Maruyama’s general guarantee is only order ½; order 1 is what smooth problems give when, as here, the noise added does not depend on <M>{"x"}</M>.</li>
<li><strong>Distribution error</strong>: compare statistics of many samples with their true values and give the Monte Carlo uncertainty. With path B the end points are 0.93 to 0.94 away from path A’s at 128 steps, although both are runs of the same sampler. The mean of <M>{"x^2"}</M>, exactly 0.7970, comes out as 0.8026 with 128 Euler–Maruyama steps and a standard error of 0.0025. That is a bias of 0.0056, a little over two standard errors, so 20,000 samples barely resolve it.</li></ul>
<Prose>The usual order-1 guarantee for distributions covers averages of smooth functions, such as <M>{"x^2"}</M>. It does not promise the same rate for the share of samples in one bump or for an image metric such as FID, which compares feature statistics of generated and real images (the <a href={cfg('#5-what-guidance-does-to-the-samples')}>guidance lesson</a> uses it).</Prose>

<H2>{"8. Guidance makes the solver’s job harder"}</H2>
<Prose><a href={cfg()}>Classifier-free guidance</a> replaces the denoiser by <M>{"D_\\varnothing+w\\,(D_c-D_\\varnothing)"}</M>, an extrapolation from the unconditional guess past the conditional one. (That lesson writes the scale as <M>{"s"}</M>; here <M>{"s"}</M> is the score.) Take the bump at 0.8 as the class. Both guesses are exact, so all the error below is the solver’s.</Prose>
<Program file="guidance_stiffness.py" />
<Output file="guidance-stiffness-output.txt">{`
scale 1: samples average 0.798; largest guess D on the way 1.40; steepest slope of D - x -1.00; fastest change of D per unit of log sigma, mean over starts 0.06
calls           7       11       15       19       31       63      127
euler      0.0703   0.0443   0.0329   0.0263   0.0163   0.0081   0.0040
heun       0.3694   0.2009   0.0775   0.0476   0.0152   0.0033   0.0008
2S         0.0789   0.0335   0.0229   0.0150   0.0063   0.0016   0.0004
2M         0.0033   0.0205   0.0164   0.0110   0.0038   0.0008   0.0002

scale 3: samples average 0.953; largest guess D on the way 3.19; steepest slope of D - x -2.53; fastest change of D per unit of log sigma, mean over starts 1.02
calls           7       11       15       19       31       63      127
euler      0.1021   0.0513   0.0396   0.0296   0.0179   0.0087   0.0043
heun       4.5730   1.1366   0.2555   0.1481   0.0328   0.0053   0.0011
2S         0.0954   0.0418   0.0189   0.0195   0.0066   0.0018   0.0005
2M         0.6649   0.1840   0.0698   0.0342   0.0093   0.0018   0.0004

scale 7.5: samples average 1.127; largest guess D on the way 6.78; steepest slope of D - x -2.41; fastest change of D per unit of log sigma, mean over starts 2.93
calls           7       11       15       19       31       63      127
euler      0.1715   0.0573   0.0353   0.0273   0.0162   0.0078   0.0039
heun      19.8265   5.6566   1.3440   0.3087   0.0520   0.0065   0.0012
2S         0.1263   0.0477   0.0318   0.0317   0.0163   0.0042   0.0010
2M         1.3395   0.4076   0.1250   0.0571   0.0142   0.0026   0.0006`}</Output>
<GuidanceFigure />
<Prose>At scale 1, 2M is best at every budget. Its error is smaller at 7 calls than at 11, so do not read a trend from so few steps. At 7.5 and 7 calls it is about eight times worse than Euler, and Heun is off by 20 in data that span less than 3. 2M overtakes Euler only at 31 calls, Heun at 63. A solver’s order promises something about small steps, and guidance moves the point where steps count as small.</Prose>
<Prose>The first line of each block says what changed. An equation is <strong>stiff</strong> when the pull towards the path is so strong that an explicit solver must take tiny steps to stay stable, however smooth the path is (see the <a href={ode('#11-interpret-stiffness-events-and-solver-status')}>ODE lesson</a>). In <M>{"\\lambda"}</M> the pull is measured by the slope of <M>{"D-x"}</M>. It steepens from −1 to −2.53 at scale 3 and is no steeper at 7.5, so stiffness alone cannot explain why Heun, 2S and 2M do worse at 7.5 than at 3. The other two numbers keep growing. The largest guess over all starts rises from 1.40 to 6.78, far outside the data. The fastest change of <M>{"D"}</M> along a path, averaged over the starts, rises from 0.06 to 2.93 per unit of <M>{"\\log\\sigma"}</M>. With few calls the two solvers hurt most are Heun, which gives its second guess a large weight in long steps, and 2M, which extends the trend of <M>{"D"}</M>. Euler, which does neither, is hardly worse at 7.5 than at 1 from 15 calls on.</Prose>
<Prose>Two cautions for real models. Guesses outside the data range also reach the network as inputs it never saw in training, which exact predictions cannot show. And clipping or <a href={cfg('#6-real-data-guided-digits')}>thresholding the guess</a> limits the extrapolation but changes the equation: it needs its own fine reference, and it makes no sense for latents, the compressed codes of <a href={latent('#5-diffusion-in-the-latent-space')}>latent diffusion</a>, which have no fixed range. Second-order solvers, not third, are what the diffusers documentation recommends for guided sampling.</Prose>
<Prose>You can repeat this in the lab of section 6: choose “guided, scale 7.5” and compare 2M with Euler at 11 and at 47 calls.</Prose>

<H2>{"9. The same solvers in a library"}</H2>
<Prose>In <Id>{"diffusers"}</Id> the solver is a scheduler object: <Id>{"set_timesteps"}</Id> builds the grid and <Id>{"step"}</Id> applies one update. The program hands four schedulers this lesson’s network and compares end points with <Id>{"samplers.py"}</Id>.</Prose>
<Program file="diffusers_bridge.py" />
<Output file="diffusers-bridge-output.txt">{`EDM schedulers, 16 steps, Karras grid from 80 to 0.002, then 0
  EDMEulerScheduler               largest difference 4.6e-07
  EDMDPMSolverMultistepScheduler  largest difference 1.6e-06

HeunDiscreteScheduler, 16 steps: 31 model calls, first level 157.4
  against heun()                  largest difference 1.0e-08

DPMSolverMultistepScheduler with use_karras_sigmas=True
steps   told the exact level   told the level of the rounded timestep
16      0.0511                 0.0504                 largest difference 1.3e-06 from dpmpp_2m()
32      0.0088                 0.0085                 largest difference 1.7e-06 from dpmpp_2m()
64      0.0020                 0.0022                 largest difference 3.5e-06 from dpmpp_2m()
128     0.0005                 0.0005                 largest difference 1.3e-05 from dpmpp_2m()
256     0.0001                 0.0002                 largest difference 1.3e-05 from dpmpp_2m()`}</Output>
<Prose>Euler, Heun and 2M agree to within 0.000013; the schedulers store their noise levels in single precision. The 16-step Heun run made 31 calls, so a pipeline’s step count is not its cost. The last table looks at a detail that is easy to miss. With <Id>{"use_karras_sigmas"}</Id>, version 0.35.2 of the multistep scheduler takes exact Karras levels but passes the network the nearest whole timestep, a slightly different level. Up to 128 steps this changes the error by at most 0.0007, sometimes for the better and sometimes for the worse. At 256 steps the error is 0.0002 instead of 0.0001, so the rounding now costs about as much as the solver.</Prose>
<Prose>Settings worth writing down with any result, since each changes the grid or the last step: <Id>{"timestep_spacing"}</Id> (only “trailing” and “linspace” include the noisiest level), <Id>{"use_karras_sigmas"}</Id>, <Id>{"final_sigmas_type"}</Id>, <Id>{"lower_order_final"}</Id> (first-order last steps in runs under 15 steps) and <Id>{"solver_order"}</Id>.</Prose>

<H2>{"10. Choosing a sampler for a frozen model"}</H2>
<Prose>Without exact answers, this is what you can still do.</Prose>
<ol><li><strong>Freeze</strong> the weights, the guidance scale, any clipping, and a set of starting noises.</li>
<li><strong>Build a reference</strong> by running the same model with very fine steps. Check it with a second solver and grid; their disagreement is the reference’s own uncertainty. Differences near that size mean nothing.</li>
<li><strong>Decide a tolerance.</strong> Solver error well under the difference between two trained copies of the model, or under what your metric can detect, is small enough.</li>
<li><strong>Race</strong> solvers and grids at equal calls, and take the cheapest setting within the tolerance.</li>
<li><strong>Confirm</strong> on fresh starts, because the winner was picked on the first set.</li>
<li><strong>Judge quality separately</strong>, against data. Closeness to the reference says the arithmetic is right; it says nothing about the model.</li></ol>
<Program file="choose_sampler.py" />
<Output file="choose-sampler-output.txt">{`tolerance 0.01; the two reference runs differ by 0.000013 on average

calls         euler, karras 7        heun, karras 7          2S, karras 7          2M, karras 7    2M, even log sigma
7                      0.1798                2.4128                0.1552                0.3313                0.1897
11                     0.1151                0.4089                0.0784                0.1339                0.0692
15                     0.0795                0.2081                0.0408                0.0549                0.0314
19                     0.0603                0.0984                0.0296                0.0274                0.0176
23                     0.0485                0.0507                0.0192                0.0162                0.0114
27                     0.0405                0.0347                0.0146                0.0108                0.0080
31                     0.0348                0.0231                0.0113                0.0079                0.0060
39                     0.0270                0.0133                0.0075                0.0047                0.0037
47                     0.0221                0.0085                0.0053                0.0032                0.0025
63                     0.0162                0.0044                0.0031                0.0017                0.0014

chosen: 2M on the even log sigma grid, 27 calls
on fresh starts: mean gap 0.0084, median 0.0056, 99th percentile 0.0781, largest 0.2135`}</Output>
<Prose>The two references differ by 0.000013, far below the tolerance of 0.01. The cheapest setting is 2M on even <M>{"\\log\\sigma"}</M> with 27 calls. On fresh starts the mean gap is 0.0084, and the tail is worth knowing: one sample in a hundred is off by more than 0.078. A report should then name the model and guidance, the solver, the grid with its first and last level and final step, the calls per sample (twice as many network evaluations if guidance runs two), the random seeds and any added noise, the solver error with its reference and tail, and quality against data with its uncertainty.</Prose>
<Prose>For a random sampler, replace step 2 by the path or distribution comparison of section 7. If your budget is one to four calls, no solver here will do; the <a href={cm()}>consistency-models lesson</a> trains a network for that instead.</Prose>
<Prose><strong>Beyond this lesson.</strong> UniPC (Zhao and colleagues, 2023) adds a correction to each step that raises its order without extra calls. DEIS (Zhang and Chen, 2022) reaches the same exponential step through noise prediction and fits higher polynomials. Align Your Steps (Sabour and colleagues, 2024) optimises the grid for a given model and finds the gain largest with few steps. They plug into the same procedure.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"11. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Which part should they fix? — core"}</H3>
<Prose>For one starting noise, the perfect result is 0.40, the exact denoiser from that start gives 0.41, a fine run of the network gives 0.35 and the 10-step sampler gives 0.47. (a) Find the three signed errors and check their sum. (b) The sampler has order 2 and is in the range where that holds. Predict the result and the total error with 40 steps. (c) What does the change in the total error tell you, and what does it not?</Prose>
<details><summary>Hint</summary><Prose>Subtract neighbours in the chain 0.40, 0.41, 0.35, 0.47. Four times the steps at order 2 divides the solver error by 16.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Start <M>{"0.41-0.40=+0.01"}</M>, model <M>{"0.35-0.41=-0.06"}</M>, solver <M>{"0.47-0.35=+0.12"}</M>. The sum is <M>{"+0.07=0.47-0.40"}</M>. (b) The solver error becomes <M>{"0.12/16=0.0075"}</M>, so the result is 0.3575 and the total error −0.0425. (c) The size of the total fell only from 0.07 to 0.0425, and its sign changed, because the solver error had been hiding part of the model error. From here more steps can remove at most 0.0075; the remaining −0.05 belongs to the model and the start. The total alone could not have shown that: with 0.05 of positive solver error it would have been zero.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. An order that stops — core"}</H3>
<Prose>Against a reference with 500 steps, a solver has mean errors 0.0180, 0.0047, 0.0031 and 0.0030 with 20, 40, 80 and 160 steps. Compute the measured orders. What would order 2 have predicted for 80 steps? Give two different explanations that fit, and one test that separates them.</Prose>
<details><summary>Hint</summary><Prose>Which parts of a run stay the same when only the number of steps changes? And what is wrong with the ruler if it also has an error?</Prose></details>
<details><summary>Solution</summary><Prose>The orders are <M>{"\\log_2(0.0180/0.0047)=1.94"}</M>, then 0.60 and 0.05. Order 2 predicts about 0.0012 at 80 steps. Something of size 0.003 does not shrink. First explanation: a fixed last jump from <M>{"\\sigma_{\\min}"}</M>, if the reference used a smaller <M>{"\\sigma_{\\min}"}</M>. Second: the reference itself is off by about 0.003, for instance because it was run with a different setting or a poor grid. Test: double the reference’s steps while keeping its last level. If the plateau moves, the reference was at fault. If it does not, halve the sampler’s <M>{"\\sigma_{\\min}"}</M>; a plateau caused by the last jump falls to about a quarter. A few samples that change side near a dividing path could also hold up a mean, and comparing with the median shows that.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. One step, three solvers — core"}</H3>
<Prose>At <M>{"\\sigma=0.9"}</M> the state is <M>{"x=1.2"}</M> and the denoiser says 0.60. One step earlier, at <M>{"\\sigma=1.8"}</M>, it said 0.48. The step goes to 0.45. Compute the results of Euler and 2M. For 2S, find the level and the state at which the second call is made; that call returns 0.64. Finish the step. Which of the three needed a new call beyond the first?</Prose>
<details><summary>Hint</summary><Prose>All steps halve <M>{"\\sigma"}</M>, so <M>{"h=h_{\\text{old}}"}</M> and the shrink factor is ½. The halfway level is <M>{"\\sqrt{0.9\\times0.45}"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>Euler: <M>{"\\tfrac12(1.2)+\\tfrac12(0.6)=0.90"}</M>. 2M: <M>{"\\tilde D=0.6+\\tfrac12(0.6-0.48)=0.66"}</M>, so <M>{"0.6+0.33=0.93"}</M>. 2S: the level is <M>{"\\sqrt{0.405}=0.636"}</M>, the shrink factor to it 0.7071, and the state <M>{"0.7071(1.2)+0.2929(0.6)=1.024"}</M>. With 0.64 as the guess, <M>{"0.6+0.32=0.92"}</M>. Only 2S made a second call. A common slip is to use the halfway state 1.024 as the start of the final step; the step always starts from <M>{"x=1.2"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. The same budget — core"}</H3>
<Prose>A guided model runs its network twice for every guess (once with the condition, once without). You may spend 36 network evaluations per sample, and the grid ends with a jump to 0. How many steps can Euler, 2M, Heun and 2S take? A colleague compares all four at 18 steps each. Say who is favoured and by how much.</Prose>
<details><summary>Hint</summary><Prose>First turn network evaluations into calls to the guided denoiser. Heun and 2S need <M>{"2N-1"}</M> calls for <M>{"N"}</M> steps.</Prose></details>
<details><summary>Solution</summary><Prose>36 evaluations are 18 calls. Euler and 2M take 18 steps. For Heun and 2S, <M>{"2N-1\\le18"}</M> gives <M>{"N=9"}</M>, which uses 17 calls, 34 evaluations. At 18 steps each, Heun and 2S use 35 calls or 70 evaluations, almost twice the 36 of the other two.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Translate a state — core"}</H3>
<Prose>A DDPM-style network is at a step with <M>{"\\bar\\alpha_t=0.2"}</M> and state <M>{"x_t=0.9"}</M>. Give <M>{"\\sigma"}</M>, <M>{"x"}</M> and <M>{"\\lambda"}</M> in this lesson’s convention, and the time and state of the flow-matching path that this point lies on. The network predicts <M>{"\\hat\\varepsilon=0.7"}</M>. What is <M>{"D"}</M>?</Prose>
<details><summary>Hint</summary><Prose>For flow matching solve <M>{"(1-t)/t=\\sigma"}</M>. The guess is <M>{"D=x-\\sigma\\hat\\varepsilon"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"\\sigma=\\sqrt{0.8/0.2}=2"}</M>, <M>{"x=0.9/\\sqrt{0.2}=2.012"}</M>, <M>{"\\lambda=-\\log2=-0.693"}</M>. Flow matching: <M>{"t=1/(1+\\sigma)=1/3"}</M>, with state <M>{"x\\,t=0.671"}</M>. The guess is <M>{"2.012-2(0.7)=0.612"}</M>, a clean value, so it is the same number in every convention.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Churn and shared noise in new settings — deeper"}</H3>
<Prose>(a) The denoiser is exact, but to save steps the sampler starts at <M>{"\\sigma=5"}</M> from pure noise instead of at 80. Would you add churn with 99 calls? With 15? (b) Someone compares 40 steps with 400 steps, both with <M>{"S_{\\text{churn}}=30"}</M> divided among all steps. Compute <M>{"\\gamma"}</M> for each. Do the two runs add noise as intended? (c) Two ancestral runs, with 25 and with 50 steps, use the same starting noise and the same random seed for the noise on the way. Are they on the same random path? For a long step from 4 to 1 and two short ones, 4 to 2 to 1, give the weights with which the short steps’ noises enter the long one, and check that the variance comes out right.</Prose>
<details><summary>Hint</summary><Prose>For (a), compare what churn repairs with what it costs when steps are long. For (b), remember the cap. For (c), noise added on arrival at level <M>{"\\sigma_j"}</M> has variance <M>{"\\sigma_j^2(1-r)"}</M>, with <M>{"r"}</M> taken over the step that added it.</Prose></details>
<details><summary>Solution</summary><Prose>(a) With 99 calls, yes: the start is wrong, the denoiser is right everywhere below, and the steps are short enough. With 15 calls, no: each step is long and churn makes it longer. Run with the functions of <Id>{"churn.py"}</Id>, 50 Heun steps give <M>{"W_1=0.024"}</M> without churn and 0.003 with churn 20, as close as fresh data; 8 steps give 0.048 without and 0.084 with it. (b) <M>{"30/40=0.75"}</M> is over the cap, so <M>{"\\gamma=0.414"}</M>; <M>{"30/400=0.075"}</M> is under it. The short run adds less than was asked for, <M>{"40\\times0.414=16.6"}</M> instead of 30, so the comparison changes the churn as well as the steps. (c) No. The same seed gives the same list of draws, but they are used at different levels: draw 2 belongs to the second of 25 steps in one run and the second of 50 in the other. The weights are <M>{"\\sigma'^2/\\sigma_j^2"}</M>: ¼ for the noise added on arrival at 2 and 1 for the noise added at 1. Both short steps have <M>{"r=\\tfrac14"}</M>, so the variances are <M>{"4\\cdot\\tfrac34=3"}</M> and <M>{"\\tfrac34"}</M>, and together <M>{"3/16+3/4=0.9375"}</M>. The long step has <M>{"r=\\tfrac1{16}"}</M> and adds <M>{"1-\\tfrac1{16}=0.9375"}</M>. They agree.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Integrate the line exactly — deeper"}</H3>
<Prose>2M takes its line’s value at the middle of the step. Instead put <M>{"D(\\lambda+r)=D+r\\,D'"}</M> into the exact step and integrate. Show that the weight of <M>{"D'"}</M> is <M>{"h-1+e^{-h}"}</M>. Compare it with 2M’s weight <M>{"\\tfrac h2(1-e^{-h})"}</M> for small <M>{"h"}</M>, and evaluate both at <M>{"h=2"}</M>. Does the choice change the order?</Prose>
<details><summary>Hint</summary><Prose><M>{"\\int_0^h e^{-(h-r)}r\\,dr"}</M> can be integrated by parts. Then expand <M>{"e^{-h}=1-h+\\tfrac{h^2}2-\\tfrac{h^3}6+\\dots"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>By parts, <M>{"\\big[e^{-(h-r)}r\\big]_0^h-\\int_0^he^{-(h-r)}dr=h-(1-e^{-h})"}</M>. The expansions are <M>{"\\tfrac{h^2}2-\\tfrac{h^3}6+\\dots"}</M> and <M>{"\\tfrac{h^2}2-\\tfrac{h^3}4+\\dots"}</M>. They agree in <M>{"h^2"}</M> and differ by about <M>{"h^3/12"}</M>, the size of a second-order method’s error in one step, so the order stays 2 and only the constant changes. At <M>{"h=2"}</M> they are 1.135 and 0.865: with long steps the two are different solvers. In <Id>{"diffusers"}</Id> they are <Id>{"solver_type"}</Id> “heun” and “midpoint”; that “heun” is not the Heun sampler of this lesson.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. The noisy end — deeper"}</H3>
<Prose>A schedule ends at <M>{"\\bar\\alpha_T=0.0004"}</M>. (a) What is <M>{"\\sigma_{\\max}"}</M>? (b) The network’s noise prediction there is off by 0.01. How far off is the guess <M>{"D"}</M>? (c) Images have 10,000 values and a shared brightness of 0.3. How many standard errors is it from 0 at that level? (d) After rescaling to <M>{"\\bar\\alpha_T=0"}</M>, what does a <M>{"v"}</M>-prediction network give for <M>{"D"}</M> at the first step?</Prose>
<details><summary>Hint</summary><Prose><M>{"D=x-\\sigma\\hat\\varepsilon"}</M> multiplies an error in <M>{"\\hat\\varepsilon"}</M> by <M>{"\\sigma"}</M>. For (d) set <M>{"\\alpha_T=0"}</M> and <M>{"\\sigma_T=1"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"\\sqrt{0.9996/0.0004}=50.0"}</M>. (b) <M>{"50\\times0.01=0.5"}</M>, half the size of typical data values. The first step still uses it with a small weight if it is short, since the weight is <M>{"1-\\sigma'/\\sigma"}</M>. (c) <M>{"0.3\\times100/50=0.6"}</M>, a faint signal, but not none. (d) <M>{"D=\\alpha_Tx_T-\\sigma_Tv=-v"}</M>. No division, so a small error in <M>{"v"}</M> stays small.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Run your own benchmark — project"}</H3>
<Prose>Benchmark 2S against 2M for a different frozen network, <Id>{'load("silu-1")'}</Id>, on the even <M>{"\\log\\sigma"}</M> grid with 15, 31 and 63 calls. Use 1,000 random starts from seed 5 and a reference of your own. Your report must give model calls, randomness, solver error with the reference’s uncertainty, and limitations as separate items.</Prose>
<details><summary>Hint</summary><Prose>Start from <Id>{"choose_sampler.py"}</Id>. Use <Id>{"steps_for"}</Id> to turn calls into steps, and run the reference twice with different step counts.</Prose></details>
<details><summary>Solution</summary><Prose>With starts <Id>{"80 * default_rng(5).standard_normal(1000)"}</Id> and 1,024 Heun steps on the Karras grid as the reference, which moves by 0.000003 when its steps double, the mean solver errors are: 2S 0.0390, 0.0121, 0.0036; 2M 0.0313, 0.0063, 0.0016. The medians are 2S 0.0212, 0.0057, 0.0015; 2M 0.0253, 0.0041, 0.0009. A complete report says: calls 15, 31 and 63 for both (8, 16 and 32 steps for 2S); randomness only in the starts, shared by both; 2M closer on average at every budget, though 2S has the smaller median at 15 calls, so a few samples carry its mean. Limitations: one network, one grid, one set of starts, one-dimensional data; and none of these numbers says how good the network’s samples are.</Prose></details></div>
</section>
<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2206.00364">Karras, Aittala, Aila and Laine, Elucidating the Design Space of Diffusion-Based Generative Models</a> (2022). Uses this lesson’s convention. Read sections 3 and 4 for the grid, Heun and churn, and look at how each choice is tested with the network held fixed.</li>
<li><a href="https://arxiv.org/abs/2211.01095">Lu and colleagues, DPM-Solver++</a> (2022). Sections 3 to 5 after section 6 here: the derivation with a general signal scale, and why guidance troubles high-order solvers.</li>
<li><a href="https://arxiv.org/abs/2305.08891">Lin, Liu, Li and Yang, Common Diffusion Noise Schedules and Sample Steps Are Flawed</a> (2023). Short, with pictures of the brightness problem and a comparison of timestep spacings.</li>
<li><a href="https://epubs.siam.org/doi/10.1137/S0036144500378302">Higham, An Algorithmic Introduction to Numerical Simulation of Stochastic Differential Equations</a> (2001). Sections 4 to 6 give runnable experiments on shared random paths, strong error and weak error.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2206.00364">Karras and colleagues (2022)</a>: equation 5 (the grid, <M>{"\\rho=3"}</M> and 7), Algorithms 1 and 2 (Heun, churn, the cap <M>{"\\sqrt2-1"}</M>), section 4 and the results with improved training (when churn helps).</li>
<li><a href="https://arxiv.org/abs/2211.01095">Lu and colleagues (2022), DPM-Solver++</a>: Proposition 4.1 (exact solution with the guess), the 2S and 2M algorithms, Proposition A.1 (order 2 and its assumptions), first order equal to DDIM, the choice of time steps.</li>
<li><a href="https://arxiv.org/abs/2206.00927">Lu and colleagues (2022), DPM-Solver</a>: Proposition 3.1 (the exact solution in log signal-to-noise), Theorem 3.2 (order).</li>
<li><a href="https://arxiv.org/abs/2204.13902">Zhang and Chen (2022), DEIS</a>: fitting error and discretisation error, the exponential integrator, extrapolation from earlier calls.</li>
<li><a href="https://arxiv.org/abs/2011.13456">Song and colleagues (2021), Score-Based Generative Modeling through SDEs</a>: the reverse SDE and the probability-flow ODE.</li>
<li><a href="https://arxiv.org/abs/2010.02502">Song, Meng and Ermon (2021), DDIM</a>: the deterministic sampler.</li>
<li><a href="https://arxiv.org/abs/2306.14878">Xu and colleagues (2023), Restart Sampling</a>: Theorems 1 and 2 (contraction of earlier error against step error).</li>
<li><a href="https://arxiv.org/abs/2305.08891">Lin and colleagues (2023)</a>: terminal signal-to-noise ratios of common schedules, rescaling, <M>{"v"}</M>-prediction, timestep spacing.</li>
<li><a href="https://arxiv.org/abs/2302.04867">Zhao and colleagues (2023), UniPC</a> and <a href="https://arxiv.org/abs/2404.14507">Sabour, Fidler and Kreis (2024), Align Your Steps</a>.</li>
<li><a href="https://epubs.siam.org/doi/10.1137/S0036144500378302">Higham (2001)</a>: sections 4 to 6 (grouped increments, strong and weak order, sampling error).</li>
<li><a href="https://huggingface.co/docs/diffusers/api/schedulers/multistep_dpm_solver">Hugging Face diffusers, <span className="se-long-name">DPMSolverMultistepScheduler</span></a>: settings and advice on order. The page documents version 0.43; the program ran version 0.35.2, whose source was read for the grid, the rounding and the last step.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now split a sampler’s error into start, model and solver parts and say which of them you can measure on a real model; convert between diffusion conventions; measure an order and recognise why it stops; choose a grid and its two ends; derive Euler, 2S and 2M from the exact step and compare them at equal calls; predict when added noise helps; compare random samplers fairly; and choose and report a sampler for a frozen model.</Prose>
<Prose>When even the best solver needs too many calls, two lessons change the model instead: <a href={flow()}>Rectified Flow &amp; Flow Matching</a> straightens the paths, and <a href={cm()}>Consistency Models &amp; Distillation</a> learns the whole path in one call.</Prose></section>
</div> };
