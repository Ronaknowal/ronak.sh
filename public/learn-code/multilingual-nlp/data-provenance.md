# Multilingual lesson: where the texts come from

## News texts

`news_twin.py` reads the training file of [AG News](https://huggingface.co/datasets/fancyzhx/ag_news), revision
`eb185aade064a813bc0b7f42de02595523103ca4`: 120,000 short English news texts, gathered around 2004, in four topics.
The page of the data set gives the licence as unknown. It also says that the texts are provided for research and for
other non-commercial activity. So this folder holds no text, no word list and no word vectors from it, only
counts and scores. The program downloads your own copy when you run it.

What the program changes: broken signs are repaired ("#39;" becomes an apostrophe), capitals become small letters, and only
runs of the letters a to z are kept. Texts with fewer than 5 words are dropped. So is every text that has half or more of
its runs of five words in earlier texts.

The texts are shuffled once (seed 9). Places 0 to 109,999 are used for training, 110,000 to 111,999 for choosing settings,
112,000 to 119,999 for the test. The separate test file of AG News is not used.

## The second language

Language B is a constructed twin of English: other articles from the same collection, with every word replaced by a
number. It has the same grammar, word frequencies and subjects as English. No real language matches another that well.

## How the test was set up

The plan, the programs and the settings were fixed, with checksums, before the test texts were scored, and they were scored
once. Two things were known before that. Trials of the same method on the texts for choosing settings had shown that it
works with about 100 pairs and fails when the words of B are in random order. And the lists of frequent and of telling
words were added to the plan after the settings had been chosen, still before the test, because random words are a weak
dictionary. The chosen word list (4,000), vector length (50) and penalty (0.1) were each the largest or smallest value on
offer, so a wider search might do a little better. The same holds for the rival that matches words by frequency: its
penalty (0.01) was the smallest on offer. The penalty of the listed words (0.3) lay inside its range.

The five splits deal out the same 98,109 articles, so they overlap and are not five independent experiments. The
intervals in the tables come from drawing the test texts again; they do not cover another choice of training texts.

## Saved answers

`answers.npz` holds the true topic of each test text as a number from 0 to 3, and for each method and split how many of
its draws of the word list got that text right. It holds no words. `python known_words.py --table` prints all tables from it.

## Sentences for the count of signs

`overlap.py` reads `flores_tokenizer_sample.json`, a small part of FLORES-200 (NLLB Team, CC BY-SA 4.0). The file and
its description are in the folder of the vocabulary lesson: `/learn-code/vocabulary-design-multilingual-tokenization/`.
The sentences were translated by professional translators.
