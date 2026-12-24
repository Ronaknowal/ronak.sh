import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AlignmentFigure, BackTranslationFigure, CometFigure, CountingFigure, DifferenceFigure, FaultsFigure, LowResourceFigure, ManyToOneFigure, MissingNounFigure, ResampleFigure, SentencePairsFigure, ThreeLanguagesFigure, TranslatorFigure, WindowsFigure } from '../../components/lesson-labs/machine-translation-reading-flow/MtrFigures.jsx';
import { CandidateLab, CountingLab, EditLab } from '../../components/lesson-labs/machine-translation-reading-flow/MtrLabs.jsx';
import { Table } from '../../components/lesson-labs/machine-translation-reading-flow/MtrShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/machine-translation/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-parallel-data-and-its-noise", "1. Parallel data and its noise"], ["2-which-word-goes-with-which", "2. Which word goes with which?"], ["3-a-translator-that-writes-sentences", "3. A translator that writes sentences"], ["4-choosing-one-output", "4. Choosing one output"], ["5-count-the-shared-pieces-bleu-and-chrf", "5. Count the shared pieces: BLEU and chrF"], ["6-what-the-counts-miss", "6. What the counts miss"], ["7-is-the-difference-real", "7. Is the difference real?"], ["8-more-data-from-one-language-back-translation", "8. More data from one language: back-translation"], ["9-borrow-from-another-language", "9. Borrow from another language"], ["10-what-one-sentence-cannot-tell", "10. What one sentence cannot tell"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Machine Translation & Cross-Lingual Transfer', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mtr-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="How an encoder and a decoder produce a sequence, as in Sequence-to-Sequence & Encoder-Decoder; reading over source states, as in Attention Mechanism (Bahdanau, Luong); the Transformer Block Architecture. Section 7 uses an interval, as in Hypothesis Testing & Confidence Intervals.">Learn translation from pairs of sentences, choose among possible outputs, judge the result without fooling yourself, and extend a system to a language with few pairs.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 3, 5, 6, 9 and 10. Sections 4, 7 and 8 go deeper: searching for an output, comparing two systems fairly, and making extra training pairs.</Prose>
<Prose>A program that is used in many countries shows its messages in many languages. One of them says that a folder cannot be opened. A translator has to say the same thing in other words, in another order, and often with a different number of words. This lesson builds such a translator, and then asks how we can know whether it is any good.</Prose>
<Prose>Here is such a message in three languages. A line joins words that carry the same meaning. An AI assistant wrote it for this lesson, like every other Spanish and German sentence made up for this page. No native speaker has read them.</Prose>
<ThreeLanguagesFigure />
<Prose>“Cannot” is one word in English, three in Spanish (“not is possible”) and two in German. The folder stands last in English and near the front in German, which also moves its verb to the end. So a translator cannot replace word by word. It has to learn what goes with what, and in which order to say it.</Prose>
<Prose><a href={topic('sequence-to-sequence-encoder-decoder')}>Sequence-to-Sequence & Encoder-Decoder</a> trained a model on verbs, where every input had one right answer. A sentence has many right translations. That single difference changes the data, the search and above all the scoring.</Prose>

<H2>{"1. Parallel data and its noise"}</H2>
<Prose>Nobody writes down rules for all this. A translator learns from texts that exist in two languages: laws, film subtitles, web pages, software messages. Such a collection is a <strong>parallel corpus</strong>, or bitext. Its unit is the <strong>sentence pair</strong>: a source sentence <M>{"x"}</M>, in the language we translate from, and a target sentence <M>{"y"}</M>, in the language we translate into.</Prose>
<Prose>Documents do not come in pairs of sentences. Someone, or some program, has to find them first.</Prose>
<SentencePairsFigure />
<Prose>This step is <strong>sentence alignment</strong>. Often one sentence goes with one. A translator may also split a sentence in two, as with the second, or leave one out, as with the fourth. Programs decide from sentence lengths and from how close the meanings of two sentences are according to a multilingual encoder (one network that reads many languages; see <a href={topic('multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer')}>Multilingual & Cross-Lingual NLP</a>). When they slip by one row, every pair after that is wrong.</Prose>
<Prose>So parallel data is never clean. Here are five kinds of damage to look for.</Prose>
<FaultsFigure />
<Prose>In the first pair nobody translated anything: the Spanish stands unchanged on the English side. In the second, a title from the original program stands in front of the translation. The third says 8 on one side and 6 on the other. In the fourth, a <strong>placeholder</strong> is gone: the program fills in a name at that spot, and now it cannot. The two halves of the last pair have nothing to do with each other.</Prose>
<Prose>Is damage worth the trouble? Huda Khayrallah and Philipp Koehn tested it in 2018 by adding damaged pairs to a clean German–English collection. The worst kind was the first: German source sentences copied to the English side. When such pairs amounted to only 5% of the clean data, the score of their neural system fell from 27.2 to 17.6 (section 5 explains the score). It had learned that copying is sometimes right, and started to copy.</Prose>
<Prose>The direction matters. With the same fault turned round, English sentences standing on the German side as well, the score stayed between 26.7 and 27.2, even when these pairs were as many as the clean ones. The target side was still good English, and that is the side the model learns to write.</Prose>
<H3>{"Check a collection"}</H3>
<Prose>Most of these faults can be found with simple checks. The program below runs them on 57 Spanish–English pairs. They were written for this lesson, with six faults planted among them. The Spanish words were checked in a dictionary.</Prose>
<Program file="prepare_data.py" />
<Output file="prepare_data.py output">{`flags               planted fault           pair
length              -                       ¡Listo! | Your photos are ready
copied              copied source           Imprimir la foto | Imprimir la foto
title               extra text              [Photo Size]: Elegir el tamaño de la foto | Choose the size of the photo
number              number changed          Enviar 8 archivos por correo | Send 6 files by email
placeholder         placeholder lost        La foto está guardada | The photo {name} is saved
none                wrong partner           Girar la foto | Close the folder
length              translation cut short   Borrar todo | Delete the photos older than one year

5 of 6 planted faults flagged; 1 sound pair flagged too`}</Output>
<Prose>Both mistakes of the checker are typical. “¡Listo!” means “Ready!”. As a free translation it is fine, but it is much shorter than its partner. And “Rotate the photo” next to “Close the folder” passes every check, because lengths, numbers and signs all fit. To catch that one we must know which words belong together, which is the subject of section 2.</Prose>
<Prose>A flag is therefore a reason to look, not a reason to delete. A copied brand name is fine. A title in front can be cut off, and the pair is saved. Only a wrong partner has to go.</Prose>
<H3>{"A real collection"}</H3>
<Prose>For everything that needs thousands of pairs, this lesson uses the interface messages of the 3D program Blender, version 4.5. Volunteers have translated the same English messages into dozens of languages. That is rare and useful: later we can compare two source languages while the English side stays exactly the same.</Prose>
<Table caption="Flagged pairs among 21,663 messages of 3 to 25 English words, Blender 4.5. The last column counts titles in all messages" headings={['Language', 'Copied', 'Number differs', 'Length', 'Placeholder', 'Title in front']} rows={[['Catalan', '57', '97', '104', '5', '5,011'], ['Spanish', '62', '31', '77', '1', '0'], ['French', '62', '57', '21', '1', '0'], ['Slovak', '58', '93', '8', '3', '0']]} />
<Prose>In the copied pairs here, English stands on the other side. For translating into English that is the mild direction; for translating from English it would be the harmful one. Most checks find one case in a few hundred. The last column finds something else: thousands of Catalan messages carry an English title in square brackets before the translation, and none in the other three languages do. That is no accident of one translator’s typing but one habit repeated thousands of times. A model trained on it would learn to expect English titles in Catalan. Cutting them off repairs all of them at once.</Prose>
<Prose>Keep the limits of this collection in mind for every number below. The messages are short, seven words on average; one test message in five has only three. Many are commands or fragments. They come from one program, with hardly any people or conversation in them. All were written in English first, so when we translate <em>into</em> English, the source text is itself a translation, which can make the task easier. And each message has only one translation to compare with. Blender’s translations are free software under the GPL. This page shows counts and scores from them; every sentence you see was written for the lesson.</Prose>
<H3>{"Split once, for all languages"}</H3>
<Prose>One trap comes with having the same message in several languages. Suppose the Spanish pairs and the Catalan pairs are each split at random into training and test. Then an English sentence can be a test answer for Catalan and a training target for Spanish. The model has seen the answer. So split the English messages once, and let every language follow.</Prose>
<Prose>Near copies leak in the same way: two messages may differ in one word. The program puts messages that are nearly alike into one group and keeps a group on one side of the split. (<a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing & Cleaning</a> and <a href={topic('data-curation-deduplication-minhash-bloom-filters')}>Data Curation & Deduplication</a> show how to find near copies.) That leaves 20,355 training messages, 300 for development, on which we make choices, and 600 for the final test. Leading titles have been removed.</Prose>
<Prose>The grouping is not perfect. Section 3 trains and tests on the shorter messages, and 104 of its 504 test messages still differ from a training message in only one word, changed, added or left out. We come back to them there.</Prose>

<H2>{"2. Which word goes with which?"}</H2>
<Prose>We have sentence pairs, but nobody marked which words belong together. Look at what we would like to know.</Prose>
<AlignmentFigure />
<Prose>This is a <strong>word alignment</strong>. Spanish words run across, English words run down, and a filled cell joins two words that translate each other. In the first grid the links cross: Spanish puts the colour after the house, English before it. In the second, one English word fills three cells.</Prose>
<Prose>Can links be learned from pairs alone? In 1993 Peter Brown and colleagues at IBM showed how, with a series of models. The first, <strong>Model 1</strong>, is small enough to do by hand. Take three pairs: la casa / the house, la flor / the flower, casa azul / blue house. If you know no Spanish, you can still work it out. “La” is in the first two pairs, and so is “the”. That leaves “casa” for “house”. The model turns this reasoning into counting.</Prose>
<CountingFigure />
<Prose>At the start every link is equally believable. In the first pair, “the” could come from “la” or from “casa”, so each gets half of it. Now collect: “la” receives half a “the” from the first pair and half from the second, half a “house” and half a “flower”. That is 2 in all. Divide by 2, and “la” is translated as “the” with a share of 1/2, and as “house” or “flower” with 1/4 each.</Prose>
<Prose>Write <M>{"t(y\\mid x)"}</M> for such a share: the probability that source word <M>{"x"}</M> is translated as target word <M>{"y"}</M>. (The letter stands for translation; it is not a time.) Now use these shares to divide the words again:</Prose>
<Equation>{"\\text{share of }y\\text{ that goes to }x=\\frac{t(y\\mid x)}{\\sum_{x'}t(y\\mid x')}"}</Equation>
<Prose>The sum below the line runs over all source words <M>{"x'"}</M> of the same pair. Round two, for “la”:</Prose>
<ol>
<li><strong>“The” in the first pair.</strong> “La” offers 1/2 and “casa” only 1/4, because “casa” also occurred with “blue house”. So “la” gets <M>{"\\tfrac{1/2}{1/2+1/4}=\\tfrac23"}</M>.</li>
<li><strong>“The” in the second pair.</strong> “La” offers 1/2 and so does “flor”, which has been seen only once. The share stays at 1/2.</li>
<li><strong>“House” and “flower”.</strong> “La” offers 1/4 against 1/2 from the other word, both times. It gets 1/3 of each.</li>
<li><strong>Add and divide.</strong> The total is <M>{"\\tfrac23+\\tfrac12+\\tfrac13+\\tfrac13=\\tfrac{11}{6}"}</M>. “The” holds <M>{"\\tfrac76"}</M> of it, so <M>{"t(\\text{the}\\mid\\text{la})=\\tfrac{7}{11}"}</M>, up from 1/2.</li>
</ol>
<Prose>Each round makes the better link stronger, and the next round builds on that. Move the rounds below. Then take the third pair out, then the second, and watch when “the” and “house” can no longer be told apart.</Prose>
<CountingLab />
<Prose>With one pair the two readings stay tied forever. Every pair that shares some of its words, but not all, is evidence. This is why a translator needs many different sentences and gains little from the same sentence repeated.</Prose>
<Prose>Guess the hidden links from the current shares, then compute new shares from the guessed links: this is the EM algorithm, the same procedure that sorts points into clusters in <a href={topic('gaussian-mixture-models-gmm-em-algorithm')}>Gaussian Mixture Models & the EM Algorithm</a>. There the hidden fact is the cluster of a point, here the source word behind a target word. Model 1 has a pleasant property: its likelihood has no false peaks, so more rounds never get stuck in a poor solution.</Prose>
<H3>{"On real pairs"}</H3>
<Prose>A real program needs one more thing. Some target words have no partner, like “do” in an English question. So every source sentence gets an extra, empty word, <strong>NULL</strong>, which can take them.</Prose>
<Program file="align.py" />
<Output file="align.py output">{`three toy pairs, t(y | x) in exact fractions
  round 1: t(the|la) = 1/2  t(house|la) = 1/4  t(flower|la) = 1/4
  round 2: t(the|la) = 7/11  t(house|la) = 2/11  t(flower|la) = 2/11
  round 3: t(the|la) = 29435/39357  t(house|la) = 4756/39357  t(flower|la) = 574/4373
  round 20: t(the|la) = 1.0000
  first pair alone, round 50: t(the|la) = 1/2, t(house|la) = 1/2

56 written pairs, English given Spanish, 10 rounds
  foto      photo 0.96, the 0.04, folder 0.00
  carpeta   folder 0.99, the 0.01, in 0.00
  borrar    delete 0.99, photos 0.00, the 0.00
  archivos  files 1.00, copy 0.00, the 0.00
  posible   cannot 0.99, the 0.01, photo 0.00
Spanish given English
  cannot    posible 0.35, no 0.34, es 0.31
links, English word <- Spanish word: cannot <- posible, open <- abrir, the <- <null>, folder <- carpeta
links, Spanish word <- English word: no <- cannot, es <- cannot, posible <- cannot, abrir <- open, la <- <null>, carpeta <- folder

lowest scores, each pair judged by a table learned from the other pairs
  -13.21  ¡Listo! | Your photos are ready
  -10.18  Borrar todo | Delete the photos older than one year   (planted: translation cut short)
   -7.56  Usar letras azules | Use blue letters
   -6.83  Girar la foto | Close the folder   (planted: wrong partner)
   -6.74  Guardar los cambios antes de cerrar | Save the changes before closing`}</Output>
<Prose>From 56 pairs, five of them faulty, the program has found that “foto” is “photo” and “borrar” is “delete”. Three things in this output deserve a closer look.</Prose>
<ul>
<li><strong>Direction.</strong> The table for English given Spanish links “cannot” to one word, “posible”, because every English word here must choose a single source word. Turned round, each of “no”, “es” and “posible” chooses “cannot”, and all three links appear. Programs therefore align in both directions and combine the results.</li>
<li><strong>Common words.</strong> “The” went to NULL and not to “la”. Spanish spreads “the” over “el”, “la”, “los” and “las”, while the empty word is present in every sentence.</li>
<li><strong>Order is ignored.</strong> Model 1 would give the same links if we shuffled a sentence. Brown’s later models add position, and how many words one word may produce.</li>
</ul>
<Prose>Now the wrong partner of section 1 can be caught. Train the table on all other pairs, then ask how well it explains this one. “Rotate the photo” beside “Close the folder” is among the five lowest. But so are three sound pairs, whose words hardly occur elsewhere in this small sample. The score cannot tell a wrong pair from an unfamiliar one.</Prose>
<Prose>With <Id>{"--blender"}</Id> the same program learns from 20,355 real pairs:</Prose>
<Output file="align.py --blender output, last part">{`21,515 usable messages in 16,989 near-duplicate groups

20,355 Blender pairs, English given Spanish, 8 rounds, 77 s
  hueso     bone 0.96, bones 0.03, posebone 0.00, color 0.00
  malla     mesh 1.00, the 0.00, a 0.00, to 0.00
  curva     curve 0.87, spline 0.12, curves 0.01, point 0.00
  archivo   file 0.99, archive 0.00, filename 0.00, saved 0.00
  posible   cannot 0.48, unable 0.16, be 0.14, can 0.11
  la        the 0.81, of 0.07, to 0.04, ' 0.03
Spanish given English
  cannot    no 0.38, posible 0.32, es 0.30, puede 0.00
600 held-out pairs: a true pair outscores a pair shifted by one row 99.8 times in 100`}</Output>
<Prose>“Hueso” is a bone, “malla” a mesh. Many different sentences have made these shares sharp. “La” now goes mostly to “the”, and “posible” divides itself between “cannot” and “unable”, two ways in which the English messages say the same thing.</Prose>
<Prose>The last line asks how well the score separates good pairs from bad. Take 600 pairs that were not used for learning, shift one side by a row, and compare: a true pair scores higher than a shifted one 99.8 times in 100. Do not be too impressed. This is an easy test, because shifted pairs have nothing to do with each other. A pair in which only a “not” was lost would be much harder to catch.</Prose>
<FlowCheck prompt="A collection holds the pair la casa / the house a hundred times and nothing else. After 50 rounds, what does the table say about “la”?"><Prose>“The” 1/2, “house” 1/2. A hundred copies repeat one clue. A single different pair that contains “la” would help more.</Prose></FlowCheck>

<H2>{"3. A translator that writes sentences"}</H2>
<Prose>A table of word translations cannot write a sentence. It does not know that “azul” moves in front of “house”, or that “no es posible” should become one word. We need a model of whole target sentences, given the source:</Prose>
<Equation>{"P(y\\mid x)=\\prod_{i=1}^{n}P(y_i\\mid y_1,\\dots,y_{i-1},\\,x)"}</Equation>
<Prose>From here on, <M>{"x"}</M> and <M>{"y"}</M> are whole sentences again, and <M>{"y_1,\\dots,y_n"}</M> are the pieces of the target, the last of them an END mark. The product says: write one piece at a time, and at each step look at the whole source and at what is already written.</Prose>
<TranslatorFigure />
<Prose>This is the encoder–decoder of the earlier lessons. The encoder returns one vector per source piece. While writing “folder”, the decoder looks at all of them through cross-attention, and here we would hope that most of the weight falls on “carpeta”. So attention does part of the job that alignment did in section 2, and nobody has to supply the links. It is still not an alignment: it was trained to predict the next piece, and can put its weight elsewhere. <a href={topic('attention-mechanism-bahdanau-luong')}>Attention Mechanism</a> and <a href={topic('transformer-block-architecture')}>Transformer Block Architecture</a> give the details; nothing in them changes for translation.</Prose>
<Prose>Two choices are particular to translation. Source and target use one shared vocabulary of pieces, so that names, numbers and placeholders can be copied and related words share pieces (<a href={topic('vocabulary-design-multilingual-tokenization')}>Vocabulary Design</a>). And training shows the decoder the reference translation as “what is already written”, while in use it reads its own output.</Prose>
<Prose>The translator below has three encoder and three decoder blocks of width 256, 5.8 million weights in all, and a vocabulary of 4,000 pieces. It trains on Spanish–English messages of at most ten English words, 17,040 of them, for 3,000 steps. The size was chosen on development data.</Prose>
<Prose>An earlier, smaller model had learned from 2,000 Catalan–English pairs of all lengths. On the 600 final test messages it reached a BLEU of 8.6, and most of its output was unreadable. That is why this section uses more data. It also means that these test messages had been scored once before the model below was planned.</Prose>
<Program file="translate.py" />
<Prose>This program needs your own copy of Blender, since 57 pairs cannot train a translator. Without it, it says so and stops. These are its scores with Blender 4.5:</Prose>
<Output file="translate.py --blender output">{`device: cuda
{'train': 17040, 'dev': 244, 'test': 504} Spanish to English
step   500  loss 3.42  development BLEU 8.0  chrF 29.2  52 s
step  1000  loss 3.29  development BLEU 20.8  chrF 47.5  103 s
step  1500  loss 2.94  development BLEU 22.7  chrF 51.4  154 s
step  2000  loss 1.90  development BLEU 26.4  chrF 53.3  207 s
step  2500  loss 2.15  development BLEU 28.5  chrF 55.4  259 s
step  3000  loss 2.37  development BLEU 30.7  chrF 55.7  309 s
kept step 3000
trained; run the same command again to translate
device: cuda
{'train': 17040, 'dev': 244, 'test': 504} Spanish to English
test, greedy: BLEU 28.0  chrF 57.7

development set
width  exponent   BLEU   chrF  length ratio  empty outputs
    1         0   30.7   55.7         0.880              0
    4         0   30.7   56.4         0.835              0
    4       0.3   31.3   57.0         0.850              0
    4       0.6   31.4   57.2         0.868              0
    4       1.0   31.4   57.2         0.881              0
    4       1.5   31.8   57.5         0.911              0
    4       2.0   31.5   57.3         0.922              0
   32         0   30.1   55.8         0.803              0
   32       0.3   30.7   56.9         0.836              0
   32       0.6   31.1   57.4         0.863              0
   32       1.0   30.6   57.3         0.886              0
   32       1.5   31.3   57.5         0.918              0
   32       2.0   31.4   57.6         0.933              0
chosen on development data: width 32, exponent 2.0
test, chosen setting: BLEU 29.1  chrF 59.3

chosen setting minus greedy, same test messages, 2,000 draws
BLEU: +1.1, 95% interval [-0.1, +2.1]
chrF: +1.6, 95% interval [+0.7, +2.4]`}</Output>
<Prose>The first lines are training: every 500 steps the model translates the development messages and is scored. This took about five minutes on a graphics card (RTX 2060). A processor needs hours; <Id>{"--steps 500"}</Id> gives a quick, weak model. The later lines belong to section 4.</Prose>
<Prose>Is 57.7 much? Two methods without any training give a floor. Handing back the Spanish message unchanged scores 25.1. Finding the most similar Spanish message in the training data and giving its English side scores 39.1. The model is far above both. The 104 test messages that differ from a training message in one word help it a little: on the other 400 it scores 55.6.</Prose>
<Prose>A score alone does not show what the model can do. So here are some translations. We use Spanish messages written for this lesson, none of which is in the collection. There were 14. The judge was an AI assistant too, the one that wrote them; by its judgement nine came out right. These are three of the nine and four of the other five.</Prose>
<Table caption="What the trained translator writes, one piece at a time" headings={['Message', 'Meaning', 'Output']} rows={[['Seleccionar todos los objetos ocultos', 'Select all hidden objects', 'Select all hidden objects'], ['Mostrar el nombre de cada objeto', 'Show the name of each object', 'Show the name of each object'], ['No eliminar los objetos seleccionados', 'Do not remove the selected objects', 'Do not remove selected objects'], ['Eliminar las imágenes que no se usan', 'Remove the images that are not used', 'Remove images that not used'], ['Guardar una copia del archivo antes de cerrar', 'Save a copy of the file before closing', 'Write a copy of the close file before'], ['La carpeta no contiene ninguna imagen', 'The folder contains no image', 'Follow has no image'], ['Mi hermana compró tres manzanas en el mercado', 'My sister bought three apples at the market', 'Treehance tangent highting in most mix']]} />
<Prose>In the first two the words have been put in English order: “objetos ocultos” became “hidden objects”. The fifth has the right words and the wrong sense. The last message is about something the collection never mentions, and the model answers with invented words from its own world of 3D graphics. It has learned to translate one kind of text, not Spanish.</Prose>

<H2>{"4. Choosing one output"}</H2>
<Prose>The model gives a probability to every possible sentence. Which one should it write? <strong>Greedy</strong> decoding takes the most probable piece at each step. <strong>Beam search</strong> keeps several unfinished outputs, the beam, and continues them all, so a slightly weaker start can still win. <a href={topic('sequence-to-sequence-encoder-decoder')}>Sequence-to-Sequence & Encoder-Decoder</a> traces both, and <a href={topic('decoding-strategies-greedy-beam-top-k-top-p-temperature')}>Decoding Strategies</a> adds others.</Prose>
<Prose>It sounds safe to search as widely as possible and take the most probable sentence. For translation this can fail, and the reason is length. Every further piece multiplies the probability by a number below 1. So the log probability can only fall as an output grows, and stopping early looks good.</Prose>
<Prose>How bad can it get? Felix Stahlberg and Bill Byrne searched exhaustively in 2019, with a Transformer trained for news. For 51.8% of the sentences, the single most probable output was the empty one. Ordinary beam search rarely shows this, because it does not find that output. An incomplete search was hiding a fault of the model.</Prose>
<Prose>The usual repair divides by a power of the length <M>{"n"}</M>, counted in pieces with END:</Prose>
<Equation>{"\\text{score}(y)=\\frac{\\log P(y\\mid x)}{n^{\\alpha}}"}</Equation>
<Prose>With <M>{"\\alpha=0"}</M> nothing changes. With <M>{"\\alpha=1"}</M> the score is the average per piece. Larger values favour longer outputs still. In the lab, the trained translator has proposed several outputs for a message written for this lesson. Move the exponent and see which one wins, and whether that is an improvement.</Prose>
<CandidateLab />
<Prose>With “Número de copias del objeto”, an exponent of 0.5 turns “copied” into “copies”: better, if still in the wrong order. With the message about the axis, a larger exponent adds a missing “the” and leaves the wrong verb. With the folder it exchanges one wrong word for another. The exponent chooses among what the model offers. It cannot add what is not there.</Prose>
<Prose>Now take the message about the sister. Its list also contains the empty output, which was added by hand because the search did not find it. The model gives it a log probability of −9.77, and the best sentence the search found only −12.50. So for a message it does not understand, this model would rather write nothing. Beam search hid that, exactly as described above. For the other 13 messages the empty output was less probable than the best sentence.</Prose>
<Prose>The exponent is therefore a setting like any other: choose it on development data, never on the test set. The program tried three beam widths and six exponents:</Prose>
<Table caption="Development set, 244 messages. The length ratio compares all outputs with all references, in pieces" headings={['Beam width', 'Exponent', 'chrF', 'Length ratio']} rows={[['1 (greedy)', '–', '55.7', '0.88'], ['4', '0', '56.4', '0.84'], ['4', '1', '57.2', '0.88'], ['4', '2', '57.3', '0.92'], ['32', '0', '55.8', '0.80'], ['32', '1', '57.3', '0.89'], ['32', '2', '57.6', '0.93']]} />
<Prose>Without an exponent, a wider beam finds more probable outputs, and they are shorter: the length ratio falls from 0.88 to 0.84 to 0.80. The exponent brings the length back. Among the scores the differences are small, and whether they are real is a question for section 7. The program picks the highest, width 32 with exponent 2. That exponent is the largest one tried, so a still larger one might do as well.</Prose>
<Prose>In the Transformers library the same exponent is called <Id>{"length_penalty"}</Id>. Despite the name, a larger positive value makes outputs longer.</Prose>

<H2>{"5. Count the shared pieces: BLEU and chrF"}</H2>
<Prose>So far “better” was a word. To choose a setting we need a number, and people cannot read every output of every trial. The common shortcut: let a person translate the test messages once, and measure how much an output overlaps with this <strong>reference</strong>. (Papers call the output a “hypothesis”.)</Prose>
<Prose>Take the reference “Remove the selected photos from the shared folder” and the output “Delete the chosen photos from the shared folder”.</Prose>
<WindowsFigure />
<Prose>A run of <M>{"n"}</M> neighbouring words is called an <strong>n-gram</strong>. Single words show whether the right words are there, longer runs whether they stand in the right order. <strong>BLEU</strong> (Papineni and colleagues, 2002) puts this into three steps.</Prose>
<ol>
<li><strong>Precision.</strong> For runs of 1, 2, 3 and 4 words, find the share of the output’s runs that occur in the reference: here 6/8, 4/7, 3/6 and 2/5. A run counts at most as often as it stands in the reference. Without this <strong>clipping</strong>, every word of the output “the the the” would count as right.</li>
<li><strong>Combine.</strong> Take the geometric mean of the four: <M>{"(\\tfrac68\\cdot\\tfrac47\\cdot\\tfrac36\\cdot\\tfrac25)^{1/4}=0.541"}</M>. If one of them is zero, the result is zero.</li>
<li><strong>Punish short outputs.</strong> An output that stops after “Remove the selected photos” has a precision of 1 at every length. So BLEU multiplies by a <strong>brevity penalty</strong>.</li>
</ol>
<Equation>{"\\text{BLEU}=100\\cdot BP\\cdot\\Big(\\prod_{n=1}^{4}p_n\\Big)^{1/4}"}</Equation>
<Equation>{"BP=\\min\\big(1,\\;e^{1-r/c}\\big)"}</Equation>
<Prose>Here <M>{"p_n"}</M> is the clipped precision for runs of <M>{"n"}</M> words, <M>{"r"}</M> the length of the reference and <M>{"c"}</M> the length of the output. Ours are both 8 words long, so <M>{"BP=1"}</M> and BLEU is 54.1.</Prose>
<Prose>BLEU was made for a whole test set. Add up all matches and all runs over the messages first, then divide once. Averaging the scores of single messages gives another number, and a single message often scores 0 because no run of four words matches. Of the 504 short test messages used in this lesson, 21% cannot even contain such a run.</Prose>
<H3>{"Letters instead of words"}</H3>
<Prose>To BLEU, “folders” is as far from “folder” as “spoon” is. That is hard on languages with many word forms. <strong>chrF</strong> (Popović, 2015) counts runs of 1 to 6 characters instead, ignoring spaces. It averages the precision over the six lengths, <M>{"P"}</M>, and also the recall, <M>{"R"}</M>: the share of the <em>reference’s</em> runs that the output contains. Then it joins them:</Prose>
<Equation>{"\\text{chrF}=100\\cdot\\frac{(1+\\beta^2)\\,P\\,R}{\\beta^2P+R}"}</Equation>
<Prose>With <M>{"\\beta=2"}</M>, a common setting, recall counts more than precision. A separate penalty for short outputs is then unnecessary: what is missing lowers the recall. Our output gets 67.2.</Prose>
<Program file="metrics.py" />
<Prose>Both scores depend on details: how words are separated from punctuation, whether capitals count (here they do), what happens to zeros. Matt Post showed in 2018 that common choices alone can move BLEU by 1.8 points. So never compare your BLEU with a number from a paper unless the test set and the settings are the same. The tool sacreBLEU prints its settings as a signature to be reported along with the score.</Prose>
<Prose>For the same reason the scores in this lesson say nothing next to published ones. They compare systems on this one test set.</Prose>

<H2>{"6. What the counts miss"}</H2>
<Prose>Overlap with one reference is not meaning. To see where the two part, here are eight outputs written for the reference above. Four say the same, three say something else, and one says the opposite.</Prose>
<Table caption="Constructed edits: these show that a blind spot exists, not how often it matters. The reference is “Remove the selected photos from the shared folder”" headings={['Output', 'Meaning', 'BLEU', 'chrF', 'MiniLM']} rows={[['Remove the selected photos from the shared folder', 'same', '100.0', '100.0', '1.00'], ['Delete the chosen photos from the shared folder', 'same', '54.1', '67.2', '0.93'], ['Take the selected photos out of the shared folder', 'same', '0.0', '72.2', '0.90'], ['From the shared folder remove the selected photos', 'same', '0.0', '88.4', '0.98'], ['Remove the selected photo from the shared folders', 'changed', '0.0', '91.3', '0.97'], ['Remove the unselected photos from the shared folder', 'changed', '59.5', '92.5', '0.94'], ['Add the selected photos to the shared folder', 'changed', '0.0', '70.3', '0.79'], ['Do not remove the selected photos from the shared folder', 'reversed', '63.9', '95.1', '0.98']]} />
<Prose>The output that says the opposite beats all three rewordings, on both counts. It keeps every word of the reference except the capital letter, and adds two. Meanwhile, good translations with other words are punished, down to a BLEU of 0 when no run of four words survives.</Prose>
<Prose>Try it yourself. The number under each word is the length of the longest matching run it belongs to. Can you write a harmless sentence that scores below 30 on chrF, and a harmful one above 95?</Prose>
<EditLab />
<H3>{"Scores that were learned"}</H3>
<Prose>The last column of the table tries to compare meanings. It is the cosine between the vectors that a small English <a href={topic('sentence-transformers-dense-retrieval-e5-gte-bge')}>sentence model</a>, MiniLM, gives to output and reference. It is kind to the rewordings. It is also kind to the opposite: 0.98.</Prose>
<Prose>For translation there are judges trained for the job. <strong>COMET</strong> (Rei and colleagues, 2020) also reads the source.</Prose>
<CometFigure />
<Prose>The letters are <M>{"s"}</M> for the source, <M>{"h"}</M> for the output (the hypothesis) and <M>{"r"}</M> for the reference, here all vectors. Products and distances of these vectors go into a small network, which is trained until its number agrees with scores given by people. Other metrics leave out the reference. This is called <strong>quality estimation</strong>, and can judge a translation for which no reference exists.</Prose>
<Prose>Does this help? Tom Kocmi and colleagues compared metrics with human judgements of 3,344 pairs of systems in 2021. COMET picked the same winner as people in 83.4% of them, chrF in 75.6% and BLEU in 74.6%. They advise a learned metric first and a counting metric as a second opinion.</Prose>
<Prose>A learned judge has its own blind spots. Chantal Amrhein and Rico Sennrich found in 2022 that COMET models were not sensitive enough to wrong numbers and names. It can only be trusted for languages its encoder has learned, which is bad news for the languages that need help most. And it can be gamed: tune a system towards one metric, and the metric stops measuring quality. COMET is not installed on the computer used here, so this lesson shows none of its scores.</Prose>
<FlowCheck prompt="A new version of a system gains 3 chrF points. Name one harmless and one worrying explanation that has nothing to do with better translations."><Prose>Harmless: it now prefers the wording this one translator happened to use. Worrying: it stays closer to the reference in most words but drops a “not” here and there, which costs almost nothing. Reading a sample of changed outputs tells you which.</Prose></FlowCheck>

<H2>{"7. Is the difference real?"}</H2>
<Prose>Suppose system A scores half a point more than system B. With other test messages, would A still be ahead? We cannot collect a new test set each time, but we can imitate one: draw messages from the test set at random, putting each one back, until we have as many as before. Some appear twice, some not at all. Score both systems on this draw, take the difference, and repeat a few thousand times.</Prose>
<ResampleFigure />
<Prose>One rule matters: when a message is drawn, it is drawn for <em>both</em> systems. A hard message lowers both scores, and in the difference much of that cancels out. This is the <strong>paired bootstrap</strong>, which Philipp Koehn proposed for translation scores in 2004. It suits BLEU well, because BLEU is not an average over messages and has no simple formula for its error. Each draw adds up its counts and computes BLEU once.</Prose>
<Prose>Here it is for the translator of section 3. System A uses the setting chosen on development data, width 32 with exponent 2. System B is greedy decoding.</Prose>
<DifferenceFigure />
<Prose>On the test set A scores 1.6 chrF points more, and the middle 95% of the draws lies between 0.7 and 2.4. Zero is outside, so the gain is larger than the luck of the messages explains. In BLEU the difference is 1.1, with an interval from −0.1 to 2.1. Zero is just inside, so BLEU alone does not settle the matter. That is not evidence that the two settings are equal: 97% of the draws favour A. Nor do the scores contradict each other. They count different things, and each has its own noise. What changed is the length: A’s outputs contain more of the reference’s letter runs (59.2% against 57.2%), and the share of their own runs that is right stays at about 60%. But one of them must be the main score, and it must be named before the test. Here that is chrF, by which the program also chose the setting. Picking the score that looks better afterwards would be cheating.</Prose>
<Prose>The interval, explained in <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a>, covers one kind of chance: which messages happened to be in the test. It does not know that another random start of training would give another model. If two systems were <em>trained</em> separately, train each several times and draw the runs as well. Section 9 does so. And it says nothing about whether people would notice the difference.</Prose>

<H2>{"8. More data from one language: back-translation"}</H2>
<Prose>Pairs are scarce for most languages. Plain text in one language is not. Can English text without any translation help a Catalan–English system?</Prose>
<Prose>In 2016 Rico Sennrich, Barry Haddow and Alexandra Birch proposed <strong>back-translation</strong>: let a machine supply the missing side.</Prose>
<BackTranslationFigure />
<Prose>First train a model in the reverse direction on the few pairs you have. It translates human English into Catalan, with mistakes. Then turn the pairs round: the poor Catalan is the source, the human English is the target. For example, the English sentence “Close the window before you leave” might come back in a Catalan that says, word for word, “Close the window before leave you”. As a source, that does little harm. The model learns to produce correct English even from clumsy input.</Prose>
<Prose>The other way round would be a mistake. With machine text on the target side, the model would learn to write like the machine.</Prose>
<Prose>Three findings from the literature say when it works. None was tested for this lesson.</Prose>
<ul>
<li><strong>It is more than extra text.</strong> A fair control pairs human text with an empty source, as many such pairs as real ones. Sennrich and colleagues found that back-translation beats this control. Over a system without extra text it gained 2.8 to 3.7 BLEU points from English to German.</li>
<li><strong>The reverse model must be good enough.</strong> Vu Cong Duy Hoang and colleagues (2018) stopped reverse models at different points, for German to English. One stopped after 10,000 steps brought no gain, one after 100,000 steps 1.5 points, and a fully trained one 2.9.</li>
<li><strong>The best way to write the synthetic side depends on the amount of data.</strong> Sergey Edunov and colleagues (2018) found that random sampling, which gives varied and noisier sentences, beats beam search when there are millions of real pairs. With 80,000 pairs it was the reverse.</li>
</ul>
<Prose>So with very few pairs, back-translation has a problem: it needs a reverse model, which needs pairs. That leads to another source of help.</Prose>

<H2>{"9. Borrow from another language"}</H2>
<Prose>There may be few pairs for Catalan, but there are plenty for Spanish, a close relative. The simplest plan is to put both into one training set and train one model. Nothing in the architecture changes.</Prose>
<ManyToOneFigure />
<Prose>This is a <strong>many-to-one</strong> system: several source languages, one target. The decoder sees far more English. The encoder may use what the languages share: “carpeta” is “folder” in both. A second plan trains on the large pair first and continues on the small one. The first model is then the <strong>parent</strong>, the second the <strong>child</strong>.</Prose>
<Prose>It is tempting to say that a related language helps because it is related. Look at the figures of Barret Zoph and colleagues (2016) for a Spanish–English child: 16.4 BLEU without a parent, 31.0 with French as parent, 29.8 with German. Most of the gain came with either parent. Perhaps the child mainly learned English. So a test of transfer needs controls.</Prose>
<H3>{"A test with controls"}</H3>
<Prose>Our collection has the same English messages in every language, which makes a clean test possible. The task is Catalan to English with 1,667 Catalan pairs. Every pass through the training data contains all of them. Four training sets are compared:</Prose>
<ul>
<li><strong>Catalan alone.</strong></li>
<li><strong>+ Spanish</strong>, 1,667 more pairs in every pass, taken in turn from 15,037. A close relative: 21% of the word forms in the Catalan test messages also occur in the Spanish versions of these messages.</li>
<li><strong>+ Slovak</strong>, the same English messages with a Slovak source. A distant relative: 5% of the word forms are shared, most of them names and English terms that both languages keep.</li>
<li><strong>+ English with a blank source</strong>, the same English messages once more, with nothing to read. Only English can be learned from them.</li>
</ul>
<Prose>Why one to one, and not all 15,037 at once? Sennrich and colleagues mixed their blank pairs in this way. They warn that with too many of them the network unlearns to use the source, and their scores fell at higher ratios. The other two mixtures follow the same rule, so that only the source side differs.</Prose>
<Prose>What suits 1,667 pairs need not suit twice as many. So each training set first had the same four trials, judged on the 244 development messages. They tried two sizes of model (width 160 with 2+2 blocks, and the size of section 3), two amounts of dropout and two training lengths. The larger model and the longer training, 4,000 steps, won for all four; dropout was best at 0.4 for the first and last of the list and at 0.2 for the two with another language. Then each was trained three times from different random starts, all on the same graphics card. All runs have the same number of steps, so a mixture sees each Catalan pair only about half as often as Catalan alone does. The models translate greedily: they write the most probable piece at each step. chrF was named as the main score beforehand.</Prose>
<Prose>This is a second attempt, and it was started because of test results. The first gave every training set one setting, chosen for Spanish pairs. On the test messages an older, smaller model then did better with Catalan alone, 35.6 against 30.7 chrF: the baseline had been treated unfairly. The old test messages could no longer judge a repair. So 1,000 fresh ones were taken from the old training part, on which no model had been scored. All messages that equal one of them, or differ from one in a single word, left the training data, and every model was trained anew. Seventeen of the 1,000 still differ in one word from a development message; leaving them out changes no average by more than 0.2.</Prose>
<Program file="low_resource.py" />
<Prose>Two methods without any training give the floor: hand back the Catalan message, or give the English side of the most similar Catalan training message.</Prose>
<LowResourceFigure />
<Table caption="Catalan to English, 1,000 fresh test messages; three runs per training set" headings={['Method', 'chrF, average', 'chrF by run', 'BLEU']} rows={[['copy the source', '25.0', '–', '3.4'], ['nearest message', '28.4', '–', '5.2'], ['Catalan alone', '33.9', '34.1, 34.0, 33.7', '9.1'], ['+ English, blank source', '34.2', '34.5, 33.6, 34.4', '10.5'], ['+ Slovak', '41.0', '41.1, 41.1, 40.8', '15.2'], ['+ Spanish', '44.7', '44.9, 44.3, 44.8', '17.0']]} />
<Output file="low_resource.py --report output">{`3 seeds, 1000 test messages
method    chrF by seed              mean   BLEU mean
copy      no training               25.0         3.4
nearest   no training               28.4         5.2
alone     34.1  34.0  33.7          33.9         9.1
blank     34.5  33.6  34.4          34.2        10.5
slovak    41.1  41.1  40.8          41.0        15.2
spanish   44.9  44.3  44.8          44.7        17.0

Differences: average of the runs, 95% interval over runs and messages, then run by run
chrF, the main score
  alone - nearest     +5.6  [+4.6, +6.5]  +5.7 +5.6 +5.3
  blank - nearest     +5.8  [+4.7, +6.8]  +6.1 +5.3 +6.0
  blank - alone       +0.2  [-0.5, +1.0]  +0.4 -0.4 +0.7  zero is inside
  slovak - alone      +7.0  [+6.3, +7.8]  +6.9 +7.1 +7.1
  spanish - alone    +10.8  [+9.8, +11.7]  +10.8 +10.3 +11.1
  slovak - blank      +6.8  [+5.9, +7.8]  +6.5 +7.4 +6.5
  spanish - blank    +10.5  [+9.7, +11.4]  +10.4 +10.7 +10.5
  spanish - slovak    +3.7  [+2.8, +4.6]  +3.8 +3.3 +4.0
BLEU
  alone - nearest     +3.9  [+2.9, +4.9]  +3.7 +4.0 +4.0
  blank - nearest     +5.3  [+4.2, +6.4]  +5.6 +5.1 +5.2
  blank - alone       +1.4  [+0.6, +2.2]  +1.8 +1.1 +1.2
  slovak - alone      +6.1  [+4.9, +7.2]  +6.0 +6.0 +6.2
  spanish - alone     +7.9  [+6.7, +9.0]  +7.7 +7.6 +8.2
  slovak - blank      +4.7  [+3.6, +5.9]  +4.2 +4.9 +5.0
  spanish - blank     +6.5  [+5.3, +7.6]  +5.9 +6.5 +7.0
  spanish - slovak    +1.8  [+0.8, +2.8]  +1.7 +1.6 +2.0`}</Output>
<Prose>The lower part compares two methods per line. The range in brackets holds 95% of the results when messages and training runs are drawn again at random, as in section 7. If zero lies inside, chance alone could explain the difference. Read the lines as answers to four questions.</Prose>
<ul>
<li><strong>Do the models beat looking up a similar message?</strong> Yes, all of them, by at least 5.6 chrF points.</li>
<li><strong>Does extra English alone help?</strong> In chrF no gain was found: +0.2, with a range from −0.5 to 1.0, and one of the three runs went the other way. BLEU does show a small gain, 1.4. So it helps little here, if at all.</li>
<li><strong>Does a second source language help?</strong> Yes. Slovak shares hardly any words with Catalan, and it adds 7.0 points. It is also 6.8 ahead of the same English with a blank source. So more English does not explain the gain. The Slovak sentences carried something too.</li>
<li><strong>Does a close relative help more?</strong> Here it does. Spanish adds 10.8 points, 3.7 more than Slovak. Still, 7.0 points came without a close relative.</li>
</ul>
<Prose>Some care is needed. Three runs are few, although every difference except that of the blank source has the same sign in all three. The longest training that was tried won everywhere, and the scores of the Slovak and Spanish mixtures were still creeping up when it stopped. Longer training could change the distances. In the first attempt there were 3.4 blank pairs to every Catalan one, and that model scored 3.3 points <em>below</em> Catalan alone. That fits the warning about the ratio, but other settings differed too, so it proves nothing.</Prose>
<Prose>Nor do we know <em>what</em> Slovak taught the model: that would take another experiment. And one close and one distant language are only two cases; Spanish and Slovak differ in more than their distance from Catalan.</Prose>
<Prose>None of these translators is good. The Spanish–English model of section 3 reached 57.7 with 17,040 pairs of its own language, on other test messages, so the comparison is a rough one. Transfer helped a great deal, and it did not replace the missing Catalan pairs.</Prose>
<H3>{"One model, many directions"}</H3>
<Prose>With several <em>target</em> languages the model must be told which one to write. Google’s system of 2017 (Johnson and colleagues) simply puts a tag such as <Id>{"<2es>"}</Id>, “to Spanish”, in front of the source. A model trained this way can even be asked for a pair it never saw in training, say Portuguese to Spanish when it only knew both with English. This is <strong>zero-shot translation</strong>.</Prose>
<Prose>The idea has been taken far. Roee Aharoni and colleagues trained one model on up to 103 languages in 2019, and the NLLB project covered 200 in 2022, many of them with little data. An average over so many languages can hide that a small one got worse. Report every language separately, and let its speakers judge the output.</Prose>

<H2>{"10. What one sentence cannot tell"}</H2>
<Prose>All our models translate one message at a time. Some messages cannot be translated that way, however good the model is.</Prose>
<MissingNounFigure />
<Prose>The button says “New”. Spanish needs to know: new what? An image is “nueva”, an object “nuevo”, several particles “nuevas”. English does not say, and the translator sees only the word.</Prose>
<Prose>How much is at stake can be counted. In Blender 4.5, 1,012 messages are used in several places, 2,503 uses in all, and the translators could give each use its own Spanish version. A system that sees only the message must give one answer per message. Even with the best possible answer it can agree with the translators in at most 2,220 of the 2,503 uses, or 89%. For “New” alone, they wrote “Nueva” 20 times, “Nuevo” 15 times and “Nuevas” once. Not every difference is due to grammar: translators also vary their wording without need.</Prose>
<Program file="context.py" />
<Output file="context.py --blender output">{`Spanish: 1,012 messages in several places, 2,503 uses, one answer each matches at most 2,220
  New: Nueva 20, Nuevo 15, Nuevas 1
French: 1,012 messages in several places, 2,503 uses, one answer each matches at most 2,243
  New: Nouveau 20, Nouvelle 14, Nouvelles 1, Nouveaux 1
Slovak: 1,012 messages in several places, 2,503 uses, one answer each matches at most 2,219
  New: Nová 16, Nový 14, Nové 6`}</Output>
<Prose>In running text the missing piece is often in an earlier sentence. Three cases matter most.</Prose>
<ul>
<li><strong>Consistency and reference.</strong> Elena Voita, Rico Sennrich and Ivan Titov studied English–Russian film subtitles in 2019. Of the machine-translated pairs of neighbouring sentences that people judged, 7% were fine one by one and wrong together. The most frequent reason was words that depend on the situation, above all formal and informal “you”. When the authors made such translations more consistent, BLEU did not notice.</li>
<li><strong>Formality.</strong> English has one “you”; Spanish, German and many others must choose. A sentence alone may not say whether the speaker talks to a friend or a judge. A system needs the context, or an instruction.</li>
<li><strong>Gender.</strong> “The doctor” must become a man or a woman in many languages. In 2019, Gabriel Stanovsky, Noah Smith and Luke Zettlemoyer tested four commercial and two research systems on eight target languages. All were prone to follow stereotypes, even where a pronoun in the sentence settled the matter.</li>
</ul>
<Prose>A masculine form chosen by default is a claim that the source never made. Better are a neutral wording where the language allows it, both forms, or a question to the user.</Prose>
<Prose>To measure such errors, build a <strong>contrastive test</strong>: pairs of translations that differ only in the point of interest, with a context that decides which is right. Count how often the model gives the right one the higher probability. That catches what a score over a whole test set averages away.</Prose>
<H3>{"Where the field stands"}</H3>
<Prose>The yearly comparison of the WMT conference shows current practice. In the findings of 2026, 27 of the 30 submitted systems involve large language models; only three still use an encoder–decoder in whole or in part. Test sets are whole documents, with instructions on formality and style. People mark the errors in the outputs, and the organisers no longer publish automatic scores there, because systems can be tuned towards them. One of the new test sets consists of interface messages with placeholders, like ours, and it was the easiest kind of text. Languages with little data stay clearly harder. (As of December 2026; none of these systems was run here.)</Prose>
<Prose>The same report includes a gender test from Turkish, whose pronoun does not mark gender. Where the text left it open, every system that could be tested leaned towards the male form. Where the context stated the gender, the systems now almost always got it right.</Prose>
<Prose>So the tools have changed while the questions of this lesson have not: is the data clean, was the answer already in training, does the score see the error, is the difference larger than chance, and who can judge the output? The last matters most when a mistake can hurt. A fluent, wrong translation in a hospital, a court or a police station looks exactly like a right one to the person who needs it. There, a human translator has to be responsible.</Prose>
<H3>{"Use a library"}</H3>
<Prose>For real work, use tested tools. This program shows the calls for beam search with a downloaded model, for sacreBLEU and for COMET. It was <strong>not run</strong> for this lesson: neither metric package is installed here, and no translation model was downloaded.</Prose>
<Program file="library_routes.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Red and white — core"}</H3>
<Prose>Two pairs: vino tinto / red wine, and vino blanco / white wine. Without a NULL word, do two rounds of Model 1 by hand. What are the shares of “wine” for “vino” and of “red” for “tinto”? One of the two words is learned more slowly. What must a third pair contain to help it most?</Prose>
<details><summary>Hint</summary><Prose>In round one, everything is shared half and half. For round two, write down what “vino” and “tinto” each offer for “wine” and for “red”.</Prose></details>
<details><summary>Solution</summary><Prose>After round one, “vino” gives 1/2 to “wine” and 1/4 each to “red” and “white”; “tinto” gives 1/2 to “red” and 1/2 to “wine”. In round two, “vino” gets <M>{"\\tfrac{1/2}{1/2+1/2}=\\tfrac12"}</M> of “wine” in each pair, 1 in all, and <M>{"\\tfrac{1/4}{1/4+1/2}=\\tfrac13"}</M> each of “red” and “white”. So <M>{"t(\\text{wine}\\mid\\text{vino})=\\tfrac{1}{1+2/3}=\\tfrac35"}</M>. “Tinto” collects 2/3 of “red” and 1/2 of “wine”: <M>{"t(\\text{red}\\mid\\text{tinto})=\\tfrac{2/3}{7/6}=\\tfrac47"}</M>.</Prose><Prose>“Tinto” is behind because it was seen once, and always beside “vino”. A pair that contains “tinto” and “red” but neither “vino” nor “wine” helps most. A third kind of wine would strengthen “vino” and help “tinto” only indirectly.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Keep, repair or drop — core"}</H3>
<Prose>Here are six rows of a parallel corpus from a museum. The source is shown word for word in English. Decide for each row whether to keep it, repair it or drop it. What do rows 5 and 6 tell you about the rest of the file?</Prose>
<Table caption="Six rows, in file order" headings={['Row', 'Source, word for word', 'Target']} rows={[['1', '[Sign 12]: the garden is closed', 'The garden is closed'], ['2', 'it rains to pitchers', 'It is raining cats and dogs'], ['3', 'Wi-Fi', 'Wi-Fi'], ['4', 'the last tour begins at 16:40', 'The last tour starts at 16:14'], ['5', 'we thank your visit', 'Opening hours'], ['6', 'opening hours', 'Tickets']]} />
<details><summary>Hint</summary><Prose>Which of these would a check on copies, lengths or numbers flag, and is it right to? Compare the source of row 6 with the target of row 5.</Prose></details>
<details><summary>Solution</summary><Prose>Row 1: cut off the sign number, then keep. Row 2: keep, it is a good free translation. Row 3: keep; the two sides are equal, but here that is correct. Row 4: two digits were swapped on one side. Correct it if the original can be consulted, otherwise drop it. Rows 5 and 6: the target of row 5 belongs to the source of row 6, so the target side has slipped by one row. Do not drop just these two. Find where the slip begins and align again from there, because the later rows are probably wrong too.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A score by hand — core"}</H3>
<Prose>A test set has two messages. Reference 1: “the small red bag is empty”; output 1: “the bag is the bag”. Reference 2: “close the window”; output 2 is the same. Compute BLEU with runs of one and two words only, for the whole test set, and show the counts. Then compute the average of the two single scores and say why it differs. Last, compute chrF with runs of one and two letters, <M>{"\\beta=2"}</M>, for the reference “red” and the output “reds”.</Prose>
<details><summary>Hint</summary><Prose>Clip “the” and “bag” in output 1. Add the counts and the lengths over both messages before you divide.</Prose></details>
<details><summary>Solution</summary><Prose>Output 1: single words 3 of 5 (the, bag, is), pairs 1 of 4 (“bag is”). Output 2: 3 of 3 and 2 of 2. Together 6/8 and 3/6. The lengths are 8 and 9, so <M>{"BP=e^{1-9/8}=0.882"}</M>, and BLEU is <M>{"100\\cdot0.882\\cdot\\sqrt{0.75\\cdot0.5}=54.0"}</M>.</Prose><Prose>One by one: <M>{"100\\cdot e^{1-6/5}\\sqrt{0.6\\cdot0.25}=31.7"}</M> and 100, on average 65.9. The average gives the short second message as much weight as the longer first one, though it contributes fewer runs.</Prose><Prose>For “reds”: single letters 3 of 4 in the output and 3 of 3 in the reference, pairs 2 of 3 and 2 of 2. So <M>{"P=0.708"}</M>, <M>{"R=1"}</M> and chrF is <M>{"100\\cdot\\tfrac{5\\cdot0.708}{4\\cdot0.708+1}=92.4"}</M>. BLEU would count the same word as a complete miss.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Where the winner changes — core"}</H3>
<Prose>Two candidates: one has 5 pieces and log probability −4.2, the other 8 pieces and −5.0. For which exponents does the longer one win? A colleague sets the exponent so that the test score is highest. What is wrong with that, and what would you do instead?</Prose>
<details><summary>Hint</summary><Prose>Set the two scores equal and take logarithms.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"4.2/5^{\\alpha}=5.0/8^{\\alpha}"}</M> gives <M>{"\\alpha=\\ln(5.0/4.2)/\\ln(8/5)=0.371"}</M>. Above that the longer candidate wins. The colleague has used the test set to make a choice, so its score is no longer that of unseen data. Choose the exponent on development messages, fix it, and score the test once.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Three reports — core"}</H3>
<Prose>What may each author claim, and what is missing? (a) “Our many-to-one model beats the single-pair model by 9 chrF. We split the corpus of each language at random, 90 to 10.” All languages translate the same English handbook. (b) “System A gains 0.4 BLEU, 95% interval from −0.3 to 1.1.” (c) “System A gains 1.2 BLEU, 95% interval from 0.5 to 1.9. Each system was trained once.”</Prose>
<details><summary>Hint</summary><Prose>For each report ask what was drawn at random, and what stayed the same.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Nothing yet. An English sentence held out for one language is very likely in the training part of another, so the many-to-one model has seen test answers. The single-pair model has not. Split the English sentences once, group near copies, and repeat. (b) No difference was found on this test set. That is not proof that the systems are equal: a gain of 1 point is still possible. (c) This trained model A beats this trained model B on messages like these. Whether method A is better is open, because another seed might turn it round. Train both several times and draw the runs too.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Which way round? — core"}</H3>
<Prose>You want to translate from English into Welsh. You have 30,000 pairs, two million Welsh sentences without translation and unlimited English. Which text do you back-translate, with which model, and which side of the new pairs is synthetic? Describe a control that shows whether the synthetic side carries anything. What would make you stop?</Prose>
<details><summary>Hint</summary><Prose>Which language must the final system write well?</Prose></details>
<details><summary>Solution</summary><Prose>The target is Welsh, so use the Welsh sentences. Train Welsh to English on the 30,000 pairs, translate the Welsh text into English, and train English to Welsh with synthetic English as source and human Welsh as target. The unlimited English is of no direct use here: translated by the weak forward model, it would put machine-made Welsh on the target side.</Prose><Prose>Control: the same Welsh sentences with a blank source, same number, same steps, several seeds. If back-translation does not beat it, nothing shows that the synthetic side helped. With 30,000 pairs the reverse model may be too weak, so read and score its output first. If it is unreadable, stop and look for a related language with more pairs.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Friend or stranger — core"}</H3>
<Prose>A system translates chat messages from English into German, where “you” is “du” for a friend and “Sie” for a stranger. Its BLEU is good, but users complain that it switches between the two within one conversation. Design a contrastive test for this. What is one item, what is counted, and which simple rule must a good result beat? Why did BLEU not raise the alarm?</Prose>
<details><summary>Hint</summary><Prose>An item needs something earlier in the conversation that settles the question, and two translations that differ in nothing else.</Prose></details>
<details><summary>Solution</summary><Prose>One item: an earlier message with its German translation, which already uses one form; the next English message with “you”; and two German versions that differ only in the pronoun and the words that agree with it. Count how often the model gives the consistent version the higher probability. Use every second message twice, once after a “du” context and once after a “Sie” context. Then a system that always prefers one form gets exactly 50%, and that is the rule to beat. A system that cannot see the earlier message also gets 50%.</Prose><Prose>BLEU sees one or two changed words in a message, among many thousands. And it compares each message with its reference on its own, so it never looks at the switch between two messages.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Plan a system — main task"}</H3>
<Prose>A health service wants leaflets in a language with 8,000 sentence pairs, mostly from religious texts, and a related language with two million pairs. Write a one-page plan: data checks, split, baselines, the comparison that decides whether the related language helps, scores, who reads the output, and the result at which you would advise against using the system.</Prose>
<details><summary>Hint</summary><Prose>For every step, ask which wrong conclusion it prevents. Compare the subject of the 8,000 pairs with the subject of the leaflets.</Prose></details>
<details><summary>Solution</summary><Prose>A good plan contains these points; the details may differ.</Prose>
<ul>
<li><strong>Data.</strong> Copies, numbers, titles and wrong partners are checked and samples read by a speaker. Near copies are grouped. The split is by document and shared by all languages. The test set consists of leaflets, newly translated by people, not of religious texts.</li>
<li><strong>Comparison.</strong> The 8,000 pairs alone; with the related language; with an unrelated language or a blank source and the same target text. An available large model, tested on the same leaflets, belongs in the list. Same steps, at least three seeds, main score fixed in advance, paired intervals.</li>
<li><strong>Scores.</strong> chrF and BLEU with settings reported. A learned metric only if its encoder knows the language. Numbers, doses and negations checked one by one, because no average shows them.</li>
<li><strong>People.</strong> Speakers of the language, some with medical training, mark errors in whole leaflets and say how serious each is. They are paid, and may advise against the system.</li>
<li><strong>Stop.</strong> For example: any wrong dose or lost “not” in the sample means no use without a human translator. The system may still write a first draft, if translators find that it saves them time.</li>
</ul></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/13.pdf">Jurafsky and Martin, Speech and Language Processing, chapter 13</a>, free online. The standard textbook treatment, with more on how languages differ and on building corpora. Read it after section 5.</li>
<li><a href="https://lena-voita.github.io/nlp_course/seq2seq_and_attention.html">Elena Voita, NLP Course: Sequence to Sequence and Attention</a>. Pictures and animations of the encoder–decoder, attention and beam search. It goes with sections 3 and 4.</li>
<li><a href="https://aclanthology.org/J93-2003/">Brown and colleagues (1993), The Mathematics of Statistical Machine Translation</a>. The first pages explain alignment with examples; the later models show what Model 1 leaves out. Read it after section 2.</li>
<li><a href="https://github.com/mjpost/sacrebleu">sacreBLEU</a>. Its README shows how to score a file, compare systems and report the signature. Use it in place of the program of section 5 for anything you publish.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://aclanthology.org/W18-2709/">Khayrallah and Koehn (2018), On the Impact of Various Types of Noise on Neural Machine Translation</a>: the copied pairs of section 1.</li>
<li><a href="https://aclanthology.org/W17-3204/">Koehn and Knowles (2017), Six Challenges for Neural Machine Translation</a>: attention is not alignment; wide beams can hurt.</li>
<li><a href="https://aclanthology.org/D19-1331/">Stahlberg and Byrne (2019), On NMT Search Errors and Model Errors: Cat Got Your Tongue?</a>: the empty output.</li>
<li><a href="https://aclanthology.org/P02-1040/">Papineni, Roukos, Ward and Zhu (2002), BLEU</a>; <a href="https://aclanthology.org/W18-6319/">Post (2018), A Call for Clarity in Reporting BLEU Scores</a>.</li>
<li><a href="https://aclanthology.org/W15-3049/">Popović (2015), chrF: character n-gram F-score for automatic MT evaluation</a>.</li>
<li><a href="https://aclanthology.org/2020.emnlp-main.213/">Rei, Stewart, Farinha and Lavie (2020), COMET</a>; <a href="https://aclanthology.org/2021.wmt-1.57/">Kocmi and colleagues (2021), To Ship or Not to Ship</a>: agreement with people; <a href="https://aclanthology.org/2022.aacl-main.83/">Amrhein and Sennrich (2022)</a>: numbers and names (abstract).</li>
<li><a href="https://aclanthology.org/W04-3250/">Koehn (2004), Statistical Significance Tests for Machine Translation Evaluation</a>: the bootstrap.</li>
<li><a href="https://aclanthology.org/P16-1009/">Sennrich, Haddow and Birch (2016), Improving Neural Machine Translation Models with Monolingual Data</a>; <a href="https://aclanthology.org/W18-2703/">Hoang and colleagues (2018), Iterative Back-Translation</a>; <a href="https://aclanthology.org/D18-1045/">Edunov and colleagues (2018), Understanding Back-Translation at Scale</a>.</li>
<li><a href="https://aclanthology.org/D16-1163/">Zoph and colleagues (2016), Transfer Learning for Low-Resource Neural Machine Translation</a>: parent and child, table 5.</li>
<li><a href="https://arxiv.org/abs/1611.04558">Johnson and colleagues (2017), Google’s Multilingual Neural Machine Translation System</a>; <a href="https://aclanthology.org/N19-1388/">Aharoni and colleagues (2019)</a> and <a href="https://arxiv.org/abs/2207.04672">NLLB Team (2022)</a>: many languages (abstracts).</li>
<li><a href="https://aclanthology.org/P19-1116/">Voita, Sennrich and Titov (2019), When a Good Translation is Wrong in Context</a>; <a href="https://aclanthology.org/P19-1164/">Stanovsky, Smith and Zettlemoyer (2019), Evaluating Gender Bias in Machine Translation</a>.</li>
<li><a href="https://aclanthology.org/2026.wmt-main.48/">Kocmi and colleagues (2026), findings of the WMT26 general machine translation task</a>: section 10.</li>
<li><a href="https://unbabel.github.io/COMET/">COMET documentation</a> and <a href="https://huggingface.co/docs/transformers/main_classes/text_generation">Transformers, text generation</a>: the library calls.</li>
<li>Messages: Blender 4.5, free software under the GNU GPL; <a href={files + 'data-provenance.md'}>about the data</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now check parallel data and split it without a leak between languages; learn word links from pairs and say in which direction; explain why the most probable output may be too short; compute BLEU and chrF and name what they cannot see; compare two systems with a paired interval; decide which side of a synthetic pair may be machine-made; test whether another language really helped; and say when a sentence alone is not enough.</Prose>
<Prose>Related lessons: <a href={topic('decoding-strategies-greedy-beam-top-k-top-p-temperature')}>Decoding Strategies</a> covers other ways to choose an output. <a href={topic('transfer-learning-fine-tuning-strategies')}>Transfer Learning & Fine-Tuning Strategies</a> shows what to freeze and how to check a transfer. <a href={topic('vocabulary-design-multilingual-tokenization')}>Vocabulary Design & Multilingual Tokenization</a> asks how fairly a shared vocabulary treats each language. <a href={topic('text-summarization-extractive-abstractive')}>Text Summarization</a> also writes a text from a text, but a much shorter one, and asks whether it is true to its source. <a href={topic('multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer')}>Multilingual & Cross-Lingual NLP</a> takes the other road between languages: it uses one encoder that carries a task, such as sorting messages, from one language to others, without translating.</Prose>
</section>
</div> };
