import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AnatomyFigure, ClashFigure, ClozeFigure, HiddenFigure, NullFigure, OpenFigure, ReaderFigure, SharesFigure, TwoPassageFigure, WindowsFigure } from '../../components/lesson-labs/question-answering-reading-flow/QaFigures.jsx';
import { AnswerLab, SpanLab, ThresholdLab } from '../../components/lesson-labs/question-answering-reading-flow/QaLabs.jsx';
import { Table } from '../../components/lesson-labs/question-answering-reading-flow/QaShared.jsx';
import { lighthouse } from '../question-answering-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/question-answering/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} title={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} title={file} language="output" />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [
  ["1-a-question-a-passage-an-answer", "1. A question, a passage, an answer"],
  ["2-point-at-a-start-and-an-end", "2. Point at a start and an end"],
  ["3-train-a-reader", "3. Train a reader"],
  ["4-score-the-answers", "4. Score the answers"],
  ["5-when-there-is-no-answer", "5. When there is no answer"],
  ["6-when-the-passage-is-too-long", "6. When the passage is too long"],
  ["7-when-nobody-hands-you-the-passage", "7. When nobody hands you the passage"],
  ["8-write-the-answer-then-check-it", "8. Write the answer, then check it"],
  ["9-what-does-a-score-prove", "9. What does a score prove?"],
  ["10-questions-that-need-two-passages", "10. Questions that need two passages"],
  ["11-put-it-to-work", "11. Put it to work"],
  ["12-practice", "12. Practice"],
  ["further-learning", "Further learning"],
  ["technical-references", "Technical references"],
  ["readiness-and-next-study", "Readiness and next study"],
];

export default { title: 'Question Answering & Reading Comprehension', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="qa-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A vector for every token that depends on the whole text, as in Self-Attention & Multi-Head Attention and Masked Language Modeling (BERT-style). Precision, recall, F1 and AUC, as in Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE). Section 7 uses search, as in Retrieval-Augmented Generation (RAG).">Build a reader that answers a question by pointing at words in a text. Teach it to stay silent when the text has no answer, let it search a pile of texts, and find out what its score does and does not prove.</LessonIntro>

<Prose>The harbour town of Port Ellery wants a box at the door of its archive. Visitors type a question and get an answer from the archive’s texts. “Who designed Tern Point Lighthouse?” has an answer there. “Who paid for Tern Point Lighthouse?” sounds just as reasonable, and no text says. A good box answers the first and stays silent on the second.</Prose>
<Prose opening="route">For a first pass, read sections 1, 2, 4, 5, 7 and 9. Section 3 trains the reader, section 6 handles long texts, section 8 is about models that write their answers, and section 10 is about questions that need two texts.</Prose>

<H2>{"1. A question, a passage, an answer"}</H2>
<Prose>Here is the archive’s passage about the lighthouse. The town, its people and all texts in this lesson are invented, so no model can have read about them before.</Prose>
<blockquote className="qa-passage">{lighthouse}</blockquote>
<Prose>One example consists of a question <M>q</M>, a passage <M>c</M> (c for context) and an answer <M>a</M>. The answer is not just a string. It is a place in the passage.</Prose>
<AnatomyFigure />
<Prose>Counting from 0, the answer starts at character 38 and ends before character 48. So this must always hold: <code>passage[38:48] == "Ada Morcom"</code>. A program should check it for every example, because offsets break easily. One extra space earlier in the text, and the same two numbers give “ Ada Morco”.</Prose>
<Prose>The lower picture shows why one example may carry several <strong>accepted answers</strong>. “Josiah Venn” and “keeper Josiah Venn” are both fine, and a reader should not lose points for choosing either.</Prose>
<Prose>A task where the answer is a stretch of the passage is called <strong>extractive</strong>. The stretch is a <strong>span</strong>. Other questions want other forms:</Prose>
<Table caption="What an answer can look like" headings={['Form', 'Question about the lighthouse', 'Answer']} rows={[['span', 'How tall is the tower?', '31 metres'], ['no answer', 'Who paid for the lighthouse?', 'not in the passage'], ['yes or no', 'Is the tower on an island?', 'yes'], ['free text', 'What happened to the building after 1962?', 'It was bought by a trust and later opened to visitors by volunteers.']]} />
<Prose>Large models now mostly write their answers. Why learn to point? Because a pointed answer can be checked at once: it stands at a known place, and it cannot contain a word that the passage lacks. The parts around it, the no-answer decision, the scores and the tests for shortcuts, are the same for models that write.</Prose>
<Prose>The label promises something precise: the answer follows <em>from this passage</em>. It does not promise that the passage is right.</Prose>
<Prose>A network gives out numbers. How can numbers be a place in a text?</Prose>

<H2>{"2. Point at a start and an end"}</H2>
<Prose>Put the question and the passage into one input, and give every passage token two scores: how well does the answer start here, and how well does it end here? This is the reader that we train in section 3, on one sentence of the archive.</Prose>
<ReaderFigure />
<Prose>Read it from left to right. The input is <code>[CLS]</code>, the question, a separator <code>[SEP]</code>, and the passage. The encoder is a small BERT-style network. In it every token can look at every other, so the vector for “Had” already depends on the question “Who left for Port Sable?”. Names are cut into <strong>word pieces</strong>: “Haddad” becomes “Had” and “##dad”, where ## means that the piece continues a word.</Prose>
<Prose>Each token <M>i</M> leaves the encoder as a vector <M>{"\\mathbf h_i"}</M>. Two learned vectors turn it into two numbers:</Prose>
<Equation>{"s_i=\\mathbf w_s\\cdot\\mathbf h_i,\\qquad e_i=\\mathbf w_e\\cdot\\mathbf h_i."}</Equation>
<Prose>That is the whole addition to the encoder: one layer with two outputs. The score of the span from token <M>i</M> to token <M>j</M> is the sum <M>{"s_i+e_j"}</M>. Here “Had” to “##dad” gets <M>{"5.60+6.56=12.16"}</M>. In this lesson both ends of a token span are included, while the character positions in section 1 stop one past the end.</Prose>
<Prose>Why not simply take the best start and the best end? Because nothing makes them fit together. Here are five words with scores that we made up to show it.</Prose>
<ClashFigure />
<Prose>Rows are starts, columns are ends. The best start is “Ada” with 4, and the best end is “by” with 4.5. That end comes before that start. So we allow only spans that make sense: the end is not before the start, the span has at most <M>L</M> tokens, and both ends lie in the passage. Among those, “Ada Morcom” wins with <M>{"4+3.5=7.5"}</M>.</Prose>
<Prose>Finding the best allowed span is one short loop:</Prose>
<CodeBlock language="python" filename="from span_decoding.py">{`def by_grid(s, e, longest):
    """Try every span of at most \`longest\` tokens: n times longest additions."""
    best = max((s[i] + e[j], -i, -j) for i in range(len(s)) for j in range(i, min(i + longest, len(s))))
    return best[0], -best[1], -best[2]`}</CodeBlock>
<Prose>Now try it on the real sentence. Which question changes the winner, and what does the length limit do?</Prose>
<SpanLab />
<Prose>With 12 tokens allowed, the question steers the reader through one and the same sentence: to “Haddad”, to “Sable”, to “Lisle”. “Sable” is only half of “Port Sable”, a pattern that section 4 returns to. And “Who left in 1981?” gets “Lisle”, though it was Haddad who left. In the grid Haddad comes close, with 8.66 against 9.87.</Prose>
<Prose>Now set the limit to 1 for “Who left for Port Sable?”. The answer becomes “sle”, a piece of the wrong name. With a limit of 1, a two-piece name cannot be chosen, and the leftovers compete. A limit that is too short does not just cut answers off. It can change which one wins. Choose it from the lengths of the training answers.</Prose>

<H3>{"Why adding is right"}</H3>
<Prose>Turn the start scores into probabilities with a softmax over all allowed positions, and the end scores likewise. If start and end are treated as independent once the text is known, the probability of a span is a product:</Prose>
<Equation>{"P(i,j)=\\frac{\\exp(s_i)}{Z_s}\\cdot\\frac{\\exp(e_j)}{Z_e}=\\frac{\\exp(s_i+e_j)}{Z_sZ_e}."}</Equation>
<Prose>The sums <M>{"Z_s"}</M> and <M>{"Z_e"}</M> do not depend on the span. So the most probable span is the one with the largest <M>{"s_i+e_j"}</M>. The independence is an assumption, and it has a price: in the five-word example, impossible pairs with the end before the start hold 0.67 of the probability together. The rules throw them out afterwards.</Prose>
<Prose>For long texts the loop can be made faster. For each end, only the best start still within reach matters, and a short queue keeps track of it in one pass. The program has both versions, and they agreed on 2,000 random score lists. In 1,597 of those lists the separate best start and best end formed no allowed span.</Prose>
<Program file="span_decoding.py" />
<Prose>The scores came from a trained reader. Where do its numbers come from?</Prose>

<H2>{"3. Train a reader"}</H2>
<Prose>We need many questions with marked answers. The usual source is SQuAD, more than 100,000 questions that people wrote about Wikipedia paragraphs. It was not on the computer used for this lesson, so we build questions from news. A headline and its article say the same thing in different words. Take a name out of the headline, and the headline becomes a question about the article.</Prose>
<ClozeFigure />
<Prose>A question with a gap to fill is called a <strong>cloze</strong> question. A <a href={topic('text-classification-ner-sequence-labeling')}>name tagger</a> finds the name and its kind, which decides the question word: who for a person, where for a place, which organisation, or what. The item in the drawing is invented. The real ones come from AG News, a collection from around 2004, and we show only counts, because its licence is unclear.</Prose>
<Prose>The name often stands in the passage more than once, and nobody told us which place answers the question. Such a label is called <strong>distant</strong>: it was derived, not marked by a person. We accept every place.</Prose>
<Prose>The reader learns by raising the probability of the right start and the right end. With the set <M>{"S^*"}</M> of accepted starts and <M>{"E^*"}</M> of accepted ends, the loss for one example is</Prose>
<Equation>{"\\ell=-\\log\\sum_{i\\in S^*}p_s(i)\\;-\\;\\log\\sum_{j\\in E^*}p_e(j)."}</Equation>
<Prose>Take a five-word passage, “Morcom said that Morcom agreed”, with start probabilities 0.5, 0.1, 0.1, 0.2, 0.1. If only the first place counted, the start part would be <M>{"-\\log 0.5=0.69"}</M>. With both places it is <M>{"-\\log(0.5+0.2)=0.36"}</M>. The reader may decide for itself which place to prefer. The risk is that a name also stands where it does not answer the question, and then we reward a wrong place.</Prose>
<CodeBlock language="python" filename="from train_reader.py">{`def span_loss(start, end, S, E):
    def one(scores, right):
        return -torch.logsumexp(scores.log_softmax(-1).masked_fill(~right, -1e9), -1)
    return (one(start, S) + one(end, E)).mean()`}</CodeBlock>
<Prose>About a quarter of the training rows have no answer at all. For those the right start and the right end are both the token <code>[CLS]</code>. Section 5 explains how that is used.</Prose>
<Prose>The program that builds the questions prints only counts:</Prose>
<Output file="build_questions.py.stdout.txt" />
<Prose>Two lines matter for trust. Test questions whose passage nearly repeats a training passage were dropped. And 902 of the 1,239 test answers also occur as answers in training, because the news keeps naming the same countries and companies. We come back to that in section 9.</Prose>
<Prose>The encoder is <code>ms-marco-MiniLM-L-6-v2</code>, a network with six layers. It did not start from nothing: it had already been trained on real search questions paired with passages, to say whether a passage fits. (<a href={topic('sentence-transformers-dense-retrieval-e5-gte-bge', '#4-when-the-wrong-answer-is-right')}>Sentence Transformers</a> tries the same model as a teacher.) So success here will not show that headlines alone taught it what questions mean.</Prose>
<Program file="build_questions.py" />
<Program file="train_reader.py" />
<Output file="train_reader.py.stdout.txt" />
<Prose>Each run took 600 steps of 16 rows, two to three minutes on an RTX 2060 graphics card. The number of steps and the learning rates were fixed before the first complete run, and we did not change them after seeing results. (Two earlier runs, on an older version of the questions, were stopped after 25 steps. All we saw of them was the loss.) We trained three times from different random starts, called seeds. On 620 development questions they find exactly the marked answer 488, 492 and 506 times. All worked examples come from seed 0. (The readers named “passage” never see the question. They are for section 9.)</Prose>
<Prose>“Exactly the marked answer” sounds strict. Is it a fair way to count?</Prose>

<H2>{"4. Score the answers"}</H2>
<Prose>If you skipped section 3, this is what you need from it. Our reader learned from short news items. Each question was the item’s headline with one name taken out and a question word put in, so every answer it ever saw was a name. We trained it three times from different random starts, the <strong>seeds</strong> 0, 1 and 2. Choices were made on one set of questions, the <strong>development data</strong>. Results come from another set, the <strong>headline test</strong>, which played no part in those choices.</Prose>
<Prose>Two scores are used almost everywhere. Both first clean the two strings in the same way: small letters, no punctuation, no “a”, “an” or “the”. <strong>Exact match</strong> (EM) is 1 if the results are equal, else 0. <strong>Token F1</strong> gives part marks for shared words. With accepted answer “31 metres” and given answer “it is 31 metres tall”, two words are shared, so precision is <M>{"2/5"}</M>, recall is <M>{"2/2"}</M>, and</Prose>
<Equation>{"F_1=\\frac{2\\cdot\\text{shared}}{\\text{given}+\\text{accepted}}=\\frac{2\\cdot 2}{5+2}=0.57."}</Equation>
<Prose>If there are several accepted answers, the best score counts. The result for a test set is the mean over its questions. Change the words below: which changes does each score notice?</Prose>
<AnswerLab />
<Prose>Go through the list. “About 100 feet” is a fine answer to how tall the tower is, and both scores give 0. “Ninety years” is wrong and gets 0.5. Adding “not” turns a statement around, and F1 barely moves. Swapping two names is harmless, and exact match calls it wrong. The scores compare words. They do not know what the words mean, and they never look at where in the passage the answer was found. (In <a href={topic('text-classification-ner-sequence-labeling', '#6-scoring-spans')}>Text Classification, NER & Sequence Labeling</a>, an exact match means the same place and the same type. Here only the words are compared.)</Prose>
<Program file="score_answers.py" />
<Output file="score_answers.py.stdout.txt" />
<Prose>People do not reach 100 either. SQuAD is a well-known collection of more than 100,000 questions that people wrote about Wikipedia paragraphs. In its first paper, a second person’s answers scored 77.0 on exact match and 86.8 on F1 on the test set. The authors put it mostly down to extra words that do not matter, not to real disagreement.</Prose>

<H3>{"The same reader on the archive"}</H3>
<Prose>Now the reader (seed 0) leaves the news and answers the 46 archive questions that have an answer. It gets <strong>6 of 46</strong> exactly right. What went wrong? Here are some of its answers:</Prose>
<Table caption="Reader, seed 0, on the archive" headings={['Question', 'Accepted', 'Reader']} rows={[['Who opened the slate trade gallery?', 'Ines Calloway', 'Ines Calloway'], ['Who designed Tern Point Lighthouse?', 'Ada Morcom', 'Morcom'], ['Who was captain of the Kittiwake?', 'Mary Trounson', 'Trounson'], ['How tall is the lighthouse?', '31 metres', 'Tern Point'], ['Who rebuilt the reading room after the fire?', 'Tomas Birk', 'Farrow']]} />
<Prose>Rows two and three point at the right person and give only the surname. Exact match gives such answers nothing. F1 gives “Morcom” 0.67. We caused this ourselves. When a headline says “Morcom wins”, our program marks only “Morcom” in the news item, even where the item says “Ada Morcom”. In 465 of the 651 training answers that are people, the first marked word follows another capitalised word that is not a title such as “President”. The reader learned what we marked. Section 9 tries to repair this.</Prose>
<Prose>Row four is a different failure. The training answers were always names, so the reader has never been asked for a height, a year or a number, and it offers a name. Row five is simply the wrong person.</Prose>
<Prose>So one number would have hidden three different problems. Whenever a score drops on new text, read twenty answers before you change anything.</Prose>
<FlowCheck prompt="A test set accepts only “Ada Morcom”. Would adding “Morcom” as an accepted answer be honest?"><p>Yes, if you decide it by a rule that does not look at the reader, such as “a surname is enough when it is clear who is meant”, and apply it to every question. It is not honest to add exactly those answers that your own reader happened to give. We left the list as it was, because it was fixed before the reader was scored.</p></FlowCheck>

<H2>{"5. When there is no answer"}</H2>
<Prose>“Who paid for Tern Point Lighthouse?” The grid of section 2 always has a best cell, so the reader always says something. We have to give it a way to say nothing. That is the job of the token <code>[CLS]</code> at position 0: the score <M>{"s_0+e_0"}</M> stands for “no answer here”. In training, rows without an answer have <code>[CLS]</code> as their right start and end.</Prose>
<Prose>What counts is how far the best span lies above it. That distance is the <strong>margin</strong>:</Prose>
<Equation>{"m=\\max_{i\\le j}(s_i+e_j)-(s_0+e_0)."}</Equation>
<NullFigure />
<Prose>The first question has an answer in its sentence, and the margin is large. The second asks for a town that the sentence does not give, and the two marks nearly touch. The third is the question from the beginning. No answer exists, and the reader offers “Morcom” with a margin of 9.9. It has found the name of a person next to the words “Tern Point Lighthouse”, and “who” wants a person. A margin says how well a span fits what the reader has learned to look for. It is not the probability of being right.</Prose>
<Prose>Turn the margin into a decision with a <strong>cut-off</strong> <M>{"\\tau"}</M>: answer if <M>{"m>\\tau"}</M>, else say “not in the text”. Raising <M>{"\\tau"}</M> trades two things. <strong>Coverage</strong> is the share of questions that get an answer. <strong>Risk</strong> is the share of wrong ones among the answers given. The bars count test questions by margin; the two outermost bars also hold everything beyond them. What does each extra refusal cost?</Prose>
<ThresholdLab />
<Prose>On the headline test the two groups stand far apart, and the cut-off chosen on development data, 2.3, sits well between them. Now switch to the archive. The dashed bars have moved to the right. At the same cut-off the reader refuses only 10 of the 24 questions without an answer.</Prose>
<Prose>So two things that sound alike came apart. The <em>order</em> carried over to this archive: a question with an answer has the larger margin in 91 of 100 random pairs (AUC 0.909, 95% interval 0.83 to 0.97). The <em>cut-off</em> did not. (Do not count on the order either. On a second archive, in section 9, it is much weaker.) If your texts or questions change, choose the cut-off again on examples like the new ones.</Prose>
<Prose>Compare that 0.909 with something simple. Count what share of a question’s words also stand in the passage. That needs no model, and it reaches 0.773. The reader is better than that, by 0.135 (95% interval 0.04 to 0.24). All these figures are for seed 0. Seeds 1 and 2 order the archive questions about as well (AUC 0.919 and 0.894), and with their own cut-offs, which we added after our plan, each refuses 11 of the 24.</Prose>
<Program file="no_answer.py" />
<Output file="no_answer.py.stdout.txt" />
<Prose>Look at the column “say nothing”. With as many unanswerable questions as answerable ones, a system that never answers handles half of them rightly. On the archive, saying nothing even beats our reader with its cut-off, 0.343 against 0.229. Always print that row beside your own result.</Prose>
<Prose>Two kinds of question have no answer. In most of ours, a fact is missing. In four, the question assumes something that the archive never says, as in “Who did Ada Morcom marry?”. For those a good box says what is wrong with the question, and a cut-off alone cannot do that.</Prose>
<Prose>Our training questions without an answer were made by a machine, which put the question to another news item. Those are easy to spot. For SQuAD 2.0, people wrote more than 50,000 unanswerable questions that look as if the paragraph answers them, and a strong system of 2018 fell from 86 to 66 F1. Moving to other texts makes confidence worse as well: Kamath and colleagues (2020) trained on SQuAD, tested on a mix with other collections, and at 80% accuracy could answer only 48% of the questions by the model’s own probability.</Prose>
<Prose>How strict should the cut-off be? That is a question of cost. A wrong opening time wastes an hour. A wrong dose or a wrong legal deadline does real harm, and a refusal that sends the person to a human is far cheaper.</Prose>

<H2>{"6. When the passage is too long"}</H2>
<Prose>The encoder takes a limited number of tokens. A long text is cut into <strong>windows</strong> of <M>W</M> tokens, each read with the question on its own. The next window starts <M>S</M> tokens later, so neighbours share <M>{"O=W-S"}</M> tokens. Watch the answer in the two pictures.</Prose>
<WindowsFigure />
<Prose>Without overlap, both windows cut the answer. With four shared tokens, the second window holds it whole. How much overlap is enough for an answer of a given length is worked out in the section on chunking of <a href={topic('retrieval-augmented-generation-rag', '#3-chunking-the-unit-of-retrieval')}>Retrieval-Augmented Generation</a>.</Prose>
<Prose>One trap: the word <strong>stride</strong> has two meanings. In the paper that applied BERT to Google’s Natural Questions, a stride of 128 tokens is the step <M>S</M>. In the Hugging Face tokenizer, <code>stride=32</code> is the overlap <M>O</M>. The library program below shows it.</Prose>
<Prose>Each window gives its own best span. Which one wins? A tempting choice is the probability from section 2. But the softmax adds up to 1 inside <em>each</em> window, even in one without any answer. Suppose window A has span scores 9, 8 and 8, and window B has 2, −5 and −5. Within A, the best span gets <M>{"e^9/(e^9+2e^8)=0.58"}</M>. Within B it gets 0.998. B looks far more certain, only because it has nothing else to offer. The raw scores say 9 against 2, and the margin subtracts each window’s own “no answer”, so both can be compared across windows.</Prose>
<Prose>We tried all three on 300 headline questions, each hidden in a text of eight news items:</Prose>
<Output file="span_decoding.py.stdout.txt" />
<Prose>Take the middle row of part 3. The probability inside the window finds 151 right answers, the raw score 193 and the margin 197. The first loses clearly in all three rows. Raw score and margin lie close together, and we did not test whether their small difference is more than chance. The second lesson of the table: with only the right news item to read, the same reader gets 238. Seven more items bring seven more sets of names that look like answers.</Prose>
<Prose>In training, windows without the answer count as “no answer” rows. In long documents there are many: about 98% in Natural Questions, where most of them were left out of training so that the reader did not learn to refuse everything.</Prose>

<H2>{"7. When nobody hands you the passage"}</H2>
<Prose>A visitor does not say which text to read. Answering from a whole collection is called <strong>open-domain</strong> question answering. The classic system has two parts: a <strong>retriever</strong> finds a few passages, and the reader points inside them. How a retriever is trained and tested is the subject of <a href={topic('sentence-transformers-dense-retrieval-e5-gte-bge')}>Sentence Transformers & Dense Retrieval</a>, and how it feeds a language model that of <a href={topic('retrieval-augmented-generation-rag')}>Retrieval-Augmented Generation</a>. Here is what happens after them.</Prose>
<OpenFigure />
<Prose>A visitor asks about a gallery in the museum. The search keeps three of the twelve passages, and the reader finds a name in every one of them. Helen Quill is a tempting wrong answer: they did open something, namely the fish market. The highest margin wins, and here that is right. Margins from different passages can be compared because each is measured from the “no answer” score of its own passage: it says how much better than silence the span is there. A probability would not do. It adds up to 1 inside every passage, even inside one that has no answer. It is better still to train for the comparison, with one softmax over all passages of a question. Wang and colleagues (2019) do that and find that it keeps the scores stable when more passages are read.</Prose>
<Prose>For measuring we use the headline questions again, with all their passages in one pile.</Prose>
<Output file="open_domain.py.stdout.txt" />
<Prose>Look at part 1. There are two ways to say that the search worked. The <strong>source passage</strong>, the one the question was made from, is among the top 5 for 88% of the questions. Some passage with the <strong>answer string</strong> is there for 90%. The second number is higher because a name like “Iraq” stands in many news items, and most of them do not answer this question. Some may: two reports can cover the same event. So we call such a passage “not the one the question came from”, not “wrong”. If a report gives only the answer-string figure, the search looks better than it is.</Prose>
<Prose>Part 2 lets the reader loose on what the search found, for 400 of the questions. If it is handed the source passage, it gets 78% exactly right. With search it gets 60% from one passage and 67.5% from ten. Reading more passages gives the right one a better chance to be there, and each further passage helps less. Whether the margin or the raw score picks the winner makes little difference here.</Prose>
<Prose>Part 3 sorts the errors, and each kind has its own repair. If the passage was not found, improve the search. If another passage won, improve the comparison between passages. If the span was wrong in the right passage, improve the reader. Here that last group is the largest: 69 of the 136 errors.</Prose>
<Program file="open_domain.py" />
<Prose>The archive has only 12 passages, and the right one comes first for 43 of the 46 questions. That is too easy to compare two retrievers. There is another reason for caution with such questions: whoever wrote them was looking at the passage. “Where did the new owner move the company’s offices?” is clear beside the text about Farrow and unclear on its own.</Prose>

<H2>{"8. Write the answer, then check it"}</H2>
<Prose>A pointing reader cannot say yes or no, cannot count, and cannot join two facts in one sentence. A language model can: it gets passage and question as a prompt and writes. This is a <strong>generative</strong> reader. It can also write something that no passage says.</Prose>
<Prose>We gave GPT-2, a small model from 2019, three worked examples and then the archive questions. The prompt ends like this:</Prose>
<CodeBlock language="text" filename="end of the prompt">{`Passage: The town band plays every Friday. Its leader, Owen Marsh, joined in 1990.
Question: Who paid for the band's uniforms?
Answer: not stated

Passage: Tern Point Lighthouse was designed by Ada Morcom and built by …
Question: Who designed Tern Point Lighthouse?
Answer:`}</CodeBlock>
<Output file="generate_and_check.py.stdout.txt" />
<Prose>The zero in the first row is expected: the town is invented. With the passage, GPT-2 answers between 6 and 14 of 46 questions exactly, and the only thing we changed was the third worked example. In the prompt above, that example refuses a “who” question. GPT-2 then refuses 12 of the 14 “who” questions, although all of them have an answer. Let the example refuse a “where” question instead, and it refuses nothing at all, not even “where” questions. So its refusals follow the wording of an example, not the passage. They even come more often when an answer exists (15 of 46) than when none does (6 of 24).</Prose>
<Prose>This says something about one small old model and three prompts, not about language models today. The way to find out travels well, though: change one example, and see whether the refusals move.</Prose>

<H3>{"Which check catches a wrong answer?"}</H3>
<Prose>In the run with the refused “who” question, GPT-2 answered 49 questions. We read each answer beside its passage: 10 are right. Part 2 of the output shows what three automatic checks make of them.</Prose>
<Prose><strong>Exact match with the label</strong> lets no wrong answer through, but it rejects 4 of the 10 right ones, among them “it is 31 metres tall”. It also needs the label, so it can only be used in a test, never for a visitor’s question. <strong>Is the answer in the passage?</strong> needs no label. It lets 8 of the 39 wrong answers through. “In Port Ellery” stands in the passage about Ada Morcom, but she had her office there; she was born in Lydford. <strong>Does the span reader agree?</strong> lets nothing wrong through and keeps only 3 of the 10 right ones, because on the archive our reader is weak itself. A check is only as good as what it compares with.</Prose>
<Prose>A stronger check asks a second model whether the passage supports the answer, or whether the given answer means the same as the accepted one. It can see that “about 100 feet” fits “31 metres”. But it makes mistakes of its own. Kamalloo and colleagues (2023) had people judge 301 answers of InstructGPT: exact match credited 12.6%, people 71.4%. Automatic judges came closer to the people, and still accepted some answers that were made up. So test any checker as we did here: on answers that people have already marked right or wrong.</Prose>
<Program file="generate_and_check.py" />
<Prose>Newer benchmarks count three outcomes. SimpleQA (2024) has 4,326 short factual questions and grades each reply as correct, incorrect or not attempted. That keeps a wrong answer apart from an honest “I don’t know”, which is the lesson of section 5 in a new form.</Prose>
<Prose>How well do recent models refuse? In AbstentionBench (June 2025), 20 language models were tested on 20 collections of questions that should or should not be answered. Refusing in the right place remained hard, and among the Llama models size made almost no difference. Two models that had been trained further to reason refused correctly less often than the models they were built from, by 24% on average. The opposite error exists as well: Ling and colleagues (October 2026) found that adding “Unknown” to the choices of true-or-false questions makes models pick it even for questions they can answer. With multiple-choice questions the effect was small. So test a prompt that offers a way out on questions that do have an answer, too.</Prose>

<H2>{"9. What does a score prove?"}</H2>
<Prose>The reader finds most headline answers. Does that show that it reads the question? Take the question away and see.</Prose>
<HiddenFigure />
<Prose>The “passage only” reader was trained from the start without questions, in exactly the same way otherwise. The “swapped” test uses the normal reader and gives it a question from another passage. And two rules use no model at all. The first takes the first name in the passage that the question does not mention. The second does the same inside the sentence that shares most words with the question. Each mark is one training run; there are three per reader, and marks at the same place look like one.</Prose>
<SharesFigure which="headline" />
<Prose>Be careful with the two rules in this chart. They return whole names, while a headline often gives only a part, and then only that part counts as right. The second rule is exactly right 237 times, but 459 of its answers share a word with the accepted one. Exact match makes the rules look weaker here than they are.</Prose>
<Prose>Start with “passage only”: 48% right without ever seeing a question. A short news item has only a few names in it, so a good guess goes far. The full reader gets 77 to 81%. So the question is worth about 29 points (95% interval for seed 0: 26 to 32), and reading “77%” as “understands the question in 77% of the cases” would be badly wrong. The swapped question shows the same from the other side: with a question that has nothing to do with the passage, the normal reader still lands on the right name in 40 to 42% of the cases.</Prose>
<Prose>The intervals come from drawing the test passages again and again. The three marks per reader show what a different random start does. Both kinds of doubt are far smaller than the gap.</Prose>
<Prose>A baseline that sees only part of the input is a <strong>partial-input baseline</strong>. Kaushik and Lipton (2018) ran such tests on well-known collections. On a set of news questions, a model without the question reached 38.3% where the full model had 77.8%. On SQuAD it reached only 10.9% against 70.7%, so SQuAD largely does need its questions.</Prose>
<Prose>Now the archive:</Prose>
<SharesFigure which="archive" />
<Prose>The same reader, the same tests, another picture. The full reader gets 6, 6 and 10 of 46. The simplest rule gets 3, and with so few questions the difference between 6 and 3 could be chance (interval −4 to +17 points). The second rule uses no model at all and gets 17. Before any reader was scored we had fixed a test for “it reads the archive”: more right answers than the simplest rule, with an interval that leaves out zero. The reader did not meet it. Without a rule beside it, 6 of 46 might have looked like a modest success.</Prose>
<Prose>The rule had some help as well. Before the readers, we tried four rules on these same questions: the first name in the passage (0 right), the first name that the question lacks (3), the new name that occurs most often (3), and the first new name in the closest sentence (17). The chart shows the second and the fourth. We kept the strongest because a reader should be compared with a good rule, but a rule picked on these questions may do worse on others.</Prose>
<Prose>With someone else’s question, the reader’s count falls to 0, 2 and 2. So the question does steer it. Still, from the headline test to these texts the same system went from 77% to 13%. Test on the kind of text you will really have.</Prose>
<Program file="shortcuts.py" />
<Output file="shortcuts.py.stdout.txt" />

<H3>{"Why it failed, and two repairs"}</H3>
<Prose>A low score says that something is wrong. It does not say what. Reading the errors on the archive led us to two causes, and both lie in how we prepared the training data:</Prose>
<ul><li><strong>Short labels.</strong> As section 4 showed, we often marked only the surname, so the reader learned to give only the surname.</li>
<li><strong>Short passages.</strong> Half of the training passages have 31 words or fewer, usually one sentence. An archive passage has about 50 words in four or so sentences, and nearly every sentence brings its own names.</li></ul>
<Prose>Each cause has a repair that needs no new training. <strong>Read by sentence:</strong> give the reader one sentence at a time and keep the answer with the largest margin. <strong>Widen:</strong> if the answer lies inside a row of words with capital letters, take the whole row, but never go past the end of the sentence. Here is one question where it takes both:</Prose>
<Table caption="Who rebuilt the reading room after the fire? (accepted: Tomas Birk; seed 0)" headings={['Way of reading', 'Answer']} rows={[['as trained', 'Farrow'], ['widened', 'Edmund Farrow'], ['by sentence', 'Birk'], ['by sentence, widened', 'Tomas Birk']]} />
<Prose>And here are all 46 questions, with the best rule beside them. Widening does nothing for the rule, which returns whole names already.</Prose>
<SharesFigure which="repairs" />
<Prose>With both repairs the readers get 30, 31 and 33 of 46. So much of the first failure came from our labels and our passage length, not from a reader that cannot use a question. Seed 0 still gets 16 wrong. Five of those ask for something that is not a name: a height, a year, two numbers and “slate”. It was never taught to give such answers, and no repair can bring them. The other eleven are wrong names or wrong pieces of text.</Prose>
<Prose>Two warnings belong to this chart. First, we found the repairs by studying the mistakes on these very questions. The numbers explain the failure, but they are not a clean score. Second, the repairs are not better everywhere. On the headline test, reading by sentence lowers the count from 955, 957 and 998 to 891, 902 and 950. Widening alone cuts it to 469, 465 and 493, because there the short name is the accepted one. Both together give 453, 453 and 483. A repair fits a kind of text and a kind of label.</Prose>
<Program file="repairs.py" />
<Output file="repairs.py.stdout.txt" />

<H3>{"A fresh archive, scored once"}</H3>
<Prose>Repairs found on one set of questions need another set to prove themselves. So we wrote a second archive about another invented place: twelve passages of the same length, 40 questions with an answer and 20 without. Before running anything on it we saved it, together with a plan that names the readers, both repairs, the rule and one measure: exact match with both repairs, minus the rule. Then we ran it once.</Prose>
<SharesFigure which="second" />
<Prose>The repairs hold. The readers go from 3, 4 and 4 right to 30, 29 and 33 of 40. The rule gets 17. All three differences lie clearly above zero; the smallest is 12 questions, or 30 points (95% interval 10 to 48). Now we can say it, for texts of this kind: with both repairs, our readers do better than the simple rule.</Prose>
<Prose>Do not read more into it than that. The second archive has the same author as the first, and that author knew the repairs. The passages are short and tidy, and most answers are names with capital letters, which is what widening needs. Texts and questions by other people could still give another result.</Prose>
<Prose>One thing went worse than before, and it was not the measure in our plan. On the first archive, the margin put a question with an answer above one without in about 90 of 100 pairs. On the second it does so in only 66, 76 and 68 of 100 (78, 84 and 85 when reading by sentence). “Who won the first Three Lakes Race?” has no answer there, and the readers offer the runner who has won it five times with a large margin. Counting shared words gives 62. So the good order from section 5 did not last from one small archive to the next. We do not know why. For silence, this reader is not ready.</Prose>
<Output file="second_test_plan.md" />
<Output file="repairs.second.stdout.txt" />
<Program file="archive_two.py" />
<Output file="archive_two.py.stdout.txt" />

<H3>{"Our own test had a shortcut"}</H3>
<Prose>The archive questions were written for this lesson, and the first version had a flaw. Of the 46 questions with an answer, 19 began with a word other than “who” or “which”. Of the 24 without an answer, only 1 did. So a program that looked at nothing but the first word could tell the groups apart, with an AUC of 0.72. A good result would have proved little. We rewrote the questions without an answer so that both groups start alike, before scoring any trained reader on them. The program now prints the check:</Prose>
<Program file="archive.py" />
<Output file="archive.py.stdout.txt" />
<Prose>The first word now reaches 0.546 and the length 0.539, close to the 0.5 of a coin. One giveaway is left. Questions with an answer share more words with their passage, and that alone reaches 0.773. It is the simple baseline that we compared the margin with in section 5.</Prose>
<Prose>More tests of this kind:</Prose>
<ul><li><strong>Overlap between training and test.</strong> Lewis and colleagues (2021) found that in three open-domain collections 58 to 71% of the test answers also occur somewhere in the training data, and that models do much worse on the questions without such overlap.</li>
<li><strong>A distracting sentence.</strong> Jia and Liang (2017) added a sentence to SQuAD paragraphs that shares words with the question but does not change the answer. The mean F1 of sixteen systems fell from 75.4 to 36.4.</li>
<li><strong>A second collection</strong>, written by other people about other texts. Our two archives are other texts, but not by other people.</li>
<li><strong>The question without its passage.</strong> Whatever is still right did not need the passage. <a href="/learn/topic/multimodal-dataset-alignment-missing-modalities-evaluation#5-what-produces-the-score">Multimodal Dataset Alignment</a> runs this kind of test on data with two inputs.</li></ul>

<H2>{"10. Questions that need two passages"}</H2>
<Prose>“Where did the designer of Tern Point Lighthouse die?” No single text of the archive says.</Prose>
<TwoPassageFigure />
<Prose>The first passage gives a name, and the name leads to the second. The name is the <strong>bridge</strong>, and each passage on the way is a <strong>hop</strong>. Another kind of question compares two things: which of two buildings opened first?</Prose>
<Prose>A search with the question alone may miss the second passage, because the question does not contain the bridge name. The remedy is to search again with what the first passage gave. In the last part of the output in section 7, each line shows the rank of the two passages after one search, and then the rank of the second after the bridge name was added. In 7 of the 11 lines the second passage was below rank 2 at first. With the bridge name it moves up to rank 2 in all but one of them, and there to rank 3.</Prose>
<Prose>Does a question really need both? That is harder than it looks, and our first draft shows it. “Where was the designer of Tern Point Lighthouse born?” seemed to need two passages. But the text about Ada Morcom then named the lighthouse among her works, so that text alone was enough. Four of our eleven questions had such a short cut. We replaced or repaired them, and <Id>archive.py</Id> now checks three things for each question: the answer is not in the first passage, the bridge name is in both, and the clue from the question is missing from the second.</Prose>
<Prose>Even that does not close every short cut. Read only the text about Ada Morcom and guess where “the designer” died. It names one place of death, Hallin, and the guess is right. When we read our eleven questions this way, every one of them could be guessed from its second passage alone. Both passages are needed to be <em>sure</em>, not to be right.</Prose>
<Prose>The same happened to a famous collection. HotpotQA has about 113,000 questions that were meant to need several paragraphs. Min and colleagues (2019) built a model that reads each paragraph separately and so can never join two. It reached 67 F1, close to the best systems of that time. Sometimes the question asks for a kind of thing that only one paragraph offers. MuSiQue (2022) was built from single questions chained so that each step needs the last, and there a single-paragraph model does much worse.</Prose>
<Prose>So a right answer to a two-step question does not prove two steps. Score the model on each passage alone as well, and report both. Systems that search several times are the subject of <a href={topic('graphrag-agentic-rag')}>GraphRAG & Agentic RAG</a>.</Prose>

<H2>{"11. Put it to work"}</H2>
<Prose>What should Port Ellery build? A plan that would work for most collections:</Prose>
<ol><li><strong>Collect real questions first</strong>, fifty or more, before anyone looks for passages. Mark the answers, and keep the questions that have none.</li>
<li><strong>Look for giveaways</strong> in your own set: first word, length, words shared with the passage.</li>
<li><strong>Measure the search alone</strong>, by source passage.</li>
<li><strong>Choose how to answer.</strong> Point when the answer is a name, a date or an amount and people must be able to check it. Let a model write when answers join facts, and show the passage beside every answer.</li>
<li><strong>Set the cut-off for silence</strong> on questions like the ones you will get, by the cost of a wrong answer.</li>
<li><strong>Run the cheap baselines</strong>: say nothing, a simple rule, no question.</li>
<li><strong>Read the errors</strong>, twenty at a time, and sort them by stage. If that leads to a repair, test it on questions you did not look at.</li></ol>
<Prose>If you train a pointing reader for this, do not copy our training data. It was good enough to show how a reader works, and section 9 shows where it falls short. A reader for real visitors needs:</Prose>
<ul><li><strong>Plain questions written by people</strong>, from a collection like SQuAD or, better, your own visitors’ questions.</li>
<li><strong>Whole answers.</strong> Mark “Ada Morcom”, not “Morcom”, wherever the text gives the whole name. Have dates, years and amounts among the answers too.</li>
<li><strong>Passages as long as the real ones</strong>, with several facts in each. Cut longer texts into windows, in training as well as in use.</li>
<li><strong>The same baselines again</strong>: silence, a simple rule, no question.</li></ul>
<Prose>We did not run this here, so we cannot say how far it would get on the archive.</Prose>
<Prose>With the library, a trained reader is a few lines, but one shortcut has gone. Version 5 of transformers no longer has the question-answering pipeline that many tutorials use. The model class is still there, so you choose the span yourself, with the rules of section 2. This program loads our reader into the library class and compares.</Prose>
<Program file="library_bridge.py" />
<Output file="library_bridge.py.stdout.txt" />
<Prose>The scores agree exactly. The losses agree once we score every position, as the library does: its softmax also runs over the question’s own tokens and the padding, and it takes the mean of the start and end parts instead of their sum. Ours looks only at places where an answer may be. The last lines settle the word stride: windows of up to 87 passage tokens, 32 of them shared, so a new window starts every 55.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<Prose>The first six need paper or a few lines of Python. The last ones are closer to real work.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Repair the labels — warm-up"}</H3>
<Prose>A museum has labelled this text: “The blue jug was made in Delft in 1690. A sailor sold it to the museum in 1911.” The end is meant to be one past the last letter. Which of the three records are wrong, how did the mistake probably happen, and what should they say?</Prose>
<ol><li>“Where was the jug made?”, answer “Delft”, start 26, end 31.</li><li>“When was the jug made?”, answer “1690”, start 34, end 37.</li><li>“Who sold the jug?”, answer “a sailor”, start 40, end 48.</li></ol>
<details><summary>Hint</summary><Prose>Count from 0, and compare the cut-out text with the stored answer letter by letter.</Prose></details>
<details><summary>Solution</summary><Prose>All three fail the check. 1: the text from 26 to 31 is “elft ”, so the count started at 1. Right is 25 to 30. 2: 34 to 37 gives “169”, because the end points at the last letter itself. Right is 34 to 38. 3: the place is right, but the text there is “A sailor” with a capital. Store the answer as it stands in the passage. Do not make the check ignore capitals, or it will also stop seeing real mistakes.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Decode by hand — core"}</H3>
<Prose>Six tokens have start scores 2, −1, 3.5, 0.5, 1, −2 and end scores −1, 3, 0, 2, 2.5, 4. Number them 1 to 6. Give the best span and its score for a longest span of 2, 3 and 4 tokens. The “no answer” score is 6.5 and the cut-off 0. For which limits does the reader answer?</Prose>
<details><summary>Hint</summary><Prose>For each end, ask which starts are still within reach.</Prose></details>
<details><summary>Solution</summary><Prose>Limit 2: tokens 3 to 4, <M>{"3.5+2=5.5"}</M>. Limit 3: tokens 3 to 5, <M>{"3.5+2.5=6"}</M>. Limit 4: tokens 3 to 6, <M>{"3.5+4=7.5"}</M>. The margins are −1, −0.5 and 1, so it answers only with limit 4. The length limit also moves the no-answer decision, which is easy to forget when you change it later.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Two places, one answer — core"}</H3>
<Prose>A one-word answer stands at tokens 2 and 4 of a five-token passage. The start probabilities are 0.1, 0.3, 0.05, 0.4, 0.15 and the end probabilities 0.05, 0.35, 0.1, 0.3, 0.2. Compute the loss if only token 2 is marked and if both are. Then describe a passage where marking both does harm.</Prose>
<details><summary>Hint</summary><Prose>Add probabilities inside the logarithm, start and end separately.</Prose></details>
<details><summary>Solution</summary><Prose>Only token 2: <M>{"-\\ln 0.3-\\ln 0.35=2.25"}</M>. Both: <M>{"-\\ln 0.7-\\ln 0.65=0.79"}</M>. Harm: question “Who scored the last goal?”, passage “Reyes missed a penalty. In the last minute Reyes scored.” If both places count, the reader is rewarded for the sentence about the penalty. The string is right and the reason is not. The formula also accepts a start at one place with an end at the other, which is no answer at all.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Mark a cookbook — core"}</H3>
<Prose>Compute exact match and token F1 for these pairs, accepted answer first. Then say which scores a cook would object to: “two cups of flour” and “2 cups flour”; “baking soda” and “baking powder”; “until golden” and “about 20 minutes, until golden”; “butter” and “unsalted butter”; “do not stir” and “do stir”.</Prose>
<details><summary>Hint</summary><Prose>Twice the shared words, divided by all words of both sides.</Prose></details>
<details><summary>Solution</summary><Prose>Exact match is 0 for all five. F1: <M>{"4/7=0.57"}</M>, <M>{"2/4=0.5"}</M>, <M>{"4/7=0.57"}</M>, <M>{"2/3=0.67"}</M> and <M>{"4/5=0.8"}</M>. The highest score goes to the one that ruins the dish. The first is fully right and scores no better than the third. Soda and powder are different things and get half. For a cookbook, compare numbers after turning words into digits, and let a person read every answer that contains “not”.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A cut-off for a pharmacy — core"}</H3>
<Prose>A service answers questions about medicine leaflets. On 200 test questions it gives, for four cut-offs:</Prose>
<Table caption="Test of the leaflet service" headings={['Cut-off', 'Right answers', 'Wrong answers', 'Refused']} rows={[['0', '120', '60', '20'], ['2', '110', '30', '60'], ['4', '80', '8', '112'], ['6', '45', '2', '153']]} />
<Prose>A refusal sends the person to a pharmacist and costs 1. A wrong answer costs 25. Which cut-off is best? From which cost of a wrong answer on is 6 better than 4? Give coverage and risk at your choice.</Prose>
<details><summary>Hint</summary><Prose>Right answers cost nothing. Add up the two kinds of cost per row.</Prose></details>
<details><summary>Solution</summary><Prose>Costs: 1,520, 810, 312 and 203. Cut-off 6 is best. It beats 4 when <M>{"153+2c<112+8c"}</M>, so from a cost of about 6.8 on. Coverage is <M>{"47/200=23.5\\%"}</M>, risk <M>{"2/47=4.3\\%"}</M>. With only two wrong answers, that risk is very uncertain, and it was read off the same questions that chose the cut-off. Confirm it on new questions. And ask first which two answers were wrong: a wrong shop address is not a wrong dose.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Windows over a contract — core"}</H3>
<Prose>A contract has 1,000 tokens. Windows hold 200, and a new one starts every 150. How many windows are there, and where does the last one start? What is the overlap, and what number do you give to a library that asks for its “stride” in the Hugging Face sense? A clause that answers a question is 80 tokens long. Is it safe?</Prose>
<details><summary>Hint</summary><Prose>Draw the first two windows and slide the clause along until neither holds it.</Prose></details>
<details><summary>Solution</summary><Prose>Starts are 0, 150, 300, 450, 600, 750 and 900: seven windows, the last one half full. The overlap is 50, and that is the library’s number. A clause of 80 tokens that starts at token 130 ends at 209: the first window stops at 199 and the second starts at 150, so neither holds it. A step of 120 would leave an overlap of 80, which is enough.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Whose fault was it? — core"}</H3>
<Prose>An open-domain system reads the top 3 passages. For each case name the stage that failed, or say that nothing did. The source passage is P.</Prose>
<ol><li>P is at rank 7. The answer is wrong.</li><li>P is at rank 2. The system took a span from rank 1, a passage about another person of the same name.</li><li>P is at rank 1. The system answered “in March”, accepted is “3 March”.</li><li>P is at rank 9. The answer string is right and comes from the passage at rank 3, which reports the same event.</li><li>P is at rank 5. The answer string is right and comes from rank 1, a list of all towns in the region.</li></ol>
<details><summary>Hint</summary><Prose>Look at the search first, then at the comparison between passages, then at the span.</Prose></details>
<details><summary>Solution</summary><Prose>1: the search. 2: the comparison between passages. 3: the span, and one may argue that the label is too strict. 4: nothing failed; the count by source passage calls the search a miss, though the evidence is good. 5: the search failed and the string is right by luck, since a list of towns supports nothing. Cases 4 and 5 look the same in both automatic counts. Only reading the passage tells them apart.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. A result that looks good — critique"}</H3>
<Prose>A report about a collection of product questions says: “Our reader reaches 81 F1. A version that never sees the question reaches 74. Without the passage a model picks the right one of five product categories in 60% of the cases. We conclude that our reader understands customer questions.” What do the numbers support? Name three things you would ask for.</Prose>
<details><summary>Hint</summary><Prose>How much is left for the question to explain? And what would a blind guess among five categories give?</Prose></details>
<details><summary>Solution</summary><Prose>The question adds 7 points, so most of the 81 can be had without it: many passages seem to have one obvious candidate. The 60%, against 20% for blind guessing among equally common categories, shows that the wording of the questions gives something away as well. The conclusion does not follow. Ask for the share of the most common category; an interval for the 7 points over questions and over training runs; the score on those questions that the version without questions gets wrong; the score with swapped questions; and passages with at least two candidates of the right kind.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. The best three spans — code"}</H3>
<Prose>The archive wants to show up to three candidate answers. Write a function that returns the best three allowed spans, no two of which share a token. Try it on the scores from exercise 2 with a limit of 2.</Prose>
<details><summary>Hint</summary><Prose>Sort all allowed spans by score and take each one that does not touch those already taken.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="best three spans">{`def best_three(s, e, longest, k=3):
    n = len(s)
    spans = [(s[i] + e[j], i, j) for i in range(n) for j in range(i, min(i + longest, n))]
    taken = []
    for score, i, j in sorted(spans, key=lambda t: (-t[0], t[1], t[2])):
        if all(j < a or i > b for _, a, b in taken):
            taken.append((score, i, j))
        if len(taken) == k:
            break
    return taken

s, e = [2, -1, 3.5, 0.5, 1, -2], [-1, 3, 0, 2, 2.5, 4]
print(best_three(s, e, 2))`}</CodeBlock>
<Prose>It prints <code>[(5.5, 2, 3), (5, 0, 1), (5, 4, 5)]</code>, counting from 0. Without the rule about shared tokens, long names would fill the list with their own parts. This takes the best span first and never goes back, so the three together need not have the highest possible sum. For a list of suggestions that is what you want.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. One passage or two? — transfer"}</H3>
<Prose>Passage 1: “The Alder Prize of 2019 went to the novelist Ines Moreau for The Glass Orchard.” Passage 2: “Ines Moreau grew up in Tarbes and trained as a nurse. The Glass Orchard is her only novel.” Which of these questions need both? Repair the ones that do not.</Prose>
<ol><li>Where did the winner of the Alder Prize of 2019 grow up?</li><li>Where did the author of The Glass Orchard grow up?</li><li>What was the first job training of the 2019 prize winner?</li></ol>
<details><summary>Hint</summary><Prose>Cover passage 1 and try to answer. A reader that guesses may not need to be sure.</Prose></details>
<details><summary>Solution</summary><Prose>2 needs only passage 2, which names the book as hers. Ask instead for “the author who won the Alder Prize of 2019”. 1 and 3 both need the two passages to be certain, because passage 2 does not mention the prize. But both can be guessed from passage 2 alone: it offers one place to grow up in and one kind of training. The repair is the same for both, and for the new form of 2. Add passages about other writers, where they grew up and what they trained as, so that a guess has several candidates. The lesson: test each passage alone, and with other passages around it.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"11. Your own small archive — open task"}</H3>
<Prose>Choose five to ten short texts you know well and may use. Write 20 questions with an answer and 10 without, and mark the answers. Then test one system, the trained reader or an assistant you have access to, and write one page about it.</Prose>
<details><summary>What a good answer contains</summary><Prose>Questions written before looking for the exact passage, at least some by another person. A check of the offsets. A check whether the first word gives away the questions without an answer. A count “x of 20”, not a percentage with a decimal. The two rows “says nothing” and “a simple rule”. For the ten without an answer, how many were refused, and for the twenty, how many were refused wrongly. Every wrong answer sorted by cause. One change you would make next, and which number should move if it helps.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/11.pdf">Jurafsky and Martin, Speech and Language Processing, chapter 11</a>. The current draft builds question answering on search and language models. Read it after section 7 for a longer treatment of that half.</li>
<li><a href="https://huggingface.co/learn/llm-course/chapter7/7">Hugging Face LLM course, Question answering</a>. A guided fine-tuning on SQuAD, with windows and offsets in detail. Choose the span with the rules of section 2 where its text calls the old pipeline.</li>
<li><a href="https://rajpurkar.github.io/SQuAD-explorer/">SQuAD explorer</a>. Browse paragraphs with their questions and several people’s answers, and see how often careful people differ.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1606.05250">Rajpurkar and colleagues (2016), SQuAD</a>: the collection, the two scores and the human result.</li>
<li><a href="https://arxiv.org/abs/1806.03822">Rajpurkar, Jia and Liang (2018), Know What You Don’t Know</a>: SQuAD 2.0 and its unanswerable questions.</li>
<li><a href="https://arxiv.org/abs/1810.04805">Devlin and colleagues (2019), BERT</a>, sections 4.2 and 4.3: start and end scores, and the no-answer score at <code>[CLS]</code>.</li>
<li><a href="https://arxiv.org/abs/1506.03340">Hermann and colleagues (2015)</a>: questions made from news summaries. <a href="https://arxiv.org/abs/1906.04980">Lewis, Denoyer and Riedel (2019)</a>: question words chosen by the kind of name.</li>
<li><a href="https://arxiv.org/abs/1901.08634">Alberti, Lee and Collins (2019)</a>: windows for Natural Questions. <a href="https://arxiv.org/abs/1908.08167">Wang and colleagues (2019), Multi-passage BERT</a>: one softmax over all passages.</li>
<li><a href="https://arxiv.org/abs/2006.09462">Kamath, Jia and Liang (2020)</a>: answering less when the questions change.</li>
<li><a href="https://arxiv.org/abs/2305.06984">Kamalloo and colleagues (2023)</a>: exact match, automatic judges and people. <a href="https://arxiv.org/abs/2411.04368">Wei and colleagues (2024), SimpleQA</a>.</li>
<li><a href="https://arxiv.org/abs/2506.09038">Kirichenko and colleagues (2025), AbstentionBench</a>, and <a href="https://aclanthology.org/2026.emnlp-main.549/">Ling and colleagues (2026), LLM Abstention Can Be a Prompt Artifact</a>.</li>
<li><a href="https://arxiv.org/abs/1808.04926">Kaushik and Lipton (2018)</a>: models without the question or without the passage. <a href="https://arxiv.org/abs/1707.07328">Jia and Liang (2017)</a>: distracting sentences. <a href="https://arxiv.org/abs/2008.02637">Lewis, Stenetorp and Riedel (2021)</a>: overlap of training and test.</li>
<li><a href="https://arxiv.org/abs/1809.09600">Yang and colleagues (2018), HotpotQA</a>, <a href="https://arxiv.org/abs/1906.02900">Min and colleagues (2019)</a>, and <a href="https://arxiv.org/abs/2108.00573">Trivedi and colleagues (2022), MuSiQue</a>: questions over several paragraphs, and whether they need them.</li>
<li><a href="https://github.com/huggingface/transformers/blob/main/MIGRATION_GUIDE_V5.md">transformers, migration guide for version 5</a>: the question-answering pipeline was removed.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write a question with a checked place for its answer; choose the best allowed span from start and end scores; explain how a reader learns from questions built out of headlines; compute exact match and F1 and say where they mislead; set a cut-off for silence and test whether it carries over; tell a search error from a reading error; look for the cause of a low score and test a repair on fresh questions; and run the baselines that show how much of a score needs the question at all.</Prose>
<Prose>Related lessons: <a href={topic('graphrag-agentic-rag')}>GraphRAG & Agentic RAG</a> searches in several steps. <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a> turns scores into probabilities you can rely on, and says when you cannot. <a href={topic('text-summarization-extractive-abstractive')}>Text Summarization</a> checks written sentences against their source claim by claim. <a href={topic('dialogue-systems-conversational-ai')}>Dialogue Systems & Conversational AI</a> has to remember what earlier questions were about.</Prose>
<Prose>Lessons that build on this one: <a href={topic('entity-linking-coreference-resolution-pipelines')}>Entity Linking</a> decides which Haddad a text means, and also has to say when nothing fits; <a href={topic('llm-as-judge-paradigm-core-methodology')}>LLM-as-Judge</a> (planned) lets a model grade written answers; <a href={topic('hallucination-detection-mitigation')}>Hallucination Detection & Mitigation</a> (planned) looks for invented claims.</Prose>
</section>
</div> };
