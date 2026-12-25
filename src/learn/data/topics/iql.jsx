import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BalanceFigure, BellFigure, CarryFigure, DialFigure, FairFigure, FitsFigure, GridFigure, LossFigure, MapFigure, OddsFigure, ResultsFigure } from '../../components/lesson-labs/iql-reading-flow/IqlFigures.jsx';
import { DialLab, ExpectileLab, LuckLab, NotebookLab } from '../../components/lesson-labs/iql-reading-flow/IqlLabs.jsx';
import { Table } from '../../components/lesson-labs/iql-reading-flow/IqlShared.jsx';
import { cartRows, chosenRows, joinedRows, moreRows, valueRows, versionRows } from '../iql-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/iql/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="iql-branch" aria-label={`Deeper branch: ${title}`}><p className="iql-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="iql-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const offline = topic('offline-rl-conservative-q-learning-cql'), qlearning = topic('q-learning-sarsa'), distributional = topic('distributional-rl-c51-qr-dqn-iqn'), advantage = topic('baselines-advantage-estimation-gae'), sac = topic('sac-soft-actor-critic-maximum-entropy-rl');
const contracts = topic('rl-environment-contracts-termination-evaluation'), hidden = topic('partial-observability-belief-states-recurrent-policies'), transformer = topic('decision-transformer-sequence-modeling-for-rl'), imitation = topic('inverse-rl-imitation-learning-gail-dagger-bc');

export const sections = [['1-two-half-trips', '1. Two half-trips'], ['2-a-mean-that-leans', '2. A mean that leans'], ['3-two-fits-no-maximum', '3. Two fits, no maximum'], ['4-what-v-is-worth', '4. What V is worth'], ['5-luck-is-not-a-choice', '5. Luck is not a choice'], ['6-clone-what-turned-out-well', '6. Clone what turned out well'], ['7-the-dial-and-the-length-of-the-join', '7. The dial and the length of the join'], ['8-the-method-as-it-is-run', '8. The method as it is run'], ['9-measured', '9. Measured'], ['10-published-results-and-going-online', '10. Published results, and going online'], ['11-choose-check-repair', '11. Choose, check, repair'], ['12-practice', '12. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'IQL (Implicit Q-Learning)', readTime: '~55 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="iql-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Learning from a fixed notebook, untried actions, cloning and allowed actions, as in Offline RL & Conservative Q-Learning (CQL); the update of Q-Learning & SARSA; and the advantage of an action, as in Baselines, Advantage Estimation & GAE. For section 8, a network trained on squared error.">Learn values that are better than the behaviour in a notebook without ever asking about an action that the notebook does not hold. You will work the method by hand, see what its values stand for, find where luck misleads it, and compare it fairly with simpler methods.</LessonIntro>

<Prose opening="exploration">In the first lab, leave the level at 0.60, move the top value and watch which of the two marks follows it. Then try level 0.80. There the top value is itself the quantile, so both marks follow. In the second, look for the level at which luck wins. In the third, raise the level slowly and count the months. In the fourth, begin with small notebooks.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 7 without the proof in section 4, then section 9 without its part on networks, section 10 up to its deeper branch, and section 11. The proof, section 8, the part on networks and the end of section 10 are deeper branches. Of the tasks, 1, 2, 3, 5 and 6 fit this route. Task 4 needs section 8, and task 7 is a longer piece of code.</Prose>

<Prose>Two growers share a press house and its notebook. The first grows garden apples. In some years they sold them at the gate for 1. In other years they had them pressed and sold the juice, which only covered the cost. The second collects wild apples that nobody buys. They always press them, leave the juice to ferment, and sell cider for 5. What should the first grower do next year? No line in the notebook shows garden apples becoming cider. Can a program find the answer if it may never ask about anything that the notebook does not hold?</Prose>

<H2>{"1. Two half-trips"}</H2>
<Prose>Here is the whole notebook, 100 trips. The press house is invented, like every world in this lesson.</Prose>
<MapFigure />
<Prose>The answer is in the drawing. Press the garden apples, as the first grower often did. Then ferment the juice, as the second always did. Each step was logged, but in different trips. Using parts of different trips one after the other is what we call <strong>joining</strong>. Papers say “stitching”.</Prose>
<Prose>Pressing takes a year, and a payment one year later counts <M>{"\\gamma = 0.9"}</M> as much (two years later <M>{"\\gamma^2"}</M>, and so on). So the joined way is worth 0.9 · 5 = 4.5, and selling at the gate is worth 1.</Prose>
<Prose>Do the simple methods for a fixed notebook find it? They come from <a href={offline}>Offline RL & Conservative Q-Learning (CQL)</a>.</Prose>
<ul><li><strong>A clone</strong> copies the commonest action. Garden apples were sold 45 times and pressed 45 times, a tie. The juice was mostly sold, so the clone sells it, and then pressing brings nothing.</li>
<li><strong>A clone of the best trips</strong> keeps the trips with the highest return. Among garden apples the best trip is the one that sold at the gate. It sells.</li>
<li><strong>One step of improvement</strong> computes the values of the notebook’s own writers (drivers, in the offline RL lesson), as <a href={qlearning}>SARSA</a> does, and then picks the best action under them. (This “step” is one round of improvement, not a step in the world.) Of 55 lines about juice, 10 earned 5. So the juice is worth 50/55 = 0.91, and pressing 0.9 · 0.91 = 0.82. That is less than 1. It sells.</li></ul>
<CarryFigure />
<Prose>One step of improvement does learn to ferment the juice. But garden apples were judged with the juice <em>as it used to be treated</em>. The better choice is not carried back.</Prose>
<Prose>Q-learning would carry it back, with a maximum over the actions at the next state. In a notebook that is risky: the maximum may pick an action nobody tried, whose value is a guess that no new line will correct. One repair is a list of <em>allowed</em> actions, those with enough logged tries. For a short list of actions that is easy. If an action is an amount, say how many degrees to turn, no two lines may show the same one, and you need a model of what the writers tend to do.</Prose>
<Prose>Is there a way to carry the better choice back with no maximum and no list?</Prose>

<H2>{"2. A mean that leans"}</H2>
<Prose>Forget the apples for a moment. You have three numbers, 0, 1 and 5, and want one number <M>{"m"}</M> to stand for them. If you ask for the smallest sum of squared distances, you get the mean, 2.</Prose>
<Prose>Now make the square lopsided. Distances to values <em>above</em> <M>{"m"}</M> get weight <M>{"\\tau"}</M>, distances to values below get <M>{"1-\\tau"}</M>, with a level <M>{"\\tau"}</M> between 0 and 1:</Prose>
<Equation>{"\\begin{aligned}&\\operatorname{ex}_\\tau(X)=\\arg\\min_m\\ \\mathbb{E}\\big[\\,w\\,(X-m)^2\\big]\\\\&w=\\tau\\ \\text{if}\\ X>m,\\quad w=1-\\tau\\ \\text{otherwise}\\end{aligned}"}</Equation>
<Prose>The best <M>{"m"}</M> is the <strong>expectile</strong> of level <M>{"\\tau"}</M>. At 0.5 both sides count alike and it is the mean. Above 0.5 a miss upwards costs more, so <M>{"m"}</M> leans towards the high values.</Prose>
<Prose>You can find it with a balance. At the lowest point the slope is 0, and that says:</Prose>
<Equation>{"\\begin{aligned}&\\tau\\cdot(\\text{distances to values above, added up})\\\\&=(1-\\tau)\\cdot(\\text{distances to values below, added up})\\end{aligned}"}</Equation>
<Prose>Try level 0.8 and <M>{"m = 3.5"}</M>. Above lies only 5, at distance 1.5, which pulls with 0.8 · 1.5 = 1.2. Below lie 0 and 1, at distances 3.5 and 2.5, which pull with 0.2 · 6 = 1.2. They balance, so the expectile is 3.5.</Prose>
<BalanceFigure />
<LossFigure />
<Prose>A level may remind you of the <strong>quantile</strong> in <a href={distributional}>Distributional RL (C51, QR-DQN, IQN)</a>. There, each value pulls with a fixed strength, however far away it is. Here the pull grows with the distance. That makes three differences:</Prose>
<ul><li>A quantile counts how many values lie above. An expectile also weighs how far. Replace 5 by 50: the median stays 1, while the expectile at 0.8 moves from 3.5 to 33.5.</li>
<li>A quantile jumps from one value to another. An expectile glides.</li>
<li>“Quantile 0.8” means that 80% lie at or below. “Expectile 0.8” does not.</li></ul>
<Prose>There is also a difference in use. That lesson describes the spread of <em>returns</em>, that is, of luck. We will describe a spread over <em>actions</em>.</Prose>
<ExpectileLab />
<Prose>As the level goes to 1, the expectile rises towards the largest value that has a share above 0. It never quite gets there, and a rare large value is reached late. With 5 in a share <M>{"p"}</M> of the lines and 0 in the rest, it stands at <M>{"5\\tau p\\,/\\,(\\tau p+(1-\\tau)(1-p))"}</M>.</Prose>
<Program file="expectile.py" />
<Output file="expectile.py: output">{`values 0, 1, 5         0.2    0.5    0.6    0.7    0.8    0.9   0.95   0.99
expectile            1.000  2.000  2.429  2.923  3.500  4.182  4.571  4.911
quantile                 0      1      1      5      5      5      5      5
5 replaced by 50, level 0.8: expectile 33.5; the median is still 1`}</Output>
<FlowCheck prompt="Three equal values, 4, 4 and 4. What is the expectile at level 0.9?"><Prose>4. There is nothing above or below to pull. Leaning only matters where the values differ.</Prose></FlowCheck>
<Prose>So we have a number that comes close to the largest value in a pile without taking a maximum. What if the pile holds the values of the logged actions in one state?</Prose>

<H2>{"3. Two fits, no maximum"}</H2>
<Prose><strong>Implicit Q-learning</strong>, IQL (Kostrikov, Nair and Levine, 2021), fits two things to the notebook. Each line has a state <M>{"s"}</M>, the action <M>{"a"}</M> that was taken, the reward <M>{"R"}</M> and the next state <M>{"S'"}</M>.</Prose>
<ol><li><strong>V leans over the logged actions.</strong> <M>{"V(s)"}</M> is the expectile of <M>{"Q(s,a)"}</M> over the lines that start in <M>{"s"}</M>, at a level that we write <M>{"\\tau_V"}</M>.</li>
<li><strong>Q averages over what happened.</strong> <M>{"Q(s,a)"}</M> is the plain mean of the reward plus the discounted value of the next state.</li></ol>
<Equation>{"\\begin{aligned}V(s)&=\\operatorname{ex}_{\\tau_V}\\big(Q(s,a)\\big)\\ \\text{over logged}\\ a\\\\Q(s,a)&=\\text{mean of}\\ R+\\gamma\\,(1-\\text{terminated})\\,V(S')\\end{aligned}"}</Equation>
<Prose>Look at which pairs are read. The first fit asks for <M>{"Q"}</M> only at an action that stands in the line. The second asks for <M>{"V"}</M> at a state and for no action at all. So no untried action is ever looked up. The maximum of Q-learning is still there, but only <em>implicitly</em>, in the lean of <M>{"V"}</M>.</Prose>
<Prose>Do it for the press house with <M>{"\\tau_V = 0.9"}</M>, from the back:</Prose>
<FitsFigure />
<ul><li><strong>Juice.</strong> 45 lines are worth 0 and 10 are worth 5. Balance: 0.9 · 10 · (5 − 3.33) = 15 above and 0.1 · 45 · 3.33 = 15 below. So <M>{"V(\\text{juice}) = 3.33"}</M>.</li>
<li><strong>Pressing garden apples.</strong> 0 + 0.9 · 3.33 = 3.00.</li>
<li><strong>Garden apples.</strong> Selling is worth 1 and pressing 3.00, 45 lines each: <M>{"V = 2.80"}</M>.</li></ul>
<Prose>Pressing now beats selling, 3.00 against 1. The good news has travelled back through the notebook. The level decides how far:</Prose>
<Table caption="The two fits in the press house. Pressing beats the gate’s 1 from level 0.5625 on" headings={['Level', 'V(juice)', 'Q(garden, press)', 'Best choice for garden apples']} rows={[['0.5', '0.91', '0.82', 'sell'], ['0.5625', '1.11', '1.00', 'a tie'], ['0.7', '1.71', '1.54', 'press'], ['0.9', '3.33', '3.00', 'press'], ['0.99', '4.78', '4.30', 'press']]} />
<Prose>At 0.5 the lean is gone, and we are back at one step of improvement. Towards 1 the values approach those of the best logged action, 5 and 4.5.</Prose>
<Prose>Why not let both fits lean, or both average? Because they face two different kinds of spread. The spread in the first fit comes from <em>choices</em>, and we may choose the good ones. The spread in the second comes from the <em>world</em>, and nobody may choose that. Section 5 shows what goes wrong otherwise.</Prose>
<H3>{"When a join is false"}</H3>
<Prose>One assumption hides in all this. Suppose that fermented <em>garden</em> juice turns to vinegar, and the notebook says only “juice”. Then pressing is worth 0, not 4.5. No line shows it, because garden juice was never fermented. Every method that joins is wrong here, and the ones that do not join keep their 1.</Prose>
<Prose>A join claims that the state holds everything that matters for what comes next. If it does not, see <a href={hidden}>Partial Observability, Belief States & Recurrent Policies</a>. Before you trust a join, ask whether the two halves really meet in the same place.</Prose>

<H2>{"4. What V is worth"}</H2>
<Prose>With a level between 0.5 and 1, <M>{"V"}</M> is neither the value of the writers nor the best value. Is it the value of anything?</Prose>
<Prose>It is. At 0.9 the juice was worth 3.33, which is 5 times 0.667. A grower who ferments two years out of three gets exactly that. The writers fermented in 10 lines of 55. So the odds of fermenting against selling were 10 to 45, and in <M>{"V"}</M> they are 90 to 45: nine times as high. Nine is 0.9/0.1.</Prose>
<OddsFigure />
<Prose>This holds in general. We call it the <strong>odds rule</strong>. A policy may multiply the logged chance of each action by a factor. Allow all policies whose largest factor is at most <M>{"\\tau_V/(1-\\tau_V)"}</M> times the smallest. Then <M>{"V(s)"}</M> is the highest average of <M>{"Q"}</M> that such a policy can reach.</Prose>
<Prose>So the level is a permission: how far may the odds move away from the notebook? At 0.5 the ratio is 1 and nothing may move. At 0.9 it is 9, at 0.99 it is 99. An action with share 0 stays at 0, and every logged action keeps some share.</Prose>
<Prose>The policy that reaches this value is called the <strong>implied policy</strong>. It gives weight <M>{"\\tau_V"}</M> to the actions above <M>{"V"}</M> and <M>{"1-\\tau_V"}</M> to the others. It is <em>not</em> the policy that IQL sends out. Section 6 makes another one, and <M>{"V"}</M> does not say what that one earns.</Prose>
<Prose>Three conditions. The level is at least 0.5; below that <M>{"V"}</M> is the <em>lowest</em> value under the limit turned round. The fits are exact, with <M>{"Q"}</M> a plain average over outcomes and every state that is met present in the notebook. And “worth” means worth in the world as the notebook shows it, with its averages. The limit also holds for each state, not for each trip: over seven steps the shifts multiply.</Prose>
<Branch title="why the odds rule is true" next="5. Luck is not a choice">
<Prose>For one state this is a known property of expectiles. Bellini, Klar, Müller and Rosazza Gianin proved it in 2014; we read it as quoted in a later paper (see the references). Applying it in every state of a notebook is our step; the proof is below.</Prose>
<Prose><strong>One state.</strong> Let <M>{"\\beta(a)"}</M> be the logged shares, <M>{"m"}</M> the expectile of <M>{"Q"}</M> at level <M>{"\\tau \\ge 0.5"}</M>, and <M>{"y(a)"}</M> the factors of a policy, so that <M>{"\\sum_a \\beta y = 1"}</M>. Take <M>{"c"}</M> as the largest factor divided by <M>{"\\tau"}</M>. Since the ratio is at most <M>{"\\tau/(1-\\tau)"}</M>, all factors lie between <M>{"(1-\\tau)c"}</M> and <M>{"\\tau c"}</M>. Split the average into actions above and below <M>{"m"}</M>. Use the largest factor above and the smallest below:</Prose>
<Equation>{"\\begin{aligned}&\\textstyle\\sum_a\\beta y\\,(Q-m)\\\\&\\le c\\Big[\\tau\\!\\!\\sum_{Q>m}\\!\\beta\\,(Q-m)\\\\&\\qquad-(1-\\tau)\\!\\!\\sum_{Q\\le m}\\!\\beta\\,(m-Q)\\Big]=0\\end{aligned}"}</Equation>
<Prose>The bracket is 0, because it is the balance of section 2. So no allowed policy has an average above <M>{"m"}</M>. The one with <M>{"y=\\tau c"}</M> above <M>{"m"}</M> and <M>{"(1-\\tau)c"}</M> elsewhere reaches it.</Prose>
<Prose><strong>Every state.</strong> The limit applies in each state by itself. So <M>{"V(s)=\\max_y\\sum_a\\beta y\\,Q(s,a)"}</M> with <M>{"Q=\\text{mean of }R+\\gamma V(S')"}</M> is the equation for the best value in a task where, in each state, you choose among these factors. With <M>{"\\gamma<1"}</M> it has one solution, and that solution is the value of a real policy: the implied one.</Prose>
<Prose>We checked the first part with a linear program that knows nothing about expectiles:</Prose>
<Program file="odds_rule.py" />
<Output file="odds_rule.py: output">{`300 random cases, largest gap between the two: below 1e-9
juice, tau 0.9: linear program 3.3333, expectile 3.3333`}</Output>
</Branch>
<Prose>So with exact averages <M>{"V"}</M> promises nothing that is out of reach. But averages from a notebook are not exact. A value may be high because the choice was good, or because somebody was lucky.</Prose>

<H2>{"5. Luck is not a choice"}</H2>
<Prose>Give the garden apples a third use. An autumn fair awards a prize of 5 in one year out of ten, and nothing otherwise. On average the fair pays 0.5, half of what the gate pays.</Prose>
<Prose>Now be careless and let one lopsided fit do everything: fit the value of an action directly to reward plus next value, with the lopsided square. At level 0.9 the fair’s payouts, one 5 and nine 0s, have the expectile 2.50. That is far above the gate’s 1. The apples go to the fair and earn 0.5.</Prose>
<FairFigure />
<Prose>One loss cannot tell a good <em>choice</em> from good <em>luck</em>. Both are high numbers in the same pile. The IQL paper writes this single fit down first and rejects it for this reason. With a separate step for <M>{"Q"}</M>, the luck is averaged out <em>before</em> anything leans.</Prose>
<LuckLab />
<Prose>With one fit, luck wins from level 9/13 = 0.69 on. With two fits the fair stays at 0.50 at every level. When the prize is certain, both fits agree, because there is no luck left.</Prose>
<Program file="press_house.py" />
<Output file="press_house.py: output">{`press, one step of improvement: 0.818    press, best logged action: 4.5    sell: 1
tau_V   V(juice)  Q(garden, press)  V(garden)  share of ferment in V
0.5       0.909          0.818        0.909          0.182
0.5625    1.111          1.000        1.000          0.222
0.7       1.707          1.537        1.376          0.341
0.8       2.353          2.118        1.894          0.471
0.9       3.333          3.000        2.800          0.667
0.99      4.783          4.304        4.271          0.957
the autumn fair (pays 5 one year in ten), against the gate's 1
tau     one lopsided fit   separate Q step
0.500         0.50               0.50
0.692         1.00               0.50
0.900         2.50               0.50
0.990         4.58               0.50`}</Output>
<H3>{"The protection is thin when tries are few"}</H3>
<Prose>The separate step can only average the lines there are. If the fair was tried once and won, its average is 5. How often does the logged average of the fair beat the gate’s 1?</Prose>
<Table caption="Chance that the fair’s logged average is above 1" headings={['Tries', 'Chance']} rows={[['1', '10%'], ['3', '27%'], ['10', '7.0%'], ['20', '4.3%'], ['50', '0.9%'], ['100', '0.08%']]} />
<Prose>It is worst after a few tries. And the more rarely tried actions there are, the likelier it is that one of them was lucky. The averages go into <M>{"V"}</M>, and from there back through the notebook. IQL has no cure for this. It never asks about an <em>untried</em> action, but it does believe a <em>rarely tried</em> one.</Prose>
<FlowCheck prompt="A colleague fits V with a leaning loss to the returns that followed each state in the log, and leaves Q out to save a network. In which worlds is that harmless?"><Prose>In worlds without chance. If the same action in the same state always leads to the same payout, all spread comes from choices. As soon as payouts or next states vary by chance, the leaning V counts on being lucky.</Prose></FlowCheck>

<H2>{"6. Clone what turned out well"}</H2>
<Prose>We have values but no policy. Picking the action with the highest <M>{"Q"}</M> would bring the untried actions back in, at least when <M>{"Q"}</M> is a network that answers for every action.</Prose>
<Prose>So IQL clones, with weights. The <a href={advantage}>advantage</a> <M>{"Q(s,a)-V(s)"}</M> says how much better a logged action was than <M>{"V"}</M>. Here <M>{"V"}</M> leans, so in most lines it is negative. Line <M>{"i"}</M> of the notebook gets the weight</Prose>
<Equation>{"u_i=\\min\\!\\big(e^{\\,c_{\\text{adv}}\\,(Q(s_i,a_i)-V(s_i))},\\ u_{\\max}\\big)"}</Equation>
<Prose>and the policy is trained to give the logged actions a high chance, each line counted <M>{"u_i"}</M> times:</Prose>
<Equation>{"\\text{loss}=-\\operatorname{mean}_i\\ u_i\\,\\log\\pi(a_i\\mid s_i)"}</Equation>
<Prose>We call this <strong>weighted cloning</strong>. Papers call it advantage-weighted regression, after Peng and colleagues (2019), who derive it from “improve, but stay close to the data”. In a table the result is simply the logged share times the weight, scaled to add up to 1. It has the shape of the soft policy in <a href={sac}>SAC (Soft Actor-Critic) & Maximum Entropy RL</a>, with the logged shares in front.</Prose>
<Prose>The factor <M>{"c_{\\text{adv}}"}</M> is the <strong>sharpness</strong>. At 0 all lines count alike, and we have the plain clone. For the juice, with <M>{"V = 3.33"}</M> from level 0.9:</Prose>
<Table caption="Share of “ferment” in the policy that is sent out" headings={['Sharpness', 'Share of “ferment”']} rows={[['0', '18%'], ['0.3', '50%'], ['1', '97%'], ['3', '100%, rounded']]} />
<Prose>The implied policy had 67%. So the policy sent out can be sharper or softer than the one that <M>{"V"}</M> stands for.</Prose>
<H3>{"What the cap does"}</H3>
<Prose>The exponential grows fast, and a single line could rule a whole batch. So weights are capped, at 100 in the authors’ code. The cap has a price: it makes “good” and “very good” the same. Two actions have advantages 2 and 4 and logged shares of 90% and 10%, with sharpness 3. Without a cap the better one gets 98%. With the cap both weights are 100, and it gets its 10% back.</Prose>
<Prose>Without the cap, <M>{"V"}</M> would not even matter in a table. It multiplies all weights of a state by the same number, which cancels. With a network it also decides how much each state counts.</Prose>
<H3>{"What such a policy can and cannot put out"}</H3>
<Prose>In a table, an action with share 0 keeps chance 0. That is the safety of the method, and also its limit: it will never do anything new.</Prose>
<Prose>With amounts as actions, the safety has a gap. Say that the good amounts were near −1 and near +1, for example a turn to the left or to the right around a tree. A policy that puts out one bell curve, cloned from both, has its top at 0.</Prose>
<BellFigure />
<Prose>Nobody tried 0. Hansen-Estruch and colleagues (2023) show such a failure and replace the bell curve by a richer model. Remember the difference: <strong>looking up no untried action while learning values does not stop the policy from choosing one.</strong></Prose>

<H2>{"7. The dial and the length of the join"}</H2>
<Prose>In the press house the join had two steps, and level 0.6 was enough. What if it is longer?</Prose>
<Prose>A barrel of cider has stood for 0 to 7 months. Each month its owner does one of three things:</Prose>
<ul><li><strong>Sell.</strong> It pays 1, or 10 in month 7, when the cider is ripe.</li>
<li><strong>Store.</strong> Nothing is paid. With chance 0.9 the barrel is there next month. Otherwise it has turned to vinegar and is lost. A ripe barrel that is stored always spoils.</li>
<li><strong>Go to one of three fairs</strong>, all alike. A prize of 5 with chance 0.1, else nothing.</li></ul>
<Prose>With <M>{"\\gamma = 0.9"}</M> a month, the best plan is to store until month 7 and then sell. From month 0 that is worth 10 · 0.81<sup>7</sup> = 2.29, against 1 for selling at once.</Prose>
<Prose>The writers of the notebook did not know this. In every month they sold with chance 0.50, stored with 0.35 and visited each fair with 0.05. Barrels began at any month. So the notebook shows many short pieces of the way, and a full trip from month 0 to a ripe sale is rare.</Prose>
<Program file="barrel.py" />
<Prose>First without any sampling noise: we give the two fits the exact shares and averages.</Prose>
<Program file="table_iql.py" />
<Output file="table_iql.py: output">{`exact shares of the writers. Choices for months 0 to 7: S sells, > stores
tau_V   V(0)   implied policy   greedy on Q   its value from month 0
0.5     0.803        0.803         SSSSS>>S        1.000
0.6     0.854        0.854         SSSS>>>S        1.000
0.7     0.898        0.898         SSS>>>>S        1.000
0.8     0.937        0.937         SS>>>>>S        1.000
0.9     0.994        0.994         >>>>>>>S        2.288
0.95    1.397        1.397         >>>>>>>S        2.288
0.99    2.052        2.052         >>>>>>>S        2.288
best value from month 0: 2.288
smallest tau_V at which the greedy choice stores, from month 6 down to 0:
0.110  0.316  0.535  0.684  0.783  0.850  0.899`}</Output>
<Prose>Read the choices from right to left. At 0.5, one step of improvement, only months 5 and 6 store. Each higher level adds a month or two, and only near 0.9 does the news of the ripe barrel reach month 0.</Prose>
<DialFigure />
<Prose>In this notebook, every further step of the join asks for more lean. The reason is the odds rule. “Store” has share 0.35, and the policy behind <M>{"V"}</M> must leave some chance to the other actions. So each month loses a part of what follows, and the losses multiply. The two bars on the right, for months 5 and 6, reach below 0.5: there the writers’ own value is already enough.</Prose>
<Prose>Two more things stand in the output. The value of the implied policy, computed separately, equals <M>{"V(0)"}</M> at every level, as the odds rule says. And even at 0.99, <M>{"V(0)"}</M> is 2.05, below the best 2.29, although the choices are already the best ones.</Prose>
<DialLab />
<Prose>Try level 0.9 and move the share of “store”. From 0.35 to 0.85 the whole way is joined. With a smaller share too little of the news gets through. With a larger one it breaks as well, for another reason: these writers also store the <em>ripe</em> barrel, which spoils, so the good end is rare. At 0.99 the way is joined for every share in the lab.</Prose>
<H3>{"The same dial with one fit"}</H3>
<Prose>And the single lopsided fit of section 5, on the same barrel?</Prose>
<Program file="one_fit.py" />
<Output file="one_fit.py: output">{`choices for months 0 to 7: S sells, > stores, F goes to a fair
tau      one fit: choices, claim, truth in month 0     two fits: choices, claim, truth in month 0
0.5            SSSSS>>S     1.00    1.00                  SSSSS>>S     1.00    1.00
0.6            SSSS>>>S     1.00    1.00                  SSSS>>>S     1.00    1.00
0.7            FFF>>>>S     1.03    0.50                  SSS>>>>S     1.00    1.00
0.8            FFF>>>>S     1.54    0.50                  SS>>>>>S     1.00    1.00
0.9            FF>>>>>S     2.50    0.50                  >>>>>>>S     1.01    2.29
0.99           F>>>>>>S     4.58    0.50                  >>>>>>>S     2.07    2.29`}</Output>
<Prose>From level 0.7 on it takes the barrel to a fair in month 0. At 0.99 it claims 4.58, which is more than the best policy can earn, and gets 0.50.</Prose>
<Prose>With sampled notebooks the picture is the same. We drew 100 of 3,000 barrels each and took the action with the highest <M>{"Q"}</M>. At level 0.99 one fit went to a fair in month 0 in 96 of them, claimed 4.70 on average and got 0.57. Two fits went to a fair in none, claimed 2.09 and got 2.29. But at level 0.9, where the join is only just won, two fits still went to a fair in 22 of 100: with averages so close, even 3,000 barrels leave room for luck.</Prose>

<H2>{"8. The method as it is run"}</H2>
<Branch title="networks, order of updates, ends and cuts" next="9. Measured">
<Prose>With many states, <M>{"V"}</M>, <M>{"Q"}</M> and the policy are networks, and each update uses a small random batch of lines. A slow copy of <M>{"Q"}</M>, written <M>{"\\bar{Q}"}</M> here and <M>{"Q_{w^-}"}</M> in the DQN lesson, gives steady targets. One update:</Prose>
<CodeBlock language="text" filename="one update">{`draw lines (obs, action, reward, next_obs, terminated)

1  gap     = q_slow(obs, action) - v(obs)
   weight  = tau_V if gap > 0 else 1 - tau_V
   v:        lower mean(weight * gap^2)

2  u       = min(exp(sharpness * (q_slow(obs, action) - v(obs))), u_max)
   policy:   lower -mean(u * log policy(action | obs))

3  target  = reward + gamma * (1 - terminated) * v(next_obs)
   q:        lower mean((q(obs, action) - target)^2)

4  q_slow  moves a small part kappa towards q`}</CodeBlock>
<Prose>No slope flows through <code>weight</code>, <code>u</code> or <code>target</code>. The policy does not feed back into the values, so you could also train it afterwards.</Prose>
<Program file="iql.py" />
<Output file="iql.py: output">{`1353 lines; cut into a month that no line leaves: none
updates   V(0)   likeliest logged action, months 0 to 7 (S sells, > stores, F goes to a fair)
      0   1.76   FFFFFFFF
    500   1.21   SS>>>>SS
   1000   1.54   >>>>>>>S
   1500   1.83   >>>>>>>S
   2000   1.83   >>>>>>>S
   2500   1.91   >>>>>>>S
   3000   1.85   >>>>>>>S
V(0) of the table on the same notebook: 1.85`}</Output>
<Prose>We followed the order in the authors’ released code, which we read (last commit of 23 January 2022). It has three details to know. It trains two Q networks and uses the smaller value in steps 1 and 2; ours has one. For the test it takes the policy’s most likely action. And the defaults inside its learner, level 0.8 and sharpness 0.1, are <em>not</em> the settings of the paper. Those stand in the configuration files: 0.7 and 3 for locomotion, 0.9 and 10 for mazes. The code calls the sharpness “temperature”, although a higher one makes the policy sharper.</Prose>
<H3>{"Ended, cut, and states that nobody left"}</H3>
<Prose>The rule of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a> holds here too. After an end there is no next value. After a cut, the next value stays in the target. We closed the notebook early on 20% of the barrels that were stored and still sound, in 100 notebooks of 3,000 barrels, level 0.99:</Prose>
<Table caption="Cut lines in the barrel notebooks, 100 notebooks. With exact averages V(0) is 2.05" headings={['A cut line …', 'Joined, of 100', 'Mean V(0)']} rows={[['keeps the value of the next state', '100', '2.09'], ['is stored as an end', '0', '1.04']]} />
<Prose>A cut can still cause trouble. If a trip was cut in a state from which no other line starts, <M>{"V"}</M> there is never fitted, and the target holds a guess. That is the old problem of the untried action, moved to a state. In a table with <M>{"\\gamma = 0.9"}</M>, such a line into a state whose value began at 0 gives 0 + 0.9 · 0 = 0; had it begun at 10, it would give 9. So <code>iql.py</code> counts these states before it trains.</Prose>
<H3>{"A library route"}</H3>
<Prose>The library d3rlpy has IQL ready made. We read the source of version 2.8.1 and did not run it here. Its <code>IQLConfig</code> takes <code>expectile</code> (our <code>tau_V</code>, 0.7 by default), <code>weight_temp</code> (our sharpness, 3.0), <code>max_weight</code> (our <code>u_max</code>, 100), <code>tau</code> (our <M>{"\\kappa"}</M>, 0.005) and <code>n_critics</code> (2). It is made for amounts as actions, with a bell curve as the policy. So it will not take the barrel’s list of actions, and the caution at the end of section 6 applies.</Prose>
</Branch>

<H2>{"9. Measured"}</H2>
<Prose>Is IQL better than the simpler ways? We gave six methods the same notebooks of the barrel, as tables. Each sends out its likeliest action for each month, and we know exactly what that policy earns. From month 0 the best policy is worth 2.29, and every other fixed choice of actions is worth at most 1. So a notebook either leads to the whole way or it does not: it is <em>joined</em> or not.</Prose>
<Prose>Each method had six settings, and one more if the best stood at the edge. We chose among them on 100 practice notebooks for each size, and then used 100 fresh ones. Before those runs we wrote down what would count as better: at least 10 more of the same 100 notebooks, with a 95% interval of the difference above 0. Two things to keep in mind. The choice used true values, which a real user of a notebook does not have. And pilot runs on other notebooks had already told us which settings to list.</Prose>
<ResultsFigure />
<Table caption="Fresh barrel notebooks: how many of 100 were joined (95% intervals)" headings={['Method', '100 barrels', '200 barrels', '300 barrels', '1,000 barrels']} rows={joinedRows} />
<Table caption="The same notebooks: what the policy earns from month 0 on average (95% intervals)" headings={['Method', '100 barrels', '200 barrels', '300 barrels', '1,000 barrels']} rows={valueRows} />
<ul><li><strong>The methods that do not join never get there.</strong> Clone and one step of improvement: 0 of 100 at every size up to 3,000 barrels. A clone of the best trips: 0 at the four sizes shown, 1 at 3,000. More data does not help, since the method cannot use it.</li>
<li><strong>A simple gate on the logged actions was never behind IQL.</strong> Allowed actions, those with at least 20% as many tries as the commonest one, joined 67, 87, 95 and 100. IQL joined 57, 82, 89 and 100. None of these differences passed our rule. At 100 barrels the gate is 10 ahead, with an interval from 1 behind to 20 ahead.</li>
<li><strong>That gap of 10 depends on one choice.</strong> At 100 barrels IQL’s sharpness of 3 won on the practice notebooks by a single one, 55 against 54 for sharpness 1. On the fresh notebooks sharpness 1 joined 67, as many as the gate.</li>
<li><strong>At two sizes no method could beat the gate by 10.</strong> It stands at 95 with 300 barrels and at 100 with 1,000. That is the ceiling.</li>
<li><strong>CQL needed more barrels.</strong> It was behind the gate by 13, 34 and 24 notebooks at the three smaller sizes, each with an interval below 0. IQL joined 29 more than CQL at 200 barrels (interval 19 to 40) and 18 more at 300 (10 to 27). At 100 it joined 3 more (−1 to 8), which is not settled. That holds for this world and these settings.</li>
<li><strong>With 100 barrels no method reached 90 of 100.</strong></li></ul>
<Prose>Two lines look odd. At 300 barrels the clone of the best trips earns only 0.86, and at 1,000 only 0.76, less than selling at once. Both times its setting was the best tenth, which won on the practice notebooks because it joined two of them at 300 and a single one at 1,000. The best trips from an early month include those that won at a fair. At 1,000 barrels, 49 of the 100 clones earn less than selling at once, 44 of them because they go to a fair in month 0. Cloning good results also clones good luck.</Prose>
<Prose>Because 100 notebooks left allowed actions and IQL unsettled, we added three batches of 300 other notebooks for each size, after we had seen the tables above. Only the second batch was planned: its count at 200 barrels looked high, so we ran the other two to check it. All three are shown. Here IQL has level 0.999 and sharpness 1 throughout, and allowed actions have a mark of 20%.</Prose>
<Table caption="Added later: how many more notebooks of 100 the gate joined than IQL (95% intervals), three batches of 300" headings={['Barrels', 'First batch', 'Second batch', 'Third batch']} rows={moreRows} />
<Prose>With 200 barrels the gate did better in every batch by our rule. With 300 it was ahead in every batch, and by more than 10 in two of them. With 100 the order is still not settled: only one interval lies above 0, and that lead is below 10.</Prose>
<Prose>In the lab you see the policies themselves. Each method has one fixed setting there: sharpness 3 for one step, sharpness 1 for IQL, 20% for the gate.</Prose>
<NotebookLab />
<H3>{"Lean and sharpness together"}</H3>
<Prose>Here is IQL with all levels and sharpnesses on the fresh notebooks of 300 barrels. Nothing was chosen from this table. Each cell says how many of 100 notebooks were joined; the more, the brighter.</Prose>
<GridFigure />
<Prose>In every column, more lean joined at least as many notebooks. That is a finding about a way of seven steps, about these sharpnesses and about sending out the likeliest action. It is no advice for other notebooks. Look at the bottom row instead. With the strongest lean, 89 notebooks were joined at sharpness 1 and only 59 at sharpness 30, a difference of 30 (95% interval 20 to 40). Why?</Prose>
<Prose>Our guess was luck, and it can be tested. We kept the same notebooks but replaced each logged average by the true one. Then 95 were joined at sharpness 1 and 100 at sharpness 30. With the true averages the disadvantage disappears; the higher sharpness was misled by averages that are high by chance. At low sharpness the logged share still has a say, and a lucky action that was tried only a few times has a small share.</Prose>
<Prose>Too low is no good either: at sharpness 0.3 the commonest action, “sell”, wins too often. In section 11 we come back to what you can do without true values.</Prose>
<H3>{"Do networks find the same?"}</H3>
<Prose>This part belongs to section 8. If you left that out, go on at “A second world”. It checks only the losses of section 8, not whether networks are a good idea here. We trained <code>iql.py</code> on 20 of the fresh notebooks of 1,000 barrels, and compared it with the table on the same notebook. The 3,000 updates were set beforehand on three other notebooks, by looking only at when <M>{"V(0)"}</M> stopped moving in one direction. The untrained networks stand beside it.</Prose>
<Output file="compare_networks.py: output">{`tau_V 0.5, 20 notebooks of 1,000 barrels
  table                joined  0 of 20 (0% to 17%)   mean V(0)  0.80
  networks, trained    joined  0 of 20 (0% to 17%)   mean V(0)  0.79   minus the table -0.01 (-0.05 to +0.02), largest distance 0.21
  networks, untrained  joined  0 of 20 (0% to 17%)   mean V(0) -0.15   minus the table -0.95 (-1.72 to -0.23), largest distance 4.61
tau_V 0.9, 20 notebooks of 1,000 barrels
  table                joined  3 of 20 (3% to 38%)   mean V(0)  1.07
  networks, trained    joined  3 of 20 (3% to 38%)   mean V(0)  1.06   minus the table -0.01 (-0.08 to +0.05), largest distance 0.44
  networks, untrained  joined  0 of 20 (0% to 17%)   mean V(0) -0.15   minus the table -1.22 (-2.00 to -0.49), largest distance 4.82
tau_V 0.99, 20 notebooks of 1,000 barrels
  table                joined 20 of 20 (83% to 100%)   mean V(0)  2.09
  networks, trained    joined 20 of 20 (83% to 100%)   mean V(0)  2.08   minus the table -0.00 (-0.04 to +0.02), largest distance 0.29
  networks, untrained  joined  0 of 20 (0% to 17%)   mean V(0) -0.15   minus the table -2.23 (-3.01 to -1.52), largest distance 5.78`}</Output>
<Prose>On average the trained <M>{"V(0)"}</M> lies within 0.01 of the table’s, and the joined counts are the same. Single runs stray more, by up to 0.44. At level 0.99 the likeliest actions agreed with the table’s in all months in 20 of 20 notebooks, at the two lower levels in 14 of 20 each. The untrained networks joined none, and their <M>{"V(0)"}</M> lay anywhere between −3.8 and 2.2. So one plausible number for <M>{"V"}</M> proves nothing by itself. The world has eight states; this says nothing about networks on large tasks.</Prose>
<H3>{"A second world: the sail cart"}</H3>
<Prose>The barrel was built so that joining matters. So we also took a world that was not made for IQL: the invented sail cart of <a href={offline}>the offline RL lesson</a>, with three of its four kinds of notebook. There the methods were compared as networks, and the summary was the mean of the middle half. Here every method is a table and the summary is the median. So the two sets of scores need not agree: the clone of the best trips had 69.3 on careful notebooks there, because a hardly trained network set untried sails and was lucky. The score is 0 for an even random choice of sail and 100 for the best policy. Every method again had six settings and one more at an edge, chosen on 20 practice notebooks by the true score. The numbers below come from 20 fresh ones. Here “better” had to mean at least 10 points, with an interval above 0. The settings stand in the last table of this section. For three of the six kinds of notebook IQL’s setting is the extra value beyond the edge of its list, so a longer list might have found a better one.</Prose>
<Table caption="Sail cart: median score of 20 fresh notebooks (95% intervals)" headings={['Notebook', 'Allowed actions', 'IQL', 'CQL', 'One step', 'Best trips', 'Clone']} rows={cartRows} />
<ul><li><strong>Mixed notebooks, 2,000 hours:</strong> allowed actions did better than IQL. IQL is 10.4 points behind (interval 5.8 to 14.0 behind). CQL is 8.6 points above IQL (5.0 to 14.8), less than the 10 we had asked for. The clone of the best trips has the highest median, 99.6, and is 15.3 points above IQL (9.5 to 20.9).</li>
<li><strong>Random notebooks, 8,000 hours:</strong> IQL did better than one step of improvement, by 22.8 points (17.6 to 25.9). Against allowed actions the difference is 0.0 (−0.6 to 0.0). At 2,000 hours neither difference passes our rule.</li>
<li><strong>Mixed notebooks, 8,000 hours:</strong> all but the clone stand above 95, too near the top to show a gain of 10. IQL’s level there is 0.55, which is nearly one step of improvement.</li>
<li><strong>Careful notebooks:</strong> every method has a median of 54.8, the plain clone too. With tables, as here, they cannot tell the methods apart.</li></ul>
<Prose>With 2,000 mixed hours a simple gate on the logged actions did better. IQL needs no list of allowed actions. That is a property of the method, not a gain we measured.</Prose>
<Prose>On the cart more lean can do harm. With sharpness 10 on the mixed notebooks, the score falls by more than 40 points as the level goes from 0.5 to 0.999. We ran four versions of the same notebooks to find out why. In the second, each logged pair keeps its count but gets its true average reward and its true chances of the next state. In the third, we took out the lines of pairs with fewer than five tries. In the fourth, we took out as many lines at random.</Prose>
<Table caption="Sail cart, mixed notebooks, IQL with sharpness 10: median score by level (level 0.5 is one step of improvement). The fall is the median of the 20 falls, notebook by notebook, not the difference of the medians beside it" headings={['Notebook', '0.5', '0.9', '0.999', 'Fall from 0.5 to 0.999']} rows={versionRows} />
<Prose>With the true averages the fall disappears. A strong lean and a high sharpness pick actions whose logged average is high by chance. Taking out the rarely tried pairs removes the fall at 2,000 hours and most of it at 8,000, where 14.6 points remain. Taking out as many random lines does not help.</Prose>
<Table caption="The settings chosen on the practice notebooks. A star marks an extra value beyond the edge of the list" headings={['Notebook', 'Allowed actions: smallest share', 'IQL: level; sharpness', 'CQL: strength', 'One step: sharpness', 'Best trips: share']} rows={chosenRows} />
<Prose>What the intervals leave out: they cover the luck of the fresh notebooks. They do not cover the choice of settings on other notebooks, and they say nothing about other tasks. Both worlds are small and invented.</Prose>

<H2>{"10. Published results, and going online"}</H2>
<Prose>Our worlds are small and made up. The usual public test is D4RL, a set of logged runs of simulated robots. We did not run it: the files and the simulator were not available to us, and one training takes a million updates. So here are published numbers, one table at a time. A score of 0 is a random policy and 100 an expert.</Prose>
<Table caption="From Table 1 of the IQL paper (2021): scores added up over tasks, 10 seeds. Higher is better" headings={['Method', 'Nine walking and running tasks', 'Six AntMaze tasks (v0)']} rows={[['clone', '466.7', '100.2'], ['clone of the best tenth', '666.2', '134.2'], ['one step of improvement', '684.6', '125.3'], ['TD3+BC', '677.4', '163.8'], ['CQL', '698.5', '303.6'], ['IQL', '692.4', '378.0']]} />
<Prose>TD3+BC is an actor-critic method with a cloning term added. In AntMaze a four-legged robot must cross a maze, and the notebook holds many trips that go only part of the way. That is where joining matters, and that is where IQL leads. On the walking and running tasks CQL is slightly ahead, and cloning the best tenth of the trips comes close. In CORL’s rerun, quoted in <a href={offline}>the offline RL lesson</a>, the order is the other way round: on average 81.6 for IQL and 78.3 for CQL. Do not read a ranking from gaps of this size. A score on those tasks says little about joining.</Prose>
<Prose>Is one step of improvement enough, then? Brandfonbrener and colleagues (2021) found that one step beat the many-step methods they compared on most of the D4RL tasks they tried. Their notable exception was data from random policies. Many steps, they argue, pay when the notebook covers a lot, and one step does well when its writers were already fairly good. The two papers do not contradict each other. They look at different notebooks.</Prose>
<Prose>These tasks have amounts as actions: the turning forces of the joints. Ours has a short list. No result in this lesson supports or weakens the table above. That IQL needs no list of allowed actions is a property of the method, not a gain that we measured.</Prose>
<H3>{"When trials are allowed again"}</H3>
<Prose>Often the notebook is only the start. The policy goes out, collects new lines, and training goes on with old and new lines together. This is called going from offline to online, or <strong>fine-tuning</strong>. IQL can simply continue with the same losses.</Prose>
<Prose>One thing can make it slow. Take 1,000 old lines “juice, sell”, worth 0, and add new lines “juice, ferment”, worth 5. At level 0.9, ten new lines lift <M>{"V(\\text{juice})"}</M> to only 0.41. To pass 2.5 you need 112. The leaning mean covers old and new lines together, so the old ones keep pulling. This is one possible brake, worked out on a toy. It does not explain the published results that follow.</Prose>
<Prose>The IQL paper reports gains from a million online steps: on six AntMaze tasks the sum rose from 370.1 to 473.7. Later comparisons, by other groups, are less kind. This is from CORL, a set of single-file implementations by Tarasov and colleagues:</Prose>
<Table caption="From Table 3 of CORL: average score before and after online training, 4 seeds" headings={['Method', 'AntMaze', 'Hand tasks, cloned data']} rows={[['IQL', '56.29 → 78.50', '21.69 → 44.99'], ['CQL', '48.38 → 95.58', '−0.72 → 0.22'], ['Cal-QL', '53.04 → 97.33', '−0.76 → −0.79'], ['ReBRAC', '79.99 → 78.87', '20.33 → 93.03']]} />
<Prose>In the mazes, IQL starts higher than CQL and ends lower. On the hand tasks CQL does not get going, and IQL improves. Cal-QL is CQL with a floor under its values, made for this step. ReBRAC adds cloning terms to an actor-critic method.</Prose>
<Branch title="what holds it back" next="11. Choose, check, repair">
<Prose>The authors of Cal-QL (Nakamoto and colleagues, 2023) looked for the reason in IQL itself. As they report it, a changed sharpness had little effect, five times as many updates did not raise where it ended, and a more aggressive policy step often made it lose what it had learned. They propose a rival method, so read this with that in mind. We read only those parts.</Prose>
<Prose>Park and colleagues (2024) asked what limits offline RL in general. In most of their tests the way in which the <em>policy</em> is taken from the values mattered more than how the values were learned. Weighted cloning did worse than, or no better than, a policy step that also follows the slope of <M>{"Q"}</M> in 15 of 16 settings. The large mazes were the exception they name: there the value fit decided. We read the main text up to section 6.3.</Prose>
<Prose>Two consequences for the reader of a new paper. When a method “with IQL” improves, ask whether the values or the policy step changed. And a weighted clone in a table gives an action with share 0 no chance, so by itself it does not explore. The IQL authors add a little random noise to the policy when they go online on the hand tasks.</Prose>
</Branch>

<H2>{"11. Choose, check, repair"}</H2>
<Prose>Back to the growers. Press the garden apples and ferment the juice. A program can find this while it asks only about logged actions: it lets the value of the juice lean towards the best logged choice, and carries that value back. It is right only if juice is juice, whoever’s apples it came from.</Prose>
<Prose>Before you use IQL on your own notebook:</Prose>
<ol><li><strong>Does anything need joining?</strong> If the good trips are whole trips, clone the best ones. If the writers were good, try one step of improvement.</li>
<li><strong>Is the action a short list?</strong> Then try allowed actions first. It is simpler, and in none of our comparisons did IQL beat it.</li>
<li><strong>Must trips be joined, and can no such list be made?</strong> That is when IQL is worth trying. The evidence is not ours: in Table 1 of the IQL paper it has the highest sum on the six AntMaze tasks (version v0), 378.0 against 303.6 for CQL and 125.3 for one step of improvement. There the actions are amounts.</li>
<li><strong>Does the state hold what matters?</strong> Ask somebody who knows the place whether two halves really meet.</li>
<li><strong>Is there chance in the world?</strong> Then count tries. Look at how often the actions with the highest advantages were tried.</li>
<li><strong>How will you choose the level and the sharpness?</strong> We used true values. You have none. Decide beforehand how many trials you may spend, and keep the clone as the policy to fall back on.</li></ol>
<Table caption="Symptoms and first checks" headings={['What you see', 'Look here first']} rows={[
  ['The policy equals the clone', 'the sharpness times the size of the advantages: with rewards divided by 10, the same sharpness is ten times weaker'],
  ['A short join works, a long one does not', 'the level; then the share of the needed action in the notebook'],
  ['V is above anything ever earned', 'lines that ended stored as cut, states from which no line starts (section 8), luck in rarely tried actions'],
  ['A higher level made it worse', 'how many tries the chosen actions have; lower the sharpness before the level'],
  ['Most weights stand at the cap', 'the sharpness is too high for this reward scale'],
  ['With amounts: actions between two logged groups', 'the shape of the policy, not the values']]} />
<Prose>A different idea for the same notebooks is to ask for a high return instead of learning values, see <a href={transformer}>Decision Transformer & Sequence Modeling for RL</a>. For cloning in full, and how its errors add up, see <a href={imitation}>Inverse RL & Imitation Learning (GAIL, DAgger, BC)</a>.</Prose>
<Prose>In short: in none of our comparisons did IQL beat a simple gate on the logged actions, and with 200 barrels the gate did better. IQL shows how to learn without a list of allowed actions; whether that pays with amounts as actions we did not test.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<Prose>Tasks 1 to 3, 5 and 6 need paper and a calculator. Tasks 4 and 7 are code, and task 4 needs section 8.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Three offers — core"}</H3>
<Prose>Three buyers offered 2, 4 and 10 for a bicycle, each equally often. Find the expectile at level 0.75 with the balance. Then the lowest offer becomes −8 (that buyer wants money for taking it away). What happens to the expectile, and what to the quantile at level 0.7?</Prose>
<details><summary>Hint</summary><Prose>Guess which offers lie above. With two below and one above, the balance is one equation. Check afterwards that the answer lies where you guessed.</Prose></details>
<details><summary>Solution</summary><Prose>Say only 10 lies above: 0.75 · (10 − m) = 0.25 · ((m − 2) + (m − 4)). So 7.5 − 0.75m = 0.5m − 1.5, and m = 7.2. That lies between 4 and 10, as guessed.</Prose><Prose>With −8: 0.75 · (10 − m) = 0.25 · ((m + 8) + (m − 4)), so 7.5 − 0.75m = 0.5m + 1, and m = 5.2. The expectile falls by 2, although the level is high and the change was at the bottom. The quantile at 0.7 is 10 both times. It only counts, and the order of the offers is the same.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The radio kit — core"}</H3>
<Prose>You own a radio kit. You can sell it unopened for 3, or build it, which pays nothing now and takes you to the workshop. The workshop’s log has 100 lines: 60 ended with 1, 30 with 4 and 10 with 9. <M>{"\\gamma = 0.9"}</M>. What does one step of improvement choose for the kit? From which level <M>{"\\tau_V"}</M> on does IQL’s <M>{"Q"}</M> say “build”?</Prose>
<details><summary>Hint</summary><Prose>First ask how high <M>{"V(\\text{workshop})"}</M> must be. Then put that number into the balance and solve for the level.</Prose></details>
<details><summary>Solution</summary><Prose>The mean of the log is (60 + 120 + 90)/100 = 2.7, so building is worth 2.43 after one step of improvement. It sells.</Prose><Prose>Building wins when 0.9 · V is above 3, so V must pass 3.333. At that point 4 and 9 lie above: 30 · 0.667 + 10 · 5.667 = 76.7. Below lies 1: 60 · 2.333 = 140. The balance is <M>{"76.7\\,\\tau = 140\\,(1-\\tau)"}</M>, so <M>{"\\tau = 140/216.7 = 0.646"}</M>. Check: at 0.6 building is worth 2.81, at 0.7 it is worth 3.23.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Choice or luck? — core"}</H3>
<Prose>Three small logs. Each has two actions, a and b, with the payout of every line; all trips end there. For each log compute the plain mean of both actions, and the expectile of each action’s payouts at level 0.8. Where does one lopsided fit choose differently from the two fits? In which log is the high value a matter of choice, in which of luck, and in which can you not tell?</Prose>
<Table caption="Payouts, line by line" headings={['Log', 'Action a', 'Action b']} rows={[['A', '3, 3, 3', '1, 1'], ['B', '6, 0, 0, 0', '2, 2'], ['C', '5', '2, 2, 2']]} />
<details><summary>Hint</summary><Prose>Equal payouts have an expectile that you can read off. For four numbers with one above, the balance has one unknown.</Prose></details>
<details><summary>Solution</summary><Prose><strong>A.</strong> Means 3 and 1, expectiles 3 and 1. Both ways choose a. The payouts of an action do not vary, so what differs is the choice.</Prose><Prose><strong>B.</strong> Means 1.5 and 2. The expectile of a solves 0.8 · (6 − m) = 0.2 · 3m, so m = 3.43; that of b is 2. One fit chooses a, two fits choose b. The 6 was luck, as far as four lines can show.</Prose><Prose><strong>C.</strong> Means 5 and 2, expectiles 5 and 2. Both choose a. But a single line cannot show whether a always pays 5 or was lucky once. No level and no second fit repairs that. You need more lines, or somebody who knows the place.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Repair the update — deeper, needs section 8"}</H3>
<Prose>This function should return the three losses of IQL. <code>v</code>, <code>q</code>, <code>q_slow</code> and <code>policy</code> are functions from a batch of states to numbers; <code>v</code> gives one column, the others one column for each action. It has four faults. Find them, and write a test for each that fails.</Prose>
<CodeBlock language="python" filename="losses.py">{`import torch

def losses(v, q, q_slow, policy, batch, tau_V, sharpness, gamma):
    obs, action, reward, next_obs, terminated, truncated = batch
    gap = q_slow(obs).detach() - v(obs)
    weight = torch.where(gap > 0, 1 - tau_V, tau_V)
    loss_v = (weight * gap ** 2).mean()

    advantage = q_slow(obs).gather(1, action) - v(obs)
    u = torch.exp(sharpness * advantage).clamp(max=100)
    log_pi = torch.log_softmax(policy(obs), 1).gather(1, action)
    loss_policy = -(u * log_pi).mean()

    over = terminated | truncated
    target = reward + gamma * (~over) * v(next_obs)
    loss_q = ((q(obs).gather(1, action) - target.detach()) ** 2).mean()
    return loss_v, loss_policy, loss_q`}</CodeBlock>
<details><summary>Hint</summary><Prose>Ask of each line: which pairs does it read, which side is heavy, where do slopes flow, and which mark removes the next value?</Prose></details>
<details><summary>Solution</summary><Prose>(1) The sides are swapped: values above should get <code>tau_V</code>. (2) <code>gap</code> uses all actions, also untried ones; it needs <code>.gather(1, action)</code>. (3) Slopes flow through <code>u</code> into <code>v</code>, so the policy’s loss would push <M>{"V"}</M> up or down; compute <code>u</code> without slopes. (4) A cut removes the next value; only <code>terminated</code> may.</Prose><CodeBlock language="python" filename="repaired_losses.py">{`import torch

def losses(v, q, q_slow, policy, batch, tau_V, sharpness, gamma):
    obs, action, reward, next_obs, terminated, truncated = batch
    q_logged = q_slow(obs).gather(1, action).detach()
    gap = q_logged - v(obs)
    weight = torch.where(gap > 0, tau_V, 1 - tau_V)
    loss_v = (weight * gap ** 2).mean()

    u = torch.exp(sharpness * gap.detach()).clamp(max=100)
    log_pi = torch.log_softmax(policy(obs), 1).gather(1, action)
    loss_policy = -(u * log_pi).mean()

    target = reward + gamma * (~terminated) * v(next_obs)
    loss_q = ((q(obs).gather(1, action) - target.detach()) ** 2).mean()
    return loss_v, loss_policy, loss_q`}</CodeBlock><Prose>The tests use tables with one state that is worth 1 and one line:</Prose><CodeBlock language="python" filename="test_losses.py">{`def run(q_values, action, terminated=False, truncated=False):
    V = torch.ones(1, 1, requires_grad=True)
    Q = torch.tensor([q_values])
    table = lambda values: (lambda s: values[s])
    line = (torch.tensor([0]), torch.tensor([[action]]), torch.zeros(1, 1), torch.tensor([0]),
            torch.tensor([[terminated]]), torch.tensor([[truncated]]))
    return V, losses(table(V), table(Q), table(Q), table(Q), line, 0.9, 1.0, 0.5)

def test_sides():                       # a value 2 above V must weigh 0.9
    assert abs(run([3.0, 3.0], 0)[1][0].item() - 0.9 * 4) < 1e-5

def test_only_the_logged_action():      # action 1 was never tried: its 99 must not count
    assert run([1.0, 99.0], 0)[1][0].item() == 0

def test_no_slope_into_v():
    V, (_, loss_policy, _) = run([3.0, 3.0], 0)
    assert not loss_policy.requires_grad

def test_a_cut_keeps_the_value():       # target 0 + 0.5 * 1, q = 3
    assert abs(run([3.0, 3.0], 0, truncated=True)[1][2].item() - 2.5 ** 2) < 1e-5
    assert abs(run([3.0, 3.0], 0, terminated=True)[1][2].item() - 3.0 ** 2) < 1e-5`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Read the weights — core"}</H3>
<Prose>In one state three actions have the logged shares 0.6, 0.3 and 0.1 and the values 1, 4 and 9. The level is 0.9. Find <M>{"V"}</M>. Then find the policy that weighted cloning sends out at sharpness 0.5 and 2, with the cap of 100 and without. From which sharpness on does the cap act? If the sharpness grows further, can the cap make the third action lose here?</Prose>
<details><summary>Hint</summary><Prose>Guess that only 9 lies above <M>{"V"}</M>. Then compare the three products of share and weight.</Prose></details>
<details><summary>Solution</summary><Prose>0.9 · 0.1 · (9 − V) = 0.1 · (0.6 · (V − 1) + 0.3 · (V − 4)). So 0.81 − 0.09V = 0.09V − 0.18, and V = 5.5. The advantages are −4.5, −1.5 and 3.5.</Prose><Prose>Sharpness 0.5: the weights are 0.105, 0.472 and 5.75, below the cap. The policy is 8%, 18% and 74%. Sharpness 2: the third weight would be 1,097 and is capped at 100. The policy is 0.00%, 0.15% and 99.85%; without the cap the third action has 99.99%.</Prose><Prose>The cap acts when <M>{"e^{3.5c}"}</M> passes 100, that is from sharpness ln 100 / 3.5 = 1.32 on. From there the third product stays at 0.1 · 100 = 10. The other two advantages are negative, so their weights stay below 1 and keep falling as the sharpness grows. The third action gains even with the cap: 99.85% at sharpness 2, 99.998% at 5. It could only lose to another action <em>above</em> <M>{"V"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Check the report — core"}</H3>
<Prose>A mountain village keeps a log of loads sent down. In the valley 80 lines “walk” paid 2 each, and 20 lines “chairlift” paid 0 and led to the hill station. At the station the log has 50 lines, and all of them end there:</Prose>
<Table caption="Lines that start at the hill station" headings={['Action', 'Lines', 'Average payout']} rows={[['road', '40', '1 (always)'], ['trail', '8', '5'], ['short cut', '2', '12 (24 and 0)']]} />
<Prose>IQL with level 0.9, sharpness 1, a cap of 100 and <M>{"\\gamma = 0.9"}</M> was run on it. The report says: “<M>{"V"}</M> in the valley is 3.57. That beats walking, which pays 2. No untried action was used, so the result is safe.” Later test loads show the true averages: road 1, trail 5, short cut 0.5.</Prose>
<Prose>(a) What would one step of improvement choose in the valley? (b) Find <M>{"V"}</M> at the station and <M>{"Q"}</M> of the chairlift. (c) Find the policy that is sent out at the station. What does a load that takes the chairlift really earn, seen from the valley? Which sentences of the report hold? (d) Two repairs are proposed: lower the sharpness to 0.3, or take out actions with fewer than five lines. Which of them makes the chairlift better than walking?</Prose>
<details><summary>Hint</summary><Prose>For (b), guess that trail and short cut both lie above <M>{"V"}</M>. For (c), work with lines times weight, and look for a weight that passes the cap. The true averages come in only at the end.</Prose></details>
<details><summary>Solution</summary><Prose><strong>(a)</strong> The mean at the station is (40 + 40 + 24)/50 = 2.08, so the chairlift is worth 1.87. It walks.</Prose><Prose><strong>(b)</strong> 0.9 · (2 · (12 − V) + 8 · (5 − V)) = 0.1 · 40 · (V − 1), so 61.6 = 13V and V = 4.74. The chairlift is worth 0.9 · 4.74 = 4.26.</Prose><Prose><strong>(c)</strong> The advantages are −3.74, 0.26 and 7.26. The last weight would be about 1,425 and is capped at 100. Lines times weight give 0.95, 10.4 and 200, so the policy is 0.5% road, 4.9% trail and 94.6% short cut. It really earns 0.72 at the station, and 0.65 seen from the valley. The first and third sentences are right in what they state: 3.57 is <M>{"V"}</M>, and every action was in the log. The conclusions are wrong. <M>{"V"}</M> rests on one lucky line, and “tried” meant tried twice.</Prose><Prose><strong>(d)</strong> At sharpness 0.3 the shares are 33%, 22% and 45%. That earns 1.66, or 1.49 from the valley, still below 2. Without the two short-cut lines, V = 3.57 at the station, the policy takes the trail in 92% of cases and earns 4.66, or 4.20 from the valley. So the count of tries repairs it here. The lower sharpness only softens it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Build: two kinds of barrel — deeper"}</H3>
<Prose>Change <code>barrel.py</code>. Barrels bought before month 3 have a weak lid: if they are stored in month 3 or later, they always spoil. Barrels bought in month 3 or later are sound, as before. The notebook still says only which month it is. First predict: which methods can this hurt, and which not? What will <M>{"V(0)"}</M> claim? Then test the clone, one step of improvement, IQL (level 0.999) and allowed actions (<code>min_share</code> 0.2), all but the clone and the gate at sharpness 1, on 100 notebooks of 1,000 barrels. At last, repair it.</Prose>
<details><summary>Hint</summary><Prose>What must a method choose in month 3 to be hurt? And what does the logged average of “store in month 3” mix together?</Prose></details>
<details><summary>Solution</summary><Prose>A subclass is enough. <code>make_notebook</code> must use it, and the exact value of a policy now depends on the month of purchase.</Prose><CodeBlock language="python" filename="weak_lids.py">{`import barrel
from barrel import STORE, Barrel

class WeakLids(Barrel):
    def reset(self, seed=None, month=None):
        out = super().reset(seed, month)
        self.weak = self.month < 3
        return out

    def step(self, action):
        if action == STORE and self.weak and self.month >= 3:
            return self.month, 0.0, True, False, {}
        return super().step(action)

barrel.Barrel = WeakLids                 # make_notebook looks this name up`}</CodeBlock><Prose>Only a method that stores in months 0 to 3 can be hurt. The clone sells there, and one step of improvement does too, nearly always. In our 100 notebooks (seeds 3000 to 3099) they earned 0.99 and 1.00 for barrels bought in month 0, where selling at once is now the best and gives 1.</Prose><Prose>The methods that join walk into it. IQL earned 0.18 and allowed actions 0.01. The line “store in month 3, still sound in month 4” is there, from the sound barrels, and “month 2 to month 3” is there too. IQL’s <M>{"V(0)"}</M> claimed 1.71 on average. For barrels bought in month 3 or later both join rightly: 4.30 from month 3, the best possible.</Prose><Prose>The repair is in the state, not in the method: write down the month of purchase, or whether the lid is weak. Then the two kinds of barrel no longer meet in month 3.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2110.06169">Kostrikov, Nair and Levine (2021), Offline Reinforcement Learning with Implicit Q-Learning</a>. Sections 4.1 to 4.3 are short and follow the order of sections 2, 3, 5 and 6 here. Read them after section 6.</li>
<li><a href="https://arxiv.org/abs/2304.10573">Hansen-Estruch and colleagues (2023), IDQL: Implicit Q-Learning as an Actor-Critic Method with Diffusion Policies</a>. The implied policy, and why one bell curve is not enough. Read it after sections 4 and 6.</li>
<li><a href="https://arxiv.org/abs/2106.08909">Brandfonbrener, Whitney, Ranganath and Bruna (2021), Offline RL Without Off-Policy Evaluation</a>. When one step of improvement is enough, with a small grid world. Read it after section 7.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2110.06169">Kostrikov, Nair and Levine (2021)</a>: the losses, the rejected single fit, the limit as the level goes to 1, Tables 1 and 2.</li>
<li><a href="https://github.com/ikostrikov/implicit_q_learning">The authors’ code</a>, commit 09d7002: order of updates, cap, defaults and configuration files.</li>
<li><a href="https://arxiv.org/abs/1911.03245">Dual Representation of Expectile Based Expected Shortfall and Its Properties (2019)</a>, section 2: quotes the property behind the odds rule from Bellini, Klar, Müller and Rosazza Gianin (2014), Generalized Quantiles as Risk Measures. We could not open the original.</li>
<li><a href="https://arxiv.org/abs/2106.08909">Brandfonbrener and colleagues (2021)</a>: main text read, appendix not.</li>
<li><a href="https://arxiv.org/abs/1910.00177">Peng, Kumar, Zhang and Levine (2019), Advantage-Weighted Regression</a>: weighted cloning and its derivation. Experiments not read.</li>
<li><a href="https://arxiv.org/abs/2006.09359">Nair, Gupta, Dalal and Levine (2020), AWAC</a>: weighted cloning with a learned Q, for going online. Read in part.</li>
<li><a href="https://arxiv.org/abs/2304.10573">Hansen-Estruch and colleagues (2023)</a>: read in part.</li>
<li><a href="https://arxiv.org/abs/2210.07105">Tarasov and colleagues (2022), CORL: Research-oriented Deep Offline Reinforcement Learning Library</a>: Table 3.</li>
<li><a href="https://arxiv.org/abs/2303.05479">Nakamoto and colleagues (2023), Cal-QL</a>: the parts on IQL’s fine-tuning.</li>
<li><a href="https://arxiv.org/abs/2406.09329">Park, Frans, Levine and Kumar (2024), Is Value Learning Really the Main Bottleneck in Offline RL?</a>: main text to section 6.3.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say when a notebook needs joining and why simpler methods miss it; find an expectile by hand; trace the two fits and name the pairs each one reads; say what <M>{"V"}</M> is worth and that the policy sent out is another; show how luck gets in, and why few tries let it in again; choose a level and a sharpness with their dangers in mind; and accept a simple winner when the numbers say so.</Prose>
<Prose>Where this leads: <a href={transformer}>Decision Transformer & Sequence Modeling for RL</a> treats the notebook as text to be continued. If the state in your notebook leaves something out, go to <a href={hidden}>Partial Observability, Belief States & Recurrent Policies</a> before you join anything.</Prose>
</section>
</div> };
