# About the archive and the texts

A language model wrote the 100 entries, all texts and the right answers for this lesson. The county, the people and the firms are invented. You may use everything here freely.

## The entries (`knowledge_base.txt`)

25 family names with four entries each: people, firms and places. The numbers of earlier links are invented too.

## The first texts (`documents.txt`)

18 practice texts with 7 of the family names and 46 test texts with the other 18. The kinds of names were planned before the texts were written:

| Kind | Meaning | Test names |
|---|---|---:|
| full | the title of the entry | 44 |
| W | short name; a word of the text also stands in the right description | 8 |
| P | short name; the text says the same in other words | 14 |
| N | short name; another entry in the text gives the clue | 16 |
| X | short name; a word of the text stands in the description of a wrong entry | 13 |
| C | short name; no clue nearby, but the full name came earlier | 14 |
| U | a form that the table does not have | 11 |
| S | person without an entry who shares a family name with an entry | 20 |
| O | person without an entry and without a namesake | 53 |

The same language model answered the short, altered and unlisted names once more from a shuffled list that did not show the answers. It had written those answers before, so this could only find unclear texts. It is no substitute for a second person.

## The texts of the second test (`practice_2.txt`, `test_2.txt`)

In the first texts, no unlisted person has a name that stands in the table. A rule that reads no text can use this. So a second test was made after the first had been scored. The author of the lesson wrote nine more practice texts (34 names), a guide and the number of names of each kind. A separate run of the same language model wrote 24 texts (104 names) with their answers, without knowing how any method works or did. A third run linked them without seeing the answers. The two agree on all 104 names. All settings, programs and comparisons were fixed before the 24 texts were written. The 18 family names are those of the first test.

| Kind | Meaning | Test names |
|---|---|---:|
| full | the title of the entry | 15 |
| near | short name; the clue is in the same sentence | 14 |
| far | short name; the clue is in another sentence | 18 |
| odd | a form that the table does not have | 12 |
| other-near | unlisted person called by a short name of the table; clue in the same sentence | 12 |
| other-far | the same; clue in another sentence | 9 |
| other-full | unlisted person with the full name of an entry | 9 |
| new-first | unlisted person with a new first name and a surname of the table | 7 |
| new | unlisted person whose name resembles nothing | 8 |

One weakness was found before scoring: many unlisted people are children or very old. `age_words.py` counts how far such a word gives the answer away.

## What this cannot show

How often each kind of name occurs in real texts, and which method is better in general. Any total depends on the mixture above.

The writer, the second reader and the author of the lesson are the same kind of language model. No person has checked the answers.

## Checksums (SHA-256), taken before any model was run

- `knowledge_base.txt`: 758b72c9bb5a8e1e43436da2a244695a45a157a4987cddf3da01c7bf92fc8ae9
- `documents.txt`: 82f068a0b28308601d5798c4309a015e784337560061e1177ff6439984cf5810
- `practice_2.txt`: 1a9b872ad55f2d23752eabc9a0f927123c22aeafa7732bbdbf9f6d68bd7148e4
- `test_2.txt`: 15a958677757849fb37860fbb00ab39b9a7767b693c4f555a53800d0a8647789
