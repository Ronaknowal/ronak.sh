# Known-words experiment: plan, written before the test rows are scored

Written 24 December 2026. The hashes of this file, the programs and `settings.json` are in `freeze.txt`; that file is made before `--score` runs.

## What was seen before this plan

- The design reviewer ran a similar experiment on one split and scored development rows (positions 110,000 to 111,999). I read those numbers. They showed transfer working with about 100 pairs and failing with random word order, so the *direction* of the main result was expected. The method is theirs in outline (counts, SVD, rotation, logistic regression).
- My two earlier encoder pilots stopped before any score.
- No one has scored positions 112,000 to 119,999 in this work. Word Embeddings used the whole training file to build word vectors, not to score.

## Data

AG News training file, revision `eb185aa`. Order: `numpy.random.default_rng(9).permutation(120000)`. Texts are cleaned as in Word Embeddings: signs repaired ("#39;" becomes an apostrophe), small letters, runs of a to z. Dropped: texts with fewer than 5 words, and every text with half or more of its 5-word runs in earlier texts of the order. So a test row is dropped if a copy exists in the pool.

Pool: positions 0 to 109,999. Development: 110,000 to 111,999. Test: 112,000 to 119,999. Each of the five splits deals the pool again into 30,000 articles for A, 30,000 others for B, 4,000 labelled articles in A and 2,000 labelled in B. No article is in two groups.

**The constructed twin.** B is other English articles with every word replaced by a number drawn at random. Ties in word frequency are broken by that number, not by spelling.

**Change before any test score.** The first rule looked for half of the runs in *one* earlier text. The giveaway check found two test texts that were also in the pool, so the rule missed copies whose runs had first been met in several texts. The rule above is stricter and replaced it. That check run also scored development rows with one arbitrary setting: 100 pairs .79, no pair .09.

## Method

Neighbour counts within a window; positive PMI with context totals to the power 0.75, as in Word Embeddings; SVD; each word vector to length 1, minus the mean of its language, to length 1 again. A text is the sum of the vectors of its different words, to length 1. Logistic regression on 4,000 A labels. Rotation from listed pairs by SVD. Pairs are drawn at random from the words that are on both word lists. Longer lists contain the shorter ones.

**Settings, chosen by `--choose` with 100 pairs inside A of split 0:** the first half of A's texts is the source, the second half plays the twin, development rows are the labelled test. Word list 1,000, 2,000, 4,000; window 2, 5, 10; length 50, 100, 200; penalty C 0.1, 1, 10, 100. Rivals get the same care: penalty for the listed words (seven values), group width 1, 5, 20, 50, 100 and penalty for frequency ranks, penalty for all words, kind of features and penalty for a few labels alone, weight 1, 5, 20, 80 for a few labels added to A's. The best mean wins; ties go to the larger value. No second round of tuning.

**Chosen (development, .824 with 100 pairs):** word list 4,000, window 5, length 50, penalty 0.1. List, length and penalty lie at an end of their grid, so a wider search might do a little better. Listed words: penalty 0.3. Ranks: width 50, penalty 0.01. Labels alone: on B's own word vectors, penalty 3. Weight of B labels beside A's: 5.

## Conditions

1. Real order, 1,000, 5,000 and 30,000 articles in B, 0, 20, 50, 100, 300, 600 pairs. With 0 pairs, B's vectors are centred and not turned. The SVD gives each direction an arbitrary sign, so this row may differ much between splits; all five are shown.
2. The same with 30,000 articles whose words are dealt out again at random.
3. 300 pairs of which 0, 25, 50, 75, 100% have a wrong partner.
4. Lists made on purpose, one per split: the most frequent words, and the words that tell A's topics apart best (chi-square on the 4,000 A labels). Both methods get the same list. **Added after the settings were chosen and before any test score,** because random words are a weak dictionary: someone with A's labels would have the telling words translated first.
5. B labels: 20, 100, 500, 2,000, alone and together with A's labels and 100 pairs.

Rivals: only the listed words; frequency ranks; length only; most common topic; every word translated, with the same vectors and with a word classifier.

## Measures

Accuracy on all test rows, mean of five splits and five draws; the lowest and highest split beside it. Lead over the listed words with a 95% interval from 1,000 resamplings of the test articles. The splits stay fixed in the interval, so it does not cover another choice of articles for A and B; the five split values show that. A lead is claimed only if the interval excludes 0 and all five splits agree in sign. Also: how often the nearest A word of an unlisted B word is its partner, and answers by topic for 300 pairs.

One thread. One scoring run. A smoke test on 400 made-up texts was run first to find program errors; none of its texts are news.

## What the page says for each outcome

| Outcome | Sentence |
|---|---|
| Rotation leads the listed words at some list lengths | The known words did more than translate themselves: they turned the whole space. State the lead by list length, and where it ends |
| The listed words do as well as the rotation | A short dictionary was enough by itself; the shared space added nothing here |
| The listed words lead at 600 pairs | With a long list, plain translation wins |
| Listed words catch up when the list is chosen well | Say so first: with labels in A, a short list of telling words is the simple method to beat |
| Random order near the most common topic | The list alone does not fix the space; words must keep similar neighbours |
| Random order clearly above both rivals | Something besides neighbours leaks. Find it before any claim |
| 0 pairs near the most common topic | Alike spaces are not aligned spaces |
| 0 pairs well above it | Centring already lined the two up in part; explain why |
| 25% wrong pairs cost little | The rotation averages over the list, so some errors cancel. If they cost much: it is fragile |
| Less text in B costs little or much | State the fall for each amount. No claim about how much text a real language needs |
| 100 pairs beaten by few B labels | Say at which number labels alone win |
| Adding A's labels to 2,000 B labels does not help | At that point the source language can be left out |
| Ranks do well | A frequency trick solves an artificial twin; real languages do not match in frequency |

The page says in every case that the twin has the same grammar, word frequencies and subjects as English.
