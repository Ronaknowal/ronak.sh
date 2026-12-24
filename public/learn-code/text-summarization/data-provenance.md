# About the data

**Notice, second notice, minutes, pool text and claims.** Written for this lesson. All places, names and events are invented.
The 36 claims were labelled by the person who wrote them, to show what each check can and cannot see.
They are not a sample of the errors that real systems make.

**News items.** AG News, read from the dataset `fancyzhx/ag_news` on the Hugging Face hub at revision
`eb185aade064a813bc0b7f42de02595523103ca4`. The items were collected mostly around 2004. The hub page gives the licence as
unknown, so no text of an item is stored here or printed by any program. The outputs hold totals only.

**Cleaning.** An item is used only if a news agency's name marks where the headline ends and the text begins. Capitals become
small letters, link remains and stock symbols are taken out, and punctuation is dropped. Headlines have 3 to 14 words, texts at
least 10. Items with the same headline, or the same first 12 words, are used once, across both parts of the collection.
That leaves 18,410 training and 1,381 test pairs.

**Near copies.** 58 of the 1,381 test texts still share at least half of their three-word runs with a training text
(shared runs divided by all runs of the two texts). `news_counts.py` gives the vocabulary counts with and without them.

**Forum posts.** 20 Newsgroups, first posts of a thread only, 60 to 600 words, without signatures and quotes. Totals only.

**GPT-2.** The `gpt2` weights, 124 million parameters, released in 2019. The program prints what the model wrote, unchanged.
