# Structured Prediction & Document AI (LayoutLM, Donut): design, revised for stage 2

Topic id `structured-prediction-document-ai-layoutlm-donut`, level advanced, section "Documents, Motion & 3D Vision". Design of 24 December 2026. Revised the same day after design-review.md (13 items, all accepted). **Section 15 holds the final settings and wins over sections 5 and 7 where they differ.** No model has been trained or timed. Build: port 7393, folder `dist-docai`, short name `document-ai`.

**Goal.** Turn the words and boxes of a form into a record in which every field is the right value from the right place, is left empty when the page does not give it, and goes to a person when the parts disagree.

## 1. Blueprint

The plan holds no blueprint, prerequisites or topic note for this topic; the author drafted this one.

- **Summary.** Read a form into a record: rule, words with boxes, or picture to text; score it; use the ties between its parts; decide what a person must see.
- **Outcomes.** The learner can (1) say why the same number means different things in different places; (2) write and test a label-and-neighbour rule; (3) compute a LayoutLM input vector and say what relative positions add; (4) test on whole layouts never seen, and separate reading misses from choosing misses; (5) choose several fields together under a sum, and say when that misleads; (6) say what a picture-to-text model can and cannot show for its answer; (7) score fields, empty fields and line items; (8) set a rule for sending documents to a person and state what it misses.
- **Misconceptions.** The largest amount is the total. A high test score means new layouts work. Boxes tell the model what a value means. Valid JSON is a right record. A sum that adds up proves the record. An empty answer is always a miss.
- **Review focus.** Fairness of the rule, giveaways in our own invoices, what is built in, the use of one sum for both choosing and checking.

## 2. Scope

| Subject | Here | Left to |
|---|---|---|
| Finding and reading text, reading order, CTC, CER, silent correction | one reminder; real OCR words as input | OCR & Document Understanding |
| Sums that catch misread digits (its section 10: 58 of 720 amounts wrong, 46 tables) | linked, not repeated. New here: sums catch wrong *choices*, help to choose, and stop being a check once used to choose | OCR |
| Spans, BIO, exact match, pooled F1 | used unchanged | Text Classification, NER & Sequence Labeling |
| Transition scores, Viterbi | one sentence: a chain ties neighbours, our sum ties distant parts | Conditional Random Fields (CRF) |
| One-to-one matching algorithm | used on a 3 by 2 case by listing | Object Detection (YOLO, DETR, RT-DETR); Network Flow, Minimum Cuts & Bipartite Matching |
| General relations between spans | a field and its value named as a special case | Relation Extraction (planned) |
| Forcing legal JSON | "legal is not right", link | Structured Output & Constrained Decoding (Outlines, XGrammar) |
| Tiling, resolution, general assistants, "not shown" | link | Multimodal LLMs, Vision-Language Models (planned) |
| Making probabilities honest | link | Calibration & Conformal Prediction |
| Merging records about one firm | link | Information Extraction & Knowledge Graphs (planned) |

A search of the published lessons for LayoutLM, Donut and invoice found no lesson that teaches them. The OCR lesson ends by handing over "which value belongs to which question"; this lesson starts there.

## 3. Prerequisites (exact catalogue titles)

Required: "OCR & Document Understanding"; "Text Classification, NER & Sequence Labeling"; "Self-Attention & Multi-Head Attention".
Helpful, linked where used, the first two with one recalling sentence in sections 3 and 6: "Masked Language Modeling (BERT-style)"; "Sequence-to-Sequence & Encoder-Decoder"; "Conditional Random Fields (CRF)"; "Calibration & Conformal Prediction"; "Structured Output & Constrained Decoding (Outlines, XGrammar)"; "Object Detection (YOLO, DETR, RT-DETR)"; "Hypothesis Testing & Confidence Intervals".

## 4. The invented invoice

Used in every section, drawn by our program and marked INVENTED on the sheet. From "Tilsby Print Works" to "Millbrook Seed Library" (the OCR lesson's invented library). A web search on 24 December 2026 found no firm of that name; company registers were not searched.

| Item | Quantity | Unit price | Amount |
|---|---|---|---|
| Seed packets, printed | 4 | 12.50 | 50.00 |
| Catalogue, folded | 2 | 30.00 | 60.00 |
| Labels | 10 | 1.25 | 12.50 |

Subtotal 122.50; tax (10%) 12.25; total 134.75; previous balance 45.25; amount due 180.00. The due date label is printed with nothing after it.

**Opening story.** A program books 180.00, the largest amount, as this invoice's total. The 45.25 was booked last month, so it is now counted twice. Every digit was read correctly. The error is one of choice.

Checked by a small script: two sums hold among the printed amounts, 122.50 + 12.25 = 134.75 and 134.75 + 45.25 = 180.00. A sum alone therefore cannot say which amount is the total.

## 5. Concept ladder

Seven teaching sections and a practice section.

**1. The same number, four places.** *Needs:* words with boxes from OCR. *Adds:* field, value, line item, record; label word (the paper's "key"); a page is not a sentence, since the word before a value in reading order may belong to another column. *Drawing:* the invoice with boxes, and beside it the record, lines joining each value to its place. *Leads to:* can a few lines of code fill the record?

**2. A careful rule, and how to score it.** *Adds:* find the label phrase; keep candidates of the right kind (date, amount, code); charge each candidate its distance, less to the right than below; leave empty if the best charge passes a limit. Worked: label box [420, 700, 470, 715]; 134.75 starts at x = 540, a gap of 70 to the right; 180.00 is 10 lower. Then five outcomes per field: right, wrong value, missed, invented, rightly empty. Worked: five fields present and one absent; three right, one wrong value, one missed, one invented. TP 3, FP 2, FN 2, so F1 = 6/10 = .60; a wrong value counts on both sides; none rightly empty. Fields right: 3 of 6. Records right: 0 of 1. Line items: rows are paired one to one so that the most cells agree. Gold has 3 rows of 4 cells, the prediction has 2 rows because two were merged; matches 4 + 2 = 6; F1 = 12/20 = .60. Normalising (1,234.50 and 1234.50) is stated before scoring. *Drawing:* the row pairing. *Leads to:* the rule needs its label list and distances written by hand; can they be learned?

**3. Give the model words and boxes.** *Adds:* LayoutLM's input is a sum of vectors: word, place in the sequence, and four looked-up vectors for the box edges, from two shared tables (one for x0 and x1, one for y0 and y1). Boxes are scaled to 0 to 1000: on a 1240 by 1754 page, x = 868 becomes 700 and y = 1403 becomes 799. Worked sum with vectors of three numbers: (1,0,2) + (0,1,0) + (1,1,0) + (0,2,1) + (0,−1,1) + (1,0,0) = (3,3,4). A tag is then predicted for each word. Pre-training hides words but keeps their boxes. LayoutLMv2 adds a learned amount to each attention score that depends on the difference in x and in y; LayoutLMv3 adds patches of the picture and gives all words of a segment one box. *Drawings:* the six-part sum; the relative offsets from one label to three candidates, the same after the block moves. *What it cannot know:* a word OCR missed; an order OCR broke, since BIO cannot mark a value whose words are split by others. *Leads to:* an absolute place is tied to a layout. Does it help on a new one?

**4. A layout the model has never seen.** *Adds:* splitting by whole layouts; the experiment (section 7); reading misses against choosing misses. Published figures beside it: Laatiri et al. and DocILE. *Leads to:* each field was chosen alone, and the choices sometimes contradict each other.

**5. The parts of the answer depend on each other.** *Adds:* structured prediction: score the whole answer, not each part. Total score = sum of the log-probabilities of the chosen values, plus a bonus if subtotal + tax = total. Worked, with probabilities set by us: subtotal 122.50 (.90); tax 12.25 (.80); total 180.00 (.55) or 134.75 (.40). Alone, the choices give 180.00, score −0.926. The set that adds up scores −1.245. It wins once the bonus passes ln(.55/.40) = 0.318. Other ties named: one value per field, one column per kind of cell, quantity × price = amount. Where it misleads: a delivery charge between subtotal and total. A sum we rewarded will hold more often, right or wrong. How much it still tells us must be measured (R5). Which sum tests which field: section 15, item 1. *Leads to:* all this assumes words with boxes. Can a model skip them?

**6. Straight from the picture.** *Adds:* Donut: picture encoder, text decoder, output with a start and end tag for each field, turned into a record. Worked string: `<s_subtotal>122.50</s_subtotal><s_tax>12.25</s_tax><s_total>134.75` has no end tag for the total, so the field is lost. Table of three families (rule, words with boxes, picture to text): what goes in, can it return a value no OCR found, can it point to the place, can it write a value that is not on the page, what a new field costs. Later general models are described from the papers in section 6, dated 24 December 2026. No run of ours, and the page says so. *Drawing:* the two routes from one page to one record. *Leads to:* whichever route, some answers are wrong. Which ones does a person see?

**7. Leave it empty, or ask a person.** *Adds:* an absent field, a blank field and an unreadable one are three states; a confidence limit; the independent sum; the share sent against wrong records passed. What sums miss: quantity and price swapped (4 × 12.50 = 12.50 × 4), wrong dates and codes, two errors that cancel, a document whose printed sum is itself wrong. Keep the place of each value so that the person can check it. *Leads to:* practice.

**8. Practice**, then references and links.

## 6. Claims and sources

All read by the author on 24 December 2026. Papers were read as extracted text, in the passages named, not from cover to cover.

| Claim | Source and conditions |
|---|---|
| LayoutLM input, two shared tables, masking that keeps boxes; pre-trained on over 6 million documents, 11 million pages | Xu et al., arXiv 1912.13318v5, method and tables 1 and 3 |
| FUNSD word-level F1: BERT-base .6026, LayoutLM-base .7866, with picture .7927 | same, table 1; 149 training and 50 test forms |
| Released code adds height and width tables and expects boxes in 0 to 1000 | `modeling_layoutlm.py` in the installed transformers 5.5.4. The paper passages read name four position lookups, so the page says "paper: four; released code: also height and width" |
| Relative positions in attention; DocVQA validation .7124 without and .7217 with | LayoutLMv2, 2012.14740, table 5 |
| Patches, segment boxes; text and layout only 88.64, full 89.78 on FUNSD | LayoutLMv3, 2204.08387, table 3. The authors say segment-level and word-level results are not directly comparable |
| BIO fails when real OCR order splits a value | Zhang et al., 2310.11016 |
| Donut design; CORD F1 84.1 against LayoutLMv2 78.9; DocVQA 67.5 against 78.1, so it wins one and loses one; misses tiny text | Kim et al., 2111.15664, table 2 and text; the OCR-based results depend on the OCR engine used |
| Missing end tag loses the field | same paper; `token2json` in transformers 5.5.4 |
| 75% of SROIE's official test receipts share a template with training; after a new split F1 falls 10.5 points on average for text models and 7.5 for multimodal; on FUNSD 3.5 and 0.5 | Laatiri et al., 2304.14936, tables 1 and 2 |
| DocILE field score by number of training documents of that layout: 0: .524; 1 to 3: .620; 4 or more: .742 | 2302.05658v2, RoBERTa-base; line items .598, .568, .756, so not a steady rise |
| Line items matched one to one | DocILE; the same idea for nested answers in ANLS*, 2402.03848 |
| Tables scored on the grid by structure, content and place | GriTS, 2203.12555; named in one sentence with TEDS |
| Unseen templates: LayoutLMv3 .603 to .194, GPT-4o with picture .902 to .897 | Colakoglu et al., 2502.18179v3, table 9: registration forms (VRDU), fuzzy match at .8 in that configuration; the scoring of the fine-tuned models is not stated in the part read, so the page gives the drop, not a ranking |
| Missing against invented values: fine-tuned Qwen3-VL-4B 849 missing and 248 invented; Gemini-3-Pro 516 invented | ReceiptBench, 2605.22413v1, its own set of receipts |
| Adding a sum rule to training gave no significant gain in one work | Rombach & Fettke review, 2408.06345v2, section 6.3 (secondary) |
| A maker's service returns SubTotal, TotalTax, InvoiceTotal, AmountDue and PreviousUnpaidBalance as separate fields | Microsoft invoice schema, 2024-11-30 version |
| Confidence can decide whether to accept or flag for a person; the confidence of the read words does not affect that of the fields, so check both; not every field has one | Microsoft Learn, accuracy and confidence page, updated 19 October 2026; the page also says word confidence is included for custom models in the 2024-11-30 version, so the sentence is limited to the general statement |
| Licences: LayoutLMv3 weights CC BY-NC-SA 4.0; Donut fine-tuned on CORD, MIT | the two Hugging Face model pages |

## 7. Experiment plan

Six trainings, one timing pilot of 100 steps. All on the processor through `heavy.sh`, 4 threads, fixed before NumPy and torch load. A `plan.md` with these settings is written before any score is read. Pretrained weights are not used: the page says these are small models on our invoices, not LayoutLM.

**Invoices (set by us).** 38 layouts: 20 training, 6 validation, 12 test. A layout fixes label wording, value to the right of or below its label, position of the totals block and header, column order, order of summary lines, font and spacing. Eight test layouts combine pieces seen in training in a new way. Four contain a piece never in training (totals at the top left; label above and right-aligned). All label phrases in the test also occur in training. The two groups are reported apart.
- Documents: 60 for each training layout (1,200), 40 for each validation layout (240), 40 for each test layout (480), and 20 new documents for each training layout (400, "seen layout").
- Fields: invoice number, invoice date, due date, subtotal, tax, total; line items (description, quantity, unit price, amount), 1 to 6 rows, some descriptions on two lines.
- Decoys: previous balance and amount due (half the documents), order number, delivery date.
- Due date absent in 25% and its label printed with a blank in 10%; tax absent in 20%; a delivery charge between subtotal and total in 10%.
- Goods, names and amounts are drawn separately for each split. No document text occurs in two splits (checked).

**Giveaway checks, no learning, printed first.** (a) Most common field at each cell of a 20 by 20 grid; (b) most common field at each sequence index; (c) kind alone (first date is the invoice date); (d) largest amount is the total; (e) last amount is the total; (f) amount next to the word "total", first match. If any of (a) to (e) gets over 60% of a field right on test layouts, the generator is changed before any training. Field (f) is a real clue and stays.

**R1. Rule.** Label phrases taken from training documents only. Cost = horizontal gap × a + vertical gap × b, with a maximum distance; a, b and the limit from a grid on training layouts, chosen on validation layouts by pooled F1.

**R2. Three arms, two seeds each (six runs).** Transformer encoder, 2 layers, width 96, 4 heads, dropout 0.1. Word input: lower case, digits replaced by 0, vocabulary from training plus "unknown", the same for all arms, in row-by-row order.
- W: word and sequence place.
- WA: W plus absolute boxes (two shared tables, coordinates cut to 0 to 100).
- WR: WA plus learned attention amounts for differences in x and in y (32 bins each).
- AdamW, peak rate 0.001, one cycle, batch 32, 1,500 steps, seeds 0 and 1; the pilot may lower the steps for all arms alike to keep a run under 4 minutes. Weights kept from the best validation check (every 100 steps), for each arm on its own.
- Decoding is the same for all methods: candidates of the right kind, best probability, empty under a limit chosen on validation. Line items: words with item tags are grouped into rows by overlap in y.
- "Boxes only" is not trained; check (a) covers it without learning, and the page says that this is weaker than a trained model.
- Measures: field F1, share of absent or blank fields left empty, line-item cell F1, whole records right. Test sets: seen layouts, new combinations, new pieces. Differences are paired by document; intervals resample layouts, then documents; both seeds are shown.
- Could go against expectation: WA below W on new layouts (page: "an absolute place is learned with its layout"); no gain of WR over WA (page: "on our invoices the wording already decides"); the rule beating all three (page: "with known labels, write the rule first"). Any of these is printed as the result.
- Built in: position carries meaning because our program puts values beside labels; the wording overlap; the share of values below labels. Results are also given apart for values to the right and below.

**R3. Perfect words against read words, no training.** The 12 test layouts, 15 documents each, drawn at 150 dpi, read by Tesseract 5.4.0. The arm with the best validation F1, plus the rule. Each miss is one of: word not found; read wrong at the right place; wrong place chosen; both. Truth and OCR words are aligned by box overlap. Expected time: 180 pages, 6 minutes.

**R4. Choosing together, no training.** The five best candidates for subtotal, tax and total (and "empty" for tax). Bonus from 0, 0.1, 0.25, 0.5, 1, 2, 4, 8, chosen on validation. Test documents with and without a delivery charge are reported apart. Could go against: harm on the delivery-charge documents outweighs the gain. Built in: apart from the delivery charge, our sums always hold, which real invoices do not guarantee.

**R5. Sending to a person, no training.** Four rules: lowest field probability under a limit; line amounts do not match the subtotal; subtotal + tax does not match the total; the first two together. Drawn as share sent against wrong records passed, before and after R4. Prediction to test: after R4 the third rule finds fewer wrong records, because the choice was made to satisfy it.

**Saved for the page:** each test document's fields, candidates and probabilities, so that every table can be recomputed.

## 8. Labs

1. **Move the value** (section 2). Question: when does the nearest-value rule choose the wrong amount? Real rule in the page. Controls: place of the total (right, below), previous balance shown or not, distance limit.
2. **Choose the record together** (section 5). Question: when does the sum change the choice? Controls: bonus; document (story, already adds up, delivery charge). In "already adds up" nothing changes at any bonus, and the page says so.
3. **Who sees this one?** (section 7). Question: what does each check let through? Saved R5 documents. Controls: probability limit, sum check on or off. Shows counts sent, wrong passed, right sent.

## 9. Programs for the reader

| File | Does | Time (estimate, not measured) |
|---|---|---|
| `invoice.py` | draws the invented invoice, saves words, boxes and record | seconds |
| `rule.py` | the rule, on the invoice and on supplied test documents | seconds |
| `score.py` | field outcomes, F1, row pairing | seconds |
| `embed.py` | the six-part sum and the relative offsets | seconds |
| `together.py` | joint choice with the sum | seconds |
| `train.py` | one arm, one seed | under 4 minutes |

NumPy, Pillow and torch only. A library route for LayoutLMv3 is shown as not run by us, since no weights are on this machine.

## 10. Practice (setups only, no answers here)

1. Compute a LayoutLM input vector from given tables.
2. Score a record with one absent and one blank field.
3. Pair predicted and true line items when one row was split in two.
4. A model scores 94 on a random split and much less on new suppliers: find the flaw in the test and design a better one.
5. Find the bonus at which a joint choice changes, from new probabilities.
6. Code: extend the rule to two label wordings and a blank field; tests supplied.
7. Given four wrong records, say which each check would catch.
8. Design: choose a family (rule, words with boxes, picture to text) for three offices, with reasons and a plan for what a person sees.

Numbers in the practice differ from every number in the body and labs.

## 11. Terms and symbols for the shared list

Field; label word ("key" in the papers); value; record; line item; blank field against absent field; invented value; layout (all documents from one design); reading miss and choosing miss; joint choice; bonus (always as a word, no letter); share sent; wrong records passed. Boxes are [x1, y1, x2, y2] as in the shared terms; the papers' x0, y0 are mentioned once.

## 12. Opening and ending

Opens with the 180.00 story and one link to OCR. Ends with links to Structured Output, Calibration, CRF, and by name to Relation Extraction, Information Extraction & Knowledge Graphs and Multimodal LLMs (planned; check the manifest again at build time). Private documents: one sentence and a link to OCR section 10.

## 13. Questions for the reviewer

1. Arms: W, WA, WR with boxes-only as a check without learning, or a trained boxes-only arm in place of WR? The author recommends the first, because WR tests the step from LayoutLM to LayoutLMv2.
2. Are two seeds with 12 test layouts enough, or should there be fewer arms and more seeds?
3. Is the 60% limit for giveaways right for six fields?
4. Is section 2 too full with both the rule and the scoring? The alternative is to move line-item scoring to section 4.
5. No run of a picture-to-text model: is a worked string with published figures enough for section 6?
6. Is the border with OCR section 10 clean: misread digits there, wrong choices here?
7. May the timing pilot be run, and the generator checks before it?

## 14. Not read, not checked

- The papers in full. FUNSD's own paper was extracted but not read. UniKIE-Bench (2602.07038v2): abstract and introduction only, not cited. The surveys 2408.01287 and 2507.09861 were seen only in search results.
- DocVQA, CORD and SROIE figures come from the papers above, not from the sets' own papers.
- Other makers' document services (Google, Amazon) were not opened.
- Structured Output's and Vision-Language Models' records were checked only by search and through the shared terms.
- The skill's portfolio-adapter, workflow and review files, and `LESSON-AUTHORING-HANDOFF.md`: to read before the build.
- Run times are estimates.

## 15. Final settings after the design review

Numbers follow design-review.md. This section was written after the first version of the generator, not before it.

**1. What each sum tests.** A chain: the line amounts test the subtotal; subtotal + tax tests the total; only both together reach the total. In the opening story the line amounts add up (50.00 + 60.00 + 12.50 = 122.50), so that sum passes the very error the lesson opens with.

| Wrong field | Lines = subtotal? | Subtotal + tax = total? |
|---|---|---|
| a line amount | fails | holds |
| subtotal | fails | fails |
| tax | holds | fails |
| total (180.00) | holds | fails |
| shifted set 134.75 / 45.25 / 180.00 | fails | holds |

**2. A rewarded sum.** Page wording: "A sum we rewarded will hold more often, right or wrong. How much it still tells us must be measured." R5 measures it.

**3. The joint choice.** One printed amount fills one field. Each field's probabilities, "empty" included, add up to 1: from the tagger, the odds p/(1 − p) of each candidate against a weight for "empty", divided by their sum. Up to five printed amounts and "empty" for each of three fields, so at most 6 × 6 × 6 = 216 combinations, all listed. The bonus is given only if all three fields are filled and the sum holds to the cent; an empty tax earns none. Bonus from 0, 0.1, 0.25, 0.5, 1, 2, 4, 8 on validation, the smallest on a tie. Three results are shown: one by one; one amount for one field with bonus 0; with the bonus.

**4. Where the bonus harms.** Page: probabilities .90, .80, .90 for the right set and .06, .10, .06 for the shifted one; the shifted set wins above 7.50. Lab 2 uses subtotal 80.00, tax 8.00, delivery 6.00, total 94.00, balance 30.00, to pay 124.00, with .80, .75, .80 against .15, .20, .15; the change comes at 4.67, inside a slider from 0 to 8, and then all three fields are wrong.

**5. Reading or choosing.** The same method runs on the true words of the same page. Right there and wrong on read words: caused by reading. Wrong on both: choosing. Right only on read words: its own count. For the value's words, in this order: no read word covers more than half of the true box; split or merged with a neighbour; text differs after normalising; text is right.

**6. Scan resolution.** 20 validation pages at 100, 125 and 150 dpi, each with Tesseract page modes 3, 6 and 11. The mode with the most field values read right at 150 dpi, then the lowest resolution at which at least 90% of values are read right. Fixed before any test page is read.

**7. Layouts and seeds.** 20 training, 6 validation, 36 test layouts: 24 new combinations and 12 with a new piece (four each: totals above the table; value above its label; totals in two columns). 15 documents each, 540 in all. Three seeds per input if the pilot gives under 4 minutes a run, else two. Intervals resample layouts, then documents; the page says they do not cover the choice of the 20 training layouts or the seed. One dot per layout, and the difference for each seed.

**8. The first input** is called "words in reading order", never "no position". Results for values to the right of and below their label stand in the main table.

**9. Rules in the same table, on the same words:** the full rule (charge = pixels across + factor × pixels down; factor 1, 2, 5, 10, 20 or 50; limit 100 to 900; both by validation F1); the next candidate after the label, without boxes, at most 1, 2, 3, 5, 10 or any number of words on, chosen the same way; the best single clue for each field, chosen on training documents. The rule looks right and down only, so "value above its label" defeats it by construction; the page says so.

**10. Giveaways.** Every clue and field is printed, for both groups of test layouts. 60% is a stop sign only.

**11. Empty fields.** An absent due date or tax has no label either. "Empty if there is no label" is printed beside the models. Absent and blank are reported apart. In about 70% of the blank cases the delivery date stands right after the empty label.

**12. Asking a person.** Cost of a check 1, of a wrong record passed 10, both set by us; "send all" and "send none" are the two ends; the limit is chosen on validation. A record is wrong if any of the six fields is wrong. 60 further invoices have a misprinted total; the right answer there is what is printed. They, and the 10% with a delivery charge, are called planted on the page, are reported apart, and no overall gain is given without these shares.

**13. Order.** Row pairing moves to the start of section 4, marked deeper. First route: 1, 2, 3, the split and main result of 4, 5, 7. Section 6 opens with "We did not run such a model". Section 2 uses the drawn page: label Total ends at x = 751; 134.75 starts at 1059, so 308 across and 0 down, charge 308; 180.00 is 308 across and 69 down, charge 308 + 5 × 69 = 653. The rule fills the blank due date with 2026-10-02 at charge 285, below the limit of 500 used in the example.

**What the page says for each outcome of R2.** Boxes ahead of words on new combinations, interval above 0: "the boxes helped here". Interval includes 0: "no difference we can show". Below 0: "places learned with a layout misled the model". The same three sentences for distances against boxes. If the full rule is ahead of every model: "with known labels, write the rule first".

## 16. Generator checks: state on 24 December 2026

- The first version of the generator was changed several times while it was written (overlapping words; shares of order numbers and delivery dates), before any check had been run.
- First check: over 60% on a test group for number (.85), date and due (up to .62), subtotal (.74).
- **One repair:** order number and delivery date in 95% of documents; every second layout turns the header order round; one summary order starts with the total. Second check: number .80 (place in the word sequence, new piece) and .64 (leftmost, new combinations); subtotal .64 (leftmost, new piece) and .61 (second largest, new combinations). **Still over the stop sign, so the work stopped here.**
- **Proposed second repair, tried only on a copy in the scratchpad:** a customer number as a third code; tax absent in 10% of documents in place of 20%; one more summary order that starts with the total. All clues for all fields then stay at .60 or below on both groups; the highest are .59 for date and due (new piece) and .57 for subtotal. Not adopted without approval.
- These checks scored clues on the test layouts. No rule, tagger or other method has been scored on them, and no pilot has been run.
- Files: `public/learn-code/document-ai/` holds `invoices.py`, `rule.py`, `score.py`, `together.py` and `tagger.py`. The first four ran; `tagger.py` has never been run.

## 17. Second repair and new layouts (written before they were drawn)

The coordinator approved the second repair of section 16. Both repairs were chosen by looking at clue scores on the layouts drawn with seed 5, so those validation and test layouts are now development material.

- **New seed, written down before drawing: 2612.** It draws the validation and test layouts, and it enters the seed of every validation and test document, the 400 new documents on training layouts and the 60 misprinted ones. The 20 training layouts keep seed 5.
- The clue checks run once on the new ones. Every clue is printed for each group.
- No third repair. A clue between .60 and .70 in one group is printed beside the models, and the text for that field says what a clue without understanding already gets. The work stops only if a clue is above .70 in a group or above .60 over both groups together.
- **Reading rule.** A field counts as "understood" only where a model beats the best clue and the full rule, each by more than the interval over layouts (the whole 95% interval of the difference above 0).
- The page and the README say that two repairs were made to the generator after clue checks and before any rule or model was scored.

## 18. Result of the clue check on the new layouts (seed 2612, run once)

No clue is over a stop sign, so the runs go on. Every clue is in `clue-check.txt`. The highest clue for each field on test layouts:

| Field | New combinations | New pieces | Both groups |
|---|---|---|---|
| number | .50 (place on a 20 by 20 grid) | .50 (lowest) | .49 |
| date | .57 (earliest date) | .54 (earliest date) | .56 |
| due | .56 (second date by time) | .55 (second date by time) | .56 |
| subtotal | .59 (third largest) | .54 (second largest) | .57 |
| tax | .42 (grid) | .38 (grid) | .41 |
| total | .54 (second largest) | .60 (rightmost) | .53 |

The grid clue is right for 82% of the invoice numbers on training layouts and 50% on new ones: a place is learned with its layout.

## 19. Plan of the second run (written 24 December 2026, 14:27, before any of its trainings)

**Why.** The closure review found the taggers of the first run undertrained. Its own check, one seed for each cell on 30 layouts of its own, suggested that the network needs more layouts and more steps. I had seen those numbers when I wrote this plan. The run was approved by the coordinator.

**What changes against the first run, and what does not.** Two things change together: 200 training layouts with 6 invoices each (first run 20 with 60; 1,200 invoices in both), and 1,800 steps (first run 800). So the run cannot say which of the two did it. Unchanged: `tagger.py` (2 layers, width 96, 4 heads, dropout .1, batch 32, AdamW, peak rate .001, one cycle, 2 processor threads), the vocabulary rule (it gives the same 106 word shapes), goods and names, seeds 0, 1, 2, inputs words, boxes, distances. Nine trainings.

**Layouts.** `many_layouts.py`. Of 256 combinations of known pieces, the test takes 30 that no layout of the first run has; training takes 200 of the others, all different, without those of the validation layouts. A further 12 test layouts have a piece that training never shows, 4 for each of the three new pieces. Seeds, written down before drawing: 4390 for training, 4391 for the test. Documents: 400 new invoices on the 200 training layouts, 450 (30 × 15) on new combinations, 180 (12 × 15) with a new piece. Before the freeze only facts about the drawn pages were looked at (`look3.py`): no shared combination, no overlapping words, no page twice. No method was run on them.

**Weights kept.** Lowest loss on the 6 validation layouts of the first run (240 invoices), looked at every 100 steps: the same rule and the same layouts. The weight for "empty" is chosen for each training on the same invoices, from .01 to 30 in 8 steps.

**On the same test pages.** The rule and the rule without own values (settings of the first run: factor 5, limit 450; factor 20, limit 450), the next value after the label (5 words), the best single clue for each field (chosen again on the 1,200 new training invoices), and the nine taggers of the first run with their own settings. So 20 and 200 layouts are compared on the same pages.

**Measures.** Field F1; the same with all label words replaced by "?"; share of printed values found by side of the label; absent due dates, blank due dates and missing taxes left empty; whole records right; line-item cell F1; per field for the best input. Intervals: 2,000 draws of layouts, then of invoices, trainings averaged inside each draw. The three differences between trainings are given beside each interval.

**Comparisons.** Boxes − words, distances − words, distances − boxes, also by side of the label. Each input − rule, − rule without own values, − next value, − best clue, − the same input of the first run, − itself with labels hidden.

**What the page will say.** Interval above 0: ahead. Contains 0: no difference we can show. Below 0: behind. "New layouts with known pieces" is the group that decides; the group with a new piece is reported beside it.
- *An input against the rule.* Behind: "with 200 layouts the tagger comes closer (or not), and the rule is still ahead, by this much". Contains 0: "the tagger does as well as a rule that was given every wording, and nobody wrote a wording for it". Ahead: "the tagger beats the rule here".
- *Boxes, distances against words.* Ahead: "boxes (distances) help once there are enough layouts", with the amount. Contains 0 or behind: "even with 200 layouts, edges as input (distances) did not help this small network".
- *Labels hidden.* The drop has an interval above 0 and is at least .10: "it uses the labels". Otherwise: "it still works by places and forms".
- *200 against 20.* Not above 0 for an input: the page says that more layouts and steps did not help that input.
- *A tagger not ahead of the best clue* is named as such.
- *Kept steps.* All are printed. If five or more of the nine keep step 1,700 or 1,800, the page says that these networks were still improving. The run is not extended after the test is seen.
- *A field is understood* only if the best input (highest mean validation F1) beats the rule and the best clue there, each with an interval above 0, as in the first run.
- Whatever comes out: it is a result about invented forms, a small network trained from zero, and wordings that all occur in training.

**Time.** About .2 to .35 s a step: 6 to 11 minutes a training, nine through heavy.sh, two at a time; one to two hours with the queue. Scoring about 10 minutes, once.

## 20. Result of the second run (24 December 2026, scored once at about 15:14)

Nothing in section 19 was changed after the freeze (14:27); `freeze-second-run.json` holds the hashes, the first including a hash of the plan text. Output: `runs2/eval3.log`, `runs2/results3.json`.

Field F1 on the 450 new invoices with known pieces, second test; three trainings, then with labels hidden:
- 200 layouts: words .683, .696, .822 (mean .734; hidden .496). Boxes .834, .542, .953 (.776; .521). Distances .917, .980, .781 (.892; .487).
- 20 layouts (first run, same pages): words .476, boxes .426, distances .455.
- Rule .977, without own values .983, next value .766, best clue .469.

By the reading rules of section 19: every input is behind the rule (distances −.085 [−.116, −.052]). Distances are ahead of words (+.159 [+.123, +.193]) and of boxes (+.116 [+.093, +.138]); boxes are ahead of words (+.042 [+.010, +.075]). But one of the three paired trainings goes the other way each time, so the page does not call the order safe. Every input is ahead of the first run and of the best clue, and uses the labels (drops .238, .256, .405). With a new piece, distances − rule is −.010 [−.149, +.202]. No field is understood in the sense fixed before. Kept steps: words 1800, 1800, 1700; boxes 1500, 800, 1700; distances 1700, 1500, 1300. Five of nine are 1,700 or 1,800, so the page says "still improving".

Noticed after scoring, and marked so on the page: for each input the training with the best validation F1 was also the best on the test.
