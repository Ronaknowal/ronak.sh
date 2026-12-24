# Data used in this lesson

**Sentences with marked names** (`sentences.py`). 52 sentences with 76 names, written and marked for this lesson by a
language model (Claude) with the guide at the top of the file. No person has checked the marks independently. Most people and companies are invented; some places and institutions are real.
The sentences were changed once, after a first trial of the tagger, because simple rules could guess too many names.
Nobody else marked them, so there is no measure of agreement, and they are not gold labels. They show single cases. They do not show how
often a tagger is right on real text.

**News texts.** AG News, 120,000 training and 7,600 test texts in four classes, from
[fancyzhx/ag_news](https://huggingface.co/datasets/fancyzhx/ag_news). The licence is unknown, so no text is included here
and the programs print counts only. Cleaning: the recipe "lower-case words" of the Text Preprocessing lesson. Texts that are
near-copies of each other (at least half of their three-word sequences shared) stay on the same side of the split.

**Sentences with parts of speech.** 200 short sentences from Universal Dependencies English EWT, release 2.16,
by Natalia Silveira and colleagues, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The extract and its full
notice belong to the Conditional Random Fields lesson: [about that extract](/learn-assets/crf/data-provenance.md).
The licence covers the annotations; authors of the web texts keep their rights. These are not name labels.

**Models.** `dslim/bert-base-NER` (MIT licence), `bert-base-uncased` (Apache 2.0) and
`sentence-transformers/all-MiniLM-L6-v2` (Apache 2.0), used as published.
