# English inflection extract: provenance and evaluation contract

Retrieved 13 September 2026. Dataset: **UniMorph English** repository contributors. The pinned repository README names **Wikipedia** as its source and links **Creative Commons Attribution–ShareAlike 3.0**. UniMorph publications discuss Wiktionary extraction more generally; this file gives the repository's own attribution rather than that broader description.

- Repository source revision: [66e0e9e8e2dcd196da081a25a48e5c1fe3d8b49b](https://github.com/unimorph/eng/tree/66e0e9e8e2dcd196da081a25a48e5c1fe3d8b49b).
- [Pinned README](https://github.com/unimorph/eng/blob/66e0e9e8e2dcd196da081a25a48e5c1fe3d8b49b/README.md).
- [License: CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Keep the attribution, source revision, list of changes and this license with the adapted data and with any subset you make from it. No endorsement is implied.
- [Project schema](https://unimorph.github.io/schema/) and [UniMorph 4.0 paper](https://aclanthology.org/2022.lrec-1.89/).

Source file `eng`: 18,022,905 bytes, 652,477 nonempty rows, 0 malformed rows, 385 repeated exact triples. SHA-256:

`20a191cefdc7cad6fa74b00f49d6f658684f17b14541aae372e5a3d5a8c15c67`

Each source row is lemma, surface form, feature bundle. Three verb bundles are selected: `V;PST` → past; `V;V.PTCP;PRS` → present participle; `V;PRS;3;SG` → third-person-singular present. The compact names are task inputs; they do not redesign the UniMorph schema.

The filter accepts lowercase ASCII lemmas of 3–8 characters and forms of 3–12 characters. Within those filtered records there are 14,174 lemma groups, 0 multiple-form ambiguities and 14,162 complete groups with one form for each of the three requests. This describes the filtered records; it does not prove that every English lemma has one acceptable form or that the full source is free of ambiguity.

Eligible lemmas are ordered by the SHA-256 of `seq2seq-inflection-v1:` followed by the lemma. The first 600 are selected, with the first 450 placed in training and the next 150 in development. All three requests for a spelling stay together. Duplicate source triples collapse into one record that lists all of their one-based source row numbers.

Selected spellings connected by any shared target form are then grouped. A group goes to training if any member was placed in training. This moves all three `work` entries, because training `worke` shares `worked` and `working`. The result is **451 training lemmas / 1,353 examples and 149 development lemmas / 447 examples**, with 0 lemma strings and 0 surface forms shared across the two partitions.

This grouping is conservative: a shared surface form can connect genuinely different lexemes, and aliases without a shared selected form can remain undetected. It removes the overlap that the data actually show without claiming a perfect linguistic identity graph. Model correctness is never used to choose membership.

The extract `english-inflections.csv` is 89,626 bytes, SHA-256:

`eb56afb2415f267586809803c67574c4fff7998dbf02a70551fd784cf86dbe14`

Columns are partition, lemma, compact request, UniMorph bundle, form and source row numbers. No preprocessing is learned from development data. The 32-token vocabulary is declared from the task alphabet, not inferred from development examples. Encoder inputs include the request and source EOS; the target output includes EOS. Characters are not normalized statistically.

All three fits use this grouped split, with the same architecture, optimizer, seeds, 1,200-update budget and rule baseline. Only results on this split appear in the lesson and the browser.

The training set estimates parameters. The development set is inspected for checkpoints, error slices and greedy/beam comparisons; it is not an untouched test. The following attention lesson may reuse this split with a declared architecture change. Any such reuse remains development and does not permit claiming a new independent final test.

Exact match uses the source form plus natural EOS. Character error rate sums edit operations over total reference characters, excluding EOS and padding. The lexicon includes rare and historical entries and is not sampled by frequency in contemporary text. A plausible alternative spelling can score wrong against a single listed form; inspect the source record before interpreting such an error.

`prepare-inflection-data.py` rebuilds the extract from the pinned public file and calculates its hashes and group check. It is optional: the training program reads the small CSV offline.
