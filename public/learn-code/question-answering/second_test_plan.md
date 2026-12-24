# Plan for the second archive

Written on 24 December 2026, before any reader or rule was run on the second archive.

**Why.** Two repairs for the trained readers were found by looking at their mistakes on the first archive. A repair that was found on a set of questions cannot get a clean score on that same set.

**The test set.** `archive_two.json`, made by `archive_two.py`: 12 new invented passages of about 50 words, 40 questions with an answer and 20 without.
SHA-256 `ab11149a5c6abeb8b51d91524c2a204a72925dd6d61bf27521d2dbbf02d3feab`.
The passages and questions were written by the author of this lesson, an AI model, who knew both repairs and the first results. Before scoring we checked only that every answer is copied from its passage, that the kinds of first word are mixed in both groups, and two giveaways between the groups: question length (AUC 0.517) and words shared with the passage (AUC 0.622). No five-word run is shared with the first archive.

**What runs.** `repairs.py --second`, once, on the processor.

- The three readers already trained (seeds 0, 1 and 2). No new training.
- Each reader as trained, with widening, by sentence, and with both repairs.
- The rule that was strongest on the first archive (first new name in the closest sentence), and the same rule with widening. A rule already returns whole phrases, so widening may change nothing.

**The one measure.** Exact match on the 40 questions with an answer: a reader with both repairs, minus the better of the two forms of the rule. Three seeds, each with a 95% interval from drawing the questions again.

**How we will read it.**

- The repairs *hold* if, for all three seeds, both repairs together give more exact matches than the same reader as trained.
- The repaired reader *beats the rule* only if the interval lies above zero for all three seeds. If it is ahead with an interval that contains zero, we say "ahead, but not settled". If it is behind, we say so.

Everything else in the output is extra detail, and we will not choose the headline from it. The outcome goes on the page whatever it is.
