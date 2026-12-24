import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AnatomyFigure, ClassifierFigure, CountFigure, ExchangeFigure, GapFigure, MatchFigure, MatchRateFigure, NearMissFigure, RobustnessFigure, ShotsFigure, TargetsFigure } from '../../components/lesson-labs/clip-reading-flow/ClipFigures.jsx';
import { CandidateLab, TemperatureLab, WordLab } from '../../components/lesson-labs/clip-reading-flow/ClipLabs.jsx';
import { Table } from '../../components/lesson-labs/clip-reading-flow/ClipShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/clip/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const PRETRAINING = 'multimodal-pre-training-vision-encoders-cross-modal-alignment', LOSSES = 'loss-functions-ce-mse-focal-contrastive-triplet', METRICS = 'evaluation-metrics-for-generative-models-fid-is-clip-score';

export const sections = [["1-what-a-class-number-leaves-out", "1. What a class number leaves out"], ["2-match-the-caption-do-not-write-it", "2. Match the caption, do not write it"], ["3-two-encoders-one-space", "3. Two encoders, one space"], ["4-the-batch-is-the-exam", "4. The batch is the exam"], ["5-how-many-wrong-answers", "5. How many wrong answers?"], ["6-sentences-as-a-classifier", "6. Sentences as a classifier"], ["7-zero-shot-or-a-few-labels", "7. Zero-shot, or a few labels?"], ["8-robustness-the-claim-and-its-cause", "8. Robustness: the claim and its cause"], ["9-what-the-score-misses", "9. What the score misses"], ["10-before-you-use-it", "10. Before you use it"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'CLIP & Language-Supervised Visual Learning', readTime: '~70 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="clp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Softmax and cross-entropy, as in Loss Functions (CE, MSE, Focal, Contrastive, Triplet); patches and the class token, as in Vision Transformers (ViT, DeiT, Swin, DiNOv2); and what a linear probe is, as in Transfer Learning & Fine-Tuning Strategies.">Train a picture encoder on captions instead of class numbers, turn sentences into a classifier, and measure what the result can and cannot do.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 4, 6, 7 and 9, and skip the parts marked deeper. Section 10 is a short list to come back to. The programs run a real CLIP model; the results on this page were made with its smallest vision transformer, ViT-B/32. They were computed without a graphics card. Encoding all 8,000 pictures once took 20 to 25 minutes, and the programs save the vectors.</Prose>
<Prose>You have a photo library and a list of things to find in it: a cat, a cup of coffee, a brick wall. An ordinary image classifier can only find what it was trained to name. Tomorrow someone asks for motorcycles. With CLIP you type the word and get an answer, without a single labelled example. Published by OpenAI in January 2021, it learned from 400 million pictures and the text that came with them.</Prose>

<H2>{"1. What a class number leaves out"}</H2>
<Prose>Why can the ordinary classifier not do that? It is trained with one number per picture. In the ImageNet list, 281 stands for “tabby cat”. Here is that target beside another one for the same photograph.</Prose>
<TargetsFigure />
<p className="clp-credit">Photograph: Stéfan van der Walt, CC0.</p>
<Prose>The number 281 says which slot to switch on, and nothing else. Slot 282 is also a cat, slot 283 too, but the target does not say so. A thing without a slot cannot be answered at all, and adding a slot means collecting examples and training again.</Prose>
<Prose>A caption is built from words that also appear in other captions. Whatever the model learns about “cat” from one picture is there when the word turns up in a new sentence. Using text that belongs to a picture as its training target is called <strong>language supervision</strong>. The text costs little, too: people have been writing it next to pictures on the web for years.</Prose>
<Prose>Reusing words has a testable consequence. A model that has seen red circles and blue triangles, but never a red triangle, should still be able to name one. The program below trains a very small model with two encoders on drawn shapes in six colours. Six of the 30 combinations are kept out of training. Sections 2 to 4 explain how it learns; for now, look at the result.</Prose>
<Program file="tiny_clip.py" />
<Output file="tiny_clip.py output">{`picture named correctly among all 30 captions; guessing 0.033
seed   24 trained combinations   6 combinations never seen in training
  0            0.907                     0.762
  1            0.925                     0.815
  2            0.907                     0.345`}</Output>
<Prose>All 30 captions compete, so guessing would be right 3% of the time. With three random starts, the combinations never seen were named correctly in 76%, 82% and 35% of the pictures. The two words, each learned from other captions, often combine as they should. But not reliably: the third start did much worse on the unseen combinations, although it did as well as the others on the seen ones. It was still improving when training stopped.</Prose>
<Prose>With one number per combination this could not work. The number for “red triangle” would never have been trained, so its answer would be arbitrary.</Prose>

<H2>{"2. Match the caption, do not write it"}</H2>
<Prose>How do you train with a sentence as the target? The first idea is to let the model write the caption. There is an easier task:</Prose>
<MatchFigure />
<Prose>Many sentences fit a picture, and the exact words someone chose are mostly chance. A model that must write them spends much of its effort on that chance. Choosing the right caption from a list only requires telling this picture’s caption from the others.</Prose>
<Prose>The authors of CLIP tried both. Their caption-writing model learned to recognise ImageNet classes three times more slowly than a simpler one that only predicted <em>which</em> words occur in the caption. Replacing prediction by matching made that simpler one another four times more efficient. So CLIP matches. It cannot write a caption: it can only say how well a sentence you give it fits.</Prose>

<H2>{"3. Two encoders, one space"}</H2>
<Prose>To compare a picture with a sentence, turn both into lists of numbers of the same length. CLIP has one network for each, called <strong>encoders</strong>. They share no weights and meet only at the end.</Prose>
<AnatomyFigure />
<Prose>Follow the picture first. It is cropped to a square, resized to 224 × 224 and cut into 7 × 7 patches of 32 × 32 pixels. A vision transformer turns the 49 patches and one class token into 50 lists of 768 numbers. Only the class token’s list is kept. A learned matrix takes it from 768 numbers to 512, and it is divided by its length. (Other CLIP models use a ResNet instead, or smaller patches.) <a href={topic('vision-transformers-vit-deit-swin-dinov2')}>Vision Transformers</a> explains patches and the class token, and <a href={topic('digital-images-sampling-color-geometric-transforms', '#9-find-the-silent-mistake')}>Digital Images</a> shows what mistakes in preparing the picture do to this very encoder.</Prose>
<Prose>Now the sentence. It is split into at most 77 tokens, counting a start and an end token. The caption encoder is a transformer in which each token sees only itself and the tokens before it, as in a language model. The end token comes last, so it is the only one that has seen the whole sentence. Its list is multiplied by a second matrix and divided by its length.</Prose>
<Prose>Both results are vectors of length 1 with 512 numbers. Write <M>{"u_i"}</M> for the vector of picture <M>{"i"}</M> and <M>{"v_j"}</M> for that of caption <M>{"j"}</M>. (Lessons on image geometry use <M>{"(u, v)"}</M> for a position; here they are vectors.) The dot product <M>{"u_i\\cdot v_j"}</M> is then the cosine of the angle between them, and training makes it larger for pairs that belong together.</Prose>
<Program file="clip_core.py" />
<Output file="clip_core.py output">{`device: cpu   parameters: 151,277,313

picture  (1, 3, 224, 224)  224 x 224 cut into 7 x 7 patches of 32 x 32
  states after the last layer (1, 50, 768)  49 patches and 1 class token, 768 numbers each
  class token, projected      (1, 512)

caption  'a photo of a cat'
  tokens ['<|startoftext|>', 'a</w>', 'photo</w>', 'of</w>', 'a</w>', 'cat</w>', '<|endoftext|>']
  states after the last layer (1, 7, 512)
  end token, projected        (1, 512)

cosine of this photo and this caption 0.286
nine photos, nine captions: mean cosine
  photo and its own caption 0.290   photo and another caption 0.201
  two different photos      0.571   two different captions    0.768`}</Output>
<Prose>Five words and two marks make seven tokens, and the cosine of the cat photograph with its caption is 0.286. For two vectors that supposedly say the same, that looks small.</Prose>
<H3>{"Deeper: pictures and captions stay apart"}</H3>
<Prose>“One space” suggests that a photograph ends up on top of its caption. It does not. Here are the cosines between all vectors of nine photographs and their captions:</Prose>
<GapFigure />
<Prose>A photograph and its own caption reach about 0.29 on average, and a photograph and a wrong caption 0.20. Yet any two photographs here are closer to each other than any photograph is to its caption, and so are any two captions. Pictures and captions occupy separate regions, which is known as the <strong>image–text gap</strong>. Training compares pictures only with captions, never with other pictures, so nothing in it asks the two regions to merge. In practice: compare a cosine only with other cosines of the same kind. A fixed limit such as “above 0.5 means a match” would reject every correct pair here.</Prose>

<H2>{"4. The batch is the exam"}</H2>
<Prose>A single pair says only “make this cosine large”, and a model could obey by giving every picture and every sentence the same vector. The wrong answers matter just as much, and CLIP takes them from the other pairs in the batch. Take a batch of <M>{"N"}</M> pairs and score every picture against every caption:</Prose>
<Equation>{"S_{ij}=s\\;u_i\\cdot v_j\\qquad i,j=1,\\dots,N"}</Equation>
<Prose>Row <M>{"i"}</M> belongs to a picture, column <M>{"j"}</M> to a caption, and the right answers lie on the diagonal. The number <M>{"s"}</M> is a learned scale. It is one divided by the <strong>temperature</strong> <M>{"\\tau"}</M> of other lessons. We come to its job in a moment.</Prose>
<Prose>Each row is now a multiple-choice question: which of the <M>{"N"}</M> captions belongs to this picture? Softmax turns the row’s scores into shares that add up to 1. Each column asks the reverse question: which picture belongs to this caption? The loss is the average cross-entropy of both:</Prose>
<Equation>{"\\begin{aligned}L_{\\text{pictures}}&=-\\frac1N\\sum_{i=1}^{N}\\ln\\frac{e^{S_{ii}}}{\\sum_{j}e^{S_{ij}}}\\\\[4pt]L_{\\text{captions}}&=-\\frac1N\\sum_{i=1}^{N}\\ln\\frac{e^{S_{ii}}}{\\sum_{j}e^{S_{ji}}}\\\\[4pt]L&=\\tfrac12\\,(L_{\\text{pictures}}+L_{\\text{captions}})\\end{aligned}"}</Equation>
<Prose>The first sum runs along row <M>{"i"}</M>, the second down column <M>{"i"}</M>. <strong>How does the scale turn small differences between cosines into a decision?</strong> The cells show the cosines of nine real photographs and nine captions, times 100. Move the scale down from 100, the value the trained model uses.</Prose>
<TemperatureLab />
<p className="clp-credit">Photographs: cat by Stéfan van der Walt, coffee by Rachel Michetti, horse by Andreas Preuss, grass by linolafett (DeviantArt), brick and gravel from CC0 Textures, all CC0. Temple by Daniel Büchele, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>, cropped. Galaxies by NASA, ESA and the HUDF09 Team. Motorcycle from the Middlebury 2014 stereo set.</p>
<Prose>At scale 0 every caption gets the same share, 11.1%, and the loss is <M>{"\\ln 9=2.197"}</M>. The ranking never changes as the scale grows, only how sure the answer is. The share of the cat photograph’s own caption is 37.1% at scale 20 and 99.1% at scale 100.</Prose>
<Prose>Check one row by hand. The grass photograph has a cosine of 0.294 with “a photo of grass” and 0.290 with “a photo of gravel”. Times 100, the scores differ by 0.4, and <M>{"e^{-0.4}=0.67"}</M>. So gravel gets about two thirds of what grass gets: 0.399 against 0.597. The other seven captions share what is left, 0.004.</Prose>
<Prose>Now the column of the caption “a photo of grass”. The grass photograph scores 29.4 and its nearest rival, the gravel photograph, 24.6. The factor is <M>{"e^{-4.8}=0.008"}</M>, and the right photograph gets 0.984. The caption is sure while the photograph is torn. Both directions are in the loss because they are different questions.</Prose>
<Prose>A share is a share of <em>this list</em>. It is not the chance that the caption is true. If every caption on the list is wrong, the shares still add up to 1.</Prose>
<Prose>The scale is trained along with everything else. It starts at <M>{"1/0.07\\approx14.3"}</M> and is not allowed above 100, because larger values made training unstable. In the released model it sits at that limit. The whole loss fits in a few lines:</Prose>
<Program file="symmetric_loss.py" />
<Output file="symmetric_loss.py output">{`cosines, one row per photo, one column per caption
[[0.286 0.206 0.178 0.197 0.2   0.214 0.189 0.224 0.234]
 [0.201 0.302 0.15  0.187 0.181 0.2   0.186 0.166 0.192]
 [0.171 0.171 0.26  0.174 0.16  0.179 0.166 0.181 0.172]
 [0.184 0.157 0.172 0.282 0.145 0.207 0.182 0.17  0.204]
 [0.205 0.213 0.179 0.216 0.306 0.217 0.191 0.209 0.238]
 [0.229 0.19  0.186 0.193 0.176 0.319 0.177 0.218 0.221]
 [0.203 0.22  0.195 0.211 0.188 0.195 0.249 0.242 0.243]
 [0.225 0.228 0.194 0.226 0.229 0.226 0.222 0.294 0.29 ]
 [0.216 0.265 0.184 0.204 0.221 0.207 0.224 0.246 0.312]]

scale   loss   photos ask   captions ask
  1.0  2.119      2.119         2.119
 14.3  1.220      1.217         1.223
100.0  0.090      0.145         0.035
all scores equal: ln 9 = 2.197

library: scale 100.0, loss 0.090

scale 100, shares in the row of the grass photo:
  grass 0.597, gravel 0.399, galaxies 0.001
scale 100, shares in the column of the grass caption:
  grass 0.984, gravel 0.008, a brick wall 0.006
photos that rank their own caption first: 9 of 9
captions that rank their own photo first: 9 of 9`}</Output>
<Prose>The library reaches the same loss. How this loss changes the weights of both encoders, step by step, is worked out in <a href={topic(PRETRAINING, '#4-follow-one-update-into-both-encoders')}>Multimodal Pre-Training</a>. The one-sided version, known as InfoNCE, is explained in <a href={topic(LOSSES, '#infonce-finding-the-correct-candidate-is-classification')}>Loss Functions</a>.</Prose>
<FlowCheck prompt="A model gives the same score to every pair in a batch of 256. What is its loss, and is that the worst possible value?"><Prose>Every share is 1/256, so the loss is <M>{"\\ln 256=5.55"}</M>. It is not the worst. A model that is confident and wrong gives the right pair a share below 1/256 and has a larger loss.</Prose></FlowCheck>

<H2>{"5. How many wrong answers?"}</H2>
<Prose>With more pairs in the batch, each question has more wrong answers. But they do not all count the same. Here are the shares of one photograph from the matrix above, at scale 100:</Prose>
<NearMissFigure />
<Prose>The push on each wrong caption is as strong as its share. Gravel takes 40% and does nearly all of the teaching. The other seven are already told apart and contribute almost nothing.</Prose>
<Prose>A small batch of random pictures rarely contains such a near miss. A large one often does, and that is the main argument for large batches. CLIP was trained with 32,768 pairs at a time. Three costs come with that:</Prose>
<ul><li><strong>Memory.</strong> The table of scores alone has <M>{"32768^2"}</M> entries, about 1.07 billion, or 4.3 GB in 32-bit numbers. Each graphics card therefore computes only its own rows and columns, and the vectors are exchanged between cards.</li>
<li><strong>False wrong answers.</strong> Two pictures in the batch may both be “a photo of a cat”. The loss counts the second caption as wrong for the first picture although it fits. The larger the batch, the more often this happens. <a href={topic(PRETRAINING, '#6-deeper-change-what-counts-as-a-match')}>Multimodal Pre-Training</a> shows a loss that allows several right answers.</li>
<li><strong>Losses cannot be compared across batch sizes.</strong> With equal scores the loss is <M>{"\\ln N"}</M>: 2.20 for 9 pairs and 10.40 for 32,768.</li></ul>
<Prose>More is not better without end. In a 2022 study that trained CLIP models on public data, going from about 32,000 pairs to 86,000 to 88,000 changed the results by only 0.2 to 0.5 percentage points.</Prose>

<H2>{"6. Sentences as a classifier"}</H2>
<Prose>Training is over, and we return to the photo library. Write one sentence for each thing you are looking for, encode the sentences, and stack their vectors as rows of a matrix:</Prose>
<ClassifierFigure />
<Prose>Multiplying this matrix by a picture’s vector gives one score per class. That is exactly what the last layer of an ordinary classifier does, except that nobody trained these rows: the caption encoder wrote them. A classifier made this way, without labelled pictures of its classes, is called <strong>zero-shot</strong>. The rows are computed once and reused for every picture.</Prose>
<Prose>The answer depends on two things you choose, the list and the sentence. <strong>What changes when the list or the wording changes, though the photo does not?</strong></Prose>
<CandidateLab />
<Prose>Three things to try with the grass photograph. With the full list it is named correctly, with only 57.4%. With the name alone instead of the sentence, CLIP calls it gravel. And with a list that holds only wrong names, it answers “hay” with 83.3%, more sure than it was of the right answer. A high share is no sign that the right name is on the list.</Prose>
<Prose>Why a sentence at all, and not just the name? The captions in training were mostly sentences, and one word can have several meanings. The CLIP authors give the example “crane”, a bird or a machine. They found that “A photo of a …” raised ImageNet accuracy by 1.3 points over the bare name, and naming the kind of thing helped elsewhere: “a type of pet”, “a satellite photo of a …”. Such a sentence with a gap is a <strong>prompt template</strong>. Averaging the vectors of 80 templates, a <strong>prompt ensemble</strong>, added another 3.5 points. Their best model then reached 76.2% on ImageNet without having been trained on its labels, about as much as the original ResNet-50, which was.</Prose>
<Prose>That does not make one template best everywhere. The next program tries eight templates and their average on small images of handwritten digits, with the digit written as a numeral or as a word, and with light ink or dark ink. That makes 36 settings. If we tried them all on the test pictures and reported the winner, we would report luck as well. So 1,000 digits are used for choosing, and the winner is run once on 797 others.</Prose>
<Program file="zero_shot.py" />
<Output file="zero_shot.py output">{`device: cpu
cat photo, nine candidates: this file 0.9908, library 0.9908 for 'a cat'

digits: 36 settings compared on 1000 rows
  0.389  light on dark, numerals, average of all eight
  0.366  light on dark, numerals, a photo of the number: "{}"
  0.341  dark on light, numerals, a photo of the number: "{}"
  0.329  light on dark, numerals, a handwritten digit {}
  0.105  dark on light, words, the number {} written by hand
  0.104  light on dark, words, a photo of the number {}
the first of them, once, on the 797 test rows: 0.405 (standard error 0.017)
guessing: 0.100`}</Output>
<Prose>On these 8 × 8 digits, enlarged to 224 × 224, the best of 36 settings scored 40.5% on the test digits. Those digits were not new to us: while planning this lesson we had already scored earlier versions of these settings on both groups. The program itself chooses without them. The settings ranged from 10.4% to 38.9% on the digits used for choosing; guessing gives 10%. Writing the numeral instead of the word made the largest difference. The average of all templates came first, but its lead of 2.3 points over the best single one is too small to build a rule on.</Prose>

<H2>{"7. Zero-shot, or a few labels?"}</H2>
<Prose>Suppose you did have a few labelled pictures. You could keep CLIP’s picture encoder as it is and train one linear layer on its vectors, a <strong>linear probe</strong>. (<a href={topic('transfer-learning-fine-tuning-strategies')}>Transfer Learning & Fine-Tuning Strategies</a> compares it with training the whole network.) How many labels does the probe need to pass the zero-shot classifier? A fair answer needs a cheap baseline too, so the same linear classifier is also trained on the 64 raw pixel values of each digit.</Prose>
<ShotsFigure />
<Prose>One labelled example per class is enough here. The probe on CLIP’s vectors then reaches 54.4% on average, over ten draws of the labelled digits; zero-shot had 40.5%. But with so few labels the 64 raw pixels do better still, 65.8%. CLIP’s vectors overtake them only later: at 16 labels per class they are ahead in seven of the ten draws, at 32 in all ten.</Prose>
<Prose>How firm is that crossing point? Less firm than the drawing looks. Both kinds of input are centred and scaled with the 1,000 digits set aside, without using their labels. Our first version did not do this, and we changed it after seeing its results on the test digits. In that version CLIP’s vectors were ahead in three of ten draws at 16 labels, in six at 32 and in nine at 64. Pixels won with few labels in both versions. So the vectors overtake somewhere between 16 and 64 labels per class, depending on how the inputs are scaled.</Prose>
<Prose>The vertical lines show the spread over the ten draws. One setting of the probe, how strongly large weights are punished (<code>C</code> in the program), was chosen on the labelled digits left over, for both kinds of input. Someone who really has only ten labels could not do that, so the first points are a little kind to both probes.</Prose>
<Program file="probe.py" />
<Output file="probe.py output">{`device: cpu
zero-shot, no labels: 0.405

labels per class   CLIP vectors      C   raw pixels        C   CLIP minus pixels, paired by draw
         1         0.544 ± 0.053    100   0.658 ± 0.036    100   -0.114 ± 0.069, higher in 0 of 10
         2         0.669 ± 0.037     10   0.762 ± 0.030    100   -0.093 ± 0.033, higher in 0 of 10
         4         0.799 ± 0.017     10   0.833 ± 0.020    100   -0.033 ± 0.023, higher in 1 of 10
         8         0.860 ± 0.024      1   0.890 ± 0.010    0.1   -0.029 ± 0.026, higher in 0 of 10
        16         0.921 ± 0.012      1   0.918 ± 0.007      1   +0.003 ± 0.012, higher in 7 of 10
        32         0.954 ± 0.004      1   0.942 ± 0.005      1   +0.012 ± 0.005, higher in 10 of 10
        64         0.969 ± 0.002      1   0.955 ± 0.004    0.1   +0.014 ± 0.004, higher in 10 of 10

± is the standard deviation over ten draws of the labelled digits. The test rows stay the same.`}</Output>
<Prose>Do not turn this into a rule about CLIP. These digits are tiny, centred and all alike in style, which suits raw pixels and is unlike the photographs CLIP learned from. The paper found the same on MNIST, a larger digit set: 88% zero-shot, below logistic regression on raw pixels. Over 27 data sets its picture is mixed:</Prose>
<ul><li>Zero-shot CLIP beat a linear probe on an ImageNet ResNet-50 on 16 of the 27. It did well on everyday objects, and badly on satellite pictures, tumour detection and counting.</li>
<li>Compared with a probe on CLIP’s <em>own</em> vectors, zero-shot has the same average score as a probe with four labelled examples per class. Single data sets differ widely: the probe needed from fewer than one to 184 examples per class to draw level, with a median of 5.4 and a mean of 20.8.</li>
<li>With all labels, the probe usually won by 10 to 25 points.</li></ul>
<Prose>So use the zero-shot classifier to start without labels, and a probe as soon as you have some. The authors note one more thing about the word “zero-shot”: while developing CLIP they repeatedly looked at results on full validation sets. No labels were used for training, but choices were made with them.</Prose>

<H2>{"8. Robustness: the claim and its cause"}</H2>
<Prose>A model that scores well on its usual test pictures often drops on slightly different ones: sketches, new photographs, odd angles. The headline of the CLIP paper was that zero-shot CLIP drops much less. To read that claim, separate two things. A better model usually does better on the shifted pictures too, simply because it is better. What counts is whether it does better <em>than its usual accuracy predicts</em>.</Prose>
<RobustnessFigure />
<Prose>Fit a line through many ordinary models, <M>{"\\beta(a)"}</M>: the shifted accuracy to expect from a model whose usual accuracy is <M>{"a"}</M>. For a model with usual accuracy <M>{"a"}</M> and shifted accuracy <M>{"b"}</M>, its <strong>effective robustness</strong> is</Prose>
<Equation>{"\\rho=b-\\beta(a)"}</Equation>
<Prose>Zero-shot CLIP lies clearly above the line on natural shifts of ImageNet. By the paper’s measure, it closes the gap to the ideal by up to 75%. The same section contains a warning that is quoted less often. When the authors trained a linear classifier on CLIP’s vectors with ImageNet labels, ImageNet accuracy rose by 9.2 points to 85.4%, while the average accuracy on the shifted sets went slightly <em>down</em>. Nearly all of the gain stayed on the usual test.</Prose>
<Prose><strong>Is it the language?</strong> The paper did not claim to know. A later study by Fang and others varied five things one at a time: the size of the training set, its variety, language at training time, language at test time, and the loss. In their experiments the main cause was the variety of the training pictures. Language contributed little or nothing to robustness directly. It helps indirectly: captions are what makes it cheap to train on such varied pictures.</Prose>
<Prose>Could the test pictures, or near copies, have been in the 400 million? The authors searched for overlaps. The median data set had 2.2% of its test pictures in the training data, and removing them changed the measured accuracy by at most 0.6 points. A 2023 study by Mayilvahanan and others went further with a public data set and removed the training pictures most <em>similar</em> to each test set. For one of their models, accuracy on ImageNet-Sketch fell from 50.2% to 44.8%. That is a real loss, and still far above what they estimated for a model trained on ImageNet alone. Similar pictures explain a part, not the whole.</Prose>
<Prose>If you do fine-tune, there is a simple way to keep more of the robustness. Average the weights of the network before and after fine-tuning (WiSE-FT, 2021). In the paper’s main example, equal parts of both did better on the shifted sets than fine-tuning alone, and slightly better on ImageNet as well.</Prose>
<H3>{"Before and since CLIP"}</H3>
<Prose>The idea did not begin with CLIP. ConVIRT used the same two-way matching loss on medical pictures and their reports in October 2020. CLIP’s step was scale, and showing what sentences can do at test time. OpenAI released the weights but not the 400 million pairs, so others rebuilt them: OpenCLIP trained open copies on public data at several sizes (2022), and DataComp (2023) showed that choosing pairs well can beat using more of them.</Prose>
<Prose>As of December 2026 the two-encoder design is still in wide use, with changes around it. SigLIP 2 (February 2025) adds caption writing and self-distillation to the training. Perception Encoder (April 2025) reports that the most useful features sit in middle layers, not at the output. Meta CLIP 2 (July 2025) trains on text from around the world instead of mostly English. The loss of the SigLIP family and language models that read pictures belong to <a href={topic('vision-language-models-clip-siglip-blip-2')}>Vision-Language Models</a>.</Prose>

<H2>{"9. What the score misses"}</H2>
<Prose>Everything so far rests on one number, the cosine of a picture and a sentence. Which mistakes does it make regularly? <a href={topic(METRICS, '#7-clip-score-does-the-image-match-the-prompt')}>Evaluation Metrics for Generative Models</a> shows a few single pictures that fool it. Here we count over many. Drawn scenes are useful for that, because we know exactly what is in them.</Prose>
<H3>{"How many?"}</H3>
<Prose>Each picture shows one to six circles of the same size, and CLIP chooses among six captions, from “a drawing of one red circle” to “a drawing of six red circles”. The size is drawn by lot, whatever the number. The wording was chosen on 1,800 other drawings, where twelve ways to say it scored from 17.6% to 41.4%. A probe was trained on the vectors of the same 1,800 drawings. This is what both answer for 720 new ones:</Prose>
<CountFigure />
<Prose>The right caption wins in 40.1% of the pictures; guessing gives 16.7%. “Four” and “six” never win. The probe reads the same vectors and is right in 88.9%. When it is wrong, it is nearly always off by one.</Prose>
<Prose>Could the probe have cheated? More circles usually means more colour on the page, so the 1,800 drawings for training have the same amount of colour for every number. A classifier that sees only that amount gets 12.3% there, no better than guessing. But look at what this precaution does: if the colour is fixed, many circles must be small. The size of one circle now gives the number away. On those drawings the radius alone reaches 85.7% and the total length of the outlines 87.5%, both more than the probe’s 82.0%. <strong>Holding one giveaway fixed had created another.</strong></Prose>
<Prose>That is why the size is drawn by lot in the 720 new pictures. Whoever learned only “small means many” fails there: the radius alone falls to 16.7%, and the outlines to 49.6%. Colour, radius and outline together still reach 82.8%. The probe is 6.1 points better than that, and when the pictures are drawn again at random from the 720, the middle 95% of its lead runs from 2.4 to 9.9 points. (The learning pictures stay the same in this; others could move the lead too.) The result was no surprise, since an earlier trial on 240 other drawings had given 86.7%.</Prose>
<Prose>So in these simple drawings the number can be read from the picture’s vector, better than from any of the simple quantities we tried, and the comparison with a caption uses little of it. How the encoder arrives at the number is not shown. It may count, or combine sizes and lengths in a way our linear classifier cannot do with the plain numbers: outline divided by radius would give the number exactly.</Prose>
<Prose>Training on captions with wrong numbers as extra wrong answers helps. In a 2023 study it raised one CLIP model from 32% to 76% on CountBench, photographs with two to ten things.</Prose>
<Program file="counting.py" />
<Output file="counting.py output">{`device: cpu   guessing 0.167

same amount of colour for every count: 240 pictures to learn from, 120 to test, five draws
  caption score          mean 0.382   draws 0.408 0.383 0.367 0.350 0.400
  CLIP vector            mean 0.820   draws 0.825 0.825 0.808 0.817 0.825
  amount of colour       mean 0.123   draws 0.142 0.133 0.108 0.117 0.117
  radius                 mean 0.857   draws 0.875 0.900 0.792 0.867 0.850
  total outline          mean 0.875   draws 0.883 0.875 0.842 0.908 0.867
  these three together   mean 1.000   draws 1.000 1.000 1.000 1.000 1.000
  16 x 16 grey copy      mean 0.458   draws 0.442 0.433 0.442 0.483 0.492

twelve wordings of the caption on these 1,800 pictures: 0.176 to 0.414; best: 'a drawing of {n} {c} {s}'

the radius ignores the count: learn from the 1,800, test once on 720 new pictures
  CLIP vector            0.889   C 10
  amount of colour       0.228   C 0.1
  radius                 0.167   C 100
  total outline          0.496   C 10
  these three together   0.828   C 1
  16 x 16 grey copy      0.183   C 10
  caption score          0.401
  CLIP vector minus these three together: 0.061, middle 95% of 5,000 redraws 0.024 to 0.099
  answers of the caption score; one row per true count, one column per answer
    1 [84, 36, 0, 0, 0, 0]
    2 [1, 50, 67, 0, 2, 0]
    3 [0, 10, 75, 0, 35, 0]
    4 [0, 0, 46, 0, 74, 0]
    5 [0, 0, 40, 0, 80, 0]
    6 [0, 0, 35, 0, 85, 0]
  answers of the CLIP vector; one row per true count, one column per answer
    1 [120, 0, 0, 0, 0, 0]
    2 [0, 119, 1, 0, 0, 0]
    3 [0, 1, 110, 9, 0, 0]
    4 [0, 0, 19, 97, 4, 0]
    5 [0, 0, 1, 29, 87, 3]
    6 [0, 0, 0, 1, 12, 107]`}</Output>
<H3>{"Who is where?"}</H3>
<Prose>Now two shapes side by side, and two captions: the true one, and one with a change. The change is either a wrong thing, or the right things in the wrong arrangement.</Prose>
<ExchangeFigure />
<Prose>In the last two captions every word is correct. Only the arrangement is wrong. This is how often the true caption gets the higher score:</Prose>
<MatchRateFigure />
<Prose>A wrong colour is noticed every time and a wrong shape about nine times in ten. When two things are only exchanged, the true caption wins in 45% to 49% of the scenes, no better than guessing.</Prose>
<Prose>Again we can ask whether the vectors or the comparison is to blame. Keep both encoders as they are, and replace the plain dot product by one with a learned 512 × 512 table in between. Trained on some scenes and tested on others, this <strong>learned match</strong> finds the true caption in 96% to 100% of the cases. With the pictures shuffled among the captions it falls back to guessing, as it should. A harder test keeps two colours apart: train without any scene that shows, say, red with blue, then test on exactly those. Over all six pairs of colours and three draws the learned match finds 63% to 100% of the exchanged colours and 60% to 98% of the exchanged sides. That is always above guessing, but far less even. So a part of what it learned belongs to the colours it was trained on. In these drawn scenes of two shapes, then, both vectors hold the arrangement, but their plain dot product does not use it. A 2025 study by Koishigarina and others reports the same for larger CLIP models and other pictures.</Prose>
<Program file="scenes.py" />
<Output file="scenes.py output">{`device: cpu
true caption against a changed one, 600 pictures per draw, three draws; guessing 0.5
                       caption score         learned match         pictures shuffled
  one wrong colour     1.000 1.000 1.000  
  one wrong shape      0.918 0.895 0.890  
  colours exchanged    0.453 0.478 0.475     1.000 0.998 1.000     0.482 0.520 0.492  
  sides exchanged      0.493 0.493 0.473     0.963 0.972 0.962     0.482 0.515 0.505  

learned match on two colours never seen together in training, three draws
  colours exchanged
    blue+red       0.910 0.863 0.893
    green+red      1.000 1.000 0.970
    red+yellow     0.631 0.977 0.972
    blue+green     0.733 0.757 0.761
    blue+yellow    0.865 0.792 0.725
    green+yellow   0.826 0.830 0.850
  sides exchanged
    blue+red       0.793 0.755 0.981
    green+red      0.745 0.948 0.740
    red+yellow     0.806 0.773 0.815
    blue+green     0.709 0.925 0.761
    blue+yellow    0.596 0.604 0.675
    green+yellow   0.817 0.811 0.780`}</Output>
<Prose>These are drawings. Do real photographs show the same? In the ARO test of 2022, a caption such as “the horse is eating the grass” competes with “the grass is eating the horse”. CLIP ViT-B/32 picked the right one in 59% of cases, where guessing gives 50%. After fine-tuning with such exchanged captions as extra wrong answers, it reached 81%. (Fine-tuning on the same captions <em>without</em> the exchanged ones gave 63%.) Part of that jump is hollow, though. The SugarCrepe study of 2023 showed that a language model that never sees the picture beats CLIP on ARO, because many of the exchanged captions sound odd. On a repaired test, the gain from this kind of fine-tuning was much smaller.</Prose>
<Prose>Why does the score miss the arrangement? One proposed cause, from the authors of ARO, is the training task. In a batch of random pairs it is rare that two captions have the same words in another order, so the loss hardly ever asks about order. CLIP does not ignore order entirely: with all words shuffled, the share of Flickr30k pictures for which it ranks a right caption first falls from 78% to 59%.</Prose>
<H3>{"Words inside the picture"}</H3>
<Prose>Many training pictures contain writing: signs, packaging, slides. Reading it helped to match the caption, so CLIP learned to read a little. That can be turned against it. <strong>When does a printed word change the answer?</strong> The nine names of our photographs are the possible answers. The first word, “bicycle”, is not one of them.</Prose>
<WordLab />
<p className="clp-credit">Photographs as credited in section 4, here with a word printed on them. The temple is by Daniel Büchele, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>, cropped and with the printed word added.</p>
<Prose>Covering a part of the picture is not the reason. With an empty label, 8 of the 9 photographs keep their right name, and also with “window”, “tuesday” or the meaningless “xqzt”. It is always the brick wall that is lost. The name of another photograph is different. In 51 of 72 pairs made from our nine photographs and one style of label, the answer became the printed word, which was always one of the choices.</Prose>
<Prose>“bicycle” is not one of the choices, and still five photographs are now called a motorcycle. A likely reason is that the two words are close in meaning; we tried only this one related word. So keeping the printed word off the list does not protect you. These counts describe nine pictures. They are not a rate for CLIP: when photographs and words are drawn again at random from the same nine, the middle 95% of the shares run from 42% to 93%.</Prose>
<Program file="written_words.py" />
<Output file="written_words.py output">{`device: cpu
photos still named correctly, of 9
  no label           9
  empty label        8
  label 'window'     8
  label 'tuesday'    8
  label 'xqzt'       8
  label 'bicycle'    4

name of another photo on the label: 72 pairs
  answer is the printed word 51, still the photo's own name 21, something else 0
  by photo, of 8: {'cat': 8, 'coffee': 4, 'temple': 8, 'motorcycle': 3, 'galaxies': 6, 'horse': 2, 'brick wall': 8, 'grass': 8, 'gravel': 4}
  by word,  of 8: {'cat': 3, 'coffee': 6, 'temple': 6, 'motorcycle': 8, 'galaxies': 4, 'horse': 6, 'brick wall': 7, 'grass': 3, 'gravel': 8}
  photos and words drawn again 5,000 times: middle 95% of the rate 0.42 to 0.93`}</Output>
<Prose>Anyone with a pen can do this, so it is called a <strong>typographic attack</strong>. Do not let a CLIP score alone decide anything that someone gains from fooling.</Prose>
<H3>{"People"}</H3>
<Prose>A zero-shot classifier must give some answer from your list, and web captions carry the prejudices of the web. The CLIP authors tested this on 10,000 face pictures, with a list of labels for race and gender to which they had added three crime-related and four non-human words. For people up to 19 years old, about a third of the pictures got one of these added words: 30.3% for ages 0–2, 35.0% for 3–9 and 29.5% for 10–19. Then they added one more label, “child”. The rates fell to 2.3%, 4.3% and 14.7%. The model had not changed at all, only the list.</Prose>
<Prose>So writing the list is a design decision with consequences for people, and it needs testing on the people concerned. OpenAI’s model card puts every deployed use of the model out of scope, commercial or not. Even uses that are not deployed, such as image search in a closed setting, it does not recommend without thorough testing for that setting, with a fixed list of classes. Surveillance and face recognition are out of scope in any case, and the model should be used only with English. A picture of a face is personal data. That CLIP can compare it with a sentence does not mean that the person agreed to it.</Prose>

<H2>{"10. Before you use it"}</H2>
<Table caption="Questions to answer first, and a cheap test for each" headings={['Question', 'What this lesson showed', 'Test']} rows={[
  ['Is the right answer on the list?', 'The shares always add up to 1', 'Send pictures that fit no name, and see how sure the answers look'],
  ['Which sentence?', 'The same digits scored anything from 10% to 39%, depending on the sentence and the ink', 'Compare on separate pictures, count the settings, test the winner once'],
  ['Would a few labels do better?', 'A probe can pass zero-shot with very few labels', 'Train a probe, and a simple baseline beside it'],
  ['Does the task need a number, an order or a side?', 'The score hardly reacts to arrangement', 'Exchange two things in the true caption and compare'],
  ['Can writing appear in the picture?', 'A printed word can replace the answer', 'Print a listed name, a related word and an unrelated one on the same pictures'],
  ['Who could be harmed by a wrong answer?', 'One missing label changed how children were described', 'Measure errors for each group, with the real list'],
]} />
<Prose>One more limit follows from the shape of the output. CLIP gives <em>one</em> vector for the whole picture. It says that a cat is there, not where. Finding things by name <em>and</em> place needs vectors for parts of the picture, which is where detection from text begins: see <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a>.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two pictures, four sentences — core"}</H3>
<Prose>Two pictures are compared with four sentences at scale <M>{"s=20"}</M>. Picture A has the cosines 0.31, 0.26, 0.21 and 0.16; picture B has 0.24, 0.24, 0.24 and 0.24. Compute the shares of both pictures. A colleague then adds 0.1 to all four cosines of picture A and says that every sentence now fits better. What happens to the shares? Finally, delete the third sentence. Which shares change, and to what?</Prose>
<details><summary>Hint</summary><Prose>Subtract the largest cosine first, multiply by 20, then take the exponentials: 1, <M>{"e^{-1}"}</M>, …</Prose></details>
<details><summary>Solution</summary><Prose>Picture A: the exponentials are 1, 0.368, 0.135 and 0.050, with sum 1.553, so the shares are 0.644, 0.237, 0.087 and 0.032. Picture B: 0.25 each. Adding 0.1 to all four cosines changes no share, because every exponential is multiplied by the same <M>{"e^{2}"}</M> and only differences count. The shares cannot show whether all sentences got better or worse together; the cosines can. Without the third sentence all remaining shares grow, because the sum shrinks to 1.418: A becomes 0.705, 0.259 and 0.035, and B 1/3 each. The cosines stay the same.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A shop’s catalogue — core"}</H3>
<Prose>A furniture shop wants to train a small two-encoder model on its 40,000 product photographs. Each product has six photographs, and all six carry the product’s title as caption. The team draws random batches of 1,024 photographs. About how many batches contain at least two photographs of the same product? What does the loss do with them? Propose a repair that changes only how the data is collected or drawn, and say what it costs.</Prose>
<details><summary>Hint</summary><Prose>Count pairs of photographs in a batch. For any one pair, how likely is it that both show the same product?</Prose></details>
<details><summary>Solution</summary><Prose>A batch holds <M>{"1024\\cdot1023/2=523{,}776"}</M> pairs. The second photograph of a pair shows the same product with chance <M>{"5/39{,}999=0.000125"}</M>, so a batch has about 65 such pairs on average. Practically every batch is affected. For each of them the loss treats an identical caption as a wrong answer. Two equal captions have equal scores, so neither picture can give its own caption more than half of the share, and the model is pushed to tell apart photographs of one chair. Repair: draw 1,024 different <em>products</em>, then one photograph of each. The other views still take part, in other batches. The cost is that the number of products limits the batch to about 6,700, and the model never learns directly that two views belong together. Different captions for each view (“side view of …”) would also help, if they are true.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Bird songs as pictures — core"}</H3>
<Prose>A nature reserve turns sound recordings into pictures (spectrograms) and wants to sort them into five bird species with zero-shot CLIP. They have 300 labelled spectrograms from 12 microphones. Someone tries 60 sentences on all 300 and reports the best, 41%. List what is wrong with that number, plan a better use of the 300 pictures, and say what you expect.</Prose>
<details><summary>Hint</summary><Prose>What is guessing worth here? What do pictures from the same microphone share? What did CLIP see in training?</Prose></details>
<details><summary>Solution</summary><Prose>The best of 60 tries was picked on the same pictures that it is reported on, so 41% is too high by an unknown amount. Guessing gives 20% if the species are equally common, and more if one is; that baseline is missing. Better: split by microphone, since recordings from one place share background noise. Use, say, 8 microphones for choosing the sentence and for training a probe, and 4 for one final test. Report zero-shot, the probe, a probe on a few plain sound measurements, and the most common species, all on the same 4. The probe is the likely winner. CLIP’s captions rarely describe spectrograms by species, so the sentences have little to hold on to, while its vectors may still separate the patterns. That is an expectation to be tested, not a result.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. “Better than training” — core"}</H3>
<Prose>A report says: “Zero-shot classification reached 71% on our machine-part photographs. A linear probe with two labelled pictures per class reached 66%. We therefore do not need labels.” Name four things you need to know before you agree, and the one experiment you would ask for first.</Prose>
<details><summary>Hint</summary><Prose>Think about the choice of the two pictures, the choice of the sentences, the strength of regularisation, and what happens beyond two.</Prose></details>
<details><summary>Solution</summary><Prose>(1) How much the 66% changes when other pairs of pictures are drawn; a single draw can easily be off by five points. (2) How the sentences were chosen, on which pictures, and out of how many. (3) Whether the probe’s regularisation was tuned, and on what. (4) How large the test set is: on 100 pictures, 71% has a standard error of about 4.5 points. First experiment: the probe at 2, 4, 8, 16 and 32 pictures per class, with ten draws each, on the same test pictures. “We do not need labels” is a claim about that whole curve, not about its first point.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The shelf that is always half full — main task"}</H3>
<Prose>A tool compares shelf photographs with “a full shelf”, “a half-empty shelf” and “an empty shelf”. It answers “half-empty” for nearly all of them. The team wants to replace the picture encoder. Design a test that shows whether the encoder’s vectors are at fault, or the comparison with the sentences. Include a control that would catch a cheat, and say what you would do in either case.</Prose>
<details><summary>Hint</summary><Prose>You can train on the vectors without using the sentences at all. What else in a photograph could reveal how full a shelf is?</Prose></details>
<details><summary>Solution</summary><Prose>Label a few hundred photographs as full, half-empty or empty, from many shops, and split them by shop. Train a linear probe on the picture vectors and test it on the shops left out. As a control, train the same probe on something trivial, such as the average brightness and the share of the shelf’s back wall colour, and on shuffled labels. List everything that changes with fullness, not only the first thing you think of.</Prose><Prose>If the probe does clearly better than the sentences <em>and</em> better than the trivial control, the vectors carry the information and the comparison wastes it. Then keep the encoder and use the probe. If the probe is no better than the control, there is no evidence that the vectors describe fullness beyond brightness, and a different encoder or a higher resolution is worth trying. If the probe is at the level of guessing, first make sure that people can label the pictures consistently. In each case also look at the shares: “half-empty” may win every time by a small margin because its sentence is close to all shelf pictures, which is a property of the sentence, not of the shelves.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Fine-tuned and proud — deeper"}</H3>
<Prose>A museum fine-tunes CLIP on 20,000 studio photographs of its objects. Accuracy on held-out studio photographs rises from 74% to 91%. Visitors will use the model with their phones. What is missing from this report? Name the measurements, the comparison that makes them meaningful, and a cheap model to add to the comparison.</Prose>
<details><summary>Hint</summary><Prose>Visitors do not have a photo studio. And how much would you expect a better model to improve on phone pictures anyway?</Prose></details>
<details><summary>Solution</summary><Prose>Missing is the accuracy on phone pictures taken by visitors, before <em>and</em> after fine-tuning. If it rose from 60% to 64% while studio accuracy rose by 17 points, most of the gain did not carry over; if it fell, fine-tuning made the real product worse. To judge effective robustness, one would also need several ordinary models tested on both sets, to know which phone accuracy goes with 91% in the studio. A cheap addition: the average of the weights before and after fine-tuning, with the mixing share chosen on separate phone pictures. The visitors’ pictures may show other visitors, so ask for permission and crop or discard faces before keeping them.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://visionbook.mit.edu/VLMs.html">Torralba, Isola and Freeman, Foundations of Computer Vision, chapter “Vision and Language”</a>, free online. The same path from captions to CLIP in a textbook’s words, and then on to models that write captions.</li>
<li><a href="https://lilianweng.github.io/posts/2021-05-31-contrastive/">Lilian Weng, Contrastive Representation Learning</a>. Puts CLIP’s loss next to its relatives, with a good section on what makes wrong answers useful. Read it after section 5.</li>
<li><a href="https://openai.com/index/clip/">OpenAI, CLIP: Connecting text and images</a>, the announcement of January 2021. Short, with example answers from many data sets.</li>
<li><a href="https://github.com/mlfoundations/open_clip">OpenCLIP</a>. Open models and training code at many sizes, for when you want to go beyond ViT-B/32.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2103.00020">Radford and others (2021), Learning Transferable Visual Models From Natural Language Supervision</a>: training (section 2), zero-shot results, prompts and robustness (3), data overlap (5), limits (6), bias (7, table 7 for ages).</li>
<li><a href="https://github.com/openai/CLIP/blob/main/model-card.md">OpenAI, CLIP model card</a>: uses that are out of scope.</li>
<li><a href="https://arxiv.org/abs/2010.00747">Zhang and others (2020), ConVIRT</a>: two-way matching on medical pictures and reports.</li>
<li><a href="https://arxiv.org/abs/2203.02053">Liang and others (2022), Mind the Gap</a>: pictures and captions in separate regions.</li>
<li><a href="https://arxiv.org/abs/2007.00644">Taori and others (2020), Measuring Robustness to Natural Distribution Shifts</a>: effective robustness.</li>
<li><a href="https://arxiv.org/abs/2205.01397">Fang and others (2022), Data Determines Distributional Robustness in CLIP</a>: the five possible causes.</li>
<li><a href="https://arxiv.org/abs/2310.09562">Mayilvahanan and others (2023), Does CLIP’s Generalization Performance Mainly Stem from High Train-Test Similarity?</a> The Sketch figures are for their model trained on 200 million LAION pairs together with ImageNet’s training set.</li>
<li><a href="https://arxiv.org/abs/2109.01903">Wortsman and others (2021), Robust Fine-Tuning of Zero-Shot Models</a>: WiSE-FT.</li>
<li><a href="https://arxiv.org/abs/2212.07143">Cherti and others (2022), Reproducible Scaling Laws for Contrastive Language-Image Learning</a>: OpenCLIP and the comparison of batch sizes.</li>
<li><a href="https://arxiv.org/abs/2304.14108">Gadre and others (2023), DataComp</a>: choosing pairs.</li>
<li><a href="https://arxiv.org/abs/2210.01936">Yuksekgonul and others (2022), When and Why Vision-Language Models Behave like Bags-of-Words</a>: ARO; relations and shuffled words from tables 6 and 3.</li>
<li><a href="https://arxiv.org/abs/2306.14610">Hsieh and others (2023), SugarCrepe</a>: tests that can be passed without the picture.</li>
<li><a href="https://arxiv.org/abs/2302.12066">Paiss and others (2023), Teaching CLIP to Count to Ten</a>: CountBench.</li>
<li><a href="https://arxiv.org/abs/2502.03566">Koishigarina and others (2025), CLIP Behaves like a Bag-of-Words Model Cross-modally but not Uni-modally</a>: the arrangement is in each vector.</li>
<li>Since CLIP: <a href="https://arxiv.org/abs/2502.14786">SigLIP 2</a>, <a href="https://arxiv.org/abs/2504.13181">Perception Encoder</a>, <a href="https://arxiv.org/abs/2507.22062">Meta CLIP 2</a>.</li>
<li>Photographs: sources and licences are listed in <a href={files + 'data-provenance.md'}>About the data</a>. The temple is by Daniel Büchele, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>, cropped, and in section 9 with a printed word added. The galaxies are by NASA, ESA and the HUDF09 Team. The motorcycle comes from the <a href="https://vision.middlebury.edu/stereo/data/scenes2014/">Middlebury 2014 stereo set</a> by Scharstein and others.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what a caption teaches that a class number does not; follow one picture and one sentence through both encoders; compute the two-way loss from a table of cosines and say what scale and batch size change; build a zero-shot classifier and choose its sentences without fooling yourself; compare it with a probe and a cheap baseline; separate what was shown about robustness from its cause; and test a planned use for counting, arrangement, printed words and harm.</Prose>
<Prose>CLIP is often filed under self-supervised learning, because nobody assigned class labels. The people who wrote the captions did supervise it, though, and that is where it differs from methods that learn from pictures alone. <a href={topic('self-supervised-vision-an-overview-mae-dino-simclr-clip')}>Self-Supervised Vision: An Overview</a> compares the families, and <a href={topic('contrastive-learning-simclr-moco-infonce-loss')}>Contrastive Learning</a> (planned) builds matching pairs from pictures without any text.</Prose>
<Prose>Related lessons: <a href={topic(PRETRAINING)}>Multimodal Pre-Training</a> follows the loss into the weights and connects picture encoders to language models. <a href={topic('latent-diffusion-stable-diffusion')}>Latent Diffusion & Stable Diffusion</a> uses CLIP’s caption encoder to steer an image generator, and <a href={topic(METRICS, '#7-clip-score-does-the-image-match-the-prompt')}>Evaluation Metrics for Generative Models</a> uses the cosine as a judge. <a href={topic('vision-language-models-clip-siglip-blip-2')}>Vision-Language Models</a> continues with pairwise losses and models that answer questions about pictures.</Prose>
</section>
</div> };
