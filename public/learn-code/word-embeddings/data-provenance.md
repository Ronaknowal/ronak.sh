# About the data

**News texts.** AG News, 120,000 training and 7,600 test texts in four topics, read from the dataset
`fancyzhx/ag_news` on the Hugging Face hub at revision `eb185aade064a813bc0b7f42de02595523103ca4`.
The articles were collected from many news sources, mostly around 2004. The hub page gives the licence as unknown,
so no article text is stored here or printed by any program. The outputs hold counts, scores and single words.

**Cleaning.** Capitals become small letters and only runs of a to z are kept. Texts that are identical after that are
kept once (119,599 of 120,000). Words seen fewer than 5 times are left out (26,783 words remain).
Every vector and every word count comes from the training texts only. The test texts are used by `classify.py` alone.
They had already been scored in trials while the lesson was planned, and some of the compared methods were added after that.
Some test texts have a close copy among the training texts; `classify.py` counts them and gives the scores without them too.

**Names.** `TEST_MALE` and `TEST_FEMALE` are the names of the career and family test in Caliskan, Bryson and Narayanan (2017).
`CENSUS_MALE` and `CENSUS_FEMALE` come from the 1990 first-name lists of the United States Census Bureau
(https://www2.census.gov/topics/genealogy/1990surnames/). `OTHER_USES` lists names that are also common words, months,
places or firms. Which names to put on it was the author's judgement; it is at the end of `word_lists.py` (14 names).
The rule and the list were fixed before this set of names was scored. By then the names of the published test had been scored in trials,
and a trial with ten other pairs of equal frequency, chosen by hand, had already pointed the same way.
`MALE_WORDS` and `FEMALE_WORDS` (pronouns and family nouns) were written for this lesson and had also been scored in a trial.

**Word pairs.** The countries with their capitals and the singular and plural pairs were written for this lesson.

**Ratios of ice and steam.** From table 1 of Pennington, Socher and Manning (2014).
