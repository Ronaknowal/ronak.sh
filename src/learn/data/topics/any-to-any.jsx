import { Prose, H2, H3, CodeBlock } from '../../components/content';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ArrowsFigure, CasesFigure, DecidesFigure, DetourFigure, MapFigure, MixFigure, NoticeFigure, OpeningFigure, ReadsFigure, ResultsFigure, WaysFigure } from '../../components/lesson-labs/any-to-any-reading-flow/AaFigures.jsx';
import { CheckLab, FollowLab, MixLab } from '../../components/lesson-labs/any-to-any-reading-flow/AaLabs.jsx';
import { Table } from '../../components/lesson-labs/any-to-any-reading-flow/AaShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/any-to-any/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-six-arrows-between-three-kinds", "1. Six arrows between three kinds"], ["2-three-ways-out-of-the-model", "2. Three ways out of the model"], ["3-what-comes-next-and-where-does-it-end", "3. What comes next, and where does it end?"], ["4-the-mix", "4. The mix"], ["5-a-pair-nobody-trained", "5. A pair nobody trained"], ["6-do-the-two-answers-agree", "6. Do the two answers agree?"], ["7-one-model-or-a-chain", "7. One model or a chain"], ["8-practice", "8. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Any-to-Any Models (Unified Multimodal Generation)', readTime: '~50 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="aa-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Writing a text code by code from shares, as in Causal Language Modeling (Next-Token Prediction); turning pictures and sound into codes, as in Multimodal Tokenization (Visual, Audio, Video).">For a model that reads and writes words, pictures and sound: trace how each output leaves it and who decides what comes next, predict which conversions its training pairs can and cannot teach, and test whether two outputs agree with each other as well as with the request.</LessonIntro>

<Prose opening="route">Two sittings work well. First: sections 1, 2, 3, 5 and 6, then practice 1, 2, 4, 5 and 6. Second: sections 4 and 7, then practice 3, 7 and 8.</Prose>
<Prose>A harbour office types one line: “North gate open, two ships, water high.” One program turns the line into a flag board. Another turns it into a horn call. A captain sees the board, and it shows water level 3. A pilot in the fog hears the horn, and it stands for level 4.</Prose>
<OpeningFigure />
<Prose>Both programs did what the line asked. Levels 3 and 4 are both “high”. So who made the mistake? And would one model that makes both have avoided it?</Prose>

<H2>{"1. Six arrows between three kinds"}</H2>
<Prose>We need a world small enough to check by hand. We made up a harbour in which every <strong>notice</strong> exists in three <strong>kinds</strong> (papers: modalities): a line of words, a flag board and a horn call. These are no real sea signals. A notice has four details: the gate (north, east, south, west), its state (open, closed, wait), the number of ships (one to four) and the water level (1 to 4).</Prose>
<NoticeFigure />
<Prose>Read the board first. The mark of four cells names the gate by its place and the state by its pattern. The dots count the ships. The column on the right is the water level. In the horn call the first two notes name the gate, the next three the state, then comes one short note for each ship. The last note gives the level by its <em>length</em>: 2, 4, 3 and 1 steps for levels 1, 2, 3 and 4. That order is mixed on purpose. “More water, longer note” is right for levels 1 and 2 and wrong for 3 and 4.</Prose>
<Prose>Now the one gap that we built in. <strong>The words say only “low” (levels 1 and 2) or “high” (3 and 4).</strong> There are 192 notices, but only 96 different meanings in words. Everything else passes through words without loss. Such a gap is normal: a caption never says everything that a picture shows.</Prose>
<Prose>Most notices have many right forms. The mark can stand one cell further right, the dots lie anywhere in their two rows, the words come in any order, and the horn call can start higher. So we never compare an answer with one stored answer. A small program, the <strong>reader</strong>, turns any form back into its four details, or says that it cannot be read.</Prose>
<Program file="harbour.py" />
<Output file="harbour.py output">{`192 notices, 96 different meanings in words: 7.58 bits against 6.58
reader: 0 wrong in 1920 rounds; 576 horn calls, each with one meaning
codes per form, mean: words 7, board 48, horn 14.5
share of all codes, equal numbers of each: 10.1%, 69.1%, 20.9%
training: 30 triples, 120 notices; gates [7, 7, 8, 8], states [10, 10, 10], ships [7, 7, 8, 8]
of these with direct pairs: 8 triples, 32 notices; gates [2, 2, 2, 2], states [3, 3, 2], ships [2, 2, 2, 2]
checking: 6 triples, 24 notices; gates [2, 2, 1, 1], states [2, 2, 2], ships [2, 2, 1, 1]
test: 12 triples, 48 notices; gates [3, 3, 3, 3], states [4, 4, 4], ships [3, 3, 3, 3]

north gate, open, two ships, water level 3
words: water high two ships north gate open
horn:  0 2 - 0 1 2 - 3 - 3 - 4 4 4
board:
  . o o . . . . .
  . o o . . . . .
  . . . . . . . .
  . . . . . . . ~
  . . o . . o . ~
  . . . . . . . ~`}</Output>
<H3>{"Which arrow does a lesson teach?"}</H3>
<Prose>Between three kinds there are six directions, one arrow for each. The two dashed ones are taught by no lesson.</Prose>
<ArrowsFigure />
<Table caption="The six directions and where each is taught" headings={['Arrow', 'Direction', 'Lesson']} rows={[
  ['1', 'words to pictures', <a href={topic('text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney')}>Text-to-Image Systems Compared</a>],
  ['2', 'pictures to words', <><a href={topic('multimodal-llms-gpt-4v-gemini-llava-qwen-vl')}>Multimodal LLMs</a> and <a href={topic('vision-language-models-clip-siglip-blip-2')}>Vision-Language Models</a></>],
  ['3', 'words to sound', <><a href={topic('speech-recognition-asr-text-to-speech-tts')}>Speech Recognition & Text-to-Speech</a> for speech, <a href={topic('audio-music-generation-audiolm-musicgen-udio-suno')}>Audio & Music Generation</a> for music</>],
  ['4', 'sound to words', <a href={topic('speech-recognition-asr-text-to-speech-tts')}>Speech Recognition & Text-to-Speech</a>],
  ['5', 'pictures to sound', <>no lesson teaches it; <a href={topic('video-generation-architectures-training')}>Video Generation</a> makes the two together from words</>],
  ['6', 'sound to pictures', 'none'],
]} />
<Prose>That is no accident. Words are the common partner: pictures come with captions, recordings with transcripts. Videos carry pictures and sound together, but a still picture seldom comes with a piece of music made for it. With <em>n</em> kinds there are <em>n</em>(<em>n</em> − 1) directions. Pairs that always contain words cover only 2(<em>n</em> − 1) of them. For three kinds that is 4 of 6, for four kinds (say, with video) 6 of 12.</Prose>
<Prose>In this lesson, <strong>any-to-any</strong> means: one trained model that reads several kinds and writes several kinds. The name promises all arrows. Treat it as a claim to check: which arrows does the model have, and which of them were in its training data?</Prose>
<FlowCheck prompt="A maker’s page says: “Our any-to-any assistant understands text, photos, video and speech, and answers in text and speech.” How many kinds go in, how many come out, and does the name fit the promise of all arrows?"><Prose>Four kinds go in, two come out. The model writes no photos and no video, so many arrows are missing. It is still a model with several kinds in and several out. The list of inputs is longer than the list of outputs, and that is common.</Prose></FlowCheck>
<Prose>Reading a picture turns it into rows of numbers inside the model. <a href={topic('early-fusion-multimodality-llama-4')}>Early Fusion Multimodality</a> follows those rows and stops at models that answer in words. What does an output look like that is not a word?</Prose>

<H2>{"2. Three ways out of the model"}</H2>
<Prose>Take one request, “draw the board for this line”, and follow it out of the model. There are three ways. They differ in what crosses the border of the trained model.</Prose>
<WaysFigure />
<Prose><strong>(a) Codes from one list.</strong> The picture is first turned into codes, for example with a <a href={topic('vq-vae-discrete-latent-spaces')}>VQ-VAE</a>. The model has one long list that holds word pieces, picture codes and sound codes. It gives every code a share and writes the next one, as a language model does. A decoder outside turns the picture codes into a picture. Our small network works this way: its list has 21 words, 4 colours, 8 horn codes and a few marks. The codes need not be written in order. Some models start with a block full of empty places and <strong>fill it in</strong>, many places at once, the surest first; see <a href={topic('discrete-masked-diffusion-d3pm-mdlm-llada')}>Discrete & Masked Diffusion</a>. That is still one list.</Prose>
<Prose><strong>(b) Noise removed inside the same network.</strong> Here the picture stays a block of number rows. In training, noise is added to the block and the network learns to remove it. To answer, the block starts as pure noise and passes through the network many times, each time a little cleaner. The words before it are read in every pass. Words are still written code by code, by the same network. <a href="https://arxiv.org/abs/2408.11039">Transfusion</a> (2024) and <a href="https://arxiv.org/abs/2505.14683">BAGEL</a> (2025) work like this. How noise removal is trained is the subject of <a href={topic('rectified-flow-flow-matching')}>Rectified Flow</a>; <a href={topic('latent-diffusion-stable-diffusion')}>Latent Diffusion</a> shows the picture side.</Prose>
<Prose><strong>(c) Handed to a separate generator.</strong> The model writes a request, and another model, trained separately, makes the picture. The request can be a plain text. It can also be a few <em>vectors</em>. In <a href="https://arxiv.org/abs/2309.05519">NExT-GPT</a> (2023) the language model writes special signal codes. A small trained part turns the vectors behind these codes into the form that a finished generator already accepts. The generators for pictures, sound and video are left unchanged. Vectors can carry more than a sentence, but nobody can read them.</Prose>
<Prose>The borders are not sharp. In <a href="https://arxiv.org/abs/2412.14164">MetaMorph</a> (2024) the language model itself predicts the picture’s vectors, and a separately trained generator paints from them: between (b) and (c). In <a href="https://arxiv.org/abs/2509.17765">Qwen3-Omni</a> (2025) a second network, trained by the same makers and shipped in the same product, writes the speech codes: between (a) and (c). For any system, ask three things. What crosses the border? Which parts were trained together? Which part makes the final picture or sound?</Prose>
<H3>{"Who reads whom inside a picture block"}</H3>
<Prose>A language model lets each place read only backwards. In way (b) that rule changes inside the picture block. All its rows are cleaned at the same time, so there is no “earlier” and “later” among them.</Prose>
<ReadsFigure />
<Prose>Transfusion’s authors tested the rule at a size of 0.76 billion weights. FID measures how far a set of pictures is from real ones, and lower is better (<a href={topic('evaluation-metrics-for-generative-models-fid-is-clip-score')}>Evaluation Metrics</a>). With a single linear layer at the border, FID was 20.3 with reading in both directions and 61.3 with backwards reading only. With a stronger picture part at the border (U-Net blocks) the gap vanished: 16.7 against 16.8. Those blocks already let neighbouring places read each other. So the picture rows must be able to read each other <em>somewhere</em>.</Prose>
<Program file="who_reads_whom.py" />
<Output file="who_reads_whom.py output">{`    w w o p p p e w
  w x . . . . . . .
  w x x . . . . . .
  o x x x . . . . .
  p x x x x x x . .
  p x x x x x x . .
  p x x x x x x . .
  e x x x x x x x .
  w x x x x x x x x`}</Output>
<H3>{"Why not simply predict the numbers?"}</H3>
<Prose>One could let the network predict all the picture’s numbers at once and punish the squared error. For “water high” both level 3 and level 4 are right. The single prediction with the smallest squared error lies between them: 3.5, a level that no board shows. In real pictures this gives blur. All three ways avoid it for the same reason: they <strong>draw one answer</strong> instead of averaging all of them.</Prose>
<H3>{"How many passes?"}</H3>
<Prose>In Transfusion’s published setting a picture is a block of 256 rows and is cleaned in 250 passes. A model that writes a picture of 1,024 codes in order needs 1,024 passes. Do not read this as a race. A cleaning pass works through a whole block, while a writing pass adds one row and can reuse saved work. The numbers show how the two work, not which is faster.</Prose>
<FlowCheck prompt="A model writes the sentence “a red kite over a grey beach” and sends it to a finished picture generator. A second model produces 32 vectors, and the generator was trained further to paint from them. Which ways are these, and what can you still inspect in each?"><Prose>Both are way (c). The first hands over text: you can read it, filter it and correct it. The second hands over vectors: they may hold more, for example the exact shade, but you can only judge the finished picture.</Prose></FlowCheck>
<Prose>In all three ways, something inside the model has to say: now a picture begins.</Prose>

<H2>{"3. What comes next, and where does it end?"}</H2>
<Prose>The answer is one row of codes. It is divided into <strong>blocks</strong>. A block has an <strong>opening mark</strong> that names its kind, then the content, then an <strong>end mark</strong>. Marks are ordinary entries of the list. Here is an answer in two kinds from our harbour, from top to bottom.</Prose>
<DecidesFigure />
<Prose>Two decisions deserve a look. <strong>Which kind comes next?</strong> Either the request settles it, because the user or the program around the model writes the opening mark. Or the model draws the opening mark from its shares like any other code. Suppose that after the last word the model’s scores are 2 for stopping, 1 for opening a board and 0 for opening a horn call. Softmax turns them into 66.5%, 24.5% and 9.0%. If you always take the largest share, you never get a board. The model could draw one, but its habits from training say “stop”. Writing the opening mark for it skips the choice.</Prose>
<Prose><strong>Where does the block end?</strong> A picture of a fixed size has a fixed number of codes, so its end needs no decision. Words and sound have no fixed length. Their end mark must be learned, like every other code.</Prose>
<Prose>A conversation repeats the same step. After words may come a picture, after the picture words again: “Here is the board. Shall I also play it?” The model needs no special part for this. At every end mark it chooses again: another opening mark, or stop. What it chooses follows the order of blocks in its training examples.</Prose>
<H3>{"Strays, and the list of allowed codes"}</H3>
<Prose>In way (a) a word code can turn up in the middle of a picture, because every code has some share. We call that a <strong>stray</strong>. Suppose one code in 1,000 is a stray, each independent of the others. Then a block of 48 codes is clean in 95.3% of all cases, one of 256 in 77.4%, and one of 1,024 only in 35.9%. Length turns a small fault into a common one.</Prose>
<Prose>The cure is simple. While a board is open, set the shares of all codes that are no colours to zero, and allow the end mark only after 48 colours. This is the <strong>allowed list</strong> (papers: constrained decoding, modality mask). <a href="https://arxiv.org/abs/2405.09818">Chameleon’s</a> authors describe such masking for answers in one kind. The same idea keeps text in a given format; see <a href={topic('structured-output-constrained-decoding-outlines-xgrammar')}>Structured Output</a>.</Prose>
<Program file="what_comes_next.py" />
<Output file="what_comes_next.py output">{`After the last word, scores 2, 1, 0:
  stop              66.5%
  open a board      24.5%
  open a horn call   9.0%

One code in 1,000 is of the wrong kind. Blocks without any such code:
     48 codes  95.3%
    256 codes  77.4%
   1024 codes  35.9%

Board of three codes, one written. Next code:
  one colour written: without the list code 0, with it code 5
  three colours written: without the list code 0, with it code 8
  the same with Transformers: [5, 8]`}</Output>
<Prose>The list guarantees a <em>proper</em> board. It does not make the board <em>right</em>: 48 colours in a wrong pattern pass the list. Nor does it repair a wrong choice of kind, because it only starts to work once a block is open.</Prose>
<Prose><strong>At which places does this answer hang on the model, and at which is it settled?</strong> The lab shows a saved answer of the small network that we train in section 5. It was asked for a board and a horn call for the line “north gate free water low one ships”; in the harbour, “free” is another word for open. Move through the answer and watch how the shares of the four groups of codes change at the marks.</Prose>
<FollowLab />
<Prose>Look at three places. At <strong>place 41</strong> the network gives “empty” 51.5%. This one cell decides between water levels 1 and 2, because the request said only “low”. The network settles here what the request left open. At <strong>place 51</strong> the board is finished. We wrote the opening mark for the horn, and the network itself gave it only 40.9%. At <strong>place 63</strong> it closes the horn call by itself with 95.9%, after a last note of two steps. That is the length for level 1, the level that the board shows. Hardly any share goes to a code of the wrong kind, so the allowed list changes little in this answer.</Prose>
<FlowCheck prompt="With the allowed list switched on, a model answers “draw the board” with a perfect-looking board for the wrong gate. What did the list do, and which part of the model would you examine?"><Prose>The list did its whole job: every code is a colour and the length is right. The fault lies in how the model reads the request or joins it to the picture. That is a matter of training, not of the list.</Prose></FlowCheck>
<Prose>The model has learned its choices from examples. So which examples does it get, and how many of each?</Prose>

<H2>{"4. The mix"}</H2>
<Prose><em>This section belongs to the second sitting. Section 5 can be read without it.</em></Prose>
<Prose>One network learns several tasks at once. The recipe that says how often each task appears is the <strong>mix</strong>. “A third of the data is captions” sounds clear, but it hides three different numbers: the share of the <strong>examples</strong>, the share of the <strong>codes</strong> to be written, and the share of the <strong>loss</strong>. Give our harbour equally many examples that ask for words, for a board and for a horn call.</Prose>
<MixFigure />
<Prose>A line of words has 7 codes, a board 48, a horn call 14.5 on average. So the words are 33.3% of the examples and only 10.1% of the codes. If the loss is the plain mean over all codes, they are 10.1% of the loss too. The third bar shows a repair: each word code counts five times, and the words rise to 35.9% of the loss. There is another repair: take the mean inside each example first, then the mean over the examples. Our own runs do that, so boards do not take 69% of our loss.</Prose>
<Prose>With real lengths the effect is larger. <a href="https://arxiv.org/abs/2601.17761">AR-Omni</a> (2026) writes 40 codes for each second of speech and 1,024 for a picture. In 7 seconds of speech with a transcript of 20 word codes, the words are 20 of 300 codes, 6.7%. A caption of 15 codes beside a picture makes 1.4%. Its authors let word codes count ten times in these tasks: 41.7% and 12.8%. Our figures agree with their rounded ones.</Prose>
<Program file="mix.py" />
<Output file="mix.py output">{`Harbour, equal numbers of examples, plain mean over all codes
              examples   codes    loss
  words          33.3%   10.1%   10.1%
  board          33.3%   69.1%   69.1%
  horn           33.3%   20.9%   20.9%
Harbour, each code of the words counts 5 times
              examples   codes    loss
  words          33.3%   10.1%   35.9%
  board          33.3%   69.1%   49.2%
  horn           33.3%   20.9%   14.9%
Speech of 7 seconds at 40 codes a second, 20 word codes
              examples   codes    loss
  words          50.0%    6.7%    6.7%
  speech         50.0%   93.3%   93.3%
The same, words count 10 times
              examples   codes    loss
  words          50.0%    6.7%   41.7%
  speech         50.0%   93.3%   58.3%
Caption of 15 codes, picture of 1,024 codes
              examples   codes    loss
  words          50.0%    1.4%    1.4%
  picture        50.0%   98.6%   98.6%
The same, words count 10 times
              examples   codes    loss
  words          50.0%    1.4%   12.8%
  picture        50.0%   98.6%   87.2%`}</Output>
<Prose><strong>When do the words nearly vanish from the loss, and what brings them back?</strong> Start with captions of 15 codes and pictures of 1,024.</Prose>
<MixLab />
<Prose>With boards of 48 codes, half and half, the words hold 23.8% without any weight. With 1,024 codes even a weight of 10 brings them only to 12.8%. One warning: <strong>a share of the loss is not a share of what is learned.</strong> A task with a small share may be easy and learned early. The shares tell you what the training pushes on, not what comes out.</Prose>
<H3>{"What one task gives another, and what it takes"}</H3>
<Prose>Do tasks in one network help each other? Four studies measured it. They point in different directions, and each holds for its own setting.</Prose>
<Table caption="One task beside another in the same network: four published measurements" headings={['Study and setting', 'Measured', 'Found']} rows={[
  [<><a href="https://arxiv.org/abs/2412.14164">MetaMorph</a>, table 5: LLaMA-3 8B, 200,000 examples of writing pictures</>, 'FID of its pictures, lower is better', 'Alone 110.5. Together with questions about pictures 18.9, about videos 26.5. With other picture data only 84.7 to 97.5.'],
  [<><a href="https://arxiv.org/abs/2410.13848">Janus</a>, table 5: one picture encoder for reading and writing, or two</>, 'Reading: MMBench, higher is better. Writing: FID, lower is better', 'One shared encoder: reading 62.1 when trained for reading only, 52.7 when trained for both. Two encoders: 70.6 for reading only, 69.4 for both. But the shared encoder wrote slightly better: FID 7.11 against 8.53.'],
  [<><a href="https://arxiv.org/abs/2408.11039">Transfusion</a>, table 4: 0.76 billion weights, both designs trained by the same authors</>, 'Right answers on text tasks, percent', 'Text only 53.7. With pictures by way (b) 51.7. The rival design of way (a): 51.9 after its changes for stability and before any picture, 48.9 with pictures.'],
  [<><a href="https://arxiv.org/abs/2509.17765">Qwen3-Omni</a>, table 16: same size, one version without sound, one with</>, 'Tests on pictures and video, percent', 'With sound MMMU rose from 57.22 to 59.33, while MVBench fell from 71.87 to 69.50. The other ten moved by at most 2.5 points, up or down.'],
]} />
<Prose>Three names in the table are tests with fixed questions: MMBench asks about pictures (<a href={topic('multimodal-llms-gpt-4v-gemini-llava-qwen-vl', '#6-what-a-test-score-says')}>Multimodal LLMs</a> shows how to read its scores), MMMU uses exam questions with pictures, and MVBench asks about videos.</Prose>
<Prose>Read the third row slowly. The rival lost 4.8 points in all. Of these, 1.8 come from its <a href={topic('early-fusion-multimodality-llama-4', '#5-what-went-wrong-in-training')}>changes for stable training</a>, with no picture involved, and 3.0 from the picture codes. Way (b) lost 2.0. So pictures cost text ability in both designs at this size, a little less in way (b).</Prose>
<Prose>Together the rows refute two slogans: “tasks always help each other” and “they always harm each other”. <em>What</em> is shared seems to matter. In MetaMorph, learning to read pictures helped writing them far more than other picture data did. In Janus, one encoder that had to serve both jobs cost reading a lot. A <a href="https://aclanthology.org/2026.findings-acl.1853.pdf">survey of 2026</a> concludes that “strong and reproducible evidence of mutual benefits across modalities remains limited”. It speaks of benefits from one kind to another. MetaMorph’s gain lies inside one kind: reading pictures helped writing pictures.</Prose>
<Prose>Mixes also change during training. BAGEL’s table 3 gives the shares by which its examples are drawn. After a first stage with captions only, plain text stays at 5% in the three later stages. In these stages, words to picture falls from 60% to 40% and then 30%. Rows in which words and pictures alternate rise from 25% to 45% and then 60%. Simple pairs come first, long mixed rows later.</Prose>
<FlowCheck prompt="A team asks its model for a transcript in half of all examples and for speech in the other half. The model speaks well and transcribes badly. A colleague says: “It cannot be the mix, it is half and half.” What do you answer?"><Prose>Half of the examples is not half of the codes. A transcript is short, its speech is long, so under a plain mean the transcripts are a small part of the loss. Compute the share first. If it is a few percent, let word codes count more or average inside each example, and train again. If the transcripts stay bad, the mix was not the cause.</Prose></FlowCheck>
<Prose>All of this concerns tasks that are in the mix. What about a direction that is in no example at all?</Prose>

<H2>{"5. A pair nobody trained"}</H2>
<Prose>Our network has seen boards with words, and horn calls with words, in both directions. It has never seen a board beside its horn call. Now we show it a board with water level 3 and open a horn block. What can it play?</Prose>
<DetourFigure />
<Prose>There are two routes. The <strong>detour through words</strong> uses two trained directions one after the other: first the board becomes words, then the words become a horn call. Each step is familiar. But the words say “high”, and from then on nobody knows whether the board showed 3 or 4. The horn has to play one of two lengths.</Prose>
<Prose>The <strong>direct route</strong> asks for the horn at once. The board is still in view, with its level 3. So the direct route <em>could</em> do better. Does anything in the training tell the network how?</Prose>
<H3>{"What pairs with words can tell"}</H3>
<Prose>Think of a clerk who may study all training pairs. From boards with words the clerk learns that columns of 3 and 4 are called “high”. From horn calls with words, that last notes of 3 steps and of 1 step are called “high”. But which column belongs to which length? There are 4 × 3 × 2 × 1 = 24 ways to match four columns with four lengths. The words rule out 20. Four are left: the two low levels can be matched in two ways, and the two high ones in two ways. No pair with words tells these four apart.</Prose>
<Prose>So even a perfect clerk is right about the level in half of all cases on average, if both levels are equally common and nothing else gives a hint. Not because of poor skill, but because of missing information. This is the main idea of the lesson:</Prose>
<Prose><strong>Pairs with words alone do not say how the parts that words leave out belong together. Something else must.</strong></Prose>
<Prose>What can “something else” be? A few direct pairs. Words that say more. A habit shared by both kinds, for example that more water always means a longer note; we removed that one on purpose. Or a kind in between that keeps the detail, such as a video that has both picture and sound.</Prose>
<H3>{"First the simplest rival"}</H3>
<Prose>In this small world no network is needed. A program can be <em>told</em> how to read a board and how to write a horn call. It gets every gate, state and number of ships right. For the level it must toss a coin, and reaches 49.3% on our test boards. Two direct pairs are enough to settle its table, one with low and one with high water: 100%. So why train a network? Not to solve the harbour. The network is told nothing. It sees rows of codes, as a large model does, and we can watch what it takes from its pairs, because we know what they contain.</Prose>
<H3>{"Six small trainings"}</H3>
<Prose>One small network: 2 layers, width 64, one list of 40 codes, 6,000 steps on a processor. It is trained in three ways, each twice with other random numbers.</Prose>
<Table caption="Three trainings of the same network" headings={['Training', 'Pairs', 'What it tests']} rows={[
  ['Words only', 'boards with words, horn calls with words, both directions', 'the gap'],
  ['With direct pairs', 'the same, and boards beside horn calls for 32 of the 120 training notices', 'a cure'],
  ['Four water words', 'pairs with words only, but the words name all four levels', 'whether the gap in the words was the cause'],
]} />
<Prose>For the test we kept 12 of the 48 combinations of gate, state and ships out of all training, with all four levels: 48 notices, each on 20 differently drawn boards. The network has seen each detail, but never these combinations. The intervals below draw these 12 combinations again and again. They speak about other combinations of this small world, not about a wider one. They do not cover a new training. For that, compare the two runs. An answer counts only if all four details are right. In the detour we write the words again in one fixed order before the second step, so that the order of the words cannot carry a hidden hint.</Prose>
<ResultsFigure />
<Table caption="Board to horn on new combinations, percent of answers; two trainings each" headings={['Training and route', 'Gate, state, ships and low/high right', 'Water level right, where low/high is right', 'All four right']} rows={[
  ['Words only, asked directly', '0 and 0', 'no answer readable', '0 and 0'],
  ['Words only, through words', '100 and 100', '50 and 50', '50 and 50'],
  ['With direct pairs, asked directly', '0 and 23.2', '100 and 100', '0 and 23.2'],
  ['With direct pairs, through words', '100 and 100', '50 and 50', '50 and 50'],
  ['Four water words, asked directly', '0 and 0', 'no answer readable', '0 and 0'],
  ['Four water words, through words', '100 and 100', '100 and 100', '100 and 100'],
]} />
<Prose><strong>The detour did what the arithmetic says.</strong> With “low” and “high” it was right in 50% of the cases in every run. That limit is built in; found is only that the network reaches it. With four water words the same detour got everything right. So the gap was in the words, not in the network.</Prose>
<Prose><strong>The untrained direction did not answer at all.</strong> We opened a horn block, and the network mostly wrote words into it. In a check with 192 boards for each of the four networks without direct pairs, 39% to 73% of the answers held a line of words with the right gate, state and ships. (We do not publish the weights, so you cannot repeat this one check.) In the second run of both trainings, 13% and 18% of the horn blocks were closed empty. Our reading: in the training, the mark after a board was always the one for words. So nothing taught the network to heed that mark, and it kept its habit. Even with four water words, where nothing is missing, not one direct answer could be read. The allowed list did not rescue it: then every code was a horn code, but still no call could be read. In these runs, knowing both halves did not give the network the direction between them.</Prose>
<Prose><strong>The direct pairs cured one half of the problem and not the other.</strong> We had hoped that they would push the direct route above 50%. From board to horn they did not: all four details were right in 0% and 23.2% of the answers, and the interval of the second run is 2 to 47. From horn to board it was 24.1% (6 to 46) and 46.9% (22 to 73). The last interval reaches past 50%, so by the rule that we fixed before the runs this case is not settled. The two runs also differ a lot from each other. But look at the level: it was right every time where low or high was right, on combinations that the network had never seen. The pairs did teach what the words leave out. What failed was the part that words carry easily.</Prose>
<Prose>After seeing this, we looked at which gate, state and ships the direct answers named. One of the eight combinations from the direct pairs came up in 96% and 55% of the horn calls, and in 68% and 14% of the boards. A right answer can never name one of the eight, because no test combination is among them. So look at the wrong answers alone: those that can be read, but have a wrong gate, state or number of ships. Among them it was 96% and 72%, and 91% and 32%. A random change of one detail would give 16% to 21%. So in three of the four cases the network leaned strongly on those few examples, in the fourth only a little. We tried only one number of direct pairs, so we cannot say how many would be enough. We also calculated what a mixture would score: gate, state and ships through words, and only the level from the direct answer. It is right in all cases from board to horn in both runs. This idea came after the results, so it is a suggestion to test, not a finding.</Prose>
<Prose>The four trained directions stayed at 98.8% or better in every run, so in this world the additional pairs cost them almost nothing.</Prose>
<Prose>The runs show what this small network does in this small world, and nothing about large models. For this lesson we ran no published any-to-any model. The counting argument above needs no run. It holds for any model whose training contains only such pairs and no other hint.</Prose>
<Program file="any_to_any.py" />
<Prose>The answers of all six trained networks are saved beside the program. This program reads them and prints the results of sections 5 and 6, together with the rules that use no network. One of these rules, “nearest example, twice”, can only repeat training notices. No test combination is among them, so its 0% for all four details is built in.</Prose>
<Program file="read_answers.py" />
<Output file="read_answers.py output">{`RULES WITHOUT A NETWORK: board to horn, 48 test notices x 20 boards, percent
                                          readable  words' part  level*   all four [95%]
guess every detail                        100.0     0.7        47.1       0.6 [0, 1]
nearest example, twice                    100.0     0.0        47.9       0.0 [0, 0]
linear reader, twice                       19.2     4.4        45.1       1.8 [0, 4]
told table, no direct pair                100.0   100.0        49.3      49.3 [47, 51]
told table, two direct pairs              100.0   100.0       100.0     100.0 [100, 100]
* right level among answers with low/high right; half of them by luck

NETWORKS: board to horn
                                          readable  words' part  level*   all four [95%]
words only, run 0, asked directly           0.0     0.0           -       0.0 [0, 0]
words only, run 0, through words          100.0   100.0        50.0      50.0 [50, 50]
words only, run 1, asked directly           0.0     0.0           -       0.0 [0, 0]
words only, run 1, through words          100.0   100.0        50.0      50.0 [50, 50]
with direct pairs, run 0, asked directly  100.0     0.0       100.0       0.0 [0, 0]
with direct pairs, run 0, through words   100.0   100.0        50.0      50.0 [50, 50]
with direct pairs, run 1, asked directly  100.0    23.2       100.0      23.2 [2, 47]
with direct pairs, run 1, through words   100.0   100.0        50.0      50.0 [50, 50]
four water words, run 0, asked directly     0.0     0.0           -       0.0 [0, 0]
four water words, run 0, through words    100.0   100.0       100.0     100.0 [100, 100]
four water words, run 1, asked directly     0.0     0.0           -       0.0 [0, 0]
four water words, run 1, through words    100.0   100.0       100.0     100.0 [100, 100]

NETWORKS: horn to board
                                          readable  words' part  level*   all four [95%]
words only, run 0, asked directly           0.0     0.0           -       0.0 [0, 0]
words only, run 0, through words          100.0   100.0        50.0      50.0 [50, 50]
words only, run 1, asked directly           0.0     0.0           -       0.0 [0, 0]
words only, run 1, through words          100.0   100.0        50.0      50.0 [50, 50]
with direct pairs, run 0, asked directly   98.6    24.1       100.0      24.1 [6, 46]
with direct pairs, run 0, through words   100.0   100.0        50.0      50.0 [50, 50]
with direct pairs, run 1, asked directly   89.8    46.9       100.0      46.9 [22, 73]
with direct pairs, run 1, through words   100.0   100.0        50.0      50.0 [50, 50]
four water words, run 0, asked directly     0.0     0.0           -       0.0 [0, 0]
four water words, run 0, through words    100.0   100.0       100.0     100.0 [100, 100]
four water words, run 1, asked directly     0.0     0.0           -       0.0 [0, 0]
four water words, run 1, through words    100.0   100.0       100.0     100.0 [100, 100]

THROUGH WORDS, passed on as written instead of in one fixed form: all four right, percent
words only, run 0: board to horn 50.0 against 50.0; horn to board 47.5 against 50.0
words only, run 1: board to horn 50.0 against 50.0; horn to board 51.1 against 50.0
with direct pairs, run 0: board to horn 51.9 against 50.0; horn to board 48.8 against 50.0
with direct pairs, run 1: board to horn 50.1 against 50.0; horn to board 45.8 against 50.0
four water words, run 0: board to horn 100.0 against 100.0; horn to board 100.0 against 100.0
four water words, run 1: board to horn 100.0 against 100.0; horn to board 100.0 against 100.0

WHICH LEVEL OF THE BOARD BECOMES WHICH LEVEL OF THE HORN (asked directly; answers with low/high right)
words only, run 0: 1 -> 1: 0, 2: 0; 2 -> 1: 0, 2: 0; 3 -> 3: 0, 4: 0; 4 -> 3: 0, 4: 0
words only, run 1: 1 -> 1: 0, 2: 0; 2 -> 1: 0, 2: 0; 3 -> 3: 0, 4: 0; 4 -> 3: 0, 4: 0
with direct pairs, run 0: 1 -> 1: 240, 2: 0; 2 -> 1: 0, 2: 240; 3 -> 3: 240, 4: 0; 4 -> 3: 0, 4: 240
with direct pairs, run 1: 1 -> 1: 240, 2: 0; 2 -> 1: 0, 2: 240; 3 -> 3: 240, 4: 0; 4 -> 3: 0, 4: 240
four water words, run 0: 1 -> 1: 0, 2: 0; 2 -> 1: 0, 2: 0; 3 -> 3: 0, 4: 0; 4 -> 3: 0, 4: 0
four water words, run 1: 1 -> 1: 0, 2: 0; 2 -> 1: 0, 2: 0; 3 -> 3: 0, 4: 0; 4 -> 3: 0, 4: 0

TRAINED DIRECTIONS on test notices: whole answers right, percent [95% over triples]; words count to low/high
                           words to board     board to words     words to horn      horn to words      
words only, run 0          100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   
words only, run 1          100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   
with direct pairs, run 0   100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   
with direct pairs, run 1    98.8 [96, 100]    100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   
four water words, run 0    100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   
four water words, run 1    100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   100.0 [100, 100]   

CODES OF THE WRONG KIND in direct answers, and whole answers right with the allowed list
words only, run 0: B>H: 6059 of 6720 codes, 960 of 960 answers; readable 0.0 -> 0.0, right 0.0 -> 0.0 | H>B: 6464 of 6505 codes, 957 of 960 answers; readable 0.0 -> 0.7, right 0.0 -> 0.0
words only, run 1: B>H: 5824 of 5824 codes, 832 of 960 answers; readable 0.0 -> 0.0, right 0.0 -> 0.0 | H>B: 6720 of 6720 codes, 960 of 960 answers; readable 0.0 -> 8.3, right 0.0 -> 0.0
with direct pairs, run 0: B>H: 0 of 13888 codes, 0 of 960 answers; readable 100.0 -> 100.0, right 0.0 -> 0.0 | H>B: 0 of 46080 codes, 0 of 960 answers; readable 98.6 -> 98.6, right 24.1 -> 24.1
with direct pairs, run 1: B>H: 0 of 13838 codes, 0 of 960 answers; readable 100.0 -> 100.0, right 23.2 -> 23.2 | H>B: 0 of 46080 codes, 0 of 960 answers; readable 89.8 -> 89.8, right 46.9 -> 46.9
four water words, run 0: B>H: 6441 of 6720 codes, 960 of 960 answers; readable 0.0 -> 0.0, right 0.0 -> 0.0 | H>B: 6747 of 6924 codes, 960 of 960 answers; readable 0.0 -> 3.2, right 0.0 -> 0.0
four water words, run 1: B>H: 5481 of 5481 codes, 783 of 960 answers; readable 0.0 -> 0.0, right 0.0 -> 0.0 | H>B: 7818 of 8650 codes, 960 of 960 answers; readable 0.0 -> 2.1, right 0.0 -> 0.0

WHAT THE NETWORK WOULD OPEN BY ITSELF, mean shares in percent: words, board, horn, stop
words only, run 0: given words 0.0 24.7 75.2 0.0 | given a board 100.0 0.0 0.0 0.0 | given a horn 100.0 0.0 0.0 0.0 | after a board asked for in words 0.0 0.0 0.0 100.0
words only, run 1: given words 0.0 26.0 74.0 0.0 | given a board 100.0 0.0 0.0 0.0 | given a horn 100.0 0.0 0.0 0.0 | after a board asked for in words 0.0 0.0 0.0 100.0
with direct pairs, run 0: given words 0.0 26.9 73.0 0.0 | given a board 94.6 0.0 5.2 0.0 | given a horn 95.7 4.1 0.0 0.0 | after a board asked for in words 0.0 0.1 6.8 93.0
with direct pairs, run 1: given words 0.0 27.6 72.3 0.0 | given a board 91.4 0.0 8.5 0.0 | given a horn 96.8 3.1 0.1 0.0 | after a board asked for in words 0.0 0.1 11.5 88.3
four water words, run 0: given words 0.0 24.7 75.2 0.0 | given a board 100.0 0.0 0.0 0.0 | given a horn 100.0 0.0 0.0 0.0 | after a board asked for in words 0.0 0.0 0.0 100.0
four water words, run 1: given words 0.0 26.0 73.9 0.0 | given a board 100.0 0.0 0.0 0.0 | given a horn 100.0 0.0 0.0 0.0 | after a board asked for in words 0.0 0.0 0.0 100.0

TWO ANSWERS FOR ONE LINE OF WORDS, drawn codes, 24 lines x 40, percent
fits = gate, state, ships and low/high as asked; level = same level, among pairs in which both fit [95% over triples]; * = with the allowed list
                                  board fits  horn fits | both fit: agree  differ | same mistake  other disagreement  not readable | level [95%]
run 0, separate calls              98.6       99.8  |           48.5    49.9  |    0.0           0.6                 0.9       |  49.3 [47, 52]
run 0, one run, board first        98.6       61.1  |           60.3     0.3  |    0.1          34.2                 5.1       |  99.5 [98, 100]
run 0, one run, horn first         84.4       99.8  |           83.6     0.5  |    0.0           3.5                12.3       |  99.4 [99, 100]
run 0, separate calls *            99.3       99.7  |           52.6    46.4  |    0.0           0.5                 0.5       |  53.2 [49, 57]
run 0, one run, board first *      99.3       60.0  |           59.9     0.1  |    0.0          38.5                 1.5       |  99.8 [99, 100]
run 0, one run, horn first *       84.7       99.7  |           84.2     0.3  |    0.0           4.5                11.0       |  99.6 [99, 100]
run 1, separate calls              97.5       99.0  |           49.1    47.4  |    0.0           0.5                 3.0       |  50.9 [49, 53]
run 1, one run, board first        97.5       77.4  |           76.0     0.2  |    0.1          18.8                 4.9       |  99.7 [99, 100]
run 1, one run, horn first         69.0       99.0  |           67.0     1.2  |    0.0          13.9                17.9       |  98.2 [97, 99]
run 1, separate calls *            98.9       99.5  |           50.8    47.5  |    0.0           0.5                 1.1       |  51.7 [48, 55]
run 1, one run, board first *      98.9       79.2  |           78.4     0.2  |    0.1          19.3                 2.0       |  99.7 [99, 100]
run 1, one run, horn first *       70.9       99.5  |           69.6     1.4  |    0.0          11.8                17.3       |  98.1 [97, 99]

LOOKED UP AFTER THE RESULTS WERE KNOWN: direct answers of the networks with direct pairs, percent
run 0, B>H: gate 95.8, state 66.7, ships 8.3, level 100.0; gate, state and ships are one of the 8 combinations from the direct pairs 95.8; level from here, the rest through words 100.0
run 0, H>B: gate 78.1, state 42.1, ships 81.6, level 98.6; gate, state and ships are one of the 8 combinations from the direct pairs 68.0; level from here, the rest through words 98.6
run 1, B>H: gate 96.5, state 58.3, ships 43.9, level 100.0; gate, state and ships are one of the 8 combinations from the direct pairs 54.9; level from here, the rest through words 100.0
run 1, H>B: gate 89.8, state 48.5, ships 88.1, level 89.8; gate, state and ships are one of the 8 combinations from the direct pairs 13.8; level from here, the rest through words 89.8

ALSO LOOKED UP AFTERWARDS: readable answers with a wrong gate, state or number of ships
run 0, one question, board to horn: 960 wrong, 95.8 name one of the 8; by chance 20.8
run 0, one question, horn to board: 716 wrong, 91.2 name one of the 8; by chance 20.7
run 0, one run, horn after the board: 329 wrong, 17.6 name one of the 8; by chance 18.4
run 0, one run, board after the horn: 34 wrong, 47.1 name one of the 8; by chance 20.2
run 1, one question, board to horn: 737 wrong, 71.5 name one of the 8; by chance 18.7
run 1, one question, horn to board: 412 wrong, 32.0 name one of the 8; by chance 15.6
run 1, one run, horn after the board: 189 wrong, 38.6 name one of the 8; by chance 19.3
run 1, one run, board after the horn: 133 wrong, 9.8 name one of the 8; by chance 15.4`}</Output>
<H3>{"What this means for a large model"}</H3>
<Prose>A maker who says “our model turns pictures into music” may mean two things: such pairs were trained, or the request simply gives an answer. In <a href="https://arxiv.org/abs/2402.12226">AnyGPT’s</a> first training every pair contained text, and its authors describe text as the bridge between the other kinds. If you ask such a model for music to a photograph, test exactly what a caption would <em>not</em> say. If the music fits only what a caption would say, a chain through words could have done the same. The same pattern is known from languages: <a href={topic('machine-translation-cross-lingual-transfer')}>Machine Translation</a> shows it for pairs of languages without shared texts.</Prose>
<FlowCheck prompt="A model learned drawings with descriptions, and melodies with descriptions. The descriptions name the mood but never the speed. In the drawings, the speed shows in the length of the strokes. Can the model turn a drawing into a melody at the right speed? What would you add to the training?"><Prose>The descriptions do not say which stroke length belongs to which speed, so these pairs do not teach it. It may be right by chance or through a shared habit, and only a test can show that. Add drawings beside their melodies for some examples, or name the speed in the descriptions of both.</Prose></FlowCheck>
<Prose>So one answer can miss what its input showed. With two answers something else can go wrong: they can contradict each other.</Prose>

<H2>{"6. Do the two answers agree?"}</H2>
<Prose>Back to the captain and the pilot. One line of words, two outputs: a board and a horn call. Four things can happen, if both can be read.</Prose>
<CasesFigure />
<Prose>The second row is the opening story. Each output fits the request, and still they disagree, because the request left a choice open and each output chose for itself. The last row is just as important: both outputs agree perfectly and both are wrong. <strong>Agreement is not correctness.</strong></Prose>
<Prose>So one number is not enough. Report four, which add up to 100%: <strong>both right</strong>, <strong>same mistake</strong>, <strong>disagree</strong>, <strong>not readable</strong>. Say also what “right” means. Here it means that an output fits the words. Whether two fitting outputs show the same level is counted separately.</Prose>
<H3>{"One run or two separate calls"}</H3>
<Prose>There are two ways to get two outputs from one model. In <strong>separate calls</strong> each output sees only the request. If the line says “high”, the board draws 3 or 4 and the horn draws 3 or 4, independently. With equal shares they meet in half of all cases. In <strong>one run</strong> the board is written first, and the horn call is written while the board is in view. Now the horn <em>can</em> follow the board. It does so only if training taught it how, and we know from section 5 what that takes.</Prose>
<Prose>We tested this with the networks that had direct pairs: 24 lines of words, 40 drawn answers for each line. Those pairs also contained rows in which a board and a horn call follow one line of words, so both orders are trained.</Prose>
<Table caption="Two answers to one line of words, percent of 960 pairs; run 0 and run 1" headings={['How', 'Both right, same level', 'Both right, other level', 'Same mistake', 'Disagree otherwise', 'Not readable']} rows={[
  ['Separate calls', '48.5 and 49.1', '49.9 and 47.4', '0 and 0', '0.6 and 0.5', '0.9 and 3.0'],
  ['One run, board first', '60.3 and 76.0', '0.3 and 0.2', '0.1 and 0.1', '34.2 and 18.8', '5.1 and 4.9'],
  ['One run, horn first', '83.6 and 67.0', '0.5 and 1.2', '0 and 0', '3.5 and 13.9', '12.3 and 17.9'],
]} />
<Prose><strong>Separate calls</strong> almost always fit the request, and the levels meet in half of these pairs. That half is built in. This is the harbour office of the opening story.</Prose>
<Prose><strong>In one run</strong> the second output follows the first. Where both fit the request, they show the same level in 98% to 100% of the pairs, on new combinations. That was found, not built in. But it has a price. The second output fits the request less often than when it was asked for alone: after a board, the horn call falls from 99.8% to 61.1% in the first training and from 99.0% to 77.4% in the second. After a horn call, the board falls from 98.6% to 84.4% and from 97.5% to 69.0%. Why, we do not know. We looked afterwards whether the explanation of section 5 carries over. The wrong horn calls name one of the eight combinations in 18% and 39% of the cases, the wrong boards in 47% and 10%. A random change of one detail would give 15% to 20%. That is no common pattern.</Prose>
<Prose>So “made in one run” was no guarantee here. It closed the gap in the level and opened another one.</Prose>
<Prose><strong>The simplest repair needs no new model: settle what the request leaves open, then make two separate calls.</strong> Write “water 3” instead of “water high”. Our training with four water words supports this. There, words to board and words to horn were right in 100% of the test answers in both runs, level included, so the two outputs agree. Note the limits: it is another training, and it always took the likeliest code instead of drawing one. The other simple way is to make the second output from the first. Through words, that keeps only what the words say. Asked directly, it needs what section 5 found hard.</Prose>
<Prose>This also answers the opening story. Neither program made a mistake. The request left the level open, and nobody passed the choice on. One model that makes both in one run could have passed it on, if its training had taught it to. A request that says “water 3” would have done it with two programs.</Prose>
<H3>{"Who checks the checker?"}</H3>
<Prose>In the harbour a small program reads both outputs exactly. Real pictures and sounds have no such reader. A common substitute is to let a model describe both outputs in words and compare the descriptions. <strong>Which fault does each kind of check miss?</strong> The lab starts with the opening story. Change one output at a time.</Prose>
<CheckLab />
<Prose>Start: “compared through words” finds nothing, because 3 and 4 have the same word. The check is blind exactly where the words are. Now set both gates to south. The two outputs agree in every detail, and only the comparison with the request finds the fault. You need both: a comparison between the outputs, in terms fine enough for what matters, and a comparison of each output with the request.</Prose>
<H3>{"What published tests measure"}</H3>
<Prose><strong>Do two outputs match?</strong> <a href="https://arxiv.org/abs/2305.11846">CoDi</a> (2023) makes several kinds together with linked diffusion models. Its authors measure the cosine similarity of two outputs in a shared space of vectors. For picture and text made from sound it was 0.251 for separate and 0.260 for joint writing; for sound and text made from a picture, 0.244 and 0.256. Joint is higher in every row of their table, by little. How much of a contradiction such a number would notice is not stated.</Prose>
<Prose><strong>Does the model paint what it can also read?</strong> <a href="https://arxiv.org/abs/2604.25072">XTC-Bench</a> (2026) asks for the same single facts twice: once when the model paints a scene, once when it answers questions about a picture of that scene. It uses 1,970 scenes with 31,735 facts, and a language model as judge. For BAGEL, both were right for 50.6% of the facts, wrong in the same way for 3.3%, wrong in different ways for 3.7%, only one was right for 20.4%, and for 22.1% something was missing. These are our four numbers with finer names. The highest score for agreement, 0.717, went to a pair of two models, GPT-5 for reading and GPT-Image-1.5 for painting; the authors call it a composed reference. The best single system, Gemini 2.5 Flash Image, had 0.694. So two outputs can match without coming from one model.</Prose>
<Prose><a href="https://arxiv.org/abs/2602.23711">VGUBench</a> (2026) puts 2,164 questions to unified models and lets them answer in words or as a picture. BAGEL’s answers were right for 77.0% in words and 0.2% as a picture. When it only had to paint a given answer, 11.3% were right. So painting text is hard in itself, but that is our reading of only one part of the gap. The authors do not see the quality of the pictures as the main cause. What a model knows in one kind it does not automatically show in another. <a href="https://arxiv.org/abs/2602.02140">GapEval</a> (2026) found something similar for new knowledge: after an edit to what a model says about a picture, what it paints hardly changed. Its set is small, about 100 pieces of knowledge.</Prose>
<Prose>There is also a danger in agreement. People trust a report more when text, picture and sound tell the same story. One model can make all three from one invented request. Then their agreement shows only that they have the same source, and nothing about the world. CoDi’s authors name invented videos and sound clips as a risk of their own work.</Prose>
<Prose><strong>Does joint writing help?</strong> For Dynin-Omni, which fills in text, picture and speech, the authors compared all at once with one kind first. With 128 passes, all at once scored 7.93 of 10 against 7.91 for the best kind-first order. With 256 passes in all, kind first reached 7.95. The differences are tiny, and a model was the judge. For writing in one go we found no large measured gain here.</Prose>
<H3>{"When an output comes back as an input"}</H3>
<Prose>A user says: “Good, but close the gate.” Now the model’s own board becomes an input. Two things can go wrong beyond the usual. The board passes through encoder and decoder again and may lose detail each time. And a mistake in the first board is now part of the request. The test therefore needs a third question: did everything stay that was not meant to change? <a href={topic('image-video-editing-with-generative-models-inpainting-instructpix2pix')}>Image & Video Editing</a> works it out for pictures.</Prose>
<FlowCheck prompt="A shop asks one model for a poster and a radio spot: “Sale this weekend.” The poster says Saturday, the spot says Sunday. Did either miss the request? Name a repair that needs no training, and say what it cannot repair."><Prose>Neither missed it: both days are in the weekend. Settle the day in the request, “Sale on Saturday”, and ask for both again, even in two separate calls. This repairs only details that you know to be open. The outputs may still differ in something that nobody thought of, such as the opening hours, so compare them in the details that matter.</Prose></FlowCheck>
<Prose>You can now trace one model from its request to a judged answer. The last question is whether to use one model at all.</Prose>

<H2>{"7. One model or a chain"}</H2>
<Prose>Should one buy or build one model for everything, or join separate models? A <strong>chain</strong> puts models one after another: a reader turns the picture into words, a second model turns the words into sound. In the drawing, the dashed arrows inside the one model are directions that need more than pairs with words.</Prose>
<MapFigure />
<Table caption="What each choice gives and costs" headings={['Question', 'Chain of separate models', 'One model']} rows={[
  ['What passes from input to output?', 'What the hand-over format can hold', 'What the shared rows hold, if training rewarded it'],
  ['How do errors add up?', 'They multiply: a first part that is right in 9 of 10 cases and a second in 8 of 10 give 0.9 × 0.8 = 72%, if their errors are independent', 'There is no hand-over, but also no place to look when something is wrong'],
  ['Can someone read along, filter or correct?', 'Yes, in the text between the parts', 'Only in the finished output'],
  ['What about a new direction?', 'Works at once through words, within the limit of the words', 'Must be trained, or tested before anyone relies on it'],
  ['What happens when one skill is retrained?', 'The other parts stay as they are', 'Other skills may move and must be tested again'],
]} />
<Prose>Our runs speak to the first line only. As long as the words named only low and high, the route through words stopped at 50%. When they named all four levels, it got everything right. The direct route never beat it. A chain could also pass on codes or a table of details instead of a sentence. <strong>The hand-over format decides what survives, not the number of models.</strong> We did not compare one network with two separately trained ones, so we cannot say which is better at equal cost.</Prose>
<H3>{"What published comparisons show"}</H3>
<Prose><strong>Chameleon</strong> writes words and pictures from one list of codes. Its authors compared it in 2024 with chains: GPT-4V and Gemini Pro wrote answers with captions, and DALL-E 3 painted the captions. For each of 1,048 requests three people chose the better answer, and a tie counts half. Against GPT-4V the counts are 375 wins, 331 ties and 342 losses, or 51.6%. Against Gemini the paper’s text says 60.4%. The counts in its table 11 are 435 wins, 362 ties and 251 losses, or 58.8% by the same rule; 60.4% stands there for requests that contain a picture. We use the counts. The three people often differed: Krippendorff’s alpha, which is 1 for full agreement and 0 for chance, was 0.40 and 0.34. So one model did about as well as one chain and somewhat better than the other. All of these models are more than two years old.</Prose>
<Prose><strong>Qwen3-Omni</strong> goes the other way and builds a border into one product. One network writes the text, a second one speaks it. As one reason its makers name that outside parts, such as a search or a safety filter, can act on the text before it is spoken. That is the third line of our table.</Prose>
<H3>{"Four named systems, 24 December 2026"}</H3>
<Prose>In August 2024 OpenAI made the clearest claim of one model for everything: in <a href="https://openai.com/index/gpt-4o-system-card/">GPT-4o</a>, text, sound and pictures are all processed “by the same neural network”. Here is what makers say about four later systems. The letters are the three ways of section 2. “Not stated” means that we did not find it on the pages in the last column.</Prose>
<Table caption="Inputs, outputs and the way out, by their makers’ own words" headings={['System', 'In', 'Out', 'How outputs leave', 'Pages read']} rows={[
  [<a href="https://deepmind.google/models/model-cards/gemini-omni-1-2-flash/">Gemini Omni 1.2 Flash, November 2026</a>, 'words, pictures, sound, video', 'video with sound', 'Not stated. The card of the first version says “transformer-based”.', 'both model cards, launch post'],
  [<a href="https://arxiv.org/abs/2604.15804">Qwen3.5-Omni, April 2026</a>, 'words, pictures, sound, video', 'words, speech', 'Between (a) and (c): a second network writes speech codes in step with the words.', 'technical report'],
  [<a href="https://arxiv.org/abs/2603.27538">LongCat-Next, March 2026</a>, 'words, pictures, sound', 'words, pictures, speech', '(a): codes for all kinds, several levels of codes for each place, then decoders.', 'technical report'],
  [<a href="https://arxiv.org/abs/2604.00007">Dynin-Omni, April 2026</a>, 'words, pictures, speech, video', 'words, pictures, speech', '(a), filled in from marks: one list of codes for all kinds.', 'technical report'],
]} />
<Prose>Compare the second and third columns. “Omni” often describes the inputs. Google calls Gemini Omni a model that can “create anything from any input — starting with video” and says that pictures and sound as outputs will follow “in time”. A later model of the Qwen line, <a href="https://www.alibabacloud.com/help/en/model-studio/qwen3-8-omni-flash">Qwen3.8-Omni-Flash</a>, writes only words; its <a href="https://www.alibabacloud.com/help/en/model-studio/qwen3-8-omni-flash-realtime">realtime version</a> adds sound.</Prose>
<Prose>Models that write words, pictures and sound do exist, with weights that anyone may load: <a href="https://huggingface.co/meituan-longcat/LongCat-Next">LongCat-Next</a> and <a href="https://huggingface.co/snu-aidas/Dynin-Omni">Dynin-Omni</a> from the table, and <a href="https://huggingface.co/inclusionAI/Ming-flash-omni-2.0">Ming-flash-omni 2.0</a> (February 2026). All three cards name the MIT licence. We also searched for one that its maker sells as a finished service, and found none. A search that finds nothing is weak evidence. We ran none of these systems, and the table is no ranking.</Prose>
<FlowCheck prompt="A radio station turns charts of election results into spoken reports. An editor must be able to correct every report before it goes on air. Which line of the table settles the choice, and what does it cost?"><Prose>The third line: someone must read along. A chain with a text in between gives the editor a place to work. The cost is the first line: what the text leaves out, such as the exact numbers of the small parties, cannot reach the voice. If that matters, the text has to name them.</Prose></FlowCheck>
<Prose>So, one model or a chain? For a fixed direction, with a hand-over format that holds everything needed, a chain is simple and can be inspected. For directions in which words lose too much, one model <em>can</em> do better, but only if its training shows it the missing part, and with enough variety. In our two trainings, eight combinations were not enough to show it reliably.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"8. Practice"}</H2>
<Prose>Work on paper. Tasks 1, 2, 4, 5 and 6 need the first sitting only.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Count the arrows — warm-up"}</H3>
<Prose>A laboratory has words, photographs, sounds, heat maps and movement tracks. Every training pair consists of words and one other kind. How many directions are there between different kinds? How many are trained? How many can only be reached by a detour or by hope? Then the laboratory adds pairs of photographs with their heat maps, usable in both directions. What changes?</Prose>
<details><summary>Hint</summary><Prose>Count ordered pairs: from A to B and from B to A are two directions.</Prose></details>
<details><summary>Solution</summary><Prose>Five kinds give 5 × 4 = 20 directions. Pairs with words cover 2 × 4 = 8. The other 12 are untrained. The pairs of photographs and heat maps add two trained directions: 10 trained, 10 untrained. Sounds to heat maps, for example, is still not among them.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A sentence from a brochure — core"}</H3>
<Prose>An invented maker writes: “Velia is one native omni model. She sees, hears and reads, and she answers in the form you need. Ask with a photo, get a melody.” Draw the arrows that the text really promises. For which way out does it give evidence? Write four questions for the maker, each of which could change your drawing or your trust in it.</Prose>
<details><summary>Hint</summary><Prose>Keep apart: what goes in, what comes out, what was trained as a pair, and what was measured.</Prose></details>
<details><summary>Solution</summary><Prose>In: photos, sound and text. Out: a melody is named once; “the form you need” names nothing. So one arrow is promised, photo to melody. Text answers are likely but not stated. The text gives no evidence for any way out; “one” and “native” have no fixed meaning. Good questions: Which outputs exist today, and at which quality on which test? Does the same network write the melody, or does it hand over a text or vectors? Were photos and melodies trained as pairs, or only each with text? If I ask for a text and a melody together, how often do they agree, and how was that measured? Other questions are fine if the answer could change an arrow or your trust.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A mix with three lengths — core, section 4"}</H3>
<Prose>A model gets 200,000 examples. Half ask for a caption of 12 codes, a quarter for a sound clip of 250 codes, a quarter for a picture of 400 codes. The loss is the plain mean over all codes. Give the three shares of the codes. Then find the weight of a caption code for which captions make up a fifth of the loss.</Prose>
<details><summary>Hint</summary><Prose>Take four examples: two captions, one clip, one picture.</Prose></details>
<details><summary>Solution</summary><Prose>Four examples have 24 caption codes, 250 sound codes and 400 picture codes, 674 in all: 3.6%, 37.1% and 59.3%. With weight <em>w</em> the captions weigh 24<em>w</em> against 650. A fifth of the whole means a quarter of the rest: 24<em>w</em> = 162.5, so <em>w</em> is about 6.8. Check: 162.5 of 812.5 is 20%. The number of examples, 200,000, is not needed.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A map and a chime — core"}</H3>
<Prose>A weather service has short texts, maps and chimes. The text names the sky (clear, cloudy, rain) and says whether the wind is light or strong. Map and chime both give the sky, and the wind in six steps: 1 to 3 are light, 4 to 6 strong. The model was trained with text and map, and with text and chime. It is asked to turn a map into a chime.</Prose>
<Prose>(a) All six steps are equally common, and the chime is made from the text alone. In what share of cases can sky and wind step both be right at best? (b) In winter, 80% of the strong days have step 4, the others are split evenly. Light days stay evenly split, and light and strong days are equally common. What is the best share now? (c) What does (b) say about the sentence “the exact step can never be learned from pairs with words”?</Prose>
<details><summary>Hint</summary><Prose>For each text, find the step that is right most often, and always play that one.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The sky passes through the text completely. For the wind, three steps fit each text equally well, so at most 1 in 3. (b) For “light” still one third. For “strong”, always playing step 4 is right in 80% of the days. Together (1/3 + 0.8) / 2 = 56.7%. (c) It is too strong. The pairs of text and chime show that step 4 is common on strong days, and that habit helps. What the pairs do not show is which <em>particular</em> day has which step. Without other help the chime cannot follow the map there. Pairs of maps and chimes, or a text that names the step, would close the gap.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Two broken answers — core"}</H3>
<Prose>Two invented logs from models that write codes in order. Pictures should have 1,024 codes. In (A) the program stops every answer after 3,000 codes.</Prose>
<Table caption="Two invented logs" headings={['Answer', 'What was written']} rows={[['A', 'text, end mark, sound opens, 2,870 sound codes that become a steady hum, stopped by the limit'], ['B', 'text, end mark, picture opens, 611 picture codes, end mark, text']]} />
<Prose>Give for each the most likely fault, a repair that works at once, and a check of the training data. For which of the two would an allowed list have been enough?</Prose>
<details><summary>Hint</summary><Prose>For which kind is the length known beforehand?</Prose></details>
<details><summary>Solution</summary><Prose>(A) The end of the sound was never decided. Either end marks after sound are missing in the examples or in the loss, or the model fell into a loop of its own codes. At once: a limit on the length, and a rule that stops after a long steady stretch. In the data: count sound examples that contain an end mark, and check that it counts in the loss. An allowed list does not help. The end mark was allowed all the time, and nobody knows the right length. (B) An end mark was drawn in the middle of the picture; it has a small share at every place, and 611 places gave it 611 chances. At once: allow the end mark only after 1,024 codes. That is an allowed list, and it is enough to complete the block. Whether the picture is then right is another question. In the data: look for shortened pictures.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Which system agrees more than it must? — core"}</H3>
<Prose>Two systems answer 1,000 requests with a picture and a sound. “Right” means: fits the request.</Prose>
<Table caption="Invented results, percent of 1,000 requests" headings={['System', 'Picture right', 'Sound right', 'Both right', 'Same mistake', 'Disagree', 'Not readable']} rows={[['K', '90', '90', '81', '0', '18', '1'], ['L', '60', '60', '52', '14', '32', '2']]} />
<Prose>For each system compute how often both would be right if the errors of picture and sound were independent. Which system shows that its two outputs hang together? Which one would you give to a pilot, and what would you tell someone who only reports “agree: K 81, L 66”?</Prose>
<details><summary>Hint</summary><Prose>Multiply the two shares, then compare with “both right”.</Prose></details>
<details><summary>Solution</summary><Prose>K: 0.9 × 0.9 = 81%, exactly what is found. Nothing beyond the two scores is needed to explain it. L: 0.6 × 0.6 = 36%, but 52% are found, and 14% more are the same mistake in both. L’s outputs hang together. One reading: both come from one inner decision about the request, and that decision is often wrong. Requests of very different difficulty could also cause it, so ask for the results by difficulty. The pilot gets K: it is right more often in each output and in both. “Agree” alone hides that 14 of L’s 66 points are shared mistakes, the kind that no comparison of the two outputs can find.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. A checker that finds nothing — deeper"}</H3>
<Prose>For the weather service of task 4, a program compares each map with its chime. It describes both in the service’s own short text and compares the two texts. In 500 pairs it finds no disagreement. Give two explanations. Plan a test that separates them, with the number of cases, and say which result means what. Even if the checker is good: what may you say about the rate of disagreement?</Prose>
<details><summary>Hint</summary><Prose>What would the checker have to see, and does its text contain that? For the last question: if the true rate were <em>p</em>, how likely are 500 clean pairs in a row?</Prose></details>
<details><summary>Solution</summary><Prose>Either the pairs agree, or the checker cannot see how they differ. Its text says only light or strong, so “map 5, chime 6” passes. Plant faults: take pairs that a person has confirmed, and change one detail of one output. For example 50 pairs with a wrong sky, 50 with a wind step from the other half, 50 with another step in the same half, and 50 left alone. A blind spot shows as about 50, 50, 0 and 0 alarms. Then “no disagreement” says nothing about steps inside a half. If the third group also gives about 50 alarms, the first explanation gains weight. Also have a person look at some of the 500. For a checker without blind spots, 500 clean pairs do not mean a rate of zero: with a true rate of 0.6%, a run of 500 clean pairs still has a chance of 0.994⁵⁰⁰ = 4.9%. So say “probably below about 0.6%”.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. A guide for a museum of clocks — main task"}</H3>
<Prose>A museum wants a guide on the phone. A visitor photographs a clock. The guide answers with a spoken sentence and plays how the clock strikes. The museum owns 9,000 texts with photographs, 1,500 recordings of strikes, each with a short text, and 120 clocks with photograph, text and recording. Staff must be able to correct every spoken sentence. Choose one model, a chain, or a mixture. Trace each output: what crosses which border? Say what the 120 complete clocks are for. Name the simplest rival you would test first, the measure, and one result that would change your mind.</Prose>
<details><summary>Hint</summary><Prose>Ask first which of the two outputs must be <em>made</em> at all. Then treat the spoken sentence and the strike separately.</Prose></details>
<details><summary>Solution</summary><Prose>There is more than one good answer. The simplest rival makes no strike at all: recognise the clock and play its recording, or say that there is none. For a museum an invented strike would even be misleading. The sentence: a chain from photograph to text to speech, because staff must correct it; what crosses is a readable text, which can be prepared for each known clock. So the first plan is a chain with a look-up. One model would earn its place where words are too poor, for example for a visitor’s question about a sound that the text does not describe.</Prose>
<Prose>The 120 complete clocks are few and valuable. Keep part of them, whole clocks and not single photographs, for the test: does the strike belong to the clock in the photograph, and does the sentence agree with both? Train with the rest only if a direct pair is needed. Measures: share of photographs with the right clock; share of answers in which sentence and strike belong to the same clock, printed with the shared mistakes; and how often the guide admits that it does not know. Mind changed: if visitors mostly photograph clocks without a recording and a trained model’s strikes were judged right by the museum’s experts on kept clocks clearly more often than the strike of the most similar known clock.</Prose>
<Prose>Check your answer with three questions. Did you say what each border lets through? Is a made-up output ever presented as real? Could a result prove you wrong?</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2408.11039">Transfusion</a> (2024), free. Read section 3 with its figures after our section 2, then tables 4 and 5. It is the clearest paper on two losses in one network.</li>
<li><a href="https://arxiv.org/abs/2402.12226">AnyGPT</a> (2024), free. Its first training pairs every kind with text only; its later 108,000 conversations mix kinds and were made from written descriptions. Read it with the question of our section 5 in mind. We found no measurement of picture to music in it.</li>
<li><a href="https://arxiv.org/abs/2604.25072">XTC-Bench</a> (2026), free. Section 3 shows how to turn “do two outputs agree?” into single facts.</li>
<li><a href="https://arxiv.org/abs/2505.02567">Zhao and others, Unified Multimodal Understanding and Generation Models</a> (version of January 2026), free. Section 3.4 is a short map of any-to-any models by name.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Opened on 24 December 2026. The figures in this lesson were read in the papers themselves.</Prose>
<ul><li>Ways out: <a href="https://arxiv.org/abs/2408.11039">Transfusion</a>, <a href="https://arxiv.org/abs/2505.14683">BAGEL</a>, <a href="https://arxiv.org/abs/2405.09818">Chameleon</a>, <a href="https://arxiv.org/abs/2309.05519">NExT-GPT</a>, <a href="https://arxiv.org/abs/2412.14164">MetaMorph</a>, <a href="https://arxiv.org/abs/2604.00007">Dynin-Omni</a>, <a href="https://arxiv.org/abs/2603.27538">LongCat-Next</a>.</li>
<li>Mix and shared learning: <a href="https://arxiv.org/abs/2601.17761">AR-Omni</a>, <a href="https://arxiv.org/abs/2410.13848">Janus</a>, <a href="https://arxiv.org/abs/2509.17765">Qwen3-Omni</a>, <a href="https://aclanthology.org/2026.findings-acl.1853.pdf">Ma, Zhang and Fu, survey, ACL Findings 2026</a>.</li>
<li>Agreement: <a href="https://arxiv.org/abs/2604.25072">XTC-Bench</a> (second version, 18 December 2026), <a href="https://arxiv.org/abs/2602.23711">VGUBench</a>, <a href="https://arxiv.org/abs/2602.02140">GapEval</a>, <a href="https://arxiv.org/abs/2305.11846">CoDi</a>.</li>
<li>Makers’ pages: <a href="https://openai.com/index/gpt-4o-system-card/">GPT-4o system card</a> (8 August 2024), <a href="https://deepmind.google/models/model-cards/gemini-omni-1-2-flash/">Gemini Omni 1.2 Flash</a> and <a href="https://deepmind.google/models/model-cards/gemini-omni-flash/">first version</a>, <a href="https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-omni/">launch post</a>, <a href="https://arxiv.org/abs/2604.15804">Qwen3.5-Omni report</a>.</li></ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You are ready to go on if you can do the following without looking back.</Prose>
<ul><li>Take a request and trace it through each of the three ways, naming what crosses the border.</li><li>Say at each mark of an answer who decides, and what an allowed list can and cannot repair.</li><li>Turn a share of examples into a share of codes and of the loss.</li><li>Look at the training pairs of a model and say which directions nothing taught, and what could close the gap.</li><li>Before asking for two outputs, find what the request leaves open, and settle it.</li><li>Report two outputs with four numbers: both right, same mistake, disagree, not readable.</li></ul>
<Prose>Where to go from here depends on the arrow you care about. <a href={topic('text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney')}>Text-to-Image Systems Compared</a> and <a href={topic('audio-music-generation-audiolm-musicgen-udio-suno')}>Audio & Music Generation</a> judge one output closely. <a href={topic('multimodal-dataset-alignment-missing-modalities-evaluation')}>Multimodal Dataset Alignment</a> treats the mirror image of section 6: <em>inputs</em> that disagree. <a href={topic('discrete-masked-diffusion-d3pm-mdlm-llada')}>Discrete & Masked Diffusion</a> shows how codes are filled in out of order. <a href={topic('mixture-of-experts-transformers-moe')}>Mixture-of-Experts Transformers</a> explains how one network can hold separate weights for different work.</Prose>
</section>
</div> };
