import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BoardFigure, FutureFigure, GivenFigure, LoopFigure, MuZeroFigure, RoundsFigure, RunsFigure, ScoreFigure, StagesFigure, ThirdMoveFigure, VisitsFigure } from '../../components/lesson-labs/alphazero-reading-flow/AzrFigures.jsx';
import { FutureLab, LookLab, PriorLab, RepeatLab } from '../../components/lesson-labs/alphazero-reading-flow/AzrLabs.jsx';
import { Table } from '../../components/lesson-labs/alphazero-reading-flow/AzrShared.jsx';
import { outputs } from '../alphazero-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/alphazero/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Branch = ({ title, next, children }) => <section className="azr-branch" aria-label={`Deeper branch: ${title}`}><p className="azr-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="azr-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const iteration = topic('value-iteration-policy-iteration'), exploration = topic('exploration-vs-exploitation-greedy-ucb-thompson-sampling'), gradients = topic('policy-gradient-methods-reinforce-a2c'), marl = topic('multi-agent-rl-marl'), model = topic('model-based-rl-dreamer-muzero-world-models'), selfplay = topic('self-play-population-based-training'), contracts = topic('rl-environment-contracts-termination-evaluation'), safe = topic('safe-rl-constrained-mdps'), rewards = topic('process-reward-models-prm-vs-outcome-reward-models-orm'), recurrent = topic('r2d2-agent57-atari-scale-rl');

export const sections = [['1-a-board-small-enough-to-know', '1. A board small enough to know'], ['2-one-look-ahead-go-open-judge-carry-back', '2. One look ahead: go, open, judge, carry back'], ['3-three-voices-in-one-score', '3. Three voices in one score'], ['4-where-the-visits-went', '4. Where the visits went'], ['5-when-looking-makes-it-worse', '5. When looking makes it worse'], ['6-again-and-again', '6. Again, and again'], ['7-looking-ahead-in-a-place-without-a-board', '7. Looking ahead in a place without a board'], ['8-five-learners-on-the-small-board', '8. Five learners on the small board'], ['9-the-loop-line-by-line', '9. The loop, line by line'], ['10-four-systems-and-what-each-was-given', '10. Four systems, and what each was given'], ['11-what-does-not-come-with-you', '11. What does not come with you'], ['practice', 'Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Landmark RL Systems (AlphaGo, AlphaZero & MuZero)', readTime: '~60 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="azr-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Improving a policy with its own values, as in Value Iteration & Policy Iteration; the idea of a bonus for what was tried little, as in Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling). For sections 8 and 9: Policy Gradient Methods (REINFORCE, A2C). No knowledge of Go or chess is needed.">Carry out a tree search by hand, turn its visits into a better policy, and say when that policy is worse. Explain what happens when a search and a guess improve each other again and again, and what stops them. Write the training targets of AlphaZero and MuZero. Read the famous results with their conditions, and say what does not carry over to other problems.</LessonIntro>

<Prose opening="exploration">In the first lab, stop after simulation 4 and again after 5, and see what one true end does to the scores. In the second, make the good move nearly invisible and then change what the others are worth. In the third, compare 4 simulations from both starts. In the last, switch the wrong arrows on.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 8, 10 and 11, and skip the deeper branches in sections 5, 7 and 10. Section 9 explains the program.</Prose>

<Prose>On a night train, Alma and Bruno drop discs into a small wooden board. Three in a line wins. Alma has never played on this board. She has a hunch about every move, but her hunches are often poor, and there is nobody to ask. She can only try moves in her head: I go here, Bruno goes there. When she stops, she has to judge the place that she reached, and for that she has the same poor hunches. Can a poor guess, used many times, give a better one? And if the better guess becomes her new hunch and she starts again, where does it end?</Prose>
<BoardFigure />

<H2>{"1. A board small enough to know"}</H2>
<Prose>Alma (A) always begins. A disc falls to the lowest free place of its slot. Three discs of one player in a line win: level, upright or diagonal. If all twelve places are full and nobody has three, the game is a draw. A draw is an ending like any other. It counts 0, and nothing comes after it.</Prose>
<Prose>We invented this board because it is small. It has 4,707 positions in which the game is still open, and a program can work backwards from the ends and find the true result of each. It does that in a moment. <strong>Nobody needs a learning program here.</strong> That is the use of this board: every guess can be checked against the truth. Nobody can do that for Go.</Prose>
<Prose>Alma knows none of this. Her <strong>hunch</strong> has two parts, and you can work out both by hand.</Prose>
<ul>
<li><strong>A chance for each move.</strong> Count the possible lines through the place where the disc would land. There are 10 lines on the whole board. The chance of a move is its count divided by the sum of the counts of all open slots.</li>
<li><strong>A value for each position</strong>, a guess of the result for the player to move: 1 for a win, 0 for a draw, −1 for a loss. Count the lines in which only the player to move has discs, subtract those in which only the other has, and divide by 10.</li>
</ul>
<Prose>We write <M>{"\\text{prior}(a \\mid s)"}</M> for the chance of move <M>{"a"}</M> in position <M>{"s"}</M>, because it comes before any search, and <M>{"V(s)"}</M> for the value.</Prose>
<Prose>On the empty board the chances are 0.1, 0.4, 0.2 and 0.3. The favourite is slot 2, and that is the one winning first move. So the hunch starts well. The trouble comes later. Here is Alma’s third move, after the discs went to slots 2, 4, 2 and 2:</Prose>
<ThirdMoveFigure />
<Prose>Only slot 1 still wins, and the hunch gives it a chance of 0.143. It prefers slot 4, and slot 4 loses.</Prose>
<Prose>How good is a hunch, or any other way to choose? Two measures, always together:</Prose>
<ul>
<li><strong>Share of right choices</strong> (<code>share_best</code>). In 2,416 positions some open slot is worse than the best one. We call them <strong>decision positions</strong>. The share tells in how many of them the chosen slot is a best one. A blind draw among the open slots gets 0.448. The hunch gets 0.703.</li>
<li><strong>Result lost</strong> (<code>lost_result</code>). Let the player choose all its moves this way, against an opponent who always finds the best answer. How much of the true result is given away? From a win to a loss it is 2 points. <a href={marl}>Multi-Agent RL</a> called this the gap to the best answer. Here the role is fixed.</li>
</ul>
<Prose>From the empty board the hunch gives away the whole 2 points when it plays first: the third move above does it. The second player can lose nothing there, because with best play they have already lost. So we also average the loss over the 16 positions with two discs, and over both roles. The hunch loses 0.781 there.</Prose>
<Prose>How hard is this board for a search? Not very. A search with 64 tries for each move, even chances and random games as its judge learns nothing at all, and it finds a best slot in about 99% of the decision positions. The second measure is less kind: in ten repeats it lost between 0.062 and 0.281 after two discs, and in five of them it gave something away from the empty board. Keep both in mind. Later sections will show how a search and a guess can improve each other. They will not show that this board needed it.</Prose>
<Prose>So Alma looks ahead. Which moves should she try first?</Prose>

<H2>{"2. One look ahead: go, open, judge, carry back"}</H2>
<Prose>She builds a <strong>tree</strong> in her head. The top is the position on the table. Every move leads to a new place in the tree. She does not build it all at once. She adds one place at a time, and each addition is one <strong>simulation</strong>. It has four stages:</Prose>
<StagesFigure />
<ol>
<li><strong>Go down.</strong> From the top, choose a move, then an answer, and so on, as long as the places are already in the tree. The next section says how to choose.</li>
<li><strong>Open.</strong> The first move that leads outside the tree opens one new place. The chances of its moves are written down.</li>
<li><strong>Judge.</strong> Ask the hunch for the value of the new place. If the move ended the game, no hunch is needed: the result is known.</li>
<li><strong>Carry back.</strong> Take the number up the path. Every move on it counts one more visit and adds the number to its sum.</li>
</ol>
<Prose>The books call them selection, expansion, evaluation and backup, and the whole thing <strong>Monte Carlo tree search</strong>. The name comes from older programs that judged a place by playing random games from it. Here no game is played to the end, and nothing is random.</Prose>
<Prose>One detail causes most of the bugs. The hunch speaks for the player <em>to move</em>. What is +0.2 for Bruno is −0.2 for Alma. So the number <strong>changes its sign at every step up</strong>. Bruno, in his places of the tree, looks for what is good for Bruno.</Prose>
<FlowCheck prompt="A new place lies three moves below the top, and the hunch gives it 0.3. What is that for the player at the top?">−0.3. After three moves the other player is to move. The sign turns three times.</FlowCheck>
<Prose>A tree with three or four moves at each place grows fast. In Go there are about 250. She cannot look everywhere. Where is the next simulation best spent?</Prose>

<H2>{"3. Three voices in one score"}</H2>
<Prose>In each place, count the visits <M>{"N(s, a)"}</M> of every move, inside this one search. Let <M>{"Q(s, a)"}</M> be the mean of the numbers that came back through it, seen by the player who moves there. The simulation takes the move with the highest score:</Prose>
<Equation>{"\\begin{aligned}\\text{score}(a) = {}& Q(s, a)\\\\ &+ c_{\\text{puct}}\\,\\text{prior}(a \\mid s)\\,\\frac{\\sqrt{1 + \\sum_b N(s, b)}}{1 + N(s, a)}\\end{aligned}"}</Equation>
<Prose>Three voices speak in it:</Prose>
<ul>
<li><strong>The guess</strong>, <M>{"\\text{prior}(a \\mid s)"}</M>. It decides who is tried first.</li>
<li><strong>The count</strong>, <M>{"N(s, a)"}</M> below the line. Each visit makes the bonus of that move smaller. The square root above the line grows with the visits of all moves, so a neglected move slowly gets its turn.</li>
<li><strong>The experience</strong>, <M>{"Q(s, a)"}</M>. As the bonus shrinks, it takes over. A move without a visit has <M>{"Q = 0"}</M>.</li>
</ul>
<Prose>The number <M>{"c_{\\text{puct}}"}</M> sets the weight of the bonus. We use 1.25. If two scores are equal, the lower slot is taken. The rule is called <strong>PUCT</strong>. You know its parent, <a href={exploration}>UCB</a>: there the bonus has a logarithm and no guess in it. Here the guess multiplies. A move with chance 0 would never get a bonus, however long the search runs.</Prose>
<Prose>Now one search by hand. Call this position P, after slots 1, 3, 3 and 2. Alma is to move, and slot 3 is full:</Prose>
<CodeBlock kind="output" language="text" filename="position P">{`  .   .
  .   .
. . A .
A B B .`}</CodeBlock>
<Prose>Bruno threatens to complete the lower row in slot 4. Alma’s chances for slots 1, 2 and 4 are 0.125, 0.5 and 0.375. So she likes slot 2. In truth slots 1 and 2 lose and slot 4 wins.</Prose>
<Table caption="Eight simulations from P. Values are for Alma." headings={['Simulation', 'slots tried', 'judged by', 'value', 'visits of 1, 2, 4', 'means of 1, 2, 4']} rows={[['1', '2', 'hunch', '+0.3', '0, 1, 0', '–, 0.3, –'], ['2', '2, 2', 'hunch', '+0.1', '0, 2, 0', '–, 0.2, –'], ['3', '4', 'hunch', '+0.3', '0, 2, 1', '–, 0.2, 0.3'], ['4', '4, 2', 'hunch', '0', '0, 2, 2', '–, 0.2, 0.15'], ['5', '2, 4', 'Bruno has three', '−1', '0, 3, 2', '–, −0.2, 0.15'], ['6', '4, 4', 'hunch', '0', '0, 3, 3', '–, −0.2, 0.1'], ['7', '1', 'hunch', '+0.1', '1, 3, 3', '0.1, −0.2, 0.1'], ['8', '4, 2, 2', 'Alma has three', '+1', '1, 3, 4', '0.1, −0.2, 0.325']]} />
<Prose>Follow simulation 3. Slot 2 has a mean of 0.2 and a bonus of <M>{"1.25 \\cdot 0.5 \\cdot \\sqrt{3}/3 = 0.361"}</M>, together 0.561. Slot 4 has no visit: <M>{"0 + 1.25 \\cdot 0.375 \\cdot \\sqrt{3}/1 = 0.812"}</M>. Slot 4 gets the simulation.</Prose>
<ScoreFigure />
<Prose>Up to simulation 4 the hunch has only talked to itself. Then the fifth goes to slot 2 and finds Bruno’s answer in slot 4: three in a row. That is not an opinion. It is a true end, and it pulls the mean of slot 2 from 0.2 down to −0.2. The eighth finds a true win for Alma. <strong>The rules know something that the hunch does not</strong>, and the search is how it gets in.</Prose>
<LookLab />
<Prose>After ten simulations the visits are 1, 3 and 6. Which move does the tree recommend?</Prose>

<H2>{"4. Where the visits went"}</H2>
<Prose>The one with the most <em>visits</em>, not the one with the highest mean. A mean can rest on one lucky look. Visits pile up only on a move that keeps its good mean while it is looked at again and again.</Prose>
<Prose>The visits even give a whole policy. Take each move with a chance that follows its share of the visits:</Prose>
<Equation>{"\\pi_{\\text{search}}(a \\mid s) = \\frac{N(s, a)^{1/\\tau_{\\text{visit}}}}{\\sum_b N(s, b)^{1/\\tau_{\\text{visit}}}}"}</Equation>
<Prose>With <M>{"\\tau_{\\text{visit}} = 1"}</M> these are the plain shares: 0.1, 0.3 and 0.6 after ten simulations. A smaller <M>{"\\tau_{\\text{visit}}"}</M> favours the leader: at 0.5 they are 0.02, 0.20 and 0.78. Towards 0 only the most visited move is left.</Prose>
<VisitsFigure />
<Prose>Alma’s first guess put the highest chance on a losing slot. The visits put it on the winning one. The guess went in, a better guess came out. Was that luck? Let the same search run from all 2,416 decision positions:</Prose>
<Table caption="Search with the hunch, over all decision positions. The average result is the true result of a move drawn from the visits; without a search it is 0.090. Last column: result lost after two discs; without a search it is 0.781." headings={['Simulations', 'share of right choices', 'average result', 'better than the hunch in', 'worse in', 'result lost']} rows={[['1', '0.703', '0.311', '70.5%', '28.6%', '0.781'], ['2', '0.712', '0.340', '71.1%', '19.7%', '0.781'], ['4', '0.792', '0.383', '75.2%', '11.6%', '0.750'], ['8', '0.925', '0.469', '94.0%', '3.6%', '0.469'], ['16', '0.962', '0.540', '97.6%', '2.0%', '0.438'], ['64', '0.990', '0.629', '99.4%', '0.6%', '0.188'], ['128', '0.997', '0.663', '99.8%', '0.2%', '0.094']]} />
<Prose>So the first question of the opening has an answer: <strong>yes, mostly</strong>. Both measures get better with more simulations. One thing does not change in this table: from the empty board, Alma still gives away the whole 2 points in every row, because of her third move. Read the first row with care, though. One simulation is no search. It puts all the weight on the favourite, and that alone lifts the average. The share of right choices and the result lost stay exactly where they were.</Prose>
<Prose>Where does the gain come from? Take Alma’s hunch away: even chances, and the value 0 everywhere. Now the search knows nothing but the rules and the ends. With 16 simulations it still gets 0.915, with 64 it gets 0.978. On this board a true end is never far away. In Go it is. There a search of this size almost never meets one, and nearly everything depends on the judge.</Prose>
<Prose>One measure alone would mislead us here. That blind search with 16 simulations is right in 91.5% of the positions, and it still gives away the whole 2 points from the empty board. One wrong move in the right place is enough.</Prose>
<Prose>And the table has one more column. In some positions the search made the guess worse. When?</Prose>

<H2>{"5. When looking makes it worse"}</H2>
<Prose><strong>Too few simulations.</strong> Look at P again. A move drawn from the hunch has a true average result of −0.25. After one or two simulations all visits are on slot 2, and the average is −1. After four it is 0, after five −0.2, after ten 0.2. It got worse before it got better. In the third-move position of section 1 the visits lie on the wrong slot for much longer. At 16 and at 64 simulations slot 4 still leads. Slot 1 leads for good only from simulation 187 on, or from 206 if equal scores go to the highest slot instead of the lowest.</Prose>
<Prose><strong>A guess that hides the good move.</strong> Suppose one move is worth 1, with a chance of 0.01. Three others share the rest. When is the good one first tried? That depends on the others. If they are worth −0.5, at simulation 4: everything else disappoints, so even a tiny bonus wins. If they are worth 0, at about simulation 100. If they are worth 0.5, only after about 1,800. <strong>A hidden move is found when the rest looks bad, and stays hidden when the rest looks fine.</strong></Prose>
<PriorLab />
<Prose>AlphaZero therefore mixes some random noise into the chances at the top of the tree while it trains. A share <M>{"\\text{mix\\_noise} = 0.25"}</M> of the chances is replaced by a random split. (The split is drawn from a Dirichlet distribution. A number <code>conc</code> says how even it is.) That buys a look. It does not buy a gain. Give the saving move of P a chance of only 0.01. With noise and 8 simulations it was tried in 73.5% of 1,000 searches, and it had the most visits in none of them. With 16 it had the most visits in all of them.</Prose>
<Prose><strong>A judge that is wrong in the same way everywhere.</strong> Build a value that is right about nearly everything, only too timid: 0.6 times the truth. Now give it one blind spot. Whenever the player to move faces two threats at once and is lost, it says +0.6. That happens in 518 positions. Now search from the position after slots 3 and 3, where only slot 2 wins:</Prose>
<Table caption="Visits of the four slots after slots 3 and 3. Slot 3 is full." headings={['Simulations', 'with the blind spot', 'without it']} rows={[['4', '2, 1, –, 1', '1, 3, –, 0'], ['16', '7, 2, –, 7', '2, 13, –, 1'], ['64', '7, 50, –, 7', '5, 54, –, 5']]} />
<Prose>Slot 2 sets up two threats, and the judge says that Bruno is then fine. Sixteen simulations ask the same wrong judge again, so they agree with it. More looking with the same error is not more evidence. At 64 the search has gone past the blind spot to the true ends, and there it finds the win. If no end is within reach, nothing corrects the error. Section 10 shows a real case of the same shape.</Prose>
<Branch title="is an improvement ever promised?" next="6. Again, and again">
<Prose>The improvement step of <a href={iteration}>policy iteration</a> comes with a proof, because it uses true values. This search has rough values and few looks, and visit counts come with no such promise. Take three moves worth 0, 0 and 1 with chances 0.5, 0.3 and 0.2. The guess alone earns 0.2 on average. Two simulations visit only the first two moves, and the visits earn 0.</Prose>
<Prose>Danihelka and others (2022) proposed another choice at the top of the tree: try a sample of the moves without repeating one, and make a training target from their values. They prove an improvement on average <em>if the values are right</em>. The method is called <strong>Gumbel MuZero</strong>. It is meant for searches with few simulations.</Prose>
<Prose>What do the visits do, then? Grill and others (2020) showed that they come close to the answer of a well-known problem: make the average value as large as possible, and pay for every step away from the first guess. The price falls as the simulations grow. With few, the visits stay near the guess. With many, the values decide.</Prose>
</Branch>
<Prose>So a search usually turns Alma’s hunch into a better one. What if she does not throw the better one away?</Prose>

<H2>{"6. Again, and again"}</H2>
<Prose>Search every position. Then make the shares of the visits the <em>new chances</em> of that position, and the mean of all numbers that came back the <em>new value</em>. Search everything again with the new hunch. We call this the <strong>table loop</strong>, because it keeps one row for each position.</Prose>
<RepeatLab />
<Table caption="Share of right choices after each round. Start: Alma’s hunch. Last column: result lost as first player from the empty board. Equal scores go to the lowest slot, here and in the next two tables." headings={['Simulations', 'round 0', '1', '2', '4', '20', 'lost at the end']} rows={[['1', '0.703', '0.703', '0.703', '0.703', '0.703', '2'], ['2', '0.703', '0.712', '0.744', '0.746', '0.747', '2'], ['4', '0.703', '0.792', '0.914', '0.934', '0.936', '2'], ['16', '0.703', '0.962', '0.995', '1.000', '1.000', '0']]} />
<Prose>With 16 simulations a round, four rounds are enough under our rule for equal scores: every position is right. The errors do not vanish everywhere at once. The next drawing sorts them by the number of discs on the board.</Prose>
<RoundsFigure />
<Prose>With one simulation nothing can change: the favourite is confirmed for ever. With 4, the loop from Alma’s hunch stops at 0.936. Is 4 simply too few? Start the same loop from even chances and the value 0. It ends at 0.956. That start knows less, and it ends with the higher share of right choices. <strong>What held the loop back was a poor hunch</strong> that 4 simulations could not overrule.</Prose>
<Prose>Is repeating worth it, or would one long search do as well? For each position, four rounds of 16 cost the same as one search of 64:</Prose>
<Table caption="The same start, two ways to spend simulations. Total: over all 4,707 positions." headings={['Spent for each position', 'share of right choices', 'lost from the empty board', 'total']} rows={[['one search of 64', '0.990', '2', '301,248'], ['one search of 128', '0.997', '2', '602,496'], ['one search of 256', '0.999', '0', '1,204,992'], ['four rounds of 16', '1.000', '0', '301,248']]} />
<Prose>With 64 simulations for each position, four rounds of 16 ended better than one search of 64 on this board, by both measures. But look at the bill. The loop searched <em>every</em> position. A player who only wants to win tonight’s game needs a few moves: even with 256 simulations for each of six moves that is 1,536 in all. Repeating pays if the better hunch will be used many times.</Prose>
<Prose>What carries the gain from round to round, the new chances or the new values? Replace only one of them:</Prose>
<Table caption="The table loop from Alma’s hunch with only one part replaced. Share of right choices, and result lost from the empty board." headings={['Simulations', 'only the chances', 'only the value', 'both']} rows={[['4, after 20 rounds', '0.809, loses 2', '0.913, loses 2', '0.936, loses 2'], ['16, after 4 rounds', '0.983, loses 2', '0.990, loses 0', '1.000, loses 0']]} />
<Prose>By the share of right choices, the new values do more here than the new chances.</Prose>
<Prose><strong>How much of this hangs on our rule for equal scores?</strong> On a small board many scores are exactly equal. We also gave them to the highest slot, and to a random one in ten repeats. With the highest slot, four rounds of 16 end at 0.9996 and still lose 1 point from the empty board. So does one of the ten random repeats. The loops with 4 simulations change as well: from the hunch they then lose 1 point and not 2, and from the even start they lose 1 in most cases and not 0. Three things hold under every rule we tried. Four rounds of 16 beat one search of 64, which never gets above 0.990 and always loses 2. The even start ends with a higher share than the hunch. And replacing only the values gives a higher share than replacing only the chances.</Prose>
<Output file="ties.py: part of the output">{outputs.ties}</Output>
<Prose>Why do the values carry so much? This is how it works: a search near the ends meets true results. Its mean goes into the value of that position. In the next round, a search from one or two moves earlier finds this better value and need not reach the end itself. <strong>Knowledge moves back from the ends towards the first move.</strong> It is <a href={iteration}>policy iteration</a> with a search as the improvement step, and without the proof.</Prose>
<H3>{"From a table to a network"}</H3>
<Prose>For Go no table can hold all positions, and nobody can search them all. AlphaZero changes three things:</Prose>
<ul>
<li>A <strong>network</strong> gives the chances and the value. What it learns in one position also changes its answers in others.</li>
<li>The positions come from <strong>games against itself</strong>. At every move it searches and then plays a move drawn from the visits.</li>
<li>The value learns from the <strong>result of the game</strong>, not from the mean of the search.</li>
</ul>
<LoopFigure />
<Prose>Take one stored move: position P after ten simulations. Alma draws slot 4 and later wins. The targets are the shares of the visits, 0.1, 0.3 and 0.6, and the result for the player to move, <M>{"\\text{result} = 1"}</M>. For the next position, where Bruno is to move, the result is −1. The network is pulled towards both:</Prose>
<Equation>{"\\begin{aligned}\\text{loss} = {}& \\big(\\text{result} - V(s)\\big)^2\\\\ &- \\sum_a \\pi_{\\text{search}}(a \\mid s)\\,\\ln \\text{prior}(a \\mid s)\\end{aligned}"}</Equation>
<Prose>If Alma’s hunch were the network, the first part would be <M>{"(1 - 0.1)^2 = 0.81"}</M>. The second is <M>{"-(0.1 \\ln 0.125 + 0.3 \\ln 0.5 + 0.6 \\ln 0.375) = 1.004"}</M>. It cannot fall below 0.898, even for a perfect copy of the visits, because the visits themselves are spread out. AlphaZero adds a small pull of all weights towards 0.</Prose>
<Prose>The result is the whole return: no reward comes before the end and there is no value after it. A draw gives 0 and ends the game. A game that is stopped from outside is another matter. AlphaZero stopped very long games. In chess and shogi it scored them as draws, in Go it counted the board. These are rules of its training, not of the games. <a href={contracts}>RL Environment Contracts</a> explains the difference.</Prose>
<Prose>Notice what is <em>not</em> among the targets: which move is truly best. Nobody tells the network. It learns from its own search, and the search learns from the rules. Does the search need the rules?</Prose>

<H2>{"7. Looking ahead in a place without a board"}</H2>
<Prose>What does the search really use? It never looks at the picture of the board. It asks four things of a place: which moves are open, where each of them leads, whether it ends the game with which result, and what the hunch says.</Prose>
<Prose>So let us throw the boards away. Give two positions the same number if the same slots are open, the same moves end the game with the same result, and every other move leads to the same number. We work it out backwards from the full board. The number stands for everything that can still happen, so we call it a <strong>future number</strong> (<code>future_id</code>).</Prose>
<FutureFigure />
<Prose>These boards look different, and one future is left in all of them. The 4,707 positions shrink to 2,074 future numbers. The largest group holds 161 boards. Now keep only a list: from this number, this slot leads to that number, or to an end. No discs, no lines, no rule about three in a row. Can Alma still search?</Prose>
<FutureLab />
<Prose>Without wrong arrows the visits agree, and they do so from all 4,707 positions, checked with 8 and with 32 simulations. This must be so: the search received the same answers to its four questions. It holds if the hunch treats all boards of one number alike, as even chances and the value 0 do. Alma’s own hunch does not. In 306 of the 637 groups with more than one board it gives them different chances or values.</Prose>
<Prose>This is the aim of <strong>MuZero</strong>. A place in its tree is a list of numbers that means nothing to a person. It has three functions:</Prose>
<MuZeroFigure />
<ul>
<li><strong>encode</strong> turns what was seen so far into an inner state, <M>{"\\text{inner}_0"}</M>.</li>
<li><strong>advance</strong> takes an inner state and a move, and gives a reward and the next inner state. It stands where the rules stood.</li>
<li><strong>predict</strong> reads chances and a value from an inner state.</li>
</ul>
<Prose>No target asks what the next board looks like. After five imagined steps, the moves that were really played, the outputs must match what really came: the rewards, the visit shares of the search at that time, and the later result. <a href={model}>Model-Based RL</a> explains why such a model can be useful although it cannot draw a single picture.</Prose>
<Table caption="One stored step, two networks." headings={['Part', 'AlphaZero', 'MuZero']} rows={[['places in the tree', 'made by the rules', 'made by advance'], ['target for the chances', 'shares of the visits', 'the same, at each of the unrolled steps'], ['target for the value', 'result of the game', 'board games: the result. Atari: ten real rewards, then the value of a later search'], ['target for the reward', 'none', 'the reward that came'], ['never a target', 'which move is truly best', 'the best move, and what the next picture looks like']]} />
<Prose>Do not take our numbers for MuZero. <strong>We made them from the true rules, and they have no errors.</strong> MuZero has to learn its arrows from play, and it learns them only roughly. It also gets less help inside the tree. It knows which moves are allowed only at the top, and nothing tells it that a game is over: places after the end are trained to stay where they are. And MuZero still plays its real games in the real game, which enforces the rules. We have not trained a MuZero here.</Prose>
<Prose>What do errors in the arrows cost? We bent some of them on purpose, to another number with as many discs and the same open slots:</Prose>
<Table caption="Search in future numbers with wrong arrows, judged on the true board: share of right choices / result lost after two discs. Five draws of the faults each. These are our own faults, not MuZero’s." headings={['Wrong arrows', '16 simulations', '64 simulations']} rows={[['none', '0.915 / 0.938', '0.978 / 0.375'], ['about 5%', '0.897 to 0.913 / 0.906 to 0.969', '0.953 to 0.969 / 0.312 to 0.469'], ['about 20%', '0.858 to 0.877 / 0.906 to 0.969', '0.894 to 0.916 / 0.594 to 0.719']]} />
<Prose>By the share, every draw with faults did worse than the search without them. The result lost says less when few arrows are wrong: it is higher in some draws and lower in others. With one arrow in five wrong and 64 simulations, both measures are worse in all five draws. Looking longer still helps, but it does not make up for the faults.</Prose>
<Branch title="old games, searched again, and what the search is for" next="8. Five learners on the small board">
<H3>{"Searching old positions again"}</H3>
<Prose>The visits of a stored position came from an old network. Search the position again with today’s network, and store the new visits instead. MuZero’s authors call it <strong>Reanalyze</strong>. In that variant, 80% of the updates used freshly searched targets, and fewer new games were needed. What can be refreshed? The visits, and a value that came out of a search. The rewards and the result cannot. They belong to the game that was really played.</Prose>
<H3>{"Is it the search?"}</H3>
<Prose>MuZero’s authors made a controlled test in one Atari game, Ms. Pacman. They kept the network and replaced the objective by one from <a href={recurrent}>R2D2</a>: action values, as in Q-learning, and no search in training or at play. It reached the final score of R2D2, learned more slowly than MuZero and ended much lower. This is one game, and the change took away the target, the outputs and the search together. That the search gives a stronger learning signal is the authors’ guess, and they call it one.</Prose>
<Prose>In the same game they also changed only the number of simulations in training. More were better, and even 6 gave a useful policy, although 6 is less than the number of actions.</Prose>
</Branch>
<Prose>Back to a board with rules. What happens when a network has to learn this one from its own games?</Prose>

<H2>{"8. Five learners on the small board"}</H2>
<Prose>Now a small network takes over the hunch. It has two hidden layers of 128 numbers, it reads the discs, and it starts with random weights. It plays only against itself, 150 rounds long. Five versions, ten runs each:</Prose>
<Table caption="The five learners. For the same run number all five start with the same weights." headings={['Learner', 'simulations for each move', 'games in a round', 'a game starts', 'learns from']} rows={[['A', '16', '32', 'with 0 to 6 random moves', 'the last 10 rounds'], ['B', '4', '32', 'the same', 'the last 10 rounds'], ['D', 'none', '320', 'the same', 'each move once'], ['E', '16', '32', 'always on the empty board', 'the last 10 rounds'], ['E-all', '16', '32', 'always on the empty board', 'all rounds so far']]} />
<Prose>D is a <a href={gradients}>policy gradient</a>: it makes moves that led to a win more likely, compared with what its value expected. The random opening moves are not learned from. The step size of A, B, D and E was chosen on two other runs each, out of five sizes. A learns with 0.003, B and E with 0.001, D with 0.01, and E-all takes the size of E.</Prose>
<Prose>Before these runs we set a mark for success: right in at least 90% of the decision positions, <em>and</em> nothing lost from the empty board as first player. Here is the network alone, with no search when it chooses:</Prose>
<RunsFigure />
<RunsFigure score="lost2" />
<Prose><strong>Five of ten runs of A reached the mark, and no run of the others.</strong> All ten of A lose nothing from the empty board. The other five missed the 90%, by at most 2.4 points. The board is solved, so each score is exact. The intervals below speak only of the luck of training: other starting weights and other games.</Prose>
<Table caption="Network alone. Mean of the middle half of ten runs (interquartile mean, IQM), with a 95% interval." headings={['Learner', 'share of right choices', 'result lost after two discs', 'loses nothing from the empty board', 'network answers for a run']} rows={[['A', '0.902 [0.894, 0.911]', '0.019 [0.000, 0.053]', '10 of 10', '228,000'], ['B', '0.831 [0.822, 0.841]', '0.397 [0.347, 0.444]', '0 of 10', '98,000'], ['D', '0.828 [0.802, 0.846]', '0.209 [0.166, 0.259]', '8 of 10', '278,000'], ['E', '0.665 [0.622, 0.694]', '0.487 [0.450, 0.544]', '10 of 10', '355,000'], ['E-all', '0.797 [0.768, 0.818]', '0.294 [0.244, 0.322]', '10 of 10', '377,000']]} />
<Prose>Counts of ten runs are rough. The exact 95% interval for the chance behind them is 19% to 81% for 5 of 10, 0% to 31% for 0 of 10, 44% to 97% for 8 of 10, and 69% to 100% for 10 of 10.</Prose>
<Prose>Four comparisons were planned. In each of them both measures point the same way, and no interval of a difference holds 0. The first number is the difference in the share of right choices, the second the one in the result lost after two discs, where less is better.</Prose>
<ul>
<li><strong>More simulations (A and B).</strong> On this board, 16 simulations a move taught the network more than 4: +0.071 (95% interval 0.058 to 0.084) and −0.378 (−0.428 to −0.319). They also cost 2.3 times as many network answers. The two learners differ in their step size as well.</li>
<li><strong>Search and no search (A and D).</strong> On this board this loop did better than this policy gradient: +0.073 (0.053 to 0.101) and −0.191 (−0.244 to −0.134). D even used 22% more network answers. But the two differ in much more than the search: the target for the moves, ten times as many games for D, how often a move is used, how many updates are made, the step size, the noise at the top of the tree in A, and a term in D that rewards spread-out chances. So this compares two whole methods.</li>
<li><strong>Where the games start (A and E).</strong> With varied openings A did better: +0.237 (0.206 to 0.282) and −0.469 (−0.528 to −0.419). A and E also differ in the step size.</li>
<li><strong>What is kept (E-all and E).</strong> Keeping every round helped: +0.132 (0.089 to 0.181) and −0.194 (−0.266 to −0.147). Only this setting differs.</li>
</ul>
<Prose>Look at E again. It never loses the game from the empty board, and it is right in only 0.665 of the positions. A player who always starts in the same way and plays ever better against themselves sees ever fewer kinds of positions. Did E forget what it knew, or did it never see it?</Prose>
<Table caption="What the runs met, IQM of ten runs. Lost again: right at one of the checks after the position was met, and wrong at the end. A check came every ten rounds." headings={['Learner', 'decision positions ever met', 'right among those', 'right among the never met', 'met, right once, lost again']} rows={[['A', '42.0%', '94.4%', '87.3%', '4.1%'], ['E', '14.3%', '66.9%', '66.3%', '20.9%'], ['E-all', '15.1%', '86.8%', '78.3%', '5.9%']]} />
<Prose>E met only about one decision position in seven. But that alone explains nothing: at the end it was right in 66.9% of the positions it had met and in 66.3% of those it had not. Having been there did not go with a better answer. What stands out is the forgetting. Of the positions that E met, 20.9% were right once and wrong at the end.</Prose>
<Prose>E-all met hardly more positions and lost far fewer of them again. It was right in 86.8% of the met ones, and its answers in unseen positions were better as well. A met three times as many. So two changes helped here: vary the openings, and keep old games longer.</Prose>
<Prose>Finally, put a search in front of the finished networks, and compare with networks that learned nothing:</Prose>
<Table caption="The finished network with a search: share of right choices / result lost after two discs, IQM of ten runs. The last two rows have learned nothing. For the last one the least and the most of ten repeats are given." headings={['Hunch from', 'no search', '4 simulations', '16 simulations', '64 simulations']} rows={[['A', '0.902 / 0.019', '0.950 / 0.009', '0.983 / 0.000', '0.992 / 0.000'], ['B', '0.831 / 0.397', '0.895 / 0.375', '0.943 / 0.328', '0.962 / 0.316'], ['D', '0.828 / 0.209', '0.868 / 0.178', '0.924 / 0.131', '0.947 / 0.087'], ['E', '0.665 / 0.487', '0.755 / 0.463', '0.867 / 0.266', '0.918 / 0.188'], ['E-all', '0.797 / 0.294', '0.881 / 0.253', '0.957 / 0.128', '0.985 / 0.087'], ['untrained network', '0.379 / 0.997', '0.718 / 0.997', '0.918 / 0.897', '0.982 / 0.269'], ['even chances, one random game as judge', '–', '–', '0.954 to 0.963 / 0.281 to 0.656', '0.985 to 0.990 / 0.062 to 0.281']]} />
<Prose><strong>Is learning better than looking? The two measures disagree.</strong> By the share, looking wins: 64 simulations without any learning find a best move in about 99% of the positions, and the best single network alone, a run of A, in 93.1%. By the result lost, A wins. Alone, it loses 0.019 after two discs, and nothing from the empty board in ten of ten runs. The search with random games loses 0.062 to 0.281, and it gave something away from the empty board in five of ten repeats. This holds for A only: none of the other four networks alone does clearly better than that search. The share counts all positions alike. The result lost counts what happens on the way from the openings, and there one wrong move can cost the game. A together with 64 simulations has the best numbers of the table on both.</Prose>
<Prose><strong>Can learning hurt a search? Again it depends on the measure.</strong> With 16 simulations, E’s trained network has a lower share than the untrained network it started from, 0.867 against 0.918, and that in ten of ten runs. In the same ten runs it loses <em>less</em> after two discs, 0.266 against 0.897, and it gives nothing away from the empty board, where the untrained network always does. With 64 simulations B, D and E are each below their untrained start by the share, in ten of ten runs. By the result lost, D and E are better than their start in seven runs of ten, and B in three.</Prose>
<Prose>So with 16 simulations E became better on the way through real games, and worse over the whole board. We did not test why its share fell. One possible reason comes from section 5: a network that has seen few kinds of positions may still give one move nearly all the chance in the others, and the search then looks past the good one.</Prose>
<FlowCheck prompt="With 64 simulations, the untrained network finds a best move more often than A does without a search: 0.982 against 0.902. Why would you not expect the same in Go?">Our search meets true ends almost at once, so it can do without a good judge. In Go the ends are hundreds of moves away. A search from an untrained network would hardly ever meet one. (And even here A alone is ahead by the other measure: it loses 0.019 after two discs, the untrained network with its search 0.269.)</FlowCheck>

<H2>{"9. The loop, line by line"}</H2>
<Prose>The board and the search fit in one file. The search runs many trees side by side, one for each root. The four stages of section 2 are marked by numbers in the comments, although “go down” and “select” are one step there.</Prose>
<Program file="slot_board.py" />
<Prose>Three places deserve a slow look:</Prose>
<ul>
<li><code>reached[g] = -(…value[child])</code>. The value belongs to the player to move in the new place. The minus sign turns it into the view of the player who moved there. An end needs no minus: its result is already written for the player who moved.</li>
<li><code>np.where((length[g] - 1 - depth) % 2 == 0, 1, -1)</code>. The last move of the path keeps the number, the one above it gets the opposite, and so on.</li>
<li><code>if new.any()</code> comes after the test for ends. A finished game opens no place and asks for no value.</li>
</ul>
<Prose>With the hunch as its input the program prints the search of section 3:</Prose>
<Output file="look_ahead.py: part of the output">{outputs.trace}</Output>
<Prose>The learning loop puts a network in the place of the hunch. It plays 32 games in a round, stores every move, and then makes 20 updates of 128 stored moves each.</Prose>
<Program file="train_loop.py" />
<Prose>In <code>play</code> the line <code>final[game[end]] = …</code> writes every result as the first player sees it. The last line of that function turns it for the moves of the second player. In <code>train</code>, <code>p - all_target[i]</code> is the slope of the policy part of the loss with respect to the scores of the moves, and <code>2 * (v - all_result[i])</code> is the slope of the value part.</Prose>
<Prose>Because this board is small, we ask the network once in each round for all 4,707 positions and look the answers up. A real program asks for one place after another. The counts of network answers in section 8 are the places that a search or a game really needed.</Prose>
<Output file="train_loop.py: output for seed 1000">{outputs.oneRun}</Output>
<Prose>Test a new search before you train with it. These checks take a few seconds:</Prose>
<Program file="test_slot_board.py" />
<Prose>For larger problems, use a library. <a href="https://github.com/google-deepmind/mctx">mctx</a> by Google DeepMind runs such searches in JAX, for many positions at once. You give it three things: the answer of the network at the top, a function that makes one imagined step, and the number of simulations. The sketch follows its documentation. We have not run it.</Prose>
<CodeBlock language="python" filename="mctx: sketch, not run here">{`root = mctx.RootFnOutput(prior_logits=logits, value=value, embedding=inner_0)

def recurrent_fn(params, rng_key, action, inner):
    reward, inner_next = advance(params, inner, action)
    logits, value = predict(params, inner_next)
    out = mctx.RecurrentFnOutput(reward=reward, discount=discount,
                                 prior_logits=logits, value=value)
    return out, inner_next

output = mctx.gumbel_muzero_policy(params, rng_key, root, recurrent_fn,
                                   num_simulations=32)
output.action            # the move to play
output.action_weights    # the target for the chances`}</CodeBlock>
<Prose>For a game in which the players take turns, the sign has to turn here too. The library adds <code>reward</code> and <code>discount</code> times the next value. If that value speaks for the player who moves next, <code>discount</code> must be −1, and 0 after an end. This follows from the formula. The project’s page does not discuss it. With the rules known, <code>advance</code> is the game itself, and this is AlphaZero.</Prose>

<H2>{"10. Four systems, and what each was given"}</H2>
<Prose>Now the famous names, in the order in which something was taken away:</Prose>
<GivenFigure />
<Prose><strong>AlphaGo</strong> (2016) began with people. A network learned to guess human moves from about 30 million positions, and got 57% of them right. A second one improved by playing against older versions of itself. A value network learned who wins from there. The search judged a new place by mixing that value with a fast game played to the end, a <strong>playout</strong>.</Prose>
<Prose><strong>AlphaGo Zero</strong> (2017) used no human games and no playouts. One network gave both chances and value, and its targets came from its own search, as in section 6. “Zero” does not mean that it was given nothing. It had the rules and the scoring, it used that a Go board may be turned and mirrored, and its network was built for a grid.</Prose>
<Prose><strong>AlphaZero</strong> (2017, final paper 2018) used one recipe for chess, shogi and Go, and no symmetry. AlphaGo Zero had let a new network play only after it had beaten the old one in a test. AlphaZero always played against its newest self, and a new version did not have to win a test first. Its progress was rated in games among its own versions and one outside program. <a href={selfplay}>Self-Play</a> discusses what can go wrong with that.</Prose>
<Prose><strong>MuZero</strong> (2019, final paper 2020) also gave up the rules inside the tree. That opened the way to games without a rule book for the program, such as Atari.</Prose>
<Prose>What was measured, against whom, and how? The matches between programs were run by the authors themselves.</Prose>
<Table caption="The matches, with their conditions." headings={['System', 'opponent', 'result', 'conditions']} rows={[
['AlphaGo', 'Fan Hui, European champion, October 2015', 'formal 5–\u20600, informal 3–\u20602', 'formal games of 1 hour each; the informal ones were faster; Fan Hui chose the conditions beforehand; program on 1,202 processors and 176 graphics cards'],
['AlphaGo', 'Lee Sedol, March 2016', '4–1', 'public match in Seoul, a newer version'],
['AlphaGo Zero, 3 days of training', 'the version that beat Lee', '100–0', 'time limits of the Lee match; 4 special chips (TPUs) against 48'],
['AlphaGo Zero, 40 days', 'AlphaGo Master, which used human games', '89–11', '2 hours a game'],
['AlphaZero, preprint 2017', 'Stockfish 8, chess', '28 won, 72 drawn, 0 lost', '1 minute a move; Stockfish with 64 threads and 1 GB of hash memory'],
['AlphaZero, final paper 2018', 'Stockfish, chess', '155 won, 839 drawn, 6 lost', '3 hours for the game, and 15 seconds added for each move; Stockfish on 44 cores'],
['AlphaZero, final paper 2018', 'Elmo, shogi', '91.2% won', 'the same time; Elmo on 44 cores'],
['AlphaZero, final paper 2018', 'AlphaGo Zero, Go', '61% won', 'the same time; both on 4 TPUs'],
['MuZero', 'AlphaZero, Go', 'slightly stronger', '800 simulations a move for both; it matched AlphaZero in chess and shogi'],
['MuZero', '57 Atari games', 'median 2,041% of a human tester', 'by the table of MuZero’s own paper: 20 billion pictures; R2D2 had 1,921% with 37.5 billion'],
]} />
<Prose>The Atari line compares a system with numbers that others had published. Another paper, on Agent57, lists 2,381.51% for MuZero’s median. <a href={recurrent}>R2D2 and Agent57</a> explains how such percentages are made and why they are hard to compare. The computing was enormous: AlphaZero’s own games came from 5,000 TPUs.</Prose>
<H3>{"The critics"}</H3>
<Prose>The first match against Stockfish was criticised at once. Tord Romstad, one of its authors, objected to the fixed minute for each move, which switches off Stockfish’s own use of time. He also named an older version and an unusual setup, as ChessBase reported. Larry Kaufman, an author of another chess program, found the match impressive and not fair in every respect.</Prose>
<Prose>The final paper answered several points: long games with a clock, more memory, tables for the endgame, matches from common openings, a newer Stockfish, and a Stockfish with an opening book. AlphaZero won all of these. The match with the book shows less than the others, and the authors say so: the games were very much alike, and more than 90% were draws. One thing cannot be repaired. The two programs run on different machines, and there is no common unit. AlphaZero looked at 60,000 positions a second, Stockfish at 60 million.</Prose>
<H3>{"The holes"}</H3>
<Prose>Is such a program beyond defeat? Wang and others (2023) trained an attacker against <strong>KataGo</strong>, a strong public Go program that is trained much like AlphaZero. With enough search to be stronger than any person, KataGo still lost over 97% of the games. This is the test of <a href={selfplay + '#10-choose-measure-repair'}>Self-Play & Population-Based Training</a>: freeze a player and train an opponent against it. The attacker does not play Go well. Amateurs beat it. It leads KataGo to a large ring of stones that KataGo judges to be safe when it is not. A person learned the trick and won with it, without help from a computer.</Prose>
<Prose>More search helped KataGo, and not enough: at ten million visits a move it still lost 72% of 50 games. This has the shape of our blind spot in section 5. The value is wrong over a whole family of positions, and looking further helps only when it gets past them. We say the same shape, not the same cause. Tseng and others (2024) tried three defences. New attackers beat each of them. Nobody outside could try this on AlphaZero itself, because the program was never released.</Prose>
<Branch title="after MuZero" next="11. What does not come with you">
<Prose><strong>EfficientZero</strong> (2021) changed MuZero for learning from very little play, two hours for each Atari game. It adds a target that MuZero lacks: the imagined inner state should agree with the one encoded from the next real picture.</Prose>
<Prose><strong>MuZero Unplugged</strong> (2021) used the repeated search of section 7 on stored games alone. <strong>Expert Iteration</strong> (Anthony and others, 2017) found the same loop of search and network independently, in the game Hex.</Prose>
<Prose>Other problems can be written as games for one player. DeepMind reports that <strong>AlphaTensor</strong> searched for ways to multiply matrices with fewer multiplications and <strong>AlphaDev</strong> for shorter sorting programs, both starting from AlphaZero’s recipe. For these two we read DeepMind’s own articles, not the papers.</Prose>
<Prose>A model of language can also look ahead, over steps of a written solution. <a href={rewards}>Process Reward Models (PRM) vs Outcome Reward Models (ORM)</a> takes that up.</Prose>
</Branch>

<H2>{"11. What does not come with you"}</H2>
<Prose>Back on the train, you can answer both questions. <strong>Yes, a poor guess used many times can give a better one, when looking ahead brings in something that the guess does not hold.</strong> Here that was the rules and the true ends. <strong>And when the better guess replaces the old one, it goes on improving</strong> as the knowledge moves back from the ends. It stops short if she looks too little to overrule her hunch, or if she never comes to the places where it is wrong. With 16 simulations, four rounds and our rule for equal scores, Alma opens in slot 2, answers 4 with 2 again, and puts her third disc into slot 1.</Prose>
<Prose><strong>What do the famous results not show?</strong> These systems played games whose rules could be run exactly, for free, millions of times. There were two players and one result, nothing was hidden, and the end said clearly who had won. Where that holds, search and learning together beat the opponents in the table under the conditions in the table. It does not follow that the recipe works where nobody has a true simulator, where the goal itself must be guessed, where others hide what they know, or where more than two take part. The results do not show perfect play. They do not show which part did the work either, since most of these systems differ from the one before in several parts at once.</Prose>
<Table caption="Before you copy the recipe." headings={['Ask', 'if the answer is no']} rows={[
['Can I run the true rules, or a very good simulator, millions of times?', 'The errors of a learned model enter the search. Measure them at the depth you search (section 7), and read Model-Based RL'],
['Does an attempt cost only time?', 'Self-play tries bad moves on purpose. Read Safe RL first'],
['Do players take turns and see everything?', 'A tree of turns is the wrong picture of the game. Multi-Agent RL has the first tools'],
['Is there a clear result, inside the reach of the search or of a learned value?', 'The search repeats what the judge says, faults included (section 5)'],
['Does search with the present guess beat the guess alone, on positions with known answers?', 'The loop has no improving step. Raise the simulations, add noise, or use a rule made for few simulations'],
['Is plain search without learning already good enough?', 'Then use this comparison before you train. Use more than one measure: on our board it was ahead of every network alone by the share of right choices, and behind A by the result lost (section 8)'],
]} />
<Prose>When a loop fails, test in this order. First, a position one move from winning: the winning move must get nearly all visits. If not, look at the signs. Second, positions with known answers: does the search beat the network that feeds it, by the share of right choices and by the result lost? If not, the loop has nothing to learn from. Third, which positions does the training meet at all? Fourth, the value: is it wrong in the same way over a family of positions?</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 9 need a pencil. Task 10 needs the programs. Task 9 uses only the change of sign from section 2, not the program of section 9.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. One more simulation — core"}</H3>
<Prose>After discs in slots 1, 3, 4 and 4, Alma is to move. The hunch gives slots 1 to 4 the chances 1/12, 1/3, 1/3 and 1/4. After five simulations the visits are 0, 2, 2 and 1, and the means 0, −0.05, 0.1 and 0.1. Which slot gets the sixth simulation?</Prose>
<details><summary>Hint</summary><Prose>The root is the same for all four: <M>{"\\sqrt{1 + 5}"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The bonus is <M>{"1.25 \\cdot \\text{prior} \\cdot 2.449 / (1 + N)"}</M>: 0.255, 0.340, 0.340 and 0.383. The scores are 0.255, 0.290, 0.440 and 0.483. Slot 4 is next. It has the same mean as slot 3 and fewer visits.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Turn the sign — core"}</H3>
<Prose>One simulation opens a place two moves below the top, and the network says 0.4. Another opens a place five moves below the top, and the network says 0.4 again. A third makes a fourth move from the top that completes three in a line. What does each bring back for the player at the top?</Prose>
<details><summary>Hint</summary><Prose>Ask who is to move, or who has just moved.</Prose></details>
<details><summary>Solution</summary><Prose>After two moves the player at the top is to move: 0.4. After five moves the other one is: −0.4. The fourth move is made by the other player, who wins: −1.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A hidden move — core"}</H3>
<Prose>A good move has the chance 0.02 and no visit yet. The best of the other scores stays near 0.5, and <M>{"c_{\\text{puct}} = 1.25"}</M>. After about how many simulations is it tried? What if a bad position lets the other scores sink to 0.1?</Prose>
<details><summary>Hint</summary><Prose>Its whole score is the bonus, with <M>{"N = 0"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>It needs <M>{"1.25 \\cdot 0.02 \\cdot \\sqrt{1 + n} > 0.5"}</M>, so <M>{"1 + n > 400"}</M>: after about 400. With 0.1 it is <M>{"1 + n > 16"}</M>: after about 16.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. From visits to a policy — core"}</H3>
<Prose>A search ends with 2, 6 and 8 visits. Give the policy for <M>{"\\tau_{\\text{visit}} = 1"}</M> and for 0.5. Which would you use for a match, and which for games to learn from?</Prose>
<details><summary>Hint</summary><Prose>With 0.5 the exponent is 2.</Prose></details>
<details><summary>Solution</summary><Prose>With 1: 0.125, 0.375, 0.5. With 0.5: 4, 36 and 64 of 104, so 0.038, 0.346 and 0.615. For a match, a small <M>{"\\tau_{\\text{visit}}"}</M> or simply the most visited move. For learning, 1, at least early in the game, so that the games differ.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Seed packets — core"}</H3>
<Prose>A shop robot arranges seed packets on a shelf. At each step it can place one of 40 packets. It learns with the loop of section 6, with 2 simulations for each step, because each one is slow. After a week the shelves look like those of the first day. What is the likely reason, and which test would show it without another week?</Prose>
<details><summary>Hint</summary><Prose>How many different packets can one search look at?</Prose></details>
<details><summary>Solution</summary><Prose>Two simulations try at most two of 40 packets, the ones that the network already likes. The visits confirm its guess, and so does the training.</Prose><Prose>The test needs no training. Take some half-filled shelves for which the best next packet is known. Compare the network alone with the network plus 2, 10, 40 and 200 simulations. If 2 simulations do not beat the network alone, the loop has no improving step. Then use more simulations, noise at the top, or another way to choose at the top that is made for few simulations. A wrong value could also be the reason. The same test shows it: then more simulations do not help either.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. “Nearly perfect” — core"}</H3>
<Prose>A report says: “Our program chooses a best move in 94% of all positions. It plays nearly perfectly.” In one game it makes 20 choices. If each were wrong with chance 0.06, independently, how often would it play a game without an error? Name two things that are missing in the report.</Prose>
<details><summary>Hint</summary><Prose>Not all positions offer a wrong move, and not all errors cost the same.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"0.94^{20} = 0.29"}</M>: fewer than one game in three. Real errors are not independent, so this is only a rough picture.</Prose><Prose>Missing: how many of the positions had a wrong move at all, and what a blind draw would score. Also: what the errors cost against an opponent who finds the best answer, from the positions in which games really start. The positions of the test may also differ from those that occur in play.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. New advice, old result — core"}</H3>
<Prose>A chess program keeps old games and searches their positions again with today’s network. The new shares of the visits replace the old ones. The stored results stay as they are. One position occurs 20 times in the store: the player to move won 6 of these old games and lost 14. If today’s program plays from this position, it wins 15 of 20. No game was drawn. Which value does the loss of section 6 teach for this position? What would be right for today’s player? What does the difference do to a search that opens this place, and what would you change?</Prose>
<details><summary>Hint</summary><Prose>A squared loss over several targets is smallest at their mean. No knowledge of the skipped branch of section 7 is needed.</Prose></details>
<details><summary>Solution</summary><Prose>The mean of the old results is <M>{"(6 - 14)/20 = -0.4"}</M>. For today’s player it is <M>{"(15 - 5)/20 = 0.5"}</M>.</Prose><Prose>The two targets now speak about different players. The new shares say what to play today. The result says how two weaker players went on. The value of this place is too low, so a search that opens it carries back too little for the player to move there, and the other side is led towards a position that is good for the opponent.</Prose><Prose>Possible changes: play new games from this position, let old results count less or drop them after some time, or use the mean of a new search as the target for the value. The last one brings in the errors of today’s judge. Each change should be tested on positions with known results.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Two boats at a lock — core"}</H3>
<Prose>Two boats reach a narrow lock from both sides. Each captain decides at the same moment, without seeing the other: go or wait. Both go: a crash. Somebody builds a search tree in which captain one moves first and captain two answers. What does this tree give to captain two, and what will the search recommend to captain one?</Prose>
<details><summary>Hint</summary><Prose>In the tree, what does captain two know when it is their turn?</Prose></details>
<details><summary>Solution</summary><Prose>In the tree, captain two sees the first decision. So they wait whenever captain one goes, and the search tells captain one that going is safe. In the real lock captain two knows nothing and may go as well.</Prose><Prose>The tree solves another problem, one with turns and full view. Decisions at the same moment need the tools of <a href={marl}>Multi-Agent RL</a>: habits that are best answers to each other, sometimes chosen by chance.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"9. It learns to lose — core"}</H3>
<Prose>A new training loop for a game with turns stores its games with the function below. The value part of the loss is small, and the program plays badly in every second position. First write a test that a correct function must pass, with a game of three moves that the first player wins. Then find the error.</Prose>
<CodeBlock language="python" filename="store.py">{`def store(moves, first_player_result):
    """moves: (position, visit_shares) in order; the first player made moves 0, 2, 4, ..."""
    return [(position, shares, first_player_result) for position, shares in moves]`}</CodeBlock>
<details><summary>Hint</summary><Prose>For whom does the network’s value speak?</Prose></details>
<details><summary>Solution</summary><Prose>The test:</Prose><CodeBlock language="python" filename="test_store.py">{`game = [('start', None), ('after one move', None), ('after two moves', None)]
assert [result for _, _, result in store(game, 1)] == [1, -1, 1]
assert [result for _, _, result in store(game, 0)] == [0, 0, 0]`}</CodeBlock><Prose>The function fails it: it stores 1, 1, 1. The search reads the value as that of the player to move, but in every second position the network has learned the value of the other one. The loss is small because the network learns the wrong targets well. The repair:</Prose><CodeBlock language="python" filename="store.py, repaired">{`def store(moves, first_player_result):
    return [(position, shares, first_player_result if i % 2 == 0 else -first_player_result)
            for i, (position, shares) in enumerate(moves)]`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"10. A taller first slot — main task"}</H3>
<Prose>Make slot 1 three places high: <code>Board(heights=(3, 4, 2, 4))</code> in <code>slot_board.py</code>. The hunch still divides its value by 10. Which first moves win now? Run the table loop from the hunch with 4 and with 16 simulations for 8 rounds, and report both measures. You have succeeded when your program also reproduces the table of section 6 for the old board, and when you can say for each loop whether it is stuck, and by which measure.</Prose>
<details><summary>Hint</summary><Prose>The loop needs four lines: search all positions, take <code>N / n_sim</code> as the new chances, the sum of <code>W</code> divided by <code>n_sim</code> as the new value, and score.</Prose></details>
<details><summary>Solution</summary><Program file="practice_ten.py" /><Output file="practice_ten.py: output">{outputs.ten}</Output><Prose>Now slots 2 and 4 both win. With 4 simulations the share still creeps up in round 8, and the first player still gives away 1 point of 2 from the empty board, a draw instead of a win. These numbers use our rule for equal scores. With 16 nothing is lost after round 4, but the share stays at 0.999, not 1. A few positions remain wrong, and they do not lie on the paths of these games. So “stuck” has a different answer for each measure.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://discovery.ucl.ac.uk/id/eprint/10045895/1/agz_unformatted_nature.pdf">Silver and others (2017), Mastering the Game of Go without Human Knowledge</a>. The authors’ copy. Read it after section 6: the loop is on its first pages.</li>
<li><a href="https://arxiv.org/abs/1911.08265">Schrittwieser and others (2020), Mastering Atari, Go, Chess and Shogi by Planning with a Learned Model</a>. Read it after section 7. Its appendices give the settings that a program needs.</li>
<li><a href="https://arxiv.org/abs/2211.00241">Wang and others (2023), Adversarial Policies Beat Superhuman Go AIs</a>. Read it after section 10 for games in which a very strong program fails.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>All pages were opened on 25 December 2026. Where we read only parts, we say so.</Prose>
<ul><li><a href="https://storage.googleapis.com/deepmind-media/alphago/AlphaGoNaturePaper.pdf">Silver and others (2016), Mastering the Game of Go with Deep Neural Networks and Tree Search</a>, Nature 529: AlphaGo and the match with Fan Hui. Read in part.</li>
<li><a href="https://deepmind.google/research/breakthroughs/alphago/">DeepMind’s page on AlphaGo</a>: the match with Lee Sedol.</li>
<li><a href="https://discovery.ucl.ac.uk/id/eprint/10045895/1/agz_unformatted_nature.pdf">Silver and others (2017), AlphaGo Zero</a>, Nature 550. Main text read, methods in part.</li>
<li><a href="https://arxiv.org/abs/1712.01815">Silver and others (2017), the AlphaZero preprint</a>, and <a href="https://discovery.ucl.ac.uk/id/eprint/10069050/1/alphazero_preprint.pdf">Silver and others (2018), the accepted version of the final paper</a>, Science 362. The final one read in part.</li>
<li><a href="https://en.chessbase.com/post/alpha-zero-comparing-orang-utans-and-apples/1">ChessBase (13 December 2017), on the first match with Stockfish</a>: Romstad and Kaufman are quoted after this article.</li>
<li><a href="https://arxiv.org/abs/1911.08265">Schrittwieser and others (2020), MuZero</a>, Nature 588, read in the arXiv version. The Atari numbers are from its table for the large-data setting. <a href="https://arxiv.org/abs/2104.06294">MuZero Unplugged</a>: abstract and start read.</li>
<li><a href="https://arxiv.org/abs/2007.12509">Grill and others (2020), Monte-Carlo Tree Search as Regularized Policy Optimization</a>. Read in part.</li>
<li>Danihelka and others (2022), Policy Improvement by Planning with Gumbel, ICLR. Read as extracted text, not in its printed form.</li>
<li><a href="https://arxiv.org/abs/1705.08439">Anthony, Tian and Barber (2017), Thinking Fast and Slow with Deep Learning and Tree Search</a>: Expert Iteration. Abstract read.</li>
<li><a href="https://arxiv.org/abs/2111.00210">Ye and others (2021), Mastering Atari Games with Limited Data</a>: EfficientZero. Read in part.</li>
<li><a href="https://arxiv.org/abs/2211.00241">Wang and others (2023), Adversarial Policies Beat Superhuman Go AIs</a>, and <a href="https://arxiv.org/abs/2406.12843">Tseng and others (2024), Can Go AIs Be Adversarially Robust?</a> Both read in part.</li>
<li>DeepMind’s articles on <a href="https://deepmind.google/discover/blog/discovering-novel-algorithms-with-alphatensor/">AlphaTensor</a> and <a href="https://deepmind.google/discover/blog/alphadev-discovers-faster-sorting-algorithms/">AlphaDev</a>. The papers were not read.</li>
<li><a href="https://github.com/google-deepmind/mctx">mctx</a>, the page of the project.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now carry out a simulation with its change of sign; compute the score of a move and say which voice decides; read a policy from the visits and say when it is worse than the guess; explain what repeating adds and what stops it; write down the targets of AlphaZero and MuZero; search in a place without a board; and read a famous result with its opponent, its conditions and what the program was given.</Prose>
<Prose>Where this leads: <a href={selfplay}>Self-Play & Population-Based Training</a> asks who the opponent should be when one’s own newest self is not enough. <a href={safe}>Safe RL & Constrained MDPs</a> begins where trying a bad move does harm. For search over steps of a text, go to <a href={rewards}>Process Reward Models (PRM) vs Outcome Reward Models (ORM)</a>.</Prose>
</section>
</div> };
