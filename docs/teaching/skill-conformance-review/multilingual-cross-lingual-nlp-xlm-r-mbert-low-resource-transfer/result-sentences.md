# Sentences for each outcome, written before the test rows are scored

[..] is a number from the scoring run. Only the sentence that fits is used. "Clear" means: the 95% interval leaves out 0 and all five splits agree in sign.

## @DATA@ (section 4)
"For each of five splits, 30,000 articles make A, 30,000 others make B, and 4,000 more are labelled in A. The test has [n] articles that were used for nothing else; copies were removed. Always answering the most common topic gives [floor]%. For each split the list of known words is drawn five times, and every number is a mean over these 25 runs."

## @RESULTS@, part 1: pairs
- Rotation clearly ahead: "With 100 known words the rotation gets [..]%, the listed words alone get [..]%: a lead of [..] points (95% interval [..] to [..]; [..] to [..] in the single splits). So the known words did more than translate themselves. They turned the whole map."
- No clear difference: "The rotation and the listed words do equally well within what this test can tell. A short dictionary was enough by itself; the shared map added nothing we can show."
- Rotation clearly behind: "Reading only the listed words is better. The turned map lost more than it brought."
- Lead shrinks with the list: "The lead is largest at [..] pairs and [..] points at 600, because a long list translates more and more of the text by itself." If it does not shrink, drop this sentence.
- Listed words ahead at 600: "With 600 pairs plain translation wins."

- Lists made on purpose: "A list need not be random. Choose the [..] words that tell A's topics apart best, and the listed words alone reach [..]%, the rotation [..]%." Then: lead still clear / no difference / listed words ahead: "then the simple way wins: have the telling words translated."

## Part 2: zero pairs
- Near the floor in all splits: "With no pair B is only centred, and the result is [..]%, about what the most common topic gives. Alike maps are not yet lined up."
- Differs much between splits: "With no pair the result is [..]% on average, but [..] to [..] in the single splits. The directions of the two maps agree or disagree by chance."
- Well above the floor in all splits: "Even with no pair the result is [..]%. The two maps were already partly lined up, because their strongest directions come from the same causes."

## Part 3: random order
- Near the floor: "Put B's words in random order, and [..]% is left with 600 pairs. The words, their frequencies and the list are the same as before. Only the company is gone. So the list alone does not carry the task; it needs two maps with the same pattern."
- Clearly above the floor but below the listed words: "[..]% is left, less than the listed words alone get. A map made from chance neighbours is worse than no map."
- At or above the listed words: stop; look for a leak before writing.

## Part 4: wrong partners
- 25% wrong costs under 3 points: "A quarter of the partners may be wrong at little cost ([..] to [..]%). The turn is a compromise over all pairs, and errors in all directions partly cancel."
- costs more: "The turn is fragile: a quarter of wrong partners costs [..] points."
- All wrong: "With only wrong partners [..]% is left, [near / above / below] the most common topic."

## Part 5: the other rivals
Table: length only, frequency ranks, listed words (100, 600), rotation (100, 600), every word translated (same vectors; word classifier).
- Ranks near the floor: "Matching words by their place in the frequency list does not work, even here, where the frequencies are alike."
- Ranks clearly above: "Matching by frequency gets [..]%. That is a gift of the twin: real languages do not have the same frequencies."
- Rotation against full translation: "The upper line is [..]%, with every word translated. With [..] pairs the rotation is [..] points below it."
- Unlisted words: "Do single words find their partner? With 300 pairs the nearest A word is the true partner for [..]% of the words that were on no list, and among the ten nearest for [..]%." If low: "So the turned map is far from a dictionary. For a topic it is enough that a word lands among words of the same subject."
- By topic: "Of the four topics, [..] is found most often ([..]%) and [..] least often ([..]%); its most common mix-up is with [..]."

## Part 6: what is built in (always, word for word from the review)
"The twin has the same grammar, word frequencies and subjects as English. It shows what is enough when all of these match. It does not show that real languages match." And: "So do not take the 100 as a number for a real language."

## @LITTLE@ (section 5)
- "Take the lab of section 4 again, with 100 known pairs. With 30,000 articles in B the rotation gets [..]%, with 5,000 [..]%, with 1,000 [..]%." 
- If it falls: "The pairs, the classifier and the test are the same. With few articles each word has been seen in little company, and its place on the map is mostly chance."
- If the listed words win at 1,000: "With 1,000 articles the listed words are better at [..] pairs: a poor map does harm."
- If it does not fall: "In this test the amount of text made no difference that we can show."

## @LABELS@ (section 7)
- "Back to the constructed twin and the same test articles. Now suppose speakers have labelled some texts of B."
- Labels alone overtake 100 pairs at N: "A's labels with 100 known words and no label in B give [..]%. A classifier trained only on B's own labels needs [between .. and ..] of them to do as well."
- Labels alone never overtake: "Even 2,000 labels in B alone stay below that."
- Together helps at small N and not at 2,000: "Together they are better than either at [..] labels. At 2,000 the source language adds [..] points, [so it can be left out / and is still worth keeping]."
- Always: "These numbers belong to the twin. For real languages the table above shows how different it can be: ten sentences helped much with word classes and not at all with XNLI."
