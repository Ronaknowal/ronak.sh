import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ChoiceFigure, LossFigure, MachineFigure, OrderFigure, RackFigure, RunsFigure, TraceFigure, WriteFigure } from '../../components/lesson-labs/ntm-reading-flow/NtmFigures.jsx';
import { DialsLab, FullRackLab, TraceLab, WalkLab, WriteLab } from '../../components/lesson-labs/ntm-reading-flow/NtmLabs.jsx';
import { Table } from '../../components/lesson-labs/ntm-reading-flow/NtmShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ntm/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const formulation = topic('meta-learning-problem-formulation'), mann = topic('memory-augmented-neural-networks-mann'), fast = topic('fast-weight-programmers');

export default { title: 'Neural Turing Machines & Differentiable Memory', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ntm-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="How a recurrent network carries a state from step to step, as in RNNs, LSTMs & GRUs; scores, softmax and a weighted read, as in Attention Mechanism (Bahdanau, Luong); why training needs slopes, as in Backpropagation & Automatic Differentiation.">Give a network a rack to keep notes in. Work through one write and one read by hand, see how it finds a hole by content or by place, and count honestly how often it learns to.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 6, 8, 9 and the short section 11. Sections 7 and 10 are marked “Deeper” and can wait.</Prose>

<Prose>A hotel has a night porter. Guests ring down, and for each call the porter fills in a slip with six boxes to tick: taxi, breakfast, wake-up call, laundry, late checkout, quiet room. In the morning the day team wants all slips back, in the order of the calls. Three calls the porter can keep in mind. Forty calls nobody can. But behind the desk hangs a rack with numbered holes, and the porter simply puts each slip into the next hole. How could a network learn to do that by itself, if we only ever tell it which ticks came out wrong?</Prose>

<Prose>One thing in advance: the machine of this lesson does not win our tests. For giving slips back in order, simpler machines with part of the rule built in do as well as it does, as far as we can tell. For finding a slip by its room, a small attention model is clearly better. We build the machine because it shows, step by step, how a network can learn <em>where</em> to write and read. One half of it, the reading, works today in every transformer.</Prose>

<H2>{"1. A head is too small"}</H2>
<RackFigure />
<Prose>A recurrent network such as an LSTM is the porter without a rack. All it knows about the night must fit into one state of fixed size. If you want room for more calls, you need a larger state. A larger state needs more weights, and the new network must be trained again.</Prose>
<Prose>The rack is different. It is a store <em>beside</em> the network. Hang up a bigger rack, and the porter’s method stays the same: “put the slip into the next hole” works for eight holes and for eight hundred.</Prose>
<Prose>In <a href={formulation}>Meta-Learning Problem Formulation</a> you met learners that <em>remember</em>: they read examples and keep what matters. Here we open up the place where they can keep it. This lesson is about one question: how does a network learn to use a rack?</Prose>
<Prose>Using a rack means choosing a hole. And here training gets into trouble.</Prose>

<H2>{"2. A choice that training can follow"}</H2>
<Prose>Suppose the network gives a score to each of four holes and reads the hole with the highest score. For three of the boxes, the holes hold this:</Prose>
<Table caption="Four holes, three of the six boxes" headings={['Hole', 'Taxi', 'Breakfast', 'Wake-up', 'Score']} rows={[['0', '1', '0', '0', '0'], ['1', '0', '1', '1', '1.0'], ['2', '1', '1', '0', '1.2'], ['3 (empty)', '0', '0', '0', '0']]} />
<Prose>The right slip lies in hole 1, but hole 2 has the higher score. Two ticks come out wrong. Now training asks its only question: if I nudge the score of hole 1 a little, does the error get smaller? From 1.0 to 1.01: hole 2 still wins. The same slip comes out and the error is the same. The slope is 0, for every score. Training learns nothing, although it is so close.</Prose>
<ChoiceFigure />
<Prose>The way out is never to choose. Turn the scores into <strong>shares</strong> with a softmax. They are positive and add up to 1. Then read <em>all</em> holes at once, each by its share <M>{"w_t(i)"}</M>:</Prose>
<Equation>{"\\mathbf{r}_t = \\sum_{i} w_t(i)\\, \\mathbf{M}_t(i)"}</Equation>
<Prose>Here <M>{"\\mathbf{M}_t(i)"}</M> is what hole <M>{"i"}</M> holds at turn <M>{"t"}</M>, and <M>{"\\mathbf{r}_t"}</M> is what we read. For our scores the shares are 0.124, 0.338, 0.413 and 0.124. The read is a blur of slips: taxi 0.54, breakfast 0.75, wake-up 0.34. The squared error is 0.789.</Prose>
<Prose>A blur looks like a bad idea. But nudge a score now, and every number moves a little. The slope for the four scores is 0.164, −0.533, 0.339 and 0.030. It says: raise hole 1, lower hole 2. After one step of size 1 the shares are 0.096, <strong>0.526</strong>, 0.268 and 0.110, and the error has fallen to 0.401.</Prose>
<Prose>This is the main idea of the whole lesson. <strong>Touch every hole a little, and there is a slope that says where to touch more.</strong> Papers call a memory with this property <strong>differentiable</strong>. They say “weighting” for the shares and “location” for a hole.</Prose>
<Prose>Reading a little from every hole is easy to picture. But what does it mean to put a slip <em>mostly</em> into hole 2?</Prose>

<H2>{"3. Rub out, then add"}</H2>
<Prose>A hole does not hold paper but <M>{"D_{\\text{loc}}"}</M> numbers; in our small example three. So we can change it by degrees. Writing takes two steps, and both follow the share of the hole:</Prose>
<Equation>{"\\mathbf{M}_t(i) = \\mathbf{M}_{t-1}(i) \\odot \\big(1 - w_t(i)\\, \\mathbf{e}_t\\big) + w_t(i)\\, \\mathbf{a}_t"}</Equation>
<Prose>The <strong>erase</strong> numbers <M>{"\\mathbf{e}_t"}</M>, between 0 and 1, say how much of each tick to rub out. The <strong>add</strong> numbers <M>{"\\mathbf{a}_t"}</M> are the new content. (<M>{"\\odot"}</M> multiplies box by box.) With share 1 and erase 1 the hole forgets the old slip and takes the new one. With share 0 it does not change.</Prose>
<Prose>Let us do one write by hand. Hole 2 still holds an old slip, taxi and breakfast, that nobody needs. A new call comes: wake-up only. The writing shares are 0.9 for hole 2 and 0.1 for hole 1: a good aim, but not a perfect one. We erase fully, <M>{"\\mathbf{e}_t = (1, 1, 1)"}</M>.</Prose>
<WriteFigure />
<Prose>In hole 2, one tenth of the old taxi and breakfast is left, and wake-up stands at 0.9. Hole 1 was only brushed: 0.9 of its breakfast is left. Its wake-up is back at exactly 1, and that is no mistake. It had 0.9 left and got 0.1 of the new wake-up.</Prose>
<Prose>Now read with the same shares. Wake-up: 0.9 · 0.9 from hole 2 and 0.1 · 1 from hole 1, together 0.91. Taxi gives 0.09 and breakfast 0.18. Cut at one half, and out comes the new slip: wake-up only. Before the write, hole 2 would have said taxi and breakfast.</Prose>
<Prose>Is the rubbing out needed? Try it. Turn the erase down to 0 and see which ticks come back. Then turn it up again and aim less well.</Prose>
<WriteLab />
<Prose>So writing and reading both have slopes. But we simply wrote down the shares. Where should they come from?</Prose>

<H2>{"4. Find a hole by what is in it"}</H2>
<Prose>A guest calls: “What did room 12 order?” The porter looks for the slip that says 12. The network can do this too. It makes a <strong>key</strong> <M>{"\\mathbf{k}_t"}</M>, compares it with every hole and turns the likeness into shares:</Prose>
<Equation>{"w^{\\text{c}}_t(i) = \\operatorname{softmax}_i\\big(\\beta_t \\cos(\\mathbf{k}_t, \\mathbf{M}_t(i))\\big)"}</Equation>
<Prose>The cosine is 1 for the same direction and 0 for nothing in common. The <strong>key strength</strong> <M>{"\\beta_t"}</M> says how much the best hole should stand out. This is one attention read, and you know it from <a href={topic('attention-mechanism-bahdanau-luong')}>Attention Mechanism (Bahdanau, Luong)</a>. The new thing is only what is being read: not a finished text, but notes that the network itself is still writing.</Prose>
<Prose><strong>A trap.</strong> A hole holds the room <em>and</em> its slip. The key knows only the room; the slip is what we ask for. The cosine looks at the whole hole, though, and a slip with many ticks makes the hole “longer”. Take two holes. In the first the room code is exactly the key, (1, 0), and the slip is (1, 1). In the second the code is only similar, (0.8, 0.6), and the slip is empty. The likeness of the <em>right</em> hole is 0.58, that of the wrong one 0.80. With a key strength of 10 the wrong hole gets 90% of the share. If only the room part is compared, the right hole gets 88%. Csordás and Schmidhuber (2019) found this fault in a well-known memory network and added such a mask. With slips written as +1 and −1 all holes are equally long, and the trap gets weaker.</Prose>
<Prose>Content works when you know something about the slip. The porter’s own method, “the next hole”, knows nothing about it. For that we need another way.</Prose>

<H2>{"5. Find a hole by where it is"}</H2>
<Prose>The network remembers its shares from the last turn. Three more dials turn them into “the next hole”:</Prose>
<Table caption="From the content shares to the final shares" headings={['Dial', 'What it does', 'Formula']} rows={[
  [<>gate <M>{"g_t"}</M></>, 'takes the hole found by content (1), or keeps last turn’s place (0)', <M>{"w^{\\text{g}} = g_t\\, w^{\\text{c}}_t + (1 - g_t)\\, w_{t-1}"}</M>],
  [<>shift <M>{"\\mathbf{s}_t"}</M></>, 'moves the shares one hole back, not at all, or one on; the last hole is followed by the first', <M>{"\\tilde{w}(i) = \\sum_j w^{\\text{g}}(j)\\, s_t(i - j)"}</M>],
  [<>sharpening <M>{"\\gamma_t \\ge 1"}</M></>, 'makes large shares larger', <M>{"w_t(i) = \\tilde{w}(i)^{\\gamma_t} \\big/ \\textstyle\\sum_j \\tilde{w}(j)^{\\gamma_t}"}</M>]]} />
<Prose>The shift itself is soft as well: three shares, for back, stay and on, that add up to 1. So is every dial. That is why training can turn them.</Prose>
<Prose>In the lab the holes hold (1, 0, 0), (0.6, 0.8, 0), (0, 1, 0) and (0, 0, 1), and the key is (1, 0, 0), so it fits hole 0 best. Last turn the head stood at hole 2. The lab opens with “find the hole by content, then go one on”: the way to ask for <em>the slip after this one</em>. Set the gate to 0 and the key has no say any more; the head just goes on from its old place.</Prose>
<DialsLab />
<Prose>Why the last dial? A single shift with 90% “on” and 10% “stay” is nearly right. But the porter walks past forty holes, and each move works on the result of the one before. The amber arrow marks the hole where the head should be. Watch the walk without sharpening, then set <M>{"\\gamma"}</M> to 2.</Prose>
<WalkLab />
<Prose>Without sharpening two things go wrong. The share spreads out: after 40 moves no hole has more than 21%. And the peak falls behind, because one move in ten was a “stay”: it lies at hole 36 instead of 40. With <M>{"\\gamma = 2"}</M> the head cleans its shares after every move, and hole 40 has 98%.</Prose>
<Prose>We now have all parts. Nobody has told the network how to combine them.</Prose>

<H2>{"6. Let it learn"}</H2>
<MachineFigure />
<Prose>This machine is called a <strong>Neural Turing Machine</strong>, NTM for short (Graves, Wayne and Danihelka, 2014). At each turn a small network gets the line of this turn and what was read last. From them it works out all dials: key, strength, gate, shift and sharpening, once for the writing <strong>head</strong> and once for the reading head, and erase and add for writing. Papers call this network the <strong>controller</strong>. Ours has 64 units and no memory of its own, so whatever it wants to know later must go into the rack.</Prose>
<Prose>In code, one turn is short. These are the lines from the program at the end; <code>find</code> is sections 4 and 5, <code>write</code> is section 3:</Prose>
<CodeBlock language="python" filename="one turn, from memory_machines.py">{`h = jnp.tanh(apply(p["c"], jnp.concatenate([line, seen])))
writing = jnp.roll(writing, 1) if tape else find(apply(p["w"], h), memory, writing, d_loc)
erase, add = jnp.split(apply(p["ea"], h), 2)
memory = write(memory, writing, sigmoid(erase), jnp.tanh(add))
reading = find(apply(p["r"], h), memory, reading, d_loc)
seen = reading @ memory`}</CodeBlock>
<Prose>(<code>tape</code> belongs to a rival that we meet in section 8.) And this is the night we practise. Between 1 and 10 slips come, one at each turn, with random ticks. A line “a slip is arriving” is on while they come. Then a bell rings. After it the lines are silent, and the machine must give the slips back in order. The only teacher is the loss on the ticks. Nothing says “rack”, “next hole” or “order”.</Prose>
<TraceFigure />
<Prose>After practice we took one trained run and drew where its heads look. The first slip goes into hole 0. Then the writing head walks down the ring, hole 23, 22, 21 and so on, one hole for each slip. The reading head waits at hole 0. When the bell rings, it walks the same path. (It is one turn ahead: what it reads now goes through the network and comes out as the next answer.)</Prose>
<Prose>That is the porter’s own method. The machine found it from nothing but wrong ticks. It walks mostly by place. After the bell the gate of the reading head stays below 0.32, so the old place counts for more than the key, and the shift says “one back”. The writing head mixes the two ways.</Prose>
<Prose>One worry remains. The rack is a ring. After the last hole comes the first, and an old slip may still lie there. The porter would look for an <em>empty</em> hole instead. Compare the two in the lab: one head always moves on, the other has a list of free holes.</Prose>
<FullRackLab />
<Prose>With six slips waiting in eight holes, the walking head loses almost a quarter of them, although two holes are always empty. It writes over a slip that has waited too long. The list of free holes loses none.</Prose>

<H2>{"7. Deeper: a list of free holes, and the order of writing"}</H2>
<Prose>The successor of the NTM, the <strong>Differentiable Neural Computer</strong> or DNC (Graves and colleagues, 2016), can do this. Its authors named three weak points of the older machine: nothing keeps blocks of notes from overlapping, holes that were written once cannot be freed for new use, and the order of writing is lost as soon as a head jumps.</Prose>
<H3>{"Which holes are free?"}</H3>
<Prose>The DNC keeps a <strong>usage</strong> <M>{"u_t(i)"}</M> between 0 (free) and 1 (in use) for every hole. Writing raises it. Reading can lower it again: a <strong>free gate</strong> <M>{"f_t"}</M> says “this slip has been collected”.</Prose>
<Equation>{"u_t = \\big(u_{t-1} + w^{\\text{write}}_{t-1} - u_{t-1} \\odot w^{\\text{write}}_{t-1}\\big) \\odot \\big(1 - f_t\\, w^{\\text{read}}_{t-1}\\big)"}</Equation>
<Prose>Then the holes are sorted, the emptiest first. Each takes as much of the new write as it has room for, and the rest goes on to the next. With usages 0.9, 0.2, 0.5 and 1 it goes like this. Hole 1 is the emptiest and has room for 0.8. Of the remaining 0.2, hole 2 takes half: 0.1. Of the remaining 0.1, hole 0 takes a tenth: 0.01. Hole 3 is full and gets nothing. The writing shares are 0.01, 0.8, 0.1 and 0.</Prose>
<Prose>Sorting jumps when two holes swap places. There the slope is not defined, and the authors simply ignore it. Between the jumps everything is smooth.</Prose>
<H3>{"What was written next?"}</H3>
<Prose>With free holes scattered over the rack, “the next slip” is no longer in the next hole. So the DNC keeps a <strong>link matrix</strong> <M>{"\\mathbf{L}_t"}</M>. Its entry <M>{"L_t(i, j)"}</M> is near 1 if hole <M>{"i"}</M> was written directly after hole <M>{"j"}</M>. It needs one helper, <M>{"\\mathbf{p}_t"}</M>: which hole was written last.</Prose>
<Equation>{"\\begin{aligned}L_t(i,j) ={}& \\big(1 - w_t(i) - w_t(j)\\big)\\, L_{t-1}(i,j) \\\\ &+ w_t(i)\\, p_{t-1}(j)\\end{aligned}"}</Equation>
<Prose>(Here <M>{"w_t"}</M> are the writing shares, and the diagonal stays 0.) The new link goes in with the second part. The first part fades links that no longer hold, because one of their holes has been written again.</Prose>
<OrderFigure />
<Prose>Write into holes 2, 0 and 3, with full shares. Then <M>{"L(0, 2) = 1"}</M> and <M>{"L(3, 0) = 1"}</M>. Stand at hole 2 and multiply your shares by <M>{"\\mathbf{L}"}</M>: you are at hole 0, and once more at hole 3. The transposed matrix walks back. If each write has only a share of 0.9, a link holds 0.81, and a small false link of 0.08 appears from 2 to 3. So links blur as well. Csordás and Schmidhuber sharpen them.</Prose>
<Prose>The reading head of the DNC mixes three moves: back along the links, forward along the links, or by content. It has no shift.</Prose>
<Prose>More dials can do more. They are also more to learn. Before we look at that, let us see what the simple machine can do.</Prose>
<H2>{"8. Longer than practised"}</H2>
<Prose>The machine practised with at most 10 slips and 24 holes. Now we hang up a rack with 64 holes and test it on 200 new nights with exactly 10 slips, then with 20, then with 40. Nothing is trained again. A night counts only if every tick of every slip is right. We call a run <strong>solved</strong> if at least 198 of the 200 nights are right at 10 slips. It <strong>carries over</strong> if at least 190 are right at 20, or at 40.</Prose>
<Prose>Who else could do this job? We gave the same practice to an LSTM and to a small attention model. The LSTM must keep all slips in its state. The attention model sees all earlier turns and has to know which is which. So each turn gets a position: once by the ordinary waves, once by <a href={topic('positional-encodings-sinusoidal-learned-rope-alibi')}>rotary positions</a>.</Prose>
<Prose>And there are two machines with <em>part of the rule built in</em>:</Prose>
<ul><li><strong>The plain tape.</strong> This is our machine, but its writing head cannot choose: it always moves one hole on. What to write, and how to read, it must still learn.</li>
<li><strong>Attention with a restarted count.</strong> Here the positions start again at the bell. The turn for the third answer has the same number as the third slip, so the model is told where to look. While practising, the numbers rise in random jumps, so that high numbers are not new to it.</li></ul>
<Prose>Each machine had 2,500 steps of 16 nights. Its settings were chosen among four (attention: two step sizes for each kind of position), by 10 slips only, on three starts that do not count here. Below is every final run. Where dots would cover each other, some are moved a little to the side, so count them here and take exact numbers from the table.</Prose>
<RunsFigure task="copy" id="copy-runs" />
<Table caption="Runs that solve 10 slips and carry over, with 95% intervals for the true share" headings={['Machine', 'Weights', '10 slips', '20 slips', '40 slips']} rows={[
  ['NTM', '6,026', '17 of 20 (64–95%)', '18 of 20 (70–97%)', '17 of 20 (64–95%)'],
  ['LSTM', '159,366', '0 of 10 (0–28%)', '0 of 10 (0–28%)', '0 of 10 (0–28%)'],
  ['LSTM, three times the steps', '159,366', '8 of 10 (49–94%)', '0 of 10 (0–28%)', '0 of 10 (0–28%)'],
  ['Attention, ordinary positions', '38,502', '6 of 6 (61–100%)', '0 of 6 (0–39%)', '0 of 6 (0–39%)'],
  ['Attention, rotary positions', '38,502', '6 of 6 (61–100%)', '0 of 6 (0–39%)', '0 of 6 (0–39%)'],
  ['Rule built in: plain tape', '4,856', '10 of 10 (72–100%)', '8 of 10 (49–94%)', '8 of 10 (49–94%)'],
  ['Rule built in: attention, restarted count', '17,478', '10 of 10 (72–100%)', '10 of 10 (72–100%)', '9 of 10 (60–98%)']]} />
<Prose>The weights are those that do something. The program stores 6,026 for the plain tape too, but the 1,170 behind its missing writing dials are never read. The attention model with the restarted count is smaller than the others because two sizes did equally well in the choice of settings, and then we took the smaller one.</Prose>
<Prose>First, the good news. Most NTM runs give back 40 slips, four times as many as they ever practised, from a rack that is larger than the one they learned with. No weight knows how many holes there are. What these runs learned is a <em>method</em>.</Prose>
<Prose>The LSTM tells the same story from the other side. At this amount of practice no run solves even 10 slips, but its loss was still falling. With three times the steps, 8 of 10 runs do. So an LSTM can learn to keep ten slips in its head. But at 20 slips not one night in 2,000 is right. It has learned to hold ten, not to hold <em>any number</em>.</Prose>
<Prose>Ordinary attention solves 10 slips every time and fails completely at 20. It never forgets a slip, but it has never seen turn 30, and does not know where to look then. Tell it with a restarted count, and it carries over as well.</Prose>
<Prose>Do the two machines with a built-in rule beat the NTM? Our counts cannot say. Ten of 10 against 17 of 20 happens easily by luck (Fisher’s test gives p = 0.53), and at 40 slips nobody is clearly ahead. But they are a warning. If you know the rule, building it in is a simple rival. The NTM is interesting when you do <em>not</em> know it.</Prose>
<Prose>And three NTM runs did fail. What happened to them?</Prose>

<H2>{"9. Count the runs that fail"}</H2>
<Prose>It is tempting to show the best run and forget the rest. The 2014 paper shows wonderful curves and does not say how many runs failed. For a soft memory this number matters, because so many dials must be learned together. So we open our own failures.</Prose>
<H3>{"They knew it, and forgot it"}</H3>
<LossFigure />
<Prose>One of the three misses the mark narrowly: 197 nights of 200. At 20 slips the mark is lower, 190, and it passes with 197 again; that is why the table has 18 there. (At 40 slips another run falls below the mark, with 188.) All three nights that it lost have a slip without ticks, and we come to that below. The other two get no night right. But look at their loss. Both had come down very far, one of them below 0.001. Then the loss jumped, within a hundred steps, and the method was gone. In the lab below, “forgot it” shows the end of that run: the writing head never leaves hole 0 and writes every slip over the last one. The run that forgot earlier found something new: it still writes hole by hole, but its reading head sets off at once and turns round after the bell. Most of its answers are wrong. Perhaps a copy saved at step 1,400 would have been a good machine; we did not try it. Nor did we look for the cause of the jumps. How to watch for them is a topic of <a href={topic('neural-training-diagnostics-reproducible-experiments')}>Neural Training Diagnostics & Reproducible Experiments</a>.</Prose>
<TraceLab />
<H3>{"The slip without ticks"}</H3>
<Prose>The fourth button needs a confession. Our first version of the game had no line “a slip is arriving”. In our first trial, 3 of 10 runs failed, all in the same strange way: about 85% of the nights right at 10 slips, 75% at 20, about 55% at 40. We printed the wrong nights. They were the nights with a guest who wants <em>nothing</em>, a slip with no ticks.</Prose>
<Prose>Look at “empty slip”. The reading head waits in its place, as it should. The fourth slip has no ticks. For the machine this turn looks exactly like the silence after the bell, and the head sets off. After the bell it therefore starts one slip too late, and the first three answers are wrong. So the fault was in our game, not only in the machine: two different things looked the same.</Prose>
<Prose>We added the line, and every number in section 8 was made with it. You should know that we did so <em>after</em> seeing the failures, and that it helps the NTM. So here are both versions, with 20 fresh starts each:</Prose>
<Table caption="NTM runs, with and without the line “a slip is arriving”" headings={['Game', '10 slips', '20 slips', '40 slips']} rows={[['with the line', '17 of 20 (64–95%)', '18 of 20 (70–97%)', '17 of 20 (64–95%)'], ['without', '9 of 20 (26–66%)', '8 of 20 (22–61%)', '5 of 20 (11–47%)']]} />
<Prose>Without the line, 8 of the 20 runs lose nearly every night that has an empty slip, and hardly any other night. The difference is larger than luck explains (p = 0.02 at 10 slips). We changed one line of the input and nothing in the machine. The trouble is not completely gone, though: the run with 197 nights has the line, and still lost three nights with an empty slip.</Prose>
<H3>{"A task that it did not learn"}</H3>
<Prose>Now make the porter’s morning harder. Every slip comes with a room code, and after the bell the rooms are asked for in a <em>new</em> order. “The next hole” is useless. The head must find each slip by content, as in section 4. The practice is as long as before, and each machine could choose between two step sizes. A new machine joins, the DNC. It is the successor of the NTM: its writing head has a list of free holes, and its reading head can follow the order in which the slips were written.</Prose>
<RunsFigure task="lookup" id="lookup-runs" />
<Table caption="Lookup by room code: runs that solve 10 slips and carry over" headings={['Machine', 'Weights', '10 slips', '20 slips', '40 slips']} rows={[
  ['NTM', '6,026', '0 of 10 (0–28%)', '0 of 10 (0–28%)', '0 of 10 (0–28%)'],
  ['NTM, better start', '6,026', '3 of 10 (11–60%)', '2 of 10 (6–51%)', '0 of 10 (0–28%)'],
  ['Plain tape, better start', '4,856', '1 of 6 (3–56%)', '2 of 6 (10–70%)', '0 of 6 (0–39%)'],
  ['DNC', '5,766', '3 of 6 (19–81%)', '3 of 6 (19–81%)', '3 of 6 (19–81%)'],
  ['Attention without positions', '38,502', '6 of 6 (61–100%)', '6 of 6 (61–100%)', '6 of 6 (61–100%)']]} />
<Prose>(Here too only working weights are counted: the program stores 780 more for the DNC that nothing reads.)</Prose>
<Prose>Our NTM solves it in none of 10 runs. The failed runs do not look anything up. They give the same answer to every room: the ticks that most slips of the night have. That is wrong in 38% of the ticks, and it is the best you can do without looking up.</Prose>
<Prose>Is lookup impossible for an NTM, then? <strong>No.</strong> Graves and colleagues report nearly perfect recall on a similar task after about 30,000 sequences; ours saw 40,000. But their machine had 4 heads, 256 units and 146,845 weights, learned with much smaller steps, and saw at most 6 items. Ours has two heads, 64 units, 6,026 weights and up to 10 slips.</Prose>
<Prose>We looked at one likely reason, the start. At the beginning our dials stand in the middle: the gate is half open and the shift smears the shares over three holes. Whatever the key finds is blurred before it is read. So we started ten more machines with better dials. The reading head begins with an open gate and “stay”, the writing head with “keep the place, move on”. Three of the 10 learned the task. That points in the right direction, but 3 against 0 can still be luck (p = 0.21). And nobody carried over to 40.</Prose>
<Prose>There is a likely reason why this is hard to learn; we did not test it. As long as the slips lie on top of each other, there is nothing to look up. As long as nothing is looked up, nothing rewards laying them apart. The free list of the DNC offers an empty hole from the first turn, and that may help. It learned the task in 3 of 6 runs. Beside our plain NTM with 0 of 10 this is a hint (p = 0.04), not more: we made several such comparisons, with few runs each. Beside the NTM with the better start, 3 of 10, there is no difference that we could show (p = 0.61). And the machines differ in more than the free list.</Prose>
<Prose>And the simple rival? An attention model without any positions solves it in 6 of 6 runs at every length, clearly more than the NTM with the better start (p = 0.01). It keeps each slip in a place of its own because it is built that way. It never has to learn how to write.</Prose>

<H2>{"10. Deeper: what it costs, and what became of it"}</H2>
<Prose><strong>Cost.</strong> “Touch every hole” is exactly what the word says. Each read and each write works through all holes, and training must keep the whole rack of every turn. In measurements by Rae and colleagues (2016), a memory with 64,000 holes needed 29 GiB for a sequence of 100 turns. Their sparse version touches only a few holes at each turn and needed thousands of times less. A step in the other direction is a really hard tape. It has no slope for its choices, so Zaremba and Sutskever (2015) trained it by trial and reward.</Prose>
<Prose><strong>Trust in single runs.</strong> The DNC paper printed the whole spread. On a set of question-answering tasks, its best run made 4.3% mistakes on average. The mean of 20 runs was 16.7%, with a spread of 7.6. An LSTM had 27.3 with a spread of only 0.8, and the NTM 28.5 with a spread of 2.9. So the memory of the DNC helped in that test, though which run you got mattered a great deal. The NTM did no better than the network without a rack.</Prose>
<Prose><strong>What lasted.</strong> Writing with slopes stayed rare. The soft <em>read</em> spread everywhere. In a transformer every token leaves a note that is never overwritten, and later tokens read all notes by content. In our terms that is a rack with one new hole at every turn: no erasing, no walking head and no free list. <a href={topic('modern-hopfield-networks')}>Modern Hopfield Networks</a> looks at the same read from another side.</Prose>
<Prose><strong>Where it continues.</strong> <a href={mann}>Memory-Augmented Neural Networks (MANN)</a> uses a rack like ours to learn new classes from one example each. <a href={fast}>Fast-Weight Programmers</a> writes notes not into holes but into the weights of a second network. <a href={topic('titans-multi-memory-architecture')}>Titans: a memory that learns while a sequence arrives</a> does this with a slope step at test time.</Prose>

<H2>{"11. Back to the rack"}</H2>
<Prose>How can a network keep notes that it can look up later? It gets a store beside its weights, and it never picks one hole. It reads and writes in <em>all</em> holes, each by its share. A wrong tick then has a slope that leads back through the read and the write to every dial: rub out more, move on, look for this. The dials can find a hole by content or by place.</Prose>
<Prose>Such a machine can learn a method that works for four times as many slips as it ever saw. It can also forget the method within a hundred steps, stumble over an empty slip or never find the method at all.</Prose>
<Prose>And you may not need it. Beside simple rivals our counts look like this:</Prose>
<Table caption="The two jobs, and how many runs can do them" headings={['Job', 'Machine', '10 slips', '40 slips']} rows={[
  ['In order', 'NTM', '17 of 20', '17 of 20'], ['In order', 'plain tape', '10 of 10', '8 of 10'], ['In order', 'attention, restarted count', '10 of 10', '9 of 10'],
  ['By room', 'NTM', '0 of 10', '0 of 10'], ['By room', 'NTM, better start', '3 of 10', '0 of 10'], ['By room', 'attention without positions', '6 of 6', '6 of 6']]} />
<Prose>On the first job there is no difference that we could show. On the second, attention is better. So if you know the rule, build it in, and if notes need not be overwritten, simply keep them all. The honest reason to learn this machine is the idea inside it. The soft read lives on in every transformer, and the soft write shows what it takes to learn <em>where</em> a note should go. <strong>Touch every hole a little, and training can show the way. Whether it gets there, you find out by counting all the runs.</strong></Prose>

<H2>{"Run it yourself"}</H2>
<Prose>The first program does the write and the read of section 3 and the slopes of section 2.</Prose>
<Program file="one_slip.py" />
<Output file="one_slip.stdout.txt">{`the old slip, read before writing: [1. 1. 0.]
after rubbing out, holes 1 and 2: [0.  0.9 0.9] [0.1 0.1 0. ]
after adding,      holes 1 and 2: [0.  0.9 1. ] [0.1 0.1 0.9]
read with the same shares: [0.09 0.18 0.91] cut at one half: [0 0 1]
without rubbing out: [0.9  1.   0.92] cut at one half: [1 1 1]

soft choice: shares [0.124 0.338 0.413 0.124] read [0.537 0.751 0.338] loss 0.789
slope of the loss in the four scores: [ 0.164 -0.533  0.339  0.03 ]
after one step of size 1: shares [0.096 0.526 0.268 0.11 ] loss 0.401
hard choice: loss 2.0 slope [0. 0. 0. 0.]`}</Output>
<Prose>The second one finds holes by content and by place, walks, fills a free list and plays the full rack.</Prose>
<Program file="finding_holes.py" />
<Output file="finding_holes.stdout.txt">{`key strength 1 shares [0.4156 0.2786 0.1529 0.1529]
key strength 5 shares [0.8705 0.1178 0.0059 0.0059]
key strength 20 shares [0.9997 0.0003 0.     0.    ]
one hole on: [0.0923 0.7952 0.1066 0.0059] sharpened with 3: [0.0016 0.996  0.0024 0.    ]

The key that knows only the room
whole hole compared: [0.0974 0.9026]  room part only: [0.8808 0.1192]

A walk round 128 holes: largest share, and where it is
(0.1, 0.8, 0.1) gamma 1 [(0.8, 0), (0.293, 0), (0.202, 0), (0.142, 0)] after 1, 10, 20, 40 turns
(0.1, 0.8, 0.1) gamma 2 [(0.97, 0), (0.959, 0), (0.959, 0), (0.959, 0)] after 1, 10, 20, 40 turns
(0, 0.1, 0.9) gamma 1 [(0.9, 1), (0.387, 9), (0.285, 18), (0.206, 36)] after 1, 10, 20, 40 turns
(0, 0.1, 0.9) gamma 2 [(0.988, 1), (0.984, 10), (0.984, 20), (0.984, 40)] after 1, 10, 20, 40 turns

free list for usage .9 .2 .5 1: [0.01 0.8  0.1  0.  ]
written in the order 2, 0, 3: after 2 came 0 and after 0 came 3
the same with shares of 0.9: 2 to 0 0.810, 0 to 3 0.810, false link 2 to 3 0.081

slips waiting, lost by the ring of 8 holes: formula, played, and lost with a free list
2 0.004 0.004 0.0
4 0.100 0.100 0.0
6 0.233 0.232 0.0
7 0.291 0.290 0.0
8 0.344 0.341 0.0

wrong ticks of the majority answer, 5 10 20 40 slips: [0.312, 0.377, 0.412, 0.437]
nights right if one kind of slip in 64 always fails:   [0.924, 0.854, 0.73, 0.533]`}</Output>
<Prose>The machines themselves, with the two games, are in <a href={files + 'memory_machines.py'}>memory_machines.py</a>. To start five NTM runs yourself, take <a href={files + 'train.py'}>train.py</a> and type <code>python train.py copy ntm 0.003 2500 200 5 my-runs</code>. That takes a few minutes on one processor core.</Prose>
<Prose>All 220 runs, failed ones included, are saved in one line each. <a href={files + 'summarise.py'}>summarise.py</a> counts them (<a href={files + 'summarise.stdout.txt'}>output</a>), and <a href={files + 'failed_runs.py'}>failed_runs.py</a> asks where the wrong slips sit (<a href={files + 'failed_runs.stdout.txt'}>output</a>).</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Each task can be done with paper unless it says “coding”. Tasks 3 and 6 also use section 7: the free list and the order of writing.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A thrifty eraser — warm-up"}</H3>
<Prose>Hole 0 holds an old slip, taxi and breakfast: (1, 1, 0). Hole 1 is empty. A new slip (1, 0, 1), taxi and wake-up, is written with shares 0.8 on hole 0 and 0.2 on hole 1. A colleague erases only the boxes that the new slip ticks: <M>{"\\mathbf{e} = (1, 0, 1)"}</M>. What does hole 0 hold afterwards? What does a read with the same shares say, cut at one half? Which erase numbers repair it?</Prose>
<details><summary>Hint</summary><Prose>Work box by box. Which box had a tick that must go?</Prose></details>
<details><summary>Solution</summary><Prose>Taxi: 1 · 0.2 + 0.8 = 1. Breakfast: 1 · 1 + 0 = 1. Wake-up: 0 + 0.8 = 0.8. Hole 1 gets (0.2, 0, 0.2). The read is (0.84, 0.80, 0.68), so breakfast comes out wrongly. The old tick was never rubbed out, because the new slip does not mention it. With erase (1, 1, 1) breakfast falls to 0.2 in hole 0 and to 0.16 in the read. Erase the <em>old</em> ticks, not the new ones.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A head that should stand still — core"}</H3>
<Prose>A head stands at one hole with share 1. At every turn its shift is 0.2 back, 0.6 stay, 0.2 on. How large is the largest share after one turn and after two? With <M>{"\\gamma = 2"}</M> after each shift, the largest share settles near 0.66, with <M>{"\\gamma = 3"}</M> near 0.91. Would you rather turn up <M>{"\\gamma"}</M> or change the shift?</Prose>
<details><summary>Hint</summary><Prose>After two turns the middle is reached in three ways: stay twice, or back and on, or on and back.</Prose></details>
<details><summary>Solution</summary><Prose>0.6, then 0.6 · 0.6 + 2 · 0.2 · 0.2 = 0.44. Without sharpening, 40 turns leave 0.10. Sharpening stops the spreading but does not remove the damage of the last shift. If the head should stand still, say so with the shift: “stay” at 0.99 leaves little to clean up. Sharpening is for the small rest that a soft dial always has.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Room 12 calls twice — core"}</H3>
<Prose>A guest in room 12 orders a taxi, and later rings again: no taxi, wake-up instead. The porter files both slips, each with the code of room 12. In the morning the machine reads by content with the key “room 12”. Slips are written as +1 and −1, and the boxes are taxi and wake-up: (+1, −1) and (−1, +1). What comes out? Name two ways to get the later slip.</Prose>
<details><summary>Hint</summary><Prose>Both holes match the key equally well.</Prose></details>
<details><summary>Solution</summary><Prose>Each hole gets half, and the read is (0, 0): no decision at all. A larger key strength does not help, because the two are tied. Way one: when the second call comes, find the old slip by content <em>first</em>, rub it out and write in the same hole. Then there is only one slip for room 12. Way two: keep both and store when they came. Put a mark for the time into the slip, or follow a “written next” link from the first to the second.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two sick machines — diagnosis"}</H3>
<Prose>Two machines walk through the rack like our trained run: one hole on for each slip, and after the bell the same path again. The rack has 64 holes, and every night has 40 slips. B also works a second night without anybody clearing the rack. The table shows the share of slips that come back entirely right, by their place in the night. In B’s second night every wrong tick is a tick too many; none is missing.</Prose>
<Table caption="Slips entirely right, by place in the night" headings={['Machine and night', 'Slips 1 to 10', 'Slips 11 to 20', 'Slips 21 to 30', 'Slips 31 to 40']} rows={[['A, clean rack', '1.0', '0.7', '0.3', '0.2'], ['B, clean rack', '1.0', '1.0', '1.0', '1.0'], ['B, next night, same rack', '0.18', '0.18', '0.18', '0.18']]} />
<Prose>What is probably wrong with each? What would you print to be sure? What could you try before any new training? And where does the 0.18 come from?</Prose>
<details><summary>Hint</summary><Prose>What grows with the place of a slip? And what lies in a hole when B’s second night begins?</Prose></details>
<details><summary>Solution</summary><Prose>A gets worse with every move, whatever the slip says: its shares spread out, and the peak falls behind. Print the largest share and its hole at each turn. The sharpening dial is too low. In our own small machine with 98% “on”, 2% “stay” and no sharpening we got these (rounded) numbers; with <M>{"\\gamma = 2"}</M> after every move all 40 slips came back right. So first raise that dial by hand.</Prose><Prose>B does not rub out. On a clean rack nobody notices, and nothing in practice ever rewarded it. In the second night each hole holds the ticks of both nights. Print the erase numbers. The quick way out is to clear the rack every morning. If B must work without that, it has to practise two nights in a row.</Prose><Prose>The 0.18: a box comes out wrong if it had a tick yesterday and has none today, which has a chance of 1/4. All six boxes are right with chance <M>{"0.75^6 = 0.178"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Best of ten — core"}</H3>
<Prose>A paper says: “Our memory machine solves the task (best of ten runs). The plain network fails (one run).” Suppose that a single run of <em>either</em> machine solves the task with a chance of 0.3. How likely is it to see exactly this result? What would you ask the authors for?</Prose>
<details><summary>Hint</summary><Prose>The best of ten fails only if all ten fail.</Prose></details>
<details><summary>Solution</summary><Prose>The memory machine is reported as solved with chance <M>{"1 - 0.7^{10} = 0.97"}</M>, the plain network as failed with chance 0.7. Together 0.68: the usual outcome for two machines that are equally good. Ask for the number of runs started and solved, the same for both machines, and for what happened in the runs that failed.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. The parking garage — transfer"}</H3>
<Prose>A garage has numbered bays, and a machine with a soft memory keeps track of the cars. For each request name the way of finding a bay that fits: (a) “the red car with a roof box”; (b) “the bay after the one you just looked at”; (c) “any bay that is empty”; (d) “the car that came in just before mine”. Which requests can the NTM’s dials serve directly?</Prose>
<details><summary>Hint</summary><Prose>What is known in each case: the content, the place, the use, or the time?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Content: a key with colour and roof box, and the parts of the key that you do not know should be masked. (b) Place: gate closed, shift one on. (c) Usage: a list of free bays. (d) Order of writing: a link followed backward, after finding “mine” by content. The NTM has dials for (a) and (b). For (c) and (d) it can only use a trick: always move on, so that the next bay is free and the bay before holds the earlier car. The trick breaks when cars leave in any order.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Last in, first out — coding, stretch"}</H3>
<Prose>Set the dials by hand, without any training: a machine that gives back the slips in <em>reverse</em> order. Use the functions <code>shift</code> and <code>sharpen</code> from <code>finding_holes.py</code>. Every shift must be soft: 0.95 for the wanted move and 0.05 for “stay”. Test it with 12 slips in 16 holes. Then leave out the sharpening. What happens with 20 slips?</Prose>
<details><summary>Hint</summary><Prose>Let the reading head stand at the hole that was written last. After the bell it moves back.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="reverse_machine.py">{`import numpy as np
from finding_holes import sharpen, shift

def reverse_machine(slips, holes=16, on=0.95, gamma=2.0):
    writing = np.eye(holes)[0]
    rack, answers = np.zeros((holes, slips.shape[1])), []
    for slip in slips:
        rack = rack * (1 - writing[:, None]) + writing[:, None] * slip
        reading = writing                                    # stay with the last slip
        writing = sharpen(shift(writing, 0, 1 - on, on), gamma)
    for _ in slips:
        answers.append(reading @ rack)
        reading = sharpen(shift(reading, on, 1 - on, 0), gamma)
    return np.array(answers)

slips = np.random.default_rng(0).integers(0, 2, (12, 6))
print(((reverse_machine(slips) > 0.5) == slips[::-1]).all())     # True`}</CodeBlock>
<Prose>Without sharpening only 2 of these 12 slips come back right (with other random slips we got 2 to 6): both heads blur, and every move adds to it. With 20 slips in 16 holes, the last 16 come back right and the first four are gone, because the writing head came round again. So this memory <em>can</em> be programmed by hand. Learning the program from wrong ticks is the harder part.</Prose></details></div>
</section>
<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Olah and Carter (2016), <a href="https://distill.pub/2016/augmented-rnns/">Attention and Augmented Recurrent Neural Networks</a>, Distill. Drawings of the NTM’s reading and writing.</li>
<li>Graves, Wayne and Danihelka (2014), <a href="https://arxiv.org/abs/1410.5401">Neural Turing Machines</a>. Easy to read; section 3 holds the formulas of our sections 2 to 5.</li>
<li>Collier and Beel (2018), <a href="https://arxiv.org/abs/1807.08518">Implementing Neural Turing Machines</a>. What it takes to make one train. A memory that starts with small equal numbers learned to copy about 3.5 times faster than one whose start is learned.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 December 2026.</Prose>
<ul><li>Graves, Wayne and Danihelka (2014), <a href="https://arxiv.org/abs/1410.5401">arXiv 1410.5401</a>: read, erase, add and addressing (section 3); copying and recall (4.1, 4.3); settings (Table 1). They practised copying with 1 to 20 vectors of 8 bits. Ours differ in size, in Adam instead of RMSProp, in the rack of 24 holes, and in both heads starting at hole 0.</li>
<li>Graves and colleagues (2016), <a href="https://doi.org/10.1038/nature20101">Hybrid computing using a neural network with dynamic external memory</a>, Nature 538: free list, links, and best and mean results over 20 runs (Extended Data Table 1; we quote the first of its two DNC versions).</li>
<li>Csordás and Schmidhuber (2019), <a href="https://arxiv.org/abs/1904.10278">Improving Differentiable Neural Computers</a>: masked keys, wiping freed holes, sharper links.</li>
<li>Rae and colleagues (2016), <a href="https://arxiv.org/abs/1610.09027">Scaling Memory-Augmented Neural Networks with Sparse Reads and Writes</a>: Figure 1, cost.</li>
<li>Zaremba and Sutskever (2015), <a href="https://arxiv.org/abs/1505.00521">Reinforcement Learning Neural Turing Machines</a>: hard choices, trained by reward.</li>
<li>Delétang and colleagues (2023), <a href="https://arxiv.org/abs/2207.02098">Neural Networks and the Chomsky Hierarchy</a>: which networks carry over to longer inputs, on 15 tasks. They report the best run of each machine, for another question than ours.</li>
<li>Ruoss and colleagues (2023), <a href="https://arxiv.org/abs/2305.16843">Randomized Positional Encodings Boost Length Generalization of Transformers</a>: the source of the random rising numbers.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_ntm.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why a hard choice of a place has no slope and a soft one has; carry out one soft write and one read by hand; find a hole by content and by place, and explain what the gate, the shift and the sharpening are for; explain when a free list and a record of the order are needed (section 7); and judge a report about such a machine by asking how many runs were started, how many failed, and what a simple rival does.</Prose>
<Prose>Lessons that continue from here: <a href={mann}>Memory-Augmented Neural Networks (MANN)</a> for learning new classes with a rack, <a href={fast}>Fast-Weight Programmers</a> for notes kept in weights, and <a href={topic('recurrent-meta-learners-rl-snail')}>Recurrent Meta-Learners (RL², SNAIL)</a> for learners that remember without a rack.</Prose>
</section>
</div> };
