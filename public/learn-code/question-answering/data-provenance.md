# About the data

**The Port Ellery archive.** Twelve passages, 46 questions with an answer, 24 without, and 11 that need two passages. Written for
this lesson; every person, place and organisation is invented. The questions without an answer were rewritten once, before any
trained reader had been scored on them, because their first words gave them away: 19 of the 46 questions with an answer, but only
1 of the 24 without, began with a word other than "who" or "which". Four two-passage questions were replaced because one passage
was enough. The archive was never used for training. It was used for more than testing, though: the two repairs in `repairs.py` were found by
looking at the readers' mistakes on it, so their scores there are not clean.

**The second archive.** `archive_two.json`: twelve more invented passages of the same length and kind, 40 questions with an answer and 20
without. Written after the repairs were known, by the same author, and fixed together with `second_test_plan.md` before any reader or rule was
run on it. It was scored once. `first_answers.json` and `second_answers.json` hold every answer the readers and the rule gave on the two archives.

**How the training answers are marked.** Only the words that the headline used are marked in the passage. If a headline gives a surname, only the
surname is marked, even where the passage has the whole name. That is why the trained readers often return part of a name.

**Headline questions.** Built from AG News (`fancyzhx/ag_news` on the Hugging Face hub), news items collected mostly around 2004.
The hub page gives the licence as unknown, and the collectors offer the corpus for research and other non-commercial use. No text of an item,
no built question, no prediction and no trained weights are stored here or shown in the lesson. The programs print totals.

**Cleaning.** An item is used only if a news agency's name marks where the headline ends and the text begins. Link remains,
place lines and leading dashes are removed. The text must have 15 words or more. One question is built for each name in the
headline that also stands in the text.

**Near copies.** Development and test questions are dropped if their passage shares at least half of its three-word runs with a
training passage (shared runs divided by all runs of the two texts), or if the same headline was used in training.
Development questions come from passages that are not used for training.

**Questions without an answer, in training.** The same question is put to another passage that shares a name with it but does not
contain the answer. A machine made these pairs, and they are easier than questions written by a person to mislead.

**GPT-2.** The `gpt2` weights, 124 million parameters, released in 2019. `gpt2_answers.json` holds what it wrote about the
archive, unchanged. `grades.json` says for each answer of one prompt
whether it is right. The lesson's author judged the 49 answers
by reading the passages. A reviewer then judged all 49 again without seeing the first grades, and agreed on every one (10 right). One is
debatable: a town given with a few words too many. Both readers are AI models, not people.
