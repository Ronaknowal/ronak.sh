import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CaptionsFigure, EncoderFigure, GapsFigure, IntervalFigure, MapFigure, MarksFigure, MethodsFigure, RatingFigure, SheetFigure } from '../../components/lesson-labs/text-to-image-systems-reading-flow/T2iFigures.jsx';
import { CostLab, FactsTable, TriesLab } from '../../components/lesson-labs/text-to-image-systems-reading-flow/T2iLabs.jsx';
import { Table } from '../../components/lesson-labs/text-to-image-systems-reading-flow/T2iShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/text-to-image-systems/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

const ldm = topic('latent-diffusion-stable-diffusion'), metrics = topic('evaluation-metrics-for-generative-models-fid-is-clip-score');
const control = topic('controllable-generation-controlnet-ip-adapter-t2i-adapter'), editing = topic('image-video-editing-with-generative-models-inpainting-instructpix2pix');
const alignment = topic('diffusion-alignment-reward-fine-tuning-ddpo-diffusion-dpo'), ar = topic('autoregressive-image-models-pixelcnn-imagegpt-var');
const distill = topic('consistency-models-distillation'), dit = topic('dit-diffusion-transformers'), cfg = topic('classifier-free-guidance-cfg'), testing = topic('hypothesis-testing-confidence-intervals');

export const sections = [['1-from-a-job-to-requirements', '1. From a job to requirements'], ['2-one-map-of-a-system', '2. One map of a system'], ['3-what-changes-when-captions-improve-deeper', '3. What changes when captions improve? (deeper)'], ['4-what-changes-when-the-parts-can-be-opened', '4. What changes when the parts can be opened?'], ['5-what-can-you-say-about-a-system-you-cannot-open', '5. What can you say about a system you cannot open?'], ['6-eight-systems-eight-questions', '6. Eight systems, eight questions'], ['7-what-does-a-published-score-show', '7. What does a published score show?'], ['8-what-does-one-usable-picture-cost', '8. What does one usable picture cost?'], ['9-run-a-small-fair-test', '9. Run a small fair test'], ['10-rights-consent-and-bias', '10. Rights, consent and bias'], ['11-write-the-decision-down', '11. Write the decision down'], ['12-practice', '12. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Text-to-Image Systems Compared (DALL-E, Stable Diffusion, Flux, Midjourney)', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="t2i-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Latent Diffusion & Stable Diffusion: a network turns noise into a small code of a picture, step by step, guided by the words, and a decoder turns the code into pixels. Section 9 uses a confidence interval and works it out in full.">Turn a picture job into requirements, find where text-to-image systems differ, read their makers’ claims with care, and settle the choice with a small test of your own.</LessonIntro>
<Prose opening="exploration">No image model was run or downloaded for this lesson, and no generated picture is shown. All pictures here are drawings. Facts about products were read on 24 December 2026 and stand in one table, in section 6. Prices and shares used for teaching are invented and say so.</Prose>
<Prose opening="route">Shorter route: skip section 3 and the parts marked “deeper”.</Prose>

<Prose>A night market needs three things by tomorrow: a poster with exact words on it, one paper lantern shown in three places, and 400 small pictures for its stall list. Every system’s own page says that it is excellent. Which one do you use, and how would you know that you chose well?</Prose>

<H2>1. From a job to requirements</H2>
<Prose>“Which system is best?” has no answer, because the three jobs fail in different ways. Write down what would make you throw a picture away.</Prose>
<Table caption="The three jobs. The numbers are the parts of the map in section 2." headings={['Job', 'A picture is usable if', 'Look first at']} rows={[
  ['Poster', 'every word is right, letter by letter, and you may print it', 'how text is read (2), rewriting (1), licence (7)'],
  ['Lantern in three places', 'shape, pattern and colour match your photo each time', 'control (4), licence (7)'],
  ['400 thumbnails', 'it shows the right stall and nothing odd', 'price and speed (8), sampling steps (5)'],
]} />
<Prose>Two kinds of requirement hide in this table. Some are <strong>gates</strong>: a system that fails one is out, however good its pictures are. “We may use the picture on paid posters” is a gate. “The unpublished design must not leave our computers” is another. The rest are <strong>scales</strong>, where more is better, such as the share of posters with correct words.</Prose>
<Prose>Check gates first. They need reading, not testing, and they often shorten the list to two or three systems.</Prose>
<FlowCheck prompt="The market’s lawyer says that every published picture must carry a mark showing that it was generated. Is that a gate or a scale?"><Prose>A gate: a system meets it or not. It does not say how good the pictures are. If you can add the mark yourself afterwards, it is a gate on your whole process, not on the system.</Prose></FlowCheck>

<H2>2. One map of a system</H2>
<Prose>Follow one poster from the typed words to the finished picture. At each number, one system can differ from another.</Prose>
<MapFigure />
<ol>
  <li><strong>Prompt rewriting.</strong> A language model may turn your short prompt into a long one. That can add good detail. It can also change your words, so for the poster you want to see the rewritten text, or switch rewriting off.</li>
  <li><strong>Text encoder.</strong> A network turns the words into numbers. If it loses the order of letters, or which colour belongs to which object, the later parts cannot recover it. A common choice is <a href={topic('clip-language-supervised-visual-learning')}>CLIP</a>, trained on pictures with their captions.</li>
  <li><strong>Training data.</strong> Pictures with captions taught the system what words look like. A style, script or place that was rare in them is often drawn badly.</li>
  <li><strong>Control.</strong> Some systems accept more than words: a reference photo, a mask, a box for the layout. The lantern job depends on this. <a href={control}>Controllable Generation</a> shows how such inputs work.</li>
  <li><strong>Picture maker.</strong> Many systems start from noise and clean up a small <strong>picture code</strong> in a number of <strong>sampling steps</strong>; a decoder then makes pixels. A <strong>distilled</strong> version was trained to need fewer steps. <a href={distill}>Consistency Models &amp; Distillation</a> explains how. Fewer steps cost less, which helps the thumbnails.</li>
  <li><strong>Checks and marks.</strong> Filters may refuse a prompt or a picture. A mark may record that the picture was generated. C2PA is a note stored in the file, and SynthID is a faint pattern in the pixels; section 10 says what they are worth.</li>
  <li><strong>Licence.</strong> It says who may use the model and the pictures, and for what.</li>
  <li><strong>Where it runs, and its price.</strong> A hosted system runs on the maker’s computers and sends you pictures. A downloadable one runs on yours.</li>
</ol>
<Prose>The map also helps when a picture is wrong. Suppose the poster says NIGHT MARKTE. Read the rewritten prompt first: if the mistake is already there, a new seed will not help. If the words are right there, the fault lies further on, and another try or an <a href={editing}>edit of that one spot</a> may repair it.</Prose>
<FlowCheck prompt="Your prompt asks for three red lanterns. The picture shows three red lanterns and a dragon. Which part of the map do you check first, and why?"><Prose>Prompt rewriting, part 1. An added object is just what a rewriting step can put in. If the rewritten prompt has no dragon, look at the picture maker and its training data: dragons and red lanterns may often appear together there.</Prose></FlowCheck>

<H2>3. What changes when captions improve? <span>(deeper)</span></H2>
<Prose>DALL-E, OpenAI’s first line of picture systems, kept its name while its method changed twice. Each change moved a different part of the map.</Prose>
<MethodsFigure />
<Prose>In 2021, <a href="https://arxiv.org/abs/2102.12092">DALL-E</a> wrote a picture as 1,024 pieces, one after another, as a language model writes words. <a href={ar}>Autoregressive Image Models</a> covers that method. For the comparisons in its paper, 512 pictures were made for each caption and a second model picked the best. Remember that when you see a gallery: you see the pictures that were kept.</Prose>
<Prose>In 2022, <a href="https://arxiv.org/abs/2204.06125">DALL-E 2</a> turned the caption into one column of numbers that stands for a whole picture, and then drew a picture from it by diffusion. A single column is a narrow passage. The authors report that their system was worse than an earlier one of theirs at putting the right colour on the right object, and that it had trouble with written words. So the poster would have been a poor job for it.</Prose>
<Prose>In 2023 the main change was the captions. Text found beside pictures on the web is often short or beside the point. <a href="https://www.deeplearning.ai/the-batch/openai-researchers-improved-text-to-image-prompt-following-with-generated-captions">The Batch reports</a> that DALL-E 3 was trained on captions of which 95% were written by a model. (The paper itself was too large for our reader.)</Prose>
<Prose>Does this help? One team published a clean comparison. For <a href="https://arxiv.org/abs/2403.03206">Stable Diffusion 3</a>, its makers trained two small models that differed only in the captions. One saw the captions as found. For the other, half were replaced by captions a model had written.</Prose>
<CaptionsFigure />
<Prose>Each line shows the share of pictures that pass one part of GenEval, an automatic check that section 7 describes. Position went from 6.5% to 18%, and the right colour on the right object from 11.75% to 24.75%. Single objects and plain colours got slightly worse. The overall score rose from 43.27% to 49.78%.</Prose>
<Prose>For the market this means: better captions help with “a red lantern to the left of a blue stall”. They do not promise correct lettering, which this check does not test at all.</Prose>
<Prose>In March 2025 <a href="https://openai.com/index/gpt-4o-image-generation-system-card-addendum/">OpenAI described the next step</a>: making pictures inside a general model that also reads and writes text. The pages we read do not say how the picture part works. The DALL-E models themselves can no longer be called: <a href="https://developers.openai.com/api/docs/deprecations.md">OpenAI switched them off</a> on 12 May 2026.</Prose>

<H2>4. What changes when the parts can be opened?</H2>
<Prose>Some makers let you download the <strong>weights</strong>, the learned numbers of the network. The Stable Diffusion line, several Flux models and some newer ones can be downloaded. Four things change for you.</Prose>
<ul>
  <li><strong>You can look inside.</strong> The text encoder, the size and the number of steps are usually stated, and others can check them.</li>
  <li><strong>You can keep it.</strong> The version you tested stays the version you use. Nobody can switch it off or change it overnight.</li>
  <li><strong>You can change it.</strong> You can train it a little on photos of your own lantern, if the licence allows, or attach a control network.</li>
  <li><strong>You carry the work.</strong> The graphics card, the filters, the marks and the legal duties are now yours.</li>
</ul>
<Prose>Opening the parts also allows experiments that nobody outside can run on a hosted system. Stable Diffusion 3 has three text encoders, and the largest, T5, needs a lot of memory. Its makers showed people pairs of pictures, one made without T5 and one with it. How often did the version without T5 win?</Prose>
<EncoderFigure />
<Prose>For looks, 50%: no difference. For following the prompt, 46%. For written words, only 38%. So a thumbnail may do without the largest encoder and save memory. The poster should keep it.</Prose>
<Prose>What the picture maker looks like inside, and how Stable Diffusion moved from one network type to another, is the subject of <a href={ldm + '#8-stable-diffusion-the-same-recipe-at-scale'}>Latent Diffusion</a> and <a href={dit}>Diffusion Transformers</a>. For choosing, one point is enough: a bigger network needs a bigger graphics card, and size alone does not tell you whether the words will be right.</Prose>
<H3>“Open” is a question about the licence</H3>
<Prose>Weights you can download may still be closed to your job. Four kinds of licence are common.</Prose>
<Table caption="Four kinds of licence for weights that can be downloaded." headings={['Kind', 'May the market use it for paid posters?']} rows={[
  ['Free for any use, for example Apache 2.0', 'Yes, on the licence’s few conditions'],
  ['Free below a yearly revenue', 'Yes, while the market earns less than the limit. Check whose revenue counts'],
  ['Research only', 'No'],
  ['Paid commercial licence', 'Yes, once it is bought, up to the number of pictures it allows'],
]} />
<Prose>One family can use several kinds. When Flux first appeared in August 2024, <a href="https://bfl.ai/announcements/24-08-01-bfl">its maker</a> offered three versions: one hosted only, one to download for non-commercial use, and a faster one under Apache 2.0. So “we use Flux” does not settle the question. Name the version.</Prose>
<Prose>Read the licence itself, not the announcement. In June 2026 <a href="https://ideogram.ai/news/ideogram-4.0/">Ideogram’s press release</a> called Ideogram 4 an open release “with a commercial license”. Its <a href="https://ideogram.ai/licensing">licensing page</a>, read in December, put the free weights under a non-commercial agreement and sold commercial use separately. The release itself sends readers to that page for the commercial terms. The licence of the next version, 4.6, is different again. An announcement tells you what to look for. The licence tells you what you may do.</Prose>
<Prose>Rules for the model and rules for its pictures can differ too. Ask both: may I run this model for this job, and may I sell what it makes?</Prose>
<FlowCheck prompt="The market finds a model with a research-only licence that writes perfect posters. A volunteer says: “We only use it for the drafts, then redraw them.” What do you check?"><Prose>Whether running the model for the market’s work is allowed at all. The licence limits the use of the model, and drafting a paid poster may already be commercial use. That the draft itself is not printed does not settle it. Read the licence’s own definition, or ask its maker.</Prose></FlowCheck>

<H2>5. What can you say about a system you cannot open?</H2>
<Prose>A hosted system may tell you almost nothing about its parts. You can still learn a good deal, if you keep two lists apart.</Prose>
<Table caption="The market looks at a hosted system." headings={['You can test this yourself', 'Only the maker can tell you']} rows={[
  ['How many of 24 posters have the right words', 'What reads the text'],
  ['Whether it keeps the lantern’s pattern', 'What it was trained on, and with whose permission'],
  ['How often it refuses a harmless prompt', 'Whether it changed since your test'],
  ['Whether a mark is in the file you receive', 'Whether your prompts are used for training'],
]} />
<Prose>Behaviour does not reveal the method. A system that spells well may have a strong text encoder, better captions, a rewriting step or several hidden tries with a check. From outside, all four can look the same. So “it spells well, so it must use T5” is a guess, and it stays one however often it is repeated.</Prose>
<Prose>For every fact you collect, write down how you know it. Four labels are enough:</Prose>
<ul>
  <li><strong>maker says</strong>: on the maker’s own page or paper. It may still be advertising.</li>
  <li><strong>outsider reports</strong>: a named source other than the maker measured or reported it.</li>
  <li><strong>not stated in the pages we read</strong>: we read the maker’s page and it is silent. Name the page. The fact may stand elsewhere.</li>
  <li><strong>not confirmed by us</strong>: we could not open the source.</li>
</ul>
<Prose>The last two are easy to mix up, and the difference matters. Midjourney is the example here. <a href="https://docs.midjourney.com/">Its documentation</a> refused our page reader, so this lesson cannot tell you what it says, or that it says nothing. Other websites repeat many details about Midjourney. We leave them out, because we could not check them against the source. If Midjourney is on your list, open its pages yourself and ask the same eight questions.</Prose>
<Prose>Whichever hosted system you choose, save the date, the version name and the settings with every picture. A name such as “latest” can point to a new version tomorrow.</Prose>
<FlowCheck prompt="You read a maker’s model card from top to bottom. It does not mention training data. A blog says that the system was trained on film stills. How do you record the two?"><Prose>The card: “not stated in the pages we read”, with the card’s address and the date. The blog: “outsider reports”, with its name, and only if it says how it knows. The blog’s claim does not turn into the maker’s statement, and the card’s silence does not prove the blog right.</Prose></FlowCheck>

<H2>6. Eight systems, eight questions</H2>
<Prose>Now ask every system the same eight questions, in the order of the map. The table holds the four families in this lesson’s title, each in the newest version we could read about by 24 December 2026. OpenAI has replaced its earlier DALL-E models with GPT Image. Flux has two rows, one hosted and one to download. The table then adds the newest system we found for each other way of getting a picture: hosted only, download for research, download with a revenue limit. Being left out is no judgement. MAI-Image-2.7 from Microsoft, Muse Image 2 from Meta, Seedream 5.5 from ByteDance, Grok Imagine Image 2.0 and Kling Image 4.0 were also on offer then, and we have not read their pages.</Prose>
<Prose>Pick the question that decides your job. In the answers, “1K” means a picture of about 1,024 × 1,024 pixels. <strong>Read the source again before you rely on a price, a version or a licence.</strong></Prose>
<FactsTable />
<Prose>Seen all at once, the answers show where the pages are silent. A filled square may still be a partial answer.</Prose>
<GapsFigure />
<Prose>Look down the columns. Every maker whose pages opened answers question 8, on place and price. The four downloadable systems also answer questions 2 and 5: people who run a model need to know its parts. Seven of the ten hollow squares belong to the three hosted systems. On question 3, four makers name the kinds of training pictures, but none gives a list of sources.</Prose>
<Prose>A hollow square is a statement about the pages we read on 24 December 2026, not about the maker. On our first reading 22 squares were hollow. Then we looked further, in model cards, reports, terms of use and the pages of hosted versions, and twelve of them could be filled. The <a href={files + 'data-provenance.md'}>notes on the data</a> list the pages we searched.</Prose>
<Prose>Facts like these need care of their own. This program refuses a row without a source, a date or a known label, and lists the rows that are more than 90 days old.</Prose>
<Program file="check_facts.py" />
<Output file="check_facts.stdout.txt">{`64 facts about 8 systems, checked for 2026-12-24
   46  maker says
    8  not confirmed by us
   10  not stated in the pages we read
    0  outsider reports
0 facts were read more than 90 days ago`}</Output>
<Prose>It checks form only. A wrong price with a neat source and date passes.</Prose>
<FlowCheck prompt="The market earns $300,000 a year and wants to run a model on its own computer for paid posters. Use question 7 to find a system that is out, and one that stays in."><Prose>Qwen-Image-2.1 is out: its free licence covers research and evaluation only. Stable Diffusion 3.5 Large stays in, since the market earns less than $1 million, once it has registered with the maker. FLUX 3 Image Klein and Ideogram 4.6 Dev stay in too, by the same kind of limit. All of this holds for the date above.</Prose></FlowCheck>

<H2>7. What does a published score show?</H2>
<Prose>Makers and rating sites publish numbers. Three kinds are common, and each answers a narrower question than its headline.</Prose>
<H3>A maker’s own comparison</H3>
<Prose>When makers test their own system against others, they usually win. That need not be dishonest. They choose the prompts, the rivals’ settings and the day. The makers of SDXL, a Stable Diffusion version, for example, <a href="https://arxiv.org/abs/2307.01952">asked people to compare it with Midjourney 5.1</a> and report that theirs, then at version 0.9, won 54.9% of 17,153 comparisons. That is a rival’s measurement, on one prompt set, of two versions that are now old. Use such a number to learn what was tested. Do not use it to rank systems today.</Prose>
<H3>An automatic check</H3>
<Prose><a href="https://arxiv.org/abs/2310.11513">GenEval</a> asks for simple scenes: certain objects, counts, colours and positions. An object detector then checks the pictures. It agreed with people on 83% of pictures, while two people agreed on 88%. It has 553 prompts and no task on written words. A high score says little about a poster. <a href={metrics + '#7-clip-score-does-the-image-match-the-prompt'}>Evaluation Metrics</a> covers other automatic scores.</Prose>
<H3>Ratings from votes</H3>
<Prose>Rating sites show people two pictures for one prompt and ask which is better. A formula turns many votes into one rating per system. The <a href="https://artificialanalysis.ai/image/methodology">method page of Artificial Analysis</a>, one such site, is a good example of what to look for. It says that paid people vote, that names are hidden and sides are random, and that there are about 2,000 prompts with one picture each. It also says that every vote is treated as independent. It does not say what happens to a tie.</Prose>
<Prose>What would a rating mean for you? Here are two invented systems.</Prose>
<RatingFigure />
<Prose>Their intervals overlap widely, so these votes do not settle which is ahead. And even a clear gap is smaller than it sounds. <em>If</em> the site uses the usual scale, on which 400 points mean odds of 10 to 1, a system with <M>{'d'}</M> more points is expected to win a share of</Prose>
<Equation>{'\\frac{1}{1+10^{-d/400}}'}</Equation>
<Prose>of the votes. For 8 points that is 51%. For 80 points it is 61%: the lower system still wins about four votes in ten.</Prose>
<Prose>And the votes say which picture people liked, on someone else’s prompts. They do not say how many posters had every letter right. Before you use any score, ask:</Prose>
<ul><li>Who ran the test, and who paid?</li><li>Which prompts were used?</li><li>Did every system have the same number of tries, and what happened to refusals?</li><li>Which version was tested, and when?</li></ul>
<FlowCheck prompt="A site rates system X 30 points above system Y. The market needs lanterns that match a photo. What does the rating tell it?"><Prose>Very little. If the scale is the usual one, X wins about 54% of votes on the site’s prompts. Those prompts give no photo to match, so the skill the market needs was not tested.</Prose></FlowCheck>

<H2>8. What does one usable picture cost?</H2>
<Prose>The price list shows dollars per picture. You pay for usable pictures, and someone has to look at each one. Take the 400 thumbnails, and two invented settings of a system.</Prose>
<Table caption="Invented numbers. Checking takes 20 seconds at $18 an hour, which is $0.10 a picture." headings={['Quantity', 'Cheap setting', 'Dear setting']} rows={[['Price of one picture', '$0.02', '$0.20'], ['Usable share', '40%', '80%']]} />
<Prose>Let <M>{'p'}</M> be the <strong>usable share</strong>. Of <M>{'N'}</M> pictures, about <M>{'pN'}</M> are usable, and all <M>{'N'}</M> must be paid for and checked. So one usable picture costs</Prose>
<Equation>{'\\frac{N\\,(\\text{price}+\\text{checking})}{pN}=\\frac{\\text{price}+\\text{checking}}{p}.'}</Equation>
<Prose>The cheap setting costs <M>{'(0.02+0.10)/0.40=\\$0.30'}</M> and the dear one <M>{'(0.20+0.10)/0.80=\\$0.375'}</M>. The price is ten times as high, but the result costs only a quarter more. Now let checking take 60 seconds, or $0.30. The cheap setting costs $0.80 and the dear one $0.625. The order has turned round.</Prose>
<Prose>Before you move anything: what happens to the crossing point if the dear setting improves to 90%?</Prose>
<CostLab />
<Prose>A higher usable share for the dear setting moves the crossing to the left: less checking time is needed before it pays. When people check the pictures, their time often costs more than the pictures do.</Prose>
<H3>One prompt, tried again and again</H3>
<Prose>The formula is right for 400 different stalls, because easy and hard prompts mix in the batch. The poster is one prompt. If it is a hard one, every new try is just as hard.</Prose>
<Prose>Suppose half of all prompts are easy, with a usable share of 60%, and half are hard, with 20%. The average is 40%. How many tries until the first usable picture?</Prose>
<Prose>From the average, <M>{'1/0.40=2.5'}</M> tries. Prompt by prompt, an easy one needs <M>{'1/0.60=1.67'}</M> tries and a hard one <M>{'1/0.20=5'}</M>. Their mean is 3.33. The average share hides the hard prompts, and those take most of the tries.</Prose>
<Prose>The same happens with a fixed number of tries. Four tries give at least one usable picture with chance <M>{'1-(1-p)^4'}</M>. With 40% that is 87%. Prompt by prompt it is 97% and 59%, so 78% on average.</Prose>
<Program file="usable_cost.py" />
<Output file="usable_cost.stdout.txt">{`check   cheap setting   dear setting   400 usable pictures
  0 s        $0.050         $0.250   $20 against $100
 20 s        $0.300         $0.375   $120 against $150
 32 s        $0.450         $0.450   $180 against $180
 60 s        $0.800         $0.625   $320 against $250

one prompt tried again and again, cheap setting
  tries to a usable picture, from the average share: 2.5
  tries to a usable picture, prompt by prompt:       3.33
  1 tries: 40% by the average, 40% prompt by prompt
  2 tries: 64% by the average, 60% prompt by prompt
  4 tries: 87% by the average, 78% prompt by prompt
  8 tries: 98% by the average, 92% prompt by prompt`}</Output>
<Prose>So for a batch, estimate one usable share. For a single poster, set a limit on tries, and plan what you do when it is reached: set the words yourself in a layout program, or repair one spot by editing.</Prose>
<Prose>Tries matter in a comparison too. Can system A look better than B only because it had more of them? This lab assumes that all tries are separate and equally hard.</Prose>
<TriesLab />
<Prose>At the start, A makes a usable picture half as often as B. With four tries against one, it is still the more likely one to have something to show. Whenever you see one picture from each system, ask how many were made.</Prose>

<H2>9. Run a small fair test</H2>
<Prose>The gates and the table have left two systems, A and B. The poster and the stall signs need exact words. An evening is enough for a test, if you decide six things before you make the first picture.</Prose>
<ol>
  <li><strong>The prompts.</strong> Write them from your real jobs. Save them, and do not change them later.</li>
  <li><strong>The deciding outcome.</strong> Here: every word is right. Which picture looks better comes second. If you choose the outcome after seeing the results, you will find one that your favourite wins.</li>
  <li><strong>The tries.</strong> One picture per prompt from each system, and it is the first one, not the best. A new prompt teaches more than a second try on an old one. Several tries per prompt are the way to estimate the usable share of section 8.</li>
  <li><strong>The failures.</strong> A refusal, a blocked picture or a failed call counts as a failure. Note which it was. Dropping it would reward a system for refusing hard prompts.</li>
  <li><strong>The settings.</strong> Version, date, size, quality, and whether rewriting is on.</li>
  <li><strong>The judge.</strong> Someone who does not know which system made which picture.</li>
</ol>
<SheetFigure />
<Prose>This program mixes the order of the prompts, puts each system on the left about half the time, and keeps the answer in a separate file.</Prose>
<Program file="blind_sheet.py" />
<Output file="blind_sheet.stdout.txt">{`6 prompts, fingerprint d6ec725dcbad
system A stands on the left in 3 rows
sheet.csv goes to the judge, key.csv stays closed until the sheet is full`}</Output>
<Prose>The fingerprint changes if any prompt changes. Send it to a colleague before you start, and you can show later that the list stayed the same. Hiding names does not hide everything: a visible logo, or a style the judge knows, can still give a system away.</Prose>
<H3>Count the words first</H3>
<Prose>Here are invented results for 24 prompts. Both systems got the words right on 16, only A on 1, only B on 5, and neither on 2. So A has 17 of 24 and B has 21 of 24. One of B’s failures was a refusal.</Prose>
<Prose>Is B better at words? Only the 6 prompts where exactly one was right can tell. If the systems were equally good, each of the 6 would be a fair coin flip. A split of 5 to 1 or a more uneven one, in either direction, then has chance</Prose>
<Equation>{'2\\cdot\\frac{1+6}{2^6}=\\frac{14}{64}=0.219.'}</Equation>
<Prose>Equal systems would do this in more than one test in five. So these 24 prompts do not show a difference. They do not show that the systems are equal either: B is ahead, and the test was too small to say whether that is luck.</Prose>
<H3>Then the preference</H3>
<Prose>The judge liked A’s picture better 15 times and B’s 7 times, with 2 ties. Leave the ties out, and A has a share of <M>{'q=15/22=68.2\\%'}</M> among the <strong>decided</strong> prompts. How far could the true share be from that? The Wilson interval, with <M>{'z=1.96'}</M> for 95%, takes three steps:</Prose>
<Equation>{'\\begin{aligned}a&=1+\\tfrac{z^2}{n}=1+\\tfrac{3.84}{22}=1.175\\\\[4pt]\\text{centre}&=\\frac{q+\\frac{z^2}{2n}}{a}=\\frac{0.682+0.087}{1.175}=0.655\\\\[4pt]\\text{margin}&=\\frac{z}{a}\\sqrt{\\frac{q(1-q)}{n}+\\frac{z^2}{4n^2}}=0.182\\end{aligned}'}</Equation>
<Prose>The interval runs from 47.3% to 83.6%. It includes one half, so the test found no preference. Much remains possible: people may lean slightly to B, or choose A’s picture more than eight times in ten. Always report the 2 ties beside the share. If you count each tie as half a vote for both, A has 16 of 24, with an interval from 46.7% to 82.0%. Here the conclusion stays the same.</Prose>
<Program file="score_sheet.py" />
<Output file="score_sheet.stdout.txt">{`24 prompts, one picture from each system for each prompt

deciding outcome: exact words right (a refusal counts as wrong)
  A: 17 of 24 = 70.8%, interval 50.8% to 85.1%, refused 0
  B: 21 of 24 = 87.5%, interval 69.0% to 95.7%, refused 1
  only A right 1, only B right 5, sign test 0.219

second outcome: which picture is better
  A 15, B 7, ties 2
  A among decided prompts: 15 of 22 = 68.2%, interval 47.3% to 83.6%
  no preference found`}</Output>
<Prose>In practice you would let a library do the interval and the sign test. With SciPy, these lines give 47.3% to 83.6%, and 0.219.</Prose>
<Program file="library_check.py" />
<H3>Choose the size first</H3>
<Prose>Would more prompts have helped? Here is the same share, 68.2%, from tests of three sizes.</Prose>
<IntervalFigure />
<Prose>The interval narrows slowly: four times the prompts halve it. So ask before the test how often a test of this size would find a preference that is really there.</Prose>
<Output file="plan_size.stdout.txt">{`true share         22      44      88     176   decided prompts
   60%            16%     26%     44%     74%
   68%            41%     68%     92%    100%
   80%            87%     99%    100%    100%`}</Output>
<Prose>Read the middle row. Even if people truly choose A 68% of the time, a test with 22 decided prompts finds a preference in only 41% of cases. With 88 it finds one in 92%. If only a strong lean, such as 80%, would change your choice, 22 are enough. <a href={files + 'plan_size.py'}>The program</a> adds up exact chances. <a href={testing + '#6-plan-a-test-that-can-detect-the-effect'}>Hypothesis Testing</a> explains the idea.</Prose>
<Prose>More prompts help. More votes on the same prompts help less. If five people judge each of 24 prompts, their votes on one prompt tend to agree, so you do not have 120 separate votes. This program compares two equally good systems, so every winner it finds is false.</Prose>
<Output file="prompts_as_units.stdout.txt">{`false winners                     as 120 separate votes   averaged by prompt
prompts pull in many directions        21.0%                       5.1%
prompts all alike                       5.7%                       5.4%`}</Output>
<Prose>With several judges, first average the votes for each prompt, then compare the 24 averages. <a href={metrics + '#9-asking-people'}>Evaluation Metrics, section 9</a> shows how agreement shrinks the number of votes. The code is in <a href={files + 'prompts_as_units.py'}><Id>{'prompts_as_units.py'}</Id></a>.</Prose>
<FlowCheck prompt="In your test, system B refuses 4 of 24 harmless sign prompts. A colleague wants to leave those rows out, “since there is nothing to compare”. What do you answer?"><Prose>Keep them. The market gets no sign from those prompts, so they are failures for its job. Report them in their own column, so that a reader can see how many failures were refusals and how many were wrong words.</Prose></FlowCheck>

<H2>10. Rights, consent and bias</H2>
<Prose><strong>This is not legal advice.</strong> Law differs between countries and is moving. The dates show when each statement was true.</Prose>
<H3>May the training pictures be used?</H3>
<Prose>Courts have not given one answer. Three cases, as they stood on 23 December 2026:</Prose>
<ul>
  <li><strong>Getty Images v Stability AI</strong>, Court of Appeal of England and Wales, <a href="https://www.lawsociety.ie/gazette/top-stories/2026/december/london-court-rejects-getty-copyright-appeal/">10 December 2026</a>: Getty’s appeal was dismissed. <a href="https://ipkitten.blogspot.com/2026/12/stability-ai-v-getty-images-sparkly.html">IPKat reports</a> two grounds: the rule in question covers only tangible objects, and the model’s weights are not an “infringing copy”. Whether training itself needs permission was not decided. We did not read the judgment.</li>
  <li><strong>Andersen and other artists v Stability AI, Midjourney and others</strong>, Northern District of California: not decided. <a href="https://storage.courtlistener.com/recap/gov.uscourts.cand.407208/gov.uscourts.cand.407208.409.0.pdf">An order of 2 February 2026</a> set the hearing on class certification and summary judgment for 17 February 2027, and the trial for 1 June 2027.</li>
  <li><strong>Disney, Universal and Warner Bros. v Midjourney</strong>, federal court in California: in July 2026 the sides were arguing about evidence, <a href="https://www.theartnewspaper.com/2026/07/09/midjourney-demands-hollywood-AI-secrets">The Art Newspaper reports</a>. We found no ruling on the main question.</li>
</ul>
<Prose>A model can also repeat its training pictures. <a href="https://arxiv.org/abs/2212.03860">A 2022 study</a> found copied content in pictures from Stable Diffusion. It did not test the other systems here. So search for a picture’s twin before you print it, and do not ask for a living artist’s style or a company’s character.</Prose>
<H3>Who owns the poster?</H3>
<Prose>A maker’s licence may say that the pictures are yours. That settles things between you and the maker only. In the United States, <a href="https://www.copyright.gov/newsnet/2025/1060.html">the Copyright Office said in January 2025</a> that a prompt alone does not make you the author. What you add, choose or arrange can be protected. So a competitor might be free to reuse a poster that nobody edited.</Prose>
<H3>People</H3>
<Prose>Do not make a picture of a real person without that person’s consent, and never one that shows them undressed or doing something they did not do. A harmless intention does not undo the harm. For the market this is simple: no faces of real sellers unless they agree, in writing, to that picture and that use.</Prose>
<Prose>Training data can hold people who never agreed to be there, and worse. In December 2023 researchers reported links to child abuse material in LAION-5B, a public list of web pictures that has been used to train image models. <a href="https://laion.ai/blog/relaion-5b/">Its makers released a cleaned version</a> in August 2024.</Prose>
<H3>Must you say that a picture was generated?</H3>
<Prose>In the European Union, <a href="https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act">rules that apply since 2 August 2026</a> cover two groups. Makers must mark generated pictures in a form that machines can read; systems already on the market had until 2 December 2026. People who use such systems in their work must label deepfakes: pictures that falsely look like real persons, objects, places or events. For evidently artistic or satirical works the duty is lighter: say that the content is a deepfake, in a way that does not spoil the work.</Prose>
<Prose>Marks come in two kinds. <strong>Metadata</strong>, such as C2PA, is a signed note stored in the file. A <strong>watermark</strong>, such as SynthID, is a faint pattern in the pixels themselves. Both can get lost.</Prose>
<MarksFigure />
<Prose>All three pictures end with the same answer. So a mark that is found tells you something, and a mark that is missing tells you nothing about where the picture came from. For the market’s own posters, keep the original file with its mark, and write “made with an image generator” where people can read it.</Prose>
<H3>Whose pictures does it draw?</H3>
<Prose>Ask for “a market seller”, and the system fills in everything you left out from its training data. <a href="https://arxiv.org/abs/2303.11408">A 2023 study</a> of DALL-E 2 and two Stable Diffusion versions, 1.4 and 2, found that all three under-represented marginalised groups in pictures of jobs, to different degrees. Newer systems were not in that study, so nobody can carry its result over to them. Test your own: put ten prompts that name no group in your sheet, and look at who appears and who does not.</Prose>
<FlowCheck prompt="A visitor sends you a photo “of your market” showing a fire. A checker finds no C2PA note and no watermark. Can you say that the photo is real?"><Prose>No. The mark may have been lost, or the system that made it may not add one. Look for other evidence: who took it, when, and whether other pictures show the same fire.</Prose></FlowCheck>

<H2>11. Write the decision down</H2>
<Prose>The market can now decide, one job at a time. Each decision names a requirement, a setting and a way out. None of them says that one system is best.</Prose>
<Table caption="The market’s decisions, with the invented numbers of sections 8 and 9." headings={['Job', 'What decided', 'What we do', 'When we look again']} rows={[
  ['Poster', 'Gate: paid use allowed. Words: 21 of 24 for B, 17 of 24 for A, no difference shown', 'Use either for the background. Set the words in a layout program, so that spelling no longer depends on the system', 'If the system must set the words itself. Then test more prompts: 24 did not settle it'],
  ['Lantern', 'Gate: accepts a reference photo. Not tested yet', 'Test 12 places with our own photo, first picture only', 'After that test'],
  ['400 thumbnails', 'Cost: checking takes 20 seconds, so the cheap setting costs $120 against $150', 'Cheap setting; every picture is checked', 'If checking takes more than 32 seconds'],
]} />
<Prose>The poster’s decision is worth a second look. The test did not find a winner, and the market did not need one: it changed the job so that the difference no longer matters. That is often cheaper than a bigger test.</Prose>
<Prose>Keep the prompts, the sheet, the key, the settings and the date with the decision. When a version changes, run the same test again.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>12. Practice</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>1. Which setting for the menu pictures? — core</H3>
<Prose>A café needs 200 pictures of different dishes. Setting C costs $0.01 and gives 25% usable pictures. Setting D costs $0.10 and gives 50%. One check takes 10 seconds, at $18 an hour. Which costs less per usable picture? What if a check takes 40 seconds? What do you assume?</Prose>
<details><summary>Hint</summary><Prose>First turn the seconds into dollars per picture.</Prose></details>
<details><summary>Solution</summary><Prose>10 seconds cost $0.05. C: <M>{'0.06/0.25=\\$0.24'}</M>. D: <M>{'0.15/0.50=\\$0.30'}</M>. C is cheaper. 40 seconds cost $0.20. C: <M>{'0.21/0.25=\\$0.84'}</M>. D: <M>{'0.30/0.50=\\$0.60'}</M>. D is cheaper. This assumes many different prompts, so that the average share holds for the batch, and a check that catches every bad picture. For one dish tried again and again, the sum would be too hopeful.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>2. Ties that decide — core</H3>
<Prose>On 20 prompts a judge preferred A 12 times and B 4 times, with 4 ties. Work out the Wilson interval among the decided prompts, and again with each tie as half a vote for both. What do you report?</Prose>
<details><summary>Hint</summary><Prose>The two shares are 12 of 16 and 14 of 20.</Prose></details>
<details><summary>Solution</summary><Prose>12 of 16 is 75%, with an interval from 50.5% to 89.8%. It just leaves out one half. 14 of 20 is 70%, with an interval from 48.1% to 85.5%, which includes it. So the finding depends on how ties are treated. Report both, and say which rule you fixed before the test. If you fixed none, the honest answer is that the votes lean to A and do not settle it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>3. Find the faults — core</H3>
<Prose>A report says: “We tried our 15 prompts on both systems. For P we picked the best of four pictures, since it is cheap. Q refused three prompts, so we left those out. Our designer, who uses P every day, preferred P on 9 of 12.” Name the faults, and say in which direction each one pushes.</Prose>
<details><summary>Hint</summary><Prose>Go through the six decisions of section 9.</Prose></details>
<details><summary>Solution</summary><Prose><strong>Unequal tries:</strong> helps P, if Q had only one try; the report does not say. If the job allows four tries at the price of one, compare equal money, but say so. <strong>Refusals left out:</strong> helps Q. <strong>The judge is not blind,</strong> or at least knows P’s look: probably helps P. <strong>No deciding outcome</strong> was fixed: the direction is unknown. <strong>Size:</strong> 9 of 12 has an interval from 46.8% to 91.1%, so even without the other faults no preference is shown. Versions, dates and settings are missing too.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>4. Label the evidence — core</H3>
<Prose>You collect four notes on Larch, an invented system. (a) Larch’s blog: “trained only on licensed pictures.” (b) A newspaper: “Larch has 20 billion weights, a former employee told us.” (c) Larch’s model card names the text encoder and says nothing about sampling steps. (d) Larch’s licence page asks you to sign in, and you did not. Give each a label. Which one could be argued two ways?</Prose>
<details><summary>Hint</summary><Prose>For (c) and (d), ask whether you read the page.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Maker says. Nobody else has checked it. (b) Outsider reports, with the newspaper’s name and its source: one former employee. You could argue for “not confirmed by us”, since the number rests on a person you cannot ask. That stretches the label, which this lesson keeps for a source that did not open. Either is fine if the note says where the number comes from; writing it as a plain fact is not. (c) Sampling steps: not stated in the pages we read, with the card named. Text encoder: maker says. (d) Not confirmed by us. “Larch publishes no licence” would be wrong.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>5. Whose revenue counts? — core</H3>
<Prose>A freelance designer earns $60,000 a year. A client with $40 million yearly revenue has two orders. (a) The designer makes a poster with a downloaded model and hands over the picture. (b) The designer sets up and runs the model for the client. Use question 7 of the table in section 6 for Ideogram 4.6 Dev and for Stable Diffusion 3.5 Large. What does the table settle for each order, and what not?</Prose>
<details><summary>Hint</summary><Prose>In each order, who gets a picture, and for whom does the model run?</Prose></details>
<details><summary>Solution</summary><Prose><strong>Ideogram 4.6 Dev.</strong> (a) Covered: the designer earns less than $1 million, and selling a client pictures you made is allowed. The <a href="https://ideogram.ai/legal/ideogram-4-6-non-commercial-model-agreement/">licence text</a>, sections 2(b) and 2(c), adds conditions: the client gets neither the model nor access to it, and the model does not run as a service set up for that client alone. (b) Not covered: now the client’s revenue counts too, and $40 million is above the limit. This order needs a separate licence. <strong>Stable Diffusion 3.5 Large.</strong> The table gives the limit but not whose revenue counts, so it settles neither order. Read the licence text, and ask the maker if it stays unclear.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>6. Refresh the table — deeper</H3>
<Prose>Copy <a href={files + 'facts.json'}><Id>{'facts.json'}</Id></a>. Choose one system, open its sources, and update its eight rows with today’s date. Then run <Id>{'check_facts.py'}</Id> on your copy. What changed since 24 December 2026, and which change could alter one of the market’s three decisions?</Prose>
<details><summary>Hint</summary><Prose>Start with question 8 and with the version name.</Prose></details>
<details><summary>Solution</summary><Prose>Your answer depends on the day. Good work has a new date on every row you read again and only on those, a label that matches how you read it, and “not confirmed by us” where a page did not open. A new price changes a decision only if it moves the crossing point past your checking time. A new licence can change one at once, because it is a gate. The program will still list the other systems’ rows as old, and that is correct.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>7. Plan the lantern test — deeper</H3>
<Prose>Write a one-page plan for the lantern in three places: gates, prompts, reference photo, tries, deciding outcome, failures, judge, number of prompts, and what you will do for each possible result.</Prose>
<details><summary>Hint</summary><Prose>“Looks like our lantern” is hard to judge. Break it into things that a person can count.</Prose></details>
<details><summary>Solution</summary><Prose>One good plan among several. <strong>Gates:</strong> accepts a reference photo; paid use allowed; the photo may be uploaded. <strong>Prompts:</strong> one photo and 24 places, written before the test, with the three real ones among them. <strong>Tries:</strong> one picture each, the first. <strong>Outcome:</strong> usable if the number of ribs, the pattern and the colour all match the photo; three yes-or-no questions. <strong>Failures:</strong> refusals count, in their own column. <strong>Judge:</strong> someone who has the real lantern in hand and does not know the systems. <strong>Results:</strong> if the prompts where only one system is right clearly favour it, use that one; if not, take the cheaper; if both fail on more than half, photograph the lantern and generate only the background. A plan with fewer prompts is fine if it says how large a difference it could miss.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>Further learning</H2>
<ul><li><a href="https://arxiv.org/abs/2403.03206">Esser and colleagues, Stable Diffusion 3</a>: a maker’s paper that shows what each choice changed. Read it after section 4.</li>
<li><a href="https://arxiv.org/abs/2310.11513">Ghosh, Hajishirzi and Schmidt, GenEval</a>: how an automatic check of prompts is built and compared with people. Read it after section 7.</li>
<li><a href="https://artificialanalysis.ai/image/methodology">Artificial Analysis, image method page</a>: practise the questions of section 7 on it.</li>
<li><a href="https://arxiv.org/abs/2303.11408">Luccioni and colleagues, Stable Bias</a>: how to look for bias in systems you cannot open. Read it after section 10.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>Technical references</H2>
<Prose>All read on 23 or 24 December 2026. The sources of the comparison table stand in the table itself.</Prose>
<ul><li><a href="https://arxiv.org/abs/2102.12092">Ramesh et al. (2021), Zero-Shot Text-to-Image Generation</a>: DALL-E, 1,024 picture pieces, best of 512.</li>
<li><a href="https://arxiv.org/abs/2204.06125">Ramesh et al. (2022), Hierarchical Text-Conditional Image Generation with CLIP Latents</a>: DALL-E 2 and its stated limits.</li>
<li><a href="https://www.deeplearning.ai/the-batch/openai-researchers-improved-text-to-image-prompt-following-with-generated-captions">The Batch, 1 November 2023</a>: a report on DALL-E 3’s captions.</li>
<li><a href="https://developers.openai.com/api/docs/deprecations.md">OpenAI, deprecations</a>: when models are switched off.</li>
<li><a href="https://arxiv.org/abs/2403.03206">Esser et al. (2024), Scaling Rectified Flow Transformers for High-Resolution Image Synthesis</a>: the caption comparison and the test without T5.</li>
<li><a href="https://arxiv.org/abs/2307.01952">Podell et al. (2023), SDXL</a>: the makers’ comparison with Midjourney 5.1.</li>
<li><a href="https://bfl.ai/announcements/24-08-01-bfl">Black Forest Labs, 1 August 2024</a>: the first three Flux versions and their licences.</li>
<li><a href="https://ideogram.ai/licensing">Ideogram, licensing page</a>: the terms of Ideogram 4.</li>
<li><a href="https://ideogram.ai/legal/ideogram-4-6-non-commercial-model-agreement/">Ideogram, licence of 4.6 Dev</a>: whose revenue counts.</li>
<li><a href="https://arxiv.org/abs/2310.11513">Ghosh et al. (2023), GenEval</a>: 553 prompts, 83% and 88% agreement.</li>
<li><a href="https://artificialanalysis.ai/image/methodology">Artificial Analysis, image method page</a>.</li>
<li><a href="https://arxiv.org/abs/2212.03860">Somepalli et al. (2022), Diffusion Art or Digital Forgery?</a> and <a href="https://arxiv.org/abs/2303.11408">Luccioni et al. (2023), Stable Bias</a>.</li>
<li><a href="https://help.openai.com/en/articles/8912793">OpenAI, help page on image marks</a>: how metadata and watermarks get lost.</li>
<li>Law: <a href="https://ipkitten.blogspot.com/2026/12/stability-ai-v-getty-images-sparkly.html">IPKat</a> and the <a href="https://www.lawsociety.ie/gazette/top-stories/2026/december/london-court-rejects-getty-copyright-appeal/">Law Society Gazette of Ireland</a> on Getty v Stability AI; <a href="https://storage.courtlistener.com/recap/gov.uscourts.cand.407208/gov.uscourts.cand.407208.409.0.pdf">order in Andersen v Stability AI, No. 23-cv-00201</a>; <a href="https://www.theartnewspaper.com/2026/07/09/midjourney-demands-hollywood-AI-secrets">The Art Newspaper, 9 July 2026</a>; <a href="https://www.copyright.gov/newsnet/2025/1060.html">US Copyright Office, NewsNet 1060</a>; <a href="https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act">European Commission on Article 50</a>.</li>
<li><a href="https://laion.ai/blog/relaion-5b/">LAION, Re-LAION-5B, 30 August 2024</a>.</li>
<li><a href={files + 'README.md'}>The programs</a>, and <a href={files + 'data-provenance.md'}>where the facts and the invented votes come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>Readiness and next study</H2>
<Prose>You are ready to go on if you can turn a picture job into gates and scales, place a claim about a system on the map, give it one of four labels, work out what a usable picture costs, and plan a test whose result you would accept even if your favourite loses.</Prose>
<Prose>When words are not enough to describe the picture, go to <a href={control}>Controllable Generation</a>. To repair one spot, go to <a href={editing}>Image &amp; Video Editing</a>. <a href={metrics}>Evaluation Metrics</a> goes deeper into scores, <a href={alignment}>Diffusion Alignment</a> into training a model on people’s votes, and <a href={cfg}>Classifier-free Guidance</a> into the setting that many downloadable systems let you turn.</Prose></section>
</div> };
