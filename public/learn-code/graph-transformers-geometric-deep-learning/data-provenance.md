# The karate club network: where the data come from

## Source and licence

Wayne W. Zachary studied a university karate club from 1970 to 1972. During that time the club split in two. He recorded which members met outside the club and which side each of them joined. His article is “An Information Flow Model for Conflict and Fission in Small Groups”, Journal of Anthropological Research 33(4), 1977, pages 452–473.

`karate-club.json` was exported from [NetworkX 3.6.1](https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.karate_club_graph.html). `NETWORKX-LICENSE.txt` is the licence of NetworkX. It does not cover the original article.

## What the file holds

There are 34 members and 78 ties. For each member the file gives:

- `id`: the number used in this lesson, starting at 0
- `paper_id`: the number in the article, starting at 1
- `club`: 0 for Mr. Hi's side, 1 for the officer's side
- `degree`: how many ties the member has
- `clustering`: how often two of the member's contacts also know each other, from 0 to 1

Each tie also has a count of the places where the two members met. The models do not use it.

## The split

Five members of each side are used for training, three for validation and nine for the test. They were drawn at random with NumPy's `default_rng(133)`.

| Use | Members |
| --- | --- |
| training (`fit`) | 1, 4, 7, 12, 16, 23, 28, 30, 31, 33 |
| validation (`development`) | 0, 6, 10, 18, 20, 22 |
| test (`assessment`) | 2, 3, 5, 8, 9, 11, 13, 14, 15, 17, 19, 21, 24, 25, 26, 27, 29, 32 |

The models see all ties and all features, but only the sides of the ten training members. This is one small network from one club, so the results say little about other networks.

## The study

`graph-transformer-study.py` trains four models with the seeds 11, 29 and 47. Each of the twelve runs takes 300 steps with AdamW, learning rate 0.003 and weight decay 0.01. No run was repeated or left out to improve a result.

After training, the program removes tie 0–1, keeps the features and records the predictions again. It also stores the members in another order and checks that every prediction moves with its member.

The labs on the page use the models trained with seed 11.

## Files

- `calculated-inputs.json`: every measurement of the twelve runs, and the learned numbers for seed 11. Written with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0 on a CPU.
- `geometry-results.json`: the small worked examples, written by `geometry-calculations.py`. Their points and charges are made up for the calculation. They are not measurements.
