import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/value-iteration-reading-flow/VipShared.jsx';
import { BandFigure, ContractionFigure, LinesFigure, LoopFigure, OfferFigure, OneCellFigure, OrderFigure, RoundsFigure, ShopsFigure, StaircaseFigure, StayFigure, WorkFigure, WorkTable } from '../../components/lesson-labs/value-iteration-reading-flow/VipFigures.jsx';
import { ImproveLab, JobsLab, StopLab } from '../../components/lesson-labs/value-iteration-reading-flow/VipLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/value-iteration/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={`${file}.stdout.txt`}>{children}</CodeBlock>;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const math = (id, hash = '') => lesson(id, 'math-foundations', hash);
const algorithms = (id, hash = '') => lesson(id, 'data-structures-algorithms', hash);
const rl = (id, hash = '') => lesson(id, 'reinforcement-learning', hash);

export default { title: 'Value Iteration & Policy Iteration', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="vip-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Values, action values, both Bellman equations and the courier grid, all from MDPs, Bellman Equations & Dynamic Programming. Averages weighted by probability.">You can write down the equation that the best values satisfy, but its maximum keeps you from solving it like an ordinary linear system. Two simple operations, repeated, solve it anyway. This lesson builds both classic methods from them, proves that they work, says when you may stop, and shows how to choose between them.</LessonIntro>
<Prose opening="exploration">The three labs compute everything in your browser from the exact model. On the map you can turn an arrow by clicking its cell, or with the Enter key.</Prose>
<Prose opening="route">First pass: sections 1 to 10 without the parts marked “deeper”, with practice 1, 3, 4, 6 and 7. The deeper parts and practice 2, 5 and 8 complete the full route.</Prose>
<Prose>Someone offers you 10 now, or a contract that pays 0.11 every day for ever. A reward <M>{"k"}</M> days later counts <M>{"\\gamma^k"}</M> of its size, with <M>{"\\gamma=0.99"}</M>. You let a program decide. Sweep by sweep it improves its guess of what the contract is worth, and it stops as soon as no number moves by 0.02 or more. After 171 sweeps it stops and says: take the cash.</Prose>
<OfferFigure />
<Prose>The contract is worth <M>{"0.11/(1-0.99)=11"}</M>. The answer is wrong, and yet there is no bug in the code. So what does it tell us when the numbers have stopped moving?</Prose>

<H2>{"1. Two questions about a policy"}</H2>
<Prose>We continue with the courier grid from <a href={rl('mdps-bellman-equations-dynamic-programming', '#6-the-courier-grid')}>MDPs, Bellman Equations & Dynamic Programming</a>: nine cells, a drop-off worth +10, a pit worth −10, a cost of 1 per move, a street on which each move slips to each side with chance 0.1, and <M>{"\\gamma=0.9"}</M>. There the best policy was found by solving all 262,144 policies. With 100 cells that is hopeless.</Prose>
<Prose>Start instead with any policy, even a silly one: always go right. Two questions about it are easy.</Prose>
<ol>
<li><strong>How good is it?</strong> Its values <M>{"v_\\pi"}</M> satisfy the Bellman equation for this policy, which has no maximum in it.</li>
<li><strong>Which arrow would you change?</strong> The action value <M>{"q_\\pi(s,a)"}</M> says what it is worth to do <M>{"a"}</M> once in <M>{"s"}</M> and then follow the old policy. If some action has a larger <M>{"q_\\pi"}</M> than the arrow in place, that arrow looks wrong.</li></ol>
<LoopFigure />
<Prose>Everything in this lesson is made of these two operations. The methods differ in how much of the first they do before the next round of the second. Both need the full table of chances <M>{"p(s',r\\mid s,a)"}</M>; section 10 returns to that.</Prose>

<H2>{"2. Evaluate: how good is this policy?"}</H2>
<Prose>Once the policy is fixed, the Bellman equation is a linear system with one equation per cell, and for <M>{"\\gamma<1"}</M> it has <a href={rl('mdps-bellman-equations-dynamic-programming', '#7-the-value-of-a-policy')}>exactly one solution</a>:</Prose>
<Equation label="Evaluation as a linear system">{"v_\\pi=r_\\pi+\\gamma P_\\pi v_\\pi"}</Equation>
<Prose>Here <M>{"r_\\pi"}</M> holds the expected reward of each cell under the policy, and <M>{"P_\\pi"}</M> the chances of moving from cell to cell. A linear solver answers at once: at the start, “always right” is worth −9.86.</Prose>
<Prose>There is a second way, which will lead us further. Take <em>any</em> numbers <M>{"V"}</M>, for instance all zeros, and put them into the right-hand side. Out come new numbers. Put those in again. We give this operation a name:</Prose>
<Equation label="Backup operator of a policy">{"\\begin{aligned}&(\\mathcal{B}_\\pi V)(s)\\\\ &=\\sum_a\\pi(a\\mid s)\\sum_{s',r}p(s',r\\mid s,a)\\bigl[r+\\gamma V(s')\\bigr]\\end{aligned}"}</Equation>
<Prose><M>{"\\mathcal{B}_\\pi"}</M> is the <strong>backup operator</strong> of the policy: it takes one number per state and returns one backup per state. Backing up every state once is a <strong>sweep</strong>. (Many papers write <M>{"T"}</M> for it. We keep <M>{"T"}</M> for the last step of an episode.) The true values are the one set of numbers that a sweep leaves as they are, <M>{"\\mathcal{B}_\\pi v_\\pi=v_\\pi"}</M>.</Prose>
<Prose>If you start from zeros, then after <M>{"k"}</M> sweeps <M>{"V"}</M> is the value of following the policy for <M>{"k"}</M> moves and then stopping with nothing. What is missing lies at least <M>{"k"}</M> moves ahead and is discounted by <M>{"\\gamma^k"}</M>. So the numbers must settle. For the start cell they go:</Prose>
<Table caption="Sweeps that evaluate “always right”, from all zeros" headings={['Sweeps', 'Value at the start', 'Largest error in any cell']} rows={[['1', '−1.000', '9.34938'], ['2', '−1.900', '8.40677'], ['5', '−5.278', '4.57715'], ['20', '−9.650', '0.20709'], ['50', '−9.855', '0.00043']]} />
<Prose>A solve is exact and may be dear. Sweeps are cheap, and you can stop them early. Hold on to that difference; section 8 is about nothing else.</Prose>

<H2>{"3. Improve: change every arrow that looks better"}</H2>
<Prose>Now the second question. Stand in cell (1, 2), just left of the pit. The policy goes right, into the pit most of the time, and the cell is worth −9.32. What if the courier went up, just this once?</Prose>
<OneCellFigure />
<Prose>Each of the three landings costs 1, and the pit costs 10 more. So</Prose>
<Equation label="Action value of up at cell (1, 2)">{"\\begin{aligned}q_\\pi((1,2),\\text{up})&=-1-0.1\\cdot10\\\\ &\\quad+0.9\\,(0.8\\cdot6.77-0.1\\cdot9.32)\\\\ &\\approx2.04.\\end{aligned}"}</Equation>
<Prose>That is far better than −9.32. In general, a policy that picks in every state an action with the largest value of <M>{"r+\\gamma V(s')"}</M>, averaged over what can happen, is called <strong>greedy</strong> for <M>{"V"}</M>. One <strong>round</strong> of the method is: evaluate the policy, then change every arrow that another action beats.</Prose>
<RoundsFigure />
<Prose>After the first evaluation six arrows change, all at the same time. The start goes from −9.86 to 0.48. The second round changes one more arrow, at (2, 1), and the third evaluation finds nothing to improve. Three solves, instead of 262,144.</Prose>
<Prose>Was the start lucky? Set your own arrows, however bad, then improve round by round.</Prose>
<ImproveLab />
<Prose>From each start the lab arrives at the same arrows, and no value on the map ever falls. But look at what was done. Each arrow was judged as if all the others stayed the same, and then they all changed at once.</Prose>
<FlowCheck prompt="In round one, cell (2, 1) changed from right to left. In round two it changed back to right. Was the first change a mistake?">No. It was judged by the values of the old policy, under which everything to the right was very bad. After the other arrows had improved, right became the better move. Each change was an improvement over the policy it replaced.</FlowCheck>

<H2>{"4. Why improving is safe"}</H2>
<Prose>Call the old policy <M>{"\\pi"}</M> and the new one <M>{"\\pi'"}</M>. What we have checked is a statement about a single step: in every state, one step of <M>{"\\pi'"}</M> followed by <M>{"\\pi"}</M> for ever is at least as good as <M>{"\\pi"}</M> for ever.</Prose>
<Equation label="What was checked">{"q_\\pi(s,\\pi'(s))\\ge v_\\pi(s)\\quad\\text{in every }s"}</Equation>
<Prose>What we want is a statement about all steps: <M>{"v_{\\pi'}\\ge v_\\pi"}</M> in every state. The bridge between them is a row of plans. Let <M>{"u_n(s)"}</M> be the value of following the new policy for <M>{"n"}</M> steps and the old one from then on.</Prose>
<StaircaseFigure />
<Prose>Plan 0 is the old policy. Plan 1 is what we have checked. Why can the next step not lead down?</Prose>
<ol>
<li><strong>The first step goes up.</strong> <M>{"u_1\\ge u_0"}</M> in every state, because <M>{"u_1(s)=q_\\pi(s,\\pi'(s))"}</M>.</li>
<li><strong>Then every step goes up.</strong> Plan 2 is one new step followed by plan 1; plan 1 is one new step followed by plan 0. The new step is the same in both. It earns the same and lands with the same chances; only what follows differs, and plan 1 is at least as good as plan 0 in every place where you can land. An average of numbers that are at least as large is at least as large. So <M>{"u_2\\ge u_1"}</M>. The same sentence gives <M>{"u_3\\ge u_2"}</M>, and so on. In symbols, <M>{"u_{n+1}=\\mathcal{B}_{\\pi'}u_n"}</M>.</li>
<li><strong>The steps lead to the new policy.</strong> After <M>{"n"}</M> steps the old policy matters only through a factor <M>{"\\gamma^n"}</M>. With <M>{"\\gamma<1"}</M> this vanishes, so <M>{"u_n"}</M> goes to <M>{"v_{\\pi'}"}</M>.</li></ol>
<Prose>A row that never falls ends at or above where it began: <M>{"v_{\\pi'}\\ge v_\\pi"}</M>. This is the <strong>policy improvement theorem</strong>. The worry about changing all arrows at once is answered in step 2, which uses the check in every state where the courier may land.</Prose>
<Prose>If the inequality is strict in some state, that state gets strictly better, since its row rises on the very first step.</Prose>
<H3>{"What if nothing can be improved?"}</H3>
<Prose>Then no policy is better. Suppose that no action beats the arrow of <M>{"\\pi"}</M> in any state, and take any rival policy. One step of the rival followed by <M>{"\\pi"}</M> is then never better than <M>{"\\pi"}</M>. Now run the same staircase with the rival’s steps. It never goes up, and it ends at the rival’s value. So the rival is not better anywhere.</Prose>
<Prose>Put the pieces together. Each round either stops, and then the policy is best, or it gives a policy that is strictly better in some state and worse in none. So no policy can come back. There are finitely many policies, hence the method stops. It is called <strong>policy iteration</strong>. The argument needs finitely many states and actions, exact values and <M>{"\\gamma<1"}</M>.</Prose>
<Program file="solvers.py" />
<Prose>The three functions <Id>action_values</Id>, <Id>evaluate</Id> and <Id>policy_iteration</Id> are the method of the last two sections. The <Id>margin</Id> is a detail that section 7 explains. The rest of the file belongs to the next sections. This program prints the numbers of the map:</Prose>
<Program file="trace_policy.py" />
<Output file="trace_policy.py">{`SWEEPS that evaluate 'always right', value at the start (2, 0)
  after   1:  -1.000   largest error in any cell 9.34938
  after   2:  -1.900   largest error in any cell 8.40677
  after   5:  -5.278   largest error in any cell 4.57715
  after  20:  -9.650   largest error in any cell 0.20709
  after  50:  -9.855   largest error in any cell 0.00043
  after 100:  -9.855   largest error in any cell 0.00000

POLICY ITERATION from 'always right'
 evaluation 1
     2.04 right    4.73 right    6.77 right     end
    -6.08 right    wall         -9.32 right     end
    -9.86 right  -10.31 right  -10.35 right  -10.53 right
 evaluation 2, arrows changed: 6
     3.78 right    5.90 right    8.11 right     end
     2.10 up       wall          4.22 up        end
     0.48 up      -0.80 left     1.90 up      -0.69 left
 evaluation 3, arrows changed: 1
     3.78 right    5.90 right    8.11 right     end
     2.10 up       wall          4.22 up        end
     0.62 up       0.57 right    2.04 up      -0.59 left
 action values at (1, 2) in the first round: up 2.04, down -10.29, left -8.03, right -9.32

STAIRCASE at the start: n steps of the new policy, then the old one for ever
  n = 0 to 7: -9.86 -7.20 -3.00 -1.73 -0.93 -0.59 -0.15 0.12   n = 40: 0.48`}</Output>
<H3>{"Deeper: policies that choose by chance"}</H3>
<Prose>Nothing in the proof needs arrows. If <M>{"\\pi'"}</M> picks its actions by chance, replace <M>{"q_\\pi(s,\\pi'(s))"}</M> by the average <M>{"\\sum_a\\pi'(a\\mid s)\\,q_\\pi(s,a)"}</M>. Step 2 is still about an average of larger numbers. At the end, a rival who mixes actions gets an average of values that are not above <M>{"v_\\pi(s)"}</M>, and an average cannot exceed the largest of them. So the fixed arrows found by policy iteration also beat every policy that tosses coins.</Prose>

<H2>{"5. Value iteration: improve after every sweep"}</H2>
<Prose>Policy iteration computes the exact value of a policy that it is about to throw away. Must it? Suppose we allow only one sweep of evaluation before we improve again. Improving picks the best action for the present numbers; a sweep with that policy then replaces each number by the backup of that action. Together they are one operation with a maximum:</Prose>
<Equation label="Backup operator with the maximum">{"\\begin{aligned}&(\\mathcal{B}_*V)(s)\\\\ &=\\max_a\\sum_{s',r}p(s',r\\mid s,a)\\bigl[r+\\gamma V(s')\\bigr]\\end{aligned}"}</Equation>
<Prose>Repeating <M>{"V_{k+1}=\\mathcal{B}_*V_k"}</M> is <strong>value iteration</strong>. It is the Bellman optimality equation, used as an instruction. If <M>{"V_0=0"}</M>, then <M>{"V_k"}</M> is what the <a href={rl('mdps-bellman-equations-dynamic-programming', '#4-work-backwards-from-the-last-hour')}>backward recursion</a> calls the best value with <M>{"k"}</M> steps left. (With sure moves and no discount, a sweep is the round of relaxing all edges in <a href={algorithms('shortest-paths-spanning-trees-topological-ordering')}>Bellman–Ford’s shortest paths</a>.)</Prose>
<H3>{"Both methods in one picture"}</H3>
<Prose>With a single state we can draw everything. Each day you take one of three jobs. Job 1 pays 5 and the work goes on tomorrow with chance 0.2; job 2 pays 3, chance 0.7; job 3 pays 1.2, chance 0.95. When the work ends, nothing more is paid. If tomorrow is worth <M>{"V"}</M>, a job is worth its pay plus <M>{"\\gamma"}</M> times its chance times <M>{"V"}</M>: a straight line. The backup <M>{"\\mathcal{B}_*V"}</M> is the highest of the three lines. The best value lies where this upper edge meets the diagonal, because there <M>{"V"}</M> goes in and the same <M>{"V"}</M> comes out.</Prose>
<JobsLab />
<Prose>Value iteration climbs a staircase between the upper edge and the diagonal, and near the top its steps get small. Policy iteration picks the line that is highest at the present value and follows it all the way to the diagonal, since that is where the job’s own value lies. It meets each line at most once. With <M>{"\\gamma=0.95"}</M> the count is 42 sweeps against 3 evaluations. With <M>{"\\gamma=0.5"}</M> job 1 is best from the beginning, and there is little to save.</Prose>
<H3>{"Why the sweeps must close in"}</H3>
<Prose>The picture has one state. For many states we need an argument. Take two different guesses <M>{"V"}</M> and <M>{"U"}</M> and back up both. Let <M>{"c"}</M> be the largest gap between them in any state.</Prose>
<ContractionFigure />
<ol>
<li><strong>An average cannot widen the gap.</strong> Both guesses are averaged with the same chances. If no pair of numbers is more than <M>{"c"}</M> apart, the averages are at most <M>{"c"}</M> apart. In the drawing the gaps 2 and 3 point in opposite directions and nearly cancel for action 1.</li>
<li><strong>The discount shrinks it.</strong> Every action value differs by at most <M>{"\\gamma c"}</M>. The rewards are the same on both sides and drop out.</li>
<li><strong>The maximum cannot widen it either.</strong> If every number in a list rises by at most <M>{"x"}</M>, the largest one rises by at most <M>{"x"}</M>. The other direction is the same with the lists swapped.</li></ol>
<Equation label="Contraction">{"\\begin{aligned}&\\max_s|\\mathcal{B}_*V(s)-\\mathcal{B}_*U(s)|\\\\ &\\le\\gamma\\,\\max_s|V(s)-U(s)|\\end{aligned}"}</Equation>
<Prose>An operation with this property, for a factor below 1, is a <strong>contraction</strong>. Now let <M>{"U"}</M> be the best values <M>{"v_*"}</M>. Section 4 shows that they exist, and that a backup leaves them unchanged, because at the stopping point of policy iteration no action beats the arrow. So each sweep brings <M>{"V"}</M> closer to them, by the factor <M>{"\\gamma"}</M> or better:</Prose>
<Equation label="Error after k sweeps">{"\\begin{aligned}&\\max_s|v_*(s)-V_k(s)|\\\\ &\\le\\gamma^k\\max_s|v_*(s)-V_0(s)|\\end{aligned}"}</Equation>
<Prose>It also follows that the optimality equation has only one solution. If there were two, a backup would leave both in place and yet bring them closer together. Lessons on learning methods lean on this fact again and again. Its general form is Banach’s fixed-point theorem.</Prose>
<FlowCheck prompt="Is V after five sweeps the value of some policy?">Not in general. It is the best total for five more moves from each state. No policy that goes on for ever needs to have these values. The arrows chosen in the fifth sweep have values of their own, and those must be computed separately.</FlowCheck>
<H3>{"Deeper: policy iteration is never behind"}</H3>
<Prose>Let <M>{"v_k"}</M> be the value of the policy in round <M>{"k"}</M>. One greedy step on it gives <M>{"\\mathcal{B}_*v_k"}</M>, and by the staircase the new policy is worth at least that: <M>{"v_*\\ge v_{k+1}\\ge\\mathcal{B}_*v_k"}</M>. The error of <M>{"\\mathcal{B}_*v_k"}</M> is at most <M>{"\\gamma"}</M> times the error of <M>{"v_k"}</M>. So a round of policy iteration shrinks the error at least as much as a sweep of value iteration is sure to do. Started from the same numbers it is never behind, counted in rounds. What a round costs is another matter.</Prose>
<Prose>The one-state picture also shows why it is so quick near the end: following the present line to its crossing with the diagonal is Newton’s method for <M>{"\\mathcal{B}_*V-V=0"}</M>. (The upper edge has corners, so the usual statements about Newton’s speed do not carry over by themselves.)</Prose>

<H2>{"6. When may you stop?"}</H2>
<Prose>Value iteration never quite arrives. In practice you look at the <strong>change</strong> of the last sweep, <M>{"V_{k+1}-V_k"}</M>, and stop when it is small. This is what the program with the contract did. Let <M>{"c"}</M> be the largest change in any state, ignoring its sign. What does <M>{"c"}</M> promise?</Prose>
<Prose><strong>About the numbers.</strong> The next sweep changes things by at most <M>{"\\gamma c"}</M>, because <M>{"V_{k+1}"}</M> and <M>{"V_k"}</M> are two guesses at most <M>{"c"}</M> apart. The one after that by at most <M>{"\\gamma^2c"}</M>. All the changes still to come add up to at most</Prose>
<Equation label="Everything still to come">{"\\gamma c+\\gamma^2c+\\gamma^3c+\\cdots=\\frac{\\gamma c}{1-\\gamma}."}</Equation>
<Prose>So <M>{"v_*"}</M> is at most this far from <M>{"V_{k+1}"}</M>. With <M>{"\\gamma=0.99"}</M> the factor is 99. A thousand small steps of nearly the same size can go a long way.</Prose>
<Prose><strong>About the policy.</strong> We do not act on numbers but on arrows. Let <M>{"\\pi"}</M> be the policy that picked the actions in the last sweep. For it, that sweep was an ordinary evaluation sweep, <M>{"V_{k+1}=\\mathcal{B}_\\pi V_k"}</M>. So the same sum applies to <M>{"v_\\pi"}</M>: it too is at most <M>{"\\gamma c/(1-\\gamma)"}</M> from <M>{"V_{k+1}"}</M>.</Prose>
<BandFigure />
<Prose>The <strong>loss</strong> of a policy is what it gives away in the worst state, <M>{"\\max_s\\,[v_*(s)-v_\\pi(s)]"}</M>. In the least lucky case the two values lie at opposite ends of the band:</Prose>
<Equation label="Bound on the loss of the policy">{"\\text{loss of }\\pi\\ \\le\\ \\frac{2\\gamma c}{1-\\gamma}"}</Equation>
<Prose>If you want to promise a loss of at most <M>{"\\text{tol}"}</M>, do not stop at <M>{"c\\le\\text{tol}"}</M>. Stop when</Prose>
<Equation label="Stopping rule">{"c\\ \\le\\ \\frac{(1-\\gamma)\\,\\text{tol}}{2\\gamma}."}</Equation>
<H3>{"Back to the contract"}</H3>
<Prose>At sweep 171 the change was 0.0199. That promises a loss of at most <M>{"2\\cdot0.99\\cdot0.0199/0.01\\approx3.94"}</M>. The loss was 1. The rule kept its word; it had simply never promised that the answer was right. How late does the answer turn?</Prose>
<Program file="cash_or_contract.py" />
<Output file="cash_or_contract.py">{`true worth: cash 10.00, contract 11.00
sweep  change  contract worth so far  choice    true loss  bound: largest  bound: span
    1  10.0000                  0.110  cash           1.00         1980.00       990.00
    2  0.1089                  0.219  cash           1.00           21.56        10.78
  100  0.0407                  6.974  cash           1.00            8.05         4.03
  171  0.0199                  9.028  cash           1.00            3.94         1.97   <- change below 0.02
  238  0.0102                  9.994  cash           1.00            2.01         1.01
  239  0.0101                 10.004  contract       0.00            1.99         1.00
  459  0.0011                 10.891  contract       0.00            0.22         0.11
promise 'at most 0.99 lost', largest: stops at sweep 309, answer contract
promise 'at most 0.99 lost', span   : stops at sweep 240, answer contract`}</Output>
<Prose>The choice turns at sweep 239, when the change is still 0.0101. A stop at 0.02 comes too early, and a stop at 0.0001 would waste hundreds of sweeps. With the right threshold for a loss below 1 the program stops at sweep 309 and takes the contract.</Prose>
<Prose>The last column is a sharper promise. It uses not the size of the changes but their <strong>span</strong>, the largest change minus the smallest, both with their signs. If all states move up by the same amount, no comparison between actions is affected, and the greedy policy stays what it is. An ending counts here, with change 0. The rule is</Prose>
<Equation label="Span bound">{"\\begin{aligned}&\\text{loss of }\\pi\\\\ &\\le\\frac{\\gamma}{1-\\gamma}\\Bigl[\\max_s d(s)-\\min_s d(s)\\Bigr],\\end{aligned}"}</Equation>
<Prose>where <M>{"d(s)=V_{k+1}(s)-V_k(s)"}</M>. It is never weaker than the first one, since the span is at most <M>{"2c"}</M>. The source code of the Python package pymdptoolbox uses the same kind of span test in its value iteration (we read it and did not run the package).</Prose>
<StopLab />
<Prose>Try the discount first. With <M>{"\\gamma=0.95"}</M> or less, cash really is better and an early stop does no harm. With 0.995 a threshold of 0.1 stops at sweep 21 and gives away 12. On the courier grid even a coarse stop gives the best arrows, long before the bound can promise it.</Prose>
<H3>{"Good arrows before good numbers"}</H3>
<Program file="trace_values.py" />
<Output file="trace_values.py">{`VALUE ITERATION from all zeros
 sweep  largest change  error of V  bound: largest  bound: span  true loss
     1           7.000       6.901           126.0         72.0      10.64
     2           4.860       5.677            87.5         51.8       6.25
     3           3.337       4.807            60.1         37.3       4.04
     4           2.257       4.056            40.6         26.9       0.00
     5           1.720       2.336            31.0         15.5       0.00
     6           1.091       1.245            19.6          9.8       0.00
     7           0.652       0.593            11.7          5.9       0.00
     8           0.320       0.272             5.8          2.9       0.00
 promise 1: 11 sweeps with the largest change, 10 with the span
 promise 0.01: 16 sweeps with the largest change, 15 with the span

smallest gap between the best and the second action: 0.71`}</Output>
<Prose>From the fourth sweep on the arrows of the grid are the best ones: the true loss is 0. The numbers are still off by 4, and the two bounds say 40.6 and 26.9. That is normal. A bound is a promise for the worst world, not an estimate for yours. (In the first sweeps several moves tie. The programs and the lab then take the first of up, down, left, right. Another order gives other losses in these sweeps.)</Prose>
<Prose>Better numbers do not even guarantee a better policy at each step. In the field-and-market world, at the field you can wait for nothing, or carry goods to the market for 1. At the market you can sell and walk back for 6, or stay and sell a little for 2. All moves are sure, and <M>{"\\gamma=0.9"}</M>. The best plan goes back and forth.</Prose>
<Program file="check_bounds.py" />
<Output file="check_bounds.py">{`400 worlds x 30 sweeps = 12,000 policies
losses above a bound: 0
largest loss as a share of its bound: 0.55 (largest change), 0.85 (span)
the loss was larger than one sweep earlier: 111 times

field and market, best values 33.68 and 36.32
  sweep 1: at the market, back  6.00 or stay  2.00; error of the values 32.68, loss of the policy  0.00
  sweep 2: at the market, back  6.90 or stay  7.40; error of the values 28.92, loss of the policy 16.32
  sweep 3: at the market, back 11.76 or stay  8.66; error of the values 26.02, loss of the policy  0.00
  sweep 4: at the market, back 12.89 or stay 12.58; error of the values 23.42, loss of the policy  0.00`}</Output>
<Prose>In sweep 1 the greedy policy is right by luck: 6 is more than 2. In sweep 2 the numbers are closer to the truth, but the market looks so good now, and the field still so poor, that the policy stays at the market. It loses 16.32. In sweep 3 it is right again. In the 400 random worlds the loss rose from one sweep to the next 111 times among 12,000 policies. It never exceeded either bound, and it came as close as 0.55 and 0.85 of them.</Prose>
<Prose>Policy iteration needs none of this. When no action is better, the policy is best, up to rounding.</Prose>
<H3>{"Deeper: proof of the span bound, and a bound for any guess"}</H3>
<Prose>Let <M>{"m"}</M> and <M>{"M"}</M> be the smallest and largest entry of <M>{"d"}</M>, endings included. In the next sweep every backed-up number changes by an average of changes, times <M>{"\\gamma"}</M>. For a fixed policy it therefore changes by at least <M>{"\\gamma m"}</M> and at most <M>{"\\gamma M"}</M>. Add up all later sweeps with the policy <M>{"\\pi"}</M> of the last one: <M>{"v_\\pi\\ge V_{k+1}+\\frac{\\gamma}{1-\\gamma}m"}</M>. For the sweeps with the maximum, the third step of the contraction proof gives a rise of at most <M>{"\\gamma M"}</M> each time, so <M>{"v_*\\le V_{k+1}+\\frac{\\gamma}{1-\\gamma}M"}</M>. Subtract the two. Endings must count because the chances that remain inside may add up to less than 1; the missing part belongs to an ending, whose change is 0.</Prose>
<Prose>Sometimes <M>{"V"}</M> does not come from a sweep at all, but from a network or a colleague. If it is at most <M>{"e"}</M> away from <M>{"v_*"}</M> in every state, a policy that is greedy for it loses at most <M>{"2\\gamma e/(1-\\gamma)"}</M>. The reason is similar. The bound is due to Singh and Yee, and lessons on learned values can use it. But it needs the error <M>{"e"}</M>, which nobody knows. The bounds above need only the change, which you can see.</Prose>

<H2>{"7. Two traps: no discount, and ties"}</H2>
<Prose>Both proofs leaned on <M>{"\\gamma<1"}</M>. Many tasks have an end, and there <M>{"\\gamma=1"}</M> is natural: just add up the rewards. What survives?</Prose>
<StayFigure />
<Prose>Let <M>{"V"}</M> be the number for this one state. The optimality equation says <M>{"V=\\max(V,1)"}</M>. That holds for 1, and for 5, and for every number above 1. Start value iteration at 5 and it stays there for ever. Even the true value 1 is no safe guide: both actions then look worth 1, and a greedy policy may choose to stay, for ever, for nothing. With <M>{"\\gamma=0.9"}</M> staying is worth only 0.9 of <M>{"V"}</M>, and the trap closes.</Prose>
<Prose>The trouble is a policy that never ends and is not punished for it. Call a policy <strong>proper</strong> if it reaches an ending with probability 1 from every state. Two conditions are enough to save both methods in a finite world with <M>{"\\gamma=1"}</M>:</Prose>
<ul>
<li>at least one policy is proper, and</li>
<li>every policy that is not proper has value minus infinity in at least one state.</li></ul>
<Prose>Then <M>{"v_*"}</M> is the only solution of the optimality equation, value iteration reaches it from any start, and policy iteration works if its first policy is proper (Bertsekas and Tsitsiklis, as restated by Hansen). “Stay” breaks the second condition. The courier grid meets both, because every move costs 1:</Prose>
<Program file="traps.py" />
<Output file="traps.py">{`COURIER GRID WITHOUT DISCOUNT
  from 'always up': 5 evaluations, start worth 3.09
  from 'always down': from some cells it never ends, no finite value
  from 'always left': from some cells it never ends, no finite value
  from 'always right': 4 evaluations, start worth 3.09
  same arrows as with gamma 0.9: True

STAY (pays 0) OR LEAVE (pays 1 and ends)
  gamma 1.0: value iteration settles at 1; stay looks like 1, leave like 1
  gamma 1.0: value iteration settles at 5; stay looks like 5, leave like 1
  gamma 0.9: value iteration settles at 1; stay looks like 0.9, leave like 1
  gamma 0.9: value iteration settles at 1; stay looks like 0.9, leave like 1

THREE SHOPS, gamma 0.9: two policies are equally good
  round 1: policy [0 0 0], shop B: stay 10.000000000000002, go to A 9.100000000000001
  round 2: policy [1 0 1], shop B: stay 10.0, go to A 10.000000000000002
  round 3: policy [1 1 1], shop B: stay 10.000000000000002, go to A 10.000000000000002
  round 4: policy [1 0 1], shop B: stay 10.0, go to A 10.000000000000002
  round 5: policy [1 1 1], shop B: stay 10.000000000000002, go to A 10.000000000000002
  naive stop within 10,000 rounds: None
  with a margin of 1e-9: stops after 2 evaluations`}</Output>
<Prose>Starting from “always left” is not possible without a discount: from some cells it never ends, and its linear system has no solution. From the two proper starts, policy iteration finds the same arrows as before. The value at the start is 3.09 instead of 0.62, since nothing is discounted. What you lose without the discount is the simple promise of section 6, whose factor <M>{"1/(1-\\gamma)"}</M> has no meaning here.</Prose>
<H3>{"Ties that rounding decides"}</H3>
<Prose>The last block of the output comes from a world with three shops, sure moves and <M>{"\\gamma=0.9"}</M>.</Prose>
<ShopsFigure />
<Prose>From shop B you can stay, or walk to A without missing a day’s pay. Both are worth 10. That is no problem for the theory: every action that reaches the maximum of <M>{"q_*"}</M> is optimal. It is a problem for a program that stops “when the policy no longer changes”. The computed values differ in the last digit, 10.0 against 10.000000000000002. The comparison then switches B’s arrow back and forth, and the loop never ends. (On another computer the last digits may differ, and so may the loop. We found this world by a random search.) Sutton and Barto give the same bug as an exercise.</Prose>
<Prose>The repair is one line in <Id>policy_iteration</Id>: keep the old action unless another one is better by more than a small margin, here <M>{"10^{-9}"}</M>. On the grid the best action leads the second best by at least 0.71 everywhere, so there the margin changes nothing.</Prose>

<H2>{"8. The price: sweeps are not work"}</H2>
<Prose>Three evaluations against 15 sweeps on the grid (for a promised loss of 0.01), 3 against 42 with the three jobs. Policy iteration always seems to win. But a round and a sweep are not the same amount of work.</Prose>
<ul>
<li><strong>A sweep</strong> reads every possible next state of every action once: states × actions × next states. A sweep that only evaluates one policy costs one action’s share of that.</li>
<li><strong>A solve</strong> of the linear system by <a href={math('matrix-decompositions-svd-qr-cholesky-lu', '#2-lu-eliminate-store-and-reuse')}>factorisation</a> costs about <M>{"n^3/3"}</M> multiplications with additions for <M>{"n"}</M> states, if the matrix is full. If few next states are possible and they lie near each other, a solver that skips the zeros is far cheaper. (This is called a sparse factorisation.)</li></ul>
<Prose>There are also methods in between: improve, then do 5 or 20 cheap evaluation sweeps, then improve again. This is called <strong>modified policy iteration</strong>. With 0 extra sweeps it is value iteration; with very many it becomes policy iteration.</Prose>
<Prose>We compared them in four worlds with 1,600 states, 2 actions and 4 next states. In the <em>tank</em> worlds the level of a water tank moves by at most one, so a solve is cheap. In the <em>random</em> worlds the next states lie anywhere, so a solve is dear. Each kind comes in two versions. With a small chance per step, 0.0005 or 0.3, the state jumps far away: to a fixed level, or to the other half of the world. With 0.0005 the world remembers for a long time where it began; with 0.3 it soon forgets. Every method stops on the span with the same promise, a loss of at most 0.01.</Prose>
<WorkFigure />
<WorkTable />
<Prose>Every returned policy was checked against the exact values; the largest loss was 0.0002. “In between” is the better of 5 and 20 sweeps, chosen for each seed (the number that fixes a program’s random draws; a new seed gives a new random world) after the fact and separately in each panel, which favours it slightly. We built the tank so that policy iteration could win, after two earlier trial worlds had never let it, and the overall picture was expected from trial runs. The run with ten fresh seeds checks it.</Prose>
<Prose>Exact policy iteration needed fewer improvements than value iteration in all 160 comparisons. In the tank worlds it also did the least work, for all ten seeds in every row. In the random worlds it did far more work than the others, again for all ten seeds in every row. Rounds alone say nothing about work.</Prose>
<H3>{"The price at which the winner changes"}</H3>
<Prose>What decides? Measure the price of one solve in sweeps. In rounds, exact policy iteration pays for its solves plus one sweep per improvement. So it does less work than value iteration when</Prose>
<Equation label="When exact policy iteration does less work">{"\\begin{aligned}&\\text{solves}\\times\\text{price}+\\text{rounds}\\\\ &<\\text{sweeps of value iteration.}\\end{aligned}"}</Equation>
<Prose>Everything here can be counted. This program reads the saved runs:</Prose>
<Program file="price_of_a_solve.py" />
<Output file="price_of_a_solve.py">{`one solve, tank worlds: 0.0148 million multiply-adds, the work of 1.2 sweeps
one solve, random worlds: 136.7947 million multiply-adds, the work of 10,687.1 sweeps

price, in sweeps per solve, below which exact policy iteration beats value iteration (median)
gamma       tank, slow    tank, fast  random, slow  random, fast
0.9               64.0          14.0          10.6           2.0
0.99             173.6          25.0         153.2           3.4
0.999            603.0          32.0       1,078.6           4.5
0.9999         1,068.5          38.0       2,375.9           5.5

arithmetic, not a run: every world keeps its own rounds and sweeps, only the price changes
tank worlds,    price of a tank solve:    exact does the least work in 10 of 10 seeds, at every gamma
tank worlds,    price of a random solve:  exact does the least work in 0 of 10 seeds, at every gamma
random worlds,  price of a tank solve:    exact does the least work in 10 of 10 seeds, at every gamma
random worlds,  price of a random solve:  exact does the least work in 0 of 10 seeds, at every gamma`}</Output>
<Prose>The first table is the turning point. In the slow tank at <M>{"\\gamma=0.9999"}</M> a solve may cost as much as 1,068 sweeps before policy iteration loses its lead. In the fast random world at 0.9 it may cost only 2. Slow forgetting and a discount near 1 raise this limit, because they raise the number of sweeps that each solve saves. A solve that costs 100 sweeps would win in some of these rows and lose in others.</Prose>
<Prose>Our prices, 1.2 and 10,687 sweeps, lie on either side of the whole table. The last block shows the consequence. The tank and the random worlds also differ in their rewards, in the number of rounds (medians of 1 to 21 solves against 4 or 5) and in the number of sweeps. So keep all of that and swap only the price: the winner changes in every row. This is arithmetic on counted work, not a new run.</Prose>
<Prose>The price of a solve and the number of sweeps it saves decide together. Here the prices were so far apart that they decided alone.</Prose>
<H3>{"Work is not time"}</H3>
<Prose>Work is a count and repeats exactly. Seconds belong to this computer, this solver and that evening, when other programs were running too. Each mark is the median of three runs, with the methods in mixed order. In the marked rows two methods change places between the panels, in at least 9 of 10 seeds. In the fast tank exact policy iteration does the least work but is not the fastest: in 9 or 10 of 10 seeds a method in between is quicker, by a few thousandths of a second. In the slow random world at <M>{"\\gamma=0.9999"}</M> it does 4.6 times the work of value iteration and still finishes first of these two in 10 of 10 seeds. A likely reason, which we did not test, is that a large factorisation runs in fast compiled blocks, while each sweep pays the small fixed costs of Python, and a small factorisation pays for finding a good order.</Prose>
<H3>{"A rule of choice"}</H3>
<ol>
<li>Estimate the price of a solve in sweeps, and compare solves × price + rounds with the sweeps that value iteration needs. Never compare rounds with sweeps.</li>
<li>If a solve is cheap and many sweeps would be needed, use exact policy iteration.</li>
<li>If a solve is dear, put some evaluation sweeps between improvements. Five to twenty did well here; we do not claim a best number.</li>
<li>If the world forgets fast, a few dozen sweeps are enough, and the simplest method will do. Stop on the span.</li>
<li>In between, time both on your own problem.</li></ol>
<Prose>The fourth rule depends on the stopping rule. In the fast random world at <M>{"\\gamma=0.999"}</M> value iteration needed 23 sweeps with the span and 12,138 with the largest change (medians). A shift that all states share keeps the largest change up for thousands of sweeps and never touches the arrows.</Prose>
<Prose>These are four small worlds with one size, one solver and one tolerance. The formula carries over to your problem; the numbers do not. The full tables are in <a href="/learn-code/value-iteration/report_work.py.stdout.txt">the report of the runs</a>, made by <a href="/learn-code/value-iteration/compare_work.py">compare_work.py</a>.</Prose>
<H3>{"Deeper: what is known about the worst case"}</H3>
<Prose>For a fixed <M>{"\\gamma<1"}</M>, policy iteration needs a number of rounds that is at most proportional to <M>{"\\frac{m}{1-\\gamma}\\log\\frac{1}{1-\\gamma}"}</M>, where <M>{"m"}</M> counts all state-action pairs (Scherrer). For the number of sweeps until value iteration finds an exactly optimal policy there is no such limit in terms of states and actions alone: with suitable rewards, a world of three states can take as long as you like (Feinberg and Huang). Without a discount, worlds have been built in which policy iteration takes exponentially many rounds (Fearnley). None of this says what happens in a typical problem. There is also a third route, the <a href={rl('mdps-bellman-equations-dynamic-programming', '#8-the-value-of-the-best-policy')}>linear program for the best values</a>, whose time is polynomial in the size of the written-out problem (Littman and others).</Prose>

<H2>{"9. Any order will do"}</H2>
<Prose>So far a sweep used the old numbers for every state and wrote the new ones on a second sheet. What if we keep one sheet, and each backup at once uses what the last one wrote? Then the order matters. Take a corridor with an exit at its left end.</Prose>
<OrderFigure />
<Prose>Going from the far end, news from the exit travels one cell per sweep. That takes 7 sweeps, the last one only to see that nothing changes. Going from the exit, each cell finds its neighbour already finished: 2 sweeps, again with one to check.</Prose>
<Prose>Is every order allowed? For <M>{"\\gamma<1"}</M>, yes, as long as no state is forgotten for ever. The contraction argument works for one state at a time: if all numbers are within <M>{"c"}</M> of the truth, then after a backup of state <M>{"s"}</M> its number is within <M>{"\\gamma c"}</M>, and the others are no worse. Once every state has been backed up at least once, all are within <M>{"\\gamma c"}</M>. Then the next lap begins. This is <strong>asynchronous</strong> value iteration.</Prose>
<H3>{"Deeper: back up where it matters most"}</H3>
<Prose>If any order will do, choose a clever one. <strong>Prioritised sweeping</strong> keeps a queue of states, ordered by how much their number would change, and always takes the most urgent. When a number has changed, the states that can lead there are looked at again. A <a href={algorithms('heaps-priority-queues-tries')}>heap</a> holds the queue. The program below solves an open map with 400 cells and then makes one cell slow. Which method repairs the old solution with less work?</Prose>
<Program file="any_order.py" />
<Output file="any_order.py">{`corridor of 6 cells: far end first 7 sweeps, exit first 2 sweeps, values ['-1', '-2', '-3', '-4', '-5', '-6']
open map, 400 states, solved from zero: 36,400 backups
slow cell far corner: sweeps 2,400 backups, queue 21; largest error 0.0000 and 0.0000; values that moved by 0.001 or more: 1
slow cell beside the exit: sweeps 24,000 backups, queue 57,047; largest error 0.0001 and 0.0007; values that moved by 0.001 or more: 399`}</Output>
<Prose>It depends on how far the news travels. A slow cell in the far corner matters to nobody else: 21 backups instead of 2,400. A slow cell beside the exit shifts 399 values, and now the queue needs more than twice the work of plain sweeps, because it looks at the same states again and again while their neighbours are still moving. At this threshold it also ends less exact. A queue pays when a change is local.</Prose>
<H3>{"One pattern behind all of it"}</H3>
<LinesFigure />
<Prose>Evaluation pulls the values towards the policy. Improvement pulls the policy towards the values, and thereby makes the values out of date again. Finish each step, or cut it short after one sweep, or back up a single state: the two still pull towards the only point where neither has anything left to do. There the policy is greedy for its own values, and that is the optimality equation. Sutton and Barto call this pattern <strong>generalised policy iteration</strong>. Most methods of reinforcement learning follow it, though with learned values the proofs of this lesson no longer cover them.</Prose>

<H2>{"10. What this needs, and what comes next"}</H2>
<Prose>Back to the first question. When the numbers have almost stopped moving, you know only that each further step will be small; how far they can still go depends on the discount, and with <M>{"\\gamma=0.99"}</M> it is up to 99 times the last step. The contract is worth 11, so take the contract.</Prose>
<Prose>Both methods made two demands that the real world often refuses.</Prose>
<ul>
<li><strong>A table of chances.</strong> Every backup averages over <M>{"p(s',r\\mid s,a)"}</M>. If you do not know <M>{"p"}</M>, you can still act and watch. <a href={rl('monte-carlo-temporal-difference-td-methods')}>Monte Carlo & Temporal Difference (TD) Methods</a> evaluates a policy from experience, and <a href={rl('q-learning-sarsa')}>Q-Learning & SARSA</a> puts the maximum back in.</li>
<li><strong>A number for every state.</strong> With 20 parcels to collect, the courier’s map already has 9.4 million states. <a href={rl('dqn-rainbow-extensions')}>DQN & Rainbow Extensions</a> replaces the table by a network. Then a backup is followed by a fit, the fit is not a contraction in general, and the guarantee of section 5 is gone.</li></ul>
<Prose>A model can also be learned first and then used for planning with the methods of this lesson; see <a href={rl('model-based-rl-dreamer-muzero-world-models')}>Model-Based RL (Dreamer, MuZero, World Models)</a>.</Prose>
<FlowCheck prompt="Which facts of this lesson still hold if the values come from a guess, not from a sweep?">The improvement theorem needs the true action values of the policy, so it does not apply to a guess as it stands. The bound for any guess does hold: if every number is within e of the best values, the greedy policy loses at most 2γe/(1 − γ).</FlowCheck>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. The fishing boat — core"}</H3>
<Prose>A boat is at home or at the island, and <M>{"\\gamma=\\tfrac12"}</M>. At home, fishing earns 2 and the boat stays; sailing earns 0 and leads to the island. At the island, fishing earns 6, and the boat is at either place afterwards with chance <M>{"\\tfrac12"}</M> each; returning earns 1 and leads home. Start with “fish at home, return from the island”. Run policy iteration by hand until it stops. What is surprising about the action “sail”?</Prose>
<details><summary>Hint</summary><Prose>With two states an evaluation is two short equations. After each one, compute the action value of the action that is <em>not</em> used.</Prose></details>
<details><summary>Solution</summary><Prose>Round 1: <M>{"v(\\text{home})=2+\\tfrac12v(\\text{home})=4"}</M> and <M>{"v(\\text{island})=1+\\tfrac12\\cdot4=3"}</M>. Sailing would be worth <M>{"\\tfrac12\\cdot3=1.5"}</M>, less than 4. Fishing at the island would be worth <M>{"6+\\tfrac12(\\tfrac12\\cdot3+\\tfrac12\\cdot4)=7.75"}</M>, more than 3. So the island changes to fishing.</Prose>
<Prose>Round 2: home is still worth 4. <M>{"v(\\text{island})=6+\\tfrac14v(\\text{island})+\\tfrac14\\cdot4"}</M> gives <M>{"7/0.75\\approx9.33"}</M>. Now sailing is worth <M>{"4.67"}</M>, more than 4, so home changes to sailing.</Prose>
<Prose>Round 3: <M>{"v(\\text{home})=\\tfrac12v(\\text{island})"}</M> and <M>{"v(\\text{island})=6+\\tfrac14v(\\text{island})+\\tfrac14v(\\text{home})"}</M> give 9.6 for the island and 4.8 for home. Fishing at home is worth <M>{"2+2.4=4.4"}</M>, returning <M>{"1+2.4=3.4"}</M>. Nothing is better, so this policy is best. Sailing was rejected in round 1 and is right in round 2: it earns nothing itself, and its worth depends on what is done at the other end.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. How far apart after a backup? — full route"}</H3>
<Prose>Two states A and B, <M>{"\\gamma=0.8"}</M>. In A: action 1 earns 0 and leads to A, action 2 earns 3 and leads to B. In B: action 1 earns 1 and leads to A, action 2 earns 2 and leads to A or B with equal chance. One guess says <M>{"V(A)=10"}</M>, <M>{"V(B)=-2"}</M>, another says <M>{"U(A)=4"}</M>, <M>{"U(B)=1"}</M>. Before you compute: how far apart can the two guesses be after one backup with the maximum? Then compute both backups. In which state is the limit reached exactly, and why there?</Prose>
<details><summary>Hint</summary><Prose>The largest gap now is in A. Look for an action that leads to A for sure.</Prose></details>
<details><summary>Solution</summary><Prose>The largest gap is 6, so afterwards it is at most <M>{"0.8\\cdot6=4.8"}</M>. From <M>{"V"}</M>: A gets <M>{"\\max(8,\\,1.4)=8"}</M>, B gets <M>{"\\max(9,\\,5.2)=9"}</M>. From <M>{"U"}</M>: A gets <M>{"\\max(3.2,\\,3.8)=3.8"}</M>, B gets <M>{"\\max(4.2,\\,4)=4.2"}</M>. The gaps are 4.2 and 4.8. B reaches the limit: for both guesses its best action is action 1, which leads with certainty to the state with the largest gap, so nothing is averaged away. In A the two guesses prefer different actions, and the gap comes out smaller.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A promise in the contract — core"}</H3>
<Prose>A planner must guarantee a loss of at most 0.3, with <M>{"\\gamma=0.8"}</M>. (a) At which largest change may value iteration stop? (b) A colleague stops as soon as the largest change is below 0.3. What does that guarantee? (c) In the last sweep the signed changes were 0.05, 0.01 and −0.02, and the task has an ending. May you stop?</Prose>
<details><summary>Hint</summary><Prose>For (c), work out both bounds. Does the ending alter the smallest or the largest change?</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"c\\le(1-0.8)\\cdot0.3/(2\\cdot0.8)=0.0375"}</M>. (b) <M>{"2\\cdot0.8\\cdot0.3/0.2=2.4"}</M>, eight times the promise. (c) The largest change is 0.05, which gives <M>{"8\\cdot0.05=0.4"}</M>: not enough. The span is <M>{"0.05-(-0.02)=0.07"}</M>. The ending’s change of 0 lies between the two and alters nothing. The span bound is <M>{"4\\cdot0.07=0.28"}</M>, so yes, you may stop.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Three zeros — core"}</H3>
<Prose>In a relay, parcel stations 1 to 5 stand in a row. The only action is to pass the parcel on to the next station, which earns nothing; station 5 delivers it, earns 16, and the task ends. With <M>{"\\gamma=\\tfrac12"}</M> a program reports the values 0, 0, 0, 8, 16. It starts from zeros, keeps old and new numbers on two sheets, and contains these lines:</Prose>
<CodeBlock language="python" filename="relay (excerpt)">{`while True:
    new_V = [0.0] * 5
    for s in range(5):
        new_V[s] = backup(V, s)
        change = abs(new_V[s] - V[s])
    V = new_V
    if change < 0.001:
        break`}</CodeBlock>
<Prose>Which values are wrong? Explain exactly how this table came about, and repair the program. Would you have noticed the fault if the stations had been numbered from the other end?</Prose>
<details><summary>Hint</summary><Prose>Write down the five numbers after sweep 1 and after sweep 2. Which <Id>change</Id> is left when the inner loop ends?</Prose></details>
<details><summary>Solution</summary><Prose>The right values are 1, 2, 4, 8, 16, so the first three are wrong. Sweep 1 gives 0, 0, 0, 0, 16. Sweep 2 gives 0, 0, 0, 8, 16. The variable <Id>change</Id> is overwritten for every station, so after the loop it belongs to station 5 alone. That station did not move in sweep 2, and the program stops, although station 4 has just moved by 8. Repair: set <Id>change = 0.0</Id> before the inner loop and use <Id>change = max(change, abs(new_V[s] - V[s]))</Id> inside it. The program then stops after sweep 6, when nothing moves.</Prose>
<Prose>With the opposite numbering the delivering station comes first and the far one last. The far station’s number stays 0 in sweep 1, so the faulty test stops after a single sweep, with 16 for the delivering station and zeros elsewhere. The fault is the same, and the table looks even worse.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Without a discount — full route"}</H3>
<Prose>Let <M>{"\\gamma=1"}</M>. For each world, decide whether the two conditions of section 7 hold, and say what value iteration does. (a) Looking for a parking place: driving one more round costs 2 and finds a place with chance <M>{"\\tfrac14"}</M>, which ends the search; the garage costs 7 and ends it too. (b) A jammed door: pushing costs 1 and never helps; ringing the bell costs 5 and ends the task. (c) A shuttle between A and B: going from A to B earns 2, going back costs 2; in B you may also get off, which earns 1 and ends the ride. For (c), start once from 0, 0 and once from 10, 10.</Prose>
<details><summary>Hint</summary><Prose>For each world, look at the policy that never chooses the sure exit. Does it end anyway? If not, what is its total?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Both hold. Even driving round for ever ends with probability 1, after 4 rounds on average, at a cost of 8. So every policy is proper. Value iteration goes to −7: take the garage. (b) Both hold. Ringing is proper; pushing for ever costs 1 each time, so its value is minus infinity. Value iteration from 0 goes −1, −2, … and settles at −5.</Prose>
<Prose>(c) The second condition fails. Riding for ever is not proper, and its total keeps swinging by 2 without going to minus infinity. From 0, 0 the values become 2, 1, then 3, 1, and stay there, which is right for a rider who gets off at B. But at B “go back” is then worth <M>{"-2+3=1"}</M> as well, a tie with a policy that never ends. From 10, 10 the values alternate between 12, 8 and 10, 10 for ever.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Three planners — core"}</H3>
<Prose>Choose between value iteration and exact policy iteration by counted work. The numbers of sweeps and rounds come from small trials. Count one solve per round. (a) A lift: 10,000 states, 2 actions, 3 next states, all next to each other; a solve takes 0.2 million multiply-adds; about 4,000 sweeps or 12 rounds. (b) A game with 10,000 states, 5 actions and 4 next states anywhere; the solver treats the matrix as full; about 60 sweeps or 6 rounds. (c) A stock with 500 states, 3 actions, and every state possible as the next one; full matrix; about 900 sweeps or 5 rounds. A colleague says about (c): “A full matrix, so no policy iteration.” Is that right?</Prose>
<details><summary>Hint</summary><Prose>Per sweep: states × actions × next states. For a full matrix: <M>{"n^3/3"}</M>. A round is one solve and one sweep.</Prose></details>
<details><summary>Solution</summary><Table caption="Work in million multiply-adds" headings={['World', 'One sweep', 'One solve', 'Value iteration', 'Policy iteration']} rows={[['(a) lift', '0.06', '0.2', '240', '12 × 0.26 = 3.1'], ['(b) game', '0.2', '333,333', '12', '6 × 333,333 ≈ 2,000,000'], ['(c) stock', '0.75', '41.7', '675', '5 × 42.4 = 212']]} />
<Prose>(a) policy iteration, (b) value iteration, (c) policy iteration. The colleague is wrong. In (c) a solve costs about 56 sweeps, but each solve saves about 179 of them: <M>{"(900-5)/5"}</M>. The matrix is full, and so are the sweeps, which read all 500 next states for every action. If (b) is slow to forget, evaluation sweeps in between are worth a try. These are counts; a close result would call for a clock.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Keep or replace — core, with a program"}</H3>
<Prose>A machine is in condition 0 (new) to 5 (broken). Kept for a week it earns 9, 8, 6, 3, 0 or −6, depending on its condition. During the week it stays as it is with chance 0.6, gets worse by one step with chance 0.3 and by two steps with chance 0.1, but never beyond 5. Replacing it costs 14, takes the week, and the next week starts in condition 0. With <M>{"\\gamma=0.95"}</M>, find the best policy with both methods, using <Id>solvers.py</Id> or your own code. Then raise the price to 30. Your program is right if the two methods agree and condition 0 is worth 105.20 at the lower price.</Prose>
<details><summary>Hint</summary><Prose>Conditions 4 and 5: put the chance of all steps beyond 5 on 5. Every condition in which you replace must have the same value. Why?</Prose></details>
<details><summary>Solution</summary><Program file="machine.py" />
<Output file="machine.py">{`price 14: keep keep keep replace replace replace
  values 105.20 97.18 89.90 85.94 85.94 85.94
  policy iteration: 4 evaluations; value iteration: 20 sweeps, same policy
price 30: keep keep keep keep replace replace
  values 71.91 60.43 49.49 40.84 38.32 38.32
  policy iteration: 3 evaluations; value iteration: 32 sweeps, same policy`}</Output>
<Prose>At price 14 you replace from condition 3 on, although the machine still earns 3 there. At price 30 you wait until condition 4. All conditions in which you replace share one value: the price and the new machine next week do not depend on what is thrown away.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Two experts — full route"}</H3>
<Prose>Two experts give you two policies <M>{"\\pi_1"}</M> and <M>{"\\pi_2"}</M> with known values <M>{"v_1"}</M> and <M>{"v_2"}</M>. Neither is better everywhere. You build a third policy: in each state, do what the expert does whose value is larger <em>in that state</em>. Along the way you may switch between the experts many times. Prove, for <M>{"\\gamma<1"}</M>, that your policy is at least as good as both experts in every state.</Prose>
<details><summary>Hint</summary><Prose>Let <M>{"w(s)=\\max(v_1(s),v_2(s))"}</M>. What does one backup of <M>{"w"}</M> with your policy give, compared with <M>{"w"}</M>? Then build a staircase that starts from <M>{"w"}</M>, not from the value of a policy.</Prose></details>
<details><summary>Solution</summary><Prose>Call your policy <M>{"\\pi"}</M>. Take a state in which expert 1 has the larger value, so <M>{"w(s)=v_1(s)"}</M> and <M>{"\\pi"}</M> acts like <M>{"\\pi_1"}</M>. Since <M>{"w\\ge v_1"}</M> everywhere,</Prose>
<Equation label="One backup of the larger value">{"\\begin{aligned}(\\mathcal{B}_\\pi w)(s)&=(\\mathcal{B}_{\\pi_1}w)(s)\\\\ &\\ge(\\mathcal{B}_{\\pi_1}v_1)(s)\\\\ &=v_1(s)=w(s).\\end{aligned}"}</Equation>
<Prose>The same holds with expert 2 in the other states. So <M>{"\\mathcal{B}_\\pi w\\ge w"}</M> everywhere. Averages keep the order, hence <M>{"\\mathcal{B}_\\pi^2w\\ge\\mathcal{B}_\\pi w"}</M>, and so on: a row that never falls. For <M>{"\\gamma<1"}</M> it goes to <M>{"v_\\pi"}</M>, from whatever numbers it starts. Therefore <M>{"v_\\pi\\ge w"}</M>, and <M>{"w"}</M> is at least <M>{"v_1"}</M> and at least <M>{"v_2"}</M>. Note that <M>{"w"}</M> need not be the value of any policy. The proof never needed that.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto, <em>Reinforcement Learning: An Introduction</em></a>, second edition (2020 printing), chapter 4. The standard text on both methods. Its car-rental exercise 4.7 and the gambler’s problem, example 4.3, are good next programs.</li>
<li><a href="https://arxiv.org/abs/1302.4971">Littman, Dean and Kaelbling (1995), On the Complexity of Solving Markov Decision Problems</a>. A readable survey of what each method costs.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li>Sutton and Barto, 2020 printing: section 4.2 (improvement theorem), 4.3 (policy iteration), exercise 4.4 (the bug with ties), 4.4 (value iteration and its stopping test), 4.5 (any order), 4.6 (generalised policy iteration), 8.4 (prioritised sweeping).</li>
<li>Littman, Dean and Kaelbling (1995): number of sweeps in the worst case, and the description of modified policy iteration by Puterman and Shin (1978), which we did not read ourselves. Our contract follows their three-state example, figure 2, with other numbers.</li>
<li>Singh and Yee (1994), An Upper Bound on the Loss from Approximate Optimal-Value Functions: the bound for any guess. We read a preprint and checked the formula in Aditya Mahajan’s course notes on <a href="https://adityam.github.io/stochastic-control/approx-mdps/policy-loss.html">policy loss</a>. His page on <a href="https://adityam.github.io/stochastic-control/mdps/computational-complexity-vi.html">value iteration</a> has the span rule, and the <a href="https://pymdptoolbox.readthedocs.io/en/latest/_modules/mdptoolbox/mdp.html">source code of pymdptoolbox</a> uses it.</li>
<li><a href="https://arxiv.org/abs/1202.3729">Hansen, Suboptimality Bounds for Stochastic Shortest Path Problems</a>: restates the conditions of Bertsekas and Tsitsiklis for tasks without a discount.</li>
<li><a href="https://arxiv.org/abs/1306.0386">Scherrer, Improved and Generalized Upper Bounds on the Complexity of Policy Iteration</a>, version 4. <a href="https://arxiv.org/abs/1312.6832">Feinberg and Huang, The Value Iteration Algorithm is Not Strongly Polynomial for Discounted Dynamic Programming</a>. <a href="https://arxiv.org/abs/1003.3418">Fearnley, Exponential Lower Bounds For Policy Iteration</a>.</li>
<li><a href="https://arxiv.org/abs/2104.10677">Grand-Clément (2021), From Convex Optimization to MDPs</a>, section 4: policy iteration as Newton’s method.</li>
<li><a href="/learn-code/value-iteration/README.md">How to run the programs</a> and <a href="/learn-code/value-iteration/data-provenance.md">where the numbers come from</a>. The pages above were read on 24 December 2026.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: evaluate a policy, make it greedy for its own values, repeat. Improving is safe because one better step, taken everywhere, gives a staircase that never leads down. Cutting the evaluation to one sweep gives value iteration, which closes in because a backup shrinks every gap by the factor <M>{"\\gamma"}</M>. A small change promises a loss of at most <M>{"2\\gamma c/(1-\\gamma)"}</M>, not a loss of <M>{"c"}</M>. Without a discount you must know that endless policies are punished. And the better method is the one with less work, not with fewer rounds.</Prose>
<Prose>You have the essentials if you can, without the page: run two rounds of policy iteration on a two-state world by hand; retell the staircase proof; explain why a backup brings two guesses closer; choose a stopping threshold for a promised loss; name a task in which value iteration without a discount goes wrong; and decide from the price of a solve which method to use.</Prose>
<Prose>Next, take away the table of chances: <a href={rl('monte-carlo-temporal-difference-td-methods')}>Monte Carlo & Temporal Difference (TD) Methods</a> evaluates a policy from experience alone. <a href={rl('q-learning-sarsa')}>Q-Learning & SARSA</a> then improves it.</Prose></section>
</div> };
