import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CatFigure, EnergyFigure, HoldsFigure, MasksFigure, NetworkFigure, SeedsFigure, ThreadsFigure, WavesFigure } from '../../components/lesson-labs/jepa-reading-flow/JepaFigures.jsx';
import { BlocksLab, LogLab, UnderTheCatLab } from '../../components/lesson-labs/jepa-reading-flow/JepaLabs.jsx';
import { Table } from '../../components/lesson-labs/jepa-reading-flow/JepaShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/jepa/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const A = ({ to, children }) => <a href={`/learn/topic/${to}`}>{children}</a>;
const MAE = 'masked-autoencoders-mae-beit-data2vec', RULER = 'ssl-augmentations-invariance-representation-evaluation', SELF = 'self-distillation-byol-dino-dinov2', DECOR = 'barlow-twins-vicreg-redundancy-reduction-methods', THEORY = 'theoretical-foundations-of-ssl-lejepa-information-theory', EBM = 'energy-based-models-ebms', VIDEO = 'self-supervised-learning-for-video-videomae-v-jepa-2', MORE = 'v-jepa-extensions-cross-modal-jepa', WORLD = 'model-based-rl-dreamer-muzero-world-models', VIT = 'vision-transformers-vit-deit-swin-dinov2';

export default { title: 'Joint Embedding Predictive Architectures (JEPA)', readTime: "~40 min read + programs and practice", hasIntegratedGuide: true, content: () => <div className="jepa-lesson lesson-flow neural-lesson neural-lesson-neutral">
<Prose>A cat is asleep on a patchwork quilt. The quilt was sewn from offcuts of one striped cloth, and nobody lined the stripes up. What is under the cat? Ana tries to draw it, thread by thread. But where does the first stripe begin? Nobody can know. So her safest drawing is an even in-between grey, a patch that is on no quilt in the world. Ben draws nothing. He says “narrow stripes, slanting”, and is right. What did Ben leave out? And what stops him from saying just “cloth” every time, and never being wrong?</Prose>
<CatFigure />
<LessonIntro prerequisites={<>patches, holes, mask tokens and the slow copy, as in <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A>; one-sided correction and the forecast, as in <A to={SELF}>Self-Distillation (BYOL, DINO, DINOv2)</A>; and reading a frozen encoder with a few labels, as in <A to={RULER}>SSL Augmentations, Invariance & Representation Evaluation</A>.</>}>A network that fills in pixels spends effort on details nobody can predict. Find out what changes if it predicts only a description of the hidden part, and what keeps that from ending in nothing.</LessonIntro>
<Prose>One thing in advance, so that nobody expects too much of Ben. When we let networks try both on such quilts, describing is far ahead of drawing if whole blocks are hidden. If single patches are hidden here and there, drawing keeps up. And a hand-made rule without any training is as good as a network that writes its own description. So the question is not “which is better?” but “what does each one ask?”</Prose>
<Prose opening="route">For a first pass, read sections 1 to 5, 7 and 8, and do practices 1 to 3. Section 8 answers the question of the opening. Section 6 describes a real method with its tables and can wait. The part marked “Deeper” in section 7 can be left closed.</Prose>

<H2>{"1. What is under the cat?"}</H2>
<Prose>Take four threads of the hidden cloth, side by side. A light thread is +1, a dark one −1. The cloth we see is the narrow one: light and dark change at every thread. So under the cat it can go two ways, + − + − or − + − +. Nothing we can see tells us which.</Prose>
<Prose>Now somebody must draw it and is marked on the average squared miss. <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A> showed which answer is best when several are possible: their average. The first thread is +1 or −1, so its average is 0. The same goes for the other three.</Prose>
<ThreadsFigure />
<Prose>The best drawing is 0 0 0 0, even grey. It misses every thread by 1, so it costs 1 per thread. No training makes that cheaper. The knowledge is simply not in the picture. And look at the answer itself: it has no stripes at all, although we are quite sure that there are stripes.</Prose>
<Prose>The drawing is poor because we asked for a drawing. What if we ask for something else?</Prose>

<H2>{"2. Ask for a description"}</H2>
<Prose>Count how often the colour changes from one thread to the next. In + − + − it changes three times. In − + − + it also changes three times. So whoever has recognised the narrow cloth can answer “3” and is exactly right. The wide cloth, + + − − or − − + +, has one change either way. The answer costs 0 and still tells the two cloths apart.</Prose>
<Prose>Try both questions, and two more:</Prose>
<UnderTheCatLab />
<Prose>Three things to take from the lab:</Prose>
<ul><li><strong>It helps to leave something out.</strong> Ask for the count <em>and</em> the first thread, and the cost is back, because the first thread cannot be known.</li>
<li><strong>A description need not be perfect.</strong> Allow all four ways to sew the wide cloth in, and the count is 1 or 2. The best answer is 1.5 and costs 0.25. That is still far from the 1 of the drawing.</li>
<li><strong>Cost 0 can also mean nothing was said.</strong> “Cloth” is always right. We come back to it in section 4.</li></ul>
<Prose>The rule behind this is short. Call what is visible <M>{"c"}</M> and the thing we ask for <M>{"s"}</M>. Under squared error the best forecast is the average of <M>{"s"}</M> over everything that fits <M>{"c"}</M>, and what it still costs is the spread around that average:</Prose>
<Equation>{"\\text{lowest cost} \\;=\\; \\text{variance of } s \\text{ once } c \\text{ is known}"}</Equation>
<Prose>A better forecaster cannot get below that. Only another <M>{"s"}</M> can. This is the main idea of the lesson: <strong>the target decides what is asked</strong>.</Prose>
<Prose>One warning goes with it. The costs of two different targets cannot be compared. Write the count in tens instead of ones and it costs a hundred times less, and nobody has understood anything more. So a low loss is never the argument on this page.</Prose>
<Prose>We chose the count ourselves, because we knew that place does not matter and stripe width does. That shows what a well-chosen description <em>can</em> do. It does not show that a network will find one. Let us first see whether a chosen description helps a network to learn.</Prose>

<H2>{"3. The target decides what is asked"}</H2>
<Prose>We draw quilts like Ana and Ben’s on the computer. Each has 32 by 32 threads and is sewn from 16 square <strong>pieces</strong> of 8 by 8. All pieces of a quilt come from one cloth, and there are eight cloths: four directions of the stripes, two widths. Every piece is sewn in at its own offset. We call that offset the <strong>sewing</strong>. On top, each thread has a little grain of its own, and nobody can foretell that.</Prose>
<Prose>A network sees such a quilt as 64 <strong>patches</strong> of 4 by 4 threads, so a piece is 2 by 2 patches. As in <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A>, an <strong>encoder</strong> gets only some of the patches, here 20. A small second network has to answer for hidden ones. Afterwards we keep the encoder alone. It is the same in every training on this page. Only what is asked for changes.</Prose>
<Prose>The exam comes later: we freeze the encoder, average its features over the patches, and show a linear reader two labelled quilts of each cloth. Then it names the cloth of 2,000 new quilts, as in <A to={RULER}>SSL Augmentations, Invariance & Representation Evaluation</A>. A blind guess is right in 0.125 of the cases.</Prose>
<Prose>Before any network, a warning. <strong>These quilts do not need one.</strong> We built them from waves. So a hand-made rule that measures how strong each wave is in the whole picture (a Fourier transform), read with the same labels, already names 0.85 of the quilts, and 0.99 with ten labels of each cloth. The networks are here to show what a target does, not the best way to sort cloth.</Prose>
<H3>{"The same waves, with and without their place"}</H3>
<Prose>First we act as Ben and write the description ourselves. Take one hidden patch and split it into waves: stripes of each direction and width that fits into 4 by 4 threads. For every wave note how <em>strong</em> it is. That gives 12 numbers. They say what kind of stripes are there, and not where the stripes lie.</Prose>
<Prose>For comparison, keep the place as well. Then every wave needs two numbers instead of one, which together say how strong it is and where it lies. These 24 numbers hold everything: one can draw the patch from them again. In both cases each number is scaled to average 0 and spread 1, so size plays no part. Ten pairs of networks were trained. Inside a pair the quilts, the holes, the first weights and all steps are the same.</Prose>
<WavesFigure />
<Prose>After 500 steps, the networks that are asked for the strengths name 1.00 of new quilts rightly, those asked for the strengths with their place 0.18. An untrained encoder has 0.19. The difference is 0.82 (0.81 to 0.83). In brackets stands a 95% t interval, the range of average differences that fit these ten pairs (<A to={RULER}>SSL Augmentations, Invariance & Representation Evaluation</A>).</Prose>
<Prose>Both targets are computed from the same hidden threads. One has <em>less</em> in it. And that one teaches the network at once, while the other teaches it nothing in the same time. What was left out is exactly what cannot be known: how a hidden piece was sewn in.</Prose>
<H3>{"Let the network write the description"}</H3>
<Prose>We could do that because we knew what to throw away. For photographs nobody can write such a rule. So who writes the answer sheet then?</Prose>
<Prose>A second network does. Give it the whole picture and use its features of the hidden patches as the target <M>{"s"}</M>. It is a <strong>slow copy</strong> of the encoder: after each step its weights keep the share <M>{"m = 0.996"}</M> of themselves and take the rest from the encoder. <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A> met this in data2vec. The second small network, which gives the <strong>forecast</strong> <M>{"\\hat s"}</M>, is called the <strong>predictor</strong>:</Prose>
<NetworkFigure />
<Prose>The loss is the average squared miss between forecast and target, over the hidden patches that are asked for:</Prose>
<Equation>{"\\text{loss} = \\text{average of } \\lVert \\hat s_p - s_p \\rVert^2 \\text{ over the holes } p"}</Equation>
<Prose>At the start the encoder has random weights, so its features are a jumble of stripes, sewing and grain. Will the target stay that way? We can look. Take one fixed place in the picture and compare many quilts: 8 cloths, 12 ways to sew each, 4 times fresh grain. How much of the variation of the target follows the cloth? We call this the <strong>share of cloth</strong>. For brightness it is 0, because averaged over all sewings every stripe is grey.</Prose>
<HoldsFigure />

<Prose>With the slow copy, the target changes its meaning during training. For 750 steps it holds next to no cloth. Then the share climbs, and after 2,500 steps it is 0.93 on average. The network has stopped describing where the stripes lie. The score climbs over the same stretch of training, from 0.19 after 500 steps to 0.86 after 2,500.</Prose>
<Prose>Nothing in the loss names the cloth. But we built the quilts so that, for a piece of which nothing shows, the cloth is the only thing the visible part tells. What can be foretold is what is left.</Prose>
<Prose>It would be tempting to say that the target teaches <em>because</em> it holds the cloth. The middle row warns us. There the second network keeps its random first weights and never moves. Its features hold practically no cloth, at any time. The loss does not even fall below what one fixed answer for each place would cost. Still, the encoder that is trained on it goes from 0.19 to 0.66. And the hand-made strengths hold only 0.10 and teach best of all. So <strong>what a target holds and how well it teaches are two things</strong>. Why a target that never moves teaches anything here, we do not know. In <A to={SELF}>Self-Distillation (BYOL, DINO, DINOv2)</A> a network learned from a fixed random copy, too. There a check found the reason: the answers were about another photograph of the same house. Whether hiding patches does something similar here, we did not test.</Prose>
<H3>{"Is that better than pixels?"}</H3>
<Prose>With whole blocks hidden, brightness as target gets the network nowhere: 0.23 after 2,500 steps, and its loss stays at what an even grey costs. As far as the loss shows, the network has learned Ana’s answer and nothing more. The slow copy is ahead by 0.63 (0.55 to 0.71). But that comparison gives pixels holes that do not suit them. So we also hid the same number of patches one by one, scattered over the quilt. Each target and each kind of hole got its own small search for the step size, on two other sets of quilts:</Prose>
<SeedsFigure />
<Table caption="Cloth named rightly after 2,500 steps, average of ten networks" headings={['Asked for', 'Holes', '2 labels of each cloth', '10 labels of each']} rows={[['brightness', 'blocks', '0.23', '0.63'], ['brightness', 'scattered', '0.88', '0.99'], ['slow copy’s features', 'blocks', '0.86', '0.95'], ['slow copy’s features', 'scattered', '0.87', '0.96'], ['features of a copy that never moves', 'blocks', '0.66', '0.88'], ['strengths without their place, after 500 steps', 'blocks', '1.00', '1.00'], ['no training: untrained encoder', 'none', '0.19', '0.59'], ['no training: hand-made rule', 'none', '0.85', '0.99']]} />
<Prose>With scattered holes, brightness ends level with the slow copy: the difference is 0.00 (−0.12 to 0.11). When an interval contains 0, as here, we call a difference not settled. With ten labels brightness has the higher average, 0.99 against 0.96, and that is not settled either, −0.03 (−0.07 to 0.00). What remains is speed. After 1,500 steps the slow copy was ahead by 0.24 (0.08 to 0.41), and 1,000 steps later nothing was left of that.</Prose>
<Prose>And the hand-made rule, which was never trained? With two labels it is level with the slow copy on whole blocks: the difference, −0.02 (−0.11 to 0.08), is not settled. It is slightly behind brightness on scattered holes in its plain form, by 0.03 (0.01 to 0.05). In the improved form of section 7 the gap is 0.02 (0.00 to 0.04), not settled. With ten labels it has 0.99, and no learned description does better on average. The network that was asked for hand-made strengths does pass it, by 0.15 (0.14 to 0.15) with two labels. In both cases somebody knew beforehand what matters.</Prose>
<Prose>One reservation belongs to that. The search tried only two step sizes, 0.001 and 0.002, and the larger one won for all three targets and both kinds of holes. So all these networks stand at the edge of what we tried, and a still larger step might serve them better. Doubling it took the slow copy from 0.79 to 0.87 with blocks and from 0.83 to 0.93 with scattered holes, on the pictures of the search. The rule has nothing to tune in this way. So “level with the rule” holds for our step sizes and may change with a larger one. The large gap between the slow copy and brightness on whole blocks looks safer: doubling the step moved brightness only from 0.19 to 0.20 there. (The two wave targets were not searched. Both ran at 0.001.)</Prose>
<Prose>These are scores at one step on toy pictures. The slow copy’s ten networks lie between 0.68 and 1.00, some may still be rising, and we did not train longer. “Ahead” always means: with these holes, after these steps.</Prose>
<FlowCheck prompt="A colleague says: “The slow copy’s loss is 0.08 and the pixel loss is 0.43, so the slow copy has learned five times more.” What is wrong?"><Prose>The two targets have different units, so their costs cannot be compared. Each one can be compared with its own plain answer, the same for every picture. For brightness that costs 0.43, so nothing was learned. For the slow copy it costs 0.91. But even that does not tell whether the encoder is useful. Only the exam does.</Prose></FlowCheck>

<H2>{"4. Two ways to cost nothing"}</H2>
<Prose>In the last section the network wrote its own answer sheet. What stops it from writing “cloth” on every line?</Prose>
<Prose>Make a table. For every pair of something seen and something hidden, write down the cost. The I-JEPA paper, which we meet in section 6, calls such a cost an <strong>energy</strong>: low when two things fit together, high when they do not. We take the picture from its section 2. It is only a way of speaking here, and these are not probabilities. (<A to={EBM}>Energy-Based Models (EBMs)</A> goes further with it.)</Prose>
<EnergyFigure />
<Prose>The drawing is cheapest for a grey that never occurs, and it cannot tell narrow from wide. The count is what we want: low where the two fit, high where they do not. “One word for all” is low everywhere. Its table is <strong>flat</strong>. The usual name for this is <strong>collapse</strong>.</Prose>
<Prose>Training only ever sees pairs that belong together, a quilt and its own hidden part. So it only pushes the two columns on the left down. In the second row and in the third they are both at 0, and the loss cannot tell which of the two it has.</Prose>
<Prose>So something outside the loss must keep the network from the flat table. Four parts are used, and we have already drawn them:</Prose>
<ul><li><strong>One-sided correction.</strong> The loss corrects the forecast. It never corrects the target. Otherwise the target could simply move towards the forecast, and both could meet at one word.</li>
<li><strong>The slow copy.</strong> The target network changes only a little at each step, so the answer sheet holds still for a while.</li>
<li><strong>A separate predictor</strong> stands between encoder and forecast. We did not test this part. <A to={SELF}>Self-Distillation (BYOL, DINO, DINOv2)</A> shows what happens without it and how far the reasons are known.</li>
<li><strong>Evened-out features.</strong> Each patch’s 64 numbers are brought to average 0 and spread 1. So the network cannot shrink its answers to nothing. It can still give the <em>same</em> 64 numbers for every quilt, so this alone does not prevent collapse.</li></ul>

<Prose>What happens if one part is taken away? We trained the network from section 3 again on the same quilts, with whole blocks hidden, for 1,500 steps, each time without one part. (“Not told where” belongs to section 5.) Watch the three curves. The exam in the lab uses ten labels of each cloth, because damage shows better there. We settled on that number after the runs. The verdict on the guards rests on the spread, which needs no labels:</Prose>
<LogLab />
<Table caption="After 1,500 steps, average of ten networks. An untrained encoder names 0.19 with 2 labels and 0.59 with 10" headings={['Training', 'Loss', 'Spread of the target over pictures', 'Cloth named, 2 labels', '10 labels']} rows={[['all parts', '0.140', '0.782 (0.294 to 0.951)', '0.77', '0.88'], ['both sides corrected (so no slow copy either)', '0.000', '0.004 (0.004 to 0.005)', '0.18', '0.25'], ['no slow copy', '0.023', '0.147 (0.101 to 0.192)', '0.16', '0.44'], ['not told where', '0.534', '0.135 (0.113 to 0.237)', '0.16', '0.17']]} />
<Prose>The <strong>spread</strong> is measured at one fixed place in the picture: how much does the target there differ from quilt to quilt? At 0 the place alone decides the answer, and the quilt no longer matters.</Prose>
<Prose><strong>Correct both sides</strong>, and the loss is practically 0 after 500 steps. The spread falls below 0.005 in all ten runs: every quilt gets the same answer. This is Ben saying “cloth”. The lowest loss of all belongs to the emptiest network. With ten labels it names 0.25 of the quilts, while the same encoder before any training names 0.59. (With two labels this damage hardly shows, because there an untrained encoder is close to guessing as well.)</Prose>
<Prose><strong>Take only the slow copy away</strong> and keep the one-sided correction. The target is then today’s encoder, as in the row above, but it is not corrected. Now the answers do not become empty. They become narrow: the spread falls to 0.15 and stays about there. With ten labels the score is 0.44, again below the start.</Prose>
<Prose>So on these quilts, within 1,500 steps, one-sided correction kept the answers from becoming empty, and the slow copy kept them from becoming narrow. That is a measurement, not a proof. In the small case of <A to={SELF}>Self-Distillation (BYOL, DINO, DINOv2)</A> a slow copy alone only delays the end. And notice how the danger shows: in the loss it looks like success. Look at the spread.</Prose>

<H2>{"5. Where the holes go, and being told where"}</H2>
<Prose>The predictor answers for a hidden patch from the visible ones. If a visible patch lies in the same piece of cloth, it shows how that piece was sewn in, and even a drawing can continue the stripes. If the piece shows nothing, only a description can be right. So the holes decide which kind of question is asked.</Prose>
<Prose>In this lesson the hidden patches that are asked for form <strong>target blocks</strong>: rectangles that may overlap. What is shown is the <strong>context block</strong>, or what is left of it. How many hidden patches lie in a piece that shows nothing? Place some blocks and count:</Prose>
<BlocksLab />
<Prose>With our setting, four blocks of 15 to 20% each and 20 patches shown, it is 70%. Scatter equally many holes, and it is 31%. Small blocks of 5 to 8% lie between, with 59%.</Prose>
<Prose>So blocks ask more often for what only a description can know. Did our slow copy profit from that? No. On these quilts it reached 0.86 with blocks and 0.87 with scattered holes, a difference of −0.01 (−0.11 to 0.10). The one that cared was brightness. Whether blocks help on photographs, a much larger experiment has to say; its table stands in the next section.</Prose>
<H3>{"Told where"}</H3>
<Prose>The predictor gets the same mask token for every hole. Only the place that is added to it tells one hole from another. Take this place away, and the predictor must give <em>one</em> answer for all holes of a picture. In the lab above this is the network “not told where”. It names 0.17 with ten labels, against 0.88 with all parts and 0.59 without any training. Its log looks different from the empty network’s. The loss stays high, at 0.53, although the target says almost the same for every quilt. It still differs from place to place, and that is just what this predictor cannot know. One of the ten networks had begun to climb by the end (0.40 with two labels), so we can speak only of 1,500 steps.</Prose>
<FlowCheck prompt="On our quilts every piece has the same cloth. Then one answer for all holes, “narrow, slanting”, would be right everywhere. Why might a network still need the places?"><Prose>Because it does not start with that description. At first its features say where a stripe lies and what the grain looks like, and those differ from hole to hole. On other pictures the parts themselves differ: under the cat is a quilt, beside it a floor. We measured only that the network without places did badly, not why.</Prose></FlowCheck>

<H2>{"6. I-JEPA, as its paper describes it"}</H2>
<Prose>A <strong>joint embedding predictive architecture</strong>, JEPA for short, is a network of the kind drawn in section 3. “Joint embedding” means that both sides are turned into features. “Predictive” means that one side has to foretell the other. The best-known one for pictures is <strong>I-JEPA</strong> by Assran and colleagues (2023). Our small networks borrow its idea, not its size:</Prose>
<ul><li>Encoder and target network are <A to={VIT}>vision transformers</A>, from base to huge. Predictor: a narrower transformer.</li>
<li><strong>Target blocks:</strong> four, each 15 to 20% of the picture, a little higher or a little wider than a square (sides in a ratio of 0.75 to 1.5). They are cut from the <em>output</em> of the target network, which has seen the whole picture.</li>
<li><strong>Context block:</strong> one square of 85 to 100% of the picture, minus everything that lies in a target block.</li>
<li>The predictor runs once for each target block. For every hole it gets the mask token plus the place.</li>
<li>Loss: the average squared miss between forecast and target features. The slow copy keeps 0.996 of itself at each step in the beginning, and this rises to 1 by the end.</li></ul>
<Prose>There are no crops and no colour changes, which the contrasting methods need. The authors report that the slow copy is “essential”, with reference to earlier work and their own experience. The paper has no table for it.</Prose>
<H3>{"What was measured"}</H3>
<Prose>All scores are from ImageNet, a thousand kinds of photographs, with a frozen encoder and a linear reader. The first table changes only what is asked for, or nearly so: the pixel network even trained longer.</Prose>
<Table caption="I-JEPA, table 7: ViT-L/16, read with 1% of the labels" headings={['Asked for', 'Passes over the pictures', 'Named rightly']} rows={[['features of the slow copy', '500', '66.9%'], ['pixels', '800', '40.7%']]} />
<Prose>That is a large gap. Notice that both used I-JEPA’s own block-shaped holes. We saw in section 3 that pixels may want other holes, and the paper does not try them in this table. The next one changes where the holes go:</Prose>
<MasksFigure />
<Table caption="I-JEPA, table 6: ViT-B/16, 300 passes, read with 1% of the labels" headings={['Holes', 'Share shown', 'Named rightly']} rows={[['four target blocks', '0.25', '54.2%'], ['one block', '0.4', '20.2%'], ['scattered patches', '0.4', '17.6%'], ['three quarters of the picture', '0.25', '15.5%']]} />
<Prose>The share shown is not the same in all rows, so shape is not the only thing that changes. Still, the first and the last row show equally much and lie 39 points apart.</Prose>
<Prose>The authors have an explanation for table 7: the target network can drop pixel details that do not matter. They call this a “conjecture” themselves. Our share of cloth measured something like it, in a toy world.</Prose>
<Prose>Against finished methods, each with its own holes and with all labels for the reader:</Prose>
<Table caption="I-JEPA beside others, frozen encoder and linear reader (tables 1 and 4)" headings={['Method', 'Encoder', 'Passes', 'ImageNet', 'Counting objects', 'Judging distance']} rows={[['I-JEPA', 'ViT-H/14', '300', '79.3%', '86.7%', '72.4%'], ['MAE (pixels, scattered holes)', 'ViT-H/14', '1,600', '77.2%', '90.5%', '72.4%'], ['data2vec (features, slow copy)', 'ViT-L/16', '1,600', '77.3%', '85.3%', '71.3%'], ['iBOT (uses crops and colour changes)', 'ViT-L/16', '250', '81.0%', '85.7%', '62.8%']]} />
<Prose>So with holes that suit each, features lead pixels by about two points at naming things, with far fewer passes. At counting objects, pixels lead by four. When everything was tuned on all labels, MAE had 87.8% and I-JEPA 87.1% (table 15; both huge encoders on pictures of 448 pixels, 1,600 passes against 300).</Prose>
<H3>{"What the released program does differently"}</H3>
<Prose>If you run <a href="https://github.com/facebookresearch/ijepa">the authors’ program</a>, you will meet four details that the paper’s text does not spell out. The target features are evened out for each patch. The loss is a softened miss (smooth L1), not the plain squared one. The sizes of the blocks are drawn once for a whole batch. And every context is cut to the length of the <em>shortest</em> one in its batch, so that all fit into one array.</Prose>
<Prose>The last one explains a number. The targets leave 55 to 56% of the picture free. About 42% also lies inside the context block. Yet the paper’s table says that a quarter is shown. We rebuilt the sampling rules and counted what is left after the cut:</Prose>
<Output file="context_share.stdout.txt">{`pictures in a batch | outside all targets | also in the context block | after the cut to the shortest
                 32 |                0.55 |                      0.42 |                          0.28
                 64 |                0.56 |                      0.42 |                          0.27
                128 |                0.56 |                      0.42 |                          0.26
                256 |                0.56 |                      0.42 |                          0.25`}</Output>
<Prose>So the released program shows about a quarter, because the shortest context decides for all. (The paper does not say how many pictures were in a batch on each card.) The cut keeps the first patches in reading order, so mostly the lower part of a picture is lost.</Prose>
<Prose>Is the slow copy with one-sided correction enough as a guard? C-JEPA by Mo and Tong (2024) added rules on the spread of the features, the ones from <A to={DECOR}>Barlow Twins & VICReg (Redundancy Reduction Methods)</A>, and reports 73.7% against 72.9% for a base-size encoder after 600 passes.</Prose>

<H2>{"7. When drawing is a good question"}</H2>
<Prose>Leaving things out helps when they cannot be known. In three cases that does not help, or even harms.</Prose>
<Prose><strong>There is little that cannot be known.</strong> Take the same cloths without any cutting, so that the stripes run through. Now the visible patches tell where the hidden stripes lie. Only one line of our program changes. What did the seams cost each target, with whole blocks hidden?</Prose>
<SeedsFigure world="cloth" />
<Prose>Read it beside the drawing in section 3. The seams cost brightness 0.52 (0.46 to 0.57). They cost the slow copy nothing that we can see: −0.02 (−0.13 to 0.08). The two changes differ by 0.54 (0.46 to 0.63). So with whole blocks hidden, <strong>the seams are the reason why drawing falls so far behind</strong>. On uncut cloth it is behind by only 0.09 (0.01 to 0.17). Early on it is even ahead: after 500 steps it has 0.41 and the slow copy 0.27.</Prose>
<Prose>Here, too, a rule without training wins. The plain rule came out weak on uncut cloth, with 0.72. Only after seeing that did we compare nine forms of it, on validation pictures of two other sets, and take the best: it adds up neighbouring waves. So this choice was made late, with knowledge of the first results. The improved rule names 0.94 with two labels, 0.10 (0.08 to 0.12) more than the slow copy. (On cut quilts the improvement is small but settled: 0.86 instead of 0.85, a gain of 0.01 (0.01 to 0.02).) Here, too, a larger step size might have helped the networks. We searched it on quilts only, and it was the largest we tried.</Prose>
<Prose><strong>You need the details.</strong> A description that drops them cannot give them back. MAE was ahead at counting objects in section 6. If your task asks where things are or how many there are, test pixels too.</Prose>
<Prose><strong>Something useless can be foretold.</strong> Then a description will gladly contain it. In <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A> a lamp shone on striped mats. Its light in a hidden part can be worked out from any visible patch. With a slow copy’s features as target, the encoder was still at chance after 1,000 steps. Without the lamp it named 0.90 of the mats, with ten labels of each weave. Sobal and colleagues (2022) saw the same with a moving dot: noise that changed from picture to picture did little harm, noise that stayed the same defeated the method.</Prose>
<Prose>So <strong>what can be foretold is not the same as what matters</strong>. In our quilts the two coincide, because we built them that way. (In that lesson, asking for <em>evened-out</em> patches cured the lamp. It does not help against seams: in two trial runs evened-out patches did no better than brightness with whole blocks hidden.)</Prose>
<details><summary>Deeper: what has been proved</summary>
<Table caption="Three results on small models, and what they assume" headings={['Paper', 'Model', 'What it says']} rows={[['Littwin and others (2024)', 'deep linear networks; inputs whose parts do not mix; a balanced start', 'Filling in the input learns first the parts whose hidden side moves most together with the visible one. Foretelling features learns first the parts that can be foretold best for their own size, and depth strengthens that.'], ['Van Assel and others (2025)', 'linear models with two changed views of each picture and a rule on the spread, not a masked predictor', 'With strong useless parts, matching features asks less of the views. With weak ones, filling in is preferable.'], ['De Melo Costa and others (2026)', 'a linear model near the empty answer', 'Whether it collapses depends on how strongly the data drive the features against how strongly they decay. The slow copy changes the pace, not the outcome.']]} />
<Prose>None of the three covers a network like I-JEPA. The last one fits what <A to={SELF}>Self-Distillation (BYOL, DINO, DINOv2)</A> finds for its small case. <A to={THEORY}>Theoretical Foundations of SSL (LeJEPA, Information Theory)</A> goes further.</Prose>
</details>

<H2>{"8. Use it"}</H2>
<Prose>One training step fits on a screen. Look for the three guards: no slopes for the target, features evened out, a copy that follows.</Prose>
<CodeBlock language="python" filename="from jepa.py">{`def step(encoder, predictor, target_net, optimiser, x, order, asked, shown, m=0.996):
    """One step. order, asked: from holes.choose."""
    forecast = predictor(encoder(x, order[:, :shown]), order)
    with torch.no_grad():                                # one-sided correction
        wanted = describe(target_net, x)
    loss = ((forecast - wanted) ** 2).mean(-1)[asked].mean()             # only the target patches count
    optimiser.zero_grad(); loss.backward(); optimiser.step()
    with torch.no_grad():                                # the slow copy follows
        for slow, new in zip(target_net.parameters(), encoder.parameters()):
            slow.mul_(m).add_(new, alpha=1 - m)
    return loss.item()`}</CodeBlock>
<Prose>Before you train one of your own, answer five questions:</Prose>
<ol><li><strong>What in the hidden part cannot be known from the visible part?</strong> If there is little of that, pixels lose little by asking for it.</li>
<li><strong>Can you write the description yourself?</strong> Then do. A rule that measures it may already be the answer, and as a target it teaches fast.</li>
<li><strong>What can be foretold but does not matter?</strong> A lamp, or a dirty spot on the lens. Both sides may end up describing it, so deal with it before training.</li>
<li><strong>Which holes?</strong> Search them for every target separately. One set of holes for all is not a fair race.</li>
<li><strong>What will you watch?</strong> Not the loss alone. Write down the spread of the target over pictures at a fixed place, and the score on a small labelled exam, with the untrained encoder and one hand-made rule beside it.</li></ol>
<Prose>Finished encoders exist. The library <code>transformers</code> has a model class for I-JEPA, <code>IJepaModel</code>; we did not download or run its weights.</Prose>

<H3>{"Back to the cat"}</H3>
<Prose>What did Ben leave out? How the piece under the cat was sewn in, the one thing nobody can know. That is why his answer can be exactly right, while Ana’s best drawing is a grey that does not exist.</Prose>
<Prose>And what stops Ben from saying “cloth” every time? Not the loss. “Cloth” would cost nothing. In plain words: <strong>a network that predicts what a hidden part means stops paying for details nobody can know, and it is kept from the empty answer only by the way it is trained: the side that writes the answers is not corrected, and it follows slowly.</strong> On our quilts the first part made the difference between an answer and an empty one, and the second between a full answer and a narrow one. Neither is a proof for other networks.</Prose>
<Prose>Is describing better than drawing? On our quilts it depends on the holes, and on what you compare with:</Prose>
<Table caption="Quilts, cloth named rightly, average of ten sets" headings={['What', 'Steps', '2 labels of each cloth', '10 labels of each']} rows={[['Ana, whole blocks hidden', '2,500', '0.23', '0.63'], ['Ana, scattered holes', '2,500', '0.88', '0.99'], ['Ben, the slow copy writes, blocks', '2,500', '0.86', '0.95'], ['Ben, the slow copy writes, scattered', '2,500', '0.87', '0.96'], ['Ben, a copy that never moves writes, blocks', '2,500', '0.66', '0.88'], ['Ben, we write: strengths of waves, blocks', '500', '1.00', '1.00'], ['a rule that measures waves', '0', '0.85', '0.99'], ['the same rule, improved form (section 7)', '0', '0.86', '0.99'], ['an untrained encoder', '0', '0.19', '0.59']]} />
<Prose>With whole blocks hidden, describing is far ahead of drawing. With scattered holes the two end level. The rule that measures waves needs no training. With two labels it is level with the slow copy, and level with Ana’s scattered holes in its improved form (behind by 0.03 in the plain form we planned), at the step sizes we tried. If you can write Ben’s description down yourself, do that first.</Prose>

<H2>{"Run it yourself"}</H2>
<Prose>The first program works out the hand case, the second draws quilts, the third chooses the holes, and the fourth is the network. The measured trainings and every saved result are described in the <a href={files + 'README.md'}>README</a>.</Prose>
<Program file="under_the_cat.py" />
<Output file="under_the_cat.stdout.txt">{`TWO WAYS TO SEW IT IN
  narrow drawing           best answer [0.0, 0.0, 0.0, 0.0], cost that remains 1.00
  narrow count of changes  best answer [3.0], cost that remains 0.00
  narrow one word for all  best answer [0.0], cost that remains 0.00
  wide   drawing           best answer [0.0, 0.0, 0.0, 0.0], cost that remains 1.00
  wide   count of changes  best answer [1.0], cost that remains 0.00
  wide   one word for all  best answer [0.0], cost that remains 0.00
ALL FOUR OFFSETS
  narrow drawing           best answer [0.0, 0.0, 0.0, 0.0], cost that remains 1.00
  narrow count of changes  best answer [3.0], cost that remains 0.00
  narrow one word for all  best answer [0.0], cost that remains 0.00
  wide   drawing           best answer [0.0, 0.0, 0.0, 0.0], cost that remains 1.00
  wide   count of changes  best answer [1.5], cost that remains 0.25
  wide   one word for all  best answer [0.0], cost that remains 0.00
ENERGY: cost of a pair (rows: what is seen; columns: what is hidden)
                                    narrow A  narrow B    wide A    wide B      grey
  seen narrow  drawing                   1.00      1.00      1.00      1.00      0.00
  seen narrow  count                     0.00      0.00      4.00      4.00      9.00
  seen narrow  one word                  0.00      0.00      0.00      0.00      0.00
  seen wide    drawing                   1.00      1.00      1.00      1.00      0.00
  seen wide    count                     4.00      4.00      0.00      0.00      1.00
  seen wide    one word                  0.00      0.00      0.00      0.00      0.00`}</Output>
<Program file="quilts.py" />
<Program file="holes.py" />
<Program file="jepa.py" />
<Output file="jepa.stdout.txt">{`shown to the encoder (64, 20, 64) | target network sees (64, 64, 16) | targets per picture [29, 30, 29, 36, 30, 21] ...
step 1: loss 1.295
step 2: loss 1.167
step 3: loss 1.054
numbers in the encoder 101,632, in the predictor 25,360`}</Output>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 5 need paper. Task 6 is for the computer.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The crossing behind the van — core"}</H3>
<Prose>A van stands on a zebra crossing. The first strip behind it is white (+1) with chance 0.8 and black (−1) otherwise; after that the strips alternate. What is the best drawing of the first strip, and what does it still cost? Give one description that costs 0 and is useful, and one that costs 0 and is useless.</Prose>
<details><summary>Hint</summary><Prose>The average of ±1 with these chances. For the cost, the average of the squares is 1.</Prose></details>
<details><summary>Solution</summary><Prose>The average is 0.8 − 0.2 = 0.6. The cost is 1 − 0.6² = 0.64. So a light grey, and still far off. (A drawing can profit from uneven chances; with even ones it would cost 1.)</Prose><Prose>Useful: “stripes, each one strip wide”. It is true both ways and tells a crossing from plain asphalt. Useless: “road”. True for every picture of this street, so it costs 0 without anybody looking at the crossing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Holes on a small quilt — core"}</H3>
<Prose>A quilt has 6 by 6 patches. Each piece of cloth covers 2 by 2 of them. Everything that is not hidden is shown. Which share of the hidden patches lies in a piece that shows nothing, (a) if you hide the 4 by 4 patches in the top left corner; (b) if you move this block one patch down and one to the right; (c) if you hide every second patch, as on a chessboard? What do the three answers say about the question the network is asked?</Prose>
<details><summary>Hint</summary><Prose>Draw the borders of the pieces first. In (b), which pieces lie completely inside the block?</Prose></details>
<details><summary>Solution</summary><Prose>(a) All of them: the block covers four whole pieces, 16 of 16. (b) Only the piece in the middle is covered completely, 4 of 16, a quarter. (c) None: every piece has two shown patches.</Prose><Prose>In (c) every hidden patch has a neighbour from the same sewing. A drawing can continue the stripes from there, so asking for pixels makes sense. In (a) nothing shows where the stripes lie, and only a description can be right. So the size of a block is not enough. Where it lies relative to the pieces counts as well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Three logs — diagnosis"}</H3>
<Prose>Three networks are being trained on the same pictures. A colleague wants to keep B, because its loss is the lowest, and to stop A, because its loss is rising. What do you say? And you may order two further measurements to decide between A and C. Which two?</Prose>
<Table caption="Loss, and spread of the target over pictures" headings={['Network', 'Asked for', 'Loss, early', 'Loss, late', 'Spread, early', 'Spread, late']} rows={[['A', 'features of its slow copy', '0.05', '0.16', '0.12', '0.71'], ['B', 'features of its slow copy', '0.31', '0.02', '0.52', '0.03'], ['C', 'pixels', '0.58', '0.41', '0.35', '0.35']]} />
<details><summary>Hint</summary><Prose>What does the target of A say about the pictures, early and late? Which numbers of A and C are in the same unit?</Prose></details>
<details><summary>Solution</summary><Prose>B’s loss fell together with its spread. Its target says nearly the same about every picture, so little is left to foretell. That is not success. Stop B.</Prose><Prose>A’s loss rose while its target began to tell pictures apart. A question with more in it can cost more. So the rising loss alone is no reason to stop. The spread does not prove that A has learned something useful either, because the differences could be about the wrong thing.</Prose><Prose>C’s spread stays the same, because pixels are fixed and nothing about them is learned. Between A and C neither loss nor spread decides: the targets have different units. Order (1) the score of both frozen encoders on the later task, with the same few labels, and (2) the score of the <em>untrained</em> encoder on the same exam. Without the second you cannot tell whether either has learned anything. A hand-made rule as a third would be good. If the scores lie close together, ask for more seeds.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The agency’s stamp — transfer"}</H3>
<Prose>A picture agency prints its stamp all over every photograph, as a faint repeated pattern. There are five kinds of stamp. You train a network to foretell features of hidden blocks. Will it learn to leave the stamp out? If not, name two changes that could help.</Prose>
<details><summary>Hint</summary><Prose>Can the stamp in the hidden block be worked out from the visible part?</Prose></details>
<details><summary>Solution</summary><Prose>There is no reason for it to. Any visible patch shows which of the five stamps it is, so the stamp in the hidden part can be foretold exactly. A description that contains the stamp costs nothing extra. What can be known is not the same as what matters.</Prose><Prose>Two changes: remove the stamp before training, as far as you can. Or make it unpredictable, for example by printing a random other stamp on the picture that the target network sees. Then a description that contains the stamp costs something and one without it does not. We have not run this. Check with a small exam: how well can the stamp be read from the features, before and after?</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Count the answers — core"}</H3>
<Prose>A picture of 224 by 224 pixels is cut into patches of 14 by 14. You take six target blocks of 20% each. Two of them overlap by half; the others touch nobody. The predictor runs once per block. How many answers does it give in all? How many different patches are asked for? How much of the picture is left to show?</Prose>
<details><summary>Hint</summary><Prose>First the number of patches. A patch in two blocks is answered twice.</Prose></details>
<details><summary>Solution</summary><Prose>16 by 16 patches make 256. A fifth is about 51. Six blocks give 6 × 51 = 306 answers, more than there are patches. The shared half, about 26 patches, is answered twice, so about 280 different patches would be needed.</Prose><Prose>That is more than 256. Such a picture cannot exist: six blocks of this size must overlap more than that. Even four blocks that do not overlap would leave only a fifth to show. So with several large blocks overlap is not an accident, it is what leaves a context at all.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Hide earlier — coding"}</H3>
<Prose>In <code>jepa.py</code> the target network sees the whole quilt and the holes are picked from its features. Change it so that the target network gets <em>only</em> the hidden patches. Before you run it, write down what the target can no longer contain. Then train both ways with a few seeds and compare, on uncut cloth and on quilts. Which rivals belong in your table?</Prose>
<details><summary>Hint</summary><Prose><code>Encoder.forward</code> already takes a list of patches. The number of targets differs from picture to picture, so cut to the smallest number in the batch, or loop over pictures.</Prose></details>
<details><summary>Solution</summary><Prose>Now each target can only be computed from hidden patches. What the rest of the picture tells about the patch is missing: with grain on the threads, a patch by itself shows its stripes less clearly than many patches together. For the whole picture the network can average.</Prose><Prose>For I-JEPA the authors tried it (ViT-H/16, 300 passes, 1% of the labels, table 11): 67.3% when the holes are picked afterwards, 56.1% when they are cut out before. We did not run this variant on the quilts, so your numbers are new. Put beside them: the untrained encoder, a target network that never moves, brightness with its own best holes, and the hand-made rule. And look at the spread of the target, not at the loss.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Assran and colleagues (2023), <a href="https://arxiv.org/abs/2301.08243">Self-Supervised Learning from Images with a Joint-Embedding Predictive Architecture</a>. Start with figure 3 and section 9.</li>
<li>Sobal and colleagues (2022), <a href="https://arxiv.org/abs/2211.10831">Joint Embedding Predictive Architectures Focus on Slow Features</a>. A short workshop paper with one moving dot; it shows what goes wrong when the useless part can be foretold.</li>
<li>Littwin and colleagues (2024), <a href="https://arxiv.org/abs/2407.03475">How JEPA Avoids Noisy Features</a>. For readers who like linear networks and proofs.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 and 26 December 2026. Results are quoted from the papers’ own tables.</Prose>
<ul><li>Assran and colleagues (2023), <a href="https://arxiv.org/abs/2301.08243">I-JEPA</a>, version 3: section 2 (energy view), section 3 (method), tables 1, 4, 6, 7, 11 and 15.</li>
<li><a href="https://github.com/facebookresearch/ijepa">The released program</a>: <code>src/masks/multiblock.py</code> and <code>src/train.py</code>.</li>
<li>Sobal and colleagues (2022), <a href="https://arxiv.org/abs/2211.10831">the moving dot</a>.</li>
<li>Littwin and colleagues (2024), <a href="https://arxiv.org/abs/2407.03475">deep linear networks</a>: theorems 4.2, 4.5 and 4.7. We did not check the proofs.</li>
<li>Van Assel and colleagues (2025), <a href="https://arxiv.org/abs/2505.12477">Joint Embedding vs Reconstruction</a>, version 2: corollary 4.5, statement only.</li>
<li>De Melo Costa and colleagues (2026), <a href="https://arxiv.org/abs/2610.02344">on collapse in a linear model</a>: section 3, and section 5 (mechanism 3) for the slow copy.</li>
<li>Mo and Tong (2024), <a href="https://arxiv.org/abs/2410.19560">C-JEPA</a>: table 1.</li>
<li>The energy view goes back to a position paper by LeCun (2022). We could not open it and rely on section 2 of the I-JEPA paper.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_jepa.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now work out the best answer for a hidden part with several versions, as a drawing and as a description, and what each still costs; explain why cost 0 may mean “understood” or “said nothing”, and name the measurement that tells them apart; draw the two paths of a JEPA and say which one is corrected; count what a set of holes really asks; read I-JEPA’s tables with their conditions; and say when pixels are the better target. On our quilts pixels with scattered holes kept up with the slow copy, and a rule about waves without any training was level with the slow copy, and level with Ana’s scattered holes in its improved form (behind by 0.03 in the plain form we planned), with two labels and at the step sizes we tried.</Prose>
<Prose>In one line: the target decides what is asked, so first find out what cannot be known, and then what matters.</Prose>
<Prose>Lessons that continue from here: <A to={VIDEO}>Self-Supervised Learning for Video (VideoMAE, V-JEPA 2)</A> hides parts of a film and foretells their features; <A to={MORE}>V-JEPA Extensions & Cross-Modal JEPA</A> takes the idea to actions, sound and text; <A to={THEORY}>Theoretical Foundations of SSL (LeJEPA, Information Theory)</A> asks for a guard that can be proved; and <A to={WORLD}>Model-Based RL (Dreamer, MuZero, World Models)</A> plans with predictions that need not look like pictures.</Prose>
</section>
</div> };

