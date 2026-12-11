import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { CostStack, UtilisationTax, BuyRent, ComplianceStep, Tornado } from '../../components/lesson-labs/CostTcoDrawings.jsx';
import { BreakEvenLab, ReserveLab } from '../../components/lesson-labs/CostTcoLabs.jsx';
import { Table } from '../../components/lesson-labs/CostTcoShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/cost-tco.css';

const CODE = '/learn-code/cost-tco/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="tco-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;

const INPUTS = [
  ['API price', '$0.10 per million input tokens, $0.32 per million output tokens', 'DeepInfra pricing page, Llama-3.3-70B-Instruct-Turbo, read 9 December 2026'],
  ['Node throughput', '24,525 tokens per second for 8 H100 GPUs, offline scenario', 'MLPerf Inference v4.1, Llama 2 70B, DGX H100 (result 4.1-0043), as reported by Microsoft, 31 March 2025'],
  ['Rent on demand', '$55.04 per hour for p5.48xlarge (8 × H100)', 'Vantage page for p5.48xlarge, from the AWS price list, read 9 December 2026'],
  ['Capacity block', '$47.757 per hour, p5.48xlarge, US East (N. Virginia)', 'Amazon EC2 Capacity Blocks pricing page, read 9 December 2026'],
  ['3-year commitment', '$23.777 per hour, p5.48xlarge', 'Vantage page, 3-Year Reserved, read 9 December 2026'],
  ['Spot', '$28.865 per hour, p5.48xlarge', 'Vantage page, read 9 December 2026; spot prices move by the hour'],
  ['Buy a server', '$319,924 for an 8 × H100 SXM5 server', 'Exxact TensorEX HGX H100 starting price, read 9 December 2026'],
  ['Power', '10.2 kW maximum per server; PUE 1.54; $0.0952 per kWh', 'NVIDIA DGX H100 user guide; Uptime Institute 2025 survey average; US EIA industrial average, September 2026'],
  ['Engineers', '$135,980 median wage; wages are 70.0% of compensation', 'US BLS software developers, May 2025; BLS employer costs, June 2026'],
];

const LEVERS = [
  ['Continuous batching', 'raises u: more tokens from the same node-hours', <a href={lesson('continuous-batching-pagedattention')}>{'Continuous Batching & PagedAttention'}</a>],
  ['Quantised weights and KV cache', 'raises the node rate R or fits the model on fewer GPUs, so N falls or K rises', <a href={lesson('kv-cache-memory-management')}>{'KV-Cache & Memory Management'}</a>],
  ['Speculative decoding', 'raises tokens per second per request; its effect on a node’s total throughput depends on the batch size', <a href={lesson('speculative-decoding')}>{'Speculative Decoding'}</a>],
  ['Prefix and response caching', 'lowers billed or computed volume V; the API side gets cache-read prices', <><a href={lesson('prefix-caching-prompt-caching')}>{'Prefix Caching'}</a>{', '}<a href={lesson('caching-strategies-semantic-exact-kv-cache-sharing')}>{'Caching Strategies'}</a></>],
  ['Model routing', 'moves part of V to a smaller model with a lower p or N/K', <a href={lesson('multi-model-serving-model-routing')}>{'Multi-Model Serving & Model Routing'}</a>],
  ['Autoscaling and right-sizing', 'pays for node-hours only when demand needs them; picks the GPU and node count for the load', <a href={lesson('autoscaling-gpu-resource-management')}>{'Autoscaling & GPU Resource Management'}</a>],
  ['Commitments and spot', 'lowers the price of a node-hour; section 4', '—'],
];

function CostTcoLesson() {
  return <div className="lesson-flow tco-flow">
    <section>
      <Prose>{'A team runs an assistant on a 70-billion-parameter open model and pays an API provider for every token. The bill has grown, and someone proposes renting GPUs and serving the model themselves. Someone else suggests buying servers outright. All three can be right: which one is cheapest depends on the volume, on how much of the paid capacity does useful work, on how many people it takes to run, and on prices that change every few months. This lesson builds the full monthly cost of each choice from sourced prices and finds where the answer changes.'}</Prose>

      <Prose opening="summary"><strong>{'You will learn to'}</strong>{' list every cost a deployment carries, not only the GPU or API line; compute what idle capacity adds to each token; find the volume at which self-hosting costs less than an API, with whole nodes and staff included; choose how many nodes to commit to when demand rises and falls through the week; compare buying with renting in cash and in depreciation; treat compliance and reliability as step costs; connect each cost lever to the term it changes; and run a sensitivity analysis that shows which assumption decides the answer.'}</Prose>

      <Prose opening="prerequisites"><strong>{'Prerequisites:'}</strong>{' '}<a href={lesson('inference-cost-economics-compute-scaling')}>{'Inference Cost Economics & Compute Scaling'}</a>{' (how a bill maps to tokens, how a rented device-hour becomes a cost per token, why capacity comes in whole slots, and why an algebraic crossover must be checked against the slot it lands on). This lesson takes those tools to the level of a whole deployment. '}<a href={lesson('autoscaling-gpu-resource-management')}>{'Autoscaling & GPU Resource Management'}</a>{' explains how a fleet follows demand hour by hour.'}</Prose>

      <Prose opening="route">{'Read sections 1–5 in order: they build the cost of one deployment, then compare the three ways to pay for it. Section 6 adds the costs that arrive in steps, section 7 maps the usual cost levers onto the model, and section 8 asks which assumption the answer depends on. Every number on the page comes from the programmes in section 8 and the inputs table in section 1; the two labs run the same model in the browser.'}</Prose>
    </section>

    <section>
      <Alias id="1-why-it-exists" />
      <Alias id="2-core-intuition" />
      <H2>{'1. What a total cost of ownership counts'}</H2>

      <Prose>{'Total cost of ownership (TCO) is everything you pay to keep a service running for a period, divided out so options can be compared on the same work. For an LLM service the work is tokens, and here the unit is a million generated tokens, written '}<strong>{'output MTok'}</strong>{'. Prompt tokens ride along with them: the workload in this lesson sends about one prompt token for each generated one. '}<a href={lesson('inference-cost-economics-compute-scaling')}>{'Inference Cost Economics'}</a>{' builds the per-request bill and the per-token cost of one device; this lesson adds the costs around it and compares whole deployments.'}</Prose>

      <Prose>{'Every number in the comparison starts from an input someone can check. These are the inputs, each with where it came from and when.'}</Prose>

      <Table label="Sourced inputs to the cost model" headers={['Input', 'Value', 'Source']} rows={INPUTS} />

      <Prose>{'Three assumptions sit beside them, and section 8 tests each one. A '}<strong>{'node'}</strong>{' here is one server with eight H100 GPUs, which holds a 70-billion-parameter model with room for its KV cache. Its speed comes from MLPerf’s offline scenario, in which every request is available at once and only throughput is measured, run on a tuned software stack with prompts and outputs of up to 1,024 tokens; Llama 2 70B has the same size as the Llama 3.3 70B the API serves, so the benchmark stands in for it. A production node does not hold a tuned benchmark rate: latency targets cap the batch, and traffic is uneven. So the plan uses 60% of the benchmark rate, written '}<InlineMath>{'u = 0.6'}</InlineMath>{'. Running the service takes 1.5 engineers, counted at the median software developer wage divided by 0.70, because across US private industry wages are 70% of what an employer pays per worker.'}</Prose>

      <Prose>{'Here is what serving 150,000 output MTok a month (150 billion generated tokens) costs in four ways. Each bar is one month of one option, cut into the parts it pays for.'}</Prose>

      <CostStack />

      <Prose>{'Read the bars from the top. The API bar is one colour: the provider bundles GPUs, power, staff and spare capacity into its token price, $0.42 per output MTok with the prompt tokens attached. The three self-hosting bars need four nodes, because one node delivers 38,671 output MTok a month at '}<InlineMath>{'u = 0.6'}</InlineMath>{'. Renting them on demand costs three times the API; a 3-year commitment brings rental down to $69,429 but the total is still $93,711. Buying the servers gives the cheapest bar, $49,977, and its largest part is not hardware: engineering staff, $24,282, is 48.6% of it. The buy bar also leaves out rack space, network and spare servers, so it is a lower bound; section 5 comes back to that.'}</Prose>

      <Prose>{'A complete stack has more parts than these four bars show, and each belongs to one of three kinds. '}<strong>{'Direct costs'}</strong>{' are paid per unit of capacity or work: API fees, GPU rental or depreciation, power and cooling, storage and network egress. '}<strong>{'Indirect costs'}</strong>{' are paid to keep the service working at all: engineers and on-call, monitoring, spare capacity for failures, audits and compliance. '}<strong>{'Opportunity costs'}</strong>{' are what the same people and money would have produced elsewhere: the engineers who run an inference fleet are not building the product. The model in this lesson prices the first two kinds where a sourced input exists and names the rest. In symbols, one month costs'}</Prose>

      <MathBlock label="Monthly total cost of ownership">{'\\begin{gathered} C_{\\text{month}} = nN + S \\\\ {}+ C_{\\text{reliability}} \\\\ {}+ C_{\\text{compliance}} \\\\ {}+ C_{\\text{data}} \\end{gathered}'}</MathBlock>

      <MathBlock label="Monthly staff cost">{'S = \\frac{\\text{FTE}\\times W}{0.70\\times 12}'}</MathBlock>

      <Prose>{'where n is the number of nodes, N the monthly cost of one node under a pricing option, W the median annual wage, and the data term covers storage of logs and prompts and egress of responses. For an API, n N + S is replaced by the bill, but the staff, compliance and data terms do not vanish: someone still integrates, monitors and audits the service. The programme below holds the whole model; every later programme imports it.'}</Prose>

      <Program file="tco_model.py" />
      <Program file="tco_inputs.json" language="json" />
      <Program file="cost_stack.py" />
      <Output file="cost_stack.py.stdout.txt" />
    </section>

    <section>
      <Alias id="3-mathematical-foundation" />
      <H2>{'2. The utilisation tax'}</H2>

      <Prose>{'A rented or owned node costs the same whether it is busy or idle. The share of its possible output that turns into delivered tokens decides what each token costs. Here is one node for one month.'}</Prose>

      <UtilisationTax />

      <Prose>{'The upper bar is the node\'s month at the benchmark rate: 24,525 tokens per second for 730 hours is 64,452 output MTok. At '}<InlineMath>{'u = 0.6'}</InlineMath>{' it delivers 38,671 of them; the hatched 25,781 are paid for and never produced. Below, each curve is the cost of one node per delivered output MTok as u changes. If B is the node\'s monthly output at the full benchmark rate, the cost per output MTok is'}</Prose>

      <MathBlock label="Cost per output MTok at delivered share u">{'\\begin{gathered} c(u) = \\frac{N}{B\\,u} \\\\ B = 2.628\\,R \\end{gathered}'}</MathBlock>

      <Prose>{'with R the benchmark rate in tokens per second: 3,600 seconds an hour times 730 hours, divided by a million tokens per MTok, is 2.628. The cost is inversely proportional to u, so halving the delivered share doubles every token\'s cost: that is the '}<strong>{'utilisation tax'}</strong>{'. Follow the amber curve of the 3-year commitment. At full benchmark rate it costs $0.27 per output MTok, well under the API\'s $0.42. It reaches the API price at '}<InlineMath>{'u = 0.64'}</InlineMath>{', so at the planned 0.6 it is already more expensive before a single engineer is paid. The on-demand curve never meets the API line: even a node running flat out at the benchmark rate costs $0.62. The bought node stays below the API down to '}<InlineMath>{'u = 0.24'}</InlineMath>{'.'}</Prose>

      <Prose>{'Two different things hide inside u, and it pays to keep them apart. One is how fast a busy node runs compared with the benchmark: batch size, latency targets and prompt lengths set it, and section 7\'s levers raise it. The other is how many of the paid hours have work at all: nights and weekends lower it, and section 4 shows how to stop paying for those hours. The lab of '}<a href={lesson('inference-cost-economics-compute-scaling')}>{'Inference Cost Economics'}</a>{' calls the combined quantity the delivered-work fraction and shows why it must be a planning input, not a GPU-monitor reading: a monitor can show a GPU fully busy on a small batch while it produces a fraction of the tokens a large batch would.'}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <H2>{'3. Build or buy: the break-even volume'}</H2>

      <Prose>{'The API\'s cost is a straight line through zero: price times volume. Self-hosting has a floor that is paid even at zero volume, the staff plus at least one node, and then rises in steps, one node at a time. The question is where the line crosses the steps.'}</Prose>

      <MathBlock label="API cost and self-hosting cost against monthly volume">{'\\begin{gathered} C_{\\text{API}} = pV \\\\ C_{\\text{self}} = nN + S \\\\ n = \\max\\!\\left(1, \\left\\lceil V/K \\right\\rceil\\right) \\\\ K = B\\,u \\end{gathered}'}</MathBlock>

      <Prose>{'Here p is the API price per output MTok with its prompt tokens attached ($0.32 + 1 × $0.10 = $0.42), K is what one node delivers in a month, and n is the number of whole nodes a volume V needs. The stairs are the whole-slot effect from '}<a href={`${lesson('inference-cost-economics-compute-scaling')}#8-reserved-capacity-creates-stairs`}>{'section 8 of Inference Cost Economics'}</a>{', with one change: an always-on service keeps one node even at zero volume. On the stair with n nodes the two costs are equal at the volume on the first line below, and that crossing counts only if it lies on its own stair, the other two lines:'}</Prose>

      <MathBlock label="Break-even volume on stair n and the stair it must lie on">{'\\begin{gathered} V^{*}_{n} = \\frac{nN + S}{p} \\\\ V^{*}_{n} > (n-1)K \\\\ V^{*}_{n} \\le nK \\end{gathered}'}</MathBlock>

      <Prose>{'A crossing that falls outside its own stair is not a real break-even, the same check as '}<a href={`${lesson('inference-cost-economics-compute-scaling')}#9-a-crossover-can-be-infeasible`}>{'section 9 of that lesson'}</a>{'. There is a second condition. Each added node must earn back what it costs: a full node delivers K output MTok that would have cost pK at the API, so self-hosting can win at all only if '}<InlineMath>{'pK > N'}</InlineMath>{'; if that fails, no volume makes it cheaper, however large. Even when it holds, the first crossing is not the end. Just past the top of a stair the next node arrives and adds N at once, so the API can be cheaper again for a while. There are two volumes to report: the first at which self-hosting costs no more, and the one from which it costs no more at every larger volume. The second arrives once a whole stair is cheaper, which happens when '}<InlineMath>{'n(pK - N) \\ge pK + S'}</InlineMath>{'. The lab asks: with sourced prices, at what volume does self-hosting this model pay, and what moves that volume? The upper drawing shows both cost lines from zero to 400,000 output MTok a month; the controls under it choose how the nodes are paid for, the API price, the delivered share u and the number of engineers.'}</Prose>

      <BreakEvenLab />

      <Prose>{'At the defaults, bought nodes with 1.5 engineers, self-hosting first costs no more at 103,698 output MTok a month, with three nodes running. It does not stay ahead. At 116,013 the third node is full and a fourth arrives, so between 116,013 and 118,993 the API is cheaper again: at 117,000 the API costs $49,140 and self-hosting $49,977. From 118,993 on, a whole stair is cheaper and self-hosting costs no more at every larger volume. Now set the engineers to 0. The break-even falls to 15,295 output MTok on one node, and holds from there: at low volume the staff, not the GPUs, decides the answer, and a comparison that leaves people out flatters self-hosting by a factor of nearly seven here. Switch to the 3-year commitment. The readout says self-hosting never catches up: a full node costs $0.449 per output MTok against the API\'s $0.42, so '}<InlineMath>{'pK < N'}</InlineMath>{' and no volume fixes it. Raise u to 0.65 and a break-even appears, far out, because the margin per node is thin. On demand at u = 0.6, the API price must reach $1.04 before a break-even exists at all.'}</Prose>

      <Prose>{'That last result is the important one for this model. A provider selling a popular open model already runs it on large, busy fleets with negotiated hardware prices, and its token price reflects that. Renting the same GPUs by the hour to serve the same model rarely beats it. Self-hosting pays in three situations: the API price is high compared with the hardware it needs (raise the API price slider and watch the break-even fall), you can buy hardware and keep it busy, or something other than price rules out the API. Section 6 lists those other reasons.'}</Prose>

      <Program file="break_even.py" />
      <Output file="break_even.py.stdout.txt" />

      <Prose>{'The first table of the output is the utilisation tax of section 2 for all four pricing options. The second table gives both volumes for each option, the first crossing and the one from which self-hosting stays cheaper. The bottom table walks the buy option past both: at 100,000 output MTok the API is still $1,553 cheaper; at 110,000 self-hosting is $2,647 cheaper; at 117,000, on four nodes, the API is $837 cheaper again; at 140,000 self-hosting is $8,823 cheaper.'}</Prose>
    </section>

    <section>
      <Alias id="5-production-implementation" />
      <H2>{'4. Reserved, on demand or spot against a demand curve'}</H2>

      <Prose>{'Section 3 priced a fleet sized for an average month. Real demand moves through the day and the week, and the pricing options differ in what they charge for an hour you do not use. A '}<strong>{'commitment'}</strong>{' (a reserved instance or savings plan) is paid for every hour of its term, used or not; on p5.48xlarge a 3-year commitment costs $23.777 an hour against $55.04 on demand. '}<strong>{'Spot'}</strong>{' capacity is spare capacity sold by the hour at a lower price, $28.865 when read, which the provider can reclaim with a two-minute warning. A '}<strong>{'capacity block'}</strong>{' reserves GPUs for a set window in advance, at $47.757 an hour here. So how many nodes should be committed, and what should cover the rest?'}</Prose>

      <Prose>{'Take a month of hourly demand for the same service: busy weekday afternoons, quiet nights, weekends at under half the weekday level. Each hour needs between 1 and 11 nodes running at the planned rate, 2,825 node-hours in all. The trace is constructed from a stated daily shape with seeded noise, because a month of hourly LLM demand with its node counts is not openly published. The lab asks: what commitment minimises the month\'s bill? The upper drawing shows each hour\'s nodes, split into committed nodes in use, committed nodes idle (hatched) and nodes bought above the floor. The lower drawing is the month\'s cost for every commitment from 0 to 11. The slider and the burst choice sit under both drawings.'}</Prose>

      <ReserveLab />

      <Prose>{'At three committed nodes with on-demand burst, the month costs $108,765, the cheapest of the twelve, against $155,488 with no commitment at all. Move the slider up and the hatched area grows: at 6 nodes, 1,838 committed node-hours sit idle and the month costs $121,595. Move it down to 1 and nearly every hour buys on-demand nodes. Now switch the burst to spot: the cheapest commitment drops to 2 nodes, because spot is cheap enough that committing a node only pays when it is busy almost all the time.'}</Prose>

      <Prose>{'That observation is a rule. Adding the r-th committed node costs its rate '}<InlineMath>{'c_c'}</InlineMath>{' in every hour, and saves the burst rate '}<InlineMath>{'c_b'}</InlineMath>{' in each hour that needs at least r nodes. If '}<InlineMath>{'q_r'}</InlineMath>{' is the share of hours needing at least r nodes, the r-th node pays for itself when'}</Prose>

      <MathBlock label="When the r-th committed node pays">{'\\begin{gathered} q_r \\, c_b \\ge c_c \\\\ \\Longleftrightarrow\\; q_r \\ge \\frac{c_c}{c_b} \\end{gathered}'}</MathBlock>

      <Prose>{'Because '}<InlineMath>{'q_r'}</InlineMath>{' falls as r grows, the best commitment is the largest r that still passes. With on-demand burst the ratio is 23.777 / 55.04 = 0.432; 58.5% of hours need at least 3 nodes and 41.8% need 4, so commit 3. With spot the ratio is 0.824; 89.0% of hours need 2 nodes and only 58.5% need 3, so commit 2. This is the '}<strong>{'reserved-utilisation threshold'}</strong>{': commit capacity whose expected busy share exceeds the commitment-to-burst price ratio.'}</Prose>

      <Prose>{'Three things the model leaves out decide whether to trust it. Spot can be reclaimed with two minutes\' notice, so it suits work that can stop and resume: batch jobs, or replicas behind a router that can retry a cut-off request; the lesson on '}<a href={lesson('autoscaling-gpu-resource-management')}>{'Autoscaling'}</a>{' drains a reclaimed node. Spot prices and availability move, and in a shortage there may be none to buy. And a 3-year commitment is a bet on three years of demand, not one month: if traffic halves, or a cheaper GPU arrives, the committed nodes are still paid for. Committing to the floor you are sure of and buying the peaks by the hour limits that bet. Size that floor from measured demand, not from a peak you imagine: a fleet built for ten times today’s traffic pays for capacity that produces nothing.'}</Prose>

      <Program file="reserve_mix.py" />
      <Output file="reserve_mix.py.stdout.txt" />
    </section>

    <section>
      <Alias id="6-visual-walkthrough" />
      <H2>{'5. Capital or operating cost: buying and amortising'}</H2>

      <Prose>{'Buying a server is a '}<strong>{'capital expenditure'}</strong>{' (capex): a large payment now for an asset that serves for years. Renting is an '}<strong>{'operating expenditure'}</strong>{' (opex): a payment each month for the month\'s use. The two look different in cash and the same once the asset is spread over its life. First the cash, for one node.'}</Prose>

      <BuyRent />

      <Prose>{'Buying pays $319,924 at month 0, then about $1,092 a month for power and cooling at the server\'s maximum draw of 10.2 kW, times a PUE of 1.54, at $0.0952 per kWh. Renting starts at zero and climbs by the hourly rate every month. Against on demand, the purchase has paid for itself after 8.2 months; against the 3-year commitment, after 19.7. After 36 months the bought node has cost $359,223 in cash, the committed one $624,860, the on-demand one $1,446,451.'}</Prose>

      <Prose>{'For comparing with rent month by month, accounting spreads the purchase over the asset\'s '}<strong>{'useful life'}</strong>{'. Straight-line depreciation charges the price minus any resale value, divided by the months of life:'}</Prose>

      <MathBlock label="Monthly cost of a bought node">{'\\begin{gathered} N_{\\text{buy}} = D + E \\\\ D = \\frac{P - \\text{resale}}{L} \\\\ E = P_{\\max}\\,\\text{PUE} \\\\ {}\\times 730\\,e \\end{gathered}'}</MathBlock>

      <Prose>{'D is the monthly depreciation and E the monthly power and cooling: maximum power in kW, times PUE, times 730 hours, times the electricity price e. With no resale value and a five-year life the bought node costs $5,332 + $1,092 = $6,424 a month, the number section 3 used. With a three-year life it is $8,887 + $1,092 = $9,978. The useful life is a judgement about how long the hardware stays worth running, not a fact about when it breaks. Amazon shortened the life of a subset of its servers from six years to five from January 2025, citing the pace of AI and machine-learning hardware. A newer GPU generation does not stop the old one working; it makes each token on the old one more expensive than on the newer one, and so lowers what the old server is worth.'}</Prose>

      <Prose>{'The buy line is a lower bound, and the gap matters. It has no rack space or colocation fee, no network switches, no spare servers for repairs, no interest on the money paid up front, and no extra people to rack, replace and update hardware. The rented options include all of those in the hourly price. Practice 6 adds two of them and shows the break-even more than doubling.'}</Prose>

      <Program file="buy_vs_rent.py" />
      <Output file="buy_vs_rent.py.stdout.txt" />
    </section>

    <section>
      <Alias id="7-decision-matrix" />
      <H2>{'6. Costs that arrive in steps: compliance and reliability'}</H2>

      <Prose>{'Some costs do not grow with tokens at all. They are zero until a threshold, jump, then grow slowly. Compliance is the clearest case.'}</Prose>

      <ComplianceStep />

      <Prose>{'Before the first customer that needs it, compliance costs nothing beyond ordinary good practice. The first such customer brings a fixed step F: an audit, the controls the audit checks, legal review of contracts, and the staff time to keep evidence. Each further customer adds a small slope s: security questionnaires, contract reviews, evidence requests. The drawing has no numbers on purpose: the size of F and s depends on the regime and the auditor, and no public price list exists. Two facts are often stated wrongly. SOC 2 is not a data regulation; it is an auditor\'s report on a service organisation\'s controls, issued by a CPA under the AICPA\'s standards. And regulated data does not by itself force self-hosting: API providers can sign a Business Associate Agreement for HIPAA data: OpenAI, for example, states that an enterprise agreement is not required to sign one for its API services. What changes with self-hosting is who must show the controls on the inference servers: the provider for an API, you for your own fleet.'}</Prose>

      <Prose>{'Reliability is a step cost too. A service that must keep its capacity after one node fails needs a spare, an '}<strong>{'N + 1'}</strong>{' fleet: four busy nodes need a fifth, a 25% step on the node line. '}<a href={`${lesson('inference-cost-economics-compute-scaling')}#8-reserved-capacity-creates-stairs`}>{'Section 8 of Inference Cost Economics'}</a>{' computes the smallest fleet that still meets its demand after a failure. An API includes this in its price; a bought fleet pays it in hardware, and a rented one in hours. Downtime has its own cost, set by what an hour without the service loses, and it differs by product too much for a single number.'}</Prose>

      <Prose>{'Three more step costs tend to be found late. '}<strong>{'Data residency'}</strong>{' arrives with the first customer whose contract names a region. On an API it can be a price multiplier: Anthropic charges 1.1 times its standard token prices for US-only inference on its recent models. Elsewhere it means a second provider or a fleet in that region. '}<strong>{'Switching cost'}</strong>{' arrives when a provider changes its price or retires a model, and grows with every provider-specific feature the product relies on; a thin provider-independent layer and an occasional price check of one alternative keep it small. '}<strong>{'Unattributed shared cost'}</strong>{' arrives when several products share one fleet and nobody can say which of them pays for it; tagging every request with the product and feature that sent it, and allocating the fleet by a stated rule as '}<a href={lesson('inference-cost-economics-compute-scaling')}>{'Inference Cost Economics'}</a>{' shows, makes each product’s TCO visible.'}</Prose>

      <Prose>{'With the step costs in view, the choice is not only about price. Self-hosting can be required when the model must run where no API is offered (an air-gapped site, a specific country, a device), when the weights are your own fine-tune and no provider will serve them at a price you accept, or when the latency budget needs the model next to the rest of the system. An API is usually the better choice when volume is low or uneven, when the team has no one to run GPUs, or when the model changes faster than a fleet can follow. Fine-tuning is not a reason on its own: providers such as Together AI list prices for fine-tuning Llama 3.3 70B and serving the result.'}</Prose>
    </section>

    <section>
      <Alias id="8-what-scales-and-what-doesn-t" />
      <H2>{'7. The levers, and the term each one moves'}</H2>

      <Prose>{'Every cost-reduction technique works by changing one term of the model: the volume V that must be served, the price p or node cost N, the node\'s delivered output K = Bu, or the staff S. Naming the term tells you what a lever can and cannot do. Each lever is taught in full in its own lesson.'}</Prose>

      <div className="tco-levers">
        <Table label="Cost levers and the term each one changes" headers={['Lever', 'What it changes', 'Where it is taught']} rows={LEVERS} />
      </div>

      <Prose>{'The model turns each lever into a number. Raising u from 0.6 to 0.8, for example by larger batches, cuts the 3-year commitment\'s node cost from $0.449 to $0.337 per output MTok, the same as the provider cutting its hourly rate by a quarter. A cache that answers 30% of requests removes 30% of V on either side: on the API it cuts the bill by 30%, on a fleet it may remove a whole node or none, because of the stairs. And a lever that needs an engineer for a year adds to S: at the median wage, one full-time engineer costs $16,188 a month, so a lever must save more than that to pay.'}</Prose>

      <Prose>{'Which lever comes first depends on the size of the bill. A small API bill is cheapest to cut with prompt caching, batch endpoints and a smaller model for easy requests, all of which need no fleet. A large API bill justifies routing and a measured break-even study like section 3\'s. A fleet that already exists gains most from raising u, then from commitments sized by section 4\'s rule, and only then from buying hardware.'}</Prose>
    </section>

    <section>
      <Alias id="9-failure-modes-and-gotchas" />
      <H2>{'8. Sensitivity: which assumption decides the answer'}</H2>

      <Prose>{'Every number above rests on inputs that are uncertain or will change. A '}<strong>{'sensitivity analysis'}</strong>{' moves one input at a time across a plausible range and records how far the answer moves. The answer here is the monthly saving of buying nodes, staff included, instead of calling the API at 150,000 output MTok: $13,023 in the base case. Each row below moves one input between two values; the electricity row uses EIA\'s industrial and commercial averages, the others are what-if ranges.'}</Prose>

      <Tornado />

      <Prose>{'This is a '}<strong>{'tornado chart'}</strong>{': rows are sorted by how far they move the answer, widest first. Four inputs can each flip the decision. If the API\'s output price halves to $0.16, buying loses $10,977 a month; if it doubles, buying saves $61,023. Half the volume makes buying lose; double it and buying saves $50,328. Three engineers instead of half of one turn a $29,211 saving into an $11,259 loss. A three-year useful life instead of five erases the saving. The share of benchmark rate achieved matters but stays on the buying side from 0.4 to 0.8. More prompt tokens per generated token favour buying, because the API charges for each one while the model assumes the node’s rate does not change; long prompts do slow a real node, so that row overstates the effect. Electricity and PUE barely move the answer.'}</Prose>

      <Prose>{'The chart tells you what to measure before deciding: your real volume and its growth, the delivered rate on your own traffic, and the staff it really takes. It also says what to watch afterwards. API prices for a given capability have fallen fast: Epoch AI measured declines between 9 and 900 times per year, depending on the capability threshold. A purchase or commitment that wins against today\'s API price can lose against next year\'s. One-at-a-time ranges miss inputs that move together (a price cut often comes with a faster model), so the last step is to run a few complete scenarios as well.'}</Prose>

      <Program file="sensitivity.py" />
      <Output file="sensitivity.py.stdout.txt" />

      <Prose>{'The scratch model computes every decision with loops and closed forms. In practice the same decisions are made with ordinary tools: a root finder for a break-even, an integer program for a commitment, a table for cash flows. The bridge below makes each of those calls on the same inputs and checks it against the scratch result: '}<code>{'scipy.optimize.brentq'}</code>{' finds the delivered share at which a committed node matches the API (0.641204, as the closed form says); '}<code>{'scipy.optimize.milp'}</code>{' treats the commitment and every hour\'s on-demand nodes as variables and returns 3 nodes at $108,765, as the enumeration did; and a pandas table of cumulative cash shows buying ahead of the commitment from month 20, the first whole month after 19.7.'}</Prose>

      <Program file="scipy_bridge.py" />
      <Output file="scipy_bridge.py.stdout.txt" />

      <Prose>{'The integer program earns its place when the problem grows: several GPU types with different rates, commitments of one and three years, spot with a cap on how much may be interrupted at once, all at once. Enumeration over every combination grows quickly; '}<code>{'milp'}</code>{' takes the extra variables and constraints without a different algorithm.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-self-check-exercises" />
      <H2>{'9. Practice'}</H2>

      <Prose>{'Each task changes the numbers or the setting of an example in the lesson. Attempt it before opening the hint, and the hint before the solution. Figures marked as constructed are invented for the exercise, not market prices.'}</Prose>

      <section className="tco-practice" data-lesson-exercise>
        <H3>{'1. Break-even on H200 nodes'}</H3>
        <Prose>{'An analytics company serves a 70B model and compares an API that charges $0.255 per million prompt tokens and $0.655 per million generated tokens (constructed), with one prompt token per generated token, against p5en.48xlarge capacity blocks: eight H200 GPUs at $63.158 an hour, where MLPerf v4.1 measured 34,864 tokens per second offline for eight H200s with their power limit raised to 1,000 W. Running it would take 2 engineers at $210,000 a year each, fully loaded (constructed). (a) At u = 0.5, what does a full node cost per output MTok, and is there any break-even? (b) What u makes a full node match the API price? (c) At u = 0.7, find the break-even volume and the number of nodes. (d) A colleague reports a break-even of about a quarter of yours. What did they most likely leave out?'}</Prose>
        <details><summary>Hint</summary><Prose>{'p = 0.655 + 0.255 = $0.91. B = 34,864 × 3,600 × 730 / 10⁶. On stair n the crossing is (nN + S)/p; keep it only if it lies between (n − 1)K and nK.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'N = 63.158 × 730 = $46,105 a month; B = 91,623 output MTok. (a) K = 45,811, so a full node costs $1.006 per output MTok, more than $0.91: pK < N and no volume breaks even. (b) u = N/(Bp) = 46,105/(91,623 × 0.91) = 0.553. (c) K = 64,136; S = 2 × $210,000 / 12 = $35,000. Stair 1: (46,105 + 35,000)/0.91 = 89,127 > K, not on its stair. Stair 2: (92,211 + 35,000)/0.91 = 139,792 > 2K = 128,272, not on its stair. Stair 3: (138,316 + 35,000)/0.91 = 190,457, between 128,272 and 192,407: break-even at 190,457 output MTok a month on 3 nodes. (d) Without staff the crossing is 46,105/0.91 = 50,665 on one node, about 27% of 190,457: they left out the engineers.'}</Prose></details>
      </section>

      <section className="tco-practice" data-lesson-exercise>
        <H3>{'2. Size a commitment from a demand profile'}</H3>
        <Prose>{'A document-processing service counts, over a 730-hour month, how many hours needed at least each number of nodes: at least 1 in all 730 hours, at least 2 in 600, at least 3 in 420, at least 4 in 250, at least 5 in 90, at least 6 in 20 (constructed). A commitment costs 55% of the on-demand rate P; spot costs 70% of P. (a) How many nodes should be committed with on-demand burst, and with spot burst? (b) Give each month\'s cost in units of P and compare with all on demand.'}</Prose>
        <details><summary>Hint</summary><Prose>{'Commit the r-th node while q_r ≥ c_c/c_b. Burst node-hours above r commitments are the sum of the hour counts for r + 1, r + 2, ….'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Shares: q₁ = 1, q₂ = 0.822, q₃ = 0.575, q₄ = 0.342, q₅ = 0.123, q₆ = 0.027. (a) On-demand burst: ratio 0.55, so commit 3 (0.575 ≥ 0.55 > 0.342). Spot burst: ratio 0.55/0.70 = 0.786, so commit 2 (0.822 ≥ 0.786 > 0.575). (b) All on demand: 730 + 600 + 420 + 250 + 90 + 20 = 2,110 P. Three committed with on-demand burst: 3 × 0.55 × 730 = 1,204.5 P plus 250 + 90 + 20 = 360 P, total 1,564.5 P, about 26% less. Two committed with spot burst: 803 P plus 0.70 × (420 + 250 + 90 + 20) = 546 P, total 1,349 P, about 36% less. Checking neighbours confirms both: with on-demand burst, committing 2 or 4 costs 18.5 P or 151.5 P more than 3; with spot, committing 1 or 3 costs 18.5 P or 107.5 P more than 2.'}</Prose></details>
      </section>

      <section className="tco-practice" data-lesson-exercise>
        <H3>{'3. Price idle capacity on a smaller node'}</H3>
        <Prose>{'A team rents a four-GPU node for a smaller model at $11.60 an hour, with a benchmark rate of 9,000 tokens per second (both constructed). What does an output MTok cost at u = 0.35 and at u = 0.7? An API serves the same model at $0.50 per output MTok, prompts included. What u must the node reach to match it on node cost alone, and what does that tell you about who should use it?'}</Prose>
        <details><summary>Hint</summary><Prose>{'c(u) = N/(Bu), with N = 11.60 × 730 and B = 9,000 × 3,600 × 730 / 10⁶.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'N = $8,468 a month; B = 23,652 output MTok. At u = 0.35: 8,468/(23,652 × 0.35) = $1.023 per output MTok. At u = 0.7: $0.511, half as much, because cost is inversely proportional to u. Matching $0.50 needs u = 8,468/(23,652 × 0.50) = 0.716, before any staff is counted. Only a team that can keep the node above about 72% of its benchmark rate, with steady, batchable traffic, saves anything; a team with daytime-only traffic should stay on the API or commit only to its steady floor.'}</Prose></details>
      </section>

      <section className="tco-practice" data-lesson-exercise>
        <H3>{'4. When does a regulated segment pay for its compliance?'}</H3>
        <Prose>{'A contract-review start-up can sell to hospitals, which require an audit programme and controls costing $90,000 a year once the first hospital signs, plus $6,000 a year for each further hospital (constructed). Each hospital pays $40,000 a year (constructed). (a) How many hospitals before the segment\'s revenue covers its compliance cost? (b) This is a cost-against-revenue question, not a TCO comparison of API and self-hosting. Which part of the compliance cost would differ between those two deployments?'}</Prose>
        <details><summary>Hint</summary><Prose>{'Cost with n ≥ 1 hospitals is 90,000 + 6,000(n − 1); revenue is 40,000n.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'(a) n = 1: $40,000 against $90,000; n = 2: $80,000 against $96,000; n = 3: $120,000 against $102,000. Three hospitals cover it (solving 34,000n ≥ 84,000 gives n ≥ 2.47). (b) Most of the step is the same either way: policies, access control, logging, staff training and the audit itself. What differs is the scope of the audit. With an API under a signed BAA the provider shows the controls on its inference servers; with a self-hosted fleet those servers, their logs and their patching enter your own audit, which makes F larger. Revenue belongs in the go/no-go decision for the segment, not in the TCO of either deployment.'}</Prose></details>
      </section>

      <section className="tco-practice" data-lesson-exercise>
        <H3>{'5. A year of growth'}</H3>
        <Prose>{'A product launches at 10,000 output MTok a month and grows by 10,000 each month to 120,000 in month 12. The API charges $0.615 per output MTok, prompts included (constructed). The alternative is 3-year committed H100 nodes at the lesson\'s rate and u = 0.6, with 1 engineer. Treat the commitments as if they could be added month by month, which flatters self-hosting. (a) In which months is self-hosting cheaper? (b) What does each option cost over the year? (c) Where is the break-even volume, and why does month 11 not reach it?'}</Prose>
        <details><summary>Hint</summary><Prose>{'N = $17,357.21, K = 38,671, S = $16,188.10. Each month needs ⌈V/K⌉ nodes. Check the crossing (nN + S)/p on each stair.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'Self-hosting costs $33,545 a month in months 1–3 (1 node), $50,903 in months 4–7 (2 nodes), $68,260 in months 8–11 (3 nodes) and $85,617 in month 12 (4 nodes). The API costs $0.615 × V: $6,150 in month 1 rising to $73,800 in month 12. (a) None: the closest month is 11, where the API costs $67,650 against $68,260. (b) API $479,700; self-hosting $662,902. (c) Stair 1 gives 54,545 and stair 2 gives 82,768, both beyond their stairs; stair 3 gives 110,991, inside (77,342, 116,013], so self-hosting first costs no more at 110,991. Month 11 is 110,000, just below it, and month 12 at 120,000 needs a fourth node. Past 116,013 the stairs keep crossing back over the API line: the API is cheaper again up to stair 4’s crossing at 139,215, then from 154,684 to stair 5’s crossing at 167,438, and from 193,355 to stair 6’s crossing at 195,661. Stair 7’s crossing, 223,884, lies below the stair’s start at 232,026, and every later stair has a larger margin, so self-hosting costs no more at every volume from 195,661.'}</Prose></details>
      </section>

      <section className="tco-practice" data-lesson-exercise>
        <H3>{'6. Add rack space and spares to the buy model'}</H3>
        <Prose>{'Copy tco_model.py and extend the buy option with two costs section 5 left out: colocation at $200 per kW of maximum server power per month (constructed), and one spare server for every four in service, rounded up (so 1–4 nodes need one spare, 5–8 need two), each spare also paying depreciation, power and colocation. Keep every other input of the lesson. Find the break-even volume for the buy option with these costs and with 1.5 engineers. Success criterion: your function returns the same break-even as a hand calculation on the stair where it lands.'}</Prose>
        <details><summary>Hint</summary><Prose>{'One server now costs 6,423.71 + 10.2 × 200 a month. On stair n the fleet has n + ⌈n/4⌉ servers. The stair test is the same: (n − 1)K < V ≤ nK.'}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{'One server: $6,423.71 + $2,040 = $8,463.71 a month. Stair n costs (n + ⌈n/4⌉) × 8,463.71 + 24,282.14, and the crossing is that divided by $0.42. Stairs 1–5 give 98,118; 118,270; 138,421; 158,573 and 198,876, each above its stair\'s top (38,671; 77,342; 116,013; 154,684; 193,355). Stair 6, with 6 nodes and 2 spares: (8 × 8,463.71 + 24,282.14)/0.42 = 219,028, inside (193,355, 232,026]. The break-even moves from 103,698 to 219,028 output MTok a month, more than double. A loop that sets n = ⌈V/K⌉ and adds ⌈n/4⌉ spares inside selfhost_monthly, then reuses break_even\'s stair test with the extra servers in the stair cost, returns the same value.'}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{'Further learning'}</H2>
      <ul>
        <li><a href="https://epoch.ai/data-insights/llm-inference-price-trends">{'Epoch AI, LLM inference prices have fallen rapidly but unequally across tasks'}</a>{' (data insight, March 2025). How the price of reaching a fixed benchmark score has fallen, and why the rate depends on the task. Read with section 8 before committing to hardware for years.'}</li>
        <li><a href="https://aws.amazon.com/savingsplans/compute-pricing/">{'AWS Savings Plans pricing'}</a>{'. How a dollars-per-hour commitment for one or three years is applied to usage; the mechanics behind section 4\'s committed rate.'}</li>
        <li><a href="https://mlcommons.org/2024/03/mlperf-llama2-70b/">{'MLCommons, Llama 2 70B: an MLPerf Inference benchmark for large language models'}</a>{' (March 2024). What the benchmark measures: the dataset, the output lengths, and the server scenario’s latency limits, which the offline rate this lesson uses does not have to meet. Read before trusting any benchmark number in a cost model.'}</li>
        <li><a href={lesson('inference-cost-economics-compute-scaling')}>{'Inference Cost Economics & Compute Scaling'}</a>{'. The request-level bill, attribution of a shared lease, retries and the integer capacity plan that this lesson builds on.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{'Technical references'}</H2>
      <Prose>{'Prices were read on 9 December 2026 and will change; each programme reads them from tco_inputs.json, so a learner can replace them with current ones.'}</Prose>
      <ul>
        <li><a href="https://deepinfra.com/pricing">{'DeepInfra pricing'}</a>{': Llama-3.3-70B-Instruct-Turbo at $0.10 per million input and $0.32 per million output tokens (section 1).'}</li>
        <li><a href="https://instances.vantage.sh/aws/ec2/p5.48xlarge">{'Vantage, p5.48xlarge'}</a>{': on demand $55.040, spot $28.865 and 3-year reserved $23.777 per hour; 8 H100 GPUs (sections 1, 4). The page compiles AWS\'s price list and does not say which payment option its 3-year figure uses.'}</li>
        <li><a href="https://aws.amazon.com/ec2/capacityblocks/pricing/">{'Amazon EC2 Capacity Blocks for ML pricing'}</a>{': p5.48xlarge (8 × H100) in US East (N. Virginia) at $47.757 per instance-hour (section 4) and p5en.48xlarge (8 × H200) at $63.158 (practice 1); prices to be updated next in January 2027.'}</li>
        <li><a href="https://aws.amazon.com/about-aws/whats-new/2025/06/pricing-usage-model-ec2-instances-nvidia-gpus">{'AWS, Pricing and usage model updates for EC2 instances accelerated by NVIDIA GPUs'}</a>{' (5 June 2025): P5 on-demand prices cut by up to 45% from 1 June 2025, which is why older lessons quote higher P5 prices.'}</li>
        <li><a href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html">{'Amazon EC2 Spot interruption notices'}</a>{': a warning two minutes before a Spot Instance is stopped or terminated (section 4).'}</li>
        <li><a href="https://techcommunity.microsoft.com/blog/azurehighperformancecomputingblog/-/4399253">{'Microsoft Azure HPC blog, 31 March 2025'}</a>{': MLPerf Inference v4.1, DGX H100 at 24,525 tokens per second across 8 GPUs on Llama 2 70B, result 4.1-0043, the offline scenario (section 1).'}</li>
        <li><a href="https://developer.nvidia.com/blog/nvidia-blackwell-platform-sets-new-llm-inference-records-in-mlperf-inference-v4-1">{'NVIDIA technical blog, 28 August 2024'}</a>{': 8 × H200 at 1,000 W, 32,790 (server) and 34,864 (offline) tokens per second on Llama 2 70B (practice 1).'}</li>
        <li><a href="https://mlcommons.org/2024/03/mlperf-llama2-70b/">{'MLCommons, Llama 2 70B benchmark'}</a>{': OpenOrca prompts, inputs and outputs of up to 1,024 tokens, 294.45 generated tokens per sample on average, server limits of 2 s to first token and 200 ms per output token (section 1).'}</li>
        <li><a href="https://www.exxactcorp.com/Exxact-TS4-193475697-E193475697">{'Exxact TensorEX 8U HGX H100 server'}</a>{': 8 × H100 SXM5, starting price $319,924 (section 5).'}</li>
        <li><a href="https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html">{'NVIDIA DGX H100 user guide'}</a>{': 10.2 kW maximum input power, 8 H100 GPUs with 640 GB of memory (section 5).'}</li>
        <li><a href="https://mgrid.org/2025/10/01/uptime-institute-data-center-pue-stagnation-2025-liquid-cooling/">{'Report on the Uptime Institute Global Data Center Survey 2025'}</a>{': average PUE 1.54 for the sixth year running (section 5). The survey report itself is behind a sign-in.'}</li>
        <li><a href="https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a">{'US EIA Electric Power Monthly, table 5.6.A'}</a>{': September 2026 averages of 9.52 cents per kWh (industrial) and 14.27 (commercial) (sections 5 and 8).'}</li>
        <li><a href="https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm">{'US BLS Occupational Outlook Handbook, software developers'}</a>{': median annual wage $135,980 in May 2025 (section 1).'}</li>
        <li><a href="https://www.bls.gov/news.release/ecec.nr0.htm">{'US BLS Employer Costs for Employee Compensation'}</a>{': private industry, June 2026, wages and salaries 70.0% of compensation (section 1).'}</li>
        <li><a href="https://www.theregister.com/2025/02/07/amazon_q4_fy_2024/">{'The Register, 7 February 2025'}</a>{': Amazon reduces the useful life of a subset of servers and networking equipment from six to five years from January 2025 (section 5).'}</li>
        <li><a href="https://epoch.ai/data-insights/llm-inference-price-trends">{'Epoch AI, LLM inference price trends'}</a>{' (12 March 2025): price declines from 9 to 900 times per year depending on the performance milestone (section 8).'}</li>
        <li><a href="https://platform.claude.com/docs/en/about-claude/pricing">{'Anthropic, Claude API pricing'}</a>{': a 1.1 times multiplier on token prices for US-only inference on Claude 4.6 and later models (section 6).'}</li>
        <li><a href="https://www.together.ai/pricing">{'Together AI pricing'}</a>{': fine-tuning prices listed for Llama 3.3 70B (section 6).'}</li>
        <li><a href="https://help.openai.com/en/articles/8660679-how-can-i-get-a-business-associate-agreement-baa-with-openai">{'OpenAI Help Center, Business Associate Agreement'}</a>{': an enterprise agreement is not required to sign a BAA for API services (section 6).'}</li>
        <li><a href="https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2">{'AICPA, SOC 2'}</a>{': SOC reports as CPA assurance on a service organisation\'s controls, covering security, availability, processing integrity, confidentiality and privacy (section 6).'}</li>
        <li>{'SciPy 1.16.2 '}<a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.milp.html">{'scipy.optimize.milp'}</a>{' and '}<a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.brentq.html">{'brentq'}</a>{', pandas 2.3.3: the library routes in section 8, run locally.'}</li>
      </ul>
      <Prose>{'Runnable files: '}<a href={CODE + 'README.md'} download>{'README.md'}</a>{' explains how to run them and '}<a href={CODE + 'data-provenance.md'} download>{'data-provenance.md'}</a>{' lists where each input and the demand trace come from. Each '}<code>{'.stdout.txt'}</code>{' file is the saved output of a run with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and pandas 2.3.3; the '}<code>{'.json'}</code>{' files are the results the drawings and labs read.'}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{'Ready to continue'}</H2>
      <Prose>{'In brief: a TCO counts direct costs, indirect costs such as staff, spares and compliance, and names the opportunity cost. Idle capacity divides into every token, so cost per token goes as 1/u. Self-hosting beats an API only past a break-even that must land on its own node stair, and only if a full node costs less than the API charges for its output; staff often decides it at low volume, and for a popular open model at rented prices there may be no break-even at all. Commit nodes while their busy share exceeds the commitment-to-burst price ratio. Buying wins in cash after months but carries depreciation, a useful-life judgement and costs the hourly price hides. A sensitivity analysis shows which input decides, and API prices are among the fastest-moving.'}</Prose>
      <Prose>{'You are ready to move on if you can, without the page: write the monthly cost of an API and of a fleet and find their break-even with the stair check; compute a node\'s cost per token from its price, benchmark rate and delivered share; choose a commitment from a demand profile and two prices; compare buying and renting in cash and depreciation; and name the input a decision is most sensitive to and how you would measure it.'}</Prose>
      <Prose>{'Next, '}<a href={lesson('edge-on-premise-deployment-architectures')}>{'Edge & On-Premise Deployment Architectures'}</a>{' looks at the cases section 6 named where the model must run on your own hardware or devices, and what that changes about the serving stack.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Cost Optimization & TCO Analysis',
  slug: 'cost-optimization-tco-analysis',
  readTime: '~60 min read + 70 min practice',
  content: CostTcoLesson,
};
