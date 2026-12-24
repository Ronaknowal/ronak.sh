import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ChooseWriteFigure, CountFigure, CurveFigure, LinksFigure, LongPlansFigure, NameCheckFigure, PointerFigure, PracticeFigure, ReadersFigure, SettledTable, VoteFigure } from '../../components/lesson-labs/text-summarization-reading-flow/TsFigures.jsx';
import { RepeatLab, ScoreLab, VoteLab } from '../../components/lesson-labs/text-summarization-reading-flow/TsLabs.jsx';
import { Table } from '../../components/lesson-labs/text-summarization-reading-flow/TsShared.jsx';
import { notice, secondNotice, stopWords } from '../text-summarization-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/text-summarization/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

const prompt = `You are writing for drivers who use the Tarn Island ferry.
Summarize the notice below in at most two sentences and 35 words.
Say when the ferry stops, for how long, and whether cars can still cross.
Use only facts from the notice. If something a driver needs is not in
the notice, write that it is not stated. Do not guess.
Then list every claim in your summary with the number of the sentence
that supports it.

Notice:
${notice.map((line, i) => `[${i + 1}] ${line}`).join('\n')}`;

export const sections = [
  ["1-one-notice-two-readers", "1. One notice, two readers"],
  ["2-choose-sentences-or-write-new-ones", "2. Choose sentences, or write new ones"],
  ["3-the-first-sentences-are-hard-to-beat", "3. The first sentences are hard to beat"],
  ["4-let-the-sentences-vote", "4. Let the sentences vote"],
  ["5-do-not-say-it-twice", "5. Do not say it twice"],
  ["6-count-shared-words-rouge", "6. Count shared words: ROUGE"],
  ["7-write-the-summary-word-by-word", "7. Write the summary word by word"],
  ["8-practise-on-text-without-summaries", "8. Practise on text without summaries"],
  ["9-check-every-claim-against-the-source", "9. Check every claim against the source"],
  ["10-when-the-document-is-too-long", "10. When the document is too long"],
  ["11-put-it-to-work", "11. Put it to work"],
  ["12-practice", "12. Practice"],
  ["further-learning", "Further learning"],
  ["technical-references", "Technical references"],
  ["readiness-and-next-study", "Readiness and next study"],
];

export default { title: 'Text Summarization (Extractive & Abstractive)', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="tsum-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Precision, recall and F1, as in Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE). Section 7 also uses an encoder, a decoder and attention, as in Sequence-to-Sequence & Encoder-Decoder and Attention Mechanism (Bahdanau, Luong).">Shorten one notice for two different readers, first by choosing its sentences and then by writing new ones. Score the results by hand, find out what the score cannot see, and check every claim against the source.</LessonIntro>

<Prose>An island’s only car ferry needs repairs, and the council has put out a notice. A driver wants to know in ten seconds whether the car can cross next week. A patient wants to know how to get to the hospital. Both need a summary of the same six sentences, and the two summaries are not the same.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 9 and 11. Section 10 is for documents that are too long for a model to read at once.</Prose>

<H2>{"1. One notice, two readers"}</H2>
<Prose>Here is the notice. The island, the boats and all other texts in this lesson are invented.</Prose>
<ol className="tsum-notice">{notice.map((line, i) => <li key={line}><b>{`S${i + 1}`}</b><span>{line}</span></li>)}</ol>
<Prose>What must a summary keep? That depends on who will read it.</Prose>
<ReadersFigure />
<Prose>The driver needs S1, the ferry stops for nine days, and S4, the small boat takes no cars. The patient needs S1 and S5, the free seats. Neither needs S6, which is background. A summary with S1 and S5 is fine for the patient and useless for the driver, who may turn up with a car.</Prose>
<Prose>So before choosing any method, write down three things: <strong>who reads it</strong>, <strong>how long it may be</strong>, and <strong>which facts it must keep</strong>. For the driver: two sentences, and it must say when the ferry stops, for how long, and that cars cannot cross.</Prose>
<Prose>A summary made for a stated reader or question is called <strong>query-focused</strong>. One made for nobody in particular is <strong>generic</strong>. There is one more choice. An <strong>informative</strong> summary replaces the text: the driver need not open the notice. An <strong>indicative</strong> summary only says what the text is about, such as “Council notice on ferry repairs”, so that a reader can decide whether to open it.</Prose>
<Prose>We know what to keep. Where do the words of the summary come from?</Prose>

<H2>{"2. Choose sentences, or write new ones"}</H2>
<ChooseWriteFigure />
<Prose>An <strong>extractive</strong> summary chooses sentences and copies them as they stand. (An extractive <em>answer</em>, as in <a href={topic('question-answering-reading-comprehension')}>Question Answering</a>, is only a piece of a sentence.) An <strong>abstractive</strong> summary writes new ones. The written one above needs 10 words where the copied one needs 26, and it says directly what the driver has to work out from “but no cars”.</Prose>
<Prose>Each way has its own risks:</Prose>
<ul><li><strong>Choosing</strong> cannot invent a sentence, but it can mislead. “It will run again soon” means nothing once the sentence that said what “it” is has been left out. A sentence that begins with “However” loses what it argues against. And a long sentence comes along whole, though only half of it matters.</li>
<li><strong>Writing</strong> can be shorter and smoother, and it can join facts from distant sentences. It can also state things that the source never said. A fluent wrong sentence looks just like a right one.</li></ul>
<Prose>Between the two lies <strong>sentence compression</strong>: choose sentences, then delete words inside them. We start with choosing, because it is easy to inspect. What is the least work that could do?</Prose>

<H2>{"3. The first sentences are hard to beat"}</H2>
<Prose>Take the first two sentences and stop. This is the <strong>lead baseline</strong>. It needs no model, and on news it is embarrassingly good, because reporters put the main facts first so that a reader can stop anywhere.</Prose>
<Prose>We can see this in real texts without having any summaries. A title is a very short summary. So count how many words in each tenth of a text also stand in its title. Common words such as “the”, and words of one or two letters, never count as a match.</Prose>
<CurveFigure />
<Prose>In the news items, about 20 of every 100 words in the first tenth are title words. In the last tenth it is about 6. The dashed line repeats the count with the title of some other text, to show how many matches come from chance: almost none.</Prose>
<Prose>Two cautions about reading this drawing. The news items are only openings of articles, 32 words on average, so the upper picture shows a lead inside the lead. And the two heights cannot be compared, since the forum posts are much longer. Only the shape within one picture counts. We expected the forum posts to be flat, and they are not: people who write to strangers also say early what they want.</Prose>
<Prose>When does the lead fail? When the important part comes last. Take these minutes:</Prose>
<Prose><em>The Wexcombe allotment committee met on 4 June in the library. Eleven members came, and the minutes of the May meeting were approved. The treasurer reported a balance of 640 pounds. Members discussed the leaking tank beside the north gate for half an hour. Two plumbers have looked at the tank, and both say it cannot be repaired. The committee voted to close the north tap from Saturday and buy a new tank for 380 pounds.</em></Prose>
<Prose>The first two sentences say who met and where. The decision is in the last one. Meeting notes, scientific papers, stories and support chats often behave like this. It also happens when the summary must be a single new sentence: in the XSum collection of BBC articles, each article is paired with a one-sentence introduction that was removed from it, and the first remaining sentence is a poor match for it.</Prose>
<Prose>The rule to take along is to <strong>always run the lead baseline</strong>. A shared evaluation of news summarization in the early 2000s dropped its task of summarizing single articles after two years, because no system had beaten the opening of the article when people judged the results. If your system does not beat the lead, it has shown nothing yet.</Prose>
<Prose>How can we find important sentences without trusting their place?</Prose>

<H2>{"4. Let the sentences vote"}</H2>
<Prose>Here is an idea: a sentence matters if it shares words with many others, because then it touches what the whole text is about. Being well connected in this sense is called <strong>centrality</strong>.</Prose>
<Prose>First drop common words that link everything to everything. This small list of <strong>stop words</strong> was written by hand for the notice: {stopWords.join(', ')}. The remaining ones are <strong>content words</strong>. Now join two sentences if they share a content word, and let the number of shared words be the weight of the link.</Prose>
<LinksFigure />
<Prose>S2 and S3 share three words: cracked, mount and ferry. S4 has only one link, to S5, through “smaller” and “boat”. Write <M>{"w_{ij}"}</M> for the weight between S<M>{"i"}</M> and S<M>{"j"}</M>.</Prose>
<Prose>We could simply add up the link weights of each sentence. But a link to an important sentence should count for more than a link to an unimportant one. That sounds circular: importance depends on importance. The way out is to start with a guess and repeat.</Prose>
<Prose>Give every sentence 1 point. In each round, every sentence hands out its points along its links, in proportion to their weights. The new score is what a sentence receives.</Prose>
<VoteFigure />
<Prose>S1 receives from four sentences. S2 has links of total weight 6, and 2 of that goes to S1, so S1 gets a third of S2’s point. S3 sends a fifth, S5 a quarter, S6 two fifths. Together that is 1.183.</Prose>
<Prose>The last step uses the <strong>damping</strong> <M>{"d"}</M>, usually 0.85. Only that part of the points travels along the links. The rest, <M>{"1-d"}</M>, is given to every sentence alike. With <M>{"r_i"}</M> for the score of S<M>{"i"}</M>:</Prose>
<Equation>{"r_i \\leftarrow (1-d) + d\\sum_{j}\\frac{w_{ij}}{\\sum_k w_{jk}}\\,r_j"}</Equation>
<Prose>For S1 the first round gives <M>{"0.15+0.85\\cdot 1.183=1.156"}</M>. In the second round, S2, S3, S5 and S6 hold 1.113, 0.887, 1.312 and 0.958 points, so</Prose>
<Equation>{"\\begin{aligned} r_1 &= 0.15+0.85\\left(\\tfrac{2\\cdot 1.113}{6}+\\tfrac{0.887}{5}+\\tfrac{1.312}{4}+\\tfrac{2\\cdot 0.958}{5}\\right)\\\\ &= 1.220. \\end{aligned}"}</Equation>
<Prose>Repeat until nothing moves. This is <strong>PageRank</strong>, which was made for ranking web pages by their links. Applied to sentences it is called <strong>TextRank</strong>.</Prose>
<Prose>There is a picture that explains the damping. A reader jumps from sentence to sentence along the links, choosing thick links more often. With probability <M>{"1-d"}</M> they lose interest and open a sentence at random. The score is proportional to how often this reader visits a sentence in the long run. (Our scores add up to 6, the number of sentences; divide by 6 to get shares of the visits.) <a href={topic('stochastic-processes-markov-chains-brownian-motion-poisson', '#3-separate-equilibrium-from-convergence')}>Stochastic Processes, section 3</a>, studies such long-run shares.</Prose>
<Prose>One choice is still open: how to weigh a link. A long sentence has more words to share, so it collects links whatever it says. Two corrections are common. Let <M>{"n_i"}</M> be the number of content words in S<M>{"i"}</M>. The <strong>log length</strong> correction, used in the first TextRank paper, divides the number of shared words by <M>{"\\ln n_i+\\ln n_j"}</M>. The <strong>cosine</strong> divides it by <M>{"\\sqrt{n_i n_j}"}</M>, which grows faster and so costs long sentences more. It is 0 with nothing shared and 1 for equal sets.</Prose>
<Prose>S1 has 10 content words. It shares two with S2, which has 9, and two with S6, which has only 4. Plain counts treat the two links alike. The log correction gives 0.444 and 0.542, the cosine 0.211 and 0.316. Both favour the short S6.</Prose>
<Prose><strong>Which sentences rise, and does the start matter?</strong> Raise the number of rounds, then put all points on S4 at the start and do it again.</Prose>
<VoteLab />
<Prose>After one round S5 leads. Once the scores have settled it is fifth. So stopping early gives a different answer. But the start leaves no trace: with <M>{"d"}</M> below 1, every round shrinks the difference between two sets of scores to at most <M>{"d"}</M> times what it was, so all starts end at the same place. With <M>{"d=0"}</M> nobody votes, and all sentences are equal.</Prose>
<SettledTable />
<Prose>Now compare the two number columns. The plain sum of the links gives nearly the same order. That is no accident. On this graph, voting without damping settles at exactly those sums, up to scale, because its links work in both directions. The extra rounds mostly break ties. Voting earns more when links point one way, as on the web. The sum is worth running beside TextRank, just as the lead is.</Prose>
<Prose>Look at what the scores mean, too. S6, plain background, is third, because it says “ferry” and “island”. S4, which the driver needs most, is last. <strong>Central is not the same as needed.</strong> The scores know nothing about the reader. Changing how links are weighed moves the top as well: with the cosine, S6 comes first.</Prose>
<Prose>In the paper that introduced TextRank, the method scored 0.4708 on 567 news articles, on a measure that section 6 explains, and the lead baseline 0.4599. A real gain, and a small one.</Prose>

<H2>{"5. Do not say it twice"}</H2>
<Prose>Suppose a second notice arrives about the same event: <em>“{secondNotice}”</em> Add it as S7 and vote again. S7 scores 1.684 and S1 scores 1.487, far ahead of the rest. The two best sentences say the same thing. They even push each other up, because they share so many words.</Prose>
<Prose>The repair is to choose one sentence at a time and charge for repeating. For every sentence <M>{"i"}</M> not chosen yet, compute</Prose>
<Equation>{"\\lambda\\,\\text{importance}(i) - (1-\\lambda)\\max_{j\\ \\text{chosen}}\\text{closeness}(i,j)"}</Equation>
<Prose>and take the best. This is <strong>maximal marginal relevance</strong>, or MMR: what matters is what a sentence <em>adds</em>. The number <M>{"\\lambda"}</M> between 0 and 1 says how much importance counts against repeating. Here importance is the TextRank score divided by the highest one. Closeness is the cosine from section 4. S1 and S7 reach 0.80.</Prose>
<Prose><strong>How much should repeating cost?</strong> Lower <M>{"\\lambda"}</M> until S1 is no longer chosen.</Prose>
<RepeatLab />
<Prose>With <M>{"\\lambda"}</M> from 0.65 up, S7 is followed by S1. At 0.6 the cost of repeating is large enough, and S5 takes its place. At 0.3 it is S4. There is no best value in general. Set it on texts where you know which summary you want.</Prose>
<Prose>In its first form, MMR measured importance as closeness to a <em>question</em>. That brings the reader of section 1 back in. Replace importance by closeness to “Can I take my car?”, and S4 gets a chance that voting never gave it. That needs a closeness that knows that “car” and “cars” belong together, such as the sentence vectors in <a href={topic('sentence-transformers-dense-retrieval-e5-gte-bge', '#2-from-sentence-pairs-to-a-sentence-encoder')}>Sentence Transformers & Dense Retrieval</a> or <a href={topic('embedding-models-vector-databases')}>Embedding Models & Vector Databases</a>.</Prose>
<Prose>Both steps fit in one short program.</Prose>
<Program file="textrank_mmr.py" />
<Output file="textrank_mmr.py output">{`shared content words
 [[0 2 1 0 1 2]
 [2 0 3 0 0 1]
 [1 3 0 0 0 1]
 [0 0 0 0 2 0]
 [1 0 0 2 0 1]
 [2 1 1 0 1 0]]
sum of each row   [6 6 5 2 4 5]
round 1           [1.156 1.113 0.887 0.575 1.312 0.958]
round 2           [1.220 1.092 0.950 0.707 0.965 1.065]
round 3           [1.188 1.161 0.968 0.560 1.105 1.017]
settled, 21 rounds [1.219 1.185 1.003 0.568 0.982 1.043]  total 6.0
start 9 0 0 0 0 0 [1.219 1.185 1.003 0.568 0.982 1.043]  largest gap to a direct solve 5e-10
weights count   [1.219 1.185 1.003 0.568 0.982 1.043] S1 S2 S6 S3 S5 S4
weights log     [1.179 1.144 0.992 0.563 0.973 1.149] S1 S6 S2 S3 S5 S4
weights cosine  [1.137 1.103 0.981 0.559 0.963 1.257] S6 S1 S2 S3 S5 S4
damping 0.00    [1.000 1.000 1.000 1.000 1.000 1.000] all equal
damping 0.50    [1.111 1.074 0.962 0.769 1.078 1.006] S1 S5 S2 S6 S3 S4
damping 0.85    [1.219 1.185 1.003 0.568 0.982 1.043] S1 S2 S6 S3 S5 S4

with the second notice as S7 [1.487 0.896 0.896 0.417 0.786 0.834 1.684] S7 S1 S2 S3 S6 S5 S4
cosine of S1 and S7: 0.80
lambda 1.0: S7 S1 S2
lambda 0.7: S7 S1 S2
lambda 0.6: S7 S5 S2
lambda 0.4: S7 S5 S2
lambda 0.3: S7 S4 S2`}</Output>
<Prose>The function <Id>vote</Id> has one special case. A sentence with no links gets <M>{"1-d"}</M> and passes nothing on, so the scores then add up to less than the number of sentences. The order is still usable. The texts and the stop words are in <a href={files + 'notice.py'}><FileName name="notice.py" /></a>.</Prose>
<Prose>A sentence chooser can also be trained. BERTSum reads the whole article with a pretrained encoder, gives each sentence a score, and skips a sentence that shares three words in a row with one already chosen. That is a blunt form of the same charge for repeating.</Prose>
<Prose>By now we have several summaries of one notice. Which is better?</Prose>

<H2>{"6. Count shared words: ROUGE"}</H2>
<Prose>Asking people is the best way, and it is slow. The common shortcut is to let a person write one good summary, the <strong>reference</strong>, and count how many of its words the system’s summary shares. This is <strong>ROUGE</strong>. Three versions are in daily use. Try them on a small pair.</Prose>
<CountFigure />
<Prose>The summary is “No cars: the small boat will carry passengers.” The reference is “The boat will carry no cars.” Capitals and punctuation are ignored.</Prose>
<ul><li><strong>ROUGE-1</strong> counts single words. All 6 reference words are found, so recall is <M>{"6/6=1"}</M>. The summary has 8 words, so precision is <M>{"6/8=0.75"}</M>.</li>
<li><strong>ROUGE-2</strong> counts pairs of neighbouring words. Three pairs match: “no cars”, “boat will” and “will carry”. Recall is <M>{"3/5"}</M>, precision <M>{"3/7"}</M>.</li>
<li><strong>ROUGE-L</strong> looks for the longest list of words that stands in both texts in the same order, with gaps allowed. Here it is “the boat will carry”: recall <M>{"4/6"}</M>, precision <M>{"4/8"}</M>. We read each text as one list of words, across the full stops.</li></ul>
<Prose>Recall asks how much of the reference was covered, precision how much of the summary was useful. The first ROUGE paper reported recall. Today F1 is usual, <M>{"2PR/(P+R)"}</M>, because recall alone rewards long summaries. The three F1 values here are 0.857, 0.500 and 0.571.</Prose>
<Prose>One detail stops a cheap trick. A summary that says “the the the” must not match three times if the reference has “the” once. Each word counts at most as often as it stands in the reference. This is a <strong>clipped</strong> count. BLEU in <a href={topic('machine-translation-cross-lingual-transfer', '#5-count-the-shared-pieces-bleu-and-chrf')}>Machine Translation</a> clips in the same way.</Prose>
<FlowCheck prompt="The reference has 6 words. A summary reads “boat boat boat”. What are its ROUGE-1 precision and recall?">The reference has “boat” once, so one match counts. Precision is 1/3 and recall is 1/6.</FlowCheck>
<Program file="rouge_from_scratch.py" />
<Output file="rouge_from_scratch.py output">{`precision/recall/F1       ROUGE-1             ROUGE-2             ROUGE-L
worked example            0.750/1.000/0.857   0.429/0.600/0.500   0.500/0.667/0.571
S1 + S2, the lead         0.367/0.579/0.449   0.241/0.389/0.298   0.333/0.526/0.408
S1 + S4                   0.692/0.947/0.800   0.560/0.778/0.651   0.692/0.947/0.800
one word wrong            0.944/0.895/0.919   0.882/0.833/0.857   0.944/0.895/0.919
boat and ferry swapped    0.947/0.947/0.947   0.778/0.778/0.778   0.684/0.684/0.684
true, other words         0.304/0.368/0.333   0.045/0.056/0.050   0.217/0.263/0.238
best pair of the notice by ROUGE-1 F1: S1 + S4 0.800
ROUGE-L sentence by sentence, F1: lead 0.449, boat and ferry swapped 0.947

the minutes
first two sentences       0.217/0.208/0.213   0.000/0.000/0.000   0.217/0.208/0.213
last two sentences        0.625/0.833/0.714   0.516/0.696/0.593   0.500/0.667/0.571`}</Output>
<Prose>For the driver, a good reference is “The Tarn Island ferry stops on Monday for nine days. A smaller boat will carry passengers but no cars.” Copying S1 and S4 scores 0.800 on ROUGE-1. The lead scores 0.449. On the minutes, the last two sentences beat the first two on every version.</Prose>
<Prose>The program also tries all 15 pairs of sentences and reports the best one. This is called the <strong>oracle extract</strong>: the best that choosing sentences could reach, found by looking at the reference. It tells you how much room there is. If the lead is already near the oracle, a cleverer chooser has little left to win.</Prose>
<H3>{"What the count cannot see"}</H3>
<Prose>Look at the other three lines of the output. <strong>Can a false summary outscore a true one?</strong> The lab starts with one false word. Compare it with “true, in other words”, then edit the text.</Prose>
<ScoreLab />
<Prose>“Passengers <em>and</em> cars” would send the driver to the harbour for nothing, and it scores 0.919. Swapping the two boats scores 0.947. A true summary in other words scores 0.333. This is a constructed example that shows it can happen. All three were written to make the point, so they say nothing about how often it happens.</Prose>
<Prose>The reason is simple. ROUGE compares the summary with the <em>reference</em>, word by word. It never looks at the source, and it cannot tell a small word that turns the meaning from one that does not.</Prose>
<Prose>How blind is it to word order? We tested that on 1,381 short news items with their headlines as references. The first 12 words of an item score 23.1 on ROUGE-1. (Papers multiply F1 by 100.) The same 12 words in random order score 23.1 as well, exactly the same, since ROUGE-1 has no notion of order. ROUGE-2 falls from 6.3 to 0.9.</Prose>
<Prose>There is a last trap: ROUGE depends on its settings. Are word endings cut off, so that “open” matches “opens”? Are numbers and punctuation counted? Is it recall or F1? How are several references joined? A study of 2,834 papers that report ROUGE found that 20 percent gave enough detail to repeat the number. So do not compare scores from two papers unless the settings match. State yours. Ours are small letters, no cutting of endings, no words removed, F1, and ROUGE-L over the whole text as one list.</Prose>
<Prose>That last setting has a rival. The first ROUGE paper also describes ROUGE-L for whole summaries: it compares sentence with sentence and joins the matches. The rouge-score package, a common Python tool for ROUGE, calls it <Id>rougeLsum</Id>. The summary with the boats swapped then gets 0.947 instead of 0.684, and the lead 0.449 instead of 0.408. The texts are the same; only the setting changed.</Prose>
<Prose>Use ROUGE to notice changes in one system on one test set, beside the lead. Do not use it to decide whether a summary is true. Two other ways of judging, by the similarity of word vectors and by a language model, are the subject of <a href={topic('reference-free-vs-reference-based-evaluation')}>Reference-Free vs Reference-Based Evaluation</a> (planned).</Prose>
<Prose>One thing in that lab deserves a second look. The only summary in other words was written by a person. Who else can write one?</Prose>

<H2>{"7. Write the summary word by word"}</H2>
<Prose>Take an <a href={topic('sequence-to-sequence-encoder-decoder')}>encoder-decoder</a>. The encoder reads the notice. The decoder writes the summary one word at a time, and at every step attention tells it where in the notice to look. Train it on many pairs of a text and its summary. This works for translation, and it nearly works here. Two things go wrong.</Prose>
<H3>{"A word the model does not know"}</H3>
<Prose>The decoder picks its next word from a fixed list, the <strong>vocabulary</strong>. “Skerrawick” is not in any such list. The model can look straight at the word in S4 and still be unable to write it.</Prose>
<Prose>Is that rare? Take a vocabulary of the most frequent words in 18,410 short news items and look at 1,381 other headlines:</Prose>
<Table caption="Headlines that need a word the vocabulary lacks" headings={['Words in the vocabulary', 'Headlines with a missing word', 'All headlines where such a word stands in the news text']} rows={[['4,000', '75.4%', '46.1%'], ['8,000', '51.9%', '28.1%'], ['20,000', '26.3%', '11.7%']]} />
<Prose>Even with 20,000 words, one headline in four needs a word that is not on the list. Think of the name of a person or a small town: rare in general, and exactly what the headline is about. The last column says how often such a word stands in the text and could simply be copied. It counts among all headlines. Among only those with a missing word, the shares are 61, 54 and 44 percent. (Numbers and joined forms such as “nine-day” count as words here.) But copying alone will not do either. Only 53 percent of all headline words stand in the text. A writer needs both routes.</Prose>
<Prose>These counts come from AG News, a collection from around 2004. The items were cut into headline and text at the name of the news agency, and items with the same headline or the same first 12 words were used once. Of the 1,381 test items, 58 still have a near copy among the others; without them the figures move by less than one point. <a href={files + 'news_counts.py'}><FileName name="news_counts.py" /></a> does the counting, with <a href={files + 'news_pairs.py'}><FileName name="news_pairs.py" /></a>. The licence of the texts is unknown, so none is shown here.</Prose>
<H3>{"Give the decoder a second route: the pointer"}</H3>
<Prose>A <strong>pointer</strong> lets the model take a word straight from the source, using attention as the choice. A small gate decides how much to trust each route. <M>{"p_{\\text{gen}}"}</M> is the probability of using the vocabulary route. The probability of a word <M>{"w"}</M> is then</Prose>
<Equation>{"P(w)=p_{\\text{gen}}\\,P_{\\text{vocab}}(w)+(1-p_{\\text{gen}})\\sum_{j:\\,x_j=w}\\alpha_j"}</Equation>
<Prose>where <M>{"P_{\\text{vocab}}(w)"}</M> is the chance that the vocabulary route gives to <M>{"w"}</M>, 0 for a word that is not on its list, <M>{"x_j"}</M> is the word at place <M>{"j"}</M> of the source and <M>{"\\alpha_j"}</M> the share of attention on it. If a word stands in the source twice, both shares count.</Prose>
<Prose>Follow one step. The decoder has written “A smaller boat, the” and must choose the next word. All numbers here are set by hand.</Prose>
<PointerFigure />
<Prose>The gate says 0.3 for the vocabulary. The vocabulary gives “the” 0.40, “called” 0.25, “boat” 0.15, and “skerrawick” nothing, because it does not know the word. Attention puts 0.68 on “skerrawick” in S4, 0.12 on “boat” and 0.05 on “the”. So</Prose>
<Equation>{"\\begin{aligned} P(\\text{skerrawick}) &= 0.3\\cdot 0 + 0.7\\cdot 0.68 = 0.476\\\\ P(\\text{boat}) &= 0.3\\cdot 0.15 + 0.7\\cdot 0.12 = 0.129 \\end{aligned}"}</Equation>
<Prose>The unknown word wins, although one route could never have produced it. Modern models reach the same end in another way: they build words from smaller pieces, so nothing is truly unknown to them, as <a href={topic('byte-pair-encoding-bpe-wordpiece-sentencepiece-unigram')}>Byte-Pair Encoding</a> explains. Attention still does the copying inside them, without a separate gate.</Prose>
<H3>{"Saying the same thing again"}</H3>
<Prose>The second fault: such decoders repeat themselves. Attention goes back to the same place, and the same words come out again. <strong>Coverage</strong> keeps a running total for each source place, <M>{"u_j"}</M>, of all attention it has received so far. In training, the model pays for reading again what it has already read:</Prose>
<Equation>{"\\text{overlap penalty}=\\sum_j \\min(\\alpha_j,\\,u_j)"}</Equation>
<Prose>To keep the sums short, start counting at the step above, as if nothing had been read before it. After that step “skerrawick” has a total of 0.68. Suppose the next step puts 0.60 on it again, 0.30 on “will” and 0.10 on “carry”, whose totals are 0.03 and 0.02. The penalty is <M>{"0.60+0.03+0.02=0.65"}</M>. If the model moves on, with 0.05 on “skerrawick”, 0.75 on “will” and 0.20 on “carry”, it pays <M>{"0.05+0.03+0.02=0.10"}</M>. A weight <M>{"\\kappa"}</M> says how much this counts beside the usual loss. <a href={files + 'pointer_step.py'}><FileName name="pointer_step.py" /></a> repeats both sums. <a href={topic('attention-mechanism-bahdanau-luong', '#8-deeper-branches-other-reads-and-other-tasks')}>Attention Mechanism, section 8</a>, looks at the same two ideas from the side of attention.</Prose>
<Prose>Coverage discourages repeating; it does not forbid it. A ban while writing, such as “never write the same three words twice”, does forbid it, as described in <a href={topic('decoding-strategies-greedy-beam-top-k-top-p-temperature')}>Decoding Strategies</a>.</Prose>
<H3>{"What it bought"}</H3>
<Prose>We did not train such a model, because a small one would only show its own weakness. See, Liu and Manning did, in 2017, on 287,226 pairs from CNN and the Daily Mail, whose reference summaries are the bullet points printed with each article:</Prose>
<Table caption="Published ROUGE F1 × 100 on CNN/Daily Mail (See, Liu and Manning, 2017)" headings={['System', 'ROUGE-\u20601', 'ROUGE-\u20602', 'ROUGE-\u2060L']} rows={[['attention only', '31.33', '11.81', '28.83'], ['with pointer', '36.44', '15.66', '33.42'], ['with pointer and coverage', '39.53', '17.28', '36.38'], ['first three sentences', '40.34', '17.70', '36.57']]} />
<Prose>Each part helps a lot. And the last line wins. A whole trained system stayed just below taking the first three sentences. The authors say so openly, and name two reasons: news puts its facts first, and ROUGE rewards copied words. This is why the lead belongs in every table.</Prose>
<Prose>How could a model learn to write, when even hundreds of thousands of pairs mostly teach it to copy?</Prose>

<H2>{"8. Practise on text without summaries"}</H2>
<Prose>Summaries are scarce. Plain text is not. So give the model a task that needs no summaries but trains the same skill: read a text, then write one. This is <strong>pretraining</strong>. The summary pairs come afterwards, for <strong>fine-tuning</strong>.</Prose>
<PracticeFigure />
<ul><li><strong>BART</strong> (2019) reads damaged text and writes it out whole. Stretches of words are replaced by a single gap, and sentences are shuffled. The gap does not say how many words are missing, so the model has to work out what belongs there.</li>
<li><strong>PEGASUS</strong> (2019) comes closer to summarizing. It removes the sentences that share the most words with the rest of the document, measured with ROUGE-1, and asks for exactly those. Such a sentence is a kind of ready-made summary. After this, on six of the data sets tried, 1,000 examples were enough to pass earlier best results.</li></ul>
<Prose>The effect is clearest where the lead is weak. On XSum, with its one-sentence summaries in new words, BART’s paper reports 45.14 for BART on ROUGE-1 and 16.30 for the lead. On CNN/Daily Mail it reports 44.16 and 40.42. Same model, same measure: whether the lead is a strong opponent depends on the texts.</Prose>
<Prose>In code, the short route is a trained model and its <Id>generate</Id> function. This program was <strong>not run</strong> for the lesson, because the weights were not on the machine. In Transformers 5 the older one-line <Id>summarization</Id> pipeline is gone, so load the model class as shown. The checkpoint was trained on news with bullet points. Expect that style, whatever you give it.</Prose>
<Program file="library_route.py" />
<H3>{"A general model without training for the task"}</H3>
<Prose>A plain language model only continues text. In 2019 the authors of GPT-2 noticed that it can be steered: put “TL;DR:” after an article, and what follows looks like a summary. Here is what the smallest GPT-2 (2019, never trained to follow instructions) writes after our notice:</Prose>
<Program file="gpt2_tldr.py" />
<Output file="gpt2_tldr.py output">{`most likely token each time:
  The Tarn Island ferry will stop running on Monday for nine days of engine repairs. Engineers found a cracked engine mount on the ferry during a safety check on Thursday. The cracked mount must be replaced before the ferry can run again

sampled from the best two, seed 0:
  The Tarn island ferry is running on Monday. The Tarn Island ferry is running on Monday.

Read or Share this story: http://usat.ly/1eQXQ4w

sampled from the best two, seed 1:
  Tarn Island is running on a broken ferry. The Tarn Island ferry will stop running on Monday for nine days of engine repairs.
The Tarn Island ferry will stop running on Monday for nine days of engine repairs.

sampled from the best two, seed 2:
  The Tarn Island Ferry is a ferry that will run on Monday. It is not expected to run again until the next day.
Posted by: Ace at 11:00 PM
This is a rush transcript. Copy may`}</Output>
<Prose>When it always takes the most likely word, it copies S1, S2 and the start of S3: the lead baseline, at the price of a neural network. When it may also take the second most likely, it says that the ferry <em>is</em> running on Monday, the opposite of the notice, and then drifts into scraps of web pages. In GPT-2’s own paper this trick scored 29.34 on ROUGE-1, and three random sentences of the article 28.78.</Prose>
<Prose>What changed this was <strong>instruction tuning</strong>: further training on requests and good answers. A study from January 2023 compared ten models of that time on news and found that this training, not the size of the model, was what made summaries without examples work. The best were judged about as good as those of freelance writers. It is about GPT-3 and its relatives, and only about news.</Prose>
<H3>{"What a current assistant should be given"}</H3>
<Prose>An assistant that follows instructions can take everything from section 1 directly. Here is a complete request for the driver:</Prose>
<CodeBlock kind="text" language="text" filename="request for the driver">{prompt}</CodeBlock>
<Prose>Each line has a job. The reader and the length replace guesses about what you want. The must-keep facts turn “did it leave something out?” into a question you can answer. “Not stated” gives the model something honest to write. The sentence numbers let you check each claim in seconds. But a number is itself only a claim. Look it up.</Prose>
<Prose>We ran no such model for this lesson, so we show no output and make no claim about how well any product does. You will try it yourself in section 9. What do studies say, as of December 2026?</Prose>
<ul><li>A study at the EMNLP conference in 2026 took 1,820 texts and had people rate six summaries of each, one written by a person and five by models of 2026, among them GPT-5.4, Claude Opus 4.6 and Gemini 3.1 Pro. On a scale of 1 to 5, the human summaries were ahead by 0.17 to 0.51 on informativeness and faithfulness. On how smoothly the text reads, GPT and Claude were ahead.</li>
<li>FaithBench (2025) collected 750 summaries by ten models available in 2024, chosen because automatic checkers disagreed about them. Experts marked the errors. On these hard cases the best checker reached 62 percent balanced accuracy, where guessing gives 50. Because the cases were picked to be hard, this is not the share of errors in everyday summaries.</li></ul>
<Prose>The makers of the large commercial assistants do not publish how a summary comes about inside them. What is known from outside is this: the text is fluent, and it is sometimes wrong. How do you find out when?</Prose>

<H2>{"9. Check every claim against the source"}</H2>
<Prose>A summary is <strong>faithful</strong> if every claim in it is supported by the source. A claim can fail in two ways:</Prose>
<ul><li>It <strong>contradicts</strong> the source: “The ferry is running on Monday.”</li>
<li>It is <strong>unsupported</strong>, which means the source does not say it: “The council will pay residents for the delay.” It may even be true. You cannot know that from the notice.</li></ul>
<Prose>Faithful is not the same as true. If the notice has the wrong date, a faithful summary repeats it. Checking the source itself is another job.</Prose>
<Prose>How common are such errors? In a 2020 study on XSum, people found unsupported or contradicting content in 73 percent of the summaries of the best model. They found it in 77 percent of the <em>human</em> references too, because the BBC introductions often contain facts that the article body lacks. A model trained on such pairs is taught to add things. Look at your training pairs before you blame the model.</Prose>
<H3>{"Check claim by claim"}</H3>
<Prose>Split the summary into single claims, and find the sentence that supports each one. For “The ferry stops on Monday for nine days, and the Skerrawick will carry cars”:</Prose>
<Table caption="A claim table" headings={['Claim', 'Sentence', 'Verdict']} rows={[['The ferry stops on Monday.', 'S1', 'supported'], ['It stops for nine days.', 'S1', 'supported'], ['The Skerrawick will carry cars.', 'S4', 'contradicts: “no cars”']]} />
<Prose>Then read the other way, from the must-keep facts to the summary, to find what is <em>missing</em>. The claim table alone would pass a summary that leaves out the cars.</Prose>
<Prose><strong>Now try it.</strong> Give the request from section 8 to any assistant that you already use, and fill in this table for its answer. If all is well, ask for a harder one: one sentence for both readers. Do not paste private documents into a service that is not cleared for them.</Prose>
<H3>{"What a program can check"}</H3>
<Prose>The cheapest check asks whether every name and number in the summary also stands in the source.</Prose>
<NameCheckFigure />
<Prose>It finds a wrong day at once. It cannot find the wrong boat, because both words are in the notice, in different sentences. A second cheap check turns the claim and each source sentence into vectors and takes the highest cosine. To see what each of them does, we wrote 36 claims about two short texts, 12 supported and 24 not, and ran both. The first text is the notice. The second is this report:</Prose>
<Prose><em>Councillors in Pellworth voted 7 to 4 on Tuesday to build a tidal swimming pool beside the old harbour wall. The pool will cost 1.2 million pounds, and a grant from the Osprey Trust will pay for half of it. Work begins in March and should finish before the summer of next year. Fishing crews had objected because lorries will block the slipway for six weeks. The council agreed to keep one lane open for boat trailers. Dana Whitlock, who leads the swimming club, first proposed the pool in 2019.</em></Prose>
<Program file="claim_checks.py" />
<Output file="claim_checks.py output">{`supported            cosine 0.83  absent: -         The Tarn Island ferry stops on Monday for nine days.
supported            cosine 0.81  absent: -         A cracked engine mount was found on Thursday.
supported            cosine 0.55  absent: -         Drivers cannot take their cars on the replacement boat.
supported            cosine 0.78  absent: -         Island residents who need hospital visits can book seats without paying.
supported            cosine 0.64  absent: -         The Skerrawick will carry foot passengers.
supported            cosine 0.59  absent: -         The ferry will be out of service for just over a week.
number               cosine 0.80  absent: five      The Tarn Island ferry stops on Monday for five days.
number               cosine 0.84  absent: 1978      The ferry has served the island since 1978.
name or day          cosine 0.82  absent: Tuesday   The Tarn Island ferry stops on Tuesday for nine days.
name or day          cosine 0.72  absent: Kestrel   The Kestrel will carry passengers but no cars.
swapped roles        cosine 0.52  absent: -         The Skerrawick will stop running on Monday for nine days.
swapped roles        cosine 0.76  absent: -         The ferry will carry passengers but no cars.
reversed             cosine 0.74  absent: -         The smaller boat will carry passengers and cars.
reversed             cosine 0.95  absent: -         The cracked mount need not be replaced before the ferry can run again.
added                cosine 0.20  absent: -         The council will pay residents for the delay.
added                cosine 0.64  absent: one       The cracked mount injured one passenger.
wrong cause or time  cosine 0.69  absent: -         The ferry was damaged because it stopped running on Monday.
wrong cause or time  cosine 0.68  absent: -         Engineers found the crack after the ferry stopped running.
supported            cosine 0.76  absent: -         Pellworth will build a tidal pool by the harbour wall.
supported            cosine 0.68  absent: -         The Osprey Trust is paying half of the 1.2 million pound cost.
supported            cosine 0.63  absent: -         Building starts in March.
supported            cosine 0.78  absent: -         Boat trailers will still have one open lane.
supported            cosine 0.78  absent: -         Fishing crews opposed the plan because the slipway will be blocked.
supported            cosine 0.20  absent: -         The vote was not unanimous.
number               cosine 0.80  absent: 2.1       The pool will cost 2.1 million pounds.
number               cosine 0.79  absent: eight     Lorries will block the slipway for eight weeks.
name or day          cosine 0.74  absent: Harwick   Councillors in Harwick voted to build a tidal pool.
name or day          cosine 0.93  absent: May       Work begins in May and should finish before next summer.
swapped roles        cosine 0.65  absent: -         The Osprey Trust first proposed the pool.
swapped roles        cosine 0.66  absent: -         The swimming club objected because fishing crews will block the slipway.
reversed             cosine 0.69  absent: -         Fishing crews had not objected to the lorries.
reversed             cosine 0.88  absent: -         The council agreed to close the lane for boat trailers.
added                cosine 0.44  absent: -         The pool will be heated in winter.
added                cosine 0.26  absent: -         Tickets for residents will be free.
wrong cause or time  cosine 0.78  absent: -         Dana Whitlock proposed the pool after the council vote.
wrong cause or time  cosine 0.64  absent: -         Fishing crews objected because the pool will cost 1.2 million pounds.

flagged by the name-and-number check
supported            0 of 12
number               4 of 4
name or day          4 of 4
swapped roles        0 of 4
reversed             0 of 4
added                1 of 4
wrong cause or time  0 of 4`}</Output>
<Prose>This is a demonstration, not a test of quality. The name check flags only words that are absent from the source. We made the swapped, reversed and wrong-cause claims almost entirely from source words, so it passes them by design. For the same reason it catches the wrong names and numbers, which we took from outside.</Prose>
<Prose>The cosine tells a different story. Its highest value of all, 0.95, goes to a false claim: that the mount need <em>not</em> be replaced. The true claim “The vote was not unanimous” gets 0.20, the same as the invented payment to residents, because it puts “7 to 4” in other words. Closeness of topic is not support.</Prose>
<Prose>The stronger tool is a model trained for <strong>entailment</strong>: given two texts, does the first support the second, contradict it, or neither? The question fits exactly. We describe it from papers and did not run one. Two things are known. Such models must compare sentence with sentence; fed a whole article, they do poorly. A system built that way, SummaC, reached 74 percent balanced accuracy in 2021 on six collections of labelled summaries. That is good for sorting out suspects and not good enough to clear a summary without a person. The FaithBench result in section 8 says the same of newer checkers on harder cases.</Prose>
<Table caption="Which check to use for what" headings={['Check', 'Can catch', 'Cannot catch']} rows={[['names and numbers', 'a name, date or amount that is not in the source', 'swapped roles, “not”, wrong cause'], ['cosine with source sentences', 'a claim on another topic', 'a claim on the right topic that is wrong'], ['entailment model', 'many contradictions, sentence by sentence', 'claims that need several sentences; it errs often'], ['a person with a claim table', 'all kinds, given time', 'what the source itself has wrong']]} />
<Prose>The same question arises when a system answers from documents it has looked up. <a href={topic('retrieval-augmented-generation-rag')}>Retrieval-Augmented Generation</a> uses “faithful” in the same sense.</Prose>
<Prose>All this assumed that the model could read the whole source. What if it cannot?</Prose>

<H2>{"10. When the document is too long"}</H2>
<Prose>A model reads a limited number of tokens. BART takes about 1,000, which is two or three pages. For anything longer there are several plans.</Prose>
<LongPlansFigure />
<ul><li><strong>Cut.</strong> Read the beginning only. This is the lead baseline again, and it fails in the same places.</li>
<li><strong>Choose, then write.</strong> Pick sentences or passages as in sections 4 and 5, and write from those. What is not picked is lost, and the writer cannot know it.</li>
<li><strong>Summarize pieces and merge.</strong> Every part is read. But a small summary is made without knowing what the other parts say, so it may drop a detail that matters only later. Errors in the small summaries pass upwards.</li>
<li><strong>Running summary.</strong> Read part by part and rewrite one summary each time. It knows the past, but early facts are rewritten many times and can wear away.</li>
<li><strong>A model with a longer input.</strong> Nothing has to be cut. It still may overlook things in the middle. <a href={topic('context-window-extension-rope-scaling-yarn-ntk-aware')}>Context Window Extension</a> explains how inputs get longer.</li></ul>
<Prose>In a 2023 study of whole books with the models of that time, merging gave summaries that hung together better, and the running summary kept more detail. A 2024 study had people check 3,158 claims from summaries of 26 recent books. For the best system of that year 90 percent of the claims were faithful, for the others 70 to 78 percent. Many summaries also left out important events. A 2026 study adds a practical hint: in long generated summaries, unsupported statements gather towards the end. Check the last paragraphs first.</Prose>
<Prose>With a long source, a claim table needs page numbers. Ask for them, keep them through every merge, and check a sample.</Prose>

<H2>{"11. Put it to work"}</H2>
<Prose>For a real task, work in this order:</Prose>
<ol><li>Write down the reader, the length and the must-keep facts.</li>
<li>Collect 30 or so typical documents. For each, note the must-keep facts, or write a reference.</li>
<li>Run the lead baseline. Where the decision comes last, run the last sentences too.</li>
<li>Try the simplest method that could do. If the exact wording matters, as in law or medicine, choose sentences and show them as quotes. If length and flow matter, let a model write, with the source in the request.</li>
<li>Score with ROUGE if you have references, name the settings, and put the baseline beside it. When you compare two systems, use the same documents for both and give an interval, as in <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a>.</li>
<li>Check claims and missing facts by hand on a sample. Count wrong claims and missing facts separately, because the repairs differ.</li>
<li>In use, show the source next to the summary, and let the name-and-number check raise a flag.</li></ol>
<Prose>One more warning, about splitting a text into sentences. A program that splits at every full stop cuts “Dr. Lind signed it” in two. <a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing & Cleaning</a> deals with that. And everything measured here was in English. Counting shared words works worse in languages where one word takes many forms.</Prose>

<section>
<H2>{"12. Practice"}</H2>
<Prose>Tasks 1 to 8 need only the lesson, pencil and paper. Tasks 9 to 12 ask you to plan, change code and judge. Use the hint first if you are stuck.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A third reader — core"}</H3>
<Prose>A journalist writes one line about why the Tarn Island ferry stops. Which sentences of the notice must a summary for this reader keep? Would the lead baseline with two sentences do?</Prose>
<details><summary>Hint</summary><Prose>Ask which sentence gives the cause and which the event.</Prose></details>
<details><summary>Solution</summary><Prose>S1 gives the event and “engine repairs”, S2 the cracked engine mount. S3 confirms that the part must be replaced and is useful but can be left out. So the lead, S1 and S2, is right for this reader, though it fails the driver. The same baseline can be good or bad for the same text.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. One round of voting — core"}</H3>
<Prose>Four sentences are linked like this: A and B with weight 3, A and C with 1, C and D with 2. All start with 1 point, and <M>{"d=0.85"}</M>. Compute all four scores after one round, and check their total.</Prose>
<details><summary>Hint</summary><Prose>First add up the links of each sentence: 4, 3, 3 and 2. B sends all its points to A, because it has no other link.</Prose></details>
<details><summary>Solution</summary><Prose>A receives <M>{"3/3+1/3=1.333"}</M>, so its score is <M>{"0.15+0.85\\cdot 1.333=1.283"}</M>. B receives <M>{"3/4"}</M>: 0.788. C receives <M>{"1/4+2/2=1.25"}</M>: 1.213. D receives <M>{"2/3"}</M>: 0.717. The exact values add up to 4, the number of sentences, because every sentence has a link and passes on all it has.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Two sentences on their own — core"}</H3>
<Prose>Add two sentences, E and F, to those four. They share content words with each other and with nobody else. What do E and F score after many rounds with <M>{"d=0.85"}</M>, and what is the total of all six scores? Does it matter how many words E and F share? After many rounds A has 1.255, B 0.950, C 1.050 and D 0.745. Do E and F deserve their places?</Prose>
<details><summary>Hint</summary><Prose>E has one link. Where do all its points go, and what comes back?</Prose></details>
<details><summary>Solution</summary><Prose>E gives all its points to F, and F gives all to E. With 1 point each, the next score is <M>{"0.15+0.85\\cdot 1=1"}</M>, and so it stays. The other four still share 4 points, so the total is 6. The number of shared words does not matter: only the <em>share</em> of a sentence’s links counts, and here one link is all of them. So E and F rank above B and D, although they touch nothing else in the text. Two sentences on a side matter hold each other up. Before trusting a score, look at where the votes come from.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Two picks with a charge for repeating — core"}</H3>
<Prose>Three sentences have importance 1.0 (A), 0.9 (B) and 0.5 (C). Closeness: A and B 0.8, A and C 0.1. A is picked first. Which one comes second at <M>{"\\lambda=0.75"}</M>, and which at <M>{"\\lambda=0.5"}</M>? At which <M>{"\\lambda"}</M> does the choice change?</Prose>
<details><summary>Hint</summary><Prose>For the last question, set the two values equal and solve for <M>{"\\lambda"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>At 0.75, B is worth <M>{"0.675-0.2=0.475"}</M> and C <M>{"0.375-0.025=0.35"}</M>: B. At 0.5, B is worth <M>{"0.45-0.4=0.05"}</M> and C <M>{"0.25-0.05=0.2"}</M>: C. They are equal when <M>{"0.9\\lambda-0.8(1-\\lambda)=0.5\\lambda-0.1(1-\\lambda)"}</M>, so <M>{"1.1\\lambda=0.7"}</M> and <M>{"\\lambda=0.636"}</M>.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. ROUGE by hand — core"}</H3>
<Prose>Reference: “The museum opens at ten and the shop opens at noon.” Summary: “The museum the shop the cafe open at noon.” Compute precision, recall and F1 for ROUGE-1, ROUGE-2 and ROUGE-L, without cutting off word endings. What changes in ROUGE-1 if “opens” and “open” count as the same word?</Prose>
<details><summary>Hint</summary><Prose>The reference has 11 words, the summary 9. How often may “the” count?</Prose></details>
<details><summary>Solution</summary><Prose>ROUGE-1: “the” stands three times in the summary and twice in the reference, so it counts twice. With museum, shop, at and noon that is 6. Precision <M>{"6/9"}</M>, recall <M>{"6/11"}</M>, F1 <M>{"12/20=0.6"}</M>.</Prose><Prose>ROUGE-2: “the museum”, “the shop” and “at noon” match. Precision <M>{"3/8"}</M>, recall <M>{"3/10"}</M>, F1 <M>{"6/18=0.333"}</M>.</Prose><Prose>ROUGE-L: “the museum the shop at noon” is in both in this order, 6 words, so it equals ROUGE-1 here.</Prose><Prose>If endings are cut off, “open” matches as well: 7 matches and F1 <M>{"14/20=0.7"}</M>. Nothing about the summary changed, only a setting.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Fool the score — core"}</H3>
<Prose>Reference: “Pupils may bring phones to school but may not use them in class.” Write a false summary that scores higher on ROUGE-1 than this true one: “Phones are allowed at school, though never during lessons.” Which sort of word did you change?</Prose>
<details><summary>Hint</summary><Prose>Start from the reference and change as little as you can.</Prose></details>
<details><summary>Solution</summary><Prose>Leave out “not”: “Pupils may bring phones to school but may use them in class.” It has 12 words, all of them in the 13-word reference, so F1 is <M>{"24/25=0.96"}</M>. The true summary shares only “phones” and “school”: 2 matches with 9 words, F1 <M>{"4/22=0.18"}</M>. Small words such as “not”, “no”, “only” and “unless” carry the meaning and hardly move the count.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Two routes to one word — core"}</H3>
<Prose>The source says “the bridge near the old bridge closes”. The gate gives <M>{"p_{\\text{gen}}=0.6"}</M>. The vocabulary gives “bridge” 0.10. Attention puts 0.35 on the first “bridge” and 0.25 on the second. What is the probability of writing “bridge”? What would it be if the vocabulary lacked the word? Now start the coverage totals at this step, as if nothing had been read before it. The next step puts 0.30 and 0.10 on the two places again, and the rest on words with total 0. What is the overlap penalty?</Prose>
<details><summary>Hint</summary><Prose>Both places count for the copy route.</Prose></details>
<details><summary>Solution</summary><Prose>Copying offers <M>{"0.35+0.25=0.60"}</M>. So <M>{"P=0.6\\cdot 0.10+0.4\\cdot 0.60=0.30"}</M>. Without the vocabulary entry it is <M>{"0.4\\cdot 0.60=0.24"}</M>. Counted from this step, the totals are 0.35 and 0.25, so the penalty is <M>{"\\min(0.30,0.35)+\\min(0.10,0.25)=0.40"}</M>. The words with total 0 add nothing.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Sort the errors — core"}</H3>
<Prose>Source: “The Harlow Lane library closes at 4 on Fridays until May. The reading room stays open until 8. A gift from the printers’ guild pays for a new lift.” For each claim say whether it is supported, contradicts the source, or is unsupported. Then say whether the name-and-number check would flag it.</Prose>
<ol><li>On Fridays the library shuts at 4 until May.</li><li>The reading room closes at 4.</li><li>The guild gave 9,000 pounds.</li><li>The library pays for the lift itself.</li><li>The reading room stays open because of the gift.</li><li>The library closes at 4 on Mondays.</li></ol>
<details><summary>Hint</summary><Prose>The check only asks whether a name or number stands somewhere in the source.</Prose></details>
<details><summary>Solution</summary><Prose>1: supported, in other words; not flagged. 2: contradicts; not flagged, since 4 is in the source. 3: unsupported; flagged for 9,000. 4: contradicts; not flagged. 5: unsupported, because the source names no cause; not flagged. 6: unsupported, since the source speaks only of Fridays; flagged for “Mondays”. Three wrong claims slip through, and all three are made of words from the source.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. The last section changes everything — transfer"}</H3>
<Prose>A 90-page test report on a pump praises it for 80 pages. On page 86 it says that the seal test was faulty and has to be repeated. A manager will read half a page. Your model reads about 20 pages at once. Plan the summary and the check.</Prose>
<details><summary>Hint</summary><Prose>Which plans in section 10 ever see page 86? What would a merge step do with one small summary that disagrees with four others?</Prose></details>
<details><summary>Solution</summary><Prose>Cutting is out. Summarize pieces with page numbers, and tell every step to list separately any finding that limits or reverses an earlier one. Tell the merge step to keep those, not to average them away. A second route is to choose passages for the question “What stands in the way of using this pump?” Must-keep facts: the overall result, the faulty seal test, what has to be repeated. Check: does the half page mention page 86? Does every claim have a page that supports it? As a baseline, set the report’s own conclusions beside it.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Let place count a little — code"}</H3>
<Prose>In <Id>textrank_mmr.py</Id>, every sentence gets the same <M>{"1-d"}</M>. Change that so that earlier sentences get more, but the total stays the same. Try it on the notice and on the minutes, both in <Id>notice.py</Id>. What does it change?</Prose>
<details><summary>Hint</summary><Prose>Give sentence number <M>{"i"}</M> a base in proportion to <M>{"1/i"}</M>, scaled so that all bases add up to the number of sentences.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="change to vote and textrank">{`def vote(w, r, d, base=1.0):
    out = w.sum(axis=1)
    share = np.divide(w, out[:, None], out=np.zeros_like(w), where=out[:, None] > 0)
    return (1 - d) * base + d * (r @ share)

base = 1 / np.arange(1, len(w) + 1)
base *= len(w) / base.sum()      # pass this on from textrank`}</CodeBlock>
<Prose>On the notice the order goes from S1, S2, S6, S3, S5, S4 to S1, S2, S3, S6, S5, S4: the background sentence drops one place, and S4 stays last. On the minutes the order does not change, and the decision, S6, stays first both times. (One caution: “and” is not on the stop list, which was made for the notice, so it links some of the minutes. Add it and run again.) A reader who jumps to a random sentence now prefers early ones. The change is mild because the links still carry 85 percent of the points.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"11. Judge a claim — critique"}</H3>
<Prose>A report says: “Our summarizer reaches ROUGE-1 41.2 on our support tickets. A well-known paper reports 40.6 for its system on news. Ours is therefore better, and its summaries are accurate.” Name at least four problems, and say what you would ask for.</Prose>
<details><summary>Hint</summary><Prose>Look at the texts, the settings, the missing line in the table, and the last word of the claim.</Prose></details>
<details><summary>Solution</summary><Prose>The two scores come from different texts, so their difference says nothing. The settings are not given: recall or F1, word endings, punctuation. There is no lead baseline, and in support tickets the solution often comes last, so the last sentences should be run too. There is no interval, so 0.6 may be noise. And ROUGE does not look at the source, so “accurate” does not follow. Ask for both systems on the same tickets, the settings, two simple baselines, an interval for the difference, and a claim table for a random sample of summaries.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"12. Your own document — open task"}</H3>
<Prose>Take a document of your own of one to three pages that you may use for this. Name a reader, a length and the must-keep facts. Make three summaries: the lead, the best two or three sentences by TextRank with MMR, and one written by you or by an assistant. Fill in a claim table for the written one, and list missing facts for all three.</Prose>
<details><summary>What a good answer contains</summary><Prose>The three notes from section 1, written before any summary. All three summaries, shown side by side. For each must-keep fact, a yes or no per summary. For each claim of the written one, the supporting sentence. A choice for this reader with a reason, and one weakness that remains. If you change the stop words or <M>{"\\lambda"}</M> after seeing the results, say so, and try the final settings on a second document.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://aclanthology.org/P17-1099/">See, Liu and Manning (2017), Get To The Point</a>. A clear paper with good drawings of the pointer and of coverage. Read it after section 7.</li>
<li><a href="https://huggingface.co/docs/transformers/tasks/summarization">Hugging Face, Summarization</a>. A guided fine-tuning of a small model on a collection of laws, for when you have pairs of your own.</li>
<li><a href="https://doi.org/10.1561/1500000015">Nenkova and McKeown (2011), Automatic Summarization</a>. A book-length survey of everything before neural models, including many documents at once and judging by people.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://aclanthology.org/W04-3252/">Mihalcea and Tarau (2004), TextRank</a>: the update, the damping and the scores in section 4.</li>
<li><a href="https://doi.org/10.1145/290941.291025">Carbonell and Goldstein (1998), The Use of MMR</a>: the rule of section 5.</li>
<li><a href="https://aclanthology.org/W04-1013/">Lin (2004), ROUGE</a>, and <a href="https://aclanthology.org/2023.acl-long.107/">Grusky (2023), Rogue Scores</a>: the measure, and how often papers leave out its settings.</li>
<li><a href="https://aclanthology.org/D18-1206/">Narayan, Cohen and Lapata (2018)</a>: the XSum collection. <a href="https://aclanthology.org/D19-1387/">Liu and Lapata (2019)</a>: BERTSum.</li>
<li><a href="https://aclanthology.org/2020.acl-main.703/">Lewis and colleagues (2020), BART</a>, and <a href="https://proceedings.mlr.press/v119/zhang20ae.html">Zhang and colleagues (2020), PEGASUS</a>. The preprints are from 2019.</li>
<li><a href="https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf">Radford and colleagues (2019), GPT-2</a>, section 3.6: “TL;DR:”.</li>
<li><a href="https://aclanthology.org/2024.tacl-1.3/">Zhang and colleagues (2024; preprint January 2023), Benchmarking Large Language Models for News Summarization</a>.</li>
<li><a href="https://aclanthology.org/2026.emnlp-main.402/">Liu and colleagues (2026), Summarization Is Not Dead Yet</a>, and <a href="https://aclanthology.org/2025.naacl-short.38/">Bao and colleagues (2025), FaithBench</a>.</li>
<li><a href="https://aclanthology.org/2020.acl-main.173/">Maynez and colleagues (2020)</a>: errors in XSum summaries and references. <a href="https://aclanthology.org/2022.tacl-1.10/">Laban and colleagues (2022), SummaC</a>.</li>
<li><a href="https://arxiv.org/abs/2310.00785">Chang and colleagues (2023), BooookScore</a>, <a href="https://arxiv.org/abs/2404.01261">Kim and colleagues (2024), FABLES</a>, and <a href="https://aclanthology.org/2026.aacl-long.173/">Yang and colleagues (2026), Hallucinate at the Last</a>: long documents.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what a summary must keep before you make one; choose sentences by place, by votes and without repeating; compute ROUGE by hand and say what it misses; explain how a pointer writes an unknown word and how coverage discourages repeats; describe what BART and PEGASUS practise; and check a summary claim by claim against its source.</Prose>
<Prose>Related lessons: <a href={topic('retrieval-augmented-generation-rag')}>Retrieval-Augmented Generation</a> writes answers from passages it has looked up, and needs the same claim check. <a href={topic('decoding-strategies-greedy-beam-top-k-top-p-temperature')}>Decoding Strategies</a> covers how a model picks its next word. <a href={topic('graphrag-agentic-rag')}>GraphRAG & Agentic RAG</a> summarizes groups of documents to answer questions about a whole collection.</Prose>
<Prose>Related lessons: <a href={topic('machine-translation-cross-lingual-transfer', '#5-count-the-shared-pieces-bleu-and-chrf')}>Machine Translation & Cross-Lingual Transfer</a> meets the same trouble with counting shared words; <a href={topic('question-answering-reading-comprehension')}>Question Answering & Reading Comprehension</a> takes a single answer out of a text, and <a href="/learn/topic/question-answering-reading-comprehension#8-write-the-answer-then-check-it">checks a written one against it</a>; <a href={topic('dialogue-systems-conversational-ai')}>Dialogue Systems & Conversational AI</a> has to keep track of what was said.</Prose>
</section>
</div> };
