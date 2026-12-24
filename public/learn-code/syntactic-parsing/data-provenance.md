# About the sentences and stories

All text here was written for the lesson, by hand or by the two small programs in this folder. Nothing was copied from a treebank or any other collection. You may use it freely.

## Generated sentences (`sentences.py`)

300 for training, 200 for choosing when to stop, 600 for the test, and 400 for the test of unseen pairs. No sentence is in two sets.

- The sentences come from a few fixed patterns and a small list of words, so they are much easier than real text.
- A "with" phrase belongs to the verb if verb and noun go together (scrub, brush), and to the object if they do not (scrub, camera). Real sentences follow no such strict rule, and some of them are truly unclear.
- A third of the pairs of verb and last noun are left out of training. They make up the test of unseen pairs. Every single word of these pairs does occur in training.
- About one sentence in ten has arrows that cross.

## Hand-written sentences (`hand_written.txt`)

24 sentences with words and patterns that the generator does not have. They were written for this lesson and labelled by hand. The labels were then read a second time, and mistakes found were corrected. The set is far too small to rank parsers.

The labels follow Universal Dependencies. Two choices differ from what you might expect. Full stops are left out, although Universal Dependencies gives them an arrow too. And "yesterday" and "today" are labelled `obl:unmarked`, because the English guide does so for "last night"; the page does not mention "yesterday" itself.

## Stories (`stories.py`)

400 for training, 100 for choosing when to stop, 300 for the test. Each has one or two people named by their job, a food and a container. Whether a person is "she" or "he" is drawn at random, whatever the job. When two people are present, the story first shows who is who ("the pilot raised her hand"). A separate check reads every story and stops the program if a pronoun has no answer or more than one.

The stories use only "she", "he" and "it". "They" for one person is ordinary English and is missing here.

## What none of this can show

How well any parser or coreference model works on real text, and which kind of model is better. The lesson cites published measurements for that.
