# Cost Optimization & TCO Analysis — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 84d28a2a, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/cost-optimization-tco.jsx` (one hand-written file, 1,102 lines) using only the old shared primitives. No manuscript, lab components, topic CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory: content/implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`. A later rewrite must produce a first `ledger-row-proposal.json` in this folder at **revision 1 with no `previousRevisions`**, and the delivery record it names.
- §1 builds on "the sibling topic on inference cost economics" (`inference-cost-economics-compute-scaling`) without linking it; the site also has `cost-management-finops-for-ai-spot-instances-reserved-capacity` and `gpu-capacity-planning-energy-measurement-cost`. The rewrite should fix the scope boundary with those lessons.

### Why a full rewrite, not targeted fixes

1. **The numbers do not hold together.** Six of the ten Python blocks print results that the code does not produce; one reverses the section's conclusion (4c); the break-even volume is 9,800, 18,000 or "near 10,000" MTok/month depending on where you read; the opening revenue example is off by 10× (findings 1–3).
2. **Labs: none.** A break-even lesson with no control for volume, price spread, utilization, headcount or commitment.
3. **Foundational drawings missing:** no picture of the cost stack, of fixed versus variable cost lines crossing, or of a demand curve against a reserved floor.
4. **Practice answers printed on the page.** All five exercises show full solution code with results (and one shows a working-out that corrects itself mid-solution) in plain view.
5. **Programmes:** 14 unnamed blocks (five are text tables), no bundle; scratch models only, no library route (e.g. a cloud pricing API or a spreadsheet model the learner reproduces).
6. **Research basis:** none recorded; pricing comes from vendor blogs and stale price points (finding 4).
7. **Missing sections:** further learning, references in the shared ending, readiness / next step, recap; 0 links.

Keep after correction: the direct / indirect / opportunity split, the utilization tax, the reserved-utilization threshold, depreciation and compliance as step costs, the "engineering headcount dominates at low volume" lesson, the playbook by spend level, and the five exercise scenarios (with new numbers).

## Material findings

1. [A/D] **Printed outputs do not reproduce (Python 3.12.8, NumPy, run offline).**
   - 4a `tco_monthly`: page prints storage **$220.13**, network **$101.25**, total **$49,693.38**; actual **$7.31**, **$0.06**, **$49,379.37**. The `gpu_utilization` argument is never used, yet the comment says `effective_per_mtok … at 65% utilization`; "$1.728/MTok at 100 % utilization" does not follow from anything computed. The log size (1 KB per 1,000 tokens) and egress (0.5 KB per 1,000 output tokens) assumptions are far below real text and SSE JSON framing.
   - 4b break-even table: every self-host value is $1,000 too high ($50,522 printed vs $49,522 actual at 500 MTok, …, $53,372 vs $52,372 at 10,000). Break-even recomputes to 9,681 MTok/month; without engineering 4,289.
   - 4c reserved optimizer: page prints optimum **2 reserved GPUs, $20,496**, "0 reserved = $28,800", "6 reserved = $23,760, same"; actual optimum **6 reserved, $21,552** (0 reserved $30,528; 2 reserved $25,488). The prose conclusion ("small reserved floor + on-demand burst … weekend troughs make a large reservation wasteful") is the **opposite** of what the code shows.
   - 4d utilization: page prints effective **$1.097/MTok** ("vs $0.603 at 75 %") and missed revenue **$31,104**; actual **$1.5152** (and $1.111 at 75 %) and **$41,472**. "Missed revenue" counts idle capacity as lost sales; unused capacity loses revenue only if demand was turned away.
   - Exercise 3: printed 9,704 / 12,960 MTok, $1.7808 / $1.3333, $5,386.15, "~2.5 GPUs"; actual **10,783 / 15,552**, **$1.6026 / $1.1111**, **$7,643.08**, **3.54 GPUs**.
   - Exercise 5: `np.linspace(500, 2000, 6)` repeats 500 in month 7; the printed table instead shows 149, 248 … and 750 in month 7 (hand-made); API cumulative printed **$53,983**, actual **$49,410**.
   - §4 intro: "Each is executable Python, with outputs embedded verbatim" — false, and process language.
2. [A] **Contradictory break-even and ratio statements.**
   - 4e: "Managed API wins … by a factor of 2.8× over Dedicated": $26,642.67 / $17,200 = **1.55×**.
   - 4e and §6: "break-even … near 18,000 MTok/month"; 4b says ~9,800 for the same 8×H100 + 1.5 FTE configuration; the §6 break-even plot's own lines cross at **9,923 MTok** (full TCO) and **3,457 MTok** (compute only), while the text under it says 18,000 and "around 4,000". Evidence: `break-even-plot-crosses-near-10000-1280.png`.
   - "3B MTok/month" (4e comments, §6 plot label) means 3 × 10¹⁵ tokens; the workload is 3,000 MTok = 3 B tokens. Same unit slip in "10B MTok/month" (§8) and "~5B MTok/month for 4x H100" (exercise 1).
   - Exercise 1 says 5,050 MTok is "not reachable on 4x H100" after saying 4×H100 saturates near 5 B; at the lesson's 1,000 tok/s per GPU, 4 GPUs give 10,368 MTok/month. The solution contains "Actually: fixed fleet → fixed compute …" — visible working-out.
   - Mode A sets reliability to $0 ("provider SLA covers this") although §3 charges a managed API $500/year of downtime.
   - Together.ai: 4e uses "$5.20/hr/GPU" while §5 says "No public per-GPU-hr price".
3. [A] **Opening example off by 10×.** 100,000 DAU × $0.50/day × 365 = **$18.25 M/year**, not $1.8 M; 40 % is $7.3 M, not $720 K.
4. [A] **Stale, unsourced or wrong pricing and market facts.**
   - AWS p5 on-demand "$98.32/hr" is the pre-June-2025 price; AWS cut P5 prices by up to ~45 % in June 2025. 4c's "$8.00 on-demand / $4.50 reserved per GPU-hr" disagrees with §5's $12.29/GPU-hr.
   - Capacity Block increase "$34.61 → $39.80 (p5.48xlarge)": the reported January 2026 change concerned p5e; check the instance type.
   - GCP A3 "1-year CUD ~3–6 %", Lambda H100 SXM "$3.78/hr", "Anthropic moved to usage-based billing … flat-rate plans deprecated", OpenAI "avg enterprise ACV $561,564": from SpendHound/Finout blogs or unsourced; verify on primary pages or remove.
   - Epoch AI: their published inference price declines range roughly 9× to 900× per year depending on the capability threshold; "roughly 10× per year" understates and flattens it.
   - Decision matrix: "API providers only offer base or RLHF-tuned weights" — OpenAI, Bedrock, Vertex and others offer fine-tuning; "Regulated data (HIPAA/SOC2) → self-host" — major APIs sign HIPAA BAAs, and SOC 2 is an attestation, not a data regulation; "Latency SLA < 200 ms TTFT … self-hosting startup time" conflates cold start with TTFT.
   - Unsourced percentages throughout the playbook (e.g. "tiered routing 40–60 %", "distillation 50–80 %"), "team scaling roughly logarithmic … 2–3× per order of magnitude", "API line is 20–50 % of total cost".
   - "Claude Sonnet 4.6 $3/$15 (April 2026)" and "Llama 3 at $0.18–$0.90": date and cite.
5. [C/A] **Plots of hand-entered data.** The 36-month cumulative plot is the 4e monthly totals multiplied by months (no new information); the break-even plot's lines are hand-entered and contradict the caption (finding 2). Fix: compute both from one named programme and draw them from its saved output.
6. [D/B] **Practice answers on the page.** Each exercise is followed by full solution code with outputs as plain content, not a disclosure. Exercises 2 and 3 repeat the 4c and 4d setups (same GPUs, prices and question shape), so even hidden answers would be leaked by the body. Fix: hints and solution disclosures, new numbers unreachable from the worked examples, and one modelling task (e.g. add depreciation and power to the self-host model and find the new break-even).
7. [E] **Page-level sideways overflow, even on desktop.** With a 32 px font: **104 px at 1280**, 591 px at 768, 950 px at 390, from the TCO sum and the `× 10^6` break-even / effective-cost display equations. With the 16 px font: 290 px at 390.
8. [E] **Text below 12 px**: heatmap title and all cells 10 px (fixed); plot ticks 11.9 px at 390; "Pause & reflect" labels 9 px (16 px font).
9. [E] **Unnamed code blocks.** All 14 render as `cost-optimization-tco-analysis-example-NN.*`; five are text tables (pricing, playbook, decision matrix, sources) that should be HTML tables.
10. [B] **Process language.** "outputs embedded verbatim", "They use April 2026 pricing", "The following sources were verified and current as of April 2026", "Canonical source for …", the "Actually:" line in exercise 1.
11. [C] **Colour.** The second plot series ("Self-hosted (compute only)") is green; the heatmap uses the `blue` scale for shares of a total, which is fine, but the three modes have no consistent identity colour across the two plots and the heatmap.

## Diagram and illustration gaps

1. **The cost stack (core object).** Currently prose and a percentage heatmap. Proposed: one stacked bar per deployment mode (API fees / GPU hours, engineering, reliability, compliance, storage and egress), each segment labelled in dollars and percent, with the per-MTok line beside it. Place in §2 before the formulas.
2. **Fixed versus variable cost lines (break-even).** Currently formulas and a hand-entered plot. Proposed: lab with monthly volume on the x-axis, API cost line (slope = blended price) and self-host line (intercept = fixed cost, slope = marginal cost, capped by fleet capacity with a step when another node is added); controls: headcount, GPU price, utilization; readout: break-even volume. Practice values must be unreachable.
3. **Reserved floor against a demand curve.** Currently code. Proposed: hourly demand over a month (weekday peaks, weekend troughs) with a horizontal reserved line; area under the line paid at the reserved rate, area above it at on-demand, unused reserved area hatched; control: reserved count; readout: total cost and the optimum.
4. **Utilization tax.** Currently a formula. Proposed: GPU-hours as a bar split into useful and idle, with $/MTok drawn as 1/utilization.
5. **Amortization window.** Currently prose. Proposed: cumulative cost over 36 months for buy versus rent, with the purchase as a step at month 0, depreciation and power as slopes, and a hardware-generation change marked.
6. **Compliance step cost.** Currently prose. Proposed: annual cost against number of regulated customers, a step at the first one and a shallow slope after.

## Minor findings

1. The 4b model treats self-host marginal cost as $0.30/MTok "storage + network", while 4a computes about $0.0015/MTok for those items.
2. 4c labels `price_reserved_hr` "post-2026 discount" without a source.
3. Exercise 4's "first-year TCO with enterprise" adds compliance to the API bill but never adds the customer's revenue; label it cost, not TCO comparison.
4. "B200 … commodity availability … late 2026" in failure 2 is a dated forecast.
5. Raw subscript notation in prose code (`T_used / T_committed > P_reserved / P_on-demand`).

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean. Process-word grep: "canonical" ×3 and "historical" ×1 (the latter means past price trends; acceptable; "Canonical source" is author framing, listed above).
- No raw TeX or literal `undefined`/`null`/`NaN`/`Infinity` in rendered text (the scanner's `$…$` hits are dollar amounts rendered as text).
- 4e scenario totals, exercises 2 and 4, the §3 utilization ($1.50 → $2.125), reserved threshold (55 %), downtime (43.8 h, $2,500 / $500) and depreciation ($3,333/month) figures recompute; the §6 cumulative values and heatmap percentages match 4e.
- No console or page errors; no steppers or labs. Heatmap table and plots fit at 390 and 1280; sideways scrollers are `pre` blocks only; no SVG label overlaps or is crossed by a line (32 px, three widths).
- The served chunk `dist-review217/assets/cost-optimization-tco-fa8M45Bt.js` contains no local paths; no other served files.
- No topic CSS file, so no brace balance to check; at 1280 with the 16 px font the heatmap and plots are styled.

Evidence in this folder: `break-even-plot-crosses-near-10000-1280.png` (full-TCO line crosses the API line near 10,000 MTok while the text says 18,000).

Scratch: `scratchpad/review/inf4/tco/` (`code/run-*.py` outputs, `pass/`, `pass16/`).
