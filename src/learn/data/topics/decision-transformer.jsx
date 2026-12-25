import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CardsFigure, HalvesFigure, LoopFigure, MaskFigure, PageFigure, RunsFigure, TokensFigure, TornFigure } from '../../components/lesson-labs/decision-transformer-reading-flow/DtrFigures.jsx';
import { AskLab, CountLab, CurveLab, TokenLab } from '../../components/lesson-labs/decision-transformer-reading-flow/DtrLabs.jsx';
import { Table } from '../../components/lesson-labs/decision-transformer-reading-flow/DtrShared.jsx';
import { received } from '../decision-transformer-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/decision-transformer/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="dtr-branch" aria-label={`Deeper branch: ${title}`}><p className="dtr-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="dtr-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const offline = topic('offline-rl-conservative-q-learning-cql'), iql = topic('iql-implicit-q-learning'), imitation = topic('inverse-rl-imitation-learning-gail-dagger-bc'), goals = topic('hierarchical-rl-options-goal-conditioned-ham'), models = topic('model-based-rl-dreamer-muzero-world-models');
const pomdp = topic('partial-observability-belief-states-recurrent-policies'), contracts = topic('rl-environment-contracts-termination-evaluation'), returns = topic('monte-carlo-temporal-difference-td-methods'), laws = topic('distributional-rl-c51-qr-dqn-iqn');
const causal = topic('causal-language-modeling-next-token-prediction'), attention = topic('self-attention-multi-head-attention'), block = topic('transformer-block-architecture'), batches = topic('language-model-batches-attention-masks-loss-alignment'), positions = topic('positional-encodings-sinusoidal-learned-rope-alibi');
const arms = (book, names) => names.map(([arm, text]) => [text ?? arm, received[book][arm]]);

export const sections = [['1-a-page-and-the-coins-still-to-come', '1. A page, and the coins still to come'], ['2-look-up-the-pages-with-that-number', '2. Look up the pages with that number'], ['3-lucky-pages-and-good-pages', '3. Lucky pages and good pages'], ['4-two-good-halves-and-numbers-nobody-reached', '4. Two good halves, and numbers nobody reached'], ['5-the-evening-as-a-sequence', '5. The evening as a sequence'], ['6-acting-ask-act-subtract', '6. Acting: ask, act, subtract'], ['7-torn-pages', '7. Torn pages'], ['8-does-the-number-help-or-the-sequence', '8. Does the number help, or the sequence?'], ['9-when-does-asking-work', '9. When does asking work?'], ['10-published-results-and-a-plan-of-work', '10. Published results, and a plan of work'], ['11-practice', '11. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Decision Transformer & Sequence Modeling for RL', readTime: '~50 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="dtr-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Learning from a fixed notebook and cloning, as in Offline RL & Conservative Q-Learning (CQL); how a causal transformer predicts the next token, as in Causal Language Modeling (Next-Token Prediction) and Self-Attention & Multi-Head Attention.">Choose actions by predicting them, given the return you ask for. You will work out by hand what such a rule does, find when a high number brings a high return and when it does not, lay out the tokens of a Decision Transformer, and test which part of it does the work.</LessonIntro>

<Prose opening="exploration">In the second lab, ask for 21 on the steady street, then for 30 on the lucky one. In the fourth, go through the runs one by one before you read the averages.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 6, 8 and 10. Sections 7 and 9 are deeper branches.</Prose>

<Prose>A busker plays music in the street. A notebook has one page for each past evening: where the player stood in each half-hour, what they did, and the coins they got. Tonight the busker needs 21 coins. A friend says: “Easy. Find the evenings that made 21, and do what was done then.” Is that a way to get 21 coins? And if it is, why not ask for 60?</Prose>

<H2>{"1. A page, and the coins still to come"}</H2>
<Prose>Here is the street. We invented it. An evening has eight half-hours, numbered 0 to 7. Three places lie in a row: Station, Bridge, Opera. In each half-hour the busker can play, rest, walk <em>on</em> one place or walk <em>back</em> one place. Every evening starts at the Station.</Prose>
<ul><li>At the <strong>Station</strong>, playing pays 3 coins in half-hours 0, 1 and 2. Then the commuters are gone and it pays 0.</li>
<li>At the <strong>Bridge</strong>, playing pays 3 coins in half-hours 4 to 7, when people go for a walk. Before that it pays 0.</li>
<li>At the <strong>Opera</strong> door, playing pays 1 coin on the <em>steady</em> street. On the <em>lucky</em> street it pays 30 coins with chance 1/30, and nothing otherwise. The mean is 1 on both, so only the luck differs.</li></ul>
<Prose>The best evening is the same on both streets. Play at the Station three times, walk on, play at the Bridge four times: 21 coins. Going to the Opera is never worth the walk.</Prose>
<PageFigure />
<Prose>Look at the last row. It holds the coins <em>still to come</em>, the present half-hour included. At the start all 21 are to come, and in the last half-hour 3. This is the return <M>{"G_t"}</M> from <a href={returns}>Monte Carlo & Temporal Difference (TD) Methods</a>, without a discount. A discount <M>{"\\gamma"}</M> would count a coin that comes <M>{"k"}</M> half-hours later as <M>{"\\gamma^k"}</M> coins. Here <M>{"\\gamma = 1"}</M>. The papers of this lesson call the row the <strong>return-to-go</strong>. You can only write it once the evening is over.</Prose>
<Prose>Several people wrote in the notebook. A <strong>writer</strong> is what the offline lesson calls a driver: somebody with a habit, a policy that filled pages. A page is what the <a href={offline}>offline lesson</a> calls a trip. Each writer rests by mistake one time in ten. We use two notebooks:</Prose>
<Table caption="Who wrote the notebooks. Mean coins are for the writer’s own evenings, slips included" headings={['Writer', 'Habit', 'Mean coins', 'Share in “whole”', 'Share in “halves”']} rows={[['early', 'plays at the Station all evening', '8.1', '0.2', '0.3'], ['late', 'rests, walks on in half-hour 3, plays at the Bridge', '10.5', '0.5', '0.5'], ['both', 'the best evening', '18.6', '0.1', '0'], ['opera', 'walks straight to the Opera and stays', '5.2', '0.2', '0.2']]} />
<Prose>In <em>whole</em>, one writer in ten plays the whole best evening. In <em>halves</em> nobody does. So with two streets and two notebooks we can change luck and completeness separately.</Prose>
<Prose>The busker cannot try things out. There is only the notebook. What can be done with the row of coins still to come?</Prose>

<H2>{"2. Look up the pages with that number"}</H2>
<Prose>Do what the friend said, for a single choice. The busker stands at the Bridge and two half-hours are left. Suppose 64 pages have been in this spot. Sort them by what was done first, and by the coins that came from there on.</Prose>
<CardsFigure />
<Prose>We want 3 coins. There are 16 pages with 3. On 12 of them the writer played, on 4 the writer rested. So the notebook says: play with chance 12/16 = 3/4, rest with chance 1/4. Ask for 6 instead, and all 18 pages say play.</Prose>
<Prose>That is the whole rule. The number we ask for has a name, <M>{"\\text{ask}"}</M>. The rule is the chance of each action on the pages in the same state with that many coins to come:</Prose>
<Equation>{"\\pi(a \\mid s, \\text{ask}) = P(A_t = a \\mid S_t = s,\\; G_t = \\text{ask})"}</Equation>
<Prose>This is a <strong>return-conditioned policy</strong>. Bayes’ rule shows what is inside it. Write <M>{"\\beta(a \\mid s)"}</M> for how often the writers chose <M>{"a"}</M> here:</Prose>
<Equation>{"\\pi(a \\mid s, \\text{ask}) = \\frac{\\beta(a \\mid s)\\; P(\\text{ask} \\mid s, a)}{P(\\text{ask} \\mid s)}"}</Equation>
<Prose>For “play” and 3 coins: 30 of 64 pages played, 12 of those 30 got 3, and 16 of 64 pages got 3. So (30/64) · (12/30) / (16/64) = 3/4, as before.</Prose>
<Prose>Two things can be read off. First, the habit <M>{"\\beta"}</M> stays in the answer. What nobody did, the rule never does. Second, <M>{"P(\\text{ask} \\mid s, a)"}</M> is the distribution of returns that <a href={laws}>Distributional RL (C51, QR-DQN, IQN)</a> studies, but it belongs to the <em>writers</em>. It contains whatever they did later, good or bad.</Prose>
<Prose>Leave the number out and only <M>{"\\beta"}</M> remains. That is the <strong>clone</strong> of the offline lesson. So asking is cloning on a part of the notebook, and the number says which part. It selects pages. It does not make coins.</Prose>
<CountLab />
<FlowCheck prompt="In the lab, set the coins to “3 on every page” and ask for 3. Why does the number now change nothing?"><Prose>Every page has that number, so all pages are selected. The answer is the writers’ habit, the same as for the clone. A number only helps where different actions went with different returns.</Prose></FlowCheck>

<H2>{"3. Lucky pages and good pages"}</H2>
<Prose>Now ask for 30 at the Bridge. One page has it: that writer walked on to the Opera, played once and hit the lucky coin. One of one pages says “on”, so the rule is certain. What will the busker receive? The Opera pays 30 with chance 1/30. On average that is 1 coin. Playing at the Bridge twice pays 6, every time.</Prose>
<Prose>The rule answered the question we asked, “what was done on pages with 30?” We had meant another one: “what brings 30?” The 29 pages that walked to the Opera and got nothing are in the notebook too. Asking for 30 leaves them out of sight.</Prose>
<Prose>For a whole evening we can compute this exactly. Take an endless notebook, so that chance in the counts plays no part. Ask at the start, take the commonest action, subtract the coins that come in, ask again with the rest. We call the number at the start <em>asked</em>, and the true mean of the evening that follows <em>received</em>.</Prose>
<Program file="ask_table.py" />
<Output file="ask_table.py: output, whole evenings">{`Asked, received on average (endless notebook, commonest action)
                  3     6     9    12    15    18    21    30    60   clone  writers' mean  best inside logged steps
steady-whole      3     6     9    12    15    18    21    21*   21*     12           9.77          21
lucky-whole       3     6     9    12    15    18    21     6     6      12           9.77          21
steady-halves     3     6     9    12    12*   12*   12*   12*   12*     12           8.72          21
lucky-halves      3     6     9    12    12*   12*   12*    6     6      12           8.72          21
few-lucky         3     6     9    12    15    18    21     6     6      12          10.29          21
* no page has this number: our rule takes the nearest one that was logged
largest change when actions are drawn instead of taking the commonest: 0.81`}</Output>
<Prose>Read the first two rows. Up to 21, you receive what you ask for, on both streets. On the steady street more than 21 does not exist, and you still get 21. On the lucky street, asking for 30 brings <strong>6</strong>. The busker walks to the Opera and plays there six times at a mean of 1. The clone gets 12 without asking for anything.</Prose>
<Prose>The last columns keep three things apart. The writers’ own mean is 9.8 in <em>whole</em>. The clone gets 12, because it takes the commonest action and so leaves out the slips and the rarer habits. Beating the clone is therefore more than beating the writers.</Prose>
<Prose>Can the fault be repaired? Give every page the <em>mean</em> of its kind of evening in place of its own coins: 8.1, 10.5, 18.6 or 5.2. The highest number is now 18.6, and it selects the writer who plays the best evening. Our table can do this because we told it who wrote each page. The published method built on this idea, ESPER (section 9), has to find such groups by itself.</Prose>

<H2>{"4. Two good halves, and numbers nobody reached"}</H2>
<Prose>Take the steady street, without luck, and the notebook <em>halves</em>. The early writers know the first half of the best evening and the late writers know the second.</Prose>
<HalvesFigure />
<Prose>Every single step of the best evening is somewhere in this notebook. We tried all plans made only of steps that were logged, and the best of them gets 21. But no page has 21. The highest number is 12. Ask for 21 and there is nothing to look up. A table needs an extra rule for that. Ours takes the nearest number that was logged, 12, and so receives 12. In the output above, a star marks such cases.</Prose>
<Prose>So the return alone does not join two halves, not in general, even with endless data. <a href={iql}>IQL (Implicit Q-Learning)</a> joins them by passing values back from step to step inside the notebook.</Prose>
<Prose>Try the four cases yourself. The last control decides what the rule looks at. “Everything so far” means the whole history of the evening, the places and actions before now included.</Prose>
<AskLab />
<Prose>There is one curious way to get 21 out of <em>halves</em>. Ask for 9. The rule plays at the Station like an early writer. By half-hour 3 the 9 coins are in and the number is 0. Now ask again, for 12. A rule that sees only place, half-hour and number walks on to the Bridge, and the evening makes 21. But you did the planning, not the rule. And a rule that sees everything so far does not even follow you. It has recognised an early evening, early writers never walk on, and it ends with 9. Here seeing more was a handicap.</Prose>
<H3>{"What a network does with an empty shelf"}</H3>
<Prose>A table says “no page”. A network never says that. It was fitted to the numbers it saw, and for any other number it gives <em>some</em> answer. That may be the evening for 12, something else, or nonsense. The formula does not tell you. You have to test, and section 8 does.</Prose>
<Prose>So “ask for more than anybody got” is not ambition. It is a question outside the data.</Prose>
<FlowCheck prompt="A notebook holds evenings of 5, 8 and 14 coins, and the street has no luck in it. Which number would you ask for first, and why not 20?"><Prose>14. Somebody did the whole of it, and without luck the same actions bring it again. For 20 there are no pages, so whatever comes out rests on how the gap is filled.</Prose></FlowCheck>

<H2>{"5. The evening as a sequence"}</H2>
<Prose>Counting works while the states are few. With a camera picture as the state, no two pages agree. So let a network predict the action. The <strong>Decision Transformer</strong> (Chen, Lu and colleagues, 2021) writes the page as a text and lets a small GPT continue it. How causal attention and prediction of the next token work is in <a href={attention}>Self-Attention & Multi-Head Attention</a> and <a href={causal}>Causal Language Modeling (Next-Token Prediction)</a>. Four things are new here.</Prose>
<TokensFigure />
<ol><li><strong>Three tokens for each step</strong>, in this order: the number asked for, the state, the action. In training the number is the return-to-go of the page.</li>
<li><strong>One time vector for the three.</strong> A language model gives each token its own <a href={positions}>position</a>. Here each half-hour has one learned vector, and it is added to all three tokens of that half-hour.</li>
<li><strong>The action is read at the state token.</strong> That token has seen the number and the state, and not the action itself. At the action token the answer would already be in the input.</li>
<li><strong>Only the actions are graded.</strong> The loss is the cross-entropy of the logged action at each state token (squared error, if actions are amounts):</li></ol>
<Equation>{"-\\frac{1}{T}\\sum_{t=0}^{T-1} \\log \\pi_\\theta\\big(A_t \\mid \\text{ask}_0, S_0, A_0, \\dots, \\text{ask}_t, S_t\\big)"}</Equation>
<Prose>Compare this with section 2. It is the same conditional chance, fitted instead of counted, and it now depends on all the steps before as well.</Prose>
<MaskFigure />
<Prose>How many past steps the model sees is a setting. We call it <code>context</code>; the paper writes K. Ours sees the whole evening of 8 half-hours, 24 tokens. Real episodes are longer, so one trains on pieces of the last <code>context</code> steps. Short pieces are filled up and the filling is masked, as in <a href={batches}>Language-Model Batches, Attention Masks & Loss Alignment</a>.</Prose>
<Prose>Here are the two networks of this lesson. The small one looks only at the present: number, place, half-hour. The other is a transformer with a single <a href={block}>block</a>, two heads and width 32. Both get the number divided by 10. Training takes 64 random pages for each update and uses AdamW with a small weight decay, a step size that grows over the first 50 updates, and clipped gradients.</Prose>
<Program file="networks.py" />
<FlowCheck prompt="Somebody reads the action at the action token by mistake. The training loss falls to almost 0. Is that good?"><Prose>No. The network copies its input. When acting, that token does not exist yet, and nothing has been learned about choosing.</Prose></FlowCheck>

<H2>{"6. Acting: ask, act, subtract"}</H2>
<Prose>In training the numbers came from finished pages. Tonight nobody knows what is still to come. We put in what we <em>want</em>, and keep the account ourselves:</Prose>
<LoopFigure />
<Equation>{"\\text{ask}_{t+1} = \\text{ask}_t - R_{t+1}"}</Equation>
<Prose>On a logged page this gives back exactly the return-to-go. So the model meets the same kind of numbers as in training. Two things differ: the actions in the sequence are now its own, and the coins are real ones.</Prose>
<Program file="decision_transformer.py" />
<Output file="decision_transformer.py: output">{`parameters 13540 | tokens per evening 24
update 1200 done
asked  9, received 9
asked 12, received 12
asked 18, received 18
asked 21, received 21
asked 60, received 21

asked 21: half-hour, number, place, chances of play / rest / back / on, action, coins
0  21 Station  0.99 0.00 0.00 0.00 play  3
1  18 Station  0.99 0.01 0.00 0.00 play  3
2  15 Station  0.99 0.01 0.00 0.00 play  3
3  12 Station  0.00 0.01 0.00 0.99 on    0
4  12 Bridge   1.00 0.00 0.00 0.00 play  3
5   9 Bridge   0.99 0.01 0.00 0.00 play  3
6   6 Bridge   1.00 0.00 0.00 0.00 play  3
7   3 Bridge   1.00 0.00 0.00 0.00 play  3`}</Output>
<Prose>The network got what it was asked for at 9, 12, 18 and 21. Below that stands one evening, half-hour by half-hour, with the network’s own chances. Look at half-hours 2 and 3. The place is the same, but the number has gone from 15 to 12, and the choice moves from playing to walking on. Before it chooses in half-hour 3, the network has seen 11 tokens: three full half-hours, the number 12 and “Station”.</Prose>
<Prose>Asked for 60, it received 21, as the table did. But the table has a rule for this, the nearest number. The network has none, and nobody told it what 60 should mean. Ten more transformers were trained on other notebooks of this street, for section 8. Asked for 60, six of them received 21, one 18 and three 9.</Prose>
<TokenLab />
<Prose>With a discount, a coin that comes later counts less, so the number must be divided as well:</Prose>
<Equation>{"\\text{ask}_{t+1} = \\frac{\\text{ask}_t - R_{t+1}}{\\gamma}"}</Equation>
<Prose>With <M>{"\\gamma = 0.9"}</M>, ask for 5 and get nothing: the number goes 5, 5.56, 6.17, 6.86. It grows while you wait. Without a discount it stays at 5. The authors’ code uses no discount, and neither do we.</Prose>
<Prose>The number carries a little of the past, because it tells the model what has been paid. After a lucky 30 it is 0, and the rule looks up “no more coins from here”. Ask for 6 and get 30, and it is −24, which no page has.</Prose>
<Prose>One warning before you use a log of your own: <strong>a page that was torn off has no known number.</strong> Section 7 says what to do with it.</Prose>
<FlowCheck prompt="You forget to subtract and ask for 21 in every half-hour. On the steady street with “whole”, what is wrong with the question in half-hour 4?"><Prose>It asks for 21 coins from the last four half-hours, where at most 12 can come. No page has that. Any answer comes from filling a gap.</Prose></FlowCheck>

<H2>{"7. Torn pages"}</H2>
<Branch title="episodes that were cut" next="8. Does the number help, or the sequence?">
<Prose>Some pages are torn off after five half-hours. The evening went on, but we do not know how. In the words of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>, it was <em>cut</em>, it did not <em>end</em>.</Prose>
<TornFigure />
<Prose>This page shows 12 coins. The sum so far is not the return-to-go. That is unknown, and at least 12. If you add up what is there anyway, one of the best evenings is filed under a middling number. How much does it do? We tore half the pages of a large notebook, and which pages were torn was pure chance:</Prose>
<Program file="torn_pages.py" />
<Output file="torn_pages.py: output">{`torn pages of the writer who plays the best plan: 985
  coins on the page, mean 10.6  coins of the whole evening, mean 18.7
pages that carry the number 21: before 877  with sums of torn pages 431

asked | untorn notebook: pages, share that play first | torn pages summed | torn pages left out
    3 |   299  0.10 |  5345  0.01 |   161  0.10
    9 |  6218  0.47 |  4901  0.65 |  3086  0.47
   12 |  5929  0.01 |  3626  0.17 |  3028  0.01
   21 |   877  1.00 |   431  1.00 |   431  1.00

number_of on a page that ended: [21 18 15 12 12  9  6  3]
number_of on a torn page: torn page: coins still to come are unknown`}</Output>
<Prose>Look at the row for 12. In the true notebook, hardly any page with 12 coins begins with playing, because the late writers rest first. With torn pages added up, 17% do: torn evenings of the best writer are now filed there. Ask for 3, and the 299 pages have become 5,345. The pages with 21 are all good ones, but half of them are gone. Leaving the torn pages out keeps the shares right, and costs half of the notebook.</Prose>
<Prose>In this street coins only come in, so a torn page can only look worse than it was. If every step costs something, think about which pages then look best. Practice 4 is about that.</Prose>
<Prose>There are three ways to deal with such pages:</Prose>
<ul><li><strong>Leave them out</strong> of training with a number. They can still serve a clone, which needs no number. Where longer episodes are cut more often, this throws away long ones above all. So say how many you left out.</li>
<li><strong>Add an estimated value</strong> of the last state to the sum. This is the usual repair for a cut. But now the method depends on a value estimate, the thing it was meant to do without.</li>
<li><strong>Add up what is there.</strong> That is the trap.</li></ul>
<Prose>Closing time is different. It belongs to the task, and the half-hour is part of what we see. After half-hour 7 nothing can come, so the sum over a full page is right.</Prose>
<Prose>In the <a href="https://github.com/kzl/decision-transformer/tree/e2d82e68f330c00f763507b3b01d774740bee53f">authors’ code</a>, the line that computes the return-to-go adds up the logged rewards of each stored episode. It does not ask whether the episode ended or was cut. We report what the line does. We did not test whether it changed any result.</Prose>
</Branch>

<H2>{"8. Does the number help, or the sequence?"}</H2>
<Prose>A Decision Transformer adds two things to a clone. It gets the number, and it sees the past steps. To learn what each does, we build the networks that have only one of them. We also give a clone the best pages only, with no number at all. Each of these is a network, not a table.</Prose>
<Table caption="The seven networks" headings={['Name', 'Gets the number', 'Sees past steps', 'Learns from']} rows={[['clone', 'no', 'no', 'all pages'], ['best-trips clone', 'no', 'no', 'the tenth of the pages with most coins'], ['number network', 'yes', 'no', 'all pages'], ['sequence clone', 'no', 'yes', 'all pages'], ['transformer', 'yes', 'yes', 'all pages'], ['best-trips sequence clone', 'no', 'yes', 'the tenth of the pages with most coins'], ['present-only transformer', 'yes', 'no', 'all pages']]} />
<Prose>The number network and the transformer differ in more than the past steps: in kind, in size, and in how they were trained. The last network of the table is there for that reason. It is the transformer itself, but each half-hour is a text of its own, so it cannot look back. We need it at the poster only.</Prose>
<H3>{"How we tested"}</H3>
<Prose>Each run draws a new notebook of 300 pages, and all networks of the run learn from it. There are 10 runs for each kind of notebook, and 20 for one of them. We play every trained network exactly, over all luck, so the only chance left is in the notebook and in the training.</Prose>
<ul><li><strong>Settings.</strong> Each network could have step sizes from 0.0003 to 0.01 and 300, 600, 1200 or 2400 updates. We chose by how well it foretold the writers’ actions on fresh pages, never by coins. The busker could do the same. The best-trips networks were judged on the best tenth of the fresh pages.</li>
<li><strong>Where they were chosen.</strong> On three notebooks of the steady street with <em>whole</em> and three of the poster street, none of them used again. The settings then serve the lucky street and <em>halves</em> unchanged.</li>
<li><strong>What we ask for.</strong> The highest number that stands on at least five pages. Five is our choice.</li>
<li><strong>What counts.</strong> Before the runs we wrote down that 3 coins, one paid half-hour, is the smallest difference that matters.</li></ul>
<Table caption="The chosen settings. The present-only transformer has those of the transformer" headings={['Network', 'Step size', 'Updates']} rows={[['clone', '0.001', '2400'], ['best-trips clone', '0.01', '300'], ['number network', '0.01', '2400'], ['sequence clone', '0.001', '600'], ['transformer', '0.0003', '1200'], ['best-trips sequence clone', '0.003', '2400']]} />
<Prose>Some of these stand at an end of the range, so we looked one step further. The clone, the number network and the best-trips sequence clone chose 2400 updates, the longest training. With 4800 none of them foretold better. The number network and the best-trips clone chose the largest step, and 0.03 was no better for either. The transformer chose the smallest. A step of 0.0001 was no better up to 2400 updates, but it was still improving there. The best-trips clone also chose the shortest training, and we did not try a shorter one. What lies beyond the last two ends was tried only after the final runs. We show it below, under “How much hangs on the setting?”. All losses are in <a href={files + 'choose.stdout.txt'}>choose.stdout.txt</a>.</Prose>
<Prose><strong>This was our second search.</strong> The first had only two step sizes and stopped at 600 updates, and the transformers it gave foretold the writers less well. They also behaved differently. On the lucky street 8 of 10 went to the Opera; trained again on the same notebooks with the setting above, all 10 did. In <em>halves</em>, asked for 21, 7 of 10 fell below 12, then 4 of 10. (A part of such a difference can be the luck of the training, as we show below.) So look where a chosen setting stands. If it is at the end of what you tried, try more. We knew these results when we planned the runs below, so we drew new notebooks for them.</Prose>
<Prose>The scores below are the mean over runs and the interquartile mean (IQM), the mean of the middle half. The IQM hides a rare bad run and the mean does not, so read both. Before training, the networks received about 2 to 4.5 coins on average.</Prose>
<Program file="compare.py" />
<Prose>The full report is in <a href={files + 'compare.stdout.txt'}>compare.stdout.txt</a>.</Prose>

<H3>{"The steady street: asking works, and so does keeping the best"}</H3>
<Prose>With the notebook <em>whole</em> we ask for 21. The clone received 12 in all 10 runs. The number network, the transformer and the best-trips clone received 21 in all 10. Asking for 21 brought 9 coins more than cloning, in 10 of 10 runs (exact 95% interval for the share: 69% to 100%).</Prose>
<Prose>Keeping only the best pages did as well in 10 of 10, without a number. And the small network without past steps scored the same as the transformer in 10 of 10. So this score needed neither past steps nor, if one keeps the best pages, a number. What the number adds is choice: the same network, asked for 9 or for 15, gives another kind of evening. A clone of the best pages has only one.</Prose>

<H3>{"The lucky street: the same request fails"}</H3>
<Prose>Now only the Opera pays by luck. About 12 of the 300 pages have 30 coins or more, so the rule says: ask for 30.</Prose>
<RunsFigure id="lucky" runs={10} asked={30} rows={arms('lucky-whole', [['clone'], ['best-trips clone'], ['number network'], ['transformer']])} />
<p className="dtr-caption-note">Each circle is a score that occurred. The number in it says how many of the 10 runs had it, to the nearest coin or so.</p>
<Prose>The number network walked to the Opera in 10 of 10 runs, and so did the transformer with this setting (exact interval for each: 69% to 100%). Such an evening is worth about 6, half of what the clone gets.</Prose>
<Table caption="Lucky street, notebook “whole”, 10 runs, each network with its chosen setting. The last column is the IQM of the difference to the clone in the same run" headings={['Network', 'IQM', 'Mean', 'Minus clone, with 95% interval']} rows={[['clone', '12.0', '12.0', ''], ['best-trips clone', '21.0', '18.0', '9.0 (1.5 to 9.0)'], ['number network', '6.0', '5.7', '−6.0 (−6.3 to −6.0)'], ['transformer', '6.0', '5.9', '−6.0 (−6.1 to −6.0)']]} />
<Prose>Nothing is wrong with the training. Ask the same networks for 21 instead, and all 20 receive 21. The luck is in the question.</Prose>
<Prose>The best-trips clone received 21 in 8 of 10 runs (interval 44% to 97%), although the best tenth holds the lucky pages as well. In the other two it went to the Opera for 6. On the same notebooks it brought 15 coins more than the transformer with this setting (IQM, 95% interval 7.5 to 15.1). We added this comparison after we had seen the first results; it was not in the first plan. And look at its share. With the best twentieth it received 6 in 8 of 10 runs. With the best fifth it received between 12 and 21, and with the best two fifths 12. Which share is right could only be seen by trying it out in the street, and that is what the busker cannot do.</Prose>

<H3>{"How many lucky pages does it take?"}</H3>
<Prose>Leave the street as it is, and let almost nobody go to the Opera: a share of 0.02 of the writers instead of 0.2. Now a notebook holds 0, 1 or 2 lucky pages. We ask for 30 again, in 20 runs.</Prose>
<RunsFigure id="few-lucky" runs={20} asked={30} rows={arms('few-lucky', [['number network'], ['transformer']])} />
<Prose>In 5 of the 20 notebooks no page has 30 at all. There the number is one that nobody reached, and the networks gave 21, except for one transformer with 9. The question is about the other 15:</Prose>
<Table caption="How many networks, each with its chosen setting, went to the Opera when asked for 30. In brackets: exact 95% intervals" headings={['Lucky pages in 300', 'Number network', 'Transformer']} rows={[['about 12', '10 of 10 (69% to 100%)', '10 of 10 (69% to 100%)'], ['1 or 2', '14 of 15 (68% to 100%)', '0 of 15 (0% to 22%)']]} />
<Prose>So one lucky page can be enough for the number network, while the transformers with this setting passed it over and received 21. We cannot say why. The two differ in kind, size and training, and in what they see. And do not count on a transformer to pass over lucky pages. With about 12 of them all ten went to the Opera.</Prose>
<Prose>In our first version of the street the Opera paid 10 coins with chance 0.1, and 30 coins were then expected on less than one page in 300. In a trial run both networks answered as if asked for 21, so we raised the prize and made the number of lucky pages a question of its own.</Prose>

<H3>{"Halves: a number that nobody reached"}</H3>
<Prose>The steady street with the notebook <em>halves</em>. No page has more than 12. Asked for 12, both networks received 12 in 10 of 10 runs. Then we asked for 21. The number network fell below 12 in 7 of 10 runs (interval 35% to 93%), the transformer with this setting in 4 of 10 (12% to 74%).</Prose>
<Prose>No transformer received more than 12, whatever we asked for. But three of the ten number networks did, each for some number above 12: two received 18 and one the full 21. That one had to be asked for 24. For 21 it received 18, and for 30 only 9. So a network can join two halves by the way it fills the gap. Nothing in the notebook tells the busker which run does, or for which number.</Prose>
<Prose>So asking for 21 often did harm here, although 12 was there to be had. The lab opens on this notebook. Go through its ten runs before you change it, and watch what happens to the right of 12, the highest number.</Prose>
<CurveLab />

<H3>{"How much hangs on the setting?"}</H3>
<Prose>The transformer had chosen the smallest step we allowed. After the final runs, the reviewer of this lesson trained it with a smaller one, 0.0001, and for longer, on the same notebooks:</Prose>
<Table caption="Four settings of the transformer. The loss says how badly it foretold the writers on the notebooks where settings were chosen. Few lucky pages: the 15 notebooks that hold a page with 30" headings={['Step, updates', 'Loss', 'Lucky street, asked 30: to the Opera', 'Halves, asked 21: below 12', 'Few lucky pages, asked 30: to the Opera']} rows={[['0.0003, 1200 (ours)', '0.2501', '10 of 10', '4 of 10', '0 of 15'], ['0.0001, 2400', '0.2519', '8 of 10', '7 of 10', '0 of 15'], ['0.0001, 3000', '0.2499', '8 of 10', '9 of 10', '0 of 15'], ['0.0001, 4800', '0.2520', '10 of 10', '9 of 10', '3 of 15']]} />
<Prose>Look at the first and the third row. They foretell the writers equally well, to 0.0002. Yet with our setting all ten transformers follow the lucky number, while in the third row only eight do, and two receive 21. In <em>halves</em>, 4 of our ten fall below 12, and 9 of ten in the third row. Is that the work of the setting? Not surely. The reviewer also kept our setting and our notebooks and changed only the random draw of the training, twice. Both times 6 of 10 fell below 12 in <em>halves</em>, not 4. So a part of that difference can be the luck of the training. On the lucky street all ten went to the Opera both times, one of them late in the evening. Only with the smaller step did some stay away, but two of ten are too few to be sure of the reason. <strong>These runs do not settle how much of the difference comes from the setting and how much from luck.</strong> Read our counts for the transformer as counts for one setting and one draw of the training, not as a trait of transformers.</Prose>
<Prose>We keep our setting, because the range was fixed before the final runs. To change it now would be to choose after seeing the coins. Two results did not turn. No transformer received more than 12 in <em>halves</em>, for any number, with any of these settings or draws. And at the poster, which comes next, the transformer received 21 in 10 of 10 runs with our setting, and also with step 0.0001 after 2400 and after 4800 updates. With 3000 it was not tried there.</Prose>
<Prose>For the best-trips clone, 200 updates with step 0.003 foretold a little better than our setting (0.3845 against 0.3871). On the lucky street 7 of 10 then received 21, not 8. All these looks are in <a href={files + 'others.stdout.txt'}>others.stdout.txt</a>.</Prose>

<H3>{"The poster: when the past matters"}</H3>
<Prose>In all these cases the present shows everything that matters. So we built a street where it does not. A poster at the Station can be read in half-hour 0 only. It says where the late crowd will stand tonight: at the Bridge as always, or back at the Station. Each happens on half of the evenings, and either way the best evening makes 21. One writer in five, the <em>follower</em>, does what the poster says. The others are early and late writers, 0.4 each, who ignore it.</Prose>
<Prose>First the exact answer for an endless notebook, asked for 21:</Prose>
<Output file="ask_table.py: output, the poster">{`The poster, asked 21: exact, commonest action
  poster       past steps no  number no  received 15
  poster       past steps no  number yes received 15
  poster       past steps yes number no  received 15
  poster       past steps yes number yes received 21
  poster-many  past steps no  number no  received 15
  poster-many  past steps no  number yes received 15
  poster-many  past steps yes number no  received 21
  poster-many  past steps yes number yes received 21
  poster       remembers the poster only, no number: received 21
  best possible without past steps, place and half-hour only: 17.0
     Bridge night  on, on, play, back, play, play, play, play
     Station night play, play, play, play, play, play, play, play
  best possible without past steps, number seen: 19.5
     Bridge night  play, play, play, on, play, play, play, play
     Station night rest, play, play, play, play, play, play, play`}</Output>
<Prose>In the first four lines, only the rule with both gets 21. The next line is an odd case: a rule that remembers the poster but forgets its own actions would get 21 without a number. Our networks see both. The lines at the end warn against a false reason. Without past steps, more than 15 is <em>possible</em>. One can turn the poster into a place or into a number that is still visible later, and so reach 17, or 19.5 with the number. No writer does that, so no logged page teaches it. Now the networks:</Prose>
<RunsFigure id="poster" runs={10} asked={21} rows={arms('poster', [['clone'], ['number network'], ['sequence clone'], ['transformer'], ['present-only transformer'], ['best-trips sequence clone']])} />
<Table caption="The poster, asked for 21: IQM of 10 runs, with the mean in brackets. All networks here learn from all pages" headings={['What it sees', 'Without the number', 'With the number']} rows={[['without past steps', '14.25 (13.80)', '15 (15)'], ['with past steps', '11.85 (10.95)', '21 (21)']]} />
<Prose>Here the number and the past steps were both needed. The transformer received 21 in 10 of 10 runs, and no network with only one of the two got above 16.5. The present-only transformer shows that the past steps matter and not the kind of network: it differs from the transformer in nothing else, and received 15 in 10 of 10.</Prose>
<Prose>Do past steps alone help a clone? Not settled. The sequence clone was at least 3 coins below the plain clone in 4 of 10 runs and at least 3 above it in 1. The IQM of the difference is −1.95, with an interval from −7.5 to 1.05.</Prose>
<Prose>Yet the last row of the drawing has no number either. It sees past steps, learns from the best tenth of the pages, and received 21 in 10 of 10. Keeping the best pages did the number’s work here too.</Prose>
<Prose>How the notebook is mixed matters as well. If 0.6 of the writers follow the poster, the exact sequence clone gets 21 without any number. Then seeing the past steps makes the difference, not the number.</Prose>

<H3>{"What these runs say"}</H3>
<ul><li><strong>The number</strong> is good for choosing one kind of evening out of a mixed notebook, and one network can be asked for many amounts. Keeping only some pages does the first as well, not the second.</li>
<li><strong>The sequence</strong> is good when something seen earlier matters and is no longer visible.</li>
<li><strong>Neither</strong> tells luck from skill. And neither can be relied on to join two halves: three number networks of ten received more than any page had, for a number that nobody could have named beforehand.</li></ul>
<Prose>These are five kinds of small notebook and two small kinds of network. The intervals cover the draw of the notebook and the training. They do not cover other settings, nor other sizes or other worlds.</Prose>
<FlowCheck prompt="A friend shows you one transformer that received 21 at the poster and one clone that received 15, and concludes that the number did it. What is missing?"><Prose>The networks that differ in one thing only: past steps without the number, and the number without past steps. The transformer differs from the clone in both. And more than one run.</Prose></FlowCheck>

<H2>{"9. When does asking work?"}</H2>
<Branch title="conditions, repairs and relatives" next="10. Published results, and a plan of work">
<Prose>Our small tables show one case each. What is known in general?</Prose>
<Prose><strong>Luck.</strong> Paster, McIlraith and Ba (2022) open with a gambling example like ours. Their point is that a goal can only be reached reliably if asking for it tells you nothing about how the dice will fall. The return breaks this: a high return says that the dice fell well. A group of similar episodes, with the mean return of the group, does not. In their method <strong>ESPER</strong>, a separate network learns the groups. In their own gambling task the Decision Transformer received −0.02 on average, ESPER 1.0 and CQL 1.0 (3 seeds).</Prose>
<Prose><strong>Conditions.</strong> Brandfonbrener and colleagues (2022) prove that the rule comes near the best return if three things hold together. The number asked for is common enough among the pages that begin like yours. The world is nearly without chance. And the number stays consistent as rewards are taken off it. They also show that without such conditions it can stay far from the best, even with endless data. We have read the theorem and not checked its proof.</Prose>
<Prose><strong>Joining.</strong> The same paper has a case where a <em>network</em> did join. On one small data set, a network that saw only state and number was asked for a number nobody had reached. It did nearly as well as methods with values. The Decision Transformer failed there, because it saw the past. On a harder set both failed. So the exact statement is: not in general, and sometimes by the way a network fills the gap.</Prose>
<Prose><strong>Another kind of chance.</strong> Bhargava and colleagues (2024) added noise to the actions at test time, not in the data. With much noise and poor data, CQL was ahead. With few rewards or low-quality data, the Decision Transformer was. Our lucky coins stand in the data, so this is not the same test.</Prose>
<H3>{"Relatives, briefly"}</H3>
<Prose>The <strong>Trajectory Transformer</strong> (Janner, Li and Levine, 2021) predicts states and rewards as well as actions, and searches among predicted futures. That is planning with a learned model, as in <a href={models}>Model-Based RL (Dreamer, MuZero, World Models)</a>.</Prose>
<Prose><strong>Diffuser</strong> (Janner and colleagues, 2022) draws a whole plan at once by removing noise step by step, and a return can steer it. <strong>Decision Diffuser</strong> (Ajay and colleagues, 2022) conditions such a model on a return, a constraint or a skill.</Prose>
<Prose>The <strong>Online Decision Transformer</strong> (Zheng, Zhang and Grover, 2022) goes on learning in the world. It stores whole episodes and writes the return that was really received in place of the one asked for.</Prose>
<Prose>Instead of a number, one can ask for a place to reach. That is a goal-conditioned policy, see <a href={goals}>Hierarchical RL (Options, Goal-Conditioned, HAM)</a>.</Prose>
</Branch>

<H2>{"10. Published results, and a plan of work"}</H2>
<Prose>Scores from different papers do not compare, so each table here comes from one paper. The first has five methods in one code base, on simulated walking robots. The clone copies every episode, “best tenth” only the tenth with the highest returns. The scale puts a random policy at 0 and an expert at 100.</Prose>
<Table caption="CORL (version 4, October 2023), table 1: D4RL v2, score of the last policy, mean of 4 seeds. The paper prints the spreads, which we leave out here" headings={['Data set', 'Clone', 'Best tenth', 'CQL', 'IQL', 'Decision Transformer']} rows={[['halfcheetah, medium', '42.40', '42.46', '47.04', '48.31', '42.20'], ['halfcheetah, medium-replay', '35.66', '23.59', '45.04', '44.46', '38.91'], ['halfcheetah, medium-expert', '55.95', '90.10', '95.63', '94.74', '91.55'], ['hopper, medium', '53.51', '55.48', '59.08', '67.53', '65.10'], ['hopper, medium-replay', '29.81', '70.42', '95.11', '97.43', '81.77'], ['hopper, medium-expert', '52.30', '111.16', '99.26', '107.42', '110.44'], ['walker2d, medium', '63.23', '67.34', '80.75', '80.91', '67.63'], ['walker2d, medium-replay', '21.80', '54.35', '73.09', '82.15', '59.86'], ['walker2d, medium-expert', '98.96', '108.70', '109.56', '111.72', '107.11'], ['average', '50.40', '69.29', '78.28', '81.63', '73.84']]} />
<Prose>Asking for a return is far ahead of plain cloning here. Against the best tenth, the Decision Transformer has the higher mean in 6 of 9 sets. IQL, which passes values back, has the higher mean in 8 of 9 against the Decision Transformer. By the authors’ note, the Decision Transformer kept its own length of training.</Prose>
<Prose><strong>Is it the transformer?</strong> RvS (Emmons and colleagues, 2022) gave a plain network of two layers the state and the number. On the walking robots it averaged 54.7, the Decision Transformer 57.0, a clone of the best episodes 56.2 and CQL 63.0, which the authors ran again themselves. This average includes data from random policies, which the table above does not. In their mazes the choice of <em>what to ask for</em> mattered more: 53.5 when the network was given a place to reach, 25.6 when it was given a return, 19.8 for the Decision Transformer with a return. A clone of the best episodes had 41.4 there, more than either of the two that asked for a return. Part of these numbers is taken from other papers, as they say.</Prose>
<Prose><strong>Few pages.</strong> The first paper compared itself with clones of the best episodes on 1% of the Atari data. On this scale random play has 0 and a professional gamer 100:</Prose>
<Table caption="Decision Transformer paper, table 4: Atari, 3 seeds, mean ± spread as printed there" headings={['Game', 'Decision Transformer', 'Best tenth', 'Best quarter', 'Best two fifths', 'Clone']} rows={[['Breakout', '267.5 ± 97.5', '28.5 ± 8.2', '73.5 ± 6.4', '108.2 ± 67.5', '138.9 ± 61.7'], ['Qbert', '15.4 ± 11.4', '6.6 ± 1.7', '16.0 ± 13.8', '11.8 ± 5.8', '17.3 ± 14.7'], ['Pong', '106.1 ± 8.1', '2.5 ± 0.2', '13.3 ± 2.7', '72.7 ± 13.3', '85.2 ± 20.0'], ['Seaquest', '2.5 ± 0.4', '1.1 ± 0.2', '1.1 ± 0.2', '1.6 ± 0.4', '2.1 ± 0.3']]} />
<Prose>Here copying only the best tenth, quarter or two fifths scored below copying everything, in all four games. In Qbert the clone has the highest mean, and the spreads overlap widely. On eight robot data sets in the same paper it was close: 56.1 on average for the Decision Transformer, 56.7 for the best tenth. The paper also asked for many different returns. Asked and received went together closely. For Seaquest the authors asked for more than the best episode in the data, and report that the model can sometimes go beyond what it was shown.</Prose>
<Prose>A small workshop paper by Omori, Dong and Ross (2025) moved all rewards to the last step, “sparsified” data. A clone of the best episodes then averaged 78.22 and the Decision Transformer 75.39 over nine sets. The spreads overlap.</Prose>
<H3>{"A plan of work"}</H3>
<ol><li><strong>Look at the returns.</strong> How are they spread, and how many episodes stand at the top? Mark every episode that was cut.</li>
<li><strong>Ask where high returns come from.</strong> Do the same actions bring the same return again? If luck decides, a high number selects lucky episodes. Use values or group means.</li>
<li><strong>Ask whether anybody did the whole of it.</strong> If only halves exist, use a method that passes values back.</li>
<li><strong>Run the simple rivals first:</strong> a clone, a clone of the best episodes, a small network with the number. Add the sequence if something seen earlier matters and is no longer visible.</li>
<li><strong>Ask for a number that several episodes reached,</strong> and draw asked against received.</li>
<li><strong>Test the loop.</strong> On a logged episode, the numbers it produces must be the return-to-go. A changed action must not move any earlier prediction, nor its own.</li></ol>
<Prose>Asking does not remove the trouble of all copying: small mistakes lead to states that no page shows. See <a href={imitation}>Inverse RL & Imitation Learning (GAIL, DAgger, BC)</a>.</Prose>
<H3>{"A ready-made model"}</H3>
<Prose>The <code>transformers</code> library has the model. Its state and action inputs are vectors of numbers, so our places and actions go in as ones and zeros. Its last layer squeezes actions between −1 and 1, which suits amounts and not choices, so we switch that off. This program checks shapes and the mask with random weights. We did not train it.</Prose>
<Program file="library_model.py" />
<Output file="library_model.py: output">{`transformers 5.5.4 | scores (5, 8, 4)
half-hours whose scores move when action 4 is changed: [5, 6, 7]`}</Output>
<Prose>Changing the action of half-hour 4 moves only the scores after it, as it should.</Prose>
<H3>{"So, should the busker ask for 21, or for 60?"}</H3>
<Prose><strong>Asking for a number works when the pages with that number got it by what was done, and somebody did the whole of it. Do not rely on it when they got it by luck, when only halves of it were ever played, or when no page has it.</strong> So with the notebook <em>whole</em>, 21 is a good number to ask for. 60 is not: on the steady street nobody ever had it, and on the lucky street it sends the busker to the Opera for 6.</Prose>

<H2>{"11. Practice"}</H2>
<section>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The fruit stall — core"}</H3>
<Prose>A stall wrote down 32 days. On 20 of them the price was lowered at noon: 6 of these days made 40, and 14 made 20. On the other 12 the price was kept: 9 made 40 and 3 made 20. Work out the return-conditioned policy for 40 and for 20, and what the clone does. Which action has the higher mean? Name a circumstance in which “ask for 40” would still be bad advice.</Prose>
<details><summary>Hint</summary><Prose>For each number, count only the days that made it. For the last question, think of something that raised the takings and also the wish to keep the price.</Prose></details>
<details><summary>Solution</summary><Prose>40: 15 days, so lowered 6/15 = 0.4 and kept 9/15 = 0.6. 20: 17 days, lowered 14/17 = 0.82 and kept 3/17 = 0.18. The clone lowers the price, as on 20 of 32 days. The means are 26 for lowered and 35 for kept, so here 40 points to the action with the higher mean.</Prose><Prose>It would be bad advice if the days differed in something that is not written down. Say the price was kept on market days, when the stall sells well anyway. Then 40 selects market days, and keeping the price on an ordinary day need not bring 40.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The taxi rank — core"}</H3>
<Prose>A driver can wait at the airport, which brings 80 with chance <M>{"p"}</M> and otherwise 0, or drive in town, which brings 5 or 15, equally often. The log has many shifts of both. What does the exact rule do when asked for 80, and when asked for 15, and what is received on average with <M>{"p = 0.05"}</M>? From which <M>{"p"}</M> on is asking for 80 right? State the rule for any prize <M>{"z"}</M>, chance <M>{"p"}</M> and town mean <M>{"m"}</M>.</Prose>
<details><summary>Hint</summary><Prose>Which shifts can have ended with 80 at all? What the rule chooses does not depend on p, as long as p is above 0.</Prose></details>
<details><summary>Solution</summary><Prose>80: only airport shifts have it, so the rule waits at the airport and receives 80 · 0.05 = 4. 15: only town shifts have it, so it drives in town and receives 10, not 15. Town is better at this p.</Prose><Prose>Asking for 80 is right if 80p is above 10, so for p above 1/8. In general: asking for the prize is right exactly if <M>{"pz > m"}</M>. The rule never checks this. It goes to the airport for any p above 0.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Move the number — core"}</H3>
<Prose>You ask for 8 with discount 0.5. The rewards are 2, 0 and 4. Give the number before the second, third and fourth step. Then do it without a discount. What does the third number with a discount mean, in words?</Prose>
<details><summary>Hint</summary><Prose>Subtract first, then divide.</Prose></details>
<details><summary>Solution</summary><Prose>With the discount: (8 − 2)/0.5 = 12, (12 − 0)/0.5 = 24, (24 − 4)/0.5 = 40. Without: 6, 6, 2.</Prose><Prose>Before the third step the number is 24: seen from there, the rewards to come must add up to 24, each later one halved once more. Check with the start: 2 + 0.5 · 0 + 0.25 · 24 = 8.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Chimney inspections — deeper, uses section 7"}</H3>
<Prose>A drone inspects chimneys, and each minute costs 1. The recorder stops after 20 minutes, whether the round is finished or not. Finished rounds took between 12 and 20 minutes. A colleague adds up the logged costs of every file, trains a Decision Transformer, and asks for −20, “a modest goal”. Which files does that select? What if they had asked for −12? What would you do with the log?</Prose>
<details><summary>Hint</summary><Prose>What is the sum in a file of a round that really takes 35 minutes?</Prose></details>
<details><summary>Solution</summary><Prose>−20 selects every round that was cut, however long it would have taken, together with the few that finished in exactly 20 minutes. So it copies mostly the slow rounds. −12 selects only finished rounds and is a sound question, if several have it.</Prose><Prose>Mark the cut files. Their return-to-go is unknown, at most −20. Leave them out of training with a number and say how many there were, or add an estimated cost of the rest. Also say that the data now holds only rounds of 20 minutes or less, so a chimney that needs longer is not covered. If you can, let the recorder run on.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Three broken programs — core"}</H3>
<Prose>Each line has one fault. Say what goes wrong and write a test that fails because of it.</Prose>
<CodeBlock language="python" filename="three_faults.py">{`# (a) training on a piece of \`context\` steps, cut out of one episode at step \`start\`
piece = coins[start : start + context]
ask = np.cumsum(piece[::-1])[::-1]

# (b) the return-to-go of one episode
to_go = coins.sum() - np.cumsum(coins)

# (c) which time vector each step of the piece in (a) gets
time = np.arange(context)`}</CodeBlock>
<details><summary>Hint</summary><Prose>Take a short episode, say with coins 3, 0, 2, and work out by hand what each line should give.</Prose></details>
<details><summary>Solution</summary><Prose>(a) adds up only the coins inside the piece. Whatever comes after its last step is forgotten, so most numbers are too low. Test: coins 3, 0, 2, a piece of two steps from the start. The answer must be 5, 2. These lines give 3, 0. Repair: compute the return-to-go of the whole episode first and cut the piece out of that.</Prose><Prose>(b) starts one step late: the present reward is missing. Test: for coins 3, 0, 2 the answer must be 5, 2, 2. This line gives 2, 2, 0. Adding <code>coins</code> to it repairs it.</Prose><Prose>(c) starts every piece at time 0, wherever it was cut. A piece from the end of an evening then looks like the start of one, and in our street the hour decides where playing pays. Test: a piece of three steps from step 3 must have the times 3, 4, 5. Repair: add <code>start</code>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Which method for which log? — core"}</H3>
<Prose>For each log, say which baseline you would run first and whether you expect asking for a high return to work: (a) a bottling machine that behaves the same every time, with a few complete fast runs among many slow ones; (b) card games against a random dealer; (c) a warehouse where no route was good from start to end, but every stretch was driven well by somebody; (d) a tutoring service where success depends on whether the pupil slept well, which nobody wrote down.</Prose>
<details><summary>Hint</summary><Prose>Three questions: did luck make the return, did anybody do the whole of it, and is what matters in the log?</Prose></details>
<details><summary>Solution</summary><Prose>(a) A clone of the best runs. Asking for a number that several fast runs reached should work too.</Prose><Prose>(b) A clone, then a method with values. High returns select lucky deals. Means over groups of similar games would be the repair.</Prose><Prose>(c) A clone as the floor, then a method that passes values back. No page has the return you want.</Prose><Prose>(d) A clone, and expect little from more machinery. A longer context cannot bring back what was never written down, unless something in the log gives it away, such as slower answers. Asking for success selects the pupils who had slept. First get the missing fact into the log.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Three claims — core"}</H3>
<Prose>Judge each sentence: (a) “We asked for 900 and it got 900, so it understands the goal.” (b) “Our transformer beats cloning by 20 points.” (c) “A longer context can only help.”</Prose>
<details><summary>Hint</summary><Prose>What else would have produced the same observation?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Copying the episodes that got 900 gives the same result. One would have to ask for many numbers, and for one that few or no episodes have.</Prose><Prose>(b) Missing: a clone of the best episodes and a small network with the number. Either might give the same 20 points. Also missing: runs, intervals and how each was tuned.</Prose><Prose>(c) No. In section 4 the rule that saw everything so far received 9, where the one that saw only the present received 21. The past can tie the model to the kind of episode it has recognised.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. A new writer — deeper, with code"}</H3>
<Prose>On the steady street, replace the writer <em>both</em> in <em>whole</em> by <em>hasty</em>, with the same share of 0.1. This writer plays at the Station in half-hours 0 and 1, walks on in 2, and plays at the Bridge from then on. Before you run anything, write down the highest number in the endless notebook and what you will receive when you ask for 18, for 21 and for 12. Then add the writer to <code>street.py</code> and check with <code>AskTable</code>. If you want more, train the network of section 6 on it.</Prose>
<details><summary>Hint</summary><Prose>Add up the coins of one evening without slips. What happens to a number between two logged ones or above all of them?</Prose></details>
<details><summary>Solution</summary><Prose>Without a slip the evening makes 2 · 3 + 4 · 3 = 18, and nobody makes more. So 18 receives 18. 21 has no pages, the nearest number is 18, and the table again receives 18. 12 receives 12.</Prose>
<CodeBlock language="python" filename="hasty.py">{`import street
old = street.habit

def habit(writer, half_hour, place, late_at_station):
    if writer == "hasty":
        if place == street.STATION:
            return street.PLAY if half_hour < 2 else street.ON
        return street.PLAY if place == street.BRIDGE else street.BACK
    return old(writer, half_hour, place, late_at_station)

street.habit = habit
street.NOTEBOOKS["hasty"] = ({"early": .2, "late": .5, "hasty": .1, "opera": .2}, False, False)

from ask_table import AskTable
table = AskTable("hasty")
print("highest", table.logged(0, street.STATION, table.start)[-1])
print([round(table.received(ask), 2) for ask in (12, 18, 21)])`}</CodeBlock>
<Output file="hasty.py: output">{`highest 18
[12.0, 18.0, 18.0]`}</Output></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2106.01345">Chen, Lu and colleagues (2021), Decision Transformer: Reinforcement Learning via Sequence Modeling</a>. Read sections 2 to 5 after section 6 of this lesson. Section 5 asks many of our questions.</li>
<li><a href="https://arxiv.org/abs/2206.01079">Brandfonbrener, Bietti, Buckman, Laroche and Bruna (2022), When does return-conditioned supervised learning work for offline reinforcement learning?</a> Its small examples are close to our street. Read it after section 9.</li>
<li><a href="https://arxiv.org/abs/2112.10751">Emmons, Eysenbach, Kostrikov and Levine (2022), RvS: What is Essential for Offline RL via Supervised Learning?</a> A model of asking which part does the work.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2106.01345">Decision Transformer</a>: main text, appendices A and B; tables 3 and 4. <a href="https://github.com/kzl/decision-transformer/tree/e2d82e68f330c00f763507b3b01d774740bee53f">Authors’ code</a>, commit e2d82e68: the return-to-go and evaluation files.</li>
<li><a href="https://arxiv.org/abs/2112.10751">RvS</a>: main text and table 1.</li>
<li><a href="https://arxiv.org/abs/2210.07105v4">Tarasov and colleagues, CORL: Research-oriented Deep Offline Reinforcement Learning Library</a>, version 4 (26 October 2023): table 1.</li>
<li><a href="https://arxiv.org/abs/2205.15967">Paster, McIlraith and Ba (2022), You Can’t Count on Luck</a>: ESPER. Read in part: sections 1 to 3 and the results table.</li>
<li><a href="https://arxiv.org/abs/2206.01079">Brandfonbrener and colleagues (2022)</a>: main text and appendix B; proofs not checked.</li>
<li><a href="https://arxiv.org/abs/2305.14550">Bhargava, Chitnis, Geramifard, Sodhani and Zhang (2024), When should we prefer Decision Transformers for Offline Reinforcement Learning?</a> Read in part.</li>
<li><a href="https://arxiv.org/abs/2507.10174">Omori, Dong and Ross (2025), Should We Ever Prefer Decision Transformer for Offline Reinforcement Learning?</a> Workshop paper: main text and table 1.</li>
<li><a href="https://arxiv.org/abs/2106.02039">Janner, Li and Levine (2021), Offline Reinforcement Learning as One Big Sequence Modeling Problem</a>: the Trajectory Transformer. Read in part.</li>
<li><a href="https://arxiv.org/abs/2205.09991">Janner and colleagues (2022), Planning with Diffusion for Flexible Behavior Synthesis</a>, and <a href="https://arxiv.org/abs/2211.15657">Ajay and colleagues (2022), Is Conditional Generative Modeling all you need for Decision-Making?</a> Abstracts and introductions read.</li>
<li><a href="https://arxiv.org/abs/2202.05607">Zheng, Zhang and Grover (2022), Online Decision Transformer</a>. Read in part.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now work out a return-conditioned policy from counts; show with one true mean why a lucky number picks a poor action; say why a return does not join two halves in general; lay out the tokens, the mask and the loss of a Decision Transformer; move the number in the loop, with and without a discount; and name the simple rivals that such a model must be compared with. If you also read section 7, you can keep torn pages from getting a wrong number.</Prose>
<Prose>Where this leads: <a href={iql}>IQL (Implicit Q-Learning)</a> joins halves by passing values back inside the notebook. <a href={imitation}>Inverse RL & Imitation Learning (GAIL, DAgger, BC)</a> studies copying itself and how its mistakes grow. <a href={pomdp}>Partial Observability, Belief States & Recurrent Policies</a> is about what to carry along when the present does not show everything.</Prose>
</section>
</div> };
