# About the pages, fonts and word list

**Pages.** Every page and line in this lesson is drawn by a program. No page of a real person or organisation is used. The Millbrook
Seed Library, its members, its amounts and its codes are invented. Where the lesson says that a page is grainy, in shadow or turned,
the program added that damage to a clean page.

**Notice.** `notice.png` (1,654 x 1,152 pixels, 200 dots per inch) is drawn by `page.py` in Noto Serif. `notice.json` holds each
line's text and its box [x1, y1, x2, y2] in edge coordinates. `rows-0.png` and `rows-3.png` are the notice's two text columns, straight
and turned by 3 degrees. `cleaning-*.png` holds the pieces of page shown in the first lab, in two fonts.

**Words.** `words.txt` holds 3,000 common English words, counted from the prose of this site and shuffled once. Lines 1 to 2,400 are
used for training, the next 200 for choosing settings, the last 400 for the test. Names are put together from three separate lists of
syllables, so no test name occurs in training. Amounts and codes are random.

**Fonts.** Pictures made with these fonts are shown; the font files are not included. The licence is the one stated inside each file.

| Font | Used for | Copyright line in the file | Licence stated in the file |
| --- | --- | --- | --- |
| Noto Serif 1.07 | notice; training | 2012 Google Inc. | SIL Open Font License 1.1 |
| Source Sans Pro 2.021 | training | 2010, 2012, 2014 Adobe Systems Incorporated | SIL Open Font License 1.1 |
| Inter 3.019 | training | 2020 The Inter Project Authors | SIL Open Font License 1.1 |
| Cutive Mono 1.100 | training | 2012 The Cutive Project Authors | SIL Open Font License 1.1 |
| Droid Serif, Droid Sans, Droid Sans Mono 1.00 | training | 2007 Google Corporation | Apache License 2.0 |
| Roboto 2.138 | training | 2011 Google Inc. | Apache License 2.0 |
| Fira Code 5.002 | choosing settings | 2014-2020 The Fira Code Project Authors | SIL Open Font License 1.1 |
| DejaVu Serif 2.35 | choosing settings | 2003 Bitstream, Inc.; changes in the public domain | Bitstream Vera Fonts licence |
| DejaVu Sans 2.35 | test | 2003 Bitstream, Inc.; 2006 Tavmjong Bah | Bitstream Vera Fonts licence; Arev Fonts licence |
| STIX General 1.0.0 | test | 2001-2010 the STI Pub Companies | STIX's own licence, based on the SIL Open Font License |
| Poppins 4.004 | test | 2020 The Poppins Project Authors | SIL Open Font License 1.1 |
| Google Sans Code 3.000 | test | 2025 The Google Sans Code Project Authors | SIL Open Font License 1.1 |

Some of these also appear in the cleaning test of section 3, where Tesseract reads them and nothing is trained.

**Tesseract without its word lists.** For the comparison in section 7 we made a second copy of the English data file: unpack it with
`combine_tessdata -u eng.traineddata eng.`, delete the three files whose names end in `lstm-word-dawg`, `lstm-number-dawg` and
`lstm-punc-dawg`, and pack the rest again with `combine_tessdata eng.`. The network inside is the same in both copies.

## Pictures of single lines and `readings.json`

`list-0.png` to `list-5.png` and `skip.png` are test lines drawn by us with DejaVu Sans, STIX, Poppins or Google Sans Code; the words come from `words.txt`, the names and codes are made up.
`readings.json` holds, for five sets of 400 test lines, the number of characters and, for each of six trained readers, the edits and whether four or more characters in a row were left out; for the first set also the edits of three guesses that do not read the picture. `word-list-counts.json` holds, for 400 lines of ordinary words and the same lines with altered words, how many words each of three readers got right or turned back. A read word is matched only once: if the page has a word twice and it was read once, that counts as one. Altered words are matched first, then the words they came from among the read words that are left. Neither file holds text.

**What cannot be recomputed from these files:** the readings themselves and the trained weights are not included. So the readings quoted in the lesson (such as the repeated “Tovle”), the result on an empty picture, the error rates by font and the shares for names cannot be checked here. The tables made with Tesseract are not stored either, except what `library.py` prints; repeating them needs Tesseract 5.4.0 and pages drawn in the fonts listed above.
