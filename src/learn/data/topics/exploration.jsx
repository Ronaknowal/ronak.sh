import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AreaFigure, BatchFigure, BeliefFigure, BonusFigure, GrowthFigure, JunctionsFigure, LearningFigure, PictureFigure, RoadsFigure, SilentFigure, SplitFigure, TwoWaysFigure, ValleyFigure } from '../../components/lesson-labs/exploration-reading-flow/ExFigures.jsx';
import { ChangeLab, CountsLab, EpsilonLab } from '../../components/lesson-labs/exploration-reading-flow/ExLabs.jsx';
import { Table } from '../../components/lesson-labs/exploration-reading-flow/ExShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/exploration/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Deeper = ({ children }) => <p className="exp-deeper"><strong>Deeper branch.</strong> {children}</p>;
/* A branch of several blocks: it has a heading, says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="exp-branch" aria-label={`Deeper branch: ${title}`}><p className="exp-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on after the line that closes this branch, at “{next}”.</p>{children}<p className="exp-branch-end">End of the deeper branch.</p></section>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const concentration = 'concentration-inequalities-hoeffding-bernstein-chernoff', bayes = 'bayesian-inference-conjugate-priors';

export const sections = [['1-you-only-see-the-road-you-took', '1. You only see the road you took'], ['2-how-greedy-gets-stuck', '2. How greedy gets stuck'], ['3-regret-the-cost-of-not-knowing', '3. Regret: the cost of not knowing'], ['4-sometimes-choose-at-random', '4. Sometimes choose at random'], ['5-hope-first', '5. Hope first'], ['6-draw-a-possible-world', '6. Draw a possible world'], ['7-what-is-promised-and-when', '7. What is promised, and when'], ['8-a-fair-race', '8. A fair race'], ['9-when-the-weather-matters', '9. When the weather matters'], ['10-when-the-world-changes-or-reports-come-late', '10. When the world changes or reports come late'], ['11-when-choices-lead-somewhere', '11. When choices lead somewhere'], ['12-choose-a-method', '12. Choose a method'], ['13-practice', '13. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling)', readTime: '~65 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="exp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Expected values, as in Random Variables, Expectation & Covariance; Hoeffding’s inequality, as in Concentration Inequalities (Hoeffding, Bernstein, Chernoff); and the Beta belief about a rate, as in Bayesian Inference & Conjugate Priors. No reinforcement learning is needed.">Choose well while you are still learning which choice is good: count what not knowing costs, carry out ε-greedy, UCB and Thompson sampling by hand, say what each one’s guarantee assumes, compare them fairly, and see what breaks when the world changes, reports come late or one choice leads to the next.</LessonIntro>

<Prose opening="exploration">In the first lab, start at ε = 0 and move up. In the second, change one count and watch which of the three rules changes its mind. In the third, go through all three worlds before you decide on a speed of forgetting.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 12 and leave out the parts marked “Deeper branch”. Longer branches stand between two lines and name the place where you go on.</Prose>

<Prose>A courier has three routes to the same customer. Each morning they take one of them and learn one thing: on time or late. They never learn what the other two would have done. After three mornings, one route has been on time and two have been late. Should they keep to the route that worked? If it is really the worst of the three, what would ever tell them?</Prose>

<H2>{"1. You only see the road you took"}</H2>
<Prose>Here is one morning.</Prose>
<RoadsFigure />
<Prose>The courier went by Hill and was on time. About Canal and Market this morning says nothing. That is the difference from ordinary supervised learning, where every example comes with the right answer. Here an example comes only with the result of what you did.</Prose>
<Prose>Some words. A route is an <strong>arm</strong>, and taking it once is a <strong>pull</strong>. The names come from slot machines, and the whole problem is called a <strong>bandit</strong>, after the “one-armed bandit”. There are <M>{"K"}</M> arms; ours has <M>{"K=3"}</M>. The arm chosen after <M>{"t"}</M> pulls is <M>{"A_t"}</M>, and its reward is <M>{"R_{t+1}"}</M>: 1 for on time, 0 for late. (Most texts on bandits write <M>{"R_t"}</M> for this reward. We keep the numbering used elsewhere in reinforcement learning, where the reward arrives one step after the choice.)</Prose>
<Prose>Each route has a fixed chance of being on time. We call it its true mean, <M>{"q_*(a)"}</M>. In this invented town it is 0.5 for Hill, 0.6 for Canal and 0.7 for Market. You know these numbers. The courier does not, and never will.</Prose>
<Prose>What the courier can have is an estimate. After <M>{"t"}</M> pulls, let <M>{"N_t(a)"}</M> be the number of times arm <M>{"a"}</M> was taken and <M>{"Q_t(a)"}</M> the average of its rewards. Nobody has to keep the list of old results. When the <M>{"n"}</M>-th reward of an arm comes in, move the old average a little towards it:</Prose>
<Equation>{"Q_{\\text{new}}=Q_{\\text{old}}+\\frac{1}{n}\\,(R-Q_{\\text{old}})"}</Equation>
<Prose>With three rewards averaging 2/3 and a late fourth morning, this gives 2/3 + (0 − 2/3)/4 = 1/2, which is 2 of 4. The fraction 1/<M>{"n"}</M> is a <strong>step size</strong>. Section 10 will change it.</Prose>
<Prose>One more thing is special here. Today’s route does not change tomorrow’s choices: every morning starts at the same depot with the same three roads. The courier has only one situation, or <strong>state</strong>. Section 11 gives that up.</Prose>
<Prose>So why not simply take the route with the best average so far?</Prose>

<H2>{"2. How greedy gets stuck"}</H2>
<Prose>Always taking the best average, with ties broken at random, is called the <strong>greedy</strong> rule. Follow it for ten mornings.</Prose>
<SilentFigure />
<Prose>On the first three mornings each route is tried once. Hill is on time, Canal and Market are late. Now the averages are 1, 0 and 0, so the courier takes Hill, and again Hill. Hill is late half the time, and its average falls to 4 of 8. But it can never fall to 0, because one good morning always remains in it. Canal and Market stay at 0 of 1 for ever. The best route has been given up after a single unlucky morning.</Prose>
<Prose>Notice what is <em>not</em> wrong here. The averages are computed correctly, and more mornings make Hill’s average better and better. The trouble is that no new data arrives about the others. More time does not repair a question that is no longer asked.</Prose>
<Prose>How often does it happen? For the picture above, Market must be late on its first try, chance 0.3, and at least one of the other two on time, chance 1 − 0.5 · 0.4 = 0.8. Together that is 0.24. So about one courier in four loses the best route in the first three mornings. In 1,000 simulated runs of 5,000 mornings, 28% tried Market exactly once.</Prose>
<Prose>Taking what looks best is <strong>exploitation</strong>. Taking something else to learn about it is <strong>exploration</strong>. Greedy only exploits. Before we repair it, we need a way to count what a rule costs.</Prose>

<H2>{"3. Regret: the cost of not knowing"}</H2>
<Prose>Compare with somebody who knows the town and takes Market every day. Call the largest true mean <M>{"q_{\\max}"}</M>, here 0.7, and say how far each arm falls short: <M>{"\\text{gap}(a)=q_{\\max}-q_*(a)"}</M>. The gaps are 0.2, 0.1 and 0. (In worlds with many states the best reachable value of a state is written <M>{"v_*"}</M>. With one state and a reward at once it is just <M>{"q_{\\max}"}</M>.) Suppose our courier took Hill 20 times, Canal 30 times and Market 50 times.</Prose>
<AreaFigure />
<Prose>Each block is one route: as wide as its number of pulls, as high as its gap. Its area is what that route has cost. Hill costs 20 · 0.2 = 4, Canal 30 · 0.1 = 3, Market nothing. The sum, 7, is the <strong>regret</strong> after 100 pulls: on average, choices like these lose seven punctual mornings against always taking Market.</Prose>
<Equation>{"\\begin{aligned}\\text{Reg}_t&=t\\,q_{\\max}-\\sum_{k=0}^{t-1}q_*(A_k)\\\\&=\\sum_a \\text{gap}(a)\\,N_t(a)\\end{aligned}"}</Equation>
<Prose>The first line compares two sums of true means. The second collects the same terms arm by arm. It says something useful: to keep regret small, take each arm with a gap only a few times. How often you take the best arm costs nothing.</Prose>
<H3>{"Three things called regret"}</H3>
<Prose>The courier’s own ledger looks different. Suppose they were on time on 66 of the 100 mornings. Then they are 0.7 · 100 − 66 = 4 behind, not 7. They were a little lucky. Here are both counts for one courier over 300 mornings:</Prose>
<TwoWaysFigure />
<Prose>The jumpy line uses the rewards that really came. It can fall, and at times it is below zero: a lucky week can beat the average of the best route. The thick line uses the true chances of the chosen routes. It never falls, and it moves only when a worse route is taken. So there are three quantities, and it matters which one a text means:</Prose>
<Table caption="Three regrets after t pulls" headings={['Name here', <>What is subtracted from t · q<sub>max</sub></>, 'What makes it random']} rows={[
  ['realised regret', 'the rewards received', 'the choices, and the luck of each reward'],
  [<>Reg<sub>t</sub></>, 'the true means of the arms chosen', 'only the choices'],
  ['expected regret', 'the true means of the arms chosen, averaged over all possible runs', 'nothing: it is one number']]} />
<Prose>On average the first two agree. Whatever has happened before, a chosen arm pays its true mean on average, so the luck cancels. But single runs scatter more in the first. In 1,000 runs of UCB1, a rule of section 5, over 5,000 pulls, both had a mean of about 112. The spread (standard deviation) was 38 for realised regret and 19 for Reg<sub>t</sub>. That is why our plots show Reg<sub>t</sub>. Theorems are about expected regret.</Prose>
<Prose>Be careful with the name <strong>pseudo-regret</strong>. Lattimore and Szepesvári use it for our Reg<sub>t</sub>. Bubeck and Cesa-Bianchi use it for our expected regret. Read the definition, not the name.</Prose>
<Prose>All three need <M>{"q_{\\max}"}</M>. The courier cannot compute any of them. Regret is a tool for people who simulate or prove, not a number on a dashboard.</Prose>
<FlowCheck prompt="A rule has taken a bad arm with gap 0.05 exactly 40 times and the best arm 960 times. What is its regret, and what would it be after 960 further pulls of the best arm?"><Prose>40 · 0.05 = 2, both times. Pulls of the best arm add nothing.</Prose></FlowCheck>
<Prose>Greedy is now easy to judge. A courier who is stuck on Hill pays 0.2 every morning, for ever. Regret that grows like a straight line means that a rule has stopped learning. What is the cheapest repair?</Prose>

<H2>{"4. Sometimes choose at random"}</H2>
<Prose>Keep the greedy rule, but now and then take any route at all. This is <strong>ε-greedy</strong>:</Prose>
<ul>
<li>With chance <M>{"\\varepsilon"}</M>, draw one of <strong>all</strong> <M>{"K"}</M> arms, each with the same chance. The best-looking arm is among them.</li>
<li>Otherwise take an arm with the largest <M>{"Q_t(a)"}</M>. If several share it, draw one of these at random.</li>
</ul>
<Prose>An arm that was never tried counts as the largest. Here is one choice with <M>{"\\varepsilon=0.3"}</M>, when Canal has the best average:</Prose>
<SplitFigure />
<Prose>Every route gets an equal piece of <M>{"\\varepsilon"}</M>. The one with the best average gets all the rest as well:</Prose>
<Equation>{"\\begin{aligned}\\text{best average:}&\\quad 1-\\varepsilon+\\frac{\\varepsilon}{K}\\\\ \\text{every other arm:}&\\quad \\frac{\\varepsilon}{K}\\end{aligned}"}</Equation>
<Prose>So <M>{"\\varepsilon"}</M> is the chance of <em>drawing at random</em>. It is not the chance of leaving the best-looking arm: that is smaller, <M>{"\\varepsilon(K-1)/K"}</M>, here 0.2. If <M>{"m"}</M> arms tie for the best average, they share the greedy part, and each has <M>{"(1-\\varepsilon)/m+\\varepsilon/K"}</M>.</Prose>
<Prose>Now no route is ever silent, and in the long run every average becomes right. What does that cost, and how much exploring is enough? The numbers at the side of each bar are pulls times gap, as in section 3.</Prose>
<EpsilonLab />
<Prose>At 0 most of the cost comes from the runs that got stuck. At 1 every route gets a third of the pulls, and nothing learned is ever used. The best value lies between, and it is low. Now choose “shrinks”. Here the exploration chance falls as experience grows: after <M>{"t"}</M> pulls it is</Prose>
<Equation>{"\\varepsilon_t=\\min\\left(1,\\ \\frac{cK}{t+1}\\right)"}</Equation>
<Prose>The idea is plain: explore while you know little, then less and less. Over a longer time the two forms part company:</Prose>
<GrowthFigure />
<Prose>With a constant <M>{"\\varepsilon"}</M> the line stays straight. Even a courier who has long found Market still draws at random on one morning in ten, and loses 0.1 on average when they do: 0.01 per morning, without end. The shrinking version bends, because it stops paying for what it already knows.</Prose>
<Prose>Is shrinking simply better, then? It has a catch. How fast may it shrink? Auer, Cesa-Bianchi and Fischer proved in 2002 that a schedule of this form works if <M>{"c"}</M> is large enough. But “large enough” depends on the smallest gap: the closer the arms, the longer you must explore. And the gap is just what the courier does not know. If <M>{"\\varepsilon_t"}</M> shrinks too fast, the rule is greedy too soon and gets stuck. The <M>{"c=10"}</M> in the figure was picked by hand. Section 8 deals with choosing it honestly.</Prose>
<FlowCheck prompt="Four arms, ε = 0.2, and two arms tie for the best average. What is the chance of each arm?"><Prose>Each tied arm: 0.8/2 + 0.2/4 = 0.45. Each other arm: 0.05. Together 0.9 + 0.1 = 1.</Prose></FlowCheck>
<Prose>Random exploration has a second weakness. It takes a route that has failed fifty times as readily as one that was tried twice. Could the doubt itself tell us where to look?</Prose>

<H2>{"5. Hope first"}</H2>
<Prose>There is a trick that needs no randomness. Pretend that every route has already been on time <M>{"m"}</M> times, without a single failure. Then be greedy. With <M>{"m=2"}</M> a route that is late on its first real try has an average of 2/3, while the untried ones still stand at 1. So they are tried next. Each disappointment sends the courier on, and only a route that keeps its promise stays in front. This is an <strong>optimistic start</strong>.</Prose>
<Prose>But the push is used up. After a hundred mornings two invented successes hardly count, and from then on the rule is plain greedy. If Market has bad luck late, nothing is sure to bring the courier back. We want a hope that is renewed as long as there is doubt.</Prose>
<H3>{"A bonus for what you know little about"}</H3>
<Prose>Give each route its average plus a <strong>bonus</strong>, and take the largest total. The bonus is large for a route with few pulls and shrinks as pulls come in. Below are two moments from one town. The upper part is a table of counts we will use several times: Hill 2 on time of 4, Canal 6 of 10, Market 3 of 6.</Prose>
<BonusFigure />
<Prose>In the upper part Canal has the best average, but Hill’s dashes reach furthest, because it has only 4 pulls. The rule takes Hill. In the lower part, the same courier after 1,000 mornings, all bonuses have shrunk, and Market’s most of all, since it is now taken most of the time. The other two have low averages with longer dashes. Now and then one of them comes out on top and gets one more try.</Prose>
<Prose>This is called <strong>optimism in the face of uncertainty</strong>. Either the hope is justified, and you have found a good arm. Or it is not, and the pull shrinks the bonus. Both ways the pull was not wasted. How long should the dashes be?</Prose>
<H3>{"Where the bonus comes from"}</H3>
<Prose>We want the total to lie above the true mean almost always. <a href={topic(concentration, '#3-derive-a-bound-from-a-known-range')}>Concentration Inequalities</a> gives the tool. For <M>{"n"}</M> independent rewards between 0 and 1, Hoeffding’s inequality limits the chance that their average <M>{"\\bar R_n"}</M> lies more than <M>{"u"}</M> below the true mean:</Prose>
<Equation>{"P\\left(\\bar R_n\\le q_*(a)-u\\right)\\le e^{-2nu^2}"}</Equation>
<Prose>Turn the question round. Which <M>{"u"}</M> makes this chance as small as <M>{"t^{-4}"}</M>? Set <M>{"e^{-2nu^2}=t^{-4}"}</M>, take logarithms, <M>{"2nu^2=4\\ln t"}</M>, and solve:</Prose>
<Equation>{"u=\\sqrt{\\frac{2\\ln t}{n}}"}</Equation>
<Prose>That is the bonus. The rule built on it is <strong>UCB1</strong>. UCB stands for upper confidence bound: the total is a value that the true mean rarely exceeds. Try each arm once, then take the arm with the largest</Prose>
<Equation>{"Q_t(a)+\\sqrt{\\frac{2\\ln t}{N_t(a)}}"}</Equation>
<Prose>By hand, for Hill after 20 mornings: ln 20 = 2.996, twice that divided by 4 is 1.498, and its root is 1.224. With the average the total is 1.724.</Prose>
<Table caption="UCB1 after t = 20 mornings" headings={['Route', 'On time', 'Average', 'Bonus', 'Total']} rows={[['Hill', '2 of 4', '0.500', '1.224', '1.724'], ['Canal', '6 of 10', '0.600', '0.774', '1.374'], ['Market', '3 of 6', '0.500', '0.999', '1.499']]} />
<Prose>A total above 1 is no mistake. It is not a chance but a limit, and early on the limit says little.</Prose>
<Prose>Why the power 4, and not simply a chance of 1%? Because Hoeffding’s inequality speaks about a number of rewards fixed <em>beforehand</em>. Our <M>{"N_t(a)"}</M> is not fixed: it depends on the rewards themselves, since a lucky arm is taken more often. The repair is to ask that the limit hold for <em>every</em> number of pulls the arm could have had by now, and to add up all the chances of failure. <a href={topic(concentration, '#7-budget-for-selection-and-stopping')}>The section on selection and stopping</a> explains this kind of budget. It has to pay for up to <M>{"t"}</M> possible counts of the good arm and of the bad one, on every morning, for ever. With <M>{"t^{-4}"}</M> the sum stays finite. And because <M>{"\\ln t"}</M> grows, slowly, a neglected arm’s bonus grows too. So no arm is ever given up for good.</Prose>
<Prose>In use, the constant is often made smaller. We write <M>{"c_{\\text{bonus}}\\sqrt{\\ln t/N_t(a)}"}</M>; UCB1 has <M>{"c_{\\text{bonus}}=\\sqrt2"}</M>. A smaller constant explores less, and the proof below no longer covers it.</Prose>
<Branch title="why bad arms are taken so rarely" next="6. Draw a possible world">
<Prose>Take an arm with gap(<M>{"a"}</M>) and suppose that on some morning no limit fails: the best arm’s total is at least <M>{"q_{\\max}"}</M>, and the average of <M>{"a"}</M> lies at most one bonus above its true mean. If UCB1 still takes <M>{"a"}</M>, its total must be at least that of the best arm:</Prose>
<Equation>{"\\begin{aligned}q_{\\max}&\\le Q_t(a)+u\\\\&\\le q_*(a)+2u\\end{aligned}"}</Equation>
<Prose>So the gap is at most <M>{"2u"}</M>. Put in <M>{"u=\\sqrt{2\\ln t/N_t(a)}"}</M>, square and solve for the count:</Prose>
<Equation>{"N_t(a)\\le\\frac{8\\ln t}{\\text{gap}(a)^2}"}</Equation>
<Prose>Once an arm has had more pulls than that, it is taken only on a morning when some limit fails. Such a failure has a chance of at most <M>{"2t^{-4}"}</M> for each pair of counts, and there are at most <M>{"t^2"}</M> pairs. That leaves <M>{"2/t^2"}</M> on morning <M>{"t"}</M>, and the sum over all mornings is <M>{"\\pi^2/3\\approx3.3"}</M>. Multiply the pulls by the gap and add the arms:</Prose>
<Equation>{"\\begin{aligned}E[\\text{Reg}_t]\\le\\ &8\\ln t\\sum_{a:\\,\\text{gap}(a)>0}\\frac{1}{\\text{gap}(a)}\\\\&+\\left(1+\\frac{\\pi^2}{3}\\right)\\sum_a\\text{gap}(a)\\end{aligned}"}</Equation>
<Prose>This is Theorem 1 of Auer and colleagues. A small gap appears <em>below</em> the line: close arms need many pulls to tell apart. The same authors also give a version whose bonus uses the measured variance, <strong>UCB1-Tuned</strong>. They report that it did better in their tests and that they could not prove a bound for it. Using the variance in a limit is the subject of <a href={topic(concentration, '#4-use-variance-with-a-valid-contract')}>Bernstein’s inequality</a>.</Prose>
</Branch>
<Prose>A bonus turns all our doubt into one number, the length of the dashes. But we could keep the whole shape of the doubt instead.</Prose>

<H2>{"6. Draw a possible world"}</H2>
<Prose>Think of each route’s unknown chance as something you hold a belief about. Start with every value between 0 and 1 equally credible. <a href={topic(bayes, '#2-derive-the-update-and-keep-its-uncertainty')}>Bayesian Inference & Conjugate Priors</a> shows what mornings do to such a belief: after <M>{"g"}</M> punctual and <M>{"l"}</M> late ones it is the distribution <M>{"\\text{Beta}(1+g,\\ 1+l)"}</M>. For our table of counts:</Prose>
<BeliefFigure />
<Prose>Hill was tried only 4 times, and its curve is the widest. Canal’s is narrower and lies further towards 1. Now comes the rule. From each curve draw one number at random; these are the upright lines. They are 0.690, 0.785 and 0.353. Take the route with the largest one, Canal. Go, note the result, update that one belief, and draw afresh tomorrow. This is <strong>Thompson sampling</strong>, from a paper by William Thompson of 1933.</Prose>
<Prose>The three numbers together are one <em>possible town</em>, a town that fits what was seen. The courier acts for one day as if it were the real one. Four more draws from the same curves give:</Prose>
<Table caption="Five draws from the same beliefs" headings={['Hill', 'Canal', 'Market', 'Taken']} rows={[['0.690', '0.785', '0.353', 'Canal'], ['0.634', '0.531', '0.436', 'Hill'], ['0.247', '0.669', '0.594', 'Canal'], ['0.306', '0.542', '0.636', 'Market'], ['0.385', '0.542', '0.794', 'Market']]} />
<Prose>A route with a wide curve sometimes draws high, so it gets tried. A route with a narrow curve in a low place almost never wins, so it is left alone. Exploration fades by itself as the curves narrow. Nobody set an <M>{"\\varepsilon"}</M> or a constant.</Prose>
<Prose>How often would each be taken? Exactly as often as it is the best route under our belief: Hill 28%, Canal 46%, Market 25%. That is why the method is also called <strong>probability matching</strong>. A small case can be checked by hand. After one punctual morning on one route and one late morning on another, the beliefs are Beta(2, 1) and Beta(1, 2). The first draw is the larger one with chance 5/6.</Prose>
<Prose>Two misreadings are common. Thompson sampling does not take the route with the largest <em>mean</em> belief: without the draw, it would be greedy. And it does not draw a <em>result</em>, on time or late. It draws a chance.</Prose>
<Prose>Now set the three rules side by side. The line below each curve shows the average, the bonus and the total on the same scale. Which change makes them want different routes?</Prose>
<CountsLab />
<Prose>Give all three routes the same counts: all totals are equal, and every chance is a third. Then raise both counts of one route together, from 1 and 1 to 10 and 10. Its average stays at a half, but the bonus shrinks and the curve narrows, and both rules turn to the others. Greedy sees no difference.</Prose>
<H3>{"A belief nobody tests"}</H3>
<Prose>The starting belief matters. Suppose somebody told the courier that Market is hopeless, and they begin there with Beta(1, 99). Its draws lie near 0.01. In 1,000 runs of 2,000 mornings, Market was not tried even once in 99.9% of them, and the mean regret was 214.4 instead of 21.5. People often say that data washes a prior away. That holds when data arrives. Here the prior itself prevents it. Even a milder Beta(1, 9) kept Market untried in 45% of the runs.</Prose>
<Prose>The program holds all the rules so far. Each is a few lines, since they share the same two counts.</Prose>
<Program file="bandits.py" />
<Output file="output of bandits.py">{`After t = 20 mornings
route    on time  average   bonus   total
Hill      2 of  4   0.500   1.224   1.724
Canal     6 of 10   0.600   0.774   1.374
Market    3 of  6   0.500   0.999   1.499
greedy takes Canal - UCB1 takes Hill

Beliefs, starting from Beta(1, 1)
Hill    Beta(3, 3)   mean 0.500
Canal   Beta(7, 5)   mean 0.583
Market  Beta(4, 4)   mean 0.500
five separate draws from these beliefs
   0.690  0.785  0.353 -> Canal
   0.634  0.531  0.436 -> Hill
   0.247  0.669  0.594 -> Canal
   0.306  0.542  0.636 -> Market
   0.385  0.542  0.794 -> Market
chance of being chosen: Hill 0.282, Canal 0.464, Market 0.254
Beta(2, 1) against Beta(1, 2): [0.8333 0.1667]`}</Output>
<Prose>We have three ways to explore. Which one can you trust?</Prose>

<H2>{"7. What is promised, and when"}</H2>
<Prose>Each promise below is about expected regret in a town that does not change. The third column is the part people forget.</Prose>
<Table caption="What is proved" headings={['Rule', 'Promise', 'It assumes']} rows={[
  ['greedy', 'none; regret can grow like a straight line', '—'],
  ['constant ε', 'no better than a straight line: at least ε · (average gap) · t', '—'],
  ['shrinking ε', 'grows like ln t', 'rewards between 0 and 1; c large enough for the smallest gap, which you do not know'],
  ['UCB1', 'grows like ln t, with a limit that holds at every t', 'rewards between 0 and 1 whose mean stays fixed; in this proof, the constant √2. The arms may depend on each other'],
  ['Thompson sampling', 'grows like ln t', 'rewards 0 or 1; start from Beta(1, 1); each result known before the next choice. The town need not be drawn from that belief']]} />
<Prose>ln <M>{"t"}</M> grows very slowly: from 1,000 pulls to 1,000,000 it only doubles. That is the bent line of section 4. But a promise about growth is not a number for your case. For our three routes after 5,000 pulls, UCB1’s limit is 1,023. Taking the worst route every single morning costs 1,000. The measured mean was 112. So the theorem is true and tells us nothing yet at this size; it speaks about the shape of the curve.</Prose>
<Branch title="can any rule do better than ln t?" next="8. A fair race">
<Prose>On one town, yes: “always take Market” has no regret here, and is terrible elsewhere. So ask for a rule that is good in <em>every</em> town: its regret must grow more slowly than any power of <M>{"t"}</M>, whatever the chances. For such rules Lai and Robbins showed in 1985 that, for 0/1 rewards,</Prose>
<Equation>{"\\liminf_{t\\to\\infty}\\frac{E[\\text{Reg}_t]}{\\ln t}\\ \\ge\\sum_{a:\\,\\text{gap}(a)>0}\\frac{\\text{gap}(a)}{\\text{KL}(q_*(a)\\,\\|\\,q_{\\max})}"}</Equation>
<Prose>KL is the divergence between two coins, first the worse arm’s, then the best arm’s. It says how fast tosses can tell them apart. If they look alike, more tosses are needed, and nobody can avoid them. Kaufmann, Korda and Munos proved in 2012 that Thompson sampling reaches this limit for 0/1 rewards.</Prose>
<Prose>For our routes the sum is 6.72, and 6.72 · ln 5,000 is 57. Yet Thompson sampling measured 26 there. This is no contradiction. The statement is about ever larger <M>{"t"}</M>, and 5,000 pulls are not yet “large” for gaps this small.</Prose>
<Prose>A second kind of promise does not mention the gaps. For the worst possible town of a given length, Thompson sampling’s expected regret grows at most like <M>{"\\sqrt{Kt\\ln t}"}</M> (Agrawal and Goyal). Such a limit still holds when two arms are so close that <M>{"1/\\text{gap}"}</M> explodes.</Prose>
</Branch>
<Prose>Promises are loose. So let the rules run against each other. That is easy to do badly.</Prose>

<H2>{"8. A fair race"}</H2>
<Prose>Here is a common report: “UCB1 has a regret of 94, ε-greedy with ε tuned has 49, so ε-greedy is better.” What is wrong with it? One side was tuned and the other was not. And if ε was tuned on the very runs that are shown, its number is too good as well.</Prose>
<Prose>So fix the rules of the race before the start.</Prose>
<ol>
<li><strong>Many problems, not one.</strong> Every problem has five arms with chances drawn at random. We use three families: <em>wide</em> (chances from 0 to 1), <em>close</em> (0.4 to 0.6) and <em>rare</em> (0 to 0.1).</li>
<li><strong>The same care for each rule.</strong> Every rule with a setting gets a list of seven values.</li>
<li><strong>Choose on some problems, score on others.</strong> In each family 400 problems choose the setting, and 1,000 fresh ones score it.</li>
<li><strong>The same luck.</strong> The tenth try of an arm gives the same result, whichever rule makes it. Then the difference between two rules is taken problem by problem and reported with an interval.</li>
</ol>
<Prose>This is how regret depends on the setting. The mark shows the value that was chosen.</Prose>
<ValleyFigure />
<Prose>Each curve is a valley: too little exploring costs regret, and so does too much. Look at where the marks stand. In the wide family the best constant ε was 0.02, in the other two 0.1. The best bonus constant was 0.35 for wide and close, but 0.1 for rare. A likely reason is that rewards that are nearly always 0 vary little, so that a short bonus is enough. All of these constants lie far below UCB1’s √2, at the end of the second drawing.</Prose>
<Table caption="Mean regret after 2,000 pulls on 1,000 fresh problems" headings={['Rule', 'Wide', 'Close', 'Rare']} rows={[
  ['random choice', '675', '134', '66'], ['greedy', '86', '82', '37'], ['constant ε, tuned', '49.5', '44.1', '22.4'], ['shrinking ε, tuned', '37.4', '38.2', '18.7'], ['optimistic start, tuned', '13.4', '28.1', '14.3'], ['bonus, constant tuned', '17.8', '33.7', '14.4'], ['UCB1, nothing tuned', '93.5', '84.3', '53.2'], ['UCB1-Tuned, nothing tuned', '22.5', '37.8', '36.1'], ['Thompson from Beta(1, 1), nothing tuned', '20.5', '42.8', '23.0']]} />
<Prose>The name UCB1-Tuned misleads: it has nothing to tune. What can we read from the table?</Prose>
<ul>
<li><strong>The bonus with a tuned constant beat Thompson sampling in all three families</strong>, by 2.7 (95% interval 0.9 to 4.2), 9.0 (7.4 to 10.6) and 8.6 (7.8 to 9.5). But it had 400 problems of the right kind to learn its constant from. Thompson sampling had nothing.</li>
<li><strong>Shrinking ε was ahead of constant ε</strong> in all three families, once both were tuned.</li>
<li><strong>UCB1 with its proved constant did no better than plain greedy.</strong> In wide and close there was no clear difference: its intervals, −5 to 20 and −3 to 8, contain 0. In rare UCB1 was worse, by 16 (13 to 19). A likely reason is that the proof must cover the worst case: in every family a smaller constant gave less regret.</li>
<li><strong>Greedy’s mean hides two worlds.</strong> In the wide family its median is 3.6 and its mean 86. Mostly it is lucky and nearly free. In the worst tenth of the problems it loses more than 316.</li>
</ul>
<H3>{"A setting does not travel"}</H3>
<Prose>You tune on the problems you have and then meet others. Take the bonus constant 0.1, the best for rare rewards, to the wide family: regret is 61.9 instead of 17.8. Take the shrinking ε that was best on rare, <M>{"c=10"}</M>: 84.7 instead of 37.4. Not every journey is that costly: the bonus constant 0.35, taken from wide or close to rare, gives 26.7, against 23.0 for Thompson sampling. But you cannot know beforehand which journey yours is. A tuned number is only tested for the kind of problem it was tuned on. That speaks for a rule with nothing to set, even if a tuned rule beats it at home.</Prose>
<Deeper>A setting is also tuned for a length. After 2,000 pulls the optimistic start had the lowest mean in wide and close, and in rare it was level with the bonus. We ran the chosen settings on 400 further problems and went on to 20,000. In the wide family the optimistic start then stood at 57, the bonus at 34 and Thompson sampling at 31. In the close family the first two stood at 122 and 92. In both, the optimistic start had been a little ahead of the bonus at 2,000 pulls and was clearly behind at 20,000 (intervals of the difference 5 to 43 and 7 to 53). A likely reason is the one of section 5: its hope had been used up. The rare family showed no clear difference between the two. So always say for how many pulls you compared.</Deeper>
<Deeper>Before you use a bandit’s own log to compare its arms, look at its final averages. We let each rule run for 200 pulls, 20,000 times, and averaged the final averages. Greedy ended at 0.26, 0.35 and 0.48 for chances of 0.5, 0.6 and 0.7. Thompson sampling ended at 0.42, 0.53 and 0.68. Equal shares fixed beforehand gave 0.50, 0.60 and 0.70. An arm that starts badly is dropped, and its bad average is never corrected, while one that starts well is taken again and comes back to normal. Nie and colleagues proved that such averages lean downwards under two conditions. A higher average must never make an arm less likely to be chosen. And as long as an arm is not chosen, its own rewards must not matter for which of the others is.</Deeper>
<Prose>The program takes a while, since it plays about 140,000 runs of 2,000 pulls or more. Its output has the medians and all intervals.</Prose>
<Program file="fair_race.py" />
<Output file="part of the output of fair_race.py">{`wide: chances between 0.0 and 1.0; regret after 2,000 pulls, 1,000 problems
rule               setting    mean  median   worst tenth from | minus Thompson (95% interval)
constant epsilon   0.02        49.5    20.2    133.3            |   29.0 (24.6 to 33.6)
decaying epsilon   1           37.4    15.1     86.9            |   16.9 (12.8 to 21.4)
bonus              0.35        17.8    10.6     29.9            |   -2.7 (-4.2 to -0.9)
optimistic start   8           13.4     7.5     23.3            |   -7.1 (-8.1 to -5.9)
UCB1                           93.5    93.4    118.2            |   73.1 (71.9 to 74.2)
UCB1-Tuned                     22.5    19.7     37.4            |    2.1 (1.5 to 2.7)
Thompson                       20.5    17.0     37.0            | 
greedy                         85.9     3.6    316.2            |   65.4 (53.0 to 78.3)
random                        674.7   662.3    987.1            |  654.2 (639.5 to 668.8)`}</Output>
<Prose>These numbers belong to our three invented families. We had tried the same families in trial runs before, with other random numbers, and then fixed the lists of settings. In all of them a good arm is good every day. What if that is not so?</Prose>

<H2>{"9. When the weather matters"}</H2>
<Prose>Suppose Hill is fast on dry mornings and slow in rain. Then “the best route” does not exist. There is a best route <em>for dry</em> and one <em>for rain</em>. What you can see before you choose is called the <strong>context</strong>, and the problem a <strong>contextual bandit</strong>. Regret now compares with the best arm for each context.</Prose>
<Prose>With two kinds of weather, keep two tables of counts and go on as before. But a context can be a picture, and no two pictures are alike. Then nothing can be counted, and what was learned from one must carry over to similar ones.</Prose>
<Prose>Here is such a task. The program is shown a picture of a handwritten digit and must name it, 0 to 9: ten arms. It is told only “right” or “wrong”. When it is wrong, it does not learn which name would have been right. The pictures are the 1,797 digits that come with scikit-learn. Each is squeezed to 16 numbers, the mean ink of 16 blocks; with a constant 1 in front they form the vector <M>{"x_t"}</M>.</Prose>
<PictureFigure />
<Prose>Each name <M>{"a"}</M> has its own small model that estimates the chance that “<M>{"a"}</M>” is right for this picture. It is a weighted sum, <M>{"w_a^\\top x_t"}</M>, fitted by ridge regression to the pictures for which this name was tried. That is the dot. The dashes are again a bonus for doubt, but now the doubt is about <em>this picture</em>. It is long when name <M>{"a"}</M> has seldom been tried on pictures like it. This rule is <strong>LinUCB</strong>. It takes the largest</Prose>
<Equation>{"w_a^\\top x_t+c_{\\text{bonus}}\\sqrt{x_t^\\top \\text{gram}_a^{-1}x_t}"}</Equation>
<Prose><M>{"\\text{gram}_a"}</M> is the identity matrix plus the sum of <M>{"x\\,x^\\top"}</M> over the pictures on which <M>{"a"}</M> was tried. A second sum, <M>{"\\text{xr}_a"}</M>, adds up <M>{"x"}</M> times the reward, and <M>{"w_a=\\text{gram}_a^{-1}\\,\\text{xr}_a"}</M>. There is a check on this. If the only feature is the constant 1, then <M>{"\\text{gram}_a=1+N_t(a)"}</M>, and the bonus is <M>{"c_{\\text{bonus}}/\\sqrt{1+N_t(a)}"}</M>. That is the shrinking dash of section 5 without its logarithm.</Prose>
<Prose>We let several rules meet 899 pictures, each picture once. Their settings had been chosen on the other 898.</Prose>
<LearningFigure />
<Table caption="Pictures named right (mean of 30 random orders)" headings={['Rule', 'Setting', 'All 899', 'Last 200', 'All, halves exchanged']} rows={[['told the right name each time', '—', '78.1%', '82.1%', '77.9%'], ['LinUCB', '1', '66.5%', '81.2%', '65.9%'], ['linear Thompson sampling', '0.25', '59.8%', '77.7%', '57.2%'], ['shrinking ε, same model', '5', '51.2%', '67.6%', '50.6%'], ['constant ε, same model', '0.2', '42.2%', '57.4%', '41.1%'], ['never looks at the picture', '—', '9.8%', '9.6%', '9.9%']]} />
<Prose>The first row shows what a full answer after each picture is worth: this learner has every name’s model corrected each time. LinUCB hears only “right” or “wrong”. It starts far behind and is almost level at the end, as the curves show. The last row is Thompson sampling with one belief per name and no look at the picture. It stays at chance, because no single name is right for much more than a tenth of the pictures.</Prose>
<Prose>Between them stand three rules with the <em>same</em> model and other ways to explore. LinUCB named 6.8 points more right than linear Thompson sampling (95% interval 5.2 to 8.4), which draws from a bell curve around each dot instead of adding the dashes. It was 15.3 points ahead of shrinking ε (13.4 to 17.3). A likely reason is that random names teach little here: nine out of ten draws are wrong, and “wrong” says only what the digit is not. The bonus looks where the model is unsure about the picture at hand.</Prose>
<Prose>How far may you trust this? The intervals cover the 30 random orders, not other data. These 899 pictures had been scored once before, in a trial run with LinUCB, constant ε, linear Thompson sampling and the learner told every name. Their settings stayed as they were. We added the shrinking ε and the rule that never looks after seeing that score. No fresh pictures were left, so as a check we let the two halves change places. The last column shows it: same settings chosen, same order.</Prose>
<Prose><a href="https://vowpalwabbit.org/docs/vowpal_wabbit/python/latest/tutorials/python_Contextual_bandits_and_Vowpal_Wabbit.html">Vowpal Wabbit</a> is a library that offers contextual bandits with several ways to explore; we did not run it here.</Prose>
<Program file="digits_bandit.py" />
<Prose>Three things have been true all along, for the courier and for the digits. The chances stay as they are. Each result is known before the next choice. And a choice made today does not change what you can choose tomorrow. What if one of them fails?</Prose>

<H2>{"10. When the world changes or reports come late"}</H2>
<Prose>We drop the first two of these here, one at a time. The third has to wait for section 11.</Prose>
<H3>{"A road gets worse, or better"}</H3>
<Prose>Suppose a building site opens on Market after 1,000 mornings, and its chance falls from 0.7 to 0.3. A courier with Thompson sampling has hundreds of good mornings on record there. Their belief is narrow and wrong, and it takes many bad mornings to outvote the good ones. Still, they will notice, since they drive there every day.</Prose>
<Prose>The other change is harder to see. Suppose Hill is widened, and its chance rises from 0.5 to 0.9. The courier gave up Hill long ago. Nothing they see from day to day tells them about it.</Prose>
<Prose>In both cases the repair is to forget on purpose. With counts, multiply all of them by a number <code>keep</code> a little below 1 each morning, before adding the new result. At <code>keep</code> = 0.995 a morning counts half after about 140 mornings. This helps in two ways: old results lose their weight, and the belief about a neglected route grows wide again, so it is tried again. With averages, replace the step 1/<M>{"n"}</M> of section 1 by a fixed step size <M>{"\\alpha"}</M>:</Prose>
<Equation>{"Q_{\\text{new}}=Q_{\\text{old}}+\\alpha\\,(R-Q_{\\text{old}})"}</Equation>
<Prose>How fast should old mornings fade? Try to find one value that is best in all three worlds.</Prose>
<ChangeLab />
<Prose>There is none. For Thompson sampling, regret after the change is lowest at <code>keep</code> = 0.99 when Market falls, and at 0.995 when Hill rises. If nothing changes, every bit of forgetting costs: over all 2,000 pulls regret is 21 with <code>keep</code> = 1 and 61 with 0.995.</Prose>
<Prose>The table compares three rules, with a selection of the values we ran. The bonus rule uses the faded number of all pulls in place of <M>{"t"}</M>.</Prose>
<Table caption="Regret of pulls 1,001 to 2,000 (mean of 1,000 runs)" headings={['Rule and memory', 'Market falls', 'Hill rises', 'Nothing changes']} rows={[['Thompson, keep 1', '149', '155', '3'], ['Thompson, keep 0.995', '56', '27', '28'], ['Thompson, keep 0.98', '63', '43', '52'], ['bonus 0.5, keep 1', '96', '118', '3'], ['bonus 0.5, keep 0.998', '55', '16', '21'], ['bonus 0.5, keep 0.995', '47', '28', '34'], ['ε = 0.1, plain average', '142', '176', '13'], ['ε = 0.1, step size 0.02', '29', '129', '13'], ['ε = 0.1, step size 0.1', '38', '39', '35']]} />
<Prose>Look at ε-greedy with step size 0.02. It has the lowest number of the table when Market falls, and does badly when Hill rises. A likely reason: while Hill looks bad, it is drawn on only one morning in thirty, and each visit moves the average by a fiftieth. So a rule that reacts quickly on the road in use can be slow on the others. No rule here is best in both changes, among the values left out of the table too, and a test with only one kind of change would have hidden that. The intervals are narrow, at most 5 to either side; they are in the output of <code>changes.py</code>, with all the values. All of this is one invented town with changes of our choosing. We had seen both changes, and the late reports below, in trial runs with other random numbers.</Prose>
<Prose>If you do not know how your world changes, you cannot pick the right memory from theory alone. Garivier and Moulines proved a hard limit of this kind: a rule that does very well where nothing changes must do badly in some world that does.</Prose>
<H3>{"Reports that come late"}</H3>
<Prose>Now the chances are fixed again, but the results come in batches. The courier service sends out many vans and hears about all of them in the evening.</Prose>
<BatchFigure />
<Prose>Take 200 pulls between two reports. A bonus rule computes its totals, finds the largest, and takes that route. Nothing has been reported, so on the next pull the totals are nearly the same, and it takes the same route again. We measured the second batch, the first one chosen with results in hand: nearly all of its 200 pulls (99.9%) went to one route.</Prose>
<Table caption="Regret after 2,000 pulls (mean of 1,000 runs, 95% interval)" headings={['Rule', 'A report after each pull', 'A report every 200 pulls', 'Second batch: share of the largest route']} rows={[['bonus 0.5', '20.5 (19.1 to 22.0)', '41.4 (40.4 to 42.5)', '100%'], ['bonus 0.5 that counts waiting pulls', '20.5 (19.1 to 22.0)', '28.8 (28.2 to 29.4)', '91%'], ['Thompson sampling', '21.9 (20.8 to 23.1)', '31.4 (30.8 to 32.1)', '82%'], ['ε = 0.1', '40.7 (38.3 to 43.3)', '43.2 (42.1 to 44.4)', '93%']]} />
<Prose>It is easy to blame the missing randomness. The second row shows that this is not the cause. That rule draws nothing at random. It only counts every pull in the bonus as soon as it is <em>sent</em>, while the average waits for the report. So the dashes of a route shrink while its vans are still under way, and after a while another route is on top. The trouble was that the first rule did not know what it had already asked.</Prose>
<Prose>There are two repairs, then. Count what is waiting, or draw at random as Thompson sampling does, which spreads a batch by itself. Here (program <code>delays.py</code>) the counting bonus came out 2.6 ahead of Thompson sampling (interval 2.3 to 3.0), with a constant that suits these routes.</Prose>
<Prose>A late report is still the result of <em>one</em> pull. In the next section something else is late: the point of a choice.</Prose>
<Prose>One habit is worth taking from this section into practice. Whenever a rule chooses at random, write down with each pull the chance that the chosen arm had. Without it, nobody can later work out what another rule would have earned from the same log. <a href={topic('on-policy-off-policy-importance-sampling')}>On-Policy, Off-Policy & Importance Sampling</a> shows how that is done.</Prose>

<H2>{"11. When choices lead somewhere"}</H2>
<Prose>So far every morning began at the same depot. Now let the choice move the courier. A place where you can stand is a <strong>state</strong>, and the way from the start to an end is an <strong>episode</strong>. Here five junctions lie in a row. At each one the courier can go on, which costs 0.01, or leave, which gives 0 and ends the episode. Only behind the last junction waits a prize of 1.</Prose>
<JunctionsFigure />
<Prose>Going on every time is clearly best: 1 − 5 · 0.01 = 0.95. But the courier does not know that there is a prize. Say they toss a coin at every junction. The arrows get thinner by half each time, and only one episode in 32 reaches the end. With <M>{"N"}</M> junctions it is one in <M>{"2^N"}</M>: about a thousand episodes for ten junctions, a million for twenty.</Prose>
<Prose>ε-greedy does worse than the coin. Its first steps teach it that going on costs 0.01 and leaving costs nothing. So wherever it has tried going on, its greedy choice is to leave, and with <M>{"\\varepsilon=0.1"}</M> it goes on with chance 0.05 only. A junction where going on was never tried is different. There both moves still count as 0, and the tie is broken by a coin. (In this example an untried move starts at 0. It is not put ahead of the others, as an untried arm was in section 4.) So a new junction is easy to pass. The hard part is to get there: in every episode the courier must first cross the whole stretch they already know, at 0.05 per junction. With three known junctions that succeeds once in 8,000 episodes.</Prose>
<Prose>“Every action is tried again and again” is true here at the first junction, and it does not help. One lucky step is not enough: exploration has to be kept up over a whole chain.</Prose>
<Prose>Optimism can do that, if it is carried through a plan. Treat every move that was never tried as if it were worth 1, and plan the whole way with what is known. Then an untried move far down the road makes the first step attractive. We ran all three, 100 times each:</Prose>
<Table caption="Episodes until the prize is reached for the first time: median of 100 runs" headings={['Junctions', 'Coin toss', 'ε-greedy, ε = 0.1', 'Optimistic plan']} rows={[['2', '3', '13', '3'], ['4', '10', '1,235 (18 runs failed)', '5'], ['6', '48', 'over 20,000 (78 failed)', '7'], ['8', '224', 'over 20,000 (93 failed)', '9'], ['10', '666', 'over 20,000 (100 failed)', '11']]} />
<Prose>“Failed” means no prize within 20,000 episodes. The optimistic plan needs about one episode per junction, since each one settles at least one open question. The program is <code>junctions.py</code>. Our world is a small version of an example called “deep sea”, from Osband and colleagues. It is built to be hard for random steps: nothing on the way hints at the prize. Where small rewards point the way, ε-greedy can do well.</Prose>
<Deeper>Thompson sampling carries over too, with one condition. Suppose you believe that each world, “prize” or “no prize”, has chance 1/2. Draw one world <em>per episode</em> and act on it to the end. Then every second episode goes all the way. If you draw afresh at every junction, you need “prize” five times in a row, and the chance falls to 1/32. That is the coin again. Russo and colleagues therefore keep one drawn model for a whole episode; this is called posterior sampling for reinforcement learning.</Deeper>
<Prose>There is a second difference. In a bandit a reward belongs to the pull that caused it. Here the 1 at the end was caused by five choices. How a value travels back to earlier choices is the subject of <a href={topic('mdps-bellman-equations-dynamic-programming')}>MDPs, Bellman Equations & Dynamic Programming</a> and <a href={topic('monte-carlo-temporal-difference-td-methods')}>Monte Carlo & Temporal Difference (TD) Methods</a>. And when a world has too many states to count, the bonus has to come from somewhere else, for example from how surprising a state is: <a href={topic('reward-shaping-intrinsic-motivation-curiosity-rnd', '#5-pay-for-what-is-new')}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a>. <a href={topic('hierarchical-rl-options-goal-conditioned-ham')}>Hierarchical RL (Options, Goal-Conditioned, HAM)</a> tries another way: an agent that decides in larger pieces has fewer choices between it and the prize.</Prose>

<H2>{"12. Choose a method"}</H2>
<Prose>Start with the situation, not with the method.</Prose>
<Table caption="What to ask first" headings={['Your situation', 'A sensible start', 'Watch out for']} rows={[
  ['0/1 rewards, results at once, nothing to tune on', 'Thompson sampling from Beta(1, 1)', 'a starting belief that is sure and wrong'],
  ['rewards in a known range, no wish for randomness', 'UCB1, or a smaller constant tuned on similar problems', 'a constant tuned on problems of another kind'],
  ['you need something simple inside a larger system', 'ε-greedy with ε tuned; let it shrink if the world stays fixed', 'an ε that shrinks to 0 too fast'],
  ['the best arm depends on something you can see', 'a model per arm with a bonus or a draw', 'features that leave out what matters'],
  ['the world changes', 'any of them with fading counts or a constant step size', 'the price of forgetting while nothing changes'],
  ['reports come in batches', 'count what is still waiting, or draw at random', 'a whole batch on one arm'],
  ['a choice changes what you can choose next', 'a method for many states', 'exploration by single random steps']]} />
<Prose>A few neighbours have names of their own. If you only want to find the best arm at the end and do not mind the cost on the way, that is <strong>best-arm identification</strong>, and these rules are not made for it. If rewards are set by an opponent and not by chance, look for <strong>adversarial bandits</strong>. If the starting belief is taken seriously, the best possible rule can be computed as a plan over beliefs; for one well-known case the <strong>Gittins index</strong> does that. And if the goal is a trustworthy statement about which version is better, with a known chance of error, you want an experiment: <a href={topic('a-b-testing-sequential-analysis-at-scale')}>A/B Testing & Sequential Analysis at Scale</a> (planned).</Prose>
<Prose>For a use of UCB1 in a running system, see <a href={topic('multi-model-serving-model-routing')}>Multi-Model Serving & Model Routing</a>, where the arms are language models and each has a price.</Prose>
<Prose>Back to the courier with one good morning and two bad ones. Should they keep to the route that worked? No, not without trying the others again: one morning says little about a route, and only new mornings on the others can show a mistake. The rules differ in when they go back. Greedy would have kept to Hill for ever. ε-greedy would try the others now and then, whatever had happened. UCB1 would go back as soon as their bonus had grown long enough. Thompson sampling holds Beta(2, 1) against two times Beta(1, 2), and takes another route on the very next morning with a chance of 27%.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"13. Practice"}</H2>
<Prose>Tasks 1 to 4 need paper or a few lines of code. Tasks 5 to 7 use <code>bandits.py</code>.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The seed trays — core"}</H3>
<Prose>A gardener sowed three kinds of seed, one seed per tray. The true chances of sprouting are 0.85, 0.75 and 0.5, and the gardener does not know them. The trays: 8 of the first kind, 20 of the second, 12 of the third. In all, 27 seeds sprouted. Compute what you can of the three regrets. Then say, for each of the three, the least that the gardener would have to be told to work it out as well.</Prose>
<details><summary>Hint</summary><Prose>One of the three is a mean over many gardens.</Prose></details>
<details><summary>Solution</summary><Prose>The gaps are 0, 0.1 and 0.35. Reg<sub>t</sub> = 20 · 0.1 + 12 · 0.35 = 2 + 4.2 = 6.2. Realised regret = 40 · 0.85 − 27 = 34 − 27 = 7. The harvest was a little unlucky for these choices.</Prose><Prose>Expected regret cannot be found from one garden. It needs the mean number of sowings over all possible runs, so also the rule by which the gardener chose.</Prose><Prose>The gardener has the 40 trays, the choices and the 27. For realised regret one number is missing, the best chance 0.85. For Reg<sub>t</sub> they need the gap of every kind they sowed. For expected regret they need all three chances, and their own way of choosing written down as a rule.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Three pumps — core"}</H3>
<Prose>After 50 starts, pump A has worked 15 times out of 22, pump B 16 out of 21 and pump C 3 out of 7. Which one does UCB1 start next? For which bonus constants would the one with the best average be started instead?</Prose>
<details><summary>Hint</summary><Prose>ln 50 = 3.912. For the second question, set two totals equal and solve for the constant. Compare with the strongest rival.</Prose></details>
<details><summary>Solution</summary><Prose>Averages: 0.682, 0.762, 0.429. Bonuses with √2: 0.596, 0.610, 1.057. Totals: 1.278, 1.372, 1.486. UCB1 starts C.</Prose><Prose>B and C are equal when 0.762 + 0.432 c = 0.429 + 0.748 c, so at c = 0.333/0.316 ≈ 1.05. Below that, B is started. A is never ahead of B: its average is lower and, with one start more, its bonus is shorter.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. It seems to work — core"}</H3>
<Prose>A colleague’s Thompson sampling draws from <code>rng.beta(1 + on_time, 1 + pulls)</code>. On three arms with chances 0.5, 0.6 and 0.7 its regret curve bends nicely. Still, something is wrong. What does the program believe about an arm with chance 0.7 after many pulls? Why does it often find the best arm all the same? Write a test that catches the fault without looking at regret.</Prose>
<details><summary>Hint</summary><Prose>What should the second number count? Then work out the mean of the belief for large counts.</Prose></details>
<details><summary>Solution</summary><Prose>The second number should count failures, <code>pulls - on_time</code>. Here every pull counts as one, successes included. After many pulls with share q the mean of the belief tends to q/(1 + q). For 0.7 that is 0.41.</Prose><Prose>q/(1 + q) grows with q, so the order of the arms is right, and the rule does move towards the best one. But the values are too low and lie closer together than they should, so it goes on trying bad arms for longer. In our run (1,000 runs of 2,000 pulls) regret was 51.7 instead of 20.9. With chances 0.05 and 0.1 it was 8.9 instead of 8.2: there you would hardly notice. The bend of the curve shows that a rule learns, not that it is correct.</Prose><Prose>A test: feed 700 successes in 1,000 pulls and require that the mean of many draws lies within 0.02 of 0.7. The faulty line gives 0.41. A second good test: one success in one pull must give a mean of 2/3; the faulty line gives 1/2.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two beliefs with one mean — deeper"}</H3>
<Prose>Two vaccines’ storage boxes have beliefs Beta(12, 3) and Beta(40, 10) about the chance of staying cold. Both means are 0.8. Does Thompson sampling take each half of the time? Say first which way it should lean and why, then compute it.</Prose>
<details><summary>Hint</summary><Prose>Is the wide curve the same on both sides of 0.8? On which side of its mean does more than half of it lie?</Prose></details>
<details><summary>Solution</summary><Prose>Not quite. The first is taken 53.2% of the time, by <code>chance_best([12, 40], [3, 10])</code>, and a million draws agree.</Prose><Prose>The wide curve cannot go above 1, but it has a long tail downwards. The tail pulls the mean down, so more than half of the curve lies above its own mean. In a direct comparison with a narrow curve at the same mean it wins a little more often. When it loses, it loses by more. So being uncertain helps an arm here only slightly. The large effect of uncertainty comes when the uncertain arm looks <em>worse</em>: a wide curve can still reach over a narrow one, and a narrow one cannot.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Is it worth looking at the sky? — core"}</H3>
<Prose>Two farms choose each day between watering plan A and plan B. On both, 60% of the days are dry. The table gives the chance of a good day. For each farm find the best single plan, the best rule that looks at the sky first, and the gain from looking. Then add the sky to a Thompson sampler, simulate both farms for 2,000 days, and explain what you see.</Prose>
<Table caption="Chance of a good day" headings={['Farm and plan', 'Dry day', 'Wet day']} rows={[['North, A', '0.9', '0.5'], ['North, B', '0.7', '0.2'], ['South, A', '0.9', '0.3'], ['South, B', '0.5', '0.6']]} />
<details><summary>Hint</summary><Prose>For the rule that looks, take the better plan within each column, then weight with 0.6 and 0.4.</Prose></details>
<details><summary>Solution</summary><Prose>South: A alone gives 0.6 · 0.9 + 0.4 · 0.3 = 0.66, B alone 0.54. Looking gives 0.6 · 0.9 + 0.4 · 0.6 = 0.78, a gain of 0.12 per day.</Prose><Prose>North: A alone gives 0.74, B alone 0.50, and looking also gives 0.74. The sky matters a great deal for the result, but not for the choice: A is better on both kinds of day. The gain is 0.</Prose><Prose>In the simulation, a sampler with one belief per plan <em>and</em> kind of day keeps four beliefs instead of two. In our 1,000 runs of 2,000 days, measured against the best rule that looks, South lost 253 good days without the sky and 10 with it. On North there is more to learn and nothing to gain: 7.4 were lost without the sky and 11.0 with it. What counts for a context is whether it changes which arm is best.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. The report — deeper"}</H3>
<Prose>A report says: “On five arms with chances 0.3, 0.4, 0.5, 0.6 and 0.7, UCB had a regret of 19 after 1,000 pulls and ε-greedy 48. UCB is better.” In the appendix: ε was 0.1; the bonus constant was the best of 0.2, 0.5, 1 and 1.4 on the runs shown; there were 5 runs. List what you would change. Then design and run your own comparison on arms with chances drawn between 0.2 and 0.4.</Prose>
<details><summary>Hint</summary><Prose>Count problems, runs, and settings tried for each side. Which data chose, and which data scored?</Prose></details>
<details><summary>Solution</summary><Prose>Changes: tune ε as carefully as the constant; choose both on problems that are not scored; use many problems and not one; use hundreds of runs; give both rules the same reward tables; show the difference with an interval, and the other settings too.</Prose><Prose>One good design: 400 problems to choose, 1,000 others to score, ε from 0.01, 0.03, 0.1, 0.3, and the constant from 0.1, 0.3, 0.5, 1.4. In our run that chose ε = 0.1 and 0.3 for the constant. On the fresh problems regret was 27.0 for ε-greedy and 19.7 for the bonus. The difference is 7.3, with a 95% interval from 6.2 to 8.4. So the bonus does win here, but by far less than the report’s 29. Your numbers will differ with other seeds and grids; what must agree is that the lead is stated on problems that chose nothing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. No answer — deeper"}</H3>
<Prose>A shop tests two ways of packing glass. With boxes 90% of parcels arrive intact, with bags 70%. Customers are asked, but only half of the box customers reply, and 80% of the bag customers. The program is Thompson sampling, and it writes a parcel down as broken when no reply comes. What will it come to believe about the two, and which will it settle on? Write a test that fails. Repair the program, and say when your repair would not be enough.</Prose>
<details><summary>Hint</summary><Prose>What is the chance that a parcel is written down as intact?</Prose></details>
<details><summary>Solution</summary><Prose>A parcel counts as intact only if it is intact <em>and</em> the customer replies: 0.9 · 0.5 = 0.45 for boxes, 0.7 · 0.8 = 0.56 for bags. So the program settles on bags, the worse way. In our run of 2,000 parcels it chose boxes for only 6% of them. More parcels make it surer, not wiser.</Prose><Prose>The test: simulate with these four numbers and require that the average stored for boxes lies near 0.9. It gives 0.45. The repair: update only when a reply has come, and count the silent parcels separately. Then boxes were chosen 98% of the time, with averages 0.90 and 0.70.</Prose><Prose>This is enough only if intact and broken parcels are answered equally often within each way of packing. If annoyed customers reply more, the replies themselves are tilted. Then you must learn the reply rates, for example by calling a random sample of the silent ones.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://tor-lattimore.com/downloads/book/book.pdf">Lattimore and Szepesvári, Bandit Algorithms</a>, free online. The full theory with proofs. Read chapters 4, 6 and 7 after section 7 of this lesson.</li>
<li><a href="https://arxiv.org/abs/1707.02038">Russo, Van Roy, Kazerouni, Osband and Wen, A Tutorial on Thompson Sampling</a>. Many worked cases, among them context, a changing world and reinforcement learning. Read it after section 6.</li>
<li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto, Reinforcement Learning: An Introduction</a>, second edition, chapter 2. A gentle treatment of the same first steps: greedy and ε-greedy (sections 2.2 and 2.3), the running average (2.4), a fixed step size for a changing world (2.5), the optimistic start (2.6), the bonus (2.7), context, there called associative search (2.9), and a few sentences on the Gittins index and Thompson sampling (2.10). Their optimistic start differs from ours: starting values of 5 and a fixed step size of 0.1, where we add invented successes to a plain average. Section 2.8 has gradient bandits, which learn preferences instead of averages and lead to policy gradients; this lesson leaves them out.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://homes.di.unimi.it/~cesabian/Pubblicazioni/ml-02.pdf">Auer, Cesa-Bianchi and Fischer (2002), Finite-time Analysis of the Multiarmed Bandit Problem</a>: UCB1, its theorem, UCB1-Tuned and the shrinking ε.</li>
<li><a href="https://arxiv.org/abs/1204.5721">Bubeck and Cesa-Bianchi (2012), Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems</a>: the other names for regret (section 1), a bound for every bonus constant above 1 (theorem 2.1), and the lower limit for 0/1 rewards (theorem 2.2).</li>
<li><a href="https://arxiv.org/abs/1209.3353">Agrawal and Goyal, Further Optimal Regret Bounds for Thompson Sampling</a>, and <a href="https://arxiv.org/abs/1205.4217">Kaufmann, Korda and Munos (2012), Thompson Sampling: An Asymptotically Optimal Finite Time Analysis</a>.</li>
<li><a href="https://arxiv.org/abs/1003.0146">Li, Chu, Langford and Schapire (2010), A Contextual-Bandit Approach to Personalized News Article Recommendation</a>: LinUCB.</li>
<li><a href="https://arxiv.org/abs/0805.3415">Garivier and Moulines, On Upper-Confidence Bound Policies for Non-Stationary Bandit Problems</a>: fading counts and sliding windows.</li>
<li><a href="https://proceedings.neurips.cc/paper/2011/hash/e53a0a2978c28872a4505bdb51db06dc-Abstract.html">Chapelle and Li (2011), An Empirical Evaluation of Thompson Sampling</a>: among other things, late reports.</li>
<li><a href="https://arxiv.org/abs/1703.07608">Osband, Van Roy, Russo and Wen, Deep Exploration via Randomized Value Functions</a>: the “deep sea” example.</li>
<li><a href="https://arxiv.org/abs/1708.01977">Nie, Tian, Taylor and Zou (2018), Why Adaptively Collected Data Have Negative Bias and How to Correct for It</a>.</li>
<li><a href="https://vowpalwabbit.org/docs/vowpal_wabbit/python/latest/tutorials/python_Contextual_bandits_and_Vowpal_Wabbit.html">Vowpal Wabbit, tutorial on contextual bandits</a>, read December 2026.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now find the morning on which a greedy rule stops learning; compute regret from a log and say which of the three regrets a plot shows; carry out one step of ε-greedy, UCB1 and Thompson sampling from the same counts; derive the bonus from Hoeffding’s inequality and explain its logarithm; name what each promise assumes; set up a comparison in which both sides are tuned and scored fairly; and say what context, change, late reports and several states do to all of this.</Prose>
<Prose>Where this leads: <a href={topic('q-learning-sarsa')}>Q-Learning & SARSA</a> uses ε-greedy in worlds with many states. <a href={topic('on-policy-off-policy-importance-sampling')}>On-Policy, Off-Policy & Importance Sampling</a> asks what another rule would have earned, given only the log of the one that ran. <a href={topic('concentration-inequalities-hoeffding-bernstein-chernoff')}>Concentration Inequalities</a> is worth a second look now that you have used a limit to make a decision and not only to judge one.</Prose>
</section>
</div> };
