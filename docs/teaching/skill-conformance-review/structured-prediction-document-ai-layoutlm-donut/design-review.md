# Structured Prediction & Document AI (LayoutLM, Donut): design review record

## Design review (24 December 2026)

**CHANGES REQUIRED**, 13 items. The goal, the invoice and the order of the sections are sound. The changes concern what the sums can and cannot prove, how reading and choosing misses are told apart, the number of test layouts, and the rules without learning that must stand beside the models.

**Opened.** The design in full. The author's extracted texts of LayoutLM, LayoutLMv2, LayoutLMv3, Donut, DocILE, Laatiri et al., Colakoglu et al. and ReceiptBench, at the passages with the cited numbers. Section 10 of the published OCR lesson. The shared terms and the lesson manifest.

**Run.** The hand numbers of the design; a simulation of 20,000 invoices written from section 7 (my own, not the author's generator) for the sums and the largest amount. Scripts: `nlpcv-rev/da/` in the scratchpad.

**Not checked.** Rombach & Fettke, the Microsoft pages, the licences, GriTS, ANLS* and the reading-order paper were not opened by me. No model was trained. My timing test of the small transformer did not finish in 28 seconds on the loaded processor, so I have no measured time.

### REQUIRED

1. **Section 5: say exactly what each sum tests.** In the opening story the line amounts add up to the subtotal (50.00 + 60.00 + 12.50 = 122.50) while the total is booked as 180.00. The "second sum" therefore passes the very error the lesson opens with. Write it as a chain: the line amounts test the subtotal; subtotal + tax tests the total; only both together reach the total. Add a small table with one row for each wrong field (line amount, subtotal, tax, total, and the shifted set 134.75 / 45.25 / 180.00) and what each sum says.

2. **Section 5: replace "is no longer evidence".** The bonus does not force a sum, so a sum that holds afterwards is weaker evidence, not none. In my simulation of delivery-charge invoices with 3 to 6 rows, only 0.16% had two printed amounts that add up to a third by accident. The false sums come from the structure: total + previous balance = amount due, and, with two rows, line + line = subtotal. Write: "A sum we rewarded will hold more often, right or wrong. How much it still tells us must be measured." R5 measures it.

3. **Section 5 and R4: define the joint choice completely.** (a) One printed amount may fill only one field. (b) State what the bonus does when tax is empty. "Subtotal = total" must not earn a free bonus from one amount used twice; give no bonus there, or require two separate printed amounts. (c) The candidate probabilities of a field, "empty" included, add up to 1. (d) Say that the best record is found by listing all combinations, and how many there are. (e) Add 0.1 and 0.25 to the grid, since the worked case changes at 0.318; on a tie take the smallest value.

4. **Section 5: show the harm with numbers.** Use an invoice with a delivery charge and a previous balance. The true sum does not hold there, but total + balance = amount due does. With example probabilities .90, .80, .90 for the right set and .06, .10, .06 for the shifted one, the shifted set wins once the bonus passes 7.50, and all three fields are then wrong. Use this kind of document as the third choice in lab 2, with probabilities at which the change falls inside the slider's range.

5. **R3: a miss must not be blamed on choosing when a label was misread.** If "Total" is read as "Tota1", the value is read well and the wrong place is chosen, yet reading caused it. Decide by comparison: run the same method on the true words of the same page. Right there and wrong on read words = caused by reading. Wrong on both = choosing. Right only on read words = report as its own count. Below that, describe the value's words in this fixed order: no read word covers more than half of the true box; the box is split or merged with a neighbour; text differs after normalising; text is right. Give counts for all, and the rule for merged boxes in one sentence on the page.

6. **R3: choose the resolution on validation pages.** The OCR lesson got 58 of 720 amounts wrong at 100 dpi, and an error in every table at 75. At 150 dpi there may be almost nothing to split. Try 100, 125 and 150 on about 20 validation pages, fix one before the test pages are read, and state it as set by us.

7. **R2: more test layouts, and three seeds.** The layout is the unit, and 12 (8 + 4) are few. Generated test layouts cost no training: use 24 new combinations and 12 with a new piece, 15 documents each (540). If the gain varies between layouts with a spread of .12 (my assumption), the half-width of the interval is about .07 with 12 layouts and .05 with 24. Use at least three different new pieces, four layouts each. Run three seeds for each arm (nine runs) if the pilot gives under 4 minutes a run; otherwise two. Print one dot per layout for each paired difference, the difference for each seed, and say that the interval covers test layouts and documents, not the choice of the 20 training layouts or the seed.

8. **R2: name what arm W knows.** In row-by-row order the word after a label is often its value to the right, so W gets part of the position through the sequence. Call it "words in reading order", never "no position", and say this before the table. Expect the boxes to matter most for values below their label, and give that split in the main table.

9. **Print the rules without learning beside the models, in the same table and on the same words.** (a) The full rule of section 2. (b) The next candidate of the right kind after the label in reading order: it uses no box. (c) The best single clue for each field from the giveaway checks. The tuned rule and the models get the same candidates, the same normalising and the same validation layouts.

10. **Giveaways: print every clue for every field; keep 60% only as a stop sign.** Half the invoices have no balance, so "largest amount = total" is right in 50% by construction (.50 in my simulation). For yes/no matters compare with the most common answer, not with 60%. A clue above the limit stops the run; a clue below it is still printed. Run the checks on the new layout groups separately.

11. **Empty fields: absence can be read off the form.** Where the due date is absent its label is missing too, and presumably so is the tax label (the design does not say; state it). Add the rule "empty if no label phrase of this field is on the page" and print it beside the models. Report absent (no label) and blank (label, no value) apart. In at least half of the blank cases put another date, such as the delivery date, near the empty label; without it the blank is easy.

12. **R5: decide by cost, and include invoices that are wrong themselves.** Set a cost for one check by a person and one for a wrong record passed, both marked as set by us, and show total cost over the limit, with "send all" and "send none" as the two ends. Choose the limit on validation. Say which fields make a record wrong. In the generator the sums always hold apart from the delivery charge, so the page cannot yet show its own claim about a printed sum that is wrong: add 60 test invoices, no training, with a misprinted total. The right answer there is what is printed. Report them apart in R4 and R5. State on the page that the 10% with a delivery charge and these 60 were planted, and give no overall gain without the shares.

13. **Order, load and prerequisites.** Required: OCR & Document Understanding; Text Classification, NER & Sequence Labeling; Self-Attention & Multi-Head Attention. Move Masked Language Modeling and Sequence-to-Sequence to helpful, with one recalling sentence each in sections 3 and 6. Move the row pairing of line items from section 2 to the start of section 4 and mark it deeper. Mark a first route: 1, 2, 3, the split and main result of 4, 5, 7. Finish the worked rule in section 2: give a, b and the limit, and the charge of both amounts (134.75: 70 across, 0 down; 180.00: 70 across, 10 down). Section 6 opens with "We did not run such a model".

### Answers to the questions

The design lists seven questions, not eight.

1. **Arms:** keep W, WA, WR. The step from absolute to relative places is the lesson's subject. A trained boxes-only arm would answer a question the page does not ask.
2. **Seeds and layouts:** more layouts first, since they are free; then three seeds (item 7).
3. **60%:** as a stop sign only; print all clues (item 10).
4. **Section 2:** yes, too full. Row pairing goes to section 4 (item 13).
5. **No picture-to-text run:** enough, with the opening sentence. These figures may stand: Donut and LayoutLMv2 on CORD, 84.1 and 78.9 (field F1, Donut's table 2, the makers' own comparison, LayoutLMv2 with an OCR engine); DocVQA 67.5 and 78.1. Show both, one won and one lost.
6. **Border with OCR section 10:** clean. That section treats misread digits and asks which table to send; here every digit can be right. Name its result in one sentence and do not repeat its table. The new parts are the choice, and cost.
7. **Runs:** generator checks approved, after items 7, 10, 11 and 12 are in the generator. Then the pilot of 100 steps on arm WR through `heavy.sh`, time and memory only, no score read.

**Time and memory (estimate, not measured).** About 0.25 million weights besides the word table, and pages of roughly 100 to 200 words: a few minutes a run at 4 threads, so nine runs take well under an hour if the processor is free, and memory stays below 1 GB. No graphics card needed. The pilot decides.

### Overlap

- **Text Classification, NER:** spans and pooled F1 used unchanged; good.
- **Relation Extraction, Information Extraction & Knowledge Graphs, Multimodal LLMs, Vision-Language Models:** still planned in the manifest; name without a link and check again at the build.
- **Structured Output:** "legal is not right" stays one sentence and a link.
- **OCR:** lambda is its language-model weight, and it is a prerequisite. Write "bonus" in words in the formulas here and use no letter.

### Checked and sound

- Exactly two sums hold among the printed amounts. Scores −0.926 and −1.245, change at 0.318. F1 6/10 and 12/20. Vector sum (3, 3, 4). Coordinates 700 and 799 (799.9 cut down, not rounded: say so).
- One goal, and structured prediction is really taught: the whole record is scored, chosen and checked.
- Found in the author's texts as cited: LayoutLM .6026, .7866 and .7927; LayoutLMv3 88.64 and 89.78; Laatiri 75%, 10.5, 7.5, 3.5, 0.5; DocILE's six values; Colakoglu's four; ReceiptBench 849, 248, 516.
- LayoutLMv2 .7124 and .7217 differ only in the spatial attention. Add the condition: one epoch of pre-training, base size, validation set.

### Suggestions

- The two worked F1 values are both .60. Change one so that a reader cannot mix them up.
- Laatiri et al. also give 16% shared templates for FUNSD beside the 75% for SROIE. It helps to explain why the drop is smaller there.
- In lab 1, let the reader see the charge of each candidate, not only the winner.
- Ship the counts per document and layout, so that the main table can be recomputed.
