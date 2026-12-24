import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { EvAnatomy, EvEncoders, EvMetrics, EvPq, EvRecallLatency, EvScaling, EvShards } from '../../components/lesson-labs/EmbeddingVectorDbDrawings.jsx';
import { EvFilterLab, EvHnswLab, EvIvfLab, EvMemoryLab, EvTemperatureLab, EvTruncationLab } from '../../components/lesson-labs/EmbeddingVectorDbLabs.jsx';
import { Table } from '../../components/lesson-labs/EmbeddingVectorDbShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/embedding-vector-db.css';

const CODE = '/learn-code/embedding-models/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="ev-math" role="group" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, module = 'large-language-models') => `/learn/path/full-curriculum/${id}?module=${module}`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;
// Inline code: no break inside a name; break points only after . _ : / (and keep short names whole).
const C = ({ children }) => {
  const text = String(children);
  const parts = text.split(/(?<=[._:/])/);
  return <code className={text.length <= 12 ? 'ev-nowrap' : 'ev-code'}>{parts.map((part, i) => <span key={i}>{part}{i < parts.length - 1 && <wbr />}</span>)}</code>;
};

const MTEB_ROWS = [
  ['MTEB (2022)', '8 task types, 58 datasets, 112 languages', 'The first common protocol; its English average is the “MTEB score” older model cards quote.'],
  ['MMTEB (2025)', 'over 500 tasks, 250+ languages', 'Adds languages, domains and a smaller English set that keeps the ranking of the full one.'],
  ['MTEB(eng, v2)', 'the current English benchmark in the mteb package', 'Scores are not comparable with the older English average: the task list changed.'],
  ['RTEB (beta, 2025)', 'retrieval only, open and private datasets, nDCG@10', 'Private sets cannot leak into training data; a large gap between a model’s open and private scores is a warning.'],
];

const FAILURES = [
  ['Query and corpus embedded by different models or versions', 'Scores look normal, results are unrelated', 'Store the model name and revision with every vector; re-embed everything when it changes.'],
  ['Vectors not normalised before an inner-product index', 'Long texts or one source dominate results', 'Normalise at write and query time, or use a cosine metric.'],
  ['Documents edited, vectors not refreshed', 'The retrieved chunk no longer says what its vector says', 'Hash each chunk’s text; re-embed changed chunks only.'],
  ['Deletes that only mark', 'Removed documents still cost memory and search time; filters grow slow', 'Compact or rebuild once the deleted share passes a threshold.'],
  ['Index recall never measured', 'Some right answers are never retrieved, silently', 'Keep a query set; compare the index with exact search after every rebuild.'],
  ['Selective filters', 'Too few results, or slow queries', 'Let the planner switch to exact search over the eligible set; index the filtered field.'],
  ['Domain far from the training data', 'Good benchmark scores, poor results on your own queries', 'Measure on your own labelled pairs; fine-tune on in-domain pairs.'],
  ['Exact identifiers (SKUs, error codes, names)', 'Semantically close but wrong documents', 'Add lexical search; see Hybrid Search.'],
];

function EmbeddingModelsVectorDbLesson() {
  return <div className="lesson-flow ev-flow">
    <section>
      <Prose>{'You remember that Python can turn “<” into “&lt;” for you, but not where. The standard library has 6,521 docstrings, and the one you want says “Escape &, <, and > in a string of data.” A keyword search for “html entities” or “make text safe for XML” misses it: none of those words appear. A search by meaning finds it, if every docstring has been turned into a vector so that texts with similar meaning get nearby vectors, and if the nearest vectors to your question can be found quickly. This lesson builds both halves on that corpus: the embedding model that makes the vectors, and the index that searches them.'}</Prose>

      <Prose opening="summary"><strong>{'You will learn to'}</strong>{' trace a sentence through an encoder, pooling and normalisation into a unit vector; choose between cosine, dot product and distance and avoid the normalisation bug; train an embedding model with InfoNCE and in-batch negatives and explain what the temperature does; truncate embeddings safely with Matryoshka training; evaluate an embedding model on your own data and read MTEB scores; build exact, IVF, product-quantised and HNSW search from scratch and measure recall, time and memory with FAISS; and explain how vector databases filter, delete, shard and size an index.'}</Prose>

      <Prose opening="prerequisites"><strong>{'Prerequisites:'}</strong>{' '}<a href={lesson('retrieval-augmented-generation-rag')}>{'Retrieval-Augmented Generation'}</a>{' (where retrieval sits in an application and how it is measured end to end); '}<a href={lesson('k-nearest-neighbors-knn', 'classical-ml')}>{'k-Nearest Neighbors'}</a>{' (nearest-neighbour search and distance); '}<a href={lesson('k-means-hierarchical-clustering', 'classical-ml')}>{'k-Means'}</a>{' (used by IVF and product quantisation); '}<a href={lesson('loss-functions-ce-mse-focal-contrastive-triplet', 'deep-learning-fundamentals')}>{'Loss Functions'}</a>{' (cross-entropy and its InfoNCE section). Encoders are transformers; self-attention is assumed, not taught.'}</Prose>

      <Prose opening="route">{'First pass: sections 1–4 (what an embedding is, how similarity is measured, how a model is trained, how to evaluate it) and 6–8 (exact search, IVF and HNSW). Section 5 (Matryoshka truncation), section 9 (product quantisation) and sections 10–11 (database features and sizing) are deeper branches; read them when you build or operate an index. Every number in the text is printed by a programme in the lesson, run on the docstring corpus; the labs on IVF, HNSW and filtering compute live on 150 points in two dimensions so the geometry can be seen.'}</Prose>
    </section>

    <section>
      <Alias id="1-why-this-layer-determines-retrieval-quality" />
      <Alias id="2-core-intuition" />
      <H2>{'1. From a sentence to a vector'}</H2>

      <Prose>{'An embedding model is a function from text to a fixed-length list of numbers. To see what happens inside, follow the query through all-MiniLM-L6-v2, a small open sentence encoder with six transformer layers and 384-number outputs, the model used throughout this lesson. It gives one vector to a whole text. '}<a href="/learn/topic/word-embeddings-word2vec-glove-fasttext">{'Word Embeddings'}</a>{' shows how single words get theirs.'}</Prose>

      <EvAnatomy />

      <Prose>{'Start at the top. The tokenizer cuts the text into word pieces from a fixed vocabulary, so rare words split into several pieces. The encoder reads all the pieces at once; every layer lets each token attend to every other, so by the last layer the vector for “escape” has been shaped by “&”, “<” and “data”. The output is one 384-number vector per token: for this query, a 15 × 384 grid. A search index needs one vector per text, so the grid is '}<strong>{'pooled'}</strong>{'. '}<strong>{'Mean pooling'}</strong>{' averages the token vectors, ignoring padding; '}<strong>{'CLS pooling'}</strong>{' keeps only the vector at the first position, [CLS]; decoder-based embedding models usually keep the last token instead, because only it has attended to the whole text. The pooled vector is then divided by its length, so every text ends up on the surface of a 384-dimensional unit sphere.'}</Prose>

      <Prose>{'The circle shows the result for four passages from the same test set. The query’s own passage, the rest of the '}<C>{'escape'}</C>{' docstring, scores 0.641. The passage of '}<C>{'quoteattr'}</C>{' scores higher, 0.828, because it starts with the query’s sentence word for word (“Escape &, <, and > in a string of data, then quote it…”): an embedding measures how alike two texts are, not whether one answers the other, so this query’s right answer ranks second. The passage of '}<C>{'unescape'}</C>{' scores 0.467, and an unrelated passage about quoting e-mail strings 0.461, about the same. Cosines are not probabilities and are not comparable across queries; only their order for one query matters. The pooling choice is part of the model, not a free setting: all-MiniLM-L6-v2 was trained with mean pooling, and the programme below shows what CLS pooling costs it on the 335 test queries.'}</Prose>

      <Program file="embed_corpus.py" />
      <Output file="embed_corpus.py.stdout.txt" />

      <Prose>{'Read the output in order. 13 word pieces became a 15 × 384 grid with [CLS] and [SEP]; mean pooling and normalising gave a vector of length 1. The hand-built route and '}<C>{'SentenceTransformer.encode'}</C>{' agree to 10⁻⁸, because the library runs exactly these modules: Transformer, Pooling, Normalize. With mean pooling the right passage ranks first for 26.9% of test queries and in the top 10 for 77.9%; with CLS pooling, 21.2% and 70.1%. The model card states which pooling a model was trained with; using another one silently costs accuracy.'}</Prose>

      <Prose>{'This model is a '}<strong>{'bi-encoder'}</strong>{': query and passage are embedded separately and compared afterwards. Reimers and Gurevych built Sentence-BERT on this idea in 2019, because comparing every pair of 10,000 sentences with BERT reading both at once needs about 50 million model runs, around 65 hours, against about 5 seconds for 10,000 embeddings and their dot products.'}</Prose>

      <EvEncoders />

      <Prose>{'A '}<strong>{'cross-encoder'}</strong>{' reads the query and a passage together and outputs one score. Each query word can attend to each passage word, so it is usually more accurate, but nothing can be computed before the query arrives. Systems therefore retrieve a shortlist of tens to a few hundred passages with a bi-encoder and re-rank it with a cross-encoder; '}<a href={lesson('hybrid-search-dense-sparse-reranking')}>{'Hybrid Search'}</a>{' builds that second stage. The rest of this lesson is about the first.'}</Prose>
    </section>

    <section>
      <Alias id="3-make-the-idea-precise" />
      <H2>{'2. Measuring similarity: cosine, dot product and distance'}</H2>

      <Prose>{'With every text a vector, “similar meaning” becomes “nearby vectors”, and there are three common ways to say nearby. The '}<strong>{'cosine'}</strong>{' of the angle between u and v ignores their lengths:'}</Prose>

      <MathBlock label="Cosine similarity">{'\\cos(u,v)=\\frac{u\\cdot v}{\\lVert u\\rVert\\,\\lVert v\\rVert}'}</MathBlock>

      <Prose>{'The '}<strong>{'dot product'}</strong>{' '}<InlineMath>{'u\\cdot v=\\sum_i u_i v_i'}</InlineMath>{' does not divide by the lengths, and the '}<strong>{'Euclidean distance'}</strong>{' '}<InlineMath>{'\\lVert u-v\\rVert'}</InlineMath>{' measures the gap between the two points. For unit vectors the three agree. Expand the squared distance:'}</Prose>

      <MathBlock label="Squared distance between unit vectors">{'\\begin{gathered}\\lVert u-v\\rVert^2\\\\=~\\lVert u\\rVert^2+\\lVert v\\rVert^2-2\\,u\\cdot v\\\\=~2-2\\cos(u,v)\\end{gathered}'}</MathBlock>

      <Prose>{'because both lengths are 1 and the dot product of unit vectors is their cosine. Distance falls exactly as cosine rises, so the nearest vectors by any of the three are the same vectors. That is why index libraries such as FAISS offer only inner product and Euclidean distance: normalise first, and inner product is cosine. Vector databases such as Qdrant and pgvector also offer a cosine metric. Without normalising, the dot product rewards length as well as direction.'}</Prose>

      <EvMetrics />

      <Prose>{'The drawing’s 3b is the bug in its usual form: vectors written by one pipeline without normalising, or a model whose vector length carries something other than meaning, stored in an inner-product index. The programme below makes it happen on the real corpus. Every stored vector has length 1 to within 10⁻⁴ (they are saved in 16-bit floats, which round), so cosine, dot product and distance give the same top 5. Then one document at rank 201 is stored three times as long, and the dot product ranks it first.'}</Prose>

      <Program file="similarity.py" />
      <Output file="similarity.py.stdout.txt" />

      <Prose>{'Some models are trained for the dot product and give vector length a meaning; their model card says so, and then you should not normalise. For the others, normalise at write time and at query time, or choose the index’s cosine metric, which normalises for you.'}</Prose>
    </section>

    <section>
      <H2>{'3. How embedding models are trained'}</H2>

      <Prose>{'Nothing in a pretrained language model makes the vectors of a question and its answer close. That geometry comes from '}<strong>{'contrastive training'}</strong>{' on pairs: a query and a passage that answers it (a '}<strong>{'positive'}</strong>{'), and passages that do not ('}<strong>{'negatives'}</strong>{'). The model is rewarded when each query is more similar to its positive than to every negative. The cheapest negatives are already in the batch: with B pairs, the other B − 1 passages are negatives for each query. These are '}<strong>{'in-batch negatives'}</strong>{', used by DPR (Karpukhin and colleagues, 2020) for question answering and by nearly every embedding model since.'}</Prose>

      <Prose>{'Write the similarities of a batch as a matrix: row i is query i, column j is passage j, and the right passage of every query sits on the diagonal. Here is a real batch of four pairs from the '}<C>{'ipaddress'}</C>{' module’s docstrings, with one extra column: a '}<strong>{'hard negative'}</strong>{', the passage of '}<C>{'v6_int_to_packed'}</C>{', which reads almost like the right passage for q1 (“Represent an address as 4 packed bytes…”) but describes the IPv6 function. The question for the lab is what the temperature does to how the loss treats such a passage.'}</Prose>

      <EvTemperatureLab />

      <Prose>{'Each cell’s upper number is the cosine from the downloaded model. Row 1 is the interesting one: q1’s hard negative scores 0.644, slightly above its own passage at 0.637. The loss turns each row into a probability distribution with a softmax of the similarities divided by a '}<strong>{'temperature'}</strong>{' τ, and asks for probability on the diagonal. For query i with similarities '}<InlineMath>{'s_{ij}'}</InlineMath>{':'}</Prose>

      <MathBlock label="InfoNCE loss for one query">{'\\begin{aligned}p_{ij}&=\\frac{e^{s_{ij}/\\tau}}{\\sum_k e^{s_{ik}/\\tau}}\\\\ \\ell_i&=-\\log p_{ii}\\end{aligned}'}</MathBlock>

      <Prose>{'This is cross-entropy with the right passage as the class, which '}<a href={lesson('loss-functions-ce-mse-focal-contrastive-triplet', 'deep-learning-fundamentals')}>{'Loss Functions'}</a>{' calls InfoNCE; van den Oord and colleagues named it in 2018. Move the slider. At τ = 1 the similarities, all between 0.23 and 0.70, are too close for the softmax to separate: every right passage gets about a quarter of the weight and the loss, 1.422, is barely below chance (ln 5 = 1.609). At τ = 0.05, the value all-MiniLM-L6-v2 was trained with (its library calls 1/τ = 20 the scale), a gap of 0.05 in cosine becomes a factor of e ≈ 2.7 in weight: q2 and q4 put over 0.95 on their positives, while q1 splits its weight between the positive and the hard negative.'}</Prose>

      <Prose>{'Why that matters becomes clear from the gradient. Differentiating '}<InlineMath>{'\\ell_i'}</InlineMath>{' with respect to one similarity gives'}</Prose>

      <MathBlock label="Gradient of the InfoNCE loss">{'\\frac{\\partial \\ell_i}{\\partial s_{ij}}=\\frac{p_{ij}-[\\,j=i\\,]}{\\tau}'}</MathBlock>

      <Prose>{'where [j = i] is 1 on the diagonal and 0 elsewhere. A gradient step lowers each negative’s similarity in proportion to its weight '}<InlineMath>{'p_{ij}'}</InlineMath>{' and raises the positive’s by '}<InlineMath>{'1-p_{ii}'}</InlineMath>{'. At a small τ almost all the push goes to the negatives that are currently close, so the hard negatives drive learning; at a large τ easy negatives get as much push as hard ones. Too small a τ, and one mislabelled “negative” that is really a second right answer dominates the gradient. Two consequences follow for training sets: larger batches contain more and harder negatives, and mined hard negatives, like the IPv6 passage, teach distinctions that random ones do not. '}<a href="/learn/topic/sentence-transformers-dense-retrieval-e5-gte-bge#3-where-the-wrong-answers-come-from">{'Sentence Transformers & Dense Retrieval'}</a>{' compares ways to find such passages.'}</Prose>

      <Program file="infonce_numpy.py" />
      <Output file="infonce_numpy.py.stdout.txt" />

      <Prose>{'The programme computes the loss and its gradient with respect to the queries by the chain rule through '}<InlineMath>{'S=QP^{\\top}/\\tau'}</InlineMath>{', and checks the gradient against finite differences (agreement to 10⁻⁷). Its last lines show the in-batch effect on random training batches: with 7 negatives per query the loss is 0.789, with 127 it is 1.460, because each extra passage is one more chance for a close negative.'}</Prose>

      <H3>{'How current models get their pairs'}</H3>

      <Prose>{'The recipes differ mostly in where the pairs come from. Sentence-BERT fine-tuned BERT on labelled sentence pairs from natural-language inference datasets. E5 (Wang and colleagues, 2022) first trained contrastively on a large set of weakly related pairs collected from the web, which it calls CCPairs (titles with passages, questions with answers, posts with comments), then fine-tuned on labelled data; it was the first model the authors know of to beat BM25 on the BEIR retrieval benchmark zero-shot, without labelled data. GTE (Li and colleagues, 2023) used the same two stages over a broader mixture and reported that a 110-million-parameter model beat a commercial embedding API. Later models start from decoder language models of several billion parameters and pool the last token, but the objective is still InfoNCE over positives and negatives. Asymmetric tasks often add a short instruction or prefix to queries (E5 uses “query: ” and “passage: ”), and a model trained with prefixes must be used with them.'}</Prose>
    </section>

    <section>
      <H2>{'4. Fine-tuning on your own pairs and measuring the result'}</H2>

      <Prose>{'The docstring pairs give a way to test all of this on real text. Each pair is a docstring’s summary line (the query) and the rest of the docstring (the passage); the task is to find the passage from the summary among all passages of the same split. Pairs are split by top-level module, so no module, query or passage appears in two splits: 1,396 training pairs, 354 validation pairs and 335 test pairs.'}</Prose>

      <Program file="build_corpus.py" />
      <Output file="build_corpus.py.stdout.txt" />

      <Prose>{'Two measurements matter, and they answer different questions. '}<strong>{'Recall@10'}</strong>{' here means: for what share of test queries is the right passage among the ten most similar? It measures the model. In sections 6–8 the same name is used for an index: what share of the exact top 10 does an approximate search return? That measures the index against exact search with the same model, whatever the model’s quality. Keep them apart; a perfect index on a poor model still retrieves poor results.'}</Prose>

      <Prose>{'The programme below fine-tunes all-MiniLM-L6-v2 on the training pairs with the loss of section 3 (τ = 0.05, batches of 32, three epochs), picks the epoch by validation recall, and reports test recall once. Before training, it checks that the hand-written loss gives the same value as sentence-transformers’ multiple-negatives ranking loss on the same batch: 1.5937 both ways. That loss is the library’s name for InfoNCE with in-batch negatives.'}</Prose>

      <Program file="finetune_mrl.py" />
      <Output file="finetune_mrl.py.stdout.txt" />

      <Prose>{'Read the table at the bottom row, 384 dimensions. The downloaded model puts the right passage in the top 10 for 0.785 of the test queries; three epochs of InfoNCE on 1,396 in-domain pairs raise that to 0.830, and recall@1 from 0.278 to 0.296. Validation recall moved little after the first epoch (0.822 to 0.825), which is how the programme chose its epoch without looking at the test set. Two cautions about precision. Each test query is 0.3 points of recall, so differences of a point or two are a handful of queries. And the same model scores slightly differently when texts are batched or rounded differently: this run’s 0.785 for the downloaded model is 0.779 in embed_corpus.py, and recall@1 moves more, because many passages are near-duplicates (like escape and unescape) whose order flips on tiny changes.'}</Prose>
    </section>

    <section>
      <H2>{'5. Fewer dimensions: Matryoshka training'}</H2>

      <Prose>{'Memory and search time grow with the number of dimensions, so it is tempting to keep only the first m numbers of each vector and normalise again. For an ordinary model nothing makes the first dimensions special, so truncation throws away information spread across all of them. '}<strong>{'Matryoshka Representation Learning'}</strong>{' (Kusupati and colleagues, NeurIPS 2022) trains the model so that prefixes work: the loss is applied to the first m dimensions for several m at once and summed,'}</Prose>

      <MathBlock label="Matryoshka loss">{'\\mathcal{L}=\\sum_{m\\in\\mathcal{M}}\\ell\\big(q_{1:m},p_{1:m}\\big)'}</MathBlock>

      <Prose>{'where '}<InlineMath>{'q_{1:m}'}</InlineMath>{' is the first m numbers of the query vector, normalised, and '}<InlineMath>{'\\mathcal{M}'}</InlineMath>{' is a set of sizes, usually halving: here 32, 64, 128, 256 and 384. The paper’s experiments are on image classification, BERT pretraining and ALIGN, an image–text contrastive model (a ViT-B/16 image encoder with a BERT text encoder) that is the closest of its settings to embedding retrieval; its Figure 2 shows each Matryoshka prefix classifying as accurately as a separate model trained at that size. The question here is whether the same holds for retrieval on the docstrings: the lab plots test recall against the dimensions kept, for the downloaded model and the two fine-tuned ones.'}</Prose>

      <EvTruncationLab />

      <Prose>{'Move the slider down from 384. All three models lose little down to 128 dimensions, a third of the memory. Below that they separate: at 32 dimensions the downloaded model finds the right passage in the top 10 for 0.576 of queries, the InfoNCE model 0.633 and the Matryoshka model 0.663; at 16, 0.391, 0.442 and 0.466. From 64 dimensions up, the two fine-tuned models are within a few test queries of each other, smaller than the run-to-run variation described above. So on this data the Matryoshka loss buys a few points only where vectors are cut very short, and it cost nothing measurable at full size. That a model not trained for truncation also degrades gracefully here is a property of this model and data, not a rule: check truncation on your own pairs before relying on it.'}</Prose>

      <Prose>{'Commercial APIs expose the same idea. OpenAI’s text-embedding-3 models return 1,536 or 3,072 numbers by default and accept a '}<C>{'dimensions'}</C>{' parameter that shortens them; if you shorten vectors yourself, its guide says to normalise again, as this lesson does. A common use is two-stage search: a short prefix for a fast first pass over everything, then the full vectors to re-score a shortlist.'}</Prose>
    </section>

    <section>
      <Alias id="5-production-landscape" />
      <H2>{'6. Evaluating embedding models'}</H2>

      <Prose>{'Section 4 already contains the most useful evaluation: your own queries, your own passages, labelled answers, a held-out split, and a metric that matches how results are used. A shared benchmark answers a different question, how a model does on many other people’s tasks, and it is where model rankings come from.'}</Prose>

      <Prose>{'The '}<strong>{'Massive Text Embedding Benchmark'}</strong>{' (MTEB; Muennighoff and colleagues, 2022) gathered 58 datasets in 112 languages across 8 task types: retrieval, re-ranking, classification, clustering, pair classification, semantic textual similarity, summarisation and bitext mining. Its first finding was that no single embedding method dominated all task types; a model that is excellent at sentence similarity can be mediocre at retrieval, so read the retrieval column (nDCG@10) rather than the average. The benchmark has since changed shape:'}</Prose>

      <Table label="Versions of the MTEB benchmark" headers={['Benchmark', 'Scope', 'What to know']} rows={MTEB_ROWS} />

      <Prose>{'Three cautions follow from the table. A leaderboard number belongs to one benchmark version; an average on the 2022 English set and one on MTEB(eng, v2) are different measurements, and comparisons across them are meaningless. Public test sets can leak into training data, which is why RTEB keeps some sets private. And the leaderboard changes month by month, so this lesson names no leader: open '}<a href="https://huggingface.co/spaces/mteb/leaderboard">{'the leaderboard'}</a>{', pick the benchmark that matches your language and task, shortlist a few models by its retrieval scores, size and licence, then decide between them on your own pairs, as in section 4. The '}<C>{'mteb'}</C>{' package runs any benchmark task on your model with '}<C>{'mteb.get_tasks'}</C>{' and '}<C>{'mteb.evaluate'}</C>{'.'}</Prose>

      <Prose>{'Recall@k asks only whether the right passage is in the top k. nDCG@10, the MTEB retrieval metric, also rewards putting it higher and handles several relevant passages with graded relevance; mean reciprocal rank averages one over the rank of the first right answer. '}<a href={lesson('retrieval-augmented-generation-rag')}>{'RAG'}</a>{' computes these on an end-to-end pipeline.'}</Prose>
    </section>

    <section>
      <H2>{'7. Exact search and its cost'}</H2>

      <Prose>{'The model is fixed now; the remaining question is finding the nearest vectors fast. '}<strong>{'Exact search'}</strong>{' (a “flat” index) computes the similarity of the query with every stored vector and keeps the k best: one matrix–vector product of N × d multiply-adds, then a partial sort, '}<C>{'argpartition'}</C>{' in NumPy, that finds the k best in O(N) without sorting everything. This is '}<a href={lesson('k-nearest-neighbors-knn', 'classical-ml')}>{'k-nearest-neighbour'}</a>{' search with cosine instead of distance. It is always right, and for the 6,521 docstrings it is all you need: '}<C>{'faiss_bench.py'}</C>{' below measures about 1.4 ms per query. Its cost grows in proportion to N, though.'}</Prose>

      <EvScaling />

      <Prose>{'In this run exact search took 2.7, 5.4, 11.8 and 24.1 ms for 12,500, 25,000, 50,000 and 100,000 vectors, roughly doubling with each doubling of N, while HNSW stayed between 0.15 and 0.23 ms and returned at least 98.9% of the exact top 10. At 100 million vectors of 768 dimensions the product alone is 7.7 × 10¹⁰ multiply-adds per query, and the vectors take 307 GB in float32, more memory than one machine usually has. '}<strong>{'Approximate nearest-neighbour'}</strong>{' (ANN) indexes give up a little accuracy to look at a small part of the corpus. Their quality is measured against exact search with the same vectors: '}<strong>{'ANN recall@10'}</strong>{' is the share of the exact top 10 that the index returns,'}</Prose>

      <MathBlock label="ANN recall at 10">{'\\text{recall@10}=\\frac{\\lvert A\\cap E\\rvert}{10}'}</MathBlock>

      <Prose>{'where A is the index’s top 10 and E the exact top 10, averaged over queries. A recall of 0.95 means half a result out of ten, on average, differs from the exact answer; the result that replaces it is usually nearly as similar. The next three sections build the three main families of ANN index, each from scratch in '}<C>{'ann_scratch.py'}</C>{' on the docstring vectors, and then with FAISS.'}</Prose>
    </section>

    <section>
      <H2>{'8. Partition the space: IVF'}</H2>

      <Prose>{'An '}<strong>{'inverted file index'}</strong>{' (IVF) clusters the stored vectors with '}<a href={lesson('k-means-hierarchical-clustering', 'classical-ml')}>{'k-means'}</a>{' into K cells, each with a centroid, and keeps a list of the vectors in each cell. A query is compared with the K centroids, and only the vectors in the '}<C>{'nprobe'}</C>{' nearest cells are scored. The lab asks when that misses a true neighbour. Click anywhere in the drawing (or focus it and use the arrow keys) to move the query.'}</Prose>

      <EvIvfLab />

      <Prose>{'The lab opens with 8 cells and one probed: the query sits near a cell boundary, and the cell its centroid picks holds only two of the five true neighbours; the three missed ones, rose rings, sit just across a boundary. Probe two cells and four are found; probe three and all five are, at the cost of scanning 57 of the 150 points instead of 21. Raise K and each cell shrinks, so one probe is cheaper but boundaries are everywhere. The failure has a clear shape: a query’s neighbours lie in a ball around it, cells are polygons, and the ball crosses into a neighbouring cell whenever the query is near an edge. In high dimensions almost every query is near some edge, which is why real IVF indexes probe several cells.'}</Prose>

      <Prose>{'On the docstrings, with 64 cells of 34 to 205 vectors: one probe finds 55.0% of the exact top 10 while scanning 1.7% of the corpus; 4 probes, 83.3% for 6.5%; 16 probes, 96.3% for 24.9% (the first block of the programme’s output in section 9). The FAISS version is '}<C>{'IndexIVFFlat'}</C>{'; it has to be trained on a sample before vectors are added, and a common starting point for K is a small multiple of √N.'}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch" />
      <H2>{'9. Compress the vectors: product quantisation'}</H2>

      <Prose>{'Deeper branch. IVF reduces how many vectors are scored but stores each one in full: 1,536 bytes for 384 float32 numbers. '}<strong>{'Product quantisation'}</strong>{' (PQ; Jégou, Douze and Schmid, 2011) stores each vector in a few bytes. Cut every vector into m sub-vectors, run k-means with 256 centroids separately in each sub-space, and replace each sub-vector by the one-byte index of its nearest centroid. Here is the mechanism at a size that fits on the page.'}</Prose>

      <EvPq />

      <Prose>{'Follow the stored vector x from the top. Its first sub-vector (0.42, 0.31) is nearest to centroid 0 of the first codebook, so its first code is 0, and likewise for the other three. Nothing else of x is kept. A query is not quantised: it stays exact, and before scanning, one table per sub-space is filled with the inner product of the query’s piece with every centroid. Scoring a stored vector is then m table lookups and m − 1 additions, however many numbers the vector had. This is '}<strong>{'asymmetric distance computation'}</strong>{' (ADC): only the stored side is approximated, which is more accurate than quantising both sides. The approximation error is the gap between x and its centroids: 0.677 instead of 0.690 here.'}</Prose>

      <Program file="ann_scratch.py" />
      <Output file="ann_scratch.py.stdout.txt" />

      <Prose>{'The middle block of the output shows the trade-off on the docstrings. With m = 48 sub-vectors of 8 numbers, each vector takes 48 bytes, 32 times less than float32, and the codes alone find 79.3% of the exact top 10. The standard repair is to '}<strong>{'re-score'}</strong>{': take the top 100 by codes, fetch those 100 full vectors (from disk or a slower tier) and rank them exactly. That recovers all of the exact top 10 at m = 48 and 99.3% at m = 24. FAISS combines the two ideas as '}<C>{'IndexIVFPQ'}</C>{': IVF chooses the cells, PQ codes fill them. '}<strong>{'Binary quantisation'}</strong>{' is the extreme case: one bit per dimension, the sign, compared by Hamming distance with XOR and a bit count. It is the same 32 times smaller, loses more for models not trained for it, and is used the same way, as a first pass before re-scoring. '}<strong>{'Scalar quantisation'}</strong>{' to int8 keeps every dimension at one byte, a 4 times saving with little loss.'}</Prose>
    </section>

    <section>
      <Alias id="6-visualizing-the-trade-offs" />
      <H2>{'10. Walk a graph: HNSW'}</H2>

      <Prose>{'Graph indexes take another route: connect each vector to some of its near neighbours, and answer a query by walking the graph, always moving to the neighbour closest to the query. On a single graph this greedy walk can take many steps across a large corpus. '}<strong>{'Hierarchical Navigable Small World'}</strong>{' graphs (HNSW; Malkov and Yashunin, arXiv 2016, IEEE TPAMI 2018) stack several graphs: every vector is on layer 0, a few are also on layer 1, fewer on layer 2, and the sparse upper layers act like express routes. The lab builds one on 150 points and searches it; click in any layer to move the query.'}</Prose>

      <EvHnswLab />

      <Prose>{'Read the layers from the top. The search starts at the single node on the highest layer and moves greedily to whichever neighbour is closer to the query, until no neighbour is closer; that node becomes the entry point one layer down (the amber path). On layer 0 it switches to a '}<strong>{'beam search'}</strong>{' that keeps the '}<C>{'ef'}</C>{' best candidates found so far and expands the closest unexpanded one, stopping when no candidate can improve the list. The white rings mark every point whose distance was computed. In two dimensions the greedy walk rarely goes wrong, so the lab mostly finds all five neighbours; the readout’s number to watch is how many distances were computed. The docstring vectors below show the recall trade-off that two dimensions hide.'}</Prose>

      <Prose>{'Each inserted vector draws its top layer l at random from a uniform random number U between 0 and 1; the last line uses '}<InlineMath>{'m_L=1/\\ln M'}</InlineMath>{':'}</Prose>

      <MathBlock label="HNSW level of a new node">{'\\begin{gathered}l=\\lfloor -m_L\\ln U\\rfloor\\\\P(l\\ge j)=e^{-j/m_L}\\\\=M^{-j}\\end{gathered}'}</MathBlock>

      <Prose>{'because '}<InlineMath>{'-\\ln U'}</InlineMath>{' is exponentially distributed, so '}<InlineMath>{'P(-\\ln U\\cdot m_L\\ge j)=e^{-j/m_L}'}</InlineMath>{'. With '}<InlineMath>{'m_L=1/\\ln M'}</InlineMath>{', the value the paper recommends, each layer holds about 1/M of the layer below: the docstring index with M = 16 has 6,521, 387, 30, 2 and 1 nodes on layers 0 to 4, against expected 6,521, 408, 25, 1.6 and 0.1. A node is then linked into every layer up to its own: the insertion searches each layer for close candidates and keeps up to M of them as neighbours (2M on layer 0, the paper’s recommended cap). It keeps a candidate only if it is closer to the new node than to every neighbour already kept, a heuristic that spreads links in several directions instead of all into one cluster; both the lab and the programme use it.'}</Prose>

      <Prose>{'The last block of '}<C>{'ann_scratch.py'}</C>{'’s output is the trade-off on 384 dimensions. With '}<C>{'ef_search'}</C>{' = 10 the search finds 93.6% of the exact top 10 after 209 similarity computations, 3.2% of the work of exact search; 40 gives 99.2% for 497; 160 gives 99.9% for 1,380. '}<C>{'ef_search'}</C>{' is set per query, so recall and speed can be traded at run time without a rebuild; M and '}<C>{'ef_construction'}</C>{' are fixed when the graph is built. The cost is memory for the links, about 4(2M + M/(M − 1)) bytes per vector for 4-byte ids: 132 bytes at M = 16, whatever the dimension.'}</Prose>

      <H3>{'The same indexes in FAISS, measured'}</H3>

      <Prose>{'FAISS implements all of these in C++ with vectorised distance code. The benchmark below builds them on the docstrings, then on 100,000 synthetic clustered vectors of the same dimension, where query time is large enough to measure, and times one query at a time on one thread.'}</Prose>

      <Program file="faiss_bench.py" />
      <Output file="faiss_bench.py.stdout.txt" />

      <EvRecallLatency />

      <Prose>{'Start with the docstrings (part 1). Exact search takes about 1.4 ms; HNSW at efSearch = 40 returns 99.4% of the exact top 10 in about 0.15 ms; IVF with 16 of 64 cells probed returns 96.6% in about 0.4 ms. Product quantisation shrinks the index from 10.0 MB to 0.7 MB at 48 bytes per vector, and its codes alone return 78.5%, the same picture as the scratch version. Part 2 and the plot show the same indexes on 100,000 vectors. Exact search now takes about 24 ms. HNSW reaches 98.9% at about 0.2 ms, roughly a hundred times faster; IVF reaches 93.7% with 4 of 1,024 cells probed and all of the exact top 10 with 16. IVF with PQ codes needs 7.6 MB instead of 156 MB, but its recall stops at 0.648 however many cells are probed: the missing results are lost to quantisation error, not to unprobed cells, and only re-scoring with full vectors (section 9) recovers them. The memory column also shows HNSW’s price: 168 MB, the 153.6 MB of vectors plus about 144 bytes of links and bookkeeping per vector.'}</Prose>
    </section>

    <section>
      <Alias id="7-decision-matrix" />
      <H2>{'11. What a vector database adds: filters, updates and shards'}</H2>

      <Prose>{'An index library such as FAISS answers “which stored vectors are nearest?”. A vector database stores each vector with an ID and a '}<strong>{'payload'}</strong>{' of metadata (source, tenant, date, permissions), keeps them on disk, accepts writes while serving reads, and splits the collection across machines. Products differ in how they do this, so read their documentation for the version you run; the mechanisms underneath are few, and the first one is filtering.'}</Prose>

      <H3>{'Filtering'}</H3>

      <Prose>{'Real queries come with conditions: only this tenant’s documents, only pages updated this year. The obvious approach, search first and then drop ineligible results, fails when few documents pass: the top 10 may contain none of them. The opposite, filter first and search only the eligible vectors, is exact but cannot use an index built for the whole collection. The lab compares these on the HNSW graph’s layer 0; the slider sets the share of points that pass the filter.'}</Prose>

      <EvFilterLab />

      <Prose>{'The lab opens at 30% eligible: none of the unfiltered top 5 passes the filter, so searching first returns nothing. '}<strong>{'Filtering during the search'}</strong>{' walks the whole graph as usual but admits only eligible points to the result list, and this lab keeps walking until '}<C>{'ef'}</C>{' eligible points are found, as hnswlib does; it finds them all, but the number of distances climbs toward the whole collection as the share drops. Walking '}<em>{'only'}</em>{' eligible nodes fails differently: the blue links show that the eligible points fall into separate pieces, and a walk cannot cross from one piece to another. At 5%, exact search over the handful of eligible points is both cheapest and right.'}</Prose>

      <Prose>{'The programme below repeats this on the docstrings, with each document’s module as its metadata. FAISS filters during an HNSW search with an '}<C>{'IDSelector'}</C>{', but its walk is bounded by '}<C>{'efSearch'}</C>{' whether or not candidates pass, so with a selective filter it simply returns fewer good results.'}</Prose>

      <Program file="filtered_search.py" />
      <Output file="filtered_search.py.stdout.txt" />

      <Prose>{'With 42.6% eligible, searching the top 100 and then filtering is nearly exact. At 8.6%, filtering during the search at '}<C>{'efSearch'}</C>{' = 40 finds 72.4% and at 400 finds 99.1%, for 2,631 distances, more than the 562 that exact search over the eligible documents needs. At 0.5%, exact search scores 30 vectors and is right. So databases plan: Qdrant estimates how many points a filter keeps from its payload indexes and switches to exact search below a size threshold ('}<C>{'full_scan_threshold'}</C>{'), and it adds extra graph links per indexed payload value so filtered walks stay connected; its documentation notes the graph “starts to fall apart” for very strict filters. pgvector’s documentation recommends an ordinary index on the filter column, exact search for filters that match few rows, partial indexes or partitioning for a few common filter values, and, since version 1.0 by default, iterative index scans that continue the HNSW scan until enough rows pass.'}</Prose>

      <H3>{'Updates and deletes'}</H3>

      <Prose>{'Inserting into HNSW is the same operation as building it, one vector at a time. Deleting is harder, because other nodes’ links run through the deleted one. Most systems therefore mark a deleted vector instead of removing it (a '}<strong>{'tombstone'}</strong>{'), filter it out of results, and rebuild later: hnswlib’s '}<C>{'markDelete'}</C>{' only sets a flag, and Qdrant marks points deleted and has a vacuum optimiser rebuild a segment once its deleted share passes a configured fraction. An update is a delete plus an insert, because edited text needs a fresh vector.'}</Prose>

      <Program file="updates_deletes.py" />
      <Output file="updates_deletes.py.stdout.txt" />

      <Prose>{'In FAISS, flat and IVF indexes support '}<C>{'remove_ids'}</C>{'; '}<C>{'IndexHNSWFlat'}</C>{' raises “not implemented”, so the programme uses a tombstone set as a search-time filter instead. Tombstones are cheap per delete but not free in total: deleted vectors still occupy memory and still sit on search paths, so a collection with many deletes slows down until it is compacted.'}</Prose>

      <H3>{'Sharding and replication'}</H3>

      <Prose>{'When one machine cannot hold the index or serve the traffic, the collection is split into '}<strong>{'shards'}</strong>{', each a complete index over part of the data.'}</Prose>

      <EvShards />

      <Prose>{'The node that receives a query fans it out to the shards and merges their partial results, which is how Qdrant’s distributed mode describes it. Each shard is searched with the full k, so shards multiply the work per query; what they buy is memory and parallelism. A '}<strong>{'shard key'}</strong>{' (Qdrant lets each point name its shard) sends a query that names the key to one shard, which suits per-tenant data. '}<strong>{'Replication'}</strong>{' keeps copies of each shard on other machines for availability and read throughput; Qdrant’s default replication factor is 1, no copy. When even shards are too large for memory, disk-based graph indexes help: DiskANN (Subramanya and colleagues, NeurIPS 2019) keeps PQ-compressed copies of all vectors in memory and the graph with full-precision vectors on SSD, so each round of its beam search reads a small beam of nodes from disk, and reports serving a billion SIFT vectors from one 64 GB workstation at over 95% recall@1 and under 3 ms mean latency.'}</Prose>
    </section>

    <section>
      <Alias id="8-scaling-from-prototype-to-billion-vectors" />
      <H2>{'12. Sizing memory and cost'}</H2>

      <Prose>{'Everything above can be priced before anything is built. Memory per vector is the stored vector plus the index structure: for N vectors of dimension d stored with b bytes per number in an HNSW index,'}</Prose>

      <MathBlock label="Memory of an HNSW index">{'\\begin{gathered}\\text{bytes}\\approx N b d\\\\+\\,4N\\big(2M+\\tfrac{M}{M-1}\\big)\\end{gathered}'}</MathBlock>

      <Prose>{'The second term is the links: 2M four-byte ids on layer 0 and M on each higher layer, of which a vector has 1/(M − 1) on average, from section 10’s level distribution. '}<C>{'memory_sizing.py'}</C>{' checks it against FAISS: an index of 20,000 vectors with M = 16 takes 144.2 bytes per vector beyond the vector itself, against 132.3 bytes of links from the formula; the other 12 bytes are FAISS’s per-vector level and offset. The lab applies the formula.'}</Prose>

      <EvMemoryLab />

      <Prose>{'At 100 million vectors of 768 dimensions in float32, the vectors take 307.2 GB and the links 13.2 GB: the vectors dominate, so precision is the first lever. float16 halves them, int8 quarters them, and 96-byte PQ codes or one-bit binary vectors take 9.6 GB, small enough for one machine, as long as the full vectors stay on disk for re-scoring. The links do not shrink with the vectors: at M = 16 they take 132 bytes per vector, more than a 96-byte PQ code, so once vectors are compressed the graph is the larger term at any N (13.2 GB against 9.6 GB in the 100-million example). Dimension is the second lever (section 5), and with 3,072-dimensional vectors it matters more than anything else.'}</Prose>

      <Program file="memory_sizing.py" />
      <Output file="memory_sizing.py.stdout.txt" />

      <Prose>{'Embedding costs money too. OpenAI lists text-embedding-3-small at about 62,500 pages per dollar for pages of about 800 tokens, which is $0.02 per million tokens; 100 million chunks of 500 tokens is 5 × 10¹⁰ tokens, $1,000 at that price. Self-hosting trades the fee for GPU time. Either way, the cost recurs every time the model changes, because a new model’s vectors cannot be compared with the old ones: the whole corpus must be re-embedded and the index rebuilt, so model upgrades are planned, not casual.'}</Prose>
    </section>

    <section>
      <Alias id="9-failure-modes" />
      <H2>{'13. How embedding search fails'}</H2>

      <Prose>{'Most failures here are silent: the system returns ten results with plausible scores, and they are worse than they should be. Each row names the cause, the symptom and the check that catches it.'}</Prose>

      <Table label="Failure modes of embedding search" headers={['Cause', 'Symptom', 'Check and fix']} rows={FAILURES} />

      <Prose>{'The first row deserves its own sentence: vectors from two models, or two versions of one model, live in unrelated spaces, and cosine between them means nothing. Store the model name and revision with every vector and refuse queries across versions. The last row is outside this lesson: dense embeddings blur exact strings such as product codes, and '}<a href={lesson('hybrid-search-dense-sparse-reranking')}>{'Hybrid Search'}</a>{' combines them with lexical search such as BM25 and adds re-ranking.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="10-exercises" />
      <H2>{'14. Practice'}</H2>

      <Prose>{'Each task changes the numbers or the setting of an example in the lesson. Attempt it before opening the hint, and the hint before the solution.'}</Prose>

      <section className="ev-practice" data-lesson-exercise>
        <H3>{'1. Temperature by hand'}</H3>
        <Prose>{'A batch has three queries and three passages. Query 1’s cosines with passages 1, 2, 3 are 0.81, 0.77 and 0.42; passage 1 is its positive. Compute its InfoNCE loss at τ = 0.5 and at τ = 0.02, and the share of its gradient push that goes to passage 2 at each temperature. Which temperature makes passage 2 matter, and why could that be a problem if passage 2 is in fact also a correct answer?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Divide each cosine by τ, subtract the largest, exponentiate and normalise. The push on negative j is proportional to its weight '}<InlineMath>{'p_{1j}'}</InlineMath>{', so the share going to passage 2 is '}<InlineMath>{'p_{12}/(p_{12}+p_{13})'}</InlineMath>{'.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'At τ = 0.5 the scaled scores are 1.62, 1.54 and 0.84. Subtracting the largest and exponentiating gives 1, '}<InlineMath>{'e^{-0.08}=0.923'}</InlineMath>{' and '}<InlineMath>{'e^{-0.78}=0.458'}</InlineMath>{', which sum to 2.381, so p = 0.420, 0.388 and 0.192 and the loss is −ln 0.420 = 0.868. Passage 2 gets 0.388/(0.388 + 0.192) = 67% of the push. At τ = 0.02 the scaled scores are 40.5, 38.5 and 21: relative weights 1, '}<InlineMath>{'e^{-2}=0.135'}</InlineMath>{' and '}<InlineMath>{'e^{-19.5}\\approx 0'}</InlineMath>{', so p = 0.881, 0.119 and 0.000, the loss is 0.127, and passage 2 gets essentially all of the push. The low temperature concentrates learning on the close negative. If passage 2 is a second right answer (a duplicate or a near-duplicate document), the model is pushed hard to separate two texts that should be close: false negatives hurt most at low τ, which is why training sets are de-duplicated and mined hard negatives are filtered.'}</Prose></details>
      </section>

      <section className="ev-practice" data-lesson-exercise>
        <H3>{'2. Normalise or not'}</H3>
        <Prose>{'A support search stores 2,000 help articles. A pipeline change wrote 300 of them with vectors that were not normalised; their lengths are between 1.6 and 2.4. The index uses inner product. A user’s query has cosine 0.68 with the right article (correctly normalised) and 0.45 with an unrelated article from the batch of 300 whose vector has length 2.2. Which ranks higher, and by how much? What two fixes are there, and which one would you deploy first?'}</Prose>
        <details><summary>Hint</summary><Prose>{'For a unit query, the inner product equals the cosine times the stored vector’s length.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Right article: 0.68 × 1 = 0.68. Unrelated article: 0.45 × 2.2 = 0.99. The unrelated one ranks first, by 0.31, and every article from the bad batch is boosted 1.6 to 2.4 times, so that batch crowds the top results for many queries. Fix 1: normalise the 300 stored vectors (divide each by its length) and add a check at write time that rejects vectors whose length differs from 1 by more than, say, 10⁻³. Fix 2: switch the index to a cosine metric so it normalises itself. Deploy the first: it repairs the data, it is cheap (300 divisions, no re-embedding), and the write-time check stops the next pipeline bug.'}</Prose></details>
      </section>

      <section className="ev-practice" data-lesson-exercise>
        <H3>{'3. Two meanings of recall'}</H3>
        <Prose>{'A team reports “recall@10 = 0.99” for their product search, and users still complain that the right product is often missing. Their evaluation compared an HNSW index with exact search on 500 queries. Explain what 0.99 measured and what it did not, design the measurement that would explain the complaints, and say what result would point at the model rather than the index.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Section 4 separates the two. What would you need that the team did not have?'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'0.99 is ANN recall: the index returns 99% of what exact search with the same vectors returns. It says nothing about whether exact search finds the right product. The missing measurement needs labels: a set of real queries, each with the product(s) a person judged correct, split so the labelled queries are not used for tuning. Compute the share of queries whose labelled product is in the exact top 10 (model recall@10), and the same for the index. If exact search already misses the product for, say, 30% of queries, the model is at fault (domain mismatch, exact product codes that embeddings blur) and no index setting will help; try fine-tuning on in-domain pairs or adding lexical search. If exact search finds it but the index does not, raise '}<C>{'ef_search'}</C>{' or M.'}</Prose></details>
      </section>

      <section className="ev-practice" data-lesson-exercise>
        <H3>{'4. Expected layers of a graph'}</H3>
        <Prose>{'An HNSW index will hold 3 million vectors with M = 24 and '}<InlineMath>{'m_L=1/\\ln 24'}</InlineMath>{'. How many nodes do you expect on layers 1, 2, 3 and 4? About how many layers will the graph have? How many bytes of links per vector, and in total, with 4-byte ids? What changes in the layer counts if someone sets '}<InlineMath>{'m_L=1/\\ln 2'}</InlineMath>{' by mistake?'}</Prose>
        <details><summary>Hint</summary><Prose>{'P(level ≥ j) = '}<InlineMath>{'e^{-j/m_L}'}</InlineMath>{', which is '}<InlineMath>{'24^{-j}'}</InlineMath>{' here. The top layer is where the expected count drops to about 1.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Layer j holds about 3 × 10⁶ / 24^j nodes: 125,000 on layer 1, 5,208 on layer 2, 217 on layer 3, 9 on layer 4, and 0.38 on layer 5, so the graph has about 5 or 6 layers (log base 24 of 3 million is 4.7). Links per vector: 4 × (48 + 24/23) = 196.2 bytes; for 3 million vectors, 0.59 GB. With '}<InlineMath>{'m_L=1/\\ln 2'}</InlineMath>{', half the nodes reach each next layer: 1.5 million on layer 1, 750,000 on layer 2, and about 21 layers. Upper layers then overlap heavily, links per vector grow to 4 × (48 + 24) = 288 bytes on average (each node has about one higher layer), and the express routes are no longer sparse, so search does more work per layer.'}</Prose></details>
      </section>

      <section className="ev-practice" data-lesson-exercise>
        <H3>{'5. Size an index for a legal archive'}</H3>
        <Prose>{'A law firm will embed 40 million passages with a 1,280-dimensional model and serve them from one machine with 256 GB of memory, of which 200 GB may hold the index. Which of these fit: float32 vectors with HNSW at M = 32; float16 with HNSW at M = 16; int8 with HNSW at M = 16? Embedding costs $0.05 per million tokens, and passages average 350 tokens: what does embedding the archive cost, and what does re-embedding it cost when the model changes?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Bytes per vector = b·d + 4(2M + M/(M − 1)).'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Links at M = 32: 4 × (64 + 32/31) = 260.1 bytes; at M = 16: 132.3 bytes. float32 + M = 32: 5,120 + 260 = 5,380 bytes × 4 × 10⁷ = 215.2 GB: does not fit in 200 GB. float16 + M = 16: 2,560 + 132 = 2,692 bytes → 107.7 GB: fits, with room for growth. int8 + M = 16: 1,280 + 132 = 1,412 bytes → 56.5 GB. float16 is the usual choice: the loss from half precision is negligible for retrieval, but a rebuild that holds a second copy in memory needs 2 × 107.7 = 215.4 GB, more than the 200 GB allowed, so rebuild on another machine or one segment at a time; int8 at 56.5 GB would leave room for two copies. Embedding: 4 × 10⁷ × 350 = 1.4 × 10¹⁰ tokens × $0.05 per million = $700, and the same again at every model change, plus the rebuild.'}</Prose></details>
      </section>

      <section className="ev-practice" data-lesson-exercise>
        <H3>{'6. Plan a filtered query'}</H3>
        <Prose>{'A multi-tenant help centre keeps 12 million articles in one HNSW index. Tenant A owns 4.8 million articles, tenant B owns 30,000. Each query must return the 10 most similar articles of the asking tenant. For each tenant, which strategy would you use (search then filter, filter during the search, exact search over the tenant’s articles, or a separate shard), roughly how many distances does it compute, and what could go wrong?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Work out the eligible share for each tenant, then compare with what section 11’s programme showed at similar shares.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Tenant A is 40% of the index. Filtering during the search costs about the same as an unfiltered search (a few hundred to a few thousand distances) and finds nearly everything; searching a deeper top k (say 50) and filtering also works, since about 20 of 50 results will be A’s. Tenant B is 0.25%: a graph walk would meet almost no eligible nodes, so post-filtering returns nothing and filtered traversal either returns too few results or walks most of the graph. Exact search over B’s 30,000 articles costs 30,000 distances, a few milliseconds, and is always right. Better still, give tenants a shard key or their own collection: B’s queries then search a small index of their own, and A’s are not slowed by B’s data. What could go wrong: a planner that estimates filter sizes badly picks the wrong strategy, so check its choice on both tenants.'}</Prose></details>
      </section>

      <section className="ev-practice" data-lesson-exercise>
        <H3>{'7. Extend the scratch HNSW: deletes with repair'}</H3>
        <Prose>{'Copy '}<C>{'ann_scratch.py'}</C>{' and add '}<C>{'delete(i)'}</C>{' to the HNSW class: mark node i deleted, exclude deleted nodes from search results (but still walk through them), and add '}<C>{'compact()'}</C>{' that removes deleted nodes from every link list and reconnects each affected node by re-running neighbour selection over its remaining links plus its deleted neighbours’ links. Delete a random 20% of the corpus with seed 3, measure recall@10 against exact search over the surviving vectors at '}<C>{'ef_search'}</C>{' = 40, before and after '}<C>{'compact()'}</C>{', and report the similarities computed per query in each case.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Keep a boolean array '}<C>{'deleted'}</C>{'. In '}<C>{'search_layer'}</C>{', push every neighbour onto the candidate heap but only non-deleted ones onto the result heap, and keep the same stopping rule. The entry point must not be deleted after compaction: if it is, pick the surviving node with the highest level.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Success criteria rather than one number, because recall depends on your repair rule: before compaction, recall should stay close to the 0.992 of section 10 (deleted nodes still route the walk) while similarities per query rise, since walked-through deleted nodes cost distances but fill no result slots. After '}<C>{'compact()'}</C>{', no link may point to a deleted node (assert it), every surviving node should still be reachable from the entry point on layer 0 (check with a breadth-first search), recall should be close to the pre-deletion value, and similarities per query should fall back toward their pre-deletion level. If recall drops sharply after compaction, your repair is losing long links: include the deleted neighbours’ links as candidates before re-running selection, which is what the hint describes and what production systems approximate by rebuilding segments.'}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <Alias id="11-further-reading" />
      <H2>{'Further learning'}</H2>
      <ul>
        <li><a href="https://www.sbert.net/docs/sentence_transformer/training_overview.html">{'Sentence Transformers documentation: training overview'}</a>{' (current docs). How to fine-tune an embedding model on your own pairs with the library used in section 4, including the losses for in-batch and hard negatives and Matryoshka training. Read after section 5.'}</li>
        <li><a href="https://github.com/facebookresearch/faiss/wiki">{'FAISS wiki'}</a>{'. The index types, the index-factory strings (“IVF1024,PQ48”), guidelines for choosing an index by size and memory, and the special operations such as removal. The practical companion to sections 7–10.'}</li>
        <li><a href="https://qdrant.tech/documentation/concepts/indexing/">{'Qdrant documentation: indexing'}</a>{'. A clear account of payload indexes, filterable HNSW and when the planner switches to exact search; read with section 11’s filter lab.'}</li>
        <li><a href="https://arxiv.org/abs/2205.13147">{'Kusupati and colleagues, Matryoshka Representation Learning'}</a>{' (NeurIPS 2022). Section 3 states the loss in one equation; Figure 2 is the comparison with separately trained models of each size.'}</li>
        <li><a href="https://huggingface.co/blog/rteb">{'Introducing RTEB'}</a>{' (Hugging Face blog, October 2025). Why public retrieval benchmarks can be learned, and how private sets guard against it. Read with section 6.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <H2>{'Technical references'}</H2>
      <Prose>{'All pages were read on 10 December 2026 unless a version is named.'}</Prose>
      <ul>
        <li>{'Reimers and Gurevych, '}<a href="https://arxiv.org/abs/1908.10084">{'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks'}</a>{', EMNLP 2019: 65 hours with BERT against about 5 seconds with SBERT for the most similar pair among 10,000 sentences (section 1).'}</li>
        <li><a href="https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2">{'sentence-transformers/all-MiniLM-L6-v2 model card'}</a>{': 384 dimensions, mean pooling, normalised outputs (sections 1–5). Run locally with sentence-transformers 6.0.0, transformers 5.5.4 and PyTorch 2.6.0.'}</li>
        <li>{'Karpukhin and colleagues, '}<a href="https://arxiv.org/abs/2004.04906">{'Dense Passage Retrieval for Open-Domain Question Answering'}</a>{', EMNLP 2020: in-batch negatives (section 3).'}</li>
        <li>{'van den Oord, Li and Vinyals, '}<a href="https://arxiv.org/abs/1807.03748">{'Representation Learning with Contrastive Predictive Coding'}</a>{', 2018: the InfoNCE loss (section 3).'}</li>
        <li>{'Wang and colleagues, '}<a href="https://arxiv.org/abs/2212.03533">{'Text Embeddings by Weakly-Supervised Contrastive Pre-training'}</a>{' (E5; v2, February 2024): CCPairs, contrastive pre-training, first to beat BM25 zero-shot on BEIR (section 3).'}</li>
        <li>{'Li and colleagues, '}<a href="https://arxiv.org/abs/2308.03281">{'Towards General Text Embeddings with Multi-stage Contrastive Learning'}</a>{' (GTE), 2023: multi-stage contrastive training; a 110M-parameter model beating a commercial API (section 3).'}</li>
        <li>{'Kusupati and colleagues, '}<a href="https://arxiv.org/abs/2205.13147">{'Matryoshka Representation Learning'}</a>{', NeurIPS 2022: the nested loss (section 3 of the paper) and Figure 2 (section 5 here).'}</li>
        <li>{'Muennighoff, Tazi, Magne and Reimers, '}<a href="https://arxiv.org/abs/2210.07316">{'MTEB: Massive Text Embedding Benchmark'}</a>{', EACL 2023: 8 task types, 58 datasets, 112 languages; no method dominates all tasks (section 6).'}</li>
        <li>{'Enevoldsen and colleagues, '}<a href="https://arxiv.org/abs/2502.13595">{'MMTEB: Massive Multilingual Text Embedding Benchmark'}</a>{' (v4, November 2025; ICLR): over 500 tasks in 250+ languages (section 6).'}</li>
        <li><a href="https://github.com/embeddings-benchmark/mteb">{'mteb repository README'}</a>{': '}<C>{'MTEB(eng, v2)'}</C>{', '}<C>{'mteb.get_tasks'}</C>{' and '}<C>{'mteb.evaluate'}</C>{' (section 6).'}</li>
        <li>{'Malkov and Yashunin, '}<a href="https://arxiv.org/abs/1603.09320">{'Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs'}</a>{' (arXiv 1603.09320 v4; IEEE TPAMI 2018): Algorithm 1 line 4 for the level, '}<InlineMath>{'m_L=1/\\ln M'}</InlineMath>{' and Mmax0 = 2M in section 4.1, the neighbour heuristic (Algorithm 4), and Kleinberg’s navigable small worlds as background (section 10).'}</li>
        <li>{'Jégou, Douze and Schmid, '}<a href="https://doi.org/10.1109/TPAMI.2010.57">{'Product Quantization for Nearest Neighbor Search'}</a>{', IEEE TPAMI 33(1), 2011: sub-space codebooks and asymmetric distance computation (section 9).'}</li>
        <li><a href="https://github.com/facebookresearch/faiss/wiki/Special-operations-on-indexes">{'FAISS wiki: special operations on indexes'}</a>{': '}<C>{'remove_ids'}</C>{' for flat, IVF and ID-map indexes (section 11). FAISS 1.15.0 was run for every FAISS number, including '}<C>{'IndexHNSWFlat.remove_ids'}</C>{' raising “not implemented”.'}</li>
        <li><a href="https://github.com/nmslib/hnswlib/blob/master/hnswlib/hnswalg.h">{'hnswlib source, hnswalg.h'}</a>{': with a filter the base-layer search stops only when ef allowed results are held; '}<C>{'markDelete'}</C>{' sets a flag and does not change the graph (section 11).'}</li>
        <li><a href="https://qdrant.tech/documentation/concepts/indexing/">{'Qdrant: indexing'}</a>{', '}<a href="https://qdrant.tech/documentation/ops-optimization/optimizer/">{'optimizer'}</a>{' and '}<a href="https://qdrant.tech/documentation/scaling/distributed_deployment/">{'distributed deployment'}</a>{': filterable HNSW and '}<C>{'full_scan_threshold'}</C>{'; deleted points marked and vacuumed by '}<C>{'deleted_threshold'}</C>{'; fan-out to shards, '}<C>{'shard_key'}</C>{' and replication factor 1 by default (section 11).'}</li>
        <li><a href="https://github.com/pgvector/pgvector">{'pgvector README'}</a>{' (v1.0.0): HNSW defaults '}<C>{'m'}</C>{' = 16 and '}<C>{'ef_construction'}</C>{' = 64, '}<C>{'hnsw.ef_search'}</C>{' 40 by default, filtering advice and iterative index scans on by default for HNSW in 1.0 (section 11).'}</li>
        <li>{'Subramanya and colleagues, '}<a href="https://papers.nips.cc/paper/2019/hash/09853c7fb1d3f8ee67a61b6bf4a7f8e6-Abstract.html">{'DiskANN: Fast Accurate Billion-point Nearest Neighbor Search on a Single Node'}</a>{', NeurIPS 2019: compressed vectors in memory, graph and full vectors on SSD; a billion points with 64 GB of memory (section 11).'}</li>
        <li><a href="https://developers.openai.com/api/docs/guides/embeddings">{'OpenAI embeddings guide'}</a>{': 1,536 and 3,072 default dimensions, the '}<C>{'dimensions'}</C>{' parameter, normalising after manual shortening, about 62,500 pages per dollar for text-embedding-3-small (sections 5 and 12).'}</li>
      </ul>
      <Prose>{'Runnable files: '}<a href={CODE + 'README.md'} download>{'README.md'}</a>{' explains the order in which to run them and '}<a href={CODE + 'data-provenance.md'} download>{'data-provenance.md'}</a>{' describes the docstring corpus and its licence. The corpus is in '}<C>{'stdlib_docs.json'}</C>{' and its embeddings in '}<C>{'vectors.npz'}</C>{'. Each '}<C>{'.stdout.txt'}</C>{' file is the saved output of a run with Python 3.12.8.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{'Ready to continue'}</H2>
      <Prose>{'In brief: an embedding model tokenizes text, encodes it, pools the token vectors into one and normalises it, so that cosine, dot product and distance agree. Contrastive training with InfoNCE and in-batch negatives shapes the space, with the temperature deciding how much hard negatives count; Matryoshka training makes vector prefixes usable. Evaluate models on your own labelled pairs and read benchmark scores per task and per version. Exact search is linear in the corpus; IVF partitions, PQ compresses and HNSW walks a layered graph, each trading recall measured against exact search for time or memory. A vector database adds filtering that must be planned by selectivity, deletes by tombstone and compaction, and shards that fan out and merge; and memory is dominated by the vectors until they are compressed.'}</Prose>
      <Prose>{'You are ready to move on if you can, without the page: trace a sentence to a unit vector and say what pooling and normalising do; compute an InfoNCE loss and say what lowering τ does to the gradient; explain the two meanings of recall@10 and measure each; choose between flat, IVF, IVF + PQ and HNSW for a given size, memory and recall target; plan a filtered query from its selectivity; and estimate an index’s memory and embedding cost.'}</Prose>
      <Prose>{'Next, '}<a href={lesson('graphrag-agentic-rag')}>{'GraphRAG & Agentic RAG'}</a>{' builds on this retrieval layer: instead of one nearest-neighbour search per question, the system follows links between documents or lets the model decide when and what to search again.'}</Prose>
      <Prose>{'To run an index as a maintained collection, '}<a href={lesson('vector-databases', 'core-frameworks')}>{'Vector Databases'}</a>{' covers stable record IDs, filters as permission rules, versioned migrations and deletion.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Embedding Models & Vector Databases',
  slug: 'embedding-models-vector-databases',
  readTime: '~80 min read + 90 min practice',
  content: EmbeddingModelsVectorDbLesson,
};
