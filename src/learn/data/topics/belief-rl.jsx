import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BeliefFigure, BreakFigure, BufferFigure, ChoiceFigure, CorridorFigure, LengthFigure, MethodsFigure, SetFigure } from '../../components/lesson-labs/belief-rl-reading-flow/BrlFigures.jsx';
import { LearnLab, LookLab, WeekLab } from '../../components/lesson-labs/belief-rl-reading-flow/BrlLabs.jsx';
import { Table } from '../../components/lesson-labs/belief-rl-reading-flow/BrlShared.jsx';
import { learnedBelief, weekValue } from '../belief-rl-model.js';
import results from '../belief-rl-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/belief-rl/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const hidden = topic('partial-observability-belief-states-recurrent-policies'), bandits = topic('exploration-vs-exploitation-greedy-ucb-thompson-sampling'), memory = topic('recurrent-meta-learners-rl-snail'), metarl = topic('meta-reinforcement-learning'), sac = topic('sac-soft-actor-critic-maximum-entropy-rl'), vae = topic('vae-elbo'), offpolicy = topic('on-policy-off-policy-importance-sampling'), sets = topic('conditional-neural-processes-cnp-neural-processes'), honest = topic('bayesian-meta-learning-bmaml-versa'), benchmarks = topic('meta-learning-benchmarks'), sim = topic('sim-to-real-transfer-domain-randomization');

const { table, start } = results;
const value = (rule, options) => weekValue(rule, options).toFixed(2);
const of20 = key => `${table[key].best} of 20 (${Math.round(100 * table[key].low)} to ${Math.round(100 * table[key].high)}%)`;
const range = key => `${table[key].min.toFixed(1)} to ${table[key].max.toFixed(1)}`;
const last = results.saved.all.at(-1);

export default { title: 'Meta-RL: PEARL, VariBAD & Context-Based Adaptation', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="brl-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A belief about something hidden, and how it is updated, as in Partial Observability, Belief States & Recurrent Policies; drawing a possible world and acting on it, as in Exploration vs Exploitation; a network that keeps notes over a whole task, as in Recurrent Meta-Learners; and families of tasks that are decision problems, as in Meta-Reinforcement Learning.">Keep a belief about which job you have got, and use it well. Update it by hand, compare three ways to act on it, see when looking first pays, teach a small network the belief, and read what PEARL and VariBAD do and what was measured.</LessonIntro>

<Prose opening="route">For a first pass, read everything except the parts marked “Deeper”: one each in sections 4, 5, 6 and 7.</Prose>

<Prose>You are a supply teacher. Every week you work at a different school, and every school has the same four unmarked doors. Behind one of them is the staff room, and in the staff room there is tea. It is Monday, the first break, eight minutes. You try door 1: brooms and buckets. Six minutes are left. Do you go on to another door? Do you go back and make a better guess in the next break? Or should you have read the wall map in the hall first? Over a week of five breaks these three habits differ a lot: sticking to one drawn guess a break gives you 22.24 minutes with tea, on average, going through the doors in a good order gives 28, and reading the map first gives 29, the best there is. So a list on paper is one minute from the best. We will also let a network learn from past weeks. It finds nothing better than the one-line plan. What it shows is how such a belief can be learned when nobody writes the list.</Prose>

<H2>{"1. Four doors, one belief"}</H2>
<CorridorFigure />
<Prose>A school is a <strong>task</strong>. You do not know which one you have got, but you know many past ones: in ten schools the staff room was behind door 1 four times, behind door 2 three times, then twice and once. These shares are your <strong>belief</strong> on Monday morning: one number for each possible school, adding up to 1. Write it <M>{"b"}</M>.</Prose>
<Prose>Then you open door 1, and it is empty. The school with tea behind door 1 is out. What about the others? Nothing has happened that speaks for or against door 2 compared with door 3. So they keep their proportions, 3 to 2 to 1, and share what is left:</Prose>
<BeliefFigure />
<Prose>Cross out, then divide by what is left. That is the whole update. (With clues that are only sometimes right, you multiply by a chance instead of crossing out; <a href={hidden}>Partial Observability</a> does that in full. The only new thing here is that the hidden state is the job itself, and it stands still all week.)</Prose>
<Prose>Two neighbours of this lesson work on the same problem from other sides:</Prose>
<Table caption="Three lessons about finding out which task you have got" headings={['Lesson', 'What it adds']} rows={[
  [<a href={metarl}>Meta-Reinforcement Learning</a>, 'the first tries on a new task and what they are paid for; a gradient step as the way to adapt'],
  [<a href={memory}>Recurrent Meta-Learners</a>, 'notes inside a network, trained on the reward of the whole stay'],
  ['this lesson', 'the belief itself: hold a guess, drop it, or plan with the doubt; how a network learns the belief; when it is wrong']]} />
<Prose>So now you have four numbers. But you can only open one door at a time. Which one?</Prose>

<H2>{"2. Act as if one guess were true"}</H2>
<Prose>A simple idea: draw one school from your belief, and for the whole break act as if you were in it. If you draw “door 3”, you walk to door 3 and expect tea. In the next break, draw again from what you believe by then. This is <strong>posterior sampling</strong>: a possible world is drawn from the belief for each episode and followed to its end. You may know it for a single choice as Thompson sampling (<a href={bandits}>Exploration vs Exploitation</a>). Here an episode is a break, and a break is long.</Prose>
<Prose>It has good sides. You only ever need plans for <em>known</em> schools, and these are easy: walk to the door. You try the likely doors often and the unlikely ones now and then. And you do find the tea in the end.</Prose>
<Prose>What is it worth in the first break? You draw door <M>{"d"}</M> with its chance, and you are right with the same chance. Being right gives 8 − 2 = 6 minutes:</Prose>
<Equation>{"(0.4^2+0.3^2+0.2^2+0.1^2)\\cdot 6 = 1.8"}</Equation>
<Prose>Now look at what happens in the break when the guess was wrong.</Prose>
<BreakFigure />
<Prose>At minute 2 you <em>know</em> that door 1 is empty. The guess has failed, and there are six minutes left. But you had decided to act on this guess for the whole break. So you stand at the broom cupboard until the bell. The other two rows use the same belief and the same minutes better.</Prose>
<WeekLab />
<Prose>Change the plan and the door. Holding a guess can be lucky, but in most weeks grey minutes pile up. Here are the means over all schools, with other simple habits beside them:</Prose>
<Table caption="Minutes with tea in a week of five breaks. The most anyone could get is 30. All values are exact" headings={['Plan', 'Minutes', 'What it uses']} rows={[
  ['the door is known', value('known'), 'somebody told you: an upper limit'],
  [<strong>wall map first, then the door it names</strong>, value('best'), 'the map, memory; no plan is better (section 4)'],
  [<strong>list by share: go on within the break, remember what was empty</strong>, value('list'), 'past shares, memory'],
  ['guess drawn, dropped as soon as it fails', value('dropped'), 'past shares, memory'],
  ['wall map in every break', value('always'), 'the map, no memory between breaks'],
  ['likeliest guess, one a break: past plans in turn', value('likeliest'), 'past shares, memory'],
  [<strong>guess drawn, held for the break</strong>, value('held'), 'past shares, memory'],
  ['the same round of doors in every break', '20.00', 'past shares, no memory']]} />
<Prose>Remember what you saw and go by past share: 28. That is one minute from the best, and nearly six more than the held guess. Even a visitor who forgets everything overnight and reads the map again every break does better than the held guess.</Prose>
<Prose>Where do the lost minutes go? <strong>Most of them are lost by holding on.</strong> Drop a drawn guess the moment it fails, and 22.24 becomes 27.41.</Prose>
<Prose>Is holding a guess always so expensive, then?</Prose>

<H2>{"3. When holding on is free"}</H2>
<Prose>Let the breaks have other lengths:</Prose>
<LengthFigure />
<Prose>The longer the break, the more a held guess loses: {(weekValue('known', { minutes: 4 }) - weekValue('held', { minutes: 4 })).toFixed(1)} minutes a week with breaks of 4 minutes, {(weekValue('known', { minutes: 12 }) - weekValue('held', { minutes: 12 })).toFixed(1)} with breaks of 12. The other three plans lose nearly the same at every length from 8 minutes on, because they use the time after a failure. A held guess learns one thing per episode, however long the episode is.</Prose>
<Prose>Now make the break so short that there is time for one door only: three minutes. Take away the map, and let all four doors be equally likely. Then the drawn guess, held or dropped, and the list all get <strong>{value('held', { minutes: 3, shares: [0.25, 0.25, 0.25, 0.25] })} of 5</strong>, and no plan does better. With one try per episode there is nothing to go on to. With equal shares no door is a better guess than another. And there is nothing else to look at.</Prose>
<Prose>All three conditions are needed. With one door a break and our unequal shares, the draw gets {value('held', { minutes: 3 })} and the list {value('list', { minutes: 3 })}: drawing sometimes takes the less likely door first. So before you hold a guess for a whole episode, ask how much an episode can teach you.</Prose>
<Prose>Everything so far was a walk to some door, and every such walk is the right walk for some school. Must it be?</Prose>

<H2>{"4. Plan with the doubt"}</H2>
<Prose>The wall map costs one minute more than going straight to a door. If you knew the school, whichever it is, you would never read it. (The lookout on the hill in <a href={metarl}>Meta-Reinforcement Learning</a> is of the same kind.) A rule that asks “what would I do if my guess were true?” therefore never walks to the map. To see that it pays, you have to put the doubt into the sum:</Prose>
<ChoiceFigure />
<Prose>Reading the map gives tea at minute 3, so 5 minutes for certain. Going by the list gives 6, 4, 2 or 0 minutes with chances 0.4, 0.3, 0.2 and 0.1, on average 4. After the first break both ways know the door. So the map wins by one minute, 29 to 28.</Prose>
<Prose>This is what it means to <strong>plan with the belief</strong>. The situation you plan from is no longer only “where am I, how late is it”, but also “what do I believe”. A walk to a door has two outcomes, and each comes with its own new belief. If <M>{"t"}</M> is the minute at which you would arrive and <M>{"V"}</M> stands for what the rest of the week is worth:</Prose>
<Equation>{"\\begin{aligned}\\text{door } d:\\quad & b(d)\\,\\big[(8-t)+V_{\\text{door known}}\\big]\\\\ &{}+\\big(1-b(d)\\big)\\,V_{\\,b\\text{ without }d}\\end{aligned}"}</Equation>
<Prose>Take the best walk in every such situation, starting from the end of the week, and you have a plan that no other plan beats on average. It is called <strong>Bayes-adaptive</strong> or Bayes-optimal: best for somebody who starts from exactly these past shares and counts every minute of the week. It looks things up only as far as that pays within the week.</Prose>
<Prose>Our best plan turns out to be one line, “map first”. What makes it a plan, and not a habit, is that it changes when the numbers change:</Prose>
<ul><li><strong>The map is further away.</strong> One minute further than our own map: still look. With two, both ways get 28. Beyond that, go by the list: the search costs only two minutes on average, so a look may not cost more.</li>
<li><strong>The time is running out.</strong> Breaks of three minutes, even shares. With one break left the map is worthless, 0 against 0.25: you would know the door and have no time to use it. With two breaks left it wins, 1 against 0.75.</li></ul>
<LookLab />
<Prose>Try four minutes extra, then long and short breaks. At our shares the look must earn its walk, and the readout changes sides.</Prose>
<FlowCheck prompt="Your colleague says: “Reducing uncertainty is always good, so read the map.” What is missing?"><Prose>What the knowledge is good for. The map is worth the minutes it saves in the breaks that are left, less the minutes it costs. With a far map or with no time left, not knowing is the better deal.</Prose></FlowCheck>
<div className="brl-branch"><p className="brl-branch-head"><strong>Deeper: all plans, exactly.</strong> The program goes through every belief that can arise. There are only fifteen sets of empty doors, so this takes a moment.</p>
<Program file="plans.py" />
<Prose>With more doors, or with clues that are only sometimes right, the number of possible beliefs explodes. That is why larger problems need something learned.</Prose></div>
<Prose>All this used the right belief. We had the shares on a sheet of paper, and four possible schools with names. Suppose nobody has written them down. Can a network find the belief by itself, from past weeks?</Prose>

<H2>{"5. Learn the belief by foretelling"}</H2>
<Prose>In the past weeks we have seen which doors were tried and whether there was tea. We were never told “this was a door-3 school”. So what can we train on? On what happened next. Let the network read what was seen so far, and let it say: <em>with what chance will there be tea behind the door that is tried next?</em> Then score it by how surprised it was.</Prose>
<Prose>Why should that give a belief? Take all past weeks with the same record, say “door 1 empty”, in which door 2 was tried next. In half of them there was tea. A network that must give one answer to all of them is least surprised, on average, if it says one half. And one half is just what the belief says about door 2. To foretell well you must believe well.</Prose>
<Prose>Our network is as small as can be. A record is a <em>set</em> of empty doors, because the order in which you found them empty tells you nothing. Every empty door adds its own four numbers to a common start, and a softmax turns the sums into chances:</Prose>
<SetFigure W={last} show={learnedBelief(last, [0, 2])} />
<Output file="foretell.py">{`exact              start 0.400 0.300 0.200 0.100   door 1 empty 0.000 0.500 0.333 0.167
all moments        start 0.399 0.302 0.199 0.100   door 1 empty 0.000 0.499 0.332 0.170   largest error, run by run: 0.019 to 0.044`}</Output>
<Prose>These are the means of 20 trainings. In every one of them the largest error over all fifteen possible records was below 0.05. The network has found the past shares and the rule “cross out and divide”, from tea alone.</Prose>
<H3>{"A trap: which door do you ask about?"}</H3>
<Prose>Suppose we score a learner’s belief in another way, which looks even better: at every moment, let it foretell <em>all</em> doors that were tried in that week. More questions, more to learn from. But this score teaches a wrong belief.</Prose>
<Prose>Think of weeks played by the list. Door 4 is tried only if the other three were empty, and then the tea is always there. So whenever the network is asked about door 4, the answer is “tea”. It learns, before anything has happened, that door 4 is much better than it is. Worked out exactly, this score is lowest at 0.28, 0.29, 0.27, 0.16. The right belief is 0.4, 0.3, 0.2, 0.1.</Prose>
<Prose>The cure is a condition: <strong>the door asked about must be chosen from the record so far, not from what came later.</strong> The next door is chosen that way. In 20 trainings on weeks played by the list, the next door gives door 1 a chance of {start['list, next door'][0].toFixed(2)} at the start, the whole week {start['list, whole week'][0].toFixed(2)}.</Prose>
<LearnLab />
<Prose>Go through the past weeks with the slider. The third button is the trap.</Prose>
<H3>{"What VariBAD and PEARL do"}</H3>
<Prose>In our school the possible tasks can be counted. When a robot runs on another slope or with another load, they cannot. Then the summary of a task is not four chances but a short list of numbers, a <strong>code</strong> <M>{"z"}</M>, and the belief is a spread over codes: a mean and a width for each number. Two well-known methods learn such a summary in different ways.</Prose>
<MethodsFigure />
<Prose><strong>VariBAD</strong> (Zintgraf and colleagues, 2020) comes close to what we just did. A recurrent network reads the record step by step and keeps a belief over <M>{"z"}</M>. A second network, the decoder, has to foretell rewards and next states from a drawn <M>{"z"}</M>. The policy reads the mean <em>and the spread</em>, so it is told how sure the summary is. The aim is the plan of section 4: count every step, and look only as far as it pays. At run time the decoder is not used.</Prose>
<Prose><strong>PEARL</strong> (Rakelly and colleagues, 2019) reads the record as a set, as our small network does. Each step of experience gives its own bell curve over <M>{"z"}</M>, and the curves are multiplied (sets are the subject of <a href={sets}>Conditional Neural Processes</a>). It does not foretell rewards or states. Its summary is trained through the error of the critic, the network that estimates the return; in the authors’ tests that worked better. The policy reads <em>one draw</em> of <M>{"z"}</M>, and keeps it for the whole episode.</Prose>
<Prose>That is the scheme of section 2. A guess held for a break is the rule that PEARL follows <em>if its policy trusts the draw</em>. But PEARL’s policy is a trained network that also sees the state. If the state shows an empty cupboard, such a network might learn to walk on. We did not run PEARL, and 22.24 is a number about our rule, not about PEARL.</Prose>
<Table caption="What trains the summary, and what the policy is told" headings={['Method', 'Summary trained by', 'Policy reads', 'Data for training']} rows={[
  ['PEARL (2019)', 'the critic’s error', 'one draw of z, and the state', 'policy: everything stored; summary: recent records'],
  ['VariBAD (2020)', 'foretelling rewards and states', 'mean and spread of the belief, and the state', 'policy: fresh; summary: a larger store'],
  ['belief network of Humplik and colleagues (2019)', 'the true task, told in training', 'the learned belief, and the state', 'fresh or stored'],
  [<>RL² (<a href={memory}>Recurrent Meta-Learners</a>)</>, 'nothing of its own: the reward trains the whole memory', 'the memory, and the state', 'fresh']]} />
<div className="brl-branch"><p className="brl-branch-head"><strong>Deeper: the two losses.</strong></p>
<Prose>VariBAD uses the bound of the variational autoencoder (<a href={vae}>VAE & ELBO</a>), once for every step of the week. Let <M>{"q_t(z)"}</M> be the belief after step <M>{"t"}</M>. The bound is</Prose>
<Equation>{"\\begin{aligned}\\mathbb{E}_{z\\sim q_t}\\big[&\\log p(\\text{whole record}\\mid z)\\big]\\\\ &{}-\\mathrm{KL}\\big(q_t\\,\\|\\,q_{t-1}\\big)\\end{aligned}"}</Equation>
<Prose>The first part asks the code to explain the whole record, past and future. The second lets the belief move away from the last one only if that helps; at the start, <M>{"q_{-1}"}</M> is a standard bell curve. In the paper the code is called <M>{"m"}</M>. The authors do not send the reward’s slope back into the belief network, because they found that it is usually not needed.</Prose>
<Prose>Our trap above was worked out for our small network. What it means for a decoder that is told the later part of the record too, we have not worked out.</Prose>
<Prose>PEARL’s belief from <M>{"N"}</M> steps of experience <M>{"c_n"}</M> is a product, and the order does not matter in a product:</Prose>
<Equation>{"q(z\\mid c_1,\\dots,c_N)\\ \\propto\\ \\prod_{n=1}^{N} g(z\\mid c_n)"}</Equation>
<Prose>Each <M>{"g"}</M> is a bell curve that a network computes from one step. The KL to a standard bell curve is added to the critic’s loss, so that the code stays simple.</Prose>
<Program file="foretell.py" /></div>
<Prose>One entry in the table looks odd. PEARL’s policy learns from everything stored, but its summary only from recent records. Why two kinds of data?</Prose>

<H2>{"6. Old records, fresh records"}</H2>
<Prose>Steps in the world are expensive, so one would like to learn from old ones again and again. That is the strength of off-policy learning (<a href={offpolicy}>On-Policy, Off-Policy & Importance Sampling</a>). PEARL builds on <a href={sac}>SAC</a>, whose critic and policy may learn from any stored step. But what about the summary?</Prose>
<BufferFigure />
<Prose>For the <em>exact</em> belief it would not matter who collected the record. “Doors 1 and 3 were empty” means the same whether a careful colleague tried them or a coin did. This holds if three things are true: whoever chose the doors knew only the record and not the school; the record is complete; and the schools come with the same shares.</Prose>
<Prose>For a belief that a network <em>learns</em> it does matter, because the network is only good at records like those it was trained on. We trained the small network again, but only on moments at which at least two doors had already been found empty:</Prose>
<Output file="foretell.py">{`exact              start 0.400 0.300 0.200 0.100   door 1 empty 0.000 0.500 0.333 0.167
late moments only  start 0.326 0.263 0.230 0.180   door 1 empty 0.000 0.447 0.340 0.213   largest error, run by run: 0.058 to 0.110`}</Output>
<Prose>With long records it is right. On Monday morning, with nothing seen, it is wrong. In all 20 runs door 1 gets too little, between 0.30 and 0.36. The empty record never came up in training, so nothing told the network what to say. (That the four chances lean towards each other comes from this small network and its start at zero. Another network could be wrong in another way.) Going by the list would lose nothing here, because the mean order of the doors is still right; a drawn guess would.</Prose>
<Prose>A stored week from long ago is full of long records, or of records made by a clumsy early policy. A new school begins with an empty record, and then come the records that the <em>present</em> policy makes. PEARL’s authors therefore draw the records for the summary from the most recently collected data. They tested it on one task, a simulated cheetah that must run at an unknown speed, with three seeds in their main comparison (the ablation does not say how many). When the summary learned from the whole store, the score was clearly lower. Our network shows a fault of the same shape. It is not a test of PEARL, and the paper offers its reason without testing it apart.</Prose>
<div className="brl-branch"><p className="brl-branch-head"><strong>Deeper: why the exact belief does not ask who chose the doors.</strong></p>
<Prose>The chance of a whole record in school <M>{"i"}</M> is a product: the past share of <M>{"i"}</M>, times the chance of everything that was <em>seen</em>, times the chance of every door that was <em>chosen</em>:</Prose>
<Equation>{"p_i\\ \\prod_t P(\\text{seen}_t\\mid i,\\text{door}_t)\\ \\prod_t P(\\text{door}_t\\mid \\text{record}_t)"}</Equation>
<Prose>The last product does not contain <M>{"i"}</M>, because the chooser did not know the school. To get the belief we divide by the sum over all schools, and the last product cancels. If the chooser <em>did</em> know the school, it would not cancel: a colleague who walks straight to door 3 tells you something. Humplik and colleagues use this fact to train a belief network on stored experience, and still found that it needed a guard against records unlike the present ones.</Prose></div>
<FlowCheck prompt="You find a box with 10,000 old weeks. In all of them the teacher read the wall map first. Which part of the belief can a network learn from them by foretelling, and which not?"><Prose>It can learn the shares at the start (the map names the door) and that the map is right. It never sees a record like “door 1 empty, map not read”, so what it says there is a guess.</Prose></FlowCheck>
<Prose>Suppose the belief is learned, and it is right. Is the rest easy?</Prose>

<H2>{"7. A right belief is not yet a plan"}</H2>
<Prose>The policy still has to discover what to <em>do</em> with the doubt. Reading the map costs a minute at once and pays only later. We trained four small learners on a week of three breaks, where the best plan gets 17 of 18 minutes and the list 16. All had the same number of past weeks, 6,400. All are told the place, the minute, the break, and what the last walk of this break showed. They differ in what they have from <em>earlier</em>: one has a memory trained by reward alone, the plain learner of <a href={memory}>Recurrent Meta-Learners</a>. One reads a belief trained by foretelling. One is handed the exact belief. One has nothing. Twenty runs each, with a strong and with a weak push to keep trying things (an entropy bonus, see <a href={sac}>SAC</a>):</Prose>
<Table caption="Runs that found the best plan, 17 of 18 minutes. In brackets: 95% interval, the shares that 20 runs leave plausible. Then the lowest and highest score" headings={['Learner', 'Strong push: found it', 'Strong push: minutes', 'Weak push: found it', 'Weak push: minutes']} rows={[
  ['memory, reward only', of20('recurrent 0.3'), range('recurrent 0.3'), of20('recurrent 0.03'), range('recurrent 0.03')],
  ['belief by foretelling', of20('foretell 0.3'), range('foretell 0.3'), of20('foretell 0.03'), range('foretell 0.03')],
  ['exact belief handed over', of20('exact 0.3'), range('exact 0.3'), of20('exact 0.03'), range('exact 0.03')],
  ['no memory of earlier breaks', of20('forgets 0.3'), range('forgets 0.3'), of20('forgets 0.03'), range('forgets 0.03')]]} />
<Prose>With enough pushing the learners with a memory or a belief find the best plan (one run of the 60 ended just below it), the one without a belief target too. So this week does not show that a belief target is needed. (It does not show that one never helps.) The learner without memory ends at 15, the most that is possible without remembering: it reads the map in every break.</Prose>
<Prose>With a weak push, 7 of the 20 runs that were <em>given</em> the exact belief still did not find the best plan. Six of them stopped at the list. They were told exactly how much they did not know, and still did not take the walk that would have told them more. The other differences in the weak columns were measured at one setting that was not searched for each learner, so do not read an order into them.</Prose>
<Prose>One word about how we got here. When we first built the learners, the one without memory got 16.9 minutes on average in five runs with a strong push, nearly the best plan. It could still see its last walk of the break before, and “do again what worked” is all the memory this week needs. A test in which the forgetful learner wins cannot say anything about memory, so now each break begins with an empty view.</Prose>
<div className="brl-branch"><p className="brl-branch-head"><strong>Deeper: the four learners.</strong> One program, about twenty seconds for each row and push.</p>
<Program file="learners.py" />
<Prose>The settings were chosen on five other runs: training rate 0.01, 0.03 and 0.1, bonus 0.03 to 1. With 0.03 and 0.3 every learner did as well as with any other setting tried (bonus 0.03, 0.1, 0.3 and 1 at rate 0.03; rate 0.01 and 0.1 at bonus 0.3). (The foretelling learner had the wrong target of section 5 in that search. With the right one we checked only bonus 0.03, 0.1 and 0.3 at rate 0.03; 0.3 was again best, with 17.0 in all five runs, the most there is, so no larger bonus was needed.) The learner with the foretold belief is scored on what the <em>next walk</em> shows, tea or not at a door, the name on the map in the hall.</Prose></div>
<Prose>So far every new school was like the past ones. What does a belief do with a school that is not?</Prose>

<H2>{"8. When the belief is wrong"}</H2>
<H3>{"A share of zero never grows"}</H3>
<Prose>A new school has <em>five</em> doors, and the staff room is behind the fifth. No past school had that, so its share is 0. Dividing by what is left never makes something out of 0. With one door a break and no map, a visitor who goes by the four known doors never gets any tea, in five breaks or in fifty.</Prose>
<Prose>The cure is cheap. Keep a little back for “none of these”, say 1 in 20, and take it from the others in proportion. Then the fifth door is tried once the four are empty, on the fifth day. On usual schools this costs nothing: the order of the four doors is the same as before. That is true as long as the share you keep back is below 1 in 11. Above that, the fifth door overtakes door 4. And it is true for the list; a drawn guess would now and then waste a break on the fifth door.</Prose>
<Prose>Note who does not have this problem: the visitor who reads the wall map. The map names the fifth door whatever was believed before. A look at the world repairs what no sum over old schools can. (If they can <em>read</em> the answer, that is. A trained policy that has never seen “door 5” on a map may not know what to do with it.)</Prose>
<H3>{"Too sure"}</H3>
<Prose>Now the right door is stuck in one break of five, and a stuck door looks like any locked cupboard. Then “door 1 did not open” is only a hint. The honest belief afterwards is 0.12, 0.44, 0.29, 0.15. What does it cost to be too sure and to cross door 1 out for good? (Somebody who has crossed out all four starts again.) One door a break, five breaks, counted in breaks with tea:</Prose>
<Table caption="Breaks with tea out of five, always the likeliest door. Exact" headings={['Past shares', 'Right door stuck in', 'Belief allows for it', 'Crossed out for good']} rows={[
  ['4, 3, 2, 1 of 10', '1 break of 5', '2.784', '2.784'], ['4, 3, 2, 1 of 10', '2 breaks of 5', '1.810', '1.776'],
  ['7, 1, 1, 1 of 10', '1 break of 5', '3.165', '3.088'], ['7, 1, 1, 1 of 10', '2 breaks of 5', '2.202', '1.992']]} />
<Prose>At our shares it costs nothing or next to nothing. The next door is a better bet than a second try at door 1 anyway. If door 1 is the usual place, in seven of ten schools, it is worth a second try before all the others, and whoever has crossed it out misses that. So a belief that is too sure hurts when the crossed-out job was by far the likeliest. How to measure whether a learned belief is honest is the subject of <a href={honest}>Bayesian Meta-Learning</a>.</Prose>
<Prose>For learned beliefs the authors of VariBAD name both dangers for tasks unlike the past ones: the belief itself will be wrong, and the policy does not know how to read a belief it has never met. They suggest watching how badly the decoder foretells what is seen: when it is often surprised, the task is probably new. That is easy to do and worth doing (on our schools: tea where the belief said 0).</Prose>
<Prose>What of all this has been seen outside our corridor?</Prose>

<H2>{"9. What was measured, and what to choose"}</H2>
<Table caption="Published comparisons with their conditions. We did not repeat any of these runs" headings={['Source', 'What was found', 'Under which conditions']} rows={[
  ['PEARL, 2019', '20 to 100 times fewer training steps than ProMP, MAML and RL²; higher final score in five of six tasks', 'six simulated robot tasks, three seeds; scored after two episodes on the new task; the rivals learn from fresh data only'],
  ['VariBAD, 2020, a 5 × 5 grid with a hidden goal', 'the Bayes-optimal plan is as good as knowing the goal from the 2nd episode on, VariBAD from the 3rd; posterior sampling needs about six. Exactly Bayes-optimal: VariBAD in 4 of 20 runs, RL² in none; both come very close', '20 seeds; all steps count'],
  ['VariBAD, 2020, four simulated robot tasks', 'VariBAD and RL² both adapt within their first episode, RL² at a lower level on three of the four tasks. PEARL jumps in its 3rd episode but stays below VariBAD on Cheetah-Dir (a simulated cheetah that must find out which way to run) and Walker, and needs far fewer training steps', '5 seeds; PEARL is not made for a single episode, as the authors say'],
  ['Ni and colleagues, 2022', 'a well-tuned plain recurrent learner is ahead of VariBAD on Cheetah-Dir and behind it on Ant-Dir (the same task for a simulated ant)', '4 seeds; VariBAD’s curves copied from its own repository, so two programs are compared, trained for different numbers of steps'],
  ['Survey by Beck and colleagues', 'Cheetah-Dir: RL² 1,200, VariBAD 2,000; with a hypernetwork inside, RL² 2,400, VariBAD 2,200', 'return in the first episode, collected from two papers, rounded to hundreds']]} />
<Prose>So in public too, the plain recurrent learner is a serious rival: close to VariBAD in one place, behind in another, ahead in a third.</Prose>
<Prose>Our section 7 has a published partner as well. Zintgraf and colleagues (2021) took a simulated cheetah that must find out whether to run forwards or backwards, and paid it only after it had gone some way. VariBAD scored −1.1, RL² −0.7 and PEARL −0.1 (which gets half the episode to find out). A learner that was given the exact belief did no better:</Prose>
<Table caption="The same task with the exact belief handed over (their Table 1b)" headings={['Training', 'Return']} rows={[['no bonus', '−3.0'], ['bonus for new beliefs', '−3.6'], ['bonus for new places', '639'], ['bonus for new pairs of place and belief', '824']]} />
<Prose>The bonus rewards trying something new during <em>training</em>. With the last one they reach 819.6 with a learned belief too. They call the method HyperX.</Prose>
<Prose>A practical note on code. When we read it on 26 December 2026, the public repository of PEARL still carried a note of 22 May 2020 that one of the six experiments, ant-goal, “is currently not reproduced correctly”, and a list entry saying that its recurrent variant of the summary is incorrect. Check such notes before you build a comparison on a program.</Prose>
<H3>{"The answer"}</H3>
<Prose>After a few tries you hold a belief. Should you act as if one guess were true? <strong>Only if an episode has room for one try anyway.</strong> At the broom cupboard with six minutes left: go on to door 2. That alone turns 22.24 minutes a week into 27.41, and going in the order of the past shares makes it 28. Better still, plan with the doubt and read the map first: 29. That last minute is all that the best plan has over the list on paper, and it is gone if the map is two minutes further away than a door.</Prose>
<Prose>And how does a network learn such a belief? By foretelling what the next step will show, on records like those it will meet. On our week that led to the same one-line plan, and so did a plain recurrent learner without any belief target. Learn a belief when nobody can write the list of tasks down, when you want to <em>see</em> how sure the agent is, or when you want to train on stored steps.</Prose>
<Table caption="Ways to use what you know about past tasks. Minutes of 30, except where noted" headings={['Way', 'On our week', 'Good when', 'Watch out for']} rows={[
  [<strong>list by past share, remember, go on at once</strong>, '28', 'the tasks can be listed; the first thing to try', 'a task that is on no list'],
  ['past plans in turn, one an episode', '24', 'only one try fits into an episode', 'wasted time in long episodes'],
  ['one guess drawn, held for the episode', '22.24; dropped when it fails 27.41', 'one try an episode, and plans for known tasks are easy to get', 'long episodes; looks that are right for no single task'],
  [<strong>plan with the doubt</strong>, '29', 'the tasks can be listed and the sum can be done', 'the number of beliefs explodes; best only for these past shares'],
  ['one policy without memory', '25 (map in every break), 20 (same round)', 'the task shows itself at once', 'pays for the same look again and again'],
  [<>plain recurrent learner (<a href={memory}>RL²</a>)</>, `the best plan in ${table['recurrent 0.3'].best} of 20 runs (three breaks)`, 'many past tasks; every step counts', 'hard to see what it believes; needs a push to try'],
  ['learned belief, policy reads it (VariBAD’s aim)', `the best plan in ${table['foretell 0.3'].best} of 20 runs (three breaks, our small world)`, 'tasks cannot be listed; you want to see the doubt', 'what it is asked in training; tasks unlike the past'],
  ['learned summary, one draw an episode (PEARL)', 'not run here', 'steps in training are expensive; the first episodes on a task are free', 'needs records like the present ones; built for several episodes']]} />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Paper is enough for all tasks. You can check the first three by changing the shares in <code>plans.py</code>.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A smaller school"}</H3>
<Prose>Three doors, with tea behind them in 5, 3 and 2 of 10 past schools. Walks and breaks as in the lesson (2 minutes to a door, 8 minutes). You find door 2 empty. What is your belief? And what is one single break worth, starting from the past shares, if you hold a drawn guess, if you hold the likeliest guess, and if you go by the list?</Prose>
<details><summary>Hint</summary><Prose>For the drawn guess, being right has the chance “draw it” times “it is there”, added over the doors.</Prose></details>
<details><summary>Solution</summary><Prose>Belief: 0.5 / 0.7 = 0.714 for door 1 and 0.2 / 0.7 = 0.286 for door 3. Drawn guess: (0.25 + 0.09 + 0.04) · 6 = 2.28 minutes. Likeliest: 0.5 · 6 = 3. List: 0.5 · 6 + 0.3 · 4 + 0.2 · 2 = 4.6.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Two doors"}</H3>
<Prose>Only two doors, equally likely. Five breaks of eight minutes. Work out the week for a guess that is held, for a guess that is dropped when it fails, and for the wall map (tea at minute 3). Why is there hardly anything to plan here?</Prose>
<details><summary>Hint</summary><Prose>How much do you know after one empty door?</Prose></details>
<details><summary>Solution</summary><Prose>Held: 0.5 · 6 + 24 = 27, because after the first break the door is known either way. Dropped: 0.5 · 6 + 0.5 · 4 + 24 = 29. Map: 5 + 24 = 29. One empty door tells you everything, so the first guess is itself as good as a look. The only mistake you can make is to stand still.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. How far may the map be?"}</H3>
<Prose>In another town door 1 has the tea in 7 of 10 schools and each other door in 1 of 10. Five breaks of eight minutes. Up to how many extra minutes is it worth reading the wall map first?</Prose>
<details><summary>Hint</summary><Prose>At which minute does the list find the tea, on average?</Prose></details>
<details><summary>Solution</summary><Prose>The list finds it at minute 0.7 · 2 + 0.1 · (4 + 6 + 8) = 3.2, so the first break is worth 4.8 minutes. With the map you sit down at minute 2 plus the extra. That is better as long as the extra is below 1.2 minutes. At one minute: 5 against 4.8, look. At two: 4 against 4.8, go to door 1. The surer you are, the less a look is worth.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. The relief bell-ringer"}</H3>
<Prose>A relief bell-ringer comes to a different tower for a few evenings each time. In the dark there are three light switches, and one of them works. In past towers it was each of them equally often. For each case say whether “draw one switch and stay with it for the evening” loses anything, and which condition of section 3 decides it. (a) The switches are side by side, and trying one takes a second. (b) A wrong switch blows the fuse, and the light can be tried again only the next evening. (c) As (b), but on past towers it was the left switch in half of the cases. (d) As (b), and a sheet in the vestry says which switch it is; fetching it takes an evening.</Prose>
<details><summary>Hint</summary><Prose>One try per episode; equal shares; nothing else to look at.</Prose></details>
<details><summary>Solution</summary><Prose>(a) It loses nearly the whole evening: there is room for many tries. (b) It loses nothing; all three conditions hold. (c) It loses a little: the likeliest switch first would be better than a draw. (d) It depends on the evenings that are left. With one evening the sheet is useless. In turn, the light is found on evening 1, 2 or 3, so on average one evening is lost. The sheet also costs exactly one evening. Over a long stay the two are level.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. The caretaker’s tip"}</H3>
<Prose>Shares 4, 3, 2, 1 of 10. A caretaker says: “Door 3.” Caretakers are right in 3 of 4 cases; otherwise they name one of the other three doors, each equally often. What is your belief? A second caretaker says “Door 3” as well. What is it now? What if the second one only repeats what they heard from the first?</Prose>
<details><summary>Hint</summary><Prose>Multiply each share by the chance that a caretaker says “door 3” if the tea is there: 1/12, 1/12, 3/4, 1/12. Then divide by the sum.</Prose></details>
<details><summary>Solution</summary><Prose>Products 0.0333, 0.025, 0.15, 0.0083, sum 0.2167. Belief 0.154, 0.115, 0.692, 0.038. After a second caretaker who found out alone: 0.024, 0.018, 0.953, 0.006. If the second only repeats the first, nothing new was seen and the belief stays at 0.692. Counting the same evidence twice is the commonest way to be too sure.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. A bad first break"}</H3>
<Prose>A colleague trains a summary network. Every training example is a complete stored week, and the network is scored on all doors tried in that week. On new schools the agent is good from Wednesday on and strangely poor on Monday. Name two faults that could do this, and one check for each that needs no new training.</Prose>
<details><summary>Hint</summary><Prose>Which record does the agent hold on Monday morning? And who chose the doors it was asked about?</Prose></details>
<details><summary>Solution</summary><Prose>First: the network has never seen an empty or short record. Check: compare its belief for the empty record with the past shares. Second: the doors asked about depend on what was found later, so doors that are tried only at the end look too good. Check: count how often there was tea among all askings about each door, and compare with the past shares; or work out where the score is lowest, as in section 5. The repairs: cut each week at a drawn moment, the first one included, and ask only about the next step.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Read a report"}</H3>
<Prose>A made-up report about delivery robots says: “The agent with a learned belief earns 2,310, a plain recurrent learner 2,150. So the belief explains the gain.” The small print: four runs each; the recurrent learner’s numbers come from another group’s repository; the belief agent was also paid a bonus for new places during training; both were scored in their third episode. Give four reasons why the last sentence does not follow. Which run would you ask for first?</Prose>
<details><summary>Hint</summary><Prose>What differs between the two agents besides the belief? And what happened in episodes one and two?</Prose></details>
<details><summary>Solution</summary><Prose>Two different programs are compared. Only one of the agents had the bonus. Four runs without a word about their spread do not carry a gap of 160. The third episode hides what the first two cost. Ask first for the recurrent learner in the <em>same</em> program with the <em>same</em> bonus, and for the reward of all three episodes together. If the gap is still there with more runs, the belief may be the reason.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. None of these"}</H3>
<Prose>Three doors with shares 4, 3, 3 of 10, one door a break, always the likeliest. You want to keep back a share <M>{"e"}</M> for “none of these”. How large may <M>{"e"}</M> be before it costs something in a usual school?</Prose>
<details><summary>Hint</summary><Prose>The danger comes when two doors are empty: compare the last door with “none of these”.</Prose></details>
<details><summary>Solution</summary><Prose>The last door has the share 0.3 · (1 − e). It must stay above e. That gives e below 0.3 / 1.3 = 0.23, or 3 in 13. Dividing by what is left does not change the comparison, so the past shares are enough.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Zintgraf and colleagues (2020), <a href="https://arxiv.org/abs/1910.08348">VariBAD: A Very Good Method for Bayes-Adaptive Deep RL via Meta-Learning</a>. Its first figure shows our section 2 and section 4 on a grid; start there.</li>
<li>Rakelly and colleagues (2019), <a href="https://arxiv.org/abs/1903.08254">Efficient Off-Policy Meta-Reinforcement Learning via Probabilistic Context Variables</a>. Sections 4 and 5 are short; section 6.3 takes the method apart.</li>
<li>Beck and colleagues, <a href="https://arxiv.org/abs/2301.08028">A Tutorial on Meta-Reinforcement Learning</a>. Section 3.4 on ways to explore and section 3.5 on Bayes-adaptive plans, with a robot chef who looks for a stove.</li>
<li>Osband, Russo and Van Roy (2013), <a href="https://arxiv.org/abs/1306.0940">(More) Efficient Reinforcement Learning via Posterior Sampling</a>. What can be promised for one draw per episode.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026. All numbers about schools come from our own <a href={`${files}README.md`}>programs</a>; <a href={`${files}data-provenance.md`}>where the numbers come from</a> lists settings, runs and every change of plan.</Prose>
<ul><li>Rakelly and colleagues (2019), <a href="https://arxiv.org/abs/1903.08254">arXiv 1903.08254</a>, v1: sections 4.1, 4.2 and 5 for the method, 6.1 for the comparison, 6.3 and Figure 6 for old and recent records. Program notes: <a href="https://github.com/katerakelly/oyster">github.com/katerakelly/oyster</a>.</li>
<li>Zintgraf and colleagues (2020), <a href="https://arxiv.org/abs/1910.08348">arXiv 1910.08348</a>, v2: section 3 for the bound, section 5.1 and appendix B.3 for the grid, Figure 4 for the robots, section 6 for unlike tasks.</li>
<li>Zintgraf and colleagues (2021), <a href="https://arxiv.org/abs/2010.01062">arXiv 2010.01062</a>: Table 1 and its footnote.</li>
<li>Humplik and colleagues (2019), <a href="https://arxiv.org/abs/1905.06424">arXiv 1905.06424</a>, v2: equations 2 and 3, the belief does not depend on the policy; section 3.1, the guard for stored records.</li>
<li>Osband, Russo and Van Roy (2013), <a href="https://arxiv.org/abs/1306.0940">arXiv 1306.0940</a>: sections 1 to 3. The authors call posterior sampling neither Bayes-optimal nor a direct approximation of it.</li>
<li>Ni, Eysenbach and Salakhutdinov (2022), <a href="https://arxiv.org/abs/2110.05038">arXiv 2110.05038</a>: section 5.1, Figure 2, and Table 7 for the number of seeds and steps.</li>
<li>Beck and colleagues, <a href="https://arxiv.org/abs/2301.08028">arXiv 2301.08028</a>: Table 3.2.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You are ready to go on if you can</Prose>
<ul><li>update a belief by hand after an empty try, and say what happens to a job with share 0;</li>
<li>say why holding one drawn guess gets 22.24 of 30 minutes and the list by share 28, one minute less than the best plan, and name the three conditions under which holding on is free;</li>
<li>say when reading the map first is right, and give two changes that make it wrong;</li>
<li>explain why foretelling the next step gives a belief, and how asking about doors that were chosen later spoils it;</li>
<li>say what trains the summary in PEARL and in VariBAD, what the policy reads in each, and why PEARL uses recent records for one part;</li>
<li>say what our four learners showed: with enough pushing the plain recurrent learner found the best plan too, and with little pushing even the exact belief was no guarantee.</li></ul>
<Prose>Lessons that continue from here: <a href={honest}>Bayesian Meta-Learning (BMAML, VERSA)</a> for whether a learned belief is honest, <a href={benchmarks}>Meta-Learning Benchmarks</a> for the public test sets, and <a href={sim}>Sim-to-Real Transfer & Domain Randomization</a> for policies that must work out which real robot they are on.</Prose></section>
</div> };
