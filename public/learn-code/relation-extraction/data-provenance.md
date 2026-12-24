# Where the data comes from

Every sentence, name pair and note here was written by a language model. The writer of the training wordings, the writer of the test wordings, the author who labelled both and the reader of the notes are all language models. **No person marked anything.** Agreement between them is agreement between similar systems, not a check by people.

## Test wordings

One agent wrote the 150 test wordings from a guide with the relation rules. It saw no training wording. The author labelled them without seeing the writer's labels: 150 of 150 agree, three of them with two relations each. Two things make that number less than it seems. The author wrote the guide, and knew how many wordings of each relation it asked for. The guide also asks for clear cases.

## Notes

The author wrote the 24 notes, their relations, trees and open facts. A second reader marked relations and open facts from the sentences and names alone.

| Before settling | Author | Reader | Same |
|---|---|---|---|
| relations within a sentence | 39 | 40 | 39 |
| relations that need two sentences | 0 | 0 | 0 |
| open facts (same if they share at least one form) | 59 | 60 | 56 |
| open facts with the same list of forms | | | 28 of the 56 |

Rules that settled the differences, applied to every note:

1. A company "from" or "in" a city is not based_in unless a head office or seat is named. (N09. Reader: "from" states the firm's home. Author: it can mean where the firm began or works. The reader added that a strict reading leaves it out.) Result: no relation.
2. A plain statement by a named person counts as stated. What that person "said" is a clause, and a clause is not a second part of an open fact. (N20)
3. Going back to a city does not state a home there. (N23) "A native of" states birth. (N19) Being hired states works_for, being dismissed states left. (N02, N18, N24) Both agreed.
4. Joined first parts give one fact each. The verb keeps the sentence's form. The joined phrase as a whole is a right form of each of those facts. (N12, N22: "Neither A nor B is based in" is a right form of both.)
5. "With" and a person who does the same thing gives that person the fact too. (N01)
6. The object is a fact of its own, and every phrase of place, time, "with", "from", "to" or "over" that belongs to the verb is one more. (N13, N15, N19: the reader had put object and place into one fact or left the object out.) A phrase that belongs to a noun is part of that noun and may be left out. (N08, N14, N15, N17)
7. An object shared by joined verbs counts for each of them. (N23: "left Wharf Records")
8. A tie named by a possessive between two names is a fact. (N24: sister. The author had left it out.)
9. Right forms: active and passive, "be" added or left out, shorter and longer linking words, and all forms that either of the two gave, unless a rule above excludes them.

After settling: 39 relations, 62 open facts. The rule-writing notes D4 and D6 got one form and one fact more by rules 4 and 6. No sentence, name, relation or tree changed. All this was done before any program ran on the notes.

## Trees

The author drew the 24 trees. The same reader who had marked the notes then checked them with the drawn trees in view. So this is a check, not a second blind drawing. No link was changed. In five sentences (N05, N12, N15, N17, N18) one place phrase can also belong to the noun before it. Rule, fixed before any scoring: the drawn tree is the main one, the open-triple rules also run on the second reading, and the output says whether a score changes. The labels follow Universal Dependencies with the simplifications listed at the top of `notes.txt`. N20 puts a reported sentence before "said" and draws it as `ccomp`; the official page on `ccomp` does the same when the speech verb comes last (https://universaldependencies.org/u/dep/ccomp.html, read 24 December 2026).

## Cue words

`cue_words.py` was added after all other results had been seen. A language model wrote it and opened only `wordings.txt`, not the test. It wrote a first version from the training wordings, having read the development wordings too, and then made one round of changes from the mistakes on the development wordings (F1 there .571 before and .880 after; the second number is flattered). The trained models also used the development wordings, for their settings. The file was then fixed and asked the 150 test wordings once (`answers/cues.npz`).
