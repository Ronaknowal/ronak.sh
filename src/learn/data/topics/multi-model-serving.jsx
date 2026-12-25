import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { Table } from '../../components/lesson-labs/ModelRoutingShared.jsx';
import { MrRouterMap, MrLearnedTrace, MrCascadePath, MrSessionKeys, MrGpuMemory } from '../../components/lesson-labs/ModelRoutingDrawings.jsx';
import { MrCascadeLab, MrFrontierLab } from '../../components/lesson-labs/ModelRoutingLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/model-routing.css';

const CODE = '/learn-code/model-routing/';
const name = file => file.split('/').at(-1);
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={name(file)} filename={name(file)} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="mr-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;

const PRICE_ROWS = [
  ['Claude Haiku 4.5', '$1', '$5', '0.20'],
  ['Claude Sonnet 4.6', '$3', '$15', '0.60'],
  ['Claude Opus 4.7', '$5', '$25', '1'],
  ['Claude Opus 4.1 (retired on Anthropic’s API)', '$15', '$75', '3'],
];

function MultiModelLesson() {
  return <div className="lesson-flow mr-flow">
    <section>
      <Prose>{"A support assistant answers forty thousand questions a day. Most are short: where is my order, reset my password, what does this error mean. A few are hard: compare two contract clauses, find the bug in this function, explain why a refund was refused. A small model answers the easy ones well at a fifth of the price of a large one; on the hard ones it is wrong often enough that customers notice. Sending everything to the large model wastes most of the money, and sending everything to the small one fails the people with the hardest questions. Deciding, for each request, which model should answer is model routing."}</Prose>

      <Prose opening="summary"><strong>{"You will learn to"}</strong>{" place the model choice in a serving system; price a mix of models and see why quality must be a constraint, not an afterthought; route before generation with rules and with a learned classifier; build a cascade that answers with the small model and escalates uncertain answers; derive when a cascade is cheaper than always using the large model, and what it costs in latency; compare every router on one evaluation table; introduce a challenger model without corrupting the measurement; and serve several models or fine-tuned variants on shared GPUs."}</Prose>

      <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={lesson('inference-system-architecture-end-to-end')}>{"Inference System Architecture"}</a>{" (the gateway, router and pools a request passes); "}<a href={lesson('request-routing-load-balancing')}>{"Request Routing & Load Balancing"}</a>{" (choosing a replica inside one model's pool, which this lesson does not repeat); "}<a href={lesson('inference-cost-economics-compute-scaling')}>{"Inference Cost Economics"}</a>{" (what a token costs and why larger models cost more). Logistic regression, as in "}<a href={lesson('linear-logistic-regression')}>{"Linear & Logistic Regression"}</a>{", is used in section 3."}</Prose>

      <Prose opening="route">{"Read sections 1–6 in order: they build one evaluation table and every router is scored on it. Sections 7 and 8 can be read in either order. The two labs run on that table in your browser; the Python programmes print the numbers quoted in the text."}</Prose>
    </section>

    <section>
      <Alias id="1-why-it-exists" />
      <Alias id="2-core-intuition" />
      <H2>{"1. Where the model choice is made"}</H2>

      <Prose>{"A serving system that offers several models has to decide, for every request, which one answers. Follow the white path to see where that decision sits."}</Prose>

      <MrRouterMap />

      <Prose>{"The request first reaches the "}<strong>{"gateway"}</strong>{", which authenticates the caller and applies its rate limits. It then reaches the "}<strong>{"model router"}</strong>{", the subject of this lesson. The router can read the prompt, who the caller is and which model, if any, the caller asked for, and it picks a "}<strong>{"model pool"}</strong>{": a set of replicas that all serve the same model. The drawing has three: a small model, a large model, and one base model carrying several "}<strong>{"adapters"}</strong>{", small fine-tuned additions that turn the base into a variant for one task (section 8). Real deployments add more: a code or vision model, a safety-tuned variant for regulated customers, a quantised copy for a latency-sensitive endpoint, and a challenger being compared with the current model. The router is what makes that collection behave as one product."}</Prose>

      <Prose>{"Two decisions follow one another and are easy to confuse. The router chooses "}<em>{"which model"}</em>{" answers: that changes the answer's quality and its price. Inside the chosen pool, an instance picker chooses "}<em>{"which replica"}</em>{" runs it: that changes waiting time and cache reuse but not the answer. "}<a href={lesson('request-routing-load-balancing')}>{"Request Routing & Load Balancing"}</a>{" covers the second decision."}</Prose>

      <Prose>{"There are four ways to make the first decision, and the lesson takes them in this order:"}</Prose>
      <ul>
        <li><strong>{"Static routing."}</strong>{" The caller names the model, or the API key or endpoint fixes it. Nothing is decided at serving time, and the caller always knows which model answered. It works when callers know their task's difficulty, as developers using an API often do; it fails when they do not, because most people cannot tell that their two-line question is hard."}</li>
        <li><strong>{"Rules."}</strong>{" The router reads features of the request (length, code, an attached image, the customer's plan) and applies hand-written conditions."}</li>
        <li><strong>{"A learned router."}</strong>{" A small classifier, trained on requests whose answers from each model were graded, predicts which model is needed."}</li>
        <li><strong>{"A cascade."}</strong>{" Every request goes to the small model first; its answer is checked, and only answers that fail the check are sent on to the large model."}</li>
      </ul>
      <Prose>{"The first three decide before any model runs. A cascade decides after the small model has answered, which lets it see the answer, at the price of sometimes running two models."}</Prose>
    </section>

    <section>
      <Alias id="3-mathematical-foundation" />
      <H2>{"2. What a routing decision costs"}</H2>

      <Prose>{"Providers price models per million tokens, with output tokens dearer than input. These are Anthropic's published prices as read on 8 December 2026, with each model's price relative to Opus 4.7 (the same multiple applies to input and output for every row):"}</Prose>

      <Table label="Claude API prices per million tokens, 8 December 2026" headers={['model', 'input', 'output', 'relative to Opus 4.7']} rows={PRICE_ROWS} />

      <Prose>{"The ratio between models matters more than the prices themselves, and it changes as models are released: Opus 4.1 cost three times what Opus 4.7 does, so a ratio computed from an old price list can be wrong by a factor of three. Write the small model's cost per request as "}<InlineMath>{"c_s"}</InlineMath>{", the large model's as "}<InlineMath>{"c_l"}</InlineMath>{", and their ratio as "}<InlineMath>{"r=c_s/c_l"}</InlineMath>{". For a request with 500 input and 300 output tokens on Haiku 4.5 and Opus 4.7,"}</Prose>

      <MathBlock label="Cost of one request on each model">{"\\begin{aligned}c_s&=\\frac{500\\times 1+300\\times 5}{10^6}=\\$0.0020,\\\\ c_l&=\\frac{500\\times 5+300\\times 25}{10^6}=\\$0.0100,\\\\ r&=c_s/c_l=0.20.\\end{aligned}"}</MathBlock>

      <Prose>{"One correction makes the comparison honest. Anthropic's pricing page notes that Claude 4.7 and later models use a tokenizer that produces about 30% more tokens for the same text. Measured on the same text rather than the same token counts, Opus 4.7 then costs about 1.3 times as much as the formula says and "}<InlineMath>{"r"}</InlineMath>{" falls to about 0.15. Count tokens with each model's own tokenizer before comparing prices."}</Prose>

      <Prose>{"If a router sends a share "}<InlineMath>{"p_i"}</InlineMath>{" of requests to model "}<InlineMath>{"i"}</InlineMath>{", the expected cost per request is the weighted average"}</Prose>

      <MathBlock label="Expected cost of a routing mix">{"\\mathbb{E}[\\text{cost}]=\\sum_i p_i\\,c_i."}</MathBlock>

      <Prose>{"Minimising this alone is useless: the answer is always \"send everything to the cheapest model\". Every routing method in this lesson, like the two papers it draws on, treats quality as a constraint (reach at least a target quality) and minimises cost subject to it. That needs a way to measure quality."}</Prose>

      <H3>{"An evaluation table"}</H3>
      <Prose>{"The measurement this lesson uses throughout is an "}<strong>{"evaluation table"}</strong>{": a set of requests, each answered by both models, with every answer graded right or wrong. Without both answers you cannot say what a routing decision cost: if a request went to the small model and was answered wrongly, you need to know whether the large model would have been right. The lesson's table has 1,200 synthetic requests from four kinds of traffic (chat, extraction, code and reasoning). A hidden difficulty for each request sets how likely each model is to be right; the router never sees it. The first 600 rows are for fitting routers, the last 600 for measuring them. Over the 600 test requests the small model is right on 67.2% and the large model on 89.7%."}</Prose>

      <Program file="make_workload.py" />
      <Output file="make_workload.py.stdout.txt" />

      <Prose>{"The per-category lines show why an average can mislead. The small model is right on 72.0% of chat but only 48.5% of reasoning requests. A router that sent all reasoning traffic to the small model would barely move the overall average, because reasoning is about one request in seven, while the people asking those questions would get a wrong answer half the time. Quality must be measured per slice of traffic, not only in total (section 9 returns to this)."}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <H2>{"3. Deciding before any model runs"}</H2>

      <Prose>{"A router that decides first can use only what is in the request. Start with rules. The programme below turns a prompt into four features and applies three readable rules: code, two or more reasoning phrases, or a prompt of 1,500 tokens or more go to the large model."}</Prose>

      <Program file="features.py" />
      <Output file="features.py.stdout.txt" />

      <Prose>{"Each rule reads a feature, and each feature's pattern can be tested on its own. That matters more than it looks. A pattern that treats any bracket as a sign of mathematics matches the "}<code>{"(...)"}</code>{" in "}<code>{"print('hello')"}</code>{" and in most ordinary sentences, and quietly sends a large share of traffic to the expensive model. Rules are cheap, fast, stateless and easy to explain to a colleague, and adding a model means adding a branch. Their weakness is the request they did not anticipate, such as a two-line question that needs expert reasoning, and they do not improve as traffic grows: a rule that misroutes a kind of request keeps misrouting it until someone notices. On the test half of the table, the rules send 40.8% of requests to the large model and reach quality 0.802 at a cost of 0.53 of always using the large model."}</Prose>

      <H3>{"A learned router"}</H3>
      <Prose>{"A learned router replaces hand-written conditions with a classifier fitted to the evaluation table. The label for each training request is whether the small model answered it correctly. Logistic regression is enough to see the whole mechanism: standardise each feature to mean 0 and standard deviation 1 on the training rows, form "}<InlineMath>{"z=b+\\sum_j w_j x_j"}</InlineMath>{", and read "}<InlineMath>{"P(\\text{small right})=\\sigma(z)=1/(1+e^{-z})"}</InlineMath>{". At serving time the request goes to the small model when this probability is at least a threshold "}<InlineMath>{"\\theta"}</InlineMath>{", otherwise to the large one. Here are two test requests passing through the fitted router."}</Prose>

      <MrLearnedTrace />

      <Prose>{"The two are rows 141 and 3 of the test half, which the programme output below lists as ids r0741 and r0603. Read the upper request from the top. The bias "}<InlineMath>{"b=0.78"}</InlineMath>{" starts the sum on the small model's side, because the small model is right on most training requests. Each feature then adds its weight times its standardised value: a short prompt, no reasoning phrases and a single question all push further towards \"small\". The sum is "}<InlineMath>{"z=1.82"}</InlineMath>{", the probability 0.86, and the request goes to the small model, which answers wrongly. The lower request's three reasoning phrases contribute a large negative term, its probability falls to 0.33 and it goes to the large model. The weights themselves are in the programme's output: reasoning phrases and extra questions count against the small model, and a long prompt slightly so."}</Prose>

      <Program file="learned_router.py" />
      <Output file="learned_router.py.stdout.txt" />

      <Prose>{"The classifier is useful but limited. Its test log-loss, 0.561, beats the 0.633 of always guessing the training rate, so the features carry information. But at "}<InlineMath>{"\\theta=0.5"}</InlineMath>{" it sends only 19.0% of requests to the large model and reaches quality 0.745; at "}<InlineMath>{"\\theta=0.7"}</InlineMath>{" it sends 45.5% and reaches 0.830 at a cost of 0.56, a little better than the rules. Raising "}<InlineMath>{"\\theta"}</InlineMath>{" trades cost for quality along a curve, which section 6 draws. Keep the rules as the baseline: a learned router that does not clearly beat them on the evaluation table is not worth its training pipeline, and the usual cause is too little or unrepresentative labelled data. The deeper limit is the input: request 141 looks easy in every feature the router has. Real routers use richer inputs, typically an embedding of the whole prompt, but the same limit applies to anything decided before an answer exists."}</Prose>

      <Prose>{"The same router with an ordinary library takes a few lines. scikit-learn's "}<code>{"LogisticRegression"}</code>{" with its default penalty minimises the same objective as the from-scratch version (the programme's docstring shows how the two are scaled), so the two should agree, and they do: the largest difference in a test probability is about 0.0001, and the two routers make the same choice for every test request at "}<InlineMath>{"\\theta=0.5"}</InlineMath>{" and 0.7."}</Prose>

      <Program file="router_sklearn.py" />
      <Output file="router_sklearn.py.stdout.txt" />

      <Prose>{"A classifier call adds latency before generation starts. For logistic regression on four numbers it is negligible; for a fine-tuned language-model classifier it is a model call of its own. Measure it on your serving hardware rather than assuming it is small, and set it against the time saved when the small model answers."}</Prose>
    </section>

    <section>
      <H2>{"4. Answer first, then decide: cascades"}</H2>

      <Prose>{"A cascade sends every request to the small model and looks at the answer before deciding. The drawing follows two requests from the test table through a cascade whose check compares the small model's confidence with a threshold "}<InlineMath>{"\\tau"}</InlineMath>{"."}</Prose>

      <MrCascadePath />

      <Prose>{"Start at the top strip. The confidence of an answer here is the lowest log-probability the small model gave to any token it generated: one very unlikely token is a sign that the model was unsure somewhere. Request A's answer scores −0.43, to the right of "}<InlineMath>{"\\tau=-1.5"}</InlineMath>{", so it is returned after 1.81 s, and the request cost only the small model. Request B's answer scores −3.18, in the shaded region; it is discarded and the large model answers from scratch. B pays for both models and waits for both, 6.98 s, where the large model alone would have taken 5.25 s. Written as a rule,"}</Prose>

      <MathBlock label="Escalation rule">{"\\text{escalate}\\iff \\min_t \\log p(y_t\\mid y_{<t},x)<\\tau ."}</MathBlock>

      <Prose>{"Lowering "}<InlineMath>{"\\tau"}</InlineMath>{" (towards −5) keeps more small answers, which is cheaper and lets more wrong answers through; raising it escalates more. The token log-probability is one of three common checks:"}</Prose>
      <ul>
        <li><strong>{"Model confidence"}</strong>{", as above, from the log-probabilities most serving APIs can return. It is free, but a model can be confidently wrong."}</li>
        <li><strong>{"Structural validation."}</strong>{" The answer must be valid JSON, a well-formed function call, or a number that satisfies a check. A failure is unambiguous, so this is the most reliable signal when the task has a format ("}<a href={lesson('structured-output-constrained-decoding-outlines-xgrammar')}>{"Structured Output & Constrained Decoding"}</a>{" shows how to make the format itself hard to break)."}</li>
        <li><strong>{"A verifier"}</strong>{": a separate model that scores the question and answer. FrugalGPT, the cascade paper discussed in section 6, trains a small DistilBERT regression model for this. It is the most informative signal and the most work: it is one more model to train, serve and keep calibrated."}</li>
      </ul>

      <Prose>{"The idea of letting a cheap model try first also appears inside a single generation: "}<a href={lesson('speculative-decoding')}>{"speculative decoding"}</a>{" has a small draft model propose tokens that the large model checks. The difference is the unit. Speculative decoding verifies tokens and its output is exactly what the large model would have produced; a cascade judges a whole answer and, when it keeps the small answer, returns a different and possibly worse one."}</Prose>

      <Prose>{"An escalated request also repeats work. The large model must process the whole prompt itself: the small model's key/value cache belongs to a different model and cannot be reused. What can help is the large pool's own "}<a href={lesson('prefix-caching-prompt-caching')}>{"prefix cache"}</a>{": if many requests share a long system prompt, the large model has probably cached it already, and escalation then pays only for the rest of the prompt and the answer."}</Prose>
    </section>

    <section>
      <H2>{"5. When a cascade pays, and what it costs in time"}</H2>

      <Prose>{"Let "}<InlineMath>{"h"}</InlineMath>{" be the share of requests whose small answer is kept. Every request pays "}<InlineMath>{"c_s"}</InlineMath>{"; the share "}<InlineMath>{"1-h"}</InlineMath>{" that is escalated pays "}<InlineMath>{"c_l"}</InlineMath>{" as well:"}</Prose>

      <MathBlock label="Expected cost of a cascade">{"\\begin{aligned}\\mathbb{E}[\\text{cascade}]&=h\\,c_s+(1-h)(c_s+c_l)\\\\ &=c_s+(1-h)\\,c_l .\\end{aligned}"}</MathBlock>

      <Prose>{"The cascade is cheaper than always using the large model when"}</Prose>

      <MathBlock label="Break-even condition">{"\\begin{aligned}c_s+(1-h)\\,c_l&<c_l\\\\ \\iff (1-h)\\,c_l&<c_l-c_s\\\\ \\iff h\\,c_l&>c_s\\\\ \\iff h&>\\frac{c_s}{c_l}=r .\\end{aligned}"}</MathBlock>

      <Prose>{"The cascade pays as soon as the small model's answer is kept for more than a share "}<InlineMath>{"r"}</InlineMath>{" of requests. With "}<InlineMath>{"r=0.20"}</InlineMath>{" that is one request in five; the first lines of "}<code>{"cascade.py"}</code>{"'s output check it: at "}<InlineMath>{"h=0.2"}</InlineMath>{" the cascade costs exactly what the large model does, at "}<InlineMath>{"h=0.5"}</InlineMath>{" it costs 0.70 of it. Dividing by "}<InlineMath>{"c_l"}</InlineMath>{" gives the cost in units of one large-model request, "}<InlineMath>{"r+(1-h)"}</InlineMath>{", the straight line drawn below."}</Prose>

      <Prose>{"So cost is rarely what stops a cascade. Two other terms decide it. "}<strong>{"Quality"}</strong>{": every small answer that is kept and wrong is a mistake the large model would mostly have avoided, so the threshold must keep few wrong answers. "}<strong>{"Latency"}</strong>{": every escalated request waits for both models in turn. The lab asks how far the threshold can be lowered before quality falls, and what the escalated requests pay in time. The upper strip places every test request at its small answer's confidence, in two rows for right and wrong small answers, and the histograms under it show how long kept and escalated requests wait. Below the two sliders, a line plots cost against "}<InlineMath>{"h"}</InlineMath>{"."}</Prose>

      <MrCascadeLab />

      <Prose>{"At the default "}<InlineMath>{"\\tau=-1.5"}</InlineMath>{", the cascade keeps the small answer for 51.2% of requests, only 6 of them wrong, and its quality, 0.897, matches always using the large model at 0.69 of the cost. Wrong small answers sit mostly to the left of right ones, which is what makes the check work, but the rows overlap. Move "}<InlineMath>{"\\tau"}</InlineMath>{" to −2.5: 73.0% are kept, the cost falls to 0.47, but 53 wrong answers get through and quality drops to 0.840. Move it to −0.5 and nearly every answer is escalated, including many the small model got right: the cascade then costs almost as much as the large model while adding the small model's time to most requests."}</Prose>

      <Prose>{"Now move the cost ratio. The break-even line follows "}<InlineMath>{"r"}</InlineMath>{", and the operating point moves with it, but the strip and the latencies do not change: the threshold decides quality and waiting, the price ratio decides only whether the result is cheaper. The latency histograms above the sliders show the real price of escalation. Kept answers arrive in 1.74 s on average; escalated ones take 8.56 s, with a 95th percentile near 19 s, because every escalated request has waited for a small answer that was then discarded. For an interactive chat that delay may be unacceptable even when the money saved is large. Streaming the small answer and replacing it on escalation hides the wait but shows the user text that is then withdrawn; most products avoid that."}</Prose>

      <Prose>{"The programme prints the same sweep. Its threshold values are the ones a team would actually compare: choose "}<InlineMath>{"\\tau"}</InlineMath>{" on the training half, then report the test half, as practice 6 asks."}</Prose>

      <Program file="routing_data.py" />
      <Program file="cascade.py" />
      <Output file="cascade.py.stdout.txt" />
    </section>

    <section>
      <Alias id="6-visual-walkthrough" />
      <Alias id="7-decision-matrix" />
      <H2>{"6. Comparing routers on one table"}</H2>

      <Prose>{"Every router has a knob: the cascade's "}<InlineMath>{"\\tau"}</InlineMath>{", the learned router's "}<InlineMath>{"\\theta"}</InlineMath>{". Sweeping a knob traces a curve of cost against quality, and comparing routers means comparing curves on the same requests. Two reference points anchor the picture: always small (cost "}<InlineMath>{"r"}</InlineMath>{", quality 0.672) and always large (cost 1, quality 0.897). The dashed line between them is a "}<strong>{"random mix"}</strong>{": send a fixed share of requests to the large model at random. A router is worth having only if it beats that line. The lab asks which router reaches a quality target most cheaply, and how the answer changes with the price ratio."}</Prose>

      <MrFrontierLab />

      <Prose>{"Good points are to the upper left: high quality at low cost. At "}<InlineMath>{"r=0.20"}</InlineMath>{" and a target of 0.85, the cascade gets there at a cost of 0.49 ("}<InlineMath>{"\\tau=-2.4"}</InlineMath>{"), the learned router at 0.63 ("}<InlineMath>{"\\theta=0.73"}</InlineMath>{") and a random mix at 0.83; the rules, at 0.802, cannot reach it. The cascade wins because it sees the answer. Now raise "}<InlineMath>{"r"}</InlineMath>{" to 0.50: the cascade's curve shifts right by the whole increase, since every request pays the small model, while the learned router's shifts only for requests it sends to the small model. At that ratio the learned router reaches 0.85 at 0.77 and the cascade at 0.79. A cascade is the better design when the small model is much cheaper than the large one; as the two prices approach each other, paying twice stops making sense."}</Prose>

      <Prose>{"The white diamond is a router that knew both answers in advance: send each request to the small model exactly when the small model is right. It reaches 0.902 at a cost of 0.46. No real router can do that, but the distance between it and the curves measures how much a better signal could still save."}</Prose>

      <H3>{"What the published routers measured"}</H3>
      <Prose>{"The same picture organises the two papers this lesson builds on. "}<strong>{"RouteLLM"}</strong>{" (Ong and colleagues, 2024) trains routers that choose between a strong and a weak model before generation, from human preference data collected by Chatbot Arena, augmented in some experiments with judgements by GPT-4. Its strong model is GPT-4 (gpt-4-1106-preview) and its weak one Mixtral 8x7B. A router estimates the probability that the strong model wins and routes to it when that probability is at least a threshold "}<InlineMath>{"\\alpha"}</InlineMath>{", exactly the role "}<InlineMath>{"\\theta"}</InlineMath>{" plays above. Four routers are compared: a similarity-weighted Bradley–Terry ranking computed at inference time from the most similar training prompts, matrix factorisation, a BERT-base classifier and a Llama 3 8B classifier. Results are reported as the "}<strong>{"performance gap recovered"}</strong>{", "}<InlineMath>{"\\mathrm{PGR}=(q_{\\text{router}}-q_{\\text{weak}})/(q_{\\text{strong}}-q_{\\text{weak}})"}</InlineMath>{", against the share of calls that go to the strong model."}</Prose>

      <Prose>{"Its numbers need their setting attached. On MT Bench, the matrix-factorisation router trained on Arena data alone reached 95% of GPT-4's performance with 26% of calls going to GPT-4; trained on the data augmented with GPT-4 judgements, it needed 14% (both from the LMSYS announcement). In the paper's table for the augmented data, the same router needs 13.4% of calls to GPT-4 to recover half the performance gap and 31.3% to recover 80% of it, against about 49% and 78% for a random router. The announcement converts these into cost reductions of over 85% on MT Bench, 45% on MMLU and 35% on GSM8K compared with using GPT-4 alone, and reports matching the commercial routers it tested at over 40% lower cost. The share of strong-model calls is not the same as the share of cost; the two should not be mixed."}</Prose>

      <Prose>{"FrugalGPT"}{" (Chen, Zaharia and Zou; arXiv 2023, Transactions on Machine Learning Research 2024) studies cascades. It sends a query to a list of model APIs in turn and returns the first answer whose score from a learned scorer exceeds that model's threshold; the list and the thresholds are chosen to maximise quality within a cost budget. Its experiments use three datasets, HEADLINES (finance news), OVERRULING (legal sentences) and COQA (reading comprehension). The headline claim, matching GPT-4's performance at up to 98% lower cost, is the HEADLINES result (a 98.3% saving); the savings on the other two datasets are 73.3% against GPT-4 and 59.2% against GPT-3. The paper also reports cascades that beat GPT-4's accuracy at the same cost, because a cheaper model is sometimes right where GPT-4 is wrong. The lesson's table has a few such requests: at "}<InlineMath>{"\\tau=-0.5"}</InlineMath>{" and −1.0 the cascade scores 0.898, a hair above the large model's 0.897."}</Prose>
    </section>

    <section>
      <H2>{"7. Trying a challenger model"}</H2>

      <Prose>{"Models change: a provider releases a cheaper version, or a team fine-tunes its own. Before moving traffic, the challenger has to be measured against the current model, the champion, on real requests. The first decision is what to hash when assigning requests to the two. The drawing assigns three four-turn conversations, sending half of all keys to the challenger so both colours appear."}</Prose>

      <MrSessionKeys />

      <Prose>{"With the turn as the key, conversations 1 and 2 switch model mid-conversation. Each model then reads the other's previous answers as if they were its own, so the quality measured for either arm describes a mixture of the two models, and users may notice the change of voice. Hashing the conversation (or the user) keeps every turn on one arm. In a real experiment the challenger's share would be much smaller than half, which makes mixing rarer but does not remove it; practice 3 computes how often it happens."}</Prose>

      <Prose>{"A fixed split spends the same share on the challenger however clearly it is winning or losing. A "}<strong>{"multi-armed bandit"}</strong>{" shifts traffic as evidence accumulates. Each model is an arm whose reward is the quality of an answer minus a cost penalty. The UCB1 policy (Auer, Cesa-Bianchi and Fischer, 2002) chooses, at step "}<InlineMath>{"t"}</InlineMath>{", the arm with the largest optimistic estimate"}</Prose>

      <MathBlock label="UCB1 with a cost penalty">{"i^*=\\arg\\max_i\\left(\\bar{g}_i-\\alpha\\,c_i+\\sqrt{\\frac{2\\ln t}{n_i}}\\right),"}</MathBlock>

      <Prose>{"where "}<InlineMath>{"\\bar{g}_i"}</InlineMath>{" is the share of arm "}<InlineMath>{"i"}</InlineMath>{"'s answers judged good so far, "}<InlineMath>{"c_i"}</InlineMath>{" its cost per request, "}<InlineMath>{"\\alpha"}</InlineMath>{" the price of one unit of cost in units of quality, and "}<InlineMath>{"n_i"}</InlineMath>{" the number of times the arm has been chosen. The square-root term is large for an arm that has been tried rarely, so neither arm is abandoned on a few unlucky samples. The programme runs the assignment check and then 5,000 bandit steps."}</Prose>

      <Program file="champion_challenger.py" />
      <Output file="champion_challenger.py.stdout.txt" />

      <Prose>{"The challenger, which is better and cheaper, receives 68% of traffic after 100 requests and 83.4% after 5,000; the mean rewards converge on the true values, 0.700 and 0.780. UCB1 keeps sending some traffic to the champion forever, at a slowly falling rate, which is the price of not trusting early evidence. The same machinery evaluates variants that are not meant to be cheaper, such as a safety-tuned model: give it a small share of conversations, compare refusal rates and quality side by side, and widen its share only once the difference is measured. Two cautions apply in practice. Rewards for conversations arrive late (a user's complaint, a resolved ticket), so a bandit must assign per conversation, as above, and update when the outcome is known. And a bandit optimises the reward it is given; if the quality judge is wrong for one kind of request, the bandit will confidently route that kind to the wrong model."}{" "}<a href={"/learn/topic/exploration-vs-exploitation-greedy-ucb-thompson-sampling#5-hope-first"}>{"Exploration vs Exploitation"}</a>{" shows where the UCB1 bonus comes from and compares the rule with others."}</Prose>
    </section>

    <section>
      <H2>{"8. Several models on shared GPUs"}</H2>

      <Prose>{"The router's pools have to live somewhere. The simplest arrangement gives each model its own replicas, sized for that model's peak traffic. With a dozen models, most of those GPUs are idle most of the time, because each model's traffic peaks at a different moment. Three techniques share GPUs among models."}</Prose>

      <Prose><strong>{"Adapters on one base model."}</strong>{" Many \"models\" in a product are fine-tuned variants of the same base: one for support, one for SQL, one for legal text. A LoRA adapter stores each variant's change as two small low-rank matrices per adapted weight matrix, so one GPU can hold the base once and many adapters beside it. The drawing puts the arithmetic on an 80 GB GPU."}</Prose>

      <MrGpuMemory />

      <Prose>{"A rank-"}<InlineMath>{"k"}</InlineMath>{" adapter on a "}<InlineMath>{"d_{\\text{in}}\\times d_{\\text{out}}"}</InlineMath>{" matrix adds "}<InlineMath>{"k(d_{\\text{in}}+d_{\\text{out}})"}</InlineMath>{" parameters. For a Llama-3-8B-shaped model, rank 16 on the four attention projections of 32 layers is 13.6 million parameters, 27.3 MB in bfloat16, 0.17% of the base. Ten variants as full copies need 160 GB of weights; as adapters, 16.3 GB."}</Prose>

      <Program file="adapter_memory.py" />
      <Output file="adapter_memory.py.stdout.txt" />

      <Prose>{"Memory is half the problem; the other half is batching. Requests for different adapters should run in the same batch, or the GPU runs one adapter's small batch at a time. S-LoRA (Sheng and colleagues, 2023) keeps adapters in host memory, loads the ones running queries need, manages adapter weights and the KV cache in one paged memory pool, and batches requests for different adapters with custom kernels; it reports serving thousands of adapters and up to four times the throughput of HuggingFace PEFT and of vLLM with simple LoRA support. Punica (Chen and colleagues, 2023) reports about 12 times the throughput of leading systems for multi-LoRA serving, at about 2 ms extra per token. vLLM exposes the same idea as server options: an adapter is selected by giving its name as the request's "}<code>{"model"}</code>{", so to the router each adapter looks like one more model."}</Prose>

      <Program file="configs/vllm-multi-lora.sh" language="bash" />

      <Prose>{"The script was written from vLLM's documentation as read on 8 December 2026 and was not run here, because vLLM is not installed on the machine that produced this lesson. "}<code>{"--max-loras"}</code>{" is the number of adapters that can appear in one batch; requests for an adapter outside that set wait until a slot frees, so a router that knows which adapters are loaded on which replica can avoid that wait. The Kubernetes Gateway API Inference Extension's endpoint picker uses loaded adapters as one of its signals for this reason (see "}<a href={lesson('request-routing-load-balancing') + '#9-the-same-policies-in-ordinary-proxies-and-llm-routers'}>{"Request Routing's survey of LLM routers"}</a>{")."}</Prose>

      <Prose><strong>{"Partitioning a GPU."}</strong>{" NVIDIA's Multi-Instance GPU (MIG) splits supported GPUs into up to seven instances, each with its own streaming multiprocessors, L2 cache slice, memory controllers and memory. Several small models can then share one large GPU without one model's burst slowing another. The cost is rigidity: an instance's size is fixed until it is reconfigured, so a model whose traffic grows cannot borrow its neighbour's idle share."}</Prose>

      <Prose><strong>{"Pooling GPUs across models."}</strong>{" AlpaServe (Li and colleagues, OSDI 2023) goes the other way: it spreads several models across a group of GPUs with model parallelism even when each would fit on one GPU, so that a burst for any one model can use the whole group. This is "}<strong>{"statistical multiplexing"}</strong>{": the group is sized for the sum of traffic, whose peaks are smoother than each model's. On production traces it reports serving up to 10 times the request rate, or 6 times the burstiness, while keeping more than 99% of requests within their latency targets. The trade is the communication overhead of model parallelism, which pays when traffic is bursty and not when every model is busy all the time."}</Prose>

      <Prose>{"Loading a model on demand is the fallback when none of these fit: keep rarely used models off the GPU and load them when a request arrives. Loading tens of gigabytes of weights takes seconds to minutes, so the router must either accept that delay for those models or send their requests to another model while the load completes. "}<a href={lesson('autoscaling-gpu-resource-management')}>{"Autoscaling & GPU Resource Management"}</a>{" covers cold starts."}</Prose>
    </section>

    <section>
      <Alias id="5-production-implementation" />
      <H2>{"9. Routers in production"}</H2>

      <Prose>{"The same choices appear in products, with different amounts of the decision exposed. These descriptions are from each source as read on 8 December 2026."}</Prose>
      <ul>
        <li><strong>{"Provider model families."}</strong>{" Anthropic's pricing page advises choosing Haiku for simple tasks, Sonnet for most production workloads and Opus for the most complex reasoning; it leaves the choice to the caller, which is static routing. OpenAI's GPT-5 system card (7 August 2025) describes ChatGPT as a fast model, a deeper reasoning model and a real-time router that picks between them by conversation type, complexity, tool needs and explicit intent (such as asking the model to think hard), trained continuously on signals including when users switch models, preference rates and measured correctness. In the API, developers choose the GPT-5 models directly."}</li>
        <li><strong>{"RouteLLM"}</strong>{" is open-source code from LMSYS: a drop-in replacement for OpenAI's client, or an OpenAI-compatible server, with the paper's trained routers (section 6) ready to use."}</li>
        <li><strong>{"LiteLLM"}</strong>{" is an open-source proxy with one OpenAI-compatible endpoint in front of many providers and self-hosted models. Its routing strategies choose among deployments of the "}<em>{"same"}</em>{" model: "}<code>{"simple-shuffle"}</code>{" (random, weighted by rate limits), "}<code>{"least-busy"}</code>{", "}<code>{"latency-based-routing"}</code>{", "}<code>{"usage-based-routing"}</code>{" (the deployment with the lowest tokens-per-minute usage in the current minute) and "}<code>{"cost-based-routing"}</code>{". Choosing "}<em>{"between"}</em>{" models is the separate Auto Router, whose complexity router scores each prompt with fixed heuristics (token count, code, reasoning markers, technical terms, simple-question phrases, multi-step patterns and the number of questions) and maps four tiers to models: rule-based routing as in section 3. Fallbacks send a request to another model when one fails or its context is too long."}</li>
      </ul>

      <Prose>{"The configuration below sets up that rule-based router and a small-to-large fallback. Like the vLLM script, it was written from the documentation and not run here; check it with your LiteLLM version."}</Prose>

      <Program file="configs/litellm-router.yaml" language="yaml" />
    </section>

    <section>
      <Alias id="8-what-scales-and-what-doesnt" />
      <Alias id="9-failure-modes-and-gotchas" />
      <H2>{"10. How routing fails"}</H2>

      <Prose>{"Each failure below has appeared in a section above; here they are seen from the incident side."}</Prose>
      <ul>
        <li><strong>{"Averages hide a failing slice."}</strong>{" A router that sends one kind of request to a model that cannot handle it moves the overall quality very little when that kind is rare (section 2). Measure quality per slice: per model, per task type, per confidence band, and especially the cells where they meet, such as \"legal questions routed to the small model\". Link support tickets back to the routing decision of the request they complain about."}</li>
        <li><strong>{"Router bias."}</strong>{" A classifier trained on labels dominated by one model learns to predict that model for every ambiguous request, and the router adds little. Watch the share each model receives against its design target, and correct with reweighted training or recalibrated thresholds."}</li>
        <li><strong>{"Router drift."}</strong>{" A router is fitted to one pair of models and one traffic mix. When either model is updated, its labels are wrong: requests the old large model needed may now be easy for the updated small one. Retrain or re-evaluate the router whenever a model in the pool changes, and version the router with the models."}</li>
        <li><strong>{"Wrong capability assumptions."}</strong>{" \"Send code to the code model\" assumes the code model is better at all code. A model fine-tuned mostly on Python and JavaScript may be worse than the general model on Rust or SQL dialects. Every routing rule is a claim to be checked on graded examples from the slice it routes."}</li>
        <li><strong>{"Cascade loops."}</strong>{" A verifier that rejects the large model's answer too must not send the request back round the cascade. Cap the escalation depth (two levels in a two-model cascade) and return the best available answer at the cap."}</li>
        <li><strong>{"Escalation rate as a load signal."}</strong>{" If a product change makes most requests hard, a cascade escalates most of them, its cost exceeds always-large and its latency doubles (section 5). Alert on the escalation rate as you would on queue depth."}</li>
        <li><strong>{"Rate limits on one model."}</strong>{" When the small model's provider rate-limits, a fallback that sends all overflow to the large model can exceed its budget and its own rate limit at once. Track each model's quota headroom and let the router see it, or shed load deliberately ("}<a href={lesson('rate-limiting-quota-management-fairness')}>{"Rate Limiting & Fairness"}</a>{")."}</li>
        <li><strong>{"Unpinned versions."}</strong>{" During a rolling deployment the name \"small model\" can mean two different weights. Treat each version as its own routing target, with its own evaluation history."}</li>
        <li><strong>{"Mixed arms in an experiment."}</strong>{" Assign challenger experiments per conversation, not per turn (section 7)."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-self-check-exercises" />
      <H2>{"11. Practice"}</H2>

      <Prose>{"Each task changes the numbers or the setting of an example in the lesson. Attempt it before opening the hint, and the hint before the solution."}</Prose>

      <section className="mr-practice" data-lesson-exercise>
        <H3>{"1. Price a cascade against an upfront router"}</H3>
        <Prose>{"A small model costs $0.40 per million input tokens and $1.60 per million output tokens; a large model $6 and $30. Requests average 600 input and 250 output tokens. Find "}<InlineMath>{"c_s"}</InlineMath>{", "}<InlineMath>{"c_l"}</InlineMath>{" and the share of small answers a cascade must keep to be cheaper than always using the large model. A cascade on your traffic keeps 74% of small answers. A vendor's classifier, sold as \"92% accurate\", sends 30% of requests to the large model. Which costs less per request? Why can you not compute the classifier's cost from its accuracy?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Price each model with the token counts, divide to get "}<InlineMath>{"r"}</InlineMath>{", and use section 5's condition. For the classifier, the cost depends on where it sends requests, not on how often it is right."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Small: "}<InlineMath>{"(600\\times 0.40+250\\times 1.60)/10^6=\\$0.00064"}</InlineMath>{". Large: "}<InlineMath>{"(600\\times 6+250\\times 30)/10^6=\\$0.0111"}</InlineMath>{". So "}<InlineMath>{"r=0.0577"}</InlineMath>{", and the cascade is cheaper than always-large once it keeps more than 5.8% of small answers. Cascade at "}<InlineMath>{"h=0.74"}</InlineMath>{": "}<InlineMath>{"0.00064+0.26\\times 0.0111=\\$0.00353"}</InlineMath>{" per request, 0.318 of always-large. Classifier: "}<InlineMath>{"0.70\\times 0.00064+0.30\\times 0.0111=\\$0.00378"}</InlineMath>{", 0.340. The cascade is slightly cheaper even though every escalated request pays twice, because the small model is so cheap. Accuracy says how often the classifier's prediction is right, not which model it chooses: a classifier can be 92% accurate while sending 10% or 50% of traffic to the large model. Cost needs the routing mix; quality needs the evaluation table. Neither price comparison says which answers are better, so compare the two designs on graded requests before choosing."}</Prose></details>
      </section>

      <section className="mr-practice" data-lesson-exercise>
        <H3>{"2. Choose a threshold under two service targets"}</H3>
        <Prose>{"A cascade with "}<InlineMath>{"r=0.12"}</InlineMath>{" was measured at three thresholds. At "}<InlineMath>{"\\tau=-3.5"}</InlineMath>{" it keeps 86% of small answers and quality is 0.910; at −2.5, 71% and 0.945; at −1.8, 55% and 0.962. Always using the large model gives 0.965. Escalated requests take 2.4 s longer than kept ones. Find each threshold's cost relative to always-large. Choose a threshold for (a) a consumer product that needs quality of at least 0.94 at the lowest cost, and (b) an enterprise product that needs at least 0.96 and a tight 95th-percentile latency."}</Prose>
        <details><summary>Hint</summary><Prose>{"Cost is "}<InlineMath>{"r+(1-h)"}</InlineMath>{". For (b), ask what share of requests carries the extra 2.4 s, and compare it with 5%."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Costs: "}<InlineMath>{"0.12+0.14=0.26"}</InlineMath>{", "}<InlineMath>{"0.12+0.29=0.41"}</InlineMath>{" and "}<InlineMath>{"0.12+0.45=0.57"}</InlineMath>{" of always-large. (a) −3.5 misses 0.94; −2.5 meets it at 0.41, the cheapest that does. (b) Only −1.8 reaches 0.96, at 0.57 of the large model's cost, but 45% of requests are escalated. Since far more than 5% of requests carry the extra 2.4 s, the 95th percentile includes the escalation delay. If the latency target cannot absorb it, the cascade is the wrong design for this product: route upfront (accepting a learned router's lower quality per unit of cost, section 6), or send this product's traffic straight to the large model, whose cost is only 1/0.57 ≈ 1.75 times the cascade's."}</Prose></details>
      </section>

      <section className="mr-practice" data-lesson-exercise>
        <H3>{"3. How often does a per-turn split mix models?"}</H3>
        <Prose>{"An experiment sends 20% of keys to a challenger by hashing the turn ID. After two weeks the champion scores 0.812 and the challenger 0.826, and the team proposes switching. Assuming the hash assigns turns independently, what share of six-turn conversations has every turn on one model? What exactly did the two scores measure, and what would you change before deciding?"}</Prose>
        <details><summary>Hint</summary><Prose>{"A conversation stays on one model if all six turns go to the champion or all six go to the challenger."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"The share is "}<InlineMath>{"0.8^6+0.2^6=0.2621+0.0001\\approx 0.262"}</InlineMath>{", so about 74% of six-turn conversations mix the two models. The challenger's score mostly measures its turns written on top of the champion's previous answers, and the champion's score includes turns that follow the challenger's. A difference of 0.014 between two such mixtures says little about either model on its own; it may even come from the challenger benefiting from the champion's context. Rerun with the conversation or user ID as the key, so each conversation stays on one arm, score whole conversations, and check the difference against its run-to-run variation before switching."}</Prose></details>
      </section>

      <section className="mr-practice" data-lesson-exercise>
        <H3>{"4. Route the steps of an agent"}</H3>
        <Prose>{"An agent run has four kinds of step: one planning call that splits a goal into about twelve subtasks; twelve tool-selection calls that must return valid JSON naming one of 50 tools; twelve summaries of a tool's JSON output in one sentence; and one final answer that combines the summaries. Choose a model and a routing method for each step, and describe how you would attribute cost to each run."}</Prose>
        <details><summary>Hint</summary><Prose>{"Ask for each step how bad an error is downstream, and whether its output can be checked mechanically."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"One reasonable design. Planning: the large model, by a fixed rule; it is one call per run and a bad plan spoils every later step, so this is where quality pays most. Tool selection: a cascade with structural validation; the small or medium model answers, the JSON is parsed and the tool name checked against the list, and only failures go to the large model, once. Summaries: the small model by rule; one sentence from structured data rarely needs more, and a sample can be graded to confirm it. Final answer: a rule on the total length of the summaries (or the number of subtasks), sending long syntheses to the large model. Cost: record model, version, input and output tokens for every call with the run ID, price each call with that model's prices, and sum per run and per step type. Report cost per run beside quality and latency, so a change in routing shows up as a change in all three. Other designs are fine if each choice is justified by the step's error cost and checkability."}</Prose></details>
      </section>

      <section className="mr-practice" data-lesson-exercise>
        <H3>{"5. Read a quality dashboard"}</H3>
        <Prose>{"A dashboard shows per-model quality over 30 days: small model 0.903 on 58% of traffic, medium 0.858 on 35%, large 0.874 on 7%; the overall figure is steady. A legal team reports three weeks of wrong answers on contract questions. Legal questions are 3% of traffic, all routed to the small model, and their quality fell from 0.86 to 0.52 three weeks ago. Compute the overall quality, how far the legal failure moved it, and why the per-model view also missed it. What would you add?"}</Prose>
        <details><summary>Hint</summary><Prose>{"The overall figure is the traffic-weighted average of the per-model figures. A slice's change moves the overall figure by its share times the change."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Overall: "}<InlineMath>{"0.58\\times 0.903+0.35\\times 0.858+0.07\\times 0.874=0.885"}</InlineMath>{". The legal collapse moved it by "}<InlineMath>{"0.03\\times(0.86-0.52)\\approx 0.010"}</InlineMath>{", easily lost in day-to-day noise. The per-model view missed it too: legal is about 5% of the small model's traffic (3 of its 58 points), so the small model's figure fell by only about 0.018. The failure lives in one cell, (small model, legal), which neither the total nor the per-model figure shows. Add quality per task type and per (model, task type) cell with its own alert threshold, sized by how many graded samples each cell gets; route legal questions by rule until a fix is verified; and join support tickets to the routing decision of the request they concern, so a burst of complaints points at a cell."}</Prose></details>
      </section>

      <section className="mr-practice" data-lesson-exercise>
        <H3>{"6. Fit a threshold for one slice"}</H3>
        <Prose>{"Using "}<code>{"workload.csv"}</code>{", "}<code>{"routing_data.py"}</code>{" and "}<code>{"score_cascade"}</code>{", take only the rows whose category is "}<code>{"code"}</code>{". With "}<InlineMath>{"r=0.15"}</InlineMath>{", choose the threshold "}<InlineMath>{"\\tau"}</InlineMath>{" from −5.0 to 0.0 in steps of 0.1 that minimises cost on the code rows of the "}<em>{"train"}</em>{" half, subject to quality of at least 0.79 there. Report its kept share, quality and cost on the train rows, then on the code rows of the test half. Success criteria: the threshold is chosen without looking at test rows, and every number comes from your run."}</Prose>
        <details><summary>Hint</summary><Prose>{"Filter with "}<code>{"[r for r in load(\"train\") if r[\"category\"] == \"code\"]"}</code>{". Round each threshold, "}<code>{"round(-5.0 + 0.1 * k, 1)"}</code>{", so that −2.6 is exactly −2.6 and not −2.5999999999999996. Among thresholds meeting the target, keep the one with the lowest cost."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"There are 130 code rows in the train half and 100 in the test half. The cheapest threshold reaching 0.79 on the train rows is "}<InlineMath>{"\\tau=-2.6"}</InlineMath>{": it keeps 71.5% of small answers (14 of them wrong), with quality 0.792 and cost 0.435 of always-large. On the test code rows the same threshold keeps 62.0%, with quality 0.820 and cost 0.530. The test numbers differ because 130 and 100 rows are small samples: the threshold was tuned to just clear the target on the train rows, and the test rows happen to be kinder in quality and less kind in cost. Report the test numbers, and with slices this small, give an interval or repeat on more data before promising a target. For comparison, the large model alone scores 0.846 on these train rows and 0.900 on these test rows."}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{"Further learning"}</H2>
      <ul>
        <li><a href="https://lmsys.org/blog/2024-07-01-routellm/">{"LMSYS blog: RouteLLM"}</a>{" (1 July 2024). A short account of training routers on preference data, with the cost–quality curves and the data-augmentation result quoted in section 6. Read after section 6's lab."}</li>
        <li><a href="https://arxiv.org/abs/2305.05176">{"Chen, Zaharia and Zou, FrugalGPT"}</a>{". Section 3 describes three ways to cut LLM cost (prompt adaptation, approximation and cascades) and the cascade's scorer and thresholds; the HEADLINES case study walks through one cascade in detail."}</li>
        <li><a href="https://arxiv.org/abs/2311.03285">{"Sheng and colleagues, S-LoRA"}</a>{". How adapter weights and the KV cache share one paged memory pool, and how requests for different adapters are batched. Read after section 8; "}<a href={lesson('continuous-batching-pagedattention')}>{"Continuous Batching & PagedAttention"}</a>{" supplies the background."}</li>
        <li><a href="https://docs.litellm.ai/docs/routing">{"LiteLLM routing documentation"}</a>{". A practical tour of load-balancing strategies, retries and fallbacks across model deployments."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{"Technical references"}</H2>
      <Prose>{"All pages were read on 8 December 2026."}</Prose>
      <ul>
        <li>{"Ong, Almahairi, Wu, Chiang, Wu, Gonzalez, Kadous and Stoica, "}<a href="https://arxiv.org/abs/2406.18665">{"RouteLLM: Learning to Route LLMs with Preference Data"}</a>{" (arXiv 2406.18665, v4 February 2025): strong/weak models, threshold rule, the four routers (similarity-weighted Bradley–Terry, matrix factorisation, BERT-base, Llama 3 8B classifier), PGR and CPT, MT Bench table values (section 6)."}</li>
        <li><a href="https://lmsys.org/blog/2024-07-01-routellm/">{"RouteLLM announcement"}</a>{": 26% and 14% GPT-4 calls for 95% of GPT-4 performance; cost reductions of over 85%, 45% and 35%; comparison with commercial routers."}</li>
        <li>{"Chen, Zaharia and Zou, "}<a href="https://arxiv.org/abs/2305.05176">{"FrugalGPT"}</a>{" (arXiv 2305.05176, 2023; "}<a href="https://mlanthology.org/tmlr/2024/chen2024tmlr-frugalgpt">{"TMLR 2024"}</a>{"): the cascade, DistilBERT scorer, datasets and Table 3 savings (sections 4 and 6)."}</li>
        <li><a href="https://platform.claude.com/docs/en/about-claude/pricing">{"Anthropic: Pricing"}</a>{": model prices, the tokenizer note for Claude 4.7 and later, and the model-choice advice (sections 2 and 9)."}</li>
        <li><a href="https://openai.com/index/gpt-5-system-card/">{"OpenAI: GPT-5 system card"}</a>{" (7 August 2025): the real-time router and its training signals."}</li>
        <li><a href="https://docs.litellm.ai/docs/routing">{"LiteLLM routing"}</a>{", "}<a href="https://docs.litellm.ai/docs/proxy/auto_routing">{"Auto Router"}</a>{" and "}<a href="https://docs.litellm.ai/docs/proxy/reliability">{"reliability"}</a>{": strategies, complexity-router dimensions and tiers, fallbacks."}</li>
        <li>{"Auer, Cesa-Bianchi and Fischer, “Finite-time Analysis of the Multiarmed Bandit Problem”, Machine Learning 47, 2002: the UCB1 policy (section 7)."}</li>
        <li>{"Sheng and colleagues, "}<a href="https://arxiv.org/abs/2311.03285">{"S-LoRA"}</a>{" (arXiv 2311.03285); Chen and colleagues, "}<a href="https://arxiv.org/abs/2310.18547">{"Punica"}</a>{" (arXiv 2310.18547): multi-adapter serving (section 8)."}</li>
        <li><a href="https://docs.vllm.ai/en/latest/features/lora/">{"vLLM: LoRA adapters"}</a>{" and "}<a href="https://docs.vllm.ai/en/latest/configuration/engine_args/">{"engine arguments"}</a>{": "}<code>{"--lora-modules"}</code>{", "}<code>{"--max-loras"}</code>{", "}<code>{"--max-lora-rank"}</code>{", "}<code>{"--max-cpu-loras"}</code>{", runtime loading."}</li>
        <li><a href="https://docs.nvidia.com/datacenter/tesla/mig-user-guide/introduction.html">{"NVIDIA MIG user guide"}</a>{": up to seven isolated GPU instances."}</li>
        <li>{"Li and colleagues, "}<a href="https://arxiv.org/abs/2302.11665">{"AlpaServe: Statistical Multiplexing with Model Parallelism for Deep Learning Serving"}</a>{" (OSDI 2023)."}</li>
      </ul>
      <Prose>{"Runnable files: "}<a href={CODE + 'README.md'} download>{"README.md"}</a>{" explains how to run them and "}<a href={CODE + 'data-provenance.md'} download>{"data-provenance.md"}</a>{" describes the synthetic table. The table itself is "}<a href={CODE + 'workload.csv'} download>{"workload.csv"}</a>{". Each "}<code>{".stdout.txt"}</code>{" file is the saved output of a run with Python 3.12.8; "}<code>{"router_sklearn.py"}</code>{" also used NumPy 2.4.4 and scikit-learn 1.7.2, and the other programmes use only the standard library."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{"Ready to continue"}</H2>
      <Prose>{"In brief: the model router chooses which model answers, before the instance picker chooses a replica. Routing needs an evaluation table in which every request was answered by every candidate model; cost is minimised subject to quality, and quality is checked per slice. Routers that decide first, by rules or a classifier, see only the request. A cascade sees the small model's answer, pays for both models on escalated requests, and is cheaper than always-large whenever it keeps more than a share "}<InlineMath>{"r=c_s/c_l"}</InlineMath>{" of small answers; its real costs are wrong answers kept and the wait added to escalated requests. Challengers are measured per conversation, and several models or adapters can share GPUs."}</Prose>
      <Prose>{"You are ready to move on if you can, without the page: derive the cascade's break-even and say why it is rarely the binding constraint; trace a request through a learned router and a cascade and say what each one could see; read a cost–quality plot and say which router to choose at a given price ratio; explain why per-turn experiment keys corrupt a comparison; and estimate the memory of a set of adapters."}</Prose>
      <Prose>{"Back to the support assistant from the opening: measure both models on a graded sample of its traffic, check per kind of question, and the cascade or router that wins is the one that reaches its quality target most cheaply on that table, not the one with the best published benchmark."}</Prose>
      <Prose>{"Next, "}<a href={lesson('rate-limiting-quota-management-fairness')}>{"Rate Limiting, Quota Management & Fairness"}</a>{" decides how much traffic each caller may send at all, which is the other half of keeping every model's pool within its budget."}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Multi-Model Serving & Model Routing',
  slug: 'multi-model-serving-model-routing',
  readTime: '~60 min read + 75 min practice',
  content: MultiModelLesson,
};
