import { Prose, H2, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro, LessonTable, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import { TokenizeFigure, PadGridFigure, ShiftBatchFigure, PipelineFigure, ConventionsFigure, WasteFigure } from '../../components/lesson-labs/LmBatchDrawings.jsx';
import { PaddedMaskLab, PackingPolicyLab, MaskedLossLab } from '../../components/lesson-labs/LmBatchLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/lm-batches.css';

const CODE = '/learn-code/lm-batches/';
const Program = ({ file }) => <RemoteCodeBlock source={CODE + file} language="python" title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="lmb-math" role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, anchor = '') => `/learn/path/full-curriculum/${id}?module=large-language-models${anchor ? `#${anchor}` : ''}`;
/** Inline code with break opportunities after . _ / ( = and never inside a word. */
const C = ({ children }) => <code>{String(children).split(/(?<=[._/(=])/).flatMap((part, i) => (i ? [<wbr key={i} />, part] : [part]))}</code>;
const Exercise = ({ title, children, hint, solution }) => <div className="lesson-exercise flow-check" data-lesson-exercise=""><p><strong>{title}</strong> {children}</p><details><summary>Hint</summary><div>{hint}</div></details><details><summary>Worked solution</summary><div>{solution}</div></details></div>;

const SOLUTION_CODE = `import torch
import torch.nn.functional as F

IGNORE, PAD = -100, 0
docs = [[1, 310, 77, 2], [1, 52, 908, 41, 2]]          # BOS ... EOS

def build(docs, width):
    ids, mask, labels = [], [], []
    for d in docs:
        gap = width - len(d)
        ids.append(d + [PAD] * gap)
        mask.append([1] * len(d) + [0] * gap)
        labels.append([IGNORE] + d[1:] + [IGNORE] * gap)   # BOS and padding are not targets
    return torch.tensor(ids), torch.tensor(mask), torch.tensor(labels)

def allowed(mask):
    T = mask.shape[1]
    causal = torch.ones(T, T, dtype=torch.bool).tril()
    return causal[None] & (mask[:, None, :] == 1)

ids, mask, labels = build(docs, 5)
positions = (mask.cumsum(-1) - 1).clamp(min=0)
# With TinyCausalLM from batch_tests.py:
# logits = model(ids, positions, allowed(mask), torch.finfo(torch.float32).min)

def mean_loss(logits, labels):
    nll = F.cross_entropy(logits[:, :-1].transpose(1, 2), labels[:, 1:],
                          ignore_index=IGNORE, reduction="sum")
    return nll / (labels[:, 1:] != IGNORE).sum()

# Test 1, future tokens: change ids[1, 3]; logits[1, :3] must not change.
# Test 2, padding: change a padding slot (ids[0, 4] here; ids[0, 0] in a left-padded
#         copy); logits at real positions and mean_loss must not change.
# Test 3, ignored labels: put any vocabulary ID into labels where they were IGNORE
#         but keep them out of the count; the loss must not change.
# Test 4, batch vs alone: each row's counted NLLs must equal that document run alone.`;

const lmBatches = {
  slug: 'language-model-batches-attention-masks-loss-alignment',
  title: 'Language-Model Batches, Attention Masks & Loss Alignment',
  readTime: '~45 min read + programs and practice',
  content: () => <div className="lesson-flow lmb-lesson">
    <LessonIntro prerequisites="The next-token objective, the causal mask and masked loss from Causal Language Modeling; denominators and accumulation from Mini-Batches, Training Loops & Gradient Accumulation. We refresh each operation where we use it. The programs use Python 3.12 with NumPy and PyTorch; one also uses Hugging Face Transformers with GPT-2 weights already on disk." exampleKind="Python + batch tensors, mask matrices and loss counts">
      <p>Two real sentences go into one training batch. You will build every tensor the model receives, decide which positions each prediction may read, decide which predictions count, and test that nothing leaked. First pass: sections 1–8 with the three labs, then the test programs in section 9. Section 10 is a diagnosis reference to return to.</p>
    </LessonIntro>

    <H2>1. Two documents, one rectangle</H2>
    <Prose>A language model learns from many documents at once. A GPU multiplies rectangular tensors, but documents have different lengths. Somewhere between the text and the model, a few lines of data code decide what each prediction is allowed to see and which predictions are graded. A mistake there does not crash anything. It quietly trains a different task.</Prose>
    <Prose>We will follow two short excerpts from Chapter I of <em>Alice's Adventures in Wonderland</em> through that code: the White Rabbit's <q>Oh dear!</q> and Alice's <q>Dinah my dear!</q>. The GPT-2 tokenizer splits them into these pieces.</Prose>
    <TokenizeFigure />
    <Prose>Document A has three tokens and document B has six. Notice three facts that the rest of the lesson depends on. First, <q>Dinah</q> is split into <C>D</C>, <C>in</C> and <C>ah</C>: tokens are pieces, not words. Second, the token <C>!</C> has ID 0. Zero is an ordinary vocabulary entry here, so an ID can never tell us whether a cell is padding. Third, the tokenizer adds nothing at either end. Our pipeline appends GPT-2's end-of-text token, <C>{'<|endoftext|>'}</C> with ID 50256, written EOS below, so the model can learn where a document stops.</Prose>
    <Prose>GPT-2 has no beginning-of-sequence token and no padding token. That fixes the conventions for this lesson, and every batch we build states them: <strong>no BOS; EOS appended to each document; a document's first token is context only, never a target; padding reuses ID 50256</strong>. Models such as Llama do prepend a BOS token, and then the first content token becomes a target predicted from BOS. Practice 1 uses that convention. Whatever the tokenizer, write these four decisions down before building a batch.</Prose>

    <H2>2. Pad to a rectangle and record which cells are real</H2>
    <Prose>To stack the documents we extend the shorter one to length 7. The added cells are <strong>padding</strong>. A second tensor, the <strong>attention mask</strong> in Hugging Face's sense, holds 1 for a real token and 0 for padding.</Prose>
    <PadGridFigure />
    <Prose>Read row 0 from the left: the four real cells of document A, then three padding cells. Their ID is 50256 because GPT-2 code usually sets the padding token equal to EOS. Cell 3 and cell 4 therefore hold the same integer, yet cell 3 is a real EOS that must be learned and cell 4 is filler that must be ignored. Only the mask row distinguishes them. Throughout the lesson, padding is decided by <em>position</em>, read from this mask, never by comparing an ID with the padding ID.</Prose>
    <Prose>Padding at the end of a row is <strong>right padding</strong>. Its alternative, padding at the start, matters for positions and for generation; section 5 returns to it. Padding has a cost: 3 of these 14 cells, about 21%, carry no text. Section 7 removes that waste by packing.</Prose>

    <H2>3. Align every slot with its target</H2>
    <Prose>In <a href={lesson('causal-language-modeling-next-token-prediction', '2-let-the-text-provide-its-targets')}>Causal Language Modeling</a> a single sequence was shifted: the input at position i predicts the token at position i+1. In a batch the same shift runs along every row, and it meets the padding.</Prose>
    <ShiftBatchFigure />
    <Prose>Each upper cell is a <strong>prediction slot</strong>: the model's output at that position. The arrow brings the next position's label down beneath it as its target. In row 0, slot 0 reads <C>Oh</C> and is scored against <C>␣dear</C>; slot 2 reads <C>!</C> and is scored against EOS. Slots 3, 4 and 5 sit at EOS or padding, and their targets are padding, so they carry the label −100, the value PyTorch's cross-entropy skips by default. Row 1 has no padding and six counted slots. The batch has 2 × 6 = 12 slots and <strong>9 counted targets</strong>: 3 + 6, which is the number of tokens minus one per document.</Prose>
    <Prose>The labels live in a tensor of the same length as the inputs. Hugging Face causal language models take it that way and perform the shift inside the model: logits at slots 0…T−2 are compared with labels 1…T−1. Our labels therefore hold the token ID where a token is a target and −100 where it is not: at every padding position and at each document's first token, which nothing precedes. Shift once. If the data code already sliced <C>labels[1:]</C> and the model shifts again, every slot learns to predict two tokens ahead and the loss still looks reasonable.</Prose>
    <MathBlock label="Counted mean loss over a batch">{String.raw`\mathcal L=\frac{\sum_{b,i} w_{bi}\,\ell_{bi}}{\sum_{b,i} w_{bi}}`}</MathBlock>
    <Prose>Here b is the row, i the slot, <InlineMath>{String.raw`\ell_{bi}=-\ln p_\theta(y_{b,i+1})`}</InlineMath> the negative log probability, in nats, that slot i assigns to its target given the keys it may read, and the weight <InlineMath>{String.raw`w_{bi}`}</InlineMath> is 1 when the label <InlineMath>{String.raw`y_{b,i+1}`}</InlineMath> is a token ID and 0 when it is −100. The denominator is the number of counted targets, 9 here, not the number of slots or cells. The program below builds every tensor in this section and the next four with plain Python and NumPy. Read <C>pad_batch</C> first: it sets the mask, the position IDs and the labels from positions alone.</Prose>
    <Program file="batch_builder.py" />
    <Prose>Run <C>python batch_builder.py</C>. Its first block prints the right-padded batch you have just drawn. The model is not involved: every decision so far is made before the forward pass.</Prose>
    <Output file="batch_builder.py.stdout.txt" />
    <Prose>Those four tensors travel separately. The drawing places them in the pipeline.</Prose>
    <PipelineFigure />
    <Prose>The collator, the function that turns a list of examples into one batch, owns every decision in this lesson. The model consumes the attention mask and position IDs; only the loss reads the labels. That split is the reason two separate masks exist.</Prose>

    <H2>4. Two masks, two jobs</H2>
    <Prose>The labels decide which slots are <em>graded</em>. A different question is what each slot may <em>read</em>. In self-attention a query position takes a weighted average over key positions, with weights from a softmax over their scores (the <a href={lesson('self-attention-multi-head-attention')}>self-attention lesson</a> builds this). A causal model allows key j for query i only when j ≤ i; that is the triangle from the <a href={lesson('causal-language-modeling-next-token-prediction', '3-predict-every-position-without-seeing-tomorrow')}>causal-mask section</a>. A padded batch adds a second rule: a key must be a real token. Combining the two gives one allowed pattern per row.</Prose>
    <MathBlock label="Allowed keys for query i in row b">{String.raw`a_{bij}=[\,j\le i\,]\cdot m_{bj}`}</MathBlock>
    <Prose>Here <InlineMath>{String.raw`m_{bj}`}</InlineMath> is the attention-mask entry of key j. The lab draws that pattern as a matrix for one row: each matrix row is a query position, each column a key position, and a filled cell means the query may read that key. The column on the far side of the matrix is the target that query's slot is scored against. Which positions may a slot read, and which slots contribute to the loss?</Prose>
    <PaddedMaskLab />
    <Prose>Start with right padding and row 0. Query 2 reads keys 0–2 and its target, EOS, counts. Step down to query 4: it sits on padding, its row still reads the four real keys, and its target is −100. Its output is computed and then thrown away. Now switch row 0 to <strong>left</strong> padding. The real tokens move to columns 3–6 and queries 0, 1 and 2 have <strong>no allowed key</strong> at all: the causal rule leaves them only earlier columns, and those are padding. Row 1 has no padding, so both sides draw the same plain triangle.</Prose>
    <Prose>An empty row is not harmless. Attention adds the mask to the scores before the softmax, filling blocked cells with a very negative value. With −∞ in every cell of a row, the softmax computes 0/0 and returns NaN. In section 9's test program those NaN outputs sit only in ignored slots, so the printed loss stays finite, 11.007351 nats, but the backward pass carries NaN into the gradients and the next update would corrupt every weight. Filling with the most negative <em>finite</em> number of the dtype, written <C>torch.finfo(dtype).min</C>, gives the same loss and finite gradients. Hugging Face's mask builders use that value.</Prose>
    <Prose>Keep the two masks apart in your head. The attention mask changes what a representation can contain; the loss mask (the −100 labels) changes which outputs are charged. <a href={lesson('supervised-fine-tuning-sft')}>Supervised fine-tuning</a>, for example, often keeps the prompt fully readable while giving its positions the label −100, so only the response is learned.</Prose>

    <H2>5. Left padding moves the positions</H2>
    <Prose>Why would anyone pad on the left? For generation. A decoder-only model generates by appending to the last position of each row. With right padding, the last position of row 0 is padding, and the model would continue from filler. Hugging Face's generation guide therefore tells you to set <C>padding_side="left"</C> for batched prompts. Training batches are usually padded on the right, but the same model code serves both, so left padding has to be correct too.</Prose>
    <Prose>Left padding moves the real tokens to the right, and GPT-2 adds a learned vector for each absolute position. If positions simply run 0…6, document A's <C>Oh</C> sits at position 3 instead of 0, and the model sees a different input. The lab's p row shows the fix: count only real tokens.</Prose>
    <MathBlock label="Position IDs that count real tokens">{String.raw`p_{bi}=\sum_{j\le i} m_{bj}-1`}</MathBlock>
    <Prose>The sum counts the real tokens up to position i, so the first real token gets position 0 on either side. Left padding would give its own cells −1, so they are clamped to 0, a value nothing reads. On pretrained GPT-2, document A's three slot losses are 10.4586, 3.1259 and 6.3405 nats alone. Left-padded with default positions 0…6 they become 13.9055, 6.7742 and 8.5040. With the counted positions they are identical to the document alone. The damage is largest for learned absolute positions like GPT-2's. Rotary position embeddings (RoPE) make each attention score depend on the difference between two positions, so a common offset cancels in exact arithmetic; pass the counted position IDs anyway, so the batch means the same thing whichever model reads it.</Prose>
    <Prose>Left padding also moves a label. Document A's first token, <C>Oh</C>, now follows a padding slot, so slot 2 would be "scored" on predicting <C>Oh</C> from nothing. That is why our labels mark each document's first token −100 on either side: the rule is positional, not a side effect of where padding happens to fall.</Prose>

    <H2>6. One mask, several spellings</H2>
    <Prose>The allowed pattern is a fact about the batch. Libraries spell it in incompatible ways, and copying a mask from one API into another can invert it silently. Here is one 4-token row, the last position padding, in the three spellings you will meet most.</Prose>
    <ConventionsFigure />
    <Prose>PyTorch's <C>scaled_dot_product_attention</C> reads a boolean <C>True</C> as "this element takes part in attention". PyTorch's <C>nn.MultiheadAttention</C> reads <C>True</C> in its <C>attn_mask</C> and <C>key_padding_mask</C> as "not allowed". A float mask is added to the scores, so 0 allows and a very negative value blocks. Hugging Face's two-dimensional <C>attention_mask</C> uses 1 for keep and 0 for padding, and the model expands it.</Prose>
    <Prose>The danger is that a wrong spelling still runs. In the GPT-2 program of section 9, a boolean document mask passed to the model's <C>sdpa</C> attention reproduces document B's losses exactly, the document that program compares. The same boolean tensor passed to its <C>eager</C> attention, which adds whatever mask it is given to the scores, adds 1 and 0 instead of 0 and a large negative number. Nothing is blocked, and document B's losses change, for example from 3.8688 to 6.9458 nats at its second slot. A test that compares a batched result with each document alone catches this immediately; reading the code rarely does.</Prose>
    <LessonTable caption="Where each spelling appears" headers={['Interface', 'Shape', 'Allowed key is', 'Blocked key is']} rows={[
      [<>Hugging Face <C>attention_mask</C></>, 'batch × keys', '1', '0'],
      [<><C>F.scaled_dot_product_attention</C> boolean <C>attn_mask</C></>, 'broadcast to batch × heads × queries × keys', 'True', 'False'],
      [<><C>nn.MultiheadAttention</C> <C>attn_mask</C> or <C>key_padding_mask</C></>, 'queries × keys, or batch × keys', 'False', 'True'],
      ['Float (additive) mask', 'broadcast to the scores', '0', <>very negative, e.g. <C>finfo.min</C></>],
    ]} />

    <H2>7. Pack documents under an explicit boundary policy</H2>
    <Prose>Padding spent 3 of 14 cells on nothing. Real corpora are worse: Krell and colleagues report that up to half of the tokens in common NLP datasets can be padding at fixed lengths. <strong>Packing</strong> concatenates documents into one row instead.</Prose>
    <WasteFigure />
    <Prose>Packing removes the waste but raises a question that padding never asked: may document B read document A? There are two deliberate answers. In the <strong>one-stream</strong> policy, the packed row is treated as one long text: B's tokens attend to A, positions continue from 0 to 10, and the slot from A's EOS to B's first token is a scored target. nanoGPT prepares its data this way: each document is tokenized, an end-of-text token is appended, everything is concatenated, and training windows are cut at random offsets. In the <strong>separate-documents</strong> policy, each query may read only keys of its own document, positions restart at each document, and the cross-document slot is labelled −100.</Prose>
    <MathBlock label="Allowed keys with document identity">{String.raw`a_{ij}=[j\le i]\,[d_i=d_j]`}</MathBlock>
    <Prose>Here <InlineMath>{'d_i'}</InlineMath> is the document of position i. The extra factor turns the single triangle into a block-diagonal set of triangles. What does one packed slot read under each policy, and which targets count? Choose a policy and a query and compare what it reads, its position ID and whether its target counts.</Prose>
    <PackingPolicyLab />
    <Prose>Under one stream, query 5 (<C>in</C>, in document B) reads keys 0–5, including all of <q>Oh dear!</q>, and the policy scores 10 targets over 66 allowed cells. Under separate documents it reads keys 4–5, the policy scores 9 targets over 38 cells, and query 3 shows the boundary: A's EOS may read only document A, and its target <C>D</C> is ignored. The measured line in the readout is the cautionary one. Reading document A <em>lowers</em> B's loss on GPT-2, from 33.9947 to 30.4614 nats, a net drop of 3.53. The slots predicting <C>␣dear</C> and <C>!</C>, which have just appeared in document A, drop by 0.93 and 1.71 nats; other slots rise or fall. A lower loss is not evidence that a batch is right; here it is evidence that information crossed a boundary.</Prose>
    <Prose>Which policy is right is a modelling decision, not a bug fix. Many pretraining pipelines used the stream for simplicity. Meta's Llama 3 report states that its pretraining used an attention mask preventing attention between documents in the same sequence, and found it important for continued pretraining on very long sequences. Zhao and colleagues report that intra-document causal masking improves language modelling and downstream results over plain concatenation. What is never acceptable is an accident: positions that restart while attention still crosses the boundary give neither policy. Section 9's GPT-2 run shows exactly that state, positions reset with no document mask, and B's losses match neither the stream nor B alone.</Prose>
    <Prose>Efficient kernels avoid materialising the 11 × 11 matrix. Variable-length attention, such as FlashAttention's varlen interface, receives the flat row plus <strong>cumulative sequence lengths</strong>: offsets 0, 4 and 11, marked under the packed row in the padding drawing; the lab draws the boundary at 4 as a dashed line. Hugging Face's flattening collator produces this format: it concatenates a mini-batch into one row, restarts <C>position_ids</C> at 0 for each sequence and writes −100 into the first label of each sequence, which is our separate-documents labelling. Whether the attention is actually separated depends on the attention implementation that consumes those positions, so test it rather than assume it.</Prose>

    <H2>8. Compute the masked loss by hand</H2>
    <Prose>The batch is now correct. The last decision is the division. These are GPT-2's real slot losses for the right-padded batch, three counted in row 0 and six in row 1, shown to three decimals. Which slots belong in the numerator, and which in the denominator?</Prose>
    <MaskedLossLab />
    <Prose>Start with the counted targets: 19.926 + 33.994 = 53.920 nats over 9 targets is 5.991 nats per target. The GPT-2 program prints 5.991071 from the explicit sum and 5.991068 from the library's own loss; the last digits differ only because the library works in float32. Counting every slot keeps the same numerator but divides by 12, giving 4.493: padding makes the model look better without teaching it anything. Removing padding by ID deletes both EOS targets, because EOS shares the padding ID, and the run never learns to stop. Averaging the two row means gives 6.154 and lets the short row's targets count double.</Prose>
    <Prose>When a group of batches is accumulated before one update, the same rule extends across them: add the NLL sums and the counted targets of the whole group, then divide once. <a href={lesson('mini-batches-training-loops-gradient-accumulation', '5-what-is-one-unit-of-influence')}>Mini-Batches, section 5</a> works through that accumulation, including the <C>num_items_in_batch</C> argument Hugging Face's trainer passes for it.</Prose>

    <H2>9. Test the batch before training</H2>
    <Prose>Every error in this lesson leaves the program running and the loss finite. So the batch needs tests that check its promises directly. Each test compares two quantities that must be equal if the construction is right, and pairs it with a control that must differ, so a test that cannot fail is noticed.</Prose>
    <LessonTable caption="Structural tests for a language-model batch" headers={['Promise', 'Test', 'Control that must differ']} rows={[
      ['No future leakage', 'Change a later token; earlier logits are unchanged', 'Logits at and after the change do move'],
      ['Padding is invisible', 'Change padding IDs; real logits and the loss are unchanged', '—'],
      ['Ignored labels do not count', 'The mean equals the counted sum divided by the counted number', 'Counting padding slots changes the mean'],
      ['Batching changes nothing', "Each row's counted losses equal its document run alone", 'Left padding with default positions differs'],
      ['The boundary policy holds', 'Separate documents: B in the packed row equals B alone', 'One stream: B differs'],
    ]} />
    <Prose>The first program runs these tests on a tiny causal model written from scratch: token and learned position embeddings, one attention layer with an explicit mask, and an output head. Its weights are random and untrained, because the tests concern the batch, not language quality. The mask is added before the softmax, and <C>blocked_value</C> chooses the fill for blocked cells.</Prose>
    <Program file="batch_tests.py" />
    <Prose>Run <C>python batch_tests.py</C> beside <C>batch_builder.py</C>. Each PASS line states what was expected, equality or a difference, and prints the largest absolute difference. Differences near 10⁻⁶ are float32 rounding. The last two lines are the empty-row experiment from section 4.</Prose>
    <Output file="batch_tests.py.stdout.txt" />
    <Prose>The library program checks the same contract on pretrained GPT-2 through Hugging Face Transformers, using weights already stored on the machine. It shows the library's own conveniences and where they bite: the tokenizer's attention mask, the model's internal shift, the standard causal-language-modeling collator, left padding, and packed rows under five combinations of attention implementation, mask spelling and positions.</Prose>
    <Program file="gpt2_batch_check.py" />
    <Prose>Run <C>python gpt2_batch_check.py</C> with <C>HF_HUB_OFFLINE=1</C> set. Block 3 is the trap from section 2 in library form: the standard collator for causal language modeling, created with <C>mlm=False</C>, replaces every label equal to the padding ID with −100, and with padding equal to EOS that removes both genuine EOS targets, leaving 7. A collator that marks padding by position, as ours does, keeps them. Block 5 contains the five packing runs discussed in sections 6 and 7.</Prose>
    <Output file="gpt2_batch_check.py.stdout.txt" />
    <Prose>This output came from Python 3.12.8, PyTorch 2.6.0 and Transformers 5.5.4 on a CPU. Other versions can differ in the last printed digit, and library defaults (which collator masks what, how a packed row is detected) change between releases. That is one more reason to keep the tests: they check the batch you actually built, under the versions you actually run.</Prose>

    <H2>10. Diagnose a batch from its symptoms</H2>
    <Prose>Most batch errors have no single loss-curve signature, but each one fails a specific structural test. Use this table when a run behaves strangely, or before the first long run on a new pipeline.</Prose>
    <LessonTable caption="Batch errors and the test that exposes each" headers={['Error', 'What goes wrong', 'Test that fails']} rows={[
      ['Labels shifted in the collator and again in the model', 'Every slot predicts two tokens ahead', 'Print the first few literal input–target pairs'],
      ['Padding chosen by ID while PAD equals EOS', 'Genuine EOS targets vanish; generation never learns to stop', 'Count EOS targets per row'],
      ['Padding slots in the denominator', 'Loss looks lower; batches with more padding count less', 'Mean equals counted sum ÷ counted number'],
      ['Left padding with default positions', 'Learned absolute positions shift, so results depend on batch partners (rotary: only rounding changes)', 'Batch versus document alone'],
      ['Blocked cells filled with −∞', 'Rows with no allowed key produce NaN; gradients become NaN', 'Gradients are finite after one backward pass'],
      ['Mask spelling inverted or added as 0/1', 'Blocked keys become readable', 'Batch versus document alone; padding-ID change'],
      ['Positions restarted without a document mask', 'Attention crosses documents while positions pretend it does not', 'Packed separate documents versus alone'],
      ['Cross-document target left in the labels', 'A document is trained to predict an unrelated next document', 'Count targets per packed row'],
    ]} />
    <Prose>Two habits catch most of the table. Print a few literal rows (tokens, mask, positions, labels) for every new pipeline. And keep one batch-versus-alone comparison in the test suite, because almost every error above changes it.</Prose>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>Practice: build, mask, count and diagnose</H2>
      <Exercise title="1. A batch with BOS." hint={<p>Write each row's cells first, then mark the positions that are padding or have nothing before them. With BOS, the first content token does have a predecessor.</p>} solution={<>
        <p>Row 0: input_ids <C>[1, 310, 77, 2, 0]</C>, attention_mask <C>[1, 1, 1, 1, 0]</C>, labels <C>[−100, 310, 77, 2, −100]</C>. Row 1: input_ids <C>[1, 52, 908, 41, 2]</C>, attention_mask all 1, labels <C>[−100, 52, 908, 41, 2]</C>.</p>
        <p>BOS is never a target because nothing precedes it; the first content token is a target predicted from BOS. Row 0 counts 3 targets (310, 77, EOS) and row 1 counts 4, so 7 of the 8 slots count. Here PAD (0) differs from EOS (2), so masking padding by ID would happen to give the same labels, but the positional rule is the one that survives a change of tokenizer.</p>
      </>}>A tokenizer uses BOS = 1, EOS = 2 and a separate PAD = 0. Two documents tokenize, with BOS and EOS added, to <C>[1, 310, 77, 2]</C> and <C>[1, 52, 908, 41, 2]</C>. Right-pad them to length 5 and write input_ids, attention_mask and same-length labels for a model that shifts internally. How many targets count?</Exercise>
      <Exercise title="2. The same batch, padded on the left." hint={<p>Count real tokens from the left to get each position; then apply the causal rule and the key rule to the first query.</p>} solution={<>
        <p>Row 0 becomes input_ids <C>[0, 1, 310, 77, 2]</C>, attention_mask <C>[0, 1, 1, 1, 1]</C>, position_ids <C>[0, 0, 1, 2, 3]</C> and labels <C>[−100, −100, 310, 77, 2]</C>. Row 1 is unchanged.</p>
        <p>Query 0 of row 0 has no allowed key: it may read only key 0, which is padding. Its slot is scored against label 1, which is −100 (BOS), so it is ignored, but its attention row must be filled with a finite value to avoid NaN. With positions 0…4, BOS would sit at position 1 and every real token one place later than when the document runs alone. Both rows now end on a real token, which is what generation needs.</p>
      </>}>Pad the batch of practice 1 on the left instead. Write row 0's input_ids, attention_mask, position_ids and labels. Which query of row 0 has no allowed key, and what happens to its target? What would go wrong with positions 0…4?</Exercise>
      <Exercise title="3. Four ways to divide." hint={<p>Add each row's counted losses first. Each wrong rule changes either the numerator, the denominator or the weighting of rows.</p>} solution={<>
        <p>Counted sums: row 0 is 2.0 + 1.5 + 0.5 = 4.0 over 3 targets; row 1 is 1.0 + 3.0 + 2.0 + 2.5 + 1.5 = 10.0 over 5. (a) The correct mean is 14.0 / 8 = 1.75 nats. (b) Counting all 10 slots gives 14.0 / 10 = 1.4. (c) Dropping the two final targets gives (4.0 − 0.5 + 10.0 − 1.5) / 6 = 12.0 / 6 = 2.0. (d) Row means are 4.0 / 3 ≈ 1.3333 and 2.0, averaging to about 1.6667.</p>
        <p>Only (a) gives every counted target the same weight. (b) rewards padding, (c) removes the stopping signal, and (d) gives each of row 0's targets weight 1/6 but each of row 1's weight 1/10.</p>
      </>}>A batch has two rows of 5 slots. Row 0's slot losses are 2.0, 1.5 and 0.5 nats, then two ignored slots; row 1's are 1.0, 3.0, 2.0, 2.5 and 1.5, all counted. Each row's last counted target is EOS, and PAD equals EOS. Compute (a) the correct mean, (b) the mean with every slot in the denominator, (c) the mean after removing labels equal to the padding ID, and (d) the mean of row means.</Exercise>
      <Exercise title="4. Pack three documents." hint={<p>List the 9 positions with their document first. A triangle of n tokens has n(n+1)/2 cells.</p>} solution={<>
        <p>Cumulative sequence lengths are <C>[0, 3, 5, 9]</C>. Position IDs restart: 0, 1, 2, 0, 1, 0, 1, 2, 3. Labels are −100 at positions 0, 3 and 5, the first token of each document. The counted targets are 2 + 1 + 3 = 6. The allowed cells are 6 + 3 + 10 = 19.</p>
        <p>Key 4 is the second token of the second document, so under separate documents only query 4 reads it. As one stream, the row allows 9 × 10 / 2 = 45 cells, scores 8 targets (every slot), and queries 4 through 8 read key 4.</p>
      </>}>Three documents of 3, 2 and 4 tokens (no BOS, EOS included) are packed into one row of 9 under the separate-documents policy. Give the cumulative sequence lengths, the position IDs, which positions get label −100, the number of counted targets and the number of allowed query–key cells. Which queries read key 4? Repeat the counts for one stream.</Exercise>
      <Exercise title="5. Read the test report." hint={<p>Ask which rows of the attention matrix can contain a padding key that is not in the future of the query.</p>} solution={<>
        <p>The attention code applies the causal rule but not the key-padding rule. With right padding every padding key lies after every real query, so the causal triangle already hides it, and the right-padded tests pass. With left padding the padding keys come <em>before</em> the real tokens, so real queries read them, and their content changes the logits.</p>
        <p>Fix: combine the masks, <C>allowed = causal[None] &amp; (attention_mask[:, None, :] == 1)</C>, and keep the left-padded tests in the suite. A suite with only right-padded fixtures could not see this bug.</p>
      </>}>A colleague's tests report: future-token test PASS; right-padded batch equals documents alone PASS; padding-ID test on right-padded rows PASS; but on left-padded rows, changing the padding IDs changes the logits at real positions, even with position IDs counted correctly. What is missing from the attention mask, and why did the right-padded tests not notice?</Exercise>
      <Exercise title="6. Build a tested two-document batch." hint={<p>Reuse the four tensors from practice 1. Write the builder, the allowed pattern and the masked mean first; then write each test as an equality between two runs, plus a control that must differ.</p>} solution={<>
        <p>A complete answer builds the tensors by position, combines the causal and key masks, uses an explicit counted denominator and runs four tests. Success criteria: changing a later token leaves earlier logits unchanged; changing padding IDs leaves real logits and the loss unchanged; labels at ignored positions can hold any value without changing the loss; each row's counted losses equal its document alone. One possible skeleton:</p>
        <CodeBlock language="python" filename="batch_test_skeleton.py">{SOLUTION_CODE}</CodeBlock>
        <p>Run the tests with the model from <C>batch_tests.py</C> (it accepts any vocabulary IDs below 50257), then break the batch on purpose, for example by deleting the key-padding term, and confirm that test 2 fails on a left-padded copy.</p>
      </>}>Using the documents of practice 1, write a function that builds the batch, an allowed-key pattern, a masked mean loss and tests showing that no future token leaks and that ignored labels do not alter the mean loss. State your success criteria.</Exercise>
    </section>

    <Sources alternatives={<ul>
      <li><a href="https://huggingface.co/docs/transformers/glossary">Hugging Face Transformers — Glossary</a>. Short definitions of attention mask, input IDs, labels (with −100) and position IDs, with tokenizer output. Read alongside sections 2–3; it uses BERT examples, so its special tokens differ from GPT-2's.</li>
      <li><a href="https://huggingface.co/blog/packing-with-FA2">Hugging Face — Improving training efficiency through packing with Flash Attention 2</a> (August 2024). How the flattening collator and position IDs replace padding, with measured throughput on several models. After section 7; it covers FlashAttention 2 only.</li>
      <li><a href="https://github.com/karpathy/nanoGPT">Andrej Karpathy — nanoGPT</a>. A compact training repository whose data preparation concatenates documents with an end-of-text token and samples fixed-length windows: the one-stream policy in working code. Read <C>data/openwebtext/prepare.py</C> and <C>get_batch</C> in <C>train.py</C> after section 7.</li>
      <li><a href="https://cs336.stanford.edu/spring2025/">Stanford CS336 — Language Modeling from Scratch</a> (spring 2025). A full course whose first assignment builds a tokenizer, a Transformer language model and its training loop; useful for practising this lesson's batch construction inside a complete system.</li>
    </ul>}>
      <li><a href="https://docs.pytorch.org/docs/2.6/generated/torch.nn.functional.scaled_dot_product_attention.html">PyTorch 2.6 — scaled_dot_product_attention</a>. A boolean mask's True means the element takes part in attention; a float mask is added to the scores.</li>
      <li><a href="https://docs.pytorch.org/docs/2.6/generated/torch.nn.MultiheadAttention.html">PyTorch 2.6 — nn.MultiheadAttention</a>. For binary <C>key_padding_mask</C> and <C>attn_mask</C>, True means the key is ignored or the position is not allowed.</li>
      <li><a href="https://huggingface.co/docs/transformers/llm_tutorial">Hugging Face Transformers — Text generation</a>. Batched prompts for decoder-only models are padded on the left, because models are not trained to continue from padding.</li>
      <li><a href="https://arxiv.org/abs/2107.02027">Krell, Kosec, Perez and Fitzgibbon (2021), Efficient Sequence Packing without Cross-contamination</a>. Up to 50% of tokens can be padding in common datasets; packing must avoid cross-contamination in self-attention.</li>
      <li><a href="https://arxiv.org/abs/2402.13991">Zhao et al. (2024), Analysing the Impact of Sequence Composition on Language Model Pre-Training</a>. Intra-document causal masking removes distraction from earlier documents and improves results over plain causal masking of concatenated documents.</li>
      <li><a href="https://arxiv.org/abs/2407.21783">Llama Team, Meta (2024), The Llama 3 Herd of Models</a>, section 3.2. Pretraining used an attention mask preventing self-attention between documents in one sequence; important for continued pretraining on very long sequences.</li>
    </Sources>
    <section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>Readiness and the next question</H2>
      <Prose>You are ready to move on when you can take any two documents and a tokenizer's special tokens, write the four batch tensors by hand, say which keys each query may read under padding and packing, count the targets that belong in the denominator, and name the test that would catch each mistake in section 10. The next lesson, <a href={lesson('train-evaluate-document-a-small-language-model')}>Train, Evaluate &amp; Document a Small Language Model</a>, puts this batch inside a complete experiment: a frozen corpus and split, training and resuming, held-out likelihood against a baseline, and a written report.</Prose>
      <Prose>In one sentence each: the attention mask decides what a slot may read; the labels decide which slots are graded; the denominator counts graded slots; a packing policy is a decision about what documents may read; and a batch is right only when tests that could fail have passed.</Prose>
    </section>
  </div>,
};
export default lmBatches;
