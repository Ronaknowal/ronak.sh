import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { GapFigure, LabelsFigure, MapFigure, RereadFigure, RoutesFigure, ShiftFigure, TableFigure, TurnFigure, TwinFigure, WrongFigure } from '../../components/lesson-labs/multilingual-nlp-reading-flow/XlFigures.jsx';
import { AverageLab, MoveLab, PairsLab } from '../../components/lesson-labs/multilingual-nlp-reading-flow/XlLabs.jsx';
import { Table } from '../../components/lesson-labs/multilingual-nlp-reading-flow/XlShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/multilingual-nlp/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A branch of several blocks. It has a heading, says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="xlng-branch" aria-label={`Deeper branch: ${title}`}><p className="xlng-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on after the line that closes this branch, at “{next}”.</p>{children}<p className="xlng-branch-end">End of the deeper branch.</p></section>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-one-language-with-labels-many-without", "1. One language with labels, many without"], ["2-one-table-of-pieces-one-training", "2. One table of pieces, one training"], ["3-carry-the-classifier-across", "3. Carry the classifier across"], ["4-what-must-the-languages-share", "4. What must the languages share?"], ["5-when-one-language-has-little-text", "5. When one language has little text"], ["6-measure-every-language-by-itself", "6. Measure every language by itself"], ["7-a-plan-for-a-language-with-little-data", "7. A plan for a language with little data"], ["8-practice", "8. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Multilingual & Cross-Lingual NLP (XLM-R, mBERT, Low-Resource Transfer)', readTime: '~60 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="xlng-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Guessing hidden words, as in Masked Language Modeling (BERT-style); pieces of words and one vocabulary for several languages, as in Vocabulary Design & Multilingual Tokenization; training and scoring a text classifier, as in Text Classification, NER & Sequence Labeling. Helpful: Word Embeddings, Contextual Embeddings, and Transfer Learning & Fine-Tuning Strategies.">Train on labels in one language, use the result in another, find out what makes that work, and notice when it does not.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the sentence that changes with it.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 4, 6 and 7, and skip the parts marked “Deeper branch”. Section 5 explains why languages with little text come off worse; you can read it later. Practice 5 belongs to it, so leave that one until then.</Prose>

<Prose>A help desk sorts its messages by topic. Over the years its staff have sorted 4,000 messages, all in English. Now messages arrive in Swahili, and nobody has sorted a single one. Can the English work be used for them? And how would the desk find out that it goes wrong?</Prose>

<H2>{"1. One language with labels, many without"}</H2>
<Prose>The language that has labels is called the <strong>source language</strong>, here English. The language in which answers are needed is the <strong>target language</strong>, here Swahili. There are three ways from one to the other.</Prose>
<RoutesFigure />
<Prose>The first two need a translator that is good in this pair of languages, and <a href={topic('machine-translation-cross-lingual-transfer')}>Machine Translation & Cross-Lingual Transfer</a> explains how one is built. They are strong rivals, and we will meet them again. This lesson is about the third way: one encoder reads both languages, a classifier is trained on top of it with English labels, and then it gets a Swahili message.</Prose>
<Prose>If no labelled example of the target language was used at all, this is called <strong>zero-shot transfer</strong>. “At all” is strict. It covers the training, and it also covers every choice: which model to keep, when to stop, where to put a cut-off. (The same word is used for translating between two languages that were never trained as a pair, and for asking a language model without giving examples. Those are different things.)</Prose>
<Prose>Why should the third way work? A classifier learns that certain numbers mean “payment” and others “delivery”. It can only help with Swahili if Swahili messages turn into similar numbers. So the question of this lesson is: what brings two languages to the same place?</Prose>

<H2>{"2. One table of pieces, one training"}</H2>
<Prose>The simplest thing two languages can share is spelling. A multilingual model has one vocabulary for all its languages, and each entry, or <strong>piece</strong>, has one row of learned numbers. The model does not ask which language a piece comes from. (<a href={topic('vocabulary-design-multilingual-tokenization')}>Vocabulary Design & Multilingual Tokenization</a> shows how such a vocabulary is built. Here each word is one piece, to keep the drawing small.)</Prose>
<TableFigure />
<Prose>“Hotel” means the same in English and in German, so the shared row helps: whatever the model learns about it in one language is there in the other. “Gift” does not help. In German it means poison, and both meanings have to live in the same row. Equal spelling is a hint, not a translation.</Prose>
<Prose>For many pairs of languages there is not even a hint. The program below counts runs of three signs in 120 news sentences, each in English, Hindi and Chinese. (They come from the FLORES-200 collection, where professional translators wrote them.)</Prose>
<Program file="overlap.py" />
<Output file="overlap.py output">{`different runs of 1 sign
  English     58
  Hindi      110
  Chinese  1,087
  English and Hindi share 46: 24 digits and punctuation only, 22 with Latin letters
  English and Chinese share 47: 22 digits and punctuation only, 25 with Latin letters
  Hindi and Chinese share 46: 24 digits and punctuation only, 22 with Latin letters
different runs of 3 signs
  English  2,203
  Hindi    2,815
  Chinese  4,898
  English and Hindi share 113: 68 digits and punctuation only, 45 with Latin letters
  English and Chinese share 315: 52 digits and punctuation only, 263 with Latin letters
  Hindi and Chinese share 68: 53 digits and punctuation only, 15 with Latin letters`}</Output>
<Prose>Of 2,203 different runs in English and 2,815 in Hindi, 113 are the same, and most of those are digits and punctuation. The rest are Latin letters inside the Hindi text, as in names and short forms. If transfer between such languages works, spelling cannot be the main reason.</Prose>
<H3>{"Fill the gaps in a hundred languages"}</H3>
<Prose>The second thing the languages share is the training. Take the task of <a href={topic('masked-language-modeling-bert-style')}>masked language modelling</a>: hide some pieces of a text and let the encoder guess them. Now give it texts in many languages, mixed.</Prose>
<GapFigure />
<Prose>That is all. The texts are not translations of each other, and no one tells the model that two words mean the same. Two well-known encoders were made in this way.</Prose>
<Table caption="Two multilingual encoders and their settings" headings={['Setting', 'mBERT', 'XLM-R']} rows={[
  ['Languages', '104', '100'],
  ['Training text', 'Wikipedia', 'web pages, far more text for languages with a small Wikipedia'],
  ['Pieces in the vocabulary', '110,000', '250,000'],
  ['Learned numbers', '172 million', '270 million (Base), 550 million (large)'],
  ['Task', 'guess hidden pieces; guess whether two sentences follow each other', 'guess hidden pieces'],
  ['Told which language it reads', 'no', 'no'],
]} />
<Prose>Neither model is on the computer where this lesson was made, so you will see no output of theirs here, only results that their authors and others have published. The calls look like this. The model in the program is tiny and random. It shows the shapes and gives useless answers.</Prose>
<Program file="library_route.py" />
<Output file="library_route.py output">{`one vocabulary table: (1000, 32)
scores, one row per text and one column per topic: (2, 4)`}</Output>
<Prose>For a real model, load the trained numbers instead of random ones. This was not run for this lesson:</Prose>
<CodeBlock language="python" filename="load_xlmr.py">{`model = XLMRobertaForSequenceClassification.from_pretrained(
    "FacebookAI/xlm-roberta-base", num_labels=4)`}</CodeBlock>
<Prose>Then train on the source language as in <a href={topic('transfer-learning-fine-tuning-strategies')}>Transfer Learning & Fine-Tuning Strategies</a>.</Prose>
<Prose>One thing is still missing. Guessing gaps in Hindi teaches Hindi, and guessing gaps in English teaches English. Nothing in the task says that the two must end up in the same place.</Prose>

<H2>{"3. Carry the classifier across"}</H2>
<Prose>Let us look at what “the same place” has to mean. Suppose an encoder turns each text into two numbers, <M>{"x"}</M> and <M>{"y"}</M>. Four texts of language A lie at (2, 1) and (2, −1) for sport, and at (−2, 1) and (−2, −1) for business. A classifier trained on them draws a line: sport is where <M>{"x"}</M> is above 0.</Prose>
<Prose>Now four texts of language B with the same meanings. The encoder has learned the same picture for them, but everything lies 3 further along: at (5, 1), (5, −1), (1, 1) and (1, −1).</Prose>
<ShiftFigure />
<Prose>Both business texts are now above 0, so the classifier calls everything sport: 2 of 4 right. The picture is fine, but it stands in the wrong place. We call this distance between the averages of two languages the <strong>language shift</strong>. The repair needs no label. Take many texts of B, compute their mean, here (3, 0), and subtract it from every text of B. Do the same for A, whose mean is already (0, 0). This is <strong>centring each language</strong>, and all four texts are right again.</Prose>
<Prose>The repair can also do harm. Suppose you only have sport texts in B. Their mean is (5, 0). Subtract it, and the sport texts land on the line and the business texts at −4. The mean now holds the topic as well as the language, and centring removes both. The texts used for the mean must have the same mix of topics in both languages.</Prose>
<Prose>A second case is worse. Language B has the same picture, but turned by half a circle.</Prose>
<TurnFigure />
<Prose>Now 0 of 4 are right. The mean of B is already (0, 0), so centring does nothing. But the picture itself is still perfect. We only need to know how to turn it, and for that a few fixed points are enough: texts, or words, whose partners in the other language are known. Say we know these two pairs.</Prose>
<ol>
<li>B’s (−2, −1) belongs to A’s (2, 1).</li>
<li>B’s (−2, 1) belongs to A’s (2, −1).</li>
</ol>
<Prose>Multiply the partners, number by number, and add up both pairs. For <M>{"x"}</M> with <M>{"x"}</M> that is <M>{"(-2)\\cdot 2+(-2)\\cdot 2=-8"}</M>. For <M>{"y"}</M> with <M>{"y"}</M> it is <M>{"(-1)\\cdot 1+1\\cdot(-1)=-2"}</M>. For <M>{"x"}</M> with <M>{"y"}</M> the two products cancel: <M>{"(-2)\\cdot 1+(-2)\\cdot(-1)=0"}</M>, and so they do for <M>{"y"}</M> with <M>{"x"}</M>. The sums say: <M>{"x"}</M> goes with <M>{"x"}</M> and <M>{"y"}</M> with <M>{"y"}</M>, both with the opposite sign. So change both signs, which is a half turn. The two business texts were on nobody’s list, and they land in the right place as well: (2, 1) becomes (−2, −1). All four are right.</Prose>
<Prose>With more numbers per text, the same recipe is written with matrices. Put the known B points into the rows of a matrix <M>{"B"}</M> and their partners into the same rows of <M>{"A"}</M>. We want a turn <M>{"W"}</M> that changes no length and brings each row of <M>{"BW"}</M> as close as possible to its partner. The best one comes from a singular value decomposition:</Prose>
<Equation>{"B^{\\top}\\!A=U\\,\\Sigma\\,V^{\\top},\\qquad W=U\\,V^{\\top}"}</Equation>
<Prose><M>{"B^{\\top}\\!A"}</M> is the table of sums we just made. <M>{"W"}</M> keeps its directions and drops its sizes <M>{"\\Sigma"}</M>, just as we kept the signs of −8 and −2 and dropped the 8 and the 2. We call this a <strong>rotation learned from known pairs</strong>; it may also be a mirror image. Papers call it the Procrustes solution or a bilingual mapping.</Prose>
<Program file="shared_space.py" />
<Output file="shared_space.py output">{`A itself            4 of 4
B shifted           2 of 4
B shifted, centred  4 of 4
B turned            0 of 4
B turned, centred   0 of 4
sum of products
 [[-8.  0.]
 [ 0. -2.]]
learned turn
 [[-1.  0.]
 [ 0. -1.]]
B turned, repaired  4 of 4
mean of a sample that is all sport [5. 0.] -> [ 0.  0. -4. -4.]`}</Output>
<Prose><strong>When does a boundary learned in one language work in another?</strong> The lab has 24 texts in each language. Move B, turn it, and choose the smallest repair that brings all 24 back. Then let the mean come from sport texts only.</Prose>
<MoveLab />
<Prose>A small move does no harm, because few texts lie close to the boundary, and neither does a small turn. Centring repairs any move, but it leaves the turn as it is. The known pairs repair both, unless the mean was wrong to begin with.</Prose>
<FlowCheck prompt="Two languages have the same mean and the classifier still fails in the second. Does that prove that the second language has the wrong picture?">No. The picture may be right and turned. Equal means say only that the two clouds have the same centre. Learn the turn from a few known pairs and test it on other texts. If it still fails, the picture itself is different.</FlowCheck>
<Prose>So far the picture of B was perfect by assumption. In a real language, does it come out the same?</Prose>

<H2>{"4. What must the languages share?"}</H2>
<H3>{"Step 1: an experiment with a language we made"}</H3>
<Prose>Real languages differ in everything at once: letters, words, grammar and the subjects people write about. To see one cause at a time, we make a second language in which only one thing differs. Take English news texts and replace every word by a number.</Prose>
<TwinFigure />
<Prose>We call B a <strong>constructed twin</strong> of English. It shares no word and no spelling with A. And it is not a translation of A’s texts: A and B are made from different articles, so no text exists in both. What is left in common is the company that words keep. In A, “coach” often stands near “praised” and “keeper”. In B, 88 often stands near 2051 and 1310.</Prose>
<Prose>That company can be turned into numbers. <a href={topic('word-embeddings-word2vec-glove-fasttext')}>Word Embeddings</a> does it in detail; here is the short form. Count for every word which other words stand near it, and keep the pairs that meet more often than chance would give. Then shorten each row of this table to 50 numbers, so that words with similar neighbours get similar numbers.</Prose>
<Prose>We do this for A and for B, each from its own texts. The result is two maps of words. If the neighbours are alike, the maps show the same pattern. But nothing says that they have the same directions, and we are back at the turned picture of section 3.</Prose>
<MapFigure />
<Prose>A short list of known word pairs gives the turn. The ring shows what we hope for: a word that is on no list lands on its partner, because it stands in the right place among words that are. Then a text is the sum of its word vectors, a topic classifier is trained on 4,000 labelled texts of A, and it reads texts of B.</Prose>
<Prose>There is a rival that must be in the test. Known word pairs are a small dictionary. A classifier could simply read the listed words and ignore all others, with no map and no turn. The rotation is worth something only if it beats that.</Prose>
<Prose>The texts are short news items from the AG News collection with four topics: world, sport, business and science. For each of five splits, 30,000 articles make A, 30,000 others make B, and another 4,000 are labelled in A. The test has 6,399 articles that were used for nothing else; copies of other texts were removed first. Always answering the most common topic gives 27.2%. In each split the list of known words is drawn at random five times, and the numbers below are means over these 25 runs. All settings were chosen with texts of A only: half of A played the role of the twin. The rival’s settings were chosen in the same way.</Prose>
<Prose>Two limits of this set-up. Several chosen settings lie at the end of what we tried: the longest word list (4,000 words), the shortest vectors (50 numbers) and the strongest limit on the classifier’s weights. A wider search might help the rotation a little. The setting of the listed words does not lie at an end. And the five splits deal out the same collection of articles, so they overlap and are not five separate experiments. The intervals below say what another draw of <em>test</em> articles would change, and nothing about other training texts.</Prose>
<Prose><strong>How many known words does it take?</strong> Move the slider from right to left and watch both lines. Then take text away from B, and at last put its words in random order.</Prose>
<PairsLab />
<Prose>With 100 known words the rotation gets 82.5%, and the listed words alone get 38.3%: a lead of 44.2 points (95% interval 43.5 to 45.0 over the test articles, 43.8 to 45.1 in the single splits). If every word of B is translated, the same classifier gets 84.0%. So the known words did more than translate themselves. They turned the whole map, and 100 fixed points were nearly enough for it.</Prose>
<Prose>With no pair, B is only centred, and the result is 30.2% on average, but between 18.5% and 52.0% in the single splits. With 5,000 texts it runs from 3.3% to 73.1%. The directions of two separately made maps agree or disagree by chance, so a lucky split proves nothing.</Prose>
<Prose>In random order B gets 27.0%, even with 600 pairs. The words, their frequencies and the list are the same as before. Only the company is gone. So the list alone does not carry the task. It needs two maps with the same pattern.</Prose>
<Prose>Is the comparison fair? A list of random words is a weak dictionary. Someone who has labels in A would pick the words that tell the topics apart best and have those translated. In the rows “telling words”, both methods get such a list. (We added these lists, and lists of the most frequent words, late: the settings were chosen and trial scores had been seen, but no test article had been scored.)</Prose>
<Table caption="Accuracy in the constructed language B, in %. Mean of five splits" headings={['Method', '20 words', '100 words', '300 words', '600 words']} rows={[
  ['Random words: rotation', '66.0', '82.5', '83.5', '83.6'],
  ['Random words: listed words only', '29.8', '38.3', '53.5', '64.3'],
  ['Telling words: rotation', '77.0', '83.5', '83.6', '83.6'],
  ['Telling words: listed words only', '51.8', '73.1', '80.8', '83.0'],
]} />
<Prose>A good list helps the simple method much more. With 100 telling words its gap is 10.4 points, and with 300 it is 2.9. With 600 the rotation is 0.7 points ahead, and we do not count that as a difference. Our rule, fixed before the test, asks for two things: an interval without 0, and the same winner in all five splits. The interval only just leaves out 0 (0.0 to 1.3 after rounding), and in one split the listed words win by 0.2. So if 600 well-chosen words can be translated, just reading those words is the simpler choice here. In this test the rotation earned its place when the list was short or not chosen for the task.</Prose>
<Prose>Three more rivals use no list at all. Length of the text: 31.2%. Matching words by their place in the frequency list, in groups of 50: 31.3%, although the frequencies of A and B are alike. (Its limit on the weights also lies at the end of what we tried, so it might do a little better.) The most common topic: 27.2%.</Prose>
<Prose><strong>What is built in.</strong> The twin has the same grammar, word frequencies and subjects as English. It shows what is enough when all of these match. It does not show that real languages match. So do not take the 100 as a number for a real language.</Prose>
<Branch title="wrong partners, single words and topics" next="Step 2: what fixes the points in mBERT and XLM-R?">
<Prose>Section 2 warned that equal spelling can mislead: “gift” and “Gift” would be a wrong pair. How many wrong pairs does the rotation bear? Here a part of 300 partners is replaced by random words.</Prose>
<WrongFigure />
<Prose>With a quarter of the partners wrong, the rotation still gets 83.0% instead of 83.5%. With half of them wrong it gets 80.3%, with three quarters 66.1%, and with only wrong partners 25.1%, below the most common topic. The turn is a compromise over all pairs. Wrong partners were drawn at random here, so they pull in all directions and may partly cancel. Mistakes that all point one way could do more harm; we did not test that.</Prose>
<Prose>Do single words find their partners? Take the words that are on no list and look for the nearest word of A. With 20 pairs it is the true partner for 2.6% of them, with 100 pairs for 47.4%, with 300 for 62.5%. So the turned map is a rough dictionary. For a topic that seems to be enough. A word that lands beside its partner may still land among words of the same subject; we did not measure that.</Prose>
<Prose>The topics do not profit equally. With 300 pairs, 94.1% of the sport articles are found, but only 73.9% of those about business. Most of the lost ones are called science, 14.4%. The full name of that topic is “science and technology”, so news about a computer firm can fit both.</Prose>
<Prose>The programs below made all these numbers. The first builds the twin, the second holds the method, the rivals and the test. Only the part of the output with the leads and the last tables is shown; the first bracket is the interval over test articles, and the last two numbers are the lowest and highest split.</Prose>
<Program file="news_twin.py" />
<Program file="known_words.py" />
<Output file="known_words.py --table, leads over the listed words">{`lead over the listed words, in points (95% interval over test articles; lowest and highest split)
real    30000 articles   20 pairs   +36.2  [+35.3, +37.0]  +30.7 to +39.2
real    30000 articles   50 pairs   +46.5  [+45.7, +47.2]  +46.1 to +47.0
real    30000 articles  100 pairs   +44.2  [+43.5, +45.0]  +43.8 to +45.1
real    30000 articles  300 pairs   +30.0  [+29.4, +30.6]  +29.1 to +31.1
real    30000 articles  600 pairs   +19.4  [+18.8, +19.9]  +18.8 to +20.0
real     5000 articles   20 pairs   +23.7  [+22.8, +24.7]  +18.8 to +29.3
real     5000 articles   50 pairs   +38.0  [+37.2, +38.7]  +32.0 to +40.9
real     5000 articles  100 pairs   +38.8  [+38.2, +39.5]  +37.9 to +39.9
real     5000 articles  300 pairs   +27.8  [+27.2, +28.3]  +26.5 to +30.0
real     5000 articles  600 pairs   +17.3  [+16.7, +17.7]  +16.0 to +19.0
real     1000 articles   20 pairs   +11.8  [+11.0, +12.6]  +8.3 to +17.3
real     1000 articles   50 pairs   +23.0  [+22.3, +23.6]  +19.2 to +29.5
real     1000 articles  100 pairs   +27.7  [+27.1, +28.2]  +23.1 to +30.1
real     1000 articles  300 pairs   +17.9  [+17.4, +18.3]  +14.6 to +20.3
real     1000 articles  600 pairs   +10.1  [+9.7, +10.5]  +8.6 to +11.7
random  30000 articles   20 pairs    -5.1  [-6.1, -4.0]  -6.8 to -2.0
random  30000 articles   50 pairs    -7.9  [-8.6, -7.3]  -9.1 to -6.9
random  30000 articles  100 pairs   -13.1  [-13.9, -12.3]  -13.9 to -11.5
random  30000 articles  300 pairs   -27.1  [-27.6, -26.6]  -28.7 to -26.3
random  30000 articles  600 pairs   -37.3  [-37.9, -36.7]  -37.8 to -36.5
frequent  words, a list of   20     +31.6  [+30.5, +32.7]  +28.5 to +34.0
frequent  words, a list of   50     +33.8  [+32.7, +34.9]  +33.3 to +34.6
frequent  words, a list of  100     +22.2  [+21.1, +23.1]  +21.9 to +22.4
frequent  words, a list of  300      +8.4  [+7.6, +9.2]  +7.6 to +9.2
frequent  words, a list of  600      +4.1  [+3.4, +4.8]  +3.7 to +4.7
telling   words, a list of   20     +25.3  [+24.3, +26.2]  +23.4 to +28.3
telling   words, a list of   50     +18.1  [+17.0, +19.0]  +17.7 to +18.5
telling   words, a list of  100     +10.4  [+9.5, +11.3]  +9.5 to +11.4
telling   words, a list of  300      +2.9  [+2.2, +3.6]  +2.4 to +3.4
telling   words, a list of  600      +0.7  [+0.0, +1.3]  -0.2 to +1.1`}</Output>
<Output file="known_words.py --table, last part">{`nearest A word is the true partner, unlisted words only
  20 pairs: first   2.6%   among the first ten  13.9%
  50 pairs: first  23.5%   among the first ten  56.4%
 100 pairs: first  47.4%   among the first ten  80.3%
 300 pairs: first  62.5%   among the first ten  88.7%
 600 pairs: first  65.3%   among the first ten  89.8%

by topic, 300 pairs (rows: true topic; columns: answer; %)
world      85.2   5.4   4.9   4.6
sport       3.1  94.1   1.1   1.8
business    8.4   3.2  73.9  14.4
science     6.8   4.5  10.0  78.6`}</Output>
</Branch>
<H3>{"Step 2: what fixes the points in mBERT and XLM-R?"}</H3>
<Prose>Our method is not a small XLM-R. We gave it known pairs. mBERT and XLM-R get none, and they do not turn two finished maps: they learn all languages at once in one encoder. So something else must fix their points. Three published groups of tests take the possible causes away one by one. (Their numbers are not comparable with each other or with ours.)</Prose>
<Prose><strong>Is it the shared words?</strong> Mostly not. Karthikeyan K and colleagues trained two-language BERTs, once as usual and once with every sign of English moved to another code, so that no piece was shared. The test was XNLI, in which a model says whether one sentence follows from another, contradicts it, or neither. Guessing gives 33%. Shared pieces were worth 1.4 points or less for Spanish, Hindi and Russian. Conneau, Wu and colleagues took the shared pieces away and lost 1.1 points on XNLI and 2.4 on finding names.</Prose>
<Prose><strong>Is it the company of words?</strong> To a large part. Karthikeyan and colleagues mixed up the order in the training sentences of both languages by swapping pieces in pairs. (They note that this is not a fully random order.) Hindi fell from 59.6 to 43.1 and Spanish from 70.9 to 62.5. When only the frequencies of the words were left, the result was 34 to 36, close to guessing.</Prose>
<Prose><strong>Is it the shared encoder?</strong> Yes, more than anything else in these tests. Conneau, Wu and colleagues gave each language its own first six layers out of eight, so that only the last two were shared. XNLI fell by 22.6 points and names by 38.7. They also trained separate BERTs, one for each language, and found that their word vectors can be turned onto each other quite well with known pairs. So even encoders that never met grow similar maps, as our two did.</Prose>
<Prose>One picture fits all of this. If the languages have similar maps, a shared encoder saves effort by using the same parts for both. The untranslated leftovers, such as digits, punctuation and names, may give it the first fixed points. This last part is a guess: with no shared piece at all, transfer went down only a little.</Prose>
<Prose>There is a warning, too. Dufter and Schütze trained small BERTs on English and on a twin much like ours. Their score of how well the two languages match runs from 0 to 1. It was .70 when the twin contained the same sentences as the English text. With different sentences in the two languages it was .25. And with the same sentences, but every sentence of the twin written backwards, it was .01. So a match can depend on training texts that say the same things, and on word order, and it does not appear by itself in every model.</Prose>
<FlowCheck prompt="A colleague says: “XLM-R works for Hindi because Hindi news is full of English names.” Which published result speaks against this, and what would you test?">In the tests of Karthikeyan and colleagues, taking away all shared pieces cost Hindi 0.5 points, so shared names were not the main cause there. That was a smaller two-language model. To test it for XLM-R and your task, score Hindi texts with and without names in Latin letters separately.</FlowCheck>

<H2>{"5. When one language has little text"}</H2>
<Prose>Take the lab of section 4 again, with 100 known words. With 30,000 articles in the constructed language B the rotation got 82.5%, with 5,000 it gets 78.2%, and with 1,000 only 68.4%. The classifier, the test and the way the list is drawn are the same. A likely reason, which we did not test, is that each word has then been seen in little company, so that its place on the map is partly chance. More pairs help: with 600 the three results are 83.6%, 81.9% and 77.1%. They do not close the gap.</Prose>
<Prose>That is the twin. Real models also do worse in many languages with little text: Wu and Dredze found it for mBERT, as we will see below, and in the table of section 6 Swahili and Urdu have the lowest scores of XLM-R. But many things differ there at once, so our numbers do not explain theirs. What we can follow is the amount of text. XLM-R was trained on 300.8 GiB of English and 1.6 GiB of Swahili, 188 times less. If texts were drawn in these shares, the encoder would hardly ever see Swahili. So the makers raise each language’s share to a power below 1 before drawing. XLM-R uses 0.3, and <a href={topic('vocabulary-design-multilingual-tokenization')}>the vocabulary lesson</a> explains this <strong>sampling exponent</strong>. Follow what it does to the text itself.</Prose>
<RereadFigure />
<Prose>English is still drawn more often, but only <M>{"188^{0.3}=4.8"}</M> times as often. Since there is 188 times less Swahili text, each part of it must come up <M>{"188/4.8=39"}</M> times as often as a part of the English text. (This assumes that file size stands for amount of text.) That is <strong>rereading</strong>. It gives the encoder more practice with Swahili, but not one new sentence. In our experiment you cannot see rereading: we count neighbours, and counting the same text 39 times gives the same map.</Prose>
<Prose>There is a second cost. All languages share one encoder of a fixed size. The makers of XLM-R trained models of the same size on 7, 15, 30, 60 and 100 languages. From 7 to 15 the languages with little text, such as Swahili and Urdu, gained. After that all of them lost: averaged over the languages, XNLI went from 71.8 with 7 languages to 67.7 with 100. Papers call this the <strong>curse of multilinguality</strong>: the languages compete for the same learned numbers. More learned numbers push it back, which is one reason for the large XLM-R.</Prose>
<Prose>So a language can be on the list of a model and still be served badly. Wu and Dredze tested mBERT on names in 99 of its 104 languages and on sentence structure in 54. In the 30% of languages with the smallest Wikipedias it did much worse at names than an older kind of model built without BERT. The answer was not to train a BERT for each of these languages alone: that did even worse.</Prose>

<H2>{"6. Measure every language by itself"}</H2>
<Prose>The table that made XLM-R known lists its accuracy on XNLI in fifteen languages, after training with English labels only. mBERT stands beside it with an average of 66.3. (Accuracy in percent, three possible answers, so 33.3 by guessing.) The help desk needs Swahili. Is 66.3 good news?</Prose>
<Prose><strong>Is this model good enough for the languages I need?</strong> Switch languages off until only yours are left. Watch the average and the lowest line.</Prose>
<AverageLab />
<Prose>For Swahili the number is 50.4. Three warnings come from such tables.</Prose>
<Prose><strong>The average hides the language it serves worst.</strong> It also contains English, which did not need any transfer. Without English mBERT’s average is 65.2. So report each language, the lowest, and the average with and without the source language. A language that is not in the table is not “about average”. It is unknown.</Prose>
<Prose><strong>Labels in the target language may have chosen the model.</strong> In that mBERT row, a different model was picked for each language, with labelled examples of that very language. By the strict meaning of section 1, this is not zero-shot. It matters more than one would think. Keung and colleagues trained mBERT ten times in the same way, with other random numbers. On English the ten runs lay within 0.9 points. On French topics they lay 15.0 points apart. If you pick the run with French labels, you report the lucky one. If you pick it with English labels, you hardly know which one you got. Several runs and their spread are the honest report.</Prose>
<Prose><strong>The test texts were translated.</strong> XNLI’s test sentences were written in English and then translated by professionals. Translated sentences may be easier than those a speaker would write, or odder, and they talk about what English speakers wrote about. So a good score is no promise for real messages.</Prose>
<Prose>Such a table is also the place for the rivals of section 1. The authors of XLM-R tested the first route too: translate the test into English and let an English model of the same family read it. That model is 2.2 points better than the large XLM-R in English itself. On the translated texts XLM-R is 1.2 points ahead in French, 7.2 in Swahili and 7.0 in Urdu. The translations came with XNLI, which was published in 2018. A better one may turn this around, so test this route again when you need it.</Prose>
<Prose>Tests of language models that answer in many languages have their own problems, and three planned lessons treat them: MMLU-ProX: Multilingual Advanced Evaluation, M-IFEval: Multilingual Instruction Following, and Multilingual Consistency (MLC) & Mother-Tongue Effect (MTE).</Prose>
<FlowCheck prompt="A model’s average over 20 languages rises from 70 to 72 in a new version. What else do you need to know before you switch?">Each language’s change, above all for your languages: an average can rise while one language falls by ten points. Also the spread over several training runs, because two points may be less than that, and which labels were used to pick the version.</FlowCheck>

<H2>{"7. A plan for a language with little data"}</H2>
<Prose>A language is called <strong>low-resource</strong> when little text or few labels are available <em>to us</em> for this task. It says nothing about the language or the people who speak it.</Prose>
<Prose>So the plan starts with them, before any model:</Prose>
<ul>
<li>Who speaks and writes this language, in which script and which variety?</li>
<li>What do they want from the tool, and do they want one?</li>
<li>Who among them will check its answers, and are they paid for it?</li>
<li>Who agreed to the use of the texts we train on?</li>
<li>What does a wrong answer cost the person who gets it?</li>
</ul>
<Prose>For the help desk this can end the project early. If a message about an unpaid bill is sorted wrongly, someone may lose their electricity. Then the Swahili messages go to a person until a test says otherwise. If the answers allow a tool, take the following steps in this order and stop as soon as the test says it is good enough.</Prose>
<ol>
<li><strong>Make a test first.</strong> Speakers sort a few hundred real messages. Keep them closed, and use them only for the last question: is it good enough? Take a second, separate set for all choices, and say that you had it.</li>
<li><strong>Look at the pieces.</strong> Run the vocabulary over real texts. If the script is missing, most of the text becomes the “unknown” sign, and no further training of the encoder will help.</li>
<li><strong>Try the cheap routes.</strong> Zero-shot transfer, translating the message, and a plain word classifier trained on whatever labels exist.</li>
<li><strong>Collect a few labels</strong> and add them to the source labels.</li>
<li><strong>Let the encoder read more.</strong> Go on with the gap-filling task on texts of the target language, then train the classifier again.</li>
<li><strong>Change the model.</strong> Add new pieces, add a small trainable part for the language (an adapter), or take a model for a group of related or neighbouring languages.</li>
</ol>
<Prose>Each step has helped somewhere and failed somewhere else.</Prose>
<Table caption="Published evidence for the later steps" headings={['Step', 'Where it helped', 'Where it did not']} rows={[
  ['A few labels', 'Marking word classes with 10 target sentences: 13 to 15 points more on average', 'XNLI with 10 target examples: 0.0 (mBERT) and 0.4 (XLM-R) points; with 1,000 examples 2.2 and 2.5'],
  ['Other letters', 'Uyghur written in Latin letters: a gain of 16 points in finding the sentence structure (parsing) and of 20 in finding names', 'the same step made Arabic, Russian, Japanese and Mingrelian worse'],
  ['More reading', 'Maltese parsing 76.7 to 82.8, Irish 72.7 to 75.5', 'its cost: text that you may use, and computing time'],
  ['99 new pieces on top', 'Maltese 82.8 to 83.5, Irish 75.5 to 76.2', 'the extra gain was below one point'],
  ['Adapters', 'finding names in 16 languages: 32.6 to 38.2 on average, against 35.2 for more reading alone', '38 is still a low score; the average hides which languages gained'],
]} />
<Prose>For the last step, a small model can be enough. AfriBERTa was trained on less than 1 GB of text in eleven African languages, and its authors found it as good as XLM-R on several tests and better on some. For topics there is SIB-200, a free test with 205 languages. XLM-R, trained on its English labels, gets 92.1 in English and 69.1 on average over all languages. Look up yours before you plan. (<a href={topic('contextual-embeddings-elmo-bert-variants')}>Contextual Embeddings</a> compares newer encoders. The newest multilingual one we found in December 2026 is mmBERT, from September 2025, trained on 1,833 languages. It changes in three stages how evenly the languages are drawn, so that those with little text come up more often towards the end. Section 5 explains such drawing.)</Prose>
<H3>{"What are a few labels worth?"}</H3>
<Prose>Back to the constructed twin and the same test articles. Suppose that speakers have labelled some texts of B. One line uses A’s 4,000 labels, 100 known words and the new labels. The other uses the new labels alone, on B’s own word vectors.</Prose>
<LabelsFigure />
<Table caption="The same results in %, constructed language B" headings={['Labels in B', 'Together', 'B’s labels alone']} rows={[['0', '82.5', '—'], ['20', '82.5', '65.3'], ['100', '82.9', '79.5'], ['500', '83.6', '82.7'], ['2,000', '84.4', '84.3']]} />
<Prose>With no label in B, A’s labels and 100 known words give 82.5%. Twenty labels alone give 65.3%, a hundred 79.5%. Five hundred alone give 82.7%, so they do about as well as A’s labels and the 100 words without any label in B. Used together at this point they still give 0.9 points more, 83.6%. With 2,000 labels B needs almost no help: 84.3% alone and 84.4% together. So the source language is worth most at the start. (Even the line “alone” rests on 30,000 unlabelled texts of B, from which its word vectors were made.)</Prose>
<Prose>These numbers belong to the twin. For real languages the table above shows how much it depends on the task: ten sentences helped a lot with word classes and hardly at all with XNLI. The way to find out is the same, though. Label a few, compare “together” with “alone”, and stop using the source language when it adds nothing.</Prose>
<Prose>Stopping is also a result. If the test says no after step 5, keep the person and say so. The labels and texts collected so far still belong to the people who gave them, and they are worth more than another month of training.</Prose>

<H2>{"8. Practice"}</H2>
<section className="lesson-exercises">
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two villages, one table — warm-up"}</H3>
<Prose>Two made-up languages, Omi and Rell, share one table of pieces. An Omi text reads “tolu bana 7 seri”, a Rell text “bana 7 kesh tolu”. In both languages “tolu” means boat. “Bana” means river in Omi and Tuesday in Rell. “Seri” and “kesh” both mean fish. How many rows does the table need for these texts? Which shared rows help, which misleads, and which help is missing?</Prose>
<details><summary>Hint</summary><Prose>Count spellings, not meanings.</Prose></details>
<details><summary>Solution</summary><Prose>Five rows: tolu, bana, 7, seri, kesh. “Tolu” and “7” help, because they mean the same in both. “Bana” misleads: what the model learns about rivers in Omi also changes Tuesdays in Rell. The missing help is between “seri” and “kesh”. They mean the same and have two rows, so only their neighbours can bring them together.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Praise and complaints — core"}</H3>
<Prose>Reviews in language A lie at (5, 1) and (5, 3) for praise and at (1, 1) and (1, 3) for complaints. The rule is: praise if <M>{"x"}</M> is above 3. In language B praise lies at (11, 2) and (9, 2), complaints at (11, −2) and (9, −2). How many B reviews does the rule get right as it is? How many after centring both languages? You also learn that B’s (11, 2) belongs to A’s (5, 1). Which turn follows, and how many are right then?</Prose>
<details><summary>Hint</summary><Prose>The mean of A is (3, 2), so the rule after centring is: praise if <M>{"x"}</M> is above 0. Centre the known pair as well.</Prose></details>
<details><summary>Solution</summary><Prose>As it is, all four have <M>{"x"}</M> above 3 and are called praise: 2 of 4. The mean of B is (10, 0). After centring, praise lies at (1, 2) and (−1, 2), complaints at (1, −2) and (−1, −2). The rule <M>{"x"}</M> above 0 gets one of each right: again 2 of 4. The known pair becomes (1, 2) in B and (2, −1) in A. A quarter turn clockwise does this: (<M>{"x"}</M>, <M>{"y"}</M>) goes to (<M>{"y"}</M>, −<M>{"x"}</M>). The other praise goes from (−1, 2) to (2, 1), the complaints to (−2, −1) and (−2, 1). All four are right. One pair was enough only because we took it for granted that B is turned and not mirrored. A second pair would check that.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Read the small print — core"}</H3>
<Prose>A report says: “Our classifier was trained on English only and reaches 78% on Turkish tweets, zero-shot. We trained for ten rounds and kept the round that did best on 300 labelled Turkish tweets. We centred both languages with 5,000 unlabelled tweets each. We report the best of six runs.” Which of these steps break the claim, which do not, and how should the report read?</Prose>
<details><summary>Hint</summary><Prose>For each step ask: did a Turkish label have a say?</Prose></details>
<details><summary>Solution</summary><Prose>Keeping the round with 300 labelled Turkish tweets breaks it: Turkish labels chose the model. “Best of six” breaks it too, if “best” was judged on Turkish, and it reports luck in any case. Centring uses Turkish texts but no labels, so it is allowed; it should be mentioned, and the two samples should have a similar mix of topics. A fair report would choose the round with English labels, give all six Turkish results or their mean and spread, and say that unlabelled Turkish texts were used. Another honest way is to keep the 300 labels, drop the word “zero-shot”, and compare with a model that is trained on these 300 as well. Other wordings are fine if they name the labels and the choice between runs.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Which test tells them apart? — core"}</H3>
<Prose>A two-language encoder is trained on Polish and Czech. A topic classifier trained on Polish gets 71% in Czech, with four equally frequent topics. One person says: “That is because of shared names and similar spelling.” Another says: “It is because words keep the same company.” You may train the encoder once more with a changed Czech training text. Three changes are offered: (a) twice as much Czech text, (b) every Czech letter replaced by a sign that Polish does not have, (c) the words of all Czech training sentences put in random order. The Czech test texts get the same letters as the training text. Which would you pick, and what would each person expect?</Prose>
<details><summary>Hint</summary><Prose>A useful test is one for which the two people expect different results.</Prose></details>
<details><summary>Solution</summary><Prose>Not (a): both can explain a gain. (b) removes spelling and keeps the company. The first person expects a fall to about 25%, the second expects little change. (c) removes the company and keeps the spelling, so the expectations are reversed. Both separate the two views; (b) is the direct test of the first claim and (c) of the second. With one training, take the one whose claim you doubt most, and say that a middle result is possible: both causes may play a part, and then only both tests together show how much. One training with one set of random numbers is thin evidence. Repeat it if you can.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A large and a small collection — core, after section 5"}</H3>
<Prose>A collection has 128 GB in one language and 0.5 GB in another. Shares are raised to the power 0.25 before drawing. How many times as often is the larger language drawn? How many times as often is each part of the smaller text read? A colleague says: “So the smaller language has the effect of 32 GB.” What do you answer?</Prose>
<details><summary>Hint</summary><Prose><M>{"256=4^4"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The ratio is 256. The larger language is drawn <M>{"256^{0.25}=4"}</M> times as often. Each part of the smaller text is read 256/4 = 64 times as often. The colleague has multiplied 0.5 GB by 64. The reading time is that of 32 GB beside the 128, but the words, names and sentences are still those of 0.5 GB. What does not occur in them cannot be learned from the 64th reading, and the encoder may begin to know this text by heart. (Both numbers take file size for amount of text.)</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A clinic’s message line — core"}</H3>
<Prose>A clinic wants to mark urgent messages. Two models were tested with 200 real messages per language. Half of the clinic’s messages are in English, 25% in Spanish, 15% in Vietnamese, 10% in Somali. Compute both averages for each model: plain, and weighted by the clinic’s shares. What do you advise?</Prose>
<Table caption="Accuracy in %, urgent or not urgent" headings={['Model', 'English', 'Spanish', 'Vietnamese', 'Somali']} rows={[['K', '93', '89', '86', '56'], ['L', '84', '81', '79', '72']]} />
<details><summary>Hint</summary><Prose>There are two possible answers. What would guessing give?</Prose></details>
<details><summary>Solution</summary><Prose>Plain: K 81.0, L 79.0. Weighted: K 46.5 + 22.25 + 12.9 + 5.6 = 87.25, L 42 + 20.25 + 11.85 + 7.2 = 81.3. Both averages prefer K. But in Somali K is right 56% of the time, which is little better than guessing if half the messages are urgent. One in ten patients would get a coin toss, and no average shows it. A good answer names this first. Possible advice: K for three languages and a person for Somali; or L for Somali with a person who checks it, since 72% is not safe either. It should also ask for missed urgent messages separately from false alarms, because accuracy counts them the same, and for the uncertainty: with 200 messages, a score of 56 can be off by about 7 points.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The average over languages — core"}</H3>
<Prose>This function is meant to give “the average over languages”. The test holds 900 English messages, 810 of them answered correctly, and 100 Swahili messages, 40 of them correct. What does it return, what should it return, and how do you change it? What should the report show besides?</Prose>
<CodeBlock language="python" filename="average_score.py">{`def average_over_languages(rows):
    """rows: one (language, correct) pair per message, correct is True or False"""
    return sum(correct for _, correct in rows) / len(rows)`}</CodeBlock>
<details><summary>Hint</summary><Prose>Who has the most votes in this sum?</Prose></details>
<details><summary>Solution</summary><Prose>It returns 850/1000 = 0.85. It averages over messages, so English has nine votes out of ten. The average over languages is (0.90 + 0.40)/2 = 0.65.</Prose>
<CodeBlock language="python" filename="average_score_fixed.py">{`def accuracy_by_language(rows):
    groups = {}
    for language, correct in rows:
        groups.setdefault(language, []).append(correct)
    return {language: sum(g) / len(g) for language, g in groups.items()}

def average_over_languages(rows):
    scores = accuracy_by_language(rows).values()
    return sum(scores) / len(scores)`}</CodeBlock>
<Prose>Even 0.65 describes neither language. The report should show the dictionary itself, the lowest entry and the number of messages behind each.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Thirty megabytes — stretch"}</H3>
<Prose>A radio station broadcasts in a language that is on no model’s list. It has 30 MB of transcripts and 200 programmes sorted into six subjects by its own staff. It wants the remaining 9,000 programmes sorted. Write a plan with a point at which you would stop.</Prose>
<details><summary>Hint</summary><Prose>200 labels have to serve two purposes. And ask what a wrong subject costs here.</Prose></details>
<details><summary>Solution</summary><Prose>Many plans are good. Check yours against this list. <strong>People:</strong> the staff decide what the subjects mean and who checks; the speakers in the recordings may need to be asked before their words train a model. <strong>Test:</strong> part of the 200 is kept closed, for instance 100, chosen so that all six subjects occur; with 100 programmes a score can be off by seven to ten points, so more labels are worth asking for. <strong>Pieces:</strong> how many signs does the vocabulary not know, and how many pieces does a word need? <strong>First tries:</strong> always the most common subject; a word classifier on the other 100, which needs no pretrained model; zero-shot from a language with labelled news, if subjects can be matched. <strong>Then:</strong> both kinds of labels together; more gap-filling on the 30 MB; new pieces. <strong>Choices</strong> by cross-validation inside the open 100, never with the closed ones. <strong>Stop:</strong> a number agreed with the staff beforehand, for example “at least 85%, and no subject below 70%”. If the plain word classifier reaches it, stop there. If nothing does, use the model only to put programmes in an order for the staff, or not at all. A wrong subject is a nuisance here, not a danger, so a list that staff can correct may be good enough earlier.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/">Jurafsky and Martin, Speech and Language Processing</a>, free online, draft of August 2026. Chapter 9 treats masked encoders and their multilingual versions, including the “accent” that a dominant language leaves in the others. Read it after section 5.</li>
<li><a href="https://arxiv.org/abs/1911.02116">Conneau and colleagues (2020), Unsupervised Cross-lingual Representation Learning at Scale</a>. The paper of XLM-R. Read the table of fifteen languages first, then the part on what more languages cost.</li>
<li><a href="https://arxiv.org/abs/2309.07445">Adelani and colleagues (2024), SIB-200</a>. Topics in 205 languages. Its test set is free (CC BY-SA 4.0), so you can repeat the experiment of this lesson with real languages.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>What the languages share: <a href="https://arxiv.org/abs/1912.07840">Karthikeyan and colleagues (2020)</a>, Tables 1 to 3; <a href="https://aclanthology.org/2020.acl-main.536/">Conneau, Wu and colleagues (2020)</a>, section 4; <a href="https://aclanthology.org/2020.emnlp-main.358/">Dufter and Schütze (2020)</a>, Tables 1 and 2.</li>
<li>Little text: <a href="https://aclanthology.org/2020.repl4nlp-1.16/">Wu and Dredze (2020)</a>, sections 4 and 5. XLM-R’s text sizes are in its Table 6.</li>
<li>Measuring: <a href="https://aclanthology.org/2020.emnlp-main.40/">Keung and colleagues (2020)</a>, Tables 2 and 3. The XNLI scores are from Table 1 of the XLM-R paper.</li>
<li>Steps of the plan: <a href="https://aclanthology.org/2020.emnlp-main.363/">Lauscher and colleagues (2020)</a>, Table 4; <a href="https://aclanthology.org/2021.naacl-main.38/">Muller and colleagues (2021)</a>; <a href="https://aclanthology.org/2020.findings-emnlp.118/">Chau and colleagues (2020)</a>, Table 2; <a href="https://aclanthology.org/2020.emnlp-main.617/">Pfeiffer and colleagues (2020)</a>, Table 2; <a href="https://aclanthology.org/2021.mrl-1.11/">Ogueji and colleagues (2021)</a>: AfriBERTa.</li>
<li><a href="https://arxiv.org/abs/2509.06888">Marone and colleagues (2025)</a>: mmBERT.</li>
<li>German words: Wiktionary, <a href="https://en.wiktionary.org/wiki/Gift">Gift</a> and <a href="https://en.wiktionary.org/wiki/Hotel">Hotel</a>.</li>
<li>Sentences for the count of signs: <a href="https://github.com/facebookresearch/flores">FLORES-200</a>, NLLB Team, CC BY-SA 4.0; <a href="/learn-code/vocabulary-design-multilingual-tokenization/flores_sample_provenance.md">about the sample</a>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a> and <a href={files + 'data-provenance.md'}>about the texts and the test</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now name three routes from one language to another and say what zero-shot forbids; tell a move from a turn and repair each; learn a turn from known pairs and test it against the pairs alone; say what published tests found about shared words, order and layers; compute how often a small text is reread; read a table by language; and plan for a language with little data, with a point to stop.</Prose>
<Prose>Related lessons: <a href={topic('machine-translation-cross-lingual-transfer')}>Machine Translation & Cross-Lingual Transfer</a> writes the message in another language. <a href={topic('contextual-embeddings-elmo-bert-variants')}>Contextual Embeddings</a> looks inside the vectors of an encoder. <a href={topic('active-learning')}>Active Learning</a> asks which messages to label next. <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a> explains the intervals used here.</Prose>
</section>
</div> };
