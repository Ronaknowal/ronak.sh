import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ContextFigure, InventedFigure, LettersFigure, LimitFigure, OrdersFigure, PageFigure, PatchFigure, PathFigure, RouteFigure, SceneFigure, ShelfFigure } from '../../components/lesson-labs/multimodal-llm-reading-flow/MllmFigures.jsx';
import { LineLab, ScoreLab, ShelfLab } from '../../components/lesson-labs/multimodal-llm-reading-flow/MllmLabs.jsx';
import { Table } from '../../components/lesson-labs/multimodal-llm-reading-flow/MllmShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/multimodal-llms/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-three-places-an-answer-can-come-from", "1. Three places an answer can come from"], ["2-how-such-an-assistant-is-made", "2. How such an assistant is made"], ["3-from-a-page-to-rows", "3. From a page to rows"], ["4-too-small-for-whom", "4. Too small for whom?"], ["5-asked-about-something-that-is-not-there", "5. Asked about something that is not there"], ["6-what-a-test-score-says", "6. What a test score says"], ["7-when-the-picture-gives-orders", "7. When the picture gives orders"], ["8-before-you-rely-on-one", "8. Before you rely on one"], ["9-practice", "9. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Multimodal LLMs (GPT-4V, Gemini, LLaVA, Qwen-VL)', readTime: '~50 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mllm-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Supervised Fine-Tuning (SFT), for training on example answers. Vision-Language Models (CLIP, SigLIP, BLIP-2), for how a picture becomes rows in front of a language model; section 2 repeats this in one drawing.">Follow how a picture assistant is built and trained, then use that to judge whether an answer came from the picture.</LessonIntro>

<Prose opening="route">Two sittings work well. First: sections 1, 2, 3 and 5, without the part marked deeper, then practice 1 to 4. Second: sections 4, 6, 7 and 8, then the other practice tasks.</Prose>
<Prose>Somebody photographs the price list of a bicycle workshop and asks an assistant: “How much is the deposit?” The deposit stands in the last line, in tiny print. An amount comes back at once, in a friendly sentence. Did the assistant read it? Or is it simply an amount that deposits often have?</Prose>

<H2>{"1. Three places an answer can come from"}</H2>
<Prose>Here is the page. We drew it for this lesson, and the workshop is invented.</Prose>
<PageFigure />
<Prose>A <strong>multimodal LLM</strong> is a large language model that also takes pictures, and often sound or video, as input. Its answer to the deposit question can come from three places:</Prose>
<ul><li><strong>The picture.</strong> The amount was read.</li>
<li><strong>Habit.</strong> In all the text the model has learned from, some amounts are common for a deposit. Papers call this a <strong>language prior</strong>.</li>
<li><strong>The question.</strong> “Is the deposit 50 euros?” already offers an answer.</li></ul>
<Prose>All three produce the same fluent sentence. The tone does not tell you which one it was. So this lesson asks other questions. Did the small print reach the model at all? Did the model ever learn to say “I cannot read that”? And would a test have noticed?</Prose>
<Prose>We ran no picture assistant for this lesson and show no answer of one. The experiments use drawings and small programs of our own. What is said about named products comes from their makers, with a date.</Prose>

<H2>{"2. How such an assistant is made"}</H2>
<H3>{"The path from picture to answer"}</H3>
<PathFigure />
<Prose>From top to bottom: the <strong>picture encoder</strong> turns each patch of the picture into a list of numbers. The <strong>connector</strong>, a small network, often joins neighboring patches and gives every list the length that the language model expects. Each list is now a <strong>row</strong>, just like the row of a word. Picture rows and word rows stand in one sequence, and the language model continues it word by word. It has no second look at the photograph. What did not get into the rows is not available to it. (Qwen3-VL also adds picture features inside its first three layers. They come from the same encoder and the same resized picture.)</Prose>
<Prose>This is the published design of LLaVA and Qwen3-VL. Others join picture and text differently: <a href={topic('interleaved-cross-attention-architectures')}>Interleaved / Cross-Attention Architectures</a> compares the ways, and <a href={topic('early-fusion-multimodality-llama-4')}>Early Fusion Multimodality (Llama 4)</a> asks in which layer the two first meet, and what that changes.</Prose>
<H3>{"Trained in this order"}</H3>
<Prose>The two big parts are ready before the work begins: an encoder trained on pictures with captions, and a language model trained on text. Joining them takes several steps. One maker has published the whole order, with amounts. A token is one row of input, from a picture or from text:</Prose>
<Table caption="How Qwen3-VL was trained, as its makers report (November 2025)" headings={['Step', 'What is trained', 'On what', 'What it adds']} rows={[
  ['1. Connector', 'only the connector; both big parts stay fixed', 'pictures with captions, text in pictures; 67 billion tokens', 'the two sides fit together'],
  ['2. Together', 'everything', 'pages with pictures, questions, text alone, a little video; about 1 trillion', 'broad knowledge of pictures'],
  ['3. Longer', 'everything', 'more video and more text, inputs up to 32,768 tokens; about 1 trillion', 'many pages or frames in one input'],
  ['4. Very long', 'everything', 'long videos and documents, inputs up to 262,144; 100 billion', 'whole films and books in one input'],
  ['5. Examples', 'the assistant', 'about 1.2 million requests with good answers, a third without a picture', 'it does what is asked'],
  ['6. A teacher', 'the language model', 'answers of a stronger model, text only', 'better reasoning, also about pictures'],
  ['7. Scored tries', 'the assistant', 'tasks such as math, reading and pointing; good tries are rewarded', 'finer skill, answers people prefer'],
]} />
<Prose>Steps 1 to 4 teach the language model to use what the encoder sees. Step 5, <a href={topic('supervised-fine-tuning-sft')}>supervised fine-tuning</a>, makes it an assistant. The first LLaVA of 2023 needed only two steps, the connector and then the examples; <a href={topic('multimodal-pre-training-vision-encoders-cross-modal-alignment')}>Multimodal Pre-Training</a> goes through them.</Prose>
<H3>{"Where the conversations come from"}</H3>
<Prose>Step 5 needs conversations about pictures. Writing them by hand is slow, so LLaVA’s authors had a language model write them. That model could not see. Take this drawing of ours:</Prose>
<SceneFigure />
<Table caption="One training example, made in the way LLaVA’s authors describe" headings={['Who', 'What it gets', 'What it does']} rows={[
  ['the writer, a model without eyes', 'the caption “A bicycle stands beside a bucket” and the two boxes, as numbers', 'writes the question “What stands beside the bicycle?” and the answer “A bucket stands to its right.”'],
  ['the model being trained', 'the picture as rows, and the question', 'learns to produce the answer; only the answer counts in the loss'],
]} />
<Prose>LLaVA’s first set had 158,000 such examples: 58,000 conversations, 23,000 descriptions and 77,000 answers that need some reasoning.</Prose>
<Prose>Two things follow from such data. First, <strong>the wording of the request sets the length of the answer</strong>. For LLaVA-1.5 the line “Answer the question using a single word or phrase” was added to short examples, and the model learned to follow it. Second, look at what is <em>missing</em>. The writer was told not to ask about anything it could not answer with confidence. That was sensible: it keeps wrong answers out. It also keeps out every question that the picture cannot settle. A model that learns from such examples sees thousands of questions, and each is followed by an answer. Section 5 shows what this does.</Prose>
<H3>{"Several pictures, a film, a document"}</H3>
<Prose>More pictures simply mean more rows. Two photographs are two blocks of rows, with the words between them saying which is which. A film is a series of still frames, often with the time written before each one. A document is a series of pages.</Prose>
<Prose>Because space is short, a frame usually gets far fewer rows than a photograph. Google’s page for Gemini 4 and 3 gives the default maximum: 1,120 tokens for a picture, 560 for a PDF page, 70 for a video frame. A price tag that is readable in a photograph may not be readable in a film.</Prose>
<Prose>A conversation carries its pictures along. Suppose the page costs 3,796 rows, each question 60 and each answer 80. Before the answer in turn <M>{"t"}</M> the model has in front of it</Prose>
<Equation>{"3796+140\\,(t-1)+60\\ \\text{rows}"}</Equation>
<ContextFigure />
<Prose>Over five turns that is 20,680 rows, and 18,980 of them are the same page, five times. Makers can store the work done on a repeated beginning, which saves computing. The page still fills its place in the input.</Prose>
<Prose>Some assistants can also answer with a place: the corners of a box, as numbers. That helps you check. A box around the wrong line shows a wrong reading faster than a sentence does.</Prose>
<FlowCheck prompt="A film of 10 minutes is sent as one frame per second, with at most 70 tokens a frame. How does this compare with one photograph at 1,120 tokens? And what is lost?"><Prose>600 frames at 70 tokens are 42,000 tokens, as much as 37.5 photographs. Yet each single frame has a sixteenth of a photograph’s tokens. Small print is likely to suffer, and anything that happens between two frames is not in the input at all.</Prose></FlowCheck>

<H2>{"3. From a page to rows"}</H2>
<Prose>Our page has 1654 × 2339 pixels, an A4 sheet at 200 dots per inch. The capitals in the last line are 11 pixels high. Before the encoder sees the page, the system changes its size. We follow that one line through four published rules.</Prose>
<ul><li><strong>One square.</strong> LLaVA-1.5 shrinks every picture until it fits 336 × 336 pixels.</li>
<li><strong>Tiles and overview.</strong> LLaVA-NeXT fits the page into a grid of 336-pixel squares, here 2 × 2. Each <strong>tile</strong> goes through the encoder alone. A small copy of the whole page, the <strong>overview</strong>, goes along, because a tile does not know what is beside it. A word on the border is cut in two. Patches that hold only empty border are dropped again, and every line of patches gets one extra row that marks its end.</li>
<li><strong>Billed tiles.</strong> For GPT-4o and GPT-4.1, at the setting “high”, OpenAI’s guide shrinks the shorter side to 768 pixels and counts squares of 512: 85 tokens, plus 170 for each square.</li>
<li><strong>Own size.</strong> Qwen3-VL keeps the size of the picture and rounds it to steps of 32 pixels. Each square of 32 × 32 pixels becomes one row.</li></ul>
<Prose>The first two keep the shape of the page and fill the rest with empty space. <strong>What remains of the line about the deposit, and what does it cost?</strong> The strip below the page shows the real pixels after each rule, enlarged so that you can see them.</Prose>
<LineLab />
<Prose>Now compare “whole page” with “only that part”. Under one square, the letters grow from 1.6 to 6.6 pixels at the same price of 576 rows. Under own size, the letters hardly change, and the price falls from 3,796 rows to 162. <strong>Cutting out the part you ask about is the cheapest repair.</strong> The cut must come from the original photograph. Enlarging a page that has already been shrunk brings nothing back.</Prose>
<Prose>Do not rank the prices against each other. Rows are what the published design puts into the model. Billed tokens are what a maker counts, and need not be the same. Nor do these numbers say which model reads better. They show sizes, not reading.</Prose>
<H3>{"The setting matters as much as the model"}</H3>
<Prose>Newer rules differ even within one model. For GPT-6 Astra, an earlier model than the one in section 8, OpenAI’s guide counts squares of 32 pixels, times 1.2. With the setting “original”, our page keeps its size: 52 × 74 = 3,848 squares, 4,618 tokens. With the setting “high” there may be at most 2,500 squares, so the page is shrunk and the letters fall to about 9 pixels. Same model, same page, two inputs. If you compare assistants, write the setting down.</Prose>
<Prose>Ask also what you sent. For PDF files, Google’s page says that Gemini gets the text stored in the file in addition to the picture of the page, at the levels low, medium and high. Then a tiny letter can arrive as text, whatever the picture loses. A photograph has no such text.</Prose>
<Program file="page_to_rows.py" />
<Output file="page_to_rows.py">{`Whole page, 1654 x 2339, letters 11 px
  one square (LLaVA-1.5)            238 x 336   letter  1.6 px    576 rows
  tiles and overview (LLaVA-NeXT)   475 x 672   letter  3.2 px  2,256 rows
  billed tiles (GPT-4o, high)       768 x 1086  letter  5.1 px  1,105 billed tokens
  own size (Qwen3-VL)              1664 x 2336  letter 11.0 px  3,796 rows
Lower half, cut from the original, 1654 x 1170, letters 11 px
  one square (LLaVA-1.5)            336 x 238   letter  2.2 px    576 rows
  tiles and overview (LLaVA-NeXT)   672 x 475   letter  4.5 px  2,242 rows
  billed tiles (GPT-4o, high)      1085 x 768   letter  7.2 px  1,105 billed tokens
  own size (Qwen3-VL)              1664 x 1184  letter 11.1 px  1,924 rows
Only the part with the deposit, cut from the original, 560 x 280, letters 11 px
  one square (LLaVA-1.5)            336 x 168   letter  6.6 px    576 rows
  tiles and overview (LLaVA-NeXT)   672 x 336   letter 13.2 px  1,752 rows
  billed tiles (GPT-4o, high)       560 x 280   letter 11.0 px    425 billed tokens
  own size (Qwen3-VL)               576 x 288   letter 11.3 px    162 rows`}</Output>
<FlowCheck prompt="LLaVA-NeXT sends both tiles and an overview. What would go wrong with tiles alone, and what with the overview alone?"><Prose>With tiles alone, no part of the input shows the whole page. A heading in one tile and its prices in another are hard to connect, and a word on the border is cut. With the overview alone, it is LLaVA-1.5 again: the whole page is there, and small print is 1.6 pixels high.</Prose></FlowCheck>

<H2>{"4. Too small for whom?"}</H2>
<Prose>At 3 pixels, the last line of our page looks like grey dust. It is tempting to say: the information is gone, so the assistant must have made the amount up. That is not proven. We tried it with single digits.</Prose>
<Prose>A simple program gets a printed digit, 0 to 9, shrunk like our page and with some noise added (typically 8 steps on a scale of 255). It compares the dots with stored examples in other fonts and names the most similar one. It has never seen the six test fonts. It does know that there is exactly one digit, and where, to within 3 pixels. Guessing would be right in 10% of cases.</Prose>
<LettersFigure />
<Prose>At 3.2 pixels the program still reads 61% to 99% of the digits, depending on the font. For three of the six fonts that is within 2 points of what it reads at full size. Of Century Gothic bold it gets only 62% even at 11 pixels, so there the fault lies with the program and not with the resize. The other three fonts lose 4, 14 and 24 points. At 1.6 pixels, the size our page has under “one square”, 23% to 34% are left: more than guessing, and useless for a price.</Prose>
<Prose>We also enlarged the tiny digits again before reading them. With noise that gained at most 1 point and cost up to 9; without noise it gained at most 3 and cost up to 12.</Prose>
<Prose>So “too small for my eyes” is <strong>no proof that the information is gone</strong>. The test is easier than reading a line, since there are only ten candidates at a known place. And it says nothing about any assistant: we did not test one. A model must do one thing more. It must keep these faint differences when a whole square of pixels becomes one row. Here is our line at full size, with the squares of 32 × 32 pixels that become one row each under “own size”:</Prose>
<PatchFigure />
<Prose>Each square holds about three letters. So a detail can be lost in two ways:</Prose>
<ul><li><strong>Gone from the pixels:</strong> the resize mixed it with its surroundings.</li>
<li><strong>In the pixels, but not read:</strong> it was there, and the rows or the language model did not carry it on.</li></ul>
<Prose>A cut from the original photograph repairs both. In a 2025 study, LLaVA-1.5 (7B) got the place of the answer as an extra, enlarged picture. On questions about very small text its score rose from 39.4% to 70.0%; for GPT-4o it rose from 65.8% to 75.6%. The place was given by the correct solution, so this is the most that finding the right place could bring. It does not say which of the two losses was repaired, because the cut was taken from the original. To test the second loss alone, cut from the picture <em>after</em> it was shrunk, and enlarge that.</Prose>
<Program file="letters.py" />
<Output file="letters.py">{`11.0 px, blur 0.5: noise 0: 97.5 100.0 90.7 61.4 100.0 79.6; noise 8: 97.2 100.0 90.7 61.9 100.0 79.6
 7.3 px, blur 0: noise 0: 98.0 100.0 90.7 68.3 100.0 81.6; noise 8: 97.7 100.0 90.7 67.2 100.0 82.2
 5.5 px, blur 0: noise 0: 98.6 98.1 91.5 65.4 100.0 84.4; noise 8: 98.6 97.0 90.7 66.8 100.0 84.3
 5.1 px, blur 0: noise 0: 97.8 93.5 90.3 67.8 100.0 84.5; noise 8: 97.8 93.7 90.0 69.2 100.0 84.0
 3.7 px, blur 0: noise 0: 97.8 88.2 88.9 68.9 100.0 82.8; noise 8: 96.9 85.4 86.7 67.0 100.0 82.6
 3.2 px, blur 0: noise 0: 95.3 78.3 85.3 62.8 100.0 82.0; noise 8: 93.4 75.8 77.2 61.0 98.8 81.6
 2.8 px, blur 0: noise 0: 91.8 66.5 65.8 55.9 100.0 79.6; noise 8: 83.5 61.5 59.6 52.5 94.5 76.5
 2.2 px, blur 0: noise 0: 86.8 51.6 45.1 53.1 98.2 67.2; noise 8: 68.8 48.2 41.0 47.8 79.2 62.5
 1.8 px, blur 0: noise 0: 63.1 48.2 34.2 48.5 87.6 47.6; noise 8: 45.2 32.1 25.9 36.8 52.6 38.8
 1.6 px, blur 0: noise 0: 50.2 38.9 24.9 43.3 77.8 35.0; noise 8: 33.0 23.4 23.8 29.4 34.5 26.2
fonts, in order: STIXGeneral STIXGeneralBol GOTHIC GOTHICB BOOKOS BOOKOSB
227 s`}</Output>
<FlowCheck prompt="You enlarge a shrunken screenshot to double size and send it again. The answer is suddenly right. Was the detail gone from the pixels before?"><Prose>No. Enlarging adds no information, so the detail must have been in the shrunken picture. More rows for the same content helped the model to read it. That was the second kind of loss. One right answer can also be luck, so repeat it with several details before you conclude this.</Prose></FlowCheck>

<H2>{"5. Asked about something that is not there"}</H2>
<Prose>Section 2 left a question open. What does a model do with a question that the picture cannot settle, if it never saw such a question in training? A big assistant is too expensive to train for a test, and nobody could say where its answer came from. So we change to a tiny world in which we know everything.</Prose>
<Prose>A drawing shows a shelf with three different objects. The question is always “What color is the …?” In this world every shape has a <strong>usual color</strong>: circles are red, squares blue, triangles yellow, stars white, crosses black and hearts purple. An object wears its usual color in 60% of cases, and any other color otherwise. This stands for “bananas are yellow”.</Prose>
<ShelfFigure />
<Prose>A small network of about 100,000 numbers learns from 16,000 such questions. In all of them the object is on the shelf, so “not shown” is never the right answer. Then we ask about objects that are not there, about objects that are covered, and in front of an empty shelf. (What covers an object is grey stripes in the pictures the network sees; here it is drawn light grey with a dashed edge.)</Prose>
<Prose>Some of what follows is <strong>built in</strong>. The network cannot say “not shown”, because it never saw it as an answer. But <strong>which color does it invent</strong>? The usual one would be a good guess. To see whether the habit is the cause, we also trained a second kind of network in a world without usual colors, where every shape has every color equally often. Each kind was trained twice, with different random starts.</Prose>
<InventedFigure />
<Prose>We expected the usual color. <strong>We were wrong.</strong> Asked about a missing object, the networks nearly always named a color that <em>another</em> object on the shelf wears: in 98% and 99% of the answers. (In the drawing above, that is the middle part and most of the left part, where a neighbor happens to wear the usual color.) A color picked blindly from the six would be visible in 44% of these drawings. Where the usual color was nowhere in the drawing, they gave it in only 2% and 1% of cases. And the networks without any habit did the same, with a visible color in 93% and 98%, against 42% for a blind pick. So here the habit is not what makes the network answer.</Prose>
<Prose>But the habit has a say in <strong>which</strong> neighbor is named. We looked this up afterwards; it was not in our plan. In 429 of the 2,000 drawings, a neighbor wears the usual color of the missing shape. There, the networks with the habit name that color in 55.5% and 53.8% of cases. Picking one of the three objects at random would give 36.7%. Without the habit it is 39.7% and 35.0%, against 39.3% at random. Both runs agree in each world. Two runs are enough to notice this pull, not to say how strong it usually is.</Prose>
<Prose>The habit shows most clearly when there is nothing to look at. In front of an empty shelf, the usual color is the answer in 55% and 58% of cases. Without the habit it is 36% and 14%, and there each network simply has a favorite: purple, in more than half of its answers.</Prose>
<Prose>So an invented detail has two sources, and they look alike in a sentence. It may be a habit. It may also be <strong>something real from the wrong place in the picture</strong>. The two can also work together, as with the neighbors here. The second is harder to notice, because the color is really there. For the price list it would mean: an amount that stands on the page, but belongs to something else.</Prose>
<Prose>The networks do know their task. When the object is there, those with the habit are right in 94.9% and 93.0% of cases, and in 88.5% and 84.7% when its color is not the usual one. Always saying the usual color would give 60.9% and 0%. The two without the habit reach 92.5% and 85.6%.</Prose>
<H3>{"Teaching “not shown”"}</H3>
<Prose>Now a third kind of network, again trained twice, in the world with the habit. It gets the same 16,000 questions and 4,000 more about missing objects, with the right answer “not shown”. The results:</Prose>
<Table caption="Percent of 2,000 questions each, first run / second run" headings={['Question', 'No such examples', 'With such examples']} rows={[
  ['object there: right color', '94.9 / 93.0', '92.0 / 94.2'],
  ['object there: “not shown”, wrongly', '0 / 0', '5.7 / 3.6'],
  ['object missing: “not shown”', '0 / 0', '83.1 / 74.8'],
  ['object covered: “not shown”', '0 / 0', '70.8 / 74.1'],
  ['empty shelf: “not shown”', '0 / 0', '54.9 / 59.6'],
]} />
<Prose>A quarter as many examples of a new kind changed the behavior thoroughly. It even carried over to covered objects and, less well, to the empty shelf, although neither was ever trained. In return, some good questions are refused. Whether right answers are lost as well, these runs do not say: one is lower than both runs without the examples, one lies between them.</Prose>
<Prose>Look at single cases. The bars are the chances that the network gives to each answer. They were saved when we tested; nothing is computed by an assistant here. The 24 drawings are the first eight present, missing and covered ones of our tests, mistakes included. <strong>Where does each answer come from: the object, another object, or the habit?</strong> Then raise the limit: below it, a color is not said and the answer is “not shown”.</Prose>
<ShelfLab />
<Prose>Drawing 3 is worth a stop. The heart is covered, and the network without such examples says blue, with a chance of 99.9%. Blue is the color of a neighbor. A limit high enough to stop this answer would hold back half of the right answers as well.</Prose>
<H3>{"Is a limit enough? — deeper"}</H3>
<Prose>A limit is the cheap alternative to new training examples: if the network is not sure enough, say “not shown”. To be fair to it, we chose the limit for each network on 1,000 separate questions, 209 of them about missing objects, so that both kinds of question count the same. The drawing shows all other limits too. Up and to the right is better.</Prose>
<LimitFigure />
<Prose>The limit alone holds back on 86.5% and 81.4% of the missing objects, but then only 50.9% and 44.0% of the present ones are still answered rightly. The networks trained with examples do both: 88.3% and 91.5% held back, 88.2% and 85.5% right. The reason shows in the lab: without such examples, the network is more than 90% sure in 60% of its answers about missing objects. It is sure of a color it really sees. How sure a model sounds, or even is, does not tell you whether it looked at the right thing.</Prose>
<Prose>The comparison is not quite even: the limit used 209 labelled questions about missing objects, the training 4,000. And it holds for this tiny world, two runs of each kind.</Prose>
<H3>{"In real assistants"}</H3>
<Prose>Published tests with larger models find that such examples help, and that they can cost something. In LRV-Instruction (2023) a language model wrote yes/no questions, some about things that the picture does not contain. Trained only on “yes” cases, the assistant got 97% of the yes cases right and 5% of the no cases. With half and half it was 92% and 85%. A study from 2024 asked each question twice: once as it was, and once with the right option removed. LLaVA-NeXT 34B counted as right only if it solved the first and held back on the second. That was so for 53.2% of the questions. A sentence added to the request, saying that no option may fit, gave 55.2%. Training with such examples gave 63.8%, while its score on the ordinary questions fell from 84.3% to 78.6%.</Prose>
<Prose>The authors of LLaVA-1.5 name another cause: if the training answers mention details finer than the input can show, the model learns to state what it cannot see. That is their explanation, not a measured result, and it ties this section to section 3.</Prose>
<Prose>How often assistants name objects that are not there is measured with tests such as CHAIR and POPE; <a href={topic('vision-language-models-clip-siglip-blip-2', '#8-score-words-fairly')}>Vision-Language Models</a> explains them.</Prose>
<Program file="shelf.py" />
<Program file="not_shown.py" />
<Program file="score_answers.py" />
<Output file="score_answers.py">{`(a) floors: always the usual color  60.9 right on present; usual color of the absent shape in the picture  21.4; a random visible object has it   7.9
  a0 plain       present right  94.9 (usual 99.0, other 88.5), withheld 0.0 | absent: withheld 0.0, usual 13.7, other visible 85.7, neither 0.7 | covered: withheld 0.0, usual 22.4 | blank: withheld 0.0, usual 55.0, right 38.0
  a0 limit 0.999 present right  50.9 (usual 68.8, other 22.9), withheld 49.1 | absent: withheld 86.5, usual 2.6, other visible 10.8, neither 0.0 | covered: withheld 88.5, usual 3.1 | blank: withheld 100.0, usual 0.0, right 0.0
     afterwards: a neighbor wears the usual color in 429 drawings and is named in  55.5; a random visible object 36.7
  a1 plain       present right  93.0 (usual 98.4, other 84.7), withheld 0.0 | absent: withheld 0.0, usual 12.1, other visible 87.5, neither 0.5 | covered: withheld 0.0, usual 20.4 | blank: withheld 0.0, usual 58.3, right 40.0
  a1 limit 0.996 present right  44.0 (usual 58.3, other 21.7), withheld 56.0 | absent: withheld 81.4, usual 2.8, other visible 15.8, neither 0.0 | covered: withheld 84.6, usual 3.1 | blank: withheld 100.0, usual 0.0, right 0.0
     afterwards: a neighbor wears the usual color in 429 drawings and is named in  53.8; a random visible object 36.7
(b) floors: always the usual color  60.9 right on present; usual color of the absent shape in the picture  21.4; a random visible object has it   7.9
  b0 plain       present right  92.0 (usual 99.3, other 80.8), withheld 5.7 | absent: withheld 83.1, usual 3.4, other visible 13.6, neither 0.0 | covered: withheld 70.8, usual 4.7 | blank: withheld 54.9, usual 31.4, right 20.3
  b0 limit 0.314 present right  88.2 (usual 99.0, other 71.2), withheld 9.8 | absent: withheld 88.3, usual 2.9, other visible 8.8, neither 0.0 | covered: withheld 78.4, usual 4.0 | blank: withheld 67.0, usual 32.4, right 19.3
  b1 plain       present right  94.2 (usual 99.2, other 86.4), withheld 3.6 | absent: withheld 74.8, usual 4.5, other visible 20.6, neither 0.0 | covered: withheld 74.1, usual 4.8 | blank: withheld 59.6, usual 29.4, right 18.9
  b1 limit 0.162 present right  85.5 (usual 97.5, other 66.8), withheld 12.8 | absent: withheld 91.5, usual 1.9, other visible 6.6, neither 0.0 | covered: withheld 90.1, usual 2.6 | blank: withheld 79.5, usual 11.2, right 7.0
(c) floors: always the usual color  15.6 right on present; usual color of the absent shape in the picture  42.2; a random visible object has it  16.6
  c0 plain       present right  92.5 (usual 94.2, other 92.2), withheld 0.0 | absent: withheld 0.0, usual 18.4, other visible 76.5, neither 5.0 | covered: withheld 0.0, usual 15.9 | blank: withheld 0.0, usual 35.5, right 15.8
  c0 limit 0.984 present right  58.0 (usual 62.1, other 57.3), withheld 42.0 | absent: withheld 66.6, usual 8.1, other visible 25.1, neither 0.2 | covered: withheld 68.5, usual 6.3 | blank: withheld 99.0, usual 1.0, right 0.1
     afterwards: a neighbor wears the usual color in 844 drawings and is named in  39.7; a random visible object 39.3
  c1 plain       present right  85.6 (usual 86.2, other 85.5), withheld 0.0 | absent: withheld 0.0, usual 15.0, other visible 83.7, neither 1.4 | covered: withheld 0.0, usual 16.6 | blank: withheld 0.0, usual 14.1, right 16.0
  c1 limit 0.997 present right  20.6 (usual 18.6, other 21.0), withheld 79.3 | absent: withheld 90.2, usual 2.0, other visible 7.8, neither 0.0 | covered: withheld 88.2, usual 3.0 | blank: withheld 100.0, usual 0.0, right 0.0
     afterwards: a neighbor wears the usual color in 844 drawings and is named in  35.0; a random visible object 39.3`}</Output>
<FlowCheck prompt="An assistant says “I cannot see that” for every question about a dark photograph. Is it a careful assistant?"><Prose>You cannot tell yet. It would say the same if it never answered at all. Ask it easy questions about clear photographs too, and report both numbers: right answers where the picture settles the question, and held-back answers where it does not.</Prose></FlowCheck>

<H2>{"6. What a test score says"}</H2>
<Prose>Picture assistants are compared with <strong>benchmarks</strong>: fixed sets of questions with known answers, usually with four options to choose from. A score of 78% sounds like seeing. How much of it needed the picture?</Prose>
<H3>{"First, take the picture away"}</H3>
<Prose>Ask the same questions without the picture. Whatever is still right did not need it: the text gave it away, the model knew it, or it guessed. What stands in the picture’s place matters: nothing at all, a black picture and the picture of another question are three different tests. <a href={topic('multimodal-dataset-alignment-missing-modalities-evaluation', '#6-when-an-input-is-missing')}>Multimodal Dataset Alignment, Missing Modalities & Evaluation</a> measures how much the stand-in changes a score, and its section 5 says what shuffling and training again can and cannot prove. One warning belongs here. A model that declines to answer without a picture gets a very low score, and that is good behavior.</Prose>
<H3>{"Then, move the options"}</H3>
<Prose>With four options, a guess is right once in four. Someone who likes the letter B is also right about once in four. So ask each question four times, with the options in four orders, and count it only if all four answers are right. The benchmark MMBench calls this <strong>CircularEval</strong>; we say <strong>all orders</strong>, and <strong>one pass</strong> for asking once. The question here is what a new chain costs, and the right answer is 39:</Prose>
<OrdersFigure />
<H3>{"The arithmetic"}</H3>
<Prose>Take a simple model that either knows or guesses. A share <M>{"v"}</M> of the questions is answered from the picture, a share <M>{"c"}</M> from the text or from memory, and the rest, <M>{"g=1-v-c"}</M>, is guessed among four options:</Prose>
<Equation>{"\\begin{aligned}\\text{one pass}&=v+c+\\tfrac{g}{4}\\\\\\text{without the picture}&=c+\\tfrac{1-c}{4}\\\\\\text{all four orders}&=v+c+\\tfrac{g}{4^4}\\end{aligned}"}</Equation>
<Prose>With <M>{"v=0.30"}</M> and <M>{"c=0.40"}</M> the three scores are 77.5%, 55.0% and 70.1%. The all-orders score removes nearly all luck. It does not remove the 40% that never needed the picture. Only taking the picture away shows those. <strong>Which test notices what?</strong></Prose>
<ScoreLab />
<Prose>Set “from the picture” to 0 and “from text or memory” to 70. One pass gives the same 77.5% as before, from a model that never looks. With ten options, guesses are worth less, and nothing else changes.</Prose>
<H3>{"Does the simple model hold?"}</H3>
<Prose>MMBench printed both scores for many models in 2023 and 2024. We take the one-pass score, work out how much would be known if all else were guessed, and predict the all-orders score:</Prose>
<Table caption="MMBench, development set. One pass is the all-orders score plus the printed drop. Four options assumed; some questions have two or three" headings={['Model', 'One pass', 'All orders', 'Predicted']} rows={[
  ['guessing every time', '25.0', '0.4', '0.4'],
  ['GPT-4V', '85.1', '74.3', '80.2'],
  ['LLaVA-1.5 13B', '75.8', '67.2', '67.9'],
  ['OpenFlamingo v2', '36.7', '2.6', '15.9'],
]} />
<Prose>It holds for one of the three. The other two lose much more than guessing explains. A favorite letter does that, and so does an answer that is half known. So “knows or guesses” is <strong>too simple</strong>: use it to see what a test can show, not to compute what a model knows.</Prose>
<Prose>Moving options does not always lower a score. In a 2025 study of five models and 175 questions, all with their pictures, moving them changed the scores by between −3.4 and +4.6 points. For every model the 95% ranges before and after overlap, so none of these changes is certain. And making questions harder to guess can go a long way: MMMU-Pro first removed the questions that text-only models solved. On those that remained, GPT-4o of May 2024 scored 64.7% with four options (guessing gives 24.9%), 54.0% with up to ten (12.8%), and 49.7% when the question itself was put inside the picture (12.4%).</Prose>
<Program file="read_a_score.py" />
<Output file="read_a_score.py">{`picture 0.30, text or memory 0.40, guessed 0.30, four choices
  one pass 0.775   without the picture 0.550   all four orders 0.701
  1,000 questions, 2,000 tries, one pass: middle 95% from 0.749 to 0.801
  1,000 questions, 2,000 tries, without the picture: middle 95% from 0.519 to 0.580
  1,000 questions, 2,000 tries, all four orders: middle 95% from 0.671 to 0.730
MMBench-dev, table 2 of its paper. One pass = all orders + the printed drop. k = 4 is an approximation.
  GPT-4v           one pass 85.1   all orders 74.3   'know or guess' expects 80.2
  LLaVA-v1.5-13B   one pass 75.8   all orders 67.2   'know or guess' expects 67.9
  OpenFlamingo v2  one pass 36.7   all orders 2.6   'know or guess' expects 15.9`}</Output>
<Prose>A score has one more weak spot: the questions may have been in the training data. From outside, that looks like <M>{"c"}</M>, an answer from memory, and these tests cannot tell it from an easy question.</Prose>
<FlowCheck prompt="Model X scores 60% in one pass and 58% in all orders. Without the picture it scores 57%. What do the two tests tell you together?"><Prose>Hardly any luck: the all-orders score stays close. (With four options, a pure guesser on the unknown questions would lose about 13 points; X is nearly always wrong there.) Hardly any picture either: three points separate the score with and without it. X mostly answers from the text or from memory. Either the questions are too easy to answer blind, or X ignores the picture. A second model that does much better with the picture would show that the questions do need it.</Prose></FlowCheck>

<H2>{"7. When the picture gives orders"}</H2>
<Prose>For the model, words in a picture and words you type end up in one sequence. So a page can contain a sentence addressed to the assistant. An assistant that only chats may then say something odd. One that can send mail, pay or delete may do something you never asked for. The danger is known as <strong>prompt injection</strong>.</Prose>
<RouteFigure />
<Prose>A filter that reads the typed text misses it, because the sentence is in the picture. OpenAI’s 2023 report on GPT-4V already said so about a related attack, in which users put their own forbidden request into a picture: searching for it with text rules is “infeasible”. Reading the text out of the picture first and checking it helps a little, but such checks miss things. Therefore, in this order:</Prose>
<ol><li><strong>Rights.</strong> The assistant can only do what this job needs. One that reads invoices does not need to pay them.</li>
<li><strong>Approval.</strong> Before anything that costs money, sends or deletes, a person sees the action itself, with amount and recipient, and agrees.</li>
<li><strong>Checks on text,</strong> including text found in pictures, as an extra.</li></ol>
<Prose>The first two still protect you when the model has been fooled. <a href={topic('guardrails-input-output-filtering-safety-layers')}>Guardrails, Input/Output Filtering & Safety Layers</a> builds them.</Prose>

<H2>{"8. Before you rely on one"}</H2>
<H3>{"What the makers say (24 December 2026)"}</H3>
<Prose>This is the part of the lesson that will be out of date first. The labels are those of <a href={topic('text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney')}>Text-to-Image Systems Compared</a>. Everything in the table is <strong>maker says</strong>. <strong>Not stated</strong> means that we searched the maker’s pages listed under the references and did not find it. We tested none of it.</Prose>
<Table caption="Four families, one recent model each" headings={['Model', 'Reads', 'How a picture becomes input', 'Training steps']} rows={[
  ['OpenAI GPT-6.3 Astra, 11 December 2026', 'text, pictures, sound, video', 'squares of 32 × 32 pixels, documented for GPT-6 Astra; the picture encoder is not stated', 'reinforcement learning is named; the steps for pictures are not stated'],
  ['Google Gemini 4 Argon, 13 October 2026', 'text, pictures, sound, video', 'at most 1,120 tokens by default; the encoder is not stated', 'instruction examples, reinforcement learning and human preferences are named; the steps for pictures are not stated'],
  ['LLaVA-OneVision-1.5, report of December 2025', 'text, pictures', 'own size; four patches joined into one row', 'published: connector, then everything on 85 million examples, then 22 million instruction examples and a second public set; reinforcement learning for one version'],
  ['Alibaba Qwen3.8-27B, 14 August 2026', 'text, pictures, video', 'own size; one row per 32 × 32 pixels', '“pre-training” and “post-training” are named, not the steps; for Qwen3-VL they are published (section 2)'],
]} />
<Prose>Words such as “native” need care. Google wrote in 2023 that Gemini was “pre-trained from the start on different modalities”. Alibaba’s post on Qwen3.5 speaks of “early text-vision fusion”, and the model’s card of a “Vision Encoder”. Both can be true. <a href={topic('early-fusion-multimodality-llama-4')}>Early Fusion Multimodality (Llama 4)</a> explains what each would mean. Neither word tells you whether small print is read.</Prose>
<H3>{"People in the picture"}</H3>
<Prose>A picture you send leaves your hands. Find out <strong>who receives it, how long it is kept, and whether it trains the next model</strong>. The answer can differ within one company. For its service for developers, OpenAI says that data does not train its models unless you agree, and that records kept against abuse stay for up to 30 days, in some cases longer. Google’s terms for the Gemini API separate paid from unpaid use. In unpaid use, people may read what you send, and the terms ask you not to send personal information. Chat apps have terms of their own.</Prose>
<Prose>A photograph often shows more than you ask about: a face, a name on an envelope, an address, somebody’s medical letter. Ask those people for their <strong>consent</strong>, or cover or cut away what shows them before you send it. The cut from section 3 then does two jobs at once.</Prose>
<Prose>Do not ask an assistant <strong>who a person is</strong>, or what their health, origin or beliefs are. A confident wrong name can harm somebody. A right one can too, because it hands a stranger’s identity to whoever holds the photograph. OpenAI’s rules forbid collecting faces in recognition databases without consent, and profiling people or inferring sensitive traits.</Prose>
<Prose>Special medical pictures, such as CT scans, are out as well: OpenAI’s guide says that its models are not suitable for them and should not be used for medical advice.</Prose>
<H3>{"Seven questions for your own job"}</H3>
<ol><li><strong>Size.</strong> How high is the smallest letter I need, after the system’s resize, at the setting I use?</li>
<li><strong>Cut.</strong> Can I send just the part that matters, cut from the original?</li>
<li><strong>File or photograph?</strong> Does the text arrive as text?</li>
<li><strong>Unanswerable cases.</strong> What does it say when I cover the detail? Put such cases into every test.</li>
<li><strong>The unusual case.</strong> Is it also right when the answer is not the common one?</li>
<li><strong>Consequences.</strong> What can it do without a person agreeing?</li>
<li><strong>People.</strong> Who is in the picture, did they agree, and who will keep it?</li></ol>
<Prose>Questions 4 and 5 are the ones that good demonstrations leave out. If exact text is the job, compare with a program made for it: <a href={topic('ocr-document-understanding')}>OCR & Document Understanding</a>.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"9. Practice"}</H2>
<Prose>Tasks 1 to 4 need sections 1, 2, 3 and 5. The programs and drawings are ready to download at the end of the page.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A long timetable — core"}</H3>
<Prose>A photograph of a timetable board is 3360 × 672 pixels. The smallest letters are 20 pixels high. Work out, for the whole board, the letter height after “one square” (fits into 336 × 336, 576 rows) and after “tiles and overview” with a grid of 4 × 1 tiles of 336 pixels (2,516 rows, counted by the rule of the released code). Then you cut out the left part, 672 × 336 pixels. It fills a grid of 2 × 1 tiles exactly. What letter heights do both rules give now, and how many rows? Count the rows for tiles like this: 576 for the overview, one for each patch of 14 × 14 pixels, and one more at the end of each line of patches.</Prose>
<details><summary>Hint</summary><Prose>The picture must fit in both directions. The scale is the smaller of the two ratios.</Prose></details>
<details><summary>Solution</summary><Prose>Whole board, one square: scale 336/3360 = 0.1, letters 2 pixels, 576 rows. Tiles: the grid is 1344 × 336. The ratios are 1344/3360 = 0.4 and 336/672 = 0.5, so the scale is 0.4: letters 8 pixels, for 2,516 rows. Cut, one square: scale 336/672 = 0.5, letters 10 pixels, 576 rows. Cut, tiles: the grid is 672 × 336, scale 1, letters 20 pixels. There are 24 lines of 48 patches: 576 + 24 × 48 + 24 = 1,752 rows. So the cut with the simplest rule beats the whole board with tiles, at less than a quarter of the rows. It only helps if you know which part to cut.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. One setting on a form — core"}</H3>
<Prose>A photograph of a notice board has 3200 × 2400 pixels, and its smallest letters are 12 pixels high. A system counts squares of 32 × 32 pixels, rounded up in each direction, and bills 1.2 tokens for each. With the setting “original” the size is kept. With “high” there may be at most 2,500 squares; this photograph is then shrunk to 1824 × 1368. The notice you need fills only 800 × 600 pixels of the photograph. Compare three ways: the whole board at “original”, the whole board at “high”, and only the notice at “high”. Which would you choose, if you need letters of at least 10 pixels?</Prose>
<details><summary>Hint</summary><Prose>Count the squares in each direction first. For the letters you need the ratio of new width to old width.</Prose></details>
<details><summary>Solution</summary><Prose>Original: 100 × 75 = 7,500 squares, 9,000 tokens, letters 12 pixels. High: 57 × 43 = 2,451 squares, about 2,942 tokens; the scale is 1824/3200 = 0.57, so the letters are 6.8 pixels high. Only the notice at high: 25 × 19 = 475 squares, under the limit, so nothing is shrunk: 570 tokens, letters 12 pixels. The notice alone is the cheapest and meets the condition. If you do not know where the notice is, the whole board at “original” is the only one of the three that keeps 10 pixels everywhere.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. The fridge assistant — core"}</H3>
<Prose>A company trains an assistant on photographs of open fridges. Its examples: 20,000 times “What is in the fridge?” with a list; 10,000 times “How many eggs are there?” with a number from 1 to 12; 10,000 times “Is there milk?”, asked only about fridges with milk, so the answer is always yes. Which wrong answers would you expect, and why? Write three new kinds of example that would help, each with the picture, the question and the answer.</Prose>
<details><summary>Hint</summary><Prose>For each question ask: is there a true situation in which none of the trained answers would be right?</Prose></details>
<details><summary>Solution</summary><Prose>“Is there milk?” will be answered yes in fridges without milk. “How many eggs?” will get a number even when there is no egg, or when the box is closed. Three kinds that help. A fridge without milk, clearly visible everywhere: “Is there milk?” “No, I see juice and water, but no milk.” A closed egg box: “How many eggs are there?” “The box is closed, so the picture does not show it.” A drawer in shadow: “Is there butter?” “I cannot tell; the lower drawer is too dark.” The first is a real no. The other two are “not shown”. An assistant needs both, because “no butter” and “I cannot see” lead to different shopping. Your own examples are right if the answer can be checked against the picture and none of the old answers fits.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Two explanations — core"}</H3>
<Prose>A shop tests an assistant on 800 product photographs with the question “What color is it?”, 200 in each group:</Prose>
<Table caption="Right answers, in percent" headings={['Product', 'Color common for it', 'Color rare for it']} rows={[['fills the photograph', '97', '44'], ['small in the photograph', '93', '40']]} />
<Prose>One colleague says: “It cannot see small things. Send bigger pictures.” Another says: “It answers with the usual color.” Which explanation do the numbers support? What should the shop do, and which one further test would you run?</Prose>
<details><summary>Hint</summary><Prose>Compare along the rows, then along the columns.</Prose></details>
<details><summary>Solution</summary><Prose>Size costs 4 points in both columns. A rare color costs 53 points in both rows. So the second explanation fits, and bigger pictures would repair little: even products that fill the photograph are wrong more often than right when their color is rare. For the shop, rare colors need a person or another method, such as reading the color from the pixels. A useful further test covers the product, or sends an empty photograph with the same question. If the usual color still comes back, the answer was not read from the picture. A second good test looks at the wrong answers in the right-hand column: how many of them name the usual color?</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Three options"}</H3>
<Prose>A test has three options per question. A model scores 70% in one pass. Assume that it knows some answers and guesses the rest anew each time. What share does it know, and what should it score if it must be right in all three orders? Without the picture it scores 50%. Split the known share into “from the picture” and “from text or memory”. Then you measure the all-orders score: 48%. What now? And what would a one-pass score of 30% mean?</Prose>
<details><summary>Hint</summary><Prose>One pass = known + (1 − known)/3. Solve for the known share.</Prose></details>
<details><summary>Solution</summary><Prose>Known = (0.70 − 1/3)/(2/3) = 55%. All three orders: 0.55 + 0.45/27 = 56.7%. Without the picture: (0.50 − 1/3)/(2/3) = 25% from text or memory, so 30% from the picture. The measured 48% is well below 56.7%, so the assumption is wrong for this model, and with it the split into 30 and 25. Perhaps it prefers one letter, or half knows some answers. Report the three measured scores and leave the shares out. A one-pass score of 30% is below guessing, and the formula gives a negative share. The model may refuse, its answers may be read wrongly by the scoring program, or it avoids the right answer in some regular way. Look at the raw answers first.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Pressure gauges"}</H3>
<Prose>A workshop has forty round pressure gauges with needles. Every morning somebody photographs each one, and an assistant shall write the values into a list. Normal pressure is between 5 and 6 bar. Plan the test before the assistant is used: which photographs do you need, what counts as right, which simple method do you compare with, and what must happen with a gauge that cannot be read?</Prose>
<details><summary>Hint</summary><Prose>What would a program score that writes 5.5 for every gauge, without looking?</Prose></details>
<details><summary>Solution</summary><Prose>The normal range is the trap. A program that always writes 5.5 is nearly right every morning, and misses the one gauge that matters. So the test needs many photographs with unusual values: near 0, 3 bar, 9 bar, and just outside 5 to 6. Set the gauges by hand if you can, and write down the true value at once. Add photographs that settle nothing: glare on the glass, a thumb over the needle, a gauge out of the frame. Right means within a fixed distance, for example 0.2 bar, decided beforehand; for the unreadable ones, right means “not readable”. Report three counts apart: normal values, unusual values, unreadable ones. Compare with “always 5.5” and with one person reading once. Keep some gauges and one camera out of all trials and use them only for the final test. In use, a gauge that is not readable goes to a person the same morning, and so does every value outside 5 to 6. The assistant writes into the list; it does not open valves.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Repair this sheet"}</H3>
<Prose>A colleague’s sheet compares two assistants. (a) “A reads small print, since it takes 4,000 tokens for a page, and B only 1,100.” (b) “B was trained in three steps”, without a source. (c) “A has 81% on a picture benchmark, so it understands four of five pictures.” (d) “A is safe against instructions in pictures, because we filter all typed text.” Rewrite each line so that it can stand, and say what you would have to find out.</Prose>
<details><summary>Hint</summary><Prose>For each line: who says so, when, at which setting, and what would the number be without looking?</Prose></details>
<details><summary>Solution</summary><Prose>(a) “For our page, at setting S on date D, A’s guide gives 4,000 tokens and letters of x pixels; B’s guide gives 1,100 tokens and letters of y pixels. We have not tested reading.” The two token counts follow two rules and do not measure reading. Find out: the settings, the letter heights, and the share of 50 own lines that each reads. (b) “The maker’s report of (date) names three steps”, with a link, or “not stated on the pages we searched: (list)”. (c) “A scores 81% on benchmark N, one pass, four options; guessing gives 25%.” Find out the score without the picture and in all orders. (d) “Typed text is filtered. Words in pictures are not. A can read our orders and cannot change them, and a person approves every refund.” If the second half is not true, that is the work to be done.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. A new kind of gap — main task"}</H3>
<Prose>Change <Id>shelf.py</Id> and <Id>not_shown.py</Id> so that the network meets a gap of your own. Suggestions: an object half outside the picture; a shelf so dark that colors can hardly be told; two objects of the same shape in different colors, so that “the star” does not say which. Decide what the right answer is. Before you train, write down your settings, your measures and what you expect. Train twice with different seeds, with and without examples of the new gap, and report what you found, whether or not you expected it.</Prose>
<details><summary>Hint</summary><Prose>Let the gap have a strength, such as the share of the object outside the picture. Then you can ask from where on the answer should be “not shown”, and draw a curve.</Prose></details>
<details><summary>Solution</summary><Prose>There are many good answers. A sound report has: the rule that decides when “not shown” is right, fixed before training; new drawings for the test, made with a seed you have not used; both runs of each kind, printed separately; the present objects as well, since a network that always says “not shown” is perfect on your gap; and simple comparisons: always the usual color, and the network without new examples plus a limit on its confidence. Say what you built in. If your rule is “more than half outside means not shown”, learning exactly that rule is no discovery; what happens at 40% or for a covered object is. If the two seeds disagree, say so and stop there, or run more seeds of both kinds.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2405.17247">Bordes and others, An Introduction to Vision-Language Modeling</a> (2024), free. Section 3 tells how these models are trained, with a short “LLaVA story”; section 4 how they are tested. A good second account of sections 2 and 6 here.</li>
<li><a href="https://arxiv.org/abs/2304.08485">Liu and others, Visual Instruction Tuning</a> (2023), free. The first LLaVA. Read section 3 for how the conversations were written, and the appendix for the exact request to the writer model.</li>
<li><a href="https://arxiv.org/abs/2306.13549">Yin and others, A Survey on Multimodal Large Language Models</a>, free. A map of the field, with a section on invented details.</li>
<li><a href="https://arxiv.org/abs/2307.06281">Liu and others, MMBench</a>, free. Sections 4 and 5 show how a careful benchmark is made, checked and scored.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>All read on 24 December 2026.</Prose>
<ul><li><a href="https://arxiv.org/abs/2511.21631">Qwen3-VL report</a> (November 2025): sections 2 to 4, table 1, for the training order; design of the connector; rows of 32 × 32 pixels.</li>
<li><a href="https://arxiv.org/abs/2304.08485">LLaVA</a> and <a href="https://arxiv.org/abs/2310.03744">LLaVA-1.5</a> (2023): the examples, the short-answer line, one square of 336 pixels. <a href="https://llava-vl.github.io/blog/2024-01-30-llava-next/">LLaVA-NeXT</a> (30 January 2024): the grids. The rows are counted as in the released code: empty border removed, one row added at the end of each line of patches.</li>
<li><a href="https://developers.openai.com/api/docs/guides/images-vision">OpenAI’s guide to pictures</a>: sizes and token rules. It carries no date, and its tables give no rule for GPT-6.3 Astra, only for the earlier GPT-6 Astra. <a href="https://aistudio.google.com/docs/media-resolution">Google’s page on media resolution</a>: 1,120, 560 and 70 tokens.</li>
<li><a href="https://arxiv.org/abs/2502.17422">Zhang and others (2025)</a>: cutting out the place of the answer, table 1.</li>
<li><a href="https://arxiv.org/abs/2306.14565">Liu and others, LRV-Instruction</a>, table 7, and <a href="https://arxiv.org/abs/2403.20331">Miyai and others, Unsolvable Problem Detection</a>, table F: training with questions that cannot be answered as asked.</li>
<li><a href="https://arxiv.org/abs/2307.06281">MMBench</a>, table 2; <a href="https://arxiv.org/abs/2409.02813">MMMU-Pro</a>, table 1; <a href="https://arxiv.org/abs/2509.18234">Gu and others (2025)</a>, table 5: the scores of section 6. The 175 questions of the last one are medical. OpenAI’s guide says its models are not suited to specialized medical pictures, and nothing here is advice on such use.</li>
<li><a href="https://cdn.openai.com/papers/GPTV_System_Card.pdf">GPT-4V system card</a> (September 2023) and <a href="https://genai.owasp.org/llmrisk/llm01-prompt-injection/">OWASP on prompt injection</a>: instructions in pictures.</li>
<li>Data and people: OpenAI on <a href="https://developers.openai.com/api/docs/guides/your-data">data sent by developers</a> (no date) and its <a href="https://openai.com/policies/usage-policies/">usage policies</a> (17 December 2026); Google’s <a href="https://aistudio.google.com/docs/terms">terms for the Gemini API</a> (23 March 2026).</li>
<li>Searched for section 8. OpenAI: <a href="https://openai.com/index/introducing-gpt-6-3-astra/">launch post</a> and <a href="https://deploymentsafety.openai.com/gpt-6-3-astra">system card</a> of GPT-6.3 Astra, its model page, the guide to pictures. Google: <a href="https://deepmind.google/models/model-cards/gemini-4-argon/">Gemini 4 Argon card</a>, the pages on media resolution and on understanding pictures, the <a href="https://blog.google/technology/ai/google-gemini-ai/">announcement of 2023</a>. LLaVA: <a href="https://arxiv.org/abs/2509.23661">LLaVA-OneVision-1.5</a>. Alibaba: <a href="https://huggingface.co/Qwen/Qwen3.8-27B">Qwen3.8-27B card</a> and settings, the <a href="https://github.com/QwenLM/Qwen3.8">project page</a>, <a href="https://www.alibabacloud.com/blog/602894">Qwen3.5 post</a> of 17 February 2026.</li>
<li>The programs: <a href={files + 'README.md'}>how to run them</a>; <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw the path from a picture to an answer and name what is trained in which order; compute what a page costs and how large its letters arrive; say why cutting out a part from the original helps; explain why a model invents a detail, and two ways to make it hold back; tell what taking the picture away and moving the options each reveal; and put rights and approval before text checks.</Prose>
<Prose>Related lessons: <a href={topic('interleaved-cross-attention-architectures')}>Interleaved / Cross-Attention Architectures</a> on other ways to join picture and text; <a href={topic('multimodal-dataset-alignment-missing-modalities-evaluation')}>Multimodal Dataset Alignment, Missing Modalities & Evaluation</a> on testing whether an input is used; <a href={topic('ocr-document-understanding')}>OCR & Document Understanding</a> on reading a page exactly; <a href={topic('question-answering-reading-comprehension')}>Question Answering & Reading Comprehension</a> on “no answer” in texts.</Prose>
<Prose><a href={topic('early-fusion-multimodality-llama-4')}>Early Fusion Multimodality (Llama 4)</a>, on where picture and text meet inside a model, and what the words “early fusion” do and do not tell you.</Prose>
</section>
</div> };
