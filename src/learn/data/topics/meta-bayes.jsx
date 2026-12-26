import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CoverCurveFigure, FanFigure, PlayedBackFigure, SameAnswerFigure, SideBySideFigure, StepFigure, TwoBumpsFigure } from '../../components/lesson-labs/meta-bayes-reading-flow/MbayFigures.jsx';
import { BeliefLab, ParticlesLab, PlayBackLab } from '../../components/lesson-labs/meta-bayes-reading-flow/MbayLabs.jsx';
import { Table } from '../../components/lesson-labs/meta-bayes-reading-flow/MbayShared.jsx';
import results from '../meta-bayes-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/meta-bayes/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const problem = topic('meta-learning-problem-formulation'), maml = topic('maml-model-agnostic-meta-learning'), bayes = topic('bayesian-inference-conjugate-priors'), pacbayes = topic('pac-bayes-bounds-for-meta-learning'), calibration = topic('calibration-conformal-prediction'), mixture = topic('gaussian-mixture-models-gmm-em-algorithm'), ensembles = topic('ensemble-methods-stacking'), variational = topic('variational-inference'), implicit = topic('implicit-maml-imaml'), neural = topic('conditional-neural-processes-cnp-neural-processes'), gp = topic('gaussian-processes-gp'), overfitting = topic('meta-overfitting-when-meta-learning-helps'), shift = topic('meta-learning-evaluation-task-shift-adaptation-baselines'), testing = topic('hypothesis-testing-confidence-intervals');

const percent = v => `${(100 * v).toFixed(1)}%`, minus = v => v.toFixed(2).replace('-', '−');
const answers = [['one adapted answer (MAML)', 'one answer'], ['the same with one measured width', 'one answer, measured width'], ['five adapted answers from five redrawn books', 'five answers'], ['one bell from plain averages', 'bell'],
  ['two fitted bells', 'two bells'], ['the book itself', 'the book itself'], ['5 particles with push, 100 steps, on the fitted bells', 'particles, 100 steps, push'], ['network that writes one bell', 'network, one bell'], ['network that writes two bells', 'network, two bells']];
const compared = [['belief that knows both makers (the best possible)', '95.0%', '95.0%', '−4.51', '95.0%', '−4.51'], ...answers.map(([name, key]) => {
  const large = results.compare['1000'][key], small = results.compare['100'][key];
  return [name, percent(large[0]), percent(large[1]), minus(large[3]), percent(small[1]), minus(small[3])];
})];
const sizes = ['5', '10', '20', '50', '100', '400'].map(n => { const [bell, , crowd] = results.first[n]; return [n, percent(bell[0]), minus(bell[2]), percent(crowd[0]), minus(crowd[2])]; });
const averaged = ['5', '10', '20', '50'].map(n => { const [bell, many] = results.first[n]; return [n, percent(bell[0]), minus(bell[2]), percent(many[0]), minus(many[2])]; });

export default { title: 'Bayesian Meta-Learning (BMAML, VERSA)', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mbay-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Tasks, support sets and the pull toward the family, as in Meta-Learning Problem Formulation; a learned start and a few gradient steps, as in MAML (Model-Agnostic Meta-Learning); a bell-shaped belief that is updated by data, as in Bayesian Inference & Conjugate Priors.">Learn how sure two or three examples of a new task allow you to be, how past tasks supply that sureness, why one adapted answer hides it, and how to check that a stated range is honest.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8 without the parts marked “Deeper”.</Prose>

<Prose>A customer puts an old clock on the counter of your repair shop. You test it for three days, and it gains 2, 3 and 4 minutes. The customer is leaving for a month and asks one thing: how far off will it be when I come back? Three minutes a day makes ninety minutes. But how sure are you? Three readings are few, and they would look just as tidy if the clock really gained one minute a day, or four.</Prose>

<H2>{"1. Three readings that agree"}</H2>
<Prose>A clock has a <strong>habit</strong>: the minutes that it gains on an average day. The habit may be negative; then it loses time. On top of that every day has its own <strong>wobble</strong>. So two different things are unknown about the coming month: what the habit is, and how the thirty days will wobble.</Prose>
<Prose>They behave differently. Wobbles partly cancel: over 30 days they grow only like <M>{"\\sqrt{30}"}</M>. A mistake about the habit is repeated every day, so after 30 days it is 30 times as large.</Prose>
<FanFigure />
<Prose>The narrow fan is what you get if you settle on one habit and only doubt the days. The wide fan also doubts the habit. The customer needs the honest one of the two. We shall see that the wide fan is it, and that three readings alone could never have told you so.</Prose>
<Prose>What does “95% sure” mean here? Not that this one clock will behave. It means: if you state such a range for a hundred clocks like this, about 95 of them come back inside it.</Prose>
<Prose>The words of <a href={problem}>Meta-Learning Problem Formulation</a> fit. Each clock is a task, its three readings are the support set (<M>{"K = 3"}</M>), and the result after the month is the question that we shall be examined on. What the shop has besides the readings is its book of past clocks: the past tasks.</Prose>
<Prose>Here is where this lesson goes. The past tasks supply the sureness. MAML’s single adapted answer throws it away. Particles (BMAML) and a network that writes a belief (VERSA) are two ways to get it back. And in this small shop two much simpler ways do as well as any network that we train, or better: fit a shape to the past habits, or look up similar clocks in the book. We shall say when they stop being possible.</Prose>

<H2>{"2. What the book knows"}</H2>
<Prose>The book holds past clocks. For each of them there are three readings and how far off it was 30 days later. That is 33 days in all, so the habit of a past clock is known well: divide its total gain by 33. Two plain averages now say all we need.</Prose>
<ul><li><strong>How much do days of one clock differ?</strong> The spread is 2 minutes. We call it <M>{"\\sigma"}</M>.</li>
<li><strong>How much do habits of different clocks differ?</strong> They lie around 0 with a spread of 2 minutes. We call this one <M>{"\\sigma_{\\text{task}}"}</M>, and the centre <M>{"\\mu"}</M>. (The 33 days leave a little wobble in each past habit; subtract <M>{"\\sigma^2/33"}</M> from the squared spread.)</li></ul>
<Prose>These are the true values of clocks that we invented, so that every answer can be compared with the truth. A real book gives estimates, and section 8 asks what a small book does to them.</Prose>
<Prose>Before the first reading, the book already says something about the clock on the counter: its habit is probably within 4 minutes of 0. That is a <strong>belief before</strong>. The readings turn it into a <strong>belief after</strong>. Textbooks say prior and posterior. (In <a href={pacbayes}>PAC-Bayes Bounds for Meta-Learning</a> the same two words are shares that set a price and need not be true. Here they are a belief about clocks, which can be right or wrong.)</Prose>
<Prose>If habits and wobbles both follow bell curves, the update is the one from <a href={bayes}>Bayesian Inference & Conjugate Priors</a>. The mean <M>{"m = 3"}</M> of the readings is pulled toward the centre of the family. The trust <M>{"w"}</M> says how far you go from the centre toward the readings:</Prose>
<Equation>{"w = \\frac{K}{K + K_0}, \\qquad K_0 = \\frac{\\sigma^2}{\\sigma_{\\text{task}}^2}"}</Equation>
<Prose>Here <M>{"K_0 = 4/4 = 1"}</M> and <M>{"w = 3/4"}</M>. The belief after is again a bell:</Prose>
<Equation>{"\\begin{aligned}\\text{middle} &= \\mu + w\\,(m - \\mu) = 2.25 \\\\ \\text{spread}^2 &= (1 - w)\\,\\sigma_{\\text{task}}^2 = 1\\end{aligned}"}</Equation>
<Prose>You have met the first line before; it gives the best single answer. The second line is new here, and it is what the customer asked for. For the month, multiply the doubt about the habit by 30 and add the wobble of 30 days:</Prose>
<Equation>{"\\begin{aligned}\\text{middle} &= 30 \\cdot 2.25 = 67.5 \\\\ \\text{spread}^2 &= 30^2 \\cdot 1 + 30 \\cdot 2^2 \\\\ &= 900 + 120 = 1020\\end{aligned}"}</Equation>
<Prose>The spread is 31.9 minutes, and 95% of a bell lies within 1.96 spreads. So tell the customer: <strong>between 5 and 130 minutes fast</strong>. Of the 1020, the habit accounts for 900.</Prose>
<Prose>Notice which numbers came from where. The readings gave only their mean and their number. The width came entirely from the two spreads, and those came from the book. Three readings of 2, 3 and 4 minutes would give ten times narrower ranges in a shop where both spreads were ten times smaller.</Prose>
<BeliefLab />
<Prose>Let the habits differ by only 0.25 minutes: the readings hardly count, and both ranges nearly agree. Let them differ by 4: the book says little and the belief sits on the readings. Then set the days ahead to 1. The two ranges are nearly the same, because the wobble of a single day hides the doubt about the habit.</Prose>

<H2>{"3. Is it honest?"}</H2>
<Prose>One clock cannot tell. Whether it comes back at 20 or at 120 minutes, both lie inside. But the book can be <strong>played back</strong>: take clocks whose month is known, show the rule only the three readings, let it state its range, then look. (They must be clocks from which the rule did not learn, or it is marked on what it has seen.) Here are twenty new ones, and two rules.</Prose>
<PlayedBackFigure />
<Prose>The left rule settles on the best habit, 2.25 for our clock, and doubts only the days. It promises 95% as well, and 7 of these 20 clocks keep the promise. With the belief it is 17 of 20. Twenty clocks are few, and another twenty would give other counts. So we calculate the shares over all possible clocks. We call this share the <strong>coverage</strong>.</Prose>
<Table caption="Clocks from this shop: how often a “95%” range holds (exact)" headings={['Days ahead', 'Range of the belief for readings 2, 3, 4', 'Range of the single answer for readings 2, 3, 4', 'Coverage of the belief', 'Coverage of the single answer']} rows={[['1', '−2.1 to 6.6', '−1.7 to 6.2', '95%', '92.0%'], ['7', '−1.4 to 32.9', '5.4 to 26.1', '95%', '76.3%'], ['30', '4.9 to 130.1', '46.0 to 89.0', '95%', '49.9%']]} />
<Prose>For a month, a promise of 95% is worth a coin toss. For tomorrow it is nearly true. The size of the mistake depends on how much the question leans on the habit, and with ever more days the coverage falls to 0. We stay with 30 days because the customer does.</Prose>
<Prose>Coverage alone is easy to cheat. “Between 1,000 minutes slow and 1,000 minutes fast” covers everything and helps nobody. So look at the <strong>width</strong> too. And a third number weighs both. Let each rule state its whole curve for the result, not only a range. When the clock comes back, read off the height of the curve at what really happened and take the logarithm. The mean over many clocks is the <strong>log score</strong>; higher is better. A curve that is too narrow is punished hard when the clock lands far outside. One that is too wide is low everywhere. On average no curve scores higher than the true one, so the score cannot be cheated.</Prose>
<Table caption="Four rules for the month, on clocks from this shop (one maker)" headings={['Rule', 'Uses', 'Coverage', 'Mean width of the range, minutes', 'Mean log score']} rows={[
  ['three readings alone, done properly', 'readings', '95%', '277', '−5.26'],
  ['the book alone', 'book', '95%', '239', '−5.53'],
  ['one adapted answer', 'readings and book', '49.9%', '43', '−7.56'],
  ['belief', 'readings and book', '95%', '125', '−4.88']]} />
<Prose>The first row uses nothing but the clock’s own readings and Student’s curve for small samples. It is honest. It is also nearly 280 minutes wide. The book alone is not much narrower, and it has the lower log score of the two. <strong>What the past buys is not honesty but a narrower honest range.</strong></Prose>
<Prose>Only differences between log scores mean something here. A lead of 0.1 says: the curve was about 10% higher at what happened (as a geometric mean).</Prose>
<div className="mbay-branch">
<p className="mbay-branch-head"><strong>Deeper: 95% of which clocks?</strong> You can go on with section 4 and lose nothing.</p>
<Prose>The 95% is an average over clocks drawn from the family. It is not a promise for each kind of clock. For a clock whose own habit is 0, the range of the belief holds in 97.4% of all cases. For a habit of 2 it is 95.1%, for 4 it is 87.6%, and for 6 only 73.4%. The pull toward the centre is a mistake for unusual clocks. Habits beyond 4 minutes are 4.6% of the family, so they weigh little in the average. Hoff (2022) treats this in general: ranges that borrow from a family keep their rate on average over the family, not for each member. The rule with the readings alone holds for every habit, and pays with its width.</Prose>
<p className="mbay-branch-end">End of the deeper part.</p>
</div>

<H2>{"4. One adapted answer"}</H2>
<Prose>The left rule of the drawing did badly. But where does it come from? It is what <a href={maml}>MAML</a> gives. MAML learns a start <M>{"\\theta"}</M> such that a few gradient steps on the support set lead to a good answer. Here an answer is one number, the habit. With squared error, a gradient step moves it some share <M>{"\\alpha"}</M> of the way from the start to the mean of the readings:</Prose>
<Equation>{"\\phi = \\theta + \\alpha\\,(m - \\theta)"}</Equation>
<Prose>Learn <M>{"\\theta"}</M> and <M>{"\\alpha"}</M> from the book so that the results of the past clocks are met as closely as possible. The best values are <M>{"\\theta = \\mu"}</M> and <M>{"\\alpha = 3/4"}</M>, which is our trust <M>{"w"}</M>. For the readings 2, 3 and 4 that gives 2.25. So <strong>the trained MAML answer is the middle of the belief</strong>. Stopping early <em>is</em> the pull toward the family: a step all the way would land on 3.</Prose>
<Prose>Grant and colleagues (2018) showed this in general, and the conditions matter.</Prose>
<Prose><strong>Statement.</strong> Take a model that is linear in its weights, squared error, and bell-shaped noise of one known size. Run a fixed number of gradient steps with a fixed step size, each on the whole support set, and let every factor “1 − step size × curvature” lie strictly between 0 and 1. Then the adapted weights are the middle of the belief after, for <em>some</em> bell-shaped belief before with its middle at the start. (The step goes back to Santos, 1996, cited there.) In directions about which the support set says nothing, the weights stay at the start.</Prose>
<Prose>Some belief, not the family’s. Which one is implied depends on the step size, on the number of steps and on the support set. It is the belief of the <em>family</em> only if start and step were learned to fit it, the support sets are as large as in training, and the family really is a bell. Take each condition away and something breaks:</Prose>
<ul><li><strong>Another number of readings.</strong> A step of 3/4 is right for three readings. For one reading it acts as if habits differed by 3.46 minutes, for ten as if they differed by 1.10. The truth is 2.</li>
<li><strong>Steps that are too long.</strong> If a factor is 0 or below, the answer lands on the readings or beyond them. After a single step, no bell-shaped belief before leads there.</li>
<li><strong>A family that is not a bell.</strong> Then the middle of the belief is a curve in <M>{"m"}</M>, and one step can only draw a line. Section 5 has such a family.</li>
<li><strong>A network in place of a linear model.</strong> The authors themselves say that the adapted point need not be the best point of any belief that was written down. They read it as belonging to an implicit one.</li></ul>
<Prose>Now suppose that all conditions hold. What is missing? Everything but the middle:</Prose>
<SameAnswerFigure />
<Prose>Two shops, the same readings, the same learned start and step, the same answer. In the first shop habits and days differ by 2 minutes, in the second by 0.2. The honest ranges are 5 to 130 minutes and 61 to 74. Squared error asked only for the best single answer, and the single answer cannot tell the two shops apart.</Prose>
<Prose>There is a simple repair, and it deserves its place. Play the book back, <em>measure</em> how far the answers miss, and use that as the width. With one maker and always three readings, this gives exactly the honest range, because then every clock is equally unclear. So do not say that MAML must be overconfident. Say that <strong>training on squared error does not hand you the width; you have to get it from the past tasks yourself</strong>.</Prose>
<Prose>One measured width fits all clocks only as long as all clocks are equally unclear. Your shop is about to lose that comfort.</Prose>
<FlowCheck prompt="With K = 3 the learned share is 3/4. Would you use the same share for a clock that was tested for only one day?"><Prose>No. For one reading the right trust is 1/(1 + 1) = 1/2. Keep the ratio of the spreads, <M>{"K_0"}</M>, and work out the share from it.</Prose></FlowCheck>

<H2>{"5. Two makers: let the book speak"}</H2>
<Prose>Imagine that the clocks come from two makers, equally common. The clocks of one lose about 1.92 minutes a day, those of the other gain 1.92, each with a spread of 0.56 around that. Nothing else has changed. The centre of all habits is still 0 and their spread is still 2, so MAML’s start, its step and all its answers stay as they were. The bell of section 2 stays as well.</Prose>
<Prose>A clock arrives with the readings −1, 0 and 1. The best single answer is 0: no error at all. What would you tell the customer?</Prose>
<TwoBumpsFigure />
<Prose>Hardly any clock of this shop has a habit near 0. The one on the counter comes from one maker or the other, and the readings do not say from which. After a month it will be about 47 minutes slow or about 47 minutes fast. The chance that it is off by less than 20 minutes is 7.7%. The single answer stands in the one place where the clock will almost surely not be.</Prose>
<Prose>Knowing both makers, the update is still easy. Treat each maker as a family of its own, update both bells as in section 2, and give each a share by how well it explains the readings. For −1, 0, 1 the shares are one half each. For 2, 3, 4 the gaining maker gets 0.999, and the range is 27 to 100 minutes. That is <em>narrower</em> than the 5 to 130 of the single bell. So the shape of the family can make you less sure or more sure.</Prose>
<Prose>Now the trap. Use the single bell for all clocks of this shop and check its coverage: 95.1%. Perfect? Look only at the clocks whose readings leave the maker open. We call a clock <strong>unclear</strong> if the mean of its readings lies within 0.7 minutes of 0. That is 15% of the clocks.</Prose>
<Table caption="Two makers, 30 days ahead (exact)" headings={['Rule', 'Coverage, all clocks', 'Coverage, unclear clocks', 'Mean width, all clocks', 'Mean log score, all clocks']} rows={[
  ['belief that knows both makers', '95.0%', '95.0%', '100', '−4.51'], ['one bell with the same two spreads', '95.1%', '83.1%', '125', '−4.88'],
  ['best single answer for each mean, one measured width', '93.8%', '74.0%', '109', '−4.75'], ['one adapted answer (MAML)', '49.4%', '12.9%', '43', '−7.56']]} />
<Prose>The bell is too narrow for the unclear clocks and too wide for the clear ones, and the two mistakes cancel in the total. With one day ahead it covers 91.9% of the unclear clocks, with seven 85.8%. The line 0.7 is not special, as the whole curve shows:</Prose>
<CoverCurveFigure />
<Prose>We chose the group by the <em>readings</em>, which you know when you make the promise. Never choose it by the truth. Among clocks that came back far from the middle of their range, even a perfect belief has a bad record. So <strong>check coverage in groups that you can recognise beforehand</strong>. (Conformal prediction, in <a href={calibration}>Calibration & Conformal Prediction</a>, repairs the total. It does not repair such groups by itself.)</Prose>
<H3>{"The simplest way to two bumps"}</H3>
<Prose>In a real shop nobody tells you that there are two makers. You could fit two bells to the past habits, as in <a href={mixture}>Gaussian Mixture Models & EM</a>. But there is an even plainer way: use <strong>the book itself</strong> as the belief before. Every past habit is a candidate for the new clock. Give each a weight by how well it explains the readings:</Prose>
<Equation>{"\\text{weight}_i \\propto \\exp\\left(-\\frac{K\\,(m - \\phi_i)^2}{2\\sigma^2}\\right)"}</Equation>
<Prose>Here <M>{"\\phi_i"}</M> is the habit of past clock <M>{"i"}</M>. The answer is the weighted crowd of these habits, each with its own thirty days of wobble. No shape is assumed and nothing is trained. If the book has two makers, the crowd has two bumps. This is a way of looking up similar past tasks. It needs the formula for how a habit makes readings, and it needs a crowd.</Prose>
<Prose>In the lab, 400 new clocks are drawn in your browser. The bell knows the true spreads. The book itself holds 100 past clocks.</Prose>
<PlayBackLab />
<Prose>Switch to “the book itself”: the band splits its width where it is needed, wide around 0 and narrow outside. Then choose “one maker”. Now the bell is the true belief, and the unclear clocks are no worse off than the others, except for luck. (With a few dozen clocks in the group, a few points up or down mean nothing.)</Prose>
<Prose>So a belief may need two bumps. A method that adapts by gradient steps ends in one point. Can it be taught to end in two?</Prose>

<H2>{"6. Several answers that push apart"}</H2>
<Prose>Keep not one answer but a handful, say five, and call them <strong>particles</strong>. Together they are the belief: each stands for one fifth. All of them adapt to the readings. Where should a particle go? Uphill, toward habits that the belief after makes more likely. The formula of section 5 gives the height of that belief at every habit, and so also its slope.</Prose>
<Prose>But uphill alone is not enough. Particles that all climb gather on the tops. Then they agree perfectly, and their agreement says nothing about how sure they should be. So add a second rule: <strong>particles that are close push each other away</strong>. The method is called Stein variational gradient descent, SVGD (Liu and Wang, 2016). Particle <M>{"i"}</M> moves by</Prose>
<Equation>{"\\begin{aligned}\\Delta\\phi_i = \\frac{\\epsilon}{P}\\sum_{j=1}^{P}\\Big[\\,&\\underbrace{k(\\phi_i, \\phi_j)\\,\\text{slope}(\\phi_j)}_{\\text{climb together}} \\\\ &+ \\underbrace{\\tfrac{2}{h}(\\phi_i - \\phi_j)\\,k(\\phi_i, \\phi_j)}_{\\text{push apart}}\\,\\Big]\\end{aligned}"}</Equation>
<Prose>Here <M>{"P"}</M> is the number of particles and <M>{"\\epsilon"}</M> the step size. “Slope” is the slope of the logarithm of the belief. And <M>{"k(\\phi_i, \\phi_j) = e^{-(\\phi_i - \\phi_j)^2/h}"}</M> says how close two particles are: 1 at the same place, nearly 0 far apart. The number <M>{"h"}</M> sets what counts as close. In our programs and in the lab it follows the particles: before each step, take the median gap between the particles (the gap 0 of each to itself is counted too), square it, and divide by <M>{"\\ln(P + 1)"}</M>. (Liu and Wang divide by <M>{"\\ln P"}</M>. The 1 keeps us from dividing by 0 when there is a single particle.)</Prose>
<Prose>One step by hand. Take the belief of section 2 (middle 2.25, spread 1), so the slope at <M>{"\\phi"}</M> is <M>{"2.25 - \\phi"}</M>. Three particles stand at 1, 2 and 4. To keep the sums short we fix <M>{"h = 1"}</M> here, and take <M>{"\\epsilon = 0.5"}</M>. The one at 1 has slope 1.25. Its neighbour at 2 is close (<M>{"k = 0.368"}</M>) and has slope 0.25; the third hardly counts. The climb is (0.5/3)·(1.25 + 0.09) = 0.22. The push from the neighbour is (0.5/3)·2·(−1)·0.368 = −0.12. So it goes to 1.10 and not to 1.22.</Prose>
<StepFigure />
<Prose>With one particle there is nothing to push, and SVGD is plain climbing to a top of the belief. More particles help only as far as they go. On this belief, whose spread is 1, and with the rule for <M>{"h"}</M>, five of them settle with a spread of 0.71 and twenty with 0.93. A few particles make a belief that is a little too narrow.</Prose>
<Prose>Does the push matter for the clocks? Give five particles the true slope for the shop with two makers, start them at evenly spaced places of the belief before, and let them run.</Prose>
<Table caption="Two makers, particles on the true slope, step size 0.1 (exact, no training)" headings={['Particles and steps', 'Coverage with push', 'Coverage without push', 'Mean log score with push', 'Mean log score without push']} rows={[
  ['5 particles, 3 steps', '91.1%', '90.2%', '−5.22', '−5.24'], ['5 particles, 100 steps', '93.3%', '84.3%', '−4.89', '−5.27'], ['5 particles, 300 steps', '93.4%', '84.3%', '−4.89', '−5.27'],
  ['20 particles, 100 steps', '95.1%', '84.4%', '−4.94', '−5.34'], ['20 particles, 300 steps', '95.4%', '83.6%', '−4.87', '−5.40']]} />
<Prose>After three steps the push hardly makes a difference, for the particles are still close to where they started. After a hundred, those without it have collapsed onto the tops. The belief itself scores −4.51, so particles remain a rough picture of it.</Prose>
<ParticlesLab />
<Prose>Set the particles to 1: whatever the push says, one answer remains. With 5 particles switch the push off and move the steps from 0 to 200. Then look at the mean 0: both bumps stay occupied even without the push, because particles stood on both sides from the start. (The middle one starts almost exactly on the pass between the bumps and slides to one side.) What is lost is the width of each bump.</Prose>
<Prose>Now set the mean to 2.5 with the push on. The readings leave little doubt about the maker, and yet two of the five particles stay on the wrong side, however many steps you allow. Together they count two fifths, while the exact belief gives that maker only 0.3%. So the stated range reaches far too low. Shares, as in section 5, would have told how little that side deserves.</Prose>
<Prose><strong>BMAML</strong> (Yoon and colleagues, 2018) puts this inside MAML. In place of one start, it learns a set of starting particles. In place of the inner gradient steps, it takes a few SVGD steps on the support set of the new task. Each particle there is a whole network.</Prose>
<Prose>We learned the starts for our clocks too: five of them, three steps, together with step size, pull and one extra width. They climbed the slope of one bell fitted to the book, not of two. In ten books of 1,000 clocks the push brought no reliable gain there: the log score was better with it in four books and worse in six. Our particles are single numbers on a simple slope that we can write down, while BMAML moves whole networks. So our result does not speak for or against it.</Prose>
<div className="mbay-branch">
<p className="mbay-branch-head"><strong>Deeper: what BMAML trains on, and our learned starts.</strong> You can go on with section 7 and lose nothing.</p>
<Prose>The starts could be trained on the score of the particles’ average prediction for the query examples. The authors warn that this may still overfit, and offer a second loss, the <strong>chaser loss</strong>. Let a first set of particles, the chaser, take <M>{"n"}</M> steps on the support set. Let a second set, the leader, go <M>{"s"}</M> steps further and also see the query examples. Then ask each chaser to be near its leader; no gradient flows through the leader. The paper used <M>{"n = s = 1"}</M>, so its leader is only one step ahead.</Prose>
<Prose>The limit case shows what to watch. If a leader has seen so much that all its particles stand on the true habit, the loss is each chaser’s own squared error. Then every particle is asked for the same single answer, and only the push keeps them apart.</Prose>
<Table caption="Learned starts, five particles and three steps, two makers: mean over ten books of 1,000 past clocks" headings={['Learned starts', 'Coverage, all clocks', 'Coverage, unclear clocks', 'Mean log score']} rows={[['learned starts, push'], ['learned starts, no push']].map(([k]) => { const v = results.compare['1000'][k]; return [k.endsWith('no push') ? 'without push' : 'with push', percent(v[0]), percent(v[1]), minus(v[3])]; })} />
<Prose>Here the starts, the step size, the pull and one extra width were learned on the log score, and the particles climbed the slope of one bell. The difference in log score, with push minus without, is −0.10 with a <a href={testing}>95% t interval</a> from −0.31 to +0.11. (Such an interval is a range for the mean, worked out from the ten differences.) Much of it comes from one book in which learning with the push went astray. Both versions end near the −4.88 of a single bell. We tried one setting only.</Prose>
<p className="mbay-branch-end">End of the deeper part.</p>
</div>
<Prose>Particles have two costs. They must be moved again for every new clock. And they climb a slope that somebody has to supply: they are only as good as the belief behind it. Could a network look at the readings and write down the belief at once?</Prose>

<H2>{"7. A network that writes its belief"}</H2>
<Prose>Yes, if you grade it the right way. Let a small network read the three readings. Let its output be not a habit but the numbers that describe a <em>belief</em> about the habit: a middle and a spread, or two of each and a share. Add thirty days of wobble, and you have a curve for the month. Now go through the past clocks. For each, look up the height of the curve at the true result, and change the weights so that the mean logarithm rises. That is the log score of section 3, now used for training.</Prose>
<Equation>{"\\max_{\\text{weights}}\\; \\frac{1}{N_{\\text{task}}}\\sum_{i=1}^{N_{\\text{task}}} \\ln \\int p(y_i \\mid \\phi)\\; q(\\phi \\mid D_i)\\, d\\phi"}</Equation>
<Prose>Here <M>{"D_i"}</M> are the three readings of past clock <M>{"i"}</M>, <M>{"y_i"}</M> is its result, and <M>{"q"}</M> is the belief that the network writes. The integral says: average over all habits that the belief allows. For bells it is a formula.</Prose>
<Prose>This is the idea of <strong>VERSA</strong> (Gordon and colleagues, 2019). Nobody writes a belief before. It enters through the past tasks: the network can score well only if it is as sure as they allow. For a new clock there is no gradient step at all, only one pass through the network.</Prose>
<Prose>What is promised? If the network can write a belief of the right shape, if there are endless past tasks, and if training finds the very best weights, then its prediction for the month is the true one. All three are ideal. The first one you can choose:</Prose>
<CodeBlock language="python" filename="the score, shortened from network.py">{`def score(net, z, off, wobble):
    # z: what the network reads
    share, habit, spread = net(z)
    # doubt about the habit, times 30,
    # plus thirty days of wobble
    var = DAYS**2 * spread**2
    var = var + DAYS * wobble**2
    miss = off[:, None] - DAYS * habit
    logs = share - miss**2 / (2 * var)
    logs = logs - log(2 * pi * var) / 2
    # one bell or two: add their heights
    return torch.logsumexp(logs, 2)`}</CodeBlock>
<Prose>We trained two networks with 16 units, one that may write one bell and one that may write two. Both are handed the mean and the spread of the readings and the wobble of a day. How strongly the weights are pulled to zero and how long to train was chosen on hidden clocks of the same book.</Prose>
<Prose>We drew ten books of 1,000 past clocks from the shop with two makers. The network with two bells comes to a mean log score of −4.53. The best possible is −4.51. It has found two makers that nobody told it about. For unclear clocks its 95% range holds in 95.0% of the cases.</Prose>
<Prose>The network with one bell gets −4.68. It has learned something clever all the same: where the readings leave the maker open, it makes its bell wider, and its coverage there is 91.5% against 83.2% for the bell from plain averages. But it cannot leave the middle empty. So it is graded on honesty and yet limited by the shape that it may write. The lead of two bells over one is 0.15 (<a href={testing}>95% t interval</a>, a range for the mean from the ten differences: 0.12 to 0.18), with a lead in all ten books. With up to three times as many steps, on the first three of these books, the scores stayed at −4.52 to −4.53 for two bells and at −4.64 to −4.65 for one.</Prose>
<Prose>In real uses the network writes a belief over the weights of a classifier or of an output layer, and it reads images. Ours writes a belief over one number. A close relative skips the task’s parameters and writes the prediction itself: <a href={neural}>Conditional Neural Processes (CNP) & Neural Processes</a>. For our clocks the two would give the same prediction.</Prose>
<div className="mbay-branch">
<p className="mbay-branch-head"><strong>Deeper: what VERSA leaves out, and what papers report.</strong> You can go on with section 8 and lose nothing.</p>
<Prose>In <a href={variational}>Variational Inference</a> a stated belief is also pulled toward a belief before by a KL divergence. VERSA’s objective has no such term. It grades only the prediction. So the prediction can be right while the belief over the parameters is not, whenever different parameters predict the same.</Prose>
<Table caption="Published measurements (read on 25 December 2026; settings differ between rows, so do not compare rows)" headings={['Source', 'Test', 'What was found']} rows={[
  ['Gordon and colleagues (2019), table 1', 'miniImageNet, 5 classes, 1 example', 'negative log score, lower is better: VERSA 1.183 ± 0.023, the same network trained by variational inference 1.328 ± 0.024'],
  ['Finn, Xu and Levine (2018), PLATIPUS, table 1', 'faces with an ambiguous label: 3 possible rules', 'rules found: MAML 1.00, PLATIPUS 1.59 or 1.94; accuracy 89.0%, 88.3%, 87.8%. MAML with added noise finds 1.89 at 84.3%'],
  ['Yoon and colleagues (2018), BMAML', 'curves, images, active learning, control', 'lower error than MAML and an ensemble of MAMLs on curves. The text judges error, accuracy and return; it reports no calibration measure'],
  ['Rothfuss and colleagues (2021), another group, table 3', 'Omniglot', 'calibration error, lower is better: BMAML 0.191 ± 0.018, MAML 0.109 ± 0.011. Accuracy: BMAML 0.764, MAML 0.693']]} />
<Prose>The last row is a warning about names. “Bayesian” in the title of a method does not make its stated chances honest. In that test BMAML was right more often than MAML, and its chances were further from the truth. Check them on your own tasks.</Prose>
<p className="mbay-branch-end">End of the deeper part.</p>
</div>

<H2>{"8. All answers on the same clocks"}</H2>
<Prose>Now all of them take the same examination: the shop with two makers, 30 days ahead. Each method learned from the same whole books, readings and month results. We drew ten books of 1,000 past clocks and ten of 100. For a given book the marks are calculated over all possible new clocks, so only the books bring chance into the table.</Prose>
<Table caption="Two makers, 30 days ahead: means over ten books of each size" headings={['Answer', 'Coverage, all clocks, 1,000 past clocks', 'Coverage, unclear clocks, 1,000 past clocks', 'Log score, 1,000 past clocks', 'Coverage, unclear clocks, 100 past clocks', 'Log score, 100 past clocks']} rows={compared} />
<SideBySideFigure />
<Prose>Read it in three steps.</Prose>
<Prose><strong>What gives only an answer is overconfident.</strong> Five adapted answers in place of one change almost nothing. One measured width repairs the total and leaves the unclear clocks at 83%.</Prose>
<Prose><strong>Shape decides the rest.</strong> Whatever can hold two bumps serves the unclear clocks well. Five particles are nearly honest there, with 92.1%, but rough: their log score of −5.07 is below that of the single bell, −4.88. (Without the push their coverage over all clocks falls from 91.9% to 83.3%.)</Prose>
<Prose><strong>Training a network buys nothing in this shop.</strong> With 1,000 past clocks the network and the book itself are level: the difference in log score is −0.008, interval −0.024 to +0.008. With 100 past clocks the book itself is ahead in all ten books, by 0.15 on average (0.09 to 0.20). The network that writes two bells still beats the one with one bell there, in nine of ten books.</Prose>
<Prose>The best rule in the table is a plain one: <strong>two bells fitted to the past habits</strong>. It is ahead of the network with two bells in all ten books at both sizes, by 0.018 on average with 1,000 clocks (0.003 to 0.033) and by 0.15 with 100 (0.10 to 0.20). Both were given room for exactly two bells, and our invented clocks do come from two bells. The book itself was told nothing about a shape. With 1,000 clocks it is slightly behind the two bells, with 100 it is level with them.</Prose>
<Prose>Before these runs we had written down what we would call a success for the network: at least 5 points more coverage of the unclear clocks than the single bell, with the whole interval of its own coverage above 90%. With 1,000 clocks it passed: 95.0%, interval 94.3 to 95.8%. With 100 it missed by a hair: 92.1%, interval 89.95 to 94.2%. In five of the twenty choices at that size the strongest pull on our list was taken. So we lengthened the list afterwards, for the network with two bells and the same ten books. A stronger pull was never chosen, and the book itself stayed ahead in all ten. The line was missed again: 91.3% of the unclear clocks, interval 88.3 to 94.3%.</Prose>
<Prose>Why use a network at all, then? Because the fitted bells and the book itself both need a formula: how likely are these readings, if the habit is so and so? For clocks we have one. For five photographs and a classifier nobody can write it down. There the network, which needs only past tasks with results, is worth its training. If you <em>can</em> write the formula, start with a fitted shape or the look-up.</Prose>
<H3>{"A small book is a doubt of its own"}</H3>
<Prose>A hundred past tasks are a luxury. What if the book has five clocks? We go back to one maker, where the single bell has the right shape, and draw many small books.</Prose>
<Table caption="One maker, 30 days ahead: coverage and log score by size of the book (means over 300 books up to 20 clocks, 100 books above; the best possible is 95% and −4.88)" headings={['Past clocks', 'Coverage, one bell from plain averages', 'Log score, one bell from plain averages', 'Coverage, the book itself', 'Log score, the book itself']} rows={sizes} />
<Prose>With five clocks the bell’s 95% is really 87%. The two spreads are only estimates then, and using them as if they were exact forgets a doubt: the doubt about the family. The book itself suffers far more, because it believes that every new habit equals one of its five. The look-up is a method for a rich past. For a poor one, assume a shape, and say so.</Prose>
<div className="mbay-branch">
<p className="mbay-branch-head"><strong>Deeper: doubt about the family.</strong> You can go on with the next heading and lose nothing.</p>
<Prose>The repair is the same idea, one floor up. Do not settle on one spread of habits. Take many, from 0 to 12 minutes, and give each a weight by how well it explains the past clocks. Do the same for the centre. Then average the beliefs with these weights. This is a <strong>hierarchical</strong> Bayes model: a belief about habits, and above it a belief about the family.</Prose>
<Table caption="One maker, 30 days ahead: one fitted spread against an average over spreads (same small books)" headings={['Past clocks', 'Coverage, one fitted spread', 'Log score, one fitted spread', 'Coverage, average over spreads', 'Log score, average over spreads']} rows={averaged} />
<Prose>We gave all spreads and all centres even weights beforehand and took the wobble as known at its estimate. With five clocks a little is still missing. From 50 on, one fitted spread is as good.</Prose>
<p className="mbay-branch-end">End of the deeper part.</p>
</div>
<H3>{"Clocks from somewhere else"}</H3>
<Prose>Everything so far had one condition that no formula can check: the new clock comes from the same family as the past ones. Suppose that a third maker’s clocks arrive, spread like our first shop’s but around another centre. The shop goes on using its belief from section 2.</Prose>
<Table caption="Coverage of the old belief for clocks from another maker (one maker, 30 days ahead, exact)" headings={['Centre of the new maker, minutes a day', 'Coverage with 3 readings', 'Coverage with 10 readings']} rows={[['0, as before', '95.0%', '95.0%'], ['2', '92.4%', '94.2%'], ['4', '84.4%', '91.9%'], ['6', '70.9%', '87.9%'], ['8', '53.2%', '82.2%']]} />
<Prose>The stated width is the same in every row. Nothing in the answer warns you: the learner is as sure as ever, and wrong. More readings help, because they take over from the past.</Prose>
<Prose>There is one warning that you can have before the month is over. The family also says which <em>readings</em> to expect. The mean of three readings lies around <M>{"\\mu"}</M> with the spread <M>{"\\sqrt{\\sigma_{\\text{task}}^2 + \\sigma^2/K} = 2.31"}</M>. A clock with the mean 7 is three such spreads away. Say then: “this clock is not like those in my book”, and test it for longer. A single clock may be a rare one. If several in a week look like that, the book is out of date. <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> goes on from here.</Prose>
<H3>{"What to tell the customer"}</H3>
<Prose><em>“It will probably be about an hour fast, but anything from 5 minutes to 130 is possible. Leave it here for another week and I can tell you more closely.”</em></Prose>
<Prose>That is the answer to the question we began with. After two or three examples, be as sure as the past tasks allow. They show how much tasks differ and how much examples wobble. Carry the doubt that is left into the prediction. If you can write down how a habit makes readings, fit a shape to the past tasks, or look up similar ones in the book. In our shop no network did better. The look-up needs many past tasks: with five clocks its 95% was only 69%. One fitted bell held 87% there, in a shop where the bell is the right shape. If you have no such formula, let a network learn to write the belief. Then play the past back and check coverage, width and log score, also in groups that you can recognise beforehand.</Prose>
<Table caption="Which way to the belief?" headings={['What you have', 'Start with', 'Watch out for']} rows={[
  ['a formula for the examples, many past tasks, and a good guess of the shape', 'that shape, fitted to the past tasks (the best in our shop)', 'a shape with too few bumps: groups in which the coverage is off'],
  ['a formula and many past tasks, but no idea of the shape', 'the book itself: look up similar past tasks', 'too few past tasks: ranges far too short'],
  ['a formula, and a handful of past tasks', 'a simple shape such as one bell', 'spreads that are only estimates: ranges come out too short'],
  ['only an adapted answer, and past tasks to play back', 'the answer with measured misses, one width for each recognisable group', 'tasks that are not equally unclear'],
  ['no formula, and many past tasks', 'a network that writes its belief, trained on the log score', 'the shape it may write; too few past tasks'],
  ['a slope of the belief, but no way to write the belief down', 'particles with push, not only a few', 'too few steps or particles; a wrong slope']]} />

<H2>{"Run it yourself"}</H2>
<Prose>The first program holds the clocks, the exact beliefs and the marks. The second holds what can be learned from the book without training. Both need only NumPy and SciPy. The particles, the network and the ten books are listed in the <a href={files + 'README.md'}>README</a>. For real work, the log score with bells is in PyTorch as <code>torch.distributions.MixtureSameFamily</code>, and an update with many levels of families can be left to a sampler such as Stan or PyMC.</Prose>
<Program file="clocks.py" />
<Program file="books.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 6 need paper and a calculator.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A new kiln — warm-up"}</H3>
<Prose>Kilns run hotter than their dial. From many past kilns a pottery knows: the excess of a kiln lies around 10 degrees with a spread of 6, and single firings of one kiln scatter by 8 around its own excess. A new kiln is fired twice: 22 and 14 degrees too hot. Find the belief about its excess, and the 95% range for the <em>mean of its next four firings</em>. How often would the range of a single adapted answer hold?</Prose>
<details><summary>Hint</summary><Prose><M>{"K_0 = 64/36"}</M>. The mean of four firings scatters by 8/√4 = 4 around the excess. For the last question divide the two spreads.</Prose></details>
<details><summary>Solution</summary><Prose>The trust is 2/(2 + 1.78) = 0.529. The middle is 10 + 0.529·8 = 14.2, the squared spread 0.471·36 = 16.9. For the mean of four firings add 16: 32.9, a spread of 5.74. The range is 14.2 ± 11.2, so 3.0 to 25.5 degrees. The single answer states 14.2 ± 7.8. That is 7.84/5.74 = 1.37 true spreads and holds in about 83% of the cases. The mistake is smaller than for the clock, because four firings multiply nothing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The honest colleague — core"}</H3>
<Prose>In another shop with one maker, half of the clocks are tested for one day and half for eight (both spreads are 2, the question is 30 days ahead). A colleague adapts every clock with the right trust, plays the book back, and puts the one measured width on all answers. The total coverage is close to 95%. In which group does the promise fail? First answer without calculating; then find both coverages.</Prose>
<details><summary>Hint</summary><Prose>The squared spread of the miss is <M>{"900\\,(1-w)\\,\\sigma_{\\text{task}}^2 + 120"}</M>. The measured width comes from the mean of the two.</Prose></details>
<details><summary>Solution</summary><Prose>Clocks with one reading are less well known, so their misses are larger than the shared width allows. With <M>{"w = 1/2"}</M> the squared spread is 1,920, with <M>{"w = 8/9"}</M> it is 520, and their mean is 1,220. The colleague states ± 1.96·34.9 = 68.5 minutes. For one reading that is 1.56 true spreads: 88%. For eight it is 3.00: 99.7%. The total is 94%. The number of readings is known beforehand, so this is a group to check. The repair is one width for each number of readings.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. What does this step believe? — core"}</H3>
<Prose>A learner for one number per task was trained with support sets of two. Its learned share of the way is <M>{"\\alpha = 0.5"}</M>. (a) Which ratio <M>{"\\sigma_{\\text{task}}^2/\\sigma^2"}</M> did it find in the past tasks? (b) Somebody uses the same share with eight examples. Which ratio does it stand for now? (c) What should the share have been?</Prose>
<details><summary>Hint</summary><Prose>Set <M>{"\\alpha = K/(K + K_0)"}</M> and solve for <M>{"K_0"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"K_0 = 2"}</M>, so the ratio is 1/2. (b) Now <M>{"K_0"}</M> would be 8 and the ratio 1/8: the step acts as if tasks were much more alike than they are. (c) 8/(8 + 2) = 0.8.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Twins — core"}</H3>
<Prose>Somebody starts all five particles at the learned MAML start, to be safe, and runs SVGD with the push for 1,000 steps. What do the five look like at the end? Give the reason from the update rule, and one repair.</Prose>
<details><summary>Hint</summary><Prose>What is <M>{"\\phi_i - \\phi_j"}</M> for two particles at the same place?</Prose></details>
<details><summary>Solution</summary><Prose>All five are still together, on one top of the belief. The push is proportional to the difference, which is 0, and the climb is the same for all. So they take the same step each time. (In a computer, rounding might separate them some day.) Repair: draw the starts from the belief before, or learn different ones.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Five that agree — diagnosis"}</H3>
<Prose>A shop sells much rougher clocks: one maker, centre 0, habits with a spread of 6 minutes, and a wobble of 8. From its book of 1,000 clocks you draw five new books, with repeats, and train one MAML on each, with one reading per clock. Now two clocks arrive, each with a <em>single</em> reading. For the reading 4 the five say 1.50, 1.52, 1.48, 1.39 and 0.97 minutes a day. For the reading 50 they say 18.3, 17.7, 17.8, 18.0 and 16.6. A colleague concludes: “The first habit is known to within about half a minute, the second to within about two minutes.” What does the disagreement of the five show, and what is the honest spread of each habit?</Prose>
<details><summary>Hint</summary><Prose>Which numbers differ between the five learners? Did any of them see something else about the new clock?</Prose></details>
<details><summary>Solution</summary><Prose>The five differ in their start and their step, because their books differed. So the disagreement shows doubt about the <em>family</em>. It is larger at 50 because a small difference in the step matters more far from the centre. All five read the same single reading, and none of them reports what this reading leaves open. With one reading the trust is <M>{"w = 36/(36 + 64) = 0.36"}</M>, so the honest spread is <M>{"\\sqrt{(1 - 0.36)\\cdot 36} = 4.8"}</M> minutes for both clocks. And the reading 50 should raise another question: single readings have the spread <M>{"\\sqrt{36 + 64} = 10"}</M>, so it is five spreads out, and this clock probably does not belong to the family at all. (<a href={ensembles}>Ensemble Methods & Stacking</a> shows what averaging is good for.)</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Forty wards — design"}</H3>
<Prose>A method predicts, after three days on a ward, how many beds the ward will need next month, with a 95% range. It is tried on 40 new wards, and 38 land inside. “So the ranges are honest”, says the report. What can 40 wards show? The 95% Wilson interval for 38 of 40 runs from 83.5% to 98.6%. The hospital fears most for the 8 wards that had just opened. Propose a check.</Prose>
<details><summary>Hint</summary><Prose>One ward, one vote. What could you compute from each ward that says more than “inside” or “outside”?</Prose></details>
<details><summary>Solution</summary><Prose>Forty yes-or-no answers cannot tell 95% from 85%. About the 8 new wards they say almost nothing. A better check: name the group beforehand; play back many past wards that the method did not learn from; report coverage for the group with its interval; and add the mean width and the log score, which use where in the range each result fell. Compare with a simple rival, for example the look-up among past wards. If there are too few new wards, say so in the report. More days on the same 40 wards do not add votes.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A rare maker — coding, stretch"}</H3>
<Prose>In the shop with two makers, let only 10% of the clocks come from the gaining maker. Use one bell with the right centre and the right spread for the mixture. Compute its coverage in total and for the clocks of each maker. Who is hurt? <code>belief</code> and <code>mark</code> in <code>clocks.py</code> do most of the work.</Prose>
<details><summary>Hint</summary><Prose>The centre is −1.92·0.8 and the squared spread is 0.56² + 4·0.1·0.9·1.92². For one maker’s clocks the truth is <code>belief(MEANS, 1, centre, INSIDE)</code>, and the means of their readings have the squared spread 0.56² + 4/3.</Prose></details>
<details><summary>Solution</summary><Prose>The total is 94.5% and looks fine. The clocks of the common maker have 97.9%, those of the rare one 64.0%. You cannot see the maker beforehand, but you can see the readings: where their mean lies between 0 and 2, coverage is 71.9%. The rarer the group, the less the total tells you about it. (The program is <a href={files + 'practice_rare_maker.py'}>practice_rare_maker.py</a>.)</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Grant and colleagues (2018), <a href="https://arxiv.org/abs/1801.08930">Recasting Gradient-Based Meta-Learning as Hierarchical Bayes</a>. Section 3 is the MAML reading of our section 4; section 4 adds the curvature to get a width.</li>
<li>Gordon and colleagues (2019), <a href="https://arxiv.org/abs/1805.09921">Meta-Learning Probabilistic Inference for Prediction</a>. Section 5.1 is a small test much like our shop.</li>
<li>Beliefs about whole curves instead of one number: <a href={gp}>Gaussian Processes (GP)</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 December 2026.</Prose>
<ul><li>Grant, Finn, Levine, Darrell and Griffiths (2018), <a href="https://arxiv.org/abs/1801.08930">Recasting Gradient-Based Meta-Learning as Hierarchical Bayes</a>, sections 3.1 and 3.2.</li>
<li>Yoon and colleagues (2018), <a href="https://arxiv.org/abs/1806.03836">Bayesian Model-Agnostic Meta-Learning</a>, equation 1, sections 3 to 5.</li>
<li>Liu and Wang (2016), <a href="https://arxiv.org/abs/1608.04471">Stein Variational Gradient Descent: A General Purpose Bayesian Inference Algorithm</a>: the update, the choice of <M>{"h"}</M> from the median gap, and the case of one particle.</li>
<li>Gordon, Bronskill, Bauer, Nowozin and Turner (2019), <a href="https://arxiv.org/abs/1805.09921">Meta-Learning Probabilistic Inference for Prediction</a>, sections 2, 3 and 5, table 1.</li>
<li>Finn, Xu and Levine (2018), <a href="https://arxiv.org/abs/1806.02817">Probabilistic Model-Agnostic Meta-Learning</a>, table 1.</li>
<li>Rothfuss, Fortuin, Josifoski and Krause (2021), <a href="https://arxiv.org/abs/2002.05551">PACOH: Bayes-Optimal Meta-Learning with PAC-Guarantees</a>, table 3.</li>
<li>Hoff (2022), <a href="https://arxiv.org/abs/2203.02569">Coverage Properties of Empirical Bayes Intervals</a>, sections 2 and 3.</li>
<li>Waghmare and Ziegel (2025), <a href="https://arxiv.org/abs/2504.01781">Proper scoring rules for estimation and forecast evaluation</a>, example 5: only the true curve has the best mean log score.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_meta_bayes.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now work out a belief about a new task from two spreads and a few examples, and carry it into a range for the prediction. You can say when a MAML answer is the middle of such a belief and what it leaves out even then. You can move a few particles by hand, say what a network that writes a belief is graded on, and check stated ranges in total and by group.</Prose>
<Prose>In one line: the past tasks make you sure, one adapted answer hides how sure, and in our shop a shape fitted to the past clocks, or a look-up among them, was at least as good as the best network we trained. A network earns its place where nobody can write the formula for the examples.</Prose>
<Prose>Lessons that continue from here: <a href={neural}>Conditional Neural Processes (CNP) & Neural Processes</a> for networks that write the prediction for any input, <a href={implicit}>Implicit MAML & iMAML</a> for the pull written into the loss, <a href={overfitting}>Meta-Overfitting & When Meta-Learning Helps</a> for books that are too small, and <a href={pacbayes}>PAC-Bayes Bounds for Meta-Learning</a> for promises that hold even when the prior is wrong.</Prose>
</section>
</div> };
