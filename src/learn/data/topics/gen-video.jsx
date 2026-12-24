import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/gen-video-reading-flow/GvShared.jsx';
import { ClipFigure, ConditionFigure, DetourFigure, InflateFigure, LevelsFigure, PatchFigure, PipelineFigure, SoundFigure } from '../../components/lesson-labs/gen-video-reading-flow/GvFigures.jsx';
import { AttentionLab, BudgetLab, CausalLab, CompareLab, RolloutLab, ShiftLab } from '../../components/lesson-labs/gen-video-reading-flow/GvLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/gen-video/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const gen = (id, hash = '') => `/learn/path/full-curriculum/${id}?module=generative-models${hash}`;
const deep = (id, hash = '') => `/learn/path/full-curriculum/${id}?module=deep-learning-fundamentals${hash}`;
const dit = (hash = '') => gen('dit-diffusion-transformers', hash);
const ldm = (hash = '') => gen('latent-diffusion-stable-diffusion', hash);
const cfg = (hash = '') => gen('classifier-free-guidance-cfg', hash);
const flows = (hash = '') => gen('rectified-flow-flow-matching', hash);
const metrics = (hash = '') => gen('evaluation-metrics-for-generative-models-fid-is-clip-score', hash);
const editing = (hash = '') => gen('image-video-editing-with-generative-models-inpainting-instructpix2pix', hash);
const control = gen('controllable-generation-controlnet-ip-adapter-t2i-adapter');
const consistency = gen('consistency-models-distillation');
const vision = (id, hash = '') => `/learn/path/full-curriculum/${id}?module=nlp-cv-multimodal${hash}`;
const opticalFlow = vision('optical-flow-video-understanding');
const anyToAny = vision('any-to-any-models-unified-multimodal-generation');
const audioCodecs = vision('audio-synthesis-fundamentals-vocoders-wavenet-neural-audio-codecs');
const sora = '/learn/path/full-curriculum/sora?module=landmark-models';

export const sections = [["1-a-clip-must-hold-still-and-move", "1. A clip must hold still and move"], ["2-time-becomes-an-axis", "2. Time becomes an axis"], ["3-shrink-the-clip-a-causal-video-autoencoder", "3. Shrink the clip: a causal video autoencoder"], ["4-which-tokens-may-look-at-which", "4. Which tokens may look at which"], ["5-start-from-an-image-model", "5. Start from an image model"], ["6-an-experiment-the-same-budget-with-and-without-time", "6. An experiment: the same budget, with and without time"], ["7-what-training-at-scale-adds", "7. What training at scale adds"], ["8-longer-than-one-clip", "8. Longer than one clip"], ["9-judge-a-video-model", "9. Judge a video model"], ["10-what-is-published-and-what-is-not", "10. What is published, and what is not"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Video Generation Architectures & Training', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="gv-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites={<>The DiT lesson: a noisy latent cut into tokens, and transformer blocks told the noise level. The Latent Diffusion lesson: an autoencoder that shrinks a picture before a diffusion model draws it. The Rectified Flow & Flow Matching lesson: a network that predicts the velocity from noise to data, followed in small steps. Attention with queries, keys and values. <a href={cfg()}>Classifier-free guidance</a> helps in section 7.</>}>Turn a model that draws pictures into one that draws clips: shrink the clip so that it can be computed at all, decide which frames may look at which, train it so that things both move and stay themselves, and find out whether it worked.</LessonIntro>

<Prose>A five-second clip is 81 pictures shown quickly. An image model can draw 81 pictures. Ask it for “a dog runs on a beach” 81 times and every picture may be good, yet it is a different dog each time. What has to change so that it is one dog, running?</Prose>
<Prose opening="route">For a first pass, read sections 1 to 4, 6 and 9: what a clip demands, its shapes and tokens, the video autoencoder, the kinds of attention, an experiment you can run, and how clips are judged. Section 5 starts from an image model, section 7 covers training at scale and, as a deeper part, sound, section 8 long clips, and section 10 the published systems.</Prose>

<H2>{"1. A clip must hold still and move"}</H2>
<Prose>Here is a video small enough to train on an ordinary processor. One handwritten digit slides to the left or to the right through a frame of 8 × 12 pixels, one pixel per frame, and turns round at the edges. A clip has eight frames. The first strip is such a clip. The three others are damaged copies of it.</Prose>
<ClipFigure />
<Prose>The frozen clip is perfectly steady, and it is not a video. The shuffled one has eight real frames and no motion that makes sense. In the last one the motion is right, but the digit is another person’s drawing in every frame. So a clip has to satisfy two demands: whatever moves must stay <strong>the same thing</strong> from frame to frame, and it must really <strong>move</strong>, in a plausible way. The first demand is called temporal consistency.</Prose>
<Prose>In this small world both can be measured. Take two neighbouring frames, slide the first by up to four pixels either way, and keep the shift that matches the second best. That gives three numbers:</Prose>
<ul><li><strong>Flicker:</strong> the root mean square difference that is left after the best shift, with pixels from 0 (black) to 1 (white). In a real clip it is 0.</li><li><strong>Distance:</strong> the size of the shift, in pixels per frame. In a real clip it is 1.</li><li><strong>One-pixel moves:</strong> the share of frame pairs whose shift is exactly one pixel. In a real clip it is 100%.</li></ul>
<Prose>The frozen clip has flicker 0, like the real one, but distance 0. The shuffled clip also has flicker 0, because every frame is the same digit somewhere else, but only 44% of its moves are one pixel. The redrawn digit keeps its path, at a distance of 0.99, but flickers, at 0.213, and that also blurs the match: 80% of its moves are measured as one pixel. The share of one-pixel moves is below 100% for all three, so it tells that something is wrong. It takes the other two to tell what: a clip that stands still, a clip that jumps, or a digit that changes. So this lesson reports them together. The <a href={editing('#9-video-the-same-edit-in-every-frame')}>video section of the Image &amp; Video Editing lesson</a> uses the same idea of flicker for edited clips. Here we generate clips from nothing but noise and a class.</Prose>
<Prose>The shared code holds the clips, the network and these measures. Read <Id>{"make_clips"}</Id> and <Id>{"follow"}</Id> now; the network belongs to section 4.</Prose>
<Program file="clip_core.py" />

<H2>{"2. Time becomes an axis"}</H2>
<Prose>A colour picture is a block of numbers with a height, a width and 3 channels. A clip has one more axis, time, with <M>{"F"}</M> frames: its shape is <M>{"F\\times H\\times W\\times3"}</M>. Take 81 frames of 480 × 832 pixels, about five seconds at 16 frames per second:</Prose>
<Equation>{"81\\cdot480\\cdot832\\cdot3=97{,}044{,}480\\ \\text{numbers}"}</Equation>
<Prose>A model that generates all of them follows the same path as <a href={ldm('#2-two-stages-compress-once-then-diffuse')}>latent diffusion</a> for pictures. An autoencoder, trained first and then fixed, shrinks the clip to a small block, the <strong>latent</strong>. A transformer learns to turn noise into latents. The decoder turns a finished latent into frames.</Prose>
<PipelineFigure />
<Prose>Follow the numbers down the drawing. This autoencoder divides height and width by 8, and time by 4, except that the first frame is kept apart; section 3 explains why. So 81 frames, which is 1 + 80, become <M>{"1+80/4=21"}</M> latent frames, each of 60 × 104 positions with 16 channels. That is 2,096,640 numbers, 46 times fewer than the pixels.</Prose>
<Prose>The transformer reads a list, so the latent is cut into <strong>space-time patches</strong>, blocks that are 1 latent frame deep, 2 positions high and 2 wide. Each block becomes one token through one learned linear map, as in <a href={dit('#1-cut-the-noisy-grid-into-tokens')}>DiT</a>. A latent frame gives <M>{"30\\times52=1560"}</M> tokens and the clip</Prose>
<Equation>{"21\\cdot1560=32{,}760\\ \\text{tokens.}"}</Equation>
<Prose>One 1024 × 1024 picture under the same rules gives 4,096.</Prose>
<Prose>Here is the cut on a latent small enough to draw. Follow the white patch to its place in the list.</Prose>
<PatchFigure />
<Prose>The four positions of the patch, with all their channels, have become one token. In the list nothing shows any more that its neighbours on the left and right belong to the same frame, or that the patch right above it stands three tokens earlier. So a token needs an address, and it has three parts now: which frame, which row, which column. Many video models give a part of every query and key to each of the three and rotate it by that coordinate, a three-axis form of <a href={deep('positional-encodings-sinusoidal-learned-rope-alibi')}>RoPE</a>.</Prose>
<Prose>Without the autoencoder, patches of 2 × 2 pixels would make 8,087,040 tokens. So the first thing a video model needs is a good way to make a clip smaller.</Prose>
<FlowCheck prompt="A clip has 49 frames and the autoencoder divides time by 4. How many latent frames are there, and why does a clip of 48 frames not fit the pattern?">49 is 1 + 48, so there are 1 + 12 = 13. With 48 frames, 47 would follow the first one, and 47 is not a multiple of 4. That is why video models ask for lengths such as 49, 81 or 121.</FlowCheck>

<H2>{"3. Shrink the clip: a causal video autoencoder"}</H2>
<Prose>Encoding every frame with an image autoencoder already divides height and width by 8. It has two weaknesses. Neighbouring frames are nearly the same, and nothing uses that. And each frame is decoded without knowledge of its neighbours, so fine texture shimmers. The CogVideoX report measures the second: its baseline, an image autoencoder, has a flicker score of 93.2, on a scale of its own where lower is better, and the video autoencoder it chose has 86.3. The two also differ in the number of channels, 4 and 16.</Prose>
<Prose>A video autoencoder, in code and reports often called a video VAE, therefore uses <strong>3D convolutions</strong>, whose small windows cover time as well as height and width, and some of its layers take two steps in time at once. Along time, a layer with a window of 3 combines three neighbouring frames. At the start of the clip there are no earlier frames, so something must be padded in. There are two choices:</Prose>
<ul><li><strong>Ordinary padding</strong> adds a frame at each end, and an output looks at one frame before it and one after it.</li><li><strong>Causal padding</strong> adds two frames before the clip and none after it. An output looks only at its own frame and earlier ones.</li></ul>
<Prose>Stack three such layers, of which the last two halve the time axis, and 17 frames become 5 latent frames.</Prose>
<Prose><strong>Which of the 17 frames can a latent frame know about?</strong> Start with latent frame 1 and switch the padding, then look at latent frame 4.</Prose>
<CausalLab />
<Prose>With causal padding, latent frame 1 has seen frame 1 and nothing else. Latent frame 2 has seen up to frame 5, latent frame 3 up to frame 9. Every further latent frame stands for four more frames. Three useful things follow.</Prose>
<ul><li><strong>A picture is a clip with one frame.</strong> It becomes exactly the latent frame that would start a clip. The same autoencoder, and then the same transformer, can train on pictures and on clips. This is the reason that MAGVIT-v2 and Wan give for treating the first frame apart.</li><li><strong>A long clip can be encoded in pieces.</strong> A layer needs only the last two frames it has already read. Keep those, and pieces of 4 frames give the same result as the whole clip, in a fixed amount of memory.</li><li><strong>The first latent frame carries more detail per frame.</strong> It holds one frame, while each of the others holds four in the same number of channels.</li></ul>
<Prose>The program checks the first two, first with a layer written out and then against PyTorch’s own 3D convolution. The weights are random, because the pattern of who reads whom does not depend on them.</Prose>
<Program file="causal_conv.py" />
<Output file="causal-conv-output.txt">{`causal padding: 17 frames give 5 latent frames
  latent 1 reads frames 1 to 1
  latent 2 reads frames 1 to 5
  latent 3 reads frames 1 to 9
  latent 4 reads frames 5 to 13
  latent 5 reads frames 9 to 17
ordinary padding: 17 frames give 5 latent frames
  latent 1 reads frames 1 to 5
  latent 2 reads frames 1 to 9
  latent 3 reads frames 5 to 13
  latent 4 reads frames 9 to 17
  latent 5 reads frames 13 to 17

one picture alone gives the clip's first latent: True
ordinary padding, the same test:                 False
17 frames in pieces of 1, 4, 4, 4, 4 equal the whole: True
nn.Conv3d after F.pad gives the same layer: True`}</Output>
<Prose>How far can compression go? Per latent position, a factor of 4 × 8 × 8 replaces 256 pixels with 3 colours, 768 numbers, by 16 channels: 48 times fewer. (The clip of section 2 comes to 46, because its first frame is not shrunk in time.) LTX-Video replaces 8 × 32 × 32 pixels, 24,576 numbers, by 128 channels: 192 times fewer, and one token per position without further patches. Its tokens are few, so it is fast. The price is fine detail: its authors let the decoder take over the last denoising step to put such detail back. In every case the autoencoder sets a ceiling. The transformer cannot draw a detail that the decoder cannot show, just as <a href={ldm('#3-stage-one-an-autoencoder-that-keeps-what-you-see')}>for pictures</a>.</Prose>

<H2>{"4. Which tokens may look at which"}</H2>
<Prose>After compression the clip is a list of <M>{"N=f\\cdot p"}</M> tokens: <M>{"f"}</M> latent frames with <M>{"p"}</M> tokens each. Attention lets a token gather information from others. For a video model, the choice of <em>which</em> others is the main design decision, because it sets both the cost and what the frames can know about each other. Four rules are common:</Prose>
<ul><li><strong>Full:</strong> every token reads every token of the clip.</li><li><strong>Taking turns</strong> (also called factorised or divided): one block reads within a frame, the next reads the same place in all frames.</li><li><strong>Causal:</strong> a token reads its own frame and earlier ones.</li><li><strong>Window:</strong> a token reads only frames close to its own.</li></ul>
<Prose>Reading spreads from block to block. If token A read token B in the first block, whoever reads A in the second block also gets something from B.</Prose>
<Prose><strong>How many blocks does a token need before it can depend on the whole clip?</strong> The lab has four latent frames of 4 × 4 tokens. Start with taking turns and one block, then add blocks, then change the rule.</Prose>
<AttentionLab />
<Prose>With turns, one block reaches the 16 tokens of the own frame, and the second reaches all 64. But look at <em>how</em>. If a head sits at one place in frame 1 and at another in frame 2, no single block compares the two directly. The drawing shows the way around.</Prose>
<DetourFigure />
<Prose>With turns, the information has to travel through W, a token that belongs to neither head. W is in the frame of A and at the place of B, so it can read the one and be read by the other. That takes two blocks, and what arrives at B is what W kept of A. With full attention B reads A itself. The CogVideoX authors use exactly this example, a person’s head that moves between frames, to argue for full attention. Causal attention never reaches later frames, however many blocks are stacked. That is a limit for making one clip at once and an advantage for making a clip that goes on, as section 8 shows.</Prose>
<Program file="attention_types.py" />
<Output file="attention-types-output.txt">{`tokens that the token in frame 2, row 2, column 2 can depend on, of 64
rule      after 1 block   2 blocks   3 blocks   pairs compared per block
full                 64         64         64   4,096
causal               32         32         32   2,560
window               48         64         64   2,560
turns                16         64         64   1,024 and 256

attention along time: masked and reshaped give the same tokens: True`}</Output>
<H3>{"What the choice costs"}</H3>
<Prose>As in the <a href={dit('#2-patch-size-sets-the-token-count-and-the-cost')}>DiT lesson</a>, count the multiply-adds of one block of width <M>{"d"}</M> in two parts: work on every token by itself, and work on pairs of tokens. If a token reads <M>{"r"}</M> tokens, the sum is</Prose>
<Equation>{"\\underbrace{12\\,N d^2}_{\\text{each token}}+\\underbrace{2\\,N r\\,d}_{\\text{pairs}}"}</Equation>
<Prose>For the clip of section 2, with <M>{"N=32{,}760"}</M> and Wan’s smaller width <M>{"d=1536"}</M>, the first part is 927 billion. With full attention <M>{"r=N"}</M>, and the pairs cost <M>{"2\\cdot32{,}760^2\\cdot1536=3297"}</M> billion, 78% of the block. Within a frame <M>{"r=1560"}</M> and the pairs cost 157 billion. Along time <M>{"r=21"}</M> and they cost 2.</Prose>
<Prose>The pairs overtake the rest when <M>{"r=6d"}</M>, here at 9,216 tokens. A 1024 × 1024 picture stays below that line, and a five-second clip lies far above it. There, twice the latent frames cost more than three times as much.</Prose>
<Prose><strong>What makes a longer or larger clip affordable?</strong> Raise the number of frames first and watch the four costs. Then try a stronger compression, and compare that with a change of attention.</Prose>
<BudgetLab />
<Prose>The map shows which latent frame (row) reads which (column) in one block. Two levers bring the cost down. Attention that skips pairs removes the second part of the sum and leaves the first. Compression makes <M>{"N"}</M> itself smaller, so it shrinks both, and the pairs of full attention by the square. This helps explain a change in published models: early ones took turns, while several large models of 2024 and 2025, listed in section 10, combine a video autoencoder with full attention.</Prose>
<Program file="token_count.py" />
<Output file="token-count-output.txt">{`an 81-frame clip of 480 x 832 pixels, step by step
  pixels           81 x 480 x 832 x 3 = 97,044,480 numbers
  latent           21 x 60 x 104 x 16 = 2,096,640 numbers, 46.3 times fewer
  tokens           21 x 1,560 = 32,760
  without the VAE  81 x 99,840 = 8,087,040 tokens of 2 x 2 pixels

one block of width 1536, billions of multiply-adds
  what one block compares           each token by itself    pairs of tokens
  all tokens of the clip                   927               3,296.9
  the tokens of one frame                  927                 157.0
  one place in all frames                  927                   2.1
  one 1024 x 1024 image, all tokens        116                  51.5
  the two columns are equal at 6 d = 9,216 tokens

published compression factors on clips of these sizes
  Movie Gen, 256 frames, 768 x 768      32 x 2,304 =  73,728 tokens,  2,048 pixels each
  Wan 2.1, 81 frames, 480 x 832         21 x 1,560 =  32,760 tokens,    987 pixels each
  Wan 2.1, 81 frames, 720 x 1280        21 x 3,600 =  75,600 tokens,    987 pixels each
  Wan 2.2 5B, 121 frames, 704 x 1280    31 x   880 =  27,280 tokens,  3,997 pixels each
  LTX-Video, 121 frames, 512 x 768      16 x   384 =   6,144 tokens,  7,744 pixels each`}</Output>
<Prose>This is the plain block of the DiT lesson, with an inner MLP of width <M>{"4d"}</M>. Published blocks differ in details, and text conditioning costs extra, so use the numbers for comparisons, not as the price of a named model.</Prose>
<FlowCheck prompt="Full attention on 32,760 tokens: how much more do the pairs cost if the clip is made twice as wide and twice as high?">Four times the tokens, so 16 times the pairs. The work on single tokens grows only 4 times.</FlowCheck>

<H2>{"5. Start from an image model"}</H2>
<Prose>Captioned pictures are easier to collect than captioned clips, and trained image models already know what a dog looks like. So many video models begin as image models. The step is called <strong>inflation</strong>: keep the trained blocks and let them treat every frame as a separate picture, then insert new blocks that look along time.</Prose>
<Prose>New blocks with random weights would wreck the pictures at the first step. The remedy is the one that <a href={dit('#5-adaln-zero-every-block-starts-as-the-identity')}>adaLN-Zero</a> and <a href={control}>ControlNet</a> use: multiply the new branch by a number that starts at zero.</Prose>
<InflateFigure />
<Prose>For one value of one token, let the image block give 0.80 and the new attention 0.50. With the gate at 0 the result is <M>{"0.80+0\\cdot0.50=0.80"}</M>, exactly the image model. When training has moved the gate to 0.1, it is 0.85. The model leaves the pictures it knows only as fast as the clips teach it something.</Prose>
<Prose>Published models vary the theme. <strong>Video LDM</strong> (2023) freezes the image layers and mixes each time layer in with a learned share that can fall back to the image model. <strong>AnimateDiff</strong> (2023) also freezes the image model and trains one motion module, with its output layer at zero, that can be placed into other image models made from the same base. <strong>Stable Video Diffusion</strong> (2023) trains all layers. A frozen image model keeps its style and needs less training; training everything lets the picture layers adapt to moving, blurred frames.</Prose>
<Prose>The large models since then often skip the inserted blocks. A transformer with full attention can read a list of 4,096 tokens or of 32,760, so it can train on pictures first and then on clips with the same weights. Only the frame coordinate is new.</Prose>

<H2>{"6. An experiment: the same budget, with and without time"}</H2>
<Prose>How much does it matter that a model sees time? The sliding digits give a clean test. Four networks learn to turn noise into clips by <a href={flows('#3-training-is-regression-on-pair-velocities')}>flow matching</a>, told only which digit to draw. They have the same blocks, width and number of weights, 315,088. A frame of 8 × 12 pixels is cut into six patches of 4 × 4, so a clip is a list of 48 tokens. There is no autoencoder, because the frames are already tiny.</Prose>
<ul><li><strong>One frame at a time:</strong> all four blocks look within a frame. This is an image model run eight times.</li><li><strong>Taking turns:</strong> blocks look within the frame and along time alternately.</li><li><strong>Image model first:</strong> the same network as taking turns, but for the first half of the budget its two time blocks are left out. Then they join, with gates at zero, and everything trains on.</li><li><strong>Full attention:</strong> every block looks at all 48 tokens.</li></ul>
<Prose>Equal conditions need care, because a block with full attention costs more. So every network gets the same number of multiply-adds in training, 5.97 trillion. That is 6,000 steps for the first network and 5,457 for full attention. The settings, including the half-and-half split, were fixed before these runs, but after 13 pilot runs, and the task was made easier on the way. It began with eight directions in frames of 12 × 12 pixels, where no network drew clean digits in the time available, and became two directions in 8 × 12. Each network was trained three times from different random numbers.</Prose>
<Program file="train_clips.py" />
<Output file="train-clips-output.txt">{`budget per network: 5.97 trillion multiply-adds, batches of 32 clips
frame       315,088 weights, 10.37 million multiply-adds per clip
factorised  315,088 weights, 10.40 million multiply-adds per clip
full        315,088 weights, 11.40 million multiply-adds per clip
runs/frame-1.pt: 6,000 steps
runs/factorised-1.pt: 5,986 steps
runs/full-1.pt: 5,457 steps
runs/inflated-1.pt: 6,000 + 2,993 steps
runs/clean_past-1.pt: 5,457 steps
runs/free_levels-1.pt: 5,457 steps
runs/frame-2.pt: 6,000 steps
runs/factorised-2.pt: 5,986 steps
runs/full-2.pt: 5,457 steps
runs/inflated-2.pt: 6,000 + 2,993 steps
runs/clean_past-2.pt: 5,457 steps
runs/free_levels-2.pt: 5,457 steps
runs/frame-3.pt: 6,000 steps
runs/factorised-3.pt: 5,986 steps
runs/full-3.pt: 5,457 steps
runs/inflated-3.pt: 6,000 + 2,993 steps
runs/clean_past-3.pt: 5,457 steps
runs/free_levels-3.pt: 5,457 steps`}</Output>
<Prose>Each network then draws 540 clips. Four more rows serve as comparison: real clips of held-out digits, real clips of training digits, the first frames of the held-out clips frozen, and one more trick. The one-frame network can start all eight frames from the <em>same</em> noise.</Prose>
<Prose>Flicker, distance and one-pixel moves are the measures of section 1. Four more columns need a word.</Prose>
<ul><li><strong>Move repeated:</strong> the share of moves that are the same as the move before. In real clips it is 77%, because a digit keeps its direction until it meets an edge.</li><li><strong>Digit named:</strong> a small network, the <strong>frame reader</strong>, was trained on real single frames to name the digit. This is the share of drawn frames in which it names the digit that was asked for.</li><li><strong>Frame Fréchet:</strong> the distance between drawn and real frames as groups, in the inner features of the frame reader. It is the <a href={metrics('#3-fid-the-distance-between-two-gaussians')}>formula behind FID</a>; lower is better.</li><li><strong>Motion Fréchet:</strong> the same distance between whole clips, in the features of a second small network, the <strong>motion reader</strong>. It was trained to say whether a digit sets off to the left or to the right, so its features follow the motion.</li></ul>
<Prose><strong>Which models draw clips that hold still where they should and move where they should?</strong> Real clips sit at flicker 0 and one pixel per frame. Pick each source and look at its clips as well as its marks.</Prose>
<CompareLab />
<Program file="compare.py" />
<Output file="compare-output.txt">{`one value per training seed                 flicker       pixels per frame        one-pixel moves          move repeated
real held-out clips                           0.000                   1.00                  1.000                  0.767
real training clips                           0.000                   1.00                  1.000                  0.765
real first frame, frozen                      0.000                   0.00                  0.000                  1.000
frame                             0.209 0.208 0.209         1.39 1.39 1.40      0.375 0.374 0.373      0.120 0.115 0.119
frame, one noise                  0.000 0.000 0.000         0.00 0.00 0.00      0.000 0.000 0.000      1.000 1.000 1.000
factorised                        0.076 0.066 0.076         0.96 0.96 0.96      0.895 0.933 0.865      0.626 0.695 0.585
inflated                          0.108 0.115 0.109         1.48 1.49 1.48      0.434 0.444 0.434      0.122 0.117 0.119
full                              0.044 0.036 0.060         0.88 0.88 0.88      0.872 0.878 0.860      0.633 0.639 0.617

one value per training seed             digit named          frame Frechet         motion Frechet
real held-out clips                           0.983                   0.00                   0.54
real training clips                           1.000                   4.73                   1.21
real first frame, frozen                      0.983                   2.64                 835.41
frame                             0.955 0.954 0.950         3.37 3.51 3.61   162.24 164.66 155.57
frame, one noise                  0.939 0.950 0.937         4.33 4.52 4.38   829.04 829.41 828.95
factorised                        0.950 0.922 0.928        8.89 9.41 10.19         4.42 0.96 2.80
inflated                          0.953 0.946 0.958         6.90 8.02 7.91   151.01 152.91 155.10
full                              0.901 0.905 0.917      11.39 12.23 12.82         1.77 0.81 2.00`}</Output>
<Prose>One frame at a time, the single frames come closest to real ones of all four networks: their frame distance is 3.37 to 3.61. (Real clips of the training digits score 4.73, so a value near that is already good. Section 9 looks at what such distances see.) But the clips are eight unrelated pictures. The digit jumps, and it is redrawn each time: flicker 0.21.</Prose>
<Prose>With one noise for all frames, the flicker drops to exactly 0. So does the motion. The same network with the same input gives the same output, and the clip is frozen. A report that showed only flicker would name this the winner, level with real clips.</Prose>
<Prose>The two networks that see time from the start do what was asked. Their clips move by 0.88 to 0.96 pixels per frame, 86% to 93% of the moves are exactly one pixel, and flicker is down to 0.04 to 0.08. Their motion distance is 0.8 to 4.4, near the 0.5 of real clips, where the one-frame clips lie at about 160. Full attention flickers least in all three runs. Their price shows in the single frames: a frame distance of about 9 to 13 instead of 3.5, and slightly fewer digits named as asked, 90% to 95% against 95% to 96%. One likely reason is that at equal training compute part of the learning went into the motion; another, for taking turns, is that only two of its four blocks look within the frame. Neither was tested.</Prose>
<Prose>Starting from an image model did not pay here. The clips keep the digit more alike than the one-frame network does, with flicker near 0.11 against 0.21, but only about 44% of their moves are one pixel, against 37% with separate frames, and only 12% of the moves are repeated, against 77% in real clips. In these runs the time blocks learned to agree on the drawing but not on the path. Why they did not learn it was not studied. Note one difference from real projects: the pictures of the first half came from the same clips, so they added nothing new. The usual reason to start from an image model is a much larger collection of pictures, and that is missing here.</Prose>
<Prose>Keep the limits in view. Three runs of each network show how much chance matters. It is small next to the large gaps in the table, but not next to every difference between taking turns and full attention on motion. Taking turns comes closer to one pixel per frame in all three runs, 0.96 against 0.88. In the other three motion columns the ranges overlap, so these runs do not settle which of the two moves better. And this is one task with 48 tokens. It says nothing about which attention is better at 32,760 tokens, where the cost of full attention is of a different order.</Prose>

<H2>{"7. What training at scale adds"}</H2>
<Prose>The loss of a large video model is the one used in the experiment, or the noise-prediction form of diffusion. Most of the published recipe is about what goes into it: which clips, described how, in which sizes, and with how much noise. The numbers below come from the reports named with them.</Prose>
<H3>{"Choosing the clips"}</H3>
<Prose>Raw footage is cut, tested and mostly thrown away. A cut in the middle of a clip would teach the model to jump between scenes, so the first step finds the cuts: for Stable Video Diffusion this gave about four times as many clips as the cuts listed in the videos’ own metadata. The next tests remove clips that would teach the wrong thing. Stable Video Diffusion drops clips with little <strong>optical flow</strong>, an estimate of where each pixel goes in the next frame, because they hardly move. (<a href={opticalFlow}>Optical Flow &amp; Video Understanding</a> explains how it is estimated.) It also drops clips with much text on the screen, a poor match between picture and caption, or a low score for looks. Together these filters went from 580 million clips to 152 million. HunyuanVideo builds four training sets with ever stricter filters and rising resolution, and a fifth of about a million clips chosen by people. Wan sorts clips by the quality of their motion and leaves out shaky footage.</Prose>
<H3>{"Describing them"}</H3>
<Prose>A model can only follow words that its training captions contained. “A dog” says nothing about running, turning or a camera that follows. So the reports use a vision-language model to write long captions for the training clips. HunyuanVideo asks for a fixed structure with separate fields, for example for the style, the camera and the light. Users write short prompts, and several systems therefore rewrite a prompt in the long style before the video model sees it.</Prose>
<H3>{"Pictures and clips together"}</H3>
<Prose>Because a picture is a clip with one frame, one batch of training can hold pictures and the next one clips. Pictures bring variety in objects and styles; clips bring motion. The 2022 paper Video Diffusion Models already measured the effect. Its Fréchet Video Distance, a score explained in section 9 where lower is better, fell from about 202 to 58 when eight independent pictures were added to every training clip.</Prose>
<Prose>The large models also grow the task in stages. Wan starts with pictures at 256 pixels, adds five-second clips at 192, and then raises the resolution to 480 and 720. Movie Gen and HunyuanVideo describe similar orders. Early stages have short token lists, so a step is cheap and a batch is large.</Prose>
<H3>{"Different shapes in one training run"}</H3>
<Prose>Real clips are wide or tall, short or long. Cropping all of them to one shape loses heads and endings. <strong>Buckets</strong> avoid that: every bucket has one resolution and one duration, and a batch is taken from a single bucket. A good set of buckets has similar token counts, so that every step costs about the same. By section 2’s rule, 81 frames of 480 × 832 make 32,760 tokens, and 33 frames of 704 × 1280 make <M>{"9\\cdot44\\cdot80=31{,}680"}</M>. A long small clip and a short large one fit the same memory. HunyuanVideo sorts by duration and aspect ratio in this way and gives each bucket the largest batch it can hold. CogVideoX instead packs clips of different lengths into one list.</Prose>
<H3>{"More tokens need more noise"}</H3>
<Prose>In <a href={flows('#1-a-straight-line-from-noise-to-data')}>flow matching</a> a training example is a mix of noise and data, <M>{"x_t=(1-t)\\,z+t\\,x"}</M>. Write <M>{"\\sigma=1-t"}</M> for the share of noise. At one and the same <M>{"\\sigma"}</M> a large picture is easier to guess than a small one, because many positions carry nearly the same content and the noise averages out. If all <M>{"n"}</M> positions of a picture had the same value, their average would miss it by an error proportional to</Prose>
<Equation>{"\\frac{\\sigma}{1-\\sigma}\\cdot\\frac{1}{\\sqrt n}"}</Equation>
<Prose>With four times as many positions, the error halves. To make the task as hard as before, <M>{"\\sigma/(1-\\sigma)"}</M> has to double. Multiplying that ratio by a <strong>shift</strong> <M>{"s"}</M> gives a new share of noise:</Prose>
<Equation>{"\\sigma'=\\frac{s\\,\\sigma}{1+(s-1)\\,\\sigma}"}</Equation>
<Prose>For <M>{"s=2"}</M> and <M>{"\\sigma=0.5"}</M>, the ratio goes from 1 to 2 and <M>{"\\sigma'=1/1.5=0.67"}</M>. This is the argument of Stable Diffusion 3, which suggests <M>{"s=\\sqrt{m/n}"}</M> for going from <M>{"n"}</M> to <M>{"m"}</M> positions. Real pictures are not constant, so in practice the value is tuned: Stable Diffusion 3 settled on 3 for 1024 × 1024 pictures after asking people.</Prose>
<Prose><strong>What does a shift do to a sampler with ten steps?</strong></Prose>
<ShiftLab />
<Prose>A large shift spends most steps where the clip is still mostly noise. There the broad layout is decided. For video the published values reach higher than the 3 of that picture model: the diffusers documentation of Wan 2.1 suggests 3 for 480-line and 5 for 720-line clips, and HunyuanVideo reports 7 for 50 steps and 17 for fewer than 20. LTX-Video sets the shift from the number of tokens.</Prose>
<H3>{"Starting from a given picture"}</H3>
<Prose>Text alone leaves the look of the clip open. Image-to-video models are given the first frame and have to continue it. The common way extends the network’s input: next to the noisy latent it receives the encoded picture, followed by empty frames, and a mask that marks which frames are given.</Prose>
<ConditionFigure />
<Prose>Wan does this, and its new input weights start at zero, for the reason given in section 5. HunyuanVideo and LTX-Video take another route, which needs no extra channels. The first latent frame is the given picture itself, clean or nearly clean, and the network is told how little noise this frame has. That requires a noise level for each frame instead of one for the clip, and the next section builds on it.</Prose>
<Prose>Guidance needs care with both kinds of condition. Stronger <a href={cfg('#3-guidance-without-a-classifier')}>classifier-free guidance</a> makes a clip follow its condition more closely. If the condition is the past of the clip, a study of history guidance (2025) reports that a high scale gives nearly static videos: the surest way to agree with the past is to repeat it.</Prose>
<H3>{"Deeper: sound and picture together"}</H3>
<Prose>So far, every clip in this lesson was silent. A second model can add sound afterwards, and much research does it that way. The authors of <strong>LTX-2</strong> (January 2026) argue against that order. When somebody speaks, the lips have to follow the sound. When a cup falls in a church, the sound has to follow the picture: the moment it lands, and the echo of the room. Whichever part is finished first can no longer react to the other. So one model should remove the noise from both at the same time.</Prose>
<Prose>The two are very different lists, though. LTX-2 keeps the video compression of LTX-Video, 8 × 32 × 32, so 121 frames of 512 × 768 pixels become <M>{"16\\cdot384=6144"}</M> video tokens. An autoencoder of its own turns the sound into tokens of about 1/25 second each, so the same clip, about five seconds at 24 frames a second, needs only about 126 sound tokens. What the lists share is time:</Prose>
<SoundFigure />
<Prose>A video token has the three-part address of section 2. A sound token has a time and nothing else, because a sound has no row or column. LTX-2 gives each list its own stream of layers, a wide one for the picture and a narrow one for the sound: 14 and 5 billion weights according to the abstract. (The conclusion of the same paper says 13 and 3.) In every block, each stream goes through four steps:</Prose>
<ol><li>attention within its own list;</li><li>attention to the prompt;</li><li>attention to the other list, in both directions: the picture reads the sound and the sound reads the picture;</li><li>an MLP on every token by itself.</li></ol>
<Prose>Only the third step joins them. There, the position code uses the time alone, counted in the same units for both lists. So the image of the cup hitting the floor and the crash carry nearly the same position, although one is in latent frame 9 and the other is sound token 64. Row and column are left out, because they mean nothing to a sound.</Prose>
<Prose>The reason for joint generation is an argument, not a measured result: the paper compares LTX-2 with other systems by asking people, but reports no run in which the link between the streams was removed. Its authors also name limits. With several speakers, a line may go to the wrong person, and beyond about 20 seconds sound and picture can drift apart.</Prose>
<Prose>Training clips can be out of step too, when the sound was recorded late or one clock runs faster. <a href="/learn/topic/multimodal-dataset-alignment-missing-modalities-evaluation#3-are-the-clocks-in-step">Multimodal Dataset Alignment</a> shows how to find such a shift or drift.</Prose>
<Prose>Two streams are not the only way. <strong>MiniMax-H3</strong> (August 2026) puts text, picture and sound tokens into one list, and the same attention and MLP weights serve all of them; only the input and output layers and the adaLN parts differ by kind. How sound becomes tokens, and tokens become sound again, belongs to <a href={audioCodecs}>Audio Synthesis Fundamentals</a>. Models that read and write many kinds of data are the subject of <a href={anyToAny}>Any-to-Any Models</a>.</Prose>

<H2>{"8. Longer than one clip"}</H2>
<Prose>A model trained on five-second clips makes five seconds. Doubling the length in one go doubles the tokens, and the model never saw clips that long. The common way out is to go on in pieces: keep the last frames, let the model draw the next ones, slide the window, repeat.</Prose>
<Prose>For that, the model must accept frames that are already finished next to frames that are still noise. In training, this is decided by how the noise is handed out:</Prose>
<LevelsFigure />
<ul><li><strong>One level for the clip</strong> is ordinary training. The network never meets a clean frame beside a noisy one.</li><li><strong>A clean past</strong> trains exactly the task of going on: the first frames are given, the others share one level.</li><li><strong>A level for every frame</strong> is the idea of <strong>Diffusion Forcing</strong> (2024). The network learns every mixture of clean and noisy frames, so one network can make a clip, continue it, or fill in frames, and it can treat the past as slightly unreliable.</li></ul>
<Prose>Why would the past be unreliable? In training it was real. When the clip is extended, the past is the model’s own drawing with its small faults. The next piece copies the faults and adds its own. This is called <strong>error accumulation</strong>, or drift. Showing the past at a noise level a little below clean tells the network not to trust every detail.</Prose>
<Prose>The sliding digits let us measure the drift, because the true continuation is known. The network with full attention was trained in two more ways, with a clean past and with a level for every frame, for the same budget as before. Each run starts with four real frames of a held-out digit and draws 200 more, four at a time. (A first look at one seed used 40 more; the errors were still growing, so the clips were made longer.) For every drawn frame there are two errors: how far the digit is from its true place, and how much its drawing differs from the true one, as a root mean square difference with pixels from 0 to 1. The redrawn clips of section 1 give a yardstick: two people’s drawings of one digit differ by 0.213. A drawing that is off by more than that counts as lost. This share was added after the results for 204 frames had been seen, to show what the averages hide; the yardstick itself already existed.</Prose>
<Prose><strong>Do errors build up, and what slows them?</strong> Follow the drawing first, then the share of lost drawings and the place. Look at the strips too. The colours and marks stand for these four methods here, not for the networks of section 6.</Prose>
<RolloutLab />
<Program file="rollout.py" />
<Output file="rollout-output.txt">{`mean over the 4 frames that start at frame      5     25     45     85    125    201         5     25     45     85    125    201
                                                        pixels from the true place                    difference of the drawing
no model: hold the last real frame         1.50   1.17   1.50   1.50   1.50   1.17     0.000  0.000  0.000  0.000  0.000  0.000
trained on a clean past, seed 1            0.00   0.05   0.01   0.04   0.06   0.19     0.009  0.028  0.040  0.058  0.078  0.115
trained on a clean past, seed 2            0.01   0.05   0.02   0.03   0.02   0.07     0.007  0.021  0.023  0.029  0.036  0.055
trained on a clean past, seed 3            0.03   0.06   0.06   0.08   0.07   0.16     0.015  0.032  0.039  0.057  0.064  0.082
free levels, past clean, seed 1            0.11   0.27   0.39   0.59   0.76   1.02     0.051  0.116  0.155  0.220  0.273  0.327
free levels, past clean, seed 2            0.10   0.31   0.37   0.61   0.77   1.18     0.053  0.116  0.152  0.222  0.270  0.311
free levels, past clean, seed 3            0.12   0.33   0.45   0.68   0.72   0.89     0.065  0.133  0.168  0.210  0.238  0.271
free levels, past at t = 0.9, seed 1       0.08   0.20   0.31   0.33   0.44   0.77     0.045  0.095  0.122  0.166  0.198  0.255
free levels, past at t = 0.9, seed 2       0.07   0.18   0.27   0.35   0.47   0.56     0.049  0.106  0.136  0.172  0.196  0.231
free levels, past at t = 0.9, seed 3       0.11   0.27   0.39   0.47   0.55   0.68     0.060  0.122  0.157  0.190  0.209  0.238
free levels, past at t = 0.7, seed 1       0.07   0.18   0.39   0.49   0.59   0.75     0.080  0.155  0.183  0.212  0.225  0.246
free levels, past at t = 0.7, seed 2       0.12   0.29   0.40   0.52   0.60   0.73     0.085  0.163  0.189  0.217  0.236  0.253
free levels, past at t = 0.7, seed 3       0.12   0.30   0.44   0.64   0.72   0.97     0.095  0.169  0.195  0.225  0.247  0.274

share of clips whose drawing is lost          5     25     45     85    125    201
trained on a clean past, seed 1            0.01   0.03   0.05   0.04   0.07   0.13
trained on a clean past, seed 2            0.01   0.03   0.02   0.00   0.00   0.02
trained on a clean past, seed 3            0.04   0.04   0.04   0.06   0.05   0.08
free levels, past clean, seed 1            0.01   0.05   0.14   0.55   0.91   0.99
free levels, past clean, seed 2            0.02   0.07   0.16   0.54   0.84   0.92
free levels, past clean, seed 3            0.04   0.09   0.20   0.44   0.66   0.85
free levels, past at t = 0.9, seed 1       0.01   0.02   0.05   0.17   0.35   0.72
free levels, past at t = 0.9, seed 2       0.01   0.02   0.05   0.18   0.33   0.53
free levels, past at t = 0.9, seed 3       0.02   0.06   0.15   0.33   0.44   0.65
free levels, past at t = 0.7, seed 1       0.00   0.06   0.16   0.47   0.53   0.68
free levels, past at t = 0.7, seed 2       0.01   0.10   0.26   0.48   0.62   0.67
free levels, past at t = 0.7, seed 3       0.01   0.11   0.32   0.56   0.70   0.80

difference of the drawing, middle clip        5     25     45     85    125    201   clips worse at 201 than at 5
trained on a clean past, seed 1           0.005  0.016  0.025  0.040  0.057  0.082      1.00
trained on a clean past, seed 2           0.004  0.009  0.012  0.021  0.030  0.043      0.98
trained on a clean past, seed 3           0.003  0.009  0.014  0.024  0.034  0.053      0.96
free levels, past clean, seed 1           0.032  0.106  0.147  0.215  0.267  0.324      1.00
free levels, past clean, seed 2           0.036  0.099  0.147  0.219  0.252  0.308      1.00
free levels, past clean, seed 3           0.044  0.132  0.170  0.207  0.231  0.267      1.00
free levels, past at t = 0.9, seed 1      0.034  0.084  0.111  0.156  0.183  0.247      1.00
free levels, past at t = 0.9, seed 2      0.038  0.096  0.125  0.169  0.190  0.216      1.00
free levels, past at t = 0.9, seed 3      0.043  0.115  0.152  0.185  0.205  0.228      0.99
free levels, past at t = 0.7, seed 1      0.077  0.154  0.185  0.210  0.217  0.249      1.00
free levels, past at t = 0.7, seed 2      0.079  0.161  0.193  0.212  0.234  0.243      1.00
free levels, past at t = 0.7, seed 3      0.083  0.169  0.195  0.223  0.239  0.271      1.00`}</Output>
<Prose>Errors build up with every method. The network trained on a clean past starts almost perfectly: in frames 5 to 8 its drawings differ from the true ones by 0.007 to 0.015. In frames 201 to 204 it is 0.055 to 0.115. An average hides that two things happen. Nearly every clip fades slowly: 96% to 100% of them are worse at the end than at the start, and for the middle clip, with half of the clips better and half worse, the difference grows from 0.003 to 0.005 at the start to 0.043 to 0.082 at the end. On top of that, some clips fail completely, like the first strip in the lab, where the digit breaks up and vanishes. Between 2% and 13% of its drawings are lost by then.</Prose>
<Prose>The network with free levels had to learn far more kinds of mixtures for the same budget, and it is worse at this one task. With a clean past, 85% to 99% of its drawings are lost at the end. The place is off by about one pixel, about as far as a digit that simply stands still, which is off by 1.17 in these frames.</Prose>
<Prose>For this network, showing the past at <M>{"t=0.9"}</M> instead of clean lowered all three errors at the end of all three runs. Lost drawings fall to between 53% and 72%. At <M>{"t=0.7"}</M> more of the past is hidden: the early drawings are worse than at 0.9, and at the end two of the three runs lose more of them.</Prose>
<Prose>So a little doubt about the past does slow the drift here, as the idea promises, but not enough to catch up with the network trained on a clean past. In this world, where the future follows exactly from four clean frames, training for that single task won at this budget. This is not a verdict on Diffusion Forcing: the budget is tiny, the future is certain, and none of the other uses of free levels was tested.</Prose>
<H3>{"What published systems do"}</H3>
<Prose>Large models meet the same problem with footage whose future nobody knows. Several remedies are published. They differ in what they change:</Prose>
<ul><li><strong>The noise in the past.</strong> Diffusion Forcing shows the past at a small noise level and reports game videos of about 1,000 frames where two other ways of training broke down.</li><li><strong>The direction of attention.</strong> With causal attention over groups of frames, finished frames never change, so their keys and values can be stored, as in a language model. <strong>CausVid</strong> (2024) turns a model with full attention into such a causal one that needs only four steps, by <a href={consistency}>distillation</a>. It reports the first frames after 1.3 seconds, where its own teacher, the model with full attention, takes 219.2 seconds for a whole ten-second clip.</li><li><strong>The training input.</strong> <strong>Self Forcing</strong> (2025) lets the model continue its own drawings during training, so that it meets its own faults there. Its authors still see the quality fall beyond the length used in training.</li><li><strong>The size of the memory.</strong> <strong>FramePack</strong> (2025) compresses older frames more and more, so that the context keeps a fixed size however long the clip grows. To limit drift, it draws the end of a section early and fills in the middle.</li></ul>
<Prose>A short window has a second weakness that no noise level cures. Whatever has left the window is forgotten. A person who walks out of view and returns after the window has moved on may come back in another coat.</Prose>

<H2>{"9. Judge a video model"}</H2>
<H3>{"One number for a set of clips"}</H3>
<Prose>The <strong>Fréchet Video Distance</strong> (FVD, 2018) carries <a href={metrics('#3-fid-the-distance-between-two-gaussians')}>FID</a> over to clips. A network trained to recognise actions, I3D, turns every clip into a list of features. FVD is the Fréchet distance between the features of real and of generated clips; lower is better. In most comparisons of its paper it agreed with human raters more often than the other measures. Three problems have been found since.</Prose>
<ul><li><strong>It looks at pictures more than at motion.</strong> A 2024 study distorted clips in two ways that damage single frames about equally: the same distortion in every frame, or a new one in each, which also breaks the motion. When the distortion was a blur, breaking the motion raised FVD by only 3.6% on a data set of faces and by 35.7% on one of skies. Warping the picture gave larger rises, 51.3% and 123.5%. Choosing suitable <em>frozen</em> clips from a larger set cut FVD by about a third to a half compared with frozen clips taken as they come. The study traces this to the features and finds features of a newer, self-supervised video network more sensitive to motion.</li><li><strong>It needs many clips.</strong> Like FID, it depends on <a href={metrics('#4-how-many-images-bias-extrapolation-and-kid')}>the number of samples</a>. A 2024 paper found that it takes more than 4,000 clips to settle on the data tested. Two values can be compared only for the same number of clips, length, frame rate and code.</li><li><strong>The features are not Gaussian</strong>, though the formula assumes it, as the same paper shows.</li></ul>
<Prose>The first problem is easy to rebuild with the two readers of section 6. The frame reader sees one frame and names the digit. The motion reader sees the whole clip and says whether the digit sets off to the left or to the right. Compute the Fréchet distance once in the features of each, for the strips of section 1 and for clips whose whites were dimmed to grey:</Prose>
<Program file="judges.py" />
<Program file="clip_metrics.py" />
<Output file="clip-metrics-output.txt">{`frame reader, digit named in real held-out frames: 0.983
motion reader, first direction named in real held-out clips: 1.000

                                flicker  distance  one-pixel     frame    motion
                                        per frame      moves   Frechet   Frechet
real clips                        0.000      1.00      1.000      0.00      1.51
frozen on frame 1                 0.000      0.00      0.000      2.61    843.09
frames in random order            0.000      1.57      0.437      0.00    126.69
a new drawing in every frame      0.213      0.99      0.797      0.16      1.52
whites dimmed                     0.000      1.00      1.000    100.56     58.44`}</Output>
<Prose>The first row is the yardstick: real clips against a second set of the same digits with other starts and directions. In the motion reader’s features they lie 1.51 apart. In the frame reader’s features the distance is 0.00, because eight frames are exactly one round trip, to one edge, to the other and back. So every digit shows the same eight frames, whatever its start and direction, and both sets hold the same single frames. The shuffled clips hold them too, and score 0.00. The motion reader puts them at 127, and the frozen clips at 843. For the redrawn digits both distances stay close to those of real clips. Neither Fréchet distance shows that anything is wrong, while the flicker of 0.213 and the 80% of one-pixel moves do. And dimmed whites, which leave the motion perfect, disturb both judges.</Prose>
<Prose>So a Fréchet distance sees what its features see. The two scales cannot be compared with each other, and neither says what is wrong. The features of the real FVD probably lie between these extremes.</Prose>
<H3>{"Many numbers instead of one"}</H3>
<Prose><strong>VBench</strong> (2023) splits quality into 16 dimensions and measures each with a tool made for it. One group is about the clip itself: is the subject the same in all frames, is the background, does the picture flicker, is the motion smooth, how much moves, is it pleasing and sharp? The other is about the prompt: are the right objects, colours, actions, places and styles there? One of the 16, the <strong>dynamic degree</strong>, exists because of the problem of section 1: a still scene scores very well on consistency. The CogVideoX authors note the same trap from the other side, that models may produce clips with minimal change to get higher scores. Its successor VBench-2.0 (2025) adds harder questions, among them believable bodies, physics and common sense.</Prose>
<H3>{"Ask people"}</H3>
<Prose>In a human comparison, two models get the same prompt, and people who do not know which is which choose the better clip, separately for the picture, the motion and the match with the prompt. Movie Gen relies on such comparisons and reports that automatic measures such as FVD did not agree with its raters on video quality. The <a href={metrics('#9-asking-people')}>limits of asking people</a> apply here too: the result depends on the prompts, on who is asked, and on whether the clips shown were chosen by hand. Every published win rate also belongs to one date and to versions of models that change.</Prose>
<Prose>A report you can trust therefore gives a measure of consistency and one of motion next to the same measures for real clips, a match with the prompt, a blind human comparison on prompts fixed in advance, and the cost of one clip.</Prose>
<FlowCheck prompt="Team one reports an FVD of 210 from 500 clips. Team two reports 190 from 5,000 clips of the same data set. Is the second model better?">These numbers cannot tell. A Fréchet distance from few clips comes out too high, as it does for FID, so the gap may come from the 500. Compute both again from the same number of clips, in the thousands, with the same length, frame rate and code. Even then, FVD says more about the pictures than about the motion.</FlowCheck>

<H2>{"10. What is published, and what is not"}</H2>
<Prose>The parts of this lesson can now be found in named systems. Several of them came with a report and with weights that anyone can download. The table uses what their makers state in reports, model cards and release notes. <strong>It was last checked on 23 December 2026, and it is a selection</strong>: open-weight families whose makers publish the numbers this lesson works with. It leaves out others and is not a ranking. Each row covers the versions named in it. The reports of the first four rows state full attention over the whole clip.</Prose>
<Table caption="Open video models and their reports" headings={['Model and date', 'Size', 'Compression: time × height × width; channels', 'Noted for']} rows={[
  ['CogVideoX, August 2024', '2B and 5B', '4 × 8 × 8; 16', 'text and video tokens in one list, clips of several lengths packed together'],
  ['HunyuanVideo, December 2024', '13B', '4 × 8 × 8; 16', 'four filtered training sets and one chosen by people, structured captions, shift 7'],
  ['LTX-Video, January 2025', '1.9B', '8 × 32 × 32; 128', 'very few tokens; five seconds of 768 × 512 video in about two seconds on one H100, a data-centre graphics card'],
  ['Wan 2.1, February 2025; report March 2025', '1.3B and 14B', '4 × 8 × 8; 16', 'flow matching, text read by cross-attention (clip tokens ask, prompt tokens answer), encoder that works in pieces'],
  ['Wan 2.2, July 2025', '14B active of 27B; a 5B model', '4 × 16 × 16 (5B model)', 'one network for high noise and one for low noise'],
  ['HunyuanVideo 1.5, November 2025', '8.3B', '4 × 16 × 16; 32', 'a version with attention that skips pairs, a separate network for higher resolution'],
  ['LTX-2, January 2026; LTX-2.3, March 2026; LTX-2.5, August 2026', '14B for the picture and 5B for the sound; later versions 22B', '8 × 32 × 32; 128 (LTX-2)', 'sound and picture together, in two streams (section 7); LTX-2.5 can also decode its latents with a diffusion model'],
  ['MiniMax-H3, weights August 2026', '33B, about 13B of them in adaLN parts', '4 × 16 × 16; 24', 'text, picture and sound in one list; attention that skips pairs in the last stage of training, while the first open release offers full attention only'],
]} />
<Prose>Movie Gen (October 2024) is a middle case: a long report on a 30-billion-weight model with 8 × 8 × 8 compression and full attention, but it releases a benchmark, not the weights. For 256 frames of 768 × 768 it gives the 73,728 tokens printed in section 4.</Prose>
<Prose>“Open” differs from row to row. The licence of MiniMax-H3, for example, does not cover use in the European Union, the United Kingdom, South Korea or the United States; users there have to ask for a separate one. Nor does every family stay open: Alibaba presented Wan 3.0 in August 2026 as a service, and the newest weights for general text-to-video on the Wan team’s own pages on the date above were those of Wan 2.2.</Prose>
<Prose>For commercial systems much less is known. Here are two of them, each with an early version, whose announcement said something about how it works, and the newest one found:</Prose>
<ul><li><strong>Runway Gen-3 Alpha</strong> (17 June 2024). Runway’s announcement says that it was trained jointly on videos and images, with highly descriptive captions that are dense in time. The announcement, read on 23 December 2026, does not state the architecture, the number of weights, the compression, the size or sources of the data, or the training compute. The newest text-to-video model of Runway’s own in its developer documentation is <strong>Gen-4.5</strong>, announced on 1 December 2025. That announcement speaks of better use of the training data and of training after the main run, and it states none of the missing facts either.</li><li><strong>Kling</strong> (10 June 2024). The press release of Kuaishou names a diffusion transformer, a 3D VAE of the company’s own that compresses space and time together, an efficient full attention over space and time, and clips of up to two minutes at 30 frames per second and up to 1080 lines. It does not state how strongly the VAE compresses, the number of weights or the training data. A report from December 2025 on a later system, Kling-Omni, describes a diffusion transformer joined to a vision-language model, a second stage that raises the resolution with windowed attention, and a shortened sampler with 10 network calls instead of 150. It gives no number of weights, no compression factors and no data size. The newest version is <strong>Kling 4.5 Preview</strong> (14 December 2026). Its announcement describes what it does, up to 45 seconds in one go with speech, music and sound effects, and nothing about how it is built.</li></ul>
<Prose>For such systems, a sentence such as “it has 30 billion weights” or “it compresses time by 4” is a guess unless it comes with a source. The same care is needed for <a href={sora}>Sora</a> (planned), which has a lesson of its own. A model name is also not a fixed thing, so check the version before you copy a fact.</Prose>
<Prose>The open models can be inspected without downloading any weights. The program builds Wan’s autoencoder and transformer from the diffusers library and asks them the questions of sections 3 and 4.</Prose>
<Program file="diffusers_bridge.py" />
<Output file="diffusers-bridge-output.txt">{`Wan's autoencoder, random weights: clip (3, 17, 64, 64) -> latent (16, 5, 8, 8)
  the first frame alone gives the clip's first latent frame: True
  a change in frame  1 reaches latent frames [1, 2, 3, 4, 5]
  a change in frame  5 reaches latent frames [2, 3, 4, 5]
  a change in frame  9 reaches latent frames [3, 4, 5]
  a change in frame 17 reaches latent frames [5]

a Wan transformer with one block: latent (16, 5, 8, 8) -> velocity (16, 5, 8, 8)
  a change in latent frame 5 reaches the output of latent frames [1, 2, 3, 4, 5]

the published sizes, built without values
  Wan 2.1 1.3B: 1.42 billion weights, width 1536, 30 blocks
  Wan 2.1 14B: 14.29 billion weights, width 5120, 40 blocks`}</Output>
<Prose>A published autoencoder shows the pattern from section 3: the first frame alone gives the first latent frame, and a change in frame 17 reaches only latent frame 5. A change in frame 5 reaches latent frames 2 to 5, more than the three layers of section 3 allow, because this network is deeper. Its transformer uses full attention, so a change in the last latent frame reaches the output of all five after one block. The 1.3B model has 1.42 billion weights in this library’s version.</Prose>
<Prose>With the weights and a large graphics card, generating a clip takes a few lines. They are shown for reading and were not run for this lesson:</Prose>
<CodeBlock language="python" filename="wan_text_to_video.py">{`import torch
from diffusers import AutoencoderKLWan, WanPipeline
from diffusers.schedulers import UniPCMultistepScheduler
from diffusers.utils import export_to_video

name = "Wan-AI/Wan2.1-T2V-1.3B-Diffusers"
vae = AutoencoderKLWan.from_pretrained(name, subfolder="vae", torch_dtype=torch.float32)
pipe = WanPipeline.from_pretrained(name, vae=vae, torch_dtype=torch.bfloat16)
pipe.scheduler = UniPCMultistepScheduler.from_config(pipe.scheduler.config, flow_shift=3.0)   # section 7: the shift
pipe.enable_model_cpu_offload()

clip = pipe(prompt="A dog runs along a beach at sunrise, the camera follows from the side",
            height=480, width=832, num_frames=81,     # 1 + 4 x 20 frames, 32,760 tokens
            guidance_scale=5.0).frames[0]
export_to_video(clip, "dog.mp4", fps=16)`}</CodeBlock>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"11. Practice"}</H2>
<Prose>The first three use the main ideas and fit the first-pass route. The fourth needs section 7. The last two go further, and the sixth needs the programs.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Count a clip — core"}</H3>
<Prose>A model makes clips of 57 frames of 480 × 720 pixels. Its autoencoder divides time by 4 and height and width by 8, and a patch covers 2 × 2 latent positions of one frame. The transformer has width <M>{"d=3072"}</M>. How many tokens does a clip have? What share of a block with full attention goes to pairs of tokens? What is the share if blocks take turns, on average over a space block and a time block?</Prose>
<details><summary>Hint</summary><Prose>Pairs cost <M>{"r/(6d)"}</M> times as much as the work on single tokens, where <M>{"r"}</M> is the number of tokens that one token reads.</Prose></details>
<details><summary>Solution</summary><Prose>There are <M>{"1+56/4=15"}</M> latent frames of 60 × 90 positions, so <M>{"30\\times45=1350"}</M> tokens each and 20,250 in all. Full attention: <M>{"20250/18432=1.099"}</M>, so pairs take <M>{"1.099/2.099=52.3\\%"}</M>. Taking turns: a token reads 1,350 or 15 others, 682.5 on average; <M>{"682.5/18432=0.037"}</M>, so pairs take 3.6%. A wide network makes full attention look less extravagant, because its work on single tokens is already large.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A live camera — core"}</H3>
<Prose>A causal autoencoder divides time by 8 and keeps the first frame apart. A camera sends 105 frames, one after the other. How many latent frames are there at the end? After which camera frame can the sixth one be computed? A colleague proposes ordinary padding because “the reconstructions look slightly better”. What would that cost here, and what would it cost for training on single pictures?</Prose>
<details><summary>Hint</summary><Prose>Latent frame 2 stands for frames 2 to 9.</Prose></details>
<details><summary>Solution</summary><Prose>There are <M>{"1+104/8=14"}</M> latent frames. Latent frame <M>{"k"}</M> can be computed after frame <M>{"1+8(k-1)"}</M>, so the sixth after frame 41. With ordinary padding every latent frame would have to wait for later camera frames, and the clip could no longer be encoded exactly in pieces that keep only the past. A single picture would have no later frames to read, so its latent would differ from the first latent frame of a clip that starts with it, and pictures and clips would no longer share one kind of latent.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Pick a winner? — core"}</H3>
<Prose>Two models were trained on this lesson’s moving digits. The team reports, for 500 clips each:</Prose>
<Table caption="Results of an invented comparison" headings={['Clips', 'Flicker', 'Distance per frame', 'One-pixel moves', 'Digit named', 'Set off to the right']} rows={[['Model A', '0.012', '0.99', '98%', '98%', '99%'], ['Model B', '0.031', '0.98', '95%', '96%', '52%'], ['Real clips', '0', '1', '100%', '98%', '50%']]} />
<Prose>The team recommends A: “closer to real clips in the first four columns, and the last one is not about quality”. What do you answer? For its next model the team wants to drop the last column and add one Fréchet distance instead. Would you take the frame reader’s or the motion reader’s, and why?</Prose>
<details><summary>Hint</summary><Prose>Which columns could you fill in by looking at one clip, and which need the whole set?</Prose></details>
<details><summary>Solution</summary><Prose>The first four columns judge clips one at a time, and by them A’s clips are good. The last column judges the set. Real digits set off to either side equally often, and A nearly always sends them to the right. Half of what real clips do is almost missing: ask for ten clips, and most likely all ten start the same way. B is slightly less steady but covers both. So do not recommend A yet. B’s 52% is no fault, since 500 clips of a fair mixture often give 48% or 52%. Ask why A lost one direction, for example whether its training clips held both, and compare again.</Prose><Prose>Take the motion reader’s distance. That reader was trained to tell the two directions apart, so its features differ between them. The frame reader sees single frames, and a digit passes through the same places whichever way it goes. A run with real clips confirms it. When all of them set off to the right, flicker, distance and one-pixel moves stay perfect and the frame distance stays 0.00, while the motion distance rises to roughly 1,400 to 1,600. With both directions it stayed below about 10.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Shift twice — after section 7"}</H3>
<Prose>An image model was tuned with shift <M>{"s=3"}</M>. You extend it to clips with nine times as many positions and follow the square-root rule from there. Which shift do you try? Where does the noise share <M>{"\\sigma=0.25"}</M> of the unshifted schedule end up? Name a reason why the best value may be another one.</Prose>
<details><summary>Hint</summary><Prose>A shift multiplies the ratio <M>{"\\sigma/(1-\\sigma)"}</M>. What do two shifts in a row do?</Prose></details>
<details><summary>Solution</summary><Prose>Two shifts multiply: <M>{"3\\cdot\\sqrt9=9"}</M>. The ratio <M>{"0.25/0.75=1/3"}</M> becomes 3, so <M>{"\\sigma'=0.75"}</M>; the formula gives the same, <M>{"2.25/3"}</M>. The rule assumes that all positions carry the same value. In a clip, positions in neighbouring frames are often nearly equal, while a fast scene repeats itself less, so how much the noise averages out depends on the content. Try a few values and compare the clips.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Reach through a window — deeper"}</H3>
<Prose>A transformer with 30 blocks works on 41 latent frames. A token reads the frames at most <M>{"w"}</M> away from its own. How large must <M>{"w"}</M> be so that the last frame can depend on the first? How many pairs does such a block compare, as a share of full attention? Then a colleague suggests that all 30 blocks use the smallest such window. What would you worry about?</Prose>
<details><summary>Hint</summary><Prose>Count the frame pairs in the window: for a distance of <M>{"k"}</M> frames there are <M>{"41-k"}</M> pairs in each direction.</Prose></details>
<details><summary>Solution</summary><Prose>The distance is 40, and 30 blocks carry it <M>{"30w"}</M> frames, so <M>{"w=2"}</M>. The window holds <M>{"41+2\\cdot40+2\\cdot39=199"}</M> of <M>{"41^2=1681"}</M> frame pairs, 11.8%. “Can depend” is a weak promise, though. Something in frame 1 needs 20 steps through tokens in between to reach frame 41, and every step mixes it with other things. A few blocks with full attention, or a set of frames that every token may read, give a direct route.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Play it backwards — deeper"}</H3>
<Prose>Predict what <Id>{"clip_metrics.py"}</Id> reports for real clips that are played backwards: flicker, distance, one-pixel moves and the two Fréchet distances. Then add the row <code>{`"played backwards": clips.flip(1)`}</code> to <code>rows</code> in a copy of the lesson’s folder and run it. Would the same trick be harmless for clips of a glass that falls and breaks?</Prose>
<details><summary>Hint</summary><Prose>How are starts and directions drawn in <Id>{"make_clips"}</Id>? Is a backward clip something that <Id>{"make_clips"}</Id> could have made?</Prose></details>
<details><summary>Solution</summary><Prose>Flicker 0, distance 1 and 100% one-pixel moves, as before: every frame pair is the same, only swapped. The frames are the same too, so the frame distance is 0.00. The run here gave 11.94 for the motion distance, against 1.51 for the forward clips and 843 for frozen ones. So backward clips are almost, but not quite, clips of the same kind. <Id>{"make_clips"}</Id> draws a start and a direction, and at an edge both directions lead inwards. Clips that start at an edge are therefore twice as common as those with any other combination of start and direction, and no longer so when time is reversed. In a test where all eight combinations were equally common, the backward clips lay no farther away than the forward ones. A falling glass is different. Its backward clip has perfect frames and steady motion but could not happen, and only a judge that knows how the world runs in time would object.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2503.20314">Wan: Open and Advanced Large-Scale Video Generative Models</a>. Its section 4 walks through the autoencoder, the transformer and the training in the order of this lesson.</li>
<li><a href="https://arxiv.org/abs/2204.03458">Ho and colleagues, Video Diffusion Models</a>. Short, and the starting point for turns between space and time and for joint training on pictures. Read it after section 5.</li>
<li><a href="https://arxiv.org/abs/2407.01392">Chen and colleagues, Diffusion Forcing</a>. The idea behind section 8, with other uses in planning. Best after running <Id>{"rollout.py"}</Id>.</li>
<li><a href="https://arxiv.org/abs/2404.12391">Ge and colleagues, On the Content Bias in Fréchet Video Distance</a>. Look at the first figures, and compare them with section 9’s table.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul>
<li><a href="https://arxiv.org/abs/2204.03458">Ho et al. (2022), Video Diffusion Models</a>: attention that takes turns, joint image and video training (table 4).</li>
<li><a href="https://arxiv.org/abs/2310.05737">Yu et al. (2023), Language Model Beats Diffusion (MAGVIT-v2)</a>: causal 3D convolutions and the separate first frame.</li>
<li><a href="https://arxiv.org/abs/2304.08818">Blattmann et al. (2023), Align your Latents (Video LDM)</a>, <a href="https://arxiv.org/abs/2307.04725">Guo et al. (2023), AnimateDiff</a>, and <a href="https://arxiv.org/abs/2311.15127">Blattmann et al. (2023), Stable Video Diffusion</a>: starting from an image model; data selection.</li>
<li><a href="https://arxiv.org/abs/2401.03048">Ma et al. (2024), Latte</a>: a comparison of four ways to arrange space and time attention.</li>
<li><a href="https://arxiv.org/abs/2408.06072">Yang et al. (2024), CogVideoX</a>: autoencoder comparison (table 1), the argument for full attention (figure 5), packing, and the remark on scores for clips that hardly change.</li>
<li><a href="https://arxiv.org/abs/2410.13720">Polyak et al. (2024), Movie Gen</a>: token count, joint training, human evaluation.</li>
<li><a href="https://arxiv.org/abs/2412.03603">Kong et al. (2024), HunyuanVideo</a>, and <a href="https://arxiv.org/abs/2511.18870">HunyuanVideo 1.5 (2025)</a>.</li>
<li><a href="https://arxiv.org/abs/2501.00103">HaCohen et al. (2025), LTX-Video</a>; <a href="https://arxiv.org/abs/2601.03233">HaCohen et al. (2026), LTX-2</a>: sections 3.1 and 3.3 for the two streams and the sound tokens, section 7 for the limits; the model cards of <a href="https://huggingface.co/Lightricks/LTX-2">LTX-2</a>, <a href="https://huggingface.co/Lightricks/LTX-2.3">LTX-2.3</a> and <a href="https://huggingface.co/Lightricks/LTX-2.5">LTX-2.5</a>; <a href="https://ltx.io/release-notes">Lightricks’ release notes</a> for the dates; its <a href="https://github.com/Lightricks/LTX-2/blob/main/packages/ltx-core/README.md">code documentation</a> for the compression.</li>
<li><a href="https://huggingface.co/MiniMaxAI/MiniMax-H3">MiniMax-H3 model card</a> and <a href="https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE">licence</a>; <a href="https://www.minimax.io/news/minimax-h3-open-source">announcement of the open weights (3 August 2026)</a>.</li>
<li><a href="https://arxiv.org/abs/2503.20314">Wan team (2025), Wan</a>; the <a href="https://github.com/Wan-Video/Wan2.1">Wan 2.1</a> and <a href="https://github.com/Wan-Video/Wan2.2">Wan 2.2</a> repositories; the <a href="https://huggingface.co/docs/diffusers/api/pipelines/wan">diffusers page on Wan</a> for the suggested shifts; <a href="https://www.alibabacloud.com/blog/wan3-0-30-second-ai-video-generation-from-any-input_603452">Alibaba Cloud on Wan 3.0 (13 August 2026)</a> and the <a href="https://huggingface.co/Wan-AI">Wan team’s list of open weights</a>.</li>
<li><a href="https://arxiv.org/abs/2403.03206">Esser et al. (2024), Stable Diffusion 3</a>: the resolution shift.</li>
<li><a href="https://arxiv.org/abs/2407.01392">Chen et al. (2024), Diffusion Forcing</a>; <a href="https://arxiv.org/abs/2502.06764">Song et al. (2025), History-Guided Video Diffusion</a>; <a href="https://arxiv.org/abs/2412.07772">Yin et al. (2024), CausVid</a>; <a href="https://arxiv.org/abs/2506.08009">Huang et al. (2025), Self Forcing</a>; <a href="https://arxiv.org/abs/2504.12626">Zhang et al. (2025), FramePack</a>.</li>
<li><a href="https://arxiv.org/abs/1812.01717">Unterthiner et al. (2018), FVD</a>; <a href="https://arxiv.org/abs/2404.12391">Ge et al. (2024), content bias</a>; <a href="https://arxiv.org/abs/2410.05203">Luo et al. (2024), Beyond FVD</a>; <a href="https://arxiv.org/abs/2311.17982">Huang et al. (2023), VBench</a>; <a href="https://arxiv.org/abs/2503.21755">VBench-2.0 (2025)</a>.</li>
<li><a href="https://runway.com/research/introducing-gen-3-alpha">Runway (2024), Introducing Gen-3 Alpha</a>; <a href="https://ycharts.com/news/story/PRN-CN36308-20240610">Kuaishou press release on Kling (10 June 2024)</a>; <a href="https://arxiv.org/abs/2512.16776">Kling team (2025), Kling-Omni</a>. Newest versions: <a href="https://runwayml.com/research/introducing-runway-gen-4.5">Runway Gen-4.5 (1 December 2025)</a>, <a href="https://docs.dev.runwayml.com/guides/models/">Runway’s list of models</a>, <a href="https://kling.ai/blog/kling45preview-is-now-live-subscribers-get-early-access">Kling 4.5 Preview (14 December 2026)</a>.</li>
<li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">UCI Optical Recognition of Handwritten Digits</a> (Alpaydin and Kaynak, CC BY 4.0), shipped with scikit-learn as <code>load_digits</code>; <a href={files + 'data-provenance.md'}>about the data</a>, and <a href={files + 'README.md'}>the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now turn a clip’s frames and size into latent frames, tokens and cost; say why a causal autoencoder keeps the first frame apart; compare full, alternating, causal and windowed attention by cost and by reach; start a video model from an image model without breaking it; explain clip selection, buckets and the shift of the noise schedule; describe how a clip is made longer and how errors build up; and judge a result by consistency and motion together, next to real clips.</Prose>
<Prose><a href={editing()}>Image &amp; Video Editing with Generative Models</a> changes a clip that already exists. <a href={consistency}>Consistency Models &amp; Distillation</a> explains how a sampler with many steps becomes one with a few, which fast video models depend on. <a href={sora}>Sora</a> (planned) looks at one landmark system. From the side of vision and sound, <a href={opticalFlow}>Optical Flow &amp; Video Understanding</a> measures the motion that this lesson generates, and <a href={anyToAny}>Any-to-Any Models</a> carries the idea of one model for several kinds of data further.</Prose></section>
</div> };
