# About the data and the results

## The karate club

The network comes from Wayne W. Zachary, “An Information Flow Model for Conflict and Fission in Small Groups,” *Journal of Anthropological Research* 33, 452–473 (1977). We use the version in NetworkX 3.6.1, which is available under a [BSD license](NETWORKX-LICENSE.txt). The [NetworkX documentation](https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.karate_club_graph.html) describes it.

`karate-club.json` contains:

- 34 members, numbered from 0. `paper_id` is the number in Zachary's paper, which starts at 1.
- 78 relationships, each listed once. The third number says in how many settings the two members met.
- The club each member joined after the group split: 0 for “Mr. Hi” and 1 for “Officer”.
- Each member's number of relationships, and the share of pairs of friends who also know each other. With fewer than two friends this share is 0.

The lesson gives every relationship strength 1 and does not use the counts of settings.

## The experiment

`message-passing-study.py` trains four kinds of model (MLP, GCN, mean-GraphSAGE and GAT) with the seeds 11, 29 and 47.

- **Inputs:** the constant 1, the number of relationships divided by 33, and the share of friends who know each other. The club is never an input.
- **Split:** for each class, 5 members for fitting, 3 for development and 9 for assessment, drawn with NumPy's generator and seed 133. The member numbers are in `calculated-inputs.json`.
- **Training:** 16 hidden channels, ReLU, 300 epochs of AdamW with learning rate 0.02 and weight decay 0.01. There is no dropout, sampling or early stopping. The whole graph is visible; only the ten fitting members enter the loss.
- **Environment:** Python 3.12, NumPy 2.3.5 and PyTorch 2.14.0 on a CPU with one thread.

Correct answers among the 18 assessment members:

| Model | Seed 11 | Seed 29 | Seed 47 |
| --- | --- | --- | --- |
| MLP | 10 | 10 | 10 |
| GCN | 8 | 8 | 8 |
| GraphSAGE | 10 | 11 | 9 |
| GAT | 9 | 9 | 9 |

Label propagation gets 16, and always guessing one class gets 9. The predicted probabilities of all twelve fits are in `recorded-probabilities.json`.

This is one small historical network whose members influenced each other. The results do not rank the models in general, and they do not explain why the club split.

## The labs

The labs of section 6 run the trained weights of seed 11 in your browser. They do not train. The positions of the members in the network drawing were chosen so that the lines stay readable; they mean nothing else. All other small graphs in the lesson are made-up examples.

## The library comparisons

`graph_library_bridge.py` and the four companion programs compare our layers with PyTorch Geometric 2.8.0.post1: outputs, gradients and one equal training step.
