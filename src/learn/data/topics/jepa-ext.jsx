import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AccountFigure, KeptFigure, LoopFigure, MachineFigure, PoolFigure, ResultsFigure } from '../../components/lesson-labs/jepa-ext/JextFigures.jsx';
import { DraughtLab, KeepLab } from '../../components/lesson-labs/jepa-ext/JextLabs.jsx';
import { Table } from '../../components/lesson-labs/jepa-ext/JextShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/jepa-ext/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const A = ({ to, children }) => <a href={`/learn/topic/${to}`}>{children}</a>;
const JEPA = 'joint-embedding-predictive-architectures-jepa', VIDEO = 'self-supervised-learning-for-video-videomae-v-jepa-2',
  MBRL = 'model-based-rl-dreamer-muzero-world-models', DECOR = 'barlow-twins-vicreg-redundancy-reduction-methods',
  RULER = 'ssl-augmentations-invariance-representation-evaluation', GENVIDEO = 'video-generation-architectures-training',
  RLREP = 'representation-learning-for-rl-curl-drq-data-augmentation', AUDIO = 'ssl-for-audio-speech-wav2vec-2-0-hubert-audiomae',
  CLIP = 'clip-language-supervised-visual-learning', VLM = 'vision-language-models-clip-siglip-blip-2',
  THEORY = 'theoretical-foundations-of-ssl-lejepa-information-theory', EBM = 'energy-based-models-ebms', SELF = 'self-distillation-byol-dino-dinov2',
  MAE = 'masked-autoencoders-mae-beit-data2vec', SIM = 'simulation-environments', MDP = 'mdps-bellman-equations-dynamic-programming',
  MPC = 'model-predictive-control-cem-latent-planning', WM = 'world-models-predictive-learning', VLA = 'vision-language-action-models-robot-foundation-models';

export default { title: 'V-JEPA Extensions & Cross-Modal JEPA', readTime: '~50 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="jext-lesson lesson-flow neural-lesson neural-lesson-neutral">

<Prose>At the end of the pier stands a claw machine. A coin buys twenty seconds. The joystick drives a trolley along a rail; the claw hangs under it on a cord, and swings; when the time is up the claw drops wherever it happens to be. The hall is draughty. Jun has watched four hundred plays through the glass and written each moment down as two numbers: where the trolley stands, and how brightly the lamp over the cabinet glows. Those numbers are wonderfully regular: from two moments and the push on the joystick, Jun can forecast the next almost without error. So Jun plans with them: of sixty-four ways to push, keep the one whose last forecast moment looks most like a photograph of the claw hanging still above the bear. The trolley stops close above the bear. The claw, still swinging, comes down beside it. And when Jun compares the plan with what the notebook says happened, they agree as well as a full notebook’s would. What was wrong with the notebook, and how could Jun have known?</Prose>

<MachineFigure />

<LessonIntro prerequisites={<>a description as the target of a forecast, the forecaster that is <em>told where</em>, energy as a cost for a pair and the guards against collapse, as in <A to={JEPA}>Joint Embedding Predictive Architectures (JEPA)</A>; a frozen video encoder, as in <A to={VIDEO}>Self-Supervised Learning for Video (VideoMAE, V-JEPA 2)</A>; and a search over imagined lists of actions with re-planning after each step, as in <A to={MBRL}>Model-Based RL (Dreamer, MuZero, World Models)</A>.</>}>A planner that works only with descriptions never has to draw a picture. Find out what a description must keep for a plan made in it to work in the world, and why the description cannot tell you itself when it does not.</LessonIntro>

<Prose>Two things first, so that nothing here is oversold. <strong>This page does two things.</strong> Sections 1 to 6 work one mechanism on a toy machine with a straight-line learner that we built and measured. Sections 7 to 9 read what the makers of the published systems report; the part on sound and text is a reading guide, one table, with nothing of ours measured.</Prose>

<Prose>And in our machine plain rivals win. Two numbers a person reads off the machine (trolley place and claw place) plan to within <strong>0.03</strong> of the true simulator (median miss 0.194 against 0.179 in the draught), the twelve raw readings plan as well as those two numbers (0.193), and a reflex with four tuned dials is level with them (0.208, within 0.03). No learned description beats them. The description that the training objective likes best misses by <strong>0.777</strong>. And a local search from a random start sometimes ends at a <em>worse</em> description by the training loss, one that keeps the claw, and that one plans at 0.231: here the description with the worse loss is the better one for the task. Keep these numbers in mind.</Prose>

<Prose opening="route">For a first pass read sections 1 to 6, 8 and 11, with practices 1 to 4. Section 11 answers Jun’s question in one sentence. Section 10 is marked “Deeper”; nothing on the short route depends on it.</Prose>

<H2>{"1. A plan made of descriptions"}</H2>

<Prose>The machine is invented and small, so that everything about it can be worked out. Its state is four numbers: the trolley’s place and speed, and the claw’s <em>offset</em> from the trolley and the offset’s speed. The claw hangs at trolley plus offset. One step with a push between −1 and +1:</Prose>

<Equation>{String.raw`\begin{aligned} \text{acc} &= -0.3\,\text{speed} + 0.25\,\text{push} \\ \text{speed}' &= \text{speed} + \text{acc} \\ \text{trolley}' &= \text{trolley} + \text{speed}' \\ \text{sway}' &= 0.85\,\text{sway} - 0.25\,\text{offset} - \text{acc} + \text{gust} \\ \text{offset}' &= \text{offset} + \text{sway}' \end{aligned}`}</Equation>

<Prose>Here <em>sway</em> is short for the offset’s speed.</Prose>

<Prose>A <em>gust</em> is a normal number with spread 0.08 in the draughty hall and 0 in the calm one; that is the only difference between the two halls. A play lasts 20 steps, starts with the trolley at rest somewhere between 7 and 17, and gives a goal at least 3 away. The <em>miss</em> is the distance of the claw from the goal at the drop; a grab is a miss under 0.75, a threshold set before any run.</Prose>

<Prose>The machine does not show its state. It shows twelve light cells: four see the lamp, four look along the rail and four at the claw, and each cell of a band brightens or dims in a straight line as the thing it watches moves. Fresh grain of 0.0005 sits on every cell. Those twelve numbers are the <em>raw readings</em>, what a picture is for a camera. A <em>description</em>, in the JEPA lesson’s word, is a few numbers computed from the readings: here <M>{String.raw`\text{code}_t = f(o_t)`}</M>, where <M>{String.raw`o_t`}</M> is the twelve readings and <M>{String.raw`f`}</M> the encoder. The code is computed, not drawn at random. Its size is <M>{String.raw`k`}</M>.</Prose>

<Prose>The forecaster is given the last two descriptions and the push, and forecasts the next description. In the JEPA lesson it was <em>told where</em> the hidden block was; here it is <strong>told what was done</strong>. That one changed input is what turns a self-supervised description into something to plan with. A hand trace with the two numbers a person would choose, trolley place and claw place, from rest at 9 with pushes of +1: after one step the trolley is at 9.25 and the claw still at 9.0; after two, 9.675 and 9.1. A push does not move the claw in the same step at all; one step later it moves it by 0.1 a unit of push.</Prose>

<Prose>The <em>exact floor</em> is the miss no rule can avoid: a push moves the claw only from the next step on, so the gusts of the last two steps cannot be answered; they move the claw at the drop by factors 1 and 1.6, so the floor is 0.08 × √(1 + 1.6²) = 0.151. It holds even for a joystick without bound; ours is bounded.</Prose>

<H2>{"2. From a forecast to a plan"}</H2>

<Prose>Feed the forecaster its own forecasts and it gives an <em>imagined piece</em>: the descriptions of every remaining step under a list of pushes. The goal is given as a picture: the twelve readings of the claw hanging still above the toy, taken at another moment, with the lamp as it happened to be then. The <strong>energy</strong> of a list of pushes is the squared distance between the forecast description at the drop and the goal picture’s description. It is the JEPA lesson’s energy, a cost for a pair, and the pair is now a plan and a goal.</Prose>

<LoopFigure />

<Prose>The search is the one <A to={MBRL}>Model-Based RL (Dreamer, MuZero, World Models)</A> teaches: 64 random lists of pushes, the 8 lowest in energy guide the next 64, three rounds, then the first push of the best list is done and everything is planned again at the next step. Every arm on this page uses exactly this search with the same random numbers. The work per play: 64 tries × 3 rounds × (20 + 19 + … + 1) steps = 40,320 imagined steps, each of <M>{String.raw`k`}</M> numbers.</Prose>

<FlowCheck prompt="The forecaster sees the push at every imagined step. Which of the four state numbers can a push change in the very step it is given, and which only one step later?">The trolley’s speed and place change at once (the push enters the acceleration). The claw’s place does not: it is trolley plus offset, and the push enters the offset’s speed with the opposite sign, so the two cancel in that step. One step later the claw moves by 0.1 a unit of push.</FlowCheck>

<H2>{"3. Two things a description must do"}</H2>

<Prose>Which numbers should the description hold? Two conditions decide it, and each can hold without the other.</Prose>

<Prose><strong>Closed:</strong> the next description follows from the last two descriptions and the push, for every play. “Trolley only” is closed in this sense, because its speed can be had from two moments. Closure shows in the error <em>many steps ahead</em>; a small error one step ahead does not show it, as a row below makes plain. <strong>Enough for the task:</strong> the task’s cost is a function of the description. Here the cost is the claw’s distance from the goal, so a description is enough exactly when the claw’s place can be computed from it.</Prose>

<div className="neural-statement"><Prose><strong>Statement.</strong> Assume (a) no chance in the world and an exact forecaster; (b) the task’s cost is a function of the description; and (c) the planner’s energy <em>is</em> that cost of the forecast end, <em>or</em> the goal’s description can be reached exactly. Then under (a) and (b) the forecast cost of every plan equals its true cost: by closure the forecast description at the drop is the description of the true state at the drop, and the cost is read from it. So with that cost as energy, any search returns the same plan in the description as in the world. If the energy is instead the distance to a goal’s description and some plan reaches energy 0, that plan is a best plan, because the goal state is itself a state of miss 0 and every state the description cannot tell from it has the same cost when the description is enough. Without (c), “enough” promises only that energy 0 would be a grab, not that the lowest energy is the smallest miss.</Prose></div>

<Prose>Condition (c) is visible in our runs. The hand-made numbers with the cost read on the claw miss by a median of 0.175 in the draught; the same numbers with the energy as distance to the goal’s two numbers miss by 0.194. The second energy is another cost, so it chooses other plans.</Prose>

<Prose>Now try every choice of numbers a person could read from the cells. Each kept number is divided by its spread in recorded play, so each counts alike in the distance (the guard of section 4 does the same to a learned description), and the forecaster is fitted on the same 400 recorded plays. The lab shows one recorded play and the averages over 100 plays of seed 9101; its plays are not those of the tables in section 5, which is why its numbers differ a little from theirs.</Prose>

<KeepLab />

<Prose>Two rows to keep. <strong>Trolley only</strong> is closed (unexplained ten steps ahead 0.00008) and not enough: it parks the trolley and lets the claw swing, and misses by 0.577 in the draught and 0.482 in the calm hall. <strong>Claw only</strong> is enough and not closed: its error one step ahead is small (0.00113 in the draught, 0.00050 in the calm hall; the average alone leaves 1), and ten steps ahead it leaves 0.41 unexplained, and its plans miss by 1.948 and 1.744. A small one-step error sits beside a forecast that is useless further on; that is why closure is judged many steps ahead. Jun’s notebook, trolley and lamp, is closed and not enough.</Prose>

<Prose>The same distinction, from the other side, is in <A to={MBRL}>Model-Based RL (Dreamer, MuZero, World Models)</A>: there a learned model may draw wrong pictures and still give right values. That section asked which <em>errors</em> matter; this one asks which <em>omissions</em> do.</Prose>

<H2>{"4. What training by self-forecast rewards"}</H2>

<Prose>A person can pick trolley and claw. Who picks when nobody can write the list? Train the encoder by self-forecast, as the JEPA lessons do, with the push given to the forecaster. Our learner is small and straight-line, and it is ours, not any published system. The readings are centred and whitened: turned so that every direction carries spread 1, and directions that hold only grain are dropped. Three directions remain, one each for the trolley, the claw and the lamp. A description of size <M>{String.raw`k`}</M> is the whitened readings times a matrix with <M>{String.raw`k`}</M> orthonormal columns, so its numbers have spread 1 and are uncorrelated, exactly. That is the guard of <A to={DECOR}>Barlow Twins &amp; VICReg (Redundancy Reduction Methods)</A>, enforced exactly instead of by a penalty. A straight-line forecaster maps (code<sub>t</sub>, code<sub>t−1</sub>, push) to code<sub>t+1</sub>, fitted by least squares; the <strong>loss</strong> is the share of the next description that it leaves unexplained, averaged over the <M>{String.raw`k`}</M> numbers.</Prose>

<Prose>“Say nothing” would be closed and is removed by the guard. Every other closed description passes. Which one does the loss prefer?</Prose>

<div className="neural-statement"><Prose><strong>What the loss keeps.</strong> Straight-line encoder with orthonormal columns on whitened readings, straight-line forecaster given the last two descriptions and the push, loss as above. For a set of directions that is closed, the loss is the average of those directions’ <em>unforeseeable shares</em>: what is left of each when everything is given, taken against the same spread as the loss. So among closed sets of a given size the loss is lowest for the set whose members are easiest to forecast, and the direction with the highest unforeseeable share is the first to go. Conditions: a straight-line world, encoder and forecaster; the kept set closed; an exact guard.</Prose></div>

<Prose>The reason, in four lines. Let the best forecast of the whitened readings from everything leave a residual with covariance <M>{String.raw`\mathrm{Res}`}</M>, and let <M>{String.raw`C`}</M> be the covariance of the rows that are scored. For a closed description <M>{String.raw`yQ`}</M> the forecaster needs nothing outside it, so its residual is <M>{String.raw`Q^\top \mathrm{Res}\, Q`}</M>, and with each output divided by its spread the loss is</Prose>

<Equation>{String.raw`\text{loss}(Q) \;=\; \frac{1}{k}\sum_{j=1}^{k} \frac{(Q^\top \mathrm{Res}\,Q)_{jj}}{(Q^\top C\,Q)_{jj}},`}</Equation>

<Prose>which over the closed directions is the mean of the kept directions’ shares, the generalised eigenvalues of <M>{String.raw`\mathrm{Res}`}</M> against <M>{String.raw`C`}</M>. On all twenty final runs the loss found by search lay within <strong>0.09%</strong> of this prediction.</Prose>

<Table caption="Unforeseeable share of each direction, final seeds 9101 to 9110, lamp placed between (what is left when the last two readings and the push are given; the average alone leaves 1)" headings={['Direction', 'Calm hall', 'Draughty hall']} rows={[
  ['trolley', '0.00001', '0.00002'],
  ['claw', '0.00085 to 0.00098', '0.0111 to 0.0119'],
  ['lamp', '0.0025 to 0.0030', '0.0025 to 0.0030'],
]} />

<Prose>The draught adds motion that cannot be forecast to exactly one direction, the claw’s offset, and raises its share about twelvefold, past the lamp’s. So in the draught the objective’s best two-number description should drop the claw, and in the calm hall the lamp. That is what the exhaustive search finds: <strong>trolley and lamp in 10 of 10 draughty seeds</strong> (claw readout median 0.0099, below 0.1 in all ten) and <strong>trolley and claw in 10 of 10 calm seeds</strong> (claw readout 0.9998). The readout is the share of the claw’s offset that a straight-line reader recovers from the description on held-out plays.</Prose>

<H3>{"Three things we built in, said plainly"}</H3>

<Prose>(i) The machine and the learner are straight-line, so that the best description can be found exactly: with three directions, a two-number description is fixed by the one direction it drops, and every such direction can be tried. (ii) <strong>We placed the lamp’s wander.</strong> What is dropped first is whatever has the highest unforeseeable share, and that order was set by hand. Placed below the calm claw’s share, the lamp goes in both halls; placed above the draughty claw’s, the claw is kept in both. Both controls were run on the ten final seeds in the draught: with the lamp above, the claw was kept in 10 of 10; with the lamp below, in 0 of 10. (iii) Nothing the claw does reaches the trolley or the lamp in this machine, which is why the description without the claw forecasts itself cleanly. A real crane’s load pulls its trolley; section 6 adds such a pull.</Prose>

<KeptFigure />

<Prose className="jext-caption-note">Bars are medians over seeds. The calm hall’s “below” and “above” panels come from the four tuning seeds, run before any final seed; every other panel is from the ten final seeds.</Prose>

<H3>{"The objective’s best, and where a search from a random start ends"}</H3>

<Prose>These are two different questions and the page never uses one word for both. The <em>objective’s best</em> description, found by trying every dropped direction, changes with the hall. A <strong>local search from a random start</strong>, the way an encoder is usually trained, ends at one of two descriptions in either hall: out of 20 starts per seed it ended without the claw in <strong>82 of 200</strong> starts in the draught and <strong>68 of 200</strong> in the calm hall. The paired difference of the shares is +0.070 [+0.028, +0.112] (the mean over the ten seeds of the paired difference, with its 95% t interval in brackets, mean ± 2.262 × spread / √10; “settled” means the interval leaves out 0), so the draught moves a local search a little, and settled; it moves the objective’s best from none to all. Whichever description the search ends at, nothing in its own numbers says which: the losses of the two endings differ (0.0013 to 0.0015 for trolley and lamp against 0.0056 to 0.0060 for trolley and claw in the draught), and the lower one is the blind one.</Prose>

<Prose>Two more rows. The objective’s best <strong>single number</strong> is the trolley in both halls. And an encoder chosen <strong>without the push</strong>, with the forecaster fitted with the push only afterwards on the frozen encoder, drops the claw even in the calm hall (10 of 10) and misses by 0.801 there; that is the order in which V-JEPA 2 and its action stage are trained, in a far larger and different form.</Prose>

<FlowCheck prompt="The lamp’s unforeseeable share is 0.0025 to 0.0030 in both halls. Which share would the claw need in the draught for the objective’s best two-number description to keep it there?">Any share below the lamp’s. The objective drops the direction with the highest share among the three, so the claw is kept as soon as it is easier to forecast than the lamp. The “above” placement does exactly this by raising the lamp past the claw’s 0.011 to 0.012.</FlowCheck>

<H2>{"5. The same search for everyone"}</H2>

<Prose>Now plan with every candidate on the same 200 plays per seed, with the same starts, goals, gusts, grain and search. The column “is given” says what each arm knows beyond the recorded play.</Prose>

<Table caption="Root mean square miss, median over ten final seeds (smallest and largest in brackets); search 64 tries × 3 rounds, 8 kept, re-planned every step" headings={['Arm', 'Is given', 'Draughty hall', 'Calm hall']} rows={[
  ['exact floor (any rule, joystick without bound)', '—', '0.1509', '0'],
  ['true simulator', 'the state and the equations', '0.179 (0.166, 0.187)', '0.000'],
  ['hand-made pair, cost on the claw', 'that the claw counts', '0.175 (0.161, 0.191)', '0.020 (0.019, 0.022)'],
  ['hand-made pair, distance to the goal’s two numbers', 'nothing more', '0.194 (0.185, 0.206)', '0.018 (0.016, 0.019)'],
  ['raw readings, as they are', 'nothing', '0.193 (0.185, 0.205)', '0.018 (0.017, 0.020)'],
  ['raw readings, each cell scaled to spread 1', 'nothing', '0.208 (0.191, 0.227)', 'not run'],
  ['tuned reflex, four dials', 'the goal’s place and 300 plays scored on the real machine', '0.208 (0.194, 0.221)', '0.012 (0.011, 0.013)'],
  ['push-towards reflex (gain 0.2)', 'the goal’s place', '0.365 (0.353, 0.373)', '0.215 (0.207, 0.219)'],
  ['objective’s best, size 1 (the trolley)', 'nothing', '0.552 (0.479, 0.577)', '0.467 (0.435, 0.508)'],
  ['objective’s best, size 2', 'nothing', '0.777 (0.664, 1.445)', '0.028 (0.025, 0.031)'],
  ['local search’s other ending, size 2', 'nothing', '0.231 (0.216, 0.244)', '0.940 (0.623, 1.915)'],
  ['size 2, encoder chosen without the push', 'nothing', '0.936 (0.651, 1.494)', '0.801 (0.448, 1.244)'],
  ['all whitened directions, nothing chosen', 'nothing', '0.255 (0.228, 0.550)', '0.140 (0.051, 0.513)'],
  ['the same, distance in the cells’ units', 'nothing', '0.195 (0.186, 0.205)', '0.018 (0.017, 0.019)'],
  ['joystick untouched', '—', '5.398', '5.398'],
]} />

<ResultsFigure />

<Prose><strong>The objective’s best is blind in the draught, and it costs.</strong> Its miss minus the hand-made pair’s, seed by seed: median +0.581, mean +0.678 [+0.496, +0.860], above +0.20 on every seed. It is also behind the gentlest reflex, which only pushes towards the goal, on every seed (by a median of 0.423). <strong>The hall decides:</strong> the same difference in the calm hall is +0.0097 [+0.0083, +0.0111], and draught minus calm is +0.668 [+0.487, +0.849]. Only with this, the blindness of the objective’s best in the draught and the two placements of the lamp is “the hardest to forecast goes first” written here as the reason.</Prose>

<Prose><strong>The plain rivals win.</strong> The hand-made pair is 0.018 [+0.015, +0.021] behind the true simulator in the draught (with the cost read on the claw it is level, +0.0006 [−0.0033, +0.0045]); the raw readings are level with the hand-made pair (−0.0006 [−0.0023, +0.0011], within ±0.03); the tuned reflex is 0.013 [+0.010, +0.016] behind the pair, within ±0.03, so level, and 0.031 [+0.026, +0.036] behind the true simulator. In the calm hall the tuned reflex is slightly <em>ahead</em> of the hand-made pair (−0.0059 [−0.0065, −0.0052]). The reflex is given something no planner has: 300 plays scored on the real machine with goals. The true simulator stands 0.028 above the floor (median); the floor is for a joystick without bound and ours has one, and a search with 256 tries and 5 rounds moved it by −0.0005, −0.0024 and +0.0007 on three seeds, so the gap is not the search.</Prose>

<Prose><strong>The worse loss is the better description.</strong> In the draught the local search’s other ending keeps trolley and claw. Its training loss is about four times higher, and its plans miss by 0.231, 0.036 [+0.030, +0.041] behind the hand-made pair and 0.642 [+0.461, +0.823] ahead of the objective’s best.</Prose>

<Prose><strong>All three directions</strong> hold the same information as the raw readings and plan worse (+0.127 [+0.043, +0.211] behind them), with a wide spread over seeds. The cause is the guard’s ruler: after whitening, a unit of the lamp counts as much in the goal distance as a unit of the trolley. With the distance taken back in the cells’ own units the same description is level with the raw readings (+0.0013 [−0.0008, +0.0034]).</Prose>

<H3>{"Why size 2 is worse than size 1 in the draught"}</H3>

<Prose>The blind two-number description holds everything the trolley alone holds, plus the lamp, and plans worse: +0.324 [+0.148, +0.499]. The lamp itself cannot be pushed, so by the arithmetic of the distance it should add the same to every plan. That is true of the world and not of the <strong>fitted forecaster</strong>: least squares gives the lamp small terms on the trolley’s last two places with opposite signs, that is on its speed (sizes between 0.007 and 0.095 over the ten seeds), and on the push (at most 0.009). The goal picture’s lamp is far from the present lamp, so these tiny terms, multiplied by a large distance, decide among the many plans that park the trolley equally well. The test: cut the lamp’s row free of the other number and the push. The cut lowers the miss by 0.322 [+0.142, +0.502], and the cut description is then level with the trolley alone (+0.0019 [−0.0166, +0.0204]). Two other repairs narrow the gap without closing it: the distance in the cells’ units (+0.036 [+0.010, +0.062] behind size 1) and a goal photographed with the lamp as at the drop (+0.115 [+0.065, +0.164]). So the condition “the push cannot change it” is a condition on the forecaster the planner uses, not on the world.</Prose>

<H2>{"6. How you would know"}</H2>

<Prose>The blind plan failed. Did anything inside the description say so? Put four measurements side by side for the blind description and for all three directions.</Prose>

<Table caption="Draughty hall, final seeds 9101 to 9110, medians; promised and seen afterwards are means over the 200 plays of a seed, beyond the lamp’s part of the distance" headings={['Measurement', 'Objective’s best, size 2 (blind)', 'All whitened directions']} rows={[
  ['own forecast error, one step ahead (average alone: 1)', '0.00141', '0.00489'],
  ['own forecast error, ten steps ahead', '0.0108', '0.0528'],
  ['last re-planning’s promise minus distance seen afterwards', '−0.0068', '−0.0194'],
  ['first plan’s promise minus distance seen afterwards', '−0.049', '−0.058'],
  ['claw’s offset readable from the description (share; the untrained reader’s share was not measured)', '0.0099', '0.9998'],
  ['miss measured on the real claw', '0.777', '0.255'],
]} />

<Prose><strong>The description’s own numbers look better for the blind one.</strong> It forecasts itself better, which is arithmetic: the mean of the two lowest of three shares is never above the mean of all three, so this is not a finding. Its account is no worse than the full description’s: what its last plan promised and what it sees afterwards differ by −0.0068, against −0.0194 for all three directions. That is in fact a little closer: the paired difference is +0.013 [+0.012, +0.015] under the last promise and +0.011 [+0.007, +0.015] under the first plan’s promise, settled both times. We had written beforehand that this difference would hold 0; it does not, so that line failed. The difference is small beside the gap within a single play, about 0.10 for both. And the last promise looks only one step ahead, which is a weak check; the first plan’s promise is off by about 0.05 for both descriptions alike. In the calm hall, where size 2 keeps the claw, the line failed too under the first plan’s promise (+0.045 [+0.020, +0.069]).</Prose>

<AccountFigure />

<Prose><strong>Only measurements from outside the description tell them apart:</strong> the miss on the real claw, the readout of the claw from the description, and the same search with the true machine, the hand-made pair, the raw readings and a reflex. A description cannot report what it leaves out. Compare the promised and received of <A to={MBRL}>Model-Based RL (Dreamer, MuZero, World Models)</A>: there the model was wrong about what it described; here it is right about everything it describes.</Prose>

<Prose><strong>A pull-back.</strong> Let the hanging claw pull the trolley back by a strength times the offset. On final seeds 9101 to 9103 the objective’s best two numbers still keep trolley and lamp at every strength (claw readout at most 0.0214). The trolley alone, unexplained ten steps ahead: 0.00008 to 0.00012 without the pull, 0.0017 to 0.0023 at strength 0.05, and 0.015 to 0.021 at strength 0.2; one step ahead only 0.00002 to 0.00012. So a pull-back shows in the description’s own forecasts many steps ahead and hardly one step ahead, and the objective drops the claw all the same.</Prose>

<Prose><strong>What the machine shows, and what it does not.</strong> It shows that training by self-forecast with a guard <em>can</em> prefer a description without the task’s quantity, by which arithmetic, and that the description’s own numbers need not reveal it. It shows nothing about what V-JEPA 2-AC or DINO-WM keep or drop. There the encoder is large, not straight-line, pretrained on other data by another objective and frozen; only the forecaster sees actions; and the number of outputs is far above the number of things in the scene, so size is not what binds.</Prose>

<DraughtLab />

<Prose className="jext-caption-note">The lab reads saved runs. Planning was run only with the lamp placed between; the other placements were run for the encoder alone. A finer grid of draughts was planned for this lab and was cut to stay inside the computing budget.</Prose>

<H2>{"7. One description per place"}</H2>

<Prose>One description for the whole machine was enough here. For a picture of a real scene it is not, and the reason is simple arithmetic. A band of four cells answers to position with slopes −0.5, −0.2, +0.2, +0.5, which were chosen to add to nothing. So the mean over the band is exactly 0.5 wherever the trolley stands: a description made by averaging over places is closed (it never changes) and blind. Any weighting whose weighted sum of slopes is not zero keeps the place. A real pooled feature loses some of the place, not all of it, and the evidence for that is the makers’ own tables below.</Prose>

<PoolFigure />

<Prose>The published systems keep a description <em>per place</em>. V-JEPA 2-AC feeds its forecaster a 16 × 16 map of features per picture. DINO-WM forecasts the patch features of a frozen DINOv2 and compares one vector per picture against patches on its own tasks (success rate; its table 2):</Prose>

<Table caption="DINO-WM (arXiv 2411.04983v2), table 2: planning success rate with different frozen encoders, the paper’s own rivals" headings={['Encoder', 'Maze', 'Wall', 'Reach', 'PushT']} rows={[
  ['DINOv2 patch features', '0.98', '0.96', '0.92', '0.90'],
  ['DINOv2, one vector per picture (CLS)', '0.96', '0.58', '0.60', '0.44'],
  ['R3M', '0.94', '0.34', '0.40', '0.42'],
  ['ResNet', '0.98', '0.12', '0.06', '0.20'],
]} />

<Prose>The authors write that “patch-based representations better capture spatial information”. V-JEPA 2.1 reports that V-JEPA 2’s patch features are “noisy and show only fragmented local spatial structure”, offers the hypothesis that the loss being applied only to the hidden tokens is why, and adds a loss on the visible tokens. Planning with its encoder under the V-JEPA 2-AC recipe, its abstract and section 3.3 report a 20% improvement in grasping, and section 3.3 also a 10% improvement under another search setting (its table 6); we print both and explain neither.</Prose>

<H2>{"8. What the makers report for robots"}</H2>

<Prose>V-JEPA 2-AC freezes the video encoder and learns a new action-conditioned predictor, about 300 million parameters, on less than 62 hours of unlabelled robot video with no rewards or task labels. It plans exactly as section 2 does: the goal is a picture, the energy is the L1 distance between the imagined and the goal’s representation, the search is the cross-entropy method, and “only execute the first action on the robot before re-planning”. It was deployed zero-shot on Franka arms in two labs, neither in its training data. Its table 2 gives success out of 10 trials per lab; the average is over two labs, so 20 trials:</Prose>

<Table caption="V-JEPA 2 (arXiv 2506.09985v1), table 2: success rate, average of two labs (20 trials), image goals, zero-shot; Octo is the paper’s own rival row" headings={['Task', 'V-JEPA 2-AC', 'Octo']} rows={[
  ['reach', '100% (20 of 20)', '100% (20 of 20)'],
  ['grasp, cup', '65% (13 of 20)', '15% (3 of 20)'],
  ['grasp, box', '25% (5 of 20)', '0% (0 of 20)'],
  ['reach with object, cup', '75% (15 of 20)', '15% (3 of 20)'],
  ['reach with object, box', '75% (15 of 20)', '70% (14 of 20)'],
  ['pick-and-place, cup', '80% (16 of 20)', '15% (3 of 20)'],
  ['pick-and-place, box', '65% (13 of 20)', '10% (2 of 20)'],
]} />

<Prose>Twenty trials decide each cell, so a difference of two or three successes is within chance. Against Cosmos (table 3, lab 2 only, ten tasks a skill) the makers report 4 minutes a planning step for Cosmos with 80 samples and 16 seconds for V-JEPA 2-AC with 800, ten times the samples, on one RTX 4090. Their own stated limits: they “manually tried different camera positions before settling on one that worked well”; “autoregressive prediction suffers from error accumulation”; and the method “assumes that we have access to visual goals”. Pick-and-place used several goal pictures in turn.</Prose>

<Prose>DINO-WM plans by the cross-entropy method towards the goal picture’s patch features with no rewards, and states that it needs “offline datasets with sufficient state-action coverage” and “still relies on the availability of ground truth actions”. PLDM trains encoder and predictor together with variance, covariance, smoothness and inverse-dynamics terms, and its makers themselves write that “model-free RL benefits most from large amounts of high-quality data”.</Prose>

<Table caption="What the makers’ abstracts say (abstract only; no number is taken from them, and nothing about mechanism unless the text was read)" headings={['System', 'What the abstract says']} rows={[
  ['LeWorldModel (arXiv 2603.19312)', 'two loss terms, a next-embedding prediction loss and a regulariser enforcing Gaussian-distributed latent embeddings; plans faster than world models built on foundation models; competitive'],
  ['A study of such planners’ parts (arXiv 2512.24497)', 'reports a model that outperforms DINO-WM and V-JEPA 2-AC; it shares authors with the systems it ranks (Bardes and LeCun are authors of V-JEPA 2, LeCun of DINO-WM), and its ranking is not adopted here'],
]} />

<Prose>No independent replication of any of these robot results was found in what we read: they are the makers’ own reports.</Prose>

<H2>{"9. Other signals"}</H2>

<Prose>The same template serves other signals by changing three things: what is shown, what is asked for, and what the forecaster is given. Sound and text are taught elsewhere (<A to={AUDIO}>SSL for Audio &amp; Speech (wav2vec 2.0, HuBERT, AudioMAE)</A>, <A to={CLIP}>CLIP &amp; Language-Supervised Visual Learning</A>, <A to={VLM}>Vision-Language Models (CLIP, SigLIP, BLIP-2)</A>); this is a reading guide, and nothing in it is ours.</Prose>

<Table caption="The family. Rows marked “abstract” were read in the abstract only; cells it does not support say so" headings={['System', 'What is shown', 'What is asked for', 'What the forecaster is given', 'Read']} rows={[
  ['I-JEPA', 'parts of a picture', 'the description of a hidden block', 'where the block is', 'JEPA lesson'],
  ['V-JEPA', 'parts of a clip', 'the description of hidden tubes', 'where, through time', 'video lesson'],
  ['V-JEPA 2-AC', 'the present picture’s features', 'the next picture’s features', 'the action and the arm’s state', 'text'],
  ['A-JEPA', 'parts of a spectrogram', 'hidden blocks of it, masked in a time-frequency aware way', 'the abstract does not say', 'abstract'],
  ['Audio-JEPA', 'mel-spectrograms with random patches hidden', 'the abstract does not say', 'the abstract does not say', 'abstract'],
  ['VL-JEPA', 'a picture or clip and a text', 'continuous embeddings of the target texts', 'the abstract does not say', 'abstract'],
  ['LLM-JEPA', 'one view of a text (for example a description)', 'the embedding of another view (for example code)', 'the first view', 'text'],
]} />

<Prose>LLM-JEPA adds its loss to the usual next-token loss, and its ablation shows why the usual loss stays: “when gamma=0, the fine-tuned model produces only empty outputs.” Reread the two conditions on one row whose text was read. For V-JEPA 2-AC, closed means the next picture’s features follow from the present ones and the action; enough means the goal picture fixes what the task needs, the arm and the object, as far as the frozen encoder tells them apart. Neither is guaranteed by the training objective, as our machine showed for the second.</Prose>

<H2>{"10. Pictures or descriptions (Deeper)"}</H2>

<Prose>Why not plan in the pictures themselves? Two sharp blobs <M>{String.raw`e^{-(i-p)^2/2}`}</M> on a line of pixels, centres <M>{String.raw`s`}</M> apart, have squared pixel distance</Prose>

<Equation>{String.raw`d^2(s) \;=\; 2M\left(1 - e^{-s^2/4}\right),`}</Equation>

<Prose>with <M>{String.raw`M`}</M> the blob’s sum of squares. At <M>{String.raw`s = 5`}</M> it is 0.998 of its largest value and at <M>{String.raw`s = 10`}</M> it is 1.000 of it, while a description by place gives 25 and 100. Far from the goal the pixel energy is flat, and a search cannot tell a near miss from a far one.</Prose>

<Prose>We also ran the machine as a sharp picture instead of twelve cells: three bands of 24 pixels, each thing a bright blob, grain 0.01, the same equations, search and timer, the draughty hall, 100 plays on each of final seeds 9101 to 9103. After whitening 28 directions remain, so the dropped part can no longer be tried exhaustively; the learner used a local search from 4 random starts at each size, so these descriptions are not shown to be the objective’s best.</Prose>

<Table caption="Sharp-picture machine, draughty hall, root mean square miss on seeds 9101 / 9102 / 9103 (100 plays each)" headings={['Arm', 'Is given', 'Miss']} rows={[
  ['true simulator', 'the state and the equations', '0.191 / 0.179 / 0.170'],
  ['a person’s two numbers (centre of brightness)', 'nothing more', '0.219 / 0.213 / 0.204'],
  ['learned, size 2', 'nothing', '1.961 / 7.612 / 12.459'],
  ['learned, size 3', 'nothing', '4.943 / 5.140 / 3.801'],
  ['learned, size 4', 'nothing', '2.231 / 4.480 / 2.871'],
  ['straight line on the pixels', 'nothing', '4.044 / 4.435 / 3.244'],
  ['joystick untouched', '—', '5.332 / 5.608 / 5.407'],
]} />

<Prose>No learned size read the claw’s offset (readout below 0.03), and the straight line on the pixels missed by 3.2 to 4.4, against 5.3 to 5.6 for not touching the joystick. On pictures a straight-line learner finds no description that a straight-line forecaster can roll forward and plan with. That is why the main machine shows cells that answer in a straight line: there a perfect straight-line description exists, so <em>which</em> description is chosen is the only question. This control is the scope of everything in sections 4 to 6. <A to={GENVIDEO}>Video Generation Architectures &amp; Training</A> draws the next frames instead, and <A to={MBRL}>Model-Based RL (Dreamer, MuZero, World Models)</A> leaves “pictures or values” open.</Prose>

<H2>{"11. Use it"}</H2>

<Prose><strong>The answer to Jun.</strong> The notebook had no place for the claw, so it could not report the claw’s absence: its forecasts were good and its account was no worse than a full notebook’s, because everything it described it described well. Jun could have known only from outside the notebook: by counting grabs, by trying to read the claw from the two numbers, and by giving the same search the hand-made pair and the raw readings, which here plan within 0.03 of the true machine, and a tuned reflex, which is level with them (0.031 behind the true machine), while the notebook misses by about four times as much. And Jun could have compared it with a notebook that forecasts itself worse: the worse-loss description that keeps the claw planned at 0.231.</Prose>

<Prose>Checks before you trust a plan made in a learned description:</Prose>
<ul>
<li>Score success on the real task, outside the description, and print what no plan at all scores beside it.</li>
<li>Read the task’s quantity from the description with a straight-line reader, with the untrained encoder beside it.</li>
<li>Run the same search with a simulator if one exists, with numbers a person can write, with the raw readings, and with a tuned reflex. In our machine all of them did as well as or better than every learned description.</li>
<li>Judge closure many steps ahead, not one.</li>
<li>Ask which training loss the description won, and whether a worse-loss description plans better: here it did.</li>
<li>Check the distance you plan with: the guard’s ruler and a fitted forecaster’s tiny terms both changed plans here.</li>
</ul>

<Table caption="Which description to plan in" headings={['Situation', 'Plan in', 'Why']} rows={[
  ['the true rules are known', 'the true state', 'nothing to learn; it set the bar here (0.179)'],
  ['a few numbers a person can write cover the task', 'those numbers', 'within 0.03 of the true machine here (0.194)'],
  ['the raw readings are few and nearly straight-line', 'the raw readings', 'level with the hand-made pair here (0.193)'],
  ['the task is simple feedback', 'a tuned reflex', 'level with the hand-made pair here (0.208), but given scored plays'],
  ['a local search ended at a description with a higher loss', 'compare its plans too', 'here the worse-loss ending (trolley and claw) missed by 0.231 against 0.777 for the objective’s best, 0.036 behind the hand-made pair'],
  ['only pictures of real scenes', 'a learned description per place, checked from outside', 'the makers’ reports in section 8; nothing of ours'],
]} />

<H2>{"Run it yourself"}</H2>

<Prose>Everything needs only NumPy and SciPy and runs on one thread. <code>claw.py</code> is the machine, its twelve cells, the hand-made pair and the exact floor.</Prose>
<Program file="claw.py" />
<Prose><code>describe.py</code> whitens the readings, computes the loss from second moments, and holds the exhaustive search and the local search with <em>one</em> polish routine for both.</Prose>
<Program file="describe.py" />
<Prose><code>plan.py</code> is the one search used by every arm; <code>study.py</code> runs one seed in one hall; <code>gate.py</code> is the test that had to pass before any final seed was opened (it passed in 24 of 24 runs on the tuning seeds).</Prose>
<Program file="plan.py" />
<Program file="study.py" />
<Prose><code>report.py</code> reads the saved runs and prints every line that was written down before the final runs, with its interval. Its output:</Prose>
<Program file="runs/report.stdout.txt" language="text" />

<H2>{"Practice"}</H2>

<Prose>Seven tasks. The first four belong to the short route.</Prose>

<details><summary>1. A car-park barrier</summary>
<Prose>A camera’s description keeps the barrier’s angle and a blinking beacon. The task: lift and lower the barrier without touching the car. Which of the two conditions fails? Give a description that has the other failure.</Prose>
<details><summary>Hint</summary><Prose>Ask whether the next angle follows from the description and the motor command, and whether the cost (touching the car) can be read from it.</Prose></details>
<details><summary>Answer</summary><Prose>Closed, not enough: the angle and the beacon forecast themselves, but whether the car is under the barrier is not in it. The number “is the car through?” alone is enough and not closed: it decides the cost, and its next value cannot be forecast from it and the motor command. This answer is reasoning; nothing was run.</Prose></details>
</details>

<details><summary>2. A dead joystick at the end</summary>
<Prose>In another machine with the same equations the joystick is cut off for the last three steps. What is the floor now, in units of the gust’s spread?</Prose>
<details><summary>Hint</summary><Prose>Section 1’s floor counts the gusts that arrive after the last push that can still reach the claw. Count them again, and give each the factor by which it moves the claw at the drop.</Prose></details>
<details><summary>Answer</summary><Prose>Four gusts can no longer be answered instead of two. <code>test_claw.py</code> computes their factors from the equations: 1, 1.6, 1.71 and 1.376. The floor is the square root of the sum of their squares, 2.894 times the gust’s spread (0.232 at spread 0.08, against 0.151 with the full joystick).</Prose></details>
</details>

<details><summary>3. Two photographs of one goal</summary>
<Prose>Three plans have squared distances 0.30, 0.10 and 0.20 to the goal’s description beyond the lamp, and the lamp adds 2.0 to each under photograph A. Under photograph B the lamp adds 3.5 to each. Which plan wins under each? Then one number of the description mixes lamp and trolley. Does the answer still hold?</Prose>
<details><summary>Hint</summary><Prose>Under a squared distance with the lamp in its own uncorrelated number, the lamp’s part is added to every plan alike.</Prose></details>
<details><summary>Answer</summary><Prose>The second plan under both photographs: 2.10 and 3.60 are the lowest. With a mixed number the lamp’s part is no longer the same for every plan, because the plan changes the trolley part of that number, so the order can change. Section 5 showed a milder form of this: tiny fitted terms were enough. This answer is arithmetic; nothing was run.</Prose></details>
</details>

<details><summary>4. Reading a report</summary>
<Prose>An invented report: “latent prediction error 0.002; we compare with a hand-written rule and a reflex under the same search; success: the final embedding lies within 0.01 of the goal’s embedding, in 95% of trials.” What is wrong with the success measure, and which two measurements are missing before you would believe the task is done?</Prose>
<details><summary>Hint</summary><Prose>Where is success measured? Compare with what section 6 had to measure outside the description.</Prose></details>
<details><summary>Answer</summary><Prose>Success is measured inside the description, so a description blind to the task would pass it. Missing: success measured in the world on the task itself, and a readout of the task’s quantity from the embedding with the untrained encoder beside it. Also acceptable: a simulator under the same search, or the raw readings as a rival. This answer is reasoning; nothing was run.</Prose></details>
</details>

<details><summary>5. Pooling weights</summary>
<Prose>A band of five cells answers to position with slopes −2, −1, 0, 1, 2. Three ways of pooling: weights (1, 1, 1, 1, 1); (0, 0, 1, 2, 3); (3, 1, 0, 1, 3). Which keep the place?</Prose>
<details><summary>Hint</summary><Prose>Section 7: a weighting keeps the place when the weighted sum of slopes is not zero.</Prose></details>
<details><summary>Answer</summary><Prose>The second only: its weighted sum is 0 + 0 + 0 + 2 + 6 = 8. The first gives 0, the third −6 − 1 + 0 + 1 + 6 = 0. This answer is arithmetic.</Prose></details>
</details>

<details><summary>6. Program: a grainier claw</summary>
<Prose>In <code>claw.py</code>, make the four cells on the claw ten times grainier, in the calm hall (<code>extras.py practice</code> does it). Before running: which direction does the objective’s best two-number description drop now, and what does section 4’s statement say has happened to the claw’s unforeseeable share? Then run it.</Prose>
<details><summary>Hint</summary><Prose>Grain cannot be forecast. Which share does fresh grain on four cells raise, and past which other share?</Prose></details>
<details><summary>Answer</summary><Prose>Fresh grain cannot be forecast, so it raises the claw’s unforeseeable share. On seed 9101 it became 0.0444, far above the lamp’s 0.0027, and the objective’s best two-number description dropped the claw even in the calm hall (trolley and lamp; claw readout 0.0122). <code>extras.py practice 9101</code> prints this; its saved output is the last lines of <code>runs/extras.log</code>.</Prose></details>
</details>

<details><summary>7. Given what?</summary>
<Prose>A JEPA is trained on heart-rate traces from a wrist band. Name what is shown, what is asked for, and what the forecaster should be given if its description is to be used to plan a training session. For which task would it not be enough?</Prose>
<details><summary>Hint</summary><Prose>Use the three columns of section 9’s table, and then the second condition of section 3.</Prose></details>
<details><summary>Answer</summary><Prose>Shown: the trace so far; asked for: the description of the trace ahead; given: the planned effort (pace, rest). It would not be enough for a task whose cost depends on something the trace never shows, for example dehydration or an injury, however well it forecasts the heart rate. This answer is reasoning; nothing was run.</Prose></details>
</details>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul>
<li><a href="https://arxiv.org/abs/2506.09985">V-JEPA 2</a> (Assran and others, 2025): section 3 for the action-conditioned predictor and the planning loop, section 4 and tables 2 and 3 with the conditions above.</li>
<li><a href="https://arxiv.org/abs/2411.04983">DINO-WM</a> (Zhou, Pan, LeCun and Pinto): sections 3 and 4.4, and table 2 for patches against one vector.</li>
<li><a href="https://arxiv.org/abs/2401.08898">Bridging State and History Representations</a> (Ni and others, ICLR 2024): the conditions for self-prediction, and why it “must be used in conjunction with other conditions”.</li>
<li><a href="https://arxiv.org/abs/2502.14819">PLDM</a> (Sobal and others): a planner trained without rewards, with its makers’ own advice for model-free learning.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul>
<li>Frozen encoder and new action-conditioned predictor; about 62 hours of unlabelled Droid video; 16 × 16 feature maps; L1 energy to a goal picture; cross-entropy method with only the first action executed; two labs; camera position, error accumulation and visual goals as stated limits; table 2 (Octo rows) and table 3 (Cosmos, 80 against 800 samples, 4 minutes against 16 seconds): V-JEPA 2, arXiv 2506.09985v1, sections 3 to 4.3. Table rows read from the rendered page.</li>
<li>Frozen DINOv2 patch features, planning by CEM, “patch-based representations better capture spatial information”, stated limits, table 2: DINO-WM, arXiv 2411.04983v2, sections 3 to 5. Its “45% on average” is not printed: the text does not say which tasks enter the average.</li>
<li>Noisy patch features and the dense loss; the two grasp figures: V-JEPA 2.1, arXiv 2603.14482v3, abstract, sections 2.2, 2.3 and 3.3.</li>
<li>PLDM, arXiv 2502.14819v4; LLM-JEPA, arXiv 2509.14252v2, appendix A.3 for the quotation; Ni and others, arXiv 2401.08898v3, sections 2 and 3.1 (statements read, proofs not). Abstract only: LeWorldModel 2603.19312v3, arXiv 2512.24497v4, A-JEPA 2311.15830v3, Audio-JEPA 2507.02915v2, VL-JEPA 2512.10942v2.</li>
<li>Every number of ours is printed by the programs in <code>/learn-code/jepa-ext/</code> from the saved runs in its <code>runs/</code> folder; <code>data-provenance.md</code> lists every setting that was tried and the history of the machine.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now draw an action-conditioned forecaster in description space, write the planning loop with a goal given as a picture, state when the best plan in a description is the best plan in the world and give a description that has one condition without the other, say what self-forecast with a guard rewards and why the hardest thing to forecast is not thereby unimportant, and name the measurements that can and cannot find a blind description. You have also seen plain rivals win: in our machine a hand-made pair planned within 0.03 of the true simulator, the raw readings and a tuned reflex were level with it, and the objective’s best learned description missed by about four times as much, while a worse-loss description planned 0.036 behind the hand-made pair and far ahead of the objective’s best. One line written beforehand failed: the blind description’s account was a little closer to clean than the full one’s, not equal to it.</Prose>
<Prose>Lessons that continue from here: <A to={AUDIO}>SSL for Audio &amp; Speech (wav2vec 2.0, HuBERT, AudioMAE)</A> hides stretches of time in sound; <A to={THEORY}>Theoretical Foundations of SSL (LeJEPA, Information Theory)</A> asks which objectives can be proved to work; <A to={EBM}>Energy-Based Models (EBMs)</A> treats energy in general; <A to={RLREP}>Representation Learning for RL (CURL, DrQ, Data Augmentation)</A> forecasts the next description inside reinforcement learning; <A to={RULER}>SSL Augmentations, Invariance &amp; Representation Evaluation</A> holds the readout; <A to={SELF}>Self-Distillation (BYOL, DINO, DINOv2)</A> and <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A> make the encoders the robots use; <A to={SIM}>Simulation Environments</A> and <A to={MDP}>MDPs, Bellman Equations &amp; Dynamic Programming</A> hold the machinery of control. Planned: <A to={MPC}>Model Predictive Control, CEM &amp; Latent Planning</A>, <A to={WM}>World Models &amp; Predictive Learning</A>, <A to={VLA}>Vision-Language-Action Models &amp; Robot Foundation Models</A>.</Prose>
</section>

</div> };
