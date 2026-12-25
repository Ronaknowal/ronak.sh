import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/sim-envs-reading-flow/SimShared.jsx';
import { BouncesFigure, ClocksFigure, ContactFigure, FrictionFigure, OneStepFigure, OrdersFigure, SpeedFigure, SpreadFigure, StackFigure, StateFigure, TunedFigure, WaysFigure } from '../../components/lesson-labs/sim-envs-reading-flow/SimFigures.jsx';
import { ClockLab, DropLab, SoftLab, StackLab } from '../../components/lesson-labs/sim-envs-reading-flow/SimLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/sim-envs/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const rl = id => lesson(id, 'reinforcement-learning');
const robot = id => lesson(id, 'robotics-embodied-ai');
const Contracts = ({ at = '' }) => <a href={rl('rl-environment-contracts-termination-evaluation') + at}>RL Environment Contracts, Termination & Evaluation</a>;
const SimToReal = ({ at = '' }) => <a href={rl('sim-to-real-transfer-domain-randomization') + at}>Sim-to-Real Transfer & Domain Randomization</a>;
const dynamics = lesson('dynamical-systems-theory-chaos', 'math-foundations', '#10-check-the-dynamics-of-the-numerical-method');
const odes = lesson('ordinary-differential-equations-linear-systems', 'math-foundations', '#10-build-a-numerical-step-and-track-its-error');

export default { title: 'Simulation Environments', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="sme-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Position, speed and acceleration; what a differential equation is; arrays in NumPy; and what an agent, an action, a reward and a policy are. No earlier work with simulators is assumed.">Agents learn mostly in simulators, because a computer can play years of practice in an afternoon and nobody gets hurt. But a simulator is a program that somebody wrote, with shortcuts in it, and the agent learns the shortcuts too. This lesson opens one up. What does it compute between two actions, what does it leave out, and how do you choose one or write your own?</LessonIntro>
<Prose>We wrote a simulator in a dozen lines and dropped a ball from 1 metre. The ball was built to lose 36% of its energy in every bounce, and the program took a thousand small steps per second. The ball came back to 1.08 m. Then to 1.14, 1.22, 1.30 and 1.37. No line of the code contains a typing mistake. An agent paid to keep the ball high would soon find out that it can simply stand still. Where does the energy come from, and how would you have noticed?</Prose>
<Prose opening="exploration">The four labs compute in your browser, with the same formulas as the Python programs. No neural network is trained here: a policy with three numbers is enough to show what a faulty simulator does.</Prose>
<Prose opening="route">First pass: every section except 5, without the paragraphs marked “deeper”, and practice 1 to 4. Section 5, practice 5 to 7 and the deeper paragraphs can wait for a second reading.</Prose>

<H2>{"1. Inside one step"}</H2>
<Prose>From outside, every environment looks alike. <Id>reset</Id> gives a first observation. <Id>step(action)</Id> gives the next observation, a reward and two flags: <em>terminated</em>, when the task itself has ended, and <em>truncated</em>, when it was cut off, for example by a time limit. <Contracts /> is about that agreement. Here we look behind it.</Prose>
<Prose>Our world is called <strong>paddle ball</strong>. A ball moves on a vertical line above a paddle. The state is three numbers: the ball’s height <M>{"z"}</M>, its speed <M>{"u"}</M> (upwards is positive) and the paddle’s height <M>{"y"}</M>. The action <M>{"a"}</M>, between −1 and 1, is the paddle’s speed in metres per second. It is held for 50 ms. Then the agent chooses again. We invented this world for one reason: its motion can also be computed <em>exactly</em>, so that every simulator of it can be marked right or wrong.</Prose>
<Prose>Follow one step. The ball is at 0.19 m and falls at 3 m/s, the paddle is at 0.10 m, and the agent chooses 0.6.</Prose>
<OneStepFigure />
<ol>
<li><strong>Action to motion.</strong> The number 0.6 becomes a paddle speed. The paddle has stops at 0 and 0.4 m; if it would pass one, its speed is cut.</li>
<li><strong>Forces.</strong> Gravity always pulls. If the ball touches the paddle, something must push it back.</li>
<li><strong>A small move.</strong> Speed and position change as if the forces stayed the same for 2 ms.</li>
<li><strong>Repeat 2 and 3,</strong> here 25 times. The ball touches the paddle from 26 to 44 ms.</li>
<li><strong>Observation and reward.</strong> The state is now 0.149 m, 3.71 m/s and 0.13 m. The agent sees it and is paid.</li>
</ol>
<Prose>Items 2 and 3 are one <strong>physics step</strong>. All five together are one <strong>control step</strong>, which is what the agent calls a step.</Prose>
<Prose>The reward asks for a ball that peaks at 1 m. From any state, the ball would rise to</Prose>
<Equation label="Height the ball would rise to">{"z_{\\text{top}}=z+\\frac{u^2}{2g},\\qquad R=1-\\min\\!\\left(1,\\ \\frac{|z_{\\text{top}}-1|}{0.5}\\right)."}</Equation>
<Prose>Here <M>{"z_{\\text{top}}=0.149+3.71^2/19.62=0.85"}</M> m, so <M>{"R=0.70"}</M>. The exact motion gives 0.80 m and 0.60. The simulator is 5 cm off after a twentieth of a second. Sections 3 and 4 explain why.</Prose>
<Prose>The third choice, after the forces and the small moves, is what the agent gets to see. Many environments send a picture. A picture is computed <em>from</em> the state: place each object, find which pixels it covers, colour them. It adds no physics and it can lose information.</Prose>
<StateFigure />
<Prose>One ball rises, the other falls, and the pictures are equal in every pixel. An agent that needs the speed must combine several pictures; <a href={rl('partial-observability-belief-states-recurrent-policies') + '#6-remember-the-last-few'}>Partial Observability, Belief States & Recurrent Policies</a> takes that up. Our agent sees the three numbers. They do not include the time left before the 10-second limit; <Contracts at="#5-when-the-clock-belongs-to-the-task" /> discusses when that matters.</Prose>
<Prose>So a simulator is a chain of choices: a model of the world, a rule for moving it forward, and a rule for what the agent sees and when it may act. We take them in turn.</Prose>

<H2>{"2. Small steps against a known answer"}</H2>
<Prose>Take the paddle away and let the ball fall. After <M>{"t"}</M> seconds it has fallen exactly <M>{"gt^2/2"}</M>. A program does not know that. It knows the speed now and the acceleration now, and takes steps of <M>{"h"}</M> seconds. There are two natural orders:</Prose>
<ul>
<li><strong>Move first:</strong> <M>{"z\\leftarrow z+hu"}</M>, then <M>{"u\\leftarrow u-hg"}</M>. The ball moves with its old speed. This is <em>forward Euler</em>.</li>
<li><strong>Speed first:</strong> <M>{"u\\leftarrow u-hg"}</M>, then <M>{"z\\leftarrow z+hu"}</M>. The ball moves with its new speed. This is called <em>semi-implicit</em> or symplectic Euler.</li>
</ul>
<OrdersFigure />
<Prose>In free fall we can say exactly how wrong they are. After <M>{"n=t/h"}</M> steps, moving first has added the speeds <M>{"0,\\,gh,\\,\\dots,\\,(n-1)gh"}</M>, speed first <M>{"gh,\\,\\dots,\\,ngh"}</M>. So the falls are</Prose>
<Equation label="Fall under the two orders">{"gh^2\\,\\frac{n(n\\mp1)}{2}=\\frac{gt^2}{2}\\mp\\frac{g\\,h\\,t}{2}."}</Equation>
<Prose>Moving first ends too high by <M>{"ght/2"}</M> and speed first too low by the same amount. Halve <M>{"h"}</M> and the error halves; that is what “first order” means. The program checks the formula, and adds a rule that looks at the forces four times per step, <em>Runge–Kutta</em>. <a href={odes}>Ordinary Differential Equations</a> explains how it is built. A falling ball follows a parabola, and for a parabola it is exact.</Prose>
<Program file="free_fall.py" />
<Output file="free_fall.py" />
<Prose>The program gives errors equal to the formula in every printed digit. This is the habit to take away: <strong>first run the simulator where you know the answer</strong>. If the measured error had been twice the formula, the program would do something other than we think.</Prose>
<FlowCheck prompt="A ball falls for 0.6 s. Which step keeps the error of either order below 1 mm?"><Prose><M>{"9.81\\times h\\times0.6/2<0.001"}</M> gives <M>{"h<0.34"}</M> ms: about 1,800 steps for a fall that takes one line of algebra. Small steps are the price of a program that does not know the answer.</Prose></FlowCheck>

<H2>{"3. Contact: a few milliseconds decide the bounce"}</H2>
<Prose>Falling is easy because the force never changes. At the paddle it changes from nothing to dozens of times the ball’s weight, and back, within milliseconds. The simplest way to compute it is to let the ball sink in a little and push it out with a spring and a damper:</Prose>
<Equation label="Contact force as a spring and damper">{"\\text{push}=\\max\\bigl(0,\\ k\\,(y-z)-c\\,(u-\\dot y)\\bigr)\\quad\\text{while } z<y."}</Equation>
<Prose><M>{"\\dot y"}</M> is the paddle’s speed, so <M>{"u-\\dot y"}</M> is how fast the two move apart. The ball has mass 1, so the push is also an acceleration. The stiffness <M>{"k"}</M> decides how long the contact lasts. A spring swings through half a period in <M>{"\\pi/\\omega"}</M> seconds with <M>{"\\omega=\\sqrt k"}</M>, so for a <strong>contact time</strong> of 20 ms we set <M>{"k=(\\pi/0.02)^2=24{,}674"}</M>. The damping <M>{"c"}</M> decides the loss. We want the ball to keep the share <M>{"e=0.8"}</M> of its speed, which is <M>{"e^2=0.64"}</M> of its energy. The <M>{"\\max"}</M> says that a paddle can push but not pull.</Prose>
<ContactFigure />
<Prose>The white curve took a step of 0.02 ms. With 5 ms, four dots must stand for the whole contact, and its beginning and end fall somewhere between two of them. How the bounce ends now depends on luck: where in a step the ball happens to touch.</Prose>
<Prose><strong>So where did the energy come from?</strong> The opening used the order “move first”. During a contact the ball hangs on a spring, and <a href={dynamics}>Dynamical Systems Theory & Chaos</a> shows what forward Euler does to a spring: every step multiplies the energy by <M>{"1+\\omega^2h^2"}</M>, never by 1. A contact holds about <M>{"\\pi/(\\omega h)"}</M> steps. Together,</Prose>
<Equation label="Energy factor of one contact">{"(1+\\omega^2h^2)^{\\pi/(\\omega h)}\\ \\approx\\ e^{\\pi\\omega h}\\quad\\text{(here } e=2.718\\ldots\\text{)}."}</Equation>
<Prose>With <M>{"\\omega=157"}</M> per second and <M>{"h=1"}</M> ms this is 1.64: the rule adds 64% in every contact, while the damper takes 36% away. <M>{"1.64\\times0.64=1.05"}</M>, and the ball climbs. No agent, no mistake in typing, only a first-order rule on a stiff spring.</Prose>
<BouncesFigure />
<Prose><strong>Deeper: the largest harmless step.</strong> The ball gains height when <M>{"e^2\\exp(\\pi\\omega h)>1"}</M>, that is, when <M>{"h>-2\\ln e/(\\pi\\omega)"}</M>, with <M>{"e"}</M> the share of speed. For our contact this is 0.90 ms. The estimate leaves out gravity and the damper’s effect on the timing, yet the program finds the change between 0.8 ms (a bounce returns 0.957 of the height) and 0.9 ms (1.003).</Prose>
<Prose>Speed first does not pump energy in this way. For it, and even for Runge–Kutta, the trouble is the touch itself.</Prose>
<SpreadFigure />
<Prose>Runge–Kutta is exact in flight and very good on a smooth spring. But the force has a corner where the ball meets the paddle, and that corner falls somewhere inside a step. With <M>{"h=5"}</M> ms the returned share runs from 0.57 to 0.86 for speed first and from 0.61 to 0.71 for Runge–Kutta, which also computes the forces four times as often. Neighbouring drop heights give different answers. An agent that bounces the ball sees this as noise that no real ball makes.</Prose>
<Program file="bounce.py" />
<Output file="bounce.py" />
<Prose>Table 3 of the output holds one more warning. On this spring, speed first is <em>stable</em> below <M>{"2/\\omega=12.7"}</M> ms: its numbers do not run off to infinity. At 10 ms it is stable and useless, returning anything from 0.22 to 2.82 of the height. “It does not explode” is not a test.</Prose>
<Prose><strong>How small must the step be?</strong> Start with the opening’s setting, 1 ms and “move first”. Make the step small enough for a bounce you would trust. Then change the rule and see how much larger the step may be, and move the drop height a little to check that the answer holds.</Prose>
<DropLab />
<Prose>The step is set by the shortest thing that matters, here the contact, and not by the fall. Ten steps inside a contact are a beginning; for a ball that returns within a few percent we needed about twenty.</Prose>

<H2>{"4. Three ways to handle contact"}</H2>
<Prose>Twenty steps in every contact is expensive if a contact lasts one millisecond, as between hard objects. There are other ways.</Prose>
<WaysFigure />
<Prose><strong>Spring and damper.</strong> Easy to write, works for any motion. The step must resolve the contact, and a resting ball sinks in by <M>{"g/k"}</M>, here 0.40 mm.</Prose>
<Prose><strong>The exact moment.</strong> Between touches the ball follows a parabola, so solve a quadratic equation for the time of the next touch, jump there, reverse the speed, go on. No step at all, no error. This is the reference in our programs. It is possible because the paddle’s speed is constant during a control step. Two things make it hard in general. A ball that comes to rest bounces infinitely often in a finite time, <M>{"2v/(g(1-e))"}</M> after a bounce with speed <M>{"v"}</M>, so the program must know how to stop counting. And a hundred objects have hundreds of events to put in order.</Prose>
<Prose><strong>Correct the speed once per step.</strong> Take a step of any size. If the ball would end up inside the paddle, replace its speed by the bounced one, without asking when in the step it touched. Now 10 ms steps work, since no spring has to be followed. The price is an error of first order: our version returns the ball to 0.698 of its height at 10 ms, 0.669 at 5 ms and 0.654 at 2.5 ms, instead of 0.640. That number belongs to our version. The idea, contact as a condition on speeds at the end of the step, is common in robotics engines.</Prose>
<Prose><strong>What does a softer contact buy, and what does it cost?</strong> Set the step to 1 ms and make the contact longer. Watch the height that comes back, and the depth.</Prose>
<SoftLab />
<Prose>A softer contact permits a larger step, so it is tempting. But it is a different world. Could we make the step smaller until the soft ball behaves like the exact one? No: a smaller step brings us closer to the <em>soft</em> model. We let one fixed policy play in both worlds from 100 starting heights, with 100 physics steps in every contact, and measured how far <M>{"z_{\\text{top}}"}</M> stays from 1 m.</Prose>
<Program file="soft_and_hard.py" />
<Output file="soft_and_hard.py" />
<Prose>In the exact world this policy misses by 0.2 cm. With a 20 ms contact it misses by 7.5 cm. We tested three possible causes.</Prose>
<ul>
<li><strong>The loss was not what we asked for.</strong> The textbook formula for <M>{"c"}</M> assumes a spring that may also pull and no gravity. Our paddle only pushes, and the ball kept 0.647 of its energy instead of 0.64. After we tuned <M>{"c"}</M> by measuring a slow-motion bounce, the miss fell to 4.2 cm. <Id>paddle_ball.py</Id> uses the tuned value everywhere, and so did all sections above.</li>
<li><strong>A contact has a duration.</strong> A new action can arrive while the ball is still being pushed. If the old action is held until the ball has left, the miss falls to 0.7 cm. In the hard world a bounce takes no time, so this cannot happen.</li>
<li><strong>Gravity during the contact.</strong> Switching it off did not bring the ball closer.</li>
</ul>
<Prose>We did not trace the remaining 0.7 cm. Note also that the miss does not shrink steadily with the contact time: 0.6 cm at 5 ms, 1.3 cm at 2 ms. Holding the action brings both to 0.2 cm. All these numbers belong to our 100 starts; 60 others gave 3.5, 0.9 and 2.0 cm for the tuned contacts of 20, 5 and 2 ms.</Prose>
<Prose><strong>Deeper: softness on purpose.</strong> MuJoCo, a widely used engine, computes contacts as a soft constraint. Instead of <M>{"k"}</M> and <M>{"c"}</M> you give a time constant and a damping ratio, by default 0.02 s and 1, and a number <M>{"d"}</M> between 0 and 1 that says how strictly the constraint holds. Its manual gives the depth at rest for a constant <M>{"d"}</M>; for a ball under gravity with <M>{"d=0.9"}</M> it is <M>{"9.81\\times(1-0.9)\\times0.02^2\\times1^2=0.39"}</M> mm. The manual asks for a time constant of at least two physics steps. Is the softness a fault? The manual argues that real things are soft too. A comparison of contact models by Le Lidec and colleagues calls the added softness a numerical device without physical purpose. Both are worth reading, and they agree on what the engine computes.</Prose>
<FlowCheck prompt="You halve the physics step of a soft simulator and nothing changes. Is it now right?"><Prose>You have shown that the step is small enough for that model. Whether the model fits the world is another question. Halving again cannot answer it; only a comparison with a known or measured bounce can.</Prose></FlowCheck>

<H2>{"5. Many contacts at once, and friction — deeper"}</H2>
<Prose>One ball has one contact. In a pile of boxes, the force under each box depends on the force above it and the other way round. No contact can be solved alone. Engines go round instead: solve contact 1 as if the others were right, then contact 2, and so on, and repeat. One round is a <strong>sweep</strong>.</Prose>
<StackFigure />
<Prose>A sweep carries the news of a weight only slowly down the pile, because each box splits the error with its neighbour. For five boxes, ten sweeps give 69% of the force the floor should carry; for ten boxes 35%, for twenty 18%. If the floor pushes too little, the pile sinks into it. To bring every force within 1% takes 7 sweeps for 2 boxes, 47 for 5, 192 for 10 and 776 for 20. Twice the height needs about four times the sweeps, and each sweep visits twice as many contacts: about eight times the work.</Prose>
<Prose>Engines have a cheap remedy. A pile hardly changes between two physics steps, so start from the last step’s forces. With 10 sweeps per step, a pile of ten then reaches 93% after ten steps and 99% after twenty. When the pile is hit, the old forces are wrong again.</Prose>
<StackLab />
<Prose>Compare 1 box with 12, and the first step with the tenth. A solver with a fixed number of sweeps is cheap and predictable, and quietly wrong for tall piles. Other solvers exist: MuJoCo’s default is a Newton method.</Prose>
<Prose><strong>Friction</strong> has a corner of its own. A box on the floor resists with any force up to a limit, <M>{"\\mu_f"}</M> times the force between the surfaces, and while it slides the friction sits at the limit. Some programs replace the jump by a smooth curve.</Prose>
<FrictionFigure />
<Prose>The smooth law gives no force at speed zero. A box on a slope must therefore move to be held. Ours should rest on a slope of 0.2 rad, and creeps down at 56, 5.6 or 0.56 mm/s, according to how sharp the curve is. A sharper curve creeps less and needs a smaller step: it is the stiff spring again. For a robot hand, creep means a cup that slowly slips out. <a href={robot('contact-mechanics-force-control-grasp-stability')}>Contact Mechanics, Force Control & Grasp Stability</a> (planned) goes on from here.</Prose>
<Program file="stack_and_slide.py" />
<Output file="stack_and_slide.py" />

<H2>{"6. Three clocks"}</H2>
<Prose>A simulator keeps three times apart, and people mix them up. The <strong>physics step</strong> <M>{"h"}</M> is chosen for the physics. The <strong>control interval</strong> <M>{"\\Delta_t"}</M> is how long an action is held. The <strong>time limit</strong> is how long an episode may last. With <M>{"m"}</M> physics steps per action,</Prose>
<Equation label="Control interval">{"\\Delta_t=m\\,h."}</Equation>
<ClocksFigure />
<Prose>Gymnasium’s HalfCheetah, a running figure in MuJoCo, takes 5 physics steps of 10 ms per action. Its CartPole takes a single step of 20 ms, and the order is “move first” by default. (The letter <M>{"h"}</M> is a time here, in seconds. It is not the number of steps left, for which other lessons use it.)</Prose>
<Prose><strong>Changing <M>{"h"}</M> should change nothing.</strong> If results move when you halve it, it was too large. <strong>Changing <M>{"\\Delta_t"}</M> changes the task.</strong> The agent reacts sooner or later, and everything that is counted per action means something else in seconds. The discount <M>{"\\gamma"}</M> is the best-known case: a reward that comes <M>{"k"}</M> steps later is multiplied by <M>{"\\gamma^k"}</M>, so far rewards count less. With <M>{"\\gamma=0.99"}</M> the agent looks about <M>{"1/(1-\\gamma)=100"}</M> actions ahead: 5 s at 50 ms, 1.25 s at 12.5 ms. To fade equally per second, use</Prose>
<Equation label="Discount for a new control interval">{"\\gamma_{\\text{new}}=\\gamma^{\\,\\Delta_t^{\\text{new}}/\\Delta_t},\\qquad 0.99^{\\,12.5/50}=0.9975."}</Equation>
<Prose>A reward paid at every step also adds up to more when there are more steps.</Prose>
<Prose><strong>Act less often, or compute more finely?</strong> Predict first what each of the two controls will do to the ball. The policy stays the same.</Prose>
<ClockLab />
<Prose>The lab plays from one start, and with a soft contact the score jumps about from start to start. So we repeated it with 100 starts.</Prose>
<Table caption="Mean reward of the same policy, 100 starts" headings={['Physics', '12.5 ms', '50 ms', '200 ms', '400 ms']} rows={[
  ['Exact', '0.985', '0.983', '0.976', '0.969'],
  ['Soft contact, 2.5 ms steps', '0.456', '0.772', '0.887', '0.939'],
  ['Soft contact, 0.5 ms steps', '0.403', '0.894', '0.911', '0.975'],
  ['The same, old action held during the contact', '0.957', '0.959', '0.945', '0.975'],
]} />
<Prose>With exact physics the interval hardly matters. With a soft contact the policy fails at short intervals, and a finer step does not cure that: at 12.5 ms both step sizes score below 0.5. The cause is one we met in section 4. The contact lasts about 20 ms, so a new action arrives while the ball is still being pushed. If the old action is held until the ball has left, the score at 12.5 ms rises from 0.40 to 0.96. An exact contact takes no time, so no action can arrive during it.</Prose>
<Program file="two_checks.py" />
<Output file="two_checks.py" />
<Prose>Is acting more often better, then? We tuned the policy again for each interval in the exact world, 20 times with different random numbers.</Prose>
<Program file="clocks.py" />
<Output file="clocks.py" />
<Prose>From 12.5 to 200 ms the scores agree within about 0.01: 200 ms scores 0.002 below 50 ms, with an interval from 0.011 below to 0.005 above. At 400 ms the score drops from 0.96 to 0.85, averaged over 400 starting heights. That does not mean the task cannot be done with 25 actions: the fixed policy of the lab scores 0.97 there. Among 300 random settings, no repetition found one that good. So in this world 50 actions in ten seconds cost at most about 0.01 against 200. This is one easy task and one simple policy. A learning algorithm can even suffer from very short intervals: Tallec and colleagues report it for methods that estimate the value of single actions, because one short action changes almost nothing.</Prose>

<H2>{"7. What tuning does with a faulty simulator"}</H2>
<Prose>Now an agent meets the faults. To keep the cause visible we train no network. Our policy has three numbers, and we <em>tune</em> them: try 300 random settings and keep the best. If the ball will land within <M>{"p_3"}</M> seconds, the policy chooses</Prose>
<Equation label="The tuned policy when the ball is about to land">{"a=p_1+p_2\\,(1-z_{\\text{top}})"}</Equation>
<Prose>and otherwise <M>{"a=-1"}</M>, to get ready for the next hit. In words: hit the ball with a fixed speed, a little harder if it flies too low. We tuned this policy in eight simulators of the same world, 20 times each. Every simulator got the same settings and the same starting heights. Then all winners played 400 new episodes in the <em>exact</em> world. A trial with three repetitions came first and fixed the method; its random numbers are not used here. Later we corrected the damping, as section 4 tells, and ran all 20 repetitions with the corrected value. We also changed the summary after seeing these results, from the median to the interquartile mean, explained again below. With medians the conclusions are the same, except that the smallest loss, 0.005 for the 2 ms correction, then has an interval that reaches zero.</Prose>
<TunedFigure />
<Program file="tuned_in_simulation.py" />
<Output file="tuned_in_simulation.py" />
<Prose>The white mark is the <em>interquartile mean</em> of <Contracts at="#9-the-middle-half-an-interval-and-what-it-covers" />, called “middle mean” in the figure and the output: the five lowest and five highest of 20 repetitions are left out and the rest averaged. The brackets in the output give a 95% interval for the change, found by drawing the 20 repetitions again and again. Read the figure from the top.</Prose>
<ul>
<li><strong>An accurate simulator costs little.</strong> With the speed corrected every 2 ms the policy loses 0.006 against tuning in the exact world. With 10 ms steps it loses 0.071.</li>
<li><strong>A soft contact costs something even with small steps.</strong> At 1 ms it loses 0.054, and one of the 20 repetitions falls to 0.61. At 5 ms it loses 0.066, and the two intervals overlap widely: these runs cannot say whether the larger step adds anything.</li>
<li><strong>A step that is stable but too large teaches almost nothing.</strong> At 10 ms, 15 of 20 policies end no better than random actions.</li>
<li><strong>The simulator from the opening teaches the agent to stand still.</strong> In all 20 repetitions the best setting moves the paddle less than 2 mm in 10 s. The ball stays up on free energy and earns 0.46 per step. In the exact world the same policy earns 0.042, as much as a paddle that is held down. Random actions earn 0.25.</li>
<li><strong>The same rule at 5 ms gives the tuning nothing to go by.</strong> Here the energy grows so fast that the ball flies away. Of 1,500 random settings that we checked, none earns more than 0.033 in this simulator, so standing still does not stand out. The chosen policies score 0.316 in the exact world. That beats the 0.042 of the 1 ms version, but the average random setting scores more, 0.42, and 9 of 20 repetitions end no better than random actions.</li>
</ul>
<Prose>The tuning did the same job every time: it found the best of 300 random settings, on 16 starts, for the world it was given.</Prose>
<Prose>Do not compare the column “own score” between simulators. While the ball is pressed into a soft paddle its speed passes through zero, so <M>{"z_{\\text{top}}"}</M> is low and the reward drops, whatever the policy does. Each simulator marks with its own ruler. Only the exact world marks all of them alike.</Prose>
<Prose>Our three numbers can only use a fault that lies near them. A network with thousands of numbers may find faults that this policy cannot express. There are old examples. Lehman and colleagues collected them from the researchers involved: simulated swimmers that had evolved to twitch in a way that drew free energy from a simple Euler rule, and soft robots that evolved a shape which made the program choose a larger, less accurate time step. The search was doing its job. It optimised the program, and the program was not the world.</Prose>
<Prose>So a high score says that the policy suits this simulator. Three cheap habits help. Replay the finished policy with half the physics step. Replay it with another contact model. And look at a video of it, or at its energy, before believing the number. The same thing happens when the simulator was learned from data: in <a href={rl('model-based-rl-dreamer-muzero-world-models') + '#6-the-plan-looks-for-the-mistake'}>Model-Based RL (Dreamer, MuZero, World Models)</a> the plan looks for the model’s mistakes.</Prose>

<H2>{"8. Write it, then try to break it"}</H2>
<Prose>Here is the whole environment. The first part holds the three contact treatments; the class <Id>PaddleBall</Id> at the end is the part that an agent sees. Read <Id>step</Id> beside the drawing of section 1.</Prose>
<Program file="paddle_ball.py" />
<Prose>Four decisions in it are easy to forget. The seed goes in through <Id>reset</Id>, so that a run can be repeated. An action that is too large is cut, and the documentation says so; an action that is not a number is refused, because otherwise the state silently becomes “not a number” too. After the time limit <Id>step</Id> refuses to go on. And <Id>PaddleBallBatch</Id> keeps the last state of a finished episode, which a learner needs. <Contracts at="#6-a-batch-that-restarts-itself" /> explains why.</Prose>
<Prose>How do you test a program whose right answer you do not know? Look for places where you do know something.</Prose>
<Table caption="Six sources of a known answer" headings={['Source', 'Here', 'A fault it catches']} rows={[
  ['A step done by hand', 'two physics steps on paper', 'wrong sign, wrong order'],
  ['A formula for a special case', 'free fall, and the size of its error', 'another rule than intended'],
  ['A quantity that may not grow', 'no bounce returns more height than it got', 'energy from nowhere'],
  ['A limit', 'errors shrink as h shrinks', 'an error that is not due to the step'],
  ['Two ways to the same result', 'the batch against 500 single balls; one long jump against two short ones', 'balls that influence each other; a wrong reference'],
  ['The agreement itself', 'same seed, same run; ends after exactly 200 steps; refuses nonsense', 'hidden randomness; an off-by-one limit'],
]} />
<Program file="test_paddle_ball.py" />
<Output file="test_paddle_ball.py" />
<Prose>The last lines answer the question of the opening. A single test, five bounces and “no bounce gains height”, fails for our first simulator. We would have noticed on the first day.</Prose>
<Prose>One caution about seeds: the same seed repeats a run on the same machine with the same library and number type. On a graphics card, or in 32-bit numbers, the last digits differ, and contact turns small differences into large ones.</Prose>
<Prose>If other people are to use your world, put it behind a library’s interface. This wrapper follows Gymnasium’s documentation. Gymnasium is not installed on our machine, so we <strong>did not run it</strong>; its <Id>check_env</Id> is the first thing to run when you do. <a href={robot('gymnasium-api-reinforcement-learning-environments')}>Gymnasium API & Reinforcement Learning Environments</a> (planned) is about that interface.</Prose>
<Program file="gymnasium_route.py" />

<H2>{"9. Steps per second"}</H2>
<Prose>A learner may need millions of control steps. <strong>Throughput</strong> is the number of control steps per second, added over all environments that run side by side. Always say how many those are. We timed the same physics, 25 steps of 2 ms per action, in four forms on one laptop.</Prose>
<SpeedFigure />
<Program file="throughput.py" />
<Output file="throughput.py" />
<RemoteCodeBlock source={files + 'throughput.py.card.stdout.txt'} filename="throughput.py --card, output" language="output" />
<Prose>Each point is the median of seven timings, and the thin lines show the slowest and fastest. Our machine was shared with other programs, so read factors of ten from the figure and not percentages. Five things are clear enough to use.</Prose>
<ul>
<li><strong>A batch of one is a bad idea.</strong> With one ball, plain Python makes about 31,000 control steps per second and NumPy 1,000. A physics step is a dozen array operations, and each has a fixed cost that does not depend on the size of the array.</li>
<li><strong>A large batch shares that cost.</strong> NumPy overtakes plain Python somewhere around 16 to 64 balls and reaches about 4 million steps per second with 65,536. With eight times as many it falls back to about 1 million, and there even the fastest timing is below the slowest one at 65,536. More environments do not always mean more speed.</li>
<li><strong>A compiler removes most of it.</strong> JAX turns the 25 physics steps into one compiled function (<a href={lesson('jax', 'core-frameworks', '#5-compile-the-calculation-not-your-hidden-python-history')}>JAX, section 5</a>). It makes 26 million steps per second at 4,096 balls, using between one and two processor cores.</li>
<li><strong>A graphics card needs a crowd.</strong> With one ball it manages 25 steps per second. With a million it makes 31 million, about as fast as the best JAX result; the ranges overlap, and the card was timed in a separate run. PyTorch sent it one small operation at a time; we did not measure a compiled version.</li>
<li><strong>Physics is not everything.</strong> Our network with two layers of 64 units, computed for 4,096 balls, was slower than the whole environment even when we compare its fastest timing with the environment’s slowest. Then a faster simulator helps little.</li>
</ul>
<Prose>A fast version must still be right. The program’s last line lets NumPy and JAX play the same second with 256 balls in 32-bit numbers; they differ by a hundredth of a millimetre.</Prose>
<Prose>What about pictures? Ours is two rectangles, and its cost was lost in the noise. Real rendering is another matter. The agent then receives 4,096 numbers per step instead of three, all of which must be computed, moved and read by a network. Ask for pictures only if the agent needs them.</Prose>

<H2>{"10. Choosing one"}</H2>
<Prose>Most of the time somebody has already written your world. The families differ in what they compute, and that should decide, not fame. The table repeats what each project’s own pages said on 24 December 2026.</Prose>
<Table caption="Families of simulators, by what they compute" headings={['Family', 'What it computes', 'Good to know', 'Status']} rows={[
  ['Small written equations: Gymnasium’s classic control', 'a few equations per task', 'CartPole: steps of 0.02 s, limit of 500 steps, a hand-written batch version', 'maintained'],
  ['Emulated console: Arcade Learning Environment (Atari)', 'the console’s own program, so there is no physics error of ours', 'sees 210 × 160 pixels or 128 bytes of memory; version 5 repeats each action for 4 frames and, with chance 0.25, the previous action', 'maintained'],
  ['Generated levels: Procgen', '16 games with a new level per seed', '64 × 64 pixels, 15 actions; made to test on levels not seen in training', 'maintenance only; Python 3.7 to 3.10'],
  ['Rigid bodies in contact, on the processor: MuJoCo', 'jointed bodies; contact as a soft, convex problem', 'default step 2 ms, default order “speed first”; its manual recommends another integrator, implicitfast', 'version 4.2.0, 16 December 2026'],
  ['The same, thousands at once: MJX, MuJoCo Warp, Newton, Isaac Lab', 'similar physics on a graphics card', 'MJX’s manual: one scene can be about ten times slower than on the processor; the gain needs thousands', 'maintained'],
  ['Compiled small worlds: gymnax', 'classic control and small games in JAX', 'whole episodes can be compiled together', 'version 1.1.0'],
  ['Several agents: PettingZoo', 'an interface for agents that act in turn or at once, and games for it', 'some families of games have moved to projects of their own', 'maintained'],
  ['Do not start with', 'Isaac Gym; Brax', 'their pages point to Isaac Lab, and to MuJoCo Playground and MuJoCo Warp', 'no longer supported; no longer maintained'],
]} />
<Prose>We give no speed table across products. Their published numbers use different scenes, machines and ways of counting.</Prose>
<Prose>Libraries also differ in what a batch does when one of its episodes ends: start again at once, start again at the next step, or wait for you. Look this up before you store the data; <Contracts at="#6-a-batch-that-restarts-itself" /> shows what goes wrong.</Prose>
<Prose>Six questions lead to a choice.</Prose>
<ol>
<li><strong>What must be true?</strong> Name the effect your decision depends on: a grip that holds, a queue that fills, a rule of a game. Everything else may be crude.</li>
<li><strong>What does the agent see?</strong> Numbers, or pictures that must be computed and paid for?</li>
<li><strong>How many steps do you need,</strong> and which machine will make them?</li>
<li><strong>Where do you know the answer?</strong> If you cannot name one test like those in section 8, you will not notice a fault.</li>
<li><strong>Is it alive, and may you use it?</strong> Look at the last release, the licence and the Python versions.</li>
<li><strong>Is anything there at all?</strong> If the world is small and nothing fits, write it: ours is one file. If it has joints, meshes and many contacts, do not.</li>
</ol>
<Prose>Then write down what is left out. For paddle ball: air, spin, sideways motion, a paddle that needs time to reach its speed, delays between seeing and acting, and errors of measurement. The list is short here. For a robot it is long, and it is the most useful page of the project. <a href={robot('mujoco-isaac-sim-isaac-lab')}>MuJoCo, Isaac Sim & Isaac Lab</a> (planned) works with real engines.</Prose>

<H2>{"11. What agreement says, and what it does not"}</H2>
<Prose>We called one version “exact”. Exact means: it solves <em>our equations</em> without error. A real ball on a real paddle does something else again. Two questions must stay apart.</Prose>
<ul>
<li><strong>Do we solve the equations right?</strong> This can be settled at a desk: smaller steps, known answers, conserved quantities. This lesson was about it.</li>
<li><strong>Are they the right equations?</strong> Only measurements of the real thing can tell. <SimToReal at="#4-fit-the-simulator-to-recordings" /> begins there.</li>
</ul>
<Prose>The order matters. As long as the first question is open, a failure in the real world can have two causes, and you cannot tell them apart.</Prose>

<section className="lesson-practice" data-lesson-practice=""><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. One step by hand — core"}</H3>
<Prose>The ball is at 0.5 m and rises at 1.2 m/s; the paddle is at 0.1 m. The agent sends −1.5. The control interval is 50 ms with two physics steps. (a) Where is the paddle afterwards? (b) Compute the ball’s height and speed under both orders. (c) Compute the exact height without a program, and say what you notice about the two results.</Prose>
<details><summary>Hint</summary><Prose>What does the environment do with an action below −1? Each physics step changes the speed by <M>{"9.81\\times0.025=0.24525"}</M> m/s.</Prose></details>
<details><summary>Solution</summary><Prose>(a) −1.5 is cut to −1, so the paddle moves down 5 cm to 0.05 m. (b) The speeds are 1.2, 0.95475 and 0.7095 m/s in both orders. Speed first: <M>{"0.5+0.025\\,(0.95475+0.7095)=0.5416"}</M> m. Move first: <M>{"0.5+0.025\\,(1.2+0.95475)=0.5539"}</M> m. (c) <M>{"0.5+1.2\\times0.05-9.81\\times0.05^2/2=0.5477"}</M> m. The exact height is the average of the two, since their errors are equal and opposite. That is special to a constant force.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Which step may I use? — core"}</H3>
<Prose>A harder ball touches for 7 ms and should keep 90% of its speed. A colleague offers four settings: A, move first with 0.25 ms; B, speed first with 5 ms; C, speed first with 4 ms; D, speed first with 0.1 ms. For each, say without running it whether it explodes, gains energy, is stable but unfit, or is fit for use. Which number decides each time?</Prose>
<details><summary>Hint</summary><Prose>Compute <M>{"\\omega=\\pi/0.007"}</M> first. Three numbers of section 3 depend on it.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"\\omega=449"}</M> per second. A: the factor is <M>{"\\exp(\\pi\\times449\\times0.00025)=1.42"}</M>, times <M>{"0.9^2=0.81"}</M> gives 1.15. It gains 15% per bounce; the limit would be 0.15 ms. The 28 steps per contact do not help, because the rule itself adds energy. B: above <M>{"2/\\omega=4.46"}</M> ms, so it is unstable; a single short contact may still end, but with a wild speed. C: just below the limit, less than two steps per contact: stable and unfit. D: 70 steps per contact and no pumping: fit. When we ran them over 101 drop heights, the returned shares were 1.15 to 1.17 for A, 0.06 to 17 for B, 0.15 to 5.3 for C and 0.81 to 0.81 for D (wanted 0.81).</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Read three logs — core"}</H3>
<Prose>Three simulators drop a ball from 1.2 m on a still paddle. The bounce should return 0.64 of the height. Each has one fault. Name it, say which entries prove it, and give the change that repairs it.</Prose>
<Table caption="Logs of three faulty simulators" headings={['Entry', 'P', 'Q', 'R']} rows={[
  ['height + u²/2g in flight at 0.1, 0.3, 0.45 s (m)', '1.197, 1.190, 1.185', '1.2005, 1.2015, 1.2022', '1.200, 1.199, 1.199'],
  ['heights after bounces 1 to 5 (m)', '1.23, 1.01, 1.12, 0.60, 0.64', '1.54, 1.88, 2.30, 2.96, 3.62', '0.77, 0.49, 0.30, 0.19, 0.11'],
  ['deepest point (mm)', '−29', '−43', '−181'],
  ['height after 9 s (mm)', 'still bouncing', 'still bouncing', '−14.3, at rest'],
]} />
<details><summary>Hint</summary><Prose>First ask which logs have the right heights. Then use the sign of the slow change in flight, and <M>{"g/k"}</M> at rest.</Prose></details>
<details><summary>Solution</summary><Prose><strong>P: the step is too large for the contact.</strong> In flight the height falls a little, as with “speed first”, so the order is not to blame. The bounces go up and down without pattern: each touch falls elsewhere in a step. (It ran at 7 ms with a 15 ms contact.) Use a smaller step. <strong>Q: the order “move first”.</strong> The energy rises already in flight, and every bounce adds more, by a similar factor. Change the order; a smaller step only slows the growth. <strong>R: the contact is far too soft.</strong> The bounces are right, so step and damping are fine. But the ball sinks 18 cm, and at rest <M>{"g/k=14.3"}</M> mm gives <M>{"k=686"}</M> and a contact time of <M>{"\\pi/\\sqrt{686}=0.12"}</M> s, more than two control intervals. A stiffer spring is needed, and with it a smaller step. A test on heights alone would have passed R.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. “I only changed one number” — core"}</H3>
<Prose>A colleague changes the control interval of paddle ball from 50 to 25 ms. They read section 6, so they also correct the discount and pay half the reward per step. Nothing else in the code or in the training script changes. The script trains for 1 million steps, gives the agent the last 4 pictures, and explores by adding fresh random noise to every action. Find everything that now means something else, with numbers.</Prose>
<details><summary>Hint</summary><Prose>Search for every number that is counted in control steps. One of them is in <Id>paddle_ball.py</Id>. For the noise, think of how far the paddle wanders in one second.</Prose></details>
<details><summary>Solution</summary><Prose><strong>The episode.</strong> <Id>LIMIT = 200</Id> counts steps, so an episode lasts 5 s instead of 10. Slow faults have half the time to show, and returns cover half the time, so they are not comparable with the old ones. Set it to 400. <strong>The training.</strong> 1 million steps are now 25,000 s of play instead of 50,000. <strong>The memory.</strong> Four pictures span three intervals: 75 ms instead of 150, so differences between them are half as large. <strong>The exploration.</strong> Independent noise partly cancels. In one second the paddle’s random displacement grows like <M>{"\\Delta_t\\sqrt{1/\\Delta_t}=\\sqrt{\\Delta_t}"}</M>, so it wanders 0.71 times as far. Hold each noise value for two steps to keep the old behaviour. <strong>The policy too:</strong> any delay of one step is now half as long, which can help. A schedule such as “explore less after 100,000 steps” would shift as well. This is why papers should state times in seconds.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A room with air and a ceiling — deeper, code"}</H3>
<Prose>Add two things to <Id>PaddleBall</Id>: air drag, which takes <M>{"0.3\\,u|u|"}</M> from the acceleration, and a ceiling at 1.1 m that returns the same share of speed as the paddle. Write the tests first. For the drag there is a known answer: from rest, the ball falls <M>{"\\ln\\cosh(t\\sqrt{0.3\\,g})/0.3"}</M> metres in <M>{"t"}</M> seconds. Your ball, dropped from 5 m without a paddle in reach, should be at 2.528 m after 0.8 s, up to the error of your step. How should that error change with <M>{"h"}</M>? And which test protects the old behaviour?</Prose>
<details><summary>Hint</summary><Prose>The ceiling is the paddle’s spring upside down, with speed zero. With both additions switched off, the new class must give the old numbers.</Prose></details>
<details><summary>Solution</summary><Program file="drag_and_ceiling.py" /><Output file="drag_and_ceiling.py" /><Prose>The error halves with the step, as a first-order rule should. The ceiling returns 0.807 of the speed, not 0.800: gravity now pulls the ball out of the contact instead of into it, and the damping was tuned for the paddle. Whether that matters is question 1 of section 10. The third test is the cheap one that people leave out.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Two claims of speed — deeper"}</H3>
<Prose>Project A reports “1.2 million frames per second” with 1,024 games and 4 frames per action, without drawing. Project B reports “250,000 steps per second” with 64 games, 64 × 64 pictures included. (a) Compare them as far as you can. What is missing? (b) You use B, and your learner needs 8 microseconds per control step. The learner and the games take turns. How fast is training? (c) A new release makes B’s games ten times faster. What do you gain, and what is the most any release could give you?</Prose>
<details><summary>Hint</summary><Prose>Turn every speed into microseconds per control step. Times add; speeds do not.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A makes <M>{"1.2\\text{M}/4=300{,}000"}</M> control steps per second. That is near B’s 250,000, but A draws nothing, has 16 times as many games side by side, and may have used another machine and another game. No ranking follows. Ask for the hardware, the number of games, the drawing and what counts as a step. (b) The games take 4 µs per step, so 12 µs in all: 83,000 steps per second. (c) 8.4 µs, or 119,000 per second: 1.43 times faster, not ten. With games that cost nothing it would be 125,000, a factor of 1.5. From here on, the learner is the slow part.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Three projects — deeper"}</H3>
<Prose>For each project, say what must be true in the simulator, name a family or decide to write one, and give one test with a known answer. (a) A shop decides every evening how much bread to bake; demand records exist for two years. (b) A gripper should learn to turn a screwdriver in its fingers. (c) A student asks whether an agent that sees only pictures can play levels it has never met.</Prose>
<details><summary>Hint</summary><Prose>In which project is there no physics at all? In which does everything hang on section 5?</Prose></details>
<details><summary>Solution</summary><Prose>Several answers are good; yours should name the effect and the test. (a) What must be true is the demand: its weekly rhythm, its spread, and that unsold demand is not in the records. There is no physics, so write it: a few lines of bookkeeping, easy to batch. Test: with constant demand the best number to bake is known, and stock never becomes negative. (b) Friction and contact between several fingers and a turning object, for minutes. A rigid-body engine with many scenes at once, from the MuJoCo or Isaac Lab families. Tests: a held object must not creep, a pressed one must not sink more than you allow, and both must hold with half the step. Even then the real fingers have the last word. (c) That training and test levels really differ, and that everything else stays equal. Generated levels as in Procgen fit; its age means an old Python, so check that first. Test: the same level seed gives the same level twice, and the two sets of seeds share none.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://underactuated.mit.edu/multibody.html">Tedrake, Underactuated Robotics, appendix on multi-body dynamics</a>. The three treatments of contact, for bodies with joints.</li>
<li><a href="https://arxiv.org/abs/2304.06372">Le Lidec and colleagues, Contact Models in Robotics: a Comparative Analysis</a>. What each engine relaxes, and how the solvers behave.</li>
<li><a href="https://mujoco.readthedocs.io/en/stable/computation/index.html">MuJoCo documentation, Computation</a>. A complete engine described by its authors, with reasons.</li>
<li><a href="https://arxiv.org/abs/1803.03453">Lehman and colleagues, The Surprising Creativity of Digital Evolution</a>. More stories of searches that found the fault first.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<Prose>All pages were read on 24 December 2026.</Prose>
<ul><li>MuJoCo documentation, linked above, with <a href="https://mujoco.readthedocs.io/en/stable/modeling.html">Modeling</a> (soft constraints, depth at rest, the two-step advice), the <a href="https://mujoco.readthedocs.io/en/stable/XMLreference.html">XML reference</a> (default step, integrator and solver), the <a href="https://mujoco.readthedocs.io/en/stable/changelog.html">changelog</a> (version 4.2.0) and <a href="https://mujoco.readthedocs.io/en/stable/mjx.html">MJX</a> (single scene against many).</li>
<li>Gymnasium: <a href="https://github.com/Farama-Foundation/Gymnasium/blob/main/gymnasium/envs/classic_control/cartpole.py">cartpole.py</a> and the page on <a href="https://gymnasium.farama.org/environments/mujoco/half_cheetah/">HalfCheetah</a>, for steps and limits; <a href="https://gymnasium.farama.org/introduction/create_custom_env/">creating an environment</a>, for the wrapper.</li>
<li><a href="https://farama.org/Vector-Autoreset-Mode">Farama Foundation, 20 February 2025</a>: three ways in which a batch starts a new episode.</li>
<li>Le Lidec and colleagues (2023), linked above: contact laws, solvers, and the remark on softness.</li>
<li><a href="https://arxiv.org/abs/1901.09732">Tallec, Blier and Ollivier (2019), Making Deep Q-learning Methods Robust to Time Discretization</a>: short control intervals (abstract).</li>
<li>Lehman and colleagues (2018), linked above: the swimmers and the soft robots, told by the researchers themselves.</li>
<li><a href="https://ale.farama.org/environments/">Arcade Learning Environment</a>, <a href="https://github.com/openai/procgen">Procgen</a>, <a href="https://pettingzoo.farama.org/">PettingZoo</a>, <a href="https://github.com/RobertTLange/gymnax">gymnax</a>, <a href="https://github.com/google/brax">Brax</a>, <a href="https://github.com/google-deepmind/mujoco_warp">MuJoCo Warp</a>, <a href="https://github.com/newton-physics/newton">Newton</a>, <a href="https://isaac-sim.github.io/IsaacLab/main/index.html">Isaac Lab</a> and <a href="https://developer.nvidia.com/isaac-gym">Isaac Gym</a>: the statements in the table.</li>
<li><a href="/learn-code/sim-envs/data-provenance.md">About the numbers</a> and <a href="/learn-code/sim-envs/README.md">how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: a simulator advances a model in small steps, and each choice leaves a trace in what an agent learns. The step is set by the shortest event that matters, usually a contact. A smaller step brings you to the model, not to the world. Physics step, control interval and time limit are three clocks. A batch buys speed when it is large, and only a known answer tells you that the fast version is still right.</Prose>
<Prose>You have the essentials if you can, without the page: trace one control step; predict the error of a falling ball; choose a step from a contact time and say why “stable” is not enough; explain where the opening’s energy came from; convert a discount; name three tests for a world you have never seen; and list what a simulator leaves out. Then take a simulator you already use, find its physics step and its control interval, halve the first, and see whether your result moves.</Prose>
<Prose>From here, <a href={rl('dqn-rainbow-extensions')}>DQN & Rainbow Extensions</a> and <a href={rl('policy-gradient-methods-reinforce-a2c')}>Policy Gradient Methods (REINFORCE, A2C)</a> train networks in such worlds. <a href={rl('a3c-impala-scalable-distributed-rl')}>A3C, IMPALA & Scalable Distributed RL</a> spreads them over many machines. <SimToReal /> asks what survives outside. To make your own world faster, see <a href={lesson('jax', 'core-frameworks')}>JAX</a> and <a href={lesson('gpu-accelerated-computing', 'core-frameworks')}>GPU-Accelerated Computing</a>.</Prose></section>
</div> };
