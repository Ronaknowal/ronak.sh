/* Percent right in each run, from the output of train_parsers.py. */
export const parserRuns = [
  {"name": "usual distance", "kind": "rule", "test": {"uas": 74.5, "attachment": 32.6}, "unseen": {"uas": 75.5, "attachment": 34.5}},
  {"name": "graph parser, seed 0", "kind": "graph", "test": {"uas": 96.4, "attachment": 51.8}, "unseen": {"uas": 94.3, "attachment": 49.2}},
  {"name": "transition parser, seed 0", "kind": "transition", "test": {"uas": 94.9, "attachment": 48.8}, "unseen": {"uas": 94.7, "attachment": 52.8}},
  {"name": "graph parser, seed 1", "kind": "graph", "test": {"uas": 96.4, "attachment": 52.3}, "unseen": {"uas": 94.1, "attachment": 47.5}},
  {"name": "transition parser, seed 1", "kind": "transition", "test": {"uas": 95.0, "attachment": 48.8}, "unseen": {"uas": 94.7, "attachment": 52.8}},
  {"name": "graph parser, seed 2", "kind": "graph", "test": {"uas": 100.0, "attachment": 100.0}, "unseen": {"uas": 100.0, "attachment": 100.0}},
  {"name": "transition parser, seed 2", "kind": "transition", "test": {"uas": 94.9, "attachment": 47.4}, "unseen": {"uas": 94.8, "attachment": 54.0}},
];
