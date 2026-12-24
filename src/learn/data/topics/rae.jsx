import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AlignFigure, HeadFigure, ReadingFigure, SamplesFigure, StagesFigure } from '../../components/lesson-labs/rae-reading-flow/RaFigures.jsx';
import { CompareLab, NeighbourLab, NoiseLab, PaperLab, WidthLab } from '../../components/lesson-labs/rae-reading-flow/RaLabs.jsx';
import { Table } from '../../components/lesson-labs/rae-reading-flow/RaShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/rae/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const gen = (id, hash = '') => lesson(id, 'generative-models', hash);
const ldm = (hash = '') => gen('latent-diffusion-stable-diffusion', hash);
const dit = (hash = '') => gen('dit-diffusion-transformers', hash);
const cfg = (hash = '') => gen('classifier-free-guidance-cfg', hash);
const flows = (hash = '') => gen('rectified-flow-flow-matching', hash);
const metrics = (hash = '') => gen('evaluation-metrics-for-generative-models-fid-is-clip-score', hash);
const vit = (hash = '') => lesson('vision-transformers-vit-deit-swin-dinov2', 'deep-learning-fundamentals', hash);

export const sections = [["1-what-a-reconstruction-latent-keeps-and-what-it-lacks","1. What a reconstruction latent keeps and what it lacks"],["2-encoders-that-learn-without-labels","2. Encoders that learn without labels"],["3-freeze-the-encoder-train-a-decoder","3. Freeze the encoder, train a decoder"],["4-more-numbers-survive-more-noise","4. More numbers survive more noise"],["5-a-network-narrower-than-its-tokens","5. A network narrower than its tokens"],["6-three-ways-around-a-narrow-network","6. Three ways around a narrow network"],["7-a-decoder-for-latents-that-are-not-quite-right","7. A decoder for latents that are not quite right"],["8-three-latents-one-kind-of-network","8. Three latents, one kind of network"],["9-what-the-paper-measured-and-under-which-conditions","9. What the paper measured, and under which conditions"],["10-repa-bring-the-features-to-the-network-instead","10. REPA: bring the features to the network instead"],["11-deeper-when-the-plain-vae-is-still-the-better-choice","11. Deeper: when the plain VAE is still the better choice"],["12-practice","12. Practice"],["further-learning","Further learning"],["technical-references","Technical references"],["readiness-and-next-study","Readiness and next study"]];

export default { title: 'Representation Autoencoders (RAE) for Diffusion Latents', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ra-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites={<>From <a href={ldm('#2-two-stages-compress-once-then-diffuse')}>Latent Diffusion</a>: an autoencoder first, diffusion in its latent second. From <a href={dit('#1-cut-the-noisy-grid-into-tokens')}>DiT (Diffusion Transformers)</a>: tokens, width, adaptive layer norm. From <a href={flows('#3-training-is-regression-on-pair-velocities')}>Rectified Flow &amp; Flow Matching</a>: predicting a velocity and sampling with Euler steps. From <a href={metrics('#3-fid-the-distance-between-two-gaussians')}>Evaluation Metrics for Generative Models</a>: what FID compares. Self-supervised encoders such as DINO and MAE are explained here as far as they are needed.</>}>Replace the autoencoder of latent diffusion with a frozen image-recognition encoder and a trained decoder; see why the much larger latent breaks an ordinary diffusion transformer; repair it with a shifted noise schedule, a wide head and a decoder that tolerates errors; and read the published results together with their conditions.</LessonIntro>
<Prose opening="exploration">The noise lab computes in your browser. Three more labs show results saved by the lesson’s programs, which train small encoders, decoders and diffusion transformers on 8 × 8 handwritten digits with a laptop CPU. They are stand-ins for DINOv2-sized networks, not copies of them. One lab plots values printed in the RAE paper. No published weights are run.</Prose>
<Prose opening="route">First pass: sections 1–7, section 9 and practice 1–4. Section 8 tests the ideas on digits and reports where they do not carry over. Sections 10–11 and practice 5–6 go deeper.</Prose>

<Prose>A latent diffusion model never draws pixels. It draws a small grid of numbers, a <strong>latent</strong>, and a decoder turns that grid into a picture. In <a href={ldm('#2-two-stages-compress-once-then-diffuse')}>Latent Diffusion</a> and in Stable Diffusion the latent comes from an autoencoder whose only task was to rebuild images. That choice was made for compression. Is it also a good space for a generator to work in?</Prose>
<Prose>There is another kind of image encoder. Networks such as DINOv2 are trained to recognise what an image shows, not to rebuild it, and their outputs are used for classification, segmentation and search. In October 2025 Boyang Zheng, Nanye Ma, Shengbang Tong and Saining Xie proposed to put such an encoder, frozen, in the place of the usual one, and to train only a decoder for it. They call the pair a <strong>representation autoencoder</strong>, or <strong>RAE</strong>.</Prose>
<Prose>Here are both kinds of first stage at the size of this lesson, working on the same handwritten digit. Compare the two middles.</Prose>
<StagesFigure />
<Prose>The left encoder squeezes the image’s 64 pixels into 16 numbers. The right one turns them into 256 numbers, four times <strong>more</strong> than there were pixels. The swap itself is simple. The rest of this lesson is about what the larger latent asks of the diffusion model, and what it gives back. Results on photographs are quoted from papers of 2025 and 2026. This is recent work, and parts of it may be corrected later.</Prose>
<H2>{"1. What a reconstruction latent keeps and what it lacks"}</H2>
<Prose>An encoder trained to rebuild its input keeps whatever lowers the pixel error: positions, edges, brightness. Nothing in its loss asks that two pictures of the same thing get similar latents. The autoencoder of Stable Diffusion is a <strong>variational autoencoder (VAE)</strong>, trained with a <a href={ldm('#3-stage-one-an-autoencoder-that-keeps-what-you-see')}>very weak pull towards a normal distribution</a>, and that pull asks for nothing of the kind either.</Prose>
<Prose>One test for this is a <strong>linear probe</strong>. Freeze the encoder, fit one linear classifier to its outputs, and see how often it names the class. A high score means that the class can be read off almost directly. On ImageNet’s 1,000 classes the RAE paper reports 8.0% for the VAE of Stable Diffusion and 84.5% for DINOv2-B, a mid-sized DINOv2.</Prose>
<Prose>The digits make the difference visible. The lesson compares three latents. All have 4 tokens, one for each quarter of the image, and all three encoders share the same small transformer body.</Prose>
<ul>
<li><strong>narrow</strong>: trained to rebuild the digit from 4 numbers per token, 16 per image. It plays the part of the VAE.</li>
<li><strong>wide</strong>: trained the same way, but with 64 numbers per token, 256 per image.</li>
<li><strong>features</strong>: trained without labels to recognise a digit after a small distortion (section 2), then frozen. Also 64 numbers per token.</li>
</ul>
<Prose>Features and wide have the same shape and the same encoder body, and differ in how the encoder was trained. (The two reconstruction encoders also end in one more linear map.) Narrow and wide are trained alike and differ in size. So a difference between narrow and features alone could come from either cause, and wide is there to tell them apart.</Prose>
<Prose>Step through a few test digits. In which space do the nearest training images most often show the same digit?</Prose>
<NeighbourLab />
<Prose>These eight are not typical. They are the first test digits for which at least one of the four spaces puts a different digit among the four nearest, which happens for 43 of the 271. Counted over all of them, a wrong neighbour appears for 38 digits in the narrow latent, 23 in the wide one, 21 in pixels and 6 in the features.</Prose>
<Prose><Id>{"encoders.py"}</Id> trains the encoders and one decoder for each, and measures them on images that no network was trained on.</Prose>
<Program file="encoders.py" />
<Output file="encoders-output.txt">{`latent     numbers    test    Frechet of     same digit    linear probe, test accuracy
           per image  RMSE    decoded held    nearby *     1 label       5 labels      all 1,257
pixels         64    0.0000      0.00         0.943      0.600 (0.059) 0.828 (0.032)   0.974
narrow         16    0.0731      0.07         0.915      0.604 (0.062) 0.809 (0.029)   0.930
wide          256    0.0045      0.00         0.945      0.617 (0.058) 0.839 (0.025)   0.978
features      256    0.0362      0.02         0.982      0.819 (0.060) 0.947 (0.013)   0.996
* share of the 10 nearest training latents that show the same digit as the test image
43 of 271 test digits have a different digit among their 4 nearest in some space; pixels 21, narrow 38, wide 23, features 6
saved stage-one.pt, latents.pt and encoders.json`}</Output>
<Prose>Read the column with five labels per digit first. A linear classifier on the features names 94.7% of the test digits, against 83.9% on the wide latent, 80.9% on the narrow one and 82.8% on raw pixels. The brackets give the spread over 20 draws of the labelled images. Features and wide have the same shape and the same encoder body, so what separates them here is how the encoder was trained. The difference between wide and narrow is about the size of the spread, and neither reconstruction latent is clearly better than plain pixels. Each encoder was trained once, so small gaps should not be read as a ranking.</Prose>
<Prose>Keep two limits in mind. These encoders are tiny stand-ins, trained on 1,257 images of 8 × 8 pixels; DINOv2 is hundreds of times larger and learned from a very large collection of photographs. And digits are easy: pixels alone allow 97% with all labels, so only the columns with few labels leave room to differ. The paper’s gap between 8% and 84.5% has no counterpart here.</Prose>
<H2>{"2. Encoders that learn without labels"}</H2>
<Prose>How can a network learn what an image shows if nobody tells it? By a task whose answer comes from the image itself. This is <strong>self-supervised learning</strong>. The paper tries three pretrained encoders, trained in three ways.</Prose>
<Prose><strong>DINOv2</strong> learns by agreement. Two different crops or distortions of one photograph go through two copies of the network, a student and a slowly following teacher, and the student must predict the teacher’s output. What survives a change of crop and colour is mostly what the image shows. A second loss asks the same for single patches that were hidden from the student, so each token learns to describe its own place. The <a href={vit('#6-dino-and-dinov2-learn-features-before-assigning-task-labels')}>vision transformer lesson</a> works through the student, the teacher and the tricks that stop them from agreeing on a constant.</Prose>
<Prose><strong>MAE</strong>, the <a href="https://arxiv.org/abs/2111.06377">masked autoencoder</a>, learns by filling in. It hides 75% of the patches, encodes only the visible quarter, and asks a small decoder for the missing pixels. To fill a gap that large, copying neighbouring pixels is not enough. Its target is still pixels, though, and that will show below.</Prose>
<Prose><strong>SigLIP2</strong> learns from captions: images and texts that belong together should get similar vectors. It is supervised by language rather than by the image alone.</Prose>
<Prose>The digits encoder uses the simplest form of agreement. Each image in a batch of 128 is distorted twice, by a small turn, stretch, slant, move, brightness change and noise. Among all 256 results, every one has to find its partner. No digit label is used. This is the contrastive relative of DINO’s loss, not DINO itself: it needs no teacher, because the other images in the batch already rule out a constant answer.</Prose>
<Prose>The choice of distortions is a choice of what to ignore. This encoder is told that a slightly turned 3 is the same 3, so it has a reason to drop the exact angle. For reading digits that helps. For rebuilding the image, the angle is needed.</Prose>
<FlowCheck prompt={<>You train the same way but add “mirror image” to the distortions. Which digits would you expect the features to confuse, and what would the decoder have trouble with?</>}><Prose>Mirrored digits must now get similar features, so shapes that are near mirror images of each other, such as some 2s and 5s, move closer together. The decoder can no longer tell which way round a shape was, unless the encoder kept that in spite of the training.</Prose></FlowCheck>
<H2>{"3. Freeze the encoder, train a decoder"}</H2>
<Prose>Stage one of an RAE has a single trained part. The encoder’s weights stay fixed, every image becomes a set of tokens, and a decoder learns to turn tokens back into pixels. In the paper the decoder is a vision transformer trained with the usual mix for image decoders: absolute pixel error, a perceptual loss and an adversarial loss, for 16 passes over ImageNet.</Prose>
<Prose>The sizes are worth working out. DINOv2 cuts its input into patches of 14 × 14 pixels, so the paper shrinks a 256 × 256 image to 224 × 224 and gets <M>{"16\\times16=256"}</M> tokens of 768 numbers:</Prose>
<Equation>{"256\\times768=196{,}608"}</Equation>
<Prose>That is exactly as many numbers as the image itself has, <M>{"256\\times256\\times3"}</M>, and 48 times as many as the SD-VAE latent’s <M>{"32\\times32\\times4=4096"}</M>. An RAE does not compress. What it changes is what the numbers mean.</Prose>
<Prose>It is still cheap to run a transformer on it. The cost of a <a href={dit('#2-patch-size-sets-the-token-count-and-the-cost')}>diffusion transformer</a> depends on the number of tokens and on the width of the network. A DiT that reads the VAE latent in 2 × 2 patches has 256 tokens too. The larger tokens only enlarge the first and last linear maps.</Prose>
<Prose>Two details matter for stage two. Each token is normalised by itself, with no learned scale, and the latents are then <a href={ldm('#4-rescale-the-latents-before-adding-noise')}>standardised</a> with statistics from the training set, so that noise of size 1 is a fair match for them. The digits’ features get the same treatment.</Prose>
<Prose>Can images be rebuilt from features that were never meant for it? The paper measures the FID between ImageNet’s validation images and their rebuilt versions, called <strong>rFID</strong>:</Prose>
<Table caption="Encoders in the RAE paper (its Table 1), 256 × 256 images" headings={['Encoder', 'Trained by', 'rFID', 'Linear probe']} rows={[['MAE-B', 'filling in pixels', '0.16', '68.0%'], ['DINOv2-B', 'agreement', '0.49', '84.5%'], ['SigLIP2-B', 'captions', '0.53', '79.1%'], ['SD-VAE', 'rebuilding', '0.62', '8.0%']]} />
<Prose>By this measure all three frozen encoders beat the VAE. But rFID compares two crowds of images, not each image with its own copy. A decoder that invents plausible fur in place of the real fur can score well. A follow-up paper with some of the same authors, <a href="https://arxiv.org/abs/2605.18324">RAEv2</a>, measures this with the peak signal-to-noise ratio, where higher is better. It reports 18.9 decibels for the first RAE and says plainly that this lags behind specialised VAEs. Adding up the outputs of the encoder’s last 23 layers, instead of using only the final one, raises it to 27.0. Section 11 shows what that costs in generation. On the digits the pixel error shows the same thing directly: the root-mean-square error is 0.0045 for the wide latent and 0.036 for the frozen features, eight times as much from a latent of the same size. The narrow latent does worse still, 0.073, because 16 numbers cannot hold everything.</Prose>
<Prose>Nor does good reconstruction make a good latent for generation. MAE has by far the best rFID in the table, and in the paper’s generation tests it came last of the three: FID 16.14 for the same diffusion model that reached 6.69 with SigLIP2 and 4.81 with DINOv2.</Prose>
<FlowCheck prompt={<>A colleague concludes from the table that DINOv2 features “contain more information about the image” than the VAE latent. Does an rFID of 0.49 against 0.62 show that?</>}><Prose>No. rFID says that the set of rebuilt images resembles the set of real ones. It does not check any image against its own copy, and the two decoders differ too: the RAE’s is a much newer and separately trained network. To compare what is kept, measure each image against itself.</Prose></FlowCheck>

<H2>{"4. More numbers survive more noise"}</H2>
<Prose>A diffusion model is trained by adding noise to a latent and asking for what was added. This lesson writes the noise level as the RAE paper does: <M>{"t=0"}</M> is a clean latent, <M>{"t=1"}</M> is pure noise, and in between</Prose>
<Equation>{"x_t=(1-t)\\,x+t\\,\\epsilon,\\qquad \\epsilon\\sim\\mathcal N(0,I)"}</Equation>
<Prose>The network sees <M>{"x_t"}</M> and <M>{"t"}</M> and predicts the <strong>velocity</strong> <M>{"\\epsilon-x"}</M>. This is the straight path of <a href={flows('#1-a-straight-line-from-noise-to-data')}>Rectified Flow</a> with time running the other way: there <M>{"t=0"}</M> is noise.</Prose>
<Prose>How much of the image is still readable at <M>{"t=0.8"}</M>? That depends on how many numbers the latent has. Take the simplest case: a latent that carries one bit, written as <M>{"+1"}</M> or <M>{"-1"}</M> into <strong>every one</strong> of its <M>{"m"}</M> numbers. Average the <M>{"m"}</M> noisy copies. The signal stays <M>{"1-t"}</M>, while the noise in the average shrinks to <M>{"t/\\sqrt m"}</M>. The chance of reading the bit correctly is</Prose>
<Equation>{"\\Phi\\!\\left(\\frac{(1-t)\\sqrt m}{t}\\right)"}</Equation>
<Prose>where <M>{"\\Phi"}</M> is the standard normal distribution function. At <M>{"t=0.8"}</M> and <M>{"m=16"}</M> the argument is <M>{"0.2\\times4/0.8=1"}</M> and the chance is 0.841. With <M>{"m=256"}</M> the argument is 4, and the bit is all but certain. The lab draws both curves. Before you switch the shift on, try to find the noise level at which 256 numbers are as hard to read as 16 numbers are at <M>{"t=0.8"}</M>.</Prose>
<NoiseLab />
<Prose>A noise level that destroys a small latent leaves a large one readable. If training picks <M>{"t"}</M> evenly between 0 and 1, a large latent spends few steps in the range where the image is really being decided, and many where it is almost given away. The remedy comes from <a href="https://arxiv.org/abs/2403.03206">Esser and colleagues</a>, who used it for larger image sizes: move every level towards noise,</Prose>
<Equation>{"t'=\\frac{\\alpha\\,t}{1+(\\alpha-1)\\,t},\\qquad \\alpha=\\sqrt{\\frac{m}{m_0}}"}</Equation>
<Prose>where <M>{"m_0"}</M> is the size of the latent for which the usual levels work. In the one-bit case this <strong>noise shift</strong> is exact. It turns <M>{"(1-t)/t"}</M> into <M>{"(1-t)/(\\alpha t)"}</M>, and the extra <M>{"\\sqrt{m/m_0}"}</M> cancels <M>{"\\alpha"}</M>: 256 numbers at the shifted level are read as well as 16 at the old one. The paper takes <M>{"m_0=4096"}</M>, as Esser and colleagues did, and <M>{"m=256\\times768"}</M>, so <M>{"\\alpha=\\sqrt{48}\\approx6.93"}</M>. The shift is used twice, for the levels drawn in training and for the steps of the sampler.</Prose>
<Prose>Real latents do not repeat one bit. Their numbers are related, but not copies, so <M>{"\\sqrt{m/m_0}"}</M> is a rule of thumb there. <Id>{"noise_and_width.py"}</Id> checks the one-bit case and then measures the lesson’s three latents: a reader that knows each digit’s average latent, and the spread around it, has to name the digit from a noisy latent.</Prose>
<Program file="noise_and_width.py" />
<Output file="noise-and-width-output.txt">{`chance of reading the bit correctly at noise level t
      t       0.50   0.70   0.80   0.90   0.95
m =    1     0.841  0.666  0.599  0.544  0.521
m =   16     1.000  0.957  0.841  0.672  0.583
m =  256     1.000  1.000  1.000  0.962  0.800

shift for 256 numbers against 16: alpha = sqrt(256 / 16) = 4
  t = 0.7 -> 0.9032:  16 numbers at t 0.9568   256 numbers at the shifted level 0.9568
  t = 0.8 -> 0.9412:  16 numbers at t 0.8413   256 numbers at the shifted level 0.8413
  t = 0.9 -> 0.9730:  16 numbers at t 0.6716   256 numbers at the shifted level 0.6716

share of the 540 held-out digits named correctly from their noisy latent (mean of 20 noise draws)
latent      numbers  t=0.50  t=0.60  t=0.70  t=0.80  t=0.90  t=0.95
narrow          16    0.611   0.453   0.317   0.217   0.147   0.122
wide           256    0.937   0.906   0.824   0.636   0.327   0.192
features       256    0.981   0.968   0.932   0.789   0.416   0.225

the 256-number latents at the shifted level (alpha = 4) against the 16-number latent at t
      t   shifted   narrow at t   wide, shifted   features, shifted
   0.30    0.632         0.837           0.890               0.961
   0.50    0.800         0.611           0.636               0.789
   0.70    0.903         0.317           0.318               0.403
saved noise-and-width.json`}</Output>
<ReadingFigure />
<Prose>Look at the 0.80 column. The reader names 21.7% of the digits from the narrow latent, 63.6% from the wide one and 78.9% from the features, although the noise level is the same. Narrow and wide do not differ in size alone, since the narrow latent has also lost detail, but the direction is the one the one-bit case predicts. The last table applies the shift. It brings the wide latent close to the narrow one from <M>{"t=0.5"}</M> on: 0.636 against 0.611, then 0.318 against 0.317. The features stay easier to read, 0.789 at the same shifted level, although wide and features have equally many numbers. So the count of numbers alone does not settle how readable a latent stays. What else decides it was not tested here.</Prose>
<Prose>Libraries offer the same shift. Hugging Face diffusers has it in its flow-matching scheduler, and <Id>{"shift_bridge.py"}</Id> compares that scheduler with this lesson’s formula. It also works out the sizes, shifts and width floors of the paper’s encoders, the last of which section 5 explains.</Prose>
<Program file="shift_bridge.py" />
<Output file="shift-bridge-output.txt">{`latents of a 256 x 256 image (the image itself has 256 x 256 x 3 = 196,608 numbers)
  SD-VAE     1024 x    4 =   4,096   shift against 4,096 numbers: sqrt(1) = 1.00
  DINOv2-S    256 x  384 =  98,304   shift against 4,096 numbers: sqrt(24) = 4.90
  DINOv2-B    256 x  768 = 196,608   shift against 4,096 numbers: sqrt(48) = 6.93
  DINOv2-L    256 x 1024 = 262,144   shift against 4,096 numbers: sqrt(64) = 8.00

floor of the loss for one image, 1 - width / n (0 when the width is at least n)
  width      n = 384   n = 768   n = 1024
  DiT-S    384   0.000     0.500     0.625  
  DiT-B    768   0.000     0.000     0.250  
  DiT-L   1024   0.000     0.000     0.000  
  DiT-XL  1152   0.000     0.000     0.000  

noise levels of 10 Euler steps, shift 4
  ours       1.000 0.973 0.941 0.903 0.857 0.800 0.727 0.632 0.500 0.308 0.000
  diffusers  1.000 0.973 0.941 0.903 0.857 0.800 0.727 0.632 0.500 0.308 0.000
  one step with velocity 1 moves x by -0.0270; ours -0.0270`}</Output>
<FlowCheck prompt={<>A model for the 16-number latent is trained with levels spread evenly. You switch to a latent with 64 numbers. Which <M>{"\\alpha"}</M> does the rule give, and where does <M>{"t=0.5"}</M> go?</>}><Prose><M>{"\\alpha=\\sqrt{64/16}=2"}</M>, and <M>{"t'=2\\times0.5/(1+0.5)=0.667"}</M>.</Prose></FlowCheck>
<H2>{"5. A network narrower than its tokens"}</H2>
<Prose>The second difficulty has nothing to do with noise levels. A transformer’s last layer is a linear map from its width <M>{"d"}</M> to the <M>{"n"}</M> numbers of a token. If <M>{"d<n"}</M>, its outputs cannot fill the space of tokens. They stay in one flat piece of it with at most <M>{"d"}</M> dimensions, whatever the blocks before it compute.</Prose>
<Prose>Does that matter? Pictures might need only a few directions. But the velocity <M>{"\\epsilon-x"}</M> contains the noise <M>{"\\epsilon"}</M>, and noise fills every direction equally. Take a token of two numbers, a single training image, and a last layer of width 1. The target spreads with variance 1 along both directions. The output can follow it along one line and must ignore the other. Half of the variance is lost, so the loss per number cannot fall below 0.5.</Prose>
<Prose>The paper’s Theorem 1 states the general case. Let <M>{"\\lambda_1\\ge\\lambda_2\\ge\\dots\\ge\\lambda_n"}</M> be the eigenvalues of the covariance of <M>{"\\epsilon-x"}</M>, that is, its variances along its principal directions. For a network of width <M>{"d<n"}</M> the squared error, summed over the token, obeys</Prose>
<Equation>{"\\text{loss}\\;\\ge\\;\\sum_{i=d+1}^{n}\\lambda_i"}</Equation>
<Prose>The best a narrow network can do is to cover the <M>{"d"}</M> widest directions. When <M>{"x"}</M> and <M>{"\\epsilon"}</M> are independent, every <M>{"\\lambda_i"}</M> is the variance of <M>{"x"}</M> in that direction plus 1, so no direction is ever free. For one training image and one token all <M>{"\\lambda_i=1"}</M>, and the floor per number is <M>{"(n-d)/n"}</M>. It is a floor, not a forecast: a network can end far above it.</Prose>
<Prose>The lab applies the theorem to all tokens of the digits. Start with the features and a width of 32. How much of the loss is out of reach? Then let the last layer predict the clean tokens instead of the velocity.</Prose>
<WidthLab />
<Prose>With the velocity as target the bars never fall below 1, and every direction you leave out costs at least that much. The clean tokens are different: a few directions hold most of their spread. At width 32 the features leave only 0.029 per number out of reach, against 0.529 for the velocity.</Prose>
<Prose>The paper tested its prediction by training on <strong>one</strong> image, which any network with enough freedom should memorise. With DINOv2-B’s 768 numbers per token, width 384 left a loss of 0.52, where the floor is 0.5; width 768 reached 0.024 and width 1,024 reached 0.0013. Going from 12 to 24 blocks at width 384 did not help. <Id>{"width_floor.py"}</Id> repeats this with one digit, 64 numbers per token and two seeds per network.</Prose>
<Program file="width_floor.py" />
<Output file="width-floor-output.txt">{`by hand: two numbers per token, one-image data, a last layer of width 1
  target eps - x has variance 1 in both directions; one direction can be matched, one cannot
  floor of the mean loss per number: (2 - 1) / 2 = 0.5

floor of the mean loss per number, from the eigenvalues of the target's covariance
latent (numbers per token)   target     width 4      8     16     32     48     64
narrow (4)                   velocity     0.000  0.000  0.000  0.000  0.000  0.000
narrow (4)                   clean        0.000  0.000  0.000  0.000  0.000  0.000
wide (64)                    velocity     1.407  1.083  0.753  0.500  0.250  0.000
wide (64)                    clean        0.470  0.208  0.003  0.000  0.000  0.000
features (64)                velocity     1.438  1.141  0.856  0.529  0.257  0.000
features (64)                clean        0.500  0.266  0.106  0.029  0.007  0.000

one digit's 4 tokens of 64 numbers, 1500 training steps, velocity loss per number
network                              floor   seed 1   seed 2
width 16, depth 2                    0.750   0.8267   0.8223
width 32, depth 2                    0.500   0.5969   0.5849
width 48, depth 2                    0.250   0.3356   0.3498
width 64, depth 2                    0.000   0.1626   0.1174
width 96, depth 2                    0.000   0.0684   0.0697
width 32, depth 6                    0.500   0.5872   0.5962
width 32, depth 2, head 96 x 1       0.000   0.0701   0.0708
width 32, depth 2, clean target          -   0.0292   0.0294
saved width-floor.json`}</Output>
<Prose>Every loss respects its floor, and at widths 16, 32 and 48 it ends 0.07 to 0.10 above it. Three times the depth at width 32 made no visible difference. From width 64 on there is no floor, yet the loss does not reach zero in 1,500 steps either. The last two rows belong to section 6.</Prose>
<FlowCheck prompt={<>DINOv2-L gives tokens of 1,024 numbers. The paper trained a network of width 768 on one image. What is the floor, and does the paper’s loss of 0.27 agree with it?</>}><Prose>The floor is <M>{"(1024-768)/1024=0.25"}</M>. A loss of 0.27 is just above it, as the theorem requires.</Prose></FlowCheck>
<H2>{"6. Three ways around a narrow network"}</H2>
<Prose><strong>Make the whole network wider.</strong> This is what the floor asks for, and it is expensive: a block’s <a href={dit('#2-patch-size-sets-the-token-count-and-the-cost')}>multiply-adds</a> grow with the square of the width. DiT-XL, with width 1,152, is wide enough for DINOv2-B’s 768.</Prose>
<Prose><strong>Make only the end wide.</strong> The floor concerns the last layer, and what the last layer reads. The paper keeps the body as it is and adds a second, very wide but shallow transformer behind it, an idea taken from the <a href="https://arxiv.org/abs/2504.05741">decoupled diffusion transformer</a> (DDT). The paper calls the combination DiT<sup>DH</sup>. Follow the two paths of the noisy tokens.</Prose>
<HeadFigure />
<Prose>One link is left out of the drawing: the noise level also reaches the head directly, beside the body’s output.</Prose>
<Prose>The body no longer has to carry the noise. It works out what the image should be, and passes that on as one condition per token. The head, two blocks of width 2,048, sees the noisy tokens themselves and is wide enough to handle every direction of the noise. The condition enters it the way a class enters a <a href={dit('#5-adaln-zero-every-block-starts-as-the-identity')}>DiT block</a>, through scales, shifts and gates.</Prose>
<Prose>Shape matters as much as size. In the paper a head with 2 blocks of width 2,048 clearly beat one with 6 blocks of width 1,152 at a similar cost, and 4 blocks of width 2,048 were no better than 2. The head is not a general improvement either: added to a model on the SD-VAE latent, whose tokens are narrow, it made the FID worse, 11.70 against 7.13.</Prose>
<Prose><strong>Change what is predicted.</strong> Sections 4 and 5 took the velocity as given. If the last layer predicts the clean tokens <M>{"x"}</M>, the noise is no longer in its target, and the network’s guess <M>{"\\hat x"}</M> can be turned into a velocity with <M>{"\\hat v=(x_t-\\hat x)/t"}</M>. This is not part of the RAE paper. <a href="https://arxiv.org/abs/2511.13720">Li and He</a> argued for it one month later, for transformers working directly on large pixel patches of 768 numbers: with a network of width 768, predicting the clean patch gave an FID of 8.62, predicting the velocity 96.53, both with guidance. The last row of the output above is a small version of the same idea.</Prose>
<Prose>In that output, a body of width 32 with a head of width 96 reaches 0.070 and 0.071, level with a network that is 96 wide throughout, for two thirds of the multiply-adds (0.72 against 1.08 million). The width-32 network that predicts clean tokens ends at 0.029, far below the floor of 0.5 for its width. What remains is about what the division costs: the program never divides by less than 0.05, and with that cap even a perfect guess of the clean tokens would score 0.034. This is an easy case, because the four clean tokens of one image span at most four directions. Section 8 tries both ideas on all digits.</Prose>
<FlowCheck prompt={<>Someone gives a width-384 model a wide head that reads only the body’s output, not the noisy tokens. Does this avoid the floor?</>}><Prose>No. The head can then depend on the noise only through 384 numbers per token, so the noise in the other directions stays unknown to it. The path from the noisy tokens straight into the head is what matters.</Prose></FlowCheck>

<H2>{"7. A decoder for latents that are not quite right"}</H2>
<Prose>The decoder of stage one was trained on real images’ latents. In use it gets latents that a diffusion model drew, and these are never exactly right. A VAE’s decoder is used to small errors, because a VAE adds a little noise to its latents during training. A frozen encoder gives one exact set of tokens per image, and the decoder has never seen anything in between.</Prose>
<Prose>The paper therefore trains the decoder on noisy tokens, <M>{"z+\\sigma\\epsilon"}</M>, and draws a new noise size for each example, <M>{"\\sigma\\sim|\\mathcal N(0,\\tau^2)|"}</M>. Most examples get little noise, some get more. With <M>{"\\tau=0.8"}</M> the FID of the drawn images fell from 4.81 to 4.28, while rFID rose from 0.49 to 0.57. The decoder gives up some detail on perfect latents and copes better with imperfect ones. Raising <M>{"\\tau"}</M> to 1.0 moved both numbers further in the same directions, to 4.20 and 0.60.</Prose>
<Prose>Do the digits agree? <Id>{"noisy_decoder.py"}</Id> trains decoders for the frozen features at four values of <M>{"\\tau"}</M> with two seeds each. Every decoder gets the same drawn latents, so only the decoder changes.</Prose>
<Program file="noisy_decoder.py" />
<Output file="noisy-decoder-output.txt">{`        held-out images decoded          540 drawn latents decoded, mean of 3 networks
tau  seed  RMSE    reader Frechet   reader Frechet   pixel Frechet   right digit
0.0   1    0.0361       0.03             1.13           0.378         0.994
0.0   2    0.0358       0.03             1.10           0.382         0.994
0.2   1    0.0573       0.06             1.08           0.392         1.000
0.2   2    0.0569       0.05             1.10           0.392         0.999
0.4   1    0.0695       0.09             1.10           0.389         1.000
0.4   2    0.0692       0.08             1.13           0.403         1.000
0.8   1    0.0811       0.13             1.13           0.405         1.000
0.8   2    0.0810       0.12             1.12           0.420         1.000
saved noisy-decoder.json`}</Output>
<Prose>Only in part. The price is easy to see: on real images’ latents the pixel error more than doubles, from 0.036 to 0.081. The gain is not. The reader distance of the drawn digits stays between 1.08 and 1.13 for every <M>{"\\tau"}</M>, and the pixel distance rises slightly, from about 0.38 to about 0.41. Only the share of right digits moves the right way, from 99.4% to 100%. The classifier reads these drawings more easily, but by neither distance are they closer to real digits. At this scale the noisy decoder does not repeat the paper’s improvement.</Prose>
<Prose>A later paper found a limit of the method at larger scale: when <a href="https://arxiv.org/abs/2601.16208">Scale-RAE</a> trained text-to-image models, the noisy decoder helped in the first 15,000 or so steps and made no difference by 120,000. The authors see it as a safeguard that matters while the diffusion model is still poor.</Prose>
<H2>{"8. Three latents, one kind of network"}</H2>
<Prose>Now the comparison the lesson has been preparing. A small diffusion transformer with 3 blocks draws latents for a requested digit, 50 Euler steps from noise, without guidance. The networks share everything but the entries named in their row: the latent, the width, the shift, a wide head, or the predicted target. Each latent also has its own decoder from section 3, trained the same way. The learning rate was chosen on validation images with a separate seed.</Prose>
<Program file="pick_rate.py" />
<Output file="pick-rate-output.txt">{`velocity loss on the 269 validation images after 1,000 steps (seed 100)
network                      1e-3     2e-3     4e-3
narrow, width 64, shift 1     0.8063   0.7880   0.7817
wide, width 64, shift 4       0.7044   0.6501   0.6172
features, width 64, shift 4   0.5730   0.5271   0.4983
features, width 32, shift 4   1.0353   0.9970   0.9719`}</Output>
<Prose>The largest rate tried, 0.004, was best in all four rows, so every network uses it. For the wide-head, clean-target and aligned networks, for the narrow latent at width 32, and for the runs without a shift on 256 numbers, it was taken over without a check. Larger rates were not tried, and a still better setting may exist for some networks.</Prose>
<Prose><Id>{"train_runs.py"}</Id> trains twelve networks with three seeds each, and <Id>{"stage_two.py"}</Id> scores 540 samples from each. It uses two <a href={metrics('#3-fid-the-distance-between-two-gaussians')}>Fréchet distances</a>. The <strong>reader</strong> distance uses the features of a small digit classifier, as FID uses Inception’s. That classifier was trained on the same 1,257 images as the encoders and the diffusion networks. The <strong>pixel</strong> distance uses the raw pixels. The two can disagree, and an encoder trained to recognise digits might be favoured by a score that is computed inside a digit recogniser. That is why both are shown.</Prose>
<Program file="stage_two.py" />
<Output file="stage-two-output.txt">{`held-out images encoded and decoded: no generation error, only the decoder's
  narrow     reader Frechet 0.07   pixel Frechet 0.032   right digit 0.963
  wide       reader Frechet 0.00   pixel Frechet 0.000   right digit 0.978
  features   reader Frechet 0.02   pixel Frechet 0.010   right digit 0.972

network                   mult-adds   reader Frechet      pixel Frechet         right digit         nearest
narrow-w64-s1              686,080   0.57 (0.56-0.58)   0.171 (0.168-0.174)   0.977 (0.974-0.980) 0.136 (0.134-0.137)
narrow-w32-s1              174,080   0.60 (0.59-0.61)   0.182 (0.181-0.183)   0.973 (0.969-0.978) 0.141 (0.140-0.143)
narrow-w64-s1-align        686,080   0.57 (0.55-0.58)   0.169 (0.166-0.171)   0.981 (0.978-0.983) 0.135 (0.133-0.137)
features-w64-s4            716,800   1.12 (1.11-1.13)   0.381 (0.372-0.389)   0.996 (0.994-0.996) 0.149 (0.148-0.151)
features-w64-s1            716,800   1.12 (1.08-1.14)   0.344 (0.336-0.359)   0.986 (0.985-0.987) 0.157 (0.155-0.158)
features-w32-s4            189,440   5.50 (5.45-5.56)   1.266 (1.250-1.277)   0.755 (0.743-0.769) 0.243 (0.243-0.244)
features-w32-s1            189,440   6.01 (5.89-6.16)   1.332 (1.312-1.356)   0.691 (0.681-0.706) 0.248 (0.247-0.249)
wide-w64-s4                716,800   0.86 (0.81-0.91)   0.292 (0.284-0.303)   0.967 (0.961-0.970) 0.162 (0.160-0.163)
wide-w64-s1                716,800   1.02 (0.99-1.06)   0.306 (0.298-0.318)   0.936 (0.930-0.941) 0.174 (0.172-0.175)
features-w32-s4-head       772,096   1.00 (0.93-1.06)   0.338 (0.323-0.354)   0.998 (0.996-0.998) 0.131 (0.130-0.133)
features-w64-s4-head     1,383,424   0.98 (0.96-1.00)   0.324 (0.316-0.331)   0.999 (0.998-1.000) 0.129 (0.128-0.130)
features-w32-s4-clean      189,440   1.79 (1.62-1.90)   0.631 (0.615-0.645)   0.995 (0.993-0.998) 0.138 (0.136-0.139)
saved stage-two.json`}</Output>
<SamplesFigure />
<Prose>Use the lab to take the questions one at a time: first which latent, then what the shift does, then width and head. For each, check whether the two distances agree.</Prose>
<CompareLab />
<Prose><strong>Which latent?</strong> The narrow one, on both distances and in every seed: a reader distance of 0.57 against 0.86 for wide and 1.12 for the features. The features win on one measure only: 99.6% of their digits are read as the digit asked for, against 97.7% and 96.7%. They even beat real held-out digits, of which about 98% are read correctly. So this classifier finds the samples clearer than real handwriting. They may also be less varied; variety was not measured separately.</Prose>
<Prose>Features also score worse than wide, which has equally many numbers. But each latent rests on <strong>one</strong> trained encoder and <strong>one</strong> trained decoder. The three seeds vary only the diffusion networks. So this is a ranking of these three encoders with their decoders, not of three kinds of latent: another encoder trained the same way might score differently.</Prose>
<Prose>Nor was the decoders’ share of the gaps separated. Decoding the real latents costs little, 0.00 to 0.07. A drawn latent is never exactly right, though, and a decoder may magnify its errors. <Id>{"decoder_test.py"}</Id> tries this with errors of a known size:</Prose>
<Program file="decoder_test.py" />
<Output file="decoder-test-output.txt">{`reader Frechet distance of held-out digits, decoded from latents with added noise
latent      noise 0.0             noise 0.1             noise 0.2             noise 0.3
narrow      0.07 (0.07-0.07)      0.10 (0.10-0.11)      0.24 (0.24-0.25)      0.57 (0.56-0.60)
wide        0.00 (0.00-0.00)      0.01 (0.01-0.01)      0.04 (0.04-0.04)      0.09 (0.09-0.09)
features    0.02 (0.02-0.02)      0.07 (0.07-0.07)      0.25 (0.24-0.27)      0.64 (0.62-0.66)`}</Output>
<Prose>With noise of size 0.3 on every number, the distance rises to 0.57 for narrow and 0.64 for the features, but only to 0.09 for wide. The three decoders react very differently. Random noise is not the error a diffusion network makes, and the size of that error was not measured. So part of the gaps may come from the decoders, and the test does not say how much.</Prose>
<Prose>Many conditions also differ from the paper’s, whose results follow in section 9: here 16 numbers already hold a digit well, the encoder has seen nothing but these digits, and training lasted 2,000 steps. Which of them matters was not tested.</Prose>
<Prose><strong>Does the shift help?</strong> For the wide latent yes, on the reader distance: 0.86 with it, 1.02 without, and no seeds overlap. On the pixel distance the seeds do overlap. For the features the reader distance did not move, more digits came out right (99.6% against 98.6%), and the pixel distance got <em>worse</em>, 0.381 against 0.344. The rule of section 4 is a starting point to be checked, not a setting that is always right.</Prose>
<Prose><strong>Does width matter?</strong> This is the clearest effect. With width 32 for tokens of 64 numbers, the reader distance rises from 1.12 to 5.50 and a quarter of the digits come out wrong. A narrower network is also a cheaper one, so compare the narrow latent: there the same cut from 64 to 32 costs almost nothing, 0.60 against 0.57. That fits section 5: its tokens have only 4 numbers, so width 32 leaves no floor.</Prose>
<Prose><strong>Do the repairs work?</strong> A wide head on the width-32 body brings the distance down to 1.00. That is below the width-64 network’s 1.12 in every seed and on both distances, for 8% more multiply-adds. Putting the head on the width-64 body as well costs nearly twice as much, and its seeds overlap with those of the smaller one. Predicting clean tokens costs nothing extra and brings 5.50 down to 1.79, better but not level with the wider networks.</Prose>
<Prose>Two files behind these runs are here for reading. The first holds the networks, the training loop and the sampler; the second lists the runs.</Prose>
<Program file="rae_core.py" />
<Program file="train_runs.py" />
<H2>{"9. What the paper measured, and under which conditions"}</H2>
<Prose>The paper’s experiments use ImageNet at 256 × 256 with DINOv2-B features unless it says otherwise, 80 epochs of training, 50 Euler steps and 50,000 samples per FID. First, the steps of this lesson, one after the other:</Prose>
<Table caption="FID without guidance after 80 epochs, DiT-XL unless stated" headings={['Model', 'FID']} rows={[['on the SD-VAE latent', '7.13'], ['the same transformer on the RAE latent', '23.08'], ['… with the noise shift', '4.81'], ['… and a decoder trained on noisy tokens', '4.28'], ['… and the wide head (839 million weights, not 676)', '2.16']]} />
<Prose>Swapping the latent and keeping the transformer made the result three times worse. With a network too narrow for the tokens it was worse still: DiT-S, of width 384, reached 215.76 on the RAE latent and 51.74 on the VAE’s.</Prose>
<Prose>Then the comparison with other work. The lab shows eight methods from the paper’s Table 8. Look at the plain VAE rows in both positions of the switch.</Prose>
<PaperLab />
<Prose>What can be concluded?</Prose>
<ul>
<li><strong>Speed of training.</strong> The wide-head RAE reached 3.71 after 20 epochs and 2.16 after 80. DiT and SiT, with 1,400 epochs, stand at 9.62 and 8.61. For the plain DiT-XL on the RAE latent, without the wide head, the authors state a training speed-up of 47 times against SiT-XL and 16 times against REPA-XL, which have the same size. That model reached 2.39 after 720 epochs.</li>
<li><strong>The gap shrinks with guidance.</strong> Guided, the published values run from 2.27 for DiT down to 1.13. The strongest rival, REPA-E, has 1.15. Guidance is also not the same in every row: the RAE’s 1.13 uses <em>autoguidance</em>, in which a small, briefly trained copy of the model replaces the <a href={cfg('#3-guidance-without-a-classifier')}>unconditional prediction</a>. The paper reports that ordinary guidance did not help the RAE unless it was limited to some of the noise levels.</li>
<li><strong>Sampling labels evenly helps.</strong> The paper draws exactly 50 images per class, which it finds lowers FID by about 0.1 against random labels, and it re-evaluated several rivals the same way. Not every row of its main table was changed: SiT’s 8.61 and 2.06 are the scores with random labels, and the paper’s appendix gives 8.54 and 1.95 with balanced ones. The guided lead of 1.13 over REPA-E’s 1.15 is smaller than this effect. With random labels the order turns round, 1.28 against 1.26.</li>
<li><strong>The networks differ.</strong> The wide-head model has 839 million weights, the others about 675 million. The row “RAE, DiT-XL” is closer in size, and it uses the smaller DINOv2-S.</li>
</ul>
<Prose>So the evidence supports a clear statement about training speed and unguided quality on ImageNet, and a weaker one about the best guided score. It does not separate “the features carry meaning” from every other property of these latents. The nearest control in the paper is diffusion on raw pixels, which have as many numbers but no such meaning. It did much worse, 30.56 with the wide head, yet pixels differ from features in more than meaning. And FID itself is computed inside <a href={metrics('#1-what-a-score-can-see')}>a network trained on ImageNet’s classes</a>.</Prose>
<FlowCheck prompt={<>A blog post writes: “RAE improves FID from 9.62 to 1.13.” What is wrong, and which two pairs of numbers could it have used?</>}><Prose>It compares an unguided score with a guided one. Without guidance the pair is 9.62 and 1.51; with guidance it is 2.27 and 1.13. Even then the models differ in epochs, size, head, guidance method and the way labels were drawn.</Prose></FlowCheck>
<H2>{"10. REPA: bring the features to the network instead"}</H2>
<Prose>A year before the RAE, <a href="https://arxiv.org/abs/2410.06940">REPA</a> used the same frozen encoders in another way. It started from an observation: a diffusion model trained on VAE latents slowly develops features of its own that resemble DINOv2’s, but they stay weaker. So it gave the model a hint.</Prose>
<AlignFigure />
<Prose>The latent stays the VAE’s. During training the output of an early block, the eighth of 28, goes through a small extra network and is compared with DINOv2’s tokens of the clean image. The loss gains a term</Prose>
<Equation>{"-\\,\\lambda\\;\\frac1N\\sum_{j=1}^{N}\\cos\\!\\big(y_j,\\;h_\\phi(b_j)\\big),\\qquad \\lambda=0.5"}</Equation>
<Prose>where <M>{"y_j"}</M> is the frozen encoder’s token at place <M>{"j"}</M>, <M>{"b_j"}</M> the block’s output there, and <M>{"h_\\phi"}</M> the small extra network. When sampling starts, both the encoder and <M>{"h_\\phi"}</M> are gone. With this one change SiT-XL reached an FID of 7.9 after 400,000 steps, where the plain model had reached 8.3 after 7 million.</Prose>
<Prose>REPA teaches the <em>network</em> to recognise. The RAE makes the <em>latent</em> recognisable and drops the extra loss. A third route changes the VAE: <a href="https://arxiv.org/abs/2501.01423">VA-VAE</a> trains the autoencoder itself to stay close to DINOv2’s features. In that paper more channels rebuilt images better and generated worse, from 8.28 at 16 channels to 17.24 at 64, and the alignment took the last value down to 11.98.</Prose>
<Prose>The digits allow a small test, since their narrow latent and the features have the same four places. The network “narrow, aligned” is the narrow one plus REPA’s loss on its second block. In section 8’s output the two cannot be told apart: 0.57 against 0.57 on the reader distance and 0.169 against 0.171 on pixels, with overlapping seeds. Only one weight and one block were tried. The published gain was in training speed on ImageNet, and this small network does not show it after 2,000 steps.</Prose>
<Prose>Leaving out the alignment loss does not mean that learned representations stopped mattering; in an RAE they moved into the latent. Nor must one choose. RAEv2 found that adding REPA’s loss on top of an RAE still helped, with all 27 encoders it tried.</Prose>
<H2>{"11. Deeper: when the plain VAE is still the better choice"}</H2>
<Prose>An RAE buys recognisable latents with a frozen encoder, larger tokens and a wider network. Often that is a poor trade.</Prose>
<Prose><strong>When the output must match the input.</strong> Editing, restoration and video compression need this face, this text and this logo back. In Scale-RAE’s tests a modern VAE, FLUX’s, had lower rFID than its two RAEs in every column: on images with text 0.64 against 1.37 and 1.62. The older SDXL VAE did worse than both RAEs, so “VAE” alone does not decide it.</Prose>
<Prose><strong>When the network must be small.</strong> Section 5’s floor makes a small network on wide tokens a bad start, and a wide head costs weights of its own. The paper’s DiT-S result is the warning.</Prose>
<Prose><strong>When the encoder does not know your images.</strong> DINOv2 learned from photographs. For audio spectrograms, medical scans or microscope images a frozen photograph encoder may drop what matters, while a VAE can be trained on the data itself. No paper cited here tested this; treat it as a question to answer on your own data before you commit.</Prose>
<Prose><strong>When everything around the latent already exists.</strong> Published VAE-based models come with controls, adapters and editing tools made for their latent. A new latent needs new ones.</Prose>
<Prose>Work on the first version’s weak points went fast. RAEv2 adds up the last layers of a DINOv3-L encoder rather than using only the final one, and here detail and generation pull apart. With 7 layers it reports a guided FID of 1.06 after 80 epochs, at 22.6 decibels. With 23 layers reconstruction reaches the 27.0 decibels of section 3, but FID is worse: 1.25 with guidance, and 3.02 against 1.65 without. <a href="https://arxiv.org/abs/2602.04873">FlatDINO</a> compresses DINOv2’s tokens to 48 times fewer numbers and reports a guided FID of 1.80 at about an eighth of the operations per call. Its authors call the work preliminary. Scale-RAE moved to text-to-image: there the shift remained essential, while the wide head helped much at 0.5 billion weights, the smallest of three sizes tried, and little at 2.4 billion and above.</Prose>
<Prose>Recent versions of Hugging Face diffusers contain an <Id>{"AutoencoderRAE"}</Id> class. The lines below follow its documentation and were <strong>not run</strong> for this lesson: the class arrived in version 0.37.0, this lesson used 0.35.2, and the published weights would have to be downloaded.</Prose>
<CodeBlock language="python" filename="published_rae.py">{`# Not run here: needs diffusers 0.37.0 or later and downloads weights.
import torch
from diffusers import AutoencoderRAE

rae = AutoencoderRAE.from_pretrained("nyu-visionx/RAE-dinov2-wReg-base-ViTXL-n08")
image = torch.rand(1, 3, 224, 224)            # values in [0, 1]
latent = rae.encode(image).latent             # (1, 768, 16, 16)
rebuilt = rae.decode(latent).sample           # (1, 3, 256, 256)`}</CodeBlock>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"12. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Sizes for another encoder — core"}</H3>
<Prose>SigLIP2 So400M gives 256 tokens of 1,152 numbers. How many numbers does the latent hold? Which shift does the paper’s rule give? What is the floor per number for one training image if the network’s last layer has width 1,024?</Prose>
<details><summary>Hint</summary><Prose>Use <M>{"m"}</M> = tokens × numbers per token, <M>{"m_0=4096"}</M>, and <M>{"(n-d)/n"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"m=256\\times1152=294{,}912"}</M>. Then <M>{"m/m_0=72"}</M> and <M>{"\\alpha=\\sqrt{72}\\approx8.49"}</M>. The floor is <M>{"(1152-1024)/1152\\approx0.111"}</M>. A network of width 1,152 or more, or a wide head, removes it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A floor by hand — core"}</H3>
<Prose>Tokens have <M>{"n=4"}</M> numbers, and the clean tokens vary with variances 3, 1, 0 and 0 along their principal directions. For last layers of width 2 and width 1, give the floor per number when the layer predicts (a) the velocity, (b) the clean tokens.</Prose>
<details><summary>Hint</summary><Prose>For the velocity, add 1 to every variance. Then sum the ones that are left over and divide by 4.</Prose></details>
<details><summary>Solution</summary><Prose>The velocity has variances 4, 2, 1, 1. Width 2: <M>{"(1+1)/4=0.5"}</M>. Width 1: <M>{"(2+1+1)/4=1"}</M>. The clean tokens have 3, 1, 0, 0. Width 2: 0. Width 1: <M>{"1/4=0.25"}</M>. Predicting clean tokens is safe as soon as the width covers the directions the data really uses. Even then 0 is only a floor, and the network still has to learn the prediction.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Find the closest control — core"}</H3>
<Prose>A slide says: “After the same 80 epochs, RAE scores 2.16 and REPA 7.90. The latent is the only change, and it makes images nearly four times better.” Both scores are without guidance. What is wrong with each half of the second sentence? Which number in section 9 makes a closer comparison with REPA’s 7.90, and what still differs then?</Prose>
<details><summary>Hint</summary><Prose>Look up which model scored 2.16, its number of weights, and the steps of section 9’s first table. Ask also whether the way labels were drawn could explain the gap.</Prose></details>
<details><summary>Solution</summary><Prose>The 2.16 belongs to the wide-head model with 839 million weights; REPA has about 675 million and no such head. So the latent is not the only change. And FID is a distance between two sets of images: a value 3.7 times smaller does not mean images 3.7 times better. The closer control is the plain DiT-XL on the RAE latent, 4.28 after 80 epochs with 676 million weights. Several things still differ: the latent itself, the noise shift, the decoder with its training on noisy tokens, and REPA’s extra loss. The way labels were drawn for the 7.90 is not stated in this lesson. It moves FID by about 0.1, far less than the gap of 3.62, so it could not explain it. A supported sentence: “On ImageNet 256 × 256, after 80 epochs and without guidance, a DiT-XL on DINOv2-B latents, with shifted noise and a noise-trained decoder, scored 4.28; REPA at the same size on SD-VAE latents scored 7.90.” It names the differences and leaves the cause open.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. What a shift does to the sampler — core"}</H3>
<Prose>A sampler takes 4 Euler steps at the levels 1, 0.75, 0.5, 0.25 and 0. Apply the shift with <M>{"\\alpha=3"}</M>. How long is each step now? Where has the sampler become coarser, and what might you do about it?</Prose>
<details><summary>Hint</summary><Prose>Compute <M>{"t'=3t/(1+2t)"}</M> for each level, then take differences.</Prose></details>
<details><summary>Solution</summary><Prose>The levels become 1, 0.9, 0.75, 0.5 and 0, with steps of 0.1, 0.15, 0.25 and 0.5. The sampler now looks closely at high noise and covers the whole lower half in one step. More steps in total are the simple remedy: with 50 steps and the same shift, the last step runs from about 0.058 to 0.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Choose a latent — deeper"}</H3>
<Prose>Which first stage would you try first for each job, and what would you measure before committing? (a) A weather service wants to predict the rain radar map one hour ahead. Forecasts are checked cell by cell against the map measured later. (b) A lab has a large budget and wants class-conditional photographs, judged by variety and realism. (c) A team has a DiT-XL half trained on SD-VAE latents. It draws good textures but often the wrong object, and there is no budget to start again.</Prose>
<details><summary>Hint</summary><Prose>Ask what the output is compared with, whether the encoder was trained on such images, and which parts of a finished system a new latent would replace.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A VAE trained on radar maps. The score compares cells, so whatever the first stage loses is lost for good, and DINOv2 was trained on photographs, not on radar maps. Encode and decode held-out maps first: the error of that round trip limits every forecast. Measure heavy rain separately, since it is rare and an average hides it. (b) An RAE is a strong candidate: this is the setting the paper tested. Compare at equal training compute, with and without guidance. (c) Keep the latent. An RAE would need new first and last layers, another noise shift, another decoder and new training. REPA’s loss leaves the latent and the decoder as they are, so it can be added to the running training. Compare it with simply continuing, at equal further steps, on FID and on how often a classifier finds the requested class. The papers cited here add the loss from the start, so its effect halfway is an open question. These are first choices, not results; the measurements decide.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Try a milder shift — deeper"}</H3>
<Prose>Section 8 compared the features with <M>{"\\alpha=1"}</M> and <M>{"\\alpha=4"}</M>. Add a third run to <Id>{"RUNS"}</Id> in <Id>{"train_runs.py"}</Id>: the same latent and width with <Id>{"alpha=2.0"}</Id>. Before you train it, write down where you expect its reader distance, its pixel distance and its share of right digits to land. Then train it and score it. Note that <Id>{"stage_two.py"}</Id> scores every entry of <Id>{"RUNS"}</Id> and stops at the first missing file. So either train all networks first, or cut <Id>{"RUNS"}</Id> down to the three you compare. Which shift would you choose?</Prose>
<details><summary>Hint</summary><Prose><Id>{"train_runs.py"}</Id> skips networks that are already in the runs folder. With <Id>{"RUNS"}</Id> cut to three entries there are nine networks to train. Compare the ranges of the seeds, not only the means.</Prose></details>
<details><summary>Solution</summary><Prose>In our run <M>{"\\alpha=2"}</M> gave a reader distance of 1.13 (1.10 to 1.14), a pixel distance of 0.351 (0.341 to 0.358) and 99.3% right digits. The reader distance does not separate the three shifts. The pixel distance is level with <M>{"\\alpha=1"}</M> and better than <M>{"\\alpha=4"}</M>; the share of right digits lies between the two. So no shift is best on every measure: <M>{"\\alpha=2"}</M> keeps most of the gain in right digits without the loss in pixel distance, and that is a judgement about what the samples are for. Three seeds are few, and the choice was made on the same held-out images that score it.</Prose></details></div>
</section>
<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul>
<li><a href="https://arxiv.org/abs/2510.11690">Zheng and colleagues, Diffusion Transformers with Representation Autoencoders</a>. Read section 4 with this lesson’s sections 4 to 7 beside it: it changes one thing at a time. Then read the notes under its Table 8 before you quote a number.</li>
<li><a href="https://github.com/bytetriper/RAE">The RAE repository</a>. The training settings in its configuration files name every quantity used here: the token size, the two widths, and the two sizes behind the shift.</li>
<li><a href="https://arxiv.org/abs/2511.13720">Li and He, Back to Basics: Let Denoising Generative Models Denoise</a>. The other answer to a network narrower than its tokens. Its toy experiment in section 3 is a good companion to section 5 here.</li>
</ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul>
<li><a href="https://arxiv.org/abs/2510.11690">Zheng, Ma, Tong and Xie (2025), Diffusion Transformers with Representation Autoencoders</a>, arXiv v1: section 3 and table 1 (encoders, decoder, rFID, probes), table 2 (the direct swap), section 4 and tables 3 to 5 (width, Theorem 1, shift, noisy decoding), section 5 and table 6 (wide head), tables 7 and 8 (comparison), appendices B, G, I (proof, ablations, guidance), and the discussion of balanced labels.</li>
<li><a href="https://github.com/bytetriper/RAE">RAE source code</a>, the ImageNet 256 configuration of the largest model: token shape, widths, shift base 4,096 and dimension 196,608.</li>
<li><a href="https://arxiv.org/abs/2403.03206">Esser et al. (2024), Scaling Rectified Flow Transformers</a>: the noise shift for larger images.</li>
<li><a href="https://arxiv.org/abs/2410.06940">Yu et al. (2024), Representation Alignment for Generation</a>: REPA.</li>
<li><a href="https://arxiv.org/abs/2501.01423">Yao et al. (2025), Reconstruction vs. Generation</a>: VA-VAE, channels against generation.</li>
<li><a href="https://arxiv.org/abs/2504.05741">Wang et al. (2025), DDT: Decoupled Diffusion Transformer</a>: the wide head’s origin.</li>
<li><a href="https://arxiv.org/abs/2511.13720">Li and He (2025), Back to Basics</a>, arXiv v2: table 2 (what the network predicts).</li>
<li><a href="https://arxiv.org/abs/2304.07193">Oquab et al. (2023), DINOv2</a>, and <a href="https://arxiv.org/abs/2111.06377">He et al. (2021), Masked Autoencoders</a>: the encoders’ training.</li>
<li><a href="https://arxiv.org/abs/2601.16208">Tong et al. (2026), Scaling text-to-image diffusion with RAEs</a>: shift, noisy decoding and wide head at scale; reconstruction table.</li>
<li><a href="https://arxiv.org/abs/2605.18324">Singh et al. (2026), Improved Baselines with Representation Autoencoders</a>: summed layers, PSNR, REPA on top of an RAE.</li>
<li><a href="https://arxiv.org/abs/2602.04873">Calvo-González and Fleuret (2026), FlatDINO</a>: compressed features.</li>
<li><a href="https://huggingface.co/docs/diffusers/main/en/api/models/autoencoder_rae">diffusers documentation, AutoencoderRAE</a>, and the installed diffusers 0.35.2 scheduler, checked by running <Id>{"shift_bridge.py"}</Id>.</li>
<li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">UCI Optical Recognition of Handwritten Digits</a> (Alpaydin and Kaynak, CC BY 4.0), shipped with scikit-learn; <a href={files + 'data-provenance.md'}>about the data</a> and <a href={files + 'README.md'}>the programs</a>.</li>
</ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now say what a reconstruction latent keeps and what a frozen encoder’s features offer instead; compute a latent’s size and its noise shift; compute the floor a narrow network cannot go below, and name three ways around it; explain why a decoder is trained on noisy tokens; tell REPA from an RAE; and read a published comparison together with its guidance, epochs, size and sampling.</Prose>
<Prose><a href={dit()}>DiT (Diffusion Transformers)</a> has the network’s blocks in full. <a href={metrics('#10-a-report-that-supports-a-decision')}>Evaluation Metrics for Generative Models</a> shows how to report such comparisons. <a href={flows('#10-deeper-other-paths-time-weighting-and-what-came-next')}>Rectified Flow &amp; Flow Matching</a> goes further into noise levels and their weighting. To see where the features come from, read the <a href={vit('#6-dino-and-dinov2-learn-features-before-assigning-task-labels')}>vision transformer lesson</a>, and <a href="/learn/topic/self-supervised-vision-an-overview-mae-dino-simclr-clip#1-one-question-four-answers">Self-Supervised Vision: An Overview</a> for the choice between the families.</Prose>
</section>
</div> };
