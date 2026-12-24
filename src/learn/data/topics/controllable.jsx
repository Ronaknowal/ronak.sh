import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AdapterFigure, ConditionFigure, WiringFigure } from '../../components/lesson-labs/controllable-reading-flow/CtlFigures.jsx';
import { AttendLab, CombineLab, CompareLab, ImageLab, StrengthLab, ZeroLab } from '../../components/lesson-labs/controllable-reading-flow/CtlLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/controllable/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const gen = (id, hash = '') => `/learn/path/full-curriculum/${id}?module=generative-models${hash}`;
const ldm = (hash = '') => gen('latent-diffusion-stable-diffusion', hash);
const cfg = (hash = '') => gen('classifier-free-guidance-cfg', hash);
const ddpm = (hash = '') => gen('denoising-diffusion-probabilistic-models-ddpm', hash);
const ddim = (hash = '') => gen('diffusion-forward-reverse-processes-ddim-sampling', hash);
const dit = gen('dit-diffusion-transformers');
const editing = gen('image-video-editing-with-generative-models-inpainting-instructpix2pix');
const metrics = gen('evaluation-metrics-for-generative-models-fid-is-clip-score');

export const sections = [["1-what-a-prompt-cannot-say","1. What a prompt cannot say"],["2-add-a-condition-without-breaking-the-model","2. Add a condition without breaking the model"],["3-why-a-layer-that-starts-at-zero-still-learns","3. Why a layer that starts at zero still learns"],["4-train-the-branch","4. Train the branch"],["5-does-the-lock-help-five-ways-compared","5. Does the lock help? Five ways compared"],["6-t2i-adapter-a-side-network-that-runs-once","6. T2I-Adapter: a side network that runs once"],["7-ip-adapter-an-image-as-the-prompt","7. IP-Adapter: an image as the prompt"],["8-strength-guidance-and-timing","8. Strength, guidance and timing"],["9-two-controls-at-once","9. Two controls at once"],["10-in-the-diffusers-library","10. In the diffusers library"],["11-deeper-training-behaviour-and-newer-models","11. Deeper: training behaviour, and newer models"],["12-practice","12. Practice"],["further-learning","Further learning"],["technical-references","Technical references"],["readiness-and-next-study","Readiness and next study"]];

export default { title: 'Controllable Generation (ControlNet, IP-Adapter, T2I-Adapter)', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ctl-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The Latent Diffusion & Stable Diffusion lesson, above all its section on cross-attention, where every image position reads the words of a prompt; the Classifier-Free Guidance lesson’s rule for combining two predictions with a scale s; the DDPM lesson’s noise predictor and its loss; and the chain rule for a product of weights.">Take a text-to-image model that already works, freeze it, and teach it a second kind of condition from a small set of pairs: a picture that says where things go, through a trainable copy joined by layers that start at zero, or a picture that says what things look like, through a second set of attention keys and values.</LessonIntro>

<Prose opening="exploration">The six labs run in your browser. The one with a single number per layer and the one with four attention tokens compute their results as you move the controls. The other four show results saved by the lesson’s programs, which train small models on 8 × 8 digits. Change one control at a time and read the line of text below the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 5 and 8: the condition and its score, the ControlNet branch, why a layer that starts at zero still learns, the comparison with training from scratch and with plain fine-tuning, and the strength setting. Sections 6 and 7 add the two adapters, section 9 combines controls, section 10 maps everything to the diffusers library, and section 11 follows the idea to newer models.</Prose>

<H2>{"1. What a prompt cannot say"}</H2>
<Prose>“A dancer with the left arm raised, the right foot forward, seen slightly from below” takes a sentence, and a text-to-image model will still draw a different pose every time. A stick figure takes two seconds to draw and leaves no doubt. This lesson is about models that accept the stick figure.</Prose>
<Prose>The <a href={ldm('#7-conditioning-by-cross-attention')}>latent diffusion lesson</a> conditions its noise predictor on a prompt by cross-attention: each image position forms a query and reads a weighted average of the word vectors. The words carry no positions in the image. Nothing in “a four” says where the vertical stroke stands or how wide the open top is, so the model is right to draw any four it has seen. To fix the layout you would need a sentence per pixel.</Prose>
<Prose>A <strong>spatial condition</strong> says it directly: a second picture, aligned with the one to be generated, such as an edge drawing, a depth map, a segmentation map or a pose skeleton. This lesson uses the smallest version. The images are the 8 × 8 handwritten digits, and the condition <M>{"c"}</M> is a <strong>stroke map</strong>: 1 where a pixel is at least half ink, 0 elsewhere. It keeps the shape and drops the grey levels, so the model still has something to fill in.</Prose>
<Prose>The base model is a small U-Net that turns prompts such as “a four” into digits. It is trained like the latent diffusion lesson’s prompt model but directly on pixels, so that the map and the image share one grid. The drawing shows five real fours from images it never saw, their maps, and what the base model draws when asked for “a four” five times.</Prose>
<ConditionFigure />
<Prose>To score a sample against a requested map, extract the sample’s own stroke map and compare the two. The <strong>overlap</strong> (intersection over union) counts the pixels that are ink in both maps and divides by the pixels that are ink in either:</Prose>
<Equation>{"\\text{overlap}=\\frac{\\lvert\\,\\text{ink in both}\\,\\rvert}{\\lvert\\,\\text{ink in either}\\,\\rvert}"}</Equation>
<Prose>In the first column 14 pixels are ink in both and 31 in either, so the overlap is <M>{"14/31=0.45"}</M>. A perfect copy of the map scores 1. What does no control at all score? <Id>{"base_model.py"}</Id> trains the base model, asks it for the digit of each of the 540 held-out images by prompt, and compares each sample with the map of that image.</Prose>
<Program file="base_model.py" />
<Output file="base-model-output.txt">{`base model: 197,433 parameters
ink share of a held-out stroke map: 0.324

540 samples, one per held-out image, asked for by prompt only
guidance   digit read as asked   Frechet   overlap with that image's map
s = 1      0.972                  0.51     0.573
s = 2      1.000                  1.50     0.600
s = 4      1.000                  3.69     0.611

overlap between the maps of two real held-out images
same digit: 0.581   different digits: 0.415

training took 18 minutes (varies from machine to machine)`}</Output>
<Prose>The program reports three things. The digit is almost always the one asked for, 97.2% at guidance scale 1. The <strong>Fréchet distance</strong>, the latent diffusion lesson’s measure of how far a set of samples is from real images (lower is better), is 0.51, close to the 0.44 that lesson measured for real training images. And the overlap with the requested image’s map is 0.573, about what two real images of the same digit share, 0.581. That is the baseline: any overlap near 0.58 means the model knew the digit and nothing more. Raising the guidance scale makes the digit certain but lifts the overlap only to 0.611, and moves the samples away from the real images. A louder prompt is not a more precise one.</Prose>


<H2>{"2. Add a condition without breaking the model"}</H2>
<Prose>The obvious way to add <M>{"c"}</M> is to feed it to the network as an extra input channel and keep training. For a large model that has two problems. The pairs of images and conditions are scarce: the ControlNet paper notes that the largest datasets for many conditions hold about 100,000 examples, against the 5 billion images of LAION-5B behind Stable Diffusion. And every weight of the model moves while it learns from those few pairs, so it can overfit them and forget what it knew.</Prose>
<Prose>Zhang, Rao and Agrawala (2023) keep both the old model and its knowledge. Their <strong>ControlNet</strong> does three things to a block <M>{"F(\\cdot\\,;\\Theta)"}</M> of a trained network:</Prose>
<ol><li><strong>Lock</strong> the block: its weights <M>{"\\Theta"}</M> never change again.</li>
<li>Make a <strong>trainable copy</strong> with weights <M>{"\\Theta_c"}</M>, which starts equal to <M>{"\\Theta"}</M> and receives the condition as well as the block’s input.</li>
<li>Join the copy to the locked block with <strong>zero convolutions</strong> <M>{"\\mathcal Z"}</M>: 1 × 1 convolutions whose weights and biases start at zero. A 1 × 1 convolution mixes the channels at each position and does not look at its neighbours.</li></ol>
<Prose>Let <M>{"x"}</M> be the block’s input and <M>{"y_c"}</M> the output of the pair. The paper’s equation 2, with the copy’s input written on its own line as <M>{"h"}</M>, is</Prose>
<Equation>{"\\begin{aligned}h&=x+\\mathcal Z(c;\\Theta_{z1})\\\\ y_c&=F(x;\\Theta)\\\\ &\\quad+\\mathcal Z\\big(F(h;\\Theta_c);\\,\\Theta_{z2}\\big)\\end{aligned}"}</Equation>
<Prose>Before the first update both <M>{"\\mathcal Z"}</M> terms are exactly zero. The inner one leaves the copy’s input as <M>{"x"}</M>, so the copy computes what the locked block computes. The outer one multiplies that by zero, so <M>{"y_c=F(x;\\Theta)"}</M>: the new network makes the same prediction as the old one, whatever the map says. Training starts from a model that already draws good digits, and no random, untrained layer ever adds noise to it.</Prose>
<Prose>The same construction is applied to a whole U-Net at once. Only the encoder and the middle block are copied; the copy’s outputs are added to the skip connections and to the middle block’s output, where the locked decoder picks them up. The drawing shows it for the lesson’s small network.</Prose>
<WiringFigure />
<Prose>The base network has 197,433 weights, all locked. The copy, a small convolution that reads the map, and four zero convolutions make 125,128 trainable ones. In Stable Diffusion the picture is the same with more blocks: the copy covers the 12 encoder blocks and the middle block, and its 13 outputs go to the 12 skip connections and the middle. There the condition is a 512 × 512 picture and the network works on a 64 × 64 latent, so a small convolutional encoder first shrinks the picture to 64 × 64.</Prose>
<Prose>Why copy the encoder instead of attaching a fresh network? The copy already turns noisy images into useful features, so it only has to learn what the map changes. Why leave the decoder uncopied? It costs less, and the locked decoder already knows how to turn encoder features into a prediction; the copy only shifts those features.</Prose>

<H2>{"3. Why a layer that starts at zero still learns"}</H2>
<Prose>A network whose weights are all zero does not train, so zero convolutions look like a mistake. The answer is in which factor of the gradient is zero. Take one weight: <M>{"y=z\\,h"}</M>, with weight <M>{"z"}</M> and input <M>{"h"}</M>. Then</Prose>
<Equation>{"\\frac{\\partial y}{\\partial z}=h,\\qquad \\frac{\\partial y}{\\partial h}=z"}</Equation>
<Prose>At <M>{"z=0"}</M> the second derivative is zero, but the first is not, as long as the input <M>{"h"}</M> is nonzero. A zero convolution’s input is the output of the trained copy, which is nonzero from the start. So the zero layer itself learns at the first update; only what lies behind it has to wait.</Prose>
<Prose>Follow it through one number per layer. The locked block is a weight of 0.5, its copy is <M>{"u=0.5"}</M>, the output zero layer is <M>{"z=0"}</M> and the input zero layer is <M>{"a=0"}</M>:</Prose>
<Equation>{"\\begin{aligned}y&=0.5\\,x+z\\,u\\,(x+a\\,c),\\\\ L&=\\tfrac12\\,(y-1.5)^2\\end{aligned}"}</Equation>
<Prose>With input <M>{"x=1"}</M> and condition <M>{"c=2"}</M>, the output is <M>{"y=0.5"}</M> and the error is <M>{"y-1.5=-1"}</M>. The three gradients are</Prose>
<Equation>{"\\begin{aligned}\\frac{\\partial L}{\\partial z}&=-1\\cdot u\\,(x+a\\,c)=-1\\cdot0.5\\cdot1=-0.5,\\\\ \\frac{\\partial L}{\\partial u}&=-1\\cdot z\\,(x+a\\,c)=0,\\\\ \\frac{\\partial L}{\\partial a}&=-1\\cdot z\\,u\\,c=0.\\end{aligned}"}</Equation>
<Prose>One step of gradient descent with learning rate 0.2 moves only <M>{"z"}</M>, to <M>{"0.1"}</M>. Now <M>{"y=0.5+0.1\\cdot0.5=0.55"}</M>, the error is <M>{"-0.95"}</M>, and every factor is nonzero: the gradients are <M>{"-0.475"}</M> for <M>{"z"}</M>, <M>{"-0.95\\cdot0.1\\cdot1=-0.095"}</M> for <M>{"u"}</M> and <M>{"-0.95\\cdot0.1\\cdot0.5\\cdot2=-0.095"}</M> for <M>{"a"}</M>. From the second update on, the condition is being learned.</Prose>
<Prose><strong>Which weights of the branch receive a gradient, update by update?</strong> Move the slider from 0 to 1 and watch the orange numbers. Then start with both <M>{"z"}</M> and <M>{"u"}</M> at zero.</Prose>
<ZeroLab />
<Prose>With <M>{"z=u=0"}</M> nothing ever moves: each weight’s gradient contains the other as a factor. That is the network that does not train. ControlNet avoids it because exactly one factor in each product is zero, and the other is a trained copy. Starting with <M>{"z=1"}</M> also learns, but its first output is 1, not the locked model’s 0.5: the branch disturbs the model before it has learned anything.</Prose>
<Prose><Id>{"zero_conv.py"}</Id> repeats this table with automatic differentiation and then measures the real network of section 2: how much the branch changes the prediction before training, and how large the gradient is in each of its parts at the first four updates.</Prose>
<Program file="zero_conv.py" />
<Output file="zero-conv-output.txt">{`one number per layer: y = 0.5 x + z u (x + a c), loss = (y - 1.5)^2 / 2, learning rate 0.2
update     z       u       a       y     dL/dz   dL/du   dL/da
  0     0.0000  0.5000  0.0000  0.5000 -0.5000  0.0000  0.0000
  1     0.1000  0.5000  0.0000  0.5500 -0.4750 -0.0950 -0.0950
  2     0.1950  0.5190  0.0190  0.6051 -0.4821 -0.1811 -0.1811
  3     0.2914  0.5552  0.0552  0.6797 -0.5058 -0.2655 -0.2655
  4     0.3926  0.6083  0.1083  0.7906 -0.5251 -0.3389 -0.3389

ControlNet around the trained base model, before any update: largest change of the prediction 0.0e+00
the same with randomly initialised 1 x 1 convolutions: 1.1e+00

size (norm) of the gradient in each part, plain gradient descent, one fixed batch
update     output zero convolutions             trainable copy     input zero convolution                map encoder
  0                        2.64e-02                   0.00e+00                   0.00e+00                   0.00e+00
  1                        2.44e-02                   8.15e-05                   2.79e-05                   0.00e+00
  2                        2.27e-02                   1.47e-04                   5.09e-05                   1.97e-10
  3                        2.13e-02                   2.02e-04                   7.01e-05                   7.88e-10`}</Output>
<Prose>The first table is the hand calculation, continued. In the real network the branch changes the prediction by exactly 0 before training; with random joins it moves some pixel’s prediction by 1.1, more than the standard deviation of the noise it should predict. The second table shows the parts waking up in order. At update 0 only the output zero convolutions have a gradient. At update 1 the copy and the input zero convolution follow. The map encoder sits behind both zero layers, so it has to wait until update 2. Two or three updates out of thousands is a small price.</Prose>

<H2>{"4. Train the branch"}</H2>
<Prose>Training changes less than the wiring. The loss is the <a href={ddpm('#6-the-training-loss-and-the-bound-behind-it')}>DDPM loss</a>, the target is still the noise, and the prompts are still dropped one time in ten so that <a href={cfg('#4-one-network-two-models')}>classifier-free guidance</a> keeps working. The network receives one more input, and the optimiser receives only the branch’s weights:</Prose>
<Equation>{"L=\\mathbb E_{x_0,\\,c,\\,\\varepsilon,\\,t}\\Big[\\big\\lVert\\varepsilon-\\varepsilon_\\theta(x_t,\\,t,\\,\\text{prompt},\\,c)\\big\\rVert^2\\Big]"}</Equation>
<Prose>The condition <M>{"c"}</M> is computed from the training image itself, here by thresholding, in real systems by an edge, depth or pose detector. That makes pairs cheap: any captioned image gives one. The core file has the base network, the ControlNet branch, the adapter of section 6, training and sampling. Read <Id>{"ControlNet"}</Id> first; it is the equation of section 2 in a few lines.</Prose>
<Program file="control_core.py" />
<FlowCheck prompt="Training needs gradients for the branch. Can the locked decoder be run without tracking gradients to save memory?"><Prose>No. The loss sits behind the decoder, so its gradient has to pass through the decoder to reach the branch. Locked means its weights are not updated, not that it is skipped in the backward pass. The locked encoder is different: no trained weight lies before it, so it needs no backward pass here.</Prose></FlowCheck>

<H2>{"5. Does the lock help? Five ways compared"}</H2>
<Prose>Now test the design against simpler ones. The setting is the one ControlNet is meant for: a base model that has seen a lot, and few pairs. <Id>{"compare.py"}</Id> gives every variant the same 200 pairs of images and maps, all from the digits 0 to 4. The base model knows ten digits, so the digits 5 to 9 show what happens outside the pairs. The variants are:</Prose>
<ul><li><strong>From scratch:</strong> a network with two input channels, image and map, and random weights.</li>
<li><strong>Fine-tuned, no lock:</strong> the base model with a map channel added, whose new weights start at zero; all weights are trained.</li>
<li><strong>Copy, random joins:</strong> the ControlNet wiring with ordinary small random weights in the 1 × 1 convolutions.</li>
<li><strong>Copy, zero joins:</strong> ControlNet.</li>
<li><strong>Adapter:</strong> the small side network of section 6.</li></ul>
<Prose>Each is trained three times with different pairs, starting weights and noise, and asked for the 540 held-out maps with matching prompts.</Prose>
<Prose><strong>Which way of adding the condition learns it, and what does it do to the digits the pairs left out?</strong> Compare the two groups of digits at 1,000 updates, then set the measure to the Fréchet distance.</Prose>
<CompareLab />
<Prose>All five learn to follow the map. The base model with its prompt alone starts at an overlap of 0.576 and 0.569; after 1,000 updates every variant is at 0.79 or more in both groups of digits. The two groups of digits differ less than one might fear: with a map in hand, even the fine-tuned network draws digits it has no pairs for.</Prose>
<Prose>The starting point separates them. Training from scratch is behind in quality throughout: at 1,000 updates it follows the maps fairly well, but only 70% to 75% of its fives to nines are read as the digit asked for, against 96% to 97% for everything built on the base model. 200 pairs are too few to learn drawing and control together.</Prose>
<Prose>Now the zero joins. At update 0 the copy with zero joins is the base model, number for number, while the one with random joins, measured for one seed, starts at a Fréchet distance of 13.4 and 10.3. But the damage is gone after 100 updates, and at 1,000 the two overlap: 0.907 to 0.910 against 0.905 to 0.914 on the digits 0 to 4. On this small model zero joins buy a clean start, not a better end. </Prose>
<Prose>The ControlNet paper saw a lasting difference on Stable Diffusion. With random joins, performance fell to about that of ControlNet-lite, a light version with a single convolution in place of each copied block; the authors conclude that the copy’s pretrained weights are destroyed during training. The light version is far from useless. Its weakness shows when the prompt is missing or says too little, and in the paper’s user study on sketches it was ranked a little lower: 3.93 against 4.22 out of 5 for quality, and 4.09 against 4.28 for following the condition.</Prose>
<Program file="compare.py" />
<Output file="compare-output.txt">{`                          overlap with map   read as asked     Frechet distance
variant     update seed    0-4    5-9        0-4    5-9        0-4    5-9
base, prompt     0    -    0.576  0.569    0.975  0.969     0.85   0.78
scratch          0    1    0.230  0.225    0.146  0.077    49.46  65.03
scratch        100    1    0.473  0.435    0.500  0.281    22.43  32.42
scratch        300    1    0.670  0.628    0.704  0.485    11.03  17.93
scratch       1000    1    0.843  0.790    0.882  0.700     2.19   5.37
scratch        100    2    0.504  0.469    0.525  0.319    18.29  32.50
scratch        300    2    0.669  0.635    0.725  0.515    11.20  19.38
scratch       1000    2    0.864  0.863    0.896  0.746     2.05   4.71
scratch        100    3    0.466  0.431    0.493  0.288    24.86  41.51
scratch        300    3    0.645  0.613    0.700  0.477    14.69  28.36
scratch       1000    3    0.839  0.814    0.896  0.712     3.13   8.26
fine-tune        0    1    0.576  0.569    0.975  0.969     0.85   0.78
fine-tune      100    1    0.672  0.658    0.993  0.977     1.11   0.70
fine-tune      300    1    0.785  0.773    0.996  0.977     0.88   0.54
fine-tune     1000    1    0.905  0.894    0.993  0.965     0.52   0.50
fine-tune      100    2    0.681  0.662    0.986  0.985     1.27   0.86
fine-tune      300    2    0.792  0.777    0.996  0.973     1.06   0.61
fine-tune     1000    2    0.902  0.894    1.000  0.958     0.57   0.50
fine-tune      100    3    0.674  0.656    0.986  0.977     1.07   0.86
fine-tune      300    3    0.796  0.780    0.996  0.973     0.89   0.54
fine-tune     1000    3    0.903  0.897    0.996  0.965     0.51   0.57
random join      0    1    0.438  0.442    0.939  0.877    13.35  10.30
random join    100    1    0.666  0.656    0.993  0.962     1.09   0.88
random join    300    1    0.784  0.769    0.996  0.985     0.91   0.67
random join   1000    1    0.906  0.884    0.986  0.973     0.41   0.50
random join    100    2    0.654  0.630    0.986  0.981     1.35   1.01
random join    300    2    0.778  0.757    0.996  0.981     1.15   0.80
random join   1000    2    0.905  0.878    0.986  0.969     0.47   0.44
random join    100    3    0.700  0.678    0.993  0.973     1.06   0.88
random join    300    3    0.815  0.793    0.993  0.973     0.73   0.61
random join   1000    3    0.914  0.893    0.989  0.969     0.38   0.42
ControlNet       0    1    0.576  0.569    0.975  0.969     0.85   0.78
ControlNet     100    1    0.622  0.610    0.989  0.985     1.24   0.97
ControlNet     300    1    0.773  0.752    0.996  0.985     0.91   0.69
ControlNet    1000    1    0.909  0.891    0.986  0.969     0.35   0.33
ControlNet     100    2    0.615  0.603    0.986  0.985     1.26   0.95
ControlNet     300    2    0.764  0.746    1.000  0.988     1.08   0.86
ControlNet    1000    2    0.907  0.891    0.982  0.969     0.37   0.39
ControlNet     100    3    0.647  0.632    0.989  0.988     1.12   0.88
ControlNet     300    3    0.790  0.772    1.000  0.988     0.82   0.69
ControlNet    1000    3    0.910  0.898    0.989  0.969     0.35   0.36
adapter          0    1    0.591  0.587    0.979  0.981     1.22   1.01
adapter        100    1    0.781  0.769    0.996  0.988     1.64   1.00
adapter        300    1    0.813  0.808    0.996  0.977     1.11   0.68
adapter       1000    1    0.848  0.836    0.996  0.973     0.69   0.48
adapter        100    2    0.768  0.758    1.000  0.988     1.69   0.94
adapter        300    2    0.808  0.800    1.000  0.973     1.21   0.71
adapter       1000    2    0.848  0.836    0.996  0.965     0.73   0.51
adapter        100    3    0.781  0.767    0.996  0.981     1.44   0.88
adapter        300    3    0.816  0.808    1.000  0.973     0.99   0.61
adapter       1000    3    0.848  0.836    0.993  0.969     0.65   0.46

after 1,000 updates, asked by prompt with the map switched off (range over three seeds)
variant       trained weights   read as asked 0-4    5-9             Frechet 0-4       5-9
scratch           197,649      0.339 to 0.532   0.023 to 0.054   5.55 to 7.14   16.70 to 22.18
fine-tune         197,649      0.925 to 0.950   0.815 to 0.827   2.99 to 3.12   3.57 to 3.60
random join       125,128      0.975 to 0.975   0.969 to 0.969   0.85 to 0.85   0.78 to 0.78
ControlNet        125,128      0.975 to 0.975   0.969 to 0.969   0.85 to 0.85   0.78 to 0.78
adapter            18,216      0.975 to 0.975   0.969 to 0.969   0.85 to 0.85   0.78 to 0.78

saved compare.json; the run took 103 minutes (varies from machine to machine)`}</Output>
<Prose>The last table is where the lock pays. It asks for digits by prompt with the map switched off: a blank map for the two networks with a second input channel, which saw blank maps for a tenth of their training examples, and strength 0 for the side networks. The three locked variants still give the base model’s own scores exactly, because at strength 0 they <em>are</em> the base model. The fine-tuned network has slipped: 82% to 83% on the digits its pairs left out, down from 97%, and a Fréchet distance of about 3.6 instead of 0.78. It drew those digits well while a map told it how, and has partly forgotten how to draw them alone.</Prose>
<Prose>Be exact about what this guarantees. The lock protects the base model, which can always be had back by removing the branch. It does not protect the output while the branch is on; that depends on training. And here fine-tuning followed the map as closely as ControlNet did, so with a map always present and no need for the old model, it would have served.</Prose>


<H2>{"6. T2I-Adapter: a side network that runs once"}</H2>
<Prose>The copy in ControlNet is large and, because it reads <M>{"x_t"}</M>, it has to run at every sampling step. Mou and colleagues (2023) asked how little is needed. Their <strong>T2I-Adapter</strong> is a small convolutional network that sees only the condition and returns one feature map for each scale of the locked encoder. These are added to the encoder’s own features:</Prose>
<Equation>{"\\hat F^{\\,i}=F^{\\,i}_{\\text{enc}}+w\\,F^{\\,i}_c,\\qquad i=1,\\dots,4"}</Equation>
<Prose>Here <M>{"F^{\\,i}_{\\text{enc}}"}</M> is the locked encoder’s output at scale <M>{"i"}</M>, <M>{"F^{\\,i}_c"}</M> the adapter’s, and <M>{"w"}</M> a strength that is 1 during training. The lesson’s small model has two scales, so its adapter returns two maps.</Prose>
<AdapterFigure />
<Prose>Because the adapter never sees <M>{"x_t"}</M>, the step or the prompt, its output is the same at every step: it is computed once per image, however many sampling steps follow. The price is that it cannot adjust its correction to what the image looks like so far; only the locked network can. In the paper the full adapter has about 77 million parameters, and smaller versions 18 and 5 million, against 361 million for a ControlNet of the same base model.</Prose>
<Prose>The lesson’s adapter has 18,216 weights, a seventh of the ControlNet’s 125,128. In section 5 it learned faster, reaching an overlap of 0.77 to 0.78 on the digits 0 to 4 after 100 updates where ControlNet was between 0.62 and 0.65. Zero joins alone do not explain that gap: the copy with random joins was only at 0.65 to 0.70 by then. Later the adapter levelled off: 0.848 at 1,000 updates against about 0.91, in all three seeds. That is the trade in small: less to train and to run, a little less control.</Prose>
<Prose>The paper also reports where and when to intervene. Adding the features to the encoder worked better than adding them to encoder and decoder (FID 17.36 against 18.08), and training examples were drawn more often from the noisy steps, because the authors find that the layout of a photograph is decided early in sampling. Section 8 asks when the control is needed on the digits.</Prose>

<H2>{"7. IP-Adapter: an image as the prompt"}</H2>
<Prose>A stroke map says where. Some wishes are about what: this texture, that colour scheme, a person like the one in this photo. A <strong>reference image</strong> expresses them, but it is not aligned with the result pixel by pixel, so adding it to feature maps would be wrong. It is closer to a prompt, and a prompt enters by cross-attention.</Prose>
<Prose>Ye and colleagues (2023) build <strong>IP-Adapter</strong> (image prompt adapter) that way. A frozen image encoder, CLIP’s, turns the reference into one vector; a small trained projection turns the vector into 4 tokens. The simplest next step would be to append them to the text tokens. The paper finds that this works poorly and gives the image its own attention instead. With <M>{"Q"}</M> the queries of the image positions, <M>{"K,V"}</M> the keys and values of the text and <M>{"K',V'"}</M> those of the reference image,</Prose>
<Equation>{"\\begin{aligned}Z&=\\operatorname{softmax}\\!\\Big(\\frac{QK^\\top}{\\sqrt d}\\Big)V\\\\ &\\quad+\\lambda\\,\\operatorname{softmax}\\!\\Big(\\frac{QK'^\\top}{\\sqrt d}\\Big)V'\\end{aligned}"}</Equation>
<Prose>This is <strong>decoupled cross-attention</strong>. Both terms use the same queries. The text term is the locked model’s own, untouched. Only the projection and the matrices that make <M>{"K'"}</M> and <M>{"V'"}</M> are trained, about 22 million parameters for Stable Diffusion 1.5. The scale <M>{"\\lambda"}</M> is 1 in training and free at sampling time; at <M>{"\\lambda=0"}</M> the text-only model is back.</Prose>
<Prose>Two softmaxes instead of one matter because a softmax’s weights always sum to 1. Take one position with two text tokens, scores <M>{"\\ln3"}</M> and 0 and values 2 and −2. Its text weights are 0.75 and 0.25, and it reads <M>{"0.75\\cdot2-0.25\\cdot2=1"}</M>. Now add two image tokens with scores 0 and 0 and values 4 and 0. In their own softmax they get 0.5 each and read 2, so with <M>{"\\lambda=0.5"}</M> the position reads <M>{"1+0.5\\cdot2=2"}</M>. In one shared softmax the four weights are <M>{"\\tfrac12,\\tfrac16,\\tfrac16,\\tfrac16"}</M>, and the text’s contribution falls from 1 to <M>{"\\tfrac12\\cdot2-\\tfrac16\\cdot2=\\tfrac23"}</M>.</Prose>
<Prose><strong>What does the image take away from the text?</strong> Slide the scale to 0 in both settings.</Prose>
<AttendLab />
<Prose>With two softmaxes the text always contributes 1, whatever the scale. With one softmax the image tokens take a third of the weight even when their values are scaled to nothing, so the text is weakened just because an image is present.</Prose>
<Prose><Id>{"image_prompt.py"}</Id> builds this around the lesson’s base model. The frozen encoder is the 64-feature digit reader behind the Fréchet distance, standing in for CLIP: its features say what a digit looks like, not where each stroke is. In training each image is its own reference. For comparison the program also trains the simple version, which feeds the image tokens to the locked text keys and values, inside the text’s softmax.</Prose>
<Program file="image_prompt.py" />
<Output file="image-prompt-output.txt">{`                                    feature   stroke     read as    read as
                                   likeness  overlap   reference   ref. + 5   Frechet
another real image, same digit        0.901    0.581       0.978      0.004      0.13
base, prompt names the digit          0.899    0.564       0.954      0.004      0.54
base, empty prompt                    0.696    0.413       0.087      0.093      1.46

decoupled: 14,528 trained weights
seed 1, empty prompt, scale 1         0.917    0.600       0.813      0.015      0.49
seed 1, prompt ref. + 5, scale 0      0.654    0.397       0.007      0.948      0.60
seed 1, prompt ref. + 5, scale 0.25    0.675    0.411       0.015      0.941      0.69
seed 1, prompt ref. + 5, scale 0.5    0.707    0.433       0.043      0.898      0.99
seed 1, prompt ref. + 5, scale 0.75    0.756    0.467       0.128      0.780      1.56
seed 1, prompt ref. + 5, scale 1      0.814    0.506       0.298      0.565      2.18
seed 1, prompt ref. + 5, scale 1.5    0.897    0.577       0.619      0.256      2.04
seed 2, empty prompt, scale 1         0.918    0.597       0.817      0.022      0.46
seed 2, prompt ref. + 5, scale 0.5    0.711    0.435       0.048      0.887      1.01
seed 2, prompt ref. + 5, scale 1      0.824    0.511       0.343      0.539      2.03
seed 3, empty prompt, scale 1         0.916    0.597       0.804      0.024      0.45
seed 3, prompt ref. + 5, scale 0.5    0.709    0.433       0.039      0.894      0.96
seed 3, prompt ref. + 5, scale 1      0.814    0.509       0.291      0.574      1.94

shared: 8,384 trained weights
seed 1, empty prompt, scale 1         0.921    0.595       0.885      0.015      0.42
seed 1, prompt ref. + 5, scale 0      0.699    0.413       0.081      0.313      2.79
seed 1, prompt ref. + 5, scale 0.25    0.760    0.451       0.180      0.309      1.99
seed 1, prompt ref. + 5, scale 0.5    0.834    0.508       0.452      0.220      1.46
seed 1, prompt ref. + 5, scale 0.75    0.881    0.550       0.694      0.126      1.10
seed 1, prompt ref. + 5, scale 1      0.901    0.572       0.798      0.098      0.99
seed 1, prompt ref. + 5, scale 1.5    0.916    0.595       0.856      0.061      0.84
seed 2, empty prompt, scale 1         0.921    0.596       0.883      0.017      0.41
seed 2, prompt ref. + 5, scale 0.5    0.834    0.508       0.448      0.220      1.44
seed 2, prompt ref. + 5, scale 1      0.897    0.573       0.780      0.120      1.14
seed 3, empty prompt, scale 1         0.921    0.595       0.880      0.020      0.42
seed 3, prompt ref. + 5, scale 0.5    0.831    0.507       0.422      0.235      1.45
seed 3, prompt ref. + 5, scale 1      0.897    0.570       0.774      0.102      1.02
saved image_prompt.json`}</Output>
<Prose>Start with the empty prompt at scale 1, where the reference is the only information. Across three seeds the samples are read as the reference’s digit 80% to 82% of the time, against 9% without a reference. Their stroke overlap with the reference is about 0.60, hardly more than the 0.58 of two real images of the same digit. The image prompt says which kind of digit, not where its strokes lie; for that you need section 2.</Prose>
<Prose>Next, the harder test: the prompt names one digit and the reference shows another.</Prose>
<Prose><strong>Prompt and reference image disagree: which one wins at each scale?</strong> Step from 0 to 1.5 and watch the samples, not only the percentages.</Prose>
<ImageLab />
<Prose>At scale 0 the prompt’s digit is read in 95% of the samples, and at 1.5 the reference’s digit in 62% against 26%. In between the winner changes from sample to sample: at scale 1 it is the prompt’s digit in 57% and the reference’s in 30%. The remaining samples, read as some third digit, go from 4.5% at scale 0 to 13.7% at scale 1 and 12.5% at 1.5. The scale does not blend two wishes that exclude each other; it shifts how often each one is followed. Blending works when they concern different things, such as an object from the text and a style from the image.</Prose>
<Prose>The last block of the output is the simple version. As a pure image prompt it does at least as well, 88% to 89%. Its weakness shows at scale 0 with a contradicting prompt: only 31% of the samples are the digit the prompt names, against 95% for the decoupled version (one seed each). The image tokens carry nothing at scale 0, but they still take their share of the one softmax, as in the example by hand.</Prose>
<Prose>In the paper’s comparison on the COCO validation set, IP-Adapter’s images were closer to the reference than those of a T2I-Adapter for style or a ControlNet for image shuffling (CLIP image similarity 0.828 against 0.648 and 0.616), with the fewest parameters of the three. Its stated limit is that the result resembles the reference in content and style but is not guaranteed to show the same individual, since the reference has been squeezed through one CLIP vector.</Prose>

<H2>{"8. Strength, guidance and timing"}</H2>
<Prose>The branch’s output is added, so it can be scaled. Multiply every residual by a <strong>conditioning strength</strong> <M>{"w"}</M>: 0 gives the base model back, 1 is what training used, and anything else is an extrapolation the network was never trained for. The strength meets the <a href={cfg('#3-guidance-without-a-classifier')}>guidance scale</a> <M>{"s"}</M>, because each guided step makes two predictions, one with the prompt and one with the empty prompt <M>{"\\varnothing"}</M>, and both can receive the control:</Prose>
<Equation>{"\\begin{aligned}\\tilde\\varepsilon&=\\varepsilon_w(x_t,\\varnothing,c)\\\\ &\\quad+s\\,\\big(\\varepsilon_w(x_t,p,c)-\\varepsilon_w(x_t,\\varnothing,c)\\big)\\end{aligned}"}</Equation>
<Prose>Here <M>{"p"}</M> is the prompt and <M>{"\\varepsilon_w"}</M> the network’s prediction at strength <M>{"w"}</M> (the step <M>{"t"}</M> is left out). With the control on both sides, the difference in brackets is about the prompt only, so guidance amplifies the prompt and not the map. With the control on the prompted side only, guidance amplifies both.</Prose>
<Prose><Id>{"strength.py"}</Id> trains a ControlNet and an adapter on all 1,257 pairs, then samples the 540 held-out maps at seven strengths and three guidance scales, once with the matching prompt and once with a prompt that names another digit.</Prose>
<Prose><strong>How do conditioning strength and guidance trade off?</strong> Slide the strength to 2, then make the prompt contradict the map.</Prose>
<StrengthLab />
<Prose>With an agreeing prompt and <M>{"s=1"}</M>, the overlap rises from 0.567 at strength 0 to 0.921 at 1 and 0.969 at 1.5. Beyond that there is little left to gain, 0.974 at strength 2, while the Fréchet distance turns from 0.13 back up to 0.26: the network is now driven harder than in training. A side remark on the numbers: every map here comes from a held-out image, and the Fréchet distance compares with those same images, so following the map lowers it by itself. Compare Fréchet distances between settings, not with the 0.44 of independent real images.</Prose>
<Prose>With a contradicting prompt the strength decides who wins. At <M>{"s=1"}</M> the prompt’s digit is read in 90% of the samples at strength 0.25 and the map’s digit in 83% at strength 1. In between, at 0.5, the winner is split between samples: 59.6% are read as the prompt’s digit, 31.7% as the map’s and 8.7% as another one, against 5.7% read as another at strength 0. The Fréchet distance is highest there, 3.33; the program does not test why.</Prose>
<Program file="strength.py" />
<Output file="strength-output.txt">{`ControlNet 125,128 trained weights, adapter 18,216

1. prompt and map from the same held-out image
                           overlap   read as   Frechet      pixels
                          with map     asked              past 1.1
s = 1, w = 0                 0.567     0.959      0.35       0.007
s = 1, w = 0.25              0.686     0.989      0.40       0.004
s = 1, w = 0.5               0.798     0.983      0.28       0.003
s = 1, w = 0.75              0.871     0.980      0.18       0.002
s = 1, w = 1                 0.921     0.970      0.13       0.002
s = 1, w = 1.5               0.969     0.963      0.13       0.003
s = 1, w = 2                 0.974     0.952      0.26       0.009
s = 2, w = 0                 0.595     1.000      1.23       0.021
s = 2, w = 0.25              0.693     1.000      1.11       0.011
s = 2, w = 0.5               0.787     1.000      0.65       0.006
s = 2, w = 0.75              0.858     0.996      0.35       0.004
s = 2, w = 1                 0.907     0.991      0.21       0.003
s = 2, w = 1.5               0.958     0.978      0.15       0.004
s = 2, w = 2                 0.963     0.963      0.31       0.013
s = 4, w = 0                 0.608     1.000      3.39       0.082
s = 4, w = 0.25              0.681     1.000      2.63       0.046
s = 4, w = 0.5               0.756     1.000      1.61       0.028
s = 4, w = 0.75              0.820     1.000      0.93       0.019
s = 4, w = 1                 0.866     1.000      0.56       0.015
s = 4, w = 1.5               0.914     0.985      0.37       0.015
s = 4, w = 2                 0.914     0.969      0.67       0.031

adapter, s = 1
                           overlap   read as   Frechet      pixels
                          with map     asked              past 1.1
adapter, w = 0.25            0.661     0.981      0.43       0.006
adapter, w = 0.5             0.745     0.983      0.38       0.006
adapter, w = 0.75            0.816     0.976      0.30       0.005
adapter, w = 1               0.865     0.972      0.24       0.005
adapter, w = 1.5             0.931     0.957      0.21       0.009
adapter, w = 2               0.958     0.944      0.28       0.030

2. guidance with the control only in the prompted prediction
                           overlap   read as   Frechet      pixels
                          with map     asked              past 1.1
s = 2, w = 0.25, one side    0.793     1.000      1.02       0.009
s = 2, w = 0.5, one side     0.919     0.996      0.48       0.005
s = 2, w = 1, one side       0.990     0.980      0.28       0.002
s = 4, w = 0.25, one side    0.871     1.000      1.56       0.033
s = 4, w = 0.5, one side     0.966     0.993      0.77       0.018
s = 4, w = 1, one side       0.993     0.978      0.47       0.007

3. a prompt that names another digit than the map's (d + 5, modulo 10)
                 overlap   read as map digit   read as prompt   Frechet
s = 1, w = 0        0.393               0.002            0.941      0.59
s = 1, w = 0.25     0.482               0.048            0.904      1.29
s = 1, w = 0.5      0.611               0.317            0.596      3.33
s = 1, w = 0.75     0.770               0.683            0.226      2.96
s = 1, w = 1        0.871               0.831            0.104      1.75
s = 1, w = 1.5      0.958               0.920            0.028      0.88
s = 1, w = 2        0.971               0.919            0.020      0.77
s = 2, w = 0        0.382               0.000            0.996      1.27
s = 2, w = 0.25     0.440               0.002            0.996      1.11
s = 2, w = 0.5      0.519               0.019            0.976      1.96
s = 2, w = 0.75     0.625               0.265            0.694      4.03
s = 2, w = 1        0.755               0.550            0.370      4.17
s = 2, w = 1.5      0.904               0.826            0.107      2.46
s = 2, w = 2        0.942               0.876            0.054      1.86
s = 4, w = 0        0.373               0.000            1.000      3.25
s = 4, w = 0.25     0.414               0.000            1.000      2.29
s = 4, w = 0.5      0.467               0.000            1.000      1.98
s = 4, w = 0.75     0.525               0.004            0.996      2.67
s = 4, w = 1        0.597               0.141            0.817      4.28
s = 4, w = 1.5      0.747               0.524            0.374      5.26
s = 4, w = 2        0.826               0.722            0.169      4.50

4. s = 1, w = 1, control used only for the steps above a limit (of 1000)
                           overlap   read as   Frechet      pixels
                          with map     asked              past 1.1
steps above 0                0.921     0.970      0.13       0.002
steps above 200              0.797     0.974      0.21       0.004
steps above 400              0.684     0.980      0.29       0.005
steps above 600              0.620     0.974      0.36       0.006
steps above 800              0.589     0.967      0.36       0.006
saved strength.json`}</Output>
<Prose>Part 1 shows guidance working against the map. At strength 1 the overlap falls from 0.921 to 0.907 to 0.866 as <M>{"s"}</M> goes from 1 to 2 to 4, even though prompt and map agree. A likely reason, not tested here, is that guidance pushes towards the typical four, while the map asks for a particular one. Part 2 puts the control on the prompted side only, and the order reverses. At <M>{"s=4"}</M>, half the strength now gives 0.966, more than the full strength gave on both sides, because the difference in the guidance rule contains the map and is multiplied by 4. The ControlNet paper uses this for its hardest case, a map with an empty prompt, and weights the blocks by their resolution, weakest at the finest, to keep it from overshooting.</Prose>
<Prose>The adapter follows the map less closely at equal strength, 0.865 against 0.921 at strength 1, with a seventh of the trained weights and one run per image.</Prose>
<Prose>Part 4 turns the control off partway through sampling, which runs from step 1000 down to 0. Used only for the first 20% of the way, above step 800, the control leaves an overlap of 0.589, hardly more than none; for the first 80% it gives 0.797, and all the way 0.921. So on these digits the late steps matter most. T2I-Adapter’s authors found the opposite emphasis for photographs, whose layout is settled in the early, noisy steps. A likely reason for the difference, not tested here, is what the map contains: on an 8 × 8 grid it goes down to single pixels, and single pixels are settled last. A coarse condition can be released early; a detailed one cannot.</Prose>
<Prose>So the settings form an order of work. Pick the guidance scale for the prompt first. Raise the strength from about 0.5 until the layout holds. Shorten the control’s share of the steps only after testing what your kind of map loses by it. And if prompt and map disagree, fix one of them: no setting makes a good picture of both.</Prose>

<H2>{"9. Two controls at once"}</H2>
<Prose>A pose and a depth map, or edges and a style image, can be used together. ControlNet’s authors simply add the outputs of several branches to the locked model, and T2I-Adapter takes a weighted sum of the adapters’ features. With branches <M>{"j=1,2"}</M>, each with its own condition <M>{"c_j"}</M> and strength <M>{"w_j"}</M>, the residuals <M>{"r_j"}</M> add up:</Prose>
<Equation>{"r=w_1\\,r_1(c_1)+w_2\\,r_2(c_2)"}</Equation>
<Prose>Nothing guarantees that this works: each branch was trained as the only one, and the locked decoder never saw a sum of two. <Id>{"combine.py"}</Id> tests it on a pair of conditions that can agree or not. One ControlNet learns the upper halves of the stroke maps, another the lower halves, separately; sampling adds them.</Prose>
<Prose><strong>Do two separately trained controls add up?</strong> Compare each control alone with both, then take the lower half from another digit.</Prose>
<CombineLab />
<Prose>All samples of the lab use the empty prompt, so that no prompt names a digit the maps contradict. With no control at all the overlaps are 0.443 and 0.398. Each control alone fixes its own half and helps the other much less: 0.870 and 0.487 for the upper one, 0.548 and 0.870 for the lower. Added at full strength they reach 0.916 and 0.912, although neither was trained with the other. No strength had to be lowered here, probably because the two halves barely overlap in what they change.</Prose>
<Prose>With the lower half taken from another digit, the sum still obeys: 0.853 and 0.847. But the digit reader seldom recognises the result. It is more than 90% sure for 57.4% of the samples with matching halves and for 18.5% with mismatched ones, and the Fréchet distance rises from 0.28 to 2.47. Each control does its job, and no part of the system checks that the two jobs fit together.</Prose>
<Prose>The first block of the program’s output adds a prompt that names the right digit. With matching halves the reader is then sure for 72.0%, about as often as for real images (72.2%), and the Fréchet distance is 0.15, so naming the digit does part of the work.</Prose>
<Program file="combine.py" />
<Output file="combine-output.txt">{`                                         overlap overlap    reader
both halves from the same image, prompt    upper   lower      sure   Frechet
the held-out images themselves             1.000   1.000     0.722
upper x 0, lower x 0                       0.572   0.540     0.728      0.43
upper x 1, lower x 0                       0.898   0.615     0.765      0.29
upper x 0, lower x 1                       0.656   0.897     0.739      0.35
upper x 0.5, lower x 0.5                   0.807   0.799     0.820      0.28
upper x 1, lower x 1                       0.922   0.919     0.720      0.15
upper x 1.5, lower x 1.5                   0.966   0.960     0.635      0.19

both halves from the same image, empty prompt
upper x 0, lower x 0                       0.443   0.398     0.317      1.30
upper x 1, lower x 0                       0.870   0.487     0.339      0.94
upper x 0, lower x 1                       0.548   0.870     0.328      1.04
upper x 1, lower x 1                       0.916   0.912     0.574      0.28
upper x 1.5, lower x 0.5                   0.964   0.781     0.543      0.38
upper x 0.5, lower x 1.5                   0.792   0.958     0.528      0.54

lower half from an image of another digit (d + 5, modulo 10), empty prompt
upper x 1, lower x 0                       0.870   0.398     0.339      0.94
upper x 0, lower x 1                       0.450   0.868     0.306      1.20
upper x 1, lower x 1                       0.853   0.847     0.185      2.47
upper x 1.5, lower x 0.5                   0.951   0.632     0.256      2.04
upper x 0.5, lower x 1.5                   0.641   0.948     0.265      1.81
saved combine.json`}</Output>
<Prose>Unequal strengths let one control lead: at 1.5 and 0.5 the upper half reaches 0.951 and the lower falls to 0.632. That helps when both conditions describe the same thing and one is unreliable; for halves of different digits it only trades one failure for another. The library guide for real models gives the practical version: mask regions where two controls would compete, and tune one scale per control. T2I-Adapter’s authors also name the weights as something the user has to set by hand.</Prose>


<H2>{"10. In the diffusers library"}</H2>
<Prose>Hugging Face diffusers has all three as ready-made parts. <Id>{"diffusers_bridge.py"}</Id> builds small ones with random weights, so nothing is downloaded, and checks the claims of sections 2, 3 and 9 on the library’s own code. It then counts the parameters of the Stable Diffusion v1.5 shapes without allocating them.</Prose>
<Program file="diffusers_bridge.py" />
<Output file="diffusers-bridge-output.txt">{`diffusers 0.35.2, torch 2.6.0+cu124

1. ControlNetModel.from_unet
   encoder weights equal the U-Net's: True
   residuals for 4 skips and the middle block, largest value 0.0
   largest change of the prediction before training: 0.0e+00
   largest gradient:   output zero convs   copied encoder   last conv of the picture encoder
   update 0:           2.2e-02             0.0e+00          0.0e+00
   update 1:           2.2e-02             1.2e-04          9.3e-05
   update 2:           2.2e-02             2.4e-04          1.9e-04

2. strength, two controls, guess mode
   conditioning_scale=0.5 halves every residual: True
   MultiControlNetModel with scales 0.5 and 0.25 returns their sum: True
   guess_mode multiplies the skips by 0.100, 0.178, 0.316, 0.562

3. parameter counts of the Stable Diffusion v1.5 shapes
   U-Net 860 million, ControlNet 361 million, T2I-Adapter 77 million
   ControlNet outputs: 12 skips + 1 middle block
   IP-Adapter: 16 cross-attention layers, new keys and values 19.2 million, projection of a 1024-number embedding to 4 tokens 3.2 million
   T2I-Adapter feature maps for a 512 x 512 condition: 320x64x64, 640x32x32, 1280x16x16, 1280x8x8`}</Output>
<Prose>The library’s <Id>{"ControlNetModel.from_unet"}</Id> copies the encoder, its residuals start at exactly zero, and at update 0 only the output zero convolutions have a gradient. <Id>{"MultiControlNetModel"}</Id> scales and adds. The counts match the papers: 361 million for a ControlNet against 860 million for the U-Net it steers, 77 million for a full T2I-Adapter, and 19.2 + 3.2 = 22.4 million for IP-Adapter.</Prose>
<Prose>With real weights a control is a few lines. The next listing follows the library’s guides; it was not run for this lesson, because it downloads several gigabytes.</Prose>
<CodeBlock language="python" filename="controlled_photo.py (not run here)">{`import torch
from diffusers import ControlNetModel, StableDiffusionControlNetPipeline
from diffusers.utils import load_image

controlnet = ControlNetModel.from_pretrained("lllyasviel/control_v11p_sd15_canny", torch_dtype=torch.float16)
pipe = StableDiffusionControlNetPipeline.from_pretrained(
    "stable-diffusion-v1-5/stable-diffusion-v1-5", controlnet=controlnet, torch_dtype=torch.float16).to("cuda")
pipe.load_ip_adapter("h94/IP-Adapter", subfolder="models", weight_name="ip-adapter_sd15.bin")
pipe.set_ip_adapter_scale(0.5)                      # lambda: how much the reference image counts

image = pipe(
    "a red armchair in a bright room",
    image=load_image("edges.png"),                  # the spatial condition: an edge map
    ip_adapter_image=load_image("style.png"),       # the reference image
    controlnet_conditioning_scale=0.8,              # w
    guidance_scale=7.5,                             # s
    control_guidance_end=0.6,                       # control only during the first 60% of the steps
    num_inference_steps=50,
).images[0]`}</CodeBlock>
<Prose>By default the pipeline gives the control to both halves of the guidance, as <Id>{"control_null=True"}</Id> does here. <Id>{"guess_mode=True"}</Id> gives it only to the prompted half and scales the 13 outputs from 0.1 at the finest skip to 1 at the middle block; the small model’s four skips and middle in the output follow the same rule. It is meant for empty prompts, where the map alone has to say what the picture is.</Prose>
<Prose>One practical trap is not visible in the code: the condition must look like the ones the network was trained on. An edge ControlNet expects white lines on black, a depth one near-is-bright, and a photograph passed in place of its edge map is simply an input the copy has never seen.</Prose>

<H2>{"11. Deeper: training behaviour, and newer models"}</H2>
<Prose><strong>Sudden convergence.</strong> The ControlNet authors report that their networks do not learn the condition gradually. The images are good throughout, because the locked model makes them, and ignore the condition until, usually within 10,000 steps, the network abruptly starts to follow it. A flat-looking start is therefore not yet a failure; judge a run by the overlap of its samples with the condition, not by the loss alone. They also replace half of the prompts with the empty prompt in training, so that the copy learns to read the content from the condition.</Prose>
<Prose><strong>Measuring and improving adherence.</strong> The overlap of section 1 is the small form of a standard test: extract the condition from the generated image with a detector and compare it with the one requested. ControlNet++ (Li and colleagues, 2024) uses it on photographs and finds real models far from perfect: for segmentation maps on ADE20K, a mean overlap of 32.6% for ControlNet and 12.6% for T2I-Adapter. It then trains on the test itself, comparing the extracted and the requested condition after a single denoising step, and reaches 43.6%. The detector makes mistakes too, so such numbers compare models; they do not reach 100% even for real images.</Prose>
<Prose><strong>A smaller, better connected branch.</strong> In a ControlNet the copy sees the locked network’s state only through <M>{"x_t"}</M> and answers only at the decoder. ControlNet-XS (Zavadski and colleagues, 2023) lets the two encoders exchange features at every block, in both directions. With 55 million parameters instead of 361 million, and randomly initialised, it reports a better FID for depth maps (16.36 against 19.01) and edges (15.13 against 21.18). The joins are still zero convolutions.</Prose>
<Prose><strong>Transformers.</strong> A diffusion transformer has no encoder and decoder with skips to add to. It works on a sequence of tokens, so a condition image can become more tokens in the same sequence, and attention does the rest. OminiControl (Tan and colleagues, 2024) does this for a 12-billion-parameter model with about 0.1% extra weights. Aligned conditions such as edges share the position indices of the image tokens they belong to; a reference object gets shifted ones. The <a href={dit}>diffusion transformers lesson</a> covers the architecture.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"12. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A zero convolution with a bias — core"}</H3>
<Prose>A join computes <M>{"y=F+z\\,h+b"}</M> for one channel at one position, with <M>{"z=0"}</M> and <M>{"b=0"}</M>. The trained copy sends <M>{"h=-0.8"}</M>, and the loss has <M>{"\\partial L/\\partial y=0.6"}</M>. Give the gradients for <M>{"z"}</M>, <M>{"b"}</M> and <M>{"h"}</M>. Take one step of gradient descent with learning rate 0.5. By how much has <M>{"y"}</M> changed, and what gradient reaches <M>{"h"}</M> at the next update if <M>{"\\partial L/\\partial y"}</M> is then 0.25?</Prose>
<details><summary>Hint</summary><Prose>Each gradient is <M>{"\\partial L/\\partial y"}</M> times the derivative of <M>{"y"}</M> with respect to that variable: <M>{"h"}</M>, 1 and <M>{"z"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>For <M>{"z"}</M>: <M>{"0.6\\cdot(-0.8)=-0.48"}</M>. For <M>{"b"}</M>: 0.6. For <M>{"h"}</M>: <M>{"0.6\\cdot0=0"}</M>. After the step <M>{"z=0.24"}</M> and <M>{"b=-0.3"}</M>, so <M>{"y"}</M> has changed by <M>{"0.24\\cdot(-0.8)-0.3=-0.492"}</M>, down, as a positive gradient asks. At the next update <M>{"h"}</M> receives <M>{"0.25\\cdot0.24=0.06"}</M>, and the copy starts to learn. The bias would learn even if <M>{"h"}</M> were zero, but a bias alone cannot carry the condition.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A tidy-looking change — core"}</H3>
<Prose>A colleague puts a ReLU after every output zero convolution, <M>{"y_c=F(x;\\Theta)+\\operatorname{ReLU}(z\\,h+b)"}</M>, “so that the branch can only add”. Before training, does the model still make the old prediction? What happens in training? PyTorch takes the derivative of the ReLU at 0 to be 0. Suggest a repair that keeps the old prediction at the start.</Prose>
<details><summary>Hint</summary><Prose>What is the ReLU’s input before the first update, and which factor does it put in front of every gradient of the branch?</Prose></details>
<details><summary>Solution</summary><Prose>The start is unchanged: the ReLU’s input is 0, so it adds 0. But the gradient of <M>{"z"}</M> is now <M>{"\\partial L/\\partial y\\cdot\\operatorname{ReLU}'(0)\\cdot h=0"}</M>, and so are those of <M>{"b"}</M>, the copy and the input layer. No weight of the branch ever moves, and the model stays the old one while the loss curve looks healthy. Put the nonlinearity before the zero convolution, so that the last operation is a plain linear layer. (An activation with a nonzero slope at 0, such as SiLU, whose slope there is 0.5, would also learn.)</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Text and image tokens by hand — core"}</H3>
<Prose>A position reads three text tokens with scores 0, 0 and <M>{"\\ln2"}</M> and values 1, 3 and −1, and one image token with score <M>{"\\ln4"}</M> and value 5. Compute what it reads with decoupled attention at <M>{"\\lambda=0.6"}</M>, and with one softmax over all four tokens. How much does the text contribute in each case?</Prose>
<details><summary>Hint</summary><Prose>A softmax over a single token gives it the weight 1, whatever its score.</Prose></details>
<details><summary>Solution</summary><Prose>Text weights <M>{"\\tfrac14,\\tfrac14,\\tfrac12"}</M>, so the text reads <M>{"0.25+0.75-0.5=0.5"}</M>. The image’s own softmax gives weight 1 and reads 5. Decoupled: <M>{"0.5+0.6\\cdot5=3.5"}</M>. Shared: the exponentials are 1, 1, 2 and 4, sum 8, so the text contributes <M>{"\\tfrac18+\\tfrac38-\\tfrac28=0.25"}</M>, half of before, the image <M>{"\\tfrac48\\cdot5=2.5"}</M>, and the position reads 2.75. The score of a single image token has no effect in the decoupled form; in the shared one it decides how much text survives.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. What the joins cost — core"}</H3>
<Prose>The 12 skip connections of Stable Diffusion v1.5 have 320 channels (four of them), 640 (three) and 1,280 (five), and the middle block has 1,280. Each has its own 1 × 1 output zero convolution with a bias. How many parameters do the 13 have together? What share is that of the 361 million of a ControlNet?</Prose>
<details><summary>Hint</summary><Prose>A 1 × 1 convolution from <M>{"n"}</M> to <M>{"n"}</M> channels has <M>{"n^2+n"}</M> parameters.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"4\\,(320^2+320)=410{,}880"}</M>; <M>{"3\\,(640^2+640)=1{,}230{,}720"}</M>; <M>{"6\\,(1280^2+1280)=9{,}838{,}080"}</M>. Together 11,479,680, about 3.2% of the ControlNet. Nearly all of its size is the copy.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Pick the mechanism — core"}</H3>
<Prose>For each request, name the kind of control you would use and why: (a) redraw a room photograph in ten styles while every wall and window stays where it is; (b) a poster in the colours and mood of a given painting, any layout; (c) many edge-guided images on a machine where the time per sampling step is the limit; (d) a character from a drawing, in a pose from a stick figure.</Prose>
<details><summary>Hint</summary><Prose>Is the condition aligned with the output pixel by pixel? Does the side network have to run at every step?</Prose></details>
<details><summary>Solution</summary><Prose>(a) A spatial control such as a ControlNet for depth or edges of the photograph, with the style in the prompt; the layout is aligned with the output. (b) An image prompt, IP-Adapter: the painting is not aligned with the poster, and nothing should be copied from its layout. (c) A T2I-Adapter: it runs once per image, while a ControlNet’s copy runs at every step; check that its adherence is good enough. (d) Both: the pose through a ControlNet, the character through an IP-Adapter, with the two strengths tuned together. If it has to be exactly that character, one CLIP vector is unlikely to be enough, and the model needs training on the character itself.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. An empty map — deeper"}</H3>
<Prose>Is “no control” the same as “a blank map”? Run <Id>{"base_model.py"}</Id> and <Id>{"strength.py"}</Id> once, so that <Id>{"base.pt"}</Id> and <Id>{"control.pt"}</Id> exist. Then load both and sample the 540 matching prompts at <M>{"s=1"}</M> with a map of zeros, once at strength 0 and once at strength 1. Predict the share of samples read as the digit asked for, and the share of ink pixels in the samples, before you look. (The ControlNet of <Id>{"strength.py"}</Id> never saw a blank map in training.) What would you change in training if users should be able to leave the map empty?</Prose>
<details><summary>Hint</summary><Prose>Copy the loading lines of <Id>{"strength.py"}</Id>, replace the training by loading <Id>{"control.pt"}</Id> into <Id>{"nets[\"control\"]"}</Id> with <Id>{"load_state_dict"}</Id>, and call <Id>{"sample(eps, sched, matching, torch.zeros_like(maps), w=1, seed=50)"}</Id>. To this network a 0 in the map means something definite about that pixel.</Prose></details>
<details><summary>Solution</summary><Prose>At strength 0 the base model answers: with seed 50, 95.4% read as asked, 31.0% ink (real held-out images: 32.4%), Fréchet distance 0.43. At strength 1 the ink drops to 2.5%, only 44.1% are read as asked, and the Fréchet distance is 48.5. A map of zeros is an instruction, “no ink anywhere”, and the network obeys it against the prompt. Strength 0 removes the branch; a blank map does not. To make a blank map mean “no wish”, blank some of the maps during training while leaving their images as they are, as <Id>{"compare.py"}</Id> does with one in ten, just as dropped prompts teach a model the empty prompt.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2302.05543">Zhang, Rao and Agrawala, Adding Conditional Control to Text-to-Image Diffusion Models</a>. Read section 3.1 after section 2, section 3.3 on training after section 5, and the ablation of figure 8 for the same comparison on photographs.</li>
<li><a href="https://github.com/lllyasviel/ControlNet/blob/main/docs/faq.md">The ControlNet repository’s FAQ</a> has the authors’ own short argument for the gradient of a zero convolution. Read it after section 3.</li>
<li><a href="https://arxiv.org/abs/2308.06721">Ye, Zhang, Liu, Han and Yang, IP-Adapter</a>. Section 3.2 and the comparison of decoupled attention with the simple adapter go with section 7.</li>
<li><a href="https://huggingface.co/docs/diffusers/using-diffusers/controlnet">Hugging Face diffusers, the ControlNet guide</a>: strengths, several controls at once and guess mode, with pictures. Read it after section 10, before you run a real model.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2302.05543">Zhang, Rao and Agrawala (2023), Adding Conditional Control to Text-to-Image Diffusion Models</a>, ICCV 2023: equations 1 to 3 (the locked block, the copy, zero convolutions), section 3.2 (12 encoder blocks and the middle block copied; about 23% more memory and 34% more time per training step), section 3.3 (half of the prompts emptied, sudden convergence), section 3.4 (control and guidance, adding several controls), section 4.2 (Gaussian instead of zero initialisation), table 3.</li>
<li><a href="https://arxiv.org/abs/2302.08453">Mou, Wang, Xie and colleagues (2023), T2I-Adapter</a>: section 3.3 (four scales, weighted sums of adapters), the time-step sampling, the encoder against encoder-and-decoder comparison, the 77, 18 and 5 million parameter versions.</li>
<li><a href="https://arxiv.org/abs/2308.06721">Ye, Zhang, Liu, Han and Yang (2023), IP-Adapter</a>: decoupled cross-attention, 4 tokens from a global CLIP embedding, 22 million parameters, dropping of text and image in training, table 1.</li>
<li><a href="https://arxiv.org/abs/2404.07987">Li and colleagues (2024), ControlNet++</a>: adherence measured on extracted conditions, the one-step consistency reward, the ADE20K numbers of section 11.</li>
<li><a href="https://arxiv.org/abs/2312.06573">Zavadski, Feiden and Rother (2023), ControlNet-XS</a>: feature exchange in both directions, 55 million parameters, FID for depth and edges.</li>
<li><a href="https://arxiv.org/abs/2411.15098">Tan and colleagues (2024), OminiControl</a>: condition tokens in a diffusion transformer, shared and shifted positions, about 0.1% extra parameters.</li>
<li><a href="https://huggingface.co/docs/diffusers/using-diffusers/controlnet">Hugging Face diffusers</a>, the ControlNet and <a href="https://huggingface.co/docs/diffusers/using-diffusers/ip_adapter">IP-Adapter</a> guides. The bridge program ran version 0.35.2, whose source was read for the defaults named in section 10.</li>
<li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">UCI Optical Recognition of Handwritten Digits</a> (Alpaydin and Kaynak, CC BY 4.0), shipped with scikit-learn as <code>load_digits</code>; <a href={files + 'data-provenance.md'}>about the data</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now say what a spatial condition adds to a prompt and score how well a sample follows it; write the ControlNet equation and show that the first prediction is unchanged; compute by hand why a layer that starts at zero receives a gradient, and name the case in which it would not; explain what the lock protects and what it does not; tell a ControlNet, a T2I-Adapter and an IP-Adapter apart by what they read, where they join and how often they run; choose a strength together with a guidance scale; and add two controls, knowing what happens where they disagree.</Prose>
<Prose>Related lessons: <a href={ldm('#7-conditioning-by-cross-attention')}>Latent Diffusion &amp; Stable Diffusion</a> has the cross-attention that IP-Adapter doubles, and <a href={cfg('#5-what-guidance-does-to-the-samples')}>Classifier-Free Guidance</a> the scale that strength interacts with. <a href={editing}>Image &amp; Video Editing with Generative Models</a> starts from an existing image instead of a map and changes part of it. <a href={dit}>DiT (Diffusion Transformers)</a> covers the architecture that takes conditions as extra tokens, and <a href={metrics}>Evaluation Metrics for Generative Models</a> the scores behind “good” and “adherent”.</Prose></section>
</div> };

