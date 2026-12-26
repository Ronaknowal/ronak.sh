import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BeforeAfterFigure, BendsFigure, CardsFigure, CutFigure, EstimateFigure, NamesFigure, NewtsFigure, PhotosFigure, StrangersFigure, ThreeScoresFigure, TraceFigure, TrapFigure, TwinFigure } from '../../components/lesson-labs/siamese-reading-flow/SiaFigures.jsx';
import { PickLab, PondLab, StrangersLab } from '../../components/lesson-labs/siamese-reading-flow/SiaLabs.jsx';
import { Table } from '../../components/lesson-labs/siamese-reading-flow/SiaShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/siamese/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const losses = topic('loss-functions-ce-mse-focal-contrastive-triplet'), speaker = topic('speaker-diarization-verification'), metrics = topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae'), text = topic('sentence-transformers-dense-retrieval-e5-gte-bge'), problem = topic('meta-learning-problem-formulation'), fewshot = topic('few-shot-learning-n-way-k-shot-setup'), split = topic('meta-train-meta-test-split'), matching = topic('matching-networks'), prototypes = topic('prototypical-networks'), relation = topic('relation-networks'), contrast = topic('contrastive-learning-simclr-moco-infonce-loss'), transfer = topic('transfer-learning-fine-tuning-strategies');

export default { title: 'Siamese Networks', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="sia-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The pair loss with a margin, as in Loss Functions (CE, MSE, Focal, Contrastive, Triplet); small image networks, as in Convolution, Pooling & Receptive Fields; the two kinds of error of a yes-or-no decision, as in Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE).">Train one network to say whether two photos show the same individual, even one it has never met. See which training pairs matter, choose a cut-off, and find out what its mistakes cost.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7 and 9 to 10. Section 8, marked “Deeper”, can wait. The practice task marked “deeper” needs it.</Prose>

<Prose>Each spring, volunteers visit a pond and photograph the belly of every newt they catch. A newt’s dark spots differ from any other newt’s, so a photo can serve as a name tag. Tonight a newt is on the table, and beside it lies a box with 100 cards, one photo each, from the first visit. Is this newt on one of the cards? Nobody could have learned its name in advance, because it may never have been seen before.</Prose>

<Prose>We will train a network for this question. One result in advance: in our pond a rule written by hand makes fewer mistakes than the network, until the newts bend in a way the rule does not know.</Prose>

<H2>{"1. A list of names cannot answer"}</H2>
<Prose>Here are four newts. On the left you see only their spots, on the right three photos of each.</Prose>
<NewtsFigure />
<Prose>The newts are invented: a small program places the spots and takes the photos. In our pond the spots never change. But every photo turns, shifts, bends and zooms the newt, the light comes from another side, and there is a patch of glare and a patch of mud. So we always know which photos belong together, and we can make as many newts as we need. Finding wild newts again by their photos is real field work; we come back to it in section 7.</Prose>
<Prose>Why not train a classifier? A classifier has one output for each name on its list.</Prose>
<NamesFigure />
<Prose>Tonight’s newt may be on no list, and then there is no output for it. Every new newt would need a new output and new training. The question “is this the same one?” is different. It takes <em>two</em> photos and answers yes or no. Nothing in it depends on names. Deciding whether two inputs show the same individual is called <strong>verification</strong>.</Prose>
<Prose>Could we just compare the pixels? Look at the rows again. Two photos of newt A differ in nearly every pixel, because the newt has moved. The comparison must ignore turning, light and mud, and notice the spots. That is what we want to learn.</Prose>

<H2>{"2. Two photos, one network"}</H2>
<Prose>A <strong>Siamese network</strong>, or <em>twin network</em>, works like this. A network turns a photo into a short list of numbers, a vector. The <em>same</em> network does this for both photos. Then we measure the distance between the two vectors.</Prose>
<TwinFigure />
<Prose>We write the network as <M>{"f_\\theta"}</M>, where <M>{"\\theta"}</M> stands for its weights, and the distance of two photos <M>{"a"}</M> and <M>{"b"}</M> as</Prose>
<Equation>{"d(a, b) = \\lVert f_\\theta(a) - f_\\theta(b) \\rVert ."}</Equation>
<Prose>A small distance should mean “same newt”. Drawings of these networks often show two boxes side by side. There is only one: one set of weights, used twice.</Prose>
<Prose>Does it matter that it is one? Take a tiny network by hand. A photo is only three spot measurements, and the network computes two numbers:</Prose>
<Equation>{"f(x) = \\begin{pmatrix} x_1 - x_3 \\\\ x_2 + x_3 \\end{pmatrix}"}</Equation>
<Prose>Photos <M>{"a = (3, 1, 2)"}</M> and <M>{"b = (4, 1, 2)"}</M> show one newt, <M>{"c = (1, 3, 1)"}</M> another. Then <M>{"f(a) = (1, 3)"}</M>, <M>{"f(b) = (2, 3)"}</M> and <M>{"f(c) = (0, 4)"}</M>. So <M>{"d(a,b) = 1"}</M> and <M>{"d(a,c) = \\sqrt{2} \\approx 1.41"}</M>. The stranger is farther away. And a photo compared with itself always gives 0.</Prose>
<Prose>Now let a <em>second</em> network with its own weights handle the photo on the right, say <M>{"g(x) = (x_1 + x_2,\\; x_3 - x_2)"}</M>.</Prose>
<TraceFigure />
<Prose>Photo <M>{"c"}</M> is now 7.21 away from <em>itself</em>, and nearer to both photos of the other newt: 5 and 5.83. The order matters too: <M>{"a"}</M> with <M>{"b"}</M> gives 4.47, <M>{"b"}</M> with <M>{"a"}</M> gives 2.83. With one network, whatever its weights, three things hold before any training: a photo is at distance 0 from itself, the order of the two photos does not matter, and a detour through a third photo is never shorter. Two networks can learn to behave like this, but they have to discover from data what sharing gives for nothing. In our pond they were still far behind after the same training on the same kind of pairs (section 8).</Prose>
<Prose>One more gift: a card need not hold a photo. It can hold the vector. Our network makes 32 numbers from 960 pixels. A new photo passes through the network once, and is then compared with a hundred cards by simple subtraction. The idea and the name come from a 1993 system that checked signatures. It ran only one of the two joined networks when in use, and kept what it needed to know about a person’s signature in 80 bytes.</Prose>
<FlowCheck prompt="The distance between two photos is exactly 0. Must they show the same newt?"><Prose>No. The network maps 960 pixels to 32 numbers, so different photos can land on one point. For one network, “same photo” implies distance 0, but not the other way round.</Prose></FlowCheck>
<Prose>The weights are still random. What tells them that spots matter and mud does not?</Prose>

<H2>{"3. Learn from pairs"}</H2>
<Prose>We have an <strong>album</strong>: many newts, several photos of each. Two photos of one newt are a <strong>same pair</strong>. Photos of two newts are a <strong>different pair</strong>; we call the other newt a <strong>stranger</strong>. Papers say positive and negative pairs. The lesson on <a href={losses}>loss functions</a> derives the penalty for one pair. Here is the version we use:</Prose>
<Equation>{"L = \\underbrace{\\operatorname{mean}\\, d(a,b)^2}_{\\text{same pairs: pull}} \\;+\\; \\underbrace{\\operatorname{mean}\\, \\max\\bigl(0,\\, m - d(a,c)\\bigr)^2}_{\\text{different pairs: push}}"}</Equation>
<Prose>Same pairs are pulled together. Strangers are pushed apart, but only until they are the <strong>margin</strong> <M>{"m"}</M> away. We scale every vector to length 1, so distances lie between 0 and 2, and take <M>{"m = 1"}</M>. The two means are taken separately, because there are far fewer same pairs and they would drown in one mean.</Prose>
<Prose>Both halves are needed. With the pull alone, the network could put every photo on one point and be done. Even with both halves, a lazy answer is close: if <em>every</em> distance is <M>{"\\tfrac12"}</M>, the loss is <M>{"\\tfrac14 + \\tfrac14 = \\tfrac12"}</M>. A loss that stays at 0.5 means that the network tells nothing apart. The <a href={losses}>loss lesson</a> shows such a collapse for triplets.</Prose>
<Prose>Let us train a small network, three convolution layers and 47,168 weights, on 1,600 newts with 8 photos each. Then we compare photos of 200 <em>new</em> newts, which are in no album.</Prose>
<BeforeAfterFigure />
<Prose>Before training the two piles lie on top of each other. Afterwards they are nearly apart. To put a number on “nearly”, slide a cut-off along the axis. Some true pairs fall beyond it, some strangers before it. Where the two shares are equal, we read off the <strong>equal error rate</strong>: 0% is perfect, 50% is guessing. The untrained network has 43.8%. The trained one has 3.1%. (Both are means of six trainings, explained in section 4; the drawing shows one of them.)</Prose>
<Prose>What would the same newts give without learning? Comparing pixels, shifted and scaled to the same mean and spread, gives 42.3%. A better simple idea is to clean the photo first: subtract a blurred copy, keep only what is dark, blur a little, compare. That gives 29.5%. So most of the work was learned. (Learning does not have to mean a network. A linear map learned from the same album, on the cleaned photos, reaches 17.6%. And a rule written by hand by somebody who knows exactly how the photos are made does better than our network. We meet it in section 9, and also what defeats it.) Who can make use of it: only the newts in the album, or any newt?</Prose>

<H2>{"4. Newts it never met"}</H2>
<Prose>Train three networks, with 100, 400 and 1,600 newts in the album, 8 photos each. Everything else is equal, also the number of training steps, 1,500. Score each in three ways: on the photos it trained on, on <em>new photos of the same newts</em>, and on new newts. Each mark below is one of six runs. Every run has its own album and its own random start.</Prose>
<ThreeScoresFigure />
<Prose>With 100 newts the network looks finished: 0.0% errors on its own photos. On new newts it has 20.4%. The middle score tells us why. New photos of its own 100 newts already give 12.4%: the network has partly learned the <em>photos</em> by heart. New newts add another 8.0 points (7.3 to 8.6): it has also learned to tell <em>those hundred</em> apart, and not what makes newts differ in general.</Prose>
<Prose>With 1,600 newts the gap has almost closed: 2.8% on new photos of the album’s newts, 3.1% on new newts. From 100 to 1,600 newts, the error on new newts falls by 17.3 points (95% interval 16.3 to 18.3). The interval covers the means that fit these six runs: with other albums and other random starts, an interval made this way contains the true mean difference in 95 of 100 cases. It is a t interval for the mean of six paired differences, one for each run; <a href={fewshot}>Few-Shot Learning</a> explains how to compute one. So are the others on this page, unless we say otherwise.</Prose>
<Prose>So the rule for testing is strict: split by <em>newt</em>, never by photo. <a href={split}>Meta-Train / Meta-Test Split</a> treats this for classes of any kind.</Prose>
<Prose>But careful with the cause. The larger album has more newts <em>and</em> more photos. If you can only afford 3,200 photos, should you photograph 400 newts eight times or 1,600 newts twice? We expected more newts to win.</Prose>
<PhotosFigure />
<Prose>They lost: 13.0% errors against 7.7%. Why? Two photos of a newt make one same pair; eight photos make 28. So the two albums hold 1,600 and 11,200 same pairs. To test this reason, we trained a third time on the 400 newts with all 3,200 photos, but only four fixed couples per newt ever counted as a same pair: again 1,600. The error rose to 14.0%, by 6.3 points (5.6 to 6.9) after 1,500 steps. So at equal photos it mattered how many different same pairs the network saw. With 1,600 same pairs each, do 1,600 newts teach more than 400? That is not settled: the lead is 0.99 points (−0.04 to 2.01).</Prose>
<Prose>Two notes for a fair reading. These three networks saw 64 newts with two photos in each step, because the album of 1,600 has no third photo. The networks of the first drawing saw 32 newts with four; there the 400 newts gave 8.2%, and the difference of 0.5 points (−0.4 to 1.3) is not settled. And every album got its own step size, searched on other newts. For the small albums the largest one we allowed was the best, so a still larger one might lower their errors further.</Prose>
<Prose>Would longer training change this? We repeated the first run with 4,500 steps instead of 1,500. All three albums of 3,200 photos then gave <em>more</em> errors on new newts, probably because the photos were learned by heart: 14.1% for eight photos, 15.6% for the four couples, 16.0% for two photos. Eight photos stayed ahead, but their lead over the couples shrank from 5.2 to 1.4 points in this run. The lead from 100 to 1,600 newts did last: 21.7% against 2.7%.</Prose>
<Prose>In short: more newts help when each of them still has several photos. And longer training is not always better: in our one long run, all three albums of 3,200 photos ended with more errors than after the short one.</Prose>

<H2>{"5. Choose the strangers"}</H2>
<Prose>Now count the other kind. An album of 1,600 newts with 8 photos each holds 44,800 same pairs and 81,868,800 different pairs. We cannot look at them all. Which strangers should we show?</Prose>
<Prose>Work in batches: <M>{"P = 32"}</M> newts with <M>{"R = 4"}</M> photos each, 128 photos. (Papers call this <M>{"P \\times K"}</M> sampling.) The network runs once per photo. After that, all distances between the 128 vectors cost almost nothing:</Prose>
<Table caption="Pairs inside one batch of 128 photos" headings={['How the photos are paired', 'Same pairs', 'Different pairs']} rows={[
  ['64 separate pairs, each photo used once', '32', '32'],
  ['every photo with every other', '32 · 6 = 192', '8,128 − 192 = 7,936']]} />
<Prose>Here is a small batch, four newts with three photos, from a real training. Each cell shows ten times the distance of two photos, rounded down, so from 10 on a stranger is beyond the margin. The force is the slope of the penalty. Move through the training and watch which strangers still push.</Prose>
<StrangersLab />
<Prose>At the start all photos lie close together and every stranger pushes. At the end 60 of the 108 are beyond the margin. They are solved: their push is exactly 0. Most of the others push only weakly. With separate pairs, half of the strangers you meet are solved. With the nearest stranger of each photo you always meet the hardest one that the batch has to offer: 11 of the 12 still push, and their mean force is three times that of all strangers. Choosing them is often called <em>hard negative mining</em>.</Prose>
<Prose>Does it help? Four ways to choose, the same 128 photos in every step:</Prose>
<StrangersFigure />
<Prose>The nearest strangers win clearly: all strangers minus nearest is 6.0 points (5.3 to 6.7). (The first row differs in two ways: it also uses only 32 same pairs a step instead of 192.) For each way we first tried three step sizes and four margins on other newts and kept the best. (For the nearest strangers a margin of 1.3 was as good as 1, and we kept 1.)</Prose>
<Prose>It is tempting to explain this by <em>dilution</em>: the many zeros of the solved strangers make the average small. We tested that. The third row averages only over strangers that still push, so no zero can dilute it. It reaches 8.3%, all strangers 9.1%: a difference of 0.8 points (0.4 to 1.3). So dilution explains a small part of the 6 points, not most of them. Our reading of the rest: an average over all strangers that push spends most of its force on those that are already fairly far, while the nearest ones decide the errors, and only the last row works on them alone.</Prose>
<Prose>In a well-known comparison on photos of people, leaving out the zeros helped much more: with triplets and a margin of 0.5, the score (mean average precision, higher is better) was 60.3 with all, 64.4 without the zeros and 65.1 with the hardest. So how much each step brings depends on the data and the loss. Our result is about our pond. The lead of the nearest strangers does not hang on the length of the training: in one run with 4,500 steps they had 2.7% errors, those that still push 8.4%, separate pairs 9.1% and all strangers 10.9%. Only the other three changed places.</Prose>
<Prose>In code the whole choice is one line. This is the loss of our program, and one network call handles all photos of the batch:</Prose>
<CodeBlock language="python" filename="from twin.py">{`def pair_loss(d, newt, strangers="nearest", margin=1.0):
    """d: distance table of one batch. newt: which newt each photo shows."""
    same = newt[:, None] == newt[None, :]
    itself = torch.eye(len(newt), dtype=torch.bool, device=d.device)
    pull = d[same & ~itself].square().mean()
    if strangers == "nearest":                       # one stranger for each photo
        far = d.masked_fill(same, 9.0).min(dim=1).values
    else:                                            # every stranger in the table
        far = d[~same]
    push = (margin - far).clamp_min(0).square()
    if strangers == "pushing":                       # leave out strangers beyond the margin
        push = push[push > 0]
    return pull + (push.mean() if len(push) else push.sum())`}</CodeBlock>
<Prose>One warning for your own logs. With the nearest strangers the loss may hardly fall while the network improves, because the batch always hands you the hardest cases left. Watch the error on new newts instead.</Prose>

<H2>{"6. Where to cut"}</H2>
<Prose>The distances are good now. But the volunteers want a yes or a no. We need a <strong>cut-off</strong> <M>{"d_{\\text{cut}}"}</M>: at or below it we say “same newt”.</Prose>
<CutFigure />
<Prose>There are two ways to be wrong. A <strong>false reject</strong> turns away a true pair. A <strong>false accept</strong> lets a stranger in. A smaller cut-off makes more of the first and fewer of the second. The lesson on <a href={speaker}>speaker verification</a> studies this trade and its prices for voices.</Prose>
<Prose>Choose the cut-off on newts that are neither in the album nor in the test. We took 200 such newts, found the cut-off with equal errors, and then used it on the 200 test newts:</Prose>
<Table caption="Two cut-offs of the first of the six runs, chosen on 200 newts and used on 200 others" headings={['Chosen so that', 'Cut-off', 'True pairs refused', 'Strangers let in']} rows={[['both errors are equal', '0.706', '3.0%', '2.7%'], ['1 stranger in 100 gets in', '0.651', '8.0%', '1.0%']]} />
<Prose>The margin of the loss was 1, but the best cut-off is not 1. The margin says where strangers stop being pushed. The cut-off says where <em>you</em> want to stand between the piles. It has to be measured.</Prose>
<H3>{"Right order, and still no good cut-off"}</H3>
<Prose>A cut-off asks for more than you may think. Suppose every newt finds its own photo nearer than any stranger:</Prose>
<TrapFigure />
<Prose>If the task is to pick the nearest card, both newts are served perfectly. But no single cut-off works: A’s stranger, at 0.6, is nearer than B’s own photo, at 0.7. Right order <em>within</em> each question does not give one scale <em>across</em> questions. The pair loss asks for that common scale, because its margin is the same for all pairs. A triplet loss compares only distances that start from the same photo, so it does not ask for it.</Prose>
<Prose>About 3% of each kind of error: is that good enough?</Prose>

<H2>{"7. How many newts are in the pond?"}</H2>
<Prose>The volunteers have a reason for their cards. They want to know how many newts live in the pond. On the first visit they photograph <M>{"n_1"}</M> newts, on the second <M>{"n_2"}</M>. If <M>{"r"}</M> of the second catch are old friends, then about the share <M>{"r / n_2"}</M> of the pond has a card. So the pond holds about</Prose>
<Equation>{"\\frac{n_1 \\, n_2}{r}"}</Equation>
<Prose>newts. With 60 cards, 50 newts on the second visit and 20 old friends: 60 · 50 / 20 = 150. This assumes that no newt comes or goes, that all are equally easy to catch, and that each old friend is recognised. The last one is our business.</Prose>
<Prose>The two errors pull the count in opposite directions:</Prose>
<Table caption="A pond of 150 newts, 20 old friends among the 50" headings={['What the matcher does', 'Matches counted', 'Estimate']} rows={[['no mistakes', '20', '150'], ['misses 5 old friends', '15', '200'], ['matches 10 newcomers to a wrong card', '30', '100'], ['5 of each', '20', '150']]} />
<Prose>The last row is the nasty one. The count is right, and ten newts are wrongly recorded: five old friends are taken for newcomers, and five newcomers get somebody else’s history. A correct total does not prove correct matches.</Prose>
<Prose>Try it with our trained network. The box holds 40 cards, 40 newts are caught on the second visit, 16 of them old friends. The pond has 100. Can you find a cut-off that gives the right count? Then press “Another visit”.</Prose>
<PondLab />
<Prose>Now the evening from the beginning, with 100 cards and a second catch of 100 newts, 40 of them old friends. The pond holds 250. We use the cut-off where both errors are about 3%, and repeat the visit 400 times with newts drawn from our 200 test newts. The mean estimate is <strong>106</strong>. All six networks do about the same: 104 to 107.</Prose>
<Prose>How can 3% do that? The 3% is counted per <em>pair</em>. But each photo is compared with a hundred cards, and one stranger below the cut-off is enough for a false match. The <a href={speaker}>speaker lesson</a> calculates how fast this grows with the number of cards. Here about 94 of the 100 photos find a match, and about 60 of these are false.</Prose>
<EstimateFigure />
<Prose>A stricter cut-off gives fewer false matches, but then old friends are missed, and the count flies up. There is a cut-off, near 0.56, where the count is right. There the two kinds of mistake happen to cancel, as in the last row of the table. You could not find it without knowing the answer.</Prose>
<Prose>What helps? Use the distances for what they do well. They put the right card near the top of the pile: among the first ten in 99% of the cases. So let the network suggest ten cards and let a person look. If that person never errs, also when no card is right, the mean estimate is 251.</Prose>
<Prose>Keep one thing in mind. Even perfect matching leaves luck: how many old friends happen to be caught. Leave that to chance, and a perfect matcher estimates between 216 and 290 in nine visits out of ten. (We fixed the old friends at 40, so that only the matching can go wrong. We also use the corrected formula <M>{"(n_1+1)(n_2+1)/(r+1) - 1"}</M>, which still works when <M>{"r = 0"}</M>.)</Prose>
<Prose>Field workers do the same. A 2017 comparison of four matching programs on photos of amphibians describes the usual routine: the program ranks, and a person looks at the first 10 or 20 images. It cites a study in which a matcher that missed 21.3% of the matches made the population look 200% too large.</Prose>

<H2>{"8. Deeper: other ways to build it"}</H2>
<H3>{"Weigh the differences"}</H3>
<Prose>The plain distance treats all 32 numbers alike. A well-known version learns how much each one counts. For two vectors <M>{"u = f_\\theta(a)"}</M> and <M>{"v = f_\\theta(b)"}</M> it gives the probability of “same”:</Prose>
<Equation>{"p = \\sigma\\Bigl(b_0 - \\sum_j w_j \\, \\lvert u_j - v_j \\rvert \\Bigr)"}</Equation>
<Prose>The weights <M>{"w_j"}</M> and <M>{"b_0"}</M> are trained together with the network, with the usual loss for yes-or-no answers. Swapping the photos still changes nothing, because <M>{"|u_j - v_j| = |v_j - u_j|"}</M>. In 2015 such a network was trained to say “same” or “different” for hand-drawn letters. Then it had to pick the right one of 20 letters of an alphabet it had never seen, from one example of each. It was right in 92.0% of 400 trials. People reached 95.5%, comparing pixels 21.7%, and a program that models pen strokes 95.2%.</Prose>
<H3>{"Compare three photos, or use names after all"}</H3>
<Prose>Three rivals got our album of 1,600 newts, their own search for settings and the same 1,500 steps:</Prose>
<Table caption="Equal error rate on new newts, six runs each" headings={['Way of training', 'Mean', 'Lowest to highest']} rows={[
  ['pairs, nearest strangers', '3.1%', '2.9 to 3.4%'],
  ['one network, separate pairs (section 5)', '10.9%', '10.1 to 12.0%'],
  ['triplets, the nearest stranger that is farther than the partner', '4.9%', '4.5 to 5.2%'],
  ['a classifier with 1,600 names; afterwards the names are thrown away', '17.6%', '13.2 to 21.0%'],
  ['two separate networks, separate pairs', '33.0%', '21.9 to 49.8%']]} />
<Prose>Triplets come close, 1.8 points (1.5 to 2.0) behind pairs in this pond. The names do help new newts, but far less than pairs do. The fair partner of the two networks is one network with the same separate pairs, 10.9%. Of the two-network trainings, two of six never started: every distance stayed at ½, the lazy answer of section 3. The other four have a mean of 24.9%, and with them a photo was on average 0.16 to 0.22 away from itself. Two networks are not hopeless: in one longer trial of 4,000 steps they had improved a lot. But they spend their training on something that one network has for nothing. We did not repeat this table with longer training, as we did for the ways in section 5.</Prose>
<Prose>A warning about triplets: with the very nearest stranger, instead of the nearest one <em>beyond the partner</em>, all photos of our trial run shrank to nearly one point: its cut-off for equal errors was 0.002, and its error 12.9% where the other rule had 4.3%. The <a href={losses}>loss lesson</a> explains why.</Prose>
<H3>{"A newt with two names"}</H3>
<Prose>Real albums contain mistakes. A newt may have been entered twice, under two names. Then its own photos count as strangers, and they are the <em>nearest</em> strangers. In one early trial with 10% of such newts we expected damage and saw almost none (3.5% against 3.2%). Counting shows why it can be harmless here: the second name of a newt is in the same batch with a chance of only 31 in 1,759, or 1.8%. If you searched the whole album for the nearest stranger, you would find the second name nearly every time.</Prose>
<H3>{"Which loss is best?"}</H3>
<Prose>Do not expect one answer. A careful 2020 comparison tuned many losses in the same way, on classes kept apart from the test classes, and found that most of them perform much alike. An earlier study found the opposite lever: with one fixed pair loss, changing only how the pairs are drawn moved the score (how often the nearest of all product photos shows the same product) from 30.1 to 49.4%.</Prose>
<H3>{"With a library"}</H3>
<Prose>PyTorch has <code>CosineEmbeddingLoss</code> for ready-made pairs. For vectors of length 1, <M>{"1 - \\cos = d^2 / 2"}</M>, so its pull is half of ours. Its push is another function, and its margin is a <em>cosine</em>, not a distance. This runs as printed:</Prose>
<CodeBlock language="python" filename="library_loss.py">{`import torch
from torch import nn

torch.manual_seed(0)
a = nn.functional.normalize(torch.randn(6, 32), dim=1)              # six pairs of vectors of length 1
b = nn.functional.normalize(a + 0.15 * torch.randn(6, 32), dim=1)   # each fairly near its partner
label = torch.tensor([1., 1., 1., -1., -1., -1.])                   # 1: same newt, -1: strangers
d = (a - b).norm(dim=1)
same = nn.CosineEmbeddingLoss(reduction="none")(a, b, label)
print("same pairs   library", same[:3].numpy().round(3), " ours halved", (d[:3] ** 2 / 2).numpy().round(3))
for margin in (0.0, 0.5):                                           # push while the cosine is above the margin
    push = nn.CosineEmbeddingLoss(margin=margin, reduction="none")(a, b, label)[3:]
    print("strangers, cosine margin", margin, "->", push.numpy().round(3), " beyond distance %.2f no push" % (2 - 2 * margin) ** 0.5)
print("our push at margin 1        ->", ((1 - d[3:]).clamp_min(0) ** 2).numpy().round(3))`}</CodeBlock>
<CodeBlock kind="output" language="text" filename="library_loss.stdout.txt">{`same pairs   library [0.202 0.171 0.252]  ours halved [0.202 0.171 0.252]
strangers, cosine margin 0.0 -> [0.841 0.782 0.815]  beyond distance 1.41 no push
strangers, cosine margin 0.5 -> [0.341 0.282 0.315]  beyond distance 1.00 no push
our push at margin 1        -> [0.19  0.116 0.153]`}</CodeBlock>
<Prose>The package <code>pytorch-metric-learning</code> (not run here) offers a distance version as <code>ContrastiveLoss</code>, with separate miners that choose pairs. By default its margin is 1, it does not square the terms, and it averages over the non-zero terms only: our row “all that still push”.</Prose>

<H2>{"9. One photo each: pick the card"}</H2>
<Prose>We have already done something new without naming it. The network had never seen tonight’s newt, had <em>one</em> photo of it on a card, and picked that card out of a hundred. This is <strong>one-shot recognition</strong>: one example for each of <M>{"N"}</M> new classes, then a question. In the words of <a href={problem}>meta-learning</a>, the cards are the <strong>support set</strong> and tonight’s photo is a <strong>query</strong>. The network compares the query with the examples of its own task and needs no training step for it. It does not matter whether a class is one newt or one kind of letter.</Prose>
<PickLab />
<Prose>Two things to notice. First, picking the nearest card needs no cut-off, but it always names somebody. For a newt without a card it is always wrong. If “none of these” is allowed, the cut-off is back. Second, more cards make the choice harder, although the network stays the same:</Prose>
<CardsFigure />
<Prose>So a one-shot score means nothing without its number of cards. <a href={fewshot}>Few-Shot Learning & N-Way K-Shot Setup</a> gives the exact rule and what else to report.</Prose>
<H3>{"A rival who knows the photographer"}</H3>
<Prose>The best line in the drawing is not the network. It is the <strong>hand rule</strong> that section 3 announced, written with full knowledge of how the photos are made. Clean both photos so that only dark spots remain. Then turn, bend, zoom and shift the card in 6,615 ways, and keep the best agreement. It needs no training. On the same 400 questions (200 test newts, one card and two new photos each) it has an equal error rate of 1.7%, the network 3.5%.</Prose>
<Prose>So why learn? Newts can do something else: wriggle. We give the body an S-shaped bend that the rule does not know. Sideways, the body moves by <M>{"u \\, x (x^2 - 205) / 1000"}</M> pixels at place <M>{"x"}</M> along the newt, with <M>{"u"}</M> random between <M>{"-w"}</M> and <M>{"w"}</M>. We fixed three sizes beforehand: <M>{"w = 0"}</M>, 1.6 and 3.2.</Prose>
<BendsFigure />
<Table caption="Equal error rate on the same 400 questions; for networks the mean of six runs and their range" headings={['Method', 'No S-bend', 'Up to 1.6', 'Up to 3.2', 'Work for one card']} rows={[
  ['pixels', '42.6%', '42.7%', '43.7%', '1 comparison of 960 numbers'],
  ['dark spots', '29.8%', '31.0%', '33.7%', '1 comparison of 960 numbers'],
  ['network, untrained', '43.2% (40.4 to 47.0)', 'not scored', 'not scored', '1 comparison of 32 numbers'],
  ['network trained on photos without the S-bend', '3.5% (3.0 to 4.1)', '3.8% (3.2 to 4.3)', '6.0% (5.6 to 6.9)', 'the same'],
  ['network trained on photos like the test', '3.5% (3.0 to 4.1)', '3.6% (3.3 to 4.0)', '4.0% (3.6 to 4.7)', 'the same'],
  ['hand rule', '1.7%', '5.7%', '16.4%', '6,615 comparisons of 448 numbers'],
  ['hand rule that knows the S-bend', '–', '–', '3.5%', '59,535 comparisons']]} />
<Prose>Guessing would give 50% everywhere. A linear map learned from the same albums, without any network, lies between the dark spots and the networks: 16.7% (16.2 to 17.2), 18.4% (17.9 to 19.1) and 20.3% (19.3 to 21.2).</Prose>
<Prose>Without an S-bend the rule is ahead, by 1.8 points (0.4 to 3.4). With the small one the network trained on such photos is ahead, by 2.1 points (0.5 to 3.5), with the large one by 12.4 (10.3 to 15.6). These three intervals come from drawing the 200 test newts and the run again 400 times. We had expected a network that never saw a bent newt to fail like the rule. It did not: it went from 3.5% only to 6.0%, and pairs from the new photos brought it to 4.0%.</Prose>
<Prose>The rule wins while its author knows everything that can happen to a photo. If the author hears about the bend and builds it in, the rule is good again (3.5%), for nine times the work. Nobody told the network about bends. It got pairs, nothing else, and it kept its one cheap comparison. If you can write down what changes between two photos, do. If you cannot, but you can collect pairs, learn.</Prose>
<H3>{"More photos on a card"}</H3>
<Prose>If a card holds several photos, the average of their vectors is a better card. The next numbers use another photo of each newt as the question, so they do not match the drawing above, which shows 79% at 200 cards. With 200 cards the right one is nearest in 84% of the cases with one photo, 93% with two and 96% with five. This opens the next questions. What is the best summary of several examples? <a href={prototypes}>Prototypical Networks</a> build on the average. Should some examples count more for this query? <a href={matching}>Matching Networks</a> let the query decide. Should the comparison itself be learned? See <a href={relation}>Relation Networks</a>.</Prose>
<Prose>And if you have no album with names at all, you can make two views of one photo by cropping and recolouring it. Everything else is a stranger. That is the start of <a href={contrast}>contrastive learning</a>.</Prose>

<H2>{"10. The box of cards again"}</H2>
<Prose>So, is tonight’s newt on one of the cards? Put its photo through the network, compare the vector with the 100 stored ones, take the ten nearest cards and look at them yourself.</Prose>
<Prose>This works for a newt the network has never met, because it was trained on pairs and not on names: two photos of one newt near each other, two newts far apart. It works <em>well</em> only if the album held many newts with several photos each, and if the training kept meeting strangers that look alike. A distance is a clue, not a verdict: the cut-off, or a person with the short list, decides what the mistakes cost. And try a simple rule first. In our pond the hand rule did win, with 1.7% against 3.5% errors, until the newts bent in a way it did not know. A rule that was told about the bend caught up again, for nine times the work.</Prose>
<Prose>Before you trust such a system, ask:</Prose>
<ul><li>Were all the test individuals kept out of training?</li><li>Were the cut-off and the settings chosen on yet other individuals?</li><li>Is an error rate given per pair or per question, and how many cards does a question have?</li><li>What may the system say if nobody matches?</li><li>Which simple rule was it compared with, on the same questions?</li></ul>

<H2>{"Run it yourself"}</H2>
<Prose>The first program below makes the newts, the second trains the network on an ordinary processor in a few minutes. The others, their output and their tests are listed in the <a href={files + 'README.md'}>README</a>.</Prose>
<Program file="newts.py" />
<Program file="twin.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 5 need only paper. Task 6 needs section 8.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The key shop — core"}</H3>
<Prose>A shop finds the right blank for an old key. Three measurements of a key become two numbers: <M>{"f(k) = (k_1 - k_2,\\; k_2 + k_3)"}</M>. The keys are <M>{"p = (5,2,1)"}</M>, <M>{"q = (6,3,1)"}</M> and <M>{"r = (4,4,2)"}</M>. (a) Compute the three distances. (b) A colleague trains a second network for the key on the right: <M>{"g(k) = (k_1 - k_2,\\; k_2 - k_3)"}</M>. Compute <M>{"p"}</M> left with <M>{"q"}</M> right, then <M>{"q"}</M> left with <M>{"p"}</M> right, and <M>{"p"}</M> with itself. What would a customer notice?</Prose>
<details><summary>Hint</summary><Prose>First write down all six vectors.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"f(p) = (3,3)"}</M>, <M>{"f(q) = (3,4)"}</M>, <M>{"f(r) = (0,6)"}</M>. Distances: p–q 1, p–r <M>{"\\sqrt{18} \\approx 4.24"}</M>, q–r <M>{"\\sqrt{13} \\approx 3.61"}</M>.</Prose><Prose>(b) <M>{"g(p) = (3,1)"}</M> and <M>{"g(q) = (3,2)"}</M>. p left, q right: 1. q left, p right: 3. p with itself: 2. The answer depends on which key lies on the left. And p is nearer to q than to itself: an exact copy would look like a worse match than another key.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A batch of bags — core"}</H3>
<Prose>An airport trains a network to recognise lost bags. A batch has 20 bags with 5 photos each. (a) How many same and how many different pairs does it hold? How many pairs if each photo is used once? (b) In a tiny batch, bag x has photos x1, x2 and bag y has y1, y2. Distances: x1–x2 0.3, y1–y2 0.5, x1–y1 0.6, x1–y2 1.1, x2–y1 0.8, x2–y2 1.3. With margin 1, compute the loss with all strangers, with only those that push, and with the nearest stranger of each photo.</Prose>
<details><summary>Hint</summary><Prose>In the last case there is one stranger for each of the four photos, and one distance may be used twice.</Prose></details>
<details><summary>Solution</summary><Prose>(a) 100 photos make 4,950 pairs. Same: 20 · 10 = 200. Different: 4,750. Each photo once: 50 pairs.</Prose><Prose>(b) Pull: (0.09 + 0.25)/2 = 0.17. The pushes are 0.16, 0, 0.04 and 0. All: 0.17 + 0.05 = 0.22. Only pushing: 0.17 + 0.10 = 0.27. Nearest: x1 takes 0.6, x2 takes 0.8, y1 takes 0.6, y2 takes 1.1, so (0.16 + 0.04 + 0.16 + 0)/4 = 0.09, and the loss is 0.26. The three losses measure different things. Do not compare them to choose a method.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Which number may go on the box? — critique"}</H3>
<Prose>A company sells a paw-print matcher to dog shelters. Every dog that arrives is new to it. Report 1 trained on some photos of 300 dogs and tested on other photos of the same dogs: 2% errors. Report 2 made all pairs first and split the <em>pairs</em> at random into training and test. In its test set, 95% of the pairs show dogs that also occur in training, and the total error is 3%. (a) Which number may be printed on the box? (b) Suppose pairs of known dogs have 2% errors in report 2 as well. What is the error on new dogs?</Prose>
<details><summary>Hint</summary><Prose>The total is a mean of two groups with weights 0.95 and 0.05.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Neither. Both describe mainly dogs that the network has met. (b) <M>{"0.95 \\cdot 2 + 0.05\\, e = 3"}</M> gives <M>{"e = 22"}</M>: about 22% errors on new dogs, hidden in a total of 3%. That estimate is rough, because it rests on few pairs. The company needs a test with dogs, not photos or pairs, kept apart, and with the number of cards a shelter really has.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Lost umbrellas — decision"}</H3>
<Prose>Each day 30 people send a photo of a lost umbrella to an office. For 20 of them it is there. Handing out a wrong umbrella costs 40, sending an owner away costs 15, and each umbrella a clerk has to look at costs 1. Measured on past days:</Prose>
<Table caption="What each plan does in a day" headings={['Plan', 'What happens']} rows={[['A: strict cut-off, no clerk', '16 owners get their umbrella, 1 a wrong one, 3 are sent away; 1 non-owner gets a wrong one'], ['B: loose cut-off, no clerk', '18 owners get theirs, 2 a wrong one; 4 non-owners get a wrong one'], ['C: a clerk looks at the first 3 for everybody', 'the own umbrella is among them for 18 of the 20'], ['D: a clerk looks at the first 5 for everybody', 'among them for 19 of the 20'], ['E: very strict cut-off first, a clerk looks at the first 3 for the rest', '12 owners are served at once, no mistakes; 18 people go to the clerk, who finds the umbrella for 6 of the 8 owners']]} />
<Prose>The clerk never errs. Compute the cost of each plan. Which would you choose, and which number would you check first?</Prose>
<details><summary>Hint</summary><Prose>The clerk also looks at three or five umbrellas for people whose umbrella is not there.</Prose></details>
<details><summary>Solution</summary><Prose>A: 2 · 40 + 3 · 15 = 125. B: 6 · 40 = 240. C: 30 · 3 + 2 · 15 = 120. D: 30 · 5 + 15 = 165. E: 18 · 3 + 2 · 15 = 84. Choose E: easy cases go through without a person, the clerk’s time goes to the doubtful ones. Check first the “no mistakes” of the strict cut-off: a single wrong umbrella a day adds about 40, and then E costs more than C.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The loss will not move — diagnosis"}</H3>
<Prose>Three trainings, three colleagues who want to stop them.</Prose>
<Table caption="After 500 and 1,500 steps" headings={['Training', 'Loss', 'Mean distance, same pairs', 'Mean distance, strangers used', 'Error on new individuals']} rows={[['1: pair loss, margin 0.8', '0.32, 0.32', '0.40, 0.40', '0.40, 0.40', '50%, 50%'], ['2: triplet loss, margin 0.3', '0.30, 0.30', '0.01, 0.01', '0.01, 0.01', '49%, 50%'], ['3: pair loss, margin 1, nearest strangers', '0.21, 0.19', '0.34, 0.30', '0.69, 0.72', '9%, 5%']]} />
<Prose>Which ones are broken, how can you tell, and what would you do?</Prose>
<details><summary>Hint</summary><Prose>For the first, compute the loss when every distance is the same number, and find the best such number.</Prose></details>
<details><summary>Solution</summary><Prose>Training 1: if every distance is <M>{"D"}</M>, the loss is <M>{"D^2 + (0.8 - D)^2"}</M>, smallest at <M>{"D = 0.4"}</M>, where it is 0.32. That is exactly the log: nothing is told apart. Training 2: all photos sit on one point, and the triplet loss equals its margin. For both, look first at the data and the labels, then try a smaller step size, and for the triplet a stranger that is not the very nearest one.</Prose><Prose>Training 3 is healthy. The nearest strangers are always the hardest ones left, so the loss barely falls. The error on new individuals fell from 9% to 5%. Let it run.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Learned weights — deeper"}</H3>
<Prose>A museum compares photos of old vases by two numbers: a scar and the shine. The shine depends on the lamp. Differences: same vase (0.2, 0.9), same vase (0.1, 0.5), two vases (0.8, 0.1). (a) Show that the plain sum of the differences puts the two different vases nearer than the first same pair. (b) Choose <M>{"w_1, w_2 \\ge 0"}</M> and <M>{"b_0"}</M> in the formula of section 8 so that all three come out right. (c) What goes wrong if a weight becomes negative?</Prose>
<details><summary>Hint</summary><Prose>Which of the two measurements would you ignore?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Sums: 1.1, 0.6 and 0.9. The different vases, 0.9, are nearer than the first same pair, 1.1. (b) For example <M>{"w = (5, 0)"}</M> and <M>{"b_0 = 2.5"}</M>: the scores are 1.5, 2 and −1.5, so <M>{"p"}</M> = 0.82, 0.88 and 0.18. (c) A photo with itself has all differences 0 and gets the score <M>{"b_0"}</M>. With a negative weight, a photo that differs in that number scores <em>higher</em> than the photo itself. The order of the two photos still does not matter.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Spots that fade — open, coding"}</H3>
<Prose>In another pond spots are not for life: in each photo, every spot of a newt is missing with chance 0.15. Decide between the hand rule and a network for this pond. Before you run anything, write down what you will measure, on which newts, and which result would make you choose which. Then change the generator and do it.</Prose>
<details><summary>Hint</summary><Prose>The first number for each spot in <code>newts.py</code> says whether it is there. Make a changed copy of the newts for every single photo.</Prose></details>
<details><summary>Solution</summary><Prose>A fair plan: new newts that are in no album, the same questions for every method, and both numbers a user needs: the equal error rate and how often the right card is nearest. Say beforehand, for example, “I take the network only if it is better in both”. Train one network on photos with fading spots and keep one trained on spots for life, to see whether the new album matters.</Prose>
<Table caption="Our one run: 200 new newts, 400 questions, 200 cards" headings={['Method', 'Equal error rate', 'Right card nearest']} rows={[['hand rule', '11.2%', '62.3%'], ['network, album with fading spots', '13.2%', '35.8%'], ['network, album with spots for life', '15.3%', '29.0%']]} />
<Prose>By that plan we keep the hand rule. Everybody got much worse, because a missing spot is lost information, not a movement. The error rates of 11.2% and 13.2% are close, and one run on 200 newts does not settle that order. The nearest card is another matter: there the rule is far ahead. The program is <a href={files + 'fading.py'}>fading.py</a>.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Hermans, Beyer and Leibe (2017), <a href="https://arxiv.org/abs/1703.07737">In Defense of the Triplet Loss for Person Re-Identification</a>. Batches of persons with several photos each, and what to watch in the log. The clearest practical text on section 5.</li>
<li>Musgrave, Belongie and Lim (2020), <a href="https://arxiv.org/abs/2003.08505">A Metric Learning Reality Check</a>. How unfair comparisons made losses look better than they are.</li>
<li>Matthé and colleagues (2017), <a href="https://doi.org/10.1002/ece3.3140">Comparison of photo-matching algorithms commonly used for photographic capture–recapture studies</a>. Real newts, salamanders and toads.</li>
<li><a href={text}>Sentence Transformers & Dense Retrieval (E5, GTE, BGE)</a>: twin networks for sentences, with strangers searched in a whole collection. <a href={transfer}>Transfer Learning & Fine-Tuning Strategies</a>: starting from a network trained on something else.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 December 2026.</Prose>
<ul><li>Bromley, Guyon, LeCun, Säckinger and Shah (1993), <a href="https://papers.nips.cc/paper/1993/hash/288cc0ff022877bd3df94bc9360b9c5d-Abstract.html">Signature Verification using a “Siamese” Time Delay Neural Network</a>: two joined identical networks, one of them used in service, 80 bytes.</li>
<li>Chopra, Hadsell and LeCun (2005), Learning a Similarity Metric Discriminatively, with Application to Face Verification, CVPR: training people kept apart from test people; the pull alone collapses.</li>
<li>Koch, Zemel and Salakhutdinov (2015), <a href="https://www.cs.cmu.edu/~rsalakhu/papers/oneshot1.pdf">Siamese Neural Networks for One-shot Image Recognition</a>: learned weights on differences; tables 1 and 2.</li>
<li>Schroff, Kalenichenko and Philbin (2015), <a href="https://arxiv.org/abs/1503.03832">FaceNet</a>: triplets with the nearest stranger beyond the partner; a cut-off chosen on other data.</li>
<li>Hermans, Beyer and Leibe (2017), <a href="https://arxiv.org/abs/1703.07737">arXiv 1703.07737</a>, table 1, margin 0.5: 60.30, 64.41 and 65.12.</li>
<li>Wu, Manmatha, Smola and Krähenbühl (2017), <a href="https://arxiv.org/abs/1706.07567">Sampling Matters in Deep Embedding Learning</a>, table 1: the pair loss with random and with semi-hard strangers on Stanford Online Products.</li>
<li>Musgrave, Belongie and Lim (2020), <a href="https://arxiv.org/abs/2003.08505">arXiv 2003.08505</a>: one cut-off for all pairs; equal tuning.</li>
<li>Matthé and colleagues (2017), <a href="https://doi.org/10.1002/ece3.3140">Ecology and Evolution 7</a>: ranking plus a person; the 21.3% and 200% are cited there from a study of 2016.</li>
<li>Rotella, <a href="https://www.montana.edu/rotella/documents/502/Closed.pdf">Estimating Abundance for Closed Populations</a> (course notes, Montana State University): the count, its corrected form and its assumptions.</li>
<li>PyTorch, <a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.CosineEmbeddingLoss.html">CosineEmbeddingLoss</a>; <a href="https://kevinmusgrave.github.io/pytorch-metric-learning/losses/">pytorch-metric-learning, losses</a>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_siamese.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why a list of names cannot answer “is this the same one?”; follow two inputs through one network and say what breaks with two; count the pairs of a batch and say which strangers still teach; test on individuals that were never in training; choose a cut-off and say what each of its errors does to a decision; compare a network with a simple rule on the same questions, and say when learning is worth it; and turn a verifier into a one-shot recogniser that may also say “none of these”.</Prose>
<Prose>In one line: a Siamese network is one network used twice, trained on pairs, so that distance means “not the same one”, also for individuals it has never met.</Prose>
<Prose>Lessons that continue from here: <a href={matching}>Matching Networks</a>, <a href={prototypes}>Prototypical Networks</a> and <a href={relation}>Relation Networks</a> compare a query with several examples for each class.</Prose>
</section>
</div> };
