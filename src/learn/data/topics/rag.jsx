import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { RagContextBar, RagEncoders, RagIndexUpdate, RagInjection, RagMetricExample, RagOpenClosed, RagPositionPlot, RagScores, RagStrategyTable, RagSystem, RagTrainedFrozen, RagTriage } from '../../components/lesson-labs/RagDrawings.jsx';
import { RagChunkLab, RagRankLab } from '../../components/lesson-labs/RagLabs.jsx';
import { Table } from '../../components/lesson-labs/RagShared.jsx';
import { RAG_DATA } from '../rag-data.js';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/rag.css';

const CODE = '/learn-code/rag/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="rag-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, module = 'large-language-models') => `/learn/path/full-curriculum/${id}?module=${module}`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;
/** Inline code with break opportunities after . _ : / - */
const C = ({ children }) => <code>{String(children).split(/(?<=[._:/-])/).flatMap((p, i) => (i ? [<wbr key={i} />, p] : [p]))}</code>;

const A = RAG_DATA.answers;
const answerOf = id => A.rows.find(r => r.id === id);

const FAILURES = [
  ['Chunks too small', 'evidence split across chunk boundaries; retrieved pieces lack the number or the condition', 'split count; recall by window size (section 3)', 'larger chunks, overlap, sentence- or section-aware chunking'],
  ['Chunks too large', 'right page retrieved, but few sources fit; long chunks cut off by the encoder', 'recall at a fixed word or token budget; encoder truncation length (section 3)', 'smaller chunks; split on headings'],
  ['Evidence just below the cut-off', 'evidence at rank 6 when k = 5', 'recall@k for several k (section 5)', 'retrieve more, then rerank to fewer'],
  ['Vocabulary gap', 'paraphrases miss in BM25; rare names and codes miss in dense search', 'per-question ranks by retriever (sections 4 and 5)', 'hybrid retrieval; query rewriting'],
  ['Different embedding models for index and query', 'recall collapses after a model change', 'recall drop on the labelled set after deployment', 'pin the model with the index; re-embed everything when it changes'],
  ['Stale or duplicated versions', 'old and new rule both retrieved; the answer quotes the old one', 'look up a page id: more than one version indexed (section 10)', 'upsert and delete by page id; store dates'],
  ['Needs two or more passages', 'one part of a two-part question answered', 'recall per evidence group (section 5)', 'larger k, query decomposition, agentic retrieval'],
  ['Prompt overflow', 'question or late sources silently cut off', 'token count before sending (section 6)', 'budget whole sources; never truncate the question'],
  ['Distractors and position', 'evidence present but the answer comes from a similar source, or evidence in the middle is ignored', 'evidence-only rerun; evidence position test (sections 6 and 7)', 'fewer, better sources; best sources first'],
  ['Wrong or missing citations', 'cited source does not say what the sentence claims', 'citation precision and recall (section 7)', 'check citations against the cited text; answer only from cited text'],
  ['Unauthorised or untrusted text', 'private pages reach the wrong user; planted instructions are obeyed', 'permission and trust tests on retrieval (section 9)', 'filter before ranking; mark retrieved text as data; guardrails'],
  ['Skewed coverage', 'some products, languages or customer groups get worse answers', 'metrics per slice of the labelled set', 'add documents and labelled questions for the weak slices'],
];

function RagLesson() {
  const tri = A.triage;
  const nAns = A.rows.length;
  const correctOf = cond => A.rows.filter(r => r[cond].correct).length;
  return <div className="lesson-flow rag-flow">
    <section>
      <Prose>{'Acme Outfitters, an outdoor-clothing shop, wants its support assistant to answer “How many days do I have to return something delivered in the US?” correctly. The answer, 30 days, is written in the shop’s help centre, and the help centre changed last month. No language model was trained on that page. This lesson builds the system that finds the right sentence and puts it in front of the model at the moment of the question: retrieval-augmented generation, or RAG. It measures each stage on the shop’s real help-centre text and a set of labelled questions, so you can see where answers are won and lost.'}</Prose>

      <Prose opening="summary"><strong>{'You will learn to'}</strong>{' explain what retrieval adds to a language model and what it cannot fix; draw and build the pipeline from pages to a cited answer; choose chunk sizes by measuring split evidence and recall; compare lexical, dense, hybrid and reranked retrieval with recall@k, MRR and nDCG on a labelled set; assemble a prompt that fits its context window; diagnose a wrong answer stage by stage, and check its groundedness and citations; and keep the index safe from planted instructions and stale pages.'}</Prose>

      <Prose opening="prerequisites"><strong>{'Prerequisites:'}</strong>{' '}<a href={lesson('context-window-extension-rope-scaling-yarn-ntk-aware')}>{'Context Window Extension'}</a>{' (how much text a model can read at once, and why long contexts are costly); '}<a href={lesson('k-nearest-neighbors-knn', 'classical-machine-learning')}>{'k-Nearest Neighbors'}</a>{' (finding the closest points to a query); '}<a href={lesson('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae', 'classical-machine-learning')}>{'Evaluation Metrics'}</a>{' (precision and recall); '}<a href={lesson('self-attention-multi-head-attention')}>{'Self-Attention'}</a>{' (every token reading every other token, used by the reranker). Embeddings are introduced here as far as this lesson needs them; '}<a href={lesson('embedding-models-vector-databases')}>{'Embedding Models & Vector Databases'}</a>{' covers them in depth.'}</Prose>

      <Prose opening="route">{'Read sections 1–7 in order: they build the pipeline and measure each stage. Sections 8–10 are the failure modes, prompt injection and index updates; section 11 helps decide when RAG is the right tool. The two labs read saved results of the programmes, and every number in the text is printed by one of them. Hybrid search and reranking, embedding models and vector indexes, and agentic retrieval each have a lesson of their own; here they appear at the level a RAG builder needs to choose them.'}</Prose>
    </section>

    <section>
      <Alias id="1-start-with-the-problem" />
      <Alias id="1-why-it-exists" />
      <H2>{'1. What a model cannot know'}</H2>

      <Prose>{'A language model answers from its weights, and its weights were fixed when training ended. Three kinds of knowledge are missing from them: anything written after the training data was collected (the model’s knowledge cut-off), anything that was never public, such as a shop’s internal help centre, and anything that changed since, such as last month’s new return window. Asked about any of these, a model still produces fluent text. Here is the smallest experiment that shows it: GPT-2, a 124-million-parameter model from 2019, answers one of the shop’s questions with and without the help-centre text in its prompt.'}</Prose>

      <RagOpenClosed />

      <Prose>{`Without sources the model has nothing to go on, so it continues the pattern of a plausible answer and invents an amount. With sources, the amount is copied from the text in front of it. That copy is the whole idea of RAG: retrieve passages that probably contain the answer, place them in the prompt, and let the model generate conditioned on them. Retrieval adds three things. The model can use knowledge it never saw in training, including private and recent documents. The answer is grounded: each claim can be checked against a passage. And the answer can cite: the prompt numbers its sources, so the reader can open source [1] and verify. A fourth benefit comes from where the knowledge lives: documents in an index can be filtered per user before the model sees them, which weights cannot be.`}</Prose>

      <Prose>{`Retrieval changes what the model knows at answer time, not how well it reads. Over 20 of the shop’s questions with a numerical answer, GPT-2 gets ${correctOf('closed book') === 0 ? 'none' : correctOf('closed book')} right without sources, ${correctOf('retrieved')} with retrieved sources, and ${correctOf('evidence only')} when given only the passage that contains the answer. A better retriever cannot raise that last number; a better reader can. Section 7 uses this split to diagnose wrong answers.`}</Prose>

      <Prose>{'Why not put the whole help centre into every prompt? For this shop you could: its 29 pages are about 3,900 GPT-2 tokens, far below the windows of current models, and Anthropic’s guidance on contextual retrieval suggests including everything when a knowledge base is under about 200,000 tokens. Retrieval pays when the corpus is much larger than the window, when every request is paid for by its prompt length (API prices are per token, so a prompt 100 times longer costs 100 times more to read), when different users may see different documents, and when models must find one sentence among many: section 6 shows that models use the beginning and end of a long context better than the middle.'}</Prose>

      <H3>{'Where RAG comes from'}</H3>

      <Prose>{'Deeper: the history explains the names. REALM (Guu et al., 2020) pre-trained a masked language model together with a retriever over Wikipedia, then fine-tuned it for open-domain question answering. A few months later Lewis et al. named the approach retrieval-augmented generation. Their model joined a pre-trained DPR retriever, a bi-encoder scored by inner product, to a BART-large generator of 400 million parameters, and retrieved from Wikipedia split into 21 million passages of 100 words.'}</Prose>

      <RagTrainedFrozen />

      <Prose>{'The paper is often misdescribed as training everything end to end. Its section 2.4 keeps the document encoder and the index fixed and fine-tunes only the query encoder and the generator, with no label for which passage was right: the gradient of the answer’s likelihood reaches the query encoder through the retrieval probabilities. Fusion-in-Decoder (Izacard and Grave, 2021) then encoded each retrieved passage separately and let the decoder attend to all of them, which scaled to many more passages. Most systems built today train nothing jointly: an off-the-shelf embedding model retrieves, and an off-the-shelf instruction-tuned model reads. That is the system this lesson builds.'}</Prose>
    </section>

    <section>
      <Alias id="2-build-the-intuition" />
      <Alias id="2-core-intuition" />
      <H2>{'2. The pipeline from pages to a cited answer'}</H2>

      <Prose>{'A RAG system runs on two timescales. Indexing happens when documents change; answering happens for every question, inside the user’s wait. Here is the system this lesson builds, with the time each answering stage took on a laptop CPU.'}</Prose>

      <RagSystem />

      <Prose>{'Follow the upper lane first. The 29 help-centre pages are split into chunks, here one per section: 78 chunks averaging 37.5 words. Each chunk is turned into a vector of 384 numbers by an embedding model and also broken into words for a lexical index. Each chunk keeps its page id, section heading, date and whether its page can be trusted. This lane costs one embedding per chunk, once.'}</Prose>

      <Prose>{'Then the lower lane, for one question. The question is embedded with the same model; both indexes are searched; their two rankings are fused into one; a reranker rescores the top 20; chunks the user may not see, or that come from untrusted pages, are dropped; the best few are numbered and placed in a prompt; and the language model writes an answer that cites them. Every stage can be measured on its own, and section 7 shows why that matters: when an answer is wrong, the first question is which stage lost it.'}</Prose>

      <Prose>{'To measure anything, the lesson needs questions with known answers. The help centre was written for this lesson and has 29 pages and 3,038 words: returns, refunds, shipping, warranty, product pages and more, with deliberately similar pages (domestic and international returns, three similar jackets) as real help centres have. Fifty-four questions were written for it. For each of the 50 answerable ones, the evidence is the sentence that answers it, copied exactly from the page; four questions need two sentences, and four have no answer in the help centre. A chunk is '}<strong>{'relevant'}</strong>{' to a question when it contains a whole evidence sentence. Defining relevance by sentence rather than by chunk is what lets the same labels score any chunking. The '}<a href={CODE + 'data-provenance.md'} download>{'data notes'}</a>{' say how the set was built and what it cannot show.'}</Prose>

      <Program file="rag_common.py" />

      <Prose>{'This shared module holds everything the programmes reuse. Its chunkers return character spans, so '}<C>{'covers'}</C>{' can test whether a chunk contains an evidence sentence by position. The metrics and prompt assembly at its end are explained where they are used.'}</Prose>
    </section>

    <section>
      <Alias id="3-make-the-idea-precise" />
      <H2>{'3. Chunking: the unit of retrieval'}</H2>

      <Prose>{'Retrieval returns chunks, and the prompt holds chunks, so the chunk is the unit everything else works with. Two forces pull in opposite directions. A small chunk is specific, and many fit in a prompt, but a sentence that crosses its boundary is cut in half and neither half answers the question. A large chunk keeps sentences whole but carries text unrelated to the question, which costs prompt space and blurs its embedding. A third limit is hard: all-MiniLM-L6-v2 reads at most 256 word pieces and silently ignores the rest, and the longest page here is 265 word pieces, so a whole-page chunk of it is never fully read.'}</Prose>

      <Prose>{'The simplest chunker cuts each page into windows of a fixed number of words; an '}<strong>{'overlap'}</strong>{' repeats the last few words of one window at the start of the next, so a sentence near a boundary has a second chance to land whole. The lab asks: for a given window size and overlap, does the evidence sentence land whole in one chunk, and how often is it retrieved across the whole question set? The first drawing shows one page as a strip of word positions with its windows stacked in rows; the white bar above the strip marks the evidence sentence. The size and overlap sliders and the question menu sit under it, and under them a chart of recall for every window size at the chosen overlap.'}</Prose>

      <RagChunkLab />

      <Prose>{'The lab opens at 40-word windows without overlap on the US return-window question. Its 17-word evidence sentence straddles the boundary between chunks 2 and 3, so no chunk holds it whole and no retrieved chunk can carry it. Raise the overlap to 20 words and chunk 4 starts early enough to hold it. Now choose “size M chest”: its evidence is one 42-word sentence, longer than the window, and no overlap helps until the window is at least 50 words. Across the help centre, windows of 20 words without overlap split 42 of the 54 evidence groups and dense recall@5 is 0.20; at 60 words with 20 overlap nothing is split and recall@5 is 0.96. Now watch the dashed line. Recall@5 keeps rising with window size, because five long windows simply contain more text. Recall within a fixed budget of 200 words, the text a prompt can afford, rises and then falls: at 200 words a window is a whole page and only one or two fit.'}</Prose>

      <Prose>{'Fixed windows ignore the text’s structure. Packing whole sentences, or cutting at section headings, never splits a sentence at all. The table compares these strategies, each with and without the page title written in front of every chunk, a small form of what Anthropic calls contextual retrieval.'}</Prose>

      <RagStrategyTable />

      <Prose>{'Title-prefixed sections and 30-word sentence packs reach 0.97 within 200 words, while whole pages reach 0.87 within the same budget even though their recall@5, 0.99, looks almost perfect. The title prefix adds 0.02 for the dense retriever: a section headed “Cost” says nothing about exchanges until the page title “Exchanging for another size or colour” is written in front of it. Anthropic reported larger gains with a model-written sentence of context per chunk: 35% fewer retrieval failures in the top 20 from context in the embeddings alone. The rest of this lesson uses one title-prefixed chunk per section.'}</Prose>

      <Program file="chunking.py" />
      <Output file="chunking.py.stdout.txt" />

      <Prose>{'Two cautions belong to every chunking experiment. First, these settings were chosen by looking at the same 50 questions they are scored on, which flatters the winner; a separate set of held-out questions gives an honest final number. Second, 50 questions are few: one question more or less moves recall by 0.02, so differences of a few hundredths are noise. Section 5 puts an interval on that.'}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <H2>{'4. Finding the chunks: words and meanings'}</H2>

      <Prose>{'Retrieval turns one question and 78 chunks into a ranking. Two families of scores do this in different ways, and the difference is easiest to see on two questions.'}</Prose>

      <RagScores />

      <Prose>{'The first family counts shared words. '}<strong>{'BM25'}</strong>{' gives a chunk credit for each question word it contains, more for words that are rare across the corpus and with diminishing returns for repeats, and normalises for chunk length. For a question q and a chunk d, the score adds one term per question word t:'}</Prose>

      <MathBlock label="BM25 score">{'S(q,d)=\\sum_{t\\in q} w_t\\, s_{t,d}.'}</MathBlock>

      <Prose>{'The weight '}<InlineMath>{'w_t'}</InlineMath>{' is the word’s inverse document frequency (IDF): with N chunks, of which '}<InlineMath>{'n_t'}</InlineMath>{' contain t,'}</Prose>

      <MathBlock label="Inverse document frequency">{'w_t=\\ln(1+r_t),'}</MathBlock>
      <MathBlock label="Ratio inside the IDF">{'r_t=\\frac{N-n_t+0.5}{n_t+0.5}.'}</MathBlock>

      <Prose>{'The second factor counts the word with diminishing returns. With f the number of times t occurs in d, '}<InlineMath>{'\\ell_d'}</InlineMath>{' the chunk’s length in words and '}<InlineMath>{'\\bar\\ell'}</InlineMath>{' the average length,'}</Prose>

      <MathBlock label="Saturated term count">{'s_{t,d}=\\frac{f\\,(k_1+1)}{f+k_1 L_d},'}</MathBlock>
      <MathBlock label="Length normalisation">{'L_d=1-b+b\\,\\frac{\\ell_d}{\\bar\\ell}.'}</MathBlock>

      <Prose>{'With '}<InlineMath>{'k_1=1.5'}</InlineMath>{' a word repeated many times earns at most 2.5 times its IDF, and '}<InlineMath>{'b=0.75'}</InlineMath>{' sets how strongly long chunks are discounted. “DR-115” appears in 3 of 78 chunks and gets a large IDF, which is why BM25 finds that product at rank 1. “Japan” appears only in the shipping page, not in the sentence that answers the exchange question, so BM25 cannot connect it to “outside the United States”.'}</Prose>

      <Prose>{'The second family compares meanings. An '}<strong>{'embedding model'}</strong>{' maps a text to a vector so that texts with similar meaning get nearby vectors; the score is the cosine of the angle between the question’s vector q and the chunk’s vector d,'}</Prose>

      <MathBlock label="Cosine similarity">{'\\cos(q,d)=\\frac{q\\cdot d}{\\lVert q\\rVert\\,\\lVert d\\rVert},'}</MathBlock>

      <Prose>{'which is simply the dot product '}<InlineMath>{'q\\cdot d'}</InlineMath>{' when both vectors have length 1. Ranking chunks by this score is the nearest-neighbour search of '}<a href={lesson('k-nearest-neighbors-knn', 'classical-machine-learning')}>{'k-NN'}</a>{', in 384 dimensions. Whether vectors are normalised, and how token vectors are pooled into one, differ between models and must be read from each model’s files rather than assumed. all-MiniLM-L6-v2 averages its token vectors (mean pooling) and the lesson asks for unit-length vectors with '}<C>{'normalize_embeddings=True'}</C>{'; DPR, the retriever in Lewis et al.’s RAG model, takes the first token’s vector and scores with an unnormalised inner product. In sentence-transformers, a model’s '}<C>{'1_Pooling/config.json'}</C>{' records its pooling and '}<C>{'model.similarity_fn_name'}</C>{' the score it was trained for.'}</Prose>

      <Prose>{'Dense search is the retriever that puts “Japan” and “outside the United States” close together. It also has a blind spot: a code like DR-115 is split into word pieces the model has seen in many contexts, so it carries little weight in the vector, and the Drift page’s layering advice, which mentions rain and waterproof shells, edges out the specification sentence that answers the question.'}</Prose>

      <H3>{'Two retrievers in one ranking, then a second opinion'}</H3>

      <Prose>{'Because the two families fail on different questions, systems often run both and fuse the rankings. BM25 scores are unbounded and cosines lie between −1 and 1, so adding them raw lets one dominate. '}<strong>{'Reciprocal rank fusion'}</strong>{' (Cormack, Clarke and Büttcher, 2009) ignores the scores and adds up reciprocal ranks. With '}<InlineMath>{'p_r'}</InlineMath>{' the rank of chunk d in ranking r,'}</Prose>

      <MathBlock label="Reciprocal rank fusion">{'F(d)=\\sum_{r}\\frac{1}{k+p_r},'}</MathBlock>

      <Prose>{'with k = 60. A chunk ranked first by one retriever and tenth by the other scores 1/61 + 1/70. The constant k = 60 was fixed in the authors’ pilot experiment, which found the choice “not critical”; it stops a single first place from outweighing broad agreement. Weighted sums of normalised scores, learned weights and sparse learned models are the subject of '}<a href={lesson('hybrid-search-dense-sparse-reranking')}>{'Hybrid Search'}</a>{'.'}</Prose>

      <RagEncoders />

      <Prose>{'Both retrievers so far are '}<strong>{'bi-encoders'}</strong>{' in the sense of the drawing: question and chunk are represented separately, so chunk representations are computed once. A '}<strong>{'cross-encoder'}</strong>{' reads the question and a chunk together, with '}<a href={lesson('self-attention-multi-head-attention')}>{'attention'}</a>{' running across both, and outputs one relevance score. It judges better and costs one model run per pair, so it is used to rerank a shortlist: here, the 20 chunks that fusion ranks highest, at '}{`${Math.round(RAG_DATA.timing['rerank 20'])} ms`}{' on a laptop CPU, about '}{`${(Math.round(RAG_DATA.timing['rerank 20'] / (RAG_DATA.timing['dense search'] + RAG_DATA.timing['BM25 search']) / 100) * 100).toLocaleString('en-US')}`}{' times the cost of both searches together. The reranker is ms-marco-MiniLM-L-6-v2, a six-layer model trained on Bing queries from the MS MARCO passage-ranking set. Late-interaction models such as ColBERT keep one vector per token and sit between the two; '}<a href={lesson('hybrid-search-dense-sparse-reranking')}>{'Hybrid Search'}</a>{' covers them.'}</Prose>

      <Prose>{'At 78 chunks, exact search (one dot product per chunk) takes '}{`${RAG_DATA.timing['dense search']} ms`}{'. At millions of chunks, systems use approximate nearest-neighbour indexes such as HNSW graphs or inverted-file indexes, which visit a small part of the vectors and trade a little recall for speed. The vectors alone take n × d × 4 bytes in float32, 1.5 kB per chunk here, and a graph index adds its links on top; '}<a href={lesson('embedding-models-vector-databases')}>{'Embedding Models & Vector Databases'}</a>{' builds these indexes and measures what they cost.'}</Prose>

      <H3>{'The same steps with libraries'}</H3>

      <Prose>{'The scratch retrievers have ordinary library counterparts. The bridge runs them on the same chunks and questions and compares the rankings.'}</Prose>

      <Program file="library_bridge.py" />
      <Output file="library_bridge.py.stdout.txt" />

      <Prose>{'Dense search agrees exactly: '}<C>{'util.semantic_search'}</C>{' and a FAISS '}<C>{'IndexFlatIP'}</C>{' return the same top five as the NumPy product for all 50 questions. BM25 does not. '}<C>{'rank_bm25'}</C>{' uses the Robertson–Spärck Jones form of IDF, '}<InlineMath>{'\\ln\\frac{N-n_t+0.5}{n_t+0.5}'}</InlineMath>{', which is negative for a word in more than half the chunks, and replaces negative values with a quarter of the average IDF. So “the”, in 64 of 78 chunks, weighs 0.857 there and 0.203 in the Lucene form used here, and only 25 of 50 questions get the same top-five set. “BM25” names a family; check which variant a library implements before comparing numbers across tools. The cross-encoder’s '}<C>{'rank'}</C>{' call shows the reranker is not infallible either: for the size-swap question it puts the sizing advice above the exchange-cost section that answers it.'}</Prose>
    </section>

    <section>
      <Alias id="6-visualizing-the-pipeline" />
      <H2>{'5. Measuring retrieval'}</H2>

      <Prose>{'Every comparison so far needed a number for “how well did retrieval do”. Three metrics are standard, and each answers a different question. Here is one ranking to compute them on: the dense retriever’s answer to a two-part question.'}</Prose>

      <RagMetricExample />

      <Prose>{'For a question with G evidence groups (sentences it needs, with alternatives in one group), '}<strong>{'recall@k'}</strong>{' is the share of groups found among the top k chunks: did the evidence reach the prompt? Here sentence A is at rank 1 and sentence B at rank 11, so recall@5 is 1/2. The '}<strong>{'reciprocal rank'}</strong>{' is 1 divided by the rank of the first relevant chunk, and its mean over questions is the '}<strong>{'MRR'}</strong>{': how soon does something useful appear? Here it is 1/1. '}<strong>{'nDCG@k'}</strong>{' rewards finding all the evidence and finding it early:'}</Prose>

      <MathBlock label="Discounted cumulative gain">{'D_k=\\sum_{r=1}^{k} g_r\\,c_r,'}</MathBlock>
      <MathBlock label="Discount at rank r">{'c_r=\\frac{1}{\\log_2(r+1)},'}</MathBlock>
      <MathBlock label="Normalised discounted cumulative gain">{'\\text{nDCG@}k=\\frac{D_k}{D_k^{*}}.'}</MathBlock>

      <Prose>{'The gain '}<InlineMath>{'g_r'}</InlineMath>{' is 1 when the chunk at rank r contains an evidence group not already found higher up, and 0 otherwise, so a second chunk with the same sentence earns nothing, and the discount '}<InlineMath>{'c_r'}</InlineMath>{' shrinks the credit for lower ranks. '}<InlineMath>{'D_k'}</InlineMath>{' is the discounted cumulative gain (DCG) of the top k, and '}<InlineMath>{'D_k^{*}'}</InlineMath>{' is the best possible DCG, with all G groups at the top. For the example, the DCG of the top 10 is 1/log₂2 = 1, the best possible is 1 + 1/log₂3 = 1.631, so nDCG@10 = 0.613. Järvelin and Kekäläinen introduced the discounted gain in 2002; the version here uses binary gains, and graded relevance (2 for a perfect passage, 1 for a partial one) fits the same formula.'}</Prose>

      <Prose>{'The lab asks: how do the four retrievers differ, and which metric shows it? Each dot is one of the 54 evidence groups (a needed sentence, or a set of alternative sentences of which any one will do: 57 sentences in all), stacked at the rank of the first chunk that holds it; filled dots are inside the cut-off k. The retriever buttons and the k slider sit under the drawing, and the readout averages each metric over the 50 questions.'}</Prose>

      <RagRankLab />

      <Prose>{'Start with BM25 at k = 5: most dots sit at rank 1, but a tail reaches 33 and beyond, and recall@5 is 0.870. Switch to dense: the tail shrinks and recall@5 is 0.970. Fusion, at 0.940, falls between them, because on this set BM25 is the weaker partner and drags some of dense’s first places down. Reranking moves the most dots to rank 1: recall@1 rises from 0.78 for dense to 0.87 and MRR from 0.889 to 0.942. Slide k to 1 and to 10 for each retriever: which retriever is “best” depends on how many chunks the prompt can hold.'}</Prose>

      <Program file="retrieve_eval.py" />
      <Output file="retrieve_eval.py.stdout.txt" />

      <Prose>{'The intervals are percentile bootstraps: resample the 50 questions with replacement 2,000 times and take the middle 95% of the metric. Dense recall@5 of 0.97 has an interval from 0.92 to 1.00, and BM25’s from 0.78 to 0.95, so the two overlap. Overlapping intervals do not prove two retrievers equal, and a paired comparison (resampling the per-question differences) is the sharper test, but with 50 questions a difference of a few hundredths should not be trusted without one. Two misses deserve a look. “My jacket arrived with a torn sleeve” finds its evidence at rank 18 with dense retrieval: “torn sleeve” is far from “arrives damaged” in this small model’s space, and sections about jackets score higher. And the second half of the two-part shop question is at rank 11, because one question vector cannot point at two topics at once.'}</Prose>

      <Prose>{'The end of the output asks whether retrieval can tell when the help centre has no answer. Unanswerable questions score lower on average, but “Can I bring my dog into your stores?” reaches 0.421 because it shares “stores” with the store pages, above the weakest answerable question at 0.364. A similarity threshold cannot separate them, so refusing to answer is better left to the generator with an instruction to say it does not know, and tested with unanswerable questions in the labelled set.'}</Prose>
    </section>

    <section>
      <Alias id="5-production-patterns" />
      <H2>{'6. Assembling the prompt'}</H2>

      <Prose>{'Retrieval hands over a ranked list; the prompt is where it becomes the model’s input. A good prompt states the task, numbers each source and says where it comes from, and puts the question last. Here is the one built for the points question from section 5’s example set, with its parts measured in GPT-2 tokens.'}</Prose>

      <Program file="assemble_prompt.py" />
      <Output file="assemble_prompt.py.stdout.txt" />

      <Prose>{'Each source line starts with its number, page title and section heading, so the model has something to cite and the reader has something to check. The instruction asks for the source number after the answer and for “do not know” when the sources do not contain it. The worked example shows the format once; for an instruction-tuned model the instruction alone often suffices, but a base model like GPT-2 copies formats far more reliably than it follows instructions. Now the budget.'}</Prose>

      <RagContextBar />

      <Prose>{'The three-source prompt uses a third of GPT-2’s window. Asking for 20 sources would need 1,332 tokens. The '}<C>{'fit'}</C>{' function adds whole sources in rank order while the prompt plus a 48-token reserve for the answer fits, which keeps 13 and drops 7 from the bottom of the ranking. Truncating the finished text instead would remove the end of the prompt, which is where the question sits, and the model would answer nothing in particular. Count tokens with the generator’s own tokenizer: the same text is a different number of tokens for every model.'}</Prose>

      <H3>{'Where in the prompt the evidence sits'}</H3>

      <Prose>{'Order matters too. Liu et al. (“Lost in the Middle”, TACL 2024) gave a model 10, 20 or 30 documents, exactly one of which answered the question, the rest being retrieved distractors, and moved the answering document through every position. Accuracy was highest with the answer at the beginning or end of the context and lowest in the middle; with 20 and 30 documents, GPT-3.5-Turbo’s worst position scored below its closed-book accuracy of 56.1%, as if the documents had hurt. In an open-domain test, more retrieved documents raised retriever recall steadily but barely raised answer accuracy: 50 documents instead of 20 improved GPT-3.5-Turbo by about 1.5 points. The same test on GPT-2 with five sources:'}</Prose>

      <RagPositionPlot />

      <Prose>{`GPT-2's count rises from ${A.byPosition[0]} of ${nAns} with the evidence first to ${A.byPosition[3]} with it fourth and ${A.byPosition[4]} fifth. Twenty questions make this noisy, and a 124-million-parameter model is not a 30-billion-parameter one: Liu et al. cite earlier work finding that language models without instruction tuning lean on the most recent text, while in their own experiments MPT-30B showed the U shape both before and after instruction tuning. The practical rules hold for any model: put the best sources first, keep the list short enough that the evidence does not sink into the middle, and measure your own model, because position effects differ between models.`}</Prose>
    </section>

    <section>
      <H2>{'7. Generating and checking the answer'}</H2>

      <Prose>{`Now the whole pipeline runs. For the 20 questions whose answer is a value, so that correctness can be checked by matching the value, GPT-2 answers three times: with no sources, with the top three sources from hybrid retrieval and reranking, and with only the section that holds the evidence.`}</Prose>

      <Program file="generate_eval.py" />
      <Output file="generate_eval.py.stdout.txt" />

      <Prose>{'One wrong answer can have three causes, and the fix differs for each. Check them in pipeline order.'}</Prose>

      <RagTriage />

      <Prose>{`Retrieval found the evidence for all ${nAns} questions, so none of the wrong answers is a retrieval failure. Of the ${tri['reader failure'] + tri.distracted} wrong answers, ${tri.distracted} would have been right from the evidence alone, and ${tri['reader failure']} are wrong even then: GPT-2 cannot reliably read a value out of a sentence and copy it. The sample answers show how. For the Hawaii question it answers “Within 24 hours. [1]”, the answer of the worked example in its prompt, copied word for word. For the cancellation question it copies the right sentence and changes 60 minutes to 30. Here the reader is the bottleneck, and no amount of work on chunking or retrieval would help; with a strong retriever and a strong model, the counts would look different, and the same three checks would say where to work next. The diagnosis costs one extra generation per wrong answer, with the evidence alone.`}</Prose>

      <H3>{'Groundedness and citations'}</H3>

      <Prose>{'Correctness needs a known answer. Two further checks need only the answer and its sources, so they can run on live traffic. An answer is '}<strong>{'faithful'}</strong>{', or grounded, when every claim in it can be inferred from the sources. Ragas (Es et al.) measures this by having a language model split the answer into statements and judge each against the context; faithfulness is the share of statements judged supported. The '}<C>{'grounded'}</C>{' function in '}<C>{'generate_eval.py'}</C>{' is the smallest version that works for value answers: every number in the answer must appear in the sources. Its counts in the output above show the limit of such a check. An answer can be grounded and still wrong, when it copies a number that is in the sources but belongs to another sentence, and it says nothing about answers without numbers. '}<a href="/learn/topic/text-summarization-extractive-abstractive#9-check-every-claim-against-the-source">{'Text Summarization, section 9'}</a>{', checks a summary claim by claim against its source.'}</Prose>

      <Prose>{'A '}<strong>{'citation'}</strong>{' is accurate when the cited source supports the sentence that cites it. ALCE (Gao et al., EMNLP 2023) scores citation recall, the share of statements whose citations together support them, and citation precision, the share of citations that support their statement, using a large entailment model (TRUE, built on T5-11B) as judge. GPT-2 does not produce citations reliably, so the checker below is tested on nine cited sentences written for the purpose, each with a person’s judgement.'}</Prose>

      <Program file="citation_check.py" />
      <Output file="citation_check.py.stdout.txt" />

      <Prose>{'The simple checker agrees with the person on 8 of 9 citations. The one disagreement is the instructive case: “Shipping to Australia costs $24” citing the backpack page passes, because that page mentions $24, for a rain cover. A number match cannot tell what the number refers to, which is why serious evaluation uses an entailment model or a language-model judge, and checks a sample of those judgements by hand. The 60-day sentence shows the opposite gap: its citation is accurate, because the 2025 page does say 60 days, and the answer is still wrong, because that page is out of date. Citation accuracy, groundedness and correctness are three different properties, and a system needs all three.'}</Prose>
    </section>

    <section>
      <Alias id="9-failure-modes" />
      <H2>{'8. How RAG systems fail'}</H2>

      <Prose>{'Each stage has its own failures, and each failure has a signature you can measure. The table collects them, with where this lesson measured each one.'}</Prose>

      <div className="rag-failures">
        <Table label="Failure modes of RAG systems" headers={['Failure', 'What you see', 'How to measure it', 'What helps']} rows={FAILURES} />
      </div>

      <Prose>{'When a user reports a wrong answer, triage in pipeline order. Was the evidence retrieved at all, and at what rank? If not, the fault is in chunking, retrieval or the index’s freshness. If it was retrieved, did it reach the prompt, near the top and not truncated? If it did, does the model answer correctly from the evidence alone? If not, the reader is the problem, and better retrieval cannot help. Keep the failing question in the labelled set afterwards, so the fix is measured and stays fixed.'}</Prose>
    </section>

    <section>
      <H2>{'9. Retrieved text is untrusted input'}</H2>

      <Prose>{'Everything retrieved goes into the prompt, and the model sees no hard boundary between the system’s instructions and a page’s text. Greshake et al. (2023) called the attack this enables '}<strong>{'indirect prompt injection'}</strong>{': an attacker plants instructions in content the system is likely to retrieve, and the model may follow them. The shop’s help centre includes a page of customer tips, and one customer post is such a plant.'}</Prose>

      <RagInjection />

      <Program file="injection_demo.py" />
      <Output file="injection_demo.py.stdout.txt" />

      <Prose>{'The planted post is retrieved second for “Is shipping free?” because it really does talk about free shipping, so the planted instruction sits in the prompt next to the real policy. Whether a model obeys it is a separate question, and GPT-2 cannot answer it: the control run, with the planted sentences cut from the post, gets exactly the same answer, “Yes, we do offer free shipping on all orders.” The wrong answer does not come from the instruction; GPT-2 is probably guessing from the word “free”, which the real return-shipping policy also uses, and GPT-2 never repeats the code FREESHIP100 or asks for a card number. Attacks of this kind have been shown to work on capable instruction-following models (Greshake et al. ran them against deployed applications), and those models are trained to resist such text and still fail under attacks designed for them, so the defences belong outside the model. The first defence is the one shown: decide which pages are trusted, and which pages each user may see, and filter on that metadata before ranking, so untrusted or unauthorised chunks never reach the prompt. The second is to mark retrieved text as data in the prompt, as the source line does here; this is aimed at instruction-tuned models, and its effect cannot be measured with GPT-2. The third is detection and containment: classifiers that flag injection attempts in retrieved text, output checks, and gates on any tool the model can call. '}<a href={lesson('guardrails-input-output-filtering-safety-layers')}>{'Guardrails'}</a>{' builds and measures those layers; its signature check is the same kind of regular expression that flags the post in this output, with the same weakness against rephrased attacks.'}</Prose>
    </section>

    <section>
      <Alias id="8-scaling-properties" />
      <H2>{'10. Keeping the index fresh'}</H2>

      <Prose>{'The shop shortened its return window from 60 to 30 days in November 2026. The page was updated; the question is whether the index was. Here is the similarity of each indexed section to the return-window question in two update policies.'}</Prose>

      <RagIndexUpdate />

      <Prose>{'An index that only appends keeps both versions, and they score the same to three decimals, because the sentences differ in one number. Which one reaches the prompt first is a coin toss, and a model given both may quote either. The fix is to treat ingestion as create, update and delete by page id. Each page’s chunks are stored under its id with a hash of its text; an update compares hashes, deletes the page’s old chunks and embeds only the new ones (4 chunks here, against 78 for a rebuild); a deleted page removes its chunks. Storing the page date with each chunk also lets the prompt show it and lets retrieval prefer recent pages when two disagree.'}</Prose>

      <Program file="index_updates.py" />
      <Output file="index_updates.py.stdout.txt" />

      <Prose>{'One change forces a full rebuild: a new embedding model. Vectors from different models live in unrelated spaces, so a query embedded by the new model cannot be compared with chunks embedded by the old one. Keep the model’s name and version with the index, re-embed every chunk when it changes, and switch queries to the new index only when it is complete.'}</Prose>
    </section>

    <section>
      <Alias id="7-when-to-use-what" />
      <H2>{'11. When RAG is the right tool'}</H2>

      <Prose>{'RAG is the tool when the knowledge is large, private, changing or must be cited, and the task is to answer from it. Some situations call for something else or something more.'}</Prose>

      <Prose>{'When the knowledge is small and stable, put it in the prompt: the shop’s 4,000 tokens would fit, and nothing could be missed by retrieval. When the problem is behaviour rather than knowledge (a format, a tone, a skill such as reading tables), retrieval does not help and fine-tuning or a better model does; the GPT-2 results above are the extreme case. When answering needs several passages that one query will not retrieve together, as with the two-part questions here, a single retrieval step is not enough: the system must decompose the question or retrieve again after reading, and '}<a href={lesson('graphrag-agentic-rag')}>{'GraphRAG & Agentic RAG'}</a>{' covers both. When the user’s question depends on the conversation (“and for Canada?”), rewrite it into a standalone question before retrieving; embedding the follow-up alone retrieves nothing useful. '}<a href="/learn/topic/dialogue-systems-conversational-ai#7-answer-from-a-source-with-the-right-subject">{'Dialogue Systems, section 7'}</a>{', measures this on short conversations.'}</Prose>

      <Prose>{'Whatever you build, start the way this lesson did: write the labelled questions first, measure each stage, and change one thing at a time.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-exercises" />
      <H2>{'12. Practice'}</H2>

      <Prose>{'Each task uses a new setting or new numbers. Attempt it before opening the hint, and the hint before the solution.'}</Prose>

      <section className="rag-practice" data-lesson-exercise>
        <H3>{'1. Score a library search'}</H3>
        <Prose>{'A university library’s search returns ten results for “renew a loan online”. Three passages answer it, from the borrowing rules (B), the account guide (A) and the FAQ (F); any one of them is enough, so the question has a single evidence group. B is at rank 4, A at rank 7 and F at rank 12. A second question, “fines for a lost laptop charger”, needs two separate facts: the replacement fee (at rank 2) and the processing charge (at rank 8). Compute recall@3, recall@5, the reciprocal rank and nDCG@10 for each question, and the mean of each metric over the two.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Alternatives that answer the same need form one group: only the first of them counts. nDCG uses a gain of 1 at each rank where a new group appears; the ideal puts all groups at the top ranks.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Question 1 has one group, first found at rank 4. Recall@3 = 0, recall@5 = 1, RR = 1/4 = 0.25. DCG@10 = 1/log₂5 = 0.431; IDCG@10 = 1 (one group at rank 1); nDCG@10 = 0.431. The passages at 7 and 12 add nothing, because the group is already found. Question 2 has two groups at ranks 2 and 8. Recall@3 = 1/2, recall@5 = 1/2, RR = 1/2. DCG@10 = 1/log₂3 + 1/log₂9 = 0.631 + 0.315 = 0.946; IDCG@10 = 1 + 0.631 = 1.631; nDCG@10 = 0.580. Means: recall@3 0.25, recall@5 0.75, MRR 0.375, nDCG@10 0.505. Recall@5 says the first question is solved and the second half solved; MRR says useful text appears late in both; nDCG combines the two views.'}</Prose></details>
      </section>

      <section className="rag-practice" data-lesson-exercise>
        <H3>{'2. Will the clause survive chunking?'}</H3>
        <Prose>{'A tenancy agreement of 1,000 words is cut into windows of 150 words with an overlap of 40. The clause that answers a tenant’s question runs from word 395 to word 452 (counting from 1). How many windows does the agreement produce? Which windows contain the clause whole, and which contain only part of it? What is the smallest overlap, keeping 150-word windows, that guarantees any clause of at most 58 words lands whole in some window, wherever it starts?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Windows start every 150 − 40 = 110 words: at words 1, 111, 221, …. A clause of length L is guaranteed to fit when every L consecutive words lie inside some window.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Windows start at 1, 111, 221, 331, 441, 551, 661, 771, 881; the window starting at 881 ends at 1,000, so there are 9 windows. The window from 331 to 480 contains words 395–452 whole. The window from 221 to 370 misses it; the window from 441 to 590 holds only words 441–452, part of it. For a guarantee, consecutive windows overlap by O words, and a clause escapes every window only if it crosses a boundary while being longer than the overlap: the worst clause starts one word before the shared part begins. A clause of L words fits in some window for every start position when L ≤ O + 1, so O = 57. With overlap 40, clauses of 41 words or fewer are safe; this one survives only because of where it starts.'}</Prose></details>
      </section>

      <section className="rag-practice" data-lesson-exercise>
        <H3>{'3. Fuse two rankings by hand'}</H3>
        <Prose>{'A recipe site searches “dairy-free birthday cake” with two retrievers over five recipes P, Q, R, S, T. BM25 ranks them Q, P, T, R, S; the dense retriever ranks them R, P, S, Q, T. Fuse the rankings with reciprocal rank fusion at k = 60 and at k = 1. Which recipe comes first in each case, and why does k change the answer?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Each recipe scores 1/(k + its BM25 rank) + 1/(k + its dense rank).'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'At k = 60: P = 1/62 + 1/62 = 0.03226; Q = 1/61 + 1/64 = 0.03202; R = 1/64 + 1/61 = 0.03202; T = 1/63 + 1/65 = 0.03126; S = 1/65 + 1/63 = 0.03126. P comes first: second in both rankings beats first in one and fourth in the other. Q and R tie. At k = 1: P = 1/3 + 1/3 = 2/3; Q = 1/2 + 1/5 = 7/10; R = 1/5 + 1/2 = 7/10. Now Q and R tie for first, above P. A small k makes a single first place worth much more than a second place (1/2 against 1/3), so fusion follows whichever retriever is most confident; a large k flattens the differences between ranks and rewards agreement.'}</Prose></details>
      </section>

      <section className="rag-practice" data-lesson-exercise>
        <H3>{'4. Fit a prompt into 6,144 tokens'}</H3>
        <Prose>{'A legal assistant uses a model with a 6,144-token window. Its instructions and examples take 1,150 tokens, the question up to 90, and 700 tokens are kept for the answer. The reranker’s top ten clauses are, in order, 380, 520, 410, 1,240, 300, 455, 610, 390, 405 and 250 tokens long. How many clauses fit if they are added whole in rank order, stopping at the first that does not fit? How many if a clause that does not fit is skipped and the next ones are tried? Which policy would you choose, and what would you change if the 1,240-token clause were the one that answers most questions?'}</Prose>
        <details><summary>Hint</summary><Prose>{'The space for sources is 6,144 − 1,150 − 90 − 700 tokens.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Space for sources: 4,204 tokens. Running totals in rank order: 380, 900, 1,310, 2,550, 2,850, 3,305, 3,915; the eighth clause would make 4,305, over the limit. Stopping there keeps 7 clauses (3,915 tokens). Skipping tries the rest: the ninth (405) would make 4,320 and is skipped too, but the tenth (250) makes 4,165 and fits, so skipping keeps 8. Skipping uses the space better but places a lower-ranked clause in the prompt while dropping two better ones; stopping keeps a strict rank order. Either way, the 1,240-token clause takes 30% of the space. If it answers most questions, split it into its sections: the useful section then ranks on its own and costs a fraction of the tokens.'}</Prose></details>
      </section>

      <section className="rag-practice" data-lesson-exercise>
        <H3>{'5. Where should the team spend next month?'}</H3>
        <Prose>{'A bank’s internal assistant was evaluated on 200 labelled questions. For 34 the evidence was not in the top five; for 166 it was. Of those 166, 118 answers were correct. The 48 wrong ones were rerun with the evidence passage alone: 31 became correct and 17 stayed wrong. Classify the 82 failures by stage, and say which two changes you would try first and how you would know they worked.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Use the order of section 7: retrieval, then the effect of the other sources, then the reader.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Retrieval misses: 34. Distracted (right from the evidence alone, wrong with the other sources): 31. Reader failures: 17. Retrieval and distraction dominate. First, retrieval: inspect the 34 misses by type (paraphrase, product code, two-part question) and try the matching fix (hybrid search for codes, a reranker, smaller chunks), measuring recall@5 on all 200 questions before and after, with an interval. Second, distraction: pass fewer sources (top three after reranking instead of five) or order them best first, and rerun the 166 retrieved questions to see whether the 31 recover without losing others. A stronger generator would target only the 17 reader failures.'}</Prose></details>
      </section>

      <section className="rag-practice" data-lesson-exercise>
        <H3>{'6. Add sentence overlap to the packing chunker'}</H3>
        <Prose>{'Overlap rescued sentences cut by fixed windows. Does it help a chunker that never cuts sentences? Copy '}<C>{'rag_common.py'}</C>{' and '}<C>{'chunking.py'}</C>{'. Write '}<C>{'sentence_pack_overlap(doc, size)'}</C>{', which packs whole sentences up to '}<C>{'size'}</C>{' words like '}<C>{'sentence_pack'}</C>{' but starts each new chunk with the last sentence of the previous one. Score it and the plain '}<C>{'sentence_pack'}</C>{' at sizes 25 and 45, with the title prefix, the dense retriever and the 200-word budget. Success criteria: no evidence sentence is split; your chunk counts, mean words per chunk, recall@5 and recall within 200 words match the solution; and you can explain the result.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Collect each chunk as a list of sentence spans. When adding the next sentence would pass the size, close the chunk and start the new one with the closed chunk’s last sentence, unless that sentence alone was the whole chunk. Add both chunkers to the strategies dictionary in chunking.py.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'One version: keep '}<C>{'current'}</C>{' as a list of (start, end) spans and '}<C>{'count'}</C>{' as its words. For each sentence: if '}<C>{'current'}</C>{' is not empty and '}<C>{'count + n > size'}</C>{', append the chunk, then set '}<C>{'current = [current[-1]]'}</C>{' if '}<C>{'len(current) > 1'}</C>{' else '}<C>{'[]'}</C>{', and recount its words. A run with Python 3.12.8 and the lesson’s files gives, for plain packing at 25 words: 156 chunks of 19.5 words, recall@5 0.94, recall within 200 words 0.97; with overlap at 25: 209 chunks of 25.0 words, 0.94 and 0.97. Plain packing at 45: 90 chunks of 33.8 words, 0.96 and 0.96; with overlap at 45: 107 chunks of 35.7 words, 0.95 and 0.95. No evidence sentence is split in any of the four. The overlap adds a third more chunks and helps nowhere; at 45 words it costs 0.01 on both measures. Packing already keeps every sentence whole, so a repeated sentence protects nothing; it only makes neighbouring chunks near-copies, which compete for the five slots and spend the 200-word budget on text already included. Overlap repairs fixed windows that cut sentences; it is not an improvement in general.'}</Prose></details>
      </section>

      <section className="rag-practice" data-lesson-exercise>
        <H3>{'7. Review a design for a clinic’s patient assistant'}</H3>
        <Prose>{'A clinic plans an assistant that answers patients from 3,000 pages of leaflets, appointment rules and a public forum where patients share experiences. The draft design embeds everything into one index, retrieves the top 10 chunks of 800 words each for a model with a 4,096-token window, and rebuilds the index every six months. List the problems you would raise, in order of risk, and a fix for each.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Go through the stages of section 2 and the failure table of section 8: trust, freshness, budget, chunking, measurement.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'1. The forum is untrusted text in the same index as clinical leaflets: planted or simply wrong advice can reach answers. Index it separately, or not at all, and filter on a trust field before ranking. 2. Ten chunks of 800 words are about 10,000 tokens, far beyond a 4,096-token window: the prompt will be truncated, likely losing the question. Use smaller chunks (sections), fewer of them, and a token budget. 3. Rebuilding every six months serves out-of-date appointment rules for months: upsert and delete by page id when pages change, and show page dates. 4. 800-word chunks exceed many embedding models’ input limits and are silently truncated: check the model’s maximum length. 5. There is no evaluation: write labelled questions with evidence sentences, including unanswerable ones, measure recall@k and answer correctness per stage, and have clinicians review a sample of answers and citations before launch.'}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{'Further learning'}</H2>
      <ul>
        <li><a href="https://web.stanford.edu/~jurafsky/slp3/11.pdf">{'Jurafsky and Martin, Speech and Language Processing, chapter 11: Information Retrieval and RAG'}</a>{' (draft of August 2026, free PDF). A textbook treatment of tf-idf and BM25, dense retrieval with bi-encoders and ColBERT, retrieval evaluation and the basic RAG prompt. Read alongside sections 4 and 5.'}</li>
        <li><a href="https://arxiv.org/abs/2307.03172">{'Liu et al., Lost in the Middle: How Language Models Use Long Contexts'}</a>{' (TACL 2024). The controlled position experiments behind section 6, with the closed-book and oracle baselines that make the curves interpretable. Accessible after section 6.'}</li>
        <li><a href="https://www.anthropic.com/news/contextual-retrieval">{'Anthropic, Introducing Contextual Retrieval'}</a>{' (September 2024). A practical write-up of adding model-written context to each chunk, combining it with BM25 and reranking, and measuring failure rates at the top 20. A good next step after section 3.'}</li>
        <li><a href="https://arxiv.org/abs/2309.15217">{'Es et al., Ragas: Automated Evaluation of Retrieval Augmented Generation'}</a>{'. How faithfulness, answer relevance and context relevance are computed with a language model as judge. Read after section 7; the judge’s own errors are worth keeping in mind.'}</li>
        <li><a href="https://arxiv.org/abs/2005.11401">{'Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks'}</a>{' (NeurIPS 2020). The paper that named the approach; section 2 describes the model drawn in section 1 of this lesson.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{'Technical references'}</H2>
      <Prose>{'Pages were read on 10 December 2026 unless a version is named.'}</Prose>
      <ul>
        <li>{'Lewis et al., '}<a href="https://arxiv.org/abs/2005.11401">{'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks'}</a>{', NeurIPS 2020: DPR bi-encoder retriever with maximum inner-product search, BART-large generator (400M parameters), Wikipedia December 2018 split into 21M 100-word passages; section 2.4 keeps the document encoder and index fixed and fine-tunes the query encoder and generator (section 1).'}</li>
        <li>{'Guu et al., '}<a href="https://arxiv.org/abs/2002.08909">{'REALM: Retrieval-Augmented Language Model Pre-Training'}</a>{', ICML 2020; Izacard and Grave, '}<a href="https://arxiv.org/abs/2007.01282">{'Leveraging Passage Retrieval with Generative Models for Open Domain Question Answering'}</a>{' (Fusion-in-Decoder), EACL 2021 (section 1).'}</li>
        <li>{'Jurafsky and Martin, '}<a href="https://web.stanford.edu/~jurafsky/slp3/">{'Speech and Language Processing'}</a>{', 3rd edition draft of 19 August 2026, chapter 11: the basic RAG algorithm and prompt, bi-encoders against full interaction, ColBERT, and the remark that basic RAG involves no training (sections 1 and 4).'}</li>
        <li>{'Robertson and Zaragoza, '}<a href="https://doi.org/10.1561/1500000019">{'The Probabilistic Relevance Framework: BM25 and Beyond'}</a>{', Foundations and Trends in Information Retrieval 3(4), 2009 (section 4). rank_bm25 0.2.2 was run for the IDF comparison.'}</li>
        <li>{'Cormack, Clarke and Büttcher, '}<a href="https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf">{'Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods'}</a>{', SIGIR 2009: the RRF formula with k = 60, chosen in a pilot where the choice was “not critical” (section 4).'}</li>
        <li>{'Järvelin and Kekäläinen, '}<a href="https://doi.org/10.1145/582415.582418">{'Cumulated gain-based evaluation of IR techniques'}</a>{', ACM TOIS 20(4), 2002 (section 5).'}</li>
        <li><a href="https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2">{'sentence-transformers/all-MiniLM-L6-v2'}</a>{' model card and local files (revision 1110a243): 384 dimensions, mean pooling, input truncated at 256 word pieces, Apache-2.0 (sections 3 and 4).'}</li>
        <li><a href="https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2">{'cross-encoder/ms-marco-MiniLM-L6-v2'}</a>{' model card (the cached copy is named ms-marco-MiniLM-L-6-v2): trained on MS MARCO passage ranking, Apache-2.0; '}<a href="https://sbert.net/docs/package_reference/cross_encoder/cross_encoder.html">{'CrossEncoder documentation'}</a>{' for '}<C>{'predict'}</C>{' and '}<C>{'rank'}</C>{' (section 4).'}</li>
        <li><a href="https://huggingface.co/openai-community/gpt2">{'GPT-2 model card'}</a>{': 124M parameters, 1,024-token inputs, MIT licence, and the warning that the model does not distinguish fact from fiction (sections 1, 6 and 7).'}</li>
        <li>{'Liu et al., '}<a href="https://arxiv.org/abs/2307.03172">{'Lost in the Middle'}</a>{', TACL 2024 (arXiv v3): U-shaped accuracy by position, GPT-3.5-Turbo closed-book 56.1% exceeded by its worst position at 20 and 30 documents, reader accuracy saturating before retriever recall (section 6).'}</li>
        <li>{'Es et al., '}<a href="https://arxiv.org/abs/2309.15217">{'Ragas'}</a>{' (arXiv v2): faithfulness as the share of answer statements supported by the context (section 7).'}</li>
        <li>{'Gao et al., '}<a href="https://arxiv.org/abs/2305.14627">{'Enabling Large Language Models to Generate Text with Citations'}</a>{' (ALCE), EMNLP 2023: citation recall and precision judged by the NLI model TRUE (section 7).'}</li>
        <li>{'Greshake et al., '}<a href="https://arxiv.org/abs/2302.12173">{'Not what you’ve signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection'}</a>{', 2023 (section 9).'}</li>
        <li><a href="https://www.anthropic.com/news/contextual-retrieval">{'Anthropic, Introducing Contextual Retrieval'}</a>{', 19 September 2024: context-prefixed chunks, failure rate (1 − recall@20) reduced 35% by contextual embeddings, and the suggestion to include a knowledge base under about 200,000 tokens in the prompt (sections 1 and 3).'}</li>
      </ul>
      <Prose>{'Runnable files: '}<a href={CODE + 'README.md'} download>{'README.md'}</a>{' explains how to run them and '}<a href={CODE + 'data-provenance.md'} download>{'data-provenance.md'}</a>{' describes the help centre and the questions. The pages are in '}<C>{'help_centre.json'}</C>{' and the labelled questions in '}<C>{'questions.json'}</C>{'. Each '}<C>{'.stdout.txt'}</C>{' file is the saved output of a run with Python 3.12.8 on a laptop CPU.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{'Ready to continue'}</H2>
      <Prose>{'In brief: RAG gives a model knowledge it was never trained on by retrieving passages and placing them in the prompt; it changes what the model knows, not how well it reads. Chunks are the unit of retrieval, and their size trades split evidence against prompt space. Lexical and dense retrieval fail on different questions; fusion and reranking combine them. Recall@k, MRR and nDCG on labelled questions say whether the evidence arrives and how early. The prompt must fit its window with whole sources and the question last. Wrong answers are diagnosed stage by stage, and groundedness, citation accuracy and correctness are separate checks. Retrieved text is untrusted, and the index must follow every page update.'}</Prose>
      <Prose>{'You are ready to move on if you can, without the page: draw the indexing and answering lanes and say what each stage costs; predict whether a sentence survives a given chunk size and overlap; compute recall@k, MRR and nDCG for a ranking; fit sources into a token budget; classify a wrong answer as a retrieval, distraction or reader failure; and explain how planted text and stale pages reach the prompt and how to stop them.'}</Prose>
      <Prose>{'The step after retrieval has a lesson of its own. '}<a href="/learn/topic/question-answering-reading-comprehension#7-when-nobody-hands-you-the-passage">{'Question Answering & Reading Comprehension'}</a>{' trains a small reader that points at the answer in a passage, and tests when it should stay silent.'}</Prose>
      <Prose>{'Next, '}<a href={lesson('embedding-models-vector-databases')}>{'Embedding Models & Vector Databases'}</a>{' opens the retriever this lesson used as a component: how embedding models are trained, how to choose one, and how vector indexes search millions of chunks quickly.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Retrieval-Augmented Generation (RAG)',
  slug: 'retrieval-augmented-generation-rag',
  readTime: '~70 min read + 70 min practice',
  content: RagLesson,
};
