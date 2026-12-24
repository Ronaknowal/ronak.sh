# About the data

**AG News.** Topic-labelled news texts, 120,000 training and 7,600 test rows, four equal classes. Read through the Hugging Face dataset `fancyzhx/ag_news`, which lists the licence as unknown. The collection it comes from (AG's corpus of news articles) was offered for research and other non-commercial use. This folder contains no article text, only counts, row numbers, character positions and labels.

**`pair_labels.csv`.** 120 pairs of training rows, 20 drawn at random from each of six bands of Jaccard similarity. One person, the lesson's author, read both texts and answered: do they tell the same story? There was no second reader.

**`period_labels.csv`.** 200 periods drawn at random from training rows, without periods at the very end of a text. The same person answered: does this period end a sentence or a headline? 100 are for choosing settings, 100 for the reported score. The two halves come from different near-duplicate groups.

**Language and region names.** `own_names.mjs` reads them from the Unicode CLDR data built into Node, version 47, under the Unicode License (https://www.unicode.org/license.txt). They are not copied here.

**`dslim/bert-base-NER`.** The name tagger used by `entity_case.py`, listed under the MIT licence on the Hugging Face Hub. It was trained on news text with capitals.

**Everything else.** All other texts in the programs and on the page were written for the lesson. People, companies and teams in them are invented.
