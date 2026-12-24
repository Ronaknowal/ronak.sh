import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { DataPairsFigure, FillFigure, MapsFigure, ReplaceFigure, TaskFigure } from '../../components/lesson-labs/gen-editing-reading-flow/EdFigures.jsx';
import { AttentionLab, InvertLab, ScalesLab, StrengthLab, TradeoffLab, TwoPixelLab, VideoLab } from '../../components/lesson-labs/gen-editing-reading-flow/EdLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/gen-editing/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const gen = (id, hash = '') => `/learn/path/full-curriculum/${id}?module=generative-models${hash}`;
const ldm = (hash = '') => gen('latent-diffusion-stable-diffusion', hash);
const cfg = (hash = '') => gen('classifier-free-guidance-cfg', hash);
const ddpm = (hash = '') => gen('denoising-diffusion-probabilistic-models-ddpm', hash);
const ddim = (hash = '') => gen('diffusion-forward-reverse-processes-ddim-sampling', hash);
const control = (hash = '') => gen('controllable-generation-controlnet-ip-adapter-t2i-adapter', hash);
const metrics = (hash = '') => gen('evaluation-metrics-for-generative-models-fid-is-clip-score', hash);
const dit = gen('dit-diffusion-transformers');

export const sections = [["1-an-edit-has-two-halves", "1. An edit has two halves"], ["2-noise-it-part-of-the-way", "2. Noise it part of the way"], ["3-fill-a-hole-replace-what-is-known", "3. Fill a hole: replace what is known"], ["4-why-seams-appear-and-what-resampling-repairs", "4. Why seams appear, and what resampling repairs"], ["5-give-the-model-the-mask", "5. Give the model the mask"], ["6-find-the-noise-that-makes-the-picture-ddim-inversion", "6. Find the noise that makes the picture: DDIM inversion"], ["7-change-a-word-keep-the-layout-prompt-to-prompt", "7. Change a word, keep the layout: Prompt-to-Prompt"], ["8-follow-an-instruction-instructpix2pix", "8. Follow an instruction: InstructPix2Pix"], ["9-video-the-same-edit-in-every-frame", "9. Video: the same edit in every frame"], ["10-measure-an-edit", "10. Measure an edit"], ["11-in-the-diffusers-library", "11. In the diffusers library"], ["12-practice", "12. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Image & Video Editing with Generative Models: Inpainting, InstructPix2Pix', readTime: '~85 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ged-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The DDIM Sampling lesson’s deterministic step between two noise levels; the Classifier-Free Guidance lesson’s rule for combining two predictions with a scale s; the Latent Diffusion & Stable Diffusion lesson’s section on cross-attention, where image positions read the words of a prompt; and the normal distribution with its mean and standard deviation.">Take a diffusion model that can draw pictures from a prompt and make it change an existing one: only the part you want, as strongly as you want, with everything else left as it was, in one picture and then in every frame of a clip.</LessonIntro>

<Prose opening="exploration">The seven labs run in your browser. The one with two pixels computes its result as you move the controls. The other six show results saved by the lesson’s programs, which train small models on scenes of two handwritten digits. Change one control at a time and read the line of text below the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 4, 6, 8 and 10: what an edit has to do, partial noising, filling a hole and its seams, inversion, instruction editing, and how the methods compare. Section 5 adds models trained with masks, section 7 attention maps, section 9 video, and section 11 the diffusers library.</Prose>

<H2>{"1. An edit has two halves"}</H2>
<Prose>“Make the bench blue.” A person with a brush changes the bench and nothing else. A text-to-image model asked for “a park with a blue bench” draws a lovely blue bench in a different park. This lesson is about getting the second to behave like the first.</Prose>
<Prose>Every edit makes two demands. Something must change, and everything else must stay. A model that returns the source keeps everything and changes nothing. A model that draws a new picture from the new prompt changes what was asked, along with all the rest. Neither is an edit, and each is perfect on one of the two counts. So this lesson always reports both.</Prose>
<Prose>To measure them exactly, the pictures here are small and the task is clean. A <strong>scene</strong> is a strip of 20 × 8 pixels with two handwritten digits, one in each half. The task is to turn one digit into another and leave the other half alone.</Prose>
<TaskFigure />
<Prose>The two measures, over 200 scenes built from digits the models never saw:</Prose>
<ul><li><strong>Edited as asked:</strong> the share of scenes in which a separate digit reader sees the new digit in the half that should change. Higher is better.</li><li><strong>Change of the kept half:</strong> the root mean square (RMS) difference between the other half before and after, with pixels from 0 (black) to 1 (white). Lower is better, and 0 is a perfect copy.</li></ul>
<Prose>For the second number you need a feeling for size. Two kept pixels that move by 0.3 and 0.1 while two others stay give <M>{"\\sqrt{(0.09+0.01+0+0)/4}=0.158"}</M>.</Prose>
<Prose>The tool for all of it is a base model that turns prompts such as “three and nine” into scenes: a small U-Net with the noise-prediction loss, <a href={ldm('#7-conditioning-by-cross-attention')}>cross-attention</a> to the three words, and prompts dropped one time in ten so that guidance works. It has never seen an edit, a mask or a source image. This model, and every model trained later in the lesson, was trained once, from one random seed. A second run would give somewhat different numbers. The shared code comes first; <Id>{"CrossAttention"}</Id>, <Id>{"move"}</Id> and <Id>{"Tasks"}</Id> are the parts to read.</Prose>
<Program file="edit_core.py" />
<Program file="base_model.py" />
<Output file="base-model-output.txt">{`base model: 197,897 parameters
update 2000: mean loss since update 0 0.0877
update 4000: mean loss since update 2000 0.0658
update 6000: mean loss since update 4000 0.0619

reader on real held-out halves: 0.983 read correctly

200 scenes sampled from the prompts of the 200 held-out scenes, 50 DDIM steps
guidance   halves read as asked   Frechet distance to the held-out halves
s = 1      0.923                  4.39
s = 2      0.983                  4.89
s = 4      0.993                  8.35

RMS difference between two held-out images of the same digit: 0.212
between an image and itself moved one column: 0.354

share of attention on each word, averaged over 200 real scenes at step 500
layer            left half: word 1   and    word 2     right half: word 1   and    word 2
encoder 4 x 10        0.474   0.509   0.017           0.014   0.483   0.503
middle 4 x 10        0.159   0.768   0.074           0.069   0.760   0.170
decoder 4 x 10        0.109   0.808   0.083           0.088   0.807   0.105

training took 52 minutes (varies from machine to machine)`}</Output>
<Prose>Four things in this output matter later. The digit reader is wrong on about 2% of real halves, so differences of that size between two scores mean little. The model follows its prompts: with guidance scale 2, 98.3% of the halves show the digit asked for. The <strong>Fréchet distance</strong>, which says how far a set of drawings is from real ones (lower is better), is lowest without extra guidance.</Prose>
<Prose>And there are two yardsticks for the change of the kept half. Two different people’s images of the same digit differ by 0.212. An image and itself moved by one column differ by 0.354. So a change of 0.2 means “the same digit, but another drawing of it”, and even 0.35 can come from a small shift.</Prose>

<H2>{"2. Noise it part of the way"}</H2>

<Prose>The simplest edit needs no new model. Sampling starts from pure noise and lets the prompt decide everything. Start instead from the source picture with some noise on it, and let the model remove that noise under the new prompt. Meng and colleagues (2021) call this <strong>SDEdit</strong>; image-to-image tools call its dial the <strong>strength</strong>.</Prose>
<Prose>Strength 0.4 means: use the <a href={ddpm('#2-one-noising-step-and-a-shortcut-to-any-step')}>shortcut to any step</a> to go to step 400 of 1,000, then sample from there down to 0,</Prose>
<Equation>{"x_{400}=\\sqrt{\\bar\\alpha_{400}}\\;x_0+\\sqrt{1-\\bar\\alpha_{400}}\\;\\varepsilon=0.442\\,x_0+0.897\\,\\varepsilon"}</Equation>
<Prose>A white pixel (1) and a black one (<M>{"-1"}</M>) are now <M>{"2\\cdot0.442=0.88"}</M> apart, about the size of the noise’s standard deviation, 0.897. Any single pixel is doubtful, but a stroke of several pixels still shows. The model removes the noise by drawing the most plausible scene for the <em>new</em> prompt that agrees with what still shows through. Fine detail goes first, and the coarse layout last. At strength 0.6 the factors are 0.161 and 0.987, and little is left even of the layout.</Prose>
<Prose>So one number decides both halves of the edit. More noise gives the prompt more freedom to change the digit, and gives the other digit the same freedom.</Prose>
<Prose><strong>Is there a strength that makes the edit and keeps the other digit?</strong> Find one with the source image as the guide. Then switch to the rough paste, where the old digit has first been covered by a blocky printed one. The lab uses guidance scale <M>{"s=2"}</M>.</Prose>
<StrengthLab />
<Prose>From the source image, strength 0.2 already makes 57.5% of the edits and strength 0.3 makes 91.0%. The other half pays from the start. It changes by 0.161 at strength 0.3 and by 0.261 at 0.5, which is more than the 0.212 between two people’s versions of a digit. No setting makes nearly every edit and leaves the rest alone. Guidance does part of the work: with <M>{"s=1"}</M>, strength 0.3 makes only 51.0% of the edits, for the same change of 0.161. The kept digit is still <em>read</em> correctly, in at least 99% of scenes at every strength above 0, because the prompt names it. It is the right digit, but no longer the same picture of it.</Prose>
<Program file="sdedit.py" />
<Output file="sdedit-output.txt">{`printed digits pasted into the scenes: read as the new digit 0.495

guide          s   strength   edited as asked   kept half: RMS change   digit lost   Frechet, edited halves
source image   2   0          0.000             0.000                   0.020        2.32
source image   2   0.1        0.045             0.073                   0.005        4.17
source image   2   0.2        0.575             0.117                   0.000        7.54
source image   2   0.3        0.910             0.161                   0.000        5.96
source image   2   0.4        0.980             0.210                   0.005        5.76
source image   2   0.5        0.990             0.261                   0.005        6.31
source image   2   0.6        0.995             0.300                   0.005        6.84
source image   2   0.7        0.990             0.329                   0.010        7.27
source image   2   0.8        0.985             0.343                   0.010        7.44
source image   2   0.9        0.985             0.353                   0.010        7.52
source image   2   1          0.985             0.356                   0.010        7.63
source image   1   0          0.000             0.000                   0.020        2.32
source image   1   0.1        0.010             0.072                   0.010        3.11
source image   1   0.2        0.175             0.117                   0.010        6.03
source image   1   0.3        0.510             0.161                   0.015        7.77
source image   1   0.4        0.770             0.213                   0.025        6.94
source image   1   0.5        0.850             0.262                   0.030        6.57
source image   1   0.6        0.905             0.304                   0.040        6.53
source image   1   0.7        0.930             0.332                   0.050        6.55
source image   1   0.8        0.905             0.347                   0.050        6.54
source image   1   0.9        0.895             0.355                   0.055        6.50
source image   1   1          0.890             0.360                   0.060        6.40
rough paste    2   0          0.495             0.000                   0.020        99.80
rough paste    2   0.1        0.680             0.073                   0.005        69.31
rough paste    2   0.2        0.865             0.118                   0.000        41.08
rough paste    2   0.3        0.965             0.161                   0.000        20.30
rough paste    2   0.4        0.990             0.210                   0.000        11.02
rough paste    2   0.5        0.990             0.261                   0.005        7.47
rough paste    2   0.6        0.995             0.300                   0.005        7.09
rough paste    2   0.7        0.990             0.329                   0.010        7.27
rough paste    2   0.8        0.985             0.343                   0.010        7.42
rough paste    2   0.9        0.985             0.353                   0.010        7.52
rough paste    2   1          0.985             0.356                   0.010        7.62

strength   sqrt(alpha_bar): share of the source kept in the start   noise standard deviation
0.2        0.812                                                 0.584
0.4        0.442                                                 0.897
0.6        0.161                                                 0.987
0.8        0.039                                                 0.999

saved sdedit.json`}</Output>
<Prose>The rough paste shows the use SDEdit was made for: turning a crude picture into a plausible one. At strength 0 the pasted digits lie at a Fréchet distance of 99.8 from real ones. At 0.2 most are read correctly but still look printed, with a distance of 41. At 0.5 they are down to 7.5, and the reader accepts 99%. A lower strength is faithful to the guide, a higher one is realistic. The paper finds the same trade on photographs and reports good results for strengths between 0.3 and 0.6.</Prose>
<Prose>What the rough paste does not change is the price for the other half: 0.161 at strength 0.3 with either guide. The noise falls on the whole picture. To protect a part of it, the model has to be told which part.</Prose>


<H2>{"3. Fill a hole: replace what is known"}</H2>

<Prose>Often you know exactly where the change should happen. You draw a <strong>mask</strong> <M>{"m"}</M>, 1 where pixels must be filled and 0 where they are known. Filling the masked part so that it fits the rest is called <strong>inpainting</strong>. Everything outside the mask can then be kept by construction, not by luck.</Prose>
<Prose>A model that was never trained with masks can still do it. The idea is to run an ordinary sampler over the whole picture and, at every step, overwrite the known part with the truth. The truth at step <M>{"t"}</M> is a noisy version of the known picture <M>{"x_0"}</M>, and the <a href={ddpm('#2-one-noising-step-and-a-shortcut-to-any-step')}>shortcut of the DDPM lesson</a> makes one directly:</Prose>
<Equation>{"\\begin{aligned}\\tilde x_t&=\\sqrt{\\bar\\alpha_t}\\,x_0+\\sqrt{1-\\bar\\alpha_t}\\,\\varepsilon,\\quad \\varepsilon\\sim\\mathcal N(0,I)\\\\ x_t&\\leftarrow m\\odot x_t+(1-m)\\odot\\tilde x_t\\end{aligned}"}</Equation>
<Prose>Here <M>{"\\odot"}</M> multiplies pixel by pixel and <M>{"\\varepsilon"}</M> is drawn afresh at every step. Then the model takes its usual step from the joined picture. This is the <strong>replacement method</strong>. The drawing shows one round for four pixels, two of them missing.</Prose>
<ReplaceFigure />
<Prose>Take one known pixel with value 0.6 at a step where <M>{"\\bar\\alpha_t=0.25"}</M>, and let the drawn noise be <M>{"-0.4"}</M>. Its replaced value is <M>{"0.5\\cdot0.6+0.866\\cdot(-0.4)=-0.046"}</M>. The model does not see 0.6; it sees a very noisy hint of it. As <M>{"t"}</M> falls, the hint becomes clear, and at <M>{"t=0"}</M> the known pixels are exact.</Prose>
<Prose>In a latent diffusion model the same loop runs on latents, with the mask shrunk to the latent grid. Two details follow. The decoder is not perfect, so even the known part comes back slightly changed, and a common last step pastes the original pixels over it. And a thin mask can vanish on a grid eight times coarser.</Prose>
<Prose>Overwriting what is known also works when no pixel is known by itself, only averages of pixels, as in a picture that was shrunk. <a href="/learn/topic/super-resolution-image-restoration#11-deeper-one-denoiser-many-repairs">Super-Resolution & Image Restoration</a> does this and tests how often the result is right.</Prose>

<H2>{"4. Why seams appear, and what resampling repairs"}</H2>

<Prose>Replacement keeps the known pixels exactly, and yet fills often look pasted in: a stroke stops at the edge, or continues one pixel off. The reason can be computed on the smallest picture with an edge, two pixels.</Prose>
<Prose>Let pixels <M>{"a"}</M> and <M>{"b"}</M> be standard normal with correlation <M>{"\\rho"}</M>. Pixel <M>{"a"}</M> is known and <M>{"b"}</M> is the hole. Because the pair is Gaussian, the right answer is known:</Prose>
<Equation>{"b\\mid a\\;\\sim\\;\\mathcal N\\big(\\rho\\,a,\\;1-\\rho^2\\big)"}</Equation>
<Prose>With <M>{"a=1.5"}</M> and <M>{"\\rho=0.9"}</M>, the filled pixel should have mean 1.35 and standard deviation <M>{"\\sqrt{1-0.81}=0.436"}</M>. The noise predictor for such a pair can be written down too, so in this experiment the model makes no mistakes at all. Whatever goes wrong is the method’s doing.</Prose>
<Prose><strong>How far off is the filled pixel, and does walking the steps again repair it?</strong> Start with r = 1, plain replacement, and move the correlation. Then raise r.</Prose>
<TwoPixelLab />
<Prose>With ρ = 0 the mean is right: there is nothing to coordinate. With ρ = 0.9 the mean comes out at 0.933 instead of 1.35. The filled pixel has heard only part of what the known pixel says.</Prose>
<Prose>Here is where the information gets lost. At a noisy step, <M>{"b"}</M> is moved towards what fits the <em>noisy</em> copy of <M>{"a"}</M>, which says little about the real <M>{"a"}</M>. By the time the copy is clear, <M>{"b"}</M> is itself nearly free of noise, so the remaining steps can only move it a little. The model was built to denoise the two pixels together, each adjusting to the other all the way down. In replacement only one side adjusts, because <M>{"a"}</M> is overwritten before it can. The step itself is also wrong in a precise sense: the joined pair is not a draw from the distribution the model expects at step <M>{"t"}</M>, given the true <M>{"a"}</M>.</Prose>
<Prose>Trippe and colleagues (2022) proved that this is not a matter of training: replacement has an error that no better model removes, and for two correlated normal variables it grows with the correlation. An edge crossed by a stroke is exactly such a place, since the pixels on its two sides are strongly correlated.</Prose>
<Prose>Lugmayr and colleagues (2022) proposed a repair in <strong>RePaint</strong>: go back up and walk the stretch again. After every <M>{"j"}</M> steps down, add <M>{"j"}</M> steps of noise to the whole joined picture, and come down again, <M>{"r"}</M> times in all:</Prose>
<Equation>{"x_{t+j}=\\sqrt{\\tfrac{\\bar\\alpha_{t+j}}{\\bar\\alpha_t}}\\;x_t+\\sqrt{1-\\tfrac{\\bar\\alpha_{t+j}}{\\bar\\alpha_t}}\\;\\varepsilon"}</Equation>
<Prose>This is called <strong>resampling</strong>. The noise blurs the filled part again but leaves in it some of what it learned from the known part, and the next pass starts from there. Each visit to the same noise level lets the two sides agree a little more. The program below repeats the lab’s numbers, checks them by simulating 200,000 fills, and asks whether simply taking more steps would do as well.</Prose>
<Program file="two_pixels.py" />
<Output file="two-pixels-output.txt">{`known pixel a = 1.5; the filled pixel b, 250 steps, exact score
  rho     true mean    sd    replacement mean    sd    simulated mean    sd
  0.0       0.000   1.000        0.000     0.983       0.004     0.984
  0.5       0.750   0.866        0.399     0.892       0.402     0.893
  0.9       1.350   0.436        0.933     0.548       0.935     0.549
  0.99      1.485   0.141        1.292     0.229       1.293     0.229

rho = 0.9 (true mean 1.350, sd 0.436): more steps, or resampling?
steps   r   model calls    mean     sd
  250   1        250     0.933   0.548
 1000   1      1,000     0.938   0.555
  250   2        500     1.141   0.479
  250   4      1,000     1.255   0.442
 1000   4      4,000     1.261   0.454
  250  10      2,500     1.313   0.419
  250  30      7,500     1.333   0.411`}</Output>
<Prose>It would not. At ρ = 0.9, going from 250 steps to 1,000 moves the mean from 0.933 to 0.938. Spending the same 1,000 model calls on r = 4 reaches 1.255. With r = 30 the mean is 1.333, close to 1.350, for thirty times the work. The spread follows a less tidy path: it passes the right value 0.436 and ends slightly too narrow, at 0.411. Resampling mends most of the coordination, at a price in model calls, and does not become exact at this jump length.</Prose>
<Prose>Notice the row ρ = 0.99 as well. Its mean misses by less (1.292 against 1.485) than at ρ = 0.9, but its true spread is only 0.141. Measured in standard deviations, the miss is 1.4 instead of 1.0. The stronger the link across the edge, the more clearly a fill of this quality looks wrong.</Prose>


<H2>{"5. Give the model the mask"}</H2>

<Prose>Resampling pays at every fill for something training could settle once. The replacement method shows the model only a noisy copy of the known pixels, so at high noise it cannot see what it should fit. A model trained for filling can be given the clean ones. Its input gets extra channels: the mask <M>{"m"}</M> and the masked picture <M>{"(1-m)\\odot x_0"}</M>. In training, random parts of the training pictures are hidden and the model learns to predict the noise with the rest in view.</Prose>
<Prose>The GLIDE authors (Nichol and colleagues, 2021) did this after seeing edge artefacts from replacement. Stable Diffusion’s inpainting model followed: five extra channels, four for the masked latent picture and one for the mask, with weights that start at zero so that the first prediction is the old one, then 440,000 more training steps with generated masks. In a quarter of them everything was masked, so the model still draws from nothing.</Prose>
<Prose><Id>{"inpaint.py"}</Id> compares the ways to fill on real scenes. The hole is the lower half of one digit, so that strokes cross its edge, and the prompt names the digits that were there. Besides the digit read, it measures the <strong>step at the edge</strong>: the mean difference in ink between the last known row and the first filled one. A real digit has such steps too, so the real scenes’ value is the target, not 0.</Prose>
<Prose>The drawing shows two of the 200 scenes.</Prose>
<FillFigure />
<Program file="inpaint.py" />
<Output file="inpaint-output.txt">{`update 500: mean loss since update 0 0.0498
update 1000: mean loss since update 500 0.0353
update 1500: mean loss since update 1000 0.0304
update 2000: mean loss since update 1500 0.0289
training with a mask input took 10 minutes (varies from machine to machine)

lower half of one digit missing          model calls   digit read   step at the edge   RMS error in the hole
the real scenes                                        0.985        0.141
paste                                            100   0.865        0.248              0.348
replace, 100 steps                               100   0.980        0.150              0.220
replace, 500 steps                               500   0.985        0.144              0.230
resample, 100 steps, r = 2                       200   0.985        0.141              0.209
resample, 100 steps, r = 5                       500   0.995        0.138              0.196
resample, 100 steps, r = 10                     1000   0.990        0.135              0.193
mask input, 100 steps                            100   0.965        0.144              0.215

mask input, before the known pixels are pasted back: RMS change outside the hole 0.018

inpainting as an edit: the whole half is the hole, the prompt names the new digit, s = 2
replace, 100 steps       edited as asked 0.995   kept half: RMS change 0.000
mask input, 100 steps    edited as asked 0.995   kept half: RMS change 0.000

saved inpaint.pt and inpaint.json`}</Output>
<Prose>Cutting the hole out of an unrelated sample is the baseline without any coordination: the step at the edge is 0.248 instead of the real 0.141, and only 86.5% of the digits are read correctly. Replacement brings the step down to 0.150. Five times as many steps give 0.144, but the fill does not come closer to the missing pixels (0.230 against 0.220). Resampling with <M>{"r=5"}</M> costs the same 500 calls and reaches 0.138 at the edge and 0.196 in the hole. RePaint’s authors report the same order for photographs: slowing the sampler down did not help, resampling did.</Prose>
<Prose>The mask-trained model gets to 0.144 at the edge with only 100 calls. It is no better than replacement on the pixels in the hole (0.215 against 0.220), and it reads slightly worse, 96.5% against 98.0%, a difference of three scenes. After 2,000 updates it has matched the simple method here, not beaten resampling. Its advantage is the price per fill. Do not read too much into the last column: even a perfect filler would not score 0, because half a digit can be completed in several ways.</Prose>
<Prose>Two notes on use. The raw output of the mask-trained model also changes the known pixels a little, by 0.018, so paste the originals back. And with the whole half as the hole and a new digit in the prompt, both methods make 99.5% of the edits and leave the other half exactly as it was. If you know where the change belongs, a mask is hard to beat. The rest of the lesson is about edits for which you do not want to draw one.</Prose>


<H2>{"6. Find the noise that makes the picture: DDIM inversion"}</H2>

<Prose>A mask says where. Often you would rather say only what: the same picture, but with a different word in its description. For that it helps to know the picture’s own starting noise. If a scene came out of the sampler, then the same noise with a slightly different prompt should give a similar scene. A photograph did not come out of the sampler, so its noise has to be found.</Prose>
<Prose>The <a href={ddim('#5-a-deterministic-map-from-noise-to-data')}>DDIM sampler</a> with no added noise is a fixed map from <M>{"x_T"}</M> to <M>{"x_0"}</M>. <strong>DDIM inversion</strong> runs its step in the other direction, from <M>{"x_t"}</M> to the noisier <M>{"x_{t'}"}</M>, with <M>{"t'>t"}</M>:</Prose>
<Equation>{"\\begin{aligned}\\hat x_0&=\\frac{x_t-\\sqrt{1-\\bar\\alpha_t}\\;\\varepsilon_\\theta(x_t,t)}{\\sqrt{\\bar\\alpha_t}}\\\\ x_{t'}&=\\sqrt{\\bar\\alpha_{t'}}\\;\\hat x_0+\\sqrt{1-\\bar\\alpha_{t'}}\\;\\varepsilon_\\theta(x_t,t)\\end{aligned}"}</Equation>
<Prose>There is one approximation. The downward step from <M>{"x_{t'}"}</M> to <M>{"x_t"}</M> uses the noise predicted at <M>{"x_{t'}"}</M>. Going up, <M>{"x_{t'}"}</M> is what we are looking for, so the prediction at <M>{"x_t"}</M> stands in for it. If steps are small the two predictions are nearly equal, and the way down retraces the way up. With large steps it drifts.</Prose>
<Prose>Now add <a href={cfg('#3-guidance-without-a-classifier')}>guidance</a>, which every text-to-image system uses to follow its prompt. A guided step uses</Prose>
<Equation>{"\\tilde\\varepsilon=\\varepsilon(\\varnothing)+s\\,\\big(\\varepsilon(p)-\\varepsilon(\\varnothing)\\big)"}</Equation>
<Prose>with <M>{"p"}</M> the prompt and <M>{"\\varnothing"}</M> the empty one. Suppose that for some pixel <M>{"\\varepsilon(\\varnothing)=0.40"}</M> and <M>{"\\varepsilon(p)=0.45"}</M>. Inverting without guidance, <M>{"s=1"}</M>, uses 0.45. Coming down with <M>{"s=7.5"}</M> uses <M>{"0.40+7.5\\cdot0.05=0.775"}</M>. The way down no longer retraces anything: at every step it leaves the path by a multiple of the difference between the two predictions, and the next prediction is made from the wrong place.</Prose>
<Prose>Mokady and colleagues (2022) kept the guidance and removed the drift. Their <strong>null-text inversion</strong> first saves the path <M>{"x_T,\\dots,x_0"}</M> of an inversion with <M>{"s=1"}</M>. Then, coming down with guidance, it adjusts at every step the one input that nobody reads, the word vectors of the empty prompt, until the guided step lands on the saved path. The model and the user’s prompt are left alone. In the paper this takes 10 small optimisation steps at each of 50 sampling steps, about a minute per image on a fast GPU.</Prose>
<Prose><strong>What does guidance do to a scene rebuilt from its inverted noise?</strong> Raise s from 1 to 7.5, then try the two repairs at s = 4: the tuned vectors, and a second one explained below.</Prose>
<InvertLab />
<Program file="invert.py" />
<Output file="invert-output.txt">{`invert and rebuild without guidance (s = 1)
steps   RMS error of the rebuilt scene   standard deviation of the inverted noise
   10   0.0835                           0.479
   25   0.0356                           0.619
   50   0.0182                           0.689
  100   0.0093                           0.733
  250   0.0038                           0.770
with 50 steps: 0.437 at pixels where the scene is black, 0.895 at the others

rebuild with guidance, 50 steps, same prompt
inverted with   rebuilt with               RMS error   both digits read as before
s = 1           s = 1                      0.0182      0.990
s = 1           s = 2                      0.0796      0.965
s = 1           s = 4                      0.1537      0.965
s = 1           s = 7.5                    0.2219      0.965
s = 4           s = 4                      0.1077      0.915
s = 1           s = 4, null-text tuned     0.1409      0.940
s = 1           s = 4, old prompt as null  0.0182      0.990

other settings of the tuning, s = 4 (above: rate 0.01, 10 updates per step)
rate 0.05, 10 updates per step: RMS error 0.1829
rate 0.2, 10 updates per step: RMS error 0.2007
rate 0.05, 40 updates per step: RMS error 0.2029

edit: same inverted noise, new prompt, 50 steps
rebuilt with               edited as asked   kept half: RMS change   digit lost
s = 1                      0.965             0.022                   0.015
s = 2                      0.995             0.080                   0.000
s = 4                      1.000             0.152                   0.000
s = 4, null-text tuned     0.985             0.140                   0.015
s = 2, old prompt as null  0.990             0.033                   0.030
s = 4, old prompt as null  0.995             0.087                   0.070

saved invert.json`}</Output>
<Prose>The first table is the approximation at work. Without guidance the rebuilt scenes miss by 0.084 with 10 steps, 0.018 with 50 and 0.004 with 250: five times the steps, about a fifth of the error. The last column holds a surprise. Real starting noise has standard deviation 1, and the inverted noise only 0.69 to 0.77 from 50 steps on. The flat background is the reason: with 50 steps the spread is only 0.437 at pixels where the scene is black, and 0.895 elsewhere. The inverted noise leads back to its own scene, but it is not a typical draw.</Prose>
<Prose>The second table is guidance at work. The same noise with <M>{"s=2"}</M> misses by 0.080, with <M>{"s=4"}</M> by 0.154 and with <M>{"s=7.5"}</M> by 0.222. Inverting with guidance too does not cure it: 0.108 with <M>{"s=4"}</M> both ways. Probably guidance also multiplies the small mismatch between the way up and the way down.</Prose>
<Prose>The two repairs behave very differently here. Tuning the empty prompt helps little, from 0.154 to 0.141, and larger or more numerous tuning steps ended worse than no tuning (0.183 to 0.203). A likely reason is how small this model is. Its empty prompt is a single word, and a softmax over one word gives it weight 1 at every position, so in each attention layer tuning can only add the same correction everywhere. Stable Diffusion’s empty prompt fills 77 word positions, and there the paper’s method works far better, as section 10 shows.</Prose>
<Prose>The other repair needs no tuning. Look again at the goal: with the old prompt, the guided step should equal the unguided one. That happens if the empty prompt predicts what the old prompt predicts, so put the old prompt in its place. Miyake and colleagues (2023) call this <strong>negative-prompt inversion</strong>. While rebuilding, the bracket in the guidance rule is then exactly zero, and the error is 0.018, the unguided value. While editing, the rule becomes</Prose>
<Equation>{"\\tilde\\varepsilon=\\varepsilon(p_{\\text{old}})+s\\,\\big(\\varepsilon(p_{\\text{new}})-\\varepsilon(p_{\\text{old}})\\big)"}</Equation>
<Prose>and guidance amplifies only what differs between the two prompts.</Prose>
<Prose>Now the edit: start from the inverted noise and sample under the new prompt. Without extra guidance, <M>{"s=1"}</M>, 96.5% of the edits are made, and the other half changes by 0.022. Partial noising with the same <M>{"s=1"}</M> and strength 0.3 changes it by 0.161 and makes 51.0%, and at no strength does it pass 93.0%. With <M>{"s=2"}</M> for both, inversion makes 99.5% for a change of 0.080, and partial noising needs strength 0.5 and a change of 0.261 to make 99.0%. On these scenes the picture’s own noise does most of the work. Raising <M>{"s"}</M> to 4 makes every edit, but the drift grows to 0.152. With the old prompt in the empty one’s place the same scale costs 0.087, and <M>{"s=2"}</M> makes 99.0% of the edits for 0.033. Large models follow a prompt poorly at <M>{"s=1"}</M>, which is why the repairs matter more there than here.</Prose>


<H2>{"7. Change a word, keep the layout: Prompt-to-Prompt"}</H2>

<Prose>Starting from the same noise is not enough to keep a picture. Change “cat” to “dog” and a large model often moves the animal and rebuilds the room. Hertz and colleagues (2022) looked for the place where the layout is decided and found it in the <a href={ldm('#7-conditioning-by-cross-attention')}>cross-attention maps</a>. In each such layer the image positions form queries <M>{"Q"}</M> and the words keys <M>{"K"}</M> and values <M>{"V"}</M>:</Prose>
<Equation>{"M=\\operatorname{softmax}\\!\\Big(\\frac{QK^\\top}{\\sqrt d}\\Big),\\qquad \\text{output}=M\\,V"}</Equation>
<Prose>Row <M>{"i"}</M> of <M>{"M"}</M> says how much position <M>{"i"}</M> reads from each word, and column <M>{"j"}</M> is a picture of where word <M>{"j"}</M> is used. The base model learned these maps only from prompts and scenes. The drawing shows them, averaged over 200 scenes.</Prose>
<MapsFigure />
<Prose>Look at the encoder’s row. The places where the first digit has its ink read the first word, with almost all of their weight, and hardly ever the second. The empty background reads “and”, which stands for no digit and serves as a parking place. Nobody told the model which half belongs to which word. The two later layers read mostly “and”: by then the features already know the digit.</Prose>
<Prose><strong>Prompt-to-Prompt</strong> uses this split between where and what. Run two samplers side by side from the same noise, one with the old prompt and one with the new. In the new run, replace the maps by those of the old run and keep the new values:</Prose>
<Equation>{"\\text{output}^{\\text{new}}=M^{\\text{old}}\\,V^{\\text{new}}"}</Equation>
<Prose>A small case: a position reads the words “three”, “and”, “nine” with old weights 0.8, 0.1, 0.1. If “three” becomes “four”, the position now reads 0.8 of the value of “four”. The new word appears where the old one was, and positions that read “nine” go on reading “nine” with the same weights.</Prose>
<Prose>If the old maps are used until the end, the new object is forced into the old one’s outline. So the maps are shared only for a first part of the run, while the picture is still noisy and the layout forms, and the new run is then left to itself. The share is the method’s dial. For prompts that gain words, the paper shares only the columns of the words both prompts have, and multiplying one column makes a word count for more or less.</Prose>
<Program file="prompt_to_prompt.py" />
<Output file="prompt-to-prompt-output.txt">{`generated scenes, s = 2, 50 steps
maps injected for the first ...    edited as asked   kept half: RMS change   digit lost
no pairing: fresh noise            0.990             0.350                   0.020
0% of the steps                    0.995             0.027                   0.015
20% of the steps                   0.990             0.027                   0.015
40% of the steps                   0.990             0.027                   0.015
60% of the steps                   0.995             0.026                   0.015
80% of the steps                   0.995             0.024                   0.015
100% of the steps                  0.990             0.023                   0.015

real scenes, inverted, s = 2, 50 steps
maps injected for the first ...    edited as asked   kept half: RMS change   digit lost
0% of the steps                    0.995             0.080                   0.000
40% of the steps                   0.995             0.080                   0.000
80% of the steps                   0.995             0.074                   0.000

the same with maps for 40% of the steps, copying the old run where the changed word is not read
mask: attention above ...          edited as asked   kept half: RMS change   digit lost   share of the picture in the mask
0.7 of its maximum                 0.400             0.000                   0.020        0.11
0.5 of its maximum                 0.830             0.000                   0.020        0.19
0.3 of its maximum                 0.970             0.000                   0.020        0.24
0.1 of its maximum                 0.995             0.035                   0.005        0.61

threshold 0.3, chosen on the scenes above, on other scenes built from held-out digits
200 scenes, seed 6: edited 0.980, kept half 0.0004, digit lost 0.015
200 scenes, seed 7: edited 0.985, kept half 0.0004, digit lost 0.025

saved p2p.json`}</Output>
<Prose>The first table is a warning about toy models. Sampling both prompts from <em>fresh</em> noise, the kept half changes by 0.350. From the same noise it changes by 0.027, before any map is shared, and sharing the maps for the whole run only brings that to 0.023. In this base model the order of the words already fixes which half reads which word, so swapping a word disturbs little, and the maps of the two runs are nearly the same to begin with. Real scenes from inverted noise behave alike: 0.080 without sharing and 0.074 with 80%. The paper’s figures show a large effect on Stable Diffusion, where one word can rearrange the whole picture. This experiment can neither confirm nor deny that.</Prose>
<Prose>The maps have a second use that does show here. They say where the changed word acts, so they can draw the <strong>mask</strong> nobody drew. Add up the attention to the changed word over both runs and all steps so far, keep the places above a threshold, let only those change, and copy the source’s saved path everywhere else. The paper uses the same idea for local edits, and DiffEdit (Couairon and colleagues, 2022) finds a mask in a related way, from where the noise predictions for the old and the new prompt differ.</Prose>
<Prose><strong>Can the model’s own attention say which part to protect?</strong> Lower the threshold from 0.7 to 0.1 of the largest attention and watch the dots.</Prose>
<AttentionLab />
<Prose>A high threshold allows change only in the core of the old digit, 11% of the picture, and the new digit does not fit into it: 40% of the edits succeed. At 0.3 the mask covers 24%, 97.0% succeed, and the other half changes by 0.000 to three decimals, against 0.080 without a mask. That threshold was picked on these same 200 scenes, which can flatter a result. So the program tries it on two other draws of 200 scenes from the same held-out digits. It held: 98.0% and 98.5% of the edits, for a change of 0.0004. At 0.1 the mask spreads over the background and into the other half, and the protection is gone in part. The mask must be large enough for the <em>new</em> object, not the old one, a point that returns with every masked method.</Prose>


<H2>{"8. Follow an instruction: InstructPix2Pix"}</H2>

<Prose>Everything so far needs a description of the whole picture, before and after, and some care per image. People ask for edits differently: “make it winter”. Brooks, Holynski and Efros (2022) trained a model to take such an instruction directly. The obstacle is data. Nobody has half a million photographs with an instruction and the matching edited photograph.</Prose>
<Prose><strong>InstructPix2Pix</strong> generates them with models that already exist:</Prose>
<ol><li>A language model, fine-tuned on 700 examples written by people, takes a caption and writes an instruction and the caption after the edit. “Photograph of a girl riding a horse” becomes “have her ride a dragon” and “photograph of a girl riding a dragon”.</li>
<li>Stable Diffusion with Prompt-to-Prompt draws both captions as a pair of similar pictures. How similar they should be depends on the edit, so each caption pair is drawn 100 times with a random share of steps with common maps.</li>
<li>A filter based on CLIP, a model that places images and texts in one vector space, keeps up to 4 pairs that are similar enough to each other, fit their captions, and differ in the direction in which the captions differ.</li></ol>
<Prose>This gave 454,445 training examples. The captions have done their work now. The pairs and their instructions train an ordinary conditional diffusion model with loss</Prose>
<Equation>{"L=\\mathbb E\\Big[\\big\\lVert\\varepsilon-\\varepsilon_\\theta(x_t,\\,t,\\,I,\\,T)\\big\\rVert^2\\Big]"}</Equation>
<Prose>where <M>{"x_t"}</M> is the noised <em>edited</em> picture, <M>{"I"}</M> the source picture and <M>{"T"}</M> the instruction. The network is Stable Diffusion with extra input channels for <M>{"I"}</M>, whose weights start at zero, the idea <a href={control('#3-why-a-layer-that-starts-at-zero-still-learns')}>explained in the controllable generation lesson</a>. At editing time there is no inversion, no mask and no description of the source.</Prose>
<Prose><Id>{"instruct.py"}</Id> does the same in small. The base model of this lesson draws 4,096 scenes, and shared noise and maps draw each a second time with one digit changed. The filter keeps a pair if both scenes show the asked digits and the other half changed by less than 0.05. That leaves 3,670 pairs with an instruction such as “make left nine”.</Prose>
<DataPairsFigure />
<Prose>With two conditions there are two things to guide. In training, 5% of the examples lose the image, 5% the instruction and 5% both, so the one network can make all the predictions below. They are combined with two scales:</Prose>
<Equation>{"\\begin{aligned}\\tilde\\varepsilon&=\\varepsilon(\\varnothing,\\varnothing)\\\\ &\\quad+s_I\\,\\big(\\varepsilon(I,\\varnothing)-\\varepsilon(\\varnothing,\\varnothing)\\big)\\\\ &\\quad+s_T\\,\\big(\\varepsilon(I,T)-\\varepsilon(I,\\varnothing)\\big)\\end{aligned}"}</Equation>
<Prose>The first bracket is what the source picture adds: raise the <strong>image scale</strong> <M>{"s_I"}</M> to stay closer to it. The second is what the instruction adds once the picture is known: raise the <strong>text scale</strong> <M>{"s_T"}</M> to edit harder. The form follows from writing the probability of an edited picture <M>{"z"}</M> as a product, <M>{"P(z\\mid I,T)\\propto P(T\\mid I,z)\\,P(I\\mid z)\\,P(z)"}</M>, and giving the first factor the power <M>{"s_T"}</M> and the second <M>{"s_I"}</M>. By numbers, for one pixel with predictions 0.10, 0.40 and 0.60, and scales <M>{"s_I=1.5"}</M> and <M>{"s_T=4"}</M>: <M>{"0.10+1.5\\cdot0.30+4\\cdot0.20=1.35"}</M>. The paper finds <M>{"s_I"}</M> between 1 and 1.5 and <M>{"s_T"}</M> between 5 and 10 a good range for photographs.</Prose>
<Prose><strong>What does each of the two scales do to a real scene?</strong> Set the text scale to 1 and raise the image scale, then raise the text scale.</Prose>
<ScalesLab />
<Program file="instruct.py" />
<Output file="instruct-output.txt">{`4,096 generated pairs: 0.973 show the asked digits, 0.913 change the other half by less than 0.05
kept for training: 3,670

training on generated pairs
update 500: mean loss since update 0 0.0571
update 1500: mean loss since update 500 0.0443
update 2500: mean loss since update 1500 0.0391

training on perfect pairs
update 500: mean loss since update 0 0.0605
update 1500: mean loss since update 500 0.0457
update 2500: mean loss since update 1500 0.0380

200 real held-out scenes, network trained on generated pairs
s_text   s_image   edited as asked   kept half: RMS change   digit lost
1        1         0.985             0.040                   0.030
1        1.5       0.945             0.026                   0.025
1        2         0.720             0.024                   0.025
1        3         0.195             0.031                   0.025
2        1         1.000             0.033                   0.025
2        1.5       0.995             0.022                   0.025
2        2         1.000             0.020                   0.025
2        3         0.925             0.023                   0.025
4        1         1.000             0.036                   0.020
4        1.5       1.000             0.028                   0.025
4        2         1.000             0.025                   0.020
4        3         1.000             0.025                   0.025
7.5      1         1.000             0.061                   0.025
7.5      1.5       1.000             0.053                   0.030
7.5      2         1.000             0.049                   0.030
7.5      3         0.995             0.046                   0.030

200 real held-out scenes, network trained on perfect pairs
s_text   s_image   edited as asked   kept half: RMS change   digit lost
1        1         0.945             0.028                   0.025
1        1.5       0.875             0.019                   0.025
2        1         1.000             0.026                   0.025
2        1.5       0.990             0.020                   0.025
4        1         1.000             0.032                   0.025
4        1.5       1.000             0.025                   0.020

saved instruct.pt and instruct.json; the run took 54 minutes (varies from machine to machine)`}</Output>
<Prose>With both scales at 1, the model makes 98.5% of the edits on real held-out scenes it never saw, and changes the other half by 0.040. Raising only the image scale to 3 pulls the picture back to the source until 19.5% of the edits are left. The text scale brings them back: with <M>{"s_T=4"}</M> every row makes all of them. More is not free. At <M>{"s_T=7.5"}</M> the other half drifts by 0.046 to 0.061, about twice as much as at <M>{"s_T=4"}</M>. The best settings here change it by 0.020 to 0.025, with no mask, no inversion and no description of the source. They were picked on the same 200 scenes, so read them as the good end of a range, not as a promise.</Prose>
<Prose>The second table asks what the generated pairs cost. The second network was trained on as many <em>perfect</em> pairs, real scenes with one digit exchanged. At <M>{"s_T=4"}</M> and <M>{"s_I=1.5"}</M> both make every edit, and the perfect pairs give 0.025 against 0.028. At <M>{"s_T=1"}</M> the two differ more: with <M>{"s_I=1.5"}</M> the network from generated pairs makes 94.5% of the edits for 0.026, the other 87.5% for 0.019. So in this one comparison, with one network of each kind, no clear loss from generated data shows. The filter and the easy edit probably help. For photographs the pairs carry the faults of the models that drew them. The authors report that their model struggles with counting objects and with spatial instructions such as “move it to the left of the image”, and that it repeats social biases of its training data.</Prose>
<Prose>Later editors mostly improved the data. <strong>MagicBrush</strong> (2023) has over 10,000 edits made by people with an editing tool, and fine-tuning InstructPix2Pix on them improves it. <strong>Emu Edit</strong> (2023) trains on 10 million generated examples over 16 tasks. <strong>FLUX.1 Kontext</strong> (2025) drops the extra channels and appends the source picture’s tokens to the sequence of a transformer.</Prose>


<H2>{"9. Video: the same edit in every frame"}</H2>

<Prose>A video is a sequence of pictures, so any method above could edit it one frame at a time. Each frame may be fine alone, and the clip still unusable: the new object changes shape 24 times a second. A video edit must keep a third thing, its own result from frame to frame.</Prose>
<Prose>To measure that, compare each edited frame with the next, after undoing the motion in between. For real footage the motion is estimated as an <a href="/learn/topic/optical-flow-video-understanding#2-same-brightness-new-place"><strong>optical flow</strong></a>, a field that says where each pixel goes, and the comparison is called <strong>warp error</strong>. Here the motion is known. Each clip has five frames in which one digit slides 0, 1, 2, 1, 0 columns while the other stands still, and the instruction changes the sliding digit. The <strong>flicker</strong> of an edit is the RMS difference between neighbouring frames of the edited half after sliding them back into line. The source clips have flicker 0.</Prose>
<Prose><Id>{"video.py"}</Id> edits 200 clips with the network of section 8 and changes only how the frames are tied together:</Prose>
<ul><li>new starting noise in every frame;</li><li>the same noise in every frame;</li><li>the same noise, moved along with the digit;</li><li>edit the first frame once and carry the result along the motion, letting ink that leaves the half come back in on its other side;</li><li>the same, then noise each frame to step 300 and denoise it, in the hope that the model repairs what carrying breaks.</li></ul>
<Prose><strong>Does the edited digit stay the same picture from frame to frame?</strong></Prose>
<VideoLab />
<Program file="video.py" />
<Output file="video-output.txt">{`200 clips of 5 frames                        edited as asked   kept half: RMS change   flicker of the edited half
source clip                                                                            0.000
new noise in every frame                     0.997             0.028                   0.312
the same noise in every frame                0.999             0.027                   0.285
noise that moves with the digit              0.998             0.026                   0.205
frame 1 carried along the motion             0.951             0.027                   0.000
carried, then noised to 300 and denoised     0.949             0.156                   0.054

edited as asked, frame by frame (columns moved: 0, 1, 2, 1, 0)
new noise in every frame                     1.000   1.000   0.995   1.000   0.990
the same noise in every frame                1.000   1.000   0.995   1.000   1.000
noise that moves with the digit              1.000   1.000   0.990   1.000   1.000
frame 1 carried along the motion             1.000   0.975   0.805   0.975   1.000
carried, then noised to 300 and denoised     1.000   0.970   0.805   0.970   1.000

the edited digit of frame 1, misread clips of 200
as drawn                                          0
moved by 2, ink that leaves comes back in         39
moved by 2, ink that leaves is cut off            38
not moved, the same ink cut off                   0
moved so that its ink begins in column 2          2
misread after moving by 2, by the column where the ink begins in frame 1: column 0: 2 of 20, column 1: 3 of 81, column 2: 15 of 74, column 3: 16 of 22, column 4: 3 of 3
real held-out digits, whole, moved to the right: share read correctly
by 0: 0.976 of 540
by 1: 0.985 of 540
by 2: 0.976 of 540
by 3: 0.439 of 508   (further than in the reader's training)

saved video.json`}</Output>
<Prose>Judged frame by frame, the first method is nearly perfect: 99.7% of the frames show the new digit. Yet the digit flickers by 0.312, more than two people’s versions of the same digit differ (0.212). Every frame gets its own new digit. The same noise in every frame barely helps, 0.285, because the digit slides under noise that stands still. Letting the noise travel with the digit brings the flicker to 0.205, better but far from still. The network was trained on single scenes and has no way to look at its neighbours.</Prose>
<Prose>Carrying the first edit along the motion gives a flicker of exactly 0.000, and that says nothing about quality. It holds by construction: every frame is a copy of one picture, moved by whole columns, and the measure undoes the same moves. Real footage would not give 0. There the motion is estimated, with errors and by fractions of a pixel, parts of the scene come into view that no earlier frame shows, and the light changes.</Prose>
<Prose>The share of frames read as asked falls to 95.1%, and the second table shows where: 100% in the first frame, 97.5% after a move by one column, 80.5% after two. So no first edit was wrong. The last block looks for the cause. All 39 digits that are misread after two columns were read correctly before the move. Most of them were drawn further to the right to begin with: in 34 of the 39 the ink begins in column 2 or later, counting from 0. Ink that runs off the edge of the half is not the main reason: cutting it off instead of letting it come back in on the other side changes 39 misread clips to 38, and with the same ink cut off but the digit left in place, none is misread. The place is. Move the same drawings so that their ink begins in column 2, and only 2 are misread. The reader learned digits moved by 0, 1 or 2 columns, and of real digits moved by 3 it gets only 43.9% right. So most of the drop is the <em>measure</em> failing outside its training range, not the edit going bad. A classifier used as a judge has to be tested on the pictures it will judge.</Prose>
<Prose>The last method was meant to let the model repair what carrying breaks. It does not bring the misread frames back, 80.5% at two columns as before, since a digit in an unusual place stays there. And it costs a good deal: the flicker returns to 0.054, and the still digit, which was noised too, changes by 0.156.</Prose>
<Prose>Methods for real footage tie the frames together inside the network. <strong>Text2Video-Zero</strong> (2023) moves the starting latents along a motion and lets every frame attend to the first one, and it also works with InstructPix2Pix. <strong>Tune-A-Video</strong> (2022) lets each frame attend to the first and the previous frame, and is fine-tuned on the one clip to edit. <strong>TokenFlow</strong> (2023) edits a few key frames together and carries their <em>features</em>, not their pixels, along the matches it finds in the source clip. It reports a warp error of 3.0 thousandths, against 11.3 for an image editor used frame by frame. Low flicker alone proves little: an editor that returns the source clip has no flicker of its own either. It belongs next to the measures of the next section. How a model makes a whole clip from noise is the subject of <a href={gen('video-generation-architectures-training')}>Video Generation</a>.</Prose>


<H2>{"10. Measure an edit"}</H2>

<Prose>The scenes made it easy: one half to change, one to keep, and a reader that knows ten digits. For photographs each part needs a substitute.</Prose>
<Prose><strong>What should stay.</strong> With a mask, compare the pixels outside it, by RMS or by its logarithmic form, the peak signal-to-noise ratio. For pixels from 0 to 1 it is</Prose>
<Equation>{"\\text{PSNR}=-20\\,\\log_{10}(\\text{RMS})\\ \\text{dB}"}</Equation>
<Prose>An RMS of 0.1 is 20 dB and each halving adds 6. Perceptual distances such as LPIPS, which compare features of a network instead of pixels, forgive a shift of one pixel where RMS does not. Without a mask, people compare the CLIP vectors of the two whole pictures, a much blunter tool, since the wanted change lowers that score as well.</Prose>
<Prose><strong>What should change.</strong> The <a href={metrics('#7-clip-score-does-the-image-match-the-prompt')}>CLIP score</a> of the result with the new caption says whether the result fits, not whether the edit caused it. <strong>Directional similarity</strong> compares two differences, picture after minus picture before and caption after minus caption before, by their cosine:</Prose>
<Equation>{"\\text{sim}=\\frac{\\Delta I\\cdot\\Delta T}{\\lVert\\Delta I\\rVert\\,\\lVert\\Delta T\\rVert}"}</Equation>
<Prose>For <M>{"\\Delta I=(0.3,0.4)"}</M> and <M>{"\\Delta T=(0.6,0)"}</M> it is <M>{"0.18/(0.5\\cdot0.6)=0.6"}</M>. A result that equals the source has <M>{"\\Delta I=0"}</M> and earns nothing.</Prose>
<Prose><strong>Report the pair, over the dial.</strong> One setting of one method is one point. Moving its strength or scale draws a curve, and only curves can be compared fairly. This is the picture for the lesson’s scenes.</Prose>
<Prose><strong>Which method makes the edit at the least cost to the rest?</strong> Look at the whole range first, then at the best corner: at least 80% of the edits, and a change below 0.1.</Prose>
<TradeoffLab />
<Prose>Partial noising is alone at the costly end. With <M>{"s=2"}</M> it reaches 91.0% with a change of 0.161 and 98.0% with 0.210, as much as redrawing the digit in another handwriting. At their best settings, two other methods come close to each other: inversion with 96.5% for 0.022 at <M>{"s=1"}</M>, or 99.0% for 0.033 at <M>{"s=2"}</M> with the old prompt in the empty one’s place, and the instruction model with 99.5% for 0.022 at text scale 2. At other settings they are worse: inversion changes the other half by 0.080 at <M>{"s=2"}</M> and by 0.152 at <M>{"s=4"}</M>, and the instruction model by 0.053 at text scale 7.5. The two kinds of mask lie at a change of 0.000: a drawn mask makes 99.5% of the edits, and one read from attention with threshold 0.3 makes 97.0%.</Prose>
<Prose>Every one of these best settings was picked on the 200 scenes it is reported on. Only the threshold was tried on other scenes, in section 7, and it held. The methods also differ in more than their idea:</Prose>
<ul><li><strong>What they are given.</strong> Inversion and the attention mask need the old prompt as well as the new one. The drawn mask needs a person who knows the place. The instruction model needs only the instruction.</li>
<li><strong>Training.</strong> Partial noising, inversion, the attention mask and replacement use the base model as it is. The mask-trained model had 2,000 more updates and the instruction model 2,500, on 3,670 generated pairs.</li>
<li><strong>Sampler and steps.</strong> The two fills with a drawn mask take 100 steps with fresh noise. All others take DDIM steps on a grid of 50, of which partial noising runs only its share. Inversion walks the grid twice.</li>
<li><strong>Guidance.</strong> Partial noising is drawn for <M>{"s=1"}</M> and <M>{"s=2"}</M>, the masks for <M>{"s=2"}</M>, and the others along their own scales.</li></ul>
<Prose>Keep two warnings in mind. This picture ranks the methods on tiny scenes with one kind of edit, not on photographs. And both axes can be fooled together: a method that swaps in a digit of a different style or thickness scores a full edit and a change of zero. Someone has to look, and for a decision that matters, <a href={metrics('#9-asking-people')}>people have to compare</a>.</Prose>
<Prose><strong>On photographs</strong> the same two-sided reading is standard. PIE-Bench, from the paper on direct inversion (Ju and colleagues, 2023), has 700 pictures with a source prompt, a target prompt, an instruction and a mask of the part to edit. With Prompt-to-Prompt as the editor, the PSNR of the background is 17.87 dB after plain DDIM inversion, 27.03 after null-text inversion and 27.22 with the authors’ method. That is an RMS of 0.13 against 0.04. There tuning the empty prompt is worth a great deal, though our small model hardly gained from it.</Prose>


<H2>{"11. In the diffusers library"}</H2>

<Prose>Hugging Face diffusers has these methods as pipelines and schedulers. <Id>{"diffusers_bridge.py"}</Id> needs no model weights and downloads nothing. It checks the rules of this lesson on the library’s own code.</Prose>
<Program file="diffusers_bridge.py" />
<Output file="diffusers-bridge-output.txt">{`diffusers 0.35.2, torch 2.6.0+cu124

1. strength in image-to-image: how many of the 50 steps are run
   strength 0.2: 10 steps, from t = 180
   strength 0.5: 25 steps, from t = 480
   strength 0.8: 40 steps, from t = 780
   strength 1.0: 50 steps, from t = 980

2. RePaintScheduler: steps visited
   250 steps, jump_length 10, jump_n_sample 1: 250 entries, 249 of the moves go down
   250 steps, jump_length 10, jump_n_sample 10: 4,570 entries, 2,409 of the moves go down

3. DDIMInverseScheduler up, then DDIMScheduler down, with an exact noise predictor
   pixels are drawn from a normal distribution with standard deviation 0.5
    10 steps: standard deviation at the top 0.974, RMS error after coming back 0.1366
    50 steps: standard deviation at the top 1.003, RMS error after coming back 0.0268
   250 steps: standard deviation at the top 1.002, RMS error after coming back 0.0054

4. input channels the pipelines ask of the U-Net
   text to image                          4   weights of the first layer: 576
   inpainting: mask 1 + masked image 4    9   weights of the first layer: 1,296
   InstructPix2Pix: source image 4        8   weights of the first layer: 1,152

5. the guidance line of StableDiffusionInstructPix2PixPipeline
   noise_pred_text, noise_pred_image, noise_pred_uncond = noise_pred.chunk(3)
   noise_pred = (
   noise_pred_uncond
   + self.guidance_scale * (noise_pred_text - noise_pred_image)
   + self.image_guidance_scale * (noise_pred_image - noise_pred_uncond)
   )
   defaults: guidance_scale 7.5, image_guidance_scale 1.5
   StableDiffusionInpaintPipeline default strength: 1.0`}</Output>
<Prose>Block 1 is section 2: strength 0.5 with 50 steps runs only the last 25, starting from step 480, so a lower strength is also cheaper. In block 2, the RePaint scheduler with a jump of 10 and 10 passes makes 2,409 steps down where plain sampling makes 249. Block 3 inverts and comes back with an exact noise predictor, so the error left is that of the finite steps alone: 0.137 with 10 steps, 0.027 with 50 and 0.005 with 250. Block 4 shows the extra input channels of the two trained editors, and block 5 the two scales of section 8 with the library’s defaults, 7.5 for the text and 1.5 for the image.</Prose>
<Prose>With real weights an edit is a few lines. This listing follows the library’s guides. It was not run for this lesson, because it downloads several gigabytes.</Prose>
<CodeBlock language="python" filename="edit_photo.py (not run here)">{`import torch
from diffusers import StableDiffusionInpaintPipeline, StableDiffusionInstructPix2PixPipeline
from diffusers.utils import load_image

photo = load_image("garden.png").resize((512, 512))

# by instruction
pipe = StableDiffusionInstructPix2PixPipeline.from_pretrained("timbrooks/instruct-pix2pix", torch_dtype=torch.float16).to("cuda")
winter = pipe("make it winter", image=photo,
              guidance_scale=7.5,               # s_T
              image_guidance_scale=1.5,         # s_I
              num_inference_steps=50).images[0]

# by mask: white pixels are painted, black pixels are kept
fill = StableDiffusionInpaintPipeline.from_pretrained(
    "stable-diffusion-v1-5/stable-diffusion-inpainting", torch_dtype=torch.float16).to("cuda")
mask = load_image("bench_mask.png").resize((512, 512))
soft = fill.mask_processor.blur(mask, blur_factor=16)
bench = fill("an empty lawn", image=photo, mask_image=soft).images[0]
bench = fill.image_processor.apply_overlay(mask, photo, bench)   # put the original pixels back outside the mask`}</CodeBlock>
<Prose>Three habits save most of the trouble. Say in the prompt what should be <em>in</em> the hole, not what should be removed. Make the mask a little larger than the object, so that its shadow and outline go too, and blur its edge. And paste the original back outside the mask, because an inpainting model may change it slightly.</Prose>


<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. What survives the noise — core"}</H3>
<Prose>A sampler takes 40 evenly spaced steps over 1,000 training steps. You edit with strength 0.3, and <M>{"\\bar\\alpha_{300}=0.396"}</M>. How many steps does the sampler run? A source pixel has value <M>{"-0.5"}</M> and its drawn noise is 1.2. What is its value at the start, and how many noise standard deviations apart are a white pixel (1) and a black one (<M>{"-1"}</M>) there? Compare with strength 0.6, where <M>{"\\bar\\alpha_{600}=0.0259"}</M>.</Prose>
<details><summary>Hint</summary><Prose>The start is <M>{"\\sqrt{\\bar\\alpha_t}\\,x_0+\\sqrt{1-\\bar\\alpha_t}\\,\\varepsilon"}</M>. White and black differ by 2 before scaling.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"0.3\\cdot40=12"}</M> steps. The start value is <M>{"0.629\\cdot(-0.5)+0.777\\cdot1.2=0.618"}</M>. White and black are <M>{"2\\cdot0.629=1.26"}</M> apart, which is <M>{"1.26/0.777=1.62"}</M> noise standard deviations: one pixel alone is a poor guide, while the average over a stroke of four pixels, whose noise is half as large, separates white from black by 3.2 standard deviations. At strength 0.6 the distance is <M>{"2\\cdot0.161/0.987=0.33"}</M> standard deviations. Only broad patterns over many pixels survive.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Clean pixels in a noisy picture — core"}</H3>
<Prose>A colleague simplifies the replacement method: “The known pixels are known, so I paste the clean <M>{"x_0"}</M> at every step instead of a noised copy.” The model was trained in the usual way. What does the model receive at <M>{"t=800"}</M>, where <M>{"\\bar\\alpha_{800}=0.0015"}</M>, and why is that a problem? Would the same idea be wrong for a model trained with a mask input?</Prose>
<details><summary>Hint</summary><Prose>Compare the typical size of a known pixel in a training input at step 800 with what the colleague puts there.</Prose></details>
<details><summary>Solution</summary><Prose>At step 800 every training input was <M>{"0.039\\,x_0+0.999\\,\\varepsilon"}</M>: almost pure noise, everywhere. The colleague’s picture has noise in the hole and sharp, noise-free strokes outside. The network has never seen such an input, and it is asked for the noise in pixels that have none, so its prediction near the edge has no reason to be useful. The noised copy is what makes the joined picture look like a training input. A mask-trained model does get the clean known pixels, but in separate input channels it was trained to read; its <M>{"x_t"}</M> is still noisy everywhere.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Up without guidance, down with it — core"}</H3>
<Prose>Take one inversion step for a pixel <M>{"x_t=1"}</M> from <M>{"\\bar\\alpha_t=0.8"}</M> to <M>{"\\bar\\alpha_{t'}=0.5"}</M> with the prompted prediction 0.3 and <M>{"s=1"}</M>. Then step back down to 0.8 twice: once with 0.3, and once with guidance <M>{"s=4"}</M>, where the empty prompt predicts 0.1 and the prompt still 0.3. Suppose that tuning moves the empty prompt’s prediction halfway towards the prompt’s, to 0.2. How much of the miss is left?</Prose>
<details><summary>Hint</summary><Prose>Each step first forms <M>{"\\hat x_0"}</M> with the old noise level, then mixes it with the same prediction at the new level.</Prose></details>
<details><summary>Solution</summary><Prose>Up: <M>{"\\hat x_0=(1-0.447\\cdot0.3)/0.894=0.968"}</M>, so <M>{"x_{t'}=0.707\\cdot0.968+0.707\\cdot0.3=0.897"}</M>. Down with 0.3: <M>{"\\hat x_0=(0.897-0.707\\cdot0.3)/0.707=0.968"}</M> and <M>{"0.894\\cdot0.968+0.447\\cdot0.3=1"}</M>, exactly back, because the same prediction was used. With guidance the prediction is <M>{"0.1+4\\cdot0.2=0.9"}</M>: <M>{"\\hat x_0=(0.897-0.636)/0.707=0.368"}</M> and <M>{"0.894\\cdot0.368+0.447\\cdot0.9=0.732"}</M>, a miss of 0.268. After the tuning the prediction is <M>{"0.2+4\\cdot0.1=0.6"}</M>: <M>{"\\hat x_0=(0.897-0.424)/0.707=0.668"}</M> and <M>{"0.894\\cdot0.668+0.447\\cdot0.6=0.866"}</M>, a miss of 0.134. Halfway tuned, half the miss: the step is linear in the prediction, and the miss is a multiple of the gap between the two prompts’ predictions. In a whole run each step’s miss also changes the next prediction.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two scales, special cases — core"}</H3>
<Prose>For one pixel the three predictions are <M>{"\\varepsilon(\\varnothing,\\varnothing)=0.2"}</M>, <M>{"\\varepsilon(I,\\varnothing)=-0.1"}</M> and <M>{"\\varepsilon(I,T)=0.3"}</M>. Compute the combined prediction for <M>{"(s_I,s_T)=(1,1)"}</M>, <M>{"(1.5,6)"}</M> and <M>{"(1.5,0)"}</M>. To which simpler rule does the formula reduce when <M>{"s_I=s_T=s"}</M>? What does <M>{"(1,0)"}</M> ask the model to do?</Prose>
<details><summary>Hint</summary><Prose>When the scales are equal, one of the three predictions cancels.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"(1,1)"}</M>: <M>{"0.2-0.3+0.4=0.3"}</M>, the prediction with both conditions. <M>{"(1.5,6)"}</M>: <M>{"0.2+1.5\\cdot(-0.3)+6\\cdot0.4=2.15"}</M>. <M>{"(1.5,0)"}</M>: <M>{"0.2-0.45=-0.25"}</M>. With equal scales <M>{"\\varepsilon(I,\\varnothing)"}</M> cancels and the rule is ordinary guidance with image and instruction as one condition, <M>{"\\varepsilon(\\varnothing,\\varnothing)+s\\,(\\varepsilon(I,T)-\\varepsilon(\\varnothing,\\varnothing))"}</M>. <M>{"(1,0)"}</M> uses <M>{"\\varepsilon(I,\\varnothing)"}</M> alone: “give me an edited version of this picture”, with no word on which edit.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Pick the method — core"}</H3>
<Prose>Name a method for each request, and what you would check: (a) remove a lamp post from a photograph in which every other pixel must stay; (b) turn a child’s rough colour sketch into a realistic landscape; (c) let customers type “make the walls light blue” for thousands of room photographs; (d) turn one particular photograph of a cake into the same cake with other fruit, with no mask, and a minute to spend.</Prose>
<details><summary>Hint</summary><Prose>Is the place known? Is the source meant to be kept, or only followed? Is there a budget per picture?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Inpainting with a model trained on masks, the mask slightly larger than the post, the original pasted back outside. Check the edge of the hole and the post’s shadow. (b) Partial noising with a medium to high strength: the sketch is a guide, not something to keep. Check a few strengths for layout against realism. (c) An instruction model: no mask, no description of the source, no work per picture. Check that furniture stays, over a set of photographs, and tune the two scales. (d) Inversion with a repair for guidance, then the prompt with the word for the fruit exchanged, with shared attention maps to hold the layout. Check the reconstruction first: an edit cannot keep what the inversion already lost.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Read the scores — core"}</H3>
<Prose>Three editors are tested on the same photographs, with masks that mark where the change belongs. A: RMS error outside the mask 0.03, directional similarity −0.15. B: RMS error 0.07, directional similarity 0.21. C: RMS error 0.18, directional similarity 0.24. Pixels run from 0 to 1. Convert the three errors to PSNR. What does A’s negative similarity say about its edits, and would its CLIP score with the new caption have to be low? Which of B and C would you ship, and what would you look at before deciding?</Prose>
<details><summary>Hint</summary><Prose>With pixels up to 1, PSNR is <M>{"-20\\log_{10}"}</M> of the RMS error.</Prose></details>
<details><summary>Solution</summary><Prose>A: <M>{"-20\\log_{10}0.03=30.5"}</M> dB. B: <M>{"23.1"}</M> dB. C: <M>{"14.9"}</M> dB. A keeps the background best, but on average its pictures changed <em>against</em> the direction in which the captions changed: asked for winter, say, it made them slightly more summery. Its CLIP score need not be low. If the source already fits much of the new caption, a small step the wrong way still leaves a fair match, so look at the direction as well as the match. C’s edit scores a little higher than B’s, but outside the mask it is about 2.6 times as far from the source, probably a redrawn picture. B looks better, but each number is one setting of a dial: compare the two editors’ whole curves over strength or scale, look at edited pictures, and ask people whether the difference between 0.21 and 0.24 can be seen.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. An instruction with nothing to do — deeper"}</H3>
<Prose>Ask for what is already there: “make left three” for a scene whose left digit is a three. A person would hand the picture back. Predict what <Id>{"instruct.pt"}</Id> does with it, then test all 200 scenes with <M>{"s_T=4"}</M> and <M>{"s_I=1.5"}</M>. Measure how often the digit is still read correctly and how much the named half changes, and compare with the yardsticks of section 1. What is missing from the training pairs?</Prose>
<details><summary>Hint</summary><Prose>Run <Id>{"base_model.py"}</Id> and <Id>{"instruct.py"}</Id> first. Build the instructions as <Id>{"Tasks"}</Id> does, but from <Id>{"tasks.pair[rows, tasks.side]"}</Id> instead of <Id>{"tasks.new"}</Id>, call <Id>{"follow"}</Id> with the noise of <Id>{"instruct.py"}</Id> (seed 41), and compare the named halves with <Id>{"pick_half"}</Id> and <Id>{"rms"}</Id>.</Prose></details>
<details><summary>Solution</summary><Prose>The digit is still read correctly in all 200 scenes, but the named half changes by 0.274, more than two people’s versions of the same digit differ (0.212). The other half changes by 0.030. The model draws a <em>new</em> three. It never saw an instruction without a change: in the pairs, the new digit always differs from the old one, so “make left three” came to mean “draw a three there”. Adding pairs whose source and result are the same, with the matching instruction, should teach it to stop. A reader that only checks the digit would have missed this, and a test set without such requests would have missed it too.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2211.09800">Brooks, Holynski and Efros, InstructPix2Pix: Learning to Follow Image Editing Instructions</a>. Read section 3 with section 8 here; figure 4 shows what each scale does to a photograph.</li>
<li><a href="https://arxiv.org/abs/2208.01626">Hertz and colleagues, Prompt-to-Prompt Image Editing with Cross Attention Control</a>. The pictures of attention maps in section 3 go with section 7.</li>
<li><a href="https://arxiv.org/abs/2201.09865">Lugmayr and colleagues, RePaint</a>. Section 4.2 has the resampling argument and pictures of fills with and without it. Read it after section 4.</li>
<li><a href="https://huggingface.co/docs/diffusers/using-diffusers/inpaint">Hugging Face diffusers, the inpainting guide</a>: masks, blurring, strength and cropping with real pictures. Read it after section 11.</li>
<li><a href="https://arxiv.org/abs/2402.17525">Huang and colleagues, Diffusion Model-Based Image Editing: A Survey</a>. A map of the many methods after these, sorted by whether they train, fine-tune per picture, or do neither.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2108.01073">Meng and colleagues (2021), SDEdit</a>, ICLR 2022: partial noising, the trade-off between realism and faithfulness, the useful range of strengths.</li>
<li><a href="https://arxiv.org/abs/2201.09865">Lugmayr and colleagues (2022), RePaint</a>, CVPR 2022: equation 8 (replacement), resampling, table 2 (more steps against resampling).</li>
<li><a href="https://arxiv.org/abs/2206.04119">Trippe and colleagues (2022), Diffusion Probabilistic Modeling of Protein Backbones in 3D for the Motif-Scaffolding Problem</a>, ICLR 2023: section 4.1 and corollary D.2, the error of replacement that a better model does not remove.</li>
<li><a href="https://arxiv.org/abs/2011.13456">Song and colleagues (2020), Score-Based Generative Modeling through Stochastic Differential Equations</a>, appendix I.2: filling as conditional sampling, and the approximation in it.</li>
<li><a href="https://arxiv.org/abs/2112.10741">Nichol and colleagues (2021), GLIDE</a>, section on inpainting: edge artefacts of replacement, fine-tuning with a mask and the masked image as input.</li>
<li><a href="https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-inpainting">Stable Diffusion inpainting, model card</a>: five extra channels starting at zero, 440,000 further steps, generated masks.</li>
<li><a href="https://arxiv.org/abs/2206.02779">Avrahami, Fried and Lischinski (2022), Blended Latent Diffusion</a>: replacement on latents, the decoder’s error, thin masks.</li>
<li><a href="https://arxiv.org/abs/2010.02502">Song, Meng and Ermon (2020), Denoising Diffusion Implicit Models</a>, section 5.4: inversion and its error against the number of steps.</li>
<li><a href="https://arxiv.org/abs/2211.09794">Mokady and colleagues (2022), Null-text Inversion</a>, CVPR 2023. <a href="https://arxiv.org/abs/2305.16807">Miyake and colleagues (2023), Negative-prompt Inversion</a>: the old prompt in the place of the empty one. <a href="https://arxiv.org/abs/2310.01506">Ju and colleagues (2023), Direct Inversion</a>: the PIE-Bench test set and the numbers of section 10.</li>
<li><a href="https://arxiv.org/abs/2208.01626">Hertz and colleagues (2022), Prompt-to-Prompt</a>: algorithm 1, word swap, refinement and re-weighting.</li>
<li><a href="https://arxiv.org/abs/2210.11427">Couairon and colleagues (2022), DiffEdit</a>: a mask from the difference of two noise predictions.</li>
<li><a href="https://arxiv.org/abs/2211.09800">Brooks, Holynski and Efros (2022), InstructPix2Pix</a>, CVPR 2023: the generated pairs, filters, equation 3 and its derivation.</li>
<li><a href="https://arxiv.org/abs/2306.10012">Zhang and colleagues (2023), MagicBrush</a>; <a href="https://arxiv.org/abs/2311.10089">Sheynin and colleagues (2023), Emu Edit</a>; <a href="https://arxiv.org/abs/2506.15742">Black Forest Labs (2025), FLUX.1 Kontext</a>: later instruction editors and their data.</li>
<li><a href="https://arxiv.org/abs/2108.00946">Gal and colleagues (2021), StyleGAN-NADA</a>, section 4.1: the directional CLIP loss behind directional similarity.</li>
<li><a href="https://arxiv.org/abs/2212.11565">Wu and colleagues (2022), Tune-A-Video</a>; <a href="https://arxiv.org/abs/2303.13439">Khachatryan and colleagues (2023), Text2Video-Zero</a>; <a href="https://arxiv.org/abs/2307.10373">Geyer and colleagues (2023), TokenFlow</a>: attention across frames, moved noise, features carried along the motion, warp errors.</li>
<li>Hugging Face diffusers, the <a href="https://huggingface.co/docs/diffusers/using-diffusers/inpaint">inpainting guide</a> and the <a href="https://huggingface.co/docs/diffusers/api/pipelines/pix2pix">InstructPix2Pix pipeline</a>. The bridge program ran version 0.35.2.</li>
<li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">UCI Optical Recognition of Handwritten Digits</a> (Alpaydin and Kaynak, CC BY 4.0), shipped with scikit-learn as <code>load_digits</code>; <a href={files + 'data-provenance.md'}>about the data</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now state for any edit what must change and what must stay, and score both; choose a noising strength and say what it costs; fill a masked region with an unmodified model, explain with two correlated pixels why the fill does not quite fit, and say what resampling or training with masks changes; invert a picture and explain why guidance spoils the way back; reuse attention maps to change one word; explain how InstructPix2Pix made its training data, and set its two scales; and test whether a video edit holds still from frame to frame.</Prose>
<Prose>Related lessons: <a href={ddim('#5-a-deterministic-map-from-noise-to-data')}>DDIM Sampling</a> has the fixed map that inversion runs backwards, and <a href={cfg('#5-what-guidance-does-to-the-samples')}>Classifier-Free Guidance</a> the scale that disturbs it. <a href={control('#1-what-a-prompt-cannot-say')}>Controllable Generation</a> starts from an edge map or a reference image instead of a finished picture. <a href={metrics('#7-clip-score-does-the-image-match-the-prompt')}>Evaluation Metrics for Generative Models</a> explains the CLIP scores and studies with people that section 10 relies on. <a href={dit}>DiT (Diffusion Transformers)</a> covers the architecture of the newest editors.</Prose>
</section>
</div> };
