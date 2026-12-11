// Context window extension for RoPE models: why they fail past the trained length,
// Position Interpolation, base change (NTK-aware) and dynamic scaling, YaRN, and the
// recipes used by released models. Drawings and labs: ContextExtensionFigures.jsx and
// ContextExtensionLabs.jsx; exact models: src/learn/data/context-extension-models.js;
// programmes: public/learn-code/context-window-extension/.
import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { DynamicCacheFigure, NeighbourFigure, RecipesFigure, RotaryPairsFigure, WavelengthFigure } from '../../components/lesson-labs/ContextExtensionFigures.jsx';
import { AngleLab, MultiplierLab, TemperatureLab } from '../../components/lesson-labs/ContextExtensionLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/context-extension.css';

const CODE = '/learn-code/context-window-extension/';
const link = id => `/learn/path/full-curriculum/${id}`;
const POSITIONS = link('positional-encodings-sinusoidal-learned-rope-alibi?module=deep-learning-fundamentals');
const ATTENTION = link('self-attention-multi-head-attention?module=deep-learning-fundamentals');
const KV_CACHE = link('kv-cache-memory-management?module=large-language-models');
const LONG_MODELS = link('long-context-sequence-models-transformer-xl-griffin-perceiver?module=deep-learning-fundamentals');
const RING = link('ring-attention-sequence-parallelism?module=deep-learning-fundamentals');
const SPARSE = link('sparse-linear-attention-variants?module=deep-learning-fundamentals');
const RAG = link('retrieval-augmented-generation-rag?module=large-language-models');

/** An identifier in code type that may break only after . _ : / - */
function Id({ children }) {
  const parts = String(children).split(/(?<=[_:/-])|(?<=\.)(?!\d)/);
  return <code>{parts.map((part, index) => <span key={index}>{part}{index < parts.length - 1 && <wbr />}</span>)}</code>;
}
const Eq = ({ children }) => <div className="neural-equation"><MathBlock>{children}</MathBlock></div>;
const Program = ({ file, title }) => <RemoteCodeBlock source={CODE + file} filename={file} language={file.endsWith('.py') ? 'python' : 'text'} title={title} />;

function Practice({ number, title, children, hint, solution }) {
  return <section className="cwe-practice" data-lesson-exercise>
    <H3>{`${number}. ${title}`}</H3>
    {children}
    <details><summary>Hint</summary>{hint}</details>
    <details><summary>Worked solution</summary>{solution}</details>
  </section>;
}

const qwenConfig = `{
  "rope_scaling": {
    "rope_type": "yarn",
    "factor": 4.0,
    "original_max_position_embeddings": 32768
  }
}
`;

function ContextExtensionLesson() {
  return <div className="lesson-flow cwe-lesson">
  <section>
    <Prose>{"A model was trained on documents of at most 4096 tokens. Someone hands it a 30,000-token contract. Nothing in the code refuses the input: the rotary formula accepts position 29,999 as happily as position 9. Yet the output turns to nonsense long before the end. This lesson explains what the model meets at those positions, and how a few changes to one frequency formula, usually with a short period of further training, let the same weights read much longer inputs."}</Prose>

    <Prose opening="summary"><strong>{"You will learn to"}</strong>{" explain which rotary pairs see unfamiliar angles past the trained length and why attention spreads out over more keys; compute the frequencies produced by Position Interpolation, base change (NTK-aware scaling), dynamic scaling, YaRN and the llama3 rule; check your own implementation against the functions in Hugging Face transformers; read a model's extension settings; and plan an evaluation that separates “accepts the input” from “uses the input”."}</Prose>

    <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={POSITIONS}>{"Positional Encodings (Sinusoidal, Learned, RoPE, ALiBi)"}</a>{" teaches the rotary method (RoPE) itself: pairs of query and key numbers turned by position times a frequency, so that a score depends on the distance between positions. Its §8 gives a first geometric look at the rules studied here; this lesson asks why they are needed, derives and checks them, and follows them into released models. "}<a href={ATTENTION}>{"Self-Attention & Multi-Head Attention"}</a>{" supplies queries, keys, scores and the softmax. "}<a href={KV_CACHE}>{"KV-Cache & Memory Management"}</a>{" explains the stored keys and values that one section and one practice task use."}</Prose>

    <Prose opening="route"><strong>{"First pass:"}</strong>{" read sections 1–4, run the programme in section 5 and try practice tasks 1–4. Sections 6 and 7 connect the rules to released models and to evaluation; tasks 5 and 6 use them."}</Prose>
  </section>

  <span id="1-why-rope-models-fail" aria-hidden="true" />
  <H2>{"1. Why a RoPE model fails past its trained length"}</H2>

  <H3>{"The object: pairs that turn at different speeds"}</H3>

  <Prose>{"Start with the object every rule in this lesson edits. One attention head's query has, in our running example, 32 numbers that RoPE rotates. They form 16 pairs. Pair "}<M>{"i"}</M>{" turns by "}<M>{String.raw`\theta_i`}</M>{" radians per position. The drawing colours three pairs and shows the key at position 4 (dashed) and the query at position 10 (solid), both starting from the same direction for simplicity."}</Prose>

  <RotaryPairsFigure />

  <Prose>{"Pair 0 turns one radian per position, so six positions apart its query and key differ by 6 radians, almost a full turn. Pair 8 turns 0.01 radians per position: the same six positions move it by 0.06 radians, hardly visible. Pair 15 barely moves at all over six positions. Fast pairs resolve neighbours; slow pairs are the only ones that can tell 3000 positions from 300. The frequencies are"}</Prose>

  <Eq>{String.raw`\theta_i=b^{-2i/d}`}</Eq>

  <Prose>{"for pairs "}<M>{String.raw`i=0,1,\dots,d/2-1`}</M>{", with rotary width "}<M>{"d=32"}</M>{" and base "}<M>{"b=10000"}</M>{" here. Real heads are usually wider (128 numbers, 64 pairs), but the behaviour is the same. Rotating the query by "}<M>{String.raw`m\theta_i`}</M>{" and the key by "}<M>{String.raw`n\theta_i`}</M>{" makes each pair's contribution to the score depend on the angle "}<M>{String.raw`(m-n)\theta_i`}</M>{" between them. The "}<a href={POSITIONS}>{"positional-encodings lesson"}</a>{" derives this; we only need the consequence: the model learned to read these relative angles, and it only ever saw the angles that occur within its trained length."}</Prose>

  <H3>{"Wavelength against the trained length"}</H3>

  <Prose>{"How many of those angles did training show? A pair's "}<strong>{"wavelength"}</strong>{" "}<M>{String.raw`\lambda_i=2\pi/\theta_i`}</M>{" is the number of positions it needs for one full turn. Compare each wavelength with the trained length "}<M>{"L=4096"}</M>{"."}</Prose>

  <WavelengthFigure />

  <Prose>{"Read the bars from the top. Pairs 0–5 (cyan) have wavelengths under 128 positions, so they turn more than 32 times within 4096 positions. Pairs 6–11 (violet) turn between once and 32 times. Pairs 12–15 (rose) have wavelengths longer than 4096: within the trained length they never completed a single turn. The count of turns,"}</Prose>

  <Eq>{String.raw`r_i=\frac{L}{\lambda_i}=\frac{L\,\theta_i}{2\pi},`}</Eq>

  <Prose>{"is the quantity YaRN will use later. Pair 12 has "}<M>{"r=0.652"}</M>{": in training, the largest query–key distance (4095 positions) turned it by only 0.652 of a turn. At distance 32,767 it would turn 5.215 times. More than a third of its circle was never reached in training; and because a rotation repeats every full turn, the pair keeps coming back to familiar angles, each time combined with the other pairs' angles in a way training never produced."}</Prose>

  <H3>{"Which pairs leave familiar ground?"}</H3>

  <Prose>{"At a given distance between query and key, which pairs point at angles training never produced? Each dial below is one pair. The shaded sector holds the relative angles reached within 4095 positions; a full disc means the pair completed at least one turn, so every angle on its circle occurred. The needle is the angle at the chosen distance, after removing whole turns, because a rotation by one full turn changes nothing. Start at 16,000 with no change, then move the distance back towards 4095."}</Prose>

  <AngleLab />

  <Prose>{"At 16,000 with no change, pairs 13, 14 and 15 point outside their shaded sectors, and the readout lists them. Pair 12 does not: it has turned more than twice and its needle has wrapped back into the familiar sector. Just past 4095, all four rose pairs are outside. The fast pairs never are: their discs are full. That does not make them harmless. Each fast pair's angle, and pair 12's at 16,000, is familiar on its own, but the combination of all sixteen angles at that distance is one the model has never seen, and the network reads the combination. The pairs the readout lists are worse: their angle alone is new."}</Prose>

  <Prose>{"This matches what Chen et al. measured when they first proposed interpolation. Their "}<a href="https://arxiv.org/html/2306.15595v2#S2.SS2">{"PI paper §2.2"}</a>{" reports perplexity above 1000 when LLaMA models are run directly past 2048 tokens, and its Figure 2 shows a fitted attention-score function that stays within about ±1 inside the trained range but can exceed 8000 just outside it. Direct fine-tuning at the longer length was slow to fix this: after more than 10,000 steps the effective context of their 7B model had grown only from 2048 to 2560 (Table 4)."}</Prose>

  <H3>{"A second effect: more keys spread the attention"}</H3>

  <Prose>{"Even with perfect positions, a longer input changes the softmax. A query's weights are"}</Prose>

  <Eq>{String.raw`p_j=\frac{\exp(s_j)}{\sum_{k=1}^{n}\exp(s_k)},`}</Eq>

  <Prose>{"over "}<M>{"n"}</M>{" keys. More keys mean more terms in the denominator. Take one query whose relevant key scores 6 and whose other keys score evenly between −2 and 2. With 4096 keys the relevant key receives weight 0.0515; with 32,768 keys only 0.0067, because seven times as many weak competitors share the total. The "}<strong>{"entropy"}</strong>{" "}<M>{String.raw`H=-\sum_j p_j\log_2 p_j`}</M>{" measures how spread out a row is: it rises from 11.02 to 14.27 bits here."}</Prose>

  <Prose>{"This is a model of score statistics, not a measurement of a trained network: real score distributions depend on content. It shows why a fix for positions alone may not be the whole story, and it prepares the temperature adjustment of section 4. Both numbers come from the section 5 programme."}</Prose>

  <span id="2-position-interpolation" aria-hidden="true" />
  <H2>{"2. Position Interpolation: squeeze the positions"}</H2>

  <Prose>{"If unfamiliar angles are the problem, can every position be mapped back into the familiar range? Position Interpolation (PI), proposed by "}<a href="https://arxiv.org/abs/2306.15595">{"Chen, Wong, Chen and Tian (June 2023)"}</a>{", divides each position by the extension factor "}<M>{String.raw`s=L'/L`}</M>{" before the rotation:"}</Prose>

  <Eq>{String.raw`m\;\longmapsto\;\frac{m}{s},`}</Eq>

  <Prose>{"or equivalently"}</Prose>

  <Eq>{String.raw`\theta_i\;\longmapsto\;\frac{\theta_i}{s}.`}</Eq>

  <Prose>{"The two forms are the same because the angle is the product "}<M>{String.raw`m\theta_i`}</M>{". With "}<M>{"s=8"}</M>{", position 32,760 becomes 4095, the last trained position. In the lab above, choose PI: every needle returns inside its shaded sector at any distance up to 32,760, and every pair's multiplier is 1/8."}</Prose>

  <Prose>{"The cost is at the other end. Here is the fastest pair, with keys one, two and three positions behind the query."}</Prose>

  <NeighbourFigure />

  <Prose>{"Before interpolation the three neighbours sit 1, 2 and 3 radians from the query, well separated. After dividing by 8 they sit 0.125, 0.25 and 0.375 radians away, angles that in training meant fractions of a position. Every pair is compressed by the same factor, including the fast pairs that never needed it, so the model must learn to separate neighbours with a finer angle than it was trained on."}</Prose>

  <Prose>{"PI therefore works best with further training. In the paper, LLaMA 7B–65B models were extended to windows of up to 32,768 tokens with at most 1000 fine-tuning steps, mainly on the Pile (§3.1). On passkey retrieval the PI models reached their target windows after about 200 steps (Table 4), compared with the 2560 tokens of direct fine-tuning above. §2.3 also proves a bound (Theorem 2.1) on how far an interpolated score function can stray, which for their LLaMA 7B setting is at least about 600 times smaller than the corresponding bound for extrapolation. That bound concerns a fixed trigonometric score function, not the whole network."}</Prose>

  <Prose>{"In transformers this rule is "}<Id>{"rope_type: linear"}</Id>{" with a "}<Id>{"factor"}</Id>{"; the library divides the frequencies rather than the positions, which section 5 confirms gives identical numbers."}</Prose>

  <span id="3-base-change" aria-hidden="true" />
  <H2>{"3. Base change (NTK-aware) and dynamic scaling"}</H2>

  <H3>{"Leave fast pairs alone, stretch slow ones"}</H3>

  <Prose>{"Only the slow pairs leave familiar ground, so why compress the fast ones? A 2023 Reddit post by the user bloc97, cited as the source of “NTK-aware” interpolation in "}<a href="https://arxiv.org/html/2309.00071v2#S3.SS1">{"the YaRN paper §3.1"}</a>{", changes the base instead of the positions. Choose a new base "}<M>{"b'"}</M>{" so that two things hold: pair 0 keeps its frequency, and the slowest pair "}<M>{"i=d/2-1"}</M>{" is divided by exactly "}<M>{"s"}</M>{", like PI. The base that satisfies both is"}</Prose>

  <Eq>{String.raw`b'=b\,s^{d/(d-2)}.`}</Eq>

  <Prose>{"Practice task 1 asks you to derive the exponent from those two requirements. Substituting into "}<M>{String.raw`\theta_i=b'^{\,-2i/d}`}</M>{" gives each pair's multiplier,"}</Prose>

  <Eq>{String.raw`\frac{\theta'_i}{\theta_i}=s^{-2i/(d-2)},`}</Eq>

  <Prose>{"which falls smoothly from 1 at pair 0 to "}<M>{"1/s"}</M>{" at the last pair. For our head and "}<M>{"s=8"}</M>{" the new base is 91,895.9, pair 5 is halved and pair 10 is divided by 4."}</Prose>

  <Prose>{"The name comes from the motivating argument, borrowed from work on neural tangent kernels and Fourier features (Tancik et al., 2020): networks find high-frequency components hard to learn, so they should not be squeezed. It is a heuristic motivation, not a proof about a trained language model."}</Prose>

  <Prose>{"Return to the angle lab and choose base change at distance 32,760. Most needles are back inside, but pairs 12, 13 and 14 still overshoot: pair 12 is divided by only 5.28 (multiplier 0.1895), so it turns 0.988 of a turn where training reached 0.652. The YaRN paper reports this too: with NTK-aware interpolation “some dimensions are slightly extrapolated”, fine-tuning with it gave worse results than PI, and in practice "}<M>{"s"}</M>{" has to be set higher than the intended extension. Its strength, according to the same section, is on models that are not fine-tuned, where it “performs much better” than PI."}</Prose>

  <H3>{"Dynamic scaling and the key cache"}</H3>

  <Prose>{"A fixed factor changes the model even for short inputs. "}<strong>{"Dynamic scaling"}</strong>{", first posted on Reddit by emozilla and described in YaRN §3.3, sets the factor from the current sequence length "}<M>{"l'"}</M>{":"}</Prose>

  <Eq>{String.raw`s=\max\!\left(1,\ \frac{l'}{L}\right).`}</Eq>

  <Prose>{"Inputs up to 4096 tokens see the trained frequencies; longer ones see a base change for their length. transformers 5.5.4 implements "}<Id>{"rope_type: dynamic"}</Id>{" with a factor "}<M>{"f"}</M>{" and the base "}<M>{String.raw`b\,(f\,l'/L-(f-1))^{d/(d-2)}`}</M>{", which reduces to the paper's rule when "}<M>{"f=1"}</M>{". With "}<M>{"f=1"}</M>{" the last pair's multiplier is 0.6667 at 6144 tokens, 0.5 at 8192 and 0.125 at 32,768."}</Prose>

  <Prose>{"The frequencies now change while a sequence grows. What happens to keys that were rotated earlier?"}</Prose>

  <DynamicCacheFigure />

  <Prose>{"In transformers 5.5.4 the Llama attention layer applies the rotation to the key and then stores the rotated key in the cache. During generation the frequencies are recomputed whenever the length passes the largest length seen so far, so each new token's key is rotated with a slightly larger base than the one before. Keys in segment 1 carry base 10,000; keys in segment 2 carry bases from about 10,003 up to 15,411, and segment 3 up to 20,946; the query at position 8191 uses 20,946. Most query–key pairs therefore no longer share one rotation rule. (If a long prompt were read in chunks of 2048 positions instead, each segment would carry one base: the one for the length at the end of its chunk.) The YaRN paper warns that dynamic scaling “should cache the kv-embeddings before applying RoPE”, because every token's rotation changes when "}<M>{"s"}</M>{" changes. The "}<a href={POSITIONS}>{"positional-encodings lesson"}</a>{" (§8, “Dynamic scaling and cached representations”) works through what rephasing old keys can and cannot repair."}</Prose>

  <span id="4-yarn" aria-hidden="true" />
  <H2>{"4. YaRN: treat pairs by how often they turned, then sharpen"}</H2>

  <H3>{"A ramp in the number of turns"}</H3>

  <Prose>{"Base change still alters every pair except the first. "}<a href="https://arxiv.org/abs/2309.00071">{"YaRN (Peng, Quesnelle, Fan and Shippole, 2023; ICLR 2024)"}</a>{" decides per pair using the turn count "}<M>{String.raw`r_i=L/\lambda_i`}</M>{" from section 1. Pairs that turned many times in training already saw every angle, so they are kept. Pairs that turned less than once get PI's full division. Between two thresholds "}<M>{String.raw`\alpha`}</M>{" and "}<M>{String.raw`\beta`}</M>{" the rule blends. YaRN §3.2 writes the blend weight as a ramp (Eq. 18) and the new frequency (Eq. 20):"}</Prose>

  <Eq>{String.raw`\gamma(r)=\frac{r-\alpha}{\beta-\alpha}`}</Eq>

  <Prose>{"for "}<M>{String.raw`\alpha\le r\le\beta`}</M>{", with "}<M>{String.raw`\gamma=0`}</M>{" below "}<M>{String.raw`\alpha`}</M>{" and "}<M>{String.raw`\gamma=1`}</M>{" above "}<M>{String.raw`\beta`}</M>{". Writing "}<M>{String.raw`\gamma_i=\gamma(r_i)`}</M>{", the new frequency of pair "}<M>{"i"}</M>{" is"}</Prose>

  <Eq>{String.raw`\begin{aligned}\theta'_i={}&\bigl(1-\gamma_i\bigr)\frac{\theta_i}{s}\\&+\gamma_i\,\theta_i.\end{aligned}`}</Eq>

  <Prose>{"So "}<M>{String.raw`\gamma=1`}</M>{" means keep the frequency and "}<M>{String.raw`\gamma=0`}</M>{" means divide by "}<M>{"s"}</M>{". For LLaMA the paper uses "}<M>{String.raw`\alpha=1`}</M>{" and "}<M>{String.raw`\beta=32`}</M>{"; these are counts of turns within the trained length, not pair indices. The paper calls this part “NTK-by-parts”."}</Prose>

  <Prose>{"How do the rules compare pair by pair? The plot puts each pair at its turn count (log scale, slow pairs on the left) and draws its multiplier for each rule. Move the factor and watch which curves move."}</Prose>

  <MultiplierLab />

  <Prose>{"PI is a flat line at "}<M>{"1/s"}</M>{". Base change slopes across all pairs. Both YaRN curves sit at 1 for pairs that turned more than 32 times and at "}<M>{"1/s"}</M>{" for pairs under one turn, and only the middle moves with "}<M>{"s"}</M>{". In the angle lab, YaRN at distance 32,760 brings every needle inside its shaded sector while pairs 0–5 keep their trained frequencies exactly."}</Prose>

  <H3>{"The paper ramp and the library ramp differ"}</H3>

  <Prose>{"The solid and dashed white curves disagree in the middle. transformers (in "}<Id>{"_compute_yarn_parameters"}</Id>{") converts "}<M>{String.raw`\beta=32`}</M>{" and "}<M>{String.raw`\alpha=1`}</M>{" turns into fractional pair indices, rounds them outwards (here to pairs 5 and 12), and ramps linearly in the "}<em>{"index"}</em>{" between them. Because "}<M>{"r"}</M>{" falls exponentially with the index, a ramp linear in the index is not linear in "}<M>{"r"}</M>{". At "}<M>{"s=8"}</M>{" pair 8 keeps 0.625 of its frequency in the library and 0.2808 under the paper's formula, the largest gap in our head. A checkpoint trained with one ramp should be run with that ramp, so “YaRN” alone does not specify the frequencies: note the library and its version. The config keys "}<Id>{"beta_fast"}</Id>{" and "}<Id>{"beta_slow"}</Id>{" set "}<M>{String.raw`\beta`}</M>{" and "}<M>{String.raw`\alpha`}</M>{" (defaults 32 and 1)."}</Prose>

  <Prose>{"The orange curve is Llama 3.1's "}<Id>{"llama3"}</Id>{" rule. It keeps wavelengths shorter than "}<M>{"L/4"}</M>{", divides those longer than "}<M>{"L"}</M>{" by "}<M>{"s"}</M>{" and blends in between with weight "}<M>{String.raw`(L/\lambda-1)/3`}</M>{". In terms of turns that is exactly the by-parts ramp with "}<M>{String.raw`\alpha=1`}</M>{" and "}<M>{String.raw`\beta=4`}</M>{"; the section 5 programme checks the identity. It has no temperature term."}</Prose>

  <H3>{"Attention temperature"}</H3>

  <Prose>{"Section 1 showed a longer row spreading its weight. YaRN §3.4 adds a temperature "}<M>{"t"}</M>{" to the softmax, replacing the score "}<M>{String.raw`q^\top k/\sqrt{d}`}</M>{" by "}<M>{String.raw`q^\top k/(t\sqrt{d})`}</M>{", and fits"}</Prose>

  <Eq>{String.raw`\sqrt{1/t}=0.1\ln s+1.`}</Eq>

  <Prose>{"Instead of editing the attention code, YaRN multiplies both the query and the key by "}<M>{String.raw`\sqrt{1/t}`}</M>{". The score is a product of the two, so the logits are multiplied by "}<M>{String.raw`(0.1\ln s+1)^2`}</M>{": at "}<M>{"s=8"}</M>{", the factor on q and k is 1.207944 and the logit multiplier is 1.459129. The fit is empirical: the paper chose the values that gave the lowest perplexity for LLaMA 7B–65B without fine-tuning, and only suggests that entropy is the reason."}</Prose>

  <Prose>{"Does multiplying the logits restore the trained row? Below, the same row model as in section 1, with the trained row on top for reference. Change the number of keys."}</Prose>

  <TemperatureLab />

  <Prose>{"At 32,768 keys the uncorrected row gives the relevant key 0.13 of its trained weight, and the corrected row 1.12 times. Now slide the keys down to 4096: the corrected row gives the relevant key 0.3286, more than six times its trained weight. A static factor sharpens short inputs too. Qwen3's model card warns about this for static YaRN, saying it is “potentially impacting performance on shorter texts”, and recommends adding the setting only when long inputs are needed."}</Prose>

  <Prose>{"In transformers the function returns an "}<Id>{"attention_factor"}</Id>{" equal to "}<M>{String.raw`0.1\ln s+1`}</M>{", and the rotary module multiplies its cos and sin by it, so the rotated query and key both carry it. Setting "}<Id>{"\"attention_factor\": 1.0"}</Id>{" in a config switches the temperature off. DeepSeek-V3's config instead gives "}<Id>{"mscale"}</Id>{" and "}<Id>{"mscale_all_dim"}</Id>{" both equal to 1; the rotary function then returns the ratio of two equal scales, 1, and the model's own attention code multiplies its softmax scale by "}<M>{String.raw`(0.1\ln 40+1)^2`}</M>{" over the whole head. Always read where a model applies the temperature."}</Prose>

  <H3>{"LongRoPE: search the factors"}</H3>

  <Prose>{"YaRN fixes the shape of the per-pair curve. "}<a href="https://arxiv.org/abs/2402.13753">{"LongRoPE (Ding et al., February 2024; ICML 2024)"}</a>{" searches for one division factor per pair instead, using the base model's perplexity to rank candidates, which the authors report allows an 8× extension without fine-tuning. It then extends progressively: fine-tune at 256K tokens, run a second interpolation to reach 2048K, and readjust on 8K inputs to recover short-context performance. Its 2048K results are for LLaMA2 and Mistral. Phi-3-mini-128k's released config uses "}<Id>{"rope_type: longrope"}</Id>{" from 4096 to 131,072 positions with 48 factors per list. transformers applies a "}<Id>{"short_factor"}</Id>{" list up to the pre-extension length and a "}<Id>{"long_factor"}</Id>{" list beyond it, with a default attention factor "}<M>{String.raw`\sqrt{1+\ln s/\ln L}`}</M>{"; it applies factors but does not search for them. "}<a href="https://arxiv.org/abs/2502.20082">{"LongRoPE2"}</a>{" changes the search objective, as the positional-encodings lesson explains."}</Prose>

  <span id="5-implement-and-check" aria-hidden="true" />
  <H2>{"5. Implement the rules and check them against transformers"}</H2>

  <Prose>{"The first programme writes every rule from scratch with NumPy for the running example, prints the per-pair multipliers that the drawings use, checks three identities and computes the attention-row example. It uses no model and no randomness."}</Prose>

  <Program file="rope_extension.py" title="rope_extension.py: the extension rules with NumPy" />

  <Prose>{"Running it with Python 3.12.8 and NumPy 2.4.4 printed:"}</Prose>

  <Program file="rope_extension-output.txt" title="Output of rope_extension.py" />

  <Prose>{"Read the table row by row: pair 10's wavelength, 1986.9 positions, fits 2.061 times into 4096, so YaRN's paper ramp gives "}<M>{"(2.061-1)/31=0.034"}</M>{" weight to the trained frequency and a multiplier of 0.155. The three checks are facts this lesson states. The last block reproduces section 1's row model and the temperature lab."}</Prose>

  <Prose>{"The second programme builds small Llama configurations in memory and calls the library's frequency functions ("}<Id>{"ROPE_INIT_FUNCTIONS"}</Id>{" in "}<Id>{"transformers.modeling_rope_utils"}</Id>{") for the same head. It downloads nothing and stops if the transformers version differs from 5.5.4."}</Prose>

  <Program file="transformers_bridge.py" title="transformers_bridge.py: compare with transformers 5.5.4" />

  <Prose>{"With transformers 5.5.4 and PyTorch 2.6.0 it printed (the library also writes a warning about "}<Id>{"original_max_position_embeddings"}</Id>{" to standard error, not shown):"}</Prose>

  <Program file="transformers_bridge-output.txt" title="Output of transformers_bridge.py" />

  <Prose>{"The differences of about "}<M>{String.raw`10^{-7}`}</M>{" come from the library computing in 32-bit floats. Note three behaviours you could not see from a config file: the library's YaRN ramp differs from the paper's by up to 0.34 of a pair's frequency; "}<Id>{"attention_factor: 1.0"}</Id>{" disables the temperature; and the rotary module's cos and sin at position 0 equal the attention factor rather than 1, so "}<M>{String.raw`\cos^2+\sin^2`}</M>{" is 1.459129, the logit multiplier."}</Prose>

  <Prose>{"To turn a rule on for a model, put it in the model's config. Qwen3's model card gives this block for reading up to 131,072 tokens with a model trained at 32,768:"}</Prose>

  <CodeBlock language="json" filename="qwen3-yarn-config.json">{qwenConfig}</CodeBlock>

  <Prose>{"transformers 5.5.4 accepts the older key "}<Id>{"rope_scaling"}</Id>{" and stores it under "}<Id>{"rope_parameters"}</Id>{", which also holds "}<Id>{"rope_theta"}</Id>{". The supported "}<Id>{"rope_type"}</Id>{" values in that version are "}<Id>{"linear"}</Id>{", "}<Id>{"dynamic"}</Id>{", "}<Id>{"yarn"}</Id>{", "}<Id>{"longrope"}</Id>{", "}<Id>{"llama3"}</Id>{" and "}<Id>{"proportional"}</Id>{". Serving engines read the same fields but have their own override mechanisms; check the documentation of the version you run."}</Prose>

  <span id="6-released-models" aria-hidden="true" />
  <H2>{"6. How released models combine the rules with training"}</H2>

  <Prose>{"A frequency rule is one ingredient. How far did released models train at the longer lengths? Each track starts at the trained length and moves right along a log axis; solid arrows are training at the new length, dashed arrows are frequency changes without training at that length."}</Prose>

  <RecipesFigure />

  <ul>
    <li><strong>{"Llama 3.1."}</strong>{" The "}<a href="https://arxiv.org/html/2407.21783v3">{"Llama 3 report"}</a>{" raises the RoPE base to 500,000 (§3.2) and extends the context from 8K to 128K during pre-training “in six stages” using about 800B tokens, moving on only when short-context performance “has recovered completely” and needle-in-a-haystack tasks are solved at that length (§3.4.2). The released config adds "}<Id>{"rope_type: llama3"}</Id>{" with factor 8, "}<Id>{"low_freq_factor"}</Id>{" 1, "}<Id>{"high_freq_factor"}</Id>{" 4 and pre-extension length 8192. That is not YaRN."}</li>
    <li><strong>{"DeepSeek-V3."}</strong>{" Its "}<a href="https://arxiv.org/html/2412.19437v2">{"technical report §4.3"}</a>{" applies YaRN with "}<M>{"s=40"}</M>{", "}<M>{String.raw`\alpha=1`}</M>{", "}<M>{String.raw`\beta=32`}</M>{" only to the decoupled shared key, and trains two phases of 1000 steps each: 32K sequences with batch size 1920, then 128K with batch size 480, learning rate "}<M>{String.raw`7.3\times10^{-6}`}</M>{"."}</li>
    <li><strong>{"Qwen3."}</strong>{" "}<a href="https://huggingface.co/Qwen/Qwen3-8B">{"The Qwen3-8B model card"}</a>{" states native support for 32,768 tokens and validated performance up to 131,072 with YaRN factor 4 added to the config, and suggests factor 2 if typical inputs are about 65,536 tokens."}</li>
    <li><strong>{"LongRoPE."}</strong>{" Searched factors, fine-tuning within 256K tokens and a second interpolation to 2048K on LLaMA2, as section 4 describes. The paper's Mistral runs start from Mistral's own 8K window and use different fine-tuning lengths, so the drawn track is LLaMA2's."}</li>
  </ul>

  <Prose>{"YaRN's own models trained Llama 2 7B and 13B for 400 steps with "}<M>{"s=16"}</M>{" on PG19 chunked into 64K segments, then 200 more steps for "}<M>{"s=32"}</M>{" (YaRN §4.1). The common pattern: a frequency rule to start from, then training at the new length, with short-context checks."}</Prose>

  <span id="7-evaluate-and-failure-modes" aria-hidden="true" />
  <H2>{"7. Evaluate an extended model and avoid the common failures"}</H2>

  <H3>{"Accepting an input is not using it"}</H3>

  <Prose>{"A model whose config says 128K may run without error on 128K tokens and still ignore most of them. Low average perplexity can hide a failure on the one distant fact a question needs. Evaluate at the deployed length, vary where the evidence sits, include distractors and several pieces of evidence, and re-run short-context benchmarks, since the extension can make them worse. The "}<a href={POSITIONS}>{"positional-encodings lesson"}</a>{" separates the three meanings of “supports a longer context”."}</Prose>

  <Prose>{"Position in the input matters as well. "}<a href="https://arxiv.org/abs/2307.03172">{"Liu et al., “Lost in the Middle” (2023; TACL 2024)"}</a>{" found multi-document question answering accuracy “often highest” when the relevant document is at the beginning or end of the input and degrading “significantly” when it is in the middle. The paper documents this U-shape; it does not establish its mechanism, so neither a positional nor an attention-spreading explanation should be stated as settled. Practice task 6 asks you to design an experiment that separates them."}</Prose>

  <Prose>{"Longer inputs also cost memory: the key–value cache grows linearly with length ("}<a href={KV_CACHE}>{"KV-Cache & Memory Management"}</a>{"), and attention compute grows with the square of length for each sequence. Architectural alternatives are covered in "}<a href={LONG_MODELS}>{"Long-Context Sequence Models"}</a>{", "}<a href={SPARSE}>{"Sparse & Linear Attention"}</a>{" and "}<a href={RING}>{"Ring Attention"}</a>{"."}</Prose>

  <H3>{"Failures that look like model weakness"}</H3>

  <ul>
    <li><strong>{"Running past the trained length with no rule."}</strong>{" Section 1's unseen angles. The output often stays fluent while losing coherence, so the cause is easily blamed on the prompt."}</li>
    <li><strong>{"The wrong width in the frequency formula."}</strong>{" The exponent uses the rotary width of one head, not the model's hidden size. If a Llama-style model with head width 128 is given 4096 there, pair 63 gets "}<M>{String.raw`10000^{-126/4096}\approx0.753`}</M>{" radians per position instead of about 0.00012: all the slow pairs disappear. With partial rotation ("}<Id>{"partial_rotary_factor"}</Id>{"), only the rotated part's width counts."}</li>
    <li><strong>{"Positions reset between chunks."}</strong>{" When a long prompt is processed in chunks, each chunk must continue the position count. Restarting at 0 gives the second chunk's keys the rotations of the first chunk's positions."}</li>
    <li><strong>{"Different pairing conventions."}</strong>{" Some code pairs neighbouring coordinates (0 with 1, 2 with 3); transformers' Llama code pairs coordinate "}<M>{"j"}</M>{" with "}<M>{"j+d/2"}</M>{" (its "}<Id>{"rotate_half"}</Id>{"). A checkpoint written for one convention needs its query and key projection rows reordered for the other. Compare attention outputs on a short test input before serving a converted checkpoint."}</li>
    <li><strong>{"Frequencies changing under a cache."}</strong>{" Dynamic rules with a cache of rotated keys, as in section 3."}</li>
    <li><strong>{"Static scaling on short inputs."}</strong>{" A fixed factor and temperature change short-input behaviour too; enable them only where long inputs occur, or re-check short benchmarks."}</li>
    <li><strong>{"Forgetting short-context skills during long training."}</strong>{" Llama 3 advanced its length stages only after short-context performance recovered, and LongRoPE readjusts on 8K inputs; include short documents in long-context training and measure both."}</li>
  </ul>

  <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
    <span id="practice" aria-hidden="true" />
    <H2>{"8. Practice"}</H2>
    <Prose>{"Tasks 1–4 use sections 1–5; tasks 5 and 6 also use sections 6 and 7. Try each before opening its hint."}</Prose>

    <Practice number={1} title="Derive the base change" hint={<Prose>{"Write the slowest pair's frequency with the new base, "}<M>{String.raw`b'^{\,-(d-2)/d}`}</M>{", set it equal to "}<M>{String.raw`b^{-(d-2)/d}/s`}</M>{" and solve for "}<M>{"b'"}</M>{". Pair 0 has exponent 0 for any base."}</Prose>}
      solution={<>
        <Prose>{"Pair 0's frequency is "}<M>{"b'^0=1"}</M>{" for every base, so the first requirement holds automatically. For the slowest pair, "}<M>{String.raw`b'^{\,-(d-2)/d}=b^{-(d-2)/d}s^{-1}`}</M>{". Raise both sides to the power "}<M>{String.raw`-d/(d-2)`}</M>{": "}<M>{String.raw`b'=b\,s^{d/(d-2)}`}</M>{"."}</Prose>
        <Prose>{"For a rotary width of 48 and "}<M>{"s=4"}</M>{": the exponent is 48/46, "}<M>{String.raw`4^{48/46}=4.2485`}</M>{", so the new base is 42,485.1. The width is the rotated part of one head: with head width 192 and "}<Id>{"partial_rotary_factor"}</Id>{" 0.25 the formula uses 48, not 192 or the hidden size."}</Prose>
      </>}>
      <Prose>{"Using only the two requirements of section 3 (pair 0 kept as it is, the slowest pair divided by "}<M>{"s"}</M>{"), derive the new base. Then compute it for a model that rotates 48 numbers per head, base 10000 and "}<M>{"s=4"}</M>{". Which width enters the formula if the head has 192 numbers and "}<Id>{"partial_rotary_factor"}</Id>{" is 0.25?"}</Prose>
    </Practice>

    <Practice number={2} title="Classify pairs and compare the two YaRN ramps" hint={<Prose>{"Compute "}<M>{String.raw`\theta_i=10000^{-2i/24}`}</M>{" and "}<M>{String.raw`r_i=1024\,\theta_i/2\pi`}</M>{" for each of the 12 pairs. For the library ramp, the boundary index for "}<M>{"R"}</M>{" turns is "}<M>{String.raw`d\ln(L/2\pi R)/(2\ln b)`}</M>{"; round the 32-turn index down and the 1-turn index up."}</Prose>}
      solution={<>
        <Prose>{"Turn counts: pair 0: 162.975, 1: 75.646, 2: 35.112, 3: 16.297, 4: 7.565, 5: 3.511, 6: 1.630, 7: 0.756, and pairs 8–11 below 0.36. So pairs 0–2 are kept (above 32 turns), pairs 3–6 are on the ramp, pairs 7–11 are divided by 12."}</Prose>
        <Prose>{"Paper multipliers on the ramp: pair 3: 0.5357, pair 4: 0.2774, pair 5: 0.1576, pair 6: 0.1020. Library: the boundary indices are 2.121 and 6.636, rounded to 2 and 7, so the kept share falls by 0.2 per pair: pair 3 keeps 0.8 (multiplier 0.8 + 0.2/12 = 0.8167), pair 4: 0.6333, pair 5: 0.45, pair 6: 0.2667. The library keeps much more of the middle pairs. To check with transformers, build a config with "}<Id>{"hidden_size"}</Id>{" 48, two heads and "}<Id>{"rope_type: yarn"}</Id>{" as in the bridge programme."}</Prose>
      </>}>
      <Prose>{"A small model rotates 24 numbers per head (12 pairs), base 10000, trained length 1024, extended by "}<M>{"s=12"}</M>{". Which pairs does YaRN keep, ramp and fully divide with "}<M>{String.raw`\alpha=1,\beta=32`}</M>{"? Give the paper's multipliers on the ramp, then the transformers multipliers for the same pairs. Optionally confirm with transformers 5.5.4."}</Prose>
    </Practice>

    <Practice number={3} title="Where the temperature goes" hint={<Prose>{"Find the factor on q and k first, then square it. Then ask which object the config value replaces."}</Prose>}
      solution={<>
        <Prose>{String.raw`The factor on q and k is 0.1 ln 20 + 1 = 1.29957; the logits are multiplied by its square, 1.68889. Multiplying the logits by 1.29957 alone would be the mistake of applying the factor once.`}</Prose>
        <Prose>{"With "}<Id>{"\"attention_factor\": 1.0"}</Id>{" the library uses 1 instead of 1.29957, so the frequencies are YaRN's but the temperature is off; logits keep their trained scale. To restore the paper's behaviour, remove the key (the library computes the default) or set it to 1.29957."}</Prose>
      </>}>
      <Prose>{"A config uses YaRN with factor 20. By how much are the query and key multiplied, and by how much are the attention logits multiplied? A colleague adds "}<Id>{"\"attention_factor\": 1.0"}</Id>{" to the same config. What changes, and what would you set instead?"}</Prose>
    </Practice>

    <Practice number={4} title="Memory for the longer context" hint={<Prose>{"Per token: keys and values (2) × layers × KV heads × head width × bytes per number."}</Prose>}
      solution={<Prose>{"2 × 48 × 8 × 128 × 2 = 196,608 bytes = 192 KiB per token. At 32,768 tokens: 6 GiB. At 131,072 tokens: 24 GiB, per sequence. Extending the frequencies does not change this cost; the cache grows linearly with the tokens actually held."}</Prose>}>
      <Prose>{"A model has 48 layers, 8 key–value heads of width 128 and stores its cache in 16-bit numbers. How many bytes of key–value cache does one token need? How much for one sequence of 32,768 and of 131,072 tokens?"}</Prose>
    </Practice>

    <Practice number={5} title="Diagnose a generation that degrades after a length" hint={<Prose>{"Compute the dynamic base at 6000 tokens with the transformers formula and factor 1. Then ask which base the already-cached keys were rotated with."}</Prose>}
      solution={<>
        <Prose>{"At 6000 tokens the dynamic base is "}<M>{String.raw`10000\,(6000/4096)^{64/62}=14{,}829.9`}</M>{". Keys written before the length passed 4096 were rotated with base 10,000 and stored already rotated, while the new query uses 14,829.9 and later queries larger bases still. Each query–key pair mixes two rotation rules, so the relative angles no longer correspond to distances, and quality drops once generation passes the trained length."}</Prose>
        <Prose>{"Fixes: cache keys before rotation and rotate them with the current frequencies at every step; or use a static rule (linear, YaRN) for the whole request; or re-run the prefill when the frequencies change. Check by comparing one generation step against a fresh full forward pass at the new frequencies."}</Prose>
      </>}>
      <Prose>{"A model with rotary width 64, base 10000 and trained length 4096 is served with dynamic scaling (factor 1) and a cache of rotated keys. Answers are fine for short prompts but become incoherent during long generations that cross about 4096 tokens. What base does the model use at 6000 tokens, why does the output degrade, and how would you fix and check it?"}</Prose>
    </Practice>

    <Practice number={6} title="Design an experiment: positions or spreading?" hint={<Prose>{"Change one factor at a time: total length with the evidence position fixed relative to the query, and evidence position with total length fixed. Use the temperature as a second switch."}</Prose>}
      solution={<>
        <Prose>{"Build a synthetic retrieval set (for example key–value pairs with one queried key) so that answers are checkable. Condition A: keep the evidence at a fixed distance before the question and grow the input with distractors in front. If accuracy falls while the distance and its rotation angles stay fixed, the added competitors are responsible. Condition B: keep the length fixed and move the evidence from start to end, giving the U-shaped curve if present. Condition C: repeat both with and without the temperature factor, and with the evidence distance inside versus outside the trained length."}</Prose>
        <Prose>{"Read the results together: a drop in A that the temperature reduces points to spreading; a drop only when the evidence distance exceeds the trained length points to positions; a U-shape in B at short lengths points to something learned about position in documents rather than to the extension rule. Report attention entropy on the relevant rows as well as accuracy, use several seeds of the distractor text, and do not conclude from one model."}</Prose>
      </>}>
      <Prose>{"A long-context model answers worse when the needed fact sits in the middle of a 64K input. One teammate blames positions beyond the trained range; another blames attention spreading over many keys. Design an experiment that can tell the two apart."}</Prose>
    </Practice>
  </section>

  <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
    <H2>{"9. Further learning"}</H2>
    <ul>
      <li><a href="https://blog.eleuther.ai/yarn/">{"EleutherAI blog: YaRN"}</a>{" by the paper's authors gives an informal account of the by-parts idea and temperature. Read it after section 4 and compare its description with the two ramps you computed."}</li>
      <li><a href="https://huggingface.co/docs/transformers/main/en/internal/rope_utils">{"Hugging Face documentation: RoPE utilities"}</a>{" lists the "}<Id>{"rope_type"}</Id>{" options and their parameters for the current development version; check it against the version you install."}</li>
      <li><a href={POSITIONS}>{"Positional Encodings, §8"}</a>{" covers the same rules from the geometry side, with LongRoPE2's search objective and XPos."}</li>
    </ul>
  </section>

  <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
    <H2>{"10. Technical references and files"}</H2>
    <ul>
      <li><a href="https://arxiv.org/abs/2306.15595">{"Chen et al. (2023), Extending Context Window of Large Language Models via Positional Interpolation"}</a>{": §2.2 and Figure 2 (extrapolation), §2.3 Eq. 4 and Theorem 2.1, §3.1 training set-up, Table 4."}</li>
      <li><a href="https://arxiv.org/abs/2309.00071">{"Peng et al. (2023), YaRN"}</a>{": §3.1 NTK-aware (Eqs. 14–16), §3.2 by-parts (Eqs. 17–20), §3.3 dynamic scaling, §3.4 temperature (Eqs. 21–22), §4.1 training."}</li>
      <li><a href="https://arxiv.org/abs/2402.13753">{"Ding et al. (2024), LongRoPE"}</a>{"; "}<a href="https://arxiv.org/abs/2307.03172">{"Liu et al. (2023), Lost in the Middle"}</a>{"; "}<a href="https://arxiv.org/abs/2006.10739">{"Tancik et al. (2020), Fourier Features"}</a>{"."}</li>
      <li><a href="https://arxiv.org/html/2407.21783v3">{"Llama 3 report"}</a>{" §3.2 and §3.4.2; "}<a href="https://arxiv.org/html/2412.19437v2">{"DeepSeek-V3 report"}</a>{" §4.3; "}<a href="https://huggingface.co/Qwen/Qwen3-8B">{"Qwen3-8B model card"}</a>{", “Processing Long Texts”."}</li>
      <li><a href="https://github.com/huggingface/transformers/blob/v5.5.4/src/transformers/modeling_rope_utils.py">{"transformers 5.5.4, "}<Id>{"modeling_rope_utils.py"}</Id></a>{": the frequency functions compared in section 5."}</li>
      <li>{"Programmes and saved outputs: "}<a href={`${CODE}rope_extension.py`} download><Id>{"rope_extension.py"}</Id></a>{", "}<a href={`${CODE}transformers_bridge.py`} download><Id>{"transformers_bridge.py"}</Id></a>{", "}<a href={`${CODE}README.md`}>{"README"}</a>{" and "}<a href={`${CODE}data-provenance.md`}>{"data provenance"}</a>{"."}</li>
    </ul>
  </section>

  <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
    <H2>{"11. Recap and next step"}</H2>
    <ul>
      <li>{"Past the trained length, pairs whose wavelength exceeds that length meet relative angles they never saw, and every pair meets new combinations. Longer rows also spread softmax weight over more keys."}</li>
      <li>{"PI divides every frequency by "}<M>{"s"}</M>{" and crowds neighbours; base change keeps the fastest pair and divides the slowest by "}<M>{"s"}</M>{", with slight overshoot in the middle; dynamic scaling picks "}<M>{"s"}</M>{" from the current length and must not mix rotations in a cache."}</li>
      <li>{"YaRN keeps pairs with more than "}<M>{String.raw`\beta`}</M>{" turns, divides pairs with fewer than "}<M>{String.raw`\alpha`}</M>{", ramps between, and multiplies q and k by "}<M>{String.raw`0.1\ln s+1`}</M>{". The llama3 rule is the same ramp with "}<M>{String.raw`\alpha=1,\beta=4`}</M>{" and no temperature. Library and paper ramps differ."}</li>
      <li>{"Released models pair a rule with training at the new length and short-context checks; an extended config shows only that the input is taken in."}</li>
    </ul>
    <Prose>{"You are ready to continue if you can compute a pair's turns and its multiplier under each rule, find where a model applies its temperature, and plan an evaluation at the deployed length. A longer window is one way to give a model more text; "}<a href={RAG}>{"Retrieval-Augmented Generation"}</a>{" is the other: choose the few passages that matter and put them in a context the model already handles well."}</Prose>
  </section>
  </div>;
}

export default {
  title: 'Context Window Extension (RoPE Scaling, YaRN, NTK-Aware)',
  slug: 'context-window-extension-rope-scaling-yarn-ntk-aware',
  readTime: '~60 min read + 60 min practice',
  content: ContextExtensionLesson,
};
