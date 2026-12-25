import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ArrivalFigure, CurveFigure, DepthWidthFigure, DeskFigure, GuessFigure, LookFigure, MixFigure, PileFigure, SheetFigure, StepSweepFigure, ViewsFigure } from '../../components/lesson-labs/monte-carlo-td-reading-flow/MctFigures.jsx';
import { LookLab, PileLab, ViewsLab } from '../../components/lesson-labs/monte-carlo-td-reading-flow/MctLabs.jsx';
import { Table } from '../../components/lesson-labs/monte-carlo-td-reading-flow/MctShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/mc-td/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A branch of several blocks. It has a heading, says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="mct-branch" aria-label={`Deeper branch: ${title}`}><p className="mct-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on after the line that closes this branch, at “{next}”.</p>{children}<p className="mct-branch-end">End of the deeper branch.</p></section>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const mdp = topic('mdps-bellman-equations-dynamic-programming'), iteration = topic('value-iteration-policy-iteration'), control = topic('q-learning-sarsa'), exploring = topic('exploration-vs-exploitation-greedy-ucb-thompson-sampling'), offPolicy = topic('on-policy-off-policy-importance-sampling');

export default { title: 'Monte Carlo & Temporal Difference (TD) Methods', readTime: '~70 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mct-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Policies, returns, state values and the Bellman expectation equation, as in MDPs, Bellman Equations & Dynamic Programming; values computed from a known model, as in Value Iteration & Policy Iteration; expectation and variance; the average of random samples, as in Monte Carlo Methods & MCMC.">Learn the values of a fixed policy from finished episodes alone: by averaging what followed, by leaning on the next guess, or by a mixture of both. Find out what each way gets wrong and when.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the sentence below the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 6 and section 8, and skip every part marked “Deeper”. Section 7 asks when two ways of computing the same thing agree, and can wait.</Prose>

<Prose>A customer leans on the counter of a repair shop and asks: “How many hours of work until my radio is ready?” Nobody in the shop has a table of chances. What they have is a drawer of finished job sheets, each with the steps of one radio and the hours that every step took. How do you get from the drawer to an answer?</Prose>

<H2>{"1. A pile of job sheets"}</H2>
<DeskFigure />
<Prose>This is what really happens in our shop, which is invented. A radio that arrives by post is unpacked first (Post, 1 hour). One handed in over the counter needs nothing (Counter, 0 hours). Then it is tested (Test, 1 hour). Half of the tests are passed, and the radio is gone. Otherwise it is repaired (Fix, 2 hours) and tested again. The arrows carry the hours and, after Test, the chance 0.5 of each way.</Prose>
<Prose>The states are Post, Counter, Test and Fix. The reward of a step is its hours of work. The discount <M>{"\\gamma"}</M>, a number from 0 to 1, says how much later rewards count: a reward that comes <M>{"k"}</M> steps after the next one is multiplied by <M>{"\\gamma^k"}</M>. Here an hour is an hour, whenever it comes, so <M>{"\\gamma = 1"}</M>. That is allowed because every job ends with probability 1. (Here a larger number only means more work. If we wanted to choose the best way of working, the hours would get a minus sign.) The return <M>{"G_t"}</M> is then the work that remains at step <M>{"t"}</M>, and the value <M>{"v_\\pi(s)"}</M> is its mean when the job is in state <M>{"s"}</M>. The shop always works in the same way: its policy <M>{"\\pi"}</M> is fixed and there is nothing to choose. A decision process with its policy fixed is a Markov reward process, as in <a href={mdp}>MDPs, Bellman Equations & Dynamic Programming</a>.</Prose>
<Prose>With the chances from the drawing you could solve the Bellman equation</Prose>
<Equation>{"v_\\pi(s) = \\mathbb{E}_\\pi[R_{t+1} + \\gamma\\, v_\\pi(S_{t+1}) \\mid S_t = s]"}</Equation>
<Prose>and get 5 hours for Post, 4 for Counter, 4 for Test and 6 for Fix. We keep these four numbers aside, to check our estimates. The shop does not know them. It sees only sheets like this one: Post, Test, Fix, Test, gone, with 1, 1, 2 and 1 hours. A finished sheet is an <strong>episode</strong>. Estimating the values of a fixed policy is called <strong>prediction</strong>, and it is all we do here. Finding a better policy is another task, called control.</Prose>
<Prose>The sheets come from the policy that we want to judge. If they came from another policy, they would need a correction; see <a href={offPolicy}>On-Policy, Off-Policy & Importance Sampling</a>.</Prose>
<Prose>A value is a mean of returns. So which returns does a sheet contain?</Prose>

<H2>{"2. Average what really followed"}</H2>
<SheetFigure />
<Prose>Fill in the returns from the back. The last test took 1 hour and nothing followed, so its return is 1. The repair before it: 2 + 1 = 3. Then 1 + 3 = 4, and 1 + 4 = 5 for Post. Each number needs only the one after it: <M>{"G_t = R_{t+1} + \\gamma G_{t+1}"}</M>.</Prose>
<Prose>Do this for every sheet, collect the returns of each state and take their mean. This is <strong>Monte Carlo prediction</strong>. It uses the idea of <a href={topic('monte-carlo-methods-mcmc-metropolis-hastings-hmc-nuts', '#1-turn-a-question-into-a-random-average')}>turning a question into a random average</a>, and nothing about the shop has to be known.</Prose>
<Prose>You need not keep the old returns. Let <M>{"N(s)"}</M> count the returns of state <M>{"s"}</M> so far, the new one included. Then the mean moves a little towards each new return:</Prose>
<Equation>{"V(s) \\leftarrow V(s) + \\frac{1}{N(s)}\\,\\bigl[G_t - V(s)\\bigr]"}</Equation>
<Prose><M>{"V"}</M> is our estimate and <M>{"v_\\pi"}</M> the truth. The number that the estimate is moved towards is the <strong>target</strong>, here <M>{"G_t"}</M>. The fraction in front is the <strong>step size</strong>. You can also use a constant step size <M>{"\\alpha"}</M>. Then recent sheets count more than old ones, which helps when the shop changes over time.</Prose>
<H3>{"A state that comes back"}</H3>
<Prose>Test appears twice on our sheet, with the returns 4 and 1. Which of them count?</Prose>
<ul>
<li><strong>First-visit</strong> Monte Carlo takes one return per sheet, the one of the first visit: 4.</li>
<li><strong>Every-visit</strong> Monte Carlo takes all of them: 4 and 1, with the mean 2.5.</li>
</ul>
<Prose>Both reach the truth when the number of sheets grows without limit. With few sheets they differ. The table is exact, worked out over all possible jobs, not simulated.</Prose>
<Table caption="Estimate at Test after some jobs. The true value is 4; the error is the mean squared error" headings={['Jobs', 'First visit: mean', 'First visit: error', 'Every visit: mean', 'Every visit: error']} rows={[['1', '4.00', '18.00', '2.50', '6.75'], ['2', '4.00', '9.00', '3.00', '5.34'], ['6', '4.00', '3.00', '3.57', '2.96'], ['7', '4.00', '2.57', '3.62', '2.67']]} />
<Prose>The first-visit mean is right on average for any number of jobs. The every-visit mean is too low at first, because a long job brings its many small late returns into the same average. This is an <strong>estimator bias</strong>, and it fades as jobs are added. Still, the every-visit error is the smaller one with up to 6 jobs. With 7 it is the larger one. An estimate can be biased and yet closer.</Prose>
<Prose>Monte Carlo has two weak points. It must wait: until the job is finished, there is no return. And it takes in all the luck of a job: from Test the return is 1 hour for half of the jobs and 10 hours or more for one in eight; its variance is 18. Could a single step teach us something at once?</Prose>

<H2>{"3. Learn from the next guess"}</H2>
<GuessFigure />
<Prose>Look at the Bellman equation again. The value of a state is the mean of the next reward plus the value of the next state. We do not know that value, but we have a guess for it: <M>{"V"}</M>. So take one real step and use the guess for the rest:</Prose>
<Equation>{"V(S_t) \\leftarrow V(S_t) + \\alpha\\, \\delta_t"}</Equation>
<Equation>{"\\delta_t = R_{t+1} + \\gamma V(S_{t+1}) - V(S_t)"}</Equation>
<Prose>This is <strong>TD(0)</strong>, the simplest <strong>temporal-difference</strong> method. Its target is <M>{"R_{t+1} + \\gamma V(S_{t+1})"}</M>, and <M>{"\\delta_t"}</M> is the <strong>TD error</strong>: how much one step has surprised us. To use one guess as part of the target for another is called <strong>bootstrapping</strong>. When the job has ended, no work remains, so the value after the end is 0, always.</Prose>
<Prose>Here is one pass over the sheet with <M>{"\\alpha = 0.5"}</M>. All values start at 0.</Prose>
<Table caption="TD(0) on one sheet" headings={['Step', 'Target', 'TD error', 'New value']} rows={[['Post, 1 h, to Test', '1 + 0 = 1', '1 − 0 = 1', 'Post 0.5'], ['Test, 1 h, to Fix', '1 + 0 = 1', '1 − 0 = 1', 'Test 0.5'], ['Fix, 2 h, to Test', '2 + 0.5 = 2.5', '2.5 − 0 = 2.5', 'Fix 1.25'], ['Test, 1 h, gone', '1 + 0 = 1', '1 − 0.5 = 0.5', 'Test 0.75']]} />
<Prose>Look at the third step. Fix already uses the 0.5 that Test learned a moment before, in the same job. Post does not: it was updated when nothing was known about Test, and the next sheet that starts at Post will bring the news. TD passes knowledge back one step at a time.</Prose>
<Prose>In code, the two methods differ only in the target:</Prose>
<CodeBlock language="python" filename="two_targets.py">{`# Monte Carlo: wait for the end of the sheet, then use what followed
V[state] += alpha * (G - V[state])

# TD(0): use the next reward and the guess for the next state
ahead = 0.0 if terminated else V[after]
V[state] += alpha * (reward + gamma * ahead - V[state])`}</CodeBlock>
<Prose>So there are two separate questions about any update: how far does it follow the real steps, and how many of the possible next states does it look at?</Prose>
<DepthWidthFigure />
<Prose>Dynamic programming, as in <a href={iteration}>Value Iteration & Policy Iteration</a>, averages over all next states, so it needs their chances. TD and Monte Carlo take the one that happened. In depth, dynamic programming and TD stop after one step and use the guess, while Monte Carlo goes on to the end. The fourth corner follows every path to the end, which is rarely possible.</Prose>
<FlowCheck prompt="A radio is on the bench. It has failed its first test and is being repaired. Which of the two methods has already learned something from this job?"><Prose>TD(0). It has used the finished steps, for example Test with 1 hour and the guess for Fix. Monte Carlo has no return yet, because the job is not over.</Prose></FlowCheck>
<Prose>TD learns sooner, but its target contains a guess. How much harm can a wrong guess do?</Prose>

<H2>{"4. What bias means here, and how far to look"}</H2>
<Prose>Suppose our guess for Test is 2.5 and stays there for a moment. From Fix, the next step is always the same: 2 hours, then Test. So the target is always 2 + 2.5 = 4.5. The true value is 6. The target is wrong by −1.5 every time, and more sheets do not help as long as the guess stays.</Prose>
<Prose>That is <strong>target bias</strong>: hold <M>{"V"}</M> fixed, take the mean of the target over everything that can happen, and subtract the true value. For TD(0) it is the mean error of the guess at the next state, times <M>{"\\gamma"}</M>:</Prose>
<Equation>{"\\begin{aligned}&\\text{bias at } s = \\\\ &\\ \\gamma\\,\\mathbb{E}_\\pi[V(S_{t+1}) - v_\\pi(S_{t+1}) \\mid S_t = s]\\end{aligned}"}</Equation>
<Prose>The Monte Carlo target is <M>{"G_t"}</M> itself. Its mean is <M>{"v_\\pi(s)"}</M>, so its target bias is 0, but it carries the full variance of the job. TD(0) from Fix has no variance at all, and all of the bias.</Prose>
<Prose>“Bias” now has two meanings in this lesson, and a third comes in section 8. The estimator bias of section 2 belongs to an average over a small pile. The target bias belongs to a single target, and it shrinks as <M>{"V"}</M> gets better. In <a href={topic('bias-variance-tradeoff-learning-curves')}>Bias-Variance Tradeoff & Learning Curves</a> the average was taken over training sets; here it is taken over what can happen after one state.</Prose>
<H3>{"Look two steps ahead, or n"}</H3>
<Prose>Between one step and the whole job there is a scale. With two real rewards before the guess, the target is</Prose>
<Equation>{"G_t^{(2)} = R_{t+1} + \\gamma R_{t+2} + \\gamma^2 V(S_{t+2})"}</Equation>
<Prose>and with <M>{"n"}</M> of them</Prose>
<Equation>{"\\begin{aligned}G_t^{(n)} = {}& R_{t+1} + \\gamma R_{t+2} + \\dots \\\\ &+ \\gamma^{n-1} R_{t+n} + \\gamma^n V(S_{t+n})\\end{aligned}"}</Equation>
<Prose>This is the <strong>n-step return</strong>. (Sutton and Barto write <M>{"G_{t:t+n}"}</M>.) If the job ends within the <M>{"n"}</M> steps, no guess is needed and it is simply <M>{"G_t"}</M>. If the record is cut off after <M>{"k"}</M> rewards while the job goes on, with <M>{"k"}</M> smaller than <M>{"n"}</M>, the target is those <M>{"k"}</M> rewards, discounted, plus <M>{"\\gamma^k V(S_{t+k})"}</M>, the guess for the last state seen. With <M>{"n = 1"}</M> it is the target of TD(0), and with <M>{"n"}</M> as long as the job it is Monte Carlo. An n-step method has to wait <M>{"n"}</M> steps before it can update a state.</Prose>
<LookFigure />
<Prose>The drawing shows the target from Test when we know nothing yet, so <M>{"V"}</M> is 0 everywhere. For each <M>{"n"}</M>, the squared bias and the variance add up to the mean squared error of one target. One step ahead: always 1, while the truth is 4, so the squared bias is 9 and the variance 0. To the end: no bias, variance 18. In between, three steps are best, with 2.25 + 2.25 = 4.5.</Prose>
<Prose>Is three a good choice in general? Improve the guess and see.</Prose>
<Prose>When is a long look worth its noise? In this lab, first raise the quality of <M>{"V"}</M> from 0% to 100% of the true values, then change the start.</Prose>
<LookLab />
<Prose>From Test, a guess at half of the truth already makes one step the best choice (4.5), and at 90% it stays so (7.38, against 18 for the full return). A good guess is worth more than a long look. When <M>{"V"}</M> is exactly right, no <M>{"n"}</M> has any bias. So the best <M>{"n"}</M> is not a fixed property of the shop. It changes while <M>{"V"}</M> is learning.</Prose>
<Prose>There is a guarantee behind this. Take the mean of the n-step target in every state. Its largest error is at most <M>{"\\gamma^n"}</M> times the largest error of <M>{"V"}</M>. With <M>{"\\gamma < 1"}</M> a longer look therefore has a smaller bound. With <M>{"\\gamma = 1"}</M>, as in our shop, the factor is 1 and promises nothing. There it is the ending of the jobs that helps: the more jobs have ended within <M>{"n"}</M> steps, the less the guess counts.</Prose>
<Prose>All this is about one target, not about a whole course of learning. That comes in section 8.</Prose>
<Program file="look_ahead.py" />
<Output file="look_ahead.py: output, last lines">{`V is 90% of the true values
  n = 1     0.09 +  7.29 =  7.38
  n = 2     0.04 +  7.84 =  7.88
  n = 3     0.02 + 11.77 = 11.79
  n = 4     0.01 + 12.33 = 12.34
  n = 6     0.00 + 14.87 = 14.87
  n = 8     0.00 + 16.28 = 16.29
  n = end   0.00 + 18.00 = 18.00

one-step target from Fix when V(Test) = 2.5: mean 4.50, variance 0.00`}</Output>
<Prose>The bias goes away as <M>{"V"}</M> learns. So if we may read the same sheets again and again, do all methods end with the same answer?</Prose>

<H2>{"5. Same sheets, two final answers"}</H2>
<Prose>Eight sheets lie in the drawer. One radio came by post and passed at once. Seven came over the counter, with 1, 0, 2, 0, 0, 3 and 0 failed tests. No new ones arrive. Read the pile again and again: add up all changes of one round, apply them together with a small step, and repeat until nothing moves. Where a method settles is its <strong>batch answer</strong>.</Prose>
<PileFigure />
<Prose>For Post, every-visit Monte Carlo settles at 2. There is one return from Post in the pile, 1 + 1 hours, and its mean is 2. TD(0) settles at 4.25. Its target from Post is always 1 + <M>{"V"}</M>(Test), and what it knows about Test comes from all eight sheets.</Prose>
<Table caption="Two batch answers from the same eight sheets" headings={['State', 'Monte Carlo', 'TD(0)', 'Truth']} rows={[['Post', '2.00', '4.25', '5'], ['Counter', '3.57', '3.25', '4'], ['Test', '3.14', '3.25', '4'], ['Fix', '5.00', '5.25', '6']]} />
<Prose>Neither has made a mistake. They answer two different questions.</Prose>
<ul>
<li><strong>Batch Monte Carlo</strong> gives each state the mean of its own returns. No other table is closer to the returns in the pile: the sum of the squared gaps <M>{"(G_t - V(S_t))^2"}</M> is 225.4, and 231.8 for the answer of TD.</li>
<li><strong>Batch TD(0)</strong> stops when the TD errors of each state add up to 0. Written out, that is a Bellman equation in which the chances and the mean rewards have been counted from the pile. So batch TD gives the <em>exact</em> values of the counted model. Here 6 of 14 tests failed, so the counted chance is 6/14, and the values follow.</li>
</ul>
<Prose>Counted shares are the model that makes the observed steps most probable, a <a href={topic('maximum-likelihood-map-estimation')}>maximum likelihood estimate</a>. To compute as if this estimate were the truth is called <strong>certainty equivalence</strong>. TD never writes the model down, but it ends where the model would lead. This holds for a table with one number per state, when every state occurs in the pile, the sheets are finished, and the step is small enough.</Prose>
<Prose>Is the gap at Test of the same kind? No. Every job in the pile passes through Test, so no sheet is left out there. The <em>first-visit</em> average at Test is 3.25, exactly the answer of TD. The every-visit average is 3.14, because Test comes back on some sheets and the small late returns are averaged in, as in section 2.</Prose>
<Prose>How can the same sheets give two final answers? Take sheets out of the pile, or let the one radio from Post fail more often, and watch the row for Post.</Prose>
<PileLab />
<Prose>With only sheets that passed at once, all answers are equal, because all jobs look the same. Take out the sheet from Post and that row is empty: neither method can value a state it has never seen. Let the radio from Post fail four times. Monte Carlo jumps to 14, while TD moves only to 5.75, because for TD this is one sheet among eight.</Prose>
<H3>{"Which answer should you trust?"}</H3>
<ArrivalFigure />
<Prose>That depends on whether Test really says all that matters. In the upper part of the drawing it does: this is our shop, but with only one job in eight by post. We drew many fresh piles and measured the typical error at Post (the root mean square). TD is far better at all four sizes that we tried: with 20 sheets 0.94 hours against 2.95. It can use the counter jobs for Post, because a radio on the test bench has the same future wherever it came from.</Prose>
<Prose>In the lower part this is not true. Radios sent by post are damaged more often: they fail a test with chance 0.6, the others with 0.4. The sheet says only “Test”. The state leaves out something that matters for the future, so it is not a Markov state (see <a href={topic('stochastic-processes-markov-chains-brownian-motion-poisson', '#2-choose-a-state-that-remembers-enough')}>Choose a state that remembers enough</a>). TD mixes both kinds in one value for Test and tends to 5.25 for Post, however many sheets you collect. The truth is 6.5. Monte Carlo at Post does not care what “Test” hides. It averages what followed Post, and it reaches 6.5.</Prose>
<Prose>Even so, with 5 or 20 sheets TD is closer in this shop too: 1.64 against 1.92 with 20. Its answer is wrong but steady. With 80 sheets Monte Carlo is ahead. The best repair is neither method but a better state: write “Test, by post” and “Test, by counter”.</Prose>
<p className="mct-deeper"><strong>Deeper: what TD does not minimise.</strong> It is tempting to say that batch TD makes the squared TD errors as small as possible. It does not. For our pile that sum is 94.5 for TD, 91.7 for Monte Carlo, and 27.0 at its smallest, with the values 2, 1, 1 and 1.5 for Post, Counter, Test and Fix. These are poor values. Around the loop from Test to Fix and back, the two TD errors always add up to 3 hours, whatever <M>{"V"}</M> says. Squaring rewards you for splitting them evenly, 1.5 and 1.5, and that says nothing about the hours that remain. TD needs the errors to cancel in each state, not to be small.</p>
<Program file="batch_answers.py" />
<Output file="batch_answers.py: output">{`                          Post Counter   Test    Fix   gaps to returns   TD errors
Monte Carlo              2.000  3.571  3.143  5.000         225.4           91.7
TD(0)                    4.250  3.250  3.250  5.250         231.8           94.5
least squared TD error   2.000  1.000  1.000  1.500         409.5           27.0
TD(0), 5,000 replays     4.250  3.250  3.250  5.250

typical error at Post (root mean square), Monte Carlo and TD
state is enough, 1 job in 8 by post
     5 sheets:  3.96  1.86   mean estimate 5.18 5.01   piles used 999 of 2000
    20 sheets:  2.95  0.94   mean estimate 4.86 5.01   piles used 1860 of 2000
    80 sheets:  1.41  0.48   mean estimate 5.01 4.99   piles used 2000 of 2000
  1000 sheets:  0.37  0.12   mean estimate 4.98 4.99   piles used 200 of 200
arrival matters, half by post
     5 sheets:  4.00  2.45   mean estimate 6.54 5.30   piles used 1944 of 2000
    20 sheets:  1.92  1.64   mean estimate 6.55 5.26   piles used 2000 of 2000
    80 sheets:  0.91  1.37   mean estimate 6.48 5.24   piles used 2000 of 2000
  1000 sheets:  0.25  1.26   mean estimate 6.48 5.24   piles used 200 of 200`}</Output>
<Prose>A pile without any sheet from Post gives no answer for Post. The last column shows how many piles could be used.</Prose>
<Prose>One step or the whole job, a guess or the full noise: so far you had to choose one <M>{"n"}</M>. Why not use all of them?</Prose>

<H2>{"6. Mix every look-ahead"}</H2>
<MixFigure />
<Prose>Take the first step of our sheet. It has four targets: one, two and three steps ahead, and to the end. Give the first the weight <M>{"1 - \\lambda"}</M>, each next one <M>{"\\lambda"}</M> times the weight before, and all that is left to the full return. With <M>{"\\lambda = 0.8"}</M> that is 0.2, 0.16, 0.128 and 0.512, together 1. The mixture is the <strong>lambda-return</strong> <M>{"G_t^\\lambda"}</M>. With all guesses at 0 it is 0.2 · 1 + 0.16 · 2 + 0.128 · 4 + 0.512 · 5 = 3.592.</Prose>
<Prose>You never need to list the targets. The same number comes from one scan from the back:</Prose>
<Equation>{"\\begin{aligned}G_t^\\lambda = R_{t+1} + \\gamma\\bigl[&(1-\\lambda)V(S_{t+1}) \\\\ &+ \\lambda G_{t+1}^\\lambda\\bigr]\\end{aligned}"}</Equation>
<Prose>At each next state you trust the guess with the share <M>{"1 - \\lambda"}</M> and go on with the share <M>{"\\lambda"}</M>. On our sheet, from the back: 1; then 2 + 0.8 · 1 = 2.8; then 1 + 0.8 · 2.8 = 3.24; then 1 + 0.8 · 3.24 = 3.592. The scan needs a number to start from, the lambda-return after the last step. It is 0 when the job has ended. When the record was only cut off, it is <M>{"V"}</M> of the last state seen. With <M>{"\\lambda = 0"}</M> only the first target is left, the one of TD(0). With <M>{"\\lambda = 1"}</M> only the full return is left, which is Monte Carlo. Do not confuse <M>{"\\lambda"}</M> with <M>{"\\gamma"}</M>: <M>{"\\gamma"}</M> says how much later rewards are worth, <M>{"\\lambda"}</M> how far we follow real steps before we trust a guess.</Prose>
<Prose>This is the <strong>forward view</strong>: each state looks ahead. It has to wait for the end of the job. There is a second way, which does not wait.</Prose>
<ViewsFigure />
<Prose>In the <strong>backward view</strong> each state keeps a mark that fades, its <strong>eligibility trace</strong> <M>{"z_t(s)"}</M>. At the start of every episode all marks are 0. At each step all marks are multiplied by <M>{"\\gamma\\lambda"}</M>, and the state you are in gets 1 more:</Prose>
<Equation>{"z_t(s) = \\gamma\\lambda\\, z_{t-1}(s) + \\begin{cases}1 & s = S_t\\\\ 0 & \\text{else}\\end{cases}"}</Equation>
<Prose>Then comes the TD error of this step. Every state takes a share of it, as large as its mark:</Prose>
<Equation>{"V(s) \\leftarrow V(s) + \\alpha\\, \\delta_t\\, z_t(s) \\quad \\text{for all } s"}</Equation>
<Prose>This is <strong>TD(λ)</strong>. A surprise at the last test now reaches Post at once, with the weight 0.512, instead of waiting for the next sheet. In the drawing, each visit has its own mark. A table has one trace per state, so the two marks of Test, 0.64 and 1, add up to 1.64. This kind of trace is called <strong>accumulating</strong>. A <strong>replacing</strong> trace would be set back to 1 at each visit.</Prose>
<Prose>Let us check it on our sheet, with <M>{"V = 0"}</M> held still until the end. The TD errors are then just the hours: 1, 1, 2, 1. The marks of Post are 1, 0.8, 0.64 and 0.512. So the sum for Post is 1 + 0.8 + 1.28 + 0.512 = 3.592, the lambda-return from above. Both views give the same change.</Prose>
<Prose>But that was with <M>{"V"}</M> held still. The point of traces is to change <M>{"V"}</M> at every step. Is the answer still the same?</Prose>

<H2>{"7. When the two views agree"}</H2>
<Prose>An <strong>offline</strong> update keeps <M>{"V"}</M> as it is during the job and applies the whole change at the end. An <strong>online</strong> update changes <M>{"V"}</M> after every step. (This is not “offline RL”, which means learning from a fixed set of data.) Here is one step size, <M>{"\\alpha = 0.5"}</M>, on our sheet:</Prose>
<Table caption="Values after one sheet, lambda = 0.8, step size 0.5, all values 0 at the start" headings={['Way', 'Post', 'Test', 'Fix']} rows={[['forward, offline', '1.796', '2.120', '1.400'], ['backward, offline', '1.796', '2.120', '1.400'], ['backward, online', '1.572', '1.090', '1.050']]} />
<Prose>Offline, both views agree. Online, they do not, and the largest difference is at Test, the state that came twice. After the first visit its value has already moved, so the later TD errors are smaller. To measure the gap, take the four differences as one vector and divide its length by the length of the offline change. At step size 0.5 the gap is 36%, at 0.1 it is 6.2%, at 0.01 it is 0.6%. Smaller steps make the two views meet.</Prose>
<Prose>When do the two views agree? Move through the sheet step by step. Then switch to the sheet that passed at once, and then let <M>{"V"}</M> change only at the end.</Prose>
<ViewsLab />
<Prose>The full answer, for a table with one number per state:</Prose>
<Table caption="Forward and backward view: what is compared, and the result" headings={['Case', 'Result']} rows={[['Offline, accumulating trace', 'Exactly equal at the end of the episode, for any lambda and step size, repeated states or not'], ['Online, lambda = 0', 'Equal at every step: all of them are TD(0)'], ['Online, no state comes twice in the episode', 'Equal to the offline result at the end, for accumulating and replacing traces'], ['Online, a state comes back, lambda above 0', 'Only close; the relative gap goes to 0 with the step size'], ['True online TD against the online forward view (see the deeper branch)', 'Exactly equal after every step, for any lambda and step size']]} />
<Prose>Accumulating traces have a danger, too. With <M>{"\\lambda = 1"}</M> and <M>{"\\gamma = 1"}</M>, a state visited ten times in one episode has a mark of 10, and its step is ten times as large as you think. In our experiments below, runs with large steps and <M>{"\\lambda"}</M> near 1 grew without limit.</Prose>
<Branch title="why offline is exact, and a trace that is exact online" next="The complete program">
<Prose>Hold <M>{"V"}</M> fixed. Subtract <M>{"V(S_t)"}</M> from the backward scan for <M>{"G_t^\\lambda"}</M>, and add and subtract <M>{"\\gamma V(S_{t+1})"}</M>:</Prose>
<Equation>{"\\begin{aligned}G_t^\\lambda - V(S_t) = \\delta_t + \\gamma\\lambda\\,\\bigl[&G_{t+1}^\\lambda \\\\ &- V(S_{t+1})\\bigr]\\end{aligned}"}</Equation>
<Prose>The bracket is the same thing one step later. After the last step the bracket is 0, at an end and at a cut alike. So use the line again and again, and you get a sum of TD errors:</Prose>
<Equation>{"G_t^\\lambda - V(S_t) = \\sum_{k=t}^{T-1} (\\gamma\\lambda)^{k-t}\\,\\delta_k"}</Equation>
<Prose>The forward change of a state <M>{"s"}</M> adds these sums over all its visits <M>{"t"}</M>. Now swap the order. Go through the TD errors one by one and ask how often each is counted for <M>{"s"}</M>: once for every visit <M>{"t \\le k"}</M>, with the weight <M>{"(\\gamma\\lambda)^{k-t}"}</M>. The sum of these weights is exactly <M>{"z_k(s)"}</M>. So the two changes are equal.</Prose>
<Prose>The proof needs one thing online updates break. The <M>{"V(S_{t+1})"}</M> inside <M>{"\\delta_t"}</M> and the <M>{"V(S_{t+1})"}</M> subtracted in <M>{"\\delta_{t+1}"}</M> must be the same number. If a state on the way changes in between, they are not.</Prose>
<Prose>One can turn the question around: is there a forward view that uses only the data up to now? Yes. After each step, go back to the start of the episode and update every visited state again, with a lambda-return that ends at the present step. This is the <strong>online forward view</strong>. Done literally it is slow. <strong>True online TD(λ)</strong> gives exactly the same values after every step, at the cost of an ordinary trace. The trace is called <strong>dutch</strong>; for the current state, and with <M>{"z"}</M> already faded by <M>{"\\gamma\\lambda"}</M>:</Prose>
<Equation>{"z(S_t) \\leftarrow z(S_t) + 1 - \\alpha\\, z(S_t)"}</Equation>
<Prose>The update has a small correction. Let <M>{"V'"}</M> be the value that the step before used for the present state, and <M>{"d = V(S_t) - V'"}</M>. For the first step of an episode <M>{"V'"}</M> can be 0: the result is the same for any choice.</Prose>
<Equation>{"\\begin{aligned}V(s) &\\leftarrow V(s) + \\alpha(\\delta_t + d)\\, z(s) \\\\ V(S_t) &\\leftarrow V(S_t) - \\alpha\\, d\\end{aligned}"}</Equation>
<Prose>With <M>{"\\lambda = 1"}</M> it equals constant-step Monte Carlo in which the visits are updated one after the other at the end of the episode. Offline TD(1) equals Monte Carlo in which all changes are added up first. These two are different when a state comes back.</Prose>
</Branch>
<H3>{"The complete program"}</H3>
<Prose>Each function takes a sheet and returns new values. The next guess is set to 0 only if the job has <em>ended</em>; section 8 shows why this word matters. A second file, <a href={files + 'test_predict.py'}>test_predict.py</a>, checks every line of the table above on hundreds of random sheets.</Prose>
<Program file="predict.py" />
<Output file="predict.py: output">{`returns [5.0, 4.0, 3.0, 1.0]
first visit           Post 5.000  Counter none  Test 4.000  Fix 3.000
every visit           Post 5.000  Counter none  Test 2.500  Fix 3.000
TD(0), step 0.5       Post 0.500  Counter 0.000  Test 0.750  Fix 1.250

lambda = 0.8, step 0.5
lambda-returns [3.592, 3.24, 2.8, 1.0]
forward, offline      Post 1.796  Counter 0.000  Test 2.120  Fix 1.400
backward, offline     Post 1.796  Counter 0.000  Test 2.120  Fix 1.400
backward, online      Post 1.572  Counter 0.000  Test 1.090  Fix 1.050
true online           Post 1.828  Counter 0.000  Test 1.330  Fix 1.450

gap between offline and online, as a share of the offline change
  step 0.5    35.7%
  step 0.1     6.2%
  step 0.01    0.6%`}</Output>

<H2>{"8. Step sizes, cut-off jobs and measured runs"}</H2>
<H3>{"How large should a step be?"}</H3>
<Prose>Let <M>{"\\alpha_k"}</M> be the step size of the <M>{"k"}</M>-th update of a state. The classic conditions are</Prose>
<Equation>{"\\sum_{k=1}^{\\infty} \\alpha_k = \\infty, \\qquad \\sum_{k=1}^{\\infty} \\alpha_k^2 < \\infty"}</Equation>
<Prose>The first says that the steps together can cover any distance, so a bad start can be forgotten. The second says that they shrink fast enough for the noise to die out. If both hold, every state is updated without end, there is one number per state, the rewards have a finite variance, and either <M>{"\\gamma < 1"}</M> or every episode ends with probability 1, then TD(0) reaches <M>{"v_\\pi"}</M> with probability 1.</Prose>
<Prose>These conditions are about the far future. They do not say which steps are good after 100 jobs. So we ran TD(0) on the repair desk, 200 times with 3,000 new jobs each. The error is the root mean square over the four states.</Prose>
<Table caption="Median error of TD(0) on the repair desk after some jobs, 200 runs" headings={['Step at update k', '10 jobs', '100 jobs', '1,000 jobs', '3,000 jobs']} rows={[['1 / k', '1.89', '0.85', '0.40', '0.28'], ['1 / k to the power 0.7', '1.35', '0.34', '0.12', '0.08'], ['10 / (9 + k)', '2.04', '0.49', '0.13', '0.07'], ['always 0.1', '3.76', '0.57', '0.53', '0.55'], ['always 0.02', '4.60', '2.83', '0.20', '0.19'], ['1 / k squared', '2.94', '2.86', '2.86', '2.86']]} />
<ul>
<li><strong>1/k</strong> meets both conditions, and for Monte Carlo it gives the plain mean. For TD it is slow. The first targets were built on bad guesses, and in a plain mean they keep their full vote for ever.</li>
<li><strong>Steps that fall more slowly</strong> meet the conditions as well and forget the early targets. From 100 jobs on they did best here; with only 10 jobs, 10/(9 + k) is still behind 1/k. We chose their constants, 0.7, 10 and 9, by hand before an earlier trial of the same table and did not tune them.</li>
<li><strong>1/k squared</strong> breaks the first condition. All its steps together are only 1.64 long, and it stops far from the goal.</li>
<li><strong>Constant steps</strong> break the second. The error falls fast and then stays at a level set by the step size: the values keep moving with every new job. That is a fault in a shop that never changes, and useful in one that does.</li>
</ul>
<H3>{"A job that is cut off is not a job that has ended"}</H3>
<Prose>Suppose the sheets have room for four steps only. A long job is <strong>truncated</strong>: the sheet stops, but the work goes on. That is different from <strong>terminated</strong>, when the radio is gone. Jobs begin at Post or Counter, equally often. The true value of Test is 4.</Prose>
<Table caption="Values learned from sheets cut after 4 steps (mean of 100 runs of 3,000 jobs)" headings={['Way of learning', 'Post', 'Test']} rows={[['truth', '5', '4'], ['TD(0), next guess kept at a cut', '5.01', '4.00'], ['TD(0), a cut read as an end', '3.50', '2.50'], ['Monte Carlo, a cut read as an end', '3.50', '2.00'], ['Monte Carlo, cut jobs left out', '3.00', '1.75']]} />
<Prose>At a cut, TD keeps <M>{"\\gamma V(S_{t+1})"}</M> in its target: the radio is still in some state, and that state has a value. Only at a real end is it 0. Setting it to 0 at a cut tells the program that all work is over. Here all hours are positive, so every value becomes too low.</Prose>
<Prose>Monte Carlo has no such way out, because the rest of the return was never seen. Leaving the cut jobs out looks careful, but it makes things worse. The jobs that are cut are the long ones. This rule about ends and cuts is one line in the program and a common silent mistake. <a href={topic('rl-environment-contracts-termination-evaluation', '#3-the-value-after-the-last-step')}>RL Environment Contracts</a> treats it in full.</Prose>
<Program file="step_sizes.py" />
<Output file="step_sizes.py: output, last lines">{`records cut after 4 steps, jobs from Post or Counter: mean of 100 runs
                                   Post Counter  Test   Fix
exact                              5.00  4.00  4.00  6.00
TD, cut read as an end             3.50  2.50  2.50  4.51
TD, next value kept                5.01  4.01  4.00  6.01
Monte Carlo, cut jobs left out     3.00  2.00  1.75  3.00
Monte Carlo, cut read as an end    3.50  2.50  2.00  3.00`}</Output>
<H3>{"Which look-ahead learns fastest?"}</H3>
<Prose>Section 4 looked at one target. Now we let the methods learn, in three small worlds whose exact values we can compute. In the <strong>long walk</strong> there are 19 states in a row. You start in the middle and step to either side with equal chance; one end pays −1, the other +1. This is Example 7.1 of <a href="http://incompleteideas.net/book/the-book-2nd.html">Sutton and Barto</a>, with the same measure of error. The <strong>short walk</strong> is the same with 5 states. Their Exercise 7.3 asks whether a smaller walk would favour another <M>{"n"}</M>; here we can see it. The <strong>courier grid</strong> is the 3 by 4 grid of <a href={mdp}>MDPs, Bellman Equations & Dynamic Programming</a>, with a fixed policy that makes the best move with chance 0.8 and otherwise one of the four moves at random. Unlike there, each episode starts in a random cell, so that every state gets visits; many episodes are therefore shorter than from the usual start. Here a policy with real choices is judged, and the learner never sees the map.</Prose>
<Prose>We measure the error as the root mean square over the states, averaged over the first 10 episodes of the walks and the first 30 on the grid. The step size matters a lot, and each method needs its own:</Prose>
<StepSweepFigure />
<Prose>This is the long walk. Each method does best with some middle one of the twelve steps we tried, and gets worse far from it on both sides. With <M>{"n = 1"}</M> the best is 0.66. With the full return it is 0.02, and 0.015 is as good. We come back to this very small step below. If you compare methods at one common step size, you mostly measure whose best step you happened to pick.</Prose>
<Prose>So we tried twelve step sizes for every method on 50 tuning runs, kept the best one, and then scored it on 200 new runs. All methods saw the same episodes. We had tried the long walk and the grid with other random numbers before we fixed these rules; the short walk was added before its first run.</Prose>
<CurveFigure />
<Prose>“To end” is the full return, learned at the end of the episode with one update for <em>every</em> visit, and “mix 0.8” is TD(λ) with <M>{"\\lambda = 0.8"}</M> and accumulating traces, changing <M>{"V"}</M> after every step.</Prose>
<ul>
<li>On the long walk the middle wins. The median error is 0.254 for <M>{"n = 4"}</M>, 0.354 for <M>{"n = 1"}</M> and 0.484 for the full return. An episode has 99 steps on average. A likely reason for the slow start of <M>{"n = 1"}</M>: TD(0) carries the news from the ends inwards one state at a time. What holds the full return back is tested below.</li>
<li>On the short walk <M>{"n = 1"}</M> wins, with 0.217, and every longer look is worse. Only the number of states has changed. That fits the reason just given: here the news has no long way to go.</li>
<li>On the grid, all medians lie between 1.59 and 1.73, against 3.28 for the starting guess. An episode has fewer than five steps on average, so a look of 8 steps is nearly always the full return. <M>{"n = 2"}</M> and <M>{"n = 4"}</M> are slightly ahead of <M>{"n = 1"}</M>. For the full return against <M>{"n = 1"}</M>, the 95% interval of the difference holds 0, so we cannot say which of the two is better.</li>
</ul>
<Prose>So “<M>{"n = 4"}</M> is best” is not a rule. What we can say is this: try a few values, including both ends, give each its own step size, and measure. The mixture with <M>{"\\lambda = 0.8"}</M> was close to the best on the long walk and on the grid, and behind <M>{"n = 1"}</M> on the short walk.</Prose>
<H3>{"Why does the full return need such a small step?"}</H3>
<Prose>On the long walk, a state that is reached at all is visited 7.5 times in an episode on average. In the walks the only reward comes at the end, so all these visits have the same return. With an update for every visit, one episode pulls <M>{"V"}</M> many times towards the same number, as if you had taken a much larger step. If that is the cause, updating only at the first visit should allow larger steps and give a smaller error.</Prose>
<Prose>We added this test after we had seen the results above. It uses new episodes, the same twelve steps and the same way of choosing one.</Prose>
<Table caption="Full return with every visit or only the first: chosen step and median error, 200 runs" headings={['World', 'Every visit: step', 'Every visit: error', 'First visit: step', 'First visit: error', 'TD(0): error']} rows={[['long walk', '0.02', '0.477', '0.28', '0.372', '0.356'], ['short walk', '0.05', '0.400', '0.19', '0.341', '0.218'], ['courier grid', '0.12', '1.661', '0.12', '1.689', '1.663']]} />
<Prose>On the long walk, the step for first visits is twelve times as large, and the error is clearly smaller. On the short walk it is smaller too. On the grid a state is visited only 1.5 times, and there the 95% interval of the difference holds 0. So on the long walk the repeated visits explain most of the gap between the full return and TD(0). On the short walk they explain only about a third of it. TD(0) stays ahead on both, by a little on the long walk and clearly on the short one. We did not test what makes up the rest. The program is <a href={files + 'first_visit.py'}>first_visit.py</a>, and this is its <a href={files + 'first_visit.txt'}>output</a>.</Prose>
<H3>{"The program of the runs"}</H3>
<Program file="learning_curves.py" />
<Output file="learning_curves.py: output, the long walk">{`walk, 19 states: 99.2 steps in an episode, V = 0 has error 0.548
  arm             step  median  middle half      minus n = 1       minus to the end
  n = 1           0.66   0.354  0.349 to 0.362  +0.000 to +0.000  -0.142 to -0.126
  n = 2           0.66   0.269  0.250 to 0.298  -0.081 to -0.073  -0.220 to -0.202
  n = 4           0.43   0.254  0.233 to 0.287  -0.096 to -0.086  -0.234 to -0.216
  n = 8           0.28   0.271  0.244 to 0.303  -0.082 to -0.071  -0.219 to -0.202
  n = 16          0.12   0.305  0.281 to 0.334  -0.050 to -0.040  -0.187 to -0.171
  n = to the end  0.02   0.484  0.445 to 0.527  +0.126 to +0.142  +0.000 to +0.000
  lambda = 0      0.66   0.354  0.349 to 0.362  +0.000 to +0.000  -0.142 to -0.126
  lambda = 0.4    0.66   0.263  0.245 to 0.289  -0.088 to -0.081  -0.227 to -0.210
  lambda = 0.8    0.28   0.251  0.230 to 0.283  -0.098 to -0.089  -0.236 to -0.219
  lambda = 0.9    0.19   0.278  0.256 to 0.310  -0.072 to -0.062  -0.209 to -0.193
  lambda = 1      0.02   0.495  0.461 to 0.531  +0.137 to +0.152  +0.008 to +0.012
  runs that overflowed: 0`}</Output>
<Prose>The last two columns are 95% intervals for the mean difference between two methods on the same runs. The <a href={files + 'learning_curves.txt'}>full output</a> has all three worlds.</Prose>
<H3>{"When there is not one number per state"}</H3>
<Prose>With a table, the target bias fades: as <M>{"V"}</M> improves at the next state, so does the target. With thousands of states you share a few adjustable numbers among them, and then <M>{"V"}</M> may not be able to be right everywhere. Some bias stays, however long you train. This is the third meaning of the word. For values that are linear in their adjustable numbers, with data from the policy itself, TD(λ) still settles, but near the best fit and not on it, and the guaranteed distance is largest for <M>{"\\lambda = 0"}</M>. With data from another policy it can even grow without limit. <a href={topic('dqn-rainbow-extensions')}>DQN & Rainbow Extensions</a> takes this up.</Prose>

<H2>{"9. Choose a method"}</H2>
<Table caption="Four ways to value a fixed policy" headings={['Question', 'Dynamic programming', 'Monte Carlo', 'TD(0)', 'n steps or TD(λ)']} rows={[['Needs the chances', 'yes', 'no', 'no', 'no'], ['Learns before the episode ends', 'needs no episodes', 'no', 'after each step', 'after n steps; TD(λ) after each step'], ['Tasks that never end', 'yes, with discount below 1', 'no', 'yes', 'yes'], ['What can mislead it', 'a wrong model', 'luck, cut episodes', 'wrong guesses, a state that hides something', 'both, in part'], ['Extra memory', 'the model', 'one episode', 'none', 'n steps, or one trace per state']]} />
<Prose>If the state says all that matters, start with TD and a small look-ahead. If you doubt the state and have many finished episodes, compare with Monte Carlo: a gap that stays when the pile grows is a warning about your state. If you have few states and a fixed pile of finished episodes, count the model and solve it with <code>numpy.linalg.solve</code>. That is the batch answer of TD without any step size.</Prose>
<Prose>And the customer at the counter? “About four hours of work, on average.” The drawer gives this number in two ways: average the hours that followed Counter on the sheets, or take the mean hours of each step and add the value of the next state. Our eight sheets say 3.57 hours by the first way and 3.25 by the second. With more and more sheets both come close to 4. It is a mean, not a promise: half of the radios need only one hour.</Prose>
<Prose>Libraries usually offer the scan from the back. In RLax, DeepMind’s collection of such functions for JAX, it is <code>lambda_returns</code>. We read its source in December 2026 but did not run it, because it is not installed here. It takes one discount per step, and this is where the end of an episode goes: the discount is 0 when the task has ended and <M>{"\\gamma"}</M> otherwise, also at a cut.</Prose>
<CodeBlock language="python" filename="rlax_route.py (not run here)">{`import rlax

# One entry per step t = 0 ... T-1 of a sheet:
#   r_t         the reward that followed step t
#   discount_t  0 if the job ended with this step, otherwise gamma
#   v_t         V(state after step t)
targets = rlax.lambda_returns(r_t, discount_t, v_t, lambda_=0.8)`}</CodeBlock>
<Prose>Two ideas from here return in other lessons. The sum of faded TD errors in section 7 is, with a value function as the starting point, the generalised advantage estimate used to train policies. <a href={topic('baselines-advantage-estimation-gae', '#6-mix-every-look-gae')}>Baselines, Advantage Estimation & GAE</a> derives it, and <a href={topic('rlhf-reinforcement-learning-from-human-feedback', '#7-assign-credit-along-the-prefix')}>RLHF</a> uses it for text. And control repeats prediction with improvement: estimate the values of the present policy, make the policy a little better, estimate again.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"10. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Waiting and talking — warm-up"}</H3>
<Prose>A call to a help line goes back and forth between Wait and Talk. One call: Wait −4, Talk 5, Wait 0, Talk 3, Wait −5, Talk 14, end. The numbers are rewards, and the discount is 0.5. Compute all six returns, then the first-visit and every-visit averages. Then start again from <M>{"V = 0"}</M> and do the first four steps of TD(0) with step size 0.5.</Prose>
<details><summary>Hint</summary><Prose>Begin with the last Talk. For TD, use the newest value of the next state each time.</Prose></details>
<details><summary>Solution</summary><Prose>From the back: 14, then −5 + 7 = 2, 3 + 1 = 4, 0 + 2 = 2, 5 + 1 = 6, and −4 + 3 = −1. First visit: Wait −1, Talk 6. Every visit: Wait (−1 + 2 + 2)/3 = 1, Talk (6 + 4 + 14)/3 = 8. TD(0): Wait goes to −2 (target −4). Talk has the target 5 + 0.5 · (−2) = 4 and goes to 2. Wait has the target 0 + 0.5 · 2 = 1 and goes from −2 to −0.5. Talk has the target 3 − 0.25 = 2.75 and goes from 2 to 2.375.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Draft, Check, Sign — core"}</H3>
<Prose>A contract goes through Draft, Check and Sign, always in this order, and is then done. Rewards are days, without discount. Four records: (Draft 2, Check 1, Sign 3), (Draft 4, Check 3, Sign 1), (Check 5, Sign 2) and (Check 3, Sign 6). Compute the batch answers of Monte Carlo and TD(0) for all three states. In which state do they differ, and why not in the others? Then a fifth record comes in, for a contract that was already checked elsewhere: (Sign 8). Before you compute, say which answers will move.</Prose>
<details><summary>Hint</summary><Prose>For TD, take the mean number of days of each step and add the value of the next one. For the second question: whose Sign records can Check use?</Prose></details>
<details><summary>Solution</summary><Prose>Sign: both 3, the mean of 3, 1, 2 and 6. Check: the returns are 4, 4, 7 and 9, mean 6; TD has 3 + 3 = 6. Draft: the returns are 6 and 8, mean 7; TD has 3 + 6 = 9. In Sign nothing follows, so both average the same rewards. In Check both use the same four records, because every Sign in the pile came from a Check. Draft has only two records of its own, but TD also uses the two that began at Check. With the fifth record, Monte Carlo changes only Sign, to 4; Draft stays 7 and Check 6. For TD, Sign becomes 4, and the news travels back: Check 7, Draft 10. Now Check differs as well, because one Sign did not come from a Check.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The impossible till — core"}</H3>
<Prose>A shop logs its visits one after the other. Each minute in the queue costs 1. Paying brings 5 and ends the visit, so the value of Pay must be 5. The program says 6.5. When the two visits are logged in the other order, it says 7. Find the fault, repair it with one line, and give the right values.</Prose>
<CodeBlock language="python" filename="visits.py">{`log = [("Queue", -1, False), ("Pay", 5, True),
       ("Queue", -1, False), ("Queue", -1, False), ("Pay", 5, True)]
G, found = 0, {"Queue": [], "Pay": []}
for state, reward, ended in reversed(log):
    G = reward + G
    found[state].append(G)
print({state: sum(gains) / len(gains) for state, gains in found.items()})`}</CodeBlock>
<details><summary>Hint</summary><Prose>Write down G for each line of the log, from the bottom. What does the upper “Pay” get, and from whom?</Prose></details>
<details><summary>Solution</summary><Prose>The scan runs on from one visit into the visit before it. The upper Pay gets 5 plus the 3 of the next customer. The order matters because each visit takes over the return of the visit logged after it. Start again at each end: put <code>if ended: G = 0</code> before the line that adds the reward. Then Pay is 5, and Queue is (4 + 3 + 4)/3 = 3.67. A good test for such a program is to shuffle the episodes: the averages must not change.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A longer look — core"}</H3>
<Prose>X leads to Y, Y to Z, and Z to the end. The reward from X is 2 or 6, from Y 0 or 2, from Z 0 or 10, each with chance one half and independent of the others. There is no discount. The present guesses are <M>{"V(X) = 9"}</M>, <M>{"V(Y) = 6"}</M> and <M>{"V(Z) = 3"}</M>. For the target from X, compute bias and variance with one step, two steps, and to the end. What is surprising, and why does it happen?</Prose>
<details><summary>Hint</summary><Prose>First find the true values. The variances of independent rewards add up, and a fixed guess has no variance.</Prose></details>
<details><summary>Solution</summary><Prose>True values: Z 5, Y 1 + 5 = 6, X 4 + 6 = 10. One step: mean 4 + 6 = 10, bias 0, variance 4. Two steps: mean 4 + 1 + 3 = 8, bias −2, variance 4 + 1 = 5. To the end: mean 10, bias 0, variance 4 + 1 + 25 = 30. Two steps are worse than one in both parts. A longer look does not lean on a better guess by itself; it leans on another one. The guess for Y happens to be right and the guess for Z is not. The guess for X plays no part.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Trust some guesses more — stretch"}</H3>
<Prose>You trust <M>{"V"}</M> in some states and not in others. So <M>{"\\lambda"}</M> is now a list with one number per state: on arriving in state <M>{"s"}</M>, the forward view goes on with the share <code>lam[s]</code> and stops at the guess with the rest. Change <code>lambda_returns</code> and the offline case of <code>backward</code> in predict.py. Which number must fade the marks at each step? Test it on random sheets, some finished and some cut off.</Prose>
<details><summary>Hint</summary><Prose>In the forward scan, the state that decides is the state after the step. When the backward view arrives there, that state is the present one.</Prose></details>
<details><summary>Solution</summary><Prose>The marks must fade by <M>{"\\gamma"}</M> times the number of the state you have just arrived in, not of the one you left. With the wrong one the test fails as soon as the numbers differ. The forward scan starts from <M>{"V"}</M> of the last state if the sheet was cut. If it starts from 0, finished sheets still pass and cut ones fail.</Prose>
<CodeBlock language="python" filename="trust_per_state.py">{`import numpy as np
from predict import next_value

def forward(sheet, V, alpha, lam, gamma):
    _, _, after, terminated = sheet[-1]
    change, G = np.zeros(len(V)), next_value(V, after, terminated)   # 0 only at a real end
    for state, reward, after, terminated in reversed(sheet):
        share = 0.0 if terminated else lam[after]
        ahead = next_value(V, after, terminated)
        G = reward + gamma * ((1 - share) * ahead + share * G)
        change[state] += alpha * (G - V[state])
    return change

def backward(sheet, V, alpha, lam, gamma):
    change, z = np.zeros(len(V)), np.zeros(len(V))
    for state, reward, after, terminated in sheet:
        delta = reward + gamma * next_value(V, after, terminated) - V[state]
        z *= gamma * lam[state]
        z[state] += 1.0
        change += alpha * delta * z
    return change

rng = np.random.default_rng(0)
for i in range(500):
    states = rng.integers(4, size=rng.integers(1, 9)).tolist()
    last = None if i % 2 else int(rng.integers(4))       # finished, or cut off in some state
    sheet = [(s, rng.normal(), a, a is None) for s, a in zip(states, states[1:] + [last])]
    V, lam = rng.normal(size=4), rng.random(4)
    assert np.allclose(forward(sheet, V, 0.3, lam, 0.9), backward(sheet, V, 0.3, lam, 0.9))
print("equal on 250 finished and 250 cut sheets")`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three claims — core"}</H3>
<Prose>Judge each claim, with a reason or a small example. (a) “We now count minutes instead of hours, so all rewards are 60 times larger. TD(0) starts from 0 as before, so we need a step size 60 times smaller.” (b) “The one-step target always varies less than the full return.” (c) “The shop changed its routine after 900 jobs, and the true value went from 4 to 8. With steps of 1/k, the Monte Carlo average has caught up once there are as many new jobs as old ones.”</Prose>
<details><summary>Hint</summary><Prose>(a) Follow one update in both units. (b) What if the guesses differ a lot between next states that are really worth the same? (c) What is the average of 900 old and 900 new returns?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Wrong. With all rewards 60 times larger and a start at 0, every target, error and value is 60 times larger, and the step size stays as it is. Only a start other than 0 must be changed to the new unit too. (b) Wrong. Let a state lead with equal chance to two states that are both worth exactly 10, with no randomness after them. The full return does not vary. If the guesses are 0 and 20, the one-step target has the variance 100. (c) Wrong. The average is then about 6, halfway. All returns have the same vote, and even after 8,100 new jobs it is about 7.6. A constant step of 0.02 would have forgotten the old routine almost completely after 900 jobs, at the price of values that never stop moving.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="http://incompleteideas.net/book/the-book-2nd.html">Sutton and Barto, Reinforcement Learning: An Introduction</a>, second edition, free from the authors. The chapters on Monte Carlo methods, temporal-difference learning, n-step bootstrapping and eligibility traces cover this lesson at book length.</li>
<li><a href="https://link.springer.com/article/10.1007/BF00115009">Sutton (1988), Learning to Predict by the Methods of Temporal Differences</a>. The paper that gave the methods their name. Its random walk is the ancestor of ours, and it shows what repeated presentation of the same episodes leads to.</li>
<li><a href="https://arxiv.org/abs/1512.04087">Van Seijen and colleagues (2016), True Online Temporal-Difference Learning</a>. Read sections 2 to 4 after section 7 here.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Sutton and Barto, second edition, 2020 printing: sections 5.1 (first and every visit), 2.5 with equation 2.7 (step-size conditions), 6.1 (TD(0) and the three targets), 6.3 with Examples 6.3 and 6.4 (batch answers, certainty equivalence), 7.1 with equation 7.3 and Example 7.1 (n-step returns, their largest error, the walk of 19 states), Figure 8.11 (depth and width), 12.1 and 12.2 with Exercises 12.3 and 12.4 (the lambda-return, traces, why the offline views agree), 12.4 and 12.5 (the online forward view and true online TD).</li>
<li><a href="https://link.springer.com/article/10.1007/BF00115009">Sutton (1988)</a>: TD(1) and the changes per sequence, repeated presentations and maximum likelihood.</li>
<li><a href="https://arxiv.org/abs/1512.04087">Van Seijen and colleagues (2016)</a>: the online forward view, the dutch trace, the case without repeated states.</li>
<li>Tsitsiklis and Van Roy (1997), An Analysis of Temporal-Difference Learning with Function Approximation, IEEE Transactions on Automatic Control 42(5): convergence of TD(λ) with linear values, the step-size conditions and the bound on the error that stays.</li>
<li>Kearns and Singh (2000), Bias-Variance Error Bounds for Temporal Difference Updates, COLT: bounds for n steps and for λ. They are upper limits, not exact errors.</li>
<li><a href="https://github.com/google-deepmind/rlax/blob/master/rlax/_src/multistep.py">RLax, multistep.py</a>: the source of <code>lambda_returns</code>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'worlds.py'}>worlds.py</a> and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now estimate the values of a fixed policy from finished episodes; do a step of TD(0) by hand and say which part of its target is real and which is guessed; work out bias and variance of a target; say what batch Monte Carlo and batch TD each answer, and when the answer of TD is wrong; compute a lambda-return with one scan and with traces, and say exactly when the two agree; and pick a step size and treat a cut-off episode correctly.</Prose>
<Prose>In one line: Monte Carlo trusts what happened, TD trusts what it already believes about the next state, and <M>{"n"}</M> and <M>{"\\lambda"}</M> set the mixture.</Prose>
<Prose>Lessons that build on this one: <a href={exploring}>Exploration vs Exploitation</a> asks how to act while you are still learning. <a href={offPolicy}>On-Policy, Off-Policy & Importance Sampling</a> values one policy with episodes from another. <a href={control}>Q-Learning & SARSA</a> uses TD steps to find a better policy.</Prose>
</section>
</div> };
