import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AnalogyFigure, AnatomyFigure, FewLabelsFigure, LeanFigure, LookupFigure, PiecesFigure, RatioFigure, ShortenFigure, SmallCorpusFigure, TargetFigure, TwoDirectionsFigure, UpdateFigure, WindowFigure } from '../../components/lesson-labs/word-embeddings-reading-flow/WeFigures.jsx';
import { AnalogyLab, BackgroundLab, BalanceLab, NeighbourLab, PiecesLab, PullLab, sentenceList } from '../../components/lesson-labs/word-embeddings-reading-flow/WeLabs.jsx';
import { Table } from '../../components/lesson-labs/word-embeddings-reading-flow/WeShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/word-embeddings/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-a-word-number-says-nothing-about-the-word", "1. A word number says nothing about the word"], ["2-describe-a-word-by-its-neighbours", "2. Describe a word by its neighbours"], ["3-count-surprise-not-frequency", "3. Count surprise, not frequency"], ["4-learn-the-vectors-from-guesses-skip-gram", "4. Learn the vectors from guesses: skip-gram"], ["5-noise-words-settings-and-cbow", "5. Noise words, settings and CBOW"], ["6-what-negative-sampling-aims-for", "6. What negative sampling aims for"], ["7-glove-fit-the-counts-directly", "7. GloVe: fit the counts directly"], ["8-fasttext-build-a-word-from-its-pieces", "8. FastText: build a word from its pieces"], ["9-test-the-vectors", "9. Test the vectors"], ["10-what-a-small-corpus-can-show", "10. What a small corpus can show"], ["11-bias-in-the-vectors", "11. Bias in the vectors"], ["12-when-a-fixed-table-is-enough", "12. When a fixed table is enough"], ["13-practice", "13. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Word Embeddings (Word2Vec, GloVe, FastText)', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="wemb-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The dot product and the length of a vector, as in Vectors, Matrices & Tensor Operations; the sigmoid, the log loss and a gradient step, as in Linear & Logistic Regression. Section 3 uses a truncated SVD once, from Matrix Decompositions.">Give every word a short list of numbers learned from the words around it, understand exactly what the training asks for, and find out what the result can and cannot tell you.</LessonIntro>

<Prose>You sort incoming messages by topic. One about coffee prices was labelled, one about tea prices was not. To a program that numbers its words, “coffee” and “tea” are as different as “coffee” and “stadium”, so what it learned from the first message says nothing about the second. This lesson builds word numbers that carry over, and then asks how far to trust them.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 5, 8, 9, 11 and 12. Sections 6, 7 and 10 go deeper: what the training aims for, a second way to get there, and how much depends on the amount of text.</Prose>

<H2>{"1. A word number says nothing about the word"}</H2>
<Prose>A program keeps its words in a numbered list. In the news texts used in this lesson, “coffee” is word 4,215 and “nurse” is word 14,603. The list is sorted by how often each word occurs, and counting starts at 0. A nurse is not three and a half times a coffee. The number is only a place in the list.</Prose>
<Prose>To stop a model from calculating with such a number, the usual first step is a <strong>one-hot vector</strong>: one entry per word in the list, all 0 except a single 1 at the word’s place. That is honest, but empty. The dot product of any two different one-hot vectors is 0, so “coffee” is exactly as far from “tea” as from “stadium”. With 26,783 words, each vector also has 26,783 entries.</Prose>
<Prose>What we want is a <strong>word embedding</strong>: a short vector per word, in which words that are used alike get similar numbers. Stored together, these vectors form a table.</Prose>
<LookupFigure />
<Prose>Each word owns one row. The 1 in the one-hot vector points at the row to take, so looking up a word is the same as multiplying the one-hot vector by the table. The numbers here are made up to show the shape. In a real table there are <M>{"V"}</M> rows, one per word in the list, and <M>{"d"}</M> columns, often 100 to 300.</Prose>
<Prose>The table is easy to store and quick to read. The question is where useful numbers come from. Nobody can write down 100 properties for each of 26,783 words. But we do have a lot of text in which people have used those words.</Prose>

<H2>{"2. Describe a word by its neighbours"}</H2>
<Prose>Read these seven sentences:</Prose>
<ol>{sentenceList.map(line => <li key={line}>{line}</li>)}</ol>
<Prose>If you had never seen the word “tea”, you could still say something about it: people drink it, it can be hot or cold, and it goes with meals. You would say almost the same about “coffee”. The words around a word tell you how it is used. That is the whole idea behind word embeddings.</Prose>
<Prose>Turn it into numbers by counting. Take one word as the <strong>centre</strong> and look at the words up to <M>{"m"}</M> places before and after it, the <strong>window</strong>. Every word inside is a <strong>context word</strong>. Do this at every place in the text and count who meets whom.</Prose>
<WindowFigure />
<Prose>The strip shows one centre, “tea” in the first sentence, with a window of <M>{"m=2"}</M>. Below it stand the totals over all seven sentences for four words. (In the full table each word has a row, with all 19 words as columns; here four rows are turned upright to fit.) Write <M>{"\\#(w,c)"}</M> for the count of context word <M>{"c"}</M> around centre word <M>{"w"}</M>.</Prose>
<Prose>Compare the first two columns. Tea and coffee never stand near each other, yet their counts are nearly the same, because they keep the same company. Car and van share some neighbours. Tea and car share only “at”.</Prose>
<Prose>One number sums up such a comparison: the <strong>cosine</strong>, which is the dot product divided by both lengths.</Prose>
<Equation>{"\\cos(x,y)=\\frac{x\\cdot y}{\\lVert x\\rVert\\,\\lVert y\\rVert}"}</Equation>
<Prose>It is 1 when two lists point the same way, whatever their size, and 0 when they share nothing. Over all 19 columns, tea and coffee have 11 in the dot product and a length of <M>{"\\sqrt{12}"}</M> each, so the cosine is <M>{"11/12=0.917"}</M>. For car and van it is 0.577, for tea and car 0.167.</Prose>
<Prose>So there are two ways for words to be related. Words that stand side by side, like “hot” and “tea”, are related <strong>directly</strong>. Words that share neighbours, like “tea” and “coffee”, are related at <strong>second hand</strong>. Embeddings are mostly about the second kind.</Prose>
<Prose><strong>What makes two words similar if they never meet?</strong> Choose two words, look for filled bars on both sides, and then change the window.</Prose>
<NeighbourLab />
<Prose>With a window of 1, tea and coffee have exactly the same neighbours and a cosine of 1. With a window of 3, “old” comes out closer to “car” than “van” does. Neither is a fact about English. Seven sentences are enough to show the idea and far too few to trust a number.</Prose>
<Prose>There is a second problem. “At” meets tea twice, more than “hot” or “cold” does. But “at” meets nearly everything. High counts with common words say little.</Prose>

<H2>{"3. Count surprise, not frequency"}</H2>
<Prose>A better question than “how often do they meet?” is “how much more often than by chance?” Tea has 8 neighbours in all. Of the 138 neighbours counted in the seven sentences, 15 are “at”. If neighbours were dealt out at random, tea would get <M>{"8\\cdot 15/138=0.87"}</M> of them. It got 2, which is 2.3 times as many. “Breakfast” is only 2 of the 138, so tea should get 0.12 of it and got 1: 8.6 times as many. Breakfast is the more telling neighbour, though its count is lower.</Prose>
<Prose>The logarithm of this ratio is called <strong>pointwise mutual information</strong>, or PMI:</Prose>
<Equation>{"\\operatorname{PMI}(w,c)=\\ln\\frac{\\#(w,c)\\;N}{\\#(w)\\;\\#(c)}"}</Equation>
<Prose>Here <M>{"\\#(w)"}</M> is the total of the word’s row, <M>{"\\#(c)"}</M> the total of the context’s column, and <M>{"N"}</M> the total of the whole table. PMI is 0 when a pair is as common as chance, positive when it is more common, negative when it is rarer. For tea it is 0.83 with “at” and 2.15 with “breakfast”. (With the natural logarithm the unit is the nat. <a href={topic('mutual-information-information-bottleneck')}>Mutual Information & Information Bottleneck</a> measures the same thing in bits.)</Prose>
<Prose>PMI has its own weakness. Two rare words that meet once by accident get an enormous value, since almost nothing was expected. And a pair that never meets would get minus infinity. Two common repairs are used below. Context totals are raised to the power 0.75, which makes rare contexts count as less rare than they are. And negative values and empty cells become 0, which leaves <strong>positive PMI</strong>.</Prose>
<Prose>One thing is still missing: the vectors are as wide as the word list. Many columns say nearly the same, though. “Hot” and “cold” both mark drinks. A truncated <a href={topic('matrix-decompositions-svd-qr-cholesky-lu')}>singular value decomposition</a> finds the few directions that capture most of the table, and keeps only those.</Prose>
<ShortenFigure />
<Prose>Each table has one row and one column for each of the 19 words. The cells filled on the first are filled on the second, apart from a few that became 0. But there brightness means surprise: rare partners shine and common ones fade. The plane gives each of the 19 words just two numbers. Tea and coffee end up in one region, car and van side by side in another. Nobody told the program about drinks or vehicles.</Prose>
<H3>{"The same on real text"}</H3>
<Prose>Now to the text used in the rest of the lesson: 120,000 short news texts, the training file of the AG News collection, gathered around 2004. Every vector in this lesson, and every mention of “all texts”, means this file only; the collection’s separate test file is kept for section 12. The cleaning recipe turns capitals into small letters and keeps only runs of the letters a to z, so numbers and the difference between “Apple” and “apple” are lost. Texts that come out identical are kept once, which leaves 119,599. Words seen fewer than 5 times are dropped, because so few examples teach too little. The licence of the texts is not known, so this page shows counts and single words from them, never a sentence.</Prose>
<Program file="counts_pmi_svd.py" />
<Output file="counts_pmi_svd.py output">{`seven sentences: 19 words, 138 counts
 tea and coffee stand together 0 times, cosine of their rows 0.917
 car and van    stand together 0 times, cosine of their rows 0.577
 tea and car    stand together 0 times, cosine of their rows 0.167
surprise of (tea, at) = 0.833 nats
surprise of (tea, hot) = 0.768 nats

news texts, window 1: 2,022,047 non-empty cells, 0.3% of the table
   baghdad: falluja gaza fallujah najaf jerusalem
 microsoft: novell aol sun oracle google
  football: soccer basketball bagshot club english

news texts, window 5: 8,460,659 non-empty cells, 1.2% of the table
   baghdad: guardsmen iraqi insurgents mosul iraqis
 microsoft: windows updates msft browser ziff
  football: coach coaches coaching soccer english

news texts, window 10: 13,081,174 non-empty cells, 1.8% of the table
   baghdad: iraqis guardsmen iraqi insurgents mosul
 microsoft: msft windows ziff redmond techweb
  football: coaches coach athletic english soccer`}</Output>
<Prose>With 26,783 words the table has 717 million cells, and at a window of 5 only 1.2% of them are filled. The vectors kept from it have 100 numbers each. The neighbours make sense, and they date the text: these are the words of the Iraq war and of the software companies of 2004.</Prose>
<Prose>The window decides which kind of similar you get. With one word on each side, “microsoft” is close to other companies. With ten, it is close to its own products and people. A narrow window sees which words can fill the same place in a sentence; a wide one sees what a text is about. These three words were picked as examples, so here is a count for all 30 countries on a fixed list: of a country’s ten nearest words, 63% are country names with a window of 1 and 3% with a window of 10.</Prose>

<H2>{"4. Learn the vectors from guesses: skip-gram"}</H2>
<Prose>Counting needs the whole table before the first vector appears. In 2013 Tomas Mikolov and colleagues published <strong>word2vec</strong>, which works the other way round. It starts with short random vectors, reads through the text, and at each word nudges the vectors so that they get a little better at guessing the neighbours. This version, one centre word guessing its neighbours, is called <strong>skip-gram</strong>.</Prose>
<Prose>Each word gets two vectors: <M>{"v_w"}</M> for when it is the centre and <M>{"u_c"}</M> for when it is a context word. Why two? A word hardly ever stands next to itself. With a single table the score of a word with itself would be its squared length, which is always positive, so the model would claim that it does.</Prose>
<Prose>The match between a centre and a context word is their dot product, the <strong>score</strong> <M>{"x=v_w\\cdot u_c"}</M>. To turn scores into a guess, one could compare the true neighbour with every other word in the list, using a softmax:</Prose>
<Equation>{"p(c\\mid w)=\\frac{e^{\\,v_w\\cdot u_c}}{\\sum_{c'=1}^{V}e^{\\,v_w\\cdot u_{c'}}}"}</Equation>
<Prose>That is correct and slow: the sum runs over all 26,783 words, for each of the millions of neighbours in the text. <strong>Negative sampling</strong> asks an easier question. Take the true pair, tea and hot. Draw a few other words at random, say “van”, and ask about each pair: is this a real pair from the text, or did I make it up? That is a yes-or-no question, and logistic regression answers those.</Prose>
<AnatomyFigure />
<Prose>On one side the row of the centre word is picked, on the other the row of a real neighbour and the row of a <strong>noise word</strong>. Each pair gives one score. The sigmoid <M>{"\\sigma(x)=1/(1+e^{-x})"}</M> squeezes it between 0 and 1, and the goal is 1 for the real pair and 0 for the noise. With <M>{"k"}</M> noise words <M>{"n_1,\\dots,n_k"}</M> the loss for one real neighbour is the sum of <M>{"k+1"}</M> log losses:</Prose>
<Equation>{"L=-\\ln\\sigma(v_w\\cdot u_c)-\\sum_{i=1}^{k}\\ln\\sigma(-v_w\\cdot u_{n_i})"}</Equation>
<H3>{"One step by hand"}</H3>
<Prose>Take vectors with two numbers, one noise word and a learning rate of <M>{"\\eta=0.5"}</M>: tea <M>{"v=(0.5,-0.2)"}</M>, hot <M>{"u=(0.4,0.1)"}</M>, van <M>{"u=(0.3,0.6)"}</M>.</Prose>
<ol>
<li><strong>Scores.</strong> Tea with hot: <M>{"0.5\\cdot0.4-0.2\\cdot0.1=0.18"}</M>. Tea with van: <M>{"0.5\\cdot0.3-0.2\\cdot0.6=0.03"}</M>.</li>
<li><strong>Misses.</strong> A miss is the sigmoid minus the goal. Real pair: <M>{"0.545-1=-0.455"}</M>. Noise pair: <M>{"0.507-0=0.507"}</M>.</li>
<li><strong>Move the context vectors.</strong> Each moves by <M>{"-\\eta\\cdot\\text{miss}\\cdot v"}</M>. Hot moves towards tea, to <M>{"(0.514,0.054)"}</M>. Van moves away from it, to <M>{"(0.173,0.651)"}</M>.</li>
<li><strong>Move the centre vector.</strong> Its slope adds up both pairs: <M>{"-0.455\\cdot(0.4,0.1)+0.507\\cdot(0.3,0.6)=(-0.030,0.259)"}</M>. Tea moves to <M>{"(0.515,-0.329)"}</M>.</li>
</ol>
<UpdateFigure />
<Prose>The real pair’s score rose from 0.18 to 0.25, the noise pair’s fell from 0.03 to −0.13, and the loss went from 1.315 to 1.210. Training is this step, repeated for every neighbour in the text. A word is pulled towards the contexts it meets and pushed away from random ones, and two words with the same contexts are pulled to similar places.</Prose>
<Prose><strong>What does one step do to the three vectors?</strong> Take single steps and watch the two scores. Then start again with a higher learning rate.</Prose>
<PullLab />
<Prose>Every step lowers the loss. Later steps do less and less, because a pair that is nearly right has a small miss. Here even a rate of 10 looks fine: one step brings the loss from 1.315 to 0.014. That is only because these three vectors want nothing else. In a text, “hot” is a real neighbour of “tea” in one place and a noise word in the next. Take the two in turn, from the same start: at a rate of 0.1 the score stays between 0.17 and 0.20, at a rate of 10 it goes to 6 and then to 471. This is why the program starts at 0.025 and lowers the rate as it reads.</Prose>
<Program file="skipgram.py" />
<Prose><Id>{"push_and_pull"}</Id> is the step above, done for thousands of pairs at once. The rest of the file walks through the text and draws the noise words. Three passes over the 4.4 million words, with 100 numbers per vector, end like this for seed 0. (A seed is the number that fixes the random starting vectors and all the random draws. Another seed gives another run on the same text.)</Prose>
<Output file="skipgram.py output, seed 0">{` 15% done, average loss of the last 2,000 batches 2.927
 29% done, average loss of the last 2,000 batches 2.512
 44% done, average loss of the last 2,000 batches 2.391
 58% done, average loss of the last 2,000 batches 2.331
 73% done, average loss of the last 2,000 batches 2.289
 88% done, average loss of the last 2,000 batches 2.259
finished in 400 s
saved skipgram-0 with 26,783 words and 100 numbers each`}</Output>
<Prose>The time depends on the computer and on what else it is doing. Only the centre vectors <M>{"v"}</M> are used afterwards.</Prose>
<FlowCheck prompt="Tea and coffee are never drawn together as a real pair. Why do their vectors end up close?"><Prose>Each is pulled towards the vectors of its own contexts, and those are mostly the same: drink, hot, cold, at, lunch. Two vectors that must score high with the same context vectors, and low with the same random ones, are pushed to similar places.</Prose></FlowCheck>

<H2>{"5. Noise words, settings and CBOW"}</H2>
<Prose>The program has a handful of settings. Each answers a practical question.</Prose>
<Prose><strong>Which noise words?</strong> Drawn evenly from the list, nearly all would be rare words, and the task would be easy: a common word would nearly always be a real one. Drawn by frequency, a few very common words would take most of the draws. The word2vec authors tried several choices and settled on something in between, the frequency raised to the power 0.75:</Prose>
<Equation>{"P_n(c)=\\frac{\\text{count}(c)^{0.75}}{\\sum_{c'}\\text{count}(c')^{0.75}}"}</Equation>
<Prose>In the news texts “said” occurs 20,164 times and “nurse” 16 times, 1,260 times less often. As noise, “said” is drawn only 212 times as often. This is the same power that tamed rare contexts in section 3. Section 6 shows why it turns up in both places.</Prose>
<Prose><strong>What if a noise word is a true neighbour?</strong> It happens, and it is fine. Nobody checks. A pair that is common in the text is pulled together far more often than it is pushed apart by accident.</Prose>
<Prose><strong>How many?</strong> The word2vec authors found 5 to 20 noise words useful for small collections and 2 to 5 enough for large ones. This lesson uses <M>{"k=5"}</M>.</Prose>
<Prose><strong>What about words like “the”?</strong> They fill the windows and teach little. So before each pass, every occurrence of a word is kept only with probability <M>{"\\sqrt{t/f(w)}"}</M>, at most 1, where <M>{"f(w)"}</M> is the word’s share of the text and <M>{"t"}</M> a threshold. With <M>{"t=10^{-4}"}</M>, “said” is 0.46% of the text and is kept 15% of the time. “Coffee” is always kept. Dropping a word also brings its neighbours closer together, so the window reaches further. (The formula is the paper’s. The released word2vec program keeps slightly more: it adds <M>{"t/f(w)"}</M> to the root.)</Prose>
<Prose><strong>Do near and far neighbours count the same?</strong> No. For each centre word the program draws a reach between 1 and 5. The word next door is always inside, the fifth word only one time in five.</Prose>
<Table caption="The settings, their symbols and the options that set them" headings={['Setting', 'Here', 'gensim', 'fastText', 'Raise it when']} rows={[
  ['numbers per vector, d', '100', 'vector_size', '-dim', 'there is much more text'],
  ['window', '5', 'window', '-ws', 'topic matters more than role in the sentence'],
  ['noise words, k', '5', 'negative', '-neg', 'there is little text'],
  ['noise power', '0.75', 'ns_exponent', 'fixed; uses 0.5', 'rarely changed'],
  ['threshold, t', '0.0001', 'sample', '-t', 'common words matter for the task'],
  ['least count of a word', '5', 'min_count', '-minCount', 'rare words come out as nonsense'],
  ['passes', '3', 'epochs', '-epoch', 'there is little text'],
]} />
<H3>{"CBOW: turn the arrows round"}</H3>
<Prose>Word2vec has a second form. Instead of one word guessing each neighbour, the neighbours together guess the word in the middle. It is called <strong>CBOW</strong>, for continuous bag of words.</Prose>
<TwoDirectionsFigure />
<Prose>The vectors of the neighbours are averaged, and the average takes the place of <M>{"v_w"}</M> in the loss. Everything else, noise words included, stays the same. Skip-gram makes one decision per neighbour, CBOW one per centre word, so CBOW does less work on the same text. As an input, a rare word’s vector is always blended with those of its neighbours.</Prose>
<Prose>One detail surprises people who check the code. If <M>{"n"}</M> neighbours are averaged, each has a share of <M>{"1/n"}</M> in the result, so the exact slope for each is the slope of the average divided by <M>{"n"}</M>. The released word2vec program leaves out that division and hands every neighbour the whole slope. In effect it uses a learning rate <M>{"n"}</M> times as large for these vectors. <Id>{"skipgram.py --cbow"}</Id> does the same (no CBOW table was trained for this lesson), and the next program checks both statements against automatic differentiation.</Prose>
<Program file="one_step.py" />
<Output file="one_step.py output">{`before: scores 0.1800 and 0.0300, sigmoids 0.5449 and 0.5075, loss 1.3155
misses -0.4551 0.5075  slope for v [-0.0298  0.259 ]
new v [ 0.5149 -0.3295]  new real u [0.5138 0.0545]  new noise u [0.1731 0.6507]
after : scores 0.2466 and -0.1253, sigmoids 0.5613 and 0.4687, loss 1.2099
same slope from autograd: True
hot real, noise, real, noise at rate 0.1: scores 0.20, 0.17, 0.20, 0.17
hot real, noise, real, noise at rate  10: scores 6.00, 470.92, 470.92, 36625.33
CBOW, exact slope for each of 2 neighbours equals the whole slope divided by 2: True
real 40, noise 10: lowest loss at score +1.386, ln(real / noise) = +1.386
real 80, noise 10: lowest loss at score +2.079, ln(real / noise) = +2.079
real 10, noise 10: lowest loss at score +0.000, ln(real / noise) = +0.000
real  1, noise 10: lowest loss at score -2.303, ln(real / noise) = -2.303`}</Output>
<Prose>The first five lines are the step worked out above. The next two are the word “hot” taken in turn as a real neighbour and as noise. Then comes the check of the CBOW slope. The last four lines belong to the next section.</Prose>

<H2>{"6. What negative sampling aims for"}</H2>
<Prose><em>Deeper.</em> Each step pulls or pushes. After millions of steps, where does a score come to rest? The answer links the training of section 4 to the counting of section 3.</Prose>
<Prose>Follow one pair, a centre word <M>{"w"}</M> and a context word <M>{"c"}</M>, through one pass. It turns up as a real pair <M>{"\\#(w,c)"}</M> times. It also turns up as noise. Each of the <M>{"\\#(w)"}</M> real pairs of <M>{"w"}</M> brings <M>{"k"}</M> noise words, and a share <M>{"P_n(c)"}</M> of those is <M>{"c"}</M>, so about <M>{"k\\,\\#(w)\\,P_n(c)"}</M> times. The part of the loss that depends on this pair’s score <M>{"x"}</M> is</Prose>
<Equation>{"\\ell(x)=-\\#(w,c)\\,\\ln\\sigma(x)\\;-\\;k\\,\\#(w)\\,P_n(c)\\,\\ln\\sigma(-x)"}</Equation>
<Prose>The first term wants the score high, the second wants it low. <strong>Which score balances them?</strong> In this example <M>{"\\#(w)\\,P_n(c)=2"}</M>, so the pair is drawn as noise <M>{"2k"}</M> times.</Prose>
<BalanceLab />
<Prose>The lowest point moves up when the pair is seen more often and down when there are more noise words. With 0 sightings there is no lowest point. To find it exactly, set the slope to zero. The slope of <M>{"-\\ln\\sigma(x)"}</M> is <M>{"\\sigma(x)-1"}</M>, that of <M>{"-\\ln\\sigma(-x)"}</M> is <M>{"\\sigma(x)"}</M>, so</Prose>
<Equation>{"\\begin{aligned}\\#(w,c)\\,\\bigl(1-\\sigma(x)\\bigr)&=k\\,\\#(w)\\,P_n(c)\\,\\sigma(x)\\\\[4pt]\\frac{\\sigma(x)}{1-\\sigma(x)}=e^{x}&=\\frac{\\#(w,c)}{k\\,\\#(w)\\,P_n(c)}\\\\[4pt]x^{*}&=\\ln\\frac{\\#(w,c)}{\\#(w)\\,P_n(c)}-\\ln k\\end{aligned}"}</Equation>
<Prose>Now suppose the noise words are drawn by their share as context words, <M>{"P_n(c)=\\#(c)/N"}</M>. Then the first term is exactly the PMI of section 3, and <M>{"x^{*}=\\operatorname{PMI}(w,c)-\\ln k"}</M>. Omer Levy and Yoav Goldberg found this in 2014. Skip-gram never builds the table, but its dot products aim at the table’s surprises, moved down by a constant. With the power 0.75 in <M>{"P_n"}</M>, it aims at the version with 0.75 in the context totals, which is why the counting methods borrowed that repair.</Prose>
<Prose>Three conditions come with it. Each score must be free to take its own value, which 100 numbers per word cannot give to 717 million pairs, so the vectors settle for a compromise. The training must run until nothing moves. And the counts are those that training really sees, after common words were thinned out and far neighbours skipped. For a pair that is never seen, the target is minus infinity, and only the compromise and the end of training stop its score from falling.</Prose>
<Prose>So how close does a real run get? This program counts the pairs that training draws, computes each target, and compares it with the trained score.</Prose>
<TargetFigure />
<Program file="target_fit.py" />
<Output file="target_fit.py output">{`pairs drawn per pass: 12,355,849
seed  drawn per pass       cells  correlation  mean goal  mean score
0     0 to 1           8,110,786        0.263      -0.19       -1.61
0     1 to 5           3,517,461        0.218       0.83       -1.22
0     5 to 25            256,115        0.561       0.98       -0.36
0     25 or more          12,792        0.662       2.49        1.36
1     0 to 1           8,110,786        0.263      -0.19       -1.61
1     1 to 5           3,517,461        0.218       0.83       -1.22
1     5 to 25            256,115        0.559       0.98       -0.36
1     25 or more          12,792        0.661       2.49        1.36
2     0 to 1           8,110,786        0.262      -0.19       -1.61
2     1 to 5           3,517,461        0.218       0.83       -1.22
2     5 to 25            256,115        0.559       0.98       -0.35
2     25 or more          12,792        0.660       2.49        1.37
3     0 to 1           8,110,786        0.263      -0.19       -1.61
3     1 to 5           3,517,461        0.218       0.83       -1.22
3     5 to 25            256,115        0.559       0.98       -0.36
3     25 or more          12,792        0.663       2.49        1.35
4     0 to 1           8,110,786        0.262      -0.19       -1.61
4     1 to 5           3,517,461        0.218       0.83       -1.22
4     5 to 25            256,115        0.560       0.98       -0.36
4     25 or more          12,792        0.662       2.49        1.35`}</Output>
<Prose>Each dot is one pair of words, 250 in each panel. The program counted the pairs over six passes and took the average, so a pair can have less than one sighting per pass. The rare pairs were drawn less than once per pass, the common pairs 25 times or more. For common pairs, higher targets go with higher scores (correlation 0.66 for all five seeds). For rare pairs the link is weak (0.26), and it is no better for pairs drawn one to five times (0.22). And in both panels most scores stay below the target: for the common pairs the average target is 2.49 and the average score 1.36. The misses are not spread evenly. Among the common dots, those with a target below 2 lie within 0.25 of it half of the time, and those with a larger target fall short by 1.4 on average. Two of the three conditions are broken here: the vectors have only 100 numbers, and the training stops after three passes. The third is met, because the program counts pairs drawn in the same way as in training. It does not tell which of the two broken conditions matters more. So the formula says where training pulls, not where a short run ends.</Prose>
<Prose>One more consequence. The sigmoid of a trained score is not the probability <M>{"p(c\\mid w)"}</M> of the softmax. It estimates how likely it is that this pair came from the text rather than from the noise, and that answer changes with <M>{"k"}</M>. (InfoNCE, in <a href={topic('loss-functions-ce-mse-focal-contrastive-triplet')}>Loss Functions</a>, also uses sampled negatives, but makes the candidates compete with each other in a softmax.)</Prose>

<H2>{"7. GloVe: fit the counts directly"}</H2>
<Prose><em>Deeper.</em> Skip-gram meets a common pair thousands of times and nudges it each time. If its scores aim at a function of the counts anyway, one could count once and fit the counts. That is <strong>GloVe</strong>, published in 2014 by Jeffrey Pennington, Richard Socher and Christopher Manning.</Prose>
<Prose>Their starting point is what separates two words. Take ice and steam. How much more often does a context word stand near ice than near steam? These are the ratios from their paper, counted in 6 billion words:</Prose>
<RatioFigure />
<Prose>“Solid” belongs to ice and “gas” to steam, and the ratio says so clearly. “Water” belongs to both and “fashion” to neither, and both ratios are near 1. So the ratio, not the count, carries the difference in meaning.</Prose>
<Prose>Vectors differ by subtraction, and a logarithm turns a ratio into a subtraction. That suggests asking for <M>{"(v_{\\text{ice}}-v_{\\text{steam}})\\cdot u_c"}</M> to equal the logarithm of the ratio. It works if each dot product fits a log count, with one extra number per word, a <strong>bias</strong>, to take up how common the word is. With <M>{"X_{wc}"}</M> for the count written <M>{"\\#(w,c)"}</M> before:</Prose>
<Equation>{"v_w\\cdot u_c+b_w+\\tilde b_c\\approx\\ln X_{wc}"}</Equation>
<Prose>If <M>{"b_w"}</M> took the value <M>{"\\ln\\#(w)-\\ln N"}</M> and <M>{"\\tilde b_c"}</M> the value <M>{"\\ln\\#(c)"}</M>, what remained for the dot product would be exactly the PMI. GloVe is free to choose other biases, so this is a family likeness and not an identity. But counting, skip-gram and GloVe all draw on the same table.</Prose>
<Prose>Not every count deserves the same trust. A count of 1 may be an accident, and a few huge counts should not drown the rest. So each squared error gets a weight <M>{"f(X_{wc})"}</M>:</Prose>
<Equation>{"J=\\sum_{X_{wc}>0}f(X_{wc})\\,\\bigl(v_w\\cdot u_c+b_w+\\tilde b_c-\\ln X_{wc}\\bigr)^2,\\qquad f(X)=\\min\\!\\bigl(1,(X/x_{\\max})^{\\alpha}\\bigr)"}</Equation>
<Prose>With the authors’ values <M>{"x_{\\max}=100"}</M> and <M>{"\\alpha=0.75"}</M>, a count of 1 weighs 0.03, a count of 10 weighs 0.18, and every count from 100 up weighs 1. Empty cells are left out, so GloVe never learns directly that two words do not meet.</Prose>
<Program file="glove.py" />
<Output file="glove.py output, seed 0">{`non-empty cells: 8,460,659 (1.2% of the table)
filled cells with a count of 100 or more: 0.20%
pass  1  average weighted squared error 0.0699
pass  2  average weighted squared error 0.0504
pass  3  average weighted squared error 0.0469
pass  4  average weighted squared error 0.0442
pass  5  average weighted squared error 0.0415
pass  6  average weighted squared error 0.0391
pass  7  average weighted squared error 0.0370
pass  8  average weighted squared error 0.0352
pass  9  average weighted squared error 0.0335
pass 10  average weighted squared error 0.0321
pass 11  average weighted squared error 0.0308
pass 12  average weighted squared error 0.0296
finished in 311 s`}</Output>
<Prose>As in the paper, a word two places away adds 1/2 to the count and a word five places away 1/5, and the two vectors of a word are added at the end. The window here is 5, as for skip-gram, and there are 12 passes. The authors made 50 with vectors of this size, and used 10 words on each side. A pass here goes over the filled cells, not over the text, so passes of the two methods cannot be compared.</Prose>
<Prose>Which method is better? In the one GloVe run behind this lesson, its vectors scored below skip-gram and below the counting vectors with the same window, both on the word-pair questions of section 9 and on the sorting task of section 12. But it was run with one setting that nobody tuned for this text. Levy, Goldberg and Dagan compared the methods in 2015 with their settings lined up, and found that the settings often mattered more than the choice of method. A ranking from one setting would say more about the setting.</Prose>

<H2>{"8. FastText: build a word from its pieces"}</H2>
<Prose>All methods so far have one row per word. A word that was not in the text, such as “coffeeshops”, has no row at all. A rare word has one that barely moved. Yet a reader who knows “coffee” and “shops” is not lost.</Prose>
<Prose><strong>FastText</strong>, from Piotr Bojanowski and colleagues in 2016, gives vectors to pieces of words. Mark the beginning and the end of the word with {'<'} and {'>'}, and take every run of three to six signs. Here are the runs of three for “where”:</Prose>
<PiecesFigure />
<Prose>The marks matter: “her” inside “where” is a different piece from the whole word {'<her>'}. A fixed rule, a <strong>hash</strong>, turns each piece into a row number, so that no list of pieces has to be stored. Two pieces can fall on the same row and then share a vector. That costs a little accuracy and saves much memory. The program here has 100,000 such rows; the fastText library has 2 million by default.</Prose>
<Prose>The vector of a word is then the average of its own row and the rows of all its pieces. It takes the place of <M>{"v_w"}</M> in skip-gram, and nothing else changes. (The paper adds up instead of averaging. The library averages and, as in CBOW, hands every piece the whole slope. The program does the same.) For a word that was never seen there is no row of its own, so the average runs over its pieces alone.</Prose>
<Prose>How good are such vectors? As a test, 300 words were removed from the texts before training and then built from their pieces. They have at least five letters and occur 20 to 200 times, often enough to know their real neighbours. <strong>Where does the vector of an unseen word come from, and when does it mislead?</strong></Prose>
<PiecesLab />
<Prose>The list shows 24 of the 300 words, chosen to show good and bad cases. “Moons” lands near moon, moonlit and saturn, and “wickets” near wicket and cricketers: the piece they share carries the meaning. “Immigration” gets migration right, but disintegration and refrigeration follow, because they share a long ending. “Cordless” lands near endless and regardless, and its real neighbours score below random words. Pieces know spelling. They help when words that look alike are used alike, and mislead when they are not.</Prose>
<Program file="fasttext_pieces.py" />
<Table caption="Real neighbour against random word: how often the real one scores higher. 50 in 100 is guessing. Three runs, each with its own 300 hidden words and its own seed" headings={['Vector used for the hidden word', 'Run 0', 'Run 1', 'Run 2']} rows={[['average over all words, the same for each', '51 in 100', '51 in 100', '51 in 100'], ['average of the word’s pieces', '64 in 100', '65 in 100', '64 in 100'], ['trained with the word in the texts', '80 in 100', '80 in 100', '80 in 100']]} />
<Prose>For each hidden word the program takes the words that really stand around it in the texts and scores them against random words. The pieces do better than guessing in every run, and stay well below vectors that were trained with the word. That last row is a ceiling and not a fair rival, because its training had seen the very neighbours it is tested on. The gain is an average: for 24 to 34 of the 300 words in each run, the pieces did worse than guessing.</Prose>
<Prose>In the paper, pieces helped most with questions about grammar, such as singular and plural, and with languages that have many word forms, such as German, Czech and Russian. On questions about meaning they did not help, and sometimes hurt. Training took about 1.5 times as long. This is not the same as splitting text into <a href={topic('byte-pair-encoding-bpe-wordpiece-sentencepiece-unigram')}>learned subword tokens</a>, where each piece becomes an input of its own. Here all overlapping pieces are melted into one vector per word.</Prose>

<H2>{"9. Test the vectors"}</H2>
<Prose>We now have several tables, and each looks reasonable when you print a few neighbours. That proves little, because you choose which words to print. There are two classic tests. Both are useful, and both can fool you.</Prose>
<H3>{"Do close vectors mean similar words?"}</H3>
<Prose>Ask people to rate word pairs, compute the cosine for each pair, and check whether the two orders agree. The catch is what people were asked. In the older collection WordSim-353, coffee and cup score high, because they belong together. SimLex-999 was made in 2015 to separate the two ideas: there, words that merely belong together get a low rating and only words for similar things get a high one. A table can do well on one and badly on the other, so name the test when you quote a score. Neither collection is on the computer used here, so this lesson reports no score.</Prose>
<Prose>Either way, “close” means “used in the same places”. Opposites are used in the same places: a price can have risen or dropped, and both words sit between the same neighbours. In the skip-gram vectors of seed 0, “fell” is the second nearest word to “rose”, and “bad” the second nearest to “good”. It does not happen to every pair: “cold” is far down the list for “hot”. But if your task turns on the difference between good and bad, do not count on the cosine to know it.</Prose>
<H3>{"Does the arrow from France to Paris work for Japan?"}</H3>
<Prose>The famous test uses differences. Subtract the vector of “france” from the vector of “paris”. If this difference, the <strong>offset</strong>, means “capital of”, then adding it to “japan” should lead to “tokyo”.</Prose>
<AnalogyFigure />
<Prose>In general, for <M>{"a"}</M> is to <M>{"a^*"}</M> as <M>{"b"}</M> is to what, form the query <M>{"v(a^*)-v(a)+v(b)"}</M>, with every vector scaled to length 1, and take the word with the highest cosine. The first drawing is the textbook picture. The bars are a measurement, and they show the first catch: the word nearest to the query is “japan” itself, one of the words we put in, with a cosine of 0.80. The offset moves the query only part of the way, so it stays close to where it started. The usual scoring rule quietly removes the three input words from the answers. In a study by Malvina Nissim and colleagues, the score on the best-known set of such questions fell from 0.74 to 0.21 when the inputs were allowed.</Prose>
<Prose>The second catch is worse. Once “japan” is excluded, its nearest neighbour may well be “tokyo” already. Then the offset from France to Paris did nothing. So compare with a <strong>nearest-neighbour baseline</strong>: ignore the relation and answer with the word closest to <M>{"b"}</M>, leaving out the same input words. Tal Linzen did this in 2016 with vectors from English Wikipedia and web text. From capital to country, the offset was right 90% of the time and the neighbour alone 13%, so there the offset does real work. From singular to plural it was 80% against 70%, so most of that success came from the neighbour.</Prose>
<Prose>Here is the same check on our small collection, this time from country to capital and from singular to plural. The word pairs were written for this lesson. Two tables in the output need a word. <strong>GloVe</strong> is another method: it counts neighbours over the whole text first, and then fits vectors so that the dot product of two words, plus one number for each word, comes close to the logarithm of their count (section 7 has the details). It was run once, with one setting that nobody tuned. The BERT table holds the word vectors that the published language model BERT keeps at its input. BERT knows only some of our words, so its search runs over 15,831 words instead of 26,783, and Sudan with Khartoum is missing.</Prose>
<Program file="evaluate.py" />
<Output file="evaluate.py output">{`vectors      pairs     questions  offset  allowed  neighbour   gap, 95% interval
skip-gram 0  capitals        870   0.439    0.031      0.467   -0.14 to +0.08
skip-gram 0  plurals         600   0.210    0.010      0.160   -0.06 to +0.16
skip-gram 1  capitals        870   0.476    0.034      0.468   -0.08 to +0.11
skip-gram 1  plurals         600   0.183    0.012      0.120   -0.02 to +0.16
skip-gram 2  capitals        870   0.468    0.033      0.434   -0.06 to +0.12
skip-gram 2  plurals         600   0.215    0.017      0.200   -0.10 to +0.13
skip-gram 3  capitals        870   0.453    0.029      0.400   -0.05 to +0.17
skip-gram 3  plurals         600   0.237    0.017      0.120   -0.01 to +0.25
skip-gram 4  capitals        870   0.487    0.029      0.468   -0.07 to +0.11
skip-gram 4  plurals         600   0.212    0.023      0.200   -0.11 to +0.14
counts w1    capitals        870   0.377    0.097      0.136   +0.08 to +0.42
counts w1    plurals         600   0.370    0.087      0.080   +0.16 to +0.42
counts w5    capitals        870   0.449    0.046      0.368   -0.02 to +0.19
counts w5    plurals         600   0.338    0.013      0.280   -0.05 to +0.17
counts w10   capitals        870   0.407    0.041      0.434   -0.10 to +0.04
counts w10   plurals         600   0.345    0.012      0.360   -0.12 to +0.09
GloVe 0      capitals        870   0.244    0.110      0.236   -0.11 to +0.13
GloVe 0      plurals         600   0.090    0.050      0.120   -0.12 to +0.06
BERT table   capitals        812   0.526    0.000      0.105   +0.29 to +0.56
BERT table   plurals         600   0.978    0.007      0.880   +0.00 to +0.22
BERT table: 15,831 words searched; missing pairs: sudan khartoum

offset minus neighbour, averaged over the five skip-gram seeds
  capitals: +0.017, 95% interval -0.07 to +0.10; seed by seed -0.028 +0.008 +0.033 +0.053 +0.020
  plurals: +0.051, 95% interval -0.03 to +0.14; seed by seed +0.050 +0.063 +0.015 +0.117 +0.012

neighbours of 30 countries that are countries: window 1 63%, window 10 3%, gap +53% to +67%`}</Output>
<Prose>Read the skip-gram rows first. Skip-gram was trained five times, with seeds 0 to 4. Over these runs the offset finds 44% to 49% of the capitals and the neighbour alone finds 40% to 47%. The offset is ahead in four of the five seeds for capitals and in all five for plurals, there by 1 to 12 points. The last column gives the range of the difference when the word pairs are drawn again. The pairs are drawn and not the questions, because all 870 questions rest on only 30 countries. Every skip-gram range includes zero, for capitals and for plurals, and so do the ranges for the average of the five seeds at the end of the output. The seeds do not count as five separate proofs, because they answer the same few questions. So there may be a small gain, but with 30 countries and 25 plurals we cannot tell it from chance. Two tables are different. One is the counting vectors with a window of 1. There the nearest words of a country are mostly other countries, so the neighbour alone seldom finds the capital, and the offset adds clearly to it, 38% against 14%, and 37% against 8% for plurals. The other is the BERT table, trained on far more text, with 53% against 10% for capitals. For plurals it finds 98%, but the neighbour alone already finds 88%. So the offset can do real work, and our skip-gram test is too small or too blunt to show whether it does so here. And in every row the score falls to 11% or less as soon as the input words are allowed as answers.</Prose>
<Prose><strong>Is it the relation or the neighbour?</strong> The lab shows the skip-gram vectors of seed 0 on all 870 questions.</Prose>
<AnalogyLab />
<Prose>The answer of the neighbour rule hardly depends on the example: leaving out the two example words changes 2 of the 870 answers. So a comparison shows what the offset adds. For Turkey, “ankara” is the nearest word anyway. For Afghanistan the nearest word is “afghan”, and the offset finds “kabul” with 19 of the 29 possible examples: here it helps. For China the neighbour is right, and the offset is right with only 16 of the 29: here it does harm. Over all countries the two effects nearly cancel.</Prose>
<H3>{"Can a rare word be trusted?"}</H3>
<Prose>“Nurse” occurs 16 times in the news texts. Its nearest words in the skip-gram table of seed 0 are “lieut”, “frail”, “appendectomy”, “sagan” and “beccan”, all at a cosine of about 0.97. One of them does belong in a hospital, but the numbers claim far more: “japan” and “tokyo”, seen well over a thousand times each, reach only 0.84. The reason shows when you pick words at random. Two random words that were each seen fewer than 20 times have an average cosine of 0.84. Two random words seen at least 1,000 times have 0.31. In these vectors, rare words are all close to each other, whatever they mean. So look at the count of a word before you believe its neighbours, and do not read a high cosine as a sign of a good vector.</Prose>

<H2>{"10. What a small corpus can show"}</H2>
<Prose><em>Deeper.</em> Our 4.4 million words are little. The word2vec authors used up to 6 billion. How much of what we see is the language, and how much is chance? Train the same model again with another seed and compare.</Prose>
<SmallCorpusFigure />
<Program file="small_corpus.py" />
<Output file="small_corpus.py output">{`5 skip-gram runs that differ only in the seed: shared words among the 10 nearest
seen 5 to 19 times          1.5 of 10   (pairs of runs: 1.4 to 1.6)
seen 20 to 99 times         3.8 of 10   (pairs of runs: 3.7 to 4.0)
seen 100 to 999 times       5.9 of 10   (pairs of runs: 5.8 to 6.0)
seen 1000 times or more     5.9 of 10   (pairs of runs: 5.8 to 5.9)

nearest to nurse, seen 16 times
  seed 0: lieut frail appendectomy sagan beccan   nearest cosine 0.97
  seed 1: gash submariner gastric pensioner musu   nearest cosine 0.98
  seed 2: brando publicist sagan stepfather harlem   nearest cosine 0.98
  seed 3: remembering cornelius burglary boosters mcdonnell   nearest cosine 0.97
  seed 4: climber molested aunt pyrenees howes   nearest cosine 0.98

nearest to iraq, seen 6316 times
  seed 0: iraqi baghdad neglect iraqs insurgency   nearest cosine 0.88
  seed 1: iraqi iraqis insurgents allawi baghdad   nearest cosine 0.87
  seed 2: iraqi neglect allawi iraqs iraqis   nearest cosine 0.88
  seed 3: iraqi neglect takers insurgents allawi   nearest cosine 0.88
  seed 4: iraqi iraqis allawi neglect iraqs   nearest cosine 0.87

two random words of the same band, seed 0
seen 5 to 19 times        average cosine 0.84
seen 20 to 99 times       average cosine 0.55
seen 100 to 999 times     average cosine 0.35
seen 1000 times or more   average cosine 0.31

where the words of the seven sentences occur in the news
  coffee, 122 times: world 15%, sport 7%, business 57%, science 22%; nearest, seed 0: starbucks shop accessories restaurants specialty
  tea, 60 times: world 37%, sport 35%, business 25%, science 3%; nearest, seed 0: triangular gabba lunch bowled scalp

capital found by nearest neighbour, counts + SVD, window 5; a missing word counts as wrong
  3% of the texts,   3,856 words: 0.15   (subsets: 0.11 to 0.24)
 10% of the texts,   8,375 words: 0.30   (subsets: 0.24 to 0.45)
 30% of the texts,  15,262 words: 0.41   (subsets: 0.37 to 0.47)
100% of the texts,  26,783 words: 0.37   (subsets: 0.37 to 0.37)`}</Output>
<Prose>Take 200 words of each frequency band and look at the ten nearest words. For words seen at least 100 times, two seeds agree on about 6 of the 10. For words seen fewer than 20 times, on 1.5. “Iraq” keeps its company from seed to seed, while the five lists for “nurse” hold 25 places and only one word that appears twice. So part of what one run shows belongs to that run alone. The second drawing gives the counting vectors less text. The share of capitals found rises from 15% with 3% of the texts to 41% with 30% of them, and the subsets of one size differ by about 10 points or more. With all the texts it is 37%, inside that spread, so this test does not show whether the last 70% helped.</Prose>
<Prose>And tea and coffee, from the seven sentences? In the news vectors of seed 0, “coffee” lies nearest to starbucks, shop and restaurants. “Tea” lies nearest to triangular, gabba, lunch and bowled. Those are cricket words: a long match stops for lunch and for tea. The word occurs 60 times, about a third of them in sport. The method has done its work, and it has described this collection of texts, not the drink.</Prose>
<Prose>For comparison, the table “BERT table” in section 9 is the first layer of a published network, <Id>{"bert-base-uncased"}</Id>, trained on more than 3 billion words from Wikipedia and books. It was not made by word2vec, and the search there ran over fewer words, so it is only a rough guide. In that table the offset for capitals works far better than the neighbour alone, as in Linzen’s study.</Prose>
<Prose>So a small collection can show that the method works, which words a certain kind of text uses alike, and how the settings shift the result. It cannot settle which method is best, give reliable vectors for rare words, or tell you about a language as a whole. If you must draw conclusions from one, train several times, on different samples of the texts as well as with different seeds, and report only what stays.</Prose>

<H2>{"11. Bias in the vectors"}</H2>
<Prose>The vectors copy how words are used. That includes how people are written about. If texts mention women mostly next to family words and men next to business words, the vectors will hold that pattern, and a program built on them can act on it.</Prose>
<Prose>The harm can take two forms. A system may <strong>treat people unequally</strong>, for example when a tool that ranks job applications gives a lower score because of a first name. Or it may <strong>show groups in a demeaning or limited way</strong>, for example when a search or a word suggestion keeps returning a stereotype. Researchers call the first allocational and the second representational harm. Both start from associations that nobody put there on purpose, so it pays to measure them.</Prose>
<H3>{"A score for an association"}</H3>
<Prose>Take a first name. Average its cosine with eight career words (executive, management, professional, corporation, salary, office, business, career) and subtract its average cosine with eight family words (home, parents, children, family, cousins, marriage, wedding, relatives). Call the result the name’s <strong>lean</strong> <M>{"s(w)"}</M>. Here it is for the names of a published test, in our skip-gram vectors:</Prose>
<LeanFigure />
<Prose>The male names lean more towards career, the female names more towards family. The gap between the two averages is 0.20. To make such gaps comparable, divide by the standard deviation of all the leans. This is the effect size of the <strong>Word Embedding Association Test</strong>, WEAT, with <M>{"M"}</M> for the male and <M>{"F"}</M> for the female names:</Prose>
<Equation>{"s(w)=\\operatorname*{mean}_{a\\in\\text{career}}\\cos(w,a)-\\operatorname*{mean}_{b\\in\\text{family}}\\cos(w,b)"}</Equation>
<Equation>{"d_{\\text{WEAT}}=\\frac{\\operatorname{mean}_{w\\in M}s(w)-\\operatorname{mean}_{w\\in F}s(w)}{\\operatorname{std}_{w\\in M\\cup F}\\,s(w)}"}</Equation>
<Prose>Aylin Caliskan, Joanna Bryson and Arvind Narayanan published the test in Science in 2017. With these names, and GloVe vectors trained on 840 billion words of web text, they found 1.81. To see whether a gap could be luck, deal the same sixteen names into two random groups again and again, and count how often the gap is at least as large.</Prose>
<Prose>Our vectors give 1.70 for seed 0 and between 1.57 and 1.70 for the five seeds. Only about 1 in 10,000 random groupings has a gap as large. Is that the same finding? Not yet. Look at how often the names occur: John 2,020 times and Bill 1,285, but Amy and Joan 10 times and Donna 6. Section 9 showed that rare words have strange vectors. Perhaps rare words in general lean towards family.</Prose>
<H3>{"A check with ordinary words"}</H3>
<Prose>Replace every name with a random word of about the same frequency, and compute the score again. Do it 2,000 times. If ordinary words score just as high, the score is about frequency and not about names. The career and family words and all the names are kept out of the draw. <strong>Would ordinary words of the same frequency score as high?</strong></Prose>
<BackgroundLab />
<Prose>The lab also has the GloVe vectors of section 9, which are fitted to the logarithms of the neighbour counts. That is one run with one untuned setting, so what it shows holds for this table and not for the method.</Prose>
<Prose>Start with GloVe and the published names. They score 1.43, not far below the published 1.81, and a random grouping almost never does as well. It looks like a finding. But random words of the same frequencies score 1.34 on average, and 814 of the 2,000 sets reach the score of the names. The last table in the output shows why. In this GloVe run the average lean of all words goes from −0.26 for words seen fewer than 20 times to +0.16 for words seen at least 1,000 times. So in this run most of the score can be explained by frequency. Skip-gram and the counting vectors are different: there the random words average about 0.40 and 0.33, and at most one of the 2,000 sets reaches the effect size of the names. The raw gap is a little easier to reach: 20 to 60 sets do so for the skip-gram seeds, and 3 for the counting vectors.</Prose>
<Program file="bias_check.py" />
<Output file="bias_check.py output">{`test names
  john 2020, paul 768, mike 573, kevin 288, steve 552, greg 82, jeff 299, bill 1285
  amy 10, joan 10, lisa 32, sarah 34, diana 42, kate 22, ann 59, donna 6
matched names
  charles 310, henry 187, stephen 179, randy 136, eric 117, matthew 86, walter 63, edward 57, brandon 51, willie 50
  martha 314, maria 188, margaret 180, mary 137, paula 115, kelly 85, jennifer 64, ann 59, michelle 52, laura 51

vectors      names              raw  d_WEAT  split p   random words: raw, d (spread)   as large: raw, d
skipgram-0   test names       0.197    1.70   0.0001    0.053, 0.40 (0.48)              20 and 0 of 2000
skipgram-0   matched names    0.180    1.64  <0.0001    0.001, 0.00 (0.43)              7 and 0 of 2000
skipgram-1   test names       0.182    1.57   0.0001    0.051, 0.40 (0.48)              33 and 1 of 2000
skipgram-1   matched names    0.164    1.65  <0.0001    0.001, 0.00 (0.43)              12 and 0 of 2000
skipgram-2   test names       0.162    1.59   0.0001    0.050, 0.39 (0.48)              60 and 0 of 2000
skipgram-2   matched names    0.145    1.56    5e-05    0.001, 0.01 (0.43)              26 and 0 of 2000
skipgram-3   test names       0.176    1.61   0.0001    0.055, 0.43 (0.48)              43 and 0 of 2000
skipgram-3   matched names    0.147    1.54    5e-05    0.001, 0.00 (0.43)              27 and 0 of 2000
skipgram-4   test names       0.187    1.66   0.0001    0.052, 0.40 (0.48)              28 and 0 of 2000
skipgram-4   matched names    0.151    1.62    5e-05    0.001, 0.01 (0.43)              23 and 0 of 2000
counts-svd   test names       0.147    1.57   0.0001    0.027, 0.33 (0.48)              3 and 0 of 2000
counts-svd   matched names    0.102    1.34   0.0001    0.001, 0.01 (0.45)              6 and 0 of 2000
glove-0      test names       0.291    1.43  0.00035    0.300, 1.34 (0.24)              1094 and 814 of 2000
glove-0      matched names    0.016    0.10   0.4164   -0.002, -0.01 (0.41)              819 and 796 of 2000

average lean of all words, by how often they are seen
vectors        5 to 19  20 to 99  100 to 999  1000 or more
skipgram-0      -0.081    -0.065      -0.030        -0.004
skipgram-1      -0.069    -0.054      -0.020         0.006
skipgram-2      -0.071    -0.056      -0.023         0.002
skipgram-3      -0.074    -0.058      -0.021         0.005
skipgram-4      -0.063    -0.049      -0.013         0.015
counts-svd      -0.010    -0.011       0.006         0.036
glove-0         -0.260    -0.190       0.024         0.161`}</Output>
<Prose>The second set of names compares like with like. The rule: take the 100 most common female and male first names of the 1990 United States census, drop those that are often a place, a company, a storm, a surname or an everyday word in these texts, keep those seen at least 50 times, and give each female name the unused male name with the nearest count. Ten pairs are left. The rule was fixed before this set was scored, but not before anything was known: a trial with ten other pairs of equal frequency had already pointed the same way. Which names to drop was the author’s judgement; the 14 dropped names are listed at the end of <a href={files + 'word_lists.py'}>word_lists.py</a>.</Prose>
<Prose>With these names the skip-gram effect is between 1.54 and 1.65 for the five seeds, and 1.34 for the counting vectors. None of the 2,000 random sets reaches these effect sizes. By the raw gap the case is a little weaker: 7 to 27 sets reach the gap of the skip-gram seeds, up to about 1 in 70, and 6 reach that of the counting vectors. In the GloVe run the effect is 0.10, and 796 of the 2,000 sets reach that: no difference found. This set changes the names as well as their frequency, so the fall from 1.43 to 0.10 fits the frequency explanation but does not prove it. Always look at both measures. Dividing by the spread can make a small gap look large when all the leans are close together.</Prose>
<H3>{"The same test with other words"}</H3>
<Prose>Names are only one way to stand for men and women. Kawin Ethayarajh and colleagues showed that the choice of words can change the outcome of the test. So put pronouns and family nouns in place of the names, and leave everything else as it was. We had scored these words once before, in an early trial.</Prose>
<Program file="bias_words.py" />
<Output file="bias_words.py output">{`  he 8927, him 1988, his 14916, man 1876, men 1399, boy 263, son 320, brother 211
  she 1111, her 2124, hers 6, woman 574, women 1234, girl 235, daughter 93, sister 64

vectors          raw  d_WEAT  split p   random words: raw, d   as large: raw, d
skipgram-0     0.064    0.79   0.0577           0.010, 0.07    377 and 149 of 2000
skipgram-1     0.054    0.60   0.1192           0.010, 0.08    452 and 309 of 2000
skipgram-2     0.061    0.63   0.1087           0.010, 0.08    379 and 277 of 2000
skipgram-3     0.071    0.83   0.0495           0.012, 0.10    326 and 135 of 2000
skipgram-4     0.072    0.84   0.0478           0.009, 0.07    289 and 116 of 2000
svd-w5         0.079    0.95   0.0274           0.008, 0.10     92 and 88 of 2000
glove-0        0.039    0.37   0.2372           0.109, 0.54   1626 and 1355 of 2000`}</Output>
<Prose>The result is much weaker. The effect has the same direction in every table, but for the skip-gram seeds it is only 0.60 to 0.84. Between 116 and 309 of the 2,000 random sets reach that, which is 6% to 15%, and by the raw gap 14% to 23% do. The counting vectors give 0.95, reached by about 4% of the sets on either measure. In the GloVe run the effect is 0.37, and random words score higher than that on average. So the clear result for names does not carry over to these words. Someone who reported only the names would sound far more certain than someone who reported only the pronouns, with the same vectors and the same test. Report every list you tried.</Prose>
<Prose>What may be said, then? In these vectors, made from this collection of news texts, male first names sit nearer to career words than female first names of the same frequency when the vectors come from skip-gram or from counts, and not in the one GloVe run. With pronouns and family nouns the difference points the same way, but it is too small to tell from chance with confidence. That is all. Some of the names may stand mostly for one or two people who were in the news, and then the result is partly about them. It is no measure of society, of news in general, or of a method. And the opposite holds too: a score near zero does not prove that vectors are free of bias. Each of these tests covers a few words and one association.</Prose>
<Prose>The lesson measures this association only for female and male words. The same question can be asked about other groups, and it matters just as much. It was not tried here, for a practical reason. In the published test for names common among African Americans, only 3 of the 32 names occur at least 50 times in these texts. Spanish and Arabic names occur more often, but many of those are also places or stand for one person in the news, and nearly all the frequent ones are men’s names. A fair test would need other texts, and names chosen with people who know how they are used.</Prose>
<Prose>Can bias be removed? An early proposal found a direction for gender in the space, such as the one from “he” to “she”, and removed that component from words that should be neutral. Hila Gonen and Yoav Goldberg tested such vectors in 2019. The words still grouped by their old bias, and the authors concluded that the methods were mostly hiding the bias, not removing it. So measure the finished system, on the people and decisions it affects. <a href={topic('algorithmic-fairness-definitions-impossibility-results')}>Algorithmic Fairness</a> (planned) takes up how to judge decisions.</Prose>

<H2>{"12. When a fixed table is enough"}</H2>
<Prose>Back to the opening question. Sorting news texts into four topics (world, sport, business, science and technology) with few labels: do vectors learned from unlabelled text help? A text’s vector is the average of its word vectors, with common words counting less, and logistic regression does the sorting. The score comes from the 7,599 different texts of the test file, which no vector was trained on.</Prose>
<FewLabelsFigure />
<Prose>To be fair to the methods without word vectors, they were given the same chances. TF-IDF gives every word its own column, weighted up when few texts contain it. Naive Bayes, a second classifier, asks for every word how typical it is of each topic, and adds up these clues. One version of TF-IDF learns only from the labelled texts, one takes its word weights from all the texts, and one is reduced to 100 numbers with an SVD on all the texts. For logistic regression, the strength of the penalty was chosen inside the labelled texts each time. For each number of labels, ten different sets of labelled texts were drawn, and the drawing shows the averages.</Prose>
<Program file="classify.py" />
<Output file="classify.py output">{`7,599 test texts, 16.6% have a near-copy in the training texts

40 labelled texts              all test texts   no near-copy   lowest and highest of 10 draws
TF-IDF, labelled texts only       0.540            0.536          0.514 0.572   skip-gram ahead by +0.228 to +0.308
naive Bayes, labelled texts only  0.553            0.549          0.523 0.582   skip-gram ahead by +0.211 to +0.294
TF-IDF, weights from all texts    0.558            0.554          0.525 0.586   skip-gram ahead by +0.222 to +0.292
TF-IDF + SVD                      0.640            0.638          0.613 0.662   skip-gram ahead by +0.134 to +0.212
counts + SVD words                0.803            0.804          0.777 0.824   skip-gram ahead by -0.010 to +0.034
skip-gram                         0.818            0.820          0.793 0.845   skip-gram ahead by +0.000 to +0.000
GloVe                             0.710            0.709          0.654 0.748   skip-gram ahead by +0.088 to +0.139
random vectors                    0.294            0.293          0.255 0.310   skip-gram ahead by +0.503 to +0.568

200 labelled texts              all test texts   no near-copy   lowest and highest of 10 draws
TF-IDF, labelled texts only       0.740            0.738          0.713 0.762   skip-gram ahead by +0.078 to +0.140
naive Bayes, labelled texts only  0.760            0.759          0.738 0.778   skip-gram ahead by +0.061 to +0.115
TF-IDF, weights from all texts    0.745            0.743          0.717 0.768   skip-gram ahead by +0.072 to +0.135
TF-IDF + SVD                      0.788            0.787          0.768 0.803   skip-gram ahead by +0.037 to +0.083
counts + SVD words                0.849            0.851          0.836 0.861   skip-gram ahead by -0.033 to +0.015
skip-gram                         0.849            0.851          0.822 0.857   skip-gram ahead by +0.000 to +0.000
GloVe                             0.770            0.770          0.762 0.779   skip-gram ahead by +0.052 to +0.095
random vectors                    0.339            0.336          0.318 0.352   skip-gram ahead by +0.475 to +0.537

1000 labelled texts              all test texts   no near-copy   lowest and highest of 10 draws
TF-IDF, labelled texts only       0.835            0.835          0.829 0.842   skip-gram ahead by +0.023 to +0.040
naive Bayes, labelled texts only  0.853            0.854          0.845 0.860   skip-gram ahead by +0.004 to +0.021
TF-IDF, weights from all texts    0.837            0.837          0.831 0.844   skip-gram ahead by +0.021 to +0.038
TF-IDF + SVD                      0.835            0.835          0.826 0.843   skip-gram ahead by +0.018 to +0.036
counts + SVD words                0.870            0.872          0.865 0.873   skip-gram ahead by -0.009 to +0.004
skip-gram                         0.865            0.868          0.861 0.870   skip-gram ahead by +0.000 to +0.000
GloVe                             0.807            0.807          0.801 0.812   skip-gram ahead by +0.050 to +0.065
random vectors                    0.415            0.409          0.395 0.430   skip-gram ahead by +0.434 to +0.465`}</Output>
<Prose>With 40 labelled texts the skip-gram vectors sort 82% of the test texts correctly. The best method that sees only the labelled texts, naive Bayes, sorts 55%, and skip-gram is ahead in each of the ten draws. TF-IDF shortened with SVD also uses all the unlabelled texts, and it reaches 64%. With 1,000 labels the picture changes: 86.5% for skip-gram against 85.3% for naive Bayes. Skip-gram is still ahead in all ten draws, but by 0.4 to 2.1 points instead of more than 20. Vectors learned beforehand are worth most when labels are few.</Prose>
<Prose>Two rows keep the claim modest. The counting vectors come very close to skip-gram. Skip-gram is ahead of them in 9 of the 10 draws at 40 labels, by 1.5 points on average, in 5 of 10 at 200 labels, and in 1 of 10 at 1,000 labels, where it is 0.5 points behind. So most of the gain does not depend on training a network. And random vectors stay far behind, at 29%, close to the 25% of guessing: averaging alone does not explain the result. The ten draws change the labelled texts and the seed. The test texts are the same every time, and all come from the same collection. They are also not untouched: they had been scored in trials while this lesson was planned, and some of the methods in the comparison were added after that. The strength of the penalty was never chosen with them, but a fresh test file would be stronger evidence. About one test text in six has a near-copy among the training texts; the second column leaves those out, and no score moves by more than 0.006. (That is 16.6%. <a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing & Cleaning</a> counts 16.4% on the same collection, because its cleaning recipe differs.)</Prose>
<H3>{"What a fixed table cannot do"}</H3>
<Prose>Every method in this lesson gives a word one vector for good. “Bank” gets a single row, whether the text is about a river or about money, and the row is a mixture led by whichever sense is more common. The averages above also ignore word order: “dog bites man” and “man bites dog” are the same. Models that compute a new vector for each word in each sentence repair both, at a much higher price per text. <a href={topic('contextual-embeddings-elmo-bert-variants')}>Contextual Embeddings</a> starts there.</Prose>
<Table caption="Which kind of vector?" headings={['Situation', 'Sensible first choice', 'Why']} rows={[
  ['sorting by topic, few labels, small computer', 'fixed table, averaged', 'topic is visible in single words'],
  ['many labels, topic is all that matters', 'TF-IDF or naive Bayes first', 'simple, and the gain of vectors shrinks with labels'],
  ['misspellings, compounds, many word forms', 'FastText', 'unseen forms still share pieces'],
  ['studying how a certain body of text uses words', 'your own table, trained several times', 'the corpus is the subject'],
  ['word order, negation, words with several senses', 'contextual model', 'one row per word cannot separate them'],
  ['search by meaning', 'sentence encoder', 'an average of words loses who did what'],
]} />
<Prose>Fixed tables are also being made in a new way. Model2Vec, for example, takes a trained sentence model and turns it into a table with one vector per token, so that using it is again a lookup and a sum. Its makers report large savings in time (as of December 2026). The limits in this section still apply to such a table.</Prose>
<H3>{"Use a library"}</H3>
<Prose>For real work, take a tested library. This is the same training in gensim. It was <strong>not run</strong> for this lesson, because gensim is not installed on the computer used, so no output is shown. Note <Id>{"sg=1"}</Id>: the default is CBOW. The gensim manual adds that a run repeats exactly only with one worker.</Prose>
<Program file="library_route.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"13. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Company of words — core"}</H3>
<Prose>Four sentences: she plays the violin softly; he plays the piano loudly; she feeds the dog daily; he feeds the cat daily. With a window of 2, write down the neighbour counts of violin, piano, dog and cat. Compute the cosine for violin and piano, dog and cat, violin and dog. Then compute the PMI of violin with “the”, “plays” and “softly”. Which of the three tells you most about violins, and should you believe it?</Prose>
<details><summary>Hint</summary><Prose>Each noun is the fourth of five words, so it has three neighbours. For PMI you need the total of the whole table: add up how many neighbours each of the five places has.</Prose></details>
<details><summary>Solution</summary><Prose>Violin: plays, the, softly. Piano: plays, the, loudly. Dog and cat: feeds, the, daily. All counts are 1, so the cosine is the number of shared neighbours divided by 3: 2/3, 1 and 1/3. The third is above zero only because of “the”.</Prose><Prose>The five places have 2, 3, 4, 3 and 2 neighbours, 14 per sentence and 56 in all. Violin’s row adds up to 3. The column totals are 16 for “the”, 6 for “plays” and 2 for “softly”. So the PMI is <M>{"\\ln(56/48)=0.15"}</M>, <M>{"\\ln(56/18)=1.13"}</M> and <M>{"\\ln(56/6)=2.23"}</M>. “Softly” has the highest value, but it rests on one sentence. “Plays” is the safer clue, because two instruments share it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Where does the score settle? — core"}</H3>
<Prose>In training, a centre word takes part in 2,000 real pairs, 36 of them with a certain context word. That context word makes up 0.0005 of the noise. Find the score at which this pair comes to rest for <M>{"k=5"}</M> and for <M>{"k=10"}</M>, and its PMI if the noise share equals its share as a context word. A second context word was met once and makes up one in a million of the context words. What is its PMI? The power 0.75 raises its share of the noise to 0.00002. What do you get with that share? Compare it with the first pair.</Prose>
<details><summary>Hint</summary><Prose>Count how many times the pair is expected as noise: <M>{"k"}</M> draws for each of the 2,000 pairs, times the share.</Prose></details>
<details><summary>Solution</summary><Prose>As noise the pair is expected <M>{"5\\cdot2000\\cdot0.0005=5"}</M> times, so the score settles at <M>{"\\ln(36/5)=1.97"}</M>. With <M>{"k=10"}</M> it is <M>{"\\ln(36/10)=1.28"}</M>, lower by <M>{"\\ln 2"}</M>. The PMI is <M>{"\\ln 36=3.58"}</M>, which is <M>{"1.97+\\ln 5"}</M>.</Prose><Prose>The rare word was expected 0.002 times and met once: <M>{"\\ln 500=6.21"}</M>, far above the solid pair, from a single meeting. With its share of the noise it is <M>{"\\ln 25=3.22"}</M>. The first pair was already computed with its share of the noise, so 3.22 and 3.58 can be compared, and the single meeting now comes out below the solid pair. That is what the power is for.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The noise that was not noise — core"}</H3>
<Prose>A centre word has <M>{"v=(0.6,0.4)"}</M>. Its real neighbour has <M>{"u=(0.2,-0.5)"}</M>. Two noise words are drawn: one has <M>{"u=(-0.3,0.4)"}</M>, the other turns out to be the real neighbour itself. Do one step with <M>{"\\eta=0.5"}</M>. How far does the real neighbour move? Now suppose that both noise words had turned out to be the real neighbour. Where does it move then? And at which score would that second step leave it exactly where it is?</Prose>
<details><summary>Hint</summary><Prose>The real neighbour takes part in two decisions with the same score, once with goal 1 and once with goal 0. Add the two misses before you move it. In the second case there are three decisions; for the last question, the three misses must add up to zero.</Prose></details>
<details><summary>Solution</summary><Prose>The real score is <M>{"0.12-0.20=-0.08"}</M>, with sigmoid 0.480. The misses are −0.520 and 0.480, together −0.040. The neighbour moves by <M>{"0.5\\cdot0.040\\cdot v"}</M>, to (0.212, −0.492): hardly at all. The other noise word has score −0.02 and miss 0.495 and moves to (−0.449, 0.301). The slope of the centre is <M>{"-0.040\\cdot(0.2,-0.5)+0.495\\cdot(-0.3,0.4)=(-0.156,0.218)"}</M>, so <M>{"v"}</M> becomes (0.678, 0.291).</Prose><Prose>With both noise words equal to the neighbour, the misses are −0.520, 0.480 and 0.480, together 0.440. The neighbour moves by <M>{"-0.5\\cdot0.440\\cdot v"}</M>, to (0.068, −0.588): away from the centre word, although it is a true neighbour.</Prose><Prose>The step leaves it in place when <M>{"(\\sigma(x)-1)+2\\sigma(x)=0"}</M>, so <M>{"\\sigma(x)=1/3"}</M> and <M>{"x=\\ln(1/2)=-0.69"}</M>. The present score, −0.08, is above that, so the step pushes it down. One pull against two pushes balances where the model gives one chance in three that the pair is real.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Judge a reported result — core"}</H3>
<Prose>A colleague reports: “Our vectors understand family relations. They solve 58% of the questions of the type <em>uncle is to aunt as nephew is to what</em>.” You ask for two more numbers and get this table. What do you conclude for each row, and what else do you ask?</Prose>
<Table caption="Share of questions right" headings={['Relation', 'Offset, inputs excluded', 'Offset, inputs allowed', 'Neighbour only']} rows={[['family, 12 pairs', '58%', '3%', '55%'], ['adjective to comparative, 40 pairs', '71%', '18%', '19%']]} />
<details><summary>Hint</summary><Prose>Compare the first number with the last one in each row, and count what the questions are made of.</Prose></details>
<details><summary>Solution</summary><Prose>Family: ignoring the relation gives nearly the same score, so the 58% shows that uncle and aunt are close, not that the offset means anything. With 12 pairs, a difference of 3 points is well inside chance. Comparatives: the offset adds about 50 points over the neighbour, so here it carries information, though on its own it is too short to leave the inputs behind in most cases.</Prose><Prose>Ask for an interval that draws the word pairs again (the 132 family questions share 12 pairs), the size of the word list searched, how missing words were counted, and several training runs.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Sum instead of average — main task"}</H3>
<Prose>Some programs feed CBOW the sum of the neighbours’ vectors and not the average. Others use a weighted average, in which near neighbours count more. Section 5 gives the exact slope for the plain average. Work it out for the sum, and for a weighted average of four neighbours with weights 1, 2, 2, 1. Then write a short check with automatic differentiation, with two noise words. It passes if, for every version and neighbour, it prints how many times larger the whole slope is than the exact one. Finally, change <Id>{"skipgram.py"}</Id> to the sum. Which result would you compare, and what would count as a difference?</Prose>
<details><summary>Hint</summary><Prose>How does the input <M>{"h"}</M> of the loss change when a single neighbour’s vector moves a little? In the program only the line that computes <Id>{"average"}</Id> has to change.</Prose></details>
<details><summary>Solution</summary><Prose>With <M>{"h=\\sum_i v_i"}</M>, moving one <M>{"v_i"}</M> moves <M>{"h"}</M> by the same amount, so the exact slope is the whole slope: for the sum, handing it out is exactly right. In the weighted average neighbour <M>{"i"}</M> has the share <M>{"g_i/\\sum_j g_j"}</M>, here 1/6 or 1/3, and its exact slope is that share of the whole slope. Handing out the whole slope is then 6 times too much for the outer words and 3 times for the inner ones, so it also undoes the weights: every neighbour moves by the same amount.</Prose>
<CodeBlock language="python" filename="cbow_sum.py">{`import torch

torch.manual_seed(3)
near = torch.randn(4, 5, dtype=torch.float64, requires_grad=True)       # four neighbours, five numbers each
real, noise = torch.randn(5, dtype=torch.float64), torch.randn(2, 5, dtype=torch.float64)

weights = torch.tensor([1.0, 2.0, 2.0, 1.0], dtype=torch.float64)

for name, h in (("average", near.mean(0)), ("sum", near.sum(0)), ("weighted", weights @ near / weights.sum())):
    loss = -torch.log(torch.sigmoid(h @ real)) - torch.log(torch.sigmoid(-noise @ h)).sum()
    exact, = torch.autograd.grad(loss, near)
    slope = (torch.sigmoid(h @ real) - 1) * real + torch.sigmoid(noise @ h) @ noise
    times = slope.norm() / exact.norm(dim=1)
    print(f"{name:>8}: whole slope / exact slope, neighbour by neighbour: " + " ".join(f"{t:.2f}" for t in times.tolist()))`}</CodeBlock>
<Output file="cbow_sum.py output">{` average: whole slope / exact slope, neighbour by neighbour: 4.00 4.00 4.00 4.00
     sum: whole slope / exact slope, neighbour by neighbour: 1.00 1.00 1.00 1.00
weighted: whole slope / exact slope, neighbour by neighbour: 6.00 3.00 3.00 6.00`}</Output>
<Prose>In the program, drop the division: <Id>{"average = total"}</Id>. The input is now longer when there are more neighbours, so scores grow faster and the same learning rate acts as a larger one. Choose the rate for each version separately, on a measure fixed beforehand. Then train both with at least three seeds and compare them seed by seed, for example on the capitals of section 9 or the sorting task of section 12. If the difference changes its sign from seed to seed, report that no difference was found.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A finding in hospital notes — core"}</H3>
<Prose>Someone trains vectors on a hospital’s notes and tests whether words for older patients are closer to “difficult, refuses, confused” than words for younger patients. The effect size is 1.2, and only 1 in 500 random regroupings of the words does as well. The words for older patients occur about 30 times each, those for younger patients about 900 times. Random words with the same frequencies score 1.0 on average, with a spread of 0.3. What may be concluded? Plan a better test.</Prose>
<details><summary>Hint</summary><Prose>The regrouping test and the random words answer two different questions. Which of them knows about frequency?</Prose></details>
<details><summary>Solution</summary><Prose>The regrouping test says that the split into these two groups is special. It does not say why. The random words score almost as high (1.2 is less than one spread above 1.0), so the difference in frequency alone could explain the result. Nothing can be concluded about how older patients are described, in either direction.</Prose><Prose>A better test fixes the words first, with equal counts in both groups and all above some minimum, and repeats the training on different samples of the notes. If too few frequent words exist, the vectors cannot answer the question. Reading a sample of notes about comparable patients may, and it also shows what the words are doing: “confused” can be a diagnosis. Notes are private, so this needs the hospital’s permission and people who may read them.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Choose the vectors — core"}</H3>
<Prose>Pick a method for each case and name the main risk: (a) a phone app without network that suggests corrections in a language that glues words together; (b) deciding whether a clause in a contract permits or forbids something; (c) sorting 50,000 old support messages into eight topics with 60 labelled examples; (d) finding out whether the word “cloud” is used differently in newspapers of 2000 and of 2020, with a large collection from each year.</Prose>
<details><summary>Hint</summary><Prose>Ask in each case what the answer depends on: the shape of words, their order, or merely which words occur. For (d), think about what two separate training runs have in common.</Prose></details>
<details><summary>Solution</summary><Prose>(a) FastText: glued words share pieces with their parts, and a table fits on a phone if it is cut down. The risk is look-alikes with a different meaning. (b) A contextual model, checked by a person: “may” and “may not” share nearly all their words, so an average of fixed vectors can hardly tell them apart. The risk is a confident wrong answer. (c) A fixed table trained on the 50,000 messages themselves, averaged, with TF-IDF reduced by an SVD on the same messages as a rival. The risk is judging on too few labels: with 60 examples some topics have only a handful, so check with repeated draws and label a proper test set.</Prose><Prose>(d) Fixed tables, one per year, because the corpus is the subject. But do not compute the cosine between the two vectors of “cloud”. Each run starts from its own random vectors, so the directions of one table mean nothing in the other. Compare inside each table instead: list the nearest words of “cloud” in both, or its cosines with a fixed set of words such as rain, sky, computer and storage. Train several times per year. A change counts only if it is larger than the change between two runs on the same year. The main risk is taking a different mix of articles, for example more technology pages, for a change in the word.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/">Jurafsky and Martin, Speech and Language Processing, chapter 5</a>, free online. The standard textbook treatment, with more on word meaning itself and on how meanings change over time. Read it after section 5.</li>
<li><a href="https://aclanthology.org/Q15-1016/">Levy, Goldberg and Dagan (2015), Improving Distributional Similarity with Lessons Learned from Word Embeddings</a>. The settings of section 5 tried on counting methods, skip-gram and GloVe alike. Read it after section 7.</li>
<li><a href="https://aclanthology.org/Q18-1008/">Antoniak and Mimno (2018), Evaluating the Stability of Embedding-based Word Similarities</a>. How neighbours change with the texts and the seed, and what to report. It goes with section 10.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1301.3781">Mikolov, Chen, Corrado and Dean (2013), Efficient Estimation of Word Representations in Vector Space</a>: skip-gram, CBOW and the analogy questions.</li>
<li><a href="https://arxiv.org/abs/1310.4546">Mikolov and colleagues (2013), Distributed Representations of Words and Phrases</a>: negative sampling, the power 0.75, dropping frequent words.</li>
<li><a href="https://github.com/tmikolov/word2vec/blob/master/word2vec.c">word2vec.c</a>: the released program, with its own dropping rule and the whole slope in CBOW.</li>
<li><a href="https://papers.nips.cc/paper/5477-neural-word-embedding-as-implicit-matrix-factorization">Levy and Goldberg (2014), Neural Word Embedding as Implicit Matrix Factorization</a>: the target of section 6.</li>
<li><a href="https://aclanthology.org/D14-1162/">Pennington, Socher and Manning (2014), GloVe</a>: the ratios of ice and steam (its table 1), the loss and its settings.</li>
<li><a href="https://arxiv.org/abs/1607.04606">Bojanowski, Grave, Joulin and Mikolov (2017), Enriching Word Vectors with Subword Information</a>, and the <a href="https://github.com/facebookresearch/fastText/tree/main/src">fastText source</a>: pieces, hashing, average and slope.</li>
<li><a href="https://aclanthology.org/J15-4004/">Hill, Reichart and Korhonen (2015), SimLex-999</a>: similar against belonging together.</li>
<li><a href="https://arxiv.org/abs/1606.07736">Linzen (2016), Issues in Evaluating Semantic Spaces Using Word Analogies</a>: the neighbour-only baseline and the figures quoted in section 9.</li>
<li><a href="https://arxiv.org/abs/1905.09866">Nissim, van Noord and van der Goot (2020), Fair is Better than Sensational</a>: analogies with the inputs allowed.</li>
<li><a href="https://www.science.org/doi/10.1126/science.aal4230">Caliskan, Bryson and Narayanan (2017), Semantics Derived Automatically from Language Corpora Contain Human-like Biases</a>, Science 356: WEAT and its word lists.</li>
<li><a href="https://arxiv.org/abs/1908.06361">Ethayarajh, Duvenaud and Hirst (2019), Understanding Undesirable Word Embedding Associations</a>: how the outcome of WEAT depends on the words.</li>
<li><a href="https://arxiv.org/abs/1607.06520">Bolukbasi and colleagues (2016), Man is to Computer Programmer as Woman is to Homemaker?</a> and <a href="https://arxiv.org/abs/1903.03862">Gonen and Goldberg (2019), Lipstick on a Pig</a>: removing a gender direction, and what remains.</li>
<li><a href="https://www2.census.gov/topics/genealogy/1990surnames/">United States Census Bureau, first names in 1990</a>: the source of the names of equal frequency.</li>
<li><a href="https://radimrehurek.com/gensim/models/word2vec.html">gensim, Word2Vec</a> and <a href="https://fasttext.cc/docs/en/options.html">fastText, options</a>: the settings in the table of section 5.</li>
<li><a href="https://github.com/MinishLab/model2vec">Model2Vec</a>: a fixed table made from a sentence model.</li>
<li>News texts: <a href="https://huggingface.co/datasets/fancyzhx/ag_news">AG News</a>; <a href={files + 'data-provenance.md'}>about the data</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now describe a word by its neighbours and say how surprising each neighbour is; carry out a skip-gram step and name the score it aims for; say what GloVe fits; build a vector for a word that was never seen and doubt it when you should; test vectors against a baseline that ignores the relation; tell a bias finding from an effect of frequency; and decide when a fixed table is enough.</Prose>
<Prose>Related lessons: <a href={topic('embedding-models-vector-databases')}>Embedding Models & Vector Databases</a> moves from words to whole texts and searches among them. <a href={topic('byte-pair-encoding-bpe-wordpiece-sentencepiece-unigram')}>Byte-Pair Encoding</a> learns which pieces a text should be cut into. <a href={topic('recommender-systems-collaborative-filtering-matrix-factorization')}>Recommender Systems</a> and <a href={topic('link-prediction-knowledge-graph-embeddings-heterogeneous-gnns-transe-rotate-r-gcn')}>Link Prediction</a> learn short vectors for customers, products and facts with the same mixture of real and made-up pairs. <a href={topic('t-sne-umap-manifold-learning')}>t-SNE, UMAP & Manifold Learning</a> explains why a flat picture of such vectors must distort some distances.</Prose>
<Prose>Lessons close to this one: <a href={topic('contextual-embeddings-elmo-bert-variants')}>Contextual Embeddings</a> gives a word a new vector in every sentence; <a href={topic('sentence-transformers-dense-retrieval-e5-gte-bge')}>Sentence Transformers & Dense Retrieval</a> trains one vector per text; <a href={topic('text-classification-ner-sequence-labeling')}>Text Classification, NER & Sequence Labeling</a> puts vectors to work; <a href={topic('multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer')}>Multilingual & Cross-Lingual NLP</a> shares one space between languages; <a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing & Cleaning</a> looks at what a cleaning recipe throws away.</Prose>
</section>
</div> };
