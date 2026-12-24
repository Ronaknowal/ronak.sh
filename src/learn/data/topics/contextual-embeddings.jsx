import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CrowdFigure, FourVectorsFigure, LocalFigure, MeetFigure, MixFigure, OneRowFigure, ProbeCurveFigure, ProbeFigure, ReadoutFigure, SenseCurveFigure, TwoReadersFigure, VariantsFigure } from '../../components/lesson-labs/contextual-embeddings-reading-flow/CeFigures.jsx';
import { SenseLab } from '../../components/lesson-labs/contextual-embeddings-reading-flow/CeLab.jsx';
import { Table } from '../../components/lesson-labs/contextual-embeddings-reading-flow/CeShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/contextual-embeddings/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-one-word-two-meanings", "1. One word, two meanings"], ["2-reading-from-the-left-reading-from-the-right", "2. Reading from the left, reading from the right"], ["3-a-learned-mix-of-layers", "3. A learned mix of layers"], ["4-both-sides-at-once", "4. Both sides at once"], ["5-take-the-right-vector", "5. Take the right vector"], ["6-why-a-high-cosine-can-mean-little", "6. Why a high cosine can mean little"], ["7-asking-a-layer-a-question", "7. Asking a layer a question"], ["8-keep-it-frozen-or-train-it", "8. Keep it frozen, or train it"], ["9-later-encoders-one-problem-each", "9. Later encoders, one problem each"], ["10-an-encoder-beside-a-large-language-model", "10. An encoder beside a large language model"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Contextual Embeddings (ELMo, BERT Variants)', readTime: '~70 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ctxe-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Word vectors and the cosine, as in Word Embeddings; what self-attention does, as in Self-Attention & Multi-Head Attention; that BERT is trained by guessing masked words, as in Masked Language Modeling. Sections 2 and 3 mention recurrent networks from RNNs, LSTMs & GRUs.">Give a word a different vector in every sentence, take that vector out of a real model without mistakes, and find out what it holds before you trust it.</LessonIntro>

<Prose>You search your notes for “bank”, looking for the afternoon by the river, and get your loan papers. The search compares word vectors, and “bank” has only one. A reader never makes this mistake, because the rest of the sentence settles it. This lesson lets the rest of the sentence into the vector.</Prose>
<Prose opening="route">For a first pass, read sections 1, 2, 4, 5 and 6. Then take 3 and 7 to 10: how layers are mixed, how to question a layer, which encoders followed, and when to use one. The parts marked “Deeper” can wait.</Prose>

<H2>{"1. One word, two meanings"}</H2>
<Prose><a href={topic('word-embeddings-word2vec-glove-fasttext')}>Word Embeddings</a> ended with a table: one row of numbers for each word. Look up “bank” in these two sentences:</Prose>
<ul><li>She asked the <strong>bank</strong> for a loan to open a bakery.</li><li>We sat on the <strong>bank</strong> and watched the ducks.</li></ul>
<Prose>The table does not see the sentence. It returns the same row twice, so the cosine between the two uses is exactly 1. That row was learned from all uses of “bank” together, and the more common meaning pulls it to its side. No training can repair this, because there is only one row to train.</Prose>
<Prose>We need a vector for <em>this</em> “bank”, in <em>this</em> sentence. Such a vector is called a <strong>contextual embedding</strong>, or contextual vector. A table maps a word to a vector. A contextual model maps a whole sentence to one vector for each place in it. The meaning a word has in one sentence is called its <strong>sense</strong>.</Prose>
<OneRowFigure />
<Prose>The cosine of 0.53 is real. It comes from BERT, read at its last layer. The word is the same, yet the two vectors now differ. That is a start, but no more: a vector also differs when only the punctuation changes. Whether the difference follows the <em>meaning</em> is a separate question, and section 5 tests it.</Prose>

<H2>{"2. Reading from the left, reading from the right"}</H2>
<Prose>How does the sentence get into the vector? The simplest way is to read. A <a href={topic('rnns-lstms-grus')}>recurrent network</a> goes through the words one by one and carries a state along. At each word, the state holds something of everything read so far. Take that state as the word’s vector, and “bank” after “asked the” differs from “bank” after “sat on the”.</Prose>
<Prose>But a reader that starts at the left knows nothing of what is still to come. In “We sat on the <strong>bank</strong> and fished”, the fishing comes after the word. In “The <strong>bank</strong> was closed”, nothing useful comes before.</Prose>
<Prose>ELMo (2018) uses two readers. The <strong>forward reader</strong> is a language model that learned to guess the next word. The <strong>backward reader</strong> learned to guess the previous word, reading from the end. Each has two layers of LSTM cells, one on top of the other. For each word, the two states are written side by side.</Prose>
<TwoReadersFigure />
<Prose>The left half has seen “sat on the bank”, the right half “fished and bank”. Together they cover the sentence. The two halves stay separate, though. Neither reader could use what the other one knew while it was reading. Section 4 returns to this.</Prose>
<Prose>One detail for later: ELMo builds the vector at the very bottom from the letters of the word. That layer knows spelling, but no context. A made-up word still gets a vector.</Prose>
<FlowCheck prompt="“The seal on the letter was broken” and “The seal on the rocks was asleep”. Which half of ELMo’s vector for “seal” can tell them apart?"><Prose>Only the backward half. The forward reader has read “The seal” in both sentences, so its states are equal. The backward reader has read “broken … letter” in one and “asleep … rocks” in the other.</Prose></FlowCheck>

<H2>{"3. A learned mix of layers"}</H2>
<Prose>ELMo now has three vectors for each word: the one from the letters, and one from each LSTM layer. Which should a task use? The authors tested the two upper ones separately. For telling word senses apart, the second layer was better: an F1 of 69.0 against 67.4. For parts of speech it was the first: 97.3% against 96.8%. No layer is best at everything.</Prose>
<Prose>So let the task decide. Give each layer <M>{"j"}</M> one number <M>{"r_j"}</M>, turn these numbers into positive shares <M>{"a_j"}</M> that add up to 1 (with the <strong>softmax</strong>, the first formula below), and take the weighted sum of the layer vectors <M>{"h_j"}</M>:</Prose>
<Equation>{"a_j=\\frac{e^{r_j}}{\\sum_i e^{r_i}},\\qquad v=\\gamma\\sum_j a_j\\,h_j"}</Equation>
<Prose>The scale <M>{"\\gamma"}</M> stretches or shrinks the result to a size that suits the task’s own network. The readers stay as they are. Only the numbers <M>{"r_j"}</M>, the scale and the task’s network are trained.</Prose>
<Prose>Try it with raw numbers 0.2, 1.1 and −0.1. The powers of <M>{"e"}</M> are 1.221, 3.004 and 0.905, with sum 5.130. So the shares are 0.238, 0.586 and 0.176. Each layer vector has two numbers here:</Prose>
<MixFigure />
<Prose>With <M>{"\\gamma=1"}</M> the mix is (0.767, 1.347), and with <M>{"\\gamma=2"}</M> it doubles. The middle layer has the largest share, so its 2 leads the second number. Yet the first number comes mostly from layer 2, whose 3 is large. A share is not the same as an influence: the size of the vectors counts too.</Prose>
<Program file="layer_mix.py" />
<Output file="layer_mix.py output">{`shares [0.238, 0.586, 0.176]  mix [0.767, 1.347]
step 0   loss 0.663  shares [0.333, 0.333, 0.333]
step 30  loss 0.153  shares [0.047, 0.905, 0.048]
step 300 loss 0.019  shares [0.01, 0.974, 0.016]`}</Output>
<Prose>In the second half of the program, the answer can be read from layer 1 only. Nobody tells the mix. It starts with equal shares and soon puts nearly everything on layer 1, because that lowers the loss.</Prose>
<Prose>How much does it bring? In the ELMo paper, mixing beat using the last layer alone by about half a point on each of three tasks, for example 85.2 against 84.7 on answering questions. That is small but it was there each time, and it costs four numbers. The same trick works on any model with layers. The next section turns to a model with thirteen vectors for every place.</Prose>
<details className="ctxe-deeper"><summary>Deeper: keep the shares from running away</summary>
<Prose>With little data, a mix can settle on one layer by accident. The paper adds a penalty <M>{"\\lambda\\sum_j r_j^2"}</M> on the raw numbers, which pulls them, and so the shares, together. With <M>{"\\lambda=1"}</M> the mix is close to a plain mean. With <M>{"\\lambda=0.001"}</M> the numbers can move freely, and on the three tasks this scored slightly higher (85.2 against 85.0, 89.5 against 89.3 and 84.8 against 84.6).</Prose></details>

<H2>{"4. Both sides at once"}</H2>
<Prose>Think of “She put the <strong>bat</strong> back in the cave”. “Put back” suggests a thing, “cave” an animal. A person weighs both together. In ELMo, each reader makes up its mind alone.</Prose>
<Prose><a href={topic('self-attention-multi-head-attention')}>Self-attention</a> removes this wall. Every place looks at every other place, on both sides, in each layer. A stack of such layers without any mask on the future is called a <strong>bidirectional encoder</strong>. BERT (2018) is the best-known one. A model like GPT-2 uses the same kind of layers, but each place may look only at itself and what came before it, since it is trained to guess what comes next.</Prose>
<MeetFigure />
<Prose>In the GPT-2 and BERT panels, follow the lines down from the top “bank”. In GPT-2 they never reach “fished”. In the ELMo panel the words stand in the middle. The forward reader runs above them from left to right, the backward reader below them from right to left, each with two layers. Every state gets the state beside it and the one from the layer before. Together they cover every word, but the two colours meet only in the box at the right, when the halves are put side by side. In BERT every place in the first layer has already mixed both sides, and the second layer works with those mixtures.</Prose>
<Prose>There is a price. An encoder that sees both sides cannot be trained to guess the next word, because it can already see it. BERT hides some words and guesses those, which <a href={topic('masked-language-modeling-bert-style')}>Masked Language Modeling</a> covers. For the same reason it does not write text from left to right.</Prose>
<H3>{"A test that needs no opinion"}</H3>
<Prose>Take two texts with the same beginning: “He looked for the bat that lived in the dark cave” and “He looked for the bat so that he could practise his swing”. If a model reads only to the left, its vector for “bat” <em>must</em> be the same in both. We wrote 12 such pairs and ran both models. For GPT-2, the largest change in any number, in any layer, was 0 to five decimals. For BERT it was 3.5, and the lowest cosine between the two vectors of a pair was 0.34. This is no judgement of quality. GPT-2 does what it was built for, and it can still use the later words when it reaches them. But at the word itself, it cannot know.</Prose>

<H2>{"5. Take the right vector"}</H2>
<Prose>A model like BERT gives you a large array of numbers: layers × places × 768. Choosing your word’s vector from it is called the <strong>readout</strong>. It is easy to get wrong, and a wrong readout raises no error. Two questions settle it.</Prose>
<ReadoutFigure />
<H3>{"Which place?"}</H3>
<Prose>The tokenizer cuts rare words into pieces (<a href={topic('byte-pair-encoding-bpe-wordpiece-sentencepiece-unigram')}>Tokenization</a> explains how). “Beekeeper” becomes “bee” and “##keeper”, two places with two vectors. You can take the first, the last or their mean. A study of nine languages found that it depends on the task: for grammatical forms, the first piece was the worst choice, while for names it hardly mattered. The mean is a fair start. Whatever you choose, do the same everywhere.</Prose>
<Prose>Find the places by character positions, not by counting words. The tokenizer reports from which character to which each piece runs. It also adds places that are not words: <Id>{"[CLS]"}</Id> at the start, <Id>{"[SEP]"}</Id> at the end, and <Id>{"[PAD]"}</Id> to fill up short texts in a batch. Leave them out of a word’s vector, and pass the <strong>attention mask</strong>, which tells the model which places are only filling.</Prose>
<H3>{"Which layer?"}</H3>
<Prose>BERT base has 12 such layers, usually called <strong>blocks</strong>, and the library returns 13 sets of vectors in <Id>{"hidden_states"}</Id>. We call them <strong>entries</strong>:</Prose>
<ul><li>The <strong>input table</strong> is not in the list. It holds one row per piece, like the tables of Word Embeddings.</li><li><strong>Entry 0</strong> is what enters the first block: the table row plus a vector for the position, rescaled. It changes when the word moves, but no other word has touched it.</li><li><strong>Entries 1 to 12</strong> leave blocks 1 to 12. These are contextual.</li></ul>
<Prose>So the output of block 11 is entry 11, or −2 counted from the end. People often take the last entry, or the mean of the last four. Neither is always best. For ELMo, for example, the upper layer was better at telling senses apart and the lower one at parts of speech (section 3 has the figures).</Prose>
<H3>{"Written out"}</H3>
<Program file="read_vectors.py" />
<Output file="read_vectors.py output">{`device: cuda

1. 'bank' in two sentences: (13, 2, 768) = entries, sentences, numbers
   input table      1.000   (the same row twice)
   entry 0          0.971
   entry 1          0.816
   entry 6          0.637
   entry 11         0.535
   entry 12         0.511

2. A short text padded to the length of a long one, entry 12
   mask passed    cosine with the unpadded vector 1.0000   largest change 0.0000
   mask ignored   cosine with the unpadded vector 0.8888   largest change 0.7355

3. Words cut into several pieces, entry 12
   snow ##board ##er        first/last 0.450   first/mean 0.859
   un ##rea ##dable         first/last 0.745   first/mean 0.878
   bee ##keeper             first/last 0.583   first/mean 0.908

4. One entry too early: 'bank' in sentence 1
   entry 11 against entry 12: 0.909`}</Output>
<Prose>The first part uses a shorter first sentence than section 1, so its last cosine is 0.511 and not 0.53. Even that small change shows in the vector. Look at the way down: the table gives 1, entry 0 gives 0.971, because “bank” stands at another place in the second sentence, and from entry 1 on the two uses move apart.</Prose>
<Prose>The other parts measure three mistakes. With the mask, filling up a short text changes nothing in the first four decimals. Without it, the same word in the same sentence drops to a cosine of 0.889 with itself. For words in several pieces, the first and the last piece are far from interchangeable (0.45 to 0.75). And reading one entry too early gives a different vector (0.909), with no warning of any kind. The run used a laptop graphics card and took about a minute, most of it for loading.</Prose>
<H3>{"Does the vector follow the meaning?"}</H3>
<Prose>Now the question left open in section 1. Take 8 words with two clear senses each: bank, bat, letter, match, mouse, plant, seal and spring. For every sense there are 8 sentences. Average the vectors of the word in the example sentences of each sense, and you have one point per sense. A sentence is placed with the sense whose point has the higher cosine with it. The sentence being placed never helps to make the point.</Prose>
<Prose>Could a much simpler method do the same? In “The baseball player swung the bat”, the word “baseball” gives the answer away, with no need for a vector of “bat”. So there are two kinds of sentences. In the 80 <strong>plain</strong> ones the sense is clear. The 48 <strong>crossed</strong> ones contain words that belong with the other sense: “The baseball team found a bat asleep in the roof of the stadium.” Only plain sentences serve as examples for the averages. And next to the model stands a rule that never looks at the word itself: average the table rows of the words within three places, and compare those.</Prose>
<Prose>You should know how the sentences were made. We wrote all 128 for this lesson, and no rule or model picked them. The 48 were written to mislead. 17 sentences were edited after simple rules had been scored on them: nine because small words such as “the” gave the sense away, and eight in a review because the sense was unclear or a phrase was used twice. That was before any model saw them, and nothing was changed afterwards. The crossed sentences are also longer, about 12 words against 8, so a gap between the two kinds need not come from the misleading words alone.</Prose>
<Prose>The reach of three places needs a warning too. While planning, we tried two places, three places and the whole sentence, with the crossed sentences in view, and kept three because it did best on them. That is partly luck in the rule’s favour.</Prose>
<Prose>Which entry should be used? Trying all 13 on the crossed sentences and reporting the best would be choosing by luck. The program chooses on the plain sentences only, and then scores the crossed ones at that entry.</Prose>
<Program file="sense_test.py" />
<Output file="sense_test.py output">{`device: cpu
words per sentence: plain 8.3, crossed 12.0

BERT: sentences placed with the right sense
entry       0   1   2   3   4   5   6   7   8   9  10  11  12
plain /80  43  72  76  76  77  77  77  77  75  77  77  76  78
crossed/48 25  27  27  27  28  30  31  32  33  34  35  36  34

entry chosen on the plain sentences: 12
plain    BERT 78/80   nearby-word rule 47/80   difference +31, 95% interval +23 to +39
crossed  BERT 34/48   nearby-word rule 33/48   difference +1, 95% interval -6 to +8

crossed, out of 6 per word
  bank    BERT 6   rule 5
  bat     BERT 3   rule 3
  letter  BERT 5   rule 4
  match   BERT 6   rule 4
  mouse   BERT 1   rule 4
  plant   BERT 4   rule 5
  seal    BERT 4   rule 2
  spring  BERT 5   rule 6

crossed sentences BERT placed wrongly
  [animal] During the ball game a bat circled above the players and squeaked.
  [animal] The baseball team found a bat asleep in the roof of the stadium.
  [club] In the dark cave he found an old wooden bat with a cracked handle.
  [coil] The flower pot stands on a spring that bounces when touched.
  [animal] Beside the leaking pipe a seal lifted its whiskers.
  [animal] He put down the envelope and watched the seal swim away.
  [factory] Trees and grass surround the plant where engines are built.
  [factory] Fresh leaves are delivered to the plant and packed by machines.
  [mail] The boy who could not read the alphabet kept the letter in its envelope.
  [animal] Behind the computer the mouse had hidden three babies.
  [animal] The programmer screamed when the mouse ran over the keyboard.
  [animal] Last night a mouse chewed through the cable of the screen.
  [device] The cat jumped on the desk and chewed the cable of a mouse.
  [device] She plugged in a grey mouse shaped like a small animal.

the nearby-word rule with other reaches; difference = BERT - rule, 95% interval
  2 places        plain 40   crossed 30   crossed difference +4, -2 to +10
  3 places        plain 47   crossed 33   crossed difference +1, -6 to +8
  4 places        plain 53   crossed 35   crossed difference -1, -8 to +6
  whole sentence  plain 48   crossed 25   crossed difference +9, +3 to +15

BERT, entry 12, text cut off after the word (examples cut too)
plain    whole 78/80   cut 68/80   difference +10, 95% interval +5 to +15
crossed  whole 34/48   cut 22/48   difference +12, 95% interval +7 to +18

BERT, entry 12, the same with a full stop put back (examples cut too)
plain    whole 78/80   cut 71/80   difference +7, 95% interval +2 to +12
crossed  whole 34/48   cut 23/48   difference +11, 95% interval +5 to +17

GPT-2, a different model: sentences placed with the right sense
entry       0   1   2   3   4   5   6   7   8   9  10  11  12
plain /80  40  57  59  71  70  70  70  68  69  66  65  66  67
crossed/48 24  19  22  24  23  26  29  29  28  30  30  31  28
entry chosen on the plain sentences: 3

12 pairs of texts with the same beginning
  BERT   entry 12 largest change in any number, all entries 3.54765   lowest cosine 0.337   right sense 23/24
  GPT-2  entry 3  largest change in any number, all entries 0.00000   lowest cosine 1.000   right sense 12/24`}</Output>
<Prose>Start with the plain sentences. At entry 0, which has no context, BERT gets 43 of 80, about what guessing gives. One block later it is 72. At entry 12, the one chosen, it is 78, while the rule on nearby words gets 47. In clear sentences the vector follows the sense very well.</Prose>
<Prose>Now the crossed ones: 34 of 48 for BERT, 33 for the rule. <strong>BERT got more right, but on 48 sentences we cannot tell this from chance.</strong> The 95% interval for the difference runs from −6 to +8 sentences. It comes from drawing the sentences again and again, within each word and sense, and counting the difference each time. Both methods are always scored on the same drawn sentences.</Prose>
<Prose>How much depends on the reach of the rule? Here are four, each compared with BERT’s 34:</Prose>
<Table caption="The nearby-word rule with four reaches" headings={['Words used', 'Plain, right of 80', 'Crossed, right of 48', 'BERT minus rule, crossed (95% interval)']} rows={[['two places each side', '40', '30', '+4 (−2 to +10)'], ['three places', '47', '33', '+1 (−6 to +8)'], ['four places', '53', '35', '−1 (−8 to +6)'], ['the whole sentence', '48', '25', '+9 (+3 to +15)']]} />
<Prose>With a reach of two, three or four, 48 sentences are too few to tell the rule from BERT. Over the whole sentence the rule falls to about what guessing gives. A likely reason shows in “After a swim in the river she went to the bank to pay a bill”: “river” is five places away from “bank”, so a rule with a reach of three never meets it. “Crossed” therefore means that the sentence <em>somewhere</em> contains words of the other sense. It is a trap for a method that reads everything, as BERT does, and often no trap at all for one that looks only next door. The two did not face the same difficulty.</Prose>
<SenseCurveFigure />
<Prose>The drawing shows all entries, but only entry 12 was chosen by the plain sentences. Entry 11 happens to reach 36 on the crossed ones. Switching to it now would be choosing with the answers in view.</Prose>
<Prose>The words differ a lot. BERT places all six crossed sentences right for “bank” and “match”, and only one for “mouse”. “Behind the computer the mouse had hidden three babies” lands with the device. So a contextual vector takes in the <em>words around it</em>, and those are not always a guide to the meaning. Whether the mixing itself or our simple method (one mean per sense, from five examples) causes these misses was not tested. Eight words and one writer say nothing about English in general, either. A study on real texts, with 20 words and equally broad senses, found BERT accurate even with few examples per sense; it is linked under Further learning.</Prose>
<Prose>One more test asks whether the right side of the sentence matters. Cut every text off after the word and score BERT again at the same entry. On the crossed sentences it falls from 34 to 22, on the plain ones from 78 to 68, and both intervals, made in the same way, stay clear of 0. The cut does more than hide the later words: the text gets shorter, the full stop goes, and the end marker stands right behind the word. BERT rarely met texts that break off like this. So we ran it again with a full stop put back after the word. BERT then gets 23 crossed and 71 plain sentences right. The drops, 11 and 7, are a little smaller, and their intervals still stay clear of 0. The texts remain short and often ungrammatical, so part of the drop may come from that.</Prose>
<Prose>GPT-2 is listed as a different model, not as a fair opponent: it differs in much more than direction. On the 12 pairs with the same beginning it gets exactly 12 of 24. It has to, since it gives both endings the same vector, and one of the two is then wrong. BERT gets 23.</Prose>
<FlowCheck prompt="Someone reports: “We tried all 13 entries on our test sentences. Entry 11 is best with 36 of 48, so BERT beats the rule.” What went wrong?"><Prose>The entry was chosen on the same sentences that give the score, so luck is counted as skill. Choose on other sentences, score once, and give an interval for the difference. Here that leaves 34 against 33.</Prose></FlowCheck>

<H2>{"6. Why a high cosine can mean little"}</H2>
<Prose>Take GPT-2 and read our 128 sentences at the last entry. Two uses of a word in the same sense have a mean cosine of 0.99. (GPT-2’s last entry is rescaled once more after block 12; the other entries are not.) That sounds like proof. But two uses in different senses also have 0.99. And so do two <em>different words</em>, such as “bank” and “mouse”.</Prose>
<Prose>A cosine has no fixed scale. Whether 0.6 is high depends on what unrelated words score. So measure that: take random places from ordinary text, pair them up and average the cosines. We call the result the <strong>background</strong>.</Prose>
<CrowdFigure />
<Prose>The text is an excerpt from Alice’s Adventures in Wonderland, about 4,000 places. In BERT, random places score between 0.08 and 0.31, depending on the entry. In GPT-2 the lowest value is 0.489, and at the last entry they reach 0.96. The same 0.6 is therefore a clear sign at one spot and less than nothing at another.</Prose>
<Prose>When the background is far above 0, all vectors share a direction. They are crowded into a narrow cone instead of being spread all around. Papers call this <strong>anisotropy</strong>; here it is <strong>crowding</strong>.</Prose>
<H3>{"A few numbers can do most of the work"}</H3>
<Prose>Where does the shared direction come from? Often from a handful of the 768 numbers, which are large in every word. Here is the effect with four vectors of three numbers. A and B agree in the two small numbers, C and D agree in the other way. But the first number is 10 in A and C and 3 in B and D.</Prose>
<FourVectorsFigure />
<Prose>As they are, A looks closer to C (0.92) than to B (0.88), since the large first number decides. Two repairs are common. <strong>Centring</strong> subtracts the mean of each number, measured on a background text. <strong>Standardising</strong> also divides by the spread:</Prose>
<Equation>{"z_i=\\frac{x_i-\\mu_i}{\\sigma_i}"}</Equation>
<Prose>Here <M>{"\\mu_i"}</M> is the mean of the <M>{"i"}</M>-th number over the background and <M>{"\\sigma_i"}</M> its standard deviation. For our four vectors the means are 6.5, 1.5 and 1.5, and the deviations 3.5, 1.5 and 1.5. A becomes (1, 1, −1) and B (−1, 1, −1). Now A is closer to B: 0.33 against −0.33. Centring alone would not have done it, because the first number still varies the most: −0.46 for A with B, and 0.46 for A with C.</Prose>
<Program file="crowding.py" />
<Output file="crowding.py output">{`mean [6.5 1.5 1.5]  spread [3.5 1.5 1.5]
raw           cos(A, B) +0.880   cos(A, C) +0.917
centred       cos(A, B) -0.463   cos(A, C) +0.463
standardised  cos(A, B) +0.333   cos(A, C) -0.333

device: cuda   background sentences: 125

bert-base-uncased: 3861 places in the background text
       background cosine              share of raw        128 sentences, raw       standardised             right, raw/standardised
entry  raw    centred standard.  top 1  top 3  (coordinate)  same / other / word      same / other / word      plain /80  crossed /48
    0  0.084  +0.001  +0.001     0.32   0.45   (308)         0.95 / 0.95 / 0.08       0.95 / 0.95 / 0.09       43/43      25/25
    1  0.142  +0.002  +0.001     0.64   0.70   (308)         0.87 / 0.86 / 0.12       0.86 / 0.84 / 0.09       72/70      27/25
    2  0.195  +0.003  +0.002     0.77   0.79   (308)         0.84 / 0.80 / 0.15       0.81 / 0.77 / 0.10       76/76      27/27
    3  0.188  +0.002  +0.001     0.75   0.77   (308)         0.80 / 0.75 / 0.18       0.76 / 0.70 / 0.11       76/76      27/28
    4  0.211  +0.001  +0.001     0.77   0.79   (308)         0.77 / 0.70 / 0.24       0.72 / 0.64 / 0.13       77/77      28/29
    5  0.244  +0.000  +0.000     0.78   0.81   (308)         0.76 / 0.67 / 0.28       0.70 / 0.59 / 0.14       77/77      30/30
    6  0.231  +0.000  -0.000     0.75   0.80   (308)         0.75 / 0.65 / 0.29       0.69 / 0.56 / 0.15       77/78      31/31
    7  0.221  +0.000  -0.000     0.63   0.77   (308)         0.75 / 0.63 / 0.29       0.68 / 0.54 / 0.15       77/77      32/32
    8  0.221  +0.000  -0.000     0.57   0.77   (308)         0.74 / 0.60 / 0.31       0.67 / 0.51 / 0.16       75/77      33/33
    9  0.207  +0.000  +0.000     0.53   0.71   (308)         0.72 / 0.58 / 0.31       0.65 / 0.48 / 0.18       77/77      34/35
   10  0.237  +0.001  +0.001     0.54   0.64   (308)         0.72 / 0.57 / 0.33       0.65 / 0.47 / 0.19       77/77      35/35
   11  0.308  +0.001  +0.001     0.67   0.69   (308)         0.74 / 0.60 / 0.39       0.64 / 0.46 / 0.19       76/77      36/36
   12  0.262  +0.000  +0.000     0.30   0.32   (308)         0.69 / 0.55 / 0.34       0.61 / 0.43 / 0.16       78/78      34/34
special places, last entry: norm 14.8  ordinary places 14.6 | middle entry 6: norm 16.1  ordinary 21.6

gpt2: 4041 places in the background text
       background cosine              share of raw        128 sentences, raw       standardised             right, raw/standardised
entry  raw    centred standard.  top 1  top 3  (coordinate)  same / other / word      same / other / word      plain /80  crossed /48
    0  0.598  +0.003  +0.004     0.07   0.20   (674)         0.95 / 0.95 / 0.65       0.95 / 0.95 / 0.13       40/43      24/23
    1  0.703  +0.004  +0.003     0.26   0.64   ( 64)         0.97 / 0.97 / 0.68       0.93 / 0.93 / 0.12       57/59      19/22
    2  0.650  +0.003  +0.003     0.30   0.61   ( 64)         0.96 / 0.96 / 0.60       0.90 / 0.90 / 0.13       59/60      22/23
    3  0.613  +0.002  +0.002     0.28   0.64   ( 64)         0.94 / 0.93 / 0.60       0.86 / 0.85 / 0.14       71/69      24/22
    4  0.561  +0.001  +0.001     0.27   0.66   ( 64)         0.91 / 0.90 / 0.58       0.82 / 0.79 / 0.14       70/69      23/22
    5  0.534  +0.001  +0.001     0.28   0.68   (447)         0.90 / 0.88 / 0.58       0.78 / 0.75 / 0.15       70/70      26/24
    6  0.504  +0.001  +0.000     0.33   0.70   (447)         0.89 / 0.87 / 0.59       0.77 / 0.73 / 0.16       70/70      29/27
    7  0.496  +0.001  +0.000     0.37   0.70   (447)         0.88 / 0.87 / 0.61       0.76 / 0.71 / 0.17       68/69      29/28
    8  0.489  +0.000  +0.000     0.37   0.65   (447)         0.88 / 0.86 / 0.64       0.74 / 0.69 / 0.18       69/69      28/29
    9  0.514  +0.000  +0.000     0.35   0.69   (447)         0.88 / 0.86 / 0.67       0.71 / 0.66 / 0.19       66/66      30/29
   10  0.576  +0.000  +0.000     0.31   0.78   (447)         0.87 / 0.85 / 0.69       0.67 / 0.61 / 0.19       65/68      30/29
   11  0.712  +0.001  +0.001     0.28   0.79   (373)         0.90 / 0.88 / 0.79       0.62 / 0.56 / 0.20       66/66      31/29
   12  0.960  +0.008  +0.001     0.75   0.98   (496)         0.99 / 0.99 / 0.99       0.56 / 0.49 / 0.17       67/65      28/31
special places, last entry: norm 73.6  ordinary places 236.5 | middle entry 6: norm 2962.9  ordinary 79.8`}</Output>
<Prose>In real models the pattern is the same. At the last entry of GPT-2, a single one of the 768 numbers supplies 75% of the background cosine, and three supply 98%. In BERT one number, the 308th counted from 0, leads at every entry, with a share between 30% and 78%.</Prose>
<Prose>Standardising brings the background to 0 at every entry. For GPT-2’s last entry, the three means of 0.99 become 0.56 for the same sense, 0.49 for the other sense and 0.17 for different words. Now the numbers can be read.</Prose>
<Table caption="Four rows of the output. Mean cosines: same sense / other sense / other word" headings={['Model, entry', 'Raw', 'Standardised', 'Plain right, of 80', 'Crossed right, of 48']} rows={[['BERT, 6', '0.75 / 0.65 / 0.29', '0.69 / 0.56 / 0.15', '77 → 78', '31 → 31'], ['BERT, 12', '0.69 / 0.55 / 0.34', '0.61 / 0.43 / 0.16', '78 → 78', '34 → 34'], ['GPT-2, 6', '0.89 / 0.87 / 0.59', '0.77 / 0.73 / 0.16', '70 → 70', '29 → 27'], ['GPT-2, 12', '0.99 / 0.99 / 0.99', '0.56 / 0.49 / 0.17', '67 → 65', '28 → 31']]} />
<Prose>The arrows lead from raw to standardised vectors.</Prose>
<Prose>But look at the last two columns before you celebrate. Did standardising place more sentences right? For BERT’s last entry it is 34 of 48 before and after. For GPT-2’s it is 28 and then 31 on the crossed sentences, but 67 and then 65 on the plain ones. We find no clear gain. The method in section 5 compares two cosines at the same entry, and a direction that all vectors share adds nearly the same to both. Standardising made the size readable. It did not add knowledge.</Prose>
<Prose><strong>Does a cosine of this size mean the same sense?</strong> Pick two sentences and see where their cosine falls among all pairs of that word. Then change the entry, and switch to standardised vectors.</Prose>
<SenseLab />
<Prose>At the table every pair sits at 1. At entry 0 the pairs have barely moved. For “bank” at entry 12, the two groups are almost separate. Then choose “mouse” with “animal, crossed 2” and “device, plain 5”. Their senses differ, yet they score 0.82, higher than most pairs that share a sense. Standardising shifts all marks to the left but leaves this order nearly as it was.</Prose>
<H3>{"What to compare instead"}</H3>
<ul><li>Compare <strong>ranks</strong>, not sizes. “Closer to this sense than to that one” survives a shared direction much better than “0.6”.</li><li>Never compare a cosine from one entry or model with one from another without its background.</li><li>Report the background beside the score, or standardise with a separate text. Do not use the text you are testing.</li><li>Leave the special places out of the background, such as <Id>{"[CLS]"}</Id> and the first place in GPT-2. They often have unusual lengths or directions.</li></ul>
<Prose>Do not turn this into a rule that crowding is a fault to be removed. Some studies found that spreading the vectors out made little difference to grouping texts, and vectors that form clusters cannot be spread evenly. A classifier trained on the vectors learns its own scaling anyway. The trouble starts when a person or a program reads a raw cosine as a meaning. Vectors <em>trained</em> so that a higher cosine means a better match are the subject of <a href={topic('sentence-transformers-dense-retrieval-e5-gte-bge')}>Sentence Transformers & Dense Retrieval</a>.</Prose>
<FlowCheck prompt="Two words have a cosine of 0.91 at some layer of GPT-2. A colleague calls them near-synonyms. What do you ask first?"><Prose>What do random words score at that layer? If the background is 0.9, then 0.91 says nothing. Ask for the background or a rank: how many random pairs score higher?</Prose></FlowCheck>

<H2>{"7. Asking a layer a question"}</H2>
<Prose>People say that lower layers of BERT “know grammar” and higher ones “know meaning”. How would one find out? Keep the model fixed. Take the vectors of one entry. Train a small classifier to read a property from them, such as the part of speech. This classifier is called a <strong>probe</strong>. If it does well on fresh words, the property can be read from the vectors.</Prose>
<Prose>But a probe is itself a learner. With enough freedom, it could learn by heart that “dog” is a noun. Then the score says something about the probe, and nothing about the layer.</Prose>
<ProbeFigure />
<Prose>A <strong>control task</strong> catches this. Give each word one random tag and keep it: if “saw” is drawn as a verb, it is a verb everywhere. The vectors cannot hold these tags, as we have just invented them. A probe that still gets them right has memorised words. The difference between the two scores is the <strong>selectivity</strong>:</Prose>
<Equation>{"\\text{selectivity}=\\text{real task}-\\text{control}"}</Equation>
<Prose>In the paper that introduced this, a linear probe scored 97.2% on parts of speech and 71.2% on the control, a selectivity of 26.0 points. A probe with one hidden layer scored 97.3% and 92.8%: 4.5 points. The real scores are nearly equal, so only the control shows that the larger probe could have learned almost anything.</Prose>
<Prose>Control tags exist only for words seen in training. On an unseen word the random tag cannot be known, so the control has to fail there. That is why selectivity is computed on <strong>seen words only</strong>. Three more comparisons belong beside a probe: always giving a word its most frequent tag; the input table, which has no context; and the same network with random, untrained weights.</Prose>
<H3>{"A small run"}</H3>
<Prose>The data are 200 short sentences from the English Web Treebank with the part of speech marked by people: 1,188 words for training, 341 for development, 370 for the test. How strongly to hold the probe’s weights down was chosen inside the training part.</Prose>
<Program file="probe.py" />
<Output file="probe.py output">{`device: cuda
tokens: train 1188, development 341 (229 seen words), test 370 (233 seen words)

most frequent tag per word: seen words 87.8, unseen 39.3

development tokens, % right. Selectivity = task - control, seen words only
          linear probe                              one hidden layer (100)      untrained network
entry     cv    seen  unseen  control  select.      seen  control  select.      seen  unseen
table    85.4   87.8   75.9    98.4    -10.6        86.5    99.6    -13.1        88.2    27.7
0        84.7   88.6   77.7    98.0     -9.3        86.9    99.6    -12.7        84.7    29.5
1        90.1   90.0   83.0    99.0     -9.0        90.0    98.7     -8.7        84.7    25.0
2        92.7   92.6   85.7    97.5     -4.9        93.4    98.7     -5.2        84.3    28.6
3        93.8   93.9   88.4    94.5     -0.6        94.3    97.2     -2.9        84.7    29.5
4        93.5   95.2   89.3    91.7      3.5        95.6    93.0      2.6        84.7    32.1
5        93.7   96.1   86.6    86.3      9.8        95.6    89.4      6.3        84.3    31.2
6        93.8   96.1   86.6    83.1     13.0        95.6    85.9      9.8        82.5    24.1
7        93.6   96.1   83.0    79.3     16.7        95.6    81.5     14.1        83.0    25.9
8        92.3   95.2   82.1    74.5     20.7        95.6    78.2     17.5        83.8    20.5
9        91.0   94.8   82.1    71.0     23.7        94.3    74.4     19.9        82.1    24.1
10       90.7   92.6   83.9    68.0     24.6        93.4    72.2     21.3        83.8    25.0
11       90.3   93.0   83.0    67.7     25.3        92.1    70.2     22.0        80.8    26.8
12       89.1   93.9   75.9    69.4     24.5        92.6    71.9     20.7        78.6    26.8

entry chosen by cross-validation inside training: 3
development        seen    probe 93.9  input table 87.8  difference +6.1, 95% interval +2.5 to +9.6
development        seen    probe 93.9  most frequent tag 87.8  difference +6.1, 95% interval +2.5 to +9.5
development        unseen  probe 88.4  input table 75.9  difference +12.5, 95% interval +4.4 to +22.0
development        unseen  probe 88.4  most frequent tag 39.3  difference +49.1, 95% interval +39.0 to +59.2
test               seen    probe 97.9  input table 91.8  difference +6.0, 95% interval +3.4 to +8.7
test               seen    probe 97.9  most frequent tag 91.8  difference +6.0, 95% interval +3.4 to +8.8
test               unseen  probe 87.6  input table 75.2  difference +12.4, 95% interval +7.5 to +17.3
test               unseen  probe 87.6  most frequent tag 32.8  difference +54.7, 95% interval +45.8 to +62.8`}</Output>
<ProbeCurveFigure />
<Prose>Read the drawing from the left. At the input table the probe gets 87.8% of the seen words right, exactly as many as the rule “give each word its most frequent tag”. That makes sense, because a table row says which word it is and nothing more. The control says the same more loudly: 98.4%. A row is a perfect name tag, so any list of random tags can be learned from it. The selectivity is <em>negative</em>, −10.6 points.</Prose>
<Prose>Training alone, by five-fold cross-validation, chose entry 3. There the probe gets 93.9% of the seen words, 6.1 points more than the table (95% interval +2.5 to +9.6, drawing whole sentences again). But its control still scores 94.5%. On seen words we cannot exclude that this probe learned many of them by heart.</Prose>
<Prose>The unseen words help here, since nothing about them can be learned by heart. At entry 3 the probe tags 88.4% of them correctly. From the table it is 75.9%, and always guessing the most frequent tag of all gives 39.3%. On the test sentences the figures are 87.6, 75.2 and 32.8, and the gain over the table is 12.4 points (+7.5 to +17.3). So part of speech can be read from entry 3, better than from the table, and memory does not explain it.</Prose>
<Prose>How fresh are those test sentences? They also serve as the test part in <a href={topic('conditional-random-fields-crf')}>Conditional Random Fields</a>. The rule “most frequent tag” had been scored on them while this lesson was planned. The probe met them for the first time in our first full run, with the entry already chosen. Afterwards a trial with only three training steps and one repeat of the full run scored them again. The repeat gave the same numbers, and its output is shown above. Nothing was chosen or changed because of any of these scores.</Prose>
<Prose>Two more things are worth noticing. The untrained network also gets about 84% of the seen words at most entries, which looks respectable. On unseen words it falls below a third. It passes on which word it was given and little else. And the control falls from 99.0% at entry 1 to 67.7% at entry 11. That fits the idea that higher entries hold less about which word stands there and more about its surroundings, but we did not test the idea.</Prose>
<Prose>Our linear probe and the one with a hidden layer behave almost alike, unlike in the paper. With 768 numbers per word and only 1,188 words to learn from, a linear probe already has room to memorise. So do not borrow a selectivity from somebody else’s paper. Measure it on your own data. The run took about five minutes on the graphics card.</Prose>
<H3>{"What a probe cannot tell you"}</H3>
<ul><li><strong>It does not show use.</strong> A property can be readable from the vectors while the model ignores it. To show use, you have to change the property inside the model and see whether the output changes.</li><li><strong>A low score does not show absence.</strong> The property may be there in a form this probe cannot read.</li><li><strong>The best layer for a probe is not the place where the knowledge lives.</strong> Each block passes on most of what it receives, so information gathered early can be read in many entries.</li></ul>
<Prose>With these limits, larger studies do find an order in BERT: parts of speech are read best from lower layers than, for example, which phrases refer to the same person. It is a tendency over many sentences, not a division into departments. <a href={topic('attention-visualization-probing')}>Attention Visualization & Probing</a> (planned) goes on from here.</Prose>
<FlowCheck prompt="A probe reads tense from entry 5 with 94%, and from the input table with 92%. Is tense “encoded in layer 5”?"><Prose>Hardly a finding. The table does nearly as well without any context, because most English verb forms show their tense. Report the 2 points gained, with an interval, and the control.</Prose></FlowCheck>

<H2>{"8. Keep it frozen, or train it"}</H2>
<Prose>So far the encoder never changed. We read its vectors and trained something small on top. The other choice is <strong>fine-tuning</strong>: letting the training on your task change the encoder’s own weights as well. <a href={topic('transfer-learning-fine-tuning-strategies')}>Transfer Learning & Fine-Tuning Strategies</a> teaches both in full. Here is only what the last sections add to the decision.</Prose>
<Table caption="Frozen vectors or fine-tuning?" headings={['Your situation', 'Start with', 'Why']} rows={[
  ['many tasks read the same texts', 'frozen', 'one pass through the encoder serves them all, and the vectors can be stored'],
  ['a handful of examples per class', 'frozen, nearest mean or a linear probe', 'there is little to fit, so there is little to overfit'],
  ['you want to know what a model holds', 'frozen', 'fine-tuning would change the thing you are studying'],
  ['one task, a few thousand labels, the last points matter', 'fine-tuning', 'the encoder can move the information the task needs to where it is read'],
]} />
<Prose>How much is at stake? In the BERT paper’s test on names in news text, fine-tuning the base model reached an F1 of 96.4 on the development set. The best frozen version came within 0.3 of that. But look at what sat on top of it: the last four entries joined together, fed into a two-layer recurrent network, which was trained. “Frozen” says nothing about how small the rest is.</Prose>
<Prose>One study compared the two on 20 ambiguous words. Averaging frozen vectors for each sense worked with as few as three example sentences per sense, and leaned less towards the common sense than fine-tuning did. <a href={topic('text-classification-ner-sequence-labeling')}>Text Classification, NER & Sequence Labeling</a> shows how to put a trained layer on these vectors, for a whole text or for each word.</Prose>

<H2>{"9. Later encoders, one problem each"}</H2>
<Prose>BERT came out in 2018. The encoders after it keep the outline, and each repairs one thing that turned out to be weak. That is the easiest way to remember them. (<a href={topic('bert-t5-encoder-encoder-decoder-landmarks')}>BERT & T5</a> (planned) covers the two starting points themselves, and <a href={topic('masked-language-modeling-bert-style')}>Masked Language Modeling</a> the training task.)</Prose>
<VariantsFigure />
<H3>{"RoBERTa: BERT had stopped too early"}</H3>
<Prose>RoBERTa (2019) kept the architecture and the task. Its authors asked what happens if you train the same model longer and on more text. They used 160 GB of text where BERT had 16, larger batches and up to 500,000 steps, and dropped the second task of guessing whether two passages belong together. Scores rose at every stage. The lesson reaches beyond this model: before crediting a clever change, check that the older model had the same training.</Prose>
<H3>{"ALBERT: too many stored numbers"}</H3>
<Prose>ALBERT (2019) makes the file small in two ways. First, the table. With 30,000 pieces and vectors of 768 numbers it holds 23,040,000. ALBERT gives each piece only 128 numbers and one shared matrix that widens them to 768:</Prose>
<Equation>{"30{,}000\\cdot128+128\\cdot768=3{,}938{,}304"}</Equation>
<Prose>Second, the blocks. One block holds about 7.09 million numbers. BERT stores twelve different ones, 85.1 million in all. ALBERT stores one and runs it twelve times.</Prose>
<Table caption="Stored numbers, in millions" headings={['Part', 'BERT base', 'ALBERT base']} rows={[
  ['table', '23.0', '3.9'], ['blocks', '85.1', '7.1'], ['these two together', '108.1', '11.0'], ['whole model, as the paper gives it', '108', '12'],
]} />
<Prose>The paper’s figure for ALBERT includes smaller parts that the count above leaves out. Now the catch. A text still passes through twelve blocks, so there is about as much to calculate as before: in the paper, the small ALBERT trains only 1.2 times as fast as BERT with a ninth of the numbers. And it scores lower, 80.1 against 82.3 on average over the paper’s tasks. Fewer stored numbers is not the same as less work.</Prose>
<H3>{"ELECTRA: a lesson at every place"}</H3>
<Prose>Masked training asks BERT about 15% of the places. In a text of 20 pieces that is 3 questions, while the work is done for all 20. ELECTRA (2020) asks at all 20. A small helper model, the <strong>generator</strong>, fills masked places with plausible words: “the chef cooked the meal” becomes “the chef <em>ate</em> the meal”. The main model must mark each place as <em>original</em> or <em>replaced</em>. (What counts as original when the generator happens to be right is in <a href={topic('masked-language-modeling-bert-style')}>Masked Language Modeling</a>.)</Prose>
<Prose>Afterwards the generator is thrown away. Why? It was kept small on purpose, and its only job is to make mistakes that are hard to spot. The model that learned to notice that “ate” does not quite fit is the one worth keeping. The set-up looks like a duel, but the generator is not rewarded for fooling anyone. It is trained to guess the masked word, as BERT is. With this signal ELECTRA matched RoBERTa in the paper with less than a quarter of the computation.</Prose>
<H3>{"DeBERTa: what a word is, and where it stands"}</H3>
<Prose>BERT adds the vector of the position to the vector of the piece before the first block, and from then on the two are mixed. DeBERTa (2020) keeps them apart. Each block compares content with content, and also content with <em>distance</em>: “two words before me” gets a vector of its own. The later DeBERTaV3 (2021) also swaps masked guessing for ELECTRA’s task, and gained about three points on the inference test MNLI (does one sentence follow from another, contradict it, or neither?) by its authors’ count, from 86.3 to 89.3 for the base size.</Prose>
<details className="ctxe-deeper"><summary>Deeper: how DeBERTa scores a pair of words</summary>
<Prose>In self-attention, the score of word <M>{"i"}</M> for word <M>{"j"}</M> is one dot product of a query and a key. DeBERTa adds up three. Superscript c stands for content and r for relative position; <M>{"\\delta(i,j)"}</M> is the distance from <M>{"i"}</M> to <M>{"j"}</M>, cut off beyond a limit.</Prose>
<Equation>{"\\begin{aligned}a_{ij}=\\tfrac{1}{\\sqrt{3d}}\\big(&q^{c}_i\\cdot k^{c}_j\\\\&+q^{c}_i\\cdot k^{r}_{\\delta(i,j)}\\\\&+k^{c}_j\\cdot q^{r}_{\\delta(j,i)}\\big)\\end{aligned}"}</Equation>
<Prose>With vectors of two numbers: content query (1, 2), content key (2, 1), position key (1, 0), position query (0, 1). The three products are 4, 1 and 1. Their sum, 6, divided by <M>{"\\sqrt{3\\cdot2}=2.449"}</M>, gives 2.449. The first product asks “does this word matter to me?”, the second “does a word at that distance matter to me?”, the third “does this word matter to someone at my distance?”.</Prose>
<Prose>Distances are sorted into buckets. With a limit of 3, the word at place 5 sees places 0 to 10 in the buckets 5, 5, 5, 5, 4, 3, 2, 1, 0, 0, 0. All places from two before me and further back share bucket 5, and all from three after me and further on share bucket 0. So the model knows “far before me” but not how far. The true positions are added near the output only, where the masked word is guessed.</Prose></details>
<H3>{"ModernBERT: short and slow"}</H3>
<Prose>BERT reads at most 512 pieces, and every piece is compared with every other. Doubling the text means four times as many pairs. ModernBERT (December 2024) reads up to 8,192. In two of every three blocks a place looks only at its neighbourhood, 64 places to each side. Every third block is global.</Prose>
<LocalFigure />
<Prose>In a local block, news travels one neighbourhood per block. In the small grid a place reaches 1 neighbour, after two local blocks 2, after three 3. A single global block connects everything. In the base model 8 of 22 blocks are global, in the version of the library used here. For a full text of 8,192 pieces that leaves 37% of the pairs of an all-global model, for 512 pieces 51%. (That counts pairs, not seconds.)</Prose>
<Prose>The lower strip shows a second saving. To run texts of different lengths together, one normally pads them to the longest. ModernBERT packs them end to end and keeps them apart by the mask. It also replaces the learned position vectors with <a href={topic('positional-encodings-sinusoidal-learned-rope-alibi')}>rotary ones</a>. <a href={topic('sparse-linear-attention-variants')}>Sparse & Linear Attention</a> has more on windows.</Prose>
<Prose>If you change over from BERT, three things differ for your program. There are no segment numbers, so do not pass <Id>{"token_type_ids"}</Id>. The model’s limit of 8,192 is not the limit of every model built on it, so read the settings of the one you load. And its entries count differently: 22 blocks, so 23 entries. ModernBERT is trained on English and code. mmBERT (September 2025) applies its design to more than 1,800 languages, and its authors report quality that varies by language, so test yours. <a href={topic('multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer')}>Multilingual & Cross-Lingual NLP</a> takes that up.</Prose>
<Prose>One name you will meet often is missing from the drawing, because it changes the size and not the design. DistilBERT (2019) is a smaller student trained to imitate BERT: 40% smaller, 60% faster, and by its authors’ measure 97% as good. <a href={topic('knowledge-distillation-for-llms-deepseek-r1-distill-cot-distillation')}>Knowledge Distillation</a> explains how.</Prose>
<Prose>None of these could be run for this lesson; only BERT and GPT-2 were on the computer used. The figures are the papers’ own, each from its own set-up, so they do not rank the models against each other.</Prose>
<FlowCheck prompt="A team moves from BERT base to ALBERT base because the server is too slow. Will that help?"><Prose>Hardly. The file shrinks to a ninth, but each text still goes through twelve blocks of the same width. If the time per text is the problem, use fewer or cheaper blocks (a distilled model) or shorter texts, or pack the batches without padding.</Prose></FlowCheck>

<H2>{"10. An encoder beside a large language model"}</H2>
<Prose>In December 2026 most people meet language models as chat programs that read from left to right and write. Is there still a reason to use an encoder? The evidence points both ways, and it helps to see what each study held equal.</Prose>
<Table caption="Four comparisons" headings={['Study', 'What was compared', 'Result', 'Keep in mind']} rows={[
  ['Ettin (2025, ICLR 2026)', 'encoders and left-to-right models with the same data and recipe, 17 million to 1 billion numbers', 'encoders ahead at classification and search, the others at writing', 'the fairest comparison of the two designs; says nothing about far larger models'],
  ['Names in Nepali (preprint, December 2026)', 'a fine-tuned multilingual encoder and prompted language models', 'F1 90.0 against 69.0 for the best prompted model', 'the encoder had training data, the others at most ten examples'],
  ['Cost study (preprint, February 2026)', 'fine-tuned BERT and prompted GPT-4o and Claude Sonnet 4.5, on film reviews', 'see the next table', 'one author; prices of January 2026'],
  ['Fine-tuned Llama 3 (2024, revised 2025)', 'RoBERTa large and Llama 3 with 70 billion numbers, both fine-tuned', '91.9 against 88.1% on 20 news groups; 90.8 against 90.1% on user requests', 'the large model was trained on eight A100 cards; no speed or cost given'],
]} />
<Prose>The last row matters. When a very large model is trained on the task as well, it can win: here it was ahead on one data set and about level on the other. The cost study lets us look at price and time:</Prose>
<Table caption="Cost study: long and short film reviews" headings={['Measure', 'BERT, fine-tuned', 'GPT-4o, no examples']} rows={[
  ['long reviews (IMDB), F1', '93.4', '96.1'], ['short snippets (SST-2), F1', '94.4', '87.0'], ['long reviews, cost of a million', '$25', '$843'],
  ['long reviews, middle time', '480 ms', '345 ms'], ['long reviews, slowest 5% take at least', '1,122 ms', '546 ms'], ['short snippets, middle time', '147 ms', '377 ms'],
]} />
<Prose>On the long reviews the encoder is far cheaper. (The table gives no cost for the short ones.) Which one is better, and which one is faster, depends on the length of the text. BERT ran on two ordinary processors here, while the hardware behind GPT-4o is not known, so the times compare two services, not two designs. The best prompted result on the long reviews, 96.5, came from Claude with examples in the prompt, at $2,120 a million.</Prose>
<Table caption="Where to start" headings={['Situation', 'Start with', 'Then measure']} rows={[
  ['a fixed set of labels, a few thousand examples, many texts a day', 'a fine-tuned encoder', 'its F1 against a prompted model on a few hundred of your texts'],
  ['a new task with almost no labels', 'a prompted language model', 'agreement with labels you make yourself'],
  ['the answer is free text', 'a model that writes', 'how often a person finds a wrong statement (an encoder could only choose or mark)'],
  ['texts may not leave your computer', 'an encoder, or an open model you run', 'time per text on the machine you have'],
  ['marking spans or scoring pairs for search', 'an encoder', 'whether a larger model repays its cost'],
]} />
<Prose>The two also work together. A large model can label examples that a person checks, and an encoder can learn from them. If the job is a choice among described options with a trustworthy probability, see <a href={topic('typed-decision-models-calibrated-neural-decision-systems')}>Typed Decision Models</a>.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution. After the shorter route you can do tasks 1, 3, 4 and 7. Task 2 needs section 3, task 5 section 7, task 6 section 9, and task 8 sections 8 to 10.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Which half changes? — core"}</H3>
<Prose>Three sentences: (i) “The old crane was sold in May.” (ii) “The old crane was nesting in May.” (iii) “An unusual crane was sold in May.” Compare the vector of “crane” in (i) with the one in (ii), and in (i) with the one in (iii). Which parts are equal in the first layer of ELMo above the word vectors? And in GPT-2, and in BERT?</Prose>
<details><summary>Hint</summary><Prose>For each reader, write down the words it has seen when it arrives at “crane”.</Prose></details>
<details><summary>Solution</summary><Prose>(i) and (ii) begin alike and end differently: ELMo’s forward half is equal, the backward half is not. (i) and (iii) end alike and begin differently: the backward half is equal, the forward half is not. GPT-2 gives equal vectors for (i) and (ii), because it reads only “The old crane”, and different ones for (i) and (iii). In BERT every pair differs. So for (i) and (ii), GPT-2 cannot know at this word whether it is a machine or a bird.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Mix three layers — core"}</H3>
<Prose>The raw weights are 0, 0.7 and 1.4; the layers are (4, 0), (1, 1) and (0, 5); the scale is 0.5. Compute the shares and the mix. Then the last raw weight grows to 10. What does the mix become, roughly, and what has the task told you?</Prose>
<details><summary>Hint</summary><Prose><M>{"e^{0.7}=2.014"}</M> and <M>{"e^{1.4}=4.055"}</M>. Divide each by the sum of all three.</Prose></details>
<details><summary>Solution</summary><Prose>The sum is 7.069 and the shares are 0.141, 0.285 and 0.574. Before scaling the mix is <M>{"(4\\cdot0.141+0.285,\\;0.285+5\\cdot0.574)=(0.851,3.153)"}</M>, after scaling (0.425, 1.577).</Prose><Prose>With a raw weight of 10 the last share is above 0.999. The mix is then almost exactly half of the last layer, (0, 2.5). The task has learned to ignore the other two. It does not follow that they hold nothing useful, only that this task model gained little from them.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Count the entries — core"}</H3>
<Prose>A model has 24 blocks. A colleague wants what comes out of block 22 and writes <Id>{"hidden_states[21]"}</Id>. How many entries are there, which one is right, and how else can it be written? The text has 9 pieces, <Id>{"[CLS]"}</Id> and <Id>{"[SEP]"}</Id> included, in a batch padded to 20. Over how many places should a mean be taken that is meant to cover the words only?</Prose>
<details><summary>Hint</summary><Prose>Entry 0 exists before any block has run.</Prose></details>
<details><summary>Solution</summary><Prose>There are 25 entries, 0 to 24. The output of block 22 is entry 22, or −3 counted from the end. The colleague reads block 21, and nothing will warn them: the shape is the same. The mean covers 7 places: not the 11 padded ones, and not the two markers. A mean over the mask alone would cover 9.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two high scores — core"}</H3>
<Prose>At one entry of a model, “harbour” and “anchor” score 0.86. Random places there score 0.79 on average, and 90 of 1,000 random pairs reach 0.86. At another entry of the same model they score 0.52, where random places average 0.21 and 4 of 1,000 random pairs reach 0.52. A report says “the two words are 86% similar”. Correct it, and say what you would compute next.</Prose>
<details><summary>Hint</summary><Prose>Which score would surprise you more if the two words had nothing in common?</Prose></details>
<details><summary>Solution</summary><Prose>A cosine is not a percentage, and 0.86 is not even unusual at the first entry: 9% of random pairs get there. The 0.52 is the stronger sign, since only 0.4% of random pairs reach it. A fair report says: “more similar than all but 4 in 1,000 random pairs, at this entry”.</Prose><Prose>Next, standardise both entries with a separate background text and look at the ranks again. And use many occurrences of each word: a single pair of sentences may share a topic by chance.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Which probe do you believe? — core"}</H3>
<Prose>Two probes read the case of a noun from the same frozen vectors. Probe P: 89% right, 58% on its control task. Probe Q: 91% right, 87% on its control. A probe on the input table gets 85%. All on words seen in training. What does each number tell you? Which probe would you report, and what may you not claim?</Prose>
<details><summary>Hint</summary><Prose>What must a probe be able to do to score 87% on random labels?</Prose></details>
<details><summary>Solution</summary><Prose>Selectivity is 31 points for P and 4 for Q. Q can learn nearly any labelling of the words by heart, so its 91% says little about the vectors. Report P. But compare it with the table too: 85% of the answers are right without any context, so context adds 4 points for P.</Prose><Prose>You may say that case can be read from these vectors by a simple classifier, a little better than from the table. You may not say that the model uses case, nor that another entry with a lower score has lost it. Ask for the scores on unseen words and an interval over sentences before believing the 4 points.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A smaller file — core"}</H3>
<Prose>An encoder has 50,000 pieces, vectors of 1,024 numbers and 24 blocks. Count a block as <M>{"12d^2"}</M> numbers. How many are stored? Now split the table with a width of 256 and share one block. How many are left, and what happens to the time for one text?</Prose>
<details><summary>Hint</summary><Prose>The split table has two parts: pieces by 256, and 256 by 1,024.</Prose></details>
<details><summary>Solution</summary><Prose>Before: 51,200,000 for the table and <M>{"24\\cdot12{,}582{,}912=301{,}989{,}888"}</M> for the blocks, 353.2 million together. After: 13,062,144 and 12,582,912, together 25.6 million, about 14 times fewer. The text still runs through 24 blocks, so the time hardly changes. The file and the memory for it shrink.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Test a word of your own — main task"}</H3>
<Prose>Choose a word with two clear senses that is not in <Id>{"senses.txt"}</Id> and is a single piece for BERT. Write 16 sentences in the same format. Before you run the model, check your sentences: does a rule that sees only the previous word, the next word or the length get many right? Then add them to a copy of the file and run <Id>{"sense_test.py"}</Id>. It chooses the entry again from all plain sentences. Name that entry, and report your word’s count of 6 beside the nearby-word rule.</Prose>
<details><summary>Hint</summary><Prose>A single word gives 10 plain and 6 crossed sentences. How many would you get right by tossing a coin, and how often would a coin do as well as your result?</Prose></details>
<details><summary>Solution</summary><Prose>A good answer fixes the sentences first and changes none afterwards. It names the entry and does not search for the best one. It prints both counts, and the misses.</Prose><Prose>Mind the size. With 6 crossed sentences a coin gets 5 or more right in 7 of 64 cases, 11%. So “5 of 6” for one word is weak evidence, whatever the word. If your rule scores high, look for the giveaway: often an article (“in spring” against “the spring”), or a word used in all sentences of one sense.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Choose a model — core"}</H3>
<Prose>Pick a starting point for each job, and name one measurement that would change your mind: (a) mark drug names in 5 million short notes that must stay in the clinic, with 3,000 marked examples; (b) write a two-line summary for each of 50 contracts; (c) sort letters into six departments, with 20 labelled letters in total.</Prose>
<details><summary>Hint</summary><Prose>Ask what comes out, how often, how many labels there are, and where the text may go.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A fine-tuned encoder running in the clinic: a fixed output, many texts, enough labels. A much higher span F1 from a larger model that also runs there, at a time the clinic can afford, would change this. (b) A model that writes. An encoder cannot; it could only pick sentences. A person’s check for wrong statements decides whether the result is usable at all. (c) A prompted language model, or frozen vectors with the nearest mean per department. Compare them on a hundred more labelled letters; with 20 you cannot tell them apart.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/">Jurafsky and Martin, Speech and Language Processing, chapter 10</a> (draft of August 2026), free online. Word senses, crowded vectors and probing in textbook form. Read it after section 7.</li>
<li><a href="https://arxiv.org/abs/2102.12452">Belinkov (2022), Probing Classifiers: Promises, Shortcomings, and Advances</a>. Short and critical. It goes with section 7.</li>
<li><a href="https://arxiv.org/abs/2008.11608">Loureiro and colleagues (2021), Analysis and Evaluation of Language Models for Word Sense Disambiguation</a>. The test of section 5 done at a serious size, with 20 words and real text.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1802.05365">Peters and colleagues (2018), Deep Contextualized Word Representations</a>: ELMo, the mix of layers, tables 1, 2, 5 and 6.</li>
<li><a href="https://arxiv.org/abs/1810.04805">Devlin and colleagues (2018), BERT</a>: frozen and fine-tuned scores for names, section 5.3.</li>
<li><a href="https://huggingface.co/docs/transformers/model_doc/bert">Hugging Face Transformers, BERT</a>: what <Id>{"hidden_states"}</Id> contains.</li>
<li><a href="https://arxiv.org/abs/2102.10864">Ács, Kádár and Kornai (2021), Subword Pooling Makes a Difference</a>: first piece, last piece or a mix.</li>
<li><a href="https://arxiv.org/abs/1909.00512">Ethayarajh (2019), How Contextual are Contextualized Word Representations?</a>: crowding in ELMo, BERT and GPT-2.</li>
<li><a href="https://arxiv.org/abs/2109.04404">Timkey and van Schijndel (2021), All Bark and No Bite</a>: a few coordinates behind most of the cosine, and how to repair it.</li>
<li><a href="https://aclanthology.org/2023.acl-short.103/">Ait-Saada and Nadif (2023), Is Anisotropy Truly Harmful?</a> and <a href="https://arxiv.org/abs/2402.03191">Mickus, Grönroos and Attieh (2024), Isotropy, Clusters, and Classifiers</a>: when crowding does no harm.</li>
<li><a href="https://arxiv.org/abs/1909.03368">Hewitt and Liang (2019), Designing and Interpreting Probes with Control Tasks</a>: random labels and selectivity.</li>
<li><a href="https://arxiv.org/abs/1905.05950">Tenney, Das and Pavlick (2019), BERT Rediscovers the Classical NLP Pipeline</a>: which layers different kinds of information are read from.</li>
<li><a href="https://arxiv.org/abs/1907.11692">Liu and colleagues (2019), RoBERTa</a>; <a href="https://arxiv.org/abs/1909.11942">Lan and colleagues (2019), ALBERT</a>; <a href="https://arxiv.org/abs/2003.10555">Clark and colleagues (2020), ELECTRA</a>; <a href="https://arxiv.org/abs/1910.01108">Sanh and colleagues (2019), DistilBERT</a>.</li>
<li><a href="https://arxiv.org/abs/2006.03654">He and colleagues (2020), DeBERTa</a> and <a href="https://arxiv.org/abs/2111.09543">DeBERTaV3 (2021)</a>, its table 2.</li>
<li><a href="https://arxiv.org/abs/2412.13663">Warner and colleagues (2024), ModernBERT</a> and <a href="https://arxiv.org/abs/2509.06888">Marone and colleagues (2025), mmBERT</a>.</li>
<li>Section 10: <a href="https://arxiv.org/abs/2507.11412">Ettin</a>; <a href="https://arxiv.org/abs/2612.16916">names in Nepali</a>; <a href="https://arxiv.org/abs/2602.06370">the cost study</a>, its tables 2 and 3; <a href="https://arxiv.org/abs/2412.08587">fine-tuned Llama 3</a>, its table 3.</li>
<li>Sentences, background text and part-of-speech data: <a href={files + 'data-provenance.md'}>about the data</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why one row per word is not enough; tell what each reader has seen when it reaches a word; mix layers by hand; take the right vector out of a model; judge a cosine against its background; test what a vector holds without fooling yourself; and choose an encoder, or none, for a stated reason.</Prose>
<Prose>Related lessons: <a href={topic('word-embeddings-word2vec-glove-fasttext')}>Word Embeddings</a> is where the fixed table comes from. <a href={topic('masked-language-modeling-bert-style')}>Masked Language Modeling</a> shows how an encoder is trained, and <a href={topic('self-attention-multi-head-attention')}>Self-Attention</a> how a block mixes the words. <a href={topic('pca-dimensionality-reduction')}>PCA & Dimensionality Reduction</a> explains the directions along which vectors vary most.</Prose>
<Prose>From here: <a href={topic('sentence-transformers-dense-retrieval-e5-gte-bge')}>Sentence Transformers & Dense Retrieval</a> trains one vector per text so that the order of the cosines means something. <a href={topic('text-classification-ner-sequence-labeling')}>Text Classification, NER & Sequence Labeling</a> trains labels on top of these vectors. <a href={topic('attention-visualization-probing')}>Attention Visualization & Probing</a> (planned) goes further into what a model holds and what it uses.</Prose>
</section>
</div> };
